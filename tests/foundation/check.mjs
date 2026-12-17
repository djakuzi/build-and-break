// Sequential, fail-fast, nonmutating local Foundation quality contract.
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const stages = [
  [
    'typecheck',
    'F07_TYPECHECK_SUMMARY ',
    ['FOUNDATION_TYPE_CONTEXT_SCOPE_PASS', 'ACTUAL_TYPECHECK_PASS'],
  ],
  [
    'architecture:check',
    'F07_ARCHITECTURE_REPORT ',
    ['FOUNDATION_ARCHITECTURE_SCOPE_PASS', 'ACTUAL_ARCHITECTURE_SCOPE_PASS'],
  ],
  ['lint', null, []],
  ['format:check', null, []],
  ['test', 'F06_REQUIRED_REPORT ', ['REQUIRED_VITEST_PASS']],
  ['test:reference', 'REFERENCE_REGRESSION_REPORT ', ['REFERENCE_REGRESSION_PASS']],
];
// Stage11 historical aggregate 49314839649 plus PH04 pure reference 50001351553; not native evidence.
const referenceExpected = {
  status: 'REFERENCE_REGRESSION_PASS',
  controls: 478,
  executions: 1434,
  modules: 12,
  digest: '20d7c12df85c576adb94832a9b5fe3962af372c0b460b324b6d839934c1fa4f8',
  legacyDigest: '6cc9e5f2b0c4974c2ffd47e954d04b0669c06914f595444250966673a7ae8903',
  packets: [
    {
      phase: 'PH04',
      count: 24,
      digest: '1cc46a5ac6154f8c3ff90f8278808a9a9ea66fef371cdf1c5b9f62822fc3d489',
    },
    {
      phase: 'PH06',
      count: 172,
      digest: '346d5c3003c1290bdac35b86bf4d088afcf42ee7764ebbf9d2d821b12256ca09',
    },
    {
      phase: 'PH07',
      count: 83,
      digest: 'c1e90ba518b0cc99b85c1642526290d1327c1f9ef5adfc37a8eddb4ffea62e88',
    },
    {
      phase: 'PH09',
      count: 79,
      digest: '28d1f279f03bf3f5e4dcce96faa5290f3e1b7c161bc128a3c875beed302c9a30',
    },
    {
      phase: 'PH10',
      count: 79,
      digest: 'a2061659a2797fa30956ab2b4896a05cfae2eab74acb5ef8ca6f04e1f0e83246',
    },
    {
      phase: 'PH11',
      count: 41,
      digest: '766a1e48d17a6959d23754cc52b3a3703446cecdfac99542deb14fc5020e2928',
    },
  ],
  scope: 'ANALYTIC_ONLY',
  nativeQualification: 'NOT_RUN',
};
const results = [];
let failed = false;
if (process.argv.length !== 2) throw Error('Unexpected aggregate check arguments');
for (const [command, marker, accepted] of stages) {
  if (failed) {
    results.push({ command, status: 'NOT_RUN' });
    continue;
  }
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', command], {
    cwd: root,
    encoding: 'utf8',
    timeout: 240000,
    maxBuffer: 32 * 1024 * 1024,
    shell: process.platform === 'win32',
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  let evidence = null;
  if (marker) {
    const lines = (r.stdout ?? '').split(/\r?\n/).filter((line) => line.startsWith(marker));
    if (lines.length === 1) {
      try {
        evidence = JSON.parse(lines[0].slice(marker.length));
      } catch {
        // Invalid evidence must not be interpreted as a pass.
      }
    }
  }
  failed =
    !!r.error ||
    !!r.signal ||
    r.status !== 0 ||
    (marker !== null && !accepted.includes(evidence?.status)) ||
    (command === 'test:reference' && !isDeepStrictEqual(evidence, referenceExpected));
  results.push({
    command,
    status: failed ? 'FAIL' : 'PASS',
    exit: r.status,
    evidence: evidence?.status ?? null,
    ...(command === 'typecheck' ? { actualHeadless: evidence?.actualHeadless ?? null } : {}),
    ...(command === 'architecture:check'
      ? { actualArchitecture: evidence?.actual?.status ?? null }
      : {}),
  });
}
console.log(
  'F07_CHECK_SUMMARY ' +
    JSON.stringify({
      status: failed ? 'FAIL' : 'FOUNDATION_LOCAL_CHECK_SCOPE_PASS',
      results,
      separateRequired: ['test:e2e', 'build', 'artifact:check'],
      gameplay: 'NOT_RUN',
    }),
);
if (failed) process.exitCode = 1;
