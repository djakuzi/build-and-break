import { assertNormalizedAdmissionCommand } from '../commands/admission/normalizeAdmission';
import type { iPendingEntry } from '../commands/admission/admission.types';
import { isDefinitionRevision } from '../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type { iParticipantRegistry } from '../participants/participant/participant.types';
import { neutralHeldLevel, validateHeldLevel } from '../participants/control/validateHeldLevel';
import type {
  iPreparedArtifacts,
  iPreparedHeldEvent,
  iScopedItem,
  iScopedParticipantBatch,
  tCommittedHeldEvent,
  tCommittedOutcome,
  tHeldEventCandidate,
  tHeldEventLevel,
  tPreparedOutcome,
  tScopedFact,
  tScopedHeldEvent,
  tScopedOutcome,
} from './candidateEvent.types';

const RESULT_BYTES = 512;
const EVENT_BYTES = 768;
const SCOPED_RESULT_BYTES = 256;
const SCOPED_EVENT_BYTES = 512;
const PRIVATE_BYTES = 9216;
const SCOPED_BYTES = 3328;
const ENVELOPE_BYTES = 256;
const outcomeKeys = ['kind', 'correlationId', 'commandKind'];
const privateKeys = ['commandId', 'participantId'];
const eventKeys = [
  'kind',
  'correlationId',
  'targetId',
  'interfaceKey',
  'interfaceRevision',
  'bindingRevision',
  'level',
];

function invalid(): never {
  throw new Error('Invalid candidate event artifacts');
}

function record(value: unknown, keys?: readonly string[]): Record<string, unknown> {
  const data = readDefinitionRecord(value);
  if (!data || !Object.isFrozen(value) || (keys && !hasExactDefinitionKeys(data, keys)))
    return invalid();
  return data;
}

function dense(value: unknown, max: number): readonly unknown[] {
  const data = readDefinitionArray(value, 0, max);
  if (data.kind !== 'ok' || !Object.isFrozen(value)) return invalid();
  return data.value;
}

function positive(value: unknown): number {
  if (!isDefinitionRevision(value)) return invalid();
  return value;
}

function commandKind(value: unknown): boolean {
  return (
    value === 'create' ||
    value === 'reconfigure' ||
    value === 'connect' ||
    value === 'disconnect' ||
    value === 'remove' ||
    value === 'setHeldLevel' ||
    value === 'neutralizeHeld'
  );
}

function isHeld(kind: unknown): boolean {
  return kind === 'setHeldLevel' || kind === 'neutralizeHeld';
}

function authorized(value: unknown): boolean {
  if (value === true) return true;
  if (value === false || value === undefined) return false;
  return invalid();
}

// Called only on closed, frozen, already validated data. No arbitrary graph serialization.
function bytes(value: unknown, max: number): number {
  const encoded = JSON.stringify(value);
  if (typeof encoded !== 'string' || /[^\x00-\x7f]/.test(encoded) || encoded.length > max)
    return invalid();
  return encoded.length;
}

// Compare exact known plain-data leaves, including canonical signed zero.
// Both operands have already passed bounded shape checks.
function sameData(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null)
    return false;
  const left = readDefinitionRecord(a);
  const right = readDefinitionRecord(b);
  return (
    left !== undefined &&
    right !== undefined &&
    hasExactDefinitionKeys(right, Object.keys(left)) &&
    Object.keys(left).every((key) => sameData(left[key], right[key]))
  );
}

function copyLevel(key: unknown, input: unknown): tHeldEventLevel {
  if (key !== 'locomotion' && key !== 'driveA' && key !== 'driveB') return invalid();
  record(input);
  const parsed = validateHeldLevel(key, input);
  if (parsed.kind !== 'ok' || !sameData(parsed.value, input)) return invalid();
  // Preserve the interface/level discriminant without casting or retaining an owner alias.
  if (key === 'locomotion' && parsed.value.kind === 'locomotion')
    return { interfaceKey: key, level: parsed.value };
  if (key !== 'locomotion' && parsed.value.kind === 'drive')
    return { interfaceKey: key, level: parsed.value };
  return invalid();
}

function checkOutcome(value: unknown, prepared: boolean, scoped: boolean): void {
  const data = record(value);
  const applied = prepared ? 'appliedCandidate' : 'applied';
  const rejected = prepared ? 'rejectedCandidate' : 'executionRejected';
  if (data.kind !== applied && data.kind !== rejected) invalid();
  const keys = [...outcomeKeys];
  if (!scoped) keys.push(...privateKeys);
  if (!prepared) keys.push('completedTick');
  if (data.kind === rejected) {
    keys.push('reason');
    if (data.reason !== 'notPermitted') invalid();
  }
  if (!hasExactDefinitionKeys(data, keys) || !commandKind(data.commandKind)) invalid();
  positive(data.correlationId);
  if (!scoped) {
    positive(data.commandId);
    positive(data.participantId);
  }
  if (!prepared) positive(data.completedTick);
}

function checkEvent(value: unknown, committed: boolean, scoped: boolean): void {
  const keys = [...eventKeys];
  if (!scoped) keys.push(...privateKeys);
  if (committed) {
    keys.push('completedTick');
    if (!scoped) keys.push('ordinal');
  }
  const data = record(value, keys);
  if (data.kind !== 'heldLevelChanged') invalid();
  positive(data.correlationId);
  positive(data.targetId);
  positive(data.interfaceRevision);
  positive(data.bindingRevision);
  if (!scoped) {
    positive(data.commandId);
    positive(data.participantId);
    if (committed) positive(data.ordinal);
  }
  if (committed) positive(data.completedTick);
  copyLevel(data.interfaceKey, data.level);
}

function resultFrom(outcome: tPreparedOutcome, completedTick: number): tCommittedOutcome {
  const identity = {
    commandId: outcome.commandId,
    participantId: outcome.participantId,
    correlationId: outcome.correlationId,
    commandKind: outcome.commandKind,
    completedTick,
  };
  return outcome.kind === 'appliedCandidate'
    ? Object.freeze({ kind: 'applied', ...identity })
    : Object.freeze({ kind: 'executionRejected', ...identity, reason: 'notPermitted' });
}

function eventFrom(
  event: tHeldEventCandidate,
  completedTick: number,
  ordinal: number,
): tCommittedHeldEvent {
  return Object.freeze({
    kind: 'heldLevelChanged',
    commandId: event.commandId,
    participantId: event.participantId,
    correlationId: event.correlationId,
    targetId: event.targetId,
    interfaceRevision: event.interfaceRevision,
    bindingRevision: event.bindingRevision,
    ...copyLevel(event.interfaceKey, event.level),
    completedTick,
    ordinal,
  });
}

function projectResult(outcome: tCommittedOutcome): tScopedOutcome {
  const identity = {
    correlationId: outcome.correlationId,
    commandKind: outcome.commandKind,
    completedTick: outcome.completedTick,
  };
  return outcome.kind === 'applied'
    ? Object.freeze({ kind: 'applied', ...identity })
    : Object.freeze({ kind: 'executionRejected', ...identity, reason: 'notPermitted' });
}

function projectEvent(event: tCommittedHeldEvent): tScopedHeldEvent {
  return Object.freeze({
    kind: 'heldLevelChanged',
    correlationId: event.correlationId,
    completedTick: event.completedTick,
    targetId: event.targetId,
    interfaceRevision: event.interfaceRevision,
    bindingRevision: event.bindingRevision,
    ...copyLevel(event.interfaceKey, event.level),
  });
}

function maximumFits(results: number, events: number, scoped: boolean): boolean {
  return scoped
    ? results <= 4 &&
        events <= results &&
        results * SCOPED_RESULT_BYTES + events * SCOPED_EVENT_BYTES + ENVELOPE_BYTES <=
          SCOPED_BYTES
    : results <= 7 &&
        events <= results &&
        results * RESULT_BYTES + events * EVENT_BYTES + ENVELOPE_BYTES <= PRIVATE_BYTES;
}

// Reserve required output capacity before any owner operation, regardless of listeners.
export function reserveCandidateArtifacts(
  roster: iParticipantRegistry,
  pending: readonly iPendingEntry[],
): void {
  const size = roster.participantIds.length;
  if (size !== 1 && size !== 2) invalid();
  dense(pending, size === 1 ? 4 : 7);
  const counts = new Map<number, { results: number; events: number }>();
  for (const id of roster.participantIds) {
    if (!isDefinitionRevision(id) || counts.has(id) || !roster.hasParticipant(id)) invalid();
    counts.set(id, { results: 0, events: 0 });
  }
  let previous = 0;
  let events = 0;
  for (const entry of pending) {
    record(entry, ['commandId', 'correlationId', 'earliestEligibleTick', 'command', 'charge']);
    if (positive(entry.commandId) <= previous) invalid();
    previous = entry.commandId;
    positive(entry.correlationId);
    positive(entry.earliestEligibleTick);
    assertNormalizedAdmissionCommand(entry.command);
    const count = counts.get(entry.command.participantId);
    if (!count) return invalid();
    count.results++;
    if (isHeld(entry.command.kind)) {
      count.events++;
      events++;
    }
  }
  if (!maximumFits(pending.length, events, false)) invalid();
  for (const count of counts.values())
    if (!maximumFits(count.results, count.events, true)) invalid();
}

function matchesOutcome(entry: iPendingEntry, outcome: tPreparedOutcome): boolean {
  return (
    outcome.commandId === entry.commandId &&
    outcome.correlationId === entry.correlationId &&
    outcome.participantId === entry.command.participantId &&
    outcome.commandKind === entry.command.kind
  );
}

function matchesEvent(entry: iPendingEntry, event: tHeldEventCandidate): boolean {
  const command = entry.command;
  if (command.kind !== 'setHeldLevel' && command.kind !== 'neutralizeHeld') return false;
  const payload = command.payload;
  return (
    event.commandId === entry.commandId &&
    event.correlationId === entry.correlationId &&
    event.participantId === command.participantId &&
    event.targetId === payload.targetId &&
    event.interfaceKey === payload.interfaceKey &&
    event.interfaceRevision === payload.expectedInterfaceRevision &&
    event.bindingRevision === payload.expectedBindingRevision &&
    sameData(
      event.level,
      command.kind === 'setHeldLevel'
        ? command.payload.level
        : neutralHeldLevel(payload.interfaceKey),
    )
  );
}

// Validate a completed private artifact candidate and its independently owned projections.
// Authorization itself belongs to prepareCandidateEvents and the trusted owner ports.
export function assertArtifactBudget(artifacts: iPreparedArtifacts): void {
  record(artifacts, ['results', 'events', 'scoped']);
  dense(artifacts.results, 7);
  dense(artifacts.events, 7);
  dense(artifacts.scoped, 2);
  if (!maximumFits(artifacts.results.length, artifacts.events.length, false)) invalid();

  const byActor = new Map<number, { last: number; count: number }>();
  const positions = new Map<number, number>();
  let previous = 0;
  let tick: number | undefined;
  let ordinal = 0;
  let eventIndex = 0;
  for (const result of artifacts.results) {
    checkOutcome(result, false, false);
    if (result.commandId <= previous || (tick !== undefined && result.completedTick !== tick))
      invalid();
    previous = result.commandId;
    tick = result.completedTick;
    const own = byActor.get(result.participantId) ?? { last: 0, count: 0 };
    if (result.correlationId <= own.last || own.count === 4) invalid();
    byActor.set(result.participantId, { last: result.correlationId, count: own.count + 1 });
    positions.set(result.commandId, ++ordinal);
    bytes(result, RESULT_BYTES);

    const event = artifacts.events[eventIndex];
    if (event) {
      checkEvent(event, true, false);
      if (event.commandId < result.commandId) invalid();
      if (event.commandId === result.commandId) {
        if (
          result.kind !== 'applied' ||
          !isHeld(result.commandKind) ||
          event.participantId !== result.participantId ||
          event.correlationId !== result.correlationId ||
          event.completedTick !== tick ||
          event.ordinal !== ++ordinal
        )
          invalid();
        bytes(event, EVENT_BYTES);
        eventIndex++;
      }
    }
  }
  if (eventIndex !== artifacts.events.length || byActor.size > 2) invalid();

  // Allow for private event-time bits and envelope/delimiters in addition to facts.
  const privateLength = bytes(
    { results: artifacts.results, events: artifacts.events },
    PRIVATE_BYTES,
  );
  if (privateLength + artifacts.events.length * 24 > PRIVATE_BYTES) invalid();

  const scopedActors = new Set<number>();
  for (const projected of artifacts.scoped) {
    record(projected, ['participantId', 'batch']);
    const actor = positive(projected.participantId);
    if (scopedActors.has(actor) || !byActor.has(actor)) invalid();
    scopedActors.add(actor);
    const batch = projected.batch;
    record(batch, ['completedTick', 'items']);
    if (batch.completedTick !== tick) invalid();
    dense(batch.items, 8);
    if (batch.items.length === 0) invalid();

    let resultCount = 0;
    let eventCount = 0;
    let previousOrdinal = 0;
    for (let i = 0; i < batch.items.length; i++) {
      const item = batch.items[i];
      if (!item) return invalid();
      record(item, ['order', 'fact']);
      if (item.order !== i + 1) invalid();
      const data = record(item.fact);
      let position: number;
      if (data.kind === 'heldLevelChanged') {
        checkEvent(item.fact, true, true);
        const source = artifacts.events.find(
          (event) => event.participantId === actor && event.correlationId === data.correlationId,
        );
        if (!source || !sameData(item.fact, projectEvent(source))) return invalid();
        position = source.ordinal;
        eventCount++;
        bytes(item, SCOPED_EVENT_BYTES);
      } else {
        checkOutcome(item.fact, false, true);
        const source = artifacts.results.find(
          (result) => result.participantId === actor && result.correlationId === data.correlationId,
        );
        if (!source || !sameData(item.fact, projectResult(source))) return invalid();
        const index = positions.get(source.commandId);
        if (index === undefined) return invalid();
        position = index;
        resultCount++;
        bytes(item, SCOPED_RESULT_BYTES);
      }
      if (position <= previousOrdinal) invalid();
      previousOrdinal = position;
    }
    // A held fact may be authorized while its terminal result is not.
    if (
      resultCount > 4 ||
      eventCount > 4 ||
      resultCount * SCOPED_RESULT_BYTES + eventCount * SCOPED_EVENT_BYTES + ENVELOPE_BYTES >
        SCOPED_BYTES
    )
      invalid();
    bytes(batch, SCOPED_BYTES);
  }
}

// Pure preparation only: nothing here advances the tick or publishes to a listener.
export function prepareCandidateEvents(
  roster: iParticipantRegistry,
  pending: readonly iPendingEntry[],
  nextTick: number,
  outcomes: readonly tPreparedOutcome[],
  heldEvents: readonly iPreparedHeldEvent[],
  allowResult: (outcome: tCommittedOutcome) => boolean | undefined,
  allowHeld: (event: tCommittedHeldEvent) => boolean | undefined,
): iPreparedArtifacts {
  reserveCandidateArtifacts(roster, pending);
  positive(nextTick);
  dense(outcomes, pending.length);
  dense(heldEvents, pending.length);
  if (outcomes.length !== pending.length) invalid();

  const results: tCommittedOutcome[] = [];
  const events: tCommittedHeldEvent[] = [];
  const eventTimeAllowed = new Set<number>();
  let ordinal = 0;
  let eventIndex = 0;
  for (let i = 0; i < pending.length; i++) {
    const entry = pending[i];
    const outcome = outcomes[i];
    if (!entry || !outcome || entry.earliestEligibleTick !== nextTick) return invalid();
    checkOutcome(outcome, true, false);
    if (!matchesOutcome(entry, outcome)) invalid();
    results.push(resultFrom(outcome, nextTick));
    ordinal++;

    const prepared = heldEvents[eventIndex];
    if (prepared) {
      record(prepared, ['event', 'eventTimeAllowed']);
      if (typeof prepared.eventTimeAllowed !== 'boolean') invalid();
      checkEvent(prepared.event, false, false);
      if (prepared.event.commandId < entry.commandId) invalid();
      if (prepared.event.commandId === entry.commandId) {
        if (outcome.kind !== 'appliedCandidate' || !matchesEvent(entry, prepared.event))
          invalid();
        const event = eventFrom(prepared.event, nextTick, ++ordinal);
        events.push(event);
        if (prepared.eventTimeAllowed) eventTimeAllowed.add(event.commandId);
        eventIndex++;
      }
    }
  }
  if (eventIndex !== heldEvents.length) invalid();

  // Validate required private representations before calling any scope reader.
  const privateArtifacts = Object.freeze({
    results: Object.freeze(results),
    events: Object.freeze(events),
    scoped: Object.freeze([]),
  });
  assertArtifactBudget(privateArtifacts);

  const items = new Map<number, iScopedItem[]>();
  function include(participantId: number, fact: tScopedFact): void {
    let own = items.get(participantId);
    if (!own) {
      own = [];
      items.set(participantId, own);
    }
    own.push(Object.freeze({ order: own.length + 1, fact }));
  }
  let nextEvent = 0;
  for (const result of results) {
    if (authorized(allowResult(result))) include(result.participantId, projectResult(result));
    const event = events[nextEvent];
    if (event?.commandId === result.commandId) {
      if (eventTimeAllowed.has(event.commandId) && authorized(allowHeld(event)))
        include(event.participantId, projectEvent(event));
      nextEvent++;
    }
  }

  const scoped: iScopedParticipantBatch[] = [];
  for (const participantId of roster.participantIds) {
    const own = items.get(participantId);
    if (own && own.length > 0) {
      scoped.push(
        Object.freeze({
          participantId,
          batch: Object.freeze({ completedTick: nextTick, items: Object.freeze(own) }),
        }),
      );
    }
  }
  const artifacts: iPreparedArtifacts = Object.freeze({
    results: privateArtifacts.results,
    events: privateArtifacts.events,
    scoped: Object.freeze(scoped),
  });
  assertArtifactBudget(artifacts);
  return artifacts;
}
