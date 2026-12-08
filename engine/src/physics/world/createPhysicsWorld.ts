import {
  createOwnedWorld,
  createOwnedGeometryWorld,
  getRuntimeStatus,
  prepareRuntime,
  restoreOwnedWorld,
} from '../backend/rapier.generated.js';
import type {
  iPhysicsRestoredWorld,
  iPhysicsGeometryWorld,
  iPhysicsSnapshot,
  iPhysicsWorld,
  tPhysicsProfile,
  tPhysicsRuntimeStatus,
} from './world.types';

function validateProfile(profile: tPhysicsProfile): void {
  if (profile !== 'ph01-x-axis-v1') throw Error('Unsupported physics profile');
}

export function preparePhysicsRuntime(): Promise<void> {
  return prepareRuntime();
}
export function getPhysicsRuntimeStatus(): tPhysicsRuntimeStatus {
  return getRuntimeStatus();
}
export function createPhysicsWorld(profile: tPhysicsProfile): iPhysicsWorld {
  validateProfile(profile);
  return createOwnedWorld();
}
export function restorePhysicsWorld(
  profile: tPhysicsProfile,
  snapshot: iPhysicsSnapshot,
): iPhysicsRestoredWorld {
  validateProfile(profile);
  return restoreOwnedWorld(snapshot);
}

export function createPhysicsGeometryWorld(profile: 'ph02-geometry-v1'): iPhysicsGeometryWorld {
  if (profile !== 'ph02-geometry-v1') throw Error('Unsupported geometry physics profile');
  return createOwnedGeometryWorld();
}
