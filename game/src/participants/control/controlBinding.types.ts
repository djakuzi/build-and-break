// Fixture-local semantic interface identities, not public device or transport descriptors.
export type tControlInterfaceKey = 'locomotion' | 'driveA' | 'driveB';
export type tDriveInterfaceKey = Exclude<tControlInterfaceKey, 'locomotion'>;

export interface iControlBindingIdentity {
  readonly participantId: number;
  readonly targetId: number;
  readonly interfaceKey: tControlInterfaceKey;
}

export interface tControlBindingRef extends iControlBindingIdentity {
  readonly expectedInterfaceRevision: number;
  readonly expectedBindingRevision: number;
}

export interface iControlEligibilityFact extends iControlBindingIdentity {
  readonly interfaceRevision: number;
  readonly eligible: boolean;
}

// Trusted composition supplies the current owner read; unknown is validated before use.
export type iControlEligibilityReader = (
  participantId: number,
  targetId: number,
  interfaceKey: tControlInterfaceKey,
) => unknown;

export type tControlBindingTransition =
  | (tControlBindingRef & { readonly kind: 'grant' })
  | (tControlBindingRef & { readonly kind: 'rebind' })
  | {
      readonly kind: 'revoke';
      readonly participantId: number;
      readonly expectedBindingRevision: number;
    };

export type tHeldLevelRejectionReason = 'invalidShape' | 'invalidValue';
export type tHeldPrecheckRejectionReason = tHeldLevelRejectionReason | 'notPermitted';
export type tControlRejectionReason = tHeldPrecheckRejectionReason | 'revisionExhausted';
