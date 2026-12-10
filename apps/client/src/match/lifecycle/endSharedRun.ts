// DC10.6C — private terminal lifecycle experiment, not wire 1104 or native teardown.
// Trusted owner ports provide independent evidence. No step, submit, restore,
// replay or public Game access is available to this coordinator.
import {
  readRecoveryBoundary,
  readRecoveryClock,
  readRecoveryCustody,
  readRecoveryIdentity,
  readRecoveryOutcome,
  readRecoveryRecipient,
  recoveryArray,
  recoveryCleanupSlots,
  recoveryDeadline,
  recoveryLimits,
  recoveryPositive,
  recoveryRecord,
  recoveryRef,
  recoveryTime,
  sameRecoveryIdentity,
  sameRecoveryRecipient,
} from '../session/recovery/recovery.types';
import type {
  iRecoveryCustody,
  iRecoveryEndReceipt,
  iRecoveryIdentity,
  iRecoveryRecipient,
  tKnownBoundary,
  tRecoveryCleanupSlot,
  tRecoveryCleanupStatus,
  tRecoveryDomainOutcome,
  tRecoveryEndReason,
  tRecoveryPair,
  tRecoveryResult,
  tRecoveryRejectReason,
} from '../session/recovery/recovery.types';

export interface iEndConfig {
  readonly identity: iRecoveryIdentity;
  readonly recipients: tRecoveryPair<iRecoveryRecipient>;
  readonly generation: number;
  readonly clockGeneration: number;
  readonly ownerDeadline: number | null;
}

export interface iEndRequest {
  readonly identity: iRecoveryIdentity;
  readonly generation: number;
  readonly endRef: string;
  readonly reason: tRecoveryEndReason;
}

// A settled receipt is independent of integrity: a faulted owner may be
// safely idle for disposal, but must not be used for a normal live read.
export interface iTerminalObservation {
  readonly identity: iRecoveryIdentity;
  readonly generation: number;
  readonly settled: boolean;
  readonly coherent: boolean;
  readonly boundary: tKnownBoundary;
  readonly custody: iRecoveryCustody | null;
  readonly outcomes: tRecoveryPair<tRecoveryDomainOutcome>;
}

export interface iEndPorts {
  readonly readClock: () => unknown;
  readonly readTerminal: () => unknown;
  // Historical committed evidence, already scoped and independently verified.
  readonly readCommittedOutcome: (recipient: iRecoveryRecipient) => unknown;
  // Revoke ordinary capabilities and recovery ownership; not a Game mutation.
  readonly revoke: () => unknown;
  readonly canOffer: (recipient: iRecoveryRecipient) => unknown;
  readonly offer: (receipt: iRecoveryEndReceipt) => unknown;
  readonly readDrain: (recipient: iRecoveryRecipient) => unknown;
  readonly release: (slot: tRecoveryCleanupSlot) => unknown;
  readonly readRelease: (slot: tRecoveryCleanupSlot) => unknown;
}

export type tEndNoticeStatus =
  'unrequested' | 'requested' | 'accepted' | 'drained' | 'blocked' | 'faulted' | 'expired';

export interface iEndCleanupFact {
  readonly slot: tRecoveryCleanupSlot;
  readonly status: tRecoveryCleanupStatus;
}

export interface iEndSnapshot {
  readonly status: 'idle' | 'ending' | 'ended';
  readonly generation: number;
  readonly decisionAt: number | null;
  readonly noticeDeadline: number | null;
  readonly closeDeadline: number | null;
  readonly noticeClosed: boolean;
  readonly closeExpired: boolean;
  readonly receipts: tRecoveryPair<iRecoveryEndReceipt> | null;
  readonly custody: iRecoveryCustody | null;
  readonly notices: tRecoveryPair<tEndNoticeStatus>;
  readonly cleanup: readonly iEndCleanupFact[];
  readonly fault: boolean;
}

export interface iEndController {
  observeCommitted(generation: unknown, recipient: unknown): tRecoveryResult<iEndSnapshot>;
  begin(request: unknown): tRecoveryResult<iEndSnapshot>;
  notify(generation: unknown, recipient: unknown): tRecoveryResult<iEndSnapshot>;
  observeDrain(generation: unknown, recipient: unknown): tRecoveryResult<iEndSnapshot>;
  close(generation: unknown): tRecoveryResult<iEndSnapshot>;
  observeRelease(generation: unknown, slot: unknown): tRecoveryResult<iEndSnapshot>;
  snapshot(): iEndSnapshot;
}

type tResult = tRecoveryResult<iEndSnapshot>;
type tSlotIndex = 0 | 1;
const unknownOutcome = (): tRecoveryDomainOutcome => Object.freeze({ kind: 'unknown' });
const rejected = (reason: tRecoveryRejectReason): tResult =>
  Object.freeze({ kind: 'rejected', reason });

function readReason(value: unknown): tRecoveryEndReason | undefined {
  switch (value) {
    case 'explicitEnd':
    case 'terminalResult':
    case 'impossibleSafety':
    case 'integrity':
    case 'deadline':
    case 'attempts':
    case 'ineligible':
    case 'activationUnknown':
      return value;
    default:
      return undefined;
  }
}

function sameOutcome(a: tRecoveryDomainOutcome, b: tRecoveryDomainOutcome): boolean {
  if (a.kind === 'committed')
    return b.kind === 'committed' && a.result === b.result && a.resultTick === b.resultTick;
  return a.kind === b.kind;
}

function readKnown(input: unknown): tKnownBoundary | undefined {
  const absent = recoveryRecord(input, ['kind']);
  if (absent?.kind === 'unavailable') return Object.freeze({ kind: 'unavailable' });
  const d = recoveryRecord(input, ['kind', 'boundary']);
  const boundary = d && readRecoveryBoundary(d.boundary);
  return d?.kind === 'known' && boundary ? Object.freeze({ kind: 'known', boundary }) : undefined;
}

function readTerminal(input: unknown): iTerminalObservation | undefined {
  const d = recoveryRecord(input, [
    'identity',
    'generation',
    'settled',
    'coherent',
    'boundary',
    'custody',
    'outcomes',
  ]);
  const identity = d && readRecoveryIdentity(d.identity);
  const boundary = d && readKnown(d.boundary);
  const custody = d?.custody === null ? null : d && readRecoveryCustody(d.custody);
  const outcomes = d && recoveryArray(d.outcomes, 2, readRecoveryOutcome);
  const host = outcomes?.[0];
  const guest = outcomes?.[1];
  if (
    !d ||
    !identity ||
    !boundary ||
    custody === undefined ||
    !host ||
    !guest ||
    !recoveryPositive(d.generation) ||
    typeof d.settled !== 'boolean' ||
    typeof d.coherent !== 'boolean' ||
    (boundary.kind === 'known' && !sameRecoveryIdentity(identity, boundary.boundary.identity))
  )
    return undefined;
  return Object.freeze({
    identity,
    generation: d.generation,
    settled: d.settled,
    coherent: d.coherent,
    boundary,
    custody,
    outcomes: Object.freeze([host, guest] as const),
  });
}

function readRelease(input: unknown): tRecoveryCleanupStatus {
  const d = recoveryRecord(input, ['kind']);
  if (d?.kind === 'released' || d?.kind === 'pending' || d?.kind === 'faulted') return d.kind;
  return 'faulted';
}

// Explicit local dependency DAG. A pending/failed prerequisite quarantines
// dependent releases; independent route cleanup can still progress.
// No native API or real owner dependency proof is claimed.
const prerequisites: Readonly<Record<tRecoveryCleanupSlot, readonly tRecoveryCleanupSlot[]>> =
  Object.freeze({
    runnerInput: Object.freeze([]),
    consumers: Object.freeze(['runnerInput'] as const),
    limitedHost: Object.freeze(['consumers'] as const),
    limitedGuest: Object.freeze(['consumers'] as const),
    full: Object.freeze(['runnerInput', 'consumers'] as const),
    localPair: Object.freeze(['limitedHost', 'limitedGuest', 'full'] as const),
    borrowedRoute: Object.freeze([]),
    groupProof: Object.freeze(['borrowedRoute'] as const),
  });

export function endSharedRun(config: iEndConfig, ports: iEndPorts): iEndController {
  const d = recoveryRecord(config, [
    'identity',
    'recipients',
    'generation',
    'clockGeneration',
    'ownerDeadline',
  ]);
  const identity = d && readRecoveryIdentity(d.identity);
  const recipients = d && recoveryArray(d.recipients, 2, readRecoveryRecipient);
  const host = recipients?.[0];
  const guest = recipients?.[1];
  if (
    !d ||
    !identity ||
    !host ||
    !guest ||
    host.seat !== 'host' ||
    guest.seat !== 'guest' ||
    host.participantId === guest.participantId ||
    host.identityRef === guest.identityRef ||
    !recoveryPositive(d.generation) ||
    !recoveryPositive(d.clockGeneration) ||
    (d.ownerDeadline !== null && !recoveryTime(d.ownerDeadline))
  )
    throw new TypeError('invalid end configuration');
  const owner = identity;
  const seats = Object.freeze([host, guest] as const);
  const generation = d.generation;
  const clockGeneration = d.clockGeneration;
  const ownerDeadline = d.ownerDeadline;
  const p = Object.freeze({ ...ports });
  for (const fn of [
    p.readClock,
    p.readTerminal,
    p.readCommittedOutcome,
    p.revoke,
    p.canOffer,
    p.offer,
    p.readDrain,
    p.release,
    p.readRelease,
  ])
    if (typeof fn !== 'function') throw new TypeError('invalid end capability');

  let status: iEndSnapshot['status'] = 'idle';
  let lastClock: number | null = null;
  let decisionAt: number | null = null;
  let noticeDeadline: number | null = null;
  let closeDeadline: number | null = null;
  let noticeClosed = false;
  let closeExpired = false;
  let revoked = false;
  let fault = false;
  let busy = false;
  let custody: iRecoveryCustody | null = null;
  let receipts: tRecoveryPair<iRecoveryEndReceipt> | null = null;
  let requestFact: iEndRequest | null = null;
  const prior: [tRecoveryDomainOutcome, tRecoveryDomainOutcome] = [
    unknownOutcome(),
    unknownOutcome(),
  ];
  const notices: [tEndNoticeStatus, tEndNoticeStatus] = ['unrequested', 'unrequested'];
  const cleanup = new Map<tRecoveryCleanupSlot, tRecoveryCleanupStatus>(
    recoveryCleanupSlots.map((slot) => [slot, 'unrequested'] as const),
  );

  function snapshot(): iEndSnapshot {
    return Object.freeze({
      status,
      generation,
      decisionAt,
      noticeDeadline,
      closeDeadline,
      noticeClosed,
      closeExpired,
      receipts,
      custody,
      fault,
      notices: Object.freeze([notices[0], notices[1]] as const),
      cleanup: Object.freeze(
        recoveryCleanupSlots.map((slot) =>
          Object.freeze({ slot, status: cleanup.get(slot) ?? 'faulted' }),
        ),
      ),
    });
  }

  function result(): tResult {
    return Object.freeze({ kind: 'ok', value: snapshot() });
  }

  function call(fn: () => unknown): unknown {
    try {
      return fn();
    } catch {
      fault = true;
      return undefined;
    }
  }

  function now(): number | undefined {
    const clock = readRecoveryClock(call(p.readClock));
    if (
      !clock ||
      clock.generation !== clockGeneration ||
      (lastClock !== null && clock.now < lastClock)
    ) {
      fault = true;
      return undefined;
    }
    lastClock = clock.now;
    return clock.now;
  }

  function index(input: unknown): tSlotIndex | undefined {
    const recipient = readRecoveryRecipient(input);
    if (!recipient) return undefined;
    const i = recipient.seat === 'host' ? 0 : 1;
    return sameRecoveryRecipient(seats[i], recipient) ? i : undefined;
  }

  function merge(i: tSlotIndex, incoming: tRecoveryDomainOutcome): void {
    const existing = prior[i];
    if (incoming.kind === 'unknown') return;
    if (existing.kind !== 'unknown') {
      if (!sameOutcome(existing, incoming)) fault = true;
      return;
    }
    prior[i] = incoming;
  }

  function observeCommitted(request: unknown, recipient: unknown): tResult {
    if (!recoveryPositive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    const i = index(recipient);
    if (i === undefined) return rejected('foreign');
    if (busy) return rejected('busy');
    if (status !== 'idle') return rejected('wrongPhase');
    busy = true;
    try {
      const observed = readRecoveryOutcome(call(() => p.readCommittedOutcome(seats[i])));
      if (!observed || observed.kind !== 'committed') return rejected('ownerUnavailable');
      merge(i, observed);
      return result();
    } finally {
      busy = false;
    }
  }

  function begin(input: unknown): tResult {
    const raw = recoveryRecord(input, ['identity', 'generation', 'endRef', 'reason']);
    const id = raw && readRecoveryIdentity(raw.identity);
    const reason = raw && readReason(raw.reason);
    if (!raw || !id || !reason || !recoveryPositive(raw.generation) || !recoveryRef(raw.endRef))
      return rejected('invalidInput');
    if (!sameRecoveryIdentity(owner, id)) return rejected('foreign');
    if (raw.generation !== generation) return rejected('stale');
    if (requestFact) {
      if (requestFact.endRef === raw.endRef && requestFact.reason === reason)
        return Object.freeze({ kind: 'unchanged' });
      fault = true;
      return rejected('conflict');
    }
    if (busy) return rejected('busy');
    busy = true;
    try {
      const terminal = readTerminal(call(p.readTerminal));
      if (
        !terminal ||
        terminal.generation !== generation ||
        !sameRecoveryIdentity(owner, terminal.identity)
      ) {
        fault = true;
        return Object.freeze({ kind: 'held', reason: 'settlement' });
      }
      if (!terminal.settled) return Object.freeze({ kind: 'held', reason: 'settlement' });
      if (
        terminal.custody &&
        !terminal.custody.ledgers.every((ledger, i) =>
          sameRecoveryRecipient(seats[i === 0 ? 0 : 1], ledger.recipient),
        )
      ) {
        fault = true;
      } else {
        custody = terminal.custody;
      }
      const tick =
        terminal.boundary.kind === 'known' ? terminal.boundary.boundary.completedTick : null;
      const coherent = terminal.coherent && tick !== null;
      for (const i of [0, 1] as const) {
        const outcome = terminal.outcomes[i];
        if (outcome.kind === 'committed') {
          if (tick !== null && outcome.resultTick > tick) fault = true;
          else merge(i, outcome);
        } else if (outcome.kind === 'noCommittedResult' && coherent) {
          merge(i, outcome);
        }
        const previous = prior[i];
        if (previous.kind === 'committed' && tick !== null && previous.resultTick > tick)
          fault = true;
      }
      const at = now();
      decisionAt = at ?? null;
      noticeDeadline =
        at === undefined
          ? null
          : (recoveryDeadline(at, recoveryLimits.endNoticeMs, null, ownerDeadline) ?? null);
      if (noticeDeadline === null) {
        noticeClosed = true;
        fault = true;
      }
      requestFact = Object.freeze({ identity: owner, generation, endRef: raw.endRef, reason });
      const makeReceipt = (i: tSlotIndex): iRecoveryEndReceipt =>
        Object.freeze({
          identity: owner,
          recipient: seats[i],
          endRef: raw.endRef as string,
          reason,
          lastCoherentTick: tick,
          domainOutcome: prior[i],
        });
      receipts = Object.freeze([makeReceipt(0), makeReceipt(1)] as const);
      // Irreversible decision visible before revocation/notification callbacks.
      status = 'ending';
      revoked = call(p.revoke) === true;
      if (!revoked) {
        fault = true;
        noticeClosed = true;
      }
      return result();
    } finally {
      busy = false;
    }
  }

  function expireNotices(): void {
    noticeClosed = true;
    for (const i of [0, 1] as const) if (notices[i] === 'unrequested') notices[i] = 'expired';
  }

  function eligibleNoticeTime(): boolean {
    const at = now();
    if (at === undefined || noticeDeadline === null || at >= noticeDeadline) {
      expireNotices();
      return false;
    }
    return true;
  }

  function notify(request: unknown, recipient: unknown): tResult {
    if (!recoveryPositive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    const i = index(recipient);
    if (i === undefined) return rejected('foreign');
    if (busy) return rejected('busy');
    if (status !== 'ending' || !receipts || noticeClosed || !revoked) return rejected('wrongPhase');
    if (notices[i] !== 'unrequested') return Object.freeze({ kind: 'unchanged' });
    busy = true;
    try {
      if (!eligibleNoticeTime()) return rejected('deadline');
      if (call(() => p.canOffer(seats[i])) !== true) {
        notices[i] = 'blocked';
        return result();
      }
      // A slow eligibility read must not allow a late offer.
      if (!eligibleNoticeTime()) return rejected('deadline');
      const receipt = receipts[i];
      notices[i] = 'requested';
      const offer = recoveryRecord(
        call(() => p.offer(receipt)),
        ['kind'],
      );
      if (offer?.kind === 'accepted') notices[i] = 'accepted';
      else {
        notices[i] = 'faulted';
        fault = true;
      }
      return result();
    } finally {
      busy = false;
    }
  }

  function observeDrain(request: unknown, recipient: unknown): tResult {
    if (!recoveryPositive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    const i = index(recipient);
    if (i === undefined) return rejected('foreign');
    if (busy) return rejected('busy');
    if (notices[i] === 'drained') return Object.freeze({ kind: 'unchanged' });
    if (notices[i] !== 'accepted') return rejected('wrongPhase');
    busy = true;
    try {
      const observed = recoveryRecord(
        call(() => p.readDrain(seats[i])),
        ['kind'],
      );
      if (observed?.kind === 'drained') notices[i] = 'drained';
      else if (observed?.kind !== 'pending') {
        notices[i] = 'faulted';
        fault = true;
      }
      return result();
    } finally {
      busy = false;
    }
  }

  function updateCloseDeadline(): void {
    if (closeExpired) return;
    const at = now();
    if (at === undefined || closeDeadline === null || at >= closeDeadline) closeExpired = true;
  }

  function close(request: unknown): tResult {
    if (!recoveryPositive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    if (busy) return rejected('busy');
    if (status === 'idle') return rejected('wrongPhase');
    busy = true;
    try {
      if (status === 'ending') {
        expireNotices();
        const at = now();
        closeDeadline =
          at === undefined
            ? null
            : (recoveryDeadline(at, recoveryLimits.closeWaitMs, null, ownerDeadline) ?? null);
        if (closeDeadline === null || at === undefined || at >= closeDeadline) closeExpired = true;
        // Logical end is not a native release receipt. No ACK prerequisite.
        status = 'ended';
      } else updateCloseDeadline();
      for (const slot of recoveryCleanupSlots) {
        if (
          cleanup.get(slot) !== 'unrequested' ||
          prerequisites[slot].some((dependency) => cleanup.get(dependency) !== 'released')
        )
          continue;
        cleanup.set(slot, 'requested');
        const observed = readRelease(call(() => p.release(slot)));
        cleanup.set(slot, observed);
        if (observed === 'faulted') fault = true;
      }
      updateCloseDeadline();
      return result();
    } finally {
      busy = false;
    }
  }

  function observeRelease(request: unknown, input: unknown): tResult {
    if (!recoveryPositive(request)) return rejected('invalidInput');
    if (request !== generation) return rejected('stale');
    const slot = recoveryCleanupSlots.find((entry) => entry === input);
    if (!slot) return rejected('invalidInput');
    if (busy) return rejected('busy');
    if (status !== 'ended') return rejected('wrongPhase');
    const previous = cleanup.get(slot);
    if (previous === 'released') return Object.freeze({ kind: 'unchanged' });
    if (previous !== 'pending' && previous !== 'faulted') return rejected('wrongPhase');
    busy = true;
    try {
      // Only settle this original slot, no new cleanup request or current Run mutation.
      const observed = readRelease(call(() => p.readRelease(slot)));
      cleanup.set(slot, observed);
      if (observed === 'faulted') fault = true;
      updateCloseDeadline();
      return result();
    } finally {
      busy = false;
    }
  }

  return Object.freeze({
    observeCommitted,
    begin,
    notify,
    observeDrain,
    close,
    observeRelease,
    snapshot,
  });
}
