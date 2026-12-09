// DC09 private Match qualification. Explicit independent owner facts, clock
// and invocation traces. These ports do not represent actual Game integration.
import { createInputLeaseController } from '../../src/match/authority/input/createInputLeaseController.ts';
import { createCommandScheduler } from '../../src/match/authority/commands/scheduleCommandBatch.ts';

export const MAX = 9007199254740991;
export function check(condition, message = 'assertion failed') {
  if (!condition) throw new Error(message);
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  return value;
}
export function equal(actual, expected, message = 'exact value') {
  const a = JSON.stringify(canonical(actual));
  const b = JSON.stringify(canonical(expected));
  check(a === b, message + ': actual=' + a + ' expected=' + b);
}
export function frozen(value) {
  return value === null || typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen));
}
export function throws(action) {
  let caught = false;
  try { action(); } catch { caught = true; }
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
    runId: ref(1), participantId, bindingGeneration: 1, actionContextRef: ref(2),
    streamRef: ref(10 + stream), targetId: 20 + stream,
    interfaceKey: 'drive' + stream, interfaceRevision: 2, bindingRevision: 2,
  };
}
export function semanticBinding(s) {
  return {
    participantId: s.participantId, targetId: s.targetId, interfaceKey: s.interfaceKey,
    interfaceRevision: s.interfaceRevision, bindingRevision: s.bindingRevision,
  };
}
export function boundary(completedTick = 0, continuationRevision = 0) {
  return { incarnation: ref(3), timeline: 1, completedTick, continuationRevision };
}
export function clock(now = 0, generation = 1) { return { generation, now }; }
export function sample(s, leaseRef, revision, receiptAt, level = 'drive', generation = 1) {
  return { scope: s, leaseRef, revision, receipt: clock(receiptAt, generation), level };
}
export function release(s, leaseRef, revision) { return { scope: s, leaseRef, revision }; }

export function leaseFixture(scopes = [scope()]) {
  const env = {
    now: 1000, generation: 1, boundary: boundary(), submitMode: 'accepted',
    nextRef: 100, nextCorrelation: 1, ownerHook: null, submitHook: null,
  };
  const observations = scopes.map((s) => ({
    scope: { ...s }, active: true, releaseEligible: true,
    level: 'coast', noDependentWork: true,
  }));
  const calls = [];
  const reads = [];
  const commits = new Map();
  function find(s) {
    return observations.find((o) => o.scope.participantId === s.participantId &&
      o.scope.streamRef === s.streamRef);
  }
  const ports = {
    readClock() { reads.push('clock'); return clock(env.now, env.generation); },
    readOwner(s) {
      reads.push('owner');
      const o = find(s);
      if (!o) return undefined;
      const result = { ...o, scope: { ...o.scope }, boundary: { ...env.boundary },
        neutral: o.level === 'coast' };
      return env.ownerHook ? env.ownerHook(result) : result;
    },
    issueRef() { reads.push('issue'); return ref(env.nextRef++); },
    isNeutral(_binding, level) { return level === 'coast'; },
    equivalent(_binding, left, right) { return left === right; },
    submit(command) {
      calls.push(command);
      env.submitHook?.(command);
      if (env.submitMode === 'throw') throw new Error('injected unknown admission');
      if (env.submitMode === 'malformed') return { kind: 'accepted' };
      if (env.submitMode === 'rejected') return { kind: 'rejected' };
      return { kind: 'accepted', correlationId: env.nextCorrelation++,
        earliestEligibleTick: env.boundary.completedTick + 1 };
    },
    readCommit(binding, correlationId) {
      reads.push('commit');
      return commits.get(binding.participantId + ':' + correlationId);
    },
  };
  const controller = createInputLeaseController({ clockGeneration: 1, scopes }, ports);
  const primary = scopes[0];
  function slot(index = 0) { return controller.snapshot().slots[index]; }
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
      binding: semanticBinding(s), boundary: { ...env.boundary }, correlationId, outcome,
    });
    equal(controller.observeCommitted(s, correlationId), ok('observed'));
  }
  return { controller, env, ports, calls, reads, observations, commits,
    primary, slot, grant, send, commit };
}

export function heldIntent(revision, s = scope(), at = 1000, leaseRef = ref(100)) {
  return { kind: 'held', sample: sample(s, leaseRef, revision, at) };
}
export function releaseIntent(revision, s = scope(), required = false, at = 1000, leaseRef = ref(100)) {
  return { kind: 'release', sample: release(s, leaseRef, revision), receipt: clock(at),
    required, authorityGenerated: false };
}
export function discreteIntent(ordinal, participantId = 1, cost = 'simple', at = 1000) {
  return { kind: 'discrete', address: {
    scope: { runId: ref(1), participantId, streamRef: ref(50) },
    routeGeneration: 1, ref: { operationOrdinal: ordinal, requestId: ref(1000 + ordinal) },
  }, receipt: clock(at), cost };
}
export function schedulerFixture(participants = [1, 2]) {
  const env = { now: 1000, dispatchHook: null, retireHook: null, payloadBytes: 16 };
  const dispatches = [];
  const retired = [];
  const accepted = [];
  const scheduler = createCommandScheduler({ clockGeneration: 1, participants }, {
    readDiscretePayloadBytes() { return env.payloadBytes; },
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
  });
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
  function end(id = 1) { equal(scheduler.endPump(id), ok('ended')); }
  function queued(seat = 0) { return scheduler.snapshot().seats[seat].queued; }
  return { scheduler, env, dispatches, retired, accepted, stage, begin, batch, end, queued };
}
