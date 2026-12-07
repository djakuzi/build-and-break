import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { createBoundaryResolver } from '../../../architecture/boundary-resolver.mjs';

it('checks actual production sources without injecting DOM', () => {
  expect('document' in globalThis).toBe(false);
  const root = fileURLToPath(new URL('../../../../', import.meta.url));
  const result = createBoundaryResolver(root).scan();
  expect(result.files).toContain('apps/client/src/main.ts');
  expect(result.files).toContain('apps/client/src/App.vue');
  expect(result.issues).toEqual([]);
});
