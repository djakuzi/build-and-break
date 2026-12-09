import { isDefinitionRevision } from '../definitions/identity/validateDefinitionId';
import type { iParticipantRegistry } from '../participants/participant/participant.types';
import type {
  iCommandContext,
  tCommandContextPhase,
  tCommandContextToken,
} from './commandContext.types';

interface iCurrentToken {
  readonly participantId: number;
  readonly token: tCommandContextToken;
  readonly incarnation: object;
  readonly view: object;
}

// Each trusted immutable roster has one or two members. No historical token retention.
export function createCommandContext(roster: iParticipantRegistry): iCommandContext {
  let phase: tCommandContextPhase | 'retired' = 'ready';
  let incarnation = Object.freeze({});
  let view = Object.freeze({});
  const current = new Map<number, iCurrentToken>();

  function issue(participantId: unknown): tCommandContextToken | undefined {
    if (
      phase !== 'ready' ||
      !isDefinitionRevision(participantId) ||
      !roster.hasParticipant(participantId)
    )
      return undefined;
    const existing = current.get(participantId);
    if (existing) return existing.token;
    // The brand is erased; only this exact allocation is accepted at runtime.
    const token = Object.freeze({}) as tCommandContextToken;
    current.set(participantId, { participantId, token, incarnation, view });
    return token;
  }

  function currentParticipant(token: unknown): number | undefined {
    if (phase !== 'ready') return undefined;
    for (const record of current.values()) {
      if (
        record.token === token &&
        record.incarnation === incarnation &&
        record.view === view &&
        roster.hasParticipant(record.participantId)
      )
        return record.participantId;
    }
    return undefined;
  }

  function setPhase(next: unknown): boolean {
    if (phase === 'retired' || (next !== 'ready' && next !== 'paused' && next !== 'protected'))
      return false;
    phase = next;
    return true;
  }

  function advanceView(): boolean {
    if (phase !== 'ready') return false;
    current.clear();
    view = Object.freeze({});
    return true;
  }

  function replaceIncarnation(): boolean {
    if (phase !== 'ready') return false;
    current.clear();
    incarnation = Object.freeze({});
    view = Object.freeze({});
    return true;
  }

  function retire(): boolean {
    if (phase === 'retired') return false;
    phase = 'retired';
    current.clear();
    return true;
  }

  return Object.freeze({
    issue,
    currentParticipant,
    setPhase,
    advanceView,
    replaceIncarnation,
    retire,
  });
}
