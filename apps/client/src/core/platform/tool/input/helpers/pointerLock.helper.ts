import type {
  iPointerLockController,
  iPointerLockNativeFacts,
  iPointerLockNativePort,
  iPointerLockObservation,
  iPointerLockSnapshot,
  tPointerLockFailure,
  tPointerLockLifecycle,
  tPointerLockNativeEvent,
  tPointerLockRequestSettlement,
  tPointerLockState,
} from '../type';

interface iOperation {
  readonly generation: number;
  readonly lifecycleGeneration: number;
  custody: 'current' | 'retired';
  settlement: tPointerLockRequestSettlement;
  observedAcquisition: boolean;
  exitRequested: boolean;
  nativeError: boolean;
}

const unknownFacts: iPointerLockNativeFacts = Object.freeze({
  element: 'unknown',
  supported: false,
  targetEligible: false,
  exclusive: false,
});
const maxListeners = 32;

function nextCounter(value: number): number | undefined {
  return Number.isSafeInteger(value) && value >= 0 && value < Number.MAX_SAFE_INTEGER
    ? value + 1
    : undefined;
}

// All state and the native observation capability belong to one controller.
// No acquisition at construction, no timer, and at most one unresolved request.
export function createPointerLockController(
  native: iPointerLockNativePort,
): iPointerLockController {
  let lifecycle: tPointerLockLifecycle = 'stopped';
  let lifecycleGeneration = 0;
  let operationGeneration = 0;
  let observationGeneration = 0;
  let operation: iOperation | undefined;
  let failure: tPointerLockFailure | undefined;
  let facts = unknownFacts;
  let removeNative: (() => void) | undefined;
  let subscriptionUncertain = false;
  let mutating = false;
  let notifying = false;
  let pendingChange = false;
  let pendingError = false;
  let pendingRelease = false;
  const listeners = new Set<{ readonly callback: () => void }>();
  let published: iPointerLockObservation = Object.freeze({
    route: 'blocked',
    cleanupPending: false,
  });

  function readFacts(): iPointerLockNativeFacts {
    try {
      const current = native.read();
      if (
        (current.element === 'none' ||
          current.element === 'target' ||
          current.element === 'foreign' ||
          current.element === 'unknown') &&
        typeof current.supported === 'boolean' &&
        typeof current.targetEligible === 'boolean' &&
        typeof current.exclusive === 'boolean'
      ) {
        return Object.freeze({
          element: current.element,
          supported: current.supported,
          targetEligible: current.targetEligible,
          exclusive: current.exclusive,
        });
      }
    } catch {
      /* Unknown is never an observed release. */
    }
    return unknownFacts;
  }

  function state(): tPointerLockState {
    if (operation?.custody === 'retired') return 'retiredCleanup';
    if (operation?.custody === 'current')
      return operation.observedAcquisition &&
        facts.element === 'target' &&
        facts.exclusive &&
        facts.supported &&
        facts.targetEligible &&
        lifecycle === 'running'
        ? 'locked'
        : 'requesting';
    return failure === undefined ? 'idle' : 'unavailableOrFailed';
  }

  function observation(): iPointerLockObservation {
    const current = state();
    const cleanupPending =
      operation?.custody === 'retired' ||
      subscriptionUncertain ||
      (lifecycle !== 'running' && removeNative !== undefined);
    const route =
      lifecycle !== 'running' || cleanupPending
        ? 'blocked'
        : current === 'locked'
          ? 'captured'
          : operation !== undefined || facts.element !== 'none'
            ? 'blocked'
            : 'unlocked';
    return Object.freeze({ route, cleanupPending });
  }

  function publish(): void {
    if (notifying) return;
    notifying = true;
    try {
      // Only observable route/cleanup transitions notify. Reentrant release
      // is allowed; reentrant request/start is denied. No unbounded callbacks.
      for (let pass = 0; pass < 3; pass++) {
        const current = observation();
        if (
          published.route === current.route &&
          published.cleanupPending === current.cleanupPending
        )
          break;
        published = current;
        for (const listener of [...listeners]) {
          if (!listeners.has(listener)) continue;
          try {
            listener.callback();
          } catch {
            /* Observer failure is isolated. */
          }
        }
      }
    } finally {
      notifying = false;
    }
  }

  function retire(reason?: tPointerLockFailure): void {
    if (reason !== undefined) failure = reason;
    if (operation) operation.custody = 'retired';
  }

  function removeObservation(): boolean {
    if (!removeNative) return !subscriptionUncertain;
    try {
      removeNative();
      removeNative = undefined;
      return true;
    } catch {
      failure = 'cleanupFailed';
      return false;
    }
  }

  function reconcileRetired(retryExit: boolean): void {
    const retired = operation;
    if (!retired || retired.custody !== 'retired') return;
    if (facts.element === 'unknown') {
      failure = 'observationFailed';
      return;
    }
    if (facts.element === 'target') {
      if (!facts.exclusive) {
        failure = 'ambiguousOwnership';
        return;
      }
      // A late observed acquisition belongs to the single unresolved request,
      // but must never activate the captured route.
      retired.observedAcquisition = true;
      if (!retired.exitRequested || retryExit) {
        retired.exitRequested = true;
        try {
          native.exit();
        } catch {
          failure = 'exitFailed';
        }
        // Native exit may be synchronous or deferred. Only actual facts prove
        // release, not its return value. Reentrant events are drained later.
        facts = readFacts();
        if (facts.element === 'target' || facts.element === 'unknown') return;
      } else {
        return;
      }
    }
    // A settled rejected request, observed acquisition followed by loss, or
    // explicit native error for a void request is terminal evidence. Merely
    // observing null while a request is unresolved is NOT terminal evidence.
    if (
      retired.settlement !== 'pending' &&
      (retired.settlement === 'rejected' ||
        retired.observedAcquisition ||
        (retired.settlement === 'void' && retired.nativeError))
    ) {
      operation = undefined;
    }
  }

  function reconcile(event: 'read' | 'change' | 'error' | 'settlement' | 'release'): void {
    facts = readFacts();
    const current = operation;
    if (current?.custody === 'current') {
      if (event === 'error') {
        current.nativeError = true;
        retire('observedError');
      } else if (current.settlement === 'rejected') {
        retire('requestFailed');
      } else if (lifecycle !== 'running' || current.lifecycleGeneration !== lifecycleGeneration) {
        retire();
      } else if (facts.element === 'unknown') {
        retire('observationFailed');
      } else if (facts.element === 'foreign') {
        retire(current.observedAcquisition ? 'lockLost' : 'foreignLock');
      } else if (!facts.exclusive) {
        retire('ambiguousOwnership');
      } else if (!facts.supported || !facts.targetEligible) {
        retire(facts.supported ? 'ineligible' : 'unavailable');
      } else if (facts.element === 'target') {
        // Settlement callbacks do not establish acquisition; a native change
        // or explicit independent read of the actual element does.
        if (event === 'change' || event === 'read') current.observedAcquisition = true;
      } else if (current.observedAcquisition) {
        retire('lockLost');
      }
    } else if (current?.custody === 'retired' && event === 'error') {
      current.nativeError = true;
      failure = 'observedError';
    }

    reconcileRetired(event === 'release');
    if (!operation && lifecycle === 'running') {
      if (facts.element === 'unknown') failure = 'observationFailed';
      else if (facts.element === 'target') failure = 'ambiguousOwnership';
      else if (facts.element === 'foreign') failure = 'foreignLock';
      else if (!facts.exclusive) failure = 'ambiguousOwnership';
      else if (!facts.supported) failure = 'unavailable';
      else if (!facts.targetEligible) failure = 'ineligible';
      // Preserve the last failure on return to null until a fresh request.
    }
    if (lifecycle !== 'running' && !operation) removeObservation();
  }

  function drainNative(): void {
    // At most a small bounded synchronous burst from a native/test capability.
    // A hostile/reentrant port cannot turn cleanup into an unbounded loop.
    for (let pass = 0; pendingRelease || pendingError || pendingChange; pass++) {
      if (pass === 8) {
        pendingRelease = pendingError = pendingChange = false;
        retire('observationFailed');
        return;
      }
      if (pendingRelease) {
        pendingRelease = false;
        retire();
        reconcile('release');
      } else if (pendingError) {
        pendingError = false;
        reconcile('error');
      } else {
        pendingChange = false;
        reconcile('change');
      }
    }
  }

  function transact<T>(callback: () => T): T {
    mutating = true;
    try {
      const result = callback();
      drainNative();
      return result;
    } finally {
      mutating = false;
      publish();
    }
  }

  function nativeEvent(expected: number, event: tPointerLockNativeEvent): void {
    if (expected !== observationGeneration || !removeNative) return;
    if (event !== 'change' && event !== 'error') return;
    if (event === 'error') pendingError = true;
    else pendingChange = true;
    if (!mutating) transact(() => undefined);
  }

  function start(): boolean {
    if (mutating || notifying || lifecycle === 'disposed') return false;
    if (lifecycle === 'running') return removeNative !== undefined;
    if (operation || removeNative || subscriptionUncertain) return false;
    const generation = nextCounter(lifecycleGeneration);
    const observer = nextCounter(observationGeneration);
    if (generation === undefined || observer === undefined) {
      failure = 'counterExhausted';
      return false;
    }
    return transact(() => {
      lifecycleGeneration = generation;
      observationGeneration = observer;
      try {
        removeNative = native.subscribe((event) => nativeEvent(observer, event));
        if (typeof removeNative !== 'function') throw Error('Invalid observation cleanup');
      } catch {
        // A failed acquisition must be atomic in the adapter. If that cannot
        // be established, retain a conservative cleanup hold, not a restart.
        removeNative = undefined;
        subscriptionUncertain = true;
        failure = 'subscriptionFailed';
        return false;
      }
      lifecycle = 'running';
      failure = undefined;
      reconcile('read');
      return true;
    });
  }

  function settle(expected: iOperation, settlement: 'fulfilled' | 'rejected'): void {
    if (operation !== expected || expected.settlement !== 'pending') return;
    // Promise callbacks occur after the native invocation stack unwinds.
    transact(() => {
      if (operation !== expected) return;
      expected.settlement = settlement;
      if (settlement === 'rejected') retire('requestFailed');
      reconcile('settlement');
    });
  }

  function request(gesture: Event): boolean {
    if (
      mutating ||
      notifying ||
      lifecycle !== 'running' ||
      !removeNative ||
      operation ||
      subscriptionUncertain
    )
      return false;
    return transact(() => {
      reconcile('read');
      if (
        operation ||
        facts.element !== 'none' ||
        !facts.supported ||
        !facts.targetEligible ||
        !facts.exclusive
      )
        return false;
      let eligible = false;
      try {
        eligible = native.canRequest(gesture) === true;
      } catch {
        /* Deny. */
      }
      if (!eligible) {
        failure = 'ineligible';
        return false;
      }
      // Recheck after the injected owner gesture predicate.
      facts = readFacts();
      if (facts.element !== 'none' || !facts.supported || !facts.targetEligible || !facts.exclusive)
        return false;
      const generation = nextCounter(operationGeneration);
      if (generation === undefined) {
        failure = 'counterExhausted';
        return false;
      }
      operationGeneration = generation;
      const issued: iOperation = {
        generation,
        lifecycleGeneration,
        custody: 'current',
        settlement: 'pending',
        observedAcquisition: false,
        exitRequested: false,
        nativeError: false,
      };
      operation = issued;
      failure = undefined;
      try {
        const result = native.request(gesture);
        if (result === undefined) issued.settlement = 'void';
        else {
          // Assimilate the returned promise without retaining the event.
          void Promise.resolve(result).then(
            () => settle(issued, 'fulfilled'),
            () => settle(issued, 'rejected'),
          );
        }
        reconcile('settlement');
        return true;
      } catch {
        issued.settlement = 'rejected';
        retire('requestFailed');
        reconcile('settlement');
        return false;
      }
    });
  }

  function release(): void {
    if (mutating) {
      // Fence immediately, defer resource interaction until the outer
      // native invocation returns. Never allow a queued release to activate.
      retire();
      pendingRelease = true;
      return;
    }
    transact(() => {
      retire();
      reconcile('release');
    });
  }

  function finish(next: 'stopped' | 'disposed'): boolean {
    if (mutating) return false;
    if (lifecycle === 'disposed' && next === 'stopped') return false;
    return transact(() => {
      lifecycle = next;
      retire();
      reconcile('release');
      return !operation && !removeNative && !subscriptionUncertain;
    });
  }

  function observe(): iPointerLockObservation {
    if (!mutating && !notifying && (lifecycle === 'running' || operation))
      transact(() => reconcile('read'));
    return observation();
  }

  function subscribe(callback: () => void): () => void {
    if (
      typeof callback !== 'function' ||
      lifecycle === 'disposed' ||
      listeners.size >= maxListeners
    )
      throw Error('Pointer lock observer unavailable');
    const entry = Object.freeze({ callback });
    listeners.add(entry);
    return () => {
      listeners.delete(entry);
    };
  }

  function snapshot(): iPointerLockSnapshot {
    const current = observation();
    const active = operation;
    return Object.freeze({
      ...current,
      lifecycle,
      state: state(),
      failure,
      lifecycleGeneration,
      operationGeneration,
      operation: active
        ? Object.freeze({
            custody: active.custody,
            generation: active.generation,
            lifecycleGeneration: active.lifecycleGeneration,
            settlement: active.settlement,
            observedAcquisition: active.observedAcquisition,
            exitRequested: active.exitRequested,
          })
        : undefined,
      element: facts.element,
      observing: removeNative !== undefined,
    });
  }

  return Object.freeze({
    start,
    stop: () => finish('stopped'),
    dispose: () => {
      const clean = finish('disposed');
      if (lifecycle === 'disposed') listeners.clear();
      return clean;
    },
    observe,
    subscribe,
    request,
    release,
    snapshot,
  });
}
