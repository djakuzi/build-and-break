// TR02.4 / LAB04–05: lab-only RFC6455 text subset. No SDK or external endpoints.
import { createHash } from 'node:crypto';
import { TextDecoder } from 'node:util';

const maxMessage = 128 * 1024;
const maxBuffer = maxMessage + 14;
const guid = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function frame(opcode, payload) {
  const size = payload.length;
  const header = Buffer.alloc(size < 126 ? 2 : size <= 65535 ? 4 : 10);
  header[0] = 0x80 | opcode;
  header[1] = size < 126 ? size : size <= 65535 ? 126 : 127;
  if (header.length === 4) header.writeUInt16BE(size, 2);
  if (header.length === 10) header.writeBigUInt64BE(BigInt(size), 2);
  return Buffer.concat([header, payload]);
}

function closePayload(code) {
  const value = Buffer.alloc(2);
  value.writeUInt16BE(code);
  return value;
}

function validClose(payload) {
  if (payload.length === 0) return true;
  if (payload.length === 1) return false;
  const code = payload.readUInt16BE();
  if (
    !(
      (code >= 1000 && code <= 1014 && ![1004, 1005, 1006].includes(code)) ||
      (code >= 3000 && code <= 4999)
    )
  )
    return false;
  decoder.decode(payload.subarray(2));
  return true;
}

// One complete unfragmented text frame or control frame. Fragmentation, binary,
// RSV/extensions and noncanonical lengths are explicitly outside this fixture.
export function readLabFrame(bytes) {
  if (bytes.length < 2) return null;
  const opcode = bytes[0] & 15;
  if ((bytes[0] & 0xf0) !== 0x80 || ![1, 8, 9, 10].includes(opcode))
    throw new Error('FRAME_OPCODE');
  if (!(bytes[1] & 128)) throw new Error('FRAME_MASK');
  let length = bytes[1] & 127;
  let offset = 2;
  if (opcode >= 8 && length > 125) throw new Error('FRAME_CONTROL_LENGTH');
  if (length === 126) {
    if (bytes.length < 4) return null;
    length = bytes.readUInt16BE(2);
    if (length < 126) throw new Error('FRAME_LENGTH');
    offset = 4;
  } else if (length === 127) {
    if (bytes.length < 10) return null;
    const wide = bytes.readBigUInt64BE(2);
    if (wide < 65536n || wide > BigInt(maxMessage)) throw new Error('FRAME_LENGTH');
    length = Number(wide);
    offset = 10;
  }
  if (length > maxMessage) throw new Error('FRAME_LENGTH');
  const end = offset + 4 + length;
  if (bytes.length < end) return null;
  const payload = Buffer.alloc(length);
  for (let i = 0; i < length; i++) payload[i] = bytes[offset + 4 + i] ^ bytes[offset + (i % 4)];
  const text = opcode === 1 ? decoder.decode(payload) : null;
  if (opcode === 8 && !validClose(payload)) throw new Error('FRAME_CLOSE');
  return { opcode, payload, text, consumed: end };
}

function validUpgrade(request, port) {
  const h = request.headers;
  const key = h['sec-websocket-key'];
  const authority = '127.0.0.1:' + port;
  return (
    request.method === 'GET' &&
    request.url === '/relay' &&
    request.httpVersion === '1.1' &&
    h.host === authority &&
    h.origin === 'http://' + authority &&
    typeof h.upgrade === 'string' &&
    h.upgrade.toLowerCase() === 'websocket' &&
    typeof h.connection === 'string' &&
    h.connection
      .toLowerCase()
      .split(',')
      .some((item) => item.trim() === 'upgrade') &&
    h['sec-websocket-version'] === '13' &&
    typeof key === 'string' &&
    /^[A-Za-z0-9+/]{22}==$/.test(key) &&
    Buffer.from(key, 'base64').toString('base64') === key &&
    h['sec-websocket-protocol'] === undefined
  );
}

// Attach to a previously bound loopback HTTP server. The owner must close both
// this lease and the HTTP server. No negotiated extensions or subprotocols.
export function attachLabWebSocket(server, onText, onDisconnect = () => {}) {
  const address = server.address();
  if (!address || address.address !== '127.0.0.1' || typeof onText !== 'function')
    throw new Error('LAB_BIND_DENIED');
  const sockets = new Set();
  let stopped = false;
  let stopPromise;
  let rejected = 0;
  let protocolErrors = 0;

  function upgrade(request, socket, head) {
    socket.on('error', () => socket.destroy());
    if (stopped || sockets.size >= 2 || !validUpgrade(request, address.port)) {
      rejected++;
      socket.setTimeout(1000, () => socket.destroy());
      socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\nContent-Length: 0\r\n\r\n', () =>
        socket.destroy(),
      );
      return;
    }
    const accept = createHash('sha1')
      .update(request.headers['sec-websocket-key'] + guid)
      .digest('base64');
    let pending = Buffer.alloc(0);
    let closing = false;
    const write = (opcode, payload) => {
      if (closing || socket.destroyed) return false;
      const encoded = frame(opcode, payload);
      if (socket.writableLength + encoded.length > maxBuffer) {
        closing = true;
        socket.destroy();
        return false;
      }
      socket.write(encoded);
      return true;
    };
    const close = (payload) => {
      if (closing) return;
      write(8, payload);
      closing = true;
      pending = Buffer.alloc(0);
      socket.end();
      socket.setTimeout(1000, () => socket.destroy());
    };
    const peer = Object.freeze({
      sendText(text) {
        if (typeof text !== 'string' || Buffer.byteLength(text) > maxMessage) return false;
        return write(1, Buffer.from(text));
      },
      close() {
        close(closePayload(1000));
      },
    });
    sockets.add(socket);
    socket.once('close', () => {
      sockets.delete(socket);
      pending = Buffer.alloc(0);
      closing = true;
      onDisconnect(peer);
    });
    socket.setTimeout(35000, () => socket.destroy());
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
        accept +
        '\r\n\r\n',
    );

    function receive(chunk) {
      if (closing) return;
      // Bound the retained incomplete input and each admitted input batch.
      if (pending.length + chunk.length > maxBuffer) {
        protocolErrors++;
        close(closePayload(1009));
        return;
      }
      pending = Buffer.concat([pending, chunk]);
      try {
        while (!closing && pending.length) {
          const decoded = readLabFrame(pending);
          if (!decoded) return;
          pending = Buffer.from(pending.subarray(decoded.consumed));
          if (decoded.opcode === 8) close(decoded.payload);
          else if (decoded.opcode === 9) write(10, decoded.payload);
          else if (decoded.opcode === 1) onText(peer, decoded.text);
        }
      } catch {
        protocolErrors++;
        close(closePayload(1002));
      }
    }
    socket.on('data', receive);
    if (head.length) receive(head);
  }

  server.on('upgrade', upgrade);
  return Object.freeze({
    snapshot: () => ({ sockets: sockets.size, rejected, protocolErrors }),
    stop() {
      if (stopPromise) return stopPromise;
      stopped = true;
      // Upgraded sockets are not covered by HTTP server.close(). Observe their
      // actual close events before reporting containment complete.
      stopPromise = Promise.all(
        [...sockets].map((socket) => {
          const closed = new Promise((resolve) => socket.once('close', resolve));
          socket.destroy();
          return closed;
        }),
      ).then(() => undefined);
      // Retain the closed upgrade handler until the owning HTTP server closes.
      return stopPromise;
    },
  });
}
