// Nominal geometry only: independent analytic cuboid/frame fixtures.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry.ts';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost.ts';
import { createRigidConstructionDraft } from '../../src/construction/operations/createRigidConstructionDraft.ts';
import { prepareRigidGroupGeometry } from '../../src/construction/assemblies/prepareRigidGroupGeometry.ts';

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

  return {
    draft: createRigidConstructionDraft({ roster, catalog, mode, schedule, accounts }),
    catalog,
  };
}

const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w });
const h = Math.SQRT1_2;
const rz = q(0, 0, h, h);
const rx = q(h, 0, 0, h);
const at = (p, rotation = q()) => ({ positionMeters: p, rotation });
function near(a, b, epsilon = 1e-8) {
  check(Number.isFinite(a) && Math.abs(a - b) <= epsilon, 'expected ' + b + ' got ' + a);
}
function nearArray(a, b) {
  equal(a.length, b.length);
  a.forEach((n, i) => near(n, b[i]));
}
function nearV(a, b) {
  nearArray([a.x, a.y, a.z], [b.x, b.y, b.z]);
}
function nearQ(a, b) {
  const sign = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w < 0 ? -1 : 1;
  nearArray([a.x, a.y, a.z, a.w], [b.x * sign, b.y * sign, b.z * sign, b.w * sign]);
}
function apply(f, s, input) {
  const r = f.draft.prepare(s, input);
  check(r.kind === 'prepared', 'draft rejected ' + JSON.stringify(r));
  return r.state;
}
function pair(f, second = 'block') {
  return apply(f, apply(f, apply(f, f.draft.initial, create('beam')), create(second)), connect());
}
function capture(s, g, poses) {
  return {
    draftRevision: s.revision,
    graphRevision: s.topology.graphRevision,
    groupId: g.id,
    representationRevision: g.representationRevision,
    parts: g.memberIds.map((id, i) => ({
      partId: id,
      configRevision: s.parts.find((p) => p.partId === id).configRevision,
      worldFromPart: poses[i],
    })),
  };
}
function prepare(f, s, g, cap) {
  const before = JSON.stringify(s),
    r = prepareRigidGroupGeometry(f.catalog, s, g.id, cap);
  check(r.kind === 'prepared', 'geometry rejected ' + JSON.stringify(r));
  check(frozen(r) && JSON.stringify(s) === before, 'mutation or unfrozen result');
  return r.value;
}
function reject(f, s, g, cap, reason) {
  equal(prepareRigidGroupGeometry(f.catalog, s, g.id, cap), { kind: 'rejected', reason });
}
const diagonal = (x, y, z) => [x, 0, 0, 0, y, 0, 0, 0, z];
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
  test('G01', 'single block exact cuboid mass and tensor', () => {
    const f = fixture(),
      s = apply(f, f.draft.initial, create()),
      g = s.topology.groups[0],
      p = at(v(2, 3, 4), rz);
    const r = prepare(f, s, g, capture(s, g, [p]));
    equal(r.referenceMemberId, 1);
    nearV(r.worldFromBody.positionMeters, p.positionMeters);
    nearQ(r.worldFromBody.rotation, rz);
    equal(r.members[0].halfExtentsMeters, v(0.5, 0.5, 0.5));
    equal(r.members[0].densityKgPerM3, 1000);
    near(r.nominalMassKg, 1000);
    nearV(r.nominalBodyComMeters, v());
    nearArray(r.nominalBodyComTensorKgM2, diagonal(1000 / 6, 1000 / 6, 1000 / 6));
    equal(r.members[0].bodyFromPart, at(v()));
  });
  test('G02', 'beam default dimensions and anisotropic nominal inertia', () => {
    const f = fixture(),
      s = apply(f, f.draft.initial, create('beam')),
      g = s.topology.groups[0];
    const r = prepare(f, s, g, capture(s, g, [at(v())]));
    equal(r.members[0].halfExtentsMeters, v(1, 0.25, 0.25));
    near(r.nominalMassKg, 500);
    nearArray(r.nominalBodyComTensorKgM2, diagonal(500 / 24, (500 * 4.25) / 12, (500 * 4.25) / 12));
  });
  test('G03', 'unequal mass offset and rotated reference frame', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0];
    const r = prepare(f, s, g, capture(s, g, [at(v(3, 4, 0), rz), at(v(3, 6, 0), q())]));
    equal(
      r.members.map((m) => m.partId),
      [1, 2],
    );
    nearV(r.members[1].bodyFromPart.positionMeters, v(2, 0, 0));
    nearQ(r.members[1].bodyFromPart.rotation, q(0, 0, -h, h));
    near(r.nominalMassKg, 1500);
    nearV(r.nominalBodyComMeters, v(4 / 3, 0, 0));
    nearArray(
      r.nominalBodyComTensorKgM2,
      diagonal(
        500 / 24 + 1000 / 6,
        (500 * 4.25) / 12 + 1000 / 6 + 4000 / 3,
        (500 * 4.25) / 12 + 1000 / 6 + 4000 / 3,
      ),
    );
  });
  test('G04', 'anisotropic member rotated ninety degrees', () => {
    const f = fixture(),
      s = pair(f, 'beam'),
      g = s.topology.groups[0];
    const r = prepare(f, s, g, capture(s, g, [at(v()), at(v(0, 2, 0), rz)]));
    nearV(r.nominalBodyComMeters, v(0, 1, 0));
    nearArray(
      r.nominalBodyComTensorKgM2,
      diagonal(197.91666666666666 + 1000, 197.91666666666666, 354.1666666666667 + 1000),
    );
  });
  test('G05', 'off diagonal parallel axis signs', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0];
    const r = prepare(f, s, g, capture(s, g, [at(v()), at(v(2, 3, 0))]));
    const k = 1000 / 3,
      a = 500 / 24 + 1000 / 6,
      b = (500 * 4.25) / 12 + 1000 / 6;
    nearArray(r.nominalBodyComTensorKgM2, [
      a + 9 * k,
      -6 * k,
      0,
      -6 * k,
      b + 4 * k,
      0,
      0,
      0,
      b + 13 * k,
    ]);
  });
  test('G06', 'quaternion multiplication noncommuting frames', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0];
    const r = prepare(f, s, g, capture(s, g, [at(v(), rx), at(v(0, 0, 2), rz)]));
    nearV(r.members[1].bodyFromPart.positionMeters, v(0, 2, 0));
    nearQ(r.members[1].bodyFromPart.rotation, q(-0.5, 0.5, 0.5, 0.5));
  });
  test('G07', 'quaternion sign equivalence', () => {
    const f = fixture(),
      s = pair(f, 'beam'),
      g = s.topology.groups[0];
    const a = prepare(f, s, g, capture(s, g, [at(v(), rz), at(v(2, 0, 0), rx)]));
    const b = prepare(
      f,
      s,
      g,
      capture(s, g, [at(v(), q(0, 0, -h, -h)), at(v(2, 0, 0), q(-h, 0, 0, -h))]),
    );
    nearV(a.nominalBodyComMeters, b.nominalBodyComMeters);
    nearArray(a.nominalBodyComTensorKgM2, b.nominalBodyComTensorKgM2);
    nearQ(a.members[1].bodyFromPart.rotation, b.members[1].bodyFromPart.rotation);
  });
  test('G08', 'capture input order does not change canonical geometry', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0],
      cap = capture(s, g, [at(v()), at(v(2, 0, 0))]);
    const a = prepare(f, s, g, cap);
    cap.parts.reverse();
    equal(prepare(f, s, g, cap), a);
  });
  test('G09', 'capture data copied and frozen', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0],
      cap = capture(s, g, [at(v()), at(v(2, 0, 0))]);
    const r = prepare(f, s, g, cap),
      old = JSON.stringify(r);
    cap.parts[1].worldFromPart.positionMeters.x = 9;
    cap.parts[0].worldFromPart.rotation.w = 0;
    equal(JSON.stringify(r), old);
  });
  test('G10', 'split uses surviving member reference without pose jump', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0],
      p = [at(v(1, 2, 3), rz), at(v(1, 4, 3), rx)];
    const original = prepare(f, s, g, capture(s, g, p));
    const next = apply(f, s, disconnect()),
      groups = next.topology.groups;
    check(
      groups.every((x) => x.id !== g.id),
      'old group survived split',
    );
    const a = prepare(f, next, groups[0], capture(next, groups[0], [p[0]])),
      b = prepare(f, next, groups[1], capture(next, groups[1], [p[1]]));
    nearV(a.worldFromBody.positionMeters, p[0].positionMeters);
    nearV(b.worldFromBody.positionMeters, p[1].positionMeters);
    nearQ(b.worldFromBody.rotation, rx);
    near(a.nominalMassKg + b.nominalMassKg, original.nominalMassKg);
  });
  test('G11', 'resize derives fresh mass and shape despite same graph revision', () => {
    const f = fixture(),
      s = apply(f, f.draft.initial, create('beam')),
      g = s.topology.groups[0],
      cap = capture(s, g, [at(v())]);
    const next = apply(f, s, edit(1, 3)),
      ng = next.topology.groups[0];
    equal(next.topology.graphRevision, s.topology.graphRevision);
    reject(f, next, ng, cap, 'staleCapture');
    const r = prepare(f, next, ng, capture(next, ng, [at(v())]));
    equal(r.members[0].halfExtentsMeters, v(1.5, 0.25, 0.25));
    near(r.nominalMassKg, 750);
    nearArray(r.nominalBodyComTensorKgM2, diagonal(750 / 24, (750 * 9.25) / 12, (750 * 9.25) / 12));
  });
  test('G12', 'stale group and revisions rejected', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0],
      cap = capture(s, g, [at(v()), at(v(2, 0, 0))]);
    for (const key of ['draftRevision', 'graphRevision', 'groupId', 'representationRevision'])
      reject(f, s, g, { ...cap, [key]: cap[key] + 1 }, 'staleCapture');
    equal(prepareRigidGroupGeometry(f.catalog, s, 999, cap), {
      kind: 'rejected',
      reason: 'missingGroup',
    });
    cap.parts[1].configRevision++;
    reject(f, s, g, cap, 'staleCapture');
  });
  test('G13', 'missing duplicate and unrelated part capture rejected', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0],
      cap = capture(s, g, [at(v()), at(v(2, 0, 0))]);
    reject(f, s, g, { ...cap, parts: cap.parts.slice(0, 1) }, 'invalidCapture');
    reject(f, s, g, { ...cap, parts: [cap.parts[0], cap.parts[0]] }, 'invalidCapture');
    reject(
      f,
      s,
      g,
      { ...cap, parts: [cap.parts[0], { ...cap.parts[1], partId: 99 }] },
      'invalidCapture',
    );
    reject(f, s, g, { ...cap, parts: [...cap.parts, cap.parts[0]] }, 'invalidCapture');
  });
  test('G14', 'malformed pose never yields partial geometry', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0];
    for (const bad of [
      at(v(Infinity, 0, 0)),
      at(v(11, 0, 0)),
      at(v(), q(0, 0, 0, 0)),
      { ...at(v()), extra: true },
    ])
      reject(f, s, g, capture(s, g, [at(v()), bad]), 'invalidCapture');
  });
  test('G15', 'extra fields and accessors rejected without getter call', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0],
      cap = capture(s, g, [at(v()), at(v(2, 0, 0))]);
    reject(f, s, g, { ...cap, extra: 1 }, 'invalidCapture');
    let reads = 0;
    Object.defineProperty(cap.parts[1], 'worldFromPart', {
      enumerable: true,
      get() {
        reads++;
        throw Error('getter');
      },
    });
    reject(f, s, g, cap, 'invalidCapture');
    equal(reads, 0);
  });
  test('G16', 'rotated anisotropic tensor cross term', () => {
    const f = fixture(),
      s = pair(f, 'beam'),
      g = s.topology.groups[0];
    const angle = Math.PI / 8,
      r = prepare(
        f,
        s,
        g,
        capture(s, g, [at(v()), at(v(0, 0, 2), q(0, 0, Math.sin(angle), Math.cos(angle)))]),
      );
    const ix = 500 / 24,
      iy = (500 * 4.25) / 12,
      avg = (ix + iy) / 2,
      cross = (ix - iy) / 2;
    nearArray(r.nominalBodyComTensorKgM2, [
      ix + avg + 1000,
      cross,
      0,
      cross,
      iy + avg + 1000,
      0,
      0,
      0,
      2 * iy,
    ]);
  });
  test('G17', 'global translation does not affect local tensor', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0];
    const a = prepare(f, s, g, capture(s, g, [at(v()), at(v(2, 3, 1), rz)]));
    const b = prepare(f, s, g, capture(s, g, [at(v(-4, 1, 5)), at(v(-2, 4, 6), rz)]));
    nearV(a.nominalBodyComMeters, b.nominalBodyComMeters);
    nearArray(a.nominalBodyComTensorKgM2, b.nominalBodyComTensorKgM2);
  });
  test('G18', 'bounded capture has no clearance or native claims', () => {
    const f = fixture(),
      s = pair(f),
      g = s.topology.groups[0];
    const r = prepare(f, s, g, capture(s, g, [at(v()), at(v())]));
    near(r.nominalMassKg, 1500);
    equal(
      Object.keys(r).sort(),
      [
        'draftRevision',
        'graphRevision',
        'groupId',
        'members',
        'nominalBodyComMeters',
        'nominalBodyComTensorKgM2',
        'nominalMassKg',
        'referenceMemberId',
        'representationRevision',
        'worldFromBody',
      ].sort(),
    );
  });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures };
}
