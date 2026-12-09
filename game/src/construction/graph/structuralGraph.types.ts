export type tStructuralEdgeKind = 'rigid' | 'articulated' | 'separate-fixed' | 'inactive';

export interface iStructuralEdge {
  readonly id: number;
  readonly a: number;
  readonly b: number;
  readonly kind: tStructuralEdgeKind;
}

export interface iStructuralTopology {
  readonly partIds: readonly number[];
  readonly edges: readonly iStructuralEdge[];
}

export interface iStructuralGraphBounds {
  readonly maxParts: number;
  readonly maxEdges: number;
}

export interface iStructuralGraph {
  readonly topology: iStructuralTopology;
  readIncidentEdges(partId: number): readonly iStructuralEdge[] | null;
}

export interface iStructuralGraphRejection {
  readonly kind: 'rejected';
  readonly reason: 'invalid' | 'capacity';
}

export type tStructuralTopologyResult =
  | { readonly kind: 'ok'; readonly topology: iStructuralTopology }
  | iStructuralGraphRejection;

export type tStructuralGraphResult =
  | { readonly kind: 'ok'; readonly graph: iStructuralGraph }
  | iStructuralGraphRejection;
