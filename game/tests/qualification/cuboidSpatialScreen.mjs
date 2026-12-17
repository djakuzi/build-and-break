// Independent analytical witnesses, not native clearance evidence.
import { screenCuboidPair } from '../../src/construction/geometry/screenCuboidPair.ts';
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w });
const h = Math.SQRT1_2;
const rz = q(0, 0, h, h);
const box = (p = v(), r = q(), e = v(0.5, 0.5, 0.5)) => ({
  worldFromPart: { positionMeters: p, rotation: r },
  halfExtentsMeters: e,
});
function check(c, m) {
  if (!c) throw Error(m);
}
function equal(a, b) {
  check(
    JSON.stringify(a) === JSON.stringify(b),
    'expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a),
  );
}
function near(a, b, t = 1e-10) {
  check(Number.isFinite(a) && Math.abs(a - b) <= t, 'expected ' + b + ' got ' + a);
}
function screen(a, b, kind, gap) {
  const before = JSON.stringify([a, b]),
    r = screenCuboidPair(a, b);
  equal(r.kind, 'screened');
  equal(r.classification, kind);
  if (gap !== undefined) near(r.maximumAxisGapMeters, gap);
  check(Object.isFrozen(r) && JSON.stringify([a, b]) === before, 'mutated or unfrozen');
  return r;
}
function rejected(a, b, reason) {
  equal(screenCuboidPair(a, b), { kind: 'rejected', reason });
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
  test('S01', 'axis aligned positive separation', () =>
    screen(box(), box(v(2, 0, 0)), 'separated', 1),
  );
  test('S02', 'strict interior overlap', () =>
    screen(box(), box(v(0.25, 0, 0)), 'interiorOverlap', -0.75),
  );
  test('S03', 'exact face contact uncertain', () => screen(box(), box(v(1, 0, 0)), 'uncertain', 0));
  test('S04', 'edge and corner contact uncertain', () => {
    screen(box(), box(v(1, 1, 0)), 'uncertain', 0);
    screen(box(), box(v(1, 1, 1)), 'uncertain', 0);
  });
  test('S05', 'contained cuboid has interior overlap', () =>
    screen(box(v(), q(), v(2, 2, 2)), box(v(0.5, 0, 0)), 'interiorOverlap', -2),
  );
  test('S06', 'exact axis permutation and rounded quarter turn', () => {
    // The unit quaternion (.5,.5,.5,.5) maps X->Y, Y->Z, Z->X exactly.
    const exact = q(0.5, 0.5, 0.5, 0.5);
    const e = v(1, 0.25, 0.25);
    screen(box(v(), exact, e), box(v(1, 0, 0)), 'separated', 0.25);
    screen(box(v(), exact, e), box(v(0, 0.8, 0)), 'interiorOverlap', -0.7);
    // The rounded 90-degree quaternion leaves tiny nonzero cross axes.
    // The screen must not turn this numerical ambiguity into a proof.
    screen(box(v(), rz, e), box(v(1, 0, 0)), 'separated', 0.25);
    screen(box(v(), rz, e), box(v(0, 0.8, 0)), 'uncertain', -0.7);
  });
  test('S07', 'rotated parallel beams AABB false positive', () => {
    const r = q(0, 0, Math.sin(Math.PI / 8), Math.cos(Math.PI / 8)),
      e = v(1, 0.1, 0.1);
    // Both AABBs overlap; short-axis offset .3 exceeds sum .2.
    screen(box(v(), r, e), box(v(-0.3 * h, 0.3 * h, 0), r, e), 'separated', 0.1);
  });
  test('S08', 'edge cross separates despite all six face projections overlapping', () => {
    // Fixed independently selected fixture: maximum face gap -0.020710678119 m.
    // Edge-cross gap 0.061838128950 m. Six face axes alone miss this.
    screen(
      box(v(), q(), v(1, 0.1, 0.1)),
      box(v(-1.2, -0.7, 0.4), q(0.5, 0.5, 0, Math.SQRT1_2), v(1, 0.1, 0.1)),
      'separated',
      0.0618381289500875,
    );
  });
  test('S09', 'quaternion sign and argument symmetry', () => {
    const a = box(v(), q(), v(1, 0.2, 0.3)),
      b = box(v(0, 2, 0), rz, v(1, 0.2, 0.3));
    const x = screen(a, b, 'separated'),
      y = screen(b, a, 'separated');
    const z = screen(a, box(v(0, 2, 0), q(0, 0, -h, -h), v(1, 0.2, 0.3)), 'separated');
    near(x.maximumAxisGapMeters, y.maximumAxisGapMeters);
    near(x.maximumAxisGapMeters, z.maximumAxisGapMeters);
  });
  test('S10', 'global translation invariant', () => {
    const a = screen(box(), box(v(0.3, 0, 0)), 'interiorOverlap');
    const b = screen(box(v(-4, 3, 7)), box(v(-3.7, 3, 7)), 'interiorOverlap');
    near(a.maximumAxisGapMeters, b.maximumAxisGapMeters);
  });
  test('S11', 'numerical contact band is uncertain on both sides', () => {
    screen(box(), box(v(1 + 1e-9, 0, 0)), 'uncertain');
    screen(box(), box(v(1 - 1e-9, 0, 0)), 'uncertain');
    screen(box(), box(v(1 + 1e-6, 0, 0)), 'separated');
    screen(box(), box(v(1 - 1e-6, 0, 0)), 'interiorOverlap');
  });
  test('S12', 'near parallel cross axis ambiguity not promoted', () => {
    const r = q(0, 0, 5e-10, Math.sqrt(1 - 25e-20));
    screen(box(), box(v(0.1, 0, 0), r), 'uncertain');
    screen(box(), box(v(3, 0, 0), r), 'separated');
  });
  test('S13', 'invalid extent values refused', () => {
    for (const n of [0, -1, 0.049, 2.51, Infinity, NaN, '1'])
      rejected(box(v(), q(), v(n, 0.5, 0.5)), box(), 'invalidValue');
  });
  test('S14', 'invalid pose values refused', () => {
    for (const bad of [box(v(11, 0, 0)), box(v(Infinity, 0, 0)), box(v(), q(0, 0, 0, 0))])
      rejected(box(), bad, 'invalidValue');
  });
  test('S15', 'exact shape and accessor refusal', () => {
    rejected({ ...box(), partId: 1 }, box(), 'invalidShape');
    const bad = box();
    let reads = 0;
    Object.defineProperty(bad.halfExtentsMeters, 'x', {
      enumerable: true,
      get() {
        reads++;
        throw Error('getter');
      },
    });
    rejected(bad, box(), 'invalidShape');
    equal(reads, 0);
  });
  test('S16', 'finite extreme qualification dimensions', () => {
    screen(
      box(v(-10, 0, 0), q(), v(2.5, 2.5, 2.5)),
      box(v(10, 0, 0), q(), v(0.05, 0.05, 0.05)),
      'separated',
      17.45,
    );
  });
  test('S17', 'diagonal axis witness is not Euclidean distance', () => {
    const r = screen(box(), box(v(2, 2, 0)), 'separated', 1);
    check(r.maximumAxisGapMeters < Math.sqrt(2), 'wrong metric');
  });
  test('S18', 'no native or permission claim in result', () => {
    const r = screen(box(), box(), 'interiorOverlap', -1);
    equal(Object.keys(r).sort(), ['classification', 'kind', 'maximumAxisGapMeters']);
  });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures };
}
