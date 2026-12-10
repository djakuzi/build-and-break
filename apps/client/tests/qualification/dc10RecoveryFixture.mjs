// DC10.6G — independent owner-local capabilities and literal fixture facts.
// No real network, Game adapter, native teardown or hardware attestation.
import { interruptSharedRun } from '../../src/match/lifecycle/interruptSharedRun.ts';
import { createRecoveryController } from '../../src/match/session/recovery/createRecoveryController.ts';
import { resumeMatch } from '../../src/match/lifecycle/resumeMatch.ts';
import { endSharedRun } from '../../src/match/lifecycle/endSharedRun.ts';
import { check, equal, frozen, ref, runnerFixture } from './dc09AuthorityFixture.mjs';

export {
  check,
  equal,
  frozen,
  ref,
  runnerFixture,
  MAX,
  ledgerFixture,
  ledgerAddress,
  leaseFixture,
  scope,
} from './dc09AuthorityFixture.mjs';

export const ok = (result) => {
  equal(result.kind, 'ok');
  return result.value;
};
export const denied = (reason) => ({ kind: 'rejected', reason });
export const unchanged = { kind: 'unchanged' };
export const identity = () => ({
  sessionId: ref(91),
  runId: ref(1),
  authorityId: ref(92),
  incarnation: ref(3),
  timeline: 1,
  publicationEpoch: 1,
  agreementRef: 'agreement-v1',
});
export const recipient = (i = 0) => ({
  seat: i === 0 ? 'host' : 'guest',
  participantId: i + 1,
  identityRef: ref(101 + i),
});
export const boundary = (tick = 0, revision = tick) => ({
  identity: identity(),
  completedTick: tick,
  continuationRevision: revision,
});
export const known = (tick = 0, revision = tick) => ({
  kind: 'known',
  boundary: boundary(tick, revision),
});
export const unavailable = () => ({ kind: 'unavailable' });
export const route = (i = 0) => ({
  recipient: recipient(i),
  endpointRef: ref(201 + i),
  generation: 1,
  nextSend: 7,
  nextReceive: 11,
  proofVersion: 1,
});
export const commandRef = (ordinal = 1) => ({
  operationOrdinal: ordinal,
  requestId: ref(300 + ordinal),
});
export function ledger(i = 0, options = {}) {
  return {
    recipient: recipient(i),
    highWater: 0,
    nextOrdinal: 1,
    pending: [],
    terminal: [],
    resultHighWater: 0,
    eventHighWater: 0,
    publicationOrdinal: 4,
    resyncCount: 0,
    ...options,
  };
}
export function custody(host = {}, guest = {}, accepted = []) {
  return { ledgers: [ledger(0, host), ledger(1, guest)], accepted, complete: true };
}
export const accepted = (i = 0, correlation = 1, tick = 1) => ({
  recipient: recipient(i),
  correlation,
  earliestEligibleTick: tick,
});
export const pending = (ordinal = 1, state = 'accepted') => ({
  ref: commandRef(ordinal),
  custody: state,
});
export function safety(tick = 0, revision = tick) {
  return {
    boundary: boundary(tick, revision),
    custody: custody(),
    affectedComplete: true,
    integrity: 'coherent',
    nonadvancingPath: 'available',
    affected: [0, 1].map((i) => ({
      recipient: recipient(i),
      scopeRef: ref(401 + i),
      observation: 'neutral',
      pendingRisk: 'clear',
    })),
  };
}
export const unknown = () => ({ kind: 'unknown' });
export const noResult = () => ({ kind: 'noCommittedResult' });
export const committed = (result = 'actual-owner-result', resultTick = 0) => ({
  kind: 'committed',
  result,
  resultTick,
});

export function interruptFixture() {
  const actual = runnerFixture();
  actual.activate();
  const calls = [];
  const env = {
    proof: safety(),
    stopHook: null,
    fenceHook: null,
    settlementHook: null,
    localHook: null,
    readSafetyHook: null,
  };
  function settlement() {
    const s = actual.runner.snapshot();
    const last = s.lastConfirmed;
    const fact = last ? known(last.completedTick, last.continuationRevision) : unavailable();
    if (s.status === 'faulted') return { kind: 'faulted', boundary: fact };
    if (s.status === 'interrupted')
      return { kind: 'stopped', generation: s.generation, boundary: fact };
    return { kind: 'latched' };
  }
  const controller = interruptSharedRun(
    {
      identity: identity(),
      recipients: [recipient(), recipient(1)],
      generation: 1,
      boundary: boundary(),
    },
    {
      fence(who) {
        calls.push(['fence', who.seat]);
        return env.fenceHook ? env.fenceHook(who) : true;
      },
      stop(generation) {
        calls.push(['stop', generation]);
        if (env.stopHook) return env.stopHook(generation);
        const result = actual.runner.stop(generation);
        if (result.kind === 'ok' && result.effect === 'latched') return { kind: 'latched' };
        return settlement();
      },
      readSettlement() {
        calls.push(['settlement']);
        return env.settlementHook ? env.settlementHook() : settlement();
      },
      readSafety() {
        calls.push(['safety']);
        return env.readSafetyHook ? env.readSafetyHook() : env.proof;
      },
      fenceLocal(who) {
        calls.push(['local', who.seat]);
        return env.localHook ? env.localHook(who) : true;
      },
    },
  );
  const stop = (why = 'routeLost') => controller.requestStop(1, why);
  function assertNoSteps(expected = []) {
    equal(actual.stepCalls, expected);
    equal(actual.discreteCommits, expected);
  }
  return { controller, actual, env, calls, stop, settlement, assertNoSteps };
}

export const cleanupOrder = [
  'runnerInput',
  'consumers',
  'limitedHost',
  'limitedGuest',
  'full',
  'localPair',
  'borrowedRoute',
  'groupProof',
];
export function endFixture(options = {}) {
  const generation = options.generation ?? 2;
  const calls = [];
  const env = {
    now: 0,
    clockGeneration: 1,
    terminal: {
      identity: identity(),
      generation,
      settled: true,
      coherent: true,
      boundary: known(),
      custody: custody(),
      outcomes: [unknown(), unknown()],
    },
    historical: [unknown(), unknown()],
    eligible: [true, true],
    releaseFacts: {},
    lateFacts: {},
    revokeHook: null,
    offerHook: null,
    releaseHook: null,
    drain: 'pending',
  };
  const seatIndex = (who) => (who.seat === 'host' ? 0 : 1);
  const controller = endSharedRun(
    {
      identity: identity(),
      recipients: [recipient(), recipient(1)],
      generation,
      clockGeneration: 1,
      ownerDeadline: options.ownerDeadline ?? null,
    },
    {
      readClock() {
        return { generation: env.clockGeneration, now: env.now };
      },
      readTerminal() {
        calls.push(['terminal']);
        return env.terminal;
      },
      readCommittedOutcome(who) {
        calls.push(['historical', who.seat]);
        return env.historical[seatIndex(who)];
      },
      revoke() {
        calls.push(['revoke']);
        return env.revokeHook ? env.revokeHook() : true;
      },
      canOffer(who) {
        calls.push(['eligible', who.seat]);
        return env.eligible[seatIndex(who)];
      },
      offer(receipt) {
        calls.push(['offer', receipt.recipient.seat]);
        return env.offerHook ? env.offerHook(receipt) : { kind: 'accepted' };
      },
      readDrain(who) {
        calls.push(['drain', who.seat]);
        return { kind: env.drain };
      },
      release(slot) {
        calls.push(['release', slot]);
        return env.releaseHook
          ? env.releaseHook(slot)
          : { kind: env.releaseFacts[slot] ?? 'released' };
      },
      readRelease(slot) {
        calls.push(['late', slot]);
        return { kind: env.lateFacts[slot] ?? 'pending' };
      },
    },
  );
  function request(reason = 'explicitEnd') {
    return { identity: identity(), generation, endRef: ref(501), reason };
  }
  const begin = (reason) => controller.begin(request(reason));
  const notify = (i = 0) => controller.notify(generation, recipient(i));
  const close = () => controller.close(generation);
  const releases = () => calls.filter((entry) => entry[0] === 'release').map((entry) => entry[1]);
  const slot = (name) => controller.snapshot().cleanup.find((entry) => entry.slot === name).status;
  return { controller, env, calls, generation, request, begin, notify, close, releases, slot };
}

export function incidentFixture(options = {}) {
  const calls = [];
  const originalRoutes = [route(0), { ...route(1), ...options.guestRoute }];
  const env = {
    now: 0,
    clockGeneration: 1,
    sameEligible: true,
    acquireEligible: true,
    acquired: true,
    abortEligible: true,
    qEligible: true,
    ordinalEligible: true,
    activationEligible: true,
    queryKind: 'unknown',
    commitHook: null,
    observation: {
      incidentRef: ref(601),
      boundary: boundary(),
      observedAt: 0,
      custody: options.custody ?? custody(),
      eligibility: 'conditional',
    },
  };
  const controller = createRecoveryController(
    {
      identity: identity(),
      routes: originalRoutes,
      clockGeneration: 1,
      ownerDeadline: options.ownerDeadline ?? null,
    },
    {
      readClock() {
        return { generation: env.clockGeneration, now: env.now };
      },
      readStopped() {
        calls.push(['stopped']);
        return env.observation;
      },
      verifySameRoute(old, txnRef) {
        calls.push(['same', old.endpointRef, txnRef]);
        return env.sameEligible;
      },
      canAcquire(old, endpointRef) {
        calls.push(['canAcquire', old.endpointRef, endpointRef]);
        return env.acquireEligible;
      },
      acquire(txn) {
        calls.push(['acquire', txn.txnRef]);
        return env.acquired;
      },
      verifyQ(txn, stage) {
        calls.push(['q', txn.txnRef, stage]);
        return env.qEligible;
      },
      commit(txn, generation) {
        calls.push(['commit', txn.txnRef, generation]);
        if (env.commitHook) return env.commitHook(txn, generation);
        return {
          transaction: txn,
          route: {
            recipient: recipient(1),
            endpointRef: txn.endpointRef,
            generation,
            nextSend: 1,
            nextReceive: 1,
            proofVersion: originalRoutes[1].proofVersion + 1,
          },
        };
      },
      abort(txn) {
        calls.push(['abort', txn.txnRef]);
        return env.abortEligible;
      },
      query(txn, stage) {
        calls.push(['query', txn.txnRef, stage]);
        return { kind: env.queryKind };
      },
      verifyRefreshOrdinal(who, txnRef, highWater) {
        calls.push(['ordinal', who.seat, txnRef, highWater]);
        return env.ordinalEligible;
      },
      verifyActivated(txnRef, at) {
        calls.push(['activated', txnRef, at.completedTick]);
        return env.activationEligible;
      },
      fence() {
        calls.push(['fence']);
        return true;
      },
    },
  );
  const startRequest = () => ({
    incidentRef: env.observation.incidentRef,
    boundary: env.observation.boundary,
    observedAt: env.observation.observedAt,
  });
  const start = () => controller.start(startRequest());
  function newIncident(n, at) {
    env.now = at;
    env.observation = { ...env.observation, incidentRef: ref(n), observedAt: at };
    return start();
  }
  const wake = () => controller.wake(env.observation.incidentRef);
  function sameRequest(txnRef = ref(701)) {
    return { incidentRef: env.observation.incidentRef, txnRef, route: originalRoutes[1] };
  }
  const same = (txnRef) => controller.sameRoute(sameRequest(txnRef));
  function transaction(n = 702, endpoint = 801) {
    return {
      identity: identity(),
      txnRef: ref(n),
      endpointRef: ref(endpoint),
      recipient: recipient(1),
      priorGeneration: originalRoutes[1].generation,
    };
  }
  function q(txn, stage, proposedGeneration = null) {
    return controller.advanceQ({ transaction: txn, stage, proposedGeneration });
  }
  function retire() {
    env.now = env.observation.observedAt + 5000;
    equal(wake(), denied('deadline'));
  }
  function handshake(txn = transaction()) {
    ok(controller.replace(txn));
    ok(controller.acquired(txn));
    return txn;
  }
  function prepare(txn = handshake()) {
    ok(q(txn, 'challenged'));
    ok(q(txn, 'proved'));
    ok(q(txn, 'prepared', txn.priorGeneration + 1));
    return txn;
  }
  function rebind(txn = prepare()) {
    ok(q(txn, 'accepted', txn.priorGeneration + 1));
    ok(q(txn, 'committed', txn.priorGeneration + 1));
    ok(q(txn, 'observed', txn.priorGeneration + 1));
    return txn;
  }
  const refresh = (txnRef = ref(701)) => controller.refresh(txnRef);
  const reconcile = (i, highWater, txnRef = ref(701)) =>
    controller.reconcile({ txnRef, recipient: recipient(i), highWater });
  function completeSame(txnRef = ref(701)) {
    ok(same(txnRef));
    ok(refresh(txnRef));
    ok(reconcile(0, env.observation.custody.ledgers[0].highWater, txnRef));
    ok(reconcile(1, env.observation.custody.ledgers[1].highWater, txnRef));
    ok(controller.arm(txnRef));
    ok(controller.activated(txnRef));
  }
  const count = (kind) => calls.filter((entry) => entry[0] === kind).length;
  return {
    controller,
    env,
    calls,
    originalRoutes,
    startRequest,
    start,
    newIncident,
    wake,
    sameRequest,
    same,
    transaction,
    q,
    retire,
    handshake,
    prepare,
    rebind,
    refresh,
    reconcile,
    completeSame,
    count,
  };
}

export function resumeFixture(options = {}) {
  const calls = [];
  const txnRef = options.txnRef ?? ref(701);
  const stopped = options.boundary ?? boundary(8, 12);
  const retained = options.custody ?? custody();
  const routes = options.routes ?? [route(), route(1)];
  const profiles = options.profiles ?? [{ kind: 'fullOnly' }, { kind: 'fullOnly' }];
  const catalog = routes.map((r, i) => ({
    route: r,
    previousStateRef: ref(810 + i),
    previousOrdinal: retained.ledgers[i].publicationOrdinal,
    profile: profiles[i],
    previousContextRef: ref(820 + i),
    previousLeaseRef: ref(830 + i),
  }));
  const env = {
    now: options.now ?? 1000,
    clockGeneration: 1,
    gates: {
      txnRef,
      boundary: stopped,
      custody: retained,
      routeGenerations: routes.map((r) => r.generation),
      safety: 'conditional',
      scopesCurrent: true,
      runner: 'stopped',
    },
    offerEligible: [true, true],
    applyEligible: [true, true],
    preparedEligible: [true, true],
    armFacts: ['accepted', 'accepted'],
    observedEligible: [true, true],
    activeEligible: [true, true],
    directEligible: [true, true],
    grantEligible: [true, true],
    freshEligible: [true, true],
    statusEligible: [true, true],
    activateHook: null,
  };
  const seatIndex = (who) => (who.seat === 'host' ? 0 : 1);
  function activationReceipt() {
    return {
      boundary: stopped,
      txnRef,
      runnerGeneration: 4,
      clock: { generation: 1, now: env.now },
      debtSeconds: 0,
      exclusive: true,
    };
  }
  const controller = resumeMatch(
    {
      txnRef,
      boundary: stopped,
      custody: retained,
      recipients: catalog,
      stoppedRunnerGeneration: 3,
      clockGeneration: 1,
      parentDeadline: options.parentDeadline ?? 180000,
      refreshDeadline: options.refreshDeadline ?? 120000,
      ownerDeadline: options.ownerDeadline ?? null,
    },
    {
      readClock() {
        return { generation: env.clockGeneration, now: env.now };
      },
      readGates() {
        calls.push(['gates', env.gates.runner]);
        return env.gates;
      },
      verifyOffer(offer) {
        calls.push(['offer', offer.recipient.seat]);
        return env.offerEligible[seatIndex(offer.recipient)];
      },
      verifyApplied(receipt) {
        calls.push(['applied', receipt.recipient.seat]);
        return env.applyEligible[seatIndex(receipt.recipient)];
      },
      verifyPrepared(receipt, nextOrdinal) {
        calls.push(['prepared', receipt.recipient.seat, nextOrdinal]);
        return env.preparedEligible[seatIndex(receipt.recipient)];
      },
      offerArm(receipt) {
        calls.push(['arm', receipt.recipient.seat]);
        return { kind: env.armFacts[seatIndex(receipt.recipient)] };
      },
      verifyObserved(receipt) {
        calls.push(['observed', receipt.recipient.seat]);
        return env.observedEligible[seatIndex(receipt.recipient)];
      },
      activate(refValue, at) {
        calls.push(['activate', refValue, at.completedTick]);
        if (env.activateHook) return env.activateHook();
        env.gates = { ...env.gates, runner: 'activated' };
        return activationReceipt();
      },
      verifyActive(who, generation, currentTxn) {
        calls.push(['active', who.seat, generation, currentTxn]);
        return env.activeEligible[seatIndex(who)];
      },
      issueContext(who) {
        calls.push(['context', who.seat]);
        return ref(840 + seatIndex(who));
      },
      issueNeutralLease(context) {
        const i = seatIndex(context.recipient);
        calls.push(['lease', context.recipient.seat]);
        if (!env.directEligible[i]) return null;
        return {
          ...context,
          lease: {
            streamRef: ref(850 + i),
            leaseRef: ref(860 + i),
            bindingRevision: 3,
            revision: 0,
          },
        };
      },
      verifyGrantObserved(grant) {
        calls.push(['grantObserved', grant.recipient.seat]);
        return env.grantEligible[seatIndex(grant.recipient)];
      },
      verifyFreshPress(press) {
        calls.push(['press', press.recipient.seat, press.occurrence]);
        return env.freshEligible[seatIndex(press.recipient)];
      },
      verifyRetainedStatus(who, command) {
        calls.push(['status', who.seat, command.operationOrdinal]);
        return (
          env.statusEligible[seatIndex(who)] &&
          retained.ledgers[seatIndex(who)].terminal.some(
            (entry) =>
              entry.operationOrdinal === command.operationOrdinal &&
              entry.requestId === command.requestId,
          )
        );
      },
      fence() {
        calls.push(['fence']);
        return true;
      },
    },
  );
  const origin = (i = 0) => ({
    recipient: recipient(i),
    routeGeneration: routes[i].generation,
    txnRef,
  });
  const state = (i = 0) => ({
    stateRef: ref(870 + i),
    publicationOrdinal: 5 + i,
    publicationEpoch: stopped.identity.publicationEpoch,
    completedTick: stopped.completedTick,
  });
  const receipt = (i = 0) => ({ ...origin(i), state: state(i) });
  const offer = (i = 0) => ({
    ...receipt(i),
    profile: profiles[i],
    actionContextRef: null,
    commandHighWater: retained.ledgers[i].highWater,
  });
  function appliedReceipt(i = 0) {
    const profile = profiles[i];
    return {
      ...receipt(i),
      evidence:
        profile.kind === 'fullOnly'
          ? { kind: 'appliedOnly' }
          : {
              kind: 'appliedAndRetained',
              baselineGeneration: profile.baselineGeneration,
              targetDigest: profile.targetDigest,
            },
    };
  }
  const preparedReceipt = (i = 0) => ({ ...receipt(i), requiredReady: true });
  function applySeat(i) {
    ok(controller.stateOffer(offer(i)));
    ok(controller.applied(appliedReceipt(i)));
  }
  function prepareSeat(i) {
    applySeat(i);
    ok(controller.prepared(preparedReceipt(i)));
  }
  function prepareBoth() {
    prepareSeat(0);
    prepareSeat(1);
  }
  function armBoth() {
    prepareBoth();
    ok(controller.beginArm(txnRef));
    ok(controller.arm(receipt(0)));
    ok(controller.arm(receipt(1)));
  }
  function observeBoth() {
    armBoth();
    ok(controller.observed(receipt(0)));
    ok(controller.observed(receipt(1)));
  }
  const activate = () => controller.activate(txnRef);
  function complete() {
    observeBoth();
    return ok(activate());
  }
  const count = (kind) => calls.filter((entry) => entry[0] === kind).length;
  return {
    controller,
    env,
    calls,
    txnRef,
    stopped,
    retained,
    routes,
    catalog,
    origin,
    state,
    receipt,
    offer,
    appliedReceipt,
    preparedReceipt,
    applySeat,
    prepareSeat,
    prepareBoth,
    armBoth,
    observeBoth,
    activate,
    activationReceipt,
    complete,
    count,
  };
}
