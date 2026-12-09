import type { iResourceAccount } from '../account/resourceAccount.types';

export interface iResourcePlan {
  readonly participantId: number;
  readonly expectedRevision: number;
  readonly scheduleRevision: number;
  readonly totalCostUnits: number;
  readonly nextAccount: iResourceAccount;
}
