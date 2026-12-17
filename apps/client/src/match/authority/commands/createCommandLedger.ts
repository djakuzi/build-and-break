// DC09.7C — bounded local authority and observer custody, no wire activation,
// replay, Game import, timers, or actual step owner.
import type {
  iCommandLedger,
  iCommandRef,
  iLedgerAddress,
  iLedgerBoundary,
  iLedgerClock,
  iLedgerMapping,
  iLedgerObservation,
  iLedgerPorts,
  iLedgerRecord,
  iLedgerRoute,
  iLedgerScope,
  iLedgerSemantic,
  iLedgerSnapshot,
  tLedgerFact,
  tLedgerReason,
  tLedgerResult,
  tLedgerStatus,
} from './commandLedger.types';

const MAX = Number.MAX_SAFE_INTEGER;
const pendingLimit = 32;
const terminalLimit = 128;
const payloadLimit = 65536;
const detailLimit = 2048;
const scopeKeys = ['runId', 'participantId', 'streamRef'] as const;
const addressKeys = ['scope', 'routeGeneration', 'ref'] as const;

function invalid(): never {
  throw new Error('Invalid qualification ledger capability or configuration');
}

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
    value <= MAX &&
    !Object.is(value, -0)
  );
}

function ref(value: unknown): value is string {
  return (
    typeof value === 'string' && value.length === 22 && /^[A-Za-z0-9_-]{21}[AQgw]$/.test(value)
  );
}

function token(value: unknown, limit: number): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= limit &&
    /^[A-Za-z0-9_.:-]+$/.test(value)
  );
}

function bool(value: unknown): boolean {
  if (typeof value !== 'boolean') return invalid();
  return value;
}

function readScope(input: unknown): iLedgerScope | undefined {
  const d = record(input, scopeKeys);
  if (!d || !ref(d.runId) || !positive(d.participantId) || !ref(d.streamRef)) return undefined;
  return Object.freeze({ runId: d.runId, participantId: d.participantId, streamRef: d.streamRef });
}

function sameScope(a: iLedgerScope, b: iLedgerScope): boolean {
  return scopeKeys.every((key) => a[key] === b[key]);
}

function readRef(input: unknown): iCommandRef | undefined {
  const d = record(input, ['operationOrdinal', 'requestId']);
  if (!d || !positive(d.operationOrdinal) || !ref(d.requestId)) return undefined;
  return Object.freeze({ operationOrdinal: d.operationOrdinal, requestId: d.requestId });
}

function sameRef(a: iCommandRef, b: iCommandRef): boolean {
  return a.operationOrdinal === b.operationOrdinal && a.requestId === b.requestId;
}

function readAddress(d: Record<string, unknown>): iLedgerAddress | undefined {
  const scope = readScope(d.scope);
  const commandRef = readRef(d.ref);
  if (!scope || !commandRef || !positive(d.routeGeneration)) return undefined;
  return Object.freeze({ scope, routeGeneration: d.routeGeneration, ref: commandRef });
}

function readClock(input: unknown): iLedgerClock | undefined {
  const d = record(input, ['generation', 'now']);
  if (!d || !positive(d.generation) || !time(d.now)) return undefined;
  return Object.freeze({ generation: d.generation, now: d.now });
}

function readSemantic(input: unknown): iLedgerSemantic | undefined {
  const d = record(input, ['kind', 'payload']);
  if (!d || !token(d.kind, 96) || !token(d.payload, payloadLimit)) return undefined;
  return Object.freeze({ kind: d.kind, payload: d.payload });
}

function readBoundary(input: unknown): iLedgerBoundary | undefined {
  const d = record(input, ['incarnation', 'timeline', 'completedTick', 'publicationEpoch']);
  if (
    !d ||
    !ref(d.incarnation) ||
    !positive(d.timeline) ||
    !tick(d.completedTick) ||
    !positive(d.publicationEpoch)
  )
    return undefined;
  return Object.freeze({
    incarnation: d.incarnation,
    timeline: d.timeline,
    completedTick: d.completedTick,
    publicationEpoch: d.publicationEpoch,
  });
}

function readStatus(input: unknown): tLedgerStatus | undefined {
  for (const kind of [
    'externalQueued',
    'gameRejected',
    'authorityOutcomeUnknown',
    'retiredOutcomeUnavailable',
    'notRecordedAtObservation',
  ] as const) {
    if (record(input, ['kind'])?.kind === kind) return Object.freeze({ kind });
  }
  const rejected = record(input, ['kind', 'reason']);
  if (
    rejected?.kind === 'externalRejected' &&
    (rejected.reason === 'expired' ||
      rejected.reason === 'capacity' ||
      rejected.reason === 'notEligible')
  )
    return Object.freeze({ kind: 'externalRejected', reason: rejected.reason });
  const accepted = record(input, ['kind', 'earliestEligibleTick']);
  if (accepted?.kind === 'gameAccepted' && positive(accepted.earliestEligibleTick))
    return Object.freeze({
      kind: 'gameAccepted',
      earliestEligibleTick: accepted.earliestEligibleTick,
    });
  const committed = record(input, ['kind', 'publicationEpoch', 'completedTick', 'outcome']);
  if (
    committed?.kind === 'committedOutcome' &&
    positive(committed.publicationEpoch) &&
    positive(committed.completedTick) &&
    (committed.outcome === 'applied' || committed.outcome === 'executionRejected')
  )
    return Object.freeze({
      kind: 'committedOutcome',
      publicationEpoch: committed.publicationEpoch,
      completedTick: committed.completedTick,
      outcome: committed.outcome,
    });
  return undefined;
}

function isFact(fact: tLedgerStatus): fact is tLedgerFact {
  return (
    fact.kind !== 'authorityOutcomeUnknown' &&
    fact.kind !== 'retiredOutcomeUnavailable' &&
    fact.kind !== 'notRecordedAtObservation'
  );
}

function terminalFact(fact: tLedgerFact): boolean {
  return (
    fact.kind === 'externalRejected' ||
    fact.kind === 'gameRejected' ||
    fact.kind === 'committedOutcome'
  );
}

function sameFact(a: tLedgerFact, b: tLedgerFact): boolean {
  // readStatus and internal constructors give canonical closed ASCII shapes.
  return JSON.stringify(a) === JSON.stringify(b);
}

function evidence(fact: tLedgerStatus): tLedgerResult {
  return Object.freeze({ kind: 'ok', effect: 'evidence', fact });
}

function ok(
  effect: 'unchanged' | 'observed' | 'terminalReaction' | 'statusAttempt' | 'started',
): tLedgerResult {
  return Object.freeze({ kind: 'ok', effect });
}

function rejected(reason: tLedgerReason): tLedgerResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function held(reason: 'unknownAdmission' | 'receiptCapacity' | 'missingCommit'): tLedgerResult {
  return Object.freeze({ kind: 'held', reason });
}

const queued: tLedgerFact = Object.freeze({ kind: 'externalQueued' });
const unknown: tLedgerStatus = Object.freeze({ kind: 'authorityOutcomeUnknown' });
const retired: tLedgerStatus = Object.freeze({ kind: 'retiredOutcomeUnavailable' });
const notRecorded: tLedgerStatus = Object.freeze({ kind: 'notRecordedAtObservation' });
const initialObservation: iLedgerObservation = Object.freeze({
  fact: null,
  unknown: false,
  firstOfferAt: null,
  deadline: null,
  routeGeneration: null,
  attempts: 0,
  lastAttemptAt: null,
  terminalReactions: 0,
});

function newRecord(
  address: iLedgerAddress,
  context: string,
  semantic: iLedgerSemantic,
  receiptAt: number,
): iLedgerRecord {
  return Object.freeze({
    ref: address.ref,
    actionContextRef: context,
    semantic,
    receiptAt,
    originGeneration: address.routeGeneration,
    fact: queued,
    custody: 'staged',
    mapping: null,
    terminalAt: null,
    observation: initialObservation,
  });
}

// Logical ASCII charges, not JS heap, wire encoding or physical resource cost.
// Payload is charged separately for pending records; terminal records retain
// exact original content (no digest shortcut) within their own 2048B limit.
function payloadBytes(entry: iLedgerRecord): number {
  return entry.semantic.payload.length;
}

function detailBytes(entry: iLedgerRecord): number {
  return JSON.stringify(entry).length;
}

function metadataBytes(entry: iLedgerRecord): number {
  return detailBytes(entry) - payloadBytes(entry);
}

// Reserve worst-case bounded receipt/observer metadata before any owner call.
// Every retained shape is ASCII, all counters <= MAX, and decimal clock values
// are bounded numbers. These sentinel numbers reserve 24 characters each via
// an extra margin for fractional clock representation.
const largestFact: tLedgerFact = Object.freeze({
  kind: 'committedOutcome',
  publicationEpoch: MAX,
  completedTick: MAX,
  outcome: 'executionRejected',
});
const largestMapping: iLedgerMapping = Object.freeze({
  incarnation: 'AAAAAAAAAAAAAAAAAAAAAA',
  timeline: MAX,
  correlationId: MAX,
  earliestEligibleTick: MAX,
});
function reserveDetail(entry: iLedgerRecord): number {
  const maximum: iLedgerRecord = {
    ...entry,
    fact: largestFact,
    custody: 'terminal',
    mapping: largestMapping,
    terminalAt: MAX,
    observation: {
      fact: largestFact,
      unknown: false,
      firstOfferAt: MAX,
      deadline: MAX,
      routeGeneration: MAX,
      attempts: 3,
      lastAttemptAt: MAX,
      terminalReactions: 1,
    },
  };
  return detailBytes(maximum) + 64;
}

interface iScopeState {
  readonly scope: iLedgerScope;
  highWater: number;
  // Retain the latest accepted owner correlation independently of terminal detail.
  lastAcceptedMapping: iLedgerMapping | null;
  fenced: boolean;
  unresolvedRef: iCommandRef | null;
  readonly pending: iLedgerRecord[];
  readonly terminal: iLedgerRecord[];
  rateAt: number | null;
  tokens: number;
}

function readConfig(input: unknown): { clockGeneration: number; scopes: readonly iLedgerScope[] } {
  const d = record(input, ['clockGeneration', 'scopes']);
  if (
    !d ||
    !positive(d.clockGeneration) ||
    !Array.isArray(d.scopes) ||
    Object.getPrototypeOf(d.scopes) !== Array.prototype
  )
    return invalid();
  const length: unknown = Object.getOwnPropertyDescriptor(d.scopes, 'length')?.value;
  if (!positive(length) || length > 2 || Reflect.ownKeys(d.scopes).length !== length + 1)
    return invalid();
  const scopes: iLedgerScope[] = [];
  for (let i = 0; i < length; i++) {
    const item = Object.getOwnPropertyDescriptor(d.scopes, String(i));
    if (!item || !item.enumerable || !Object.hasOwn(item, 'value')) return invalid();
    const scope = readScope(item.value);
    if (
      !scope ||
      scopes.some((s) => s.participantId === scope.participantId || s.runId !== scope.runId)
    )
      return invalid();
    scopes.push(scope);
  }
  return { clockGeneration: d.clockGeneration, scopes: Object.freeze(scopes) };
}

function addTime(now: number, delta: number): number {
  const result = now + delta;
  if (!time(result) || result <= now) return invalid();
  return result;
}

export function createCommandLedger(config: unknown, ports: iLedgerPorts): iCommandLedger {
  const cfg = readConfig(config);
  for (const key of [
    'readClock',
    'readRoute',
    'readBoundary',
    'eligible',
    'submit',
    'readCommit',
    'verifyObserved',
  ] as const)
    if (typeof ports[key] !== 'function') invalid();
  const port = Object.freeze({ ...ports });
  const states: iScopeState[] = cfg.scopes.map((scope) => ({
    scope,
    highWater: 0,
    lastAcceptedMapping: null,
    fenced: false,
    unresolvedRef: null,
    pending: [],
    terminal: [],
    rateAt: null,
    tokens: 2,
  }));
  let lifecycle: iLedgerSnapshot['status'] = 'ready';
  let lastClock: number | null = null;
  let busy = false;

  function operate(fn: () => tLedgerResult): tLedgerResult {
    if (busy) return rejected('busy');
    if (lifecycle !== 'ready') return rejected(lifecycle);
    busy = true;
    try {
      return fn();
    } catch {
      lifecycle = 'faulted';
      for (const state of states) state.fenced = true;
      return rejected('faulted');
    } finally {
      busy = false;
    }
  }

  function now(): number {
    const clock = readClock(port.readClock());
    if (
      !clock ||
      clock.generation !== cfg.clockGeneration ||
      (lastClock !== null && clock.now < lastClock)
    )
      return invalid();
    lastClock = clock.now;
    return clock.now;
  }

  function find(scope: iLedgerScope): iScopeState | undefined {
    return states.find((s) => sameScope(s.scope, scope));
  }

  function route(state: iScopeState, generation: number): iLedgerRoute | undefined {
    const raw = port.readRoute(state.scope);
    if (raw === undefined) return undefined;
    const d = record(raw, [
      'scope',
      'generation',
      'actionContextRef',
      'active',
      'continuous',
      'ownerDeadline',
    ]);
    const scope = d && readScope(d.scope);
    if (
      !d ||
      !scope ||
      !positive(d.generation) ||
      !ref(d.actionContextRef) ||
      (d.ownerDeadline !== null && !time(d.ownerDeadline))
    )
      return invalid();
    const active = bool(d.active);
    const continuous = bool(d.continuous);
    if (!sameScope(state.scope, scope) || d.generation !== generation || !active || !continuous)
      return undefined;
    return Object.freeze({
      scope,
      generation: d.generation,
      actionContextRef: d.actionContextRef,
      active,
      continuous,
      ownerDeadline: d.ownerDeadline,
    });
  }

  function locate(state: iScopeState, ordinal: number, at: number): iLedgerRecord | undefined {
    return (
      state.pending.find((e) => e.ref.operationOrdinal === ordinal) ??
      state.terminal.find(
        (e) =>
          e.ref.operationOrdinal === ordinal && e.terminalAt !== null && at - e.terminalAt < 120000,
      )
    );
  }

  function replace(state: iScopeState, old: iLedgerRecord, next: iLedgerRecord): void {
    const list = old.custody === 'terminal' ? state.terminal : state.pending;
    const index = list.indexOf(old);
    if (index < 0) return invalid();
    if (
      next.custody === 'terminal'
        ? detailBytes(next) > detailLimit
        : metadataBytes(next) > detailLimit
    )
      return invalid();
    list[index] = Object.freeze(next);
  }

  function conflict(state: iScopeState): tLedgerResult {
    state.fenced = true;
    return rejected('conflict');
  }

  function reserveFailure(state: iScopeState, commandRef: iCommandRef): tLedgerResult {
    state.fenced = true;
    state.unresolvedRef = commandRef;
    return held('receiptCapacity');
  }

  function terminalize(
    state: iScopeState,
    entry: iLedgerRecord,
    fact: tLedgerFact,
    at: number,
  ): tLedgerResult {
    if (!terminalFact(fact)) return invalid();
    const next: iLedgerRecord = Object.freeze({
      ...entry,
      fact,
      custody: 'terminal',
      terminalAt: at,
    });
    if (reserveDetail(next) > detailLimit || detailBytes(next) > detailLimit)
      return reserveFailure(state, entry.ref);
    const index = state.pending.indexOf(entry);
    if (index >= 0) state.pending.splice(index, 1);
    // Capacity and age retirement affect terminal detail only. Insertion order
    // provides the exact oldest-first tie breaker for equal clock readings.
    while (state.terminal.length >= terminalLimit) state.terminal.shift();
    state.terminal.push(next);
    return evidence(fact);
  }

  function known(entry: iLedgerRecord): tLedgerStatus {
    return entry.custody === 'unknown' ? unknown : entry.fact;
  }

  function lookup(state: iScopeState, commandRef: iCommandRef, at: number): tLedgerResult {
    const entry = locate(state, commandRef.operationOrdinal, at);
    if (!entry)
      return evidence(commandRef.operationOrdinal <= state.highWater ? retired : notRecorded);
    if (!sameRef(entry.ref, commandRef)) return conflict(state);
    return evidence(known(entry));
  }

  function reserve(input: unknown): tLedgerResult {
    return operate(() => {
      const d = record(input, [...addressKeys, 'actionContextRef', 'semantic', 'receipt']);
      const address = d && readAddress(d);
      const semantic = d && readSemantic(d.semantic);
      const receipt = d && readClock(d.receipt);
      if (!d || !address || !semantic || !receipt || !ref(d.actionContextRef))
        return rejected('invalidInput');
      const state = find(address.scope);
      const currentRoute = state && route(state, address.routeGeneration);
      if (!state || !currentRoute) return rejected('notEligible');
      const at = now();
      if (currentRoute.ownerDeadline !== null && at >= currentRoute.ownerDeadline)
        return rejected('notEligible');
      if (receipt.generation !== cfg.clockGeneration || receipt.now > at)
        return rejected('invalidInput');

      const ordinal = address.ref.operationOrdinal;
      if (ordinal <= state.highWater) {
        const retained = locate(state, ordinal, at);
        if (!retained) return evidence(retired);
        if (
          !sameRef(retained.ref, address.ref) ||
          retained.actionContextRef !== d.actionContextRef ||
          retained.semantic.kind !== semantic.kind ||
          retained.semantic.payload !== semantic.payload
        )
          return conflict(state);
        return evidence(known(retained));
      }
      if (state.fenced) return rejected('notEligible');
      if (ordinal - state.highWater > 32) return conflict(state);
      const entry = newRecord(address, d.actionContextRef, semantic, receipt.now);
      const deadline = addTime(receipt.now, 250);
      const eligible =
        currentRoute.actionContextRef === entry.actionContextRef &&
        bool(port.eligible(state.scope.participantId, semantic));
      state.highWater = ordinal;
      // MAX exhausts new ordinal allocation independently of the integrity
      // fence. A staged final ordinal may dispatch only if no fault occurred.
      if (!eligible || at >= deadline) {
        return terminalize(
          state,
          entry,
          Object.freeze({ kind: 'externalRejected', reason: eligible ? 'expired' : 'notEligible' }),
          at,
        );
      }
      const used = state.pending.reduce((sum, item) => sum + payloadBytes(item), 0);
      if (
        state.pending.length >= pendingLimit ||
        payloadBytes(entry) > payloadLimit - used ||
        reserveDetail(entry) - payloadBytes(entry) > detailLimit
      ) {
        return terminalize(
          state,
          entry,
          Object.freeze({ kind: 'externalRejected', reason: 'capacity' }),
          at,
        );
      }
      state.pending.push(entry);
      return evidence(queued);
    });
  }

  function dispatch(input: unknown): tLedgerResult {
    return operate(() => {
      const d = record(input, addressKeys);
      const address = d && readAddress(d);
      if (!address) return rejected('invalidInput');
      const state = find(address.scope);
      const currentRoute = state && route(state, address.routeGeneration);
      if (!state || !currentRoute) return rejected('notEligible');
      const at = now();
      if (currentRoute.ownerDeadline !== null && at >= currentRoute.ownerDeadline)
        return rejected('notEligible');
      const entry = locate(state, address.ref.operationOrdinal, at);
      if (!entry) return lookup(state, address.ref, at);
      if (!sameRef(entry.ref, address.ref)) return conflict(state);
      if (entry.custody !== 'staged') return evidence(known(entry));
      if (state.fenced) return rejected('notEligible');
      if (at >= addTime(entry.receiptAt, 250))
        return terminalize(
          state,
          entry,
          Object.freeze({ kind: 'externalRejected', reason: 'expired' }),
          at,
        );
      if (
        entry.originGeneration !== currentRoute.generation ||
        entry.actionContextRef !== currentRoute.actionContextRef ||
        !bool(port.eligible(state.scope.participantId, entry.semantic))
      )
        return terminalize(
          state,
          entry,
          Object.freeze({ kind: 'externalRejected', reason: 'notEligible' }),
          at,
        );
      // Scheduler chooses the causal head; the ledger also prevents a later
      // discrete from overtaking earlier unresolved/staged discrete custody.
      if (
        state.pending.some(
          (item) =>
            item.ref.operationOrdinal < entry.ref.operationOrdinal &&
            (item.custody === 'staged' || item.custody === 'unknown'),
        )
      )
        return rejected('notEligible');
      if (reserveDetail(entry) > detailLimit) return reserveFailure(state, entry.ref);
      const boundary = readBoundary(port.readBoundary(state.scope.participantId));
      if (!boundary) return invalid();
      if (boundary.completedTick === MAX) return rejected('exhausted');

      const calling: iLedgerRecord = Object.freeze({ ...entry, custody: 'unknown' });
      replace(state, entry, calling);
      try {
        const raw = port.submit(state.scope.participantId, entry.semantic);
        if (record(raw, ['kind'])?.kind === 'rejected')
          return terminalize(state, calling, Object.freeze({ kind: 'gameRejected' }), at);
        const accepted = record(raw, ['kind', 'correlationId', 'earliestEligibleTick']);
        if (
          !accepted ||
          accepted.kind !== 'accepted' ||
          !positive(accepted.correlationId) ||
          accepted.earliestEligibleTick !== boundary.completedTick + 1 ||
          (state.lastAcceptedMapping?.incarnation === boundary.incarnation &&
            state.lastAcceptedMapping.timeline === boundary.timeline &&
            accepted.correlationId <= state.lastAcceptedMapping.correlationId) ||
          [...state.pending, ...state.terminal].some(
            (item) =>
              item.mapping?.incarnation === boundary.incarnation &&
              item.mapping.timeline === boundary.timeline &&
              item.mapping.correlationId === accepted.correlationId,
          )
        )
          return invalid();
        const mapping: iLedgerMapping = Object.freeze({
          incarnation: boundary.incarnation,
          timeline: boundary.timeline,
          correlationId: accepted.correlationId,
          earliestEligibleTick: boundary.completedTick + 1,
        });
        const fact: tLedgerFact = Object.freeze({
          kind: 'gameAccepted',
          earliestEligibleTick: mapping.earliestEligibleTick,
        });
        replace(state, calling, { ...calling, custody: 'accepted', mapping, fact });
        state.lastAcceptedMapping = mapping;
        return evidence(fact);
      } catch {
        // No retry after an indeterminate call. Preserve the reserved entry.
        state.fenced = true;
        state.unresolvedRef = entry.ref;
        return held('unknownAdmission');
      }
    });
  }

  function captureCommitted(input: unknown, reference: unknown): tLedgerResult {
    return operate(() => {
      const scope = readScope(input);
      const commandRef = readRef(reference);
      if (!scope || !commandRef) return rejected('invalidInput');
      const state = find(scope);
      if (!state) return rejected('notEligible');
      const at = now();
      const entry = locate(state, commandRef.operationOrdinal, at);
      if (!entry) return rejected('stale');
      if (!sameRef(entry.ref, commandRef)) return conflict(state);
      if (entry.custody === 'terminal') return evidence(entry.fact);
      if (entry.custody !== 'accepted' || !entry.mapping) return held('missingCommit');
      const mapping = entry.mapping;
      const raw = port.readCommit(state.scope.participantId, mapping);
      if (raw === undefined) return held('missingCommit');
      const d = record(raw, [
        'participantId',
        'incarnation',
        'timeline',
        'correlationId',
        'semanticKind',
        'publicationEpoch',
        'completedTick',
        'outcome',
      ]);
      if (
        !d ||
        d.participantId !== state.scope.participantId ||
        d.incarnation !== mapping.incarnation ||
        d.timeline !== mapping.timeline ||
        d.correlationId !== mapping.correlationId ||
        d.semanticKind !== entry.semantic.kind ||
        d.completedTick !== mapping.earliestEligibleTick ||
        !positive(d.completedTick) ||
        !positive(d.publicationEpoch) ||
        (d.outcome !== 'applied' && d.outcome !== 'executionRejected')
      )
        return conflict(state);
      const boundary = readBoundary(port.readBoundary(state.scope.participantId));
      if (
        !boundary ||
        boundary.incarnation !== mapping.incarnation ||
        boundary.timeline !== mapping.timeline ||
        boundary.completedTick < d.completedTick ||
        boundary.publicationEpoch < d.publicationEpoch
      )
        return conflict(state);
      const fact: tLedgerFact = Object.freeze({
        kind: 'committedOutcome',
        publicationEpoch: d.publicationEpoch,
        completedTick: d.completedTick,
        outcome: d.outcome,
      });
      return terminalize(state, entry, fact, at);
    });
  }

  function status(input: unknown): tLedgerResult {
    return operate(() => {
      const d = record(input, addressKeys);
      const address = d && readAddress(d);
      if (!address) return rejected('invalidInput');
      const state = find(address.scope);
      const currentRoute = state && route(state, address.routeGeneration);
      if (!state || !currentRoute) return rejected('notEligible');
      const at = now();
      if (currentRoute.ownerDeadline !== null && at >= currentRoute.ownerDeadline)
        return rejected('notEligible');
      return lookup(state, address.ref, at);
    });
  }

  // Observation is a separate knowledge channel. This fixture requires an
  // existing operation; it does not allocate from unsolicited remote facts.
  function observe(
    input: unknown,
    action: (
      state: iScopeState,
      entry: iLedgerRecord,
      currentRoute: iLedgerRoute,
      at: number,
    ) => tLedgerResult,
  ): tLedgerResult {
    return operate(() => {
      const d = record(input, addressKeys);
      const address = d && readAddress(d);
      if (!address) return rejected('invalidInput');
      const state = find(address.scope);
      const currentRoute = state && route(state, address.routeGeneration);
      if (!state || !currentRoute) return rejected('notEligible');
      const at = now();
      if (currentRoute.ownerDeadline !== null && at >= currentRoute.ownerDeadline)
        return rejected('notEligible');
      const entry = locate(state, address.ref.operationOrdinal, at);
      if (!entry) return rejected('stale');
      if (!sameRef(entry.ref, address.ref)) return conflict(state);
      return action(state, entry, currentRoute, at);
    });
  }

  function updateObservation(
    state: iScopeState,
    entry: iLedgerRecord,
    observation: iLedgerObservation,
  ): void {
    replace(state, entry, { ...entry, observation: Object.freeze(observation) });
  }

  function beginObservation(input: unknown, firstOffer: unknown): tLedgerResult {
    return observe(input, (state, entry, currentRoute, at) => {
      const clock = readClock(firstOffer);
      if (!clock || clock.generation !== cfg.clockGeneration || clock.now > at)
        return rejected('invalidInput');
      if (entry.observation.firstOfferAt !== null) return ok('unchanged');
      const deadline = Math.min(addTime(clock.now, 10000), currentRoute.ownerDeadline ?? MAX);
      updateObservation(state, entry, {
        ...entry.observation,
        firstOfferAt: clock.now,
        deadline,
        routeGeneration: currentRoute.generation,
        unknown: at >= deadline,
      });
      return ok('started');
    });
  }

  function takeStatusAttempt(input: unknown): tLedgerResult {
    return observe(input, (state, entry, currentRoute, at) => {
      const observation = entry.observation;
      if (
        observation.deadline === null ||
        observation.routeGeneration !== currentRoute.generation ||
        (observation.fact !== null && terminalFact(observation.fact))
      )
        return rejected('notEligible');
      if (at >= observation.deadline) {
        updateObservation(state, entry, { ...observation, unknown: true });
        return rejected('stale');
      }
      if (observation.attempts >= 3) return rejected('exhausted');
      if (
        observation.lastAttemptAt !== null &&
        at - observation.lastAttemptAt < (observation.attempts === 1 ? 1000 : 2000)
      )
        return rejected('notDue');
      const tokens = Math.min(
        2,
        state.tokens + (state.rateAt === null ? 0 : (at - state.rateAt) * 0.002),
      );
      if (tokens < 1) return rejected('capacity');
      state.rateAt = at;
      state.tokens = tokens - 1;
      updateObservation(state, entry, {
        ...observation,
        attempts: observation.attempts + 1,
        lastAttemptAt: at,
      });
      return ok('statusAttempt');
    });
  }

  function mergeObserved(input: unknown, supplied: unknown): tLedgerResult {
    return observe(input, (state, entry) => {
      const fact = readStatus(supplied);
      if (!fact) return rejected('invalidInput');
      if (!bool(port.verifyObserved(state.scope, entry.ref, fact))) return rejected('notEligible');
      const observation = entry.observation;
      const previous = observation.fact;
      if (!isFact(fact)) {
        if (previous !== null && terminalFact(previous)) return ok('unchanged');
        updateObservation(state, entry, { ...observation, unknown: true });
        return ok('observed');
      }
      if (previous && sameFact(previous, fact)) return ok('unchanged');
      if (previous && terminalFact(previous)) {
        if (fact.kind === 'externalQueued') return ok('unchanged');
        if (
          previous.kind === 'committedOutcome' &&
          fact.kind === 'gameAccepted' &&
          previous.completedTick === fact.earliestEligibleTick
        )
          return ok('unchanged');
        return conflict(state);
      }
      if (previous?.kind === 'gameAccepted') {
        if (fact.kind === 'externalQueued') return ok('unchanged');
        if (
          fact.kind !== 'committedOutcome' ||
          fact.completedTick !== previous.earliestEligibleTick
        )
          return conflict(state);
      }
      // A late terminal can be the first observed fact; it cannot change the
      // authority record or release accepted custody.
      const terminal = terminalFact(fact);
      updateObservation(state, entry, {
        ...observation,
        fact,
        unknown: false,
        terminalReactions: terminal ? 1 : observation.terminalReactions,
      });
      return ok(terminal ? 'terminalReaction' : 'observed');
    });
  }

  function maintenance(): tLedgerResult {
    return operate(() => {
      const at = now();
      for (const state of states) {
        while (
          state.terminal[0]?.terminalAt !== undefined &&
          state.terminal[0].terminalAt !== null &&
          at - state.terminal[0].terminalAt >= 120000
        )
          state.terminal.shift();
        for (const entry of [...state.pending]) {
          if (entry.custody === 'staged' && at >= addTime(entry.receiptAt, 250)) {
            const result = terminalize(
              state,
              entry,
              Object.freeze({ kind: 'externalRejected', reason: 'expired' }),
              at,
            );
            if (result.kind === 'held') return result;
          }
        }
        for (const entry of [...state.pending, ...state.terminal]) {
          const o = entry.observation;
          if (
            !o.unknown &&
            o.deadline !== null &&
            at >= o.deadline &&
            (o.fact === null || !terminalFact(o.fact))
          )
            updateObservation(state, entry, { ...o, unknown: true });
        }
      }
      return ok('unchanged');
    });
  }

  function snapshot(): iLedgerSnapshot {
    return Object.freeze({
      status: lifecycle,
      lastClock,
      scopes: Object.freeze(
        states.map((state) =>
          Object.freeze({
            scope: state.scope,
            highWater: state.highWater,
            fenced: state.fenced || state.highWater === MAX,
            unresolvedRef: state.unresolvedRef,
            pending: Object.freeze([...state.pending]),
            terminal: Object.freeze([...state.terminal]),
            payloadBytes: state.pending.reduce((sum, entry) => sum + payloadBytes(entry), 0),
            metadataBytes: state.pending.reduce((sum, entry) => sum + metadataBytes(entry), 0),
            terminalBytes: state.terminal.reduce((sum, entry) => sum + detailBytes(entry), 0),
          }),
        ),
      ),
    });
  }

  function dispose(): tLedgerResult {
    if (busy) return rejected('busy');
    if (lifecycle === 'disposed') return ok('unchanged');
    lifecycle = 'disposed';
    for (const state of states) {
      state.fenced = true;
      state.rateAt = null;
      state.tokens = 0;
    }
    // Preserve bounded diagnostic custody; no further owner calls.
    return ok('unchanged');
  }

  return Object.freeze({
    reserve,
    dispatch,
    captureCommitted,
    status,
    beginObservation,
    takeStatusAttempt,
    mergeObserved,
    maintenance,
    snapshot,
    dispose,
  });
}
