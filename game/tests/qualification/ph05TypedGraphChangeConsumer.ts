import { createStructuralGraph } from '../../src/construction/graph/structuralGraph';
import { findRigidComponents } from '../../src/construction/graph/findRigidComponents';
import { prepareGraphChange } from '../../src/construction/graph/prepareGraphChange';
import type {
  iStructuralEdge,
  iStructuralGraph,
  tStructuralEdgeKind,
} from '../../src/construction/graph/structuralGraph.types';
import type {
  iGraphEdgeUpdate,
  tRigidComponents,
} from '../../src/construction/graph/graphChange.types';

interface iDelta {
  addedPartIds: number[];
  removedPartIds: number[];
  addedEdges: iStructuralEdge[];
  removedEdgeIds: number[];
  updatedEdges: iGraphEdgeUpdate[];
}
const bounds = { maxParts: 32, maxEdges: 96, maxEdits: 128 };
const delta = (d: Partial<iDelta> = {}): iDelta => ({
  addedPartIds: [],
  removedPartIds: [],
  addedEdges: [],
  removedEdgeIds: [],
  updatedEdges: [],
  ...d,
});
const edge = (
  id: number,
  a: number,
  b: number,
  kind: tStructuralEdgeKind = 'rigid',
): iStructuralEdge => ({ id, a, b, kind });
const sort = (items: Iterable<number>) => [...items].sort((a, b) => a - b);
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function ensure(ok: unknown, label: string): asserts ok {
  if (!ok) throw Error(label);
}
function frozen(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return true;
  return Object.isFrozen(value) && Object.values(value).every(frozen);
}
// Independent whole-edge-list BFS, also used on the union of old/final rigid edges.
function bfs(parts: readonly number[], edges: readonly { a: number; b: number }[]): number[][] {
  const remaining = new Set(parts);
  const groups: number[][] = [];
  while (remaining.size) {
    const start = Math.min(...remaining),
      queue = [start];
    remaining.delete(start);
    for (const p of queue)
      for (const e of edges) {
        const next = e.a === p ? e.b : e.b === p ? e.a : null;
        if (next !== null && remaining.delete(next)) queue.push(next);
      }
    groups.push(sort(queue));
  }
  return groups;
}
const rigid = (edges: readonly iStructuralEdge[]) => edges.filter((e) => e.kind === 'rigid');
function initial(parts: number[], edges: iStructuralEdge[] = []) {
  const result = createStructuralGraph(
    { partIds: parts, edges },
    { maxParts: bounds.maxParts, maxEdges: bounds.maxEdges },
  );
  ensure(result.kind === 'ok', 'initial graph rejected');
  const components = findRigidComponents(result.graph);
  ensure(eq(components, bfs(parts, rigid(edges))), 'initial independent BFS');
  return { graph: result.graph, components };
}
function reference(graph: iStructuralGraph, d: iDelta) {
  const old = graph.topology;
  const parts = sort(
    old.partIds.filter((p) => !d.removedPartIds.includes(p)).concat(d.addedPartIds),
  );
  const edges = old.edges
    .filter((e) => !d.removedEdgeIds.includes(e.id))
    .map((e) => ({ ...e, kind: d.updatedEdges.find((u) => u.id === e.id)?.kind ?? e.kind }))
    .concat(d.addedEdges)
    .sort((a, b) => a.id - b.id);
  const oldRigid = rigid(old.edges),
    newRigid = rigid(edges);
  const groups = bfs(parts, newRigid),
    oldGroups = bfs(old.partIds, oldRigid);
  const seeds = new Set([...d.addedPartIds, ...d.removedPartIds]);
  for (const [left, right] of [
    [oldRigid, newRigid],
    [newRigid, oldRigid],
  ] as const) {
    for (const e of left)
      if (!right.some((f) => eq(e, f))) {
        seeds.add(e.a);
        seeds.add(e.b);
      }
  }
  const closure = bfs(sort(new Set([...old.partIds, ...parts])), oldRigid.concat(newRigid))
    .filter((c) => c.some((p) => seeds.has(p)))
    .flat();
  const affectedOld = old.partIds.filter((p) => closure.includes(p)),
    affectedFinal = parts.filter((p) => closure.includes(p));
  const label = (part: number) => {
    const first = groups.find((g) => g.includes(part))?.[0];
    ensure(first !== undefined, 'oracle missing member');
    return first;
  };
  const quotient = edges
    .filter((e) => e.kind === 'articulated' || e.kind === 'separate-fixed')
    .map((e) => ({ id: e.id, a: label(e.a), b: label(e.b), kind: e.kind }));
  ensure(
    quotient.every((e) => e.a !== e.b),
    'invalid oracle constraint',
  );
  const labels = groups.map((g) => {
    const first = g[0];
    ensure(first !== undefined, 'oracle empty group');
    return first;
  });
  return {
    topology: { partIds: parts, edges },
    components: groups,
    affectedOldPartIds: affectedOld,
    affectedFinalPartIds: affectedFinal,
    visitedPartCount: affectedFinal.length,
    retainedComponentMembers: groups.filter((g) => oldGroups.some((o) => eq(g, o))),
    changed: !eq(old, { partIds: parts, edges }),
    articulatedGraph: { edges: quotient, assemblies: bfs(labels, quotient) },
  };
}
export function run() {
  const cases: { name: string; pass: boolean }[] = [],
    failures: { name: string; error: string }[] = [];
  const observations = {
    exhaustive: 0,
    seeded: 0,
    named: 0,
    negative: 0,
    invariant: 0,
    exhaustiveNoop: 0,
    seededNoop: 0,
    maxAffected: 0,
    seed: 0x5eed0501,
  };
  type tCategory = 'exhaustive' | 'seeded' | 'named' | 'negative' | 'invariant';
  function test(name: string, category: tCategory, fn: () => void) {
    observations[category]++;
    try {
      fn();
      cases.push({ name, pass: true });
    } catch (e) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(e) });
    }
  }
  function accepted(s: { graph: iStructuralGraph; components: tRigidComponents }, d: iDelta) {
    const before = JSON.stringify(s),
      input = JSON.stringify(d),
      r = prepareGraphChange(s.graph, s.components, d, bounds);
    ensure(r.kind === 'ok', 'unexpected reject ' + JSON.stringify(r));
    const actual = {
      topology: r.graph.topology,
      components: r.components,
      affectedOldPartIds: r.affectedOldPartIds,
      affectedFinalPartIds: r.affectedFinalPartIds,
      visitedPartCount: r.visitedPartCount,
      retainedComponentMembers: r.retainedComponentMembers,
      changed: r.changed,
      articulatedGraph: r.articulatedGraph,
    };
    ensure(
      eq(actual, reference(s.graph, d)),
      'independent final/closure/quotient mismatch ' + JSON.stringify(d),
    );
    for (const g of r.components) {
      const old = s.components.find((o) => eq(o, g));
      ensure(
        old
          ? old === g && r.retainedComponentMembers.includes(g)
          : !r.retainedComponentMembers.includes(g),
        'retained array identity',
      );
    }
    for (const p of r.graph.topology.partIds)
      ensure(
        eq(
          r.graph.readIncidentEdges(p),
          r.graph.topology.edges.filter((e) => e.a === p || e.b === p),
        ),
        'candidate incidence',
      );
    ensure(
      frozen(r) && JSON.stringify(s) === before && JSON.stringify(d) === input,
      'mutation/freeze',
    );
    observations.maxAffected = Math.max(observations.maxAffected, r.visitedPartCount);
    return r;
  }
  function reject(
    s: { graph: iStructuralGraph; components: tRigidComponents },
    d: unknown,
    limits: unknown = bounds,
    reason = 'invalid',
  ) {
    const before = JSON.stringify(s),
      input = JSON.stringify(d),
      limit = JSON.stringify(limits);
    const result = prepareGraphChange(s.graph, s.components, d, limits);
    ensure(
      result.kind === 'rejected' && result.reason === reason && frozen(result),
      'expected ' + reason + ' got ' + JSON.stringify(result),
    );
    ensure(
      JSON.stringify(s) === before &&
        JSON.stringify(d) === input &&
        JSON.stringify(limits) === limit,
      'rejection mutation',
    );
    ensure(!accepted(s, delta()).changed, 'valid no-op after rejection');
  }
  const pairs = [
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ] as const;
  for (let from = 0; from < 64; from++)
    for (let to = 0; to < 64; to++)
      test('exhaustive ' + from + '/' + to, 'exhaustive', () => {
        let next = 0;
        const start = pairs.flatMap(([a, b], i) => (from & (1 << i) ? [edge(++next, a, b)] : []));
        const s = initial([1, 2, 3, 4], start);
        const removed = start
          .filter((e) => !(to & (1 << pairs.findIndex(([a, b]) => a === e.a && b === e.b))))
          .map((e) => e.id);
        const added = pairs.flatMap(([a, b], i) =>
          to & (1 << i) && !(from & (1 << i)) ? [edge(++next, a, b)] : [],
        );
        const r = accepted(s, delta({ removedEdgeIds: removed, addedEdges: added }));
        if (from === to) {
          ensure(!r.changed && r.visitedPartCount === 0, 'no-op');
          observations.exhaustiveNoop++;
        }
      });
  const slots: readonly (readonly [number, number, tStructuralEdgeKind])[] = [
    [1, 2, 'rigid'],
    [1, 2, 'rigid'],
    [2, 3, 'rigid'],
    [3, 4, 'rigid'],
    [4, 5, 'rigid'],
    [5, 6, 'inactive'],
    [7, 8, 'rigid'],
    [8, 9, 'rigid'],
    [9, 10, 'rigid'],
    [11, 12, 'rigid'],
    [2, 8, 'articulated'],
    [3, 9, 'separate-fixed'],
  ];
  const bit = () => {
    observations.seed = (Math.imul(observations.seed, 1664525) + 1013904223) >>> 0;
    return observations.seed >>> 31;
  };
  for (let i = 0; i < 256; i++)
    test('seeded ' + i, 'seeded', () => {
      let high = 0;
      const start: iStructuralEdge[] = [],
        removed: number[] = [],
        added: (readonly [number, number, tStructuralEdgeKind])[] = [];
      for (const slot of slots) {
        const [a, b, k] = slot,
          x = bit(),
          y = bit();
        if (x) {
          const id = ++high;
          start.push(edge(id, a, b, k));
          if (!y) removed.push(id);
        } else if (y) added.push(slot);
      }
      const s = initial(
        Array.from({ length: 12 }, (_, j) => j + 1),
        start,
      );
      const r = accepted(
        s,
        delta({
          removedEdgeIds: removed,
          addedEdges: added.map(([a, b, k]) => edge(++high, a, b, k)),
        }),
      );
      if (!r.changed) observations.seededNoop++;
    });
  const named = (name: string, fn: () => void) => test(name, 'named', fn);
  named('empty add remove singleton', () => {
    const r = accepted(initial([]), delta({ addedPartIds: [1] }));
    ensure(eq(r.components, [[1]]), 'singleton');
    ensure(eq(accepted(r, delta({ removedPartIds: [1] })).components, []), 'empty');
  });
  named('triangle alternate then bridge', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3), edge(3, 1, 3)]);
    const r = accepted(s, delta({ removedEdgeIds: [3] }));
    ensure(r.components[0] === s.components[0] && r.visitedPartCount === 3, 'alternate');
    ensure(eq(accepted(r, delta({ removedEdgeIds: [2] })).components, [[1, 2], [3]]), 'bridge');
  });
  named('parallel first last', () => {
    const s = initial([1, 2], [edge(1, 1, 2), edge(2, 1, 2)]);
    const r = accepted(s, delta({ removedEdgeIds: [1] }));
    ensure(r.components[0] === s.components[0], 'parallel');
    ensure(eq(accepted(r, delta({ removedEdgeIds: [2] })).components, [[1], [2]]), 'last');
  });
  named('joint nonbridge removal', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3), edge(3, 1, 3)]);
    ensure(
      accepted(s, delta({ removedEdgeIds: [1] })).components.length === 1 &&
        accepted(s, delta({ removedEdgeIds: [2] })).components.length === 1,
      'single',
    );
    ensure(eq(accepted(s, delta({ removedEdgeIds: [1, 2] })).components, [[1, 3], [2]]), 'joint');
  });
  named('batch versus sequential', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3)]);
    const batch = accepted(s, delta({ removedEdgeIds: [2], addedEdges: [edge(3, 1, 3)] }));
    const seq = accepted(
      accepted(s, delta({ removedEdgeIds: [2] })),
      delta({ addedEdges: [edge(3, 1, 3)] }),
    );
    ensure(
      batch.components[0] === s.components[0] &&
        seq.components[0] !== s.components[0] &&
        eq(batch.components, seq.components),
      'final only',
    );
  });
  named('unaffected identity', () => {
    const s = initial([1, 2, 3, 4, 5], [edge(1, 1, 2), edge(2, 2, 3), edge(3, 4, 5)]);
    const r = accepted(s, delta({ removedEdgeIds: [2] }));
    ensure(r.visitedPartCount === 3 && r.components[2] === s.components[1], 'unaffected');
  });
  named('inactive update and same kind', () => {
    const s = initial([1, 2], [edge(1, 1, 2, 'inactive')]);
    const r = accepted(s, delta({ updatedEdges: [{ id: 1, kind: 'rigid' }] }));
    ensure(eq(r.components, [[1, 2]]), 'activate');
    ensure(!accepted(r, delta({ updatedEdges: [{ id: 1, kind: 'rigid' }] })).changed, 'same kind');
  });
  named('nonrigid quotient parallel', () => {
    const s = initial(
      [1, 2, 3, 4],
      [
        edge(1, 1, 2),
        edge(2, 2, 3, 'articulated'),
        edge(3, 1, 3, 'articulated'),
        edge(4, 3, 4, 'separate-fixed'),
      ],
    );
    const r = accepted(s, delta({ removedEdgeIds: [2] }));
    ensure(
      r.changed &&
        r.visitedPartCount === 0 &&
        eq(r.articulatedGraph.assemblies, [[1, 3, 4]]) &&
        r.articulatedGraph.edges.length === 2,
      'quotient',
    );
  });
  named('explicit incident removal', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3)]);
    const r = accepted(s, delta({ removedPartIds: [2], removedEdgeIds: [1, 2] }));
    ensure(eq(r.affectedOldPartIds, [1, 2, 3]) && eq(r.affectedFinalPartIds, [1, 3]), 'deleted');
  });
  named('insertion order', () => {
    const s = initial([1, 2, 3]);
    const d = delta({ addedEdges: [edge(2, 1, 2), edge(1, 2, 3)] });
    const a = accepted(s, d),
      b = accepted(s, delta({ addedEdges: [...d.addedEdges].reverse() }));
    ensure(eq(a.graph.topology, b.graph.topology) && eq(a.components, b.components), 'permutation');
  });
  named('immutable independent copies', () => {
    const s = initial([1, 2]);
    const d = delta({ addedEdges: [edge(1, 1, 2)] });
    const a = accepted(s, d),
      b = accepted(s, d);
    d.addedEdges[0] = edge(2, 1, 2, 'inactive');
    ensure(
      a.graph !== b.graph &&
        a.components !== b.components &&
        eq(a.graph.topology, b.graph.topology) &&
        eq(a.components, [[1, 2]]),
      'copies',
    );
  });
  named('exact capacity', () => {
    const r = accepted(
      initial([]),
      delta({
        addedPartIds: Array.from({ length: 32 }, (_, i) => i + 1),
        addedEdges: Array.from({ length: 96 }, (_, i) => edge(i + 1, 1, 2)),
      }),
    );
    ensure(r.visitedPartCount === 32 && r.graph.topology.edges.length === 96, 'cap');
  });
  const s = initial([1, 2, 3], [edge(1, 1, 2)]);
  const negatives: readonly (readonly [string, unknown, unknown?, string?])[] = [
    ['null delta', null],
    ['extra delta', { ...delta(), extra: 0 }],
    ['missing array', {}],
    ['malformed array', { ...delta(), addedPartIds: 0 }],
    ['sparse array', delta({ addedPartIds: new Array<number>(1) })],
    ['null bounds', delta(), null],
    ['extra bounds', delta(), { ...bounds, extra: 0 }],
    ['negative bound', delta(), { ...bounds, maxEdits: -1 }],
    ['unsafe bound', delta(), { ...bounds, maxParts: Number.MAX_SAFE_INTEGER + 1 }],
    ['zero ID', delta({ addedPartIds: [0] })],
    ['duplicate add', delta({ addedPartIds: [4, 4] })],
    ['existing add', delta({ addedPartIds: [2] })],
    ['stale remove', delta({ removedPartIds: [9] })],
    ['duplicate remove', delta({ removedPartIds: [3, 3] })],
    ['conflicting add remove', delta({ addedPartIds: [3], removedPartIds: [3] })],
    ['duplicate edge add', delta({ addedEdges: [edge(2, 1, 3), edge(2, 2, 3)] })],
    ['existing edge add', delta({ addedEdges: [edge(1, 1, 3)] })],
    ['stale edge remove', delta({ removedEdgeIds: [9] })],
    [
      'conflicting update remove',
      delta({ removedEdgeIds: [1], updatedEdges: [{ id: 1, kind: 'inactive' }] }),
    ],
    ['wrong kind', { ...delta(), addedEdges: [{ id: 2, a: 1, b: 3, kind: 'energy' }] }],
    ['dangling endpoint', delta({ removedPartIds: [1] })],
    ['edit cap', delta({ addedPartIds: Array(129).fill(4) as number[] }), bounds, 'capacity'],
    [
      'final topology cap',
      delta({ addedPartIds: Array.from({ length: 30 }, (_, i) => i + 4) }),
      bounds,
      'capacity',
    ],
    [
      'internal constraint',
      delta({ addedEdges: [edge(2, 1, 2, 'articulated')] }),
      bounds,
      'internalConstraint',
    ],
  ];
  for (const [name, d, limits, reason] of negatives)
    test('reject ' + name, 'negative', () => {
      reject(s, d, limits, reason);
      if (name === 'final topology cap')
        reject(
          s,
          delta({ addedEdges: Array.from({ length: 96 }, (_, i) => edge(i + 2, 1, 3)) }),
          bounds,
          'capacity',
        );
      if (name === 'wrong kind') reject(s, { ...delta(), updatedEdges: [{ id: 1, kind: null }] });
      if (name === 'internal constraint') {
        const t = initial([1, 2], [edge(1, 1, 2, 'articulated')]);
        reject(t, delta({ addedEdges: [edge(2, 1, 2)] }), bounds, 'internalConstraint');
      }
    });
  for (const [name, components] of [
    ['incomplete', Object.freeze([Object.freeze([1, 2])])],
    ['duplicate', Object.freeze([Object.freeze([1, 2]), Object.freeze([2, 3])])],
  ] as const)
    test('invariant ' + name, 'invariant', () => {
      let failed = false;
      try {
        prepareGraphChange(s.graph, components, delta(), bounds);
      } catch (e) {
        failed = e instanceof Error && e.message.startsWith('Structural partition');
      }
      ensure(failed, 'trusted invariant not enforced');
    });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures, observations };
}
