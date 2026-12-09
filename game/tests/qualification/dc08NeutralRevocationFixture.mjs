// DC08 Game qualification only. Literal independent expectations, actual
// DC03/DC04 transitions, no public Game, native actuator or runner simulation.
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import {
  createControlState,
  transitionControlBinding,
} from '../../src/participants/control/controlRegistry.ts';
import {
  applyHeldCommand,
  sampleControlState,
} from '../../src/participants/control/heldControl.ts';
import { executeCandidateBatch } from '../../src/game/executeCandidateBatch.ts';
import {
  check,
  equal,
  freeze,
  frozen,
  ok,
  reject,
  throws,
  fixture,
  held,
  neutral,
  remove,
} from './dc04ResultEventFixture.mjs';

export { check, equal, freeze, frozen, ok, reject, throws, held, neutral, remove };
export const MAX = 9007199254740991;

export const locomotion = (forward = 0, right = 0) => ({ kind: 'locomotion', forward, right });
export const coast = () => ({ kind: 'drive', mode: 'coast' });
export const drive = (throttle = 1, steer = 0) => ({
  kind: 'drive',
  mode: 'drive',
  throttle,
  steer,
});
export const brake = (strength = 0.5) => ({ kind: 'drive', mode: 'brake', strength });

// Explicit oracle vectors. Neither the expected level nor classification is
// obtained from neutralHeldLevel, isNeutralHeldLevel or sampleHeldLevel.
export function neutralVectors() {
  return freeze([
    { interfaceKey: 'locomotion', input: locomotion(), expected: locomotion(), neutral: true },
    {
      interfaceKey: 'locomotion',
      input: locomotion(-0, -0),
      expected: locomotion(),
      neutral: true,
    },
    {
      interfaceKey: 'locomotion',
      input: locomotion(0.000001, 0),
      expected: locomotion(0.000001, 0),
      neutral: false,
    },
    {
      interfaceKey: 'locomotion',
      input: locomotion(1, 1),
      expected: locomotion(1, 1),
      neutral: false,
      sample: locomotion(0.7071067811865475, 0.7071067811865475),
    },
    { interfaceKey: 'driveA', input: coast(), expected: coast(), neutral: true },
    { interfaceKey: 'driveB', input: coast(), expected: coast(), neutral: true },
    { interfaceKey: 'driveA', input: drive(0, 0), expected: drive(0, 0), neutral: false },
    { interfaceKey: 'driveB', input: drive(0, 0), expected: drive(0, 0), neutral: false },
    { interfaceKey: 'driveA', input: brake(), expected: brake(), neutral: false },
    { interfaceKey: 'driveB', input: brake(1), expected: brake(1), neutral: false },
  ]);
}

export function binding(
  participantId = 1,
  interfaceKey = 'driveA',
  bindingRevision = 2,
  targetId = interfaceKey === 'locomotion' ? 11 : 21,
  interfaceRevision = interfaceKey === 'locomotion' ? 1 : 2,
) {
  return {
    participantId,
    targetId,
    interfaceKey,
    expectedInterfaceRevision: interfaceRevision,
    expectedBindingRevision: bindingRevision,
  };
}

export function grant(ref = binding(1, 'driveA', 1)) {
  return { kind: 'grant', ...ref };
}
export function rebind(ref = binding()) {
  return { kind: 'rebind', ...ref };
}
export function revoke(participantId = 1, expectedBindingRevision = 2) {
  return { kind: 'revoke', participantId, expectedBindingRevision };
}
export function heldCommand(ref = binding(), level = drive()) {
  const { participantId, ...payload } = ref;
  return freeze({ kind: 'setHeldLevel', participantId, payload: { ...payload, level } });
}
export function neutralCommand(ref = binding()) {
  const { participantId, ...payload } = ref;
  return freeze({ kind: 'neutralizeHeld', participantId, payload });
}

// Literal expected state builders. Revision values and held levels must be
// supplied by each scenario, not read from the result under test.
export function unbound(participantId = 1, bindingRevision = 1) {
  return { kind: 'unbound', participantId, bindingRevision };
}
export function bound(ref, heldLevel) {
  return {
    kind: 'bound',
    participantId: ref.participantId,
    targetId: ref.targetId,
    interfaceKey: ref.interfaceKey,
    interfaceRevision: ref.expectedInterfaceRevision,
    bindingRevision: ref.expectedBindingRevision,
    heldLevel,
  };
}
export function sampled(ref, level, neutralValue) {
  const { kind: _kind, heldLevel: _held, ...identity } = bound(ref, level);
  return { kind: 'sampled', ...identity, level, neutral: neutralValue };
}
export function unavailable(participantId = 1, bindingRevision = 2) {
  return { kind: 'unavailable', participantId, bindingRevision };
}

export function eligibilityFact(
  participantId,
  targetId,
  interfaceKey,
  interfaceRevision,
  eligible = true,
) {
  return { participantId, targetId, interfaceKey, interfaceRevision, eligible };
}

function literalFacts() {
  return freeze([
    eligibilityFact(1, 11, 'locomotion', 1),
    eligibilityFact(2, 12, 'locomotion', 1),
    eligibilityFact(1, 21, 'driveA', 2),
    eligibilityFact(2, 21, 'driveB', 2),
    eligibilityFact(1, 21, 'driveB', 2),
    eligibilityFact(2, 21, 'driveA', 2),
    eligibilityFact(1, 22, 'driveA', 1),
    eligibilityFact(2, 22, 'driveB', 1),
  ]);
}

// Test-owned autonomous sentinel. It is not a Game slot, actuator, power
// grant or simulated autonomous system, and never enters a production port.
function autonomousSentinel() {
  return freeze({ controllerId: 71, revision: 4, demand: 0.75 });
}

export function controlFixture(ids = [1, 2]) {
  const roster = ok(createParticipantRegistry(ids));
  const initial = createControlState(roster);
  const facts = literalFacts();
  const trace = [];
  const hooks = {};
  const autonomous = autonomousSentinel();
  function readEligibility(participantId, targetId, interfaceKey) {
    trace.push([participantId, targetId, interfaceKey]);
    const original = facts.find(
      (item) =>
        item.participantId === participantId &&
        item.targetId === targetId &&
        item.interfaceKey === interfaceKey,
    );
    return hooks.eligibility
      ? hooks.eligibility(original, participantId, targetId, interfaceKey)
      : original;
  }
  function transition(state, request) {
    return transitionControlBinding(roster, state, readEligibility, request);
  }
  function apply(state, command) {
    return applyHeldCommand(roster, state, readEligibility, command);
  }
  function sample(state) {
    return sampleControlState(roster, state, readEligibility);
  }
  function clearTrace() {
    trace.length = 0;
  }
  return {
    roster,
    initial,
    facts,
    trace,
    hooks,
    autonomous,
    readEligibility,
    transition,
    apply,
    sample,
    clearTrace,
  };
}

export function pendingRoot(f) {
  const current = f.game.inspect().root;
  check(current !== undefined, 'missing candidate root');
  return current;
}
export function ownerState(f) {
  const current = f.game.inspect().owner;
  check(current !== undefined, 'missing owner state');
  return current;
}
export function actorSlot(control, actor = 1) {
  const slot = control.find((candidate) => candidate.participantId === actor);
  check(slot !== undefined, 'missing actor slot');
  return slot;
}
export function ownerLevel(f, actor = 1) {
  return actorSlot(ownerState(f).control, actor).heldLevel;
}

export function initialRoot(ids = [1, 2]) {
  return {
    completedTick: 0,
    continuationRevision: 0,
    lastCommandId: 0,
    participants: ids.map((participantId) => ({ participantId, lastCorrelationId: 0 })),
    pending: [],
  };
}

export function outcome(
  commandId,
  participantId,
  correlationId,
  commandKind,
  applied = true,
  completedTick = 1,
) {
  return applied
    ? { kind: 'applied', commandId, participantId, correlationId, commandKind, completedTick }
    : {
        kind: 'executionRejected',
        commandId,
        participantId,
        correlationId,
        commandKind,
        completedTick,
        reason: 'notPermitted',
      };
}

export function scopedOutcome(correlationId, commandKind, applied = true, completedTick = 1) {
  return applied
    ? { kind: 'applied', correlationId, commandKind, completedTick }
    : {
        kind: 'executionRejected',
        correlationId,
        commandKind,
        completedTick,
        reason: 'notPermitted',
      };
}
export function scopedBatch(...facts) {
  return { completedTick: 1, items: facts.map((fact, index) => ({ order: index + 1, fact })) };
}
export function pendingIdentity(root) {
  return root.pending.map((entry) => [
    entry.commandId,
    entry.command.participantId,
    entry.correlationId,
    entry.earliestEligibleTick,
    entry.command.kind,
  ]);
}

export function assertPreservedSlot(before, after, actor) {
  const previous = actorSlot(before, actor);
  check(actorSlot(after, actor) === previous, 'unaffected slot reference replaced');
  check(frozen(previous), 'unaffected slot mutable');
}

// Reuse DC04 exclusively for trusted owner composition. All expected
// receipts, order, binding identity and results remain literal DC08 oracles.
export function candidateFixture(options = {}) {
  const f = fixture(options);
  const autonomous = autonomousSentinel();
  function transitionOwner(state, request) {
    const next = ok(
      transitionControlBinding(
        f.r,
        state.control,
        (actor, target, key) => f.ports.readEligibility(state, actor, target, key),
        request,
      ),
    );
    return freeze({ construction: state.construction, control: next });
  }
  function sample(state = ownerState(f)) {
    return sampleControlState(f.r, state.control, (actor, target, key) =>
      f.ports.readEligibility(state, actor, target, key),
    );
  }
  function observeWithoutAdvance() {
    const before = f.game.inspect();
    const result = sample(before.owner);
    f.unchanged(before);
    check(frozen(result), 'mutable observation');
    return result;
  }
  function prepare() {
    const before = f.game.inspect();
    const result = executeCandidateBatch(f.r, before.root, before.owner, f.ports);
    check(result.kind === 'prepared' && frozen(result), 'candidate batch not prepared');
    f.unchanged(before);
    return result;
  }
  function assertFaultPreservesRoot() {
    const subscriber = f.listen();
    const before = f.game.inspect();
    equal(f.game.step(), { kind: 'faulted' });
    f.unchanged(before);
    equal(f.game.getStatus(), 'faulted');
    equal(subscriber.batches, []);
    equal(f.game.step(), { kind: 'faulted' });
  }
  return {
    ...f,
    autonomous,
    transitionOwner,
    sample,
    observeWithoutAdvance,
    prepare,
    assertFaultPreservesRoot,
  };
}
