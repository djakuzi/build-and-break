/** A timeline-local semantic identifier, never a native handle or capability. */
export type tRigidGroupId = number;

export type tRigidGroupReservation =
  | { readonly kind: 'ok'; readonly firstId: tRigidGroupId | null; readonly highWater: number }
  | { readonly kind: 'rejected'; readonly reason: 'invalid' | 'exhausted' };

/** Reserve a closed interval in constant space; never increment beyond a safe integer. */
export function reserveRigidGroupIds(highWater: number, count: number): tRigidGroupReservation {
  if (
    !Number.isSafeInteger(highWater) ||
    highWater < 0 ||
    !Number.isSafeInteger(count) ||
    count < 0
  )
    return Object.freeze({ kind: 'rejected', reason: 'invalid' });
  if (count > Number.MAX_SAFE_INTEGER - highWater)
    return Object.freeze({ kind: 'rejected', reason: 'exhausted' });
  return Object.freeze({
    kind: 'ok',
    firstId: count === 0 ? null : highWater + 1,
    highWater: highWater + count,
  });
}
