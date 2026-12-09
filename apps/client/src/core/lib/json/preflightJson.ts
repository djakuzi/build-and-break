// DC07.7B — trusted profile selection, exact raw cap and lexical preflight.
import { scanJsonTokens } from './scanJsonTokens';
import type { iJsonLexicalBudget, tJsonScanFault } from './scanJsonTokens';
import { validateUtf8 } from './validateUtf8';
import type { tUtf8Fault } from './validateUtf8';

export type tJsonProfile = 'restricted' | 'ordinary';
export type tJsonPreflightFault = tUtf8Fault | tJsonScanFault;

export type tJsonPreflightResult =
  | {
      readonly kind: 'ok';
      readonly text: string;
      readonly nodes: number;
      readonly maxDepth: number;
    }
  | { readonly kind: 'rejected'; readonly reason: tJsonPreflightFault };

const restrictedBudget: iJsonLexicalBudget = Object.freeze({
  depth: 12,
  nodes: 512,
  arrayElements: 64,
  objectMembers: 64,
  keyBytes: 64,
  stringBytes: 512,
  numberChars: 32,
});

const ordinaryBudget: iJsonLexicalBudget = Object.freeze({
  depth: 24,
  nodes: 4096,
  arrayElements: 1024,
  objectMembers: 128,
  keyBytes: 64,
  stringBytes: 2048,
  numberChars: 32,
});

export function preflightJson(
  input: unknown,
  profile: tJsonProfile,
  rawCap: number,
): tJsonPreflightResult {
  // Profile and cap originate from trusted composition, not the wire body.
  if (profile !== 'restricted' && profile !== 'ordinary')
    throw Error('Invalid trusted JSON profile');
  const restricted = profile === 'restricted';
  const maximum = restricted ? 2036 : 8180;
  if (!Number.isSafeInteger(rawCap) || rawCap < 1 || rawCap > maximum)
    throw Error('Invalid trusted JSON byte cap');

  const decoded = validateUtf8(input, rawCap);
  if (decoded.kind === 'rejected') return decoded;

  // A lowered per-type cap does not change the selected lexical profile.
  const scan = scanJsonTokens(decoded.text, restricted ? restrictedBudget : ordinaryBudget);
  if (scan.kind === 'rejected') return scan;

  return Object.freeze({
    kind: 'ok',
    text: decoded.text,
    nodes: scan.nodes,
    maxDepth: scan.maxDepth,
  });
}
