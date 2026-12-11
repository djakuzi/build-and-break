// Game-owned public-only PH04 draft qualification. No native/private imports.
// This matrix is authored, not executed or independently reviewed evidence.
import * as engine from '@engine';
import type {
  iGeometryPose,
  iGeometryQuaternion,
  iGeometryVector,
  iPassiveBodyDescriptor,
  iPassiveBodyRef,
  iPassiveBodyState,
  iPassiveJointDescriptor,
  iPassiveJointRef,
  iPhysicsPassiveJointWorld,
} from '@engine';

type Kind = 'revolute' | 'prismatic';
type Substeps = 1 | 2 | 4;
const v = (x = 0, y = 0, z = 0): iGeometryVector => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1): iGeometryQuaternion => ({ x, y, z, w });
const sum = (a: iGeometryVector, b: iGeometryVector) => v(a.x + b.x, a.y + b.y, a.z + b.z);
const sub = (a: iGeometryVector, b: iGeometryVector) => v(a.x - b.x, a.y - b.y, a.z - b.z);
const scale = (a: iGeometryVector, s: number) => v(a.x * s, a.y * s, a.z * s);
const dot = (a: iGeometryVector, b: iGeometryVector) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: iGeometryVector, b: iGeometryVector) =>
  v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const norm = (a: iGeometryVector) => Math.hypot(a.x, a.y, a.z);
const conjugate = (a: iGeometryQuaternion) => q(-a.x, -a.y, -a.z, a.w);

// Independent quaternion sandwich oracle (not the adapter's vector shortcut).
function multiply(a: iGeometryQuaternion, b: iGeometryQuaternion): iGeometryQuaternion {
  const xyz = sum(sum(scale(a, b.w), scale(b, a.w)), cross(a, b));
  return q(xyz.x, xyz.y, xyz.z, a.w * b.w - dot(a, b));
}
function rotate(a: iGeometryQuaternion, b: iGeometryVector): iGeometryVector {
  const result = multiply(multiply(a, q(b.x, b.y, b.z, 0)), conjugate(a));
  return v(result.x, result.y, result.z);
}
function frame(body: iGeometryPose, local: iGeometryPose): iGeometryPose {
  return {
    position: sum(body.position, rotate(body.rotation, local.position)),
    rotation: multiply(body.rotation, local.rotation),
  };
}
function chord(a: iGeometryQuaternion, b: iGeometryQuaternion): number {
  return Math.min(
    Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z, a.w - b.w),
    Math.hypot(a.x + b.x, a.y + b.y, a.z + b.z, a.w + b.w),
  );
}
const angle = (a: iGeometryQuaternion) => 2 * Math.atan2(norm(a), Math.abs(a.w));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const near = (a: iGeometryVector, b: iGeometryVector, eps = 1e-6) => norm(sub(a, b)) <= eps;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function pointRate(body: iPassiveBodyState, anchor: iGeometryVector): iGeometryVector {
  // The fixed profile has centered COM; Game has no access to native COM.
  return sum(
    body.linearVelocityMetersPerSecond,
    cross(body.angularVelocityRadiansPerSecond, sub(anchor, body.pose.position)),
  );
}
function bodyDescriptor(
  kind: 'fixed' | 'dynamic',
  pose: iGeometryPose,
  jointKind: Kind,
  rate = 0,
): iPassiveBodyDescriptor {
  return {
    kind,
    pose,
    linearVelocityMetersPerSecond: v(jointKind === 'prismatic' ? rate : 0),
    angularVelocityRadiansPerSecond: v(jointKind === 'revolute' ? rate : 0),
  };
}
function jointDescriptor(
  kind: Kind,
  bodyA: iPassiveBodyRef,
  bodyB: iPassiveBodyRef,
  poseA: iGeometryPose,
  poseB: iGeometryPose,
  anchor: iGeometryVector,
): iPassiveJointDescriptor {
  const local = (pose: iGeometryPose): iGeometryPose => ({
    position: rotate(conjugate(pose.rotation), sub(anchor, pose.position)),
    rotation: conjugate(pose.rotation),
  });
  const shared = {
    bodyA,
    bodyB,
    bodyFromJointA: local(poseA),
    bodyFromJointB: local(poseB),
    contactsEnabled: false as const,
  };
  return kind === 'revolute'
    ? { ...shared, kind, limits: { minRadians: -0.2, maxRadians: 0.3 } }
    : { ...shared, kind, limits: { minMeters: -0.2, maxMeters: 0.3 } };
}

// Optional test-only counter reader supplied by the isolated Engine runner.
export async function runPublicPassiveJoints(readMutationCounters?: () => unknown) {
  const checks: string[] = [];
  const observations: unknown[] = [];
  const cleanupErrors: string[] = [];
  const owned = new Set<iPhysicsPassiveJointWorld>();
  let steps = 0;
  let worlds = 0;
  let error: string | null = null;
  const mutationDenials: string[] = [];
  function check(name: string, value: boolean): void {
    if (!value) throw Error(name);
    checks.push(name);
  }
  function reject(name: string, expected: string, operation: () => unknown): void {
    const before = readMutationCounters ? JSON.stringify(readMutationCounters()) : undefined;
    let message: string | undefined;
    try {
      operation();
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    }
    check(name, message === expected);
    if (readMutationCounters) {
      check(name + '/no native mutation', JSON.stringify(readMutationCounters()) === before);
      mutationDenials.push(name);
    }
  }
  function release(world: iPhysicsPassiveJointWorld): void {
    if (!owned.delete(world)) return;
    try {
      world.dispose();
      world.dispose();
      if (world.status() !== 'disposed') throw Error('Passive disposal status');
    } catch (e) {
      cleanupErrors.push(String(e));
    }
  }
  function fixture(n: Substeps, kind: Kind, supported: boolean, sign: -1 | 1): void {
    const label = kind + '/N' + n + '/' + (supported ? 'supported' : 'free') + '/' + sign;
    const world = engine.createPhysicsPassiveJointWorld('ph04-passive-joint-v1', { substeps: n });
    owned.add(world);
    worlds++;
    const h = Math.SQRT1_2;
    const pa = { position: v(), rotation: q(0, 0, h, h) };
    const pb = { position: v(2), rotation: q(0, h, 0, h) };
    const pc = { position: v(4), rotation: q() };
    const pd = { position: v(0, 10), rotation: q() };
    const a = world.createBody(bodyDescriptor(supported ? 'fixed' : 'dynamic', pa, kind));
    const b0 = world.createBody(bodyDescriptor('dynamic', pb, kind, sign * 0.2));
    const c = world.createBody(bodyDescriptor('dynamic', pc, kind));
    const d = world.createBody(bodyDescriptor('dynamic', pd, kind));
    const originalA = world.readBodyState(a.body);
    const originalC = world.readBodyState(c.body);
    const originalD = world.readBodyState(d.body);
    const originalB = world.readBodyState(b0.body);
    const expectCounts = (phase: string, bodies: number, colliders: number, joints: number) =>
      check(label + '/' + phase, equal(world.counts(), { bodies, colliders, joints }));
    const colliderCount = supported ? 3 : 4;
    check(
      label + '/configuration',
      Object.isFrozen(world.config()) && world.config().substeps === n,
    );
    check(
      label + '/body tokens',
      [a, b0, c, d].every(
        (x) =>
          Object.isFrozen(x) &&
          Object.isFrozen(x.body) &&
          Object.keys(x.body).join(',') === 'kind' &&
          (x.collider === null ||
            (Object.isFrozen(x.collider) && Object.keys(x.collider).join(',') === 'kind')),
      ) && (a.collider === null) === supported,
    );
    const descAB0 = jointDescriptor(kind, a.body, b0.body, pa, pb, v(1));
    const descBC0 = jointDescriptor(kind, b0.body, c.body, pb, pc, v(3));
    const ab0 = world.createJoint(descAB0);
    const bc0 = world.createJoint(descBC0);
    expectCounts('initial', 4, colliderCount, 2);
    world.removeJoint(ab0);
    expectCounts('explicit removal', 4, colliderCount, 1);
    reject(label + '/stale explicit joint', 'Invalid passive joint reference', () =>
      world.readJointState(ab0),
    );
    check(
      label + '/explicit removal leaves bodies unchanged',
      equal(world.readBodyState(a.body), originalA) &&
        equal(world.readBodyState(b0.body), originalB) &&
        equal(world.readBodyState(c.body), originalC) &&
        equal(world.readBodyState(d.body), originalD),
    );
    const ab1 = world.createJoint(descAB0);
    expectCounts('joint rebuilt', 4, colliderCount, 2);
    world.removeBody(b0.body);
    expectCounts('body cascade', 3, colliderCount - 1, 0);
    reject(label + '/stale body', 'Invalid passive body reference', () =>
      world.readBodyState(b0.body),
    );
    for (const [suffix, ref] of [
      ['AB', ab1],
      ['BC', bc0],
    ] as const)
      reject(label + '/stale cascade ' + suffix, 'Invalid passive joint reference', () =>
        world.readJointState(ref),
      );
    check(
      label + '/cascade survivors',
      equal(world.readBodyState(a.body), originalA) &&
        equal(world.readBodyState(c.body), originalC) &&
        equal(world.readBodyState(d.body), originalD),
    );
    const b = world.createBody(bodyDescriptor('dynamic', pb, kind, sign * 0.2));
    const descAB = jointDescriptor(kind, a.body, b.body, pa, pb, v(1));
    const descBC = jointDescriptor(kind, b.body, c.body, pb, pc, v(3));
    const ab = world.createJoint(descAB);
    const bc = world.createJoint(descBC);
    expectCounts('complete rebuild', 4, colliderCount, 2);
    check(
      label + '/replacement identity',
      b.body !== b0.body && b.collider !== b0.collider && ab !== ab0 && ab !== ab1 && bc !== bc0,
    );
    check(label + '/authored initial rate', equal(world.readBodyState(b.body), originalB));
    const retained = world.readJointState(ab);
    const retainedJson = JSON.stringify(retained);
    let lastAB = 0,
      lastBC = 0;
    let peakError = 0,
      peakAxis = 0,
      peakRotation = 0,
      peakLimit = 0;
    function observe(
      ref: iPassiveJointRef,
      authored: iPassiveJointDescriptor,
      ordinal: number,
      name: string,
    ): number {
      const observed = world.readJointState(ref);
      const sa = world.readBodyState(authored.bodyA);
      const sb = world.readBodyState(authored.bodyB);
      const fa = frame(sa.pose, authored.bodyFromJointA);
      const fb = frame(sb.pose, authored.bodyFromJointB);
      const ax = rotate(fa.rotation, v(1));
      const bx = rotate(fb.rotation, v(1));
      const displacement = sub(fb.position, fa.position);
      const relative = multiply(conjugate(fa.rotation), fb.rotation);
      const axial = dot(displacement, ax);
      const transverse = norm(sub(displacement, scale(ax, axial)));
      const axisChord = norm(sub(bx, ax));
      const angularRate = dot(
        sub(sb.angularVelocityRadiansPerSecond, sa.angularVelocityRadiansPerSecond),
        ax,
      );
      const anchorRate = dot(sub(pointRate(sb, fb.position), pointRate(sa, fa.position)), ax);
      const prefix = label + '/' + ordinal + '/' + name;
      check(
        prefix + '/oracle frames',
        near(observed.worldFromJointA.position, fa.position, 1e-5) &&
          near(observed.worldFromJointB.position, fb.position, 1e-5) &&
          chord(observed.worldFromJointA.rotation, fa.rotation) <= 1e-5 &&
          chord(observed.worldFromJointB.rotation, fb.rotation) <= 1e-5 &&
          chord(observed.relativeRotationAFromB, relative) <= 1e-5,
      );
      check(
        prefix + '/oracle observations',
        Math.abs(observed.axialSeparationMeters - axial) <= 1e-5 &&
          Math.abs(observed.transverseSeparationMeters - transverse) <= 1e-5 &&
          Math.abs(observed.axisChordError - axisChord) <= 1e-5 &&
          Math.abs(observed.relativeAngularRateRadiansPerSecond - angularRate) <= 1e-5 &&
          Math.abs(observed.relativeAnchorRateMetersPerSecond - anchorRate) <= 1e-5,
      );
      check(
        prefix + '/frozen result',
        Object.isFrozen(observed) &&
          Object.isFrozen(observed.descriptor) &&
          Object.isFrozen(observed.descriptor.limits) &&
          Object.isFrozen(observed.worldFromJointA) &&
          Object.isFrozen(observed.worldFromJointA.position) &&
          Object.isFrozen(observed.worldFromJointB.rotation) &&
          Object.isFrozen(observed.relativeRotationAFromB) &&
          observed.descriptor.bodyA === authored.bodyA &&
          observed.descriptor.bodyB === authored.bodyB,
      );
      const coordinate = kind === 'revolute' ? wrap(2 * Math.atan2(relative.x, relative.w)) : axial;
      peakError = Math.max(peakError, kind === 'revolute' ? norm(displacement) : transverse);
      peakAxis = Math.max(peakAxis, 2 * Math.asin(Math.min(1, axisChord / 2)));
      peakRotation = Math.max(peakRotation, angle(relative));
      peakLimit = Math.max(peakLimit, coordinate - 0.3, -0.2 - coordinate, 0);
      return coordinate;
    }
    const time = engine.createFixedStep(60);
    if (!time) throw Error('Missing 60Hz fixture');
    let logicalTick = 0;
    let ordinal = 0;
    try {
      for (let tick = 0; tick < 30; tick++) {
        const next = engine.getNextTick(logicalTick);
        if (next === undefined) throw Error('Tick overflow');
        for (let step = 0; step < n; step++) {
          const result = world.step();
          ordinal++;
          steps++;
          check(
            label + '/step ' + ordinal,
            result.stepIndex === ordinal &&
              Math.abs(result.dtSeconds - time.dtSeconds / n) <= 1e-8 &&
              Object.isFrozen(result),
          );
          lastAB = observe(ab, descAB, ordinal, 'AB');
          lastBC = observe(bc, descBC, ordinal, 'BC');
          expectCounts('step counts ' + ordinal, 4, colliderCount, 2);
          check(
            label + '/unaffected ' + ordinal,
            equal(world.readBodyState(d.body), originalD) &&
              (!supported || equal(world.readBodyState(a.body), originalA)),
          );
          if (ordinal === 1)
            reject(label + '/sealed', 'Passive topology closed', () => world.removeJoint(ab));
        }
        logicalTick = next;
      }
      check(
        label + '/motion envelope',
        peakError <= 0.01 &&
          peakAxis <= 0.02 &&
          (kind === 'revolute' || peakRotation <= 0.02) &&
          peakLimit <= (kind === 'revolute' ? 0.02 : 0.01),
      );
      check(label + '/signed motion', sign * lastAB > 0.02 && sign * lastBC < -0.02);
      check(label + '/retained observation', JSON.stringify(retained) === retainedJson);
      observations.push({
        label,
        ordinal,
        lastAB,
        lastBC,
        peakError,
        peakAxis,
        peakRotation,
        peakLimit,
        diagnosticTarget: sign * 0.1,
        diagnosticTolerance: kind === 'revolute' ? 0.02 : 0.01,
      });
    } finally {
      release(world);
    }
  }

  // Supplemental worlds have separate counters: the 24/1680 motion matrix
  // denominator must not include admission or capacity checks.
  let admissionWorlds = 0;
  let admissionSteps = 0;
  let denials = 0;
  function admission(): void {
    const own = (): iPhysicsPassiveJointWorld => {
      const w = engine.createPhysicsPassiveJointWorld('ph04-passive-joint-v1', { substeps: 1 });
      owned.add(w);
      admissionWorlds++;
      return w;
    };
    const deny = (name: string, expected: string, op: () => unknown): void => {
      reject('admission/' + name, expected, op);
      denials++;
    };
    deny('profile', 'Unsupported passive physics profile', () =>
      engine.createPhysicsPassiveJointWorld('ph03-simulation-v1' as 'ph04-passive-joint-v1', {
        substeps: 1,
      }),
    );
    deny('substeps', 'Invalid passive config', () =>
      engine.createPhysicsPassiveJointWorld('ph04-passive-joint-v1', { substeps: 3 as 1 }),
    );
    deny('extra config field', 'Invalid passive config', () =>
      engine.createPhysicsPassiveJointWorld('ph04-passive-joint-v1', {
        substeps: 1,
        gravity: v(),
      } as { substeps: 1 }),
    );
    const world = own();
    const other = own();
    const poseA = { position: v(), rotation: q() };
    const poseB = { position: v(2), rotation: q() };
    const poseC = { position: v(4), rotation: q() };
    const dynamic = bodyDescriptor('dynamic', poseB, 'prismatic');
    const fixed = world.createBody(bodyDescriptor('fixed', poseA, 'prismatic')).body;
    const secondFixed = world.createBody(bodyDescriptor('fixed', poseC, 'prismatic')).body;
    const body = world.createBody(dynamic).body;
    const foreign = other.createBody(dynamic).body;
    const foreignFixed = other.createBody(bodyDescriptor('fixed', poseA, 'prismatic')).body;
    const foreignJoint = other.createJoint(
      jointDescriptor('prismatic', foreignFixed, foreign, poseA, poseB, v(1)),
    );
    const desc = jointDescriptor('prismatic', fixed, body, poseA, poseB, v(1));
    const joint = world.createJoint(desc);
    const refs = [fixed, secondFixed, body];
    const snapshot = () => ({
      status: world.status(),
      config: world.config(),
      counts: world.counts(),
      bodies: refs.map((ref) => world.readBodyState(ref)),
      joint: world.readJointState(joint),
      otherCounts: other.counts(),
      otherBody: other.readBodyState(foreign),
      otherJoint: other.readJointState(foreignJoint),
    });
    function unchanged(name: string, expected: string, op: () => unknown): void {
      const before = snapshot();
      deny(name, expected, op);
      check('admission/' + name + '/unchanged', equal(snapshot(), before));
    }
    const invalidBody = (name: string, input: unknown) =>
      unchanged(name, 'Invalid passive body descriptor', () =>
        world.createBody(input as iPassiveBodyDescriptor),
      );
    invalidBody('null body', null);
    invalidBody('body kind', { ...dynamic, kind: 'kinematic' });
    invalidBody('position nonfinite', { ...dynamic, pose: { ...poseB, position: v(Infinity) } });
    invalidBody('position range', { ...dynamic, pose: { ...poseB, position: v(10.01) } });
    invalidBody('position string', {
      ...dynamic,
      pose: { ...poseB, position: { x: '2', y: 0, z: 0 } },
    });
    invalidBody('rotation norm', { ...dynamic, pose: { ...poseB, rotation: q(0, 0, 0, 0.99) } });
    invalidBody('rotation nonfinite', { ...dynamic, pose: { ...poseB, rotation: q(NaN) } });
    invalidBody('linear component', { ...dynamic, linearVelocityMetersPerSecond: v(0.201) });
    invalidBody('linear norm', { ...dynamic, linearVelocityMetersPerSecond: v(0.15, 0.15) });
    invalidBody('angular norm', { ...dynamic, angularVelocityRadiansPerSecond: v(0.15, 0.15) });
    invalidBody('fixed rate', {
      ...dynamic,
      kind: 'fixed',
      linearVelocityMetersPerSecond: v(0.01),
    });
    invalidBody('unsupported material', { ...dynamic, friction: 0.1 });
    const invalidJoint = (
      name: string,
      input: unknown,
      expected = 'Invalid passive joint descriptor',
    ) => unchanged(name, expected, () => world.createJoint(input as iPassiveJointDescriptor));
    invalidJoint('null joint', null);
    invalidJoint('joint kind', { ...desc, kind: 'fixed' });
    invalidJoint('contacts', { ...desc, contactsEnabled: true });
    invalidJoint('limits', { ...desc, limits: { minMeters: -0.3, maxMeters: 0.3 } });
    invalidJoint('wrong limit units', { ...desc, limits: { minRadians: -0.2, maxRadians: 0.3 } });
    invalidJoint('motor', { ...desc, motor: true });
    invalidJoint('anchor norm', { ...desc, bodyFromJointA: { position: v(4, 4), rotation: q() } });
    invalidJoint('frame gap', {
      ...desc,
      bodyB: secondFixed,
      bodyA: body,
      bodyFromJointA: { position: v(0), rotation: q() },
      bodyFromJointB: { position: v(0), rotation: q() },
    });
    // A nonduplicate pair with coincident world anchors isolates the norm guard.
    // sqrt(25.000000000000004) rounds to 5; the squared norm exceeds 25.
    const nearBoundary = jointDescriptor('prismatic', body, secondFixed, poseB, poseC, v(7, 5e-8));
    check(
      'admission/anchor rounding counterexample',
      dot(nearBoundary.bodyFromJointA.position, nearBoundary.bodyFromJointA.position) > 25 &&
        Math.sqrt(
          dot(nearBoundary.bodyFromJointA.position, nearBoundary.bodyFromJointA.position),
        ) === 5,
    );
    invalidJoint('anchor squared boundary', nearBoundary);
    const misaligned = jointDescriptor('prismatic', body, secondFixed, poseB, poseC, v(3));
    invalidJoint('frame orientation mismatch', {
      ...misaligned,
      bodyFromJointB: { ...misaligned.bodyFromJointB, rotation: q(0, 0, 1, 0) },
    });
    invalidJoint('same body', { ...desc, bodyB: fixed });
    invalidJoint('fixed fixed', { ...desc, bodyB: secondFixed });
    invalidJoint('duplicate pair', desc);
    invalidJoint('reverse duplicate', jointDescriptor('revolute', body, fixed, poseB, poseA, v(1)));
    invalidJoint('foreign endpoint', { ...desc, bodyB: foreign }, 'Invalid passive body reference');
    invalidJoint(
      'forged endpoint',
      { ...desc, bodyB: { kind: 'passive-body' } },
      'Invalid passive body reference',
    );
    unchanged('foreign body', 'Invalid passive body reference', () => world.readBodyState(foreign));
    unchanged('forged body', 'Invalid passive body reference', () =>
      world.removeBody({ kind: 'passive-body' }),
    );
    unchanged('foreign joint', 'Invalid passive joint reference', () =>
      world.removeJoint(foreignJoint),
    );
    unchanged('forged joint', 'Invalid passive joint reference', () =>
      world.readJointState({ kind: 'passive-joint' }),
    );
    const old = engine.createPhysicsWorld('ph01-x-axis-v1');
    try {
      const token = old.createBody('dynamic', 0, 0);
      unchanged('actual PH01 body', 'Invalid passive body reference', () =>
        world.readBodyState(token as unknown as iPassiveBodyRef),
      );
    } finally {
      old.dispose();
    }
    const retired = world.createBody(bodyDescriptor('fixed', poseC, 'prismatic')).body;
    world.removeBody(retired);
    unchanged('retired body', 'Invalid passive body reference', () => world.readBodyState(retired));
    // Sign-equivalent local frames must be accepted in a new, nonduplicate pair.
    const extra = jointDescriptor('revolute', body, secondFixed, poseB, poseC, v(5, 4));
    check(
      'admission/exact anchor boundary',
      dot(extra.bodyFromJointA.position, extra.bodyFromJointA.position) === 25,
    );
    const signed = {
      ...extra,
      bodyFromJointA: { ...extra.bodyFromJointA, rotation: q(0, 0, 0, -1) },
    };
    const temporary = world.createJoint(signed);
    check('admission/quaternion sign', world.readJointState(temporary).descriptor.bodyA === body);
    world.removeJoint(temporary);
    unchanged('retired joint', 'Invalid passive joint reference', () =>
      world.readJointState(temporary),
    );
    // Caller-side mutation cannot affect the copied values.
    const position = { x: 10, y: 6, z: 0 };
    const copied = world.createBody({
      ...bodyDescriptor('dynamic', { position, rotation: q(0, 0, 0, 1.0000005) }, 'prismatic'),
      linearVelocityMetersPerSecond: v(0.12, 0.16),
      angularVelocityRadiansPerSecond: v(0, 0, -0.2),
    }).body;
    position.y = 7;
    const copiedState = world.readBodyState(copied);
    check(
      'admission/copied pose',
      copiedState.pose.position.x === 10 && copiedState.pose.position.y === 6,
    );
    check(
      'admission/accepted boundary rates and normalized rotation',
      near(copiedState.linearVelocityMetersPerSecond, v(0.12, 0.16), 1e-7) &&
        near(copiedState.angularVelocityRadiansPerSecond, v(0, 0, -0.2), 1e-7) &&
        chord(copiedState.pose.rotation, q()) <= 1e-6,
    );
    world.removeBody(copied);
    const first = world.step();
    admissionSteps++;
    check('admission/first ordinal', first.stepIndex === 1);
    unchanged('sealed create body', 'Passive topology closed', () => world.createBody(dynamic));
    unchanged('sealed create joint', 'Passive topology closed', () => world.createJoint(desc));
    unchanged('sealed remove body', 'Passive topology closed', () => world.removeBody(body));
    unchanged('sealed remove joint', 'Passive topology closed', () => world.removeJoint(joint));
    const second = world.step();
    admissionSteps++;
    check('admission/second ordinal', second.stepIndex === 2);
    const retained = world.readJointState(joint);
    const retainedJson = JSON.stringify(retained);
    const survivor = {
      counts: other.counts(),
      body: other.readBodyState(foreign),
      joint: other.readJointState(foreignJoint),
    };
    release(world);
    const closedOps: readonly [string, () => unknown][] = [
      ['config', () => world.config()],
      ['counts', () => world.counts()],
      ['createBody', () => world.createBody(dynamic)],
      ['readBody', () => world.readBodyState(body)],
      ['createJoint', () => world.createJoint(desc)],
      ['readJoint', () => world.readJointState(joint)],
      ['removeBody', () => world.removeBody(body)],
      ['removeJoint', () => world.removeJoint(joint)],
      ['step', () => world.step()],
    ];
    for (const [name, op] of closedOps) deny('disposed ' + name, 'Passive world not ready', op);
    check('admission/retained after disposal', JSON.stringify(retained) === retainedJson);
    check(
      'admission/survivor unchanged',
      other.status() === 'ready' &&
        equal(survivor, {
          counts: other.counts(),
          body: other.readBodyState(foreign),
          joint: other.readJointState(foreignJoint),
        }),
    );
    check('admission/survivor first step', other.step().stepIndex === 1);
    admissionSteps++;
    release(other);

    // All dynamic bodies share the authored pose. No stepping of this deliberately
    // dense capacity-only topology: it is not a physical stability fixture.
    const capacity = own();
    const nodes: iPassiveBodyRef[] = [];
    const edges: iPassiveJointRef[] = [];
    const center = { position: v(), rotation: q() };
    const at = (index: number): iPassiveBodyRef => {
      const node = nodes[index];
      if (!node) throw Error('Missing capacity fixture node');
      return node;
    };
    const capSnapshot = () => ({
      status: capacity.status(),
      counts: capacity.counts(),
      bodies: nodes.map((ref) => capacity.readBodyState(ref)),
      joints: edges.map((ref) => capacity.readJointState(ref)),
    });
    for (let i = 0; i < 32; i++)
      nodes.push(capacity.createBody(bodyDescriptor('dynamic', center, 'prismatic')).body);
    check(
      'capacity/body and collider exact 32',
      equal(capacity.counts(), { bodies: 32, colliders: 32, joints: 0 }),
    );
    let before = capSnapshot();
    deny('33rd dynamic body', 'Passive capacity reached', () =>
      capacity.createBody(bodyDescriptor('dynamic', center, 'prismatic')),
    );
    check('capacity/body rejection unchanged', equal(capSnapshot(), before));
    deny('33rd fixed body', 'Passive capacity reached', () =>
      capacity.createBody(bodyDescriptor('fixed', center, 'prismatic')),
    );
    check('capacity/fixed rejection unchanged', equal(capSnapshot(), before));
    const edge = (a: number, b: number) =>
      jointDescriptor('prismatic', at(a), at(b), center, center, v());
    for (let i = 1; i < 32; i++) edges.push(capacity.createJoint(edge(0, i)));
    edges.push(capacity.createJoint(edge(1, 2)));
    check('capacity/joints exact 32', capacity.counts().joints === 32);
    before = capSnapshot();
    deny('33rd distinct joint', 'Passive capacity reached', () => capacity.createJoint(edge(1, 3)));
    check('capacity/joint rejection unchanged', equal(capSnapshot(), before));
    const removed = edges.pop();
    if (!removed) throw Error('Missing capacity fixture joint');
    capacity.removeJoint(removed);
    edges.push(capacity.createJoint(edge(1, 3)));
    check('capacity/recovered slot', capacity.counts().joints === 32);
    release(capacity);
  }

  // Separate single-joint controls, using the retained native initial-rate
  // fixture's analytical early-motion and limit-reach criteria, not settling.
  let controlWorlds = 0;
  let controlSteps = 0;
  const controlObservations: unknown[] = [];
  function limitControl(
    n: Substeps,
    kind: Kind,
    variant: 'normal' | 'reverse-axis' | 'swapped' | 'off-center',
    direction: -1 | 1,
  ): void {
    const label = 'control/' + kind + '/N' + n + '/' + variant + '/' + direction;
    const readOnly = variant === 'off-center';
    const swapped = variant === 'swapped';
    const axisSign = variant === 'reverse-axis' ? -1 : 1;
    const signedRate = direction * axisSign * (swapped ? -1 : 1) * 0.2;
    const world = engine.createPhysicsPassiveJointWorld('ph04-passive-joint-v1', { substeps: n });
    owned.add(world);
    controlWorlds++;
    try {
      const h = Math.SQRT1_2;
      const pa = { position: v(), rotation: q(0, 0, h, h) };
      const pb = { position: v(2), rotation: q(0, direction * h, 0, direction * h) };
      const da: iPassiveBodyDescriptor = readOnly
        ? {
            ...bodyDescriptor('dynamic', pa, kind),
            linearVelocityMetersPerSecond: v(0.02 * direction),
            angularVelocityRadiansPerSecond: v(0, 0, 0.1 * direction),
          }
        : bodyDescriptor('fixed', pa, kind);
      const db: iPassiveBodyDescriptor = readOnly
        ? {
            ...bodyDescriptor('dynamic', pb, kind),
            linearVelocityMetersPerSecond: v(-0.02 * direction),
            angularVelocityRadiansPerSecond: v(0, 0, 0.15 * direction),
          }
        : bodyDescriptor('dynamic', pb, kind, signedRate);
      const a = world.createBody(da).body;
      const b = world.createBody(db).body;
      const beforeA = world.readBodyState(a);
      const beforeB = world.readBodyState(b);
      const first = swapped ? b : a;
      const second = swapped ? a : b;
      const poseA = swapped ? pb : pa;
      const poseB = swapped ? pa : pb;
      const anchor = readOnly ? v(1, 0.5) : v(1);
      const common = readOnly
        ? q(0, 0, Math.sin(Math.PI / 8), Math.cos(Math.PI / 8))
        : axisSign === 1
          ? q()
          : q(0, 0, 1, 0);
      const negate = (r: iGeometryQuaternion) => q(-r.x, -r.y, -r.z, -r.w);
      const base = jointDescriptor(kind, first, second, poseA, poseB, anchor);
      const rotationA = multiply(conjugate(poseA.rotation), common);
      const rotationB = multiply(conjugate(poseB.rotation), common);
      const desc: iPassiveJointDescriptor = {
        ...base,
        bodyFromJointA: {
          ...base.bodyFromJointA,
          rotation: n === 2 ? negate(rotationA) : rotationA,
        },
        bodyFromJointB: {
          ...base.bodyFromJointB,
          rotation: n === 4 ? negate(rotationB) : rotationB,
        },
      };
      const joint = world.createJoint(desc);
      const counts = { bodies: 2, colliders: readOnly ? 2 : 1, joints: 1 };
      function sample(ordinal: number) {
        const observed = world.readJointState(joint);
        const sa = world.readBodyState(first);
        const sb = world.readBodyState(second);
        const fa = frame(sa.pose, desc.bodyFromJointA);
        const fb = frame(sb.pose, desc.bodyFromJointB);
        const ea = rotate(fa.rotation, v(1));
        const eb = rotate(fb.rotation, v(1));
        const delta = sub(fb.position, fa.position);
        const axial = dot(delta, ea);
        const transverse = norm(sub(delta, scale(ea, axial)));
        const axisChord = norm(sub(ea, eb));
        const relative = multiply(conjugate(fa.rotation), fb.rotation);
        const angular = dot(
          sub(sb.angularVelocityRadiansPerSecond, sa.angularVelocityRadiansPerSecond),
          ea,
        );
        const anchorRate = dot(sub(pointRate(sb, fb.position), pointRate(sa, fa.position)), ea);
        const oracleError = Math.max(
          norm(sub(observed.worldFromJointA.position, fa.position)),
          norm(sub(observed.worldFromJointB.position, fb.position)),
          chord(observed.worldFromJointA.rotation, fa.rotation),
          chord(observed.worldFromJointB.rotation, fb.rotation),
          chord(observed.relativeRotationAFromB, relative),
          Math.abs(observed.axialSeparationMeters - axial),
          Math.abs(observed.transverseSeparationMeters - transverse),
          Math.abs(observed.axisChordError - axisChord),
          Math.abs(observed.relativeAngularRateRadiansPerSecond - angular),
          Math.abs(observed.relativeAnchorRateMetersPerSecond - anchorRate),
        );
        const coordinate =
          kind === 'revolute' ? wrap(2 * Math.atan2(relative.x, relative.w)) : axial;
        check(
          label + '/oracle/' + ordinal,
          Number.isFinite(coordinate) &&
            oracleError <= 1e-5 &&
            equal(world.counts(), counts) &&
            observed.descriptor.bodyA === first &&
            observed.descriptor.bodyB === second &&
            observed.descriptor.contactsEnabled === false &&
            equal(observed.descriptor.limits, desc.limits),
        );
        return {
          coordinate,
          angular,
          anchorRate,
          gap: norm(delta),
          transverse,
          axisError: 2 * Math.asin(Math.min(1, axisChord / 2)),
          rotationError: angle(relative),
          oracleError,
        };
      }
      const initial = sample(0);
      const initialState = world.readJointState(joint);
      check(
        label + '/initial frames',
        near(initialState.worldFromJointA.position, anchor, 1e-5) &&
          near(initialState.worldFromJointB.position, anchor, 1e-5) &&
          chord(initialState.worldFromJointA.rotation, common) <= 1e-5 &&
          chord(initialState.worldFromJointB.rotation, common) <= 1e-5 &&
          Math.abs(initial.coordinate) <= 1e-5,
      );
      check(
        label + '/readback stable',
        equal(world.readJointState(joint), initialState) &&
          equal(world.readBodyState(a), beforeA) &&
          equal(world.readBodyState(b), beforeB),
      );
      if (readOnly) {
        const expected = (-direction * 0.315) / Math.SQRT2;
        const comOnly = (-direction * 0.04) / Math.SQRT2;
        check(
          label + '/off-center rate',
          Math.abs(initial.anchorRate - expected) <= 1e-6 &&
            Math.abs(initial.angular) <= 1e-6 &&
            Math.abs(initial.anchorRate - comOnly) > 0.1,
        );
        controlObservations.push({ label, steps: 0, initial, expected, comOnly });
        return;
      }
      check(
        label + '/initial signed rate',
        Math.abs((kind === 'revolute' ? initial.angular : initial.anchorRate) - direction * 0.2) <=
          1e-6,
      );
      const target = direction === 1 ? 0.3 : -0.2;
      const tolerance = kind === 'revolute' ? 0.02 : 0.01;
      let ordinal = 0,
        elapsed = 0,
        nearest = Infinity,
        at15 = 0;
      let peakError = 0,
        peakAxis = 0,
        peakRotation = 0,
        peakViolation = 0;
      let tailMin = Infinity,
        tailMax = -Infinity;
      let last = initial;
      for (let tick = 1; tick <= 120; tick++) {
        for (let i = 1; i <= n; i++) {
          const step = world.step();
          ordinal++;
          controlSteps++;
          elapsed += step.dtSeconds;
          check(
            label + '/interval/' + ordinal,
            step.stepIndex === ordinal &&
              Math.abs(step.dtSeconds - 1 / (60 * n)) <= 1e-8 &&
              equal(world.readBodyState(a), beforeA),
          );
          last = sample(ordinal);
          nearest = Math.min(nearest, Math.abs(last.coordinate - target));
          peakError = Math.max(peakError, kind === 'revolute' ? last.gap : last.transverse);
          peakAxis = Math.max(peakAxis, last.axisError);
          peakRotation = Math.max(peakRotation, last.rotationError);
          peakViolation = Math.max(peakViolation, last.coordinate - 0.3, -0.2 - last.coordinate, 0);
          if (tick === 15 && i === n) at15 = last.coordinate;
          if (tick > 90) {
            tailMin = Math.min(tailMin, last.coordinate);
            tailMax = Math.max(tailMax, last.coordinate);
          }
        }
      }
      check(label + '/elapsed', ordinal === 120 * n && Math.abs(elapsed - 2) <= ordinal * 1e-8);
      check(
        label + '/early motion',
        direction * at15 > 0.02 && Math.abs(direction * at15 - 0.05) <= 0.001,
      );
      check(label + '/limit reach', nearest <= tolerance && peakViolation <= tolerance);
      check(
        label + '/spatial envelope',
        peakError <= 0.01 && peakAxis <= 0.02 && (kind === 'revolute' || peakRotation <= 0.02),
      );
      // Tail extrema are diagnostic only. This undamped passive leaf makes
      // no settling guarantee and does not infer a full coordinate derivative.
      controlObservations.push({
        label,
        steps: ordinal,
        initial,
        last,
        target,
        at15,
        nearest,
        peakError,
        peakAxis,
        peakRotation,
        peakViolation,
        tailMin,
        tailMax,
        elapsed,
      });
    } finally {
      release(world);
    }
  }

  try {
    await engine.preparePhysicsRuntime();
    for (const n of [1, 2, 4] as const)
      for (const kind of ['revolute', 'prismatic'] as const)
        for (const supported of [true, false])
          for (const sign of [-1, 1] as const) fixture(n, kind, supported, sign);
    check('matrix denominator', worlds === 24 && steps === 1680);
    admission();
    check('admission denominator', admissionWorlds === 3 && admissionSteps === 3);
    for (const n of [1, 2, 4] as const)
      for (const kind of ['revolute', 'prismatic'] as const)
        for (const direction of [-1, 1] as const)
          for (const variant of ['normal', 'reverse-axis', 'swapped', 'off-center'] as const)
            limitControl(n, kind, variant, direction);
    check(
      'control denominator',
      controlWorlds === 48 && controlSteps === 10080 && controlObservations.length === 48,
    );
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  } finally {
    for (const world of owned) release(world);
  }
  return {
    checks,
    observations,
    steps,
    worlds,
    admissionWorlds,
    admissionSteps,
    denials,
    mutationDenials,
    controlWorlds,
    controlSteps,
    controlObservations,
    error,
    cleanupErrors,
    ownedRemaining: owned.size,
  };
}
