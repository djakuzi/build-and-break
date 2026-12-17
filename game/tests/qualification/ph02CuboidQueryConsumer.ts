// Bounded PH02 public-query comparison; no placement authorization or live world.
import { createPhysicsGeometryWorld, preparePhysicsRuntime } from '@engine';
import type {
  iGeometryColliderDescriptor,
  iGeometryPose,
  iGeometryQuaternion,
  iGeometryVector,
  iPhysicsGeometryWorld,
} from '@engine';
import { screenCuboidPair } from '../../src/construction/geometry/screenCuboidPair';

const v = (x = 0, y = 0, z = 0): iGeometryVector => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1): iGeometryQuaternion => ({ x, y, z, w });
const identity = q();
const turn = q(0, 0, Math.SQRT1_2, Math.SQRT1_2);
const permutation = q(0.5, 0.5, 0.5, 0.5);
const unit = v(0.5, 0.5, 0.5);
const beam = v(1, 0.1, 0.1);
const margin = 0.001;
const all = { membership: 65535, filter: 65535, includeSensors: false };

type tClassification = 'separated' | 'interiorOverlap' | 'uncertain';
interface iBox {
  readonly worldFromPart: {
    readonly positionMeters: iGeometryVector;
    readonly rotation: iGeometryQuaternion;
  };
  readonly halfExtentsMeters: iGeometryVector;
}
function box(positionMeters = v(), rotation = identity, halfExtentsMeters = unit): iBox {
  return { worldFromPart: { positionMeters, rotation }, halfExtentsMeters };
}
function pose(b: iBox): iGeometryPose {
  return { position: b.worldFromPart.positionMeters, rotation: b.worldFromPart.rotation };
}
function descriptor(b: iBox): iGeometryColliderDescriptor {
  return {
    shape: { kind: 'cuboid', halfExtentsMeters: b.halfExtentsMeters },
    localPose: { position: v(), rotation: identity },
    densityKgPerM3: 0,
    sensor: false,
    membership: 1,
    filter: 2,
  };
}
function requireCheck(value: boolean, message: string): void {
  if (!value) throw Error(message);
}
// Independent sphere vs box oracle: fixture supplies the sphere center in
// obstacle-local coordinates from literal identity/permutation/Z rotations.
function distanceToBox(p: iGeometryVector, e: iGeometryVector): number {
  return Math.hypot(
    Math.max(0, Math.abs(p.x) - e.x),
    Math.max(0, Math.abs(p.y) - e.y),
    Math.max(0, Math.abs(p.z) - e.z),
  );
}
export async function runCuboidQuery() {
  await preparePhysicsRuntime();
  const owned = new Set<iPhysicsGeometryWorld>();
  const cases: { id: string; name: string; pass: boolean }[] = [];
  const failures: { id: string; message: string }[] = [];
  function test(id: string, name: string, operation: () => void): void {
    try {
      operation();
      cases.push({ id, name, pass: true });
    } catch (e) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: e instanceof Error ? e.message : String(e) });
    }
  }
  function own(): iPhysicsGeometryWorld {
    const world = createPhysicsGeometryWorld('ph02-geometry-v1');
    owned.add(world);
    return world;
  }
  function release(world: iPhysicsGeometryWorld): void {
    world.dispose();
    requireCheck(world.status() === 'disposed', 'world disposal');
    owned.delete(world);
  }
  function compare(
    a: iBox,
    b: iBox,
    centerInObstacle: iGeometryVector,
    classification: tClassification,
    expectedInner: boolean,
    expectedOuter: boolean,
  ): void {
    const world = own();
    try {
      const body = world.createBody('fixed', pose(a), [descriptor(a)]);
      const ref = body.colliders[0];
      if (!ref) throw Error('missing fixture collider');
      const screen = screenCuboidPair(a, b);
      requireCheck(
        screen.kind === 'screened' && screen.classification === classification,
        'SAT expected ' + classification + ' got ' + JSON.stringify(screen),
      );
      const e = b.halfExtentsMeters;
      const inner = Math.min(e.x, e.y, e.z) - margin;
      const outer = Math.hypot(e.x, e.y, e.z) + margin;
      const distance = distanceToBox(centerInObstacle, a.halfExtentsMeters);
      // The independent oracle must be well away from each sphere boundary.
      requireCheck(
        Math.abs(distance - inner) > 0.0001 && Math.abs(distance - outer) > 0.0001,
        'fixture too close to sphere query boundary',
      );
      requireCheck(
        distance < inner === expectedInner && distance < outer === expectedOuter,
        'literal sphere oracle mismatch',
      );
      const center = b.worldFromPart.positionMeters;
      const insideHits = world.overlapBall(center, inner, all);
      const outsideHits = world.overlapBall(center, outer, all);
      const hit = (refs: readonly unknown[]) => refs.length === 1 && refs[0] === ref;
      requireCheck(
        expectedInner ? hit(insideHits) : insideHits.length === 0,
        'inner native query mismatch',
      );
      requireCheck(
        expectedOuter ? hit(outsideHits) : outsideHits.length === 0,
        'outer native query mismatch',
      );
      requireCheck(
        !(expectedInner && classification === 'separated'),
        'inner hit contradicts SAT separation',
      );
      requireCheck(
        !(!expectedOuter && classification === 'interiorOverlap'),
        'outer miss contradicts SAT overlap',
      );
      const n = world.counts();
      requireCheck(
        n.bodies === 1 && n.colliders === 1 && world.status() === 'ready',
        'query mutated world',
      );
    } finally {
      release(world);
    }
  }
  try {
    test('N01', 'far separated outer sphere misses', () =>
      compare(box(), box(v(3, 0, 0)), v(3, 0, 0), 'separated', false, false),
    );
    test('N02', 'coincident inner sphere hits', () =>
      compare(box(), box(), v(), 'interiorOverlap', true, true),
    );
    test('N03', 'face touch not clearance', () =>
      compare(box(), box(v(1, 0, 0)), v(1, 0, 0), 'uncertain', false, true),
    );
    test('N04', 'positive SAT gap with outer false positive', () =>
      compare(box(), box(v(1.2, 0, 0)), v(1.2, 0, 0), 'separated', false, true),
    );
    test('N05', 'corner overlap without inner hit', () =>
      compare(box(), box(v(0.9, 0.9, 0.9)), v(0.9, 0.9, 0.9), 'interiorOverlap', false, true),
    );
    test('N06', 'diagonal separation outer miss', () =>
      compare(box(), box(v(2, 2, 0)), v(2, 2, 0), 'separated', false, false),
    );
    test('N07', 'contained probe', () =>
      compare(
        box(v(), identity, v(2, 2, 2)),
        box(v(0.4, 0.1, 0.2), identity, v(0.1, 0.2, 0.3)),
        v(0.4, 0.1, 0.2),
        'interiorOverlap',
        true,
        true,
      ),
    );
    test('N08', 'exact axis-permuted beam separation', () =>
      compare(box(), box(v(1, 0, 0), permutation, beam), v(1, 0, 0), 'separated', false, true),
    );
    test('N09', 'rounded rotated probe ambiguity', () =>
      compare(
        box(),
        box(v(0, 0.8, 0), turn, v(1, 0.25, 0.25)),
        v(0, 0.8, 0),
        'uncertain',
        false,
        true,
      ),
    );
    test('N10', 'rotated obstacle center-local oracle', () =>
      compare(
        box(v(2, 3, 0), turn, v(1, 0.25, 0.25)),
        box(v(3, 3, 0)),
        v(0, -1, 0),
        'separated',
        false,
        true,
      ),
    );
    test('N11', 'rotated obstacle inner hit', () =>
      compare(
        box(v(2, 3, 0), permutation, v(1, 0.25, 0.25)),
        box(v(2, 3.8, 0)),
        v(0.8, 0, 0),
        'interiorOverlap',
        true,
        true,
      ),
    );
    test('N12', 'negative quaternion same native query', () =>
      compare(
        box(v(2, 3, 0), q(-0.5, -0.5, -0.5, -0.5), v(1, 0.25, 0.25)),
        box(v(2, 3.8, 0)),
        v(0.8, 0, 0),
        'interiorOverlap',
        true,
        true,
      ),
    );
    test('N13', 'edge-only SAT separation with inconclusive spheres', () =>
      compare(
        box(v(), identity, beam),
        box(v(-1.2, -0.7, 0.4), q(0.5, 0.5, 0, Math.SQRT1_2), beam),
        v(-1.2, -0.7, 0.4),
        'separated',
        false,
        true,
      ),
    );
    test('N14', 'translated negative coordinates', () =>
      compare(box(v(-4, -2, 3)), box(v(-2.8, -2, 3)), v(1.2, 0, 0), 'separated', false, true),
    );
    test('N15', 'thin shape bounded query', () =>
      compare(
        box(v(), identity, v(0.05, 0.05, 0.05)),
        box(v(0.3, 0, 0), identity, v(0.05, 0.05, 0.05)),
        v(0.3, 0, 0),
        'separated',
        false,
        false,
      ),
    );
    test('N16', 'large fixed shape bounded query', () =>
      compare(
        box(v(), identity, v(2.5, 2.5, 2.5)),
        box(v(7, 0, 0), identity, v(2.5, 2.5, 2.5)),
        v(7, 0, 0),
        'separated',
        false,
        false,
      ),
    );
    test('N17', 'fixed collider mutation freshness and replacement identity', () => {
      const world = own();
      try {
        const a = world.createBody('fixed', pose(box()), [descriptor(box())]);
        const ref = a.colliders[0];
        if (!ref) throw Error('missing ref');
        requireCheck(world.overlapBall(v(), 0.25, all)[0] === ref, 'initial hit');
        world.setColliderLocalPose(ref, { position: v(4), rotation: identity });
        requireCheck(world.overlapBall(v(), 0.25, all).length === 0, 'stale old position');
        requireCheck(world.overlapBall(v(4), 0.25, all)[0] === ref, 'fresh move hit');
        world.removeCollider(ref);
        requireCheck(world.overlapBall(v(4), 0.25, all).length === 0, 'removed hit');
        const fresh = world.attachCollider(a.body, {
          ...descriptor(box()),
          localPose: { position: v(4), rotation: identity },
        });
        requireCheck(
          fresh !== ref && world.overlapBall(v(4), 0.25, all)[0] === fresh,
          'replacement identity',
        );
      } finally {
        release(world);
      }
    });
    test('N18', 'filter and independent world absence is not geometric clearance', () => {
      const a = own(),
        b = own();
      try {
        const ref = a.createBody('fixed', pose(box()), [descriptor(box())]).colliders[0];
        requireCheck(
          ref !== undefined && a.overlapBall(v(), 0.25, all)[0] === ref,
          'all solid hit',
        );
        requireCheck(
          a.overlapBall(v(), 0.25, { membership: 4, filter: 1, includeSensors: false }).length ===
            0,
          'bilateral mask exclusion',
        );
        requireCheck(b.overlapBall(v(), 0.25, all).length === 0, 'foreign world leakage');
        const result = screenCuboidPair(box(), box());
        requireCheck(
          result.kind === 'screened' && result.classification === 'interiorOverlap',
          'absence not clearance',
        );
      } finally {
        release(a);
        release(b);
      }
    });
  } finally {
    for (const world of owned) release(world);
  }
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures, ownedRemaining: owned.size };
}
