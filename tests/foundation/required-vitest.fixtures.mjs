// Prove that the actual required runner rejects green-looking skipped or missing tests.
import assert from 'node:assert/strict';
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
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f06-required-')));
const cases = [];
const path = 'tests/foundation/runner/engine/environment.test.ts';
const extra = 'tests/foundation/runner/engine/extra.test.ts';
const put = (p, s) => writeFileSync(join(sandbox, p), s);
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F06_REQUIRED_CASE ' + JSON.stringify(cases.at(-1)));
}
function run() {
  const r = spawnSync(process.execPath, [join(sandbox, 'tests/foundation/required-vitest.mjs')], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 150000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (r.error || r.signal || r.status === null) throw Error('required Vitest runner interrupted');
  const record = r.stdout.split('\n').find((l) => l.startsWith('F06_REQUIRED_REPORT '));
  if (!record) throw Error('required runner report absent: ' + r.stdout + r.stderr);
  const report = JSON.parse(record.slice('F06_REQUIRED_REPORT '.length));
  console.log('F06_REQUIRED_RUN ' + JSON.stringify({ exit: r.status, report }));
  return { exit: r.status, ...report };
}
const has = (r, code) => r.issues.some((e) => e.code === code);
try {
  for (const p of [
    'tsconfig.base.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client',
    'package.json',
    'vitest.config.ts',
    'tests/architecture',
    'tests/foundation/runner',
    'tests/foundation/required-vitest.mjs',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const original = readFileSync(join(sandbox, path), 'utf8');
  const clean = run();
  check('clean-exit', clean.exit, 0);
  check(
    'clean-inventory',
    [clean.required, clean.observed, clean.passed, clean.collected],
    [11, 11, 11, 11],
  );
  check('clean-status', clean.status, 'REQUIRED_VITEST_PASS');
  put(
    path,
    original.replace(
      "it('executes a pure bounded arithmetic fixture'",
      "it.skip('executes a pure bounded arithmetic fixture'",
    ),
  );
  const skip = run();
  check('required-skip-exit', skip.exit, 1);
  check(
    'required-skip-detected',
    has(skip, 'VITEST_REQUIRED_TEST_MISSING_OR_NOT_PASSED') && has(skip, 'VITEST_TEST_NOT_PASSED'),
    true,
  );
  check('required-skip-not-ordinary-failure', !has(skip, 'VITEST_NONZERO_EXIT'), true);
  put(path, original);
  rmSync(join(sandbox, path));
  const missing = run();
  check('missing-required-file-exit', missing.exit, 1);
  check(
    'missing-required-file-detected',
    has(missing, 'VITEST_REQUIRED_TEST_MISSING_OR_NOT_PASSED'),
    true,
  );
  check('missing-file-not-ordinary-failure', !has(missing, 'VITEST_NONZERO_EXIT'), true);
  put(path, original);
  put(extra, "import {it} from 'vitest'; it.todo('deliberate todo');\n");
  const todo = run();
  check('extra-todo-exit', todo.exit, 1);
  check('extra-todo-detected', has(todo, 'VITEST_TEST_NOT_PASSED'), true);
  rmSync(join(sandbox, extra));
  put(extra, "import {expect,it} from 'vitest'; it('deliberate failure',()=>expect(1).toBe(2));\n");
  const fail = run();
  check('ordinary-failure-exit', fail.exit, 1);
  check(
    'ordinary-failure-detected',
    has(fail, 'VITEST_NONZERO_EXIT') && has(fail, 'VITEST_TEST_NOT_PASSED'),
    true,
  );
  rmSync(join(sandbox, extra));
  const recovery = run();
  check('recovery-exit', recovery.exit, 0);
  check(
    'recovery-inventory',
    [recovery.required, recovery.observed, recovery.passed],
    [11, 11, 11],
  );
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F06_REQUIRED_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'REQUIRED_VITEST_INVENTORY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'required Vitest inventory qualification failed',
);
