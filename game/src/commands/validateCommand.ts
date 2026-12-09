import {
  isDefinitionRevision,
  validateDefinitionRef,
} from '../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type {
  iConstructionEndpoint,
  tConstructionCommand,
  tConstructionConfiguration,
  tConstructionValidationResult,
} from './intents/constructionCommand.types';
import { acceptConstruction, rejectConstruction } from './intents/constructionCommand.types';
import { validateConstructionPose } from './validateConstructionPose';

function readConfiguration(
  input: unknown,
): tConstructionValidationResult<tConstructionConfiguration> {
  const record = readDefinitionRecord(input);
  if (!record) return rejectConstruction('invalidShape');
  if (hasExactDefinitionKeys(record, [])) return acceptConstruction(Object.freeze({}));
  if (!hasExactDefinitionKeys(record, ['lengthMeters'])) return rejectConstruction('invalidShape');
  const { lengthMeters } = record;
  if (typeof lengthMeters !== 'number' || !Number.isFinite(lengthMeters) || lengthMeters <= 0)
    return rejectConstruction('invalidValue');
  return acceptConstruction(Object.freeze({ lengthMeters }));
}

function readEndpoint(input: unknown): tConstructionValidationResult<iConstructionEndpoint> {
  const record = readDefinitionRecord(input);
  if (!record || !hasExactDefinitionKeys(record, ['partId', 'mountKey', 'expectedConfigRevision']))
    return rejectConstruction('invalidShape');
  const { partId, mountKey, expectedConfigRevision } = record;
  if (
    !isDefinitionRevision(partId) ||
    !isDefinitionRevision(expectedConfigRevision) ||
    (mountKey !== 'minusX' && mountKey !== 'plusX')
  )
    return rejectConstruction('invalidValue');
  return acceptConstruction(Object.freeze({ partId, mountKey, expectedConfigRevision }));
}

function readEntry(input: unknown) {
  const result = validateDefinitionRef(input, 'entry');
  return result.kind === 'ok'
    ? acceptConstruction(result.value)
    : rejectConstruction(result.reason === 'invalidShape' ? 'invalidShape' : 'invalidValue');
}

// Structural normalization only, independent of current permission and owner state.
export function validateCommand(
  input: unknown,
): tConstructionValidationResult<tConstructionCommand> {
  const record = readDefinitionRecord(input);
  if (
    !record ||
    !hasExactDefinitionKeys(record, ['kind', 'participantId', 'ruleRevision', 'payload'])
  )
    return rejectConstruction('invalidShape');
  const { kind, participantId, ruleRevision } = record;
  if (!isDefinitionRevision(participantId) || !isDefinitionRevision(ruleRevision))
    return rejectConstruction('invalidValue');
  if (
    kind !== 'create' &&
    kind !== 'reconfigure' &&
    kind !== 'connect' &&
    kind !== 'disconnect' &&
    kind !== 'remove'
  )
    return rejectConstruction('invalidValue');
  const payload = readDefinitionRecord(record.payload);
  if (!payload) return rejectConstruction('invalidShape');
  const actor = { participantId, ruleRevision };

  switch (kind) {
    case 'create': {
      if (!hasExactDefinitionKeys(payload, ['entryRef', 'configuration', 'worldFromPart']))
        return rejectConstruction('invalidShape');
      const entry = readEntry(payload.entryRef);
      if (entry.kind === 'rejected') return entry;
      const configuration = readConfiguration(payload.configuration);
      if (configuration.kind === 'rejected') return configuration;
      const pose = validateConstructionPose(payload.worldFromPart);
      if (pose.kind === 'rejected') return pose;
      return acceptConstruction(
        Object.freeze({
          ...actor,
          kind,
          payload: Object.freeze({
            entryRef: entry.value,
            configuration: configuration.value,
            worldFromPart: pose.value,
          }),
        }),
      );
    }
    case 'reconfigure':
    case 'remove': {
      const keys =
        kind === 'reconfigure'
          ? ['partId', 'expectedConfigRevision', 'configuration']
          : ['partId', 'expectedConfigRevision'];
      if (!hasExactDefinitionKeys(payload, keys)) return rejectConstruction('invalidShape');
      const { partId, expectedConfigRevision } = payload;
      if (!isDefinitionRevision(partId) || !isDefinitionRevision(expectedConfigRevision))
        return rejectConstruction('invalidValue');
      const target = { partId, expectedConfigRevision };
      if (kind === 'remove')
        return acceptConstruction(
          Object.freeze({ ...actor, kind, payload: Object.freeze(target) }),
        );
      const configuration = readConfiguration(payload.configuration);
      if (configuration.kind === 'rejected') return configuration;
      return acceptConstruction(
        Object.freeze({
          ...actor,
          kind,
          payload: Object.freeze({ ...target, configuration: configuration.value }),
        }),
      );
    }
    case 'connect': {
      if (!hasExactDefinitionKeys(payload, ['entryRef', 'a', 'b']))
        return rejectConstruction('invalidShape');
      const entry = readEntry(payload.entryRef);
      if (entry.kind === 'rejected') return entry;
      const a = readEndpoint(payload.a);
      if (a.kind === 'rejected') return a;
      const b = readEndpoint(payload.b);
      if (b.kind === 'rejected') return b;
      if (a.value.partId === b.value.partId) return rejectConstruction('invalidValue');
      return acceptConstruction(
        Object.freeze({
          ...actor,
          kind,
          payload: Object.freeze({ entryRef: entry.value, a: a.value, b: b.value }),
        }),
      );
    }
    case 'disconnect': {
      if (!hasExactDefinitionKeys(payload, ['connectionId', 'expectedConnectionRevision']))
        return rejectConstruction('invalidShape');
      const { connectionId, expectedConnectionRevision } = payload;
      if (!isDefinitionRevision(connectionId) || !isDefinitionRevision(expectedConnectionRevision))
        return rejectConstruction('invalidValue');
      return acceptConstruction(
        Object.freeze({
          ...actor,
          kind,
          payload: Object.freeze({ connectionId, expectedConnectionRevision }),
        }),
      );
    }
  }
}
