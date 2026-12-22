// Strict disposable geometry qualification, not product contact policy.
import { createPhysicsGeometryWorld, preparePhysicsRuntime } from '@engine';
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry.ts';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost.ts';
import { createConstructionGeometryExecution } from '../../src/game/createConstructionGeometryExecution.ts';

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
function fixture({ limit = 100, sharedEdit = false, unlimited = false, createWorld } = {}) {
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

  return createConstructionGeometryExecution(
    { roster, catalog, mode, schedule, accounts },
    createWorld,
  );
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
export async function run() {
  await preparePhysicsRuntime();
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
  test('G01', 'same tick overlap rejects later creation', () => {
    const g = fixture(),
      batches = listen(g);
    accept(g, create(), 1);
    accept(g, create(), 2);
    step(g, 1);
    equal([state(g).entityHighWater, state(g).revision, spent(g)], [1, 1, 5]);
    outcomes(batches[0], 1, [
      [1, 'create', true],
      [2, 'create', false],
    ]);
  });
  test('G02', 'clear retry consumes next ID only', () => {
    const g = fixture();
    accept(g, create(), 1);
    step(g, 1);
    const old = spatial(g);
    accept(g, create(), 2);
    step(g, 2);
    check(spatial(g) === old, 'overlap changed root');
    const input = create();
    input.payload.worldFromPart.positionMeters.x = 3;
    accept(g, input, 3);
    step(g, 3);
    equal([state(g).entityHighWater, state(g).revision, spent(g)], [2, 2, 10]);
  });
  test('G03', 'resize collision preserves exact root', () => {
    const g = fixture();
    const obstacle = create();
    obstacle.payload.worldFromPart.positionMeters.x = 1.75;
    accept(g, create('beam'), 1);
    accept(g, obstacle, 2);
    step(g, 1);
    equal(state(g).parts.length, 2);
    const old = spatial(g);
    accept(g, edit(1, 3), 3);
    step(g, 2);
    check(spatial(g) === old, 'blocked resize changed root');
    equal(spent(g), 11);
  });
  test('G04', 'remove before create clears same tick obstacle', () => {
    const g = fixture();
    accept(g, create(), 1);
    step(g, 1);
    accept(g, remove(1), 2);
    accept(g, create(), 3);
    step(g, 2);
    equal([state(g).parts.map((p) => p.partId), state(g).entityHighWater, spent(g)], [[2], 2, 10]);
  });
  test('G05', 'rotated beam intersects along authored axis', () => {
    const g = fixture();
    const beam = create('beam'),
      block = create();
    beam.payload.worldFromPart.rotation = { x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 };
    block.payload.worldFromPart.positionMeters.y = 1.2;
    accept(g, beam, 1);
    accept(g, block, 2);
    step(g, 1);
    equal([state(g).parts.length, spent(g)], [1, 6]);
  });
  test('G06', 'clear resize excludes only replaced part', () => {
    const g = fixture();
    accept(g, create('beam'), 1);
    step(g, 1);
    accept(g, edit(1, 3), 2);
    step(g, 2);
    equal([state(g).parts[0].configRevision, spent(g)], [2, 9]);
  });
  function faultScenario(stage, late = false) {
    let armed = false;
    let hits = 0;
    const worlds = [];
    const observations = [];
    const g = fixture({
      createWorld(profile) {
        if (armed && stage === 'factory') {
          hits++;
          throw Error('injected factory failure');
        }
        const world = createPhysicsGeometryWorld(profile);
        const record = { world, disposals: 0 };
        worlds.push(record);
        // Forward every public method with its original receiver, including counts.
        const forwarded = Object.fromEntries(
          Object.entries(world).map(([name, method]) => [name, method.bind(world)]),
        );
        return Object.freeze({
          ...forwarded,
          createBody(...args) {
            const body = world.createBody(...args);
            if (armed && stage === 'projection') {
              equal(world.counts(), { bodies: 1, colliders: 1 });
              hits++;
              throw Error('injected failure after projection allocation');
            }
            return body;
          },
          overlapCuboid(...args) {
            const counts = world.counts();
            const position = args[0].position.x;
            if (armed && stage === 'query' && (!late || position === 6)) {
              observations.push({ position, bodies: counts.bodies, outcome: 'fault' });
              hits++;
              throw Error('injected query failure');
            }
            const result = world.overlapCuboid(...args);
            observations.push({ position, bodies: counts.bodies, outcome: result.length });
            return result;
          },
          dispose() {
            record.disposals++;
            world.dispose();
            if (armed && stage === 'dispose') {
              hits++;
              // Real resources have been freed; this models an outer cleanup error only.
              throw Error('injected error after world disposal');
            }
          },
        });
      },
    });
    try {
      const batches = listen(g);
      accept(g, create(), 1);
      step(g, 1);
      armed = true;
      const input = create();
      input.payload.worldFromPart.positionMeters.x = 3;
      accept(g, input, 2);
      if (late) {
        const second = create();
        second.payload.worldFromPart.positionMeters.x = 6;
        accept(g, second, 3);
      }
      const before = g.inspect();
      equal(g.step(), { kind: 'faulted' });
      equal(g.getStatus(), 'faulted');
      check(g.inspect().owner === before.owner, 'fault changed published owner');
      check(g.inspect().root === before.root, 'fault changed pending root');
      equal([before.root.completedTick, before.root.pending.length], [1, late ? 2 : 1]);
      equal([state(g).entityHighWater, state(g).revision, spent(g)], [1, 1, 5]);
      equal(batches.length, 1);
      equal(hits, 1);
      equal(worlds.length, stage === 'factory' ? 1 : late ? 3 : 2);
      for (const { world, disposals } of worlds) {
        equal(disposals, 1);
        let rejected = false;
        try {
          world.counts();
        } catch {
          rejected = true;
        }
        check(rejected, 'disposed world still readable');
      }
      if (late) {
        // The second projection includes the first staged placement, never published.
        equal(observations, [
          { position: 0, bodies: 0, outcome: 0 },
          { position: 3, bodies: 1, outcome: 0 },
          { position: 6, bodies: 2, outcome: 'fault' },
        ]);
      }
      equal(g.step(), { kind: 'faulted' });
      equal(g.issueContext(1), undefined);
      equal(hits, 1);
      check(g.dispose(), 'faulted execution not disposable');
      equal(g.getStatus(), 'disposed');
      equal(g.dispose(), false);
    } finally {
      g.dispose();
      // Emergency cleanup also runs if an assertion fails; assertions above observe
      // production disposal before this idempotent test-owned cleanup.
      for (const { world } of worlds) world.dispose();
    }
  }
  test('F01', 'factory failure preserves publication', () => faultScenario('factory'));
  test('F02', 'partial projection failure preserves publication', () =>
    faultScenario('projection'),
  );
  test('F03', 'query failure preserves publication', () => faultScenario('query'));
  test('F04', 'later FIFO fault discards observed earlier staged success', () =>
    faultScenario('query', true),
  );
  test('F05', 'world cleanup and cleanup errors preserve the fault boundary', () => {
    for (const stage of ['projection', 'query', 'dispose']) faultScenario(stage);
  });
  test('F06', 'independent execution survives fault', () => {
    const survivor = fixture();
    try {
      accept(survivor, create(), 1);
      const before = survivor.inspect();
      faultScenario('query');
      check(survivor.inspect().root === before.root, 'foreign fault changed pending root');
      check(survivor.inspect().owner === before.owner, 'foreign fault changed owner');
      equal(survivor.getStatus(), 'ready');
      step(survivor, 1);
      equal([state(survivor).entityHighWater, spent(survivor)], [1, 5]);
    } finally {
      survivor.dispose();
    }
  });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures };
}
