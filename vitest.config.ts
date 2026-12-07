import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig, defineProject } from 'vitest/config';

const root = dirname(fileURLToPath(import.meta.url));
const engineAlias = { find: /^@engine$/, replacement: join(root, 'engine/src/index.ts') };
const gameAlias = { find: /^@game$/, replacement: join(root, 'game/src/index.ts') };
const clientAlias = { find: /^@\//, replacement: join(root, 'apps/client/src') + '/' };

function testOptions(name: string, environment: 'node' | 'jsdom', include: string[]) {
  return {
    name,
    environment,
    include,
    globals: false,
    isolate: true,
    passWithNoTests: false,
    retry: 0,
    testTimeout: 10000,
  };
}

export default defineConfig({
  root,
  test: {
    globals: false,
    passWithNoTests: false,
    watch: false,
    projects: [
      defineProject({
        root,
        test: testOptions('engine', 'node', [
          'tests/foundation/runner/engine/**/*.test.ts',
          'engine/tests/**/*.test.ts',
        ]),
      }),
      defineProject({
        root,
        resolve: { alias: [engineAlias] },
        test: testOptions('game', 'node', [
          'tests/foundation/runner/game/**/*.test.ts',
          'game/tests/**/*.test.ts',
        ]),
      }),
      defineProject({
        root,
        resolve: { alias: [engineAlias, gameAlias, clientAlias] },
        test: testOptions('client-pure', 'node', [
          'tests/foundation/runner/client-pure/**/*.test.ts',
          'apps/client/tests/unit/**/*.test.ts',
        ]),
      }),
      defineProject({
        root,
        plugins: [vue()],
        resolve: { alias: [engineAlias, gameAlias, clientAlias] },
        test: testOptions('client-ui', 'jsdom', [
          'tests/foundation/runner/client-ui/**/*.test.ts',
          'apps/client/tests/component/**/*.test.ts',
        ]),
      }),
      defineProject({
        root,
        test: testOptions('architecture', 'node', [
          'tests/foundation/runner/architecture/**/*.test.mjs',
        ]),
      }),
    ],
  },
});
