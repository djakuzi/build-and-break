// DC10.6G — independent owner-local capabilities and literal fixture facts.
// No real network, Game adapter, native teardown or hardware attestation.
import { interruptSharedRun } from '../../src/match/lifecycle/interruptSharedRun.ts';
import { endSharedRun } from '../../src/match/lifecycle/endSharedRun.ts';
import {
  check, equal, frozen, ref, runnerFixture,
} from './dc09AuthorityFixture.mjs';

export { check, equal, frozen, ref, runnerFixture, MAX, ledgerFixture, ledgerAddress,
  leaseFixture, scope } from './dc09AuthorityFixture.mjs';

export const ok = (result) => {
  equal(result.kind, 'ok');
  return result.value;
};
export const denied = (reason) => ({ kind: 'rejected', reason });
export const unchanged = { kind: 'unchanged' };
export const identity = () => ({
  sessionId: ref(91), runId: ref(1), authorityId: ref(92), incarnation: ref(3),
  timeline: 1, publicationEpoch: 1, agreementRef: 'agreement-v1',
});
export const recipient = (i = 0) => ({
  seat: i === 0 ? 'host' : 'guest', participantId: i + 1, identityRef: ref(101 + i),
});
export const boundary = (tick = 0, revision = tick) => ({
  identity: identity(), completedTick: tick, continuationRevision: revision,
});
export const known = (tick = 0, revision = tick) => ({ kind: 'known', boundary: boundary(tick, revision) });
export const unavailable = () => ({ kind: 'unavailable' });
export const route = (i = 0) => ({
  recipient: recipient(i), endpointRef: ref(201 + i), generation: 1,
  nextSend: 7, nextReceive: 11, proofVersion: 1,
});
export const commandRef = (ordinal = 1) => ({ operationOrdinal: ordinal, requestId: ref(300 + ordinal) });
export function ledger(i = 0, options = {}) {
  return {
    recipient: recipient(i), highWater: 0, nextOrdinal: 1, pending: [], terminal: [],
    resultHighWater: 0, eventHighWater: 0, publicationOrdinal: 4, resyncCount: 0,
    ...options,
  };
}
export function custody(host = {}, guest = {}, accepted = []) {
  return { ledgers: [ledger(0, host), ledger(1, guest)], accepted, complete: true };
}
export const accepted = (i = 0, correlation = 1, tick = 1) => ({
  recipient: recipient(i), correlation, earliestEligibleTick: tick,
});
export const pending = (ordinal = 1, state = 'accepted') => ({
  ref: commandRef(ordinal), custody: state,
});
export function safety(tick = 0, revision = tick) {
  return {
    boundary: boundary(tick, revision), custody: custody(), affectedComplete: true,
    integrity: 'coherent', nonadvancingPath: 'available',
    affected: [0, 1].map((i) => ({
      recipient: recipient(i), scopeRef: ref(401 + i), observation: 'neutral', pendingRisk: 'clear',
    })),
  };
}
export const unknown = () => ({ kind: 'unknown' });
export const noResult = () => ({ kind: 'noCommittedResult' });
export const committed = (result = 'actual-owner-result', resultTick = 0) => ({
  kind: 'committed', result, resultTick,
});

export function interruptFixture() {
  const actual = runnerFixture();
  actual.activate();
  const calls = [];
  const env = {
    proof: safety(), stopHook: null, fenceHook: null, settlementHook: null,
    localHook: null, readSafetyHook: null,
  };
  function settlement() {
    const s = actual.runner.snapshot();
    const last = s.lastConfirmed;
    const fact = last ? known(last.completedTick, last.continuationRevision) : unavailable();
    if (s.status === 'faulted') return { kind: 'faulted', boundary: fact };
    if (s.status === 'interrupted') return { kind: 'stopped', generation: s.generation, boundary: fact };
    return { kind: 'latched' };
  }
  const controller = interruptSharedRun({
    identity: identity(), recipients: [recipient(), recipient(1)], generation: 1, boundary: boundary(),
  }, {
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
  });
  const stop = (why = 'routeLost') => controller.requestStop(1, why);
  function assertNoSteps(expected = []) {
    equal(actual.stepCalls, expected);
    equal(actual.discreteCommits, expected);
  }
  return { controller, actual, env, calls, stop, settlement, assertNoSteps };
}

export const cleanupOrder = [
  'runnerInput', 'consumers', 'limitedHost', 'limitedGuest', 'full', 'localPair',
  'borrowedRoute', 'groupProof',
];
export function endFixture(options = {}) {
  const generation = options.generation ?? 2;
  const calls = [];
  const env = {
    now: 0, clockGeneration: 1,
    terminal: {
      identity: identity(), generation, settled: true, coherent: true,
      boundary: known(), custody: custody(), outcomes: [unknown(), unknown()],
    },
    historical: [unknown(), unknown()],
    eligible: [true, true], releaseFacts: {}, lateFacts: {},
    revokeHook: null, offerHook: null, releaseHook: null, drain: 'pending',
  };
  const seatIndex = (who) => who.seat === 'host' ? 0 : 1;
  const controller = endSharedRun({
    identity: identity(), recipients: [recipient(), recipient(1)], generation,
    clockGeneration: 1, ownerDeadline: options.ownerDeadline ?? null,
  }, {
    readClock() { return { generation: env.clockGeneration, now: env.now }; },
    readTerminal() { calls.push(['terminal']); return env.terminal; },
    readCommittedOutcome(who) {
      calls.push(['historical', who.seat]); return env.historical[seatIndex(who)];
    },
    revoke() { calls.push(['revoke']); return env.revokeHook ? env.revokeHook() : true; },
    canOffer(who) { calls.push(['eligible', who.seat]); return env.eligible[seatIndex(who)]; },
    offer(receipt) {
      calls.push(['offer', receipt.recipient.seat]);
      return env.offerHook ? env.offerHook(receipt) : { kind: 'accepted' };
    },
    readDrain(who) { calls.push(['drain', who.seat]); return { kind: env.drain }; },
    release(slot) {
      calls.push(['release', slot]);
      return env.releaseHook ? env.releaseHook(slot) : { kind: env.releaseFacts[slot] ?? 'released' };
    },
    readRelease(slot) {
      calls.push(['late', slot]); return { kind: env.lateFacts[slot] ?? 'pending' };
    },
  });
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
