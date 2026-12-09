// DC07.7H — independent literal oracles and qualification-only capabilities.
import fc from 'fast-check';
import { parseBoundedJson } from '../../src/core/lib/json/parseBoundedJson.ts';
import { createEnabledRegistry } from '../../src/match/protocol/registry/createEnabledRegistry.ts';
import {
  decodeCommandStatusRequest,
  decodeCommandStatus,
} from '../../src/match/protocol/schemas/commandResult.schema.ts';

export const MAX = 9007199254740991;
export const PROFILE = 'thin-status-qualification';
export const PURPOSE = 'qualification-only';

// Independent inventory from DC01 (not imported from the implemented registry).
export const RESERVED_ORACLE = [
  [101, 'JoinHello', 'G→S', 'B0', 'control', 2048, 'outer', 'json'],
  [102, 'JoinChallenge', 'S→G', 'B1', 'control', 2048, 'outer', 'json'],
  [103, 'JoinResponse', 'G→S', 'B1', 'control', 2048, 'outer', 'json'],
  [104, 'AdmissionPrepared', 'S→G', 'B1', 'control', 2048, 'outer', 'json'],
  [105, 'AdmissionAccept', 'G→S', 'B1', 'control', 2048, 'outer', 'json'],
  [106, 'AdmissionCommitted', 'S→G', 'B1', 'control', 2048, 'outer', 'json'],
  [107, 'AdmissionObserved', 'G→S', 'B1', 'control', 2048, 'outer', 'json'],
  [108, 'AdmissionStatusRequest', 'G→S', 'B1', 'control', 2048, 'outer', 'json'],
  [109, 'AdmissionStatus', 'S→G', 'B1', 'control', 2048, 'outer', 'json'],
  [110, 'AdmissionRejected', 'S→G', 'B0/B1', 'control', 2048, 'outer', 'json'],
  [111, 'AdmissionCancel', 'G→S', 'B0/B1', 'control', 2048, 'outer', 'json'],
  [201, 'LobbySnapshot', 'S→G', 'L', 'state', 4096, 'conditional', 'json'],
  [202, 'LobbyObserved', 'G→S', 'L', 'control', 2048, 'outer', 'json'],
  [203, 'ReadyIntent', 'G→S', 'L', 'critical', 2048, 'outer', 'json'],
  [204, 'LobbyActionResult', 'S→G', 'L', 'critical', 2048, 'outer', 'json'],
  [205, 'LobbyResyncRequest', 'G→S', 'L', 'control', 2048, 'outer', 'json'],
  [206, 'LobbyActionStatusRequest', 'G→S', 'L', 'control', 2048, 'outer', 'json'],
  [301, 'StartPrepare', 'S→P', 'T', 'control', 8192, 'conditional', 'json'],
  [302, 'StartPrepareAccepted', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [303, 'StartPrepared', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [304, 'StartCommitted', 'S→P', 'T', 'control', 2048, 'outer', 'json'],
  [305, 'StartObserved', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [306, 'RunActivated', 'A→P', 'T', 'control', 2048, 'outer', 'json'],
  [307, 'StartStatusRequest', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [308, 'StartStatus', 'S→P', 'T', 'control', 2048, 'outer', 'json'],
  [309, 'StartCancelRequest', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [310, 'StartFailed', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [311, 'StartAborted', 'S→P', 'T', 'control', 2048, 'outer', 'json'],
  [312, 'StartAbortObserved', 'P→S', 'T', 'control', 2048, 'outer', 'json'],
  [401, 'TimeProbe', 'P→A', 'R', 'control', 2048, 'outer', 'json'],
  [402, 'TimeReply', 'A→P', 'R', 'control', 2048, 'outer', 'json'],
  [403, 'TickMapping', 'A→P', 'R', 'control', 2048, 'outer', 'json'],
  [501, 'DiscreteIntent', 'P→A', 'R', 'critical', 8192, 'conditional', 'json'],
  [502, 'ContinuousIntent', 'P→A', 'R', 'continuous', 8192, 'conditional', 'json'],
  [503, 'InputNeutralize', 'P→A', 'R', 'critical', 2048, 'conditional', 'json'],
  [601, 'CommandAdmission', 'A→P', 'R', 'critical', 2048, 'outer', 'json'],
  [602, 'CommandResult', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'],
  [603, 'CommandStatusRequest', 'P→A', 'R', 'control', 2048, 'outer', 'json'],
  [604, 'CommandStatus', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'],
  [605, 'InputStatus', 'A→P', 'R', 'critical', 2048, 'conditional', 'json'],
  [701, 'InitialState', 'A→P', 'T', 'state', 8192, 'conditional', 'json'],
  [702, 'FullSnapshot', 'A→P', 'R', 'state', 8192, 'conditional', 'json'],
  [703, 'DeltaSnapshot', 'A→P', 'R', 'state', 8192, 'conditional', 'json'],
  [704, 'StateObserved', 'P→A', 'T/R', 'control', 2048, 'outer', 'json'],
  [705, 'StateResyncRequest', 'P→A', 'R', 'control', 2048, 'outer', 'json'],
  [801, 'SemanticEvent', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'],
  [802, 'PresentationEvent', 'A→P', 'R', 'state', 8192, 'conditional', 'json'],
  [901, 'TransferManifest', 'X→Y', 'X', 'control', 2048, 'conditional', 'json'],
  [902, 'TransferAccepted', 'Y→X', 'X', 'control', 2048, 'outer', 'json'],
  [903, 'TransferChunk', 'X→Y', 'X', 'bulk', 4096, 'outer', 'rawChunk'],
  [904, 'TransferCompleted', 'Y→X', 'X', 'control', 2048, 'outer', 'json'],
  [905, 'TransferCancel', 'X↔Y', 'X', 'control', 2048, 'outer', 'json'],
  [906, 'TransferStatusRequest', 'X↔Y', 'X', 'control', 2048, 'outer', 'json'],
  [907, 'TransferStatus', 'X↔Y', 'X', 'control', 2048, 'outer', 'json'],
  [908, 'TransferRejected', 'Y→X', 'X', 'control', 2048, 'outer', 'json'],
  [1001, 'ResumeHello', 'G→A', 'Q0', 'control', 2048, 'outer', 'json'],
  [1002, 'ResumeChallenge', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'],
  [1003, 'ResumeProof', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'],
  [1004, 'ResumePrepared', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'],
  [1005, 'ResumeAccept', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'],
  [1006, 'ResumeCommitted', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'],
  [1007, 'ResumeObserved', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'],
  [1008, 'RecoveryReady', 'P→A', 'R', 'control', 2048, 'outer', 'json'],
  [1009, 'RecoveryActivated', 'A→P', 'R', 'control', 2048, 'outer', 'json'],
  [1010, 'RecoveryStatusRequest', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'],
  [1011, 'RecoveryStatus', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'],
  [1012, 'RecoveryRejected', 'A→G', 'Q0/Q1', 'control', 2048, 'outer', 'json'],
  [1101, 'SessionClosing', 'S/A→P', 'L/T/R', 'control', 2048, 'outer', 'json'],
  [1102, 'LeaveRequest', 'P→S/A', 'L/T/R', 'control', 2048, 'outer', 'json'],
  [1103, 'RunInterrupted', 'A→P', 'R', 'control', 2048, 'outer', 'json'],
  [1104, 'RunEnded', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'],
  [
    1105,
    'ProtocolRejected',
    'S/A/P→eligible counterpart',
    'L/T/R',
    'control',
    2048,
    'conditional',
    'json',
  ],
];
export const HISTORICAL_IDS = [
  101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 201, 202, 203, 204, 205, 206, 301, 302,
  303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 401, 402, 403, 501, 502, 503, 601, 602, 603,
  604, 701, 702, 703, 704, 705, 801, 802, 901, 902, 903, 904, 905, 906, 907, 908, 1001, 1002, 1003,
  1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1101, 1102, 1103, 1104, 1105,
];

export const IDS = Object.freeze({
  sessionId: 'AAAAAAAAAAAAAAAAAAAAAA',
  runId: 'BBBBBBBBBBBBBBBBBBBBBQ',
  authorityId: 'CCCCCCCCCCCCCCCCCCCCCg',
  requestId: 'DDDDDDDDDDDDDDDDDDDDDw',
});
export const OTHER_ID = 'EEEEEEEEEEEEEEEEEEEEEA';
export const FORBIDDEN = [
  '__proto__',
  'prototype',
  'constructor',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__',
  'hasOwnProperty',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toString',
  'toLocaleString',
  'valueOf',
];
export const NUMERIC_ACCEPTED = [
  '0',
  '1',
  '-1',
  '0.5',
  '1e-7',
  '1e+21',
  '5e-324',
  '9007199254740991',
  '9007199254740992',
];
export const NUMERIC_REJECTED = [
  '-0',
  '1.0',
  '1e0',
  '1E-7',
  '1e-07',
  '1e999',
  '1e-999',
  '9007199254740993',
  '0.10000000000000001',
];

export function check(condition, label = 'assertion failed') {
  if (!condition) throw Error(label);
}

export function equal(actual, expected, label = 'exact value') {
  function compare(a, b) {
    if (Object.is(a, b)) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ak = Reflect.ownKeys(a);
    const bk = Reflect.ownKeys(b);
    if (ak.length !== bk.length || ak.some((key) => !bk.includes(key))) return false;
    return bk.every((key) => {
      const ad = Object.getOwnPropertyDescriptor(a, key);
      const bd = Object.getOwnPropertyDescriptor(b, key);
      return (
        ad &&
        bd &&
        ad.enumerable === bd.enumerable &&
        Object.hasOwn(ad, 'value') &&
        Object.hasOwn(bd, 'value') &&
        compare(ad.value, bd.value)
      );
    });
  }
  check(compare(actual, expected), label);
}

export function frozen(value) {
  if (value === null || typeof value !== 'object') return true;
  return (
    Object.isFrozen(value) &&
    Reflect.ownKeys(value).every((key) => {
      const d = Object.getOwnPropertyDescriptor(value, key);
      return d && Object.hasOwn(d, 'value') && frozen(d.value);
    })
  );
}

export function independent(value, source) {
  if (value === null || source === null || typeof value !== 'object' || typeof source !== 'object')
    return;
  check(value !== source, 'nested source alias');
  for (const key of Reflect.ownKeys(value)) {
    const a = Object.getOwnPropertyDescriptor(value, key);
    const b = Object.getOwnPropertyDescriptor(source, key);
    if (a && b && Object.hasOwn(a, 'value') && Object.hasOwn(b, 'value'))
      independent(a.value, b.value);
  }
}

export function ok(result) {
  check(result.kind === 'ok', 'expected success');
  equal(Reflect.ownKeys(result).sort(), ['kind', 'value']);
  check(Object.isFrozen(result), 'mutable envelope');
  return result.value;
}

export function reject(result, reason) {
  equal(result, { kind: 'rejected', reason }, 'exact rejection');
  check(frozen(result), 'mutable rejection');
}

export function accepted(result, expected) {
  const value = ok(result);
  equal(value, expected);
  check(frozen(value), 'mutable selected data');
  return value;
}

export function throws(action, expected) {
  let caught;
  let didThrow = false;
  try {
    action();
  } catch (error) {
    didThrow = true;
    caught = error;
  }
  check(didThrow, 'expected exception');
  if (typeof expected === 'string') {
    check(caught instanceof Error && caught.message === expected, 'wrong integrity fault');
  } else if (expected !== undefined) {
    check(caught === expected, 'trusted exception identity');
  } else {
    check(caught instanceof Error, 'expected Error');
  }
}

export const utf8 = (text) => new TextEncoder().encode(text);
export const hex = (text) => Uint8Array.from(text.split(' ').map((x) => Number.parseInt(x, 16)));

export function runContext(n = 1) {
  return {
    sessionId: IDS.sessionId,
    connectionGeneration: n,
    runId: IDS.runId,
    authorityId: IDS.authorityId,
  };
}

export function commandRef(n = 1) {
  return { operationOrdinal: n, requestId: IDS.requestId };
}

export function statusBody(messageId = 603, n = 1) {
  const payload = { commandRef: commandRef(n) };
  if (messageId === 604) payload.evidence = { kind: 'authorityOutcomeUnknown' };
  return { seq: n, context: runContext(n), payload };
}

// Literal compact strings independent of subject object construction.
export const BODY_603_SMALL =
  '{"seq":1,"context":{"sessionId":"AAAAAAAAAAAAAAAAAAAAAA","connectionGeneration":1,"runId":"BBBBBBBBBBBBBBBBBBBBBQ","authorityId":"CCCCCCCCCCCCCCCCCCCCCg"},"payload":{"commandRef":{"operationOrdinal":1,"requestId":"DDDDDDDDDDDDDDDDDDDDDw"}}}';
export const BODY_603_MAX =
  '{"seq":9007199254740991,"context":{"sessionId":"AAAAAAAAAAAAAAAAAAAAAA","connectionGeneration":9007199254740991,"runId":"BBBBBBBBBBBBBBBBBBBBBQ","authorityId":"CCCCCCCCCCCCCCCCCCCCCg"},"payload":{"commandRef":{"operationOrdinal":9007199254740991,"requestId":"DDDDDDDDDDDDDDDDDDDDDw"}}}';
export const BODY_604_SMALL =
  '{"seq":1,"context":{"sessionId":"AAAAAAAAAAAAAAAAAAAAAA","connectionGeneration":1,"runId":"BBBBBBBBBBBBBBBBBBBBBQ","authorityId":"CCCCCCCCCCCCCCCCCCCCCg"},"payload":{"commandRef":{"operationOrdinal":1,"requestId":"DDDDDDDDDDDDDDDDDDDDDw"},"evidence":{"kind":"authorityOutcomeUnknown"}}}';
export const BODY_604_MAX =
  '{"seq":9007199254740991,"context":{"sessionId":"AAAAAAAAAAAAAAAAAAAAAA","connectionGeneration":9007199254740991,"runId":"BBBBBBBBBBBBBBBBBBBBBQ","authorityId":"CCCCCCCCCCCCCCCCCCCCCg"},"payload":{"commandRef":{"operationOrdinal":9007199254740991,"requestId":"DDDDDDDDDDDDDDDDDDDDDw"},"evidence":{"kind":"authorityOutcomeUnknown"}}}';

export const BODY_VECTORS = [
  [603, 1, BODY_603_SMALL, 240, 252, 74, '52 50 01 01 02 5b 00 00 00 00 00 f0'],
  [603, MAX, BODY_603_MAX, 285, 297, 89, '52 50 01 01 02 5b 00 00 00 00 01 1d'],
  [604, 1, BODY_604_SMALL, 286, 298, 120, '52 50 01 01 02 5c 00 00 00 00 01 1e'],
  [604, MAX, BODY_604_MAX, 331, 343, 135, '52 50 01 01 02 5c 00 00 00 00 01 4b'],
];

export function literalBody(id, n = 1) {
  const entry = BODY_VECTORS.find((v) => v[0] === id && v[1] === n);
  check(entry !== undefined, 'unknown fixture body');
  return entry[2];
}

// Independent header arithmetic, deliberately capable of malformed vectors.
export function makeFrame(id, body, declared = undefined) {
  const source = typeof body === 'string' ? utf8(body) : body;
  const length = declared === undefined ? source.byteLength : declared;
  const bytes = new Uint8Array(12 + source.byteLength);
  bytes.set([
    0x52,
    0x50,
    1,
    1,
    Math.floor(id / 256) % 256,
    id % 256,
    0,
    0,
    Math.floor(length / 16777216) % 256,
    Math.floor(length / 65536) % 256,
    Math.floor(length / 256) % 256,
    length % 256,
  ]);
  bytes.set(source, 12);
  return bytes;
}

export function literalFrame(id, n = 1) {
  const entry = BODY_VECTORS.find((v) => v[0] === id && v[1] === n);
  check(entry !== undefined, 'unknown fixture frame');
  const bytes = new Uint8Array(entry[4]);
  bytes.set(hex(entry[6]));
  bytes.set(utf8(entry[2]), 12);
  return bytes;
}

export function structuralFrame(headerHex, length) {
  const bytes = new Uint8Array(12 + length);
  bytes.set(hex(headerHex));
  return bytes;
}

export function routeFor(id = 603, n = 1, changes = {}) {
  return {
    direction: id === 603 ? 'P→A' : 'A→P',
    phase: 'active',
    activeVerified: true,
    routeCap: 8192,
    context: runContext(n),
    commandRef: commandRef(n),
    ...changes,
  };
}

const key603 = () => ({ messageId: 603, variant: 'status-request', schemaRevision: 1 });
const key604 = () => ({ messageId: 604, variant: 'authority-outcome-unknown', schemaRevision: 1 });
const key601 = () => ({ messageId: 601, variant: 'external-queued', schemaRevision: 1 });
const receiptNone = () => ({ kind: 'none' });
const receiptMax = () => ({ kind: 'statusDetail', frameBytes: 343, detailBytes: 135 });

export function independentPlan(includeOptional = true) {
  const requirements = [
    {
      ...key603(),
      descriptorRevision: 1,
      required: true,
      dependencies: [key604()],
      receipt: receiptNone(),
    },
    { ...key604(), descriptorRevision: 1, required: true, dependencies: [], receipt: receiptMax() },
  ];
  if (includeOptional)
    requirements.push({
      ...key601(),
      descriptorRevision: 1,
      required: false,
      dependencies: [],
      receipt: receiptNone(),
    });
  return { purpose: PURPOSE, profileId: PROFILE, profileRevision: 1, requirements };
}

// Evidence generated only after direct independent checks of the actual
// fixture-bound callables. Never an actual Game owner authorization proof.
function verifyFixtureCapabilities(descriptor) {
  const id = descriptor.messageId;
  const expected = JSON.parse(literalBody(id, MAX));
  const decoded = accepted(descriptor.decode(expected), statusBody(id, MAX));
  independent(decoded, expected);
  const bytes = utf8(JSON.stringify(decoded)).byteLength;
  equal(bytes, id === 603 ? 285 : 331);
  equal(utf8(JSON.stringify(decoded.payload)).byteLength, id === 603 ? 89 : 135);
  reject(descriptor.decode({ ...expected, extra: true }), 'schemaMismatch');
  const route = routeFor(id, MAX);
  equal(descriptor.phase(undefined, route), true);
  equal(descriptor.phase(undefined, { ...route, phase: 'recovering' }), false);
  equal(descriptor.scope(decoded, route), true);
  equal(descriptor.scope(decoded, { ...route, commandRef: commandRef(1) }), false);
  equal(descriptor.owner(decoded, route), true);
  equal(descriptor.owner(decoded, { ...route, activeVerified: false }), false);
  descriptor.handle(decoded, route);
  return id === 604
    ? { kind: 'statusDetail', frameBytes: bytes + 12, detailBytes: 135 }
    : receiptNone();
}

export function registryFixture(includeOptional = true) {
  const trace = [];
  const handled = [];
  const decisions = {};
  const sentinel = Error('trusted fixture sentinel');
  function choose(name, fallback) {
    if (!Object.hasOwn(decisions, name)) return fallback;
    if (decisions[name] === sentinel) throw sentinel;
    return decisions[name];
  }
  function descriptor(id) {
    const schema = id === 603 ? decodeCommandStatusRequest : decodeCommandStatus;
    return {
      ...(id === 603 ? key603() : key604()),
      descriptorRevision: 1,
      profileId: PROFILE,
      profileRevision: 1,
      direction: id === 603 ? 'P→A' : 'A→P',
      context: 'R',
      trafficClass: id === 603 ? 'control' : 'critical',
      maxEncodedBytes: id === 603 ? 2048 : 8192,
      dependencies: id === 603 ? [key604()] : [],
      decode(value) {
        trace.push('decode:' + id);
        return schema(value);
      },
      phase(value, route) {
        trace.push('phase:' + id);
        check(value === undefined, 'phase read body before parse');
        return choose('phase', route.phase === 'active' && route.activeVerified === true);
      },
      scope(value, route) {
        trace.push('scope:' + id);
        check(frozen(value), 'scope received mutable DTO');
        return choose(
          'scope',
          value.payload.commandRef.operationOrdinal === route.commandRef.operationOrdinal &&
            value.payload.commandRef.requestId === route.commandRef.requestId,
        );
      },
      owner(value, route) {
        trace.push('owner:' + id);
        check(frozen(value), 'owner received mutable DTO');
        return choose('owner', route.activeVerified === true);
      },
      handle(value, route) {
        trace.push('handle:' + id);
        check(frozen(value), 'handler received mutable DTO');
        handled.push({ value, route });
      },
    };
  }
  const descriptors = [descriptor(603), descriptor(604)];
  const evidence = descriptors.map((d) => {
    const receipt = verifyFixtureCapabilities(d);
    return {
      messageId: d.messageId,
      variant: d.variant,
      schemaRevision: 1,
      descriptorRevision: 1,
      profileId: PROFILE,
      profileRevision: 1,
      purpose: PURPOSE,
      decode: d.decode,
      phase: d.phase,
      scope: d.scope,
      owner: d.owner,
      handle: d.handle,
      positive: 'PASS',
      negative: 'PASS',
      receipt,
    };
  });
  // Qualification of the fixture itself must have invoked actual handlers.
  equal(handled.length, 2);
  trace.length = 0;
  handled.length = 0;
  const plan = independentPlan(includeOptional);
  const manifest = ok(createEnabledRegistry(plan, descriptors, evidence));
  equal(trace, [], 'registry invoked capability');
  function parse(bytes, profile, cap) {
    trace.push('parse:' + profile + ':' + cap);
    return parseBoundedJson(bytes, profile, cap);
  }
  return { plan, descriptors, evidence, manifest, decisions, trace, handled, sentinel, parse };
}

// Independent bounded generators. No recursive unbounded arbitrary.
const smallString = fc
  .array(fc.constantFrom('a', 'b', '0', '"', '\\', '\n', '😀'), {
    maxLength: 8,
  })
  .map((chars) => chars.join(''));
const scalar = fc.oneof(
  fc.constant(null),
  fc.boolean(),
  fc.integer({ min: -100000, max: 100000 }),
  fc.constantFrom(0.5, 1e-7, 1e21, 5e-324),
  smallString,
);
const safeKey = fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h');
const collection = (child) =>
  fc.oneof(
    scalar,
    fc.array(child, { maxLength: 8 }),
    fc.dictionary(safeKey, child, { maxKeys: 8 }),
  );
const depth1 = collection(scalar);
const depth2 = collection(depth1);
const depth3 = collection(depth2);
export const validArbitrary = collection(depth3).filter(
  (value) => utf8(JSON.stringify(value)).length <= 512,
);
export const numberArbitrary = fc.oneof(
  fc.integer({ min: -1000000, max: 1000000 }),
  fc.constantFrom(0, 0.125, -0.5, 1e-7, 1e21, 5e-324, MAX),
);
export const mutationArbitrary = fc.integer({ min: 0, max: 31 });
export const frameMutationArbitrary = fc.record({
  size: fc.integer({ min: 1, max: 128 }),
  choice: fc.integer({ min: 0, max: 3 }),
});

export function property(arbitrary, seed, test, numRuns = 100) {
  fc.assert(
    fc.property(arbitrary, (value) => {
      test(value);
      return true;
    }),
    { seed, numRuns, endOnFailure: true },
  );
}

export function independentCounts(value) {
  let nodes = 0;
  let maxDepth = 0;
  function walk(item, depth) {
    nodes++;
    if (item === null || typeof item !== 'object') return;
    maxDepth = Math.max(maxDepth, depth + 1);
    if (Array.isArray(item)) {
      for (const child of item) walk(child, depth + 1);
    } else {
      for (const key of Object.keys(item)) {
        nodes++;
        walk(item[key], depth + 1);
      }
    }
  }
  walk(value, 0);
  return { nodes, maxDepth };
}
