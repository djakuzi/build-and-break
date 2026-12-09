import type { iAffectedParts, tRigidComponents } from './graphChange.types';
import type { iStructuralGraph } from './structuralGraph.types';

/** Check coverage of a trusted computed partition; this is not snapshot restoration. */
export function indexRigidComponents(
  graph: iStructuralGraph,
  components: tRigidComponents,
): ReadonlyMap<number, readonly number[]> {
  const members = new Map<number, readonly number[]>();
  let previousFirst = 0;
  for (const component of components) {
    const first = component[0];
    if (first === undefined || first <= previousFirst || !Object.isFrozen(component))
      throw Error('Structural partition invariant');
    previousFirst = first;
    let previous = 0;
    for (const part of component) {
      if (!Number.isSafeInteger(part) || part <= previous || members.has(part))
        throw Error('Structural partition membership invariant');
      previous = part;
      members.set(part, component);
    }
  }
  if (
    !Object.isFrozen(components) ||
    members.size !== graph.topology.partIds.length ||
    graph.topology.partIds.some((part) => !members.has(part))
  )
    throw Error('Structural partition coverage invariant');
  for (const edge of graph.topology.edges) {
    if (edge.kind === 'rigid' && members.get(edge.a) !== members.get(edge.b))
      throw Error('Structural partition rigid edge invariant');
  }
  return members;
}

/** Expand each old component once, then close over final rigid incidence. */
export function findAffectedParts(
  oldGraph: iStructuralGraph,
  finalGraph: iStructuralGraph,
  oldByPart: ReadonlyMap<number, readonly number[]>,
  seeds: ReadonlySet<number>,
): iAffectedParts {
  const seen = new Set(seeds);
  const queue = [...seeds];
  const expanded = new Set<readonly number[]>();
  for (const part of queue) {
    const old = oldByPart.get(part);
    if (old && !expanded.has(old)) {
      expanded.add(old);
      for (const member of old) {
        if (!seen.has(member)) {
          seen.add(member);
          queue.push(member);
        }
      }
    }
    for (const edge of finalGraph.readIncidentEdges(part) ?? []) {
      if (edge.kind !== 'rigid') continue;
      const next = edge.a === part ? edge.b : edge.a;
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return Object.freeze({
    affectedOldPartIds: Object.freeze(oldGraph.topology.partIds.filter((part) => seen.has(part))),
    affectedFinalPartIds: Object.freeze(
      finalGraph.topology.partIds.filter((part) => seen.has(part)),
    ),
  });
}
