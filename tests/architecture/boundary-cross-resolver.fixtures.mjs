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
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createVitest } from 'vitest/node';
import { createBoundaryResolver } from './boundary-resolver.mjs';
import { candidateAliases, compareResolvers } from './boundary-cross-resolver.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f04-cross-')));
const cases = [],
  put = (p, s) => {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    writeFileSync(join(sandbox, p), s);
  };
const check = (id, actual, expected) => {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F04_CROSS_CASE ' + JSON.stringify(cases.at(-1)));
};
let vite, vitest, wrongVite, wrongVitest;
const aliases = () => candidateAliases(sandbox);
const makeConfig = (alias, tag) => ({
  root: sandbox,
  configFile: false,
  plugins: [vue()],
  resolve: { alias },
  cacheDir: join(sandbox, '.cache', tag),
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
  appType: 'custom',
  logLevel: 'error',
});
const makeVitest = (alias, tag) =>
  createVitest(
    'test',
    { root: sandbox, watch: false, config: false, environment: 'node' },
    makeConfig(alias, tag),
  );
try {
  for (const p of [
    'tsconfig.base.json',
    'engine/tsconfig.json',
    'game/tsconfig.json',
    'apps/client/tsconfig.app.json',
    'package.json',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p));
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const E = 'engine/src/',
    G = 'game/src/',
    C = 'apps/client/src/';
  put(E + 'index.ts', 'export const engineMark="ENGINE"; export type X=number;');
  put(E + 'internal.ts', 'export const privateMark="PRIVATE";');
  put(
    G + 'index.ts',
    'import {engineMark} from "@engine"; export const gameMark="GAME:"+engineMark;',
  );
  put(G + 'alternate.ts', 'export const gameMark="WRONG";');
  put(C + 'main.ts', 'import {gameMark} from "@game"; export {gameMark};');
  put(
    C + 'App.vue',
    '<script setup lang="ts">const x=1;</script><template><p>{{ x }}</p></template>',
  );
  put(C + 'app/features/a/x.ts', 'export type T=number;');
  put(C + 'app/shared/lib/x.ts', 'export const x=1;');
  put(C + 'app/shared/components/atoms/X.vue', '<template><p>ok</p></template>');
  put(
    C + 'app/features/a/view.vue',
    '<script setup lang="ts">import X from "@/app/shared/components/atoms/X.vue";</script><template><X/></template>',
  );
  const resolver = createBoundaryResolver(sandbox);
  vite = await createServer(makeConfig(aliases(), 'vite'));
  vitest = await makeVitest(aliases(), 'vitest');
  assert.equal(vitest.projects.length, 1, 'expected single isolated test project');
  const project = vitest.projects[0];
  const viteEnvironment = vite.environments.client;
  const vitestEnvironment = project.vite.environments.ssr;
  console.log(
    'F04_CROSS_ENV ' +
      JSON.stringify({
        vite: Object.keys(vite.environments),
        vitest: Object.keys(project.vite.environments),
        vitestProject: project.name,
      }),
  );
  const compare = async (
    from,
    specifier,
    kind = 'runtime',
    v = viteEnvironment,
    t = vitestEnvironment,
  ) => {
    const r = await compareResolvers({
      root: sandbox,
      resolver,
      viteEnvironment: v,
      vitestEnvironment: t,
      from,
      specifier,
      kind,
    });
    console.log('F04_CROSS_RESOLUTION ' + JSON.stringify(r));
    return r;
  };
  for (const [id, from, specifier, kind, target, code] of [
    ['game-engine', G + 'index.ts', '@engine', 'runtime', E + 'index.ts', 'ALLOW'],
    ['game-engine-type', G + 'index.ts', '@engine', 'type', E + 'index.ts', 'ALLOW'],
    ['bootstrap-game', C + 'main.ts', '@game', 'runtime', G + 'index.ts', 'ALLOW'],
    ['local-relative', E + 'index.ts', './internal', 'runtime', E + 'internal.ts', 'ALLOW'],
    [
      'client-shared',
      C + 'app/features/a/x.ts',
      '@/app/shared/lib/x',
      'runtime',
      C + 'app/shared/lib/x.ts',
      'ALLOW',
    ],
    ['client-engine-forbidden', C + 'main.ts', '@engine', 'type', E + 'index.ts', 'OWNER_EDGE'],
    [
      'game-private-forbidden',
      G + 'index.ts',
      '../../engine/src/internal',
      'runtime',
      E + 'internal.ts',
      'PUBLIC_ENTRY',
    ],
    ['bootstrap-sfc', C + 'main.ts', './App.vue', 'runtime', C + 'App.vue', 'ALLOW'],
    [
      'sfc-alias',
      C + 'app/features/a/view.vue',
      '@/app/shared/components/atoms/X.vue',
      'runtime',
      C + 'app/shared/components/atoms/X.vue',
      'ALLOW',
    ],
  ]) {
    const r = await compare(from, specifier, kind);
    check(id, [r.baseline, r.vite, r.vitest, r.code], [target, target, target, code]);
  }
  const actual = await project.import('./apps/client/src/main.ts');
  check('vitest-module-runner-marker', actual.gameMark, 'GAME:ENGINE');
  const wrong = () =>
    aliases().map((a) =>
      a.find.source === '^@game$' ? { ...a, replacement: join(sandbox, G + 'alternate.ts') } : a,
    );
  wrongVite = await createServer(makeConfig(wrong(), 'wrong-vite'));
  wrongVitest = await makeVitest(wrong(), 'wrong-vitest');
  assert.equal(wrongVitest.projects.length, 1);
  const x = await compare(
    C + 'main.ts',
    '@game',
    'runtime',
    wrongVite.environments.client,
    vitestEnvironment,
  );
  check(
    'vite-mismatch',
    [x.code, x.baseline, x.vite, x.vitest],
    ['RESOLVER_MISMATCH', G + 'index.ts', G + 'alternate.ts', G + 'index.ts'],
  );
  const y = await compare(
    C + 'main.ts',
    '@game',
    'runtime',
    viteEnvironment,
    wrongVitest.projects[0].vite.environments.ssr,
  );
  check(
    'vitest-mismatch',
    [y.code, y.baseline, y.vite, y.vitest],
    ['RESOLVER_MISMATCH', G + 'index.ts', G + 'index.ts', G + 'alternate.ts'],
  );
  const wrongActual = await wrongVitest.projects[0].import('./apps/client/src/main.ts');
  check('vitest-mismatch-module-runner-marker', wrongActual.gameMark, 'WRONG');
  const recovered = await compare(C + 'main.ts', '@game');
  check('recovery', recovered.code, 'ALLOW');
  const missing = await compare(G + 'index.ts', '@engine/internal');
  check('unsupported-deep-alias', missing.code, 'BASELINE_UNRESOLVED_OR_EXTERNAL');
} finally {
  await Promise.allSettled([
    wrongVitest?.close(),
    vitest?.close(),
    wrongVite?.close(),
    vite?.close(),
  ]);
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F04_CROSS_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'ISOLATED_CANDIDATE_RESOLVERS_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'cross-resolver fixture failure',
);
