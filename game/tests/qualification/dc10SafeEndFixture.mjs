// DC10.6F — actual owner-local private Game coordinator qualification.
// Retained observations are test diagnostics, not a public Game end receipt,
// network authority, native teardown or evidence of actual P3/P6/P11 effects.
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
  terminalFacts,
} from './dc09LeaseFifoFixture.mjs';

export {
  check,
  equal,
  frozen,
  reject,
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
} from './dc09LeaseFifoFixture.mjs';

export function safeEndFixture(options = {}) {
  const f = fifoFixture(options);
  const lifecycleCalls = [];

  function stop(tick, pendingCount) {
    const before = f.game.inspect();
    const traceLength = f.trace.length;
    const callCount = f.calls.length;
    lifecycleCalls.push('pause');
    equal(f.game.pause(), true);
    f.unchanged(before);
    f.assertPaused(tick, pendingCount);
    equal(f.trace.length, traceLength, 'pause called owner effects');
    equal(f.calls.length, callCount);
    return before;
  }

  function capture(subscribers = []) {
    const before = f.game.inspect();
    const traceLength = f.trace.length;
    check(before.root !== undefined && before.owner !== undefined, 'no pre-disposal evidence');
    const fact = freeze({
      status: before.status,
      completedTick: before.root.completedTick,
      continuationRevision: before.root.continuationRevision,
      lastCommandId: before.root.lastCommandId,
      participants: before.root.participants.map((p) => ({
        participantId: p.participantId,
        lastCorrelationId: p.lastCorrelationId,
      })),
      accepted: pendingIdentity(before.root),
      scopedResults: subscribers.map((subscriber) => terminalFacts(subscriber.batches)),
      delivery: before.delivery === undefined ? null : { ...before.delivery },
    });
    f.unchanged(before);
    equal(f.trace.length, traceLength, 'capture called owner effects');
    check(frozen(fact), 'mutable retained evidence');
    return fact;
  }

  function dispose() {
    const traceLength = f.trace.length;
    const callCount = f.calls.length;
    lifecycleCalls.push('dispose');
    equal(f.game.dispose(), true);
    equal(f.game.inspect(), {
      status: 'disposed',
      root: undefined,
      owner: undefined,
      delivery: undefined,
    });
    equal(f.trace.length, traceLength, 'dispose executed owner effects');
    equal(f.calls.length, callCount, 'dispose stepped or prepared');
  }

  function assertDeniedAfterDispose(token, command) {
    const traceLength = f.trace.length;
    reject(f.game.admitCommand(token, command), 'notPermitted');
    reject(f.game.step(), 'notPermitted');
    equal(f.game.issueContext(1), undefined);
    equal(f.game.advanceView(), false);
    equal(f.game.pause(), false);
    equal(f.game.resume(), false);
    reject(
      f.game.subscribeParticipantEvents(token, () => {
        throw new Error('disposed subscription called');
      }),
      'notPermitted',
    );
    equal(f.trace.length, traceLength);
    equal(f.game.inspect(), {
      status: 'disposed',
      root: undefined,
      owner: undefined,
      delivery: undefined,
    });
  }

  return { ...f, lifecycleCalls, stop, capture, dispose, assertDeniedAfterDispose };
}
