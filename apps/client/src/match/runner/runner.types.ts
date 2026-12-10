// DC09.7E — private Shared runner experiment, not live authority or Game API.
// All capabilities are explicitly injected by the trusted local fixture owner.
export interface iRunnerClock {
  readonly generation: number;
  readonly now: number;
}

export interface iRunnerBoundary {
  readonly incarnation: string;
  readonly timeline: number;
  readonly completedTick: number;
  readonly continuationRevision: number;
  readonly ready: boolean;
  readonly coherent: boolean;
}

export interface iRunnerAccumulator {
  readonly admittedSeconds: number;
  readonly processedSeconds: number;
  readonly debtSeconds: number;
  readonly discardedSeconds: number;
  readonly rejectedSeconds: number;
  readonly completedSteps: number;
}

export type tAccumulatorResult =
  | { readonly kind: 'ok'; readonly state: iRunnerAccumulator }
  | {
      readonly kind: 'interrupted';
      readonly reason: 'elapsedLimit' | 'debtLimit';
      readonly state: iRunnerAccumulator;
    }
  | {
      readonly kind: 'rejected';
      readonly reason: 'invalidState' | 'invalidElapsed' | 'notDue' | 'accountingExhausted';
    };

export type tRunnerLifecycle = 'inactive' | 'active' | 'interrupted' | 'faulted' | 'disposed';

export type tRunnerStopReason =
  | 'requested'
  | 'disposed'
  | 'invalidClock'
  | 'elapsedLimit'
  | 'debtLimit'
  | 'accountingExhausted'
  | 'ownerUnavailable'
  | 'boundaryChanged'
  | 'safetyHeld'
  | 'admissionHeld'
  | 'cutoffFailure'
  | 'stepRejected'
  | 'stepUncertain'
  | 'postcommitFailure'
  | 'integrity';

export interface iRunnerCommit {
  readonly incarnation: string;
  readonly timeline: number;
  readonly completedTick: number;
  readonly continuationRevision: number;
}

export type tRunnerStepReceipt =
  | {
      readonly kind: 'completed';
      readonly commit: iRunnerCommit;
      readonly delivery: 'ok' | 'failed';
    }
  | { readonly kind: 'rejected' }
  | { readonly kind: 'faulted' };

export type tRunnerSafetyReceipt =
  { readonly kind: 'eligible' } | { readonly kind: 'held' } | { readonly kind: 'faulted' };

export type tRunnerAdmissionReceipt =
  { readonly kind: 'completed' } | { readonly kind: 'held' } | { readonly kind: 'faulted' };

export interface iRunnerPorts {
  readonly readClock: () => unknown;
  readonly readBoundary: () => unknown;
  // Independently check all affected scopes and ordinary owner gates at this
  // exact boundary, including lease expiry. No simulated future proof.
  readonly evaluateSafety: (boundary: iRunnerBoundary, clock: iRunnerClock) => unknown;
  // One bounded ingress drain and cutoff. No Game mutation or hidden step.
  readonly beginPump: (clock: iRunnerClock) => unknown;
  readonly admit: (cutoff: number, nextTick: number, clock: iRunnerClock) => unknown;
  readonly endPump: (cutoff: number) => unknown;
  // One logical owner call, no elapsed, lease, or substep arguments.
  readonly step: () => unknown;
  // Only for independent actual completion evidence if the step call failed
  // to return a coherent receipt. Never invokes a new step or guesses from
  // a state snapshot. Undefined means completion cannot be established.
  readonly readCompleted: (previous: iRunnerBoundary) => unknown;
  // Called after accounting an actual completion. Cannot undo its receipt.
  readonly afterCommit: (commit: iRunnerCommit) => unknown;
  // External fence only; preserve all accepted/indeterminate owner custody.
  readonly fence: (reason: tRunnerStopReason) => unknown;
}

export interface iRunnerSnapshot {
  readonly status: tRunnerLifecycle;
  readonly generation: number;
  readonly clockGeneration: number | null;
  readonly lastPumpAt: number | null;
  readonly lastClockAt: number | null;
  readonly lastConfirmed: iRunnerCommit | null;
  readonly accumulator: iRunnerAccumulator;
  readonly stopReason: tRunnerStopReason | null;
  readonly preDiscardDebtSeconds: number | null;
  readonly cleanupFailed: boolean;
}

export type tRunnerResult =
  | { readonly kind: 'ok'; readonly effect: 'activated'; readonly generation: number }
  | { readonly kind: 'ok'; readonly effect: 'stopped' | 'latched' | 'unchanged' }
  | {
      readonly kind: 'rejected';
      readonly reason:
        'busy' | 'stale' | 'notActive' | 'notEligible' | 'invalidInput' | 'faulted' | 'disposed';
    };

export interface iRunnerPumpReport {
  readonly kind: 'completed' | 'interrupted' | 'faulted' | 'disposed';
  readonly generation: number;
  readonly attempted: number;
  readonly completed: number;
  readonly lastConfirmed: iRunnerCommit | null;
  readonly accumulator: iRunnerAccumulator;
  readonly reason: tRunnerStopReason | null;
  readonly cleanupFailed: boolean;
}

export interface iSimulationRunner {
  activate(): tRunnerResult;
  pump(generation: unknown): iRunnerPumpReport | tRunnerResult;
  stop(generation: unknown): tRunnerResult;
  snapshot(): iRunnerSnapshot;
  dispose(): tRunnerResult;
}
