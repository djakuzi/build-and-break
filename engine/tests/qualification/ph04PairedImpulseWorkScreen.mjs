// Conditional discrete work screen only. No Rapier import, native effect or authority.
import assert from 'node:assert/strict';

const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
};
function rational(n, d = 1n) {
  assert.notEqual(d, 0n);
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n, d);
  return [n / g, d / g];
}
// Decode IEEE binary64 exactly; Math.fround results are exactly representable here.
function exact(x) {
  assert(Number.isFinite(x));
  const bits = new DataView(new ArrayBuffer(8));
  bits.setFloat64(0, x);
  const u = bits.getBigUint64(0);
  const e = Number((u >> 52n) & 2047n);
  const significand = (u & ((1n << 52n) - 1n)) | (e === 0 ? 0n : 1n << 52n);
  const n = u >> 63n === 0n ? significand : -significand;
  const power = (e === 0 ? -1022 : e - 1023) - 52;
  return power >= 0 ? rational(n << BigInt(power)) : rational(n, 1n << BigInt(-power));
}
const zero = rational(0n);
const one = rational(1n);
const two = rational(2n);
const add = (a, b) => rational(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const neg = (a) => [-a[0], a[1]];
const sub = (a, b) => add(a, neg(b));
const mul = (a, b) => rational(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => rational(a[0] * b[1], a[1] * b[0]);
const abs = (a) => (a[0] < 0n ? neg(a) : a);
const le = (a, b) => sub(a, b)[0] <= 0n;
const num = (a) => Number(a[0]) / Number(a[1]);
const sum = (xs) => xs.reduce(add, zero);
const dot = (a, b) => sum(a.map((x, i) => mul(x, b[i])));
const mv = (m, v) => m.map((row) => dot(row, v));
const va = (a, b) => a.map((x, i) => add(x, b[i]));
const scale = (v, s) => v.map((x) => mul(x, s));
const diag = (a, b, c) => [
  [a, 0, 0],
  [0, b, 0],
  [0, 0, c],
];

// Independent expected-result oracle: solve using forward inertia and exact
// rational Gauss-Jordan elimination. Reconstruct the kinetic energy polynomial
// from three evaluations, not the candidate's c/d work expression.
function solve(m, rhs) {
  const a = m.map((row, i) => [...row, rhs[i]]);
  for (let k = 0; k < 3; k++) {
    const pivot = a[k][k];
    assert.notEqual(pivot[0], 0n, 'singular authored inertia');
    a[k] = a[k].map((x) => div(x, pivot));
    for (let i = 0; i < 3; i++) {
      if (i === k) continue;
      const factor = a[i][k];
      a[i] = a[i].map((x, j) => sub(x, mul(factor, a[k][j])));
    }
  }
  return a.map((row) => row[3]);
}
function oracle(inertia, initial, q) {
  const m = inertia.map((row) => row.map(exact));
  const w = initial.map(exact);
  const h = q.map(exact);
  const delta = solve(m, h);
  const energy = (t) => {
    const rate = va(w, scale(delta, t));
    return div(dot(rate, mv(m, rate)), two);
  };
  const e0 = energy(zero),
    e1 = energy(one),
    em = energy(neg(one));
  const curvature = sub(add(e1, em), mul(two, e0));
  const slope = div(sub(e1, em), two);
  assert(le(zero, curvature));
  let t = curvature[0] === 0n ? zero : div(neg(slope), curvature);
  if (le(t, zero)) t = zero;
  if (le(one, t)) t = one;
  const minimum = energy(t);
  const positive = sub(e1, minimum);
  const negative = sub(e0, minimum);
  assert(le(zero, positive) && le(zero, negative));
  assert.deepEqual(sub(positive, negative), sub(e1, e0));
  const w1 = va(w, delta);
  const momentumDelta = va(mv(m, w1), scale(mv(m, w), neg(one)));
  assert.deepEqual(momentumDelta, h);
  return { positive, negative, momentumDelta, w1, m, w };
}

function candidate(w, inverse, q) {
  const c = q.reduce((s, x, i) => s + x * w[i], 0);
  const d = q.reduce((s, x, i) => s + x * inverse[i].reduce((r, y, j) => r + y * q[j], 0), 0);
  assert(d >= 0);
  if (d === 0) return { positive: Math.max(c, 0), negative: Math.max(-c, 0) };
  const t = Math.max(0, Math.min(1, -c / d));
  return {
    positive: c * (1 - t) + (d * (1 - t * t)) / 2,
    negative: -(c * t + (d * t * t) / 2),
  };
}

// A conditional, deliberately conservative bound using *assumed* elementwise
// uncertainty intervals around copied binary32 values. Exact arithmetic here
// does NOT certify native arithmetic errors, SDK response or real interval radii.
function intervalBound(sampleW, sampleK, q, radiusW, radiusK) {
  const h = q.map((x) => abs(exact(x)));
  const w = sampleW.map((x) => add(abs(exact(x)), exact(radiusW)));
  const k = sampleK.map((row) => row.map((x) => add(abs(exact(x)), exact(radiusK))));
  return add(dot(h, w), div(dot(h, mv(k, h)), two));
}
function contains(center, value, radius) {
  return le(abs(sub(exact(center), value)), exact(radius));
}
const isotropic = diag(0.125, 0.125, 0.125);
const invIso = diag(8, 8, 8);
const unequalA = [
  [2, 1, 0],
  [1, 2, 0],
  [0, 0, 3],
];
const invA = [
  [2 / 3, -1 / 3, 0],
  [-1 / 3, 2 / 3, 0],
  [0, 0, 1 / 3],
];
const unequalB = diag(1, 2, 4);
const invB = diag(1, 0.5, 0.25);
const z = [0, 0, 0];
const cases = [];
function check(name, fn) {
  fn();
  cases.push(name);
}
function pair(name, matrices, inverses, rates, j, axis, expected) {
  check(name, () => {
    const q = axis.map((x) => Math.fround(x * j));
    const a = q.map((x) => -x);
    const impulses = [a, q];
    const endpoints = matrices.map((m, i) => oracle(m, rates[i], impulses[i]));
    const positive = sum(endpoints.map((x) => x.positive));
    const negative = sum(endpoints.map((x) => x.negative));
    assert.deepEqual(va(endpoints[0].momentumDelta, endpoints[1].momentumDelta), [
      zero,
      zero,
      zero,
    ]);
    if (expected) {
      assert.deepEqual(positive, exact(expected[0]));
      assert.deepEqual(negative, exact(expected[1]));
    }
    let bound = zero;
    for (let i = 0; i < 2; i++) {
      const o = endpoints[i];
      const w = rates[i].map(Math.fround);
      const k = inverses[i].map((row) => row.map(Math.fround));
      const radiusW = 2 ** -20,
        radiusK = 2 ** -20;
      // Independently establish the fixture's assumed intervals, using columns
      // from the exact forward-tensor solve, not from the candidate inverse.
      for (let r = 0; r < 3; r++) {
        assert(contains(w[r], o.w[r], radiusW));
        const basis = [zero, zero, zero];
        basis[r] = one;
        const col = solve(o.m, basis);
        for (let row = 0; row < 3; row++) assert(contains(k[row][r], col[row], radiusK));
      }
      const c = candidate(rates[i], inverses[i], impulses[i]);
      assert(Math.abs(c.positive - num(o.positive)) <= 1e-12);
      assert(Math.abs(c.negative - num(o.negative)) <= 1e-12);
      const u = intervalBound(w, k, impulses[i], radiusW, radiusK);
      assert(le(o.positive, u));
      bound = add(bound, u);
    }
    assert(le(positive, bound));
    if (name === 'zero-effect') assert.deepEqual(bound, zero);
    if (name === 'zero-net-reversal') {
      assert.deepEqual(sub(positive, negative), zero);
      assert(positive[0] > 0n);
    }
  });
}
const both = [isotropic, isotropic],
  kinv = [invIso, invIso],
  x = [1, 0, 0];
pair('rest-to-rotation', both, kinv, [z, z], 0.125, x, [0.125, 0]);
pair(
  'brake-to-rest',
  both,
  kinv,
  [
    [1, 0, 0],
    [-1, 0, 0],
  ],
  0.125,
  x,
  [0, 0.125],
);
pair(
  'zero-net-reversal',
  both,
  kinv,
  [
    [1, 0, 0],
    [-1, 0, 0],
  ],
  0.25,
  x,
  [0.125, 0.125],
);
pair(
  'opposing-endpoint-work',
  both,
  kinv,
  [
    [1, 0, 0],
    [1, 0, 0],
  ],
  0.125,
  x,
  [0.1875, 0.0625],
);
pair('negative-impulse', both, kinv, [z, z], -0.125, x, [0.125, 0]);
pair(
  'zero-effect',
  both,
  kinv,
  [
    [1, 2, 3],
    [-3, 2, 1],
  ],
  0,
  x,
  [0, 0],
);
pair(
  'asymmetric-off-diagonal',
  [unequalA, unequalB],
  [invA, invB],
  [
    [0.3, -0.7, 0.2],
    [-0.8, 0.2, 0.4],
  ],
  0.3,
  [0.6, 0.8, 0],
);
pair(
  'asymmetric-reverse-order',
  [unequalB, unequalA],
  [invB, invA],
  [
    [-0.8, 0.2, 0.4],
    [0.3, -0.7, 0.2],
  ],
  -0.3,
  [0.6, 0.8, 0],
);
check('binary32-uncertainty-required', () => {
  assert.equal(contains(Math.fround(1 / 3), rational(1n, 3n), 0), false);
  assert.equal(contains(Math.fround(1 / 3), rational(1n, 3n), 2 ** -20), true);
  assert.equal(contains(0.5, rational(1n, 3n), 2 ** -20), false);
});
check('binary32-vector-rounded-before-bound', () => {
  const q = [0.6, 0.8, 0].map((x) => Math.fround(0.3 * x));
  assert.notEqual(q[0], 0.3 * 0.6);
  assert.notEqual(q[1], 0.3 * 0.8);
  const o = oracle(unequalA, [0.3, -0.7, 0.2], q);
  assert(
    le(
      o.positive,
      intervalBound(
        [0.3, -0.7, 0.2].map(Math.fround),
        invA.map((row) => row.map(Math.fround)),
        q,
        2 ** -20,
        2 ** -20,
      ),
    ),
  );
});
assert.equal(cases.length, 10);
console.log(
  'PH04_PAIRED_WORK_SCREEN ' +
    JSON.stringify({
      status: 'CONDITIONAL_REFERENCE_PASS',
      cases,
      nativeExecuted: false,
      workQualified: false,
    }),
);
