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
