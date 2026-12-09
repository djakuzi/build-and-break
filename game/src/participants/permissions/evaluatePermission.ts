import {
  isDefinitionRevision,
  validateDefinitionRef,
} from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type {
  iPermissionEndpoint,
  iPermissionSources,
  tPermissionDecision,
  tPermissionQuery,
} from './permission.types';

function deny(): tPermissionDecision {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function allow(): tPermissionDecision {
  return Object.freeze({ kind: 'allowedCandidate' });
}

function readEndpoint(input: unknown): iPermissionEndpoint | undefined {
  const record = readDefinitionRecord(input);
  if (!record || !hasExactDefinitionKeys(record, ['partId', 'expectedConfigRevision']))
    return undefined;
  const { partId, expectedConfigRevision } = record;
  if (!isDefinitionRevision(partId) || !isDefinitionRevision(expectedConfigRevision))
    return undefined;
  return { partId, expectedConfigRevision };
}

function readQuery(input: unknown): tPermissionQuery | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  const { kind, participantId, ruleRevision } = record;
  if (!isDefinitionRevision(participantId) || !isDefinitionRevision(ruleRevision)) return undefined;
  const common = ['kind', 'participantId', 'ruleRevision'];
  const actor = { participantId, ruleRevision };
  if (kind === 'create' || kind === 'connect') {
    const keys = kind === 'create' ? ['entryRef'] : ['entryRef', 'a', 'b'];
    if (!hasExactDefinitionKeys(record, [...common, ...keys])) return undefined;
    const entry = validateDefinitionRef(record.entryRef, 'entry');
    if (entry.kind === 'rejected') return undefined;
    if (kind === 'create') return { ...actor, kind, entryRef: entry.value };
    const a = readEndpoint(record.a);
    const b = readEndpoint(record.b);
    if (!a || !b || a.partId === b.partId) return undefined;
    return { ...actor, kind, entryRef: entry.value, a, b };
  }
  if (kind === 'reconfigure' || kind === 'remove') {
    if (!hasExactDefinitionKeys(record, [...common, 'partId', 'expectedConfigRevision']))
      return undefined;
    const { partId, expectedConfigRevision } = record;
    if (!isDefinitionRevision(partId) || !isDefinitionRevision(expectedConfigRevision))
      return undefined;
    return { ...actor, kind, partId, expectedConfigRevision };
  }
  if (kind === 'disconnect') {
    if (!hasExactDefinitionKeys(record, [...common, 'connectionId', 'expectedConnectionRevision']))
      return undefined;
    const { connectionId, expectedConnectionRevision } = record;
    if (!isDefinitionRevision(connectionId) || !isDefinitionRevision(expectedConnectionRevision))
      return undefined;
    return { ...actor, kind, connectionId, expectedConnectionRevision };
  }
  return undefined;
}

function permitsPart(
  sources: iPermissionSources,
  participantId: number,
  partId: number,
  expectedConfigRevision?: number,
): boolean {
  const fact = readDefinitionRecord(sources.readPart(partId));
  if (
    !fact ||
    !hasExactDefinitionKeys(fact, ['partId', 'ownerId', 'definitionRef', 'configRevision'])
  )
    return false;
  const { ownerId, configRevision } = fact;
  if (
    fact.partId !== partId ||
    !isDefinitionRevision(ownerId) ||
    !sources.roster.hasParticipant(ownerId) ||
    !isDefinitionRevision(configRevision) ||
    (expectedConfigRevision !== undefined && configRevision !== expectedConfigRevision)
  )
    return false;
  const ref = validateDefinitionRef(fact.definitionRef, 'part');
  if (ref.kind === 'rejected' || sources.catalog.readPart(ref.value).kind !== 'ok') return false;
  return ownerId === participantId || sources.mode.rule.sharedEdit === true;
}

function permitsDisconnect(
  sources: iPermissionSources,
  participantId: number,
  connectionId: number,
  expectedConnectionRevision: number,
): boolean {
  const fact = readDefinitionRecord(sources.readConnection(connectionId));
  if (
    !fact ||
    !hasExactDefinitionKeys(fact, [
      'connectionId',
      'revision',
      'edgeKind',
      'definitionRef',
      'aPartId',
      'bPartId',
    ])
  )
    return false;
  const { aPartId, bPartId, revision, edgeKind } = fact;
  if (
    fact.connectionId !== connectionId ||
    !isDefinitionRevision(revision) ||
    revision !== expectedConnectionRevision ||
    edgeKind !== 'rigid' ||
    !isDefinitionRevision(aPartId) ||
    !isDefinitionRevision(bPartId) ||
    aPartId === bPartId
  )
    return false;
  const ref = validateDefinitionRef(fact.definitionRef, 'connection');
  if (ref.kind === 'rejected') return false;
  const definition = sources.catalog.readConnection(ref.value);
  if (definition.kind !== 'ok' || definition.value.edgeKind !== 'rigid') return false;
  return (
    permitsPart(sources, participantId, aPartId) && permitsPart(sources, participantId, bPartId)
  );
}

// Pure candidate evaluation, with no queue, mutation, debit or native operation.
// Trusted owner read failures propagate; do not disguise integrity faults as permission denials.
export function evaluatePermission(
  sources: iPermissionSources,
  input: unknown,
): tPermissionDecision {
  const query = readQuery(input);
  if (!query || !sources.roster.hasParticipant(query.participantId)) return deny();
  const { participantId, ruleRevision, kind } = query;
  const entryRef = kind === 'create' || kind === 'connect' ? query.entryRef : undefined;
  if (!sources.mode.allows(ruleRevision, kind, entryRef)) return deny();

  switch (query.kind) {
    case 'create':
      return allow();
    case 'reconfigure':
    case 'remove':
      return permitsPart(sources, participantId, query.partId, query.expectedConfigRevision)
        ? allow()
        : deny();
    case 'connect':
      return permitsPart(sources, participantId, query.a.partId, query.a.expectedConfigRevision) &&
        permitsPart(sources, participantId, query.b.partId, query.b.expectedConfigRevision)
        ? allow()
        : deny();
    case 'disconnect':
      return permitsDisconnect(
        sources,
        participantId,
        query.connectionId,
        query.expectedConnectionRevision,
      )
        ? allow()
        : deny();
  }
}
