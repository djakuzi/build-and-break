// PH06 analytic preparation, not a native solver or production reconstruction.
// Roadmap 8.11 sections 4/6, PHY-A13/A14; Q02 prerequisite unchanged.
// Asymmetric cuboids, RH/Y-up/SI, XYZW. All literal expected values independent
// of the reconciliation below. 1e-12 is internal reference arithmetic only.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const h = Math.SQRT1_2;
const fixture = freeze({
  originalFrame: { position: [4, -3, 2], rotation: [0, 0, h, h] },
  parts: [
    {
      id: 'A',
      mass: 2,
      size: [1, 2, 3],
      local: { position: [1, 0, 0], rotation: [h, 0, 0, h] },
      mount: [0, 1, 0],
      inertia: [13 / 6, 5 / 3, 5 / 6],
    },
    {
      id: 'B',
      mass: 4,
      size: [2, 1, 1],
      local: { position: [0, 2, 0], rotation: [0, h, 0, h] },
      mount: [1, 0, 0],
      inertia: [2 / 3, 5 / 3, 5 / 3],
    },
  ],
  world: [
    {
      id: 'A',
      position: [4, -2, 2],
      rotation: [0.5, 0.5, 0.5, 0.5],
      mount: [4, -2, 3],
      inertia: [
        [5 / 6, 0, 0],
        [0, 13 / 6, 0],
        [0, 0, 5 / 3],
      ],
    },
    {
      id: 'B',
      position: [2, -3, 2],
      rotation: [-0.5, 0.5, 0.5, 0.5],
      mount: [2, -3, 1],
      inertia: [
        [5 / 3, 0, 0],
        [0, 5 / 3, 0],
        [0, 0, 2 / 3],
      ],
    },
  ],
  mass: 6,
  center: [8 / 3, -8 / 3, 2],
  inertia: [
    [23 / 6, -8 / 3, 0],
    [-8 / 3, 55 / 6, 0],
    [0, 0, 9],
  ],
  // Choose A's world pose as an authored alternative reconstruction frame.
  // This is a reference fixture, not a new semantic surviving-frame policy.
  rebuiltFrame: { position: [4, -2, 2], rotation: [0.5, 0.5, 0.5, 0.5] },
  rebuiltLocal: [
    { id: 'A', position: [0, 0, 0], rotation: [0, 0, 0, 1] },
    { id: 'B', position: [-1, 0, -2], rotation: [-0.5, 0.5, -0.5, 0.5] },
  ],
  rebuiltLocalCenter: [-2 / 3, 0, -4 / 3],
});
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const scale = (a, n) => a.map((v) => v * n);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const conjugate = ([x, y, z, w]) => [-x, -y, -z, w];
const multiply = (a, b) => [
  ...add(
    add(scale(b.slice(0, 3), a[3]), scale(a.slice(0, 3), b[3])),
    cross(a.slice(0, 3), b.slice(0, 3)),
  ),
  a[3] * b[3] - dot(a.slice(0, 3), b.slice(0, 3)),
];
const rotate = (q, v) => multiply(multiply(q, [...v, 0]), conjugate(q)).slice(0, 3);
const transform = (f, v) => add(f.position, rotate(f.rotation, v));
const pose = (f, p) => ({
  position: transform(f, p.position),
  rotation: multiply(f.rotation, p.rotation),
});
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-12;
const vector = (a, b) => a.length === b.length && a.every((n, i) => near(n, b[i]));
const matrix = (a, b) => a.length === b.length && a.every((r, i) => vector(r, b[i]));
const rotation = (a, b) =>
  a.length === 4 &&
  b.length === 4 &&
  near(dot(a, a), 1) &&
  near(dot(b, b), 1) &&
  (vector(a, b) || vector(a, scale(b, -1)));
const basis = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const tensor = (diagonal, q) => {
  const columns = basis.map((e) => rotate(q, e));
  return basis.map((_, i) =>
    basis.map((_, j) => diagonal.reduce((s, d, k) => s + d * columns[k][i] * columns[k][j], 0)),
  );
};
const cuboidInertia = ({ mass, size: [x, y, z] }) =>
  scale([y * y + z * z, x * x + z * z, x * x + y * y], mass / 12);
const aggregate = (parts) => {
  const mass = parts.reduce((s, p) => s + p.mass, 0);
  const center = scale(
    parts.reduce((s, p) => add(s, scale(p.position, p.mass)), [0, 0, 0]),
    1 / mass,
  );
  const inertia = basis.map(() => [0, 0, 0]);
  for (const p of parts) {
    const r = sub(p.position, center),
      t = tensor(p.inertia, p.rotation);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        inertia[i][j] += t[i][j] + p.mass * ((i === j ? dot(r, r) : 0) - r[i] * r[j]);
  }
  return { mass, center, inertia };
};
function verifySpatialReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  const f = fixture,
    parts = f.parts.map((p) => ({ ...p, ...pose(f.originalFrame, p.local) }));
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i],
      w = f.world[i],
      local = f.rebuiltLocal[i];
    check(p.id + ':cuboid central inertia', vector(cuboidInertia(p), p.inertia));
    check(p.id + ':world translation', vector(p.position, w.position));
    check(p.id + ':world orientation', rotation(p.rotation, w.rotation));
    check(p.id + ':mount world point', vector(transform(p, p.mount), w.mount));
    check(p.id + ':rotated central tensor', matrix(tensor(p.inertia, p.rotation), w.inertia));
    check(p.id + ':quaternion sign invariance', rotation(p.rotation, scale(w.rotation, -1)));
    const recovered = pose(f.rebuiltFrame, local);
    check(p.id + ':rebuilt translation', vector(recovered.position, w.position));
    check(p.id + ':rebuilt orientation', rotation(recovered.rotation, w.rotation));
    check(p.id + ':rebuilt mount', vector(transform(recovered, p.mount), w.mount));
    check(
      p.id + ':rebuilt central tensor',
      matrix(tensor(p.inertia, recovered.rotation), w.inertia),
    );
  }
  const a = aggregate(parts);
  check('aggregate mass', near(a.mass, f.mass));
  check('aggregate COM', vector(a.center, f.center));
  check('aggregate full tensor', matrix(a.inertia, f.inertia));
  check(
    'rebuilt local COM',
    vector(
      rotate(conjugate(f.rebuiltFrame.rotation), sub(a.center, f.rebuiltFrame.position)),
      f.rebuiltLocalCenter,
    ),
  );
  check(
    'COM not body origin',
    !vector(a.center, f.originalFrame.position) && !vector(a.center, f.rebuiltFrame.position),
  );
  const rebuilt = parts.map((p, i) => ({ ...p, ...pose(f.rebuiltFrame, f.rebuiltLocal[i]) }));
  const r = aggregate(rebuilt);
  check('rebuilt mass', near(r.mass, f.mass));
  check('rebuilt COM', vector(r.center, f.center));
  check('rebuilt full tensor', matrix(r.inertia, f.inertia));
  // Negative controls are arithmetic discriminators, not native rejection tests.
  const A = parts[0],
    B = parts[1];
  check('negative:local treated as world', !vector(f.parts[0].local.position, f.world[0].position));
  check(
    'negative:rotation order',
    !rotation(multiply(f.parts[0].local.rotation, f.originalFrame.rotation), f.world[0].rotation),
  );
  check('negative:orientation lost', !rotation([0, 0, 0, 1], f.world[0].rotation));
  check(
    'negative:nonunit quaternion',
    !rotation(scale(f.world[0].rotation, 2), f.world[0].rotation),
  );
  check('negative:nonfinite quaternion', !rotation([NaN, 0, 0, 1], f.world[0].rotation));
  check('negative:mount rotation omitted', !vector(add(A.position, A.mount), f.world[0].mount));
  check(
    'negative:parallel axis omitted',
    !matrix(
      f.world[0].inertia.map((r, i) => add(r, f.world[1].inertia[i])),
      f.inertia,
    ),
  );
  check(
    'negative:offdiagonal dropped',
    !matrix(
      a.inertia.map((r, i) => r.map((v, j) => (i === j ? v : 0))),
      f.inertia,
    ),
  );
  check('negative:body origin substituted for COM', !vector(f.rebuiltFrame.position, f.center));
  check('negative:wrong mass', !near(aggregate([A, { ...B, mass: 2 }]).mass, f.mass));
  check(
    'negative:wrong rebuilt translation',
    !vector(
      pose(f.rebuiltFrame, { ...f.rebuiltLocal[1], position: [-1, 0, 2] }).position,
      f.world[1].position,
    ),
  );
  return results;
}
export { fixture, verifySpatialReference };
