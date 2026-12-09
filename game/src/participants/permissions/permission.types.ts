import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';
import type { iParticipantRegistry } from '../participant/participant.types';

interface iPermissionActor {
  readonly participantId: number;
  readonly ruleRevision: number;
}

export interface iPermissionEndpoint {
  readonly partId: number;
  readonly expectedConfigRevision: number;
}

// Permission-only query. Geometry, configuration and mount intent belong to actual commands.
export type tPermissionQuery = iPermissionActor &
  (
    | { readonly kind: 'create'; readonly entryRef: iDefinitionRef }
    | ({ readonly kind: 'reconfigure' | 'remove' } & iPermissionEndpoint)
    | {
        readonly kind: 'connect';
        readonly entryRef: iDefinitionRef;
        readonly a: iPermissionEndpoint;
        readonly b: iPermissionEndpoint;
      }
    | {
        readonly kind: 'disconnect';
        readonly connectionId: number;
        readonly expectedConnectionRevision: number;
      }
  );

export interface iPermissionPartFact {
  readonly partId: number;
  readonly ownerId: number;
  readonly definitionRef: iDefinitionRef;
  readonly configRevision: number;
}

export interface iPermissionConnectionFact {
  readonly connectionId: number;
  readonly revision: number;
  readonly edgeKind: 'rigid';
  readonly definitionRef: iDefinitionRef;
  readonly aPartId: number;
  readonly bPartId: number;
}

// Current coherent trusted owner read ports, never supplied by an external command.
// Deliberately structural: Participants does not import the Modes implementation.
export interface iPermissionSources {
  readonly roster: Pick<iParticipantRegistry, 'hasParticipant'>;
  readonly mode: {
    readonly rule: { readonly sharedEdit: boolean };
    allows(expectedRevision: unknown, action: unknown, entryRef?: unknown): boolean;
  };
  readonly catalog: Pick<iDefinitionCatalog, 'readPart' | 'readConnection'>;
  readPart(partId: number): unknown;
  readConnection(connectionId: number): unknown;
}

// Internal conservative candidate decision, not a wire reason or admission result.
export type tPermissionDecision =
  | { readonly kind: 'allowedCandidate' }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' };
