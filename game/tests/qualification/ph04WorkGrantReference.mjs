// Conditional reference only. No native solver, live grant authority or production effect.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Exact integer fixture units: millijoules, millinewton-metres, milliradians.
// A work observation is a list of signed increments, never just endpoint displacement.
// Reserve a conservative whole-substep budget before the hypothetical effect.
// No refund to a different grant, no negative-work credit, no retry after overrun.
function referenceGrant({ tick, incarnation, device, grant, budget, auxiliary, n }) {
  for (const id of [tick, incarnation, device, grant])
    assert.ok(Number.isSafeInteger(id) && id > 0);
  assert.ok([1, 2, 4].includes(n));
  assert.ok(Number.isSafeInteger(budget) && budget >= 0);
  assert.ok(Number.isSafeInteger(auxiliary) && auxiliary >= 0 && auxiliary <= budget);
  const scope = Object.freeze({ tick, incarnation, device, grant });
  let state = 'ready';
  let remaining = BigInt(budget - auxiliary);
  let spent = BigInt(auxiliary);
  let positive = 0n;
  let negative = 0n;
  let next = 0;
  let outstanding;
  const snapshot = () => ({
    state,
    next,
    remaining: Number(remaining),
    spent: Number(spent),
    positive: Number(positive),
    negative: Number(negative),
  });
  const match = (key) => key === scope;
  const ceil = (a, b) => (a + b - 1n) / b;
  const abs = (x) => (x < 0n ? -x : x);
  const valid = (x) => Number.isSafeInteger(x) && Math.abs(x) <= 1000000;
  function fault() {
    state = 'faulted';
    outstanding = undefined;
    return Object.freeze({ kind: 'fault' });
  }
  return Object.freeze({
    scope,
    snapshot,
    plan(key, step, requested, variationBound, proof) {
      // Proof is deliberately a synthetic fixture tag, NOT authority to execute.
      if (
        state !== 'ready' ||
        !match(key) ||
        outstanding ||
        step !== next ||
        next >= n ||
        proof !== 'synthetic-assumption' ||
        !valid(requested) ||
        !valid(variationBound) ||
        variationBound <= 0
      )
        return Object.freeze({ kind: 'rejected' });
      const d = BigInt(variationBound);
      // Exact conservative 50% efficiency fixture: input >= 2 * positive work.
      // Torque * milliradian / 1000 gives mechanical mJ.
      const limit = (remaining * 1000n) / (2n * d);
      const magnitude = abs(BigInt(requested)) < limit ? abs(BigInt(requested)) : limit;
      const effort = requested < 0 ? -magnitude : magnitude;
      const reserve = ceil(2n * magnitude * d, 1000n);
      outstanding = Object.freeze({
        kind: 'plan',
        step,
        effort: Number(effort),
        reserve: Number(reserve),
        variationBound,
      });
      return outstanding;
    },
    observe(key, plan, increments) {
      if (state !== 'ready') return Object.freeze({ kind: 'rejected' });
      // Wrong identity or duplicate evidence before any effect is not admissible.
      if (!match(key) || !outstanding || plan !== outstanding)
        return Object.freeze({ kind: 'rejected' });
      if (!Array.isArray(increments) || increments.length < 1 || increments.length > 16)
        return fault();
      let variation = 0n,
        pos = 0n,
        neg = 0n;
      for (let i = 0; i < increments.length; i++) {
        const d = increments[i];
        if (!Object.hasOwn(increments, i) || !valid(d)) return fault();
        variation += abs(BigInt(d));
        const w = BigInt(plan.effort) * BigInt(d);
        if (w >= 0n) pos += w;
        else neg -= w;
      }
      const debit = ceil(2n * pos, 1000n);
      if (
        variation > BigInt(plan.variationBound) ||
        debit > BigInt(plan.reserve) ||
        debit > remaining
      )
        return fault();
      remaining -= debit;
      spent += debit;
      positive += pos;
      negative += neg;
      next++;
      outstanding = undefined;
      return Object.freeze({ kind: 'observed', debit: Number(debit) });
    },
    settle(key) {
      if (state !== 'ready' || !match(key) || outstanding || next !== n)
        return Object.freeze({ kind: 'rejected' });
      state = 'settled';
      return Object.freeze({ kind: 'settled', ...snapshot() });
    },
  });
}

export function verifyWorkGrantReference() {
  const base = { tick: 1, incarnation: 1, device: 1, grant: 1, budget: 10000, auxiliary: 2000 };
  const cases = [];
  function test(name, fn) {
    fn();
    cases.push(name);
  }
  const rejected = (r) => assert.equal(r.kind, 'rejected');
  for (const n of [1, 2, 4]) {
    const prefix = 'N=' + n + ' ';
    test(prefix + 'partitioned exact work and once-only settlement', () => {
      const g = referenceGrant({ ...base, n });
      for (let i = 0; i < n; i++) {
        const p = g.plan(g.scope, i, 20000, 200 / n, 'synthetic-assumption');
        assert.equal(p.effort, 20000);
        assert.equal(p.reserve, 8000 / n);
        rejected(g.plan(g.scope, i, 1, 1, 'synthetic-assumption'));
        assert.deepEqual(g.observe(g.scope, p, [200 / n]), { kind: 'observed', debit: 8000 / n });
        rejected(g.observe(g.scope, p, [200 / n]));
        assert.equal(g.snapshot().spent, 2000 + ((i + 1) * 8000) / n);
      }
      const s = g.settle(g.scope);
      assert.equal(s.kind, 'settled');
      assert.equal(s.spent, 10000);
      assert.equal(s.remaining, 0);
      assert.equal(s.positive, 4000000);
      rejected(g.settle(g.scope));
      rejected(g.plan(g.scope, n, 1, 1, 'synthetic-assumption'));
    });
    test(prefix + 'stall and backdrive never replenish budget', () => {
      const g = referenceGrant({ ...base, n });
      for (let i = 0; i < n; i++) {
        const p = g.plan(g.scope, i, 20000, 100, 'synthetic-assumption');
        assert.equal(g.observe(g.scope, p, i % 2 ? [-100] : [0]).debit, 0);
      }
      const s = g.settle(g.scope);
      assert.equal(s.spent, 2000);
      assert.equal(s.remaining, 8000);
      assert.equal(s.positive, 0);
      assert.equal(s.negative, Math.floor(n / 2) * 2000000);
    });
    test(prefix + 'reversal exceeds variation despite zero net displacement', () => {
      const g = referenceGrant({ ...base, n });
      const p = g.plan(g.scope, 0, 20000, 200, 'synthetic-assumption');
      assert.equal(g.observe(g.scope, p, [150, -150]).kind, 'fault');
      assert.equal(g.snapshot().state, 'faulted');
      rejected(g.plan(g.scope, 0, 1, 1, 'synthetic-assumption'));
      rejected(g.settle(g.scope));
    });
    test(prefix + 'opposite direction and signed work', () => {
      const g = referenceGrant({ ...base, n });
      const p = g.plan(g.scope, 0, -20000, 200, 'synthetic-assumption');
      assert.equal(p.effort, -20000);
      assert.equal(g.observe(g.scope, p, [-100, 100]).debit, 4000);
      assert.equal(g.snapshot().positive, 2000000);
      assert.equal(g.snapshot().negative, 2000000);
      assert.equal(g.snapshot().remaining, 4000);
    });
    test(prefix + 'foreign scope and copied plan rejected', () => {
      const g = referenceGrant({ ...base, n });
      const h = referenceGrant({ ...base, n, incarnation: 2 });
      const before = g.snapshot();
      rejected(g.plan(h.scope, 0, 1, 1, 'synthetic-assumption'));
      rejected(g.plan({ ...g.scope }, 0, 1, 1, 'synthetic-assumption'));
      rejected(g.plan(g.scope, 1, 1, 1, 'synthetic-assumption'));
      rejected(g.plan(g.scope, 0, 1, 1, 'target-speed'));
      rejected(g.settle(g.scope));
      assert.deepEqual(g.snapshot(), before);
      const p = g.plan(g.scope, 0, 20, 1, 'synthetic-assumption');
      rejected(g.observe(g.scope, { ...p }, [1]));
      rejected(g.observe(h.scope, p, [1]));
      assert.equal(g.observe(g.scope, p, [1]).debit, 1);
    });
    test(prefix + 'zero remaining and rounding conservatism', () => {
      const g = referenceGrant({ ...base, budget: 2000, n });
      for (let i = 0; i < n; i++) {
        const p = g.plan(g.scope, i, 1000000, 100, 'synthetic-assumption');
        assert.equal(p.effort, 0);
        assert.equal(p.reserve, 0);
        assert.equal(g.observe(g.scope, p, [100]).debit, 0);
      }
      assert.equal(g.settle(g.scope).spent, 2000);
      const tiny = referenceGrant({ ...base, budget: 2001, n });
      const p = tiny.plan(tiny.scope, 0, 1000000, 333, 'synthetic-assumption');
      assert.equal(p.effort, 1);
      assert.equal(p.reserve, 1);
      assert.equal(tiny.observe(tiny.scope, p, [1]).debit, 1);
      assert.equal(tiny.snapshot().remaining, 0);
    });
    test(prefix + 'malformed observation faults instead of clipping', () => {
      for (const data of [[], [NaN], [Infinity], [0.1], new Array(1), Array(17).fill(0)]) {
        const g = referenceGrant({ ...base, n });
        const p = g.plan(g.scope, 0, 1, 1, 'synthetic-assumption');
        assert.equal(g.observe(g.scope, p, data).kind, 'fault');
        assert.equal(g.snapshot().state, 'faulted');
        rejected(g.settle(g.scope));
      }
    });
    test(prefix + 'invalid plan inputs do not mutate', () => {
      const g = referenceGrant({ ...base, n });
      const before = g.snapshot();
      for (const x of [NaN, Infinity, -Infinity, 0.1, 1000001])
        rejected(g.plan(g.scope, 0, x, 1, 'synthetic-assumption'));
      for (const x of [0, -1, NaN, 0.1, 1000001])
        rejected(g.plan(g.scope, 0, 1, x, 'synthetic-assumption'));
      assert.deepEqual(g.snapshot(), before);
    });
  }
  assert.equal(cases.length, 24);
  return cases.map((name) => ({ name, pass: true }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cases = verifyWorkGrantReference().map((item) => item.name);
  console.log(
    'PH04_WORK_GRANT_REFERENCE ' +
      JSON.stringify({
        status: 'PASS',
        scope: 'SYNTHETIC_CONDITIONAL_LEDGER_ONLY',
        cases,
        nativeExecuted: false,
      }),
  );
}
