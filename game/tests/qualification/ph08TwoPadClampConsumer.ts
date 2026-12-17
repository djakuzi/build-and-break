import { createPhysicsSimulationWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryVector,
  iPhysicsSimulationWorld,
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
const close = (actual: number, expected: number, abs = 1e-4, rel = 1e-3) =>
  Number.isFinite(actual) && Math.abs(actual - expected) <= abs + rel * Math.abs(expected);

type Dynamic = Extract<iSimulationBodyState, { kind: 'dynamic' }>;
function requireFact(value: boolean, message: string): asserts value {
  if (!value) throw Error(message);
}
function requireRejection(operation: () => void, message: string): void {
  try {
    operation();
  } catch (error) {
    requireFact(String(error) === 'Error: ' + message, 'unexpected rejection: ' + String(error));
    return;
  }
  throw Error('operation accepted: ' + message);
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
function systemMomentum(beam: Dynamic, load: Dynamic): { p: iGeometryVector; l: iGeometryVector } {
  const beamP = multiply(beam.linearVelocityMetersPerSecond, beam.massKg);
  const loadP = multiply(load.linearVelocityMetersPerSecond, load.massKg);
  const root = v();
  const beamL = add(
    spinMomentum(beam, v(0.013333333333333334, 0.9666666666666667, 0.9666666666666667)),
    cross(subtract(com(beam), root), beamP),
  );
  const loadL = add(
    spinMomentum(load, v(0.001, 0.001, 0.001)),
    cross(subtract(com(load), root), loadP),
  );
  return { p: add(beamP, loadP), l: add(beamL, loadL) };
}
// Independent signed distance for the authored cuboid and radius-0.05 ball.
function clampGap(beam: Dynamic, center: iGeometryVector) {
  const local = rotate(conjugate(beam.pose.rotation), subtract(center, beam.pose.position));
  const q = v(Math.abs(local.x) - 1.2, Math.abs(local.y) - 0.1, Math.abs(local.z) - 0.1);
  const gap =
    Math.hypot(Math.max(q.x, 0), Math.max(q.y, 0), Math.max(q.z, 0)) +
    Math.min(Math.max(q.x, q.y, q.z), 0) -
    0.05;
  return { localCenter: local, gap };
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

export async function runTwoPadClamp(
  profile: 'ph08-two-pad-clamp-v2' | 'ph08-two-pad-clamp-filter-v1' = 'ph08-two-pad-clamp-v2',
) {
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
      let topBody: ReturnType<iPhysicsSimulationWorld['createBody']> | undefined;
      let bottomBody: ReturnType<iPhysicsSimulationWorld['createBody']> | undefined;
      let beamBody: ReturnType<iPhysicsSimulationWorld['createBody']> | undefined;
      let loadBody: ReturnType<iPhysicsSimulationWorld['createBody']> | undefined;
      let retained: ReturnType<iPhysicsSimulationWorld['step']> | undefined;
      let beamBefore: Dynamic | undefined;
      let loadBefore: Dynamic | undefined;
      let windowStartBeam: Dynamic | undefined;
      let windowStartLoad: Dynamic | undefined;
      let beamAfter: Dynamic | undefined;
      let loadAfter: Dynamic | undefined;
      const topImpulse = { x: 0, y: 0, z: 0 };
      const bottomImpulse = { x: 0, y: 0, z: 0 };
      const loadImpulse = { x: 0, y: 0, z: 0 };
      const gravityImpulse = { x: 0, y: 0, z: 0 };
      const topMoment = { x: 0, y: 0, z: 0 };
      const bottomMoment = { x: 0, y: 0, z: 0 };
      const gravityMoment = { x: 0, y: 0, z: 0 };
      let duration = 0;
      let topWeight = 0;
      let bottomWeight = 0;
      let topXWeighted = 0;
      let bottomXWeighted = 0;
      let beamComX = 0;
      let loadComX = 0;
      let sampleCount = 0;
      let topContacts = 0;
      let bottomContacts = 0;
      let loadContacts = 0;
      let singlePointViolations = 0;
      let maxPointMatchDistance = 0;
      let maxNormalTilt = 0;
      const pointCounts: { geometry: number; solver: number; type: string }[] = [];
      const samples: unknown[] = [];
      const warmupContacts = new Map<
        string,
        { firstSubstep: number; lastSubstep: number; manifolds: number; positiveImpulse: number }
      >();
      const warmupSnapshots: unknown[] = [];
      const lastContactGeometry = new Map<string, unknown>();
      const firstAbsentGeometry = new Map<string, unknown>();
      const admission = test(prefix + 'admission and measured mass', () => {
        const config = { substeps: n, baseGravityMetersPerSecondSquared: v(0, -9.81, 0) };
        requireRejection(
          () =>
            createPhysicsSimulationWorld(
              'ph08-two-pad-clamp-v1' as Parameters<typeof createPhysicsSimulationWorld>[0],
              config,
            ).dispose(),
          'Unsupported simulation physics profile',
        );
        requireRejection(
          () =>
            createPhysicsSimulationWorld(profile, {
              ...config,
              baseGravityMetersPerSecondSquared: v(),
            }).dispose(),
          'Unsupported PH08 clamp gravity',
        );
        world = createPhysicsSimulationWorld(profile, config);
        worlds++;
        owned++;
        requireRejection(() => world!.step(), 'PH08 clamp topology count');
        requireRejection(
          () => world!.createBody(fixed(v(0.1, -0.15, 0))),
          'Unsupported PH08 clamp pad descriptor',
        );
        requireFact(
          world.status() === 'ready' &&
            world.counts().bodies === 0 &&
            world.counts().colliders === 0,
          'rejected topology leaves empty world ready',
        );
        const makeTop = () => world!.createBody(fixed(v(-0.1, 0.15, 0)));
        const makeBottom = () => world!.createBody(fixed(v(0.8, -0.15, 0)));
        const makeBeam = () => world!.createBody(dynamicBody(v(1, 0, 0), [beamCollider]));
        const makeLoad = () => world!.createBody(dynamicBody(v(2, 0.25, 0), [ball(loadDensity)]));
        if (reverse) {
          loadBody = makeLoad();
          requireRejection(() => makeLoad(), 'Duplicate or excess PH08 clamp body');
          beamBody = makeBeam();
          bottomBody = makeBottom();
          topBody = makeTop();
        } else {
          topBody = makeTop();
          requireRejection(() => makeTop(), 'Duplicate or excess PH08 clamp body');
          bottomBody = makeBottom();
          beamBody = makeBeam();
          loadBody = makeLoad();
        }
        requireFact(
          world.counts().bodies === 4 &&
            world.counts().colliders === 4 &&
            new Set([
              topBody.colliders[0],
              bottomBody.colliders[0],
              beamBody.colliders[0],
              loadBody.colliders[0],
            ]).size === 4,
          'four distinct bodies and collider tokens',
        );
        const beforeRejectedEffects = JSON.stringify(world.readBodyState(beamBody.body));
        requireRejection(() => makeTop(), 'Duplicate or excess PH08 clamp body');
        requireRejection(
          () => world!.replaceContinuousEffects(beamBody!.body, v(1), v(0, 0, 1), true),
          'PH08 clamp profile does not accept external force or torque',
        );
        requireRejection(
          () => world!.applyImpulse(beamBody!.body, v(1), true),
          'PH08 clamp profile does not accept external impulses',
        );
        requireRejection(
          () => world!.setBodyTranslationAndLinearVelocity(beamBody!.body, v(1, 1), v(1), true),
          'PH08 clamp profile does not accept state overrides',
        );
        requireRejection(() => world!.sleep(beamBody!.body), 'Simulation body cannot sleep');
        requireFact(
          world.status() === 'ready' &&
            world.counts().bodies === 4 &&
            world.counts().colliders === 4 &&
            JSON.stringify(world.readBodyState(beamBody.body)) === beforeRejectedEffects,
          'rejected effects leave topology and beam state unchanged',
        );
        beamBefore = dynamic(world.readBodyState(beamBody.body));
        loadBefore = dynamic(world.readBodyState(loadBody.body));
        requireFact(
          close(beamBefore.massKg, 2) && close(loadBefore.massKg, 1),
          'beam and load masses',
        );
        requireFact(
          norm(beamBefore.localComMeters) <= 1e-5 && norm(loadBefore.localComMeters) <= 1e-5,
          'local COM',
        );
      });
      const mapped = test(prefix + 'native substep and contact observation', () => {
        requireFact(
          admission &&
            world !== undefined &&
            beamBody !== undefined &&
            loadBody !== undefined &&
            topBody !== undefined &&
            bottomBody !== undefined,
          'admission prerequisite',
        );
        const activeWorld = world;
        const activeBeam = beamBody;
        const activeLoad = loadBody;
        const beamToken = activeBeam.colliders[0];
        const topToken = topBody.colliders[0];
        const bottomToken = bottomBody.colliders[0];
        const loadToken = activeLoad.colliders[0];
        const target = new Map([
          [topToken, 'top'],
          [bottomToken, 'bottom'],
          [loadToken, 'load'],
        ]);
        for (let k = 0; k < 180 * n; k++) {
          const preBeam = dynamic(activeWorld.readBodyState(activeBeam.body));
          const preLoad = dynamic(activeWorld.readBodyState(activeLoad.body));
          const batch = activeWorld.step();
          steps++;
          retained = batch;
          const afterBeam = dynamic(activeWorld.readBodyState(activeBeam.body));
          const afterLoad = dynamic(activeWorld.readBodyState(activeLoad.body));
          beamAfter = afterBeam;
          loadAfter = afterLoad;
          requireFact(
            batch.stepIndex === k + 1 && Math.abs(batch.dtSeconds - 1 / (60 * n)) <= 1e-8,
            'substep clock',
          );
          const tick = Math.floor(k / n) + 1;
          if (tick <= 120) {
            const present = new Set<string>();
            for (const manifold of batch.manifolds) {
              const beamIsA = manifold.pair[0] === beamToken;
              const beamIsB = manifold.pair[1] === beamToken;
              if (beamIsA === beamIsB) continue;
              const type = target.get(beamIsA ? manifold.pair[1] : manifold.pair[0]);
              if (!type) continue;
              present.add(type);
              const entry = warmupContacts.get(type) ?? {
                firstSubstep: k + 1,
                lastSubstep: k + 1,
                manifolds: 0,
                positiveImpulse: 0,
              };
              entry.lastSubstep = k + 1;
              entry.manifolds++;
              if (manifold.points.some((point) => point.contactImpulseNewtonSeconds > 0))
                entry.positiveImpulse++;
              warmupContacts.set(type, entry);
            }
            for (const type of ['top', 'bottom', 'load']) {
              const preCenter =
                type === 'top'
                  ? v(-0.1, 0.15, 0)
                  : type === 'bottom'
                    ? v(0.8, -0.15, 0)
                    : preLoad.pose.position;
              const postCenter = type === 'load' ? afterLoad.pose.position : preCenter;
              const sample = {
                substep: k + 1,
                pre: clampGap(preBeam, preCenter),
                post: clampGap(afterBeam, postCenter),
                beamPosition: afterBeam.pose.position,
              };
              if (present.has(type)) {
                lastContactGeometry.set(type, sample);
                firstAbsentGeometry.delete(type);
              } else if (lastContactGeometry.has(type) && !firstAbsentGeometry.has(type)) {
                firstAbsentGeometry.set(type, sample);
              }
            }
            if ((k + 1) % n === 0 && [1, 10, 30, 60, 120].includes(tick)) {
              warmupSnapshots.push({
                tick,
                beamPosition: afterBeam.pose.position,
                beamRotation: afterBeam.pose.rotation,
                loadPosition: afterLoad.pose.position,
                beamVelocity: afterBeam.linearVelocityMetersPerSecond,
                loadVelocity: afterLoad.linearVelocityMetersPerSecond,
              });
            }
            continue;
          }
          if (tick === 121 && windowStartBeam === undefined && windowStartLoad === undefined) {
            windowStartBeam = preBeam;
            windowStartLoad = preLoad;
          }
          duration += batch.dtSeconds;
          sampleCount++;
          beamComX += com(afterBeam).x;
          loadComX += com(afterLoad).x;
          const gravityBeam = v(0, -afterBeam.massKg * 9.81 * batch.dtSeconds, 0);
          const gravityLoad = v(0, -afterLoad.massKg * 9.81 * batch.dtSeconds, 0);
          gravityImpulse.x += gravityBeam.x + gravityLoad.x;
          gravityImpulse.y += gravityBeam.y + gravityLoad.y;
          gravityImpulse.z += gravityBeam.z + gravityLoad.z;
          const midBeamCom = multiply(add(com(preBeam), com(afterBeam)), 0.5);
          const midLoadCom = multiply(add(com(preLoad), com(afterLoad)), 0.5);
          const gravityMomentBeam = cross(midBeamCom, gravityBeam);
          const gravityMomentLoad = cross(midLoadCom, gravityLoad);
          gravityMoment.x += gravityMomentBeam.x + gravityMomentLoad.x;
          gravityMoment.y += gravityMomentBeam.y + gravityMomentLoad.y;
          gravityMoment.z += gravityMomentBeam.z + gravityMomentLoad.z;
          for (const manifold of batch.manifolds) {
            const pair = manifold.pair;
            const beamIsA = pair[0] === beamToken;
            const beamIsB = pair[1] === beamToken;
            if (beamIsA === beamIsB) continue;
            const other = beamIsA ? pair[1] : pair[0];
            const type = target.get(other);
            if (!type) continue;
            const geometryCount = manifold.points.length;
            const solverCount = manifold.solverPointsWorldMeters.length;
            pointCounts.push({ geometry: geometryCount, solver: solverCount, type });
            if (geometryCount !== 1 || solverCount !== 1) {
              singlePointViolations++;
              continue;
            }
            const point = manifold.points[0];
            const solverPoint = manifold.solverPointsWorldMeters[0];
            requireFact(
              point !== undefined && solverPoint !== undefined,
              'one geometric and solver point exist',
            );
            const localPoint = beamIsA ? point.localPointAMeters : point.localPointBMeters;
            requireFact(localPoint !== undefined, 'beam-local geometric anchor exists');
            const geometryWorld = add(
              afterBeam.pose.position,
              rotate(afterBeam.pose.rotation, localPoint),
            );
            const pointDistance = norm(subtract(geometryWorld, solverPoint));
            maxPointMatchDistance = Math.max(maxPointMatchDistance, pointDistance);
            const impulse = point.contactImpulseNewtonSeconds;
            requireFact(
              Number.isFinite(impulse) && impulse >= 0 && finite(solverPoint),
              'finite point impulse and solver point',
            );
            const tilt = Math.hypot(manifold.normalWorld.x, manifold.normalWorld.z);
            maxNormalTilt = Math.max(maxNormalTilt, tilt);
            const signedImpulse = multiply(manifold.normalWorld, impulse * (beamIsA ? -1 : 1));
            const moment = cross(solverPoint, signedImpulse);
            if (type === 'top') {
              topContacts++;
              topImpulse.x += signedImpulse.x;
              topImpulse.y += signedImpulse.y;
              topImpulse.z += signedImpulse.z;
              topMoment.x += moment.x;
              topMoment.y += moment.y;
              topMoment.z += moment.z;
              topWeight += -signedImpulse.y;
              topXWeighted += solverPoint.x * -signedImpulse.y;
            } else if (type === 'bottom') {
              bottomContacts++;
              bottomImpulse.x += signedImpulse.x;
              bottomImpulse.y += signedImpulse.y;
              bottomImpulse.z += signedImpulse.z;
              bottomMoment.x += moment.x;
              bottomMoment.y += moment.y;
              bottomMoment.z += moment.z;
              bottomWeight += signedImpulse.y;
              bottomXWeighted += solverPoint.x * signedImpulse.y;
            } else {
              loadContacts++;
              loadImpulse.x += signedImpulse.x;
              loadImpulse.y += signedImpulse.y;
              loadImpulse.z += signedImpulse.z;
            }
            if (samples.length < 12 && impulse > 0) {
              samples.push({
                tick,
                type,
                impulse,
                normal: manifold.normalWorld,
                solverPoint,
                geometryWorld,
                pointDistance,
              });
            }
          }
        }
        requireFact(
          beamAfter !== undefined && loadAfter !== undefined && retained !== undefined,
          'final state and retained batch',
        );
      });
      const pointMapping = test(prefix + 'single-point cardinality and anchor mapping', () => {
        requireFact(
          mapped && singlePointViolations === 0,
          'every active pair has exactly one geometric and solver point',
        );
        requireFact(
          maxPointMatchDistance <= 0.02 && maxNormalTilt <= 0.0011,
          'point anchor agreement and vertical normal',
        );
        requireFact(
          topContacts >= 0.95 * 60 * n &&
            bottomContacts >= 0.95 * 60 * n &&
            loadContacts >= 0.95 * 60 * n,
          'persistent three-point contact coverage',
        );
      });
      const forceEquilibrium = test(prefix + 'two-pad reaction force equilibrium', () => {
        requireFact(
          pointMapping && beamAfter !== undefined && loadAfter !== undefined,
          'mapping and settled-state prerequisite',
        );
        requireFact(
          duration > 0.99 && sampleCount === 60 * n && topWeight > 0 && bottomWeight > 0,
          'one-second measurement window and positive support impulses',
        );
        requireFact(
          topImpulse.y < 0 && bottomImpulse.y > 0 && loadImpulse.y < 0,
          'expected compressive reaction signs',
        );
        const beamMass = beamAfter.massKg;
        const loadMass = loadAfter.massKg;
        const beamWeight = beamMass * 9.81;
        const loadWeight = loadMass * 9.81;
        const topForce = -topImpulse.y / duration;
        const bottomForce = bottomImpulse.y / duration;
        const loadForce = -loadImpulse.y / duration;
        const topX = topXWeighted / topWeight;
        const bottomX = bottomXWeighted / bottomWeight;
        const beamX = beamComX / sampleCount;
        const loadX = loadComX / sampleCount;
        const totalWeight = beamWeight + loadWeight;
        const externalMoment = beamWeight * beamX + loadWeight * loadX;
        const expectedTop = (externalMoment - bottomX * totalWeight) / (bottomX - topX);
        const expectedBottom = expectedTop + totalWeight;
        requireFact(close(topForce, expectedTop, 0.5, 0.02), 'top clamp reaction');
        requireFact(close(bottomForce, expectedBottom, 0.5, 0.02), 'bottom clamp reaction');
        requireFact(close(loadForce, loadWeight, 0.5, 0.02), 'distal load transfer');
        requireFact(
          close(bottomForce - topForce, totalWeight, 0.5, 0.02),
          'vertical force balance',
        );
        requireFact(
          norm(beamAfter.linearVelocityMetersPerSecond) <= 0.02 &&
            norm(loadAfter.linearVelocityMetersPerSecond) <= 0.02 &&
            norm(beamAfter.angularVelocityRadiansPerSecond) <= 0.02 &&
            norm(loadAfter.angularVelocityRadiansPerSecond) <= 0.02,
          'settled final state',
        );
      });
      test(prefix + 'measured support moment equilibrium', () => {
        requireFact(forceEquilibrium && duration > 0, 'force equilibrium prerequisite');
        const beamMass = beamAfter!.massKg;
        const loadMass = loadAfter!.massKg;
        const beamWeight = beamMass * 9.81;
        const loadWeight = loadMass * 9.81;
        const beamX = beamComX / sampleCount;
        const loadX = loadComX / sampleCount;
        const expected = beamWeight * beamX + loadWeight * loadX;
        const measured = topMoment.z / duration + bottomMoment.z / duration;
        requireFact(close(measured, expected, 0.5, 0.02), 'support couple against gravity moment');
        requireFact(
          maxPointMatchDistance <= 0.02 && maxNormalTilt <= 0.0011,
          'single-point world anchor and vertical normal',
        );
      });
      test(prefix + 'system linear and angular impulse closure', () => {
        requireFact(
          pointMapping &&
            windowStartBeam !== undefined &&
            windowStartLoad !== undefined &&
            beamAfter !== undefined &&
            loadAfter !== undefined,
          'measurement-window state prerequisite',
        );
        const start = systemMomentum(windowStartBeam, windowStartLoad);
        const end = systemMomentum(beamAfter, loadAfter);
        const deltaP = subtract(end.p, start.p);
        const deltaL = subtract(end.l, start.l);
        const externalL = add(add(topMoment, bottomMoment), gravityMoment);
        const pResidual = norm(
          subtract(deltaP, add(add(topImpulse, bottomImpulse), gravityImpulse)),
        );
        const lResidual = norm(subtract(deltaL, externalL));
        requireFact(pResidual <= 0.1, 'system external linear impulse closure');
        requireFact(lResidual <= 0.1, 'system external angular impulse closure');
      });
      test(prefix + 'retention and disposal', () => {
        requireFact(
          world !== undefined && beamBody !== undefined && retained !== undefined,
          'acquisition prerequisite',
        );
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
          world.readBodyState(beamBody.body);
        } catch {
          rejected = true;
        }
        requireFact(
          rejected && Object.isFrozen(retained) && Object.isFrozen(retained.manifolds),
          'stale rejection and retained immutable batch',
        );
      });
      observations.push({
        n,
        reverse,
        duration,
        sampleCount,
        topContacts,
        bottomContacts,
        loadContacts,
        singlePointViolations,
        maxPointMatchDistance,
        maxNormalTilt,
        topImpulse,
        bottomImpulse,
        loadImpulse,
        gravityImpulse,
        topMoment,
        bottomMoment,
        gravityMoment,
        topForce: duration ? -topImpulse.y / duration : null,
        bottomForce: duration ? bottomImpulse.y / duration : null,
        loadForce: duration ? -loadImpulse.y / duration : null,
        warmupContacts: Array.from(warmupContacts.entries()),
        warmupSnapshots,
        lastContactGeometry: Array.from(lastContactGeometry.entries()),
        firstAbsentGeometry: Array.from(firstAbsentGeometry.entries()),
        pointCounts: pointCounts.slice(0, 12),
        samples,
        finalBeam: beamAfter,
        finalLoad: loadAfter,
      });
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
      cases.length === 42 &&
      failures.length === 0 &&
      cleanupErrors.length === 0 &&
      worlds === 6 &&
      steps === 2520 &&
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
