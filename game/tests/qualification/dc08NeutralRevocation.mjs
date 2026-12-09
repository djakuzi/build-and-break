// DC08.7 G001–G048: owner-local proof only, no physical effect or safe tick claim.
import { assertControlState } from '../../src/participants/control/controlRegistry.ts';
import {
  validateHeldLevel,
  neutralHeldLevel,
  isNeutralHeldLevel,
  sampleHeldLevel,
} from '../../src/participants/control/validateHeldLevel.ts';
import {
  MAX,
  check,
  equal,
  freeze,
  frozen,
  ok,
  reject,
  throws,
  locomotion,
  coast,
  drive,
  brake,
  neutralVectors,
  binding,
  grant,
  rebind,
  revoke,
  heldCommand,
  neutralCommand,
  unbound,
  bound,
  sampled,
  unavailable,
  controlFixture,
  candidateFixture,
  pendingRoot,
  ownerState,
  ownerLevel,
  initialRoot,
  outcome,
  scopedOutcome,
  scopedBatch,
  pendingIdentity,
  assertPreservedSlot,
  held,
  neutral,
  remove,
} from './dc08NeutralRevocationFixture.mjs';

const a = () => binding(1, 'driveA');
const b = () => binding(2, 'driveB');
const l = () => binding(1, 'locomotion');
const replacement = () => binding(1, 'driveA', 3, 22, 1);
const grantRef = (ref) => ({ ...ref, expectedBindingRevision: 1 });
const replacementRequest = () => rebind(binding(1, 'driveA', 2, 22, 1));

function setup(ref, initialLevel, ids = [ref.participantId]) {
  const f = controlFixture(ids);
  const granted = ok(f.transition(f.initial, grant(grantRef(ref))));
  const state =
    initialLevel === undefined ? granted : ok(f.apply(granted, heldCommand(ref, initialLevel)));
  f.clearTrace();
  return { f, state, granted };
}

function checkVector(index) {
  const vector = neutralVectors()[index];
  const actual = ok(validateHeldLevel(vector.interfaceKey, vector.input));
  equal(actual, vector.expected, 'canonical level');
  check(frozen(actual), 'mutable level');
  equal(isNeutralHeldLevel(actual), vector.neutral, 'neutral predicate');
  const sample = sampleHeldLevel(actual);
  if (vector.sample) {
    equal(sample.kind, 'locomotion');
    check(Math.abs(sample.forward - vector.sample.forward) <= 1e-12, 'diagonal forward');
    check(Math.abs(sample.right - vector.sample.right) <= 1e-12, 'diagonal right');
  } else equal(sample, vector.expected);
  check(frozen(sample), 'mutable sample');
  return actual;
}

function checkNeutral(ref, active, expected) {
  const { f, state } = setup(ref, active);
  const next = ok(f.apply(state, neutralCommand(ref)));
  equal(next, [bound(ref, expected)]);
  equal(f.sample(next), [sampled(ref, expected, true)]);
  equal(state, [bound(ref, active)]);
  check(next !== state && frozen(next), 'transition must be immutable and changed');
}

function checkRevoke(ref, active) {
  const { f, state } = setup(ref, active);
  const next = ok(f.transition(state, revoke(ref.participantId, 2)));
  equal(next, [unbound(ref.participantId, 3)]);
  equal(f.sample(next), [unbound(ref.participantId, 3)]);
  equal(state, [bound(ref, active)]);
  reject(f.apply(next, heldCommand(ref, active)), 'notPermitted');
  reject(f.apply(next, neutralCommand(ref)), 'notPermitted');
  equal(f.trace, []);
  check(frozen(next), 'mutable revoke');
}

function preparedPair(first, second, finalLevel, kinds) {
  const f = candidateFixture();
  f.accept(first, 1);
  f.accept(second, 2);
  const result = f.prepare();
  equal(result.artifacts.results, [outcome(1, 1, 1, kinds[0]), outcome(2, 1, 2, kinds[1])]);
  equal(result.owner.control, [bound(a(), finalLevel), bound(b(), coast())]);
  assertPreservedSlot(f.initial.control, result.owner.control, 2);
  equal(result.root.completedTick, 1);
  equal(result.root.pending, []);
  equal(ownerLevel(f), coast(), 'unpublished candidate leaked');
  return { f, result };
}

export function run() {
  const cases = [];
  const failures = [];
  function test(id, name, action) {
    try {
      action();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: error instanceof Error ? error.message : String(error) });
    }
  }

  test('G001', 'locomotion zero and signed-zero canonical', () => {
    checkVector(0);
    const level = checkVector(1);
    check(Object.is(level.forward, 0) && Object.is(level.right, 0), 'signed zero retained');
    equal(neutralHeldLevel('locomotion'), locomotion());
  });
  test('G002', 'tiny nonzero and diagonal', () => {
    checkVector(2);
    checkVector(3);
  });
  test('G003', 'both drive coast neutral', () => {
    checkVector(4);
    checkVector(5);
    equal(neutralHeldLevel('driveA'), coast());
    equal(neutralHeldLevel('driveB'), coast());
  });
  test('G004', 'zero drive demand nonneutral', () => {
    checkVector(6);
    checkVector(7);
  });
  test('G005', 'brake nonneutral', () => {
    checkVector(8);
    checkVector(9);
    reject(validateHeldLevel('driveA', brake(0)), 'invalidValue');
  });
  test('G006', 'initial unbound one and two', () => {
    for (const ids of [[1], [2], [1, 2]]) {
      const f = controlFixture(ids);
      equal(
        f.initial,
        ids.map((id) => unbound(id, 1)),
      );
      equal(
        f.sample(f.initial),
        ids.map((id) => unbound(id, 1)),
      );
      equal(f.trace, []);
      check(frozen(f.initial), 'mutable initial state');
    }
  });
  test('G007', 'grant exact new neutral', () => {
    for (const [ref, level] of [
      [a(), coast()],
      [b(), coast()],
      [l(), locomotion()],
    ]) {
      const { f, state } = setup(ref);
      equal(state, [bound(ref, level)]);
      equal(f.sample(state), [sampled(ref, level, true)]);
    }
  });
  test('G008', 'occupied wrong actor malformed eligibility denial', () => {
    const { f, state } = setup(a(), undefined, [1, 2]);
    reject(f.transition(state, grant(binding(2, 'driveA', 1))), 'notPermitted');
    reject(f.transition(state, grant(binding(3, 'driveB', 1))), 'notPermitted');
    equal(f.trace, []);
    const request = grant(binding(2, 'driveB', 1));
    for (const bad of [undefined, { eligible: true }, { eligible: 'yes' }]) {
      f.hooks.eligibility = () => bad;
      reject(f.transition(state, request), 'notPermitted');
    }
    f.hooks.eligibility = (fact) => ({ ...fact, interfaceRevision: 99 });
    reject(f.transition(state, request), 'notPermitted');
    equal(state, [bound(a(), coast()), unbound(2, 1)]);
  });
  test('G009', 'active locomotion explicit neutral', () => {
    checkNeutral(l(), locomotion(1, -1), locomotion());
  });
  test('G010', 'active driveA explicit coast', () => {
    checkNeutral(a(), drive(-1, 1), coast());
  });
  test('G011', 'active driveB brake neutralization', () => {
    checkNeutral(b(), brake(), coast());
  });
  test('G012', 'already neutral no-op', () => {
    for (const ref of [a(), b(), l()]) {
      const { f, state } = setup(ref);
      check(ok(f.apply(state, neutralCommand(ref))) === state, 'neutral no-op replaced state');
    }
  });
  test('G013', 'stale actor target interface revision denial', () => {
    const { f, state } = setup(a(), drive());
    const ref = a();
    for (const stale of [
      { ...ref, participantId: 2 },
      { ...ref, targetId: 22 },
      { ...ref, interfaceKey: 'driveB' },
      { ...ref, expectedInterfaceRevision: 1 },
      { ...ref, expectedBindingRevision: 1 },
    ]) {
      reject(f.apply(state, neutralCommand(stale)), 'notPermitted');
      reject(f.apply(state, heldCommand(stale, drive())), 'notPermitted');
    }
    equal(f.trace, []);
    equal(state, [bound(ref, drive())]);
  });
  test('G014', 'ineligible unavailable sample', () => {
    const { f, state } = setup(a(), drive());
    f.hooks.eligibility = (fact) => ({ ...fact, eligible: false });
    equal(f.sample(state), [unavailable(1, 2)]);
    reject(f.apply(state, neutralCommand()), 'notPermitted');
    f.hooks.eligibility = () => undefined;
    equal(f.sample(state), [unavailable(1, 2)]);
    equal(state, [bound(a(), drive())]);
  });
  test('G015', 'immutable prior state', () => {
    const { f, state, granted } = setup(a(), drive());
    const next = ok(f.apply(state, neutralCommand()));
    equal(granted, [bound(a(), coast())]);
    equal(state, [bound(a(), drive())]);
    equal(next, [bound(a(), coast())]);
    for (const item of [granted, state, next]) check(frozen(item), 'mutable snapshot');
  });
  test('G016', 'exact independent other participant', () => {
    const { f, state } = setup(a(), drive(), [1, 2]);
    const both = ok(f.transition(state, grant(grantRef(b()))));
    const active = ok(f.apply(both, heldCommand(b(), brake())));
    const next = ok(f.apply(active, neutralCommand()));
    equal(next, [bound(a(), coast()), bound(b(), brake())]);
    assertPreservedSlot(active, next, 2);
  });
  test('G017', 'revoke active locomotion', () => checkRevoke(l(), locomotion(1, 0)));
  test('G018', 'revoke driveA', () => checkRevoke(a(), drive()));
  test('G019', 'revoke driveB', () => checkRevoke(b(), brake()));
  test('G020', 'revoke no eligibility query', () => {
    const { f, state } = setup(a(), drive());
    f.hooks.eligibility = () => {
      throw Error('revoke queried eligibility');
    };
    equal(ok(f.transition(state, revoke())), [unbound(1, 3)]);
    equal(f.trace, []);
  });
  test('G021', 'repeat unbound stale revoke', () => {
    const { f, state } = setup(a(), drive());
    reject(f.transition(f.initial, revoke(1, 1)), 'notPermitted');
    reject(f.transition(state, revoke(1, 1)), 'notPermitted');
    const next = ok(f.transition(state, revoke()));
    reject(f.transition(next, revoke()), 'notPermitted');
    reject(f.transition(next, revoke(1, 3)), 'notPermitted');
    equal(next, [unbound(1, 3)]);
    equal(f.trace, []);
  });
  test('G022', 'rebind fresh neutral old active denied', () => {
    const { f, state } = setup(a(), drive());
    const next = ok(f.transition(state, replacementRequest()));
    equal(next, [bound(replacement(), coast())]);
    reject(f.apply(next, heldCommand()), 'notPermitted');
    equal(state, [bound(a(), drive())]);
  });
  test('G023', 'old release cannot target replacement', () => {
    const { f, state } = setup(a(), drive());
    const next = ok(f.transition(state, rebind(binding(1, 'driveB', 2))));
    const ref = binding(1, 'driveB', 3);
    const active = ok(f.apply(next, heldCommand(ref, brake())));
    reject(f.apply(active, neutralCommand()), 'notPermitted');
    equal(active, [bound(ref, brake())]);
  });
  test('G024', 'independent channel and autonomous sentinel', () => {
    const { f, state } = setup(a(), drive(), [1, 2]);
    const both = ok(f.transition(state, grant(grantRef(b()))));
    const active = ok(f.apply(both, heldCommand(b(), drive(-1, 0))));
    const sentinel = f.autonomous;
    const next = ok(f.transition(active, revoke()));
    equal(next, [unbound(1, 3), bound(b(), drive(-1, 0))]);
    assertPreservedSlot(active, next, 2);
    check(f.autonomous === sentinel && frozen(sentinel), 'sentinel replaced');
    equal(sentinel, { controllerId: 71, revision: 4, demand: 0.75 });
  });
  test('G025', 'reserved MAX-2 grant and rebind', () => {
    const f = controlFixture([1]);
    const initial = freeze([unbound(1, MAX - 2)]);
    const granted = ok(f.transition(initial, grant(binding(1, 'driveA', MAX - 2))));
    equal(granted, [bound(binding(1, 'driveA', MAX - 1), coast())]);
    const active = freeze([bound(binding(1, 'driveA', MAX - 2), drive())]);
    const next = ok(f.transition(active, rebind(binding(1, 'driveB', MAX - 2))));
    equal(next, [bound(binding(1, 'driveB', MAX - 1), coast())]);
  });
  test('G026', 'MAX-1 bound revoke to MAX', () => {
    const f = controlFixture([1]);
    const state = freeze([bound(binding(1, 'driveA', MAX - 1), drive())]);
    const next = ok(f.transition(state, revoke(1, MAX - 1)));
    equal(next, [unbound(1, MAX)]);
    equal(f.trace, []);
  });
  test('G027', 'exhausted grant rebind no wrap', () => {
    const f = controlFixture([1]);
    for (const revision of [MAX - 1, MAX]) {
      const state = freeze([unbound(1, revision)]);
      reject(f.transition(state, grant(binding(1, 'driveA', revision))), 'revisionExhausted');
      equal(state, [unbound(1, revision)]);
    }
    const active = freeze([bound(binding(1, 'driveA', MAX - 1), drive())]);
    reject(f.transition(active, rebind(binding(1, 'driveB', MAX - 1))), 'revisionExhausted');
    equal(active, [bound(binding(1, 'driveA', MAX - 1), drive())]);
    equal(f.trace, []);
  });
  test('G028', 'invalid trusted control state fault', () => {
    const f = controlFixture([1]);
    for (const state of [
      [unbound(1, 1)],
      freeze([bound(binding(1, 'driveA', MAX), drive())]),
      freeze([bound(l(), locomotion(-0, 0))]),
      freeze([unbound(2, 1)]),
    ]) {
      throws(() => assertControlState(f.roster, state));
      throws(() => f.sample(state));
    }
  });
  test('G029', 'accepted pending active while current neutral', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    equal(f.observeWithoutAdvance(), [sampled(a(), coast(), true), sampled(b(), coast(), true)]);
    equal(pendingIdentity(pendingRoot(f)), [[1, 1, 1, 1, 'setHeldLevel']]);
    equal(pendingRoot(f).pending[0].command, held());
    equal(pendingRoot(f).completedTick, 0);
  });
  test('G030', 'accepted release while current active', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.step();
    f.accept(neutral(), 2, 2);
    equal(f.observeWithoutAdvance()[0], sampled(a(), drive(), false));
    equal(pendingIdentity(pendingRoot(f)), [[2, 1, 2, 2, 'neutralizeHeld']]);
    equal(pendingRoot(f).completedTick, 1);
  });
  test('G031', 'observation does not step or retire', () => {
    const f = candidateFixture();
    const sub = f.listen();
    equal(pendingRoot(f), initialRoot());
    f.accept(held(), 1);
    const before = f.game.inspect();
    f.trace.length = 0;
    f.observeWithoutAdvance();
    f.observeWithoutAdvance();
    f.unchanged(before);
    equal(f.trace, [
      ['eligibility', 1, 21, 'driveA'],
      ['eligibility', 2, 21, 'driveB'],
      ['eligibility', 1, 21, 'driveA'],
      ['eligibility', 2, 21, 'driveB'],
    ]);
    equal(sub.batches, []);
  });
  test('G032', 'rejected admission leaves root unchanged', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.deny(neutralCommand(binding(1, 'driveA', 1)), 'notPermitted');
    const before = f.game.inspect();
    reject(f.game.admitCommand(f.token(2), held()), 'notPermitted');
    f.unchanged(before);
    equal(pendingIdentity(pendingRoot(f)), [[1, 1, 1, 1, 'setHeldLevel']]);
  });
  test('G033', 'actual FIFO active then release', () => {
    const { result } = preparedPair(held(), neutral(), coast(), ['setHeldLevel', 'neutralizeHeld']);
    equal(
      result.artifacts.events.map((event) => [event.commandId, event.level]),
      [
        [1, drive()],
        [2, coast()],
      ],
    );
  });
  test('G034', 'actual FIFO release then active', () => {
    const { result } = preparedPair(neutral(), held(), drive(), ['neutralizeHeld', 'setHeldLevel']);
    equal(
      result.artifacts.events.map((event) => [event.commandId, event.level]),
      [[2, drive()]],
    );
  });
  test('G035', 'interleaved two actors order', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.accept(held(2, brake()), 1);
    f.accept(neutral(), 2);
    equal(pendingIdentity(pendingRoot(f)), [
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 2, 1, 1, 'setHeldLevel'],
      [3, 1, 2, 1, 'neutralizeHeld'],
    ]);
    const result = f.prepare();
    equal(result.artifacts.results, [
      outcome(1, 1, 1, 'setHeldLevel'),
      outcome(2, 2, 1, 'setHeldLevel'),
      outcome(3, 1, 2, 'neutralizeHeld'),
    ]);
    equal(result.owner.control, [bound(a(), coast()), bound(b(), brake())]);
  });
  test('G036', 'neutral reserve no leapfrog', () => {
    const f = candidateFixture({ ids: [1] });
    // 768 + 768 + 512 = 2048 normal bytes; the fourth command uses
    // the reserved 512 bytes within the nine-work-unit ceiling, not a bypass.
    f.accept(held(1, drive(1)), 1);
    f.accept(held(1, drive(-1)), 2);
    f.accept(remove(), 3);
    equal(
      pendingRoot(f).pending.map((entry) => entry.charge),
      [
        { retentionBytes: 768, workUnits: 1 },
        { retentionBytes: 768, workUnits: 1 },
        { retentionBytes: 512, workUnits: 2 },
      ],
    );
    f.deny(held(), 'capacity');
    f.accept(neutral(), 4);
    equal(pendingIdentity(pendingRoot(f)), [
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 1, 2, 1, 'setHeldLevel'],
      [3, 1, 3, 1, 'remove'],
      [4, 1, 4, 1, 'neutralizeHeld'],
    ]);
    const result = f.prepare();
    equal(result.artifacts.results, [
      outcome(1, 1, 1, 'setHeldLevel'),
      outcome(2, 1, 2, 'setHeldLevel'),
      outcome(3, 1, 3, 'remove'),
      outcome(4, 1, 4, 'neutralizeHeld'),
    ]);
    equal(result.owner.control, [bound(a(), coast())]);
    check(
      !result.owner.construction.parts.some((part) => part.partId === 11),
      'remove not applied',
    );
  });
  test('G037', 'reserve capacity exhausted unchanged', () => {
    const f = candidateFixture({ ids: [1] });
    for (let id = 1; id <= 4; id++) f.accept(neutral(), id);
    const before = f.game.inspect();
    f.deny(neutral(), 'capacity');
    f.unchanged(before);
    equal(pendingRoot(f).pending.length, 4);
    equal(pendingRoot(f).lastCommandId, 4);
    equal(pendingRoot(f).continuationRevision, 4);
  });
  test('G038', 'beforeBatch revoke old active denied', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.hooks.before = (state) => f.revoke(state);
    const result = f.prepare();
    equal(result.owner.control, [unbound(1, 3), bound(b(), coast())]);
    equal(result.artifacts.results, [outcome(1, 1, 1, 'setHeldLevel', false)]);
    equal(result.artifacts.events, []);
  });
  test('G039', 'beforeBatch revoke old release denied', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.step();
    f.accept(neutral(), 2, 2);
    f.hooks.before = (state) => f.revoke(state);
    const result = f.prepare();
    equal(result.owner.control, [unbound(1, 3), bound(b(), coast())]);
    equal(result.artifacts.results, [outcome(2, 1, 2, 'neutralizeHeld', false, 2)]);
    equal(result.artifacts.events, []);
    equal(ownerLevel(f), drive());
  });
  test('G040', 'beforeBatch rebind old active and release denied', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.hooks.before = (state) => f.transitionOwner(state, replacementRequest());
    const result = f.prepare();
    equal(result.owner.control, [bound(replacement(), coast()), bound(b(), coast())]);
    equal(result.artifacts.results, [
      outcome(1, 1, 1, 'setHeldLevel', false),
      outcome(2, 1, 2, 'neutralizeHeld', false),
    ]);
    equal(result.artifacts.events, []);
  });
  test('G041', 'current eligibility lost before batch', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.hooks.eligibility = () => undefined;
    const result = f.prepare();
    equal(result.artifacts.results, [outcome(1, 1, 1, 'setHeldLevel', false)]);
    equal(result.artifacts.events, []);
    equal(result.owner.control, [bound(a(), coast()), bound(b(), coast())]);
    equal(f.sample(result.owner), [unavailable(1, 2), unavailable(2, 2)]);
  });
  test('G042', 'other actor continues after revoke', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.accept(held(2, brake()), 1);
    f.accept(neutral(), 2);
    f.hooks.before = (state) => f.revoke(state);
    const result = f.prepare();
    equal(result.artifacts.results, [
      outcome(1, 1, 1, 'setHeldLevel', false),
      outcome(2, 2, 1, 'setHeldLevel'),
      outcome(3, 1, 2, 'neutralizeHeld', false),
    ]);
    equal(result.owner.control, [unbound(1, 3), bound(b(), brake())]);
    equal(
      result.artifacts.events.map((event) => event.commandId),
      [2],
    );
  });
  test('G043', 'final scope event suppression after revoke', () => {
    const f = candidateFixture();
    const sub = f.listen();
    f.accept(held(), 1);
    f.hooks.after = (state) => f.revoke(state);
    const result = f.prepare();
    equal(result.artifacts.events.length, 1);
    equal(result.artifacts.scoped, [
      { participantId: 1, batch: scopedBatch(scopedOutcome(1, 'setHeldLevel')) },
    ]);
    f.step();
    equal(sub.batches, [scopedBatch(scopedOutcome(1, 'setHeldLevel'))]);
    equal(ownerState(f).control[0], unbound(1, 3));
  });
  test('G044', 'actual prepared root versus original root', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    const before = f.game.inspect();
    const result = f.prepare();
    equal(result.root, {
      completedTick: 1,
      continuationRevision: 3,
      lastCommandId: 2,
      participants: [
        { participantId: 1, lastCorrelationId: 2 },
        { participantId: 2, lastCorrelationId: 0 },
      ],
      pending: [],
    });
    check(result.root !== before.root, 'prepared root alias');
    equal(before.root.completedTick, 0);
    equal(before.root.pending.length, 2);
    f.unchanged(before);
  });
  test('G045', 'trusted owner throw retains coherent coordinator root', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.hooks.before = () => {
      throw Error('injected owner fault');
    };
    f.assertFaultPreservesRoot();
  });
  test('G046', 'malformed trusted transition fault', () => {
    const f = candidateFixture();
    f.accept(held(), 1);
    f.hooks.after = (state) => freeze({ ...state, control: [unbound(1, 0), bound(b(), coast())] });
    f.assertFaultPreservesRoot();
  });
  test('G047', 'paused no hidden step no fabricated result', () => {
    const f = candidateFixture();
    const sub = f.listen();
    f.accept(held(), 1);
    check(f.game.pause(), 'pause failed');
    const before = f.game.inspect();
    reject(f.game.step(), 'notPermitted');
    f.observeWithoutAdvance();
    f.unchanged(before);
    equal(sub.batches, []);
    equal(pendingRoot(f).completedTick, 0);
    equal(pendingRoot(f).pending.length, 1);
  });
  test('G048', 'immutable outputs and fixture isolation', () => {
    const first = candidateFixture();
    const second = candidateFixture();
    const input = held();
    first.accept(input, 1);
    input.payload.level.throttle = -1;
    const prepared = first.prepare();
    equal(prepared.owner.control[0], bound(a(), drive()));
    check(frozen(prepared) && frozen(pendingRoot(first)), 'mutable outputs');
    equal(pendingRoot(second), initialRoot());
    equal(ownerState(second).control, [bound(a(), coast()), bound(b(), coast())]);
    check(first.autonomous !== second.autonomous, 'shared sentinel');
    check(first.initial !== second.initial, 'shared owner');
  });
  check(cases.length === 48 && new Set(cases.map((item) => item.id)).size === 48, 'case register');
  return { cases, failures };
}
