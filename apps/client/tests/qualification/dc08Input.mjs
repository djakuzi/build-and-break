// DC08 common qualification: I001–I112, identical in Node and Chromium.
// Injected browser facts are not native DOM or hardware proof.
import { createInput } from '../../src/core/input/input.ts';
import {
  readInputContextConfig,
  nextInputCounter,
} from '../../src/core/input/contexts/bindings.ts';
import { createMouseRouteCustody } from '../../src/core/input/sources/mouse/lockedMouse.ts';
import { mouseButtonBit } from '../../src/core/input/sources/pointer/pointer.ts';
import {
  MAX,
  check,
  equal,
  frozen,
  ok,
  reject,
  keyboard,
  pointer,
  lockedMouse,
  mouseSelector,
  booleanAction,
  binding,
  config,
  capacityConfig,
  pressEvent,
  physicalEvent,
  eligibility,
  inputFixture,
  assertNoLiveWork,
  assertPhysicalClear,
  assertNeutral,
  referenceKeyboard,
  keyboardProperty,
  literalBits,
  referenceMouse,
  mouseProperty,
  keyFacts,
  mouseFacts,
  pointerFacts,
  browserFixture,
  nativeLockFixture,
  deferred,
  settleMicrotasks,
} from './dc08InputFixture.mjs';

const key = (code) => keyboard(code);
const press = (f, code, mods = 0, repeat = false) => ok(f.press(key(code), mods, repeat));
const release = (f, code, mods = 0) => ok(f.release(key(code), mods));
const tap = (f, code) => {
  press(f, code);
  release(f, code);
};
const held = (f, expected) => equal(f.value('held'), expected);
const axis = (f, expected) => equal(f.value('axis'), expected);
const count = (f, name, expected) => equal(f.snapshot().counts[name], expected, name);
const edgeList = (f) => ok(f.drain()).map((e) => [e.actionId, e.trigger]);
const invalid = (mutate) => {
  const c = config();
  mutate(c);
  reject(createInput().registerContext(c), 'invalidConfig');
};
const same = (f, before) => equal(f.snapshot(), before, 'unexpected state mutation');
const activeBrowser = (options) => {
  const f = browserFixture(options);
  equal(f.sources.start(), { kind: 'ok' });
  return f;
};
const keyDown = (f, code = 'KeyW', extra = {}) =>
  f.env.dispatch('window', 'keydown', keyFacts(code, extra));
const keyUp = (f, code = 'KeyW') => f.env.dispatch('window', 'keyup', keyFacts(code));
const pointerDown = (f, button = 0, buttons = 1, extra = {}) =>
  f.env.dispatch('document', 'pointerdown', pointerFacts(button, buttons, extra));
const pointerUp = (f, button = 0, buttons = 0, extra = {}) =>
  f.env.dispatch('document', 'pointerup', pointerFacts(button, buttons, extra));
const operations = (batch) => batch.operations.map((o) => [o.kind, o.physical.button]);
const activeLock = (options) => {
  const f = nativeLockFixture(options);
  check(f.controller.start(), 'lock start');
  return f;
};
const route = (f, expected) => equal(f.controller.observe().route, expected);
const lockState = (f, expected) => equal(f.controller.snapshot().state, expected);
const lockRequest = (f) => check(f.controller.request(f.gesture), 'request rejected');
const exits = (f) => f.trace.filter((item) => item[0] === 'exit');

export async function run() {
  const cases = [],
    failures = [];
  async function test(id, name, action) {
    try {
      await action();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: error instanceof Error ? error.message : String(error) });
    }
  }

  await test('I001', 'config copied and frozen', () => {
    const raw = config(),
      copy = readInputContextConfig(raw);
    check(copy !== undefined && copy !== raw && frozen(copy), 'immutable config');
    const f = inputFixture({ config: raw });
    raw.bindings[0].selector.code = 'KeyZ';
    raw.actions[0].actionId = 'changed';
    equal(copy.bindings[0], binding(key('KeyW'), 'held'));
    press(f, 'KeyW');
    held(f, true);
  });
  await test('I002', 'invalid identifier and code', () => {
    for (const id of ['', '1bad', 'bad id', 'A'.repeat(65)])
      invalid((c) => {
        c.contextId = id;
      });
    for (const code of ['', 'Key W', '1', 'A'.repeat(65)])
      invalid((c) => {
        c.bindings[0].selector.code = code;
      });
  });
  await test('I003', 'invalid selector button modifier', () => {
    for (const selector of [
      { kind: 'mouse', button: 5 },
      { kind: 'mouse', button: -1 },
      { kind: 'pointer', pointerId: 1, button: 0 },
    ])
      invalid((c) => {
        c.bindings[0].selector = selector;
      });
    for (const m of [-1, 16, 0.5, NaN])
      invalid((c) => {
        c.bindings[0].modifiers = m;
      });
    const f = inputFixture();
    reject(f.input.press(pressEvent(f.generation(), pointer(0))), 'invalidEvent');
  });
  await test('I004', 'malformed accessor prototype and extra field', () => {
    let reads = 0;
    invalid((c) =>
      Object.defineProperty(c, 'contextId', {
        enumerable: true,
        get() {
          reads++;
          return 'play';
        },
      }),
    );
    equal(reads, 0);
    invalid((c) => Object.setPrototypeOf(c.bindings[0], { inherited: true }));
    invalid((c) => {
      c.bindings[0].extra = true;
    });
  });
  await test('I005', 'unknown action', () =>
    invalid((c) => {
      c.bindings[0].actionId = 'missing';
    }),
  );
  await test('I006', 'incompatible contribution', () => {
    invalid((c) => {
      c.bindings[0].contribution = 1;
    });
    invalid((c) => {
      delete c.bindings[2].contribution;
    });
    invalid((c) => {
      c.bindings[2].contribution = 0;
    });
  });
  await test('I007', 'duplicate selector chord', () => {
    invalid((c) => c.bindings.push(binding(key('KeyW'), 'other')));
    const c = config();
    c.bindings.push(binding(key('KeyW'), 'other', 1));
    ok(createInput().registerContext(c));
  });
  await test('I008', 'exact config limits and one over', () => {
    ok(createInput().registerContext(capacityConfig()));
    reject(createInput().registerContext(capacityConfig('a', 33, 64)), 'invalidConfig');
    reject(createInput().registerContext(capacityConfig('b', 32, 65)), 'invalidConfig');
  });
  await test('I009', 'registration inert no auto context', () => {
    const f = inputFixture({ select: false });
    equal(f.snapshot().scope, undefined);
    press(f, 'KeyW');
    count(f, 'sessions', 0);
  });
  await test('I010', 'unknown selection unchanged', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    const before = f.snapshot();
    reject(f.input.selectContext({ ...f.context }), 'stale');
    same(f, before);
  });
  await test('I011', 'same selection no-op', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    const before = f.snapshot();
    ok(f.input.selectContext(f.context));
    same(f, before);
  });
  await test('I012', 'active context removal no fallback', () => {
    const f = inputFixture();
    ok(f.input.registerContext(config('other')));
    f.listen('held');
    press(f, 'KeyW');
    ok(f.input.removeContext(f.context));
    equal(f.snapshot().scope, undefined);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
    ]);
  });
  await test('I013', 'inactive removal unchanged', () => {
    const f = inputFixture(),
      other = ok(f.input.registerContext(config('other')));
    press(f, 'KeyW');
    const before = f.snapshot();
    ok(f.input.removeContext(other));
    same(f, before);
  });
  await test('I014', 'explicit layer selection', () => {
    const f = inputFixture({ layer: false });
    equal(f.snapshot().scope, undefined);
    const layer = ok(f.input.openLayer(f.context, 'explicit', 0));
    equal(f.snapshot().scope.layerOrdinal, layer.ordinal);
    press(f, 'KeyW');
    held(f, true);
  });
  await test('I015', 'finite priority and latest tie', () => {
    const f = inputFixture();
    for (const p of [NaN, Infinity, -Infinity])
      reject(f.input.openLayer(f.context, 'bad', p), 'invalidConfig');
    ok(f.input.openLayer(f.context, 'high', 2));
    const latest = ok(f.input.openLayer(f.context, 'latest', 2));
    equal(f.snapshot().scope.layerOrdinal, latest.ordinal);
    ok(f.input.openLayer(f.context, 'lower', -1));
    equal(f.snapshot().scope.layerId, 'latest');
  });
  await test('I016', 'modal blocks lower recipient fallback', () => {
    const f = inputFixture();
    f.listen('held', 'base');
    ok(f.input.openLayer(f.context, 'modal', 1));
    press(f, 'KeyW');
    equal(f.phases(), []);
    equal(f.snapshot().scope.layerId, 'modal');
  });
  await test('I017', 'losing and inactive layer unchanged', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    const before = f.snapshot();
    const low = ok(f.input.openLayer(f.context, 'low', -1));
    same(f, before);
    const other = ok(f.input.registerContext(config('other')));
    ok(f.input.openLayer(other, 'other', 99));
    same(f, before);
    ok(f.input.closeLayer(low));
    same(f, before);
  });
  await test('I018', 'close winning layer cancels', () => {
    const f = inputFixture();
    const top = ok(f.input.openLayer(f.context, 'top', 1));
    f.listen('held', 'top', undefined, top);
    press(f, 'KeyW');
    ok(f.input.closeLayer(top));
    held(f, false);
    equal(f.phases(), [
      ['top', 'press'],
      ['top', 'cancel'],
    ]);
    count(f, 'down', 1);
  });
  await test('I019', 'reopen new identity', () => {
    const f = inputFixture();
    ok(f.input.closeLayer(f.layer));
    const next = ok(f.input.openLayer(f.context, 'base', 0));
    check(next !== f.layer && next.ordinal > f.layer.ordinal);
    reject(f.input.closeLayer(f.layer), 'stale');
  });
  await test('I020', 'bounded registry and registration', () => {
    const f = inputFixture();
    for (let i = 1; i < 8; i++) ok(f.input.registerContext(config('C' + i)));
    reject(f.input.registerContext(config('C8')), 'capacity');
    for (let i = 1; i < 8; i++) ok(f.input.openLayer(f.context, 'L' + i, -1));
    reject(f.input.openLayer(f.context, 'L8', -1), 'capacity');
    for (let i = 0; i < 32; i++) f.listen('held', 'R' + i);
    reject(
      f.input.subscribe(f.layer, 'held', () => {}),
      'capacity',
    );
  });
  await test('I021', 'fresh press exact stamp', () => {
    const f = inputFixture();
    f.listen('held');
    const stamp = f.snapshot().scope;
    equal(press(f, 'KeyW'), { handled: true });
    equal(f.trace, [
      {
        name: 'held',
        note: {
          phase: 'press',
          sessionId: 1,
          actionId: 'held',
          physical: key('KeyW'),
          scope: stamp,
        },
      },
    ]);
    check(frozen(f.trace[0].note));
    held(f, true);
  });
  await test('I022', 'repeat and duplicate ignored', () => {
    const f = inputFixture();
    f.listen('held');
    press(f, 'KeyW');
    equal(press(f, 'KeyW', 0, true), { handled: false });
    equal(press(f, 'KeyW'), { handled: false });
    equal(f.phases(), [['held', 'press']]);
    count(f, 'sessions', 1);
  });
  await test('I023', 'unseen repeat suppressed', () => {
    const f = inputFixture();
    press(f, 'KeyW', 0, true);
    press(f, 'KeyW');
    held(f, false);
    count(f, 'suppressed', 1);
    release(f, 'KeyW');
    press(f, 'KeyW');
    held(f, true);
  });
  await test('I024', 'unmatched release no effect', () => {
    const f = inputFixture();
    const before = f.snapshot();
    equal(release(f, 'KeyW'), { handled: false });
    same(f, before);
  });
  await test('I025', 'unbound and blocked press suppressed', () => {
    const f = inputFixture();
    press(f, 'KeyZ');
    ok(f.observe('native'));
    press(f, 'KeyW');
    count(f, 'suppressed', 2);
    assertNeutral(f.snapshot());
    assertNoLiveWork(f.snapshot());
  });
  await test('I026', 'suppressed release no terminal', () => {
    const f = inputFixture();
    f.listen('releaseEdge');
    press(f, 'KeyR', 0, true);
    release(f, 'KeyR');
    equal(f.phases(), []);
    equal(edgeList(f), []);
    assertPhysicalClear(f.snapshot());
  });
  await test('I027', 'logical cancel retains down', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    ok(f.input.cancelAll());
    held(f, false);
    count(f, 'down', 1);
    count(f, 'suppressed', 1);
    assertNoLiveWork(f.snapshot());
  });
  await test('I028', 'physical reset clears down', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    press(f, 'KeyZ');
    ok(f.input.resetPhysical());
    assertPhysicalClear(f.snapshot());
    assertNeutral(f.snapshot());
  });
  await test('I029', 'fresh press required after cancel', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    ok(f.cancel(key('KeyW')));
    press(f, 'KeyW');
    held(f, false);
    release(f, 'KeyW');
    press(f, 'KeyW');
    held(f, true);
  });
  await test('I030', 'modifier mismatch affected only', () => {
    const f = inputFixture();
    f.listen('held');
    press(f, 'KeyW');
    press(f, 'KeyD');
    press(f, 'KeyQ', 1);
    held(f, false);
    axis(f, 0);
    equal(f.value('other'), true);
    count(f, 'suppressed', 2);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
    ]);
    press(f, 'KeyZ', 1);
    equal(f.value('other'), true);
  });
  await test('I031', 'release after chord and focus change', () => {
    const f = inputFixture();
    f.listen('releaseEdge');
    press(f, 'KeyR');
    release(f, 'KeyR', 1);
    equal(edgeList(f), []);
    press(f, 'KeyR');
    ok(f.observe('focusBlocked'));
    release(f, 'KeyR');
    equal(f.phases(), [
      ['releaseEdge', 'press'],
      ['releaseEdge', 'cancel'],
      ['releaseEdge', 'press'],
      ['releaseEdge', 'cancel'],
    ]);
    assertPhysicalClear(f.snapshot());
  });
  await test('I032', 'stale source generation ignored', () => {
    const f = inputFixture();
    const old = f.generation();
    ok(f.input.stop());
    ok(f.input.start());
    ok(f.observe());
    const before = f.snapshot();
    reject(f.input.press(pressEvent(old, key('KeyW'))), 'stale');
    same(f, before);
  });
  await test('I033', 'boolean multi-bind', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    press(f, 'KeyS');
    release(f, 'KeyW');
    held(f, true);
    release(f, 'KeyS');
    held(f, false);
  });
  await test('I034', 'positive axis multi-bind', () => {
    const f = inputFixture();
    press(f, 'KeyD');
    press(f, 'ArrowRight');
    axis(f, 1);
    release(f, 'KeyD');
    axis(f, 1);
    release(f, 'ArrowRight');
    axis(f, 0);
  });
  await test('I035', 'opposing axes', () => {
    const f = inputFixture();
    press(f, 'KeyD');
    press(f, 'KeyA');
    axis(f, 0);
    release(f, 'KeyD');
    axis(f, -1);
  });
  await test('I036', 'clamped sum recomputed', () => {
    const f = inputFixture();
    press(f, 'KeyD');
    press(f, 'ArrowRight');
    press(f, 'KeyA');
    axis(f, 1);
    release(f, 'KeyD');
    axis(f, 0);
    release(f, 'ArrowRight');
    axis(f, -1);
  });
  await test('I037', 'literal mixed saturation sequence', () => {
    const f = inputFixture();
    for (const [op, code, expected] of [
      ['p', 'KeyA', -1],
      ['p', 'ArrowLeft', -1],
      ['p', 'KeyD', -1],
      ['p', 'ArrowRight', 0],
      ['r', 'KeyA', 1],
      ['r', 'KeyD', 0],
      ['r', 'ArrowRight', -1],
      ['r', 'ArrowLeft', 0],
    ]) {
      (op === 'p' ? press : release)(f, code);
      axis(f, expected);
    }
  });
  await test('I038', 'positive zero', () => {
    const f = inputFixture();
    press(f, 'KeyA');
    press(f, 'KeyD');
    check(Object.is(f.value('axis'), 0));
    ok(f.input.cancelAll());
    check(Object.is(f.value('axis'), 0));
  });
  await test('I039', 'independent actions', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    press(f, 'KeyD');
    held(f, true);
    axis(f, 1);
    release(f, 'KeyD');
    held(f, true);
    axis(f, 0);
    equal(f.value('other'), false);
  });
  await test('I040', 'pointer button identities independent', () => {
    const f = inputFixture();
    f.listen('drag');
    for (const p of [pointer(1, 0), pointer(1, 2), pointer(2, 0)]) ok(f.press(p));
    count(f, 'sessions', 3);
    ok(f.release(pointer(1, 0)));
    count(f, 'sessions', 2);
    equal(
      f.trace.map((x) => x.note.physical),
      [pointer(1, 0), pointer(1, 2), pointer(2, 0), pointer(1, 0)],
    );
  });
  await test('I041', 'press-trigger once', () => {
    const f = inputFixture();
    press(f, 'KeyE');
    press(f, 'KeyE', 0, true);
    release(f, 'KeyE');
    equal(edgeList(f), [['edge', 'press']]);
    equal(edgeList(f), []);
  });
  await test('I042', 'release-trigger once', () => {
    const f = inputFixture();
    press(f, 'KeyR');
    equal(edgeList(f), []);
    release(f, 'KeyR');
    release(f, 'KeyR');
    equal(edgeList(f), [['releaseEdge', 'release']]);
  });
  await test('I043', 'short tap before drain', () => {
    const f = inputFixture();
    tap(f, 'KeyE');
    count(f, 'sessions', 0);
    count(f, 'occurrences', 1);
    equal(edgeList(f), [['edge', 'press']]);
  });
  await test('I044', 'cancel no release edge', () => {
    const f = inputFixture();
    press(f, 'KeyR');
    ok(f.cancel(key('KeyR')));
    release(f, 'KeyR');
    equal(edgeList(f), []);
  });
  await test('I045', 'ordered mixed edges', () => {
    const f = inputFixture();
    press(f, 'KeyR');
    tap(f, 'KeyE');
    release(f, 'KeyR');
    tap(f, 'KeyE');
    equal(edgeList(f), [
      ['edge', 'press'],
      ['releaseEdge', 'release'],
      ['edge', 'press'],
    ]);
  });
  await test('I046', 'exact owned drain', () => {
    const f = inputFixture();
    const stamp = f.snapshot().scope;
    tap(f, 'KeyE');
    const items = ok(f.drain({ ...stamp }));
    equal(items, [{ sessionId: 1, actionId: 'edge', trigger: 'press', scope: stamp }]);
    check(frozen(items));
    equal(edgeList(f), []);
  });
  await test('I047', 'stale and ineligible drain denied', () => {
    const f = inputFixture(),
      stamp = f.snapshot().scope;
    tap(f, 'KeyE');
    ok(f.observe('native'));
    reject(f.drain(stamp), 'notEligible');
    ok(f.observe());
    reject(f.drain(stamp), 'stale');
    equal(edgeList(f), []);
  });
  await test('I048', 'returned work unaffected by cancel', () => {
    const f = inputFixture();
    tap(f, 'KeyE');
    const items = ok(f.drain());
    tap(f, 'KeyE');
    ok(f.input.cancelAll());
    equal(
      items.map((x) => [x.sessionId, x.actionId, x.trigger]),
      [[1, 'edge', 'press']],
    );
    check(frozen(items));
    equal(edgeList(f), []);
  });
  await test('I049', 'atomic valid remap', () => {
    const f = inputFixture();
    f.listen('held');
    press(f, 'KeyW');
    equal(ok(f.input.replaceBindings(f.context, [binding(key('KeyZ'), 'held')])), 2);
    held(f, false);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
    ]);
    press(f, 'KeyZ');
    held(f, true);
  });
  await test('I050', 'invalid remap unchanged', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    const before = f.snapshot();
    reject(f.input.replaceBindings(f.context, [binding(key('KeyZ'), 'missing')]), 'invalidConfig');
    same(f, before);
  });
  await test('I051', 'equal remap no-op', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    const before = f.snapshot();
    equal(ok(f.input.replaceBindings(f.context, config().bindings)), 1);
    same(f, before);
  });
  await test('I052', 'inactive remap unchanged', () => {
    const f = inputFixture(),
      other = ok(f.input.registerContext(config('other')));
    press(f, 'KeyW');
    const before = f.snapshot();
    equal(ok(f.input.replaceBindings(other, [])), 2);
    same(f, before);
  });
  await test('I053', 'old binding no reactivation', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    ok(f.input.replaceBindings(f.context, [binding(key('KeyW'), 'other')]));
    press(f, 'KeyW');
    equal(f.value('other'), false);
    release(f, 'KeyW');
    press(f, 'KeyW');
    equal(f.value('other'), true);
  });
  await test('I054', 'focus block and restore', () => {
    const f = inputFixture();
    press(f, 'KeyW');
    ok(f.observe('focusBlocked'));
    held(f, false);
    ok(f.observe());
    press(f, 'KeyW');
    held(f, false);
    release(f, 'KeyW');
    press(f, 'KeyW');
    held(f, true);
  });
  await test('I055', 'native and IME route denial', () => {
    const f = inputFixture();
    for (const reason of ['native', 'editable', 'composing']) {
      ok(f.observe(reason));
      press(f, 'KeyW');
      held(f, false);
      release(f, 'KeyW');
    }
    assertPhysicalClear(f.snapshot());
  });
  await test('I056', 'unknown unavailable route fail closed', () => {
    const f = inputFixture();
    const before = f.snapshot();
    reject(
      f.input.observeEligibility(eligibility(f.generation(), 'invalid', 'unlocked')),
      'invalidEvent',
    );
    same(f, before);
    ok(f.observe('unavailable', 'blocked'));
    press(f, 'KeyW');
    held(f, false);
    count(f, 'sessions', 0);
  });
  await test('I057', 'exact ordered press move release recipients', () => {
    const f = inputFixture();
    f.listen('drag', 'a');
    f.listen('drag', 'b');
    ok(f.press(pointer(1)));
    ok(f.move(pointer(1)));
    ok(f.release(pointer(1)));
    equal(f.phases(), [
      ['a', 'press'],
      ['b', 'press'],
      ['a', 'move'],
      ['b', 'move'],
      ['a', 'release'],
      ['b', 'release'],
    ]);
    assertPhysicalClear(f.snapshot());
  });
  await test('I058', 'no terminal to nonstarter', () => {
    const f = inputFixture();
    f.listen('held', 'a', (n) => {
      if (n.phase === 'press') ok(f.input.cancelAll());
    });
    f.listen('held', 'b');
    press(f, 'KeyW');
    equal(f.phases(), [
      ['a', 'press'],
      ['a', 'cancel'],
    ]);
    count(f, 'obligations', 0);
  });
  await test('I059', 'cancel detaches before callback', () => {
    const f = inputFixture();
    let seen;
    f.listen('held', 'a', (n) => {
      if (n.phase === 'cancel') seen = f.snapshot();
    });
    press(f, 'KeyW');
    ok(f.input.cancelAll());
    equal(seen.counts.sessions, 0);
    equal(seen.counts.down, 1);
    equal(seen.actions[0].value, false);
  });
  await test('I060', 'reentrant scope change during press', () => {
    const f = inputFixture(),
      other = ok(f.input.registerContext(config('other')));
    f.listen('held', 'a', (n) => {
      if (n.phase === 'press') ok(f.input.selectContext(other));
    });
    f.listen('held', 'b');
    press(f, 'KeyW');
    equal(f.phases(), [
      ['a', 'press'],
      ['a', 'cancel'],
    ]);
    equal(f.snapshot().scope, undefined);
    count(f, 'obligations', 0);
  });
  await test('I061', 'throwing starter still owed terminal', () => {
    const f = inputFixture();
    f.listen('held', 'a', (n) => {
      if (n.phase === 'press') throw Error('starter');
    });
    f.listen('held', 'b');
    press(f, 'KeyW');
    release(f, 'KeyW');
    equal(f.phases(), [
      ['a', 'press'],
      ['b', 'press'],
      ['a', 'release'],
      ['b', 'release'],
    ]);
    equal(f.snapshot().listenerErrors, 1);
  });
  await test('I062', 'unsubscribe not yet started recipient', () => {
    const f = inputFixture();
    let b;
    f.listen('held', 'a', (n) => {
      if (n.phase === 'press') ok(f.input.unsubscribe(b));
    });
    b = f.listen('held', 'b');
    tap(f, 'KeyW');
    equal(f.phases(), [
      ['a', 'press'],
      ['a', 'release'],
    ]);
  });
  await test('I063', 'new registration excluded', () => {
    const f = inputFixture();
    let added = false;
    f.listen('held', 'a', (n) => {
      if (n.phase === 'press' && !added) {
        added = true;
        f.listen('held', 'b');
      }
    });
    tap(f, 'KeyW');
    equal(f.phases(), [
      ['a', 'press'],
      ['a', 'release'],
    ]);
    tap(f, 'KeyW');
    equal(f.phases().slice(2), [
      ['a', 'press'],
      ['b', 'press'],
      ['a', 'release'],
      ['b', 'release'],
    ]);
  });
  await test('I064', 'self unsubscribe own obligation', () => {
    const f = inputFixture();
    let a;
    a = f.listen('held', 'a', (n) => {
      if (n.phase === 'press') ok(f.input.unsubscribe(a));
    });
    f.listen('held', 'b');
    press(f, 'KeyW');
    held(f, true);
    release(f, 'KeyW');
    equal(
      f.phases().filter((x) => x[0] === 'a'),
      [
        ['a', 'press'],
        ['a', 'cancel'],
      ],
    );
    equal(
      f.phases().filter((x) => x[0] === 'b'),
      [
        ['b', 'press'],
        ['b', 'release'],
      ],
    );
  });
  await test('I065', 'reentrant terminal scope change no phase rewrite', () => {
    const f = inputFixture();
    f.listen('held', 'a', (n) => {
      if (n.phase === 'release') ok(f.observe('native'));
    });
    f.listen('held', 'b');
    tap(f, 'KeyW');
    equal(f.phases(), [
      ['a', 'press'],
      ['b', 'press'],
      ['a', 'release'],
      ['b', 'release'],
    ]);
  });
  await test('I066', 'repeated cancel stop dispose', () => {
    const f = inputFixture();
    f.listen('held');
    press(f, 'KeyW');
    ok(f.input.cancelAll());
    ok(f.input.cancelAll());
    ok(f.input.stop());
    ok(f.input.stop());
    ok(f.input.dispose());
    ok(f.input.dispose());
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
    ]);
    assertPhysicalClear(f.snapshot());
  });
  await test('I067', 'nested fresh press busy', () => {
    const f = inputFixture();
    let result;
    f.listen('held', 'a', (n) => {
      if (n.phase === 'press') result = f.press(key('KeyD'));
    });
    press(f, 'KeyW');
    reject(result, 'busy');
    axis(f, 0);
    count(f, 'down', 1);
  });
  await test('I068', 'nested move and drain busy', () => {
    const f = inputFixture();
    let results;
    f.listen('drag', 'a', (n) => {
      if (n.phase === 'press') results = [f.move(pointer(1)), f.drain()];
    });
    ok(f.press(pointer(1)));
    for (const result of results) reject(result, 'busy');
  });
  await test('I069', 'terminal exception isolation', () => {
    const f = inputFixture();
    f.listen('held', 'a', (n) => {
      if (n.phase === 'cancel') throw Error('terminal');
    });
    f.listen('held', 'b');
    press(f, 'KeyW');
    ok(f.input.cancelAll());
    equal(f.phases(), [
      ['a', 'press'],
      ['b', 'press'],
      ['a', 'cancel'],
      ['b', 'cancel'],
    ]);
    equal(f.snapshot().listenerErrors, 1);
  });
  await test('I070', 'last unsubscribe preserves held contribution', () => {
    const f = inputFixture();
    const h = f.listen('held');
    press(f, 'KeyW');
    ok(f.input.unsubscribe(h));
    held(f, true);
    equal(f.phases(), [
      ['held', 'press'],
      ['held', 'cancel'],
    ]);
    release(f, 'KeyW');
    held(f, false);
  });
  await test('I071', 'active layer close owes old callbacks', () => {
    const f = inputFixture();
    f.listen('held', 'a');
    f.listen('held', 'b');
    press(f, 'KeyW');
    ok(f.input.closeLayer(f.layer));
    equal(f.phases(), [
      ['a', 'press'],
      ['b', 'press'],
      ['a', 'cancel'],
      ['b', 'cancel'],
    ]);
    count(f, 'registrations', 0);
  });
  await test('I072', 'disposal no new registration or start', () => {
    const f = inputFixture();
    ok(f.input.dispose());
    reject(f.input.start(), 'disposed');
    reject(f.input.registerContext(config('new')), 'disposed');
    reject(
      f.input.subscribe(f.layer, 'held', () => {}),
      'disposed',
    );
  });
  await test('I073', 'physical cap exact overflow', () => {
    const f = inputFixture();
    for (let i = 0; i < 32; i++) press(f, 'Unbound' + i);
    count(f, 'down', 32);
    count(f, 'suppressed', 32);
    reject(f.press(key('Unbound32')), 'capacity');
    equal(f.snapshot().lifecycle, 'faulted');
    assertNoLiveWork(f.snapshot());
  });
  await test('I074', 'reachable session cap', () => {
    const f = inputFixture({ config: capacityConfig() });
    for (let i = 0; i < 32; i++) press(f, 'Code' + i);
    count(f, 'sessions', 32);
    reject(f.press(key('Code32')), 'capacity');
    assertNoLiveWork(f.snapshot());
  });
  await test('I075', 'terminal obligation reservation overflow', () => {
    const c = config();
    c.bindings.push(binding(key('KeyZ'), 'held'));
    const f = inputFixture({ config: c });
    for (let i = 0; i < 32; i++) f.listen('held', 'r' + i);
    press(f, 'KeyW');
    press(f, 'KeyS');
    count(f, 'obligations', 64);
    reject(f.press(key('KeyZ')), 'capacity');
    equal(f.trace.filter((x) => x.note.phase === 'press').length, 64);
    equal(f.trace.filter((x) => x.note.phase === 'cancel').length, 64);
    assertNoLiveWork(f.snapshot());
  });
  await test('I076', 'occurrence 64 and 65 overflow', () => {
    const f = inputFixture();
    for (let i = 0; i < 64; i++) tap(f, 'KeyE');
    count(f, 'occurrences', 64);
    reject(f.press(key('KeyE')), 'capacity');
    assertNoLiveWork(f.snapshot());
  });
  await test('I077', 'fault fence explicit reset', () => {
    const f = inputFixture();
    const old = f.generation();
    for (let i = 0; i < 32; i++) press(f, 'Code' + i);
    reject(f.press(key('Code32')), 'capacity');
    reject(f.input.start(), 'faulted');
    const next = ok(f.input.reset());
    check(next > old);
    assertPhysicalClear(f.snapshot());
    ok(f.observe());
    press(f, 'KeyW');
    held(f, true);
  });
  await test('I078', 'checked counter maximum helper', () => {
    equal(nextInputCounter(MAX - 1), MAX);
    equal(nextInputCounter(MAX), undefined);
    for (const invalid of [-1, NaN, 0.5, MAX + 1]) equal(nextInputCounter(invalid), undefined);
  });
  await test('I079', 'instance independence', () => {
    const a = inputFixture(),
      b = inputFixture();
    press(a, 'KeyW');
    held(a, true);
    held(b, false);
    reject(b.input.selectContext(a.context), 'stale');
    ok(a.input.dispose());
    press(b, 'KeyW');
    held(b, true);
  });
  await test('I080', 'deterministic keyboard property seed83101', () => {
    keyboardProperty((sequence) => {
      const f = inputFixture(),
        model = referenceKeyboard();
      for (const op of sequence) {
        model.apply(op);
        if (op.kind === 'cancel') ok(f.input.cancelAll());
        else if (op.kind === 'reset') ok(f.input.resetPhysical());
        else if (op.kind === 'release') release(f, op.code);
        else press(f, op.code, 0, op.kind === 'repeat');
        const expected = model.snapshot();
        held(f, expected.held);
        axis(f, expected.axis);
        for (const name of ['down', 'sessions', 'suppressed']) count(f, name, expected[name]);
        count(f, 'obligations', 0);
      }
      ok(f.input.dispose());
      assertPhysicalClear(f.snapshot());
    });
  });
  await test('I081', 'listener start stop counts', () => {
    const f = activeBrowser();
    equal(f.env.records.length, 16);
    equal(f.lock.listeners.size, 1);
    equal(f.sources.snapshot().outstandingSubscriptions, 17);
    ok(f.sources.stop());
    equal(f.env.records.length, 0);
    equal(f.lock.listeners.size, 0);
  });
  await test('I082', 'repeated start stop', () => {
    const f = activeBrowser();
    const trace = f.env.trace.length;
    ok(f.sources.start());
    equal(f.env.trace.length, trace);
    ok(f.sources.stop());
    const end = f.env.trace.length;
    ok(f.sources.stop());
    equal(f.env.trace.length, end);
  });
  await test('I083', 'partial start rollback', () => {
    const f = browserFixture();
    f.env.hooks.add = (i) => {
      if (i === 5) throw Error('acquire');
    };
    reject(f.sources.start(), 'acquisition');
    equal(f.env.records.length, 0);
    equal(f.sources.snapshot().status, 'stopped');
    equal(
      f.env.trace.filter((x) => x[0] === 'remove').map((x) => x[2]),
      ['focusin', 'blur', 'keyup', 'keydown'],
    );
  });
  await test('I084', 'removal failure retains accounting', () => {
    const f = activeBrowser();
    f.env.hooks.remove = (_owner, type) => {
      if (type === 'keydown') throw Error('remove');
    };
    reject(f.sources.stop(), 'cleanup');
    equal(f.sources.snapshot().outstandingSubscriptions, 1);
    reject(f.sources.start(), 'cleanup');
    delete f.env.hooks.remove;
    ok(f.sources.stop());
    equal(f.env.records.length, 0);
  });
  await test('I085', 'stale callbacks inert', () => {
    const f = activeBrowser(),
      stale = f.env.retained.find((x) => x.type === 'keydown').callback;
    ok(f.sources.stop());
    const before = f.snapshot();
    stale(f.env.event('keydown', keyFacts('KeyW')));
    same(f, before);
  });
  await test('I086', 'restart fresh generation', () => {
    const f = activeBrowser(),
      old = f.generation();
    keyDown(f);
    ok(f.sources.stop());
    ok(f.sources.start());
    check(f.generation() > old);
    assertPhysicalClear(f.snapshot());
    keyDown(f);
    held(f, true);
    keyUp(f);
    ok(f.sources.stop());
  });
  await test('I087', 'injected blur hidden reset', () => {
    const f = activeBrowser();
    keyDown(f);
    f.env.setFocus(false);
    f.env.dispatch('window', 'blur');
    assertPhysicalClear(f.snapshot());
    f.env.setFocus(true);
    f.env.dispatch('document', 'focusin');
    keyDown(f);
    held(f, true);
    f.env.document.visibilityState = 'hidden';
    f.env.dispatch('document', 'visibilitychange');
    assertPhysicalClear(f.snapshot());
    ok(f.sources.stop());
  });
  await test('I088', 'construction no implicit source IO', () => {
    const f = browserFixture(),
      lock = nativeLockFixture();
    equal(f.env.trace, []);
    equal(f.lock.trace, []);
    equal(lock.trace, []);
    equal(f.sources.snapshot().outstandingSubscriptions, 0);
    equal(lock.controller.snapshot().observing, false);
  });
  await test('I089', 'literal five button bits', () => {
    equal([0, 1, 2, 3, 4].map(mouseButtonBit), literalBits);
    for (const [button, bit] of literalBits.entries()) {
      const m = createMouseRouteCustody();
      m.switchRoute('captured');
      equal(operations(m.mouse('down', mouseFacts(button, bit))), [['press', button]]);
      equal(operations(m.mouse('up', mouseFacts(button, 0))), [['release', button]]);
    }
  });
  await test('I090', 'per-button independent chord', () => {
    const f = activeBrowser();
    f.listen('drag');
    pointerDown(f);
    f.env.dispatch('document', 'pointermove', pointerFacts(2, 3));
    count(f, 'sessions', 2);
    f.env.dispatch('document', 'pointermove', pointerFacts(0, 2));
    count(f, 'sessions', 1);
    pointerUp(f, 2, 0);
    assertPhysicalClear(f.snapshot());
    ok(f.sources.stop());
  });
  await test('I091', 'pointermove explicit additional down', () => {
    const m = createMouseRouteCustody();
    m.switchRoute('unlocked');
    m.pointer('down', pointerFacts(0, 1));
    equal(operations(m.pointer('move', pointerFacts(1, 5))), [['press', 1]]);
  });
  await test('I092', 'explicit up', () => {
    const m = createMouseRouteCustody();
    m.switchRoute('unlocked');
    m.pointer('down', pointerFacts(0, 1));
    m.pointer('move', pointerFacts(2, 3));
    equal(operations(m.pointer('move', pointerFacts(0, 2))), [['release', 0]]);
    equal(operations(m.pointer('up', pointerFacts(2, 0))), [['release', 2]]);
  });
  await test('I093', 'missing bit cancels not release', () => {
    const f = activeBrowser();
    f.listen('releaseEdge');
    pointerDown(f, 4, 16);
    f.env.dispatch('document', 'pointermove', pointerFacts(-1, 0));
    equal(f.phases(), [
      ['releaseEdge', 'press'],
      ['releaseEdge', 'cancel'],
    ]);
    equal(edgeList(f), []);
    ok(f.sources.stop());
  });
  await test('I094', 'newly observed bit suppressed', () => {
    const m = createMouseRouteCustody();
    m.switchRoute('captured');
    equal(operations(m.mouse('move', mouseFacts(-1, 1))), [['suppress', 0]]);
    equal(operations(m.mouse('move', mouseFacts(-1, 1))), []);

    // Exercise the normalized boundary, not just the source-mask oracle.
    const f = activeBrowser();
    f.listen('drag');
    for (const [routeName, eventName, facts] of [
      ['unlocked', 'pointermove', pointerFacts(-1, 1)],
      ['captured', 'mousemove', mouseFacts(-1, 1)],
    ]) {
      f.lock.set(routeName);
      f.env.dispatch('document', eventName, facts);
      equal(f.sources.snapshot().status, 'running');
      count(f, 'down', 1);
      count(f, 'suppressed', 1);
      count(f, 'sessions', 0);
      equal(f.phases(), []);
      if (routeName === 'unlocked') pointerUp(f);
      else f.env.dispatch('document', 'mouseup', mouseFacts(0, 0));
      count(f, 'down', 0);
      count(f, 'sessions', 0);
      equal(f.phases(), []);
    }
    ok(f.sources.stop());
  });
  await test('I095', 'inconsistent unsupported mask', () => {
    const m = createMouseRouteCustody();
    m.switchRoute('unlocked');
    m.pointer('down', pointerFacts(0, 1));
    const bad = m.pointer('up', pointerFacts(0, 1));
    equal(bad.status, 'invalid');
    equal(operations(bad), [['cancel', 0]]);
    equal(m.pointer('move', pointerFacts(-1, 32)).status, 'invalid');
  });
  await test('I096', 'pointercancel lostcapture exact pointer', () => {
    const f = activeBrowser();
    f.listen('drag');
    pointerDown(f);
    pointerDown(f, 0, 1, { pointerId: 2 });
    f.env.dispatch('document', 'pointercancel', pointerFacts(0, 1, { pointerId: 1 }));
    count(f, 'sessions', 1);
    f.env.dispatch('document', 'lostpointercapture', pointerFacts(0, 1, { pointerId: 2 }));
    count(f, 'sessions', 0);
    equal(f.phases(), [
      ['drag', 'press'],
      ['drag', 'press'],
      ['drag', 'cancel'],
      ['drag', 'cancel'],
    ]);
    ok(f.sources.stop());
  });
  await test('I097', 'UI and captured exclusive routes', () => {
    const m = createMouseRouteCustody();
    m.switchRoute('unlocked');
    equal(m.mouse('down', mouseFacts(0, 1)).status, 'ignored');
    equal(operations(m.pointer('down', pointerFacts(0, 1))), [['press', 0]]);
    m.switchRoute('captured');
    equal(m.pointer('up', pointerFacts(0, 0)).status, 'ignored');
  });
  await test('I098', 'compatibility events ignored', () => {
    const f = activeBrowser();
    f.listen('drag');
    pointerDown(f);
    f.env.dispatch('document', 'mousedown', mouseFacts(0, 1));
    f.env.dispatch('document', 'mouseup', mouseFacts(0, 0));
    equal(f.phases(), [['drag', 'press']]);
    pointerUp(f);
    equal(f.phases(), [
      ['drag', 'press'],
      ['drag', 'release'],
    ]);
    ok(f.sources.stop());
  });
  await test('I099', 'route-switch held suppression', () => {
    const f = activeBrowser();
    f.listen('drag');
    pointerDown(f);
    f.lock.set('captured');
    f.env.dispatch('document', 'mousemove', mouseFacts(-1, 1));
    count(f, 'sessions', 0);
    f.env.dispatch('document', 'mouseup', mouseFacts(0, 0));
    f.env.dispatch('document', 'mousedown', mouseFacts(0, 1));
    equal(f.phases(), [
      ['drag', 'press'],
      ['drag', 'cancel'],
      ['drag', 'press'],
    ]);
    ok(f.sources.stop());
  });
  await test('I100', 'consumed lock activation gesture', () => {
    const policy = [];
    const f = activeBrowser({
      wantsLock: (event) => {
        policy.push([event.type, event.pointerId, event.button, event.buttons]);
        return true;
      },
    });
    f.listen('drag');
    equal(f.snapshot().eligibility, 'eligible', 'activation initial eligibility');
    equal(f.snapshot().route, 'unlocked', 'activation initial route');
    f.lock.hooks.request = () => {
      f.lock.set('captured');
      return true;
    };
    pointerDown(f);
    equal(policy, [['pointerdown', 1, 0, 1]], 'gesture policy called');
    equal(
      f.lock.trace.filter((x) => x[0] === 'request'),
      [['request', 'pointerdown']],
      'consumed down must reach technical port',
    );
    equal(f.sources.snapshot().status, 'running');
    equal(f.snapshot().route, 'captured');
    count(f, 'sessions', 0);
    equal(f.phases(), []);
    f.env.dispatch('document', 'mousemove', mouseFacts(-1, 1));
    count(f, 'sessions', 0);
    f.env.dispatch('document', 'mouseup', mouseFacts(0, 0));
    f.env.dispatch('document', 'mousedown', mouseFacts(0, 1));
    equal(f.phases(), [['drag', 'press']]);
    f.env.dispatch('document', 'mouseup', mouseFacts(0, 0));
    equal(f.phases(), [
      ['drag', 'press'],
      ['drag', 'release'],
    ]);
    ok(f.sources.stop());

    // Denial consumes the down as well. A duplicate cannot retry while
    // held; observed release is required before a second explicit request.
    const denied = activeBrowser({ wantsLock: () => true });
    denied.listen('drag');
    pointerDown(denied);
    count(denied, 'suppressed', 1);
    equal(denied.lock.trace.filter((x) => x[0] === 'request').length, 1);
    pointerDown(denied);
    equal(denied.lock.trace.filter((x) => x[0] === 'request').length, 1);
    pointerUp(denied);
    pointerDown(denied);
    equal(denied.lock.trace.filter((x) => x[0] === 'request').length, 2);
    equal(denied.phases(), []);
    pointerUp(denied);
    ok(denied.sources.stop());

    // A trusted owner policy may reenter configuration. Its stale
    // selection must never request the native capability or activate input.
    let changed;
    changed = activeBrowser({
      wantsLock: () => {
        ok(changed.input.openLayer(changed.context, 'replacement', 10));
        return true;
      },
    });
    changed.listen('drag');
    pointerDown(changed);
    equal(
      changed.lock.trace.filter((x) => x[0] === 'request'),
      [],
    );
    count(changed, 'sessions', 0);
    equal(changed.phases(), []);
    ok(changed.sources.stop());
  });
  await test('I101', 'unavailable capability', () => {
    const f = activeLock({ supported: false });
    check(!f.controller.request(f.gesture));
    lockState(f, 'unavailableOrFailed');
    equal(
      f.trace.filter((x) => x[0] === 'request'),
      [],
    );
    check(f.controller.dispose());
  });
  await test('I102', 'void request awaiting observation', () => {
    const f = activeLock();
    lockRequest(f);
    route(f, 'blocked');
    lockState(f, 'requesting');
    equal(f.controller.snapshot().operation.settlement, 'void');
    check(!f.controller.request(f.gesture));
    f.emit('change', 'target');
    route(f, 'captured');
    f.emit('change', 'none');
    check(f.controller.dispose());
  });
  await test('I103', 'promise fulfill before observation', async () => {
    const f = activeLock(),
      d = deferred();
    f.hooks.request = () => d.promise;
    lockRequest(f);
    d.resolve();
    await settleMicrotasks();
    route(f, 'blocked');
    lockState(f, 'requesting');
    f.emit('change', 'target');
    route(f, 'captured');
    f.emit('change', 'none');
    check(f.controller.dispose());
  });
  await test('I104', 'sync throw and async rejection', async () => {
    const a = activeLock();
    a.hooks.request = () => {
      throw Error('denied');
    };
    check(!a.controller.request(a.gesture));
    lockState(a, 'unavailableOrFailed');
    check(a.controller.dispose());
    const b = activeLock(),
      d = deferred();
    b.hooks.request = () => d.promise;
    lockRequest(b);
    d.reject(Error('denied'));
    await settleMicrotasks();
    lockState(b, 'unavailableOrFailed');
    equal(b.controller.snapshot().failure, 'requestFailed');
    check(b.controller.dispose());
  });
  await test('I105', 'exact owned observed target confirms', () => {
    const f = activeLock();
    lockRequest(f);
    f.emit('change', 'target');
    route(f, 'captured');
    lockState(f, 'locked');
    f.hooks.exit = () => f.emit('change', 'none');
    f.controller.release();
    equal(exits(f), [['exit', 'target', true]]);
    check(f.controller.dispose());
  });
  await test('I106', 'foreign target never acquired or exited', () => {
    const f = activeLock({ element: 'foreign' });
    check(!f.controller.request(f.gesture));
    route(f, 'blocked');
    f.controller.release();
    equal(exits(f), []);
    check(f.controller.dispose());
    const a = activeLock({ element: 'target', exclusive: false });
    check(!a.controller.request(a.gesture));
    a.controller.release();
    equal(exits(a), []);
  });
  await test('I107', 'actual loss closes route', () => {
    const f = activeLock();
    lockRequest(f);
    f.emit('change', 'target');
    route(f, 'captured');
    f.emit('change', 'none');
    route(f, 'unlocked');
    lockState(f, 'unavailableOrFailed');
    equal(exits(f), []);
    check(f.controller.dispose());
  });
  await test('I108', 'observed error owned exit', () => {
    const f = activeLock();
    lockRequest(f);
    f.emit('change', 'target');
    f.hooks.exit = () => f.emit('change', 'none');
    f.emit('error', 'target');
    check(f.controller.observe().route !== 'captured');
    equal(exits(f), [['exit', 'target', true]]);
    equal(f.controller.snapshot().operation, undefined);
    check(f.controller.dispose());
  });
  await test('I109', 'retired late lock exit', () => {
    const f = activeLock();
    lockRequest(f);
    check(!f.controller.stop());
    equal(f.controller.observe().cleanupPending, true);
    f.hooks.exit = () => f.emit('change', 'none');
    f.emit('change', 'target');
    route(f, 'blocked');
    equal(exits(f), [['exit', 'target', true]]);
    equal(f.controller.observe().cleanupPending, false);
    equal(f.listeners.size, 0);
  });
  await test('I110', 'stale promise completion no resurrection', async () => {
    const f = activeLock(),
      d = deferred();
    f.hooks.request = () => d.promise;
    lockRequest(f);
    check(!f.controller.stop());
    d.resolve();
    await settleMicrotasks();
    route(f, 'blocked');
    check(!f.controller.start());
    f.hooks.exit = () => f.emit('change', 'none');
    f.emit('change', 'target');
    equal(f.controller.observe().cleanupPending, false);
    check(f.controller.start());
    route(f, 'unlocked');
    check(f.controller.dispose());
  });
  await test('I111', 'unresolved exit and request cleanup retained', () => {
    const f = activeLock();
    lockRequest(f);
    f.emit('change', 'target');
    f.hooks.exit = () => {
      throw Error('exit failed');
    };
    check(!f.controller.dispose());
    equal(f.controller.observe().cleanupPending, true);
    equal(f.listeners.size, 1);
    check(!f.controller.start());
    route(f, 'blocked');
    const a = activeLock();
    lockRequest(a);
    check(!a.controller.stop());
    equal(a.controller.observe().cleanupPending, true);
    equal(a.listeners.size, 1);
  });
  await test('I112', 'deterministic source mask property seed83102', () => {
    mouseProperty((sequence) => {
      const m = createMouseRouteCustody(),
        model = referenceMouse();
      m.switchRoute('captured');
      for (const op of sequence) {
        const expected = model.apply(op);
        const actual = m.mouse(expected.transition, mouseFacts(expected.button, expected.buttons));
        equal(actual.status, 'accepted');
        equal(operations(actual), expected.expected);
        for (const entry of actual.operations) equal(entry.physical.kind, 'lockedMouse');
      }
      m.resetPhysical();
    });
  });
  check(cases.length === 112 && new Set(cases.map((x) => x.id)).size === 112, 'case register');
  return { cases, failures };
}
