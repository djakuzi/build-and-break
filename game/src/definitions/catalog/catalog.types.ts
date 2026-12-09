import type {
  iDefinitionRef,
  tDefinitionResult,
  tDefinitionRole,
} from '../identity/definitionRef.types';
import type { iMaterialDefinition } from '../materials/material.types';
import type { iPartDefinition } from '../parts/partDefinition.types';
import type { iConnectionDefinition } from '../connections/connectionDefinition.types';

export interface iCatalogEntry {
  readonly ref: iDefinitionRef;
  readonly definitionRef: iDefinitionRef;
}

export interface iCatalogManifestEntry extends iDefinitionRef {
  readonly kind: tDefinitionRole;
}

export interface iCatalogManifest {
  readonly revision: number;
  readonly entries: readonly iCatalogManifestEntry[];
}

// All returned definitions are immutable; private mutable indexes never escape.
export interface iDefinitionCatalog {
  readonly revision: number;
  readonly manifest: iCatalogManifest;
  readMaterial(ref: unknown): tDefinitionResult<iMaterialDefinition>;
  readPart(ref: unknown): tDefinitionResult<iPartDefinition>;
  readConnection(ref: unknown): tDefinitionResult<iConnectionDefinition>;
  readEntry(ref: unknown): tDefinitionResult<iCatalogEntry>;
}
