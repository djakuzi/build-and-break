// DC10.6A — private qualification-only contracts. Shape checks do not prove
// provenance, authorization, semantic neutrality, or actual live recovery.
// Only independent synchronous owner capabilities may supply those facts.
// No wire schema, native transport, secret, public Game API or platform import.

// Frozen choices: canonical fixture references are 16-byte base64url without
// padding; opaque owner labels are bounded printable token strings. All readers
// return fresh frozen values, not aliases. Temporal/phase/provenance checks
// remain the responsibility of the consuming state machine.
export const recoveryLimits = Object.freeze({
  incidentMs: 180000,
  sameRouteMs: 5000,
  acquisitionMs: 30000,
  handshakeMs: 15000,
  refreshMs: 120000,
  activationMs: 15000,
  retryCooldownMs: 2000,
  incidentWindowMs: 60000,
  incidentStarts: 2,
  replacementAttempts: 2,
  retryFirstMs: 1000,
  retrySecondMs: 2000,
  endNoticeMs: 2000,
  closeWaitMs: 2000,
  ordinalJump: 32,
  pendingRefs: 32,
  terminalRefs: 128,
  acceptedEntries: 7,
  affectedScopes: 8,
});

export const recoverySeats = Object.freeze(['host', 'guest'] as const);
export type tRecoverySeat = (typeof recoverySeats)[number];
export type tRecoveryPair<T> = readonly [T, T];

export interface iRecoveryClock {
  readonly generation: number;
  readonly now: number;
}

export interface iRecoveryIdentity {
  readonly sessionId: string;
  readonly runId: string;
  readonly authorityId: string;
  readonly incarnation: string;
  readonly timeline: number;
  readonly publicationEpoch: number;
  readonly agreementRef: string;
}

export interface iRecoveryRecipient {
  readonly seat: tRecoverySeat;
  readonly participantId: number;
  readonly identityRef: string;
}

export interface iRecoveryBoundary {
  readonly identity: iRecoveryIdentity;
  readonly completedTick: number;
  readonly continuationRevision: number;
}

export type tKnownBoundary =
  | { readonly kind: 'known'; readonly boundary: iRecoveryBoundary }
  | { readonly kind: 'unavailable' };

export interface iRecoveryRoute {
  readonly recipient: iRecoveryRecipient;
  readonly endpointRef: string;
  readonly generation: number;
  readonly nextSend: number;
  readonly nextReceive: number;
  readonly proofVersion: number;
}

export interface iRecoveryCommandRef {
  readonly operationOrdinal: number;
  readonly requestId: string;
}

export interface iRecoveryPendingRef {
  readonly ref: iRecoveryCommandRef;
  readonly custody: 'staged' | 'accepted' | 'unknown';
}

export interface iRecoveryLedger {
  readonly recipient: iRecoveryRecipient;
  readonly highWater: number;
  readonly nextOrdinal: number;
  readonly pending: readonly iRecoveryPendingRef[];
  readonly terminal: readonly iRecoveryCommandRef[];
  readonly resultHighWater: number;
  readonly eventHighWater: number;
  readonly publicationOrdinal: number;
  readonly resyncCount: number;
}

// Correlation is a private owner-local fixture token, not a wire/global ID.
// The order is the actual accepted FIFO order, independent of seat order.
export interface iRecoveryAccepted {
  readonly recipient: iRecoveryRecipient;
  readonly correlation: number;
  readonly earliestEligibleTick: number;
}

export interface iRecoveryCustody {
  readonly ledgers: tRecoveryPair<iRecoveryLedger>;
  readonly accepted: readonly iRecoveryAccepted[];
  readonly complete: boolean;
}

// One record for each approved affected semantic scope; absence of a record
// must never be treated as neutral. The owner proves scope catalog completeness.
export interface iRecoveryAffected {
  readonly recipient: iRecoveryRecipient;
  readonly scopeRef: string;
  readonly observation: 'neutral' | 'revoked' | 'active' | 'unavailable';
  readonly pendingRisk: 'clear' | 'conflicting' | 'unknown';
}

export interface iRecoverySafety {
  readonly boundary: iRecoveryBoundary;
  readonly custody: iRecoveryCustody;
  readonly affected: readonly iRecoveryAffected[];
  readonly affectedComplete: boolean;
  readonly integrity: 'coherent' | 'unknown' | 'faulted';
  readonly nonadvancingPath: 'available' | 'impossible';
}

export type tRecoverySafetyDecision = 'conditional' | 'hold' | 'end';

export type tRunRecoveryStatus = 'active' | 'stopping' | 'interrupted' | 'ending' | 'ended';
export type tRecoveryStopReason =
  'routeLost' | 'safetyHeld' | 'runnerFault' | 'readinessLost' | 'explicitEnd' | 'terminalResult';

export type tRecoveryEndReason =
  | 'explicitEnd'
  | 'terminalResult'
  | 'impossibleSafety'
  | 'integrity'
  | 'deadline'
  | 'attempts'
  | 'ineligible'
  | 'activationUnknown';

export type tRecoveryDomainOutcome =
  | { readonly kind: 'committed'; readonly result: string; readonly resultTick: number }
  | { readonly kind: 'noCommittedResult' }
  | { readonly kind: 'unknown' };

export interface iRecoveryEndReceipt {
  readonly identity: iRecoveryIdentity;
  readonly recipient: iRecoveryRecipient;
  readonly endRef: string;
  readonly reason: tRecoveryEndReason;
  readonly lastCoherentTick: number | null;
  readonly domainOutcome: tRecoveryDomainOutcome;
}

// A pending stop receipt does not establish a stopped boundary. Settlement is
// separately observed, with independently verified owner evidence.
export type tRecoveryStopReceipt =
  | { readonly kind: 'latched' }
  | { readonly kind: 'stopped'; readonly generation: number; readonly boundary: tKnownBoundary }
  | { readonly kind: 'faulted'; readonly boundary: tKnownBoundary };

export const recoveryCleanupSlots = Object.freeze([
  'runnerInput',
  'consumers',
  'limitedHost',
  'limitedGuest',
  'full',
  'localPair',
  'borrowedRoute',
  'groupProof',
] as const);
export type tRecoveryCleanupSlot = (typeof recoveryCleanupSlots)[number];
export type tRecoveryCleanupStatus =
  'unrequested' | 'requested' | 'pending' | 'released' | 'faulted';
export type tRecoveryReleaseReceipt =
  { readonly kind: 'released' } | { readonly kind: 'pending' } | { readonly kind: 'faulted' };

export type tRecoveryPhase =
  | 'interrupted'
  | 'observingSameRoute'
  | 'acquiringReplacement'
  | 'handshake'
  | 'boundObserved'
  | 'refreshing'
  | 'armed'
  | 'active'
  | 'ending'
  | 'ended';

export type tRecoveryQStage =
  'hello' | 'challenged' | 'proved' | 'prepared' | 'accepted' | 'committed' | 'observed';

export interface iRecoveryTransaction {
  readonly identity: iRecoveryIdentity;
  readonly txnRef: string;
  readonly endpointRef: string;
  readonly recipient: iRecoveryRecipient;
  readonly priorGeneration: number;
}

export interface iRecoveryRebindReceipt {
  readonly transaction: iRecoveryTransaction;
  readonly route: iRecoveryRoute;
}

export interface iRecoveryStateIdentity {
  readonly stateRef: string;
  readonly publicationOrdinal: number;
  readonly publicationEpoch: number;
  readonly completedTick: number;
}

export type tRecoveryProfile =
  | { readonly kind: 'fullOnly' }
  | {
      readonly kind: 'deltaReset';
      readonly baselineGeneration: number;
      readonly targetDigest: string;
    };

export interface iRecoveryStateOffer {
  readonly recipient: iRecoveryRecipient;
  readonly routeGeneration: number;
  readonly txnRef: string;
  readonly state: iRecoveryStateIdentity;
  readonly profile: tRecoveryProfile;
  readonly actionContextRef: null;
  readonly commandHighWater: number;
}

export type tRecoveryApplyEvidence =
  | { readonly kind: 'appliedOnly' }
  | {
      readonly kind: 'appliedAndRetained';
      readonly baselineGeneration: number;
      readonly targetDigest: string;
    };

export interface iRecoveryStateReceipt {
  readonly recipient: iRecoveryRecipient;
  readonly routeGeneration: number;
  readonly txnRef: string;
  readonly state: iRecoveryStateIdentity;
}

export interface iRecoveryAppliedReceipt extends iRecoveryStateReceipt {
  readonly evidence: tRecoveryApplyEvidence;
}

export interface iRecoveryActivationReceipt {
  readonly boundary: iRecoveryBoundary;
  readonly txnRef: string;
  readonly runnerGeneration: number;
  readonly clock: iRecoveryClock;
  readonly debtSeconds: 0;
  readonly exclusive: true;
}

export interface iRecoveryGrant {
  readonly recipient: iRecoveryRecipient;
  readonly routeGeneration: number;
  readonly txnRef: string;
  readonly actionContextRef: string;
  readonly lease: {
    readonly streamRef: string;
    readonly leaseRef: string;
    readonly bindingRevision: number;
    readonly revision: 0;
  } | null;
}

export type tRecoveryRejectReason =
  | 'invalidInput'
  | 'stale'
  | 'foreign'
  | 'notEligible'
  | 'wrongPhase'
  | 'busy'
  | 'deadline'
  | 'capacity'
  | 'exhausted'
  | 'conflict'
  | 'integrity'
  | 'ownerUnavailable'
  | 'disposed';

export type tRecoveryResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'unchanged' }
  | { readonly kind: 'rejected'; readonly reason: tRecoveryRejectReason }
  | { readonly kind: 'held'; readonly reason: 'safety' | 'settlement' | 'cleanup' }
  | { readonly kind: 'faulted'; readonly reason: tRecoveryRejectReason };

// Descriptor-based shallow readers. No ordinary property reads from untrusted
// records. Proxy traps cannot be authenticated in JS; exceptions fail closed.
export function recoveryRecord(
  input: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> | undefined {
  try {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined;
    const proto: unknown = Object.getPrototypeOf(input);
    if (proto !== Object.prototype && proto !== null) return undefined;
    if (Reflect.ownKeys(input).length !== keys.length) return undefined;
    const copy: Record<string, unknown> = {};
    for (const key of keys) {
      const d = Object.getOwnPropertyDescriptor(input, key);
      if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
      Object.defineProperty(copy, key, { value: d.value as unknown, enumerable: true });
    }
    return Object.freeze(copy);
  } catch {
    return undefined;
  }
}

export function recoveryArray<T>(
  input: unknown,
  cap: number,
  read: (value: unknown) => T | undefined,
): readonly T[] | undefined {
  try {
    if (!Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) return undefined;
    const length: unknown = Object.getOwnPropertyDescriptor(input, 'length')?.value;
    if (!recoveryCounter(length) || !recoveryCounter(cap) || length > cap) return undefined;
    if (Reflect.ownKeys(input).length !== length + 1) return undefined;
    const copy: T[] = [];
    for (let i = 0; i < length; i++) {
      const d = Object.getOwnPropertyDescriptor(input, String(i));
      if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
      const item = read(d.value as unknown);
      if (item === undefined) return undefined;
      copy.push(item);
    }
    return Object.freeze(copy);
  } catch {
    return undefined;
  }
}

export function recoveryCounter(input: unknown): input is number {
  return (
    typeof input === 'number' && Number.isSafeInteger(input) && input >= 0 && !Object.is(input, -0)
  );
}

export function recoveryPositive(input: unknown): input is number {
  return recoveryCounter(input) && input > 0;
}

export function recoveryTime(input: unknown): input is number {
  return (
    typeof input === 'number' &&
    Number.isFinite(input) &&
    input >= 0 &&
    input <= Number.MAX_SAFE_INTEGER &&
    !Object.is(input, -0)
  );
}

export function recoveryRef(input: unknown): input is string {
  return (
    typeof input === 'string' && input.length === 22 && /^[A-Za-z0-9_-]{21}[AQgw]$/.test(input)
  );
}

export function recoveryToken(input: unknown): input is string {
  return (
    typeof input === 'string' &&
    input.length <= 128 &&
    /^[A-Za-z0-9_.:-]+$/.test(input) &&
    !/[\r\n]/.test(input)
  );
}

export function recoveryNext(input: unknown): number | undefined {
  return recoveryCounter(input) && input < Number.MAX_SAFE_INTEGER ? input + 1 : undefined;
}

// Reject arithmetic that cannot represent a positive elapsed interval. Do not
// clamp an overflowing parent deadline to create an apparently valid incident.
export function recoveryDeadline(
  start: number,
  duration: number,
  parent: number | null,
  owner: number | null,
): number | undefined {
  if (
    !recoveryTime(start) ||
    !recoveryPositive(duration) ||
    (parent !== null && !recoveryTime(parent)) ||
    (owner !== null && !recoveryTime(owner)) ||
    duration > Number.MAX_SAFE_INTEGER - start
  )
    return undefined;
  const end = start + duration;
  if (!recoveryTime(end) || end <= start) return undefined;
  return Math.min(end, parent ?? end, owner ?? end);
}

export function readRecoveryClock(input: unknown): iRecoveryClock | undefined {
  const d = recoveryRecord(input, ['generation', 'now']);
  if (!d || !recoveryPositive(d.generation) || !recoveryTime(d.now)) return undefined;
  return Object.freeze({ generation: d.generation, now: d.now });
}

export function readRecoveryIdentity(input: unknown): iRecoveryIdentity | undefined {
  const d = recoveryRecord(input, [
    'sessionId',
    'runId',
    'authorityId',
    'incarnation',
    'timeline',
    'publicationEpoch',
    'agreementRef',
  ]);
  if (
    !d ||
    !recoveryRef(d.sessionId) ||
    !recoveryRef(d.runId) ||
    !recoveryRef(d.authorityId) ||
    !recoveryRef(d.incarnation) ||
    !recoveryPositive(d.timeline) ||
    !recoveryPositive(d.publicationEpoch) ||
    !recoveryToken(d.agreementRef)
  )
    return undefined;
  return Object.freeze({
    sessionId: d.sessionId,
    runId: d.runId,
    authorityId: d.authorityId,
    incarnation: d.incarnation,
    timeline: d.timeline,
    publicationEpoch: d.publicationEpoch,
    agreementRef: d.agreementRef,
  });
}

export function readRecoveryRecipient(input: unknown): iRecoveryRecipient | undefined {
  const d = recoveryRecord(input, ['seat', 'participantId', 'identityRef']);
  if (
    !d ||
    (d.seat !== 'host' && d.seat !== 'guest') ||
    !recoveryPositive(d.participantId) ||
    !recoveryRef(d.identityRef)
  )
    return undefined;
  return Object.freeze({
    seat: d.seat,
    participantId: d.participantId,
    identityRef: d.identityRef,
  });
}

export function readRecoveryBoundary(input: unknown): iRecoveryBoundary | undefined {
  const d = recoveryRecord(input, ['identity', 'completedTick', 'continuationRevision']);
  const identity = d && readRecoveryIdentity(d.identity);
  if (
    !d ||
    !identity ||
    !recoveryCounter(d.completedTick) ||
    !recoveryCounter(d.continuationRevision)
  )
    return undefined;
  return Object.freeze({
    identity,
    completedTick: d.completedTick,
    continuationRevision: d.continuationRevision,
  });
}

export function sameRecoveryIdentity(a: iRecoveryIdentity, b: iRecoveryIdentity): boolean {
  return (
    a.sessionId === b.sessionId &&
    a.runId === b.runId &&
    a.authorityId === b.authorityId &&
    a.incarnation === b.incarnation &&
    a.timeline === b.timeline &&
    a.publicationEpoch === b.publicationEpoch &&
    a.agreementRef === b.agreementRef
  );
}

export function sameRecoveryRecipient(a: iRecoveryRecipient, b: iRecoveryRecipient): boolean {
  return (
    a.seat === b.seat && a.participantId === b.participantId && a.identityRef === b.identityRef
  );
}

export function sameRecoveryBoundary(a: iRecoveryBoundary, b: iRecoveryBoundary): boolean {
  return (
    sameRecoveryIdentity(a.identity, b.identity) &&
    a.completedTick === b.completedTick &&
    a.continuationRevision === b.continuationRevision
  );
}

export function readRecoveryRoute(input: unknown): iRecoveryRoute | undefined {
  const d = recoveryRecord(input, [
    'recipient',
    'endpointRef',
    'generation',
    'nextSend',
    'nextReceive',
    'proofVersion',
  ]);
  const recipient = d && readRecoveryRecipient(d.recipient);
  if (
    !d ||
    !recipient ||
    !recoveryRef(d.endpointRef) ||
    !recoveryPositive(d.generation) ||
    !recoveryPositive(d.nextSend) ||
    !recoveryPositive(d.nextReceive) ||
    !recoveryPositive(d.proofVersion)
  )
    return undefined;
  return Object.freeze({
    recipient,
    endpointRef: d.endpointRef,
    generation: d.generation,
    nextSend: d.nextSend,
    nextReceive: d.nextReceive,
    proofVersion: d.proofVersion,
  });
}

export function readRecoveryCommandRef(input: unknown): iRecoveryCommandRef | undefined {
  const d = recoveryRecord(input, ['operationOrdinal', 'requestId']);
  if (!d || !recoveryPositive(d.operationOrdinal) || !recoveryRef(d.requestId)) return undefined;
  return Object.freeze({ operationOrdinal: d.operationOrdinal, requestId: d.requestId });
}

function readPending(input: unknown): iRecoveryPendingRef | undefined {
  const d = recoveryRecord(input, ['ref', 'custody']);
  const ref = d && readRecoveryCommandRef(d.ref);
  if (!d || !ref || (d.custody !== 'staged' && d.custody !== 'accepted' && d.custody !== 'unknown'))
    return undefined;
  return Object.freeze({ ref, custody: d.custody });
}

export function readRecoveryLedger(input: unknown): iRecoveryLedger | undefined {
  const d = recoveryRecord(input, [
    'recipient',
    'highWater',
    'nextOrdinal',
    'pending',
    'terminal',
    'resultHighWater',
    'eventHighWater',
    'publicationOrdinal',
    'resyncCount',
  ]);
  const recipient = d && readRecoveryRecipient(d.recipient);
  const pending = d && recoveryArray(d.pending, recoveryLimits.pendingRefs, readPending);
  const terminal =
    d && recoveryArray(d.terminal, recoveryLimits.terminalRefs, readRecoveryCommandRef);
  if (
    !d ||
    !recipient ||
    !pending ||
    !terminal ||
    !recoveryCounter(d.highWater) ||
    !recoveryPositive(d.nextOrdinal) ||
    !recoveryCounter(d.resultHighWater) ||
    !recoveryCounter(d.eventHighWater) ||
    !recoveryCounter(d.publicationOrdinal) ||
    !recoveryCounter(d.resyncCount)
  )
    return undefined;
  const refs = [...pending.map((item) => item.ref), ...terminal];
  const ordinals = new Set<number>();
  for (const ref of refs) {
    if (ref.operationOrdinal > d.highWater || ordinals.has(ref.operationOrdinal)) return undefined;
    ordinals.add(ref.operationOrdinal);
  }
  return Object.freeze({
    recipient,
    highWater: d.highWater,
    nextOrdinal: d.nextOrdinal,
    pending,
    terminal,
    resultHighWater: d.resultHighWater,
    eventHighWater: d.eventHighWater,
    publicationOrdinal: d.publicationOrdinal,
    resyncCount: d.resyncCount,
  });
}

function readAccepted(input: unknown): iRecoveryAccepted | undefined {
  const d = recoveryRecord(input, ['recipient', 'correlation', 'earliestEligibleTick']);
  const recipient = d && readRecoveryRecipient(d.recipient);
  if (
    !d ||
    !recipient ||
    !recoveryPositive(d.correlation) ||
    !recoveryPositive(d.earliestEligibleTick)
  )
    return undefined;
  return Object.freeze({
    recipient,
    correlation: d.correlation,
    earliestEligibleTick: d.earliestEligibleTick,
  });
}

export function readRecoveryCustody(input: unknown): iRecoveryCustody | undefined {
  const d = recoveryRecord(input, ['ledgers', 'accepted', 'complete']);
  const ledgers = d && recoveryArray(d.ledgers, 2, readRecoveryLedger);
  const accepted = d && recoveryArray(d.accepted, recoveryLimits.acceptedEntries, readAccepted);
  const host = ledgers?.[0];
  const guest = ledgers?.[1];
  if (
    !d ||
    !host ||
    !guest ||
    !accepted ||
    host.recipient.seat !== 'host' ||
    guest.recipient.seat !== 'guest' ||
    host.recipient.participantId === guest.recipient.participantId ||
    host.recipient.identityRef === guest.recipient.identityRef ||
    typeof d.complete !== 'boolean'
  )
    return undefined;
  const seen = new Set<string>();
  for (const entry of accepted) {
    const expected = entry.recipient.seat === 'host' ? host.recipient : guest.recipient;
    const key = entry.recipient.seat + ':' + String(entry.correlation);
    if (!sameRecoveryRecipient(entry.recipient, expected) || seen.has(key)) return undefined;
    seen.add(key);
  }
  return Object.freeze({
    ledgers: Object.freeze([host, guest] as const),
    accepted,
    complete: d.complete,
  });
}

export function readRecoveryStateIdentity(input: unknown): iRecoveryStateIdentity | undefined {
  const d = recoveryRecord(input, [
    'stateRef',
    'publicationOrdinal',
    'publicationEpoch',
    'completedTick',
  ]);
  if (
    !d ||
    !recoveryRef(d.stateRef) ||
    !recoveryPositive(d.publicationOrdinal) ||
    !recoveryPositive(d.publicationEpoch) ||
    !recoveryCounter(d.completedTick)
  )
    return undefined;
  return Object.freeze({
    stateRef: d.stateRef,
    publicationOrdinal: d.publicationOrdinal,
    publicationEpoch: d.publicationEpoch,
    completedTick: d.completedTick,
  });
}

export function sameRecoveryState(a: iRecoveryStateIdentity, b: iRecoveryStateIdentity): boolean {
  return (
    a.stateRef === b.stateRef &&
    a.publicationOrdinal === b.publicationOrdinal &&
    a.publicationEpoch === b.publicationEpoch &&
    a.completedTick === b.completedTick
  );
}

export function readRecoveryOutcome(input: unknown): tRecoveryDomainOutcome | undefined {
  const empty = recoveryRecord(input, ['kind']);
  if (empty?.kind === 'unknown') return Object.freeze({ kind: 'unknown' });
  if (empty?.kind === 'noCommittedResult') return Object.freeze({ kind: 'noCommittedResult' });
  const d = recoveryRecord(input, ['kind', 'result', 'resultTick']);
  if (!d || d.kind !== 'committed' || !recoveryToken(d.result) || !recoveryCounter(d.resultTick))
    return undefined;
  return Object.freeze({ kind: 'committed', result: d.result, resultTick: d.resultTick });
}

// Nonexecuting arithmetic only. A gap must not become a synthetic receipt.
export function reconcileRecoveryOrdinal(
  existingNext: unknown,
  highWater: unknown,
): number | undefined {
  if (!recoveryPositive(existingNext) || !recoveryCounter(highWater)) return undefined;
  const minimum = recoveryNext(highWater);
  if (minimum === undefined) return undefined;
  const next = Math.max(existingNext, minimum);
  return next - highWater <= recoveryLimits.ordinalJump ? next : undefined;
}
