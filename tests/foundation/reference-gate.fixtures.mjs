// Isolated process-level evidence contract for the sixth root stage.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const report = {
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
const commands = [
  'typecheck',
  'architecture:check',
  'lint',
  'format:check',
  'test',
  'test:reference',
];
const marker = 'REFERENCE_REGRESSION_REPORT ';
const summary = 'F07_CHECK_SUMMARY ';
const root = mkdtempSync(join(tmpdir(), 'rivet-reference-gate-'));
let passed = 0;
const cases = [
  ['positive', report, 'valid', 0],
  ['missing-marker', report, 'missing', 0],
  ['duplicate-marker', report, 'duplicate', 0],
  ['malformed-marker', report, 'malformed', 0],
  ['wrong-status', { ...report, status: 'FAIL' }, 'valid', 0],
  ['wrong-count', { ...report, controls: 477 }, 'valid', 0],
  ['wrong-executions', { ...report, executions: 478 }, 'valid', 0],
  ['wrong-modules', { ...report, modules: 11 }, 'valid', 0],
  ['wrong-digest', { ...report, digest: 'wrong' }, 'valid', 0],
  ['wrong-legacy-digest', { ...report, legacyDigest: 'wrong' }, 'valid', 0],
  ['missing-ph04-packet', { ...report, packets: report.packets.slice(1) }, 'valid', 0],
  ['missing-packet', { ...report, packets: report.packets.slice(0, -1) }, 'valid', 0],
  [
    'wrong-packet-digest',
    { ...report, packets: report.packets.map((p, i) => (i === 0 ? { ...p, digest: 'wrong' } : p)) },
    'valid',
    0,
  ],
  ['wrong-scope', { ...report, nativeQualification: 'PASS' }, 'valid', 0],
  ['nonzero-exit', report, 'valid', 1],
  ['earlier-failure', report, 'valid', 0],
];
try {
  mkdirSync(join(root, 'tests/foundation'), { recursive: true });
  cpSync(
    fileURLToPath(new URL('./check.mjs', import.meta.url)),
    join(root, 'tests/foundation/check.mjs'),
  );
  const scripts = Object.fromEntries(commands.map((name) => [name, 'node fixture.mjs ' + name]));
  writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, scripts }));
  for (const [name, evidence, mode, exit] of cases) {
    const lines = {
      typecheck: [
        'F07_TYPECHECK_SUMMARY ' +
          JSON.stringify({ status: 'ACTUAL_TYPECHECK_PASS', actualHeadless: ['PASS', 'PASS'] }),
      ],
      'architecture:check': [
        'F07_ARCHITECTURE_REPORT ' +
          JSON.stringify({
            status: 'ACTUAL_ARCHITECTURE_SCOPE_PASS',
            actual: { status: 'FOUNDATION_FIXTURE_SCOPE_PASS' },
          }),
      ],
      lint: [],
      'format:check': [],
      test: ['F06_REQUIRED_REPORT ' + JSON.stringify({ status: 'REQUIRED_VITEST_PASS' })],
      'test:reference':
        mode === 'missing'
          ? []
          : mode === 'duplicate'
            ? [marker + JSON.stringify(evidence), marker + JSON.stringify(evidence)]
            : mode === 'malformed'
              ? [marker + '{']
              : [marker + JSON.stringify(evidence)],
    };
    writeFileSync(
      join(root, 'fixture.mjs'),
      'const lines = ' +
        JSON.stringify(lines) +
        ';\n' +
        'const command = process.argv[2];\nfor (const line of lines[command]) console.log(line);\n' +
        'process.exitCode = command === "test:reference" ? ' +
        exit +
        ' : command === "test" ? ' +
        Number(name === 'earlier-failure') +
        ' : 0;\n',
    );
    const result = spawnSync(process.execPath, [join(root, 'tests/foundation/check.mjs')], {
      cwd: root,
      encoding: 'utf8',
      timeout: 60000,
      maxBuffer: 1024 * 1024,
    });
    assert.equal(result.error, undefined, name);
    assert.equal(result.signal, null, name);
    const summaries = result.stdout.split(/\r?\n/).filter((line) => line.startsWith(summary));
    assert.equal(summaries.length, 1, name);
    const actual = JSON.parse(summaries[0].slice(summary.length));
    const positive = name === 'positive';
    assert.equal(result.status, positive ? 0 : 1, name);
    assert.equal(actual.status, positive ? 'FOUNDATION_LOCAL_CHECK_SCOPE_PASS' : 'FAIL', name);
    assert.deepEqual(
      actual.results.map((r) => r.command),
      commands,
      name,
    );
    assert.deepEqual(
      actual.results.map((r) => r.status),
      positive
        ? Array(6).fill('PASS')
        : name === 'earlier-failure'
          ? ['PASS', 'PASS', 'PASS', 'PASS', 'FAIL', 'NOT_RUN']
          : ['PASS', 'PASS', 'PASS', 'PASS', 'PASS', 'FAIL'],
      name,
    );
    assert.deepEqual(actual.separateRequired, ['test:e2e', 'build', 'artifact:check'], name);
    assert.equal(actual.gameplay, 'NOT_RUN', name);
    if (name === 'earlier-failure') assert(!result.stdout.includes(marker), name);
    passed++;
    console.log('REFERENCE_GATE_CASE ' + JSON.stringify({ name, pass: true }));
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
assert.equal(passed, cases.length);
console.log('REFERENCE_GATE_FIXTURE_PASS ' + passed + '/' + cases.length);
