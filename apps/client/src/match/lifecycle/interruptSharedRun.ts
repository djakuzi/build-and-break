// DC10.6B — bounded private interruption candidate, not live authority.
// No step, submit, restore, resume, or FIFO mutation capability exists here.
import {
  readRecoveryBoundary,
  readRecoveryCustody,
  readRecoveryIdentity,
  readRecoveryRecipient,
  recoveryArray,
  recoveryCounter,
  recoveryLimits,
  recoveryNext,
  recoveryPositive,
  recoveryRecord,
  recoveryRef,
  sameRecoveryBoundary,
  sameRecoveryIdentity,
  sameRecoveryRecipient,
} from '../session/recovery/recovery.types';
import type {
  iRecoveryAffected,
  iRecoveryBoundary,
  iRecoveryCustody,
  iRecoveryIdentity,
  iRecoveryRecipient,
  iRecoverySafety,
  tKnownBoundary,
  tRecoveryPair,
  tRecoveryResult,
  tRecoverySafetyDecision,
  tRecoveryStopReason,
  tRunRecoveryStatus,
} from '../session/recovery/recovery.types';

export interface iInterruptConfig {
  readonly identity: iRecoveryIdentity;
  readonly recipients: tRecoveryPair<iRecoveryRecipient>;
  readonly generation: number;
  readonly boundary: iRecoveryBoundary;
}

export interface iInterruptPorts {
  readonly fence: (recipient: iRecoveryRecipient) => unknown;
  readonly stop: (generation: number) => unknown;
  // Independent observation of settled runner and owner boundary, not a step.
  readonly readSettlement: () => unknown;
  readonly readSafety: () => unknown;
  readonly fenceLocal: (recipient: iRecoveryRecipient) => unknown;
}

export interface iInterruptSnapshot {
  readonly status: tRunRecoveryStatus;
  readonly generation: number;
  readonly boundary: tKnownBoundary;
  readonly custody: iRecoveryCustody | null;
  readonly decision: tRecoverySafetyDecision | null;
  readonly reason: tRecoveryStopReason | null;
  readonly fences: tRecoveryPair<boolean>;
  readonly localGuestInterrupted: boolean;
  readonly fault: boolean;
}

export interface iInterruptController {
  requestStop(generation: unknown, reason: unknown): tRecoveryResult<iInterruptSnapshot>;
  observeSettlement(generation: unknown): tRecoveryResult<iInterruptSnapshot>;
  assess(generation: unknown): tRecoveryResult<iInterruptSnapshot>;
  observeGuestLoss(): tRecoveryResult<iInterruptSnapshot>;
  snapshot(): iInterruptSnapshot;
}

type tResult = tRecoveryResult<iInterruptSnapshot>;
const known = (boundary: iRecoveryBoundary): tKnownBoundary =>
  Object.freeze({ kind: 'known', boundary });

function rejected(reason: 'invalidInput' | 'stale' | 'busy' | 'wrongPhase'): tResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function readReason(value: unknown): tRecoveryStopReason | undefined {
  switch (value) {
    case 'routeLost':
    case 'safetyHeld':
    case 'runnerFault':
    case 'readinessLost':
    case 'explicitEnd':
    case 'terminalResult':
      return value;
    default:
      return undefined;
  }
}

function terminal(reason: tRecoveryStopReason | null): boolean {
  return reason === 'explicitEnd' || reason === 'terminalResult' || reason === 'runnerFault';
}

function readAffected(input: unknown): iRecoveryAffected | undefined {
  const d = recoveryRecord(input, ['recipient', 'scopeRef', 'observation', 'pendingRisk']);
  const recipient = d && readRecoveryRecipient(d.recipient);
  if (
    !d ||
    !recipient ||
    !recoveryRef(d.scopeRef) ||
    (d.observation !== 'neutral' &&
      d.observation !== 'revoked' &&
      d.observation !== 'active' &&
      d.observation !== 'unavailable') ||
    (d.pendingRisk !== 'clear' && d.pendingRisk !== 'conflicting' && d.pendingRisk !== 'unknown')
  )
    return undefined;
  return Object.freeze({
    recipient,
    scopeRef: d.scopeRef,
    observation: d.observation,
    pendingRisk: d.pendingRisk,
  });
}

function readSafety(input: unknown): iRecoverySafety | undefined {
  const d = recoveryRecord(input, [
    'boundary',
    'custody',
    'affected',
    'affectedComplete',
    'integrity',
    'nonadvancingPath',
  ]);
  const boundary = d && readRecoveryBoundary(d.boundary);
  const custody = d && readRecoveryCustody(d.custody);
  const affected = d && recoveryArray(d.affected, recoveryLimits.affectedScopes, readAffected);
  if (
    !d ||
    !boundary ||
    !custody ||
    !affected ||
    typeof d.affectedComplete !== 'boolean' ||
    (d.integrity !== 'coherent' && d.integrity !== 'unknown' && d.integrity !== 'faulted') ||
    (d.nonadvancingPath !== 'available' && d.nonadvancingPath !== 'impossible')
  )
    return undefined;
  const seen = new Set<string>();
  for (const item of affected) {
    const owner = custody.ledgers[item.recipient.seat === 'host' ? 0 : 1].recipient;
    const key = item.recipient.seat + ':' + item.scopeRef;
    if (!sameRecoveryRecipient(owner, item.recipient) || seen.has(key)) return undefined;
    seen.add(key);
  }
  return Object.freeze({
    boundary,
    custody,
    affected,
    affectedComplete: d.affectedComplete,
    integrity: d.integrity,
    nonadvancingPath: d.nonadvancingPath,
  });
}

// Independent completeness is required even for an empty affected catalog.
// An accepted release alone is not neutral; unknown custody always blocks.
export function evaluateStoppedSafety(proof: iRecoverySafety): tRecoverySafetyDecision {
  if (proof.integrity !== 'coherent') return 'end';
  const clear =
    proof.custody.complete &&
    proof.affectedComplete &&
    proof.custody.ledgers.every((ledger) =>
      ledger.pending.every((entry) => entry.custody !== 'unknown'),
    ) &&
    proof.affected.every(
      (item) =>
        (item.observation === 'neutral' || item.observation === 'revoked') &&
        item.pendingRisk === 'clear',
    );
  return clear ? 'conditional' : proof.nonadvancingPath === 'impossible' ? 'end' : 'hold';
}

export function interruptSharedRun(
  config: iInterruptConfig,
  ports: iInterruptPorts,
): iInterruptController {
  const d = recoveryRecord(config, ['identity', 'recipients', 'generation', 'boundary']);
  const identity = d && readRecoveryIdentity(d.identity);
  const recipients = d && recoveryArray(d.recipients, 2, readRecoveryRecipient);
  const initial = d && readRecoveryBoundary(d.boundary);
  const host = recipients?.[0];
  const guest = recipients?.[1];
  if (
    !d ||
    !identity ||
    !host ||
    !guest ||
    !initial ||
    !recoveryPositive(d.generation) ||
    host.seat !== 'host' ||
    guest.seat !== 'guest' ||
    host.participantId === guest.participantId ||
    host.identityRef === guest.identityRef ||
    !sameRecoveryIdentity(identity, initial.identity)
  )
    throw new TypeError('invalid interruption configuration');
  const owner = identity;
  const seats = Object.freeze([host, guest] as const);
  const p = Object.freeze({ ...ports });
  for (const fn of [p.fence, p.stop, p.readSettlement, p.readSafety, p.fenceLocal]) {
    if (typeof fn !== 'function') throw new TypeError('invalid interruption capability');
  }

  let generation = d.generation;
  let status: tRunRecoveryStatus = 'active';
  let boundary: tKnownBoundary = known(initial);
  let custody: iRecoveryCustody | null = null;
  let decision: tRecoverySafetyDecision | null = null;
  let reason: tRecoveryStopReason | null = null;
  let fault = false;
  let busy = false;
  let endLatched = false;
  let localGuestInterrupted = false;
  const fences: [boolean, boolean] = [false, false];

  function snapshot(): iInterruptSnapshot {
    return Object.freeze({
      status,
      generation,
      boundary,
      custody,
      decision,
      reason,
      fences: Object.freeze([fences[0], fences[1]] as const),
      localGuestInterrupted,
      fault,
    });
  }

  function result(): tResult {
    return Object.freeze({ kind: 'ok', value: snapshot() });
  }

  function end(): void {
    status = 'ending';
    decision = 'end';
  }

  function fail(): void {
    fault = true;
    end();
  }

  function safeCall(fn: () => unknown): unknown {
    try {
      return fn();
    } catch {
      fault = true;
      return undefined;
    }
  }

  function acceptBoundary(input: unknown): boolean {
    const empty = recoveryRecord(input, ['kind']);
    if (empty?.kind === 'unavailable') return false;
    const record = recoveryRecord(input, ['kind', 'boundary']);
    const next = record && readRecoveryBoundary(record.boundary);
    if (!record || record.kind !== 'known' || !next || !sameRecoveryIdentity(owner, next.identity))
      return false;
    if (boundary.kind === 'known') {
      const previous = boundary.boundary;
      if (
        next.completedTick < previous.completedTick ||
        next.completedTick - previous.completedTick > 1 ||
        next.continuationRevision < previous.continuationRevision
      )
        return false;
    }
    boundary = known(next);
    return true;
  }

  function settle(raw: unknown): void {
    const latched = recoveryRecord(raw, ['kind']);
    if (latched?.kind === 'latched') return;
    const stopped = recoveryRecord(raw, ['kind', 'generation', 'boundary']);
    if (stopped?.kind === 'stopped' && stopped.generation === generation) {
      if (!acceptBoundary(stopped.boundary)) {
        fail();
        return;
      }
      status = 'interrupted';
      if (fault || endLatched || terminal(reason)) end();
      return;
    }
    const failed = recoveryRecord(raw, ['kind', 'boundary']);
    if (failed?.kind === 'faulted') acceptBoundary(failed.boundary);
    // Retain prior confirmed boundary, never invent a newer one.
    fail();
  }

  function assessInternal(): void {
    if (status !== 'interrupted' || boundary.kind !== 'known') return;
    const proof = readSafety(safeCall(p.readSafety));
    if (fault) {
      fail();
      return;
    }
    if (!proof || !sameRecoveryBoundary(boundary.boundary, proof.boundary)) {
      decision = 'hold';
      if (endLatched || terminal(reason)) end();
      return;
    }
    if (
      !proof.custody.ledgers.every((ledger, index) => {
        const expected = seats[index];
        return expected !== undefined && sameRecoveryRecipient(expected, ledger.recipient);
      })
    ) {
      fail();
      return;
    }
    // Preserve the copied independent observation; never edit its FIFO.
    custody = proof.custody;
    decision = evaluateStoppedSafety(proof);
    if (decision === 'end' || endLatched || terminal(reason)) end();
  }

  function requestStop(request: unknown, why: unknown): tResult {
    const nextReason = readReason(why);
    if (!recoveryPositive(request) || !nextReason) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    if (busy) {
      if (terminal(nextReason) && !endLatched) {
        endLatched = true;
        if (!terminal(reason)) reason = nextReason;
      }
      return rejected('busy');
    }
    if (status !== 'active') {
      if (terminal(nextReason) && status === 'stopping') {
        // Preserve the first terminal intent until the existing owner call settles.
        if (endLatched) return Object.freeze({ kind: 'unchanged' });
        endLatched = true;
        if (!terminal(reason)) reason = nextReason;
        return result();
      }
      if (terminal(nextReason) && status === 'interrupted') {
        reason = nextReason;
        end();
        return result();
      }
      return Object.freeze({ kind: 'unchanged' });
    }
    busy = true;
    try {
      status = 'stopping';
      reason = nextReason;
      const previous = generation;
      const next = recoveryNext(previous);
      if (next === undefined) fault = true;
      else generation = next;
      // Fence both even if the first capability throws or rejects.
      fences[0] = safeCall(() => p.fence(seats[0])) === true;
      fences[1] = safeCall(() => p.fence(seats[1])) === true;
      if (!fences[0] || !fences[1]) fault = true;
      settle(safeCall(() => p.stop(previous)));
      assessInternal();
      // A latched synchronous call must settle before final reads/disposal.
      return result();
    } finally {
      busy = false;
    }
  }

  function observeSettlement(request: unknown): tResult {
    if (!recoveryPositive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    if (busy) return rejected('busy');
    if (status !== 'stopping') return rejected('wrongPhase');
    busy = true;
    try {
      settle(safeCall(p.readSettlement));
      assessInternal();
      return result();
    } finally {
      busy = false;
    }
  }

  function assess(request: unknown): tResult {
    if (!recoveryCounter(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    if (busy) return rejected('busy');
    if (status !== 'interrupted') return rejected('wrongPhase');
    busy = true;
    try {
      assessInternal();
      return result();
    } finally {
      busy = false;
    }
  }

  function observeGuestLoss(): tResult {
    if (busy) return rejected('busy');
    if (localGuestInterrupted) return Object.freeze({ kind: 'unchanged' });
    if (status === 'ending' || status === 'ended') return rejected('wrongPhase');
    busy = true;
    try {
      localGuestInterrupted = true;
      // Local loss is not evidence that the Authority has stopped.
      try {
        p.fenceLocal(seats[1]);
      } catch {
        /* local remains fenced */
      }
      return result();
    } finally {
      busy = false;
    }
  }

  return Object.freeze({ requestStop, observeSettlement, assess, observeGuestLoss, snapshot });
}
