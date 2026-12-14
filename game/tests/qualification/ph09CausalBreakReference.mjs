// PH09 reference preparation only: no production Damage, Engine or P11 execution.
// 8.11 PHY-A18, 6.17.22, 6.21. Damage owns condition; Construction owns topology.
// Fixture-only threshold 50 N and integrity decrement 1/2, not gameplay balance.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const nodes = [1, 2, 3, 4];
const graph = [
  { id: 11, a: 1, b: 2, kind: 'rigid', condition: 0.5 },
  { id: 12, a: 1, b: 2, kind: 'rigid', condition: 0.5 },
  { id: 13, a: 2, b: 3, kind: 'rigid', condition: 1 },
  { id: 14, a: 3, b: 4, kind: 'articulated', condition: 1 },
  { id: 21, a: 1, b: 4, kind: 'functional', condition: 1 },
];
const evidence = (target, occurrence, force, substep = 0, quality = 'supported') => ({
  target,
  occurrence,
  channel: 'load',
  tick: 7,
  substep,
  quality,
  force,
  unit: 'N',
});
const cases = freeze([
  {
    name: 'below threshold',
    input: [evidence(11, 'a', 20)],
    expected: { status: 'coherent', effects: [], removed: [], groups: [[1, 2, 3], [4]] },
  },
  {
    name: 'parallel path retained',
    input: [evidence(11, 'a', 80)],
    expected: {
      status: 'coherent',
      effects: [[11, 'a', 0]],
      removed: [11],
      groups: [[1, 2, 3], [4]],
    },
  },
  {
    name: 'same occurrence copied',
    input: [evidence(11, 'a', 80), evidence(11, 'a', 80)],
    expected: {
      status: 'coherent',
      effects: [[11, 'a', 0]],
      removed: [11],
      groups: [[1, 2, 3], [4]],
    },
  },
  {
    name: 'same occurrence repeated across substeps',
    input: [evidence(13, 'a', 80, 0), evidence(13, 'a', 80, 1), evidence(13, 'a', 80, 3)],
    expected: {
      status: 'coherent',
      effects: [[13, 'a', 0.5]],
      removed: [],
      groups: [[1, 2, 3], [4]],
    },
  },
  {
    name: 'same cause distinct targets',
    input: [evidence(11, 'a', 80), evidence(12, 'a', 80)],
    expected: {
      status: 'coherent',
      effects: [
        [11, 'a', 0],
        [12, 'a', 0],
      ],
      removed: [11, 12],
      groups: [[1], [2, 3], [4]],
    },
  },
  {
    name: 'two distinct occurrences',
    input: [evidence(13, 'a', 80), evidence(13, 'b', 80)],
    expected: {
      status: 'coherent',
      effects: [
        [13, 'a', 0.5],
        [13, 'b', 0],
      ],
      removed: [13],
      groups: [[1, 2], [3], [4]],
    },
  },
  {
    name: 'final batch independent of evidence order',
    input: [evidence(12, 'b', 80), evidence(11, 'a', 80), evidence(12, 'b', 80)],
    expected: {
      status: 'coherent',
      effects: [
        [11, 'a', 0],
        [12, 'b', 0],
      ],
      removed: [11, 12],
      groups: [[1], [2, 3], [4]],
    },
  },
  {
    name: 'unsupported evidence not safe zero',
    input: [evidence(11, 'a', 0, 0, 'unsupported')],
    expected: { status: 'unresolved' },
  },
  {
    name: 'uncertain evidence not safe zero',
    input: [evidence(11, 'a', 0, 0, 'uncertain')],
    expected: { status: 'unresolved' },
  },
  {
    name: 'nonfinite observation',
    input: [evidence(11, 'a', NaN)],
    expected: { status: 'unresolved' },
  },
  {
    name: 'conflicting repeated occurrence',
    input: [evidence(11, 'a', 80), evidence(11, 'a', 20)],
    expected: { status: 'unresolved' },
  },
  { name: 'stale target', input: [evidence(99, 'a', 80)], expected: { status: 'unresolved' } },
  {
    name: 'unsupported unit',
    input: [{ ...evidence(11, 'a', 80), unit: 'N*s' }],
    expected: { status: 'unresolved' },
  },
]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const canonical = (x) =>
  JSON.stringify(x, (_, v) =>
    typeof v === 'number' && !Number.isFinite(v) ? { $nonfinite: String(v) } : v,
  );
// Independent exhaustive reachability: final rigid graph only, not the existing Game graph code.
function groups(removed) {
  const reach = nodes.map((a) =>
    nodes.map(
      (b) =>
        a === b ||
        graph.some(
          (e) =>
            e.kind === 'rigid' &&
            !removed.includes(e.id) &&
            ((e.a === a && e.b === b) || (e.a === b && e.b === a)),
        ),
    ),
  );
  for (let k = 0; k < nodes.length; k++)
    for (let i = 0; i < nodes.length; i++)
      for (let j = 0; j < nodes.length; j++)
        reach[i][j] = reach[i][j] || (reach[i][k] && reach[k][j]);
  return nodes.flatMap((_, i) =>
    reach[i].slice(0, i).some(Boolean) ? [] : [nodes.filter((_, j) => reach[i][j])],
  );
}
// This reconciles only the authored finite scalar evidence fixtures.
// Unresolved means no positive reference verdict, not a new global damage/fault policy.
function evaluateReference(input) {
  const unique = new Map();
  for (const e of input) {
    if (
      !graph.some((g) => g.id === e.target && g.kind === 'rigid') ||
      e.quality !== 'supported' ||
      e.unit !== 'N' ||
      !Number.isFinite(e.force) ||
      e.force < 0 ||
      e.tick !== 7 ||
      e.channel !== 'load'
    )
      return { status: 'unresolved' };
    const key = JSON.stringify([e.tick, e.channel, e.target, e.occurrence]);
    if (unique.has(key) && unique.get(key).force !== e.force) return { status: 'unresolved' };
    unique.set(key, e);
  }
  const condition = new Map(graph.map((g) => [g.id, g.condition])),
    effects = [];
  const ordered = [...unique.values()].sort(
    (a, b) =>
      a.target - b.target ||
      (a.occurrence < b.occurrence ? -1 : a.occurrence > b.occurrence ? 1 : 0),
  );
  for (const e of ordered) {
    if (e.force <= 50) continue;
    const before = condition.get(e.target);
    if (before === 0) continue;
    const after = Math.max(0, before - 0.5);
    condition.set(e.target, after);
    effects.push([e.target, e.occurrence, after]);
  }
  const removed = graph.filter((g) => condition.get(g.id) === 0).map((g) => g.id);
  return { status: 'coherent', effects, removed, groups: groups(removed) };
}
function verifyCausalBreakReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const c of cases) {
    const pre = canonical(c.input),
      actual = evaluateReference(c.input);
    check(c.name, same(actual, c.expected));
    check(c.name + ':immutable input', canonical(c.input) === pre);
    if (c.expected.status === 'coherent') {
      check(
        c.name + ':permutation invariance',
        same(evaluateReference([...c.input].reverse()), c.expected),
      );
      check(
        c.name + ':all surviving parts',
        same(
          actual.groups.flat().sort((a, b) => a - b),
          nodes,
        ),
      );
      check(
        c.name + ':functional/articulated retained',
        !actual.removed.includes(14) && !actual.removed.includes(21),
      );
    }
  }
  check(
    'negative:single removed parallel edge does not split',
    same(groups([11]), [[1, 2, 3], [4]]),
  );
  check('negative:both parallel edges split', same(groups([11, 12]), [[1], [2, 3], [4]]));
  check('negative:nonrigid edges cannot union', same(groups([11, 12, 13]), [[1], [2], [3], [4]]));
  check(
    'negative:duplicate occurrence differs from distinct occurrence',
    !same(evaluateReference(cases[3].input), evaluateReference(cases[5].input)),
  );
  return results;
}
export { cases, evaluateReference, verifyCausalBreakReference };
