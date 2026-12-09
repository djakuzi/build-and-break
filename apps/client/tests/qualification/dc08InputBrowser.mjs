// DC08 Chromium-only qualification. Driver actions must originate from
// Playwright keyboard/mouse APIs, never dispatchEvent as trusted evidence.
import { createBrowserSources } from '../../src/core/input/lifecycle/browserSources.ts';
import { readDomAvailability } from '../../src/core/input/dom/availability.ts';
import { createBrowserPointerLockAdapter } from '../../src/core/platform/tool/input/adapters/browser.adapter.ts';
import { createPointerLockController } from '../../src/core/platform/tool/input/helpers/pointerLock.helper.ts';
import {
  check,
  equal,
  ok,
  config,
  binding,
  keyboard,
  inputFixture,
  assertPhysicalClear,
  assertNoLiveWork,
  injectedLockPort,
} from './dc08InputFixture.mjs';

const evidenceClasses = Object.freeze({
  B001: 'trusted-keyboard-real-dom',
  B002: 'synthetic-keyboard-real-dom',
  B003: 'trusted-repeat-real-dom',
  B004: 'trusted-editable-real-dom',
  B005: 'trusted-native-keyboard',
  B006: 'trusted-native-click',
  B007: 'synthetic-composition-real-dom',
  B008: 'real-focus-synthetic-keyboard',
  B009: 'synthetic-pointer-chord-real-dom',
  B010: 'trusted-pointer-compatibility',
  B011: 'synthetic-pointer-cancellation',
  B012: 'synthetic-blur-real-dom',
  B013: 'actual-dom-eligibility',
  B014: 'synthetic-cancelable-real-dom',
  B015: 'actual-visibility-and-injected-hidden',
  B016: 'actual-listeners-stale-callback-injection',
});

function createRoot() {
  check(document.getElementById('dc08-root') === null, 'prior root leaked');
  const root = document.createElement('section');
  root.id = 'dc08-root';
  const surface = document.createElement('div');
  surface.id = 'dc08-surface';
  surface.tabIndex = 0;
  surface.textContent = 'Input qualification surface';
  surface.style.cssText = 'display:block;width:240px;height:80px;background:#ddd;';
  const editor = document.createElement('input');
  editor.id = 'dc08-editor';
  editor.type = 'text';
  const button = document.createElement('button');
  button.id = 'dc08-button';
  button.type = 'button';
  button.textContent = 'Native button';
  root.append(surface, editor, button);
  document.body.append(root);
  return { root, surface, editor, button };
}

// Instrument actual registration/removal without replacing browser dispatch.
// Record only the selected source lease; restore exact original descriptors.
function trackListeners(targets) {
  const records = [],
    retained = [],
    restore = [];
  for (const [owner, target] of targets) {
    const add = target.addEventListener,
      remove = target.removeEventListener;
    const addDescriptor = Object.getOwnPropertyDescriptor(target, 'addEventListener');
    const removeDescriptor = Object.getOwnPropertyDescriptor(target, 'removeEventListener');
    const capture = (options) =>
      typeof options === 'boolean' ? options : options?.capture === true;
    Object.defineProperty(target, 'addEventListener', {
      configurable: true,
      writable: true,
      value(type, callback, options) {
        add.call(this, type, callback, options);
        const entry = { owner, type, callback, capture: capture(options) };
        records.push(entry);
        retained.push(entry);
      },
    });
    Object.defineProperty(target, 'removeEventListener', {
      configurable: true,
      writable: true,
      value(type, callback, options) {
        remove.call(this, type, callback, options);
        const index = records.findIndex(
          (entry) =>
            entry.owner === owner &&
            entry.type === type &&
            entry.callback === callback &&
            entry.capture === capture(options),
        );
        if (index >= 0) records.splice(index, 1);
      },
    });
    restore.push(() => {
      if (addDescriptor) Object.defineProperty(target, 'addEventListener', addDescriptor);
      else delete target.addEventListener;
      if (removeDescriptor) Object.defineProperty(target, 'removeEventListener', removeDescriptor);
      else delete target.removeEventListener;
    });
  }
  return {
    records,
    retained,
    restore: () => {
      for (const undo of restore.reverse()) undo();
    },
  };
}

function browserFixture(options = {}) {
  const dom = createRoot();
  const configuration = config();
  configuration.bindings.push(
    binding(keyboard('Space'), 'edge'),
    binding(keyboard('Enter'), 'edge'),
  );
  const f = inputFixture({ config: configuration, start: false });
  // This port is deliberately injected for DOM-only qualification. Actual
  // native pointer lock is exercised exclusively by runNativeLockProbe.
  const lock = injectedLockPort();
  dom.surface.focus();
  const tracking = options.track
    ? trackListeners([
        ['window', window],
        ['document', document],
      ])
    : undefined;
  const sources = createBrowserSources({
    window,
    document,
    root: dom.root,
    input: f.input,
    lock: lock.port,
  });
  const result = sources.start();
  function cleanup() {
    try {
      ok(sources.dispose());
      equal(sources.snapshot().outstandingSubscriptions, 0);
      equal(lock.listeners.size, 0);
      if (tracking) equal(tracking.records.length, 0);
      assertPhysicalClear(f.snapshot());
    } finally {
      tracking?.restore();
      dom.root.remove();
    }
  }
  if (result.kind !== 'ok') {
    cleanup();
    throw Error('browser source acquisition rejected: ' + JSON.stringify(result));
  }
  return { ...f, ...dom, lock, sources, tracking, cleanup };
}
function keyEvent(target, type, code, extra = {}) {
  const event = new KeyboardEvent(type, {
    code,
    key: 'unrelated',
    bubbles: true,
    cancelable: true,
    composed: true,
    ...extra,
  });
  check(!event.isTrusted, 'synthetic event marked trusted');
  target.dispatchEvent(event);
  return event;
}
function pointerEvent(target, type, button, buttons, extra = {}) {
  const event = new PointerEvent(type, {
    pointerType: 'mouse',
    pointerId: 7,
    isPrimary: true,
    button,
    buttons,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...extra,
  });
  check(!event.isTrusted, 'synthetic pointer marked trusted');
  target.dispatchEvent(event);
  return event;
}
const down = (f, code = 'KeyW', extra) => keyEvent(f.surface, 'keydown', code, extra);
const up = (f, code = 'KeyW') => keyEvent(f.surface, 'keyup', code);
const value = (f, expected) => equal(f.value('held'), expected);
const sessions = (f, expected) => equal(f.snapshot().counts.sessions, expected);
const edges = (f) => ok(f.drain()).map((entry) => [entry.actionId, entry.trigger]);

// Driver contract: async ({kind:'keyDown'|'keyUp',key:string} or
// {kind:'click',target:'surface'|'button'|'editor'|'nativeLock'}) => void.
// The host must whitelist and execute these as actual Playwright actions.
export async function runBrowser(driver) {
  check(typeof driver === 'function', 'trusted driver unavailable');
  const cases = [],
    failures = [],
    evidence = [];
  async function test(id, name, action, options) {
    let f;
    let message;
    try {
      f = browserFixture(options);
      await action(f);
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    } finally {
      if (f) {
        try {
          f.cleanup();
        } catch (error) {
          const detail = error instanceof Error ? error.message : String(error);
          message = (message ? message + '; ' : '') + 'cleanup: ' + detail;
        }
      }
    }
    const pass = message === undefined;
    cases.push({ id, name, pass });
    if (!pass) failures.push({ id, message });
    evidence.push({ id, classification: evidenceClasses[id] });
  }
  const keyDown = (key) => driver({ kind: 'keyDown', key });
  const keyUp = (key) => driver({ kind: 'keyUp', key });
  const click = (target) => driver({ kind: 'click', target });

  await test(
    'B001',
    'actual listener lifecycle and DOM keyboard',
    async (f) => {
      equal(f.tracking.records.length, 16);
      equal(f.sources.snapshot().outstandingSubscriptions, 17);
      const trusted = [];
      f.surface.addEventListener('keydown', (event) => trusted.push(event.isTrusted));
      f.listen('held');
      await keyDown('w');
      try {
        value(f, true);
        equal(trusted, [true]);
      } finally {
        await keyUp('w');
      }
      value(f, false);
      equal(f.phases(), [
        ['held', 'press'],
        ['held', 'release'],
      ]);
      ok(f.sources.stop());
      equal(f.tracking.records.length, 0);
      equal(f.lock.listeners.size, 0);
    },
    { track: true },
  );
  await test('B002', 'synthetic code versus key no fallback', (f) => {
    f.listen('held');
    down(f, '', { key: 'w' });
    value(f, false);
    down(f, 'KeyW', { key: 'z' });
    value(f, true);
    up(f);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'release'],
    ]);
  });
  await test('B003', 'repeated trusted key no duplicate', async (f) => {
    const seen = [];
    f.surface.addEventListener('keydown', (event) => seen.push([event.isTrusted, event.repeat]));
    f.listen('held');
    await keyDown('w');
    try {
      await keyDown('w');
      value(f, true);
      sessions(f, 1);
      equal(seen, [
        [true, false],
        [true, true],
      ]);
    } finally {
      await keyUp('w');
    }
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'release'],
    ]);
  });
  await test('B004', 'actual focus editable denial', async (f) => {
    f.listen('held');
    f.editor.focus();
    equal(document.activeElement, f.editor);
    const seen = [];
    f.editor.addEventListener('keydown', (event) =>
      seen.push([event.isTrusted, event.defaultPrevented]),
    );
    await keyDown('w');
    try {
      value(f, false);
      equal(f.snapshot().eligibility, 'editable');
    } finally {
      await keyUp('w');
    }
    equal(f.editor.value, 'w');
    equal(seen, [[true, false]]);
    equal(f.phases(), []);
  });
  await test('B005', 'actual native button keyboard activation once', async (f) => {
    let clicks = 0,
      trusted = false;
    f.button.addEventListener('click', (event) => {
      clicks++;
      trusted = event.isTrusted;
    });
    f.listen('edge');
    f.button.focus();
    await keyDown('Space');
    try {
      sessions(f, 0);
    } finally {
      await keyUp('Space');
    }
    equal(clicks, 1);
    equal(trusted, true);
    equal(f.phases(), []);
    equal(f.snapshot().counts.occurrences, 0);
  });
  await test('B006', 'actual native click no custom duplicate', async (f) => {
    const clicks = [];
    f.button.addEventListener('click', (event) => clicks.push(event.isTrusted));
    f.listen('drag');
    await click('button');
    equal(clicks, [true]);
    equal(f.phases(), []);
    sessions(f, 0);
  });
  await test('B007', 'synthetic IME composition denial', (f) => {
    f.listen('held');
    f.surface.dispatchEvent(
      new CompositionEvent('compositionstart', { bubbles: true, composed: true }),
    );
    down(f, 'KeyW', { isComposing: true });
    value(f, false);
    equal(f.snapshot().eligibility, 'composing');
    f.surface.dispatchEvent(
      new CompositionEvent('compositionend', { bubbles: true, composed: true }),
    );
    down(f);
    value(f, false);
    up(f);
    down(f);
    value(f, true);
    up(f);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'release'],
    ]);
  });
  await test('B008', 'focusout new focus fresh press only', (f) => {
    f.listen('held');
    down(f);
    f.editor.focus();
    value(f, false);
    f.surface.focus();
    equal(document.activeElement, f.surface);
    down(f);
    value(f, false);
    up(f);
    down(f);
    value(f, true);
    up(f);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
      ['held', 'press'],
      ['held', 'release'],
    ]);
  });
  await test('B009', 'DOM pointer multibutton synthetic chord', (f) => {
    f.listen('drag');
    pointerEvent(f.surface, 'pointerdown', 0, 1);
    pointerEvent(f.surface, 'pointermove', 2, 3);
    sessions(f, 2);
    pointerEvent(f.surface, 'pointermove', 0, 2);
    sessions(f, 1);
    pointerEvent(f.surface, 'pointerup', 2, 0);
    assertPhysicalClear(f.snapshot());
    equal(
      f.trace
        .filter((x) => x.note.phase !== 'move')
        .map((x) => [x.note.phase, x.note.physical.button]),
      [
        ['press', 0],
        ['press', 2],
        ['release', 0],
        ['release', 2],
      ],
    );
  });
  await test('B010', 'actual compatibility routing no duplicate', async (f) => {
    const seen = [];
    for (const name of ['pointerdown', 'pointerup', 'mousedown', 'mouseup'])
      f.surface.addEventListener(name, (event) => seen.push([name, event.isTrusted]));
    f.listen('drag');
    await click('surface');
    equal(
      f.phases().filter((x) => x[1] !== 'move'),
      [
        ['drag', 'press'],
        ['drag', 'release'],
      ],
    );
    check(
      seen.some((x) => x[0] === 'pointerdown' && x[1] === true),
      'trusted pointerdown missing',
    );
    check(
      seen.some((x) => x[0] === 'pointerup' && x[1] === true),
      'trusted pointerup missing',
    );
    // A canceled pointerdown can suppress compatibility mouse events.
    // Where native compatibility events occur they must not duplicate actions.
    check(
      seen.every((x) => x[1] === true),
      'untrusted compatibility event',
    );
    assertPhysicalClear(f.snapshot());
  });
  await test('B011', 'synthetic missing release and capture cancel', (f) => {
    f.listen('releaseEdge');
    f.listen('drag');
    pointerEvent(f.surface, 'pointerdown', 4, 16);
    pointerEvent(f.surface, 'pointermove', -1, 0);
    equal(edges(f), []);
    pointerEvent(f.surface, 'pointerdown', 0, 1);
    pointerEvent(f.surface, 'lostpointercapture', 0, 1);
    sessions(f, 0);
    pointerEvent(f.surface, 'pointerup', 0, 0);
    equal(
      f.phases().filter((x) => x[1] !== 'move'),
      [
        ['releaseEdge', 'press'],
        ['releaseEdge', 'cancel'],
        ['drag', 'press'],
        ['drag', 'cancel'],
      ],
    );
    assertPhysicalClear(f.snapshot());
  });
  await test('B012', 'synthetic window blur physical reset', (f) => {
    f.listen('held');
    down(f);
    const event = new Event('blur');
    check(!event.isTrusted);
    window.dispatchEvent(event);
    assertPhysicalClear(f.snapshot());
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
    ]);
  });
  await test('B013', 'actual connected root disabled inert hidden eligibility', (f) => {
    const options = { document, root: f.root },
      obs = { composing: false, focusBlocked: false };
    equal(readDomAvailability(options, obs), 'eligible');
    const foreign = document.createElement('div');
    equal(readDomAvailability({ document, root: foreign }, obs), 'rootBlocked');
    for (const name of ['disabled', 'inert', 'hidden']) {
      f.root.setAttribute(name, '');
      try {
        check(readDomAvailability(options, obs) !== 'eligible', name + ' root eligible');
      } finally {
        f.root.removeAttribute(name);
        f.surface.focus();
      }
    }
    f.root.remove();
    try {
      equal(readDomAvailability(options, obs), 'rootBlocked');
    } finally {
      document.body.append(f.root);
      f.surface.focus();
    }
  });
  await test('B014', 'cancelable custom default versus native', (f) => {
    const custom = down(f);
    check(custom.defaultPrevented, 'custom not prevented');
    up(f);
    const uncancelable = down(f, 'KeyW', { cancelable: false });
    equal(uncancelable.defaultPrevented, false);
    up(f);
    f.editor.focus();
    const native = keyEvent(f.editor, 'keydown', 'KeyW');
    equal(native.defaultPrevented, false);
    keyEvent(f.editor, 'keyup', 'KeyW');
    sessions(f, 0);
  });
  await test('B015', 'actual visibility and injected hidden reset distinct', (f) => {
    const actual = document.visibilityState;
    equal(actual, 'visible');
    down(f);
    value(f, true);
    const descriptor = Object.getOwnPropertyDescriptor(document, 'visibilityState');
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    try {
      const event = new Event('visibilitychange');
      check(!event.isTrusted);
      document.dispatchEvent(event);
      assertPhysicalClear(f.snapshot());
    } finally {
      if (descriptor) Object.defineProperty(document, 'visibilityState', descriptor);
      else delete document.visibilityState;
    }
    equal(document.visibilityState, actual);
  });
  await test(
    'B016',
    'actual cleanup and stale callback isolation',
    (f) => {
      const stale = f.tracking.retained.find((x) => x.owner === 'window' && x.type === 'keydown');
      check(stale);
      down(f);
      ok(f.sources.stop());
      equal(f.tracking.records.length, 0);
      const before = f.snapshot();
      stale.callback(new KeyboardEvent('keydown', { code: 'KeyW', bubbles: true }));
      down(f);
      equal(f.snapshot(), before);
      ok(f.sources.start());
      check(f.snapshot().sourceGeneration > before.sourceGeneration);
      const restarted = f.snapshot();
      stale.callback(new KeyboardEvent('keydown', { code: 'KeyW' }));
      equal(f.snapshot(), restarted);
      down(f);
      value(f, true);
      up(f);
    },
    { track: true },
  );
  check(
    cases.length === 16 && new Set(cases.map((x) => x.id)).size === 16,
    'browser case register',
  );
  return { cases, failures, evidence };
}

// Bounded observation wait is qualification-only. A timeout is never proof
// of acquisition, release or environmental denial.
async function until(predicate, milliseconds = 4000) {
  const end = performance.now() + milliseconds;
  do {
    if (predicate()) return true;
    await new Promise((resolve) => setTimeout(resolve, 20));
  } while (performance.now() < end);
  return predicate();
}

// Separate actual native probe, not part of B001–B016 or Node parity.
export async function runNativeLockProbe(driver) {
  const target = document.createElement('div');
  target.id = 'dc08-native-lock';
  target.tabIndex = 0;
  target.textContent = 'Native pointer lock qualification target';
  target.style.cssText = 'display:block;width:240px;height:80px;background:#ddd;';
  document.body.append(target);
  target.focus();
  const adapter = createBrowserPointerLockAdapter({
    document,
    target,
    hasExclusiveCustody: () => true,
  });
  const changes = [],
    requests = [],
    gestures = [],
    errors = [];
  let controller,
    subscribed = false,
    everOwned = false,
    unsafe = false,
    disposed = false;
  let status = 'FAIL',
    reason = 'probeIncomplete';
  let requestSettlement = 'notIssued';
  let finalElement = 'unknown',
    cleanupPending = true;
  const supported = adapter.read().supported;
  function identity() {
    return adapter.read().element;
  }
  function inspectRoute() {
    const element = identity(),
      route = controller?.observe().route;
    if (element === 'target') everOwned = true;
    if (route === 'captured' && element !== 'target') unsafe = true;
    return { element, route };
  }
  function change(event) {
    // The trace must come from the browser, never a manually dispatched
    // notification or the probe's own polling of pointerLockElement.
    if (!event.isTrusted) {
      unsafe = true;
      return;
    }
    changes.push(inspectRoute());
  }
  function error(event) {
    if (!event.isTrusted) {
      unsafe = true;
      return;
    }
    errors.push('pointerlockerror');
  }
  function gesture(event) {
    gestures.push({ trusted: event.isTrusted, type: event.type });
    if (!event.isTrusted) {
      unsafe = true;
      return;
    }
    const accepted = controller.request(event);
    requests.push({ accepted, ...inspectRoute() });
  }
  const native = {
    ...adapter,
    request(event) {
      requestSettlement = 'issued';
      try {
        const result = adapter.request(event);
        if (result === undefined) requestSettlement = 'void';
        else {
          requestSettlement = 'pending';
          void Promise.resolve(result).then(
            () => {
              requestSettlement = 'fulfilled';
            },
            () => {
              requestSettlement = 'rejected';
            },
          );
        }
        return result;
      } catch (error) {
        requestSettlement = 'threw';
        throw error;
      }
    },
  };
  try {
    controller = createPointerLockController(native);
    if (!supported) {
      status = 'BLOCKED';
      reason = 'capabilityUnavailable';
    } else if (identity() !== 'none') {
      reason = 'unexpectedInitialLock';
    } else if (!controller.start()) {
      reason = 'observationAcquisitionFailed';
    } else {
      document.addEventListener('pointerlockchange', change);
      document.addEventListener('pointerlockerror', error);
      subscribed = true;
      target.addEventListener('click', gesture, { once: true });
      await driver({ kind: 'click', target: 'nativeLock' });
      // Native property updates and queued pointerlockchange notifications
      // need not occur in the same task. Do not exit on the first property
      // observation: require the actual acquisition event as well.
      const acquisitionObserved = () =>
        changes.some((x) => x.element === 'target' && x.route === 'captured');
      const acquisitionResolved = await until(() => {
        const observed = inspectRoute(),
          snapshot = controller.snapshot();
        return (
          unsafe ||
          observed.element === 'foreign' ||
          (observed.element === 'target' &&
            observed.route === 'captured' &&
            acquisitionObserved()) ||
          errors.length > 0 ||
          ['rejected', 'threw'].includes(requestSettlement) ||
          (requests.length > 0 && !requests[0].accepted) ||
          snapshot.state === 'unavailableOrFailed'
        );
      });
      const observed = inspectRoute();
      const trusted = gestures.length === 1 && gestures[0].trusted === true;
      if (!trusted || unsafe || observed.element === 'foreign')
        reason = 'invalidGestureOrOwnership';
      else if (
        acquisitionResolved &&
        observed.element === 'target' &&
        observed.route === 'captured' &&
        acquisitionObserved()
      ) {
        // Only a subsequent trusted change may prove the release event.
        // Keep both listeners and the target alive until the evidence arrives.
        const releaseStart = changes.length;
        controller.release();
        const released = await until(() => {
          const current = inspectRoute();
          return (
            current.element === 'none' &&
            current.route !== 'captured' &&
            !controller.observe().cleanupPending &&
            changes.slice(releaseStart).some((x) => x.element === 'none' && x.route !== 'captured')
          );
        });
        if (released && !unsafe && errors.length === 0) {
          status = 'PASS';
          reason = 'observedOwnedAcquisitionAndRelease';
        } else reason = 'releaseOrChangeNotConfirmed';
      } else if (everOwned) reason = 'ownedAcquisitionNotConfirmed';
      else if (
        observed.element === 'none' &&
        (errors.length > 0 ||
          ['rejected', 'threw'].includes(requestSettlement) ||
          (requests.length === 1 && !requests[0].accepted && requestSettlement === 'notIssued'))
      ) {
        controller.release();
        if (!controller.observe().cleanupPending) {
          status = 'BLOCKED';
          reason = 'environmentDenied';
        } else reason = 'denialCleanupUnresolved';
      } else reason = 'requestOutcomeUnresolved';
    }
  } catch {
    status = 'FAIL';
    reason = 'probeException';
  } finally {
    try {
      if (controller) {
        controller.release();
        if (controller.observe().cleanupPending) {
          await until(() => identity() === 'none' && !controller.observe().cleanupPending);
        }
        disposed = controller.dispose();
      }
      // Record in-page evidence BEFORE removing the DOM target. Detaching
      // the target or closing a page must never manufacture release proof.
      finalElement = identity();
      cleanupPending = controller?.observe().cleanupPending ?? true;
      if (
        unsafe ||
        finalElement === 'target' ||
        finalElement === 'foreign' ||
        !disposed ||
        cleanupPending ||
        (status === 'PASS' && finalElement !== 'none') ||
        (everOwned && status === 'BLOCKED')
      ) {
        status = 'FAIL';
        reason = 'unsafeOrUnresolvedCleanup';
      }
    } catch {
      status = 'FAIL';
      reason = 'cleanupException';
    } finally {
      target.removeEventListener('click', gesture);
      if (subscribed) {
        document.removeEventListener('pointerlockchange', change);
        document.removeEventListener('pointerlockerror', error);
      }
      target.remove();
    }
  }
  return {
    status,
    reason,
    supported,
    gestures,
    requests,
    requestSettlement,
    changes,
    errors,
    observedOwned: everOwned,
    finalElement,
    cleanupPending,
    controllerDisposed: disposed,
    unsafe,
  };
}
