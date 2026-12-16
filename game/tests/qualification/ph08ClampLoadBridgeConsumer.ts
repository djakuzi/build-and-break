import { evaluateStructuralLoads, prepareProductionFixture } from './ph08ProductionLoadAdapter';
import type { iLoadCapture, iLoadWrench } from '../../src/construction/loads/structuralLoad.types';
import { createPhysicsSimulationWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryVector,
  iSimulationBodyDescriptor,
  iSimulationBodyState,
  iSimulationColliderDescriptor,
} from '@engine';

const v = (x = 0, y = 0, z = 0): iGeometryVector => ({ x, y, z });
const add = (a: iGeometryVector, b: iGeometryVector) => v(a.x + b.x, a.y + b.y, a.z + b.z);
const subtract = (a: iGeometryVector, b: iGeometryVector) => v(a.x - b.x, a.y - b.y, a.z - b.z);
const multiply = (a: iGeometryVector, n: number) => v(a.x * n, a.y * n, a.z * n);
const cross = (a: iGeometryVector, b: iGeometryVector) =>
  v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const norm = (a: iGeometryVector) => Math.hypot(a.x, a.y, a.z);
const finite = (a: iGeometryVector) => [a.x, a.y, a.z].every(Number.isFinite);
type Dynamic = Extract<iSimulationBodyState, { kind: 'dynamic' }>;
function requireFact(value: boolean, message: string): asserts value {
  if (!value) throw Error(message);
}
function dynamic(state: iSimulationBodyState): Dynamic {
  requireFact(state.kind === 'dynamic', 'dynamic state');
  return state;
}
function rotate(
  q: { readonly x: number; readonly y: number; readonly z: number; readonly w: number },
  p: iGeometryVector,
): iGeometryVector {
  const tx = 2 * (q.y * p.z - q.z * p.y);
  const ty = 2 * (q.z * p.x - q.x * p.z);
  const tz = 2 * (q.x * p.y - q.y * p.x);
  return v(
    p.x + q.w * tx + q.y * tz - q.z * ty,
    p.y + q.w * ty + q.z * tx - q.x * tz,
    p.z + q.w * tz + q.x * ty - q.y * tx,
  );
}
const conjugate = (q: Dynamic['pose']['rotation']) => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });
function com(state: Dynamic): iGeometryVector {
  return add(state.pose.position, rotate(state.pose.rotation, state.localComMeters));
}
function spinMomentum(state: Dynamic, inertia: iGeometryVector): iGeometryVector {
  const localOmega = rotate(conjugate(state.pose.rotation), state.angularVelocityRadiansPerSecond);
  return rotate(
    state.pose.rotation,
    v(inertia.x * localOmega.x, inertia.y * localOmega.y, inertia.z * localOmega.z),
  );
}
const groups = { membership: 1, filter: 1 };
const ball = (densityKgPerM3: number): iSimulationColliderDescriptor => ({
  shape: { kind: 'ball', radiusMeters: 0.05 },
  localPositionMeters: v(),
  densityKgPerM3,
  sensor: false,
  collisionGroups: groups,
  solverGroups: groups,
});
const beamCollider: iSimulationColliderDescriptor = {
  shape: { kind: 'cuboid', halfExtentsMeters: v(1.2, 0.1, 0.1) },
  localPositionMeters: v(),
  densityKgPerM3: 2 / (2.4 * 0.2 * 0.2),
  sensor: false,
  collisionGroups: groups,
  solverGroups: groups,
};
const fixed = (positionMeters: iGeometryVector): iSimulationBodyDescriptor => ({
  kind: 'fixed',
  positionMeters,
  linearVelocityMetersPerSecond: v(),
  gravityScale: 0,
  canSleep: false,
  colliders: [ball(0)],
});
const dynamicBody = (
  positionMeters: iGeometryVector,
  colliders: readonly iSimulationColliderDescriptor[],
): iSimulationBodyDescriptor => ({
  kind: 'dynamic',
  positionMeters,
  linearVelocityMetersPerSecond: v(),
  gravityScale: 1,
  canSleep: false,
  colliders,
});
const loadDensity = 1 / ((4 / 3) * Math.PI * 0.05 ** 3);

// One actual native beam is one projected part. The loose load is external.
const tuple = (a: iGeometryVector) => [a.x, a.y, a.z] as const;
function momentum(state: Dynamic) {
  const p = multiply(state.linearVelocityMetersPerSecond, state.massKg);
  const m = state.massKg;
  const inertia = v((m / 3) * 0.02, (m / 3) * 1.45, (m / 3) * 1.45);
  return { p, l: add(spinMomentum(state, inertia), cross(com(state), p)) };
}
function wrench(p: iGeometryVector, l: iGeometryVector, dt: number): iLoadWrench {
  return { force: tuple(multiply(p, 1 / dt)), moment: tuple(multiply(l, 1 / dt)) };
}

type MomentFrames = {
  solver: iGeometryVector;
  pre: iGeometryVector;
  mid: iGeometryVector;
  post: iGeometryVector;
};
function emptyFrames(): MomentFrames {
  return { solver: v(), pre: v(), mid: v(), post: v() };
}

export async function runClampLoadBridge(
  profile: 'ph08-two-pad-clamp-v2' | 'ph08-two-pad-clamp-filter-v1' = 'ph08-two-pad-clamp-v2',
) {
  const cases: { name: string; pass: boolean }[] = [];
  const failures: { name: string; error: string }[] = [];
  const observations: unknown[] = [];
  const cleanupErrors: string[] = [];
  let steps = 0;
  let worlds = 0;
  let ownedRemaining = 0;
  function test(name: string, operation: () => void) {
    try {
      operation();
      cases.push({ name, pass: true });
    } catch (error) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(error) });
    }
  }
  await preparePhysicsRuntime();
  for (const n of [1, 2, 4] as const) {
    for (const reverse of [false, true]) {
      const prefix = 'N=' + n + ' reverse=' + reverse + ' ';
      const world = createPhysicsSimulationWorld(profile, {
        substeps: n,
        baseGravityMetersPerSecondSquared: v(0, -9.81, 0),
      });
      worlds++;
      ownedRemaining++;
      try {
        const descriptors = [
          ['top', fixed(v(-0.1, 0.15, 0))],
          ['bottom', fixed(v(0.8, -0.15, 0))],
          ['beam', dynamicBody(v(1, 0, 0), [beamCollider])],
          ['load', dynamicBody(v(2, 0.25, 0), [ball(loadDensity)])],
        ] as const;
        const bodies = new Map(
          (reverse ? [...descriptors].reverse() : descriptors).map(([role, desc]) => [
            role,
            world.createBody(desc),
          ]),
        );
        const beam = bodies.get('beam')!;
        const load = bodies.get('load')!;
        const target = new Map([
          [bodies.get('top')!.colliders[0], 'top'],
          [bodies.get('bottom')!.colliders[0], 'bottom'],
          [load.colliders[0], 'load'],
        ]);
        const beamToken = beam.colliders[0];
        let dt = 0;
        let start: Dynamic | undefined;
        let end: Dynamic | undefined;
        let externalP = v();
        let externalL = v();
        let coverage = true;
        let maxPointDistance = 0;
        let maxTilt = 0;
        const counts = { top: 0, bottom: 0, load: 0 };
        // Diagnostic alternatives only; the accepted capture still uses solver anchors.
        const byPair = { top: emptyFrames(), bottom: emptyFrames(), load: emptyFrames() };
        const gravityFrames = { pre: v(), mid: v(), post: v() };
        const frameKeys = ['solver', 'pre', 'mid', 'post'] as const;
        const maxStepMomentResidual = { solver: 0, pre: 0, mid: 0, post: 0 };
        let diagnosticSteps = 0;
        for (let k = 0; k < 180 * n; k++) {
          const pre = dynamic(world.readBodyState(beam.body));
          const batch = world.step();
          steps++;
          const post = dynamic(world.readBodyState(beam.body));
          requireFact(
            batch.stepIndex === k + 1 && Math.abs(batch.dtSeconds - 1 / (60 * n)) <= 1e-8,
            'clock',
          );
          // Fixed final 30 logical ticks: actual interval remains strictly <= 1 s.
          if (k < 150 * n) continue;
          start ??= pre;
          end = post;
          dt += batch.dtSeconds;
          const g = v(0, -post.massKg * 9.81 * batch.dtSeconds, 0);
          externalP = add(externalP, g);
          const gPre = cross(com(pre), g);
          const gMid = cross(multiply(add(com(pre), com(post)), 0.5), g);
          const gPost = cross(com(post), g);
          externalL = add(externalL, gMid);
          gravityFrames.pre = add(gravityFrames.pre, gPre);
          gravityFrames.mid = add(gravityFrames.mid, gMid);
          gravityFrames.post = add(gravityFrames.post, gPost);
          const stepMoments = emptyFrames();
          const seen = new Set<string>();
          for (const manifold of batch.manifolds) {
            const a = manifold.pair[0] === beamToken;
            const b = manifold.pair[1] === beamToken;
            const role = target.get(a ? manifold.pair[1] : manifold.pair[0]);
            if (a === b || !role || seen.has(role)) {
              coverage = false;
              continue;
            }
            seen.add(role);
            if (role === 'top' || role === 'bottom' || role === 'load') counts[role]++;
            const point = manifold.points[0];
            const anchor = manifold.solverPointsWorldMeters[0];
            if (
              manifold.points.length !== 1 ||
              manifold.solverPointsWorldMeters.length !== 1 ||
              !point ||
              !anchor
            ) {
              coverage = false;
              continue;
            }
            const local = a ? point.localPointAMeters : point.localPointBMeters;
            if (
              !local ||
              !finite(anchor) ||
              !finite(manifold.normalWorld) ||
              !Number.isFinite(point.contactImpulseNewtonSeconds) ||
              point.contactImpulseNewtonSeconds <= 0
            ) {
              coverage = false;
              continue;
            }
            const geometric = add(post.pose.position, rotate(post.pose.rotation, local));
            maxPointDistance = Math.max(maxPointDistance, norm(subtract(geometric, anchor)));
            maxTilt = Math.max(maxTilt, Math.hypot(manifold.normalWorld.x, manifold.normalWorld.z));
            const j = multiply(
              manifold.normalWorld,
              point.contactImpulseNewtonSeconds * (a ? -1 : 1),
            );
            externalP = add(externalP, j);
            externalL = add(externalL, cross(anchor, j));
            if (role === 'top' || role === 'bottom' || role === 'load') {
              const preAnchor = add(pre.pose.position, rotate(pre.pose.rotation, local));
              const anchors = {
                solver: anchor,
                pre: preAnchor,
                mid: multiply(add(preAnchor, geometric), 0.5),
                post: geometric,
              };
              for (const key of frameKeys) {
                const impulseMoment = cross(anchors[key], j);
                byPair[role][key] = add(byPair[role][key], impulseMoment);
                stepMoments[key] = add(stepMoments[key], impulseMoment);
              }
            }
          }
          if (seen.size !== 3) coverage = false;
          const stepDelta = subtract(momentum(post).l, momentum(pre).l);
          for (const key of frameKeys) {
            const error = norm(subtract(stepDelta, add(stepMoments[key], gMid)));
            maxStepMomentResidual[key] = Math.max(maxStepMomentResidual[key], error);
          }
          diagnosticSteps++;
        }
        requireFact(start !== undefined && end !== undefined, 'measurement endpoints');
        requireFact(dt > 0.49 && dt < 0.51, 'actual interval');
        coverage &&= maxPointDistance <= 0.02 && maxTilt <= 0.0011;
        const p0 = momentum(start);
        const p1 = momentum(end);
        const deltaP = subtract(p1.p, p0.p);
        const deltaL = subtract(p1.l, p0.l);
        const required = wrench(deltaP, deltaL, dt);
        const external = wrench(externalP, externalL, dt);
        const forceResidual = norm(subtract(deltaP, externalP)) / dt;
        const momentResidual = norm(subtract(deltaL, externalL)) / dt;
        const frameResiduals = frameKeys.map((frame) => {
          const contact = add(add(byPair.top[frame], byPair.bottom[frame]), byPair.load[frame]);
          return {
            frame,
            contact,
            midGravityResidual: multiply(subtract(deltaL, add(contact, gravityFrames.mid)), 1 / dt),
            preGravityResidual: multiply(subtract(deltaL, add(contact, gravityFrames.pre)), 1 / dt),
            postGravityResidual: multiply(
              subtract(deltaL, add(contact, gravityFrames.post)),
              1 / dt,
            ),
          };
        });
        const built = prepareProductionFixture([1], []);
        requireFact(built.kind === 'ok', 'actual registry admission');
        const group = built.state.groups[0];
        requireFact(group !== undefined && group.memberIds.length === 1, 'one physical beam part');
        const capture: iLoadCapture = {
          groupId: group.id,
          graphRevision: built.state.graphRevision,
          representationRevision: group.representationRevision,
          stepIndex: 180 * n,
          dtSeconds: dt,
          reference: [0, 0, 0],
          provenance: 'attributed',
          coverage: coverage ? 'complete' : 'missing',
          parts: [{ id: 1, required, external }],
          edges: [],
        };
        const solve = (input: unknown) => evaluateStructuralLoads(built.state, group.id, input);
        const result = solve(capture);
        observations.push({
          n,
          reverse,
          dt,
          counts,
          coverage,
          maxPointDistance,
          maxTilt,
          required,
          external,
          forceResidual,
          momentResidual,
          result,
          momentDiagnostics: {
            diagnosticSteps,
            byPair,
            gravityFrames,
            deltaL,
            frameResiduals,
            maxStepMomentResidual,
          },
        });
        test(prefix + 'measured coverage and mass', () => {
          requireFact(
            coverage && Object.values(counts).every((count) => count === 30 * n),
            'coverage',
          );
          requireFact(Math.abs(end.massKg - 2) <= 0.002, 'beam mass');
          requireFact(diagnosticSteps === 30 * n, 'diagnostic denominator');
          for (const entry of frameResiduals) {
            requireFact(
              finite(entry.contact) &&
                finite(entry.midGravityResidual) &&
                finite(entry.preGravityResidual) &&
                finite(entry.postGravityResidual) &&
                Number.isFinite(maxStepMomentResidual[entry.frame]),
              'finite moment diagnostics',
            );
          }
          const solver = frameResiduals.find((entry) => entry.frame === 'solver');
          requireFact(
            solver !== undefined &&
              Math.abs(norm(solver.midGravityResidual) - momentResidual) <= 1e-10,
            'diagnostic reproduces unchanged solver-anchor oracle',
          );
        });
        test(prefix + 'unmodified collector balance disposition', () => {
          const expected = forceResidual <= 0.001 && momentResidual <= 0.001;
          if (profile === 'ph08-two-pad-clamp-filter-v1')
            requireFact(expected, 'experimental filtered beam must satisfy unchanged balance');
          requireFact(
            expected
              ? result.kind === 'ok' && result.loads.length === 0
              : result.kind === 'uncertain' && result.reason === 'balance' && !('loads' in result),
            'strict balance predicate',
          );
        });
        test(prefix + 'missing coverage', () => {
          const r = solve({ ...capture, coverage: 'missing' });
          requireFact(
            r.kind === 'uncertain' && r.reason === 'coverage' && !('loads' in r),
            'missing',
          );
        });
        test(prefix + 'stale representation', () => {
          const r = solve({ ...capture, representationRevision: group.representationRevision + 1 });
          requireFact(r.kind === 'uncertain' && r.reason === 'stale' && !('loads' in r), 'stale');
        });
        test(prefix + 'unsupported mapping', () => {
          const r = solve({ ...capture, coverage: 'unsupported' });
          requireFact(
            r.kind === 'uncertain' && r.reason === 'unsupported' && !('loads' in r),
            'unsupported',
          );
        });
        test(prefix + 'no fabricated second part', () => {
          const pair = prepareProductionFixture([1, 2], [{ id: 1, a: 1, b: 2, kind: 'rigid' }]);
          requireFact(pair.kind === 'ok', 'two-part registry');
          const g = pair.state.groups[0];
          requireFact(g !== undefined && g.memberIds.length === 2, 'two-part group');
          const r = evaluateStructuralLoads(pair.state, g.id, {
            ...capture,
            groupId: g.id,
            graphRevision: pair.state.graphRevision,
            representationRevision: g.representationRevision,
            coverage: 'missing',
            edges: [{ id: 1, anchor: [1, 0, 0], forceScale: 1, momentScale: 1, dof: 'full6' }],
          });
          requireFact(
            r.kind === 'uncertain' && r.reason === 'coverage' && !('loads' in r),
            'no inferred split',
          );
        });
      } finally {
        try {
          world.dispose();
          world.dispose();
          requireFact(world.status() === 'disposed', 'disposed');
          ownedRemaining--;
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
      steps === 2520 &&
      worlds === 6 &&
      ownedRemaining === 0
        ? 'PASS'
        : 'FAIL',
    cases,
    failures,
    observations,
    steps,
    worlds,
    ownedRemaining,
    cleanupErrors,
  };
}
