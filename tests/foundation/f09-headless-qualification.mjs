// F09 requires actual named tests in addition to the F06 synthetic inventory.
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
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

function inspect(report, exit, checkout = root) {
  if (exit !== 0 || !report || report.success !== true || !Array.isArray(report.testResults)) {
    return false;
  }
  const records = new Map();
  for (const file of report.testResults) {
    if (typeof file.name !== 'string' || !Array.isArray(file.assertionResults)) return false;
    const path = relative(checkout, resolve(checkout, file.name)).replaceAll('\\', '/');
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

const temp = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f09-')));
function execute(checkout, program, args) {
  const result = spawnSync(process.execPath, [join(checkout, program), ...args], {
    cwd: checkout,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 16 * 1024 * 1024,
  });
  assert.equal(result.error, undefined);
  assert.equal(result.signal, null);
  assert.notEqual(result.status, null);
  return result;
}

function runTests(checkout, name) {
  const output = join(temp, name + '.json');
  const result = execute(checkout, 'node_modules/vitest/vitest.mjs', [
    'run',
    '--config',
    join(checkout, 'vitest.config.ts'),
    '--reporter=json',
    '--outputFile=' + output,
    ...Object.keys(required),
  ]);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  return { report: JSON.parse(readFileSync(output, 'utf8')), exit: result.status };
}

function copyFixture(checkout) {
  for (const path of [
    'engine',
    'game',
    'apps/client',
    'tests/architecture',
    'tests/foundation/architecture-check.mjs',
    'package.json',
    'package-lock.json',
    'tsconfig.base.json',
    'tsconfig.json',
    'tsconfig.node.json',
    'vitest.config.ts',
  ]) {
    mkdirSync(dirname(join(checkout, path)), { recursive: true });
    cpSync(join(root, path), join(checkout, path), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(checkout, 'node_modules'), 'dir');
}

function architecture(checkout) {
  const result = execute(checkout, 'tests/foundation/architecture-check.mjs', ['--actual']);
  const line = result.stdout.split('\n').find((x) => x.startsWith('F07_ARCHITECTURE_REPORT '));
  assert.ok(line, 'Actual architecture evidence missing: ' + result.stderr);
  return {
    exit: result.status,
    report: JSON.parse(line.slice('F07_ARCHITECTURE_REPORT '.length)),
  };
}

try {
  const positive = runTests(root, 'positive');
  assert.equal(
    inspect(positive.report, positive.exit),
    true,
    'Actual F09 tests missing or nonpassing',
  );

  const missing = structuredClone(positive.report);
  missing.testResults.pop();
  assert.equal(inspect(missing, 0), false);
  const failing = structuredClone(positive.report);
  failing.testResults[0].assertionResults[0].status = 'failed';
  assert.equal(inspect(failing, 0), false);
  const skipped = structuredClone(positive.report);
  skipped.testResults[0].assertionResults[0].status = 'skipped';
  assert.equal(inspect(skipped, 0), false);
  assert.equal(inspect(positive.report, 1), false);

  // The actual candidate is never changed. Mutate the independent expected
  // result in a disposable copy and require a real failed runtime assertion.
  const sandbox = join(temp, 'sandbox');
  mkdirSync(sandbox);
  copyFixture(sandbox);
  const test = join(sandbox, 'game/tests/headless/headlessBoundary.test.ts');
  const original = readFileSync(test, 'utf8');
  const correct = "expect(a.step()).toEqual({ status: 'completed', completedTick: 1 });";
  assert.equal(original.split(correct).length, 2);
  writeFileSync(
    test,
    original.replace(correct, correct.replace('completedTick: 1', 'completedTick: 9')),
  );
  const negative = runTests(sandbox, 'negative-runtime');
  assert.notEqual(negative.exit, 0);
  assert.equal(inspect(negative.report, negative.exit, sandbox), false);
  const failed = negative.report.testResults.flatMap((file) => file.assertionResults);
  assert.ok(
    failed.some(
      (test) =>
        test.title === 'F09 two real instances isolate configured IDs state and history' &&
        test.status === 'failed',
    ),
    'FT-A14 requires the actual runtime assertion to fail',
  );
  writeFileSync(test, original);
  const recovery = runTests(sandbox, 'recovery-runtime');
  assert.equal(inspect(recovery.report, recovery.exit, sandbox), true);
  console.log('F09_NEGATIVE_RUNTIME ' + JSON.stringify({ rejected: true, recovered: true }));

  const clean = architecture(sandbox);
  assert.equal(clean.exit, 0);
  assert.equal(clean.report.status, 'ACTUAL_ARCHITECTURE_SCOPE_PASS');
  const source = join(sandbox, 'engine/src/time/tick/tick.ts');
  const before = readFileSync(source, 'utf8');
  writeFileSync(
    source,
    before +
      "\nimport type { iHeadlessGame } from '../../../../game/src/index';\nexport type tForbidden = iHeadlessGame;\n",
  );
  const invalid = architecture(sandbox);
  assert.notEqual(invalid.exit, 0);
  assert.equal(invalid.report.status, 'FAIL');
  assert.ok(invalid.report.actual.issues.some((issue) => issue.code === 'OWNER_EDGE'));
  writeFileSync(source, before);
  const restored = architecture(sandbox);
  assert.equal(restored.exit, 0);
  assert.equal(restored.report.status, 'ACTUAL_ARCHITECTURE_SCOPE_PASS');
  console.log('F09_NEGATIVE_IMPORT ' + JSON.stringify({ rejected: true, recovered: true }));
  console.log(
    'F09_REQUIRED_REPORT ' +
      JSON.stringify({
        status: 'PASS',
        actual: 8,
        reportControls: 4,
        actualNegative: 2,
        recovery: 2,
      }),
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
