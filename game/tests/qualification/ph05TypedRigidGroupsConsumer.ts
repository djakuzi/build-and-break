import { findRigidComponents } from '../../src/construction/graph/findRigidComponents';
import {
  createRigidGroupRegistry,
  prepareRigidGroupChange,
} from '../../src/construction/assemblies/rigidGroupRegistry';
import type { iRigidGroupRegistry } from '../../src/construction/assemblies/rigidGroupRegistry';
import { reserveRigidGroupIds } from '../../src/construction/assemblies/rigidGroupId';
import type {
  iStructuralEdge,
  tStructuralEdgeKind,
} from '../../src/construction/graph/structuralGraph.types';
import type { iGraphEdgeUpdate } from '../../src/construction/graph/graphChange.types';

interface iDelta {
  addedPartIds: number[];
  removedPartIds: number[];
  addedEdges: iStructuralEdge[];
  removedEdgeIds: number[];
  updatedEdges: iGraphEdgeUpdate[];
}
const bounds = { maxParts: 32, maxEdges: 96, maxEdits: 128 };
const delta = (d: Partial<iDelta> = {}): iDelta => ({
  addedPartIds: [],
  removedPartIds: [],
  addedEdges: [],
  removedEdgeIds: [],
  updatedEdges: [],
  ...d,
});
const edge = (
  id: number,
  a: number,
  b: number,
  kind: tStructuralEdgeKind = 'rigid',
): iStructuralEdge => ({ id, a, b, kind });
const sort = (items: Iterable<number>) => [...items].sort((a, b) => a - b);
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function ensure(ok: unknown, label: string): asserts ok {
  if (!ok) throw Error(label);
}
function frozen(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return true;
  return Object.isFrozen(value) && Object.values(value).every(frozen);
}
// Independent whole-edge-list BFS, also used on the union of old/final rigid edges.
function bfs(parts: readonly number[], edges: readonly { a: number; b: number }[]): number[][] {
  const remaining = new Set(parts);
  const groups: number[][] = [];
  while (remaining.size) {
    const start = Math.min(...remaining),
      queue = [start];
    remaining.delete(start);
    for (const p of queue)
      for (const e of edges) {
        const next = e.a === p ? e.b : e.b === p ? e.a : null;
        if (next !== null && remaining.delete(next)) queue.push(next);
      }
    groups.push(sort(queue));
  }
  return groups;
}
const rigid = (edges: readonly iStructuralEdge[]) => edges.filter((e) => e.kind === 'rigid');

const MAX = Number.MAX_SAFE_INTEGER;
function reference(s: iRigidGroupRegistry, d: iDelta) {
  const old = s.graph.topology;
  const parts = sort(
    old.partIds.filter((p) => !d.removedPartIds.includes(p)).concat(d.addedPartIds),
  );
  const edges = old.edges
    .filter((e) => !d.removedEdgeIds.includes(e.id))
    .map((e) => ({ ...e, kind: d.updatedEdges.find((u) => u.id === e.id)?.kind ?? e.kind }))
    .concat(d.addedEdges)
    .sort((a, b) => a.id - b.id);
  const oldRigid = rigid(old.edges),
    newRigid = rigid(edges),
    components = bfs(parts, newRigid);
  let high = BigInt(s.groupHighWater);
  const groups = components.map((memberIds) => {
    const retained = s.groups.find((g) => eq(g.memberIds, memberIds));
    if (retained) return retained;
    const referenceMemberId = memberIds[0];
    ensure(referenceMemberId !== undefined, 'empty reference');
    return { id: Number(++high), representationRevision: 1, memberIds, referenceMemberId };
  });
  const seeds = new Set([...d.addedPartIds, ...d.removedPartIds]);
  for (const [left, right] of [
    [oldRigid, newRigid],
    [newRigid, oldRigid],
  ] as const)
    for (const e of left)
      if (!right.some((f) => eq(e, f))) {
        seeds.add(e.a);
        seeds.add(e.b);
      }
  const closure = bfs(sort(new Set([...old.partIds, ...parts])), oldRigid.concat(newRigid))
    .filter((c) => c.some((p) => seeds.has(p)))
    .flat();
  const affectedOldPartIds = old.partIds.filter((p) => closure.includes(p)),
    affectedFinalPartIds = parts.filter((p) => closure.includes(p));
  const lookup = (p: number) => {
    const g = groups.find((g) => g.memberIds.includes(p));
    ensure(g, 'missing semantic group');
    return g.id;
  };
  const quotient = edges
    .filter((e) => e.kind === 'articulated' || e.kind === 'separate-fixed')
    .map((e) => ({ id: e.id, a: lookup(e.a), b: lookup(e.b), kind: e.kind }));
  ensure(
    quotient.every((e) => e.a !== e.b),
    'oracle internal constraint',
  );
  const before = s.groups.map((g) => g.id),
    after = groups.map((g) => g.id);
  const changed = !eq(old, { partIds: parts, edges });
  return {
    topology: { partIds: parts, edges },
    groups,
    groupHighWater: Number(high),
    graphRevision: s.graphRevision + Number(changed),
    articulatedGraph: { edges: quotient, assemblies: bfs(after, quotient) },
    createdGroupIds: sort(after.filter((i) => !before.includes(i))),
    retiredGroupIds: sort(before.filter((i) => !after.includes(i))),
    retainedGroupIds: sort(after.filter((i) => before.includes(i))),
    affectedOldPartIds,
    affectedFinalPartIds,
    visitedPartCount: affectedFinalPartIds.length,
    changed,
  };
}
export function run() {
  const cases: { name: string; pass: boolean }[] = [],
    failures: { name: string; error: string }[] = [];
  const observations = {
    exhaustive: 0,
    seeded: 0,
    sequential: 0,
    named: 0,
    negative: 0,
    boundary: 0,
    invariant: 0,
    exhaustiveNoop: 0,
    seededNoop: 0,
    maxAffected: 0,
    seed: 0x5eed0501,
    sequenceSeed: 0x5eed0502,
    upstreamPartRejects: 0,
    upstreamEdgeRejects: 0,
    sequenceHighWater: 0,
  };
  type tCategory =
    'exhaustive' | 'seeded' | 'sequential' | 'named' | 'negative' | 'boundary' | 'invariant';
  function test(name: string, category: tCategory, fn: () => void) {
    observations[category]++;
    try {
      fn();
      cases.push({ name, pass: true });
    } catch (e) {
      cases.push({ name, pass: false });
      failures.push({ name, error: String(e) });
    }
  }
  function accepted(s: iRigidGroupRegistry, d: iDelta, measure = true) {
    const before = JSON.stringify(s),
      input = JSON.stringify(d),
      r = prepareRigidGroupChange(s, d, bounds);
    ensure(r.kind === 'ok', 'unexpected reject ' + JSON.stringify(r));
    const {
      state,
      createdGroupIds,
      retiredGroupIds,
      retainedGroupIds,
      affectedOldPartIds,
      affectedFinalPartIds,
      visitedPartCount,
      changed,
    } = r;
    const actual = {
      topology: state.graph.topology,
      groups: state.groups,
      groupHighWater: state.groupHighWater,
      graphRevision: state.graphRevision,
      articulatedGraph: state.articulatedGraph,
      createdGroupIds,
      retiredGroupIds,
      retainedGroupIds,
      affectedOldPartIds,
      affectedFinalPartIds,
      visitedPartCount,
      changed,
    };
    ensure(eq(actual, reference(s, d)), 'independent registry mismatch ' + JSON.stringify(d));
    ensure(
      eq(
        state.groups.map((group) => group.memberIds),
        findRigidComponents(state.graph),
      ),
      'full partition cross-check',
    );
    for (const g of state.groups) {
      const old = s.groups.find((o) => eq(o.memberIds, g.memberIds));
      ensure(
        old
          ? g === old && retainedGroupIds.includes(g.id)
          : createdGroupIds.includes(g.id) && !s.groups.some((o) => o.id === g.id),
        'record identity',
      );
    }
    ensure(
      frozen(r) && JSON.stringify(s) === before && JSON.stringify(d) === input,
      'mutation/freeze',
    );
    if (measure) observations.maxAffected = Math.max(observations.maxAffected, visitedPartCount);
    return r;
  }
  const initial = (parts: number[], edges: iStructuralEdge[] = []) =>
    accepted(createRigidGroupRegistry(), delta({ addedPartIds: parts, addedEdges: edges }), false)
      .state;
  const ids = (s: iRigidGroupRegistry) => s.groups.map((g) => g.id);
  function reject(s: iRigidGroupRegistry, d: unknown, reason: string, limits: unknown = bounds) {
    const before = JSON.stringify(s),
      input = JSON.stringify(d),
      lim = JSON.stringify(limits);
    const r = prepareRigidGroupChange(s, d, limits);
    ensure(
      r.kind === 'rejected' && r.reason === reason && frozen(r),
      'expected ' + reason + ' got ' + JSON.stringify(r),
    );
    ensure(
      JSON.stringify(s) === before && JSON.stringify(d) === input && JSON.stringify(limits) === lim,
      'reject mutation',
    );
    ensure(!accepted(s, delta()).changed, 'no-op after reject');
  }
  const pairs = [
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ] as const;
  for (let from = 0; from < 64; from++)
    for (let to = 0; to < 64; to++)
      test('exhaustive ' + from + '/' + to, 'exhaustive', () => {
        let next = 0;
        const start = pairs.flatMap(([a, b], i) => (from & (1 << i) ? [edge(++next, a, b)] : []));
        const s = initial([1, 2, 3, 4], start);
        const removed = start
          .filter((e) => !(to & (1 << pairs.findIndex(([a, b]) => a === e.a && b === e.b))))
          .map((e) => e.id);
        const added = pairs.flatMap(([a, b], i) =>
          to & (1 << i) && !(from & (1 << i)) ? [edge(++next, a, b)] : [],
        );
        const r = accepted(s, delta({ removedEdgeIds: removed, addedEdges: added }));
        if (from === to) {
          ensure(!r.changed && r.visitedPartCount === 0, 'no-op');
          observations.exhaustiveNoop++;
        }
      });
  const slots: readonly (readonly [number, number, tStructuralEdgeKind])[] = [
    [1, 2, 'rigid'],
    [1, 2, 'rigid'],
    [2, 3, 'rigid'],
    [3, 4, 'rigid'],
    [4, 5, 'rigid'],
    [5, 6, 'inactive'],
    [7, 8, 'rigid'],
    [8, 9, 'rigid'],
    [9, 10, 'rigid'],
    [11, 12, 'rigid'],
    [2, 8, 'articulated'],
    [3, 9, 'separate-fixed'],
  ];
  const bit = () => {
    observations.seed = (Math.imul(observations.seed, 1664525) + 1013904223) >>> 0;
    return observations.seed >>> 31;
  };
  for (let i = 0; i < 256; i++)
    test('seeded ' + i, 'seeded', () => {
      let high = 0;
      const start: iStructuralEdge[] = [],
        removed: number[] = [],
        added: (readonly [number, number, tStructuralEdgeKind])[] = [];
      for (const slot of slots) {
        const [a, b, k] = slot,
          x = bit(),
          y = bit();
        if (x) {
          const id = ++high;
          start.push(edge(id, a, b, k));
          if (!y) removed.push(id);
        } else if (y) added.push(slot);
      }
      const s = initial(
        Array.from({ length: 12 }, (_, j) => j + 1),
        start,
      );
      const r = accepted(
        s,
        delta({
          removedEdgeIds: removed,
          addedEdges: added.map(([a, b, k]) => edge(++high, a, b, k)),
        }),
      );
      if (!r.changed) observations.seededNoop++;
    });

  // Test-only upstream authority, not a production World or Connection allocator.
  let timeline = createRigidGroupRegistry(),
    partHigh = 0,
    edgeHigh = 0;
  const retired = new Set<number>();
  function authorized(d: iDelta) {
    return d.addedPartIds.every((p) => p > partHigh) && d.addedEdges.every((e) => e.id > edgeHigh);
  }
  function commit(d: iDelta) {
    ensure(authorized(d), 'upstream ID reuse');
    const r = accepted(timeline, d);
    for (const id of r.retiredGroupIds) retired.add(id);
    ensure(
      r.state.groups.every((g) => !retired.has(g.id)),
      'retired group returned',
    );
    partHigh = Math.max(partHigh, ...d.addedPartIds);
    edgeHigh = Math.max(edgeHigh, ...d.addedEdges.map((e) => e.id));
    timeline = r.state;
    observations.sequenceHighWater = timeline.groupHighWater;
  }
  for (let cycle = 0; cycle < 16; cycle++)
    for (let step = 0; step < 8; step++)
      test('sequence ' + cycle + '/' + step, 'sequential', () => {
        if (step === 0) {
          const p = Array.from({ length: 4 }, (_, i) => partHigh + i + 1);
          const a = p[0],
            b = p[1];
          ensure(a !== undefined && b !== undefined, 'sequence parts');
          commit(delta({ addedPartIds: p, addedEdges: [edge(edgeHigh + 1, a, b)] }));
          return;
        }
        if (step === 6) {
          commit(
            delta({
              removedPartIds: [...timeline.graph.topology.partIds],
              removedEdgeIds: timeline.graph.topology.edges.map((e) => e.id),
            }),
          );
          return;
        }
        if (step === 7) {
          const p = delta({ addedPartIds: [partHigh] }),
            e = delta({ addedEdges: [edge(edgeHigh, partHigh - 1, partHigh)] });
          ensure(!authorized(p), 'adapter retired part');
          observations.upstreamPartRejects++;
          ensure(!authorized(e), 'adapter retired edge');
          observations.upstreamEdgeRejects++;
          commit(delta());
          return;
        }
        const p = timeline.graph.topology.partIds,
          old = timeline.graph.topology.edges;
        let next = edgeHigh;
        const add: iStructuralEdge[] = [],
          remove: number[] = [];
        for (const [x, y] of pairs) {
          const a = p[x - 1],
            b = p[y - 1];
          ensure(a !== undefined && b !== undefined, 'sequence member');
          observations.sequenceSeed =
            (Math.imul(observations.sequenceSeed, 1664525) + 1013904223) >>> 0;
          const want = observations.sequenceSeed >>> 31,
            existing = old.find((e) => e.a === a && e.b === b);
          if (want && !existing) add.push(edge(++next, a, b));
          if (!want && existing) remove.push(existing.id);
        }
        commit(delta({ addedEdges: add, removedEdgeIds: remove }));
      });
  const named = (name: string, fn: () => void) => test(name, 'named', fn);
  named('empty no-op', () => {
    const s = createRigidGroupRegistry(),
      r = accepted(s, delta());
    ensure(
      r.state.groupHighWater === 0 && r.state.graphRevision === 0 && r.state.groups.length === 0,
      'empty',
    );
  });
  named('singleton attach detach', () => {
    const s = initial([1]);
    const r = accepted(s, delta({ addedPartIds: [2], addedEdges: [edge(1, 1, 2)] }));
    ensure(eq(ids(r.state), [2]) && eq(r.retiredGroupIds, [1]), 'attach');
    const t = accepted(r.state, delta({ removedPartIds: [2], removedEdgeIds: [1] }));
    ensure(eq(ids(t.state), [3]), 'detach');
  });
  named('triangle alternate then bridge', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3), edge(3, 1, 3)]);
    const r = accepted(s, delta({ removedEdgeIds: [3] }));
    ensure(r.state.groups[0] === s.groups[0] && r.state.graphRevision === 2, 'alternate');
    ensure(eq(ids(accepted(r.state, delta({ removedEdgeIds: [2] })).state), [2, 3]), 'bridge');
  });
  named('parallel first last', () => {
    const s = initial([1, 2], [edge(1, 1, 2), edge(2, 1, 2)]);
    const r = accepted(s, delta({ removedEdgeIds: [1] }));
    ensure(eq(ids(r.state), [1]), 'parallel');
    ensure(eq(ids(accepted(r.state, delta({ removedEdgeIds: [2] })).state), [2, 3]), 'last');
  });
  named('joint nonbridge removal', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3), edge(3, 1, 3)]);
    ensure(
      eq(ids(accepted(s, delta({ removedEdgeIds: [1] })).state), [1]) &&
        eq(ids(accepted(s, delta({ removedEdgeIds: [2] })).state), [1]),
      'single',
    );
    ensure(eq(ids(accepted(s, delta({ removedEdgeIds: [1, 2] })).state), [2, 3]), 'joint');
  });
  named('batch versus sequential', () => {
    const s = initial([1, 2, 3], [edge(1, 1, 2), edge(2, 2, 3)]);
    const a = accepted(s, delta({ removedEdgeIds: [2], addedEdges: [edge(3, 1, 3)] })),
      b = accepted(
        accepted(s, delta({ removedEdgeIds: [2] })).state,
        delta({ addedEdges: [edge(3, 1, 3)] }),
      );
    ensure(eq(ids(a.state), [1]) && eq(ids(b.state), [4]), 'batch identities');
  });
  named('untouched group', () => {
    const s = initial([1, 2, 3, 4, 5], [edge(1, 1, 2), edge(2, 2, 3), edge(3, 4, 5)]);
    const r = accepted(s, delta({ removedEdgeIds: [2] }));
    ensure(
      eq(ids(r.state), [3, 4, 2]) && r.state.groups[2] === s.groups[1] && r.visitedPartCount === 3,
      'untouched',
    );
  });
  named('inactive same kind', () => {
    const s = initial([1, 2], [edge(1, 1, 2, 'inactive')]);
    const r = accepted(s, delta({ updatedEdges: [{ id: 1, kind: 'rigid' }] }));
    ensure(eq(ids(r.state), [3]), 'activate');
    ensure(!accepted(r.state, delta({ updatedEdges: [{ id: 1, kind: 'rigid' }] })).changed, 'same');
  });
  named('nonrigid semantic quotient remap', () => {
    const s = initial(
      [10, 20, 30, 40],
      [
        edge(1, 10, 20),
        edge(2, 20, 30, 'articulated'),
        edge(3, 10, 30, 'articulated'),
        edge(4, 30, 40, 'separate-fixed'),
      ],
    );
    const r = accepted(s, delta({ removedEdgeIds: [1] }));
    ensure(
      eq(ids(r.state), [4, 5, 2, 3]) &&
        eq(r.state.articulatedGraph.assemblies, [[2, 3, 4, 5]]) &&
        eq(r.state.articulatedGraph.edges, [
          { id: 2, a: 5, b: 2, kind: 'articulated' },
          { id: 3, a: 4, b: 2, kind: 'articulated' },
          { id: 4, a: 2, b: 3, kind: 'separate-fixed' },
        ]),
      'semantic quotient',
    );
    const t = accepted(r.state, delta({ removedEdgeIds: [2] }));
    ensure(t.visitedPartCount === 0 && eq(t.retainedGroupIds, [2, 3, 4, 5]), 'nonrigid only');
  });
  named('repeated empty rebuild', () => {
    const s = initial([1]);
    const r = accepted(s, delta({ removedPartIds: [1] }));
    const t = accepted(r.state, delta({ addedPartIds: [2] }));
    ensure(
      r.state.groupHighWater === 1 &&
        eq(ids(t.state), [2]) &&
        !t.state.groups.some((g) => g.id === 1) &&
        s.groups.some((g) => g.id === 1),
      'retired ID',
    );
  });
  named('independent instances', () => {
    const a = initial([1]),
      b = initial([1]);
    ensure(eq(ids(a), ids(b)) && a !== b && a.groups[0] !== b.groups[0], 'independent');
  });
  named('competing candidates', () => {
    const s = initial([1]);
    const a = accepted(s, delta({ addedPartIds: [2] })),
      b = accepted(s, delta({ addedPartIds: [3] }));
    ensure(
      eq(a.createdGroupIds, b.createdGroupIds) && s.groupHighWater === 1 && a.state !== b.state,
      'alternative not publication',
    );
  });
  named('immutable caller copies', () => {
    const d = delta({ addedPartIds: [1, 2], addedEdges: [edge(1, 1, 2)] }),
      r = accepted(createRigidGroupRegistry(), d);
    d.addedPartIds.push(3);
    d.addedEdges[0] = edge(9, 1, 2);
    ensure(
      eq(r.state.graph.topology.partIds, [1, 2]) && r.state.graph.topology.edges[0]?.id === 1,
      'copy',
    );
  });
  named('exact capacity', () => {
    const r = accepted(
      createRigidGroupRegistry(),
      delta({
        addedPartIds: Array.from({ length: 32 }, (_, i) => i + 1),
        addedEdges: Array.from({ length: 96 }, (_, i) => edge(i + 1, 1, 2)),
      }),
    );
    ensure(r.state.groupHighWater === 31 && r.visitedPartCount === 32, 'capacity');
  });
  const s = initial([1, 2, 3], [edge(1, 1, 2)]);
  const negatives: readonly (readonly [string, unknown, string, unknown?])[] = [
    ['malformed delta', null, 'invalid'],
    ['extra bounds', delta(), 'invalid', { ...bounds, extra: 0 }],
    ['duplicate part', delta({ addedPartIds: [4, 4] }), 'invalid'],
    ['stale edge', delta({ removedEdgeIds: [9] }), 'invalid'],
    [
      'conflicting update',
      delta({ removedEdgeIds: [1], updatedEdges: [{ id: 1, kind: 'inactive' }] }),
      'invalid',
    ],
    ['dangling endpoint', delta({ removedPartIds: [1] }), 'invalid'],
    ['capacity', delta({ addedPartIds: Array.from({ length: 30 }, (_, i) => i + 4) }), 'capacity'],
    [
      'internal constraint',
      delta({ addedEdges: [edge(2, 1, 2, 'articulated')] }),
      'internalConstraint',
    ],
  ];
  for (const [name, d, reason, limits] of negatives)
    test('reject ' + name, 'negative', () => reject(s, d, reason, limits));
  const boundary = (name: string, fn: () => void) => test(name, 'boundary', fn);
  boundary('reserve zero at MAX', () =>
    ensure(eq(reserveRigidGroupIds(MAX, 0), { kind: 'ok', firstId: null, highWater: MAX }), 'zero'),
  );
  boundary('last safe ID', () => {
    ensure(
      eq(reserveRigidGroupIds(MAX - 1, 1), { kind: 'ok', firstId: MAX, highWater: MAX }),
      'last',
    );
    const t = Object.freeze({ ...createRigidGroupRegistry(), groupHighWater: MAX - 1 });
    const r = accepted(t, delta({ addedPartIds: [1] }));
    ensure(eq(ids(r.state), [MAX]), 'last group');
    reject(r.state, delta({ addedPartIds: [2] }), 'exhausted');
  });
  boundary('reserve overflow', () => {
    ensure(
      eq(reserveRigidGroupIds(MAX - 1, 2), { kind: 'rejected', reason: 'exhausted' }),
      'overflow',
    );
    ensure(eq(reserveRigidGroupIds(MAX, 1), { kind: 'rejected', reason: 'exhausted' }), 'full');
  });
  boundary('invalid reservation values', () => {
    for (const x of [-1, 0.5, NaN, Infinity, MAX + 1])
      for (const [a, b] of [
        [x, 1],
        [0, x],
      ] as const)
        ensure(eq(reserveRigidGroupIds(a, b), { kind: 'rejected', reason: 'invalid' }), 'invalid');
  });
  boundary('constant space full range', () =>
    ensure(
      eq(reserveRigidGroupIds(0, MAX), { kind: 'ok', firstId: 1, highWater: MAX }),
      'full range',
    ),
  );
  boundary('split exhaustion', () => {
    const t = Object.freeze({ ...initial([1, 2], [edge(1, 1, 2)]), groupHighWater: MAX - 1 });
    reject(t, delta({ removedEdgeIds: [1] }), 'exhausted');
    ensure(t.groupHighWater === MAX - 1 && eq(ids(t), [1]), 'no partial allocation');
  });
  boundary('revision MAX', () => {
    const t = Object.freeze({ ...s, graphRevision: MAX });
    ensure(accepted(t, delta()).state.graphRevision === MAX, 'no-op');
    reject(t, delta({ addedPartIds: [4] }), 'exhausted');
  });
  const group = s.groups[0],
    other = s.groups[1];
  ensure(group && other, 'invariant fixture');
  for (const [name, groups] of [
    ['duplicate group IDs', [group, Object.freeze({ ...other, id: group.id })]],
    ['above high water', [Object.freeze({ ...group, id: s.groupHighWater + 1 }), other]],
    [
      'invalid representation revision',
      [Object.freeze({ ...group, representationRevision: 0 }), other],
    ],
    ['missing reference member', [Object.freeze({ ...group, referenceMemberId: 99 }), other]],
  ] as const)
    test('invariant ' + name, 'invariant', () => {
      const bad = Object.freeze({ ...s, groups: Object.freeze(groups) }),
        before = JSON.stringify(bad);
      let failed = false;
      try {
        prepareRigidGroupChange(bad, delta(), bounds);
      } catch (e) {
        failed = e instanceof Error && e.message.startsWith('Rigid registry');
      }
      ensure(failed && JSON.stringify(bad) === before, 'invariant failure');
    });
  return { status: failures.length ? 'FAIL' : 'PASS', cases, failures, observations };
}
