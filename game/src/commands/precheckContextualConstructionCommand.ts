import { isDefinitionRevision } from '../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type { iCommandContextReader } from './commandContext.types';
import type {
  iConstructionPrecheckSources,
  tConstructionPrecheckResult,
} from './constructionPrecheck.types';
import { rejectConstruction } from './intents/constructionCommand.types';
import { precheckConstructionCommand } from './precheckConstructionCommand';

function deny(): tConstructionPrecheckResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

// Check the originating token before reading untrusted command fields or owner facts.
// Trusted local capabilities must remain coherent throughout this synchronous call.
export function precheckContextualConstructionCommand(
  context: iCommandContextReader,
  sources: iConstructionPrecheckSources,
  token: unknown,
  input: unknown,
): tConstructionPrecheckResult {
  const participantId = context.currentParticipant(token);
  if (participantId === undefined) return deny();
  const envelope = readDefinitionRecord(input);
  if (
    !envelope ||
    !hasExactDefinitionKeys(envelope, ['kind', 'participantId', 'ruleRevision', 'payload'])
  )
    return rejectConstruction('invalidShape');
  if (!isDefinitionRevision(envelope.participantId)) return rejectConstruction('invalidValue');
  if (envelope.participantId !== participantId) return deny();

  // Delegate exactly once, including pose normalization. Never issue or refresh a token here.
  return precheckConstructionCommand(sources, envelope);
}
