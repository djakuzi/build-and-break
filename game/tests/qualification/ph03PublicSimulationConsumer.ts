// Game-owned public-only PH03 qualification. No native or private imports.
import * as engine from '@engine';
import type {
  iGeometryVector,
  iPhysicsSimulationWorld,
  iSimulationBodyDescriptor,
  iSimulationBodyRef,
  iSimulationColliderDescriptor,
  iSimulationStepObservation,
} from '@engine';

const v = (x = 0, y = 0, z = 0): iGeometryVector => ({ x, y, z });
const close = (a: iGeometryVector, b: iGeometryVector) =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) <= 1e-4 + 1e-3 * Math.hypot(b.x, b.y, b.z);
const match = { membership: 1, filter: 1 };
const down = v(0, -9.81, 0);
function cube(x = 0): iSimulationColliderDescriptor {
  return {
    shape: { kind: 'cuboid', halfExtentsMeters: v(0.5, 0.5, 0.5) },
    localPositionMeters: v(x),
    densityKgPerM3: 2,
    sensor: false,
    collisionGroups: match,
    solverGroups: match,
  };
}
function dynamic(
  colliders: readonly iSimulationColliderDescriptor[] = [cube()],
  positionMeters = v(),
  linearVelocityMetersPerSecond = v(),
  gravityScale: 0 | 0.5 | 1 = 1,
  canSleep = false,
): iSimulationBodyDescriptor {
  return {
    kind: 'dynamic',
    colliders,
    positionMeters,
    linearVelocityMetersPerSecond,
    gravityScale,
    canSleep,
  };
}
function ball(sensor = false): iSimulationColliderDescriptor {
  return {
    ...cube(),
    shape: { kind: 'ball', radiusMeters: 0.5 },
    densityKgPerM3: sensor ? 0 : 2,
    localPositionMeters: v(0, sensor ? 2 : 0),
    sensor,
  };
}
function floor(): iSimulationBodyDescriptor {
  return {
    kind: 'fixed',
    positionMeters: v(0, -0.5, 0),
    linearVelocityMetersPerSecond: v(),
    gravityScale: 0,
    canSleep: false,
    colliders: [
      {
        ...cube(),
        shape: { kind: 'cuboid', halfExtentsMeters: v(4, 0.5, 4) },
        densityKgPerM3: 0,
      },
    ],
  };
}
export async function runPublicSimulation() {
  const checks: string[] = [];
  const observations: { label: string; state: unknown }[] = [];
  const owned = new Set<iPhysicsSimulationWorld>();
  const cleanupErrors: string[] = [];
  let steps = 0;
  let error: string | null = null;
  function check(name: string, value: boolean): void {
    if (!value) throw Error(name);
    checks.push(name);
  }
  function rejects(name: string, operation: () => unknown): void {
    let rejected = false;
    try {
      operation();
    } catch {
      rejected = true;
    }
    check(name, rejected);
  }
  function own(n: 1 | 2 | 4, g = v()): iPhysicsSimulationWorld {
    const w = engine.createPhysicsSimulationWorld('ph03-simulation-v1', {
      substeps: n,
      baseGravityMetersPerSecondSquared: g,
    });
    owned.add(w);
    return w;
  }
  function release(w: iPhysicsSimulationWorld): void {
    if (!owned.delete(w)) return;
    try {
      w.dispose();
      w.dispose();
      if (w.status() !== 'disposed') throw Error('World disposal status');
    } catch (e) {
      cleanupErrors.push(String(e));
    }
  }
  function tickFixture(w: iPhysicsSimulationWorld, n: 1 | 2 | 4, label: string) {
    const time = engine.createFixedStep(60);
    if (!time) throw Error('Missing 60Hz time fixture');
    let completedTick = 0;
    let ordinal = 0;
    return {
      get completedTick() {
        return completedTick;
      },
      get ordinal() {
        return ordinal;
      },
      tick(): readonly iSimulationStepObservation[] {
        const next = engine.getNextTick(completedTick);
        if (next === undefined) throw Error('Tick overflow');
        const batches: iSimulationStepObservation[] = [];
        for (let i = 0; i < n; i++) {
          const batch = w.step();
          ordinal++;
          steps++;
          check(
            label + ' sample ' + ordinal,
            batch.stepIndex === ordinal &&
              Math.abs(batch.dtSeconds - time.dtSeconds / n) <= 1e-8 &&
              Object.isFrozen(batch) &&
              Object.isFrozen(batch.collisions) &&
              Object.isFrozen(batch.forces) &&
              Object.isFrozen(batch.manifolds),
          );
          batches.push(batch);
        }
        completedTick = next;
        return batches;
      },
    };
  }
  function state(w: iPhysicsSimulationWorld, b: iSimulationBodyRef, label: string) {
    const value = w.readBodyState(b);
    observations.push({ label, state: value });
    return value;
  }
  try {
    check('uninitialized runtime', engine.getPhysicsRuntimeStatus() === 'uninitialized');
    rejects('before readiness', () => own(1));
    const ready = engine.preparePhysicsRuntime();
    check('shared preparation', ready === engine.preparePhysicsRuntime());
    await ready;
    rejects('wrong profile', () =>
      engine.createPhysicsSimulationWorld('ph02-geometry-v1' as 'ph03-simulation-v1', {
        substeps: 1,
        baseGravityMetersPerSecondSquared: v(),
      }),
    );
    rejects('invalid N', () => own(3 as 1));
    rejects('invalid base gravity', () => own(1, v(1)));
    rejects('nonfinite base gravity', () => own(1, v(NaN)));

    const a = own(1),
      other = own(1);
    const ar = a.createBody(dynamic());
    const br = other.createBody(dynamic());
    const fixed = a.createBody(floor()).body;
    const cfg = a.config();
    check(
      'independent worlds',
      a !== other && a.counts().bodies === 2 && other.counts().bodies === 1,
    );
    check(
      'immutable configuration',
      Object.isFrozen(cfg) && Object.isFrozen(cfg.baseGravityMetersPerSecondSquared),
    );
    check(
      'opaque tokens',
      Object.isFrozen(ar.body) &&
        Object.keys(ar.body).join(',') === 'kind' &&
        ar.colliders.every((c) => Object.isFrozen(c) && Object.keys(c).join(',') === 'kind'),
    );
    check(
      'fixed state excludes mass',
      a.readBodyState(fixed).kind === 'fixed' && !('massKg' in a.readBodyState(fixed)),
    );
    check(
      'no topology or snapshot methods',
      !('removeBody' in a) && !('capture' in a) && !('createFixedJoint' in a),
    );
    rejects('foreign body', () => a.readBodyState(br.body));
    rejects('forged body', () => a.readBodyState({ kind: 'simulation-body' }));
    rejects('cross profile body', () =>
      a.readBodyState({ kind: 'geometry-body' } as unknown as iSimulationBodyRef),
    );
    rejects('fixed effect', () => a.applyImpulse(fixed, v(1), true));
    rejects('fixed continuous effect', () => a.replaceContinuousEffects(fixed, v(), v(), true));
    rejects('sleep disabled', () => a.sleep(ar.body));
    rejects('invalid wake flag', () => a.applyImpulse(ar.body, v(1), 1 as unknown as boolean));
    rejects('force cap', () => a.replaceContinuousEffects(ar.body, v(101), v(), true));
    rejects('impulse cap', () => a.applyImpulse(ar.body, v(21), true));
    rejects('position cap', () =>
      a.setBodyTranslationAndLinearVelocity(ar.body, v(101), v(), true),
    );
    rejects('velocity cap', () => a.setBodyTranslationAndLinearVelocity(ar.body, v(), v(11), true));
    rejects('invalid position', () => a.createBody(dynamic([cube()], v(Infinity))));
    rejects('invalid mask', () =>
      a.createBody(dynamic([{ ...cube(), solverGroups: { membership: 65536, filter: 1 } }])),
    );
    rejects('fractional mask', () =>
      a.createBody(dynamic([{ ...cube(), collisionGroups: { membership: 1, filter: 0.5 } }])),
    );
    rejects('density', () => a.createBody(dynamic([{ ...cube(), densityKgPerM3: 1 }])));
    rejects('sensor mass', () =>
      a.createBody(dynamic([cube(), { ...ball(true), densityKgPerM3: 2 }])),
    );
    rejects('unsupported compound', () => a.createBody(dynamic([cube(-1), cube(-1)])));
    rejects('unsupported shape dimension', () =>
      a.createBody(dynamic([{ ...ball(), shape: { kind: 'ball', radiusMeters: 1 } }])),
    );
    rejects('child capacity', () => a.createBody(dynamic(Array.from({ length: 9 }, () => cube()))));
    rejects('invalid numeric component', () =>
      a.createBody(dynamic([cube()], { x: '0' as unknown as number, y: 0, z: 0 })),
    );
    check(
      'expected rejection preserves registry',
      a.status() === 'ready' && a.counts().bodies === 2 && a.counts().colliders === 2,
    );
    release(a);
    rejects('disposed ref', () => a.readBodyState(ar.body));
    rejects('disposed ref in survivor', () => other.readBodyState(ar.body));
    check('surviving world', other.status() === 'ready' && other.counts().bodies === 1);
    release(other);

    // Exercise actual foreign-profile tokens, not only structurally forged ones.
    const isolated = own(1);
    const ph01 = engine.createPhysicsWorld('ph01-x-axis-v1');
    try {
      const ph02 = engine.createPhysicsGeometryWorld('ph02-geometry-v1');
      try {
        const old = ph01.createBody('dynamic', 0, 0);
        const geometry = ph02.createBody(
          'fixed',
          {
            position: v(),
            rotation: { x: 0, y: 0, z: 0, w: 1 },
          },
          [],
        );
        rejects('actual PH01 body token', () =>
          isolated.readBodyState(old as unknown as iSimulationBodyRef),
        );
        rejects('actual PH02 body token', () =>
          isolated.readBodyState(geometry.body as unknown as iSimulationBodyRef),
        );
        check(
          'cross-profile rejections preserve empty registry',
          isolated.status() === 'ready' &&
            isolated.counts().bodies === 0 &&
            isolated.counts().colliders === 0,
        );
      } finally {
        ph02.dispose();
      }
    } finally {
      ph01.dispose();
    }
    release(isolated);

    // Check copied configuration and descriptor data with caller-side mutation.
    const gravityInput = { x: 0, y: -9.81, z: 0 };
    const copied = own(1, gravityInput);
    gravityInput.y = 0;
    const positionInput = { x: 2, y: 0, z: 0 };
    const groupsInput = { membership: 1, filter: 1 };
    const extentInput = { x: 0.5, y: 0.5, z: 0.5 };
    const children: iSimulationColliderDescriptor[] = [
      {
        ...cube(),
        shape: { kind: 'cuboid', halfExtentsMeters: extentInput },
        collisionGroups: groupsInput,
      },
    ];
    const copiedBody = copied.createBody(dynamic(children, positionInput)).body;
    positionInput.x = 50;
    groupsInput.filter = 0;
    extentInput.x = 4;
    children.length = 0;
    check(
      'configuration copied before caller mutation',
      close(copied.config().baseGravityMetersPerSecondSquared, down),
    );
    const copiedState = copied.readBodyState(copiedBody);
    check(
      'descriptor copied before caller mutation',
      copiedState.kind === 'dynamic' &&
        Math.abs(copiedState.massKg - 2) <= 0.00021 &&
        close(copiedState.pose.position, v(2)) &&
        copied.counts().colliders === 1,
    );
    tickFixture(copied, 1, 'copied input').tick();
    check(
      'copied gravity remains active',
      close(copied.readBodyState(copiedBody).linearVelocityMetersPerSecond, v(0, -0.1635)),
    );
    release(copied);

    const admission = own(1);
    const admitted = admission.createBody(dynamic()).body;
    rejects('torque cap', () =>
      admission.replaceContinuousEffects(admitted, v(), v(0, 0, 101), true),
    );
    rejects('invalid collider sensor flag', () =>
      admission.createBody(dynamic([{ ...cube(), sensor: 'false' as unknown as boolean }])),
    );
    rejects('invalid gravity scale', () =>
      admission.createBody(dynamic([cube()], v(), v(), 2 as 1)),
    );
    rejects('fixed nonzero velocity', () =>
      admission.createBody({ ...floor(), linearVelocityMetersPerSecond: v(1) }),
    );
    rejects('fixed nonzero gravity scale', () =>
      admission.createBody({ ...floor(), gravityScale: 1 }),
    );
    rejects('empty collider array', () => admission.createBody(dynamic([])));
    rejects('nonarray colliders', () =>
      admission.createBody(
        dynamic({ length: 1 } as unknown as readonly iSimulationColliderDescriptor[]),
      ),
    );
    check(
      'extra admission rejections preserve world',
      admission.status() === 'ready' &&
        admission.counts().bodies === 1 &&
        admission.counts().colliders === 1,
    );
    release(admission);

    const capacity = own(1);
    for (let i = 0; i < 32; i++) capacity.createBody(dynamic([cube(-1), cube(1)], v(i * 3)));
    rejects('body capacity', () => capacity.createBody(dynamic()));
    check('capacity exact', capacity.counts().bodies === 32 && capacity.counts().colliders === 64);
    release(capacity);

    for (const n of [1, 2, 4] as const) {
      const label = 'N=' + n;
      const w = own(n);
      const b = w.createBody(dynamic()).body;
      const loop = tickFixture(w, n, label + ' combined');
      const initial = w.readBodyState(b);
      check(
        label + ' mass and frozen state',
        initial.kind === 'dynamic' &&
          Math.abs(initial.massKg - 2) <= 0.00021 &&
          close(initial.localComMeters, v()) &&
          Object.isFrozen(initial) &&
          Object.isFrozen(initial.pose) &&
          Object.isFrozen(initial.pose.rotation),
      );
      w.replaceContinuousEffects(b, v(6), v(), true);
      // A malformed second component must not erase the previously admitted force.
      rejects(label + ' invalid torque preserves force', () =>
        w.replaceContinuousEffects(b, v(), v(0, NaN), true),
      );
      let impulseApplications = 0;
      w.applyImpulse(b, v(2), true);
      impulseApplications++;
      const first = loop.tick();
      const firstVelocity = state(w, b, label + ' combined first').linearVelocityMetersPerSecond;
      check(label + ' combined velocity', close(firstVelocity, v(1.05)));
      check(
        label + ' logical tick and impulse once',
        loop.completedTick === 1 && loop.ordinal === n && impulseApplications === 1,
      );
      if (n > 1) {
        check(label + ' duplicated impulse oracle rejected', !close(firstVelocity, v(n + 0.05)));
        check(label + ' divided force oracle rejected', !close(firstVelocity, v(1 + 0.05 / n)));
      }
      check(
        label + ' no unexpected observations',
        first.every((s) => !s.collisions.length && !s.forces.length && !s.manifolds.length),
      );
      rejects(label + ' topology closed', () => w.createBody(dynamic()));
      loop.tick();
      check(
        label + ' persistent force',
        close(state(w, b, label + ' persistence').linearVelocityMetersPerSecond, v(1.1)),
      );
      w.replaceContinuousEffects(b, v(), v(), true);
      loop.tick();
      check(
        label + ' cleared force',
        close(state(w, b, label + ' cleared').linearVelocityMetersPerSecond, v(1.1)),
      );
      check(
        label + ' exact combined counts',
        loop.completedTick === 3 && loop.ordinal === 3 * n && impulseApplications === 1,
      );
      release(w);

      const torque = own(n),
        tb = torque.createBody(dynamic()).body;
      torque.replaceContinuousEffects(tb, v(), v(0, 0, 1), true);
      const tl = tickFixture(torque, n, label + ' torque');
      tl.tick();
      const t = state(torque, tb, label + ' torque');
      check(
        label + ' torque integral',
        close(t.angularVelocityRadiansPerSecond, v(0, 0, 0.05)) &&
          close(t.linearVelocityMetersPerSecond, v()),
      );
      torque.replaceContinuousEffects(tb, v(), v(), true);
      tl.tick();
      check(
        label + ' torque reset',
        close(torque.readBodyState(tb).angularVelocityRadiansPerSecond, v(0, 0, 0.05)),
      );
      release(torque);

      const gravities: readonly {
        label: string;
        g: iGeometryVector;
        s: 0 | 0.5 | 1;
        e: iGeometryVector;
      }[] = [
        { label: 'local down', g: v(), s: 1, e: down },
        { label: 'same base', g: down, s: 1, e: down },
        { label: 'cancel base', g: down, s: 1, e: v() },
        { label: 'lateral', g: down, s: 1, e: v(3) },
        { label: 'half scale', g: down, s: 0.5, e: down },
        { label: 'zero scale', g: down, s: 0, e: v() },
      ];
      for (const g of gravities) {
        const gw = own(n, g.g),
          gb = gw.createBody(dynamic([cube()], v(), v(), g.s)).body;
        const gl = tickFixture(gw, n, label + ' ' + g.label);
        const f = v(
          2 * (g.e.x - g.s * g.g.x),
          2 * (g.e.y - g.s * g.g.y),
          2 * (g.e.z - g.s * g.g.z),
        );
        gw.replaceContinuousEffects(gb, f, v(), true);
        gl.tick();
        const actual = state(gw, gb, label + ' ' + g.label);
        check(
          label + ' ' + g.label + ' effective velocity',
          close(actual.linearVelocityMetersPerSecond, v(g.e.x / 60, g.e.y / 60, g.e.z / 60)),
        );
        check(
          label + ' ' + g.label + ' zero rotation',
          close(actual.angularVelocityRadiansPerSecond, v()),
        );
        gw.replaceContinuousEffects(gb, v(), v(), true);
        gl.tick();
        check(
          label + ' ' + g.label + ' base after clear',
          close(
            gw.readBodyState(gb).linearVelocityMetersPerSecond,
            v((g.e.x + g.s * g.g.x) / 60, (g.e.y + g.s * g.g.y) / 60, (g.e.z + g.s * g.g.z) / 60),
          ),
        );
        release(gw);
      }

      const compound = own(n),
        cb = compound.createBody(dynamic([cube(-1), cube(1)])).body;
      const cm = compound.readBodyState(cb);
      check(
        label + ' compound mass',
        cm.kind === 'dynamic' &&
          Math.abs(cm.massKg - 4) <= 0.00041 &&
          close(cm.localComMeters, v()),
      );
      compound.replaceContinuousEffects(cb, v(0, -8), v(0, 0, -4), true);
      tickFixture(compound, n, label + ' compound').tick();
      const cs = state(compound, cb, label + ' compound');
      check(label + ' distributed force', close(cs.linearVelocityMetersPerSecond, v(0, -1 / 30)));
      check(
        label + ' distributed torque',
        close(cs.angularVelocityRadiansPerSecond, v(0, 0, -1 / 70)),
      );
      release(compound);
      const fall = own(n, down),
        fb = fall.createBody(dynamic([cube(1), cube(-1)])).body;
      tickFixture(fall, n, label + ' freefall').tick();
      const fs = state(fall, fb, label + ' freefall');
      check(
        label + ' uniform freefall',
        close(fs.linearVelocityMetersPerSecond, v(0, -0.1635)) &&
          close(fs.angularVelocityRadiansPerSecond, v()),
      );
      check(
        label + ' analytic per-part residual',
        Math.hypot(
          120 * fs.linearVelocityMetersPerSecond.x,
          2 * (-9.81 - 60 * fs.linearVelocityMetersPerSecond.y),
          120 * fs.linearVelocityMetersPerSecond.z,
        ) <= 0.02,
      );
      release(fall);
      const sensor = own(n),
        sb = sensor.createBody(dynamic([cube(), ball(true)])).body;
      const sm = sensor.readBodyState(sb);
      check(
        label + ' sensor mass isolation',
        sm.kind === 'dynamic' &&
          Math.abs(sm.massKg - 2) <= 0.00021 &&
          close(sm.localComMeters, v()),
      );
      release(sensor);
      for (const wake of [true, false]) {
        const sw = own(n),
          b = sw.createBody(dynamic([cube()], v(), v(), 1, true)).body;
        sw.sleep(b);
        check(label + ' sleep ' + wake, sw.readBodyState(b).sleeping);
        sw.replaceContinuousEffects(b, v(6), v(), wake);
        if (wake) check(label + ' wake explicitly', !sw.readBodyState(b).sleeping);
        tickFixture(sw, n, label + ' wake ' + wake).tick();
        const ss = state(sw, b, label + ' wake ' + wake);
        if (wake) check(label + ' wake velocity', close(ss.linearVelocityMetersPerSecond, v(0.05)));
        release(sw);
      }

      // Each filter scenario starts in an independent zero-gravity world.
      const disjoint = { membership: 2, filter: 2 };
      const oneSide = { membership: 1, filter: 2 };
      const policies = [
        {
          name: 'solid',
          collision: match,
          solver: match,
          sensor: false,
          start: true,
          force: true,
          manifold: true,
          reverse: false,
        },
        {
          name: 'solid reversed creation',
          collision: match,
          solver: match,
          sensor: false,
          start: true,
          force: true,
          manifold: true,
          reverse: true,
        },
        {
          name: 'sensor',
          collision: match,
          solver: match,
          sensor: true,
          start: true,
          force: false,
          manifold: false,
          reverse: false,
        },
        {
          name: 'collision reject',
          collision: disjoint,
          solver: match,
          sensor: false,
          start: false,
          force: false,
          manifold: false,
          reverse: false,
        },
        {
          name: 'one-sided collision reject',
          collision: oneSide,
          solver: match,
          sensor: false,
          start: false,
          force: false,
          manifold: false,
          reverse: false,
        },
        {
          name: 'solver reject',
          collision: match,
          solver: disjoint,
          sensor: false,
          start: true,
          force: false,
          manifold: true,
          reverse: false,
        },
        {
          name: 'one-sided solver reject',
          collision: match,
          solver: oneSide,
          sensor: false,
          start: true,
          force: false,
          manifold: true,
          reverse: false,
        },
      ];
      for (const p of policies) {
        const name = label + ' ' + p.name;
        const cw = own(n);
        const fd = floor();
        const original = fd.colliders[0];
        if (!original) throw Error('Missing floor descriptor');
        const floorDesc = {
          ...fd,
          colliders: [
            { ...original, sensor: p.sensor, collisionGroups: p.collision, solverGroups: p.solver },
          ],
        };
        const ballDesc = dynamic([ball()], v(0, 0.6), v(0, -2));
        const firstBody = cw.createBody(p.reverse ? ballDesc : floorDesc);
        const secondBody = cw.createBody(p.reverse ? floorDesc : ballDesc);
        const floorRef = (p.reverse ? secondBody : firstBody).colliders[0];
        const ballRef = (p.reverse ? firstBody : secondBody).colliders[0];
        const moving = (p.reverse ? firstBody : secondBody).body;
        if (!floorRef || !ballRef) throw Error('Missing contact fixture references');
        const known = (pair: readonly unknown[]) =>
          pair.length === 2 &&
          ((pair[0] === floorRef && pair[1] === ballRef) ||
            (pair[0] === ballRef && pair[1] === floorRef));
        const canonical = (pair: readonly unknown[]) =>
          pair[0] === (p.reverse ? ballRef : floorRef) &&
          pair[1] === (p.reverse ? floorRef : ballRef);
        const cl = tickFixture(cw, n, name);
        let starts = 0;
        let forceCount = 0;
        let manifoldCount = 0;
        let retained: iSimulationStepObservation | undefined;
        let retainedAtImpact: string | undefined;
        for (let k = 0; k < 30; k++) {
          for (const batch of cl.tick()) {
            for (const event of batch.collisions) {
              check(
                name + ' mapped collision ' + batch.stepIndex,
                known(event.pair) && Object.isFrozen(event) && Object.isFrozen(event.pair),
              );
              if (event.started) starts++;
            }
            for (const event of batch.forces) {
              check(
                name + ' copied force ' + batch.stepIndex,
                known(event.pair) &&
                  Object.isFrozen(event) &&
                  Object.isFrozen(event.pair) &&
                  Object.isFrozen(event.totalForceNewtons) &&
                  Object.isFrozen(event.maxForceDirectionWorld) &&
                  Number.isFinite(event.totalForceMagnitudeNewtons) &&
                  event.totalForceMagnitudeNewtons >= 0 &&
                  Number.isFinite(event.maxForceMagnitudeNewtons) &&
                  event.maxForceMagnitudeNewtons >= 0,
              );
              forceCount++;
              if (event.totalForceMagnitudeNewtons > 0 && !retained) {
                retained = batch;
                retainedAtImpact = JSON.stringify(batch);
              }
            }
            for (const manifold of batch.manifolds) {
              check(
                name + ' copied manifold ' + batch.stepIndex,
                canonical(manifold.pair) &&
                  Object.isFrozen(manifold) &&
                  Object.isFrozen(manifold.pair) &&
                  Object.isFrozen(manifold.normalWorld) &&
                  Object.isFrozen(manifold.points) &&
                  Object.isFrozen(manifold.solverPointsWorldMeters) &&
                  manifold.points.every(
                    (pt) =>
                      Object.isFrozen(pt) &&
                      Object.isFrozen(pt.localPointAMeters) &&
                      Object.isFrozen(pt.localPointBMeters) &&
                      Number.isFinite(pt.contactImpulseNewtonSeconds) &&
                      pt.contactImpulseNewtonSeconds >= 0,
                  ) &&
                  manifold.solverPointsWorldMeters.every((pt) => Object.isFrozen(pt)),
              );
              manifoldCount++;
            }
          }
        }
        check(
          name + ' logical tick and substep counts',
          cl.completedTick === 30 && cl.ordinal === 30 * n,
        );
        check(name + ' collision start policy', p.start ? starts > 0 : starts === 0);
        check(
          name + ' force policy',
          p.force ? retained !== undefined && forceCount > 0 : forceCount === 0,
        );
        check(
          name + ' geometric manifold policy',
          p.manifold ? manifoldCount > 0 : manifoldCount === 0,
        );
        const final = state(cw, moving, name + ' final');
        if (p.force) {
          check(
            name + ' blocked motion',
            final.pose.position.y >= 0.45 &&
              Math.abs(final.linearVelocityMetersPerSecond.y) <= 0.25,
          );
          if (!retained) throw Error('Missing impact observation');
          const impact = retained;
          check(
            name + ' retained throughout contact steps',
            retainedAtImpact !== undefined && JSON.stringify(impact) === retainedAtImpact,
          );
          const event = impact.forces.find((e) => e.totalForceMagnitudeNewtons > 0);
          const m = impact.manifolds.find((m) =>
            m.points.some((pt) => pt.contactImpulseNewtonSeconds > 0),
          );
          const point = m?.points[0];
          if (!event || !m || !point) throw Error('Missing impact force/manifold');
          const expectedImpulse = 2 * 1.0471975511965976;
          check(
            name + ' impact impulse oracle',
            Math.abs(point.contactImpulseNewtonSeconds - expectedImpulse) <=
              1e-4 + 1e-3 * expectedImpulse,
          );
          check(
            name + ' force interval integral',
            Math.abs(event.totalForceMagnitudeNewtons * impact.dtSeconds - expectedImpulse) <=
              1e-4 + 1e-3 * expectedImpulse,
          );
          check(
            name + ' canonical impact normal and local points',
            close(m.normalWorld, v(0, p.reverse ? -1 : 1)) &&
              close(point.localPointAMeters, v(0, p.reverse ? -0.5 : 0.5)) &&
              close(point.localPointBMeters, v(0, p.reverse ? 0.5 : -0.5)),
          );
          check(
            name + ' solver point observed',
            m.solverPointsWorldMeters.length === 1 &&
              Math.hypot(...Object.values(m.solverPointsWorldMeters[0] ?? v(Infinity))) <= 0.001,
          );
          const serialized = retainedAtImpact;
          cw.setBodyTranslationAndLinearVelocity(moving, v(0, 10), v(), true);
          let stopped = false;
          for (let k = 0; k < 60 && !stopped; k++) {
            for (const batch of cl.tick()) {
              stopped ||= batch.collisions.some((e) => !e.started && known(e.pair));
            }
          }
          check(name + ' native collision end', stopped);
          check(name + ' retained after later steps', JSON.stringify(impact) === serialized);
          release(cw);
          check(
            name + ' retained after disposal',
            JSON.stringify(impact) === serialized && canonical(m.pair) && known(event.pair),
          );
          observations.push({ label: name + ' impact', state: impact });
        } else {
          check(
            name + ' free motion',
            Math.abs(final.pose.position.y + 0.4) <= 0.001 &&
              close(final.linearVelocityMetersPerSecond, v(0, -2)),
          );
          release(cw);
        }
      }
    }
  } catch (e) {
    error = String(e);
  } finally {
    for (const w of owned) release(w);
  }
  return {
    status: error === null && cleanupErrors.length === 0 && owned.size === 0 ? 'PASS' : 'FAIL',
    checks,
    observations,
    steps,
    error,
    cleanupErrors,
    ownedRemaining: owned.size,
  };
}
