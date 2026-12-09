import type { tConstructionMountKey } from '../../commands/intents/constructionCommand.types';
import type { tScopedMounts } from './scopedDefinitionClosure';
import {
  copyScopedConnection,
  copyScopedPart,
  readScopedDocumentInput,
  SCOPED_CONNECTION_CHARGE,
  SCOPED_HEADER_CHARGE,
  SCOPED_MAX_CHARGE,
  SCOPED_MAX_CONNECTIONS,
  SCOPED_MAX_PARTS,
  SCOPED_PART_CHARGE,
} from './scopedStateData';
import type {
  iScopedConnection,
  iScopedDocument,
  iScopedEndpoint,
  iScopedHeader,
  iScopedPart,
} from './scopedState.types';

interface iVisiblePart {
  readonly part: iScopedPart;
  readonly mounts: ReadonlySet<tConstructionMountKey>;
  readonly occupied: Set<tConstructionMountKey>;
}

// A private per-preparation index, never returned as part of the DTO.
// No hidden-owner state, physical connectivity or mount availability claim.
export interface iScopedDocumentClosure {
  addPart(part: iScopedPart, mounts: tScopedMounts): boolean;
  hasEndpoints(connection: iScopedConnection): boolean;
  canIncludeConnection(connection: iScopedConnection): boolean;
  addConnection(connection: iScopedConnection): boolean;
  finish(header: iScopedHeader): iScopedDocument | undefined;
}

// Logical retained charge, not measured heap or encoded network frame size.
export function scopedDocumentCharge(parts: number, connections: number): number | undefined {
  if (
    !Number.isSafeInteger(parts) ||
    parts < 0 ||
    parts > SCOPED_MAX_PARTS ||
    !Number.isSafeInteger(connections) ||
    connections < 0 ||
    connections > SCOPED_MAX_CONNECTIONS
  )
    return undefined;
  const charge =
    SCOPED_HEADER_CHARGE + parts * SCOPED_PART_CHARGE + connections * SCOPED_CONNECTION_CHARGE;
  return Number.isSafeInteger(charge) && charge <= SCOPED_MAX_CHARGE ? charge : undefined;
}

// Called only on locally reconstructed exact plain data, never on a source
// record or arbitrary input. No custom serializer or executable field.
function fits(value: iScopedDocument | iScopedPart | iScopedConnection, cap: number): boolean {
  const json = JSON.stringify(value);
  if (typeof json !== 'string' || json.length > cap) return false;
  for (let i = 0; i < json.length; i++) {
    if (json.charCodeAt(i) > 127) return false;
  }
  return true;
}

export function createScopedDocumentClosure(): iScopedDocumentClosure {
  const parts = new Map<number, iVisiblePart>();
  const connections = new Map<number, iScopedConnection>();

  function addPart(input: iScopedPart, mounts: tScopedMounts): boolean {
    // All parts must be fixed before the first admitted edge. This prevents
    // changing a resolved endpoint after occupancy has been checked.
    if (connections.size !== 0 || parts.size >= SCOPED_MAX_PARTS) return false;
    const part = copyScopedPart(input);
    if (!part || parts.has(part.partId)) return false;
    const keys = new Set(mounts);
    if (mounts.length !== 2 || keys.size !== 2 || !keys.has('minusX') || !keys.has('plusX'))
      return false;
    parts.set(part.partId, { part, mounts: keys, occupied: new Set() });
    return true;
  }

  function hasEndpoints(connection: iScopedConnection): boolean {
    return parts.has(connection.a.partId) && parts.has(connection.b.partId);
  }

  function freeEndpoint(endpoint: iScopedEndpoint): boolean {
    const part = parts.get(endpoint.partId);
    return (
      part !== undefined &&
      part.mounts.has(endpoint.mountKey) &&
      !part.occupied.has(endpoint.mountKey)
    );
  }

  function canIncludeConnection(connection: iScopedConnection): boolean {
    return (
      connections.size < SCOPED_MAX_CONNECTIONS &&
      !connections.has(connection.connectionId) &&
      connection.a.partId !== connection.b.partId &&
      freeEndpoint(connection.a) &&
      freeEndpoint(connection.b)
    );
  }

  function addConnection(input: iScopedConnection): boolean {
    const connection = copyScopedConnection(input);
    if (!connection || !canIncludeConnection(connection)) return false;
    const a = parts.get(connection.a.partId);
    const b = parts.get(connection.b.partId);
    if (!a || !b) return false;
    // No mutation until the entire edge has passed local closure checks.
    a.occupied.add(connection.a.mountKey);
    b.occupied.add(connection.b.mountKey);
    connections.set(connection.connectionId, connection);
    return true;
  }

  function finish(header: iScopedHeader): iScopedDocument | undefined {
    const charge = scopedDocumentCharge(parts.size, connections.size);
    if (charge === undefined) return undefined;
    const sortedParts = Object.freeze(
      [...parts.values()].map((item) => item.part).sort((a, b) => a.partId - b.partId),
    );
    const sortedConnections = Object.freeze(
      [...connections.values()].sort((a, b) => a.connectionId - b.connectionId),
    );

    // Recheck local closure from the owned final set, without callbacks,
    // policy reads, catalog reads or a traversal of any hidden graph.
    const used = new Map<number, Set<tConstructionMountKey>>();
    for (const connection of sortedConnections) {
      if (connection.a.partId === connection.b.partId) return undefined;
      for (const endpoint of [connection.a, connection.b]) {
        const part = parts.get(endpoint.partId);
        if (!part || !part.mounts.has(endpoint.mountKey)) return undefined;
        let occupied = used.get(endpoint.partId);
        if (!occupied) {
          occupied = new Set();
          used.set(endpoint.partId, occupied);
        }
        if (occupied.has(endpoint.mountKey)) return undefined;
        occupied.add(endpoint.mountKey);
      }
    }

    // Only the copied approved header fields enter the document.
    const checked = readScopedDocumentInput({
      schemaVersion: header.schemaVersion,
      participantId: header.participantId,
      completedTick: header.completedTick,
      compatibility: header.compatibility,
      parts: [],
      connections: [],
    });
    if (!checked) return undefined;
    const empty: iScopedDocument = Object.freeze({
      ...checked.header,
      parts: Object.freeze([]),
      connections: Object.freeze([]),
    });
    // Reserve delimiters for up to seven commas in each bounded array.
    const delimiters = SCOPED_MAX_PARTS - 1 + SCOPED_MAX_CONNECTIONS - 1;
    if (!fits(empty, SCOPED_HEADER_CHARGE - delimiters)) return undefined;
    if (
      sortedParts.some((part) => !fits(part, SCOPED_PART_CHARGE)) ||
      sortedConnections.some((connection) => !fits(connection, SCOPED_CONNECTION_CHARGE))
    )
      return undefined;
    const document: iScopedDocument = Object.freeze({
      ...checked.header,
      parts: sortedParts,
      connections: sortedConnections,
    });
    return fits(document, charge) ? document : undefined;
  }

  return Object.freeze({ addPart, hasEndpoints, canIncludeConnection, addConnection, finish });
}
