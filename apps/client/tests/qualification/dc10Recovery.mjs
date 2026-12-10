// DC10.6G — first oracle packet R001–R040. Remaining frozen cases follow
// in the same suite before hosted qualification; never claim partial denominator PASS.
import {
  check, equal, frozen, ref, ok, denied, unchanged, recipient, identity, known,
  unavailable, safety, custody, pending, accepted, committed, noResult, unknown,
  interruptFixture, endFixture, cleanupOrder,
} from './dc10RecoveryFixture.mjs';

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

  test('R001', 'Idle stop fences both routes', () => {
    const f = interruptFixture();
    const s = ok(f.stop());
    equal(s.status, 'interrupted');
    equal(s.generation, 2);
    equal(s.fences, [true, true]);
    equal(s.boundary, known());
    equal(s.decision, 'conditional');
    equal(f.calls, [['fence', 'host'], ['fence', 'guest'], ['stop', 1], ['safety']]);
    equal(f.actual.runner.snapshot().status, 'interrupted');
    equal(f.actual.runner.snapshot().accumulator.debtSeconds, 0);
    f.assertNoSteps();
  });
  test('R002', 'Busy stop latched not interrupted', () => {
    const f = interruptFixture();
    let during;
    f.actual.env.stepHook = () => { during = ok(f.stop()); };
    f.actual.pump(17);
    equal(during.status, 'stopping');
    equal(during.decision, null);
    equal(during.boundary, known());
    equal(f.calls, [['fence', 'host'], ['fence', 'guest'], ['stop', 1]]);
    f.env.proof = safety(1);
    equal(ok(f.controller.observeSettlement(2)).status, 'interrupted');
    f.assertNoSteps([1]);
  });
  test('R003', 'Busy commit retained once', () => {
    const f = interruptFixture();
    f.actual.env.stepHook = () => { ok(f.stop()); };
    f.actual.pump(100);
    f.env.proof = safety(1);
    const s = ok(f.controller.observeSettlement(2));
    equal(s.boundary, known(1));
    equal(s.decision, 'conditional');
    equal(f.actual.runner.snapshot().accumulator.completedSteps, 1);
    equal(f.actual.runner.snapshot().accumulator.debtSeconds, 0);
    equal(f.controller.observeSettlement(2), denied('wrongPhase'));
    f.actual.pump(101);
    f.assertNoSteps([1]);
  });
  test('R004', 'Busy precommit fault no tick', () => {
    const f = interruptFixture();
    // Independent faulted settlement for a stop latched during owner work;
    // actual prior runner has not executed a tick.
    f.env.stopHook = () => ({ kind: 'latched' });
    equal(ok(f.stop()).status, 'stopping');
    f.env.settlementHook = () => ({ kind: 'faulted', boundary: unavailable() });
    const s = ok(f.controller.observeSettlement(2));
    equal(s.status, 'ending');
    equal(s.boundary, known());
    equal(s.fault, true);
    check(!f.calls.some((item) => item[0] === 'safety'), 'faulted root read');
    f.assertNoSteps();
  });
  test('R005', 'Postcommit delivery fault preserves tick', () => {
    const f = interruptFixture();
    f.actual.env.stepMode = 'deliveryFailed';
    f.actual.env.stepHook = () => { ok(f.stop()); };
    f.actual.pump(17);
    const s = ok(f.controller.observeSettlement(2));
    equal(s.boundary, known(1));
    equal(s.status, 'ending');
    equal(f.actual.runner.snapshot().accumulator.completedSteps, 1);
    f.assertNoSteps([1]);
  });
  test('R006', 'Stale stop generation denied', () => {
    const f = interruptFixture();
    equal(f.controller.requestStop(2, 'routeLost'), denied('stale'));
    equal(f.calls, []);
    equal(f.controller.snapshot().status, 'active');
    f.assertNoSteps();
  });
  test('R007', 'Duplicate stop no owner call', () => {
    const f = interruptFixture();
    ok(f.stop());
    const before = f.calls.slice();
    equal(f.controller.requestStop(1, 'routeLost'), denied('stale'));
    equal(f.controller.requestStop(2, 'routeLost'), unchanged);
    equal(f.calls, before);
    f.assertNoSteps();
  });
  test('R008', 'Reentrant end dominates recovery', () => {
    const f = interruptFixture();
    f.env.fenceHook = (who) => {
      if (who.seat === 'host') equal(f.controller.requestStop(2, 'explicitEnd'), denied('busy'));
      return true;
    };
    const s = ok(f.stop());
    equal(s.status, 'ending');
    equal(s.decision, 'end');
    equal(f.calls, [['fence', 'host'], ['fence', 'guest'], ['stop', 1]]);
    f.assertNoSteps();
  });
  test('R009', 'First route fence fault still fences other', () => {
    const f = interruptFixture();
    f.env.fenceHook = (who) => {
      if (who.seat === 'host') throw new Error('injected fence fault');
      return true;
    };
    const s = ok(f.stop());
    equal(s.status, 'ending');
    equal(s.fences, [false, true]);
    equal(s.fault, true);
    equal(f.calls, [['fence', 'host'], ['fence', 'guest'], ['stop', 1]]);
    f.assertNoSteps();
  });
  test('R010', 'Runner fence failure blocks continuation', () => {
    const f = interruptFixture();
    f.env.stopHook = () => ({ kind: 'faulted', boundary: known() });
    const s = ok(f.stop());
    equal(s.status, 'ending');
    equal(s.fault, true);
    equal(s.decision, 'end');
    equal(s.fences, [true, true]);
    f.assertNoSteps();
  });
  test('R011', 'Neutral complete custody conditional', () => {
    const f = interruptFixture();
    f.env.proof.custody = custody(
      { highWater: 2, nextOrdinal: 3, pending: [pending(2)] }, {},
      [accepted(0, 7)],
    );
    const s = ok(f.stop());
    equal(s.decision, 'conditional');
    equal(s.custody, f.env.proof.custody);
    check(frozen(s), 'mutable observation');
    f.assertNoSteps();
  });
  test('R012', 'Neutral pending activation impossible end', () => {
    const f = interruptFixture();
    f.env.proof.affected[0].pendingRisk = 'conflicting';
    f.env.proof.nonadvancingPath = 'impossible';
    f.env.proof.custody = custody({ highWater: 1, nextOrdinal: 2, pending: [pending()] }, {}, [accepted()]);
    const s = ok(f.stop());
    equal(s.status, 'ending');
    equal(s.decision, 'end');
    equal(s.custody.accepted, [accepted()]);
    f.assertNoSteps();
  });
  test('R013', 'Active queued release impossible end', () => {
    const f = interruptFixture();
    f.env.proof.affected[0].observation = 'active';
    f.env.proof.affected[0].pendingRisk = 'conflicting';
    f.env.proof.nonadvancingPath = 'impossible';
    f.env.proof.custody = custody({ highWater: 2, nextOrdinal: 3, pending: [pending(2)] }, {}, [accepted(0, 2)]);
    const s = ok(f.stop());
    equal(s.decision, 'end');
    equal(s.custody.ledgers[0].pending, [pending(2)]);
    f.assertNoSteps();
  });
  test('R014', 'Missing proof supported hold', () => {
    const f = interruptFixture();
    f.env.proof.affectedComplete = false;
    f.env.proof.affected = [];
    const s = ok(f.stop());
    equal(s.status, 'interrupted');
    equal(s.decision, 'hold');
    f.env.proof = safety();
    equal(ok(f.controller.assess(2)).decision, 'conditional');
    f.assertNoSteps();
  });
  test('R015', 'Unknown Full integrity end', () => {
    const f = interruptFixture();
    f.env.proof.integrity = 'unknown';
    const s = ok(f.stop());
    equal(s.status, 'ending');
    equal(s.decision, 'end');
    f.assertNoSteps();
  });
  test('R016', 'Guest silence not authority stop', () => {
    const f = interruptFixture();
    const s = ok(f.controller.observeGuestLoss());
    equal(s.status, 'active');
    equal(s.localGuestInterrupted, true);
    equal(s.fences, [false, false]);
    equal(f.calls, [['local', 'guest']]);
    equal(f.actual.runner.snapshot().status, 'active');
    f.assertNoSteps();
  });

  test('R017', 'Explicit leave no invented winner', () => {
    const f = endFixture();
    const s = ok(f.begin());
    equal(s.status, 'ending');
    equal(s.receipts.map((r) => r.domainOutcome), [unknown(), unknown()]);
    equal(s.receipts.map((r) => r.reason), ['explicitEnd', 'explicitEnd']);
  });
  test('R018', 'Committed result takes precedence', () => {
    const f = endFixture();
    f.env.terminal.outcomes = [committed('host-result'), committed('guest-result')];
    const s = ok(f.begin('deadline'));
    equal(s.receipts.map((r) => r.domainOutcome), [committed('host-result'), committed('guest-result')]);
    ok(f.close());
    equal(f.controller.snapshot().receipts, s.receipts);
  });
  test('R019', 'Coherent no committed result', () => {
    const f = endFixture();
    f.env.terminal.outcomes = [noResult(), noResult()];
    const s = ok(f.begin());
    equal(s.receipts.map((r) => r.domainOutcome), [noResult(), noResult()]);
    equal(s.receipts.map((r) => r.lastCoherentTick), [0, 0]);
  });
  test('R020', 'Unavailable result unknown', () => {
    const f = endFixture();
    f.env.terminal.coherent = false;
    f.env.terminal.boundary = unavailable();
    f.env.terminal.outcomes = [noResult(), noResult()];
    const s = ok(f.begin('integrity'));
    equal(s.receipts.map((r) => r.domainOutcome), [unknown(), unknown()]);
    equal(s.receipts.map((r) => r.lastCoherentTick), [null, null]);
  });
  test('R021', 'Unknown cannot downgrade committed', () => {
    const f = endFixture();
    f.env.historical[0] = committed('verified');
    ok(f.controller.observeCommitted(2, recipient()));
    f.env.terminal.coherent = false;
    f.env.terminal.boundary = unavailable();
    const s = ok(f.begin('integrity'));
    equal(s.receipts[0].domainOutcome, committed('verified'));
    equal(s.receipts[1].domainOutcome, unknown());
  });
  test('R022', 'Conflicting terminal evidence retains first', () => {
    const f = endFixture();
    f.env.historical[0] = committed('first');
    ok(f.controller.observeCommitted(2, recipient()));
    f.env.terminal.outcomes[0] = committed('conflicting');
    const s = ok(f.begin());
    equal(s.fault, true);
    equal(s.receipts[0].domainOutcome, committed('first'));
  });
  test('R023', 'Wrong scope end rejected', () => {
    const f = endFixture();
    equal(f.controller.begin({ ...f.request(), identity: { ...identity(), runId: ref(800) } }), denied('foreign'));
    equal(f.controller.begin({ ...f.request(), generation: 3 }), denied('stale'));
    equal(f.calls, []);
    equal(f.controller.snapshot().status, 'idle');
  });
  test('R024', 'End receipt immutable copy', () => {
    const f = endFixture();
    const ownerFact = committed('verified');
    f.env.terminal.outcomes[0] = ownerFact;
    f.env.terminal.custody = custody({ highWater: 1, nextOrdinal: 2, pending: [pending()] }, {}, [accepted()]);
    const s = ok(f.begin());
    ownerFact.result = 'changed';
    f.env.terminal.custody.accepted.length = 0;
    equal(s.receipts[0].domainOutcome, committed('verified'));
    equal(s.custody.accepted, [accepted()]);
    check(frozen(s), 'mutable terminal evidence');
  });
  test('R025', 'Duplicate end idempotent', () => {
    const f = endFixture();
    const s = ok(f.begin());
    const before = f.calls.slice();
    equal(f.begin(), unchanged);
    equal(f.controller.snapshot(), s);
    equal(f.calls, before);
  });
  test('R026', 'End seals before notification callback', () => {
    const f = endFixture();
    f.env.offerHook = (receipt) => {
      const current = f.controller.snapshot();
      equal(current.status, 'ending');
      equal(current.receipts[0], receipt);
      equal(current.notices[0], 'requested');
      equal(f.begin(), unchanged);
      return { kind: 'accepted' };
    };
    ok(f.begin());
    equal(ok(f.notify()).notices[0], 'accepted');
    equal(f.calls.filter((x) => x[0] === 'offer'), [['offer', 'host']]);
  });
  test('R027', 'Ineligible route no notification', () => {
    const f = endFixture();
    f.env.eligible[0] = false;
    ok(f.begin());
    equal(ok(f.notify()).notices[0], 'blocked');
    check(!f.calls.some((x) => x[0] === 'offer'), 'ineligible offer');
    ok(f.close());
    equal(f.releases(), cleanupOrder);
  });
  test('R028', 'Offer failure does not block disposal', () => {
    const f = endFixture();
    f.env.offerHook = () => { throw new Error('injected send failure'); };
    ok(f.begin());
    equal(ok(f.notify()).notices[0], 'faulted');
    equal(ok(f.close()).status, 'ended');
    equal(f.releases(), cleanupOrder);
  });
  test('R029', 'Notification1999 eligible', () => {
    const f = endFixture();
    equal(ok(f.begin()).noticeDeadline, 2000);
    f.env.now = 1999;
    equal(ok(f.notify()).notices[0], 'accepted');
    equal(f.calls.filter((x) => x[0] === 'offer'), [['offer', 'host']]);
  });
  test('R030', 'Notification2000 expires', () => {
    const f = endFixture();
    ok(f.begin());
    f.env.now = 2000;
    equal(f.notify(), denied('deadline'));
    equal(f.controller.snapshot().notices, ['expired', 'expired']);
    check(!f.calls.some((x) => x[0] === 'offer'), 'late offer');
  });
  test('R031', 'Earlier owner limit clips notification', () => {
    const f = endFixture({ ownerDeadline: 600 });
    equal(ok(f.begin()).noticeDeadline, 600);
    f.env.now = 600;
    equal(f.notify(), denied('deadline'));
    check(!f.calls.some((x) => x[0] === 'offer'), 'late offer');
  });
  test('R032', 'No remote ACK needed', () => {
    const f = endFixture();
    ok(f.begin());
    ok(f.notify());
    equal(ok(f.controller.observeDrain(2, recipient())).notices[0], 'accepted');
    equal(ok(f.close()).status, 'ended');
    equal(f.releases(), cleanupOrder);
  });
  test('R033', 'Cleanup ordered dependency trace', () => {
    const f = endFixture();
    ok(f.begin());
    const s = ok(f.close());
    equal(f.releases(), cleanupOrder);
    equal(s.cleanup.map((x) => x.status), Array(8).fill('released'));
  });
  test('R034', 'Cleanup requested before callback', () => {
    const f = endFixture();
    f.env.releaseHook = (slot) => {
      equal(f.slot(slot), 'requested');
      equal(f.close(), denied('busy'));
      return { kind: 'released' };
    };
    ok(f.begin());
    ok(f.close());
    equal(f.releases(), cleanupOrder);
  });
  test('R035', 'Pending cleanup not actual release', () => {
    const f = endFixture();
    f.env.releaseFacts.runnerInput = 'pending';
    ok(f.begin());
    equal(ok(f.close()).status, 'ended');
    equal(f.slot('runnerInput'), 'pending');
    equal(f.slot('consumers'), 'unrequested');
    equal(f.releases(), ['runnerInput', 'borrowedRoute', 'groupProof']);
  });
  test('R036', 'Cleanup fault independent releases continue', () => {
    const f = endFixture();
    f.env.releaseFacts.limitedHost = 'faulted';
    ok(f.begin());
    const s = ok(f.close());
    equal(s.fault, true);
    equal(f.slot('limitedHost'), 'faulted');
    equal(f.slot('limitedGuest'), 'released');
    equal(f.slot('borrowedRoute'), 'released');
    equal(f.slot('localPair'), 'unrequested');
  });
  test('R037', 'Unsafe dependency release blocked', () => {
    const f = endFixture();
    f.env.releaseFacts.consumers = 'pending';
    ok(f.begin());
    ok(f.close());
    equal(f.releases(), ['runnerInput', 'consumers', 'borrowedRoute', 'groupProof']);
    equal(f.slot('full'), 'unrequested');
    equal(f.slot('limitedHost'), 'unrequested');
  });
  test('R038', 'Duplicate disposal no second call', () => {
    const f = endFixture();
    ok(f.begin());
    ok(f.close());
    ok(f.close());
    equal(f.releases(), cleanupOrder);
  });
  test('R039', 'Close deadline separate from notice', () => {
    const f = endFixture();
    ok(f.begin());
    f.env.now = 1900;
    const s = ok(f.close());
    equal(s.noticeDeadline, 2000);
    equal(s.closeDeadline, 3900);
    equal(s.closeExpired, false);
    f.env.now = 3900;
    equal(ok(f.close()).closeExpired, true);
    equal(f.releases(), cleanupOrder);
  });
  test('R040', 'Late cleanup isolated from new generation', () => {
    const f = endFixture(), next = endFixture({ generation: 3 });
    f.env.releaseFacts.borrowedRoute = 'pending';
    ok(f.begin());
    ok(f.close());
    f.env.now = 2500;
    f.env.lateFacts.borrowedRoute = 'released';
    const before = next.controller.snapshot();
    equal(next.controller.observeRelease(2, 'borrowedRoute'), denied('stale'));
    const s = ok(f.controller.observeRelease(2, 'borrowedRoute'));
    equal(s.closeExpired, true);
    equal(f.slot('borrowedRoute'), 'released');
    equal(f.slot('groupProof'), 'unrequested');
    equal(next.controller.snapshot(), before);
    equal(next.calls, []);
    equal(f.releases(), cleanupOrder.slice(0, 7));
  });

  // Next packet appends R041–R080 and the incident fixture before any host run.
  check(cases.length === 40 && new Set(cases.map((item) => item.id)).size === 40, 'partial case register');
  return { cases, failures };
}
