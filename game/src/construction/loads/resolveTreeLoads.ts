import type {
  iLoadWrench,
  iPreparedLoadGroup,
  iStructuralEdgeLoad,
  tLoadFailure,
  tLoadVector,
} from './structuralLoad.types';

function add(a: tLoadVector, b: tLoadVector): tLoadVector {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function subtract(a: tLoadVector, b: tLoadVector): tLoadVector {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: tLoadVector, b: tLoadVector): tLoadVector {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function orient(value: tLoadVector, sign: number): tLoadVector {
  return Object.freeze([value[0] * sign, value[1] * sign, value[2] * sign] as const);
}

function finite(value: tLoadVector): boolean {
  return value.every(Number.isFinite);
}

/**
 * Iterative tree cut balance on collector-prepared data only.
 * Wrenches on endpoint b are positive; input moments are about the common reference.
 * This is a candidate calculation, not a certified result or native reaction measurement.
 */
export function resolveTreeLoads(
  data: iPreparedLoadGroup,
): readonly iStructuralEdgeLoad[] | tLoadFailure {
  const count = data.parts.length;
  if (count > 16 || data.edges.length > 32)
    return Object.freeze({ kind: 'rejected', reason: 'capacity' });
  if (
    count === 0 ||
    data.edges.length !== count - 1 ||
    data.order.length !== count ||
    data.parents.length !== count ||
    data.order[0] !== 0 ||
    data.parents[0] !== null
  )
    return Object.freeze({ kind: 'rejected', reason: 'invalid' });

  const sums: iLoadWrench[] = data.parts.map((part) => ({
    force: part.force,
    moment: part.moment,
  }));
  const loads = new Map<number, iStructuralEdgeLoad>();
  const visited = new Set<number>();

  for (let i = data.order.length - 1; i > 0; i--) {
    const child = data.order[i];
    if (child === undefined || child === 0 || visited.has(child))
      return Object.freeze({ kind: 'rejected', reason: 'invalid' });

    const link = data.parents[child];
    const sum = sums[child];
    if (!link || !sum || link.parent === child || visited.has(link.parent))
      return Object.freeze({ kind: 'rejected', reason: 'invalid' });

    const edge = data.edges[link.edge];
    const parent = sums[link.parent];
    if (
      !edge ||
      !parent ||
      loads.has(link.edge) ||
      !((edge.a === child && edge.b === link.parent) ||
        (edge.b === child && edge.a === link.parent))
    )
      return Object.freeze({ kind: 'rejected', reason: 'invalid' });

    // Shift the subtree moment from the common reference to the edge anchor.
    const sign = edge.b === child ? 1 : -1;
    const force = orient(sum.force, sign);
    const moment = orient(subtract(sum.moment, cross(edge.r, sum.force)), sign);
    const nextForce = add(parent.force, sum.force);
    const nextMoment = add(parent.moment, sum.moment);
    if (!finite(force) || !finite(moment) || !finite(nextForce) || !finite(nextMoment))
      return Object.freeze({ kind: 'uncertain', reason: 'numerical' });

    loads.set(link.edge, Object.freeze({ id: edge.id, force, moment }));
    sums[link.parent] = { force: nextForce, moment: nextMoment };
    visited.add(child);
  }

  const root = sums[0];
  if (!root || visited.size !== count - 1 || loads.size !== data.edges.length)
    return Object.freeze({ kind: 'rejected', reason: 'invalid' });
  const forceResidual = Math.hypot(...root.force);
  const momentResidual = Math.hypot(...root.moment);
  if (!Number.isFinite(forceResidual) || !Number.isFinite(momentResidual))
    return Object.freeze({ kind: 'uncertain', reason: 'numerical' });
  if (forceResidual > 0.001 || momentResidual > 0.001)
    return Object.freeze({ kind: 'uncertain', reason: 'balance' });

  // Preserve the collector's ascending semantic edge ID order.
  const ordered: iStructuralEdgeLoad[] = [];
  for (let i = 0; i < data.edges.length; i++) {
    const load = loads.get(i);
    if (!load) return Object.freeze({ kind: 'rejected', reason: 'invalid' });
    ordered.push(load);
  }
  return Object.freeze(ordered);
}
