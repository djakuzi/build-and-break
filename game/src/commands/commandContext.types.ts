declare const commandContextBrand: unique symbol;

// Compile-time opaque capability; runtime authority is private object identity.
export type tCommandContextToken = { readonly [commandContextBrand]: true };

export type tCommandContextPhase = 'ready' | 'paused' | 'protected';

// Trusted local composition only. Not a public Game, wire or authentication API.
export interface iCommandContext {
  issue(participantId: unknown): tCommandContextToken | undefined;
  currentParticipant(token: unknown): number | undefined;
  setPhase(phase: unknown): boolean;
  advanceView(): boolean;
  replaceIncarnation(): boolean;
  retire(): boolean;
}

export type iCommandContextReader = Pick<iCommandContext, 'currentParticipant'>;

export type tBindingContextProbeResult =
  | { readonly kind: 'allowedCandidate' }
  | { readonly kind: 'rejected'; readonly reason: 'notPermitted' };
