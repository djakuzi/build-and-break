// F07.3: root commands must preserve blockers and propagate real failures.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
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
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f07-quality-')));
const cases = [];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F07_QUALITY_CASE ' + JSON.stringify(cases.at(-1)));
}
function run(command, marker) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', command], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 240000,
    maxBuffer: 32 * 1024 * 1024,
    shell: process.platform === 'win32',
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
  if (r.error || r.signal || r.status === null) throw Error('Quality command interrupted');
  const reports = r.stdout.split(/\r?\n/).filter((line) => line.startsWith(marker));
  if (reports.length !== 1) throw Error('Missing/ambiguous report: ' + r.stdout + r.stderr);
  const report = JSON.parse(reports[0].slice(marker.length));
  console.log('F07_QUALITY_RUN ' + JSON.stringify({ command, exit: r.status, report }));
  return { exit: r.status, report };
}
function snapshot() {
  const h = createHash('sha256');
  function walk(dir, base = '') {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    )) {
      if (entry.name === 'node_modules') continue;
      const path = base + entry.name;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full, path + '/');
      else if (entry.isFile()) {
        h.update(
          JSON.stringify([path, createHash('sha256').update(readFileSync(full)).digest('hex')]),
        );
      } else throw Error('Unexpected nonregular fixture: ' + path);
    }
  }
  walk(sandbox);
  return h.digest('hex');
}
function put(path, content) {
  mkdirSync(dirname(join(sandbox, path)), { recursive: true });
  writeFileSync(join(sandbox, path), content);
}
const arch = 'F07_ARCHITECTURE_REPORT ';
const aggregate = 'F07_CHECK_SUMMARY ';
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
  const hasEngine = existsSync(join(sandbox, 'engine/src/index.ts'));
  const hasGame = existsSync(join(sandbox, 'game/src/index.ts'));
  assert.equal(hasEngine, hasGame, 'Expected paired headless source roots');
  const current = hasEngine && hasGame;
  const clean = snapshot();
  const actual = run('architecture:check:actual', arch);
  check(
    'strict-scope',
    [actual.exit, actual.report.status],
    current ? [0, 'ACTUAL_ARCHITECTURE_SCOPE_PASS'] : [2, 'BLOCKED'],
  );
  const scoped = run('architecture:check', arch);
  check(
    'scoped-pass',
    [scoped.exit, scoped.report.status],
    [0, current ? 'ACTUAL_ARCHITECTURE_SCOPE_PASS' : 'FOUNDATION_ARCHITECTURE_SCOPE_PASS'],
  );
  check(
    'underlying-scope',
    scoped.report.actual.status,
    current ? 'FOUNDATION_FIXTURE_SCOPE_PASS' : 'BLOCKED',
  );
  check('client-resolver-agreement', scoped.report.actual.comparisons.length > 0, true);
  const quality = run('check', aggregate);
  check('aggregate-exit', quality.exit, 0);
  check('aggregate-scope', quality.report.status, 'FOUNDATION_LOCAL_CHECK_SCOPE_PASS');
  check(
    'aggregate-order',
    quality.report.results.map((r) => r.command),
    ['typecheck', 'architecture:check', 'lint', 'format:check', 'test', 'test:reference'],
  );
  check(
    'aggregate-all-pass',
    quality.report.results.every((r) => r.status === 'PASS'),
    true,
  );
  check(
    'aggregate-headless-scope',
    quality.report.results[0].actualHeadless,
    current ? ['PASS', 'PASS'] : 'NOT_RUN',
  );
  check(
    'aggregate-actual-architecture-scope',
    quality.report.results[1].actualArchitecture,
    current ? 'FOUNDATION_FIXTURE_SCOPE_PASS' : 'BLOCKED',
  );
  check('aggregate-nonmutating', snapshot(), clean);
  const helper = 'tests/foundation/quality-probe.ts';
  const unused = 'apps/client/src/app/shared/lib/forbidden-probe.ts';
  put(helper, 'export const marker = 1;\n');
  put(
    unused,
    "import { marker } from '../../../../../../tests/foundation/quality-probe';\nexport { marker };\n",
  );
  const forbidden = run('architecture:check', arch);
  check('unused-test-import-fails', [forbidden.exit, forbidden.report.status], [1, 'FAIL']);
  check(
    'unused-test-import-witness',
    forbidden.report.actual.issues.some((i) => i.from === unused),
    true,
  );
  const beforeFail = snapshot();
  const rejected = run('check', aggregate);
  check('aggregate-forbidden-exit', rejected.exit, 1);
  check(
    'aggregate-first-failure',
    rejected.report.results.map((r) => r.status),
    ['PASS', 'FAIL', 'NOT_RUN', 'NOT_RUN', 'NOT_RUN', 'NOT_RUN'],
  );
  check('aggregate-failure-nonmutating', snapshot(), beforeFail);
  rmSync(join(sandbox, unused));
  rmSync(join(sandbox, helper));
  if (current) {
    rmSync(join(sandbox, 'game/src'), { recursive: true, force: true });
  } else {
    put('engine/src/index.ts', 'export const marker = 1;\n');
  }
  const partial = run('architecture:check', arch);
  check('partial-headless-not-waived', [partial.exit, partial.report.status], [2, 'BLOCKED']);
  if (current) {
    cpSync(join(root, 'game/src'), join(sandbox, 'game/src'), { recursive: true });
  } else {
    rmSync(join(sandbox, 'engine/src'), { recursive: true, force: true });
  }
  const app = 'apps/client/src/App.vue';
  const content = readFileSync(join(sandbox, app), 'utf8');
  rmSync(join(sandbox, app));
  const missing = run('architecture:check', arch);
  check('missing-client-not-waived', missing.exit !== 0, true);
  put(app, content);
  check('recovery', run('architecture:check', arch).exit, 0);
  check('recovery-identical', snapshot(), clean);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F07_QUALITY_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'FOUNDATION_LOCAL_QUALITY_GATE',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'quality gate fixture failure',
);
