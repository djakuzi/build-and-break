// DC03.5 H01–H80: independent literal owner-local held/binding oracle.
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { createCommandContext } from '../../src/commands/createCommandContext.ts';
import { precheckHeldCommand } from '../../src/commands/precheckHeldCommand.ts';
import {
  createControlState,
  assertControlState,
  matchesCurrentBinding,
  transitionControlBinding,
} from '../../src/participants/control/controlRegistry.ts';
import {
  validateHeldLevel,
  neutralHeldLevel,
  isNeutralHeldLevel,
  equalHeldLevels,
  sampleHeldLevel,
} from '../../src/participants/control/validateHeldLevel.ts';
import {
  applyHeldCommand,
  sampleControlState,
} from '../../src/participants/control/heldControl.ts';

const MAX = 9007199254740991;
const check = (condition, label) => {
  if (!condition) throw Error(label);
};
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}
const encode = (value) => JSON.stringify(canonical(value));
const equal = (actual, expected, label) =>
  check(encode(actual) === encode(expected), label + ': ' + encode(actual));
function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
function freeze(value) {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
function ok(result) {
  check(result.kind === 'ok' && Object.hasOwn(result, 'value'), 'expected ok: ' + encode(result));
  check(frozen(result), 'mutable success');
  return result.value;
}
function reject(result, reason) {
  equal(result, { kind: 'rejected', reason }, 'rejection');
  check(frozen(result) && !Object.hasOwn(result, 'value'), 'mutable rejection');
}
function throws(action, expected) {
  let error;
  try {
    action();
  } catch (caught) {
    error = caught;
  }
  check(
    expected instanceof Error
      ? error === expected
      : error instanceof Error && error.message === expected,
    'expected integrity fault',
  );
}
const roster = (ids = [1, 2]) => ok(createParticipantRegistry(ids));
const coast = () => ({ kind: 'drive', mode: 'coast' });
const drive = (throttle = 1, steer = 0) => ({ kind: 'drive', mode: 'drive', throttle, steer });
const brake = (strength = 0.5) => ({ kind: 'drive', mode: 'brake', strength });
const loco = (forward = 0, right = 0) => ({ kind: 'locomotion', forward, right });
const unbound = (participantId, bindingRevision = 1) => ({
  kind: 'unbound',
  participantId,
  bindingRevision,
});
const bound = (
  participantId = 1,
  targetId = 21,
  interfaceKey = 'driveA',
  interfaceRevision = 2,
  bindingRevision = 2,
  heldLevel = coast(),
) => ({
  kind: 'bound',
  participantId,
  targetId,
  interfaceKey,
  interfaceRevision,
  bindingRevision,
  heldLevel,
});
const B = () => [bound(), bound(2, 21, 'driveB')];
const ref = (
  targetId = 21,
  interfaceKey = 'driveA',
  expectedInterfaceRevision = 2,
  expectedBindingRevision = 2,
) => ({ targetId, interfaceKey, expectedInterfaceRevision, expectedBindingRevision });
const transition = (
  kind = 'grant',
  participantId = 1,
  expectedBindingRevision = 1,
  targetId = 21,
  interfaceKey = 'driveA',
  expectedInterfaceRevision = 2,
) =>
  kind === 'revoke'
    ? { kind, participantId, expectedBindingRevision }
    : {
        kind,
        participantId,
        ...ref(targetId, interfaceKey, expectedInterfaceRevision, expectedBindingRevision),
      };
const set = (level = drive(), participantId = 1, binding = ref()) => ({
  kind: 'setHeldLevel',
  participantId,
  payload: { ...binding, level },
});
const neutral = (participantId = 1, binding = ref()) => ({
  kind: 'neutralizeHeld',
  participantId,
  payload: binding,
});
const fact = (participantId, targetId, interfaceKey, interfaceRevision, eligible = true) => ({
  participantId,
  targetId,
  interfaceKey,
  interfaceRevision,
  eligible,
});
const read1 = [1, 21, 'driveA'];
const read2 = [2, 21, 'driveB'];
const readL = [1, 11, 'locomotion'];
function fixture(ids = [1, 2]) {
  const r = roster(ids);
  const c = createCommandContext(r);
  const facts = [
    fact(1, 11, 'locomotion', 1),
    fact(1, 21, 'driveA', 2),
    fact(2, 21, 'driveA', 2),
    fact(2, 21, 'driveB', 2),
    fact(1, 22, 'driveA', 1),
  ];
  const trace = [];
  const f = {
    r,
    c,
    facts,
    trace,
    state: createControlState(r),
    fault: undefined,
    faultActor: undefined,
    read(actor, target, key) {
      trace.push([actor, target, key]);
      if (f.fault && (f.faultActor === undefined || f.faultActor === actor)) throw f.fault;
      return facts.find(
        (x) => x.participantId === actor && x.targetId === target && x.interfaceKey === key,
      );
    },
  };
  f.sources = {
    validateLevel(key, level) {
      trace.push('level');
      return validateHeldLevel(key, level);
    },
    matchesBinding(binding) {
      trace.push('binding');
      return matchesCurrentBinding(r, f.state, f.read, binding);
    },
  };
  return f;
}
function inspect(f, operation, expected, trace, commit = false) {
  const state = f.state;
  const before = encode(state);
  const facts = encode(f.facts);
  const from = f.trace.length;
  const result = operation();
  if (typeof expected === 'string') reject(result, expected);
  else {
    equal(ok(result), expected, 'literal candidate');
    if (commit) f.state = result.value;
  }
  equal(f.trace.slice(from), trace, 'read trace');
  check(encode(state) === before && frozen(state), 'previous state mutated');
  check(encode(f.facts) === facts, 'owner facts mutated');
  return result;
}
const change = (f, input, expected, trace = []) =>
  inspect(f, () => transitionControlBinding(f.r, f.state, f.read, input), expected, trace, true);
const pre = (f, input, expected, trace = [], token = f.c.issue(input?.participantId)) =>
  inspect(f, () => precheckHeldCommand(f.c, f.sources, token, input), expected, trace);
const apply = (f, command, expected, trace = []) =>
  inspect(f, () => applyHeldCommand(f.r, f.state, f.read, command), expected, trace, true);
function ready() {
  const f = fixture();
  change(f, transition(), [bound(), unbound(2)], [read1]);
  change(f, transition('grant', 2, 1, 21, 'driveB'), B(), [read2]);
  f.trace.length = 0;
  return f;
}
function candidate(f, input, trace = ['level', 'binding', read1]) {
  const result = pre(f, input, input, trace);
  check(result.value !== input && result.value.payload !== input.payload, 'candidate alias');
  if (input.kind === 'setHeldLevel')
    check(result.value.payload.level !== input.payload.level, 'level alias');
  return result.value;
}
function sample(f, expected, trace) {
  const before = encode(f.state),
    facts = encode(f.facts),
    from = f.trace.length;
  const result = sampleControlState(f.r, f.state, f.read);
  equal(result, expected, 'sample');
  equal(f.trace.slice(from), trace, 'sample trace');
  check(
    frozen(result) && encode(f.state) === before && encode(f.facts) === facts,
    'sample mutation',
  );
  return result;
}
function sampled(slot, level, neutralValue) {
  const { participantId, targetId, interfaceKey, interfaceRevision, bindingRevision } = slot;
  return {
    kind: 'sampled',
    participantId,
    targetId,
    interfaceKey,
    interfaceRevision,
    bindingRevision,
    level,
    neutral: neutralValue,
  };
}
const unavailable = (participantId = 1, bindingRevision = 2) => ({
  kind: 'unavailable',
  participantId,
  bindingRevision,
});
const active = () => [bound(1, 21, 'driveA', 2, 2, drive()), B()[1]];
function activeCandidate(f) {
  return candidate(f, set());
}
function activated() {
  const f = ready();
  const a = activeCandidate(f);
  apply(f, a, active(), [read1]);
  return { f, a };
}
function levelCase(key, input, expected, neutralValue, projected = expected) {
  const before = encode(input);
  const level = ok(validateHeldLevel(key, input));
  equal(level, expected, 'retained level');
  check(level !== input && frozen(level) && encode(input) === before, 'level ownership');
  check(isNeutralHeldLevel(level) === neutralValue, 'neutral classification');
  check(equalHeldLevels(level, expected), 'level equality');
  equal(sampleHeldLevel(level), projected, 'projected level');
  return level;
}
function approx(actual, expected) {
  check(Math.abs(actual - expected) <= 1e-12, 'projection tolerance');
}
function levelReject(key, input, reason) {
  reject(validateHeldLevel(key, input), reason);
}
function untouchedFault(f, operation, fault, trace) {
  const before = encode(f.state),
    facts = encode(f.facts),
    from = f.trace.length;
  throws(operation, fault);
  equal(f.trace.slice(from), trace, 'fault trace');
  check(encode(f.state) === before && encode(f.facts) === facts, 'fault mutated state');
}
function trap() {
  let reads = 0;
  const input = new Proxy(
    {},
    {
      ownKeys() {
        reads++;
        throw Error('unexpected reflection');
      },
      getPrototypeOf() {
        reads++;
        throw Error('unexpected prototype');
      },
    },
  );
  return { input, verify: () => check(reads === 0, 'unexpected reflection') };
}

export function run() {
  const cases = [],
    failures = [];
  function test(id, name, action) {
    try {
      action();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: error instanceof Error ? error.message : String(error) });
    }
  }
  test('H01', 'sorted initial frozen slots', () => {
    equal(createControlState(roster([2, 1])), [unbound(1), unbound(2)], 'initial');
    check(frozen(createControlState(roster())), 'initial frozen');
  });
  test('H02', 'one member', () => {
    const f = fixture([2]);
    equal(f.state, [unbound(2)], 'one member');
    change(f, transition('grant', 2, 1, 21, 'driveB'), [B()[1]], [read2]);
  });
  test('H03', 'independent states', () => {
    const a = fixture(),
      b = fixture();
    check(a.state !== b.state && a.state[0] !== b.state[0], 'shared initialization');
    change(a, transition(), [bound(), unbound(2)], [read1]);
    equal(b.state, [unbound(1), unbound(2)], 'independent');
  });
  test('H04', 'grant drive', () => {
    const f = fixture();
    change(f, transition(), [bound(), unbound(2)], [read1]);
  });
  test('H05', 'exclusive interface conflict', () => {
    const f = fixture();
    change(f, transition(), [bound(), unbound(2)], [read1]);
    change(f, transition('grant', 2), 'notPermitted');
  });
  test('H06', 'distinct interfaces same target', () => {
    ready();
  });
  test('H07', 'rebind resets level', () => {
    const { f } = activated();
    change(
      f,
      transition('rebind', 1, 2, 11, 'locomotion', 1),
      [bound(1, 11, 'locomotion', 1, 3, loco()), B()[1]],
      [readL],
    );
  });
  test('H08', 'revoke without eligibility', () => {
    const f = ready();
    change(
      f,
      transition('rebind', 1, 2, 11, 'locomotion', 1),
      [bound(1, 11, 'locomotion', 1, 3, loco()), B()[1]],
      [readL],
    );
    f.facts.length = 0;
    change(f, transition('revoke', 1, 3), [unbound(1, 4), B()[1]]);
  });
  test('H09', 'regrant revision', () => {
    const f = ready();
    f.state = freeze([unbound(1, 4), B()[1]]);
    change(
      f,
      transition('grant', 1, 4, 11, 'locomotion', 1),
      [bound(1, 11, 'locomotion', 1, 5, loco()), B()[1]],
      [readL],
    );
  });
  test('H10', 'identical rebind resets', () => {
    const f = ready();
    f.state = freeze([bound(1, 11, 'locomotion', 1, 5, loco(1, 0)), B()[1]]);
    change(
      f,
      transition('rebind', 1, 5, 11, 'locomotion', 1),
      [bound(1, 11, 'locomotion', 1, 6, loco()), B()[1]],
      [readL],
    );
  });
  test('H11', 'grant on bound', () => change(ready(), transition('grant', 1, 2), 'notPermitted'));
  test('H12', 'rebind on unbound', () => change(fixture(), transition('rebind'), 'notPermitted'));
  test('H13', 'revoke on unbound', () => change(fixture(), transition('revoke'), 'notPermitted'));
  test('H14', 'stale revision', () => change(ready(), transition('rebind'), 'notPermitted'));
  test('H15', 'foreign actor', () => change(fixture(), transition('grant', 3), 'notPermitted'));
  test('H16', 'ineligible interface', () =>
    change(fixture(), transition('grant', 1, 1, 21, 'driveB'), 'notPermitted', [[1, 21, 'driveB']]),
  );
  test('H17', 'unknown interface', () =>
    change(fixture(), transition('grant', 1, 1, 21, 'other'), 'invalidValue'),
  );
  test('H18', 'invalid ids and revisions', () => {
    const f = fixture();
    for (const input of [
      transition('grant', 0),
      transition('grant', MAX + 1),
      transition('grant', 1, 0),
      transition('grant', 1, 1, 0),
      transition('grant', 1, 1, 21, 'driveA', MAX + 1),
    ])
      change(f, input, 'invalidValue');
  });
  test('H19', 'exact transition keys', () => {
    const f = fixture(),
      missing = transition();
    delete missing.targetId;
    for (const input of [
      missing,
      { ...transition(), extra: true },
      { ...transition(), [Symbol('x')]: 1 },
      Object.create(transition()),
      { ...transition(), kind: 'other' },
    ])
      change(f, input, input.kind === 'other' ? 'invalidValue' : 'invalidShape');
  });
  test('H20', 'accessor transition', () => {
    let calls = 0;
    const input = Object.defineProperty(transition(), 'targetId', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    change(fixture(), input, 'invalidShape');
    check(calls === 0, 'getter invoked');
  });
  test('H21', 'wrong interface revision', () =>
    change(fixture(), transition('grant', 1, 1, 21, 'driveA', 3), 'notPermitted', [read1]),
  );
  test('H22', 'missing eligibility', () => {
    const f = fixture();
    f.facts.length = 0;
    change(f, transition(), 'notPermitted', [read1]);
  });
  test('H23', 'false eligibility', () => {
    const f = fixture();
    f.facts[1].eligible = false;
    change(f, transition(), 'notPermitted', [read1]);
  });
  test('H24', 'malformed owner fact', () => {
    const f = fixture();
    for (const value of [
      { ...fact(1, 21, 'driveA', 3) },
      { ...fact(1, 21, 'driveA', 2), extra: 1 },
      { ...fact(1, 21, 'driveA', 2), eligible: 1 },
    ]) {
      f.facts[1] = value;
      change(f, transition(), 'notPermitted', [read1]);
    }
  });
  test('H25', 'last available active revision', () => {
    const f = fixture();
    f.state = freeze([unbound(1, MAX - 2), unbound(2)]);
    change(
      f,
      transition('grant', 1, MAX - 2),
      [bound(1, 21, 'driveA', 2, MAX - 1), unbound(2)],
      [read1],
    );
  });
  test('H26', 'unbound reserve', () => {
    const f = fixture();
    f.state = freeze([unbound(1, MAX - 1), unbound(2)]);
    change(f, transition('grant', 1, MAX - 1), 'revisionExhausted');
  });
  test('H27', 'active reserve', () => {
    const f = fixture();
    f.state = freeze([bound(1, 21, 'driveA', 2, MAX - 1), unbound(2)]);
    change(f, transition('rebind', 1, MAX - 1), 'revisionExhausted');
  });
  test('H28', 'final revoke', () => {
    const f = fixture();
    f.state = freeze([bound(1, 21, 'driveA', 2, MAX - 1), unbound(2)]);
    change(f, transition('revoke', 1, MAX - 1), [unbound(1, MAX), unbound(2)]);
  });
  test('H29', 'exhausted unbound', () => {
    const f = fixture();
    f.state = freeze([unbound(1, MAX), unbound(2)]);
    change(f, transition('grant', 1, MAX), 'revisionExhausted');
  });
  test('H30', 'invalid active MAX', () => {
    const f = fixture();
    f.state = freeze([bound(1, 21, 'driveA', 2, MAX), unbound(2)]);
    untouchedFault(
      f,
      () => transitionControlBinding(f.r, f.state, f.read, transition('revoke', 1, MAX)),
      'Invalid control state',
      [],
    );
  });
  test('H31', 'duplicate interface integrity', () => {
    const f = fixture();
    f.state = freeze([bound(), bound(2)]);
    untouchedFault(f, () => sampleControlState(f.r, f.state, f.read), 'Invalid control state', []);
  });
  test('H32', 'invalid roster and state integrity', () => {
    const r = roster();
    for (const s of [
      freeze([unbound(2), unbound(1)]),
      freeze([unbound(1), unbound(3)]),
      [unbound(1), unbound(2)],
      freeze([unbound(1)]),
      freeze([bound(1, 21, 'driveA', 2, 2, drive(-0, 0)), unbound(2)]),
      freeze([bound(1, 21, 'driveA', 2, 2, loco()), unbound(2)]),
    ])
      throws(() => assertControlState(r, s), 'Invalid control state');
  });
  test('H33', 'axis locomotion', () => {
    levelCase('locomotion', loco(1, 0), loco(1, 0), false);
  });
  test('H34', 'diagonal normalization', () => {
    const v = ok(validateHeldLevel('locomotion', loco(1, 1)));
    equal(v, loco(1, 1), 'raw diagonal');
    const p = sampleHeldLevel(v);
    approx(p.forward, 0.7071067811865475);
    approx(p.right, 0.7071067811865475);
    check(Math.hypot(p.forward, p.right) <= 1 + 1e-12 && frozen(p), 'sample bound');
  });
  test('H35', 'canonical signed zero', () => {
    const v = levelCase('locomotion', loco(-0, 0), loco(), true);
    check(Object.is(v.forward, 0) && Object.is(sampleHeldLevel(v).forward, 0), 'signed zero');
    const d = levelCase('driveA', drive(-0, -0), drive(0, 0), false);
    check(Object.is(d.throttle, 0) && Object.is(d.steer, 0), 'drive signed zero');
  });
  test('H36', 'no dead zone', () => {
    levelCase('locomotion', loco(0.000001, 0), loco(0.000001, 0), false);
  });
  test('H37', 'unit circle', () => {
    const v = ok(validateHeldLevel('locomotion', loco(0.6, 0.8)));
    const p = sampleHeldLevel(v);
    approx(p.forward, 0.6);
    approx(p.right, 0.8);
    equal(v, loco(0.6, 0.8), 'raw axes');
  });
  test('H38', 'explicit coast', () => {
    levelCase('driveA', coast(), coast(), true);
    equal(neutralHeldLevel('driveB'), coast(), 'drive neutral');
    equal(neutralHeldLevel('locomotion'), loco(), 'locomotion neutral');
  });
  test('H39', 'zero drive not coast', () => {
    const v = levelCase('driveA', drive(0, 0), drive(0, 0), false);
    check(!equalHeldLevels(v, coast()) && !equalHeldLevels(coast(), v), 'coast conflation');
  });
  test('H40', 'drive axis bounds', () => {
    levelCase('driveB', drive(-1, 1), drive(-1, 1), false);
  });
  test('H41', 'active brake', () => {
    levelCase('driveA', brake(), brake(), false);
  });
  test('H42', 'zero brake', () => levelReject('driveA', brake(0), 'invalidValue'));
  test('H43', 'brake upper bound', () => {
    levelReject('driveA', brake(1.00001), 'invalidValue');
    levelCase('driveA', brake(1), brake(1), false);
  });
  test('H44', 'axis outside range', () => {
    for (const v of [1.01, -1.01]) {
      levelReject('locomotion', loco(v, 0), 'invalidValue');
      levelReject('driveA', drive(0, v), 'invalidValue');
    }
  });
  test('H45', 'nonfinite values', () => {
    for (const v of [NaN, Infinity, -Infinity]) {
      levelReject('locomotion', loco(v, 0), 'invalidValue');
      levelReject('driveA', drive(0, v), 'invalidValue');
      levelReject('driveB', brake(v), 'invalidValue');
    }
  });
  test('H46', 'no numeric coercion', () => levelReject('driveA', drive('1', 0), 'invalidValue'));
  test('H47', 'coast exact shape', () =>
    levelReject('driveA', { ...coast(), throttle: 0 }, 'invalidShape'),
  );
  test('H48', 'missing and accessor level', () => {
    let calls = 0;
    const accessor = Object.defineProperty(loco(), 'forward', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    levelReject('locomotion', { kind: 'locomotion', forward: 1 }, 'invalidShape');
    levelReject('locomotion', accessor, 'invalidShape');
    check(calls === 0, 'level getter');
  });
  test('H49', 'unknown discriminators', () => {
    levelReject('driveA', { kind: 'other' }, 'invalidValue');
    levelReject('driveA', { kind: 'drive', mode: 'other' }, 'invalidValue');
  });
  test('H50', 'interface mismatch', () => {
    levelReject('locomotion', drive(), 'invalidValue');
    levelReject('driveA', loco(), 'invalidValue');
  });
  test('H51', 'null prototype copy', () => {
    const input = Object.assign(Object.create(null), drive());
    const v = levelCase('driveA', input, drive(), false);
    input.throttle = 0;
    equal(v, drive(), 'owned copy');
  });
  test('H52', 'current token candidate', () => {
    activeCandidate(ready());
  });
  test('H53', 'foreign context before reflection', () => {
    const f = ready(),
      t = trap();
    pre(f, t.input, 'notPermitted', [], createCommandContext(f.r).issue(1));
    t.verify();
  });
  test('H54', 'stale view context', () => {
    const f = ready(),
      token = f.c.issue(1),
      t = trap();
    check(f.c.advanceView(), 'rotate view');
    pre(f, t.input, 'notPermitted', [], token);
    t.verify();
    activeCandidate(f);
    pre(f, set(), 'notPermitted', [], token);
  });
  test('H55', 'stale incarnation context', () => {
    const f = ready(),
      token = f.c.issue(1);
    check(f.c.replaceIncarnation(), 'replace incarnation');
    pre(f, set(), 'notPermitted', [], token);
    activeCandidate(f);
    pre(f, set(), 'notPermitted', [], token);
  });
  test('H56', 'forged copied retired context', () => {
    const f = ready(),
      token = f.c.issue(1);
    for (const forged of [{}, { ...token }, JSON.parse(JSON.stringify(token))])
      pre(f, set(), 'notPermitted', [], forged);
    check(f.c.retire(), 'retire');
    pre(f, set(), 'notPermitted', [], token);
  });
  test('H57', 'paused protected context', () => {
    const f = ready(),
      token = f.c.issue(1);
    for (const phase of ['paused', 'protected']) {
      check(f.c.setPhase(phase), 'phase');
      pre(f, set(), 'notPermitted', [], token);
    }
    check(f.c.setPhase('ready'), 'ready');
    activeCandidate(f);
  });
  test('H58', 'actor mismatch before payload', () => {
    const f = ready(),
      t = trap();
    pre(
      f,
      { kind: 'setHeldLevel', participantId: 2, payload: t.input },
      'notPermitted',
      [],
      f.c.issue(1),
    );
    t.verify();
  });
  test('H59', 'exact envelope keys', () => {
    const f = ready(),
      token = f.c.issue(1);
    for (const input of [null, { ...set(), extra: 1 }, { kind: 'setHeldLevel', participantId: 1 }])
      pre(f, input, 'invalidShape', [], token);
    pre(f, { ...set(), kind: 'other' }, 'invalidValue', [], token);
  });
  test('H60', 'invalid actor', () => {
    const f = ready(),
      token = f.c.issue(1);
    for (const id of [0, MAX + 1, '1']) pre(f, set(drive(), id), 'invalidValue', [], token);
  });
  test('H61', 'exact nested shape', () => {
    const f = ready();
    pre(f, { ...set(), payload: { ...set().payload, extra: 1 } }, 'invalidShape');
    pre(f, { ...neutral(), payload: { ...ref(), level: coast() } }, 'invalidShape');
    pre(f, set({ kind: 'drive', mode: 'drive' }), 'invalidShape', ['level']);
  });
  test('H62', 'invalid level before binding', () =>
    pre(ready(), set(brake(0)), 'invalidValue', ['level']),
  );
  test('H63', 'stale binding before eligibility', () =>
    pre(ready(), set(drive(), 1, ref(21, 'driveA', 2, 1)), 'notPermitted', ['level', 'binding']),
  );
  test('H64', 'wrong binding identity', () => {
    const f = ready();
    for (const binding of [ref(22), ref(21, 'driveB'), ref(21, 'driveA', 3)])
      pre(f, set(drive(), 1, binding), 'notPermitted', ['level', 'binding']);
  });
  test('H65', 'active then neutral', () => {
    const { f } = activated();
    const n = candidate(f, neutral(), ['binding', read1]);
    apply(f, n, B(), [read1]);
    sample(f, [sampled(B()[0], coast(), true), sampled(B()[1], coast(), true)], [read1, read2]);
  });
  test('H66', 'neutral then active', () => {
    const f = ready();
    apply(f, candidate(f, neutral(), ['binding', read1]), B(), [read1]);
    apply(f, activeCandidate(f), active(), [read1]);
    sample(
      f,
      [sampled(active()[0], drive(), false), sampled(B()[1], coast(), true)],
      [read1, read2],
    );
  });
  test('H67', 'full mode replacement', () => {
    const { f } = activated();
    const expected = [bound(1, 21, 'driveA', 2, 2, brake()), B()[1]];
    apply(f, candidate(f, set(brake())), expected, [read1]);
    sample(
      f,
      [sampled(expected[0], brake(), false), sampled(B()[1], coast(), true)],
      [read1, read2],
    );
  });
  test('H68', 'identical update identity', () => {
    const { f, a } = activated(),
      state = f.state;
    const result = apply(f, a, active(), [read1]);
    check(result.value === state, 'no-op identity');
  });
  test('H69', 'active revoke', () => {
    const { f } = activated();
    change(f, transition('revoke', 1, 2), [unbound(1, 3), B()[1]]);
  });
  test('H70', 'old neutral after rebind', () => {
    const { f } = activated(),
      n = candidate(f, neutral(), ['binding', read1]);
    change(
      f,
      transition('rebind', 1, 2, 11, 'locomotion', 1),
      [bound(1, 11, 'locomotion', 1, 3, loco()), B()[1]],
      [readL],
    );
    apply(f, n, 'notPermitted');
  });
  test('H71', 'old active after regrant', () => {
    const { f, a } = activated();
    change(f, transition('revoke', 1, 2), [unbound(1, 3), B()[1]]);
    change(f, transition('grant', 1, 3), [bound(1, 21, 'driveA', 2, 4), B()[1]], [read1]);
    apply(f, a, 'notPermitted');
  });
  test('H72', 'eligibility loss and explicit revoke', () => {
    const { f, a } = activated();
    for (const current of [fact(1, 21, 'driveA', 2, false), fact(1, 21, 'driveA', 3)]) {
      f.facts[1] = current;
      apply(f, a, 'notPermitted', [read1]);
      sample(f, [unavailable(), sampled(B()[1], coast(), true)], [read1, read2]);
      equal(f.state, active(), 'retained active');
    }
    change(f, transition('revoke', 1, 2), [unbound(1, 3), B()[1]]);
  });
  test('H73', 'affected scope only', () => {
    const { f } = activated(),
      autonomy = { controllerId: 41, level: 0.75 };
    const b = candidate(f, set(drive(-1, 1), 2, ref(21, 'driveB')), ['level', 'binding', read2]);
    const other = bound(2, 21, 'driveB', 2, 2, drive(-1, 1));
    apply(f, b, [active()[0], other], [read2]);
    const otherIdentity = f.state[1];
    change(f, transition('revoke', 1, 2), [unbound(1, 3), other]);
    check(f.state[1] === otherIdentity, 'unaffected slot identity');
    sample(f, [unbound(1, 3), sampled(other, drive(-1, 1), false)], [read2]);
    equal(autonomy, { controllerId: 41, level: 0.75 }, 'separate fixture autonomy');
  });
  test('H74', 'view rotation and prior candidate', () => {
    const f = ready(),
      token = f.c.issue(1),
      a = activeCandidate(f);
    check(f.c.advanceView(), 'rotation');
    pre(f, set(), 'notPermitted', [], token);
    apply(f, a, active(), [read1]);
  });
  test('H75', 'grant reader fault identity', () => {
    const f = fixture(),
      fault = Error('grant owner fault');
    f.fault = fault;
    untouchedFault(f, () => transitionControlBinding(f.r, f.state, f.read, transition()), fault, [
      read1,
    ]);
  });
  test('H76', 'precheck and transition reader fault', () => {
    const f = ready(),
      a = activeCandidate(f),
      token = f.c.issue(1),
      fault = Error('held owner fault');
    f.fault = fault;
    untouchedFault(f, () => precheckHeldCommand(f.c, f.sources, token, set()), fault, [
      'level',
      'binding',
      read1,
    ]);
    untouchedFault(f, () => applyHeldCommand(f.r, f.state, f.read, a), fault, [read1]);
  });
  test('H77', 'second sample fault', () => {
    const f = ready(),
      fault = Error('second actor fault');
    f.fault = fault;
    f.faultActor = 2;
    let returned;
    untouchedFault(
      f,
      () => {
        returned = sampleControlState(f.r, f.state, f.read);
      },
      fault,
      [read1, read2],
    );
    check(returned === undefined, 'partial sample returned');
  });
  test('H78', 'unbound and unavailable distinct', () => {
    const f = fixture();
    sample(f, [unbound(1), unbound(2)], []);
    change(f, transition(), [bound(), unbound(2)], [read1]);
    f.facts.length = 0;
    const observed = sample(f, [unavailable(), unbound(2)], [read1]);
    check(
      !Object.hasOwn(observed[0], 'level') && !Object.hasOwn(observed[0], 'neutral'),
      'fabricated neutral',
    );
  });
  test('H79', 'repeated diagonal sample', () => {
    const f = ready();
    change(
      f,
      transition('rebind', 1, 2, 11, 'locomotion', 1),
      [bound(1, 11, 'locomotion', 1, 3, loco()), B()[1]],
      [readL],
    );
    const a = candidate(f, set(loco(1, 1), 1, ref(11, 'locomotion', 1, 3)), [
      'level',
      'binding',
      readL,
    ]);
    const expected = [bound(1, 11, 'locomotion', 1, 3, loco(1, 1)), B()[1]];
    apply(f, a, expected, [readL]);
    for (let i = 0; i < 2; i++) {
      const from = f.trace.length,
        observed = sampleControlState(f.r, f.state, f.read);
      equal(f.trace.slice(from), [readL, read2], 'sample trace');
      approx(observed[0].level.forward, 0.7071067811865475);
      approx(observed[0].level.right, 0.7071067811865475);
      equal(
        { ...observed[0], level: loco(1, 1) },
        sampled(expected[0], loco(1, 1), false),
        'sample identity',
      );
      check(frozen(observed), 'sample frozen');
      equal(f.state, expected, 'raw axes unchanged');
    }
  });
  test('H80', 'candidate ownership and old snapshots', () => {
    const f = ready(),
      old = f.state,
      input = set(),
      a = candidate(f, input);
    input.payload.level.throttle = -1;
    input.payload.targetId = 22;
    equal(a, set(), 'command copy');
    apply(f, a, active(), [read1]);
    const retained = f.state;
    f.facts[1].eligible = false;
    equal(retained, active(), 'owner fact not retained');
    equal(old, B(), 'prior snapshot');
    for (const bad of [set(), freeze(set(drive(-0, 0))), freeze({ ...neutral(), extra: 1 })])
      untouchedFault(
        f,
        () => applyHeldCommand(f.r, f.state, f.read, bad),
        'Invalid normalized held command',
        [],
      );
  });
  const expected = Array.from({ length: 80 }, (_, i) => 'H' + String(i + 1).padStart(2, '0'));
  const complete = encode(cases.map((c) => c.id)) === encode(expected);
  return { status: complete && failures.length === 0 ? 'PASS' : 'FAIL', cases, failures };
}
