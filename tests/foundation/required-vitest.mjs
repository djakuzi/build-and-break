// Foundation runner: positive exit alone does not establish required test coverage.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const required = {
  'tests/foundation/runner/engine/environment.test.ts': [
    'does not inject browser or implicit test globals',
    'executes a pure bounded arithmetic fixture',
  ],
  'tests/foundation/runner/engine/property.test.ts': [
    'checks bounded arithmetic invariants with an explicit seed',
    'generates the same bounded input sequence from the same seed',
    'reports a failing property, shrinks its counterexample and replays seed/path',
  ],
  'tests/foundation/runner/game/environment.test.ts': [
    'runs independently without DOM or implicit test globals (synthetic)',
  ],
  'tests/foundation/runner/client-pure/environment.test.ts': [
    'runs pure client fixtures in Node, not jsdom',
  ],
  'tests/foundation/runner/client-ui/bootstrap.test.ts': [
    'mounts the actual root component in an isolated jsdom document',
    'isolates two actual root mounts and releases each independently',
    'qualifies real Vue props, events, reactive updates and disposal on a synthetic component',
  ],
  'tests/foundation/runner/architecture/source-scan.test.mjs': [
    'checks actual production sources without injecting DOM',
  ],
};

function inspectRequiredVitest(root, report, exitCode) {
  const issues = [],
    observed = new Map();
  const issue = (code, detail = {}) => issues.push({ code, ...detail });
  if (exitCode !== 0) issue('VITEST_NONZERO_EXIT', { exitCode });
  if (!report || !Array.isArray(report.testResults)) {
    issue('VITEST_REPORT_MISSING_OR_INVALID');
    return { status: 'FAIL', issues, required: 11, observed: 0, passed: 0 };
  }
  if (report.success !== true) issue('VITEST_REPORT_NOT_SUCCESS');
  if (!Number.isInteger(report.numTotalTests) || report.numTotalTests === 0)
    issue('VITEST_NO_TESTS');
  let collected = 0,
    passed = 0;
  for (const file of report.testResults) {
    if (typeof file.name !== 'string' || !Array.isArray(file.assertionResults)) {
      issue('VITEST_FILE_RECORD_INVALID');
      continue;
    }
    const p = relative(
      root,
      isAbsolute(file.name) ? file.name : resolve(root, file.name),
    ).replaceAll('\\', '/');
    if (p.startsWith('../') || p === '..' || isAbsolute(p)) {
      issue('VITEST_OUTSIDE_ROOT', { path: p });
      continue;
    }
    if (file.status !== 'passed') issue('VITEST_FILE_NOT_PASSED', { path: p, status: file.status });
    if (file.assertionResults.length === 0) issue('VITEST_FILE_EMPTY', { path: p });
    for (const test of file.assertionResults) {
      collected++;
      if (test.status === 'passed') passed++;
      else issue('VITEST_TEST_NOT_PASSED', { path: p, title: test.title, status: test.status });
      const key = JSON.stringify([p, test.title]);
      const list = observed.get(key) ?? [];
      list.push(test.status);
      observed.set(key, list);
    }
  }
  let mandatory = 0,
    matched = 0;
  for (const [path, titles] of Object.entries(required))
    for (const title of titles) {
      mandatory++;
      const list = observed.get(JSON.stringify([path, title])) ?? [];
      if (list.length === 1 && list[0] === 'passed') matched++;
      else issue('VITEST_REQUIRED_TEST_MISSING_OR_NOT_PASSED', { path, title, statuses: list });
    }
  if (report.numTotalTests !== collected || report.numPassedTests !== passed)
    issue('VITEST_COUNT_MISMATCH', { collected, passed });
  if (report.numFailedTests !== 0 || report.numPendingTests !== 0 || report.numTodoTests !== 0)
    issue('VITEST_NONPASSING_COUNTS', {
      failed: report.numFailedTests,
      pending: report.numPendingTests,
      todo: report.numTodoTests,
    });
  return {
    status: issues.length ? 'FAIL' : 'REQUIRED_VITEST_PASS',
    issues,
    required: mandatory,
    observed: matched,
    passed,
    collected,
  };
}

const root = fileURLToPath(new URL('../../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'rivet-required-vitest-'));
try {
  const path = join(temp, 'vitest.json');
  const r = spawnSync(
    process.execPath,
    [
      join(root, 'node_modules/vitest/vitest.mjs'),
      'run',
      '--config',
      join(root, 'vitest.config.ts'),
      '--reporter=json',
      '--outputFile=' + path,
    ],
    {
      cwd: root,
      encoding: 'utf8',
      timeout: 120000,
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, CI: '1', NO_COLOR: '1' },
    },
  );
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.stderr) process.stderr.write(r.stderr);
  let report = null;
  try {
    report = JSON.parse(readFileSync(path, 'utf8'));
  } catch {}
  const result = inspectRequiredVitest(root, report, r.status);
  if (r.error || r.signal) {
    result.status = 'FAIL';
    result.issues.push({
      code: 'VITEST_EXECUTION_INTERRUPTED',
      message: String(r.error ?? r.signal),
    });
  }
  console.log('F06_REQUIRED_REPORT ' + JSON.stringify(result));
  if (result.status !== 'REQUIRED_VITEST_PASS') process.exitCode = 1;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
