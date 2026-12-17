import {
  createOwnedWorld,
  createOwnedGeometryWorld,
  createOwnedSimulationWorld,
  createOwnedPassiveJointWorld,
  getRuntimeStatus,
  prepareRuntime,
  restoreOwnedWorld,
} from '../backend/rapier.generated.js';
import type {
  iPhysicsRestoredWorld,
  iPhysicsGeometryWorld,
  iPhysicsSimulationWorld,
  iPassiveJointConfig,
  iPhysicsPassiveJointWorld,
  iSimulationConfig,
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

export function createPhysicsSimulationWorld(
  profile:
    | 'ph03-simulation-v1'
    | 'ph08-two-pad-clamp-v2'
    | 'ph08-two-pad-clamp-filter-v1'
    | 'ph08-two-segment-cut-v1',
  config: iSimulationConfig,
): iPhysicsSimulationWorld {
  if (
    profile !== 'ph03-simulation-v1' &&
    profile !== 'ph08-two-pad-clamp-v2' &&
    profile !== 'ph08-two-pad-clamp-filter-v1' &&
    profile !== 'ph08-two-segment-cut-v1'
  )
    throw Error('Unsupported simulation physics profile');
  return createOwnedSimulationWorld(config, profile);
}

export function createPhysicsPassiveJointWorld(
  profile: 'ph04-passive-joint-v1',
  config: iPassiveJointConfig,
): iPhysicsPassiveJointWorld {
  if (profile !== 'ph04-passive-joint-v1') throw Error('Unsupported passive physics profile');
  return createOwnedPassiveJointWorld(config);
}
