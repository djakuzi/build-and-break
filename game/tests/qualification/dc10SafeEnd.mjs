// DC10.6F — frozen E001–E024 independent Game oracle register.
// Actual private Game coordinator, not live Match or native physics.
import {
  check,
  equal,
  frozen,
  reject,
  safeEndFixture,
  pendingIdentity,
  pendingRoot,
  ownerState,
  ownerLevel,
  a,
  b,
  replacement,
  replacementRequest,
  bound,
  sampled,
  unavailable,
  coast,
  drive,
  brake,
  held,
  neutral,
  remove,
  scopedOutcome,
  neutralSample,
  activeSample,
  assertPreservedSlot,
  initialRoot,
} from './dc10SafeEndFixture.mjs';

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

  test('E001', 'Stop neutral empty no advance', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.stop(0, 0);
    f.noAdvance(() =>
      equal(f.observeWithoutAdvance(), [neutralSample(), sampled(b(), coast(), true)]),
    );
    equal(pendingRoot(f), initialRoot());
    equal(f.calls, []);
    equal(sub.batches, []);
  });
  test('E002', 'Stop neutral pending activation preserved', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    const before = f.stop(0, 1);
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance()[0], neutralSample());
      equal(pendingIdentity(pendingRoot(f)), [[1, 1, 1, 1, 'setHeldLevel']]);
      check(pendingRoot(f).pending[0] === before.root.pending[0], 'accepted identity changed');
    });
    equal(f.calls, []);
    equal(sub.batches, []);
  });
  test('E003', 'Stop active pending release preserved', () => {
    const f = safeEndFixture();
    f.activateDrive();
    const sub = f.listen();
    f.accept(neutral(), 2, 2);
    f.stop(1, 1);
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance()[0], activeSample());
      equal(pendingIdentity(pendingRoot(f)), [[2, 1, 2, 2, 'neutralizeHeld']]);
    });
    equal(ownerLevel(f), drive());
    equal(f.calls, [['step', 1]]);
    equal(sub.batches, []);
  });
  test('E004', 'Stop two actor FIFO order preserved', () => {
    const f = safeEndFixture(),
      first = f.listen(1),
      second = f.listen(2);
    f.accept(held(), 1);
    f.accept(held(2, brake()), 1);
    f.accept(neutral(), 2);
    f.stop(0, 3);
    f.noAdvance(() =>
      equal(pendingIdentity(pendingRoot(f)), [
        [1, 1, 1, 1, 'setHeldLevel'],
        [2, 2, 1, 1, 'setHeldLevel'],
        [3, 1, 2, 1, 'neutralizeHeld'],
      ]),
    );
    equal(ownerState(f).control, [bound(a(), coast()), bound(b(), coast())]);
    equal(first.batches, []);
    equal(second.batches, []);
    equal(f.calls, []);
  });
  test('E005', 'Paused submit denied without mutation', () => {
    const f = safeEndFixture(),
      token = f.token();
    f.accept(held(), 1);
    f.stop(0, 1);
    f.noAdvance(() => {
      reject(f.game.admitCommand(token, neutral()), 'notPermitted');
      equal(f.game.issueContext(1), undefined);
      equal(pendingRoot(f).lastCommandId, 1);
      equal(pendingRoot(f).continuationRevision, 1);
    });
  });
  test('E006', 'Paused step denied without commit', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.stop(0, 1);
    const before = f.game.inspect(),
      traceLength = f.trace.length;
    reject(f.attemptStep(), 'notPermitted');
    f.unchanged(before);
    equal(f.trace.length, traceLength);
    equal(f.calls, [['attemptStep']]);
    equal(sub.batches, []);
    f.assertPaused(0, 1);
  });
  test('E007', 'Earlier remove before release remains pending', () => {
    const f = safeEndFixture({ ids: [1] });
    f.dependOnTarget21();
    f.activateDrive();
    const sub = f.listen();
    f.accept(remove(1, 21), 2, 2);
    f.accept(neutral(), 3, 2);
    f.stop(1, 2);
    f.noAdvance(() => {
      equal(pendingIdentity(pendingRoot(f)), [
        [2, 1, 2, 2, 'remove'],
        [3, 1, 3, 2, 'neutralizeHeld'],
      ]);
      check(
        ownerState(f).construction.parts.some((p) => p.partId === 21),
        'speculative remove',
      );
      equal(ownerLevel(f), drive());
    });
    equal(sub.batches, []);
    equal(f.calls, [['step', 1]]);
  });
  test('E008', 'Unavailable sample not neutral', () => {
    const f = safeEndFixture();
    f.activateDrive();
    f.stop(1, 0);
    f.hooks.eligibility = () => undefined;
    f.noAdvance(() => {
      equal(f.observeWithoutAdvance(), [unavailable(1, 2), unavailable(2, 2)]);
      equal(ownerLevel(f), drive());
    });
    equal(f.calls, [['step', 1]]);
  });
  test('E009', 'Repeated nonadvancing read stable', () => {
    const f = safeEndFixture();
    f.accept(held(), 1);
    f.stop(0, 1);
    f.trace.length = 0;
    f.noAdvance(() => {
      for (let i = 0; i < 3; i++) equal(f.observeWithoutAdvance()[0], neutralSample());
    });
    equal(f.trace, [
      ['eligibility', 1, 21, 'driveA'],
      ['eligibility', 2, 21, 'driveB'],
      ['eligibility', 1, 21, 'driveA'],
      ['eligibility', 2, 21, 'driveB'],
      ['eligibility', 1, 21, 'driveA'],
      ['eligibility', 2, 21, 'driveB'],
    ]);
    equal(pendingRoot(f).continuationRevision, 1);
    equal(f.calls, []);
  });
  test('E010', 'Retired binding does not prove replacement neutral', () => {
    const f = safeEndFixture();
    f.activateDrive();
    const old = f.observeWithoutAdvance()[0];
    f.hooks.before = (state) => f.transitionOwner(state, replacementRequest());
    f.step(2);
    f.hooks.before = undefined;
    f.stop(2, 0);
    f.noAdvance(() => {
      equal(old, activeSample());
      equal(ownerState(f).control[0], bound(replacement(), coast()));
      equal(f.observeWithoutAdvance()[0], sampled(replacement(), coast(), true));
      check(
        old.bindingRevision !== replacement().bindingRevision,
        'old binding treated as current',
      );
    });
    equal(f.calls, [
      ['step', 1],
      ['step', 2],
    ]);
  });
  test('E011', 'Unrelated operator remains unchanged', () => {
    const f = safeEndFixture();
    f.accept(held(2, brake()), 1);
    f.step();
    const previous = ownerState(f).control;
    f.accept(held(), 1, 2);
    f.stop(1, 1);
    f.noAdvance(() => {
      assertPreservedSlot(previous, ownerState(f).control, 2);
      equal(ownerLevel(f, 2), brake());
      equal(ownerLevel(f), coast());
    });
  });
  test('E012', 'Autonomous fixture sentinel unchanged', () => {
    const f = safeEndFixture(),
      sentinel = f.autonomous;
    f.accept(held(), 1);
    f.stop(0, 1);
    f.noAdvance(() => {
      equal(sentinel, { controllerId: 71, revision: 4, demand: 0.75 });
      check(f.autonomous === sentinel && frozen(sentinel), 'fixture sentinel mutated');
    });
    // Sentinel is test-owned, not a simulated autonomous actuator.
    f.dispose();
    check(f.autonomous === sentinel && frozen(sentinel), 'fixture sentinel disposed by Game');
  });
  test('E013', 'Allowed prior commit preserves actual receipt', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.step();
    f.stop(1, 0);
    const fact = f.capture([sub]);
    equal(fact.completedTick, 1);
    equal(fact.continuationRevision, 2);
    equal(fact.accepted, []);
    equal(fact.scopedResults, [[{ completedTick: 1, facts: [scopedOutcome(1, 'setHeldLevel')] }]]);
    f.dispose();
    equal(fact.completedTick, 1);
    equal(sub.batches.length, 1);
  });
  test('E014', 'Postcommit observer failure retains tick', () => {
    const f = safeEndFixture(),
      observed = [];
    f.listen(1, () => {
      observed.push(f.game.inspect().root.completedTick);
      throw new Error('injected observer fault');
    });
    const good = f.listen();
    f.accept(held(), 1);
    f.step();
    f.stop(1, 0);
    const fact = f.capture([good]);
    equal(observed, [1]);
    equal(fact.delivery, { attempted: 2, delivered: 1, failed: 1, skipped: 0 });
    equal(fact.completedTick, 1);
    equal(fact.scopedResults, [[{ completedTick: 1, facts: [scopedOutcome(1, 'setHeldLevel')] }]]);
    f.dispose();
    equal(observed, [1]);
  });
  test('E015', 'Precommit failure no invented result', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.hooks.after = () => {
      throw new Error('injected precommit fault');
    };
    const before = f.game.inspect();
    equal(f.attemptStep(), { kind: 'faulted' });
    f.unchanged(before);
    const fact = f.capture([sub]);
    equal(fact.status, 'faulted');
    equal(fact.completedTick, 0);
    equal(fact.accepted, [[1, 1, 1, 1, 'setHeldLevel']]);
    equal(fact.scopedResults, [[]]);
    f.dispose();
  });
  test('E016', 'Reentrant stop cannot execute nested batch', () => {
    const f = safeEndFixture();
    const seen = [];
    f.hooks.before = (state) => {
      seen.push(f.game.pause(), f.game.step(), f.game.dispose());
      return state;
    };
    f.accept(held(), 1);
    f.step();
    equal(seen, [false, { kind: 'rejected', reason: 'notPermitted' }, false]);
    equal(
      f.trace.filter((item) => item[0] === 'before'),
      [['before', 1]],
    );
    f.stop(1, 0);
    equal(f.calls, [['step', 1]]);
    f.dispose();
  });
  test('E017', 'End captures accepted FIFO before dispose', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.stop(0, 2);
    const fact = f.capture([sub]);
    equal(fact.accepted, [
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 1, 2, 1, 'neutralizeHeld'],
    ]);
    equal(fact.scopedResults, [[]]);
    f.dispose();
    equal(fact.accepted.length, 2);
    equal(fact.completedTick, 0);
    equal(sub.batches, []);
    equal(f.calls, []);
  });
  test('E018', 'End captures uncertain terminal evidence', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.hooks.before = () => {
      throw new Error('owner integrity unavailable');
    };
    equal(f.attemptStep(), { kind: 'faulted' });
    const fact = f.capture([sub]);
    equal(fact.status, 'faulted');
    equal(fact.accepted, [[1, 1, 1, 1, 'setHeldLevel']]);
    // No emitted outcome is not a terminal rejection or verified domain result.
    equal(fact.scopedResults, [[]]);
    equal(fact.delivery, null);
    f.dispose();
    equal(fact.completedTick, 0);
    equal(sub.batches, []);
  });
  test('E019', 'Disposal retires context without step', () => {
    const f = safeEndFixture(),
      token = f.token(),
      sub = f.listen();
    f.accept(held(), 1);
    f.stop(0, 1);
    f.dispose();
    f.assertDeniedAfterDispose(token, neutral());
    equal(sub.batches, []);
    equal(f.calls, []);
    equal(f.lifecycleCalls, ['pause', 'dispose']);
  });
  test('E020', 'Disposed submit denied', () => {
    const f = safeEndFixture(),
      token = f.token();
    f.dispose();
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
    reject(f.game.admitCommand(token, trap), 'notPermitted');
    equal(reads, 0);
    equal(f.game.inspect().root, undefined);
  });
  test('E021', 'Disposed step denied', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.dispose();
    const traceLength = f.trace.length;
    reject(f.attemptStep(), 'notPermitted');
    equal(f.trace.length, traceLength);
    equal(f.game.inspect().root, undefined);
    equal(sub.batches, []);
  });
  test('E022', 'Duplicate disposal no second effect', () => {
    const f = safeEndFixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.dispose();
    const traceLength = f.trace.length,
      after = f.game.inspect();
    equal(f.game.dispose(), false);
    equal(f.game.inspect(), after);
    equal(f.trace.length, traceLength);
    equal(sub.batches, []);
    equal(f.calls, []);
  });
  test('E023', 'Independent Game instance unaffected', () => {
    const first = safeEndFixture(),
      second = safeEndFixture(),
      sub = second.listen();
    first.accept(held(), 1);
    second.accept(held(2, brake()), 1);
    const before = second.game.inspect();
    first.stop(0, 1);
    first.dispose();
    second.unchanged(before);
    equal(second.game.getStatus(), 'ready');
    second.step();
    equal(ownerLevel(second, 2), brake());
    equal(pendingRoot(second).completedTick, 1);
    equal(sub.batches, []);
    equal(first.game.inspect().root, undefined);
  });
  test('E024', 'Immutable retained evidence survives disposal', () => {
    const f = safeEndFixture(),
      sub = f.listen(),
      command = held();
    f.accept(command, 1);
    f.stop(0, 1);
    const fact = f.capture([sub]);
    command.payload.level.throttle = -1;
    f.dispose();
    check(frozen(fact) && frozen(fact.accepted), 'retained evidence mutable');
    equal(fact.accepted, [[1, 1, 1, 1, 'setHeldLevel']]);
    equal(fact.participants, [
      { participantId: 1, lastCorrelationId: 1 },
      { participantId: 2, lastCorrelationId: 0 },
    ]);
    equal(fact.scopedResults, [[]]);
    equal(fact.completedTick, 0);
    equal(fact.continuationRevision, 1);
  });

  check(cases.length === 24 && new Set(cases.map((item) => item.id)).size === 24, 'case register');
  return { cases, failures };
}
