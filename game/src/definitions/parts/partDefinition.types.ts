import type { iDefinitionRef } from '../identity/definitionRef.types';
import type { tGeometryDefinition } from '../geometry/geometry.types';

export interface iPartDefinition {
  readonly kind: 'part';
  readonly ref: iDefinitionRef;
  readonly geometry: tGeometryDefinition;
  readonly materialRef: iDefinitionRef;
  readonly mountProfile: 'axialEnds';
}

export interface iResolvedMount {
  readonly key: 'minusX' | 'plusX';
  readonly positionMeters: { readonly x: number; readonly y: number; readonly z: number };
  readonly rotation: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly w: number;
  };
}

export interface iResolvedPart {
  readonly definitionRef: iDefinitionRef;
  readonly materialRef: iDefinitionRef;
  readonly lengthMeters: number;
  readonly widthMeters: number;
  readonly heightMeters: number;
  readonly nominalMassKg: number;
  readonly mounts: readonly iResolvedMount[];
}
