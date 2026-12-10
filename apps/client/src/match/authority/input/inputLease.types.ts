// DC09.7A — private qualification-only Match data, not a wire schema or Game API.
// Scope and original receipt are supplied by the trusted local scheduling boundary.
export interface iLeaseScope {
  readonly runId: string;
  readonly participantId: number;
  readonly bindingGeneration: number;
  readonly actionContextRef: string;
  readonly streamRef: string;
  readonly targetId: number;
  readonly interfaceKey: string;
  readonly interfaceRevision: number;
  readonly bindingRevision: number;
}

export interface iLeaseClock {
  readonly generation: number;
  readonly now: number;
}

export interface iLeaseBoundary {
  readonly incarnation: string;
  readonly timeline: number;
  readonly completedTick: number;
  readonly continuationRevision: number;
}

export interface iLeaseOwnerObservation {
  readonly scope: iLeaseScope;
  readonly boundary: iLeaseBoundary;
  readonly active: boolean;
  readonly releaseEligible: boolean;
  readonly level: string;
  readonly neutral: boolean;
  readonly noDependentWork: boolean;
}

export interface iLeaseSample {
  readonly scope: iLeaseScope;
  readonly leaseRef: string;
  readonly revision: number;
  readonly receipt: iLeaseClock;
  readonly level: string;
}

export interface iLeaseRelease {
  readonly scope: iLeaseScope;
  readonly leaseRef: string;
  readonly revision: number;
}

// Opaque semantic level tokens are fixture values only. Semantic ports receive no
// external run, lease, receipt, seat or wire fields.
export interface iLeaseSemanticBinding {
  readonly participantId: number;
  readonly targetId: number;
  readonly interfaceKey: string;
  readonly interfaceRevision: number;
  readonly bindingRevision: number;
}

export type tLeaseSubmission =
  | { readonly kind: 'set'; readonly binding: iLeaseSemanticBinding; readonly level: string }
  | { readonly kind: 'release'; readonly binding: iLeaseSemanticBinding };

export type tLeaseAdmission =
  | {
      readonly kind: 'accepted';
      readonly correlationId: number;
      readonly earliestEligibleTick: number;
    }
  | { readonly kind: 'rejected' };

export interface iLeaseCommit {
  readonly binding: iLeaseSemanticBinding;
  readonly boundary: iLeaseBoundary;
  readonly correlationId: number;
  readonly outcome: 'applied' | 'executionRejected';
}

export interface iLeasePorts {
  readonly readClock: () => unknown;
  readonly readOwner: (scope: iLeaseScope) => unknown;
  // Bounded fixture issuer: canonical refs strictly increasing in unsigned
  // 128-bit order over the lifetime of this controller. Not an entropy claim.
  readonly issueRef: (scope: iLeaseScope) => unknown;
  readonly isNeutral: (binding: iLeaseSemanticBinding, level: string) => unknown;
  readonly equivalent: (binding: iLeaseSemanticBinding, a: string, b: string) => unknown;
  readonly submit: (command: tLeaseSubmission) => unknown;
  readonly readCommit: (binding: iLeaseSemanticBinding, correlationId: number) => unknown;
}

export type tLeaseFenceReason =
  'release' | 'expired' | 'revoked' | 'interrupted' | 'exhausted' | 'integrity';

export type tLeaseReason =
  | 'invalidInput'
  | 'unknownScope'
  | 'notEligible'
  | 'stale'
  | 'expired'
  | 'capacity'
  | 'exhausted'
  | 'rejectedAdmission'
  | 'busy'
  | 'faulted'
  | 'disposed';

export type tLeaseResult =
  | { readonly kind: 'ok'; readonly effect: 'granted'; readonly leaseRef: string }
  | {
      readonly kind: 'ok';
      readonly effect: 'accepted' | 'renewed' | 'observed' | 'fenced' | 'opportunity' | 'unchanged';
    }
  | { readonly kind: 'rejected'; readonly reason: tLeaseReason }
  | { readonly kind: 'held'; readonly reason: 'safety' | 'unknownAdmission' };

export interface iLeasePending {
  readonly leaseRef: string;
  readonly revision: number;
  readonly command: tLeaseSubmission;
  readonly incarnation: string;
  readonly timeline: number;
  readonly earliestEligibleTick: number;
  readonly correlationId: number | null;
}

export interface iLeaseCommittedMarker {
  readonly revision: number;
  readonly correlationId: number;
  readonly boundary: iLeaseBoundary;
  readonly outcome: 'applied' | 'executionRejected';
}

export interface iLeaseSlotSnapshot {
  readonly scope: iLeaseScope;
  readonly phase: 'none' | 'offeredNeutral' | 'possibleActive' | 'fenced';
  readonly leaseRef: string | null;
  readonly fenceReason: tLeaseFenceReason | null;
  readonly deadline: number | null;
  readonly lastReceipt: number | null;
  readonly receivedRevision: number;
  readonly admittedRevision: number;
  readonly committed: iLeaseCommittedMarker | null;
  readonly possibleActive: boolean;
  readonly pending: readonly iLeasePending[];
}

export interface iLeaseSnapshot {
  readonly status: 'ready' | 'faulted' | 'disposed';
  readonly lastClock: number | null;
  readonly slots: readonly iLeaseSlotSnapshot[];
}

export interface iInputLeaseController {
  grant(scope: unknown): tLeaseResult;
  // Scheduler owns immutable original receipt and unsubmitted causal order.
  dispatch(sample: unknown): tLeaseResult;
  release(sample: unknown): tLeaseResult;
  fence(scope: unknown, reason: 'revoked' | 'interrupted'): tLeaseResult;
  observeCommitted(scope: unknown, correlationId: unknown): tLeaseResult;
  checkExpiry(): tLeaseResult;
  takeOpportunity(participantId: unknown): tLeaseResult;
  snapshot(): iLeaseSnapshot;
  dispose(): tLeaseResult;
}
