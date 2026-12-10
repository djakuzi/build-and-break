// DC09.7G — literal F001–F032 owner-local qualification. A HOLD observation
// does not call step or prepare. Normal comparison batches are separate.
import {
  check,
  equal,
  freeze,
  frozen,
  reject,
  fifoFixture,
  pendingRoot,
  ownerState,
  ownerLevel,
  pendingIdentity,
  a,
  b,
  replacement,
  replacementRequest,
  bound,
  unbound,
  sampled,
  unavailable,
  coast,
  drive,
  brake,
  held,
  neutral,
  remove,
  outcome,
  scopedOutcome,
  assertPreservedSlot,
  initialRoot,
  neutralSample,
  activeSample,
  terminalFacts,
  assertBatch,
} from './dc09LeaseFifoFixture.mjs';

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
  const expectFacts = (sub, tick, facts) =>
    equal(terminalFacts(sub.batches), [{ completedTick: tick, facts }]);

  test('F001', 'Neutral accepted activation HOLD', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance(), [neutralSample(), sampled(b(), coast(), true)]);
      equal(pendingIdentity(pendingRoot(f)), [[1, 1, 1, 1, 'setHeldLevel']]);
    });
    equal(f.calls, []);
    equal(sub.batches, []);
    equal(pendingRoot(f).completedTick, 0);
  });
  test('F002', 'active accepted release HOLD', () => {
    const f = fifoFixture();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance()[0], activeSample());
      equal(pendingIdentity(pendingRoot(f)), [[2, 1, 2, 2, 'neutralizeHeld']]);
    });
    equal(f.calls, [['step', 1]]);
    equal(pendingRoot(f).completedTick, 1);
    equal(sub.batches, []);
  });
  test('F003', 'repeated observation unchanged', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.trace.length = 0;
    f.noAdvance(() => {
      for (let i = 0; i < 3; i++) equal(f.observeWithoutAdvance()[0], neutralSample());
    });
    equal(
      f.trace,
      Array.from({ length: 3 }, () => [
        ['eligibility', 1, 21, 'driveA'],
        ['eligibility', 2, 21, 'driveB'],
      ]).flat(),
    );
    equal(pendingIdentity(pendingRoot(f)), [
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 1, 2, 1, 'neutralizeHeld'],
    ]);
    equal(f.calls, []);
    equal(sub.batches, []);
  });
  test('F004', 'active then release normal candidate', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.step();
    equal(ownerLevel(f), coast());
    f.assertCommitRoot(1, 3, 2, [
      [1, 2],
      [2, 0],
    ]);
    expectFacts(sub, 1, [scopedOutcome(1, 'setHeldLevel'), scopedOutcome(2, 'neutralizeHeld')]);
    assertBatch(sub.batches[0], 4);
    equal(f.calls, [['step', 1]]);
  });
  test('F005', 'release then active normal candidate', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(neutral(), 1);
    f.accept(held(), 2);
    f.step();
    equal(ownerLevel(f), drive());
    f.assertCommitRoot(1, 3, 2, [
      [1, 2],
      [2, 0],
    ]);
    expectFacts(sub, 1, [scopedOutcome(1, 'neutralizeHeld'), scopedOutcome(2, 'setHeldLevel')]);
    assertBatch(sub.batches[0], 3);
  });
  test('F006', 'remove21 before release changes eligibility', () => {
    const f = fifoFixture({ ids: [1] });
    f.dependOnTarget21();
    f.activateDrive();
    const sub = f.listen();
    f.accept(remove(1, 21), 2, 2);
    f.accept(neutral(), 3, 2);
    equal(pendingIdentity(pendingRoot(f)), [
      [2, 1, 2, 2, 'remove'],
      [3, 1, 3, 2, 'neutralizeHeld'],
    ]);
    // Otherwise permitted comparison batch, not a speculative HOLD step.
    f.trace.length = 0;
    f.step(2);
    expectFacts(sub, 2, [
      scopedOutcome(2, 'remove', true, 2),
      scopedOutcome(3, 'neutralizeHeld', false, 2),
    ]);
    assertBatch(sub.batches[0], 2);
    const applyIndex = f.trace.findIndex((entry) => entry[0] === 'apply' && entry[1] === 'remove');
    const eligibilityIndex = f.trace.findIndex(
      (entry, index) => index > applyIndex && entry[0] === 'eligibility' && entry[2] === 21,
    );
    check(applyIndex >= 0 && eligibilityIndex > applyIndex, 'draft revalidation order');
    check(!ownerState(f).construction.parts.some((part) => part.partId === 21), 'remove absent');
    equal(ownerLevel(f), drive());
    equal(f.observeWithoutAdvance(), [unavailable(1, 2)]);
    f.assertCommitRoot(2, 5, 3, [[1, 3]]);
  });
  test('F007', 'release before remove21 final unavailable', () => {
    const f = fifoFixture({ ids: [1] });
    f.dependOnTarget21();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    f.accept(remove(1, 21), 3, 2);
    f.step(2);
    expectFacts(sub, 2, [
      scopedOutcome(2, 'neutralizeHeld', true, 2),
      scopedOutcome(3, 'remove', true, 2),
    ]);
    assertBatch(sub.batches[0], 2);
    equal(ownerLevel(f), coast());
    equal(f.observeWithoutAdvance(), [unavailable(1, 2)]);
    check(!ownerState(f).construction.parts.some((part) => part.partId === 21), 'remove absent');
    f.assertCommitRoot(2, 5, 3, [[1, 3]]);
  });
  test('F008', 'earlier removal does not rewrite retained active level', () => {
    const f = fifoFixture({ ids: [1] });
    f.dependOnTarget21();
    f.activateDrive();
    const old = ownerState(f).control[0];
    f.accept(remove(1, 21), 2, 2);
    f.step(2);
    const sub = f.listen();
    f.noAdvance(() => {
      check(ownerState(f).control[0] === old, 'removal rewrote slot');
      equal(ownerLevel(f), drive());
      equal(f.observeWithoutAdvance(), [unavailable(1, 2)]);
    });
    equal(f.calls, [
      ['step', 1],
      ['step', 2],
    ]);
    equal(sub.batches, []);
  });
  test('F009', 'Boundary revoke old activation', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.hooks.before = (state) => f.revoke(state);
    f.step();
    equal(ownerState(f).control, [unbound(1, 3), bound(b(), coast())]);
    expectFacts(sub, 1, [scopedOutcome(1, 'setHeldLevel', false)]);
    assertBatch(sub.batches[0], 1);
  });
  test('F010', 'boundary revoke old release', () => {
    const f = fifoFixture();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    f.hooks.before = (state) => f.revoke(state);
    f.step(2);
    equal(ownerState(f).control[0], unbound(1, 3));
    expectFacts(sub, 2, [scopedOutcome(2, 'neutralizeHeld', false, 2)]);
    assertBatch(sub.batches[0], 1);
  });
  test('F011', 'boundary rebind old active/release', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.hooks.before = (state) => f.transitionOwner(state, replacementRequest());
    f.step();
    equal(ownerState(f).control, [bound(replacement(), coast()), bound(b(), coast())]);
    expectFacts(sub, 1, [
      scopedOutcome(1, 'setHeldLevel', false),
      scopedOutcome(2, 'neutralizeHeld', false),
    ]);
    assertBatch(sub.batches[0], 2);
  });
  test('F012', 'other actor continues after revoke', () => {
    const f = fifoFixture(),
      first = f.listen(1),
      second = f.listen(2);
    f.accept(held(), 1);
    f.accept(held(2, brake()), 1);
    f.accept(neutral(), 2);
    f.hooks.before = (state) => f.revoke(state);
    f.step();
    equal(ownerState(f).control, [unbound(1, 3), bound(b(), brake())]);
    expectFacts(first, 1, [
      scopedOutcome(1, 'setHeldLevel', false),
      scopedOutcome(2, 'neutralizeHeld', false),
    ]);
    expectFacts(second, 1, [scopedOutcome(1, 'setHeldLevel')]);
    assertBatch(second.batches[0], 2);
  });
  test('F013', 'stale release cannot affect replacement', () => {
    const f = fifoFixture();
    f.activateDrive();
    f.hooks.before = (state) => f.transitionOwner(state, replacementRequest());
    f.step(2);
    f.hooks.before = undefined;
    const before = f.game.inspect();
    f.deny(neutral(), 'notPermitted');
    f.unchanged(before);
    equal(ownerState(f).control[0], bound(replacement(), coast()));
    equal(pendingRoot(f).pending, []);
  });
  test('F014', 'unrelated owner sentinel preserved', () => {
    const f = fifoFixture(),
      sentinel = f.autonomous,
      other = ownerState(f).control[1];
    f.accept(held(), 1);
    f.hooks.before = (state) => f.revoke(state);
    f.step();
    equal(ownerState(f).control[0], unbound(1, 3));
    check(ownerState(f).control[1] === other, 'unrelated slot replaced');
    assertPreservedSlot(f.initial.control, ownerState(f).control, 2);
    check(f.autonomous === sentinel && frozen(sentinel), 'sentinel changed');
    equal(sentinel, { controllerId: 71, revision: 4, demand: 0.75 });
  });
  test('F015', 'unavailable not neutral', () => {
    const f = fifoFixture();
    f.activateDrive();
    f.hooks.eligibility = () => undefined;
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance(), [unavailable(1, 2), unavailable(2, 2)]);
      equal(pendingRoot(f).pending, []);
      equal(ownerLevel(f), drive());
    });
    equal(f.calls, [['step', 1]]);
  });
  test('F016', 'old sampled proof stale after new accepted entry', () => {
    const f = fifoFixture(),
      old = f.game.inspect(),
      proof = f.observeWithoutAdvance();
    equal(proof[0], neutralSample());
    f.accept(held(), 1);
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance(), proof);
      check(pendingRoot(f) !== old.root && ownerState(f) === old.owner, 'missing revision change');
      equal([old.root.completedTick, old.root.continuationRevision], [0, 0]);
      equal([pendingRoot(f).completedTick, pendingRoot(f).continuationRevision], [0, 1]);
      equal(pendingIdentity(pendingRoot(f)), [[1, 1, 1, 1, 'setHeldLevel']]);
    });
    equal(f.calls, []);
  });
  test('F017', 'Normal saturation with neutral reserve', () => {
    const f = fifoFixture({ ids: [1] });
    f.accept(held(), 1);
    f.accept(held(1, drive(-1)), 2);
    f.accept(remove(), 3);
    f.deny(held(), 'capacity');
    f.accept(neutral(), 4);
    equal(pendingIdentity(pendingRoot(f)), [
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 1, 2, 1, 'setHeldLevel'],
      [3, 1, 3, 1, 'remove'],
      [4, 1, 4, 1, 'neutralizeHeld'],
    ]);
    equal(
      pendingRoot(f).pending.map((entry) => entry.charge),
      [
        { retentionBytes: 768, workUnits: 1 },
        { retentionBytes: 768, workUnits: 1 },
        { retentionBytes: 512, workUnits: 2 },
        { retentionBytes: 512, workUnits: 1 },
      ],
    );
    f.step();
    equal(ownerLevel(f), coast());
    f.assertCommitRoot(1, 5, 4, [[1, 4]]);
  });
  test('F018', 'reserve saturated rejected release', () => {
    const f = fifoFixture({ ids: [1] });
    for (let i = 1; i <= 4; i++) f.accept(neutral(), i);
    const before = f.game.inspect();
    f.deny(neutral(), 'capacity');
    f.unchanged(before);
    equal(pendingRoot(f).lastCommandId, 4);
    equal(pendingRoot(f).continuationRevision, 4);
    equal(pendingRoot(f).pending.length, 4);
    equal(f.calls, []);
  });
  test('F019', 'coast setHeldLevel ordinary budget', () => {
    const f = fifoFixture({ ids: [1] });
    f.accept(held(), 1);
    f.accept(held(1, drive(-1)), 2);
    f.accept(remove(), 3);
    f.deny(held(1, coast()), 'capacity');
    f.accept(neutral(), 4);
    equal(
      pendingRoot(f).pending.map((entry) => entry.command.kind),
      ['setHeldLevel', 'setHeldLevel', 'remove', 'neutralizeHeld'],
    );
    f.step();
    equal(ownerLevel(f), coast());
  });
  test('F020', 'interleaved two actors FIFO', () => {
    const f = fifoFixture();
    f.accept(held(), 1);
    f.accept(held(2, brake()), 1);
    f.accept(neutral(), 2);
    const result = f.prepare();
    equal(result.artifacts.results, [
      outcome(1, 1, 1, 'setHeldLevel'),
      outcome(2, 2, 1, 'setHeldLevel'),
      outcome(3, 1, 2, 'neutralizeHeld'),
    ]);
    equal(result.owner.control, [bound(a(), coast()), bound(b(), brake())]);
    f.step();
    f.assertCommitRoot(1, 4, 3, [
      [1, 2],
      [2, 1],
    ]);
  });
  test('F021', 'pause with accepted active', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    check(f.game.pause(), 'pause failed');
    f.noAdvance(() => equal(f.observeWithoutAdvance()[0], neutralSample()));
    f.assertPaused(0, 1);
    equal(f.calls, []);
    equal(sub.batches, []);
  });
  test('F022', 'pause with accepted release', () => {
    const f = fifoFixture();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    check(f.game.pause(), 'pause failed');
    f.noAdvance(() => equal(f.observeWithoutAdvance()[0], activeSample()));
    f.assertPaused(1, 1);
    equal(f.calls, [['step', 1]]);
    equal(sub.batches, []);
  });
  test('F023', 'paused new admission denied', () => {
    const f = fifoFixture(),
      token = f.token();
    f.accept(held(), 1);
    check(f.game.pause(), 'pause failed');
    let reads = 0;
    const trap = new Proxy(
      {},
      {
        ownKeys() {
          reads++;
          throw new Error('unexpected reflection');
        },
      },
    );
    f.noAdvance(() => {
      reject(f.game.admitCommand(token, trap), 'notPermitted');
      equal(reads, 0);
      equal(f.game.issueContext(1), undefined);
    });
    f.assertPaused(0, 1);
    equal(f.calls, []);
  });
  test('F024', 'no hidden resume or step', () => {
    const f = fifoFixture();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    check(f.game.pause(), 'pause failed');
    const before = f.game.inspect();
    f.trace.length = 0;
    reject(f.attemptStep(), 'notPermitted');
    f.unchanged(before);
    equal(f.trace, []);
    f.noAdvance(() => equal(f.observeWithoutAdvance()[0], activeSample()));
    f.assertPaused(1, 1);
    equal(f.calls, [['step', 1], ['attemptStep']]);
    equal(sub.batches, []);
  });
  test('F025', 'Pure prepare not committed proof', () => {
    const f = fifoFixture();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    const before = f.game.inspect(),
      prepared = f.prepare();
    equal(prepared.owner.control[0], bound(a(), coast()));
    equal(prepared.root.completedTick, 2);
    equal(prepared.root.pending, []);
    equal(prepared.artifacts.results, [outcome(2, 1, 2, 'neutralizeHeld', true, 2)]);
    f.unchanged(before);
    equal(ownerLevel(f), drive());
    equal(pendingRoot(f).completedTick, 1);
    equal(sub.batches, []);
    equal(f.calls, [['step', 1], ['prepare']]);
  });
  test('F026', 'actual permitted commit retires once', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    const old = pendingRoot(f);
    f.step(1);
    f.assertCommitRoot(1, 2, 1, [
      [1, 1],
      [2, 0],
    ]);
    equal(old.pending.length, 1);
    equal(sub.batches.length, 1);
    f.step(2);
    f.assertCommitRoot(2, 3, 1, [
      [1, 1],
      [2, 0],
    ]);
    equal(sub.batches.length, 1);
    equal(ownerLevel(f), drive());
    equal(
      f.trace.filter((entry) => entry[0] === 'resultScope'),
      [['resultScope', 1, 'setHeldLevel']],
    );
  });
  test('F027', 'scoped terminal result exact order', () => {
    const f = fifoFixture(),
      first = f.listen(1),
      second = f.listen(2);
    f.accept(held(), 1);
    f.accept(held(2, brake()), 1);
    f.accept(neutral(), 2);
    f.step();
    expectFacts(first, 1, [scopedOutcome(1, 'setHeldLevel'), scopedOutcome(2, 'neutralizeHeld')]);
    expectFacts(second, 1, [scopedOutcome(1, 'setHeldLevel')]);
    assertBatch(first.batches[0], 4);
    assertBatch(second.batches[0], 2);
    equal(
      first.batches[0].items.map((item) => item.fact.kind),
      ['applied', 'heldLevelChanged', 'applied', 'heldLevelChanged'],
    );
    equal(first.batches[0].items[1].fact.level, drive());
    equal(first.batches[0].items[3].fact.level, coast());
  });
  test('F028', 'precommit owner throw no terminal', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.hooks.after = () => {
      throw new Error('fixture precommit fault');
    };
    const before = f.game.inspect();
    equal(f.attemptStep(), { kind: 'faulted' });
    f.unchanged(before);
    equal(f.game.getStatus(), 'faulted');
    equal(sub.batches, []);
    equal(f.attemptStep(), { kind: 'faulted' });
    f.unchanged(before);
    equal(pendingRoot(f).completedTick, 0);
  });
  test('F029', 'malformed owner transition faults', () => {
    const f = fifoFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.hooks.after = (state) => freeze({ ...state, control: [unbound(1, 0), bound(b(), coast())] });
    const before = f.game.inspect();
    equal(f.attemptStep(), { kind: 'faulted' });
    f.unchanged(before);
    equal(f.game.getStatus(), 'faulted');
    equal(sub.batches, []);
  });
  test('F030', 'postcommit observer throw retains completion', () => {
    const f = fifoFixture(),
      observed = [];
    f.listen(1, () => {
      observed.push(f.game.inspect());
      throw new Error('fixture observer failure');
    });
    const second = f.listen(1);
    f.accept(held(), 1);
    const old = pendingRoot(f);
    f.step();
    f.assertCommitRoot(1, 2, 1, [
      [1, 1],
      [2, 0],
    ]);
    equal(observed.length, 1);
    check(
      observed[0].root === pendingRoot(f) && observed[0].root !== old,
      'observer saw uncommitted root',
    );
    equal(f.game.inspect().delivery, { attempted: 2, delivered: 1, failed: 1, skipped: 0 });
    equal(f.game.getStatus(), 'ready');
    equal(second.batches.length, 1);
    equal(f.calls, [['step', 1]]);
    equal(ownerLevel(f), drive());
  });
  test('F031', 'observer reentrant mutation denied', () => {
    const f = fifoFixture(),
      token = f.token();
    let seen;
    f.listen(1, () => {
      seen = [
        f.game.admitCommand(token, neutral()),
        f.game.step(),
        f.game.pause(),
        f.game.resume(),
        f.game.dispose(),
        f.game.advanceView(),
      ];
    });
    f.accept(held(), 1);
    f.step();
    equal(seen, [
      { kind: 'rejected', reason: 'notPermitted' },
      { kind: 'rejected', reason: 'notPermitted' },
      false,
      false,
      false,
      false,
    ]);
    f.assertCommitRoot(1, 2, 1, [
      [1, 1],
      [2, 0],
    ]);
    equal(ownerLevel(f), drive());
    equal(f.game.getStatus(), 'ready');
  });
  test('F032', 'immutable roots and independent instances', () => {
    const first = fifoFixture(),
      second = fifoFixture(),
      input = held();
    first.accept(input, 1);
    const old = first.game.inspect();
    input.payload.level.throttle = -1;
    first.step();
    equal(ownerLevel(first), drive());
    equal(old.root.pending[0].command, held());
    check(frozen(old.root) && frozen(old.owner) && frozen(pendingRoot(first)), 'mutable root');
    equal(pendingRoot(second), initialRoot());
    equal(ownerState(second).control, [bound(a(), coast()), bound(b(), coast())]);
    check(
      first.initial !== second.initial && first.autonomous !== second.autonomous,
      'shared fixture lifetime',
    );
    equal(second.calls, []);
  });

  check(cases.length === 32 && new Set(cases.map((item) => item.id)).size === 32, 'case register');
  return { cases, failures };
}
