// PH08.4H: independent oracle replay from ph08LoadModel.mjs; actual production subject.
import {
  solveProductionLoad as solveLoadModel,
  prepareProductionFixture,
  evaluateStructuralLoads,
} from './ph08ProductionLoadAdapter.ts';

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

function runMathematical() {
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

function directFixture(
  partIds = [1, 2],
  topology = [{ id: 1, a: 1, b: 2, kind: 'rigid' }],
  selected = 1,
) {
  const built = prepareProductionFixture(partIds, topology);
  require(built.kind === 'ok', 'fixture graph admission: ' + JSON.stringify(built));
  const registry = built.state;
  const group = registry.groups.find((g) => g.memberIds.includes(selected));
  require(group !== undefined, 'selected group absent');
  const members = new Set(group.memberIds);
  const capture = {
    groupId: group.id,
    graphRevision: registry.graphRevision,
    representationRevision: group.representationRevision,
    stepIndex: 1,
    dtSeconds: 1 / 60,
    reference: z(),
    provenance: 'synthetic',
    coverage: 'complete',
    parts: group.memberIds.map((id) => ({
      id,
      required: { force: z(), moment: z() },
      external: { force: z(), moment: z() },
    })),
    edges: topology
      .filter((e) => e.kind === 'rigid' && members.has(e.a) && members.has(e.b))
      .map((e) => ({ id: e.id, anchor: z(), forceScale: 1, momentScale: 1, dof: 'full6' })),
  };
  if (members.size === 2 && members.has(1) && members.has(2)) {
    capture.parts.find((p) => p.id === 1).required.force = [0, -10, 0];
    capture.parts.find((p) => p.id === 2).required.force = [0, 10, 0];
  }
  return { registry, groupId: group.id, capture };
}
function evaluate(f) {
  return evaluateStructuralLoads(f.registry, f.groupId, f.capture);
}
function directReject(f, kind, reason) {
  const r = evaluate(f);
  require(r.kind === kind && r.reason === reason, 'expected ' +
    kind +
    '/' +
    reason +
    ': ' +
    JSON.stringify(r));
  require(!('loads' in r) && frozen(r), 'failure leaked loads or mutable state');
  return r;
}
function directOk(f, force = [0, 10, 0], moment = z()) {
  const r = evaluate(f);
  require(r.kind === 'ok' &&
    r.method === 'tree' &&
    r.quality === 'approximate', 'expected approximate tree: ' + JSON.stringify(r));
  require(r.loads.length === 1 && r.loads[0].id === 1, 'single cut identity');
  closeVector(r.loads[0].force, force, 'direct force');
  closeVector(r.loads[0].moment, moment, 'direct moment');
  return r;
}
function runContracts() {
  const cases = [],
    failures = [],
    observations = {};
  const test = (name, fn) => {
    try {
      const r = fn();
      cases.push({ name, pass: true });
      if (r)
        observations[name] =
          r.kind === 'ok'
            ? {
                kind: r.kind,
                method: r.method,
                objective: r.objective,
                forceResidual: r.maxForceResidual,
                momentResidual: r.maxMomentResidual,
              }
            : { kind: r.kind, reason: r.reason };
    } catch (error) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(error) });
    }
  };
  const negative = (name, mutate, kind, reason) =>
    test(name, () => {
      const f = directFixture();
      mutate(f);
      return directReject(f, kind, reason);
    });
  test('metadata and provenance', () => {
    const f = directFixture();
    Object.assign(f.capture, {
      stepIndex: 7,
      dtSeconds: 1 / 120,
      reference: [2, 3, 4],
      provenance: 'attributed',
    });
    f.capture.edges[0].anchor = [2, 3, 4];
    const r = directOk(f);
    for (const key of [
      'groupId',
      'graphRevision',
      'representationRevision',
      'stepIndex',
      'dtSeconds',
      'reference',
      'provenance',
    ])
      require(equal(r[key], f.capture[key]), 'metadata ' + key);
    require(r.reference !== f.capture.reference, 'reference alias');
    return r;
  });
  test('required minus external', () => {
    const f = directFixture();
    for (const [index, sign] of [
      [0, -1],
      [1, 1],
    ]) {
      f.capture.parts[index].required = { force: [0, 14 * sign, 0], moment: [0, 0, 9 * sign] };
      f.capture.parts[index].external = { force: [0, 4 * sign, 0], moment: [0, 0, 3 * sign] };
    }
    return directOk(f, [0, 10, 0], [0, 0, 6]);
  });
  negative('missing part record', (f) => f.capture.parts.pop(), 'uncertain', 'coverage');
  negative('missing edge record', (f) => f.capture.edges.pop(), 'uncertain', 'coverage');
  negative(
    'extra part record',
    (f) => f.capture.parts.push({ ...f.capture.parts[0], id: 3 }),
    'rejected',
    'invalid',
  );
  negative(
    'extra edge record',
    (f) => f.capture.edges.push({ ...f.capture.edges[0], id: 9 }),
    'rejected',
    'invalid',
  );
  negative(
    'duplicate part record',
    (f) => f.capture.parts.push({ ...f.capture.parts[0] }),
    'rejected',
    'invalid',
  );
  negative(
    'duplicate edge record',
    (f) => f.capture.edges.push({ ...f.capture.edges[0] }),
    'rejected',
    'invalid',
  );
  negative('stale graph revision', (f) => f.capture.graphRevision++, 'uncertain', 'stale');
  negative(
    'stale representation revision',
    (f) => f.capture.representationRevision++,
    'uncertain',
    'stale',
  );
  negative('stale group identity', (f) => f.capture.groupId++, 'uncertain', 'stale');
  negative(
    'absent group',
    (f) => {
      f.groupId = 99;
      f.capture.groupId = 99;
    },
    'uncertain',
    'stale',
  );
  negative(
    'unsupported coverage',
    (f) => {
      f.capture.coverage = 'unsupported';
    },
    'uncertain',
    'unsupported',
  );
  negative(
    'unsupported edge DOF',
    (f) => {
      f.capture.edges[0].dof = 'scalar';
    },
    'uncertain',
    'unsupported',
  );
  negative(
    'invalid provenance',
    (f) => {
      f.capture.provenance = 'native-verified';
    },
    'rejected',
    'invalid',
  );
  negative(
    'sparse part records',
    (f) => {
      delete f.capture.parts[0];
    },
    'rejected',
    'invalid',
  );
  negative(
    'accessor record',
    (f) =>
      Object.defineProperty(f.capture.parts[0], 'required', {
        enumerable: true,
        get() {
          throw Error('accessor invoked');
        },
      }),
    'rejected',
    'invalid',
  );
  negative(
    'nonfinite external wrench',
    (f) => {
      f.capture.parts[0].external.force[0] = NaN;
    },
    'rejected',
    'invalid',
  );
  negative(
    'residual overflow',
    (f) => {
      f.capture.parts[0].required.force = [10000, 0, 0];
      f.capture.parts[0].external.force = [-10000, 0, 0];
    },
    'rejected',
    'invalid',
  );
  negative(
    'anchor envelope',
    (f) => {
      f.capture.edges[0].anchor = [11, 0, 0];
    },
    'rejected',
    'invalid',
  );
  test('connected part capacity', () => {
    const ids = Array.from({ length: 17 }, (_, i) => i + 1);
    const f = directFixture(
      ids,
      ids.slice(1).map((b, i) => ({ id: i + 1, a: b - 1, b, kind: 'rigid' })),
    );
    return directReject(f, 'rejected', 'capacity');
  });
  test('connected edge capacity', () => {
    const f = directFixture(
      [1, 2],
      Array.from({ length: 33 }, (_, i) => ({ id: i + 1, a: 1, b: 2, kind: 'rigid' })),
    );
    return directReject(f, 'rejected', 'capacity');
  });
  test('nonrigid and unrelated isolation', () => {
    const topology = [
      { id: 1, a: 1, b: 2, kind: 'rigid' },
      { id: 2, a: 2, b: 3, kind: 'articulated' },
      { id: 3, a: 1, b: 3, kind: 'inactive' },
    ];
    const f = directFixture([1, 2, 3], topology);
    const other = directFixture([1, 2, 3], topology, 3);
    other.registry = f.registry;
    const before = evaluate(other);
    require(before.kind === 'ok' && before.loads.length === 0, 'unrelated singleton');
    const r = directOk(f);
    f.capture.edges.push({ ...f.capture.edges[0], id: 2 });
    directReject(f, 'rejected', 'invalid');
    f.capture.edges[1].id = 3;
    directReject(f, 'rejected', 'invalid');
    require(equal(evaluate(other), before), 'unrelated group changed');
    return r;
  });
  test('capture and result isolation', () => {
    const f = directFixture();
    deepFreeze(f.capture);
    deepFreeze(f.registry);
    const before = JSON.stringify(f);
    const a = directOk(f),
      b = directOk(f);
    require(equal(a, b) && frozen(a) && frozen(b), 'value/freeze mismatch');
    require(a !== b &&
      a.reference !== b.reference &&
      a.loads !== b.loads &&
      a.loads[0] !== b.loads[0] &&
      a.loads[0].force !== b.loads[0].force &&
      a.loads[0].moment !== b.loads[0].moment, 'shared nested result');
    require(JSON.stringify(f) === before, 'input changed');
    const mutable = directFixture();
    const c = directOk(mutable),
      snapshot = JSON.stringify(c);
    mutable.capture.parts[1].required.force[1] = 999;
    mutable.capture.edges[0].anchor[0] = 9;
    mutable.capture.reference[0] = 2;
    require(JSON.stringify(c) === snapshot, 'caller mutation changed result');
    return a;
  });
  return {
    status: cases.length === 24 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
    observations,
  };
}

export function run() {
  const mathematical = runMathematical();
  const contracts = runContracts();
  const cases = [...mathematical.cases, ...contracts.cases];
  const failures = [...mathematical.failures, ...contracts.failures];
  return {
    status:
      mathematical.status === 'PASS' && contracts.status === 'PASS' && cases.length === 54
        ? 'PASS'
        : 'FAIL',
    cases,
    failures,
    mathematical,
    contracts,
  };
}
