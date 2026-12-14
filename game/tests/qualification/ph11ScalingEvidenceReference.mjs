// PH11 pure reference preparation, no performance timing or native execution.
// 8.11 section 9 / PHY-A21 and 8.15 measurement policy.
// Profile counts are planned workloads, not measured scenes or construction caps.
// Synthetic times below test quantile arithmetic only; never benchmark results.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const protocol = freeze({
  gameHz: 60,
  substeps: [1, 2, 4],
  warmupTicks: 300,
  measuredTicks: 1800,
  repetitions: 5,
  lifecycleCycles: 30,
  profiles: {
    Small: { components: null, dynamicBodies: null, activeJoints: null, role: 'correctness' },
    W1: { components: 100, dynamicBodies: 25, activeJoints: 12, role: 'later-low' },
    W2: { components: 300, dynamicBodies: 75, activeJoints: 40, role: 'later-target' },
    W3: { components: 600, dynamicBodies: 150, activeJoints: 80, role: 'exploratory' },
  },
});
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const finiteNonnegative = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;
const uint = (x) => Number.isSafeInteger(x) && x >= 0;
// No interpolation, no averaging percentiles, no filtering bad samples.
function summarize(samples, count) {
  if (
    !Number.isSafeInteger(count) ||
    count <= 0 ||
    count > 1800 ||
    !Array.isArray(samples) ||
    samples.length !== count
  )
    return null;
  for (let i = 0; i < count; i++)
    if (!Object.hasOwn(samples, i) || !finiteNonnegative(samples[i])) return null;
  const s = [...samples].sort((a, b) => a - b);
  const rank = (p) => s[Math.ceil((count * p) / 100) - 1];
  return { count, p50: rank(50), p95: rank(95), p99: rank(99), max: s[count - 1] };
}
// Logical custody and allocated high-water are independent observations.
// UNKNOWN is explicit; a missing required observation cannot pass.
const unknown = 'UNKNOWN';
function classifyCustody(o) {
  if (!o || !['released', 'quarantined', 'unknown'].includes(o.disposition)) return 'INVALID';
  const values = [
    o.acquired,
    o.released,
    o.live,
    o.allocatedPeakBytes,
    o.livePeakBytes,
    o.candidatePeakBytes,
  ];
  if (values.some((v) => v !== unknown && !uint(v))) return 'INVALID';
  if (values.includes(unknown) || o.disposition === 'unknown') return 'UNKNOWN';
  if (o.released > o.acquired || o.acquired - o.released !== o.live) return 'INVALID';
  // This fixture defines live/candidate bytes as subsets of the same allocator.
  if (o.livePeakBytes > o.allocatedPeakBytes || o.candidatePeakBytes > o.livePeakBytes)
    return 'INVALID';
  if (o.disposition === 'released') return o.live === 0 ? 'ZERO_LIVE' : 'INVALID';
  return 'QUARANTINED';
}
const released = {
  acquired: 4,
  released: 4,
  live: 0,
  allocatedPeakBytes: 65536,
  livePeakBytes: 4096,
  candidatePeakBytes: 2048,
  disposition: 'released',
};
const fixtures = freeze({
  sampleCases: [
    {
      name: 'singleton',
      samples: [7],
      count: 1,
      expected: { count: 1, p50: 7, p95: 7, p99: 7, max: 7 },
    },
    {
      name: 'unsorted twenty',
      samples: [20, 1, 19, 2, 18, 3, 17, 4, 16, 5, 15, 6, 14, 7, 13, 8, 12, 9, 11, 10],
      count: 20,
      expected: { count: 20, p50: 10, p95: 19, p99: 20, max: 20 },
    },
    {
      name: 'duplicate values',
      samples: [0, 0, 1, 1],
      count: 4,
      expected: { count: 4, p50: 0, p95: 1, p99: 1, max: 1 },
    },
    {
      name: 'exact rank boundaries',
      samples: Array.from({ length: 1800 }, (_, i) => 1800 - i),
      count: 1800,
      expected: { count: 1800, p50: 900, p95: 1710, p99: 1782, max: 1800 },
    },
  ],
  custodyCases: [
    { name: 'high water retained but no live handles', value: released, expected: 'ZERO_LIVE' },
    {
      name: 'zero bytes not proof of no handles',
      value: {
        ...released,
        released: 3,
        live: 1,
        allocatedPeakBytes: 0,
        livePeakBytes: 0,
        candidatePeakBytes: 0,
      },
      expected: 'INVALID',
    },
    {
      name: 'unknown native allocation',
      value: { ...released, allocatedPeakBytes: unknown },
      expected: 'UNKNOWN',
    },
    { name: 'unknown live count', value: { ...released, live: unknown }, expected: 'UNKNOWN' },
    {
      name: 'unresolved custody disposition',
      value: { ...released, disposition: 'unknown' },
      expected: 'UNKNOWN',
    },
    {
      name: 'quarantined outstanding custody',
      value: { ...released, released: 3, live: 1, disposition: 'quarantined' },
      expected: 'QUARANTINED',
    },
    { name: 'duplicate release', value: { ...released, released: 5 }, expected: 'INVALID' },
    { name: 'count reconciliation failure', value: { ...released, live: 1 }, expected: 'INVALID' },
    {
      name: 'impossible subset peak',
      value: { ...released, livePeakBytes: 65537 },
      expected: 'INVALID',
    },
    {
      name: 'impossible candidate peak',
      value: { ...released, candidatePeakBytes: 4097 },
      expected: 'INVALID',
    },
    { name: 'negative count', value: { ...released, acquired: -1 }, expected: 'INVALID' },
    {
      name: 'nonfinite memory',
      value: { ...released, allocatedPeakBytes: Infinity },
      expected: 'INVALID',
    },
  ],
});
// The authored observation matrix requires every repeat and retains failures.
// A synthetic packet can validate bookkeeping, never qualify native performance.
function inspectRunMatrix(runs) {
  if (!Array.isArray(runs) || runs.length !== 30) return null;
  const keys = new Set(),
    counts = { success: 0, failed: 0, unknown: 0 };
  for (const r of runs) {
    if (
      !r ||
      !protocol.substeps.includes(r.substeps) ||
      !['normal', 'rebuild'].includes(r.scenario) ||
      !Number.isSafeInteger(r.repeat) ||
      r.repeat < 1 ||
      r.repeat > 5 ||
      !['success', 'failed', 'unknown'].includes(r.status)
    )
      return null;
    const key = [r.substeps, r.scenario, r.repeat].join(':');
    if (keys.has(key)) return null;
    keys.add(key);
    counts[r.status]++;
    if (r.status === 'success') {
      if (r.warmupTicks !== 300 || r.gameHz !== 60 || !summarize(r.samples, 1800)) return null;
    } else if (r.samples !== null) return null;
  }
  return { counts, complete: counts.success === 30, scope: 'SYNTHETIC_ONLY' };
}
function verifyScalingReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const c of fixtures.sampleCases) {
    const pre = JSON.stringify(c.samples);
    check(c.name, same(summarize(c.samples, c.count), c.expected));
    check(c.name + ':immutable samples', pre === JSON.stringify(c.samples));
  }
  for (const [name, s, n] of [
    ['NaN', [NaN], 1],
    ['infinity', [Infinity], 1],
    ['negative', [-1], 1],
    ['missing sample', [1], 2],
    ['extra sample', [1, 2], 1],
    ['empty', [], 0],
    ['sparse', Array(1), 1],
    ['string', ['1'], 1],
  ]) {
    check('negative:' + name, summarize(s, n) === null);
  }
  for (const c of fixtures.custodyCases) check(c.name, classifyCustody(c.value) === c.expected);
  check('negative:absent metric', classifyCustody({ ...released, live: undefined }) === 'INVALID');
  const samples = Object.freeze(Array(1800).fill(1));
  const runs = protocol.substeps.flatMap((substeps) =>
    ['normal', 'rebuild'].flatMap((scenario) =>
      [1, 2, 3, 4, 5].map((repeat) => ({
        substeps,
        scenario,
        repeat,
        status: 'success',
        warmupTicks: 300,
        gameHz: 60,
        samples,
      })),
    ),
  );
  check(
    'matrix:all 30 independent slots',
    same(inspectRunMatrix(runs), {
      counts: { success: 30, failed: 0, unknown: 0 },
      complete: true,
      scope: 'SYNTHETIC_ONLY',
    }),
  );
  const change = (i, patch) => runs.map((r, j) => (j === i ? { ...r, ...patch } : r));
  check(
    'matrix:failure retained',
    same(inspectRunMatrix(change(0, { status: 'failed', samples: null })), {
      counts: { success: 29, failed: 1, unknown: 0 },
      complete: false,
      scope: 'SYNTHETIC_ONLY',
    }),
  );
  check(
    'matrix:unknown retained',
    same(inspectRunMatrix(change(0, { status: 'unknown', samples: null })), {
      counts: { success: 29, failed: 0, unknown: 1 },
      complete: false,
      scope: 'SYNTHETIC_ONLY',
    }),
  );
  check('negative:best run selection', inspectRunMatrix(runs.slice(0, 29)) === null);
  check('negative:duplicate run', inspectRunMatrix([...runs.slice(0, 29), runs[0]]) === null);
  check('negative:warmup truncated', inspectRunMatrix(change(0, { warmupTicks: 299 })) === null);
  check('negative:changed game cadence', inspectRunMatrix(change(0, { gameHz: 30 })) === null);
  check(
    'negative:sample dropped',
    inspectRunMatrix(change(0, { samples: samples.slice(0, -1) })) === null,
  );
  check(
    'negative:failed run disguised as timed',
    inspectRunMatrix(change(0, { status: 'failed' })) === null,
  );
  check(
    'profile:W1 counts',
    same(protocol.profiles.W1, {
      components: 100,
      dynamicBodies: 25,
      activeJoints: 12,
      role: 'later-low',
    }),
  );
  check(
    'profile:W2 counts',
    same(protocol.profiles.W2, {
      components: 300,
      dynamicBodies: 75,
      activeJoints: 40,
      role: 'later-target',
    }),
  );
  check(
    'profile:W3 exploratory',
    same(protocol.profiles.W3, {
      components: 600,
      dynamicBodies: 150,
      activeJoints: 80,
      role: 'exploratory',
    }),
  );
  return results;
}
export { protocol, fixtures, summarize, classifyCustody, inspectRunMatrix, verifyScalingReference };
