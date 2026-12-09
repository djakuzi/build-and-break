import type {
  iInput,
  iInputDelivery,
  iInputLockPort,
  iInputScopeStamp,
  tInputResult,
  tObservedLockRoute,
  tRouteEligibility,
} from '../type';
import { equalInputScope, isPositiveInputCounter } from '../contexts/bindings';
import {
  readDomAvailability,
  preventHandledDefault,
  type iDomAvailabilityOptions,
} from '../dom/availability';
import {
  keyboardEligibility,
  normalizeKeyboardPress,
  normalizeKeyboardRelease,
  readKeyboardModifiers,
} from '../sources/keyboard/keyboard';
import {
  createMouseRouteCustody,
  normalizeMouseOperation,
  type iMouseSourceBatch,
} from '../sources/mouse/lockedMouse';
import type { tMouseTransition } from '../sources/pointer/pointer';

export interface iBrowserSourcesOptions extends iDomAvailabilityOptions {
  readonly window: Window;
  readonly input: iInput;
  readonly lock: iInputLockPort;
  // Explicit owner gesture selection; default is no lock activation.
  readonly wantsLock?: (event: PointerEvent) => boolean;
}

type tSourceStatus = 'stopped' | 'running' | 'faulted' | 'disposed';
type tSourceFailure =
  'busy' | 'disposed' | 'environment' | 'input' | 'acquisition' | 'cleanup' | 'capacity';
type tSourceResult =
  { readonly kind: 'ok' } | { readonly kind: 'rejected'; readonly reason: tSourceFailure };

const ok: tSourceResult = Object.freeze({ kind: 'ok' });
function rejected(reason: tSourceFailure): tSourceResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function sameScope(
  left: iInputScopeStamp | undefined,
  right: iInputScopeStamp | undefined,
): boolean {
  return left === undefined
    ? right === undefined
    : right !== undefined && equalInputScope(left, right);
}

// All native resources are instance-owned. Import and construction acquire
// nothing. Event and callback capabilities are used only synchronously.
export function createBrowserSources(options: iBrowserSourcesOptions) {
  const { window, document, input, lock } = options;
  const mouse = createMouseRouteCustody();
  const removals: (() => void)[] = [];
  let status: tSourceStatus = 'stopped';
  let generation = 0;
  let changing = false;
  let dispatching = false;
  let pendingLockObservation = false;
  let nestedEvent = false;
  let composing = false;
  let focusBlocked = false;
  let blurred = false;
  let lastModifiers = 0;
  let sourceFailure: tSourceFailure | undefined;

  function active(expected: number): boolean {
    const current = input.snapshot();
    return (
      status === 'running' &&
      generation === expected &&
      current.lifecycle === 'running' &&
      current.sourceGeneration === expected
    );
  }

  function observedLock(): { route: tObservedLockRoute; cleanupPending: boolean } {
    try {
      const current = lock.observe();
      if (
        (current.route === 'unlocked' ||
          current.route === 'captured' ||
          current.route === 'blocked') &&
        typeof current.cleanupPending === 'boolean'
      )
        return { route: current.route, cleanupPending: current.cleanupPending };
    } catch {
      /* Missing technical evidence must not authorize capture. */
    }
    return { route: 'blocked', cleanupPending: true };
  }

  function requestRelease(): boolean {
    try {
      lock.release();
      return true;
    } catch {
      return false;
    }
  }

  function removeAcquired(): boolean {
    for (let index = removals.length - 1; index >= 0; index--) {
      const undo = removals[index];
      if (!undo) continue;
      try {
        undo();
        removals.splice(index, 1);
      } catch {
        // Keep the unresolved exact callback/removal capability for retry.
      }
    }
    return removals.length === 0;
  }

  function cleanup(): boolean {
    const listeners = removeAcquired();
    const released = requestRelease();
    const observed = observedLock();
    return listeners && released && !observed.cleanupPending && observed.route !== 'captured';
  }

  function clearPhysical(): void {
    mouse.resetPhysical();
    mouse.switchRoute('blocked');
    lastModifiers = 0;
    composing = false;
  }

  function terminate(next: tSourceStatus): boolean {
    // Fence handlers before any terminal callback or resource operation.
    status = next;
    generation = 0;
    pendingLockObservation = false;
    nestedEvent = false;
    clearPhysical();
    focusBlocked = true;
    blurred = true;
    const result = next === 'disposed' ? input.dispose() : input.stop();
    const clean = cleanup();
    return result.kind === 'ok' && clean;
  }

  function fail(reason: tSourceFailure): void {
    sourceFailure = reason;
    if (status !== 'running') return;
    changing = true;
    try {
      if (!terminate('faulted')) sourceFailure = 'cleanup';
    } finally {
      changing = false;
    }
  }

  function deliver(batch: iMouseSourceBatch, expected: number, event?: Event): boolean {
    if (batch.status === 'ignored') return false;
    const modifiers = batch.modifiers ?? lastModifiers;
    const origin = input.snapshot().scope;
    let handled = false;
    for (const operation of batch.operations) {
      if (!active(expected)) return false;
      const normalized = normalizeMouseOperation(operation, expected, modifiers);
      if (!normalized) {
        fail('input');
        return false;
      }
      let result: tInputResult<iInputDelivery> | undefined;
      if (operation.kind === 'cancel' || operation.kind === 'retire') {
        if (input.cancelPhysical(normalized).kind !== 'ok') {
          if (active(expected)) fail('input');
          return false;
        }
        if (operation.kind === 'retire' && active(expected)) {
          // A bookkeeping release can never activate a release-trigger action.
          result = input.release(normalized);
        }
      } else if (operation.kind === 'release') {
        result = input.release(normalized);
      } else if (operation.kind === 'move') {
        result = input.move(normalized);
      } else {
        const current = input.snapshot();
        const repeat =
          operation.kind === 'suppress' ||
          !sameScope(origin, current.scope) ||
          pendingLockObservation ||
          nestedEvent ||
          batch.status !== 'accepted';
        result = input.press(Object.freeze({ ...normalized, repeat }));
      }
      if (result?.kind === 'rejected') {
        if (active(expected)) fail(result.reason === 'capacity' ? 'capacity' : 'input');
        return false;
      }
      if (result?.kind === 'ok' && result.value.handled && operation.kind !== 'retire')
        handled = true;
    }
    if (batch.status === 'capacity') {
      fail('capacity');
      return false;
    }
    if (event && handled && active(expected) && !pendingLockObservation && !nestedEvent) {
      preventHandledDefault(event, input.snapshot().eligibility, {
        kind: 'ok',
        value: { handled: true },
      });
    }
    return handled;
  }

  function observe(expected: number, event?: Event, keyboard?: KeyboardEvent): boolean {
    if (!active(expected)) return false;
    // After a window blur, a fresh actual focus observation may restore the
    // route; a focusout still requires a subsequent focusin.
    if (blurred && event && document.hasFocus() && document.visibilityState === 'visible') {
      blurred = false;
      focusBlocked = false;
    }
    const route = observedLock().route;
    let eligibility: tRouteEligibility = readDomAvailability(options, {
      composing,
      focusBlocked,
      ...(event ? { event } : {}),
    });
    if (keyboard) eligibility = keyboardEligibility(keyboard, eligibility);
    if (route === 'blocked' && eligibility === 'eligible') eligibility = 'lockBlocked';
    const result = input.observeEligibility({ sourceGeneration: expected, route, eligibility });
    if (result.kind !== 'ok') {
      if (active(expected)) fail('input');
      return false;
    }
    if (!active(expected)) return false;
    deliver(mouse.switchRoute(route), expected);
    return active(expected);
  }

  function physicalReset(expected: number): void {
    if (!active(expected)) return;
    focusBlocked = true;
    blurred = true;
    clearPhysical();
    const blocked = input.observeEligibility({
      sourceGeneration: expected,
      route: 'blocked',
      eligibility: 'focusBlocked',
    });
    if (blocked.kind !== 'ok' || !active(expected)) return;
    if (input.resetPhysical().kind !== 'ok') {
      if (active(expected)) fail('input');
      return;
    }
    if (!requestRelease()) fail('cleanup');
  }

  function run(expected: number, handler: () => void, lockEvent = false): void {
    if (!active(expected)) return;
    if (dispatching) {
      if (lockEvent) pendingLockObservation = true;
      else nestedEvent = true;
      return;
    }
    dispatching = true;
    try {
      handler();
      // No new activation from an obsolete route, and no silently lost nested
      // physical release. Bound reentrant reconciliation, fail closed on churn.
      for (
        let attempt = 0;
        active(expected) && (nestedEvent || pendingLockObservation);
        attempt++
      ) {
        if (attempt === 2) {
          fail('input');
          break;
        }
        const reset = nestedEvent;
        nestedEvent = false;
        pendingLockObservation = false;
        if (reset) physicalReset(expected);
        else observe(expected);
      }
    } catch {
      if (active(expected)) fail('input');
    } finally {
      dispatching = false;
    }
  }

  function keyboardEvent(expected: number, event: KeyboardEvent, down: boolean): void {
    if (!observe(expected, event, event)) return;
    const normalized = down
      ? normalizeKeyboardPress(event, expected)
      : normalizeKeyboardRelease(event, expected);
    if (!normalized) {
      if (input.cancelAll().kind !== 'ok' && active(expected)) fail('input');
      return;
    }
    lastModifiers = normalized.modifiers;
    // Reentrant lock invalidation must never cause a fresh keyboard activation.
    const result = down
      ? input.press({
          ...normalized,
          repeat: event.repeat || pendingLockObservation || nestedEvent,
        })
      : input.release(normalized);
    if (result.kind === 'rejected') {
      if (active(expected)) fail(result.reason === 'capacity' ? 'capacity' : 'input');
      return;
    }
    if (active(expected) && !pendingLockObservation && !nestedEvent)
      preventHandledDefault(event, input.snapshot().eligibility, result);
  }

  function pointerEvent(expected: number, event: PointerEvent, transition: tMouseTransition): void {
    // Reject nonselected source and non-mouse pointers before touching
    // eligibility or the physical ledger.
    if (observedLock().route !== 'unlocked' || event.pointerType !== 'mouse') return;
    if (!observe(expected, event) || mouse.readRoute() !== 'unlocked') return;
    const modifiers = readKeyboardModifiers(event);
    if (modifiers !== undefined) lastModifiers = modifiers;
    const before = input.snapshot();
    const consume =
      transition === 'down' &&
      event.button === 0 &&
      before.eligibility === 'eligible' &&
      options.wantsLock?.(event) === true;
    const result = mouse.pointer(
      transition,
      event,
      consume || pendingLockObservation || nestedEvent,
    );
    deliver(result, expected, consume ? undefined : event);

    // Suppression is a successful physical transition, not a handled action.
    // Do not infer request eligibility from the semantic delivery result.
    if (
      !consume ||
      result.status !== 'accepted' ||
      !active(expected) ||
      pendingLockObservation ||
      nestedEvent
    )
      return;
    const suppressed = result.operations.some(
      (operation) =>
        operation.kind === 'suppress' &&
        operation.physical.kind === 'pointer' &&
        operation.physical.pointerId === event.pointerId &&
        operation.physical.button === 0,
    );
    if (!suppressed) return;
    const current = input.snapshot();
    if (
      !sameScope(before.scope, current.scope) ||
      current.eligibility !== 'eligible' ||
      current.route !== 'unlocked' ||
      observedLock().route !== 'unlocked' ||
      pendingLockObservation ||
      nestedEvent ||
      !active(expected)
    )
      return;
    // The exact fresh down has been consumed; the native owner alone
    // validates trusted gesture and exclusive custody at invocation.
    lock.request(event);
    observe(expected);
  }

  function mouseEvent(expected: number, event: MouseEvent, transition: tMouseTransition): void {
    if (observedLock().route !== 'captured') return;
    if (!observe(expected, event) || mouse.readRoute() !== 'captured') return;
    const modifiers = readKeyboardModifiers(event);
    if (modifiers !== undefined) lastModifiers = modifiers;
    deliver(mouse.mouse(transition, event), expected, event);
  }

  function acquire(
    target: EventTarget,
    name: string,
    expected: number,
    callback: (event: Event) => void,
    passive: boolean,
    capture = true,
  ): void {
    const handler: EventListener = (event) => run(expected, () => callback(event));
    target.addEventListener(name, handler, { capture, passive });
    removals.push(() => target.removeEventListener(name, handler, capture));
  }

  function install(expected: number): void {
    acquire(
      window,
      'keydown',
      expected,
      (e) => keyboardEvent(expected, e as KeyboardEvent, true),
      false,
    );
    acquire(
      window,
      'keyup',
      expected,
      (e) => keyboardEvent(expected, e as KeyboardEvent, false),
      false,
    );
    // Element blur is non-bubbling but reaches a capturing Window listener.
    // Only Window blur may clear physical custody; element focusout must
    // retain suppressed down identities until release or real physical reset.
    acquire(window, 'blur', expected, () => physicalReset(expected), true, false);
    acquire(
      document,
      'focusin',
      expected,
      () => {
        focusBlocked = false;
        blurred = false;
        observe(expected);
      },
      true,
    );
    acquire(
      document,
      'focusout',
      expected,
      () => {
        focusBlocked = true;
        blurred = false;
        observe(expected);
        if (!requestRelease()) fail('cleanup');
      },
      true,
    );
    acquire(
      document,
      'compositionstart',
      expected,
      () => {
        composing = true;
        observe(expected);
        if (!requestRelease()) fail('cleanup');
      },
      true,
    );
    acquire(
      document,
      'compositionend',
      expected,
      () => {
        composing = false;
        observe(expected);
      },
      true,
    );
    acquire(
      document,
      'visibilitychange',
      expected,
      () => {
        if (document.visibilityState !== 'visible') physicalReset(expected);
        else observe(expected);
      },
      true,
    );
    acquire(
      document,
      'pointerdown',
      expected,
      (e) => pointerEvent(expected, e as PointerEvent, 'down'),
      false,
    );
    acquire(
      document,
      'pointerup',
      expected,
      (e) => pointerEvent(expected, e as PointerEvent, 'up'),
      false,
    );
    acquire(
      document,
      'pointermove',
      expected,
      (e) => pointerEvent(expected, e as PointerEvent, 'move'),
      false,
    );
    for (const name of ['pointercancel', 'lostpointercapture']) {
      acquire(
        document,
        name,
        expected,
        (e) => {
          if (mouse.readRoute() !== 'unlocked') return;
          deliver(mouse.cancelPointer((e as PointerEvent).pointerId), expected);
        },
        true,
      );
    }
    acquire(
      document,
      'mousedown',
      expected,
      (e) => mouseEvent(expected, e as MouseEvent, 'down'),
      false,
    );
    acquire(
      document,
      'mouseup',
      expected,
      (e) => mouseEvent(expected, e as MouseEvent, 'up'),
      false,
    );
    acquire(
      document,
      'mousemove',
      expected,
      (e) => mouseEvent(expected, e as MouseEvent, 'move'),
      false,
    );
    const unsubscribe = lock.subscribe(() =>
      run(
        expected,
        () => {
          observe(expected);
        },
        true,
      ),
    );
    removals.push(unsubscribe);
  }

  function start(): tSourceResult {
    if (status === 'disposed') return rejected('disposed');
    if (changing || dispatching) return rejected('busy');
    if (status === 'running') return active(generation) ? ok : rejected('input');
    const before = observedLock();
    if (removals.length !== 0 || before.cleanupPending || before.route === 'captured')
      return rejected('cleanup');
    if (status === 'faulted') return rejected(sourceFailure ?? 'input');
    changing = true;
    try {
      if (
        window.document !== document ||
        document.defaultView !== window ||
        options.root.ownerDocument !== document ||
        !options.root.isConnected ||
        input.snapshot().lifecycle !== 'stopped'
      )
        return rejected('environment');
      const started = input.start();
      if (started.kind !== 'ok' || !isPositiveInputCounter(started.value)) return rejected('input');
      generation = started.value;
      sourceFailure = undefined;
      clearPhysical();
      focusBlocked = false;
      blurred = false;
      // Do not expose a live handler until every acquisition has succeeded.
      install(generation);
      status = 'running';
      if (!observe(generation)) {
        if (status === 'running') terminate('faulted');
        return rejected(sourceFailure ?? 'input');
      }
      return ok;
    } catch {
      sourceFailure = 'acquisition';
      if (!terminate('stopped')) sourceFailure = 'cleanup';
      return rejected(sourceFailure);
    } finally {
      changing = false;
    }
  }

  function stop(): tSourceResult {
    if (status === 'disposed') return rejected('disposed');
    if (changing) return rejected('busy');
    changing = true;
    try {
      const clean = terminate('stopped');
      sourceFailure = clean ? undefined : 'cleanup';
      return clean ? ok : rejected('cleanup');
    } finally {
      changing = false;
    }
  }

  function dispose(): tSourceResult {
    if (changing) return rejected('busy');
    changing = true;
    try {
      const clean = terminate('disposed');
      sourceFailure = clean ? undefined : 'cleanup';
      return clean ? ok : rejected('cleanup');
    } finally {
      changing = false;
    }
  }

  return Object.freeze({
    start,
    stop,
    dispose,
    snapshot: () =>
      Object.freeze({
        status,
        sourceGeneration: generation,
        outstandingSubscriptions: removals.length,
        lockCleanupPending: observedLock().cleanupPending,
        failure: sourceFailure,
      }),
  });
}
