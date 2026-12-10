// DC09.7C — private qualification-only discrete custody. Not wire 601–604,
// a public Game contract, or proof of actual authority.
export interface iLedgerScope {
  readonly runId: string;
  readonly participantId: number;
  readonly streamRef: string;
}

export interface iCommandRef {
  readonly operationOrdinal: number;
  readonly requestId: string;
}

export interface iLedgerClock {
  readonly generation: number;
  readonly now: number;
}

export interface iLedgerRoute {
  readonly scope: iLedgerScope;
  readonly generation: number;
  readonly actionContextRef: string;
  readonly active: boolean;
  readonly continuous: boolean;
  readonly ownerDeadline: number | null;
}

export interface iLedgerAddress {
  readonly scope: iLedgerScope;
  readonly routeGeneration: number;
  readonly ref: iCommandRef;
}

export interface iLedgerSemantic {
  readonly kind: string;
  readonly payload: string;
}

export interface iLedgerOffer extends iLedgerAddress {
  readonly actionContextRef: string;
  readonly semantic: iLedgerSemantic;
  readonly receipt: iLedgerClock;
}

export interface iLedgerBoundary {
  readonly incarnation: string;
  readonly timeline: number;
  readonly completedTick: number;
  readonly publicationEpoch: number;
}

export interface iLedgerMapping {
  readonly incarnation: string;
  readonly timeline: number;
  readonly correlationId: number;
  readonly earliestEligibleTick: number;
}

export type tLedgerFact =
  | { readonly kind: 'externalQueued' }
  | { readonly kind: 'externalRejected'; readonly reason: 'expired' | 'capacity' | 'notEligible' }
  | { readonly kind: 'gameAccepted'; readonly earliestEligibleTick: number }
  | { readonly kind: 'gameRejected' }
  | {
      readonly kind: 'committedOutcome';
      readonly publicationEpoch: number;
      readonly completedTick: number;
      readonly outcome: 'applied' | 'executionRejected';
    };

export type tLedgerStatus =
  | tLedgerFact
  | { readonly kind: 'authorityOutcomeUnknown' }
  | { readonly kind: 'retiredOutcomeUnavailable' }
  | { readonly kind: 'notRecordedAtObservation' };

export interface iLedgerObservation {
  readonly fact: tLedgerFact | null;
  readonly unknown: boolean;
  readonly firstOfferAt: number | null;
  readonly deadline: number | null;
  readonly routeGeneration: number | null;
  readonly attempts: number;
  readonly lastAttemptAt: number | null;
  readonly terminalReactions: 0 | 1;
}

export interface iLedgerRecord {
  readonly ref: iCommandRef;
  readonly actionContextRef: string;
  readonly semantic: iLedgerSemantic;
  readonly receiptAt: number;
  readonly originGeneration: number;
  readonly fact: tLedgerFact;
  readonly custody: 'staged' | 'unknown' | 'accepted' | 'terminal';
  readonly mapping: iLedgerMapping | null;
  readonly terminalAt: number | null;
  readonly observation: iLedgerObservation;
}

export interface iLedgerScopeSnapshot {
  readonly scope: iLedgerScope;
  readonly highWater: number;
  readonly fenced: boolean;
  readonly unresolvedRef: iCommandRef | null;
  readonly pending: readonly iLedgerRecord[];
  readonly terminal: readonly iLedgerRecord[];
  readonly payloadBytes: number;
  readonly metadataBytes: number;
  readonly terminalBytes: number;
}

export interface iLedgerSnapshot {
  readonly status: 'ready' | 'faulted' | 'disposed';
  readonly lastClock: number | null;
  readonly scopes: readonly iLedgerScopeSnapshot[];
}

export interface iLedgerPorts {
  readonly readClock: () => unknown;
  readonly readRoute: (scope: iLedgerScope) => unknown;
  readonly readBoundary: (participantId: number) => unknown;
  readonly eligible: (participantId: number, semantic: iLedgerSemantic) => unknown;
  // Only semantic participant and command cross the injected owner port.
  readonly submit: (participantId: number, semantic: iLedgerSemantic) => unknown;
  readonly readCommit: (participantId: number, mapping: iLedgerMapping) => unknown;
  readonly verifyObserved: (scope: iLedgerScope, ref: iCommandRef, fact: tLedgerStatus) => unknown;
}

export type tLedgerReason =
  | 'invalidInput'
  | 'notEligible'
  | 'stale'
  | 'capacity'
  | 'exhausted'
  | 'conflict'
  | 'busy'
  | 'faulted'
  | 'disposed'
  | 'notDue'
  | 'receiptCapacity';

export type tLedgerResult =
  | { readonly kind: 'ok'; readonly effect: 'evidence'; readonly fact: tLedgerStatus }
  | {
      readonly kind: 'ok';
      readonly effect: 'unchanged' | 'observed' | 'terminalReaction' | 'statusAttempt' | 'started';
    }
  | { readonly kind: 'rejected'; readonly reason: tLedgerReason }
  | {
      readonly kind: 'held';
      readonly reason: 'unknownAdmission' | 'receiptCapacity' | 'missingCommit';
    };

export interface iCommandLedger {
  reserve(offer: unknown): tLedgerResult;
  dispatch(address: unknown): tLedgerResult;
  captureCommitted(scope: unknown, ref: unknown): tLedgerResult;
  status(address: unknown): tLedgerResult;
  beginObservation(address: unknown, firstOffer: unknown): tLedgerResult;
  takeStatusAttempt(address: unknown): tLedgerResult;
  mergeObserved(address: unknown, fact: unknown): tLedgerResult;
  maintenance(): tLedgerResult;
  snapshot(): iLedgerSnapshot;
  dispose(): tLedgerResult;
}
