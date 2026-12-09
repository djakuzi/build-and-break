import type {
  iStructuralEdge,
  iStructuralGraphRejection,
  tStructuralEdgeKind,
  tStructuralTopologyResult,
} from './structuralGraph.types';

function isRecord(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return (
    (prototype === Object.prototype || prototype === null) &&
    Reflect.ownKeys(value).length === keys.length &&
    keys.every((key) => Object.prototype.propertyIsEnumerable.call(value, key))
  );
}

function isBound(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isId(value: unknown): value is number {
  return isBound(value) && value > 0;
}

function isKind(value: unknown): value is tStructuralEdgeKind {
  return (
    value === 'rigid' ||
    value === 'articulated' ||
    value === 'separate-fixed' ||
    value === 'inactive'
  );
}

function rejected(reason: iStructuralGraphRejection['reason']): iStructuralGraphRejection {
  return Object.freeze({ kind: 'rejected', reason });
}

/** Validate and copy an already admitted physical topology projection, not full owner state. */
export function validateStructuralGraph(
  input: unknown,
  bounds: unknown,
): tStructuralTopologyResult {
  if (!isRecord(bounds, ['maxParts', 'maxEdges']) || !isRecord(input, ['partIds', 'edges']))
    return rejected('invalid');
  const { maxParts, maxEdges } = bounds;
  const { partIds, edges } = input;
  if (!isBound(maxParts) || !isBound(maxEdges) || !Array.isArray(partIds) || !Array.isArray(edges))
    return rejected('invalid');
  if (partIds.length > maxParts || edges.length > maxEdges) return rejected('capacity');

  const parts: number[] = [];
  const knownParts = new Set<number>();
  for (let index = 0; index < partIds.length; index++) {
    const part: unknown = partIds[index];
    if (!Object.hasOwn(partIds, index) || !isId(part) || knownParts.has(part))
      return rejected('invalid');
    knownParts.add(part);
    parts.push(part);
  }

  const connections: iStructuralEdge[] = [];
  const knownEdges = new Set<number>();
  for (let index = 0; index < edges.length; index++) {
    const edge: unknown = edges[index];
    if (!Object.hasOwn(edges, index) || !isRecord(edge, ['id', 'a', 'b', 'kind']))
      return rejected('invalid');
    const { id, a, b, kind } = edge;
    if (
      !isId(id) ||
      !isId(a) ||
      !isId(b) ||
      !isKind(kind) ||
      knownEdges.has(id) ||
      a === b ||
      !knownParts.has(a) ||
      !knownParts.has(b)
    )
      return rejected('invalid');
    knownEdges.add(id);
    connections.push(Object.freeze({ id, a, b, kind }));
  }

  parts.sort((a, b) => a - b);
  connections.sort((a, b) => a.id - b.id);
  const topology = Object.freeze({
    partIds: Object.freeze(parts),
    edges: Object.freeze(connections),
  });
  return Object.freeze({ kind: 'ok', topology });
}
