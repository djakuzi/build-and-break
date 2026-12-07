export interface iHeadlessState {
  readonly completedTick: number;
  readonly continuationRevision: number;
  readonly tickRateHz: number;
  readonly elapsedSeconds: number;
  readonly participantIds: readonly number[];
}

export type tHeadlessStatus = 'ready' | 'paused' | 'faulted' | 'disposed';

export type tHeadlessStepResult =
  | { readonly status: 'completed'; readonly completedTick: number }
  | { readonly status: 'rejected'; readonly reason: 'paused' | 'disposed' | 'tickOverflow' }
  | { readonly status: 'faulted' };

export interface iHeadlessHistoryInfo {
  readonly kind: 'enabled' | 'disabled';
  readonly retainedBytes: number;
  readonly entries: readonly iHeadlessState[];
  readonly lastCapture: 'none' | 'retained' | 'oversized' | 'failed';
}

// Explicitly bounded actual fixture; no full snapshot or native capability implied.
export interface iHeadlessGame {
  readonly profile: 'headlessQualification';
  getStatus(): tHeadlessStatus;
  getState(): iHeadlessState | undefined;
  step(): tHeadlessStepResult;
  pause(): boolean;
  resume(): boolean;
  getHistoryInfo(): iHeadlessHistoryInfo | undefined;
  dispose(): void;
}

export type tHeadlessCreationResult =
  | { readonly status: 'ready'; readonly game: iHeadlessGame }
  | { readonly status: 'rejected'; readonly reason: 'invalidConfig' }
  | { readonly status: 'faulted' };
