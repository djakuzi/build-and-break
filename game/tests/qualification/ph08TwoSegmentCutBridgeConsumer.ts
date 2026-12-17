import { evaluateStructuralLoads, prepareProductionFixture } from './ph08ProductionLoadAdapter';
import type { iLoadCapture, iLoadWrench } from '../../src/construction/loads/structuralLoad.types';
import { createPhysicsSimulationWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryVector,
  iSimulationBodyDescriptor,
  iSimulationBodyState,
  iSimulationColliderDescriptor,
  iSimulationColliderRef,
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
const half = (x: number): iSimulationColliderDescriptor => ({
  shape: { kind: 'cuboid', halfExtentsMeters: v(0.6, 0.1, 0.1) },
  localPositionMeters: v(x),
  densityKgPerM3: 1 / (1.2 * 0.2 * 0.2),
  sensor: false,
  collisionGroups: groups,
  solverGroups: groups,
});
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

// Two real child colliders are the fixture-local part identities; no native joint.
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

type Side = 'left' | 'right';
const sides = ['left', 'right'] as const;
const offsets = { left: -0.6, right: 0.6 };
const fromTuple = (a: readonly [number, number, number]) => v(...a);
function partState(state: Dynamic, side: Side) {
  const c = add(state.pose.position, rotate(state.pose.rotation, v(offsets[side])));
  const mass = state.massKg / 2;
  const p = multiply(
    add(
      state.linearVelocityMetersPerSecond,
      cross(state.angularVelocityRadiansPerSecond, subtract(c, com(state))),
    ),
    mass,
  );
  const spin = spinMomentum(state, v((mass * 0.02) / 3, (mass * 0.37) / 3, (mass * 0.37) / 3));
  return { c, p, l: add(spin, cross(c, p)) };
}
function reject(operation: () => void) {
  let rejected = false;
  try {
    operation();
  } catch {
    rejected = true;
  }
  requireFact(rejected, 'expected admission rejection');
}
export async function runTwoSegmentCutBridge() {
  const cases: { name: string; pass: boolean }[] = [];
  const failures: { name: string; error: string }[] = [];
  const observations: unknown[] = [];
  const cleanupErrors: string[] = [];
  let steps = 0,
    worlds = 0,
    ownedRemaining = 0;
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
  for (const n of [1, 2, 4] as const)
    for (const reverse of [false, true]) {
      const prefix = 'N=' + n + ' reverse=' + reverse + ' ';
      const config = { substeps: n, baseGravityMetersPerSecondSquared: v(0, -9.81, 0) };
      const world = createPhysicsSimulationWorld('ph08-two-segment-cut-v1', config);
      worlds++;
      ownedRemaining++;
      try {
        const beamDescriptor = dynamicBody(
          v(1, 0, 0),
          reverse ? [half(0.6), half(-0.6)] : [half(-0.6), half(0.6)],
        );
        test(prefix + 'strict admission negative controls', () => {
          reject(() =>
            createPhysicsSimulationWorld('ph08-two-segment-cut-v1', {
              ...config,
              baseGravityMetersPerSecondSquared: v(),
            }).dispose(),
          );
          reject(() => world.step());
          reject(() => world.createBody(dynamicBody(v(1, 0, 0), [half(-0.6)])));
          reject(() => world.createBody(dynamicBody(v(1, 0, 0), [half(-0.6), half(-0.6)])));
          reject(() => world.createBody(dynamicBody(v(1, 0, 0), [half(-0.6), half(0.5)])));
          reject(() =>
            world.createBody(dynamicBody(v(1, 0, 0), [half(-0.6), half(0.6), half(0.6)])),
          );
          reject(() => world.createBody(fixed(v(0.1, -0.15, 0))));
          requireFact(
            world.status() === 'ready' &&
              world.counts().bodies === 0 &&
              world.counts().colliders === 0,
            'admission atomic',
          );
        });
        const descriptors = [
          ['top', fixed(v(-0.1, 0.15, 0))],
          ['bottom', fixed(v(0.8, -0.15, 0))],
          ['beam', beamDescriptor],
          ['load', dynamicBody(v(2, 0.25, 0), [ball(loadDensity)])],
        ] as const;
        const bodies = new Map(
          (reverse ? [...descriptors].reverse() : descriptors).map(([role, desc]) => [
            role,
            world.createBody(desc),
          ]),
        );
        const beam = bodies.get('beam')!,
          load = bodies.get('load')!;
        const left = beam.colliders[reverse ? 1 : 0],
          right = beam.colliders[reverse ? 0 : 1];
        const top = bodies.get('top')!.colliders[0],
          bottom = bodies.get('bottom')!.colliders[0],
          distal = load.colliders[0];
        requireFact(
          left !== undefined &&
            right !== undefined &&
            top !== undefined &&
            bottom !== undefined &&
            distal !== undefined,
          'five tokens',
        );
        const tokens = new Map<Side, iSimulationColliderRef>([
          ['left', left],
          ['right', right],
        ]);
        const targets = new Map([
          [top, 'top'],
          [bottom, 'bottom'],
          [distal, 'load'],
        ]);
        test(prefix + 'bound inventory and effect rejection', () => {
          requireFact(
            new Set([left, right, top, bottom, distal]).size === 5 &&
              world.counts().bodies === 4 &&
              world.counts().colliders === 5,
            'exact inventory',
          );
          reject(() => world.createBody(beamDescriptor));
          reject(() => world.replaceContinuousEffects(beam.body, v(1), v(), true));
          reject(() => world.applyImpulse(beam.body, v(1), true));
          reject(() => world.setBodyTranslationAndLinearVelocity(beam.body, v(), v(), true));
          reject(() => world.sleep(beam.body));
          requireFact(world.status() === 'ready', 'negative operations leave world ready');
        });
        const counts = { 'left:top': 0, 'left:bottom': 0, 'right:load': 0 };
        const external = { left: { p: v(), l: v() }, right: { p: v(), l: v() } };
        let start: Dynamic | undefined, end: Dynamic | undefined;
        let dt = 0,
          coverage = true,
          maxPointDistance = 0,
          maxTilt = 0,
          maxP = 0,
          maxL = 0,
          maxBeam = 0,
          maxLoad = 0;
        for (let k = 0; k < 180 * n; k++) {
          const pre = dynamic(world.readBodyState(beam.body));
          const batch = world.step();
          steps++;
          const post = dynamic(world.readBodyState(beam.body));
          requireFact(
            batch.stepIndex === k + 1 && Math.abs(batch.dtSeconds - 1 / (60 * n)) <= 1e-8,
            'clock',
          );
          if (k < 150 * n) continue;
          start ??= pre;
          end = post;
          dt += batch.dtSeconds;
          maxBeam = Math.max(maxBeam, norm(subtract(post.pose.position, v(1, 0, 0))));
          maxLoad = Math.max(
            maxLoad,
            norm(subtract(dynamic(world.readBodyState(load.body)).pose.position, v(2, 0.15, 0))),
          );
          for (const sample of [pre, post]) {
            const a = partState(sample, 'left'),
              b = partState(sample, 'right'),
              full = momentum(sample);
            maxP = Math.max(maxP, norm(subtract(add(a.p, b.p), full.p)));
            maxL = Math.max(maxL, norm(subtract(add(a.l, b.l), full.l)));
          }
          for (const side of sides) {
            const g = v(0, (-post.massKg / 2) * 9.81 * batch.dtSeconds, 0);
            const midpoint = multiply(add(partState(pre, side).c, partState(post, side).c), 0.5);
            external[side].p = add(external[side].p, g);
            external[side].l = add(external[side].l, cross(midpoint, g));
          }
          const seen = new Set<string>();
          for (const manifold of batch.manifolds) {
            const a = sides.find((side) => tokens.get(side) === manifold.pair[0]);
            const b = sides.find((side) => tokens.get(side) === manifold.pair[1]);
            const side = a ?? b;
            const target = targets.get(a ? manifold.pair[1] : manifold.pair[0]);
            const key = side + ':' + target;
            if (
              !side ||
              (a !== undefined && b !== undefined) ||
              !target ||
              !Object.hasOwn(counts, key) ||
              seen.has(key)
            ) {
              coverage = false;
              continue;
            }
            seen.add(key);
            const point = manifold.points[0],
              anchor = manifold.solverPointsWorldMeters[0];
            if (
              manifold.points.length !== 1 ||
              manifold.solverPointsWorldMeters.length !== 1 ||
              !point ||
              !anchor ||
              !finite(anchor) ||
              !finite(manifold.normalWorld) ||
              !Number.isFinite(point.contactImpulseNewtonSeconds) ||
              point.contactImpulseNewtonSeconds <= 0
            ) {
              coverage = false;
              continue;
            }
            const local = a ? point.localPointAMeters : point.localPointBMeters;
            const geo = add(partState(post, side).c, rotate(post.pose.rotation, local));
            maxPointDistance = Math.max(maxPointDistance, norm(subtract(geo, anchor)));
            maxTilt = Math.max(maxTilt, Math.hypot(manifold.normalWorld.x, manifold.normalWorld.z));
            const j = multiply(
              manifold.normalWorld,
              point.contactImpulseNewtonSeconds * (a ? -1 : 1),
            );
            external[side].p = add(external[side].p, j);
            external[side].l = add(external[side].l, cross(anchor, j));
            counts[key as keyof typeof counts]++;
          }
          if (seen.size !== 3) coverage = false;
        }
        requireFact(
          start !== undefined && end !== undefined && dt > 0.49 && dt < 0.51,
          'measurement endpoints',
        );
        coverage &&=
          maxPointDistance <= 0.02 &&
          maxTilt <= 0.0011 &&
          Object.values(counts).every((c) => c === 30 * n);
        const last = end,
          first = start;
        const measurements = sides.map((side, index) => {
          const a = partState(first, side),
            b = partState(last, side);
          const dp = subtract(b.p, a.p),
            dl = subtract(b.l, a.l);
          return {
            side,
            id: index + 1,
            required: wrench(dp, dl, dt),
            external: wrench(external[side].p, external[side].l, dt),
            f: multiply(subtract(dp, external[side].p), 1 / dt),
            m: multiply(subtract(dl, external[side].l), 1 / dt),
          };
        });
        const l = measurements[0]!,
          r = measurements[1]!;
        const forceResidual = norm(add(l.f, r.f)),
          momentResidual = norm(add(l.m, r.m));
        const anchor = last.pose.position;
        const rightCut = { force: r.f, moment: subtract(r.m, cross(anchor, r.f)) };
        const leftCut = {
          force: multiply(l.f, -1),
          moment: multiply(subtract(l.m, cross(anchor, l.f)), -1),
        };
        const nominalMoment = subtract(r.m, cross(v(1, 0, 0), r.f));
        const built = prepareProductionFixture([1, 2], [{ id: 1, a: 1, b: 2, kind: 'rigid' }]);
        requireFact(built.kind === 'ok', 'actual registry');
        const group = built.state.groups[0];
        requireFact(group !== undefined && group.memberIds.length === 2, 'two-part group');
        function bindingCoverage(
          mapping: ReadonlyMap<number, iSimulationColliderRef>,
        ): 'complete' | 'missing' | 'unsupported' {
          if (mapping.size !== 2 || !mapping.has(1) || !mapping.has(2)) return 'missing';
          return mapping.get(1) === left && mapping.get(2) === right
            ? coverage
              ? 'complete'
              : 'missing'
            : 'unsupported';
        }
        const capture: iLoadCapture = {
          groupId: group.id,
          graphRevision: built.state.graphRevision,
          representationRevision: group.representationRevision,
          stepIndex: 180 * n,
          dtSeconds: dt,
          reference: [0, 0, 0],
          provenance: 'attributed',
          coverage: bindingCoverage(
            new Map([
              [1, left],
              [2, right],
            ]),
          ),
          parts: measurements.map(({ id, required, external }) => ({ id, required, external })),
          edges: [{ id: 1, anchor: tuple(anchor), forceScale: 1, momentScale: 1, dof: 'full6' }],
        };
        const solve = (input: unknown) => evaluateStructuralLoads(built.state, group.id, input);
        const result = solve(capture);
        observations.push({
          n,
          reverse,
          dt,
          coverage,
          counts,
          maxPointDistance,
          maxTilt,
          maxP,
          maxL,
          maxBeam,
          maxLoad,
          forceResidual,
          momentResidual,
          anchor,
          measurements,
          rightCut,
          leftCut,
          nominalMoment,
          result,
        });
        test(prefix + 'measured coverage and retention', () => {
          requireFact(
            coverage && maxBeam <= 0.1 && maxLoad <= 0.1,
            'complete coverage and retention',
          );
          const loadState = dynamic(world.readBodyState(load.body));
          requireFact(
            norm(last.linearVelocityMetersPerSecond) <= 0.02 &&
              norm(last.angularVelocityRadiansPerSecond) <= 0.02 &&
              norm(loadState.linearVelocityMetersPerSecond) <= 0.02 &&
              norm(loadState.angularVelocityRadiansPerSecond) <= 0.02,
            'settled',
          );
        });
        test(prefix + 'independent part momentum identity', () => {
          requireFact(
            Math.abs(last.massKg - 2) <= 0.002 &&
              norm(last.localComMeters) <= 0.0004 &&
              maxP <= 1e-8 &&
              maxL <= 1e-8,
            'part mass and momentum identities',
          );
        });
        test(prefix + 'strict group balance', () => {
          requireFact(
            forceResidual <= 0.001 &&
              momentResidual <= 0.001 &&
              result.kind === 'ok' &&
              result.method === 'tree' &&
              result.loads.length === 1,
            'actual strict edge balance',
          );
        });
        test(prefix + 'nonzero measured cut and opposite side', () => {
          requireFact(result.kind === 'ok', 'actual edge load');
          const edge = result.loads[0];
          requireFact(edge !== undefined && edge.id === 1, 'edge identity');
          const f = fromTuple(edge.force),
            m = fromTuple(edge.moment);
          requireFact(
            norm(subtract(f, rightCut.force)) <= 1e-9 && norm(subtract(m, rightCut.moment)) <= 1e-9,
            'right independent cut',
          );
          requireFact(
            norm(subtract(f, leftCut.force)) <= 0.001 + 1e-9 &&
              norm(subtract(m, leftCut.moment)) <= 0.001 + norm(anchor) * 0.001 + 1e-9,
            'opposite left cut',
          );
          requireFact(
            norm(subtract(f, v(0, 19.62, 0))) <= 0.1 &&
              norm(subtract(nominalMoment, v(0, 0, 15.696))) <= 0.5 &&
              norm(m) > 1,
            'nonzero nominal cut',
          );
        });
        test(prefix + 'missing binding fails closed', () => {
          const x = solve({ ...capture, coverage: bindingCoverage(new Map([[1, left]])) });
          requireFact(
            x.kind === 'uncertain' && x.reason === 'coverage' && !('loads' in x),
            'missing',
          );
        });
        test(prefix + 'swapped binding fails closed', () => {
          const x = solve({
            ...capture,
            coverage: bindingCoverage(
              new Map([
                [1, right],
                [2, left],
              ]),
            ),
          });
          requireFact(
            x.kind === 'uncertain' && x.reason === 'unsupported' && !('loads' in x),
            'swapped',
          );
        });
        test(prefix + 'stale representation fails closed', () => {
          const x = solve({ ...capture, representationRevision: group.representationRevision + 1 });
          requireFact(x.kind === 'uncertain' && x.reason === 'stale' && !('loads' in x), 'stale');
        });
        test(prefix + 'unsupported mapping fails closed', () => {
          const x = solve({
            ...capture,
            coverage: bindingCoverage(
              new Map([
                [1, top],
                [2, right],
              ]),
            ),
          });
          requireFact(
            x.kind === 'uncertain' && x.reason === 'unsupported' && !('loads' in x),
            'foreign',
          );
        });
        test(prefix + 'duplicate part rejected', () => {
          const x = solve({ ...capture, parts: [capture.parts[0], capture.parts[0]] });
          requireFact(
            x.kind === 'rejected' && x.reason === 'invalid' && !('loads' in x),
            'duplicate',
          );
        });
      } catch (error) {
        failures.push({ name: prefix + 'execution', error: String(error) });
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
  return {
    status:
      cases.length === 66 &&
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
