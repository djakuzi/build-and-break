// DC07.7G — selected status decode, with no implicit handler invocation.
import type { tSelectedStatusMessage } from '../contracts/commandResult.types';
import type { iQualificationManifest } from '../registry/messageDescriptor.types';
import {
  selectQualifiedDescriptor,
  validateSelectedPayload,
} from '../validation/validateProtocolMessage';
import { decodeFrameHeader, FRAME_HEADER_BYTES, readOwnedFrameSpan } from './decodeFrameHeader';
import type { iQualificationRoute, tBoundedJsonParser, tProtocolResult } from './frame.types';

export function decodeFrame(
  input: unknown,
  route: iQualificationRoute,
  manifest: iQualificationManifest,
  parse: tBoundedJsonParser,
): tProtocolResult<tSelectedStatusMessage> {
  // F-A..C: actual complete bytes, fixed header, canonical registry cap.
  const header = decodeFrameHeader(input, route.routeCap);
  if (header.kind === 'rejected') return header;
  if (header.value.bodyKind !== 'json')
    return Object.freeze({ kind: 'rejected', reason: 'reservedType' });

  // F-D: no body parse for unselected, wrong-direction or inactive routes.
  const descriptor = selectQualifiedDescriptor(header.value.messageId, route, manifest);
  if (descriptor.kind === 'rejected') return descriptor;
  const bytes = readOwnedFrameSpan(input);
  if (!bytes || bytes.byteLength !== header.value.frameBytes)
    throw Error('Trusted frame custody changed');

  const rawCap =
    Math.min(route.routeCap, descriptor.value.maxEncodedBytes) - FRAME_HEADER_BYTES;
  // R uses ordinary structural limits even when the per-type byte cap is
  // 2048. Borrow the exact bounded body span only for this synchronous call.
  const body = new Uint8Array(
    bytes.buffer,
    bytes.byteOffset + FRAME_HEADER_BYTES,
    header.value.bodyLength,
  );
  const parsed = parse(body, 'ordinary', rawCap);
  if (parsed.kind === 'rejected') return parsed;
  if (parsed.kind !== 'ok') throw Error('Invalid trusted JSON parser result');

  // F-E: exact selected schema, own correlation, scope and owner predicate.
  // Never return the raw parsed tree or borrowed bytes.
  return validateSelectedPayload(descriptor.value, parsed.value, route);
}
