import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { extractSfcEdges } from './boundary-sfc.mjs';
import { extractTsEdges } from './boundary-ts-ast.mjs';
import { createBoundaryResolver } from './boundary-resolver.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)),
  cases = [];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F04_SFC_CASE ' + JSON.stringify(cases.at(-1)));
}
const sfc = (s) => extractSfcEdges('Fixture.vue', s);
for (const [id, source, expected] of [
  [
    'script',
    '<script lang="ts">import {x} from "./x"; export default {}</script>',
    [['./x', 'runtime', 'script']],
  ],
  [
    'setup',
    '<script setup lang="ts">import type {X} from "./x"; const n:X=1;</script>',
    [['./x', 'type', 'script-setup']],
  ],
  [
    'both',
    '<script lang="ts">import "./a"; export default {}</script><script setup lang="ts">import "./b";</script>',
    [
      ['./a', 'runtime', 'script'],
      ['./b', 'runtime', 'script-setup'],
    ],
  ],
  [
    'external-script',
    '<script lang="ts" src="./x.ts"></script>',
    [['./x.ts', 'runtime', 'script']],
  ],
]) {
  const r = sfc(source);
  check(
    id,
    r.edges.map((e) => [e.specifier, e.kind, e.block]),
    expected,
  );
  check(id + '-issues', r.issues.length, 0);
}
for (const [id, source, code] of [
  ['invalid-sfc', '<script setup lang="ts">const x = </script>', 'TS_PARSE_ERROR'],
  ['js-script', '<script>export default {}</script>', 'SFC_SCRIPT_LANG'],
  ['setup-src', '<script setup lang="ts" src="./x.ts"></script>', 'SFC_PARSE_ERROR'],
  ['template-src', '<template src="./x.html"></template>', 'SFC_TEMPLATE_SRC_PENDING'],
  ['style-src', '<style src="./x.css"></style>', 'SFC_STYLE_PENDING'],
  ['style-inline', '<style>.a {color:red}</style><template><p/></template>', 'SFC_STYLE_PENDING'],
  ['custom', '<template><p/></template><i18n>{}</i18n>', 'SFC_CUSTOM_BLOCK'],
  ['nonliteral', '<script setup lang="ts">const x=import(name)</script>', 'NONLITERAL_SPECIFIER'],
  ['glob', '<script setup lang="ts">const x=import.meta.glob("./*.ts")</script>', 'GLOB_PENDING'],
])
  check(
    id,
    sfc(source).issues.some((e) => e.code === code),
    true,
  );
check(
  'template-generated-vue',
  sfc('<template><p>{{ 1 }}</p></template>').edges.some(
    (e) => e.specifier === 'vue' && e.block === 'template-generated',
  ),
  true,
);
check(
  'template-dynamic',
  sfc('<template><button @click="import(\'./x\')">go</button></template>').edges.some(
    (e) => e.specifier === './x' && e.syntax === 'dynamic-import',
  ),
  true,
);
for (const [id, code] of [
  ['computed', 'import.meta["glob"]("./*.ts")'],
  ['destructured', 'const {glob}=import.meta;'],
  ['alias', 'const load=import.meta;'],
])
  check(
    id,
    extractTsEdges('x.ts', code).issues.some((e) => e.code === 'IMPORT_META_PENDING'),
    true,
  );
check(
  'glob-property-alias',
  extractTsEdges('x.ts', 'const load=import.meta.glob;').issues.some(
    (e) => e.code === 'GLOB_PENDING',
  ),
  true,
);
check('env-allowed', extractTsEdges('x.ts', 'const x=import.meta.env.MODE;').issues.length, 0);
const sandbox = mkdtempSync(join(tmpdir(), 'rivet-f04-sfc-'));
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
  const C = 'apps/client/src/',
    E = 'engine/src/',
    G = 'game/src/';
  put(E + 'index.ts', 'export const x=1;');
  put(G + 'index.ts', 'import {x} from "@engine"; export const y=x;');
  put(C + 'main.ts', 'import App from "./App.vue"; export {App};');
  put(
    C + 'App.vue',
    '<script setup lang="ts">import X from "@/app/shared/components/atoms/X.vue";</script><template><X/></template>',
  );
  put(C + 'app/shared/components/atoms/X.vue', '<template><p>ok</p></template>');
  put(C + 'app/shared/components/atoms/External/helper.ts', 'export default {};');
  put(
    C + 'app/shared/components/atoms/External/External.vue',
    '<script lang="ts" src="./helper.ts"></script>',
  );
  const resolver = createBoundaryResolver(sandbox);
  const pos = resolver.scan();
  check(
    'positive-project',
    pos.issues.map((e) => e.code),
    [],
  );
  check(
    'root-sfc',
    pos.edges.some((e) => e.from === C + 'main.ts' && e.to === C + 'App.vue' && e.allowed),
    true,
  );
  check(
    'aliased-sfc',
    pos.edges.some((e) => e.to === C + 'app/shared/components/atoms/X.vue' && e.allowed),
    true,
  );
  check(
    'external-script-edge',
    pos.edges.some((e) => e.syntax === 'sfc-script-src' && e.allowed),
    true,
  );
  const p = C + 'app/shared/components/atoms/Bad.vue';
  for (const [id, source, code] of [
    ['setup-engine', '<script setup lang="ts">import {x} from "@engine";</script>', 'OWNER_EDGE'],
    [
      'script-engine',
      '<script lang="ts">import {x} from "@engine"; export default {}</script>',
      'OWNER_EDGE',
    ],
    ['literal-engine', '<script setup lang="ts">const x=import("@engine")</script>', 'OWNER_EDGE'],
    [
      'glob-denied',
      '<script setup lang="ts">const x=import.meta.glob("../../**/*.ts")</script>',
      'GLOB_PENDING',
    ],
    [
      'missing-sfc',
      '<script setup lang="ts">import X from "./Missing.vue";</script>',
      'UNRESOLVED_MODULE',
    ],
    [
      'external-private',
      '<script lang="ts" src="../../../../../../../engine/src/index.ts"></script>',
      'OWNER_EDGE',
    ],
  ]) {
    put(p, source);
    const r = resolver.scan();
    check(
      id,
      r.issues.some((e) => e.from === p && e.code === code),
      true,
    );
    rmSync(join(sandbox, p));
  }
  check('recovery', resolver.scan().issues.length, 0);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F04_SFC_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'SFC_AND_DYNAMIC_EDGES_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'SFC fixture failure',
);
