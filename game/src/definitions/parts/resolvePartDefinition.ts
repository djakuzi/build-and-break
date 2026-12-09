import type { tDefinitionResult } from '../identity/definitionRef.types';
import { acceptDefinition, rejectDefinition } from '../identity/definitionRef.types';
import type { tMaterialLookup } from '../materials/material.types';
import type { iPartDefinition, iResolvedMount, iResolvedPart } from './partDefinition.types';

function resolveLength(part: iPartDefinition, configuration: unknown): tDefinitionResult<number> {
  if (typeof configuration !== 'object' || configuration === null)
    return rejectDefinition('invalidShape');
  const prototype: unknown = Object.getPrototypeOf(configuration);
  if (prototype !== Object.prototype && prototype !== null) return rejectDefinition('invalidShape');
  const keys = Reflect.ownKeys(configuration);
  const geometry = part.geometry;
  if (geometry.kind === 'fixedCuboid')
    return keys.length === 0
      ? acceptDefinition(geometry.lengthMeters)
      : rejectDefinition('invalidShape');
  if (keys.length === 0) return acceptDefinition(geometry.defaultLengthMeters);
  if (keys.length !== 1 || keys[0] !== 'lengthMeters') return rejectDefinition('invalidShape');
  const descriptor = Object.getOwnPropertyDescriptor(configuration, 'lengthMeters');
  if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value'))
    return rejectDefinition('invalidShape');
  const length: unknown = descriptor.value;
  if (typeof length !== 'number' || !geometry.lengthChoicesMeters.includes(length))
    return rejectDefinition('invalidValue');
  return acceptDefinition(length);
}

function mount(key: iResolvedMount['key'], x: number): iResolvedMount {
  return Object.freeze({
    key,
    positionMeters: Object.freeze({ x, y: 0, z: 0 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
  });
}

// Part and lookup are trusted immutable owner capabilities; configuration is untrusted data.
export function resolvePartDefinition(
  part: iPartDefinition,
  lookupMaterial: tMaterialLookup,
  configuration: unknown,
): tDefinitionResult<iResolvedPart> {
  const length = resolveLength(part, configuration);
  if (length.kind === 'rejected') return length;
  const material = lookupMaterial(part.materialRef);
  if (material.kind === 'rejected') return material;
  if (
    material.value.ref.id !== part.materialRef.id ||
    material.value.ref.revision !== part.materialRef.revision
  )
    throw Error('Inconsistent trusted material lookup');
  const lengthMeters = length.value;
  const { widthMeters, heightMeters } = part.geometry;
  const nominalMassKg = material.value.densityKgPerM3 * lengthMeters * widthMeters * heightMeters;
  if (!Number.isFinite(nominalMassKg) || nominalMassKg <= 0)
    throw Error('Inconsistent trusted nominal mass');
  return acceptDefinition(
    Object.freeze({
      definitionRef: Object.freeze({ ...part.ref }),
      materialRef: Object.freeze({ ...part.materialRef }),
      lengthMeters,
      widthMeters,
      heightMeters,
      nominalMassKg,
      mounts: Object.freeze([mount('minusX', -lengthMeters / 2), mount('plusX', lengthMeters / 2)]),
    }),
  );
}
