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
  overlapCuboid(
    worldPose: iGeometryPose,
    halfExtentsMeters: iGeometryVector,
    filter: iGeometryFilter,
  ): readonly iGeometryColliderRef[];
  counts(): { readonly bodies: number; readonly colliders: number };
  dispose(): void;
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

// PH04 passive qualification profile: unapproved draft, reexported only in this candidate.
// Reference authority requires runtime identity checks, not structural shape.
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
