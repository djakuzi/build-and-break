import type { iDefinitionCatalog } from '../../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../../definitions/identity/definitionRef.types';
import { isDefinitionRevision } from '../../../definitions/identity/validateDefinitionId';
import { resolvePartDefinition } from '../../../definitions/parts/resolvePartDefinition';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../../definitions/validation/validateDefinition';
import type { tResourceResult } from '../account/resourceAccount.types';
import { acceptResource, isResourceUnits, rejectResource } from '../account/resourceAccount.types';
import type { iResourceCostSchedule, iResourcePrice } from './resourceCost.types';

export function validateResourceCostSchedule(
  input: unknown,
): tResourceResult<iResourceCostSchedule> {
  const record = readDefinitionRecord(input);
  if (
    !record ||
    !hasExactDefinitionKeys(record, [
      'revision',
      'blockUnits',
      'beamUnitsPerMeter',
      'rigidConnectionUnits',
    ])
  )
    return rejectResource('invalidShape');
  const { revision, blockUnits, beamUnitsPerMeter, rigidConnectionUnits } = record;
  if (
    !isDefinitionRevision(revision) ||
    !isResourceUnits(blockUnits) ||
    !isResourceUnits(beamUnitsPerMeter) ||
    !isResourceUnits(rigidConnectionUnits)
  )
    return rejectResource('invalidValue');
  return acceptResource(
    Object.freeze({ revision, blockUnits, beamUnitsPerMeter, rigidConnectionUnits }),
  );
}

type tPricedDefinition = 'block' | 'beam' | 'rigid';

function matches(ref: iDefinitionRef, id: string, revision: number): boolean {
  return ref.id === id && ref.revision === revision;
}

function resolvePricedDefinition(
  catalog: iDefinitionCatalog,
  entryRef: unknown,
): tResourceResult<{ readonly kind: tPricedDefinition; readonly definitionRef: iDefinitionRef }> {
  const result = catalog.readEntry(entryRef);
  if (result.kind === 'rejected') return rejectResource('definitionRejected');
  const { ref, definitionRef } = result.value;
  // Exact qualification mapping only. This is not a general gameplay price table.
  if (
    matches(ref, 'qualification:entry/block', 1) &&
    matches(definitionRef, 'qualification:part/block', 1)
  )
    return acceptResource(Object.freeze({ kind: 'block', definitionRef }));
  if (
    matches(ref, 'qualification:entry/beam', 1) &&
    matches(definitionRef, 'qualification:part/beam', 2)
  )
    return acceptResource(Object.freeze({ kind: 'beam', definitionRef }));
  if (
    matches(ref, 'qualification:entry/rigid', 1) &&
    matches(definitionRef, 'qualification:connection/rigid', 1)
  )
    return acceptResource(Object.freeze({ kind: 'rigid', definitionRef }));
  return rejectResource('unsupportedKind');
}

function partPrice(
  catalog: iDefinitionCatalog,
  schedule: iResourceCostSchedule,
  kind: 'block' | 'beam',
  definitionRef: iDefinitionRef,
  configuration: unknown,
): tResourceResult<number> {
  const part = catalog.readPart(definitionRef);
  if (part.kind === 'rejected') return rejectResource('definitionRejected');
  if (part.value.geometry.kind !== (kind === 'block' ? 'fixedCuboid' : 'enumeratedLengthCuboid'))
    return rejectResource('unsupportedKind');
  const resolved = resolvePartDefinition(part.value, catalog.readMaterial, configuration);
  if (resolved.kind === 'rejected') return rejectResource('definitionRejected');
  if (kind === 'block') return acceptResource(schedule.blockUnits);
  const length = resolved.value.lengthMeters;
  if (length !== 1 && length !== 2 && length !== 3) return rejectResource('unsupportedKind');
  if (schedule.beamUnitsPerMeter > Math.floor(Number.MAX_SAFE_INTEGER / length))
    return rejectResource('overflow');
  return acceptResource(length * schedule.beamUnitsPerMeter);
}

function price(
  schedule: iResourceCostSchedule,
  costUnits: number,
): tResourceResult<iResourcePrice> {
  return acceptResource(Object.freeze({ scheduleRevision: schedule.revision, costUnits }));
}

// Both catalog and schedule are trusted validated owner inputs. The previous config of
// an actual edit must originate from current Construction facts, not an external caller.
export function resolveOperationCost(
  catalog: iDefinitionCatalog,
  schedule: iResourceCostSchedule,
  intent: unknown,
): tResourceResult<iResourcePrice> {
  const record = readDefinitionRecord(intent);
  if (!record || !Object.hasOwn(record, 'kind')) return rejectResource('invalidShape');
  const { kind } = record;
  if (kind === 'remove' || kind === 'disconnect') {
    if (!hasExactDefinitionKeys(record, ['kind'])) return rejectResource('invalidShape');
    return price(schedule, 0);
  }
  if (kind === 'create') {
    if (!hasExactDefinitionKeys(record, ['kind', 'entryRef', 'configuration']))
      return rejectResource('invalidShape');
  } else if (kind === 'connect') {
    if (!hasExactDefinitionKeys(record, ['kind', 'entryRef']))
      return rejectResource('invalidShape');
  } else if (kind === 'reconfigure') {
    if (
      !hasExactDefinitionKeys(record, [
        'kind',
        'entryRef',
        'previousConfiguration',
        'nextConfiguration',
      ])
    )
      return rejectResource('invalidShape');
  } else {
    return rejectResource('unsupportedKind');
  }

  const resolved = resolvePricedDefinition(catalog, record.entryRef);
  if (resolved.kind === 'rejected') return resolved;
  const definition = resolved.value;

  if (kind === 'connect') {
    if (definition.kind !== 'rigid') return rejectResource('unsupportedKind');
    const connection = catalog.readConnection(definition.definitionRef);
    if (connection.kind === 'rejected') return rejectResource('definitionRejected');
    if (connection.value.edgeKind !== 'rigid') return rejectResource('unsupportedKind');
    return price(schedule, schedule.rigidConnectionUnits);
  }
  if (definition.kind === 'rigid') return rejectResource('unsupportedKind');
  if (kind === 'create') {
    const cost = partPrice(
      catalog,
      schedule,
      definition.kind,
      definition.definitionRef,
      record.configuration,
    );
    return cost.kind === 'rejected' ? cost : price(schedule, cost.value);
  }
  if (definition.kind !== 'beam') return rejectResource('unsupportedKind');
  const previous = partPrice(
    catalog,
    schedule,
    'beam',
    definition.definitionRef,
    record.previousConfiguration,
  );
  if (previous.kind === 'rejected') return previous;
  const next = partPrice(
    catalog,
    schedule,
    'beam',
    definition.definitionRef,
    record.nextConfiguration,
  );
  if (next.kind === 'rejected') return next;
  return price(schedule, Math.max(0, next.value - previous.value));
}
