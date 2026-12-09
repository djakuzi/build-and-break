import type { iDefinitionCatalog } from '../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../definitions/identity/definitionRef.types';
import type {
  tPermissionDecision,
  tPermissionQuery,
} from '../participants/permissions/permission.types';
import type {
  tConstructionCommand,
  tConstructionConfiguration,
  tConstructionMountKey,
  tConstructionValidationReason,
} from './intents/constructionCommand.types';

// Fixture-local current Construction read fact; not a new ownership registry.
export interface iConstructionPartFact {
  readonly partId: number;
  readonly definitionRef: iDefinitionRef;
  readonly configRevision: number;
  readonly configuration: tConstructionConfiguration;
  readonly occupiedMountKeys: readonly tConstructionMountKey[];
  readonly incidentConnectionCount: number;
}

// Supplied by trusted composition, coherent with current permission facts for this call.
// Never accept these capabilities as fields of a command.
export interface iConstructionPrecheckSources {
  readonly catalog: iDefinitionCatalog;
  evaluatePermission(query: tPermissionQuery): tPermissionDecision;
  readConstructionPart(partId: number): unknown;
}

export type tConstructionPrecheckResult =
  | { readonly kind: 'ok'; readonly value: tConstructionCommand }
  | {
      readonly kind: 'rejected';
      readonly reason: tConstructionValidationReason | 'notPermitted';
    };
