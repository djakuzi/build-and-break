// DC09.7E — pure immutable Shared elapsed accounting. No scheduler, clock,
// Game mutation, time rounding, Solo clamp policy or automatic stepping.
import type { iRunnerAccumulator, tAccumulatorResult } from './runner.types';

export const runnerTickRateHz = 60;
export const runnerDtSeconds = 1 / runnerTickRateHz;
export const runnerMaxCompletedPerPump = 4;
export const runnerMaxElapsedMs = 100;
export const runnerMaxDebtSeconds = 0.1;

const MAX = Number.MAX_SAFE_INTEGER;
const stateKeys = [
  'admittedSeconds',
  'processedSeconds',
  'debtSeconds',
  'discardedSeconds',
  'rejectedSeconds',
  'completedSteps',
] as const;

type tAccumulatorReason = Extract<tAccumulatorResult, { kind: 'rejected' }>['reason'];

function rejected(reason: tAccumulatorReason): tAccumulatorResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function ok(state: iRunnerAccumulator): tAccumulatorResult {
  return Object.freeze({ kind: 'ok', state: Object.freeze(state) });
}

function seconds(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX &&
    !Object.is(value, -0)
  );
}

function counter(value: unknown): value is number {
  return seconds(value) && Number.isSafeInteger(value);
}

// Read exact own-data shapes without executing accessors. The private
// accumulator is not an authentication boundary and accepts no live clock.
function readState(input: unknown): iRunnerAccumulator | undefined {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined;
  const proto: unknown = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return undefined;
  if (Reflect.ownKeys(input).length !== stateKeys.length) return undefined;
  const data: Record<string, unknown> = {};
  for (const key of stateKeys) {
    const d = Object.getOwnPropertyDescriptor(input, key);
    if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
    data[key] = d.value as unknown;
  }
  if (
    !seconds(data.admittedSeconds) ||
    !seconds(data.processedSeconds) ||
    !seconds(data.debtSeconds) ||
    !seconds(data.discardedSeconds) ||
    !seconds(data.rejectedSeconds) ||
    !counter(data.completedSteps) ||
    data.debtSeconds > runnerMaxDebtSeconds
  )
    return undefined;
  // Validate field ranges, not approximate equality as an authorization
  // condition. Totals originate from these operations; qualification uses
  // independent conservation oracles. No tolerance changes due decisions.
  return {
    admittedSeconds: data.admittedSeconds,
    processedSeconds: data.processedSeconds,
    debtSeconds: data.debtSeconds,
    discardedSeconds: data.discardedSeconds,
    rejectedSeconds: data.rejectedSeconds,
    completedSteps: data.completedSteps,
  };
}

function add(a: number, b: number): number | undefined {
  const result = a + b;
  if (!seconds(result) || (b > 0 && result <= a)) return undefined;
  return result;
}

export function createAccumulator(): iRunnerAccumulator {
  return Object.freeze({
    admittedSeconds: 0,
    processedSeconds: 0,
    debtSeconds: 0,
    discardedSeconds: 0,
    rejectedSeconds: 0,
    completedSteps: 0,
  });
}

// Elapsed is the difference of two validated readings of the same monotonic
// origin. The runner owns their provenance, ordering and activation baseline.
// Convert ms to seconds once; never add a prohibited delta to admitted debt.
export function admitElapsed(input: unknown, elapsedMs: unknown): tAccumulatorResult {
  try {
    const state = readState(input);
    if (!state) return rejected('invalidState');
    if (!seconds(elapsedMs)) return rejected('invalidElapsed');
    const elapsed = elapsedMs / 1000;
    if (elapsedMs > 0 && elapsed === 0) return rejected('accountingExhausted');
    const prospective = state.debtSeconds + elapsed;
    const reason =
      elapsedMs > runnerMaxElapsedMs
        ? 'elapsedLimit'
        : prospective > runnerMaxDebtSeconds
          ? 'debtLimit'
          : undefined;
    if (reason) {
      const rejectedSeconds = add(state.rejectedSeconds, elapsed);
      if (rejectedSeconds === undefined) return rejected('accountingExhausted');
      return Object.freeze({
        kind: 'interrupted',
        reason,
        state: Object.freeze({ ...state, rejectedSeconds }),
      });
    }
    const admittedSeconds = add(state.admittedSeconds, elapsed);
    const debtSeconds = add(state.debtSeconds, elapsed);
    if (admittedSeconds === undefined || debtSeconds === undefined)
      return rejected('accountingExhausted');
    return ok({ ...state, admittedSeconds, debtSeconds });
  } catch {
    return rejected('invalidState');
  }
}

// No epsilon, floor-to-millisecond, or ceil-to-tick conversion. A represented
// remainder even one ULP below dt stays debt, not a fabricated completion.
export function hasDueStep(input: unknown): boolean {
  try {
    const state = readState(input);
    return state !== undefined && state.debtSeconds >= runnerDtSeconds;
  } catch {
    return false;
  }
}

// Pure proposed accounting for exactly one confirmed logical completion.
// The runner may preflight this transition before invoking its owner port,
// but must publish it ONLY after an exact matching actual commit receipt.
// Failed/uncertain calls cannot consume debt. The accumulator cannot prove a
// commit and never advances the Game's authoritative completedTick.
export function accountCompletedStep(input: unknown): tAccumulatorResult {
  try {
    const state = readState(input);
    if (!state) return rejected('invalidState');
    if (state.debtSeconds < runnerDtSeconds) return rejected('notDue');
    const processedSeconds = add(state.processedSeconds, runnerDtSeconds);
    if (processedSeconds === undefined || state.completedSteps === MAX)
      return rejected('accountingExhausted');
    const debtSeconds = state.debtSeconds - runnerDtSeconds;
    if (!seconds(debtSeconds) || debtSeconds >= state.debtSeconds)
      return rejected('accountingExhausted');
    return ok({
      ...state,
      processedSeconds,
      debtSeconds,
      completedSteps: state.completedSteps + 1,
    });
  } catch {
    return rejected('invalidState');
  }
}

// External interruption/end only. Never used after an ordinary four-step
// cap to discard Shared backlog and continue. Rejected elapsed stays separate.
export function discardRemainingDebt(input: unknown): tAccumulatorResult {
  try {
    const state = readState(input);
    if (!state) return rejected('invalidState');
    const discardedSeconds = add(state.discardedSeconds, state.debtSeconds);
    if (discardedSeconds === undefined) return rejected('accountingExhausted');
    return ok({ ...state, debtSeconds: 0, discardedSeconds });
  } catch {
    return rejected('invalidState');
  }
}
