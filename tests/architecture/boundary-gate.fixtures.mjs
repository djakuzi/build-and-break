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
import { candidateAliases } from './boundary-cross-resolver.mjs';
import { inspectArchitecture } from './boundary-gate.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)),
  sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f04-gate-')));
const cases = [],
  put = (p, s) => {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    writeFileSync(join(sandbox, p), s);
  };
const remove = (p) => rmSync(join(sandbox, p), { force: true });
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F04_GATE_CASE ' + JSON.stringify(cases.at(-1)));
}
const config = (alias, tag) => ({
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
let vite, vitest, wrong;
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
  check('empty-not-green', (await inspectArchitecture({ root: sandbox })).status, 'NOT_RUN');
  put(E + 'index.ts', 'export {a} from "./a"; export type {A} from "./a";');
  put(E + 'a.ts', 'export const a=Math.abs(-1); export type A=number;');
  put(G + 'index.ts', 'import {a} from "@engine"; export const b=a;');
  put(G + 'alternate.ts', 'export const b=2;');
  put(
    C + 'main.ts',
    'import App from "./App.vue"; import {b} from "@game"; import {createApp} from "vue"; export {App,b,createApp};',
  );
  put(C + 'App.vue', '<template><p>ok</p></template>');
  check(
    'missing-resolver-blocked',
    (await inspectArchitecture({ root: sandbox })).status,
    'BLOCKED',
  );
  vite = await createServer(config(candidateAliases(sandbox), 'vite'));
  vitest = await createVitest(
    'test',
    { root: sandbox, watch: false, config: false, environment: 'node' },
    config(candidateAliases(sandbox), 'vitest'),
  );
  assert.equal(vitest.projects.length, 1);
  const v = vite.environments.client,
    t = vitest.projects[0].vite.environments.ssr;
  const run = (env = v) =>
    inspectArchitecture({ root: sandbox, viteEnvironment: env, vitestEnvironment: t });
  const clean = await run();
  console.log('F04_GATE_BASELINE ' + JSON.stringify(clean));
  check('clean-integrated-status', clean.status, 'FOUNDATION_FIXTURE_SCOPE_PASS');
  check('clean-issues', clean.issues.length, 0);
  check('clean-blockers', clean.blockers.length, 0);
  check('every-project-edge-compared', clean.comparisons.length, 5);
  check('external-edges-visible', clean.externalEdges.length, 2);
  const negative = async (id, path, source, code) => {
    put(path, source);
    try {
      const r = await run();
      check(id + '-status', r.status, 'FAIL');
      check(
        id + '-code',
        r.issues.some((e) => e.code === code),
        true,
      );
      if (!r.issues.some((e) => e.code === code))
        console.log('F04_GATE_UNEXPECTED ' + JSON.stringify({ id, issues: r.issues }));
    } finally {
      remove(path);
    }
  };
  await negative(
    'unused-forbidden',
    E + 'unused.ts',
    'import type {X} from "../../game/src/index"; export type Y=X;',
    'OWNER_EDGE',
  );
  await negative(
    'direct-client-engine',
    C + 'app/features/a/bad.ts',
    'import {a} from "@engine"; export {a};',
    'OWNER_EDGE',
  );
  await negative(
    'nonliteral',
    G + 'dynamic.ts',
    'const name="./alternate"; export const x=import(name);',
    'NONLITERAL_SPECIFIER',
  );
  await negative(
    'dom-reference',
    E + 'ambient.d.ts',
    '/// <reference lib="dom" />\nexport {};',
    'HEADLESS_BROWSER_LIB',
  );
  await negative(
    'date-now',
    G + 'clock.ts',
    'export const x=Date.now();',
    'HEADLESS_NONDETERMINISTIC_GLOBAL',
  );
  await negative(
    'random',
    E + 'random.ts',
    'export const x=Math.random();',
    'HEADLESS_NONDETERMINISTIC_GLOBAL',
  );
  await negative(
    'math-computed',
    E + 'random.ts',
    'export const x=Math["random"]();',
    'HEADLESS_NONDETERMINISTIC_GLOBAL',
  );
  await negative(
    'math-alias',
    E + 'random.ts',
    'const m=Math; export const x=m.random();',
    'HEADLESS_NONDETERMINISTIC_GLOBAL',
  );
  await negative(
    'global-this',
    G + 'clock.ts',
    'export const x=globalThis.Date.now();',
    'HEADLESS_NONDETERMINISTIC_GLOBAL',
  );
  await negative(
    'type-cycle',
    E + 'cycle.ts',
    'import type {A} from "./cycle"; export type A=number;',
    'FILE_CYCLE',
  );
  await negative(
    'unsupported-style',
    C + 'app/features/a/Bad.vue',
    '<template><p/></template><style>p{color:red}</style>',
    'SFC_STYLE_PENDING',
  );
  put(E + 'local.ts', 'const Date={now:()=>1}; export const n=Date.now()+Math["abs"](-1);');
  check('local-symbol-and-pure-math', (await run()).status, 'FOUNDATION_FIXTURE_SCOPE_PASS');
  remove(E + 'local.ts');
  put(G + 'index.ts', 'export {a} from "@engine";');
  check(
    'foreign-barrel-integrated',
    (await run()).issues.some((e) => e.code === 'PUBLIC_FOREIGN_SYMBOL'),
    true,
  );
  put(G + 'index.ts', 'import {a} from "@engine"; export const b=a;');
  put('engine/tests/helper.ts', 'export const h=1;');
  await negative(
    'test-helper',
    E + 'helper-probe.ts',
    'import {h} from "../tests/helper"; export {h};',
    'NONPRODUCTION_TARGET',
  );
  wrong = await createServer(
    config(
      candidateAliases(sandbox).map((a) =>
        a.find.source === '^@game$' ? { ...a, replacement: join(sandbox, G + 'alternate.ts') } : a,
      ),
      'wrong',
    ),
  );
  const mismatch = await run(wrong.environments.client);
  check(
    'resolver-mismatch-integrated',
    mismatch.issues.some((e) => e.code === 'RESOLVER_MISMATCH'),
    true,
  );
  check('resolver-mismatch-status', mismatch.status, 'FAIL');
  check('recovery', (await run()).status, 'FOUNDATION_FIXTURE_SCOPE_PASS');
} finally {
  await Promise.allSettled([wrong?.close(), vitest?.close(), vite?.close()]);
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F04_GATE_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'INTEGRATED_FOUNDATION_FIXTURE_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'integrated gate fixture failure',
);
