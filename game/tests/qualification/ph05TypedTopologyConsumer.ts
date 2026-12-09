import { createStructuralGraph } from '../../src/construction/graph/structuralGraph';
import { validateStructuralGraph } from '../../src/construction/graph/validateStructuralGraph';
import { findRigidComponents } from '../../src/construction/graph/findRigidComponents';
import type {
  iStructuralEdge,
  iStructuralGraph,
  tStructuralEdgeKind,
} from '../../src/construction/graph/structuralGraph.types';

const bounds = { maxParts: 32, maxEdges: 96 };
const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
function ensure(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error(message);
}
function edge(
  id: number,
  a: number,
  b: number,
  kind: tStructuralEdgeKind = 'rigid',
): iStructuralEdge {
  return { id, a, b, kind };
}

// Independent reference: scan the entire edge list, using BFS rather than incidence DFS.
function bfs(parts: readonly number[], edges: readonly iStructuralEdge[]): number[][] {
  const remaining = new Set(parts);
  const groups: number[][] = [];
  while (remaining.size > 0) {
    const start = Math.min(...remaining);
    const queue = [start];
    remaining.delete(start);
    for (const current of queue) {
      for (const e of edges) {
        if (e.kind !== 'rigid') continue;
        const next = e.a === current ? e.b : e.b === current ? e.a : null;
        if (next !== null && remaining.delete(next)) queue.push(next);
      }
    }
    groups.push(queue.sort((a, b) => a - b));
  }
  return groups;
}

export function run() {
  const cases: { name: string; pass: boolean }[] = [];
  const failures: { name: string; error: string }[] = [];
  const observations = {
    exhaustive: 0,
    seeded: 0,
    named: 0,
    negative: 0,
    boundary: 0,
    seed: 0x5eed0501,
  };
  function test(
    name: string,
    category: Exclude<keyof typeof observations, 'seed'>,
    fn: () => void,
  ) {
    observations[category]++;
    try {
      fn();
      cases.push({ name, pass: true });
    } catch (error) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(error) });
    }
  }
  function accepted(parts: number[], edges: iStructuralEdge[], limits = bounds): iStructuralGraph {
    const input = { partIds: parts, edges };
    const before = JSON.stringify(input);
    const validation = validateStructuralGraph(input, limits);
    const result = createStructuralGraph(input, limits);
    ensure(validation.kind === 'ok' && result.kind === 'ok', 'expected acceptance');
    const graph = result.graph;
    const sortedParts = [...parts].sort((a, b) => a - b);
    const sortedEdges = [...edges].sort((a, b) => a.id - b.id);
    ensure(eq(graph.topology, { partIds: sortedParts, edges: sortedEdges }), 'topology copy');
    ensure(eq(validation.topology, graph.topology), 'validation agreement');
    ensure(
      Object.isFrozen(result) &&
        Object.isFrozen(graph) &&
        Object.isFrozen(graph.topology) &&
        Object.isFrozen(graph.topology.partIds) &&
        Object.isFrozen(graph.topology.edges) &&
        graph.topology.edges.every(Object.isFrozen) &&
        Object.isFrozen(validation) &&
        Object.isFrozen(validation.topology) &&
        Object.isFrozen(validation.topology.partIds) &&
        Object.isFrozen(validation.topology.edges) &&
        validation.topology.edges.every(Object.isFrozen),
      'freeze',
    );
    for (const part of parts) {
      const incident = graph.readIncidentEdges(part);
      ensure(incident !== null && Object.isFrozen(incident), 'incident array');
      ensure(
        eq(
          incident,
          sortedEdges.filter((e) => e.a === part || e.b === part),
        ),
        'incident membership',
      );
    }
    ensure(
      graph.readIncidentEdges(0) === null && graph.readIncidentEdges(-1) === null,
      'unknown part',
    );
    const components = findRigidComponents(graph);
    ensure(eq(components, bfs(parts, edges)), 'independent BFS');
    ensure(Object.isFrozen(components) && components.every(Object.isFrozen), 'frozen components');
    ensure(
      JSON.stringify(input) === before && !Object.isFrozen(parts) && !Object.isFrozen(edges),
      'caller state unchanged',
    );
    return graph;
  }
  function rejected(input: unknown, limits: unknown, reason: 'invalid' | 'capacity' = 'invalid') {
    const before = JSON.stringify(input),
      beforeBounds = JSON.stringify(limits);
    for (const result of [
      validateStructuralGraph(input, limits),
      createStructuralGraph(input, limits),
    ]) {
      ensure(
        result.kind === 'rejected' && result.reason === reason && Object.isFrozen(result),
        'rejection ' + reason,
      );
    }
    ensure(
      JSON.stringify(input) === before && JSON.stringify(limits) === beforeBounds,
      'rejection mutation',
    );
  }
  const pairs = [
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ] as const;
  for (let mask = 0; mask < 64; mask++)
    test('exhaustive ' + mask, 'exhaustive', () => {
      accepted(
        [1, 2, 3, 4],
        pairs.flatMap(([a, b], i) => (mask & (1 << i) ? [edge(i + 1, a, b)] : [])),
      );
    });
  const slots: readonly (readonly [number, number, tStructuralEdgeKind])[] = [
    [1, 2, 'rigid'],
    [1, 2, 'rigid'],
    [2, 3, 'rigid'],
    [3, 4, 'rigid'],
    [4, 5, 'inactive'],
    [5, 6, 'rigid'],
    [6, 1, 'rigid'],
    [7, 8, 'rigid'],
    [8, 9, 'rigid'],
    [9, 10, 'rigid'],
    [10, 11, 'inactive'],
    [11, 12, 'rigid'],
    [12, 7, 'rigid'],
    [2, 8, 'articulated'],
    [2, 8, 'articulated'],
    [3, 9, 'separate-fixed'],
  ];
  for (let i = 0; i < 256; i++)
    test('seeded ' + i, 'seeded', () => {
      const edges = slots.flatMap(([a, b, kind], j) => {
        observations.seed = (Math.imul(observations.seed, 1664525) + 1013904223) >>> 0;
        return observations.seed >>> 31 ? [edge(j + 1, a, b, kind)] : [];
      });
      accepted(
        Array.from({ length: 12 }, (_, j) => j + 1),
        edges,
      );
    });
  test('empty zero bounds', 'named', () => {
    ensure(eq(findRigidComponents(accepted([], [], { maxParts: 0, maxEdges: 0 })), []), 'empty');
  });
  test('isolated singleton', 'named', () => {
    const g = accepted([7], []);
    ensure(eq(findRigidComponents(g), [[7]]) && eq(g.readIncidentEdges(7), []), 'singleton');
  });
  test('parallel mixed kinds', 'named', () => {
    const g = accepted([1, 2], [edge(1, 1, 2), edge(2, 1, 2), edge(3, 1, 2, 'inactive')]);
    ensure(g.readIncidentEdges(1)?.length === 3, 'multiedge');
  });
  test('nonrigid exclusion', 'named', () => {
    const g = accepted(
      [1, 2, 3, 4],
      [
        edge(1, 1, 2),
        edge(2, 1, 2, 'articulated'),
        edge(3, 2, 3, 'articulated'),
        edge(4, 3, 4, 'separate-fixed'),
      ],
    );
    ensure(eq(findRigidComponents(g), [[1, 2], [3], [4]]), 'nonrigid');
  });
  test('disconnected groups', 'named', () => {
    const g = accepted([1, 2, 3, 4, 5], [edge(1, 1, 3), edge(2, 2, 4)]);
    ensure(eq(findRigidComponents(g), [[1, 3], [2, 4], [5]]), 'disconnected');
  });
  test('insertion permutation', 'named', () => {
    const p = [1, 2, 3],
      e = [edge(2, 1, 2), edge(1, 2, 3)];
    ensure(
      eq(accepted(p, e).topology, accepted([...p].reverse(), [...e].reverse()).topology),
      'permutation',
    );
  });
  test('caller mutation independent instances', 'named', () => {
    const p = [1, 2],
      e = [{ id: 1, a: 1, b: 2, kind: 'rigid' as const }],
      a = accepted(p, e),
      b = accepted(p, e);
    p.push(3);
    e[0] = { id: 2, a: 1, b: 2, kind: 'rigid' };
    ensure(
      a !== b &&
        a.topology !== b.topology &&
        a.topology.edges !== b.topology.edges &&
        eq(a.topology, { partIds: [1, 2], edges: [edge(1, 1, 2)] }) &&
        eq(a.topology, b.topology),
      'isolated copies',
    );
  });
  test('maximum safe IDs', 'named', () => {
    const max = Number.MAX_SAFE_INTEGER;
    ensure(
      eq(findRigidComponents(accepted([max, 1], [edge(max, max, 1)])), [[1, max]]),
      'safe max',
    );
  });
  const valid = { partIds: [1, 2], edges: [edge(1, 1, 2)] };
  const negatives: readonly (readonly [string, unknown, unknown, ('invalid' | 'capacity')?])[] = [
    ['null topology', null, bounds],
    ['extra topology', { ...valid, extra: 0 }, bounds],
    ['malformed arrays', { partIds: 1, edges: [] }, bounds],
    ['null bounds', valid, null],
    ['extra bounds', valid, { ...bounds, extra: 0 }],
    ['negative bound', valid, { ...bounds, maxParts: -1 }],
    ['fractional bound', valid, { ...bounds, maxParts: 1.5 }],
    ['unsafe bound', valid, { ...bounds, maxParts: Number.MAX_SAFE_INTEGER + 1 }],
    ['string bound', valid, { ...bounds, maxParts: '32' }],
    ['zero part', { partIds: [0], edges: [] }, bounds],
    ['fractional part', { partIds: [1.5], edges: [] }, bounds],
    ['unsafe part', { partIds: [Number.MAX_SAFE_INTEGER + 1], edges: [] }, bounds],
    ['duplicate part', { partIds: [1, 1], edges: [] }, bounds],
    ['sparse part', { partIds: new Array<number>(1), edges: [] }, bounds],
    ['null edge', { ...valid, edges: [null] }, bounds],
    ['extra edge', { ...valid, edges: [{ ...edge(1, 1, 2), extra: 0 }] }, bounds],
    ['invalid edge ID', { ...valid, edges: [edge(0, 1, 2)] }, bounds],
    ['duplicate edge', { ...valid, edges: [edge(1, 1, 2), edge(1, 2, 1)] }, bounds],
    ['self edge', { ...valid, edges: [edge(1, 1, 1)] }, bounds],
    ['dangling', { ...valid, edges: [edge(1, 1, 3, 'inactive')] }, bounds],
    ['wrong kind', { ...valid, edges: [{ ...edge(1, 1, 2), kind: 'energy' }] }, bounds],
    ['sparse edge', { ...valid, edges: new Array<iStructuralEdge>(1) }, bounds],
    ['part cap', valid, { ...bounds, maxParts: 1 }, 'capacity'],
    ['edge cap', valid, { ...bounds, maxEdges: 0 }, 'capacity'],
  ];
  for (const [name, input, limits, reason] of negatives)
    test('reject ' + name, 'negative', () => rejected(input, limits, reason));
  test('exact capacity', 'boundary', () => {
    accepted(
      Array.from({ length: 32 }, (_, i) => i + 1),
      Array.from({ length: 96 }, (_, i) => edge(i + 1, 1, 2)),
    );
  });
  test('capacity precedence', 'boundary', () => {
    rejected({ partIds: [null, null], edges: [] }, { maxParts: 1, maxEdges: 0 }, 'capacity');
  });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures, observations };
}
