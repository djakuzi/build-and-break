// Game-owned public-only PH02 qualification, no vendor or private imports.
import * as engine from '@engine';
import type {
  iGeometryColliderDescriptor,
  iGeometryColliderRef,
  iGeometryFilter,
  iGeometryPose,
  iGeometryVector,
  iPhysicsGeometryWorld,
} from '@engine';

const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const identity = { x: 0, y: 0, z: 0, w: 1 };
const pose = (x = 0, y = 0, z = 0): iGeometryPose => ({ position: v(x, y, z), rotation: identity });
const all: iGeometryFilter = { membership: 65535, filter: 65535, includeSensors: true };
function cube(x = 0, density = 2): iGeometryColliderDescriptor {
  return {
    shape: { kind: 'cuboid', halfExtentsMeters: v(0.5, 0.5, 0.5) },
    localPose: pose(x),
    densityKgPerM3: density,
    sensor: false,
    membership: 1,
    filter: 2,
  };
}
const near = (a: number, b: number, tol = 0.0002) => Number.isFinite(a) && Math.abs(a - b) <= tol;
const vector = (a: iGeometryVector, b: iGeometryVector) =>
  near(a.x, b.x) && near(a.y, b.y) && near(a.z, b.z);
function tensor(a: readonly number[], b: readonly number[]): boolean {
  return (
    a.length === 9 &&
    b.length === 9 &&
    Math.hypot(...a.map((x, i) => x - (b[i] ?? NaN))) <= 0.00001 + 0.001 * Math.hypot(...b)
  );
}
export async function runPublicGeometry(): Promise<{
  readonly status: 'PASS';
  readonly checks: readonly string[];
  readonly ownedRemaining: number;
}> {
  const checks: string[] = [];
  const owned = new Set<iPhysicsGeometryWorld>();
  function check(name: string, value: boolean): void {
    if (!value) throw Error(name);
    checks.push(name);
  }
  function rejects(name: string, op: () => unknown): void {
    let rejected = false;
    try {
      op();
    } catch {
      rejected = true;
    }
    check(name, rejected);
  }
  function own(): iPhysicsGeometryWorld {
    const w = engine.createPhysicsGeometryWorld('ph02-geometry-v1');
    owned.add(w);
    return w;
  }
  function counts(w: iPhysicsGeometryWorld, b: number, c: number): boolean {
    const n = w.counts();
    return n.bodies === b && n.colliders === c;
  }
  function first(refs: readonly iGeometryColliderRef[]): iGeometryColliderRef {
    const ref = refs[0];
    if (!ref) throw Error('Missing fixture collider');
    return ref;
  }
  check('uninitialized import', engine.getPhysicsRuntimeStatus() === 'uninitialized');
  rejects('before readiness', () => own());
  rejects('wrong profile', () =>
    engine.createPhysicsGeometryWorld('ph01-x-axis-v1' as 'ph02-geometry-v1'),
  );
  const ready = engine.preparePhysicsRuntime();
  check('shared preparation', ready === engine.preparePhysicsRuntime());
  await ready;
  try {
    const w = own(),
      independent = own();
    check(
      'isolated empty worlds',
      w !== independent && counts(w, 0, 0) && counts(independent, 0, 0),
    );
    check('no simulation or snapshot surface', !('step' in w) && !('capture' in w));
    const a = w.createBody('fixed', pose(), [cube(-2)]);
    const ar = first(a.colliders);
    const foreign = independent.createBody('fixed', pose(), [cube()]);
    check('opaque token', Object.isFrozen(ar) && Object.keys(ar).join(',') === 'kind');
    const ray = (x: number, f = all, max = 10) => w.raycast(v(x, 0, -5), v(0, 0, 1), max, f);
    const overlap = (x: number, f = all) => w.overlapBall(v(x), 0.2, f);
    check(
      'initial ray distance',
      ray(-2)?.collider === ar && near(ray(-2)?.distanceMeters ?? NaN, 4.5),
    );
    check('short ray misses', ray(-2, all, 4) === null);
    check('initial overlap', overlap(-2).length === 1 && overlap(-2)[0] === ar);
    check('solid inside ray', w.raycast(v(-2), v(1), 5, all)?.distanceMeters === 0);
    const match = { membership: 2, filter: 1, includeSensors: true };
    check('bilateral mask match', ray(-2, match)?.collider === ar);
    check('forward only rejected', ray(-2, { ...match, filter: 4 }) === null);
    check('reverse only rejected', overlap(-2, { ...match, membership: 4 }).length === 0);
    const sensor = w.attachCollider(a.body, { ...cube(2, 0), sensor: true });
    check('sensor included', ray(2)?.collider === sensor);
    check('sensor excluded', ray(2, { ...all, includeSensors: false }) === null);
    check('sensor overlap excluded', overlap(2, { ...all, includeSensors: false }).length === 0);
    const tie = w.attachCollider(a.body, cube(-2));
    check('exact tie insertion order', ray(-2)?.collider === ar && overlap(-2)[1] === tie);
    w.removeCollider(tie);
    const nearer = w.attachCollider(a.body, { ...cube(-2), localPose: pose(-2, 0, -2) });
    check('nearest hit', ray(-2)?.collider === nearer && near(ray(-2)?.distanceMeters ?? NaN, 2.5));
    w.removeCollider(nearer);
    w.setColliderLocalPose(ar, pose(-4));
    check('old position misses after move', ray(-2) === null && overlap(-2).length === 0);
    check('new position hits after move', ray(-4)?.collider === ar && overlap(-4)[0] === ar);
    w.removeCollider(ar);
    check('removed collider absent', ray(-4) === null && overlap(-4).length === 0);
    const fresh = w.attachCollider(a.body, cube(-4));
    check('replacement fresh token', fresh !== ar && ray(-4)?.collider === fresh);
    rejects('stale collider', () => w.readColliderPose(ar));
    rejects('foreign body', () => w.readBodyPose(foreign.body));
    rejects('foreign collider', () => w.removeCollider(first(foreign.colliders)));
    rejects('forged body', () => w.readBodyPose({ kind: 'geometry-body' }));
    rejects('forged collider', () => w.removeCollider({ kind: 'geometry-collider' }));
    const q = { x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 };
    const framed = w.createBody('fixed', { position: v(3, 2, -1), rotation: q }, [
      { ...cube(1), shape: { kind: 'cuboid', halfExtentsMeters: v(0.5, 1, 1.5) } },
    ]);
    const fr = first(framed.colliders);
    check('rotated body frame', vector(w.readColliderPose(fr).position, v(3, 3, -1)));
    check('rotated cuboid query', w.overlapBall(v(2.5, 3.25, -1.75), 0.05, all).includes(fr));
    const neg = w.createBody(
      'fixed',
      { position: v(13, 2, -1), rotation: { x: 0, y: 0, z: -q.z, w: -q.w } },
      [cube(1)],
    );
    check(
      'negative quaternion equivalence',
      vector(w.readColliderPose(first(neg.colliders)).position, v(13, 3, -1)),
    );
    const ball = w.attachCollider(a.body, {
      ...cube(10),
      shape: { kind: 'ball', radiusMeters: 0.5 },
    });
    const capsule = w.attachCollider(a.body, {
      ...cube(15),
      shape: { kind: 'capsule', radiusMeters: 0.25, halfHeightMeters: 0.75 },
    });
    check('ball query', ray(10)?.collider === ball && near(ray(10)?.distanceMeters ?? NaN, 4.5));
    check(
      'capsule query',
      ray(15)?.collider === capsule && near(ray(15)?.distanceMeters ?? NaN, 4.75),
    );
    const angle = Math.PI / 8;
    const mass = w.createBody(
      'dynamic',
      { position: v(30), rotation: { x: 0, y: 0, z: Math.sin(angle), w: Math.cos(angle) } },
      [cube(-1), cube(1)],
    );
    const m = w.readMassProperties(mass.body);
    check('native mass', near(m.massKg, 4, 0.00041));
    check('symmetric COM', vector(m.localComMeters, v()) && vector(m.worldComMeters, v(30)));
    check('local central tensor', tensor(m.localTensor, [2 / 3, 0, 0, 0, 14 / 3, 0, 0, 0, 14 / 3]));
    check(
      'world central tensor',
      tensor(m.worldTensor, [8 / 3, -2, 0, -2, 8 / 3, 0, 0, 0, 14 / 3]),
    );
    const shifted = w.createBody('dynamic', pose(40), [
      cube(0),
      cube(2),
      { ...cube(5, 0), sensor: true },
    ]);
    const sm = w.readMassProperties(shifted.body);
    check(
      'shifted COM and massless sensor',
      near(sm.massKg, 4, 0.00041) &&
        vector(sm.localComMeters, v(1)) &&
        vector(sm.worldComMeters, v(41)) &&
        tensor(sm.localTensor, m.localTensor),
    );
    rejects('fixed mass rejected', () => w.readMassProperties(a.body));
    rejects('dynamic attach rejected', () => w.attachCollider(mass.body, cube()));
    rejects('dynamic removal rejected', () => w.removeCollider(first(mass.colliders)));
    rejects('dynamic move rejected', () => w.setColliderLocalPose(first(mass.colliders), pose()));
    const before = w.counts();
    rejects('NaN coordinate', () => w.createBody('fixed', pose(NaN), []));
    rejects('infinite density', () => w.attachCollider(a.body, cube(0, Infinity)));
    rejects('zero quaternion', () =>
      w.createBody('fixed', { position: v(), rotation: { x: 0, y: 0, z: 0, w: 0 } }, []),
    );
    rejects('numeric string quaternion rejected', () =>
      w.createBody(
        'fixed',
        { position: v(), rotation: { x: 0, y: 0, z: 0, w: '1' as unknown as number } },
        [],
      ),
    );
    rejects('boolean quaternion rejected', () =>
      w.createBody(
        'fixed',
        { position: v(), rotation: { x: false as unknown as number, y: 0, z: 0, w: 1 } },
        [],
      ),
    );
    rejects('null quaternion component rejected', () =>
      w.createBody(
        'fixed',
        { position: v(), rotation: { x: null as unknown as number, y: 0, z: 0, w: 1 } },
        [],
      ),
    );
    rejects('nonunit ray', () => w.raycast(v(), v(2), 10, all));
    rejects('negative ray distance', () => ray(0, all, -1));
    rejects('oversize ray distance', () => ray(0, all, 201));
    rejects('invalid mask', () => ray(0, { ...all, membership: 65536 }));
    rejects('fractional mask', () => ray(0, { ...all, filter: 1.5 }));
    rejects('zero radius', () => w.overlapBall(v(), 0, all));
    rejects('sensor density', () => w.attachCollider(a.body, { ...cube(), sensor: true }));
    rejects('unsupported dynamic shape', () =>
      w.createBody('dynamic', pose(), [{ ...cube(), shape: { kind: 'ball', radiusMeters: 0.5 } }]),
    );
    rejects('zero dynamic mass', () => w.createBody('dynamic', pose(), [cube(0, 0)]));
    rejects('subminimum dynamic density', () => w.createBody('dynamic', pose(), [cube(0, 0.001)]));
    rejects('underflow dynamic density', () =>
      w.createBody('dynamic', pose(), [cube(0, Number.MIN_VALUE)]),
    );
    rejects('composed position overflow', () => w.createBody('fixed', pose(100), [cube(1)]));
    check(
      'invalid calls preserve counts and readiness',
      w.status() === 'ready' && counts(w, before.bodies, before.colliders),
    );
    for (const density of [0.01, 100]) {
      const bound = w.createBody('dynamic', pose(50), [cube(0, density)]);
      const observed = w.readMassProperties(bound.body);
      check(
        'dynamic density boundary ' + density,
        near(observed.massKg, density, 0.00001 + 0.0001 * density) &&
          tensor(observed.localTensor, [density / 6, 0, 0, 0, density / 6, 0, 0, 0, density / 6]),
      );
      w.removeBody(bound.body);
    }
    const mutable = { position: v(60), rotation: { ...identity } };
    const aliasBody = w.createBody('fixed', mutable, []);
    mutable.position.x = 70;
    check('input copied', vector(w.readBodyPose(aliasBody.body).position, v(60)));
    const output = w.readBodyPose(aliasBody.body);
    (output.position as { x: number }).x = 90;
    check('output independent', vector(w.readBodyPose(aliasBody.body).position, v(60)));
    const cap = own();
    const eight = Array.from({ length: 8 }, (_, i) => cube(i));
    for (let i = 0; i < 8; i++) cap.createBody('fixed', pose(), eight);
    check('collider capacity exact', counts(cap, 8, 64));
    rejects('collider capacity overflow', () => cap.createBody('fixed', pose(), [cube()]));
    for (let i = 8; i < 32; i++) cap.createBody('fixed', pose(), []);
    check('body capacity exact', counts(cap, 32, 64));
    rejects('body capacity overflow', () => cap.createBody('fixed', pose(), []));
    rejects('per-body capacity overflow', () =>
      independent.createBody('fixed', pose(), [...eight, cube()]),
    );
    w.removeBody(a.body);
    rejects('cascade stale body', () => w.readBodyPose(a.body));
    rejects('cascade stale collider', () => w.readColliderPose(fresh));
    w.dispose();
    w.dispose();
    check('disposed state', w.status() === 'disposed');
    rejects('disposed query', () => w.overlapBall(v(), 1, all));
    check('independent survivor', counts(independent, 1, 1));
  } finally {
    for (const world of owned) {
      world.dispose();
      owned.delete(world);
    }
  }
  check('all owned disposed', owned.size === 0);
  return { status: 'PASS', checks, ownedRemaining: owned.size };
}
