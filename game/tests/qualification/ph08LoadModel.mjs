// PH08.2C independent mathematical qualification, synthetic fixtures only.
import { solveLoadModel } from './ph08LoadModelSubject.mjs';

const z = () => [0, 0, 0];
const p = (id, force = z(), moment = z()) => ({ id, force, moment });
const e = (id, a, b, anchor = z(), forceScale = 1, momentScale = 1) => ({
  id,
  a,
  b,
  kind: 'rigid',
  anchor,
  forceScale,
  momentScale,
});
const fixture = (parts, edges) => ({
  parts,
  edges,
  reference: z(),
  dt: 1 / 60,
  graphRevision: 1,
  evidenceRevision: 1,
  complete: true,
  dof: 'full6',
});
const load = (id, force = z(), moment = z()) => ({ id, force, moment });
const cantilever = () =>
  fixture(
    [
      p(1, [0, -19.62, 0], [0, 0, -29.43]),
      p(2, [0, 9.81, 0], [0, 0, 9.81]),
      p(3, [0, 9.81, 0], [0, 0, 19.62]),
    ],
    [e(1, 1, 2), e(2, 2, 3, [1, 0, 0])],
  );
const lever = () =>
  fixture([p(1, [0, -10, 0], [0, 0, -30]), p(2, [0, 10, 0], [0, 0, 30])], [e(1, 1, 2, [1, 0, 0])]);
const parallel = (weight = 1) =>
  fixture([p(1, [-100, 0, 0]), p(2, [100, 0, 0])], [e(1, 1, 2), e(2, 1, 2, z(), weight)]);
const triangle = () =>
  fixture(
    [p(1, [3, -7, 2], [2, 4, -3]), p(2, [-1, 2, 5], [-4, 1, 8]), p(3, [-2, 5, -7], [2, -5, -5])],
    [e(1, 1, 2, [1, 0, 0], 1, 2), e(2, 2, 3, [1, 2, 0], 2, 1), e(3, 3, 1, [0, 1, 1], 3, 2)],
  );
const require = (ok, message) => {
  if (!ok) throw Error(message);
};
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const closeVector = (a, b, label) => {
  require(Array.isArray(a) && a.length === 3 && a.every(Number.isFinite), label + ' finite');
  const error = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  require(error <= 0.001 + 0.01 * Math.hypot(...b), label + ' error=' + error);
};
const negate = (v) => v.map((x) => -x);
const reverseLoads = (loads) => loads.map((l) => load(l.id, negate(l.force), negate(l.moment)));

// Independent endpoint evaluator: direct scalar equations, no subject helpers.
function endpoint(input, loads, partId) {
  const out = [0, 0, 0, 0, 0, 0];
  for (const edge of input.edges) {
    const sign = Number(edge.b === partId) - Number(edge.a === partId);
    if (!sign) continue;
    const w = loads.find((x) => x.id === edge.id);
    require(w !== undefined, 'missing edge wrench');
    const [fx, fy, fz] = w.force;
    const [mx, my, mz] = w.moment;
    const x = edge.anchor[0] - input.reference[0];
    const y = edge.anchor[1] - input.reference[1];
    const zz = edge.anchor[2] - input.reference[2];
    out[0] += sign * fx;
    out[1] += sign * fy;
    out[2] += sign * fz;
    out[3] += sign * (mx + y * fz - zz * fy);
    out[4] += sign * (my + zz * fx - x * fz);
    out[5] += sign * (mz + x * fy - y * fx);
  }
  return out;
}

// KKT reference: solve full saddle-point system by Gaussian elimination,
// without constructing a Gram matrix or invoking the subject solver.
function referenceCycle(input) {
  const parts = [...input.parts].sort((a, b) => a.id - b.id).slice(1);
  const edges = [...input.edges].sort((a, b) => a.id - b.id);
  const n = edges.length * 6;
  const m = parts.length * 6;
  const size = n + m;
  const kkt = Array.from({ length: size }, () => Array(size + 1).fill(0));
  for (let col = 0; col < n; col++) {
    kkt[col][col] = 1;
    const index = Math.floor(col / 6);
    const component = col % 6;
    const unit = edges.map((edge) => load(edge.id));
    if (component < 3) unit[index].force[component] = edges[index].forceScale;
    else unit[index].moment[component - 3] = edges[index].momentScale;
    for (let i = 0; i < parts.length; i++) {
      const w = endpoint(input, unit, parts[i].id);
      for (let j = 0; j < 6; j++) {
        const row = n + i * 6 + j;
        kkt[row][col] = w[j];
        kkt[col][row] = w[j];
      }
    }
  }
  parts.forEach((part, i) =>
    [...part.force, ...part.moment].forEach((value, j) => {
      kkt[n + i * 6 + j][size] = value;
    }),
  );
  for (let i = 0; i < size; i++) {
    let pivot = i;
    for (let j = i + 1; j < size; j++) {
      if (Math.abs(kkt[j][i]) > Math.abs(kkt[pivot][i])) pivot = j;
    }
    require(Math.abs(kkt[pivot][i]) > 1e-12, 'reference singular');
    [kkt[i], kkt[pivot]] = [kkt[pivot], kkt[i]];
    for (let j = i + 1; j < size; j++) {
      const factor = kkt[j][i] / kkt[i][i];
      for (let k = i; k <= size; k++) kkt[j][k] -= factor * kkt[i][k];
    }
  }
  const solution = Array(size).fill(0);
  for (let i = size - 1; i >= 0; i--) {
    let sum = kkt[i][size];
    for (let j = i + 1; j < size; j++) sum -= kkt[i][j] * solution[j];
    solution[i] = sum / kkt[i][i];
    require(Number.isFinite(solution[i]), 'reference nonfinite');
  }
  return edges.map((edge, i) =>
    load(
      edge.id,
      solution.slice(6 * i, 6 * i + 3).map((v) => v * edge.forceScale),
      solution.slice(6 * i + 3, 6 * i + 6).map((v) => v * edge.momentScale),
    ),
  );
}

function objective(input, loads) {
  let total = 0;
  for (const edge of input.edges) {
    const w = loads.find((x) => x.id === edge.id);
    total += (w.force[0] ** 2 + w.force[1] ** 2 + w.force[2] ** 2) / edge.forceScale ** 2;
    total += (w.moment[0] ** 2 + w.moment[1] ** 2 + w.moment[2] ** 2) / edge.momentScale ** 2;
  }
  return total;
}

function check(input, expected, method) {
  const result = solveLoadModel(input);
  require(result.kind === 'ok', 'expected ok: ' + JSON.stringify(result));
  require(result.method === method, 'method');
  require(equal(
    result.loads.map((l) => l.id),
    expected.map((l) => l.id),
  ), 'edge IDs');
  for (let i = 0; i < expected.length; i++) {
    closeVector(result.loads[i].force, expected[i].force, 'edge force ' + expected[i].id);
    closeVector(result.loads[i].moment, expected[i].moment, 'edge moment ' + expected[i].id);
  }
  let maxF = 0;
  let maxM = 0;
  const total = Array(6).fill(0);
  for (const part of input.parts) {
    const w = endpoint(input, result.loads, part.id);
    closeVector(w.slice(0, 3), part.force, 'part force ' + part.id);
    closeVector(w.slice(3), part.moment, 'part moment ' + part.id);
    const delta = [...part.force, ...part.moment].map((v, i) => w[i] - v);
    delta.forEach((v, i) => {
      total[i] += v;
    });
    maxF = Math.max(maxF, Math.hypot(...delta.slice(0, 3)));
    maxM = Math.max(maxM, Math.hypot(...delta.slice(3)));
  }
  require(Math.hypot(...total.slice(0, 3)) <= 0.001, 'total force residual');
  require(Math.hypot(...total.slice(3)) <= 0.001, 'total moment residual');
  require(Number.isFinite(result.maxForceResidual) &&
    Math.abs(result.maxForceResidual - maxF) <= 1e-8, 'force diagnostic');
  require(Number.isFinite(result.maxMomentResidual) &&
    Math.abs(result.maxMomentResidual - maxM) <= 1e-8, 'moment diagnostic');
  const ref = objective(input, expected);
  const actual = objective(input, result.loads);
  require(Number.isFinite(result.objective) &&
    Math.abs(actual - ref) <= 1e-10 + 0.01 * Math.abs(ref), 'objective');
  require(Math.abs(result.objective - actual) <=
    1e-10 + 1e-10 * Math.abs(actual), 'objective diagnostic');
  return result;
}

function reject(input, kind, reason) {
  const result = solveLoadModel(input);
  require(result.kind === kind, 'expected ' + kind + ': ' + JSON.stringify(result));
  if (reason) require(result.reason === reason, 'reason: ' + result.reason);
  require(!('loads' in result), 'rejection exposed loads');
}
function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}
function frozen(value) {
  return (
    !value ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}

export function run() {
  const cases = [];
  const failures = [];
  const observations = {};
  const test = (name, fn) => {
    try {
      const r = fn();
      cases.push({ name, pass: true });
      if (r?.kind === 'ok')
        observations[name] = {
          objective: r.objective,
          forceResidual: r.maxForceResidual,
          momentResidual: r.maxMomentResidual,
        };
    } catch (error) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(error) });
    }
  };
  test('T1 cantilever', () =>
    check(
      cantilever(),
      [load(1, [0, 19.62, 0], [0, 0, 29.43]), load(2, [0, 9.81, 0], [0, 0, 9.81])],
      'tree',
    ));
  test('T2 freefall', () => {
    const input = cantilever();
    input.parts = input.parts.map((part) => p(part.id));
    return check(input, [load(1), load(2)], 'tree');
  });
  test('T3 couple', () =>
    check(
      fixture([p(1, z(), [0, 0, -12]), p(2, z(), [0, 0, 12])], [e(1, 1, 2, [2, 1, 0])]),
      [load(1, z(), [0, 0, 12])],
      'tree',
    ));
  test('T3 lever', () => check(lever(), [load(1, [0, 10, 0], [0, 0, 20])], 'tree'));
  test('T3 reverse', () => {
    const input = lever();
    input.edges[0].a = 2;
    input.edges[0].b = 1;
    return check(input, [load(1, [0, -10, 0], [0, 0, -20])], 'tree');
  });
  test('C1 equal parallel', () =>
    check(parallel(), [load(1, [50, 0, 0]), load(2, [50, 0, 0])], 'cycle'));
  test('C2 unequal parallel', () =>
    check(parallel(2), [load(1, [20, 0, 0]), load(2, [80, 0, 0])], 'cycle'));
  test('C3 offset triangle', () => check(triangle(), referenceCycle(triangle()), 'cycle'));
  test('C3 permutation', () => {
    const input = triangle();
    input.parts.reverse();
    input.edges.reverse();
    return check(input, referenceCycle(triangle()), 'cycle');
  });
  test('C3 reversal', () => {
    const input = triangle();
    input.edges = input.edges.map((edge) => ({ ...edge, a: edge.b, b: edge.a }));
    return check(input, reverseLoads(referenceCycle(triangle())), 'cycle');
  });
  test('C3 translated', () => {
    const input = triangle();
    input.reference = [3, -2, 4];
    input.edges = input.edges.map((edge) => ({
      ...edge,
      anchor: edge.anchor.map((v, i) => v + input.reference[i]),
    }));
    return check(input, referenceCycle(triangle()), 'cycle');
  });
  test('C3 redundant removal', () => {
    const input = triangle();
    input.edges.pop();
    return check(
      input,
      [load(1, [-3, 7, -2], [-2, -6, -4]), load(2, [-2, 5, -7], [16, -12, -14])],
      'tree',
    );
  });
  test('singleton zero', () => check(fixture([p(1)], []), [], 'tree'));
  test('singleton nonzero', () => reject(fixture([p(1, [1, 0, 0])], []), 'uncertain', 'balance'));
  test('missing coverage', () =>
    reject({ ...parallel(), complete: false }, 'uncertain', 'coverage'));
  test('stale revision', () =>
    reject({ ...parallel(), evidenceRevision: 2 }, 'uncertain', 'revision'));
  test('unsupported DOF', () => reject({ ...parallel(), dof: 'scalar' }, 'uncertain', 'dof'));
  test('inconsistent root', () => {
    const input = parallel();
    input.parts[0].force[0] = -99;
    reject(input, 'uncertain', 'balance');
  });
  test('ill-conditioned', () => {
    const input = parallel();
    input.edges.forEach((edge) => {
      edge.forceScale = 1e-6;
      edge.momentScale = 1e4;
    });
    reject(input, 'uncertain', 'conditioning');
  });
  test('duplicate part ID', () => {
    const input = parallel();
    input.parts.push(p(1));
    reject(input, 'invalid');
  });
  test('duplicate edge ID', () => {
    const input = parallel();
    input.edges[1].id = 1;
    reject(input, 'invalid');
  });
  test('self-edge', () => {
    const input = parallel();
    input.edges[0].b = 1;
    reject(input, 'invalid');
  });
  test('dangling endpoint', () => {
    const input = parallel();
    input.edges[0].b = 3;
    reject(input, 'invalid');
  });
  test('disconnected', () => {
    const input = parallel();
    input.parts.push(p(3));
    reject(input, 'invalid');
  });
  test('nonrigid kind', () => {
    const input = parallel();
    input.edges[0].kind = 'articulated';
    reject(input, 'invalid');
  });
  test('nonfinite residual', () => {
    const input = parallel();
    input.parts[0].force[0] = NaN;
    reject(input, 'invalid');
  });
  test('zero forceScale', () => {
    const input = parallel();
    input.edges[0].forceScale = 0;
    reject(input, 'invalid');
  });
  test('zero dt', () => reject({ ...parallel(), dt: 0 }, 'invalid'));
  test('capacity', () =>
    reject(
      fixture(
        Array.from({ length: 17 }, (_, i) => p(i + 1)),
        [],
      ),
      'invalid',
    ));
  test('immutability/isolation', () => {
    const input = deepFreeze(triangle());
    const before = JSON.stringify(input);
    const expected = referenceCycle(input);
    const first = check(input, expected, 'cycle');
    const second = check(input, expected, 'cycle');
    require(equal(first, second), 'independent value mismatch');
    require(first !== second && first.loads !== second.loads, 'shared result');
    for (let i = 0; i < first.loads.length; i++) {
      require(first.loads[i] !== second.loads[i] &&
        first.loads[i].force !== second.loads[i].force &&
        first.loads[i].moment !== second.loads[i].moment, 'shared nested result');
    }
    require(frozen(first) && frozen(second), 'mutable result');
    require(JSON.stringify(input) === before, 'input changed');
    return first;
  });
  return {
    status: cases.length === 30 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
    observations,
  };
}

// Browser imports run without Node dependencies; direct Node invocation is explicit.
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('/ph08LoadModel.mjs')) {
  const result = run();
  console.log('PH08_LOAD_MODEL_NODE ' + JSON.stringify(result));
  if (result.status !== 'PASS') process.exitCode = 1;
}
