// Sequential, fail-fast, nonmutating local Foundation quality contract.
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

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
];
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
    (marker !== null && !accepted.includes(evidence?.status));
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
