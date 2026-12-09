// DC02.8A frozen scenario register, independent literal budget and pricing oracles.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry.ts';
import {
  resolveOperationCost,
  validateResourceCostSchedule,
} from '../../src/modes/resources/cost/resolveOperationCost.ts';
import { prepareResourcePlan } from '../../src/modes/resources/operations/prepareResourcePlan.ts';

const M = 9007199254740991;
const ref = (role, key, revision = 1) => ({ id: 'qualification:' + role + '/' + key, revision });
const materialRef = () => ref('material', 'test-solid');
const fixture = () => ({
  revision: 1,
  materials: [{ ref: materialRef(), densityKgPerM3: 1000 }],
  parts: [
    {
      kind: 'part',
      ref: ref('part', 'block'),
      geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
      materialRef: materialRef(),
      mountProfile: 'axialEnds',
    },
    {
      kind: 'part',
      ref: ref('part', 'beam', 2),
      geometry: {
        kind: 'enumeratedLengthCuboid',
        lengthChoicesMeters: [1, 2, 3],
        defaultLengthMeters: 2,
        widthMeters: 0.5,
        heightMeters: 0.5,
      },
      materialRef: materialRef(),
      mountProfile: 'axialEnds',
    },
  ],
  connections: [
    {
      kind: 'connection',
      ref: ref('connection', 'rigid'),
      edgeKind: 'rigid',
      mountProfile: 'axialEnds',
    },
  ],
  entries: [
    { ref: ref('entry', 'block'), definitionRef: ref('part', 'block') },
    { ref: ref('entry', 'beam'), definitionRef: ref('part', 'beam', 2) },
    { ref: ref('entry', 'rigid'), definitionRef: ref('connection', 'rigid') },
  ],
});
const finite = (participantId = 1, spentUnits = 0, revision = 1, limitUnits = 25) => ({
  participantId,
  revision,
  policy: { kind: 'finiteConstructionBudget', limitUnits, spentUnits },
});
const unlimited = (participantId = 1, revision = 1) => ({
  participantId,
  revision,
  policy: { kind: 'unlimitedConstruction' },
});
const scheduleInput = () => ({
  revision: 1,
  blockUnits: 10,
  beamUnitsPerMeter: 4,
  rigidConnectionUnits: 3,
});
const block = () => ({ kind: 'create', entryRef: ref('entry', 'block'), configuration: {} });
const beam = (lengthMeters) => ({
  kind: 'create',
  entryRef: ref('entry', 'beam'),
  configuration: lengthMeters === undefined ? {} : { lengthMeters },
});
const rigid = () => ({ kind: 'connect', entryRef: ref('entry', 'rigid') });
const resize = (before, after) => ({
  kind: 'reconfigure',
  entryRef: ref('entry', 'beam'),
  previousConfiguration: { lengthMeters: before },
  nextConfiguration: { lengthMeters: after },
});
const price = (costUnits, scheduleRevision = 1) => ({ scheduleRevision, costUnits });
const require = (condition, label) => {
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
const equal = (actual, expected, label) =>
  require(JSON.stringify(canonical(actual)) === JSON.stringify(canonical(expected)), label +
    ': ' +
    JSON.stringify(actual));
function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
function ok(result) {
  require(result.kind === 'ok' && Object.hasOwn(result, 'value'), 'expected ok: ' +
    JSON.stringify(result));
  require(Object.isFrozen(result), 'mutable result');
  return result.value;
}
function reject(result, reason) {
  equal(result, { kind: 'rejected', reason }, 'exact rejection');
  require(!Object.hasOwn(result, 'value') &&
    Object.isFrozen(result), 'rejection published value or mutable');
}
const catalog = () => ok(createCatalog(fixture()));
const schedule = (input = scheduleInput()) => ok(validateResourceCostSchedule(input));
const registry = (members = [1, 2], accounts = [finite(1), finite(2)]) =>
  ok(createResourceAccountRegistry(members, accounts));
const account = (input = finite()) =>
  ok(registry([input.participantId], [input]).readAccount(input.participantId));

function priced(intent, input = scheduleInput()) {
  const c = catalog();
  const s = schedule(input);
  const before = JSON.stringify(c.manifest);
  const scheduleBefore = JSON.stringify(s);
  const result = resolveOperationCost(c, s, intent);
  require(JSON.stringify(c.manifest) === before &&
    JSON.stringify(s) === scheduleBefore, 'pricing mutated owner facts');
  return result;
}
function expectPrice(intent, expected, input = scheduleInput()) {
  const result = ok(priced(intent, input));
  equal(result, price(expected, input.revision), 'price oracle');
  require(frozen(result), 'mutable price');
  return result;
}
function plan(current, prices, expectedRevision = current.revision, scheduleRevision = 1) {
  const before = JSON.stringify(current);
  const result = prepareResourcePlan(current, expectedRevision, scheduleRevision, prices);
  require(JSON.stringify(current) === before, 'account mutated');
  return result;
}
function expectPlan(current, prices, total, next, remaining) {
  const result = ok(plan(current, prices));
  equal(
    result,
    {
      participantId: current.participantId,
      expectedRevision: current.revision,
      scheduleRevision: 1,
      totalCostUnits: total,
      nextAccount: next,
    },
    'plan oracle',
  );
  require(frozen(result) &&
    result.nextAccount !== current &&
    result.nextAccount.policy !== current.policy, 'candidate ownership');
  if (remaining !== undefined)
    require(result.nextAccount.policy.limitUnits - result.nextAccount.policy.spentUnits ===
      remaining, 'remaining oracle');
  return result.nextAccount;
}
function sequence(start) {
  let current = start;
  current = expectPlan(current, [expectPrice(block(), 10)], 10, finite(1, 10, 2), 15);
  current = expectPlan(current, [expectPrice(beam(2), 8)], 8, finite(1, 18, 3), 7);
  current = expectPlan(current, [expectPrice(rigid(), 3)], 3, finite(1, 21, 4), 4);
  return expectPlan(current, [expectPrice(resize(2, 3), 4)], 4, finite(1, 25, 5), 0);
}

export function run() {
  const cases = [];
  const failures = [];
  const test = (id, name, fn) => {
    try {
      fn();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, error: String(error) });
    }
  };
  const registryReject = (id, name, reason, roster, accounts) =>
    test(id, name, () => reject(createResourceAccountRegistry(roster, accounts), reason));
  const scheduleReject = (id, name, reason, input) =>
    test(id, name, () => reject(validateResourceCostSchedule(input), reason));
  const priceCase = (id, name, intent, expected, input = scheduleInput()) =>
    test(id, name, () => expectPrice(intent, expected, input));
  const priceReject = (id, name, reason, intent, input = scheduleInput()) =>
    test(id, name, () => {
      reject(priced(intent, input), reason);
      expectPrice(block(), input.blockUnits, input);
    });

  test('R01', 'sorted finite registry', () => {
    const r = registry([2, 1], [finite(2), finite(1)]);
    equal(r.accounts, [finite(1), finite(2)], 'sorted accounts');
    equal(ok(r.readAccount(1)), finite(), 'read participant1');
    equal(ok(r.readAccount(2)), finite(2), 'read participant2');
  });
  test('R02', 'unlimited tag', () => {
    const r = registry([1, 2], [unlimited(), finite(2)]);
    equal(ok(r.readAccount(1)), unlimited(), 'no spend field');
  });
  test('R03', 'one member', () => {
    const r = registry([1], [finite()]);
    equal(r.accounts, [finite()], 'one account');
    reject(r.readAccount(2), 'missingAccount');
  });
  test('R04', 'input isolation and freeze', () => {
    const ids = [1, 2],
      supplied = [finite(), finite(2)];
    const r = registry(ids, supplied);
    ids[0] = 3;
    supplied[0].policy.spentUnits = 10;
    supplied[1].revision = 7;
    equal(r.accounts, [finite(), finite(2)], 'retained snapshot');
    require(frozen(r) && frozen(ok(r.readAccount(1))), 'mutable registry');
  });
  registryReject('R05', 'duplicate roster', 'duplicateId', [1, 1], [finite(), finite(2)]);
  registryReject('R06', 'duplicate account', 'duplicateId', [1, 2], [finite(), finite()]);
  registryReject('R07', 'missing account', 'missingAccount', [1, 2], [finite()]);
  registryReject('R08', 'foreign account', 'invalidValue', [1, 2], [finite(), finite(3)]);
  registryReject('R09', 'roster capacity', 'capacity', [1, 2, 3], [finite(), finite(2)]);
  registryReject('R10', 'zero actor', 'invalidValue', [0], [finite(0)]);
  registryReject('R11', 'spent above limit', 'invalidValue', [1], [finite(1, 26)]);
  test('R12', 'negative and fractional budget', () => {
    reject(createResourceAccountRegistry([1], [finite(1, -1)]), 'invalidValue');
    reject(createResourceAccountRegistry([1], [finite(1, 0, 1, 25.5)]), 'invalidValue');
  });
  registryReject(
    'R13',
    'unlimited extra spent',
    'invalidShape',
    [1],
    [
      {
        ...unlimited(),
        policy: { kind: 'unlimitedConstruction', spentUnits: 0 },
      },
    ],
  );
  registryReject('R14', 'zero account revision', 'invalidValue', [1], [finite(1, 0, 0)]);
  test('R15', 'sparse accounts', () => {
    const a = [finite(), finite(2)];
    delete a[0];
    reject(createResourceAccountRegistry([1, 2], a), 'invalidShape');
  });
  test('R16', 'account accessor not invoked', () => {
    const a = finite();
    let calls = 0;
    Object.defineProperty(a, 'policy', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    reject(createResourceAccountRegistry([1], [a]), 'invalidShape');
    require(calls === 0, 'getter called');
  });
  test('R17', 'schedule copy and freeze', () => {
    const input = scheduleInput();
    const s = schedule(input);
    input.beamUnitsPerMeter = 999;
    equal(s, scheduleInput(), 'schedule alias');
    require(frozen(s), 'mutable schedule');
  });
  scheduleReject('R18', 'negative cost', 'invalidValue', { ...scheduleInput(), blockUnits: -1 });
  scheduleReject('R19', 'unsafe cost', 'invalidValue', { ...scheduleInput(), blockUnits: M + 1 });
  scheduleReject('R20', 'extra schedule key', 'invalidShape', { ...scheduleInput(), extra: true });
  priceCase('R21', 'block price', block(), 10);
  priceCase('R22', 'default beam price', beam(), 8);
  priceCase('R23', 'one meter beam', beam(1), 4);
  priceCase('R24', 'three meter beam', beam(3), 12);
  priceCase('R25', 'rigid price', rigid(), 3);
  priceCase('R26', 'positive resize difference', resize(2, 3), 4);
  priceCase('R27', 'no negative resize credit', resize(3, 1), 0);
  test('R28', 'remove and disconnect zero', () => {
    expectPrice({ kind: 'remove' }, 0);
    expectPrice({ kind: 'disconnect' }, 0);
  });
  priceReject('R29', 'caller price field', 'invalidShape', { ...block(), costUnits: 0 });
  priceReject('R30', 'stale beam entry', 'definitionRejected', {
    ...beam(2),
    entryRef: ref('entry', 'beam', 2),
  });
  priceReject('R31', 'rigid entry in create', 'unsupportedKind', {
    ...block(),
    entryRef: ref('entry', 'rigid'),
  });
  priceReject('R32', 'unlisted beam length', 'definitionRejected', beam(1.5));
  priceReject('R33', 'price product overflow', 'overflow', beam(3), {
    ...scheduleInput(),
    beamUnitsPerMeter: M,
  });
  priceCase('R34', 'maximum safe price', beam(1), M, { ...scheduleInput(), beamUnitsPerMeter: M });
  priceReject('R35', 'unsupported pricing kind', 'unsupportedKind', { kind: 'repair' });
  priceReject('R36', 'invalid previous config', 'definitionRejected', resize(1.5, 1));

  test('R37', 'finite expenditure sequence', () => {
    const start = account();
    equal(sequence(start), finite(1, 25, 5), 'end state');
    equal(start, finite(), 'initial account changed');
  });
  test('R38', 'insufficient funds after sequence', () => {
    const current = sequence(account());
    reject(plan(current, [expectPrice(block(), 10)]), 'insufficientBudget');
    equal(current, finite(1, 25, 5), 'rejected debit');
  });
  test('R39', 'zero cost preserves revision', () => {
    let current = sequence(account());
    current = expectPlan(current, [expectPrice(resize(3, 1), 0)], 0, finite(1, 25, 5), 0);
    expectPlan(current, [expectPrice({ kind: 'remove' }, 0)], 0, finite(1, 25, 5), 0);
  });
  test('R40', 'participant isolation', () => {
    const r = registry();
    sequence(ok(r.readAccount(1)));
    equal(ok(r.readAccount(1)), finite(), 'registry was mutated');
    const other = ok(r.readAccount(2));
    equal(other, finite(2), 'other participant changed');
    require(other.policy.limitUnits - other.policy.spentUnits === 25, 'other remaining');
  });
  test('R41', 'batch insufficient', () => {
    const a = account();
    reject(
      plan(a, [expectPrice(block(), 10), expectPrice(block(), 10), expectPrice(beam(2), 8)]),
      'insufficientBudget',
    );
    equal(a, finite(), 'partial debit');
  });
  test('R42', 'batch aggregate success', () =>
    expectPlan(
      account(),
      [expectPrice(block(), 10), expectPrice(block(), 10), expectPrice(rigid(), 3)],
      23,
      finite(1, 23, 2),
      2,
    ),
  );
  test('R43', 'stale account revision', () =>
    reject(plan(account(finite(1, 10, 2)), [price(3)], 1), 'revisionMismatch'),
  );
  test('R44', 'mixed schedule revision', () =>
    reject(plan(account(), [price(10), price(3, 2)]), 'revisionMismatch'),
  );
  test('R45', 'batch overflow even unlimited', () =>
    reject(plan(account(unlimited()), [price(M), price(1)]), 'overflow'),
  );
  test('R46', 'exhausted account revision', () =>
    reject(plan(account(finite(1, 0, M)), [price(10)]), 'overflow'),
  );
  test('R47', 'unlimited aggregate', () =>
    expectPlan(account(unlimited()), [price(10), price(10), price(3)], 23, unlimited()),
  );
  test('R48', 'batch capacity and empty', () => {
    const a = account();
    const prices = Array.from({ length: 17 }, () => price(0));
    let calls = 0;
    Object.defineProperty(prices, '0', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    reject(plan(a, prices), 'capacity');
    require(calls === 0, 'oversize array traversed');
    reject(plan(a, []), 'invalidValue');
  });
  return {
    status: cases.length === 48 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
  };
}
