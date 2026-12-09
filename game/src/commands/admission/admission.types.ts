import type { tConstructionCommand } from '../intents/constructionCommand.types';
import type { tHeldCommand } from '../intents/controlCommand.types';

// Internal owner-local command family. No public Game or transport schema.
export type tAdmissionCommand = tConstructionCommand | tHeldCommand;
export type tAdmissionCommandKind = tAdmissionCommand['kind'];

export type tAdmissionReason =
  'invalidShape' | 'invalidValue' | 'notPermitted' | 'capacity' | 'exhausted';

export type tNormalizedAdmissionResult =
  | { readonly kind: 'ok'; readonly value: tAdmissionCommand }
  | {
      readonly kind: 'rejected';
      readonly reason: 'invalidShape' | 'invalidValue' | 'notPermitted';
    };

export interface iAcceptedAdmission {
  readonly kind: 'accepted';
  readonly correlationId: number;
  readonly earliestEligibleTick: number;
}

export type tScopedAdmissionResult =
  | iAcceptedAdmission
  | { readonly kind: 'rejected'; readonly reason: tAdmissionReason };

export interface iPendingCharge {
  readonly retentionBytes: number;
  readonly workUnits: number;
}

export interface iPendingEntry {
  readonly commandId: number;
  readonly correlationId: number;
  readonly earliestEligibleTick: number;
  readonly command: tAdmissionCommand;
  readonly charge: iPendingCharge;
}

export interface iPendingParticipant {
  readonly participantId: number;
  readonly lastCorrelationId: number;
}

// Private immutable pending root. Counters are last assigned values, initially zero.
export interface iPendingRoot {
  readonly completedTick: number;
  readonly continuationRevision: number;
  readonly lastCommandId: number;
  readonly participants: readonly iPendingParticipant[];
  readonly pending: readonly iPendingEntry[];
}

export type tAppendPendingResult =
  | {
      readonly kind: 'accepted';
      readonly root: iPendingRoot;
      readonly receipt: iAcceptedAdmission;
    }
  | { readonly kind: 'rejected'; readonly reason: 'capacity' | 'exhausted' };

export type tRetirePendingResult =
  | { readonly kind: 'ok'; readonly value: iPendingRoot }
  | { readonly kind: 'rejected'; readonly reason: 'exhausted' };
