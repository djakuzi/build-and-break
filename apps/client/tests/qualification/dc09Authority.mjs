// DC09.7H — complete A001–A137 register, qualification-only Match.
// Runtime and exact source-closure evidence are collected by the host.
import * as fc from 'fast-check';
import { evaluateInputSafety } from '../../src/match/authority/input/evaluateInputSafety.ts';
import {
  createAccumulator,
  admitElapsed,
  hasDueStep,
  accountCompletedStep,
  runnerDtSeconds,
} from '../../src/match/runner/accumulator.ts';
import { createInputLeaseController } from '../../src/match/authority/input/createInputLeaseController.ts';
import {
  MAX,
  check,
  equal,
  frozen,
  throws,
  ok,
  denied,
  held,
  ref,
  scope,
  clock,
  sample,
  release,
  semanticBinding,
  leaseFixture,
  heldIntent,
  releaseIntent,
  schedulerFixture,
  discreteIntent,
  ledgerFixture,
  ledgerScope,
  ledgerAddress,
  ledgerOffer,
  evidence,
  queuedFact,
  acceptedFact,
  terminalFact,
  unknownFact,
  retiredFact,
  notRecordedFact,
  externalDenied,
  reservedTerminalBytes,
  boundary,
  safetyStamp,
  safetyEvidence,
  safetyGates,
  safetyWork,
  closeNumber,
  assertAccounting,
  runnerFixture,
} from './dc09AuthorityFixture.mjs';

export function run() {
  const cases = [];
  const failures = [];
  function test(id, name, action) {
    try {
      action();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: error instanceof Error ? error.message : String(error) });
    }
  }

  test('A001', 'Fixed catalog copied frozen', () => {
    const input = scope(),
      f = leaseFixture([input]);
    const old = f.controller.snapshot();
    input.bindingRevision = 99;
    equal(f.slot().scope, scope());
    check(frozen(old) && frozen(f.controller.snapshot()), 'mutable snapshot');
    f.grant(scope());
    equal(old.slots[0].phase, 'none');
  });
  test('A002', 'invalid scope or canonical ref', () => {
    const f = leaseFixture();
    let reads = 0;
    const malformed = {
      ...scope(),
      get targetId() {
        reads++;
        return 21;
      },
    };
    for (const bad of [
      malformed,
      { ...scope(), runId: 'A'.repeat(21) + 'B' },
      { ...scope(), extra: true },
      { ...scope(), bindingRevision: -0 },
    ])
      equal(f.controller.grant(bad), denied('invalidInput'));
    equal(reads, 0);
    equal(f.reads, []);
    equal(f.calls, []);
    equal(f.slot().phase, 'none');
  });
  test('A003', 'unknown stream no allocation', () => {
    const f = leaseFixture(),
      before = f.controller.snapshot();
    equal(f.controller.grant(scope(1, 2)), denied('unknownScope'));
    equal(f.controller.dispatch(sample(scope(1, 2), ref(100), 1, 1000)), denied('unknownScope'));
    equal(f.controller.snapshot(), before);
    equal(f.reads, []);
  });
  test('A004', 'grant requires active owner proof', () => {
    const f = leaseFixture();
    f.observations[0].active = false;
    equal(f.controller.grant(f.primary), held('safety'));
    f.observations[0].active = true;
    f.observations[0].noDependentWork = false;
    equal(f.controller.grant(f.primary), held('safety'));
    f.observations[0].noDependentWork = true;
    f.observations[0].level = 'drive';
    equal(f.controller.grant(f.primary), held('safety'));
    equal(f.slot().leaseRef, null);
    check(!f.reads.includes('issue'), 'issued without proof');
    equal(f.calls, []);
  });
  test('A005', 'grant neutral no submit/deadline', () => {
    const f = leaseFixture();
    f.grant();
    equal(
      [
        f.slot().phase,
        f.slot().deadline,
        f.slot().receivedRevision,
        f.slot().admittedRevision,
        f.slot().possibleActive,
      ],
      ['offeredNeutral', null, 0, 0, false],
    );
    equal(f.calls, []);
  });
  test('A006', 'one active stream cap', () => {
    const s1 = scope(),
      s2 = scope(1, 2),
      f = leaseFixture([s1, s2]);
    f.grant(s1, ref(100));
    f.grant(s2, ref(101));
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(1, 1000, 'drive', s2, ref(101)), denied('capacity'));
    equal(f.calls.length, 1);
    equal([f.slot(0).possibleActive, f.slot(1).possibleActive], [true, false]);
  });
  test('A007', 'four approved record cap', () => {
    const scopes = [1, 2, 3, 4].map((n) => scope(1, n));
    const f = leaseFixture(scopes);
    equal(f.controller.snapshot().slots.length, 4);
    equal(f.controller.grant(scope(1, 5)), denied('unknownScope'));
    throws(() =>
      createInputLeaseController({ clockGeneration: 1, scopes: [...scopes, scope(1, 5)] }, f.ports),
    );
    equal(f.calls, []);
  });
  test('A008', 'independent participant instances', () => {
    const s1 = scope(),
      s2 = scope(2),
      f = leaseFixture([s1, s2]),
      other = leaseFixture();
    f.grant(s1, ref(100));
    f.grant(s2, ref(101));
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(1, 1000, 'drive', s2, ref(101)), ok('accepted'));
    equal(
      f.calls.map((c) => c.binding.participantId),
      [1, 2],
    );
    equal(other.slot().phase, 'none');
    equal(other.calls, []);
  });
  test('A009', 'First accepted active deadline', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.calls, [{ kind: 'set', binding: semanticBinding(scope()), level: 'drive' }]);
    equal(
      [f.slot().deadline, f.slot().lastReceipt, f.slot().possibleActive, f.slot().admittedRevision],
      [1250, 1000, true, 1],
    );
    equal(f.slot().pending.length, 1);
  });
  test('A010', 'unchanged refresh no submit', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1050;
    equal(f.send(2, 1050), ok('renewed'));
    equal(f.calls.length, 1);
    equal([f.slot().deadline, f.slot().pending.length], [1300, 0]);
  });
  test('A011', 'changed level submits once', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1050;
    equal(f.send(2, 1050, 'brake'), ok('accepted'));
    equal(
      f.calls.map((c) => c.level),
      ['drive', 'brake'],
    );
    equal([f.slot().deadline, f.slot().admittedRevision], [1300, 2]);
  });
  test('A012', 'dependent pending forces submit', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1050;
    equal(f.send(2, 1050, 'coast'), ok('accepted'));
    equal(
      f.calls.map((c) => c.level),
      ['drive', 'coast'],
    );
    equal(
      f.slot().pending.map((x) => x.revision),
      [1, 2],
    );
    equal([f.slot().possibleActive, f.slot().deadline], [true, 1300]);
  });
  test('A013', 'rejection no renew', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1050;
    f.env.submitMode = 'rejected';
    equal(f.send(2, 1050, 'brake'), denied('rejectedAdmission'));
    equal([f.slot().deadline, f.slot().admittedRevision, f.slot().receivedRevision], [1250, 1, 2]);
    equal(f.slot().pending.length, 1);
    equal(f.calls.length, 2);
  });
  test('A014', 'unknown submit fences custody', () => {
    for (const mode of ['throw', 'malformed']) {
      const f = leaseFixture();
      f.grant();
      f.env.submitMode = mode;
      equal(f.send(1, 1000), held('unknownAdmission'));
      equal([f.slot().phase, f.slot().deadline, f.slot().possibleActive], ['fenced', null, true]);
      equal(f.slot().pending[0].correlationId, null);
      equal(f.controller.snapshot().status, 'faulted');
      equal(f.send(1, 1000), denied('faulted'));
      equal(f.calls.length, 1);
    }
  });
  test('A015', 'receipt1000 dispatch1030 deadline1250', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1030;
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.slot().deadline, 1250);
    equal(f.slot().lastReceipt, 1000);
  });
  test('A016', 'receipt1100 dispatch1199 deadline1350', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1199;
    equal(f.send(2, 1100), ok('renewed'));
    equal(f.slot().deadline, 1350);
    equal(f.calls.length, 1);
  });
  test('A017', 'Freshness equality100 reject', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1100;
    equal(f.send(1, 1000), denied('stale'));
    equal(f.slot().deadline, null);
    equal(f.calls, []);
  });
  test('A018', 'prior deadline equality expires', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1250;
    equal(f.send(2, 1240), denied('expired'));
    equal([f.slot().phase, f.slot().fenceReason, f.slot().deadline], ['fenced', 'expired', null]);
    equal(f.calls.length, 1);
  });
  test('A019', 'duplicate revision no renew', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1050;
    equal(f.send(1, 1050), denied('stale'));
    equal(f.slot().deadline, 1250);
    equal(f.calls.length, 1);
  });
  test('A020', 'older revision no renew', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1050;
    equal(f.send(3, 1050), ok('accepted'));
    f.env.now = 1060;
    equal(f.send(2, 1060), denied('stale'));
    equal(f.slot().deadline, 1300);
    equal(f.calls.length, 2);
  });
  test('A021', 'old receipt after last qualifying rejected', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1050;
    equal(f.send(1, 1050), ok('accepted'));
    f.env.now = 1060;
    equal(f.send(2, 1040), denied('stale'));
    equal([f.slot().deadline, f.slot().lastReceipt], [1300, 1050]);
    equal(f.calls.length, 1);
  });
  test('A022', 'fractional99.5ms fresh', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1099.5;
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.slot().deadline, 1250);
  });
  test('A023', 'future receipt denied', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1001), denied('invalidInput'));
    equal(
      f.controller.dispatch(sample(scope(), ref(100), 1, 1000, 'drive', 2)),
      denied('invalidInput'),
    );
    equal(f.slot().receivedRevision, 0);
    equal(f.calls, []);
  });
  test('A024', 'equal monotonic sample valid', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(2, 1000), ok('accepted'));
    equal(f.slot().deadline, 1250);
    equal(f.calls.length, 2);
  });
  test('A025', 'Bad or backwards clock fence', () => {
    for (const now of [999, NaN, Infinity, -1]) {
      const f = leaseFixture();
      f.grant();
      equal(f.send(1, 1000), ok('accepted'));
      f.env.now = now;
      equal(f.controller.checkExpiry(), denied('faulted'));
      equal(f.slot().phase, 'fenced');
      equal(f.slot().pending.length, 1);
    }
    const f = leaseFixture();
    f.grant();
    f.env.generation = 2;
    equal(f.controller.checkExpiry(), denied('faulted'));
  });
  test('A026', 'counter max/no wrap', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(MAX, 1000), ok('accepted'));
    equal(
      [f.slot().receivedRevision, f.slot().phase, f.slot().fenceReason],
      [MAX, 'fenced', 'exhausted'],
    );
    equal(f.send(1, 1000), denied('stale'));
    equal(f.send(MAX + 1, 1000), denied('invalidInput'));
    equal(f.calls.length, 2);
  });
  test('A027', 'stale scope/rebind denial', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000, 'drive', { ...scope(), bindingRevision: 3 }), denied('unknownScope'));
    f.observations[0].scope.bindingRevision = 3;
    equal(f.send(1, 1000), denied('notEligible'));
    equal(f.slot().fenceReason, 'revoked');
    equal(f.calls, []);
  });
  test('A028', 'explicit release fence', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1100;
    equal(f.controller.release(release(scope(), ref(100), 2)), ok('accepted'));
    equal(f.calls[1], { kind: 'release', binding: semanticBinding(scope()) });
    equal([f.slot().phase, f.slot().deadline, f.slot().possibleActive], ['fenced', null, true]);
  });
  test('A029', 'expiry wake without tick', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1250;
    equal(f.controller.checkExpiry(), held('safety'));
    equal(f.env.boundary.completedTick, 0);
    equal(f.slot().phase, 'fenced');
    equal(f.calls.length, 1);
  });
  test('A030', 'late same ref cannot reopen', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1260;
    equal(f.controller.checkExpiry(), held('safety'));
    f.env.now = 1261;
    equal(f.send(2, 1260), denied('expired'));
    equal(f.slot().phase, 'fenced');
    equal(f.calls.length, 1);
  });
  test('A031', 'old duplicate release evidence-only', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    equal(f.controller.release(release(scope(), ref(100), 2)), ok('accepted'));
    const record = f.slot().pending[0];
    const before = f.slot();
    const duplicate = f.controller.release(release(scope(), ref(100), 2));
    // A stale local return must not create a new terminal outcome. The
    // retained accepted receipt remains the only evidence for this release.
    equal(duplicate, denied('stale'));
    equal(f.slot(), before);
    check(f.slot().pending[0] === record, 'duplicate replaced custody');
    equal(f.calls.length, 2);
  });
  test('A032', 'new grant exact neutral/no pending', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    equal(f.controller.release(release(scope(), ref(100), 2)), ok('accepted'));
    equal(f.controller.grant(scope()), held('safety'));
    f.commit(2, 'coast', 2, 4);
    f.grant(scope(), ref(101));
    equal(
      [f.slot().phase, f.slot().receivedRevision, f.slot().deadline],
      ['offeredNeutral', 0, null],
    );
    equal(f.send(3, 1000), denied('stale'));
    equal(f.calls.length, 2);
  });
  test('A033', 'Six ordinary positions full', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 6; i++) f.stage(heldIntent(i), i);
    equal(f.scheduler.stage(heldIntent(7)), denied('capacity'));
    equal(f.queued().length, 6);
    equal(f.dispatches, []);
  });
  test('A034', 'two release reserve positions', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 6; i++) f.stage(heldIntent(i), i);
    f.stage(releaseIntent(7), 7);
    f.stage(releaseIntent(8), 8);
    equal(
      f.queued().map((e) => e.intent.kind),
      ['held', 'held', 'held', 'held', 'held', 'held', 'release', 'release'],
    );
    equal(f.dispatches, []);
  });
  test('A035', 'ninth total denied', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 6; i++) f.stage(heldIntent(i), i);
    f.stage(releaseIntent(7), 7);
    f.stage(releaseIntent(8), 8);
    const before = f.queued();
    equal(f.scheduler.stage(releaseIntent(9)), denied('capacity'));
    equal(f.queued(), before);
  });
  test('A036', 'no release leapfrog', () => {
    const f = schedulerFixture([1]);
    f.stage(heldIntent(1), 1);
    f.stage(releaseIntent(2, scope(), true), 2);
    f.env.dispatchHook = () => ({ kind: 'deferred' });
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason], ['held', 'requiredRelease']);
    equal(f.dispatches, [[1, 1, 'held', 1000]]);
    equal(
      f.queued().map((e) => e.order),
      [1, 2],
    );
  });
  test('A037', 'fence cancels only unsubmitted', () => {
    const f = schedulerFixture([1]);
    f.stage(heldIntent(1), 1);
    f.stage(heldIntent(2), 2);
    f.stage(releaseIntent(3), 3);
    f.env.dispatchHook = (entry) => ({ kind: entry.order === 1 ? 'accepted' : 'deferred' });
    f.begin();
    equal(f.batch().kind, 'completed');
    const accepted = f.accepted[0];
    equal(f.scheduler.fenceHeld(scope(), ref(100)), ok('retired'));
    equal(f.retired, [[2, 'fenced']]);
    equal(
      f.queued().map((e) => e.order),
      [3],
    );
    check(f.accepted[0] === accepted, 'accepted entry changed');
    const g = schedulerFixture([1]);
    g.stage(heldIntent(1), 1);
    g.stage(heldIntent(2), 2);
    g.env.dispatchHook = () => {
      throw new Error('unknown submit');
    };
    g.begin();
    equal(g.batch().reason, 'unknownAdmission');
    const before = g.scheduler.snapshot();
    equal(g.scheduler.fenceHeld(scope(), ref(100)), held('unknownAdmission'));
    equal(g.scheduler.snapshot(), before);
    equal(g.retired, []);
  });
  test('A038', 'accepted/unknown preserved', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.submitMode = 'throw';
    equal(f.send(2, 1000), held('unknownAdmission'));
    equal(
      f.slot().pending.map((e) => e.correlationId),
      [1, null],
    );
    equal(f.controller.fence(scope(), 'interrupted'), denied('faulted'));
    equal(f.slot().pending.length, 2);
    equal(f.calls.length, 2);
  });
  test('A039', 'aggregate refresh20/40Hz', () => {
    const f = leaseFixture([scope(), scope(1, 2)]);
    const outcomes = [];
    for (const now of [1000, 1050, 1100, 1150]) {
      f.env.now = now;
      outcomes.push(f.controller.takeOpportunity(1));
    }
    equal(outcomes, Array(4).fill(ok('opportunity')));
    const g = leaseFixture([scope(), scope(1, 2)]);
    const fast = [];
    for (const now of [1000, 1025, 1050, 1075]) {
      g.env.now = now;
      fast.push(g.controller.takeOpportunity(1));
    }
    equal(fast, [ok('opportunity'), denied('capacity'), ok('opportunity'), denied('capacity')]);
  });
  test('A040', 'no opportunity catch-up burst', () => {
    const f = leaseFixture();
    equal(f.controller.takeOpportunity(1), ok('opportunity'));
    f.env.now = 9000;
    equal(f.controller.takeOpportunity(1), ok('opportunity'));
    for (let i = 0; i < 4; i++) equal(f.controller.takeOpportunity(1), denied('capacity'));
    equal(f.calls, []);
  });

  test('A041', 'High-water reserve before call', () => {
    const f = ledgerFixture();
    f.reserve(1);
    equal(f.state().highWater, 1);
    equal(f.calls, []);
    let during;
    f.env.submitHook = () => {
      during = f.state();
    };
    f.dispatch(1);
    equal(
      [during.highWater, during.pending[0].custody, during.pending[0].mapping],
      [1, 'unknown', null],
    );
    equal(f.calls, [[1, { kind: 'remove', payload: 'part21' }]]);
    equal(f.state().pending[0].mapping, {
      incarnation: ref(3),
      timeline: 1,
      correlationId: 1,
      earliestEligibleTick: 1,
    });
  });
  test('A042', 'ordinal gap retires lower', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.submit(3);
    equal(f.state().highWater, 3);
    equal(f.ledger.status(f.address(2)), evidence(retiredFact()));
    equal(f.ledger.reserve(f.offer(2)), evidence(retiredFact()));
    equal(f.ledger.dispatch(f.address(2)), evidence(retiredFact()));
    equal(f.calls.length, 2);
    equal(
      f.state().pending.map((e) => e.ref.operationOrdinal),
      [1, 3],
    );
  });
  test('A043', 'jump32 accepted', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.submit(33);
    equal(f.state().highWater, 33);
    equal(f.state().fenced, false);
    equal(f.calls.length, 2);
    equal(f.ledger.status(f.address(32)), evidence(retiredFact()));
  });
  test('A044', 'jump33 fence', () => {
    const f = ledgerFixture();
    f.reserve(1);
    equal(f.ledger.reserve(f.offer(34)), denied('conflict'));
    equal([f.state().highWater, f.state().fenced], [1, true]);
    equal(f.ledger.dispatch(f.address(1)), denied('notEligible'));
    equal(f.calls, []);
    equal(f.state().pending.length, 1);
  });
  test('A045', 'duplicate exact no call', () => {
    const f = ledgerFixture();
    f.submit(1);
    const original = f.state().pending[0];
    equal(f.ledger.reserve(f.offer(1)), evidence(acceptedFact()));
    equal(f.ledger.dispatch(f.address(1)), evidence(acceptedFact()));
    check(f.state().pending[0] === original, 'duplicate changed custody');
    equal(f.calls.length, 1);
  });
  test('A046', 'conflicting nonce fault', () => {
    const f = ledgerFixture();
    f.submit(1);
    const original = f.state().pending[0];
    equal(f.ledger.reserve({ ...f.offer(1), ref: f.address(1, 1, 99).ref }), denied('conflict'));
    equal(f.state().fenced, true);
    check(f.state().pending[0] === original, 'conflict replaced accepted record');
    equal(f.calls.length, 1);
  });
  test('A047', 'conflicting semantic/context fault', () => {
    for (const change of [
      { semantic: { kind: 'remove', payload: 'part22' } },
      { semantic: { kind: 'create', payload: 'part21' } },
      { actionContextRef: ref(99) },
    ]) {
      const f = ledgerFixture();
      f.reserve(1);
      const original = f.state().pending[0];
      equal(f.ledger.reserve({ ...f.offer(1), ...change }), denied('conflict'));
      equal(f.state().fenced, true);
      check(f.state().pending[0] === original, 'changed original intent');
      equal(f.calls, []);
    }
  });
  test('A048', 'malformed/unauthorized no allocation', () => {
    const f = ledgerFixture();
    const before = f.state();
    let getters = 0;
    const malformed = {
      ...f.offer(1),
      get semantic() {
        getters++;
        return {};
      },
    };
    for (const input of [
      malformed,
      { ...f.offer(1), ref: { operationOrdinal: 0, requestId: ref(1) } },
      { ...f.offer(1), ref: { operationOrdinal: 1, requestId: 'A'.repeat(21) + 'B' } },
      { ...f.offer(1), extra: true },
    ])
      equal(f.ledger.reserve(input), denied('invalidInput'));
    f.routes[0].active = false;
    equal(f.ledger.reserve(f.offer(1)), denied('notEligible'));
    equal(f.ledger.reserve(ledgerOffer(1, ledgerScope(2))), denied('notEligible'));
    equal(getters, 0);
    equal(f.state(), before);
    equal(f.calls, []);
  });
  test('A049', 'Retired detail unknown', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    f.env.now = 121000;
    equal(f.ledger.maintenance(), ok('unchanged'));
    equal(f.state().terminal, []);
    equal(f.state().highWater, 1);
    equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
    equal(f.ledger.reserve(f.offer(1)), evidence(retiredFact()));
    equal(f.calls.length, 1);
  });
  test('A050', 'above high-water read-only', () => {
    const f = ledgerFixture();
    f.reserve(1);
    const before = f.state();
    equal(f.ledger.status(f.address(2)), evidence(notRecordedFact()));
    equal(f.ledger.status(f.address(MAX)), evidence(notRecordedFact()));
    equal(f.state(), before);
    equal(f.calls, []);
  });
  test('A051', 'active-only status', () => {
    const f = ledgerFixture();
    f.submit(1);
    const before = f.state();
    f.routes[0].active = false;
    equal(f.ledger.status(f.address(1)), denied('notEligible'));
    f.routes[0].active = true;
    f.routes[0].continuous = false;
    equal(f.ledger.status(f.address(1)), denied('notEligible'));
    f.routes[0].continuous = true;
    f.routes[0].ownerDeadline = 1000;
    equal(f.ledger.status(f.address(1)), denied('notEligible'));
    f.routes[0].ownerDeadline = null;
    equal(f.ledger.status(f.address(1)), evidence(acceptedFact()));
    equal(f.state(), before);
    equal(f.calls.length, 1);
  });
  test('A052', 'wrong owner/ref denied', () => {
    const f = ledgerFixture([ledgerScope(), ledgerScope(2)]);
    f.submit(1);
    const otherBefore = f.state(1);
    equal(f.ledger.status(ledgerAddress(1, ledgerScope(3))), denied('notEligible'));
    f.routes[1].scope.participantId = 1;
    equal(f.ledger.status(ledgerAddress(1, ledgerScope(2))), denied('notEligible'));
    equal(f.state(1), otherBefore);
    equal(f.ledger.status(f.address(1, 2)), denied('notEligible'));
    equal(f.ledger.status(f.address(1, 1, 99)), denied('conflict'));
    equal(f.state().fenced, true);
    equal(f.calls.length, 1);
  });
  test('A053', 'rebind retains high-water', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    const original = f.state().terminal[0];
    f.routes[0].generation = 2;
    f.routes[0].actionContextRef = ref(4);
    equal(f.ledger.status(f.address(1)), denied('notEligible'));
    equal(f.ledger.status(f.address(1, 2)), evidence(terminalFact()));
    equal(f.ledger.reserve(f.offer(1, 1000, 'part21', 2, ref(2))), evidence(terminalFact()));
    check(f.state().terminal[0] === original, 'rebind replaced history');
    equal(f.state().highWater, 1);
    equal(f.calls.length, 1);
  });
  test('A054', 'new run denies old scope', () => {
    const old = ledgerFixture();
    old.submit(1);
    const f = ledgerFixture([ledgerScope(1, 9)]);
    const before = f.state();
    equal(f.ledger.status(old.address(1)), denied('notEligible'));
    equal(f.ledger.reserve(old.offer(1)), denied('notEligible'));
    equal(f.state(), before);
    equal(f.calls, []);
    equal(old.calls.length, 1);
  });
  test('A055', 'maximum ordinal no wrap', () => {
    // A real MAX high-water cannot be reached in a bounded 32-step fixture
    // without a forbidden counter setter. Test the public input boundary and
    // large-jump guard; actual final-allocation exhaustion remains unreachable.
    const f = ledgerFixture();
    equal(f.ledger.reserve(f.offer(MAX + 1)), denied('invalidInput'));
    equal(f.ledger.reserve(f.offer(-1)), denied('invalidInput'));
    equal(f.ledger.status(f.address(MAX)), evidence(notRecordedFact()));
    equal(f.ledger.reserve(f.offer(MAX)), denied('conflict'));
    equal([f.state().highWater, f.state().fenced], [0, true]);
    equal(f.ledger.reserve(f.offer(1)), denied('notEligible'));
    equal(f.calls, []);
  });
  test('A056', 'reentrant duplicate no second call', () => {
    const f = ledgerFixture();
    f.reserve(1);
    let nested;
    f.env.submitHook = () => {
      nested = [
        f.ledger.reserve(f.offer(1)),
        f.ledger.dispatch(f.address(1)),
        f.ledger.status(f.address(1)),
      ];
    };
    f.dispatch(1);
    equal(nested, [denied('busy'), denied('busy'), denied('busy')]);
    equal(f.calls.length, 1);
    equal(f.state().pending[0].custody, 'accepted');
  });
  test('A057', 'Pending32 saturation', () => {
    const f = ledgerFixture();
    for (let i = 1; i <= 32; i++) f.reserve(i);
    const original = f.state().pending;
    equal(f.ledger.reserve(f.offer(33)), evidence(externalDenied('capacity')));
    equal([f.state().highWater, f.state().pending.length, f.state().terminal.length], [33, 32, 1]);
    check(
      f.state().pending.every((e, i) => e === original[i]),
      'pending eviction',
    );
    equal(f.state().terminal[0].ref.operationOrdinal, 33);
    equal(f.calls, []);
  });
  test('A058', 'terminal128 oldest eviction', () => {
    const f = ledgerFixture();
    f.env.mode = 'rejected';
    for (let i = 1; i <= 129; i++) {
      f.reserve(i);
      equal(f.ledger.dispatch(f.address(i)), evidence({ kind: 'gameRejected' }));
    }
    equal(
      f.state().terminal.map((e) => e.ref.operationOrdinal),
      Array.from({ length: 128 }, (_, i) => i + 2),
    );
    equal([f.state().highWater, f.state().pending.length], [129, 0]);
    equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
    equal(f.ledger.status(f.address(2)), evidence({ kind: 'gameRejected' }));
    equal(f.calls.length, 129);
  });
  test('A059', 'terminal119999/120000 age', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    f.env.now = 120999;
    equal(f.ledger.maintenance(), ok('unchanged'));
    equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
    f.env.now = 121000;
    equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
    equal(f.state().terminal.length, 1, 'status mutated retained storage');
    equal(f.ledger.maintenance(), ok('unchanged'));
    equal(f.state().terminal, []);
    equal(f.state().highWater, 1);
  });
  test('A060', 'pending never age-evicted', () => {
    const f = ledgerFixture();
    f.submit(1);
    const original = f.state().pending[0];
    f.env.now = 121000;
    equal(f.ledger.maintenance(), ok('unchanged'));
    check(f.state().pending[0] === original, 'accepted pending expired');
    equal(f.ledger.status(f.address(1)), evidence(acceptedFact()));
    const g = ledgerFixture();
    g.reserve(1);
    g.env.mode = 'throw';
    equal(g.ledger.dispatch(g.address(1)), held('unknownAdmission'));
    g.env.now = 121000;
    equal(g.ledger.maintenance(), ok('unchanged'));
    equal(g.state().pending[0].custody, 'unknown');
    equal(g.ledger.status(g.address(1)), evidence(unknownFact()));
    equal(g.calls.length, 1);
  });
  test('A061', 'payload64KiB boundary', () => {
    const f = ledgerFixture();
    f.reserve(1, 1000, 'x'.repeat(32768));
    f.reserve(2, 1000, 'y'.repeat(32768));
    equal(f.state().payloadBytes, 65536);
    equal(f.ledger.reserve(f.offer(3, 1000, 'z')), evidence(externalDenied('capacity')));
    equal(f.state().payloadBytes, 65536);
    equal(f.ledger.reserve(f.offer(4, 1000, 'z'.repeat(65537))), denied('invalidInput'));
    equal(f.state().highWater, 3);
    equal(f.calls, []);
  });
  test('A062', 'metadata/detail2048 boundary', () => {
    // Closed shapes cannot grow arbitrary metadata. Check the exact conservative
    // reservation threshold plus actual independently encoded retained charges.
    const maxPayload = 2048 - reservedTerminalBytes(0);
    check(maxPayload > 0 && maxPayload < 2048, 'bad oracle threshold');
    equal(reservedTerminalBytes(maxPayload), 2048);
    equal(reservedTerminalBytes(maxPayload + 1), 2049);
    const f = ledgerFixture();
    f.reserve(1, 1000, 'x'.repeat(maxPayload));
    const pending = f.state().pending[0];
    equal(f.state().metadataBytes, JSON.stringify(pending).length - maxPayload);
    check(f.state().metadataBytes <= 2048, 'pending metadata cap');
    f.dispatch(1);
    f.ownerCommit(1);
    f.capture(1);
    equal(f.state().terminalBytes, JSON.stringify(f.state().terminal[0]).length);
    check(f.state().terminalBytes <= 2048, 'terminal detail cap');
    const g = ledgerFixture();
    g.reserve(1, 1000, 'x'.repeat(maxPayload + 1));
    equal(g.ledger.dispatch(g.address(1)), held('receiptCapacity'));
    equal(g.calls, []);
  });
  test('A063', 'receipt reserve failure no effect', () => {
    const f = ledgerFixture();
    f.reserve(1, 1000, 'x'.repeat(2048));
    const original = f.state().pending[0];
    equal(f.ledger.dispatch(f.address(1)), held('receiptCapacity'));
    equal(f.state().fenced, true);
    equal(f.state().unresolvedRef, f.address(1).ref);
    check(f.state().pending[0] === original, 'lost pre-submit custody');
    equal(f.state().terminal, []);
    equal(f.ledger.dispatch(f.address(1)), denied('notEligible'));
    equal(f.calls, []);
  });
  test('A064', 'immutable copied evidence', () => {
    const f = ledgerFixture();
    const input = f.offer(1);
    equal(f.ledger.reserve(input), evidence(queuedFact()));
    const before = f.ledger.snapshot();
    input.ref.requestId = ref(99);
    input.semantic.payload = 'changed';
    input.scope.participantId = 2;
    equal(f.state().pending[0].semantic, { kind: 'remove', payload: 'part21' });
    f.dispatch(1);
    equal(before.scopes[0].pending[0].custody, 'staged');
    f.ownerCommit(1);
    f.capture(1);
    const observer = terminalFact();
    equal(f.ledger.mergeObserved(f.address(1), observer), ok('terminalReaction'));
    observer.completedTick = 99;
    equal(f.state().terminal[0].observation.fact, terminalFact());
    check(frozen(before) && frozen(f.ledger.snapshot()), 'mutable retained facts');
  });
  test('A065', 'Dispatch249ms eligible', () => {
    const f = ledgerFixture();
    f.reserve(1);
    f.env.now = 1249;
    f.dispatch(1);
    equal(f.calls.length, 1);
    equal(f.state().pending[0].receiptAt, 1000);
  });
  test('A066', 'dispatch250ms expires', () => {
    const f = ledgerFixture();
    f.reserve(1);
    f.env.now = 1250;
    equal(f.ledger.dispatch(f.address(1)), evidence(externalDenied('expired')));
    equal(f.state().pending, []);
    equal(f.state().terminal[0].fact, externalDenied('expired'));
    equal(f.calls, []);
  });
  test('A067', 'accepted not externally expired', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.env.now = 1250;
    equal(f.ledger.maintenance(), ok('unchanged'));
    equal(f.ledger.dispatch(f.address(1)), evidence(acceptedFact()));
    equal(f.state().pending[0].custody, 'accepted');
    equal(f.calls.length, 1);
  });
  test('A068', 'unknown call retains possible accepted', () => {
    for (const mode of ['throw', 'malformed']) {
      const f = ledgerFixture();
      f.reserve(1);
      f.env.mode = mode;
      equal(f.ledger.dispatch(f.address(1)), held('unknownAdmission'));
      equal([f.state().pending[0].custody, f.state().pending[0].mapping], ['unknown', null]);
      equal(f.state().unresolvedRef, f.address(1).ref);
      equal(f.ledger.status(f.address(1)), evidence(unknownFact()));
      equal(f.ledger.dispatch(f.address(1)), evidence(unknownFact()));
      equal(f.ledger.reserve(f.offer(2)), denied('notEligible'));
      equal(f.calls.length, 1);
    }
  });
  test('A069', 'actual scoped correlation required', () => {
    for (const patch of [
      { participantId: 2 },
      { correlationId: 2 },
      { timeline: 2 },
      { semanticKind: 'create' },
      { completedTick: 2 },
      { incarnation: ref(99) },
    ]) {
      const f = ledgerFixture();
      f.submit(1);
      equal(f.ledger.captureCommitted(f.primary, f.address(1).ref), held('missingCommit'));
      f.ownerCommit(1);
      f.env.commitHook = (fact) => ({ ...fact, ...patch });
      equal(f.ledger.captureCommitted(f.primary, f.address(1).ref), denied('conflict'));
      equal(f.state().pending[0].custody, 'accepted');
      equal(f.state().terminal, []);
      equal(f.calls.length, 1);
    }
  });
  test('A070', 'lost result status no replay', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    const terminal = f.state().terminal[0];
    equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
    equal(f.ledger.reserve(f.offer(1)), evidence(terminalFact()));
    equal(f.ledger.dispatch(f.address(1)), evidence(terminalFact()));
    check(f.state().terminal[0] === terminal, 'replayed terminal changed');
    equal(f.calls.length, 1);
  });
  test('A071', 'postcommit delivery fault fact retained', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    // Explicit observer-side injected failure after the retained commit.
    // No claim that this is an actual network delivery or Game P11.
    const sent = [];
    function deliver(result, observer) {
      sent.push(result);
      observer(result);
    }
    const original = f.state().terminal[0];
    const message = f.ledger.status(f.address(1));
    throws(() =>
      deliver(message, (result) => {
        equal(result, evidence(terminalFact()));
        check(f.state().terminal[0] === original, 'delivery preceded commit custody');
        throw new Error('injected postcommit delivery fault');
      }),
    );
    equal(sent, [evidence(terminalFact())]);
    check(f.state().terminal[0] === original, 'delivery fault replaced terminal');
    f.env.commitHook = () => {
      throw new Error('must not fetch terminal again');
    };
    equal(f.ledger.captureCommitted(f.primary, f.address(1).ref), evidence(terminalFact()));
    equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
    equal(f.env.boundary.completedTick, 1);
    equal(f.calls.length, 1);
  });
  test('A072', 'stale terminal epoch preserved', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1, 1, 1, 'executionRejected');
    f.env.boundary = { ...f.env.boundary, completedTick: 2, publicationEpoch: 2 };
    f.capture(1, 1, 1, 'executionRejected');
    f.routes[0].generation = 2;
    equal(f.ledger.status(f.address(1, 2)), evidence(terminalFact(1, 1, 'executionRejected')));
    equal(f.state().terminal[0].fact.publicationEpoch, 1);
    equal(f.calls.length, 1);
  });
  test('A073', 'Observer queued unknown terminal', () => {
    const f = ledgerFixture();
    f.submit(1);
    equal(f.ledger.mergeObserved(f.address(1), queuedFact()), ok('observed'));
    equal(f.ledger.mergeObserved(f.address(1), unknownFact()), ok('observed'));
    equal(
      [f.state().pending[0].observation.fact, f.state().pending[0].observation.unknown],
      [queuedFact(), true],
    );
    equal(f.state().pending[0].fact, acceptedFact());
    f.ownerCommit(1);
    f.capture(1);
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('terminalReaction'));
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('unchanged'));
    equal(f.ledger.mergeObserved(f.address(1), unknownFact()), ok('unchanged'));
    equal(
      [
        f.state().terminal[0].observation.fact,
        f.state().terminal[0].observation.unknown,
        f.state().terminal[0].observation.terminalReactions,
      ],
      [terminalFact(), false, 1],
    );
    equal(f.calls.length, 1);
  });
  test('A074', 'late admission no downgrade', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('terminalReaction'));
    const original = f.state().terminal[0];
    equal(f.ledger.mergeObserved(f.address(1), acceptedFact()), ok('unchanged'));
    equal(f.ledger.mergeObserved(f.address(1), queuedFact()), ok('unchanged'));
    check(f.state().terminal[0] === original, 'terminal observation downgraded');
    equal(f.calls.length, 1);
  });
  test('A075', 'contradictory terminal fault', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('terminalReaction'));
    const original = f.state().terminal[0];
    equal(
      f.ledger.mergeObserved(f.address(1), terminalFact(1, 1, 'executionRejected')),
      denied('conflict'),
    );
    equal(f.state().fenced, true);
    check(f.state().terminal[0] === original, 'contradiction replaced history');
    equal(f.state().terminal[0].observation.terminalReactions, 1);
  });
  test('A076', 'unsolicited result no allocation', () => {
    const f = ledgerFixture();
    const before = f.state();
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), denied('stale'));
    equal(f.state(), before);
    check(!f.reads.some((entry) => entry[0] === 'verify'), 'unsolicited verification');
    f.reserve(1);
    f.env.verify = false;
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), denied('notEligible'));
    equal(f.state().pending[0].observation.fact, null);
    equal(f.calls, []);
  });
  test('A077', 'observation10s deadline', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.observe(1);
    equal(f.state().pending[0].observation.deadline, 11000);
    f.env.now = 10999;
    equal(f.ledger.takeStatusAttempt(f.address(1)), ok('statusAttempt'));
    f.env.now = 11000;
    equal(f.ledger.takeStatusAttempt(f.address(1)), denied('stale'));
    equal(f.state().pending[0].observation.unknown, true);
    equal(f.state().pending[0].fact, acceptedFact());
    equal(f.ledger.beginObservation(f.address(1), clock(11000)), ok('unchanged'));
    equal(f.state().pending[0].observation.deadline, 11000);
    const g = ledgerFixture();
    g.routes[0].ownerDeadline = 5000;
    g.reserve(1);
    g.observe(1);
    equal(g.state().pending[0].observation.deadline, 5000);
    equal(f.calls.length, 1);
  });
  test('A078', 'retry1s then2s bound', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.observe(1);
    equal(f.ledger.takeStatusAttempt(f.address(1)), ok('statusAttempt'));
    f.env.now = 1999;
    equal(f.ledger.takeStatusAttempt(f.address(1)), denied('notDue'));
    f.env.now = 2000;
    equal(f.ledger.takeStatusAttempt(f.address(1)), ok('statusAttempt'));
    f.env.now = 3999;
    equal(f.ledger.takeStatusAttempt(f.address(1)), denied('notDue'));
    f.env.now = 4000;
    equal(f.ledger.takeStatusAttempt(f.address(1)), ok('statusAttempt'));
    f.env.now = 7000;
    equal(f.ledger.takeStatusAttempt(f.address(1)), denied('exhausted'));
    equal(
      [f.state().pending[0].observation.attempts, f.state().pending[0].observation.lastAttemptAt],
      [3, 4000],
    );
    equal(f.calls.length, 1);
  });
  test('A079', 'rate2/s burst2', () => {
    const f = ledgerFixture([ledgerScope(), ledgerScope(2)]);
    for (let i = 1; i <= 3; i++) {
      f.reserve(i);
      f.observe(i);
    }
    equal(f.ledger.takeStatusAttempt(f.address(1)), ok('statusAttempt'));
    equal(f.ledger.takeStatusAttempt(f.address(2)), ok('statusAttempt'));
    equal(f.ledger.takeStatusAttempt(f.address(3)), denied('capacity'));
    const other = ledgerAddress(1, ledgerScope(2));
    equal(f.ledger.reserve(ledgerOffer(1, ledgerScope(2))), evidence(queuedFact()));
    equal(f.ledger.beginObservation(other, clock(1000)), ok('started'));
    equal(f.ledger.takeStatusAttempt(other), ok('statusAttempt'));
    f.env.now = 1499;
    equal(f.ledger.takeStatusAttempt(f.address(3)), denied('capacity'));
    f.env.now = 1500;
    equal(f.ledger.takeStatusAttempt(f.address(3)), ok('statusAttempt'));
    equal(f.calls, []);
  });
  test('A080', 'suspect route no retry', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.observe(1);
    equal(f.ledger.takeStatusAttempt(f.address(1)), ok('statusAttempt'));
    f.env.now = 2000;
    f.routes[0].continuous = false;
    equal(f.ledger.takeStatusAttempt(f.address(1)), denied('notEligible'));
    f.routes[0].continuous = true;
    f.routes[0].generation = 2;
    equal(f.ledger.takeStatusAttempt(f.address(1, 2)), denied('notEligible'));
    equal(f.state().pending[0].observation.attempts, 1);
    equal(f.state().pending[0].observation.deadline, 11000);
    equal(f.calls.length, 1);
  });

  test('A081', 'Odd creator first', () => {
    const f = schedulerFixture([1, 2]);
    f.stage(discreteIntent(1, 2), 1);
    f.stage(discreteIntent(1, 1), 2);
    f.begin();
    const result = f.batch(1);
    equal([result.kind, result.nextTick, result.examinations], ['completed', 1, 2]);
    equal(f.dispatches, [
      [2, 1, 'discrete', 1000],
      [1, 2, 'discrete', 1000],
    ]);
    equal(
      result.attempts.map((entry) => entry.order),
      [2, 1],
    );
    equal(f.queued(0), []);
    equal(f.queued(1), []);
    f.end();
  });
  test('A082', 'even guest first', () => {
    const f = schedulerFixture([1, 2]);
    f.begin();
    equal(f.batch(1).attempts, []);
    f.end();
    f.stage(discreteIntent(1, 1), 1);
    f.stage(discreteIntent(1, 2), 2);
    f.begin(2);
    const result = f.batch(2, 2);
    equal([result.kind, result.nextTick, result.examinations], ['completed', 2, 2]);
    equal(f.dispatches, [
      [2, 2, 'discrete', 1000],
      [1, 1, 'discrete', 1000],
    ]);
    f.end(2);
  });
  test('A083', 'alternate causal heads', () => {
    const f = schedulerFixture();
    f.stage(discreteIntent(1, 1), 1);
    f.stage(heldIntent(1, scope(1)), 2);
    f.stage(discreteIntent(1, 2), 3);
    f.stage(releaseIntent(2, scope(1)), 4);
    f.stage(heldIntent(1, scope(2)), 5);
    f.stage(discreteIntent(2, 2), 6);
    f.begin();
    const result = f.batch();
    equal(result.kind, 'completed');
    equal(
      result.attempts.map((entry) => [entry.order, entry.participantId, entry.kind]),
      [
        [1, 1, 'discrete'],
        [3, 2, 'discrete'],
        [2, 1, 'held'],
        [5, 2, 'held'],
        [4, 1, 'release'],
        [6, 2, 'discrete'],
      ],
    );
    equal(result.budgets, [
      {
        participantId: 1,
        ordinaryAttempts: 2,
        ordinaryUnits: 2,
        releaseAttempts: 1,
        releaseUnits: 1,
      },
      {
        participantId: 2,
        ordinaryAttempts: 3,
        ordinaryUnits: 3,
        releaseAttempts: 0,
        releaseUnits: 0,
      },
    ]);
    equal(
      f.accepted.map((entry) => entry.order),
      [1, 3, 2, 5, 4, 6],
    );
  });
  test('A084', 'blocked head no successor bypass', () => {
    const f = schedulerFixture();
    f.stage(discreteIntent(1, 1), 1);
    f.stage(releaseIntent(1, scope(1)), 2);
    f.stage(discreteIntent(1, 2), 3);
    f.stage(discreteIntent(2, 2), 4);
    f.env.dispatchHook = (entry) => ({ kind: entry.order === 1 ? 'deferred' : 'accepted' });
    f.begin();
    const result = f.batch();
    equal([result.kind, result.examinations], ['completed', 3]);
    equal(
      result.attempts.map((entry) => [entry.order, entry.disposition]),
      [
        [1, 'deferred'],
        [3, 'accepted'],
        [4, 'accepted'],
      ],
    );
    equal(
      f.queued(0).map((entry) => entry.order),
      [1, 2],
    );
    equal(f.queued(1), []);
    equal(result.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 1,
      ordinaryUnits: 1,
      releaseAttempts: 0,
      releaseUnits: 0,
    });
    f.end();
    f.env.dispatchHook = null;
    f.begin(2);
    equal(
      f.batch(2, 2).attempts.map((entry) => entry.order),
      [1, 2],
    );
    equal(
      f.accepted.map((entry) => entry.order),
      [3, 4, 1, 2],
    );
  });
  test('A085', 'cutoff late arrival excluded', () => {
    const f = schedulerFixture();
    f.stage(discreteIntent(1), 1);
    f.begin();
    f.stage(discreteIntent(2), 2);
    f.stage(discreteIntent(1, 2), 3);
    equal(f.scheduler.snapshot().cutoffOrders, [1]);
    equal(
      f.batch(1).attempts.map((entry) => entry.order),
      [1],
    );
    equal(f.batch(2).attempts, []);
    equal(f.dispatches, [[1, 1, 'discrete', 1000]]);
    f.end();
    f.begin(2);
    equal(f.scheduler.snapshot().cutoffOrders, [2, 3]);
    equal(
      f.batch(3, 2).attempts.map((entry) => entry.order),
      [2, 3],
    );

    // The global ingress window is a prefix, not a cheap-item bypass.
    const g = schedulerFixture();
    for (let i = 1; i <= 20; i++) g.stage(discreteIntent(i, 1), i);
    for (let i = 1; i <= 20; i++) g.stage(discreteIntent(i, 2), 20 + i);
    g.begin();
    equal(
      g.scheduler.snapshot().cutoffOrders,
      Array.from({ length: 32 }, (_, i) => i + 1),
    );
    const h = schedulerFixture();
    h.env.payloadBytes = 32768;
    h.stage(discreteIntent(1), 1);
    h.stage(discreteIntent(1, 2), 2);
    h.env.payloadBytes = 1;
    h.stage(discreteIntent(2, 2), 3);
    h.begin();
    equal(h.scheduler.snapshot().cutoffOrders, [1]);
    equal(
      h.batch().attempts.map((entry) => entry.order),
      [1],
    );
    equal(
      h.queued(1).map((entry) => entry.order),
      [2, 3],
    );
  });
  test('A086', 'ordinary count cap', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 6; i++) f.stage(discreteIntent(i), i);
    f.begin();
    const first = f.batch(1);
    equal([first.kind, first.examinations], ['completed', 5]);
    equal(
      first.attempts.map((entry) => entry.order),
      [1, 2, 3, 4],
    );
    equal(first.budgets, [
      {
        participantId: 1,
        ordinaryAttempts: 4,
        ordinaryUnits: 4,
        releaseAttempts: 0,
        releaseUnits: 0,
      },
    ]);
    equal(
      f.queued().map((entry) => entry.order),
      [5, 6],
    );
    equal(f.batch(1), denied('stale'));
    equal(f.batch(3), denied('stale'));
    equal(
      f.batch(2).attempts.map((entry) => entry.order),
      [5, 6],
    );
    equal(f.dispatches.length, 6);
  });
  test('A087', 'weighted work cap', () => {
    const f = schedulerFixture([1]);
    f.stage(discreteIntent(1, 1, 'structural'), 1);
    f.stage(discreteIntent(2, 1, 'structural'), 2);
    f.stage(discreteIntent(3, 1, 'interaction'), 3);
    f.stage(discreteIntent(4, 1, 'simple'), 4);
    f.begin();
    const first = f.batch();
    equal([first.kind, first.examinations], ['completed', 3]);
    equal(
      first.attempts.map((entry) => [entry.order, entry.units]),
      [
        [1, 4],
        [2, 4],
      ],
    );
    equal(first.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 2,
      ordinaryUnits: 8,
      releaseAttempts: 0,
      releaseUnits: 0,
    });
    equal(
      f.queued().map((entry) => entry.order),
      [3, 4],
    );
    equal(
      f.batch(2).attempts.map((entry) => [entry.order, entry.units]),
      [
        [3, 2],
        [4, 1],
      ],
    );
  });
  test('A088', 'release separate cap', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 4; i++) f.stage(discreteIntent(i, 1, 'interaction'), i);
    for (let i = 1; i <= 3; i++) f.stage(releaseIntent(i), 4 + i);
    f.stage(discreteIntent(5), 8);
    f.begin();
    const first = f.batch();
    equal([first.kind, first.examinations], ['completed', 7]);
    equal(
      first.attempts.map((entry) => entry.order),
      [1, 2, 3, 4, 5, 6],
    );
    equal(first.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 4,
      ordinaryUnits: 8,
      releaseAttempts: 2,
      releaseUnits: 2,
    });
    equal(
      f.queued().map((entry) => entry.order),
      [7, 8],
    );
    equal(
      f.batch(2).attempts.map((entry) => entry.order),
      [7, 8],
    );
  });
  test('A089', 'Aggregate caps no borrowing', () => {
    const f = schedulerFixture();
    for (const actor of [1, 2]) {
      const offset = (actor - 1) * 7;
      for (let i = 1; i <= 4; i++) f.stage(discreteIntent(i, actor, 'interaction'), offset + i);
      for (let i = 1; i <= 2; i++) f.stage(releaseIntent(i, scope(actor)), offset + 4 + i);
      f.stage(discreteIntent(5, actor), offset + 7);
    }
    f.begin();
    const result = f.batch();
    equal(result.kind, 'completed');
    equal(result.budgets, [
      {
        participantId: 1,
        ordinaryAttempts: 4,
        ordinaryUnits: 8,
        releaseAttempts: 2,
        releaseUnits: 2,
      },
      {
        participantId: 2,
        ordinaryAttempts: 4,
        ordinaryUnits: 8,
        releaseAttempts: 2,
        releaseUnits: 2,
      },
    ]);
    equal(
      result.attempts.map((entry) => entry.order),
      [1, 8, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13],
    );
    equal(
      f.queued(0).map((entry) => entry.order),
      [7],
    );
    equal(
      f.queued(1).map((entry) => entry.order),
      [14],
    );
    const g = schedulerFixture();
    for (let i = 1; i <= 5; i++) g.stage(discreteIntent(i), i);
    for (let i = 1; i <= 3; i++) g.stage(releaseIntent(i), 5 + i);
    g.begin();
    const alone = g.batch();
    equal(alone.attempts.length, 4);
    equal(alone.budgets[1], {
      participantId: 2,
      ordinaryAttempts: 0,
      ordinaryUnits: 0,
      releaseAttempts: 0,
      releaseUnits: 0,
    });
    equal(
      g.queued().map((entry) => entry.order),
      [5, 6, 7, 8],
    );
    const h = schedulerFixture();
    for (let i = 1; i <= 3; i++) h.stage(releaseIntent(i), i);
    h.begin();
    equal(
      h.batch().attempts.map((entry) => entry.order),
      [1, 2],
    );
    equal(
      h.queued().map((entry) => entry.order),
      [3],
    );
  });
  test('A090', 'denial counts attempt', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 5; i++) f.stage(discreteIntent(i, 1, 'interaction'), i);
    f.env.dispatchHook = () => ({ kind: 'denied' });
    f.begin();
    const result = f.batch();
    equal(result.kind, 'completed');
    equal(
      result.attempts.map((entry) => [entry.order, entry.disposition, entry.units]),
      [
        [1, 'denied', 2],
        [2, 'denied', 2],
        [3, 'denied', 2],
        [4, 'denied', 2],
      ],
    );
    equal(result.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 4,
      ordinaryUnits: 8,
      releaseAttempts: 0,
      releaseUnits: 0,
    });
    equal(f.dispatches.length, 4);
    equal(f.accepted, []);
    equal(
      f.queued().map((entry) => entry.order),
      [5],
    );
  });
  test('A091', 'failed call counts attempt', () => {
    const f = schedulerFixture();
    f.stage(discreteIntent(1, 1, 'structural'), 1);
    f.stage(discreteIntent(1, 2), 2);
    const original = f.queued()[0];
    f.env.dispatchHook = () => {
      throw new Error('injected submission fault');
    };
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason, result.examinations], ['held', 'unknownAdmission', 1]);
    equal(result.attempts, [
      {
        order: 1,
        participantId: 1,
        kind: 'discrete',
        units: 4,
        disposition: 'unknown',
        expired: false,
      },
    ]);
    equal(result.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 1,
      ordinaryUnits: 4,
      releaseAttempts: 0,
      releaseUnits: 0,
    });
    check(f.scheduler.snapshot().uncertain === original, 'lost unknown custody');
    equal(f.dispatches, [[1, 1, 'discrete', 1000]]);
    equal(
      f.queued(1).map((entry) => entry.order),
      [2],
    );
  });
  test('A092', 'head examination16 limit', () => {
    const f = schedulerFixture();
    for (const actor of [1, 2]) {
      const offset = (actor - 1) * 7;
      for (let i = 1; i <= 4; i++) f.stage(discreteIntent(i, actor, 'interaction'), offset + i);
      for (let i = 1; i <= 3; i++) f.stage(releaseIntent(i, scope(actor)), offset + 4 + i);
    }
    f.begin();
    const result = f.batch();
    equal(result.kind, 'completed');
    // 12 charged attempts plus one blocked head examination per seat.
    // The stricter budgets make 16 actual examinations unreachable here.
    equal(result.examinations, 14);
    check(result.examinations <= 16, 'head examination bound');
    equal(result.attempts.length, 12);
    equal(
      f.queued(0).map((entry) => entry.order),
      [7],
    );
    equal(
      f.queued(1).map((entry) => entry.order),
      [14],
    );
    equal(f.dispatches.length, 12);
  });
  test('A093', 'required release blocked HOLD', () => {
    const f = schedulerFixture();
    for (let i = 1; i <= 5; i++) f.stage(discreteIntent(i), i);
    f.stage(releaseIntent(1, scope(), true), 6);
    f.stage(discreteIntent(1, 2), 7);
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason], ['held', 'requiredRelease']);
    equal(
      result.attempts.map((entry) => entry.order),
      [1, 7, 2, 3, 4],
    );
    equal(
      f.queued().map((entry) => entry.order),
      [5, 6],
    );
    equal(f.batch(2), held('requiredRelease'));
    equal(f.dispatches.length, 5);

    const g = schedulerFixture([1]);
    g.begin();
    g.stage(discreteIntent(1), 1);
    g.stage({ ...releaseIntent(1, scope(), true), authorityGenerated: true }, 2);
    equal(g.scheduler.snapshot().cutoffOrders, [2]);
    equal([g.batch().kind, g.scheduler.snapshot().status], ['held', 'held']);
    equal(g.dispatches, []);
    const h = schedulerFixture([1]);
    h.stage(releaseIntent(1, scope(), true), 1);
    h.env.dispatchHook = () => ({ kind: 'denied' });
    h.begin();
    const deniedRelease = h.batch();
    equal([deniedRelease.kind, deniedRelease.reason], ['held', 'requiredRelease']);
    equal(deniedRelease.budgets[0].releaseAttempts, 1);
    equal(h.accepted, []);
  });
  test('A094', 'accepted order unchanged', () => {
    const f = schedulerFixture();
    f.stage(heldIntent(1), 1);
    f.stage(heldIntent(1, scope(2)), 2);
    f.stage(releaseIntent(2), 3);
    f.stage(heldIntent(3), 4);
    f.env.dispatchHook = (entry) => ({ kind: entry.order === 4 ? 'deferred' : 'accepted' });
    f.begin();
    const result = f.batch();
    equal(result.kind, 'completed');
    equal(
      f.accepted.map((entry) => entry.order),
      [1, 2, 3],
    );
    const accepted = [...f.accepted];
    check(accepted.every(frozen), 'mutable accepted owner evidence');
    equal(f.scheduler.fenceHeld(scope(), ref(100)), ok('retired'));
    equal(f.retired, [[4, 'fenced']]);
    equal(
      f.accepted.map((entry) => entry.order),
      [1, 2, 3],
    );
    check(
      f.accepted.every((entry, i) => entry === accepted[i]),
      'accepted identity changed',
    );
    equal(f.queued(), []);
    f.end();
    equal(f.scheduler.dispose(), ok('ended'));
    check(
      f.accepted.every((entry, i) => entry === accepted[i]),
      'dispose altered owner custody',
    );
  });
  test('A095', 'unsubmitted expiry explicit', () => {
    const f = schedulerFixture();
    f.stage(heldIntent(1, scope(), 1000), 1);
    f.stage(discreteIntent(1, 1, 'interaction', 850), 2);
    f.stage(heldIntent(1, scope(2), 1000.5), 3);
    f.stage(discreteIntent(1, 2, 'simple', 850.5), 4);
    f.stage(releaseIntent(2, scope(), false, 800), 5);
    f.env.now = 1100;
    f.begin();
    const result = f.batch();
    equal(result.kind, 'completed');
    equal(
      result.attempts.map((entry) => [entry.order, entry.expired, entry.disposition]),
      [
        [1, true, 'denied'],
        [3, false, 'accepted'],
        [2, true, 'denied'],
        [4, false, 'accepted'],
        [5, false, 'accepted'],
      ],
    );
    equal(f.retired, [
      [1, 'expired'],
      [2, 'expired'],
    ]);
    equal(f.dispatches, [
      [3, 2, 'held', 1100],
      [4, 2, 'discrete', 1100],
      [5, 1, 'release', 1100],
    ]);
    equal(result.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 2,
      ordinaryUnits: 3,
      releaseAttempts: 1,
      releaseUnits: 1,
    });
    equal(f.queued(0), []);
    equal(f.queued(1), []);
  });
  test('A096', 'unknown submit stops scheduling', () => {
    for (const supplied of [{ kind: 'unknown' }, { kind: 'accepted', extra: true }, undefined]) {
      const f = schedulerFixture();
      f.stage(discreteIntent(1), 1);
      f.stage(heldIntent(1, scope(2)), 2);
      f.stage(releaseIntent(1), 3);
      const original = f.queued()[0];
      let reentrant;
      f.env.dispatchHook = () => {
        reentrant = [
          f.scheduler.stage(discreteIntent(2)),
          f.scheduler.beginPump(clock(1000)),
          f.scheduler.scheduleCommandBatch(1, 1, clock(1000)),
          f.scheduler.dispose(),
        ];
        return supplied;
      };
      f.begin();
      const result = f.batch();
      equal([result.kind, result.reason], ['held', 'unknownAdmission']);
      equal(reentrant, Array(4).fill(denied('busy')));
      equal(
        result.attempts.map((entry) => [entry.order, entry.disposition]),
        [[1, 'unknown']],
      );
      check(f.scheduler.snapshot().uncertain === original, 'missing uncertainty');
      check(f.queued()[0] === original, 'uncertain head retired');
      equal(f.scheduler.stage(discreteIntent(2)), held('unknownAdmission'));
      equal(f.batch(2), held('unknownAdmission'));
      equal(f.scheduler.fenceHeld(scope(), ref(100)), held('unknownAdmission'));
      equal(f.dispatches, [[1, 1, 'discrete', 1000]]);
      equal(f.retired, []);
      f.end();
      equal(f.scheduler.dispose(), ok('ended'));
      check(f.scheduler.snapshot().uncertain === original, 'dispose cleared uncertainty');
    }
  });

  test('A097', 'Neutral no conflict eligible', () => {
    const stamp = safetyStamp();
    const proof = safetyEvidence(stamp, 'neutral', [safetyWork(1, 'discrete', 'nonconflicting')]);
    const original = JSON.stringify(proof);
    equal(evaluateInputSafety(stamp, proof, safetyGates()), {
      kind: 'eligible',
      mode: 'affectedNeutral',
    });
    equal(JSON.stringify(proof), original);
    for (const gate of Object.keys(safetyGates()))
      equal(
        evaluateInputSafety(stamp, proof, { ...safetyGates(), [gate]: false }),
        held('gateDenied'),
      );
  });
  test('A098', 'neutral accepted activation HOLD', () => {
    const stamp = safetyStamp();
    const pending = [safetyWork(1, 'set'), safetyWork(2, 'release')];
    equal(
      evaluateInputSafety(stamp, safetyEvidence(stamp, 'neutral', pending), safetyGates()),
      held('conflictingPending'),
    );
    const f = runnerFixture();
    f.activate();
    f.env.fenced = true;
    f.env.pending = pending;
    const result = f.pump(20);
    equal([result.kind, result.reason, result.attempted], ['interrupted', 'safetyHeld', 0]);
    equal(f.stepCalls, []);
    equal(f.env.pending, pending);
    equal(f.count('admit'), 0);
  });
  test('A099', 'active accepted release HOLD', () => {
    const stamp = safetyStamp(),
      pending = [safetyWork(1, 'release')];
    equal(
      evaluateInputSafety(stamp, safetyEvidence(stamp, 'active', pending), safetyGates()),
      held('activeRisk'),
    );
    const f = runnerFixture();
    f.activate();
    f.env.fenced = true;
    f.env.observation = 'active';
    f.env.pending = pending;
    equal(f.pump(100).reason, 'safetyHeld');
    equal(f.stepCalls, []);
    equal(f.discreteCommits, []);
    equal(f.env.pending, pending);
  });
  test('A100', 'unavailable empty list HOLD', () => {
    const stamp = safetyStamp();
    equal(
      evaluateInputSafety(stamp, safetyEvidence(stamp, 'unavailable'), safetyGates()),
      held('unavailable'),
    );
    equal(evaluateInputSafety(stamp, undefined, safetyGates()), held('missingEvidence'));
    equal(evaluateInputSafety(stamp, null, safetyGates()), held('missingEvidence'));
    equal(
      evaluateInputSafety(stamp, safetyEvidence(stamp, 'neutral', [], false), safetyGates()),
      held('incompleteCustody'),
    );
  });
  test('A101', 'exact revoked proof eligible', () => {
    const stamp = safetyStamp();
    equal(evaluateInputSafety(stamp, safetyEvidence(stamp, 'revoked'), safetyGates()), {
      kind: 'eligible',
      mode: 'affectedRevoked',
    });
    equal(
      evaluateInputSafety(stamp, safetyEvidence(stamp, 'revoked', [safetyWork()]), safetyGates()),
      held('conflictingPending'),
    );
    equal(
      evaluateInputSafety(
        safetyStamp(false),
        safetyEvidence(safetyStamp(false), 'revoked'),
        safetyGates(),
      ),
      held('staleEvidence'),
    );
  });
  test('A102', 'stale boundary stamp HOLD', () => {
    const stamp = safetyStamp(),
      proof = safetyEvidence(stamp);
    for (const current of [
      safetyStamp(true, boundary(1, 0)),
      safetyStamp(true, boundary(0, 1)),
      { ...stamp, boundary: { ...stamp.boundary, incarnation: ref(99) } },
      { ...stamp, boundary: { ...stamp.boundary, timeline: 2 } },
      { ...stamp, scope: { ...stamp.scope, bindingRevision: 3 } },
      { ...stamp, scope: { ...stamp.scope, participantId: 2 } },
      { ...stamp, scope: { ...stamp.scope, bindingGeneration: 2 } },
      { ...stamp, clockGeneration: 2 },
      { ...stamp, leaseRef: ref(101) },
      { ...stamp, fenced: false },
    ])
      equal(evaluateInputSafety(current, proof, safetyGates()), held('staleEvidence'));
  });
  test('A103', 'unknown pending custody HOLD', () => {
    const stamp = safetyStamp();
    for (const work of [
      safetyWork(1, 'set', 'nonconflicting', 'unknown'),
      safetyWork(1, 'discrete', 'unknown'),
    ])
      equal(
        evaluateInputSafety(stamp, safetyEvidence(stamp, 'neutral', [work]), safetyGates()),
        held('unknownAdmission'),
      );
    let reads = 0;
    const accessor = {
      ...safetyWork(),
      get risk() {
        reads++;
        return 'nonconflicting';
      },
    };
    for (const pending of [
      [accessor],
      [safetyWork(2), safetyWork(1)],
      [safetyWork(1), safetyWork(1)],
      Array(1),
      Array.from({ length: 81 }, (_, i) => safetyWork(i + 1)),
    ])
      equal(evaluateInputSafety(stamp, safetyEvidence(stamp, 'neutral', pending), safetyGates()), {
        kind: 'faulted',
        reason: 'invalidEvidence',
      });
    equal(reads, 0);
  });
  test('A104', 'ordinary valid active eligible', () => {
    const stamp = safetyStamp(false);
    equal(
      evaluateInputSafety(stamp, safetyEvidence(stamp, 'active', [safetyWork()]), safetyGates()),
      { kind: 'eligible', mode: 'ordinary' },
    );
    const f = runnerFixture();
    f.env.observation = 'active';
    f.env.pending = [safetyWork()];
    f.activate();
    const result = f.pump(20);
    equal([result.kind, result.completed, result.lastConfirmed.completedTick], ['completed', 1, 1]);
    equal(f.stepCalls, [1]);
  });
  test('A105', 'Activate zero baseline', () => {
    const f = runnerFixture({ now: 1000 });
    equal(f.runner.pump(1), denied('stale'));
    equal(f.calls, []);
    f.activate();
    equal(f.runner.snapshot().lastPumpAt, 1000);
    const result = f.pump(1000);
    equal([result.kind, result.attempted, result.completed], ['completed', 0, 0]);
    equal(result.accumulator, createAccumulator());
    equal(f.count('begin'), 1);
    equal(f.count('end'), 1);
    equal(f.stepCalls, []);
    equal(f.runner.activate(), denied('notEligible'));
  });
  test('A106', 'pump10 zero', () => {
    const f = runnerFixture();
    f.activate();
    const result = f.pump(10);
    equal([result.kind, result.completed, result.lastConfirmed.completedTick], ['completed', 0, 0]);
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.01,
      processedSeconds: 0,
      debtSeconds: 0.01,
      discardedSeconds: 0,
      rejectedSeconds: 0,
      completedSteps: 0,
    });
    equal(f.count('admit'), 0);
    equal(f.stepCalls, []);
  });
  test('A107', 'pump20 one', () => {
    const f = runnerFixture();
    f.activate();
    const result = f.pump(20);
    equal(
      [result.kind, result.attempted, result.completed, result.lastConfirmed.completedTick],
      ['completed', 1, 1, 1],
    );
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.02,
      processedSeconds: 1 / 60,
      debtSeconds: 0.003333333333333333,
      discardedSeconds: 0,
      rejectedSeconds: 0,
      completedSteps: 1,
    });
    equal(
      f.calls.filter((entry) => ['begin', 'admit', 'step', 'publish', 'end'].includes(entry[0])),
      [
        ['begin', 20],
        ['admit', 1, 1, 20],
        ['step', 1],
        ['publish', 1],
        ['end', 1],
      ],
    );
    equal(f.calls.filter((entry) => entry[0] === 'safety').length, 4);
  });
  test('A108', 'pump50 three', () => {
    const f = runnerFixture();
    f.activate();
    const result = f.pump(50);
    equal([result.kind, result.completed, result.lastConfirmed.completedTick], ['completed', 3, 3]);
    equal(f.stepCalls, [1, 2, 3]);
    equal(
      f.published.map((entry) => entry.completedTick),
      [1, 2, 3],
    );
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.05,
      processedSeconds: 0.05,
      debtSeconds: 0,
      discardedSeconds: 0,
      rejectedSeconds: 0,
      completedSteps: 3,
    });
    equal(f.count('begin'), 1);
    equal(f.count('end'), 1);
  });
  test('A109', 'pump100 four retain debt', () => {
    const f = runnerFixture();
    f.activate();
    const result = f.pump(100);
    equal([result.kind, result.completed, result.lastConfirmed.completedTick], ['completed', 4, 4]);
    equal(f.stepCalls, [1, 2, 3, 4]);
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.1,
      processedSeconds: 4 / 60,
      debtSeconds: 0.033333333333333354,
      discardedSeconds: 0,
      rejectedSeconds: 0,
      completedSteps: 4,
    });
    equal(f.fences, []);
  });
  test('A110', 'same-time next pump two', () => {
    const f = runnerFixture();
    f.activate();
    equal(f.pump(100).completed, 4);
    const result = f.pump(100);
    equal([result.kind, result.completed, result.lastConfirmed.completedTick], ['completed', 2, 6]);
    equal(f.stepCalls, [1, 2, 3, 4, 5, 6]);
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.1,
      processedSeconds: 0.1,
      debtSeconds: 2.0816681711721685e-17,
      discardedSeconds: 0,
      rejectedSeconds: 0,
      completedSteps: 6,
    });
    equal(f.count('begin'), 2);
    equal(f.count('end'), 2);
  });
  test('A111', 'delta101 interrupt', () => {
    const f = runnerFixture();
    f.activate();
    const result = f.pump(101);
    equal([result.kind, result.reason, result.completed], ['interrupted', 'elapsedLimit', 0]);
    assertAccounting(result.accumulator, {
      admittedSeconds: 0,
      processedSeconds: 0,
      debtSeconds: 0,
      discardedSeconds: 0,
      rejectedSeconds: 0.101,
      completedSteps: 0,
    });
    equal(f.count('begin'), 0);
    equal(f.count('admit'), 0);
    equal(f.stepCalls, []);
    equal(f.fences, ['elapsedLimit']);
  });
  test('A112', 'prospective debt>100 interrupt', () => {
    const f = runnerFixture();
    f.activate();
    equal(f.pump(100).completed, 4);
    const result = f.pump(170);
    equal([result.kind, result.reason, result.completed], ['interrupted', 'debtLimit', 0]);
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.1,
      processedSeconds: 4 / 60,
      debtSeconds: 0,
      discardedSeconds: 0.033333333333333354,
      rejectedSeconds: 0.07,
      completedSteps: 4,
    });
    closeNumber(f.runner.snapshot().preDiscardDebtSeconds, 0.033333333333333354);
    equal(f.stepCalls, [1, 2, 3, 4]);
    equal(f.count('begin'), 1);
    equal(f.fences, ['debtLimit']);
  });
  test('A113', 'Exact dt and adjacent below/above', () => {
    const dt = 0.016666666666666666;
    const below = 0.016666666666666663;
    const above = 0.01666666666666667;
    check(below < dt && above > dt, 'literal represented boundaries');
    equal(runnerDtSeconds, dt);
    for (const [debt, due] of [
      [below, false],
      [dt, true],
      [above, true],
    ]) {
      const state = { ...createAccumulator(), admittedSeconds: debt, debtSeconds: debt };
      equal(hasDueStep(state), due);
      const next = accountCompletedStep(state);
      if (!due) equal(next, denied('notDue'));
      else {
        equal(next.kind, 'ok');
        equal(next.state.completedSteps, 1);
        equal(next.state.debtSeconds, debt - dt);
        equal(next.state.processedSeconds, dt);
      }
    }
    const original = createAccumulator();
    for (const value of [-1, -0, NaN, Infinity, '10'])
      equal(admitElapsed(original, value), denied('invalidElapsed'));
    equal(original.completedSteps, 0);
  });
  test('A114', 'invalid clock no step', () => {
    for (const value of [999, NaN, Infinity, -1]) {
      const f = runnerFixture({ now: 1000 });
      f.activate();
      const result = f.pump(value);
      equal([result.kind, result.reason, result.attempted], ['faulted', 'invalidClock', 0]);
      equal(f.count('begin'), 0);
      equal(f.stepCalls, []);
    }
    const f = runnerFixture();
    f.activate();
    f.env.generation = 2;
    equal(f.pump(20).reason, 'invalidClock');
    equal(f.stepCalls, []);
  });
  test('A115', 'stale generation no ports', () => {
    const f = runnerFixture();
    f.activate();
    const before = f.calls.length;
    equal(f.runner.pump(2), denied('stale'));
    equal(f.runner.stop(2), denied('stale'));
    equal(f.runner.pump(0), denied('invalidInput'));
    equal(f.calls.length, before);
    equal(f.runner.stop(1), ok('stopped'));
    const stopped = f.calls.length;
    equal(f.runner.pump(1), denied('stale'));
    equal(f.calls.length, stopped);
  });
  test('A116', 'expiry no due tick', () => {
    const f = runnerFixture({ now: 1000 });
    f.env.observation = 'active';
    f.env.deadline = 1000;
    // Establish an eligible baseline before the exact deadline.
    f.env.deadline = 1001;
    f.activate();
    const result = f.pump(1001);
    equal([result.kind, result.reason, result.completed], ['interrupted', 'safetyHeld', 0]);
    equal(f.env.fenced, true);
    equal(f.count('begin'), 0);
    equal(f.count('admit'), 0);
    equal(f.stepCalls, []);
  });
  test('A117', 'expiry between due ticks', () => {
    const f = runnerFixture();
    f.env.observation = 'active';
    f.env.deadline = 51;
    f.activate();
    f.env.stepHook = () => {
      f.env.now = 51;
    };
    const result = f.pump(50);
    equal(
      [result.kind, result.reason, result.attempted, result.completed],
      ['interrupted', 'safetyHeld', 1, 1],
    );
    equal(f.stepCalls, [1]);
    equal(
      f.published.map((entry) => entry.completedTick),
      [1],
    );
    assertAccounting(result.accumulator, {
      admittedSeconds: 0.05,
      processedSeconds: 1 / 60,
      debtSeconds: 0,
      discardedSeconds: 0.03333333333333333,
      rejectedSeconds: 0,
      completedSteps: 1,
    });
    equal(f.count('end'), 1);
  });
  test('A118', 'post-admission proof invalidation', () => {
    const f = runnerFixture();
    f.env.fenced = true;
    f.activate();
    const accepted = safetyWork();
    f.env.admitHook = () => {
      f.env.pending.push(accepted);
      f.env.boundary.continuationRevision++;
      f.accepted.push(accepted);
    };
    const result = f.pump(20);
    equal([result.kind, result.reason, result.attempted], ['interrupted', 'safetyHeld', 0]);
    equal(f.count('admit'), 1);
    equal(f.stepCalls, []);
    equal(f.env.boundary.completedTick, 0);
    check(f.env.pending[0] === accepted && f.accepted[0] === accepted, 'admitted custody removed');
    equal(f.count('end'), 1);
  });
  test('A119', 'ingress late same pump excluded', () => {
    const s = schedulerFixture([1]);
    s.stage(discreteIntent(1, 1, 'simple', 0), 1);
    const f = runnerFixture({ scheduler: s });
    f.activate();
    f.env.stepHook = (commit) => {
      if (commit.completedTick === 1) s.stage(discreteIntent(2, 1, 'simple', 50), 2);
    };
    equal(f.pump(50).completed, 3);
    equal(s.dispatches, [[1, 1, 'discrete', 50]]);
    equal(
      s.queued().map((entry) => entry.order),
      [2],
    );
    equal(f.count('begin'), 1);
    equal(f.pump(70).completed, 1);
    equal(s.dispatches, [
      [1, 1, 'discrete', 50],
      [2, 1, 'discrete', 70],
    ]);
    equal(f.stepCalls, [1, 2, 3, 4]);
  });
  test('A120', 'rejected/faulted/throw no consumption', () => {
    for (const mode of ['rejected', 'faulted', 'throw']) {
      const f = runnerFixture();
      f.activate();
      f.env.stepMode = mode;
      const result = f.pump(50);
      equal(
        [result.kind, result.reason, result.attempted, result.completed],
        mode === 'rejected'
          ? ['interrupted', 'stepRejected', 1, 0]
          : ['faulted', 'stepUncertain', 1, 0],
      );
      equal(f.stepCalls, [1]);
      equal(f.discreteCommits, []);
      equal(f.published, []);
      equal(f.count('recoverReceipt'), mode === 'rejected' ? 0 : 1);
      assertAccounting(result.accumulator, {
        admittedSeconds: 0.05,
        processedSeconds: 0,
        debtSeconds: 0,
        discardedSeconds: 0.05,
        rejectedSeconds: 0,
        completedSteps: 0,
      });
      equal(f.runner.pump(1), denied('stale'));
    }
  });
  test('A121', 'Confirmed tick postcommit fault charged once', () => {
    for (const mode of ['deliveryFailed', 'commitThrow', 'afterThrow', 'afterFalse']) {
      const f = runnerFixture();
      f.activate();
      f.env.stepMode = mode.startsWith('after') ? 'completed' : mode;
      if (mode === 'afterThrow')
        f.env.afterHook = () => {
          throw new Error('injected publication');
        };
      if (mode === 'afterFalse') f.env.afterHook = () => false;
      const result = f.pump(100);
      equal(
        [
          result.kind,
          result.reason,
          result.attempted,
          result.completed,
          result.lastConfirmed.completedTick,
        ],
        ['faulted', 'postcommitFailure', 1, 1, 1],
      );
      equal(f.stepCalls, [1]);
      equal(f.discreteCommits, [1]);
      equal(f.count('recoverReceipt'), mode === 'commitThrow' ? 1 : 0);
      equal(f.count('publish'), mode.startsWith('after') ? 1 : 0);
      assertAccounting(result.accumulator, {
        admittedSeconds: 0.1,
        processedSeconds: 1 / 60,
        debtSeconds: 0,
        discardedSeconds: 0.08333333333333334,
        rejectedSeconds: 0,
        completedSteps: 1,
      });
      equal(f.count('end'), 1);
      equal(f.runner.pump(1), denied('stale'));
    }
  });
  test('A122', 'duplicate/skipped/unsafe tick fault', () => {
    for (const bad of [
      boundary(0, 1),
      boundary(2, 1),
      boundary(MAX + 1, 1),
      boundary(1, 0),
      { ...boundary(1, 1), timeline: 2 },
    ]) {
      const f = runnerFixture();
      f.activate();
      f.env.stepMode = 'invalid';
      f.env.commitHook = () => bad;
      const result = f.pump(20);
      equal(
        [result.kind, result.reason, result.completed, result.lastConfirmed.completedTick],
        ['faulted', 'stepUncertain', 0, 0],
      );
      equal(result.accumulator.processedSeconds, 0);
      equal(f.stepCalls, [1]);
      equal(f.count('recoverReceipt'), 0);
      equal(f.published, []);
    }
    const f = runnerFixture();
    f.env.boundary.completedTick = MAX;
    equal(f.runner.activate(), denied('faulted'));
    equal(f.stepCalls, []);
  });
  test('A123', 'nested pump and stop in call', () => {
    const f = runnerFixture();
    f.activate();
    let nested;
    f.env.stepHook = () => {
      nested = [f.runner.pump(1), f.runner.stop(1)];
    };
    const result = f.pump(100);
    equal(nested, [denied('busy'), ok('latched')]);
    equal(
      [result.kind, result.reason, result.attempted, result.completed],
      ['interrupted', 'requested', 1, 1],
    );
    equal(f.stepCalls, [1]);
    equal(
      f.published.map((entry) => entry.completedTick),
      [1],
    );
    equal(
      f.calls.filter((entry) => ['step', 'publish', 'end', 'fence'].includes(entry[0])),
      [
        ['step', 1],
        ['publish', 1],
        ['end', 1],
        ['fence', 'requested'],
      ],
    );
    equal(f.runner.activate(), denied('notEligible'));
  });
  test('A124', 'N1/2/4 one logical step', () => {
    for (const n of [1, 2, 4]) {
      const f = runnerFixture({ substeps: n });
      f.activate();
      const result = f.pump(20);
      equal([result.completed, result.lastConfirmed.completedTick], [1, 1]);
      equal(f.stepCalls, [1]);
      equal(f.discreteCommits, [1]);
      equal(
        f.substepTrace,
        Array.from({ length: n }, (_, i) => [1, i + 1]),
      );
      equal(result.accumulator.completedSteps, 1);
      closeNumber(result.accumulator.processedSeconds, 1 / 60);
    }
  });
  test('A125', 'dispose and no auto resume', () => {
    const f = runnerFixture();
    f.activate();
    equal(f.pump(10).completed, 0);
    equal(f.runner.dispose(), ok('stopped'));
    const before = f.calls.length;
    equal(f.runner.snapshot().status, 'disposed');
    closeNumber(f.runner.snapshot().accumulator.discardedSeconds, 0.01);
    equal(f.runner.dispose(), ok('unchanged'));
    equal(f.runner.activate(), denied('disposed'));
    equal(f.runner.pump(1), denied('stale'));
    equal(f.calls.length, before);
    equal(f.stepCalls, []);
    const g = runnerFixture();
    g.activate();
    g.env.stepHook = () => equal(g.runner.dispose(), ok('latched'));
    const result = g.pump(50);
    equal([result.kind, result.completed], ['disposed', 1]);
    equal(g.stepCalls, [1]);
    equal(g.fences, ['disposed']);
  });
  test('A126', 'property lease/revision seed93101', () => {
    const actions = fc.array(
      fc.record({
        advance: fc.integer({ min: 0, max: 60 }),
        newer: fc.boolean(),
        age: fc.integer({ min: 0, max: 110 }),
      }),
      { minLength: 1, maxLength: 32 },
    );
    fc.assert(
      fc.property(actions, (steps) => {
        const f = leaseFixture();
        f.grant();
        equal(f.send(1, 1000), ok('accepted'));
        f.commit(1, 'drive', 1, 2);
        let at = 1000,
          received = 1,
          last = 1000,
          deadline = 1250,
          expired = false;
        for (const action of steps) {
          at += action.advance;
          const rev = action.newer ? received + 1 : received;
          const receipt = at - action.age;
          f.env.now = at;
          let expected;
          if (expired || at >= deadline) {
            expired = true;
            expected = denied('expired');
          } else if (rev <= received) expected = denied('stale');
          else {
            received = rev;
            if (action.age >= 100 || receipt < last) expected = denied('stale');
            else {
              last = receipt;
              deadline = receipt + 250;
              expected = ok('renewed');
            }
          }
          equal(f.send(rev, receipt), expected);
          equal(f.slot().receivedRevision, received);
          equal(f.slot().lastReceipt, last);
          equal(f.slot().deadline, expired ? null : deadline);
          equal(f.calls.length, 1);
        }
      }),
      { seed: 93101, numRuns: 100 },
    );
  });
  test('A127', 'property ledger replay seed93102', () => {
    const actions = fc.array(
      fc.record({
        fresh: fc.boolean(),
        gap: fc.integer({ min: 1, max: 3 }),
        selector: fc.integer({ min: 0, max: 96 }),
      }),
      { minLength: 1, maxLength: 32 },
    );
    fc.assert(
      fc.property(actions, (steps) => {
        const f = ledgerFixture();
        let high = 0;
        const accepted = new Set();
        for (const action of steps) {
          if (action.fresh || high === 0) {
            high += action.gap;
            accepted.add(high);
            f.reserve(high);
            f.dispatch(high);
          } else {
            const ordinal = 1 + (action.selector % high);
            const expected = accepted.has(ordinal) ? acceptedFact() : retiredFact();
            equal(f.ledger.reserve(f.offer(ordinal)), evidence(expected));
            equal(f.ledger.dispatch(f.address(ordinal)), evidence(expected));
          }
          equal(f.state().highWater, high);
          equal(
            f.state().pending.map((entry) => entry.ref.operationOrdinal),
            [...accepted],
          );
          equal(f.calls.length, accepted.size);
          equal(f.ledger.status(f.address(high + 1)), evidence(notRecordedFact()));
        }
      }),
      { seed: 93102, numRuns: 100 },
    );
  });
  test('A128', 'property accumulator seed93103', () => {
    const deltas = fc.array(fc.constantFrom(0, 1, 7, 10, 20, 40, 50, 100, 101), {
      minLength: 1,
      maxLength: 32,
    });
    fc.assert(
      fc.property(deltas, (steps) => {
        const f = runnerFixture();
        f.activate();
        const quantum = 0.016666666666666666;
        let at = 0,
          retained = 0,
          admitted = 0,
          rejectedTime = 0,
          discarded = 0,
          total = 0;
        for (const delta of steps) {
          at += delta;
          const seconds = delta / 1000;
          const stop = delta > 100 || retained + seconds > 0.1;
          let count = 0;
          if (stop) {
            rejectedTime += seconds;
            discarded += retained;
            retained = 0;
          } else {
            admitted += seconds;
            retained += seconds;
            // Literal fixed quantum and four slots: independent reference trace.
            for (let i = 0; i < 4; i++) {
              if (retained < quantum) break;
              retained -= quantum;
              count++;
            }
            total += count;
          }
          const result = f.pump(at);
          equal([result.kind, result.completed], [stop ? 'interrupted' : 'completed', count]);
          equal(f.stepCalls.length, total);
          equal(result.lastConfirmed.completedTick, total);
          assertAccounting(result.accumulator, {
            admittedSeconds: admitted,
            processedSeconds: total * quantum,
            debtSeconds: retained,
            discardedSeconds: discarded,
            rejectedSeconds: rejectedTime,
            completedSteps: total,
          });
          if (stop) {
            equal(result.reason, delta > 100 ? 'elapsedLimit' : 'debtLimit');
            break;
          }
        }
      }),
      { seed: 93103, numRuns: 100 },
    );
  });

  test('A129', 'discrete renewal cannot prove submission', () => {
    const f = schedulerFixture();
    f.stage(discreteIntent(1), 1);
    f.stage(discreteIntent(1, 2), 2);
    f.stage(discreteIntent(2), 3);
    const original = f.queued()[0];
    f.env.dispatchHook = () => ({ kind: 'renewed' });
    f.begin();
    const result = f.batch();
    check(
      result.kind === 'held' && result.reason === 'unknownAdmission',
      'incompatible discrete renewal did not hold',
    );
    equal(result.examinations, 1);
    equal(result.attempts, [
      {
        order: 1,
        participantId: 1,
        kind: 'discrete',
        units: 1,
        disposition: 'unknown',
        expired: false,
      },
    ]);
    equal(result.budgets[0], {
      participantId: 1,
      ordinaryAttempts: 1,
      ordinaryUnits: 1,
      releaseAttempts: 0,
      releaseUnits: 0,
    });
    check(f.scheduler.snapshot().uncertain === original, 'lost unknown custody');
    check(f.queued()[0] === original, 'uncertain head retired');
    equal(f.scheduler.snapshot().cutoffOrders, [1, 2, 3]);
    equal(f.dispatches, [[1, 1, 'discrete', 1000]]);
    equal(f.accepted, []);
    equal(f.retired, []);
    equal(f.batch(2), held('unknownAdmission'));
    equal(f.scheduler.stage(discreteIntent(3)), held('unknownAdmission'));
    equal(f.dispatches, [[1, 1, 'discrete', 1000]]);
    f.end();
    equal(f.scheduler.dispose(), ok('ended'));
    check(f.scheduler.snapshot().uncertain === original, 'dispose cleared uncertainty');
  });
  test('A130', 'held renewal remains valid', () => {
    const f = schedulerFixture([1]);
    f.stage(heldIntent(1), 1);
    f.env.dispatchHook = () => ({ kind: 'renewed' });
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason], ['completed', 'none']);
    equal(
      result.attempts.map((entry) => [entry.kind, entry.disposition]),
      [['held', 'renewed']],
    );
    equal(f.queued(), []);
    equal(f.scheduler.snapshot().uncertain, null);
    equal(f.accepted, []);
    equal(f.dispatches, [[1, 1, 'held', 1000]]);
  });
  test('A131', 'release no-submit disposition remains valid', () => {
    const f = schedulerFixture([1]);
    f.stage(releaseIntent(1, scope(), true), 1);
    // Existing DC11 adapter maps an owner-confirmed already-neutral fence to
    // this private disposition. It is not a lease renewal or Game submission.
    f.env.dispatchHook = () => ({ kind: 'renewed' });
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason], ['completed', 'none']);
    equal(
      result.attempts.map((entry) => [entry.kind, entry.disposition]),
      [['release', 'renewed']],
    );
    equal(result.budgets[0].releaseAttempts, 1);
    equal(f.queued(), []);
    equal(f.scheduler.snapshot().uncertain, null);
    equal(f.accepted, []);
    equal(f.dispatches, [[1, 1, 'release', 1000]]);
  });
  test('A132', 'expired retirement rejects renewal evidence', () => {
    const f = schedulerFixture([1]);
    f.stage(discreteIntent(1, 1, 'simple', 750), 1);
    const original = f.queued()[0];
    f.env.retireHook = () => ({ kind: 'renewed' });
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason], ['held', 'unknownAdmission']);
    equal(
      result.attempts.map((entry) => [entry.expired, entry.disposition]),
      [[true, 'unknown']],
    );
    check(
      f.scheduler.snapshot().uncertain === original && f.queued()[0] === original,
      'lost expiry custody',
    );
    equal(f.dispatches, []);
    equal(f.retired, [[1, 'expired']]);
  });

  function assertInvalidReceipt(f, ordinal) {
    const before = f.state();
    const result = f.ledger.dispatch(f.address(ordinal));
    check(
      result.kind === 'held' && result.reason === 'unknownAdmission',
      'nonmonotone correlation did not hold',
    );
    const after = f.state();
    equal(after.fenced, true);
    equal(after.unresolvedRef, f.address(ordinal).ref);
    const entry = after.pending.find((e) => e.ref.operationOrdinal === ordinal);
    equal([entry.custody, entry.mapping], ['unknown', null]);
    check(
      after.terminal.every((e, i) => e === before.terminal[i]) &&
        after.terminal.length === before.terminal.length,
      'prior terminal custody changed',
    );
    for (const prior of before.pending)
      if (prior.ref.operationOrdinal !== ordinal)
        check(after.pending.includes(prior), 'prior pending custody changed');
    const count = f.calls.length;
    equal(f.ledger.dispatch(f.address(ordinal)), evidence(unknownFact()));
    equal(f.ledger.reserve(f.offer(ordinal + 1, f.env.now)), denied('notEligible'));
    equal(f.calls.length, count);
  }
  test('A133', 'committed correlation cannot be allocated again', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    f.reserve(2);
    f.env.nextCorrelation = 1;
    assertInvalidReceipt(f, 2);
    equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
    equal(f.calls.length, 2);
  });
  test('A134', 'retired correlation cannot be allocated again', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    f.env.now = 121000;
    equal(f.ledger.maintenance(), ok('unchanged'));
    equal(f.state().terminal, []);
    equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
    f.reserve(2, 121000);
    f.env.nextCorrelation = 1;
    assertInvalidReceipt(f, 2);
    equal(f.calls.length, 2);
  });
  test('A135', 'decreasing distinct correlation cannot be allocated', () => {
    const f = ledgerFixture();
    f.env.nextCorrelation = 7;
    f.submit(1);
    f.reserve(2);
    f.env.nextCorrelation = 6;
    assertInvalidReceipt(f, 2);
    equal(f.state().pending[0].mapping.correlationId, 7);
    equal(f.calls.length, 2);
  });
  test('A136', 'correlation gaps and route rotation remain valid', () => {
    const f = ledgerFixture();
    f.env.nextCorrelation = 3;
    f.submit(1);
    f.ownerCommit(3);
    f.capture(1);
    f.routes[0].generation = 2;
    equal(f.ledger.reserve(f.offer(2, 1000, 'part21', 2)), evidence(queuedFact()));
    f.env.nextCorrelation = 7;
    equal(f.ledger.dispatch(f.address(2, 2)), evidence(acceptedFact(2)));
    equal(f.state().pending[0].mapping.correlationId, 7);
    equal(f.state().terminal[0].mapping.correlationId, 3);
    equal(f.calls.length, 2);
  });
  test('A137', 'equal correlations across participants remain distinct', () => {
    const f = ledgerFixture([ledgerScope(1), ledgerScope(2)]);
    f.submit(1);
    const s = ledgerScope(2);
    const address = ledgerAddress(1, s);
    equal(f.ledger.reserve(ledgerOffer(1, s)), evidence(queuedFact()));
    f.env.nextCorrelation = 1;
    equal(f.ledger.dispatch(address), evidence(acceptedFact()));
    equal(f.state(0).pending[0].mapping.correlationId, 1);
    equal(f.state(1).pending[0].mapping.correlationId, 1);
    equal(f.calls.length, 2);
  });

  check(
    cases.length === 137 && new Set(cases.map((item) => item.id)).size === 137,
    'complete register',
  );
  return { cases, failures };
}
