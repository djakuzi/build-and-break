// DC09 private Match qualification. Explicit independent owner facts, clock
// and invocation traces. These ports do not represent actual Game integration.
import { createInputLeaseController } from '../../src/match/authority/input/createInputLeaseController.ts';
import { createCommandScheduler } from '../../src/match/authority/commands/scheduleCommandBatch.ts';

import { createCommandLedger } from '../../src/match/authority/commands/createCommandLedger.ts';

import { createSimulationRunner } from '../../src/match/runner/simulationRunner.ts';
import { evaluateInputSafety } from '../../src/match/authority/input/evaluateInputSafety.ts';

export const MAX = 9007199254740991;
export function check(condition, message = 'assertion failed') {
  if (!condition) throw new Error(message);
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}
export function equal(actual, expected, message = 'exact value') {
  const a = JSON.stringify(canonical(actual));
  const b = JSON.stringify(canonical(expected));
  check(a === b, message + ': actual=' + a + ' expected=' + b);
}
export function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
export function throws(action) {
  let caught = false;
  try {
    action();
  } catch {
    caught = true;
  }
  check(caught, 'expected throw');
}
export const ok = (effect) => ({ kind: 'ok', effect });
export const denied = (reason) => ({ kind: 'rejected', reason });
export const held = (reason) => ({ kind: 'held', reason });

// Independent fixture refs: encode an unsigned integer as a 128-bit value
// with four zero padding bits. No entropy or live token issuance claim.
export function ref(n) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let bits = BigInt(n) * 16n;
  let out = '';
  for (let i = 0; i < 22; i++) {
    out = chars[Number(bits % 64n)] + out;
    bits /= 64n;
  }
  check(bits === 0n, 'fixture ref overflow');
  return out;
}

export function scope(participantId = 1, stream = 1) {
  return {
    runId: ref(1),
    participantId,
    bindingGeneration: 1,
    actionContextRef: ref(2),
    streamRef: ref(10 + stream),
    targetId: 20 + stream,
    interfaceKey: 'drive' + stream,
    interfaceRevision: 2,
    bindingRevision: 2,
  };
}
export function semanticBinding(s) {
  return {
    participantId: s.participantId,
    targetId: s.targetId,
    interfaceKey: s.interfaceKey,
    interfaceRevision: s.interfaceRevision,
    bindingRevision: s.bindingRevision,
  };
}
export function boundary(completedTick = 0, continuationRevision = 0) {
  return { incarnation: ref(3), timeline: 1, completedTick, continuationRevision };
}
export function clock(now = 0, generation = 1) {
  return { generation, now };
}
export function sample(s, leaseRef, revision, receiptAt, level = 'drive', generation = 1) {
  return { scope: s, leaseRef, revision, receipt: clock(receiptAt, generation), level };
}
export function release(s, leaseRef, revision) {
  return { scope: s, leaseRef, revision };
}

export function leaseFixture(scopes = [scope()]) {
  const env = {
    now: 1000,
    generation: 1,
    boundary: boundary(),
    submitMode: 'accepted',
    nextRef: 100,
    nextCorrelation: 1,
    ownerHook: null,
    submitHook: null,
  };
  const observations = scopes.map((s) => ({
    scope: { ...s },
    active: true,
    releaseEligible: true,
    level: 'coast',
    noDependentWork: true,
  }));
  const calls = [];
  const reads = [];
  const commits = new Map();
  function find(s) {
    return observations.find(
      (o) => o.scope.participantId === s.participantId && o.scope.streamRef === s.streamRef,
    );
  }
  const ports = {
    readClock() {
      reads.push('clock');
      return clock(env.now, env.generation);
    },
    readOwner(s) {
      reads.push('owner');
      const o = find(s);
      if (!o) return undefined;
      const result = {
        ...o,
        scope: { ...o.scope },
        boundary: { ...env.boundary },
        neutral: o.level === 'coast',
      };
      return env.ownerHook ? env.ownerHook(result) : result;
    },
    issueRef() {
      reads.push('issue');
      return ref(env.nextRef++);
    },
    isNeutral(_binding, level) {
      return level === 'coast';
    },
    equivalent(_binding, left, right) {
      return left === right;
    },
    submit(command) {
      calls.push(command);
      env.submitHook?.(command);
      if (env.submitMode === 'throw') throw new Error('injected unknown admission');
      if (env.submitMode === 'malformed') return { kind: 'accepted' };
      if (env.submitMode === 'rejected') return { kind: 'rejected' };
      return {
        kind: 'accepted',
        correlationId: env.nextCorrelation++,
        earliestEligibleTick: env.boundary.completedTick + 1,
      };
    },
    readCommit(binding, correlationId) {
      reads.push('commit');
      return commits.get(binding.participantId + ':' + correlationId);
    },
  };
  const controller = createInputLeaseController({ clockGeneration: 1, scopes }, ports);
  const primary = scopes[0];
  function slot(index = 0) {
    return controller.snapshot().slots[index];
  }
  function grant(s = primary, expectedRef = ref(100)) {
    const result = controller.grant(s);
    equal(result, { kind: 'ok', effect: 'granted', leaseRef: expectedRef });
    return expectedRef;
  }
  function send(revision, receiptAt, level = 'drive', s = primary, leaseRef = ref(100)) {
    return controller.dispatch(sample(s, leaseRef, revision, receiptAt, level));
  }
  function commit(correlationId, level, tick, revision, s = primary, outcome = 'applied') {
    // All values supplied by the test, not obtained from subject pending state.
    env.boundary = boundary(tick, revision);
    const o = find(s);
    check(o, 'missing owner fixture scope');
    o.level = level;
    commits.set(s.participantId + ':' + correlationId, {
      binding: semanticBinding(s),
      boundary: { ...env.boundary },
      correlationId,
      outcome,
    });
    equal(controller.observeCommitted(s, correlationId), ok('observed'));
  }
  return {
    controller,
    env,
    ports,
    calls,
    reads,
    observations,
    commits,
    primary,
    slot,
    grant,
    send,
    commit,
  };
}

export function heldIntent(revision, s = scope(), at = 1000, leaseRef = ref(100)) {
  return { kind: 'held', sample: sample(s, leaseRef, revision, at) };
}
export function releaseIntent(
  revision,
  s = scope(),
  required = false,
  at = 1000,
  leaseRef = ref(100),
) {
  return {
    kind: 'release',
    sample: release(s, leaseRef, revision),
    receipt: clock(at),
    required,
    authorityGenerated: false,
  };
}
export function discreteIntent(ordinal, participantId = 1, cost = 'simple', at = 1000) {
  return {
    kind: 'discrete',
    address: {
      scope: { runId: ref(1), participantId, streamRef: ref(50) },
      routeGeneration: 1,
      ref: { operationOrdinal: ordinal, requestId: ref(1000 + ordinal) },
    },
    receipt: clock(at),
    cost,
  };
}
export function schedulerFixture(participants = [1, 2]) {
  const env = { now: 1000, dispatchHook: null, retireHook: null, payloadBytes: 16 };
  const dispatches = [];
  const retired = [];
  const accepted = [];
  const scheduler = createCommandScheduler(
    { clockGeneration: 1, participants },
    {
      readDiscretePayloadBytes() {
        return env.payloadBytes;
      },
      dispatch(entry, at) {
        dispatches.push([entry.order, entry.participantId, entry.intent.kind, at.now]);
        const result = env.dispatchHook ? env.dispatchHook(entry, at) : { kind: 'accepted' };
        if (result?.kind === 'accepted') accepted.push(entry);
        return result;
      },
      retire(entry, reason) {
        retired.push([entry.order, reason]);
        return env.retireHook ? env.retireHook(entry, reason) : { kind: 'denied' };
      },
    },
  );
  function stage(intent, order) {
    equal(scheduler.stage(intent), { kind: 'ok', effect: 'staged', order });
  }
  function begin(id = 1) {
    equal(scheduler.beginPump(clock(env.now)), { kind: 'ok', effect: 'sealed', cutoff: id });
    return id;
  }
  function batch(tick = 1, id = 1) {
    return scheduler.scheduleCommandBatch(id, tick, clock(env.now));
  }
  function end(id = 1) {
    equal(scheduler.endPump(id), ok('ended'));
  }
  function queued(seat = 0) {
    return scheduler.snapshot().seats[seat].queued;
  }
  return { scheduler, env, dispatches, retired, accepted, stage, begin, batch, end, queued };
}

// Discrete custody oracle. These controlled owner facts are independent of
// the subject ledger. No status call invokes Game or a real wire codec.
export const evidence = (fact) => ({ kind: 'ok', effect: 'evidence', fact });
export const queuedFact = () => ({ kind: 'externalQueued' });
export const acceptedFact = (earliestEligibleTick = 1) => ({
  kind: 'gameAccepted',
  earliestEligibleTick,
});
export const terminalFact = (completedTick = 1, publicationEpoch = 1, outcome = 'applied') => ({
  kind: 'committedOutcome',
  publicationEpoch,
  completedTick,
  outcome,
});
export const unknownFact = () => ({ kind: 'authorityOutcomeUnknown' });
export const retiredFact = () => ({ kind: 'retiredOutcomeUnavailable' });
export const notRecordedFact = () => ({ kind: 'notRecordedAtObservation' });
export const externalDenied = (reason) => ({ kind: 'externalRejected', reason });

export function ledgerScope(participantId = 1, run = 1) {
  return { runId: ref(run), participantId, streamRef: ref(50) };
}
export function ledgerAddress(ordinal, s = ledgerScope(), generation = 1, nonce = ordinal) {
  return {
    scope: { ...s },
    routeGeneration: generation,
    ref: { operationOrdinal: ordinal, requestId: ref(nonce) },
  };
}
export function ledgerOffer(
  ordinal,
  s = ledgerScope(),
  at = 1000,
  payload = 'part21',
  generation = 1,
  context = ref(2),
) {
  return {
    ...ledgerAddress(ordinal, s, generation),
    actionContextRef: context,
    semantic: { kind: 'remove', payload },
    receipt: clock(at),
  };
}
export function ledgerFixture(scopes = [ledgerScope()]) {
  const env = {
    now: 1000,
    generation: 1,
    eligible: true,
    mode: 'accepted',
    nextCorrelation: 1,
    boundary: { incarnation: ref(3), timeline: 1, completedTick: 0, publicationEpoch: 1 },
    submitHook: null,
    routeHook: null,
    commitHook: null,
    verify: true,
  };
  const routes = scopes.map((s) => ({
    scope: { ...s },
    generation: 1,
    actionContextRef: ref(2),
    active: true,
    continuous: true,
    ownerDeadline: null,
  }));
  const calls = [];
  const reads = [];
  const commits = new Map();
  const ledger = createCommandLedger(
    { clockGeneration: 1, scopes },
    {
      readClock() {
        reads.push(['clock']);
        return clock(env.now, env.generation);
      },
      readRoute(s) {
        reads.push(['route', s.participantId]);
        const route = routes.find((r) => r.scope.participantId === s.participantId);
        if (!route) return undefined;
        const copy = { ...route, scope: { ...route.scope } };
        return env.routeHook ? env.routeHook(copy) : copy;
      },
      readBoundary(actor) {
        reads.push(['boundary', actor]);
        return { ...env.boundary };
      },
      eligible(actor, semantic) {
        reads.push(['eligible', actor, semantic.kind]);
        return env.eligible;
      },
      submit(actor, semantic) {
        calls.push([actor, semantic]);
        env.submitHook?.(actor, semantic);
        if (env.mode === 'throw') throw new Error('injected unknown submission');
        if (env.mode === 'malformed') return { kind: 'accepted' };
        if (env.mode === 'rejected') return { kind: 'rejected' };
        return {
          kind: 'accepted',
          correlationId: env.nextCorrelation++,
          earliestEligibleTick: env.boundary.completedTick + 1,
        };
      },
      readCommit(actor, mapping) {
        reads.push(['commit', actor, mapping.correlationId]);
        const fact = commits.get(actor + ':' + mapping.correlationId);
        return env.commitHook ? env.commitHook(fact) : fact;
      },
      verifyObserved(s, commandRef, fact) {
        reads.push(['verify', s.participantId, commandRef.operationOrdinal, fact.kind]);
        return env.verify;
      },
    },
  );
  const primary = scopes[0];
  const address = (ordinal, generation = 1, nonce = ordinal) =>
    ledgerAddress(ordinal, primary, generation, nonce);
  const offer = (ordinal, at = 1000, payload = 'part21', generation = 1, context = ref(2)) =>
    ledgerOffer(ordinal, primary, at, payload, generation, context);
  const state = (index = 0) => ledger.snapshot().scopes[index];
  function reserve(ordinal, at = 1000, payload = 'part21') {
    equal(ledger.reserve(offer(ordinal, at, payload)), evidence(queuedFact()));
  }
  function dispatch(ordinal, tick = 1) {
    equal(ledger.dispatch(address(ordinal)), evidence(acceptedFact(tick)));
  }
  function submit(ordinal, at = 1000, tick = 1) {
    reserve(ordinal, at);
    dispatch(ordinal, tick);
  }
  function ownerCommit(
    correlationId,
    completedTick = 1,
    publicationEpoch = 1,
    outcome = 'applied',
    actor = 1,
  ) {
    // The test states the actual fixture event; no inference from subject state.
    env.boundary = { incarnation: ref(3), timeline: 1, completedTick, publicationEpoch };
    commits.set(actor + ':' + correlationId, {
      participantId: actor,
      incarnation: ref(3),
      timeline: 1,
      correlationId,
      semanticKind: 'remove',
      publicationEpoch,
      completedTick,
      outcome,
    });
  }
  function capture(ordinal, tick = 1, epoch = 1, outcome = 'applied') {
    equal(
      ledger.captureCommitted(primary, address(ordinal).ref),
      evidence(terminalFact(tick, epoch, outcome)),
    );
  }
  function observe(ordinal, at = 1000) {
    equal(ledger.beginObservation(address(ordinal), clock(at)), ok('started'));
  }
  return {
    ledger,
    env,
    routes,
    calls,
    reads,
    commits,
    primary,
    address,
    offer,
    state,
    reserve,
    dispatch,
    submit,
    ownerCommit,
    capture,
    observe,
  };
}

// Independent literal accounting envelope for this frozen fixture shape.
// The worst-case terminal plus observer metadata is reserved before submission.
// The 64-byte margin belongs to the documented conservative local policy,
// not to the wire schema or actual heap size.
export function reservedTerminalBytes(payloadLength) {
  const fact = terminalFact(MAX, MAX, 'executionRejected');
  const envelope = {
    ref: { operationOrdinal: 1, requestId: ref(1) },
    actionContextRef: ref(2),
    semantic: { kind: 'remove', payload: 'x'.repeat(payloadLength) },
    receiptAt: 1000,
    originGeneration: 1,
    fact,
    custody: 'terminal',
    mapping: {
      incarnation: 'AAAAAAAAAAAAAAAAAAAAAA',
      timeline: MAX,
      correlationId: MAX,
      earliestEligibleTick: MAX,
    },
    terminalAt: MAX,
    observation: {
      fact,
      unknown: false,
      firstOfferAt: MAX,
      deadline: MAX,
      routeGeneration: MAX,
      attempts: 3,
      lastAttemptAt: MAX,
      terminalReactions: 1,
    },
  };
  return JSON.stringify(envelope).length + 64;
}

// Closed proof fixture. Eligibility is assessed by the actual private Match
// evaluator; the data itself is independently supplied, not a live proof.
export function safetyStamp(fenced = true, at = boundary()) {
  return { scope: scope(), boundary: { ...at }, clockGeneration: 1, leaseRef: ref(100), fenced };
}
export function safetyGates() {
  return {
    active: true,
    route: true,
    clock: true,
    continuity: true,
    ownerReady: true,
    safetyWorkResolved: true,
  };
}
export function safetyEvidence(
  stamp = safetyStamp(),
  observation = 'neutral',
  pending = [],
  custodyComplete = true,
) {
  return { stamp, observation, custodyComplete, pending };
}
export function safetyWork(order = 1, kind = 'set', risk = 'conflicting', admission = 'accepted') {
  return { order, kind, admission, risk };
}
export function closeNumber(actual, expected, message = 'seconds accounting') {
  check(
    Number.isFinite(actual) && Math.abs(actual - expected) <= 1e-12,
    message + ': actual=' + actual + ' expected=' + expected,
  );
}
export function assertAccounting(state, expected) {
  for (const key of [
    'admittedSeconds',
    'processedSeconds',
    'debtSeconds',
    'discardedSeconds',
    'rejectedSeconds',
  ])
    closeNumber(state[key], expected[key], key);
  equal(state.completedSteps, expected.completedSteps);
  closeNumber(
    state.admittedSeconds,
    state.processedSeconds + state.debtSeconds + state.discardedSeconds,
    'conservation of admitted time',
  );
}
export function runnerFixture(options = {}) {
  const env = {
    now: options.now ?? 0,
    generation: 1,
    boundary: { ...boundary(), ready: true, coherent: true },
    observation: 'neutral',
    fenced: false,
    pending: [],
    custodyComplete: true,
    gates: safetyGates(),
    deadline: null,
    substeps: options.substeps ?? 1,
    stepMode: 'completed',
    safetyHook: null,
    admitHook: null,
    stepHook: null,
    commitHook: null,
    afterHook: null,
    clockHook: null,
    completedProof: undefined,
  };
  const calls = [];
  const stepCalls = [];
  const discreteCommits = [];
  const substepTrace = [];
  const accepted = [];
  const published = [];
  const fences = [];
  let cutoff = 0;
  let activeCutoff = null;
  let runner;
  const scheduler = options.scheduler ?? null;

  function actualCommit() {
    const next = {
      incarnation: env.boundary.incarnation,
      timeline: env.boundary.timeline,
      completedTick: env.boundary.completedTick + 1,
      continuationRevision: env.boundary.continuationRevision + 1,
    };
    discreteCommits.push(next.completedTick);
    for (let i = 1; i <= env.substeps; i++) substepTrace.push([next.completedTick, i]);
    env.boundary = { ...next, ready: true, coherent: true };
    env.completedProof = { ...next };
    return next;
  }
  const ports = {
    readClock() {
      calls.push(['clock', env.now]);
      return env.clockHook ? env.clockHook() : clock(env.now, env.generation);
    },
    readBoundary() {
      calls.push(['boundary', env.boundary.completedTick]);
      return { ...env.boundary };
    },
    evaluateSafety(current, at) {
      calls.push(['safety', current.completedTick, current.continuationRevision, at.now]);
      env.safetyHook?.(current, at);
      if (env.deadline !== null && at.now >= env.deadline) env.fenced = true;
      const stamp = safetyStamp(env.fenced, {
        incarnation: current.incarnation,
        timeline: current.timeline,
        completedTick: current.completedTick,
        continuationRevision: current.continuationRevision,
      });
      const result = evaluateInputSafety(
        stamp,
        safetyEvidence(stamp, env.observation, env.pending, env.custodyComplete),
        env.gates,
      );
      // Narrow adapter strips diagnostic mode/reason without changing decision.
      return { kind: result.kind };
    },
    beginPump(at) {
      calls.push(['begin', at.now]);
      if (scheduler) {
        scheduler.env.now = at.now;
        const id = scheduler.begin(++cutoff);
        activeCutoff = id;
      } else activeCutoff = ++cutoff;
      return { kind: 'ok', effect: 'sealed', cutoff: activeCutoff };
    },
    admit(id, tick, at) {
      calls.push(['admit', id, tick, at.now]);
      check(id === activeCutoff, 'wrong cutoff');
      if (scheduler) {
        scheduler.env.now = at.now;
        const result = scheduler.batch(tick, id);
        if (result.kind !== 'completed') return { kind: result.kind };
      }
      const result = env.admitHook?.(id, tick, at);
      return result ?? { kind: 'completed' };
    },
    endPump(id) {
      calls.push(['end', id]);
      check(activeCutoff === id, 'cleanup wrong cutoff');
      if (scheduler) scheduler.end(id);
      activeCutoff = null;
      return ok('ended');
    },
    step() {
      calls.push(['step', env.boundary.completedTick + 1]);
      stepCalls.push(env.boundary.completedTick + 1);
      env.completedProof = undefined;
      if (env.stepMode === 'rejected') return { kind: 'rejected' };
      if (env.stepMode === 'faulted') return { kind: 'faulted' };
      if (env.stepMode === 'throw') throw new Error('injected precommit failure');
      if (env.stepMode === 'invalid')
        return { kind: 'completed', delivery: 'ok', commit: env.commitHook() };
      const commit = actualCommit();
      env.stepHook?.(commit);
      if (env.stepMode === 'commitThrow') throw new Error('injected lost actual receipt');
      return {
        kind: 'completed',
        commit,
        delivery: env.stepMode === 'deliveryFailed' ? 'failed' : 'ok',
      };
    },
    readCompleted(previous) {
      calls.push(['recoverReceipt', previous.completedTick]);
      return env.completedProof;
    },
    afterCommit(commit) {
      calls.push(['publish', commit.completedTick]);
      published.push(commit);
      return env.afterHook ? env.afterHook(commit) : true;
    },
    fence(reason) {
      calls.push(['fence', reason]);
      fences.push(reason);
      return true;
    },
  };
  runner = createSimulationRunner(ports);
  function activate() {
    equal(runner.activate(), { kind: 'ok', effect: 'activated', generation: 1 });
  }
  function pump(at) {
    env.now = at;
    return runner.pump(1);
  }
  function count(kind) {
    return calls.filter((entry) => entry[0] === kind).length;
  }
  return {
    runner,
    env,
    calls,
    stepCalls,
    discreteCommits,
    substepTrace,
    accepted,
    published,
    fences,
    activate,
    pump,
    count,
  };
}
