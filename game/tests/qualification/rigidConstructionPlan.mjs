// Pure combined construction plan; no native world, Game tick or owner publication.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { evaluatePermission } from '../../src/participants/permissions/evaluatePermission.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry.ts';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost.ts';
import {
  createRigidGroupRegistry,
  prepareRigidGroupChange,
} from '../../src/construction/assemblies/rigidGroupRegistry.ts';
import { prepareRigidConstructionPlan } from '../../src/construction/operations/prepareRigidConstructionPlan.ts';

const ref = (role, key, revision = 1) => ({ id: 'qualification:' + role + '/' + key, revision });
const materialRef = ref('material', 'test-solid');
const bounds = { maxParts: 16, maxEdges: 32, maxEdits: 32 };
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
const create = (key = 'block', configuration = {}) =>
  command('create', { entryRef: ref('entry', key), configuration, worldFromPart: pose() });
const endpoint = (partId, mountKey) => ({ partId, mountKey, expectedConfigRevision: 1 });
const connect = () =>
  command('connect', {
    entryRef: ref('entry', 'rigid'),
    a: endpoint(1, 'plusX'),
    b: endpoint(2, 'minusX'),
  });
const remove = (partId = 1) => command('remove', { partId, expectedConfigRevision: 1 });
const reconfigure = (lengthMeters = 3) =>
  command('reconfigure', { partId: 1, expectedConfigRevision: 1, configuration: { lengthMeters } });
const disconnect = () => command('disconnect', { connectionId: 7, expectedConnectionRevision: 1 });
function fixture({
  parts = [],
  linked = false,
  limit = 20,
  spent = 0,
  sharedEdit = false,
  unlimited = false,
} = {}) {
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
  const account = ok(
    ok(
      createResourceAccountRegistry(
        [1],
        [
          {
            participantId: 1,
            revision: 1,
            policy: unlimited
              ? { kind: 'unlimitedConstruction' }
              : { kind: 'finiteConstructionBudget', limitUnits: limit, spentUnits: spent },
          },
        ],
      ),
    ).readAccount(1),
  );
  const schedule = ok(
    validateResourceCostSchedule({
      revision: 1,
      blockUnits: 5,
      beamUnitsPerMeter: 3,
      rigidConnectionUnits: 2,
    }),
  );
  const find = (id) => parts.find((p) => p.id === id);
  const definition = (p) => ref('part', p.key, p.key === 'beam' ? 2 : 1);
  const edge = { id: 7, a: 1, b: 2, kind: 'rigid' };
  const topology = okGraph(
    prepareRigidGroupChange(
      createRigidGroupRegistry(),
      {
        addedPartIds: parts.map((p) => p.id),
        removedPartIds: [],
        addedEdges: linked ? [edge] : [],
        removedEdgeIds: [],
        updatedEdges: [],
      },
      bounds,
    ),
  );
  const permission = {
    roster,
    mode,
    catalog,
    readPart(id) {
      const p = find(id);
      return (
        p && { partId: id, ownerId: p.owner ?? 1, definitionRef: definition(p), configRevision: 1 }
      );
    },
    readConnection(id) {
      return linked && id === 7
        ? {
            connectionId: 7,
            revision: 1,
            edgeKind: 'rigid',
            definitionRef: ref('connection', 'rigid'),
            aPartId: 1,
            bPartId: 2,
          }
        : undefined;
    },
  };
  const sources = {
    topology,
    account,
    schedule,
    bounds,
    precheck: {
      catalog,
      evaluatePermission: (query) => evaluatePermission(permission, query),
      readConstructionPart(id) {
        const p = find(id);
        if (!p) return undefined;
        const occupiedMountKeys =
          linked && id === 1 ? ['plusX'] : linked && id === 2 ? ['minusX'] : [];
        return {
          partId: id,
          definitionRef: definition(p),
          configRevision: 1,
          configuration: p.key === 'beam' ? { lengthMeters: 2 } : {},
          occupiedMountKeys,
          incidentConnectionCount: occupiedMountKeys.length,
        };
      },
    },
    readEntryForPart(id) {
      const p = find(id);
      return p && ref('entry', p.key);
    },
  };
  return sources;
}
function okGraph(result) {
  check(result.kind === 'ok', 'fixture graph ' + JSON.stringify(result));
  return result.state;
}
const pair = () => [
  { id: 1, key: 'beam' },
  { id: 2, key: 'block' },
];
function plan(s, input, id, cost, members, edges, spent) {
  const before = JSON.stringify([s.topology, s.account]);
  const result = prepareRigidConstructionPlan(s, input, id);
  check(result.kind === 'prepared', 'not prepared ' + JSON.stringify(result));
  equal(result.allocatedId, id);
  equal(result.baseGraphRevision, s.topology.graphRevision);
  equal(
    result.topology.groups.map((g) => g.memberIds),
    members,
  );
  equal(result.topology.graph.topology.edges, edges);
  equal(result.resources.totalCostUnits, cost);
  equal(result.resources.expectedRevision, s.account.revision);
  equal(result.resources.nextAccount.policy.spentUnits, spent);
  check(
    frozen(result) && JSON.stringify([s.topology, s.account]) === before,
    'mutation or unfrozen plan',
  );
  return result;
}
function reject(s, input, id, stage, reason) {
  const before = JSON.stringify([s.topology, s.account]);
  equal(prepareRigidConstructionPlan(s, input, id), { kind: 'rejected', stage, reason });
  equal(JSON.stringify([s.topology, s.account]), before);
}
function fault(s, input, id) {
  let message = '';
  try {
    prepareRigidConstructionPlan(s, input, id);
  } catch (e) {
    message = e.message;
  }
  equal(message, 'Incoherent trusted construction planning sources');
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
  test('P01', 'empty block plan', () => {
    const s = fixture();
    const input = create();
    const r = plan(s, input, 1, 5, [[1]], [], 5);
    equal(r.topology.graphRevision, 1);
    equal(r.resources.nextAccount.revision, 2);
    input.payload.worldFromPart.positionMeters.x = 9;
    equal(r.command.payload.worldFromPart.positionMeters.x, 0);
    equal(s.topology.graph.topology.partIds, []);
  });
  test('P02', 'default beam canonical configuration and price', () => {
    const r = plan(fixture(), create('beam'), 3, 6, [[3]], [], 6);
    equal(r.command.payload.configuration, { lengthMeters: 2 });
  });
  test('P03', 'rigid merge and exact spend', () => {
    const s = fixture({ parts: pair(), spent: 4 });
    const r = plan(s, connect(), 7, 2, [[1, 2]], [{ id: 7, a: 1, b: 2, kind: 'rigid' }], 6);
    equal(r.topology.graphRevision, s.topology.graphRevision + 1);
    check(r.topology.groups[0].id > s.topology.groupHighWater, 'merge group reused');
    equal(
      s.topology.groups.map((g) => g.memberIds),
      [[1], [2]],
    );
  });
  test('P04', 'disconnect split without refund', () => {
    const s = fixture({ parts: pair(), linked: true, spent: 9 });
    const r = plan(s, disconnect(), null, 0, [[1], [2]], [], 9);
    equal(r.resources.nextAccount.revision, 1);
    check(
      r.topology.groups.every((g) => g.id > s.topology.groupHighWater),
      'split group reused',
    );
  });
  test('P05', 'isolated remove no refund', () => {
    const s = fixture({ parts: pair(), spent: 9 });
    const r = plan(s, remove(), null, 0, [[2]], [], 9);
    check(r.topology.groups[0] === s.topology.groups[1], 'unrelated group replaced');
  });
  test('P06', 'reconfigure charges only positive difference', () => {
    const s = fixture({ parts: pair(), spent: 4 });
    const r = plan(s, reconfigure(), null, 3, [[1], [2]], [], 7);
    equal(r.topology.graphRevision, s.topology.graphRevision);
    check(
      r.topology.groups.every((g, i) => g === s.topology.groups[i]),
      'graph identity changed',
    );
    plan(s, reconfigure(1), null, 0, [[1], [2]], [], 4);
  });
  test('P07', 'occupied changed mount denies', () =>
    reject(
      fixture({ parts: pair(), linked: true }),
      reconfigure(),
      null,
      'precheck',
      'notPermitted',
    ),
  );
  test('P08', 'attached removal denies', () =>
    reject(fixture({ parts: pair(), linked: true }), remove(), null, 'precheck', 'notPermitted'),
  );
  test('P09', 'insufficient budget exposes no topology', () =>
    reject(fixture({ limit: 4 }), create(), 1, 'resources', 'insufficientBudget'),
  );
  test('P10', 'graph capacity exposes no debit', () =>
    reject(
      { ...fixture(), bounds: { ...bounds, maxParts: 0 } },
      create(),
      1,
      'topology',
      'capacity',
    ),
  );
  test('P11', 'reserved ID required only on creation', () => {
    for (const id of [null, 0, -1, 1.5, Infinity, '1'])
      reject(fixture(), create(), id, 'allocation', 'invalid');
    reject(fixture({ parts: pair() }), remove(), 7, 'allocation', 'invalid');
  });
  test('P12', 'existing part ID denies', () =>
    reject(fixture({ parts: pair() }), create(), 1, 'topology', 'invalid'),
  );
  test('P13', 'foreign endpoint denies before preparation', () =>
    reject(
      fixture({
        parts: [
          { id: 1, key: 'beam' },
          { id: 2, key: 'block', owner: 2 },
        ],
      }),
      connect(),
      7,
      'precheck',
      'notPermitted',
    ),
  );
  test('P14', 'stale expected revision denies', () => {
    const input = reconfigure();
    input.payload.expectedConfigRevision = 2;
    reject(fixture({ parts: pair() }), input, null, 'precheck', 'notPermitted');
  });
  test('P15', 'unlimited account is unchanged in value', () => {
    const r = plan(fixture({ unlimited: true }), create(), 1, 5, [[1]], [], undefined);
    equal(r.resources.nextAccount, {
      participantId: 1,
      revision: 1,
      policy: { kind: 'unlimitedConstruction' },
    });
  });
  test('P16', 'wrong account owner faults', () => {
    const s = fixture();
    fault({ ...s, account: Object.freeze({ ...s.account, participantId: 2 }) }, create(), 1);
  });
  test('P17', 'wrong current pricing entry faults', () => {
    const s = fixture({ parts: pair() });
    fault({ ...s, readEntryForPart: () => ref('entry', 'block') }, reconfigure(), null);
  });
  test('P18', 'exact budget equality is allowed', () =>
    plan(fixture({ limit: 5 }), create(), 1, 5, [[1]], [], 5),
  );
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures };
}
