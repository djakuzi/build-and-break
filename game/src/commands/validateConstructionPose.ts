import {
  hasExactDefinitionKeys,
  readDefinitionRecord,
} from '../definitions/validation/validateDefinition';
import type {
  iConstructionPose,
  tConstructionValidationResult,
} from './intents/constructionCommand.types';
import { acceptConstruction, rejectConstruction } from './intents/constructionCommand.types';

function bounded(value: unknown, limit: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;
}

// Only representational validity; no clearance, reach or native feasibility claim.
export function validateConstructionPose(
  input: unknown,
): tConstructionValidationResult<iConstructionPose> {
  const record = readDefinitionRecord(input);
  if (!record || !hasExactDefinitionKeys(record, ['positionMeters', 'rotation']))
    return rejectConstruction('invalidShape');
  const position = readDefinitionRecord(record.positionMeters);
  const rotation = readDefinitionRecord(record.rotation);
  if (
    !position ||
    !rotation ||
    !hasExactDefinitionKeys(position, ['x', 'y', 'z']) ||
    !hasExactDefinitionKeys(rotation, ['x', 'y', 'z', 'w'])
  )
    return rejectConstruction('invalidShape');

  const { x, y, z } = position;
  const { x: qx, y: qy, z: qz, w: qw } = rotation;
  if (
    !bounded(x, 10) ||
    !bounded(y, 10) ||
    !bounded(z, 10) ||
    !bounded(qx, 1.000001) ||
    !bounded(qy, 1.000001) ||
    !bounded(qz, 1.000001) ||
    !bounded(qw, 1.000001)
  )
    return rejectConstruction('invalidValue');
  const norm = Math.hypot(qx, qy, qz, qw);
  if (norm < 0.999999 || norm > 1.000001) return rejectConstruction('invalidValue');

  return acceptConstruction(
    Object.freeze({
      positionMeters: Object.freeze({ x, y, z }),
      rotation: Object.freeze({ x: qx / norm, y: qy / norm, z: qz / norm, w: qw / norm }),
    }),
  );
}
