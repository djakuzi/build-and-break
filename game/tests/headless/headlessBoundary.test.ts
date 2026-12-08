import { expect, it, vi } from 'vitest';
import { createGame } from '../../src/index';
import type { iHeadlessGameConfig } from '../../src/index';

function config(participantIds: readonly number[] = [1, 2], tickRateHz = 60): iHeadlessGameConfig {
  return {
    profile: 'headlessQualification',
    tickRateHz,
    participantIds,
    history: { kind: 'enabled', intervalTicks: 1, maxSnapshots: 3, maxRetainedBytes: 240 },
  };
}

async function makeGame(input = config()) {
  const result = await createGame(input);
  if (result.status !== 'ready') throw Error('Actual fixture creation failed');
  return result.game;
}

it('F09 real public imports do not access browser or transport globals', async () => {
  const names = ['window', 'document', 'localStorage', 'RTCPeerConnection', 'WebSocket'];
  const original = names.map(
    (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  let accesses = 0;
  try {
    for (const name of names) {
      Object.defineProperty(globalThis, name, {
        configurable: true,
        get() {
          accesses++;
          throw Error('Forbidden headless global: ' + name);
        },
      });
    }
    vi.resetModules();
    const engine = await import('@engine');
    const game = await import('../../src/index');
    expect(engine.createFixedStep(60)?.dtSeconds).toBe(1 / 60);
    const result = await game.createGame(config());
    if (result.status !== 'ready') throw Error('Actual headless initialization failed');
    expect(result.game.step()).toEqual({ status: 'completed', completedTick: 1 });
    result.game.dispose();
    expect(accesses).toBe(0);
  } finally {
    for (const [name, descriptor] of original) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else Reflect.deleteProperty(globalThis, name);
    }
    vi.resetModules();
  }
});

it('F09 two real instances isolate configured IDs state and history', async () => {
  const ids = [1, 2];
  const a = await makeGame(config(ids));
  const b = await makeGame(config(ids));
  try {
    expect(a).not.toBe(b);
    expect(a.getState()).not.toBe(b.getState());
    expect(a.getState()?.participantIds).not.toBe(b.getState()?.participantIds);
    expect(Object.isFrozen(a.getState())).toBe(true);
    expect(Object.isFrozen(a.getState()?.participantIds)).toBe(true);
    ids[0] = 77;
    expect(a.getState()?.participantIds).toEqual([1, 2]);
    expect(b.getState()?.participantIds).toEqual([1, 2]);
    const old = a.getState();
    expect(a.step()).toEqual({ status: 'completed', completedTick: 1 });
    expect(a.step()).toEqual({ status: 'completed', completedTick: 2 });
    expect(old?.completedTick).toBe(0);
    expect(b.getState()?.completedTick).toBe(0);
    expect(a.getHistoryInfo()?.entries.map((x) => x.completedTick)).toEqual([0, 1, 2]);
    expect(b.getHistoryInfo()?.entries.map((x) => x.completedTick)).toEqual([0]);
    a.dispose();
    expect(b.step()).toEqual({ status: 'completed', completedTick: 1 });
    expect(a.getHistoryInfo()).toBeUndefined();
  } finally {
    a.dispose();
    b.dispose();
  }
});

it('F09 fixed logical time advances only on successful lifecycle transitions', async () => {
  for (const rate of [30, 60, 120]) {
    const game = await makeGame(config([1], rate));
    try {
      expect(game.getStatus()).toBe('ready');
      expect(game.getState()?.completedTick).toBe(0);
      expect(game.pause()).toBe(true);
      expect(game.step()).toEqual({ status: 'rejected', reason: 'paused' });
      expect(game.getState()?.continuationRevision).toBe(0);
      expect(game.resume()).toBe(true);
      for (let tick = 1; tick <= 120; tick++) {
        expect(game.step()).toEqual({ status: 'completed', completedTick: tick });
      }
      expect(game.getState()?.elapsedSeconds).toBe(120 / rate);
      expect(game.getState()?.continuationRevision).toBe(120);
      expect(game.getState()?.participantIds).toEqual([1]);
      expect(game.getHistoryInfo()?.entries.map((x) => x.completedTick)).toEqual([118, 119, 120]);
      expect(game.getHistoryInfo()?.retainedBytes).toBe(216);
    } finally {
      game.dispose();
    }
    game.dispose();
    expect(game.getStatus()).toBe('disposed');
    expect(game.getState()).toBeUndefined();
    expect(game.step()).toEqual({ status: 'rejected', reason: 'disposed' });
    expect(game.resume()).toBe(false);
  }
});

it('F09 invalid configurations reject before returning a capability', async () => {
  for (const invalid of [
    config([]),
    config([0]),
    config([1, 1]),
    config([1, 2, 3]),
    config([NaN]),
    config([Number.MAX_SAFE_INTEGER + 1]),
    config([1], 0),
    {
      ...config(),
      history: { kind: 'enabled', intervalTicks: 0, maxSnapshots: 3, maxRetainedBytes: 240 },
    } as const,
    {
      ...config(),
      history: { kind: 'enabled', intervalTicks: 1, maxSnapshots: 21, maxRetainedBytes: 240 },
    } as const,
  ]) {
    expect(await createGame(invalid)).toEqual({ status: 'rejected', reason: 'invalidConfig' });
  }
});

it('F09 history obeys independent count byte cadence and disabled bounds', async () => {
  const game = await makeGame({
    ...config(),
    history: { kind: 'enabled', intervalTicks: 2, maxSnapshots: 3, maxRetainedBytes: 160 },
  });
  const oversized = await makeGame({
    ...config(),
    history: { kind: 'enabled', intervalTicks: 1, maxSnapshots: 1, maxRetainedBytes: 79 },
  });
  const disabled = await makeGame({ ...config(), history: { kind: 'disabled' } });
  try {
    const original = game.getHistoryInfo();
    for (let i = 0; i < 6; i++) game.step();
    expect(game.getHistoryInfo()).toMatchObject({ retainedBytes: 160, lastCapture: 'retained' });
    expect(game.getHistoryInfo()?.entries.map((x) => x.completedTick)).toEqual([4, 6]);
    expect(original?.entries.map((x) => x.completedTick)).toEqual([0]);
    expect(oversized.step()).toEqual({ status: 'completed', completedTick: 1 });
    expect(oversized.getHistoryInfo()).toMatchObject({
      retainedBytes: 0,
      entries: [],
      lastCapture: 'oversized',
    });
    expect(disabled.step()).toEqual({ status: 'completed', completedTick: 1 });
    expect(disabled.getHistoryInfo()).toMatchObject({
      kind: 'disabled',
      retainedBytes: 0,
      entries: [],
    });
  } finally {
    game.dispose();
    oversized.dispose();
    disabled.dispose();
  }
});

it('F09 identical logical input is independent of external locale', async () => {
  const oldLang = process.env.LANG;
  try {
    const outputs = [];
    for (const locale of ['en-US', 'ru-RU']) {
      process.env.LANG = locale;
      vi.stubGlobal('navigator', { language: locale });
      const game = await makeGame(config([2, 1], 30));
      try {
        for (let i = 0; i < 7; i++) game.step();
        outputs.push({ state: game.getState(), history: game.getHistoryInfo() });
      } finally {
        game.dispose();
      }
    }
    expect(new Intl.NumberFormat('en-US').format(1234.5)).not.toBe(
      new Intl.NumberFormat('ru-RU').format(1234.5),
    );
    expect(outputs[0]).toEqual(outputs[1]);
  } finally {
    vi.unstubAllGlobals();
    if (oldLang === undefined) delete process.env.LANG;
    else process.env.LANG = oldLang;
  }
});
