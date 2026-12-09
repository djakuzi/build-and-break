import type { tDefinitionResult } from '../identity/definitionRef.types';
import { acceptDefinition, rejectDefinition } from '../identity/definitionRef.types';
import { validateDefinitionRef } from '../identity/validateDefinitionId';
import type { iMaterialDefinition } from '../materials/material.types';
import type { tGeometryDefinition } from '../geometry/geometry.types';
import type { iPartDefinition } from '../parts/partDefinition.types';
import type { iConnectionDefinition } from '../connections/connectionDefinition.types';

// Only plain own data is admitted. Reflection is not a hostile Proxy sandbox.
export function readDefinitionRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return undefined;

  const record = Object.create(null) as Record<string, unknown>;
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') return undefined;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) return undefined;
    record[key] = descriptor.value as unknown;
  }
  return record;
}

export function hasExactDefinitionKeys(
  record: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  return (
    Object.keys(record).length === keys.length && keys.every((key) => Object.hasOwn(record, key))
  );
}

export function readDefinitionArray(
  value: unknown,
  min: number,
  max: number,
): tDefinitionResult<readonly unknown[]> {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype)
    return rejectDefinition('invalidShape');
  if (value.length > max) return rejectDefinition('capacity');
  if (value.length < min) return rejectDefinition('invalidValue');
  if (Reflect.ownKeys(value).length !== value.length + 1) return rejectDefinition('invalidShape');
  const copy: unknown[] = [];
  for (let i = 0; i < value.length; i++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value'))
      return rejectDefinition('invalidShape');
    copy.push(descriptor.value as unknown);
  }
  return acceptDefinition(Object.freeze(copy));
}

function bounded(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

export function validateMaterialDefinition(value: unknown): tDefinitionResult<iMaterialDefinition> {
  const record = readDefinitionRecord(value);
  if (!record || !hasExactDefinitionKeys(record, ['ref', 'densityKgPerM3']))
    return rejectDefinition('invalidShape');
  const ref = validateDefinitionRef(record.ref, 'material');
  if (ref.kind === 'rejected') return ref;
  if (!bounded(record.densityKgPerM3, 1, 10000)) return rejectDefinition('invalidValue');
  return acceptDefinition(Object.freeze({ ref: ref.value, densityKgPerM3: record.densityKgPerM3 }));
}

function validateGeometry(value: unknown): tDefinitionResult<tGeometryDefinition> {
  const record = readDefinitionRecord(value);
  if (!record || !Object.hasOwn(record, 'kind')) return rejectDefinition('invalidShape');

  if (record.kind === 'fixedCuboid') {
    if (!hasExactDefinitionKeys(record, ['kind', 'lengthMeters', 'widthMeters', 'heightMeters']))
      return rejectDefinition('invalidShape');
    const { lengthMeters, widthMeters, heightMeters } = record;
    if (
      !bounded(lengthMeters, 0.1, 5) ||
      !bounded(widthMeters, 0.1, 5) ||
      !bounded(heightMeters, 0.1, 5)
    )
      return rejectDefinition('invalidValue');
    return acceptDefinition(
      Object.freeze({
        kind: 'fixedCuboid',
        lengthMeters,
        widthMeters,
        heightMeters,
      }),
    );
  }
  if (record.kind !== 'enumeratedLengthCuboid') return rejectDefinition('unsupportedKind');
  if (
    !hasExactDefinitionKeys(record, [
      'kind',
      'lengthChoicesMeters',
      'defaultLengthMeters',
      'widthMeters',
      'heightMeters',
    ])
  )
    return rejectDefinition('invalidShape');
  const { defaultLengthMeters, widthMeters, heightMeters } = record;
  if (
    !bounded(defaultLengthMeters, 0.1, 5) ||
    !bounded(widthMeters, 0.1, 5) ||
    !bounded(heightMeters, 0.1, 5)
  )
    return rejectDefinition('invalidValue');
  const choices = readDefinitionArray(record.lengthChoicesMeters, 1, 8);
  if (choices.kind === 'rejected') return choices;
  const lengths: number[] = [];
  let previous = 0;
  for (const length of choices.value) {
    if (!bounded(length, 0.1, 5) || length <= previous) return rejectDefinition('invalidValue');
    lengths.push(length);
    previous = length;
  }
  if (!lengths.includes(defaultLengthMeters)) return rejectDefinition('invalidValue');
  return acceptDefinition(
    Object.freeze({
      kind: 'enumeratedLengthCuboid',
      lengthChoicesMeters: Object.freeze(lengths),
      defaultLengthMeters,
      widthMeters,
      heightMeters,
    }),
  );
}

export function validatePartDefinition(value: unknown): tDefinitionResult<iPartDefinition> {
  const record = readDefinitionRecord(value);
  if (
    !record ||
    !hasExactDefinitionKeys(record, ['kind', 'ref', 'geometry', 'materialRef', 'mountProfile'])
  )
    return rejectDefinition('invalidShape');
  if (record.kind !== 'part' || record.mountProfile !== 'axialEnds')
    return rejectDefinition('unsupportedKind');
  const ref = validateDefinitionRef(record.ref, 'part');
  if (ref.kind === 'rejected') return ref;
  const materialRef = validateDefinitionRef(record.materialRef, 'material');
  if (materialRef.kind === 'rejected') return materialRef;
  const geometry = validateGeometry(record.geometry);
  if (geometry.kind === 'rejected') return geometry;
  return acceptDefinition(
    Object.freeze({
      kind: 'part',
      ref: ref.value,
      geometry: geometry.value,
      materialRef: materialRef.value,
      mountProfile: 'axialEnds',
    }),
  );
}

export function validateConnectionDefinition(
  value: unknown,
): tDefinitionResult<iConnectionDefinition> {
  const record = readDefinitionRecord(value);
  if (!record || !hasExactDefinitionKeys(record, ['kind', 'ref', 'edgeKind', 'mountProfile']))
    return rejectDefinition('invalidShape');
  if (
    record.kind !== 'connection' ||
    record.edgeKind !== 'rigid' ||
    record.mountProfile !== 'axialEnds'
  )
    return rejectDefinition('unsupportedKind');
  const ref = validateDefinitionRef(record.ref, 'connection');
  if (ref.kind === 'rejected') return ref;
  return acceptDefinition(
    Object.freeze({
      kind: 'connection',
      ref: ref.value,
      edgeKind: 'rigid',
      mountProfile: 'axialEnds',
    }),
  );
}
