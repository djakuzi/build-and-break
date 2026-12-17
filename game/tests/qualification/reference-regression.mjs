// Explicit Stage11 analytic regression. No native qualification or performance claim.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';

const suites = [
  ['PH04', 'work-grant', 24, 'ph04WorkGrantReference.mjs', 'verifyWorkGrantReference'],
  ['PH06', 'closed', 34, 'ph06ClosedContinuityReference.mjs', 'verifyClosedReference'],
  ['PH06', 'spatial', 39, 'ph06SpatialContinuityReference.mjs', 'verifySpatialReference'],
  ['PH06', 'angular', 41, 'ph06AngularContinuityReference.mjs', 'verifyAngularReference'],
  ['PH06', 'admission', 58, 'ph06MergeAdmissionReference.mjs', 'verifyMergeAdmissionReference'],
  ['PH07', 'incident', 50, 'ph07IncidentRemapReference.mjs', 'verifyIncidentReference'],
  ['PH07', 'custody', 33, 'ph07RebuildCustodyReference.mjs', 'verifyRebuildReference'],
  ['PH09', 'causal', 51, 'ph09CausalBreakReference.mjs', 'verifyCausalBreakReference'],
  ['PH09', 'boundary', 28, 'ph09ConsequenceBoundaryReference.mjs', 'verifyConsequenceReference'],
  ['PH10', 'checkpoint', 41, 'ph10CheckpointContinuityReference.mjs', 'verifyCheckpointReference'],
  ['PH10', 'fault', 38, 'ph10RestoreFaultReference.mjs', 'verifyRestoreFaultReference'],
  ['PH11', 'scaling', 41, 'ph11ScalingEvidenceReference.mjs', 'verifyScalingReference'],
];
const expected = {
  PH04: '1cc46a5ac6154f8c3ff90f8278808a9a9ea66fef371cdf1c5b9f62822fc3d489',
  PH06: '346d5c3003c1290bdac35b86bf4d088afcf42ee7764ebbf9d2d821b12256ca09',
  PH07: 'c1e90ba518b0cc99b85c1642526290d1327c1f9ef5adfc37a8eddb4ffea62e88',
  PH09: '28d1f279f03bf3f5e4dcce96faa5290f3e1b7c161bc128a3c875beed302c9a30',
  PH10: 'a2061659a2797fa30956ab2b4896a05cfae2eab74acb5ef8ca6f04e1f0e83246',
  PH11: '766a1e48d17a6959d23754cc52b3a3703446cecdfac99542deb14fc5020e2928',
};
const legacyDigest = '6cc9e5f2b0c4974c2ffd47e954d04b0669c06914f595444250966673a7ae8903';
const aggregate = '20d7c12df85c576adb94832a9b5fe3962af372c0b460b324b6d839934c1fa4f8';
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

try {
  assert.equal(process.argv.length, 2, 'Unexpected reference runner arguments');
  assert.equal(process.version, 'v24.23.0', 'Unsupported Node runtime');
  const actual = readdirSync(new URL('./', import.meta.url))
    .filter((name) => /^ph(?:04|06|07|09|10|11).*Reference\.mjs$/.test(name))
    .sort();
  assert.deepEqual(actual, suites.map((row) => row[3]).sort(), 'Reference inventory mismatch');
  const loaded = [];
  for (const [phase, suite, count, file, entry] of suites) {
    const module = await import(new URL(file, import.meta.url));
    assert.equal(typeof module[entry], 'function', phase + ':' + suite + ' export');
    loaded.push({ phase, suite, count, run: module[entry] });
  }
  function collect(order) {
    const reports = new Map();
    for (const { phase, suite, count, run } of order) {
      const key = phase + ':' + suite;
      const results = run();
      assert(Array.isArray(results), key + ' report');
      assert.equal(results.length, count, key + ' count');
      assert(
        results.every(
          (item) =>
            item && typeof item.name === 'string' && item.name.length > 0 && item.pass === true,
        ),
        key + ' nonpassing control',
      );
      assert.equal(new Set(results.map((item) => item.name)).size, count, key + ' duplicate name');
      reports.set(key, JSON.stringify(results.map((item) => ({ ...item, suite }))));
    }
    return reports;
  }
  const first = collect(loaded);
  const second = collect(loaded);
  const reverse = collect([...loaded].reverse());
  const all = [];
  const packets = [];
  for (const [phase, digest] of Object.entries(expected)) {
    const group = loaded.filter((row) => row.phase === phase);
    const read = (reports) =>
      group.flatMap((row) => JSON.parse(reports.get(row.phase + ':' + row.suite)));
    const results = read(first);
    assert.deepEqual(read(second), results, phase + ' repeat mismatch');
    assert.deepEqual(read(reverse), results, phase + ' reverse mismatch');
    assert.equal(hash(results), digest, phase + ' digest mismatch');
    all.push(...results.map((item) => ({ ...item, phase })));
    packets.push({ phase, count: results.length, digest });
  }
  assert.equal(all.length, 478, 'Aggregate count');
  assert.equal(
    new Set(all.map((item) => JSON.stringify([item.phase, item.suite, item.name]))).size,
    478,
    'Aggregate identity count',
  );
  assert.equal(
    hash(all.filter((item) => item.phase !== 'PH04')),
    legacyDigest,
    'Historical aggregate digest mismatch',
  );
  assert.equal(
    hash({ legacy: legacyDigest, ph04: expected.PH04 }),
    aggregate,
    'Extended aggregate digest mismatch',
  );
  console.log(
    'REFERENCE_REGRESSION_REPORT ' +
      JSON.stringify({
        status: 'REFERENCE_REGRESSION_PASS',
        controls: 478,
        executions: 1434,
        modules: 12,
        digest: aggregate,
        legacyDigest,
        packets,
        scope: 'ANALYTIC_ONLY',
        nativeQualification: 'NOT_RUN',
      }),
  );
} catch (error) {
  console.error(
    'REFERENCE_REGRESSION_REPORT ' +
      JSON.stringify({
        status: 'REFERENCE_REGRESSION_FAIL',
        message: error instanceof Error ? error.message : String(error),
      }),
  );
  process.exitCode = 1;
}
