// DC11.5E1–E2 — frozen Match oracle families M001–M056.
// Conditional route fixture and actual private Match/codec methods only.
// Remaining frozen cases are added in separate packets before qualification.
import {
  check,
  equal,
  frozen,
  ref,
  scope,
  semanticBinding,
  ledgerFixture,
  ledgerScope,
  ledgerAddress,
  terminalFact,
  evidence,
  unknownFact,
  ok,
  routeEnvelope,
  routeFixture,
  leaseFixture,
  boundary,
  release,
  denied,
  retiredFact,
  reservedTerminalBytes,
  capacityFixture,
  capacityRequest,
} from './dc11InputFaultsFixture.mjs';
import { decodeFrame } from '../../src/match/protocol/codec/decodeFrame.ts';
import { encodeFrame } from '../../src/match/protocol/codec/encodeFrame.ts';
import {
  registryFixture,
  routeFor,
  literalFrame,
  makeFrame,
  statusBody,
  accepted as codecAccepted,
  ok as codecOk,
  reject as codecReject,
} from './dc07StrictThinCodecFixture.mjs';

const queued = { kind: 'queued' };
const deniedRoute = (reason) => ({ kind: 'denied', reason });
const heldRoute = (reason) => ({ kind: 'held', reason });
const semantic = (actor, payload = 'part21') => ['discrete', actor, { kind: 'remove', payload }];
const set = (actor, level = 'drive') => [
  'lease',
  {
    kind: 'set',
    binding: {
      participantId: actor,
      targetId: 20 + actor,
      interfaceKey: 'drive' + actor,
      interfaceRevision: 2,
      bindingRevision: 2,
    },
    level,
  },
];

function offer(f, actor, seq, kind, ordinal, value) {
  equal(f.offer(actor, seq, kind, ordinal, value), queued);
}

function completed(report, expected) {
  equal([report.kind, report.reason], ['completed', 'none']);
  equal(report.attempts.map((a) => [a.order, a.participantId, a.kind, a.disposition]), expected);
  check(frozen(report), 'mutable scheduler report');
}

function pendingOrders(f, actor) {
  return f.scheduler.snapshot().seats[actor - 1].queued.map((entry) => entry.order);
}

function statusRoundTrip(id, expectedBytes) {
  const f = registryFixture(false);
  const route = routeFor(id);
  const body = statusBody(id);
  const expected = literalFrame(id);
  equal(expected.length, expectedBytes);
  const encoded = codecOk(encodeFrame(id, body, route, f.manifest, f.parse));
  equal(Array.from(encoded), Array.from(expected));
  const decoded = codecAccepted(
    decodeFrame(expected, route, f.manifest, f.parse),
    { messageId: id, body },
  );
  equal(f.handled, []);
  return decoded;
}

const register = [];
function scenario(id, name, action) {
  register.push({ id, name, action });
}

scenario('M001', 'Host local deferred receipt no submit', (route) => {
  const f = route();
  equal(f.receive('host-local', routeEnvelope(1, 1)), queued);
  equal(f.semanticCalls, []);
  equal(f.ledger.state().pending, []);
  equal(f.snapshot().inbox.length, 1);
  completed(f.pump(1), [[1, 1, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(1)]);
});
scenario('M002', 'Remote model deferred receipt no submit', (route) => {
  const f = route();
  equal(f.receive('remote-model', routeEnvelope(2, 1)), queued);
  equal(f.semanticCalls, []);
  equal(f.ledger.state(1).pending, []);
  completed(f.pump(1), [[1, 2, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(2)]);
});
scenario('M003', 'Same eligible boundary semantic parity', (route) => {
  const a = route();
  const b = route(true);
  for (const f of [a, b]) {
    offer(f, 1, 1);
    offer(f, 1, 2, 'held', 1);
    completed(f.pump(1), [
      [1, 1, 'discrete', 'accepted'],
      [2, 1, 'held', 'accepted'],
    ]);
    equal(f.semanticCalls, [semantic(1), set(1)]);
    equal(f.ledger.state().pending[0].mapping.correlationId, 1);
    equal(f.lease.slot().pending[0].correlationId, 2);
    equal(f.lease.slot().pending[0].earliestEligibleTick, 1);
  }
  equal(a.semanticCalls, b.semanticCalls);
  equal(a.admissions, b.admissions);
});
scenario('M004', 'Role swapped endpoint parity', (route) => {
  const a = route();
  const b = route(true);
  equal([a.endpointFor(1), b.endpointFor(1)], ['host-local', 'remote-model']);
  for (const f of [a, b]) {
    offer(f, 2, 1, 'discrete', 1, 'part22');
    offer(f, 1, 1, 'discrete', 1, 'part11');
    completed(f.pump(1), [
      [2, 1, 'discrete', 'accepted'],
      [1, 2, 'discrete', 'accepted'],
    ]);
    equal(f.semanticCalls, [semantic(1, 'part11'), semantic(2, 'part22')]);
  }
});
scenario('M005', 'Odd tick first configured seat', (route) => {
  const f = route();
  offer(f, 2, 1);
  offer(f, 1, 1);
  completed(f.pump(1), [[2, 1, 'discrete', 'accepted'], [1, 2, 'discrete', 'accepted']]);
});
scenario('M006', 'Even tick second configured seat', (route) => {
  const f = route();
  f.observeBoundary(1, 1);
  offer(f, 1, 1);
  offer(f, 2, 1);
  completed(f.pump(2), [[2, 2, 'discrete', 'accepted'], [1, 1, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(2), semantic(1)]);
  equal(f.ledger.state().pending[0].mapping.earliestEligibleTick, 2);
});
scenario('M007', 'Per seat causal FIFO', (route) => {
  const f = route();
  offer(f, 1, 1, 'discrete', 1, 'first');
  offer(f, 1, 2, 'discrete', 2, 'second');
  offer(f, 2, 1, 'discrete', 1, 'third');
  completed(f.pump(1), [
    [1, 1, 'discrete', 'accepted'],
    [3, 2, 'discrete', 'accepted'],
    [2, 1, 'discrete', 'accepted'],
  ]);
  equal(f.semanticCalls, [semantic(1, 'first'), semantic(2, 'third'), semantic(1, 'second')]);
});
scenario('M008', 'Later arrival waits next cutoff', (route) => {
  const f = route();
  offer(f, 1, 1);
  equal(f.begin(), { kind: 'ok', effect: 'sealed', cutoff: 1 });
  offer(f, 2, 1);
  completed(f.batch(1), [[1, 1, 'discrete', 'accepted']]);
  equal(f.end(), ok('ended'));
  equal(f.snapshot().inbox.length, 1);
  f.observeBoundary(1, 2);
  completed(f.pump(2), [[2, 2, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(1), semantic(2)]);
});
scenario('M009', 'Missing peer no artificial wait', (route) => {
  const f = route();
  f.routes[1].active = false;
  offer(f, 1, 1);
  completed(f.pump(1), [[1, 1, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(1)]);
});
scenario('M010', 'Host bypass absent', (route) => {
  const f = route();
  equal(f.receive('host-local', { ...routeEnvelope(1, 1), bypass: true }), deniedRoute('shape'));
  offer(f, 1, 1);
  equal(f.semanticCalls, []);
  equal(f.begin(), { kind: 'ok', effect: 'sealed', cutoff: 1 });
  equal(f.semanticCalls, []);
  equal(f.ledger.state().pending[0].custody, 'staged');
  completed(f.batch(1), [[1, 1, 'discrete', 'accepted']]);
  equal(f.end(), ok('ended'));
});
scenario('M011', 'Wrong endpoint no semantic call', (route) => {
  const f = route();
  equal(f.receive('foreign', routeEnvelope(1, 1)), deniedRoute('endpoint'));
  equal(f.snapshot().inbox, []);
  equal(f.semanticCalls, []);
  equal(f.ledger.state().highWater, 0);
});
scenario('M012', 'Claimed actor mismatch denied', (route) => {
  const f = route();
  equal(f.receive('host-local', routeEnvelope(2, 1)), deniedRoute('actor'));
  equal(f.routes.map((r) => r.next), [1, 1]);
  equal(f.semanticCalls, []);
});
scenario('M013', 'Stale route generation denied', (route) => {
  const f = route();
  f.routes[0].generation = 2;
  equal(f.receive('host-local', routeEnvelope(1, 1)), deniedRoute('route'));
  equal(f.snapshot().inbox, []);
  equal(f.semanticCalls, []);
});
scenario('M014', 'Stale action context denied', (route) => {
  const f = route();
  equal(f.receive('host-local', { ...routeEnvelope(1, 1), context: ref(99) }), deniedRoute('route'));
  equal(f.routes[0].next, 1);
  equal(f.semanticCalls, []);
});
scenario('M015', 'Inactive route denied', (route) => {
  const f = route();
  f.routes[0].active = false;
  equal(f.receive('host-local', routeEnvelope(1, 1)), deniedRoute('route'));
  offer(f, 2, 1);
  completed(f.pump(1), [[1, 2, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(2)]);
});
scenario('M016', 'Sequence gap fences continuity', (route) => {
  const f = route();
  equal(f.receive('host-local', routeEnvelope(1, 2)), heldRoute('sequence'));
  equal(f.routes[0].continuous, false);
  equal(f.receive('host-local', routeEnvelope(1, 1)), deniedRoute('route'));
  equal(f.semanticCalls, []);
  equal(f.snapshot().inbox, []);
});
scenario('M017', 'Duplicate envelope no second admission', (route) => {
  const f = route();
  offer(f, 1, 1);
  equal(f.offer(1, 1), deniedRoute('duplicate'));
  completed(f.pump(1), [[1, 1, 'discrete', 'accepted']]);
  offer(f, 1, 2, 'discrete', 1);
  f.observeBoundary(1, 2);
  completed(f.pump(2), []);
  equal(f.semanticCalls, [semantic(1)]);
  equal(f.ledger.state().highWater, 1);
});
scenario('M018', 'Owned envelope copy immutable', (route) => {
  const f = route();
  const input = routeEnvelope(1, 1);
  equal(f.receive('host-local', input), queued);
  const retained = f.snapshot().inbox[0];
  input.value = 'changed';
  input.participantId = 2;
  check(frozen(retained), 'mutable model receipt');
  equal(retained.envelope, routeEnvelope(1, 1));
  completed(f.pump(1), [[1, 1, 'discrete', 'accepted']]);
  equal(f.semanticCalls, [semantic(1)]);
});
scenario('M019', 'Malformed extra field denied', (route) => {
  const f = route();
  let reads = 0;
  const input = routeEnvelope(1, 1);
  Object.defineProperty(input, 'value', {
    enumerable: true,
    get() { reads++; return 'part21'; },
  });
  equal(f.receive('host-local', input), deniedRoute('shape'));
  equal(f.receive('host-local', { ...routeEnvelope(1, 1), priority: 'mandatory' }), deniedRoute('shape'));
  equal(reads, 0);
  equal(f.snapshot().inbox, []);
  equal(f.semanticCalls, []);
});
scenario('M020', 'Reentrant pump no nested call', (route) => {
  const f = route();
  const nested = [];
  f.env.onSubmit = () => nested.push(f.pump(1), f.batch(1), f.end());
  offer(f, 1, 1);
  completed(f.pump(1), [[1, 1, 'discrete', 'accepted']]);
  equal(nested, [deniedRoute('busy'), deniedRoute('busy'), deniedRoute('busy')]);
  equal(f.semanticCalls, [semantic(1)]);
});
scenario('M021', 'Ordinary budget symmetric', (route) => {
  const f = route();
  for (let i = 1; i <= 5; i++) {
    offer(f, 1, i);
    offer(f, 2, i);
  }
  const report = f.pump(1);
  equal(report.kind, 'completed');
  equal(report.attempts.map((a) => a.order), [1, 2, 3, 4, 5, 6, 7, 8]);
  equal(report.budgets.map((b) => [b.ordinaryAttempts, b.ordinaryUnits]), [[4, 4], [4, 4]]);
  equal(pendingOrders(f, 1), [9]);
  equal(pendingOrders(f, 2), [10]);
  equal(f.semanticCalls.length, 8);
});
scenario('M022', 'Release cannot overtake causal head', (route) => {
  const f = route();
  offer(f, 1, 1);
  offer(f, 1, 2, 'release', 1);
  offer(f, 2, 1);
  f.env.deferActor = 1;
  const result = f.pump(1);
  equal([result.kind, result.reason], ['held', 'requiredRelease']);
  equal(result.attempts.map((a) => [a.order, a.disposition]), [[1, 'deferred'], [3, 'accepted']]);
  equal(pendingOrders(f, 1), [1, 2]);
  equal(f.semanticCalls, [semantic(2)]);
});
scenario('M023', 'Required release hold before step', (route) => {
  const f = route();
  for (let i = 1; i <= 5; i++) offer(f, 1, i);
  offer(f, 1, 6, 'release', 1);
  const result = f.pump(1);
  equal([result.kind, result.reason], ['held', 'requiredRelease']);
  equal(result.attempts.map((a) => a.order), [1, 2, 3, 4]);
  equal(pendingOrders(f, 1), [5, 6]);
  equal(f.ledger.env.boundary.completedTick, 0);
  equal(f.lease.env.boundary.completedTick, 0);
  equal(f.pump(2), heldRoute('requiredRelease'));
  equal(f.semanticCalls.length, 4);
});
scenario('M024', 'Known deferred versus unknown admission', (route) => {
  const f = route();
  const g = route();
  offer(f, 1, 1);
  offer(g, 1, 1);
  f.env.deferActor = 1;
  g.ledger.env.mode = 'throw';
  const deferred = f.pump(1);
  const unknown = g.pump(1);
  equal([deferred.kind, deferred.attempts[0].disposition], ['completed', 'deferred']);
  equal([unknown.kind, unknown.reason], ['held', 'unknownAdmission']);
  equal(f.ledger.state().pending[0].custody, 'staged');
  equal(g.ledger.state().pending[0].custody, 'unknown');
  equal(f.semanticCalls, []);
  equal(g.semanticCalls, [semantic(1)]);
  equal(g.scheduler.snapshot().uncertain.order, 1);
});
scenario('M025', 'Ledger port exact semantic args', (route) => {
  const f = route();
  offer(f, 2, 1, 'discrete', 1, 'part22');
  completed(f.pump(1), [[1, 2, 'discrete', 'accepted']]);
  equal(f.ledger.calls, [[2, { kind: 'remove', payload: 'part22' }]]);
  equal(Object.keys(f.ledger.calls[0][1]).sort(), ['kind', 'payload']);
  check(frozen(f.ledger.calls[0][1]), 'mutable semantic record');
});
scenario('M026', 'Lease port exact semantic args', (route) => {
  const f = route();
  offer(f, 2, 1, 'held', 1);
  completed(f.pump(1), [[1, 2, 'held', 'accepted']]);
  equal(f.semanticCalls, [set(2)]);
  equal(f.lease.calls, [set(2)[1]]);
  check(frozen(f.lease.calls[0]), 'mutable lease command');
});
scenario('M027', 'Unknown submit no retry', (route) => {
  const f = route();
  offer(f, 1, 1);
  f.ledger.env.mode = 'malformed';
  const report = f.pump(1);
  equal([report.kind, report.reason], ['held', 'unknownAdmission']);
  equal(f.ledger.ledger.status(ledgerAddress(1, ledgerScope(1))), evidence(unknownFact()));
  equal(f.pump(2), heldRoute('unknownAdmission'));
  equal(f.semanticCalls, [semantic(1)]);
});
scenario('M028', 'Postcommit delivery retains known fact', () => {
  const f = ledgerFixture();
  f.submit(1);
  f.ownerCommit(1);
  f.capture(1);
  const retained = f.state().terminal[0];
  let delivered = 0;
  const fault = new Error('injected observer failure');
  let caught;
  try {
    const result = f.ledger.status(f.address(1));
    equal(result, evidence(terminalFact()));
    delivered++;
    throw fault;
  } catch (error) {
    caught = error;
  }
  check(caught === fault, 'wrong delivery failure');
  equal(delivered, 1);
  equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
  check(f.state().terminal[0] === retained, 'known commit lost');
  equal(f.calls.length, 1);
});
scenario('M029', 'Actual status request codec parity', () => {
  const decoded = statusRoundTrip(603, 252);
  equal(Object.keys(decoded.body.payload), ['commandRef']);
});
scenario('M030', 'Actual status unknown codec parity', () => {
  const decoded = statusRoundTrip(604, 298);
  equal(decoded.body.payload.evidence, { kind: 'authorityOutcomeUnknown' });
});
scenario('M031', 'Actual status preactive denied', () => {
  for (const id of [603, 604]) {
    for (const phase of ['recovering', 'inactive']) {
      const f = registryFixture(false);
      const route = routeFor(id, 1, { phase });
      codecReject(decodeFrame(literalFrame(id), route, f.manifest, f.parse), 'ineligibleRoute');
      codecReject(encodeFrame(id, statusBody(id), route, f.manifest, f.parse), 'ineligibleRoute');
      equal(f.trace, []);
      equal(f.handled, []);
    }
  }
});
scenario('M032', 'Actual input reservations remain disabled', () => {
  for (const id of [501, 502, 503, 605]) {
    const f = registryFixture(false);
    const route = routeFor(id);
    codecReject(decodeFrame(makeFrame(id, '{}'), route, f.manifest, f.parse), 'reservedType');
    codecReject(encodeFrame(id, {}, route, f.manifest, f.parse), 'reservedType');
    equal(f.trace, []);
    equal(f.handled, []);
  }
});

// DC11.5E2 — exact private owner markers and independent mandatory evidence.
const leaseMarkers = (f, index = 0) => {
  const slot = f.slot(index);
  return [slot.receivedRevision, slot.admittedRevision, slot.committed];
};
const marker = (revision, correlationId, tick, continuationRevision, outcome = 'applied') => ({
  revision, correlationId, boundary: boundary(tick, continuationRevision), outcome,
});
function commitFact(f, correlationId, tick, revision, patch = {}) {
  const fact = {
    binding: semanticBinding(f.primary),
    boundary: boundary(tick, revision),
    correlationId,
    outcome: 'applied',
    ...patch,
  };
  f.commits.set(f.primary.participantId + ':' + correlationId, fact);
}
function activeLease(owners) {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  f.commit(1, 'drive', 1, 2);
  return f;
}

scenario('M033', 'Grant revision zero not commit', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(leaseMarkers(f), [0, 0, null]);
  equal([f.slot().phase, f.slot().deadline, f.slot().possibleActive], ['offeredNeutral', null, false]);
  equal(f.slot().pending, []);
  equal(f.calls, []);
});
scenario('M034', 'First revision must be one', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(2, 1000), denied('stale'));
  equal(leaseMarkers(f), [0, 0, null]);
  equal(f.calls, []);
  equal(f.send(1, 1000), ok('accepted'));
  equal(leaseMarkers(f), [1, 1, null]);
});
scenario('M035', 'Later revision gap not cumulative', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  f.env.now = 1050;
  equal(f.send(4, 1050, 'brake'), ok('accepted'));
  equal(f.slot().pending.map((e) => [e.revision, e.correlationId]), [[1, 1], [4, 2]]);
  equal(leaseMarkers(f), [4, 4, null]);
  equal(f.send(3, 1050), denied('stale'));
  equal(f.send(2, 1050), denied('stale'));
  f.commit(1, 'drive', 1, 3);
  equal(leaseMarkers(f), [4, 4, marker(1, 1, 1, 3)]);
  f.commit(2, 'brake', 1, 3);
  equal(leaseMarkers(f), [4, 4, marker(4, 2, 1, 3)]);
  equal(f.calls.length, 2);
});
scenario('M036', 'Stale received marker not admitted', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  f.env.now = 1100;
  equal(f.send(1, 1000), denied('stale'));
  equal(leaseMarkers(f), [1, 0, null]);
  equal(f.slot().pending, []);
  equal(f.slot().deadline, null);
  equal(f.calls, []);
  equal(f.send(1, 1100), denied('stale'));
  equal(f.send(2, 1100), ok('accepted'));
  equal(leaseMarkers(f), [2, 2, null]);
});
scenario('M037', 'Accepted marker not committed', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  equal(leaseMarkers(f), [1, 1, null]);
  equal(f.slot().pending.map((e) => [e.revision, e.correlationId, e.earliestEligibleTick]), [[1, 1, 1]]);
  equal(f.controller.observeCommitted(f.primary, 1), { kind: 'held', reason: 'safety' });
  equal(leaseMarkers(f), [1, 1, null]);
  equal(f.env.boundary.completedTick, 0);
});
scenario('M038', 'Exact FIFO head commit required', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  equal(f.send(2, 1000, 'brake'), ok('accepted'));
  f.env.boundary = boundary(1, 3);
  commitFact(f, 2, 1, 3);
  const before = f.slot();
  equal(f.controller.observeCommitted(f.primary, 2), denied('stale'));
  equal(f.slot(), before);
  f.commit(1, 'drive', 1, 3);
  equal(f.slot().pending.map((e) => e.revision), [2]);
  f.commit(2, 'brake', 1, 3);
  equal(leaseMarkers(f), [2, 2, marker(2, 2, 1, 3)]);
});
scenario('M039', 'Wrong correlation no commit', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  f.env.boundary = boundary(1, 2);
  commitFact(f, 1, 1, 2, { correlationId: 99 });
  const before = f.slot();
  equal(f.controller.observeCommitted(f.primary, 99), denied('stale'));
  equal(f.controller.observeCommitted(f.primary, 1), { kind: 'held', reason: 'safety' });
  equal(f.slot(), before);
  f.commit(1, 'drive', 1, 2);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
});
scenario('M040', 'Wrong binding no commit', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  f.env.boundary = boundary(1, 2);
  for (const patch of [{ participantId: 2 }, { targetId: 99 }, { bindingRevision: 3 }]) {
    commitFact(f, 1, 1, 2, { binding: { ...semanticBinding(f.primary), ...patch } });
    equal(f.controller.observeCommitted(f.primary, 1), { kind: 'held', reason: 'safety' });
    equal(leaseMarkers(f), [1, 1, null]);
    equal(f.slot().pending.length, 1);
  }
  f.commit(1, 'drive', 1, 2);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
});
scenario('M041', 'Wrong owner boundary no commit', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  f.env.boundary = boundary(1, 2);
  for (const bad of [
    { ...boundary(1, 2), incarnation: ref(99) },
    { ...boundary(1, 2), timeline: 2 },
    boundary(2, 2),
    boundary(1, 3),
  ]) {
    commitFact(f, 1, 1, 2, { boundary: bad });
    equal(f.controller.observeCommitted(f.primary, 1), { kind: 'held', reason: 'safety' });
    equal(leaseMarkers(f), [1, 1, null]);
    equal(f.slot().pending.length, 1);
  }
  f.commit(1, 'drive', 1, 2);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
});
scenario('M042', 'Exact commit original revision', (_route, owners) => {
  const f = activeLease(owners);
  f.env.now = 1050;
  equal(f.send(7, 1050, 'brake'), ok('accepted'));
  f.commit(2, 'brake', 2, 4);
  equal(leaseMarkers(f), [7, 7, marker(7, 2, 2, 4)]);
  check(frozen(f.slot().committed), 'mutable exact marker');
  equal(f.slot().pending, []);
});
scenario('M043', 'Execution rejected not neutral', (_route, owners) => {
  const f = activeLease(owners);
  equal(f.controller.release(release(f.primary, ref(100), 2)), ok('accepted'));
  f.commit(2, 'drive', 2, 4, f.primary, 'executionRejected');
  equal(leaseMarkers(f), [2, 2, marker(2, 2, 2, 4, 'executionRejected')]);
  equal([f.slot().phase, f.slot().possibleActive], ['fenced', true]);
  equal(f.controller.checkExpiry(), { kind: 'held', reason: 'safety' });
});
scenario('M044', 'Equivalent refresh no new admission', (_route, owners) => {
  const f = activeLease(owners);
  f.env.now = 1050;
  equal(f.send(2, 1050), ok('renewed'));
  equal(leaseMarkers(f), [2, 1, marker(1, 1, 1, 2)]);
  equal(f.slot().deadline, 1300);
  equal(f.calls.length, 1);
  equal(f.slot().pending, []);
});
scenario('M045', 'Equivalent refresh no new commit', (_route, owners) => {
  const f = activeLease(owners);
  const committed = f.slot().committed;
  for (const [revision, at] of [[4, 1050], [8, 1100]]) {
    f.env.now = at;
    equal(f.send(revision, at), ok('renewed'));
    equal(leaseMarkers(f), [revision, 1, marker(1, 1, 1, 2)]);
    check(f.slot().committed === committed, 'refresh replaced exact commit');
  }
  equal(f.controller.observeCommitted(f.primary, 1), denied('stale'));
  equal(f.calls.length, 1);
  equal(f.env.boundary.completedTick, 1);
});
scenario('M046', 'Release acceptance not neutral proof', (_route, owners) => {
  const f = activeLease(owners);
  equal(f.controller.release(release(f.primary, ref(100), 2)), ok('accepted'));
  equal(leaseMarkers(f), [2, 2, marker(1, 1, 1, 2)]);
  equal(f.slot().pending.map((e) => [e.revision, e.correlationId, e.command.kind]), [[2, 2, 'release']]);
  equal([f.slot().phase, f.slot().possibleActive], ['fenced', true]);
  equal(f.controller.checkExpiry(), { kind: 'held', reason: 'safety' });
  f.commit(2, 'coast', 2, 4);
  equal(leaseMarkers(f), [2, 2, marker(2, 2, 2, 4)]);
  equal(f.slot().possibleActive, false);
});
scenario('M047', 'Revocation fence not neutral proof', (_route, owners) => {
  const f = activeLease(owners);
  equal(f.controller.fence(f.primary, 'revoked'), ok('fenced'));
  equal([f.slot().phase, f.slot().fenceReason, f.slot().possibleActive], ['fenced', 'revoked', true]);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
  equal(f.controller.checkExpiry(), { kind: 'held', reason: 'safety' });
  equal(f.controller.grant(f.primary), { kind: 'held', reason: 'safety' });
  equal(f.calls.length, 1);
});
scenario('M048', 'Old lease cannot reactivate', (_route, owners) => {
  const f = activeLease(owners);
  equal(f.controller.release(release(f.primary, ref(100), 2)), ok('accepted'));
  f.commit(2, 'coast', 2, 4);
  f.grant(f.primary, ref(101));
  equal(f.send(3, 1000), denied('stale'));
  equal(leaseMarkers(f), [0, 0, null]);
  equal(f.slot().leaseRef, ref(101));
  equal(f.send(1, 1000, 'drive', f.primary, ref(101)), ok('accepted'));
  equal(f.slot().pending.map((e) => [e.leaseRef, e.revision, e.correlationId]), [[ref(101), 1, 3]]);
});
scenario('M049', 'Missing later observation retains commit', (_route, owners) => {
  const f = activeLease(owners);
  const prior = f.slot().committed;
  f.env.now = 1050;
  equal(f.send(2, 1050, 'brake'), ok('accepted'));
  equal(f.controller.observeCommitted(f.primary, 2), { kind: 'held', reason: 'safety' });
  equal(leaseMarkers(f), [2, 2, marker(1, 1, 1, 2)]);
  check(f.slot().committed === prior, 'lost known commit');
  equal(f.slot().pending.map((e) => [e.revision, e.correlationId]), [[2, 2]]);
});
scenario('M050', 'Foreign scope marker isolated', (_route, owners) => {
  const a = scope(1, 1);
  const b = scope(2, 2);
  const f = owners.lease([a, b]);
  f.grant(a, ref(100));
  f.grant(b, ref(101));
  equal(f.send(1, 1000), ok('accepted'));
  const other = f.slot(1);
  equal(f.controller.observeCommitted(b, 1), denied('stale'));
  equal(f.controller.observeCommitted({ ...a, bindingRevision: 9 }, 1), denied('unknownScope'));
  f.commit(1, 'drive', 1, 2);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
  equal(f.slot(1), other);
  equal(leaseMarkers(f, 1), [0, 0, null]);
});
scenario('M051', 'Discrete receipt capacity before submit', (_route, owners) => {
  const f = owners.ledger();
  const g = owners.ledger();
  const n = 2048 - reservedTerminalBytes(0);
  check(n > 0 && n < 2048, 'bad independent terminal size');
  equal(reservedTerminalBytes(n), 2048);
  f.reserve(1, 1000, 'x'.repeat(n));
  f.dispatch(1);
  equal(f.calls.length, 1);
  g.reserve(1, 1000, 'x'.repeat(n + 1));
  const pending = g.state().pending[0];
  equal(g.ledger.dispatch(g.address(1)), { kind: 'held', reason: 'receiptCapacity' });
  equal(g.calls, []);
  equal(g.state().unresolvedRef, g.address(1).ref);
  check(g.state().pending[0] === pending, 'pre-effect custody replaced');
  equal(g.state().terminal, []);
  equal(g.state().fenced, true);
});
scenario('M052', 'Discrete unknown admission retains custody', (_route, owners) => {
  for (const mode of ['throw', 'malformed']) {
    const f = owners.ledger();
    f.reserve(1);
    f.env.mode = mode;
    equal(f.ledger.dispatch(f.address(1)), { kind: 'held', reason: 'unknownAdmission' });
    const retained = f.state().pending[0];
    equal([retained.custody, retained.mapping], ['unknown', null]);
    equal(f.ledger.status(f.address(1)), evidence(unknownFact()));
    equal(f.ledger.dispatch(f.address(1)), evidence(unknownFact()));
    check(f.state().pending[0] === retained, 'unknown custody replaced');
    equal(f.calls.length, 1);
  }
});
scenario('M053', 'Duplicate status no owner submit', (_route, owners) => {
  const f = owners.ledger();
  f.submit(1);
  f.ownerCommit(1);
  f.capture(1);
  equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('terminalReaction'));
  for (let i = 0; i < 3; i++) {
    equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('unchanged'));
  }
  equal(f.ledger.mergeObserved(f.address(1), unknownFact()), ok('unchanged'));
  equal(f.state().terminal[0].observation.terminalReactions, 1);
  equal(f.calls.length, 1);
});
scenario('M054', 'Retired detail not retry permission', (_route, owners) => {
  const f = owners.ledger();
  f.submit(1);
  f.ownerCommit(1);
  f.capture(1);
  f.env.now = 121000;
  equal(f.ledger.maintenance(), ok('unchanged'));
  equal(f.state().terminal, []);
  equal(f.state().highWater, 1);
  equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
  equal(f.ledger.reserve(f.offer(1)), evidence(retiredFact()));
  equal(f.ledger.dispatch(f.address(1)), evidence(retiredFact()));
  equal(f.calls.length, 1);
});
scenario('M055', 'Accepted custody survives fence', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  equal(f.send(1, 1000), ok('accepted'));
  const accepted = f.slot().pending[0];
  equal(f.controller.fence(f.primary, 'interrupted'), ok('fenced'));
  equal(f.slot().phase, 'fenced');
  equal(f.slot().possibleActive, true);
  check(f.slot().pending[0] === accepted, 'accepted custody discarded');
  equal(f.send(2, 1000), denied('stale'));
  equal(leaseMarkers(f), [1, 1, null]);
  f.commit(1, 'drive', 1, 2);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
  equal(f.slot().phase, 'fenced');
  equal(f.calls.length, 1);
});
scenario('M056', 'Mandatory evidence distinct from ledger eviction', (_route, owners) => {
  const f = owners.ledger();
  const q = capacityFixture();
  f.submit(1);
  f.ownerCommit(1);
  f.capture(1);
  equal(q.retainCommit(1, { revision: 1, tick: 1, outcome: 'applied' }), { kind: 'retained' });
  equal(q.reserve(capacityRequest(1, 'committedResult', 1, 512)), { kind: 'reserved', id: 1 });
  equal(q.prepare(1, 512), { kind: 'prepared', id: 1 });
  equal(q.offer(1), { kind: 'offered', id: 1, sequence: 1 });
  equal(q.unresolved(1), { kind: 'unresolved', id: 1 });
  const before = q.snapshot();
  f.env.now = 121000;
  equal(f.ledger.maintenance(), ok('unchanged'));
  equal(f.state().terminal, []);
  equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
  equal(q.snapshot(), before);
  equal([before.bytes, before.units, before.entries[0].state], [512, 1, 'unresolved']);
  equal(q.settle(1, 1, 1), { kind: 'settled', id: 1 });
  equal([q.snapshot().bytes, q.snapshot().units], [0, 0]);
  equal(q.snapshot().committed[0], { revision: 1, tick: 1, outcome: 'applied' });
});

// Partial register intentionally fails the final expected-count gate until
// M057–M096 are present. No qualification host is introduced in this packet.
export function run() {
  const cases = [];
  const failures = [];
  for (const { id, name, action } of register) {
    const cleanups = [];
    function route(swapped) {
      const f = routeFixture(swapped);
      cleanups.push(f.cleanup);
      return f;
    }
    const owners = {
      lease(scopes) {
        const f = leaseFixture(scopes);
        cleanups.push(() => f.controller.dispose());
        return f;
      },
      ledger(scopes) {
        const f = ledgerFixture(scopes);
        cleanups.push(() => f.ledger.dispose());
        return f;
      },
    };
    const errors = [];
    try {
      action(route, owners);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    } finally {
      for (const cleanup of cleanups.reverse()) {
        try {
          cleanup();
        } catch (error) {
          errors.push('cleanup: ' + (error instanceof Error ? error.message : String(error)));
        }
      }
    }
    cases.push({ id, name, pass: errors.length === 0 });
    if (errors.length) failures.push({ id, message: errors.join('; ') });
  }
  check(cases.length === 96 && new Set(cases.map((item) => item.id)).size === 96, 'case register incomplete');
  return { cases, failures };
}
