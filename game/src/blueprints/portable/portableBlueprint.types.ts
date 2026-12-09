import type {
  iConstructionPose,
  tConstructionConfiguration,
  tConstructionMountKey,
} from '../../commands/intents/constructionCommand.types';
import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';

// Internal portable data only: no runtime identity, world state or wire authority.
export interface iBlueprintPart {
  readonly localPartId: number;
  readonly definitionRef: iDefinitionRef;
  readonly materialRef: iDefinitionRef;
  readonly configuration: tConstructionConfiguration;
  readonly blueprintFromPart: iConstructionPose;
}

export interface iBlueprintEndpoint {
  readonly localPartId: number;
  readonly mountKey: tConstructionMountKey;
}

export interface iBlueprintRigidConnection {
  readonly kind: 'rigid';
  readonly localConnectionId: number;
  readonly definitionRef: iDefinitionRef;
  readonly a: iBlueprintEndpoint;
  readonly b: iBlueprintEndpoint;
}

export interface iPortableBlueprint {
  readonly schemaVersion: 1;
  readonly parts: readonly iBlueprintPart[];
  readonly connections: readonly iBlueprintRigidConnection[];
}

export type tBlueprintCatalog = Pick<
  iDefinitionCatalog,
  'readPart' | 'readMaterial' | 'readConnection'
>;

export type tPortableBlueprintResult =
  | { readonly kind: 'ok'; readonly value: iPortableBlueprint }
  | { readonly kind: 'rejected'; readonly reason: 'invalidBlueprint' };
