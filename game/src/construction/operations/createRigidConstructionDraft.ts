import type { iConstructionPrecheckSources } from '../../commands/constructionPrecheck.types';
import type {
  tConstructionConfiguration,
  tConstructionMountKey,
} from '../../commands/intents/constructionCommand.types';
import { validateCommand } from '../../commands/validateCommand';
import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';
import type {
  iResourceAccount,
  iResourceAccountRegistry,
} from '../../modes/resources/account/resourceAccount.types';
import type { iResourceCostSchedule } from '../../modes/resources/cost/resourceCost.types';
import type { iModePermission } from '../../modes/rules/modePermission.types';
import type { iParticipantRegistry } from '../../participants/participant/participant.types';
import { evaluatePermission } from '../../participants/permissions/evaluatePermission';
import type {
  iPermissionConnectionFact,
  iPermissionPartFact,
  iPermissionSources,
} from '../../participants/permissions/permission.types';
import { proposeEntityId } from '../../world/identity/entityIdAllocator';
import { createRigidGroupRegistry } from '../assemblies/rigidGroupRegistry';
import type { iRigidGroupRegistry } from '../assemblies/rigidGroupRegistry';
import { prepareRigidConstructionPlan } from './prepareRigidConstructionPlan';
import type { tRigidConstructionPlan } from './prepareRigidConstructionPlan';

export interface iDraftPart extends iPermissionPartFact {
  readonly entryRef: iDefinitionRef;
  readonly configuration: tConstructionConfiguration;
}

export interface iDraftConnection extends iPermissionConnectionFact {
  readonly aMount: tConstructionMountKey;
  readonly bMount: tConstructionMountKey;
}

export interface iRigidConstructionDraftState {
  readonly revision: number;
  readonly entityHighWater: number;
  readonly connectionHighWater: number;
  readonly parts: readonly iDraftPart[];
  readonly connections: readonly iDraftConnection[];
  readonly topology: iRigidGroupRegistry;
  readonly accounts: readonly iResourceAccount[];
}

export interface iRigidConstructionDraftConfig {
  readonly roster: iParticipantRegistry;
  readonly catalog: iDefinitionCatalog;
  readonly mode: iModePermission;
  readonly schedule: iResourceCostSchedule;
  readonly accounts: iResourceAccountRegistry;
}

export type tRigidConstructionDraftResult =
  | {
      readonly kind: 'prepared';
      readonly state: iRigidConstructionDraftState;
      readonly plan: Extract<tRigidConstructionPlan, { kind: 'prepared' }>;
    }
  | Extract<tRigidConstructionPlan, { kind: 'rejected' }>
  | { readonly kind: 'rejected'; readonly stage: 'draft'; readonly reason: 'exhausted' };

// Qualification bounds only, not product/world limits.
const bounds = Object.freeze({ maxParts: 16, maxEdges: 32, maxEdits: 32 });

function invalid(): never {
  throw Error('Invalid rigid construction draft provenance');
}

function exhausted(): tRigidConstructionDraftResult {
  return Object.freeze({ kind: 'rejected', stage: 'draft', reason: 'exhausted' });
}

function denied(): tRigidConstructionDraftResult {
  return Object.freeze({ kind: 'rejected', stage: 'precheck', reason: 'notPermitted' });
}

/**
 * Private immutable semantic alternatives for the existing block/beam/rigid
 * qualification profile. No commit method, live allocator, native mapping,
 * pose authority, resource publication or public Game entry. The coordinator
 * must choose a single current draft; older alternatives are not live states.
 */
export function createRigidConstructionDraft(config: iRigidConstructionDraftConfig) {
  const { roster, catalog, mode, schedule, accounts } = config;
  if (
    accounts.accounts.length !== roster.participantIds.length ||
    accounts.accounts.some((account, i) => account.participantId !== roster.participantIds[i])
  )
    return invalid();

  const issued = new WeakSet<iRigidConstructionDraftState>();
  function retain(state: iRigidConstructionDraftState): iRigidConstructionDraftState {
    const frozen = Object.freeze(state);
    issued.add(frozen);
    return frozen;
  }

  const initial = retain({
    revision: 0,
    entityHighWater: 0,
    connectionHighWater: 0,
    parts: Object.freeze([]),
    connections: Object.freeze([]),
    topology: createRigidGroupRegistry(),
    accounts: accounts.accounts,
  });

  function assertState(state: iRigidConstructionDraftState): void {
    if (!issued.has(state)) invalid();
  }

  function readConstruction(state: iRigidConstructionDraftState): iConstructionPrecheckSources {
    assertState(state);
    const permission: iPermissionSources = {
      roster,
      mode,
      catalog,
      readPart(id) {
        const part = state.parts.find((p) => p.partId === id);
        if (!part) return undefined;
        const { partId, ownerId, definitionRef, configRevision } = part;
        return Object.freeze({ partId, ownerId, definitionRef, configRevision });
      },
      readConnection(id) {
        const edge = state.connections.find((e) => e.connectionId === id);
        if (!edge) return undefined;
        const { connectionId, revision, edgeKind, definitionRef, aPartId, bPartId } = edge;
        return Object.freeze({ connectionId, revision, edgeKind, definitionRef, aPartId, bPartId });
      },
    };
    const source: iConstructionPrecheckSources = {
      catalog,
      evaluatePermission: (query) => evaluatePermission(permission, query),
      readConstructionPart(id) {
        const part = state.parts.find((p) => p.partId === id);
        if (!part) return undefined;
        const occupied: tConstructionMountKey[] = [];
        for (const edge of state.connections) {
          if (edge.aPartId === id) occupied.push(edge.aMount);
          if (edge.bPartId === id) occupied.push(edge.bMount);
        }
        const { partId, definitionRef, configRevision, configuration } = part;
        return Object.freeze({
          partId,
          definitionRef,
          configRevision,
          configuration,
          occupiedMountKeys: Object.freeze(occupied),
          incidentConnectionCount: occupied.length,
        });
      },
    };
    return Object.freeze(source);
  }

  function prepare(
    state: iRigidConstructionDraftState,
    input: unknown,
  ): tRigidConstructionDraftResult {
    assertState(state);
    const validated = validateCommand(input);
    if (validated.kind === 'rejected')
      return Object.freeze({ kind: 'rejected', stage: 'precheck', reason: validated.reason });
    const requested = validated.value;
    const account = state.accounts.find((a) => a.participantId === requested.participantId);
    if (!account) return denied();

    // Only propose numbers. Rejected alternatives never reserve a live ID.
    let entityHighWater = state.entityHighWater;
    let connectionHighWater = state.connectionHighWater;
    let id: number | null = null;
    if (requested.kind === 'create') {
      const proposed = proposeEntityId(entityHighWater);
      if (proposed.kind === 'rejected') return exhausted();
      id = proposed.id;
      entityHighWater = proposed.highWater;
    } else if (requested.kind === 'connect') {
      if (connectionHighWater === Number.MAX_SAFE_INTEGER) return exhausted();
      id = ++connectionHighWater;
    }
    const plan = prepareRigidConstructionPlan(
      {
        precheck: readConstruction(state),
        topology: state.topology,
        bounds,
        account,
        schedule,
        readEntryForPart: (partId) => state.parts.find((p) => p.partId === partId)?.entryRef,
      },
      requested,
      id,
    );
    if (plan.kind === 'rejected') return plan;
    if (state.revision === Number.MAX_SAFE_INTEGER) return exhausted();

    const command = plan.command;
    let parts = state.parts;
    let connections = state.connections;
    switch (command.kind) {
      case 'create': {
        const entry = catalog.readEntry(command.payload.entryRef);
        if (entry.kind !== 'ok' || id === null) return invalid();
        // Placement intent stays in the plan; this registry is not a pose store.
        const part: iDraftPart = Object.freeze({
          partId: id,
          ownerId: command.participantId,
          entryRef: entry.value.ref,
          definitionRef: entry.value.definitionRef,
          configRevision: 1,
          configuration: command.payload.configuration,
        });
        parts = Object.freeze([...parts, part]);
        break;
      }
      case 'reconfigure': {
        const { partId, configuration } = command.payload;
        const old = parts.find((p) => p.partId === partId);
        if (!old) return invalid();
        if (old.configRevision === Number.MAX_SAFE_INTEGER) return exhausted();
        const changed = Object.freeze({
          ...old,
          configRevision: old.configRevision + 1,
          configuration,
        });
        parts = Object.freeze(parts.map((p) => (p === old ? changed : p)));
        break;
      }
      case 'remove': {
        const { partId } = command.payload;
        parts = Object.freeze(parts.filter((p) => p.partId !== partId));
        break;
      }
      case 'connect': {
        const { a, b, entryRef } = command.payload;
        const entry = catalog.readEntry(entryRef);
        if (entry.kind !== 'ok' || id === null) return invalid();
        const edge: iDraftConnection = Object.freeze({
          connectionId: id,
          revision: 1,
          edgeKind: 'rigid',
          definitionRef: entry.value.definitionRef,
          aPartId: a.partId,
          bPartId: b.partId,
          aMount: a.mountKey,
          bMount: b.mountKey,
        });
        connections = Object.freeze([...connections, edge]);
        break;
      }
      case 'disconnect': {
        const { connectionId } = command.payload;
        connections = Object.freeze(connections.filter((e) => e.connectionId !== connectionId));
        break;
      }
    }

    const topology = plan.topology;
    const projected = topology.graph.topology;
    if (
      projected.partIds.length !== parts.length ||
      projected.partIds.some((partId, i) => partId !== parts[i]?.partId) ||
      projected.edges.length !== connections.length ||
      projected.edges.some((edge, i) => {
        const item = connections[i];
        return (
          !item ||
          edge.id !== item.connectionId ||
          edge.a !== item.aPartId ||
          edge.b !== item.bPartId ||
          edge.kind !== item.edgeKind
        );
      })
    )
      return invalid();

    const next = retain({
      revision: state.revision + 1,
      entityHighWater,
      connectionHighWater,
      parts,
      connections,
      topology,
      accounts: Object.freeze(
        state.accounts.map((a) => (a === account ? plan.resources.nextAccount : a)),
      ),
    });
    return Object.freeze({ kind: 'prepared', state: next, plan });
  }

  return Object.freeze({ initial, assertState, readConstruction, prepare });
}
