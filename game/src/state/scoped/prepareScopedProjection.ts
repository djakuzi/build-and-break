import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';
import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import type { iParticipantRegistry } from '../../participants/participant/participant.types';
import {
  isScopedAllowed,
  resolveProjectedPartMounts,
  resolveScopedConnectionDefinition,
  scopedIntegrityFault,
} from './scopedDefinitionClosure';
import { createScopedDocumentClosure } from './scopedDocumentClosure';
import {
  copyScopedCompatibility,
  copyScopedEnergy,
  copyScopedIds,
  copyScopedLogic,
  copyScopedPose,
  copyScopedSourceConnection,
  copyScopedSourceHeader,
  copyScopedSourcePartConfig,
  sameScopedCompatibility,
  SCOPED_MAX_CONNECTIONS,
  SCOPED_MAX_PARTS,
} from './scopedStateData';
import type {
  iScopedHeader,
  iScopedPart,
  iScopedProjectionSources,
  tScopedEnergy,
  tScopedFactQuery,
  tScopedLogic,
  tScopedPartGroup,
  tScopedProjectionResult,
} from './scopedState.types';

function denied(): tScopedProjectionResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

// Only an internally supplied coherent owner boundary is eligible. This
// prepares a copied document; it neither publishes nor advances Game state.
export function prepareScopedProjection(
  roster: iParticipantRegistry,
  sources: iScopedProjectionSources,
  participantId: unknown,
): tScopedProjectionResult {
  // P-A: Membership precedes any inspection of projection capabilities.
  if (!isDefinitionRevision(participantId) || !roster.hasParticipant(participantId))
    return denied();
  const recipient = participantId;

  function allows(query: tScopedFactQuery): boolean {
    return isScopedAllowed(sources.allows(recipient, Object.freeze(query)));
  }

  function allowsPart(partId: number, group: tScopedPartGroup): boolean {
    return allows({ kind: 'part', partId, group });
  }

  function allowsDefinition(ref: iDefinitionRef): boolean {
    return allows({ kind: 'definition', ref });
  }

  // P-B: Header and catalog metadata are accessed only after document proof.
  if (!allows({ kind: 'document' })) return denied();
  const expected = copyScopedCompatibility(sources.expectedCompatibility);
  if (!expected) return scopedIntegrityFault();
  const catalog = sources.catalog;
  if (catalog.revision !== expected.catalogRevision) return scopedIntegrityFault();
  const sourceHeader = copyScopedSourceHeader(sources.readHeader());
  if (!sourceHeader || !sameScopedCompatibility(sourceHeader.compatibility, expected))
    return scopedIntegrityFault();
  const header: iScopedHeader = Object.freeze({
    schemaVersion: 1,
    participantId: recipient,
    completedTick: sourceHeader.completedTick,
    compatibility: sourceHeader.compatibility,
  });

  // P-C: Both bounded ID inventories are validated before per-entity work.
  const partIds = copyScopedIds(sources.enumeratePartIds(), SCOPED_MAX_PARTS);
  if (!partIds) return scopedIntegrityFault();
  const connectionIds = copyScopedIds(sources.enumerateConnectionIds(), SCOPED_MAX_CONNECTIONS);
  if (!connectionIds) return scopedIntegrityFault();

  function energyFact(partId: number): tScopedEnergy | undefined {
    if (!allowsPart(partId, 'energyCategory')) return undefined;
    if (!allowsPart(partId, 'energyValue')) return Object.freeze({ kind: 'unavailable' });
    const fact = copyScopedEnergy(sources.readEnergy(partId), 'projection');
    if (!fact) return scopedIntegrityFault();
    return fact;
  }

  function logicFact(partId: number): tScopedLogic | undefined {
    if (!allowsPart(partId, 'logicCategory')) return undefined;
    if (!allowsPart(partId, 'logicValue')) return Object.freeze({ kind: 'unavailable' });
    const fact = copyScopedLogic(sources.readLogic(partId));
    if (!fact) return scopedIntegrityFault();
    return fact;
  }

  const closure = createScopedDocumentClosure();

  // P-D: Mandatory permissions short-circuit before reading any part data.
  // Optional facts are read only for a part whose required closure is proven.
  for (const partId of partIds) {
    if (
      !allowsPart(partId, 'identity') ||
      !allowsPart(partId, 'definitionConfig') ||
      !allowsPart(partId, 'pose')
    )
      continue;
    const fact = copyScopedSourcePartConfig(sources.readPartDefinitionConfig(partId));
    if (!fact) return scopedIntegrityFault();
    const mounts = resolveProjectedPartMounts(catalog, allowsDefinition, fact);
    if (!mounts) continue;
    const worldFromPart = copyScopedPose(sources.readPartPose(partId), 'projection');
    if (!worldFromPart) return scopedIntegrityFault();

    const energy = energyFact(partId);
    const logic = logicFact(partId);
    const part: iScopedPart = Object.freeze({
      kind: 'part',
      partId,
      definitionRef: fact.definitionRef,
      configRevision: fact.configRevision,
      configuration: fact.configuration,
      worldFromPart,
      ...(energy === undefined ? {} : { energy }),
      ...(logic === undefined ? {} : { logic }),
    });
    if (!closure.addPart(part, mounts)) return scopedIntegrityFault();
  }

  // P-E: Omitted endpoints do not trigger definition access or occupy mounts
  // in the available graph. Contradictions among included edges are faults.
  for (const connectionId of connectionIds) {
    if (!allows({ kind: 'connection', connectionId })) continue;
    const connection = copyScopedSourceConnection(
      connectionId,
      sources.readConnection(connectionId),
    );
    if (!connection) return scopedIntegrityFault();
    if (!closure.hasEndpoints(connection)) continue;
    if (
      !resolveScopedConnectionDefinition(
        catalog,
        allowsDefinition,
        connection.definitionRef,
        'projection',
      )
    )
      continue;
    if (!closure.addConnection(connection)) return scopedIntegrityFault();
  }

  // P-F: Owned local data only. No owner callbacks, reauthorization, catalog
  // access, source serialization or intermediate publication at this boundary.
  const document = closure.finish(header);
  if (!document) return scopedIntegrityFault();
  return Object.freeze({ kind: 'ok', value: document });
}
