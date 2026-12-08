export interface iQualificationWorld {
    step(): void;
    position(): number;
    dispose(): void;
}
export declare function prepareRuntime(): Promise<void>;
export declare function createWorld(velocity: number): iQualificationWorld;
