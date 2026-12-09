import type { iStructuralGraph } from '../graph/structuralGraph.types';
import type { iArticulatedGraph } from '../graph/graphChange.types';
import { createStructuralGraph } from '../graph/structuralGraph';
import { prepareGraphChange } from '../graph/prepareGraphChange';
import type { tRigidGroupId } from './rigidGroupId';
import { reserveRigidGroupIds } from './rigidGroupId';

export interface iRigidGroup {
  readonly id: tRigidGroupId;
  readonly representationRevision: number;
  readonly memberIds: readonly number[];
  readonly referenceMemberId: number;
}

export interface iRigidGroupRegistry {
  readonly graph: iStructuralGraph;
  readonly groups: readonly iRigidGroup[];
  readonly groupHighWater: number;
  readonly graphRevision: number;
  readonly articulatedGraph: iArticulatedGraph;
}

export type tRigidGroupChangeResult =
  | {
      readonly kind: 'ok';
      readonly state: iRigidGroupRegistry;
      readonly createdGroupIds: readonly tRigidGroupId[];
      readonly retiredGroupIds: readonly tRigidGroupId[];
      readonly retainedGroupIds: readonly tRigidGroupId[];
      readonly affectedOldPartIds: readonly number[];
      readonly affectedFinalPartIds: readonly number[];
      readonly visitedPartCount: number;
      readonly changed: boolean;
    }
  | {
      readonly kind: 'rejected';
      readonly reason: 'invalid' | 'capacity' | 'internalConstraint' | 'exhausted';
    };

function sortedIds(ids: Iterable<number>): readonly number[] {
  return Object.freeze([...ids].sort((a, b) => a - b));
}

export function createRigidGroupRegistry(): iRigidGroupRegistry {
  const result = createStructuralGraph({ partIds: [], edges: [] }, { maxParts: 0, maxEdges: 0 });
  if (result.kind !== 'ok') throw Error('Empty rigid registry invariant');
  return Object.freeze({
    graph: result.graph,
    groups: Object.freeze([]),
    groupHighWater: 0,
    graphRevision: 0,
    articulatedGraph: Object.freeze({ edges: Object.freeze([]), assemblies: Object.freeze([]) }),
  });
}

/** Only trusted computed state; not a checkpoint decoder or arbitrary snapshot validator. */
function indexGroups(previous: iRigidGroupRegistry): ReadonlyMap<readonly number[], iRigidGroup> {
  if (
    !Object.isFrozen(previous) ||
    !Object.isFrozen(previous.groups) ||
    !Number.isSafeInteger(previous.groupHighWater) ||
    previous.groupHighWater < 0 ||
    !Number.isSafeInteger(previous.graphRevision) ||
    previous.graphRevision < 0
  )
    throw Error('Rigid registry state invariant');

  const ids = new Set<tRigidGroupId>();
  const byMembers = new Map<readonly number[], iRigidGroup>();
  for (const group of previous.groups) {
    if (
      !Object.isFrozen(group) ||
      !Object.isFrozen(group.memberIds) ||
      !Number.isSafeInteger(group.id) ||
      group.id <= 0 ||
      group.id > previous.groupHighWater ||
      ids.has(group.id) ||
      byMembers.has(group.memberIds) ||
      !Number.isSafeInteger(group.representationRevision) ||
      group.representationRevision <= 0 ||
      !group.memberIds.includes(group.referenceMemberId)
    )
      throw Error('Rigid registry group invariant');
    ids.add(group.id);
    byMembers.set(group.memberIds, group);
  }
  return byMembers;
}

function remapArticulatedGraph(
  graph: iArticulatedGraph,
  groups: readonly iRigidGroup[],
): iArticulatedGraph {
  const labels = new Map<number, tRigidGroupId>();
  for (const group of groups) {
    const label = group.memberIds[0];
    if (label === undefined || labels.has(label)) throw Error('Rigid group label invariant');
    labels.set(label, group.id);
  }
  const resolve = (label: number): tRigidGroupId => {
    const id = labels.get(label);
    if (id === undefined) throw Error('Rigid group quotient invariant');
    return id;
  };
  const edges = graph.edges.map((edge) =>
    Object.freeze({ id: edge.id, a: resolve(edge.a), b: resolve(edge.b), kind: edge.kind }),
  );
  const assemblies = graph.assemblies
    .map((members) => sortedIds(members.map(resolve)))
    .sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0));
  return Object.freeze({ edges: Object.freeze(edges), assemblies: Object.freeze(assemblies) });
}

/** Prepare an immutable alternative, not a publication or live ID authorization. */
export function prepareRigidGroupChange(
  previous: iRigidGroupRegistry,
  delta: unknown,
  bounds: unknown,
): tRigidGroupChangeResult {
  const byMembers = indexGroups(previous);
  const partition = Object.freeze(previous.groups.map((group) => group.memberIds));
  const result = prepareGraphChange(previous.graph, partition, delta, bounds);
  if (result.kind === 'rejected') return result;
  if (result.changed && previous.graphRevision === Number.MAX_SAFE_INTEGER)
    return Object.freeze({ kind: 'rejected', reason: 'exhausted' });

  const count = result.components.filter((members) => !byMembers.has(members)).length;
  const reservation = reserveRigidGroupIds(previous.groupHighWater, count);
  if (reservation.kind === 'rejected') return reservation;
  let allocated = 0;
  const created: tRigidGroupId[] = [];
  const retained: tRigidGroupId[] = [];
  const groups = result.components.map((memberIds): iRigidGroup => {
    const old = byMembers.get(memberIds);
    if (old) {
      retained.push(old.id);
      return old;
    }
    const referenceMemberId = memberIds[0];
    if (referenceMemberId === undefined || reservation.firstId === null || allocated >= count)
      throw Error('Rigid group reservation invariant');
    const id = reservation.firstId + allocated++;
    created.push(id);
    return Object.freeze({ id, representationRevision: 1, memberIds, referenceMemberId });
  });
  if (allocated !== count) throw Error('Rigid group allocation count invariant');
  const retainedSet = new Set(retained);
  const retired = previous.groups
    .filter((group) => !retainedSet.has(group.id))
    .map((group) => group.id);
  const state: iRigidGroupRegistry = Object.freeze({
    graph: result.graph,
    groups: Object.freeze(groups),
    groupHighWater: reservation.highWater,
    graphRevision: previous.graphRevision + Number(result.changed),
    articulatedGraph: remapArticulatedGraph(result.articulatedGraph, groups),
  });
  return Object.freeze({
    kind: 'ok',
    state,
    createdGroupIds: sortedIds(created),
    retiredGroupIds: sortedIds(retired),
    retainedGroupIds: sortedIds(retained),
    affectedOldPartIds: result.affectedOldPartIds,
    affectedFinalPartIds: result.affectedFinalPartIds,
    visitedPartCount: result.visitedPartCount,
    changed: result.changed,
  });
}
