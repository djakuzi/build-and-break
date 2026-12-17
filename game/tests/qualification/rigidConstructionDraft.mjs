// Actual pure construction draft registry, not a native or public Game fixture.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry.ts';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost.ts';
import { createRigidConstructionDraft } from '../../src/construction/operations/createRigidConstructionDraft.ts';
import { proposeEntityId } from '../../src/world/identity/entityIdAllocator.ts';

const ref = (role, key, revision = 1) => ({ id: 'qualification:' + role + '/' + key, revision });
const materialRef = ref('material', 'test-solid');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(value, label) {
  if (!value) throw Error(label);
}
function equal(a, b) {
  check(same(a, b), 'expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a));
}
function ok(result) {
  check(result.kind === 'ok', 'fixture ' + JSON.stringify(result));
  return result.value;
}
function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}

const command = (kind, payload, participantId = 1) => ({
  kind,
  participantId,
  ruleRevision: 1,
  payload,
});
const pose = () => ({ positionMeters: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } });
const create = (key = 'block', participantId = 1) =>
  command(
    'create',
    { entryRef: ref('entry', key), configuration: {}, worldFromPart: pose() },
    participantId,
  );
const remove = (partId, revision = 1, actor = 1) =>
  command('remove', { partId, expectedConfigRevision: revision }, actor);
const edit = (partId, length, revision = 1) =>
  command('reconfigure', {
    partId,
    expectedConfigRevision: revision,
    configuration: { lengthMeters: length },
  });
const connect = (a = 1, b = 2, ra = 1, rb = 1, actor = 1, ma = 'plusX', mb = 'minusX') =>
  command(
    'connect',
    {
      entryRef: ref('entry', 'rigid'),
      a: { partId: a, mountKey: ma, expectedConfigRevision: ra },
      b: { partId: b, mountKey: mb, expectedConfigRevision: rb },
    },
    actor,
  );
const disconnect = (connectionId = 1, actor = 1) =>
  command('disconnect', { connectionId, expectedConnectionRevision: 1 }, actor);
function fixture({ limit = 100, sharedEdit = false, unlimited = false } = {}) {
  const catalog = ok(
    createCatalog({
      revision: 1,
      materials: [{ ref: materialRef, densityKgPerM3: 1000 }],
      parts: [
        {
          kind: 'part',
          ref: ref('part', 'block'),
          geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
          materialRef,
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
          materialRef,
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
      entries: ['block', 'beam', 'rigid'].map((key) => ({
        ref: ref('entry', key),
        definitionRef: ref(key === 'rigid' ? 'connection' : 'part', key, key === 'beam' ? 2 : 1),
      })),
    }),
  );
  const roster = ok(createParticipantRegistry([1, 2]));
  const mode = ok(
    resolveModePermission(catalog, {
      revision: 1,
      phase: 'active',
      sharedEdit,
      allowedActions: ['create', 'reconfigure', 'connect', 'disconnect', 'remove'],
      allowedEntries: ['block', 'beam', 'rigid'].map((key) => ref('entry', key)),
    }),
  );
  const accounts = ok(
    createResourceAccountRegistry(
      [1, 2],
      [1, 2].map((participantId) => ({
        participantId,
        revision: 1,
        policy: unlimited
          ? { kind: 'unlimitedConstruction' }
          : { kind: 'finiteConstructionBudget', limitUnits: limit, spentUnits: 0 },
      })),
    ),
  );
  const schedule = ok(
    validateResourceCostSchedule({
      revision: 1,
      blockUnits: 5,
      beamUnitsPerMeter: 3,
      rigidConnectionUnits: 2,
    }),
  );

  return createRigidConstructionDraft({ roster, catalog, mode, schedule, accounts });
}
function apply(f, state, input) {
  const before = JSON.stringify(state);
  const r = f.prepare(state, input);
  check(r.kind === 'prepared', 'not prepared ' + JSON.stringify(r));
  equal(r.state.revision, state.revision + 1);
  check(frozen(r) && JSON.stringify(state) === before, 'mutation or unfrozen draft');
  f.assertState(r.state);
  return r.state;
}
function reject(f, state, input, stage, reason) {
  const before = JSON.stringify(state);
  equal(f.prepare(state, input), { kind: 'rejected', stage, reason });
  equal(JSON.stringify(state), before);
}
const groups = (s) => s.topology.groups.map((g) => g.memberIds);
const spent = (s, i = 0) => s.accounts[i].policy.spentUnits;
function pair(f) {
  return apply(f, apply(f, f.initial, create('beam')), create());
}
function fault(fn) {
  let message = '';
  try {
    fn();
  } catch (e) {
    message = e.message;
  }
  equal(message, 'Invalid rigid construction draft provenance');
}
export function run() {
  const cases = [],
    failures = [];
  function test(id, name, fn) {
    try {
      fn();
      cases.push({ id, name, pass: true });
    } catch (e) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: String(e.message ?? e) });
    }
  }
  test('R01', 'empty registry and separate accounts', () => {
    const s = fixture().initial;
    equal(
      [s.revision, s.entityHighWater, s.connectionHighWater, s.parts, s.connections, groups(s)],
      [0, 0, 0, [], [], []],
    );
    equal(
      s.accounts.map((a) => a.participantId),
      [1, 2],
    );
    check(frozen(s), 'initial not frozen');
  });
  test('R02', 'create canonical part and charge', () => {
    const f = fixture(),
      input = create('beam');
    const s = apply(f, f.initial, input);
    equal(s.parts, [
      {
        partId: 1,
        ownerId: 1,
        entryRef: ref('entry', 'beam'),
        definitionRef: ref('part', 'beam', 2),
        configRevision: 1,
        configuration: { lengthMeters: 2 },
      },
    ]);
    equal([spent(s), s.entityHighWater, groups(s)], [6, 1, [[1]]]);
    input.payload.configuration.lengthMeters = 3;
    equal(s.parts[0].configuration, { lengthMeters: 2 });
  });
  test('R03', 'separate entity and connection namespaces', () => {
    const f = fixture(),
      s = apply(f, pair(f), connect());
    equal([s.entityHighWater, s.connectionHighWater, spent(s), groups(s)], [2, 1, 13, [[1, 2]]]);
    equal(s.connections[0], {
      connectionId: 1,
      revision: 1,
      edgeKind: 'rigid',
      definitionRef: ref('connection', 'rigid'),
      aPartId: 1,
      bPartId: 2,
      aMount: 'plusX',
      bMount: 'minusX',
    });
  });
  test('R04', 'disconnect and reconnect never reuse connection ID', () => {
    const f = fixture(),
      a = apply(f, pair(f), connect()),
      b = apply(f, a, disconnect());
    equal([spent(b), groups(b), b.connectionHighWater], [13, [[1], [2]], 1]);
    reject(f, b, disconnect(), 'precheck', 'notPermitted');
    const c = apply(f, b, connect());
    equal([c.connections[0].connectionId, c.connectionHighWater, spent(c)], [2, 2, 15]);
  });
  test('R05', 'deleted highest entity ID is not reused', () => {
    const f = fixture(),
      a = pair(f),
      b = apply(f, a, remove(2)),
      c = apply(f, b, create());
    equal([c.parts.map((p) => p.partId), c.entityHighWater, spent(c)], [[1, 3], 3, 16]);
    check(a.parts[0] === c.parts[0], 'unrelated part changed');
  });
  test('R06', 'reconfigure updates revision and exact cost', () => {
    const f = fixture(),
      a = pair(f),
      b = apply(f, a, edit(1, 3));
    equal(
      [b.parts[0].configRevision, b.parts[0].configuration, spent(b), b.topology.graphRevision],
      [2, { lengthMeters: 3 }, 14, a.topology.graphRevision],
    );
    check(a.parts[1] === b.parts[1], 'unrelated part changed');
    reject(f, b, edit(1, 1), 'precheck', 'notPermitted');
    const c = apply(f, b, edit(1, 1, 2));
    equal([c.parts[0].configRevision, spent(c)], [3, 14]);
  });
  test('R07', 'occupied mount changes and attached removal denied', () => {
    const f = fixture(),
      s = apply(f, pair(f), connect());
    reject(f, s, edit(1, 3), 'precheck', 'notPermitted');
    reject(f, s, remove(2), 'precheck', 'notPermitted');
    reject(f, s, connect(), 'precheck', 'notPermitted');
  });
  test('R08', 'permission facts reflect current occupied mounts', () => {
    const f = fixture(),
      a = apply(f, pair(f), connect());
    equal(f.readConstruction(a).readConstructionPart(1).occupiedMountKeys, ['plusX']);
    equal(f.readConstruction(a).readConstructionPart(2).occupiedMountKeys, ['minusX']);
    const b = apply(f, a, disconnect());
    equal(f.readConstruction(b).readConstructionPart(1).occupiedMountKeys, []);
    equal(f.readConstruction(b).readConstructionPart(99), undefined);
  });
  test('R09', 'denied budget leaves provisional ID and graph unchanged', () => {
    const f = fixture({ limit: 5 });
    reject(f, f.initial, create('beam'), 'resources', 'insufficientBudget');
    const s = apply(f, f.initial, create());
    equal([s.entityHighWater, spent(s), groups(s)], [1, 5, [[1]]]);
    reject(f, s, create(), 'resources', 'insufficientBudget');
  });
  test('R10', 'participant accounts are independent', () => {
    const f = fixture(),
      a = apply(f, f.initial, create('beam', 2)),
      b = apply(f, a, create());
    equal([b.parts.map((p) => p.ownerId), spent(b), spent(b, 1)], [[2, 1], 5, 6]);
    check(a.accounts[1] === b.accounts[1], 'unrelated account changed');
    reject(f, b, connect(), 'precheck', 'notPermitted');
  });
  test('R11', 'shared edit consumes acting participant budget only', () => {
    const f = fixture({ sharedEdit: true });
    const a = apply(f, apply(f, f.initial, create('beam', 2)), create());
    const b = apply(f, a, connect());
    equal([spent(b), spent(b, 1), groups(b)], [7, 6, [[1, 2]]]);
  });
  test('R12', 'foreign and cloned state cannot supply owner facts', () => {
    const f = fixture(),
      other = fixture();
    fault(() => f.prepare(other.initial, create()));
    fault(() => f.readConstruction(Object.freeze({ ...f.initial })));
    fault(() => f.assertState({ ...f.initial }));
  });
  test('R13', 'explicit pure alternatives remain isolated', () => {
    const f = fixture(),
      a = apply(f, f.initial, create()),
      b = apply(f, f.initial, create('beam'));
    equal(
      [a.parts[0].partId, b.parts[0].partId, spent(a), spent(b), f.initial.parts.length],
      [1, 1, 5, 6, 0],
    );
    check(a !== b, 'alternative aliased');
  });
  test('R14', 'unlimited mode does not debit', () => {
    const f = fixture({ unlimited: true }),
      s = apply(f, pair(f), connect());
    equal(s.accounts[0], {
      participantId: 1,
      revision: 1,
      policy: { kind: 'unlimitedConstruction' },
    });
  });
  test('R15', 'bounded part capacity leaves draft unchanged', () => {
    const f = fixture({ unlimited: true });
    let s = f.initial;
    for (let i = 0; i < 16; i++) s = apply(f, s, create());
    reject(f, s, create(), 'topology', 'capacity');
    equal([s.entityHighWater, s.parts.length, s.revision], [16, 16, 16]);
  });
  test('R16', 'invalid actor and stale rule cannot allocate', () => {
    const f = fixture(),
      stale = create();
    stale.ruleRevision = 2;
    reject(f, f.initial, create('block', 3), 'precheck', 'notPermitted');
    reject(f, f.initial, stale, 'precheck', 'notPermitted');
    reject(f, f.initial, { ...create(), allocatedId: 99 }, 'precheck', 'invalidShape');
  });
  test('R17', 'world provisional ID safe integer boundary', () => {
    equal(proposeEntityId(0), { kind: 'ok', id: 1, highWater: 1 });
    equal(proposeEntityId(Number.MAX_SAFE_INTEGER - 1), {
      kind: 'ok',
      id: Number.MAX_SAFE_INTEGER,
      highWater: Number.MAX_SAFE_INTEGER,
    });
    equal(proposeEntityId(Number.MAX_SAFE_INTEGER), { kind: 'rejected', reason: 'exhausted' });
    for (const n of [-1, 1.5, Infinity, NaN, '1'])
      equal(proposeEntityId(n), { kind: 'rejected', reason: 'invalid' });
  });
  test('R18', 'parallel distinct mounts keep rigid group until final edge', () => {
    const f = fixture(),
      a = apply(f, pair(f), connect()),
      b = apply(f, a, connect(1, 2, 1, 1, 1, 'minusX', 'plusX'));
    equal([b.connections.map((e) => e.connectionId), groups(b)], [[1, 2], [[1, 2]]]);
    check(b.topology.groups[0] === a.topology.groups[0], 'parallel group replaced');
    const c = apply(f, b, disconnect(1)),
      d = apply(f, c, disconnect(2));
    equal([groups(c), groups(d), spent(d)], [[[1, 2]], [[1], [2]], 15]);
  });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures };
}
