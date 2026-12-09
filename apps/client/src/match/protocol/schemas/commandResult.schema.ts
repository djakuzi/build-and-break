// DC07.7F — exact selected schemas after lexical preflight, or for owned outbound DTOs.
import type {
  iAuthorityOutcomeUnknown,
  iCommandRef,
  iCommandStatusBody,
  iCommandStatusRequestBody,
  iRunContext,
  tSelectedStatusMessage,
  tStatusSchemaResult,
} from '../contracts/commandResult.types';

type tRecord = Record<string, unknown>;

// Fixed schema keys only. Never copy arbitrary input keys or invoke accessors.
// Plain own-data validation is not a hostile JavaScript Proxy sandbox.
function readRecord(input: unknown, fields: readonly string[]): tRecord | undefined {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined;
  const prototype: unknown = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) return undefined;
  if (Reflect.ownKeys(input).length !== fields.length) return undefined;

  const copy: tRecord = {};
  for (const field of fields) {
    const property = Object.getOwnPropertyDescriptor(input, field);
    if (!property || !property.enumerable || !Object.hasOwn(property, 'value'))
      return undefined;
    const value: unknown = property.value;
    copy[field] = value;
  }
  return copy;
}

export function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

// A canonical unpadded base64url encoding of exactly 16 bytes has 22 ASCII
// characters and four unused low bits in its final sextet. The final
// character therefore must be A, Q, g or w. No normalization or repair.
export function isCanonicalProtocolId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length === 22 &&
    /^[A-Za-z0-9_-]{21}[AQgw]$/.test(value)
  );
}

export function readRunContext(input: unknown): iRunContext | undefined {
  const item = readRecord(input, [
    'sessionId',
    'connectionGeneration',
    'runId',
    'authorityId',
  ]);
  if (!item) return undefined;
  const { sessionId, connectionGeneration, runId, authorityId } = item;
  if (
    !isCanonicalProtocolId(sessionId) ||
    !isPositiveSafeInteger(connectionGeneration) ||
    !isCanonicalProtocolId(runId) ||
    !isCanonicalProtocolId(authorityId)
  )
    return undefined;
  return Object.freeze({ sessionId, connectionGeneration, runId, authorityId });
}

export function readCommandRef(input: unknown): iCommandRef | undefined {
  const item = readRecord(input, ['operationOrdinal', 'requestId']);
  if (!item) return undefined;
  const { operationOrdinal, requestId } = item;
  if (!isPositiveSafeInteger(operationOrdinal) || !isCanonicalProtocolId(requestId))
    return undefined;
  return Object.freeze({ operationOrdinal, requestId });
}

function readUnknownEvidence(input: unknown): iAuthorityOutcomeUnknown | undefined {
  const item = readRecord(input, ['kind']);
  if (!item || item.kind !== 'authorityOutcomeUnknown') return undefined;
  return Object.freeze({ kind: 'authorityOutcomeUnknown' });
}

interface iPreparedRoot {
  readonly seq: number;
  readonly context: iRunContext;
  readonly payload: unknown;
}

function readRoot(input: unknown): iPreparedRoot | undefined {
  const root = readRecord(input, ['seq', 'context', 'payload']);
  if (!root || !isPositiveSafeInteger(root.seq)) return undefined;
  const context = readRunContext(root.context);
  if (!context) return undefined;
  return { seq: root.seq, context, payload: root.payload };
}

function reject<T>(): tStatusSchemaResult<T> {
  return Object.freeze({ kind: 'rejected', reason: 'schemaMismatch' });
}

export function decodeCommandStatusRequest(
  input: unknown,
): tStatusSchemaResult<iCommandStatusRequestBody> {
  const root = readRoot(input);
  if (!root) return reject();
  const payload = readRecord(root.payload, ['commandRef']);
  if (!payload) return reject();
  const commandRef = readCommandRef(payload.commandRef);
  if (!commandRef) return reject();

  return Object.freeze({
    kind: 'ok',
    value: Object.freeze({
      seq: root.seq,
      context: root.context,
      payload: Object.freeze({ commandRef }),
    }),
  });
}

export function decodeCommandStatus(input: unknown): tStatusSchemaResult<iCommandStatusBody> {
  const root = readRoot(input);
  if (!root) return reject();
  const payload = readRecord(root.payload, ['commandRef', 'evidence']);
  if (!payload) return reject();
  const commandRef = readCommandRef(payload.commandRef);
  if (!commandRef) return reject();
  const evidence = readUnknownEvidence(payload.evidence);
  if (!evidence) return reject();

  // Unknown is an observation variant only. Never manufacture it on denial
  // or admit another evidence kind as a fallback.
  return Object.freeze({
    kind: 'ok',
    value: Object.freeze({
      seq: root.seq,
      context: root.context,
      payload: Object.freeze({ commandRef, evidence }),
    }),
  });
}

// Bind one concrete schema to the selected header identity. This local
// wrapper is not a wire field and does not establish route eligibility.
export function decodeSelectedStatus(
  messageId: unknown,
  input: unknown,
): tStatusSchemaResult<tSelectedStatusMessage> {
  if (messageId === 603) {
    const result = decodeCommandStatusRequest(input);
    if (result.kind === 'rejected') return result;
    return Object.freeze({
      kind: 'ok',
      value: Object.freeze({ messageId: 603, body: result.value }),
    });
  }
  if (messageId === 604) {
    const result = decodeCommandStatus(input);
    if (result.kind === 'rejected') return result;
    return Object.freeze({
      kind: 'ok',
      value: Object.freeze({ messageId: 604, body: result.value }),
    });
  }
  return reject();
}
