// DC09.7H2 — A001–A080 of the frozen Match oracle register.
// This partial register is intentionally NOT the final 128-case suite.
import { createInputLeaseController } from '../../src/match/authority/input/createInputLeaseController.ts';
import {
  MAX, check, equal, frozen, throws, ok, denied, held, ref, scope, clock,
  sample, release, semanticBinding, leaseFixture, heldIntent, releaseIntent,
  schedulerFixture, ledgerFixture, ledgerScope, ledgerAddress, ledgerOffer,
  evidence, queuedFact, acceptedFact, terminalFact, unknownFact, retiredFact,
  notRecordedFact, externalDenied, reservedTerminalBytes,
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
    const input = scope(), f = leaseFixture([input]);
    const old = f.controller.snapshot();
    input.bindingRevision = 99;
    equal(f.slot().scope, scope());
    check(frozen(old) && frozen(f.controller.snapshot()), 'mutable snapshot');
    f.grant(scope());
    equal(old.slots[0].phase, 'none');
  });
  test('A002', 'Invalid scope or canonical ref', () => {
    const f = leaseFixture();
    let reads = 0;
    const malformed = { ...scope(), get targetId() { reads++; return 21; } };
    for (const bad of [malformed, { ...scope(), runId: 'A'.repeat(21) + 'B' },
      { ...scope(), extra: true }, { ...scope(), bindingRevision: -0 }])
      equal(f.controller.grant(bad), denied('invalidInput'));
    equal(reads, 0);
    equal(f.reads, []);
    equal(f.calls, []);
    equal(f.slot().phase, 'none');
  });
  test('A003', 'Unknown stream no allocation', () => {
    const f = leaseFixture(), before = f.controller.snapshot();
    equal(f.controller.grant(scope(1, 2)), denied('unknownScope'));
    equal(f.controller.dispatch(sample(scope(1, 2), ref(100), 1, 1000)), denied('unknownScope'));
    equal(f.controller.snapshot(), before);
    equal(f.reads, []);
  });
  test('A004', 'Grant requires active owner proof', () => {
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
  test('A005', 'Grant neutral no submit or deadline', () => {
    const f = leaseFixture();
    f.grant();
    equal([f.slot().phase, f.slot().deadline, f.slot().receivedRevision,
      f.slot().admittedRevision, f.slot().possibleActive], ['offeredNeutral', null, 0, 0, false]);
    equal(f.calls, []);
  });
  test('A006', 'One active stream cap', () => {
    const s1 = scope(), s2 = scope(1, 2), f = leaseFixture([s1, s2]);
    f.grant(s1, ref(100));
    f.grant(s2, ref(101));
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(1, 1000, 'drive', s2, ref(101)), denied('capacity'));
    equal(f.calls.length, 1);
    equal([f.slot(0).possibleActive, f.slot(1).possibleActive], [true, false]);
  });
  test('A007', 'Four approved record cap', () => {
    const scopes = [1, 2, 3, 4].map((n) => scope(1, n));
    const f = leaseFixture(scopes);
    equal(f.controller.snapshot().slots.length, 4);
    equal(f.controller.grant(scope(1, 5)), denied('unknownScope'));
    throws(() => createInputLeaseController({ clockGeneration: 1,
      scopes: [...scopes, scope(1, 5)] }, f.ports));
    equal(f.calls, []);
  });
  test('A008', 'Independent participant instances', () => {
    const s1 = scope(), s2 = scope(2), f = leaseFixture([s1, s2]), other = leaseFixture();
    f.grant(s1, ref(100));
    f.grant(s2, ref(101));
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(1, 1000, 'drive', s2, ref(101)), ok('accepted'));
    equal(f.calls.map((c) => c.binding.participantId), [1, 2]);
    equal(other.slot().phase, 'none');
    equal(other.calls, []);
  });
  test('A009', 'First accepted active deadline', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.calls, [{ kind: 'set', binding: semanticBinding(scope()), level: 'drive' }]);
    equal([f.slot().deadline, f.slot().lastReceipt, f.slot().possibleActive,
      f.slot().admittedRevision], [1250, 1000, true, 1]);
    equal(f.slot().pending.length, 1);
  });
  test('A010', 'Unchanged refresh no submit', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1050;
    equal(f.send(2, 1050), ok('renewed'));
    equal(f.calls.length, 1);
    equal([f.slot().deadline, f.slot().pending.length], [1300, 0]);
  });
  test('A011', 'Changed level submits once', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1050;
    equal(f.send(2, 1050, 'brake'), ok('accepted'));
    equal(f.calls.map((c) => c.level), ['drive', 'brake']);
    equal([f.slot().deadline, f.slot().admittedRevision], [1300, 2]);
  });
  test('A012', 'Dependent pending forces submit', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1050;
    equal(f.send(2, 1050, 'coast'), ok('accepted'));
    equal(f.calls.map((c) => c.level), ['drive', 'coast']);
    equal(f.slot().pending.map((x) => x.revision), [1, 2]);
    equal([f.slot().possibleActive, f.slot().deadline], [true, 1300]);
  });
  test('A013', 'Rejection no renew', () => {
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
  test('A014', 'Unknown submit fences custody', () => {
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
  test('A015', 'Receipt1000 dispatch1030 deadline1250', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1030;
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.slot().deadline, 1250);
    equal(f.slot().lastReceipt, 1000);
  });
  test('A016', 'Receipt1100 dispatch1199 deadline1350', () => {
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
  test('A018', 'Prior deadline equality expires', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1250;
    equal(f.send(2, 1240), denied('expired'));
    equal([f.slot().phase, f.slot().fenceReason, f.slot().deadline], ['fenced', 'expired', null]);
    equal(f.calls.length, 1);
  });
  test('A019', 'Duplicate revision no renew', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1050;
    equal(f.send(1, 1050), denied('stale'));
    equal(f.slot().deadline, 1250);
    equal(f.calls.length, 1);
  });
  test('A020', 'Older revision no renew', () => {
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
  test('A021', 'Old receipt after last qualifying rejected', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1050;
    equal(f.send(1, 1050), ok('accepted'));
    f.env.now = 1060;
    equal(f.send(2, 1040), denied('stale'));
    equal([f.slot().deadline, f.slot().lastReceipt], [1300, 1050]);
    equal(f.calls.length, 1);
  });
  test('A022', 'Fractional99.5ms fresh', () => {
    const f = leaseFixture();
    f.grant();
    f.env.now = 1099.5;
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.slot().deadline, 1250);
  });
  test('A023', 'Future receipt denied', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1001), denied('invalidInput'));
    equal(f.controller.dispatch(sample(scope(), ref(100), 1, 1000, 'drive', 2)), denied('invalidInput'));
    equal(f.slot().receivedRevision, 0);
    equal(f.calls, []);
  });
  test('A024', 'Equal monotonic sample valid', () => {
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
  test('A026', 'Counter max no wrap', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    equal(f.send(MAX, 1000), ok('accepted'));
    equal([f.slot().receivedRevision, f.slot().phase, f.slot().fenceReason], [MAX, 'fenced', 'exhausted']);
    equal(f.send(1, 1000), denied('stale'));
    equal(f.send(MAX + 1, 1000), denied('invalidInput'));
    equal(f.calls.length, 2);
  });
  test('A027', 'Stale scope rebind denial', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000, 'drive', { ...scope(), bindingRevision: 3 }), denied('unknownScope'));
    f.observations[0].scope.bindingRevision = 3;
    equal(f.send(1, 1000), denied('notEligible'));
    equal(f.slot().fenceReason, 'revoked');
    equal(f.calls, []);
  });
  test('A028', 'Explicit release fence', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    f.env.now = 1100;
    equal(f.controller.release(release(scope(), ref(100), 2)), ok('accepted'));
    equal(f.calls[1], { kind: 'release', binding: semanticBinding(scope()) });
    equal([f.slot().phase, f.slot().deadline, f.slot().possibleActive], ['fenced', null, true]);
  });
  test('A029', 'Expiry wake without tick', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.now = 1250;
    equal(f.controller.checkExpiry(), held('safety'));
    equal(f.env.boundary.completedTick, 0);
    equal(f.slot().phase, 'fenced');
    equal(f.calls.length, 1);
  });
  test('A030', 'Late same ref cannot reopen', () => {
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
  test('A031', 'Old duplicate release evidence only', () => {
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
  test('A032', 'New grant exact neutral no pending', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.commit(1, 'drive', 1, 2);
    equal(f.controller.release(release(scope(), ref(100), 2)), ok('accepted'));
    equal(f.controller.grant(scope()), held('safety'));
    f.commit(2, 'coast', 2, 4);
    f.grant(scope(), ref(101));
    equal([f.slot().phase, f.slot().receivedRevision, f.slot().deadline], ['offeredNeutral', 0, null]);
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
  test('A034', 'Two release reserve positions', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 6; i++) f.stage(heldIntent(i), i);
    f.stage(releaseIntent(7), 7);
    f.stage(releaseIntent(8), 8);
    equal(f.queued().map((e) => e.intent.kind),
      ['held', 'held', 'held', 'held', 'held', 'held', 'release', 'release']);
    equal(f.dispatches, []);
  });
  test('A035', 'Ninth total denied', () => {
    const f = schedulerFixture([1]);
    for (let i = 1; i <= 6; i++) f.stage(heldIntent(i), i);
    f.stage(releaseIntent(7), 7);
    f.stage(releaseIntent(8), 8);
    const before = f.queued();
    equal(f.scheduler.stage(releaseIntent(9)), denied('capacity'));
    equal(f.queued(), before);
  });
  test('A036', 'No release leapfrog', () => {
    const f = schedulerFixture([1]);
    f.stage(heldIntent(1), 1);
    f.stage(releaseIntent(2, scope(), true), 2);
    f.env.dispatchHook = () => ({ kind: 'deferred' });
    f.begin();
    const result = f.batch();
    equal([result.kind, result.reason], ['held', 'requiredRelease']);
    equal(f.dispatches, [[1, 1, 'held', 1000]]);
    equal(f.queued().map((e) => e.order), [1, 2]);
  });
  test('A037', 'Fence cancels only unsubmitted', () => {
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
    equal(f.queued().map((e) => e.order), [3]);
    check(f.accepted[0] === accepted, 'accepted entry changed');
    const g = schedulerFixture([1]);
    g.stage(heldIntent(1), 1);
    g.stage(heldIntent(2), 2);
    g.env.dispatchHook = () => { throw new Error('unknown submit'); };
    g.begin();
    equal(g.batch().reason, 'unknownAdmission');
    const before = g.scheduler.snapshot();
    equal(g.scheduler.fenceHeld(scope(), ref(100)), held('unknownAdmission'));
    equal(g.scheduler.snapshot(), before);
    equal(g.retired, []);
  });
  test('A038', 'Accepted and unknown preserved', () => {
    const f = leaseFixture();
    f.grant();
    equal(f.send(1, 1000), ok('accepted'));
    f.env.submitMode = 'throw';
    equal(f.send(2, 1000), held('unknownAdmission'));
    equal(f.slot().pending.map((e) => e.correlationId), [1, null]);
    equal(f.controller.fence(scope(), 'interrupted'), denied('faulted'));
    equal(f.slot().pending.length, 2);
    equal(f.calls.length, 2);
  });
  test('A039', 'Aggregate refresh20/40Hz', () => {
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
  test('A040', 'No opportunity catch-up burst', () => {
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
    f.env.submitHook = () => { during = f.state(); };
    f.dispatch(1);
    equal([during.highWater, during.pending[0].custody, during.pending[0].mapping],
      [1, 'unknown', null]);
    equal(f.calls, [[1, { kind: 'remove', payload: 'part21' }]]);
    equal(f.state().pending[0].mapping, {
      incarnation: ref(3), timeline: 1, correlationId: 1, earliestEligibleTick: 1,
    });
  });
  test('A042', 'Ordinal gap retires lower', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.submit(3);
    equal(f.state().highWater, 3);
    equal(f.ledger.status(f.address(2)), evidence(retiredFact()));
    equal(f.ledger.reserve(f.offer(2)), evidence(retiredFact()));
    equal(f.ledger.dispatch(f.address(2)), evidence(retiredFact()));
    equal(f.calls.length, 2);
    equal(f.state().pending.map((e) => e.ref.operationOrdinal), [1, 3]);
  });
  test('A043', 'Jump32 accepted', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.submit(33);
    equal(f.state().highWater, 33);
    equal(f.state().fenced, false);
    equal(f.calls.length, 2);
    equal(f.ledger.status(f.address(32)), evidence(retiredFact()));
  });
  test('A044', 'Jump33 fence', () => {
    const f = ledgerFixture();
    f.reserve(1);
    equal(f.ledger.reserve(f.offer(34)), denied('conflict'));
    equal([f.state().highWater, f.state().fenced], [1, true]);
    equal(f.ledger.dispatch(f.address(1)), denied('notEligible'));
    equal(f.calls, []);
    equal(f.state().pending.length, 1);
  });
  test('A045', 'Duplicate exact no call', () => {
    const f = ledgerFixture();
    f.submit(1);
    const original = f.state().pending[0];
    equal(f.ledger.reserve(f.offer(1)), evidence(acceptedFact()));
    equal(f.ledger.dispatch(f.address(1)), evidence(acceptedFact()));
    check(f.state().pending[0] === original, 'duplicate changed custody');
    equal(f.calls.length, 1);
  });
  test('A046', 'Conflicting nonce fault', () => {
    const f = ledgerFixture();
    f.submit(1);
    const original = f.state().pending[0];
    equal(f.ledger.reserve({ ...f.offer(1), ref: f.address(1, 1, 99).ref }), denied('conflict'));
    equal(f.state().fenced, true);
    check(f.state().pending[0] === original, 'conflict replaced accepted record');
    equal(f.calls.length, 1);
  });
  test('A047', 'Conflicting semantic/context fault', () => {
    for (const change of [{ semantic: { kind: 'remove', payload: 'part22' } },
      { semantic: { kind: 'create', payload: 'part21' } }, { actionContextRef: ref(99) }]) {
      const f = ledgerFixture();
      f.reserve(1);
      const original = f.state().pending[0];
      equal(f.ledger.reserve({ ...f.offer(1), ...change }), denied('conflict'));
      equal(f.state().fenced, true);
      check(f.state().pending[0] === original, 'changed original intent');
      equal(f.calls, []);
    }
  });
  test('A048', 'Malformed/unauthorized no allocation', () => {
    const f = ledgerFixture();
    const before = f.state();
    let getters = 0;
    const malformed = { ...f.offer(1), get semantic() { getters++; return {}; } };
    for (const input of [malformed, { ...f.offer(1), ref: { operationOrdinal: 0, requestId: ref(1) } },
      { ...f.offer(1), ref: { operationOrdinal: 1, requestId: 'A'.repeat(21) + 'B' } },
      { ...f.offer(1), extra: true }])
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
  test('A050', 'Above high-water read-only', () => {
    const f = ledgerFixture();
    f.reserve(1);
    const before = f.state();
    equal(f.ledger.status(f.address(2)), evidence(notRecordedFact()));
    equal(f.ledger.status(f.address(MAX)), evidence(notRecordedFact()));
    equal(f.state(), before);
    equal(f.calls, []);
  });
  test('A051', 'Active-only status', () => {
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
  test('A052', 'Wrong owner/ref denied', () => {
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
  test('A053', 'Rebind retains high-water', () => {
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
  test('A054', 'New run denies old scope', () => {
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
  test('A055', 'Maximum ordinal no wrap', () => {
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
  test('A056', 'Reentrant duplicate no second call', () => {
    const f = ledgerFixture();
    f.reserve(1);
    let nested;
    f.env.submitHook = () => {
      nested = [f.ledger.reserve(f.offer(1)), f.ledger.dispatch(f.address(1)),
        f.ledger.status(f.address(1))];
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
    check(f.state().pending.every((e, i) => e === original[i]), 'pending eviction');
    equal(f.state().terminal[0].ref.operationOrdinal, 33);
    equal(f.calls, []);
  });
  test('A058', 'Terminal128 oldest eviction', () => {
    const f = ledgerFixture();
    f.env.mode = 'rejected';
    for (let i = 1; i <= 129; i++) {
      f.reserve(i);
      equal(f.ledger.dispatch(f.address(i)), evidence({ kind: 'gameRejected' }));
    }
    equal(f.state().terminal.map((e) => e.ref.operationOrdinal),
      Array.from({ length: 128 }, (_, i) => i + 2));
    equal([f.state().highWater, f.state().pending.length], [129, 0]);
    equal(f.ledger.status(f.address(1)), evidence(retiredFact()));
    equal(f.ledger.status(f.address(2)), evidence({ kind: 'gameRejected' }));
    equal(f.calls.length, 129);
  });
  test('A059', 'Terminal119999/120000 age', () => {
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
  test('A060', 'Pending never age-evicted', () => {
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
  test('A061', 'Payload64KiB boundary', () => {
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
  test('A062', 'Metadata/detail2048 boundary', () => {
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
  test('A063', 'Receipt reserve failure no effect', () => {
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
  test('A064', 'Immutable copied evidence', () => {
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
  test('A066', 'Dispatch250ms expires', () => {
    const f = ledgerFixture();
    f.reserve(1);
    f.env.now = 1250;
    equal(f.ledger.dispatch(f.address(1)), evidence(externalDenied('expired')));
    equal(f.state().pending, []);
    equal(f.state().terminal[0].fact, externalDenied('expired'));
    equal(f.calls, []);
  });
  test('A067', 'Accepted not externally expired', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.env.now = 1250;
    equal(f.ledger.maintenance(), ok('unchanged'));
    equal(f.ledger.dispatch(f.address(1)), evidence(acceptedFact()));
    equal(f.state().pending[0].custody, 'accepted');
    equal(f.calls.length, 1);
  });
  test('A068', 'Unknown call retains possible accepted', () => {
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
  test('A069', 'Actual scoped correlation required', () => {
    for (const patch of [{ participantId: 2 }, { correlationId: 2 }, { timeline: 2 },
      { semanticKind: 'create' }, { completedTick: 2 }, { incarnation: ref(99) }]) {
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
  test('A070', 'Lost result status no replay', () => {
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
  test('A071', 'Postcommit delivery fault fact retained', () => {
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
    throws(() => deliver(message, (result) => {
      equal(result, evidence(terminalFact()));
      check(f.state().terminal[0] === original, 'delivery preceded commit custody');
      throw new Error('injected postcommit delivery fault');
    }));
    equal(sent, [evidence(terminalFact())]);
    check(f.state().terminal[0] === original, 'delivery fault replaced terminal');
    f.env.commitHook = () => { throw new Error('must not fetch terminal again'); };
    equal(f.ledger.captureCommitted(f.primary, f.address(1).ref), evidence(terminalFact()));
    equal(f.ledger.status(f.address(1)), evidence(terminalFact()));
    equal(f.env.boundary.completedTick, 1);
    equal(f.calls.length, 1);
  });
  test('A072', 'Stale terminal epoch preserved', () => {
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
    equal([f.state().pending[0].observation.fact, f.state().pending[0].observation.unknown],
      [queuedFact(), true]);
    equal(f.state().pending[0].fact, acceptedFact());
    f.ownerCommit(1);
    f.capture(1);
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('terminalReaction'));
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('unchanged'));
    equal(f.ledger.mergeObserved(f.address(1), unknownFact()), ok('unchanged'));
    equal([f.state().terminal[0].observation.fact, f.state().terminal[0].observation.unknown,
      f.state().terminal[0].observation.terminalReactions], [terminalFact(), false, 1]);
    equal(f.calls.length, 1);
  });
  test('A074', 'Late admission no downgrade', () => {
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
  test('A075', 'Contradictory terminal fault', () => {
    const f = ledgerFixture();
    f.submit(1);
    f.ownerCommit(1);
    f.capture(1);
    equal(f.ledger.mergeObserved(f.address(1), terminalFact()), ok('terminalReaction'));
    const original = f.state().terminal[0];
    equal(f.ledger.mergeObserved(f.address(1), terminalFact(1, 1, 'executionRejected')), denied('conflict'));
    equal(f.state().fenced, true);
    check(f.state().terminal[0] === original, 'contradiction replaced history');
    equal(f.state().terminal[0].observation.terminalReactions, 1);
  });
  test('A076', 'Unsolicited result no allocation', () => {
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
  test('A077', 'Observation10s deadline', () => {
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
  test('A078', 'Retry1s then2s bound', () => {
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
    equal([f.state().pending[0].observation.attempts, f.state().pending[0].observation.lastAttemptAt], [3, 4000]);
    equal(f.calls.length, 1);
  });
  test('A079', 'Rate2/s burst2', () => {
    const f = ledgerFixture([ledgerScope(), ledgerScope(2)]);
    for (let i = 1; i <= 3; i++) { f.reserve(i); f.observe(i); }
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
  test('A080', 'Suspect route no retry', () => {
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

  check(cases.length === 80 && new Set(cases.map((item) => item.id)).size === 80, 'partial register');
  return { cases, failures };
}
