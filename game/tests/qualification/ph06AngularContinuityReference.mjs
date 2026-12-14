// PH06 analytic preparation only. No native solver, Engine imports or production API.
// Roadmap 8.11 sections 4/6, PHY-A13/A14. Asymmetric extension of S1/S2.
// Geometry matches ph06SpatialContinuityReference, expected values are literal
// rational solutions, not calculated by the reconciliation functions below.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const geometry = freeze({
  mass: 6,
  center: [8 / 3, -8 / 3, 2],
  inertia: [
    [23 / 6, -8 / 3, 0],
    [-8 / 3, 55 / 6, 0],
    [0, 0, 9],
  ],
  parts: [
    {
      id: 'A',
      mass: 2,
      center: [4, -2, 2],
      inertia: [
        [5 / 6, 0, 0],
        [0, 13 / 6, 0],
        [0, 0, 5 / 3],
      ],
    },
    {
      id: 'B',
      mass: 4,
      center: [2, -3, 2],
      inertia: [
        [5 / 3, 0, 0],
        [0, 5 / 3, 0],
        [0, 0, 2 / 3],
      ],
    },
  ],
});
const fixture = freeze({
  split: {
    linear: [1, -2, 3],
    angular: [2, -1, 3],
    parts: [
      { ...geometry.parts[0], linear: [-1, 2, 17 / 3], angular: [2, -1, 3] },
      { ...geometry.parts[1], linear: [2, -4, 5 / 3], angular: [2, -1, 3] },
    ],
    momentum: [6, -12, 18],
    angularMomentum: [31 / 3, -29 / 2, 27],
    energy: 1201 / 12,
  },
  merge: {
    parts: [
      { ...geometry.parts[0], linear: [3, -1, 2], angular: [1, 2, -1] },
      { ...geometry.parts[1], linear: [-1, 2, -1], angular: [-2, 1, 3] },
    ],
    linear: [1 / 3, 1, 0],
    angular: [303 / 1009, -132 / 1009, -13 / 9],
    momentum: [2, 6, 0],
    angularMomentum: [3 / 2, -2, -13],
    angularMomentumAtOrigin: [-21 / 2, 2, 25 / 3],
    energyBefore: 155 / 4,
    energyAfter: 229 / 18 + 1437 / 4036,
    energyLoss: 155 / 4 - 229 / 18 - 1437 / 4036,
  },
});
const add = (a, b) => a.map((n, i) => n + b[i]);
const sub = (a, b) => a.map((n, i) => n - b[i]);
const scale = (a, n) => a.map((v) => v * n);
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const mv = (a, v) => a.map((r) => dot(r, v));
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-12;
const vec = (a, b) => a.length === b.length && a.every((n, i) => near(n, b[i]));
// Internal reconciliation tolerance only. Native acceptance remains in 8.11.
const totals = (bodies, origin) => {
  let mass = 0,
    p = [0, 0, 0],
    l = [0, 0, 0],
    energy = 0;
  for (const b of bodies) {
    const momentum = scale(b.linear, b.mass),
      spin = mv(b.inertia, b.angular);
    mass += b.mass;
    p = add(p, momentum);
    l = add(l, add(spin, cross(sub(b.center, origin), momentum)));
    energy += (dot(b.linear, momentum) + dot(b.angular, spin)) / 2;
  }
  return { mass, p, l, energy };
};
const combined = (f) => ({
  mass: geometry.mass,
  center: geometry.center,
  inertia: geometry.inertia,
  linear: f.linear,
  angular: f.angular,
});
function verifyAngularReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  const g = geometry,
    c = g.center,
    s = fixture.split,
    m = fixture.merge;
  const before = totals([combined(s)], c),
    after = totals(s.parts, c);
  for (const [name, t] of [
    ['before', before],
    ['after', after],
  ]) {
    check('split:' + name + ' mass', near(t.mass, g.mass));
    check('split:' + name + ' momentum', vec(t.p, s.momentum));
    check('split:' + name + ' angular momentum', vec(t.l, s.angularMomentum));
    check('split:' + name + ' energy', near(t.energy, s.energy));
  }
  check('split:energy equality', near(before.energy, after.energy));
  for (const b of s.parts) {
    check(
      'split:' + b.id + ' rigid velocity',
      vec(b.linear, add(s.linear, cross(s.angular, sub(b.center, c)))),
    );
    check('split:' + b.id + ' angular velocity', vec(b.angular, s.angular));
  }
  const input = totals(m.parts, c),
    output = totals([combined(m)], c);
  for (const [name, t, e] of [
    ['before', input, m.energyBefore],
    ['after', output, m.energyAfter],
  ]) {
    check('merge:' + name + ' mass', near(t.mass, g.mass));
    check('merge:' + name + ' momentum', vec(t.p, m.momentum));
    check('merge:' + name + ' angular momentum', vec(t.l, m.angularMomentum));
    check('merge:' + name + ' energy', near(t.energy, e));
  }
  check('merge:full tensor residual', vec(mv(g.inertia, m.angular), m.angularMomentum));
  check(
    'merge:positive loss',
    m.energyLoss > 0 && near(input.energy - output.energy, m.energyLoss),
  );
  check('merge:no energy gain', output.energy <= input.energy);
  const zero = [0, 0, 0],
    o = totals(m.parts, zero),
    oo = totals([combined(m)], zero);
  check('origin:input angular momentum', vec(o.l, m.angularMomentumAtOrigin));
  check('origin:output angular momentum', vec(oo.l, m.angularMomentumAtOrigin));
  check('origin:transport identity', vec(add(input.l, cross(c, input.p)), o.l));
  const shift = [7, -5, 3],
    moved = m.parts.map((b) => ({ ...b, center: add(b.center, shift) }));
  const t = totals(moved, add(c, shift));
  check('translation:linear invariant', vec(t.p, input.p));
  check('translation:angular invariant at COM', vec(t.l, input.l));
  check('translation:energy invariant', near(t.energy, input.energy));
  const boost = [2, -3, 1],
    boosted = m.parts.map((b) => ({ ...b, linear: add(b.linear, boost) }));
  const bt = totals(boosted, c),
    bo = totals([{ ...combined(m), linear: add(m.linear, boost) }], c);
  check('boost:linear momentum shift', vec(bt.p, add(input.p, scale(boost, g.mass))));
  check('boost:angular invariant', vec(bt.l, input.l));
  check('boost:merge loss invariant', near(bt.energy - bo.energy, m.energyLoss));
  // Discriminators: arithmetic failures, not native rejection or fault handling.
  const diagonal = g.inertia.map((r, i) => r[i]);
  check(
    'negative:diagonal-only angular solution',
    !vec(
      mv(
        g.inertia,
        m.angularMomentum.map((v, i) => v / diagonal[i]),
      ),
      m.angularMomentum,
    ),
  );
  const spinOnly = m.parts.reduce((v, b) => add(v, mv(b.inertia, b.angular)), [0, 0, 0]);
  check('negative:orbital momentum omitted', !vec(spinOnly, m.angularMomentum));
  check('negative:wrong angular reference', !vec(o.l, m.angularMomentum));
  check(
    'negative:angular sign flipped',
    !vec(mv(g.inertia, scale(m.angular, -1)), m.angularMomentum),
  );
  check('negative:lost rigid rotation velocity', !vec(s.parts[0].linear, s.linear));
  check(
    'negative:inertia tensor coupling dropped',
    !vec(
      diagonal.map((d, i) => d * m.angular[i]),
      m.angularMomentum,
    ),
  );
  check(
    'negative:artificial rotational energy',
    totals([{ ...combined(m), angular: [3, 3, 3] }], c).energy > input.energy,
  );
  check('negative:nonfinite component', !vec([Infinity, 0, 0], [Infinity, 0, 0]));
  return results;
}
export { geometry, fixture, verifyAngularReference };
