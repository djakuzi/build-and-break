import type { iStructuralGraph, tStructuralEdgeKind } from './structuralGraph.types';

export type tRigidComponents = readonly (readonly number[])[];

export interface iAffectedParts {
  readonly affectedOldPartIds: readonly number[];
  readonly affectedFinalPartIds: readonly number[];
}

export interface iArticulatedEdge {
  readonly id: number;
  readonly a: number;
  readonly b: number;
  readonly kind: 'articulated' | 'separate-fixed';
}

export interface iArticulatedGraph {
  readonly edges: readonly iArticulatedEdge[];
  readonly assemblies: tRigidComponents;
}

export type tArticulatedGraphResult =
  | { readonly kind: 'ok'; readonly articulatedGraph: iArticulatedGraph }
  | { readonly kind: 'rejected'; readonly reason: 'internalConstraint' };

export interface iGraphEdgeUpdate {
  readonly id: number;
  readonly kind: tStructuralEdgeKind;
}

export type tGraphChangeResult =
  | {
      readonly kind: 'ok';
      readonly graph: iStructuralGraph;
      readonly components: tRigidComponents;
      readonly affectedOldPartIds: readonly number[];
      readonly affectedFinalPartIds: readonly number[];
      readonly visitedPartCount: number;
      readonly retainedComponentMembers: tRigidComponents;
      readonly changed: boolean;
      readonly articulatedGraph: iArticulatedGraph;
    }
  | { readonly kind: 'rejected'; readonly reason: 'invalid' | 'capacity' | 'internalConstraint' };
