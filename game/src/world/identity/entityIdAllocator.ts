// World-owned arithmetic for a provisional entity ID. No live reservation,
// ECS token or mutation: the caller must carry the returned high-water in
// the selected coherent candidate. All addressable entity kinds share it.
export type tEntityIdProposal =
  | { readonly kind: 'ok'; readonly id: number; readonly highWater: number }
  | { readonly kind: 'rejected'; readonly reason: 'invalid' | 'exhausted' };

export function proposeEntityId(highWater: number): tEntityIdProposal {
  if (!Number.isSafeInteger(highWater) || highWater < 0)
    return Object.freeze({ kind: 'rejected', reason: 'invalid' });
  if (highWater === Number.MAX_SAFE_INTEGER)
    return Object.freeze({ kind: 'rejected', reason: 'exhausted' });
  const id = highWater + 1;
  return Object.freeze({ kind: 'ok', id, highWater: id });
}
