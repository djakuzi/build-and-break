import { isDefinitionRevision } from '../../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../../definitions/validation/validateDefinition';
import type {
  iResourceAccount,
  iResourceAccountRegistry,
  tResourcePolicy,
  tResourceResult,
} from './resourceAccount.types';
import { acceptResource, isResourceUnits, rejectResource } from './resourceAccount.types';

function validatePolicy(input: unknown): tResourceResult<tResourcePolicy> {
  const record = readDefinitionRecord(input);
  if (!record || !Object.hasOwn(record, 'kind')) return rejectResource('invalidShape');
  if (record.kind === 'unlimitedConstruction') {
    if (!hasExactDefinitionKeys(record, ['kind'])) return rejectResource('invalidShape');
    return acceptResource(Object.freeze({ kind: 'unlimitedConstruction' }));
  }
  if (record.kind !== 'finiteConstructionBudget') return rejectResource('unsupportedKind');
  if (!hasExactDefinitionKeys(record, ['kind', 'limitUnits', 'spentUnits']))
    return rejectResource('invalidShape');
  const { limitUnits, spentUnits } = record;
  if (!isResourceUnits(limitUnits) || !isResourceUnits(spentUnits) || spentUnits > limitUnits)
    return rejectResource('invalidValue');
  return acceptResource(
    Object.freeze({ kind: 'finiteConstructionBudget', limitUnits, spentUnits }),
  );
}

function validateAccount(input: unknown): tResourceResult<iResourceAccount> {
  const record = readDefinitionRecord(input);
  if (!record || !hasExactDefinitionKeys(record, ['participantId', 'revision', 'policy']))
    return rejectResource('invalidShape');
  const { participantId, revision } = record;
  if (!isDefinitionRevision(participantId) || !isDefinitionRevision(revision))
    return rejectResource('invalidValue');
  const policy = validatePolicy(record.policy);
  if (policy.kind === 'rejected') return policy;
  return acceptResource(Object.freeze({ participantId, revision, policy: policy.value }));
}

// Immutable snapshot of accounts for a supplied roster; not a membership authority.
export function createResourceAccountRegistry(
  roster: unknown,
  accounts: unknown,
): tResourceResult<iResourceAccountRegistry> {
  const members = readDefinitionArray(roster, 1, 2);
  if (members.kind === 'rejected')
    return rejectResource(
      members.reason === 'capacity'
        ? 'capacity'
        : members.reason === 'invalidValue'
          ? 'invalidValue'
          : 'invalidShape',
    );
  const ids = new Set<number>();
  for (const id of members.value) {
    if (!isDefinitionRevision(id)) return rejectResource('invalidValue');
    if (ids.has(id)) return rejectResource('duplicateId');
    ids.add(id);
  }
  const supplied = readDefinitionArray(accounts, 1, 2);
  if (supplied.kind === 'rejected')
    return rejectResource(
      supplied.reason === 'capacity'
        ? 'capacity'
        : supplied.reason === 'invalidValue'
          ? 'invalidValue'
          : 'invalidShape',
    );
  const index = new Map<number, iResourceAccount>();
  for (const input of supplied.value) {
    const account = validateAccount(input);
    if (account.kind === 'rejected') return account;
    const id = account.value.participantId;
    if (!ids.has(id)) return rejectResource('invalidValue');
    if (index.has(id)) return rejectResource('duplicateId');
    index.set(id, account.value);
  }
  if (index.size !== ids.size) return rejectResource('missingAccount');
  const ordered = [...index.values()].sort((a, b) => a.participantId - b.participantId);
  const registry: iResourceAccountRegistry = Object.freeze({
    accounts: Object.freeze(ordered),
    readAccount(participantId: unknown) {
      if (!isDefinitionRevision(participantId)) return rejectResource('invalidValue');
      const account = index.get(participantId);
      return account ? acceptResource(account) : rejectResource('missingAccount');
    },
  });
  return acceptResource(registry);
}
