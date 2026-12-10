// DC09.7A — bounded private lease experiment. No scheduler, live authority,
// Game import, or automatic stepping. Unsubmitted work belongs to the scheduler.
import type {
  iInputLeaseController,
  iLeaseBoundary,
  iLeaseClock,
  iLeaseCommittedMarker,
  iLeaseOwnerObservation,
  iLeasePending,
  iLeasePorts,
  iLeaseScope,
  iLeaseSemanticBinding,
  iLeaseSlotSnapshot,
  iLeaseSnapshot,
  tLeaseFenceReason,
  tLeaseReason,
  tLeaseResult,
  tLeaseSubmission,
} from './inputLease.types';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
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
const bindingKeys = [
  'participantId',
  'targetId',
  'interfaceKey',
  'interfaceRevision',
  'bindingRevision',
] as const;

function record(value: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const proto: unknown = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return undefined;
  if (Reflect.ownKeys(value).length !== keys.length) return undefined;
  const copy: Record<string, unknown> = {};
  for (const key of keys) {
    const d = Object.getOwnPropertyDescriptor(value, key);
    if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
    copy[key] = d.value as unknown;
  }
  return copy;
}

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function tick(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && !Object.is(value, -0)
  );
}

function time(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= Number.MAX_SAFE_INTEGER &&
    !Object.is(value, -0)
  );
}

function ref(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{21}[AQgw]$/.test(value);
}

function token(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,96}$/.test(value);
}

function rank(value: string): bigint {
  let n = 0n;
  for (const char of value) n = (n << 6n) + BigInt(alphabet.indexOf(char));
  return n >> 4n;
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

function binding(scope: iLeaseScope): iLeaseSemanticBinding {
  return Object.freeze({
    participantId: scope.participantId,
    targetId: scope.targetId,
    interfaceKey: scope.interfaceKey,
    interfaceRevision: scope.interfaceRevision,
    bindingRevision: scope.bindingRevision,
  });
}

function sameBinding(input: unknown, expected: iLeaseSemanticBinding): boolean {
  const d = record(input, bindingKeys);
  return !!d && bindingKeys.every((key) => d[key] === expected[key]);
}

function readClock(input: unknown): iLeaseClock | undefined {
  const d = record(input, ['generation', 'now']);
  if (!d || !positive(d.generation) || !time(d.now)) return undefined;
  return Object.freeze({ generation: d.generation, now: d.now });
}

function readBoundary(input: unknown): iLeaseBoundary | undefined {
  const d = record(input, ['incarnation', 'timeline', 'completedTick', 'continuationRevision']);
  if (
    !d ||
    !ref(d.incarnation) ||
    !positive(d.timeline) ||
    !tick(d.completedTick) ||
    !tick(d.continuationRevision)
  )
    return undefined;
  return Object.freeze({
    incarnation: d.incarnation,
    timeline: d.timeline,
    completedTick: d.completedTick,
    continuationRevision: d.continuationRevision,
  });
}

function rejected(reason: tLeaseReason): tLeaseResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function ok(
  effect: 'accepted' | 'renewed' | 'observed' | 'fenced' | 'opportunity' | 'unchanged',
): tLeaseResult {
  return Object.freeze({ kind: 'ok', effect });
}

function held(reason: 'safety' | 'unknownAdmission'): tLeaseResult {
  return Object.freeze({ kind: 'held', reason });
}

function invalid(): never {
  throw new Error('Invalid qualification lease capability or configuration');
}

function literalBoolean(value: unknown): boolean {
  if (typeof value !== 'boolean') return invalid();
  return value;
}

type tSlot = {
  -readonly [K in keyof Omit<iLeaseSlotSnapshot, 'pending'>]: iLeaseSlotSnapshot[K];
} & { pending: iLeasePending[] };

function readConfig(input: unknown): { clockGeneration: number; scopes: readonly iLeaseScope[] } {
  const d = record(input, ['clockGeneration', 'scopes']);
  if (
    !d ||
    !positive(d.clockGeneration) ||
    !Array.isArray(d.scopes) ||
    Object.getPrototypeOf(d.scopes) !== Array.prototype
  )
    return invalid();
  const length: unknown = Object.getOwnPropertyDescriptor(d.scopes, 'length')?.value;
  if (!positive(length) || length > 8 || Reflect.ownKeys(d.scopes).length !== length + 1)
    return invalid();
  const scopes: iLeaseScope[] = [];
  for (let i = 0; i < length; i++) {
    const item = Object.getOwnPropertyDescriptor(d.scopes, String(i));
    if (!item || !item.enumerable || !Object.hasOwn(item, 'value')) return invalid();
    const scope = readScope(item.value);
    if (
      !scope ||
      scopes.some((s) => s.participantId === scope.participantId && s.streamRef === scope.streamRef)
    )
      return invalid();
    scopes.push(scope);
  }
  const actors = new Set(scopes.map((s) => s.participantId));
  if (
    actors.size > 2 ||
    scopes.some(
      (s) =>
        s.runId !== scopes[0]?.runId ||
        scopes.filter((other) => other.participantId === s.participantId).length > 4,
    )
  )
    return invalid();
  return { clockGeneration: d.clockGeneration, scopes: Object.freeze(scopes) };
}

export function createInputLeaseController(
  config: unknown,
  ports: iLeasePorts,
): iInputLeaseController {
  const cfg = readConfig(config);
  for (const key of [
    'readClock',
    'readOwner',
    'issueRef',
    'isNeutral',
    'equivalent',
    'submit',
    'readCommit',
  ] as const)
    if (typeof ports[key] !== 'function') invalid();
  const port = Object.freeze({ ...ports });
  const slots: tSlot[] = cfg.scopes.map((scope) => ({
    scope,
    phase: 'none',
    leaseRef: null,
    fenceReason: null,
    deadline: null,
    lastReceipt: null,
    receivedRevision: 0,
    admittedRevision: 0,
    committed: null,
    possibleActive: false,
    pending: [],
  }));
  const opportunities = new Map<number, number>();
  let status: iLeaseSnapshot['status'] = 'ready';
  let lastClock: number | null = null;
  let lastIssued: bigint | null = null;
  let busy = false;

  function fenceSlot(slot: tSlot, reason: tLeaseFenceReason): void {
    if (slot.phase === 'none' || slot.phase === 'fenced') return;
    slot.phase = 'fenced';
    slot.fenceReason = reason;
    slot.deadline = null;
    // Keep active risk and every accepted/uncertain correlation.
  }

  function fault(): tLeaseResult {
    status = 'faulted';
    for (const slot of slots) fenceSlot(slot, 'integrity');
    return rejected('faulted');
  }

  function operate(fn: () => tLeaseResult): tLeaseResult {
    if (busy) return rejected('busy');
    if (status !== 'ready') return rejected(status);
    busy = true;
    try {
      return fn();
    } catch {
      return fault();
    } finally {
      busy = false;
    }
  }

  function now(): number {
    const reading = readClock(port.readClock());
    if (
      !reading ||
      reading.generation !== cfg.clockGeneration ||
      (lastClock !== null && reading.now < lastClock)
    )
      return invalid();
    lastClock = reading.now;
    for (const slot of slots) {
      if (slot.deadline !== null && reading.now >= slot.deadline) fenceSlot(slot, 'expired');
    }
    return reading.now;
  }

  function find(scope: iLeaseScope): tSlot | undefined {
    return slots.find((s) => sameScope(s.scope, scope));
  }

  function owner(slot: tSlot): iLeaseOwnerObservation | undefined {
    const raw = port.readOwner(slot.scope);
    if (raw === undefined) return undefined;
    const d = record(raw, [
      'scope',
      'boundary',
      'active',
      'releaseEligible',
      'level',
      'neutral',
      'noDependentWork',
    ]);
    if (!d) return invalid();
    const scope = readScope(d.scope);
    const boundary = readBoundary(d.boundary);
    if (!scope || !boundary || !token(d.level)) return invalid();
    if (!sameScope(scope, slot.scope)) return undefined;
    const neutral = literalBoolean(d.neutral);
    if (neutral !== literalBoolean(port.isNeutral(binding(scope), d.level))) return invalid();
    return Object.freeze({
      scope,
      boundary,
      level: d.level,
      neutral,
      active: literalBoolean(d.active),
      releaseEligible: literalBoolean(d.releaseEligible),
      noDependentWork: literalBoolean(d.noDependentWork),
    });
  }

  function riskElsewhere(slot: tSlot): boolean {
    return slots.some(
      (s) =>
        s !== slot &&
        s.scope.participantId === slot.scope.participantId &&
        (s.possibleActive || s.pending.length > 0),
    );
  }

  function grant(input: unknown): tLeaseResult {
    return operate(() => {
      const scope = readScope(input);
      if (!scope) return rejected('invalidInput');
      const slot = find(scope);
      if (!slot) return rejected('unknownScope');
      now();
      if (slot.phase !== 'none' && slot.phase !== 'fenced') return rejected('notEligible');
      const proof = owner(slot);
      if (!proof?.active || !proof.neutral || !proof.noDependentWork || slot.pending.length)
        return held('safety');
      const issued = port.issueRef(slot.scope);
      if (!ref(issued)) return invalid();
      const next = rank(issued);
      if (lastIssued !== null && next <= lastIssued) return invalid();
      lastIssued = next;
      slot.phase = 'offeredNeutral';
      slot.leaseRef = issued;
      slot.fenceReason = null;
      slot.deadline = null;
      slot.lastReceipt = null;
      slot.receivedRevision = 0;
      slot.admittedRevision = 0;
      slot.committed = null;
      slot.possibleActive = false;
      return Object.freeze({ kind: 'ok', effect: 'granted', leaseRef: issued });
    });
  }

  function submit(
    slot: tSlot,
    revision: number,
    command: tLeaseSubmission,
    proof: iLeaseOwnerObservation,
  ): tLeaseResult {
    const all = slots.filter((s) => s.scope.participantId === slot.scope.participantId);
    // Fixed conservative correlation capacity, independent of actual Game limits.
    if (all.reduce((count, s) => count + s.pending.length, 0) >= 8) return rejected('capacity');
    if (!slot.leaseRef || proof.boundary.completedTick === Number.MAX_SAFE_INTEGER)
      return rejected('exhausted');
    const pending: iLeasePending = Object.freeze({
      leaseRef: slot.leaseRef,
      revision,
      command,
      incarnation: proof.boundary.incarnation,
      timeline: proof.boundary.timeline,
      earliestEligibleTick: proof.boundary.completedTick + 1,
      correlationId: null,
    });
    const index = slot.pending.length;
    const priorRisk = slot.possibleActive;
    slot.pending.push(pending);
    slot.possibleActive = true;
    try {
      const raw = port.submit(command);
      const denial = record(raw, ['kind']);
      if (denial?.kind === 'rejected') {
        slot.pending.pop();
        slot.possibleActive = priorRisk;
        return rejected('rejectedAdmission');
      }
      const accepted = record(raw, ['kind', 'correlationId', 'earliestEligibleTick']);
      if (
        !accepted ||
        accepted.kind !== 'accepted' ||
        !positive(accepted.correlationId) ||
        accepted.earliestEligibleTick !== pending.earliestEligibleTick ||
        all.some((s) => s.pending.some((item) => item.correlationId === accepted.correlationId))
      )
        return invalid();
      slot.pending[index] = Object.freeze({ ...pending, correlationId: accepted.correlationId });
      slot.admittedRevision = revision;
      return ok('accepted');
    } catch {
      // Retain the reserved unresolved call, including an invalid return.
      fault();
      return held('unknownAdmission');
    }
  }

  function dispatch(input: unknown): tLeaseResult {
    return operate(() => {
      const d = record(input, ['scope', 'leaseRef', 'revision', 'receipt', 'level']);
      const scope = d && readScope(d.scope);
      const receipt = d && readClock(d.receipt);
      if (!d || !scope || !receipt || !ref(d.leaseRef) || !positive(d.revision) || !token(d.level))
        return rejected('invalidInput');
      const slot = find(scope);
      if (!slot) return rejected('unknownScope');
      const current = now();
      if (slot.leaseRef !== d.leaseRef || slot.phase === 'none') return rejected('stale');
      if (slot.phase === 'fenced')
        return rejected(slot.fenceReason === 'expired' ? 'expired' : 'stale');
      if (receipt.generation !== cfg.clockGeneration || receipt.now > current)
        return rejected('invalidInput');
      if (d.revision <= slot.receivedRevision || (slot.receivedRevision === 0 && d.revision !== 1))
        return rejected('stale');
      slot.receivedRevision = d.revision;
      if (
        current - receipt.now >= 100 ||
        (slot.lastReceipt !== null && receipt.now < slot.lastReceipt)
      ) {
        if (d.revision === Number.MAX_SAFE_INTEGER) fenceSlot(slot, 'exhausted');
        return rejected('stale');
      }
      const deadline = receipt.now + 250;
      if (!time(deadline) || deadline <= receipt.now) return fault();
      const proof = owner(slot);
      if (!proof?.active) {
        fenceSlot(slot, 'revoked');
        return rejected('notEligible');
      }
      const semantic = binding(scope);
      const neutral = literalBoolean(port.isNeutral(semantic, d.level));
      if (!neutral && riskElsewhere(slot)) {
        if (d.revision === Number.MAX_SAFE_INTEGER) fenceSlot(slot, 'exhausted');
        return rejected('capacity');
      }
      const equivalent = literalBoolean(port.equivalent(semantic, proof.level, d.level));
      if (equivalent && neutral !== proof.neutral) return fault();
      let result: tLeaseResult;
      if (equivalent && proof.noDependentWork && slot.pending.length === 0) {
        result = ok('renewed');
        slot.possibleActive = !neutral;
      } else {
        result = submit(
          slot,
          d.revision,
          Object.freeze({ kind: 'set', binding: semantic, level: d.level }),
          proof,
        );
      }
      if (result.kind === 'ok') {
        slot.lastReceipt = receipt.now;
        if (slot.possibleActive) {
          slot.phase = 'possibleActive';
          slot.deadline = deadline;
        } else {
          slot.phase = 'offeredNeutral';
          slot.deadline = null;
        }
      }
      if (d.revision === Number.MAX_SAFE_INTEGER) fenceSlot(slot, 'exhausted');
      return result;
    });
  }

  function release(input: unknown): tLeaseResult {
    return operate(() => {
      const d = record(input, ['scope', 'leaseRef', 'revision']);
      const scope = d && readScope(d.scope);
      if (!d || !scope || !ref(d.leaseRef) || !positive(d.revision))
        return rejected('invalidInput');
      const slot = find(scope);
      if (!slot) return rejected('unknownScope');
      now();
      if (slot.leaseRef !== d.leaseRef || slot.phase === 'none') return rejected('stale');
      if (slot.phase === 'fenced') return rejected('stale');
      if (d.revision <= slot.receivedRevision || (slot.receivedRevision === 0 && d.revision !== 1))
        return rejected('stale');
      const proof = owner(slot);
      if (!proof || (!proof.active && !proof.releaseEligible)) return rejected('notEligible');
      slot.receivedRevision = d.revision;
      fenceSlot(slot, 'release');
      if (proof.neutral && proof.noDependentWork && slot.pending.length === 0) {
        slot.possibleActive = false;
        return ok('fenced');
      }
      const result = submit(
        slot,
        d.revision,
        Object.freeze({ kind: 'release', binding: binding(scope) }),
        proof,
      );
      if (result.kind === 'rejected') return held('safety');
      return result;
    });
  }

  function fence(input: unknown, reason: 'revoked' | 'interrupted'): tLeaseResult {
    return operate(() => {
      const scope = readScope(input);
      if (!scope || (reason !== 'revoked' && reason !== 'interrupted'))
        return rejected('invalidInput');
      const slot = find(scope);
      if (!slot) return rejected('unknownScope');
      fenceSlot(slot, reason);
      return ok('fenced');
    });
  }

  function observeCommitted(input: unknown, correlationId: unknown): tLeaseResult {
    return operate(() => {
      const scope = readScope(input);
      if (!scope || !positive(correlationId)) return rejected('invalidInput');
      const slot = find(scope);
      if (!slot) return rejected('unknownScope');
      now();
      const pending = slot.pending[0];
      if (!pending || pending.correlationId !== correlationId) return rejected('stale');
      const d = record(port.readCommit(binding(scope), correlationId), [
        'binding',
        'boundary',
        'correlationId',
        'outcome',
      ]);
      if (
        !d ||
        d.correlationId !== correlationId ||
        !sameBinding(d.binding, binding(scope)) ||
        (d.outcome !== 'applied' && d.outcome !== 'executionRejected')
      )
        return held('safety');
      const boundary = readBoundary(d.boundary);
      if (
        !boundary ||
        boundary.incarnation !== pending.incarnation ||
        boundary.timeline !== pending.timeline ||
        boundary.completedTick !== pending.earliestEligibleTick
      )
        return held('safety');
      const proof = owner(slot);
      if (
        !proof ||
        proof.boundary.incarnation !== boundary.incarnation ||
        proof.boundary.timeline !== boundary.timeline ||
        proof.boundary.completedTick !== boundary.completedTick ||
        proof.boundary.continuationRevision !== boundary.continuationRevision
      )
        return held('safety');
      const marker: iLeaseCommittedMarker = Object.freeze({
        revision: pending.revision,
        correlationId,
        boundary,
        outcome: d.outcome,
      });
      slot.committed = marker;
      slot.pending.shift();
      slot.possibleActive = !proof.neutral || slot.pending.length > 0 || !proof.noDependentWork;
      if (!slot.possibleActive && slot.phase !== 'fenced') {
        slot.phase = 'offeredNeutral';
        slot.deadline = null;
      }
      return ok('observed');
    });
  }

  function checkExpiry(): tLeaseResult {
    return operate(() => {
      now();
      return slots.some((s) => s.phase === 'fenced' && s.possibleActive)
        ? held('safety')
        : ok('unchanged');
    });
  }

  function takeOpportunity(participantId: unknown): tLeaseResult {
    return operate(() => {
      if (!positive(participantId) || !slots.some((s) => s.scope.participantId === participantId))
        return rejected('unknownScope');
      const current = now();
      const previous = opportunities.get(participantId);
      if (previous !== undefined && current - previous < 1000 / 30) return rejected('capacity');
      opportunities.set(participantId, current);
      return ok('opportunity');
    });
  }

  function snapshot(): iLeaseSnapshot {
    return Object.freeze({
      status,
      lastClock,
      slots: Object.freeze(
        slots.map((slot) =>
          Object.freeze({
            ...slot,
            pending: Object.freeze([...slot.pending]),
          }),
        ),
      ),
    });
  }

  function dispose(): tLeaseResult {
    if (busy) return rejected('busy');
    if (status === 'disposed') return ok('unchanged');
    for (const slot of slots) fenceSlot(slot, 'interrupted');
    status = 'disposed';
    opportunities.clear();
    // Bounded diagnostic facts survive; no further owner calls.
    return ok('fenced');
  }

  return Object.freeze({
    grant,
    dispatch,
    release,
    fence,
    observeCommitted,
    checkExpiry,
    takeOpportunity,
    snapshot,
    dispose,
  });
}
