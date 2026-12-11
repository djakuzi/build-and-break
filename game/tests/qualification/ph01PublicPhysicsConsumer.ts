// Game-owned public-only PH01 consumer; no gameplay or native SDK imports.
import * as engine from '@engine';
import type {
  iPhysicsBodyRef,
  iPhysicsColliderRef,
  iPhysicsJointRef,
  iPhysicsWorld,
  iPhysicsSnapshot,
  tPhysicsProfile,
} from '@engine';
import { createGame } from '../../src/index';

export async function runPublicPhysics(): Promise<{
  readonly status: 'PASS';
  readonly checks: readonly string[];
  readonly survivor: number;
  readonly ownedRemaining: number;
}> {
  const cases: string[] = [];
  const owned = new Set<iPhysicsWorld>();
  const profile: tPhysicsProfile = 'ph01-x-axis-v1';
  function check(name: string, value: boolean): void {
    if (!value) throw Error(name);
    cases.push(name);
  }
  function rejects(name: string, fn: () => unknown, message: string): void {
    let rejected = false;
    try {
      fn();
    } catch (error) {
      rejected = error instanceof Error && error.message === message;
    }
    check(name, rejected);
  }
  function count(w: iPhysicsWorld, bodies: number, colliders: number, joints: number): boolean {
    const c = w.counts();
    return c.bodies === bodies && c.colliders === colliders && c.joints === joints;
  }
  function near(x: number, y: number): boolean {
    return Number.isFinite(x) && Math.abs(x - y) <= 0.0002;
  }
  function own(w: iPhysicsWorld): iPhysicsWorld {
    owned.add(w);
    return w;
  }
  check(
    'exact runtime exports',
    Object.keys(engine).sort().join(',') ===
      'createFixedStep,createPhysicsGeometryWorld,createPhysicsPassiveJointWorld,createPhysicsSimulationWorld,createPhysicsWorld,getNextTick,getPhysicsRuntimeStatus,preparePhysicsRuntime,restorePhysicsWorld',
  );
  check(
    'engine and game imports leave runtime uninitialized',
    typeof createGame === 'function' && engine.getPhysicsRuntimeStatus() === 'uninitialized',
  );
  rejects(
    'creation before prepare',
    () => engine.createPhysicsWorld(profile),
    'Physics runtime not ready',
  );
  rejects(
    'unsupported profile before prepare',
    () => engine.createPhysicsWorld('unknown' as tPhysicsProfile),
    'Unsupported physics profile',
  );
  const preparation = engine.preparePhysicsRuntime();
  check('pending state', engine.getPhysicsRuntimeStatus() === 'pending');
  check('concurrent promise identity', preparation === engine.preparePhysicsRuntime());
  await preparation;
  check('ready state', engine.getPhysicsRuntimeStatus() === 'ready');
  try {
    const a = own(engine.createPhysicsWorld(profile)),
      b = own(engine.createPhysicsWorld(profile));
    check('independent empty worlds', a !== b && count(a, 0, 0, 0) && count(b, 0, 0, 0));
    const free = a.createBody('dynamic', 0, 1),
      fixed = a.createBody('fixed', 100, 0),
      attached = a.createBody('dynamic', 102, 0);
    const cf = a.attachBall(free, 0.5),
      ca = a.attachBall(attached, 0.5);
    const joint = a.createFixedJoint(fixed, attached, 2, 0);
    const foreign = b.createBody('dynamic', 0, 2);
    const foreignCollider = b.attachBall(foreign, 0.5);
    check(
      'kind-only frozen tokens',
      [free, cf, joint].every((x) => Object.isFrozen(x) && Object.keys(x).join(',') === 'kind'),
    );
    check('native world counts', count(a, 3, 2, 1) && count(b, 1, 1, 0));
    rejects('foreign body', () => a.position(foreign), 'Invalid body reference');
    rejects(
      'foreign collider',
      () => a.removeCollider(foreignCollider),
      'Invalid collider reference',
    );
    rejects('forged body', () => a.position({ kind: 'body' }), 'Invalid body reference');
    rejects(
      'forged collider',
      () => a.removeCollider({ kind: 'collider' }),
      'Invalid collider reference',
    );
    rejects('forged joint', () => a.removeJoint({ kind: 'joint' }), 'Invalid joint reference');
    rejects(
      'wrong kind',
      () => a.removeJoint(cf as unknown as iPhysicsJointRef),
      'Invalid joint reference',
    );
    rejects(
      'unsupported profile',
      () => engine.createPhysicsWorld('unknown' as tPhysicsProfile),
      'Unsupported physics profile',
    );
    check(
      'invalid requests preserve state',
      count(a, 3, 2, 1) && count(b, 1, 1, 0) && a.status() === 'ready',
    );
    for (let i = 0; i < 60; i++) a.step();
    check('analytic first world', near(a.position(free), 1) && near(a.position(attached), 102));
    check('second unchanged', b.position(foreign) === 0);
    for (let i = 0; i < 60; i++) b.step();
    check('analytic second world', near(b.position(foreign), 2));
    const captured = a.capture();
    check(
      'opaque snapshot',
      Object.isFrozen(captured.snapshot) &&
        Object.keys(captured.snapshot).join(',') === 'kind' &&
        captured.byteLength > 0,
    );
    rejects(
      'forged snapshot',
      () => engine.restorePhysicsWorld(profile, { kind: 'physics-snapshot' }),
      'Invalid physics snapshot',
    );
    rejects(
      'wrong snapshot kind',
      () => engine.restorePhysicsWorld(profile, free as unknown as iPhysicsSnapshot),
      'Invalid physics snapshot',
    );
    rejects(
      'unsupported restore profile',
      () => engine.restorePhysicsWorld('unknown' as tPhysicsProfile, captured.snapshot),
      'Unsupported physics profile',
    );
    const restored = engine.restorePhysicsWorld(profile, captured.snapshot);
    const candidate = own(restored.world);
    function getRef<T, U>(links: readonly { readonly key: T; readonly ref: U }[], key: T): U {
      const match = links.find((x) => x.key === key);
      if (!match) throw Error('Missing association');
      return match.ref;
    }
    function keyOf<T, U>(links: readonly { readonly key: T; readonly ref: U }[], ref: U): T {
      const match = links.find((x) => x.ref === ref);
      if (!match) throw Error('Missing source association');
      return match.key;
    }
    const rf: iPhysicsBodyRef = getRef(restored.bodies, keyOf(captured.bodies, free));
    const ra: iPhysicsBodyRef = getRef(restored.bodies, keyOf(captured.bodies, attached));
    const rc: iPhysicsColliderRef = getRef(restored.colliders, keyOf(captured.colliders, ca));
    const rj: iPhysicsJointRef = getRef(restored.joints, keyOf(captured.joints, joint));
    check('restored fresh refs', rf !== free && ra !== attached && rc !== ca && rj !== joint);
    check('restored counts and pose', count(candidate, 3, 2, 1) && near(candidate.position(rf), 1));
    rejects('old body in candidate', () => candidate.position(free), 'Invalid body reference');
    rejects(
      'old collider in candidate',
      () => candidate.removeCollider(ca),
      'Invalid collider reference',
    );
    rejects(
      'old joint in candidate',
      () => candidate.removeJoint(joint),
      'Invalid joint reference',
    );
    rejects('candidate ref in source', () => a.position(rf), 'Invalid body reference');
    candidate.step();
    check(
      'candidate next step',
      near(candidate.position(rf), 1 + 1 / 60) && near(a.position(free), 1),
    );
    candidate.removeBody(ra);
    check('candidate cascade', count(candidate, 2, 1, 0) && count(a, 3, 2, 1));
    rejects('cascaded collider', () => candidate.removeCollider(rc), 'Invalid collider reference');
    rejects('cascaded joint', () => candidate.removeJoint(rj), 'Invalid joint reference');
    a.removeBody(attached);
    check('source cascade', count(a, 2, 1, 0));
    rejects('stale body', () => a.position(attached), 'Invalid body reference');
    const replacement = a.createBody('fixed', 102, 0);
    check('fresh replacement', replacement !== attached);
    rejects('stale ref after replacement', () => a.removeBody(attached), 'Invalid body reference');
    a.dispose();
    owned.delete(a);
    a.dispose();
    check('disposed status', a.status() === 'disposed');
    rejects('disposed step', () => a.step(), 'Physics world not ready');
    b.step();
    const survivor = b.position(foreign);
    check('survivor continues', near(survivor, 2 + 2 / 60));
    const again = engine.restorePhysicsWorld(profile, captured.snapshot);
    own(again.world);
    check('restore after source disposal', count(again.world, 3, 2, 1));
    for (const world of owned) {
      world.dispose();
      owned.delete(world);
    }
    check('all acquired worlds disposed', owned.size === 0);
    return { status: 'PASS', checks: cases, survivor, ownedRemaining: owned.size };
  } finally {
    for (const world of owned) world.dispose();
  }
}
