// PH08.2B: synthetic residual model only. No native observation or production authority.
const zero = () => [0, 0, 0];
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, s) => a.map((v) => v * s);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (v) => Math.hypot(...v);
const vector = (v) =>
  Array.isArray(v) && v.length === 3 && [0, 1, 2].every((i) => Number.isFinite(v[i]));
const bounded = (v, max) => vector(v) && v.every((x) => Math.abs(x) <= max);
const id = (v) => Number.isSafeInteger(v) && v > 0;
const revision = (v) => Number.isSafeInteger(v) && v >= 0;
const scale = (v) => Number.isFinite(v) && v >= 1e-6 && v <= 1e4;
const failure = (kind, reason) => Object.freeze({ kind, reason });
const byId = (a, b) => a.id - b.id;
const matrix = (rows, cols) => Array.from({ length: rows }, () => new Float64Array(cols));

function prepare(input) {
  if (
    !input ||
    !Array.isArray(input.parts) ||
    !Array.isArray(input.edges) ||
    input.parts.length < 1 ||
    input.parts.length > 16 ||
    input.edges.length > 32 ||
    !vector(input.reference) ||
    !Number.isFinite(input.dt) ||
    input.dt <= 0 ||
    input.dt > 1 ||
    !revision(input.graphRevision) ||
    !revision(input.evidenceRevision) ||
    typeof input.complete !== 'boolean' ||
    typeof input.dof !== 'string'
  )
    return failure('invalid', 'shape');
  const parts = [];
  const indices = new Map();
  for (const p of input.parts) {
    if (!p || !id(p.id) || indices.has(p.id) || !bounded(p.force, 1e4) || !bounded(p.moment, 1e4))
      return failure('invalid', 'part');
    indices.set(p.id, -1);
    parts.push({ id: p.id, force: [...p.force], moment: [...p.moment] });
  }
  parts.sort(byId);
  parts.forEach((p, i) => indices.set(p.id, i));
  const edges = [];
  const seen = new Set();
  for (const e of input.edges) {
    if (
      !e ||
      !id(e.id) ||
      seen.has(e.id) ||
      !indices.has(e.a) ||
      !indices.has(e.b) ||
      e.a === e.b ||
      e.kind !== 'rigid' ||
      !vector(e.anchor) ||
      !scale(e.forceScale) ||
      !scale(e.momentScale)
    )
      return failure('invalid', 'edge');
    const r = sub(e.anchor, input.reference);
    if (!bounded(r, 10)) return failure('invalid', 'anchor');
    seen.add(e.id);
    edges.push({
      id: e.id,
      a: indices.get(e.a),
      b: indices.get(e.b),
      r,
      forceScale: e.forceScale,
      momentScale: e.momentScale,
    });
  }
  edges.sort(byId);
  const adj = parts.map(() => []);
  edges.forEach((e, i) => {
    adj[e.a].push({ neighbor: e.b, edge: i });
    adj[e.b].push({ neighbor: e.a, edge: i });
  });
  const order = [0];
  const parents = parts.map(() => null);
  const visited = new Set(order);
  for (let i = 0; i < order.length; i++) {
    const current = order[i];
    for (const link of adj[current]) {
      if (visited.has(link.neighbor)) continue;
      visited.add(link.neighbor);
      parents[link.neighbor] = { parent: current, edge: link.edge };
      order.push(link.neighbor);
    }
  }
  if (order.length !== parts.length) return failure('invalid', 'disconnected');
  if (!input.complete) return failure('uncertain', 'coverage');
  if (input.graphRevision !== input.evidenceRevision) return failure('uncertain', 'revision');
  if (input.dof !== 'full6') return failure('uncertain', 'dof');
  const totalF = parts.reduce((s, p) => add(s, p.force), zero());
  const totalM = parts.reduce((s, p) => add(s, p.moment), zero());
  if (norm(totalF) > 0.001 || norm(totalM) > 0.001) return failure('uncertain', 'balance');
  return { kind: 'prepared', parts, edges, order, parents };
}

function tree({ parts, edges, order, parents }) {
  const sums = parts.map((p) => ({ force: [...p.force], moment: [...p.moment] }));
  const loads = Array(edges.length);
  for (let i = order.length - 1; i > 0; i--) {
    const child = order[i];
    const { parent, edge } = parents[child];
    const e = edges[edge];
    const s = sums[child];
    const sign = e.b === child ? 1 : -1;
    loads[edge] = {
      id: e.id,
      force: mul(s.force, sign),
      moment: mul(sub(s.moment, cross(e.r, s.force)), sign),
    };
    sums[parent].force = add(sums[parent].force, s.force);
    sums[parent].moment = add(sums[parent].moment, s.moment);
  }
  return loads;
}

function cycle({ parts, edges }) {
  const rows = 6 * (parts.length - 1);
  const cols = 6 * edges.length;
  const a = matrix(rows, cols);
  for (let j = 0; j < edges.length; j++) {
    const e = edges[j];
    for (let k = 0; k < 6; k++) {
      const f = zero();
      let m = zero();
      if (k < 3) {
        f[k] = e.forceScale;
        m = cross(e.r, f);
      } else {
        m[k - 3] = e.momentScale;
      }
      const wrench = [...f, ...m];
      for (const [part, sign] of [
        [e.a, -1],
        [e.b, 1],
      ]) {
        if (part === 0) continue;
        for (let l = 0; l < 6; l++) a[(part - 1) * 6 + l][j * 6 + k] = sign * wrench[l];
      }
    }
  }
  const g = matrix(rows, rows);
  let largestDiagonal = 0;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0;
      for (let k = 0; k < cols; k++) sum += a[i][k] * a[j][k];
      g[i][j] = g[j][i] = sum;
    }
    largestDiagonal = Math.max(largestDiagonal, g[i][i]);
  }
  if (!Number.isFinite(largestDiagonal) || largestDiagonal <= 0) return null;
  const l = matrix(rows, rows);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j <= i; j++) {
      let value = g[i][j];
      for (let k = 0; k < j; k++) value -= l[i][k] * l[j][k];
      if (!Number.isFinite(value)) return null;
      if (i === j) {
        if (value <= 1e-12 * largestDiagonal) return null;
        l[i][j] = Math.sqrt(value);
      } else l[i][j] = value / l[j][j];
    }
  }
  const rhs = parts.slice(1).flatMap((p) => [...p.force, ...p.moment]);
  const z = new Float64Array(rows);
  const lambda = new Float64Array(rows);
  for (let i = 0; i < rows; i++) {
    let v = rhs[i];
    for (let j = 0; j < i; j++) v -= l[i][j] * z[j];
    z[i] = v / l[i][i];
  }
  for (let i = rows - 1; i >= 0; i--) {
    let v = z[i];
    for (let j = i + 1; j < rows; j++) v -= l[j][i] * lambda[j];
    lambda[i] = v / l[i][i];
  }
  const y = new Float64Array(cols);
  for (let j = 0; j < cols; j++) {
    for (let i = 0; i < rows; i++) y[j] += a[i][j] * lambda[i];
  }
  return edges.map((e, i) => ({
    id: e.id,
    force: mul(Array.from(y.slice(6 * i, 6 * i + 3)), e.forceScale),
    moment: mul(Array.from(y.slice(6 * i + 3, 6 * i + 6)), e.momentScale),
  }));
}

function certify({ parts, edges }, loads, method) {
  const balance = parts.map(() => ({ force: zero(), moment: zero() }));
  let objective = 0;
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const load = loads[i];
    if (!vector(load.force) || !vector(load.moment)) return failure('uncertain', 'numerical');
    const m = add(load.moment, cross(e.r, load.force));
    for (const [part, sign] of [
      [e.a, -1],
      [e.b, 1],
    ]) {
      balance[part].force = add(balance[part].force, mul(load.force, sign));
      balance[part].moment = add(balance[part].moment, mul(m, sign));
    }
    for (const f of load.force) objective += (f / e.forceScale) ** 2;
    for (const m0 of load.moment) objective += (m0 / e.momentScale) ** 2;
  }
  if (!Number.isFinite(objective)) return failure('uncertain', 'numerical');
  let maxForceResidual = 0;
  let maxMomentResidual = 0;
  for (let i = 0; i < parts.length; i++) {
    const f = norm(sub(balance[i].force, parts[i].force));
    const m = norm(sub(balance[i].moment, parts[i].moment));
    if (
      !Number.isFinite(f) ||
      !Number.isFinite(m) ||
      f > 0.001 + 0.01 * norm(parts[i].force) ||
      m > 0.001 + 0.01 * norm(parts[i].moment)
    )
      return failure('uncertain', 'residual');
    maxForceResidual = Math.max(maxForceResidual, f);
    maxMomentResidual = Math.max(maxMomentResidual, m);
  }
  return Object.freeze({
    kind: 'ok',
    method,
    loads: Object.freeze(
      loads.map((load) =>
        Object.freeze({
          id: load.id,
          force: Object.freeze(load.force),
          moment: Object.freeze(load.moment),
        }),
      ),
    ),
    objective,
    maxForceResidual,
    maxMomentResidual,
  });
}

export function solveLoadModel(input) {
  const data = prepare(input);
  if (data.kind !== 'prepared') return data;
  const method = data.edges.length === data.parts.length - 1 ? 'tree' : 'cycle';
  const loads = method === 'tree' ? tree(data) : cycle(data);
  if (!loads) return failure('uncertain', 'conditioning');
  return certify(data, loads, method);
}
