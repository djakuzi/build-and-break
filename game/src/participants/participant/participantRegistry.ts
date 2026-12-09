import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import { readDefinitionArray } from '../../definitions/validation/validateDefinition';
import type {
  iParticipantRegistry,
  tParticipantRegistryRejectionReason,
  tParticipantRegistryResult,
} from './participant.types';

function reject(reason: tParticipantRegistryRejectionReason): tParticipantRegistryResult {
  return Object.freeze({ kind: 'rejected', reason });
}

export function createParticipantRegistry(input: unknown): tParticipantRegistryResult {
  const array = readDefinitionArray(input, 1, 2);
  if (array.kind === 'rejected')
    return reject(
      array.reason === 'capacity'
        ? 'capacity'
        : array.reason === 'invalidValue'
          ? 'invalidValue'
          : 'invalidShape',
    );

  const members = new Set<number>();
  for (const id of array.value) {
    if (!isDefinitionRevision(id)) return reject('invalidValue');
    if (members.has(id)) return reject('duplicateId');
    members.add(id);
  }

  const value: iParticipantRegistry = Object.freeze({
    participantIds: Object.freeze([...members].sort((a, b) => a - b)),
    hasParticipant(id: unknown): boolean {
      return isDefinitionRevision(id) && members.has(id);
    },
  });
  return Object.freeze({ kind: 'ok', value });
}
