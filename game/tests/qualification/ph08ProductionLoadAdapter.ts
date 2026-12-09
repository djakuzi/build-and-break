// Test-only adapter: historical residual fixtures -> actual owner-local production evaluator.
import {
  createRigidGroupRegistry,
  prepareRigidGroupChange,
} from '../../src/construction/assemblies/rigidGroupRegistry';
import { evaluateStructuralLoads } from '../../src/construction/loads/evaluateStructuralLoads';
import type {
  iStructuralLoadSuccess,
  tLoadProvenance,
  tStructuralLoadResult,
} from '../../src/construction/loads/structuralLoad.types';

type LegacyFailure = {
  readonly kind: 'invalid' | 'uncertain';
  readonly reason: string;
  readonly stage: 'adapter' | 'graph' | 'group' | 'evaluation';
  readonly productionKind?: 'rejected' | 'uncertain';
  readonly productionReason?: string;
};
type LegacyResult = iStructuralLoadSuccess | LegacyFailure;

function invalid(stage: LegacyFailure['stage'], reason: string): LegacyFailure {
  return Object.freeze({ kind: 'invalid', stage, reason });
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function denseRecords(value: unknown): value is Record<string, unknown>[] {
  if (!Array.isArray(value)) return false;
  for (let i = 0; i < value.length; i++) {
    if (!Object.hasOwn(value, i) || !record(value[i])) return false;
  }
  return true;
}

function revision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

/** Graph admission is genuine PH05 production code, never a fabricated registry. */
export function prepareProductionFixture(partIds: readonly unknown[], edges: readonly unknown[]) {
  return prepareRigidGroupChange(
    createRigidGroupRegistry(),
    {
      addedPartIds: partIds,
      removedPartIds: [],
      addedEdges: edges,
      removedEdgeIds: [],
      updatedEdges: [],
    },
    { maxParts: 64, maxEdges: 128, maxEdits: 192 },
  );
}

/** Direct contract cases use this unmodified production result, not legacy mapping. */
export { evaluateStructuralLoads };

function compatible(result: tStructuralLoadResult): LegacyResult {
  if (result.kind === 'ok') return result;
  const reason =
    result.reason === 'stale'
      ? 'revision'
      : result.reason === 'unsupported'
        ? 'dof'
        : result.reason;
  return Object.freeze({
    kind: result.kind === 'rejected' ? 'invalid' : 'uncertain',
    stage: 'evaluation',
    reason,
    productionKind: result.kind,
    productionReason: result.reason,
  });
}

/**
 * The old fixtures already contain residual wrenches, not raw observations.
 * Encode that residual as required minus zero external without rebalancing.
 * For bounded native replay this is a fixture-local representation only, not a
 * claim that external gravity was zero or that general native attribution exists.
 */
function solveFixture(input: unknown, provenance: tLoadProvenance): LegacyResult {
  if (
    !record(input) ||
    !denseRecords(input.parts) ||
    !denseRecords(input.edges) ||
    input.parts.length === 0 ||
    !revision(input.graphRevision) ||
    !revision(input.evidenceRevision) ||
    typeof input.complete !== 'boolean' ||
    typeof input.dof !== 'string'
  )
    return invalid('adapter', 'shape');

  const partIds = input.parts.map((part) => part.id);
  const topology = input.edges.map((edge) => ({
    id: edge.id,
    a: edge.a,
    b: edge.b,
    kind: edge.kind,
  }));
  const built = prepareProductionFixture(partIds, topology);
  if (built.kind !== 'ok') return invalid('graph', built.reason);

  const group = built.state.groups[0];
  if (built.state.groups.length !== 1 || !group || group.memberIds.length !== partIds.length)
    return invalid('group', 'single complete rigid group required');

  // Use the real registry revision. Preserve a deliberate mismatch, rather than
  // accidentally making stale legacy evidence fresh during fixture translation.
  const graphRevision =
    input.graphRevision === input.evidenceRevision
      ? built.state.graphRevision
      : built.state.graphRevision + 1;
  const capture = {
    groupId: group.id,
    graphRevision,
    representationRevision: group.representationRevision,
    stepIndex: 1,
    dtSeconds: input.dt,
    reference: input.reference,
    provenance,
    coverage: input.complete ? 'complete' : 'missing',
    parts: input.parts.map((part) => ({
      id: part.id,
      required: { force: part.force, moment: part.moment },
      external: { force: [0, 0, 0], moment: [0, 0, 0] },
    })),
    edges: input.edges.map((edge) => ({
      id: edge.id,
      anchor: edge.anchor,
      forceScale: edge.forceScale,
      momentScale: edge.momentScale,
      dof: input.dof,
    })),
  };
  return compatible(evaluateStructuralLoads(built.state, group.id, capture));
}

export function solveProductionLoad(input: unknown): LegacyResult {
  return solveFixture(input, 'synthetic');
}

export function solveProductionFreefall(input: unknown): LegacyResult {
  return solveFixture(input, 'bounded-freefall');
}
