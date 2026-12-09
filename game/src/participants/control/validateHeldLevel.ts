import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { tControlInterfaceKey, tHeldLevelRejectionReason } from './controlBinding.types';
import type {
  iLocomotionHeldLevel,
  tControlResult,
  tDriveHeldLevel,
  tHeldLevel,
} from './controlState.types';

type tLevelResult = tControlResult<tHeldLevel, tHeldLevelRejectionReason>;

function reject(reason: tHeldLevelRejectionReason): tLevelResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function accept(value: tHeldLevel): tLevelResult {
  return Object.freeze({ kind: 'ok', value: Object.freeze(value) });
}

function isAxis(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= -1 && value <= 1;
}

function isBrakeStrength(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 1;
}

function canonicalZero(value: number): number {
  return value === 0 ? 0 : value;
}

export function isControlInterfaceKey(value: unknown): value is tControlInterfaceKey {
  return value === 'locomotion' || value === 'driveA' || value === 'driveB';
}

export function validateHeldLevel(
  interfaceKey: tControlInterfaceKey,
  input: unknown,
): tLevelResult {
  const record = readDefinitionRecord(input);
  if (!record || !Object.hasOwn(record, 'kind')) return reject('invalidShape');
  if (record.kind === 'locomotion') {
    if (!hasExactDefinitionKeys(record, ['kind', 'forward', 'right']))
      return reject('invalidShape');
    if (interfaceKey !== 'locomotion' || !isAxis(record.forward) || !isAxis(record.right))
      return reject('invalidValue');
    return accept({
      kind: 'locomotion',
      forward: canonicalZero(record.forward),
      right: canonicalZero(record.right),
    });
  }

  if (record.kind !== 'drive') return reject('invalidValue');
  if (!Object.hasOwn(record, 'mode')) return reject('invalidShape');

  if (record.mode === 'coast') {
    if (!hasExactDefinitionKeys(record, ['kind', 'mode'])) return reject('invalidShape');
    if (interfaceKey !== 'driveA' && interfaceKey !== 'driveB') return reject('invalidValue');
    return accept({ kind: 'drive', mode: 'coast' });
  }
  if (record.mode === 'drive') {
    if (!hasExactDefinitionKeys(record, ['kind', 'mode', 'throttle', 'steer']))
      return reject('invalidShape');
    if (
      (interfaceKey !== 'driveA' && interfaceKey !== 'driveB') ||
      !isAxis(record.throttle) ||
      !isAxis(record.steer)
    )
      return reject('invalidValue');
    return accept({
      kind: 'drive',
      mode: 'drive',
      throttle: canonicalZero(record.throttle),
      steer: canonicalZero(record.steer),
    });
  }
  if (record.mode === 'brake') {
    if (!hasExactDefinitionKeys(record, ['kind', 'mode', 'strength']))
      return reject('invalidShape');
    if (
      (interfaceKey !== 'driveA' && interfaceKey !== 'driveB') ||
      !isBrakeStrength(record.strength)
    )
      return reject('invalidValue');
    return accept({ kind: 'drive', mode: 'brake', strength: record.strength });
  }
  return reject('invalidValue');
}

// Trusted owner helpers operate only on validated, canonical complete levels.
export function neutralHeldLevel(interfaceKey: 'locomotion'): iLocomotionHeldLevel;
export function neutralHeldLevel(interfaceKey: 'driveA' | 'driveB'): tDriveHeldLevel;
export function neutralHeldLevel(interfaceKey: tControlInterfaceKey): tHeldLevel;
export function neutralHeldLevel(interfaceKey: tControlInterfaceKey): tHeldLevel {
  if (interfaceKey === 'locomotion')
    return Object.freeze({ kind: 'locomotion', forward: 0, right: 0 });
  if (interfaceKey === 'driveA' || interfaceKey === 'driveB')
    return Object.freeze({ kind: 'drive', mode: 'coast' });
  throw new Error('Invalid control interface');
}

export function isNeutralHeldLevel(level: tHeldLevel): boolean {
  if (level.kind === 'locomotion') return level.forward === 0 && level.right === 0;
  return level.mode === 'coast';
}

export function equalHeldLevels(a: tHeldLevel, b: tHeldLevel): boolean {
  if (a.kind === 'locomotion')
    return b.kind === 'locomotion' && a.forward === b.forward && a.right === b.right;
  if (b.kind !== 'drive') return false;
  switch (a.mode) {
    case 'coast':
      return b.mode === 'coast';
    case 'drive':
      return b.mode === 'drive' && a.throttle === b.throttle && a.steer === b.steer;
    case 'brake':
      return b.mode === 'brake' && a.strength === b.strength;
  }
}

// Sampling never overwrites the retained raw level or implies actual actuator effects.
export function sampleHeldLevel(level: iLocomotionHeldLevel): iLocomotionHeldLevel;
export function sampleHeldLevel(level: tDriveHeldLevel): tDriveHeldLevel;
export function sampleHeldLevel(level: tHeldLevel): tHeldLevel;
export function sampleHeldLevel(level: tHeldLevel): tHeldLevel {
  if (level.kind === 'drive') return level;
  const divisor = Math.max(1, Math.hypot(level.forward, level.right));
  return Object.freeze({
    kind: 'locomotion',
    forward: canonicalZero(level.forward / divisor),
    right: canonicalZero(level.right / divisor),
  });
}
