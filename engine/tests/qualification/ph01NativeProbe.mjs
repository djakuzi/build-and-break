// PH01.1 direct SDK experiment only. Never imported by production.
function verify(condition, message) {
  if (!condition) throw Error(message);
}

function near(value, expected, label) {
  verify(Number.isFinite(value) && Math.abs(value - expected) <= 0.0002, label);
}

function capabilities(sdk) {
  const has = (owner, name) => typeof owner?.[name] === 'function';
  const inspect = (owner, names) =>
    Object.fromEntries(names.map((name) => [name, has(owner, name)]));
  return {
    bodyKinds: inspect(sdk.RigidBodyDesc, [
      'fixed',
      'dynamic',
      'kinematicPositionBased',
      'kinematicVelocityBased',
    ]),
    colliderShapes: inspect(sdk.ColliderDesc, [
      'cuboid',
      'ball',
      'capsule',
      'cylinder',
      'convexHull',
    ]),
    colliderMass: inspect(sdk.ColliderDesc?.prototype, ['setDensity', 'setMass', 'setSensor']),
    world: inspect(sdk.World?.prototype, [
      'step',
      'free',
      'removeRigidBody',
      'removeCollider',
      'createImpulseJoint',
      'castRay',
      'intersectionsWithShape',
      'takeSnapshot',
    ]),
    restore: has(sdk.World, 'restoreSnapshot'),
    joint: inspect(sdk.JointData, ['fixed', 'revolute', 'prismatic']),
    eventQueue: typeof sdk.EventQueue === 'function',
  };
}

export async function runNativeProbe(imported) {
  const sdk = imported.default ?? imported;
  const checks = [];
  const owned = new Set();
  const result = {
    status: 'FAIL',
    checks,
    capabilities: capabilities(sdk),
    runtimeVersion: null,
    initialization: null,
    cleanup: null,
  };
  function check(name, actual, expected) {
    const pass = JSON.stringify(actual) === JSON.stringify(expected);
    checks.push({ name, actual, expected, pass });
    verify(pass, name);
  }
  function position(body, expected, name) {
    const value = body.translation();
    near(value.x, expected, name + ' x');
    near(value.y, 0, name + ' y');
    near(value.z, 0, name + ' z');
    checks.push({ name, actual: { x: value.x, y: value.y, z: value.z }, expected, pass: true });
  }
  function acquire(world) {
    owned.add(world);
    return world;
  }
  function release(world) {
    verify(owned.has(world), 'world not owned');
    world.free();
    owned.delete(world);
  }
  function createWorld(velocity) {
    const world = acquire(new sdk.World({ x: 0, y: 0, z: 0 }));
    world.timestep = 1 / 60;
    const desc = sdk.RigidBodyDesc.dynamic()
      .setLinvel(velocity, 0, 0)
      .setLinearDamping(0)
      .setAngularDamping(0)
      .setCanSleep(false);
    const body = world.createRigidBody(desc);
    world.createCollider(sdk.ColliderDesc.ball(0.5).setDensity(1), body);
    return { world, body };
  }
  try {
    verify(typeof sdk.init === 'function', 'public async init absent');
    check('Symbol.dispose available', typeof Symbol.dispose, 'symbol');
    const init = await Promise.allSettled([sdk.init(), sdk.init()]);
    result.initialization = init.map((entry) =>
      entry.status === 'fulfilled'
        ? { status: entry.status }
        : { status: entry.status, reason: String(entry.reason) },
    );
    check(
      'concurrent init both fulfilled',
      init.map((x) => x.status),
      ['fulfilled', 'fulfilled'],
    );
    result.runtimeVersion = typeof sdk.version === 'function' ? sdk.version() : null;
    const a = createWorld(1);
    const b = createWorld(2);
    check('first native counts', [a.world.bodies.len(), a.world.colliders.len()], [1, 1]);
    check('second native counts', [b.world.bodies.len(), b.world.colliders.len()], [1, 1]);
    position(a.body, 0, 'first initial pose');
    position(b.body, 0, 'second initial pose');
    for (let i = 0; i < 60; i++) a.world.step();
    position(a.body, 1, 'first advanced 60 steps');
    position(b.body, 0, 'second remained unchanged');
    for (let i = 0; i < 60; i++) b.world.step();
    position(b.body, 2, 'second advanced 60 steps');

    const oldHandle = a.body.handle;
    a.world.removeRigidBody(a.body);
    check('native remove cascade', [a.world.bodies.len(), a.world.colliders.len()], [0, 0]);
    const replacement = a.world.createRigidBody(sdk.RigidBodyDesc.fixed());
    result.nativeHandleObservation = {
      removed: String(oldHandle),
      replacement: String(replacement.handle),
      equal: Object.is(oldHandle, replacement.handle),
    };
    a.world.removeRigidBody(replacement);
    release(a.world);
    b.world.step();
    position(b.body, 2 + 2 / 60, 'survivor after first free');

    const bytes = b.world.takeSnapshot();
    verify(bytes instanceof Uint8Array && bytes.byteLength > 0, 'native snapshot not bytes');
    result.snapshotBytes = bytes.byteLength;
    const restored = acquire(sdk.World.restoreSnapshot(bytes));
    check('restored native counts', [restored.bodies.len(), restored.colliders.len()], [1, 1]);
    const restoredBody = restored.getRigidBody(b.body.handle);
    verify(restoredBody, 'snapshot body association absent');
    position(restoredBody, 2 + 2 / 60, 'restored pose');
    restored.step();
    position(restoredBody, 2 + 4 / 60, 'restored one-step continuation');
    position(b.body, 2 + 2 / 60, 'original unchanged by restore step');
    release(restored);
    release(b.world);
    check('owned worlds after explicit free', owned.size, 0);
    result.status = 'PASS';
  } catch (error) {
    result.error = String(error);
  } finally {
    const errors = [];
    for (const world of owned) {
      try {
        release(world);
      } catch (error) {
        errors.push(String(error));
      }
    }
    result.cleanup = { ownedRemaining: owned.size, errors };
    if (owned.size || errors.length) result.status = 'FAIL';
  }
  return result;
}
