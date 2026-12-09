export type tDefinitionRole = 'material' | 'part' | 'connection' | 'entry';

export interface iDefinitionRef {
  readonly id: string;
  readonly revision: number;
}

export type tDefinitionRejectionReason =
  | 'invalidShape'
  | 'invalidValue'
  | 'duplicateId'
  | 'missingReference'
  | 'revisionMismatch'
  | 'unsupportedKind'
  | 'capacity';

export interface iDefinitionRejection {
  readonly kind: 'rejected';
  readonly reason: tDefinitionRejectionReason;
}

export type tDefinitionResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | iDefinitionRejection;

export function rejectDefinition(reason: tDefinitionRejectionReason): iDefinitionRejection {
  return Object.freeze({ kind: 'rejected', reason });
}

export function acceptDefinition<T>(value: T): tDefinitionResult<T> {
  return Object.freeze({ kind: 'ok', value });
}
