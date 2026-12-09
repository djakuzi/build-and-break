// DC09.7H1 — A001–A040 of the frozen Match oracle register.
// This partial register is intentionally NOT the final 128-case suite.
import { createInputLeaseController } from '../../src/match/authority/input/createInputLeaseController.ts';
import {
  MAX, check, equal, frozen, throws, ok, denied, held, ref, scope, clock,
  sample, release, semanticBinding, leaseFixture, heldIntent, releaseIntent,
  schedulerFixture,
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

  check(cases.length === 40 && new Set(cases.map((item) => item.id)).size === 40, 'partial register');
  return { cases, failures };
}
