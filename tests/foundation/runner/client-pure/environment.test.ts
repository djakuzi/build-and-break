import { expect, it } from 'vitest';

it('runs pure client fixtures in Node, not jsdom', () => {
  expect('document' in globalThis).toBe(false);
  expect('window' in globalThis).toBe(false);
  expect('expect' in globalThis).toBe(false);
  expect(new URL('/build-and-break/', 'http://localhost').pathname).toBe('/build-and-break/');
});
