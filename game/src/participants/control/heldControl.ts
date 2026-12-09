import type { tHeldCommand } from '../../commands/intents/controlCommand.types';
import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { iParticipantRegistry } from '../participant/participant.types';
import type { iControlEligibilityReader, tControlBindingRef } from './controlBinding.types';
import { assertControlState, matchesCurrentBinding } from './controlRegistry';
import type {
  tBoundControlSlot,
  tControlResult,
  tControlSample,
  tControlState,
  tHeldLevel,
} from './controlState.types';
import {
  equalHeldLevels,
  isControlInterfaceKey,
  isNeutralHeldLevel,
  neutralHeldLevel,
  sampleHeldLevel,
  validateHeldLevel,
} from './validateHeldLevel';

function invalidCommand(): never {
  throw new Error('Invalid normalized held command');
}

// A trusted candidate is already normalized and immutable. Never repair it here.
function assertHeldCommand(command: tHeldCommand): void {
  const envelope = readDefinitionRecord(command);
  if (
    !envelope ||
    !Object.isFrozen(command) ||
    !hasExactDefinitionKeys(envelope, ['kind', 'participantId', 'payload']) ||
    !isDefinitionRevision(envelope.participantId) ||
    (envelope.kind !== 'setHeldLevel' && envelope.kind !== 'neutralizeHeld')
  )
    invalidCommand();

  const payload = readDefinitionRecord(envelope.payload);
  const keys =
    envelope.kind === 'setHeldLevel'
      ? [
          'targetId',
          'interfaceKey',
          'expectedInterfaceRevision',
          'expectedBindingRevision',
          'level',
        ]
      : ['targetId', 'interfaceKey', 'expectedInterfaceRevision', 'expectedBindingRevision'];

  if (
    !payload ||
    !Object.isFrozen(envelope.payload) ||
    !hasExactDefinitionKeys(payload, keys) ||
    !isDefinitionRevision(payload.targetId) ||
    !isControlInterfaceKey(payload.interfaceKey) ||
    !isDefinitionRevision(payload.expectedInterfaceRevision) ||
    !isDefinitionRevision(payload.expectedBindingRevision)
  )
    invalidCommand();

  if (envelope.kind === 'setHeldLevel') {
    const original = readDefinitionRecord(payload.level);
    if (!original || !Object.isFrozen(payload.level)) invalidCommand();
    const parsed = validateHeldLevel(payload.interfaceKey, payload.level);
    if (parsed.kind === 'rejected') invalidCommand();
    const canonical = readDefinitionRecord(parsed.value);
    if (
      !canonical ||
      !Object.keys(canonical).every((key) => Object.is(original[key], canonical[key]))
    )
      invalidCommand();
  }
}

function bindingRef(slot: tBoundControlSlot): tControlBindingRef {
  return {
    participantId: slot.participantId,
    targetId: slot.targetId,
    interfaceKey: slot.interfaceKey,
    expectedInterfaceRevision: slot.interfaceRevision,
    expectedBindingRevision: slot.bindingRevision,
  };
}

function updateLevel(slot: tBoundControlSlot, level: tHeldLevel): tBoundControlSlot {
  if (slot.interfaceKey === 'locomotion' && level.kind === 'locomotion')
    return Object.freeze({ ...slot, heldLevel: level });
  if (slot.interfaceKey !== 'locomotion' && level.kind === 'drive')
    return Object.freeze({ ...slot, heldLevel: level });
  return invalidCommand();
}

// Pure revalidation and transition, not admission, queue processing or commitment.
export function applyHeldCommand(
  roster: iParticipantRegistry,
  state: tControlState,
  readEligibility: iControlEligibilityReader,
  command: tHeldCommand,
): tControlResult<tControlState, 'notPermitted'> {
  assertHeldCommand(command);
  const { participantId, payload } = command;
  const ref = {
    participantId,
    targetId: payload.targetId,
    interfaceKey: payload.interfaceKey,
    expectedInterfaceRevision: payload.expectedInterfaceRevision,
    expectedBindingRevision: payload.expectedBindingRevision,
  };
  if (!matchesCurrentBinding(roster, state, readEligibility, ref))
    return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });

  const slot = state.find((candidate) => candidate.participantId === participantId);
  if (!slot || slot.kind !== 'bound') throw new Error('Invalid control state');

  const level =
    command.kind === 'setHeldLevel' ? command.payload.level : neutralHeldLevel(slot.interfaceKey);
  if (equalHeldLevels(slot.heldLevel, level)) return Object.freeze({ kind: 'ok', value: state });

  const next = updateLevel(slot, level);
  const value = Object.freeze(
    state.map((candidate) => (candidate.participantId === participantId ? next : candidate)),
  );
  return Object.freeze({ kind: 'ok', value });
}

function sampleBoundSlot(slot: tBoundControlSlot): tControlSample {
  const identity = {
    kind: 'sampled' as const,
    participantId: slot.participantId,
    bindingRevision: slot.bindingRevision,
    targetId: slot.targetId,
    interfaceRevision: slot.interfaceRevision,
    neutral: isNeutralHeldLevel(slot.heldLevel),
  };
  if (slot.interfaceKey === 'locomotion')
    return Object.freeze({
      ...identity,
      interfaceKey: slot.interfaceKey,
      level: sampleHeldLevel(slot.heldLevel),
    });
  return Object.freeze({
    ...identity,
    interfaceKey: slot.interfaceKey,
    level: sampleHeldLevel(slot.heldLevel),
  });
}

// A current observation, not physical effect or proof that advancing a tick is safe.
export function sampleControlState(
  roster: iParticipantRegistry,
  state: tControlState,
  readEligibility: iControlEligibilityReader,
): readonly tControlSample[] {
  assertControlState(roster, state);
  const samples: tControlSample[] = [];
  for (const slot of state) {
    if (slot.kind === 'unbound') {
      samples.push(slot);
      continue;
    }
    if (!matchesCurrentBinding(roster, state, readEligibility, bindingRef(slot))) {
      samples.push(
        Object.freeze({
          kind: 'unavailable',
          participantId: slot.participantId,
          bindingRevision: slot.bindingRevision,
        }),
      );
      continue;
    }
    samples.push(sampleBoundSlot(slot));
  }
  return Object.freeze(samples);
}
