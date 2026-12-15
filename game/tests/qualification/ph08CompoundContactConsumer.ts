// PH08 bounded multi-collider contact attribution; no general load or torque claim.
import { createPhysicsSimulationWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryVector,
  iPhysicsSimulationWorld,
  iSimulationBodyDescriptor,
  iSimulationBodyState,
  iSimulationColliderDescriptor,
  iSimulationColliderRef,
  iSimulationStepObservation,
} from '@engine';

const v = (x = 0, y = 0, z = 0): iGeometryVector => ({ x, y, z });
const groups = { membership: 1, filter: 1 };
const cube = (x: number): iSimulationColliderDescriptor => ({
  shape: { kind: 'cuboid', halfExtentsMeters: v(0.5, 0.5, 0.5) },
  localPositionMeters: v(x),
  densityKgPerM3: 2,
  sensor: false,
  collisionGroups: groups,
  solverGroups: groups,
});
const floor: iSimulationBodyDescriptor = {
  kind: 'fixed',
  positionMeters: v(0, -0.5),
  linearVelocityMetersPerSecond: v(),
  gravityScale: 0,
  canSleep: false,
  colliders: [
    { ...cube(0), shape: { kind: 'cuboid', halfExtentsMeters: v(4, 0.5, 4) }, densityKgPerM3: 0 },
  ],
};
type Dynamic = Extract<iSimulationBodyState, { kind: 'dynamic' }>;
function requireFact(value: boolean, message: string): asserts value {
  if (!value) throw Error(message);
}
function dynamic(state: iSimulationBodyState): Dynamic {
  requireFact(state.kind === 'dynamic', 'dynamic state');
  return state;
}
const finite = (a: iGeometryVector) => [a.x, a.y, a.z].every(Number.isFinite);
const norm = (a: iGeometryVector) => Math.hypot(a.x, a.y, a.z);
const close = (actual: number, expected: number) =>
  Number.isFinite(actual) && Math.abs(actual - expected) <= 1e-4 + 1e-3 * Math.abs(expected);

export async function runCompoundContact() {
  const cases: { name: string; pass: boolean }[] = [];
  const failures: { name: string; error: string }[] = [];
  const observations: unknown[] = [];
  const cleanupErrors: string[] = [];
  let steps = 0;
  let worlds = 0;
  let owned = 0;
  function test(name: string, operation: () => void): boolean {
    try {
      operation();
      cases.push({ name, pass: true });
      return true;
    } catch (error) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(error) });
      return false;
    }
  }
  await preparePhysicsRuntime();
  for (const n of [1, 2, 4] as const) {
    for (const reverse of [false, true]) {
      const prefix = 'N=' + n + ' reverse=' + reverse + ' ';
      let world: iPhysicsSimulationWorld | undefined;
      let body: ReturnType<iPhysicsSimulationWorld['createBody']> | undefined;
      let before: Dynamic | undefined;
      let after: Dynamic | undefined;
      let floorRef: iSimulationColliderRef | undefined;
      let left: iSimulationColliderRef | undefined;
      let right: iSimulationColliderRef | undefined;
      const sum = { left: 0, right: 0 };
      const integral = { left: 0, right: 0 };
      const positive = { left: 0, right: 0 };
      const samples: unknown[] = [];
      let retained: iSimulationStepObservation | undefined;
      let retainedJson: string | undefined;
      let retainedChecked = false;
      const admitted = test(prefix + 'admission', () => {
        world = createPhysicsSimulationWorld('ph03-simulation-v1', {
          substeps: n,
          baseGravityMetersPerSecondSquared: v(),
        });
        worlds++;
        owned++;
        const descriptor: iSimulationBodyDescriptor = {
          kind: 'dynamic',
          positionMeters: v(0, 0.6),
          linearVelocityMetersPerSecond: v(0, -2),
          gravityScale: 0,
          canSleep: false,
          colliders: reverse ? [cube(1), cube(-1)] : [cube(-1), cube(1)],
        };
        if (reverse) {
          body = world.createBody(descriptor);
          floorRef = world.createBody(floor).colliders[0];
        } else {
          floorRef = world.createBody(floor).colliders[0];
          body = world.createBody(descriptor);
        }
        left = body.colliders[reverse ? 1 : 0];
        right = body.colliders[reverse ? 0 : 1];
        requireFact(
          floorRef !== undefined &&
            left !== undefined &&
            right !== undefined &&
            new Set([floorRef, left, right]).size === 3,
          'three distinct tokens',
        );
        before = dynamic(world.readBodyState(body.body));
        requireFact(close(before.massKg, 4) && norm(before.localComMeters) <= 4e-4, 'mass and COM');
        requireFact(
          close(before.linearVelocityMetersPerSecond.y, -2) &&
            Math.abs(before.linearVelocityMetersPerSecond.x) <= 1e-6 &&
            Math.abs(before.linearVelocityMetersPerSecond.z) <= 1e-6,
          'initial velocity',
        );
        requireFact(
          world.counts().bodies === 2 && world.counts().colliders === 3,
          'native inventory',
        );
      });
      const mapped = test(prefix + 'sample and map', () => {
        requireFact(
          admitted && world !== undefined && body !== undefined && floorRef !== undefined,
          'admission prerequisite',
        );
        const side = (pair: readonly iSimulationColliderRef[]): 'left' | 'right' => {
          requireFact(
            pair.length === 2 && floorRef !== undefined && pair.includes(floorRef),
            'unknown floor pair',
          );
          const other = pair[0] === floorRef ? pair[1] : pair[0];
          requireFact(other === left || other === right, 'unknown child token');
          return other === left ? 'left' : 'right';
        };
        for (let k = 0; k < 30 * n; k++) {
          const batch = world.step();
          steps++;
          requireFact(
            batch.stepIndex === k + 1 && Math.abs(batch.dtSeconds - 1 / (60 * n)) <= 1e-8,
            'sample ordinal and interval',
          );
          requireFact(
            Object.isFrozen(batch) &&
              Object.isFrozen(batch.manifolds) &&
              Object.isFrozen(batch.forces),
            'copied batch',
          );
          const sample = {
            ordinal: batch.stepIndex,
            dt: batch.dtSeconds,
            left: 0,
            right: 0,
            forceLeft: 0,
            forceRight: 0,
          };
          for (const event of batch.collisions) side(event.pair);
          for (const manifold of batch.manifolds) {
            const id = side(manifold.pair);
            requireFact(
              (reverse ? manifold.pair[1] : manifold.pair[0]) === floorRef,
              'canonical manifold pair',
            );
            requireFact(
              Object.isFrozen(manifold) &&
                Object.isFrozen(manifold.points) &&
                finite(manifold.normalWorld),
              'copied manifold',
            );
            for (const point of manifold.points) {
              const impulse = point.contactImpulseNewtonSeconds;
              requireFact(Number.isFinite(impulse) && impulse >= 0, 'nonnegative normal impulse');
              if (impulse > 0) {
                requireFact(
                  Math.hypot(
                    manifold.normalWorld.x,
                    manifold.normalWorld.y - (reverse ? -1 : 1),
                    manifold.normalWorld.z,
                  ) <= 0.0011,
                  'positive impulse vertical normal',
                );
                positive[id]++;
                if (!retained) {
                  retained = batch;
                  retainedJson = JSON.stringify(batch);
                }
              }
              sum[id] += impulse;
              sample[id] += impulse;
            }
          }
          for (const event of batch.forces) {
            const id = side(event.pair);
            requireFact(
              Number.isFinite(event.totalForceMagnitudeNewtons) &&
                event.totalForceMagnitudeNewtons >= 0,
              'force magnitude',
            );
            const value = event.totalForceMagnitudeNewtons * batch.dtSeconds;
            integral[id] += value;
            if (id === 'left') sample.forceLeft += value;
            else sample.forceRight += value;
          }
          after = dynamic(world.readBodyState(body.body));
          requireFact(
            finite(after.linearVelocityMetersPerSecond) && finite(after.pose.position),
            'finite body state',
          );
          samples.push({ ...sample, velocity: after.linearVelocityMetersPerSecond });
        }
        retainedChecked = retained !== undefined && JSON.stringify(retained) === retainedJson;
      });
      test(prefix + 'both child observations', () => {
        requireFact(
          mapped && positive.left > 0 && positive.right > 0 && sum.left > 0 && sum.right > 0,
          'missing positive child observation',
        );
      });
      test(prefix + 'linear momentum closure', () => {
        requireFact(mapped && before !== undefined && after !== undefined, 'sample prerequisite');
        const delta =
          4 * (after.linearVelocityMetersPerSecond.y - before.linearVelocityMetersPerSecond.y);
        requireFact(
          after.pose.position.y >= 0.45 && Math.abs(after.linearVelocityMetersPerSecond.y) <= 0.25,
          'bounded stopped motion',
        );
        requireFact(
          Math.hypot(
            after.linearVelocityMetersPerSecond.x,
            after.linearVelocityMetersPerSecond.z,
          ) <= 0.0011,
          'no lateral momentum',
        );
        requireFact(
          delta > 0 && close(sum.left + sum.right, delta),
          'normal impulse versus measured delta momentum',
        );
      });
      test(prefix + 'separate scalar force integral', () => {
        requireFact(
          mapped && close(integral.left, sum.left) && close(integral.right, sum.right),
          'pair force integral versus geometric normal impulse',
        );
      });
      test(prefix + 'retention and disposal', () => {
        requireFact(world !== undefined && body !== undefined, 'acquisition prerequisite');
        try {
          world.dispose();
          world.dispose();
          requireFact(world.status() === 'disposed', 'disposed status');
          owned--;
        } catch (error) {
          cleanupErrors.push(String(error));
          throw error;
        }
        let rejected = false;
        try {
          world.readBodyState(body.body);
        } catch {
          rejected = true;
        }
        requireFact(
          rejected &&
            retainedChecked &&
            retained !== undefined &&
            JSON.stringify(retained) === retainedJson,
          'stale rejection or retained batch',
        );
      });
      observations.push({ n, reverse, before, after, sum, integral, positive, samples });
      if (world && world.status() !== 'disposed') {
        try {
          world.dispose();
          if (world.status() === 'disposed') owned--;
        } catch (error) {
          cleanupErrors.push(String(error));
        }
      }
    }
  }
  return {
    status:
      cases.length === 36 &&
      failures.length === 0 &&
      cleanupErrors.length === 0 &&
      worlds === 6 &&
      steps === 420 &&
      owned === 0
        ? 'PASS'
        : 'FAIL',
    cases,
    failures,
    observations,
    steps,
    worlds,
    ownedRemaining: owned,
    cleanupErrors,
  };
}
