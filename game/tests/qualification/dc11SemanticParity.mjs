// DC11.5B — frozen G001–G032, actual public and private Game lanes.
// Neither lane is a live Solo coordinator or shared network integration.
import {
  check,
  equal,
  frozen,
  reject,
  headlessConfig,
  directHarness,
  assertPublicShape,
  assertPublicState,
  assertPublicHistory,
  semanticFixture,
  runSemanticSchedule,
  pendingRoot,
  ownerState,
  ownerLevel,
  held,
  neutral,
  remove,
  coast,
  drive,
  scopedOutcome,
} from './dc11SemanticParityFixture.mjs';

export async function run() {
  const cases = [];
  const failures = [];
  async function test(id, name, action) {
    const cleanups = [];
    function direct() {
      const h = directHarness();
      cleanups.push(h.cleanup);
      return h;
    }
    function semantic(options) {
      const f = semanticFixture(options);
      cleanups.push(f.dispose);
      return f;
    }
    const errors = [];
    try {
      await action(direct, semantic);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    } finally {
      for (const cleanup of cleanups.reverse()) {
        try {
          cleanup();
        } catch (error) {
          errors.push('cleanup: ' + (error instanceof Error ? error.message : String(error)));
        }
      }
    }
    cases.push({ id, name, pass: errors.length === 0 });
    if (errors.length) failures.push({ id, message: errors.join('; ') });
  }

  await test('G001', 'Direct public Solo harness no transport', async (direct) => {
    const h = direct();
    const game = await h.make();
    assertPublicState(game, 0);
    equal(game.step(), { status: 'completed', completedTick: 1 });
    game.dispose();
    equal(game.getStatus(), 'disposed');
    equal(h.calls, ['game']);
  });
  await test('G002', 'Transport trap positive control', async (direct) => {
    const h = direct();
    await h.assertTrap('transport-control', ['transport']);
    const game = await h.make();
    assertPublicState(game, 0);
    equal(h.calls, ['transport', 'game']);
  });
  await test('G003', 'Codec trap positive control', async (direct) => {
    const h = direct();
    await h.assertTrap('codec-control', ['codec']);
    const game = await h.make();
    assertPublicState(game, 0);
    equal(h.calls, ['codec', 'game']);
  });
  await test('G004', 'Public headless capability exact shape', async (direct) => {
    const game = await direct().make();
    assertPublicShape(game);
    equal(Object.getOwnPropertySymbols(game), []);
    for (const key of Reflect.ownKeys(game)) {
      const descriptor = Object.getOwnPropertyDescriptor(game, key);
      check(Object.hasOwn(descriptor, 'value') && descriptor.enumerable, 'unexpected API field');
      equal(descriptor.writable, false);
      equal(descriptor.configurable, false);
    }
  });
  await test('G005', 'Direct initial tick zero', async (direct) => {
    const game = await direct().make(headlessConfig([7], 30));
    equal(game.getStatus(), 'ready');
    assertPublicState(game, 0, [7], 30);
    assertPublicHistory(game, [0], [7], 30);
  });
  await test('G006', 'Direct step advances exactly once', async (direct) => {
    const game = await direct().make(headlessConfig([1], 120));
    for (let tick = 1; tick <= 4; tick++) {
      const previous = game.getState();
      equal(game.step(), { status: 'completed', completedTick: tick });
      assertPublicState(game, tick, [1], 120);
      equal(previous.completedTick, tick - 1);
      check(previous !== game.getState(), 'state mutated in place');
    }
    assertPublicHistory(game, [2, 3, 4], [1], 120);
  });
  await test('G007', 'Direct pause denies step', async (direct) => {
    const game = await direct().make();
    const state = game.getState();
    equal(game.pause(), true);
    equal(game.pause(), false);
    equal(game.getStatus(), 'paused');
    equal(game.step(), { status: 'rejected', reason: 'paused' });
    check(game.getState() === state, 'pause changed state');
    assertPublicHistory(game, [0]);
  });
  await test('G008', 'Direct explicit resume', async (direct) => {
    const game = await direct().make();
    equal(game.resume(), false);
    equal(game.pause(), true);
    equal(game.resume(), true);
    equal(game.getStatus(), 'ready');
    assertPublicState(game, 0);
    equal(game.step(), { status: 'completed', completedTick: 1 });
    equal(game.resume(), false);
    assertPublicState(game, 1);
    assertPublicHistory(game, [0, 1]);
  });
  await test('G009', 'Public independent instance isolation', async (direct) => {
    const h = direct();
    const first = await h.make(headlessConfig([1], 30));
    const second = await h.make(headlessConfig([2], 60));
    check(first !== second && first.getState() !== second.getState(), 'shared instance');
    equal(first.step(), { status: 'completed', completedTick: 1 });
    equal(first.step(), { status: 'completed', completedTick: 2 });
    assertPublicState(first, 2, [1], 30);
    assertPublicState(second, 0, [2], 60);
    assertPublicHistory(first, [0, 1, 2], [1], 30);
    assertPublicHistory(second, [0], [2], 60);
    equal(h.calls, ['game', 'game']);
  });
  await test('G010', 'Public disposal terminal and isolated', async (direct) => {
    const h = direct();
    const first = await h.make();
    const second = await h.make();
    const before = second.getState();
    first.dispose();
    first.dispose();
    equal(first.getStatus(), 'disposed');
    equal(first.getState(), undefined);
    equal(first.getHistoryInfo(), undefined);
    equal(first.step(), { status: 'rejected', reason: 'disposed' });
    equal(first.pause(), false);
    equal(first.resume(), false);
    check(second.getState() === before, 'other public root changed');
    equal(second.step(), { status: 'completed', completedTick: 1 });
    assertPublicState(second, 1);
  });
  await test('G011', 'Public invalid config no capability', async (direct) => {
    const h = direct();
    for (const config of [headlessConfig([]), headlessConfig([1, 1]), headlessConfig([1], 0)]) {
      equal(await h.start('direct', config), { status: 'rejected', reason: 'invalidConfig' });
    }
    equal(h.calls, ['game', 'game', 'game']);
  });
  await test('G012', 'Public copied history and logical time', async (direct) => {
    const ids = [1, 2];
    const config = headlessConfig(ids, 30);
    const game = await direct().make(config);
    const old = game.getHistoryInfo();
    ids[0] = 99;
    config.history.maxSnapshots = 1;
    for (let tick = 1; tick <= 4; tick++)
      equal(game.step(), { status: 'completed', completedTick: tick });
    assertPublicState(game, 4, [1, 2], 30);
    assertPublicHistory(game, [2, 3, 4], [1, 2], 30);
    equal(
      old.entries.map((entry) => entry.completedTick),
      [0],
    );
    equal(old.entries[0].participantIds, [1, 2]);
    check(frozen(old), 'old history mutable');
  });

  await test('G013', 'Private identical semantic schedule parity', (_direct, semantic) => {
    const first = semantic();
    const second = semantic();
    const a = runSemanticSchedule(first);
    const b = runSemanticSchedule(second);
    equal(a, b, 'independent identical semantic traces');
    check(a.root !== b.root && a.owner !== b.owner, 'shared private state');
  });
  await test('G014', 'Private independent context identity', (_direct, semantic) => {
    const first = semantic();
    const second = semantic();
    const token = first.token(1);
    check(token !== undefined && token === first.token(1), 'current context unstable');
    check(token !== first.token(2) && token !== second.token(1), 'context identity shared');
    check(Object.isFrozen(token), 'mutable context');
    equal(Reflect.ownKeys(token), []);
    equal(first.game.issueContext(99), undefined);
  });
  await test('G015', 'Private foreign context denied', (_direct, semantic) => {
    const first = semantic();
    const second = semantic();
    const before = second.game.inspect();
    const traceLength = second.trace.length;
    second.deniedWith(first.token(1), held(), 'notPermitted');
    equal(second.trace.length, traceLength);
    second.unchanged(before);
    second.accept(held(), 1);
    second.assertPending([[1, 1, 1, 1, 'setHeldLevel']]);
    first.assertPending([]);
  });
  await test('G016', 'Private retired context denied', (_direct, semantic) => {
    const f = semantic();
    const old = f.token();
    f.accept(held(), 1);
    f.step();
    f.deniedWith(old, neutral(), 'notPermitted');
    check(f.token() !== old, 'context reused after commit');
    f.accept(neutral(), 2, 2);
    f.assertPending([[2, 1, 2, 2, 'neutralizeHeld']]);
  });
  await test('G017', 'Private participant mismatch denied', (_direct, semantic) => {
    const f = semantic();
    const traceLength = f.trace.length;
    f.deniedWith(f.token(1), held(2), 'notPermitted');
    equal(f.trace.length, traceLength);
    f.assertPending([]);
    f.accept(held(2), 1);
    f.assertPending([[1, 2, 1, 1, 'setHeldLevel']]);
  });
  await test('G018', 'Private source field denied', (_direct, semantic) => {
    const f = semantic();
    for (const [key, value] of [
      ['source', 'host'],
      ['peerId', 'peer'],
      ['device', 'keyboard'],
      ['receiptAt', 1000],
      ['leaseRef', 'fixture-lease'],
    ]) {
      f.deniedWith(f.token(), { ...held(), [key]: value }, 'invalidShape');
    }
    f.assertPending([]);
    equal(f.trace, []);
  });
  await test('G019', 'Private nested transport field denied', (_direct, semantic) => {
    const f = semantic();
    const command = held();
    f.deniedWith(
      f.token(),
      { ...command, payload: { ...command.payload, leaseRef: 'fixture' } },
      'invalidShape',
    );
    f.deniedWith(
      f.token(),
      {
        ...command,
        payload: { ...command.payload, level: { ...command.payload.level, peerId: 'fixture' } },
      },
      'invalidShape',
    );
    f.assertPending([]);
    equal(f.trace, []);
  });
  await test('G020', 'Private semantic binding revision exact', (_direct, semantic) => {
    const f = semantic();
    const command = held();
    for (const revision of [1, 3])
      f.deniedWith(
        f.token(),
        { ...command, payload: { ...command.payload, expectedBindingRevision: revision } },
        'notPermitted',
      );
    f.accept(command, 1);
    equal(pendingRoot(f).pending[0].command.payload, {
      targetId: 21,
      interfaceKey: 'driveA',
      expectedInterfaceRevision: 2,
      expectedBindingRevision: 2,
      level: { kind: 'drive', mode: 'drive', throttle: 1, steer: 0 },
    });
  });
  await test('G021', 'Private accepted FIFO order equal', (_direct, semantic) => {
    const f = semantic();
    f.accept(held(2), 1);
    f.accept(held(1), 1);
    f.accept(neutral(2), 2);
    f.assertPending([
      [1, 2, 1, 1, 'setHeldLevel'],
      [2, 1, 1, 1, 'setHeldLevel'],
      [3, 2, 2, 1, 'neutralizeHeld'],
    ]);
    const result = f.prepare();
    equal(
      result.artifacts.results.map((item) => [
        item.commandId,
        item.participantId,
        item.correlationId,
      ]),
      [
        [1, 2, 1],
        [2, 1, 1],
        [3, 2, 2],
      ],
    );
    f.step();
    equal(ownerLevel(f, 1), drive());
    equal(ownerLevel(f, 2), coast());
  });
  await test('G022', 'Private per actor correlation independent', (_direct, semantic) => {
    const f = semantic();
    f.accept(held(1), 1);
    f.accept(neutral(1), 2);
    f.accept(held(2), 1);
    f.assertPending([
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 1, 2, 1, 'neutralizeHeld'],
      [3, 2, 1, 1, 'setHeldLevel'],
    ]);
    f.step();
    f.accept(neutral(2), 2, 2);
    f.assertPending([[4, 2, 2, 2, 'neutralizeHeld']]);
  });
  await test('G023', 'Private held then release order', (_direct, semantic) => {
    const f = semantic();
    const sub = f.listen();
    f.accept(held(), 1);
    f.accept(neutral(), 2);
    f.step();
    equal(ownerLevel(f), coast());
    f.assertScoped(sub, [
      {
        completedTick: 1,
        facts: [scopedOutcome(1, 'setHeldLevel'), scopedOutcome(2, 'neutralizeHeld')],
      },
    ]);
    equal(
      sub.batches[0].items
        .filter((item) => item.fact.kind === 'heldLevelChanged')
        .map((item) => item.fact.level),
      [
        { kind: 'drive', mode: 'drive', throttle: 1, steer: 0 },
        { kind: 'drive', mode: 'coast' },
      ],
    );
  });
  await test('G024', 'Private remove before held revalidation', (_direct, semantic) => {
    const f = semantic({ ids: [1] });
    f.dependOnTarget21();
    const sub = f.listen();
    f.accept(remove(1, 21), 1);
    f.accept(held(), 2);
    f.step();
    f.assertScoped(sub, [
      {
        completedTick: 1,
        facts: [scopedOutcome(1, 'remove'), scopedOutcome(2, 'setHeldLevel', false)],
      },
    ]);
    check(!ownerState(f).construction.parts.some((part) => part.partId === 21), 'remove missing');
    equal(ownerLevel(f), coast());
  });
  await test('G025', 'Private scoped result ownership', (_direct, semantic) => {
    const f = semantic();
    const one = f.listen(1);
    const two = f.listen(2);
    f.accept(held(2), 1);
    f.step();
    f.assertScoped(one, []);
    f.assertScoped(two, [{ completedTick: 1, facts: [scopedOutcome(1, 'setHeldLevel')] }]);
    equal(f.game.inspect().delivery, { attempted: 1, delivered: 1, failed: 0, skipped: 1 });
  });
  await test('G026', 'Private immutable accepted evidence', (_direct, semantic) => {
    const f = semantic();
    const command = held();
    f.accept(command, 1);
    const entry = pendingRoot(f).pending[0];
    command.payload.level.throttle = -1;
    command.payload.targetId = 99;
    check(frozen(entry), 'accepted evidence mutable');
    equal(entry.command, {
      kind: 'setHeldLevel',
      participantId: 1,
      payload: {
        targetId: 21,
        interfaceKey: 'driveA',
        expectedInterfaceRevision: 2,
        expectedBindingRevision: 2,
        level: { kind: 'drive', mode: 'drive', throttle: 1, steer: 0 },
      },
    });
    f.step();
    equal(ownerLevel(f), drive());
    equal(entry.command.payload.level.throttle, 1);
  });
  await test('G027', 'Private expected rejection unchanged', (_direct, semantic) => {
    const f = semantic({ ids: [1] });
    f.accept(held(), 1);
    f.accept(held(1, drive(-1)), 2);
    f.accept(remove(), 3);
    const before = f.game.inspect();
    f.deny(held(), 'capacity');
    f.unchanged(before);
    f.accept(neutral(), 4);
    f.assertPending([
      [1, 1, 1, 1, 'setHeldLevel'],
      [2, 1, 2, 1, 'setHeldLevel'],
      [3, 1, 3, 1, 'remove'],
      [4, 1, 4, 1, 'neutralizeHeld'],
    ]);
  });
  await test('G028', 'Private precommit fault no result', (_direct, semantic) => {
    const f = semantic();
    const sub = f.listen();
    f.accept(held(), 1);
    const before = f.game.inspect();
    f.hooks.after = () => {
      throw new Error('injected precommit fault');
    };
    equal(f.attemptStep(), { kind: 'faulted' });
    f.unchanged(before);
    equal(f.game.getStatus(), 'faulted');
    equal(pendingRoot(f).completedTick, 0);
    f.assertPending([[1, 1, 1, 1, 'setHeldLevel']]);
    f.assertScoped(sub, []);
    equal(f.attemptStep(), { kind: 'faulted' });
  });
  await test('G029', 'Private postcommit fault retains result', (_direct, semantic) => {
    const f = semantic();
    const observed = [];
    f.listen(1, () => {
      observed.push(pendingRoot(f).completedTick);
      throw new Error('injected delivery fault');
    });
    const good = f.listen(1);
    f.accept(held(), 1);
    f.step();
    equal(observed, [1]);
    f.assertScoped(good, [{ completedTick: 1, facts: [scopedOutcome(1, 'setHeldLevel')] }]);
    equal(f.game.inspect().delivery, { attempted: 2, delivered: 1, failed: 1, skipped: 0 });
    f.assertCommitRoot(1, 2, 1, [
      [1, 1],
      [2, 0],
    ]);
    equal(ownerLevel(f), drive());
  });
  await test('G030', 'Private reentrant execution denied', (_direct, semantic) => {
    const f = semantic();
    const token = f.token();
    const nested = [];
    f.hooks.before = (state) => {
      nested.push(f.game.step(), f.game.admitCommand(token, neutral()), f.game.dispose());
      return state;
    };
    f.accept(held(), 1);
    f.step();
    equal(nested, [
      { kind: 'rejected', reason: 'notPermitted' },
      { kind: 'rejected', reason: 'notPermitted' },
      false,
    ]);
    equal(
      f.trace.filter((item) => item[0] === 'before'),
      [['before', 1]],
    );
    f.assertCommitRoot(1, 2, 1, [
      [1, 1],
      [2, 0],
    ]);
  });
  await test('G031', 'Private paused custody preserved', (_direct, semantic) => {
    const f = semantic();
    const token = f.token();
    f.accept(held(), 1);
    const before = f.game.inspect();
    equal(f.game.pause(), true);
    reject(f.game.step(), 'notPermitted');
    f.deniedWith(token, neutral(), 'notPermitted');
    f.unchanged(before);
    f.assertPaused(0, 1);
    equal(f.game.resume(), true);
    f.step();
    equal(ownerLevel(f), drive());
  });
  await test('G032', 'Private disposal isolates other instance', (_direct, semantic) => {
    const first = semantic();
    const second = semantic();
    const oldToken = first.token();
    first.accept(held(), 1);
    second.accept(held(2), 1);
    const before = second.game.inspect();
    first.dispose();
    reject(first.game.admitCommand(oldToken, neutral()), 'notPermitted');
    reject(first.game.step(), 'notPermitted');
    second.unchanged(before);
    second.step();
    equal(ownerLevel(second, 2), drive());
    equal(ownerLevel(second, 1), coast());
    equal(first.game.inspect().root, undefined);
  });

  check(cases.length === 32 && new Set(cases.map((item) => item.id)).size === 32, 'case register');
  return { cases, failures };
}
