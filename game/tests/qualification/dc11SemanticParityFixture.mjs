// DC11.5A — qualification-only public lifecycle and private semantic lanes.
// Never a production Solo coordinator, Match adapter or physical simulation.
import { createGame } from '../../src/index.ts';
import { create, reconfigure } from './dc04ResultEventFixture.mjs';
import {
  check,
  equal,
  freeze,
  frozen,
  reject,
  fifoFixture,
  pendingIdentity,
  pendingRoot,
  ownerState,
  ownerLevel,
  terminalFacts,
  held,
  neutral,
  remove,
  coast,
  drive,
  scopedOutcome,
} from './dc09LeaseFifoFixture.mjs';

export {
  create,
  reconfigure,
  check,
  equal,
  freeze,
  frozen,
  reject,
  pendingIdentity,
  pendingRoot,
  ownerState,
  ownerLevel,
  terminalFacts,
  held,
  neutral,
  remove,
  coast,
  drive,
  scopedOutcome,
};

// Literal public capability oracle, not introspection-derived expected keys.
export const publicKeys = Object.freeze([
  'dispose',
  'getHistoryInfo',
  'getState',
  'getStatus',
  'pause',
  'profile',
  'resume',
  'step',
]);

export function headlessConfig(participantIds = [1], tickRateHz = 60) {
  return {
    profile: 'headlessQualification',
    participantIds,
    tickRateHz,
    history: { kind: 'enabled', intervalTicks: 1, maxSnapshots: 3, maxRetainedBytes: 240 },
  };
}

export function expectedPublicState(completedTick, participantIds = [1], tickRateHz = 60) {
  return {
    completedTick,
    continuationRevision: completedTick,
    tickRateHz,
    elapsedSeconds: completedTick / tickRateHz,
    participantIds: [...participantIds],
  };
}

export function assertPublicShape(game) {
  equal(Object.keys(game).sort(), publicKeys, 'public headless shape');
  equal(game.profile, 'headlessQualification');
  check(Object.isFrozen(game), 'mutable public capability');
  for (const key of publicKeys)
    if (key !== 'profile') check(typeof game[key] === 'function', 'missing public method');
  check(!('submit' in game) && !('admitCommand' in game), 'invented public command capability');
}

export function assertPublicState(game, tick, ids = [1], rate = 60) {
  const state = game.getState();
  equal(state, expectedPublicState(tick, ids, rate));
  check(frozen(state), 'mutable public state');
}

export function assertPublicHistory(game, ticks, ids = [1], rate = 60) {
  // Documented fixture accounting: 64 bytes plus 8 per participant.
  equal(game.getHistoryInfo(), {
    kind: 'enabled',
    retainedBytes: ticks.length * (64 + 8 * ids.length),
    entries: ticks.map((tick) => expectedPublicState(tick, ids, rate)),
    lastCapture: ticks.length ? 'retained' : 'none',
  });
  check(frozen(game.getHistoryInfo()), 'mutable public history');
}

// An explicit test-owned branch. Positive trap controls go through the same
// selector; a trap cannot be confused with a failure from the real factory.
export function directHarness() {
  const calls = [];
  const transportError = new Error('qualification transport trap');
  const codecError = new Error('qualification codec trap');
  const live = new Set();

  function transportFactory() {
    calls.push('transport');
    throw transportError;
  }

  function codecFactory() {
    calls.push('codec');
    throw codecError;
  }

  async function start(mode, config = headlessConfig()) {
    switch (mode) {
      case 'direct': {
        calls.push('game');
        const result = await createGame(config);
        if (result.status === 'ready') live.add(result.game);
        return result;
      }
      case 'transport-control':
        return transportFactory();
      case 'codec-control':
        return codecFactory();
      default:
        throw new Error('unknown qualification branch');
    }
  }

  async function make(config = headlessConfig()) {
    const result = await start('direct', config);
    check(result.status === 'ready', 'public headless creation failed');
    assertPublicShape(result.game);
    return result.game;
  }

  async function assertTrap(mode, expectedCalls) {
    const sentinel =
      mode === 'transport-control'
        ? transportError
        : mode === 'codec-control'
          ? codecError
          : undefined;
    check(sentinel !== undefined, 'invalid trap control');
    let caught;
    try {
      await start(mode);
    } catch (error) {
      caught = error;
    }
    check(caught === sentinel, 'exact trap not reached');
    equal(calls, expectedCalls);
  }

  function cleanup() {
    for (const game of live) game.dispose();
    for (const game of live) equal(game.getStatus(), 'disposed');
    live.clear();
  }

  return { calls, start, make, assertTrap, cleanup };
}

// Private lane: reuse actual owner-local coordinator via the prior qualified
// fixture. No route, role, clock or lease is supplied to any Game operation.
export function semanticFixture(options = {}) {
  const f = fifoFixture(options);

  function deniedWith(token, input, reason) {
    const before = f.game.inspect();
    const result = f.game.admitCommand(token, input);
    reject(result, reason);
    f.unchanged(before);
    equal(f.game.getStatus(), before.status);
    return result;
  }

  function assertPending(expected) {
    const root = pendingRoot(f);
    equal(pendingIdentity(root), expected);
    check(frozen(root), 'mutable accepted root');
    for (const entry of root.pending) check(frozen(entry), 'mutable accepted entry');
  }

  function assertScoped(subscriber, expected) {
    equal(terminalFacts(subscriber.batches), expected);
    for (const batch of subscriber.batches) {
      check(frozen(batch), 'mutable scoped event');
      equal(
        batch.items.map((item) => item.order),
        Array.from({ length: batch.items.length }, (_, i) => i + 1),
      );
      for (const item of batch.items) {
        check(!Object.hasOwn(item.fact, 'commandId'), 'global command ID leaked');
        check(!Object.hasOwn(item.fact, 'participantId'), 'global participant field leaked');
      }
    }
  }

  function dispose() {
    if (f.game.getStatus() !== 'disposed') equal(f.game.dispose(), true);
    equal(f.game.getStatus(), 'disposed');
    equal(f.game.inspect().root, undefined);
    equal(f.game.inspect().owner, undefined);
  }

  return { ...f, deniedWith, assertPending, assertScoped, dispose };
}

// Fixed independent semantic schedule; caller chooses no transport metadata.
// Expected FIFO, correlations and committed facts are literal in this oracle.
export function runSemanticSchedule(f) {
  const one = f.listen(1);
  const two = f.listen(2);
  f.accept(held(1), 1);
  f.accept(held(2), 1);
  f.accept(neutral(1), 2);
  f.assertPending([
    [1, 1, 1, 1, 'setHeldLevel'],
    [2, 2, 1, 1, 'setHeldLevel'],
    [3, 1, 2, 1, 'neutralizeHeld'],
  ]);
  f.step(1);
  f.assertCommitRoot(1, 4, 3, [
    [1, 2],
    [2, 1],
  ]);
  equal(ownerLevel(f, 1), { kind: 'drive', mode: 'coast' });
  equal(ownerLevel(f, 2), { kind: 'drive', mode: 'drive', throttle: 1, steer: 0 });
  f.assertScoped(one, [
    {
      completedTick: 1,
      facts: [
        scopedOutcome(1, 'setHeldLevel'),
        scopedOutcome(2, 'neutralizeHeld'),
      ],
    },
  ]);
  f.assertScoped(two, [
    { completedTick: 1, facts: [scopedOutcome(1, 'setHeldLevel')] },
  ]);
  return freeze({
    root: pendingRoot(f),
    owner: ownerState(f),
    one: terminalFacts(one.batches),
    two: terminalFacts(two.batches),
    trace: f.trace.map((entry) => [...entry]),
  });
}
