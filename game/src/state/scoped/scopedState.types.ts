import type {
  iConstructionPose,
  tConstructionConfiguration,
  tConstructionMountKey,
} from '../../commands/intents/constructionCommand.types';
import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';

// Internal candidate data only. No public Game, native checkpoint or wire schema.
export interface iScopedCompatibility {
  readonly catalogRevision: number;
  readonly ruleRevision: number;
  readonly worldConfigRevision: number;
}

export interface iScopedHeader {
  readonly schemaVersion: 1;
  readonly participantId: number;
  readonly completedTick: number;
  readonly compatibility: iScopedCompatibility;
}

type tAvailableFact<T> =
  | { readonly kind: 'known'; readonly value: T }
  | { readonly kind: 'unavailable' };

export type tScopedEnergy = tAvailableFact<{
  readonly chargeJ: number;
  readonly capacityJ: number;
}>;

export type tScopedLogic = tAvailableFact<{ readonly enabled: boolean }>;

export interface iScopedPart {
  readonly kind: 'part';
  readonly partId: number;
  readonly definitionRef: iDefinitionRef;
  readonly configRevision: number;
  readonly configuration: tConstructionConfiguration;
  readonly worldFromPart: iConstructionPose;
  readonly energy?: tScopedEnergy;
  readonly logic?: tScopedLogic;
}

export interface iScopedEndpoint {
  readonly partId: number;
  readonly mountKey: tConstructionMountKey;
}

export interface iScopedConnection {
  readonly kind: 'rigid';
  readonly connectionId: number;
  readonly definitionRef: iDefinitionRef;
  readonly revision: number;
  readonly a: iScopedEndpoint;
  readonly b: iScopedEndpoint;
}

export interface iScopedDocument extends iScopedHeader {
  readonly parts: readonly iScopedPart[];
  readonly connections: readonly iScopedConnection[];
}

// Private read response leaves, never whole owner stores.
export interface iScopedSourceHeader {
  readonly completedTick: number;
  readonly compatibility: iScopedCompatibility;
}

export interface iScopedSourcePartConfig {
  readonly definitionRef: iDefinitionRef;
  readonly materialRef: iDefinitionRef;
  readonly configRevision: number;
  readonly configuration: tConstructionConfiguration;
}

export type tScopedPartGroup =
  | 'identity'
  | 'definitionConfig'
  | 'pose'
  | 'energyCategory'
  | 'energyValue'
  | 'logicCategory'
  | 'logicValue';

export type tScopedFactQuery =
  | { readonly kind: 'document' }
  | { readonly kind: 'part'; readonly partId: number; readonly group: tScopedPartGroup }
  | { readonly kind: 'connection'; readonly connectionId: number }
  | { readonly kind: 'definition'; readonly ref: iDefinitionRef };

export type tScopedCatalog = Pick<
  iDefinitionCatalog,
  'revision' | 'readPart' | 'readMaterial' | 'readConnection'
>;

// Synchronous trusted capabilities bound to one coherent candidate boundary.
// Reader results still require exact data validation; never retain source objects.
export interface iScopedProjectionSources {
  readonly expectedCompatibility: iScopedCompatibility;
  readonly catalog: tScopedCatalog;
  allows(participantId: number, query: tScopedFactQuery): boolean | undefined;
  readHeader(): unknown;
  enumeratePartIds(): unknown;
  enumerateConnectionIds(): unknown;
  readPartDefinitionConfig(partId: number): unknown;
  readPartPose(partId: number): unknown;
  readEnergy(partId: number): unknown;
  readLogic(partId: number): unknown;
  readConnection(connectionId: number): unknown;
}

export interface iScopedCompatibilitySources {
  readonly participantId: number;
  readonly expectedCompatibility: iScopedCompatibility;
  readonly catalog: tScopedCatalog;
  allowsDefinition(ref: iDefinitionRef): boolean | undefined;
}

export type tScopedProjectionResult =
  | { readonly kind: 'ok'; readonly value: iScopedDocument }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' };

export type tLimitedPreparationResult =
  | { readonly kind: 'ok'; readonly value: iScopedDocument }
  | { readonly kind: 'rejected'; readonly reason: 'invalidState' };

declare const limitedViewBrand: unique symbol;

// Runtime authority is private allocation identity, not any field or numeric ID.
export type tLimitedViewToken = { readonly [limitedViewBrand]: true };
export type tLimitedStatus = 'ready' | 'paused' | 'faulted' | 'disposed';

export type tLimitedApplyResult =
  | { readonly kind: 'applied'; readonly completedTick: number }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' | 'invalidState' }
  | { readonly kind: 'faulted' };

export type tLimitedExecutionResult =
  | { readonly kind: 'rejected'; readonly reason: 'unsupportedScope' | 'notPermitted' }
  | { readonly kind: 'faulted' };

export interface iLimitedCandidate {
  getStatus(): tLimitedStatus;
  getState(): iScopedDocument | undefined;
  getParticipantState(): iScopedDocument | undefined;
  issueView(): tLimitedViewToken | undefined;
  applyParticipantState(token: unknown, input: unknown): tLimitedApplyResult;
  pause(): boolean;
  resume(): boolean;
  dispose(): boolean;
  step(): tLimitedExecutionResult;
  submitCommand(token: unknown, input: unknown): tLimitedExecutionResult;
}

export type tLimitedCreationResult =
  | { readonly kind: 'ok'; readonly value: iLimitedCandidate }
  | { readonly kind: 'rejected'; readonly reason: 'invalidState' }
  | { readonly kind: 'faulted' };
