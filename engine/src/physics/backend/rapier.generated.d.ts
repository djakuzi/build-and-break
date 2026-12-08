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
    counts(): {
        readonly bodies: number;
        readonly colliders: number;
    };
    dispose(): void;
}
export declare function createOwnedGeometryWorld(): iPhysicsGeometryWorld;
