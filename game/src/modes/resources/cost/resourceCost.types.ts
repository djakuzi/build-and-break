import type { iDefinitionRef } from '../../../definitions/identity/definitionRef.types';

export interface iResourceCostSchedule {
  readonly revision: number;
  readonly blockUnits: number;
  readonly beamUnitsPerMeter: number;
  readonly rigidConnectionUnits: number;
}

// Internal qualification pricing intent, not a public command or proof of ownership.
export type tResourcePricingIntent =
  | { readonly kind: 'create'; readonly entryRef: iDefinitionRef; readonly configuration: unknown }
  | { readonly kind: 'connect'; readonly entryRef: iDefinitionRef }
  | {
      readonly kind: 'reconfigure';
      readonly entryRef: iDefinitionRef;
      readonly previousConfiguration: unknown;
      readonly nextConfiguration: unknown;
    }
  | { readonly kind: 'remove' }
  | { readonly kind: 'disconnect' };

// Owner-produced candidate cost, not a self-authenticating reservation or receipt.
export interface iResourcePrice {
  readonly scheduleRevision: number;
  readonly costUnits: number;
}
