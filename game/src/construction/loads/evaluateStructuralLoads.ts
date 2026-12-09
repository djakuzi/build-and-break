import type { iRigidGroupRegistry } from '../assemblies/rigidGroupRegistry';
import { collectLoadEvidence } from './collectLoadEvidence';
import { resolveTreeLoads } from './resolveTreeLoads';
import { resolveCyclicLoads } from './resolveCyclicLoads';
import type {
  iLoadWrench,
  iPreparedLoadGroup,
  iStructuralEdgeLoad,
  tLoadFailure,
  tLoadVector,
  tStructuralLoadResult,
} from './structuralLoad.types';

function zero(): tLoadVector {
  return [0, 0, 0];
}

function cross(a: tLoadVector, b: tLoadVector): tLoadVector {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function accumulate(a: tLoadVector, b: tLoadVector, sign: number): tLoadVector {
  return [a[0] + sign * b[0], a[1] + sign * b[1], a[2] + sign * b[2]];
}

function finite(value: tLoadVector): boolean {
  return value.every(Number.isFinite);
}

function uncertain(reason: 'numerical' | 'residual'): tLoadFailure {
  return Object.freeze({ kind: 'uncertain', reason });
}

function isFailure(value: readonly iStructuralEdgeLoad[] | tLoadFailure): value is tLoadFailure {
  return 'kind' in value;
}

/** Reconstruct endpoint balance independently of the solver's reduced equations. */
function certify(
  data: iPreparedLoadGroup,
  loads: readonly iStructuralEdgeLoad[],
  method: 'tree' | 'cycle',
): tStructuralLoadResult {
  if (loads.length !== data.edges.length) return uncertain('residual');
  const balance: iLoadWrench[] = data.parts.map(() => ({ force: zero(), moment: zero() }));
  let objective = 0;
  for (const [index, edge] of data.edges.entries()) {
    const load = loads[index];
    if (!load || load.id !== edge.id) return uncertain('residual');
    if (!finite(load.force) || !finite(load.moment)) return uncertain('numerical');

    const momentAtReference = accumulate(load.moment, cross(edge.r, load.force), 1);
    if (!finite(momentAtReference)) return uncertain('numerical');
    for (const [part, sign] of [
      [edge.a, -1],
      [edge.b, 1],
    ] as const) {
      const current = balance[part];
      if (!current) return uncertain('residual');
      const force = accumulate(current.force, load.force, sign);
      const moment = accumulate(current.moment, momentAtReference, sign);
      if (!finite(force) || !finite(moment)) return uncertain('numerical');
      balance[part] = { force, moment };
    }
    for (const component of load.force) objective += (component / edge.forceScale) ** 2;
    for (const component of load.moment) objective += (component / edge.momentScale) ** 2;
  }
  if (!Number.isFinite(objective)) return uncertain('numerical');

  let maxForceResidual = 0;
  let maxMomentResidual = 0;
  let totalForce = zero();
  let totalMoment = zero();
  // Includes the minimum-ID root omitted from the cyclic solve.
  for (const [index, part] of data.parts.entries()) {
    const actual = balance[index];
    if (!actual) return uncertain('residual');
    const forceError = Math.hypot(...accumulate(actual.force, part.force, -1));
    const momentError = Math.hypot(...accumulate(actual.moment, part.moment, -1));
    if (!Number.isFinite(forceError) || !Number.isFinite(momentError))
      return uncertain('numerical');
    if (
      forceError > 0.001 + 0.01 * Math.hypot(...part.force) ||
      momentError > 0.001 + 0.01 * Math.hypot(...part.moment)
    )
      return uncertain('residual');
    maxForceResidual = Math.max(maxForceResidual, forceError);
    maxMomentResidual = Math.max(maxMomentResidual, momentError);
    totalForce = accumulate(totalForce, part.force, 1);
    totalMoment = accumulate(totalMoment, part.moment, 1);
  }
  if (!finite(totalForce) || !finite(totalMoment)) return uncertain('numerical');
  if (Math.hypot(...totalForce) > 0.001 || Math.hypot(...totalMoment) > 0.001)
    return Object.freeze({ kind: 'uncertain', reason: 'balance' });

  return Object.freeze({
    kind: 'ok',
    quality: 'approximate',
    method,
    groupId: data.groupId,
    graphRevision: data.graphRevision,
    representationRevision: data.representationRevision,
    stepIndex: data.stepIndex,
    dtSeconds: data.dtSeconds,
    reference: Object.freeze([...data.reference] as const),
    provenance: data.provenance,
    loads: Object.freeze(
      loads.map((load) =>
        Object.freeze({
          id: load.id,
          force: Object.freeze([...load.force] as const),
          moment: Object.freeze([...load.moment] as const),
        }),
      ),
    ),
    objective,
    maxForceResidual,
    maxMomentResidual,
  });
}

/**
 * Pure owner-local approximate load calculation for one projected rigid group.
 * No live binding, material-strength decision, topology publication or native reaction claim.
 * Unsupported or incomplete observations never produce a successful zero-load fallback.
 */
export function evaluateStructuralLoads(
  registry: iRigidGroupRegistry,
  groupId: number,
  capture: unknown,
): tStructuralLoadResult {
  const data = collectLoadEvidence(registry, groupId, capture);
  if (data.kind !== 'prepared') return data;
  const method = data.edges.length === data.parts.length - 1 ? 'tree' : 'cycle';
  const loads = method === 'tree' ? resolveTreeLoads(data) : resolveCyclicLoads(data);
  if (isFailure(loads)) return loads;
  return certify(data, loads, method);
}
