import { createPhysicsGeometryWorld } from '@engine';
import type { iGeometryPose } from '@engine';
import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import { resolvePartDefinition } from '../../definitions/parts/resolvePartDefinition';
import type { iConstructionPoseDraft } from './createConstructionPoseDraft';

// Internal strict no-intersection qualification, not product mating or contact policy.
// Runtime must already be prepared. No native handle escapes this synchronous check.
export function checkAuthoredCuboidClearance(
  catalog: iDefinitionCatalog,
  state: iConstructionPoseDraft,
  candidatePartId: number,
  createWorld: typeof createPhysicsGeometryWorld = createPhysicsGeometryWorld,
): boolean {
  function geometry(partId: number) {
    const part = state.semantic.parts.find((p) => p.partId === partId);
    const entry = state.poses.find((p) => p.partId === partId);
    if (!part || !entry) throw Error('Missing authored geometry');
    const definition = catalog.readPart(part.definitionRef);
    if (definition.kind !== 'ok') throw Error('Missing authored definition');
    const resolved = resolvePartDefinition(
      definition.value,
      catalog.readMaterial,
      part.configuration,
    );
    if (resolved.kind !== 'ok') throw Error('Invalid authored configuration');
    const pose: iGeometryPose = {
      position: entry.pose.positionMeters,
      rotation: entry.pose.rotation,
    };
    return {
      pose,
      halfExtentsMeters: {
        x: resolved.value.lengthMeters / 2,
        y: resolved.value.widthMeters / 2,
        z: resolved.value.heightMeters / 2,
      },
    };
  }
  const candidate = geometry(candidatePartId);
  const world = createWorld('ph02-geometry-v1');
  try {
    for (const part of state.semantic.parts) {
      if (part.partId === candidatePartId) continue;
      const obstacle = geometry(part.partId);
      world.createBody('fixed', obstacle.pose, [
        {
          shape: { kind: 'cuboid', halfExtentsMeters: obstacle.halfExtentsMeters },
          localPose: { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } },
          densityKgPerM3: 0,
          membership: 1,
          filter: 2,
          sensor: false,
        },
      ]);
    }
    const count = state.semantic.parts.length - 1;
    const counts = world.counts();
    if (counts.bodies !== count || counts.colliders !== count)
      throw Error('Incomplete authored geometry projection');
    return (
      world.overlapCuboid(candidate.pose, candidate.halfExtentsMeters, {
        membership: 2,
        filter: 1,
        includeSensors: false,
      }).length === 0
    );
  } finally {
    world.dispose();
  }
}
