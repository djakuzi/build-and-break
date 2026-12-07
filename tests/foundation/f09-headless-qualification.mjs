// F09 requires actual named tests in addition to the F06 synthetic inventory.
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../../', import.meta.url));
const required = {
  'engine/tests/time/fixedStep.test.ts': [
    'F09 time derives fixed durations and rejects unsupported rates',
    'F09 time rejects unsafe ticks before increment without wrapping',
  ],
  'game/tests/headless/headlessBoundary.test.ts': [
    'F09 real public imports do not access browser or transport globals',
    'F09 two real instances isolate configured IDs state and history',
    'F09 fixed logical time advances only on successful lifecycle transitions',
    'F09 invalid configurations reject before returning a capability',
    'F09 history obeys independent count byte cadence and disabled bounds',
    'F09 identical logical input is independent of external locale',
  ],
};

function inspect(report, exit) {
  if (exit !== 0 || !report || report.success !== true || !Array.isArray(report.testResults)) {
    return false;
  }
  const records = new Map();
  for (const file of report.testResults) {
    if (typeof file.name !== 'string' || !Array.isArray(file.assertionResults)) return false;
    const path = relative(root, resolve(root, file.name)).replaceAll('\\', '/');
    if (!Object.hasOwn(required, path) || records.has(path) || file.status !== 'passed') {
      return false;
    }
    records.set(path, file.assertionResults);
  }
  return (
    records.size === Object.keys(required).length &&
    report.numTotalTests === 8 &&
    report.numPassedTests === 8 &&
    report.numFailedTests === 0 &&
    report.numPendingTests === 0 &&
    report.numTodoTests === 0 &&
    Object.entries(required).every(([path, names]) => {
      const tests = records.get(path);
      return (
        tests?.length === names.length &&
        names.every(
          (name) =>
            tests.filter((test) => test.title === name && test.status === 'passed').length === 1,
        )
      );
    })
  );
}

const temp = mkdtempSync(join(tmpdir(), 'rivet-f09-'));
try {
  const output = join(temp, 'report.json');
  const result = spawnSync(
    process.execPath,
    [
      join(root, 'node_modules/vitest/vitest.mjs'),
      'run',
      '--config',
      join(root, 'vitest.config.ts'),
      '--reporter=json',
      '--outputFile=' + output,
      ...Object.keys(required),
    ],
    { cwd: root, encoding: 'utf8', timeout: 120000, maxBuffer: 8 * 1024 * 1024 },
  );
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  assert.equal(result.error, undefined);
  assert.equal(result.signal, null);
  const report = JSON.parse(readFileSync(output, 'utf8'));
  assert.equal(inspect(report, result.status), true, 'Actual F09 tests missing or nonpassing');

  const missing = structuredClone(report);
  missing.testResults.pop();
  assert.equal(inspect(missing, 0), false);
  const failing = structuredClone(report);
  failing.testResults[0].assertionResults[0].status = 'failed';
  assert.equal(inspect(failing, 0), false);
  const skipped = structuredClone(report);
  skipped.testResults[0].assertionResults[0].status = 'skipped';
  assert.equal(inspect(skipped, 0), false);
  assert.equal(inspect(report, 1), false);
  console.log('F09_REQUIRED_REPORT ' + JSON.stringify({ status: 'PASS', actual: 8, negative: 4 }));
} finally {
  rmSync(temp, { recursive: true, force: true });
}
