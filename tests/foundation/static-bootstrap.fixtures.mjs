// F05 initial build and source boundary qualification, using disposable checkout.
import assert from 'node:assert/strict';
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
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createBoundaryResolver } from '../architecture/boundary-resolver.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f05-bootstrap-')));
const cases = [];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F05_BOOT_CASE ' + JSON.stringify(cases.at(-1)));
}
function run(bin, args = [], cwd = sandbox) {
  const r = spawnSync(process.execPath, [join(root, 'node_modules', bin), ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
  });
  if (r.error || r.signal || r.status === null)
    throw Error('tool execution ' + String(r.error ?? r.signal));
  console.log(
    'F05_BOOT_COMMAND ' +
      JSON.stringify({ bin, args, status: r.status, output: r.stdout + r.stderr }),
  );
  return { status: r.status, output: r.stdout + r.stderr };
}
const build = (args = [], cwd = sandbox) =>
  run(
    'vite/bin/vite.js',
    ['build', '--config', join(sandbox, 'apps/client/vite.config.ts'), ...args],
    cwd,
  );
const out = join(sandbox, 'dist');
try {
  for (const p of [
    'tsconfig.base.json',
    'tsconfig.node.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client',
    'package.json',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const scan = createBoundaryResolver(sandbox).scan();
  check('actual-client-source-files', scan.files, [
    'apps/client/src/App.vue',
    'apps/client/src/main.ts',
  ]);
  check(
    'actual-client-source-issues',
    scan.issues.map((x) => x.code),
    [],
  );
  check(
    'actual-client-project-edge',
    scan.edges.some(
      (x) =>
        x.from === 'apps/client/src/main.ts' && x.to === 'apps/client/src/App.vue' && x.allowed,
    ),
    true,
  );
  check(
    'headless-roots-not-created',
    existsSync(join(sandbox, 'engine/src')) || existsSync(join(sandbox, 'game/src')),
    false,
  );
  check(
    'actual-client-typecheck',
    run('vue-tsc/bin/vue-tsc.js', ['-p', 'apps/client/tsconfig.app.json', '--pretty', 'false'])
      .status,
    0,
  );
  check(
    'actual-tooling-typecheck',
    run('typescript/bin/tsc', ['-p', 'tsconfig.node.json', '--pretty', 'false']).status,
    0,
  );
  const result = build();
  check('actual-static-build', result.status, 0);
  if (result.status === 0 && existsSync(join(out, 'index.html'))) {
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    const js = readdirSync(join(out, 'assets')).filter((n) => n.endsWith('.js'));
    check('hashed-js', js.length > 0 && js.every((n) => /-[A-Za-z0-9_-]+\.js$/.test(n)), true);
    check(
      'html-prefix',
      js.every((n) => html.includes('/build-and-break/assets/' + n)),
      true,
    );
    check('no-source-entry', !html.includes('/src/main.ts'), true);
    check(
      'no-source-maps',
      readdirSync(join(out, 'assets')).some((n) => n.endsWith('.map')),
      false,
    );
    const paths = ['index.html', ...readdirSync(join(out, 'assets')).map((n) => 'assets/' + n)];
    for (const p of paths) {
      const data = readFileSync(join(out, p));
      console.log(
        'F05_BOOT_ARTIFACT ' +
          JSON.stringify({
            path: p,
            bytes: data.length,
            sha256: createHash('sha256').update(data).digest('hex'),
          }),
      );
    }
    const before = readFileSync(join(out, 'index.html'), 'utf8');
    const repeat = build();
    check(
      'nonempty-output-refused',
      repeat.status !== 0 && repeat.output.includes('F05_OUTPUT_NOT_EMPTY'),
      true,
    );
    check('existing-output-preserved', readFileSync(join(out, 'index.html'), 'utf8'), before);
  } else check('artifact-present', false, true);
  rmSync(out, { recursive: true, force: true });
  const override = build(['--outDir', join(sandbox, 'unexpected-output')]);
  check(
    'output-override-refused',
    override.status !== 0 && override.output.includes('F05_CONFIG_DRIFT'),
    true,
  );
  check('unexpected-output-absent', existsSync(join(sandbox, 'unexpected-output')), false);
  const protectedDir = join(sandbox, 'protected');
  mkdirSync(protectedDir);
  writeFileSync(join(protectedDir, 'sentinel'), 'preserve');
  symlinkSync(protectedDir, out, 'dir');
  const symlink = build();
  check(
    'output-symlink-refused',
    symlink.status !== 0 && symlink.output.includes('F05_OUTPUT_SYMLINK'),
    true,
  );
  check(
    'symlink-target-preserved',
    readFileSync(join(protectedDir, 'sentinel'), 'utf8'),
    'preserve',
  );
  rmSync(out);
  check('cwd-independent-build', build([], join(sandbox, 'apps/client')).status, 0);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F05_BOOT_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'STATIC_BOOTSTRAP_INITIAL_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'bootstrap fixture failure',
);
