// PH06 preparation only: independent closed-system analytic reference, no Engine or SDK.
// Source: 8.11 section 6, S1/S2; PHY-A13/A14; Q02 remains a prerequisite of actual PH06.
// No production API, native execution, gate closure or changed tolerances.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    for (const v of Object.values(x)) freeze(v);
    Object.freeze(x);
  }
  return x;
};
const cube = { mass: 2, inertia: [1 / 3, 1 / 3, 1 / 3], rotation: [0, 0, 0, 1] };
const left = [-1, 0, 0];
const right = [1, 0, 0];
const common = {
  gravity: [0, 0, 0],
  externalImpulse: [0, 0, 0],
  damping: 0,
  mass: 4,
  center: [0, 0, 0],
  inertia: [2 / 3, 14 / 3, 14 / 3],
  parts: [
    { id: 'A', center: left, ...cube },
    { id: 'B', center: right, ...cube },
  ],
};
const fixtures = freeze({
  S1: {
    ...common,
    before: { linear: [3, 0, 0], angular: [0, 0, 2], groups: [['A', 'B']] },
    after: {
      bodies: [
        { id: 'A', center: left, linear: [3, -2, 0], angular: [0, 0, 2], ...cube },
        { id: 'B', center: right, linear: [3, 2, 0], angular: [0, 0, 2], ...cube },
      ],
      groups: [['A'], ['B']],
    },
    momentum: [12, 0, 0],
    angularMomentum: [0, 0, 28 / 3],
    energyBefore: 82 / 3,
    energyAfter: 82 / 3,
    energyLoss: 0,
  },
  S2: {
    ...common,
    before: {
      bodies: [
        { id: 'A', center: left, linear: [0, 1, 0], angular: [0, 0, 0], ...cube },
        { id: 'B', center: right, linear: [0, -1, 0], angular: [0, 0, 0], ...cube },
      ],
      groups: [['A'], ['B']],
    },
    after: { linear: [0, 0, 0], angular: [0, 0, -6 / 7], groups: [['A', 'B']] },
    momentum: [0, 0, 0],
    angularMomentum: [0, 0, -4],
    energyBefore: 2,
    energyAfter: 12 / 7,
    energyLoss: 2 / 7,
  },
});
// The reference values above are literal rational solutions from the roadmap.
// Reconciliation below is an independent scalar sum, not a reconstruction algorithm.
const norm2 = (v) => v.reduce((sum, n) => sum + n * n, 0);
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const add = (a, b) => a.map((n, i) => n + b[i]);
const scale = (v, s) => v.map((n) => n * s);
const sum = (bodies) => {
  let mass = 0,
    p = [0, 0, 0],
    l = [0, 0, 0],
    energy = 0;
  for (const b of bodies) {
    const mv = scale(b.linear, b.mass);
    const iw = b.inertia.map((n, i) => n * b.angular[i]);
    mass += b.mass;
    p = add(p, mv);
    l = add(l, add(iw, cross(b.center, mv)));
    energy += (b.mass * norm2(b.linear) + dot(b.angular, iw)) / 2;
  }
  return { mass, p, l, energy };
};
const combined = (f, side) => ({
  mass: f.mass,
  center: f.center,
  inertia: f.inertia,
  linear: f[side].linear,
  angular: f[side].angular,
});
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-12;
const nearVec = (a, b) => a.length === b.length && a.every((n, i) => near(n, b[i]));
function verifyClosedReference() {
  const results = [];
  const check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const [name, f] of Object.entries(fixtures)) {
    const pre = sum(f.before.bodies ?? [combined(f, 'before')]);
    const post = sum(f.after.bodies ?? [combined(f, 'after')]);
    check(name + ':before mass', near(pre.mass, f.mass));
    check(name + ':after mass', near(post.mass, f.mass));
    check(name + ':before P', nearVec(pre.p, f.momentum));
    check(name + ':after P', nearVec(post.p, f.momentum));
    check(name + ':before L', nearVec(pre.l, f.angularMomentum));
    check(name + ':after L', nearVec(post.l, f.angularMomentum));
    check(name + ':before energy', near(pre.energy, f.energyBefore));
    check(name + ':after energy', near(post.energy, f.energyAfter));
    check(name + ':energy loss', near(pre.energy - post.energy, f.energyLoss));
    check(name + ':no gain', post.energy <= pre.energy + 1e-12);
    check(
      name + ':semantic IDs',
      f.before.groups.flat().sort().join() === f.after.groups.flat().sort().join(),
    );
  }
  const f = fixtures.S1;
  for (const b of f.after.bodies) {
    check(
      'S1:rigid velocity ' + b.id,
      nearVec(b.linear, add(f.before.linear, cross(f.before.angular, b.center))),
    );
    check('S1:angular ' + b.id, nearVec(b.angular, f.before.angular));
  }
  check('S1:parallel axis', nearVec(f.inertia, [2 / 3, 2 / 3 + 4, 2 / 3 + 4]));
  check('S2:nonzero inelastic loss', fixtures.S2.energyLoss > 0);
  // Negative controls demonstrate distinct conservation failures, not native rejection.
  const source = fixtures.S1.after.bodies;
  const changed = (i, prop, value) => source.map((b, j) => (j === i ? { ...b, [prop]: value } : b));
  check('negative:mass removed', !near(sum(changed(0, 'mass', 1)).mass, f.mass));
  check('negative:linear impulse', !nearVec(sum(changed(0, 'linear', [4, -2, 0])).p, f.momentum));
  check(
    'negative:angular impulse',
    !nearVec(sum(changed(0, 'angular', [0, 0, 3])).l, f.angularMomentum),
  );
  const spin = sum([{ ...combined(fixtures.S2, 'after'), angular: [0, 0, -2] }]);
  check('negative:merge creates energy', spin.energy > fixtures.S2.energyBefore);
  check('negative:nonfinite', !near(Infinity, Infinity));
  check(
    'negative:duplicate identity',
    ['A', 'A'].sort().join() !== f.before.groups.flat().sort().join(),
  );
  return results;
}
export { fixtures, verifyClosedReference };
