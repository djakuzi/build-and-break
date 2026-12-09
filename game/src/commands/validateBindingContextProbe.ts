import { isDefinitionRevision } from '../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type { iCommandContextReader, tBindingContextProbeResult } from './commandContext.types';

function deny(): tBindingContextProbeResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function isChannel(value: unknown): value is 'drive' | 'aim' {
  return value === 'drive' || value === 'aim';
}

// Qualification-only binding predicate; not a command kind or control acquisition.
// The current trusted owner read is repeated on each call, and faults propagate.
export function validateBindingContextProbe(
  context: iCommandContextReader,
  readBinding: (participantId: number) => unknown,
  token: unknown,
  input: unknown,
): tBindingContextProbeResult {
  const participantId = context.currentParticipant(token);
  if (participantId === undefined) return deny();
  const query = readDefinitionRecord(input);
  if (
    !query ||
    !hasExactDefinitionKeys(query, [
      'participantId',
      'targetId',
      'channel',
      'expectedBindingRevision',
    ])
  )
    return deny();
  if (
    !isDefinitionRevision(query.participantId) ||
    query.participantId !== participantId ||
    !isDefinitionRevision(query.targetId) ||
    !isChannel(query.channel) ||
    !isDefinitionRevision(query.expectedBindingRevision)
  )
    return deny();

  const fact = readDefinitionRecord(readBinding(participantId));
  if (!fact || !hasExactDefinitionKeys(fact, ['participantId', 'targetId', 'channel', 'revision']))
    return deny();
  if (
    !isDefinitionRevision(fact.participantId) ||
    fact.participantId !== participantId ||
    !isDefinitionRevision(fact.targetId) ||
    fact.targetId !== query.targetId ||
    !isChannel(fact.channel) ||
    fact.channel !== query.channel ||
    !isDefinitionRevision(fact.revision) ||
    fact.revision !== query.expectedBindingRevision
  )
    return deny();
  return Object.freeze({ kind: 'allowedCandidate' });
}
