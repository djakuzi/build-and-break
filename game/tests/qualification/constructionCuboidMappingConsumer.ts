// Test-only composition of existing Game nominal geometry and public PH02 fixed queries.
// No live mapping, permission, native mass or placement decision.
import { createPhysicsGeometryWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryColliderDescriptor,
  iGeometryColliderRef,
  iGeometryBodyRef,
  iGeometryPose,
  iGeometryVector,
  iPhysicsGeometryWorld,
} from '@engine';
import { createCatalog } from '../../src/definitions/catalog/createCatalog';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost';
import { createRigidConstructionDraft } from '../../src/construction/operations/createRigidConstructionDraft';
import type { iRigidConstructionDraftState } from '../../src/construction/operations/createRigidConstructionDraft';
import { prepareRigidGroupGeometry } from '../../src/construction/assemblies/prepareRigidGroupGeometry';
import type { iRigidGroupGeometry } from '../../src/construction/assemblies/prepareRigidGroupGeometry';
import type { iRigidGroup } from '../../src/construction/assemblies/rigidGroupRegistry';
import type { iConstructionPose } from '../../src/commands/intents/constructionCommand.types';
import { screenCuboidPair } from '../../src/construction/geometry/screenCuboidPair';

const ref = (role: string, key: string, revision = 1) => ({
  id: 'qualification:' + role + '/' + key,
  revision,
});
const materialRef = ref('material', 'test-solid');
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w });
const I = q();
const R = q(0, 0, Math.SQRT1_2, Math.SQRT1_2);
const U = v(0.5, 0.5, 0.5);
const policy = { membership: 2, filter: 1, includeSensors: false };
const at = (positionMeters = v(), rotation = I) => ({ positionMeters, rotation });
const technical = (p: iConstructionPose): iGeometryPose => ({
  position: p.positionMeters,
  rotation: p.rotation,
});
const command = (kind: string, payload: unknown) => ({
  kind,
  participantId: 1,
  ruleRevision: 1,
  payload,
});
const create = (key: string) =>
  command('create', { entryRef: ref('entry', key), configuration: {}, worldFromPart: at() });
function check(value: boolean, label: string): asserts value {
  if (!value) throw Error(label);
}
function equal(a: unknown, b: unknown): void {
  check(
    JSON.stringify(a) === JSON.stringify(b),
    'expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a),
  );
}
function ok<T>(
  result: { readonly kind: 'ok'; readonly value: T } | { readonly kind: 'rejected' },
): T {
  if (result.kind !== 'ok') throw Error('fixture rejected ' + JSON.stringify(result));
  return result.value;
}
function rejects(run: () => unknown): void {
  let rejected = false;
  try {
    run();
  } catch {
    rejected = true;
  }
  check(rejected, 'expected rejection');
}
function fixture() {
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
      sharedEdit: false,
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
        policy: { kind: 'finiteConstructionBudget', limitUnits: 100, spentUnits: 0 },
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

type tFixture = ReturnType<typeof fixture>;
function apply(
  f: tFixture,
  state: iRigidConstructionDraftState,
  intent: unknown,
): iRigidConstructionDraftState {
  const r = f.draft.prepare(state, intent);
  if (r.kind !== 'prepared') throw Error('draft rejected ' + JSON.stringify(r));
  return r.state;
}
function scene() {
  const f = fixture();
  let state = apply(f, f.draft.initial, create('beam'));
  state = apply(f, state, create('block'));
  state = apply(
    f,
    state,
    command('connect', {
      entryRef: ref('entry', 'rigid'),
      a: { partId: 1, mountKey: 'plusX', expectedConfigRevision: 1 },
      b: { partId: 2, mountKey: 'minusX', expectedConfigRevision: 1 },
    }),
  );
  state = apply(f, state, create('block'));
  // Literal synthetic capture; not obtained from a live authoritative pose store.
  const poses = new Map<number, iConstructionPose>([
    [1, at(v(3, 4), R)],
    [2, at(v(3, 6))],
    [3, at(v(5, 4))],
  ]);
  return { f, state, poses };
}
type tScene = ReturnType<typeof scene>;
function capture(s: tScene, group: iRigidGroup) {
  return {
    draftRevision: s.state.revision,
    graphRevision: s.state.topology.graphRevision,
    groupId: group.id,
    representationRevision: group.representationRevision,
    parts: group.memberIds.map((partId) => {
      const part = s.state.parts.find((p) => p.partId === partId),
        worldFromPart = s.poses.get(partId);
      check(part !== undefined && worldFromPart !== undefined, 'fixture capture absent');
      return { partId, configRevision: part.configRevision, worldFromPart };
    }),
  };
}
function prepare(s: tScene, group: iRigidGroup): iRigidGroupGeometry {
  const result = prepareRigidGroupGeometry(s.f.catalog, s.state, group.id, capture(s, group));
  if (result.kind !== 'prepared') throw Error('geometry rejected ' + JSON.stringify(result));
  return result.value;
}
function groupOf(s: tScene, partId: number) {
  const g = s.state.topology.groups.find((x) => x.memberIds.includes(partId));
  check(g !== undefined, 'missing group');
  return g;
}
function descriptor(m: iRigidGroupGeometry['members'][number]): iGeometryColliderDescriptor {
  return {
    shape: { kind: 'cuboid', halfExtentsMeters: m.halfExtentsMeters },
    localPose: technical(m.bodyFromPart),
    // Fixed technical fixture only. Authored density/mass is not admitted for dynamics.
    densityKgPerM3: 0,
    membership: 1,
    filter: 2,
    sensor: false,
  };
}
interface iMapped {
  readonly partId: number;
  readonly body: iGeometryBodyRef;
  readonly descriptor: iGeometryColliderDescriptor;
}
interface iProjection {
  readonly world: iPhysicsGeometryWorld;
  readonly byRef: Map<iGeometryColliderRef, iMapped>;
  readonly byPart: Map<number, iGeometryColliderRef>;
}
function translate(projection: iProjection, refs: readonly iGeometryColliderRef[]): number[] {
  return refs.map((r) => {
    const record = projection.byRef.get(r);
    check(
      record !== undefined && projection.byPart.get(record.partId) === r,
      'unmapped or inconsistent technical reference',
    );
    return record.partId;
  });
}
function query(p: iProjection, position: iGeometryVector, half = U, rotation = I, filter = policy) {
  return p.world.overlapCuboid({ position, rotation }, half, filter);
}
function mapped(p: iProjection, position: iGeometryVector, half = U) {
  return translate(p, query(p, position, half));
}
function token(p: iProjection, partId: number) {
  const r = p.byPart.get(partId);
  check(r !== undefined, 'part not mapped');
  return r;
}
export async function runConstructionCuboidMapping() {
  await preparePhysicsRuntime();
  const owned = new Set<iPhysicsGeometryWorld>();
  const cases: { id: string; name: string; pass: boolean }[] = [];
  const failures: { id: string; message: string }[] = [];
  const observations: boolean[] = [];
  function project(s: tScene): iProjection {
    const world = createPhysicsGeometryWorld('ph02-geometry-v1');
    owned.add(world);
    const p: iProjection = { world, byRef: new Map(), byPart: new Map() };
    for (const group of s.state.topology.groups) {
      const g = prepare(s, group);
      const descriptors = g.members.map(descriptor);
      const body = world.createBody('fixed', technical(g.worldFromBody), descriptors);
      equal(body.colliders.length, g.members.length);
      g.members.forEach((m, i) => {
        const r = body.colliders[i],
          d = descriptors[i];
        check(
          r !== undefined && d !== undefined && !p.byRef.has(r) && !p.byPart.has(m.partId),
          'projection association',
        );
        p.byRef.set(r, { partId: m.partId, body: body.body, descriptor: d });
        p.byPart.set(m.partId, r);
      });
    }
    equal(p.world.counts(), {
      bodies: s.state.topology.groups.length,
      colliders: s.state.parts.length,
    });
    return p;
  }
  function test(id: string, name: string, run: () => void) {
    let message: string | undefined;
    try {
      run();
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    } finally {
      for (const w of owned) {
        try {
          w.dispose();
          check(w.status() === 'disposed', 'disposal status');
          owned.delete(w);
        } catch {
          message = 'cleanup failed';
        }
      }
    }
    cases.push({ id, name, pass: message === undefined });
    if (message !== undefined) failures.push({ id, message });
  }
  test('M01', 'nominal member dimensions and composed native world positions', () => {
    const s = scene(),
      p = project(s);
    equal(
      [...p.byPart.keys()].sort((a, b) => a - b),
      [1, 2, 3],
    );
    const g = prepare(s, groupOf(s, 1));
    equal(
      g.members.map((m) => [m.partId, m.halfExtentsMeters]),
      [
        [1, v(1, 0.25, 0.25)],
        [2, U],
      ],
    );
    for (const [id, expected] of s.poses) {
      const actual = p.world.readColliderPose(token(p, id));
      const a = actual.position,
        b = expected.positionMeters;
      check(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.0004, 'composed position');
      const r = actual.rotation,
        t = expected.rotation;
      check(
        Math.abs(Math.abs(r.x * t.x + r.y * t.y + r.z * t.z + r.w * t.w) - 1) < 0.00001,
        'composed rotation',
      );
    }
    equal(p.world.counts(), { bodies: 2, colliders: 3 });
  });
  test('M02', 'literal individual hit and empty query', () => {
    const p = project(scene());
    equal(mapped(p, v(3, 4)), [1]);
    equal(mapped(p, v(3, 6)), [2]);
    equal(mapped(p, v(0)), []);
  });
  test('M03', 'two colliders on one rigid body retained', () => {
    const p = project(scene());
    equal(mapped(p, v(3, 5), v(0.5, 2, 0.5)), [1, 2]);
    check(p.byRef.get(token(p, 1))?.body === p.byRef.get(token(p, 2))?.body, 'not same body');
  });
  test('M04', 'replacement-only exclusion witness retains sibling', () => {
    const p = project(scene());
    const raw = mapped(p, v(3, 5), v(0.5, 2, 0.5));
    equal(
      raw.filter((id) => id !== 1),
      [2],
    );
    // Test-local exclusion comparison, never a production authorization rule.
    equal(mapped(p, v(3, 5), v(0.5, 2, 0.5)), [1, 2]);
  });
  test('M05', 'unrelated rigid group remains visible', () => {
    const p = project(scene());
    equal(mapped(p, v(5, 4)), [3]);
    equal(
      mapped(p, v(4, 5), v(2, 2, 0.5)).sort((a, b) => a - b),
      [1, 2, 3],
    );
    check(
      p.byRef.get(token(p, 1))?.body !== p.byRef.get(token(p, 3))?.body,
      'unexpected body sharing',
    );
  });
  test('M06', 'technical replacement does not reuse historical ref', () => {
    const p = project(scene()),
      old = token(p, 2),
      record = p.byRef.get(old);
    check(record !== undefined, 'missing record');
    const oldHits = query(p, v(3, 6));
    p.world.removeCollider(old);
    p.byPart.delete(2);
    p.byRef.delete(old);
    equal(mapped(p, v(3, 6)), []);
    const fresh = p.world.attachCollider(record.body, record.descriptor);
    check(fresh !== old, 'reused reference');
    p.byRef.set(fresh, record);
    p.byPart.set(2, fresh);
    equal(mapped(p, v(3, 6)), [2]);
    rejects(() => translate(p, oldHits));
    equal(p.world.counts(), { bodies: 2, colliders: 3 });
  });
  test('M07', 'stale and incomplete capture rejected before projection', () => {
    const s = scene(),
      g = groupOf(s, 1),
      cap = capture(s, g);
    for (const modified of [
      { ...cap, draftRevision: cap.draftRevision - 1 },
      { ...cap, representationRevision: cap.representationRevision - 1 },
    ])
      equal(prepareRigidGroupGeometry(s.f.catalog, s.state, g.id, modified), {
        kind: 'rejected',
        reason: 'staleCapture',
      });
    equal(
      prepareRigidGroupGeometry(s.f.catalog, s.state, g.id, {
        ...cap,
        parts: cap.parts.slice(0, 1),
      }),
      { kind: 'rejected', reason: 'invalidCapture' },
    );
    equal(owned.size, 0);
  });
  test('M08', 'independent worlds with identical semantic IDs', () => {
    const s = scene(),
      a = project(s),
      b = project(s);
    equal(mapped(a, v(3, 4)), [1]);
    equal(mapped(b, v(3, 4)), [1]);
    check(token(a, 1) !== token(b, 1), 'cross-world token alias');
    rejects(() => translate(a, query(b, v(3, 4))));
    a.world.dispose();
    equal(mapped(b, v(3, 4)), [1]);
  });
  test('M09', 'unmapped actual hit is not empty or clearance', () => {
    const p = project(scene());
    const d: iGeometryColliderDescriptor = {
      shape: { kind: 'cuboid', halfExtentsMeters: U },
      localPose: technical(at()),
      densityKgPerM3: 0,
      membership: 1,
      filter: 2,
      sensor: false,
    };
    p.world.createBody('fixed', technical(at(v(-4))), [d]);
    const raw = query(p, v(-4));
    equal(raw.length, 1);
    rejects(() => translate(p, raw));
  });
  test('M10', 'mask exclusion is not geometric absence', () => {
    const p = project(scene());
    equal(mapped(p, v(3, 4)), [1]);
    equal(query(p, v(3, 4), U, I, { membership: 4, filter: 1, includeSensors: false }).length, 0);
    const screen = screenCuboidPair(
      { worldFromPart: at(v(3, 4), R), halfExtentsMeters: v(1, 0.25, 0.25) },
      { worldFromPart: at(v(3, 4)), halfExtentsMeters: U },
    );
    check(
      screen.kind === 'screened' && screen.classification !== 'separated',
      'analytic overlap witness',
    );
  });
  test('M11', 'touch observation with millimetre brackets', () => {
    const p = project(scene());
    equal(mapped(p, v(3.751, 4)), []);
    equal(mapped(p, v(3.749, 4)), [1]);
    const touch = mapped(p, v(3.75, 4));
    check(touch.length <= 1 && touch.every((id) => id === 1), 'contact identity');
    observations.push(touch.includes(1));
    const screen = screenCuboidPair(
      { worldFromPart: at(v(3, 4), R), halfExtentsMeters: v(1, 0.25, 0.25) },
      { worldFromPart: at(v(3.75, 4)), halfExtentsMeters: U },
    );
    check(
      screen.kind === 'screened' && screen.classification === 'uncertain',
      'exact touch not clearance',
    );
  });
  test('M12', 'resized beam fresh capture and detached projection', () => {
    const connected = scene();
    const resize = command('reconfigure', {
      partId: 1,
      expectedConfigRevision: 1,
      configuration: { lengthMeters: 3 },
    });
    const connectedBefore = JSON.stringify(connected.state);
    equal(connected.f.draft.prepare(connected.state, resize), {
      kind: 'rejected',
      stage: 'precheck',
      reason: 'notPermitted',
    });
    equal(JSON.stringify(connected.state), connectedBefore);
    const detached = apply(
      connected.f,
      connected.state,
      command('disconnect', { connectionId: 1, expectedConnectionRevision: 1 }),
    );
    const old = { ...connected, state: detached },
      group = groupOf(old, 1),
      cap = capture(old, group);
    equal(group.memberIds, [1]);
    const before = project(old);
    equal(mapped(before, v(3, 2.7), v(0.1, 0.1, 0.1)), []);
    const state = apply(old.f, old.state, resize);
    equal(state.topology.graphRevision, old.state.topology.graphRevision);
    equal(state.parts.find((part) => part.partId === 1)?.configRevision, 2);
    const next = { ...old, state };
    const newGroup = groupOf(next, 1);
    equal(prepareRigidGroupGeometry(next.f.catalog, next.state, newGroup.id, cap), {
      kind: 'rejected',
      reason: 'staleCapture',
    });
    const after = project(next);
    equal(mapped(after, v(3, 2.7), v(0.1, 0.1, 0.1)), [1]);
    equal(mapped(before, v(3, 2.7), v(0.1, 0.1, 0.1)), []);
    check(token(before, 1) !== token(after, 1), 'reused world token');
  });
  return {
    status: failures.length === 0 && owned.size === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
    observations,
    ownedRemaining: owned.size,
  };
}
