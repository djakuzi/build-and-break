import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';

// Public qualification settings only, not a live mode or Session agreement.
export interface iPublicConfigurationCompatibility {
  readonly catalogRevision: number;
  readonly ruleRevision: number;
  readonly worldConfigRevision: number;
}

export type tConstructionBudget =
  | { readonly kind: 'unlimitedConstruction' }
  | { readonly kind: 'finiteConstructionBudget'; readonly limitUnits: number };

interface iPublicConfigurationBase {
  readonly schemaVersion: 1;
  readonly compatibility: iPublicConfigurationCompatibility;
  readonly participantCount: 2;
  readonly allowedEntryRefs: readonly iDefinitionRef[];
  readonly sharedEdit: boolean;
}

export type iPublicConfigurationCandidate = iPublicConfigurationBase &
  (
    | {
        readonly modeKind: 'sandbox';
        readonly constructionBudget: { readonly kind: 'unlimitedConstruction' };
      }
    | {
        readonly modeKind: 'battleArena';
        readonly constructionBudget: {
          readonly kind: 'finiteConstructionBudget';
          readonly limitUnits: number;
        };
      }
  );

export type tPublicConfigurationCatalog = Pick<iDefinitionCatalog, 'revision' | 'readEntry'>;

export type tPublicConfigurationResult =
  | { readonly kind: 'ok'; readonly value: iPublicConfigurationCandidate }
  | { readonly kind: 'rejected'; readonly reason: 'invalidConfiguration' };
