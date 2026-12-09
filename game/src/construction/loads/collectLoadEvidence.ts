import type { iRigidGroupRegistry } from '../assemblies/rigidGroupRegistry';
import type { iStructuralEdge } from '../graph/structuralGraph.types';
import type {
  iLoadParent,
  iLoadResidual,
  iLoadWrench,
  iPreparedLoadEdge,
  tLoadPreparation,
  tLoadRejection,
  tLoadUncertainty,
  tLoadVector,
} from './structuralLoad.types';

function rejected(reason: tLoadRejection['reason']): tLoadRejection {
  return Object.freeze({ kind: 'rejected', reason });
}

function uncertain(reason: tLoadUncertainty['reason']): tLoadUncertainty {
  return Object.freeze({ kind: 'uncertain', reason });
}

function record(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return (
    (prototype === Object.prototype || prototype === null) &&
    Reflect.ownKeys(value).length === keys.length &&
    keys.every((key) => {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      return descriptor?.enumerable === true && Object.hasOwn(descriptor, 'value');
    })
  );
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function revision(value: unknown): value is number {
  return finite(value) && Number.isSafeInteger(value) && value >= 0;
}

function id(value: unknown): value is number {
  return revision(value) && value > 0;
}

function scale(value: unknown): value is number {
  return finite(value) && value >= 1e-6 && value <= 1e4;
}

/** Read own data slots only; holes and accessor slots are not evidence. */
function slot(array: readonly unknown[], index: number): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(array, index);
  return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
}

function vector(value: unknown): tLoadVector | null {
  if (!Array.isArray(value) || value.length !== 3) return null;
  const x = slot(value, 0);
  const y = slot(value, 1);
  const z = slot(value, 2);
  return finite(x) && finite(y) && finite(z) ? Object.freeze([x, y, z] as const) : null;
}

function bounded(value: tLoadVector, cap: number): boolean {
  return value.every((component) => Number.isFinite(component) && Math.abs(component) <= cap);
}

function subtract(a: tLoadVector, b: tLoadVector): tLoadVector {
  return Object.freeze([a[0] - b[0], a[1] - b[1], a[2] - b[2]] as const);
}

function wrench(value: unknown): iLoadWrench | null {
  if (!record(value, ['force', 'moment'])) return null;
  const force = vector(value.force);
  const moment = vector(value.moment);
  if (!force || !moment || !bounded(force, 1e4) || !bounded(moment, 1e4)) return null;
  return { force, moment };
}

/**
 * Prepare one bounded projected rigid group. The registry must be trusted computed state,
 * not a live binding authority or a decoded checkpoint. Complete coverage is caller-declared.
 */
export function collectLoadEvidence(
  registry: iRigidGroupRegistry,
  groupId: number,
  capture: unknown,
): tLoadPreparation {
  if (
    !id(groupId) ||
    !record(capture, [
      'groupId',
      'graphRevision',
      'representationRevision',
      'stepIndex',
      'dtSeconds',
      'reference',
      'provenance',
      'coverage',
      'parts',
      'edges',
    ])
  )
    return rejected('invalid');

  const {
    graphRevision,
    representationRevision,
    stepIndex,
    dtSeconds,
    provenance,
    coverage,
    parts: inputParts,
    edges: inputEdges,
  } = capture;
  const reference = vector(capture.reference);
  if (
    !id(capture.groupId) ||
    !revision(graphRevision) ||
    !id(representationRevision) ||
    !id(stepIndex) ||
    !finite(dtSeconds) ||
    dtSeconds <= 0 ||
    dtSeconds > 1 ||
    !reference ||
    (provenance !== 'synthetic' &&
      provenance !== 'bounded-freefall' &&
      provenance !== 'attributed') ||
    (coverage !== 'complete' && coverage !== 'missing' && coverage !== 'unsupported') ||
    !Array.isArray(inputParts) ||
    !Array.isArray(inputEdges)
  )
    return rejected('invalid');

  if (inputParts.length > 16 || inputEdges.length > 32) return rejected('capacity');
  if (capture.groupId !== groupId || graphRevision !== registry.graphRevision)
    return uncertain('stale');

  const group = registry.groups.find((candidate) => candidate.id === groupId);
  if (!group || representationRevision !== group.representationRevision) return uncertain('stale');
  if (group.memberIds.length > 16) return rejected('capacity');
  if (group.memberIds.length === 0 || !group.memberIds.includes(group.referenceMemberId))
    return rejected('invalid');

  const members = [...group.memberIds].sort((a, b) => a - b);
  const indices = new Map<number, number>();
  for (const [index, member] of members.entries()) {
    if (!id(member) || indices.has(member) || !registry.graph.topology.partIds.includes(member))
      return rejected('invalid');
    indices.set(member, index);
  }

  // Bounded group incidence; no allocation proportional to unrelated world edges.
  const expectedEdges = new Map<number, iStructuralEdge>();
  const incidentCounts = new Map<number, number>();
  for (const member of members) {
    const incident = registry.graph.readIncidentEdges(member);
    if (!incident) return rejected('invalid');
    const seen = new Set<number>();
    for (const edge of incident) {
      if (edge.kind !== 'rigid') continue;
      if (
        !id(edge.id) ||
        edge.a === edge.b ||
        (edge.a !== member && edge.b !== member) ||
        !indices.has(edge.a) ||
        !indices.has(edge.b) ||
        seen.has(edge.id)
      )
        return rejected('invalid');
      if (seen.size >= 32) return rejected('capacity');
      seen.add(edge.id);
      const old = expectedEdges.get(edge.id);
      if (old && (old.a !== edge.a || old.b !== edge.b)) return rejected('invalid');
      if (!old && expectedEdges.size >= 32) return rejected('capacity');
      expectedEdges.set(edge.id, edge);
      incidentCounts.set(edge.id, (incidentCounts.get(edge.id) ?? 0) + 1);
    }
  }
  if ([...incidentCounts.values()].some((count) => count !== 2)) return rejected('invalid');

  const parts: iLoadResidual[] = [];
  const partIds = new Set<number>();
  for (let index = 0; index < inputParts.length; index++) {
    const part = slot(inputParts, index);
    if (
      !record(part, ['id', 'required', 'external']) ||
      !id(part.id) ||
      !indices.has(part.id) ||
      partIds.has(part.id)
    )
      return rejected('invalid');
    const required = wrench(part.required);
    const external = wrench(part.external);
    if (!required || !external) return rejected('invalid');
    const force = subtract(required.force, external.force);
    const moment = subtract(required.moment, external.moment);
    if (!bounded(force, 1e4) || !bounded(moment, 1e4)) return rejected('invalid');
    partIds.add(part.id);
    parts.push(Object.freeze({ id: part.id, force, moment }));
  }

  const edges: iPreparedLoadEdge[] = [];
  const edgeIds = new Set<number>();
  let unsupportedDof = false;
  for (let index = 0; index < inputEdges.length; index++) {
    const edge = slot(inputEdges, index);
    if (
      !record(edge, ['id', 'anchor', 'forceScale', 'momentScale', 'dof']) ||
      !id(edge.id) ||
      edgeIds.has(edge.id) ||
      !scale(edge.forceScale) ||
      !scale(edge.momentScale) ||
      typeof edge.dof !== 'string'
    )
      return rejected('invalid');
    const topology = expectedEdges.get(edge.id);
    const anchor = vector(edge.anchor);
    if (!topology || !anchor) return rejected('invalid');
    const a = indices.get(topology.a);
    const b = indices.get(topology.b);
    if (a === undefined || b === undefined || a === b) return rejected('invalid');
    const r = subtract(anchor, reference);
    if (!bounded(r, 10)) return rejected('invalid');
    unsupportedDof ||= edge.dof !== 'full6';
    edgeIds.add(edge.id);
    edges.push(
      Object.freeze({
        id: edge.id,
        a,
        b,
        r,
        forceScale: edge.forceScale,
        momentScale: edge.momentScale,
      }),
    );
  }

  if (coverage === 'unsupported' || unsupportedDof) return uncertain('unsupported');
  if (
    coverage === 'missing' ||
    parts.length !== members.length ||
    edges.length !== expectedEdges.size
  )
    return uncertain('coverage');

  parts.sort((a, b) => a.id - b.id);
  edges.sort((a, b) => a.id - b.id);
  const adjacency = parts.map(() => [] as { neighbor: number; edge: number }[]);
  for (const [index, edge] of edges.entries()) {
    const a = adjacency[edge.a];
    const b = adjacency[edge.b];
    if (!a || !b) return rejected('invalid');
    a.push({ neighbor: edge.b, edge: index });
    b.push({ neighbor: edge.a, edge: index });
  }
  const order = [0];
  const visited = new Set(order);
  const parents: (iLoadParent | null)[] = parts.map(() => null);
  for (let i = 0; i < order.length; i++) {
    const current = order[i];
    if (current === undefined) return rejected('invalid');
    const links = adjacency[current];
    if (!links) return rejected('invalid');
    for (const link of links) {
      if (visited.has(link.neighbor)) continue;
      visited.add(link.neighbor);
      parents[link.neighbor] = Object.freeze({ parent: current, edge: link.edge });
      order.push(link.neighbor);
    }
  }
  if (order.length !== members.length) return rejected('invalid');

  let fx = 0,
    fy = 0,
    fz = 0,
    mx = 0,
    my = 0,
    mz = 0;
  for (const part of parts) {
    fx += part.force[0];
    fy += part.force[1];
    fz += part.force[2];
    mx += part.moment[0];
    my += part.moment[1];
    mz += part.moment[2];
  }
  if (Math.hypot(fx, fy, fz) > 0.001 || Math.hypot(mx, my, mz) > 0.001) return uncertain('balance');

  return Object.freeze({
    kind: 'prepared',
    groupId,
    graphRevision,
    representationRevision,
    stepIndex,
    dtSeconds,
    reference,
    provenance,
    parts: Object.freeze(parts),
    edges: Object.freeze(edges),
    order: Object.freeze(order),
    parents: Object.freeze(parents),
  });
}
