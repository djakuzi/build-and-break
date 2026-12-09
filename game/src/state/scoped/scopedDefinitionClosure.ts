import type {
  tConstructionConfiguration,
  tConstructionMountKey,
} from '../../commands/intents/constructionCommand.types';
import type {
  iDefinitionRef,
  tDefinitionResult,
} from '../../definitions/identity/definitionRef.types';
import { acceptDefinition, rejectDefinition } from '../../definitions/identity/definitionRef.types';
import type { iPartDefinition } from '../../definitions/parts/partDefinition.types';
import { resolvePartDefinition } from '../../definitions/parts/resolvePartDefinition';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
  validateConnectionDefinition,
  validateMaterialDefinition,
  validatePartDefinition,
} from '../../definitions/validation/validateDefinition';
import { copyScopedRef, sameScopedRef } from './scopedStateData';
import type { iScopedPart, iScopedSourcePartConfig, tScopedCatalog } from './scopedState.types';

type tDefinitionPermission = (ref: iDefinitionRef) => boolean | undefined;
type tClosureMode = 'projection' | 'inbound';

export type tScopedMounts = readonly tConstructionMountKey[];

export function scopedIntegrityFault(): never {
  throw new Error('Invalid scoped state source integrity');
}

// Do not coerce a malformed trusted policy response to a permission.
export function isScopedAllowed(value: unknown): boolean {
  if (value === true) return true;
  if (value === false || value === undefined) return false;
  return scopedIntegrityFault();
}

function allowed(permit: tDefinitionPermission, ref: iDefinitionRef): boolean {
  // A fresh exact owned reference for every occurrence, even if the same
  // definition has already been checked elsewhere in this document.
  const copy = Object.freeze({ id: ref.id, revision: ref.revision });
  return isScopedAllowed(permit(copy));
}

function incompatible(mode: tClosureMode): undefined {
  if (mode === 'projection') return scopedIntegrityFault();
  return undefined;
}

// Only the actual catalog's normal absent/stale responses are expected.
// A contradictory trusted success or malformed result is an integrity fault.
function readCompatible<T>(
  result: unknown,
  ref: iDefinitionRef,
  validate: (input: unknown) => tDefinitionResult<T>,
  identity: (value: T) => iDefinitionRef,
  mode: tClosureMode,
): T | undefined {
  const record = readDefinitionRecord(result);
  if (!record) return scopedIntegrityFault();
  if (record.kind === 'rejected') {
    if (
      !hasExactDefinitionKeys(record, ['kind', 'reason']) ||
      (record.reason !== 'missingReference' && record.reason !== 'revisionMismatch')
    )
      return scopedIntegrityFault();
    return incompatible(mode);
  }
  if (record.kind !== 'ok' || !hasExactDefinitionKeys(record, ['kind', 'value']))
    return scopedIntegrityFault();
  const checked = validate(record.value);
  if (checked.kind !== 'ok' || !sameScopedRef(identity(checked.value), ref))
    return scopedIntegrityFault();
  return checked.value;
}

function readPart(
  catalog: tScopedCatalog,
  ref: iDefinitionRef,
  mode: tClosureMode,
): iPartDefinition | undefined {
  return readCompatible(
    catalog.readPart(ref),
    ref,
    validatePartDefinition,
    (part) => part.ref,
    mode,
  );
}

function resolveMounts(
  catalog: tScopedCatalog,
  part: iPartDefinition,
  configuration: tConstructionConfiguration,
  mode: tClosureMode,
): tScopedMounts | undefined {
  // The actual resolver accepts a default length for command intent. A scoped
  // current-state fact must instead contain the explicit enumerated choice.
  const hasLength = Object.hasOwn(configuration, 'lengthMeters');
  if (hasLength !== (part.geometry.kind === 'enumeratedLengthCuboid')) return incompatible(mode);

  const resolved = resolvePartDefinition(
    part,
    (ref) => {
      if (!sameScopedRef(ref, part.materialRef)) return scopedIntegrityFault();
      const material = readCompatible(
        catalog.readMaterial(ref),
        ref,
        validateMaterialDefinition,
        (value) => value.ref,
        mode,
      );
      return material === undefined
        ? rejectDefinition('missingReference')
        : acceptDefinition(material);
    },
    configuration,
  );
  if (resolved.kind !== 'ok') return incompatible(mode);
  const mounts = resolved.value.mounts.map((mount) => mount.key);
  if (
    mounts.length !== 2 ||
    !mounts.includes('minusX') ||
    !mounts.includes('plusX') ||
    !sameScopedRef(resolved.value.definitionRef, part.ref) ||
    !sameScopedRef(resolved.value.materialRef, part.materialRef)
  )
    return scopedIntegrityFault();
  return Object.freeze(mounts);
}

// Projection proves BOTH reference permissions before reading any catalog
// definition. The owner hint is checked against the actual part definition.
export function resolveProjectedPartMounts(
  catalog: tScopedCatalog,
  permit: tDefinitionPermission,
  fact: iScopedSourcePartConfig,
): tScopedMounts | undefined {
  if (!allowed(permit, fact.definitionRef) || !allowed(permit, fact.materialRef)) return undefined;
  const part = readPart(catalog, fact.definitionRef, 'projection');
  if (!part || !sameScopedRef(part.materialRef, fact.materialRef)) return scopedIntegrityFault();
  return resolveMounts(catalog, part, fact.configuration, 'projection');
}

// Inbound proves the part first, then discovers the material dependency only
// from that compatible authorized static definition; never from an input hint.
export function resolveInboundPartMounts(
  catalog: tScopedCatalog,
  permit: tDefinitionPermission,
  part: iScopedPart,
): tScopedMounts | undefined {
  if (!allowed(permit, part.definitionRef)) return undefined;
  const definition = readPart(catalog, part.definitionRef, 'inbound');
  if (!definition || !allowed(permit, definition.materialRef)) return undefined;
  return resolveMounts(catalog, definition, part.configuration, 'inbound');
}

export function resolveScopedConnectionDefinition(
  catalog: tScopedCatalog,
  permit: tDefinitionPermission,
  ref: iDefinitionRef,
  mode: tClosureMode,
): boolean {
  const owned = copyScopedRef(ref, 'connection');
  if (!owned) return scopedIntegrityFault();
  if (!allowed(permit, owned)) return false;
  const definition = readCompatible(
    catalog.readConnection(owned),
    owned,
    validateConnectionDefinition,
    (value) => value.ref,
    mode,
  );
  return definition !== undefined;
}
