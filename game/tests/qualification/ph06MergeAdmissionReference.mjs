// PH06 analytic preparation only; no Engine, SDK, production validation or mutation.
// Roadmap 8.11 sections 4/6, PHY-A14. Closed dynamic S2 scope only.
// Reasons are fixture-local labels, not a new public error contract.
// No conditioning cutoff or native tolerance is selected here.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const base = freeze({
  bodies: [
    {
      id: 'A',
      kind: 'dynamic',
      mass: 2,
      lockedAxes: [false, false, false],
      inertia: [
        [1 / 3, 0, 0],
        [0, 1 / 3, 0],
        [0, 0, 1 / 3],
      ],
      center: [-1, 0, 0],
      linear: [0, 1, 0],
      angular: [0, 0, 0],
    },
    {
      id: 'B',
      kind: 'dynamic',
      mass: 2,
      lockedAxes: [false, false, false],
      inertia: [
        [1 / 3, 0, 0],
        [0, 1 / 3, 0],
        [0, 0, 1 / 3],
      ],
      center: [1, 0, 0],
      linear: [0, -1, 0],
      angular: [0, 0, 0],
    },
  ],
  reposition: false,
  massChange: false,
  externalImpulse: [0, 0, 0],
  externalSupport: false,
});
const clone = (x) => JSON.parse(JSON.stringify(x));
const changed = (i, patch) => {
  const f = clone(base);
  Object.assign(f.bodies[i], patch);
  return f;
};
const scope = (patch) => ({ ...clone(base), ...patch });
const tensor = (t) => changed(1, { inertia: t });
const diag = (a, b, c) => [
  [a, 0, 0],
  [0, b, 0],
  [0, 0, c],
];
// Literal expected labels are authored independently from the classifier.
const cases = freeze([
  { name: 'S2 baseline', input: clone(base), expected: 'eligible-reference' },
  {
    name: 'valid coupled tensor',
    input: tensor([
      [2, 1, 0],
      [1, 2, 0],
      [0, 0, 2],
    ]),
    expected: 'eligible-reference',
  },
  {
    name: 'mixed dynamic fixed',
    input: changed(1, { kind: 'fixed' }),
    expected: 'outside-closed-dynamic',
  },
  {
    name: 'mixed dynamic kinematic position',
    input: changed(1, { kind: 'kinematicPosition' }),
    expected: 'outside-closed-dynamic',
  },
  {
    name: 'mixed dynamic kinematic velocity',
    input: changed(0, { kind: 'kinematicVelocity' }),
    expected: 'outside-closed-dynamic',
  },
  {
    name: 'two fixed',
    input: scope({ bodies: base.bodies.map((b) => ({ ...b, kind: 'fixed' })) }),
    expected: 'outside-closed-dynamic',
  },
  {
    name: 'locked X',
    input: changed(0, { lockedAxes: [true, false, false] }),
    expected: 'locked-axis',
  },
  {
    name: 'locked Y',
    input: changed(1, { lockedAxes: [false, true, false] }),
    expected: 'locked-axis',
  },
  {
    name: 'locked Z',
    input: changed(1, { lockedAxes: [false, false, true] }),
    expected: 'locked-axis',
  },
  { name: 'singular diagonal', input: tensor(diag(0, 1, 1)), expected: 'invalid-inertia' },
  {
    name: 'singular coupled',
    input: tensor([
      [1, 1, 0],
      [1, 1, 0],
      [0, 0, 2],
    ]),
    expected: 'invalid-inertia',
  },
  { name: 'negative principal moment', input: tensor(diag(-1, 1, 1)), expected: 'invalid-inertia' },
  {
    name: 'indefinite positive diagonal',
    input: tensor([
      [1, 2, 0],
      [2, 1, 0],
      [0, 0, 1],
    ]),
    expected: 'invalid-inertia',
  },
  {
    name: 'nonsymmetric tensor',
    input: tensor([
      [2, 1, 0],
      [0, 2, 0],
      [0, 0, 2],
    ]),
    expected: 'invalid-inertia',
  },
  { name: 'violated moment triangle', input: tensor(diag(1, 1, 3)), expected: 'invalid-inertia' },
  {
    name: 'violated rotated moment triangle',
    input: tensor([
      [2, 0, 1],
      [0, 1, 0],
      [1, 0, 2],
    ]),
    expected: 'invalid-inertia',
  },
  { name: 'zero mass', input: changed(1, { mass: 0 }), expected: 'invalid-state' },
  { name: 'negative mass', input: changed(0, { mass: -2 }), expected: 'invalid-state' },
  { name: 'nonfinite mass', input: changed(0, { mass: Infinity }), expected: 'invalid-state' },
  { name: 'nonfinite tensor', input: tensor(diag(1, 1, Infinity)), expected: 'invalid-inertia' },
  {
    name: 'nonfinite center',
    input: changed(1, { center: [0, NaN, 0] }),
    expected: 'invalid-state',
  },
  {
    name: 'nonfinite velocity',
    input: changed(0, { linear: [0, 0, Infinity] }),
    expected: 'invalid-state',
  },
  {
    name: 'nonfinite angular velocity',
    input: changed(1, { angular: [0, NaN, 0] }),
    expected: 'invalid-state',
  },
  {
    name: 'unauthorized reposition',
    input: scope({ reposition: true }),
    expected: 'outside-closed-scope',
  },
  { name: 'mass change', input: scope({ massChange: true }), expected: 'outside-closed-scope' },
  {
    name: 'external support',
    input: scope({ externalSupport: true }),
    expected: 'outside-closed-scope',
  },
  {
    name: 'external impulse',
    input: scope({ externalImpulse: [1, 0, 0] }),
    expected: 'outside-closed-scope',
  },
]);
// Exact small integer/rational fixtures only. Not a general robust matrix solver.
// Positive definiteness: Sylvester criterion. Physical inertia: second-moment
// matrix S=trace(I)/2*identity-I must be positive semidefinite.
const det = (m) =>
  m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
  m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
  m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
const pair = (m, i, j) => m[i][i] * m[j][j] - m[i][j] * m[j][i];
const finite3 = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const admissible = (m) => {
  if (!Array.isArray(m) || m.length !== 3 || !m.every(finite3)) return false;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (m[i][j] !== m[j][i]) return false;
  if (!(m[0][0] > 0 && pair(m, 0, 1) > 0 && det(m) > 0)) return false;
  const halfTrace = (m[0][0] + m[1][1] + m[2][2]) / 2;
  const s = m.map((r, i) => r.map((v, j) => (i === j ? halfTrace : 0) - v));
  return (
    s.every((r, i) => r[i] >= 0) &&
    pair(s, 0, 1) >= 0 &&
    pair(s, 0, 2) >= 0 &&
    pair(s, 1, 2) >= 0 &&
    det(s) >= 0
  );
};
function classifyReference(f) {
  // This classifier is only a reconciliation of the authored fixture labels.
  // It cannot establish a native operation's pre-mutation behavior.
  for (const b of f.bodies) {
    if (b.kind !== 'dynamic') return 'outside-closed-dynamic';
    if (b.lockedAxes.some(Boolean)) return 'locked-axis';
    if (!Number.isFinite(b.mass) || b.mass <= 0 || ![b.center, b.linear, b.angular].every(finite3))
      return 'invalid-state';
    if (!admissible(b.inertia)) return 'invalid-inertia';
  }
  if (f.reposition || f.massChange || f.externalSupport || f.externalImpulse.some((v) => v !== 0))
    return 'outside-closed-scope';
  return 'eligible-reference';
}
// Stable projection preserves NaN/Infinity distinctions during purity checks.
const snapshot = (f) =>
  JSON.stringify(f, (_, v) =>
    typeof v === 'number' && !Number.isFinite(v) ? { $nonfinite: String(v) } : v,
  );
function verifyMergeAdmissionReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const c of cases) {
    const pre = snapshot(c.input);
    check(c.name, classifyReference(c.input) === c.expected);
    check(c.name + ':reference immutable', snapshot(c.input) === pre);
  }
  check(
    'positive:both expected eligible',
    cases.filter((c) => c.expected === 'eligible-reference').length === 2,
  );
  check(
    'negative:all other fixtures ineligible',
    cases
      .filter((c) => c.expected !== 'eligible-reference')
      .every((c) => classifyReference(c.input) !== 'eligible-reference'),
  );
  check(
    'negative:singular coupled determinant',
    det(cases.find((c) => c.name === 'singular coupled').input.bodies[1].inertia) === 0,
  );
  check(
    'negative:indefinite tensor despite positive diagonal',
    pair(
      cases.find((c) => c.name === 'indefinite positive diagonal').input.bodies[1].inertia,
      0,
      1,
    ) < 0,
  );
  return results;
}
export { cases, verifyMergeAdmissionReference };
