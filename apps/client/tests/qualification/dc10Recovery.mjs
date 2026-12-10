// DC10.6G — complete frozen R001–R128 register; runtime evidence is separate.
import * as fc from 'fast-check';
import {
  check,
  equal,
  frozen,
  ref,
  ok,
  denied,
  unchanged,
  recipient,
  identity,
  known,
  unavailable,
  safety,
  custody,
  pending,
  accepted,
  committed,
  noResult,
  unknown,
  interruptFixture,
  endFixture,
  cleanupOrder,
  incidentFixture,
  route,
  boundary,
  commandRef,
  MAX,
  ledgerFixture,
  resumeFixture,
  runnerFixture,
  leaseFixture,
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
    f.actual.env.stepHook = () => {
      during = ok(f.stop());
    };
    f.actual.pump(17);
    equal(during.status, 'stopping');
    equal(during.decision, null);
    equal(during.boundary, known());
    equal(f.calls, [
      ['fence', 'host'],
      ['fence', 'guest'],
      ['stop', 1],
    ]);
    f.env.proof = safety(1);
    equal(ok(f.controller.observeSettlement(2)).status, 'interrupted');
    f.assertNoSteps([1]);
  });
  test('R003', 'Busy commit retained once', () => {
    const f = interruptFixture();
    f.actual.env.stepHook = () => {
      ok(f.stop());
    };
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
    f.actual.env.stepHook = () => {
      ok(f.stop());
    };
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
    equal(f.calls, [
      ['fence', 'host'],
      ['fence', 'guest'],
      ['stop', 1],
    ]);
    f.assertNoSteps();

    // A terminal request arriving between a latched stop and settlement must
    // not reopen recovery, repeat stop, or read safety before idle evidence.
    const delayed = interruptFixture();
    delayed.env.stopHook = () => ({ kind: 'latched' });
    equal(ok(delayed.stop()).status, 'stopping');
    const before = delayed.calls.slice();
    const latched = ok(delayed.controller.requestStop(2, 'explicitEnd'));
    equal(latched.status, 'stopping');
    equal(latched.reason, 'explicitEnd');
    equal(latched.decision, null);
    equal(delayed.controller.requestStop(2, 'terminalResult'), unchanged);
    equal(delayed.controller.requestStop(1, 'terminalResult'), denied('stale'));
    equal(delayed.calls, before);
    delayed.env.settlementHook = () => ({
      kind: 'stopped',
      generation: 2,
      boundary: known(),
    });
    const final = ok(delayed.controller.observeSettlement(2));
    equal(final.status, 'ending');
    equal(final.reason, 'explicitEnd');
    equal(final.decision, 'end');
    equal(delayed.calls, [...before, ['settlement']]);
    equal(delayed.controller.assess(2), denied('wrongPhase'));
    delayed.assertNoSteps();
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
    equal(f.calls, [
      ['fence', 'host'],
      ['fence', 'guest'],
      ['stop', 1],
    ]);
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
    f.env.proof.custody = custody({ highWater: 2, nextOrdinal: 3, pending: [pending(2)] }, {}, [
      accepted(0, 7),
    ]);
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
    f.env.proof.custody = custody({ highWater: 1, nextOrdinal: 2, pending: [pending()] }, {}, [
      accepted(),
    ]);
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
    f.env.proof.custody = custody({ highWater: 2, nextOrdinal: 3, pending: [pending(2)] }, {}, [
      accepted(0, 2),
    ]);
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
    equal(
      s.receipts.map((r) => r.domainOutcome),
      [unknown(), unknown()],
    );
    equal(
      s.receipts.map((r) => r.reason),
      ['explicitEnd', 'explicitEnd'],
    );
  });
  test('R018', 'Committed result takes precedence', () => {
    const f = endFixture();
    f.env.terminal.outcomes = [committed('host-result'), committed('guest-result')];
    const s = ok(f.begin('deadline'));
    equal(
      s.receipts.map((r) => r.domainOutcome),
      [committed('host-result'), committed('guest-result')],
    );
    ok(f.close());
    equal(f.controller.snapshot().receipts, s.receipts);
  });
  test('R019', 'Coherent no committed result', () => {
    const f = endFixture();
    f.env.terminal.outcomes = [noResult(), noResult()];
    const s = ok(f.begin());
    equal(
      s.receipts.map((r) => r.domainOutcome),
      [noResult(), noResult()],
    );
    equal(
      s.receipts.map((r) => r.lastCoherentTick),
      [0, 0],
    );
  });
  test('R020', 'Unavailable result unknown', () => {
    const f = endFixture();
    f.env.terminal.coherent = false;
    f.env.terminal.boundary = unavailable();
    f.env.terminal.outcomes = [noResult(), noResult()];
    const s = ok(f.begin('integrity'));
    equal(
      s.receipts.map((r) => r.domainOutcome),
      [unknown(), unknown()],
    );
    equal(
      s.receipts.map((r) => r.lastCoherentTick),
      [null, null],
    );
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
    equal(
      f.controller.begin({ ...f.request(), identity: { ...identity(), runId: ref(800) } }),
      denied('foreign'),
    );
    equal(f.controller.begin({ ...f.request(), generation: 3 }), denied('stale'));
    equal(f.calls, []);
    equal(f.controller.snapshot().status, 'idle');
  });
  test('R024', 'End receipt immutable copy', () => {
    const f = endFixture();
    const ownerFact = committed('verified');
    f.env.terminal.outcomes[0] = ownerFact;
    f.env.terminal.custody = custody({ highWater: 1, nextOrdinal: 2, pending: [pending()] }, {}, [
      accepted(),
    ]);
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
    equal(
      f.calls.filter((x) => x[0] === 'offer'),
      [['offer', 'host']],
    );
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
    f.env.offerHook = () => {
      throw new Error('injected send failure');
    };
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
    equal(
      f.calls.filter((x) => x[0] === 'offer'),
      [['offer', 'host']],
    );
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
    equal(
      s.cleanup.map((x) => x.status),
      Array(8).fill('released'),
    );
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
    const f = endFixture(),
      next = endFixture({ generation: 3 });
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
    equal(
      f.controller.replace({ ...txn, identity: { ...identity(), agreementRef: 'different' } }),
      denied('foreign'),
    );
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
    const a = f.transaction(),
      b = f.transaction(703, 802);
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
    const a = f.transaction(),
      b = f.transaction(703, 802);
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
    const expected = {
      ...route(1),
      endpointRef: ref(801),
      generation: 2,
      nextSend: 1,
      nextReceive: 1,
      proofVersion: 2,
    };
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
    equal(
      f.controller.retry({ transaction: { ...txn, endpointRef: ref(999) }, stage: 'accepted' }),
      denied('stale'),
    );
    equal(f.controller.retry({ transaction: txn, stage: 'prepared' }), denied('wrongPhase'));
    equal(f.count('query'), 0);
    ok(f.controller.retry({ transaction: txn, stage: 'accepted' }));
    equal(
      f.calls.filter((x) => x[0] === 'query'),
      [['query', ref(702), 'accepted']],
    );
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
    f.env.commitHook = () => {
      throw new Error('injected indeterminate rotation');
    };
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
    equal(f.controller.snapshot().custody.accepted, [
      accepted(0, 1),
      accepted(1, 1),
      accepted(0, 2),
    ]);
    check(frozen(f.controller.snapshot().custody), 'mutable custody');
    equal(f.count('commit'), 1);
  });
  test('R074', 'Unknown custody not replayed', () => {
    const actual = ledgerFixture();
    actual.reserve(1);
    actual.env.mode = 'throw';
    actual.ledger.dispatch(actual.address(1));
    const previous = actual.ledger.snapshot();
    const f = incidentFixture({
      custody: custody({ highWater: 1, nextOrdinal: 2, pending: [pending(1, 'unknown')] }),
    });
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
    const f = incidentFixture({
      custody: custody({ highWater: 1, nextOrdinal: 2, terminal: [commandRef(1)] }),
    });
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
    const f = incidentFixture({
      custody: custody({ highWater: 5, nextOrdinal: 3 }, { highWater: 4, nextOrdinal: 9 }),
    });
    ok(f.start());
    ok(f.same());
    ok(f.refresh());
    equal(ok(f.reconcile(0, 5)).nextOrdinals, [6, 9]);
    equal(ok(f.reconcile(1, 4)).nextOrdinals, [6, 9]);
    equal(f.reconcile(0, 4), denied('conflict'));
    equal(
      f.controller.snapshot().custody.ledgers.map((x) => x.highWater),
      [5, 4],
    );
    equal(
      f.controller.snapshot().custody.ledgers.map((x) => x.nextOrdinal),
      [3, 9],
    );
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

  test('R081', 'Both scoped state tuples exact', () => {
    const f = resumeFixture();
    f.prepareBoth();
    const s = f.controller.snapshot();
    equal(
      s.slots.map((x) => x.offer.state),
      [
        { stateRef: ref(870), publicationOrdinal: 5, publicationEpoch: 1, completedTick: 8 },
        { stateRef: ref(871), publicationOrdinal: 6, publicationEpoch: 1, completedTick: 8 },
      ],
    );
    equal(
      s.slots.map((x) => x.prepared),
      [true, true],
    );
    equal(
      s.slots.map((x) => x.recipient),
      [recipient(), recipient(1)],
    );
    equal(s.phase, 'refreshing');
    check(frozen(s), 'mutable barrier evidence');
    equal(f.count('activate'), 0);
  });
  test('R082', 'Wrong recipient state ACK denied', () => {
    const f = resumeFixture();
    ok(f.controller.stateOffer(f.offer(0)));
    ok(f.controller.stateOffer(f.offer(1)));
    const before = f.calls.slice();
    equal(
      f.controller.applied({ ...f.appliedReceipt(0), recipient: recipient(1) }),
      denied('wrongPhase'),
    );
    equal(
      f.controller.snapshot().slots.map((x) => x.applied),
      [null, null],
    );
    equal(f.calls, before);
    equal(f.count('activate'), 0);
  });
  test('R083', 'Stale publication ordinal denied', () => {
    const f = resumeFixture();
    for (const ordinal of [3, 4]) {
      equal(
        f.controller.stateOffer({
          ...f.offer(),
          state: { ...f.state(), publicationOrdinal: ordinal },
        }),
        denied('notEligible'),
      );
    }
    equal(
      f.controller.stateOffer({ ...f.offer(), state: { ...f.state(), stateRef: ref(810) } }),
      denied('notEligible'),
    );
    equal(f.calls, []);
    equal(f.controller.snapshot().slots[0].offer, null);
  });
  test('R084', 'Wrong stopped tick or epoch denied', () => {
    const f = resumeFixture();
    for (const patch of [{ completedTick: 7 }, { completedTick: 9 }, { publicationEpoch: 2 }]) {
      equal(
        f.controller.stateOffer({ ...f.offer(), state: { ...f.state(), ...patch } }),
        denied('notEligible'),
      );
    }
    equal(f.calls, []);
    equal(f.controller.snapshot().slots[0].offer, null);
  });
  test('R085', 'Recovery context unavailable', () => {
    const f = resumeFixture();
    equal(
      f.controller.stateOffer({ ...f.offer(), actionContextRef: ref(840) }),
      denied('invalidInput'),
    );
    equal(f.controller.context(f.origin()), denied('wrongPhase'));
    equal(f.calls, []);
    const s = ok(f.controller.stateOffer(f.offer()));
    equal(s.slots[0].offer.actionContextRef, null);
    equal(s.slots[0].grant, null);
    equal(f.count('context'), 0);
  });
  test('R086', 'Full only apply receipt valid', () => {
    const f = resumeFixture();
    ok(f.controller.stateOffer(f.offer()));
    equal(
      f.controller.applied({
        ...f.receipt(),
        evidence: {
          kind: 'appliedAndRetained',
          baselineGeneration: 1,
          targetDigest: 'digest-a',
        },
      }),
      denied('notEligible'),
    );
    equal(f.count('applied'), 0);
    const s = ok(f.controller.applied(f.appliedReceipt()));
    equal(s.slots[0].applied.evidence, { kind: 'appliedOnly' });
    equal(s.slots[0].prepared, false);
    equal(f.count('applied'), 1);
  });
  test('R087', 'Delta pin missing blocks readiness', () => {
    const f = resumeFixture({
      profiles: [
        { kind: 'deltaReset', baselineGeneration: 3, targetDigest: 'digest-a' },
        { kind: 'fullOnly' },
      ],
    });
    ok(f.controller.stateOffer(f.offer()));
    equal(
      f.controller.applied({ ...f.receipt(), evidence: { kind: 'appliedOnly' } }),
      denied('notEligible'),
    );
    equal(f.controller.prepared(f.preparedReceipt()), denied('wrongPhase'));
    equal(f.controller.snapshot().slots[0].applied, null);
    equal(f.count('applied'), 0);
    equal(f.count('prepared'), 0);
  });
  test('R088', 'Delta exact generation digest required', () => {
    const f = resumeFixture({
      profiles: [
        { kind: 'deltaReset', baselineGeneration: 3, targetDigest: 'digest-a' },
        { kind: 'deltaReset', baselineGeneration: 1, targetDigest: 'digest-b' },
      ],
    });
    ok(f.controller.stateOffer(f.offer()));
    for (const patch of [{ baselineGeneration: 2 }, { targetDigest: 'wrong' }]) {
      const receipt = f.appliedReceipt();
      equal(
        f.controller.applied({ ...receipt, evidence: { ...receipt.evidence, ...patch } }),
        denied('notEligible'),
      );
    }
    equal(f.count('applied'), 0);
    ok(f.controller.applied(f.appliedReceipt()));
    ok(f.controller.prepared(f.preparedReceipt()));
    f.prepareSeat(1);
    equal(
      f.controller.snapshot().slots.map((x) => x.applied.evidence),
      [
        { kind: 'appliedAndRetained', baselineGeneration: 3, targetDigest: 'digest-a' },
        { kind: 'appliedAndRetained', baselineGeneration: 1, targetDigest: 'digest-b' },
      ],
    );
  });
  test('R089', 'Apply alone not consumer ready', () => {
    const f = resumeFixture();
    f.applySeat(0);
    f.env.preparedEligible[0] = false;
    equal(f.controller.prepared(f.preparedReceipt()), denied('notEligible'));
    equal(f.controller.snapshot().slots[0].prepared, false);
    equal(f.controller.beginArm(f.txnRef), denied('wrongPhase'));
    f.env.preparedEligible[0] = true;
    equal(ok(f.controller.prepared(f.preparedReceipt())).slots[0].prepared, true);
    equal(f.count('activate'), 0);
  });
  test('R090', 'Ordinal contradiction blocks prepared', () => {
    const f = resumeFixture({ custody: custody({ highWater: 7, nextOrdinal: 40 }) });
    equal(f.controller.stateOffer({ ...f.offer(), commandHighWater: 6 }), denied('notEligible'));
    f.applySeat(0);
    equal(f.controller.prepared(f.preparedReceipt()), denied('exhausted'));
    equal(f.controller.snapshot().slots[0].nextOrdinal, null);
    equal(f.controller.snapshot().custody.ledgers[0].highWater, 7);
    equal(f.count('prepared'), 0);
  });
  test('R091', 'One prepared cannot arm', () => {
    const f = resumeFixture();
    f.prepareSeat(0);
    equal(f.controller.beginArm(f.txnRef), denied('wrongPhase'));
    equal(f.controller.arm(f.receipt()), denied('wrongPhase'));
    equal(
      f.controller.snapshot().slots.map((x) => x.prepared),
      [true, false],
    );
    equal(f.count('arm'), 0);
  });
  test('R092', 'Both prepared arm eligible', () => {
    const f = resumeFixture();
    f.prepareBoth();
    const s = ok(f.controller.beginArm(f.txnRef));
    equal(s.phase, 'armed');
    equal(s.deadline, 16000);
    equal(
      s.slots.map((x) => x.arm),
      ['none', 'none'],
    );
    ok(f.controller.arm(f.receipt()));
    ok(f.controller.arm(f.receipt(1)));
    equal(
      f.calls.filter((x) => x[0] === 'arm'),
      [
        ['arm', 'host'],
        ['arm', 'guest'],
      ],
    );
    equal(
      f.controller.snapshot().slots.map((x) => x.observed),
      [false, false],
    );
    equal(f.count('activate'), 0);
  });
  test('R093', 'Wrong arm tuple denied', () => {
    const f = resumeFixture();
    f.prepareBoth();
    ok(f.controller.beginArm(f.txnRef));
    const before = f.calls.slice();
    equal(f.controller.arm({ ...f.receipt(), state: f.state(1) }), denied('wrongPhase'));
    equal(f.controller.arm({ ...f.receipt(), txnRef: ref(999) }), denied('stale'));
    equal(f.calls, before);
    equal(
      f.controller.snapshot().slots.map((x) => x.arm),
      ['none', 'none'],
    );
  });
  test('R094', 'Early observed before offer denied', () => {
    const f = resumeFixture();
    f.prepareBoth();
    ok(f.controller.beginArm(f.txnRef));
    ok(f.controller.arm(f.receipt(0)));
    equal(f.controller.observed(f.receipt(1)), denied('wrongPhase'));
    equal(
      f.controller.snapshot().slots.map((x) => x.observed),
      [false, false],
    );
    equal(f.count('observed'), 0);
  });
  test('R095', 'Duplicate observation not second slot', () => {
    const f = resumeFixture();
    f.armBoth();
    ok(f.controller.observed(f.receipt()));
    const before = f.calls.slice();
    equal(f.controller.observed(f.receipt()), unchanged);
    equal(f.calls, before);
    equal(
      f.controller.snapshot().slots.map((x) => x.observed),
      [true, false],
    );
    equal(f.activate(), denied('wrongPhase'));
    equal(f.count('activate'), 0);
  });
  test('R096', 'Conflicting observation faults', () => {
    const f = resumeFixture();
    f.armBoth();
    ok(f.controller.observed(f.receipt()));
    equal(f.controller.observed({ ...f.receipt(), state: f.state(1) }), {
      kind: 'faulted',
      reason: 'conflict',
    });
    equal(f.controller.snapshot().phase, 'ending');
    equal(
      f.controller.snapshot().slots.map((x) => x.observed),
      [true, false],
    );
    equal(f.count('fence'), 1);
    equal(f.count('activate'), 0);
  });
  test('R097', 'Partial arm no activation', () => {
    const f = resumeFixture();
    f.prepareBoth();
    ok(f.controller.beginArm(f.txnRef));
    ok(f.controller.arm(f.receipt()));
    f.env.armFacts[1] = 'unknown';
    equal(f.controller.arm(f.receipt(1)), denied('ownerUnavailable'));
    equal(
      f.controller.snapshot().slots.map((x) => x.arm),
      ['offered', 'unknown'],
    );
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.activate(), denied('disposed'));
    equal(f.count('activate'), 0);
    equal(f.count('fence'), 1);
  });
  test('R098', 'One observed no activation', () => {
    const f = resumeFixture();
    f.armBoth();
    ok(f.controller.observed(f.receipt(1)));
    equal(f.activate(), denied('wrongPhase'));
    equal(f.controller.snapshot().activationAttempted, false);
    equal(
      f.controller.snapshot().slots.map((x) => x.observed),
      [false, true],
    );
    equal(f.count('activate'), 0);
  });
  test('R099', 'Both observed final recheck', () => {
    const f = resumeFixture();
    f.observeBoth();
    const before = f.calls.length;
    equal(ok(f.activate()).phase, 'active');
    equal(f.calls.slice(before), [
      ['gates', 'stopped'],
      ['activate', ref(701), 8],
      ['gates', 'activated'],
    ]);
    equal(f.count('activate'), 1);
  });
  test('R100', 'Refresh deadline equality blocks', () => {
    const f = resumeFixture({ refreshDeadline: 2000 });
    f.env.now = 1999;
    f.prepareSeat(0);
    f.env.now = 2000;
    equal(f.controller.stateOffer(f.offer(1)), denied('deadline'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().slots[1].offer, null);
    equal(f.count('activate'), 0);
    equal(f.count('fence'), 1);
  });
  test('R101', 'Arm deadline clipped by parent', () => {
    const f = resumeFixture({ parentDeadline: 5000, refreshDeadline: 4000 });
    f.prepareBoth();
    f.env.now = 3500;
    equal(ok(f.controller.beginArm(f.txnRef)).deadline, 5000);
    f.env.now = 4999;
    ok(f.controller.arm(f.receipt()));
    equal(f.controller.beginArm(f.txnRef), unchanged);
    f.env.now = 5000;
    equal(f.controller.arm(f.receipt(1)), denied('deadline'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('activate'), 0);
  });
  test('R102', 'Safety changes after prepared', () => {
    const f = resumeFixture();
    f.prepareBoth();
    f.env.gates.safety = 'hold';
    equal(f.controller.beginArm(f.txnRef), { kind: 'held', reason: 'safety' });
    equal(f.controller.snapshot().phase, 'refreshing');
    f.env.gates.safety = 'end';
    equal(f.controller.beginArm(f.txnRef), denied('notEligible'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('arm'), 0);
    equal(f.count('activate'), 0);
  });
  test('R103', 'Boundary changes before activation', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.gates.boundary = boundary(8, 13);
    equal(f.activate(), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().boundary, boundary(8, 12));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('activate'), 0);
    equal(f.count('fence'), 1);
  });
  test('R104', 'Scope revoked before activation', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.gates.scopesCurrent = false;
    equal(f.activate(), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().activation, null);
    equal(f.count('activate'), 0);
  });
  test('R105', 'Exclusive activation once unchanged tick', () => {
    const original = custody({ highWater: 1, nextOrdinal: 2, pending: [pending()] }, {}, [
      accepted(),
    ]);
    const f = resumeFixture({ custody: original });
    const s = f.complete();
    equal(s.activation, {
      boundary: boundary(8, 12),
      txnRef: ref(701),
      runnerGeneration: 4,
      clock: { generation: 1, now: 1000 },
      debtSeconds: 0,
      exclusive: true,
    });
    equal(s.custody, original);
    equal(s.boundary, boundary(8, 12));
    equal(s.phase, 'active');
    check(frozen(s.activation), 'mutable activation receipt');
    equal(f.activate(), unchanged);
    equal(f.count('activate'), 1);
  });
  test('R106', 'Activation requires zero debt', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.activateHook = () => ({ ...f.activationReceipt(), debtSeconds: 0.001 });
    equal(f.activate(), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().activation, null);
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('activate'), 1);
    equal(f.count('fence'), 1);
  });
  test('R107', 'Wrong fresh generation denied', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.activateHook = () => ({ ...f.activationReceipt(), runnerGeneration: 3 });
    equal(f.activate(), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().activation, null);
    equal(f.count('activate'), 1);
  });
  test('R108', 'Unknown activation no retry', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.activateHook = () => {
      throw new Error('injected unknown activation');
    };
    equal(f.activate(), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().activationAttempted, true);
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.activate(), denied('disposed'));
    equal(f.count('activate'), 1);
    equal(f.count('fence'), 1);
  });
  test('R109', 'Reentrant end during activation', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.activateHook = () => {
      equal(f.controller.snapshot().phase, 'activating');
      equal(f.controller.end(f.txnRef), denied('busy'));
      return f.activationReceipt();
    };
    equal(f.activate(), denied('disposed'));
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().activation, f.activationReceipt());
    equal(f.count('activate'), 1);
    equal(f.count('fence'), 1);
    equal(f.controller.context(f.origin()), denied('disposed'));
  });
  test('R110', 'Postcallback safety recheck fails', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.activateHook = () => {
      f.env.gates = { ...f.env.gates, runner: 'activated', safety: 'end' };
      return f.activationReceipt();
    };
    equal(f.activate(), { kind: 'faulted', reason: 'integrity' });
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.controller.snapshot().activation, f.activationReceipt());
    equal(f.count('activate'), 1);
    equal(f.count('fence'), 1);
  });
  test('R111', 'No preactivation step or submit', () => {
    const actual = runnerFixture();
    actual.activate();
    equal(actual.runner.stop(1), { kind: 'ok', effect: 'stopped' });
    const f = resumeFixture();
    f.observeBoth();
    equal(f.controller.context(f.origin()), denied('wrongPhase'));
    equal(f.controller.status({ ...f.origin(), ref: commandRef() }), denied('wrongPhase'));
    equal(f.count('context'), 0);
    equal(f.count('lease'), 0);
    equal(f.count('status'), 0);
    equal(f.count('activate'), 0);
    equal(actual.stepCalls, []);
    equal(actual.count('admit'), 0);
    equal(actual.runner.snapshot().status, 'interrupted');
    equal(f.controller.snapshot().boundary, boundary(8, 12));
  });
  test('R112', 'No elapsed catchup after activation', () => {
    const f = resumeFixture();
    f.observeBoth();
    f.env.now = 15000;
    const s = ok(f.activate());
    equal(s.activation.clock, { generation: 1, now: 15000 });
    equal(s.activation.debtSeconds, 0);
    equal(s.boundary, boundary(8, 12));
    // Independent actual DC09 runner clock-origin control. This is not a
    // replacement Runner adapter or proof of a real live resumed Full.
    const actual = runnerFixture({ now: 15000 });
    actual.activate();
    actual.pump(15016);
    equal(actual.stepCalls, []);
    actual.pump(15017);
    equal(actual.stepCalls, [1]);
    equal(actual.runner.snapshot().accumulator.completedSteps, 1);
  });

  function contextRequest(f, i = 0) {
    return { ...f.origin(i), actionContextRef: ref(840 + i) };
  }
  function expectedGrant(f, i = 0) {
    return {
      ...contextRequest(f, i),
      lease: {
        streamRef: ref(850 + i),
        leaseRef: ref(860 + i),
        bindingRevision: 3,
        revision: 0,
      },
    };
  }
  function grantSeat(f, i = 0) {
    ok(f.controller.context(f.origin(i)));
    ok(f.controller.lease(contextRequest(f, i)));
    ok(f.controller.observeGrant(expectedGrant(f, i)));
  }
  function press(f, i = 0, patch = {}) {
    return {
      ...contextRequest(f, i),
      leaseRef: ref(860 + i),
      streamRef: ref(850 + i),
      bindingRevision: 3,
      inputRevision: 1,
      occurrence: 1,
      source: 'freshPress',
      ...patch,
    };
  }

  test('R113', 'Status denied throughout preactive phases', () => {
    const f = resumeFixture({
      custody: custody({ highWater: 1, nextOrdinal: 2, terminal: [commandRef()] }),
    });
    const request = { ...f.origin(), ref: commandRef() };
    const deniedStatus = () => equal(f.controller.status(request), denied('wrongPhase'));
    deniedStatus();
    f.prepareSeat(0);
    deniedStatus();
    f.prepareSeat(1);
    deniedStatus();
    ok(f.controller.beginArm(f.txnRef));
    deniedStatus();
    ok(f.controller.arm(f.receipt()));
    ok(f.controller.arm(f.receipt(1)));
    ok(f.controller.observed(f.receipt()));
    deniedStatus();
    ok(f.controller.observed(f.receipt(1)));
    deniedStatus();
    f.env.activateHook = () => {
      equal(f.controller.status(request), denied('busy'));
      f.env.gates.runner = 'activated';
      return f.activationReceipt();
    };
    ok(f.activate());
    equal(f.count('status'), 0);
  });
  test('R114', 'Current active retained status only', () => {
    const f = resumeFixture({
      custody: custody({ highWater: 1, nextOrdinal: 2, terminal: [commandRef()] }),
    });
    f.complete();
    const request = { ...f.origin(), ref: commandRef() };
    equal(f.controller.status({ ...request, routeGeneration: 2 }), denied('stale'));
    equal(f.count('status'), 0);
    ok(f.controller.status(request));
    equal(f.controller.status({ ...f.origin(1), ref: commandRef() }), denied('notEligible'));
    equal(f.controller.status({ ...request, ref: commandRef(2) }), denied('notEligible'));
    equal(
      f.controller.status({ ...request, ref: { ...commandRef(), requestId: ref(999) } }),
      denied('notEligible'),
    );
    equal(
      f.calls.filter((x) => x[0] === 'status'),
      [
        ['status', 'host', 1],
        ['status', 'guest', 1],
        ['status', 'host', 2],
        ['status', 'host', 1],
      ],
    );
    const actual = ledgerFixture();
    actual.submit(1);
    actual.ownerCommit(1);
    actual.capture(1);
    actual.routes[0].active = false;
    equal(actual.ledger.status(actual.address(1)), denied('notEligible'));
    actual.routes[0].active = true;
    equal(actual.ledger.status(actual.address(1)), {
      kind: 'ok',
      effect: 'evidence',
      fact: { kind: 'committedOutcome', completedTick: 1, publicationEpoch: 1, outcome: 'applied' },
    });
    equal(actual.calls.length, 1);
  });
  test('R115', 'Postgate context before eligible lease', () => {
    const f = resumeFixture();
    equal(f.controller.context(f.origin()), denied('wrongPhase'));
    equal(f.controller.lease(contextRequest(f)), denied('stale'));
    f.complete();
    equal(f.controller.lease(contextRequest(f)), denied('stale'));
    const s = ok(f.controller.context(f.origin()));
    equal(s.slots[0].context, contextRequest(f));
    equal(s.slots[0].grant, { ...contextRequest(f), lease: null });
    equal(s.slots[0].grantObserved, false);
    ok(f.controller.lease(contextRequest(f)));
    equal(
      f.calls.filter((x) => ['context', 'lease'].includes(x[0])),
      [
        ['context', 'host'],
        ['lease', 'host'],
      ],
    );
    equal(f.count('press'), 0);
  });
  test('R116', 'Ineligible direct control no lease', () => {
    const f = resumeFixture();
    f.complete();
    ok(f.controller.context(f.origin()));
    f.env.directEligible[0] = false;
    equal(f.controller.lease(contextRequest(f)), denied('notEligible'));
    equal(f.controller.snapshot().slots[0].grant, { ...contextRequest(f), lease: null });
    equal(f.controller.snapshot().phase, 'active');
    ok(f.controller.observeGrant({ ...contextRequest(f), lease: null }));
    equal(f.controller.freshPress(press(f)), denied('stale'));
    equal(f.count('press'), 0);
  });
  test('R117', 'Fresh neutral lease revision zero', () => {
    const f = resumeFixture();
    f.complete();
    grantSeat(f);
    const s = f.controller.snapshot();
    equal(s.slots[0].grant, expectedGrant(f));
    equal(s.slots[0].firstHeldRevision, 0);
    equal(s.slots[0].occurrenceHighWater, 0);
    equal(f.count('press'), 0);
    const actual = leaseFixture();
    actual.grant();
    equal(actual.slot().receivedRevision, 0);
    equal(actual.slot().admittedRevision, 0);
    equal(actual.slot().deadline, null);
    equal(actual.calls, []);
  });
  test('R118', 'Old context or lease denied', () => {
    const f = resumeFixture();
    f.complete();
    grantSeat(f);
    const before = f.calls.slice();
    equal(
      f.controller.freshPress(press(f, 0, { actionContextRef: ref(820) })),
      denied('notEligible'),
    );
    equal(f.controller.freshPress(press(f, 0, { leaseRef: ref(830) })), denied('stale'));
    equal(f.controller.freshPress(press(f, 0, { bindingRevision: 2 })), denied('stale'));
    equal(f.controller.freshPress(press(f, 0, { inputRevision: 2 })), denied('stale'));
    equal(
      f.controller.lease({ ...contextRequest(f), actionContextRef: ref(820) }),
      denied('stale'),
    );
    equal(f.calls, before);
    equal(f.controller.snapshot().slots[0].firstHeldRevision, 0);
    equal(f.controller.snapshot().slots[0].occurrenceHighWater, 0);
  });
  test('R119', 'Cached repeat and mask no fresh press', () => {
    const f = resumeFixture();
    f.complete();
    grantSeat(f);
    const before = f.calls.slice();
    for (const source of ['cached', 'repeat', 'mask'])
      equal(f.controller.freshPress(press(f, 0, { source })), denied('notEligible'));
    equal(f.calls, before);
    f.env.freshEligible[0] = false;
    equal(f.controller.freshPress(press(f)), denied('notEligible'));
    equal(f.count('press'), 1);
    equal(f.controller.snapshot().slots[0].occurrenceHighWater, 0);
    equal(f.controller.snapshot().slots[0].firstHeldRevision, 0);
  });
  test('R120', 'New observed press eligible', () => {
    const f = resumeFixture();
    f.complete();
    ok(f.controller.context(f.origin()));
    ok(f.controller.lease(contextRequest(f)));
    equal(f.controller.freshPress(press(f)), denied('notEligible'));
    equal(f.count('press'), 0);
    ok(f.controller.observeGrant(expectedGrant(f)));
    const s = ok(f.controller.freshPress(press(f)));
    equal(s.slots[0].occurrenceHighWater, 1);
    equal(s.slots[0].firstHeldRevision, 1);
    equal(f.controller.freshPress(press(f)), denied('notEligible'));
    equal(f.count('press'), 1);
    const actual = leaseFixture();
    actual.grant();
    equal(actual.send(1, 1000), { kind: 'ok', effect: 'accepted' });
    equal(actual.calls.length, 1);
  });
  test('R121', 'Host local and Guest symmetric gates', () => {
    for (const i of [0, 1]) {
      const f = resumeFixture();
      f.prepareSeat(i);
      equal(f.controller.beginArm(f.txnRef), denied('wrongPhase'));
      f.prepareSeat(1 - i);
      ok(f.controller.beginArm(f.txnRef));
      ok(f.controller.arm(f.receipt(i)));
      ok(f.controller.observed(f.receipt(i)));
      equal(f.activate(), denied('wrongPhase'));
      ok(f.controller.arm(f.receipt(1 - i)));
      ok(f.controller.observed(f.receipt(1 - i)));
      ok(f.activate());
      grantSeat(f, i);
      ok(f.controller.freshPress(press(f, i)));
      equal(
        f.controller.snapshot().slots.map((x) => x.firstHeldRevision),
        i === 0 ? [1, 0] : [0, 1],
      );
      equal(f.count('activate'), 1);
      equal(f.count('press'), 1);
    }
  });
  test('R122', 'Same route and replacement barrier parity', () => {
    const same = resumeFixture();
    const replaced = resumeFixture({
      txnRef: ref(702),
      routes: [
        route(),
        {
          ...route(1),
          endpointRef: ref(801),
          generation: 2,
          nextSend: 1,
          nextReceive: 1,
          proofVersion: 2,
        },
      ],
    });
    for (const f of [same, replaced]) {
      f.complete();
      grantSeat(f, 1);
      ok(f.controller.freshPress(press(f, 1)));
      equal(f.controller.snapshot().boundary, boundary(8, 12));
      equal(
        f.controller.snapshot().slots.map((x) => x.observed),
        [true, true],
      );
      equal(f.controller.snapshot().slots[1].firstHeldRevision, 1);
      equal(f.count('activate'), 1);
    }
    const semanticTrace = (f) =>
      f.calls.filter((x) =>
        ['offer', 'applied', 'prepared', 'arm', 'observed', 'context', 'lease', 'press'].includes(
          x[0],
        ),
      );
    equal(semanticTrace(same), semanticTrace(replaced));
  });
  test('R123', 'Late old callback no activation', () => {
    const old = resumeFixture();
    old.observeBoth();
    ok(old.controller.end(old.txnRef));
    const next = resumeFixture({
      txnRef: ref(702),
      routes: [route(), { ...route(1), generation: 2 }],
    });
    const before = next.controller.snapshot();
    equal(next.controller.observed(old.receipt(1)), denied('stale'));
    equal(next.controller.activate(old.txnRef), denied('stale'));
    equal(old.activate(), denied('disposed'));
    equal(next.controller.snapshot(), before);
    equal(next.calls, []);
    equal(old.count('activate'), 0);
    equal(next.count('activate'), 0);
  });
  test('R124', 'Terminal transition prevents future grant', () => {
    const f = resumeFixture();
    f.complete();
    grantSeat(f);
    ok(f.controller.end(f.txnRef));
    const before = f.calls.slice();
    equal(f.controller.context(f.origin(1)), denied('disposed'));
    equal(f.controller.lease(contextRequest(f)), denied('disposed'));
    equal(f.controller.observeGrant(expectedGrant(f)), denied('disposed'));
    equal(f.controller.freshPress(press(f)), denied('disposed'));
    equal(f.controller.status({ ...f.origin(), ref: commandRef() }), denied('disposed'));
    equal(f.calls, before);
    equal(f.controller.snapshot().phase, 'ending');
    equal(f.count('fence'), 1);
  });

  test('R125', 'Property deadline model seed10301', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 5001, max: 210000 }),
        fc.array(fc.constantFrom(0, 1, 4999, 5000, 10000, 30000, 180000), {
          minLength: 1,
          maxLength: 32,
        }),
        (ownerLimit, deltas) => {
          const f = incidentFixture({ ownerDeadline: ownerLimit });
          const parent = Math.min(ownerLimit, 180000);
          equal(ok(f.start()).parentDeadline, parent);
          let at = 0,
            phase = 'observingSameRoute',
            fences = 0;
          for (const delta of deltas) {
            at += delta;
            f.env.now = at;
            const result = f.wake();
            if (phase === 'ending') equal(result, denied('disposed'));
            else if (at >= parent) {
              equal(result, denied('deadline'));
              phase = 'ending';
              fences++;
            } else if (phase === 'observingSameRoute' && at >= 5000) {
              equal(result, denied('deadline'));
              phase = 'interrupted';
            } else equal(result.kind, 'ok');
            const s = f.controller.snapshot();
            equal(s.phase, phase);
            equal(s.parentDeadline, parent);
            equal(f.count('fence'), fences);
            equal(f.count('commit'), 0);
          }
        },
      ),
      { seed: 10301, numRuns: 100 },
    );
  });
  test('R126', 'Property custody ordinal model seed10302', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        fc.integer({ min: 1, max: 1060 }),
        fc.array(fc.boolean(), { minLength: 1, maxLength: 32 }),
        (high, existing, matching) => {
          const original = custody({ highWater: high, nextOrdinal: existing });
          const f = incidentFixture({ custody: original });
          ok(f.start());
          ok(f.same());
          ok(f.refresh());
          const next = Math.max(existing, high + 1);
          let expected = null;
          for (const match of matching) {
            const result = f.reconcile(0, match ? high : high + 1);
            if (!match) equal(result, denied('conflict'));
            else if (next - high > 32) equal(result, denied('exhausted'));
            else {
              equal(result.kind, 'ok');
              expected = [next, 1];
            }
            equal(f.controller.snapshot().nextOrdinals, expected);
            equal(f.controller.snapshot().custody, original);
            equal(f.count('commit'), 0);
          }
        },
      ),
      { seed: 10302, numRuns: 100 },
    );
  });
  test('R127', 'Property barrier order model seed10303', () => {
    const actions = fc.array(fc.integer({ min: 0, max: 11 }), { minLength: 1, maxLength: 32 });
    fc.assert(
      fc.property(actions, (steps) => {
        const f = resumeFixture();
        // Model: per-seat prefix of offer/apply/prepare/arm/observe.
        const progress = [0, 0];
        let armed = false,
          active = false;
        for (const action of steps) {
          let actual, expected;
          if (action === 10) {
            actual = f.controller.beginArm(f.txnRef);
            if (active) expected = 'rejected';
            else if (armed) expected = 'unchanged';
            else if (progress.every((v) => v >= 3)) {
              armed = true;
              expected = 'ok';
            } else expected = 'rejected';
          } else if (action === 11) {
            actual = f.activate();
            if (active) expected = 'unchanged';
            else if (progress.every((v) => v === 5)) {
              active = true;
              expected = 'ok';
            } else expected = 'rejected';
          } else {
            const i = action % 2,
              stage = Math.floor(action / 2);
            const operations = [
              () => f.controller.stateOffer(f.offer(i)),
              () => f.controller.applied(f.appliedReceipt(i)),
              () => f.controller.prepared(f.preparedReceipt(i)),
              () => f.controller.arm(f.receipt(i)),
              () => f.controller.observed(f.receipt(i)),
            ];
            actual = operations[stage]();
            if (stage === 3 && active) expected = 'rejected';
            else if (progress[i] > stage) expected = 'unchanged';
            else if (progress[i] === stage && (stage < 3 ? !armed : armed && !active)) {
              progress[i]++;
              expected = 'ok';
            } else expected = 'rejected';
          }
          equal(actual.kind, expected);
          const s = f.controller.snapshot();
          equal(s.phase, active ? 'active' : armed ? 'armed' : 'refreshing');
          equal(
            s.slots.map((x) => x.prepared),
            progress.map((v) => v >= 3),
          );
          equal(
            s.slots.map((x) => x.observed),
            progress.map((v) => v === 5),
          );
          equal(f.count('activate'), active ? 1 : 0);
        }
      }),
      { seed: 10303, numRuns: 100 },
    );
  });
  test('R128', 'Property cleanup once model seed10304', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom('released', 'pending', 'faulted'), { minLength: 8, maxLength: 8 }),
        fc.array(fc.integer({ min: 0, max: 7 }), { minLength: 1, maxLength: 32 }),
        (facts, actions) => {
          const f = endFixture();
          const names = [
            'runnerInput',
            'consumers',
            'limitedHost',
            'limitedGuest',
            'full',
            'localPair',
            'borrowedRoute',
            'groupProof',
          ];
          const dependencies = [[], [0], [1], [1], [0, 1], [2, 3, 4], [], [6]];
          const expected = Array(8).fill('unrequested');
          const requested = [];
          for (let i = 0; i < 8; i++) f.env.releaseFacts[names[i]] = facts[i];
          ok(f.begin());
          function closeModel() {
            for (let i = 0; i < 8; i++) {
              if (
                expected[i] !== 'unrequested' ||
                !dependencies[i].every((d) => expected[d] === 'released')
              )
                continue;
              requested.push(names[i]);
              expected[i] = facts[i];
            }
            ok(f.close());
          }
          closeModel();
          for (const i of actions) {
            if (expected[i] === 'pending' || expected[i] === 'faulted') {
              f.env.lateFacts[names[i]] = 'released';
              ok(f.controller.observeRelease(2, names[i]));
              expected[i] = 'released';
            } else if (expected[i] === 'released') {
              equal(f.controller.observeRelease(2, names[i]), unchanged);
            } else equal(f.controller.observeRelease(2, names[i]), denied('wrongPhase'));
            closeModel();
            equal(
              f.controller.snapshot().cleanup.map((x) => x.status),
              expected,
            );
            equal(f.releases(), requested);
            equal(new Set(f.releases()).size, f.releases().length);
          }
        },
      ),
      { seed: 10304, numRuns: 100 },
    );
  });

  check(
    cases.length === 128 && new Set(cases.map((item) => item.id)).size === 128,
    'complete case register',
  );
  return { cases, failures };
}
