import {
  createOwnedWorld,
  createWorld,
  getRuntimeStatus,
  prepareRuntime,
} from './rapier.generated.js';
import type {
  iBodyRef,
  iColliderRef,
  iOwnedWorld,
  iQualificationWorld,
} from './rapier.generated.js';

// Internal qualification entry, deliberately not exported by @engine.
export { createOwnedWorld, getRuntimeStatus, prepareRuntime };
export type { iBodyRef, iColliderRef, iOwnedWorld };

export async function createQualificationWorld(velocity: number): Promise<iQualificationWorld> {
  await prepareRuntime();
  return createWorld(velocity);
}
