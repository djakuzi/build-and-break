// Neutral PH01 technical contract. No vendor or generated type imports.
export type tPhysicsProfile = 'ph01-x-axis-v1';
export type tPhysicsRuntimeStatus = 'uninitialized' | 'pending' | 'ready' | 'failed';

export interface iPhysicsBodyRef {
  readonly kind: 'body';
}
export interface iPhysicsColliderRef {
  readonly kind: 'collider';
}
export interface iPhysicsJointRef {
  readonly kind: 'joint';
}
export interface iPhysicsBodyKey {
  readonly kind: 'body-key';
}
export interface iPhysicsColliderKey {
  readonly kind: 'collider-key';
}
export interface iPhysicsJointKey {
  readonly kind: 'joint-key';
}
export interface iPhysicsSnapshot {
  readonly kind: 'physics-snapshot';
}

export interface iPhysicsAssociations {
  readonly bodies: readonly { readonly key: iPhysicsBodyKey; readonly ref: iPhysicsBodyRef }[];
  readonly colliders: readonly {
    readonly key: iPhysicsColliderKey;
    readonly ref: iPhysicsColliderRef;
  }[];
  readonly joints: readonly { readonly key: iPhysicsJointKey; readonly ref: iPhysicsJointRef }[];
}
export interface iPhysicsCapturedWorld extends iPhysicsAssociations {
  readonly snapshot: iPhysicsSnapshot;
  readonly byteLength: number;
}
export interface iPhysicsRestoredWorld extends iPhysicsAssociations {
  readonly world: iPhysicsWorld;
}

// Explicit qualification profile: zero gravity, dt=1/60 s, x-axis SI values.
// Token identity is validated at runtime; shape alone grants no authority.
export interface iPhysicsWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  createBody(
    kind: 'fixed' | 'dynamic',
    xMeters: number,
    velocityMetersPerSecond: number,
  ): iPhysicsBodyRef;
  attachBall(body: iPhysicsBodyRef, radiusMeters: number): iPhysicsColliderRef;
  createFixedJoint(
    a: iPhysicsBodyRef,
    b: iPhysicsBodyRef,
    anchorAMeters: number,
    anchorBMeters: number,
  ): iPhysicsJointRef;
  removeJoint(joint: iPhysicsJointRef): void;
  capture(): iPhysicsCapturedWorld;
  removeBody(body: iPhysicsBodyRef): void;
  removeCollider(collider: iPhysicsColliderRef): void;
  position(body: iPhysicsBodyRef): number;
  counts(): { readonly bodies: number; readonly colliders: number; readonly joints: number };
  step(): void;
  dispose(): void;
}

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
