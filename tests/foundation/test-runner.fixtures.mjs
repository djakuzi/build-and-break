// F06.1: actual independent runner execution and failure controls.
import assert from 'node:assert/strict';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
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
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f06-runner-')));
const cases = [],
  names = ['engine', 'game', 'client-pure', 'client-ui', 'architecture'];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F06_RUN_CASE ' + JSON.stringify(cases.at(-1)));
}
function run(args) {
  const r = spawnSync(
    process.execPath,
    [
      join(root, 'node_modules/vitest/vitest.mjs'),
      'run',
      '--config',
      join(sandbox, 'vitest.config.ts'),
      '--reporter=default',
      ...args,
    ],
    {
      cwd: sandbox,
      encoding: 'utf8',
      timeout: 120000,
      maxBuffer: 8 * 1024 * 1024,
      env: { ...process.env, NO_COLOR: '1', CI: '1' },
    },
  );
  if (r.error || r.signal || r.status === null)
    throw Error('Vitest execution failure ' + String(r.error ?? r.signal));
  console.log(
    'F06_RUN_COMMAND ' + JSON.stringify({ args, status: r.status, output: r.stdout + r.stderr }),
  );
  return { status: r.status, output: r.stdout + r.stderr };
}
try {
  for (const p of [
    'tsconfig.base.json',
    'tsconfig.node.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client',
    'package.json',
    'vitest.config.ts',
    'tests/architecture',
    'tests/foundation/runner',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const all = run([]);
  check('all-projects-exit', all.status, 0);
  check(
    'property-fixture-collected',
    all.output.includes('property.test.ts') && all.output.includes('F06_PROPERTY_EVIDENCE'),
    true,
  );
  for (const name of names) {
    const r = run(['--project', name]);
    check(name + '-exit', r.status, 0);
    check(
      name + '-collected',
      new RegExp('Test Files\\s+' + (name === 'engine' ? 2 : 1) + ' passed').test(r.output),
      true,
    );
  }
  const probe = join(sandbox, 'tests/foundation/runner/engine/negative.test.ts');
  writeFileSync(
    probe,
    "import {expect,it} from 'vitest'; it('deliberate failure',()=>expect(1).toBe(2));\n",
  );
  const negative = run(['--project', 'engine']);
  check('deliberate-failure-nonzero', negative.status !== 0, true);
  check(
    'deliberate-failure-collected',
    negative.output.includes('deliberate failure') && negative.output.includes('AssertionError'),
    true,
  );
  rmSync(probe);
  writeFileSync(
    probe,
    "import fc from 'fast-check'; import {it} from 'vitest'; it('deliberate property failure',()=>fc.assert(fc.property(fc.integer({min:1,max:1000}),n=>n===0),{seed:20261207,numRuns:100}));\n",
  );
  const propertyFailure = run(['--project', 'engine']);
  check('property-failure-nonzero', propertyFailure.status !== 0, true);
  check(
    'property-failure-diagnostic',
    propertyFailure.output.includes('deliberate property failure') &&
      /Counterexample/i.test(propertyFailure.output) &&
      /seed/i.test(propertyFailure.output),
    true,
  );
  rmSync(probe);
  const empty = run(['--project', 'engine', 'no-such-fixture-f06']);
  check('empty-selection-nonzero', empty.status !== 0, true);
  check('empty-selection-diagnostic', /No test files found/i.test(empty.output), true);
  check('recovery', run([]).status, 0);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F06_RUN_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'INDEPENDENT_VITEST_PROJECTS_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'runner fixture failure',
);
