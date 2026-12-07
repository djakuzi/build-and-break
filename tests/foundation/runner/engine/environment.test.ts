import { describe, expect, it } from 'vitest';

describe('engine runner environment (synthetic)', () => {
  it('does not inject browser or implicit test globals', () => {
    for (const key of ['window', 'document', 'HTMLElement', 'describe', 'it', 'expect']) {
      expect(Object.hasOwn(globalThis, key), key).toBe(false);
    }
  });

  it('executes a pure bounded arithmetic fixture', () => {
    const values: readonly number[] = [2, 4, 8];
    expect(values.reduce((sum, value) => sum + value, 0)).toBe(14);
  });
});
