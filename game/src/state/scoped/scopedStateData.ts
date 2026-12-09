import type {
  iConstructionPose,
  tConstructionConfiguration,
} from '../../commands/intents/constructionCommand.types';
import { validateConstructionPose } from '../../commands/validateConstructionPose';
import type {
  iDefinitionRef,
  tDefinitionRole,
} from '../../definitions/identity/definitionRef.types';
import {
  isDefinitionRevision,
  validateDefinitionRef,
} from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type {
  iScopedCompatibility,
  iScopedConnection,
  iScopedEndpoint,
  iScopedHeader,
  iScopedPart,
  iScopedSourceHeader,
  iScopedSourcePartConfig,
  tScopedEnergy,
  tScopedLogic,
} from './scopedState.types';

// Shared representational checks only. Undefined denotes ordinary invalid data;
// callers distinguish trusted source corruption from untrusted input rejection.
export const SCOPED_MAX_PARTS = 8;
export const SCOPED_MAX_CONNECTIONS = 8;
export const SCOPED_HEADER_CHARGE = 512;
export const SCOPED_PART_CHARGE = 1024;
export const SCOPED_CONNECTION_CHARGE = 512;
export const SCOPED_MAX_CHARGE = 12800;

type tCopyMode = 'projection' | 'inbound';

function exact(input: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  const record = readDefinitionRecord(input);
  return record && hasExactDefinitionKeys(record, keys) ? record : undefined;
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function tick(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0)
  );
}

function canonicalZero(value: number): number {
  return value === 0 ? 0 : value;
}

function validZero(value: number, mode: tCopyMode): boolean {
  return mode === 'projection' || !Object.is(value, -0);
}

export function copyScopedRef(input: unknown, role: tDefinitionRole): iDefinitionRef | undefined {
  const result = validateDefinitionRef(input, role);
  return result.kind === 'ok' ? result.value : undefined;
}

export function sameScopedRef(a: iDefinitionRef, b: iDefinitionRef): boolean {
  return a.id === b.id && a.revision === b.revision;
}

export function copyScopedCompatibility(input: unknown): iScopedCompatibility | undefined {
  const record = exact(input, ['catalogRevision', 'ruleRevision', 'worldConfigRevision']);
  if (!record) return undefined;
  const { catalogRevision, ruleRevision, worldConfigRevision } = record;
  if (
    !isDefinitionRevision(catalogRevision) ||
    !isDefinitionRevision(ruleRevision) ||
    !isDefinitionRevision(worldConfigRevision)
  )
    return undefined;
  return Object.freeze({ catalogRevision, ruleRevision, worldConfigRevision });
}

export function sameScopedCompatibility(a: iScopedCompatibility, b: iScopedCompatibility): boolean {
  return (
    a.catalogRevision === b.catalogRevision &&
    a.ruleRevision === b.ruleRevision &&
    a.worldConfigRevision === b.worldConfigRevision
  );
}

export function copyScopedSourceHeader(input: unknown): iScopedSourceHeader | undefined {
  const record = exact(input, ['completedTick', 'compatibility']);
  if (!record || !tick(record.completedTick)) return undefined;
  const compatibility = copyScopedCompatibility(record.compatibility);
  return compatibility
    ? Object.freeze({ completedTick: record.completedTick, compatibility })
    : undefined;
}

// The enclosing document's exact six keys are checked here, before any array
// traversal or definition access. Only the four header keys are returned.
export function readScopedDocumentInput(input: unknown):
  | {
      readonly header: iScopedHeader;
      readonly parts: readonly unknown[];
      readonly connections: readonly unknown[];
    }
  | undefined {
  const record = exact(input, [
    'schemaVersion',
    'participantId',
    'completedTick',
    'compatibility',
    'parts',
    'connections',
  ]);
  if (
    !record ||
    record.schemaVersion !== 1 ||
    !isDefinitionRevision(record.participantId) ||
    !tick(record.completedTick)
  )
    return undefined;
  const compatibility = copyScopedCompatibility(record.compatibility);
  if (!compatibility) return undefined;
  const parts = readDefinitionArray(record.parts, 0, SCOPED_MAX_PARTS);
  const connections = readDefinitionArray(record.connections, 0, SCOPED_MAX_CONNECTIONS);
  if (parts.kind !== 'ok' || connections.kind !== 'ok') return undefined;
  return Object.freeze({
    header: Object.freeze({
      schemaVersion: 1 as const,
      participantId: record.participantId,
      completedTick: record.completedTick,
      compatibility,
    }),
    parts: parts.value,
    connections: connections.value,
  });
}

export function copyScopedIds(input: unknown, max: number): readonly number[] | undefined {
  const result = readDefinitionArray(input, 0, max);
  if (result.kind !== 'ok') return undefined;
  const ids = new Set<number>();
  for (const id of result.value) {
    if (!isDefinitionRevision(id) || ids.has(id)) return undefined;
    ids.add(id);
  }
  return Object.freeze([...ids].sort((a, b) => a - b));
}

// Only the exact shape and representational range are checked here.
// Definition closure must separately require the actual explicit choice.
export function copyScopedConfiguration(input: unknown): tConstructionConfiguration | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  if (hasExactDefinitionKeys(record, [])) return Object.freeze({});
  if (!hasExactDefinitionKeys(record, ['lengthMeters'])) return undefined;
  const lengthMeters = record.lengthMeters;
  if (!finite(lengthMeters) || lengthMeters < 0.1 || lengthMeters > 5) return undefined;
  return Object.freeze({ lengthMeters });
}

export function copyScopedSourcePartConfig(input: unknown): iScopedSourcePartConfig | undefined {
  const record = exact(input, ['definitionRef', 'materialRef', 'configRevision', 'configuration']);
  if (!record || !isDefinitionRevision(record.configRevision)) return undefined;
  const definitionRef = copyScopedRef(record.definitionRef, 'part');
  const materialRef = copyScopedRef(record.materialRef, 'material');
  const configuration = copyScopedConfiguration(record.configuration);
  if (!definitionRef || !materialRef || !configuration) return undefined;
  return Object.freeze({
    definitionRef,
    materialRef,
    configRevision: record.configRevision,
    configuration,
  });
}

export function copyScopedPose(input: unknown, mode: tCopyMode): iConstructionPose | undefined {
  if (mode === 'projection') {
    const result = validateConstructionPose(input);
    if (result.kind !== 'ok') return undefined;
    const { positionMeters: p, rotation: q } = result.value;
    return Object.freeze({
      positionMeters: Object.freeze({
        x: canonicalZero(p.x),
        y: canonicalZero(p.y),
        z: canonicalZero(p.z),
      }),
      rotation: Object.freeze({
        x: canonicalZero(q.x),
        y: canonicalZero(q.y),
        z: canonicalZero(q.z),
        w: canonicalZero(q.w),
      }),
    });
  }

  // Check and copy exact inbound components without retaining the validator's
  // normalized quaternion. The candidate must already be canonical.
  const record = exact(input, ['positionMeters', 'rotation']);
  if (!record) return undefined;
  const p = exact(record.positionMeters, ['x', 'y', 'z']);
  const q = exact(record.rotation, ['x', 'y', 'z', 'w']);
  if (!p || !q) return undefined;
  const { x, y, z } = p;
  const { x: qx, y: qy, z: qz, w: qw } = q;
  if (
    !finite(x) ||
    !finite(y) ||
    !finite(z) ||
    !finite(qx) ||
    !finite(qy) ||
    !finite(qz) ||
    !finite(qw)
  )
    return undefined;
  if ([x, y, z, qx, qy, qz, qw].some((value) => Object.is(value, -0))) return undefined;
  if (Math.abs(Math.hypot(qx, qy, qz, qw) - 1) > 1e-12) return undefined;
  const owned = Object.freeze({
    positionMeters: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: qx, y: qy, z: qz, w: qw }),
  });
  return validateConstructionPose(owned).kind === 'ok' ? owned : undefined;
}

export function copyScopedEnergy(input: unknown, mode: tCopyMode): tScopedEnergy | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  if (record.kind === 'unavailable' && hasExactDefinitionKeys(record, ['kind']))
    return Object.freeze({ kind: 'unavailable' });
  if (record.kind !== 'known' || !hasExactDefinitionKeys(record, ['kind', 'value']))
    return undefined;
  const value = exact(record.value, ['chargeJ', 'capacityJ']);
  if (!value) return undefined;
  const { chargeJ, capacityJ } = value;
  if (
    !finite(chargeJ) ||
    !finite(capacityJ) ||
    chargeJ < 0 ||
    chargeJ > capacityJ ||
    capacityJ > 1000000 ||
    !validZero(chargeJ, mode) ||
    !validZero(capacityJ, mode)
  )
    return undefined;
  return Object.freeze({
    kind: 'known',
    value: Object.freeze({ chargeJ: canonicalZero(chargeJ), capacityJ: canonicalZero(capacityJ) }),
  });
}

export function copyScopedLogic(input: unknown): tScopedLogic | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  if (record.kind === 'unavailable' && hasExactDefinitionKeys(record, ['kind']))
    return Object.freeze({ kind: 'unavailable' });
  if (record.kind !== 'known' || !hasExactDefinitionKeys(record, ['kind', 'value']))
    return undefined;
  const value = exact(record.value, ['enabled']);
  if (!value || typeof value.enabled !== 'boolean') return undefined;
  return Object.freeze({ kind: 'known', value: Object.freeze({ enabled: value.enabled }) });
}

export function copyScopedPart(input: unknown): iScopedPart | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  const keys = [
    'kind',
    'partId',
    'definitionRef',
    'configRevision',
    'configuration',
    'worldFromPart',
  ];
  const hasEnergy = Object.hasOwn(record, 'energy');
  const hasLogic = Object.hasOwn(record, 'logic');
  if (hasEnergy) keys.push('energy');
  if (hasLogic) keys.push('logic');
  if (
    !hasExactDefinitionKeys(record, keys) ||
    record.kind !== 'part' ||
    !isDefinitionRevision(record.partId) ||
    !isDefinitionRevision(record.configRevision)
  )
    return undefined;
  const definitionRef = copyScopedRef(record.definitionRef, 'part');
  const configuration = copyScopedConfiguration(record.configuration);
  const worldFromPart = copyScopedPose(record.worldFromPart, 'inbound');
  if (!definitionRef || !configuration || !worldFromPart) return undefined;
  const energy = hasEnergy ? copyScopedEnergy(record.energy, 'inbound') : undefined;
  const logic = hasLogic ? copyScopedLogic(record.logic) : undefined;
  if ((hasEnergy && !energy) || (hasLogic && !logic)) return undefined;
  // Only copied permitted leaves; never spread the input record.
  return Object.freeze({
    kind: 'part',
    partId: record.partId,
    definitionRef,
    configRevision: record.configRevision,
    configuration,
    worldFromPart,
    ...(energy === undefined ? {} : { energy }),
    ...(logic === undefined ? {} : { logic }),
  });
}

function copyEndpoint(input: unknown): iScopedEndpoint | undefined {
  const record = exact(input, ['partId', 'mountKey']);
  if (
    !record ||
    !isDefinitionRevision(record.partId) ||
    (record.mountKey !== 'minusX' && record.mountKey !== 'plusX')
  )
    return undefined;
  return Object.freeze({ partId: record.partId, mountKey: record.mountKey });
}

function copyConnectionRecord(
  record: Record<string, unknown>,
  connectionId: number,
): iScopedConnection | undefined {
  if (record.kind !== 'rigid' || !isDefinitionRevision(record.revision)) return undefined;
  const definitionRef = copyScopedRef(record.definitionRef, 'connection');
  const a = copyEndpoint(record.a);
  const b = copyEndpoint(record.b);
  if (!definitionRef || !a || !b || a.partId === b.partId) return undefined;
  return Object.freeze({
    kind: 'rigid',
    connectionId,
    definitionRef,
    revision: record.revision,
    a,
    b,
  });
}

export function copyScopedSourceConnection(
  connectionId: number,
  input: unknown,
): iScopedConnection | undefined {
  if (!isDefinitionRevision(connectionId)) return undefined;
  const record = exact(input, ['kind', 'definitionRef', 'revision', 'a', 'b']);
  return record ? copyConnectionRecord(record, connectionId) : undefined;
}

export function copyScopedConnection(input: unknown): iScopedConnection | undefined {
  const record = exact(input, ['kind', 'connectionId', 'definitionRef', 'revision', 'a', 'b']);
  if (!record || !isDefinitionRevision(record.connectionId)) return undefined;
  return copyConnectionRecord(record, record.connectionId);
}
