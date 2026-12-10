// DC11.5C — bounded qualification-only Match route composition.
// Envelopes and owner facts are synthetic, NOT live 501/502/503/605,
// authenticated transport, public Game integration or physical release proof.
import { createCommandScheduler } from '../../src/match/authority/commands/scheduleCommandBatch.ts';
import {
  MAX,
  check,
  equal,
  frozen,
  ref,
  scope,
  semanticBinding,
  boundary,
  clock,
  sample,
  release,
  leaseFixture,
  ledgerFixture,
  ledgerScope,
  ledgerAddress,
  ledgerOffer,
  schedulerFixture,
  reservedTerminalBytes,
  evidence,
  acceptedFact,
  terminalFact,
  unknownFact,
  retiredFact,
  ok,
  denied,
} from './dc09AuthorityFixture.mjs';

export {
  MAX,
  check,
  equal,
  frozen,
  ref,
  scope,
  semanticBinding,
  boundary,
  clock,
  sample,
  release,
  leaseFixture,
  ledgerFixture,
  ledgerScope,
  ledgerAddress,
  ledgerOffer,
  schedulerFixture,
  reservedTerminalBytes,
  evidence,
  acceptedFact,
  terminalFact,
  unknownFact,
  retiredFact,
  ok,
  denied,
};

const participants = Object.freeze([1, 2]);
const endpoints = Object.freeze(['host-local', 'remote-model']);
const maxStaged = 32;
const keys = ['participantId', 'generation', 'context', 'sequence', 'kind', 'ordinal', 'value'];

function record(input, fields) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return undefined;
  const proto = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return undefined;
  if (Reflect.ownKeys(input).length !== fields.length) return undefined;
  const copy = {};
  for (const key of fields) {
    const d = Object.getOwnPropertyDescriptor(input, key);
    if (!d || !d.enumerable || !Object.hasOwn(d, 'value')) return undefined;
    copy[key] = d.value;
  }
  return copy;
}

function positive(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function instant(value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX &&
    !Object.is(value, -0)
  );
}

// Test-only literal envelope: ordinal is command ordinal or input revision.
// No sender-controlled cost, receipt, lease allocation or mandatory priority.
export function routeEnvelope(
  participantId,
  sequence,
  kind = 'discrete',
  ordinal = sequence,
  value,
) {
  return {
    participantId,
    generation: 1,
    context: ref(2),
    sequence,
    kind,
    ordinal,
    value: value ?? (kind === 'discrete' ? 'part21' : kind === 'held' ? 'drive' : 'coast'),
  };
}

function parseEnvelope(input) {
  const d = record(input, keys);
  if (
    !d ||
    !positive(d.participantId) ||
    !positive(d.generation) ||
    !positive(d.sequence) ||
    !positive(d.ordinal) ||
    typeof d.context !== 'string' ||
    d.context.length !== 22 ||
    !/^[A-Za-z0-9_-]{21}[AQgw]$/.test(d.context)
  )
    return undefined;
  if (d.kind === 'discrete') {
    if (
      typeof d.value !== 'string' ||
      d.value.length < 1 ||
      d.value.length > 4096 ||
      !/^[A-Za-z0-9_.:-]+$/.test(d.value)
    )
      return undefined;
  } else if (d.kind === 'held') {
    if (d.value !== 'drive' && d.value !== 'coast' && d.value !== 'brake') return undefined;
  } else if (d.kind !== 'release' || d.value !== 'coast') {
    return undefined;
  }
  return Object.freeze(d);
}

const disposition = (kind) => ({ kind });
const routeDenied = (reason) => Object.freeze({ kind: 'denied', reason });
const routeHeld = (reason) => Object.freeze({ kind: 'held', reason });

export function routeFixture(swapped = false) {
  const scopes = participants.map((actor) => scope(actor, actor));
  const commandScopes = participants.map((actor) => ledgerScope(actor));
  const lease = leaseFixture(scopes);
  const ledger = ledgerFixture(commandScopes);
  const routes = participants.map((actor, index) => ({
    endpoint: endpoints[swapped ? 1 - index : index],
    actor,
    generation: 1,
    context: ref(2),
    active: true,
    continuous: true,
    next: 1,
    leaseRef: lease.grant(scopes[index], ref(100 + index)),
  }));
  const env = {
    now: 1000,
    generation: 1,
    beforeDispatch: null,
    onSubmit: null,
    deferActor: null,
  };
  const inbox = [];
  const trace = [];
  const semanticCalls = [];
  const admissions = [];
  const receiptFacts = [];
  const nextCorrelation = [1, 1];
  let busy = false;
  let activeCutoff = null;
  let heldReason = null;

  // Independent test owner allocates a single actor-local correlation sequence
  // across both narrow ports. It does NOT actually execute a Game command.
  function allocate(actor) {
    const index = actor - 1;
    const value = nextCorrelation[index];
    check(positive(value), 'fixture correlation exhaustion');
    nextCorrelation[index] = value + 1;
    return value;
  }
  ledger.env.submitHook = (actor, semantic) => {
    semanticCalls.push(Object.freeze(['discrete', actor, semantic]));
    ledger.env.nextCorrelation = allocate(actor);
    env.onSubmit?.('discrete', actor);
  };
  lease.env.submitHook = (command) => {
    semanticCalls.push(Object.freeze(['lease', command]));
    lease.env.nextCorrelation = allocate(command.binding.participantId);
    env.onSubmit?.('lease', command.binding.participantId);
  };

  function synchronize() {
    ledger.env.now = env.now;
    ledger.env.generation = env.generation;
    lease.env.now = env.now;
    lease.env.generation = env.generation;
    for (const route of routes) {
      const current = ledger.routes[route.actor - 1];
      current.active = route.active;
      current.continuous = route.continuous;
      current.generation = route.generation;
      current.actionContextRef = route.context;
    }
  }

  function routeForActor(actor) {
    return routes.find((route) => route.actor === actor);
  }

  function eligibleRoute(route, generation, context) {
    return (
      route?.active === true &&
      route.continuous === true &&
      route.generation === generation &&
      route.context === context
    );
  }

  function actualPayloadBytes(address) {
    const state = ledger.ledger
      .snapshot()
      .scopes.find((candidate) => candidate.scope.participantId === address.scope.participantId);
    const entry = state?.pending.find(
      (item) =>
        item.ref.operationOrdinal === address.ref.operationOrdinal &&
        item.ref.requestId === address.ref.requestId &&
        item.originGeneration === address.routeGeneration,
    );
    return entry?.custody === 'staged' ? entry.semantic.payload.length : undefined;
  }

  function ledgerDisposition(result) {
    if (result.kind === 'ok' && result.effect === 'evidence') {
      switch (result.fact.kind) {
        case 'gameAccepted':
          return disposition('accepted');
        case 'gameRejected':
        case 'externalRejected':
          return disposition('denied');
        default:
          return disposition('unknown');
      }
    }
    // A held, malformed or integrity response cannot be interpreted as a
    // definitely unsubmitted denial. Explicit pre-call route checks are separate.
    return disposition('unknown');
  }

  function dispatch(entry) {
    const actor = entry.participantId;
    const intent = entry.intent;
    const route = routeForActor(actor);
    const generation =
      intent.kind === 'discrete'
        ? intent.address.routeGeneration
        : intent.sample.scope.bindingGeneration;
    const context =
      intent.kind === 'discrete'
        ? ledger.ledger
            .snapshot()
            .scopes[actor - 1].pending.find(
              (item) => item.ref.operationOrdinal === intent.address.ref.operationOrdinal,
            )?.actionContextRef
        : intent.sample.scope.actionContextRef;
    trace.push(['dispatch', entry.order, actor, intent.kind]);
    env.beforeDispatch?.(entry);
    synchronize();
    if (!eligibleRoute(route, generation, context)) {
      // Preserve staged discrete custody rather than pretending it was retired
      // by the owner. Stop the model when continuity cannot be established.
      return disposition('unknown');
    }
    if (env.deferActor === actor) return disposition('deferred');
    let result;
    let classified;
    if (intent.kind === 'discrete') {
      result = ledger.ledger.dispatch(intent.address);
      classified = ledgerDisposition(result);
    } else {
      result =
        intent.kind === 'held'
          ? lease.controller.dispatch(intent.sample)
          : lease.controller.release(intent.sample);
      if (result.kind === 'ok') {
        classified =
          result.effect === 'renewed' || result.effect === 'fenced'
            ? disposition('renewed')
            : result.effect === 'accepted'
              ? disposition('accepted')
              : disposition('unknown');
      } else {
        classified =
          result.kind === 'rejected' &&
          ['stale', 'expired', 'notEligible', 'rejectedAdmission', 'capacity'].includes(
            result.reason,
          )
            ? disposition('denied')
            : disposition('unknown');
      }
    }
    admissions.push(
      Object.freeze({ order: entry.order, actor, result, disposition: classified.kind }),
    );
    return classified;
  }

  function retire(entry, reason) {
    trace.push(['retire', entry.order, reason]);
    if (entry.intent.kind !== 'discrete') return disposition('denied');
    // Actual Ledger dispatch has an independent original-receipt expiry gate.
    // Only use it on known expired work, never to retire a fenced live command.
    if (reason !== 'expired' || env.now - entry.intent.receipt.now < 250)
      return disposition('unknown');
    synchronize();
    const result = ledger.ledger.dispatch(entry.intent.address);
    admissions.push(
      Object.freeze({
        order: entry.order,
        actor: entry.participantId,
        result,
        disposition:
          result.kind === 'ok' && result.fact?.kind === 'externalRejected' ? 'denied' : 'unknown',
      }),
    );
    return result.kind === 'ok' && result.fact?.kind === 'externalRejected'
      ? disposition('denied')
      : disposition('unknown');
  }

  const scheduler = createCommandScheduler(
    { clockGeneration: 1, participants: [...participants] },
    {
      readDiscretePayloadBytes: actualPayloadBytes,
      dispatch,
      retire,
    },
  );

  function queuedCount() {
    return inbox.length + scheduler.snapshot().seats.reduce((n, seat) => n + seat.queued.length, 0);
  }

  function receive(endpoint, input) {
    if (heldReason !== null) return routeHeld(heldReason);
    const route = routes.find((candidate) => candidate.endpoint === endpoint);
    if (!route) return routeDenied('endpoint');
    let d;
    try {
      d = parseEnvelope(input);
    } catch {
      return routeDenied('shape');
    }
    if (!d) return routeDenied('shape');
    if (d.participantId !== route.actor) return routeDenied('actor');
    if (!eligibleRoute(route, d.generation, d.context)) return routeDenied('route');
    if (d.sequence < route.next) return routeDenied('duplicate');
    if (d.sequence > route.next || d.sequence === MAX) {
      route.continuous = false;
      return routeHeld('sequence');
    }
    if (!instant(env.now) || env.generation !== 1) return routeDenied('clock');
    if (queuedCount() >= maxStaged) {
      route.continuous = false;
      heldReason = 'capacity';
      return routeHeld(heldReason);
    }
    const owned = Object.freeze({
      envelope: d,
      receipt: Object.freeze(clock(env.now, env.generation)),
    });
    inbox.push(owned);
    route.next++;
    trace.push(['receive', route.actor, d.sequence]);
    return Object.freeze({ kind: 'queued' });
  }

  function drain() {
    while (inbox.length > 0) {
      const item = inbox[0];
      const d = item.envelope;
      const route = routeForActor(d.participantId);
      if (!eligibleRoute(route, d.generation, d.context)) {
        // Explicit model fault; accepted owner work is untouched.
        heldReason = 'route';
        return routeHeld(heldReason);
      }
      let intent;
      if (d.kind === 'discrete') {
        const offer = ledgerOffer(
          d.ordinal,
          commandScopes[route.actor - 1],
          item.receipt.now,
          d.value,
          d.generation,
          d.context,
        );
        const address = ledgerAddress(d.ordinal, offer.scope, d.generation);
        const previousHighWater = ledger.ledger.snapshot().scopes[route.actor - 1].highWater;
        const result = ledger.ledger.reserve(offer);
        receiptFacts.push(result);
        if (result.kind !== 'ok' || result.effect !== 'evidence') {
          heldReason = 'reservation';
          return routeHeld(heldReason);
        }
        // A retained duplicate is status-only, even if its old fact is queued.
        if (d.ordinal <= previousHighWater || result.fact.kind !== 'externalQueued') {
          inbox.shift();
          continue;
        }
        intent = { kind: 'discrete', address, receipt: item.receipt, cost: 'simple' };
      } else if (d.kind === 'held') {
        intent = {
          kind: 'held',
          sample: sample(
            scopes[route.actor - 1],
            route.leaseRef,
            d.ordinal,
            item.receipt.now,
            d.value,
            item.receipt.generation,
          ),
        };
      } else {
        intent = {
          kind: 'release',
          sample: release(scopes[route.actor - 1], route.leaseRef, d.ordinal),
          receipt: item.receipt,
          required: true,
          authorityGenerated: false,
        };
      }
      const result = scheduler.stage(intent);
      if (result.kind !== 'ok' || result.effect !== 'staged') {
        // The reservation may now exist in actual Ledger. Keep it and the
        // original model envelope, stop; no silent drop or repeated reserve.
        heldReason = 'stage';
        return routeHeld(heldReason);
      }
      inbox.shift();
    }
    return { kind: 'drained' };
  }

  function begin() {
    if (busy || activeCutoff !== null) return routeDenied('busy');
    if (heldReason !== null) return routeHeld(heldReason);
    busy = true;
    try {
      synchronize();
      const drained = drain();
      if (drained.kind !== 'drained') return drained;
      const result = scheduler.beginPump(clock(env.now, env.generation));
      if (result.kind === 'ok' && result.effect === 'sealed') activeCutoff = result.cutoff;
      return result;
    } finally {
      busy = false;
    }
  }

  function batch(tick) {
    if (busy) return routeDenied('busy');
    if (activeCutoff === null) return routeDenied('cutoff');
    if (heldReason !== null) return routeHeld(heldReason);
    busy = true;
    try {
      synchronize();
      const result = scheduler.scheduleCommandBatch(
        activeCutoff,
        tick,
        clock(env.now, env.generation),
      );
      if (result.kind !== 'completed') heldReason = result.reason ?? 'schedule';
      return result;
    } finally {
      busy = false;
    }
  }

  function end() {
    if (busy) return routeDenied('busy');
    if (activeCutoff === null) return routeDenied('cutoff');
    const result = scheduler.endPump(activeCutoff);
    if (result.kind === 'ok') activeCutoff = null;
    return result;
  }

  function pump(tick) {
    const begun = begin();
    if (begun.kind !== 'ok' || begun.effect !== 'sealed') return begun;
    try {
      return batch(tick);
    } finally {
      equal(end(), ok('ended'));
    }
  }

  // Explicit independent owner observation; never called automatically by pump.
  function observeBoundary(tick, revision, epoch = 1) {
    check(Number.isSafeInteger(tick) && tick >= 0 && positive(epoch), 'invalid fixture boundary');
    lease.env.boundary = boundary(tick, revision);
    ledger.env.boundary = {
      incarnation: ref(3),
      timeline: 1,
      completedTick: tick,
      publicationEpoch: epoch,
    };
  }

  function endpointFor(actor) {
    return routeForActor(actor)?.endpoint;
  }

  function offer(actor, sequence, kind, ordinal, value) {
    return receive(endpointFor(actor), routeEnvelope(actor, sequence, kind, ordinal, value));
  }

  function snapshot() {
    return Object.freeze({
      routes: Object.freeze(routes.map((route) => Object.freeze({ ...route }))),
      inbox: Object.freeze([...inbox]),
      heldReason,
      cutoff: activeCutoff,
      scheduler: scheduler.snapshot(),
      ledger: ledger.ledger.snapshot(),
      lease: lease.controller.snapshot(),
    });
  }

  function cleanup() {
    if (activeCutoff !== null) end();
    scheduler.dispose();
    ledger.ledger.dispose();
    lease.controller.dispose();
    inbox.length = 0;
    for (const route of routes) route.active = false;
    heldReason = 'disposed';
  }

  return {
    env,
    routes,
    ledger,
    lease,
    scheduler,
    trace,
    semanticCalls,
    admissions,
    receiptFacts,
    receive,
    offer,
    endpointFor,
    begin,
    batch,
    end,
    pump,
    observeBoundary,
    snapshot,
    cleanup,
  };
}

// DC11.5D — separate technical capacity model, never a transport queue.
// Full encoded byte charges, including header. Optional 605 evidence is
// conservatively charged outside the mandatory reserve in this test model.
export const queueLimits = Object.freeze({
  outbound: Object.freeze({ bytes: 262144, units: 256, reserveBytes: 32768, reserveUnits: 32 }),
  ingress: Object.freeze({ bytes: 131072, units: 128, reserveBytes: 16384, reserveUnits: 16 }),
});

const receiptKinds = Object.freeze({
  ordinary: Object.freeze({ mandatory: false, cap: 8192 }),
  bulk: Object.freeze({ mandatory: false, cap: 4096 }),
  optionalStatus: Object.freeze({ mandatory: false, cap: 2048 }),
  grant: Object.freeze({ mandatory: true, cap: 2048 }),
  revoke: Object.freeze({ mandatory: true, cap: 2048 }),
  releaseOutcome: Object.freeze({ mandatory: true, cap: 2048 }),
  committedResult: Object.freeze({ mandatory: true, cap: 8192 }),
});

export function capacityRequest(actor, kind, revision, bytes = null, at = 1000) {
  return { actor, kind, revision, bytes, at };
}

function readCapacityRequest(input) {
  const d = record(input, ['actor', 'kind', 'revision', 'bytes', 'at']);
  if (
    !d ||
    !participants.includes(d.actor) ||
    typeof d.kind !== 'string' ||
    !Object.hasOwn(receiptKinds, d.kind) ||
    !positive(d.revision) ||
    !instant(d.at)
  )
    return undefined;
  const descriptor = receiptKinds[d.kind];
  if (
    d.bytes !== null &&
    (!Number.isSafeInteger(d.bytes) || d.bytes < 12 || d.bytes > descriptor.cap)
  )
    return undefined;
  return { ...d, mandatory: descriptor.mandatory, charge: d.bytes ?? descriptor.cap };
}

function exactCommit(input) {
  const d = record(input, ['revision', 'tick', 'outcome']);
  if (
    !d ||
    !positive(d.revision) ||
    !Number.isSafeInteger(d.tick) ||
    d.tick < 0 ||
    (d.outcome !== 'applied' && d.outcome !== 'executionRejected')
  )
    return undefined;
  return Object.freeze(d);
}

export function capacityFixture(direction = 'outbound') {
  check(Object.hasOwn(queueLimits, direction), 'unknown modeled queue direction');
  const limits = queueLimits[direction];
  const entries = [];
  const committed = [null, null];
  const sequence = [1, 1];
  let lastId = 0;
  let fault = null;
  let lastClock = null;
  let effects = 0;
  let copies = 0;

  // Separate counters are the subject; tests independently sum literal records.
  let bytes = 0;
  let ordinaryBytes = 0;
  let ordinaryUnits = 0;

  function fail(reason) {
    fault ??= reason;
    return Object.freeze({ kind: 'held', reason: fault });
  }

  function adjust(entry, sign) {
    bytes += sign * entry.charge;
    if (!entry.mandatory) {
      ordinaryBytes += sign * entry.charge;
      ordinaryUnits += sign;
    }
  }

  function fits(charge, mandatory, old = null) {
    const total = bytes - (old?.charge ?? 0) + charge;
    const count = entries.length + (old ? 0 : 1);
    const ordinary =
      ordinaryBytes - (old && !old.mandatory ? old.charge : 0) + (mandatory ? 0 : charge);
    const ordinaryCount = ordinaryUnits - (old && !old.mandatory ? 1 : 0) + (mandatory ? 0 : 1);
    return (
      total <= limits.bytes &&
      count <= limits.units &&
      ordinary <= limits.bytes - limits.reserveBytes &&
      ordinaryCount <= limits.units - limits.reserveUnits
    );
  }

  function reserve(input) {
    if (fault !== null) return fail(fault);
    let d;
    try {
      d = readCapacityRequest(input);
    } catch {
      return routeDenied('shape');
    }
    if (!d) return routeDenied('shape');
    if (lastClock !== null && d.at < lastClock) return fail('clock');
    lastClock = d.at;
    if (
      entries.some(
        (entry) =>
          entry.actor === d.actor && entry.kind === d.kind && entry.revision === d.revision,
      )
    )
      return routeDenied('duplicate');
    if (!fits(d.charge, d.mandatory))
      return d.mandatory ? fail('receiptCapacity') : routeDenied('capacity');
    if (lastId === MAX) return fail('exhausted');
    const entry = {
      id: ++lastId,
      actor: d.actor,
      kind: d.kind,
      revision: d.revision,
      mandatory: d.mandatory,
      charge: d.charge,
      at: d.at,
      state: 'reserved',
      sequence: null,
    };
    entries.push(entry);
    adjust(entry, 1);
    return Object.freeze({ kind: 'reserved', id: entry.id });
  }

  function prepare(id, actualBytes) {
    if (fault !== null) return fail(fault);
    const entry = entries.find((item) => item.id === id);
    if (!entry || entry.state !== 'reserved') return routeDenied('state');
    if (!Number.isSafeInteger(actualBytes) || actualBytes < 12 || actualBytes > entry.charge)
      return entry.mandatory ? fail('receiptCapacity') : routeDenied('size');
    adjust(entry, -1);
    entry.charge = actualBytes;
    entry.state = 'prepared';
    adjust(entry, 1);
    copies++;
    return Object.freeze({ kind: 'prepared', id });
  }

  // This is a trusted test-owner approval, not a sender-provided flag.
  // Optional status is independent only within the fixed actor/stream slot.
  function coalesce(id, revision, actualBytes, ownerApproved = false) {
    if (fault !== null) return fail(fault);
    const entry = entries.find((item) => item.id === id);
    if (
      !entry ||
      entry.kind !== 'optionalStatus' ||
      entry.mandatory ||
      entry.state !== 'prepared' ||
      entry.sequence !== null ||
      ownerApproved !== true ||
      !positive(revision) ||
      revision <= entry.revision ||
      !Number.isSafeInteger(actualBytes) ||
      actualBytes < 12 ||
      actualBytes > 2048 ||
      entries.some(
        (item) =>
          item !== entry &&
          item.actor === entry.actor &&
          item.kind === entry.kind &&
          item.revision === revision,
      )
    )
      return routeDenied('replacement');
    if (!fits(actualBytes, false, entry)) return routeDenied('capacity');
    adjust(entry, -1);
    entry.revision = revision;
    entry.charge = actualBytes;
    adjust(entry, 1);
    copies++;
    return Object.freeze({ kind: 'coalesced', id });
  }

  function offer(id) {
    if (fault !== null) return fail(fault);
    const entry = entries.find((item) => item.id === id);
    if (!entry || entry.state !== 'prepared') return routeDenied('state');
    // Preserve actor-local causal order. A previous unresolved offer blocks
    // this actor but never releases the charge or grants a second offer.
    if (entries.find((item) => item.actor === entry.actor) !== entry)
      return routeDenied('causalHead');
    const i = entry.actor - 1;
    if (sequence[i] === MAX) return fail('exhausted');
    entry.sequence = sequence[i]++;
    entry.state = 'offered';
    return Object.freeze({ kind: 'offered', id, sequence: entry.sequence });
  }

  function unresolved(id) {
    const entry = entries.find((item) => item.id === id);
    if (!entry || (entry.state !== 'offered' && entry.state !== 'unresolved'))
      return routeDenied('state');
    entry.state = 'unresolved';
    return Object.freeze({ kind: 'unresolved', id });
  }

  function settle(id, actor, offeredSequence) {
    const index = entries.findIndex((entry) => entry.id === id);
    const entry = entries[index];
    if (
      !entry ||
      entry.actor !== actor ||
      entry.sequence !== offeredSequence ||
      (entry.state !== 'offered' && entry.state !== 'unresolved')
    )
      return routeDenied('settlement');
    adjust(entry, -1);
    entries.splice(index, 1);
    return Object.freeze({ kind: 'settled', id });
  }

  function checkAge(at) {
    if (!instant(at) || (lastClock !== null && at < lastClock)) return fail('clock');
    lastClock = at;
    if (entries.some((entry) => entry.mandatory && at - entry.at >= 250))
      return fail('mandatoryAge');
    return fault === null ? Object.freeze({ kind: 'unchanged' }) : fail(fault);
  }

  function beforeEffect(input, effect) {
    // Check classification before reserving; an optional slot cannot be used
    // as a substitute for mandatory pre-effect evidence capacity.
    let d;
    try {
      d = readCapacityRequest(input);
    } catch {
      return routeDenied('shape');
    }
    if (!d || !d.mandatory || typeof effect !== 'function') return routeDenied('shape');
    const reserved = reserve(input);
    if (reserved.kind !== 'reserved') return reserved;
    effects++;
    try {
      effect();
    } catch {
      // The callback may already have effected a change. Retain the charge;
      // never retry or manufacture a negative outcome.
      return fail('unknownEffect');
    }
    return reserved;
  }

  function retainCommit(actor, input) {
    if (!participants.includes(actor)) return routeDenied('actor');
    let fact;
    try {
      fact = exactCommit(input);
    } catch {
      return routeDenied('shape');
    }
    if (!fact) return routeDenied('shape');
    const i = actor - 1;
    const prior = committed[i];
    // One independently supplied known commit per fixed fixture slot.
    // This is not a result ledger or permission to replace mandatory receipts.
    if (prior) {
      if (
        prior.revision !== fact.revision ||
        prior.tick !== fact.tick ||
        prior.outcome !== fact.outcome
      )
        return fail('commitConflict');
      return Object.freeze({ kind: 'unchanged' });
    }
    committed[i] = fact;
    return Object.freeze({ kind: 'retained' });
  }

  function snapshot() {
    return Object.freeze({
      direction,
      fault,
      lastClock,
      bytes,
      units: entries.length,
      ordinaryBytes,
      ordinaryUnits,
      effects,
      copies,
      committed: Object.freeze([...committed]),
      entries: Object.freeze(entries.map((entry) => Object.freeze({ ...entry }))),
    });
  }

  return {
    reserve,
    prepare,
    coalesce,
    offer,
    unresolved,
    settle,
    checkAge,
    beforeEffect,
    retainCommit,
    snapshot,
  };
}

// Synthetic observation clock domain. No RTT/2, unsynchronized subtraction,
// wall clock, physical event or actual remote application observation.
export function observationStamp(now, generation = 1, domain = 'authority') {
  return { domain, generation, now };
}

function readStamp(input) {
  const d = record(input, ['domain', 'generation', 'now']);
  if (
    !d ||
    (d.domain !== 'authority' && d.domain !== 'player') ||
    !positive(d.generation) ||
    !instant(d.now)
  )
    return undefined;
  return Object.freeze(d);
}

export function localElapsed(start, end) {
  const a = readStamp(start);
  const b = readStamp(end);
  if (!a || !b || a.domain !== b.domain || a.generation !== b.generation || b.now < a.now)
    return Object.freeze({ kind: 'unknown' });
  return Object.freeze({ kind: 'observed', milliseconds: b.now - a.now });
}

export function observationFixture(domain = 'authority', generation = 1) {
  check(
    (domain === 'authority' || domain === 'player') && positive(generation),
    'invalid fixture clock',
  );
  const attempts = [];
  let last = null;
  let lastId = 0;

  function clockAt(input) {
    let d;
    try {
      d = readStamp(input);
    } catch {
      return undefined;
    }
    if (!d || d.domain !== domain || d.generation !== generation || (last !== null && d.now < last))
      return undefined;
    last = d.now;
    return d;
  }

  function begin(id, start, timeoutMs = 250) {
    if (
      !positive(id) ||
      id <= lastId ||
      attempts.length >= 32 ||
      !positive(timeoutMs) ||
      timeoutMs > 10000
    )
      return routeDenied('attempt');
    const d = clockAt(start);
    if (!d || !instant(d.now + timeoutMs) || d.now + timeoutMs <= d.now)
      return routeDenied('clock');
    lastId = id;
    attempts.push({
      id,
      start: d,
      deadline: d.now + timeoutMs,
      status: 'pending',
      milliseconds: null,
      lateObserved: false,
    });
    return Object.freeze({ kind: 'started', id });
  }

  function observe(id, stamp, independentlyVerified = false) {
    const attempt = attempts.find((item) => item.id === id);
    if (!attempt || independentlyVerified !== true) return routeDenied('evidence');
    if (attempt.status !== 'pending' && attempt.status !== 'timeout') return routeDenied('state');
    const d = clockAt(stamp);
    if (!d || d.now < attempt.start.now) return routeDenied('clock');
    if (attempt.status === 'timeout' || d.now >= attempt.deadline) {
      attempt.status = 'timeout';
      attempt.lateObserved = true;
      return Object.freeze({ kind: 'lateObserved' });
    }
    attempt.status = 'observed';
    attempt.milliseconds = d.now - attempt.start.now;
    return Object.freeze({ kind: 'observed', milliseconds: attempt.milliseconds });
  }

  function finish(id, status) {
    const attempt = attempts.find((item) => item.id === id);
    if (!attempt || attempt.status !== 'pending' || (status !== 'unknown' && status !== 'denied'))
      return routeDenied('state');
    attempt.status = status;
    return Object.freeze({ kind: status });
  }

  function advance(stamp) {
    const d = clockAt(stamp);
    if (!d) return routeDenied('clock');
    for (const attempt of attempts)
      if (attempt.status === 'pending' && d.now >= attempt.deadline) attempt.status = 'timeout';
    return Object.freeze({ kind: 'advanced' });
  }

  function summary() {
    const counts = { pending: 0, observed: 0, unknown: 0, timeout: 0, denied: 0 };
    const observedMs = [];
    let lateObserved = 0;
    for (const attempt of attempts) {
      counts[attempt.status]++;
      if (attempt.status === 'observed') observedMs.push(attempt.milliseconds);
      if (attempt.lateObserved) lateObserved++;
    }
    return Object.freeze({
      total: attempts.length,
      counts: Object.freeze(counts),
      observedDenominator: observedMs.length,
      observedMs: Object.freeze(observedMs),
      lateObserved,
      physicalReleaseLatency: 'unknown',
    });
  }

  function snapshot() {
    return Object.freeze({
      domain,
      generation,
      last,
      attempts: Object.freeze(attempts.map((attempt) => Object.freeze({ ...attempt }))),
      summary: summary(),
    });
  }

  return { begin, observe, finish, advance, summary, snapshot };
}
