// DC10.6G — oracle packets R001–R080. Remaining frozen cases follow
// in the same suite before hosted qualification; never claim partial denominator PASS.
import {
  check, equal, frozen, ref, ok, denied, unchanged, recipient, identity, known,
  unavailable, safety, custody, pending, accepted, committed, noResult, unknown,
  interruptFixture, endFixture, cleanupOrder,
  incidentFixture, route, boundary, commandRef, MAX, ledgerFixture,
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


  test('R041', 'Original Run and Full identity required', () => {
    const f = incidentFixture();
    for (const patch of [{ runId: ref(999) }, { incarnation: ref(999) }, { timeline: 2 }]) {
      const request = f.startRequest();
      request.boundary = { ...request.boundary, identity: { ...identity(), ...patch } };
      equal(f.controller.start(request), denied('foreign'));
    }
    equal(f.calls, []);
    equal(f.controller.snapshot().phase, 'active');
  });
  test('R042', 'Wrong seat or agreement denied', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.transaction();
    const before = f.calls.slice();
    equal(f.controller.replace({ ...txn, recipient: recipient() }), denied('foreign'));
    equal(f.controller.replace({ ...txn, identity: { ...identity(), agreementRef: 'different' } }), denied('foreign'));
    equal(f.calls, before);
    equal(f.controller.snapshot().attempts, 0);
  });
  test('R043', 'Terminal Run cannot recover', () => {
    const f = incidentFixture();
    f.env.observation.eligibility = 'end';
    equal(f.start(), denied('notEligible'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.start(), denied('disposed'));
    equal(f.count('fence'), 1);
    equal(f.count('acquire'), 0);
  });
  test('R044', 'Same route continuity preserves sequence', () => {
    const f = incidentFixture();
    ok(f.start());
    const s = ok(f.same());
    equal(s.phase, 'boundObserved');
    equal(s.routes, [route(), route(1)]);
    equal(s.routes[1].nextSend, 7);
    equal(s.routes[1].nextReceive, 11);
    equal(s.routes[1].proofVersion, 1);
    equal(s.committed, null);
    equal(f.count('commit'), 0);
  });
  test('R045', 'Open route with sequence gap denied', () => {
    const f = incidentFixture();
    ok(f.start());
    f.env.sameEligible = false;
    equal(f.same(), denied('notEligible'));
    const s = f.controller.snapshot();
    equal(s.phase, 'interrupted');
    equal(s.oldRetired, true);
    equal(s.routes[1], route(1));
    equal(s.parentDeadline, 180000);
    equal(f.count('commit'), 0);
  });
  test('R046', 'Old child4999 eligible', () => {
    const f = incidentFixture();
    equal(ok(f.start()).phaseDeadline, 5000);
    f.env.now = 4999;
    equal(ok(f.same()).phase, 'boundObserved');
    equal(f.count('same'), 1);
  });
  test('R047', 'Old child5000 retires only route', () => {
    const f = incidentFixture();
    ok(f.start());
    f.env.now = 5000;
    equal(f.same(), denied('deadline'));
    const s = f.controller.snapshot();
    equal(s.phase, 'interrupted');
    equal(s.oldRetired, true);
    equal(s.parentDeadline, 180000);
    equal(f.count('same'), 0);
    equal(f.count('fence'), 0);
  });
  test('R048', 'Parent179999 versus180000', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    f.env.now = 179999;
    equal(ok(f.wake()).phase, 'interrupted');
    f.env.now = 180000;
    equal(f.wake(), denied('deadline'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('fence'), 1);
  });
  test('R049', 'Parent clipped acquisition deadline', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    f.env.now = 179000;
    const s = ok(f.controller.replace(f.transaction()));
    equal(s.phaseDeadline, 180000);
    equal(s.parentDeadline, 180000);
    f.env.now = 180000;
    equal(f.wake(), denied('deadline'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('acquire'), 1);
  });
  test('R050', 'Q phase equality expiry', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.handshake();
    equal(f.controller.snapshot().phaseDeadline, 20000);
    f.env.now = 19999;
    equal(ok(f.wake()).phase, 'handshake');
    f.env.now = 20000;
    equal(f.q(txn, 'challenged'), denied('deadline'));
    equal(f.controller.snapshot().phase, 'interrupted');
    equal(f.controller.snapshot().cooldownUntil, 22000);
    equal(f.count('abort'), 1);
    equal(f.count('commit'), 0);
  });
  test('R051', 'Backward or foreign clock fault', () => {
    for (const patch of [{ now: 99 }, { clockGeneration: 2 }]) {
      const f = incidentFixture();
      f.env.now = 100;
      ok(f.start());
      Object.assign(f.env, patch);
      equal(f.wake(), { kind: 'faulted', reason: 'integrity' });
      equal(f.controller.snapshot().phase, 'ending');
      equal(f.count('fence'), 1);
    }
  });
  test('R052', 'Duplicate incident no reset', () => {
    const f = incidentFixture();
    const s = ok(f.start());
    const before = f.calls.slice();
    f.env.now = 4500;
    equal(f.start(), unchanged);
    equal(f.controller.snapshot(), s);
    equal(f.calls, before);
  });
  test('R053', 'Rolling third incident denied', () => {
    const f = incidentFixture();
    ok(f.start());
    f.completeSame();
    ok(f.newIncident(602, 1000));
    f.completeSame(ref(703));
    equal(f.newIncident(603, 2000), denied('capacity'));
    equal(f.controller.snapshot().starts, [0, 1000]);
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('fence'), 1);
  });
  test('R054', 'Rolling window equality releases slot', () => {
    const f = incidentFixture();
    ok(f.start());
    f.completeSame();
    ok(f.newIncident(602, 1000));
    f.completeSame(ref(703));
    const s = ok(f.newIncident(603, 60000));
    equal(s.starts, [1000, 60000]);
    equal(s.parentDeadline, 240000);
    equal(s.phaseDeadline, 65000);
    equal(f.count('fence'), 0);
  });
  test('R055', 'Replacement attempt cap two', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const a = f.transaction(), b = f.transaction(703, 802);
    ok(f.controller.replace(a));
    ok(f.controller.abort(a));
    f.env.now = 7000;
    ok(f.controller.replace(b));
    equal(f.controller.abort(b), denied('capacity'));
    equal(f.controller.snapshot().attempts, 2);
    equal(f.controller.replace(f.transaction(704, 803)), denied('disposed'));
    equal(f.count('acquire'), 2);
    equal(f.count('abort'), 2);
  });
  test('R056', 'Cooldown1999 versus2000', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const a = f.transaction(), b = f.transaction(703, 802);
    ok(f.controller.replace(a));
    equal(ok(f.controller.abort(a)).cooldownUntil, 7000);
    f.env.now = 6999;
    equal(f.controller.replace(b), denied('notEligible'));
    equal(f.count('acquire'), 1);
    f.env.now = 7000;
    equal(ok(f.controller.replace(b)).attempts, 2);
    equal(f.count('acquire'), 2);
  });
  test('R057', 'Quarantined old resource blocks acquire', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    f.env.acquireEligible = false;
    equal(f.controller.replace(f.transaction()), { kind: 'held', reason: 'cleanup' });
    equal(f.controller.snapshot().attempts, 0);
    equal(f.count('acquire'), 0);
    f.env.acquireEligible = true;
    equal(ok(f.controller.replace(f.transaction())).attempts, 1);
  });
  test('R058', 'Same route no replacement attempt', () => {
    const f = incidentFixture();
    ok(f.start());
    f.completeSame();
    const s = f.controller.snapshot();
    equal(s.phase, 'active');
    equal(s.attempts, 0);
    equal(f.count('acquire'), 0);
    equal(f.count('commit'), 0);
  });
  test('R059', 'Distinct endpoint and old fence required', () => {
    const f = incidentFixture();
    ok(f.start());
    equal(f.controller.replace(f.transaction()), denied('wrongPhase'));
    f.retire();
    equal(f.controller.replace(f.transaction(702, 202)), denied('stale'));
    equal(f.controller.replace(f.transaction(702, 201)), denied('stale'));
    equal(f.count('acquire'), 0);
    equal(ok(f.controller.replace(f.transaction())).attempts, 1);
  });
  test('R060', 'Wrong Q identity or stage denied', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.handshake();
    const before = f.calls.slice();
    equal(f.q({ ...txn, endpointRef: ref(999) }, 'challenged'), denied('stale'));
    equal(f.q(txn, 'proved'), denied('wrongPhase'));
    equal(f.calls, before);
    equal(f.controller.snapshot().stage, 'hello');
    equal(f.count('commit'), 0);
  });
  test('R061', 'Precommit abort preserves old fence', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    const s = ok(f.controller.abort(txn));
    equal(s.oldRetired, true);
    equal(s.routes[1], route(1));
    equal(s.transaction, null);
    equal(s.proposedGeneration, null);
    equal(s.committed, null);
    equal(f.count('abort'), 1);
    equal(f.count('commit'), 0);
    equal(f.same(), denied('wrongPhase'));
  });
  test('R062', 'Proposed generation not published', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    f.prepare();
    const s = f.controller.snapshot();
    equal(s.proposedGeneration, 2);
    equal(s.routes[1], route(1));
    equal(s.committed, null);
    equal(f.count('commit'), 0);
  });
  test('R063', 'Commit rotates once and resets sequence', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.rebind();
    const s = f.controller.snapshot();
    const expected = { ...route(1), endpointRef: ref(801), generation: 2,
      nextSend: 1, nextReceive: 1, proofVersion: 2 };
    equal(s.routes, [route(), expected]);
    equal(s.committed, { transaction: txn, route: expected });
    equal(s.phase, 'boundObserved');
    equal(f.count('commit'), 1);
    equal(s.boundary, boundary());
    check(frozen(s.committed), 'mutable binding receipt');
  });
  test('R064', 'Generation exhaustion no wrap', () => {
    const f = incidentFixture({ guestRoute: { generation: MAX } });
    ok(f.start());
    f.retire();
    const txn = f.handshake();
    ok(f.q(txn, 'challenged'));
    ok(f.q(txn, 'proved'));
    equal(f.q(txn, 'prepared', MAX), denied('exhausted'));
    equal(f.controller.snapshot().routes[1].generation, MAX);
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('commit'), 0);
  });
  test('R065', 'Duplicate accept same immutable receipt', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    const a = ok(f.q(txn, 'accepted', 2));
    const b = ok(f.q(txn, 'accepted', 2));
    check(a.committed === b.committed && frozen(b.committed), 'receipt replaced');
    equal(f.count('commit'), 1);
    equal(a.routes, b.routes);
  });
  test('R066', 'Conflicting accept faults', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    const a = ok(f.q(txn, 'accepted', 2));
    equal(f.q(txn, 'accepted', 3), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().committed, a.committed);
    equal(f.count('commit'), 1);
  });
  test('R067', 'R denied before committed observation', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    ok(f.q(txn, 'accepted', 2));
    ok(f.q(txn, 'committed', 2));
    equal(f.refresh(txn.txnRef), denied('stale'));
    equal(f.controller.snapshot().phase, 'handshake');
    ok(f.q(txn, 'observed', 2));
    equal(ok(f.refresh(txn.txnRef)).phase, 'refreshing');
    equal(f.count('commit'), 1);
  });
  test('R068', 'Stale observed receipt denied', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    ok(f.q(txn, 'accepted', 2));
    ok(f.q(txn, 'committed', 2));
    const before = f.calls.slice();
    equal(f.q({ ...txn, txnRef: ref(999) }, 'observed', 2), denied('stale'));
    equal(f.q({ ...txn, priorGeneration: 2 }, 'observed', 2), denied('stale'));
    equal(f.calls, before);
    equal(f.controller.snapshot().stage, 'committed');
    equal(f.controller.snapshot().txnRef, null);
  });
  test('R069', 'Lost commit exact status only', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    const committedFact = ok(f.q(txn, 'accepted', 2)).committed;
    f.env.now = 6000;
    equal(f.controller.retry({ transaction: { ...txn, endpointRef: ref(999) }, stage: 'accepted' }), denied('stale'));
    equal(f.controller.retry({ transaction: txn, stage: 'prepared' }), denied('wrongPhase'));
    equal(f.count('query'), 0);
    ok(f.controller.retry({ transaction: txn, stage: 'accepted' }));
    equal(f.calls.filter((x) => x[0] === 'query'), [['query', ref(702), 'accepted']]);
    equal(f.controller.snapshot().committed, committedFact);
    equal(f.count('commit'), 1);
  });
  test('R070', 'Retry1000 then2000 bounded', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.handshake();
    const request = { transaction: txn, stage: 'hello' };
    f.env.now = 5999;
    equal(f.controller.retry(request), denied('notEligible'));
    f.env.now = 6000;
    equal(ok(f.controller.retry(request)).retries, 1);
    f.env.now = 7999;
    equal(f.controller.retry(request), denied('notEligible'));
    f.env.now = 8000;
    equal(ok(f.controller.retry(request)).retries, 2);
    f.env.now = 10000;
    equal(f.controller.retry(request), denied('capacity'));
    equal(f.count('query'), 2);
    equal(f.controller.snapshot().phaseDeadline, 20000);
  });
  test('R071', 'Postcommit endpoint loss ends', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    const fact = ok(f.q(txn, 'accepted', 2)).committed;
    equal(f.controller.endpointLost(txn), denied('integrity'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().committed, fact);
    equal(f.controller.replace(f.transaction(703, 802)), denied('disposed'));
    equal(f.count('commit'), 1);
    equal(f.count('abort'), 0);
  });
  test('R072', 'Indeterminate commit never retried', () => {
    const f = incidentFixture();
    ok(f.start());
    f.retire();
    const txn = f.prepare();
    f.env.commitHook = () => { throw new Error('injected indeterminate rotation'); };
    equal(f.q(txn, 'accepted', 2), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().committed, null);
    equal(f.q(txn, 'accepted', 2), denied('disposed'));
    equal(f.controller.abort(txn), denied('disposed'));
    equal(f.count('commit'), 1);
    equal(f.count('abort'), 0);
  });
  test('R073', 'Accepted FIFO exact order retained', () => {
    const original = custody(
      { highWater: 2, nextOrdinal: 3, pending: [pending(1), pending(2)] },
      { highWater: 1, nextOrdinal: 2, pending: [pending(1)] },
      [accepted(0, 1), accepted(1, 1), accepted(0, 2)],
    );
    const f = incidentFixture({ custody: original });
    ok(f.start());
    f.retire();
    const txn = f.rebind();
    ok(f.refresh(txn.txnRef));
    equal(f.controller.snapshot().custody, original);
    equal(f.controller.snapshot().custody.accepted, [accepted(0, 1), accepted(1, 1), accepted(0, 2)]);
    check(frozen(f.controller.snapshot().custody), 'mutable custody');
    equal(f.count('commit'), 1);
  });
  test('R074', 'Unknown custody not replayed', () => {
    const actual = ledgerFixture();
    actual.reserve(1);
    actual.env.mode = 'throw';
    actual.ledger.dispatch(actual.address(1));
    const previous = actual.ledger.snapshot();
    const f = incidentFixture({ custody: custody({ highWater: 1, nextOrdinal: 2, pending: [pending(1, 'unknown')] }) });
    ok(f.start());
    equal(f.same(), { kind: 'held', reason: 'safety' });
    f.retire();
    equal(f.controller.replace(f.transaction()), { kind: 'held', reason: 'safety' });
    equal(f.controller.snapshot().custody.ledgers[0].pending, [pending(1, 'unknown')]);
    equal(f.count('acquire'), 0);
    equal(f.count('commit'), 0);
    equal(actual.calls.length, 1);
    equal(actual.ledger.snapshot(), previous);
  });
  test('R075', 'Ledger high-water survives binding change', () => {
    const actual = ledgerFixture();
    actual.submit(1);
    actual.ownerCommit(1);
    actual.capture(1);
    const previous = actual.state().terminal[0];
    const f = incidentFixture({ custody: custody({ highWater: 1, nextOrdinal: 2, terminal: [commandRef(1)] }) });
    ok(f.start());
    f.retire();
    const txn = f.rebind();
    actual.routes[0].generation = 2;
    actual.routes[0].actionContextRef = ref(4);
    ok(f.refresh(txn.txnRef));
    equal(f.controller.snapshot().custody.ledgers[0].highWater, 1);
    equal(actual.state().highWater, 1);
    check(actual.state().terminal[0] === previous, 'history replaced');
    equal(actual.calls.length, 1);
  });
  test('R076', 'Sender ordinal max reconciliation', () => {
    const f = incidentFixture({ custody: custody({ highWater: 5, nextOrdinal: 3 }, { highWater: 4, nextOrdinal: 9 }) });
    ok(f.start());
    ok(f.same());
    ok(f.refresh());
    equal(ok(f.reconcile(0, 5)).nextOrdinals, [6, 9]);
    equal(ok(f.reconcile(1, 4)).nextOrdinals, [6, 9]);
    equal(f.reconcile(0, 4), denied('conflict'));
    equal(f.controller.snapshot().custody.ledgers.map((x) => x.highWater), [5, 4]);
    equal(f.controller.snapshot().custody.ledgers.map((x) => x.nextOrdinal), [3, 9]);
  });
  test('R077', 'Forward gap32 allowed', () => {
    const f = incidentFixture({ custody: custody({ highWater: 7, nextOrdinal: 39 }) });
    ok(f.start());
    ok(f.same());
    ok(f.refresh());
    equal(ok(f.reconcile(0, 7)).nextOrdinals, [39, 1]);
    equal(f.controller.snapshot().custody.ledgers[0].highWater, 7);
  });
  test('R078', 'Forward gap33 blocked', () => {
    const f = incidentFixture({ custody: custody({ highWater: 7, nextOrdinal: 40 }) });
    ok(f.start());
    ok(f.same());
    ok(f.refresh());
    equal(f.reconcile(0, 7), denied('exhausted'));
    equal(f.controller.snapshot().nextOrdinals, null);
    equal(f.controller.snapshot().custody.ledgers[0].nextOrdinal, 40);
  });
  test('R079', 'Exhausted high-water blocked', () => {
    const f = incidentFixture({ custody: custody({ highWater: MAX, nextOrdinal: MAX }) });
    ok(f.start());
    ok(f.same());
    ok(f.refresh());
    equal(f.reconcile(0, MAX), denied('exhausted'));
    equal(f.controller.snapshot().nextOrdinals, null);
    equal(f.controller.snapshot().custody.ledgers[0].highWater, MAX);
  });
  test('R080', 'Old generation denied before status', () => {
    const actual = ledgerFixture();
    actual.submit(1);
    actual.ownerCommit(1);
    actual.capture(1);
    const before = actual.state().terminal[0];
    actual.routes[0].generation = 2;
    actual.routes[0].active = false;
    equal(actual.ledger.status(actual.address(1)), denied('notEligible'));
    equal(actual.ledger.status(actual.address(1, 2)), denied('notEligible'));
    actual.routes[0].active = true;
    equal(actual.ledger.status(actual.address(1)), denied('notEligible'));
    check(actual.state().terminal[0] === before, 'stale query altered terminal');
    equal(actual.calls.length, 1);
  });

  // Next packet appends R081–R128 before any host run.
  check(cases.length === 80 && new Set(cases.map((item) => item.id)).size === 80, 'partial case register');
  return { cases, failures };
}
