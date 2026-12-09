import type { iPendingEntry, iPendingRoot } from '../commands/admission/admission.types';
import { assertNormalizedAdmissionCommand } from '../commands/admission/normalizeAdmission';
import { retirePending } from '../commands/admission/pendingQueue';
import type { tConstructionCommand } from '../commands/intents/constructionCommand.types';
import { precheckConstructionCommand } from '../commands/precheckConstructionCommand';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type {
  iPreparedHeldEvent,
  tHeldEventCandidate,
  tPreparedOutcome,
} from '../events/candidateEvent.types';
import {
  prepareCandidateEvents,
  reserveCandidateArtifacts,
} from '../events/prepareCandidateEvents';
import type { iControlEligibilityReader } from '../participants/control/controlBinding.types';
import { assertControlState, matchesCurrentBinding } from '../participants/control/controlRegistry';
import type { tBoundControlSlot } from '../participants/control/controlState.types';
import { applyHeldCommand } from '../participants/control/heldControl';
import { equalHeldLevels } from '../participants/control/validateHeldLevel';
import type { iParticipantRegistry } from '../participants/participant/participant.types';
import type {
  iCandidateOwnerPorts,
  iCandidateOwnerState,
  tPreparedCandidateBatch,
} from './candidateExecution.types';

function invalid(): never {
  throw new Error('Invalid candidate execution state');
}

function frozenRecord(value: unknown, keys: readonly string[]): Record<string, unknown> {
  const data = readDefinitionRecord(value);
  if (!data || !Object.isFrozen(value) || !hasExactDefinitionKeys(data, keys))
    return invalid();
  return data;
}

// Construction validates its own exact state. This wrapper adds no semantic rule.
export function assertCandidateOwnerState<S>(
  roster: iParticipantRegistry,
  state: iCandidateOwnerState<S>,
  ports: iCandidateOwnerPorts<S>,
): void {
  frozenRecord(state, ['construction', 'control']);
  if (
    typeof state.construction !== 'object' ||
    state.construction === null ||
    !Object.isFrozen(state.construction)
  )
    invalid();
  ports.assertConstruction(state.construction);
  assertControlState(roster, state.control);
}

function eligibilityFor<S>(
  state: iCandidateOwnerState<S>,
  ports: iCandidateOwnerPorts<S>,
): iControlEligibilityReader {
  return (participantId, targetId, interfaceKey) =>
    ports.readEligibility(state, participantId, targetId, interfaceKey);
}

function authorized(value: unknown): boolean {
  if (value === true) return true;
  if (value === false || value === undefined) return false;
  return invalid();
}

// Both operands are already checked exact bounded command data, not arbitrary graphs.
function sameData(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  const left = readDefinitionRecord(a);
  const right = readDefinitionRecord(b);
  return (
    left !== undefined &&
    right !== undefined &&
    hasExactDefinitionKeys(right, Object.keys(left)) &&
    Object.keys(left).every((key) => sameData(left[key], right[key]))
  );
}

function assertSameConstruction(
  retained: tConstructionCommand,
  rechecked: tConstructionCommand,
): void {
  assertNormalizedAdmissionCommand(rechecked);
  if (
    retained.kind !== rechecked.kind ||
    retained.participantId !== rechecked.participantId ||
    retained.ruleRevision !== rechecked.ruleRevision
  )
    invalid();

  if (retained.kind === 'create' && rechecked.kind === 'create') {
    // The existing precheck normalizes a temporary quaternion. Keep the original
    // retained pose; allow only rounding-level differences in the rechecked rotation.
    const a = retained.payload;
    const b = rechecked.payload;
    if (
      !sameData(a.entryRef, b.entryRef) ||
      !sameData(a.configuration, b.configuration) ||
      !sameData(a.worldFromPart.positionMeters, b.worldFromPart.positionMeters)
    )
      invalid();
    const qa = a.worldFromPart.rotation;
    const qb = b.worldFromPart.rotation;
    if (
      Math.abs(qa.x - qb.x) > 1e-12 ||
      Math.abs(qa.y - qb.y) > 1e-12 ||
      Math.abs(qa.z - qb.z) > 1e-12 ||
      Math.abs(qa.w - qb.w) > 1e-12
    )
      invalid();
  } else if (!sameData(retained.payload, rechecked.payload)) {
    invalid();
  }
}

function preparedOutcome(entry: iPendingEntry, applied: boolean): tPreparedOutcome {
  const identity = {
    commandId: entry.commandId,
    participantId: entry.command.participantId,
    correlationId: entry.correlationId,
    commandKind: entry.command.kind,
  };
  return applied
    ? Object.freeze({ kind: 'appliedCandidate', ...identity })
    : Object.freeze({ kind: 'rejectedCandidate', ...identity, reason: 'notPermitted' });
}

function heldEvent(entry: iPendingEntry, slot: tBoundControlSlot): tHeldEventCandidate {
  const identity = {
    kind: 'heldLevelChanged' as const,
    commandId: entry.commandId,
    participantId: slot.participantId,
    correlationId: entry.correlationId,
    targetId: slot.targetId,
    interfaceRevision: slot.interfaceRevision,
    bindingRevision: slot.bindingRevision,
  };
  if (slot.interfaceKey === 'locomotion')
    return Object.freeze({
      ...identity,
      interfaceKey: slot.interfaceKey,
      level: slot.heldLevel,
    });
  return Object.freeze({
    ...identity,
    interfaceKey: slot.interfaceKey,
    level: slot.heldLevel,
  });
}

function assertHeldTransition<S>(
  before: iCandidateOwnerState<S>,
  after: iCandidateOwnerState<S>,
  entry: iPendingEntry,
): tBoundControlSlot {
  const actor = entry.command.participantId;
  const original = before.control.find((slot) => slot.participantId === actor);
  const changed = after.control.find((slot) => slot.participantId === actor);
  if (
    !original ||
    original.kind !== 'bound' ||
    !changed ||
    changed.kind !== 'bound' ||
    changed.targetId !== original.targetId ||
    changed.interfaceKey !== original.interfaceKey ||
    changed.interfaceRevision !== original.interfaceRevision ||
    changed.bindingRevision !== original.bindingRevision ||
    equalHeldLevels(changed.heldLevel, original.heldLevel) ||
    before.construction !== after.construction
  )
    return invalid();

  // Every unrelated owner slot must remain the exact previous immutable value.
  for (let i = 0; i < before.control.length; i++) {
    const slot = before.control[i];
    if (!slot) return invalid();
    if (slot.participantId !== actor && after.control[i] !== slot) invalid();
  }
  return changed;
}

// Pure bounded draft processing. No actual tick commit, listeners, context refresh,
// native step, resource debit or transport operation is performed by this helper.
export function executeCandidateBatch<S>(
  roster: iParticipantRegistry,
  root: iPendingRoot,
  state: iCandidateOwnerState<S>,
  ports: iCandidateOwnerPorts<S>,
): tPreparedCandidateBatch<S> {
  assertCandidateOwnerState(roster, state, ports);
  const retirement = retirePending(roster, root);
  if (retirement.kind === 'rejected') return retirement;

  const sealed = root.pending;
  const nextTick = retirement.value.completedTick;
  reserveCandidateArtifacts(roster, sealed);

  let draft = ports.beforeBatch(state, nextTick);
  assertCandidateOwnerState(roster, draft, ports);

  const outcomes: tPreparedOutcome[] = [];
  const events: iPreparedHeldEvent[] = [];
  for (const entry of sealed) {
    const command = entry.command;
    if (command.kind === 'setHeldLevel' || command.kind === 'neutralizeHeld') {
      const transition = applyHeldCommand(
        roster,
        draft.control,
        eligibilityFor(draft, ports),
        command,
      );
      if (transition.kind === 'rejected') {
        if (transition.reason !== 'notPermitted') invalid();
        outcomes.push(preparedOutcome(entry, false));
        continue;
      }

      if (transition.value !== draft.control) {
        const previous = draft;
        draft = Object.freeze({ construction: draft.construction, control: transition.value });
        assertCandidateOwnerState(roster, draft, ports);
        const slot = assertHeldTransition(previous, draft, entry);
        const event = heldEvent(entry, slot);
        events.push(
          Object.freeze({
            event,
            eventTimeAllowed: authorized(ports.allowOwnHeld(draft, event)),
          }),
        );
      }
      outcomes.push(preparedOutcome(entry, true));
      continue;
    }

    // Only the existing owner precheck may authorize current construction intent.
    // The actual operation port remains owner-gated; qualification supplies pure fixtures.
    const rechecked = precheckConstructionCommand(
      ports.readConstruction(draft.construction),
      command,
    );
    if (rechecked.kind === 'rejected') {
      if (rechecked.reason !== 'notPermitted') invalid();
      outcomes.push(preparedOutcome(entry, false));
      continue;
    }
    assertSameConstruction(command, rechecked.value);
    const transition = ports.applyConstruction(draft.construction, command);
    const decision = readDefinitionRecord(transition);
    if (!decision || !Object.isFrozen(transition)) invalid();
    if (transition.kind === 'rejected') {
      frozenRecord(transition, ['kind', 'reason']);
      if (transition.reason !== 'notPermitted') invalid();
      outcomes.push(preparedOutcome(entry, false));
      continue;
    }
    if (transition.kind !== 'appliedCandidate') invalid();
    frozenRecord(transition, ['kind', 'value']);
    draft = Object.freeze({ construction: transition.value, control: draft.control });
    assertCandidateOwnerState(roster, draft, ports);
    outcomes.push(preparedOutcome(entry, true));
  }

  draft = ports.afterBatch(draft, nextTick);
  assertCandidateOwnerState(roster, draft, ports);

  // The committed-boundary scope reader sees the final draft, never the old root.
  // Event-time denial was captured earlier and is intersected by artifact preparation.
  const finalOwner = draft;
  const preparedEvents = Object.freeze(events);
  const artifacts = prepareCandidateEvents(
    roster,
    sealed,
    nextTick,
    Object.freeze(outcomes),
    preparedEvents,
    (outcome) =>
      ports.allowOwnResult(finalOwner, outcome.participantId, outcome.commandKind),
    (event) => {
      const original = preparedEvents.find(
        (candidate) => candidate.event.commandId === event.commandId,
      );
      if (!original) return invalid();
      if (
        !matchesCurrentBinding(
          roster,
          finalOwner.control,
          eligibilityFor(finalOwner, ports),
          {
            participantId: event.participantId,
            targetId: event.targetId,
            interfaceKey: event.interfaceKey,
            expectedInterfaceRevision: event.interfaceRevision,
            expectedBindingRevision: event.bindingRevision,
          },
        )
      )
        return false;
      return ports.allowOwnHeld(finalOwner, original.event);
    },
  );

  return Object.freeze({
    kind: 'prepared',
    root: retirement.value,
    owner: finalOwner,
    artifacts,
  });
}
