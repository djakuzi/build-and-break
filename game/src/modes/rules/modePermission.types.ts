import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';

export type tConstructionAction = 'create' | 'reconfigure' | 'connect' | 'disconnect' | 'remove';

export interface iModePermissionRule {
  readonly revision: number;
  readonly phase: 'active' | 'closed';
  readonly allowedActions: readonly tConstructionAction[];
  readonly allowedEntries: readonly iDefinitionRef[];
  readonly sharedEdit: boolean;
}

export type tModePermissionRejectionReason =
  | 'invalidShape'
  | 'invalidValue'
  | 'capacity'
  | 'duplicateId'
  | 'definitionRejected';

export type tModePermissionResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'rejected'; readonly reason: tModePermissionRejectionReason };

// Internal immutable rule capability, not a phase scheduler or authorization grant.
export interface iModePermission {
  readonly rule: iModePermissionRule;
  allows(expectedRevision: unknown, action: unknown, entryRef?: unknown): boolean;
}
