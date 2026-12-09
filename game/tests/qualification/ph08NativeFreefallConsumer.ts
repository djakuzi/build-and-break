// PH08.3C: actual public physics observations, fixture-local attribution only.
import { createPhysicsSimulationWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryVector,
  iPhysicsSimulationWorld,
  iSimulationBodyState,
  iSimulationColliderDescriptor,
  iSimulationStepObservation,
} from '@engine';

type Vec = [number, number, number];
type Dynamic = Extract<iSimulationBodyState, { kind: 'dynamic' }>;
type Residual = { id: number; force: Vec; moment: Vec };
type FixtureEvidence = {
  parts: Residual[];
  complete: boolean;
  unknownContact: boolean;
  graphRevision: number;
  evidenceRevision: number;
};
type ModelInput = {
  parts: Residual[];
  edges: {
    id: number;
    a: number;
    b: number;
    kind: 'rigid';
    anchor: Vec;
    forceScale: number;
    momentScale: number;
  }[];
  reference: Vec;
  dt: number;
  graphRevision: number;
  evidenceRevision: number;
  complete: boolean;
  dof: 'full6';
};
type ModelResult =
  | {
      kind: 'ok';
      method: string;
      loads: Residual[];
      objective: number;
      maxForceResidual: number;
      maxMomentResidual: number;
    }
  | { kind: 'invalid' | 'uncertain'; reason: string };
type Solve = (input: ModelInput) => ModelResult;

const v = (x = 0, y = 0, z = 0): iGeometryVector => ({ x, y, z });
const arr = (a: iGeometryVector): Vec => [a.x, a.y, a.z];
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: Vec) => Math.hypot(...a);
const gravity: Vec = [0, -9.81, 0];
const zero = (): Vec => [0, 0, 0];

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw Error(message);
}
function dynamic(state: iSimulationBodyState): Dynamic {
  check(state.kind === 'dynamic', 'dynamic state required');
  return state;
}
function cube(x: number): iSimulationColliderDescriptor {
  return {
    shape: { kind: 'cuboid', halfExtentsMeters: v(0.5, 0.5, 0.5) },
    localPositionMeters: v(x),
    densityKgPerM3: 2,
    sensor: false,
    collisionGroups: { membership: 1, filter: 1 },
    solverGroups: { membership: 1, filter: 1 },
  };
}
function identityError(state: Dynamic): number {
  const q = state.pose.rotation;
  return 2 * Math.atan2(Math.hypot(q.x, q.y, q.z), Math.abs(q.w));
}
function checkState(state: Dynamic): void {
  const q = state.pose.rotation;
  check(Math.abs(state.massKg - 4) <= 1e-5 + 1e-4 * 4, 'aggregate mass');
  check(norm(arr(state.localComMeters)) <= 4e-4, 'local COM');
  check(!state.sleeping, 'unexpected sleeping');
  check(norm(arr(state.angularVelocityRadiansPerSecond)) <= 1e-6, 'angular motion');
  check(
    Number.isFinite(q.w) && Math.abs(Math.hypot(q.x, q.y, q.z, q.w) - 1) <= 1e-6,
    'unit orientation',
  );
  check(identityError(state) <= 1e-6, 'orientation');
  check(arr(state.pose.position).every(Number.isFinite), 'finite position');
  check(arr(state.linearVelocityMetersPerSecond).every(Number.isFinite), 'finite velocity');
}
function modelInput(evidence: FixtureEvidence, dt: number): ModelInput {
  return {
    parts: evidence.parts.map((p) => ({
      id: p.id,
      force: [...p.force],
      moment: [...p.moment],
    })),
    edges: [{ id: 1, a: 1, b: 2, kind: 'rigid', anchor: zero(), forceScale: 1, momentScale: 1 }],
    reference: zero(),
    dt,
    graphRevision: evidence.graphRevision,
    evidenceRevision: evidence.evidenceRevision,
    complete: evidence.complete && !evidence.unknownContact,
    dof: 'full6',
  };
}

export async function runNativeFreefall(solve: Solve) {
  const cases: { name: string; pass: boolean }[] = [];
  const failures: { name: string; error: string }[] = [];
  const observations: unknown[] = [];
  const cleanupErrors: string[] = [];
  const owned = new Set<iPhysicsSimulationWorld>();
  let steps = 0;
  let worlds = 0;
  let saved: { evidence: FixtureEvidence; dt: number } | undefined;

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
  function release(world: iPhysicsSimulationWorld): void {
    if (!owned.delete(world)) return;
    try {
      world.dispose();
      world.dispose();
      check(world.status() === 'disposed', 'disposal status');
    } catch (error) {
      cleanupErrors.push(String(error));
      throw error;
    }
  }

  try {
    await preparePhysicsRuntime();
    for (const n of [1, 2, 4] as const) {
      const prefix = 'N=' + n + ' ';
      let world: iPhysicsSimulationWorld | undefined;
      let body: ReturnType<iPhysicsSimulationWorld['createBody']> | undefined;
      let before: Dynamic | undefined;
      let after: Dynamic | undefined;
      let dt = 0;
      const batches: iSimulationStepObservation[] = [];
      const states: Dynamic[] = [];
      const admitted = test(prefix + 'admission', () => {
        world = createPhysicsSimulationWorld('ph03-simulation-v1', {
          substeps: n,
          baseGravityMetersPerSecondSquared: v(...gravity),
        });
        owned.add(world);
        worlds++;
        body = world.createBody({
          kind: 'dynamic',
          positionMeters: v(),
          linearVelocityMetersPerSecond: v(),
          gravityScale: 1,
          canSleep: false,
          colliders: [cube(-1), cube(1)],
        });
        before = dynamic(world.readBodyState(body.body));
        checkState(before);
        check(norm(arr(before.pose.position)) <= 1e-8, 'initial origin');
        check(norm(arr(before.linearVelocityMetersPerSecond)) <= 1e-8, 'initial velocity');
        check(
          body.colliders.length === 2 && body.colliders[0] !== body.colliders[1],
          'distinct collider tokens',
        );
        check(world.counts().bodies === 1 && world.counts().colliders === 2, 'counts');
        check(
          world.config().substeps === n &&
            norm(sub(arr(world.config().baseGravityMetersPerSecondSquared), gravity)) <= 1e-8,
          'configuration',
        );
      });
      const sampled = test(prefix + 'sample sequence', () => {
        check(admitted && world !== undefined && body !== undefined, 'admission prerequisite');
        for (let i = 0; i < n; i++) {
          const batch = world.step();
          steps++;
          batches.push(batch);
          check(batch.stepIndex === i + 1, 'ordinal');
          check(
            Number.isFinite(batch.dtSeconds) && Math.abs(batch.dtSeconds - 1 / (60 * n)) <= 1e-8,
            'sample dt',
          );
          check(
            !batch.collisions.length && !batch.forces.length && !batch.manifolds.length,
            'unexpected contact coverage',
          );
          check(
            Object.isFrozen(batch) &&
              Object.isFrozen(batch.collisions) &&
              Object.isFrozen(batch.forces) &&
              Object.isFrozen(batch.manifolds),
            'copied batch',
          );
          dt += batch.dtSeconds;
          after = dynamic(world.readBodyState(body.body));
          states.push(after);
          checkState(after);
        }
        check(Math.abs(dt - 1 / 60) <= 4e-8, 'logical interval');
      });
      const motion = test(prefix + 'freefall motion', () => {
        check(sampled && before !== undefined && after !== undefined, 'sample prerequisite');
        const delta = sub(
          arr(after.linearVelocityMetersPerSecond),
          arr(before.linearVelocityMetersPerSecond),
        );
        const expected = mul(gravity, dt);
        check(norm(sub(delta, expected)) <= 1e-6 + 1e-5 * norm(expected), 'velocity delta');
        for (const state of states) {
          const displacement = sub(arr(state.pose.position), arr(before.pose.position));
          check(
            norm(displacement) <= 0.01 &&
              Math.abs(displacement[0]) <= 1e-6 &&
              Math.abs(displacement[2]) <= 1e-6,
            'displacement envelope',
          );
        }
      });
      test(prefix + 'residual and zero cut', () => {
        check(motion && before !== undefined && after !== undefined, 'motion prerequisite');
        const delta = sub(
          arr(after.linearVelocityMetersPerSecond),
          arr(before.linearVelocityMetersPerSecond),
        );
        const acceleration = mul(delta, 1 / dt);
        const force = mul(sub(acceleration, gravity), 2);
        // Identity orientation is separately verified at all sampled boundaries.
        const initialCom = add(arr(before.pose.position), arr(before.localComMeters));
        const finalCom = add(arr(after.pose.position), arr(after.localComMeters));
        const meanCom = mul(add(initialCom, finalCom), 0.5);
        const parts = [-1, 1].map((x, i): Residual => ({
          id: i + 1,
          force: [...force],
          moment: cross(add(meanCom, [x, 0, 0]), force),
        }));
        observations.push({
          n,
          dt,
          before,
          after,
          states,
          batches: batches.map((b) => ({
            stepIndex: b.stepIndex,
            dtSeconds: b.dtSeconds,
            collisions: b.collisions.length,
            forces: b.forces.length,
            manifolds: b.manifolds.length,
          })),
          acceleration,
          parts,
        });
        check(
          parts.every((p) => norm(p.force) <= 0.0004 && norm(p.moment) <= 0.0004),
          'part residual',
        );
        const [proximal, distal] = parts;
        check(
          parts.length === 2 && proximal !== undefined && distal !== undefined,
          'two measured part residuals required',
        );
        check(
          norm(add(proximal.force, distal.force)) <= 0.001 &&
            norm(add(proximal.moment, distal.moment)) <= 0.001,
          'group residual',
        );
        const evidence: FixtureEvidence = {
          parts,
          complete: true,
          unknownContact: false,
          graphRevision: 1,
          evidenceRevision: 1,
        };
        const result = solve(modelInput(evidence, dt));
        observations.push({ n, solver: result });
        check(
          result.kind === 'ok' && result.method === 'tree' && result.loads.length === 1,
          'solver disposition',
        );
        const cut = result.loads[0];
        check(cut !== undefined, 'single cut required');
        check(
          cut.id === 1 && norm(cut.force) <= 0.001 && norm(cut.moment) <= 0.001,
          'independent zero cut oracle',
        );
        check(
          norm(sub(cut.force, distal.force)) <= 1e-8 &&
            norm(sub(cut.moment, distal.moment)) <= 1e-8,
          'measured distal cut',
        );
        saved = { evidence, dt };
      });
      test(prefix + 'disposal and stale token', () => {
        check(world !== undefined, 'world acquisition prerequisite');
        release(world);
        check(body !== undefined, 'body acquisition prerequisite');
        let rejected = false;
        try {
          world.readBodyState(body.body);
        } catch {
          rejected = true;
        }
        check(rejected, 'disposed token accepted');
      });
    }
    for (const [name, patch, reason] of [
      ['missing coverage', { complete: false }, 'coverage'],
      ['unknown contact attribution', { unknownContact: true }, 'coverage'],
      ['stale revision', { evidenceRevision: 2 }, 'revision'],
    ] as const) {
      test(name, () => {
        check(saved !== undefined, 'successful measured fixture prerequisite');
        const result = solve(modelInput({ ...saved.evidence, ...patch }, saved.dt));
        check(
          result.kind === 'uncertain' && result.reason === reason && !('loads' in result),
          'unavailable evidence produced valid load',
        );
      });
    }
  } catch (error) {
    failures.push({ name: 'runtime', error: String(error) });
  } finally {
    for (const world of owned) {
      try {
        release(world);
      } catch {
        /* retained cleanup error */
      }
    }
  }
  return {
    status:
      cases.length === 18 &&
      failures.length === 0 &&
      cleanupErrors.length === 0 &&
      steps === 7 &&
      worlds === 3 &&
      owned.size === 0
        ? 'PASS'
        : 'FAIL',
    cases,
    failures,
    observations,
    steps,
    worlds,
    ownedRemaining: owned.size,
    cleanupErrors,
  };
}
