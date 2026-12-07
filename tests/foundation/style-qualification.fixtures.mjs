// F07.2: real lint/format commands and negative controls in a disposable copy.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f07-style-')));
const cases = [];

function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F07_STYLE_CASE ' + JSON.stringify(cases.at(-1)));
}

function run(name) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', name], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
    shell: process.platform === 'win32',
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
  if (r.error || r.signal || r.status === null) throw Error('style command interrupted');
  const output = r.stdout + r.stderr;
  console.log('F07_STYLE_RUN ' + JSON.stringify({ name, status: r.status, output }));
  return { status: r.status, output };
}

function snapshot(dir = sandbox, base = '') {
  const result = {};
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    if (entry.name === 'node_modules') continue;
    const path = base + entry.name;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) Object.assign(result, snapshot(full, path + '/'));
    else if (entry.isFile()) {
      result[path] = createHash('sha256').update(readFileSync(full)).digest('hex');
    } else throw Error('Unexpected nonregular fixture input: ' + path);
  }
  return result;
}

function put(path, content) {
  mkdirSync(dirname(join(sandbox, path)), { recursive: true });
  writeFileSync(join(sandbox, path), content);
}

try {
  for (const p of [
    'package.json',
    'package-lock.json',
    '.npmrc',
    '.editorconfig',
    '.prettierignore',
    'eslint.config.mjs',
    'prettier.config.mjs',
    'tsconfig.json',
    'tsconfig.base.json',
    'tsconfig.node.json',
    'vitest.config.ts',
    'playwright.config.ts',
    'engine',
    'game',
    'apps/client',
    'tests',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const clean = snapshot();
  check('clean-lint', run('lint').status, 0);
  check('clean-format-check', run('format:check').status, 0);
  check('clean-checks-nonmutating', snapshot(), clean);

  const ts = 'apps/client/src/app/shared/lib/style-probe.ts';
  put(ts, 'export const explicit: any = 1;\nPromise.resolve(explicit);\n');
  const badTs = snapshot();
  const lintTs = run('lint');
  check('invalid-ts-exit', lintTs.status !== 0, true);
  check(
    'invalid-ts-explicit-any',
    lintTs.output.includes('@typescript-eslint/no-explicit-any'),
    true,
  );
  check(
    'invalid-ts-floating-promise',
    lintTs.output.includes('@typescript-eslint/no-floating-promises'),
    true,
  );
  check('invalid-ts-nonmutating', snapshot(), badTs);
  rmSync(join(sandbox, ts));

  const vue = 'apps/client/src/app/shared/components/atoms/StyleProbe.vue';
  put(vue, '<template><div id="a" id="b" /></template>\n');
  const badVue = snapshot();
  const lintVue = run('lint');
  check('invalid-vue-exit', lintVue.status !== 0, true);
  check(
    'invalid-vue-diagnostic',
    /vue\/(?:no-duplicate-attributes|no-parsing-error)/.test(lintVue.output),
    true,
  );
  check('invalid-vue-nonmutating', snapshot(), badVue);
  rmSync(join(sandbox, vue));

  put(ts, 'export const formatProbe={a:1,b:2}\n');
  const badFormat = snapshot();
  const format = run('format:check');
  check('invalid-format-exit', format.status !== 0, true);
  check('invalid-format-path', format.output.includes('style-probe.ts'), true);
  check('invalid-format-nonmutating', snapshot(), badFormat);
  check('explicit-format-exit', run('format').status, 0);
  const fixed = snapshot();
  check(
    'explicit-format-only-probe-changed',
    Object.keys(fixed).filter((p) => fixed[p] !== badFormat[p]),
    [ts],
  );
  check('formatted-probe-check', run('format:check').status, 0);
  check('formatted-probe-lint', run('lint').status, 0);
  rmSync(join(sandbox, ts));
  check('recovery-lint', run('lint').status, 0);
  check('recovery-format', run('format:check').status, 0);
  check('recovery-identical-files', snapshot(), clean);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}

console.log(
  'F07_STYLE_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'NONMUTATING_LINT_AND_FORMAT',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'style qualification failed',
);
