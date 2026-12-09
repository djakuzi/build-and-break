// Internal evidence representation, not a P11 owner or a wire receipt.
export type tModeResultCandidate =
  | { readonly kind: 'win'; readonly winnerParticipantId: number }
  | { readonly kind: 'draw' }
  | { readonly kind: 'completedWithoutWinner' };

export interface iCommittedModeEvidence {
  readonly kind: 'committed';
  readonly resultTick: number;
  readonly result: tModeResultCandidate;
}

export type tModeOutcomeCandidate =
  | iCommittedModeEvidence
  | { readonly kind: 'noCommittedResult' }
  | { readonly kind: 'unknown' };

export type tPriorModeEvidence = { readonly kind: 'none' } | iCommittedModeEvidence;

export type tCurrentModeEvidence =
  | { readonly kind: 'unknown' }
  | {
      readonly kind: 'coherentEnd';
      readonly completedTick: number;
      readonly terminal: tPriorModeEvidence;
    };

export type tOutcomeModeKind = 'sandbox' | 'battleArena';

// Trusted composition binds one incarnation and recipient. These ports do not
// prove that actual owner commitment, retention or disclosure has occurred.
export interface iModeOutcomeSources {
  readonly modeKind: tOutcomeModeKind;
  allowsOutcome(recipient: number): boolean | undefined;
  readPriorCommitted(recipient: number): unknown;
  readEndEvidence(recipient: number): unknown;
}
