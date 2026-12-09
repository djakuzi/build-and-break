// DC07.7B — neutral syntax boundary, not a selected protocol schema or authority.
import { preflightJson } from './preflightJson';
import type { tJsonPreflightFault, tJsonProfile } from './preflightJson';

export type tBoundedJsonFault = tJsonPreflightFault | 'internalCodecFault';

export type tBoundedJsonResult =
  | { readonly kind: 'ok'; readonly value: unknown }
  | { readonly kind: 'rejected'; readonly reason: tBoundedJsonFault };

export function parseBoundedJson(
  input: unknown,
  profile: tJsonProfile,
  rawCap: number,
): tBoundedJsonResult {
  const preflight = preflightJson(input, profile, rawCap);
  if (preflight.kind === 'rejected') return preflight;

  try {
    // Parse exactly the preflighted text once, without a reviver or fallback.
    const value: unknown = JSON.parse(preflight.text);
    // Only the envelope is frozen. The transient value still requires an
    // exact selected schema and independently owned reconstruction.
    return Object.freeze({ kind: 'ok', value });
  } catch {
    // A native parse failure after lexical success is a local codec fault.
    // Do not retain decoded text, native error details, or a partial value.
    return Object.freeze({ kind: 'rejected', reason: 'internalCodecFault' });
  }
}
