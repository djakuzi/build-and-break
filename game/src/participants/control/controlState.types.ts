import type {
  tControlRejectionReason,
  tDriveInterfaceKey,
} from './controlBinding.types';

export interface iLocomotionHeldLevel {
  readonly kind: 'locomotion';
  readonly forward: number;
  readonly right: number;
}

export type tDriveHeldLevel =
  | { readonly kind: 'drive'; readonly mode: 'coast' }
  | {
      readonly kind: 'drive';
      readonly mode: 'drive';
      readonly throttle: number;
      readonly steer: number;
    }
  | { readonly kind: 'drive'; readonly mode: 'brake'; readonly strength: number };

export type tHeldLevel = iLocomotionHeldLevel | tDriveHeldLevel;

interface iControlSlotIdentity {
  readonly participantId: number;
  readonly bindingRevision: number;
}

export interface iUnboundControlSlot extends iControlSlotIdentity {
  readonly kind: 'unbound';
}

interface iBoundControlSlot extends iControlSlotIdentity {
  readonly kind: 'bound';
  readonly targetId: number;
  readonly interfaceRevision: number;
}

// The interface and complete held level remain correlated in a single owner slot.
export type tBoundControlSlot = iBoundControlSlot &
  (
    | { readonly interfaceKey: 'locomotion'; readonly heldLevel: iLocomotionHeldLevel }
    | { readonly interfaceKey: tDriveInterfaceKey; readonly heldLevel: tDriveHeldLevel }
  );

export type tControlSlot = iUnboundControlSlot | tBoundControlSlot;
export type tControlState = readonly tControlSlot[];

export type tControlResult<T, R extends tControlRejectionReason = tControlRejectionReason> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'rejected'; readonly reason: R };

interface iSampledControl extends iControlSlotIdentity {
  readonly kind: 'sampled';
  readonly targetId: number;
  readonly interfaceRevision: number;
  readonly neutral: boolean;
}

export type tControlSample =
  | iUnboundControlSlot
  | (iControlSlotIdentity & { readonly kind: 'unavailable' })
  | (iSampledControl &
      (
        | { readonly interfaceKey: 'locomotion'; readonly level: iLocomotionHeldLevel }
        | { readonly interfaceKey: tDriveInterfaceKey; readonly level: tDriveHeldLevel }
      ));
