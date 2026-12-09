import type { tConstructionMountKey } from '../../commands/intents/constructionCommand.types';
import type {
  iDefinitionRef,
  tDefinitionResult,
} from '../../definitions/identity/definitionRef.types';
import { acceptDefinition, rejectDefinition } from '../../definitions/identity/definitionRef.types';
import { resolvePartDefinition } from '../../definitions/parts/resolvePartDefinition';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
  validateConnectionDefinition,
  validateMaterialDefinition,
  validatePartDefinition,
} from '../../definitions/validation/validateDefinition';
import type {
  iBlueprintEndpoint,
  iBlueprintPart,
  tBlueprintCatalog,
  tPortableBlueprintResult,
} from './portableBlueprint.types';
import type { iPreparedBlueprintData } from './portableBlueprintData';
import { finishBlueprintData, prepareBlueprintData } from './portableBlueprintData';

function invalid(): tPortableBlueprintResult {
  return Object.freeze({ kind: 'rejected', reason: 'invalidBlueprint' });
}

function integrityFault(): never {
  throw new Error('Invalid portable Blueprint catalog integrity');
}

function sameRef(a: iDefinitionRef, b: iDefinitionRef): boolean {
  return a.id === b.id && a.revision === b.revision;
}

function readCompatible<T extends { readonly ref: iDefinitionRef }>(
  input: unknown,
  ref: iDefinitionRef,
  validate: (input: unknown) => tDefinitionResult<T>,
): T | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return integrityFault();
  if (record.kind === 'rejected') {
    if (
      !hasExactDefinitionKeys(record, ['kind', 'reason']) ||
      (record.reason !== 'missingReference' && record.reason !== 'revisionMismatch')
    )
      return integrityFault();
    return undefined;
  }
  if (record.kind !== 'ok' || !hasExactDefinitionKeys(record, ['kind', 'value']))
    return integrityFault();
  const checked = validate(record.value);
  if (checked.kind !== 'ok' || !sameRef(checked.value.ref, ref)) return integrityFault();
  return checked.value;
}

// B-B: every local graph contradiction precedes even reading catalog properties.
function graphPreflight(data: iPreparedBlueprintData): boolean {
  const occupied = new Map<number, Set<tConstructionMountKey>>();
  for (const part of data.parts) occupied.set(part.localPartId, new Set());

  function reserve(endpoint: iBlueprintEndpoint): boolean {
    const mounts = occupied.get(endpoint.localPartId);
    if (!mounts || mounts.has(endpoint.mountKey)) return false;
    mounts.add(endpoint.mountKey);
    return true;
  }

  for (const connection of data.connections) {
    if (
      connection.a.localPartId === connection.b.localPartId ||
      !reserve(connection.a) ||
      !reserve(connection.b)
    )
      return false;
  }
  return true;
}

type tResolvedMounts = ReadonlySet<tConstructionMountKey>;

function positive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

// B-C: exact static part and material dependency, not placement permission.
function resolveMounts(
  catalog: tBlueprintCatalog,
  part: iBlueprintPart,
): tResolvedMounts | undefined {
  const definition = readCompatible(
    catalog.readPart(part.definitionRef),
    part.definitionRef,
    validatePartDefinition,
  );
  if (!definition || !sameRef(definition.materialRef, part.materialRef)) return undefined;

  const geometry = definition.geometry;
  const length = part.configuration.lengthMeters;
  if (geometry.kind === 'fixedCuboid') {
    if (Object.hasOwn(part.configuration, 'lengthMeters')) return undefined;
  } else if (length === undefined || !geometry.lengthChoicesMeters.includes(length)) {
    return undefined;
  }

  let materialCalls = 0;
  let missingMaterial = false;
  const resolved = resolvePartDefinition(
    definition,
    (ref) => {
      materialCalls++;
      if (materialCalls !== 1 || !sameRef(ref, part.materialRef)) return integrityFault();
      const material = readCompatible(catalog.readMaterial(ref), ref, validateMaterialDefinition);
      if (material === undefined) {
        missingMaterial = true;
        return rejectDefinition('missingReference');
      }
      return acceptDefinition(material);
    },
    part.configuration,
  );
  if (materialCalls !== 1) return integrityFault();
  if (missingMaterial) {
    if (resolved.kind !== 'rejected' || resolved.reason !== 'missingReference')
      return integrityFault();
    return undefined;
  }
  if (resolved.kind !== 'ok') return integrityFault();

  const value = resolved.value;
  const expectedLength = geometry.kind === 'fixedCuboid' ? geometry.lengthMeters : length;
  if (
    !sameRef(value.definitionRef, part.definitionRef) ||
    !sameRef(value.materialRef, part.materialRef) ||
    !positive(value.lengthMeters) ||
    !positive(value.widthMeters) ||
    !positive(value.heightMeters) ||
    !positive(value.nominalMassKg) ||
    value.lengthMeters !== expectedLength ||
    value.widthMeters !== geometry.widthMeters ||
    value.heightMeters !== geometry.heightMeters
  )
    return integrityFault();

  const mounts = new Set(value.mounts.map((mount) => mount.key));
  if (
    value.mounts.length !== 2 ||
    mounts.size !== 2 ||
    !mounts.has('minusX') ||
    !mounts.has('plusX')
  )
    return integrityFault();
  return mounts;
}

// No source mutation, authority, resource debit, allocation or native effect.
// The independently supplied catalog must have immutable compatible meaning.
export function validatePortableBlueprint(
  catalog: tBlueprintCatalog,
  input: unknown,
): tPortableBlueprintResult {
  const data = prepareBlueprintData(input);
  if (!data || !graphPreflight(data)) return invalid();

  if (
    !catalog ||
    typeof catalog.readPart !== 'function' ||
    typeof catalog.readMaterial !== 'function' ||
    typeof catalog.readConnection !== 'function'
  )
    return integrityFault();

  const mounts = new Map<number, tResolvedMounts>();
  for (const part of data.parts) {
    const resolved = resolveMounts(catalog, part);
    if (!resolved) return invalid();
    mounts.set(part.localPartId, resolved);
  }

  // B-D: resolve only declared compatible rigid edges over the local index.
  for (const connection of data.connections) {
    if (
      !mounts.get(connection.a.localPartId)?.has(connection.a.mountKey) ||
      !mounts.get(connection.b.localPartId)?.has(connection.b.mountKey)
    )
      return invalid();
    const definition = readCompatible(
      catalog.readConnection(connection.definitionRef),
      connection.definitionRef,
      validateConnectionDefinition,
    );
    if (!definition) return invalid();
    if (definition.edgeKind !== 'rigid' || definition.mountProfile !== 'axialEnds')
      return integrityFault();
  }

  const value = finishBlueprintData(data);
  return value ? Object.freeze({ kind: 'ok', value }) : invalid();
}
