import RAPIER from '@dimforge/rapier3d-compat';
// Tokens own private compatible bytes for their lifetime; no arbitrary binary input.
const snapshots = new WeakMap();
const maxSnapshotBytes = 8 * 1024 * 1024;
const maxSnapshotEntries = 4096;
let readiness = 'uninitialized';
let preparation;
export function getRuntimeStatus() {
    return readiness;
}
export function prepareRuntime() {
    if (preparation)
        return preparation;
    readiness = 'pending';
    preparation = Promise.resolve()
        .then(() => RAPIER.init())
        .then(() => {
        readiness = 'ready';
    }, () => {
        // Terminal in this execution context. No implicit retry.
        readiness = 'failed';
        throw Error('Physics runtime initialization failed');
    });
    return preparation;
}
export function createOwnedWorld() {
    if (readiness !== 'ready')
        throw Error('Physics runtime not ready');
    return adoptWorld(new RAPIER.World({ x: 0, y: 0, z: 0 })).world;
}
export function restoreOwnedWorld(snapshot) {
    if (readiness !== 'ready')
        throw Error('Physics runtime not ready');
    const payload = snapshots.get(snapshot);
    if (!payload)
        throw Error('Invalid physics snapshot');
    if (payload.bytes.byteLength === 0 ||
        payload.bytes.byteLength > maxSnapshotBytes ||
        payload.bodies.length + payload.colliders.length + payload.joints.length > maxSnapshotEntries)
        throw Error('Invalid physics snapshot');
    let world;
    try {
        world = RAPIER.World.restoreSnapshot(payload.bytes.slice());
    }
    catch {
        throw Error('Physics snapshot native restore failed');
    }
    return adoptWorld(world, payload);
}
function adoptWorld(world, payload) {
    try {
        if (!payload) {
            world.timestep = 1 / 60;
        }
        const dt = world.timestep;
        if (!Number.isFinite(dt) ||
            dt < 1 / 60 - 0.00000001 ||
            dt > 1 / 60 + 0.00000001 ||
            world.gravity.x !== 0 ||
            world.gravity.y !== 0 ||
            world.gravity.z !== 0)
            throw Error('Native world config mismatch');
        let state = 'ready';
        const bodies = new Map();
        const colliders = new Map();
        const joints = new Map();
        const reverseJoints = new Map();
        const reverseBodies = new Map();
        const reverseColliders = new Map();
        function live() {
            if (state !== 'ready')
                throw Error('Physics world not ready');
        }
        function bodyEntry(ref) {
            live();
            const entry = bodies.get(ref);
            if (!entry)
                throw Error('Invalid body reference');
            return entry;
        }
        function colliderEntry(ref) {
            live();
            const entry = colliders.get(ref);
            if (!entry)
                throw Error('Invalid collider reference');
            return entry;
        }
        function checked(operation) {
            try {
                return operation();
            }
            catch {
                state = 'faulted';
                throw Error('Physics world integrity fault');
            }
        }
        function verifyCounts() {
            if (world.bodies.len() !== bodies.size ||
                world.colliders.len() !== colliders.size ||
                reverseBodies.size !== bodies.size ||
                reverseColliders.size !== colliders.size ||
                world.impulseJoints.len() !== joints.size ||
                reverseJoints.size !== joints.size ||
                world.multibodyJoints.len() !== 0) {
                throw Error('Native registry count mismatch');
            }
        }
        function validCoordinate(value) {
            return Number.isFinite(value) && value >= -1000000 && value <= 1000000;
        }
        function verifyRelations() {
            verifyCounts();
            for (const [ref, entry] of bodies) {
                const pose = entry.native.translation();
                const rotation = entry.native.rotation();
                const velocity = entry.native.linvel();
                const angular = entry.native.angvel();
                if (reverseBodies.get(entry.handle) !== ref ||
                    !entry.native.isValid() ||
                    (entry.dynamic ? !entry.native.isDynamic() : !entry.native.isFixed()) ||
                    ![
                        pose.x,
                        pose.y,
                        pose.z,
                        rotation.x,
                        rotation.y,
                        rotation.z,
                        rotation.w,
                        velocity.x,
                        velocity.y,
                        velocity.z,
                        angular.x,
                        angular.y,
                        angular.z,
                    ].every(Number.isFinite))
                    throw Error('Native body mismatch');
            }
            for (const [ref, entry] of colliders) {
                if (reverseColliders.get(entry.handle) !== ref ||
                    !entry.native.isValid() ||
                    entry.native.parent()?.handle !== bodies.get(entry.body)?.handle)
                    throw Error('Native collider association mismatch');
            }
            for (const [ref, entry] of joints) {
                if (reverseJoints.get(entry.handle) !== ref ||
                    !entry.native.isValid() ||
                    entry.native.body1().handle !== bodies.get(entry.a)?.handle ||
                    entry.native.body2().handle !== bodies.get(entry.b)?.handle ||
                    entry.native.type() !== RAPIER.JointType.Fixed ||
                    entry.native.contactsEnabled())
                    throw Error('Native joint association mismatch');
            }
        }
        const restoredBodies = [];
        const restoredColliders = [];
        const restoredJoints = [];
        if (payload) {
            for (const item of payload.bodies) {
                const native = world.getRigidBody(item.handle);
                if (!native || native.handle !== item.handle || reverseBodies.has(item.handle))
                    throw Error('Native body restore association missing');
                const ref = Object.freeze({ kind: 'body' });
                bodies.set(ref, { native, handle: item.handle, dynamic: item.dynamic });
                reverseBodies.set(item.handle, ref);
                restoredBodies.push(Object.freeze({ key: item.key, ref }));
            }
            for (const item of payload.colliders) {
                const native = world.getCollider(item.handle);
                const body = reverseBodies.get(item.parent);
                if (!native || native.handle !== item.handle || !body || reverseColliders.has(item.handle))
                    throw Error('Native collider restore association missing');
                const ref = Object.freeze({ kind: 'collider' });
                colliders.set(ref, { native, handle: item.handle, body });
                reverseColliders.set(item.handle, ref);
                restoredColliders.push(Object.freeze({ key: item.key, ref }));
            }
            for (const item of payload.joints) {
                const native = world.getImpulseJoint(item.handle);
                const a = reverseBodies.get(item.a);
                const b = reverseBodies.get(item.b);
                if (!native ||
                    native.handle !== item.handle ||
                    !a ||
                    !b ||
                    a === b ||
                    reverseJoints.has(item.handle))
                    throw Error('Native joint restore association missing');
                const ref = Object.freeze({ kind: 'joint' });
                joints.set(ref, { native, handle: item.handle, a, b });
                reverseJoints.set(item.handle, ref);
                restoredJoints.push(Object.freeze({ key: item.key, ref }));
            }
            verifyRelations();
        }
        const capability = Object.freeze({
            status() {
                return state;
            },
            createBody(kind, x, velocity) {
                live();
                if ((kind !== 'fixed' && kind !== 'dynamic') ||
                    !validCoordinate(x) ||
                    !validCoordinate(velocity) ||
                    (kind === 'fixed' && velocity !== 0)) {
                    throw Error('Invalid body descriptor');
                }
                return checked(() => {
                    const desc = (kind === 'fixed' ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic()).setTranslation(x, 0, 0);
                    if (kind === 'dynamic') {
                        desc
                            .setLinvel(velocity, 0, 0)
                            .setLinearDamping(0)
                            .setAngularDamping(0)
                            .setCanSleep(false);
                    }
                    const native = world.createRigidBody(desc);
                    const handle = native.handle;
                    if (!Number.isFinite(handle) || reverseBodies.has(handle))
                        throw Error('Invalid body handle');
                    const ref = Object.freeze({ kind: 'body' });
                    bodies.set(ref, { native, handle, dynamic: kind === 'dynamic' });
                    reverseBodies.set(handle, ref);
                    verifyCounts();
                    return ref;
                });
            },
            attachBall(body, radius) {
                const owner = bodyEntry(body);
                if (!Number.isFinite(radius) || radius < 0.001 || radius > 1000)
                    throw Error('Invalid collider radius');
                return checked(() => {
                    const native = world.createCollider(RAPIER.ColliderDesc.ball(radius).setDensity(1), owner.native);
                    const handle = native.handle;
                    if (!Number.isFinite(handle) || reverseColliders.has(handle))
                        throw Error('Invalid collider handle');
                    const ref = Object.freeze({ kind: 'collider' });
                    colliders.set(ref, { native, handle, body });
                    reverseColliders.set(handle, ref);
                    verifyCounts();
                    return ref;
                });
            },
            createFixedJoint(a, b, anchorA, anchorB) {
                const first = bodyEntry(a);
                const second = bodyEntry(b);
                if (a === b || !validCoordinate(anchorA) || !validCoordinate(anchorB))
                    throw Error('Invalid joint descriptor');
                return checked(() => {
                    const frame = { x: 0, y: 0, z: 0, w: 1 };
                    const data = RAPIER.JointData.fixed({ x: anchorA, y: 0, z: 0 }, frame, { x: anchorB, y: 0, z: 0 }, frame);
                    const native = world.createImpulseJoint(data, first.native, second.native, true);
                    native.setContactsEnabled(false);
                    const handle = native.handle;
                    if (!Number.isFinite(handle) || reverseJoints.has(handle))
                        throw Error('Invalid joint handle');
                    const ref = Object.freeze({ kind: 'joint' });
                    joints.set(ref, { native, handle, a, b });
                    reverseJoints.set(handle, ref);
                    verifyRelations();
                    return ref;
                });
            },
            removeJoint(joint) {
                live();
                const entry = joints.get(joint);
                if (!entry)
                    throw Error('Invalid joint reference');
                checked(() => {
                    world.removeImpulseJoint(entry.native, true);
                    joints.delete(joint);
                    reverseJoints.delete(entry.handle);
                    verifyCounts();
                });
            },
            capture() {
                live();
                if (bodies.size + colliders.size + joints.size > maxSnapshotEntries)
                    throw Error('Physics snapshot entry limit');
                for (const [ref, entry] of bodies) {
                    if (entry.dynamic && ![...colliders.values()].some((child) => child.body === ref))
                        throw Error('Dynamic fixture body has no collider');
                }
                const bytes = checked(() => {
                    verifyRelations();
                    return world.takeSnapshot();
                });
                if (bytes.byteLength === 0 || bytes.byteLength > maxSnapshotBytes)
                    throw Error('Physics snapshot byte limit');
                return checked(() => {
                    const bodyLinks = [];
                    const colliderLinks = [];
                    const jointLinks = [];
                    const bodyRecords = [];
                    const colliderRecords = [];
                    const jointRecords = [];
                    for (const [ref, entry] of bodies) {
                        const key = Object.freeze({ kind: 'body-key' });
                        bodyLinks.push(Object.freeze({ key, ref }));
                        bodyRecords.push({ key, handle: entry.handle, dynamic: entry.dynamic });
                    }
                    for (const [ref, entry] of colliders) {
                        const key = Object.freeze({ kind: 'collider-key' });
                        const parent = bodies.get(entry.body);
                        if (!parent)
                            throw Error('Missing collider parent');
                        colliderLinks.push(Object.freeze({ key, ref }));
                        colliderRecords.push({ key, handle: entry.handle, parent: parent.handle });
                    }
                    for (const [ref, entry] of joints) {
                        const key = Object.freeze({ kind: 'joint-key' });
                        const a = bodies.get(entry.a);
                        const b = bodies.get(entry.b);
                        if (!a || !b)
                            throw Error('Missing joint endpoint');
                        jointLinks.push(Object.freeze({ key, ref }));
                        jointRecords.push({ key, handle: entry.handle, a: a.handle, b: b.handle });
                    }
                    const snapshot = Object.freeze({ kind: 'physics-snapshot' });
                    snapshots.set(snapshot, {
                        bytes: bytes.slice(),
                        bodies: bodyRecords,
                        colliders: colliderRecords,
                        joints: jointRecords,
                    });
                    return Object.freeze({
                        snapshot,
                        byteLength: bytes.byteLength,
                        bodies: Object.freeze(bodyLinks),
                        colliders: Object.freeze(colliderLinks),
                        joints: Object.freeze(jointLinks),
                    });
                });
            },
            removeBody(body) {
                const entry = bodyEntry(body);
                return checked(() => {
                    world.removeRigidBody(entry.native);
                    for (const [ref, child] of colliders) {
                        if (child.body === body) {
                            colliders.delete(ref);
                            reverseColliders.delete(child.handle);
                        }
                    }
                    for (const [ref, joint] of joints) {
                        if (joint.a === body || joint.b === body) {
                            joints.delete(ref);
                            reverseJoints.delete(joint.handle);
                        }
                    }
                    bodies.delete(body);
                    reverseBodies.delete(entry.handle);
                    verifyCounts();
                });
            },
            removeCollider(collider) {
                const entry = colliderEntry(collider);
                return checked(() => {
                    world.removeCollider(entry.native, true);
                    colliders.delete(collider);
                    reverseColliders.delete(entry.handle);
                    verifyCounts();
                });
            },
            position(body) {
                const entry = bodyEntry(body);
                return checked(() => {
                    const value = entry.native.translation();
                    if (!Number.isFinite(value.x) || !Number.isFinite(value.y) || !Number.isFinite(value.z))
                        throw Error('Nonfinite native position');
                    return value.x;
                });
            },
            counts() {
                live();
                return checked(() => {
                    verifyCounts();
                    return Object.freeze({
                        bodies: bodies.size,
                        colliders: colliders.size,
                        joints: joints.size,
                    });
                });
            },
            step() {
                live();
                // This fixture only steps dynamic bodies with a collider contribution.
                for (const [ref, entry] of bodies) {
                    if (entry.dynamic && ![...colliders.values()].some((child) => child.body === ref))
                        throw Error('Dynamic fixture body has no collider');
                }
                checked(() => {
                    world.step();
                    verifyCounts();
                });
            },
            dispose() {
                if (state === 'disposed')
                    return;
                // Never repeat an uncertain native free.
                state = 'disposed';
                try {
                    world.free();
                }
                catch {
                    throw Error('Physics world disposal failed');
                }
                finally {
                    bodies.clear();
                    colliders.clear();
                    reverseBodies.clear();
                    reverseColliders.clear();
                    joints.clear();
                    reverseJoints.clear();
                }
            },
        });
        return Object.freeze({
            world: capability,
            bodies: Object.freeze(restoredBodies),
            colliders: Object.freeze(restoredColliders),
            joints: Object.freeze(restoredJoints),
        });
    }
    catch {
        // All resources belong to this world; no separately freed borrowed wrappers.
        try {
            world.free();
        }
        catch {
            throw Error('Physics world acquisition and cleanup failed');
        }
        throw Error('Physics world acquisition failed');
    }
}
export function createWorld(velocity) {
    const owned = createOwnedWorld();
    try {
        const body = owned.createBody('dynamic', 0, velocity);
        owned.attachBall(body, 0.5);
        return Object.freeze({
            step() {
                owned.step();
            },
            position() {
                return owned.position(body);
            },
            dispose() {
                owned.dispose();
            },
        });
    }
    catch {
        owned.dispose();
        throw Error('Qualification world acquisition failed');
    }
}
