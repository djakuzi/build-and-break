// DC07.7E — private frame contracts; no transport or live registry authority.
import type { tBodyKind, tFrameCap } from '../registry/messageIds.const';
import type { iRunContext, iCommandRef } from '../contracts/commandResult.types';

export type tHeaderFault =
  | 'invalidBytes'
  | 'frameTooShort'
  | 'oversize'
  | 'badMagic'
  | 'unsupportedVersion'
  | 'invalidFlags'
  | 'invalidLength'
  | 'unsupportedType';

export type tLexicalFault =
  | 'invalidBytes'
  | 'oversize'
  | 'malformedUTF8'
  | 'malformedJSON'
  | 'forbiddenKey'
  | 'duplicateKey'
  | 'complexityLimit'
  | 'internalCodecFault';

export type tCodecFault =
  | tHeaderFault
  | tLexicalFault
  | 'reservedType'
  | 'ineligibleRoute'
  | 'schemaMismatch'
  | 'ownerDenied';

export type tProtocolResult<T, F extends tCodecFault = tCodecFault> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'rejected'; readonly reason: F };

// Structural metadata only. In particular, known reserved types are not
// evidence of a selected descriptor, valid body or authorized dispatch.
export interface iFrameHeader {
  readonly messageId: number;
  readonly bodyLength: number;
  readonly frameBytes: number;
  readonly bodyKind: tBodyKind;
}

export type tFrameHeaderResult = tProtocolResult<iFrameHeader, tHeaderFault>;

export type tJsonProfile = 'restricted' | 'ordinary';

// Structural port: Match does not import an internal Core module.
// The actual bounded Core parser is supplied by the qualification harness.
export type tBoundedJsonParser = (
  input: Uint8Array<ArrayBuffer>,
  profile: tJsonProfile,
  rawCap: number,
) => tProtocolResult<unknown, tLexicalFault>;

export interface iQualificationRoute {
  readonly direction: 'P→A' | 'A→P';
  readonly phase: 'active' | 'recovering' | 'inactive';
  readonly activeVerified: boolean;
  readonly routeCap: tFrameCap;
  readonly context: iRunContext;
  readonly commandRef: iCommandRef;
}
