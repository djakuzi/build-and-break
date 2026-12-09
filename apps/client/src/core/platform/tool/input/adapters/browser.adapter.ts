import type {
  iPointerLockBrowserOptions,
  iPointerLockNativeFacts,
  iPointerLockNativePort,
  tObservedPointerLockElement,
  tPointerLockNativeEvent,
} from '../type';

const unknownFacts: iPointerLockNativeFacts = Object.freeze({
  element: 'unknown',
  supported: false,
  targetEligible: false,
  exclusive: false,
});

interface iObservationLease {
  live: boolean;
  readonly removals: (() => void)[];
}

// The native adapter owns only the exact injected document/target capability.
// No global document access, listener acquisition, or request at construction.
export function createBrowserPointerLockAdapter(
  options: iPointerLockBrowserOptions,
): iPointerLockNativePort {
  const { document, target } = options;
  let observation: iObservationLease | undefined;

  function targetEligible(): boolean {
    const view = document.defaultView;
    if (
      !view ||
      !(target instanceof view.Element) ||
      target.ownerDocument !== document ||
      !target.isConnected ||
      !document.documentElement.contains(target) ||
      document.visibilityState !== 'visible' ||
      !document.hasFocus()
    )
      return false;
    // The qualified candidate is ordinary light DOM only. An unavailable
    // target must not become eligible through an inert/hidden ancestor.
    let current: Element | null = target;
    for (let depth = 0; current !== null && depth < 128; depth++) {
      const style = view.getComputedStyle(current);
      if (
        current.hasAttribute('hidden') ||
        current.hasAttribute('inert') ||
        current.hasAttribute('disabled') ||
        current.matches(':disabled') ||
        current.getAttribute('aria-disabled') === 'true' ||
        current.getAttribute('aria-hidden') === 'true' ||
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.visibility === 'collapse' ||
        style.contentVisibility === 'hidden'
      )
        return false;
      if (current === document.documentElement) return true;
      current = current.parentElement;
    }
    return false;
  }

  function observedElement(): tObservedPointerLockElement {
    try {
      if (!('pointerLockElement' in document)) return 'unknown';
      const element = document.pointerLockElement;
      if (element === null) return 'none';
      if (element === target) return 'target';
      const view = document.defaultView;
      return view && element instanceof view.Element ? 'foreign' : 'unknown';
    } catch {
      return 'unknown';
    }
  }

  function exclusive(): boolean {
    try {
      return options.hasExclusiveCustody() === true;
    } catch {
      return false;
    }
  }

  function read(): iPointerLockNativeFacts {
    // Observation of a held target must survive loss of focus or eligibility:
    // those conditions close activation but do not prove native release.
    const element = observedElement();
    try {
      const supported =
        'pointerLockElement' in document &&
        typeof target.requestPointerLock === 'function' &&
        typeof document.exitPointerLock === 'function';
      return Object.freeze({
        element,
        supported,
        targetEligible: targetEligible(),
        exclusive: exclusive(),
      });
    } catch {
      return Object.freeze({ ...unknownFacts, element, exclusive: exclusive() });
    }
  }

  function isGesture(gesture: Event): boolean {
    try {
      const view = document.defaultView;
      if (
        !view ||
        !(gesture instanceof view.MouseEvent) ||
        gesture.isTrusted !== true ||
        gesture.eventPhase === 0 ||
        gesture.defaultPrevented ||
        gesture.button !== 0 ||
        !['pointerdown', 'mousedown', 'click'].includes(gesture.type)
      )
        return false;
      if (gesture.type === 'pointerdown') {
        if (
          typeof view.PointerEvent !== 'function' ||
          !(gesture instanceof view.PointerEvent) ||
          gesture.pointerType !== 'mouse' ||
          gesture.isPrimary !== true
        )
          return false;
      }
      if (gesture.type === 'click' && gesture.detail < 1) return false;
      const origin = gesture.target;
      const path = gesture.composedPath();
      if (
        !(origin instanceof view.Element) ||
        origin.ownerDocument !== document ||
        !target.contains(origin) ||
        path.length === 0 ||
        path.length > 128 ||
        path[0] !== origin ||
        !path.includes(target) ||
        !path.includes(document)
      )
        return false;
      // Do not require a separate fullscreen transition. When the activation
      // API is present, reject a gesture with no current transient activation.
      const activation = view.navigator.userActivation;
      if (activation !== undefined && activation.isActive !== true) return false;
      return true;
    } catch {
      return false;
    }
  }

  function canRequest(gesture: Event): boolean {
    const before = read();
    if (
      before.element !== 'none' ||
      !before.supported ||
      !before.targetEligible ||
      !before.exclusive ||
      !isGesture(gesture)
    )
      return false;
    try {
      if (options.allowGesture !== undefined && options.allowGesture(gesture) !== true)
        return false;
    } catch {
      return false;
    }
    // An owner callback may change the document, eligibility or custody.
    const after = read();
    return (
      after.element === 'none' &&
      after.supported &&
      after.targetEligible &&
      after.exclusive &&
      isGesture(gesture)
    );
  }

  function request(gesture: Event): void | Promise<void> {
    // Revalidate at the actual invocation boundary, not just at preflight.
    if (!canRequest(gesture)) throw Error('Pointer lock request denied');
    // Keep the receiver, issue synchronously, and preserve the native
    // void/Promise distinction. No raw movement option or fallback request.
    return target.requestPointerLock();
  }

  function exit(): void {
    // Exit remains permitted after eligibility is lost, but only for the
    // exact observed target while the injected exclusive lease still holds.
    if (
      !exclusive() ||
      observedElement() !== 'target' ||
      typeof document.exitPointerLock !== 'function'
    )
      throw Error('Pointer lock exit denied');
    document.exitPointerLock();
  }

  function cleanup(lease: iObservationLease): boolean {
    lease.live = false;
    for (let index = lease.removals.length - 1; index >= 0; index--) {
      const remove = lease.removals[index];
      if (!remove) continue;
      try {
        remove();
        lease.removals.splice(index, 1);
      } catch {
        // Retain failed removal capability and fence its callback.
      }
    }
    if (lease.removals.length !== 0) return false;
    if (observation === lease) observation = undefined;
    return true;
  }

  function subscribe(listener: (event: tPointerLockNativeEvent) => void): () => void {
    if (typeof listener !== 'function' || observation !== undefined)
      throw Error('Pointer lock observation unavailable');
    const lease: iObservationLease = { live: false, removals: [] };
    observation = lease;
    function acquire(name: string, event: tPointerLockNativeEvent): void {
      const callback: EventListener = () => {
        if (lease.live && observation === lease) listener(event);
      };
      document.addEventListener(name, callback, false);
      lease.removals.push(() => document.removeEventListener(name, callback, false));
    }
    try {
      acquire('pointerlockchange', 'change');
      acquire('pointerlockerror', 'error');
      lease.live = true;
    } catch {
      // If rollback itself fails, do not claim clean acquisition or allow
      // a replacement lease. The controller records an unresolved hold.
      if (!cleanup(lease)) throw Error('Pointer lock observation rollback failed');
      throw Error('Pointer lock observation acquisition failed');
    }
    return () => {
      if (!cleanup(lease)) throw Error('Pointer lock observation cleanup failed');
    };
  }

  return Object.freeze({ read, canRequest, request, exit, subscribe });
}
