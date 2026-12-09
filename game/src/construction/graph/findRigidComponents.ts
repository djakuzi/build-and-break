import type { iStructuralGraph } from './structuralGraph.types';

/** Full partition of a trusted factory graph. Only aggregatable rigid edges connect members. */
export function findRigidComponents(graph: iStructuralGraph): readonly (readonly number[])[] {
  const seen = new Set<number>();
  const components: (readonly number[])[] = [];
  for (const part of graph.topology.partIds) {
    if (seen.has(part)) continue;
    const pending = [part];
    const members: number[] = [];
    seen.add(part);
    while (pending.length > 0) {
      const current = pending.pop();
      if (current === undefined) throw Error('Structural graph traversal invariant');
      members.push(current);
      const edges = graph.readIncidentEdges(current);
      if (edges === null) throw Error('Structural graph missing incidence');
      for (const edge of edges) {
        if (edge.kind !== 'rigid') continue;
        if (edge.a !== current && edge.b !== current)
          throw Error('Structural graph inconsistent endpoint');
        const other = edge.a === current ? edge.b : edge.a;
        if (!seen.has(other)) {
          seen.add(other);
          pending.push(other);
        }
      }
    }
    members.sort((a, b) => a - b);
    components.push(Object.freeze(members));
  }
  return Object.freeze(components);
}
