// DC09.7F — private Shared fixed-step runner. Explicit synchronous pumps only.
// Injected qualification ports are NOT a live authority or public Game adapter.
// The runner owns elapsed time, not semantic state, FIFO or physical substeps.
import {
  accountCompletedStep,
  admitElapsed,
  createAccumulator,
  discardRemainingDebt,
  hasDueStep,
  runnerMaxCompletedPerPump,
} from './accumulator';
import type {
  iRunnerBoundary,
  iRunnerClock,
  iRunnerCommit,
  iRunnerPorts,
  iRunnerPumpReport,
  iRunnerSnapshot,
  iSimulationRunner,
  tRunnerResult,
  tRunnerStopReason,
} from './runner.types';

const MAX = Number.MAX_SAFE_INTEGER;
const commitKeys = ['incarnation', 'timeline', 'completedTick', 'continuationRevision'] as const;

function record(input: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined;
  const proto: unknown = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return undefined;
  if (Reflect.ownKeys(input).length !== keys.length) return undefined;
  const copy: Record<string, unknown> = {};
  for (const key of keys) {
    const d = Object.getOwnPropertyDescriptor(input, key);
    if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
    copy[key] = d.value as unknown;
  }
  return copy;
}

function counter(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0)
  );
}

function positive(value: unknown): value is number {
  return counter(value) && value > 0;
}

function ref(value: unknown): value is string {
  return (
    typeof value === 'string' && value.length === 22 && /^[A-Za-z0-9_-]{21}[AQgw]$/.test(value)
  );
}

function readClock(input: unknown): iRunnerClock | undefined {
  const d = record(input, ['generation', 'now']);
  if (
    !d ||
    !positive(d.generation) ||
    typeof d.now !== 'number' ||
    !Number.isFinite(d.now) ||
    d.now < 0 ||
    d.now > MAX ||
    Object.is(d.now, -0)
  )
    return undefined;
  return Object.freeze({ generation: d.generation, now: d.now });
}

function copyCommit(d: Record<string, unknown>): iRunnerCommit | undefined {
  if (
    !ref(d.incarnation) ||
    !positive(d.timeline) ||
    !counter(d.completedTick) ||
    !counter(d.continuationRevision)
  )
    return undefined;
  return Object.freeze({
    incarnation: d.incarnation,
    timeline: d.timeline,
    completedTick: d.completedTick,
    continuationRevision: d.continuationRevision,
  });
}

function readCommit(input: unknown): iRunnerCommit | undefined {
  const d = record(input, commitKeys);
  return d && copyCommit(d);
}

function readBoundary(input: unknown): iRunnerBoundary | undefined {
  const d = record(input, [...commitKeys, 'ready', 'coherent']);
  const commit = d && copyCommit(d);
  if (!d || !commit || typeof d.ready !== 'boolean' || typeof d.coherent !== 'boolean')
    return undefined;
  return Object.freeze({ ...commit, ready: d.ready, coherent: d.coherent });
}

function sameLifetime(a: iRunnerCommit, b: iRunnerCommit): boolean {
  return a.incarnation === b.incarnation && a.timeline === b.timeline;
}

function sameBoundary(a: iRunnerCommit, b: iRunnerCommit): boolean {
  return (
    sameLifetime(a, b) &&
    a.completedTick === b.completedTick &&
    a.continuationRevision === b.continuationRevision
  );
}

function nextCommit(previous: iRunnerBoundary, commit: iRunnerCommit): boolean {
  return (
    sameLifetime(previous, commit) &&
    previous.completedTick < MAX &&
    commit.completedTick === previous.completedTick + 1 &&
    commit.continuationRevision > previous.continuationRevision
  );
}

function rejected(reason: Extract<tRunnerResult, { kind: 'rejected' }>['reason']): tRunnerResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function ok(effect: 'stopped' | 'latched' | 'unchanged'): tRunnerResult {
  return Object.freeze({ kind: 'ok', effect });
}

function failure(reason: tRunnerStopReason, fault = false): never {
  // Private structured control flow; no raw port errors leave the runner.
  throw Object.freeze({ reason, fault });
}

function stopDetails(error: unknown): { reason: tRunnerStopReason; fault: boolean } {
  // Only private failures are passed to this reader. Unexpected capability
  // throws are separately caught and mapped to fixed local categories.
  const d = record(error, ['reason', 'fault']);
  const reasons: readonly tRunnerStopReason[] = [
    'requested',
    'disposed',
    'invalidClock',
    'elapsedLimit',
    'debtLimit',
    'accountingExhausted',
    'ownerUnavailable',
    'boundaryChanged',
    'safetyHeld',
    'admissionHeld',
    'cutoffFailure',
    'stepRejected',
    'stepUncertain',
    'postcommitFailure',
    'integrity',
  ];
  if (
    d &&
    typeof d.reason === 'string' &&
    reasons.some((r) => r === d.reason) &&
    typeof d.fault === 'boolean'
  )
    return { reason: d.reason as tRunnerStopReason, fault: d.fault };
  return { reason: 'integrity', fault: true };
}

export function createSimulationRunner(ports: iRunnerPorts): iSimulationRunner {
  const keys = [
    'readClock',
    'readBoundary',
    'evaluateSafety',
    'beginPump',
    'admit',
    'endPump',
    'step',
    'readCompleted',
    'afterCommit',
    'fence',
  ] as const;
  // Trusted capability shape, retained only until explicit disposal.
  for (const key of keys)
    if (typeof ports[key] !== 'function') throw new Error('Invalid runner capability');
  let port: iRunnerPorts | null = Object.freeze({ ...ports });
  let status: iRunnerSnapshot['status'] = 'inactive';
  let generation = 0;
  let clockGeneration: number | null = null;
  let lastPumpAt: number | null = null;
  let lastClockAt: number | null = null;
  let lastConfirmed: iRunnerCommit | null = null;
  let lastBoundary: iRunnerBoundary | null = null;
  let accumulator = createAccumulator();
  let stopReason: tRunnerStopReason | null = null;
  let preDiscardDebtSeconds: number | null = null;
  let cleanupFailed = false;
  let busy = false;
  let latched: 'requested' | 'disposed' | null = null;

  // Use one owned capability call boundary; never trust a thrown object as
  // internal control flow (including a forged reason/fault envelope).
  function call<T>(fn: () => T, reason: tRunnerStopReason): T {
    try {
      return fn();
    } catch {
      return failure(reason, true);
    }
  }

  function clock(p: iRunnerPorts): iRunnerClock {
    const raw = call(p.readClock, 'invalidClock');
    const sample = call(() => readClock(raw), 'invalidClock');
    if (
      !sample ||
      (clockGeneration !== null && sample.generation !== clockGeneration) ||
      (lastClockAt !== null && sample.now < lastClockAt)
    )
      return failure('invalidClock', true);
    clockGeneration = sample.generation;
    lastClockAt = sample.now;
    return sample;
  }

  function boundary(p: iRunnerPorts): iRunnerBoundary {
    const raw = call(p.readBoundary, 'ownerUnavailable');
    const current = call(() => readBoundary(raw), 'integrity');
    if (!current) return failure('ownerUnavailable', true);
    if (!current.ready || !current.coherent) return failure('ownerUnavailable', !current.coherent);
    if (
      lastConfirmed &&
      (!sameLifetime(lastConfirmed, current) ||
        current.completedTick !== lastConfirmed.completedTick ||
        current.continuationRevision < lastConfirmed.continuationRevision)
    )
      return failure('boundaryChanged', true);
    if (
      lastBoundary &&
      (!sameLifetime(lastBoundary, current) ||
        current.continuationRevision < lastBoundary.continuationRevision)
    )
      return failure('boundaryChanged', true);
    lastBoundary = current;
    return current;
  }

  function checkLatch(): void {
    if (latched !== null) failure(latched);
  }

  function safety(p: iRunnerPorts): { current: iRunnerBoundary; time: iRunnerClock } {
    checkLatch();
    const time = clock(p);
    const current = boundary(p);
    checkLatch();
    const raw = call(() => p.evaluateSafety(current, time), 'integrity');
    const result = call(() => record(raw, ['kind']), 'integrity');
    if (
      !result ||
      (result.kind !== 'eligible' && result.kind !== 'held' && result.kind !== 'faulted')
    )
      return failure('integrity', true);
    if (result.kind === 'faulted') return failure('integrity', true);
    if (result.kind === 'held') return failure('safetyHeld');
    checkLatch();
    // An assessment is tied to a current boundary, not a future batch.
    // In particular, admission may change the revision without changing tick.
    const rechecked = boundary(p);
    if (!sameBoundary(current, rechecked)) return failure('boundaryChanged', true);
    checkLatch();
    return { current: rechecked, time };
  }

  function finish(reason: tRunnerStopReason, fault: boolean): void {
    if (status === 'disposed') return;
    if (status === 'active' || status === 'inactive') {
      // Invalidate before invoking any external cleanup capability.
      if (generation === MAX) fault = true;
      else generation++;
      status = fault ? 'faulted' : 'interrupted';
      stopReason = reason;
      preDiscardDebtSeconds = accumulator.debtSeconds;
      const discarded = discardRemainingDebt(accumulator);
      if (discarded.kind === 'ok') accumulator = discarded.state;
      else {
        status = 'faulted';
        cleanupFailed = true;
      }
      try {
        if (port?.fence(reason) !== true) cleanupFailed = true;
      } catch {
        cleanupFailed = true;
      }
      if (cleanupFailed) status = 'faulted';
    } else if (fault) {
      status = 'faulted';
    }
    // Disposal is terminal; retain the original stop cause and all diagnostic
    // accounting, release only our local port references, never Game FIFO.
    if (reason === 'disposed' || latched === 'disposed') {
      status = 'disposed';
      port = null;
    }
  }

  function snapshot(): iRunnerSnapshot {
    return Object.freeze({
      status,
      generation,
      clockGeneration,
      lastPumpAt,
      lastClockAt,
      lastConfirmed,
      accumulator,
      stopReason,
      preDiscardDebtSeconds,
      cleanupFailed,
    });
  }

  function activate(): tRunnerResult {
    if (busy) return rejected('busy');
    if (status === 'disposed') return rejected('disposed');
    if (status === 'faulted') return rejected('faulted');
    if (status !== 'inactive' || !port) return rejected('notEligible');
    busy = true;
    const p = port;
    try {
      // Activation uses exactly its own sampled baseline; no preload debt.
      const checked = safety(p);
      const current = checked.current;
      if (
        current.completedTick === MAX ||
        current.continuationRevision === MAX ||
        generation === MAX
      )
        return failure('accountingExhausted', true);
      lastConfirmed = Object.freeze({
        incarnation: current.incarnation,
        timeline: current.timeline,
        completedTick: current.completedTick,
        continuationRevision: current.continuationRevision,
      });
      lastPumpAt = checked.time.now;
      accumulator = createAccumulator();
      generation++;
      status = 'active';
      return Object.freeze({ kind: 'ok', effect: 'activated', generation });
    } catch (error) {
      const problem = stopDetails(error);
      finish(problem.reason, problem.fault);
      return rejected(problem.fault ? 'faulted' : 'notEligible');
    } finally {
      busy = false;
      latched = null;
    }
  }

  function pump(request: unknown): iRunnerPumpReport | tRunnerResult {
    if (busy) return rejected('busy');
    if (!positive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    if (status === 'disposed') return rejected('disposed');
    if (status !== 'active' || !port) return rejected('notActive');
    busy = true;
    const p = port;
    let cutoff: number | null = null;
    let attempted = 0;
    let completed = 0;
    let problem: { reason: tRunnerStopReason; fault: boolean } | null = null;
    try {
      // Validate elapsed/debt before admission, even if a callback is late.
      const start = clock(p);
      checkLatch();
      if (lastPumpAt === null) return failure('integrity', true);
      const admitted = admitElapsed(accumulator, start.now - lastPumpAt);
      if (admitted.kind === 'rejected') return failure('accountingExhausted', true);
      accumulator = admitted.state;
      lastPumpAt = start.now;
      if (admitted.kind === 'interrupted') return failure(admitted.reason);
      // Wake safety is mandatory even if zero steps are due.
      const wake = safety(p);
      // One bounded drain/seal on every eligible pump, including a zero-tick
      // pump. Scheduler adapters return their exact sealed/ended envelopes.
      const sealedRaw = call(() => p.beginPump(wake.time), 'cutoffFailure');
      const sealed = call(() => record(sealedRaw, ['kind', 'effect', 'cutoff']), 'cutoffFailure');
      if (!sealed || sealed.kind !== 'ok' || sealed.effect !== 'sealed' || !positive(sealed.cutoff))
        return failure('cutoffFailure', true);
      cutoff = sealed.cutoff;
      checkLatch();

      while (completed < runnerMaxCompletedPerPump && hasDueStep(accumulator)) {
        const before = safety(p);
        if (before.current.completedTick === MAX || before.current.continuationRevision === MAX)
          return failure('accountingExhausted', true);
        // Preflight immutable accounting; no owner mutation if it cannot fit.
        const proposed = accountCompletedStep(accumulator);
        if (proposed.kind !== 'ok') return failure('accountingExhausted', true);
        const nextTick = before.current.completedTick + 1;
        const id = cutoff;
        const raw = call(() => p.admit(id, nextTick, before.time), 'integrity');
        const admission = call(() => record(raw, ['kind']), 'integrity');
        if (
          !admission ||
          (admission.kind !== 'completed' &&
            admission.kind !== 'held' &&
            admission.kind !== 'faulted')
        )
          return failure('integrity', true);
        if (admission.kind === 'held') return failure('admissionHeld');
        if (admission.kind === 'faulted') return failure('integrity', true);
        checkLatch();

        // Admission changed custody. Obtain fresh clock and proof before step.
        const final = safety(p);
        if (
          final.current.completedTick !== before.current.completedTick ||
          !sameLifetime(before.current, final.current) ||
          final.current.continuationRevision < before.current.continuationRevision
        )
          return failure('boundaryChanged', true);
        if (final.current.continuationRevision === MAX) return failure('accountingExhausted', true);
        checkLatch();

        attempted++;
        let receipt: unknown;
        let callFailed = false;
        try {
          receipt = p.step();
        } catch {
          callFailed = true;
        }

        let commit: iRunnerCommit | undefined;
        let deliveryFailed = false;
        if (!callFailed) {
          const completedReceipt = call(
            () => record(receipt, ['kind', 'commit', 'delivery']),
            'stepUncertain',
          );
          if (completedReceipt?.kind === 'completed') {
            commit = call(() => readCommit(completedReceipt.commit), 'stepUncertain');
            // A contradictory explicit completion is not repaired by retry
            // or by reading a convenient later owner snapshot.
            if (!commit || !nextCommit(final.current, commit))
              return failure('stepUncertain', true);
            if (completedReceipt.delivery !== 'ok' && completedReceipt.delivery !== 'failed') {
              // Exact independently returned commit still counts; invalid
              // delivery envelope is a postcommit integrity failure.
              deliveryFailed = true;
            } else {
              deliveryFailed = completedReceipt.delivery === 'failed';
            }
          } else {
            const denied = call(() => record(receipt, ['kind']), 'stepUncertain');
            if (denied?.kind === 'rejected') return failure('stepRejected');
            callFailed = true;
          }
        }
        if (callFailed) {
          // No second step. Only independent actual committed evidence may
          // resolve a missing receipt; a state snapshot is not this capability.
          const observed = call(() => p.readCompleted(final.current), 'stepUncertain');
          commit = call(() => readCommit(observed), 'stepUncertain');
          if (!commit || !nextCommit(final.current, commit)) return failure('stepUncertain', true);
          deliveryFailed = true;
        }
        if (!commit) return failure('stepUncertain', true);

        // Sole accounting publication point. No external callback can throw
        // between the actual receipt and the completed/debt accounting.
        accumulator = proposed.state;
        lastConfirmed = commit;
        completed++;

        if (deliveryFailed) return failure('postcommitFailure', true);
        // A stop requested inside step is latched; still handle the actual
        // committed result once before any subsequent progression.
        const delivered = call(() => p.afterCommit(commit), 'postcommitFailure');
        if (delivered !== true) return failure('postcommitFailure', true);
        checkLatch();
      }
    } catch (error) {
      problem = stopDetails(error);
    } finally {
      // Seal cleanup exactly once even after a step failure or latched stop.
      if (cutoff !== null) {
        try {
          const ended = record(p.endPump(cutoff), ['kind', 'effect']);
          if (!ended || ended.kind !== 'ok' || ended.effect !== 'ended') cleanupFailed = true;
        } catch {
          cleanupFailed = true;
        }
      }
      if (cleanupFailed && !problem) problem = { reason: 'cutoffFailure', fault: true };
      if (latched !== null && !problem) problem = { reason: latched, fault: false };
      if (problem) finish(problem.reason, problem.fault);
      busy = false;
      latched = null;
    }
    const state = snapshot();
    const kind =
      state.status === 'active'
        ? 'completed'
        : state.status === 'disposed'
          ? 'disposed'
          : state.status === 'faulted'
            ? 'faulted'
            : 'interrupted';
    return Object.freeze({
      kind,
      generation: state.generation,
      attempted,
      completed,
      lastConfirmed: state.lastConfirmed,
      accumulator: state.accumulator,
      reason: state.stopReason,
      cleanupFailed: state.cleanupFailed,
    });
  }

  function stop(request: unknown): tRunnerResult {
    if (!positive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    if (status === 'disposed') return rejected('disposed');
    if (status !== 'active') return ok('unchanged');
    if (busy) {
      if (latched !== 'disposed') latched = 'requested';
      return ok('latched');
    }
    busy = true;
    try {
      finish('requested', false);
      return ok('stopped');
    } finally {
      busy = false;
      latched = null;
    }
  }

  function dispose(): tRunnerResult {
    if (status === 'disposed') return ok('unchanged');
    if (busy) {
      latched = 'disposed';
      return ok('latched');
    }
    busy = true;
    try {
      finish('disposed', false);
      return ok('stopped');
    } finally {
      busy = false;
      latched = null;
    }
  }

  return Object.freeze({ activate, pump, stop, snapshot, dispose });
}
