import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createBoundaryResolver } from './boundary-resolver.mjs';
import { analyzeDependencyGraph, stronglyConnected } from './boundary-graph.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)),
  cases = [];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F04_GRAPH_CASE ' + JSON.stringify(cases.at(-1)));
}
const edge = (from, to, kind = 'runtime') => ({
  from,
  to,
  kind,
  allowed: true,
  external: false,
  line: 1,
  column: 1,
  specifier: to,
});
const E = 'engine/src/',
  G = 'game/src/',
  C = 'apps/client/src/';
const a = E + 'a.ts',
  b = E + 'b.ts',
  c = E + 'c.ts';
const model = (files, edges, issues = []) => analyzeDependencyGraph({ files, edges, issues });
const has = (r, code, graph) =>
  r.issues.some((e) => e.code === code && (!graph || e.graph === graph));
check('empty-not-green', model([], []).status, 'NOT_RUN');
check('isolated-vertex', model([a], []).status, 'PROJECT_GRAPH_ONLY');
check('dag', model([a, b, c], [edge(a, b), edge(b, c)]).issues.length, 0);
const rt = model([a, b, c], [edge(a, b), edge(b, c), edge(c, a)]);
check('runtime-scc', rt.metrics.runtime.fileCycles, 1);
check('inclusive-scc', rt.metrics['type-inclusive'].fileCycles, 1);
const witness = rt.issues.find((e) => e.code === 'FILE_CYCLE').chain;
check(
  'witness-closed',
  witness[0].from === witness.at(-1).to &&
    witness.every((e, i) => i === 0 || witness[i - 1].to === e.from),
  true,
);
const types = model([a, b], [edge(a, b, 'type'), edge(b, a, 'type')]);
check('type-cycle-not-runtime', types.metrics.runtime.fileCycles, 0);
check('type-cycle-inclusive', types.metrics['type-inclusive'].fileCycles, 1);
check(
  'mixed-cycle',
  model([a, b], [edge(a, b), edge(b, a, 'type')]).metrics['type-inclusive'].fileCycles,
  1,
);
check('self-loop', model([a], [edge(a, a)]).metrics.runtime.fileCycles, 1);
check('unscanned-target', has(model([a], [edge(a, b)]), 'GRAPH_TARGET_UNSCANNED'), true);
const owner = model(
  [a, b, G + 'a.ts', G + 'b.ts'],
  [edge(a, G + 'a.ts', 'type'), edge(G + 'b.ts', b, 'type')],
);
check('owner-cycle-without-file-cycle', owner.metrics['type-inclusive'].ownerCycles, 1);
check('no-file-cycle', owner.metrics['type-inclusive'].fileCycles, 0);
const core = C + 'core/x.ts',
  app = C + 'app/features/a/x.ts';
const hidden = model([a, b, core], [edge(a, b), edge(b, core, 'type')]);
check(
  'headless-hidden-type',
  hidden.issues.some((e) => e.code === 'FORBIDDEN_CLOSURE' && e.from === a && e.chain.length === 2),
  true,
);
check('headless-hidden-not-runtime', hidden.metrics.runtime.closureViolations, 0);
check(
  'core-closure',
  has(model([core, app], [edge(core, app)]), 'FORBIDDEN_CLOSURE', 'runtime'),
  true,
);
check(
  'shared-closure',
  has(
    model([C + 'app/shared/x.ts', app], [edge(C + 'app/shared/x.ts', app)]),
    'FORBIDDEN_CLOSURE',
    'runtime',
  ),
  true,
);
const long = Array.from({ length: 5000 }, (_, i) => 'n' + i);
check(
  'iterative-long-chain',
  stronglyConnected(
    long,
    long.slice(1).map((v, i) => edge(long[i], v)),
  ).length,
  5000,
);
const sandbox = mkdtempSync(join(tmpdir(), 'rivet-f04-graph-'));
const put = (p, s) => {
  mkdirSync(dirname(join(sandbox, p)), { recursive: true });
  writeFileSync(join(sandbox, p), s);
};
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
  put(E + 'index.ts', 'export {a} from "./a";');
  put(a, 'export const a=1;');
  put(G + 'index.ts', 'import {a} from "@engine"; export const b=a;');
  put(C + 'main.ts', 'import {b} from "@game"; export {b};');
  const resolver = createBoundaryResolver(sandbox),
    run = () => analyzeDependencyGraph(resolver.scan());
  check('actual-dag', run().issues.length, 0);
  put(a, 'import {b} from "./b"; export const a=b;');
  put(b, 'import {a} from "./a"; export const b=a;');
  check('actual-runtime-cycle', has(run(), 'FILE_CYCLE', 'runtime'), true);
  put(a, 'import type {B} from "./b"; export type A={b:B}; export const a=1;');
  put(b, 'import type {A} from "./a"; export type B={a:A};');
  check('actual-type-cycle', has(run(), 'FILE_CYCLE', 'type-inclusive'), true);
  check('actual-type-runtime-separate', run().metrics.runtime.fileCycles, 0);
  put(a, 'import {a as x} from "./index"; export const a=x;');
  rmSync(join(sandbox, b));
  check('actual-barrel-cycle', has(run(), 'FILE_CYCLE', 'runtime'), true);
  put(a, 'export const a=1;');
  put(E + 'unused.ts', 'export type {B} from "../../game/src/index";');
  check('actual-unused-owner-closure', has(run(), 'FORBIDDEN_CLOSURE', 'type-inclusive'), true);
  rmSync(join(sandbox, E + 'unused.ts'));
  check('actual-recovery', run().issues.length, 0);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F04_GRAPH_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'PROJECT_GRAPH_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'graph fixture failure',
);
