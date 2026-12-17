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
    readonly bodies: readonly {
        readonly key: iBodyKey;
        readonly ref: iBodyRef;
    }[];
    readonly colliders: readonly {
        readonly key: iColliderKey;
        readonly ref: iColliderRef;
    }[];
    readonly joints: readonly {
        readonly key: iJointKey;
        readonly ref: iJointRef;
    }[];
}
export interface iCapturedWorld extends iAssociations {
    readonly snapshot: iSnapshot;
    readonly byteLength: number;
}
export interface iRestoredWorld extends iAssociations {
    readonly world: iOwnedWorld;
}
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
    counts(): {
        readonly bodies: number;
        readonly colliders: number;
        readonly joints: number;
    };
    step(): void;
    dispose(): void;
}
export interface iQualificationWorld {
    step(): void;
    position(): number;
    dispose(): void;
}
export declare function getRuntimeStatus(): 'uninitialized' | 'pending' | 'ready' | 'failed';
export declare function prepareRuntime(): Promise<void>;
export declare function createOwnedWorld(): iOwnedWorld;
export declare function restoreOwnedWorld(snapshot: iSnapshot): iRestoredWorld;
export declare function createWorld(velocity: number): iQualificationWorld;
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
    readonly shape: {
        readonly kind: 'cuboid';
        readonly halfExtentsMeters: iGeometryVector;
    } | {
        readonly kind: 'ball';
        readonly radiusMeters: number;
    } | {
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
        number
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
        number
    ];
}
export interface iPhysicsGeometryWorld {
    status(): 'ready' | 'faulted' | 'disposed';
    createBody(kind: 'fixed' | 'dynamic', worldPose: iGeometryPose, colliders: readonly iGeometryColliderDescriptor[]): {
        readonly body: iGeometryBodyRef;
        readonly colliders: readonly iGeometryColliderRef[];
    };
    removeBody(body: iGeometryBodyRef): void;
    attachCollider(body: iGeometryBodyRef, descriptor: iGeometryColliderDescriptor): iGeometryColliderRef;
    removeCollider(collider: iGeometryColliderRef): void;
    setColliderLocalPose(collider: iGeometryColliderRef, pose: iGeometryPose): void;
    readBodyPose(body: iGeometryBodyRef): iGeometryPose;
    readColliderPose(collider: iGeometryColliderRef): iGeometryPose;
    readMassProperties(body: iGeometryBodyRef): iGeometryMassProperties;
    raycast(origin: iGeometryVector, direction: iGeometryVector, maxDistanceMeters: number, filter: iGeometryFilter): {
        readonly collider: iGeometryColliderRef;
        readonly distanceMeters: number;
    } | null;
    overlapBall(center: iGeometryVector, radiusMeters: number, filter: iGeometryFilter): readonly iGeometryColliderRef[];
    overlapCuboid(worldPose: iGeometryPose, halfExtentsMeters: iGeometryVector, filter: iGeometryFilter): readonly iGeometryColliderRef[];
    counts(): {
        readonly bodies: number;
        readonly colliders: number;
    };
    dispose(): void;
}
export declare function createOwnedGeometryWorld(): iPhysicsGeometryWorld;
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
    readonly shape: {
        readonly kind: 'cuboid';
        readonly halfExtentsMeters: iGeometryVector;
    } | {
        readonly kind: 'ball';
        readonly radiusMeters: number;
    };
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
export type iSimulationBodyState = {
    readonly kind: 'fixed';
    readonly pose: iGeometryPose;
    readonly linearVelocityMetersPerSecond: iGeometryVector;
    readonly angularVelocityRadiansPerSecond: iGeometryVector;
    readonly sleeping: boolean;
} | {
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
    counts(): {
        readonly bodies: number;
        readonly colliders: number;
    };
    createBody(descriptor: iSimulationBodyDescriptor): {
        readonly body: iSimulationBodyRef;
        readonly colliders: readonly iSimulationColliderRef[];
    };
    readBodyState(body: iSimulationBodyRef): iSimulationBodyState;
    replaceContinuousEffects(body: iSimulationBodyRef, forceNewtons: iGeometryVector, torqueNewtonMeters: iGeometryVector, wake: boolean): void;
    applyImpulse(body: iSimulationBodyRef, impulseNewtonSeconds: iGeometryVector, wake: boolean): void;
    sleep(body: iSimulationBodyRef): void;
    setBodyTranslationAndLinearVelocity(body: iSimulationBodyRef, positionMeters: iGeometryVector, velocityMetersPerSecond: iGeometryVector, wake: boolean): void;
    step(): iSimulationStepObservation;
    dispose(): void;
}
export declare function createOwnedSimulationWorld(value: iSimulationConfig, profile?: 'ph03-simulation-v1' | 'ph08-two-pad-clamp-v2' | 'ph08-two-pad-clamp-filter-v1' | 'ph08-two-segment-cut-v1'): iPhysicsSimulationWorld;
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
} & ({
    readonly kind: 'revolute';
    readonly limits: {
        readonly minRadians: -0.2;
        readonly maxRadians: 0.3;
    };
} | {
    readonly kind: 'prismatic';
    readonly limits: {
        readonly minMeters: -0.2;
        readonly maxMeters: 0.3;
    };
});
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
    counts(): {
        readonly bodies: number;
        readonly colliders: number;
        readonly joints: number;
    };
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
export declare function createOwnedPassiveJointWorld(value: iPassiveJointConfig): iPhysicsPassiveJointWorld;
