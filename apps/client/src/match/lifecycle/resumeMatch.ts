// DC10.6E — private conditional two-recipient barrier. Not a live Game adapter,
// public resume API, wire handler, input source or proof of hardware honesty.
// Independent owner ports supply provenance; shape alone grants nothing.
import {
  readRecoveryBoundary,
  readRecoveryClock,
  readRecoveryCommandRef,
  readRecoveryCustody,
  readRecoveryRecipient,
  readRecoveryRoute,
  readRecoveryStateIdentity,
  reconcileRecoveryOrdinal,
  recoveryArray,
  recoveryCounter,
  recoveryDeadline,
  recoveryLimits,
  recoveryPositive,
  recoveryRecord,
  recoveryRef,
  recoveryTime,
  recoveryToken,
  sameRecoveryBoundary,
  sameRecoveryRecipient,
  sameRecoveryState,
} from '../session/recovery/recovery.types';
import type {
  iRecoveryActivationReceipt,
  iRecoveryAppliedReceipt,
  iRecoveryBoundary,
  iRecoveryCommandRef,
  iRecoveryCustody,
  iRecoveryGrant,
  iRecoveryRecipient,
  iRecoveryRoute,
  iRecoveryStateOffer,
  iRecoveryStateReceipt,
  tRecoveryApplyEvidence,
  tRecoveryPair,
  tRecoveryProfile,
  tRecoveryRejectReason,
  tRecoveryResult,
} from '../session/recovery/recovery.types';

export interface iResumeRecipientConfig {
  readonly route: iRecoveryRoute;
  readonly previousStateRef: string;
  readonly previousOrdinal: number;
  readonly profile: tRecoveryProfile;
  readonly previousContextRef: string | null;
  readonly previousLeaseRef: string | null;
}

export interface iResumeConfig {
  readonly txnRef: string;
  readonly boundary: iRecoveryBoundary;
  readonly custody: iRecoveryCustody;
  readonly recipients: tRecoveryPair<iResumeRecipientConfig>;
  readonly stoppedRunnerGeneration: number;
  readonly clockGeneration: number;
  readonly parentDeadline: number;
  // Absolute refresh deadline supplied by the incident owner, not restarted.
  readonly refreshDeadline: number;
  readonly ownerDeadline: number | null;
}

export interface iResumeGates {
  readonly txnRef: string;
  readonly boundary: iRecoveryBoundary;
  readonly custody: iRecoveryCustody;
  readonly routeGenerations: tRecoveryPair<number>;
  readonly safety: 'conditional' | 'hold' | 'end';
  readonly scopesCurrent: boolean;
  readonly runner: 'stopped' | 'activated';
}

export interface iResumeContext {
  readonly recipient: iRecoveryRecipient;
  readonly routeGeneration: number;
  readonly txnRef: string;
  readonly actionContextRef: string;
}

export interface iResumeFreshPress extends iResumeContext {
  readonly leaseRef: string | null;
  readonly streamRef: string | null;
  readonly bindingRevision: number | null;
  readonly inputRevision: number | null;
  readonly occurrence: number;
  readonly source: 'freshPress' | 'repeat' | 'cached' | 'mask';
}

export interface iResumePorts {
  readonly readClock: () => unknown;
  readonly readGates: () => unknown;
  readonly verifyOffer: (offer: iRecoveryStateOffer) => unknown;
  readonly verifyApplied: (receipt: iRecoveryAppliedReceipt) => unknown;
  readonly verifyPrepared: (receipt: iRecoveryStateReceipt, nextOrdinal: number) => unknown;
  readonly offerArm: (receipt: iRecoveryStateReceipt) => unknown;
  readonly verifyObserved: (receipt: iRecoveryStateReceipt) => unknown;
  readonly activate: (txnRef: string, boundary: iRecoveryBoundary) => unknown;
  // Active checks are current owner facts, not the old stopped tick; ordinary
  // Game progression after activation is outside this coordinator.
  readonly verifyActive: (
    recipient: iRecoveryRecipient,
    routeGeneration: number,
    txnRef: string,
  ) => unknown;
  readonly issueContext: (recipient: iRecoveryRecipient) => unknown;
  readonly issueNeutralLease: (context: iResumeContext) => unknown;
  readonly verifyGrantObserved: (grant: iRecoveryGrant) => unknown;
  readonly verifyFreshPress: (press: iResumeFreshPress) => unknown;
  readonly verifyRetainedStatus: (
    recipient: iRecoveryRecipient,
    ref: iRecoveryCommandRef,
  ) => unknown;
  readonly fence: () => unknown;
}

export type tResumePhase = 'refreshing' | 'armed' | 'activating' | 'active' | 'ending';

export interface iResumeSlotSnapshot {
  readonly recipient: iRecoveryRecipient;
  readonly offer: iRecoveryStateOffer | null;
  readonly applied: iRecoveryAppliedReceipt | null;
  readonly prepared: boolean;
  readonly nextOrdinal: number | null;
  readonly arm: 'none' | 'requested' | 'offered' | 'unknown';
  readonly observed: boolean;
  readonly context: iResumeContext | null;
  readonly grant: iRecoveryGrant | null;
  readonly grantObserved: boolean;
  readonly occurrenceHighWater: number;
  readonly firstHeldRevision: number;
}

export interface iResumeSnapshot {
  readonly phase: tResumePhase;
  readonly txnRef: string;
  readonly boundary: iRecoveryBoundary;
  readonly custody: iRecoveryCustody;
  readonly slots: tRecoveryPair<iResumeSlotSnapshot>;
  readonly deadline: number;
  readonly activationAttempted: boolean;
  readonly activation: iRecoveryActivationReceipt | null;
  readonly fault: boolean;
}

export interface iResumeController {
  stateOffer(input: unknown): tRecoveryResult<iResumeSnapshot>;
  applied(input: unknown): tRecoveryResult<iResumeSnapshot>;
  prepared(input: unknown): tRecoveryResult<iResumeSnapshot>;
  beginArm(txnRef: unknown): tRecoveryResult<iResumeSnapshot>;
  arm(input: unknown): tRecoveryResult<iResumeSnapshot>;
  observed(input: unknown): tRecoveryResult<iResumeSnapshot>;
  activate(txnRef: unknown): tRecoveryResult<iResumeSnapshot>;
  context(input: unknown): tRecoveryResult<iResumeSnapshot>;
  lease(input: unknown): tRecoveryResult<iResumeSnapshot>;
  observeGrant(input: unknown): tRecoveryResult<iResumeSnapshot>;
  freshPress(input: unknown): tRecoveryResult<iResumeSnapshot>;
  status(input: unknown): tRecoveryResult<iResumeSnapshot>;
  wake(txnRef: unknown): tRecoveryResult<iResumeSnapshot>;
  end(txnRef: unknown): tRecoveryResult<iResumeSnapshot>;
  snapshot(): iResumeSnapshot;
}

type tResult = tRecoveryResult<iResumeSnapshot>;
type tIndex = 0 | 1;
type tMutableSlot = {
  -readonly [K in keyof iResumeSlotSnapshot]: iResumeSlotSnapshot[K];
};
const reject = (reason: tRecoveryRejectReason): tResult =>
  Object.freeze({ kind: 'rejected', reason });
const unchanged = (): tResult => Object.freeze({ kind: 'unchanged' });

// Equality is restricted to fixed bounded descriptor-copied data with
// deterministic key order, not arbitrary peer objects or semantic payloads.
function equal(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function readProfile(input: unknown): tRecoveryProfile | undefined {
  const empty = recoveryRecord(input, ['kind']);
  if (empty?.kind === 'fullOnly') return Object.freeze({ kind: 'fullOnly' });
  const d = recoveryRecord(input, ['kind', 'baselineGeneration', 'targetDigest']);
  if (
    d?.kind !== 'deltaReset' ||
    !recoveryPositive(d.baselineGeneration) ||
    !recoveryToken(d.targetDigest)
  )
    return undefined;
  return Object.freeze({
    kind: 'deltaReset',
    baselineGeneration: d.baselineGeneration,
    targetDigest: d.targetDigest,
  });
}

function readApply(input: unknown): tRecoveryApplyEvidence | undefined {
  const empty = recoveryRecord(input, ['kind']);
  if (empty?.kind === 'appliedOnly') return Object.freeze({ kind: 'appliedOnly' });
  const d = recoveryRecord(input, ['kind', 'baselineGeneration', 'targetDigest']);
  if (
    d?.kind !== 'appliedAndRetained' ||
    !recoveryPositive(d.baselineGeneration) ||
    !recoveryToken(d.targetDigest)
  )
    return undefined;
  return Object.freeze({
    kind: 'appliedAndRetained',
    baselineGeneration: d.baselineGeneration,
    targetDigest: d.targetDigest,
  });
}

function readRecipientConfig(input: unknown): iResumeRecipientConfig | undefined {
  const d = recoveryRecord(input, [
    'route',
    'previousStateRef',
    'previousOrdinal',
    'profile',
    'previousContextRef',
    'previousLeaseRef',
  ]);
  const route = d && readRecoveryRoute(d.route);
  const profile = d && readProfile(d.profile);
  if (
    !d ||
    !route ||
    !profile ||
    !recoveryRef(d.previousStateRef) ||
    !recoveryCounter(d.previousOrdinal) ||
    (d.previousContextRef !== null && !recoveryRef(d.previousContextRef)) ||
    (d.previousLeaseRef !== null && !recoveryRef(d.previousLeaseRef))
  )
    return undefined;
  return Object.freeze({
    route,
    profile,
    previousStateRef: d.previousStateRef,
    previousOrdinal: d.previousOrdinal,
    previousContextRef: d.previousContextRef,
    previousLeaseRef: d.previousLeaseRef,
  });
}

const receiptKeys = ['recipient', 'routeGeneration', 'txnRef', 'state'] as const;
const originKeys = ['recipient', 'routeGeneration', 'txnRef'] as const;

interface iOrigin {
  readonly recipient: iRecoveryRecipient;
  readonly routeGeneration: number;
  readonly txnRef: string;
}

function readOrigin(d: Readonly<Record<string, unknown>>): iOrigin | undefined {
  const recipient = readRecoveryRecipient(d.recipient);
  if (!recipient || !recoveryPositive(d.routeGeneration) || !recoveryRef(d.txnRef))
    return undefined;
  return Object.freeze({ recipient, routeGeneration: d.routeGeneration, txnRef: d.txnRef });
}

function readReceipt(d: Readonly<Record<string, unknown>>): iRecoveryStateReceipt | undefined {
  const origin = readOrigin(d);
  const state = readRecoveryStateIdentity(d.state);
  return origin && state ? Object.freeze({ ...origin, state }) : undefined;
}

function readOffer(input: unknown): iRecoveryStateOffer | undefined {
  const d = recoveryRecord(input, [
    ...receiptKeys,
    'profile',
    'actionContextRef',
    'commandHighWater',
  ]);
  const receipt = d && readReceipt(d);
  const profile = d && readProfile(d.profile);
  if (
    !d ||
    !receipt ||
    !profile ||
    d.actionContextRef !== null ||
    !recoveryCounter(d.commandHighWater)
  )
    return undefined;
  return Object.freeze({
    ...receipt,
    profile,
    actionContextRef: null,
    commandHighWater: d.commandHighWater,
  });
}

function readApplied(input: unknown): iRecoveryAppliedReceipt | undefined {
  const d = recoveryRecord(input, [...receiptKeys, 'evidence']);
  const receipt = d && readReceipt(d);
  const evidence = d && readApply(d.evidence);
  return receipt && evidence ? Object.freeze({ ...receipt, evidence }) : undefined;
}

function readActivation(input: unknown): iRecoveryActivationReceipt | undefined {
  const d = recoveryRecord(input, [
    'boundary',
    'txnRef',
    'runnerGeneration',
    'clock',
    'debtSeconds',
    'exclusive',
  ]);
  const boundary = d && readRecoveryBoundary(d.boundary);
  const clock = d && readRecoveryClock(d.clock);
  if (
    !d ||
    !boundary ||
    !clock ||
    !recoveryRef(d.txnRef) ||
    !recoveryPositive(d.runnerGeneration) ||
    d.debtSeconds !== 0 ||
    Object.is(d.debtSeconds, -0) ||
    d.exclusive !== true
  )
    return undefined;
  return Object.freeze({
    boundary,
    clock,
    txnRef: d.txnRef,
    runnerGeneration: d.runnerGeneration,
    debtSeconds: 0,
    exclusive: true,
  });
}

function readContext(d: Readonly<Record<string, unknown>>): iResumeContext | undefined {
  const origin = readOrigin(d);
  if (!origin || !recoveryRef(d.actionContextRef)) return undefined;
  return Object.freeze({ ...origin, actionContextRef: d.actionContextRef });
}

function readGrant(input: unknown): iRecoveryGrant | undefined {
  const d = recoveryRecord(input, [...originKeys, 'actionContextRef', 'lease']);
  const context = d && readContext(d);
  if (!d || !context) return undefined;
  if (d.lease === null) return Object.freeze({ ...context, lease: null });
  const lease = recoveryRecord(d.lease, ['streamRef', 'leaseRef', 'bindingRevision', 'revision']);
  if (
    !lease ||
    !recoveryRef(lease.streamRef) ||
    !recoveryRef(lease.leaseRef) ||
    !recoveryPositive(lease.bindingRevision) ||
    !recoveryCounter(lease.revision) ||
    lease.revision !== 0
  )
    return undefined;
  return Object.freeze({
    ...context,
    lease: Object.freeze({
      streamRef: lease.streamRef,
      leaseRef: lease.leaseRef,
      bindingRevision: lease.bindingRevision,
      revision: 0,
    }),
  });
}

function readPress(input: unknown): iResumeFreshPress | undefined {
  const d = recoveryRecord(input, [
    ...originKeys,
    'actionContextRef',
    'leaseRef',
    'streamRef',
    'bindingRevision',
    'inputRevision',
    'occurrence',
    'source',
  ]);
  const context = d && readContext(d);
  if (
    !d ||
    !context ||
    !recoveryPositive(d.occurrence) ||
    (d.source !== 'freshPress' &&
      d.source !== 'repeat' &&
      d.source !== 'cached' &&
      d.source !== 'mask')
  )
    return undefined;
  if (
    d.leaseRef === null &&
    d.streamRef === null &&
    d.bindingRevision === null &&
    d.inputRevision === null
  )
    return Object.freeze({
      ...context,
      leaseRef: null,
      streamRef: null,
      bindingRevision: null,
      inputRevision: null,
      occurrence: d.occurrence,
      source: d.source,
    });
  if (
    !recoveryRef(d.leaseRef) ||
    !recoveryRef(d.streamRef) ||
    !recoveryPositive(d.bindingRevision) ||
    !recoveryPositive(d.inputRevision)
  )
    return undefined;
  return Object.freeze({
    ...context,
    leaseRef: d.leaseRef,
    streamRef: d.streamRef,
    bindingRevision: d.bindingRevision,
    inputRevision: d.inputRevision,
    occurrence: d.occurrence,
    source: d.source,
  });
}

export function resumeMatch(config: iResumeConfig, ports: iResumePorts): iResumeController {
  const d = recoveryRecord(config, [
    'txnRef',
    'boundary',
    'custody',
    'recipients',
    'stoppedRunnerGeneration',
    'clockGeneration',
    'parentDeadline',
    'refreshDeadline',
    'ownerDeadline',
  ]);
  const boundary = d && readRecoveryBoundary(d.boundary);
  const custody = d && readRecoveryCustody(d.custody);
  const recipients = d && recoveryArray(d.recipients, 2, readRecipientConfig);
  const host = recipients?.[0];
  const guest = recipients?.[1];
  if (
    !d ||
    !boundary ||
    !custody ||
    !host ||
    !guest ||
    !recoveryRef(d.txnRef) ||
    !recoveryPositive(d.stoppedRunnerGeneration) ||
    !recoveryPositive(d.clockGeneration) ||
    !recoveryTime(d.parentDeadline) ||
    !recoveryTime(d.refreshDeadline) ||
    (d.ownerDeadline !== null && !recoveryTime(d.ownerDeadline)) ||
    d.refreshDeadline > d.parentDeadline ||
    host.route.recipient.seat !== 'host' ||
    guest.route.recipient.seat !== 'guest' ||
    host.route.endpointRef === guest.route.endpointRef ||
    !sameRecoveryRecipient(host.route.recipient, custody.ledgers[0].recipient) ||
    !sameRecoveryRecipient(guest.route.recipient, custody.ledgers[1].recipient) ||
    host.previousOrdinal !== custody.ledgers[0].publicationOrdinal ||
    guest.previousOrdinal !== custody.ledgers[1].publicationOrdinal
  )
    throw new TypeError('invalid resume configuration');
  const stopped = boundary;
  const frozenCustody = custody;
  const txnRef = d.txnRef;
  const parentDeadline = d.parentDeadline;
  const ownerDeadline = d.ownerDeadline;
  const stoppedGeneration = d.stoppedRunnerGeneration;
  const clockGeneration = d.clockGeneration;
  const catalog = Object.freeze([host, guest] as const);
  const p = Object.freeze({ ...ports });
  for (const fn of [
    p.readClock,
    p.readGates,
    p.verifyOffer,
    p.verifyApplied,
    p.verifyPrepared,
    p.offerArm,
    p.verifyObserved,
    p.activate,
    p.verifyActive,
    p.issueContext,
    p.issueNeutralLease,
    p.verifyGrantObserved,
    p.verifyFreshPress,
    p.verifyRetainedStatus,
    p.fence,
  ])
    if (typeof fn !== 'function') throw new TypeError('invalid resume capability');

  function slot(recipient: iRecoveryRecipient): tMutableSlot {
    return {
      recipient,
      offer: null,
      applied: null,
      prepared: false,
      nextOrdinal: null,
      arm: 'none',
      observed: false,
      context: null,
      grant: null,
      grantObserved: false,
      occurrenceHighWater: 0,
      firstHeldRevision: 0,
    };
  }
  const slots: [tMutableSlot, tMutableSlot] = [
    slot(host.route.recipient),
    slot(guest.route.recipient),
  ];
  let phase: tResumePhase = 'refreshing';
  let deadline = Math.min(d.refreshDeadline, ownerDeadline ?? d.refreshDeadline);
  let lastClock: number | null = null;
  let activationAttempted = false;
  let activation: iRecoveryActivationReceipt | null = null;
  let fault = false;
  let busy = false;
  let endLatched = false;

  function snapshot(): iResumeSnapshot {
    return Object.freeze({
      phase,
      txnRef,
      boundary: stopped,
      custody: frozenCustody,
      deadline,
      activationAttempted,
      activation,
      fault,
      slots: Object.freeze([
        Object.freeze({ ...slots[0] }),
        Object.freeze({ ...slots[1] }),
      ] as const),
    });
  }
  function result(): tResult {
    return Object.freeze({ kind: 'ok', value: snapshot() });
  }

  function terminate(reason: tRecoveryRejectReason, integrity = false): tResult {
    if (integrity) fault = true;
    if (phase !== 'ending') {
      phase = 'ending';
      try {
        if (p.fence() !== true) fault = true;
      } catch {
        fault = true;
      }
    }
    return integrity ? Object.freeze({ kind: 'faulted', reason }) : reject(reason);
  }

  function operate(fn: () => tResult): tResult {
    if (busy) return reject('busy');
    if (phase === 'ending') return reject('disposed');
    busy = true;
    try {
      const answer = fn();
      return endLatched ? terminate('disposed') : answer;
    } catch {
      return terminate('integrity', true);
    } finally {
      busy = false;
    }
  }

  function now(): number | undefined {
    const clock = readRecoveryClock(p.readClock());
    if (
      !clock ||
      clock.generation !== clockGeneration ||
      (lastClock !== null && clock.now < lastClock)
    )
      return undefined;
    lastClock = clock.now;
    return clock.now;
  }

  function time(): tResult | undefined {
    if (endLatched) return terminate('disposed');
    const at = now();
    if (at === undefined) return terminate('integrity', true);
    if (endLatched) return terminate('disposed');
    return at >= deadline ? terminate('deadline') : undefined;
  }

  function gates(runner: 'stopped' | 'activated'): tResult | undefined {
    const expired = time();
    if (expired) return expired;
    const g = recoveryRecord(p.readGates(), [
      'txnRef',
      'boundary',
      'custody',
      'routeGenerations',
      'safety',
      'scopesCurrent',
      'runner',
    ]);
    const currentBoundary = g && readRecoveryBoundary(g.boundary);
    const currentCustody = g && readRecoveryCustody(g.custody);
    const generations =
      g &&
      recoveryArray(g.routeGenerations, 2, (value) =>
        recoveryPositive(value) ? value : undefined,
      );
    if (
      !g ||
      g.txnRef !== txnRef ||
      !currentBoundary ||
      !sameRecoveryBoundary(stopped, currentBoundary) ||
      !currentCustody ||
      !equal(frozenCustody, currentCustody) ||
      generations?.[0] !== catalog[0].route.generation ||
      generations?.[1] !== catalog[1].route.generation ||
      g.runner !== runner ||
      g.scopesCurrent !== true
    )
      return terminate('integrity', true);
    if (
      g.safety !== 'conditional' ||
      !currentCustody.complete ||
      currentCustody.ledgers.some((ledger) =>
        ledger.pending.some((item) => item.custody === 'unknown'),
      )
    ) {
      if (g.safety === 'hold' && runner === 'stopped' && !activationAttempted)
        return Object.freeze({ kind: 'held', reason: 'safety' });
      return terminate('notEligible', g.safety !== 'end');
    }
    return time();
  }

  function index(origin: iOrigin): tIndex | undefined {
    const i = origin.recipient.seat === 'host' ? 0 : 1;
    return origin.txnRef === txnRef &&
      origin.routeGeneration === catalog[i].route.generation &&
      sameRecoveryRecipient(origin.recipient, catalog[i].route.recipient)
      ? i
      : undefined;
  }

  function matches(i: tIndex, receipt: iRecoveryStateReceipt): boolean {
    const offer = slots[i].offer;
    return offer !== null && sameRecoveryState(offer.state, receipt.state);
  }

  function stateOffer(input: unknown): tResult {
    const offer = readOffer(input);
    if (!offer) return reject('invalidInput');
    const i = index(offer);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      if (target.offer)
        return equal(target.offer, offer) ? unchanged() : terminate('conflict', true);
      if (phase !== 'refreshing') return reject('wrongPhase');
      const prior = catalog[i];
      if (
        offer.state.stateRef === prior.previousStateRef ||
        offer.state.publicationOrdinal <= prior.previousOrdinal ||
        offer.state.publicationEpoch !== stopped.identity.publicationEpoch ||
        offer.state.completedTick !== stopped.completedTick ||
        !equal(offer.profile, prior.profile) ||
        offer.commandHighWater !== frozenCustody.ledgers[i].highWater ||
        slots[i === 0 ? 1 : 0].offer?.state.stateRef === offer.state.stateRef
      )
        return reject('notEligible');
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      if (p.verifyOffer(offer) !== true) return reject('notEligible');
      const changed = gates('stopped');
      if (changed) return changed;
      target.offer = offer;
      return result();
    });
  }

  function applied(input: unknown): tResult {
    const receipt = readApplied(input);
    if (!receipt) return reject('invalidInput');
    const i = index(receipt);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      if (target.applied)
        return equal(target.applied, receipt) ? unchanged() : terminate('conflict', true);
      if (phase !== 'refreshing' || !target.offer || !matches(i, receipt))
        return reject('wrongPhase');
      const profile = target.offer.profile;
      const evidence = receipt.evidence;
      if (
        profile.kind === 'fullOnly'
          ? evidence.kind !== 'appliedOnly'
          : evidence.kind !== 'appliedAndRetained' ||
            evidence.baselineGeneration !== profile.baselineGeneration ||
            evidence.targetDigest !== profile.targetDigest
      )
        return reject('notEligible');
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      if (p.verifyApplied(receipt) !== true) return reject('notEligible');
      const changed = gates('stopped');
      if (changed) return changed;
      target.applied = receipt;
      return result();
    });
  }

  function prepared(input: unknown): tResult {
    const raw = recoveryRecord(input, [...receiptKeys, 'requiredReady']);
    const receipt = raw && readReceipt(raw);
    if (!receipt || raw?.requiredReady !== true) return reject('invalidInput');
    const i = index(receipt);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      if (target.prepared) return matches(i, receipt) ? unchanged() : terminate('conflict', true);
      if (phase !== 'refreshing' || !target.applied || !target.offer || !matches(i, receipt))
        return reject('wrongPhase');
      const next = reconcileRecoveryOrdinal(
        frozenCustody.ledgers[i].nextOrdinal,
        target.offer.commandHighWater,
      );
      if (next === undefined) return reject('exhausted');
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      if (p.verifyPrepared(receipt, next) !== true) return reject('notEligible');
      const changed = gates('stopped');
      if (changed) return changed;
      target.nextOrdinal = next;
      target.prepared = true;
      return result();
    });
  }

  function beginArm(ref: unknown): tResult {
    if (ref !== txnRef) return reject('stale');
    return operate(() => {
      if (phase === 'armed') return unchanged();
      if (phase !== 'refreshing' || !slots.every((item) => item.prepared))
        return reject('wrongPhase');
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      const at = lastClock;
      if (at === null) return terminate('integrity', true);
      const next = recoveryDeadline(at, recoveryLimits.activationMs, parentDeadline, ownerDeadline);
      if (next === undefined || at >= next) return terminate('deadline');
      deadline = next;
      phase = 'armed';
      return result();
    });
  }

  function arm(input: unknown): tResult {
    const raw = recoveryRecord(input, receiptKeys);
    const receipt = raw && readReceipt(raw);
    if (!receipt) return reject('invalidInput');
    const i = index(receipt);
    if (i === undefined) return reject('stale');
    return operate(() => {
      if (phase !== 'armed' || !slots.every((item) => item.prepared) || !matches(i, receipt))
        return reject('wrongPhase');
      const target = slots[i];
      if (target.arm !== 'none') return unchanged();
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      target.arm = 'requested';
      const offer = recoveryRecord(p.offerArm(receipt), ['kind']);
      if (offer?.kind !== 'accepted') {
        target.arm = 'unknown';
        return terminate('ownerUnavailable');
      }
      target.arm = 'offered';
      const changed = gates('stopped');
      return changed ?? result();
    });
  }

  function observed(input: unknown): tResult {
    const raw = recoveryRecord(input, receiptKeys);
    const receipt = raw && readReceipt(raw);
    if (!receipt) return reject('invalidInput');
    const i = index(receipt);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      if (target.observed) return matches(i, receipt) ? unchanged() : terminate('conflict', true);
      if (phase !== 'armed' || target.arm !== 'offered' || !matches(i, receipt))
        return reject('wrongPhase');
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      if (p.verifyObserved(receipt) !== true) return reject('notEligible');
      const changed = gates('stopped');
      if (changed) return changed;
      target.observed = true;
      return result();
    });
  }

  function activate(ref: unknown): tResult {
    if (ref !== txnRef) return reject('stale');
    return operate(() => {
      if (phase === 'active') return unchanged();
      if (phase !== 'armed' || activationAttempted || !slots.every((item) => item.observed))
        return reject('wrongPhase');
      const unsafe = gates('stopped');
      if (unsafe) return unsafe;
      const before = lastClock;
      if (before === null) return terminate('integrity', true);
      activationAttempted = true;
      phase = 'activating';
      const receipt = readActivation(p.activate(txnRef, stopped));
      if (
        !receipt ||
        receipt.txnRef !== txnRef ||
        !sameRecoveryBoundary(stopped, receipt.boundary) ||
        receipt.runnerGeneration <= stoppedGeneration ||
        receipt.clock.generation !== clockGeneration ||
        receipt.clock.now < before ||
        receipt.clock.now >= deadline
      )
        return terminate('integrity', true);
      // Preserve exact owner evidence even if the postcallback check fails.
      activation = receipt;
      if (endLatched) return terminate('disposed');
      lastClock = receipt.clock.now;
      const changed = gates('activated');
      if (changed) return terminate('integrity', true);
      phase = 'active';
      return result();
    });
  }

  function activeCheck(i: tIndex): tResult | undefined {
    if (phase !== 'active' || !activation || !slots[i].observed) return reject('wrongPhase');
    if (endLatched) return terminate('disposed');
    if (now() === undefined) return terminate('integrity', true);
    if (p.verifyActive(slots[i].recipient, catalog[i].route.generation, txnRef) !== true)
      return terminate('notEligible');
    return endLatched ? terminate('disposed') : undefined;
  }

  function context(input: unknown): tResult {
    const raw = recoveryRecord(input, originKeys);
    const origin = raw && readOrigin(raw);
    if (!origin) return reject('invalidInput');
    const i = index(origin);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const unsafe = activeCheck(i);
      if (unsafe) return unsafe;
      const target = slots[i];
      if (target.context) return unchanged();
      const issued = p.issueContext(target.recipient);
      if (
        !recoveryRef(issued) ||
        catalog.some((item) => item.previousContextRef === issued) ||
        slots.some((item) => item.context?.actionContextRef === issued)
      )
        return terminate('integrity', true);
      const changed = activeCheck(i);
      if (changed) return changed;
      target.context = Object.freeze({ ...origin, actionContextRef: issued });
      // Context-only grant is sufficient for separately authorized discrete intent,
      // not held input. The lease is independently offered later.
      target.grant = Object.freeze({ ...target.context, lease: null });
      return result();
    });
  }

  function lease(input: unknown): tResult {
    const raw = recoveryRecord(input, [...originKeys, 'actionContextRef']);
    const request = raw && readContext(raw);
    if (!request) return reject('invalidInput');
    const i = index(request);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      if (!target.context || !equal(target.context, request)) return reject('stale');
      const unsafe = activeCheck(i);
      if (unsafe) return unsafe;
      if (target.grant?.lease) return unchanged();
      const rawGrant = p.issueNeutralLease(request);
      // Explicit null is an independently ineligible direct control, not a fault
      // or a fabricated lease. No actual lease controller migration is assumed.
      if (rawGrant === null) return reject('notEligible');
      const grant = readGrant(rawGrant);
      if (
        !grant ||
        !grant.lease ||
        index(grant) !== i ||
        grant.actionContextRef !== request.actionContextRef ||
        catalog.some((item) => item.previousLeaseRef === grant.lease?.leaseRef) ||
        slots.some((item) => item.grant?.lease?.leaseRef === grant.lease?.leaseRef)
      )
        return terminate('integrity', true);
      const changed = activeCheck(i);
      if (changed) return changed;
      target.grant = grant;
      target.grantObserved = false;
      return result();
    });
  }

  function observeGrant(input: unknown): tResult {
    const grant = readGrant(input);
    if (!grant) return reject('invalidInput');
    const i = index(grant);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      if (!target.grant || !equal(target.grant, grant)) return reject('stale');
      if (target.grantObserved) return unchanged();
      const unsafe = activeCheck(i);
      if (unsafe) return unsafe;
      if (p.verifyGrantObserved(grant) !== true) return reject('notEligible');
      const changed = activeCheck(i);
      if (changed) return changed;
      target.grantObserved = true;
      return result();
    });
  }

  function freshPress(input: unknown): tResult {
    const press = readPress(input);
    if (!press) return reject('invalidInput');
    const i = index(press);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const target = slots[i];
      const grant = target.grant;
      if (
        !grant ||
        !target.grantObserved ||
        grant.actionContextRef !== press.actionContextRef ||
        press.occurrence <= target.occurrenceHighWater ||
        press.source !== 'freshPress'
      )
        return reject('notEligible');
      if (
        press.leaseRef !== null &&
        (!grant.lease ||
          press.leaseRef !== grant.lease.leaseRef ||
          press.streamRef !== grant.lease.streamRef ||
          press.bindingRevision !== grant.lease.bindingRevision ||
          press.inputRevision !== 1 ||
          target.firstHeldRevision !== 0)
      )
        return reject('stale');
      const unsafe = activeCheck(i);
      if (unsafe) return unsafe;
      // The input owner independently verifies actual newly observed nonrepeat
      // transition, cancellation/suppression and current scope. This is not a
      // command submission and cannot prove a remote hardware event.
      if (p.verifyFreshPress(press) !== true) return reject('notEligible');
      const changed = activeCheck(i);
      if (changed) return changed;
      target.occurrenceHighWater = press.occurrence;
      if (press.leaseRef !== null) target.firstHeldRevision = 1;
      return result();
    });
  }

  function status(input: unknown): tResult {
    const raw = recoveryRecord(input, [...originKeys, 'ref']);
    const origin = raw && readOrigin(raw);
    const ref = raw && readRecoveryCommandRef(raw.ref);
    if (!origin || !ref) return reject('invalidInput');
    const i = index(origin);
    if (i === undefined) return reject('stale');
    return operate(() => {
      const unsafe = activeCheck(i);
      if (unsafe) return unsafe;
      if (p.verifyRetainedStatus(origin.recipient, ref) !== true) return reject('notEligible');
      const changed = activeCheck(i);
      // Eligibility only; actual DC09 status query/result is a separate owner.
      return changed ?? result();
    });
  }

  function wake(ref: unknown): tResult {
    if (ref !== txnRef) return reject('stale');
    return operate(() => {
      if (phase === 'active') return unchanged();
      return gates('stopped') ?? result();
    });
  }

  function end(ref: unknown): tResult {
    if (ref !== txnRef) return reject('stale');
    if (phase === 'ending') return unchanged();
    if (busy) {
      endLatched = true;
      return reject('busy');
    }
    busy = true;
    try {
      terminate('disposed');
      return result();
    } finally {
      busy = false;
    }
  }

  return Object.freeze({
    stateOffer,
    applied,
    prepared,
    beginArm,
    arm,
    observed,
    activate,
    context,
    lease,
    observeGrant,
    freshPress,
    status,
    wake,
    end,
    snapshot,
  });
}
