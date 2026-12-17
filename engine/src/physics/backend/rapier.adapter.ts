import RAPIER from '@dimforge/rapier3d-compat';

// Bounded private PH01 world-lifetime fixture, not the public Physics API.
export interface iBodyRef {
  readonly kind: 'body';
}

export interface iColliderRef {
  readonly kind: 'collider';
}

export interface iJointRef {
  readonly kind: 'joint';
}

export interface iBodyKey {
  readonly kind: 'body-key';
}

export interface iColliderKey {
  readonly kind: 'collider-key';
}

export interface iJointKey {
  readonly kind: 'joint-key';
}

export interface iSnapshot {
  readonly kind: 'physics-snapshot';
}

export interface iAssociations {
  readonly bodies: readonly { readonly key: iBodyKey; readonly ref: iBodyRef }[];
  readonly colliders: readonly { readonly key: iColliderKey; readonly ref: iColliderRef }[];
  readonly joints: readonly { readonly key: iJointKey; readonly ref: iJointRef }[];
}

export interface iCapturedWorld extends iAssociations {
  readonly snapshot: iSnapshot;
  readonly byteLength: number;
}

export interface iRestoredWorld extends iAssociations {
  readonly world: iOwnedWorld;
}

interface iSnapshotPayload {
  readonly bytes: Uint8Array;
  readonly bodies: readonly { key: iBodyKey; handle: number; dynamic: boolean }[];
  readonly colliders: readonly { key: iColliderKey; handle: number; parent: number }[];
  readonly joints: readonly { key: iJointKey; handle: number; a: number; b: number }[];
}

// Tokens own private compatible bytes for their lifetime; no arbitrary binary input.
const snapshots = new WeakMap<iSnapshot, iSnapshotPayload>();
const maxSnapshotBytes = 8 * 1024 * 1024;
const maxSnapshotEntries = 4096;

export interface iOwnedWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  createBody(kind: 'fixed' | 'dynamic', x: number, velocity: number): iBodyRef;
  attachBall(body: iBodyRef, radius: number): iColliderRef;
  createFixedJoint(a: iBodyRef, b: iBodyRef, anchorA: number, anchorB: number): iJointRef;
  removeJoint(joint: iJointRef): void;
  capture(): iCapturedWorld;
  removeBody(body: iBodyRef): void;
  removeCollider(collider: iColliderRef): void;
  position(body: iBodyRef): number;
  counts(): { readonly bodies: number; readonly colliders: number; readonly joints: number };
  step(): void;
  dispose(): void;
}

export interface iQualificationWorld {
  step(): void;
  position(): number;
  dispose(): void;
}

let readiness: 'uninitialized' | 'pending' | 'ready' | 'failed' = 'uninitialized';
let preparation: Promise<void> | undefined;

export function getRuntimeStatus(): 'uninitialized' | 'pending' | 'ready' | 'failed' {
  return readiness;
}

export function prepareRuntime(): Promise<void> {
  if (preparation) return preparation;
  readiness = 'pending';
  preparation = Promise.resolve()
    .then(() => RAPIER.init())
    .then(
      () => {
        readiness = 'ready';
      },
      () => {
        // Terminal in this execution context. No implicit retry.
        readiness = 'failed';
        throw Error('Physics runtime initialization failed');
      },
    );
  return preparation;
}

export function createOwnedWorld(): iOwnedWorld {
  if (readiness !== 'ready') throw Error('Physics runtime not ready');
  return adoptWorld(new RAPIER.World({ x: 0, y: 0, z: 0 })).world;
}

export function restoreOwnedWorld(snapshot: iSnapshot): iRestoredWorld {
  if (readiness !== 'ready') throw Error('Physics runtime not ready');
  const payload = snapshots.get(snapshot);
  if (!payload) throw Error('Invalid physics snapshot');
  if (
    payload.bytes.byteLength === 0 ||
    payload.bytes.byteLength > maxSnapshotBytes ||
    payload.bodies.length + payload.colliders.length + payload.joints.length > maxSnapshotEntries
  )
    throw Error('Invalid physics snapshot');
  let world: RAPIER.World;
  try {
    world = RAPIER.World.restoreSnapshot(payload.bytes.slice());
  } catch {
    throw Error('Physics snapshot native restore failed');
  }
  return adoptWorld(world, payload);
}

function adoptWorld(world: RAPIER.World, payload?: iSnapshotPayload): iRestoredWorld {
  try {
    if (!payload) {
      world.timestep = 1 / 60;
    }
    const dt = world.timestep;
    if (
      !Number.isFinite(dt) ||
      dt < 1 / 60 - 0.00000001 ||
      dt > 1 / 60 + 0.00000001 ||
      world.gravity.x !== 0 ||
      world.gravity.y !== 0 ||
      world.gravity.z !== 0
    )
      throw Error('Native world config mismatch');
    let state: 'ready' | 'faulted' | 'disposed' = 'ready';
    const bodies = new Map<
      iBodyRef,
      { native: RAPIER.RigidBody; handle: number; dynamic: boolean }
    >();
    const colliders = new Map<
      iColliderRef,
      { native: RAPIER.Collider; handle: number; body: iBodyRef }
    >();
    const joints = new Map<
      iJointRef,
      { native: RAPIER.ImpulseJoint; handle: number; a: iBodyRef; b: iBodyRef }
    >();
    const reverseJoints = new Map<number, iJointRef>();
    const reverseBodies = new Map<number, iBodyRef>();
    const reverseColliders = new Map<number, iColliderRef>();

    function live(): void {
      if (state !== 'ready') throw Error('Physics world not ready');
    }

    function bodyEntry(ref: iBodyRef) {
      live();
      const entry = bodies.get(ref);
      if (!entry) throw Error('Invalid body reference');
      return entry;
    }

    function colliderEntry(ref: iColliderRef) {
      live();
      const entry = colliders.get(ref);
      if (!entry) throw Error('Invalid collider reference');
      return entry;
    }

    function checked<T>(operation: () => T): T {
      try {
        return operation();
      } catch {
        state = 'faulted';
        throw Error('Physics world integrity fault');
      }
    }

    function verifyCounts(): void {
      if (
        world.bodies.len() !== bodies.size ||
        world.colliders.len() !== colliders.size ||
        reverseBodies.size !== bodies.size ||
        reverseColliders.size !== colliders.size ||
        world.impulseJoints.len() !== joints.size ||
        reverseJoints.size !== joints.size ||
        world.multibodyJoints.len() !== 0
      ) {
        throw Error('Native registry count mismatch');
      }
    }

    function validCoordinate(value: number): boolean {
      return Number.isFinite(value) && value >= -1000000 && value <= 1000000;
    }

    function verifyRelations(): void {
      verifyCounts();
      for (const [ref, entry] of bodies) {
        const pose = entry.native.translation();
        const rotation = entry.native.rotation();
        const velocity = entry.native.linvel();
        const angular = entry.native.angvel();
        if (
          reverseBodies.get(entry.handle) !== ref ||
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
          ].every(Number.isFinite)
        )
          throw Error('Native body mismatch');
      }
      for (const [ref, entry] of colliders) {
        if (
          reverseColliders.get(entry.handle) !== ref ||
          !entry.native.isValid() ||
          entry.native.parent()?.handle !== bodies.get(entry.body)?.handle
        )
          throw Error('Native collider association mismatch');
      }
      for (const [ref, entry] of joints) {
        if (
          reverseJoints.get(entry.handle) !== ref ||
          !entry.native.isValid() ||
          entry.native.body1().handle !== bodies.get(entry.a)?.handle ||
          entry.native.body2().handle !== bodies.get(entry.b)?.handle ||
          entry.native.type() !== RAPIER.JointType.Fixed ||
          entry.native.contactsEnabled()
        )
          throw Error('Native joint association mismatch');
      }
    }

    const restoredBodies: { key: iBodyKey; ref: iBodyRef }[] = [];
    const restoredColliders: { key: iColliderKey; ref: iColliderRef }[] = [];
    const restoredJoints: { key: iJointKey; ref: iJointRef }[] = [];
    if (payload) {
      for (const item of payload.bodies) {
        const native = world.getRigidBody(item.handle);
        if (!native || native.handle !== item.handle || reverseBodies.has(item.handle))
          throw Error('Native body restore association missing');
        const ref: iBodyRef = Object.freeze({ kind: 'body' });
        bodies.set(ref, { native, handle: item.handle, dynamic: item.dynamic });
        reverseBodies.set(item.handle, ref);
        restoredBodies.push(Object.freeze({ key: item.key, ref }));
      }
      for (const item of payload.colliders) {
        const native = world.getCollider(item.handle);
        const body = reverseBodies.get(item.parent);
        if (!native || native.handle !== item.handle || !body || reverseColliders.has(item.handle))
          throw Error('Native collider restore association missing');
        const ref: iColliderRef = Object.freeze({ kind: 'collider' });
        colliders.set(ref, { native, handle: item.handle, body });
        reverseColliders.set(item.handle, ref);
        restoredColliders.push(Object.freeze({ key: item.key, ref }));
      }
      for (const item of payload.joints) {
        const native = world.getImpulseJoint(item.handle);
        const a = reverseBodies.get(item.a);
        const b = reverseBodies.get(item.b);
        if (
          !native ||
          native.handle !== item.handle ||
          !a ||
          !b ||
          a === b ||
          reverseJoints.has(item.handle)
        )
          throw Error('Native joint restore association missing');
        const ref: iJointRef = Object.freeze({ kind: 'joint' });
        joints.set(ref, { native, handle: item.handle, a, b });
        reverseJoints.set(item.handle, ref);
        restoredJoints.push(Object.freeze({ key: item.key, ref }));
      }
      verifyRelations();
    }

    const capability: iOwnedWorld = Object.freeze({
      status(): 'ready' | 'faulted' | 'disposed' {
        return state;
      },
      createBody(kind: 'fixed' | 'dynamic', x: number, velocity: number): iBodyRef {
        live();
        if (
          (kind !== 'fixed' && kind !== 'dynamic') ||
          !validCoordinate(x) ||
          !validCoordinate(velocity) ||
          (kind === 'fixed' && velocity !== 0)
        ) {
          throw Error('Invalid body descriptor');
        }
        return checked(() => {
          const desc = (
            kind === 'fixed' ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic()
          ).setTranslation(x, 0, 0);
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
          const ref: iBodyRef = Object.freeze({ kind: 'body' });
          bodies.set(ref, { native, handle, dynamic: kind === 'dynamic' });
          reverseBodies.set(handle, ref);
          verifyCounts();
          return ref;
        });
      },
      attachBall(body: iBodyRef, radius: number): iColliderRef {
        const owner = bodyEntry(body);
        if (!Number.isFinite(radius) || radius < 0.001 || radius > 1000)
          throw Error('Invalid collider radius');
        return checked(() => {
          const native = world.createCollider(
            RAPIER.ColliderDesc.ball(radius).setDensity(1),
            owner.native,
          );
          const handle = native.handle;
          if (!Number.isFinite(handle) || reverseColliders.has(handle))
            throw Error('Invalid collider handle');
          const ref: iColliderRef = Object.freeze({ kind: 'collider' });
          colliders.set(ref, { native, handle, body });
          reverseColliders.set(handle, ref);
          verifyCounts();
          return ref;
        });
      },
      createFixedJoint(a: iBodyRef, b: iBodyRef, anchorA: number, anchorB: number): iJointRef {
        const first = bodyEntry(a);
        const second = bodyEntry(b);
        if (a === b || !validCoordinate(anchorA) || !validCoordinate(anchorB))
          throw Error('Invalid joint descriptor');
        return checked(() => {
          const frame = { x: 0, y: 0, z: 0, w: 1 };
          const data = RAPIER.JointData.fixed(
            { x: anchorA, y: 0, z: 0 },
            frame,
            { x: anchorB, y: 0, z: 0 },
            frame,
          );
          const native = world.createImpulseJoint(data, first.native, second.native, true);
          native.setContactsEnabled(false);
          const handle = native.handle;
          if (!Number.isFinite(handle) || reverseJoints.has(handle))
            throw Error('Invalid joint handle');
          const ref: iJointRef = Object.freeze({ kind: 'joint' });
          joints.set(ref, { native, handle, a, b });
          reverseJoints.set(handle, ref);
          verifyRelations();
          return ref;
        });
      },
      removeJoint(joint: iJointRef): void {
        live();
        const entry = joints.get(joint);
        if (!entry) throw Error('Invalid joint reference');
        checked(() => {
          world.removeImpulseJoint(entry.native, true);
          joints.delete(joint);
          reverseJoints.delete(entry.handle);
          verifyCounts();
        });
      },
      capture(): iCapturedWorld {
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
          const bodyLinks: { key: iBodyKey; ref: iBodyRef }[] = [];
          const colliderLinks: { key: iColliderKey; ref: iColliderRef }[] = [];
          const jointLinks: { key: iJointKey; ref: iJointRef }[] = [];
          const bodyRecords: iSnapshotPayload['bodies'][number][] = [];
          const colliderRecords: iSnapshotPayload['colliders'][number][] = [];
          const jointRecords: iSnapshotPayload['joints'][number][] = [];
          for (const [ref, entry] of bodies) {
            const key: iBodyKey = Object.freeze({ kind: 'body-key' });
            bodyLinks.push(Object.freeze({ key, ref }));
            bodyRecords.push({ key, handle: entry.handle, dynamic: entry.dynamic });
          }
          for (const [ref, entry] of colliders) {
            const key: iColliderKey = Object.freeze({ kind: 'collider-key' });
            const parent = bodies.get(entry.body);
            if (!parent) throw Error('Missing collider parent');
            colliderLinks.push(Object.freeze({ key, ref }));
            colliderRecords.push({ key, handle: entry.handle, parent: parent.handle });
          }
          for (const [ref, entry] of joints) {
            const key: iJointKey = Object.freeze({ kind: 'joint-key' });
            const a = bodies.get(entry.a);
            const b = bodies.get(entry.b);
            if (!a || !b) throw Error('Missing joint endpoint');
            jointLinks.push(Object.freeze({ key, ref }));
            jointRecords.push({ key, handle: entry.handle, a: a.handle, b: b.handle });
          }
          const snapshot: iSnapshot = Object.freeze({ kind: 'physics-snapshot' });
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
      removeBody(body: iBodyRef): void {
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
      removeCollider(collider: iColliderRef): void {
        const entry = colliderEntry(collider);
        return checked(() => {
          world.removeCollider(entry.native, true);
          colliders.delete(collider);
          reverseColliders.delete(entry.handle);
          verifyCounts();
        });
      },
      position(body: iBodyRef): number {
        const entry = bodyEntry(body);
        return checked(() => {
          const value = entry.native.translation();
          if (!Number.isFinite(value.x) || !Number.isFinite(value.y) || !Number.isFinite(value.z))
            throw Error('Nonfinite native position');
          return value.x;
        });
      },
      counts(): { readonly bodies: number; readonly colliders: number; readonly joints: number } {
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
      step(): void {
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
      dispose(): void {
        if (state === 'disposed') return;
        // Never repeat an uncertain native free.
        state = 'disposed';
        try {
          world.free();
        } catch {
          throw Error('Physics world disposal failed');
        } finally {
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
  } catch {
    // All resources belong to this world; no separately freed borrowed wrappers.
    try {
      world.free();
    } catch {
      throw Error('Physics world acquisition and cleanup failed');
    }
    throw Error('Physics world acquisition failed');
  }
}

export function createWorld(velocity: number): iQualificationWorld {
  const owned = createOwnedWorld();
  try {
    const body = owned.createBody('dynamic', 0, velocity);
    owned.attachBall(body, 0.5);
    return Object.freeze({
      step(): void {
        owned.step();
      },
      position(): number {
        return owned.position(body);
      },
      dispose(): void {
        owned.dispose();
      },
    });
  } catch {
    owned.dispose();
    throw Error('Qualification world acquisition failed');
  }
}

// PH02 isolated geometry profile. Structural projection; no additional imports.
export interface iGeometryVector {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface iGeometryQuaternion extends iGeometryVector {
  readonly w: number;
}
export interface iGeometryPose {
  readonly position: iGeometryVector;
  readonly rotation: iGeometryQuaternion;
}
export interface iGeometryBodyRef {
  readonly kind: 'geometry-body';
}
export interface iGeometryColliderRef {
  readonly kind: 'geometry-collider';
}
export interface iGeometryFilter {
  readonly membership: number;
  readonly filter: number;
  readonly includeSensors: boolean;
}
export interface iGeometryColliderDescriptor {
  readonly shape:
    | { readonly kind: 'cuboid'; readonly halfExtentsMeters: iGeometryVector }
    | { readonly kind: 'ball'; readonly radiusMeters: number }
    | {
        readonly kind: 'capsule';
        readonly radiusMeters: number;
        readonly halfHeightMeters: number;
      };
  readonly localPose: iGeometryPose;
  readonly densityKgPerM3: number;
  readonly sensor: boolean;
  readonly membership: number;
  readonly filter: number;
}
export interface iGeometryMassProperties {
  readonly massKg: number;
  readonly localComMeters: iGeometryVector;
  readonly worldComMeters: iGeometryVector;
  readonly localTensor: readonly [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  readonly worldTensor: readonly [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
}
export interface iPhysicsGeometryWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  createBody(
    kind: 'fixed' | 'dynamic',
    worldPose: iGeometryPose,
    colliders: readonly iGeometryColliderDescriptor[],
  ): { readonly body: iGeometryBodyRef; readonly colliders: readonly iGeometryColliderRef[] };
  removeBody(body: iGeometryBodyRef): void;
  attachCollider(
    body: iGeometryBodyRef,
    descriptor: iGeometryColliderDescriptor,
  ): iGeometryColliderRef;
  removeCollider(collider: iGeometryColliderRef): void;
  setColliderLocalPose(collider: iGeometryColliderRef, pose: iGeometryPose): void;
  readBodyPose(body: iGeometryBodyRef): iGeometryPose;
  readColliderPose(collider: iGeometryColliderRef): iGeometryPose;
  readMassProperties(body: iGeometryBodyRef): iGeometryMassProperties;
  raycast(
    origin: iGeometryVector,
    direction: iGeometryVector,
    maxDistanceMeters: number,
    filter: iGeometryFilter,
  ): { readonly collider: iGeometryColliderRef; readonly distanceMeters: number } | null;
  overlapBall(
    center: iGeometryVector,
    radiusMeters: number,
    filter: iGeometryFilter,
  ): readonly iGeometryColliderRef[];
  overlapCuboid(
    worldPose: iGeometryPose,
    halfExtentsMeters: iGeometryVector,
    filter: iGeometryFilter,
  ): readonly iGeometryColliderRef[];
  counts(): { readonly bodies: number; readonly colliders: number };
  dispose(): void;
}

function geometryIsArray(value: unknown): boolean {
  return Array.isArray(value);
}
function geometryNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || value < min || value > max) throw Error('Invalid geometry number');
  return value;
}
function geometryVector(value: iGeometryVector, min = -100, max = 100): iGeometryVector {
  return {
    x: geometryNumber(value.x, min, max),
    y: geometryNumber(value.y, min, max),
    z: geometryNumber(value.z, min, max),
  };
}
function geometryQuaternion(value: iGeometryQuaternion): iGeometryQuaternion {
  const { x, y, z } = geometryVector(value, -1.000001, 1.000001);
  const w = geometryNumber(value.w, -1.000001, 1.000001);
  const n = (x * x + y * y + z * z + w * w) ** 0.5;
  geometryNumber(n, 0.999999, 1.000001);
  return { x: x / n, y: y / n, z: z / n, w: w / n };
}
function geometryPose(value: iGeometryPose): iGeometryPose {
  return { position: geometryVector(value.position), rotation: geometryQuaternion(value.rotation) };
}
function geometryMask(value: number): number {
  if (!Number.isInteger(value)) throw Error('Invalid geometry mask');
  return geometryNumber(value, 0, 65535);
}
function geometryBoolean(value: boolean): boolean {
  if (typeof value !== 'boolean') throw Error('Invalid geometry flag');
  return value;
}
function geometryDescriptor(value: iGeometryColliderDescriptor): iGeometryColliderDescriptor {
  const localPose = geometryPose(value.localPose);
  const densityKgPerM3 = geometryNumber(value.densityKgPerM3, 0, 100);
  const sensor = geometryBoolean(value.sensor);
  if (sensor && densityKgPerM3 !== 0) throw Error('Sensor must have zero density');
  const membership = geometryMask(value.membership),
    filter = geometryMask(value.filter);
  const dimension = (n: number) => geometryNumber(n, 0.01, 10);
  let shape: iGeometryColliderDescriptor['shape'];
  switch (value.shape.kind) {
    case 'cuboid':
      shape = {
        kind: 'cuboid',
        halfExtentsMeters: geometryVector(value.shape.halfExtentsMeters, 0.01, 10),
      };
      break;
    case 'ball':
      shape = { kind: 'ball', radiusMeters: dimension(value.shape.radiusMeters) };
      break;
    case 'capsule':
      shape = {
        kind: 'capsule',
        radiusMeters: dimension(value.shape.radiusMeters),
        halfHeightMeters: dimension(value.shape.halfHeightMeters),
      };
      break;
    default:
      throw Error('Unsupported geometry shape');
  }
  return { shape, localPose, densityKgPerM3, sensor, membership, filter };
}
function geometryComposePosition(parent: iGeometryPose, local: iGeometryPose): iGeometryVector {
  const { x, y, z, w } = parent.rotation,
    p = local.position;
  const tx = 2 * (y * p.z - z * p.y),
    ty = 2 * (z * p.x - x * p.z),
    tz = 2 * (x * p.y - y * p.x);
  return geometryVector({
    x: parent.position.x + p.x + w * tx + y * tz - z * ty,
    y: parent.position.y + p.y + w * ty + z * tx - x * tz,
    z: parent.position.z + p.z + w * tz + x * ty - y * tx,
  });
}
function geometryNativeDescriptor(d: iGeometryColliderDescriptor): RAPIER.ColliderDesc {
  const s = d.shape,
    p = d.localPose.position;
  const native =
    s.kind === 'cuboid'
      ? RAPIER.ColliderDesc.cuboid(
          s.halfExtentsMeters.x,
          s.halfExtentsMeters.y,
          s.halfExtentsMeters.z,
        )
      : s.kind === 'ball'
        ? RAPIER.ColliderDesc.ball(s.radiusMeters)
        : RAPIER.ColliderDesc.capsule(s.halfHeightMeters, s.radiusMeters);
  return native
    .setTranslation(p.x, p.y, p.z)
    .setRotation(d.localPose.rotation)
    .setDensity(d.densityKgPerM3)
    .setSensor(d.sensor)
    .setCollisionGroups(((d.membership << 16) | d.filter) >>> 0);
}
function geometryMassScope(d: iGeometryColliderDescriptor): void {
  const s = d.shape,
    p = d.localPose.position,
    q = d.localPose.rotation;
  if (
    s.kind !== 'cuboid' ||
    s.halfExtentsMeters.x !== 0.5 ||
    s.halfExtentsMeters.y !== 0.5 ||
    s.halfExtentsMeters.z !== 0.5 ||
    q.x !== 0 ||
    q.y !== 0 ||
    q.z !== 0 ||
    (q.w !== 1 && q.w !== -1) ||
    (d.densityKgPerM3 > 0 && d.densityKgPerM3 < 0.01) ||
    (!d.sensor && (p.y !== 0 || p.z !== 0))
  )
    throw Error('Unsupported dynamic geometry');
}

interface iGeometryBodyEntry {
  readonly native: RAPIER.RigidBody;
  readonly kind: 'fixed' | 'dynamic';
  readonly pose: iGeometryPose;
}
interface iGeometryColliderEntry {
  readonly native: RAPIER.Collider;
  readonly body: iGeometryBodyRef;
  readonly descriptor: iGeometryColliderDescriptor;
}
function geometryReadPose(native: RAPIER.RigidBody | RAPIER.Collider): iGeometryPose {
  // Native float rounding at the boundary is tolerated, not used to admit inputs.
  return {
    position: geometryVector(native.translation(), -100.0001, 100.0001),
    rotation: geometryQuaternion(native.rotation()),
  };
}
function createGeometryRegistry(world: RAPIER.World) {
  let state: 'ready' | 'faulted' | 'disposed' = 'ready';
  const bodies = new Map<iGeometryBodyRef, iGeometryBodyEntry>();
  const colliders = new Map<iGeometryColliderRef, iGeometryColliderEntry>();
  function live(): void {
    if (state !== 'ready') throw Error('Geometry world not ready');
  }
  function bodyEntry(ref: iGeometryBodyRef): iGeometryBodyEntry {
    live();
    const entry = bodies.get(ref);
    if (!entry) throw Error('Invalid geometry body reference');
    return entry;
  }
  function colliderEntry(ref: iGeometryColliderRef): iGeometryColliderEntry {
    live();
    const entry = colliders.get(ref);
    if (!entry) throw Error('Invalid geometry collider reference');
    return entry;
  }
  function checked<T>(operation: () => T): T {
    try {
      return operation();
    } catch {
      state = 'faulted';
      throw Error('Geometry world integrity fault');
    }
  }
  function verify(): void {
    if (
      world.bodies.len() !== bodies.size ||
      world.colliders.len() !== colliders.size ||
      world.impulseJoints.len() !== 0 ||
      world.multibodyJoints.len() !== 0
    )
      throw Error('Geometry registry count mismatch');
    const bodyHandles = new Set<number>(),
      colliderHandles = new Set<number>();
    for (const entry of bodies.values()) {
      const n = entry.native;
      if (
        !n.isValid() ||
        !Number.isFinite(n.handle) ||
        bodyHandles.has(n.handle) ||
        (entry.kind === 'fixed' ? !n.isFixed() : !n.isDynamic())
      )
        throw Error('Geometry body integrity');
      bodyHandles.add(n.handle);
    }
    for (const entry of colliders.values()) {
      const n = entry.native,
        parent = bodies.get(entry.body);
      if (
        !parent ||
        !n.isValid() ||
        !Number.isFinite(n.handle) ||
        colliderHandles.has(n.handle) ||
        n.parent()?.handle !== parent.native.handle ||
        n.isSensor() !== entry.descriptor.sensor
      )
        throw Error('Geometry collider integrity');
      colliderHandles.add(n.handle);
    }
  }
  function refresh(): void {
    verify();
    world.propagateModifiedBodyPositionsToColliders();
  }
  function attach(
    body: iGeometryBodyRef,
    owner: iGeometryBodyEntry,
    d: iGeometryColliderDescriptor,
  ): iGeometryColliderRef {
    const native = world.createCollider(geometryNativeDescriptor(d), owner.native);
    const ref: iGeometryColliderRef = Object.freeze({ kind: 'geometry-collider' });
    colliders.set(ref, { native, body, descriptor: d });
    return ref;
  }
  const lifecycle = {
    status(): 'ready' | 'faulted' | 'disposed' {
      return state;
    },
    createBody(
      kind: 'fixed' | 'dynamic',
      worldPose: iGeometryPose,
      descriptors: readonly iGeometryColliderDescriptor[],
    ): { readonly body: iGeometryBodyRef; readonly colliders: readonly iGeometryColliderRef[] } {
      live();
      if (
        (kind !== 'fixed' && kind !== 'dynamic') ||
        !geometryIsArray(descriptors) ||
        descriptors.length > 8 ||
        bodies.size >= 32 ||
        colliders.size + descriptors.length > 64
      )
        throw Error('Invalid geometry body or capacity');
      const pose = geometryPose(worldPose);
      const inputs: iGeometryColliderDescriptor[] = [];
      for (let i = 0; i < descriptors.length; i++) {
        const raw = descriptors[i];
        if (!raw) throw Error('Invalid geometry collider descriptor');
        const d = geometryDescriptor(raw);
        geometryComposePosition(pose, d.localPose);
        if (kind === 'dynamic') geometryMassScope(d);
        inputs.push(d);
      }
      if (kind === 'dynamic' && !inputs.some((d) => !d.sensor && d.densityKgPerM3 > 0))
        throw Error('Dynamic geometry needs positive mass');
      return checked(() => {
        const p = pose.position;
        const desc = (
          kind === 'fixed' ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic()
        )
          .setTranslation(p.x, p.y, p.z)
          .setRotation(pose.rotation);
        const native = world.createRigidBody(desc);
        const body: iGeometryBodyRef = Object.freeze({ kind: 'geometry-body' });
        const owner: iGeometryBodyEntry = { native, kind, pose };
        bodies.set(body, owner);
        const refs = inputs.map((d) => attach(body, owner, d));
        if (kind === 'dynamic') {
          native.recomputeMassPropertiesFromColliders();
          geometryReadMass(native);
        }
        refresh();
        return Object.freeze({ body, colliders: Object.freeze(refs) });
      });
    },
    removeBody(body: iGeometryBodyRef): void {
      const entry = bodyEntry(body);
      checked(() => {
        world.removeRigidBody(entry.native);
        for (const [ref, child] of colliders) if (child.body === body) colliders.delete(ref);
        bodies.delete(body);
        verify();
      });
    },
    attachCollider(
      body: iGeometryBodyRef,
      descriptor: iGeometryColliderDescriptor,
    ): iGeometryColliderRef {
      const owner = bodyEntry(body);
      if (
        owner.kind !== 'fixed' ||
        colliders.size >= 64 ||
        [...colliders.values()].filter((c) => c.body === body).length >= 8
      )
        throw Error('Unsupported geometry edit or capacity');
      const d = geometryDescriptor(descriptor);
      geometryComposePosition(owner.pose, d.localPose);
      return checked(() => {
        const ref = attach(body, owner, d);
        refresh();
        return ref;
      });
    },
    removeCollider(collider: iGeometryColliderRef): void {
      const entry = colliderEntry(collider);
      if (bodyEntry(entry.body).kind !== 'fixed') throw Error('Unsupported dynamic geometry edit');
      checked(() => {
        world.removeCollider(entry.native, true);
        colliders.delete(collider);
        verify();
      });
    },
    setColliderLocalPose(collider: iGeometryColliderRef, value: iGeometryPose): void {
      const entry = colliderEntry(collider),
        owner = bodyEntry(entry.body);
      if (owner.kind !== 'fixed') throw Error('Unsupported dynamic geometry edit');
      const pose = geometryPose(value);
      geometryComposePosition(owner.pose, pose);
      checked(() => {
        entry.native.setTranslationWrtParent(pose.position);
        entry.native.setRotationWrtParent(pose.rotation);
        colliders.set(collider, { ...entry, descriptor: { ...entry.descriptor, localPose: pose } });
        refresh();
      });
    },
    readBodyPose(body: iGeometryBodyRef): iGeometryPose {
      const entry = bodyEntry(body);
      return checked(() => {
        verify();
        return geometryReadPose(entry.native);
      });
    },
    readColliderPose(collider: iGeometryColliderRef): iGeometryPose {
      const entry = colliderEntry(collider);
      return checked(() => {
        refresh();
        return geometryReadPose(entry.native);
      });
    },
    readMassProperties(body: iGeometryBodyRef): iGeometryMassProperties {
      const entry = bodyEntry(body);
      if (entry.kind !== 'dynamic') throw Error('Mass properties require dynamic geometry');
      return checked(() => {
        verify();
        return geometryReadMass(entry.native);
      });
    },
    raycast(
      origin: iGeometryVector,
      direction: iGeometryVector,
      maxDistanceMeters: number,
      filter: iGeometryFilter,
    ): { readonly collider: iGeometryColliderRef; readonly distanceMeters: number } | null {
      live();
      const p = geometryVector(origin),
        d = geometryVector(direction, -1.000001, 1.000001);
      const n = (d.x * d.x + d.y * d.y + d.z * d.z) ** 0.5;
      geometryNumber(n, 0.999999, 1.000001);
      const unit = { x: d.x / n, y: d.y / n, z: d.z / n };
      const max = geometryNumber(maxDistanceMeters, 0, 200),
        policy = geometryQueryFilter(filter);
      return checked(() => {
        refresh();
        const ray = new RAPIER.Ray(p, unit);
        let nearest: {
          readonly collider: iGeometryColliderRef;
          readonly distanceMeters: number;
        } | null = null;
        // Map insertion order is the technical tie-break order. Updating an existing
        // entry preserves its position; removal and recreation append a fresh entry.
        for (const [ref, entry] of colliders) {
          if (!geometryEligible(entry.descriptor, policy)) continue;
          geometryReadPose(entry.native);
          const distance = entry.native.castRay(ray, max, true);
          if (distance === -1) continue;
          geometryNumber(distance, 0, max);
          if (nearest === null || distance < nearest.distanceMeters)
            nearest = { collider: ref, distanceMeters: distance };
        }
        return nearest === null ? null : Object.freeze(nearest);
      });
    },
    overlapBall(
      center: iGeometryVector,
      radiusMeters: number,
      filter: iGeometryFilter,
    ): readonly iGeometryColliderRef[] {
      live();
      const p = geometryVector(center),
        radius = geometryNumber(radiusMeters, 0.01, 10),
        policy = geometryQueryFilter(filter);
      return checked(() => {
        refresh();
        const shape = new RAPIER.Ball(radius),
          rotation = { x: 0, y: 0, z: 0, w: 1 };
        const refs: iGeometryColliderRef[] = [];
        for (const [ref, entry] of colliders) {
          if (!geometryEligible(entry.descriptor, policy)) continue;
          geometryReadPose(entry.native);
          const hit = entry.native.intersectsShape(shape, p, rotation);
          if (typeof hit !== 'boolean') throw Error('Invalid native overlap result');
          if (hit) refs.push(ref);
        }
        return Object.freeze(refs);
      });
    },
    overlapCuboid(
      worldPose: iGeometryPose,
      halfExtentsMeters: iGeometryVector,
      filter: iGeometryFilter,
    ): readonly iGeometryColliderRef[] {
      live();
      const pose = geometryPose(worldPose),
        half = geometryVector(halfExtentsMeters, 0.01, 10),
        policy = geometryQueryFilter(filter);
      return checked(() => {
        refresh();
        const cuboid = new RAPIER.Cuboid(half.x, half.y, half.z);
        const refs: iGeometryColliderRef[] = [];
        for (const [ref, entry] of colliders) {
          if (!geometryEligible(entry.descriptor, policy)) continue;
          geometryReadPose(entry.native);
          const hit = entry.native.intersectsShape(cuboid, pose.position, pose.rotation);
          if (typeof hit !== 'boolean') throw Error('Invalid native overlap result');
          if (hit) refs.push(ref);
        }
        return Object.freeze(refs);
      });
    },
    counts(): { readonly bodies: number; readonly colliders: number } {
      live();
      return checked(() => {
        verify();
        return Object.freeze({ bodies: bodies.size, colliders: colliders.size });
      });
    },
    dispose(): void {
      if (state === 'disposed') return;
      state = 'disposed';
      try {
        world.free();
      } catch {
        throw Error('Geometry world disposal failed');
      } finally {
        bodies.clear();
        colliders.clear();
      }
    },
  };
  return Object.freeze(lifecycle satisfies iPhysicsGeometryWorld);
}

function geometryRotate(q: iGeometryQuaternion, p: iGeometryVector): iGeometryVector {
  const { x, y, z, w } = q;
  const tx = 2 * (y * p.z - z * p.y),
    ty = 2 * (z * p.x - x * p.z),
    tz = 2 * (x * p.y - y * p.x);
  return {
    x: p.x + w * tx + y * tz - z * ty,
    y: p.y + w * ty + z * tx - x * tz,
    z: p.z + w * tz + x * ty - y * tx,
  };
}
function geometryTensor(
  axes: readonly [iGeometryVector, iGeometryVector, iGeometryVector],
  moments: iGeometryVector,
): iGeometryMassProperties['localTensor'] {
  const component = (a: 'x' | 'y' | 'z', b: 'x' | 'y' | 'z') =>
    moments.x * axes[0][a] * axes[0][b] +
    moments.y * axes[1][a] * axes[1][b] +
    moments.z * axes[2][a] * axes[2][b];
  const xx = component('x', 'x'),
    xy = component('x', 'y'),
    xz = component('x', 'z'),
    yy = component('y', 'y'),
    yz = component('y', 'z'),
    zz = component('z', 'z');
  const tensor: iGeometryMassProperties['localTensor'] = [xx, xy, xz, xy, yy, yz, xz, yz, zz];
  if (!tensor.every(Number.isFinite)) throw Error('Nonfinite geometry tensor');
  return tensor;
}
function geometryReadMass(native: RAPIER.RigidBody): iGeometryMassProperties {
  const massKg = geometryNumber(native.mass(), Number.MIN_VALUE, 800.001);
  const localComMeters = geometryVector(native.localCom(), -100.0001, 100.0001);
  const worldComMeters = geometryVector(native.worldCom(), -100.0001, 100.0001);
  const moments = geometryVector(native.principalInertia(), Number.MIN_VALUE, 40000000);
  const frame = geometryQuaternion(native.principalInertiaLocalFrame());
  const rotation = geometryQuaternion(native.rotation());
  const localAxes: readonly [iGeometryVector, iGeometryVector, iGeometryVector] = [
    geometryRotate(frame, { x: 1, y: 0, z: 0 }),
    geometryRotate(frame, { x: 0, y: 1, z: 0 }),
    geometryRotate(frame, { x: 0, y: 0, z: 1 }),
  ];
  const worldAxes: readonly [iGeometryVector, iGeometryVector, iGeometryVector] = [
    geometryRotate(rotation, localAxes[0]),
    geometryRotate(rotation, localAxes[1]),
    geometryRotate(rotation, localAxes[2]),
  ];
  return {
    massKg,
    localComMeters,
    worldComMeters,
    localTensor: geometryTensor(localAxes, moments),
    worldTensor: geometryTensor(worldAxes, moments),
  };
}

function geometryQueryFilter(value: iGeometryFilter): iGeometryFilter {
  return {
    membership: geometryMask(value.membership),
    filter: geometryMask(value.filter),
    includeSensors: geometryBoolean(value.includeSensors),
  };
}
function geometryEligible(
  descriptor: iGeometryColliderDescriptor,
  policy: iGeometryFilter,
): boolean {
  return (
    (policy.includeSensors || !descriptor.sensor) &&
    (policy.membership & descriptor.filter) !== 0 &&
    (descriptor.membership & policy.filter) !== 0
  );
}

export function createOwnedGeometryWorld(): iPhysicsGeometryWorld {
  if (readiness !== 'ready') throw Error('Physics runtime not ready');
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  try {
    world.timestep = 1 / 60;
    if (
      world.gravity.x !== 0 ||
      world.gravity.y !== 0 ||
      world.gravity.z !== 0 ||
      !Number.isFinite(world.timestep) ||
      world.timestep < 1 / 60 - 0.00000001 ||
      world.timestep > 1 / 60 + 0.00000001
    )
      throw Error('Native geometry config mismatch');
    return createGeometryRegistry(world);
  } catch {
    try {
      world.free();
    } catch {
      throw Error('Geometry world acquisition and cleanup failed');
    }
    throw Error('Geometry world acquisition failed');
  }
}

// PH03 bounded simulation profile; structural values do not confer reference authority.
export interface iSimulationConfig {
  readonly substeps: 1 | 2 | 4;
  readonly baseGravityMetersPerSecondSquared: iGeometryVector;
}
export interface iSimulationBodyRef {
  readonly kind: 'simulation-body';
}
export interface iSimulationColliderRef {
  readonly kind: 'simulation-collider';
}
export interface iSimulationGroups {
  readonly membership: number;
  readonly filter: number;
}
export interface iSimulationColliderDescriptor {
  readonly shape:
    | { readonly kind: 'cuboid'; readonly halfExtentsMeters: iGeometryVector }
    | { readonly kind: 'ball'; readonly radiusMeters: number };
  readonly localPositionMeters: iGeometryVector;
  readonly densityKgPerM3: number;
  readonly sensor: boolean;
  readonly collisionGroups: iSimulationGroups;
  readonly solverGroups: iSimulationGroups;
}
export interface iSimulationBodyDescriptor {
  readonly kind: 'fixed' | 'dynamic';
  readonly positionMeters: iGeometryVector;
  readonly linearVelocityMetersPerSecond: iGeometryVector;
  readonly gravityScale: 0 | 0.5 | 1;
  readonly canSleep: boolean;
  readonly colliders: readonly iSimulationColliderDescriptor[];
}
export type iSimulationBodyState =
  | {
      readonly kind: 'fixed';
      readonly pose: iGeometryPose;
      readonly linearVelocityMetersPerSecond: iGeometryVector;
      readonly angularVelocityRadiansPerSecond: iGeometryVector;
      readonly sleeping: boolean;
    }
  | {
      readonly kind: 'dynamic';
      readonly pose: iGeometryPose;
      readonly linearVelocityMetersPerSecond: iGeometryVector;
      readonly angularVelocityRadiansPerSecond: iGeometryVector;
      readonly sleeping: boolean;
      readonly massKg: number;
      readonly localComMeters: iGeometryVector;
    };
export interface iSimulationCollisionObservation {
  readonly pair: readonly [iSimulationColliderRef, iSimulationColliderRef];
  readonly started: boolean;
}
export interface iSimulationForceObservation {
  readonly pair: readonly [iSimulationColliderRef, iSimulationColliderRef];
  readonly totalForceNewtons: iGeometryVector;
  readonly totalForceMagnitudeNewtons: number;
  readonly maxForceDirectionWorld: iGeometryVector;
  readonly maxForceMagnitudeNewtons: number;
}
export interface iSimulationManifoldObservation {
  readonly pair: readonly [iSimulationColliderRef, iSimulationColliderRef];
  readonly normalWorld: iGeometryVector;
  readonly points: readonly {
    readonly localPointAMeters: iGeometryVector;
    readonly localPointBMeters: iGeometryVector;
    readonly contactImpulseNewtonSeconds: number;
  }[];
  readonly solverPointsWorldMeters: readonly iGeometryVector[];
}
export interface iSimulationStepObservation {
  readonly stepIndex: number;
  readonly dtSeconds: number;
  readonly collisions: readonly iSimulationCollisionObservation[];
  readonly forces: readonly iSimulationForceObservation[];
  readonly manifolds: readonly iSimulationManifoldObservation[];
}
export interface iPhysicsSimulationWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  config(): iSimulationConfig;
  counts(): { readonly bodies: number; readonly colliders: number };
  createBody(descriptor: iSimulationBodyDescriptor): {
    readonly body: iSimulationBodyRef;
    readonly colliders: readonly iSimulationColliderRef[];
  };
  readBodyState(body: iSimulationBodyRef): iSimulationBodyState;
  replaceContinuousEffects(
    body: iSimulationBodyRef,
    forceNewtons: iGeometryVector,
    torqueNewtonMeters: iGeometryVector,
    wake: boolean,
  ): void;
  applyImpulse(
    body: iSimulationBodyRef,
    impulseNewtonSeconds: iGeometryVector,
    wake: boolean,
  ): void;
  sleep(body: iSimulationBodyRef): void;
  setBodyTranslationAndLinearVelocity(
    body: iSimulationBodyRef,
    positionMeters: iGeometryVector,
    velocityMetersPerSecond: iGeometryVector,
    wake: boolean,
  ): void;
  step(): iSimulationStepObservation;
  dispose(): void;
}

function simulationVector(value: iGeometryVector, cap?: number): iGeometryVector {
  const { x, y, z } = value;
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(z) ||
    (cap !== undefined && (x < -cap || x > cap || y < -cap || y > cap || z < -cap || z > cap))
  )
    throw Error('Invalid simulation vector');
  return Object.freeze({ x, y, z });
}

function simulationMatches(p: iGeometryVector, x: number, y: number, z: number): boolean {
  return p.x === x && p.y === y && p.z === z;
}

function simulationNorm(p: iGeometryVector): number {
  return (p.x * p.x + p.y * p.y + p.z * p.z) ** 0.5;
}

function simulationGroups(value: iSimulationGroups): iSimulationGroups {
  return Object.freeze({
    membership: geometryMask(value.membership),
    filter: geometryMask(value.filter),
  });
}

function simulationPackedGroups(value: iSimulationGroups): number {
  return ((value.membership << 16) | value.filter) >>> 0;
}

type tSimulationProfile =
  | 'ph03-simulation-v1'
  | 'ph08-two-pad-clamp-v2'
  | 'ph08-two-pad-clamp-filter-v1'
  | 'ph08-two-segment-cut-v1';

function simulationConfig(
  value: iSimulationConfig,
  profile: tSimulationProfile,
): iSimulationConfig {
  const substeps = value.substeps;
  if (substeps !== 1 && substeps !== 2 && substeps !== 4)
    throw Error('Unsupported simulation substeps');
  const gravity = simulationVector(value.baseGravityMetersPerSecondSquared);
  if (!simulationMatches(gravity, 0, 0, 0) && !simulationMatches(gravity, 0, -9.81, 0))
    throw Error('Unsupported simulation gravity');
  if (profile !== 'ph03-simulation-v1' && !simulationMatches(gravity, 0, -9.81, 0))
    throw Error('Unsupported PH08 clamp gravity');
  return Object.freeze({ substeps, baseGravityMetersPerSecondSquared: gravity });
}

function simulationCollider(
  value: iSimulationColliderDescriptor,
  profile: tSimulationProfile,
): iSimulationColliderDescriptor {
  const p = simulationVector(value.localPositionMeters, 100);
  const density = value.densityKgPerM3;
  const sensor = geometryBoolean(value.sensor);
  const raw = value.shape;
  let shape: iSimulationColliderDescriptor['shape'];
  if (profile === 'ph03-simulation-v1') {
    if ((density !== 0 && density !== 2) || (sensor && density !== 0))
      throw Error('Unsupported simulation density');
    switch (raw.kind) {
      case 'cuboid': {
        const extents = simulationVector(raw.halfExtentsMeters, 10);
        if (!simulationMatches(extents, 4, 0.5, 4) && !simulationMatches(extents, 0.5, 0.5, 0.5))
          throw Error('Unsupported simulation cuboid');
        shape = Object.freeze({ kind: 'cuboid', halfExtentsMeters: extents });
        break;
      }
      case 'ball':
        if (raw.radiusMeters !== 0.5) throw Error('Unsupported simulation ball');
        shape = Object.freeze({ kind: 'ball', radiusMeters: 0.5 });
        break;
      default:
        throw Error('Unsupported simulation shape');
    }
  } else {
    if (
      value.collisionGroups.membership !== 1 ||
      value.collisionGroups.filter !== 1 ||
      value.solverGroups.membership !== 1 ||
      value.solverGroups.filter !== 1
    )
      throw Error('Unsupported PH08 clamp groups');
    const beamDensity = 2 / (2.4 * 0.2 * 0.2);
    const loadDensity = 1 / ((4 / 3) * 3.141592653589793 * 0.05 ** 3);
    if (sensor) throw Error('Unsupported PH08 clamp sensor');
    if (raw.kind === 'cuboid') {
      const extents = simulationVector(raw.halfExtentsMeters, 10);
      if (
        !simulationMatches(extents, profile === 'ph08-two-segment-cut-v1' ? 0.6 : 1.2, 0.1, 0.1) ||
        density !== beamDensity
      )
        throw Error('Unsupported PH08 clamp cuboid');
      shape = Object.freeze({ kind: 'cuboid', halfExtentsMeters: extents });
    } else if (
      raw.kind === 'ball' &&
      raw.radiusMeters === 0.05 &&
      (density === 0 || density === loadDensity)
    ) {
      shape = Object.freeze({ kind: 'ball', radiusMeters: 0.05 });
    } else {
      throw Error('Unsupported PH08 clamp collider');
    }
  }
  return Object.freeze({
    shape,
    localPositionMeters: p,
    densityKgPerM3: density,
    sensor,
    collisionGroups: simulationGroups(value.collisionGroups),
    solverGroups: simulationGroups(value.solverGroups),
  });
}

function simulationIsCube(d: iSimulationColliderDescriptor, x: number): boolean {
  return (
    !d.sensor &&
    d.densityKgPerM3 === 2 &&
    d.shape.kind === 'cuboid' &&
    simulationMatches(d.shape.halfExtentsMeters, 0.5, 0.5, 0.5) &&
    simulationMatches(d.localPositionMeters, x, 0, 0)
  );
}

function simulationIsBall(d: iSimulationColliderDescriptor, sensor: boolean, y: number): boolean {
  return (
    d.sensor === sensor &&
    d.densityKgPerM3 === (sensor ? 0 : 2) &&
    d.shape.kind === 'ball' &&
    d.shape.radiusMeters === 0.5 &&
    simulationMatches(d.localPositionMeters, 0, y, 0)
  );
}

function simulationBody(
  value: iSimulationBodyDescriptor,
  profile: tSimulationProfile,
): iSimulationBodyDescriptor {
  const kind = value.kind;
  if (kind !== 'fixed' && kind !== 'dynamic') throw Error('Unsupported simulation body kind');
  const positionMeters = simulationVector(value.positionMeters, 100);
  const linearVelocityMetersPerSecond = simulationVector(value.linearVelocityMetersPerSecond, 10);
  const gravityScale = value.gravityScale;
  const canSleep = geometryBoolean(value.canSleep);
  if (gravityScale !== 0 && gravityScale !== 0.5 && gravityScale !== 1)
    throw Error('Unsupported simulation gravity scale');
  const source = value.colliders;
  if (!geometryIsArray(source) || source.length === 0 || source.length > 8)
    throw Error('Invalid simulation collider count');
  const colliders: iSimulationColliderDescriptor[] = [];
  for (let i = 0; i < source.length; i++) {
    const child = source[i];
    if (!child) throw Error('Invalid simulation collider');
    colliders.push(simulationCollider(child, profile));
  }
  const first = colliders[0];
  if (!first) throw Error('Missing simulation collider');
  if (profile === 'ph03-simulation-v1') {
    const second = colliders[1];
    if (kind === 'fixed') {
      if (
        gravityScale !== 0 ||
        canSleep ||
        !simulationMatches(linearVelocityMetersPerSecond, 0, 0, 0) ||
        colliders.length !== 1 ||
        first.densityKgPerM3 !== 0 ||
        first.shape.kind !== 'cuboid' ||
        !simulationMatches(first.shape.halfExtentsMeters, 4, 0.5, 4) ||
        !simulationMatches(first.localPositionMeters, 0, 0, 0)
      )
        throw Error('Unsupported fixed simulation descriptor');
    } else {
      const single =
        colliders.length === 1 && (simulationIsCube(first, 0) || simulationIsBall(first, false, 0));
      const compound =
        colliders.length === 2 &&
        second !== undefined &&
        ((simulationIsCube(first, -1) && simulationIsCube(second, 1)) ||
          (simulationIsCube(first, 1) && simulationIsCube(second, -1)));
      const cubeWithSensor =
        colliders.length === 2 &&
        second !== undefined &&
        ((simulationIsCube(first, 0) && simulationIsBall(second, true, 2)) ||
          (simulationIsCube(second, 0) && simulationIsBall(first, true, 2)));
      if (!single && !compound && !cubeWithSensor)
        throw Error('Unsupported dynamic simulation descriptor');
    }
  } else if (kind === 'fixed') {
    const padPosition =
      simulationMatches(positionMeters, -0.1, 0.15, 0) ||
      simulationMatches(positionMeters, 0.8, -0.15, 0);
    if (
      !padPosition ||
      gravityScale !== 0 ||
      canSleep ||
      !simulationMatches(linearVelocityMetersPerSecond, 0, 0, 0) ||
      colliders.length !== 1 ||
      first.sensor ||
      first.densityKgPerM3 !== 0 ||
      first.shape.kind !== 'ball' ||
      first.shape.radiusMeters !== 0.05 ||
      !simulationMatches(first.localPositionMeters, 0, 0, 0)
    )
      throw Error('Unsupported PH08 clamp pad descriptor');
  } else {
    const half = (d: iSimulationColliderDescriptor, x: number): boolean =>
      d.shape.kind === 'cuboid' &&
      simulationMatches(d.shape.halfExtentsMeters, 0.6, 0.1, 0.1) &&
      d.densityKgPerM3 === 1 / (1.2 * 0.2 * 0.2) &&
      !d.sensor &&
      simulationMatches(d.localPositionMeters, x, 0, 0);
    const second = colliders[1];
    const splitBeam =
      profile === 'ph08-two-segment-cut-v1' &&
      colliders.length === 2 &&
      second !== undefined &&
      gravityScale === 1 &&
      !canSleep &&
      simulationMatches(positionMeters, 1, 0, 0) &&
      simulationMatches(linearVelocityMetersPerSecond, 0, 0, 0) &&
      ((half(first, -0.6) && half(second, 0.6)) || (half(first, 0.6) && half(second, -0.6)));
    const beam =
      profile !== 'ph08-two-segment-cut-v1' &&
      colliders.length === 1 &&
      gravityScale === 1 &&
      !canSleep &&
      simulationMatches(positionMeters, 1, 0, 0) &&
      simulationMatches(linearVelocityMetersPerSecond, 0, 0, 0) &&
      first.shape.kind === 'cuboid' &&
      simulationMatches(first.shape.halfExtentsMeters, 1.2, 0.1, 0.1) &&
      first.densityKgPerM3 === 2 / (2.4 * 0.2 * 0.2) &&
      !first.sensor &&
      simulationMatches(first.localPositionMeters, 0, 0, 0);
    const load =
      colliders.length === 1 &&
      gravityScale === 1 &&
      !canSleep &&
      simulationMatches(positionMeters, 2, 0.25, 0) &&
      simulationMatches(linearVelocityMetersPerSecond, 0, 0, 0) &&
      first.shape.kind === 'ball' &&
      first.shape.radiusMeters === 0.05 &&
      first.densityKgPerM3 === 1 / ((4 / 3) * 3.141592653589793 * 0.05 ** 3) &&
      !first.sensor &&
      simulationMatches(first.localPositionMeters, 0, 0, 0);
    if (!beam && !splitBeam && !load) throw Error('Unsupported PH08 clamp dynamic descriptor');
  }
  return Object.freeze({
    kind,
    positionMeters,
    linearVelocityMetersPerSecond,
    gravityScale,
    canSleep,
    colliders: Object.freeze(colliders),
  });
}

function simulationExpectedMass(
  descriptor: iSimulationBodyDescriptor,
  profile: tSimulationProfile,
): number {
  if (descriptor.kind !== 'dynamic') throw Error('Dynamic simulation mass required');
  let mass = 0;
  for (const child of descriptor.colliders) {
    if (child.sensor || child.densityKgPerM3 === 0) continue;
    if (profile === 'ph03-simulation-v1') {
      mass += child.shape.kind === 'ball' ? 1.0471975511965976 : 2;
    } else if (child.shape.kind === 'ball') {
      mass += (4 / 3) * 3.141592653589793 * child.shape.radiusMeters ** 3 * child.densityKgPerM3;
    } else {
      mass +=
        8 *
        child.shape.halfExtentsMeters.x *
        child.shape.halfExtentsMeters.y *
        child.shape.halfExtentsMeters.z *
        child.densityKgPerM3;
    }
  }
  return mass;
}

function simulationNativeCollider(d: iSimulationColliderDescriptor): RAPIER.ColliderDesc {
  const p = d.localPositionMeters;
  const shape = d.shape;
  const native =
    shape.kind === 'cuboid'
      ? RAPIER.ColliderDesc.cuboid(
          shape.halfExtentsMeters.x,
          shape.halfExtentsMeters.y,
          shape.halfExtentsMeters.z,
        )
      : RAPIER.ColliderDesc.ball(shape.radiusMeters);
  return native
    .setTranslation(p.x, p.y, p.z)
    .setDensity(d.densityKgPerM3)
    .setSensor(d.sensor)
    .setCollisionGroups(simulationPackedGroups(d.collisionGroups))
    .setSolverGroups(simulationPackedGroups(d.solverGroups))
    .setFriction(0)
    .setRestitution(0)
    .setActiveEvents(
      RAPIER.ActiveEvents.COLLISION_EVENTS | RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS,
    )
    .setContactForceEventThreshold(0);
}

function simulationNativePose(native: RAPIER.RigidBody): iGeometryPose {
  const p = simulationVector(native.translation());
  const q = native.rotation();
  const { x, y, z, w } = q;
  if (![x, y, z, w].every(Number.isFinite)) throw Error('Invalid simulation rotation');
  const norm = (x * x + y * y + z * z + w * w) ** 0.5;
  if (!Number.isFinite(norm) || norm < 0.999 || norm > 1.001)
    throw Error('Invalid simulation rotation norm');
  return Object.freeze({
    position: p,
    rotation: Object.freeze({ x: x / norm, y: y / norm, z: z / norm, w: w / norm }),
  });
}

function simulationReadState(
  native: RAPIER.RigidBody,
  descriptor: iSimulationBodyDescriptor,
  profile: tSimulationProfile,
): iSimulationBodyState {
  const common = {
    pose: simulationNativePose(native),
    linearVelocityMetersPerSecond: simulationVector(native.linvel()),
    angularVelocityRadiansPerSecond: simulationVector(native.angvel()),
    sleeping: geometryBoolean(native.isSleeping()),
  };
  if (descriptor.kind === 'fixed') return Object.freeze({ kind: 'fixed', ...common });
  const massKg = native.mass();
  const expected = simulationExpectedMass(descriptor, profile);
  const tolerance = 0.00001 + 0.0001 * expected;
  if (!Number.isFinite(massKg) || massKg < expected - tolerance || massKg > expected + tolerance)
    throw Error('Invalid simulation mass');
  const localComMeters = simulationVector(native.localCom());
  if (simulationNorm(localComMeters) > 0.0004) throw Error('Invalid simulation center of mass');
  return Object.freeze({ kind: 'dynamic', ...common, massKg, localComMeters });
}

interface iSimulationBodyEntry {
  readonly native: RAPIER.RigidBody;
  readonly descriptor: iSimulationBodyDescriptor;
}
interface iSimulationColliderEntry {
  readonly native: RAPIER.Collider;
  readonly body: iSimulationBodyRef;
  readonly descriptor: iSimulationColliderDescriptor;
}

function simulationVerifyConfig(world: RAPIER.World, config: iSimulationConfig): void {
  const gravity = world.gravity;
  const expected = config.baseGravityMetersPerSecondSquared;
  const dt = 1 / (60 * config.substeps);
  if (
    !Number.isFinite(world.timestep) ||
    world.timestep < dt - 0.00000001 ||
    world.timestep > dt + 0.00000001 ||
    !simulationMatches(gravity, expected.x, expected.y, expected.z) ||
    world.numSolverIterations !== 4 ||
    world.maxCcdSubsteps !== 1
  )
    throw Error('Native simulation config mismatch');
}

// Both resources are independently owned. Attempt each release at most once.
function simulationRelease(world: RAPIER.World, queue: RAPIER.EventQueue | undefined): void {
  let failed = false;
  if (queue !== undefined) {
    try {
      queue.free();
    } catch {
      failed = true;
    }
  }
  try {
    world.free();
  } catch {
    failed = true;
  }
  if (failed) throw Error('Simulation resource disposal failed');
}

function createSimulationRegistry(
  world: RAPIER.World,
  queue: RAPIER.EventQueue,
  config: iSimulationConfig,
  profile: tSimulationProfile,
): iPhysicsSimulationWorld {
  function verifyProfileTopology(): void {
    if (profile === 'ph03-simulation-v1') return;
    if (bodies.size !== 4 || colliders.size !== (profile === 'ph08-two-segment-cut-v1' ? 5 : 4))
      throw Error('PH08 clamp topology count');
    const descriptors = [...bodies.values()].map((entry) => entry.descriptor);
    const top = descriptors.filter(
      (d) => d.kind === 'fixed' && simulationMatches(d.positionMeters, -0.1, 0.15, 0),
    );
    const bottom = descriptors.filter(
      (d) => d.kind === 'fixed' && simulationMatches(d.positionMeters, 0.8, -0.15, 0),
    );
    const beam = descriptors.filter(
      (d) => d.kind === 'dynamic' && simulationMatches(d.positionMeters, 1, 0, 0),
    );
    const load = descriptors.filter(
      (d) => d.kind === 'dynamic' && simulationMatches(d.positionMeters, 2, 0.25, 0),
    );
    if (top.length !== 1 || bottom.length !== 1 || beam.length !== 1 || load.length !== 1)
      throw Error('PH08 clamp topology roles');
  }

  let state: 'ready' | 'faulted' | 'disposed' = 'ready';
  let stepIndex = 0;
  const bodies = new Map<iSimulationBodyRef, iSimulationBodyEntry>();
  const colliders = new Map<iSimulationColliderRef, iSimulationColliderEntry>();
  const colliderHandles = new Map<number, iSimulationColliderRef>();

  function live(): void {
    if (state !== 'ready') throw Error('Simulation world not ready');
  }
  function bodyEntry(ref: iSimulationBodyRef): iSimulationBodyEntry {
    live();
    const entry = bodies.get(ref);
    if (!entry) throw Error('Invalid simulation body reference');
    return entry;
  }
  function dynamicEntry(ref: iSimulationBodyRef): iSimulationBodyEntry {
    const entry = bodyEntry(ref);
    if (entry.descriptor.kind !== 'dynamic') throw Error('Dynamic simulation body required');
    return entry;
  }
  function checked<T>(operation: () => T): T {
    try {
      return operation();
    } catch {
      state = 'faulted';
      throw Error('Simulation world integrity fault');
    }
  }
  function expectedHooks(owner: iSimulationBodyEntry): RAPIER.ActiveHooks {
    return (profile === 'ph08-two-pad-clamp-filter-v1' || profile === 'ph08-two-segment-cut-v1') &&
      owner.descriptor.kind === 'dynamic' &&
      simulationMatches(owner.descriptor.positionMeters, 1, 0, 0)
      ? RAPIER.ActiveHooks.FILTER_CONTACT_PAIRS
      : RAPIER.ActiveHooks.NONE;
  }
  function verify(): void {
    simulationVerifyConfig(world, config);
    if (
      world.bodies.len() !== bodies.size ||
      world.colliders.len() !== colliders.size ||
      colliderHandles.size !== colliders.size ||
      world.impulseJoints.len() !== 0 ||
      world.multibodyJoints.len() !== 0
    )
      throw Error('Simulation registry count mismatch');
    const handles = new Set<number>();
    for (const entry of bodies.values()) {
      const n = entry.native;
      const d = entry.descriptor;
      if (
        !n.isValid() ||
        !Number.isFinite(n.handle) ||
        handles.has(n.handle) ||
        (d.kind === 'fixed' ? !n.isFixed() : !n.isDynamic()) ||
        n.gravityScale() !== d.gravityScale
      )
        throw Error('Simulation body integrity');
      handles.add(n.handle);
      simulationReadState(n, d, profile);
    }
    for (const [ref, entry] of colliders) {
      const n = entry.native;
      const d = entry.descriptor;
      const owner = bodies.get(entry.body);
      if (
        !owner ||
        !n.isValid() ||
        !Number.isFinite(n.handle) ||
        colliderHandles.get(n.handle) !== ref ||
        n.parent()?.handle !== owner.native.handle ||
        n.isSensor() !== d.sensor ||
        n.collisionGroups() !== simulationPackedGroups(d.collisionGroups) ||
        n.solverGroups() !== simulationPackedGroups(d.solverGroups) ||
        ((profile === 'ph08-two-pad-clamp-filter-v1' || profile === 'ph08-two-segment-cut-v1') &&
          n.activeHooks() !== expectedHooks(owner))
      )
        throw Error('Simulation collider integrity');
    }
  }
  function pair(a: number, b: number): readonly [iSimulationColliderRef, iSimulationColliderRef] {
    const ar = colliderHandles.get(a),
      br = colliderHandles.get(b);
    if (!ar || !br || ar === br) throw Error('Unmapped simulation collider pair');
    return Object.freeze([ar, br] as const);
  }
  function attach(
    body: iSimulationBodyRef,
    owner: iSimulationBodyEntry,
    descriptor: iSimulationColliderDescriptor,
  ): iSimulationColliderRef {
    const nativeDescriptor = simulationNativeCollider(descriptor);
    if (profile === 'ph08-two-pad-clamp-filter-v1' || profile === 'ph08-two-segment-cut-v1')
      nativeDescriptor.setActiveHooks(expectedHooks(owner));
    const native = world.createCollider(nativeDescriptor, owner.native);
    if (!Number.isFinite(native.handle) || colliderHandles.has(native.handle))
      throw Error('Invalid simulation collider handle');
    const ref: iSimulationColliderRef = Object.freeze({ kind: 'simulation-collider' });
    colliders.set(ref, { native, body, descriptor });
    colliderHandles.set(native.handle, ref);
    return ref;
  }
  const lifecycle: iPhysicsSimulationWorld = {
    status() {
      return state;
    },
    config() {
      live();
      return checked(() => {
        simulationVerifyConfig(world, config);
        return config;
      });
    },
    counts() {
      live();
      return checked(() => {
        verify();
        return Object.freeze({ bodies: bodies.size, colliders: colliders.size });
      });
    },
    createBody(value) {
      live();
      if (stepIndex !== 0 || bodies.size >= 32)
        throw Error('Simulation topology closed or body capacity reached');
      const descriptor = simulationBody(value, profile);
      if (
        profile !== 'ph03-simulation-v1' &&
        (bodies.size >= 4 ||
          [...bodies.values()].some((entry) =>
            simulationMatches(
              entry.descriptor.positionMeters,
              descriptor.positionMeters.x,
              descriptor.positionMeters.y,
              descriptor.positionMeters.z,
            ),
          ))
      )
        throw Error('Duplicate or excess PH08 clamp body');
      if (colliders.size + descriptor.colliders.length > 64)
        throw Error('Simulation collider capacity reached');
      return checked(() => {
        verify();
        const p = descriptor.positionMeters;
        const v = descriptor.linearVelocityMetersPerSecond;
        const nativeDescriptor =
          descriptor.kind === 'fixed'
            ? RAPIER.RigidBodyDesc.fixed().setTranslation(p.x, p.y, p.z).setGravityScale(0)
            : RAPIER.RigidBodyDesc.dynamic()
                .setTranslation(p.x, p.y, p.z)
                .setLinvel(v.x, v.y, v.z)
                .setLinearDamping(0)
                .setAngularDamping(0)
                .setGravityScale(descriptor.gravityScale)
                .setCanSleep(descriptor.canSleep);
        const native = world.createRigidBody(nativeDescriptor);
        const body: iSimulationBodyRef = Object.freeze({ kind: 'simulation-body' });
        const owner: iSimulationBodyEntry = { native, descriptor };
        bodies.set(body, owner);
        const refs = descriptor.colliders.map((child) => attach(body, owner, child));
        if (descriptor.kind === 'dynamic') native.recomputeMassPropertiesFromColliders();
        verify();
        return Object.freeze({ body, colliders: Object.freeze(refs) });
      });
    },
    readBodyState(body) {
      const entry = bodyEntry(body);
      return checked(() => {
        verify();
        return simulationReadState(entry.native, entry.descriptor, profile);
      });
    },
    replaceContinuousEffects(body, forceNewtons, torqueNewtonMeters, wake) {
      if (profile !== 'ph03-simulation-v1')
        throw Error('PH08 clamp profile does not accept external force or torque');
      const entry = dynamicEntry(body);
      const force = simulationVector(forceNewtons, 100);
      const torque = simulationVector(torqueNewtonMeters, 100);
      const shouldWake = geometryBoolean(wake);
      checked(() => {
        verify();
        const native = entry.native;
        native.resetForces(false);
        native.resetTorques(false);
        native.addForce(force, shouldWake);
        native.addTorque(torque, shouldWake);
        simulationVerifyEffect(native.userForce(), force);
        simulationVerifyEffect(native.userTorque(), torque);
        verify();
      });
    },
    applyImpulse(body, impulseNewtonSeconds, wake) {
      if (profile !== 'ph03-simulation-v1')
        throw Error('PH08 clamp profile does not accept external impulses');
      const entry = dynamicEntry(body);
      const impulse = simulationVector(impulseNewtonSeconds, 20);
      const shouldWake = geometryBoolean(wake);
      checked(() => {
        verify();
        entry.native.applyImpulse(impulse, shouldWake);
        verify();
      });
    },
    sleep(body) {
      const entry = dynamicEntry(body);
      if (!entry.descriptor.canSleep) throw Error('Simulation body cannot sleep');
      checked(() => {
        verify();
        entry.native.sleep();
        if (!entry.native.isSleeping()) throw Error('Native simulation sleep failed');
        verify();
      });
    },
    setBodyTranslationAndLinearVelocity(body, positionMeters, velocityMetersPerSecond, wake) {
      if (profile !== 'ph03-simulation-v1')
        throw Error('PH08 clamp profile does not accept state overrides');
      const entry = dynamicEntry(body);
      const position = simulationVector(positionMeters, 100);
      const velocity = simulationVector(velocityMetersPerSecond, 10);
      const shouldWake = geometryBoolean(wake);
      checked(() => {
        verify();
        entry.native.setTranslation(position, shouldWake);
        entry.native.setLinvel(velocity, shouldWake);
        verify();
      });
    },
    step() {
      live();
      if (stepIndex === Number.MAX_SAFE_INTEGER) throw Error('Simulation step index overflow');
      verifyProfileTopology();
      return checked(() => {
        verify();
        if (profile === 'ph08-two-segment-cut-v1') {
          // Freeze exact allowed pairs before crossing the native callback boundary.
          const roles = new Map<string, number>();
          for (const entry of colliders.values()) {
            const owner = bodies.get(entry.body);
            if (!owner) throw Error('Missing PH08 segment owner');
            const p = owner.descriptor.positionMeters;
            const x = entry.descriptor.localPositionMeters.x;
            const role = simulationMatches(p, 1, 0, 0)
              ? x === -0.6
                ? 'left'
                : 'right'
              : simulationMatches(p, -0.1, 0.15, 0)
                ? 'top'
                : simulationMatches(p, 0.8, -0.15, 0)
                  ? 'bottom'
                  : 'load';
            if (roles.has(role)) throw Error('Duplicate PH08 segment role');
            roles.set(role, entry.native.handle);
          }
          const left = roles.get('left'),
            right = roles.get('right');
          const top = roles.get('top'),
            bottom = roles.get('bottom'),
            load = roles.get('load');
          if (
            roles.size !== 5 ||
            left === undefined ||
            right === undefined ||
            top === undefined ||
            bottom === undefined ||
            load === undefined
          )
            throw Error('Invalid PH08 segment topology');
          let rejected = false;
          let calls = 0;
          world.step(queue, {
            filterContactPair(a, b) {
              calls++;
              if (
                (a === left && (b === top || b === bottom)) ||
                (b === left && (a === top || a === bottom)) ||
                (a === right && b === load) ||
                (b === right && a === load)
              )
                return RAPIER.SolverFlags.COMPUTE_IMPULSE;
              rejected = true;
              return null;
            },
            filterIntersectionPair() {
              rejected = true;
              return false;
            },
          });
          if (rejected || calls === 0) throw Error('Invalid PH08 segment callback');
        } else if (profile === 'ph08-two-pad-clamp-filter-v1') {
          const beamHandles = new Set<number>();
          const otherHandles = new Set<number>();
          for (const entry of colliders.values()) {
            const owner = bodies.get(entry.body);
            if (!owner) throw Error('Missing PH08 filter owner');
            const handles =
              expectedHooks(owner) === RAPIER.ActiveHooks.FILTER_CONTACT_PAIRS
                ? beamHandles
                : otherHandles;
            handles.add(entry.native.handle);
          }
          if (beamHandles.size !== 1 || otherHandles.size !== 3)
            throw Error('Invalid PH08 filter topology');
          let rejected = false;
          let calls = 0;
          world.step(queue, {
            filterContactPair(a, b) {
              calls++;
              if (
                (beamHandles.has(a) && otherHandles.has(b)) ||
                (beamHandles.has(b) && otherHandles.has(a))
              )
                return RAPIER.SolverFlags.COMPUTE_IMPULSE;
              rejected = true;
              return null;
            },
            filterIntersectionPair() {
              rejected = true;
              return false;
            },
          });
          if (rejected || calls === 0) throw Error('Invalid PH08 filter callback');
        } else {
          world.step(queue);
        }
        verify();
        const next = stepIndex + 1;
        const observation = simulationObserve(world, queue, colliders, pair, next);
        stepIndex = next;
        return observation;
      });
    },
    dispose() {
      if (state === 'disposed') return;
      state = 'disposed';
      try {
        simulationRelease(world, queue);
      } finally {
        bodies.clear();
        colliders.clear();
        colliderHandles.clear();
      }
    },
  };
  return Object.freeze(lifecycle);
}

function simulationVerifyEffect(actual: iGeometryVector, expected: iGeometryVector): void {
  const value = simulationVector(actual);
  const delta = {
    x: value.x - expected.x,
    y: value.y - expected.y,
    z: value.z - expected.z,
  };
  if (simulationNorm(delta) > 0.0001 + 0.001 * simulationNorm(expected))
    throw Error('Native simulation effect mismatch');
}

export function createOwnedSimulationWorld(
  value: iSimulationConfig,
  profile:
    | 'ph03-simulation-v1'
    | 'ph08-two-pad-clamp-v2'
    | 'ph08-two-pad-clamp-filter-v1'
    | 'ph08-two-segment-cut-v1' = 'ph03-simulation-v1',
): iPhysicsSimulationWorld {
  if (readiness !== 'ready') throw Error('Physics runtime not ready');
  if (
    profile !== 'ph03-simulation-v1' &&
    profile !== 'ph08-two-pad-clamp-v2' &&
    profile !== 'ph08-two-pad-clamp-filter-v1' &&
    profile !== 'ph08-two-segment-cut-v1'
  )
    throw Error('Unsupported simulation physics profile');
  const config = simulationConfig(value, profile);
  const world = new RAPIER.World({ ...config.baseGravityMetersPerSecondSquared });
  let queue: RAPIER.EventQueue | undefined;
  try {
    world.timestep = 1 / (60 * config.substeps);
    simulationVerifyConfig(world, config);
    queue = new RAPIER.EventQueue(false);
    return createSimulationRegistry(world, queue, config, profile);
  } catch {
    try {
      simulationRelease(world, queue);
    } catch {
      throw Error('Simulation world acquisition and cleanup failed');
    }
    throw Error('Simulation world acquisition failed');
  }
}

const simulationObservationLimit = 64;

function simulationNonnegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) throw Error('Invalid simulation magnitude');
  return value;
}

function simulationContactCount(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0 || value > simulationObservationLimit)
    throw Error('Invalid simulation contact count');
  return value;
}

function simulationRequiredPoint(value: iGeometryVector | null): iGeometryVector {
  if (value === null || value === undefined) throw Error('Missing simulation contact point');
  return simulationVector(value);
}

function simulationUnitDirection(value: iGeometryVector, allowZero = false): iGeometryVector {
  const result = simulationVector(value);
  const norm = simulationNorm(result);
  if (!(allowZero && norm === 0) && (!Number.isFinite(norm) || norm < 0.999 || norm > 1.001))
    throw Error('Invalid simulation contact direction');
  return result;
}

function simulationObserve(
  world: RAPIER.World,
  queue: RAPIER.EventQueue,
  colliders: ReadonlyMap<iSimulationColliderRef, iSimulationColliderEntry>,
  pair: (a: number, b: number) => readonly [iSimulationColliderRef, iSimulationColliderRef],
  stepIndex: number,
): iSimulationStepObservation {
  const collisions: iSimulationCollisionObservation[] = [];
  const forces: iSimulationForceObservation[] = [];
  const manifolds: iSimulationManifoldObservation[] = [];
  const dtSeconds = world.timestep;
  if (
    !Number.isFinite(dtSeconds) ||
    dtSeconds <= 0 ||
    !Number.isSafeInteger(stepIndex) ||
    stepIndex <= 0
  )
    throw Error('Invalid simulation observation sample');
  let failed = false;
  let geometricPoints = 0;
  let solverPoints = 0;

  // Native callback values are borrowed. Never propagate extraction errors through
  // a native callback or retain a native event/manifold/vector wrapper.
  function extract(operation: () => void): void {
    if (failed) return;
    try {
      operation();
    } catch {
      failed = true;
    }
  }

  queue.drainCollisionEvents((a, b, started) => {
    extract(() => {
      if (collisions.length >= simulationObservationLimit)
        throw Error('Simulation collision observation overflow');
      collisions.push(Object.freeze({ pair: pair(a, b), started: geometryBoolean(started) }));
    });
  });
  queue.drainContactForceEvents((event) => {
    extract(() => {
      if (forces.length >= simulationObservationLimit)
        throw Error('Simulation force observation overflow');
      const refs = pair(event.collider1(), event.collider2());
      const totalForceNewtons = simulationVector(event.totalForce());
      const totalForceMagnitudeNewtons = simulationNonnegative(event.totalForceMagnitude());
      const maxForceMagnitudeNewtons = simulationNonnegative(event.maxForceMagnitude());
      const maxForceDirectionWorld = simulationUnitDirection(
        event.maxForceDirection(),
        maxForceMagnitudeNewtons === 0,
      );
      forces.push(
        Object.freeze({
          pair: refs,
          totalForceNewtons,
          totalForceMagnitudeNewtons,
          maxForceDirectionWorld,
          maxForceMagnitudeNewtons,
        }),
      );
    });
  });
  if (failed) throw Error('Simulation event extraction failed');

  // Canonical manifold pair order follows registry insertion order, not native
  // event order. Geometry and solver points remain independent arrays.
  const entries = [...colliders.values()];
  for (let i = 0; i < entries.length; i++) {
    const a = entries[i];
    if (!a) throw Error('Simulation collider registry entry missing');
    if (a.descriptor.sensor) continue;
    for (let j = i + 1; j < entries.length; j++) {
      const b = entries[j];
      if (!b) throw Error('Simulation collider registry entry missing');
      if (b.descriptor.sensor || a.body === b.body) continue;
      world.contactPair(a.native, b.native, (manifold, flipped) => {
        extract(() => {
          const reversed = geometryBoolean(flipped);
          const count = simulationContactCount(manifold.numContacts());
          const solverCount = simulationContactCount(manifold.numSolverContacts());
          if (count === 0 && solverCount === 0) return;
          if (
            manifolds.length >= simulationObservationLimit ||
            geometricPoints + count > simulationObservationLimit ||
            solverPoints + solverCount > simulationObservationLimit
          )
            throw Error('Simulation manifold observation overflow');
          const rawNormal = simulationUnitDirection(manifold.normal());
          const normalWorld = reversed
            ? simulationVector({ x: -rawNormal.x, y: -rawNormal.y, z: -rawNormal.z })
            : rawNormal;
          const points: iSimulationManifoldObservation['points'][number][] = [];
          const solverPointsWorldMeters: iGeometryVector[] = [];
          for (let k = 0; k < count; k++) {
            const first = simulationRequiredPoint(manifold.localContactPoint1(k));
            const second = simulationRequiredPoint(manifold.localContactPoint2(k));
            points.push(
              Object.freeze({
                localPointAMeters: reversed ? second : first,
                localPointBMeters: reversed ? first : second,
                contactImpulseNewtonSeconds: simulationNonnegative(manifold.contactImpulse(k)),
              }),
            );
          }
          for (let k = 0; k < solverCount; k++) {
            solverPointsWorldMeters.push(simulationRequiredPoint(manifold.solverContactPoint(k)));
          }
          manifolds.push(
            Object.freeze({
              pair: pair(a.native.handle, b.native.handle),
              normalWorld,
              points: Object.freeze(points),
              solverPointsWorldMeters: Object.freeze(solverPointsWorldMeters),
            }),
          );
          geometricPoints += count;
          solverPoints += solverCount;
        });
      });
      if (failed) throw Error('Simulation manifold extraction failed');
    }
  }
  return Object.freeze({
    stepIndex,
    dtSeconds,
    collisions: Object.freeze(collisions),
    forces: Object.freeze(forces),
    manifolds: Object.freeze(manifolds),
  });
}

// PH04 unapproved private structural mirror for the passive joint draft.
export interface iPassiveJointConfig {
  readonly substeps: 1 | 2 | 4;
}
export interface iPassiveBodyRef {
  readonly kind: 'passive-body';
}
export interface iPassiveColliderRef {
  readonly kind: 'passive-collider';
}
export interface iPassiveJointRef {
  readonly kind: 'passive-joint';
}
export interface iPassiveBodyDescriptor {
  readonly kind: 'fixed' | 'dynamic';
  readonly pose: iGeometryPose;
  readonly linearVelocityMetersPerSecond: iGeometryVector;
  readonly angularVelocityRadiansPerSecond: iGeometryVector;
}
export type iPassiveJointDescriptor = {
  readonly bodyA: iPassiveBodyRef;
  readonly bodyB: iPassiveBodyRef;
  readonly bodyFromJointA: iGeometryPose;
  readonly bodyFromJointB: iGeometryPose;
  readonly contactsEnabled: false;
} & (
  | {
      readonly kind: 'revolute';
      readonly limits: {
        readonly minRadians: -0.2;
        readonly maxRadians: 0.3;
      };
    }
  | {
      readonly kind: 'prismatic';
      readonly limits: {
        readonly minMeters: -0.2;
        readonly maxMeters: 0.3;
      };
    }
);
export interface iPassiveBodyState {
  readonly kind: 'fixed' | 'dynamic';
  readonly pose: iGeometryPose;
  readonly linearVelocityMetersPerSecond: iGeometryVector;
  readonly angularVelocityRadiansPerSecond: iGeometryVector;
}
export interface iPassiveJointState {
  readonly descriptor: iPassiveJointDescriptor;
  readonly worldFromJointA: iGeometryPose;
  readonly worldFromJointB: iGeometryPose;
  readonly relativeRotationAFromB: iGeometryQuaternion;
  readonly axialSeparationMeters: number;
  readonly transverseSeparationMeters: number;
  readonly axisChordError: number;
  readonly relativeAngularRateRadiansPerSecond: number;
  readonly relativeAnchorRateMetersPerSecond: number;
}
export interface iPassiveStepObservation {
  readonly stepIndex: number;
  readonly dtSeconds: number;
}
export interface iPhysicsPassiveJointWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  config(): iPassiveJointConfig;
  counts(): { readonly bodies: number; readonly colliders: number; readonly joints: number };
  createBody(descriptor: iPassiveBodyDescriptor): {
    readonly body: iPassiveBodyRef;
    readonly collider: iPassiveColliderRef | null;
  };
  readBodyState(body: iPassiveBodyRef): iPassiveBodyState;
  createJoint(descriptor: iPassiveJointDescriptor): iPassiveJointRef;
  readJointState(joint: iPassiveJointRef): iPassiveJointState;
  removeJoint(joint: iPassiveJointRef): void;
  removeBody(body: iPassiveBodyRef): void;
  step(): iPassiveStepObservation;
  dispose(): void;
}

// PH04 draft input admission and neutral frame arithmetic. No native mutation.
// Own-key checks are for plain data inputs, not hostile accessor/proxy isolation.
function passiveKeys(value: object, expected: readonly string[]): void {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Reflect.ownKeys(value).length !== expected.length ||
    expected.some((key) => !Object.hasOwn(value, key))
  )
    throw Error('Invalid passive value shape');
}

function passiveConfig(value: iPassiveJointConfig): iPassiveJointConfig {
  try {
    passiveKeys(value, ['substeps']);
    const { substeps } = value;
    if (substeps !== 1 && substeps !== 2 && substeps !== 4) throw Error('Invalid passive substeps');
    return Object.freeze({ substeps });
  } catch {
    throw Error('Invalid passive config');
  }
}

function passiveVector(value: iGeometryVector, cap: number): iGeometryVector {
  passiveKeys(value, ['x', 'y', 'z']);
  return simulationVector(value, cap);
}

function passiveQuaternion(value: iGeometryQuaternion): iGeometryQuaternion {
  passiveKeys(value, ['x', 'y', 'z', 'w']);
  return Object.freeze(geometryQuaternion(value));
}

function passivePose(value: iGeometryPose, cap: number): iGeometryPose {
  passiveKeys(value, ['position', 'rotation']);
  const { position, rotation } = value;
  return Object.freeze({
    position: passiveVector(position, cap),
    rotation: passiveQuaternion(rotation),
  });
}

function passiveBody(value: iPassiveBodyDescriptor): iPassiveBodyDescriptor {
  try {
    passiveKeys(value, [
      'kind',
      'pose',
      'linearVelocityMetersPerSecond',
      'angularVelocityRadiansPerSecond',
    ]);
    const { kind, pose, linearVelocityMetersPerSecond, angularVelocityRadiansPerSecond } = value;
    if (kind !== 'fixed' && kind !== 'dynamic') throw Error('Invalid passive body kind');
    const linear = passiveVector(linearVelocityMetersPerSecond, 0.2);
    const angular = passiveVector(angularVelocityRadiansPerSecond, 0.2);
    // Compare squared norms directly; a square root can round an excess down.
    const rateSquaredLimit = 0.2 * 0.2;
    if (
      passiveDot(linear, linear) > rateSquaredLimit ||
      passiveDot(angular, angular) > rateSquaredLimit
    )
      throw Error('Invalid passive initial rate');
    if (
      kind === 'fixed' &&
      (!simulationMatches(linear, 0, 0, 0) || !simulationMatches(angular, 0, 0, 0))
    )
      throw Error('Invalid passive fixed rate');
    return Object.freeze({
      kind,
      pose: passivePose(pose, 10),
      linearVelocityMetersPerSecond: linear,
      angularVelocityRadiansPerSecond: angular,
    });
  } catch {
    throw Error('Invalid passive body descriptor');
  }
}

function passiveJoint(value: iPassiveJointDescriptor): iPassiveJointDescriptor {
  try {
    passiveKeys(value, [
      'kind',
      'bodyA',
      'bodyB',
      'bodyFromJointA',
      'bodyFromJointB',
      'contactsEnabled',
      'limits',
    ]);
    const { kind, bodyA, bodyB, bodyFromJointA, bodyFromJointB, contactsEnabled, limits } = value;
    if (contactsEnabled !== false) throw Error('Invalid passive contacts');
    const a = passivePose(bodyFromJointA, 10);
    const b = passivePose(bodyFromJointB, 10);
    if (passiveDot(a.position, a.position) > 25 || passiveDot(b.position, b.position) > 25)
      throw Error('Invalid passive anchor');
    const shared = { bodyA, bodyB, bodyFromJointA: a, bodyFromJointB: b, contactsEnabled };
    if (kind === 'revolute') {
      passiveKeys(limits, ['minRadians', 'maxRadians']);
      const { minRadians, maxRadians } = limits;
      if (minRadians !== -0.2 || maxRadians !== 0.3) throw Error('Invalid passive limits');
      return Object.freeze({ ...shared, kind, limits: Object.freeze({ minRadians, maxRadians }) });
    }
    if (kind === 'prismatic') {
      passiveKeys(limits, ['minMeters', 'maxMeters']);
      const { minMeters, maxMeters } = limits;
      if (minMeters !== -0.2 || maxMeters !== 0.3) throw Error('Invalid passive limits');
      return Object.freeze({ ...shared, kind, limits: Object.freeze({ minMeters, maxMeters }) });
    }
    throw Error('Invalid passive joint kind');
  } catch {
    throw Error('Invalid passive joint descriptor');
  }
}

function passiveDot(a: iGeometryVector, b: iGeometryVector): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function passiveSubtract(a: iGeometryVector, b: iGeometryVector): iGeometryVector {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function passiveCross(a: iGeometryVector, b: iGeometryVector): iGeometryVector {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

function passiveProduct(a: iGeometryQuaternion, b: iGeometryQuaternion): iGeometryQuaternion {
  return Object.freeze(
    geometryQuaternion({
      x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
      y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
      z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
      w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    }),
  );
}

function passiveCompose(parent: iGeometryPose, local: iGeometryPose): iGeometryPose {
  return Object.freeze({
    position: Object.freeze(geometryComposePosition(parent, local)),
    rotation: passiveProduct(parent.rotation, local.rotation),
  });
}

function passiveFrameCompatible(a: iGeometryPose, b: iGeometryPose): boolean {
  const qa = a.rotation;
  const qb = b.rotation;
  const sign = qa.x * qb.x + qa.y * qb.y + qa.z * qb.z + qa.w * qb.w < 0 ? -1 : 1;
  const dx = qa.x - sign * qb.x;
  const dy = qa.y - sign * qb.y;
  const dz = qa.z - sign * qb.z;
  const dw = qa.w - sign * qb.w;
  return (
    simulationNorm(passiveSubtract(a.position, b.position)) <= 1e-5 &&
    (dx * dx + dy * dy + dz * dz + dw * dw) ** 0.5 <= 0.00049
  );
}

function passiveAdd(a: iGeometryVector, b: iGeometryVector): iGeometryVector {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function passiveScale(value: iGeometryVector, scalar: number): iGeometryVector {
  return { x: value.x * scalar, y: value.y * scalar, z: value.z * scalar };
}

function passiveConjugate(value: iGeometryQuaternion): iGeometryQuaternion {
  return { x: -value.x, y: -value.y, z: -value.z, w: value.w };
}

function passiveQuaternionChord(a: iGeometryQuaternion, b: iGeometryQuaternion): number {
  const sign = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w < 0 ? -1 : 1;
  const dx = a.x - sign * b.x;
  const dy = a.y - sign * b.y;
  const dz = a.z - sign * b.z;
  const dw = a.w - sign * b.w;
  return (dx * dx + dy * dy + dz * dz + dw * dw) ** 0.5;
}

// Native readback is not a user descriptor: copy only the supported numeric fields.
function passiveNativePose(
  position: iGeometryVector,
  rotation: iGeometryQuaternion,
): iGeometryPose {
  return Object.freeze({
    position: simulationVector(position, 100),
    rotation: Object.freeze(geometryQuaternion(rotation)),
  });
}

function passiveVerifyConfig(passiveWorld: RAPIER.World, config: iPassiveJointConfig): void {
  const dt = 1 / (60 * config.substeps);
  if (
    !Number.isFinite(passiveWorld.timestep) ||
    passiveWorld.timestep < dt - 1e-8 ||
    passiveWorld.timestep > dt + 1e-8 ||
    !simulationMatches(passiveWorld.gravity, 0, 0, 0) ||
    passiveWorld.numSolverIterations !== 4 ||
    passiveWorld.maxCcdSubsteps !== 1
  )
    throw Error('Native passive config mismatch');
}

function passiveReadBody(
  nativeBody: RAPIER.RigidBody,
  kind: iPassiveBodyDescriptor['kind'],
): iPassiveBodyState {
  if (
    !nativeBody.isValid() ||
    (kind === 'fixed' && (!nativeBody.isFixed() || nativeBody.numColliders() !== 0)) ||
    (kind === 'dynamic' && (!nativeBody.isDynamic() || nativeBody.numColliders() !== 1))
  )
    throw Error('Native passive body mismatch');
  if (kind === 'dynamic') {
    const mass = nativeBody.mass();
    if (
      !Number.isFinite(mass) ||
      mass < 2 - 0.00021 ||
      mass > 2 + 0.00021 ||
      simulationNorm(simulationVector(nativeBody.localCom(), 100)) > 1e-6
    )
      throw Error('Native passive mass mismatch');
  }
  const linear = simulationVector(nativeBody.linvel(), 100);
  const angular = simulationVector(nativeBody.angvel(), 100);
  if (
    kind === 'fixed' &&
    (!simulationMatches(linear, 0, 0, 0) || !simulationMatches(angular, 0, 0, 0))
  )
    throw Error('Native passive fixed rate mismatch');
  return Object.freeze({
    kind,
    pose: passiveNativePose(nativeBody.translation(), nativeBody.rotation()),
    linearVelocityMetersPerSecond: linear,
    angularVelocityRadiansPerSecond: angular,
  });
}

type tPassiveNativeJoint = RAPIER.RevoluteImpulseJoint | RAPIER.PrismaticImpulseJoint;

function passiveReadLocalFrame(
  position: iGeometryVector,
  rotation: iGeometryQuaternion,
  expected: iGeometryPose,
): iGeometryPose {
  const observed = passiveNativePose(position, rotation);
  if (
    simulationNorm(passiveSubtract(observed.position, expected.position)) > 1e-6 ||
    passiveQuaternionChord(observed.rotation, expected.rotation) > 1e-6
  )
    throw Error('Native passive local frame mismatch');
  return observed;
}

function passivePointVelocity(
  state: iPassiveBodyState,
  point: iGeometryVector,
  com: iGeometryVector,
): iGeometryVector {
  return passiveAdd(
    state.linearVelocityMetersPerSecond,
    passiveCross(state.angularVelocityRadiansPerSecond, passiveSubtract(point, com)),
  );
}

function passiveReadJoint(
  nativeJoint: tPassiveNativeJoint,
  descriptor: iPassiveJointDescriptor,
  nativeA: RAPIER.RigidBody,
  nativeB: RAPIER.RigidBody,
  stateA: iPassiveBodyState,
  stateB: iPassiveBodyState,
): iPassiveJointState {
  const expectedType =
    descriptor.kind === 'revolute' ? RAPIER.JointType.Revolute : RAPIER.JointType.Prismatic;
  if (
    !nativeJoint.isValid() ||
    nativeJoint.type() !== expectedType ||
    nativeJoint.body1().handle !== nativeA.handle ||
    nativeJoint.body2().handle !== nativeB.handle ||
    nativeJoint.contactsEnabled() !== false ||
    nativeJoint.limitsEnabled() !== true
  )
    throw Error('Native passive joint association mismatch');
  const min = nativeJoint.limitsMin();
  const max = nativeJoint.limitsMax();
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min < -0.2 - 1e-6 ||
    min > -0.2 + 1e-6 ||
    max < 0.3 - 1e-6 ||
    max > 0.3 + 1e-6
  )
    throw Error('Native passive limits mismatch');
  const localA = passiveReadLocalFrame(
    nativeJoint.anchor1(),
    nativeJoint.frameX1(),
    descriptor.bodyFromJointA,
  );
  const localB = passiveReadLocalFrame(
    nativeJoint.anchor2(),
    nativeJoint.frameX2(),
    descriptor.bodyFromJointB,
  );
  const worldFromJointA = passiveCompose(stateA.pose, localA);
  const worldFromJointB = passiveCompose(stateB.pose, localB);
  const axisA = geometryRotate(worldFromJointA.rotation, { x: 1, y: 0, z: 0 });
  const axisB = geometryRotate(worldFromJointB.rotation, { x: 1, y: 0, z: 0 });
  const separation = passiveSubtract(worldFromJointB.position, worldFromJointA.position);
  const axialSeparationMeters = passiveDot(separation, axisA);
  const transverseSeparationMeters = simulationNorm(
    passiveSubtract(separation, passiveScale(axisA, axialSeparationMeters)),
  );
  const axisChordError = simulationNorm(passiveSubtract(axisB, axisA));
  const relativeAngularRateRadiansPerSecond = passiveDot(
    passiveSubtract(stateB.angularVelocityRadiansPerSecond, stateA.angularVelocityRadiansPerSecond),
    axisA,
  );
  const velocityA = passivePointVelocity(
    stateA,
    worldFromJointA.position,
    simulationVector(nativeA.worldCom(), 100),
  );
  const velocityB = passivePointVelocity(
    stateB,
    worldFromJointB.position,
    simulationVector(nativeB.worldCom(), 100),
  );
  const relativeAnchorRateMetersPerSecond = passiveDot(
    passiveSubtract(velocityB, velocityA),
    axisA,
  );
  if (
    ![
      axialSeparationMeters,
      transverseSeparationMeters,
      axisChordError,
      relativeAngularRateRadiansPerSecond,
      relativeAnchorRateMetersPerSecond,
    ].every(Number.isFinite)
  )
    throw Error('Native passive observation mismatch');
  return Object.freeze({
    descriptor,
    worldFromJointA,
    worldFromJointB,
    relativeRotationAFromB: passiveProduct(
      passiveConjugate(worldFromJointA.rotation),
      worldFromJointB.rotation,
    ),
    axialSeparationMeters,
    transverseSeparationMeters,
    axisChordError,
    relativeAngularRateRadiansPerSecond,
    relativeAnchorRateMetersPerSecond,
  });
}

// PH04 private registry. The owning world must wrap integrity operations in a
// terminal-fault boundary. No native object or map is returned to public callers.
interface iPassiveBodyEntry {
  readonly native: RAPIER.RigidBody;
  readonly handle: number;
  readonly descriptor: iPassiveBodyDescriptor;
  readonly collider: iPassiveColliderRef | null;
}

interface iPassiveColliderEntry {
  readonly native: RAPIER.Collider;
  readonly handle: number;
  readonly body: iPassiveBodyRef;
}

interface iPassiveJointEntry {
  readonly native: tPassiveNativeJoint;
  readonly handle: number;
  readonly descriptor: iPassiveJointDescriptor;
}

function passiveVerifyMembership<T>(
  expected: ReadonlyMap<number, T>,
  actual: readonly number[],
): void {
  if (
    actual.length !== expected.size ||
    new Set(actual).size !== actual.length ||
    actual.some((handle) => !Number.isFinite(handle) || !expected.has(handle))
  )
    throw Error('Native passive enumeration mismatch');
}

function createPassiveRegistry(passiveWorld: RAPIER.World, config: iPassiveJointConfig) {
  const bodies = new Map<iPassiveBodyRef, iPassiveBodyEntry>();
  const colliders = new Map<iPassiveColliderRef, iPassiveColliderEntry>();
  const joints = new Map<iPassiveJointRef, iPassiveJointEntry>();
  const bodyHandles = new Map<number, iPassiveBodyRef>();
  const colliderHandles = new Map<number, iPassiveColliderRef>();
  const jointHandles = new Map<number, iPassiveJointRef>();

  function bodyEntry(ref: iPassiveBodyRef): iPassiveBodyEntry {
    const entry = bodies.get(ref);
    if (!entry) throw Error('Invalid passive body reference');
    return entry;
  }

  function jointEntry(ref: iPassiveJointRef): iPassiveJointEntry {
    const entry = joints.get(ref);
    if (!entry) throw Error('Invalid passive joint reference');
    return entry;
  }

  function counts() {
    return Object.freeze({ bodies: bodies.size, colliders: colliders.size, joints: joints.size });
  }

  function hasPair(a: iPassiveBodyRef, b: iPassiveBodyRef): boolean {
    for (const { descriptor } of joints.values()) {
      if (
        (descriptor.bodyA === a && descriptor.bodyB === b) ||
        (descriptor.bodyA === b && descriptor.bodyB === a)
      )
        return true;
    }
    return false;
  }

  function readBody(entry: iPassiveBodyEntry): iPassiveBodyState {
    const observed = passiveReadBody(entry.native, entry.descriptor.kind);
    if (
      entry.descriptor.kind === 'fixed' &&
      (simulationNorm(passiveSubtract(observed.pose.position, entry.descriptor.pose.position)) >
        1e-6 ||
        passiveQuaternionChord(observed.pose.rotation, entry.descriptor.pose.rotation) > 0.00049)
    )
      throw Error('Native passive fixed pose mismatch');
    return observed;
  }

  function readJoint(entry: iPassiveJointEntry): iPassiveJointState {
    const a = bodyEntry(entry.descriptor.bodyA);
    const b = bodyEntry(entry.descriptor.bodyB);
    return passiveReadJoint(
      entry.native,
      entry.descriptor,
      a.native,
      b.native,
      readBody(a),
      readBody(b),
    );
  }

  function verify(): void {
    passiveVerifyConfig(passiveWorld, config);
    if (
      passiveWorld.bodies.len() !== bodies.size ||
      passiveWorld.colliders.len() !== colliders.size ||
      passiveWorld.impulseJoints.len() !== joints.size ||
      passiveWorld.multibodyJoints.len() !== 0 ||
      bodyHandles.size !== bodies.size ||
      colliderHandles.size !== colliders.size ||
      jointHandles.size !== joints.size ||
      bodies.size > 32 ||
      colliders.size > 32 ||
      joints.size > 32
    )
      throw Error('Native passive registry count mismatch');
    const actualBodies: number[] = [];
    const actualColliders: number[] = [];
    const actualJoints: number[] = [];
    passiveWorld.bodies.forEach((item) => {
      actualBodies.push(item.handle);
    });
    passiveWorld.colliders.forEach((item) => {
      actualColliders.push(item.handle);
    });
    passiveWorld.impulseJoints.forEach((item) => {
      actualJoints.push(item.handle);
    });
    passiveVerifyMembership(bodyHandles, actualBodies);
    passiveVerifyMembership(colliderHandles, actualColliders);
    passiveVerifyMembership(jointHandles, actualJoints);
    for (const [ref, entry] of bodies) {
      const dynamic = entry.descriptor.kind === 'dynamic';
      if (
        bodyHandles.get(entry.handle) !== ref ||
        entry.native.handle !== entry.handle ||
        !entry.native.isValid() ||
        (dynamic
          ? entry.collider === null || colliders.get(entry.collider)?.body !== ref
          : entry.collider !== null)
      )
        throw Error('Native passive body association mismatch');
      readBody(entry);
    }
    for (const [ref, entry] of colliders) {
      const owner = bodies.get(entry.body);
      if (
        !owner ||
        owner.collider !== ref ||
        owner.descriptor.kind !== 'dynamic' ||
        colliderHandles.get(entry.handle) !== ref ||
        entry.native.handle !== entry.handle ||
        !entry.native.isValid() ||
        entry.native.parent()?.handle !== owner.handle ||
        entry.native.isSensor() ||
        entry.native.friction() !== 0
      )
        throw Error('Native passive collider association mismatch');
    }
    const pairs = new Map<iPassiveBodyRef, Set<iPassiveBodyRef>>();
    for (const [ref, entry] of joints) {
      const { bodyA, bodyB } = entry.descriptor;
      if (
        jointHandles.get(entry.handle) !== ref ||
        entry.native.handle !== entry.handle ||
        !entry.native.isValid() ||
        bodyA === bodyB ||
        (bodyEntry(bodyA).descriptor.kind === 'fixed' &&
          bodyEntry(bodyB).descriptor.kind === 'fixed') ||
        pairs.get(bodyA)?.has(bodyB) ||
        pairs.get(bodyB)?.has(bodyA)
      )
        throw Error('Native passive joint association mismatch');
      let neighbors = pairs.get(bodyA);
      if (!neighbors) {
        neighbors = new Set<iPassiveBodyRef>();
        pairs.set(bodyA, neighbors);
      }
      neighbors.add(bodyB);
      readJoint(entry);
    }
  }

  function addBody(
    descriptor: iPassiveBodyDescriptor,
    body: RAPIER.RigidBody,
    collider: RAPIER.Collider | null,
  ): { readonly body: iPassiveBodyRef; readonly collider: iPassiveColliderRef | null } {
    const bodyHandle = body.handle;
    if (
      !Number.isFinite(bodyHandle) ||
      bodyHandles.has(bodyHandle) ||
      (descriptor.kind === 'dynamic') !== (collider !== null)
    )
      throw Error('Native passive body registration mismatch');
    const ref: iPassiveBodyRef = Object.freeze({ kind: 'passive-body' });
    let colliderRef: iPassiveColliderRef | null = null;
    if (collider !== null) {
      const colliderHandle = collider.handle;
      if (!Number.isFinite(colliderHandle) || colliderHandles.has(colliderHandle))
        throw Error('Native passive collider registration mismatch');
      colliderRef = Object.freeze({ kind: 'passive-collider' });
      colliders.set(colliderRef, { native: collider, handle: colliderHandle, body: ref });
      colliderHandles.set(colliderHandle, colliderRef);
    }
    const entry = { native: body, handle: bodyHandle, descriptor, collider: colliderRef };
    bodies.set(ref, entry);
    bodyHandles.set(bodyHandle, ref);
    verify();
    const observed = readBody(entry);
    if (
      simulationNorm(passiveSubtract(observed.pose.position, descriptor.pose.position)) > 1e-6 ||
      passiveQuaternionChord(observed.pose.rotation, descriptor.pose.rotation) > 0.00049 ||
      simulationNorm(
        passiveSubtract(
          observed.linearVelocityMetersPerSecond,
          descriptor.linearVelocityMetersPerSecond,
        ),
      ) > 1e-7 ||
      simulationNorm(
        passiveSubtract(
          observed.angularVelocityRadiansPerSecond,
          descriptor.angularVelocityRadiansPerSecond,
        ),
      ) > 1e-7
    )
      throw Error('Native passive initial body mismatch');
    return Object.freeze({ body: ref, collider: colliderRef });
  }

  function addJoint(
    descriptor: iPassiveJointDescriptor,
    nativeJoint: tPassiveNativeJoint,
  ): iPassiveJointRef {
    const jointHandle = nativeJoint.handle;
    if (
      !Number.isFinite(jointHandle) ||
      jointHandles.has(jointHandle) ||
      hasPair(descriptor.bodyA, descriptor.bodyB)
    )
      throw Error('Native passive joint registration mismatch');
    const ref: iPassiveJointRef = Object.freeze({ kind: 'passive-joint' });
    const entry = { native: nativeJoint, handle: jointHandle, descriptor };
    joints.set(ref, entry);
    jointHandles.set(jointHandle, ref);
    verify();
    const observed = readJoint(entry);
    if (!passiveFrameCompatible(observed.worldFromJointA, observed.worldFromJointB))
      throw Error('Native passive initial frame mismatch');
    return ref;
  }

  function retireJoint(ref: iPassiveJointRef, entry: iPassiveJointEntry): void {
    if (entry.native.isValid()) throw Error('Native passive joint retirement mismatch');
    joints.delete(ref);
    jointHandles.delete(entry.handle);
  }

  function removeJoint(ref: iPassiveJointRef): void {
    const entry = jointEntry(ref);
    verify();
    passiveWorld.removeImpulseJoint(entry.native, true);
    retireJoint(ref, entry);
    verify();
  }

  function removeBody(ref: iPassiveBodyRef): void {
    const entry = bodyEntry(ref);
    verify();
    const incident = [...joints].filter(
      ([, j]) => j.descriptor.bodyA === ref || j.descriptor.bodyB === ref,
    );
    const owned = [...colliders].filter(([, c]) => c.body === ref);
    passiveWorld.removeRigidBody(entry.native);
    if (entry.native.isValid()) throw Error('Native passive body retirement mismatch');
    for (const [jointRef, joint] of incident) retireJoint(jointRef, joint);
    for (const [colliderRef, collider] of owned) {
      if (collider.native.isValid()) throw Error('Native passive collider retirement mismatch');
      colliders.delete(colliderRef);
      colliderHandles.delete(collider.handle);
    }
    bodies.delete(ref);
    bodyHandles.delete(entry.handle);
    verify();
  }

  function clear(): void {
    joints.clear();
    colliders.clear();
    bodies.clear();
    jointHandles.clear();
    colliderHandles.clear();
    bodyHandles.clear();
  }

  return {
    bodyEntry,
    jointEntry,
    counts,
    hasPair,
    readBody,
    readJoint,
    verify,
    addBody,
    addJoint,
    removeJoint,
    removeBody,
    clear,
  };
}

// PH04 draft owner boundary. Expected input errors remain outside checked();
// any unexpected native or registry failure terminates the affected world.
function createPassiveWorld(
  passiveWorld: RAPIER.World,
  config: iPassiveJointConfig,
): iPhysicsPassiveJointWorld {
  const registry = createPassiveRegistry(passiveWorld, config);
  let state: 'ready' | 'faulted' | 'disposed' = 'ready';
  let stepIndex = 0;

  function live(): void {
    if (state !== 'ready') throw Error('Passive world not ready');
  }

  function topologyOpen(): void {
    live();
    if (stepIndex !== 0) throw Error('Passive topology closed');
  }

  function checked<T>(operation: () => T): T {
    try {
      return operation();
    } catch {
      state = 'faulted';
      throw Error('Passive world integrity fault');
    }
  }

  function createBody(value: iPassiveBodyDescriptor): {
    readonly body: iPassiveBodyRef;
    readonly collider: iPassiveColliderRef | null;
  } {
    topologyOpen();
    const descriptor = passiveBody(value);
    const counts = registry.counts();
    if (counts.bodies >= 32 || (descriptor.kind === 'dynamic' && counts.colliders >= 32))
      throw Error('Passive capacity reached');
    return checked(() => {
      registry.verify();
      const p = descriptor.pose.position;
      const linear = descriptor.linearVelocityMetersPerSecond;
      const angular = descriptor.angularVelocityRadiansPerSecond;
      const nativeDescriptor =
        descriptor.kind === 'fixed'
          ? RAPIER.RigidBodyDesc.fixed()
          : RAPIER.RigidBodyDesc.dynamic()
              .setCanSleep(false)
              .setLinearDamping(0)
              .setAngularDamping(0)
              .setLinvel(linear.x, linear.y, linear.z)
              .setAngvel(angular);
      const body = passiveWorld.createRigidBody(
        nativeDescriptor.setTranslation(p.x, p.y, p.z).setRotation(descriptor.pose.rotation),
      );
      let collider: RAPIER.Collider | null = null;
      if (descriptor.kind === 'dynamic') {
        collider = passiveWorld.createCollider(
          RAPIER.ColliderDesc.cuboid(0.5, 0.5, 0.5).setDensity(2).setFriction(0).setRestitution(0),
          body,
        );
        body.recomputeMassPropertiesFromColliders();
      }
      return registry.addBody(descriptor, body, collider);
    });
  }

  function createJoint(value: iPassiveJointDescriptor): iPassiveJointRef {
    topologyOpen();
    const descriptor = passiveJoint(value);
    const a = registry.bodyEntry(descriptor.bodyA);
    const b = registry.bodyEntry(descriptor.bodyB);
    if (
      descriptor.bodyA === descriptor.bodyB ||
      (a.descriptor.kind === 'fixed' && b.descriptor.kind === 'fixed') ||
      registry.hasPair(descriptor.bodyA, descriptor.bodyB)
    )
      throw Error('Invalid passive joint descriptor');
    if (registry.counts().joints >= 32) throw Error('Passive capacity reached');
    const authoredA = passiveCompose(a.descriptor.pose, descriptor.bodyFromJointA);
    const authoredB = passiveCompose(b.descriptor.pose, descriptor.bodyFromJointB);
    if (!passiveFrameCompatible(authoredA, authoredB))
      throw Error('Invalid passive joint descriptor');
    const compatible = checked(() => {
      registry.verify();
      const actualA = passiveCompose(registry.readBody(a).pose, descriptor.bodyFromJointA);
      const actualB = passiveCompose(registry.readBody(b).pose, descriptor.bodyFromJointB);
      return passiveFrameCompatible(actualA, actualB);
    });
    if (!compatible) throw Error('Invalid passive joint descriptor');
    return checked(() => {
      const localA = descriptor.bodyFromJointA;
      const localB = descriptor.bodyFromJointB;
      const axis = { x: 1, y: 0, z: 0 };
      const data =
        descriptor.kind === 'revolute'
          ? RAPIER.JointData.revolute(localA.position, localB.position, axis)
          : RAPIER.JointData.prismatic(localA.position, localB.position, axis);
      const joint = passiveWorld.createImpulseJoint(data, a.native, b.native, true);
      const expected =
        descriptor.kind === 'revolute' ? RAPIER.JointType.Revolute : RAPIER.JointType.Prismatic;
      if (!joint.isValid() || joint.type() !== expected)
        throw Error('Native passive joint creation mismatch');
      // The exact native declaration/class identity must be qualified on the
      // locked SDK. Reject mismatches instead of blindly using a raw handle.
      if (
        !(joint instanceof RAPIER.RevoluteImpulseJoint) &&
        !(joint instanceof RAPIER.PrismaticImpulseJoint)
      )
        throw Error('Native passive joint class mismatch');
      if (
        descriptor.kind === 'revolute'
          ? !(joint instanceof RAPIER.RevoluteImpulseJoint)
          : !(joint instanceof RAPIER.PrismaticImpulseJoint)
      )
        throw Error('Native passive joint class mismatch');
      joint.setLocalFrame1(localA.position, localA.rotation);
      joint.setLocalFrame2(localB.position, localB.rotation);
      joint.setContactsEnabled(false);
      joint.setLimits(-0.2, 0.3);
      return registry.addJoint(descriptor, joint);
    });
  }

  registry.verify();
  return Object.freeze({
    status(): 'ready' | 'faulted' | 'disposed' {
      return state;
    },
    config(): iPassiveJointConfig {
      live();
      return checked(() => {
        registry.verify();
        return config;
      });
    },
    counts() {
      live();
      return checked(() => {
        registry.verify();
        return registry.counts();
      });
    },
    createBody,
    readBodyState(ref: iPassiveBodyRef): iPassiveBodyState {
      live();
      const entry = registry.bodyEntry(ref);
      return checked(() => {
        registry.verify();
        return registry.readBody(entry);
      });
    },
    createJoint,
    readJointState(ref: iPassiveJointRef): iPassiveJointState {
      live();
      const entry = registry.jointEntry(ref);
      return checked(() => {
        registry.verify();
        return registry.readJoint(entry);
      });
    },
    removeJoint(ref: iPassiveJointRef): void {
      topologyOpen();
      registry.jointEntry(ref);
      checked(() => registry.removeJoint(ref));
    },
    removeBody(ref: iPassiveBodyRef): void {
      topologyOpen();
      registry.bodyEntry(ref);
      checked(() => registry.removeBody(ref));
    },
    step(): iPassiveStepObservation {
      live();
      const next = stepIndex + 1;
      if (!Number.isSafeInteger(next)) throw Error('Passive step index exhausted');
      return checked(() => {
        registry.verify();
        passiveWorld.step();
        registry.verify();
        const observation = Object.freeze({ stepIndex: next, dtSeconds: passiveWorld.timestep });
        stepIndex = next;
        return observation;
      });
    },
    dispose(): void {
      if (state === 'disposed') return;
      state = 'disposed';
      try {
        passiveWorld.free();
      } catch {
        throw Error('Passive world disposal failed');
      } finally {
        registry.clear();
      }
    },
  });
}

export function createOwnedPassiveJointWorld(
  value: iPassiveJointConfig,
): iPhysicsPassiveJointWorld {
  if (readiness !== 'ready') throw Error('Physics runtime not ready');
  const config = passiveConfig(value);
  let acquired: RAPIER.World | undefined;
  try {
    acquired = new RAPIER.World({ x: 0, y: 0, z: 0 });
    acquired.timestep = 1 / (60 * config.substeps);
    acquired.numSolverIterations = 4;
    acquired.maxCcdSubsteps = 1;
    return createPassiveWorld(acquired, config);
  } catch {
    if (acquired !== undefined) {
      try {
        acquired.free();
      } catch {
        throw Error('Passive world acquisition and cleanup failed');
      }
    }
    throw Error('Passive world acquisition failed');
  }
}
