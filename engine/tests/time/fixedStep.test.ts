import { expect, it } from 'vitest';
import { createFixedStep, getNextTick } from '../../src/index';

it('F09 time derives fixed durations and rejects unsupported rates', () => {
  for (const rate of [30, 60, 120]) {
    expect(createFixedStep(rate)).toEqual({ tickRateHz: rate, dtSeconds: 1 / rate });
  }
  for (const invalid of [0, -1, 29, 59.5, Infinity, NaN, Number.MAX_SAFE_INTEGER]) {
    expect(createFixedStep(invalid)).toBeUndefined();
  }
});

it('F09 time rejects unsafe ticks before increment without wrapping', () => {
  expect(getNextTick(0)).toBe(1);
  expect(getNextTick(Number.MAX_SAFE_INTEGER - 1)).toBe(Number.MAX_SAFE_INTEGER);
  for (const invalid of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
    expect(getNextTick(invalid)).toBeUndefined();
  }
});
