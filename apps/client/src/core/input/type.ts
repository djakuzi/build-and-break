// Private bounded Core Input qualification contracts. No browser acquisition or semantic authority.
export const inputLimits = Object.freeze({
  contexts: 8,
  layersPerContext: 8,
  actionsPerContext: 32,
  bindingsPerContext: 64,
  registrations: 32,
  physicalControls: 32,
  sessions: 32,
  occurrences: 64,
  terminalObligations: 64,
  identifierLength: 64,
});

export type tInputResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'rejected'; readonly reason: tInputRejection };

export type tInputRejection =
  | 'invalidConfig'
  | 'invalidEvent'
  | 'notEligible'
  | 'stale'
  | 'busy'
  | 'capacity'
  | 'faulted'
  | 'disposed';

export type tInputLifecycle = 'stopped' | 'running' | 'faulted' | 'disposed';
export type tInputFault = 'overflow' | 'counterExhausted' | 'integrityFault';
export type tMouseButton = 0 | 1 | 2 | 3 | 4;
export type tInputTrigger = 'press' | 'release';
export type tInputPhase = tInputTrigger | 'move' | 'cancel';

export type tPhysicalControl =
  | { readonly kind: 'keyboard'; readonly code: string }
  | {
      readonly kind: 'pointer';
      readonly pointerId: number;
      readonly button: tMouseButton;
    }
  | { readonly kind: 'lockedMouse'; readonly button: tMouseButton };

// Mouse binding selects a button independently of the current source identity.
export type tPhysicalSelector =
  | { readonly kind: 'keyboard'; readonly code: string }
  | { readonly kind: 'mouse'; readonly button: tMouseButton };

export type tActionDescriptor =
  | { readonly actionId: string; readonly kind: 'heldBoolean' }
  | { readonly actionId: string; readonly kind: 'heldAxis' }
  | { readonly actionId: string; readonly kind: 'discrete'; readonly trigger: tInputTrigger }
  | { readonly actionId: string; readonly kind: 'interaction' };

export interface iInputBinding {
  readonly selector: tPhysicalSelector;
  readonly modifiers: number;
  readonly actionId: string;
  // Present exactly for heldAxis. Other kinds must omit the property.
  readonly contribution?: -1 | 1;
}

export interface iInputContextConfig {
  readonly contextId: string;
  readonly actions: readonly tActionDescriptor[];
  readonly bindings: readonly iInputBinding[];
}

// Instance-owned identity handles. Consumers must pass back the original handle,
// not construct an equivalent object. Numeric ordinals are never reused.
export interface iContextHandle {
  readonly contextId: string;
  readonly ordinal: number;
}

export interface iLayerHandle {
  readonly contextId: string;
  readonly contextOrdinal: number;
  readonly layerId: string;
  readonly ordinal: number;
}

export interface iRegistrationHandle {
  readonly ordinal: number;
}

// Plain observation, not an authority token. Validate all fields against current scope.
export interface iInputScopeStamp {
  readonly contextId: string;
  readonly contextOrdinal: number;
  readonly layerId: string;
  readonly layerOrdinal: number;
  readonly bindingRevision: number;
  readonly eligibilityGeneration: number;
}

export type tRouteEligibility =
  | 'eligible'
  | 'native'
  | 'editable'
  | 'composing'
  | 'focusBlocked'
  | 'rootBlocked'
  | 'lockBlocked'
  | 'unavailable';

export interface iEligibilityObservation {
  readonly sourceGeneration: number;
  readonly eligibility: tRouteEligibility;
  readonly route: 'unlocked' | 'captured' | 'blocked';
}

export interface iNormalizedPhysicalEvent {
  readonly sourceGeneration: number;
  readonly physical: tPhysicalControl;
  readonly modifiers: number;
}

export interface iNormalizedPress extends iNormalizedPhysicalEvent {
  readonly repeat: boolean;
}

// Move describes a follow-up session phase only, not a retained movement delta.
export interface iInputNotification {
  readonly phase: tInputPhase;
  readonly sessionId: number;
  readonly actionId: string;
  readonly physical: tPhysicalControl;
  readonly scope: iInputScopeStamp;
}

export type tInputListener = (notification: iInputNotification) => void;

export interface iInputOccurrence {
  readonly sessionId: number;
  readonly actionId: string;
  readonly trigger: tInputTrigger;
  readonly scope: iInputScopeStamp;
}

export type tHeldActionValue =
  | { readonly actionId: string; readonly kind: 'heldBoolean'; readonly value: boolean }
  | { readonly actionId: string; readonly kind: 'heldAxis'; readonly value: -1 | 0 | 1 };

export interface iInputCounts {
  readonly down: number;
  readonly suppressed: number;
  readonly sessions: number;
  readonly registrations: number;
  readonly occurrences: number;
  readonly obligations: number;
}

export interface iInputSnapshot {
  readonly lifecycle: tInputLifecycle;
  readonly fault: tInputFault | undefined;
  readonly sourceGeneration: number;
  readonly scope: iInputScopeStamp | undefined;
  readonly eligibility: tRouteEligibility;
  readonly route: iEligibilityObservation['route'];
  readonly actions: readonly tHeldActionValue[];
  readonly counts: iInputCounts;
  readonly listenerErrors: number;
}

export interface iInputDelivery {
  readonly handled: boolean;
}

// These are private candidate operations. Browser/owner composition validates its
// own custody before calling them; no Game or transport permission is conferred.
export interface iInput {
  start(): tInputResult<number>;
  stop(): tInputResult<void>;
  dispose(): tInputResult<void>;
  reset(): tInputResult<number>;
  registerContext(config: unknown): tInputResult<iContextHandle>;
  removeContext(handle: unknown): tInputResult<void>;
  selectContext(handle: unknown): tInputResult<void>;
  replaceBindings(handle: unknown, bindings: unknown): tInputResult<number>;
  openLayer(context: unknown, layerId: unknown, priority: unknown): tInputResult<iLayerHandle>;
  closeLayer(handle: unknown): tInputResult<void>;
  subscribe(
    layer: unknown,
    actionId: unknown,
    listener: unknown,
  ): tInputResult<iRegistrationHandle>;
  unsubscribe(handle: unknown): tInputResult<void>;
  observeEligibility(observation: unknown): tInputResult<void>;
  press(event: unknown): tInputResult<iInputDelivery>;
  move(event: unknown): tInputResult<iInputDelivery>;
  release(event: unknown): tInputResult<iInputDelivery>;
  cancelPhysical(event: unknown): tInputResult<void>;
  cancelAll(): tInputResult<void>;
  resetPhysical(): tInputResult<void>;
  snapshot(): iInputSnapshot;
  drainOccurrences(scope: unknown): tInputResult<readonly iInputOccurrence[]>;
}

// Neutral structural port, implemented independently by the technical lock owner.
// Element ownership remains in that owner. No target object in action snapshots.
export type tObservedLockRoute = 'unlocked' | 'captured' | 'blocked';
export interface iInputLockObservation {
  readonly route: tObservedLockRoute;
  readonly cleanupPending: boolean;
}
export interface iInputLockPort {
  observe(): iInputLockObservation;
  subscribe(listener: () => void): () => void;
  request(gesture: Event): boolean;
  release(): void;
}
