// DC11.5E1–E4 — complete frozen Match oracle register M001–M096.
// Actual private Match/codec methods and separate conditional route/capacity models.
import * as fc from 'fast-check';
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
  observationFixture,
  observationStamp,
  localElapsed,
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
  equal(
    report.attempts.map((a) => [a.order, a.participantId, a.kind, a.disposition]),
    expected,
  );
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
  const decoded = codecAccepted(decodeFrame(expected, route, f.manifest, f.parse), {
    messageId: id,
    body,
  });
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
  completed(f.pump(1), [
    [2, 1, 'discrete', 'accepted'],
    [1, 2, 'discrete', 'accepted'],
  ]);
});
scenario('M006', 'Even tick second configured seat', (route) => {
  const f = route();
  f.observeBoundary(1, 1);
  offer(f, 1, 1);
  offer(f, 2, 1);
  completed(f.pump(2), [
    [2, 2, 'discrete', 'accepted'],
    [1, 1, 'discrete', 'accepted'],
  ]);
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
  equal(
    f.routes.map((r) => r.next),
    [1, 1],
  );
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
  equal(
    f.receive('host-local', { ...routeEnvelope(1, 1), context: ref(99) }),
    deniedRoute('route'),
  );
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
    get() {
      reads++;
      return 'part21';
    },
  });
  equal(f.receive('host-local', input), deniedRoute('shape'));
  equal(
    f.receive('host-local', { ...routeEnvelope(1, 1), priority: 'mandatory' }),
    deniedRoute('shape'),
  );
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
  equal(
    report.attempts.map((a) => a.order),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  equal(
    report.budgets.map((b) => [b.ordinaryAttempts, b.ordinaryUnits]),
    [
      [4, 4],
      [4, 4],
    ],
  );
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
  equal(
    result.attempts.map((a) => [a.order, a.disposition]),
    [
      [1, 'deferred'],
      [3, 'accepted'],
    ],
  );
  equal(pendingOrders(f, 1), [1, 2]);
  equal(f.semanticCalls, [semantic(2)]);
});
scenario('M023', 'Required release hold before step', (route) => {
  const f = route();
  for (let i = 1; i <= 5; i++) offer(f, 1, i);
  offer(f, 1, 6, 'release', 1);
  const result = f.pump(1);
  equal([result.kind, result.reason], ['held', 'requiredRelease']);
  equal(
    result.attempts.map((a) => a.order),
    [1, 2, 3, 4],
  );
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
  revision,
  correlationId,
  boundary: boundary(tick, continuationRevision),
  outcome,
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
  equal(
    [f.slot().phase, f.slot().deadline, f.slot().possibleActive],
    ['offeredNeutral', null, false],
  );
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
  equal(
    f.slot().pending.map((e) => [e.revision, e.correlationId]),
    [
      [1, 1],
      [4, 2],
    ],
  );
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
  equal(
    f.slot().pending.map((e) => [e.revision, e.correlationId, e.earliestEligibleTick]),
    [[1, 1, 1]],
  );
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
  equal(
    f.slot().pending.map((e) => e.revision),
    [2],
  );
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
  for (const [revision, at] of [
    [4, 1050],
    [8, 1100],
  ]) {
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
  equal(
    f.slot().pending.map((e) => [e.revision, e.correlationId, e.command.kind]),
    [[2, 2, 'release']],
  );
  equal([f.slot().phase, f.slot().possibleActive], ['fenced', true]);
  equal(f.controller.checkExpiry(), { kind: 'held', reason: 'safety' });
  f.commit(2, 'coast', 2, 4);
  equal(leaseMarkers(f), [2, 2, marker(2, 2, 2, 4)]);
  equal(f.slot().possibleActive, false);
});
scenario('M047', 'Revocation fence not neutral proof', (_route, owners) => {
  const f = activeLease(owners);
  equal(f.controller.fence(f.primary, 'revoked'), ok('fenced'));
  equal(
    [f.slot().phase, f.slot().fenceReason, f.slot().possibleActive],
    ['fenced', 'revoked', true],
  );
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
  equal(
    f.slot().pending.map((e) => [e.leaseRef, e.revision, e.correlationId]),
    [[ref(101), 1, 3]],
  );
});
scenario('M049', 'Missing later observation retains commit', (_route, owners) => {
  const f = activeLease(owners);
  const prior = f.slot().committed;
  f.env.now = 1050;
  equal(f.send(2, 1050, 'brake'), ok('accepted'));
  equal(f.controller.observeCommitted(f.primary, 2), { kind: 'held', reason: 'safety' });
  equal(leaseMarkers(f), [2, 2, marker(1, 1, 1, 2)]);
  check(f.slot().committed === prior, 'lost known commit');
  equal(
    f.slot().pending.map((e) => [e.revision, e.correlationId]),
    [[2, 2]],
  );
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

// DC11.5E3 — independent literal capacity oracles; no live queue or wire claim.
function reserveReceipt(q, actor, kind, revision, bytes, expectedId) {
  equal(q.reserve(capacityRequest(actor, kind, revision, bytes)), {
    kind: 'reserved',
    id: expectedId,
  });
}
function fillReceipts(q, kind, count, bytes, offset = 0, actor = 1) {
  for (let i = 1; i <= count; i++) reserveReceipt(q, actor, kind, i, bytes, offset + i);
}
function capacityTotals(q, expected) {
  const s = q.snapshot();
  equal([s.bytes, s.units, s.ordinaryBytes, s.ordinaryUnits], expected);
  // Recount from retained records independently of the model's counters.
  const optional = s.entries.filter((e) => ['ordinary', 'bulk', 'optionalStatus'].includes(e.kind));
  equal(
    [
      s.entries.reduce((n, e) => n + e.charge, 0),
      s.entries.length,
      optional.reduce((n, e) => n + e.charge, 0),
      optional.length,
    ],
    expected,
  );
  check(frozen(s), 'mutable capacity snapshot');
  equal(new Set(s.entries.map((e) => e.id)).size, s.entries.length);
}
function preparedReceipt(q, kind, bytes = 512, actor = 1, revision = 1, id = 1) {
  reserveReceipt(q, actor, kind, revision, bytes, id);
  equal(q.prepare(id, bytes), { kind: 'prepared', id });
}
function nonreplaceable(kind) {
  const q = capacityFixture();
  preparedReceipt(q, kind);
  const prior = q.snapshot();
  equal(q.coalesce(1, 2, 256, true), deniedRoute('replacement'));
  equal(q.reserve(capacityRequest(1, kind, 1, 128)), deniedRoute('duplicate'));
  equal(q.snapshot(), prior);
  reserveReceipt(q, 1, kind, 2, 128, 2);
  capacityTotals(q, [640, 2, 0, 0]);
  equal(q.prepare(2, 128), { kind: 'prepared', id: 2 });
  equal(q.offer(2), deniedRoute('causalHead'));
  equal(q.offer(1), { kind: 'offered', id: 1, sequence: 1 });
  equal(q.settle(1, 1, 1), { kind: 'settled', id: 1 });
  equal(q.offer(2), { kind: 'offered', id: 2, sequence: 2 });
  capacityTotals(q, [128, 1, 0, 0]);
}
scenario('M057', 'Outbound ordinary bytes exact cap', () => {
  const q = capacityFixture('outbound');
  fillReceipts(q, 'ordinary', 27, 8192);
  reserveReceipt(q, 1, 'ordinary', 28, 8191, 28);
  capacityTotals(q, [229375, 28, 229375, 28]);
  const prior = q.snapshot();
  equal(q.reserve(capacityRequest(1, 'ordinary', 29, 12)), deniedRoute('capacity'));
  equal(q.snapshot(), prior);
  const exact = capacityFixture('outbound');
  fillReceipts(exact, 'ordinary', 28, 8192);
  capacityTotals(exact, [229376, 28, 229376, 28]);
  equal(exact.reserve(capacityRequest(1, 'ordinary', 29, 12)), deniedRoute('capacity'));
  capacityTotals(exact, [229376, 28, 229376, 28]);
});
scenario('M058', 'Outbound ordinary count exact cap', () => {
  const q = capacityFixture('outbound');
  fillReceipts(q, 'ordinary', 224, 12);
  capacityTotals(q, [2688, 224, 2688, 224]);
  const prior = q.snapshot();
  equal(q.reserve(capacityRequest(2, 'ordinary', 1, 12)), deniedRoute('capacity'));
  equal(q.snapshot(), prior);
  reserveReceipt(q, 2, 'grant', 1, 12, 225);
  capacityTotals(q, [2700, 225, 2688, 224]);
});
scenario('M059', 'Ingress ordinary bytes exact cap', () => {
  const q = capacityFixture('ingress');
  fillReceipts(q, 'ordinary', 14, 8192);
  capacityTotals(q, [114688, 14, 114688, 14]);
  const prior = q.snapshot();
  equal(q.reserve(capacityRequest(2, 'ordinary', 1, 12)), deniedRoute('capacity'));
  equal(q.snapshot(), prior);
  reserveReceipt(q, 2, 'grant', 1, 12, 15);
  capacityTotals(q, [114700, 15, 114688, 14]);
});
scenario('M060', 'Ingress ordinary count exact cap', () => {
  const q = capacityFixture('ingress');
  fillReceipts(q, 'ordinary', 112, 12);
  capacityTotals(q, [1344, 112, 1344, 112]);
  equal(q.reserve(capacityRequest(2, 'ordinary', 1, 12)), deniedRoute('capacity'));
  reserveReceipt(q, 2, 'grant', 1, 12, 113);
  capacityTotals(q, [1356, 113, 1344, 112]);
});
scenario('M061', 'Outbound mandatory reserve inside total', () => {
  const bytes = capacityFixture('outbound');
  fillReceipts(bytes, 'ordinary', 28, 8192);
  fillReceipts(bytes, 'grant', 16, 2048, 28);
  capacityTotals(bytes, [262144, 44, 229376, 28]);
  equal(bytes.reserve(capacityRequest(2, 'revoke', 1, 12)), heldRoute('receiptCapacity'));
  capacityTotals(bytes, [262144, 44, 229376, 28]);
  const units = capacityFixture('outbound');
  fillReceipts(units, 'ordinary', 224, 12);
  fillReceipts(units, 'grant', 32, 12, 224);
  capacityTotals(units, [3072, 256, 2688, 224]);
  equal(units.reserve(capacityRequest(2, 'revoke', 1, 12)), heldRoute('receiptCapacity'));
  capacityTotals(units, [3072, 256, 2688, 224]);
});
scenario('M062', 'Ingress mandatory reserve inside total', () => {
  const bytes = capacityFixture('ingress');
  fillReceipts(bytes, 'ordinary', 14, 8192);
  fillReceipts(bytes, 'revoke', 8, 2048, 14);
  capacityTotals(bytes, [131072, 22, 114688, 14]);
  equal(bytes.reserve(capacityRequest(2, 'grant', 1, 12)), heldRoute('receiptCapacity'));
  capacityTotals(bytes, [131072, 22, 114688, 14]);
  const units = capacityFixture('ingress');
  fillReceipts(units, 'ordinary', 112, 12);
  fillReceipts(units, 'revoke', 16, 12, 112);
  capacityTotals(units, [1536, 128, 1344, 112]);
  equal(units.reserve(capacityRequest(2, 'grant', 1, 12)), heldRoute('receiptCapacity'));
  capacityTotals(units, [1536, 128, 1344, 112]);
});
scenario('M063', 'Mandatory may use spare ordinary capacity', () => {
  const q = capacityFixture('outbound');
  fillReceipts(q, 'grant', 33, 2048);
  capacityTotals(q, [67584, 33, 0, 0]);
  fillReceipts(q, 'ordinary', 23, 8192, 33);
  capacityTotals(q, [256000, 56, 188416, 23]);
  equal(q.reserve(capacityRequest(1, 'ordinary', 24, 8192)), deniedRoute('capacity'));
  reserveReceipt(q, 1, 'ordinary', 24, 6144, 57);
  capacityTotals(q, [262144, 57, 194560, 24]);
});
scenario('M064', 'Mandatory total cap never exceeded', () => {
  for (const [direction, byteCount, unitCount, total] of [
    ['outbound', 32, 256, 262144],
    ['ingress', 16, 128, 131072],
  ]) {
    const bytes = capacityFixture(direction);
    fillReceipts(bytes, 'committedResult', byteCount, 8192);
    equal(bytes.reserve(capacityRequest(2, 'releaseOutcome', 1, 12)), heldRoute('receiptCapacity'));
    capacityTotals(bytes, [total, byteCount, 0, 0]);
    const units = capacityFixture(direction);
    fillReceipts(units, 'grant', unitCount, 12);
    equal(units.reserve(capacityRequest(2, 'revoke', 1, 12)), heldRoute('receiptCapacity'));
    capacityTotals(units, [unitCount * 12, unitCount, 0, 0]);
  }
});
scenario('M065', 'Atomic byte and count reservation', () => {
  const q = capacityFixture('ingress');
  fillReceipts(q, 'ordinary', 13, 8192);
  reserveReceipt(q, 1, 'ordinary', 14, 4096, 14);
  const prior = q.snapshot();
  equal(q.reserve(capacityRequest(2, 'ordinary', 1, 4097)), deniedRoute('capacity'));
  equal(q.snapshot(), prior);
  reserveReceipt(q, 2, 'ordinary', 1, 4096, 15);
  capacityTotals(q, [114688, 15, 114688, 15]);
  const count = capacityFixture('ingress');
  fillReceipts(count, 'ordinary', 112, 12);
  const before = count.snapshot();
  equal(count.reserve(capacityRequest(2, 'ordinary', 1, 8192)), deniedRoute('capacity'));
  equal(count.snapshot(), before);
  reserveReceipt(count, 2, 'grant', 1, 2048, 113);
  capacityTotals(count, [3392, 113, 1344, 112]);
});
scenario('M066', 'Unknown size reserve maximum', () => {
  const q = capacityFixture();
  reserveReceipt(q, 1, 'grant', 1, null, 1);
  reserveReceipt(q, 1, 'optionalStatus', 1, null, 2);
  reserveReceipt(q, 2, 'committedResult', 1, null, 3);
  reserveReceipt(q, 2, 'bulk', 1, null, 4);
  capacityTotals(q, [16384, 4, 6144, 2]);
  equal(
    q.snapshot().entries.map((e) => [e.charge, e.state]),
    [
      [2048, 'reserved'],
      [2048, 'reserved'],
      [8192, 'reserved'],
      [4096, 'reserved'],
    ],
  );
  equal(q.snapshot().copies, 0);
});
scenario('M067', 'Validated size shrink once', () => {
  const q = capacityFixture();
  reserveReceipt(q, 1, 'grant', 1, null, 1);
  equal(q.prepare(1, 512), { kind: 'prepared', id: 1 });
  capacityTotals(q, [512, 1, 0, 0]);
  const prior = q.snapshot();
  equal(q.prepare(1, 256), deniedRoute('state'));
  equal(q.prepare(1, 2048), deniedRoute('state'));
  equal(q.snapshot(), prior);
  equal(prior.copies, 1);
});
scenario('M068', 'Declared oversize denied before copy', () => {
  const q = capacityFixture();
  const prior = q.snapshot();
  for (const bytes of [2049, 11, 0, -1, 12.5, Infinity, NaN, Number.MAX_SAFE_INTEGER]) {
    equal(q.reserve(capacityRequest(1, 'grant', 1, bytes)), deniedRoute('shape'));
  }
  equal(q.snapshot(), prior);
  reserveReceipt(q, 1, 'grant', 1, null, 1);
  equal(q.prepare(1, 2049), heldRoute('receiptCapacity'));
  capacityTotals(q, [2048, 1, 0, 0]);
  equal(q.snapshot().copies, 0);
});
scenario('M069', 'Untrusted priority cannot borrow reserve', () => {
  const q = capacityFixture();
  fillReceipts(q, 'ordinary', 28, 8192);
  const before = q.snapshot();
  equal(
    q.reserve({ ...capacityRequest(2, 'ordinary', 1, 12), mandatory: true }),
    deniedRoute('shape'),
  );
  equal(
    q.reserve({ ...capacityRequest(2, 'ordinary', 1, 12), priority: 'P0' }),
    deniedRoute('shape'),
  );
  equal(q.reserve(capacityRequest(2, 'P0', 1, 12)), deniedRoute('shape'));
  equal(q.reserve(capacityRequest(2, 'optionalStatus', 1, 12)), deniedRoute('capacity'));
  equal(q.snapshot(), before);
  reserveReceipt(q, 2, 'grant', 1, 12, 29);
  capacityTotals(q, [229388, 29, 229376, 28]);
});
scenario('M070', 'Mandatory grant nonreplaceable', () => {
  nonreplaceable('grant');
});
scenario('M071', 'Mandatory revoke nonreplaceable', () => {
  nonreplaceable('revoke');
});
scenario('M072', 'Required release outcome nonreplaceable', () => {
  nonreplaceable('releaseOutcome');
});
scenario('M073', 'Optional unsent approved coalescing', () => {
  const q = capacityFixture();
  preparedReceipt(q, 'optionalStatus', 512);
  const original = q.snapshot();
  equal(q.coalesce(1, 2, 1024), deniedRoute('replacement'));
  equal(q.coalesce(1, 1, 1024, true), deniedRoute('replacement'));
  equal(q.snapshot(), original);
  equal(q.coalesce(1, 3, 1024, true), { kind: 'coalesced', id: 1 });
  capacityTotals(q, [1024, 1, 1024, 1]);
  equal(q.snapshot().entries[0], {
    id: 1,
    actor: 1,
    kind: 'optionalStatus',
    revision: 3,
    mandatory: false,
    charge: 1024,
    at: 1000,
    state: 'prepared',
    sequence: null,
  });
  equal(original.entries[0].revision, 1);
  equal(q.snapshot().copies, 2);
  reserveReceipt(q, 1, 'optionalStatus', 5, 12, 2);
  equal(q.coalesce(1, 5, 512, true), deniedRoute('replacement'));
  capacityTotals(q, [1036, 2, 1036, 2]);
});
scenario('M074', 'Assigned sequence no replacement', () => {
  const q = capacityFixture();
  preparedReceipt(q, 'optionalStatus');
  equal(q.offer(1), { kind: 'offered', id: 1, sequence: 1 });
  const offered = q.snapshot();
  equal(q.coalesce(1, 2, 128, true), deniedRoute('replacement'));
  equal(q.snapshot(), offered);
  equal(q.unresolved(1), { kind: 'unresolved', id: 1 });
  const unresolved = q.snapshot();
  equal(q.coalesce(1, 2, 128, true), deniedRoute('replacement'));
  equal(q.snapshot(), unresolved);
  capacityTotals(q, [512, 1, 512, 1]);
});
scenario('M075', 'Unresolved offer retains charge', () => {
  const q = capacityFixture();
  preparedReceipt(q, 'grant');
  equal(q.offer(1), { kind: 'offered', id: 1, sequence: 1 });
  equal(q.unresolved(1), { kind: 'unresolved', id: 1 });
  preparedReceipt(q, 'revoke', 256, 1, 2, 2);
  preparedReceipt(q, 'grant', 128, 2, 1, 3);
  equal(q.offer(1), deniedRoute('state'));
  equal(q.offer(2), deniedRoute('causalHead'));
  equal(q.offer(3), { kind: 'offered', id: 3, sequence: 1 });
  capacityTotals(q, [896, 3, 0, 0]);
  equal(
    q.snapshot().entries.map((e) => e.state),
    ['unresolved', 'prepared', 'offered'],
  );
});
scenario('M076', 'Timeout not actual release', () => {
  const q = capacityFixture();
  preparedReceipt(q, 'releaseOutcome');
  equal(q.offer(1), { kind: 'offered', id: 1, sequence: 1 });
  equal(q.unresolved(1), { kind: 'unresolved', id: 1 });
  equal(q.checkAge(1249), { kind: 'unchanged' });
  equal(q.checkAge(1250), heldRoute('mandatoryAge'));
  capacityTotals(q, [512, 1, 0, 0]);
  equal(q.snapshot().entries[0].state, 'unresolved');
  equal(q.reserve(capacityRequest(1, 'grant', 2, 12, 1250)), heldRoute('mandatoryAge'));
  equal(q.settle(1, 1, 1), { kind: 'settled', id: 1 });
  capacityTotals(q, [0, 0, 0, 0]);
  equal(q.snapshot().fault, 'mandatoryAge');
});
scenario('M077', 'Exact settlement releases once', () => {
  const q = capacityFixture();
  preparedReceipt(q, 'grant');
  equal(q.settle(1, 1, 1), deniedRoute('settlement'));
  equal(q.offer(1), { kind: 'offered', id: 1, sequence: 1 });
  equal(q.unresolved(1), { kind: 'unresolved', id: 1 });
  const before = q.snapshot();
  for (const args of [
    [99, 1, 1],
    [1, 2, 1],
    [1, 1, 2],
  ])
    equal(q.settle(...args), deniedRoute('settlement'));
  equal(q.snapshot(), before);
  equal(q.settle(1, 1, 1), { kind: 'settled', id: 1 });
  equal(q.settle(1, 1, 1), deniedRoute('settlement'));
  capacityTotals(q, [0, 0, 0, 0]);
  preparedReceipt(q, 'revoke', 128, 1, 2, 2);
  equal(q.offer(2), { kind: 'offered', id: 2, sequence: 2 });
  equal(q.settle(1, 1, 1), deniedRoute('settlement'));
  capacityTotals(q, [128, 1, 0, 0]);
});
scenario('M078', 'Mandatory saturation faults before effect', () => {
  const control = capacityFixture('ingress');
  let effects = 0;
  equal(
    control.beforeEffect(capacityRequest(1, 'grant', 1, 2048), () => effects++),
    { kind: 'reserved', id: 1 },
  );
  equal(effects, 1);
  equal(control.snapshot().effects, 1);
  capacityTotals(control, [2048, 1, 0, 0]);
  const q = capacityFixture('ingress');
  fillReceipts(q, 'committedResult', 16, 8192);
  equal(
    q.beforeEffect(capacityRequest(2, 'releaseOutcome', 1, 12), () => effects++),
    heldRoute('receiptCapacity'),
  );
  equal(effects, 1);
  equal(q.snapshot().effects, 0);
  capacityTotals(q, [131072, 16, 0, 0]);
});
scenario('M079', 'Posteffect pressure preserves known result', () => {
  const q = capacityFixture();
  const fact = { revision: 7, tick: 3, outcome: 'applied' };
  fillReceipts(q, 'committedResult', 32, 8192);
  equal(q.retainCommit(2, fact), { kind: 'retained' });
  fact.outcome = 'executionRejected';
  equal(q.reserve(capacityRequest(2, 'releaseOutcome', 7, 12)), heldRoute('receiptCapacity'));
  equal(q.snapshot().committed, [null, { revision: 7, tick: 3, outcome: 'applied' }]);
  equal(q.retainCommit(2, { revision: 7, tick: 3, outcome: 'applied' }), { kind: 'unchanged' });
  equal(
    q.retainCommit(2, { revision: 7, tick: 3, outcome: 'executionRejected' }),
    heldRoute('receiptCapacity'),
  );
  equal(q.snapshot().committed, [null, { revision: 7, tick: 3, outcome: 'applied' }]);
  capacityTotals(q, [262144, 32, 0, 0]);
  equal(q.snapshot().effects, 0);
});
scenario('M080', 'Aggregate reserve shared across roles', () => {
  for (const [direction, ordinaryCount, reserveCount, total] of [
    ['outbound', 224, 32, 256],
    ['ingress', 112, 16, 128],
  ]) {
    const q = capacityFixture(direction);
    let id = 0;
    for (let i = 1; i <= ordinaryCount / 2; i++) {
      reserveReceipt(q, 1, 'ordinary', i, 12, ++id);
      reserveReceipt(q, 2, 'ordinary', i, 12, ++id);
    }
    for (const actor of [1, 2])
      equal(
        q.reserve(capacityRequest(actor, 'ordinary', ordinaryCount, 12)),
        deniedRoute('capacity'),
      );
    for (let i = 1; i <= reserveCount / 2; i++) {
      reserveReceipt(q, 1, 'grant', i, 12, ++id);
      reserveReceipt(q, 2, 'revoke', i, 12, ++id);
    }
    capacityTotals(q, [total * 12, total, ordinaryCount * 12, ordinaryCount]);
    equal(q.reserve(capacityRequest(2, 'releaseOutcome', 1, 12)), heldRoute('receiptCapacity'));
    equal(q.reserve(capacityRequest(1, 'releaseOutcome', 1, 12)), heldRoute('receiptCapacity'));
    capacityTotals(q, [total * 12, total, ordinaryCount * 12, ordinaryCount]);
  }
});

// DC11.5E4 — local clock boundaries and independent reference machines.
// All times are synthetic. No network performance or physical release claim.
scenario('M081', 'Held receipt age99 versus100', (_route, owners) => {
  for (const [age, expected, admitted] of [
    [99, ok('accepted'), 1],
    [100, denied('stale'), 0],
  ]) {
    const f = owners.lease();
    f.grant();
    f.env.now = 1000 + age;
    equal(f.send(1, 1000), expected);
    equal(leaseMarkers(f), [1, admitted, null]);
    equal(f.slot().deadline, admitted ? 1250 : null);
    equal(f.calls.length, admitted);
  }
});
scenario('M082', 'Discrete receipt age249 versus250', (_route, owners) => {
  for (const age of [249, 250]) {
    const f = owners.ledger();
    f.reserve(1);
    f.env.now = 1000 + age;
    const fact =
      age === 249
        ? { kind: 'gameAccepted', earliestEligibleTick: 1 }
        : { kind: 'externalRejected', reason: 'expired' };
    equal(f.ledger.dispatch(f.address(1)), evidence(fact));
    equal(f.calls.length, age === 249 ? 1 : 0);
    equal(f.ledger.status(f.address(1)), evidence(fact));
    equal(f.state().pending.length, age === 249 ? 1 : 0);
    equal(f.state().terminal.length, age === 249 ? 0 : 1);
  }
});
scenario('M083', 'Lease deadline249 versus250', (_route, owners) => {
  const f = activeLease(owners);
  f.env.now = 1249;
  equal(f.controller.checkExpiry(), ok('unchanged'));
  equal(f.slot().deadline, 1250);
  f.env.now = 1250;
  equal(f.controller.checkExpiry(), { kind: 'held', reason: 'safety' });
  equal([f.slot().phase, f.slot().deadline, f.slot().possibleActive], ['fenced', null, true]);
  equal(f.env.boundary.completedTick, 1);
  equal(f.calls.length, 1);
});
scenario('M084', 'Delayed dispatch no deadline extension', (_route, owners) => {
  const f = owners.lease();
  f.grant();
  f.env.now = 1099;
  equal(f.send(1, 1000), ok('accepted'));
  equal([f.slot().lastReceipt, f.slot().deadline], [1000, 1250]);
  f.commit(1, 'drive', 1, 2);
  f.env.now = 1199;
  equal(f.send(2, 1100), ok('renewed'));
  equal([f.slot().lastReceipt, f.slot().deadline], [1100, 1350]);
  f.env.now = 1350;
  equal(f.controller.checkExpiry(), { kind: 'held', reason: 'safety' });
  equal(f.calls.length, 1);
});
scenario('M085', 'Mandatory age249 versus250 escalation', () => {
  for (const direction of ['outbound', 'ingress']) {
    const q = capacityFixture(direction);
    preparedReceipt(q, 'grant', 2048);
    equal(q.checkAge(1249), { kind: 'unchanged' });
    equal(q.checkAge(1250), heldRoute('mandatoryAge'));
    capacityTotals(q, [2048, 1, 0, 0]);
    equal(q.snapshot().entries[0].state, 'prepared');
    equal(q.snapshot().committed, [null, null]);
  }
});
scenario('M086', 'Backward clock denied', (_route, owners) => {
  const f = activeLease(owners);
  f.env.now = 999;
  equal(f.controller.checkExpiry(), denied('faulted'));
  equal([f.slot().phase, f.slot().possibleActive], ['fenced', true]);
  equal(leaseMarkers(f), [1, 1, marker(1, 1, 1, 2)]);
  const o = observationFixture();
  equal(o.begin(1, observationStamp(1000)), { kind: 'started', id: 1 });
  const before = o.snapshot();
  equal(o.observe(1, observationStamp(999), true), deniedRoute('clock'));
  equal(o.snapshot(), before);
  equal(localElapsed(observationStamp(1000), observationStamp(999)), { kind: 'unknown' });
});
scenario('M087', 'Foreign clock generation denied', (_route, owners) => {
  const f = activeLease(owners);
  f.env.generation = 2;
  equal(f.controller.checkExpiry(), denied('faulted'));
  equal(f.slot().phase, 'fenced');
  equal(f.calls.length, 1);
  const o = observationFixture('authority', 1);
  equal(o.begin(1, observationStamp(1000)), { kind: 'started', id: 1 });
  const prior = o.snapshot();
  equal(o.advance(observationStamp(1050, 2)), deniedRoute('clock'));
  equal(o.observe(1, observationStamp(1050, 2), true), deniedRoute('clock'));
  equal(o.snapshot(), prior);
  equal(localElapsed(observationStamp(1000), observationStamp(1050, 2)), { kind: 'unknown' });
});
scenario('M088', 'Nonfinite clock denied', (_route, owners) => {
  for (const value of [NaN, Infinity, -Infinity, -1, -0]) {
    const f = owners.lease();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = value;
    equal(f.controller.checkExpiry(), denied('faulted'));
    equal(f.slot().phase, 'fenced');
    equal(f.slot().pending.length, 1);
    const o = observationFixture();
    equal(o.begin(1, observationStamp(value)), deniedRoute('clock'));
    equal(o.summary().total, 0);
    equal(localElapsed(observationStamp(0), observationStamp(value)), { kind: 'unknown' });
  }
});
scenario('M089', 'Missing observation latency unknown', () => {
  const o = observationFixture();
  equal(o.begin(1, observationStamp(1000)), { kind: 'started', id: 1 });
  equal(o.observe(1, observationStamp(1020), false), deniedRoute('evidence'));
  equal(o.finish(1, 'unknown'), { kind: 'unknown' });
  equal(o.summary(), {
    total: 1,
    counts: { pending: 0, observed: 0, unknown: 1, timeout: 0, denied: 0 },
    observedDenominator: 0,
    observedMs: [],
    lateObserved: 0,
    physicalReleaseLatency: 'unknown',
  });
  equal(o.snapshot().attempts[0].milliseconds, null);
});
scenario('M090', 'Late observation not guaranteed release', () => {
  const o = observationFixture();
  equal(o.begin(1, observationStamp(1000)), { kind: 'started', id: 1 });
  equal(o.advance(observationStamp(1250)), { kind: 'advanced' });
  equal(o.observe(1, observationStamp(1400), true), { kind: 'lateObserved' });
  equal(o.summary(), {
    total: 1,
    counts: { pending: 0, observed: 0, unknown: 0, timeout: 1, denied: 0 },
    observedDenominator: 0,
    observedMs: [],
    lateObserved: 1,
    physicalReleaseLatency: 'unknown',
  });
  equal(o.snapshot().attempts[0].milliseconds, null);
});
scenario('M091', 'Unsynchronized clock subtraction denied', () => {
  const receipt = observationStamp(1000);
  const dispatch = observationStamp(1030);
  const committed = observationStamp(1070);
  const player = observationStamp(1100, 1, 'player');
  equal(localElapsed(receipt, dispatch), { kind: 'observed', milliseconds: 30 });
  equal(localElapsed(receipt, committed), { kind: 'observed', milliseconds: 70 });
  equal(localElapsed(committed, player), { kind: 'unknown' });
  const o = observationFixture();
  equal(o.begin(1, receipt), { kind: 'started', id: 1 });
  equal(o.observe(1, player, true), deniedRoute('clock'));
  equal(o.summary().observedDenominator, 0);
  equal(o.summary().physicalReleaseLatency, 'unknown');
});
scenario('M092', 'Attempt denominator includes unknown', () => {
  const o = observationFixture();
  for (let id = 1; id <= 5; id++)
    equal(o.begin(id, observationStamp(1000)), { kind: 'started', id });
  equal(o.observe(1, observationStamp(1010), true), { kind: 'observed', milliseconds: 10 });
  equal(o.finish(2, 'unknown'), { kind: 'unknown' });
  equal(o.finish(3, 'denied'), { kind: 'denied' });
  equal(o.observe(4, observationStamp(1100), true), { kind: 'observed', milliseconds: 100 });
  equal(o.advance(observationStamp(1250)), { kind: 'advanced' });
  equal(o.summary(), {
    total: 5,
    counts: { pending: 0, observed: 2, unknown: 1, timeout: 1, denied: 1 },
    observedDenominator: 2,
    observedMs: [10, 100],
    lateObserved: 0,
    physicalReleaseLatency: 'unknown',
  });
});

// Reference route uses separate per-seat arrays and alternates their heads
// without consulting the actual Scheduler/owner snapshots to select work.
scenario('M093', 'Property route FIFO seed10401', () => {
  const operations = fc.array(
    fc.record({
      actor: fc.integer({ min: 1, max: 2 }),
      duplicate: fc.boolean(),
    }),
    { minLength: 1, maxLength: 32 },
  );
  fc.assert(
    fc.property(operations, fc.boolean(), (steps, swapped) => {
      const f = routeFixture(swapped);
      try {
        const expectedQueues = [[], []];
        const next = [1, 1];
        let order = 0;
        for (const action of steps) {
          const i = action.actor - 1;
          const duplicate = action.duplicate && next[i] > 1;
          const seq = next[i] - (duplicate ? 1 : 0);
          const payload = 'part' + seq;
          const result = f.offer(action.actor, seq, 'discrete', seq, payload);
          equal(result, duplicate ? deniedRoute('duplicate') : queued);
          if (!duplicate) {
            expectedQueues[i].push({ order: ++order, actor: action.actor, payload });
            next[i]++;
          }
          equal(f.semanticCalls, []);
        }
        const expectedCalls = [];
        let tick = 1;
        while (expectedQueues.some((q) => q.length)) {
          const attempts = [];
          const first = tick % 2 === 1 ? 0 : 1;
          for (let round = 0; round < 4; round++) {
            for (const i of [first, 1 - first]) {
              const item = expectedQueues[i].shift();
              if (item) {
                attempts.push([item.order, item.actor, 'discrete', 'accepted']);
                expectedCalls.push(semantic(item.actor, item.payload));
              }
            }
          }
          completed(f.pump(tick), attempts);
          equal(f.semanticCalls, expectedCalls);
          equal(
            pendingOrders(f, 1),
            expectedQueues[0].map((e) => e.order),
          );
          equal(
            pendingOrders(f, 2),
            expectedQueues[1].map((e) => e.order),
          );
          f.observeBoundary(tick, tick);
          tick++;
        }
        equal(f.snapshot().inbox, []);
      } finally {
        f.cleanup();
      }
    }),
    { seed: 10401, numRuns: 100 },
  );
});

// Capacity reference recomputes totals from an independent list of accepted
// requests, using literal direction limits rather than the subject constants.
scenario('M094', 'Property receipt capacity seed10402', () => {
  const operations = fc.array(
    fc.record({
      actor: fc.integer({ min: 1, max: 2 }),
      mandatory: fc.boolean(),
      bytes: fc.integer({ min: 12, max: 8192 }),
      shrink: fc.boolean(),
    }),
    { minLength: 1, maxLength: 32 },
  );
  fc.assert(
    fc.property(operations, fc.boolean(), (steps, ingress) => {
      const q = capacityFixture(ingress ? 'ingress' : 'outbound');
      const cap = ingress ? 131072 : 262144;
      const ordinaryCap = ingress ? 114688 : 229376;
      const records = [];
      let fault = false;
      for (let i = 0; i < steps.length; i++) {
        const action = steps[i];
        const charge = action.bytes;
        const total = records.reduce((n, e) => n + e.bytes, 0);
        const ordinary = records.filter((e) => !e.mandatory).reduce((n, e) => n + e.bytes, 0);
        const fits =
          total + charge <= cap && (action.mandatory || ordinary + charge <= ordinaryCap);
        const input = capacityRequest(
          action.actor,
          action.mandatory ? 'committedResult' : 'ordinary',
          i + 1,
          charge,
        );
        const result = q.reserve(input);
        if (fault || (!fits && action.mandatory)) {
          fault = true;
          equal(result, heldRoute('receiptCapacity'));
        } else if (!fits) equal(result, deniedRoute('capacity'));
        else {
          const id = records.length + 1;
          equal(result, { kind: 'reserved', id });
          const actual = action.shrink ? 12 : charge;
          equal(q.prepare(id, actual), { kind: 'prepared', id });
          records.push({ bytes: actual, mandatory: action.mandatory });
        }
        const optional = records.filter((e) => !e.mandatory);
        capacityTotals(q, [
          records.reduce((n, e) => n + e.bytes, 0),
          records.length,
          optional.reduce((n, e) => n + e.bytes, 0),
          optional.length,
        ]);
        equal(q.snapshot().fault, fault ? 'receiptCapacity' : null);
      }
    }),
    { seed: 10402, numRuns: 100 },
  );
});

scenario('M095', 'Property observation model seed10403', () => {
  const operations = fc.array(
    fc.record({
      delay: fc.integer({ min: 0, max: 350 }),
      mode: fc.constantFrom('verified', 'unknown', 'denied', 'missing', 'unverified'),
    }),
    { minLength: 1, maxLength: 32 },
  );
  fc.assert(
    fc.property(operations, (steps) => {
      const o = observationFixture();
      const counts = { pending: 0, observed: 0, unknown: 0, timeout: 0, denied: 0 };
      const observedMs = [];
      let lateObserved = 0;
      let at = 1000;
      for (let i = 0; i < steps.length; i++) {
        const { delay, mode } = steps[i];
        const id = i + 1;
        equal(o.begin(id, observationStamp(at)), { kind: 'started', id });
        if (mode === 'verified') {
          const result = o.observe(id, observationStamp(at + delay), true);
          if (delay < 250) {
            equal(result, { kind: 'observed', milliseconds: delay });
            counts.observed++;
            observedMs.push(delay);
          } else {
            equal(result, { kind: 'lateObserved' });
            counts.timeout++;
            lateObserved++;
          }
        } else if (mode === 'unknown' || mode === 'denied') {
          equal(o.finish(id, mode), { kind: mode });
          counts[mode]++;
        } else {
          if (mode === 'unverified')
            equal(o.observe(id, observationStamp(at + delay), false), deniedRoute('evidence'));
          equal(o.advance(observationStamp(at + 350)), { kind: 'advanced' });
          counts.timeout++;
        }
        equal(o.summary(), {
          total: id,
          counts,
          observedDenominator: observedMs.length,
          observedMs,
          lateObserved,
          physicalReleaseLatency: 'unknown',
        });
        at += 400;
      }
    }),
    { seed: 10403, numRuns: 100 },
  );
});

scenario('M096', 'Property lease time seed10404', () => {
  const operations = fc.array(
    fc.record({
      advance: fc.integer({ min: 0, max: 90 }),
      age: fc.integer({ min: 0, max: 120 }),
      gap: fc.integer({ min: 0, max: 4 }),
    }),
    { minLength: 1, maxLength: 32 },
  );
  fc.assert(
    fc.property(operations, (steps) => {
      const f = leaseFixture();
      try {
        f.grant();
        equal(f.send(1, 1000), ok('accepted'));
        f.commit(1, 'drive', 1, 2);
        let at = 1000;
        let received = 1;
        let lastReceipt = 1000;
        let expired = false;
        for (const action of steps) {
          at += action.advance;
          const revision = received + action.gap;
          const receipt = at - action.age;
          f.env.now = at;
          let expected = denied('stale');
          if (expired || at - lastReceipt >= 250) {
            expired = true;
            expected = denied('expired');
          } else if (revision > received) {
            received = revision;
            if (receipt >= lastReceipt && action.age < 100) {
              lastReceipt = receipt;
              expected = ok('renewed');
            }
          }
          equal(f.send(revision, receipt), expected);
          equal(leaseMarkers(f), [received, 1, marker(1, 1, 1, 2)]);
          equal(f.slot().lastReceipt, lastReceipt);
          equal(f.slot().deadline, expired ? null : lastReceipt + 250);
          equal(f.slot().phase, expired ? 'fenced' : 'possibleActive');
          equal(f.calls.length, 1);
        }
      } finally {
        f.controller.dispose();
      }
    }),
    { seed: 10404, numRuns: 100 },
  );
});

// Exact register size is mandatory. Hosts independently verify names/order.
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
  check(
    cases.length === 96 && new Set(cases.map((item) => item.id)).size === 96,
    'case register incomplete',
  );
  return { cases, failures };
}
