import type { tAdmissionCommandKind } from '../commands/admission/admission.types';
import type { tDriveInterfaceKey } from '../participants/control/controlBinding.types';
import type {
  iLocomotionHeldLevel,
  tDriveHeldLevel,
} from '../participants/control/controlState.types';

interface iScopedOutcomeIdentity {
  readonly correlationId: number;
  readonly commandKind: tAdmissionCommandKind;
}

interface iPrivateOutcomeIdentity extends iScopedOutcomeIdentity {
  readonly commandId: number;
  readonly participantId: number;
}

export type tPreparedOutcome = iPrivateOutcomeIdentity &
  (
    | { readonly kind: 'appliedCandidate' }
    | { readonly kind: 'rejectedCandidate'; readonly reason: 'notPermitted' }
  );

export type tScopedOutcome = iScopedOutcomeIdentity & {
  readonly completedTick: number;
} & (
    | { readonly kind: 'applied' }
    | { readonly kind: 'executionRejected'; readonly reason: 'notPermitted' }
  );

export type tCommittedOutcome = tScopedOutcome & {
  readonly commandId: number;
  readonly participantId: number;
};

export type tHeldEventLevel =
  | { readonly interfaceKey: 'locomotion'; readonly level: iLocomotionHeldLevel }
  | { readonly interfaceKey: tDriveInterfaceKey; readonly level: tDriveHeldLevel };

interface iHeldEventIdentity {
  readonly kind: 'heldLevelChanged';
  readonly correlationId: number;
  readonly targetId: number;
  readonly interfaceRevision: number;
  readonly bindingRevision: number;
}

// Required private fact from an actual changed owner-local held slot.
export type tHeldEventCandidate = iHeldEventIdentity &
  tHeldEventLevel & {
    readonly commandId: number;
    readonly participantId: number;
  };

export interface iPreparedHeldEvent {
  readonly event: tHeldEventCandidate;
  readonly eventTimeAllowed: boolean;
}

export type tCommittedHeldEvent = tHeldEventCandidate & {
  readonly completedTick: number;
  readonly ordinal: number;
};

export type tScopedHeldEvent = iHeldEventIdentity &
  tHeldEventLevel & { readonly completedTick: number };

export type tScopedFact = tScopedOutcome | tScopedHeldEvent;

export interface iScopedItem {
  readonly order: number;
  readonly fact: tScopedFact;
}

export interface iScopedBatch {
  readonly completedTick: number;
  readonly items: readonly iScopedItem[];
}

export interface iScopedParticipantBatch {
  readonly participantId: number;
  readonly batch: iScopedBatch;
}

// Prepared privately before the coordinator publishes its new root.
export interface iPreparedArtifacts {
  readonly results: readonly tCommittedOutcome[];
  readonly events: readonly tCommittedHeldEvent[];
  readonly scoped: readonly iScopedParticipantBatch[];
}

export type tScopedListener = (batch: iScopedBatch) => void;

export type tSubscriptionResult =
  | { readonly kind: 'subscribed'; readonly unsubscribe: () => boolean }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' | 'invalidValue' | 'capacity' };

export interface iDeliveryDiagnostics {
  readonly attempted: number;
  readonly delivered: number;
  readonly failed: number;
  readonly skipped: number;
}
