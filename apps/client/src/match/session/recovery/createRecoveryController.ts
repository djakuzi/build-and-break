// DC10.6D — private incident candidate. No wire parser, secrets, transport,
// Game mutation, replay, or live authorization. Independent synchronous owner
// ports attest local fixture facts; a well-shaped record is not provenance.
import {
  readRecoveryBoundary,
  readRecoveryClock,
  readRecoveryCustody,
  readRecoveryIdentity,
  readRecoveryRecipient,
  readRecoveryRoute,
  reconcileRecoveryOrdinal,
  recoveryArray,
  recoveryCounter,
  recoveryDeadline,
  recoveryLimits,
  recoveryNext,
  recoveryPositive,
  recoveryRecord,
  recoveryRef,
  recoveryTime,
  sameRecoveryBoundary,
  sameRecoveryIdentity,
  sameRecoveryRecipient,
} from './recovery.types';
import type {
  iRecoveryBoundary,
  iRecoveryCustody,
  iRecoveryIdentity,
  iRecoveryRebindReceipt,
  iRecoveryRecipient,
  iRecoveryRoute,
  iRecoveryTransaction,
  tRecoveryPair,
  tRecoveryPhase,
  tRecoveryQStage,
  tRecoveryRejectReason,
  tRecoveryResult,
} from './recovery.types';

export interface iRecoveryIncidentConfig {
  readonly identity: iRecoveryIdentity;
  readonly routes: tRecoveryPair<iRecoveryRoute>;
  readonly clockGeneration: number;
  readonly ownerDeadline: number | null;
}

export interface iIncidentStart {
  readonly incidentRef: string;
  readonly boundary: iRecoveryBoundary;
  readonly observedAt: number;
}

export interface iIncidentOwnerObservation extends iIncidentStart {
  readonly custody: iRecoveryCustody;
  readonly eligibility: 'conditional' | 'hold' | 'end';
}

export interface iRecoveryIncidentPorts {
  readonly readClock: () => unknown;
  readonly readStopped: () => unknown;
  readonly verifySameRoute: (route: iRecoveryRoute, txnRef: string) => unknown;
  // Actual retirement, no unresolved group, compatible verified candidate
  // and external resource/rate limits are independently owned predicates.
  readonly canAcquire: (oldRoute: iRecoveryRoute, endpointRef: string) => unknown;
  readonly acquire: (transaction: iRecoveryTransaction) => unknown;
  readonly verifyQ: (transaction: iRecoveryTransaction, stage: tRecoveryQStage) => unknown;
  readonly commit: (transaction: iRecoveryTransaction, generation: number) => unknown;
  readonly abort: (transaction: iRecoveryTransaction) => unknown;
  readonly query: (transaction: iRecoveryTransaction, stage: tRecoveryQStage) => unknown;
  readonly verifyRefreshOrdinal: (
    recipient: iRecoveryRecipient,
    txnRef: string,
    highWater: number,
  ) => unknown;
  readonly verifyActivated: (txnRef: string, boundary: iRecoveryBoundary) => unknown;
  readonly fence: () => unknown;
}

export interface iRecoveryIncidentSnapshot {
  readonly phase: tRecoveryPhase;
  readonly incidentRef: string | null;
  readonly boundary: iRecoveryBoundary | null;
  readonly custody: iRecoveryCustody | null;
  readonly routes: tRecoveryPair<iRecoveryRoute>;
  readonly parentDeadline: number | null;
  readonly phaseDeadline: number | null;
  readonly starts: readonly number[];
  readonly attempts: number;
  readonly cooldownUntil: number | null;
  readonly oldRetired: boolean;
  readonly transaction: iRecoveryTransaction | null;
  readonly stage: tRecoveryQStage | null;
  readonly proposedGeneration: number | null;
  readonly committed: iRecoveryRebindReceipt | null;
  readonly retries: number;
  readonly txnRef: string | null;
  readonly nextOrdinals: tRecoveryPair<number> | null;
  readonly fault: boolean;
}

export interface iRecoveryIncidentController {
  start(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  wake(incidentRef: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  sameRoute(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  replace(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  acquired(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  advanceQ(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  abort(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  retry(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  endpointLost(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  refresh(txnRef: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  reconcile(input: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  arm(txnRef: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  activated(txnRef: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  end(incidentRef: unknown): tRecoveryResult<iRecoveryIncidentSnapshot>;
  snapshot(): iRecoveryIncidentSnapshot;
}

type tResult = tRecoveryResult<iRecoveryIncidentSnapshot>;
type tIndex = 0 | 1;
const reject = (reason: tRecoveryRejectReason): tResult =>
  Object.freeze({ kind: 'rejected', reason });
const unchanged = (): tResult => Object.freeze({ kind: 'unchanged' });
const stages = Object.freeze([
  'hello',
  'challenged',
  'proved',
  'prepared',
  'accepted',
  'committed',
  'observed',
] as const);

function readStart(input: unknown): iIncidentStart | undefined {
  const d = recoveryRecord(input, ['incidentRef', 'boundary', 'observedAt']);
  const boundary = d && readRecoveryBoundary(d.boundary);
  if (!d || !boundary || !recoveryRef(d.incidentRef) || !recoveryTime(d.observedAt))
    return undefined;
  return Object.freeze({ incidentRef: d.incidentRef, boundary, observedAt: d.observedAt });
}

function readOwner(input: unknown): iIncidentOwnerObservation | undefined {
  const d = recoveryRecord(input, [
    'incidentRef',
    'boundary',
    'observedAt',
    'custody',
    'eligibility',
  ]);
  const boundary = d && readRecoveryBoundary(d.boundary);
  const custody = d && readRecoveryCustody(d.custody);
  if (
    !d ||
    !boundary ||
    !custody ||
    !recoveryRef(d.incidentRef) ||
    !recoveryTime(d.observedAt) ||
    (d.eligibility !== 'conditional' && d.eligibility !== 'hold' && d.eligibility !== 'end')
  )
    return undefined;
  return Object.freeze({
    incidentRef: d.incidentRef,
    boundary,
    observedAt: d.observedAt,
    custody,
    eligibility: d.eligibility,
  });
}

function readTransaction(input: unknown): iRecoveryTransaction | undefined {
  const d = recoveryRecord(input, [
    'identity',
    'txnRef',
    'endpointRef',
    'recipient',
    'priorGeneration',
  ]);
  const identity = d && readRecoveryIdentity(d.identity);
  const recipient = d && readRecoveryRecipient(d.recipient);
  if (
    !d ||
    !identity ||
    !recipient ||
    !recoveryRef(d.txnRef) ||
    !recoveryRef(d.endpointRef) ||
    !recoveryPositive(d.priorGeneration)
  )
    return undefined;
  return Object.freeze({
    identity,
    recipient,
    txnRef: d.txnRef,
    endpointRef: d.endpointRef,
    priorGeneration: d.priorGeneration,
  });
}

function sameTransaction(a: iRecoveryTransaction, b: iRecoveryTransaction): boolean {
  return (
    sameRecoveryIdentity(a.identity, b.identity) &&
    sameRecoveryRecipient(a.recipient, b.recipient) &&
    a.txnRef === b.txnRef &&
    a.endpointRef === b.endpointRef &&
    a.priorGeneration === b.priorGeneration
  );
}

function readCommit(input: unknown): iRecoveryRebindReceipt | undefined {
  const d = recoveryRecord(input, ['transaction', 'route']);
  const transaction = d && readTransaction(d.transaction);
  const route = d && readRecoveryRoute(d.route);
  return transaction && route ? Object.freeze({ transaction, route }) : undefined;
}

function equalCustody(a: iRecoveryCustody, b: iRecoveryCustody): boolean {
  // Both operands are bounded copied, descriptor-validated records with fixed
  // key order, no callbacks or aliases. Equality includes exact FIFO order.
  return JSON.stringify(a) === JSON.stringify(b);
}

export function createRecoveryController(
  config: iRecoveryIncidentConfig,
  ports: iRecoveryIncidentPorts,
): iRecoveryIncidentController {
  const d = recoveryRecord(config, ['identity', 'routes', 'clockGeneration', 'ownerDeadline']);
  const identity = d && readRecoveryIdentity(d.identity);
  const routes = d && recoveryArray(d.routes, 2, readRecoveryRoute);
  const host = routes?.[0];
  const guest = routes?.[1];
  if (
    !d ||
    !identity ||
    !host ||
    !guest ||
    host.recipient.seat !== 'host' ||
    guest.recipient.seat !== 'guest' ||
    host.recipient.participantId === guest.recipient.participantId ||
    host.recipient.identityRef === guest.recipient.identityRef ||
    host.endpointRef === guest.endpointRef ||
    !recoveryPositive(d.clockGeneration) ||
    (d.ownerDeadline !== null && !recoveryTime(d.ownerDeadline))
  )
    throw new TypeError('invalid recovery configuration');
  const owner = identity;
  const clockGeneration = d.clockGeneration;
  const ownerDeadline = d.ownerDeadline;
  let currentRoutes: tRecoveryPair<iRecoveryRoute> = Object.freeze([host, guest] as const);
  const p = Object.freeze({ ...ports });
  for (const fn of [
    p.readClock,
    p.readStopped,
    p.verifySameRoute,
    p.canAcquire,
    p.acquire,
    p.verifyQ,
    p.commit,
    p.abort,
    p.query,
    p.verifyRefreshOrdinal,
    p.verifyActivated,
    p.fence,
  ])
    if (typeof fn !== 'function') throw new TypeError('invalid recovery capability');

  let phase: tRecoveryPhase = 'active';
  let incident: iIncidentStart | null = null;
  let custody: iRecoveryCustody | null = null;
  let lastClock: number | null = null;
  let parentDeadline: number | null = null;
  let phaseDeadline: number | null = null;
  let starts: number[] = [];
  let attempts = 0;
  let cooldownUntil: number | null = null;
  let oldRetired = false;
  let transaction: iRecoveryTransaction | null = null;
  let stage: tRecoveryQStage | null = null;
  let proposedGeneration: number | null = null;
  let committed: iRecoveryRebindReceipt | null = null;
  let retries = 0;
  let retryAt: number | null = null;
  let txnRef: string | null = null;
  let nextOrdinals: tRecoveryPair<number> | null = null;
  const retiredTransactions: string[] = [];
  let fault = false;
  let busy = false;

  function snapshot(): iRecoveryIncidentSnapshot {
    return Object.freeze({
      phase,
      incidentRef: incident?.incidentRef ?? null,
      boundary: incident?.boundary ?? null,
      custody,
      routes: currentRoutes,
      parentDeadline,
      phaseDeadline,
      starts: Object.freeze([...starts]),
      attempts,
      cooldownUntil,
      oldRetired,
      transaction,
      stage,
      proposedGeneration,
      committed,
      retries,
      txnRef,
      nextOrdinals,
      fault,
    });
  }

  function result(): tResult {
    return Object.freeze({ kind: 'ok', value: snapshot() });
  }

  function terminate(reason: tRecoveryRejectReason): tResult {
    if (phase !== 'ending' && phase !== 'ended') {
      phase = 'ending';
      phaseDeadline = null;
      try {
        if (p.fence() !== true) fault = true;
      } catch {
        fault = true;
      }
    }
    return reject(reason);
  }

  function integrity(): tResult {
    fault = true;
    terminate('integrity');
    return Object.freeze({ kind: 'faulted', reason: 'integrity' });
  }

  function operate(fn: () => tResult): tResult {
    if (busy) return reject('busy');
    if (phase === 'ending' || phase === 'ended') return reject('disposed');
    busy = true;
    try {
      return fn();
    } catch {
      return integrity();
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

  function deadline(at: number, duration: number): number | undefined {
    return recoveryDeadline(at, duration, parentDeadline, ownerDeadline);
  }

  function ownerObservation(): iIncidentOwnerObservation | undefined {
    const proof = readOwner(p.readStopped());
    if (
      !proof ||
      !sameRecoveryIdentity(owner, proof.boundary.identity) ||
      !proof.custody.ledgers.every((ledger, i) =>
        sameRecoveryRecipient(ledger.recipient, currentRoutes[i === 0 ? 0 : 1].recipient),
      )
    )
      return undefined;
    return proof;
  }

  function checkSafety(): tResult | undefined {
    const proof = ownerObservation();
    if (
      !incident ||
      !custody ||
      !proof ||
      proof.incidentRef !== incident.incidentRef ||
      proof.observedAt !== incident.observedAt ||
      !sameRecoveryBoundary(proof.boundary, incident.boundary) ||
      !equalCustody(custody, proof.custody)
    )
      return integrity();
    if (proof.eligibility === 'end') return terminate('notEligible');
    if (
      proof.eligibility !== 'conditional' ||
      !proof.custody.complete ||
      proof.custody.ledgers.some((ledger) =>
        ledger.pending.some((entry) => entry.custody === 'unknown'),
      )
    )
      return Object.freeze({ kind: 'held', reason: 'safety' });
    return undefined;
  }

  function retireOld(): void {
    oldRetired = true;
    phase = 'interrupted';
    phaseDeadline = null;
  }

  function abortCurrent(at: number): tResult {
    if (!transaction || committed || stage === 'accepted') return terminate('integrity');
    // No second acquisition until independent cleanup eligibility is proven.
    if (p.abort(transaction) !== true) return integrity();
    retiredTransactions.push(transaction.txnRef);
    transaction = null;
    stage = null;
    proposedGeneration = null;
    retryAt = null;
    retries = 0;
    phase = 'interrupted';
    phaseDeadline = null;
    const until = deadline(at, recoveryLimits.retryCooldownMs);
    if (until === undefined) return integrity();
    cooldownUntil = until;
    if (attempts >= recoveryLimits.replacementAttempts) return terminate('capacity');
    return result();
  }

  // Check absolute deadlines at each authorized operation; no timers or
  // accumulation of elapsed simulation time. Old-route expiry is not parent expiry.
  function checkTime(at: number): tResult | undefined {
    if (!incident || parentDeadline === null || at >= parentDeadline) return terminate('deadline');
    if (phaseDeadline === null || at < phaseDeadline) return undefined;
    if (phase === 'observingSameRoute') {
      retireOld();
      return reject('deadline');
    }
    if (
      phase === 'acquiringReplacement' ||
      (phase === 'handshake' && !committed && stage !== 'accepted')
    ) {
      abortCurrent(at);
      return reject('deadline');
    }
    return terminate('deadline');
  }

  function start(input: unknown): tResult {
    const request = readStart(input);
    if (!request) return reject('invalidInput');
    if (!sameRecoveryIdentity(owner, request.boundary.identity)) return reject('foreign');
    return operate(() => {
      if (incident?.incidentRef === request.incidentRef) {
        return sameRecoveryBoundary(incident.boundary, request.boundary) &&
          incident.observedAt === request.observedAt
          ? unchanged()
          : reject('conflict');
      }
      if (phase !== 'active') return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const proof = ownerObservation();
      if (
        !proof ||
        proof.incidentRef !== request.incidentRef ||
        proof.observedAt !== request.observedAt ||
        request.observedAt > at ||
        !sameRecoveryBoundary(proof.boundary, request.boundary)
      )
        return reject('notEligible');
      if (proof.eligibility === 'end') return terminate('notEligible');
      starts = starts.filter((time) => request.observedAt - time < recoveryLimits.incidentWindowMs);
      if (starts.some((time) => time > request.observedAt)) return integrity();
      if (starts.length >= recoveryLimits.incidentStarts) return terminate('capacity');
      const parent = recoveryDeadline(
        request.observedAt,
        recoveryLimits.incidentMs,
        null,
        ownerDeadline,
      );
      const child =
        parent === undefined
          ? undefined
          : recoveryDeadline(request.observedAt, recoveryLimits.sameRouteMs, parent, ownerDeadline);
      if (parent === undefined || child === undefined) return integrity();
      incident = request;
      custody = proof.custody;
      parentDeadline = parent;
      phaseDeadline = child;
      starts.push(request.observedAt);
      attempts = 0;
      cooldownUntil = null;
      oldRetired = false;
      transaction = null;
      stage = null;
      proposedGeneration = null;
      committed = null;
      retries = 0;
      retryAt = null;
      txnRef = null;
      nextOrdinals = null;
      retiredTransactions.length = 0;
      phase = 'observingSameRoute';
      const expired = checkTime(at);
      return expired ?? result();
    });
  }

  function wake(ref: unknown): tResult {
    if (!recoveryRef(ref)) return reject('invalidInput');
    if (ref !== incident?.incidentRef) return reject('stale');
    return operate(() => {
      if (phase === 'active') return unchanged();
      const at = now();
      if (at === undefined) return integrity();
      return checkTime(at) ?? result();
    });
  }

  function sameRoute(input: unknown): tResult {
    const d = recoveryRecord(input, ['incidentRef', 'txnRef', 'route']);
    const route = d && readRecoveryRoute(d.route);
    if (!d || !route || !recoveryRef(d.incidentRef) || !recoveryRef(d.txnRef))
      return reject('invalidInput');
    if (d.incidentRef !== incident?.incidentRef) return reject('stale');
    const ref = d.txnRef;
    return operate(() => {
      if (phase !== 'observingSameRoute' || oldRetired) return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      const unsafe = checkSafety();
      if (unsafe) return unsafe;
      const old = currentRoutes[1];
      if (
        !sameRecoveryRecipient(old.recipient, route.recipient) ||
        JSON.stringify(old) !== JSON.stringify(route)
      )
        return reject('foreign');
      if (p.verifySameRoute(old, ref) !== true) {
        retireOld();
        return reject('notEligible');
      }
      const after = now();
      if (after === undefined) return integrity();
      const late = checkTime(after);
      if (late) return late;
      txnRef = ref;
      phase = 'boundObserved';
      phaseDeadline = parentDeadline;
      return result();
    });
  }

  function replace(input: unknown): tResult {
    const candidate = readTransaction(input);
    if (!candidate) return reject('invalidInput');
    if (
      !sameRecoveryIdentity(owner, candidate.identity) ||
      !sameRecoveryRecipient(currentRoutes[1].recipient, candidate.recipient)
    )
      return reject('foreign');
    return operate(() => {
      if (transaction && sameTransaction(transaction, candidate)) return unchanged();
      if (phase !== 'interrupted' || !oldRetired || transaction || committed)
        return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      if (attempts >= recoveryLimits.replacementAttempts) return terminate('capacity');
      if (cooldownUntil !== null && at < cooldownUntil) return reject('notEligible');
      const old = currentRoutes[1];
      if (
        candidate.priorGeneration !== old.generation ||
        candidate.endpointRef === old.endpointRef ||
        candidate.endpointRef === currentRoutes[0].endpointRef ||
        retiredTransactions.includes(candidate.txnRef)
      )
        return reject('stale');
      const unsafe = checkSafety();
      if (unsafe) return unsafe;
      if (p.canAcquire(old, candidate.endpointRef) !== true)
        return Object.freeze({ kind: 'held', reason: 'cleanup' });
      const confirmedAt = now();
      if (confirmedAt === undefined) return integrity();
      const late = checkTime(confirmedAt);
      if (late) return late;
      const limit = deadline(confirmedAt, recoveryLimits.acquisitionMs);
      if (limit === undefined || confirmedAt >= limit) return terminate('deadline');
      attempts++;
      transaction = candidate;
      phase = 'acquiringReplacement';
      phaseDeadline = limit;
      if (p.acquire(candidate) !== true) return abortCurrent(confirmedAt);
      return result();
    });
  }

  function acquired(input: unknown): tResult {
    const candidate = readTransaction(input);
    if (!candidate) return reject('invalidInput');
    if (!transaction || !sameTransaction(candidate, transaction)) return reject('stale');
    return operate(() => {
      if (phase !== 'acquiringReplacement') return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      const unsafe = checkSafety();
      if (unsafe) return unsafe;
      if (p.verifyQ(candidate, 'hello') !== true) return reject('notEligible');
      const checkedAt = now();
      if (checkedAt === undefined) return integrity();
      const late = checkTime(checkedAt);
      if (late) return late;
      const limit = deadline(checkedAt, recoveryLimits.handshakeMs);
      if (limit === undefined || checkedAt >= limit) return terminate('deadline');
      phase = 'handshake';
      phaseDeadline = limit;
      stage = 'hello';
      retries = 0;
      retryAt = checkedAt;
      return result();
    });
  }

  function advanceQ(input: unknown): tResult {
    const d = recoveryRecord(input, ['transaction', 'stage', 'proposedGeneration']);
    const candidate = d && readTransaction(d.transaction);
    const requested = stages.find((item) => item === d?.stage);
    if (
      !d ||
      !candidate ||
      !requested ||
      (d.proposedGeneration !== null && !recoveryPositive(d.proposedGeneration))
    )
      return reject('invalidInput');
    if (!transaction || !sameTransaction(candidate, transaction)) return reject('stale');
    return operate(() => {
      if (phase !== 'handshake' && phase !== 'boundObserved') return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      if (requested === 'accepted' && committed) {
        if (d.proposedGeneration !== committed.route.generation) return integrity();
        return p.verifyQ(candidate, requested) === true ? result() : reject('notEligible');
      }
      if (requested === stage) {
        const expected =
          requested === 'prepared' ||
          requested === 'accepted' ||
          requested === 'committed' ||
          requested === 'observed'
            ? proposedGeneration
            : null;
        return d.proposedGeneration === expected ? unchanged() : integrity();
      }
      if (
        phase !== 'handshake' ||
        !stage ||
        stages.indexOf(requested) !== stages.indexOf(stage) + 1
      )
        return reject('wrongPhase');
      const unsafe = checkSafety();
      if (unsafe) return unsafe;
      if (p.verifyQ(candidate, requested) !== true) return reject('notEligible');
      const checkedAt = now();
      if (checkedAt === undefined) return integrity();
      const late = checkTime(checkedAt);
      if (late) return late;
      const old = currentRoutes[1];
      if (requested === 'prepared') {
        const next = recoveryNext(old.generation);
        if (next === undefined || recoveryNext(old.proofVersion) === undefined)
          return terminate('exhausted');
        if (d.proposedGeneration !== next) return reject('notEligible');
        proposedGeneration = next;
      } else {
        const expected =
          requested === 'accepted' || requested === 'committed' || requested === 'observed'
            ? proposedGeneration
            : null;
        if (d.proposedGeneration !== expected) return reject('conflict');
      }
      if (requested === 'accepted') {
        if (proposedGeneration === null || committed) return integrity();
        // Reserve once before the effect. Uncertain return is terminal, no retry.
        stage = 'accepted';
        const receipt = readCommit(p.commit(candidate, proposedGeneration));
        if (
          !receipt ||
          !sameTransaction(candidate, receipt.transaction) ||
          !sameRecoveryRecipient(old.recipient, receipt.route.recipient) ||
          receipt.route.endpointRef !== candidate.endpointRef ||
          receipt.route.generation !== proposedGeneration ||
          receipt.route.proofVersion !== recoveryNext(old.proofVersion) ||
          receipt.route.nextSend !== 1 ||
          receipt.route.nextReceive !== 1
        )
          return integrity();
        committed = receipt;
        currentRoutes = Object.freeze([currentRoutes[0], receipt.route] as const);
        // Keep actual commit even if later proof, deadline or delivery fails.
        const after = now();
        if (after === undefined) return integrity();
        const lateCommit = checkTime(after);
        if (lateCommit) return lateCommit;
        const changed = checkSafety();
        if (changed) return terminate('integrity');
      }
      if (requested === 'observed') {
        if (!committed) return integrity();
        txnRef = candidate.txnRef;
        phase = 'boundObserved';
        phaseDeadline = parentDeadline;
      }
      stage = requested;
      retries = 0;
      retryAt = checkedAt;
      return result();
    });
  }

  function abort(input: unknown): tResult {
    const candidate = readTransaction(input);
    if (!candidate) return reject('invalidInput');
    if (!transaction || !sameTransaction(candidate, transaction)) return reject('stale');
    return operate(() => {
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      if (phase !== 'acquiringReplacement' && phase !== 'handshake') return reject('wrongPhase');
      return abortCurrent(at);
    });
  }

  function retry(input: unknown): tResult {
    const d = recoveryRecord(input, ['transaction', 'stage']);
    const candidate = d && readTransaction(d.transaction);
    if (!d || !candidate) return reject('invalidInput');
    if (!transaction || !sameTransaction(candidate, transaction)) return reject('stale');
    return operate(() => {
      if (phase !== 'handshake' || !stage || d.stage !== stage || retryAt === null)
        return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      if (retries >= 2) return reject('capacity');
      const interval = retries === 0 ? recoveryLimits.retryFirstMs : recoveryLimits.retrySecondMs;
      if (at - retryAt < interval) return reject('notEligible');
      if (p.verifyQ(candidate, stage) !== true) return reject('notEligible');
      const checkedAt = now();
      if (checkedAt === undefined) return integrity();
      const late = checkTime(checkedAt);
      if (late) return late;
      retries++;
      retryAt = checkedAt;
      // Query is read-only status, not a second commit/accept or Game effect.
      const observed = recoveryRecord(p.query(candidate, stage), ['kind']);
      if (observed?.kind !== 'unknown' && observed?.kind !== 'known') return integrity();
      return result();
    });
  }

  function endpointLost(input: unknown): tResult {
    const candidate = readTransaction(input);
    if (!candidate) return reject('invalidInput');
    if (!transaction || !sameTransaction(candidate, transaction)) return reject('stale');
    return operate(() => {
      const at = now();
      if (at === undefined) return integrity();
      if (committed || stage === 'accepted') return terminate('integrity');
      const expired = checkTime(at);
      return expired ?? abortCurrent(at);
    });
  }

  function transition(
    ref: unknown,
    from: tRecoveryPhase,
    to: tRecoveryPhase,
    duration: number,
  ): tResult {
    if (!recoveryRef(ref)) return reject('invalidInput');
    if (ref !== txnRef) return reject('stale');
    return operate(() => {
      if (phase !== from) return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      const unsafe = checkSafety();
      if (unsafe) return unsafe;
      const limit = deadline(at, duration);
      if (limit === undefined || at >= limit) return terminate('deadline');
      phase = to;
      phaseDeadline = limit;
      return result();
    });
  }

  function refresh(ref: unknown): tResult {
    return transition(ref, 'boundObserved', 'refreshing', recoveryLimits.refreshMs);
  }

  function reconcile(input: unknown): tResult {
    const d = recoveryRecord(input, ['txnRef', 'recipient', 'highWater']);
    const recipient = d && readRecoveryRecipient(d.recipient);
    if (!d || !recipient || !recoveryRef(d.txnRef) || !recoveryCounter(d.highWater))
      return reject('invalidInput');
    if (d.txnRef !== txnRef) return reject('stale');
    const i: tIndex = recipient.seat === 'host' ? 0 : 1;
    const highWater = d.highWater;
    const ref = d.txnRef;
    return operate(() => {
      if (phase !== 'refreshing' || !custody) return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      const ledger = custody.ledgers[i];
      if (!sameRecoveryRecipient(recipient, ledger.recipient)) return reject('foreign');
      const unsafe = checkSafety();
      if (unsafe) return unsafe;
      if (
        highWater !== ledger.highWater ||
        p.verifyRefreshOrdinal(recipient, ref, highWater) !== true
      )
        return reject('conflict');
      const next = reconcileRecoveryOrdinal(ledger.nextOrdinal, highWater);
      if (next === undefined) return reject('exhausted');
      const previous =
        nextOrdinals ??
        Object.freeze([custody.ledgers[0].nextOrdinal, custody.ledgers[1].nextOrdinal] as const);
      nextOrdinals = Object.freeze(
        i === 0 ? ([next, previous[1]] as const) : ([previous[0], next] as const),
      );
      return result();
    });
  }

  function arm(ref: unknown): tResult {
    return transition(ref, 'refreshing', 'armed', recoveryLimits.activationMs);
  }

  function activated(ref: unknown): tResult {
    if (!recoveryRef(ref)) return reject('invalidInput');
    if (ref !== txnRef) return reject('stale');
    return operate(() => {
      if (phase !== 'armed' || !incident) return reject('wrongPhase');
      const at = now();
      if (at === undefined) return integrity();
      const expired = checkTime(at);
      if (expired) return expired;
      if (p.verifyActivated(ref, incident.boundary) !== true) return reject('notEligible');
      const after = now();
      if (after === undefined) return integrity();
      const late = checkTime(after);
      if (late) return late;
      phase = 'active';
      phaseDeadline = null;
      return result();
    });
  }

  function end(ref: unknown): tResult {
    if (!recoveryRef(ref)) return reject('invalidInput');
    if (ref !== incident?.incidentRef) return reject('stale');
    if (busy) return reject('busy');
    if (phase === 'ending' || phase === 'ended') return unchanged();
    busy = true;
    try {
      terminate('disposed');
      return result();
    } finally {
      busy = false;
    }
  }

  return Object.freeze({
    start,
    wake,
    sameRoute,
    replace,
    acquired,
    advanceQ,
    abort,
    retry,
    endpointLost,
    refresh,
    reconcile,
    arm,
    activated,
    end,
    snapshot,
  });
}
