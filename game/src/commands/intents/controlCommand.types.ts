import type {
  tControlBindingRef,
  tControlInterfaceKey,
  tDriveInterfaceKey,
  tHeldLevelRejectionReason,
  tHeldPrecheckRejectionReason,
} from '../../participants/control/controlBinding.types';
import type {
  iLocomotionHeldLevel,
  tControlResult,
  tDriveHeldLevel,
  tHeldLevel,
} from '../../participants/control/controlState.types';

export type tHeldBindingPayload = Readonly<Omit<tControlBindingRef, 'participantId'>>;

export type tSetHeldPayload = Omit<tHeldBindingPayload, 'interfaceKey'> &
  (
    | { readonly interfaceKey: 'locomotion'; readonly level: iLocomotionHeldLevel }
    | { readonly interfaceKey: tDriveInterfaceKey; readonly level: tDriveHeldLevel }
  );

// Internal complete semantic intent; no context token, transport data or queue identity.
export type tHeldCommand = { readonly participantId: number } &
  (
    | { readonly kind: 'setHeldLevel'; readonly payload: tSetHeldPayload }
    | { readonly kind: 'neutralizeHeld'; readonly payload: tHeldBindingPayload }
  );

export type tHeldPrecheckResult = tControlResult<tHeldCommand, tHeldPrecheckRejectionReason>;

// Trusted composition binds these read-only capabilities to the same current owner state.
export interface iHeldPrecheckSources {
  readonly validateLevel: (
    interfaceKey: tControlInterfaceKey,
    input: unknown,
  ) => tControlResult<tHeldLevel, tHeldLevelRejectionReason>;
  readonly matchesBinding: (ref: tControlBindingRef) => boolean;
}
