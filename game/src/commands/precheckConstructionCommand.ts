import type { iDefinitionCatalog } from '../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../definitions/identity/definitionRef.types';
import {
  isDefinitionRevision,
  validateDefinitionRef,
} from '../definitions/identity/validateDefinitionId';
import type {
  iPartDefinition,
  iResolvedMount,
  iResolvedPart,
} from '../definitions/parts/partDefinition.types';
import { resolvePartDefinition } from '../definitions/parts/resolvePartDefinition';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type { tPermissionQuery } from '../participants/permissions/permission.types';
import type {
  iConstructionEndpoint,
  tConstructionCommand,
  tConstructionConfiguration,
  tConstructionMountKey,
} from './intents/constructionCommand.types';
import { acceptConstruction } from './intents/constructionCommand.types';
import type {
  iConstructionPrecheckSources,
  tConstructionPrecheckResult,
} from './constructionPrecheck.types';
import { validateCommand } from './validateCommand';

interface iCurrentPart {
  readonly definition: iPartDefinition;
  readonly resolved: iResolvedPart;
  readonly occupied: readonly tConstructionMountKey[];
}

function deny(): tConstructionPrecheckResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function permissionEndpoint(endpoint: iConstructionEndpoint) {
  return Object.freeze({
    partId: endpoint.partId,
    expectedConfigRevision: endpoint.expectedConfigRevision,
  });
}

function permissionQuery(command: tConstructionCommand): tPermissionQuery {
  const actor = { participantId: command.participantId, ruleRevision: command.ruleRevision };
  switch (command.kind) {
    case 'create':
      return Object.freeze({ ...actor, kind: command.kind, entryRef: command.payload.entryRef });
    case 'reconfigure':
    case 'remove':
      return Object.freeze({
        ...actor,
        kind: command.kind,
        partId: command.payload.partId,
        expectedConfigRevision: command.payload.expectedConfigRevision,
      });
    case 'connect':
      return Object.freeze({
        ...actor,
        kind: command.kind,
        entryRef: command.payload.entryRef,
        a: permissionEndpoint(command.payload.a),
        b: permissionEndpoint(command.payload.b),
      });
    case 'disconnect':
      return Object.freeze({
        ...actor,
        kind: command.kind,
        connectionId: command.payload.connectionId,
        expectedConnectionRevision: command.payload.expectedConnectionRevision,
      });
  }
}

function resolvePart(
  catalog: iDefinitionCatalog,
  definition: iPartDefinition,
  configuration: unknown,
): iResolvedPart | undefined {
  const resolved = resolvePartDefinition(definition, catalog.readMaterial, configuration);
  return resolved.kind === 'ok' ? resolved.value : undefined;
}

function canonicalConfiguration(
  definition: iPartDefinition,
  resolved: iResolvedPart,
): tConstructionConfiguration {
  return definition.geometry.kind === 'fixedCuboid'
    ? Object.freeze({})
    : Object.freeze({ lengthMeters: resolved.lengthMeters });
}

function readCurrentPart(
  sources: iConstructionPrecheckSources,
  partId: number,
  expectedConfigRevision: number,
): iCurrentPart | undefined {
  const fact = readDefinitionRecord(sources.readConstructionPart(partId));
  if (
    !fact ||
    !hasExactDefinitionKeys(fact, [
      'partId',
      'definitionRef',
      'configRevision',
      'configuration',
      'occupiedMountKeys',
      'incidentConnectionCount',
    ])
  )
    return undefined;
  if (
    fact.partId !== partId ||
    !isDefinitionRevision(fact.configRevision) ||
    fact.configRevision !== expectedConfigRevision
  )
    return undefined;
  const ref = validateDefinitionRef(fact.definitionRef, 'part');
  if (ref.kind === 'rejected') return undefined;
  const definition = sources.catalog.readPart(ref.value);
  if (definition.kind === 'rejected') return undefined;
  const resolved = resolvePart(sources.catalog, definition.value, fact.configuration);
  if (!resolved) return undefined;
  const keys = readDefinitionArray(fact.occupiedMountKeys, 0, 2);
  if (keys.kind === 'rejected' || fact.incidentConnectionCount !== keys.value.length)
    return undefined;
  const occupied: tConstructionMountKey[] = [];
  for (const key of keys.value) {
    if (
      (key !== 'minusX' && key !== 'plusX') ||
      occupied.includes(key) ||
      !resolved.mounts.some((mount) => mount.key === key)
    )
      return undefined;
    occupied.push(key);
  }
  return { definition: definition.value, resolved, occupied };
}

function readEntryPart(
  catalog: iDefinitionCatalog,
  ref: iDefinitionRef,
): iPartDefinition | undefined {
  const entry = catalog.readEntry(ref);
  if (entry.kind === 'rejected') return undefined;
  const definition = catalog.readPart(entry.value.definitionRef);
  return definition.kind === 'ok' ? definition.value : undefined;
}

function isRigidEntry(catalog: iDefinitionCatalog, ref: iDefinitionRef): boolean {
  const entry = catalog.readEntry(ref);
  if (entry.kind === 'rejected') return false;
  const connection = catalog.readConnection(entry.value.definitionRef);
  return connection.kind === 'ok' && connection.value.edgeKind === 'rigid';
}

function sameFrame(a: iResolvedMount | undefined, b: iResolvedMount | undefined): boolean {
  return (
    a !== undefined &&
    b !== undefined &&
    a.positionMeters.x === b.positionMeters.x &&
    a.positionMeters.y === b.positionMeters.y &&
    a.positionMeters.z === b.positionMeters.z &&
    a.rotation.x === b.rotation.x &&
    a.rotation.y === b.rotation.y &&
    a.rotation.z === b.rotation.z &&
    a.rotation.w === b.rotation.w
  );
}

function freeEndpoint(
  sources: iConstructionPrecheckSources,
  endpoint: iConstructionEndpoint,
): boolean {
  const part = readCurrentPart(sources, endpoint.partId, endpoint.expectedConfigRevision);
  return (
    part !== undefined &&
    !part.occupied.includes(endpoint.mountKey) &&
    part.resolved.mounts.some((mount) => mount.key === endpoint.mountKey)
  );
}

// A pure candidate only. No queue, debit, geometry clearance or native execution.
// Trusted owner exceptions propagate instead of being disguised as expected denial.
export function precheckConstructionCommand(
  sources: iConstructionPrecheckSources,
  input: unknown,
): tConstructionPrecheckResult {
  const validated = validateCommand(input);
  if (validated.kind === 'rejected') return validated;
  const command = validated.value;
  const permission = sources.evaluatePermission(permissionQuery(command));
  if (permission.kind !== 'allowedCandidate') return deny();

  switch (command.kind) {
    case 'create': {
      const definition = readEntryPart(sources.catalog, command.payload.entryRef);
      if (!definition) return deny();
      const resolved = resolvePart(sources.catalog, definition, command.payload.configuration);
      if (!resolved) return deny();
      return acceptConstruction(
        Object.freeze({
          ...command,
          payload: Object.freeze({
            ...command.payload,
            configuration: canonicalConfiguration(definition, resolved),
          }),
        }),
      );
    }
    case 'reconfigure': {
      const { partId, expectedConfigRevision, configuration } = command.payload;
      const current = readCurrentPart(sources, partId, expectedConfigRevision);
      if (!current) return deny();
      const next = resolvePart(sources.catalog, current.definition, configuration);
      if (!next) return deny();
      for (const key of current.occupied) {
        if (
          !sameFrame(
            current.resolved.mounts.find((mount) => mount.key === key),
            next.mounts.find((mount) => mount.key === key),
          )
        )
          return deny();
      }
      return acceptConstruction(
        Object.freeze({
          ...command,
          payload: Object.freeze({
            ...command.payload,
            configuration: canonicalConfiguration(current.definition, next),
          }),
        }),
      );
    }
    case 'connect':
      return isRigidEntry(sources.catalog, command.payload.entryRef) &&
        freeEndpoint(sources, command.payload.a) &&
        freeEndpoint(sources, command.payload.b)
        ? validated
        : deny();
    case 'disconnect':
      // Current exact edge and both endpoint permissions were checked by the owner capability.
      return validated;
    case 'remove': {
      const current = readCurrentPart(
        sources,
        command.payload.partId,
        command.payload.expectedConfigRevision,
      );
      return current && current.occupied.length === 0 ? validated : deny();
    }
  }
}
