import type {
  iDefinitionRef,
  tDefinitionResult,
  tDefinitionRole,
} from '../identity/definitionRef.types';
import { acceptDefinition, rejectDefinition } from '../identity/definitionRef.types';
import {
  isDefinitionRevision,
  readDefinitionRole,
  validateDefinitionRef,
} from '../identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
  validateConnectionDefinition,
  validateMaterialDefinition,
  validatePartDefinition,
} from '../validation/validateDefinition';
import type { iCatalogEntry, iCatalogManifestEntry, iDefinitionCatalog } from './catalog.types';

type tReferenced = { readonly ref: iDefinitionRef };

function validateEntry(value: unknown): tDefinitionResult<iCatalogEntry> {
  const record = readDefinitionRecord(value);
  if (!record || !hasExactDefinitionKeys(record, ['ref', 'definitionRef']))
    return rejectDefinition('invalidShape');
  const ref = validateDefinitionRef(record.ref, 'entry');
  if (ref.kind === 'rejected') return ref;
  const definitionRef = validateDefinitionRef(record.definitionRef);
  if (definitionRef.kind === 'rejected') return definitionRef;
  const role = readDefinitionRole(definitionRef.value.id);
  if (role !== 'part' && role !== 'connection') return rejectDefinition('invalidValue');
  return acceptDefinition(Object.freeze({ ref: ref.value, definitionRef: definitionRef.value }));
}

function buildIndex<T extends tReferenced>(
  value: unknown,
  min: number,
  validate: (input: unknown) => tDefinitionResult<T>,
): tDefinitionResult<Map<string, T>> {
  const array = readDefinitionArray(value, min, 16);
  if (array.kind === 'rejected') return array;
  const index = new Map<string, T>();
  for (const input of array.value) {
    const normalized = validate(input);
    if (normalized.kind === 'rejected') return normalized;
    const item = normalized.value;
    if (index.has(item.ref.id)) return rejectDefinition('duplicateId');
    index.set(item.ref.id, item);
  }
  return acceptDefinition(index);
}

function lookup<T extends tReferenced>(
  index: Map<string, T>,
  ref: iDefinitionRef,
): tDefinitionResult<T> {
  const item = index.get(ref.id);
  if (!item) return rejectDefinition('missingReference');
  if (item.ref.revision !== ref.revision) return rejectDefinition('revisionMismatch');
  return acceptDefinition(item);
}

function read<T extends tReferenced>(
  index: Map<string, T>,
  role: tDefinitionRole,
  input: unknown,
): tDefinitionResult<T> {
  const ref = validateDefinitionRef(input, role);
  return ref.kind === 'rejected' ? ref : lookup(index, ref.value);
}

function manifestEntries<T extends tReferenced>(
  index: Map<string, T>,
  kind: tDefinitionRole,
): iCatalogManifestEntry[] {
  return [...index.values()].map(({ ref }) =>
    Object.freeze({
      id: ref.id,
      revision: ref.revision,
      kind,
    }),
  );
}

export function createCatalog(input: unknown): tDefinitionResult<iDefinitionCatalog> {
  const record = readDefinitionRecord(input);
  if (
    !record ||
    !hasExactDefinitionKeys(record, ['revision', 'materials', 'parts', 'connections', 'entries'])
  )
    return rejectDefinition('invalidShape');
  const { revision } = record;
  if (!isDefinitionRevision(revision)) return rejectDefinition('invalidValue');

  const materials = buildIndex(record.materials, 1, validateMaterialDefinition);
  if (materials.kind === 'rejected') return materials;
  const parts = buildIndex(record.parts, 1, validatePartDefinition);
  if (parts.kind === 'rejected') return parts;
  const connections = buildIndex(record.connections, 0, validateConnectionDefinition);
  if (connections.kind === 'rejected') return connections;
  const entries = buildIndex(record.entries, 1, validateEntry);
  if (entries.kind === 'rejected') return entries;

  for (const part of parts.value.values()) {
    const material = lookup(materials.value, part.materialRef);
    if (material.kind === 'rejected') return material;
  }
  for (const entry of entries.value.values()) {
    const definition =
      readDefinitionRole(entry.definitionRef.id) === 'part'
        ? lookup(parts.value, entry.definitionRef)
        : lookup(connections.value, entry.definitionRef);
    if (definition.kind === 'rejected') return definition;
  }

  const identities = [
    ...manifestEntries(materials.value, 'material'),
    ...manifestEntries(parts.value, 'part'),
    ...manifestEntries(connections.value, 'connection'),
    ...manifestEntries(entries.value, 'entry'),
  ];
  identities.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const manifest = Object.freeze({ revision, entries: Object.freeze(identities) });
  const catalog: iDefinitionCatalog = Object.freeze({
    revision,
    manifest,
    readMaterial: (ref: unknown) => read(materials.value, 'material', ref),
    readPart: (ref: unknown) => read(parts.value, 'part', ref),
    readConnection: (ref: unknown) => read(connections.value, 'connection', ref),
    readEntry: (ref: unknown) => read(entries.value, 'entry', ref),
  });
  return acceptDefinition(catalog);
}
