// TR02.4 independent literal controls; no SDK import or public network.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { EventEmitter, once } from 'node:events';
import test from 'node:test';
import { attachLabWebSocket, readLabFrame } from './tr02LabWebSocket.mjs';

const literal = Buffer.from('81850102030469676f686e', 'hex');

test('W01 masked literal text and consumed span', () => {
  const value = readLabFrame(literal);
  assert.equal(value.text, 'hello');
  assert.equal(value.consumed, 11);
  assert.equal(value.opcode, 1);
});

test('W02 every incomplete prefix remains pending', () => {
  for (let n = 0; n < literal.length; n++) assert.equal(readLabFrame(literal.subarray(0, n)), null);
});

test('W03 concatenated frame consumes only first span', () => {
  const value = readLabFrame(Buffer.concat([literal, literal]));
  assert.equal(value.consumed, literal.length);
});

const rejected = [
  ['W04 unmasked', '8100'],
  ['W05 fragmentation', '0180'],
  ['W06 reserved flag', 'c180'],
  ['W07 binary', '8280'],
  ['W08 unknown opcode', '8380'],
  ['W09 noncanonical 16-bit', '81fe007d'],
  ['W10 noncanonical 64-bit', '81ff000000000000ffff'],
  ['W11 over 128 KiB', '81ff0000000000020001'],
  ['W12 extended control', '89fe'],
  ['W13 invalid UTF-8', '818100000000ff'],
  ['W14 one-byte close', '88810000000000'],
  ['W15 reserved close code', '88820000000003ee'],
];
for (const [name, hex] of rejected) {
  test(name, () => assert.throws(() => readLabFrame(Buffer.from(hex, 'hex'))));
}

test('W16 128 KiB boundary', () => {
  const value = Buffer.alloc(14 + 131072, 0);
  value[0] = 0x81;
  value[1] = 0xff;
  value.writeBigUInt64BE(131072n, 2);
  value.fill(65, 14);
  const decoded = readLabFrame(value);
  assert.equal(decoded.text.length, 131072);
  assert.equal(decoded.text, 'A'.repeat(131072));
});

test('W17 actual loopback upgrade, split message, pong and close', { timeout: 5000 }, async () => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  const messages = [];
  let disconnected = 0;
  const events = new EventEmitter();
  const lease = attachLabWebSocket(
    server,
    (peer, text) => {
      messages.push(text);
      assert.equal(peer.sendText('ok'), true);
    },
    () => {
      disconnected++;
      events.emit('disconnect');
    },
  );
  const client = connect(port, '127.0.0.1');
  const chunks = [];
  client.on('data', (chunk) => chunks.push(chunk));
  const readUntil = async (predicate) => {
    while (!predicate(Buffer.concat(chunks))) {
      if (client.destroyed) throw new Error('unexpected close');
      await once(client, 'data');
    }
    return Buffer.concat(chunks);
  };
  try {
    await once(client, 'connect');
    client.write(
      'GET /relay HTTP/1.1\r\nHost: 127.0.0.1:' +
        port +
        '\r\nOrigin: http://127.0.0.1:' +
        port +
        '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n\r\n',
    );
    const upgraded = await readUntil((b) => b.includes('\r\n\r\n'));
    assert.match(upgraded.toString(), /^HTTP\/1\.1 101 Switching Protocols\r\n/);
    assert.match(upgraded.toString(), /Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK\+xOo=/);
    chunks.length = 0;
    client.write(literal.subarray(0, 3));
    client.write(literal.subarray(3));
    assert.deepEqual(await readUntil((b) => b.length >= 4), Buffer.from('81026f6b', 'hex'));
    assert.deepEqual(messages, ['hello']);
    chunks.length = 0;
    client.write(Buffer.from('89810000000041', 'hex'));
    assert.deepEqual(await readUntil((b) => b.length >= 3), Buffer.from('8a0141', 'hex'));
    chunks.length = 0;
    const closed = once(client, 'close');
    const serverClosed = once(events, 'disconnect', { signal: AbortSignal.timeout(2000) });
    client.write(Buffer.from('88820000000003e8', 'hex'));
    await Promise.all([closed, serverClosed]);
    assert.deepEqual(Buffer.concat(chunks), Buffer.from('880203e8', 'hex'));
  } finally {
    client.destroy();
    await lease.stop();
    await new Promise((resolve) => server.close(resolve));
  }
  assert.equal(disconnected, 1);
  assert.deepEqual(lease.snapshot(), { sockets: 0, rejected: 0, protocolErrors: 0 });
});

function request(
  port,
  path = '/relay',
  origin = 'http://127.0.0.1:' + port,
  version = '13',
  key = 'dGhlIHNhbXBsZSBub25jZQ==',
) {
  return (
    'GET ' +
    path +
    ' HTTP/1.1\r\nHost: 127.0.0.1:' +
    port +
    '\r\nOrigin: ' +
    origin +
    '\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: ' +
    version +
    '\r\nSec-WebSocket-Key: ' +
    key +
    '\r\n\r\n'
  );
}

async function withFixture(run) {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  const messages = [];
  let disconnected = 0;
  const lease = attachLabWebSocket(
    server,
    (_peer, text) => messages.push(text),
    () => disconnected++,
  );
  const clients = [];
  async function open(wire = request(port)) {
    const socket = connect(port, '127.0.0.1');
    clients.push(socket);
    socket.setTimeout(2000, () => socket.destroy());
    const chunks = [];
    socket.on('data', (chunk) => chunks.push(chunk));
    const closed = once(socket, 'close');
    await once(socket, 'connect');
    socket.write(wire);
    while (!Buffer.concat(chunks).includes('\r\n\r\n')) {
      await once(socket, 'data', { signal: AbortSignal.timeout(2000) });
    }
    const header = Buffer.concat(chunks).toString();
    chunks.length = 0;
    return { socket, header, closed, chunks };
  }
  try {
    await run({ port, lease, open, messages, disconnected: () => disconnected });
  } finally {
    for (const client of clients) client.destroy();
    await lease.stop();
    await new Promise((resolve) => server.close(resolve));
  }
  assert.equal(lease.snapshot().sockets, 0);
}

const invalidUpgrades = [
  ['W18 wrong origin', (port) => request(port, '/relay', 'http://invalid.example')],
  ['W19 wrong path', (port) => request(port, '/wrong')],
  ['W20 wrong version', (port) => request(port, '/relay', undefined, '12')],
  ['W21 malformed key', (port) => request(port, '/relay', undefined, '13', 'invalid')],
];
for (const [name, wire] of invalidUpgrades) {
  test(name, { timeout: 5000 }, async () => {
    await withFixture(async ({ port, lease, open, messages }) => {
      const client = await open(wire(port));
      await client.closed;
      assert.match(client.header, /^HTTP\/1\.1 400 Bad Request\r\n/);
      assert.deepEqual(messages, []);
      assert.deepEqual(lease.snapshot(), { sockets: 0, rejected: 1, protocolErrors: 0 });
    });
  });
}

test(
  'W22 third connection rejected without evicting current peers',
  { timeout: 5000 },
  async () => {
    await withFixture(async ({ lease, open, messages, disconnected }) => {
      const first = await open();
      const second = await open();
      assert.match(first.header, /^HTTP\/1\.1 101 /);
      assert.match(second.header, /^HTTP\/1\.1 101 /);
      const third = await open();
      await third.closed;
      assert.match(third.header, /^HTTP\/1\.1 400 /);
      assert.deepEqual(lease.snapshot(), { sockets: 2, rejected: 1, protocolErrors: 0 });
      assert.equal(disconnected(), 0);
      assert.deepEqual(messages, []);
    });
  },
);

test('W23 malformed wire frame closes without text delivery', { timeout: 5000 }, async () => {
  await withFixture(async ({ lease, open, messages }) => {
    const client = await open();
    client.socket.write(Buffer.from('8100', 'hex'));
    await client.closed;
    assert.deepEqual(Buffer.concat(client.chunks), Buffer.from('880203ea', 'hex'));
    await lease.stop();
    assert.deepEqual(messages, []);
    assert.deepEqual(lease.snapshot(), { sockets: 0, rejected: 0, protocolErrors: 1 });
  });
});

test(
  'W24 stop awaits both socket closes and rejects further upgrade',
  { timeout: 5000 },
  async () => {
    await withFixture(async ({ lease, open, disconnected }) => {
      const first = await open();
      const second = await open();
      const stopped = lease.stop();
      assert.equal(lease.stop(), stopped);
      await stopped;
      await Promise.all([first.closed, second.closed]);
      assert.equal(disconnected(), 2);
      assert.equal(lease.snapshot().sockets, 0);
      const late = await open();
      await late.closed;
      assert.match(late.header, /^HTTP\/1\.1 400 /);
      assert.deepEqual(lease.snapshot(), { sockets: 0, rejected: 1, protocolErrors: 0 });
    });
  },
);
