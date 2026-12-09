import type {
  iArticulatedEdge,
  tArticulatedGraphResult,
  tRigidComponents,
} from './graphChange.types';
import type { iStructuralGraph } from './structuralGraph.types';

/** Labels are minimum member IDs, not persistent rigid group identities. */
export function buildArticulatedGraph(
  graph: iStructuralGraph,
  components: tRigidComponents,
): tArticulatedGraphResult {
  const labels = new Map<number, number>();
  const adjacency = new Map<number, number[]>();
  for (const component of components) {
    const first = component[0];
    if (first === undefined || adjacency.has(first)) throw Error('Articulated component invariant');
    adjacency.set(first, []);
    for (const part of component) {
      if (labels.has(part)) throw Error('Articulated membership invariant');
      labels.set(part, first);
    }
  }
  if (
    labels.size !== graph.topology.partIds.length ||
    graph.topology.partIds.some((part) => !labels.has(part))
  )
    throw Error('Articulated coverage invariant');

  const edges: iArticulatedEdge[] = [];
  for (const edge of graph.topology.edges) {
    if (edge.kind !== 'articulated' && edge.kind !== 'separate-fixed') continue;
    const a = labels.get(edge.a);
    const b = labels.get(edge.b);
    if (a === undefined || b === undefined) throw Error('Articulated endpoint invariant');
    if (a === b) return Object.freeze({ kind: 'rejected', reason: 'internalConstraint' });
    const first = adjacency.get(a);
    const second = adjacency.get(b);
    if (!first || !second) throw Error('Articulated incidence invariant');
    first.push(b);
    second.push(a);
    edges.push(Object.freeze({ id: edge.id, a, b, kind: edge.kind }));
  }
  const seen = new Set<number>();
  const assemblies: (readonly number[])[] = [];
  for (const label of [...adjacency.keys()].sort((a, b) => a - b)) {
    if (seen.has(label)) continue;
    const stack = [label];
    const members: number[] = [];
    seen.add(label);
    while (stack.length) {
      const current = stack.pop();
      if (current === undefined) throw Error('Articulated traversal invariant');
      members.push(current);
      for (const next of adjacency.get(current) ?? []) {
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    assemblies.push(Object.freeze(members.sort((a, b) => a - b)));
  }
  return Object.freeze({
    kind: 'ok',
    articulatedGraph: Object.freeze({
      edges: Object.freeze(edges),
      assemblies: Object.freeze(assemblies),
    }),
  });
}
