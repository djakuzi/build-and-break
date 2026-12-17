// DC04.6 R001–R118. Independent literal oracles, identical in Node and Chromium.
import {
  appendPending,
  assertPendingRoot,
  chargeCommand,
  createPendingRoot,
  retirePending,
} from '../../src/commands/admission/pendingQueue.ts';
import { executeCandidateBatch } from '../../src/game/executeCandidateBatch.ts';
import {
  assertArtifactBudget,
  prepareCandidateEvents,
  reserveCandidateArtifacts,
} from '../../src/events/prepareCandidateEvents.ts';
import {
  MAX,
  check,
  equal,
  encode,
  frozen,
  freeze,
  ok,
  reject,
  throws,
  trap,
  fixture,
  roster,
  create,
  reconfigure,
  connect,
  disconnect,
  remove,
  held,
  neutral,
  coast,
  drive,
} from './dc04ResultEventFixture.mjs';

const denied = { kind: 'rejected', reason: 'notPermitted' };
const initialRoot = (ids = [1, 2]) => ({
  completedTick: 0,
  continuationRevision: 0,
  lastCommandId: 0,
  participants: ids.map((participantId) => ({ participantId, lastCorrelationId: 0 })),
  pending: [],
});
const pending = (f) => f.game.inspect().root;
const owner = (f) => f.game.inspect().owner;
const level = (f, actor = 1) => owner(f).control.find((s) => s.participantId === actor).heldLevel;
const charges = (f) =>
  pending(f).pending.reduce(
    (a, e) => [a[0] + e.charge.retentionBytes, a[1] + e.charge.workUnits],
    [0, 0],
  );
const single = () => fixture({ ids: [1] });
function repeat(f, command, n) {
  for (let i = 1; i <= n; i++) f.accept(command(), i);
}
function blocked(f, action, reason = 'notPermitted') {
  const before = f.game.inspect();
  reject(action(), reason);
  f.unchanged(before);
}
function accepted(command, options) {
  const f = fixture(options);
  f.accept(command, 1);
  const entry = pending(f).pending[0];
  equal(entry.command, command, 'retained intent');
  check(
    entry.command !== command && entry.command.payload !== command.payload && frozen(entry),
    'owned immutable intent',
  );
  equal(
    [entry.commandId, entry.correlationId, entry.earliestEligibleTick],
    [1, 1, 1],
    'entry identity',
  );
  return f;
}
function rootAt(tick) {
  return freeze({ ...initialRoot([1]), completedTick: tick, continuationRevision: tick });
}
const directCommand = () => freeze(remove());
function nextRoot(r, root, command = directCommand()) {
  const result = appendPending(r, root, command);
  check(result.kind === 'accepted', 'pure append failed');
  return result.root;
}
function fullRoot(f) {
  repeat(f, remove, 3);
  return pending(f);
}
function pure(f) {
  const before = f.game.inspect();
  const result = executeCandidateBatch(f.r, before.root, before.owner, f.ports);
  check(result.kind === 'prepared' && frozen(result), 'batch not prepared');
  f.unchanged(before);
  return result;
}
const terminal = (correlationId, commandKind, completedTick = 1, applied = true) =>
  applied
    ? { kind: 'applied', correlationId, commandKind, completedTick }
    : {
        kind: 'executionRejected',
        correlationId,
        commandKind,
        completedTick,
        reason: 'notPermitted',
      };
const privateResult = (commandId, participantId, correlationId, kind, applied = true) => ({
  ...terminal(correlationId, kind, 1, applied),
  commandId,
  participantId,
});
const scopedHeld = (correlationId, heldLevel, actor = 1) => ({
  kind: 'heldLevelChanged',
  correlationId,
  completedTick: 1,
  targetId: 21,
  interfaceKey: actor === 1 ? 'driveA' : 'driveB',
  interfaceRevision: 2,
  bindingRevision: 2,
  level: heldLevel,
});
const batch = (...facts) => ({
  completedTick: 1,
  items: facts.map((fact, i) => ({ order: i + 1, fact })),
});
function preparedResult(entry, applied = true) {
  const identity = {
    commandId: entry.commandId,
    participantId: entry.command.participantId,
    correlationId: entry.correlationId,
    commandKind: entry.command.kind,
  };
  return freeze(
    applied
      ? { kind: 'appliedCandidate', ...identity }
      : { kind: 'rejectedCandidate', ...identity, reason: 'notPermitted' },
  );
}
function heldCandidate(entry) {
  return freeze({
    event: {
      kind: 'heldLevelChanged',
      commandId: entry.commandId,
      participantId: entry.command.participantId,
      correlationId: entry.correlationId,
      targetId: 21,
      interfaceKey: entry.command.participantId === 1 ? 'driveA' : 'driveB',
      interfaceRevision: 2,
      bindingRevision: 2,
      level: drive(),
    },
    eventTimeAllowed: true,
  });
}
function precommitFault(f) {
  const sub = f.listen();
  const before = f.game.inspect();
  equal(f.game.step(), { kind: 'faulted' });
  f.unchanged(before);
  equal(f.game.getStatus(), 'faulted');
  equal(sub.batches, []);
  check(
    !sub.unsubscribe() && f.game.issueContext(1) === undefined && !f.game.resume(),
    'fault not terminal',
  );
  equal(f.game.step(), { kind: 'faulted' });
}
function heldPair(first, second) {
  const f = fixture(),
    sub = f.listen();
  f.accept(first, 1);
  f.accept(second, 2);
  f.step();
  return { f, sub };
}

export function run() {
  const cases = [],
    failures = [];
  function test(id, name, action) {
    try {
      action();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: error instanceof Error ? error.message : String(error) });
    }
  }
  test('R001', 'initial frozen two-member root', () => {
    const f = fixture();
    equal(pending(f), initialRoot());
    equal(createPendingRoot(f.r), initialRoot());
    check(frozen(pending(f)) && frozen(owner(f)), 'initial freeze');
  });
  test('R002', 'single member two', () => {
    const f = fixture({ ids: [2] });
    equal(pending(f), initialRoot([2]));
    equal(
      owner(f).control.map((s) => s.participantId),
      [2],
    );
  });
  test('R003', 'independent contexts and counters', () => {
    const a = fixture(),
      b = fixture();
    check(a.token() !== b.token() && pending(a) !== pending(b), 'shared context/root');
    a.accept(create(), 1);
    equal(pending(b), initialRoot());
    b.accept(create(), 1);
  });
  test('R004', 'create admission', () => accepted(create()));
  test('R005', 'reconfigure admission', () => accepted(reconfigure()));
  test('R006', 'connect admission', () => accepted(connect()));
  test('R007', 'disconnect admission', () => accepted(disconnect(), { edge: true }));
  test('R008', 'remove admission', () => accepted(remove()));
  test('R009', 'held admission exact binding', () => accepted(held()));
  test('R010', 'neutral reserve charge', () => {
    const f = accepted(neutral());
    equal(pending(f).pending[0].charge, { retentionBytes: 512, workUnits: 1 });
  });
  test('R011', 'foreign token before reflection', () => {
    const f = fixture(),
      foreign = fixture(),
      p = trap();
    blocked(f, () => f.game.admitCommand(foreign.token(), p.input));
    p.verify();
    equal(f.trace, []);
  });
  test('R012', 'rotated token before reflection', () => {
    const f = fixture(),
      old = f.token(),
      p = trap();
    check(f.game.advanceView(), 'rotate');
    blocked(f, () => f.game.admitCommand(old, p.input));
    p.verify();
    equal(f.trace, []);
  });
  test('R013', 'forged and copied token', () => {
    const f = fixture(),
      p = trap(),
      token = f.token();
    blocked(f, () => f.game.admitCommand({}, p.input));
    blocked(f, () => f.game.admitCommand({ ...token }, p.input));
    p.verify();
    equal(f.trace, []);
  });
  test('R014', 'actor mismatch before payload', () => {
    const f = fixture(),
      p = trap();
    blocked(f, () => f.game.admitCommand(f.token(1), { ...held(2), payload: p.input }));
    p.verify();
    equal(f.trace, []);
  });
  test('R015', 'paused admission no reads', () => {
    const f = fixture(),
      t = f.token(),
      p = trap();
    check(f.game.pause(), 'pause');
    blocked(f, () => f.game.admitCommand(t, p.input));
    p.verify();
    equal(f.trace, []);
  });
  test('R016', 'unknown kind no nested reads', () => {
    const f = fixture(),
      p = trap();
    f.deny({ ...held(), kind: 'repair', payload: p.input }, 'invalidValue');
    p.verify();
    equal(f.trace, []);
  });
  test('R017', 'missing envelope field', () => {
    const f = fixture(),
      cmd = create();
    delete cmd.payload;
    f.deny(cmd, 'invalidShape');
    equal(f.trace, []);
  });
  test('R018', 'extra envelope field', () => {
    const f = fixture();
    f.deny({ ...create(), source: 'local' }, 'invalidShape');
    equal(f.trace, []);
  });
  test('R019', 'accessor never invoked', () => {
    const f = fixture();
    let calls = 0;
    const cmd = create();
    Object.defineProperty(cmd, 'payload', {
      enumerable: true,
      get() {
        calls++;
        return {};
      },
    });
    f.deny(cmd, 'invalidShape');
    equal(calls, 0);
    equal(f.trace, []);
  });
  test('R020', 'zero participant value', () => {
    const f = fixture();
    blocked(
      f,
      () => f.game.admitCommand(f.token(), { ...held(), participantId: 0 }),
      'invalidValue',
    );
    equal(f.trace, []);
  });
  test('R021', 'nested extra field', () => {
    const f = fixture(),
      cmd = held();
    cmd.payload.extra = 1;
    f.deny(cmd, 'invalidShape');
    equal(f.trace, []);
  });
  test('R022', 'held range before eligibility', () => {
    const f = fixture();
    f.deny(held(1, { kind: 'drive', mode: 'drive', throttle: 2, steer: 0 }), 'invalidValue');
    equal(f.trace, []);
  });
  test('R023', 'stale binding before eligibility', () => {
    const f = fixture(),
      cmd = held();
    cmd.payload.expectedBindingRevision = 1;
    f.deny(cmd, 'notPermitted');
    equal(f.trace, []);
  });
  test('R024', 'unknown and missing kind precedence', () => {
    const f = fixture(),
      cmd = create();
    delete cmd.kind;
    f.deny(cmd, 'invalidShape');
    f.deny({ ...create(), kind: 'repair', extra: true }, 'invalidShape');
    equal(f.trace, []);
  });
  test('R025', 'null prototype copied', () => {
    const f = fixture(),
      cmd = Object.assign(Object.create(null), held());
    cmd.payload = Object.assign(Object.create(null), cmd.payload);
    f.accept(cmd, 1);
    equal(pending(f).pending[0].command, held());
    check(pending(f).pending[0].command.payload !== cmd.payload, 'alias');
  });
  test('R026', 'pose normalized once', () => {
    const f = fixture(),
      cmd = create();
    cmd.payload.worldFromPart.rotation = { x: 0.6, y: 0, z: 0, w: 0.8000004 };
    f.accept(cmd, 1);
    const q = pending(f).pending[0].command.payload.worldFromPart.rotation,
      n = Math.sqrt(0.6 * 0.6 + 0.8000004 * 0.8000004);
    check(
      Math.abs(q.x - 0.6 / n) < 1e-12 &&
        Math.abs(q.w - 0.8000004 / n) < 1e-12 &&
        q.y === 0 &&
        q.z === 0,
      'pose normalization',
    );
    const retained = pending(f).pending[0].command;
    let observed;
    f.hooks.apply = (s, c, apply) => {
      observed = c;
      return apply(s, c);
    };
    f.step();
    check(observed === retained, 'replaced retained pose');
  });
  test('R027', 'owner denial precedes capacity', () => {
    const f = single();
    fullRoot(f);
    f.deny(remove(1, 999), 'notPermitted');
  });
  test('R028', 'selected construction read trace', () => {
    const f = fixture();
    f.accept(remove(), 1);
    equal(f.trace, [
      ['sources'],
      ['permission', 'remove', 1],
      ['permissionPart', 11],
      ['constructionPart', 11],
    ]);
  });
  test('R029', 'selected held eligibility once', () => {
    const f = fixture();
    f.accept(held(), 1);
    equal(f.trace, [['eligibility', 1, 21, 'driveA']]);
  });
  test('R030', 'hidden versus absent admission', () => {
    const f = fixture({ sharedEdit: false });
    f.deny(remove(1, 21), 'notPermitted');
    f.deny(remove(1, 99), 'notPermitted');
  });
  test('R031', 'input mutation isolation', () => {
    const f = fixture(),
      cmd = held();
    f.accept(cmd, 1);
    cmd.payload.level.throttle = -1;
    cmd.payload.targetId = 99;
    equal(pending(f).pending[0].command, held());
    check(frozen(pending(f)), 'retained command mutable');
  });
  test('R032', 'admission exception preserves root', () => {
    const f = fixture(),
      sub = f.listen(),
      before = f.game.inspect(),
      sentinel = new Error('read fault');
    f.hooks.read = () => {
      throw sentinel;
    };
    throws(() => f.admit(create()), sentinel);
    f.unchanged(before);
    equal(f.game.getStatus(), 'faulted');
    equal(sub.batches, []);
    check(!sub.unsubscribe(), 'fault retained subscription');
  });
  test('R033', 'single count saturation', () => {
    const f = single();
    fullRoot(f);
    equal(charges(f), [1536, 6]);
    f.deny(remove(), 'capacity');
  });
  test('R034', 'single retention saturation', () => {
    const f = single();
    repeat(f, create, 2);
    equal(charges(f), [2048, 6]);
    f.deny(held(), 'capacity');
  });
  test('R035', 'single work saturation', () => {
    const f = single();
    f.accept(connect(), 1);
    equal(charges(f), [1024, 5]);
    f.deny(connect(), 'capacity');
  });
  test('R036', 'single count reserve', () => {
    const f = single();
    fullRoot(f);
    f.deny(remove(), 'capacity');
    f.accept(neutral(), 4);
    equal(charges(f), [2048, 7]);
    f.deny(neutral(), 'capacity');
  });
  test('R037', 'single byte reserve', () => {
    const f = single();
    repeat(f, create, 2);
    f.accept(neutral(), 3);
    equal(charges(f), [2560, 7]);
  });
  test('R038', 'actor count with global room', () => {
    const f = fixture();
    repeat(f, remove, 3);
    f.deny(remove(), 'capacity');
    f.accept(remove(2), 1);
  });
  test('R039', 'actor bytes with global room', () => {
    const f = fixture();
    repeat(f, create, 2);
    f.deny(held(), 'capacity');
    f.accept(held(2), 1);
  });
  test('R040', 'actor work with global room', () => {
    const f = fixture();
    f.accept(connect(), 1);
    f.deny(connect(), 'capacity');
    f.accept(connect(2), 1);
  });
  test('R041', 'global normal count', () => {
    const f = fixture();
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.accept(remove(), 2);
    f.accept(remove(2), 2);
    f.accept(remove(), 3);
    f.deny(remove(2), 'capacity');
  });
  test('R042', 'global retention', () => {
    const f = fixture();
    repeat(f, create, 2);
    f.accept(create(2), 1);
    f.deny(create(2), 'capacity');
    equal(charges(f), [3072, 9]);
  });
  test('R043', 'isolated global work limit', () => {
    const f = fixture();
    f.accept(create(), 1);
    f.accept(reconfigure(2), 1);
    f.accept(connect(2), 2);
    equal(charges(f), [2816, 10]);
    f.deny(connect(), 'capacity');
  });
  test('R044', 'two-member reserve FIFO', () => {
    const f = fixture();
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.accept(remove(), 2);
    f.accept(remove(2), 2);
    f.accept(remove(), 3);
    f.accept(neutral(), 4);
    f.accept(neutral(2), 3);
    equal(
      pending(f).pending.map((e) => [e.command.participantId, e.command.kind]),
      [
        [1, 'remove'],
        [2, 'remove'],
        [1, 'remove'],
        [2, 'remove'],
        [1, 'remove'],
        [1, 'neutralizeHeld'],
        [2, 'neutralizeHeld'],
      ],
    );
    equal(charges(f), [3584, 12]);
    f.deny(neutral(2), 'capacity');
  });
  test('R045', 'coast and zero drive are normal', () => {
    const f = single();
    fullRoot(f);
    f.deny(held(1, coast()), 'capacity');
    f.deny(held(1, { kind: 'drive', mode: 'drive', throttle: 0, steer: 0 }), 'capacity');
    f.accept(neutral(), 4);
  });
  test('R046', 'neutral occupies ordinary threshold', () => {
    const f = single();
    f.accept(neutral(), 1);
    f.accept(remove(), 2);
    f.accept(remove(), 3);
    f.deny(remove(), 'capacity');
  });
  test('R047', 'repeated neutral bounded', () => {
    const f = single();
    repeat(f, neutral, 4);
    f.deny(neutral(), 'capacity');
    equal(charges(f), [2048, 4]);
  });
  test('R048', 'roster two only reserve', () => {
    const f = fixture({ ids: [2] });
    repeat(f, () => remove(2), 3);
    f.accept(neutral(2), 4);
    f.deny(neutral(2), 'capacity');
  });
  test('R049', 'global and local identity order', () => {
    const f = fixture();
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.accept(remove(), 2);
    equal(
      pending(f).pending.map((e) => [e.commandId, e.correlationId]),
      [
        [1, 1],
        [2, 1],
        [3, 2],
      ],
    );
  });
  test('R050', 'rejection does not consume identity', () => {
    const f = fixture();
    f.accept(create(), 1);
    f.deny(remove(1, 99), 'notPermitted');
    f.accept(create(2), 1);
    f.accept(create(), 2);
    equal(
      pending(f).pending.map((e) => [e.commandId, e.correlationId]),
      [
        [1, 1],
        [2, 1],
        [3, 2],
      ],
    );
  });
  test('R051', 'identical intent distinct allocations', () => {
    const f = fixture(),
      cmd = held();
    f.accept(cmd, 1);
    f.accept(cmd, 2);
    const [a, b] = pending(f).pending;
    equal(a.command, b.command);
    check(a !== b && a.commandId === 1 && b.commandId === 2, 'coalesced');
  });
  test('R052', 'counter sum fault', () => {
    const f = fixture();
    f.accept(remove(), 1);
    const root = pending(f);
    throws(() =>
      assertPendingRoot(
        f.r,
        freeze({
          ...root,
          participants: [{ participantId: 1, lastCorrelationId: 0 }, root.participants[1]],
        }),
      ),
    );
  });
  test('R053', 'revision coherence fault', () => {
    const f = fixture();
    f.accept(remove(), 1);
    throws(() => assertPendingRoot(f.r, freeze({ ...pending(f), continuationRevision: 2 })));
  });
  test('R054', 'noncontiguous global suffix fault', () => {
    const f = single();
    repeat(f, remove, 2);
    const root = pending(f);
    throws(() =>
      assertPendingRoot(
        f.r,
        freeze({ ...root, pending: [{ ...root.pending[0], commandId: 2 }, root.pending[1]] }),
      ),
    );
  });
  test('R055', 'noncontiguous local suffix fault', () => {
    const f = fixture();
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.accept(remove(), 2);
    const root = pending(f);
    throws(() =>
      assertPendingRoot(
        f.r,
        freeze({
          ...root,
          pending: [{ ...root.pending[0], correlationId: 2 }, ...root.pending.slice(1)],
        }),
      ),
    );
  });
  test('R056', 'invalid charge and mutable retained command', () => {
    const f = single();
    f.accept(remove(), 1);
    const root = pending(f),
      entry = root.pending[0];
    throws(() =>
      assertPendingRoot(
        f.r,
        freeze({ ...root, pending: [{ ...entry, charge: { retentionBytes: 1, workUnits: 2 } }] }),
      ),
    );
    const mutable = Object.freeze({ ...entry, command: remove() });
    throws(() =>
      assertPendingRoot(f.r, Object.freeze({ ...root, pending: Object.freeze([mutable]) })),
    );
  });
  test('R057', 'tick maximum', () => {
    const r = roster([1]);
    reject(appendPending(r, rootAt(MAX), directCommand()), 'exhausted');
  });
  test('R058', 'commit revision reserve', () => {
    const r = roster([1]);
    reject(appendPending(r, rootAt(MAX - 1), directCommand()), 'exhausted');
  });
  test('R059', 'near limit admission', () => {
    const r = roster([1]),
      before = rootAt(MAX - 2),
      result = appendPending(r, before, directCommand());
    check(result.kind === 'accepted', 'near limit');
    equal(result.receipt, { kind: 'accepted', correlationId: 1, earliestEligibleTick: MAX - 1 });
    equal(result.root.continuationRevision, MAX - 1);
    reject(appendPending(r, result.root, directCommand()), 'exhausted');
    equal(before, rootAt(MAX - 2));
  });
  test('R060', 'final nonempty retirement', () => {
    const r = roster([1]),
      root = nextRoot(r, rootAt(MAX - 2)),
      next = ok(retirePending(r, root));
    equal(
      [next.completedTick, next.continuationRevision, next.lastCommandId, next.pending.length],
      [MAX - 1, MAX, 1, 0],
    );
    reject(retirePending(r, next), 'exhausted');
  });
  test('R061', 'final empty tick', () => {
    const r = roster([1]),
      next = ok(retirePending(r, rootAt(MAX - 1)));
    equal(next, rootAt(MAX));
    reject(retirePending(r, next), 'exhausted');
    reject(appendPending(r, next, directCommand()), 'exhausted');
  });
  test('R062', 'exhaustion before capacity', () => {
    const r = roster([1]),
      root = freeze({
        completedTick: MAX - 4,
        continuationRevision: MAX - 1,
        lastCommandId: 3,
        participants: [{ participantId: 1, lastCorrelationId: 3 }],
        pending: [1, 2, 3].map((id) => ({
          commandId: id,
          correlationId: id,
          earliestEligibleTick: MAX - 3,
          command: remove(),
          charge: { retentionBytes: 512, workUnits: 2 },
        })),
      });
    assertPendingRoot(r, root);
    const before = encode(root);
    reject(appendPending(r, root, directCommand()), 'exhausted');
    equal(encode(root), before);
  });
  test('R063', 'wrong eligible tick faults', () => {
    const f = single();
    f.accept(remove(), 1);
    const root = pending(f);
    throws(() =>
      assertPendingRoot(
        f.r,
        freeze({ ...root, pending: [{ ...root.pending[0], earliestEligibleTick: 2 }] }),
      ),
    );
  });
  test('R064', 'maximum length entry charge', () => {
    const cmd = create();
    cmd.payload.entryRef.id =
      'qualification:entry/' + ['a'.repeat(24), 'b'.repeat(24), 'c'.repeat(24)].join('/');
    cmd.payload.entryRef.revision = MAX;
    cmd.ruleRevision = MAX;
    cmd.participantId = MAX;
    equal(chargeCommand(freeze(cmd)), { retentionBytes: 1024, workUnits: 3 });
    check(
      JSON.stringify(cmd).length <= 896 && /^[\x00-\x7f]+$/.test(JSON.stringify(cmd)),
      'literal size bound',
    );
  });
  test('R065', 'ordered construction conflict', () => {
    const f = fixture(),
      a = f.listen(1),
      b = f.listen(2);
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.step();
    equal(a.batches, [batch(terminal(1, 'remove'))]);
    equal(b.batches, [batch(terminal(1, 'remove', 1, false))]);
    check(!owner(f).construction.parts.some((p) => p.partId === 11), 'not removed');
    equal(
      f.trace.filter((x) => x[0] === 'apply'),
      [['apply', 'remove', 1]],
    );
  });
  test('R066', 'held then neutral', () => {
    const { f, sub } = heldPair(held(), neutral());
    equal(level(f), coast());
    equal(sub.batches, [
      batch(
        terminal(1, 'setHeldLevel'),
        scopedHeld(1, drive()),
        terminal(2, 'neutralizeHeld'),
        scopedHeld(2, coast()),
      ),
    ]);
  });
  test('R067', 'neutral then held', () => {
    const { f, sub } = heldPair(neutral(), held());
    equal(level(f), drive());
    equal(sub.batches, [
      batch(terminal(1, 'neutralizeHeld'), terminal(2, 'setHeldLevel'), scopedHeld(2, drive())),
    ]);
  });
  test('R068', 'repeat held no-op', () => {
    const { f, sub } = heldPair(held(), held());
    equal(level(f), drive());
    equal(sub.batches, [
      batch(terminal(1, 'setHeldLevel'), scopedHeld(1, drive()), terminal(2, 'setHeldLevel')),
    ]);
  });
  test('R069', 'boundary revoke stale held', () => {
    const f = fixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.hooks.before = (s) => f.revoke(s);
    f.step();
    equal(owner(f).control[0], { kind: 'unbound', participantId: 1, bindingRevision: 3 });
    check(owner(f).control[1] === f.initial.control[1], 'unrelated slot');
    equal(sub.batches, [batch(terminal(1, 'setHeldLevel', 1, false))]);
  });
  test('R070', 'view rotation preserves retained work', () => {
    const f = fixture(),
      old = f.token(),
      sub = f.listen();
    f.accept(held(), 1);
    check(f.game.advanceView(), 'rotate');
    blocked(f, () => f.game.admitCommand(old, held()));
    f.step();
    equal(level(f), drive());
    equal(sub.batches, [batch(terminal(1, 'setHeldLevel'), scopedHeld(1, drive()))]);
  });
  test('R071', 'pause resume without hidden step', () => {
    const f = fixture(),
      sub = f.listen();
    f.accept(held(), 1);
    const before = f.game.inspect();
    check(f.game.pause(), 'pause');
    blocked(f, () => f.game.step());
    f.deny(held(), 'notPermitted');
    check(f.game.resume(), 'resume');
    f.unchanged(before);
    equal(sub.batches, []);
    f.step();
    equal(level(f), drive());
  });
  test('R072', 'empty explicit commit', () => {
    const f = fixture(),
      sub = f.listen();
    f.step();
    equal(pending(f), { ...initialRoot(), completedTick: 1, continuationRevision: 1 });
    equal(sub.batches, []);
  });
  test('R073', 'admission and commit revision increments', () => {
    const f = fixture();
    f.accept(create(), 1);
    f.accept(create(2), 1);
    equal([pending(f).completedTick, pending(f).continuationRevision], [0, 2]);
    f.step();
    equal([pending(f).completedTick, pending(f).continuationRevision], [1, 3]);
  });
  test('R074', 'retirement frees budget not identities', () => {
    const f = single();
    repeat(f, create, 2);
    f.deny(held(), 'capacity');
    f.step();
    f.accept(held(), 3, 2);
    equal([pending(f).lastCommandId, pending(f).continuationRevision], [3, 4]);
    equal(charges(f), [768, 1]);
  });
  test('R075', 'admission read reentry denied', () => {
    const f = fixture(),
      t = f.token(),
      p = trap();
    let observed;
    f.hooks.read = () => {
      observed = f.game.admitCommand(t, p.input);
    };
    f.accept(create(), 1);
    equal(observed, denied);
    p.verify();
    equal(pending(f).lastCommandId, 1);
  });
  test('R076', 'execution reentry denied', () => {
    const f = fixture();
    f.accept(create(), 1);
    let observed;
    f.hooks.apply = (s, c, apply) => {
      observed = [f.game.step(), f.game.pause(), f.game.dispose(), f.game.advanceView()];
      return apply(s, c);
    };
    f.step();
    equal(observed, [denied, false, false, false]);
    equal(f.game.getStatus(), 'ready');
  });
  test('R077', 'owner rejection continues later work', () => {
    const f = fixture(),
      sub = f.listen();
    f.accept(remove(), 1);
    f.accept(create(), 2);
    f.hooks.apply = (s, c, apply) => (c.kind === 'remove' ? freeze(denied) : apply(s, c));
    f.step();
    equal(sub.batches, [batch(terminal(1, 'remove', 1, false), terminal(2, 'create'))]);
    check(
      owner(f).construction.parts.some((p) => p.partId === 11) &&
        owner(f).construction.parts.some((p) => p.partId === 41),
      'wrong construction result',
    );
  });
  test('R078', 'second owner fault before commit', () => {
    const f = fixture();
    repeat(f, create, 2);
    let calls = 0;
    f.hooks.apply = (s, c, apply) => {
      if (++calls === 2) throw new Error('second operation fault');
      return apply(s, c);
    };
    precommitFault(f);
    equal(calls, 2);
    check(owner(f) === f.initial, 'partial state');
  });
  test('R079', 'before batch exception', () => {
    const f = fixture();
    f.accept(held(), 1);
    f.hooks.before = () => {
      throw new Error('before fault');
    };
    precommitFault(f);
    equal(
      f.trace.filter((t) => t[0] === 'after'),
      [],
    );
  });
  test('R080', 'after batch invalid state', () => {
    const f = fixture();
    f.accept(held(), 1);
    f.hooks.after = (s) => ({ ...s });
    precommitFault(f);
  });
  test('R081', 'private result order', () => {
    const f = fixture();
    f.accept(create(), 1);
    f.accept(create(2), 1);
    const result = pure(f);
    equal(result.artifacts.results, [
      privateResult(1, 1, 1, 'create'),
      privateResult(2, 2, 1, 'create'),
    ]);
    equal(result.artifacts.events, []);
  });
  test('R082', 'held private event provenance', () => {
    const f = fixture();
    f.accept(held(), 1);
    const result = pure(f);
    equal(result.artifacts.events, [
      { ...scopedHeld(1, drive()), commandId: 1, participantId: 1, ordinal: 2 },
    ]);
    equal(result.artifacts.results, [privateResult(1, 1, 1, 'setHeldLevel')]);
  });
  test('R083', 'no-op no second event', () => {
    const f = fixture();
    repeat(f, held, 2);
    const result = pure(f);
    equal(result.artifacts.results, [
      privateResult(1, 1, 1, 'setHeldLevel'),
      privateResult(2, 1, 2, 'setHeldLevel'),
    ]);
    equal(result.artifacts.events.length, 1);
  });
  test('R084', 'rejected held no event', () => {
    const f = fixture();
    f.accept(held(), 1);
    f.hooks.before = (s) => f.revoke(s);
    const result = pure(f);
    equal(result.artifacts.results, [privateResult(1, 1, 1, 'setHeldLevel', false)]);
    equal(result.artifacts.events, []);
  });
  test('R085', 'missing duplicate prepared outcome faults', () => {
    const f = fixture();
    repeat(f, held, 2);
    const entries = pending(f).pending,
      a = preparedResult(entries[0]);
    for (const outcomes of [[], [a, a]])
      throws(() =>
        prepareCandidateEvents(
          f.r,
          entries,
          1,
          freeze(outcomes),
          freeze([]),
          () => true,
          () => true,
        ),
      );
  });
  test('R086', 'mismatched event provenance faults', () => {
    const f = fixture();
    f.accept(held(), 1);
    const entries = pending(f).pending,
      e = entries[0],
      h = heldCandidate(e);
    const bad = freeze({ ...h, event: { ...h.event, targetId: 99 } });
    throws(() =>
      prepareCandidateEvents(
        f.r,
        entries,
        1,
        freeze([preparedResult(e)]),
        freeze([bad]),
        () => true,
        () => true,
      ),
    );
    throws(() =>
      prepareCandidateEvents(
        f.r,
        entries,
        1,
        freeze([preparedResult(e, false)]),
        freeze([h]),
        () => true,
        () => true,
      ),
    );
  });
  test('R087', 'malformed and oversized artifacts fault', () => {
    const f = fixture();
    f.accept(held(), 1);
    const a = pure(f).artifacts;
    throws(() =>
      assertArtifactBudget(
        freeze({ ...a, results: [{ ...a.results[0], extra: 'x'.repeat(1000) }] }),
      ),
    );
    throws(() => assertArtifactBudget(freeze({ ...a, events: [{ ...a.events[0], ordinal: 99 }] })));
    throws(() => assertArtifactBudget(freeze({ ...a, results: Array(8).fill(a.results[0]) })));
  });
  test('R088', 'reachable maximum reserve and held artifacts', () => {
    const f = fixture();
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.accept(remove(), 2);
    f.accept(remove(2), 2);
    f.accept(remove(), 3);
    f.accept(neutral(), 4);
    f.accept(neutral(2), 3);
    reserveCandidateArtifacts(f.r, pending(f).pending);
    const a = pure(f).artifacts;
    equal(a.results.length, 7);
    check(JSON.stringify({ results: a.results, events: a.events }).length <= 9216, 'private cap');
    const h = fixture();
    h.accept(held(), 1);
    h.accept(held(2), 1);
    h.accept(neutral(), 2);
    h.accept(neutral(2), 2);
    const b = pure(h).artifacts;
    equal(b.events.length, 4);
    equal(
      b.events.map((e) => e.ordinal),
      [2, 4, 6, 8],
    );
    check(
      b.scoped.every((s) => JSON.stringify(s.batch).length <= 3328),
      'scoped cap',
    );
  });
  test('R089', 'minimal scoped terminal exact keys', () => {
    const f = fixture(),
      sub = f.listen();
    f.accept(create(), 1);
    f.step();
    equal(sub.batches, [batch(terminal(1, 'create'))]);
    check(frozen(sub.batches[0]), 'mutable DTO');
  });
  test('R090', 'dense per-actor scope order', () => {
    const f = fixture(),
      a = f.listen(1),
      b = f.listen(2);
    f.accept(create(), 1);
    f.accept(create(2), 1);
    f.accept(create(), 2);
    f.step();
    equal(a.batches, [batch(terminal(1, 'create'), terminal(2, 'create'))]);
    equal(b.batches, [batch(terminal(1, 'create'))]);
  });
  test('R091', 'hidden absent execution rejection same DTO', () => {
    const output = [];
    for (const hidden of [true, false]) {
      const f = fixture({ sharedEdit: false }),
        sub = f.listen();
      f.accept(remove(), 1);
      f.hooks.before = (s) =>
        freeze({
          ...s,
          construction: {
            ...s.construction,
            parts: hidden
              ? s.construction.parts.map((p) => (p.partId === 11 ? { ...p, ownerId: 2 } : p))
              : s.construction.parts.filter((p) => p.partId !== 11),
          },
        });
      f.step();
      output.push(sub.batches);
    }
    equal(output, [
      [batch(terminal(1, 'remove', 1, false))],
      [batch(terminal(1, 'remove', 1, false))],
    ]);
  });
  test('R092', 'held event historical order', () => {
    const { f, sub } = heldPair(held(), neutral());
    equal(level(f), coast());
    equal(sub.batches, [
      batch(
        terminal(1, 'setHeldLevel'),
        scopedHeld(1, drive()),
        terminal(2, 'neutralizeHeld'),
        scopedHeld(2, coast()),
      ),
    ]);
  });
  test('R093', 'event-time denial cannot expand', () => {
    const f = fixture(),
      sub = f.listen();
    f.hooks.heldScope = (phase) => phase === 'boundary';
    f.accept(held(), 1);
    f.step();
    equal(sub.batches, [batch(terminal(1, 'setHeldLevel'))]);
    equal(
      f.trace.filter((t) => t[0] === 'heldScope'),
      [['heldScope', 'event', 1, 1]],
    );
  });
  test('R094', 'final scope denial omits event', () => {
    const f = fixture(),
      sub = f.listen();
    f.hooks.heldScope = (phase) => phase === 'event';
    f.accept(held(), 1);
    f.step();
    equal(sub.batches, [batch(terminal(1, 'setHeldLevel'))]);
    equal(
      f.trace.filter((t) => t[0] === 'heldScope'),
      [
        ['heldScope', 'event', 1, 1],
        ['heldScope', 'boundary', 1, 1],
      ],
    );
  });
  test('R095', 'final binding revoke omits event', () => {
    const f = fixture(),
      sub = f.listen();
    f.accept(held(), 1);
    f.hooks.after = (s) => f.revoke(s);
    const a = pure(f).artifacts;
    equal(a.events.length, 1);
    equal(a.scoped, [{ participantId: 1, batch: batch(terminal(1, 'setHeldLevel')) }]);
    f.step();
    equal(sub.batches, [batch(terminal(1, 'setHeldLevel'))]);
  });
  test('R096', 'missing and false result scope', () => {
    for (const scope of [undefined, false]) {
      const f = fixture(),
        sub = f.listen();
      f.hooks.resultScope = () => scope;
      f.accept(create(), 1);
      const a = pure(f).artifacts;
      equal(a.results.length, 1);
      equal(a.scoped, []);
      f.step();
      equal(sub.batches, []);
    }
  });
  test('R097', 'malformed final scope faults', () => {
    const f = fixture();
    f.accept(held(), 1);
    f.hooks.heldScope = (phase) => (phase === 'event' ? true : 'yes');
    precommitFault(f);
  });
  test('R098', 'scope exception before commit', () => {
    const f = fixture();
    f.accept(create(), 1);
    f.hooks.resultScope = () => {
      throw new Error('scope fault');
    };
    precommitFault(f);
  });
  test('R099', 'actor-bound subscription and copied DTO', () => {
    const f = fixture(),
      a = f.listen(1),
      b = f.listen(2);
    f.accept(held(), 1);
    f.step();
    equal(a.batches, [batch(terminal(1, 'setHeldLevel'), scopedHeld(1, drive()))]);
    equal(b.batches, []);
    check(a.batches[0].items[1].fact.level !== level(f) && frozen(a.batches[0]), 'owner alias');
  });
  test('R100', 'foreign subscription denied', () => {
    const f = fixture(),
      g = fixture();
    let calls = 0;
    reject(
      f.game.subscribeParticipantEvents(g.token(), () => calls++),
      'notPermitted',
    );
    f.accept(create(), 1);
    f.step();
    equal(calls, 0);
  });
  test('R101', 'noncallable listener rejected', () => {
    const f = fixture();
    reject(f.game.subscribeParticipantEvents(f.token(), {}), 'invalidValue');
  });
  test('R102', 'subscription capacity', () => {
    const f = fixture(),
      a = Array.from({ length: 4 }, () => f.listen(1)),
      b = Array.from({ length: 4 }, () => f.listen(2));
    reject(
      f.game.subscribeParticipantEvents(f.token(1), () => {}),
      'capacity',
    );
    reject(
      f.game.subscribeParticipantEvents(f.token(2), () => {}),
      'capacity',
    );
    check(a[0].unsubscribe(), 'unsubscribe');
    f.listen(1);
    check(b.length === 4, 'fixture count');
  });
  test('R103', 'duplicate listener independent registrations', () => {
    const f = fixture();
    let count = 0;
    const listener = () => count++;
    const a = f.listen(1, listener);
    f.listen(1, listener);
    f.accept(create(), 1);
    f.step();
    equal(count, 2);
    check(a.unsubscribe(), 'unsubscribe');
    f.accept(create(), 2, 2);
    f.step(2);
    equal(count, 3);
  });
  test('R104', 'idempotent unsubscribe no replay', () => {
    const f = fixture(),
      a = f.listen();
    f.accept(create(), 1);
    f.step();
    check(a.unsubscribe() && !a.unsubscribe(), 'unsubscribe not idempotent');
    const b = f.listen();
    equal(b.batches, []);
    f.accept(create(), 2, 2);
    f.step(2);
    equal(a.batches.length, 1);
    equal(b.batches.length, 1);
    equal(b.batches[0].completedTick, 2);
  });
  test('R105', 'listener failure and removal isolated', () => {
    const f = fixture(),
      calls = [];
    let b, removed;
    f.listen(1, () => {
      calls.push('A');
      removed = b.unsubscribe();
      throw new Error('listener fault');
    });
    b = f.listen(1, () => calls.push('B'));
    f.listen(1, () => calls.push('C'));
    f.accept(create(), 1);
    f.step();
    equal(calls, ['A', 'C']);
    check(removed, 'unsubscribe during delivery');
    equal(f.game.inspect().delivery, { attempted: 2, delivered: 1, failed: 1, skipped: 1 });
    equal(f.game.getStatus(), 'ready');
  });
  test('R106', 'publishing reentry denied', () => {
    const f = fixture(),
      token = f.token(),
      p = trap();
    let seen;
    f.listen(1, () => {
      seen = [
        f.game.subscribeParticipantEvents(token, () => {}),
        f.game.admitCommand(token, p.input),
        f.game.step(),
        f.game.dispose(),
      ];
    });
    f.accept(create(), 1);
    f.step();
    equal(seen, [denied, denied, denied, false]);
    p.verify();
    equal(pending(f).lastCommandId, 1);
  });
  test('R107', 'callback sees committed root', () => {
    const f = fixture();
    let seen;
    f.listen(1, () => {
      seen = f.game.inspect();
    });
    f.accept(held(), 1);
    const before = pending(f);
    f.step();
    check(
      seen.root !== before && seen.root === pending(f) && seen.owner === owner(f),
      'draft or old root',
    );
    equal(seen.root.completedTick, 1);
    equal(seen.root.pending, []);
    equal(seen.owner.control[0].heldLevel, drive());
  });
  test('R108', 'empty batch skipped', () => {
    const f = fixture(),
      a = f.listen(1),
      b = f.listen(2);
    f.step();
    equal(a.batches, []);
    equal(b.batches, []);
    equal(f.game.inspect().delivery, { attempted: 0, delivered: 0, failed: 0, skipped: 2 });
  });
  test('R109', 'dispose pending without fabricated result', () => {
    const f = fixture(),
      sub = f.listen(),
      t = f.token();
    f.accept(held(), 1);
    check(f.game.dispose() && !f.game.dispose(), 'dispose idempotence');
    equal(sub.batches, []);
    check(!sub.unsubscribe(), 'retained listener');
    const disposed = f.game.inspect();
    equal(Object.keys(disposed).sort(), ['delivery', 'owner', 'root', 'status']);
    equal(disposed, { status: 'disposed', root: undefined, owner: undefined, delivery: undefined });
    reject(f.game.admitCommand(t, held()), 'notPermitted');
    equal(f.game.step(), denied);
  });
  test('R110', 'fault clears subscription', () => {
    const f = fixture();
    f.accept(held(), 1);
    f.hooks.before = () => {
      throw new Error('fault');
    };
    precommitFault(f);
  });
  test('R111', 'new lifetime no replay', () => {
    const f = fixture(),
      old = f.token();
    f.accept(held(), 1);
    f.game.dispose();
    const g = fixture(),
      sub = g.listen();
    blocked(g, () => g.game.admitCommand(old, held()));
    g.step();
    equal(sub.batches, []);
    equal(pending(g).lastCommandId, 0);
    g.accept(held(), 1, 2);
  });
  test('R112', 'test-local monotonic observer evidence', () => {
    // This observer is an independent knowledge model, not Game/Match implementation.
    const known = new Map([[1, { kind: 'unknown' }]]);
    const lifetime = {};
    function observe(instance, correlation, kind) {
      if (instance !== lifetime || !known.has(correlation)) return 'ignored';
      const previous = known.get(correlation).kind;
      if (previous === 'applied' || previous === 'executionRejected')
        return kind === 'accepted' || kind === previous ? 'unchanged' : 'contradiction';
      if (kind === 'applied' || kind === 'executionRejected') known.set(correlation, { kind });
      return 'observed';
    }
    equal(known.get(1), { kind: 'unknown' });
    equal(observe(lifetime, 1, 'applied'), 'observed');
    equal(known.get(1), { kind: 'applied' });
    equal(observe(lifetime, 1, 'accepted'), 'unchanged');
    equal(observe(lifetime, 1, 'applied'), 'unchanged');
    equal(observe(lifetime, 1, 'executionRejected'), 'contradiction');
    equal(observe({}, 1, 'executionRejected'), 'ignored');
    equal(observe(lifetime, 2, 'applied'), 'ignored');
    equal([...known], [[1, { kind: 'applied' }]]);
  });
  // Reconstruct deliberately impossible FIFO prefixes with valid identities,
  // charges and final aggregate usage. No production restore path is implied.
  function reordered(root, order) {
    const counters = new Map(root.participants.map((p) => [p.participantId, 0]));
    const entries = order.map((index, i) => {
      const e = root.pending[index];
      const id = e.command.participantId;
      const correlationId = counters.get(id) + 1;
      counters.set(id, correlationId);
      return { ...e, commandId: i + 1, correlationId };
    });
    return freeze({ ...root, pending: entries });
  }
  test('R113', 'invalid single FIFO count prefix', () => {
    const f = single();
    repeat(f, remove, 3);
    f.accept(neutral(), 4);
    const good = pending(f);
    assertPendingRoot(f.r, good);
    const bad = reordered(good, [3, 0, 1, 2]);
    // Final 4 entries/2048 bytes/7 work fits all-class, last normal does not.
    const before = encode(bad);
    throws(() => assertPendingRoot(f.r, bad));
    equal(encode(bad), before);
  });
  test('R114', 'invalid single FIFO byte prefix', () => {
    const f = single();
    repeat(f, create, 2);
    f.accept(neutral(), 3);
    const good = pending(f);
    assertPendingRoot(f.r, good);
    // 3 entries/2560 bytes/7 work; normal count and work fit, bytes do not.
    throws(() => assertPendingRoot(f.r, reordered(good, [2, 0, 1])));
  });
  test('R115', 'invalid overlapping FIFO work and byte prefix', () => {
    // Connect+create+neutral = 2560 bytes/9 work, overlapping limits.
    const g = single();
    g.accept(connect(), 1);
    g.accept(create(), 2);
    g.accept(neutral(), 3);
    assertPendingRoot(g.r, pending(g));
    throws(() => assertPendingRoot(g.r, reordered(pending(g), [2, 0, 1])));
  });
  test('R116', 'invalid two-member global count prefix', () => {
    const f = fixture();
    f.accept(remove(), 1);
    f.accept(remove(2), 1);
    f.accept(remove(), 2);
    f.accept(remove(2), 2);
    f.accept(remove(), 3);
    f.accept(neutral(2), 3);
    const good = pending(f);
    assertPendingRoot(f.r, good);
    // Last ordinary actor has 3 entries, global count 6 > 5.
    throws(() => assertPendingRoot(f.r, reordered(good, [5, 0, 1, 2, 3, 4])));
  });
  test('R117', 'valid neutral prefix within ordinary thresholds', () => {
    const f = single();
    f.accept(neutral(), 1);
    f.accept(remove(), 2);
    f.accept(remove(), 3);
    const root = pending(f);
    assertPendingRoot(f.r, root);
    equal(ok(retirePending(f.r, root)).pending, []);
    f.deny(remove(), 'capacity');
    f.accept(neutral(), 4);
    assertPendingRoot(f.r, pending(f));
  });
  test('R118', 'invalid prefix cannot retire or admit', () => {
    const f = single();
    repeat(f, remove, 3);
    f.accept(neutral(), 4);
    const bad = reordered(pending(f), [3, 0, 1, 2]);
    const before = encode(bad);
    throws(() => retirePending(f.r, bad));
    throws(() => appendPending(f.r, bad, freeze(neutral())));
    equal(encode(bad), before);
  });
  return { status: failures.length === 0 ? 'PASS' : 'FAIL', cases, failures };
}
