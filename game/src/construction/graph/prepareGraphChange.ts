import type { iGraphEdgeUpdate, tGraphChangeResult, tRigidComponents } from './graphChange.types';
import type {
  iStructuralEdge,
  iStructuralGraph,
  tStructuralEdgeKind,
} from './structuralGraph.types';
import { createStructuralGraph } from './structuralGraph';
import { findAffectedParts, indexRigidComponents } from './findAffectedParts';
import { buildArticulatedGraph } from './buildArticulatedGraph';

function record(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return (
    (prototype === Object.prototype || prototype === null) &&
    Reflect.ownKeys(value).length === keys.length &&
    keys.every((key) => Object.prototype.propertyIsEnumerable.call(value, key))
  );
}

function bound(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function id(value: unknown): value is number {
  return bound(value) && value > 0;
}

function kind(value: unknown): value is tStructuralEdgeKind {
  return (
    value === 'rigid' ||
    value === 'articulated' ||
    value === 'separate-fixed' ||
    value === 'inactive'
  );
}

function dense(value: unknown[]): boolean {
  for (let i = 0; i < value.length; i++) if (!Object.hasOwn(value, i)) return false;
  return true;
}

function ids(value: unknown[]): number[] | null {
  const seen = new Set<number>();
  for (const item of value) {
    if (!id(item) || seen.has(item)) return null;
    seen.add(item);
  }
  return [...seen];
}

function rejected(reason: 'invalid' | 'capacity' | 'internalConstraint'): tGraphChangeResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function sameMembers(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

function localComponents(
  graph: iStructuralGraph,
  previous: tRigidComponents,
  oldByPart: ReadonlyMap<number, readonly number[]>,
  affectedOld: readonly number[],
  affectedFinal: readonly number[],
) {
  const oldAffected = new Set(affectedOld);
  const allowed = new Set(affectedFinal);
  const seen = new Set<number>();
  const components = previous.filter((group) => !oldAffected.has(group[0] ?? 0));
  const retained = new Set(components);
  for (const part of affectedFinal) {
    if (seen.has(part)) continue;
    const members: number[] = [];
    const stack = [part];
    seen.add(part);
    while (stack.length) {
      const current = stack.pop();
      if (current === undefined) throw Error('Local graph traversal invariant');
      members.push(current);
      const incident = graph.readIncidentEdges(current);
      if (incident === null) throw Error('Local graph incidence invariant');
      for (const edge of incident) {
        if (edge.kind !== 'rigid') continue;
        const next = edge.a === current ? edge.b : edge.a;
        if (!allowed.has(next)) throw Error('Affected closure invariant');
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
    }
    members.sort((a, b) => a - b);
    const prior = oldByPart.get(part);
    if (prior && sameMembers(prior, members)) {
      components.push(prior);
      retained.add(prior);
    } else {
      components.push(Object.freeze(members));
    }
  }
  components.sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0));
  return {
    components: Object.freeze(components),
    retainedComponentMembers: Object.freeze(components.filter((group) => retained.has(group))),
    visitedPartCount: seen.size,
  };
}

/** Prepare only a final topology candidate. ID authority and publication belong upstream. */
export function prepareGraphChange(
  oldGraph: iStructuralGraph,
  previous: tRigidComponents,
  delta: unknown,
  bounds: unknown,
): tGraphChangeResult {
  const oldByPart = indexRigidComponents(oldGraph, previous);
  if (
    !record(bounds, ['maxParts', 'maxEdges', 'maxEdits']) ||
    !record(delta, [
      'addedPartIds',
      'removedPartIds',
      'addedEdges',
      'removedEdgeIds',
      'updatedEdges',
    ])
  )
    return rejected('invalid');
  const { maxParts, maxEdges, maxEdits } = bounds;
  const { addedPartIds, removedPartIds, addedEdges, removedEdgeIds, updatedEdges } = delta;
  if (
    !bound(maxParts) ||
    !bound(maxEdges) ||
    !bound(maxEdits) ||
    !Array.isArray(addedPartIds) ||
    !Array.isArray(removedPartIds) ||
    !Array.isArray(addedEdges) ||
    !Array.isArray(removedEdgeIds) ||
    !Array.isArray(updatedEdges)
  )
    return rejected('invalid');
  const arrays: unknown[][] = [
    addedPartIds,
    removedPartIds,
    addedEdges,
    removedEdgeIds,
    updatedEdges,
  ];
  if (arrays.reduce((total, items) => total + items.length, 0) > maxEdits)
    return rejected('capacity');
  if (!arrays.every(dense)) return rejected('invalid');

  const ap = ids(addedPartIds);
  const rp = ids(removedPartIds);
  const re = ids(removedEdgeIds);
  if (!ap || !rp || !re) return rejected('invalid');
  const parts = new Set(oldGraph.topology.partIds);
  const physical = new Map(oldGraph.topology.edges.map((edge) => [edge.id, edge]));
  if (
    ap.some((part) => parts.has(part)) ||
    rp.some((part) => !parts.has(part)) ||
    re.some((edge) => !physical.has(edge))
  )
    return rejected('invalid');

  const additions: iStructuralEdge[] = [];
  const addedIds = new Set<number>();
  for (const input of addedEdges as unknown[]) {
    if (!record(input, ['id', 'a', 'b', 'kind'])) return rejected('invalid');
    const { id: edgeId, a, b, kind: edgeKind } = input;
    if (
      !id(edgeId) ||
      !id(a) ||
      !id(b) ||
      a === b ||
      !kind(edgeKind) ||
      physical.has(edgeId) ||
      addedIds.has(edgeId)
    )
      return rejected('invalid');
    addedIds.add(edgeId);
    additions.push({ id: edgeId, a, b, kind: edgeKind });
  }
  const updates: iGraphEdgeUpdate[] = [];
  const updateIds = new Set<number>();
  const removedIds = new Set(re);
  for (const input of updatedEdges as unknown[]) {
    if (!record(input, ['id', 'kind'])) return rejected('invalid');
    const { id: edgeId, kind: edgeKind } = input;
    if (
      !id(edgeId) ||
      !kind(edgeKind) ||
      !physical.has(edgeId) ||
      removedIds.has(edgeId) ||
      updateIds.has(edgeId)
    )
      return rejected('invalid');
    updateIds.add(edgeId);
    updates.push({ id: edgeId, kind: edgeKind });
  }

  const seeds = new Set([...ap, ...rp]);
  const seed = (edge: iStructuralEdge) => {
    if (edge.kind === 'rigid') {
      seeds.add(edge.a);
      seeds.add(edge.b);
    }
  };
  for (const part of rp) parts.delete(part);
  for (const part of ap) parts.add(part);
  for (const edgeId of re) {
    const edge = physical.get(edgeId);
    if (!edge) throw Error('Graph removal invariant');
    seed(edge);
    physical.delete(edgeId);
  }
  for (const edge of additions) {
    seed(edge);
    physical.set(edge.id, edge);
  }
  let changed = ap.length + rp.length + re.length + additions.length > 0;
  for (const update of updates) {
    const old = physical.get(update.id);
    if (!old) throw Error('Graph update invariant');
    if (old.kind === update.kind) continue;
    const edge = { ...old, kind: update.kind };
    seed(old);
    seed(edge);
    physical.set(edge.id, edge);
    changed = true;
  }
  const candidate = createStructuralGraph(
    { partIds: [...parts], edges: [...physical.values()] },
    { maxParts, maxEdges },
  );
  if (candidate.kind === 'rejected') return rejected(candidate.reason);

  const graph = candidate.graph;
  const affected = findAffectedParts(oldGraph, graph, oldByPart, seeds);
  const local = localComponents(
    graph,
    previous,
    oldByPart,
    affected.affectedOldPartIds,
    affected.affectedFinalPartIds,
  );
  const quotient = buildArticulatedGraph(graph, local.components);
  if (quotient.kind === 'rejected') return quotient;
  return Object.freeze({
    kind: 'ok',
    graph,
    ...affected,
    ...local,
    changed,
    articulatedGraph: quotient.articulatedGraph,
  });
}
