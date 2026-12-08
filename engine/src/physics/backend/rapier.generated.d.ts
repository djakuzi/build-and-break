export interface iBodyRef {
    readonly kind: 'body';
}
export interface iColliderRef {
    readonly kind: 'collider';
}
export interface iOwnedWorld {
    status(): 'ready' | 'faulted' | 'disposed';
    createBody(kind: 'fixed' | 'dynamic', x: number, velocity: number): iBodyRef;
    attachBall(body: iBodyRef, radius: number): iColliderRef;
    removeBody(body: iBodyRef): void;
    removeCollider(collider: iColliderRef): void;
    position(body: iBodyRef): number;
    counts(): {
        readonly bodies: number;
        readonly colliders: number;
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
export declare function createWorld(velocity: number): iQualificationWorld;
