import type {
  iConstructionPose,
  tConstructionConfiguration,
} from '../../commands/intents/constructionCommand.types';
import { validateConstructionPose } from '../../commands/validateConstructionPose';
import type { iDefinitionRef, tDefinitionRole } from '../../definitions/identity/definitionRef.types';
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
  iBlueprintEndpoint,
  iBlueprintPart,
  iBlueprintRigidConnection,
  iPortableBlueprint,
} from './portableBlueprint.types';

const MAX_PARTS = 8;
const MAX_CONNECTIONS = 8;
const HEADER_CHARGE = 512;
const PART_CHARGE = 1024;
const CONNECTION_CHARGE = 512;
const MAX_CHARGE = 12800;

// Shape-only internal preparation is not a compatible Blueprint result.
export interface iPreparedBlueprintData {
  readonly parts: readonly iBlueprintPart[];
  readonly connections: readonly iBlueprintRigidConnection[];
}

function exact(input: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  const record = readDefinitionRecord(input);
  return record && hasExactDefinitionKeys(record, keys) ? record : undefined;
}

function copyRef(input: unknown, role: tDefinitionRole): iDefinitionRef | undefined {
  const result = validateDefinitionRef(input, role);
  return result.kind === 'ok' ? result.value : undefined;
}

function copyConfiguration(input: unknown): tConstructionConfiguration | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  if (hasExactDefinitionKeys(record, [])) return Object.freeze({});
  if (!hasExactDefinitionKeys(record, ['lengthMeters'])) return undefined;
  const lengthMeters = record.lengthMeters;
  if (
    typeof lengthMeters !== 'number' ||
    !Number.isFinite(lengthMeters) ||
    lengthMeters < 0.1 ||
    lengthMeters > 5
  )
    return undefined;
  return Object.freeze({ lengthMeters });
}

function canonicalZero(value: number): number {
  return value === 0 ? 0 : value;
}

function copyPose(input: unknown): iConstructionPose | undefined {
  const record = exact(input, ['positionMeters', 'rotation']);
  if (!record) return undefined;
  const position = exact(record.positionMeters, ['x', 'y', 'z']);
  const rotation = exact(record.rotation, ['x', 'y', 'z', 'w']);
  if (!position || !rotation) return undefined;
  const { x, y, z, w } = rotation;
  if (
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    typeof z !== 'number' ||
    typeof w !== 'number'
  )
    return undefined;
  // Validate a local descriptor snapshot, never re-read the input pose.
  const checked = validateConstructionPose({ positionMeters: position, rotation });
  if (checked.kind !== 'ok') return undefined;
  const p = checked.value.positionMeters;
  // Preserve already canonical components; normalize other accepted values once.
  const q = Math.abs(Math.hypot(x, y, z, w) - 1) <= 1e-12
    ? { x, y, z, w }
    : checked.value.rotation;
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

function copyPart(input: unknown): iBlueprintPart | undefined {
  const record = exact(input, [
    'localPartId',
    'definitionRef',
    'materialRef',
    'configuration',
    'blueprintFromPart',
  ]);
  if (!record || !isDefinitionRevision(record.localPartId)) return undefined;
  const definitionRef = copyRef(record.definitionRef, 'part');
  const materialRef = copyRef(record.materialRef, 'material');
  const configuration = copyConfiguration(record.configuration);
  const blueprintFromPart = copyPose(record.blueprintFromPart);
  if (!definitionRef || !materialRef || !configuration || !blueprintFromPart) return undefined;
  return Object.freeze({
    localPartId: record.localPartId,
    definitionRef,
    materialRef,
    configuration,
    blueprintFromPart,
  });
}

function copyEndpoint(input: unknown): iBlueprintEndpoint | undefined {
  const record = exact(input, ['localPartId', 'mountKey']);
  if (
    !record ||
    !isDefinitionRevision(record.localPartId) ||
    (record.mountKey !== 'minusX' && record.mountKey !== 'plusX')
  )
    return undefined;
  return Object.freeze({ localPartId: record.localPartId, mountKey: record.mountKey });
}

function copyConnection(input: unknown): iBlueprintRigidConnection | undefined {
  const record = exact(input, ['kind', 'localConnectionId', 'definitionRef', 'a', 'b']);
  if (!record || record.kind !== 'rigid' || !isDefinitionRevision(record.localConnectionId))
    return undefined;
  const definitionRef = copyRef(record.definitionRef, 'connection');
  const a = copyEndpoint(record.a);
  const b = copyEndpoint(record.b);
  if (!definitionRef || !a || !b) return undefined;
  return Object.freeze({
    kind: 'rigid',
    localConnectionId: record.localConnectionId,
    definitionRef,
    a,
    b,
  });
}

// B-A: check both array bounds, then copy every supported leaf before catalog use.
export function prepareBlueprintData(input: unknown): iPreparedBlueprintData | undefined {
  const record = exact(input, ['schemaVersion', 'parts', 'connections']);
  if (!record || record.schemaVersion !== 1) return undefined;
  const partInput = readDefinitionArray(record.parts, 1, MAX_PARTS);
  const connectionInput = readDefinitionArray(record.connections, 0, MAX_CONNECTIONS);
  if (partInput.kind !== 'ok' || connectionInput.kind !== 'ok') return undefined;
  const parts: iBlueprintPart[] = [];
  const connections: iBlueprintRigidConnection[] = [];
  const partIds = new Set<number>();
  const connectionIds = new Set<number>();
  for (const value of partInput.value) {
    const part = copyPart(value);
    if (!part || partIds.has(part.localPartId)) return undefined;
    partIds.add(part.localPartId);
    parts.push(part);
  }
  for (const value of connectionInput.value) {
    const connection = copyConnection(value);
    if (!connection || connectionIds.has(connection.localConnectionId)) return undefined;
    connectionIds.add(connection.localConnectionId);
    connections.push(connection);
  }
  parts.sort((a, b) => a.localPartId - b.localPartId);
  connections.sort((a, b) => a.localConnectionId - b.localConnectionId);
  return Object.freeze({ parts: Object.freeze(parts), connections: Object.freeze(connections) });
}

// Logical retained charge only, not actual heap or network frame size.
export function blueprintCharge(parts: number, connections: number): number | undefined {
  if (
    !Number.isSafeInteger(parts) ||
    parts < 1 ||
    parts > MAX_PARTS ||
    !Number.isSafeInteger(connections) ||
    connections < 0 ||
    connections > MAX_CONNECTIONS
  )
    return undefined;
  const charge = HEADER_CHARGE + parts * PART_CHARGE + connections * CONNECTION_CHARGE;
  return Number.isSafeInteger(charge) && charge <= MAX_CHARGE ? charge : undefined;
}

function fitsOwned(
  value: iPortableBlueprint | iBlueprintPart | iBlueprintRigidConnection,
  cap: number,
): boolean {
  const json = JSON.stringify(value);
  if (typeof json !== 'string' || json.length > cap) return false;
  for (let i = 0; i < json.length; i++) {
    if (json.charCodeAt(i) > 127) return false;
  }
  return true;
}

// B-E: internal finish for owned data only, after the caller proves closure.
// This function is not a validator for an arbitrary structurally typed value.
export function finishBlueprintData(data: iPreparedBlueprintData): iPortableBlueprint | undefined {
  const charge = blueprintCharge(data.parts.length, data.connections.length);
  if (charge === undefined) return undefined;
  const empty: iPortableBlueprint = Object.freeze({
    schemaVersion: 1,
    parts: Object.freeze([]),
    connections: Object.freeze([]),
  });
  const delimiters = MAX_PARTS - 1 + MAX_CONNECTIONS - 1;
  if (!fitsOwned(empty, HEADER_CHARGE - delimiters)) return undefined;
  if (
    data.parts.some((part) => !fitsOwned(part, PART_CHARGE)) ||
    data.connections.some((connection) => !fitsOwned(connection, CONNECTION_CHARGE))
  )
    return undefined;
  const value: iPortableBlueprint = Object.freeze({
    schemaVersion: 1,
    parts: data.parts,
    connections: data.connections,
  });
  return fitsOwned(value, charge) ? value : undefined;
}
