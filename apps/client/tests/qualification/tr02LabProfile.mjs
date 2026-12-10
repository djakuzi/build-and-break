// TR02.3 / LAB03: closed, test-only configuration. No SDK, browser or network effects.
// Room nonce, invite secret and creator/guest roles are separate attempt-owned inputs.
const profileId = 'tr02-loopback-host-v1';
const appId = 'rivet-paradox:tr02:discovery-v1';
const reject = () => {
  throw new TypeError('TR02_LAB_PROFILE_DENIED');
};

function record(value, keys) {
  if (
    value === null ||
    typeof value !== 'object' ||
    Object.getPrototypeOf(value) !== Object.prototype
  )
    reject();
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || !keys.every((key) => actual.includes(key))) reject();
  const copy = {};
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !descriptor.enumerable || !Object.hasOwn(descriptor, 'value')) reject();
    copy[key] = descriptor.value;
  }
  return copy;
}

function exactArray(value, expected) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) reject();
  const keys = Reflect.ownKeys(value);
  if (keys.length !== expected.length + 1 || value.length !== expected.length) reject();
  for (let i = 0; i < expected.length; i++) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(i));
    if (
      !descriptor ||
      !descriptor.enumerable ||
      !Object.hasOwn(descriptor, 'value') ||
      descriptor.value !== expected[i]
    )
      reject();
  }
}

function relayUrl(port) {
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) reject();
  return `ws://127.0.0.1:${port}/relay`;
}

// Only the trusted host's allocated port determines the accepted literal URL.
// Input is an ordinary data record, not a hostile executable Proxy sandbox.
export function validateLabProfile(input, allocatedPort) {
  const url = relayUrl(allocatedPort);
  const value = record(input, [
    'profileId',
    'appId',
    'identity',
    'maxUsers',
    'maxReceiveBytes',
    'trickleIce',
    'relayConfig',
    'rtcConfig',
  ]);
  if (
    value.profileId !== profileId ||
    value.appId !== appId ||
    value.identity !== 'none' ||
    value.maxUsers !== 2 ||
    value.maxReceiveBytes !== 4194304 ||
    value.trickleIce !== true
  )
    reject();
  const relay = record(value.relayConfig, ['urls', 'warnOnRelayFailure']);
  const rtc = record(value.rtcConfig, ['iceServers', 'iceTransportPolicy']);
  if (relay.warnOnRelayFailure !== false || rtc.iceTransportPolicy !== 'all') reject();
  exactArray(relay.urls, [url]);
  exactArray(rtc.iceServers, []);

  // Reconstruct from validated literals; never forward caller-owned objects or arrays.
  return Object.freeze({
    profileId,
    appId,
    identity: 'none',
    maxUsers: 2,
    maxReceiveBytes: 4194304,
    trickleIce: true,
    relayConfig: Object.freeze({ urls: Object.freeze([url]), warnOnRelayFailure: false }),
    rtcConfig: Object.freeze({ iceServers: Object.freeze([]), iceTransportPolicy: 'all' }),
  });
}
