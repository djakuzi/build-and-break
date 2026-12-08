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
