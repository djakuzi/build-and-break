import fc from 'fast-check';
import { expect, it } from 'vitest';

// Tool qualification only: bounded synthetic integers, not Game state or RNG.
const seed = 20261207;
const numRuns = 100;
const values = fc.array(fc.integer({ min: -1000, max: 1000 }), { maxLength: 32 });

it('checks bounded arithmetic invariants with an explicit seed', () => {
  fc.assert(
    fc.property(values, (xs) => {
      const total = xs.reduce((sum, n) => sum + n, 0);
      return total === [...xs].reverse().reduce((sum, n) => sum + n, 0);
    }),
    { seed, numRuns },
  );
});

it('generates the same bounded input sequence from the same seed', () => {
  expect(fc.sample(values, { seed, numRuns })).toEqual(fc.sample(values, { seed, numRuns }));
});

it('reports a failing property, shrinks its counterexample and replays seed/path', () => {
  const impossible = fc.property(fc.integer({ min: 1, max: 1000 }), (n) => n === 0);
  const failure = fc.check(impossible, { seed, numRuns });
  expect(failure.failed).toBe(true);
  if (!failure.failed) throw new Error('Expected deliberate counterexample');
  expect(failure.counterexample).toEqual([1]);
  expect(failure.counterexamplePath).not.toBe('');
  const replay = fc.check(impossible, {
    seed: failure.seed,
    path: failure.counterexamplePath,
    numRuns,
    endOnFailure: true,
  });
  expect(replay.failed).toBe(true);
  expect(replay.counterexample).toEqual(failure.counterexample);
  console.log('F06_PROPERTY_EVIDENCE ' + JSON.stringify({
    seed: failure.seed,
    path: failure.counterexamplePath,
    counterexample: failure.counterexample,
    shrinks: failure.numShrinks,
    replayFailed: replay.failed,
  }));
});
