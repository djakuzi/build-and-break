// PH05.2 qualification subject only; no production imports or exports.
const MAX = Number.MAX_SAFE_INTEGER;
const kinds = ['rigid', 'articulated', 'separate-fixed', 'inactive'];
const functionalKinds = ['energy', 'signal'];
const fields = ['ap', 'rp', 'ae', 're', 'ue', 'af', 'rf'];
const sorted = (xs) => [...xs].sort((a, b) => a - b);
const require = (condition, code = 'INVALID') => {
  if (!condition) throw Error(code);
};
const id = (x) => Number.isSafeInteger(x) && x > 0;
const record = (x, keys) =>
  x !== null &&
  typeof x === 'object' &&
  !Array.isArray(x) &&
  Object.keys(x).length === keys.length &&
  keys.every((k) => Object.hasOwn(x, k));
function freeze(x) {
  if (x !== null && typeof x === 'object') {
    for (const v of Object.values(x)) freeze(v);
    Object.freeze(x);
  }
  return x;
}
export function empty(seeds = {}) {
  require(seeds !== null && typeof seeds === 'object' && !Array.isArray(seeds));
  const high = { part: 0, physical: 0, functional: 0, group: 0 };
  for (const [k, v] of Object.entries(seeds)) {
    require(Object.hasOwn(high, k) && Number.isSafeInteger(v) && v >= 0);
    high[k] = v;
  }
  return freeze({ parts: [], physical: [], functional: [], groups: [], high, revision: 0 });
}
function allocate(high, key) {
  require(high[key] < MAX, 'EXHAUSTED');
  return ++high[key];
}
function additions(items, existing, high, key, getId) {
  const values = items.map(getId);
  require(values.every(id) && new Set(values).size === values.length);
  if (values.length) require(high[key] < MAX, 'EXHAUSTED');
  for (const i of values) require(i > high[key] && !existing.has(i));
  for (const i of sorted(values)) high[key] = i;
}
function removals(items, existing) {
  require(
    items.every(id) && new Set(items).size === items.length && items.every((i) => existing.has(i)),
  );
}
function edge(x, allowed) {
  require(
    record(x, ['id', 'a', 'b', 'kind']) &&
      id(x.id) &&
      id(x.a) &&
      id(x.b) &&
      x.a !== x.b &&
      allowed.includes(x.kind),
  );
  return { id: x.id, a: x.a, b: x.b, kind: x.kind };
}
function adjacency(parts, edges) {
  const index = new Map(parts.map((p) => [p, new Set()]));
  const byId = new Map(edges.map((e) => [e.id, e]));
  for (const e of edges) {
    index.get(e.a).add(e.id);
    index.get(e.b).add(e.id);
  }
  return { index, byId };
}
function neighbors(index, p) {
  const out = [];
  for (const i of index.index.get(p) ?? []) {
    const e = index.byId.get(i);
    if (e.kind === 'rigid') out.push(e.a === p ? e.b : e.a);
  }
  return out;
}
function partition(parts, next) {
  const seen = new Set(),
    groups = [];
  for (const p of sorted(parts)) {
    if (seen.has(p)) continue;
    const stack = [p],
      members = [];
    seen.add(p);
    while (stack.length) {
      const current = stack.pop();
      members.push(current);
      for (const v of next(current))
        if (!seen.has(v)) {
          seen.add(v);
          stack.push(v);
        }
    }
    groups.push(sorted(members));
  }
  return { groups, visits: seen.size };
}
export function apply(state, delta = {}) {
  require(
    delta !== null &&
      typeof delta === 'object' &&
      !Array.isArray(delta) &&
      Object.keys(delta).every((k) => fields.includes(k)),
  );
  const d = Object.fromEntries(fields.map((k) => [k, Object.hasOwn(delta, k) ? delta[k] : []]));
  require(Object.values(d).every(Array.isArray));
  require(Object.values(d).reduce((n, a) => n + a.length, 0) <= 128, 'CAPACITY');
  const parts = new Set(state.parts),
    physical = new Map(state.physical.map((e) => [e.id, e])),
    functional = new Map(state.functional.map((e) => [e.id, e])),
    high = { ...state.high };
  const ae = d.ae.map((e) => edge(e, kinds)),
    af = d.af.map((e) => edge(e, functionalKinds));
  require(d.ue.every((e) => record(e, ['id', 'kind']) && id(e.id) && kinds.includes(e.kind)));
  require(new Set(d.ue.map((e) => e.id)).size === d.ue.length);
  removals(d.rp, parts);
  removals(d.re, physical);
  removals(d.rf, functional);
  require(d.ue.every((e) => physical.has(e.id) && !d.re.includes(e.id)));
  additions(d.ap, parts, high, 'part', (x) => x);
  additions(ae, physical, high, 'physical', (e) => e.id);
  additions(af, functional, high, 'functional', (e) => e.id);
  require(parts.size - d.rp.length + d.ap.length <= 32 &&
    physical.size - d.re.length + ae.length <= 96 &&
    functional.size - d.rf.length + af.length <= 64, 'CAPACITY');
  const seeds = new Set([...d.ap, ...d.rp]);
  const seed = (e) => {
    if (e.kind === 'rigid') {
      seeds.add(e.a);
      seeds.add(e.b);
    }
  };
  for (const p of d.rp) parts.delete(p);
  for (const p of d.ap) parts.add(p);
  for (const i of d.re) {
    seed(physical.get(i));
    physical.delete(i);
  }
  for (const e of ae) {
    seed(e);
    physical.set(e.id, e);
  }
  let updated = 0;
  for (const u of d.ue) {
    const old = physical.get(u.id);
    if (old.kind !== u.kind) {
      const e = { ...old, kind: u.kind };
      seed(old);
      seed(e);
      physical.set(e.id, e);
      updated++;
    }
  }
  for (const i of d.rf) functional.delete(i);
  for (const e of af) functional.set(e.id, e);
  const phys = [...physical.values()].sort((a, b) => a.id - b.id),
    func = [...functional.values()].sort((a, b) => a.id - b.id);
  require([...phys, ...func].every((e) => parts.has(e.a) && parts.has(e.b)));
  const changed =
    d.ap.length + d.rp.length + d.re.length + ae.length + updated + d.rf.length + af.length > 0;
  require(!changed || state.revision < MAX, 'EXHAUSTED');
  const oldByPart = new Map();
  for (const g of state.groups) for (const p of g.members) oldByPart.set(p, g);
  const index = adjacency([...parts], phys),
    closure = new Set(seeds),
    pending = [...seeds];
  const include = (p) => {
    if (!closure.has(p)) {
      closure.add(p);
      pending.push(p);
    }
  };
  for (let i = 0; i < pending.length; i++) {
    const p = pending[i];
    for (const member of oldByPart.get(p)?.members ?? []) include(member);
    for (const v of neighbors(index, p)) include(v);
  }
  const affectedOld = sorted(state.parts.filter((p) => closure.has(p)));
  const affectedFinal = sorted([...parts].filter((p) => closure.has(p)));
  const local = partition(affectedFinal, (p) => neighbors(index, p));
  const priorByMembers = new Map(state.groups.map((g) => [g.members.join(','), g]));
  const groups = state.groups.filter((g) => !g.members.some((p) => closure.has(p)));
  for (const members of local.groups) {
    const old = priorByMembers.get(members.join(','));
    groups.push(
      old ?? {
        id: allocate(high, 'group'),
        representationRevision: 1,
        members,
        reference: members[0],
      },
    );
  }
  groups.sort((a, b) => a.members[0] - b.members[0]);
  const groupByPart = new Map();
  for (const g of groups) for (const p of g.members) groupByPart.set(p, g.id);
  const quotient = [];
  for (const e of phys)
    if (e.kind === 'articulated' || e.kind === 'separate-fixed') {
      const a = groupByPart.get(e.a),
        b = groupByPart.get(e.b);
      require(a !== b, 'INTERNAL_CONSTRAINT');
      quotient.push({ id: e.id, a, b, kind: e.kind });
    }
  const groupIds = groups.map((g) => g.id);
  const qi = adjacency(
    groupIds,
    quotient.map((e) => ({ ...e, kind: 'rigid' })),
  );
  const assemblies = partition(groupIds, (p) => neighbors(qi, p)).groups;
  const oldIds = new Set(state.groups.map((g) => g.id)),
    newIds = new Set(groupIds);
  return freeze({
    state: {
      parts: sorted(parts),
      physical: phys,
      functional: func,
      groups,
      high,
      revision: state.revision + (changed ? 1 : 0),
    },
    affectedOld,
    affectedFinal,
    visited: local.visits,
    retained: sorted(groupIds.filter((i) => oldIds.has(i))),
    retired: sorted([...oldIds].filter((i) => !newIds.has(i))),
    created: sorted(groupIds.filter((i) => !oldIds.has(i))),
    quotient,
    assemblies,
  });
}
