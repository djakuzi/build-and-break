import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';
import {
  isDefinitionRevision,
  readDefinitionRole,
  validateDefinitionRef,
} from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type {
  iModePermission,
  iModePermissionRule,
  tConstructionAction,
  tModePermissionRejectionReason,
  tModePermissionResult,
} from './modePermission.types';

function reject(reason: tModePermissionRejectionReason): tModePermissionResult<never> {
  return Object.freeze({ kind: 'rejected', reason });
}

function isAction(value: unknown): value is tConstructionAction {
  return (
    value === 'create' ||
    value === 'reconfigure' ||
    value === 'connect' ||
    value === 'disconnect' ||
    value === 'remove'
  );
}

export function resolveModePermission(
  catalog: iDefinitionCatalog,
  input: unknown,
): tModePermissionResult<iModePermission> {
  const record = readDefinitionRecord(input);
  if (
    !record ||
    !hasExactDefinitionKeys(record, [
      'revision',
      'phase',
      'allowedActions',
      'allowedEntries',
      'sharedEdit',
    ])
  )
    return reject('invalidShape');
  const { revision, phase, sharedEdit } = record;
  if (
    !isDefinitionRevision(revision) ||
    (phase !== 'active' && phase !== 'closed') ||
    typeof sharedEdit !== 'boolean'
  )
    return reject('invalidValue');

  const actions = readDefinitionArray(record.allowedActions, 0, 5);
  if (actions.kind === 'rejected')
    return reject(actions.reason === 'capacity' ? 'capacity' : 'invalidShape');
  const actionSet = new Set<tConstructionAction>();
  for (const action of actions.value) {
    if (!isAction(action)) return reject('invalidValue');
    if (actionSet.has(action)) return reject('duplicateId');
    actionSet.add(action);
  }

  const entries = readDefinitionArray(record.allowedEntries, 0, 16);
  if (entries.kind === 'rejected')
    return reject(entries.reason === 'capacity' ? 'capacity' : 'invalidShape');
  const entryRefs: iDefinitionRef[] = [];
  const entryIds = new Set<string>();
  for (const inputRef of entries.value) {
    const ref = validateDefinitionRef(inputRef, 'entry');
    if (ref.kind === 'rejected')
      return reject(ref.reason === 'invalidShape' ? 'invalidShape' : 'invalidValue');
    if (entryIds.has(ref.value.id)) return reject('duplicateId');
    entryIds.add(ref.value.id);
    entryRefs.push(ref.value);
  }
  for (const ref of entryRefs)
    if (catalog.readEntry(ref).kind === 'rejected') return reject('definitionRejected');

  const rule: iModePermissionRule = Object.freeze({
    revision,
    phase,
    sharedEdit,
    allowedActions: Object.freeze([...actionSet]),
    allowedEntries: Object.freeze(entryRefs),
  });

  const value: iModePermission = Object.freeze({
    rule,
    allows(expectedRevision: unknown, action: unknown, entryRef?: unknown): boolean {
      if (
        !isDefinitionRevision(expectedRevision) ||
        expectedRevision !== rule.revision ||
        rule.phase !== 'active' ||
        !isAction(action) ||
        !actionSet.has(action)
      )
        return false;
      if (action !== 'create' && action !== 'connect') return entryRef === undefined;
      const ref = validateDefinitionRef(entryRef, 'entry');
      if (ref.kind === 'rejected') return false;
      if (
        !rule.allowedEntries.some(
          (allowed) => allowed.id === ref.value.id && allowed.revision === ref.value.revision,
        )
      )
        return false;
      const entry = catalog.readEntry(ref.value);
      if (entry.kind === 'rejected') return false;
      const target = entry.value.definitionRef;
      if (action === 'create')
        return readDefinitionRole(target.id) === 'part' && catalog.readPart(target).kind === 'ok';
      if (readDefinitionRole(target.id) !== 'connection') return false;
      const connection = catalog.readConnection(target);
      return connection.kind === 'ok' && connection.value.edgeKind === 'rigid';
    },
  });
  return Object.freeze({ kind: 'ok', value });
}
