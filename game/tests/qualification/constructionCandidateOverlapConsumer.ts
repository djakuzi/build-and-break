// Test-only candidate-vs-world and candidate-vs-candidate geometry observations.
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
import { resolvePartDefinition } from '../../src/definitions/parts/resolvePartDefinition';
import { validateConstructionPose } from '../../src/commands/validateConstructionPose';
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
export async function runConstructionCandidateOverlap() {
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
  // Qualification-only closed fixture. Resolve definitions and poses before any
  // native candidate query. The batch is not admitted or published by Game.
  type tCandidate = {
    readonly label: number;
    readonly worldFromPart: iConstructionPose;
    readonly halfExtentsMeters: iGeometryVector;
  };
  function candidate(
    s: tScene,
    label: number,
    key: 'block' | 'beam',
    input: unknown,
    configuration: unknown = {},
  ): tCandidate {
    const definition = ok(s.f.catalog.readPart(ref('part', key, key === 'beam' ? 2 : 1)));
    const shape = ok(resolvePartDefinition(definition, s.f.catalog.readMaterial, configuration));
    const pose = validateConstructionPose(input);
    check(pose.kind === 'ok', 'invalid candidate pose');
    return Object.freeze({
      label,
      worldFromPart: pose.value,
      halfExtentsMeters: Object.freeze(
        v(shape.lengthMeters / 2, shape.widthMeters / 2, shape.heightMeters / 2),
      ),
    });
  }
  function inspect(
    p: iProjection,
    candidates: readonly tCandidate[],
    replaced: readonly number[] = [],
  ) {
    // All tokens are fixture-local. Validate complete fixture association before
    // filtering; this is not a proof of arbitrary live-world completeness.
    check(p.world.status() === 'ready', 'world not ready');
    const before = p.world.counts();
    check(
      before.colliders === p.byRef.size && p.byPart.size === p.byRef.size,
      'incomplete fixture association',
    );
    const labels = new Set<number>();
    for (const c of candidates) {
      check(!labels.has(c.label), 'duplicate candidate label');
      labels.add(c.label);
    }
    const excluded = new Set<iGeometryColliderRef>();
    for (const partId of replaced) {
      const r = token(p, partId);
      check(!excluded.has(r), 'duplicate replacement');
      excluded.add(r);
    }
    const worldHits = candidates.map((c) => {
      const hits = query(
        p,
        c.worldFromPart.positionMeters,
        c.halfExtentsMeters,
        c.worldFromPart.rotation,
      );
      translate(p, hits);
      return {
        label: c.label,
        partIds: translate(
          p,
          hits.filter((r) => !excluded.has(r)),
        ),
      };
    });
    // Independent disposable fixed query world for pairwise comparisons.
    // Never insert ghost candidates into the obstacle world.
    const pairWorld = createPhysicsGeometryWorld('ph02-geometry-v1');
    owned.add(pairWorld);
    const pairs: { a: number; b: number; hit: boolean; analytical: string }[] = [];
    for (let i = 0; i < candidates.length; i++) {
      const a = candidates[i];
      check(a !== undefined, 'candidate missing');
      const body = pairWorld.createBody('fixed', technical(a.worldFromPart), [
        {
          shape: { kind: 'cuboid', halfExtentsMeters: a.halfExtentsMeters },
          localPose: technical(at()),
          densityKgPerM3: 0,
          membership: 1,
          filter: 2,
          sensor: false,
        },
      ]);
      const r = body.colliders[0];
      check(r !== undefined, 'candidate reference missing');
      for (let j = i + 1; j < candidates.length; j++) {
        const b = candidates[j];
        check(b !== undefined, 'candidate missing');
        const result = pairWorld.overlapCuboid(
          technical(b.worldFromPart),
          b.halfExtentsMeters,
          policy,
        );
        check(result.every((hit) => hit === r) && result.length <= 1, 'foreign candidate hit');
        const screen = screenCuboidPair(
          { worldFromPart: a.worldFromPart, halfExtentsMeters: a.halfExtentsMeters },
          { worldFromPart: b.worldFromPart, halfExtentsMeters: b.halfExtentsMeters },
        );
        check(screen.kind === 'screened', 'invalid analytical fixture');
        pairs.push({
          a: a.label,
          b: b.label,
          hit: result.length === 1,
          analytical: screen.classification,
        });
      }
      pairWorld.removeBody(body.body);
      equal(pairWorld.counts(), { bodies: 0, colliders: 0 });
    }
    pairWorld.dispose();
    owned.delete(pairWorld);
    equal(p.world.counts(), before);
    return { worldHits, pairs };
  }
  test('B01', 'empty proposal has no geometry observations', () => {
    equal(inspect(project(scene()), []), { worldHits: [], pairs: [] });
  });
  test('B02', 'single distant candidate', () => {
    const s = scene();
    equal(inspect(project(s), [candidate(s, 1, 'block', at(v(-3)))]), {
      worldHits: [{ label: 1, partIds: [] }],
      pairs: [],
    });
  });
  test('B03', 'candidate intersects existing beam', () => {
    const s = scene();
    equal(inspect(project(s), [candidate(s, 1, 'block', at(v(3, 4)))]).worldHits, [
      { label: 1, partIds: [1] },
    ]);
  });
  test('B04', 'all candidates checked despite earlier hit', () => {
    const s = scene();
    const result = inspect(project(s), [
      candidate(s, 4, 'block', at(v(3, 4))),
      candidate(s, 8, 'block', at(v(5, 4))),
    ]);
    equal(result.worldHits, [
      { label: 4, partIds: [1] },
      { label: 8, partIds: [3] },
    ]);
    equal(result.pairs, [{ a: 4, b: 8, hit: false, analytical: 'separated' }]);
  });
  test('B05', 'candidate-only overlap even with no world hits', () => {
    const s = scene();
    const result = inspect(project(s), [
      candidate(s, 1, 'block', at(v(-3))),
      candidate(s, 2, 'block', at(v(-2.2))),
    ]);
    equal(result.worldHits, [
      { label: 1, partIds: [] },
      { label: 2, partIds: [] },
    ]);
    equal(result.pairs, [{ a: 1, b: 2, hit: true, analytical: 'interiorOverlap' }]);
  });
  test('B06', 'every unordered pair visited once', () => {
    const s = scene();
    const result = inspect(project(s), [
      candidate(s, 7, 'block', at(v(-5))),
      candidate(s, 2, 'block', at(v(-3))),
      candidate(s, 9, 'block', at(v(-2.2))),
    ]);
    equal(result.pairs, [
      { a: 7, b: 2, hit: false, analytical: 'separated' },
      { a: 7, b: 9, hit: false, analytical: 'separated' },
      { a: 2, b: 9, hit: true, analytical: 'interiorOverlap' },
    ]);
  });
  test('B07', 'only replaced token excluded not rigid sibling', () => {
    const s = scene(),
      p = project(s);
    const c = candidate(s, 1, 'beam', at(v(3, 5), R), { lengthMeters: 3 });
    equal(inspect(p, [c]).worldHits, [{ label: 1, partIds: [1, 2] }]);
    equal(inspect(p, [c], [1]).worldHits, [{ label: 1, partIds: [2] }]);
  });
  test('B08', 'multiple exact replacements leave unrelated collider', () => {
    const s = scene(),
      p = project(s);
    const c = candidate(s, 1, 'beam', at(v(4, 4)), { lengthMeters: 3 });
    equal(inspect(p, [c], [1, 2]).worldHits, [{ label: 1, partIds: [3] }]);
    equal(mapped(p, v(3, 4)), [1]);
  });
  test('B09', 'replacement does not exempt candidate pair', () => {
    const s = scene();
    const result = inspect(
      project(s),
      [candidate(s, 1, 'block', at(v(3, 4))), candidate(s, 2, 'block', at(v(3, 4.4)))],
      [1],
    );
    equal(result.worldHits, [
      { label: 1, partIds: [] },
      { label: 2, partIds: [] },
    ]);
    equal(result.pairs, [{ a: 1, b: 2, hit: true, analytical: 'interiorOverlap' }]);
  });
  test('B10', 'invalid replacement set rejected', () => {
    const s = scene(),
      p = project(s);
    const c = candidate(s, 1, 'block', at(v(-3)));
    rejects(() => inspect(p, [c], [999]));
    rejects(() => inspect(p, [c], [1, 1]));
    equal(mapped(p, v(3, 4)), [1]);
  });
  test('B11', 'duplicate candidate labels rejected', () => {
    const s = scene(),
      p = project(s);
    rejects(() =>
      inspect(p, [candidate(s, 1, 'block', at(v(-3))), candidate(s, 1, 'block', at(v(-5)))]),
    );
    equal(p.world.counts(), { bodies: 2, colliders: 3 });
  });
  test('B12', 'invalid definition configuration and pose rejected', () => {
    const s = scene();
    rejects(() => candidate(s, 1, 'beam', at(), { lengthMeters: 4 }));
    rejects(() => candidate(s, 1, 'block', at(), { lengthMeters: 1 }));
    rejects(() => candidate(s, 1, 'block', at(v(11))));
    rejects(() => candidate(s, 1, 'block', at(v(), q(0, 0, 0, 0))));
    equal(owned.size, 0);
  });
  test('B13', 'unmapped obstacle outside probe still invalidates fixture completeness', () => {
    const s = scene(),
      p = project(s);
    p.world.createBody('fixed', technical(at(v(9, 9))), [
      {
        shape: { kind: 'cuboid', halfExtentsMeters: U },
        localPose: technical(at()),
        densityKgPerM3: 0,
        membership: 1,
        filter: 2,
        sensor: false,
      },
    ]);
    rejects(() => inspect(p, [candidate(s, 1, 'block', at(v(-3)))]));
  });
  test('B14', 'face touch is observation not permission', () => {
    const s = scene(),
      p = project(s);
    const a = candidate(s, 1, 'block', at(v(-3)));
    const b = candidate(s, 2, 'block', at(v(-2)));
    const result = inspect(p, [a, b]);
    const pair = result.pairs[0];
    check(pair !== undefined && pair.analytical === 'uncertain', 'touch classification');
    observations.push(pair.hit);
    equal(inspect(p, [a, candidate(s, 2, 'block', at(v(-1.999)))]).pairs, [
      { a: 1, b: 2, hit: false, analytical: 'separated' },
    ]);
    equal(inspect(p, [a, candidate(s, 2, 'block', at(v(-2.001)))]).pairs, [
      { a: 1, b: 2, hit: true, analytical: 'interiorOverlap' },
    ]);
  });
  test('B15', 'rotated candidate uses orientation', () => {
    const s = scene(),
      p = project(s);
    equal(inspect(p, [candidate(s, 1, 'beam', at(v(4, 4), R))]).worldHits, [
      { label: 1, partIds: [] },
    ]);
    equal(inspect(p, [candidate(s, 1, 'beam', at(v(4, 4)))]).worldHits, [
      { label: 1, partIds: [1, 3] },
    ]);
  });
  test('B16', 'query observes fixture collider move without old hit', () => {
    const s = scene(),
      p = project(s);
    const c = candidate(s, 1, 'block', at(v(5, 4)));
    equal(inspect(p, [c]).worldHits, [{ label: 1, partIds: [3] }]);
    p.world.setColliderLocalPose(token(p, 3), technical(at(v(2, 0))));
    equal(inspect(p, [c]).worldHits, [{ label: 1, partIds: [] }]);
    equal(inspect(p, [candidate(s, 1, 'block', at(v(7, 4)))]).worldHits, [
      { label: 1, partIds: [3] },
    ]);
  });
  test('B17', 'repeated checks leave draft ledger and topology unchanged', () => {
    const s = scene(),
      p = project(s);
    const before = JSON.stringify(s.state);
    const a = candidate(s, 1, 'block', at(v(-3)));
    const b = candidate(s, 2, 'block', at(v(-2.2)));
    const first = inspect(p, [a, b]);
    for (let i = 0; i < 4; i++) equal(inspect(p, [a, b]), first);
    equal(JSON.stringify(s.state), before);
    equal(p.world.counts(), { bodies: 2, colliders: 3 });
  });
  test('B18', 'disconnected world cannot produce evidence', () => {
    const s = scene(),
      p = project(s);
    p.world.dispose();
    rejects(() => inspect(p, [candidate(s, 1, 'block', at(v(-3)))]));
  });
  return {
    status: failures.length === 0 && owned.size === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
    observations,
    ownedRemaining: owned.size,
  };
}
