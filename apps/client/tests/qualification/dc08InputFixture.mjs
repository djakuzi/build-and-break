// DC08 qualification-only fixtures. Injected facts are not native DOM or
// trusted hardware evidence. No expected result is calculated by production.
import fc from 'fast-check';
import { createInput } from '../../src/core/input/input.ts';
import { createBrowserSources } from '../../src/core/input/lifecycle/browserSources.ts';
import { createPointerLockController } from '../../src/core/platform/tool/input/helpers/pointerLock.helper.ts';

export const MAX = 9007199254740991;
export const limits = Object.freeze({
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
export function check(value, label = 'assertion failed') {
  if (!value) throw Error(label);
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}
export function equal(actual, expected, label = 'exact value') {
  // Unlike JSON serialization, preserve undefined fields and signed zero.
  function same(a, b) {
    if (Object.is(a, b)) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a).sort(),
      kb = Object.keys(b).sort();
    return ka.length === kb.length && ka.every((k, i) => k === kb[i] && same(a[k], b[k]));
  }
  check(
    same(actual, expected),
    label +
      ': ' +
      JSON.stringify(canonical(actual)) +
      ' expected ' +
      JSON.stringify(canonical(expected)),
  );
}
export function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
export function freeze(value) {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
export function ok(result) {
  check(result.kind === 'ok', 'expected ok: ' + JSON.stringify(result));
  return result.value;
}
export function reject(result, reason) {
  equal(result, { kind: 'rejected', reason });
}
export function throws(action) {
  let caught = false;
  try {
    action();
  } catch {
    caught = true;
  }
  check(caught, 'expected throw');
}
export const keyboard = (code) => ({ kind: 'keyboard', code });
export const pointer = (pointerId, button = 0) => ({ kind: 'pointer', pointerId, button });
export const lockedMouse = (button = 0) => ({ kind: 'lockedMouse', button });
export const mouseSelector = (button = 0) => ({ kind: 'mouse', button });
export const booleanAction = (actionId) => ({ actionId, kind: 'heldBoolean' });
export const axisAction = (actionId) => ({ actionId, kind: 'heldAxis' });
export const discreteAction = (actionId, trigger = 'press') => ({
  actionId,
  kind: 'discrete',
  trigger,
});
export const interactionAction = (actionId) => ({ actionId, kind: 'interaction' });
export function binding(selector, actionId, modifiers = 0, contribution) {
  return { selector, actionId, modifiers, ...(contribution === undefined ? {} : { contribution }) };
}
export function config(contextId = 'play') {
  return {
    contextId,
    actions: [
      booleanAction('held'),
      axisAction('axis'),
      booleanAction('other'),
      discreteAction('edge'),
      discreteAction('releaseEdge', 'release'),
      interactionAction('drag'),
    ],
    bindings: [
      binding(keyboard('KeyW'), 'held'),
      binding(keyboard('KeyS'), 'held'),
      binding(keyboard('KeyD'), 'axis', 0, 1),
      binding(keyboard('ArrowRight'), 'axis', 0, 1),
      binding(keyboard('KeyA'), 'axis', 0, -1),
      binding(keyboard('ArrowLeft'), 'axis', 0, -1),
      binding(keyboard('KeyQ'), 'other', 1),
      binding(keyboard('KeyE'), 'edge'),
      binding(keyboard('KeyR'), 'releaseEdge'),
      binding(mouseSelector(0), 'drag'),
      binding(mouseSelector(1), 'held'),
      binding(mouseSelector(2), 'drag'),
      binding(mouseSelector(3), 'edge'),
      binding(mouseSelector(4), 'releaseEdge'),
    ],
  };
}
export function capacityConfig(contextId = 'capacity', actions = 32, bindings = 64) {
  return {
    contextId,
    actions: Array.from({ length: actions }, (_, i) => booleanAction('Action' + i)),
    bindings: Array.from({ length: bindings }, (_, i) =>
      binding(keyboard('Code' + i), 'Action' + (i % Math.max(1, actions))),
    ),
  };
}
export const physicalEvent = (sourceGeneration, physical, modifiers = 0) => ({
  sourceGeneration,
  physical,
  modifiers,
});
export const pressEvent = (sourceGeneration, physical, modifiers = 0, repeat = false) => ({
  ...physicalEvent(sourceGeneration, physical, modifiers),
  repeat,
});
export const eligibility = (sourceGeneration, value = 'eligible', route = 'unlocked') => ({
  sourceGeneration,
  eligibility: value,
  route,
});

export function inputFixture(options = {}) {
  const input = createInput();
  const configuration = options.config ?? config();
  const context = ok(input.registerContext(configuration));
  if (options.select !== false) ok(input.selectContext(context));
  const layer = options.layer === false ? undefined : ok(input.openLayer(context, 'base', 0));
  if (options.start !== false) {
    const generation = ok(input.start());
    ok(
      input.observeEligibility(
        eligibility(generation, options.eligibility ?? 'eligible', options.route ?? 'unlocked'),
      ),
    );
  }
  const trace = [];
  const generation = () => input.snapshot().sourceGeneration;
  function press(physical, modifiers = 0, repeat = false) {
    return input.press(pressEvent(generation(), physical, modifiers, repeat));
  }
  function move(physical, modifiers = 0) {
    return input.move(physicalEvent(generation(), physical, modifiers));
  }
  function release(physical, modifiers = 0) {
    return input.release(physicalEvent(generation(), physical, modifiers));
  }
  function cancel(physical, modifiers = 0) {
    return input.cancelPhysical(physicalEvent(generation(), physical, modifiers));
  }
  function observe(value = 'eligible', route = 'unlocked') {
    return input.observeEligibility(eligibility(generation(), value, route));
  }
  function listen(actionId, name = actionId, callback, selectedLayer = layer) {
    return ok(
      input.subscribe(selectedLayer, actionId, (note) => {
        trace.push({ name, note });
        callback?.(note);
      }),
    );
  }
  function phases() {
    return trace.map(({ name, note }) => [name, note.phase]);
  }
  function value(actionId) {
    return input.snapshot().actions.find((action) => action.actionId === actionId)?.value;
  }
  function drain(scope = input.snapshot().scope) {
    return input.drainOccurrences(scope);
  }
  return {
    input,
    configuration,
    context,
    layer,
    trace,
    generation,
    press,
    move,
    release,
    cancel,
    observe,
    listen,
    phases,
    value,
    drain,
    snapshot: () => input.snapshot(),
  };
}

export function assertNoLiveWork(snapshot) {
  for (const key of ['sessions', 'occurrences', 'obligations']) equal(snapshot.counts[key], 0, key);
}
export function assertPhysicalClear(snapshot) {
  assertNoLiveWork(snapshot);
  equal(snapshot.counts.down, 0);
  equal(snapshot.counts.suppressed, 0);
}
export function assertNeutral(snapshot) {
  for (const action of snapshot.actions)
    equal(action.value, action.kind === 'heldBoolean' ? false : 0, action.actionId);
}

// Independent restricted keyboard oracle: sets of active and suppressed keys,
// no production session objects, modifier rules or aggregation helpers.
export function referenceKeyboard() {
  const down = new Set();
  const active = new Set();
  const positive = ['KeyD', 'ArrowRight'];
  const negative = ['KeyA', 'ArrowLeft'];
  const boolean = ['KeyW', 'KeyS'];
  function apply(op) {
    if (op.kind === 'cancel') active.clear();
    else if (op.kind === 'reset') {
      down.clear();
      active.clear();
    } else if (op.kind === 'release') {
      down.delete(op.code);
      active.delete(op.code);
    } else if (!down.has(op.code)) {
      down.add(op.code);
      if (op.kind === 'press') active.add(op.code);
    }
  }
  function snapshot() {
    const pos = positive.filter((code) => active.has(code)).length;
    const neg = negative.filter((code) => active.has(code)).length;
    return {
      held: boolean.some((code) => active.has(code)),
      axis: pos === neg ? 0 : pos > neg ? 1 : -1,
      down: down.size,
      sessions: active.size,
      suppressed: down.size - active.size,
    };
  }
  return { apply, snapshot };
}
export function keyboardProperty(callback) {
  const operation = fc.oneof(
    fc.record({
      kind: fc.constantFrom('press', 'repeat', 'release'),
      code: fc.constantFrom('KeyD', 'ArrowRight', 'KeyA', 'ArrowLeft', 'KeyW', 'KeyS'),
    }),
    fc.record({ kind: fc.constantFrom('cancel', 'reset') }),
  );
  fc.assert(fc.property(fc.array(operation, { minLength: 1, maxLength: 32 }), callback), {
    seed: 83101,
    numRuns: 100,
  });
}

// Independent bit oracle restricted to consistent explicit down/up and
// observation-only moves on one captured identity. No reconciliation import.
export const literalBits = Object.freeze([1, 4, 2, 8, 16]);
export function referenceMouse() {
  const down = new Set(),
    active = new Set();
  function mask() {
    return [...down].reduce((value, button) => value + literalBits[button], 0);
  }
  function apply(operation) {
    const button = operation.button;
    if (operation.kind === 'down' && !down.has(button)) {
      down.add(button);
      active.add(button);
      return { transition: 'down', button, buttons: mask(), expected: [['press', button]] };
    }
    if (operation.kind === 'up' && down.has(button)) {
      down.delete(button);
      active.delete(button);
      return { transition: 'up', button, buttons: mask(), expected: [['release', button]] };
    }
    if (operation.kind === 'missing' && down.has(button)) {
      down.delete(button);
      active.delete(button);
      return {
        transition: 'move',
        button: -1,
        buttons: mask(),
        expected: [
          ['retire', button],
          ...[...active].sort((a, b) => a - b).map((b) => ['move', b]),
        ],
      };
    }
    if (operation.kind === 'observed' && !down.has(button)) {
      down.add(button);
      return {
        transition: 'move',
        button: -1,
        buttons: mask(),
        expected: [
          ['suppress', button],
          ...[...active].sort((a, b) => a - b).map((b) => ['move', b]),
        ],
      };
    }
    return {
      transition: 'move',
      button: -1,
      buttons: mask(),
      expected: [...active].sort((a, b) => a - b).map((b) => ['move', b]),
    };
  }
  return { apply, mask };
}
export function mouseProperty(callback) {
  const operation = fc.record({
    kind: fc.constantFrom('down', 'up', 'missing', 'observed', 'move'),
    button: fc.integer({ min: 0, max: 4 }),
  });
  fc.assert(fc.property(fc.array(operation, { minLength: 1, maxLength: 32 }), callback), {
    seed: 83102,
    numRuns: 100,
  });
}
export const modifiers = (mask = 0) => ({
  shiftKey: (mask & 1) !== 0,
  ctrlKey: (mask & 2) !== 0,
  altKey: (mask & 4) !== 0,
  metaKey: (mask & 8) !== 0,
});
export const keyFacts = (code, extra = {}) => ({
  code,
  key: 'unrelated',
  repeat: false,
  isComposing: false,
  ...modifiers(),
  ...extra,
});
export const mouseFacts = (button, buttons, extra = {}) => ({
  button,
  buttons,
  ...modifiers(),
  ...extra,
});
export const pointerFacts = (button, buttons, extra = {}) => ({
  pointerType: 'mouse',
  pointerId: 1,
  ...mouseFacts(button, buttons),
  ...extra,
});

// Explicit injected source fixture. Structural elements are deliberately
// separate from actual Chromium elements; never used for native proof.
export function injectedEnvironment() {
  const trace = [],
    hooks = {},
    retained = [],
    records = [];
  let adds = 0;
  let focus = true;
  const makeTarget = (name) => ({
    addEventListener(type, callback, options) {
      adds++;
      trace.push(['add', name, type, options]);
      hooks.add?.(adds, name, type);
      const entry = {
        name,
        type,
        callback,
        capture: typeof options === 'boolean' ? options : options.capture,
      };
      records.push(entry);
      retained.push(entry);
    },
    removeEventListener(type, callback, capture) {
      trace.push(['remove', name, type, capture]);
      hooks.remove?.(name, type);
      const i = records.findIndex(
        (r) =>
          r.name === name && r.type === type && r.callback === callback && r.capture === capture,
      );
      check(i >= 0, 'removal did not match acquisition');
      records.splice(i, 1);
    },
  });
  const document = { ...makeTarget('document'), visibilityState: 'visible', hasFocus: () => focus };
  class InjectedElement {
    constructor(tag, parentElement = null) {
      this.tag = tag;
      this.parentElement = parentElement;
      this.ownerDocument = document;
      this.isConnected = true;
      this.isContentEditable = false;
      this.attributes = new Map();
      this.style = { display: 'block', visibility: 'visible', contentVisibility: 'visible' };
    }
    contains(node) {
      for (let item = node; item; item = item.parentElement) if (item === this) return true;
      return false;
    }
    hasAttribute(name) {
      return this.attributes.has(name);
    }
    getAttribute(name) {
      return this.attributes.get(name) ?? null;
    }
    matches(selector) {
      return selector.split(',').some((item) => item.trim() === this.tag);
    }
  }
  const window = {
    ...makeTarget('window'),
    document,
    Element: InjectedElement,
    HTMLElement: InjectedElement,
    getComputedStyle: (element) => element.style,
  };
  document.defaultView = window;
  const html = new InjectedElement('html');
  const root = new InjectedElement('div', html);
  const target = new InjectedElement('div', root);
  document.documentElement = html;
  document.activeElement = target;

  function event(type, facts = {}, origin = target) {
    const path = [];
    for (let current = origin; current; current = current.parentElement) path.push(current);
    path.push(document, window);
    return {
      type,
      target: origin,
      cancelable: true,
      defaultPrevented: false,
      isTrusted: false,
      composedPath: () => [...path],
      ...facts,
      preventDefault() {
        this.defaultPrevented = true;
      },
    };
  }
  function dispatch(name, type, facts = {}, origin = target) {
    const e = event(type, facts, origin);
    for (const entry of [...records]) {
      if (entry.name === name && entry.type === type && records.includes(entry)) entry.callback(e);
    }
    return e;
  }
  return {
    window,
    document,
    root,
    target,
    html,
    trace,
    hooks,
    retained,
    records,
    event,
    dispatch,
    element: (tag, parent = root) => new InjectedElement(tag, parent),
    setFocus: (value) => {
      focus = value;
    },
  };
}

export function injectedLockPort() {
  let route = 'unlocked',
    cleanupPending = false;
  const trace = [],
    listeners = new Set(),
    retained = [],
    hooks = {};
  const notify = () => {
    for (const listener of [...listeners]) listener();
  };
  const port = {
    observe: () => ({ route, cleanupPending }),
    subscribe(listener) {
      trace.push(['subscribe']);
      hooks.subscribe?.();
      listeners.add(listener);
      retained.push(listener);
      return () => {
        trace.push(['unsubscribe']);
        hooks.unsubscribe?.();
        listeners.delete(listener);
      };
    },
    request(gesture) {
      trace.push(['request', gesture.type]);
      return hooks.request ? hooks.request(gesture) : false;
    },
    release() {
      trace.push(['release']);
      if (hooks.release) hooks.release();
      else if (route !== 'unlocked' || cleanupPending) {
        route = 'unlocked';
        cleanupPending = false;
        notify();
      }
    },
  };
  function set(next, pending = false) {
    route = next;
    cleanupPending = pending;
    notify();
  }
  return { port, trace, listeners, retained, hooks, set };
}
export function browserFixture(options = {}) {
  const env = injectedEnvironment(),
    lock = injectedLockPort();
  const f = inputFixture({ ...options, start: false });
  const sources = createBrowserSources({
    window: env.window,
    document: env.document,
    root: env.root,
    input: f.input,
    lock: lock.port,
    ...(options.wantsLock ? { wantsLock: options.wantsLock } : {}),
  });
  return { ...f, env, lock, sources };
}

export function deferred() {
  let resolve, rejectPromise;
  const promise = new Promise((ok, reject) => {
    resolve = ok;
    rejectPromise = reject;
  });
  return { promise, resolve, reject: rejectPromise };
}
export async function settleMicrotasks() {
  // No elapsed-time guess or native release claim.
  await Promise.resolve();
  await Promise.resolve();
}
export function nativeLockFixture(options = {}) {
  const facts = {
    element: 'none',
    supported: true,
    targetEligible: true,
    exclusive: true,
    ...options,
  };
  const trace = [],
    listeners = new Set(),
    retained = [],
    hooks = {};
  const gesture = { type: 'pointerdown', fixtureOnly: true };
  const native = {
    read() {
      return hooks.read ? hooks.read() : { ...facts };
    },
    canRequest(event) {
      trace.push(['canRequest']);
      return hooks.canRequest ? hooks.canRequest(event) : event === gesture;
    },
    request(event) {
      trace.push(['request']);
      return hooks.request?.(event);
    },
    exit() {
      trace.push(['exit', facts.element, facts.exclusive]);
      check(facts.element === 'target' && facts.exclusive, 'foreign or ambiguous exit');
      hooks.exit?.();
    },
    subscribe(listener) {
      trace.push(['subscribe']);
      hooks.subscribe?.();
      listeners.add(listener);
      retained.push(listener);
      return () => {
        trace.push(['unsubscribe']);
        hooks.unsubscribe?.();
        listeners.delete(listener);
      };
    },
  };
  function emit(event = 'change', element = facts.element) {
    facts.element = element;
    for (const listener of [...listeners]) listener(event);
  }
  const controller = createPointerLockController(native);
  return { controller, native, facts, trace, listeners, retained, hooks, gesture, emit };
}
