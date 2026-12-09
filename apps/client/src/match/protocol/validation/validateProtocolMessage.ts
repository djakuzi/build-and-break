// DC07.7G — local qualification policy, not authenticated transport or Game authority.
import { assertRouteCap } from '../codec/decodeFrameHeader';
import type { iQualificationRoute, tCodecFault, tProtocolResult } from '../codec/frame.types';
import type { tSelectedStatusMessage } from '../contracts/commandResult.types';
import type {
  iEnabledCandidateDescriptor,
  iQualificationManifest,
} from '../registry/messageDescriptor.types';
import { readReservedMessage } from '../registry/messageIds.const';
import {
  decodeSelectedStatus,
  readCommandRef,
  readRunContext,
} from '../schemas/commandResult.schema';

function reject<F extends tCodecFault>(
  reason: F,
): { readonly kind: 'rejected'; readonly reason: F } {
  return Object.freeze({ kind: 'rejected', reason });
}

function decision(value: unknown): boolean {
  if (value === true) return true;
  if (value === false || value === undefined) return false;
  throw Error('Invalid trusted qualification predicate result');
}

// F-D: phase is a predecode capability; its first argument is deliberately
// undefined. It may inspect the trusted local route, never the received body.
export function selectQualifiedDescriptor(
  messageId: unknown,
  route: iQualificationRoute,
  manifest: iQualificationManifest,
): tProtocolResult<iEnabledCandidateDescriptor> {
  assertRouteCap(route.routeCap);
  const reserved = readReservedMessage(messageId);
  if (!reserved) return reject('unsupportedType');
  if (
    reserved.bodyKind !== 'json' ||
    (messageId !== 603 && messageId !== 604) ||
    manifest.purpose !== 'qualification-only' ||
    manifest.profileId !== 'thin-status-qualification' ||
    manifest.profileRevision !== 1
  )
    return reject('reservedType');

  const descriptor = manifest.enabled.find((item) => item.messageId === messageId);
  if (!descriptor) return reject('reservedType');
  // Manifest originates from createEnabledRegistry. Recheck its selected
  // identity at this boundary, without treating it as live authorization.
  if (
    descriptor.variant !==
      (messageId === 603 ? 'status-request' : 'authority-outcome-unknown') ||
    descriptor.profileId !== manifest.profileId ||
    descriptor.profileRevision !== manifest.profileRevision ||
    descriptor.schemaRevision !== 1 ||
    descriptor.descriptorRevision !== 1 ||
    descriptor.direction !== reserved.direction ||
    descriptor.context !== 'R' ||
    descriptor.trafficClass !== reserved.trafficClass ||
    descriptor.maxEncodedBytes !== reserved.maxEncodedBytes
  )
    return reject('reservedType');

  if (
    route.phase !== 'active' ||
    route.activeVerified !== true ||
    route.direction !== descriptor.direction
  )
    return reject('ineligibleRoute');
  if (!decision(descriptor.phase(undefined, route))) return reject('ineligibleRoute');

  return Object.freeze({ kind: 'ok', value: descriptor });
}

// S-A/S-B: the chosen callable is bound by qualification evidence. Re-read
// its successful value through the concrete schema so no generic unknown
// payload or mutable descriptor-owned object escapes this boundary.
export function validateSelectedPayload(
  descriptor: iEnabledCandidateDescriptor,
  input: unknown,
  route: iQualificationRoute,
): tProtocolResult<tSelectedStatusMessage> {
  const decoded = descriptor.decode(input);
  if (decoded.kind === 'rejected') {
    if (decoded.reason !== 'schemaMismatch') throw Error('Invalid trusted schema rejection');
    return reject('schemaMismatch');
  }
  if (decoded.kind !== 'ok') throw Error('Invalid trusted schema result');
  const selected = decodeSelectedStatus(descriptor.messageId, decoded.value);
  if (selected.kind === 'rejected') throw Error('Invalid trusted schema success');

  const context = readRunContext(route.context);
  const commandRef = readCommandRef(route.commandRef);
  if (!context || !commandRef) throw Error('Invalid trusted qualification correlation');

  const body = selected.value.body;
  if (
    body.context.sessionId !== context.sessionId ||
    body.context.connectionGeneration !== context.connectionGeneration ||
    body.context.runId !== context.runId ||
    body.context.authorityId !== context.authorityId ||
    body.payload.commandRef.operationOrdinal !== commandRef.operationOrdinal ||
    body.payload.commandRef.requestId !== commandRef.requestId
  )
    return reject('ineligibleRoute');

  if (!decision(descriptor.scope(body, route))) return reject('ownerDenied');
  if (!decision(descriptor.owner(body, route))) return reject('ownerDenied');
  return selected;
}

export function validateProtocolMessage(
  messageId: unknown,
  input: unknown,
  route: iQualificationRoute,
  manifest: iQualificationManifest,
): tProtocolResult<tSelectedStatusMessage> {
  const selected = selectQualifiedDescriptor(messageId, route, manifest);
  if (selected.kind === 'rejected') return selected;
  return validateSelectedPayload(selected.value, input, route);
}

// Only the explicit fixture consumer invokes a handler. Recheck phase,
// correlation and both predicates against the supplied current route.
// There is no sequence advance, replay, ledger or live dispatch here.
export function invokeQualifiedStatus(
  candidate: tSelectedStatusMessage,
  route: iQualificationRoute,
  manifest: iQualificationManifest,
): tProtocolResult<tSelectedStatusMessage> {
  const descriptor = selectQualifiedDescriptor(candidate.messageId, route, manifest);
  if (descriptor.kind === 'rejected') return descriptor;
  const checked = validateSelectedPayload(descriptor.value, candidate.body, route);
  if (checked.kind === 'rejected') return checked;
  descriptor.value.handle(checked.value.body, route);
  return checked;
}
