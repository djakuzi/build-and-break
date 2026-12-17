// DC09.7D — bounded private Match scheduling experiment. One owner chooses
// causal heads; only the injected Ledger/Lease ports own admission receipts.
// No Game step, transport callback, live route, timer or owner-private import.
import type { iLedgerAddress } from './commandLedger.types';
import type {
  iLeaseClock,
  iLeaseRelease,
  iLeaseSample,
  iLeaseScope,
} from '../input/inputLease.types';

export type tOrdinaryCost = 'simple' | 'interaction' | 'structural';

export type tScheduledIntent =
  | {
      readonly kind: 'discrete';
      readonly address: iLedgerAddress;
      readonly receipt: iLeaseClock;
      readonly cost: tOrdinaryCost;
    }
  | { readonly kind: 'held'; readonly sample: iLeaseSample }
  | {
      readonly kind: 'release';
      readonly sample: iLeaseRelease;
      readonly receipt: iLeaseClock;
      readonly required: boolean;
      readonly authorityGenerated: boolean;
    };

export interface iScheduledEntry {
  readonly order: number;
  readonly participantId: number;
  readonly intent: tScheduledIntent;
  readonly ingressBytes: number;
}

export type tScheduleDisposition = 'accepted' | 'renewed' | 'denied' | 'deferred' | 'unknown';

export interface iSchedulePorts {
  // Trusted bounded original payload charge, read from reserved Ledger custody.
  // Undefined means no matching reservation. Not a client-supplied cost.
  readonly readDiscretePayloadBytes: (address: iLedgerAddress) => unknown;
  readonly dispatch: (entry: iScheduledEntry, clock: iLeaseClock) => unknown;
  // Known unsubmitted expiry/fence: preserve the owner's no-submit evidence.
  readonly retire: (entry: iScheduledEntry, reason: 'expired' | 'fenced') => unknown;
}

export interface iScheduleAttempt {
  readonly order: number;
  readonly participantId: number;
  readonly kind: tScheduledIntent['kind'];
  readonly units: number;
  readonly disposition: tScheduleDisposition;
  readonly expired: boolean;
}

export interface iScheduleBudget {
  readonly participantId: number;
  readonly ordinaryAttempts: number;
  readonly ordinaryUnits: number;
  readonly releaseAttempts: number;
  readonly releaseUnits: number;
}

export interface iScheduleReport {
  readonly kind: 'completed' | 'held' | 'faulted';
  readonly reason: 'none' | 'requiredRelease' | 'unknownAdmission' | 'integrity';
  readonly nextTick: number;
  readonly examinations: number;
  readonly budgets: readonly iScheduleBudget[];
  readonly attempts: readonly iScheduleAttempt[];
}

export type tSchedulerResult =
  | { readonly kind: 'ok'; readonly effect: 'staged'; readonly order: number }
  | { readonly kind: 'ok'; readonly effect: 'sealed'; readonly cutoff: number }
  | { readonly kind: 'ok'; readonly effect: 'ended' | 'retired' | 'unchanged' }
  | {
      readonly kind: 'rejected';
      readonly reason:
        'invalidInput' | 'stale' | 'capacity' | 'busy' | 'faulted' | 'disposed' | 'exhausted';
    }
  | { readonly kind: 'held'; readonly reason: 'requiredRelease' | 'unknownAdmission' };

export interface iSchedulerSnapshot {
  readonly status: 'ready' | 'held' | 'faulted' | 'disposed';
  readonly cutoff: number | null;
  readonly cutoffOrders: readonly number[];
  readonly lastScheduledTick: number | null;
  readonly lastClock: number | null;
  readonly seats: readonly {
    readonly participantId: number;
    readonly queued: readonly iScheduledEntry[];
  }[];
  readonly uncertain: iScheduledEntry | null;
}

export interface iCommandScheduler {
  stage(input: unknown): tSchedulerResult;
  beginPump(clock: unknown): tSchedulerResult;
  scheduleCommandBatch(
    cutoff: unknown,
    nextTick: unknown,
    clock: unknown,
  ): iScheduleReport | tSchedulerResult;
  endPump(cutoff: unknown): tSchedulerResult;
  fenceHeld(scope: unknown, leaseRef: unknown): tSchedulerResult;
  snapshot(): iSchedulerSnapshot;
  dispose(): tSchedulerResult;
}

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
const MAX = Number.MAX_SAFE_INTEGER;
const maxIngressUnits = 32;
const maxIngressBytes = 65536;
const maxExaminations = 16;
const ordinaryCosts = Object.freeze({ simple: 1, interaction: 2, structural: 4 });

function invalid(): never {
  throw new Error('Invalid qualification scheduler capability or configuration');
}

function record(input: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined;
  const proto: unknown = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return undefined;
  if (Reflect.ownKeys(input).length !== keys.length) return undefined;
  const copy: Record<string, unknown> = {};
  for (const key of keys) {
    const d = Object.getOwnPropertyDescriptor(input, key);
    if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
    copy[key] = d.value as unknown;
  }
  return copy;
}

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function nonnegative(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0)
  );
}

function ref(value: unknown): value is string {
  return (
    typeof value === 'string' && value.length === 22 && /^[A-Za-z0-9_-]{21}[AQgw]$/.test(value)
  );
}

function token(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 96 &&
    /^[A-Za-z0-9_.:-]+$/.test(value)
  );
}

function readClock(input: unknown): iLeaseClock | undefined {
  const d = record(input, ['generation', 'now']);
  if (
    !d ||
    !positive(d.generation) ||
    typeof d.now !== 'number' ||
    !Number.isFinite(d.now) ||
    d.now < 0 ||
    d.now > MAX ||
    Object.is(d.now, -0)
  )
    return undefined;
  return Object.freeze({ generation: d.generation, now: d.now });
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

function sameScope(a: iLeaseScope, b: iLeaseScope): boolean {
  return scopeKeys.every((key) => a[key] === b[key]);
}

function readAddress(input: unknown): iLedgerAddress | undefined {
  const d = record(input, ['scope', 'routeGeneration', 'ref']);
  const scope = d && record(d.scope, ['runId', 'participantId', 'streamRef']);
  const command = d && record(d.ref, ['operationOrdinal', 'requestId']);
  if (
    !d ||
    !scope ||
    !command ||
    !ref(scope.runId) ||
    !positive(scope.participantId) ||
    !ref(scope.streamRef) ||
    !positive(d.routeGeneration) ||
    !positive(command.operationOrdinal) ||
    !ref(command.requestId)
  )
    return undefined;
  return Object.freeze({
    scope: Object.freeze({
      runId: scope.runId,
      participantId: scope.participantId,
      streamRef: scope.streamRef,
    }),
    routeGeneration: d.routeGeneration,
    ref: Object.freeze({
      operationOrdinal: command.operationOrdinal,
      requestId: command.requestId,
    }),
  });
}

function readIntent(input: unknown): tScheduledIntent | undefined {
  const discrete = record(input, ['kind', 'address', 'receipt', 'cost']);
  if (discrete?.kind === 'discrete') {
    const address = readAddress(discrete.address);
    const receipt = readClock(discrete.receipt);
    if (
      !address ||
      !receipt ||
      (discrete.cost !== 'simple' &&
        discrete.cost !== 'interaction' &&
        discrete.cost !== 'structural')
    )
      return undefined;
    return Object.freeze({ kind: 'discrete', address, receipt, cost: discrete.cost });
  }
  const held = record(input, ['kind', 'sample']);
  if (held?.kind === 'held') {
    const s = record(held.sample, ['scope', 'leaseRef', 'revision', 'receipt', 'level']);
    const scope = s && readScope(s.scope);
    const receipt = s && readClock(s.receipt);
    if (!s || !scope || !receipt || !ref(s.leaseRef) || !positive(s.revision) || !token(s.level))
      return undefined;
    return Object.freeze({
      kind: 'held',
      sample: Object.freeze({
        scope,
        leaseRef: s.leaseRef,
        revision: s.revision,
        receipt,
        level: s.level,
      }),
    });
  }
  const release = record(input, ['kind', 'sample', 'receipt', 'required', 'authorityGenerated']);
  if (release?.kind !== 'release') return undefined;
  const s = record(release.sample, ['scope', 'leaseRef', 'revision']);
  const scope = s && readScope(s.scope);
  const receipt = readClock(release.receipt);
  if (
    !s ||
    !scope ||
    !receipt ||
    !ref(s.leaseRef) ||
    !positive(s.revision) ||
    typeof release.required !== 'boolean' ||
    typeof release.authorityGenerated !== 'boolean' ||
    (release.authorityGenerated && !release.required)
  )
    return undefined;
  return Object.freeze({
    kind: 'release',
    sample: Object.freeze({
      scope,
      leaseRef: s.leaseRef,
      revision: s.revision,
    }),
    receipt,
    required: release.required,
    authorityGenerated: release.authorityGenerated,
  });
}

function receiptOf(intent: tScheduledIntent): iLeaseClock {
  return intent.kind === 'held' ? intent.sample.receipt : intent.receipt;
}

function participantOf(intent: tScheduledIntent): number {
  return intent.kind === 'discrete'
    ? intent.address.scope.participantId
    : intent.sample.scope.participantId;
}

function sameIntent(a: tScheduledIntent, b: tScheduledIntent): boolean {
  if (a.kind === 'discrete' && b.kind === 'discrete')
    return (
      a.address.scope.runId === b.address.scope.runId &&
      a.address.scope.participantId === b.address.scope.participantId &&
      a.address.scope.streamRef === b.address.scope.streamRef &&
      a.address.ref.operationOrdinal === b.address.ref.operationOrdinal
    );
  if (a.kind === 'discrete' || b.kind === 'discrete') return false;
  return (
    sameScope(a.sample.scope, b.sample.scope) &&
    a.sample.leaseRef === b.sample.leaseRef &&
    a.sample.revision === b.sample.revision
  );
}

function required(entry: iScheduledEntry): boolean {
  return entry.intent.kind === 'release' && entry.intent.required;
}

function unitsOf(entry: iScheduledEntry): number {
  return entry.intent.kind === 'discrete' ? ordinaryCosts[entry.intent.cost] : 1;
}

function rejected(
  reason: Extract<tSchedulerResult, { kind: 'rejected' }>['reason'],
): tSchedulerResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function held(reason: 'requiredRelease' | 'unknownAdmission'): tSchedulerResult {
  return Object.freeze({ kind: 'held', reason });
}

function ok(effect: 'ended' | 'retired' | 'unchanged'): tSchedulerResult {
  return Object.freeze({ kind: 'ok', effect });
}

function readDisposition(input: unknown): tScheduleDisposition | undefined {
  const d = record(input, ['kind']);
  if (
    !d ||
    (d.kind !== 'accepted' &&
      d.kind !== 'renewed' &&
      d.kind !== 'denied' &&
      d.kind !== 'deferred' &&
      d.kind !== 'unknown')
  )
    return undefined;
  return d.kind;
}

interface iSeat {
  readonly participantId: number;
  readonly queued: iScheduledEntry[];
}

type tBudget = { -readonly [K in keyof iScheduleBudget]: iScheduleBudget[K] };

interface iCutoff {
  readonly id: number;
  readonly orders: Set<number>;
  units: number;
  bytes: number;
}

export function createCommandScheduler(config: unknown, ports: iSchedulePorts): iCommandScheduler {
  const d = record(config, ['clockGeneration', 'participants']);
  if (
    !d ||
    !positive(d.clockGeneration) ||
    !Array.isArray(d.participants) ||
    Object.getPrototypeOf(d.participants) !== Array.prototype
  )
    return invalid();
  const clockGeneration = d.clockGeneration;
  const length: unknown = Object.getOwnPropertyDescriptor(d.participants, 'length')?.value;
  if (!positive(length) || length > 2 || Reflect.ownKeys(d.participants).length !== length + 1)
    return invalid();
  const seats: iSeat[] = [];
  for (let i = 0; i < length; i++) {
    const descriptor = Object.getOwnPropertyDescriptor(d.participants, String(i));
    const participant: unknown = descriptor?.value;
    if (
      !descriptor ||
      !descriptor.enumerable ||
      !Object.hasOwn(descriptor, 'value') ||
      !positive(participant) ||
      seats.some((seat) => seat.participantId === participant)
    )
      return invalid();
    seats.push({ participantId: participant, queued: [] });
  }
  for (const key of ['readDiscretePayloadBytes', 'dispatch', 'retire'] as const)
    if (typeof ports[key] !== 'function') invalid();
  const port = Object.freeze({ ...ports });
  let status: iSchedulerSnapshot['status'] = 'ready';
  let busy = false;
  let lastOrder = 0;
  let lastCutoff = 0;
  let cutoff: iCutoff | null = null;
  let lastScheduledTick: number | null = null;
  let lastClock: number | null = null;
  let uncertain: iScheduledEntry | null = null;
  let holdReason: 'requiredRelease' | 'unknownAdmission' = 'requiredRelease';

  function stop(reason: 'requiredRelease' | 'unknownAdmission'): void {
    status = 'held';
    holdReason = reason;
  }

  function operate(fn: () => tSchedulerResult): tSchedulerResult {
    if (busy) return rejected('busy');
    if (status === 'held') return held(holdReason);
    if (status !== 'ready') return rejected(status);
    busy = true;
    try {
      return fn();
    } catch {
      status = 'faulted';
      return rejected('faulted');
    } finally {
      busy = false;
    }
  }

  function observeClock(input: unknown): iLeaseClock {
    const clock = readClock(input);
    if (
      !clock ||
      clock.generation !== clockGeneration ||
      (lastClock !== null && clock.now < lastClock)
    )
      return invalid();
    lastClock = clock.now;
    return clock;
  }

  function stage(input: unknown): tSchedulerResult {
    return operate(() => {
      const intent = readIntent(input);
      if (!intent || receiptOf(intent).generation !== clockGeneration)
        return rejected('invalidInput');
      const participantId = participantOf(intent);
      const seat = seats.find((s) => s.participantId === participantId);
      if (!seat) return rejected('invalidInput');
      if (seat.queued.some((entry) => sameIntent(entry.intent, intent))) return rejected('stale');
      const discrete = intent.kind === 'discrete';
      const count = seat.queued.filter(
        (entry) => (entry.intent.kind === 'discrete') === discrete,
      ).length;
      const limit = discrete ? 32 : intent.kind === 'release' ? 8 : 6;
      if (count >= limit) {
        if (intent.kind === 'release' && intent.required) {
          stop('requiredRelease');
          return held('requiredRelease');
        }
        return rejected('capacity');
      }
      let payload = 0;
      if (intent.kind === 'discrete') {
        const measured = port.readDiscretePayloadBytes(intent.address);
        if (measured === undefined) return rejected('stale');
        if (!nonnegative(measured) || measured > maxIngressBytes) return invalid();
        payload = measured;
      }
      // Exact copied ASCII fixture descriptor plus original reserved payload.
      // Actual encoded ingress accounting is still an independent live gate.
      const bytes = JSON.stringify(intent).length + payload;
      if (bytes > maxIngressBytes) {
        if (intent.kind === 'release' && intent.required) {
          stop('requiredRelease');
          return held('requiredRelease');
        }
        return rejected('capacity');
      }
      if (lastOrder === MAX) {
        status = 'faulted';
        return rejected('exhausted');
      }
      const entry: iScheduledEntry = Object.freeze({
        order: ++lastOrder,
        participantId,
        intent,
        ingressBytes: bytes,
      });
      seat.queued.push(entry);
      // The only bounded post-cutoff exception is trusted required authority
      // release. It still consumes the same ingress and per-seat budgets and
      // cannot overtake an earlier head, including one outside the cutoff.
      if (cutoff && intent.kind === 'release' && intent.authorityGenerated) {
        if (cutoff.units >= maxIngressUnits || cutoff.bytes + bytes > maxIngressBytes) {
          stop('requiredRelease');
          return held('requiredRelease');
        }
        cutoff.orders.add(entry.order);
        cutoff.units++;
        cutoff.bytes += bytes;
      }
      return Object.freeze({ kind: 'ok', effect: 'staged', order: entry.order });
    });
  }

  function beginPump(input: unknown): tSchedulerResult {
    return operate(() => {
      if (cutoff !== null) return rejected('busy');
      const clock = observeClock(input);
      if (lastCutoff === MAX) {
        status = 'faulted';
        return rejected('exhausted');
      }
      const next: iCutoff = { id: ++lastCutoff, orders: new Set(), units: 0, bytes: 0 };
      const entries = seats.flatMap((s) => s.queued).sort((a, b) => a.order - b.order);
      for (const entry of entries) {
        if (next.units >= maxIngressUnits || next.bytes + entry.ingressBytes > maxIngressBytes)
          break;
        // Receipt cannot be restamped to make a future occurrence eligible.
        if (receiptOf(entry.intent).now > clock.now) return invalid();
        next.orders.add(entry.order);
        next.units++;
        next.bytes += entry.ingressBytes;
      }
      cutoff = next;
      return Object.freeze({ kind: 'ok', effect: 'sealed', cutoff: next.id });
    });
  }

  function scheduleCommandBatch(
    id: unknown,
    tick: unknown,
    input: unknown,
  ): iScheduleReport | tSchedulerResult {
    if (busy) return rejected('busy');
    if (status === 'held') return held(holdReason);
    if (status !== 'ready') return rejected(status);
    if (!positive(id) || !positive(tick)) return rejected('invalidInput');
    const activeCutoff = cutoff;
    if (
      !activeCutoff ||
      id !== activeCutoff.id ||
      (lastScheduledTick !== null && tick !== lastScheduledTick + 1)
    )
      return rejected('stale');
    busy = true;
    const budgets: tBudget[] = seats.map((seat) => ({
      participantId: seat.participantId,
      ordinaryAttempts: 0,
      ordinaryUnits: 0,
      releaseAttempts: 0,
      releaseUnits: 0,
    }));
    const attempts: iScheduleAttempt[] = [];
    let examinations = 0;

    function report(
      kind: iScheduleReport['kind'],
      reason: iScheduleReport['reason'],
    ): iScheduleReport {
      return Object.freeze({
        kind,
        reason,
        nextTick: tick as number,
        examinations,
        budgets: Object.freeze(budgets.map((b) => Object.freeze({ ...b }))),
        attempts: Object.freeze([...attempts]),
      });
    }

    try {
      const clock = observeClock(input);
      lastScheduledTick = tick;
      const blocked = new Set<number>();
      let cursor = seats.length === 2 && tick % 2 === 0 ? 1 : 0;
      while (blocked.size < seats.length && examinations < maxExaminations) {
        const index = cursor;
        cursor = (cursor + 1) % seats.length;
        if (blocked.has(index)) continue;
        const seat = seats[index];
        const budget = budgets[index];
        if (!seat || !budget) return invalid();
        const entry = seat.queued[0];
        if (!entry || !activeCutoff.orders.has(entry.order)) {
          blocked.add(index);
          continue;
        }
        examinations++;
        const release = entry.intent.kind === 'release';
        const units = unitsOf(entry);
        const totalAttempts = budgets.reduce(
          (n, b) => n + (release ? b.releaseAttempts : b.ordinaryAttempts),
          0,
        );
        const totalUnits = budgets.reduce(
          (n, b) => n + (release ? b.releaseUnits : b.ordinaryUnits),
          0,
        );
        const fits = release
          ? budget.releaseAttempts < 2 &&
            budget.releaseUnits + units <= 2 &&
            totalAttempts < 4 &&
            totalUnits + units <= 4
          : budget.ordinaryAttempts < 4 &&
            budget.ordinaryUnits + units <= 8 &&
            totalAttempts < 8 &&
            totalUnits + units <= 16;
        if (!fits) {
          blocked.add(index);
          continue;
        }
        if (release) {
          budget.releaseAttempts++;
          budget.releaseUnits += units;
        } else {
          budget.ordinaryAttempts++;
          budget.ordinaryUnits += units;
        }
        const receipt = receiptOf(entry.intent);
        if (receipt.now > clock.now) return invalid();
        const expired =
          !release && clock.now - receipt.now >= (entry.intent.kind === 'held' ? 100 : 250);
        // Reserve uncertainty before any external port. A malformed return or
        // throw cannot be retried, even if the owner accepted before failing.
        uncertain = entry;
        let disposition: tScheduleDisposition;
        try {
          const result = expired ? port.retire(entry, 'expired') : port.dispatch(entry, clock);
          disposition = readDisposition(result) ?? 'unknown';
          // Lease-only renewal (including a proven no-submit release fence)
          // cannot establish a discrete command's admission outcome.
          if (
            (expired && disposition !== 'denied') ||
            (entry.intent.kind === 'discrete' && disposition === 'renewed')
          )
            disposition = 'unknown';
        } catch {
          disposition = 'unknown';
        }
        attempts.push(
          Object.freeze({
            order: entry.order,
            participantId: entry.participantId,
            kind: entry.intent.kind,
            units,
            disposition,
            expired,
          }),
        );
        if (disposition === 'unknown') {
          stop('unknownAdmission');
          return report('held', 'unknownAdmission');
        }
        uncertain = null;
        if (disposition === 'deferred') {
          // Explicitly known unsubmitted: no repeat scan this tick.
          blocked.add(index);
          continue;
        }
        if (seat.queued[0] !== entry) return invalid();
        seat.queued.shift();
        activeCutoff.orders.delete(entry.order);
        if (required(entry) && disposition === 'denied') {
          stop('requiredRelease');
          return report('held', 'requiredRelease');
        }
      }
      // A mandatory release behind a blocked/late head cannot leapfrog it.
      // A successfully admitted release still needs the runner's final proof.
      if (seats.some((s) => s.queued.some(required))) {
        stop('requiredRelease');
        return report('held', 'requiredRelease');
      }
      return report('completed', 'none');
    } catch {
      status = 'faulted';
      return report('faulted', 'integrity');
    } finally {
      busy = false;
    }
  }

  function endPump(id: unknown): tSchedulerResult {
    if (busy) return rejected('busy');
    if (status === 'disposed') return rejected('disposed');
    if (!positive(id) || cutoff?.id !== id) return rejected('stale');
    cutoff = null;
    return ok('ended');
  }

  function fenceHeld(input: unknown, leaseRef: unknown): tSchedulerResult {
    return operate(() => {
      const scope = readScope(input);
      if (!scope || !ref(leaseRef)) return rejected('invalidInput');
      const seat = seats.find((s) => s.participantId === scope.participantId);
      if (!seat) return rejected('invalidInput');
      let changed = false;
      for (const entry of [...seat.queued]) {
        if (
          entry.intent.kind !== 'held' ||
          !sameScope(entry.intent.sample.scope, scope) ||
          entry.intent.sample.leaseRef !== leaseRef
        )
          continue;
        // Only known unsubmitted held levels. Never remove a discrete causal
        // predecessor, required release, or uncertain owner call.
        uncertain = entry;
        let disposition: tScheduleDisposition | undefined;
        try {
          disposition = readDisposition(port.retire(entry, 'fenced'));
        } catch {
          disposition = undefined;
        }
        if (disposition !== 'denied') {
          stop('unknownAdmission');
          return held('unknownAdmission');
        }
        uncertain = null;
        const index = seat.queued.indexOf(entry);
        if (index < 0) return invalid();
        seat.queued.splice(index, 1);
        cutoff?.orders.delete(entry.order);
        changed = true;
      }
      return ok(changed ? 'retired' : 'unchanged');
    });
  }

  function snapshot(): iSchedulerSnapshot {
    return Object.freeze({
      status,
      cutoff: cutoff?.id ?? null,
      cutoffOrders: Object.freeze(cutoff ? [...cutoff.orders] : []),
      lastScheduledTick,
      lastClock,
      uncertain,
      seats: Object.freeze(
        seats.map((seat) =>
          Object.freeze({
            participantId: seat.participantId,
            queued: Object.freeze([...seat.queued]),
          }),
        ),
      ),
    });
  }

  function dispose(): tSchedulerResult {
    if (busy) return rejected('busy');
    if (status === 'disposed') return ok('unchanged');
    status = 'disposed';
    cutoff = null;
    // Keep bounded diagnostic custody; no silent terminal result or owner clear.
    return ok('ended');
  }

  return Object.freeze({
    stage,
    beginPump,
    scheduleCommandBatch,
    endPump,
    fenceHeld,
    snapshot,
    dispose,
  });
}
