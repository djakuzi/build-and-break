import { isDefinitionRevision } from '../../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../../definitions/validation/validateDefinition';
import type {
  iResourceAccount,
  tResourcePolicy,
  tResourceResult,
} from '../account/resourceAccount.types';
import { acceptResource, isResourceUnits, rejectResource } from '../account/resourceAccount.types';
import type { iResourcePlan } from './resourcePlan.types';

// No mutation, reservation, commit or proof of authorization. Account and schedule revision
// are trusted current owner facts. Prices must originate from the owner pricing operation.
export function prepareResourcePlan(
  account: iResourceAccount,
  expectedRevision: unknown,
  scheduleRevision: number,
  prices: unknown,
): tResourceResult<iResourcePlan> {
  if (!isDefinitionRevision(expectedRevision)) return rejectResource('invalidValue');
  if (expectedRevision !== account.revision) return rejectResource('revisionMismatch');
  if (!isDefinitionRevision(scheduleRevision)) return rejectResource('invalidValue');
  const supplied = readDefinitionArray(prices, 1, 16);
  if (supplied.kind === 'rejected')
    return rejectResource(
      supplied.reason === 'capacity'
        ? 'capacity'
        : supplied.reason === 'invalidValue'
          ? 'invalidValue'
          : 'invalidShape',
    );

  let totalCostUnits = 0;
  for (const input of supplied.value) {
    const record = readDefinitionRecord(input);
    if (!record || !hasExactDefinitionKeys(record, ['scheduleRevision', 'costUnits']))
      return rejectResource('invalidShape');
    if (!isDefinitionRevision(record.scheduleRevision) || !isResourceUnits(record.costUnits))
      return rejectResource('invalidValue');
    if (record.scheduleRevision !== scheduleRevision) return rejectResource('revisionMismatch');
    if (record.costUnits > Number.MAX_SAFE_INTEGER - totalCostUnits)
      return rejectResource('overflow');
    totalCostUnits += record.costUnits;
  }

  let revision = account.revision;
  let policy: tResourcePolicy;
  if (account.policy.kind === 'unlimitedConstruction') {
    policy = Object.freeze({ kind: 'unlimitedConstruction' });
  } else {
    const { limitUnits, spentUnits } = account.policy;
    const remaining = limitUnits - spentUnits;
    if (totalCostUnits > remaining) return rejectResource('insufficientBudget');
    if (totalCostUnits > 0) {
      if (revision === Number.MAX_SAFE_INTEGER) return rejectResource('overflow');
      revision += 1;
    }
    policy = Object.freeze({
      kind: 'finiteConstructionBudget',
      limitUnits,
      spentUnits: spentUnits + totalCostUnits,
    });
  }
  const nextAccount: iResourceAccount = Object.freeze({
    participantId: account.participantId,
    revision,
    policy,
  });
  return acceptResource(
    Object.freeze({
      participantId: account.participantId,
      expectedRevision,
      scheduleRevision,
      totalCostUnits,
      nextAccount,
    }),
  );
}
