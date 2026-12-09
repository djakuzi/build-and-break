import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { iParticipantRegistry } from '../participant/participant.types';
import type {
  iControlEligibilityReader,
  tControlBindingRef,
  tControlRejectionReason,
} from './controlBinding.types';
import type {
  tBoundControlSlot,
  tControlResult,
  tControlSlot,
  tControlState,
} from './controlState.types';
import { isControlInterfaceKey, neutralHeldLevel, validateHeldLevel } from './validateHeldLevel';

const MAX_REVISION = Number.MAX_SAFE_INTEGER;

function invalidState(): never {
  throw new Error('Invalid control state');
}

// A valid retained level is already canonical, not merely normalizable.
function isCanonicalLevel(
  interfaceKey: tBoundControlSlot['interfaceKey'],
  input: unknown,
): boolean {
  const original = readDefinitionRecord(input);
  if (!original || !Object.isFrozen(input)) return false;
  const parsed = validateHeldLevel(interfaceKey, input);
  if (parsed.kind === 'rejected') return false;
  const canonical = readDefinitionRecord(parsed.value);
  return (
    canonical !== undefined &&
    Object.keys(canonical).every((key) => Object.is(original[key], canonical[key]))
  );
}

export function assertControlState(roster: iParticipantRegistry, state: tControlState): void {
  const array = readDefinitionArray(state, 1, 2);
  if (
    array.kind === 'rejected' ||
    !Object.isFrozen(state) ||
    array.value.length !== roster.participantIds.length
  )
    invalidState();

  let previousParticipant = 0;
  const occupied: { targetId: number; interfaceKey: tBoundControlSlot['interfaceKey'] }[] = [];

  for (const [index, rawSlot] of array.value.entries()) {
    const slot = readDefinitionRecord(rawSlot);
    if (
      !slot ||
      !Object.isFrozen(rawSlot) ||
      !isDefinitionRevision(slot.participantId) ||
      slot.participantId <= previousParticipant ||
      slot.participantId !== roster.participantIds[index] ||
      !roster.hasParticipant(slot.participantId) ||
      !isDefinitionRevision(slot.bindingRevision)
    )
      invalidState();

    previousParticipant = slot.participantId;

    if (slot.kind === 'unbound') {
      if (!hasExactDefinitionKeys(slot, ['kind', 'participantId', 'bindingRevision']))
        invalidState();
      continue;
    }

    if (
      slot.kind !== 'bound' ||
      !hasExactDefinitionKeys(slot, [
        'kind',
        'participantId',
        'bindingRevision',
        'targetId',
        'interfaceKey',
        'interfaceRevision',
        'heldLevel',
      ]) ||
      slot.bindingRevision < 2 ||
      slot.bindingRevision >= MAX_REVISION ||
      !isDefinitionRevision(slot.targetId) ||
      !isControlInterfaceKey(slot.interfaceKey) ||
      !isDefinitionRevision(slot.interfaceRevision) ||
      !isCanonicalLevel(slot.interfaceKey, slot.heldLevel) ||
      occupied.some(
        (pair) => pair.targetId === slot.targetId && pair.interfaceKey === slot.interfaceKey,
      )
    )
      invalidState();

    occupied.push({ targetId: slot.targetId, interfaceKey: slot.interfaceKey });
  }
}

export function createControlState(roster: iParticipantRegistry): tControlState {
  const state = Object.freeze(
    roster.participantIds.map((participantId) =>
      Object.freeze({ kind: 'unbound' as const, participantId, bindingRevision: 1 }),
    ),
  );
  assertControlState(roster, state);
  return state;
}

function readCurrentEligibility(
  readEligibility: iControlEligibilityReader,
  ref: tControlBindingRef,
): boolean {
  const fact = readDefinitionRecord(
    readEligibility(ref.participantId, ref.targetId, ref.interfaceKey),
  );
  return (
    fact !== undefined &&
    hasExactDefinitionKeys(fact, [
      'participantId',
      'targetId',
      'interfaceKey',
      'interfaceRevision',
      'eligible',
    ]) &&
    fact.participantId === ref.participantId &&
    fact.targetId === ref.targetId &&
    fact.interfaceKey === ref.interfaceKey &&
    fact.interfaceRevision === ref.expectedInterfaceRevision &&
    fact.eligible === true
  );
}

// The predicate checks current identity before consulting current owner eligibility.
export function matchesCurrentBinding(
  roster: iParticipantRegistry,
  state: tControlState,
  readEligibility: iControlEligibilityReader,
  ref: tControlBindingRef,
): boolean {
  assertControlState(roster, state);
  if (
    !isDefinitionRevision(ref.participantId) ||
    !roster.hasParticipant(ref.participantId) ||
    !isDefinitionRevision(ref.targetId) ||
    !isControlInterfaceKey(ref.interfaceKey) ||
    !isDefinitionRevision(ref.expectedInterfaceRevision) ||
    !isDefinitionRevision(ref.expectedBindingRevision)
  )
    return false;

  const slot = state.find((candidate) => candidate.participantId === ref.participantId);
  return (
    slot !== undefined &&
    slot.kind === 'bound' &&
    slot.bindingRevision === ref.expectedBindingRevision &&
    slot.targetId === ref.targetId &&
    slot.interfaceKey === ref.interfaceKey &&
    slot.interfaceRevision === ref.expectedInterfaceRevision &&
    readCurrentEligibility(readEligibility, ref)
  );
}

function reject(reason: tControlRejectionReason): tControlResult<tControlState> {
  return Object.freeze({ kind: 'rejected', reason });
}

function replaceSlot(state: tControlState, next: tControlSlot): tControlResult<tControlState> {
  const value = Object.freeze(
    state.map((slot) => (slot.participantId === next.participantId ? next : slot)),
  );
  return Object.freeze({ kind: 'ok', value });
}

function createBoundSlot(ref: tControlBindingRef, revision: number): tBoundControlSlot {
  const identity = {
    kind: 'bound' as const,
    participantId: ref.participantId,
    bindingRevision: revision,
    targetId: ref.targetId,
    interfaceRevision: ref.expectedInterfaceRevision,
  };
  if (ref.interfaceKey === 'locomotion')
    return Object.freeze({
      ...identity,
      interfaceKey: ref.interfaceKey,
      heldLevel: neutralHeldLevel(ref.interfaceKey),
    });
  return Object.freeze({
    ...identity,
    interfaceKey: ref.interfaceKey,
    heldLevel: neutralHeldLevel(ref.interfaceKey),
  });
}

// Trusted owner operation: returns an immutable candidate, never commits live state.
export function transitionControlBinding(
  roster: iParticipantRegistry,
  state: tControlState,
  readEligibility: iControlEligibilityReader,
  input: unknown,
): tControlResult<tControlState> {
  assertControlState(roster, state);
  const request = readDefinitionRecord(input);
  if (!request || !Object.hasOwn(request, 'kind')) return reject('invalidShape');
  if (request.kind !== 'grant' && request.kind !== 'rebind' && request.kind !== 'revoke')
    return reject('invalidValue');

  const revoke = request.kind === 'revoke';
  const keys = revoke
    ? ['kind', 'participantId', 'expectedBindingRevision']
    : [
        'kind',
        'participantId',
        'expectedBindingRevision',
        'targetId',
        'interfaceKey',
        'expectedInterfaceRevision',
      ];
  if (!hasExactDefinitionKeys(request, keys)) return reject('invalidShape');

  const {
    participantId,
    expectedBindingRevision,
    targetId,
    interfaceKey,
    expectedInterfaceRevision,
  } = request;
  if (!isDefinitionRevision(participantId) || !isDefinitionRevision(expectedBindingRevision))
    return reject('invalidValue');

  let ref: tControlBindingRef | undefined;
  if (!revoke) {
    if (
      !isDefinitionRevision(targetId) ||
      !isControlInterfaceKey(interfaceKey) ||
      !isDefinitionRevision(expectedInterfaceRevision)
    )
      return reject('invalidValue');
    ref = {
      participantId,
      expectedBindingRevision,
      targetId,
      interfaceKey,
      expectedInterfaceRevision,
    };
  }

  if (!roster.hasParticipant(participantId)) return reject('notPermitted');
  const current = state.find((slot) => slot.participantId === participantId);
  if (!current || current.bindingRevision !== expectedBindingRevision)
    return reject('notPermitted');

  if (request.kind === 'grant' ? current.kind !== 'unbound' : current.kind !== 'bound')
    return reject('notPermitted');

  // Reserve the last safe revision for revocation, even at the active limit.
  if (revoke) {
    return replaceSlot(
      state,
      Object.freeze({
        kind: 'unbound',
        participantId,
        bindingRevision: current.bindingRevision + 1,
      }),
    );
  }
  if (current.bindingRevision > MAX_REVISION - 2) return reject('revisionExhausted');
  if (!ref) return invalidState();

  const candidateRef = ref;
  if (
    state.some(
      (slot) =>
        slot.kind === 'bound' &&
        slot.participantId !== participantId &&
        slot.targetId === candidateRef.targetId &&
        slot.interfaceKey === candidateRef.interfaceKey,
    )
  )
    return reject('notPermitted');
  if (!readCurrentEligibility(readEligibility, candidateRef)) return reject('notPermitted');

  return replaceSlot(state, createBoundSlot(candidateRef, current.bindingRevision + 1));
}
