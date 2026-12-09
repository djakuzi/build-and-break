// DC07.7A — synchronous neutral byte boundary; ownership is a caller premise.
export type tUtf8Fault = 'invalidBytes' | 'oversize' | 'malformedUTF8' | 'malformedJSON';

export type tUtf8Result =
  | { readonly kind: 'ok'; readonly text: string }
  | { readonly kind: 'rejected'; readonly reason: tUtf8Fault };

function reject(reason: tUtf8Fault): tUtf8Result {
  return Object.freeze({ kind: 'rejected', reason });
}

// Read native slots rather than potentially shadowed instance properties.
// Accept only the ordinary same-realm Uint8Array/ArrayBuffer contract.
function ownedSpan(input: unknown): Uint8Array | undefined {
  if (
    !(input instanceof Uint8Array) ||
    Object.getPrototypeOf(input) !== Uint8Array.prototype
  )
    return undefined;
  try {
    const prototype: object = Object.getPrototypeOf(Uint8Array.prototype) as object;
    const slot = (key: string): unknown => {
      const getter = Object.getOwnPropertyDescriptor(prototype, key)?.get;
      if (!getter) throw Error('Missing byte view intrinsic');
      return Reflect.apply(getter, input, []);
    };
    const buffer = slot('buffer');
    if (
      !(buffer instanceof ArrayBuffer) ||
      Object.getPrototypeOf(buffer) !== ArrayBuffer.prototype
    )
      return undefined;
    const resizable = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, 'resizable')?.get;
    if (resizable && Reflect.apply(resizable, buffer, []) !== false) return undefined;
    const offset = slot('byteOffset');
    const length = slot('byteLength');
    if (typeof offset !== 'number' || typeof length !== 'number') return undefined;
    // Constructing even an empty view detects a detached buffer. No byte copy.
    return new Uint8Array(buffer, offset, length);
  } catch {
    return undefined;
  }
}

export function validateUtf8(input: unknown, rawCap: number): tUtf8Result {
  if (!Number.isSafeInteger(rawCap) || rawCap < 1 || rawCap > 8180)
    throw Error('Invalid trusted JSON byte cap');
  const bytes = ownedSpan(input);
  if (!bytes) return reject('invalidBytes');
  if (bytes.byteLength > rawCap) return reject('oversize');
  if (bytes.byteLength === 0) return reject('malformedJSON');
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf)
    return reject('malformedUTF8');
  try {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    return Object.freeze({ kind: 'ok', text });
  } catch {
    return reject('malformedUTF8');
  }
}
