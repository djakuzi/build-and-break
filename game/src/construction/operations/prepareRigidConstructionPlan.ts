import type {
  iConstructionPrecheckSources,
  tConstructionPrecheckResult,
} from '../../commands/constructionPrecheck.types';
import type { tConstructionCommand } from '../../commands/intents/constructionCommand.types';
import { precheckConstructionCommand } from '../../commands/precheckConstructionCommand';
import { validateDefinitionRef } from '../../definitions/identity/validateDefinitionId';
import { readDefinitionRecord } from '../../definitions/validation/validateDefinition';
import type {
  iResourceAccount,
  tResourceRejectionReason,
} from '../../modes/resources/account/resourceAccount.types';
import { resolveOperationCost } from '../../modes/resources/cost/resolveOperationCost';
import type {
  iResourceCostSchedule,
  tResourcePricingIntent,
} from '../../modes/resources/cost/resourceCost.types';
import { prepareResourcePlan } from '../../modes/resources/operations/prepareResourcePlan';
import type { iResourcePlan } from '../../modes/resources/operations/resourcePlan.types';
import { prepareRigidGroupChange } from '../assemblies/rigidGroupRegistry';
import type {
  iRigidGroupRegistry,
  tRigidGroupChangeResult,
} from '../assemblies/rigidGroupRegistry';
import type { iStructuralEdge } from '../graph/structuralGraph.types';

export interface iRigidConstructionPlanSources {
  readonly precheck: iConstructionPrecheckSources;
  readonly topology: iRigidGroupRegistry;
  readonly bounds: unknown;
  readonly account: iResourceAccount;
  readonly schedule: iResourceCostSchedule;
  // Trusted current owner fact, not a price or an externally supplied reference.
  readEntryForPart(partId: number): unknown;
}

export type tRigidConstructionPlan =
  | {
      readonly kind: 'prepared';
      readonly command: tConstructionCommand;
      readonly allocatedId: number | null;
      readonly baseGraphRevision: number;
      readonly topology: iRigidGroupRegistry;
      readonly resources: iResourcePlan;
    }
  | {
      readonly kind: 'rejected';
      readonly stage: 'precheck';
      readonly reason: Extract<tConstructionPrecheckResult, { kind: 'rejected' }>['reason'];
    }
  | { readonly kind: 'rejected'; readonly stage: 'allocation'; readonly reason: 'invalid' }
  | {
      readonly kind: 'rejected';
      readonly stage: 'topology';
      readonly reason: Extract<tRigidGroupChangeResult, { kind: 'rejected' }>['reason'];
    }
  | {
      readonly kind: 'rejected';
      readonly stage: 'resources';
      readonly reason: tResourceRejectionReason;
    };

function inconsistent(): never {
  throw Error('Incoherent trusted construction planning sources');
}

function pricingIntent(
  sources: iRigidConstructionPlanSources,
  command: tConstructionCommand,
): tResourcePricingIntent {
  switch (command.kind) {
    case 'create':
      return {
        kind: 'create',
        entryRef: command.payload.entryRef,
        configuration: command.payload.configuration,
      };
    case 'connect':
      return { kind: 'connect', entryRef: command.payload.entryRef };
    case 'remove':
    case 'disconnect':
      return { kind: command.kind };
    case 'reconfigure': {
      const { partId, expectedConfigRevision, configuration } = command.payload;
      const previous = readDefinitionRecord(sources.precheck.readConstructionPart(partId));
      if (
        !previous ||
        previous.partId !== partId ||
        previous.configRevision !== expectedConfigRevision
      )
        return inconsistent();
      const definition = validateDefinitionRef(previous.definitionRef, 'part');
      const entry = sources.precheck.catalog.readEntry(sources.readEntryForPart(partId));
      if (
        definition.kind !== 'ok' ||
        entry.kind !== 'ok' ||
        entry.value.definitionRef.id !== definition.value.id ||
        entry.value.definitionRef.revision !== definition.value.revision
      )
        return inconsistent();
      return {
        kind: 'reconfigure',
        entryRef: entry.value.ref,
        previousConfiguration: previous.configuration,
        nextConfiguration: configuration,
      };
    }
  }
}

/**
 * Pure qualification-profile planning only. The supplied ID is a proposed owner
 * reservation, not caller ID authority. Sources must be coherent current owner
 * facts. A prepared result is neither a commit nor permission to mutate native
 * state; geometry, reach, remap, actual allocation and P11 remain upstream.
 */
export function prepareRigidConstructionPlan(
  sources: iRigidConstructionPlanSources,
  input: unknown,
  allocatedId: unknown,
): tRigidConstructionPlan {
  const checked = precheckConstructionCommand(sources.precheck, input);
  if (checked.kind === 'rejected')
    return Object.freeze({ kind: 'rejected', stage: 'precheck', reason: checked.reason });
  const command = checked.value;
  const allocates = command.kind === 'create' || command.kind === 'connect';
  if (
    allocates
      ? typeof allocatedId !== 'number' || !Number.isSafeInteger(allocatedId) || allocatedId <= 0
      : allocatedId !== null
  )
    return Object.freeze({ kind: 'rejected', stage: 'allocation', reason: 'invalid' });
  if (sources.account.participantId !== command.participantId) return inconsistent();

  const topology = sources.topology.graph.topology;
  const delta = {
    addedPartIds: [] as number[],
    removedPartIds: [] as number[],
    addedEdges: [] as iStructuralEdge[],
    removedEdgeIds: [] as number[],
    updatedEdges: [],
  };
  switch (command.kind) {
    case 'create':
      if (typeof allocatedId !== 'number') return inconsistent();
      delta.addedPartIds.push(allocatedId);
      break;
    case 'connect':
      if (typeof allocatedId !== 'number') return inconsistent();
      delta.addedEdges.push({
        id: allocatedId,
        a: command.payload.a.partId,
        b: command.payload.b.partId,
        kind: 'rigid',
      });
      break;
    case 'disconnect':
      if (
        !topology.edges.some(
          (edge) => edge.id === command.payload.connectionId && edge.kind === 'rigid',
        )
      )
        return inconsistent();
      delta.removedEdgeIds.push(command.payload.connectionId);
      break;
    case 'remove':
      delta.removedPartIds.push(command.payload.partId);
      break;
    case 'reconfigure':
      if (!topology.partIds.includes(command.payload.partId)) return inconsistent();
      // No semantic edge change; the actual geometry and representation revision
      // belong to the separately qualified physical rebuild, not this plan.
      break;
  }
  const graph = prepareRigidGroupChange(sources.topology, delta, sources.bounds);
  if (graph.kind === 'rejected')
    return Object.freeze({ kind: 'rejected', stage: 'topology', reason: graph.reason });
  const price = resolveOperationCost(
    sources.precheck.catalog,
    sources.schedule,
    pricingIntent(sources, command),
  );
  if (price.kind === 'rejected')
    return Object.freeze({ kind: 'rejected', stage: 'resources', reason: price.reason });
  const resources = prepareResourcePlan(
    sources.account,
    sources.account.revision,
    sources.schedule.revision,
    [price.value],
  );
  if (resources.kind === 'rejected')
    return Object.freeze({ kind: 'rejected', stage: 'resources', reason: resources.reason });

  return Object.freeze({
    kind: 'prepared',
    command,
    allocatedId: typeof allocatedId === 'number' ? allocatedId : null,
    baseGraphRevision: sources.topology.graphRevision,
    topology: graph.state,
    resources: resources.value,
  });
}
