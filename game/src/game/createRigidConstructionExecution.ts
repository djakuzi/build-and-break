import { createRigidConstructionDraft } from '../construction/operations/createRigidConstructionDraft';
import type {
  iRigidConstructionDraftConfig,
  iRigidConstructionDraftState,
} from '../construction/operations/createRigidConstructionDraft';
import { createControlState } from '../participants/control/controlRegistry';
import type { iCandidateExecution, iCandidateOwnerPorts } from './candidateExecution.types';
import { createCandidateExecution } from './createCandidateExecution';

/**
 * Internal block/beam/rigid qualification only. Compose real semantic owner
 * successors with the existing sealed FIFO and scoped candidate outcomes.
 * No live physics, binding grants, P11, public Game entry or product rules.
 * All config inputs must be validated coherent immutable owner capabilities.
 */
export function createRigidConstructionExecution(
  config: iRigidConstructionDraftConfig,
): iCandidateExecution<iRigidConstructionDraftState> {
  const { roster } = config;
  const draft = createRigidConstructionDraft(config);
  const ports: iCandidateOwnerPorts<iRigidConstructionDraftState> = {
    assertConstruction: draft.assertState,
    readConstruction: draft.readConstruction,
    readEligibility: () => undefined,
    beforeBatch: (state) => state,
    applyConstruction(state, command) {
      const result = draft.prepare(state, command);
      if (result.kind === 'prepared')
        return Object.freeze({ kind: 'appliedCandidate', value: result.state });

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
