// Real draft owner + actual candidate FIFO, not live physics or public Game.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry.ts';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost.ts';
import { createConstructionPoseExecution } from '../../src/game/createConstructionPoseExecution.ts';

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

  return createConstructionPoseExecution({ roster, catalog, mode, schedule, accounts });
}

const spatial = (g) => g.inspect().owner.construction;
const state = (g) => spatial(g).semantic;
const spent = (g, actor = 1) =>
  state(g).accounts.find((a) => a.participantId === actor).policy.spentUnits;
const groups = (g) => state(g).topology.groups.map((group) => group.memberIds);
function accept(g, input, correlationId) {
  const before = g.inspect();
  const result = g.admitCommand(g.issueContext(input.participantId), input);
  equal(
    [result.kind, result.correlationId, result.earliestEligibleTick],
    ['accepted', correlationId, before.root.completedTick + 1],
  );
  check(g.inspect().owner === before.owner, 'admission changed owner');
  check(frozen(result) && frozen(g.inspect().root), 'unfrozen admission');
}
function deny(g, input, reason = 'notPermitted', token = g.issueContext(input.participantId)) {
  const before = g.inspect();
  const r = g.admitCommand(token, input);
  equal(r, { kind: 'rejected', reason });
  check(
    g.inspect().owner === before.owner && g.inspect().root === before.root,
    'denial changed root',
  );
}
function step(g, tick) {
  equal(g.step(), { kind: 'completed', completedTick: tick });
  equal([g.inspect().root.completedTick, g.inspect().root.pending.length], [tick, 0]);
  check(frozen(g.inspect().owner), 'unfrozen published state');
  equal(
    spatial(g).poses.map((p) => p.partId),
    state(g).parts.map((p) => p.partId),
  );
}
function listen(g, actor = 1, fn) {
  const batches = [];
  const result = g.subscribeParticipantEvents(
    g.issueContext(actor),
    fn ?? ((batch) => batches.push(batch)),
  );
  check(result.kind === 'subscribed', 'not subscribed');
  return batches;
}
function outcomes(batch, tick, expected) {
  equal(batch.completedTick, tick);
  check(frozen(batch), 'unfrozen batch');
  equal(
    batch.items.map((item) => {
      const f = item.fact;
      equal(
        Object.keys(f).sort(),
        (f.kind === 'applied'
          ? ['commandKind', 'completedTick', 'correlationId', 'kind']
          : ['commandKind', 'completedTick', 'correlationId', 'kind', 'reason']
        ).sort(),
      );
      equal(f.completedTick, tick);
      return [item.order, f.correlationId, f.commandKind, f.kind, f.reason ?? null];
    }),
    expected.map(([id, kind, applied], i) => [
      i + 1,
      id,
      kind,
      applied ? 'applied' : 'executionRejected',
      applied ? null : 'notPermitted',
    ]),
  );
}
function pair(g) {
  accept(g, create('beam'), 1);
  accept(g, create(), 2);
  step(g, 1);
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
  test('X01', 'empty state and explicit empty tick', () => {
    const g = fixture(),
      old = state(g),
      batches = listen(g);
    equal([old.revision, old.parts, old.connections, old.entityHighWater], [0, [], [], 0]);
    step(g, 1);
    check(state(g) === old, 'empty tick altered construction');
    equal(batches, []);
  });
  test('X02', 'FIFO creation assigns IDs in order', () => {
    const g = fixture(),
      batches = listen(g),
      old = state(g);
    pair(g);
    equal(
      state(g).parts.map((p) => [p.partId, p.definitionRef.id, p.configuration]),
      [
        [1, 'qualification:part/beam', { lengthMeters: 2 }],
        [2, 'qualification:part/block', {}],
      ],
    );
    equal([spent(g), state(g).revision, groups(g), old.parts.length], [11, 2, [[1], [2]], 0]);
    outcomes(batches[0], 1, [
      [1, 'create', true],
      [2, 'create', true],
    ]);
  });
  test('X03', 'same tick overspend rejects only later command', () => {
    const g = fixture({ limit: 5 }),
      batches = listen(g);
    accept(g, create(), 1);
    accept(g, create(), 2);
    step(g, 1);
    equal(
      [state(g).entityHighWater, state(g).parts.length, spent(g), state(g).revision],
      [1, 1, 5, 1],
    );
    outcomes(batches[0], 1, [
      [1, 'create', true],
      [2, 'create', false],
    ]);
  });
  test('X04', 'stale revision inside sealed FIFO', () => {
    const g = fixture(),
      batches = listen(g);
    pair(g);
    accept(g, edit(1, 3), 3);
    accept(g, edit(1, 1), 4);
    step(g, 2);
    equal(
      [state(g).parts[0].configRevision, state(g).parts[0].configuration, spent(g)],
      [2, { lengthMeters: 3 }, 14],
    );
    outcomes(batches[1], 2, [
      [3, 'reconfigure', true],
      [4, 'reconfigure', false],
    ]);
  });
  test('X05', 'same actor connect budget and committed mount denial', () => {
    const g = fixture(),
      batches = listen(g);
    pair(g);
    accept(g, connect(), 3);
    deny(g, connect(), 'capacity');
    step(g, 2);
    equal(
      [state(g).connectionHighWater, state(g).connections.length, groups(g), spent(g)],
      [1, 1, [[1, 2]], 13],
    );
    outcomes(batches[1], 2, [[3, 'connect', true]]);
    deny(g, connect());
    accept(g, disconnect(), 4);
    step(g, 3);
    outcomes(batches[2], 3, [[4, 'disconnect', true]]);
    equal([state(g).connectionHighWater, groups(g), spent(g)], [1, [[1], [2]], 13]);
  });
  test('X06', 'remove before connect invalidates endpoint', () => {
    const g = fixture(),
      batches = listen(g);
    pair(g);
    accept(g, remove(1), 3);
    accept(g, connect(), 4);
    step(g, 2);
    equal(
      [state(g).parts.map((p) => p.partId), state(g).connectionHighWater, spent(g), groups(g)],
      [[2], 0, 11, [[2]]],
    );
    outcomes(batches[1], 2, [
      [3, 'remove', true],
      [4, 'connect', false],
    ]);
  });
  test('X07', 'connect before removal blocks attached deletion', () => {
    const g = fixture(),
      batches = listen(g);
    pair(g);
    accept(g, connect(), 3);
    accept(g, remove(1), 4);
    step(g, 2);
    equal([state(g).parts.length, state(g).connections.length, spent(g)], [2, 1, 13]);
    outcomes(batches[1], 2, [
      [3, 'connect', true],
      [4, 'remove', false],
    ]);
  });
  test('X08', 'disconnect once and reconnect next tick uses fresh ID', () => {
    const g = fixture(),
      batches = listen(g);
    pair(g);
    accept(g, connect(), 3);
    step(g, 2);
    accept(g, disconnect(), 4);
    accept(g, disconnect(), 5);
    step(g, 3);
    equal([groups(g), spent(g), state(g).connectionHighWater], [[[1], [2]], 13, 1]);
    outcomes(batches[2], 3, [
      [4, 'disconnect', true],
      [5, 'disconnect', false],
    ]);
    accept(g, connect(), 6);
    step(g, 4);
    equal([state(g).connections[0].connectionId, spent(g)], [2, 15]);
  });
  test('X09', 'global order and private per-actor result correlations', () => {
    const g = fixture(),
      one = listen(g, 1),
      two = listen(g, 2);
    accept(g, create('beam', 2), 1);
    accept(g, create(), 1);
    accept(g, create('block', 2), 2);
    step(g, 1);
    equal(
      state(g).parts.map((p) => [p.partId, p.ownerId]),
      [
        [1, 2],
        [2, 1],
        [3, 2],
      ],
    );
    equal([spent(g), spent(g, 2)], [5, 11]);
    outcomes(one[0], 1, [[1, 'create', true]]);
    outcomes(two[0], 1, [
      [1, 'create', true],
      [2, 'create', true],
    ]);
    deny(g, remove(1));
  });
  test('X10', 'shared edit cross-actor conflict and acting account', () => {
    const g = fixture({ sharedEdit: true }),
      one = listen(g, 1),
      two = listen(g, 2);
    accept(g, create('beam', 2), 1);
    accept(g, create(), 1);
    step(g, 1);
    accept(g, connect(1, 2, 1, 1, 1), 2);
    accept(g, connect(1, 2, 1, 1, 2), 2);
    step(g, 2);
    equal([spent(g), spent(g, 2), groups(g)], [7, 6, [[1, 2]]]);
    outcomes(one[1], 2, [[2, 'connect', true]]);
    outcomes(two[1], 2, [[2, 'connect', false]]);
  });
  test('X11', 'input copy and no admission against uncommitted parts', () => {
    const g = fixture(),
      input = create('beam');
    accept(g, input, 1);
    input.payload.configuration.lengthMeters = 3;
    deny(g, remove(1));
    step(g, 1);
    equal(state(g).parts[0].configuration, { lengthMeters: 2 });
    equal(spent(g), 6);
  });
  test('X12', 'deleted entity identity not reused across ticks', () => {
    const g = fixture();
    pair(g);
    accept(g, remove(2), 3);
    step(g, 2);
    accept(g, create(), 4);
    step(g, 3);
    equal(
      [state(g).parts.map((p) => p.partId), state(g).entityHighWater, spent(g)],
      [[1, 3], 3, 16],
    );
  });
  test('X13', 'observer sees whole published root and cannot reenter step', () => {
    const g = fixture(),
      seen = [];
    listen(g, 1, (batch) => {
      seen.push([
        state(g).parts.length,
        spent(g),
        g.inspect().root.completedTick,
        g.inspect().root.pending.length,
        g.step().kind,
        batch.completedTick,
      ]);
    });
    pair(g);
    equal(seen, [[2, 11, 1, 0, 'rejected', 1]]);
    equal(g.inspect().delivery.failed, 0);
  });
  test('X14', 'observer failure does not undo construction commit', () => {
    const g = fixture();
    listen(g, 1, () => {
      throw Error('observer');
    });
    accept(g, create(), 1);
    step(g, 1);
    equal(
      [state(g).parts.length, spent(g), g.getStatus(), g.inspect().delivery.failed],
      [1, 5, 'ready', 1],
    );
  });
  test('X15', 'stale and foreign context cannot enqueue or allocate', () => {
    const g = fixture(),
      other = fixture(),
      token = g.issueContext(1);
    accept(g, create(), 1);
    step(g, 1);
    deny(g, create(), 'notPermitted', token);
    deny(g, create(), 'notPermitted', other.issueContext(1));
    equal([state(g).entityHighWater, state(other).entityHighWater], [1, 0]);
  });
  test('X16', 'held command has no eligible binding or synthetic effects', () => {
    const g = fixture(),
      before = g.inspect().owner;
    deny(g, {
      kind: 'setHeldLevel',
      participantId: 1,
      payload: {
        targetId: 1,
        interfaceKey: 'driveA',
        expectedInterfaceRevision: 1,
        expectedBindingRevision: 1,
        level: { kind: 'drive', mode: 'coast' },
      },
    });
    step(g, 1);
    check(g.inspect().owner === before, 'empty step changed owner');
  });
  test('X17', 'capacity rejection leaves high-water and balance coherent', () => {
    const g = fixture({ unlimited: true }),
      batches = listen(g);
    for (let i = 1; i <= 16; i++) {
      accept(g, create(), i);
      step(g, i);
    }
    accept(g, create(), 17);
    step(g, 17);
    equal([state(g).entityHighWater, state(g).revision, state(g).parts.length], [16, 16, 16]);
    outcomes(batches[16], 17, [[17, 'create', false]]);
  });
  test('X18', 'pause preserves sealed pending intent without hidden tick', () => {
    const g = fixture();
    accept(g, create(), 1);
    const before = g.inspect();
    check(g.pause(), 'pause');
    equal(g.step(), { kind: 'rejected', reason: 'notPermitted' });
    check(
      g.inspect().root === before.root && g.inspect().owner === before.owner,
      'pause mutated roots',
    );
    check(g.resume(), 'resume');
    step(g, 1);
    equal([spent(g), state(g).parts.length], [5, 1]);
  });
  test('X19', 'distinct authored poses retained in FIFO order', () => {
    const g = fixture(),
      old = spatial(g);
    const a = create(),
      b = create();
    a.payload.worldFromPart.positionMeters.x = 2;
    b.payload.worldFromPart.positionMeters.x = -3;
    accept(g, a, 1);
    accept(g, b, 2);
    a.payload.worldFromPart.positionMeters.x = 9;
    check(spatial(g) === old, 'admission changed pose root');
    step(g, 1);
    equal(
      spatial(g).poses.map((p) => p.pose.positionMeters.x),
      [2, -3],
    );
    equal(old.poses, []);
  });
  test('X20', 'connect and disconnect preserve authored pose identity', () => {
    const g = fixture();
    pair(g);
    const poses = spatial(g).poses;
    accept(g, connect(), 3);
    step(g, 2);
    check(spatial(g).poses === poses, 'connect moved poses');
    accept(g, disconnect(), 4);
    step(g, 3);
    check(spatial(g).poses === poses, 'disconnect moved poses');
  });
  test('X21', 'rejected execution preserves exact pose root', () => {
    const g = fixture({ limit: 5 });
    accept(g, create(), 1);
    step(g, 1);
    const old = spatial(g);
    accept(g, create(), 2);
    step(g, 2);
    check(spatial(g) === old, 'rejection changed pose root');
  });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures };
}
