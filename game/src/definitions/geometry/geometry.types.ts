export interface iFixedCuboidDefinition {
  readonly kind: 'fixedCuboid';
  readonly lengthMeters: number;
  readonly widthMeters: number;
  readonly heightMeters: number;
}

export interface iEnumeratedLengthCuboidDefinition {
  readonly kind: 'enumeratedLengthCuboid';
  readonly lengthChoicesMeters: readonly number[];
  readonly defaultLengthMeters: number;
  readonly widthMeters: number;
  readonly heightMeters: number;
}

export type tGeometryDefinition = iFixedCuboidDefinition | iEnumeratedLengthCuboidDefinition;
