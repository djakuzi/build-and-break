import assert from 'node:assert/strict';
import { classify, checkProjectEdge, checkExternalEdge } from './boundary-policy.mjs';

const C = 'apps/client/src/';
const E = 'engine/src/',
  G = 'game/src/';
const cases = [];
const project = (id, from, to, specifier, kind, code) =>
  cases.push({ id, expected: code, run: () => checkProjectEdge({ from, to, specifier, kind }) });
const external = (id, from, specifier, code, admitted = ['vue']) =>
  cases.push({
    id,
    expected: code,
    run: () => checkExternalEdge({ from, specifier, kind: 'runtime', admitted: new Set(admitted) }),
  });
project('game-engine-public', G + 'index.ts', E + 'index.ts', '@engine', 'runtime', 'ALLOW');
project('game-engine-type', G + 'index.ts', E + 'index.ts', '@engine', 'type', 'ALLOW');
project(
  'game-engine-relative',
  G + 'index.ts',
  E + 'index.ts',
  '../../engine/src/index',
  'type',
  'PUBLIC_SPECIFIER',
);
project(
  'game-engine-private',
  G + 'index.ts',
  E + 'math/x.ts',
  '@engine/internal',
  'type',
  'PUBLIC_ENTRY',
);
project('engine-game', E + 'index.ts', G + 'index.ts', '@game', 'type', 'OWNER_EDGE');
project(
  'game-client',
  G + 'index.ts',
  C + 'app/features/build/x.ts',
  '../../apps/client/src/app/features/build/x',
  'type',
  'OWNER_EDGE',
);
project('bootstrap-game', C + 'main.ts', G + 'index.ts', '@game', 'runtime', 'ALLOW');
project('bootstrap-engine', C + 'main.ts', E + 'index.ts', '@engine', 'runtime', 'OWNER_EDGE');
project('match-game', C + 'match/x.ts', G + 'index.ts', '@game', 'runtime', 'ALLOW');
project(
  'presentation-game-type',
  C + 'presentation/x.ts',
  G + 'index.ts',
  '@game',
  'type',
  'ALLOW',
);
project(
  'presentation-game-runtime',
  C + 'presentation/x.ts',
  G + 'index.ts',
  '@game',
  'runtime',
  'GAME_TYPE_ONLY',
);
project(
  'app-feature-game-type',
  C + 'app/features/build/x.ts',
  G + 'index.ts',
  '@game',
  'type',
  'ALLOW',
);
project(
  'app-feature-game-runtime',
  C + 'app/features/build/x.ts',
  G + 'index.ts',
  '@game',
  'runtime',
  'GAME_TYPE_ONLY',
);
project('app-root-game', C + 'App.vue', G + 'index.ts', '@game', 'type', 'APP_CAPABILITY');
project(
  'app-shared-game',
  C + 'app/shared/x.ts',
  G + 'index.ts',
  '@game',
  'type',
  'APP_CAPABILITY',
);
project(
  'app-match-public',
  C + 'app/features/build/x.ts',
  C + 'match/index.ts',
  '@/match',
  'runtime',
  'ALLOW',
);
project(
  'app-match-private',
  C + 'app/features/build/x.ts',
  C + 'match/private.ts',
  '@/match/private',
  'runtime',
  'PUBLIC_ENTRY',
);
project(
  'app-presentation',
  C + 'app/features/build/x.ts',
  C + 'presentation/index.ts',
  '@/presentation',
  'type',
  'OWNER_EDGE',
);
project('core-app', C + 'core/x.ts', C + 'app/setup/index.ts', '@/app/setup', 'type', 'OWNER_EDGE');
project('core-config', C + 'core/x.ts', C + 'config/index.ts', '@/config', 'type', 'OWNER_EDGE');
project('match-assets', C + 'match/x.ts', C + 'assets/index.ts', '@/assets', 'type', 'OWNER_EDGE');
project(
  'feature-peer',
  C + 'app/features/a/x.ts',
  C + 'app/features/b/y.ts',
  '../b/y',
  'type',
  'FEATURE_PEER',
);
project(
  'feature-local',
  C + 'app/features/a/x.ts',
  C + 'app/features/a/y.ts',
  './y',
  'runtime',
  'ALLOW',
);
project(
  'feature-overlay',
  C + 'app/features/a/x.ts',
  C + 'app/overlay/x.ts',
  '../../overlay/x',
  'runtime',
  'APP_LAYER_EDGE',
);
project(
  'shared-feature',
  C + 'app/shared/x.ts',
  C + 'app/features/a/y.ts',
  '../features/a/y',
  'type',
  'APP_LAYER_EDGE',
);
project(
  'store-ui',
  C + 'app/stores/x.ts',
  C + 'app/shared/components/ui/X.vue',
  '../shared/components/ui/X.vue',
  'runtime',
  'STORE_SHARED_UI',
);
project(
  'store-pure-shared',
  C + 'app/stores/x.ts',
  C + 'app/shared/lib/x.ts',
  '../shared/lib/x',
  'runtime',
  'ALLOW',
);
project(
  'shared-atoms-peer',
  C + 'app/shared/components/atoms/A/x.ts',
  C + 'app/shared/components/atoms/B/y.ts',
  '../B/y',
  'runtime',
  'SHARED_COMPONENT_PEER',
);
project(
  'shared-widget-atom',
  C + 'app/shared/components/widgets/A/x.ts',
  C + 'app/shared/components/atoms/B/y.ts',
  '../../atoms/B/y',
  'runtime',
  'ALLOW',
);
project(
  'shared-atom-widget',
  C + 'app/shared/components/atoms/A/x.ts',
  C + 'app/shared/components/widgets/B/y.ts',
  '../../widgets/B/y',
  'type',
  'SHARED_LAYER_EDGE',
);
project(
  'runtime-tool',
  C + 'core/platform/runtime/x.ts',
  C + 'core/platform/tool/storage/x.ts',
  '../tool/storage/x',
  'runtime',
  'CORE_RUNTIME_TOOL',
);
project(
  'tool-runtime',
  C + 'core/platform/tool/storage/x.ts',
  C + 'core/platform/runtime/x.ts',
  '../../runtime/x',
  'runtime',
  'ALLOW',
);
project(
  'tool-peer',
  C + 'core/platform/tool/storage/x.ts',
  C + 'core/platform/tool/transport/x.ts',
  '../transport/x',
  'type',
  'CORE_TOOL_PEER',
);
project(
  'production-test',
  E + 'index.ts',
  'engine/tests/helper.ts',
  '../tests/helper',
  'type',
  'NONPRODUCTION_TARGET',
);
project(
  'production-fixture-in-src',
  E + 'index.ts',
  E + 'fixtures/helper.ts',
  './fixtures/helper',
  'runtime',
  'NONPRODUCTION_TARGET',
);
project(
  'unknown-owner',
  C + 'misc/x.ts',
  E + 'index.ts',
  '@engine',
  'type',
  'UNKNOWN_SOURCE_OWNER',
);
project('self-edge', E + 'index.ts', E + 'index.ts', './index', 'type', 'SELF_EDGE');
project(
  'traversal-canonical-required',
  E + 'index.ts',
  'engine/src/../src/x.ts',
  './x',
  'type',
  'UNKNOWN_TARGET_OWNER',
);
project('unknown-kind', E + 'index.ts', E + 'x.ts', './x', 'unknown', 'UNKNOWN_EDGE_KIND');
external('vue-app', C + 'app/features/a/x.ts', 'vue', 'ALLOW');
external('vue-engine', E + 'index.ts', 'vue', 'EXTERNAL_OWNER');
external('vue-match', C + 'match/x.ts', 'vue', 'EXTERNAL_OWNER');
external('node-builtin', G + 'index.ts', 'node:fs', 'NODE_BUILTIN');
external('bare-builtin', G + 'index.ts', 'fs/promises', 'NODE_BUILTIN');
external('unadmitted-package', E + 'math/x.ts', 'gl-matrix', 'PACKAGE_NOT_ADMITTED');
external('math-candidate', E + 'math/x.ts', 'gl-matrix', 'ALLOW', ['gl-matrix']);
external('game-math-direct', G + 'index.ts', 'gl-matrix', 'EXTERNAL_OWNER', ['gl-matrix']);
external(
  'trystero-adapter',
  C + 'core/platform/tool/transport/adapters/web.adapter.ts',
  'trystero',
  'ALLOW',
  ['trystero'],
);
external(
  'trystero-local',
  C + 'core/platform/tool/transport/local/x.ts',
  'trystero',
  'EXTERNAL_OWNER',
  ['trystero'],
);
external(
  'trystero-deep',
  C + 'core/platform/tool/transport/adapters/web.adapter.ts',
  'trystero/private',
  'EXTERNAL_OWNER',
  ['trystero'],
);
external('test-library', E + 'index.ts', 'vitest', 'EXTERNAL_OWNER', ['vitest']);
external('unknown-external', E + 'index.ts', 'https://example.invalid/x', 'UNKNOWN_EXTERNAL');
for (const [path, owner] of [
  [C + 'main.ts', 'bootstrap'],
  [C + 'App.vue', 'app'],
  [E + 'index.ts', 'engine'],
  [G + 'index.ts', 'game'],
  [C + 'assets/x.png', 'assets'],
  [C + 'unexpected/x.ts', 'unknown'],
  ['engine/src/x.test.ts', 'nonproduction'],
  ['../engine/src/index.ts', 'unknown'],
]) {
  cases.push({
    id: 'classify:' + path,
    expected: owner,
    run: () => ({ code: classify(path).owner }),
  });
}
let passed = 0;
for (const c of cases) {
  const actual = c.run().code;
  const pass = actual === c.expected;
  console.log(
    'F04_POLICY_CASE ' + JSON.stringify({ id: c.id, expected: c.expected, actual, pass }),
  );
  if (pass) passed++;
}
console.log(
  'F04_POLICY_SUMMARY ' +
    JSON.stringify({ cases: cases.length, passed, scope: 'CANONICAL_OWNER_POLICY_ONLY' }),
);
assert.equal(passed, cases.length);
