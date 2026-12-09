import {
  isDefinitionRevision,
  readDefinitionRole,
} from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { iParticipantRegistry } from '../../participants/participant/participant.types';
import type { iCommandContextReader } from '../commandContext.types';
import type { iConstructionPrecheckSources } from '../constructionPrecheck.types';
import type { tConstructionCommand } from '../intents/constructionCommand.types';
import type { iHeldPrecheckSources, tHeldCommand } from '../intents/controlCommand.types';
import { precheckContextualConstructionCommand } from '../precheckContextualConstructionCommand';
import { precheckHeldCommand } from '../precheckHeldCommand';
import type { tAdmissionCommand, tNormalizedAdmissionResult } from './admission.types';

const commonKeys = Object.freeze(['kind', 'participantId', 'payload']);
const constructionKeys = Object.freeze([...commonKeys, 'ruleRevision']);
const bindingKeys = Object.freeze([
  'targetId',
  'interfaceKey',
  'expectedInterfaceRevision',
  'expectedBindingRevision',
]);

function isConstructionKind(kind: unknown): kind is tConstructionCommand['kind'] {
  return (
    kind === 'create' ||
    kind === 'reconfigure' ||
    kind === 'connect' ||
    kind === 'disconnect' ||
    kind === 'remove'
  );
}

function isHeldKind(kind: unknown): kind is tHeldCommand['kind'] {
  return kind === 'setHeldLevel' || kind === 'neutralizeHeld';
}

function invalidNormalized(): never {
  throw new Error('Invalid normalized admission command');
}

function frozenRecord(value: unknown, keys?: readonly string[]): Record<string, unknown> {
  const record = readDefinitionRecord(value);
  if (!record || !Object.isFrozen(value) || (keys && !hasExactDefinitionKeys(record, keys)))
    return invalidNormalized();
  return record;
}

function positive(value: unknown): number {
  if (!isDefinitionRevision(value)) return invalidNormalized();
  return value;
}

function bounded(value: unknown, limit: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > limit)
    return invalidNormalized();
  return value;
}

function axis(value: unknown): void {
  bounded(value, 1);
  if (Object.is(value, -0)) invalidNormalized();
}

function assertEntry(value: unknown): void {
  const record = frozenRecord(value, ['id', 'revision']);
  if (readDefinitionRole(record.id) !== 'entry') invalidNormalized();
  positive(record.revision);
}

function assertConfiguration(value: unknown): void {
  const record = frozenRecord(value);
  if (hasExactDefinitionKeys(record, [])) return;
  if (!hasExactDefinitionKeys(record, ['lengthMeters'])) invalidNormalized();
  const length = record.lengthMeters;
  if (typeof length !== 'number' || !Number.isFinite(length) || length <= 0)
    invalidNormalized();
}

function assertPose(value: unknown): void {
  const pose = frozenRecord(value, ['positionMeters', 'rotation']);
  const position = frozenRecord(pose.positionMeters, ['x', 'y', 'z']);
  bounded(position.x, 10);
  bounded(position.y, 10);
  bounded(position.z, 10);
  const rotation = frozenRecord(pose.rotation, ['x', 'y', 'z', 'w']);
  const norm = Math.hypot(
    bounded(rotation.x, 1.000001),
    bounded(rotation.y, 1.000001),
    bounded(rotation.z, 1.000001),
    bounded(rotation.w, 1.000001),
  );
  // Verify the retained canonical pose without normalizing it a second time.
  if (Math.abs(norm - 1) > 1e-12) invalidNormalized();
}

function assertEndpoint(value: unknown): number {
  const record = frozenRecord(value, ['partId', 'mountKey', 'expectedConfigRevision']);
  if (record.mountKey !== 'minusX' && record.mountKey !== 'plusX') invalidNormalized();
  positive(record.expectedConfigRevision);
  return positive(record.partId);
}

function assertConstruction(kind: tConstructionCommand['kind'], input: unknown): void {
  switch (kind) {
    case 'create': {
      const payload = frozenRecord(input, ['entryRef', 'configuration', 'worldFromPart']);
      assertEntry(payload.entryRef);
      assertConfiguration(payload.configuration);
      assertPose(payload.worldFromPart);
      return;
    }
    case 'reconfigure':
    case 'remove': {
      const keys = ['partId', 'expectedConfigRevision'];
      if (kind === 'reconfigure') keys.push('configuration');
      const payload = frozenRecord(input, keys);
      positive(payload.partId);
      positive(payload.expectedConfigRevision);
      if (kind === 'reconfigure') assertConfiguration(payload.configuration);
      return;
    }
    case 'connect': {
      const payload = frozenRecord(input, ['entryRef', 'a', 'b']);
      assertEntry(payload.entryRef);
      if (assertEndpoint(payload.a) === assertEndpoint(payload.b)) invalidNormalized();
      return;
    }
    case 'disconnect': {
      const payload = frozenRecord(input, ['connectionId', 'expectedConnectionRevision']);
      positive(payload.connectionId);
      positive(payload.expectedConnectionRevision);
    }
  }
}

function assertHeld(kind: tHeldCommand['kind'], input: unknown): void {
  const payload = frozenRecord(
    input,
    kind === 'setHeldLevel' ? [...bindingKeys, 'level'] : bindingKeys,
  );
  positive(payload.targetId);
  positive(payload.expectedInterfaceRevision);
  positive(payload.expectedBindingRevision);
  const key = payload.interfaceKey;
  if (key !== 'locomotion' && key !== 'driveA' && key !== 'driveB') invalidNormalized();
  if (kind === 'neutralizeHeld') return;
  const level = frozenRecord(payload.level);
  if (key === 'locomotion') {
    if (
      level.kind !== 'locomotion' ||
      !hasExactDefinitionKeys(level, ['kind', 'forward', 'right'])
    )
      invalidNormalized();
    axis(level.forward);
    axis(level.right);
    return;
  }
  if (level.kind !== 'drive') invalidNormalized();
  switch (level.mode) {
    case 'coast':
      if (!hasExactDefinitionKeys(level, ['kind', 'mode'])) invalidNormalized();
      return;
    case 'drive':
      if (!hasExactDefinitionKeys(level, ['kind', 'mode', 'throttle', 'steer']))
        invalidNormalized();
      axis(level.throttle);
      axis(level.steer);
      return;
    case 'brake':
      if (
        !hasExactDefinitionKeys(level, ['kind', 'mode', 'strength']) ||
        bounded(level.strength, 1) <= 0
      )
        invalidNormalized();
      return;
    default:
      invalidNormalized();
  }
}

// Integrity check for already owned normalized leaves, not a second owner precheck.
// Closed keys and bounded depth prevent retaining arbitrary data or serialization hooks.
export function assertNormalizedAdmissionCommand(value: unknown): asserts value is tAdmissionCommand {
  const record = frozenRecord(value);
  const kind = record.kind;
  positive(record.participantId);
  if (isConstructionKind(kind)) {
    if (!hasExactDefinitionKeys(record, constructionKeys)) invalidNormalized();
    positive(record.ruleRevision);
    assertConstruction(kind, record.payload);
  } else if (isHeldKind(kind)) {
    if (!hasExactDefinitionKeys(record, commonKeys)) invalidNormalized();
    assertHeld(kind, record.payload);
  } else {
    invalidNormalized();
  }
}

function reject(
  reason: 'invalidShape' | 'invalidValue' | 'notPermitted',
): tNormalizedAdmissionResult {
  return Object.freeze({ kind: 'rejected', reason });
}

// Only the guarded coordinator supplies coherent owner readers and a genuine context.
// Read the originating token once, before any caller-data reflection.
export function normalizeAdmission(
  context: iCommandContextReader,
  roster: iParticipantRegistry,
  readConstruction: () => iConstructionPrecheckSources,
  readHeld: () => iHeldPrecheckSources,
  token: unknown,
  input: unknown,
): tNormalizedAdmissionResult {
  const participantId = context.currentParticipant(token);
  if (!isDefinitionRevision(participantId) || !roster.hasParticipant(participantId))
    return reject('notPermitted');

  const envelope = readDefinitionRecord(input);
  if (!envelope) return reject('invalidShape');

  const kind = envelope.kind;
  const construction = isConstructionKind(kind);
  const held = isHeldKind(kind);
  if (!construction && !held) {
    return reject(
      hasExactDefinitionKeys(envelope, commonKeys) ||
        hasExactDefinitionKeys(envelope, constructionKeys)
        ? 'invalidValue'
        : 'invalidShape',
    );
  }
  if (!hasExactDefinitionKeys(envelope, construction ? constructionKeys : commonKeys))
    return reject('invalidShape');
  if (!isDefinitionRevision(envelope.participantId)) return reject('invalidValue');
  if (envelope.participantId !== participantId) return reject('notPermitted');

  // This read-only adapter lives only for the selected synchronous precheck.
  // Never issue a new token or retain this adapter in the pending command.
  const captured: iCommandContextReader = Object.freeze({
    currentParticipant(candidate: unknown) {
      return candidate === token ? participantId : undefined;
    },
  });
  const result = construction
    ? precheckContextualConstructionCommand(captured, readConstruction(), token, envelope)
    : precheckHeldCommand(captured, readHeld(), token, envelope);

  if (result.kind === 'rejected') {
    if (
      result.reason !== 'invalidShape' &&
      result.reason !== 'invalidValue' &&
      result.reason !== 'notPermitted'
    )
      return invalidNormalized();
    return reject(result.reason);
  }
  assertNormalizedAdmissionCommand(result.value);
  if (result.value.participantId !== participantId || result.value.kind !== kind)
    return invalidNormalized();
  return Object.freeze({ kind: 'ok', value: result.value });
}
