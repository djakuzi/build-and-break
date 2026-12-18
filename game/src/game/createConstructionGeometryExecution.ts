import { checkAuthoredCuboidClearance } from '../construction/operations/checkAuthoredCuboidClearance';
import { createConstructionPoseDraft } from '../construction/operations/createConstructionPoseDraft';
import type { iConstructionPoseDraft } from '../construction/operations/createConstructionPoseDraft';
import type { iRigidConstructionDraftConfig } from '../construction/operations/createRigidConstructionDraft';
import { createControlState } from '../participants/control/controlRegistry';
import type { iCandidateExecution, iCandidateOwnerPorts } from './candidateExecution.types';
import { createCandidateExecution } from './createCandidateExecution';

/**
 * Internal block/beam/rigid qualification only. Compose authored pose and semantic owner
 * successors with the existing sealed FIFO and scoped candidate outcomes.
 * Disposable geometry queries only; no live physics, binding grants, P11 or product rules.
 * All config inputs must be validated coherent immutable owner capabilities.
 */
export function createConstructionGeometryExecution(
  config: iRigidConstructionDraftConfig,
  createWorld?: Parameters<typeof checkAuthoredCuboidClearance>[3],
): iCandidateExecution<iConstructionPoseDraft> {
  const { roster } = config;
  const draft = createConstructionPoseDraft(config);
  const ports: iCandidateOwnerPorts<iConstructionPoseDraft> = {
    assertConstruction: draft.assertState,
    readConstruction: draft.readConstruction,
    readEligibility: () => undefined,
    beforeBatch: (state) => state,
    applyConstruction(state, command) {
      const result = draft.prepare(state, command);
      if (result.kind === 'prepared') {
        const intent = result.plan.command;
        const candidatePartId =
          intent.kind === 'create'
            ? result.state.semantic.entityHighWater
            : intent.kind === 'reconfigure'
              ? intent.payload.partId
              : undefined;
        if (
          candidatePartId !== undefined &&
          !checkAuthoredCuboidClearance(config.catalog, result.state, candidatePartId, createWorld)
        )
          return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
        return Object.freeze({ kind: 'appliedCandidate', value: result.state });
      }

      // The FIFO already checked the exact retained normalized command and
      // current rule facts. Invalid shape, allocation or trusted price
      // contract failures here are integrity faults, not caller denials.
      if (
        (result.stage === 'precheck' && result.reason !== 'notPermitted') ||
        result.stage === 'allocation' ||
        (result.stage === 'resources' &&
          result.reason !== 'insufficientBudget' &&
          result.reason !== 'overflow' &&
          result.reason !== 'unsupportedKind')
      )
        throw Error('Incoherent rigid construction execution');
      return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
    },
    afterBatch: (state) => state,
    // Existing candidate event projector selects only the originating actor.
    // Own construction results only in this bounded qualification profile.
    allowOwnResult: (_state, actor, kind) =>
      roster.hasParticipant(actor) && kind !== 'setHeldLevel' && kind !== 'neutralizeHeld',
    allowOwnHeld: () => false,
  };
  return createCandidateExecution(
    roster,
    Object.freeze({ construction: draft.initial, control: createControlState(roster) }),
    Object.freeze(ports),
  );
}
