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
