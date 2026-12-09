// Private browser capability contracts. No dependency on Core Input, Match,
// Game, action sessions or browser globals at module evaluation time.

export type tPointerLockRoute = 'unlocked' | 'captured' | 'blocked';

export type tPointerLockState =
  | 'idle'
  | 'requesting'
  | 'locked'
  | 'unavailableOrFailed'
  | 'retiredCleanup';

export type tPointerLockLifecycle = 'stopped' | 'running' | 'disposed';

export type tPointerLockFailure =
  | 'unavailable'
  | 'ineligible'
  | 'foreignLock'
  | 'ambiguousOwnership'
  | 'requestFailed'
  | 'observedError'
  | 'lockLost'
  | 'observationFailed'
  | 'exitFailed'
  | 'subscriptionFailed'
  | 'cleanupFailed'
  | 'counterExhausted';

// Matching the target is an observation, not proof that this instance owns
// the lock. Unknown must never be treated as an observed null element.
export type tObservedPointerLockElement = 'none' | 'target' | 'foreign' | 'unknown';

export interface iPointerLockNativeFacts {
  readonly element: tObservedPointerLockElement;
  readonly supported: boolean;
  readonly targetEligible: boolean;
  readonly exclusive: boolean;
}

export type tPointerLockNativeEvent = 'change' | 'error';

// The adapter owns the exact injected target and document. A request invokes
// the native method synchronously; void and Promise are distinct outcomes.
// Neither successful invocation nor fulfilled Promise proves acquisition.
export interface iPointerLockNativePort {
  read(): iPointerLockNativeFacts;
  canRequest(gesture: Event): boolean;
  request(gesture: Event): void | Promise<void>;
  // Must recheck exact observed target and exclusive ownership immediately
  // before invoking native exit. Never exit a foreign or unknown element.
  exit(): void;
  // Acquire change/error observation explicitly. Returned cleanup is exact,
  // idempotent and retryable; failed removals must not be reported as success.
  subscribe(listener: (event: tPointerLockNativeEvent) => void): () => void;
}

// Technical composition supplies exclusive target custody, not inferred from
// DOM identity. It must remain valid while a retired request can still acquire.
// No implicit global target selection or ownership transfer.
export interface iPointerLockBrowserOptions {
  readonly document: Document;
  readonly target: Element;
  readonly hasExclusiveCustody: () => boolean;
  // Additional synchronous owner restriction; never substitutes for native
  // trusted gesture checks. The browser adapter may deny even when this is true.
  readonly allowGesture?: (gesture: Event) => boolean;
}

export type tPointerLockRequestSettlement = 'pending' | 'void' | 'fulfilled' | 'rejected';

export interface iPointerLockOperationSnapshot {
  readonly custody: 'current' | 'retired';
  readonly generation: number;
  readonly lifecycleGeneration: number;
  readonly settlement: tPointerLockRequestSettlement;
  // Historical observed acquisition is separate from the current element.
  readonly observedAcquisition: boolean;
  readonly exitRequested: boolean;
}

// Neutral structural handoff; intentionally mirrors only the narrow shape
// consumed by Core Input, without importing that owner's private types.
export interface iPointerLockObservation {
  readonly route: tPointerLockRoute;
  readonly cleanupPending: boolean;
}

export interface iPointerLockSnapshot extends iPointerLockObservation {
  readonly lifecycle: tPointerLockLifecycle;
  readonly state: tPointerLockState;
  readonly failure: tPointerLockFailure | undefined;
  readonly lifecycleGeneration: number;
  readonly operationGeneration: number;
  readonly operation: iPointerLockOperationSnapshot | undefined;
  readonly element: tObservedPointerLockElement;
  readonly observing: boolean;
}

// The minimal input-facing capability grants no semantic authority and does
// not expose the element, native event stream or raw browser errors.
export interface iPointerLockPort {
  observe(): iPointerLockObservation;
  subscribe(listener: () => void): () => void;
  request(gesture: Event): boolean;
  release(): void;
}

// Explicit owner lifetime. start does not acquire capture; release retires
// current work without disposing the capability. Stop/dispose must retain
// minimal native observation while unresolved custody/cleanup remains.
export interface iPointerLockController extends iPointerLockPort {
  start(): boolean;
  stop(): boolean;
  dispose(): boolean;
  snapshot(): iPointerLockSnapshot;
}
