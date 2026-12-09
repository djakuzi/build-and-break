import type { iDefinitionRef } from '../identity/definitionRef.types';

export interface iConnectionDefinition {
  readonly kind: 'connection';
  readonly ref: iDefinitionRef;
  readonly edgeKind: 'rigid';
  readonly mountProfile: 'axialEnds';
}
