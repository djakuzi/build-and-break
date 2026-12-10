// TR02.5 independent protocol oracles; actual browser/SDK evidence is later.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { createLabRelay } from './tr02LabRelay.mjs';

const filter = (topic = 'alpha', since = 100, kind = 20001) => ({
  kinds: [kind],
  since,
  '#x': [topic],
});

function event(topic = 'alpha', time = 100, kind = 20001) {
  const pubkey = '1'.repeat(64);
  const tags = [['x', topic]];
  const content = 'literal fixture bytes';
  // Independent canonical Nostr array, not the relay's hash helper.
  const id = createHash('sha256')
    .update(JSON.stringify([0, pubkey, time, kind, tags, content]))
    .digest('hex');
  return { id, pubkey, created_at: time, kind, tags, content, sig: '2'.repeat(128) };
}

function fixture() {
  const relay = createLabRelay();
  const peer = () => {
    const sent = [];
    let closed = 0;
    let fails = false;
    const endpoint = {
      sendText(text) {
        if (fails) return false;
        sent.push(JSON.parse(text));
        return true;
      },
      close() {
        closed++;
      },
    };
    return {
      endpoint,
      sent,
      closed: () => closed,
      failSend: () => {
        fails = true;
      },
      send: (msg) => relay.receive(endpoint, JSON.stringify(msg)),
      raw: (text) => relay.receive(endpoint, text),
    };
  };
  return { relay, a: peer(), b: peer(), c: peer() };
}

test('R01 REQ exact EOSE and matching ordered EVENT fanout including publisher', () => {
  const { relay, a, b } = fixture();
  a.send(['REQ', 'a', filter()]);
  b.send(['REQ', 'b', filter()]);
  const first = event();
  const second = event('alpha', 101);
  a.send(['EVENT', first]);
  b.send(['EVENT', second]);
  assert.deepEqual(a.sent, [
    ['EOSE', 'a'],
    ['OK', first.id, true, ''],
    ['EVENT', 'a', first],
    ['EVENT', 'a', second],
  ]);
  assert.deepEqual(b.sent, [
    ['EOSE', 'b'],
    ['EVENT', 'b', first],
    ['OK', second.id, true, ''],
    ['EVENT', 'b', second],
  ]);
  assert.equal(relay.snapshot().deliveries, 4);
});

test('R02 independent topic kind and since filters', () => {
  const { a, b } = fixture();
  b.send(['REQ', 'b', filter()]);
  for (const value of [event('beta'), event('alpha', 99), event('alpha', 100, 20002)]) {
    a.send(['EVENT', value]);
  }
  assert.deepEqual(b.sent, [['EOSE', 'b']]);
  assert.equal(a.sent.length, 3);
});

test('R03 replacement is atomic and CLOSE removes exact subscription', () => {
  const { relay, a, b } = fixture();
  b.send(['REQ', 'b', filter()]);
  b.send(['REQ', 'b', filter('beta')]);
  a.send(['EVENT', event()]);
  const beta = event('beta');
  a.send(['EVENT', beta]);
  b.send(['CLOSE', 'b']);
  a.send(['EVENT', beta]);
  assert.deepEqual(b.sent, [
    ['EOSE', 'b'],
    ['EOSE', 'b'],
    ['EVENT', 'b', beta],
  ]);
  assert.equal(relay.snapshot().subscriptions, 0);
});

test('R04 no history and disconnect removes only current peer', () => {
  const { relay, a, b } = fixture();
  a.send(['EVENT', event()]);
  b.send(['REQ', 'b', filter()]);
  assert.deepEqual(b.sent, [['EOSE', 'b']]);
  relay.disconnect(b.endpoint);
  a.send(['EVENT', event()]);
  assert.deepEqual(b.sent, [['EOSE', 'b']]);
  assert.equal(relay.snapshot().peers, 1);
});

const malformed = [
  ['R05 unknown command', ['UNKNOWN']],
  ['R06 extra REQ filter', ['REQ', 'a', filter(), filter()]],
  ['R07 extra key', ['REQ', 'a', { ...filter(), limit: 1 }]],
  ['R08 invalid since', ['REQ', 'a', filter('alpha', -1)]],
  ['R09 invalid kind', ['REQ', 'a', filter('alpha', 100, 1)]],
  ['R10 duplicate topics', ['REQ', 'a', { ...filter(), '#x': ['alpha', 'alpha'] }]],
  [
    'R11 too many topics',
    ['REQ', 'a', { ...filter(), '#x': Array.from({ length: 251 }, (_, i) => String(i)) }],
  ],
  ['R12 invalid subscription ID', ['REQ', 'a'.repeat(65), filter()]],
  ['R13 changed event content', ['EVENT', { ...event(), content: 'changed' }]],
  ['R14 invalid signature shape', ['EVENT', { ...event(), sig: 'x' }]],
  [
    'R15 extra event tag',
    [
      'EVENT',
      {
        ...event(),
        tags: [
          ['x', 'alpha'],
          ['p', 'x'],
        ],
      },
    ],
  ],
];
for (const [name, value] of malformed) {
  test(name, () => {
    const { relay, a, b } = fixture();
    b.send(['REQ', 'b', filter()]);
    a.send(value);
    assert.equal(a.closed(), 1);
    assert.deepEqual(a.sent, []);
    assert.deepEqual(b.sent, [['EOSE', 'b']]);
    assert.equal(relay.snapshot().events, 0);
    assert.equal(relay.snapshot().rejected, 1);
  });
}

test('R16 malformed JSON and message size reject', () => {
  const { relay, a, b } = fixture();
  a.raw('{');
  b.raw('x'.repeat(131073));
  assert.equal(a.closed(), 1);
  assert.equal(b.closed(), 1);
  assert.equal(relay.snapshot().rejected, 2);
});

test('R17 fifth subscription rejects and releases previous four', () => {
  const { relay, a } = fixture();
  for (let i = 0; i < 4; i++) a.send(['REQ', String(i), filter()]);
  assert.equal(relay.snapshot().subscriptions, 4);
  a.send(['REQ', '0', filter('beta')]);
  assert.equal(relay.snapshot().subscriptions, 4);
  a.send(['REQ', '4', filter()]);
  assert.equal(a.closed(), 1);
  assert.equal(relay.snapshot().subscriptions, 0);
});

test('R18 third peer cannot evict current subscriptions', () => {
  const { relay, a, b, c } = fixture();
  a.send(['REQ', 'a', filter()]);
  b.send(['REQ', 'b', filter()]);
  c.send(['REQ', 'c', filter()]);
  assert.equal(c.closed(), 1);
  assert.equal(relay.snapshot().peers, 2);
  assert.equal(relay.snapshot().subscriptions, 2);
});

test('R19 event cap stops further delivery', () => {
  const { relay, a } = fixture();
  const value = event();
  for (let i = 0; i < 4096; i++) a.send(['EVENT', value]);
  assert.equal(relay.snapshot().events, 4096);
  a.send(['EVENT', value]);
  assert.equal(a.closed(), 1);
  assert.equal(a.sent.length, 4096);
  assert.equal(relay.snapshot().events, 4096);
});

test('R20 failed recipient send releases only that peer', () => {
  const { relay, a, b } = fixture();
  b.send(['REQ', 'b', filter()]);
  b.failSend();
  const value = event();
  a.send(['EVENT', value]);
  assert.deepEqual(a.sent, [['OK', value.id, true, '']]);
  assert.equal(b.closed(), 1);
  assert.equal(relay.snapshot().sendFailures, 1);
  assert.equal(relay.snapshot().subscriptions, 0);
});

test('R21 stop releases all subscriptions and denies late commands', () => {
  const { relay, a, b, c } = fixture();
  a.send(['REQ', 'a', filter()]);
  b.send(['REQ', 'b', filter()]);
  relay.stop();
  relay.stop();
  c.send(['REQ', 'c', filter()]);
  assert.deepEqual([a.closed(), b.closed(), c.closed()], [1, 1, 1]);
  assert.equal(relay.snapshot().peers, 0);
  assert.equal(relay.snapshot().subscriptions, 0);
  assert.equal(relay.snapshot().topics, 0);
});
