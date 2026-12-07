import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { extractTsEdges } from './boundary-ts-ast.mjs';
import { createBoundaryResolver } from './boundary-resolver.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const cases = [];
const check = (id, actual, expected) => {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F04_TS_CASE ' + JSON.stringify(cases.at(-1)));
};
for (const [id, source, expected] of [
  ['import', 'import {x} from "./x";', [['./x', 'runtime', 'import']]],
  ['type-import', 'import type {X} from "./x";', [['./x', 'type', 'import']]],
  ['inline-type-import', 'import {type X} from "./x";', [['./x', 'runtime', 'import']]],
  ['side-effect', 'import "./x";', [['./x', 'runtime', 'import']]],
  ['type-export', 'export type {X} from "./x";', [['./x', 'type', 'reexport']]],
  ['value-export', 'export {x} from "./x";', [['./x', 'runtime', 'reexport']]],
  [
    'type-expression',
    'export type X=import("./x").X;',
    [['./x', 'type', 'import-type-expression']],
  ],
  ['dynamic', 'export const x=import("./x");', [['./x', 'runtime', 'dynamic-import']]],
  ['comments', '// import "bad";\nconst x="import bad";', []],
])
  check(
    id,
    extractTsEdges('x.ts', source).edges.map((e) => [e.specifier, e.kind, e.syntax]),
    expected,
  );
for (const [id, source, code] of [
  ['nonliteral', 'const x=import(name);', 'NONLITERAL_SPECIFIER'],
  ['require', 'const x=require("vue");', 'UNSUPPORTED_LOADER'],
  ['import-equals', 'import x=require("vue");', 'IMPORT_EQUALS_UNSUPPORTED'],
  ['glob', 'const x=import.meta.glob("./*.ts");', 'GLOB_PENDING'],
  ['wildcard', 'export * from "./x";', 'WILDCARD_REEXPORT'],
  ['reference', '/// <reference types="node" />\nexport {};', 'REFERENCE_DIRECTIVE_PENDING'],
  ['parse-error', 'import { from ;', 'TS_PARSE_ERROR'],
])
  check(
    id,
    extractTsEdges('x.ts', source).issues.some((e) => e.code === code),
    true,
  );

const sandbox = mkdtempSync(join(tmpdir(), 'rivet-f04-ts-'));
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
  const E = 'engine/src/',
    G = 'game/src/',
    C = 'apps/client/src/';
  put(E + 'index.ts', 'export const x=1; export type X=number;');
  put(E + 'internal.ts', 'export const y=2;');
  put(G + 'index.ts', 'import {x} from "@engine"; export const y=x; export type Y=number;');
  put(
    C + 'main.ts',
    'import {y} from "@game"; import {createApp} from "vue"; export {y,createApp};',
  );
  put(C + 'app/features/a/x.ts', 'export type T=number;');
  put(C + 'app/shared/lib/x.ts', 'export const n=1;');
  put('engine/tests/helper.ts', 'export const h=1;');
  const resolver = createBoundaryResolver(sandbox);
  for (const [id, from, specifier, kind, expected] of [
    ['game-engine', G + 'index.ts', '@engine', 'runtime', 'ALLOW'],
    ['client-game', C + 'main.ts', '@game', 'runtime', 'ALLOW'],
    ['client-engine', C + 'main.ts', '@engine', 'runtime', 'OWNER_EDGE'],
    ['game-private-engine', G + 'index.ts', '../../engine/src/internal', 'runtime', 'PUBLIC_ENTRY'],
    ['game-relative-public', G + 'index.ts', '../../engine/src/index', 'type', 'PUBLIC_SPECIFIER'],
    ['engine-relative-game', E + 'index.ts', '../../game/src/index', 'type', 'OWNER_EDGE'],
    ['engine-local', E + 'index.ts', './internal', 'runtime', 'ALLOW'],
    ['client-alias-shared', C + 'app/features/a/x.ts', '@/app/shared/lib/x', 'runtime', 'ALLOW'],
    ['vue-client', C + 'main.ts', 'vue', 'runtime', 'ALLOW'],
    ['vue-engine', E + 'index.ts', 'vue', 'type', 'EXTERNAL_OWNER'],
    ['test-helper', E + 'index.ts', '../tests/helper', 'runtime', 'NONPRODUCTION_TARGET'],
    ['node', E + 'index.ts', 'node:fs', 'type', 'NODE_BUILTIN'],
    ['missing', G + 'index.ts', './missing', 'runtime', 'UNRESOLVED_MODULE'],
    ['deep-alias', G + 'index.ts', '@engine/internal', 'runtime', 'UNRESOLVED_MODULE'],
    ['wrong-case', E + 'index.ts', './Internal', 'runtime', 'UNRESOLVED_MODULE'],
    ['query', E + 'index.ts', './internal?raw', 'runtime', 'UNSUPPORTED_SPECIFIER'],
  ]) {
    const r = resolver.resolveEdge(from, {
      specifier,
      kind,
      syntax: 'fixture',
      line: 1,
      column: 1,
    });
    check(id, r.code, expected);
  }
  const positive = resolver.scan();
  check('positive-scan-status', positive.status, 'SOURCE_EDGE_SCAN_ONLY');
  check('positive-scan-edge-count', positive.edges.length, 3);
  put(E + 'unused.ts', 'import type {Y} from "../../game/src/index"; export type X=Y;');
  check(
    'unused-file-rejected',
    resolver.scan().issues.some((x) => x.from === E + 'unused.ts' && x.code === 'OWNER_EDGE'),
    true,
  );
  rmSync(join(sandbox, E + 'unused.ts'));
  put(E + 'debug/unused.ts', 'import type {Y} from "../../../game/src/index"; export type X=Y;');
  check(
    'debug-source-not-excluded',
    resolver.scan().issues.some((x) => x.from === E + 'debug/unused.ts' && x.code === 'OWNER_EDGE'),
    true,
  );
  rmSync(join(sandbox, E + 'debug'), { recursive: true });
  put(E + 'back.ts', 'import {x} from "./index"; export const b=x;');
  check(
    'own-public-barrel-rejected',
    resolver.scan().issues.some((x) => x.from === E + 'back.ts' && x.code === 'OWN_PUBLIC_BARREL'),
    true,
  );
  rmSync(join(sandbox, E + 'back.ts'));
  put(C + 'app/shared/unused.css', '@import "./unknown.css";');
  check(
    'standalone-style-fails-closed',
    resolver
      .scan()
      .issues.some(
        (x) => x.code === 'SOURCE_FORMAT_PENDING' && x.from === C + 'app/shared/unused.css',
      ),
    true,
  );
  rmSync(join(sandbox, C + 'app/shared/unused.css'));
  put(C + 'app/features/a/illegal.ts', 'export type {X} from "@engine";');
  check(
    'type-reexport-rejected',
    resolver.scan().issues.some((x) => x.code === 'OWNER_EDGE' && x.syntax === 'reexport'),
    true,
  );
  rmSync(join(sandbox, C + 'app/features/a/illegal.ts'));
  put(E + 'dynamic.ts', 'export const x=import("../../game/src/index");');
  check(
    'literal-dynamic-rejected',
    resolver.scan().issues.some((x) => x.code === 'OWNER_EDGE' && x.syntax === 'dynamic-import'),
    true,
  );
  rmSync(join(sandbox, E + 'dynamic.ts'));
  symlinkSync(join(sandbox, E + 'internal.ts'), join(sandbox, E + 'linked.ts'));
  check(
    'symlink-rejected',
    resolver.scan().issues.some((x) => x.code === 'SYMLINK_SOURCE'),
    true,
  );
  rmSync(join(sandbox, E + 'linked.ts'));
  put(C + 'App.vue', '<template><p>not yet supported</p></template>');
  check('sfc-template-supported', resolver.scan().issues.length, 0);
  rmSync(join(sandbox, C + 'App.vue'));
  for (const p of ['engine/src', 'game/src', 'apps/client/src'])
    rmSync(join(sandbox, p), { recursive: true, force: true });
  check('empty-not-green', resolver.scan().status, 'NOT_RUN');
  put('outside/client/src/main.ts', 'export {};');
  rmSync(join(sandbox, 'apps/client'), { recursive: true, force: true });
  symlinkSync(join(sandbox, 'outside/client'), join(sandbox, 'apps/client'), 'dir');
  check(
    'ancestor-root-symlink-rejected',
    resolver
      .scan()
      .issues.some((x) => x.code === 'NONCANONICAL_SOURCE_ROOT' && x.from === 'apps/client/src'),
    true,
  );
  rmSync(join(sandbox, 'apps/client'));
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F04_TS_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'TS_AST_AND_RESOLUTION_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'one or more TypeScript edge fixtures failed',
);
