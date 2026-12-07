// F06.3: load the actual checked-in Vite and Vitest configs.
// Synthetic roots only in a disposable copy. No headless production acceptance.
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
import { createServer } from 'vite';
import { createVitest } from 'vitest/node';
import { createBoundaryResolver } from '../architecture/boundary-resolver.mjs';
import { inspectArchitecture } from '../architecture/boundary-gate.mjs';
import { compareResolvers } from '../architecture/boundary-cross-resolver.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f06-integration-')));
const cases = [],
  put = (p, s) => {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    writeFileSync(join(sandbox, p), s);
  };
const remove = (p) => rmSync(join(sandbox, p), { force: true });
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F06_INTEGRATION_CASE ' + JSON.stringify(cases.at(-1)));
}
let vite, vitest, wrong;
const C = 'apps/client/src/',
  E = 'engine/src/',
  G = 'game/src/';
const makeVitest = (config = 'vitest.config.ts') =>
  createVitest(
    'test',
    {
      root: sandbox,
      config: join(sandbox, config),
      watch: false,
    },
    { server: { watch: null, ws: false }, logLevel: 'error' },
  );
const project = (ctx, name) => {
  const found = ctx.projects.find((p) => p.name === name);
  if (!found) throw Error('Missing Vitest project ' + name);
  return found;
};
const environment = (ctx, name) => project(ctx, name).vite.environments.ssr;
try {
  for (const p of [
    'tsconfig.base.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client',
    'package.json',
    'vitest.config.ts',
    'tests/foundation/runner',
    'tests/architecture',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  vite = await createServer({
    configFile: join(sandbox, 'apps/client/vite.config.ts'),
    server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    cacheDir: join(sandbox, '.cache', 'vite'),
    logLevel: 'error',
  });
  vitest = await makeVitest();
  check('actual-vite-config', vite.config.configFile, join(sandbox, 'apps/client/vite.config.ts'));
  check('actual-vite-base', vite.config.base, '/build-and-break/');
  check('actual-vitest-projects', vitest.projects.map((p) => p.name).sort(), [
    'architecture',
    'client-pure',
    'client-ui',
    'engine',
    'game',
  ]);
  const v = vite.environments.client,
    t = environment(vitest, 'client-ui');
  const run = (testEnv = t) =>
    inspectArchitecture({ root: sandbox, viteEnvironment: v, vitestEnvironment: testEnv });
  const actual = await run();
  console.log('F06_INTEGRATION_ACTUAL ' + JSON.stringify(actual));
  check('actual-client-files', actual.files, [C + 'App.vue', C + 'main.ts']);
  check('actual-client-no-issues', actual.issues, []);
  check(
    'actual-client-resolver-agreement',
    actual.comparisons.length === 1 &&
      actual.comparisons.every((c) => c.agreement && c.code === 'ALLOW'),
    true,
  );
  check('actual-full-gate-not-green', actual.status, 'BLOCKED');
  check(
    'actual-missing-headless-roots',
    actual.blockers.filter((b) => b.code === 'REQUIRED_ROOT_MISSING').map((b) => b.path),
    [E + 'index.ts', G + 'index.ts'],
  );
  // Synthetic source only. Actual Vite and Vitest configuration files unchanged.
  put(E + 'index.ts', 'export {a} from "./a";');
  put(E + 'a.ts', 'export const a=1;');
  put(G + 'index.ts', 'import {a} from "@engine"; export const b=a;');
  put(G + 'alternate.ts', 'export const b=2;');
  const main = readFileSync(join(sandbox, C + 'main.ts'), 'utf8');
  put(C + 'main.ts', main + '\nimport {b} from "@game"; export {b};');
  put(C + 'app/shared/lib/x.ts', 'export const x=3;');
  put(C + 'app/features/a/x.ts', 'import {x} from "@/app/shared/lib/x"; export {x};');
  const clean = await run();
  console.log('F06_INTEGRATION_SYNTHETIC ' + JSON.stringify(clean));
  check('synthetic-full-gate', clean.status, 'FOUNDATION_FIXTURE_SCOPE_PASS');
  check('synthetic-no-issues', clean.issues, []);
  check('synthetic-project-comparisons', clean.comparisons.length, 5);
  const resolver = createBoundaryResolver(sandbox);
  for (const [name, from, specifier, expected] of [
    ['engine', E + 'index.ts', './a', E + 'a.ts'],
    ['game', G + 'index.ts', '@engine', E + 'index.ts'],
    ['client-pure', C + 'app/features/a/x.ts', '@/app/shared/lib/x', C + 'app/shared/lib/x.ts'],
    ['client-ui', C + 'main.ts', '@game', G + 'index.ts'],
  ]) {
    const r = await compareResolvers({
      root: sandbox,
      resolver,
      viteEnvironment: v,
      vitestEnvironment: environment(vitest, name),
      from,
      specifier,
    });
    check(
      'owner-project-' + name,
      [r.code, r.baseline, r.vite, r.vitest],
      ['ALLOW', expected, expected, expected],
    );
  }
  const game = await project(vitest, 'game').import('./game/src/index.ts');
  check('actual-game-test-resolver-marker', game.b, 1);
  put(C + 'app/features/a/forbidden.ts', 'import {a} from "@engine"; export {a};');
  const denied = await run();
  check('forbidden-unused-status', denied.status, 'FAIL');
  check(
    'forbidden-unused-policy',
    denied.issues.some(
      (e) => e.code === 'OWNER_EDGE' && e.from === C + 'app/features/a/forbidden.ts',
    ),
    true,
  );
  remove(C + 'app/features/a/forbidden.ts');
  // Change only a copied Vitest config, not the independent TypeScript/Vite baseline.
  const config = readFileSync(join(sandbox, 'vitest.config.ts'), 'utf8');
  const altered = config.replace(
    "join(root, 'game/src/index.ts')",
    "join(root, 'game/src/alternate.ts')",
  );
  assert.notEqual(altered, config);
  put('vitest.mismatch.config.ts', altered);
  wrong = await makeVitest('vitest.mismatch.config.ts');
  const mismatch = await run(environment(wrong, 'client-ui'));
  check('real-config-mismatch-status', mismatch.status, 'FAIL');
  check(
    'real-config-mismatch-witness',
    mismatch.issues.some(
      (e) =>
        e.code === 'RESOLVER_MISMATCH' &&
        e.baseline === G + 'index.ts' &&
        e.vitest === G + 'alternate.ts',
    ),
    true,
  );
  check('recovery', (await run()).status, 'FOUNDATION_FIXTURE_SCOPE_PASS');
} finally {
  await Promise.allSettled([wrong?.close(), vitest?.close(), vite?.close()]);
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F06_INTEGRATION_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'ACTUAL_CONFIGS_AND_SYNTHETIC_HEADLESS_ROOTS',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'actual config integration failure',
);
