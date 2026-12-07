// Actual npm commands, executed on a disposable working tree. No lock changes.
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
import { createHash } from 'node:crypto';
import { inspectStaticArtifact } from './static-artifact.mjs';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f07-commands-')));
const cases = [],
  put = (p, s) => {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    writeFileSync(join(sandbox, p), s);
  };
const digest = (p) =>
  createHash('sha256')
    .update(readFileSync(join(sandbox, p)))
    .digest('hex');
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F07_COMMAND_CASE ' + JSON.stringify(cases.at(-1)));
}
function run(name) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', name], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 240000,
    maxBuffer: 32 * 1024 * 1024,
    shell: process.platform === 'win32',
    env: { ...process.env, NO_COLOR: '1', CI: '1' },
  });
  if (r.error || r.signal || r.status === null)
    throw Error('npm execution failure ' + String(r.error ?? r.signal));
  console.log(
    'F07_COMMAND_RUN ' + JSON.stringify({ name, status: r.status, output: r.stdout + r.stderr }),
  );
  return { status: r.status, output: r.stdout + r.stderr };
}
try {
  for (const p of [
    'package.json',
    'package-lock.json',
    '.npmrc',
    'tsconfig.base.json',
    'tsconfig.json',
    'tsconfig.node.json',
    'engine',
    'game',
    'apps/client',
    'vitest.config.ts',
    'playwright.config.ts',
    'tests',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const before = ['package.json', 'package-lock.json', '.npmrc'].map(digest);
  for (const name of ['engine', 'game']) {
    const r = run('typecheck:' + name);
    check(
      name + '-direct-not-run',
      [r.status, r.output.includes('FOUNDATION_SOURCE_ROOT_ABSENT')],
      [2, true],
    );
  }
  const aggregate = run('typecheck');
  check('foundation-typecheck-exit', aggregate.status, 0);
  check(
    'foundation-scope-explicit',
    aggregate.output.includes('FOUNDATION_TYPE_CONTEXT_SCOPE_PASS') &&
      aggregate.output.includes('"actualHeadless":"NOT_RUN"'),
    true,
  );
  check(
    'foundation-f03-evidence',
    aggregate.output.includes('F03_SUMMARY {"cases":47,"passed":47'),
    true,
  );
  const ui = 'apps/client/src/main.ts',
    source = readFileSync(join(sandbox, ui), 'utf8');
  put(ui, source + '\nconst wrong: number = "wrong";\n');
  const bad = run('typecheck:client');
  check('client-type-error-nonzero', bad.status !== 0 && bad.output.includes('TS2322'), true);
  put(ui, source);
  check('client-recovery', run('typecheck:client').status, 0);
  put('engine/src/index.ts', 'export const fixture = 1;\n');
  put('game/src/index.ts', 'import {fixture} from "@engine"; export const other=fixture;\n');
  check('engine-real-compiler-fixture', run('typecheck:engine').status, 0);
  check('game-real-compiler-fixture', run('typecheck:game').status, 0);
  put('engine/src/index.ts', 'export const fixture: number = "wrong";\n');
  const invalid = run('typecheck:engine');
  check(
    'engine-type-error-nonzero',
    invalid.status !== 0 && invalid.output.includes('TS2322'),
    true,
  );
  rmSync(join(sandbox, 'engine/src'), { recursive: true, force: true });
  rmSync(join(sandbox, 'game/src'), { recursive: true, force: true });
  const tests = run('test');
  check(
    'required-test-command',
    tests.status === 0 && tests.output.includes('REQUIRED_VITEST_PASS'),
    true,
  );
  check('build-command', run('build').status, 0);
  const artifact = inspectStaticArtifact(join(sandbox, 'dist'));
  check('build-artifact', artifact.status, 'STATIC_ARTIFACT_SCOPE_PASS');
  const again = run('build');
  check(
    'nonempty-output-refused',
    again.status !== 0 && again.output.includes('F05_OUTPUT_NOT_EMPTY'),
    true,
  );
  check('nonempty-output-preserved', inspectStaticArtifact(join(sandbox, 'dist')), artifact);
  check(
    'manifest-lock-and-npmrc-preserved',
    ['package.json', 'package-lock.json', '.npmrc'].map(digest),
    before,
  );
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F07_COMMAND_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'FOUNDATION_COMMAND_CONTRACT',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'root command qualification failed',
);
