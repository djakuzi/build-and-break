// Bounded public PH02 cuboid overlap; no gameplay authority.
import { createPhysicsGeometryWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryColliderDescriptor,
  iGeometryColliderRef,
  iGeometryFilter,
  iGeometryPose,
  iGeometryVector,
  iPhysicsGeometryWorld,
} from '@engine';

const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w });
const I = q();
const R = q(0, 0, Math.SQRT1_2, Math.SQRT1_2);
const P = q(0.5, 0.5, 0.5, 0.5);
const U = v(0.5, 0.5, 0.5);
const E = v(1, 0.1, 0.1);
const policy = { membership: 2, filter: 1, includeSensors: true };
const pose = (position = v(), rotation = I) => ({ position, rotation });
function desc(
  half = U,
  localPose: iGeometryPose = pose(),
  extras: Partial<iGeometryColliderDescriptor> = {},
): iGeometryColliderDescriptor {
  return {
    shape: { kind: 'cuboid', halfExtentsMeters: half },
    localPose,
    densityKgPerM3: 0,
    membership: 1,
    filter: 2,
    sensor: false,
    ...extras,
  };
}
function check(value: boolean, message: string): void {
  if (!value) throw Error(message);
}
function first(refs: readonly iGeometryColliderRef[]): iGeometryColliderRef {
  const ref = refs[0];
  if (!ref) throw Error('missing fixture ref');
  return ref;
}
function hits(actual: readonly iGeometryColliderRef[], expected: readonly iGeometryColliderRef[]) {
  check(
    actual.length === expected.length && actual.every((r, i) => r === expected[i]),
    'hit identity/order',
  );
}
function rejects(operation: () => unknown): void {
  let rejected = false;
  try {
    operation();
  } catch {
    rejected = true;
  }
  check(rejected, 'expected rejection');
}
function counts(w: iPhysicsGeometryWorld, b: number, c: number) {
  const n = w.counts();
  check(n.bodies === b && n.colliders === c, 'counts changed');
}
export async function runOverlapCuboid() {
  await preparePhysicsRuntime();
  const owned = new Set<iPhysicsGeometryWorld>();
  const cases: { id: string; name: string; pass: boolean }[] = [];
  const failures: { id: string; message: string }[] = [];
  const observations: boolean[] = [];
  function own() {
    const w = createPhysicsGeometryWorld('ph02-geometry-v1');
    owned.add(w);
    return w;
  }
  function test(id: string, name: string, run: () => void) {
    let message: string | undefined;
    try {
      run();
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    } finally {
      for (const w of owned) {
        try {
          w.dispose();
          check(w.status() === 'disposed', 'disposal status');
          owned.delete(w);
        } catch {
          message = 'cleanup failed';
        }
      }
    }
    cases.push({ id, name, pass: message === undefined });
    if (message !== undefined) failures.push({ id, message });
  }
  function fixed(w: iPhysicsGeometryWorld, p = pose(), d = desc()) {
    return first(w.createBody('fixed', p, [d]).colliders);
  }
  function query(w: iPhysicsGeometryWorld, p = v(), half = U, rotation = I, f = policy) {
    return w.overlapCuboid(pose(p, rotation), half, f);
  }
  function pair(
    p: iGeometryVector,
    expected: boolean,
    half = U,
    rotation = I,
    obstacle = pose(),
    d = desc(),
  ) {
    const w = own();
    const a = fixed(w, obstacle, d);
    hits(query(w, p, half, rotation), expected ? [a] : []);
    counts(w, 1, 1);
  }
  test('C01', 'empty', () => hits(query(own()), []));
  test('C02', 'far', () => pair(v(3), false));
  test('C03', 'coincident', () => pair(v(), true));
  test('C04', 'face gap', () => pair(v(1.001), false));
  test('C05', 'face penetration', () => pair(v(0.999), true));
  test('C06', 'diagonal separation', () => pair(v(1.05, 1.05), false));
  test('C07', 'containment', () =>
    pair(v(0.4, 0.1, 0.2), true, v(0.1, 0.2, 0.3), I, pose(), desc(v(2, 2, 2))),
  );
  test('C08', 'rotated obstacle gap', () =>
    pair(v(3, 3), false, U, I, pose(v(2, 3), R), desc(v(1, 0.25, 0.25))),
  );
  test('C09', 'exact axis permutation', () => pair(v(1), false, E, P));
  test('C10', 'rounded rotation overlap', () => pair(v(0, 0.8), true, v(1, 0.25, 0.25), R));
  test('C11', 'quaternion sign', () => {
    const w = own(),
      e = v(1, 0.25, 0.25);
    const a = fixed(w, pose(v(2, 3)), desc(e));
    hits(query(w, v(2, 3.8), e, P), [a]);
    hits(query(w, v(2, 3.8), e, q(-0.5, -0.5, -0.5, -0.5)), [a]);
  });
  test('C12', 'edge-only SAT witness', () =>
    pair(v(-1.2, -0.7, 0.4), false, E, q(0.5, 0.5, 0, Math.SQRT1_2), pose(), desc(E)),
  );
  test('C13', 'parallel rotated beams', () => {
    const r = q(0, 0, Math.sin(Math.PI / 8), Math.cos(Math.PI / 8));
    pair(v(-0.3 / Math.SQRT2, 0.3 / Math.SQRT2), false, E, r, pose(v(), r), desc(E));
  });
  test('C14', 'translated negative positions', () =>
    pair(v(-2.8, -2, 3), false, U, I, pose(v(-4, -2, 3))),
  );
  test('C15', 'ball and capsule', () => {
    const w = own();
    const a = fixed(w, pose(), desc(U, pose(), { shape: { kind: 'ball', radiusMeters: 0.5 } }));
    const b = fixed(
      w,
      pose(v(4)),
      desc(U, pose(), { shape: { kind: 'capsule', radiusMeters: 0.25, halfHeightMeters: 0.75 } }),
    );
    hits(query(w, v(0.8)), [a]);
    hits(query(w, v(1.2)), []);
    hits(query(w, v(4, 1.2)), [b]);
    hits(query(w, v(4, 1.8)), []);
  });
  test('C16', 'unstepped dynamic unit cuboid', () => {
    const w = own();
    const b = w.createBody('dynamic', pose(), [desc(U, pose(), { densityKgPerM3: 2 })]);
    const before = w.readMassProperties(b.body);
    hits(query(w), [first(b.colliders)]);
    hits(query(w, v(3)), []);
    counts(w, 1, 1);
    check(JSON.stringify(before) === JSON.stringify(w.readMassProperties(b.body)), 'mass changed');
  });
  test('C17', 'exact contact observation and bracket', () => {
    const w = own(),
      a = fixed(w);
    for (const p of [v(1), v(1, 1), v(1, 1, 1)]) {
      const result = query(w, p);
      check(result.length <= 1 && result.every((r) => r === a), 'contact identity');
      observations.push(result.includes(a));
    }
    hits(query(w, v(1.001)), []);
    hits(query(w, v(0.999)), [a]);
  });
  test('C18', 'parent local composition', () => {
    const w = own();
    const a = fixed(w, pose(v(2, 3), R), desc(v(1, 0.25, 0.25), pose(v(1))));
    const p = w.readColliderPose(a).position;
    check(Math.hypot(p.x - 2, p.y - 4, p.z) < 0.0004, 'composed position');
    hits(query(w, v(2, 4.8)), [a]);
    hits(query(w, v(3, 4)), []);
  });
  test('C19', 'zero step rotate then move', () => {
    const w = own(),
      a = fixed(w, pose(), desc(E));
    hits(query(w, v(0.9)), [a]);
    hits(query(w, v(0, 0.9)), []);
    w.setColliderLocalPose(a, pose(v(), R));
    hits(query(w, v(0.9)), []);
    hits(query(w, v(0, 0.9)), [a]);
    w.setColliderLocalPose(a, pose(v(4), R));
    hits(query(w, v(0, 0.9)), []);
    hits(query(w, v(4, 0.9)), [a]);
  });
  test('C20', 'removed and replacement identity', () => {
    const w = own(),
      b = w.createBody('fixed', pose(), [desc()]);
    const a = first(b.colliders);
    w.removeCollider(a);
    hits(query(w), []);
    const fresh = w.attachCollider(b.body, desc(U, pose(v(4))));
    check(fresh !== a, 'reused ref');
    hits(query(w, v(4)), [fresh]);
    rejects(() => w.readColliderPose(a));
  });
  test('C21', 'body removal cascade', () => {
    const w = own(),
      b = w.createBody('fixed', pose(), [desc(), desc()]);
    const a = fixed(w);
    hits(query(w), [...b.colliders, a]);
    w.removeBody(b.body);
    hits(query(w), [a]);
    for (const r of b.colliders) rejects(() => w.readColliderPose(r));
  });
  test('C22', 'independent worlds', () => {
    const w = own(),
      other = own(),
      a = fixed(w),
      b = fixed(other);
    check(a !== b, 'shared ref');
    hits(query(w), [a]);
    hits(query(other), [b]);
    w.dispose();
    hits(query(other), [b]);
  });
  test('C23', 'ordered bilateral filter and sensor', () => {
    const w = own(),
      a = fixed(w),
      b = fixed(w, pose(), desc(U, pose(), { sensor: true }));
    const c = fixed(w, pose(), desc(U, pose(), { membership: 4, filter: 8 }));
    hits(query(w), [a, b]);
    hits(query(w, v(), U, I, { ...policy, includeSensors: false }), [a]);
    hits(query(w, v(), U, I, { membership: 8, filter: 4, includeSensors: true }), [c]);
  });
  test('C24', 'zero and one-way masks', () => {
    const w = own();
    fixed(w);
    for (const [membership, filter] of [
      [0, 1],
      [2, 0],
      [4, 1],
      [2, 4],
    ] as const)
      hits(query(w, v(), U, I, { membership, filter, includeSensors: true }), []);
  });
  test('C25', 'fresh frozen arrays and tokens', () => {
    const w = own(),
      a = fixed(w),
      x = query(w),
      y = query(w);
    hits(x, [a]);
    hits(y, [a]);
    check(x !== y && Object.isFrozen(x) && Object.isFrozen(y) && Object.isFrozen(a), 'freeze');
    const empty = query(w, v(3));
    check(Object.isFrozen(empty) && empty !== query(w, v(3)), 'empty freeze');
  });
  test('C26', 'historical result unchanged', () => {
    const w = own(),
      a = fixed(w),
      b = fixed(w),
      old = query(w);
    w.removeCollider(a);
    hits(query(w), [b]);
    hits(old, [a, b]);
  });
  test('C27', 'input values not retained or changed', () => {
    const w = own(),
      a = fixed(w),
      p = pose(v(), q()),
      half = v(0.5, 0.5, 0.5),
      f = { ...policy };
    const before = JSON.stringify([p, half, f]);
    const result = w.overlapCuboid(p, half, f);
    hits(result, [a]);
    check(before === JSON.stringify([p, half, f]), 'mutated input');
    p.position.x = 3;
    half.x = 0.1;
    f.membership = 0;
    hits(w.overlapCuboid(p, half, f), []);
    hits(result, [a]);
  });
  test('C28', 'counts and pose unchanged', () => {
    const w = own(),
      a = fixed(w),
      before = JSON.stringify(w.readColliderPose(a));
    for (let i = 0; i < 32; i++) {
      hits(query(w), [a]);
      counts(w, 1, 1);
    }
    check(JSON.stringify(w.readColliderPose(a)) === before, 'pose changed');
  });
  test('C29', 'center and extent endpoints', () => {
    for (const [x, e] of [
      [100, 0.01],
      [-100, 10],
    ] as const) {
      const w = own(),
        half = v(e, e, e),
        a = fixed(w, pose(v(x)), desc(half));
      hits(query(w, v(x), half), [a]);
      hits(query(w, v(), half), []);
    }
  });
  test('C30', 'near unit quaternion normalized', () => pair(v(), true, U, q(0, 0, 0, 1.0000005)));
  test('C31', '64 collider order', () => {
    const w = own(),
      refs: iGeometryColliderRef[] = [];
    const b = w.createBody(
      'fixed',
      pose(),
      Array.from({ length: 8 }, () => desc()),
    );
    refs.push(...b.colliders);
    for (let i = 1; i < 8; i++)
      refs.push(
        ...w.createBody(
          'fixed',
          pose(),
          Array.from({ length: 8 }, () => desc()),
        ).colliders,
      );
    counts(w, 8, 64);
    hits(query(w), refs);
    const a = first(refs);
    w.setColliderLocalPose(a, pose(v(4)));
    hits(query(w), refs.slice(1));
    w.setColliderLocalPose(a, pose());
    hits(query(w), refs);
    w.removeCollider(a);
    const fresh = w.attachCollider(b.body, desc());
    check(a !== fresh, 'reused ref');
    hits(query(w), [...refs.slice(1), fresh]);
    counts(w, 8, 64);
  });
  test('C32', 'repeat ordered results', () => {
    const w = own(),
      a = fixed(w),
      b = fixed(w);
    for (let i = 0; i < 8; i++) {
      hits(query(w, v(), v(0.5, 0.5, 0.5), q(), { ...policy }), [a, b]);
      hits(query(w, v(3)), []);
    }
  });
  function badInputs(run: (w: iPhysicsGeometryWorld, accept: (op: () => unknown) => void) => void) {
    const w = own(),
      a = fixed(w);
    run(w, (op) => {
      rejects(op);
      check(w.status() === 'ready', 'invalid input faulted world');
      counts(w, 1, 1);
      hits(query(w), [a]);
    });
  }
  const invalidNumbers: unknown[] = [NaN, Infinity, '0', true, null, undefined];
  test('C33', 'invalid position', () =>
    badInputs((w, reject) => {
      for (const x of [...invalidNumbers, 100.001, -100.001])
        reject(() => w.overlapCuboid(pose({ x: x as number, y: 0, z: 0 }), U, policy));
    }),
  );
  test('C34', 'invalid extents', () =>
    badInputs((w, reject) => {
      for (const x of [...invalidNumbers, 0, -1, 0.009, 10.001])
        reject(() => w.overlapCuboid(pose(), { x: x as number, y: 0.5, z: 0.5 }, policy));
    }),
  );
  test('C35', 'invalid quaternion', () =>
    badInputs((w, reject) => {
      for (const x of [...invalidNumbers, 0, 1.01])
        reject(() => w.overlapCuboid(pose(v(), { x: 0, y: 0, z: 0, w: x as number }), U, policy));
    }),
  );
  test('C36', 'invalid masks', () =>
    badInputs((w, reject) => {
      for (const x of [...invalidNumbers, -1, 65536, 1.5]) {
        reject(() => w.overlapCuboid(pose(), U, { ...policy, membership: x as number }));
        reject(() => w.overlapCuboid(pose(), U, { ...policy, filter: x as number }));
      }
    }),
  );
  test('C37', 'invalid sensor flag', () =>
    badInputs((w, reject) => {
      for (const x of [0, 1, 'true', null, undefined])
        reject(() =>
          w.overlapCuboid(pose(), U, { ...policy, includeSensors: x as unknown as boolean }),
        );
    }),
  );
  test('C38', 'malformed objects', () =>
    badInputs((w, reject) => {
      for (const x of [
        null,
        undefined,
        {},
        { position: v() },
        { rotation: I },
        { position: null, rotation: I },
        { position: v(), rotation: null },
      ])
        reject(() => w.overlapCuboid(x as unknown as iGeometryPose, U, policy));
      for (const x of [null, undefined, {}, { x: 0.5 }])
        reject(() => w.overlapCuboid(pose(), x as unknown as iGeometryVector, policy));
      for (const x of [null, undefined, {}, { membership: 2 }])
        reject(() => w.overlapCuboid(pose(), U, x as unknown as iGeometryFilter));
    }),
  );
  test('C39', 'all input rejection recovery checks', () => {
    check(
      cases.filter((c) => c.id >= 'C33' && c.id <= 'C38').length === 6 &&
        cases.filter((c) => c.id >= 'C33' && c.id <= 'C38').every((c) => c.pass),
      'input recovery',
    );
  });
  test('C40', 'disposed rejection', () => {
    const w = own(),
      survivor = own(),
      a = fixed(survivor);
    w.dispose();
    w.dispose();
    check(w.status() === 'disposed', 'disposed');
    rejects(() => query(w));
    rejects(() => w.overlapCuboid(null as unknown as iGeometryPose, U, policy));
    hits(query(survivor), [a]);
  });
  return {
    status: failures.length === 0 && owned.size === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
    observations,
    ownedRemaining: owned.size,
  };
}
