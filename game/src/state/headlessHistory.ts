export type tHeadlessHistoryPolicy =
  | { readonly kind: 'disabled' }
  | {
      readonly kind: 'enabled';
      readonly intervalTicks: number;
      readonly maxSnapshots: number;
      readonly maxRetainedBytes: number;
    };

export interface iHeadlessState {
  readonly completedTick: number;
  readonly continuationRevision: number;
  readonly tickRateHz: number;
  readonly elapsedSeconds: number;
  readonly participantIds: readonly number[];
}

export interface iHeadlessHistoryInfo {
  readonly kind: 'enabled' | 'disabled';
  readonly retainedBytes: number;
  readonly entries: readonly iHeadlessState[];
  readonly lastCapture: 'none' | 'retained' | 'oversized' | 'failed';
}

// Logical accounting for the bounded fixture, not JS heap measurement.
function charge(state: iHeadlessState): number {
  return 64 + 8 * state.participantIds.length;
}

export function createHeadlessHistory(policy: tHeadlessHistoryPolicy) {
  let entries: readonly iHeadlessState[] = Object.freeze([]);
  let retainedBytes = 0;
  let lastCapture: iHeadlessHistoryInfo['lastCapture'] = 'none';

  function capture(state: iHeadlessState): void {
    if (policy.kind === 'disabled' || state.completedTick % policy.intervalTicks !== 0) return;

    try {
      const bytes = charge(state);
      if (bytes > policy.maxRetainedBytes) {
        lastCapture = 'oversized';
        return;
      }

      const candidate = [...entries];
      let total = retainedBytes;
      while (candidate.length >= policy.maxSnapshots || total + bytes > policy.maxRetainedBytes) {
        const oldest = candidate.shift();
        if (!oldest) throw Error('Inconsistent fixture history accounting');
        total -= charge(oldest);
      }
      candidate.push(state);
      entries = Object.freeze(candidate);
      retainedBytes = total + bytes;
      lastCapture = 'retained';
    } catch {
      // Optional history failure must not invalidate an already committed tick.
      lastCapture = 'failed';
    }
  }

  function getInfo(): iHeadlessHistoryInfo {
    return Object.freeze({ kind: policy.kind, retainedBytes, entries, lastCapture });
  }

  function dispose(): void {
    entries = Object.freeze([]);
    retainedBytes = 0;
    lastCapture = 'none';
  }

  return { capture, getInfo, dispose };
}
