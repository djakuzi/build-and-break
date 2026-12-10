// DC09 owner-local qualification: actual private Game coordinator, not live
// Match authority or physical P3/P6/P11. Eligibility facts are fixture-owned.
import {
  check,
  equal,
  freeze,
  frozen,
  reject,
  candidateFixture,
  pendingRoot,
  ownerState,
  ownerLevel,
  pendingIdentity,
  binding,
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
  rebind,
  outcome,
  scopedOutcome,
  assertPreservedSlot,
  initialRoot,
} from './dc08NeutralRevocationFixture.mjs';

export {
  check,
  equal,
  freeze,
  frozen,
  reject,
  pendingRoot,
  ownerState,
  ownerLevel,
  pendingIdentity,
  binding,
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
  rebind,
  outcome,
  scopedOutcome,
  assertPreservedSlot,
  initialRoot,
};

export const a = () => binding(1, 'driveA');
export const b = () => binding(2, 'driveB');
export const replacement = () => binding(1, 'driveA', 3, 22, 1);
export const replacementRequest = () => rebind(binding(1, 'driveA', 2, 22, 1));
export const neutralSample = () => sampled(a(), coast(), true);
export const activeSample = () => sampled(a(), drive(), false);

export function terminalFacts(batches) {
  return batches.map((batch) => ({
    completedTick: batch.completedTick,
    facts: batch.items
      .filter((item) => item.fact.kind !== 'heldLevelChanged')
      .map((item) => item.fact),
  }));
}

export function assertBatch(batch, count) {
  equal(batch.items.length, count);
  equal(
    batch.items.map((item) => item.order),
    Array.from({ length: count }, (_, i) => i + 1),
  );
  check(frozen(batch), 'mutable batch');
}

export function fifoFixture(options = {}) {
  const f = candidateFixture(options);
  const calls = [];
  function step(tick = 1) {
    calls.push(['step', tick]);
    f.step(tick);
  }
  function attemptStep() {
    calls.push(['attemptStep']);
    return f.game.step();
  }
  function prepare() {
    calls.push(['prepare']);
    return f.prepare();
  }
  function noAdvance(observe) {
    const before = f.game.inspect();
    const entries = [...before.root.pending];
    const previousCalls = calls.length;
    const traceStart = f.trace.length;
    const result = observe();
    f.unchanged(before);
    equal(f.game.getStatus(), before.status);
    equal(calls.length, previousCalls, 'unexpected step/prepare');
    for (let i = 0; i < entries.length; i++)
      check(pendingRoot(f).pending[i] === entries[i], 'accepted entry identity changed');
    check(
      !f.trace
        .slice(traceStart)
        .some((item) => ['before', 'after', 'apply', 'resultScope', 'heldScope'].includes(item[0])),
      'batch or effect preparation during observation',
    );
    return result;
  }
  function activateDrive() {
    f.accept(held(), 1);
    step(1);
    equal(ownerLevel(f), drive());
    equal(pendingRoot(f).completedTick, 1);
    equal(pendingRoot(f).pending, []);
  }
  function dependOnTarget21() {
    // Read the current draft passed by the actual owner, not a global snapshot.
    f.hooks.eligibility = (state, actor, target, key) => {
      if (target !== 21 || !state.construction.parts.some((part) => part.partId === 21))
        return undefined;
      if ((actor === 1 && key === 'driveA') || (actor === 2 && key === 'driveB'))
        return {
          participantId: actor,
          targetId: 21,
          interfaceKey: key,
          interfaceRevision: 2,
          eligible: true,
        };
      return undefined;
    };
  }
  function assertPaused(tick, pendingCount) {
    equal(f.game.getStatus(), 'paused');
    equal(pendingRoot(f).completedTick, tick);
    equal(pendingRoot(f).pending.length, pendingCount);
  }
  function assertCommitRoot(tick, revision, lastCommandId, correlations) {
    equal(pendingRoot(f), {
      completedTick: tick,
      continuationRevision: revision,
      lastCommandId,
      participants: correlations.map(([participantId, lastCorrelationId]) => ({
        participantId,
        lastCorrelationId,
      })),
      pending: [],
    });
  }
  return {
    ...f,
    calls,
    step,
    attemptStep,
    prepare,
    noAdvance,
    activateDrive,
    dependOnTarget21,
    assertPaused,
    assertCommitRoot,
  };
}
