// DC07.7E — structural header only, before body decoding or route selection.
import { readReservedMessage } from '../registry/messageIds.const';
import type { tFrameCap } from '../registry/messageIds.const';
import type { tFrameHeaderResult, tHeaderFault } from './frame.types';

export const FRAME_HEADER_BYTES = 12;

function reject(reason: tHeaderFault): tFrameHeaderResult {
  return Object.freeze({ kind: 'rejected', reason });
}

export function assertRouteCap(cap: unknown): asserts cap is tFrameCap {
  if (cap !== 2048 && cap !== 4096 && cap !== 8192)
    throw Error('Invalid trusted frame route cap');
}

// Match-local guard because the approved Core public seam is not yet present.
// Accept only ordinary fixed, non-detached, same-realm Uint8Array views.
// Exclusive ownership and absence of mutation during the call are premises.
export function readOwnedFrameSpan(input: unknown): Uint8Array<ArrayBuffer> | undefined {
  if (
    !ArrayBuffer.isView(input) ||
    !(input instanceof Uint8Array) ||
    Object.getPrototypeOf(input) !== Uint8Array.prototype
  )
    return undefined;
  try {
    const prototype: unknown = Object.getPrototypeOf(Uint8Array.prototype);
    if (typeof prototype !== 'object' || prototype === null) return undefined;
    const slot = (key: string): unknown => {
      const getter = Object.getOwnPropertyDescriptor(prototype, key)?.get;
      if (!getter) throw Error('Missing byte view intrinsic');
      return Reflect.apply(getter, input, []);
    };
    const buffer = slot('buffer');
    if (
      !(buffer instanceof ArrayBuffer) ||
      Object.getPrototypeOf(buffer) !== ArrayBuffer.prototype
    )
      return undefined;
    const resizable = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'resizable')?.get;
    if (resizable && Reflect.apply(resizable, buffer, []) !== false) return undefined;
    const offset = slot('byteOffset');
    const length = slot('byteLength');
    if (typeof offset !== 'number' || typeof length !== 'number') return undefined;
    // Reconstruct the exact native span without copying bytes. This also
    // rejects detached buffers even when native getters report length zero.
    return new Uint8Array(buffer, offset, length);
  } catch {
    return undefined;
  }
}

export function decodeFrameHeader(input: unknown, routeCap: number): tFrameHeaderResult {
  // F-A: validate trusted route cap, actual view and complete frame size.
  assertRouteCap(routeCap);
  const bytes = readOwnedFrameSpan(input);
  if (!bytes) return reject('invalidBytes');
  const frameBytes = bytes.byteLength;
  if (frameBytes < FRAME_HEADER_BYTES) return reject('frameTooShort');
  if (frameBytes > routeCap) return reject('oversize');

  // F-B: inspect fixed header only, using the actual view span.
  const header = new DataView(bytes.buffer, bytes.byteOffset, frameBytes);
  if (header.getUint16(0, false) !== 0x5250) return reject('badMagic');
  if (header.getUint8(2) !== 1 || header.getUint8(3) !== 1)
    return reject('unsupportedVersion');
  if (header.getUint16(6, false) !== 0) return reject('invalidFlags');
  const bodyLength = header.getUint32(8, false);
  if (bodyLength === 0 || bodyLength !== frameBytes - FRAME_HEADER_BYTES)
    return reject('invalidLength');

  // F-C: canonical reservation and complete per-type limit. Header success
  // is deliberately possible for reserved/unselected types, including 903.
  const messageId = header.getUint16(4, false);
  const reserved = readReservedMessage(messageId);
  if (!reserved) return reject('unsupportedType');
  if (frameBytes > reserved.maxEncodedBytes) return reject('oversize');

  return Object.freeze({
    kind: 'ok',
    value: Object.freeze({
      messageId,
      bodyLength,
      frameBytes,
      bodyKind: reserved.bodyKind,
    }),
  });
}
