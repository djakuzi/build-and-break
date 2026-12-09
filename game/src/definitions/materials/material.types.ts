import type { iDefinitionRef, tDefinitionResult } from '../identity/definitionRef.types';

export interface iMaterialDefinition {
  readonly ref: iDefinitionRef;
  readonly densityKgPerM3: number;
}

// Narrow trusted read capability, not a catalog implementation or mutable registry.
export type tMaterialLookup = (ref: iDefinitionRef) => tDefinitionResult<iMaterialDefinition>;
