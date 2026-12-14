// PH09 reference preparation only: authored observation traces, not a Game tick.
// 8.11 PHY-A18, 6.17.22, 6.21, Game flow P7/P8/P10/P11.
// Two-tick parallel-edge fixture from the causal break reference.
// Event names and revision tokens are local to the fixture, not public contracts.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const E = (tick, op, data) => ({ tick, op, data });
const initial = [11, 12, 13, 14, 21];
const groups1 = [[1, 2, 3], [4]],
  groups2 = [[1], [2, 3], [4]];
const first = [
  E(7, 'P7-evidence', { revision: 0, occurrence: 'a', target: 11 }),
  E(7, 'P7-plan', [11]),
  E(7, 'P8-apply', [11]),
  E(7, 'P8-graph', { revision: 1, edges: [12, 13, 14, 21], groups: groups1 }),
  E(7, 'P8-cleanup', true),
  E(7, 'P8-refresh', 1),
  E(7, 'P10-result', { removed: [11], revision: 1 }),
  E(7, 'P11-commit', { revision: 1, edges: [12, 13, 14, 21], groups: groups1 }),
  E(7, 'delivery', 'ok'),
];
const second = [
  E(8, 'P7-evidence', { revision: 1, occurrence: 'b', target: 12 }),
  E(8, 'P7-plan', [12]),
  E(8, 'P8-apply', [12]),
  E(8, 'P8-graph', { revision: 2, edges: [13, 14, 21], groups: groups2 }),
  E(8, 'P8-cleanup', true),
  E(8, 'P8-refresh', 2),
  E(8, 'P10-result', { removed: [12], revision: 2 }),
  E(8, 'P11-commit', { revision: 2, edges: [13, 14, 21], groups: groups2 }),
  E(8, 'delivery', 'ok'),
];
const cases = freeze([
  {
    name: 'two coherent ticks',
    trace: [...first, ...second],
    expected: {
      committedTick: 8,
      revision: 2,
      edges: [13, 14, 21],
      groups: groups2,
      commits: 2,
      faulted: false,
      deliveryFailures: 0,
    },
  },
  {
    name: 'precommit fault',
    trace: [...first, ...second.slice(0, 4), E(8, 'fault', 'integrity-uncertain')],
    expected: {
      committedTick: 7,
      revision: 1,
      edges: [12, 13, 14, 21],
      groups: groups1,
      commits: 1,
      faulted: true,
      deliveryFailures: 0,
    },
  },
  {
    name: 'postcommit delivery failure',
    trace: [...first.slice(0, -1), E(7, 'delivery', 'failed')],
    expected: {
      committedTick: 7,
      revision: 1,
      edges: [12, 13, 14, 21],
      groups: groups1,
      commits: 1,
      faulted: false,
      deliveryFailures: 1,
    },
  },
]);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clone = (x) => JSON.parse(JSON.stringify(x));
function inspectBoundary(trace) {
  if (!Array.isArray(trace) || trace.length === 0 || trace.length > 32) return null;
  let committedTick = 6,
    revision = 0,
    edges = [...initial],
    groups = groups1,
    commits = 0,
    faulted = false,
    deliveryFailures = 0;
  let phase = 0,
    working = null,
    deliveryPending = false;
  const seen = new Set();
  for (const e of trace) {
    if (faulted || !e || !Number.isSafeInteger(e.tick)) return null;
    const { tick, op, data } = e;
    if (op === 'delivery') {
      if (!deliveryPending || tick !== committedTick || !['ok', 'failed'].includes(data))
        return null;
      deliveryPending = false;
      if (data === 'failed') deliveryFailures++;
      continue;
    }
    if (deliveryPending || tick !== committedTick + 1 || tick > 8) return null;
    if (op === 'fault') {
      // Uncertain partial mutation stops the trace, never fabricates a commit.
      if (phase < 3 || data !== 'integrity-uncertain') return null;
      faulted = true;
      continue;
    }
    const target = tick === 7 ? 11 : 12,
      occurrence = tick === 7 ? 'a' : 'b';
    const nextEdges = edges.filter((id) => id !== target),
      nextGroups = tick === 7 ? groups1 : groups2;
    switch (phase) {
      case 0:
        if (
          op !== 'P7-evidence' ||
          !same(data, { revision, occurrence, target }) ||
          !edges.includes(target) ||
          seen.has(occurrence)
        )
          return null;
        seen.add(occurrence);
        phase = 1;
        break;
      case 1:
        if (op !== 'P7-plan' || !same(data, [target])) return null;
        phase = 2;
        break;
      case 2:
        if (op !== 'P8-apply' || !same(data, [target])) return null;
        phase = 3;
        break;
      case 3:
        if (
          op !== 'P8-graph' ||
          !same(data, { revision: revision + 1, edges: nextEdges, groups: nextGroups })
        )
          return null;
        working = clone(data);
        phase = 4;
        break;
      case 4:
        if (op !== 'P8-cleanup' || data !== true) return null;
        phase = 5;
        break;
      case 5:
        if (op !== 'P8-refresh' || data !== working.revision) return null;
        phase = 6;
        break;
      case 6:
        if (op !== 'P10-result' || !same(data, { removed: [target], revision: working.revision }))
          return null;
        phase = 7;
        break;
      case 7:
        if (op !== 'P11-commit' || !same(data, working)) return null;
        committedTick = tick;
        revision = working.revision;
        edges = working.edges;
        groups = working.groups;
        working = null;
        commits++;
        phase = 0;
        deliveryPending = true;
        break;
      default:
        return null;
    }
  }
  if (!faulted && (phase !== 0 || deliveryPending)) return null;
  return { committedTick, revision, edges, groups, commits, faulted, deliveryFailures };
}
function verifyConsequenceReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const c of cases) {
    const pre = JSON.stringify(c.trace);
    check(c.name, same(inspectBoundary(c.trace), c.expected));
    check(c.name + ':immutable observation', pre === JSON.stringify(c.trace));
  }
  const both = [...first, ...second];
  const bad = (name, t) => check('negative:' + name, inspectBoundary(t) === null);
  const omit = (t, i) => t.filter((_, j) => i !== j);
  const insert = (t, i, e) => [...t.slice(0, i), e, ...t.slice(i)];
  const change = (t, i, e) => t.map((v, j) => (j === i ? e : v));
  bad('duplicate damage application', insert(both, 3, first[2]));
  bad(
    'reevaluate inside P8',
    insert(both, 4, E(7, 'P7-evidence', { revision: 1, occurrence: 'b', target: 12 })),
  );
  bad(
    'same occurrence next tick',
    change(both, 9, E(8, 'P7-evidence', { revision: 1, occurrence: 'a', target: 12 })),
  );
  bad(
    'stale topology evidence',
    change(both, 9, E(8, 'P7-evidence', { revision: 0, occurrence: 'b', target: 12 })),
  );
  bad(
    'same tick second batch',
    both.map((e) => (e.tick === 8 ? { ...e, tick: 7 } : e)),
  );
  bad('unplanned removal', change(both, 2, E(7, 'P8-apply', [11, 12])));
  bad('missing P7 plan', omit(both, 1));
  bad(
    'split despite parallel path',
    change(both, 3, E(7, 'P8-graph', { revision: 1, edges: [12, 13, 14, 21], groups: groups2 })),
  );
  bad(
    'functional edge silently removed',
    change(both, 3, E(7, 'P8-graph', { revision: 1, edges: [12, 13, 14], groups: groups1 })),
  );
  bad(
    'articulated edge silently removed',
    change(both, 3, E(7, 'P8-graph', { revision: 1, edges: [12, 13, 21], groups: groups1 })),
  );
  bad(
    'surviving part deleted',
    change(both, 12, E(8, 'P8-graph', { revision: 2, edges: [13, 14, 21], groups: [[2, 3], [4]] })),
  );
  bad('cleanup failure ignored', change(both, 4, E(7, 'P8-cleanup', false)));
  bad('query refresh omitted', omit(both, 5));
  bad('stale query revision', change(both, 5, E(7, 'P8-refresh', 0)));
  bad('P10 result omitted', omit(both, 6));
  bad('premature publication', insert(both, 3, first[7]));
  bad('duplicate commit', insert(both, 8, first[7]));
  bad('delivery before commit', insert(both, 7, first[8]));
  bad(
    'partial graph publication',
    change(both, 7, E(7, 'P11-commit', { revision: 0, edges: initial, groups: groups1 })),
  );
  bad('continue after fault', [...cases[1].trace, ...second.slice(4)]);
  bad('fault relabels committed tick', [...cases[2].trace, E(7, 'fault', 'integrity-uncertain')]);
  bad('truncated private phase', first.slice(0, 4));
  return results;
}
export { cases, inspectBoundary, verifyConsequenceReference };
