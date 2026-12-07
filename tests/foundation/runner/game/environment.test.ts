import { expect, it } from 'vitest';

it('runs independently without DOM or implicit test globals (synthetic)', () => {
  expect('window' in globalThis).toBe(false);
  expect('document' in globalThis).toBe(false);
  expect('expect' in globalThis).toBe(false);
  const a = new Map<string, number>();
  const b = new Map<string, number>();
  a.set('fixture', 1);
  expect(b.size).toBe(0);
});
