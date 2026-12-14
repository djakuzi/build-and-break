// PH10 analytic preparation only. No actual snapshot API, Engine or native bytes.
// 8.11 PHY-A20, 6.17.24, Game state/history; fixture-local tokens and metadata.
// A free translating compound (no gravity, contacts, damping or angular motion).
// Native continuation and actual trusted provenance remain unqualified.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const clone = (x) => JSON.parse(JSON.stringify(x));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fixture = freeze({
  compatibility: {
    build: 'fixture-build',
    schema: 1,
    catalog: 'fixture-catalog',
    native: 'fixture-artifact',
    tickHz: 60,
  },
  semantic: {
    completedTick: 10,
    continuationRevision: 14,
    graphRevision: 3,
    nextPartId: 5,
    nextConnectionId: 22,
    nextGroupId: 9,
    parts: [
      { id: 1, condition: 0.5 },
      { id: 2, condition: 1 },
      { id: 3, condition: 0.75 },
    ],
    edges: [
      { id: 11, a: 1, b: 2, kind: 'rigid' },
      { id: 13, a: 2, b: 3, kind: 'rigid' },
    ],
    groups: [{ id: 8, revision: 2, members: [1, 2, 3], association: 'body-slot-0' }],
    pending: [
      { id: 40, kind: 'fixture-observe' },
      { id: 41, kind: 'fixture-observe' },
    ],
    held: { binding: 7, value: 0 },
    controller: { reference: 0.25, target: 0.5 },
    causal: ['prior-occurrence'],
  },
  physical: { center: [2, -1, 4], linear: [3, -6, 9], angular: [0, 0, 0], mass: 6 },
  original: {
    incarnation: 'original',
    bindings: [{ group: 8, slot: 'body-slot-0', ref: 'original-body' }],
  },
  restored: {
    incarnation: 'replacement',
    bindings: [{ group: 8, slot: 'body-slot-0', ref: 'replacement-body' }],
  },
  // Literal exact rational displacement at 60 ticks/s.
  samples: [
    {
      steps: 1,
      tick: 11,
      center: [41 / 20, -11 / 10, 83 / 20],
      linear: [3, -6, 9],
      angular: [0, 0, 0],
      groups: [8],
      events: [40, 41],
    },
    {
      steps: 30,
      tick: 40,
      center: [7 / 2, -4, 17 / 2],
      linear: [3, -6, 9],
      angular: [0, 0, 0],
      groups: [8],
      events: [40, 41],
    },
    {
      steps: 120,
      tick: 130,
      center: [8, -13, 22],
      linear: [3, -6, 9],
      angular: [0, 0, 0],
      groups: [8],
      events: [40, 41],
    },
  ],
});
const finite3 = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-12;
const vec = (a, b) => finite3(a) && finite3(b) && a.every((n, i) => near(n, b[i]));
// Synthetic report only. The provenance label is NOT an actual authenticity check.
const authored = freeze({
  provenance: 'fixture-trusted',
  compatibility: clone(fixture.compatibility),
  semantic: clone(fixture.semantic),
  physical: clone(fixture.physical),
  incarnation: fixture.restored.incarnation,
  bindings: clone(fixture.restored.bindings),
  originalUnchanged: true,
  oldRefsRejected: true,
  noReplay: true,
  samples: clone(fixture.samples),
});
function inspectReference(r) {
  if (!r || r.provenance !== 'fixture-trusted' || !same(r.compatibility, fixture.compatibility))
    return false;
  if (!same(r.semantic, fixture.semantic) || !same(r.physical, fixture.physical)) return false;
  if (
    r.incarnation !== fixture.restored.incarnation ||
    !same(r.bindings, fixture.restored.bindings)
  )
    return false;
  if (!['originalUnchanged', 'oldRefsRejected', 'noReplay'].every((k) => r[k] === true))
    return false;
  if (!Array.isArray(r.samples) || r.samples.length !== 3) return false;
  return r.samples.every((s, i) => {
    const e = fixture.samples[i];
    return (
      s.steps === e.steps &&
      s.tick === e.tick &&
      vec(s.center, e.center) &&
      vec(s.linear, e.linear) &&
      vec(s.angular, e.angular) &&
      same(s.groups, e.groups) &&
      same(s.events, e.events)
    );
  });
}
function verifyCheckpointReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  const f = fixture,
    pre = JSON.stringify(authored);
  check('authored restore observation', inspectReference(authored));
  check('observation immutable', pre === JSON.stringify(authored));
  // Independent iterative integration reconciles the literal samples; not native stepping.
  let center = [...f.physical.center],
    tick = f.semantic.completedTick;
  const dt = 1 / f.compatibility.tickHz;
  for (let n = 1; n <= 120; n++) {
    center = center.map((v, i) => v + f.physical.linear[i] * dt);
    tick++;
    const e = f.samples.find((s) => s.steps === n);
    if (e) {
      check('analytic displacement ' + n, vec(center, e.center));
      check('logical tick ' + n, tick === e.tick);
    }
  }
  const copy = clone(authored);
  copy.semantic.parts[0].condition = 0;
  copy.semantic.pending.shift();
  copy.physical.center[0] = 99;
  check('fixture copy condition independent', authored.semantic.parts[0].condition === 0.5);
  check('fixture copy FIFO independent', authored.semantic.pending.length === 2);
  check('fixture copy pose independent', authored.physical.center[0] === 2);
  check(
    'fixture fresh association token',
    f.original.bindings[0].ref !== f.restored.bindings[0].ref,
  );
  const bad = (name, edit) => {
    const r = clone(authored);
    edit(r);
    check('negative:' + name, !inspectReference(r));
  };
  bad('untrusted DTO', (r) => {
    r.provenance = 'external-full';
  });
  bad('blueprint', (r) => {
    r.provenance = 'blueprint';
  });
  bad('incompatible build', (r) => {
    r.compatibility.build = 'other';
  });
  bad('incompatible owner schema', (r) => {
    r.compatibility.schema = 2;
  });
  bad('incompatible catalog', (r) => {
    r.compatibility.catalog = 'other';
  });
  bad('incompatible native artifact', (r) => {
    r.compatibility.native = 'other';
  });
  bad('incompatible tick rate', (r) => {
    r.compatibility.tickHz = 30;
  });
  bad('wrong completed tick', (r) => {
    r.semantic.completedTick = 11;
  });
  bad('lost continuation revision', (r) => {
    r.semantic.continuationRevision = 10;
  });
  bad('allocator rewind', (r) => {
    r.semantic.nextPartId = 1;
  });
  bad('lost pending command', (r) => {
    r.semantic.pending.pop();
  });
  bad('reordered pending commands', (r) => {
    r.semantic.pending.reverse();
  });
  bad('lost causal history', (r) => {
    r.semantic.causal = [];
  });
  bad('lost condition', (r) => {
    r.semantic.parts[0].condition = 1;
  });
  bad('group membership changed', (r) => {
    r.semantic.groups[0].members.pop();
  });
  bad('stale incarnation', (r) => {
    r.incarnation = f.original.incarnation;
  });
  bad('old native ref', (r) => {
    r.bindings[0].ref = f.original.bindings[0].ref;
  });
  bad('association wrong group', (r) => {
    r.bindings[0].group = 9;
  });
  bad('association wrong slot', (r) => {
    r.bindings[0].slot = 'other';
  });
  bad('original changed', (r) => {
    r.originalUnchanged = false;
  });
  bad('stale refs accepted', (r) => {
    r.oldRefsRejected = false;
  });
  bad('spawn or debit replay', (r) => {
    r.noReplay = false;
  });
  bad('missing sample', (r) => {
    r.samples.pop();
  });
  bad('incorrect tick sample', (r) => {
    r.samples[0].tick = 12;
  });
  bad('incorrect long continuation', (r) => {
    r.samples[2].center[0] += 0.01;
  });
  bad('nonfinite physical observation', (r) => {
    r.samples[1].center[1] = NaN;
  });
  bad('velocity discontinuity', (r) => {
    r.samples[0].linear[0] = 0;
  });
  bad('duplicate events', (r) => {
    r.samples[2].events.push(40);
  });
  bad('group identity lost', (r) => {
    r.samples[2].groups = [9];
  });
  return results;
}
export { fixture, authored, inspectReference, verifyCheckpointReference };
