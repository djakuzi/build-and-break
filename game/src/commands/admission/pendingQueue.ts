import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { iParticipantRegistry } from '../../participants/participant/participant.types';
import type {
  iAcceptedAdmission,
  iPendingCharge,
  iPendingEntry,
  iPendingRoot,
  tAdmissionCommand,
  tAppendPendingResult,
  tRetirePendingResult,
} from './admission.types';
import { assertNormalizedAdmissionCommand } from './normalizeAdmission';

const MAX = Number.MAX_SAFE_INTEGER;
const ENTRY_ALLOWANCE = 128;

interface iUsage extends iPendingCharge {
  readonly count: number;
}

const actorNormal = Object.freeze({ count: 3, retentionBytes: 2048, workUnits: 8 });
const actorAll = Object.freeze({ count: 4, retentionBytes: 2560, workUnits: 9 });
const twoNormal = Object.freeze({ count: 5, retentionBytes: 3840, workUnits: 14 });
const twoAll = Object.freeze({ count: 7, retentionBytes: 4864, workUnits: 16 });

function invalidRoot(): never {
  throw new Error('Invalid pending root');
}

function nonnegative(value: unknown): number {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    Object.is(value, -0)
  )
    return invalidRoot();
  return value;
}

function record(value: unknown, keys: readonly string[]): Record<string, unknown> {
  const result = readDefinitionRecord(value);
  if (!result || !Object.isFrozen(value) || !hasExactDefinitionKeys(result, keys))
    return invalidRoot();
  return result;
}

function dense(value: unknown, min: number, max: number): readonly unknown[] {
  const result = readDefinitionArray(value, min, max);
  if (result.kind !== 'ok' || !Object.isFrozen(value)) return invalidRoot();
  return result.value;
}

function assertRoster(roster: iParticipantRegistry): void {
  const ids = dense(roster.participantIds, 1, 2);
  let previous = 0;
  for (const id of ids) {
    if (!isDefinitionRevision(id) || id <= previous || !roster.hasParticipant(id)) invalidRoot();
    previous = id;
  }
}

function globalLimit(size: number, reserve: boolean): iUsage {
  if (size === 1) return reserve ? actorAll : actorNormal;
  return reserve ? twoAll : twoNormal;
}

function usage(entries: readonly iPendingEntry[], participantId?: number): iUsage {
  let count = 0;
  let retentionBytes = 0;
  let workUnits = 0;
  for (const entry of entries) {
    if (participantId !== undefined && entry.command.participantId !== participantId) continue;
    count++;
    retentionBytes += entry.charge.retentionBytes;
    workUnits += entry.charge.workUnits;
  }
  return { count, retentionBytes, workUnits };
}

function within(current: iUsage, limit: iUsage): boolean {
  return (
    current.count <= limit.count &&
    current.retentionBytes <= limit.retentionBytes &&
    current.workUnits <= limit.workUnits
  );
}

function fits(
  total: iUsage,
  own: iUsage,
  charge: iPendingCharge,
  allLimit: iUsage,
  ownLimit: iUsage,
): boolean {
  // Fixed precedence: global count, actor count, global bytes, actor bytes,
  // global work, actor work. All failures have the same scoped reason.
  return (
    1 <= allLimit.count - total.count &&
    1 <= ownLimit.count - own.count &&
    charge.retentionBytes <= allLimit.retentionBytes - total.retentionBytes &&
    charge.retentionBytes <= ownLimit.retentionBytes - own.retentionBytes &&
    charge.workUnits <= allLimit.workUnits - total.workUnits &&
    charge.workUnits <= ownLimit.workUnits - own.workUnits
  );
}

// Conservative qualification charge, not actual heap usage or serialized wire size.
export function chargeCommand(command: tAdmissionCommand): iPendingCharge {
  assertNormalizedAdmissionCommand(command);
  let retentionBytes: number;
  let workUnits: number;
  switch (command.kind) {
    case 'create':
      retentionBytes = 1024;
      workUnits = 3;
      break;
    case 'reconfigure':
      retentionBytes = 768;
      workUnits = 2;
      break;
    case 'connect':
      retentionBytes = 1024;
      workUnits = 5;
      break;
    case 'disconnect':
    case 'remove':
      retentionBytes = 512;
      workUnits = 2;
      break;
    case 'setHeldLevel':
      retentionBytes = 768;
      workUnits = 1;
      break;
    case 'neutralizeHeld':
      retentionBytes = 512;
      workUnits = 1;
      break;
  }
  // Serialize only the exact frozen, bounded semantic leaf checked above.
  const encoded = JSON.stringify(command);
  if (
    typeof encoded !== 'string' ||
    /[^\x00-\x7f]/.test(encoded) ||
    encoded.length > retentionBytes - ENTRY_ALLOWANCE
  )
    throw new Error('Invalid pending command charge');
  return Object.freeze({ retentionBytes, workUnits });
}

export function createPendingRoot(roster: iParticipantRegistry): iPendingRoot {
  assertRoster(roster);
  return Object.freeze({
    completedTick: 0,
    continuationRevision: 0,
    lastCommandId: 0,
    participants: Object.freeze(
      roster.participantIds.map((participantId) =>
        Object.freeze({ participantId, lastCorrelationId: 0 }),
      ),
    ),
    pending: Object.freeze([]),
  });
}

// Validate the exact private continuation before using any retained command or charge.
// A malformed trusted root is an integrity fault, never an expected capacity denial.
export function assertPendingRoot(roster: iParticipantRegistry, root: iPendingRoot): void {
  assertRoster(roster);
  const fields = record(root, [
    'completedTick',
    'continuationRevision',
    'lastCommandId',
    'participants',
    'pending',
  ]);
  const tick = nonnegative(fields.completedTick);
  const revision = nonnegative(fields.continuationRevision);
  const last = nonnegative(fields.lastCommandId);
  if (last > MAX - tick || revision !== tick + last) invalidRoot();

  const size = roster.participantIds.length;
  const participants = dense(fields.participants, size, size);
  const limit = globalLimit(size, true);
  const entries = dense(fields.pending, 0, limit.count);
  if (
    entries.length > last ||
    (tick === 0 && entries.length !== last) ||
    ((tick === MAX || revision === MAX) && entries.length !== 0)
  )
    invalidRoot();

  const suffix = new Map<number, number>();
  let sum = 0;
  for (let i = 0; i < participants.length; i++) {
    const participant = record(participants[i], ['participantId', 'lastCorrelationId']);
    const id = participant.participantId;
    if (!isDefinitionRevision(id) || id !== roster.participantIds[i]) invalidRoot();
    const counter = nonnegative(participant.lastCorrelationId);
    if (counter > MAX - sum) invalidRoot();
    sum += counter;
    suffix.set(id, counter);
  }
  if (sum !== last) invalidRoot();

  // Walk backwards from the last allocated IDs. This validates contiguous suffixes
  // without computing MAX + 1 and without replaying prior history.
  let expectedId = last;
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = record(entries[i], [
      'commandId',
      'correlationId',
      'earliestEligibleTick',
      'command',
      'charge',
    ]);
    if (
      !isDefinitionRevision(entry.commandId) ||
      entry.commandId !== expectedId ||
      !isDefinitionRevision(entry.correlationId) ||
      !isDefinitionRevision(entry.earliestEligibleTick) ||
      tick === MAX ||
      entry.earliestEligibleTick !== tick + 1
    )
      invalidRoot();
    const command = entry.command;
    assertNormalizedAdmissionCommand(command);
    const counter = suffix.get(command.participantId);
    if (counter === undefined || counter !== entry.correlationId) invalidRoot();
    suffix.set(command.participantId, counter - 1);
    expectedId--;
    const charge = record(entry.charge, ['retentionBytes', 'workUnits']);
    const expected = chargeCommand(command);
    if (
      charge.retentionBytes !== expected.retentionBytes ||
      charge.workUnits !== expected.workUnits
    )
      invalidRoot();
  }

  if (tick === 0 && [...suffix.values()].some((counter) => counter !== 0)) invalidRoot();

  // Only a batch containing neutralization may exceed the ordinary limits.
  // All entries, including neutralizations, count against the selected limits.
  const containsReserve = root.pending.some((entry) => entry.command.kind === 'neutralizeHeld');
  if (!within(usage(root.pending), globalLimit(size, containsReserve))) invalidRoot();
  for (const id of roster.participantIds) {
    const hasReserve = root.pending.some(
      (entry) => entry.command.participantId === id && entry.command.kind === 'neutralizeHeld',
    );
    if (!within(usage(root.pending, id), hasReserve ? actorAll : actorNormal)) invalidRoot();
  }
}

function rejectAppend(reason: 'capacity' | 'exhausted'): tAppendPendingResult {
  return Object.freeze({ kind: 'rejected', reason });
}

// Pure candidate builder: no token, context refresh, owner mutation or publication.
export function appendPending(
  roster: iParticipantRegistry,
  root: iPendingRoot,
  command: tAdmissionCommand,
): tAppendPendingResult {
  assertPendingRoot(roster, root);
  const charge = chargeCommand(command);
  const participant = root.participants.find(
    (entry) => entry.participantId === command.participantId,
  );
  if (!participant) return invalidRoot();

  if (
    root.completedTick === MAX ||
    root.continuationRevision > MAX - 2 ||
    root.lastCommandId === MAX ||
    participant.lastCorrelationId === MAX
  )
    return rejectAppend('exhausted');

  const reserve = command.kind === 'neutralizeHeld';
  if (
    !fits(
      usage(root.pending),
      usage(root.pending, command.participantId),
      charge,
      globalLimit(root.participants.length, reserve),
      reserve ? actorAll : actorNormal,
    )
  )
    return rejectAppend('capacity');

  const commandId = root.lastCommandId + 1;
  const correlationId = participant.lastCorrelationId + 1;
  const earliestEligibleTick = root.completedTick + 1;
  const entry: iPendingEntry = Object.freeze({
    commandId,
    correlationId,
    earliestEligibleTick,
    command,
    charge,
  });
  const next: iPendingRoot = Object.freeze({
    completedTick: root.completedTick,
    continuationRevision: root.continuationRevision + 1,
    lastCommandId: commandId,
    participants: Object.freeze(
      root.participants.map((current) =>
        current === participant
          ? Object.freeze({
              participantId: current.participantId,
              lastCorrelationId: correlationId,
            })
          : current,
      ),
    ),
    pending: Object.freeze([...root.pending, entry]),
  });
  assertPendingRoot(roster, next);
  const receipt: iAcceptedAdmission = Object.freeze({
    kind: 'accepted',
    correlationId,
    earliestEligibleTick,
  });
  return Object.freeze({ kind: 'accepted', root: next, receipt });
}

// Prepare the next root for a complete sealed batch, including an explicit empty tick.
// This is not a commit: the coordinator must finish all owner/artifact checks first.
export function retirePending(
  roster: iParticipantRegistry,
  root: iPendingRoot,
): tRetirePendingResult {
  assertPendingRoot(roster, root);
  if (root.completedTick === MAX || root.continuationRevision === MAX)
    return Object.freeze({ kind: 'rejected', reason: 'exhausted' });
  const next: iPendingRoot = Object.freeze({
    completedTick: root.completedTick + 1,
    continuationRevision: root.continuationRevision + 1,
    lastCommandId: root.lastCommandId,
    participants: root.participants,
    pending: Object.freeze([]),
  });
  assertPendingRoot(roster, next);
  return Object.freeze({ kind: 'ok', value: next });
}
