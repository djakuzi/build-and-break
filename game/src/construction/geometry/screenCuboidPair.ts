import type {
  iConstructionPose,
  iConstructionPosition,
  iConstructionRotation,
} from '../../commands/intents/constructionCommand.types';
import { validateConstructionPose } from '../../commands/validateConstructionPose';
import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../../definitions/validation/validateDefinition';

interface iCuboid {
  readonly pose: iConstructionPose;
  readonly halfExtents: readonly [number, number, number];
  readonly axes: readonly [iConstructionPosition, iConstructionPosition, iConstructionPosition];
}

export type tCuboidPairScreen =
  | { readonly kind: 'rejected'; readonly reason: 'invalidShape' | 'invalidValue' }
  | {
      readonly kind: 'screened';
      readonly classification: 'separated' | 'interiorOverlap' | 'uncertain';
      readonly maximumAxisGapMeters: number;
    };

// Numerical uncertainty for this bounded binary64 analytical fixture only.
// This is neither a permitted penetration nor a gameplay clearance tolerance.
const band = 1e-8;
const nearParallel = 1e-8;

function dot(a: iConstructionPosition, b: iConstructionPosition): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: iConstructionPosition, b: iConstructionPosition): iConstructionPosition {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function axes(q: iConstructionRotation): iCuboid['axes'] {
  const { x, y, z, w } = q;
  return [
    { x: 1 - 2 * (y * y + z * z), y: 2 * (x * y + z * w), z: 2 * (x * z - y * w) },
    { x: 2 * (x * y - z * w), y: 1 - 2 * (x * x + z * z), z: 2 * (y * z + x * w) },
    { x: 2 * (x * z + y * w), y: 2 * (y * z - x * w), z: 1 - 2 * (x * x + y * y) },
  ];
}

type tRead =
  | { readonly kind: 'ok'; readonly value: iCuboid }
  | Extract<tCuboidPairScreen, { kind: 'rejected' }>;

function reject(
  reason: 'invalidShape' | 'invalidValue',
): Extract<tCuboidPairScreen, { kind: 'rejected' }> {
  return Object.freeze({ kind: 'rejected', reason });
}

function halfExtent(value: unknown): value is number {
  // Existing definition envelope 0.1..5 m, expressed as half extents.
  return typeof value === 'number' && Number.isFinite(value) && value >= 0.05 && value <= 2.5;
}

function read(input: unknown): tRead {
  const record = readDefinitionRecord(input);
  if (!record || !hasExactDefinitionKeys(record, ['worldFromPart', 'halfExtentsMeters']))
    return reject('invalidShape');
  const extents = readDefinitionRecord(record.halfExtentsMeters);
  if (!extents || !hasExactDefinitionKeys(extents, ['x', 'y', 'z'])) return reject('invalidShape');
  const { x, y, z } = extents;
  if (!halfExtent(x) || !halfExtent(y) || !halfExtent(z)) return reject('invalidValue');
  const pose = validateConstructionPose(record.worldFromPart);
  if (pose.kind === 'rejected') return pose;
  return {
    kind: 'ok',
    value: { pose: pose.value, halfExtents: [x, y, z], axes: axes(pose.value.rotation) },
  };
}

function radius(box: iCuboid, axis: iConstructionPosition): number {
  return (
    box.halfExtents[0] * Math.abs(dot(box.axes[0], axis)) +
    box.halfExtents[1] * Math.abs(dot(box.axes[1], axis)) +
    box.halfExtents[2] * Math.abs(dot(box.axes[2], axis))
  );
}

/**
 * Analytic OBB separating-axis screen: six face normals plus nine edge-cross
 * candidates. A positive gap is a witness on that axis, not Euclidean
 * clearance. Near-degenerate nonzero cross axes prevent an overlap claim
 * unless evaluated reliably; a separating witness still suffices.
 * No native query, authoritative placement, mating or live policy.
 */
export function screenCuboidPair(a: unknown, b: unknown): tCuboidPairScreen {
  const first = read(a);
  if (first.kind === 'rejected') return first;
  const second = read(b);
  if (second.kind === 'rejected') return second;
  const left = first.value,
    right = second.value;
  const p = left.pose.positionMeters,
    q = right.pose.positionMeters;
  const delta = { x: q.x - p.x, y: q.y - p.y, z: q.z - p.z };
  let maximum = -Infinity;
  let ambiguous = false;
  function sample(raw: iConstructionPosition): void {
    const n = Math.hypot(raw.x, raw.y, raw.z);
    if (n === 0) return; // exact parallel axes add no independent separator
    if (n < nearParallel) {
      ambiguous = true;
      return;
    }
    const axis = { x: raw.x / n, y: raw.y / n, z: raw.z / n };
    const gap = Math.abs(dot(delta, axis)) - radius(left, axis) - radius(right, axis);
    maximum = Math.max(maximum, gap);
  }
  for (const axis of [...left.axes, ...right.axes]) sample(axis);
  for (const u of left.axes) for (const v of right.axes) sample(cross(u, v));
  if (!Number.isFinite(maximum)) throw Error('Cuboid analytical screen invariant');
  const classification =
    maximum > band ? 'separated' : maximum < -band && !ambiguous ? 'interiorOverlap' : 'uncertain';
  return Object.freeze({ kind: 'screened', classification, maximumAxisGapMeters: maximum });
}
