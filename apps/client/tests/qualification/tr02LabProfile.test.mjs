// Standalone node --test; excluded from normal Vitest projects. No SDK or sockets.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateLabProfile } from './tr02LabProfile.mjs';

const port = 43127;
const url = 'ws://127.0.0.1:43127/relay';
const fresh = () => ({
  profileId: 'tr02-loopback-host-v1',
  appId: 'rivet-paradox:tr02:discovery-v1',
  identity: 'none',
  maxUsers: 2,
  maxReceiveBytes: 4194304,
  trickleIce: true,
  relayConfig: { urls: [url], warnOnRelayFailure: false },
  rtcConfig: { iceServers: [], iceTransportPolicy: 'all' },
});
const denied = (value, selectedPort = port) =>
  assert.throws(() => validateLabProfile(value, selectedPort), {
    name: 'TypeError',
    message: 'TR02_LAB_PROFILE_DENIED',
  });

test('P01 accepts exact allocated loopback profile', () => {
  const original = fresh();
  assert.deepEqual(validateLabProfile(original, port), original);
});

test('P02 snapshots detached immutable nested values', () => {
  const original = fresh();
  const copy = validateLabProfile(original, port);
  assert.notEqual(copy, original);
  assert.notEqual(copy.relayConfig.urls, original.relayConfig.urls);
  assert.notEqual(copy.rtcConfig.iceServers, original.rtcConfig.iceServers);
  for (const part of [
    copy,
    copy.relayConfig,
    copy.relayConfig.urls,
    copy.rtcConfig,
    copy.rtcConfig.iceServers,
  ])
    assert.equal(Object.isFrozen(part), true);
  original.relayConfig.urls[0] = 'ws://invalid.example/relay';
  original.rtcConfig.iceServers.push({ urls: 'stun:invalid.example' });
  assert.deepEqual(copy, fresh());
});

test('P03 accepts a different explicitly allocated port', () => {
  const input = fresh();
  input.relayConfig.urls = ['ws://127.0.0.1:65535/relay'];
  assert.deepEqual(validateLabProfile(input, 65535), input);
});

const negatives = [
  ['N01 missing profile', () => undefined],
  ['N02 unknown profile', (p) => ({ ...p, profileId: 'unknown' })],
  ['N03 wrong namespace', (p) => ({ ...p, appId: 'prod' })],
  ['N04 persistent identity', (p) => ({ ...p, identity: 'local' })],
  ['N05 endpoint count drift', (p) => ({ ...p, maxUsers: 3 })],
  ['N06 SDK byte cap drift', (p) => ({ ...p, maxReceiveBytes: 4194305 })],
  ['N07 trickle omitted', ({ trickleIce: _value, ...p }) => p],
  ['N08 trickle false', (p) => ({ ...p, trickleIce: false })],
  ['N09 relay omitted', ({ relayConfig: _value, ...p }) => p],
  ['N10 urls omitted', (p) => ({ ...p, relayConfig: { warnOnRelayFailure: false } })],
  ['N11 empty urls', (p) => ({ ...p, relayConfig: { ...p.relayConfig, urls: [] } })],
  ['N12 external URL', (p) => relay(p, ['wss://invalid.example/relay'])],
  ['N13 duplicate URLs', (p) => relay(p, [url, url])],
  ['N14 different port', (p) => relay(p, ['ws://127.0.0.1:43128/relay'])],
  ['N15 localhost alias', (p) => relay(p, ['ws://localhost:43127/relay'])],
  ['N16 credential URL', (p) => relay(p, ['ws://a:b@127.0.0.1:43127/relay'])],
  ['N17 query URL', (p) => relay(p, [url + '?x=1'])],
  ['N18 wrong path', (p) => relay(p, ['ws://127.0.0.1:43127/other'])],
  ['N19 fallback redundancy', (p) => ({ ...p, relayConfig: { ...p.relayConfig, redundancy: 5 } })],
  [
    'N20 warnings enabled',
    (p) => ({ ...p, relayConfig: { ...p.relayConfig, warnOnRelayFailure: true } }),
  ],
  ['N21 rtc omitted', ({ rtcConfig: _value, ...p }) => p],
  ['N22 ICE omitted', (p) => ({ ...p, rtcConfig: { iceTransportPolicy: 'all' } })],
  ['N23 STUN configured', (p) => ice(p, [{ urls: 'stun:invalid.example' }])],
  ['N24 TURN configured', (p) => ice(p, [{ urls: 'turn:invalid.example' }])],
  ['N25 TURN override', (p) => ({ ...p, turnConfig: [] })],
  ['N26 native override', (p) => ({ ...p, rtcPolyfill: null })],
  [
    'N27 relay only policy',
    (p) => ({ ...p, rtcConfig: { ...p.rtcConfig, iceTransportPolicy: 'relay' } }),
  ],
  [
    'N28 extra RTC field',
    (p) => ({ ...p, rtcConfig: { ...p.rtcConfig, iceCandidatePoolSize: 1 } }),
  ],
  ['N29 scale plugin', (p) => ({ ...p, use: [] })],
  ['N30 inherited profile', (p) => Object.create(p)],
  ['N31 symbol key', (p) => ({ ...p, [Symbol('extra')]: true })],
  ['N32 sparse URL array', (p) => relay(p, Array(1))],
  ['N33 extra array property', (p) => relay(p, Object.assign([url], { extra: true }))],
  ['N34 wrong type cap', (p) => ({ ...p, maxUsers: '2' })],
  ['N35 passive mode', (p) => ({ ...p, passive: true })],
  ['N36 invite secret in profile', (p) => ({ ...p, password: 'synthetic' })],
];

function relay(p, urls) {
  return { ...p, relayConfig: { ...p.relayConfig, urls } };
}
function ice(p, iceServers) {
  return { ...p, rtcConfig: { ...p.rtcConfig, iceServers } };
}

for (const [name, mutate] of negatives) test(name, () => denied(mutate(fresh())));

test('N37 rejects accessor without invoking it', () => {
  let calls = 0;
  const input = fresh();
  Object.defineProperty(input.relayConfig, 'urls', {
    enumerable: true,
    get() {
      calls++;
      return [url];
    },
  });
  denied(input);
  assert.equal(calls, 0);
});

test('N38 rejects array accessor without invoking it', () => {
  let calls = 0;
  const urls = [url];
  Object.defineProperty(urls, '0', {
    enumerable: true,
    get() {
      calls++;
      return url;
    },
  });
  denied(relay(fresh(), urls));
  assert.equal(calls, 0);
});

test('N39 rejects invalid trusted port values', () => {
  for (const bad of [0, -1, 65536, 1.5, '43127', null, NaN, Infinity]) denied(fresh(), bad);
});
