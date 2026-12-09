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
  iPublicConfigurationCandidate,
  iPublicConfigurationCompatibility,
  tConstructionBudget,
  tPublicConfigurationCatalog,
  tPublicConfigurationResult,
} from './publicConfiguration.types';

const MAX_ENTRIES = 16;
const MAX_CHARGE = 4096;

function invalid(): tPublicConfigurationResult {
  return Object.freeze({ kind: 'rejected', reason: 'invalidConfiguration' });
}

function integrityFault(): never {
  throw new Error('Invalid public configuration source integrity');
}

function exact(input: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  const record = readDefinitionRecord(input);
  return record && hasExactDefinitionKeys(record, keys) ? record : undefined;
}

function copyCompatibility(input: unknown): iPublicConfigurationCompatibility | undefined {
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

function copyBudget(input: unknown): tConstructionBudget | undefined {
  const record = readDefinitionRecord(input);
  if (!record) return undefined;
  if (record.kind === 'unlimitedConstruction') {
    return hasExactDefinitionKeys(record, ['kind'])
      ? Object.freeze({ kind: 'unlimitedConstruction' })
      : undefined;
  }
  if (
    record.kind !== 'finiteConstructionBudget' ||
    !hasExactDefinitionKeys(record, ['kind', 'limitUnits'])
  )
    return undefined;
  const { limitUnits } = record;
  if (
    typeof limitUnits !== 'number' ||
    !Number.isSafeInteger(limitUnits) ||
    limitUnits < 0 ||
    Object.is(limitUnits, -0)
  )
    return undefined;
  return Object.freeze({ kind: 'finiteConstructionBudget', limitUnits });
}

function copyEntries(input: unknown): readonly iDefinitionRef[] | undefined {
  const array = readDefinitionArray(input, 0, MAX_ENTRIES);
  if (array.kind !== 'ok') return undefined;
  const refs: iDefinitionRef[] = [];
  const ids = new Set<string>();
  for (const value of array.value) {
    const checked = validateDefinitionRef(value, 'entry');
    if (checked.kind !== 'ok' || ids.has(checked.value.id)) return undefined;
    ids.add(checked.value.id);
    refs.push(checked.value);
  }
  refs.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return Object.freeze(refs);
}

// Called exclusively on reconstructed closed owned data, never on raw input.
function fitsOwned(value: iPublicConfigurationCandidate): boolean {
  const json = JSON.stringify(value);
  if (typeof json !== 'string' || json.length > MAX_CHARGE) return false;
  for (let i = 0; i < json.length; i++) {
    if (json.charCodeAt(i) > 127) return false;
  }
  return true;
}

function copyCandidate(input: unknown): iPublicConfigurationCandidate | undefined {
  const record = exact(input, [
    'schemaVersion',
    'compatibility',
    'modeKind',
    'participantCount',
    'constructionBudget',
    'allowedEntryRefs',
    'sharedEdit',
  ]);
  if (
    !record ||
    record.schemaVersion !== 1 ||
    record.participantCount !== 2 ||
    (record.modeKind !== 'sandbox' && record.modeKind !== 'battleArena') ||
    typeof record.sharedEdit !== 'boolean'
  )
    return undefined;
  const compatibility = copyCompatibility(record.compatibility);
  const constructionBudget = copyBudget(record.constructionBudget);
  const allowedEntryRefs = copyEntries(record.allowedEntryRefs);
  if (!compatibility || !constructionBudget || !allowedEntryRefs) return undefined;

  const base = {
    schemaVersion: 1 as const,
    compatibility,
    participantCount: 2 as const,
    allowedEntryRefs,
    sharedEdit: record.sharedEdit,
  };
  if (record.modeKind === 'sandbox' && constructionBudget.kind === 'unlimitedConstruction') {
    return Object.freeze({ ...base, modeKind: 'sandbox', constructionBudget });
  }
  if (record.modeKind === 'battleArena' && constructionBudget.kind === 'finiteConstructionBudget') {
    return Object.freeze({ ...base, modeKind: 'battleArena', constructionBudget });
  }
  return undefined;
}

function sameRef(a: iDefinitionRef, b: iDefinitionRef): boolean {
  return a.id === b.id && a.revision === b.revision;
}

function sameCandidate(
  a: iPublicConfigurationCandidate,
  b: iPublicConfigurationCandidate,
): boolean {
  if (
    a.compatibility.catalogRevision !== b.compatibility.catalogRevision ||
    a.compatibility.ruleRevision !== b.compatibility.ruleRevision ||
    a.compatibility.worldConfigRevision !== b.compatibility.worldConfigRevision ||
    a.modeKind !== b.modeKind ||
    a.participantCount !== b.participantCount ||
    a.sharedEdit !== b.sharedEdit ||
    a.constructionBudget.kind !== b.constructionBudget.kind ||
    a.allowedEntryRefs.length !== b.allowedEntryRefs.length
  )
    return false;
  if (
    a.constructionBudget.kind === 'finiteConstructionBudget' &&
    b.constructionBudget.kind === 'finiteConstructionBudget' &&
    a.constructionBudget.limitUnits !== b.constructionBudget.limitUnits
  )
    return false;
  return a.allowedEntryRefs.every((ref, index) => {
    const expected = b.allowedEntryRefs[index];
    return expected !== undefined && sameRef(ref, expected);
  });
}

// The approved descriptor and catalog are trusted independent composition.
// Missing or stale approved entries contradict that composition.
function verifyEntry(input: unknown, expected: iDefinitionRef): void {
  const result = exact(input, ['kind', 'value']);
  if (!result || result.kind !== 'ok') return integrityFault();
  const entry = exact(result.value, ['ref', 'definitionRef']);
  if (!entry) return integrityFault();
  const ref = validateDefinitionRef(entry.ref, 'entry');
  const target = validateDefinitionRef(entry.definitionRef);
  if (ref.kind !== 'ok' || target.kind !== 'ok' || !sameRef(ref.value, expected))
    return integrityFault();
  const role = readDefinitionRole(target.value.id);
  if (role !== 'part' && role !== 'connection') return integrityFault();
}

// Pure exact agreement preparation; no settings edit, digest or live Game.
export function preparePublicConfiguration(
  catalog: tPublicConfigurationCatalog,
  expectedPublicConfiguration: unknown,
  input: unknown,
): tPublicConfigurationResult {
  // C-A: invalid input must not inspect either trusted capability.
  const value = copyCandidate(input);
  if (!value) return invalid();

  // C-B: own a separate normalized trusted descriptor before comparison.
  const expected = copyCandidate(expectedPublicConfiguration);
  if (!expected || !fitsOwned(expected)) return integrityFault();
  if (!sameCandidate(value, expected)) return invalid();

  // C-C: read exactly the approved entry set, never enumerate the catalog.
  if (!catalog || catalog.revision !== expected.compatibility.catalogRevision)
    return integrityFault();
  if (typeof catalog.readEntry !== 'function') return integrityFault();
  for (const ref of expected.allowedEntryRefs) verifyEntry(catalog.readEntry(ref), ref);

  // C-D: return only the independently reconstructed input candidate.
  if (!fitsOwned(value)) return invalid();
  return Object.freeze({ kind: 'ok', value });
}
