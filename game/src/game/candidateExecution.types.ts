import type {
  iPendingRoot,
  tAdmissionCommandKind,
  tScopedAdmissionResult,
} from '../commands/admission/admission.types';
import type { tCommandContextToken } from '../commands/commandContext.types';
import type { iConstructionPrecheckSources } from '../commands/constructionPrecheck.types';
import type { tConstructionCommand } from '../commands/intents/constructionCommand.types';
import type {
  iDeliveryDiagnostics,
  iPreparedArtifacts,
  tHeldEventCandidate,
  tSubscriptionResult,
} from '../events/candidateEvent.types';
import type { tControlInterfaceKey } from '../participants/control/controlBinding.types';
import type { tControlState } from '../participants/control/controlState.types';

// S is a trusted immutable Construction owner state, never a caller command payload.
export interface iCandidateOwnerState<S> {
  readonly construction: S;
  readonly control: tControlState;
}

export type tConstructionCandidateTransition<S> =
  | { readonly kind: 'appliedCandidate'; readonly value: S }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' };

// Pure, synchronous owner capabilities supplied only by trusted composition.
// No port may commit a live effect, publish an event, or mutate a retained root.
export interface iCandidateOwnerPorts<S> {
  assertConstruction(state: S): void;
  readConstruction(state: S): iConstructionPrecheckSources;
  readEligibility(
    state: iCandidateOwnerState<S>,
    participantId: number,
    targetId: number,
    interfaceKey: tControlInterfaceKey,
  ): unknown;
  beforeBatch(state: iCandidateOwnerState<S>, nextTick: number): iCandidateOwnerState<S>;
  applyConstruction(state: S, command: tConstructionCommand): tConstructionCandidateTransition<S>;
  afterBatch(state: iCandidateOwnerState<S>, nextTick: number): iCandidateOwnerState<S>;
  allowOwnResult(
    state: iCandidateOwnerState<S>,
    participantId: number,
    commandKind: tAdmissionCommandKind,
  ): boolean | undefined;
  allowOwnHeld(
    state: iCandidateOwnerState<S>,
    event: tHeldEventCandidate,
  ): boolean | undefined;
}

export type tPreparedCandidateBatch<S> =
  | {
      readonly kind: 'prepared';
      readonly root: iPendingRoot;
      readonly owner: iCandidateOwnerState<S>;
      readonly artifacts: iPreparedArtifacts;
    }
  | { readonly kind: 'rejected'; readonly reason: 'exhausted' };

export type tCandidateStatus = 'ready' | 'paused' | 'faulted' | 'disposed';

export type tCandidateStepResult =
  | { readonly kind: 'completed'; readonly completedTick: number }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' | 'exhausted' }
  | { readonly kind: 'faulted' };

// Trusted internal diagnostics only; never a participant projection or checkpoint.
export interface iCandidateInspection<S> {
  readonly status: tCandidateStatus;
  readonly root: iPendingRoot | undefined;
  readonly owner: iCandidateOwnerState<S> | undefined;
  readonly delivery: iDeliveryDiagnostics | undefined;
}

// Internal qualification coordinator, not the existing public headless Game.
export interface iCandidateExecution<S> {
  getStatus(): tCandidateStatus;
  issueContext(participantId: unknown): tCommandContextToken | undefined;
  advanceView(): boolean;
  admitCommand(token: unknown, input: unknown): tScopedAdmissionResult;
  step(): tCandidateStepResult;
  pause(): boolean;
  resume(): boolean;
  dispose(): boolean;
  subscribeParticipantEvents(token: unknown, listener: unknown): tSubscriptionResult;
  inspect(): iCandidateInspection<S>;
}
