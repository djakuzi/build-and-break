import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';
import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import {
  resolveInboundPartMounts,
  resolveScopedConnectionDefinition,
  scopedIntegrityFault,
} from './scopedDefinitionClosure';
import { createScopedDocumentClosure } from './scopedDocumentClosure';
import {
  copyScopedCompatibility,
  copyScopedConnection,
  copyScopedPart,
  readScopedDocumentInput,
  sameScopedCompatibility,
} from './scopedStateData';
import type {
  iScopedCompatibilitySources,
  tLimitedPreparationResult,
  tScopedCatalog,
} from './scopedState.types';

function invalidState(): tLimitedPreparationResult {
  return Object.freeze({ kind: 'rejected', reason: 'invalidState' });
}

// The recipient and compatibility capability are trusted local composition,
// not supplied by an incoming document. A Limited handle may keep this
// narrow snapshot for its lifetime and drop it on disposal.
export function pinScopedCompatibilitySources(
  sources: iScopedCompatibilitySources,
): iScopedCompatibilitySources {
  const participantId = sources.participantId;
  const expectedCompatibility = copyScopedCompatibility(sources.expectedCompatibility);
  if (!isDefinitionRevision(participantId) || !expectedCompatibility)
    return scopedIntegrityFault();

  const catalog = sources.catalog;
  const revision = catalog.revision;
  const readPart = catalog.readPart;
  const readMaterial = catalog.readMaterial;
  const readConnection = catalog.readConnection;
  const allowsDefinition = sources.allowsDefinition;
  if (
    revision !== expectedCompatibility.catalogRevision ||
    typeof readPart !== 'function' ||
    typeof readMaterial !== 'function' ||
    typeof readConnection !== 'function' ||
    typeof allowsDefinition !== 'function'
  )
    return scopedIntegrityFault();

  // Pin references rather than consulting replaceable properties during
  // preparation. The trusted receivers must remain coherent and immutable.
  const pinnedCatalog: tScopedCatalog = Object.freeze({
    revision,
    readPart: readPart.bind(catalog),
    readMaterial: readMaterial.bind(catalog),
    readConnection: readConnection.bind(catalog),
  });
  return Object.freeze({
    participantId,
    expectedCompatibility,
    catalog: pinnedCatalog,
    allowsDefinition: allowsDefinition.bind(sources),
  });
}

// Full-first preparation of possessed facts only. No hidden-world reads,
// redaction, repair, native parsing, sender authentication or freshness
// decision. Unexpected trusted failures propagate to the composition caller.
export function prepareLimitedDocument(
  sources: iScopedCompatibilitySources,
  input: unknown,
): tLimitedPreparationResult {
  const pinned = pinScopedCompatibilitySources(sources);
  const candidate = readScopedDocumentInput(input);
  if (
    !candidate ||
    candidate.header.participantId !== pinned.participantId ||
    !sameScopedCompatibility(candidate.header.compatibility, pinned.expectedCompatibility)
  )
    return invalidState();

  // The reader has already checked both dense array bounds. Nothing from
  // the source input is retained directly in a successful document.
  const closure = createScopedDocumentClosure();
  const partIds = new Set<number>();

  function permits(ref: iDefinitionRef): boolean | undefined {
    return pinned.allowsDefinition(ref);
  }

  // Pass 1: every declared part must be valid and have compatible, authorized
  // static definition dependencies. An omitted or denied dependency rejects
  // the entire candidate; it is not repaired by removing the affected part.
  for (const value of candidate.parts) {
    const part = copyScopedPart(value);
    if (!part || partIds.has(part.partId)) return invalidState();
    const mounts = resolveInboundPartMounts(pinned.catalog, permits, part);
    if (!mounts || !closure.addPart(part, mounts)) return invalidState();
    partIds.add(part.partId);
  }

  // Pass 2: require declared relations to close over this candidate's
  // complete visible part index. Never infer missing endpoints or mounts.
  // Local endpoint/identity/occupancy checks precede edge definition access.
  for (const value of candidate.connections) {
    const connection = copyScopedConnection(value);
    if (!connection || !closure.canIncludeConnection(connection)) return invalidState();
    if (
      !resolveScopedConnectionDefinition(
        pinned.catalog,
        permits,
        connection.definitionRef,
        'inbound',
      ) ||
      !closure.addConnection(connection)
    )
      return invalidState();
  }

  // Finish only with independently copied owned data. No second permission
  // or catalog read, no partial result, and no mutation of a previous root.
  const document = closure.finish(candidate.header);
  return document
    ? Object.freeze({ kind: 'ok', value: document })
    : invalidState();
}
