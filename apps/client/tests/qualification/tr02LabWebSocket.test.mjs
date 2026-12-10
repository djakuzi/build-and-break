// TR02.4 independent literal controls; no SDK import or public network.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { once } from 'node:events';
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
  const lease = attachLabWebSocket(
    server,
    (peer, text) => {
      messages.push(text);
      assert.equal(peer.sendText('ok'), true);
    },
    () => disconnected++,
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
    client.write(Buffer.from('88820000000003e8', 'hex'));
    await closed;
    assert.deepEqual(Buffer.concat(chunks), Buffer.from('880203e8', 'hex'));
  } finally {
    client.destroy();
    lease.stop();
    await new Promise((resolve) => server.close(resolve));
  }
  assert.equal(disconnected, 1);
  assert.deepEqual(lease.snapshot(), { sockets: 0, rejected: 0, protocolErrors: 0 });
});
