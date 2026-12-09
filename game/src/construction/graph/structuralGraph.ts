import type {
  iStructuralEdge,
  iStructuralGraph,
  tStructuralGraphResult,
} from './structuralGraph.types';
import { validateStructuralGraph } from './validateStructuralGraph';

/** Build a private, immutable bidirectional incidence index keyed by distinct edge IDs. */
export function createStructuralGraph(input: unknown, bounds: unknown): tStructuralGraphResult {
  const validated = validateStructuralGraph(input, bounds);
  if (validated.kind === 'rejected') return validated;
  const { topology } = validated;
  const building = new Map<number, Map<number, iStructuralEdge>>();
  for (const part of topology.partIds) building.set(part, new Map());
  for (const edge of topology.edges) {
    const first = building.get(edge.a);
    const second = building.get(edge.b);
    if (!first || !second || first.has(edge.id) || second.has(edge.id))
      throw Error('Structural graph incidence invariant');
    first.set(edge.id, edge);
    second.set(edge.id, edge);
  }

  const adjacency = new Map<number, readonly iStructuralEdge[]>();
  for (const [part, edges] of building) {
    adjacency.set(part, Object.freeze([...edges.values()]));
  }
  const graph: iStructuralGraph = Object.freeze({
    topology,
    readIncidentEdges(partId: number): readonly iStructuralEdge[] | null {
      return adjacency.get(partId) ?? null;
    },
  });
  return Object.freeze({ kind: 'ok', graph });
}
