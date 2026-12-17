import type {
  iConstructionPose,
  iConstructionPosition,
  iConstructionRotation,
} from '../../commands/intents/constructionCommand.types';
import { validateConstructionPose } from '../../commands/validateConstructionPose';
import type { iDefinitionCatalog } from '../../definitions/catalog/catalog.types';
import { resolvePartDefinition } from '../../definitions/parts/resolvePartDefinition';
import {
  hasExactDefinitionKeys,
  readDefinitionArray,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';
import type { iRigidConstructionDraftState } from '../operations/createRigidConstructionDraft';

type tTensor = readonly [number, number, number, number, number, number, number, number, number];

export interface iRigidMemberGeometry {
  readonly partId: number;
  readonly configRevision: number;
  readonly bodyFromPart: iConstructionPose;
  readonly halfExtentsMeters: iConstructionPosition;
  readonly densityKgPerM3: number;
  readonly nominalMassKg: number;
}

export interface iRigidGroupGeometry {
  readonly draftRevision: number;
  readonly graphRevision: number;
  readonly groupId: number;
  readonly representationRevision: number;
  readonly referenceMemberId: number;
  readonly worldFromBody: iConstructionPose;
  readonly members: readonly iRigidMemberGeometry[];
  readonly nominalMassKg: number;
  readonly nominalBodyComMeters: iConstructionPosition;
  readonly nominalBodyComTensorKgM2: tTensor;
}

export type tRigidGroupGeometryResult =
  | { readonly kind: 'prepared'; readonly value: iRigidGroupGeometry }
  | {
      readonly kind: 'rejected';
      readonly reason: 'invalidCapture' | 'staleCapture' | 'missingGroup';
    };

function reject(
  reason: Extract<tRigidGroupGeometryResult, { kind: 'rejected' }>['reason'],
): tRigidGroupGeometryResult {
  return Object.freeze({ kind: 'rejected', reason });
}

function invariant(): never {
  throw Error('Incoherent trusted rigid geometry sources');
}

function vector(x: number, y: number, z: number): iConstructionPosition {
  return Object.freeze({ x, y, z });
}

function conjugate(q: iConstructionRotation): iConstructionRotation {
  return { x: -q.x, y: -q.y, z: -q.z, w: q.w };
}

function multiply(a: iConstructionRotation, b: iConstructionRotation): iConstructionRotation {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

function rotate(q: iConstructionRotation, p: iConstructionPosition): iConstructionPosition {
  const t = multiply(multiply(q, { ...p, w: 0 }), conjugate(q));
  return vector(t.x, t.y, t.z);
}

function relative(body: iConstructionPose, part: iConstructionPose): iConstructionPose {
  const inverse = conjugate(body.rotation);
  const a = body.positionMeters,
    b = part.positionMeters;
  const q = multiply(inverse, part.rotation);
  const n = Math.hypot(q.x, q.y, q.z, q.w);
  if (!Number.isFinite(n) || n === 0) return invariant();
  return Object.freeze({
    positionMeters: rotate(inverse, vector(b.x - a.x, b.y - a.y, b.z - a.z)),
    rotation: Object.freeze({ x: q.x / n, y: q.y / n, z: q.z / n, w: q.w / n }),
  });
}

function nominalTensor(
  members: readonly iRigidMemberGeometry[],
  com: iConstructionPosition,
): tTensor {
  let xx = 0,
    yy = 0,
    zz = 0,
    xy = 0,
    xz = 0,
    yz = 0;
  for (const member of members) {
    const { x, y, z } = member.halfExtentsMeters;
    const m = member.nominalMassKg;
    const ix = (m * (y * y + z * z)) / 3,
      iy = (m * (x * x + z * z)) / 3,
      iz = (m * (x * x + y * y)) / 3;
    const q = member.bodyFromPart.rotation;
    const a = rotate(q, vector(1, 0, 0)),
      b = rotate(q, vector(0, 1, 0)),
      c = rotate(q, vector(0, 0, 1));
    const p = member.bodyFromPart.positionMeters;
    const dx = p.x - com.x,
      dy = p.y - com.y,
      dz = p.z - com.z;
    // Rotate each local central cuboid tensor into body axes, then shift
    // to the aggregate nominal COM using the parallel-axis theorem.
    xx += ix * a.x * a.x + iy * b.x * b.x + iz * c.x * c.x + m * (dy * dy + dz * dz);
    yy += ix * a.y * a.y + iy * b.y * b.y + iz * c.y * c.y + m * (dx * dx + dz * dz);
    zz += ix * a.z * a.z + iy * b.z * b.z + iz * c.z * c.z + m * (dx * dx + dy * dy);
    xy += ix * a.x * a.y + iy * b.x * b.y + iz * c.x * c.y - m * dx * dy;
    xz += ix * a.x * a.z + iy * b.x * b.z + iz * c.x * c.z - m * dx * dz;
    yz += ix * a.y * a.z + iy * b.y * b.z + iz * c.y * c.z - m * dy * dz;
  }
  if (![xx, yy, zz, xy, xz, yz].every(Number.isFinite)) return invariant();
  return Object.freeze([xx, xy, xz, xy, yy, yz, xz, yz, zz]);
}

/**
 * Pure nominal cuboid geometry for a trusted computed construction draft.
 * Capture is a bounded qualification snapshot of the exact selected group,
 * supplied by a trusted coherent source (not pose authority or a decoder).
 * It uses the existing +/-10 m qualification pose envelope, not a live bound.
 * No clearance, overlap, mating eligibility, velocity, native descriptor,
 * representation revision update, allocation or publication.
 */
export function prepareRigidGroupGeometry(
  catalog: iDefinitionCatalog,
  state: iRigidConstructionDraftState,
  groupId: number,
  capture: unknown,
): tRigidGroupGeometryResult {
  const group = state.topology.groups.find((g) => g.id === groupId);
  if (!group) return reject('missingGroup');
  const record = readDefinitionRecord(capture);
  if (
    !record ||
    !hasExactDefinitionKeys(record, [
      'draftRevision',
      'graphRevision',
      'groupId',
      'representationRevision',
      'parts',
    ])
  )
    return reject('invalidCapture');
  if (
    record.draftRevision !== state.revision ||
    record.graphRevision !== state.topology.graphRevision ||
    record.groupId !== group.id ||
    record.representationRevision !== group.representationRevision
  )
    return reject('staleCapture');
  const array = readDefinitionArray(record.parts, group.memberIds.length, group.memberIds.length);
  if (array.kind === 'rejected') return reject('invalidCapture');
  const poses = new Map<number, iConstructionPose>();
  for (const input of array.value) {
    const item = readDefinitionRecord(input);
    if (
      !item ||
      !hasExactDefinitionKeys(item, ['partId', 'configRevision', 'worldFromPart']) ||
      typeof item.partId !== 'number' ||
      !group.memberIds.includes(item.partId) ||
      poses.has(item.partId)
    )
      return reject('invalidCapture');
    const part = state.parts.find((p) => p.partId === item.partId);
    if (!part) return invariant();
    if (item.configRevision !== part.configRevision) return reject('staleCapture');
    const pose = validateConstructionPose(item.worldFromPart);
    if (pose.kind === 'rejected') return reject('invalidCapture');
    poses.set(item.partId, pose.value);
  }
  const worldFromBody = poses.get(group.referenceMemberId);
  if (!worldFromBody) return invariant();
  const members: iRigidMemberGeometry[] = [];
  let mass = 0,
    sx = 0,
    sy = 0,
    sz = 0;
  for (const partId of group.memberIds) {
    const part = state.parts.find((p) => p.partId === partId),
      pose = poses.get(partId);
    if (!part || !pose) return invariant();
    const definition = catalog.readPart(part.definitionRef);
    if (definition.kind !== 'ok') return invariant();
    const resolved = resolvePartDefinition(
      definition.value,
      catalog.readMaterial,
      part.configuration,
    );
    if (resolved.kind !== 'ok') return invariant();
    const geometry = resolved.value;
    const material = catalog.readMaterial(geometry.materialRef);
    if (material.kind !== 'ok') return invariant();
    const bodyFromPart =
      partId === group.referenceMemberId
        ? Object.freeze({
            positionMeters: vector(0, 0, 0),
            rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
          })
        : relative(worldFromBody, pose);
    const m = geometry.nominalMassKg,
      p = bodyFromPart.positionMeters;
    mass += m;
    sx += m * p.x;
    sy += m * p.y;
    sz += m * p.z;
    members.push(
      Object.freeze({
        partId,
        configRevision: part.configRevision,
        bodyFromPart,
        halfExtentsMeters: vector(
          geometry.lengthMeters / 2,
          geometry.widthMeters / 2,
          geometry.heightMeters / 2,
        ),
        densityKgPerM3: material.value.densityKgPerM3,
        nominalMassKg: m,
      }),
    );
  }
  if (!Number.isFinite(mass) || mass <= 0) return invariant();
  const com = vector(sx / mass, sy / mass, sz / mass);
  return Object.freeze({
    kind: 'prepared',
    value: Object.freeze({
      draftRevision: state.revision,
      graphRevision: state.topology.graphRevision,
      groupId: group.id,
      representationRevision: group.representationRevision,
      referenceMemberId: group.referenceMemberId,
      worldFromBody,
      members: Object.freeze(members),
      nominalMassKg: mass,
      nominalBodyComMeters: com,
      nominalBodyComTensorKgM2: nominalTensor(members, com),
    }),
  });
}
