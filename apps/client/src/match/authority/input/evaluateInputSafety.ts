// DC09.7B — private, nonadvancing proof consumer. All evidence must come
// from a trusted local owner boundary. This is not a wire validator that
// authenticates evidence, an owner proof issuer, or a live Game step permit.
import type { iLeaseBoundary, iLeaseScope } from './inputLease.types';

export interface iInputSafetyStamp {
  readonly scope: iLeaseScope;
  readonly boundary: iLeaseBoundary;
  readonly clockGeneration: number;
  readonly leaseRef: string | null;
  readonly fenced: boolean;
}

// Ordered, scope-assessed custody records, not raw Game queue entries or IDs.
// Only the trusted owner may classify an entry as nonconflicting. In particular,
// a release is not by itself proof that an earlier activation cannot execute.
export interface iInputSafetyWork {
  readonly order: number;
  readonly kind: 'set' | 'release' | 'discrete';
  readonly admission: 'accepted' | 'unknown';
  readonly risk: 'conflicting' | 'nonconflicting' | 'unknown';
}

export interface iInputSafetyEvidence {
  readonly stamp: iInputSafetyStamp;
  readonly observation: 'neutral' | 'active' | 'revoked' | 'unavailable';
  readonly custodyComplete: boolean;
  readonly pending: readonly iInputSafetyWork[];
}

export interface iInputSafetyGates {
  readonly active: boolean;
  readonly route: boolean;
  readonly clock: boolean;
  readonly continuity: boolean;
  readonly ownerReady: boolean;
  readonly safetyWorkResolved: boolean;
}

export type tInputSafetyResult =
  | { readonly kind: 'eligible'; readonly mode: 'ordinary' | 'affectedNeutral' | 'affectedRevoked' }
  | {
      readonly kind: 'held';
      readonly reason:
        | 'missingEvidence'
        | 'staleEvidence'
        | 'gateDenied'
        | 'incompleteCustody'
        | 'unknownAdmission'
        | 'unavailable'
        | 'activeRisk'
        | 'conflictingPending';
    }
  | { readonly kind: 'faulted'; readonly reason: 'invalidEvidence' };

const scopeKeys = [
  'runId',
  'participantId',
  'bindingGeneration',
  'actionContextRef',
  'streamRef',
  'targetId',
  'interfaceKey',
  'interfaceRevision',
  'bindingRevision',
] as const;
const boundaryKeys = [
  'incarnation',
  'timeline',
  'completedTick',
  'continuationRevision',
] as const;
const gateKeys = [
  'active',
  'route',
  'clock',
  'continuity',
  'ownerReady',
  'safetyWorkResolved',
] as const;

// At most two participants, each with 32 discrete and eight held/release
// custody positions. This is a conservative input bound, not a Game quota.
const maxWork = 2 * (32 + 8);

function record(
  value: unknown,
  keys: readonly string[],
): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const proto: unknown = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return undefined;
  if (Reflect.ownKeys(value).length !== keys.length) return undefined;
  const copy: Record<string, unknown> = {};
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value'))
      return undefined;
    copy[key] = descriptor.value as unknown;
  }
  return copy;
}

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function nonnegative(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    !Object.is(value, -0)
  );
}

function ref(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{21}[AQgw]$/.test(value);
}

function token(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,96}$/.test(value);
}

function readScope(input: unknown): iLeaseScope | undefined {
  const d = record(input, scopeKeys);
  if (
    !d ||
    !ref(d.runId) ||
    !positive(d.participantId) ||
    !positive(d.bindingGeneration) ||
    !ref(d.actionContextRef) ||
    !ref(d.streamRef) ||
    !positive(d.targetId) ||
    !token(d.interfaceKey) ||
    !positive(d.interfaceRevision) ||
    !positive(d.bindingRevision)
  )
    return undefined;
  return Object.freeze({
    runId: d.runId,
    participantId: d.participantId,
    bindingGeneration: d.bindingGeneration,
    actionContextRef: d.actionContextRef,
    streamRef: d.streamRef,
    targetId: d.targetId,
    interfaceKey: d.interfaceKey,
    interfaceRevision: d.interfaceRevision,
    bindingRevision: d.bindingRevision,
  });
}

function readBoundary(input: unknown): iLeaseBoundary | undefined {
  const d = record(input, boundaryKeys);
  if (
    !d ||
    !ref(d.incarnation) ||
    !positive(d.timeline) ||
    !nonnegative(d.completedTick) ||
    !nonnegative(d.continuationRevision)
  )
    return undefined;
  return Object.freeze({
    incarnation: d.incarnation,
    timeline: d.timeline,
    completedTick: d.completedTick,
    continuationRevision: d.continuationRevision,
  });
}

function readStamp(input: unknown): iInputSafetyStamp | undefined {
  const d = record(input, ['scope', 'boundary', 'clockGeneration', 'leaseRef', 'fenced']);
  const scope = d && readScope(d.scope);
  const boundary = d && readBoundary(d.boundary);
  if (
    !d ||
    !scope ||
    !boundary ||
    !positive(d.clockGeneration) ||
    (d.leaseRef !== null && !ref(d.leaseRef)) ||
    typeof d.fenced !== 'boolean'
  )
    return undefined;
  // No active unfenced scope may be claimed without an issued current lease.
  if (!d.fenced && d.leaseRef === null) return undefined;
  return Object.freeze({
    scope,
    boundary,
    clockGeneration: d.clockGeneration,
    leaseRef: d.leaseRef,
    fenced: d.fenced,
  });
}

function sameStamp(a: iInputSafetyStamp, b: iInputSafetyStamp): boolean {
  return (
    a.clockGeneration === b.clockGeneration &&
    a.leaseRef === b.leaseRef &&
    a.fenced === b.fenced &&
    scopeKeys.every((key) => a.scope[key] === b.scope[key]) &&
    boundaryKeys.every((key) => a.boundary[key] === b.boundary[key])
  );
}

function readWork(input: unknown): readonly iInputSafetyWork[] | undefined {
  if (!Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype)
    return undefined;
  const length: unknown = Object.getOwnPropertyDescriptor(input, 'length')?.value;
  if (
    !nonnegative(length) ||
    length > maxWork ||
    Reflect.ownKeys(input).length !== length + 1
  )
    return undefined;
  const work: iInputSafetyWork[] = [];
  let previous = 0;
  for (let i = 0; i < length; i++) {
    const item = Object.getOwnPropertyDescriptor(input, String(i));
    if (!item || !item.enumerable || !Object.hasOwn(item, 'value')) return undefined;
    const d = record(item.value, ['order', 'kind', 'admission', 'risk']);
    if (
      !d ||
      !positive(d.order) ||
      d.order <= previous ||
      (d.kind !== 'set' && d.kind !== 'release' && d.kind !== 'discrete') ||
      (d.admission !== 'accepted' && d.admission !== 'unknown') ||
      (d.risk !== 'conflicting' && d.risk !== 'nonconflicting' && d.risk !== 'unknown')
    )
      return undefined;
    previous = d.order;
    work.push(
      Object.freeze({
        order: d.order,
        kind: d.kind,
        admission: d.admission,
        risk: d.risk,
      }),
    );
  }
  return Object.freeze(work);
}

function readEvidence(input: unknown): iInputSafetyEvidence | undefined {
  const d = record(input, ['stamp', 'observation', 'custodyComplete', 'pending']);
  const stamp = d && readStamp(d.stamp);
  const pending = d && readWork(d.pending);
  if (
    !d ||
    !stamp ||
    !pending ||
    typeof d.custodyComplete !== 'boolean' ||
    (d.observation !== 'neutral' &&
      d.observation !== 'active' &&
      d.observation !== 'revoked' &&
      d.observation !== 'unavailable')
  )
    return undefined;
  return Object.freeze({
    stamp,
    observation: d.observation,
    custodyComplete: d.custodyComplete,
    pending,
  });
}

function held(reason: Extract<tInputSafetyResult, { kind: 'held' }>['reason']): tInputSafetyResult {
  return Object.freeze({ kind: 'held', reason });
}

function faulted(): tInputSafetyResult {
  return Object.freeze({ kind: 'faulted', reason: 'invalidEvidence' });
}

// current and evidence are separate reads of the same trusted owner boundary.
// The caller must obtain both again after any admission or lifecycle change.
// A successful result is local eligibility for this one affected scope only;
// no proof is retained, no permit is minted, and other scopes still need checks.
export function evaluateInputSafety(
  current: unknown,
  evidence: unknown,
  gates: unknown,
): tInputSafetyResult {
  try {
    const stamp = readStamp(current);
    const gate = record(gates, gateKeys);
    if (!stamp || !gate || gateKeys.some((key) => typeof gate[key] !== 'boolean'))
      return faulted();
    if (gateKeys.some((key) => gate[key] !== true)) return held('gateDenied');

    if (evidence === undefined || evidence === null) return held('missingEvidence');
    const proof = readEvidence(evidence);
    if (!proof) return faulted();
    if (!sameStamp(stamp, proof.stamp)) return held('staleEvidence');
    if (!proof.custodyComplete) return held('incompleteCustody');
    if (proof.pending.some((item) => item.admission === 'unknown' || item.risk === 'unknown'))
      return held('unknownAdmission');
    if (proof.observation === 'unavailable') return held('unavailable');

    // Normal eligible active control is not a safety violation. Pending known
    // normal work is processed by Game on an otherwise permitted ordinary tick.
    if (!stamp.fenced) {
      if (proof.observation === 'revoked') return held('staleEvidence');
      return Object.freeze({ kind: 'eligible', mode: 'ordinary' });
    }

    // Once fenced, a queued release or a predicted future neutral draft is not
    // sufficient. Every retained conflict must be absent in current evidence.
    if (proof.observation === 'active') return held('activeRisk');
    if (proof.pending.some((item) => item.risk !== 'nonconflicting'))
      return held('conflictingPending');
    return Object.freeze({
      kind: 'eligible',
      mode: proof.observation === 'revoked' ? 'affectedRevoked' : 'affectedNeutral',
    });
  } catch {
    // Trusted malformed capability data or unexpected reflection failure.
    // No raw exception or speculative permission escapes.
    return faulted();
  }
}
