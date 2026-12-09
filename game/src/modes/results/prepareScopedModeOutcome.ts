import { isDefinitionRevision } from '../../definitions/identity/validateDefinitionId';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { iParticipantRegistry } from '../../participants/participant/participant.types';
import type {
  iCommittedModeEvidence,
  iModeOutcomeSources,
  tCurrentModeEvidence,
  tModeOutcomeCandidate,
  tModeResultCandidate,
  tOutcomeModeKind,
  tPriorModeEvidence,
} from './modeOutcome.types';

const MAX_CHARGE = 512;

function integrityFault(): never {
  throw new Error('Invalid mode outcome source integrity');
}

function unknownOutcome(): tModeOutcomeCandidate {
  return Object.freeze({ kind: 'unknown' });
}

function isTick(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    !Object.is(value, -0)
  );
}

function isMember(roster: iParticipantRegistry, value: unknown): value is number {
  if (!isDefinitionRevision(value)) return false;
  const member = roster.hasParticipant(value);
  if (member !== true && member !== false) return integrityFault();
  return member;
}

function copyResult(
  roster: iParticipantRegistry,
  mode: tOutcomeModeKind,
  input: unknown,
): tModeResultCandidate {
  const record = readDefinitionRecord(input);
  if (!record) return integrityFault();
  if (mode === 'sandbox') {
    if (
      record.kind !== 'completedWithoutWinner' ||
      !hasExactDefinitionKeys(record, ['kind'])
    )
      return integrityFault();
    return Object.freeze({ kind: 'completedWithoutWinner' });
  }
  if (record.kind === 'draw' && hasExactDefinitionKeys(record, ['kind']))
    return Object.freeze({ kind: 'draw' });
  if (
    record.kind !== 'win' ||
    !hasExactDefinitionKeys(record, ['kind', 'winnerParticipantId']) ||
    !isMember(roster, record.winnerParticipantId)
  )
    return integrityFault();
  return Object.freeze({ kind: 'win', winnerParticipantId: record.winnerParticipantId });
}

function copyPrior(
  roster: iParticipantRegistry,
  mode: tOutcomeModeKind,
  input: unknown,
): tPriorModeEvidence {
  const record = readDefinitionRecord(input);
  if (!record) return integrityFault();
  if (record.kind === 'none' && hasExactDefinitionKeys(record, ['kind']))
    return Object.freeze({ kind: 'none' });
  if (
    record.kind !== 'committed' ||
    !hasExactDefinitionKeys(record, ['kind', 'resultTick', 'result']) ||
    !isTick(record.resultTick)
  )
    return integrityFault();
  return Object.freeze({
    kind: 'committed',
    resultTick: record.resultTick,
    result: copyResult(roster, mode, record.result),
  });
}

function copyCurrent(
  roster: iParticipantRegistry,
  mode: tOutcomeModeKind,
  input: unknown,
): tCurrentModeEvidence {
  const record = readDefinitionRecord(input);
  if (!record) return integrityFault();
  if (record.kind === 'unknown' && hasExactDefinitionKeys(record, ['kind']))
    return Object.freeze({ kind: 'unknown' });
  if (
    record.kind !== 'coherentEnd' ||
    !hasExactDefinitionKeys(record, ['kind', 'completedTick', 'terminal']) ||
    !isTick(record.completedTick)
  )
    return integrityFault();
  const terminal = copyPrior(roster, mode, record.terminal);
  if (terminal.kind === 'committed' && terminal.resultTick > record.completedTick)
    return integrityFault();
  return Object.freeze({ kind: 'coherentEnd', completedTick: record.completedTick, terminal });
}

function sameCommitted(a: iCommittedModeEvidence, b: iCommittedModeEvidence): boolean {
  if (a.resultTick !== b.resultTick || a.result.kind !== b.result.kind) return false;
  if (a.result.kind === 'win')
    return b.result.kind === 'win' && a.result.winnerParticipantId === b.result.winnerParticipantId;
  return true;
}

function classify(prior: tPriorModeEvidence, current: tCurrentModeEvidence): tModeOutcomeCandidate {
  if (current.kind === 'unknown') return prior.kind === 'committed' ? prior : unknownOutcome();
  if (prior.kind === 'committed') {
    if (
      current.completedTick < prior.resultTick ||
      current.terminal.kind !== 'committed' ||
      !sameCommitted(prior, current.terminal)
    )
      return integrityFault();
    return prior;
  }
  return current.terminal.kind === 'committed'
    ? current.terminal
    : Object.freeze({ kind: 'noCommittedResult' });
}

// Check compact accounting only on the owned, reconstructed evidence.
function finish(value: tModeOutcomeCandidate): tModeOutcomeCandidate {
  const json = JSON.stringify(value);
  if (typeof json !== 'string' || json.length > MAX_CHARGE) return integrityFault();
  for (let i = 0; i < json.length; i++) {
    if (json.charCodeAt(i) > 127) return integrityFault();
  }
  return value;
}

// Pure evidence preparation: no objective evaluator, mutation or Match receipt.
export function prepareScopedModeOutcome(
  roster: iParticipantRegistry,
  sources: iModeOutcomeSources,
  participantId: unknown,
): tModeOutcomeCandidate {
  // M-A: invalid recipient must not touch the sources.
  if (!isMember(roster, participantId)) return finish(unknownOutcome());

  // M-B: scope authorization precedes mode and result reads.
  if (!sources || typeof sources.allowsOutcome !== 'function') return integrityFault();
  const allowed = sources.allowsOutcome(participantId);
  if (allowed === false || allowed === undefined) return finish(unknownOutcome());
  if (allowed !== true) return integrityFault();

  // M-C: independently supplied context and previously verified evidence.
  const mode = sources.modeKind;
  if (mode !== 'sandbox' && mode !== 'battleArena') return integrityFault();
  const count = roster.participantIds.length;
  if (count < 1 || count > 2 || (mode === 'battleArena' && count !== 2))
    return integrityFault();
  if (typeof sources.readPriorCommitted !== 'function') return integrityFault();
  const prior = copyPrior(roster, mode, sources.readPriorCommitted(participantId));

  // M-D: a malformed prior stops before inspecting the current reader.
  if (typeof sources.readEndEvidence !== 'function') return integrityFault();
  const current = copyCurrent(roster, mode, sources.readEndEvidence(participantId));

  // M-E: never invent a winner or downgrade verified committed evidence.
  return finish(classify(prior, current));
}
