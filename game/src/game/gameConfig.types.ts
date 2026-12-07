import type { tHeadlessHistoryPolicy } from '../state/headlessHistory';

// Qualification-only empty-world fixture. Not a complete scenario schema.
export interface iHeadlessGameConfig {
  readonly profile: 'headlessQualification';
  readonly tickRateHz: number;
  readonly participantIds: readonly number[];
  readonly history: tHeadlessHistoryPolicy;
}
