/** Owner-local interval-average RH world-axis SI load evidence; no live authority. */
export type tLoadVector = readonly [number, number, number];

export interface iLoadWrench {
  readonly force: tLoadVector;
  readonly moment: tLoadVector;
}

export type tLoadProvenance = 'synthetic' | 'bounded-freefall' | 'attributed';
export type tLoadCoverage = 'complete' | 'missing' | 'unsupported';

export interface iLoadCapturePart {
  readonly id: number;
  readonly required: iLoadWrench;
  readonly external: iLoadWrench;
}

export interface iLoadCaptureEdge {
  readonly id: number;
  readonly anchor: tLoadVector;
  readonly forceScale: number;
  readonly momentScale: number;
  readonly dof: 'full6';
}

export interface iLoadMetadata {
  readonly groupId: number;
  readonly graphRevision: number;
  readonly representationRevision: number;
  readonly stepIndex: number;
  readonly dtSeconds: number;
  readonly reference: tLoadVector;
  readonly provenance: tLoadProvenance;
}

export interface iLoadCapture extends iLoadMetadata {
  readonly coverage: tLoadCoverage;
  readonly parts: readonly iLoadCapturePart[];
  readonly edges: readonly iLoadCaptureEdge[];
}

export interface iLoadResidual extends iLoadWrench {
  readonly id: number;
}

/** Dense endpoints refer to the sorted prepared part array, not semantic IDs. */
export interface iPreparedLoadEdge {
  readonly id: number;
  readonly a: number;
  readonly b: number;
  readonly r: tLoadVector;
  readonly forceScale: number;
  readonly momentScale: number;
}

export interface iLoadParent {
  readonly parent: number;
  readonly edge: number;
}

export interface iPreparedLoadGroup extends iLoadMetadata {
  readonly kind: 'prepared';
  readonly parts: readonly iLoadResidual[];
  readonly edges: readonly iPreparedLoadEdge[];
  readonly order: readonly number[];
  readonly parents: readonly (iLoadParent | null)[];
}

export type tLoadRejection = {
  readonly kind: 'rejected';
  readonly reason: 'invalid' | 'capacity';
};

export type tLoadUncertainty = {
  readonly kind: 'uncertain';
  readonly reason:
    | 'stale'
    | 'coverage'
    | 'unsupported'
    | 'balance'
    | 'conditioning'
    | 'numerical'
    | 'residual';
};

export type tLoadFailure = tLoadRejection | tLoadUncertainty;
export type tLoadPreparation = iPreparedLoadGroup | tLoadFailure;

/** Equal/opposite edge wrench on endpoint b at the edge anchor. */
export interface iStructuralEdgeLoad extends iLoadWrench {
  readonly id: number;
}

export interface iStructuralLoadSuccess extends iLoadMetadata {
  readonly kind: 'ok';
  readonly quality: 'approximate';
  readonly method: 'tree' | 'cycle';
  readonly loads: readonly iStructuralEdgeLoad[];
  readonly objective: number;
  readonly maxForceResidual: number;
  readonly maxMomentResidual: number;
}

export type tStructuralLoadResult = iStructuralLoadSuccess | tLoadFailure;
