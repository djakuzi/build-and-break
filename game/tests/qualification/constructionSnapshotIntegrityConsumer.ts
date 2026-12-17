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
export async function runConstructionSnapshotIntegrity() {
  await preparePhysicsRuntime();
  const owned = new Set<iPhysicsGeometryWorld>();
  const cases: { id: string; name: string; pass: boolean }[] = [];
  const failures: { id: string; message: string }[] = [];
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
  // Test-local snapshot: exact references and observed poses, not live authority.
  function snapshot(s: tScene, p: iProjection) {
    check(p.world.status() === 'ready', 'world not ready');
    equal(p.world.counts(), { bodies: s.state.topology.groups.length, colliders: s.state.parts.length });
    equal(p.byPart.size, s.state.parts.length);
    equal(p.byRef.size, s.state.parts.length);
    return {
      state: s.state,
      world: p.world,
      entries: s.state.parts.map((part) => {
        const r = token(p, part.partId);
        const m = p.byRef.get(r);
        check(m !== undefined && m.partId === part.partId, 'mapping mismatch');
        return { partId: part.partId, ref: r, body: m.body, pose: p.world.readColliderPose(r), bodyPose: p.world.readBodyPose(m.body) };
      }),
    };
  }
  function verify(s: tScene, p: iProjection, old: ReturnType<typeof snapshot>) {
    check(old.state === s.state && old.world === p.world, 'snapshot provenance');
    const fresh = snapshot(s, p);
    for (let i = 0; i < old.entries.length; i++) {
      const a = old.entries[i], b = fresh.entries[i];
      check(a !== undefined && b !== undefined && a.ref === b.ref && a.body === b.body, 'reference changed');
      equal(a.pose, b.pose);
      equal(a.bodyPose, b.bodyPose);
    }
  }
  test('S01', 'unchanged fixed snapshot', () => {
    const s = scene(), p = project(s);
    verify(s, p, snapshot(s, p));
  });
  test('S02', 'pose mutation with unchanged counts', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    p.world.setColliderLocalPose(token(p, 3), technical(at(v(2))));
    rejects(() => verify(s, p, old));
    verify(s, p, snapshot(s, p));
  });
  test('S03', 'removed collider', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    p.world.removeCollider(token(p, 3));
    rejects(() => verify(s, p, old));
  });
  test('S04', 'same-count replacement with stale token', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    const r = token(p, 3), m = p.byRef.get(r);
    check(m !== undefined, 'mapping missing');
    p.world.removeCollider(r);
    p.world.attachCollider(m.body, m.descriptor);
    equal(p.world.counts(), { bodies: 2, colliders: 3 });
    rejects(() => verify(s, p, old));
  });
  test('S05', 'same-count replacement with updated mapping', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    const r = token(p, 3), m = p.byRef.get(r);
    check(m !== undefined, 'mapping missing');
    p.world.removeCollider(r);
    const next = p.world.attachCollider(m.body, m.descriptor);
    p.byRef.delete(r);
    p.byRef.set(next, m);
    p.byPart.set(3, next);
    rejects(() => verify(s, p, old));
    verify(s, p, snapshot(s, p));
  });
  test('S06', 'foreign world snapshot', () => {
    const s = scene(), p = project(s), other = project(s);
    rejects(() => verify(s, other, snapshot(s, p)));
  });
  test('S07', 'incomplete mapping', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    p.byPart.delete(3);
    rejects(() => verify(s, p, old));
  });
  test('S08', 'same-count inconsistent mapping', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    p.byPart.set(3, token(p, 1));
    rejects(() => verify(s, p, old));
  });
  test('S09', 'distinct draft provenance', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    rejects(() => verify(scene(), p, old));
  });
  test('S10', 'disposed world', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    p.world.dispose();
    rejects(() => verify(s, p, old));
  });
  test('S11', 'rejection preserves semantic draft', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    const before = JSON.stringify(s.state);
    p.world.setColliderLocalPose(token(p, 3), technical(at(v(2))));
    rejects(() => verify(s, p, old));
    equal(JSON.stringify(s.state), before);
  });
  test('S12', 'unmapped extra obstacle', () => {
    const s = scene(), p = project(s), old = snapshot(s, p);
    p.world.createBody('fixed', technical(at(v(9, 9))), []);
    rejects(() => verify(s, p, old));
  });
  return {
    status: failures.length === 0 && owned.size === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
    ownedRemaining: owned.size,
  };
}
