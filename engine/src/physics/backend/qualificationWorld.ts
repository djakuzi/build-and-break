import { createWorld, prepareRuntime } from './rapier.generated.js';
import type { iQualificationWorld } from './rapier.generated.js';

// Internal qualification entry, deliberately not exported by @engine.
export async function createQualificationWorld(velocity: number): Promise<iQualificationWorld> {
  await prepareRuntime();
  return createWorld(velocity);
}
