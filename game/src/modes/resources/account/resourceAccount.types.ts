export type tResourcePolicy =
  | { readonly kind: 'unlimitedConstruction' }
  | {
      readonly kind: 'finiteConstructionBudget';
      readonly limitUnits: number;
      readonly spentUnits: number;
    };

export interface iResourceAccount {
  readonly participantId: number;
  readonly revision: number;
  readonly policy: tResourcePolicy;
}

export type tResourceRejectionReason =
  | 'invalidShape'
  | 'invalidValue'
  | 'capacity'
  | 'duplicateId'
  | 'missingAccount'
  | 'revisionMismatch'
  | 'unsupportedKind'
  | 'definitionRejected'
  | 'overflow'
  | 'insufficientBudget';

export interface iResourceRejection {
  readonly kind: 'rejected';
  readonly reason: tResourceRejectionReason;
}

export type tResourceResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | iResourceRejection;

export function rejectResource(reason: tResourceRejectionReason): iResourceRejection {
  return Object.freeze({ kind: 'rejected', reason });
}

export function acceptResource<T>(value: T): tResourceResult<T> {
  return Object.freeze({ kind: 'ok', value });
}

export function isResourceUnits(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export interface iResourceAccountRegistry {
  readonly accounts: readonly iResourceAccount[];
  readAccount(participantId: unknown): tResourceResult<iResourceAccount>;
}
