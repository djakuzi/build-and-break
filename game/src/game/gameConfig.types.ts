export type tHeadlessHistoryPolicy =
  | { readonly kind: 'disabled' }
  | {
      readonly kind: 'enabled';
      readonly intervalTicks: number;
      readonly maxSnapshots: number;
      readonly maxRetainedBytes: number;
    };

// Qualification-only empty-world fixture. Not a complete scenario schema.
export interface iHeadlessGameConfig {
  readonly profile: 'headlessQualification';
  readonly tickRateHz: number;
  readonly participantIds: readonly number[];
  readonly history: tHeadlessHistoryPolicy;
}
