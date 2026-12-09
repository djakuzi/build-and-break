import { isDefinitionRevision } from '../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type { tHeldPrecheckRejectionReason } from '../participants/control/controlBinding.types';
import type { iCommandContextReader } from './commandContext.types';
import type {
  iHeldPrecheckSources,
  tHeldCommand,
  tHeldPrecheckResult,
  tSetHeldPayload,
} from './intents/controlCommand.types';

function reject(reason: tHeldPrecheckRejectionReason): tHeldPrecheckResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function accept(value: tHeldCommand): tHeldPrecheckResult {
  return Object.freeze({ kind: 'ok', value: Object.freeze(value) });
}

// Precheck is a read-only candidate builder, never a live admission or queue operation.
// Trusted owner capabilities must remain coherent throughout this synchronous call.
export function precheckHeldCommand(
  context: iCommandContextReader,
  sources: iHeldPrecheckSources,
  token: unknown,
  input: unknown,
): tHeldPrecheckResult {
  const participantId = context.currentParticipant(token);
  if (participantId === undefined) return reject('notPermitted');

  const envelope = readDefinitionRecord(input);
  if (!envelope || !hasExactDefinitionKeys(envelope, ['kind', 'participantId', 'payload']))
    return reject('invalidShape');
  if (
    !isDefinitionRevision(envelope.participantId) ||
    (envelope.kind !== 'setHeldLevel' && envelope.kind !== 'neutralizeHeld')
  )
    return reject('invalidValue');
  if (envelope.participantId !== participantId) return reject('notPermitted');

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
  if (!payload || !hasExactDefinitionKeys(payload, keys)) return reject('invalidShape');

  const { targetId, interfaceKey, expectedInterfaceRevision, expectedBindingRevision } = payload;
  if (
    !isDefinitionRevision(targetId) ||
    (interfaceKey !== 'locomotion' && interfaceKey !== 'driveA' && interfaceKey !== 'driveB') ||
    !isDefinitionRevision(expectedInterfaceRevision) ||
    !isDefinitionRevision(expectedBindingRevision)
  )
    return reject('invalidValue');

  const bindingPayload = Object.freeze({
    targetId,
    interfaceKey,
    expectedInterfaceRevision,
    expectedBindingRevision,
  });
  const ref = Object.freeze({ participantId, ...bindingPayload });

  if (envelope.kind === 'neutralizeHeld') {
    if (!sources.matchesBinding(ref)) return reject('notPermitted');
    return accept({ kind: 'neutralizeHeld', participantId, payload: bindingPayload });
  }

  const parsed = sources.validateLevel(interfaceKey, payload.level);
  if (parsed.kind === 'rejected') return reject(parsed.reason);

  // The trusted validator owns normalization. Keep the interface/level correlation
  // explicit in the normalized type, without applying a second normalization.
  const level = parsed.value;
  let normalized: tSetHeldPayload;
  if (interfaceKey === 'locomotion' && level.kind === 'locomotion') {
    normalized = Object.freeze({
      ...bindingPayload,
      interfaceKey,
      level: Object.freeze({ kind: 'locomotion', forward: level.forward, right: level.right }),
    });
  } else if (interfaceKey !== 'locomotion' && level.kind === 'drive') {
    normalized = Object.freeze({
      ...bindingPayload,
      interfaceKey,
      level: Object.freeze({ ...level }),
    });
  } else {
    throw new Error('Invalid held level capability result');
  }

  if (!sources.matchesBinding(ref)) return reject('notPermitted');
  return accept({ kind: 'setHeldLevel', participantId, payload: normalized });
}
