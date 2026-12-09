export type tParticipantRegistryRejectionReason =
  | 'invalidShape'
  | 'invalidValue'
  | 'capacity'
  | 'duplicateId';

export type tParticipantRegistryResult =
  | { readonly kind: 'ok'; readonly value: iParticipantRegistry }
  | { readonly kind: 'rejected'; readonly reason: tParticipantRegistryRejectionReason };

// Fixed semantic membership, independent of transport identity, asset ownership and binding.
export interface iParticipantRegistry {
  readonly participantIds: readonly number[];
  hasParticipant(id: unknown): boolean;
}
