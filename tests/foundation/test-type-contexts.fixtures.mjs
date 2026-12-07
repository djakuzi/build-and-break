// Real compiler qualification of test-specific contexts; production configs untouched.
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
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f06-types-')));
const cases = [];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F06_TYPES_CASE ' + JSON.stringify(cases.at(-1)));
}
const targets = [
  ['engine', 'engine/tsconfig.test.json', 'typescript/bin/tsc', 'tests/foundation/runner/engine'],
  ['game', 'game/tsconfig.test.json', 'typescript/bin/tsc', 'tests/foundation/runner/game'],
  [
    'client-pure',
    'apps/client/tsconfig.test.pure.json',
    'typescript/bin/tsc',
    'tests/foundation/runner/client-pure',
  ],
  [
    'client-ui',
    'apps/client/tsconfig.test.ui.json',
    'vue-tsc/bin/vue-tsc.js',
    'tests/foundation/runner/client-ui',
  ],
];
function run(bin, config, extra = []) {
  const r = spawnSync(
    process.execPath,
    [join(root, 'node_modules', bin), '-p', config, '--pretty', 'false', ...extra],
    { cwd: sandbox, encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 },
  );
  if (r.error || r.signal || r.status === null)
    throw Error('compiler execution failure ' + String(r.error ?? r.signal));
  console.log(
    'F06_TYPES_COMMAND ' +
      JSON.stringify({
        bin,
        config,
        extra,
        status: r.status,
        ...(!extra.length ? { output: r.stdout + r.stderr } : {}),
      }),
  );
  return { status: r.status, output: r.stdout + r.stderr };
}
const put = (p, s) => {
  mkdirSync(dirname(join(sandbox, p)), { recursive: true });
  writeFileSync(join(sandbox, p), s);
};
try {
  for (const p of [
    'tsconfig.base.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client',
    'package.json',
    'tests/foundation/runner',
    'engine/tsconfig.test.json',
    'game/tsconfig.test.json',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  for (const [name, config, bin, dir] of targets) {
    check(name + '-positive', run(bin, config).status, 0);
    const listed = run(bin, config, ['--listFilesOnly']);
    check(name + '-list-exit', listed.status, 0);
    const dom = listed.output
      .split('\n')
      .filter((l) => /[/\\]lib\.dom(?:\.[a-z]+)?\.d\.ts$/.test(l.trim()));
    console.log(
      'F06_TYPES_INPUTS ' +
        JSON.stringify({ name, dom, files: listed.output.trim().split('\n').length }),
    );
    check(name + '-dom-library', dom.length > 0, name === 'client-ui');
    const probe = dir + '/negative.test.ts';
    put(probe, 'export const probe: number = "wrong";\n');
    const invalid = run(bin, config);
    check(
      name + '-type-error',
      invalid.status !== 0 &&
        invalid.output.includes('negative.test.ts') &&
        invalid.output.includes('TS2322'),
      true,
    );
    check(
      name + '-type-error-no-unrelated-diagnostics',
      invalid.output
        .split('\n')
        .filter((l) => /error TS\d+/.test(l))
        .every((l) => l.includes('negative.test.ts')),
      true,
    );
    put(probe, 'expect(1).toBe(1);\nexport {};\n');
    const implicit = run(bin, config);
    check(
      name + '-no-implicit-test-global',
      implicit.status !== 0 &&
        implicit.output.includes('negative.test.ts') &&
        /TS2593|TS2304|TS2582/.test(implicit.output),
      true,
    );
    if (name !== 'client-ui') {
      put(probe, 'export const node = document.createElement("div");\n');
      const browser = run(bin, config);
      check(
        name + '-no-dom-type',
        browser.status !== 0 &&
          browser.output.includes('negative.test.ts') &&
          /TS2584|TS2304/.test(browser.output),
        true,
      );
    }
    rmSync(join(sandbox, probe));
    check(name + '-recovery', run(bin, config).status, 0);
  }
  // Real production compiler roots must not include test files or their imports.
  for (const name of ['engine', 'game']) {
    put(name + '/src/index.ts', 'export const mark = 1;\n');
    const config = name + '/tsconfig.json',
      bin = 'typescript/bin/tsc';
    check(name + '-production-positive', run(bin, config).status, 0);
    const listed = run(bin, config, ['--listFilesOnly']);
    check(
      name + '-production-no-test-input',
      listed.status === 0 &&
        !/[/\\](?:vitest|@vitest|fast-check|jsdom)[/\\]|[/\\]tests[/\\]|[/\\]@types[/\\]node[/\\]/.test(
          listed.output,
        ),
      true,
    );
  }
  const client = run('vue-tsc/bin/vue-tsc.js', 'apps/client/tsconfig.app.json', [
    '--listFilesOnly',
  ]);
  check(
    'client-production-no-test-input',
    client.status === 0 &&
      !/[/\\](?:vitest|@vitest|fast-check|jsdom)[/\\]|[/\\]tests[/\\]/.test(client.output),
    true,
  );
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F06_TYPES_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'TEST_COMPILER_CONTEXTS_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'test type context fixture failure',
);
