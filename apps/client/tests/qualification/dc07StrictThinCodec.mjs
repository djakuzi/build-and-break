// DC07.6 ordered C001–C176 qualification register, populated in scoped packets.
// C001–C176: complete frozen private strict thin codec qualification register.
import { validateUtf8 } from '../../src/core/lib/json/validateUtf8.ts';
import { preflightJson } from '../../src/core/lib/json/preflightJson.ts';
import { parseBoundedJson } from '../../src/core/lib/json/parseBoundedJson.ts';
import {
  isPositiveSafeInteger,
  isCanonicalProtocolId,
  decodeCommandStatusRequest,
  decodeCommandStatus,
  decodeSelectedStatus,
} from '../../src/match/protocol/schemas/commandResult.schema.ts';
import {
  validateProtocolMessage,
  invokeQualifiedStatus,
} from '../../src/match/protocol/validation/validateProtocolMessage.ts';
import { encodeFrame, measureStatusDetail } from '../../src/match/protocol/codec/encodeFrame.ts';
import { decodeFrameHeader } from '../../src/match/protocol/codec/decodeFrameHeader.ts';
import { decodeFrame } from '../../src/match/protocol/codec/decodeFrame.ts';
import {
  reservedMessages,
  readReservedMessage,
} from '../../src/match/protocol/registry/messageIds.const.ts';
import {
  createEnabledRegistry,
  fitsStatusDetail,
} from '../../src/match/protocol/registry/createEnabledRegistry.ts';
import {
  RESERVED_ORACLE,
  HISTORICAL_IDS,
  PROFILE,
  PURPOSE,
  registryFixture,
  check,
  equal,
  frozen,
  independent,
  ok,
  reject,
  throws,
  structuralFrame,
  makeFrame,
  literalFrame,
  routeFor,
  statusBody,
  utf8,
  independentCounts,
  FORBIDDEN,
  NUMERIC_ACCEPTED,
  NUMERIC_REJECTED,
  property,
  validArbitrary,
  numberArbitrary,
  mutationArbitrary,
  frameMutationArbitrary,
  MAX,
  OTHER_ID,
  BODY_VECTORS,
  literalBody,
  hex,
  accepted,
} from './dc07StrictThinCodecFixture.mjs';

const cases = [];
function scenario(id, name, test) {
  cases.push({ id, name, test });
}
const key604 = () => ({ messageId: 604, variant: 'authority-outcome-unknown', schemaRevision: 1 });
const key603 = () => ({ messageId: 603, variant: 'status-request', schemaRevision: 1 });
const key601 = () => ({ messageId: 601, variant: 'external-queued', schemaRevision: 1 });
const build = (f) => createEnabledRegistry(f.plan, f.descriptors, f.evidence);
const row = (x) => [
  x.messageId,
  x.name,
  x.direction,
  x.context,
  x.trafficClass,
  x.maxEncodedBytes,
  x.sourceTag,
  x.bodyKind,
];
function bad(change) {
  const f = registryFixture();
  const previous = f.manifest;
  const before = JSON.stringify(previous);
  change(f);
  reject(build(f), 'invalidRegistry');
  equal(f.trace, []);
  equal(f.handled, []);
  equal(JSON.stringify(previous), before);
  check(frozen(previous));
}
function requirement(f, id) {
  const item = f.plan.requirements.find((x) => x.messageId === id);
  check(item !== undefined, 'fixture requirement missing');
  return item;
}

scenario('C001', 'canonical reservation identity and name inventory', () => {
  equal(
    reservedMessages.map((x) => [x.messageId, x.name]),
    RESERVED_ORACLE.map((x) => x.slice(0, 2)),
  );
  equal(reservedMessages.length, 72);
  equal(new Set(reservedMessages.map((x) => x.messageId)).size, 72);
  equal(new Set(reservedMessages.map((x) => x.name)).size, 72);
});
scenario('C002', 'all reserved metadata agrees with independent DC01 inventory', () => {
  equal(reservedMessages.map(row), RESERVED_ORACLE);
  for (const expected of RESERVED_ORACLE) {
    const actual = readReservedMessage(expected[0]);
    check(actual !== undefined);
    equal(row(actual), expected);
  }
});
scenario('C003', 'canonical frame caps and conditional count', () => {
  equal(
    [2048, 4096, 8192].map(
      (cap) => reservedMessages.filter((x) => x.maxEncodedBytes === cap).length,
    ),
    [59, 2, 11],
  );
  equal(reservedMessages.filter((x) => x.sourceTag === 'conditional').length, 16);
});
scenario('C004', 'reservation metadata deeply frozen', () => {
  check(frozen(reservedMessages));
  throws(() => {
    reservedMessages[0].name = 'changed';
  });
  throws(() => {
    reservedMessages.push({});
  });
  equal(reservedMessages.map(row), RESERVED_ORACLE);
});
scenario('C005', 'unknown reservation IDs never coerced', () => {
  for (const id of [
    0,
    -1,
    100,
    112,
    600,
    606,
    65535,
    '603',
    null,
    undefined,
    NaN,
    Infinity,
    603.5,
    {},
  ])
    equal(readReservedMessage(id), undefined);
});
scenario('C006', 'raw chunk reservation is uniquely distinct', () => {
  equal(
    reservedMessages.filter((x) => x.bodyKind === 'rawChunk').map((x) => x.messageId),
    [903],
  );
  equal(row(readReservedMessage(903)), [
    903,
    'TransferChunk',
    'X→Y',
    'X',
    'bulk',
    4096,
    'outer',
    'rawChunk',
  ]);
});
scenario('C007', 'historical 71 identities preserved and 605 sole addition', () => {
  equal(HISTORICAL_IDS.length, 71);
  equal(
    reservedMessages.map((x) => x.messageId).filter((id) => !HISTORICAL_IDS.includes(id)),
    [605],
  );
  equal(
    reservedMessages.map((x) => x.messageId).filter((id) => id !== 605),
    HISTORICAL_IDS,
  );
});
scenario('C008', 'reservation does not grant enabled authority', () => {
  for (const item of reservedMessages) {
    equal(Object.keys(item).sort(), [
      'bodyKind',
      'context',
      'direction',
      'maxEncodedBytes',
      'messageId',
      'name',
      'sourceTag',
      'trafficClass',
    ]);
  }
  const f = registryFixture();
  equal(
    f.manifest.enabled.map((x) => x.messageId),
    [603, 604],
  );
  equal(f.manifest.purpose, PURPOSE);
  equal(f.trace, []);
});
scenario('C009', 'required pair composes exact sorted private candidate', () => {
  const f = registryFixture(false);
  const manifest = ok(build(f));
  equal(Object.keys(manifest).sort(), [
    'disabled',
    'enabled',
    'profileId',
    'profileRevision',
    'purpose',
  ]);
  equal([manifest.purpose, manifest.profileId, manifest.profileRevision], [PURPOSE, PROFILE, 1]);
  equal(
    manifest.enabled.map((x) => [x.messageId, x.variant, x.schemaRevision, x.descriptorRevision]),
    [
      [603, 'status-request', 1, 1],
      [604, 'authority-outcome-unknown', 1, 1],
    ],
  );
  equal(
    manifest.enabled.map((x) => x.dependencies),
    [[key604()], []],
  );
  equal(
    manifest.enabled.map((x) => x.receipt),
    [{ kind: 'none' }, { kind: 'statusDetail', frameBytes: 343, detailBytes: 135 }],
  );
  equal(manifest.disabled, []);
  equal(f.trace, []);
  check(frozen(manifest));
});
scenario('C010', 'optional absent 601 explicitly disabled', () => {
  const f = registryFixture();
  equal(f.manifest.disabled, [key601()]);
  equal(
    f.manifest.enabled.map((x) => x.messageId),
    [603, 604],
  );
  equal(f.trace, []);
});
scenario('C011', 'reordered composition is deterministic', () => {
  const f = registryFixture();
  f.plan.requirements.reverse();
  f.descriptors.reverse();
  f.evidence.reverse();
  const candidate = ok(build(f));
  equal(candidate, f.manifest);
  check(candidate !== f.manifest);
  equal(f.trace, []);
});
scenario('C012', 'manifest copies metadata and preserves callable identities', () => {
  const f = registryFixture();
  for (const selected of f.manifest.enabled) {
    const original = f.descriptors.find((x) => x.messageId === selected.messageId);
    independent(selected, original);
    for (const name of ['decode', 'scope', 'owner', 'phase', 'handle'])
      equal(selected[name], original[name]);
  }
  independent(f.manifest.disabled[0], requirement(f, 601));
  independent(f.manifest.enabled[1].receipt, requirement(f, 604).receipt);
  f.descriptors[0].dependencies[0].schemaRevision = 9;
  requirement(f, 604).receipt.detailBytes = 0;
  equal(f.manifest.enabled[0].dependencies, [key604()]);
  equal(f.manifest.enabled[1].receipt.detailBytes, 135);
  check(frozen(f.manifest));
});
scenario('C013', 'missing required 603 refuses whole candidate', () => {
  bad((f) => {
    f.descriptors.shift();
    f.evidence.shift();
  });
});
scenario('C014', 'missing required 604 refuses whole candidate', () => {
  bad((f) => {
    f.descriptors.pop();
    f.evidence.pop();
  });
});
scenario('C015', 'empty requirement set is not a profile', () => {
  bad((f) => {
    f.plan.requirements = [];
    f.descriptors = [];
    f.evidence = [];
  });
});
scenario('C016', 'wrong purpose profile and requirement dispositions refuse', () => {
  for (const [field, value] of [
    ['purpose', 'live'],
    ['profileId', 'other'],
    ['profileRevision', 2],
  ])
    bad((f) => {
      f.plan[field] = value;
    });
  bad((f) => {
    requirement(f, 603).required = false;
  });
  bad((f) => {
    requirement(f, 601).required = true;
  });
});
scenario('C017', 'missing concrete decoder refuses', () => {
  bad((f) => {
    delete f.descriptors[0].decode;
  });
  bad((f) => {
    f.descriptors[0].decode = null;
  });
});
scenario('C018', 'missing scope predicate refuses', () => {
  bad((f) => {
    delete f.descriptors[0].scope;
  });
});
scenario('C019', 'missing owner predicate refuses', () => {
  bad((f) => {
    delete f.descriptors[0].owner;
  });
});
scenario('C020', 'missing phase predicate refuses', () => {
  bad((f) => {
    delete f.descriptors[0].phase;
  });
});
scenario('C021', 'missing handler refuses', () => {
  bad((f) => {
    delete f.descriptors[0].handle;
  });
});
scenario('C022', 'missing required evidence refuses', () => {
  bad((f) => {
    f.evidence.pop();
  });
  bad((f) => {
    f.evidence = [];
  });
});
scenario('C023', 'stale schema descriptor and profile revisions refuse', () => {
  for (const field of ['schemaRevision', 'descriptorRevision', 'profileRevision']) {
    bad((f) => {
      f.descriptors[0][field] = 2;
    });
    bad((f) => {
      f.evidence[0][field] = 2;
    });
  }
});
scenario('C024', 'different callable identity cannot reuse evidence', () => {
  for (const field of ['decode', 'scope', 'owner', 'phase', 'handle'])
    bad((f) => {
      f.evidence[0][field] = () => {
        throw Error('must not invoke');
      };
    });
});
scenario('C025', 'failed or not-run evidence refuses', () => {
  for (const field of ['positive', 'negative'])
    for (const value of ['FAIL', 'NOT_RUN', undefined])
      bad((f) => {
        f.evidence[0][field] = value;
      });
});
scenario('C026', 'canonical direction context class and cap enforced', () => {
  for (const [field, value] of [
    ['direction', 'A→P'],
    ['context', 'T'],
    ['trafficClass', 'critical'],
    ['maxEncodedBytes', 8192],
  ])
    bad((f) => {
      f.descriptors[0][field] = value;
    });
});
scenario('C027', 'unknown or unselected variant cannot activate', () => {
  bad((f) => {
    f.descriptors[0].variant = 'unknown';
  });
  bad((f) => {
    f.descriptors[0].messageId = 999;
  });
  bad((f) => {
    f.descriptors.push({ ...f.descriptors[0], ...key601() });
  });
});
scenario('C028', 'duplicate requirements descriptors and evidence refuse', () => {
  bad((f) => {
    f.plan.requirements.push(f.plan.requirements[0]);
  });
  bad((f) => {
    f.descriptors.push(f.descriptors[0]);
  });
  bad((f) => {
    f.evidence.push(f.evidence[0]);
  });
});
scenario('C029', 'orphan descriptor or evidence refuses', () => {
  bad((f) => {
    f.plan.requirements = f.plan.requirements.filter((x) => x.messageId !== 603);
  });
  bad((f) => {
    f.evidence.push({ ...f.evidence[0], ...key601() });
  });
});
scenario('C030', 'unknown or contradictory dependency refuses', () => {
  bad((f) => {
    requirement(f, 603).dependencies = [{ ...key604(), messageId: 999 }];
  });
  bad((f) => {
    f.descriptors[0].dependencies = [];
  });
  bad((f) => {
    requirement(f, 603).dependencies = [];
    f.descriptors[0].dependencies = [];
  });
});
scenario('C031', 'required dependency on disabled optional refuses', () => {
  bad((f) => {
    requirement(f, 603).dependencies = [key601()];
    f.descriptors[0].dependencies = [key601()];
  });
});
scenario('C032', 'cycles and repeated dependency edges refuse', () => {
  bad((f) => {
    requirement(f, 604).dependencies = [key603()];
    f.descriptors[1].dependencies = [key603()];
  });
  bad((f) => {
    requirement(f, 603).dependencies = [key604(), key604()];
    f.descriptors[0].dependencies = [key604(), key604()];
  });
});
scenario('C033', 'oversized composition arrays and invalid array shapes refuse', () => {
  bad((f) => {
    f.plan.requirements = Array(73).fill(f.plan.requirements[0]);
  });
  bad((f) => {
    f.descriptors = Array(73).fill(f.descriptors[0]);
  });
  bad((f) => {
    f.evidence = Array(73).fill(f.evidence[0]);
  });
  bad((f) => {
    delete f.descriptors[0];
  });
  bad((f) => {
    f.evidence.extra = true;
  });
});
scenario('C034', 'more than sixteen dependencies refuses before closure', () => {
  bad((f) => {
    requirement(f, 603).dependencies = Array.from({ length: 17 }, key604);
  });
  bad((f) => {
    f.descriptors[0].dependencies = Array.from({ length: 17 }, key604);
  });
});
scenario('C035', 'own-data reflection rejects accessors prototypes symbols and hidden keys', () => {
  let calls = 0;
  bad((f) => {
    Object.defineProperty(f.descriptors[0], 'decode', {
      enumerable: true,
      get() {
        calls++;
        return () => {};
      },
    });
  });
  bad((f) => {
    Object.setPrototypeOf(f.descriptors[0], { inherited: true });
  });
  bad((f) => {
    f.evidence[0][Symbol('hidden')] = true;
  });
  bad((f) => {
    Object.defineProperty(f.plan, 'purpose', { enumerable: false });
  });
  equal(calls, 0);
});
scenario('C036', 'malformed receipt applicability and counts refuse', () => {
  bad((f) => {
    requirement(f, 603).receipt = { kind: 'statusDetail', frameBytes: 252, detailBytes: 74 };
  });
  bad((f) => {
    requirement(f, 604).receipt = { kind: 'none' };
  });
  for (const value of [NaN, Infinity, -1, 0, 1.5, '343', undefined])
    bad((f) => {
      f.evidence[1].receipt.frameBytes = value;
    });
});
scenario('C037', 'synthetic complete frame size bound inclusive', () => {
  for (const cap of [2048, 4096, 8192]) {
    equal(fitsStatusDetail(cap, 0, cap), true);
    equal(fitsStatusDetail(cap + 1, 0, cap), false);
  }
  for (const value of [0, -1, NaN, Infinity, 1.5, '2048'])
    equal(fitsStatusDetail(value, 0, 2048), false);
  equal(fitsStatusDetail(1, 0, 123), false);
});
scenario('C038', 'synthetic logical detail bound inclusive', () => {
  equal(fitsStatusDetail(8192, 2048, 8192), true);
  equal(fitsStatusDetail(8192, 2049, 8192), false);
  for (const value of [-1, -0, NaN, Infinity, 1.5, '135'])
    equal(fitsStatusDetail(343, value, 8192), false);
});
scenario('C039', 'contradictory selected receipt size refuses despite fitting cap', () => {
  bad((f) => {
    f.evidence[1].receipt.frameBytes = 342;
  });
  bad((f) => {
    f.evidence[1].receipt.detailBytes = 134;
  });
  bad((f) => {
    requirement(f, 604).receipt.frameBytes = 344;
    f.evidence[1].receipt.frameBytes = 344;
  });
});
scenario('C040', 'failed candidate invokes no capability and preserves prior manifest', () => {
  bad((f) => {
    f.evidence[1].purpose = 'live';
  });
  const f = registryFixture();
  const previous = f.manifest;
  const priorMetadata = JSON.stringify(previous);
  f.descriptors[0].decode = () => {
    throw f.sentinel;
  };
  reject(build(f), 'invalidRegistry');
  equal(f.trace, []);
  equal(f.handled, []);
  equal(JSON.stringify(previous), priorMetadata);
  check(frozen(previous));
});

// C041–C064: exact structural framing, native span and predecode guards.
function headerGood(input, messageId, bodyLength, bodyKind = 'json', cap = 8192) {
  const result = ok(decodeFrameHeader(input, cap));
  equal(result, { messageId, bodyLength, frameBytes: bodyLength + 12, bodyKind });
  check(frozen(result), 'mutable structural header');
  return result;
}

function frameRejected(input, reason, cap = 8192, route = {}) {
  const f = registryFixture();
  reject(
    decodeFrame(input, routeFor(603, 1, { routeCap: cap, ...route }), f.manifest, f.parse),
    reason,
  );
  equal(f.trace, [], 'early frame failure reached a capability');
  equal(f.handled, []);
}

scenario('C041', 'literal 603 header with 100 body bytes', () => {
  headerGood(structuralFrame('52 50 01 01 02 5b 00 00 00 00 00 64', 100), 603, 100);
});
scenario('C042', 'literal 604 maximum ordinary frame header', () => {
  headerGood(structuralFrame('52 50 01 01 02 5c 00 00 00 00 1f f4', 8180), 604, 8180);
});
scenario('C043', 'literal 603 maximum per-type frame header', () => {
  headerGood(structuralFrame('52 50 01 01 02 5b 00 00 00 00 07 f4', 2036), 603, 2036, 'json', 2048);
});
scenario('C044', 'literal 903 raw chunk structural recognition only', () => {
  const bytes = structuralFrame('52 50 01 01 03 87 00 00 00 00 0e 02', 3586);
  headerGood(bytes, 903, 3586, 'rawChunk', 4096);
  frameRejected(bytes, 'reservedType', 4096);
});
scenario('C045', 'nonzero offset view uses exact span rather than backing length', () => {
  const source = literalFrame(603);
  const backing = new Uint8Array(9000).fill(0xa5);
  backing.set(source, 37);
  const view = new Uint8Array(backing.buffer, 37, source.length);
  headerGood(view, 603, 240, 'json', 2048);
  const f = registryFixture();
  const result = ok(decodeFrame(view, routeFor(603), f.manifest, f.parse));
  equal(result, { messageId: 603, body: statusBody(603) });
  equal(f.trace, ['phase:603', 'parse:ordinary:2036', 'decode:603', 'scope:603', 'owner:603']);
  equal(f.handled, []);
});
scenario('C046', 'prefix suffix and input bytes remain untouched', () => {
  const source = literalFrame(604);
  const backing = new Uint8Array(source.length + 23).fill(0x9b);
  backing.set(source, 7);
  const view = backing.subarray(7, 7 + source.length);
  const snapshot = Array.from(backing);
  const metadata = headerGood(view, 604, 286);
  const f = registryFixture();
  const decoded = ok(decodeFrame(view, routeFor(604), f.manifest, f.parse));
  equal(Array.from(backing), snapshot);
  equal(decoded, { messageId: 604, body: statusBody(604) });
  view.fill(0);
  equal(metadata, { messageId: 604, bodyLength: 286, frameBytes: 298, bodyKind: 'json' });
  equal(decoded, { messageId: 604, body: statusBody(604) });
  check(frozen(decoded));
});
scenario('C047', 'every short complete frame length zero through eleven', () => {
  for (let length = 0; length < 12; length++) {
    const bytes = new Uint8Array(length);
    reject(decodeFrameHeader(bytes, 8192), 'frameTooShort');
    frameRejected(bytes, 'frameTooShort');
  }
});
scenario('C048', 'header-only invalid and one-byte body structurally valid', () => {
  const empty = makeFrame(603, new Uint8Array(0));
  reject(decodeFrameHeader(empty, 2048), 'invalidLength');
  frameRejected(empty, 'invalidLength');
  const minimal = makeFrame(603, '0');
  headerGood(minimal, 603, 1, 'json', 2048);
  const f = registryFixture();
  reject(decodeFrame(minimal, routeFor(603), f.manifest, f.parse), 'schemaMismatch');
  equal(f.trace, ['phase:603', 'parse:ordinary:2036', 'decode:603']);
  equal(f.handled, []);
});
scenario('C049', 'route cap exact equality and one byte over', () => {
  for (const cap of [2048, 4096, 8192]) {
    const exact = makeFrame(604, new Uint8Array(cap - 12));
    headerGood(exact, 604, cap - 12, 'json', cap);
    const over = makeFrame(604, new Uint8Array(cap - 11));
    reject(decodeFrameHeader(over, cap), 'oversize');
    frameRejected(over, 'oversize', cap);
  }
  // Actual span bound wins before malformed magic is inspected.
  reject(decodeFrameHeader(new Uint8Array(2049), 2048), 'oversize');
});
scenario('C050', 'per-type frame cap equality and one byte over', () => {
  for (const [id, cap, kind] of [
    [603, 2048, 'json'],
    [201, 4096, 'json'],
    [903, 4096, 'rawChunk'],
    [604, 8192, 'json'],
  ]) {
    headerGood(makeFrame(id, new Uint8Array(cap - 12)), id, cap - 12, kind);
    const over = makeFrame(id, new Uint8Array(cap - 11));
    reject(decodeFrameHeader(over, 8192), 'oversize');
    frameRejected(over, 'oversize');
  }
});
scenario('C051', 'invalid trusted route cap is an integrity fault', () => {
  for (const cap of [0, -1, 12, 2047, 2049, 8193, NaN, Infinity, '2048', undefined]) {
    throws(() => decodeFrameHeader(literalFrame(603), cap), 'Invalid trusted frame route cap');
    const f = registryFixture();
    throws(
      () =>
        decodeFrame(literalFrame(603), routeFor(603, 1, { routeCap: cap }), f.manifest, f.parse),
      'Invalid trusted frame route cap',
    );
    equal(f.trace, []);
    equal(f.handled, []);
  }
});
scenario('C052', 'invalid and reversed magic reject before body', () => {
  for (const magic of [
    [0, 0x50],
    [0x52, 0],
    [0x50, 0x52],
  ]) {
    const bytes = literalFrame(603);
    bytes.set(magic, 0);
    reject(decodeFrameHeader(bytes, 8192), 'badMagic');
    frameRejected(bytes, 'badMagic');
  }
});
scenario('C053', 'framing version zero future and max reject', () => {
  for (const version of [0, 2, 255]) {
    const bytes = literalFrame(603);
    bytes[2] = version;
    reject(decodeFrameHeader(bytes, 8192), 'unsupportedVersion');
    frameRejected(bytes, 'unsupportedVersion');
  }
});
scenario('C054', 'codec version zero future and max reject', () => {
  for (const version of [0, 2, 255]) {
    const bytes = literalFrame(603);
    bytes[3] = version;
    reject(decodeFrameHeader(bytes, 8192), 'unsupportedVersion');
    frameRejected(bytes, 'unsupportedVersion');
  }
});
scenario('C055', 'any reserved flag bits reject', () => {
  for (const flags of [
    [0, 1],
    [1, 0],
    [255, 255],
  ]) {
    const bytes = literalFrame(603);
    bytes.set(flags, 6);
    reject(decodeFrameHeader(bytes, 8192), 'invalidFlags');
    frameRejected(bytes, 'invalidFlags');
  }
});
scenario('C056', 'declared length zero short long max and wrong endian reject', () => {
  for (const declared of [0, 99, 101, 0xffffffff, 0x64000000]) {
    const bytes = makeFrame(603, new Uint8Array(100), declared);
    reject(decodeFrameHeader(bytes, 8192), 'invalidLength');
    frameRejected(bytes, 'invalidLength');
  }
});
scenario('C057', 'trailing byte and concatenated frame are not a complete unit', () => {
  const first = literalFrame(603);
  const second = literalFrame(604);
  for (const extra of [new Uint8Array([0x20]), second]) {
    const bytes = new Uint8Array(first.length + extra.length);
    bytes.set(first);
    bytes.set(extra, first.length);
    reject(decodeFrameHeader(bytes, 8192), 'invalidLength');
    frameRejected(bytes, 'invalidLength');
  }
});
scenario('C058', 'unknown reserved numeric ID rejects before body', () => {
  for (const id of [0, 100, 606, 999, 65535, 0x5b02]) {
    const bytes = makeFrame(id, '{}');
    reject(decodeFrameHeader(bytes, 8192), 'unsupportedType');
    frameRejected(bytes, 'unsupportedType');
  }
});
scenario('C059', 'known unselected JSON reservations have no selected decode', () => {
  for (const id of [101, 501, 601, 602, 605, 703, 1105]) {
    const bytes = makeFrame(id, '{}');
    headerGood(bytes, id, 2);
    frameRejected(bytes, 'reservedType');
  }
});
scenario('C060', 'raw chunk cannot fall back to generic JSON', () => {
  const bytes = makeFrame(903, '{}');
  headerGood(bytes, 903, 2, 'rawChunk');
  frameRejected(bytes, 'reservedType');
  const invalidBody = makeFrame(903, new Uint8Array([0xff, 0xff]));
  frameRejected(invalidBody, 'reservedType');
});
scenario('C061', 'non-byte views arbitrary objects and subclasses reject', () => {
  const source = literalFrame(603);
  class DerivedBytes extends Uint8Array {}
  for (const input of [
    null,
    undefined,
    603,
    'bytes',
    Array.from(source),
    source.buffer,
    new DataView(source.buffer),
    new Uint16Array(32),
    new Uint8ClampedArray(source),
    new DerivedBytes(source),
    Object.create(Uint8Array.prototype),
  ]) {
    reject(decodeFrameHeader(input, 8192), 'invalidBytes');
    frameRejected(input, 'invalidBytes');
  }
  let reads = 0;
  const impostor = {
    get byteLength() {
      reads++;
      return 252;
    },
    get buffer() {
      reads++;
      return source.buffer;
    },
  };
  frameRejected(impostor, 'invalidBytes');
  equal(reads, 0);
});
scenario('C062', 'shared resizable and detached backing buffers reject', () => {
  // SharedArrayBuffer is not exposed in every browser context. The hosted
  // harness must provide cross-origin isolation for this mandatory case.
  check(typeof SharedArrayBuffer === 'function', 'SharedArrayBuffer unavailable');
  const shared = new Uint8Array(new SharedArrayBuffer(252));
  shared.set(literalFrame(603));
  const resizable = new ArrayBuffer(252, { maxByteLength: 512 });
  check(resizable.resizable === true, 'resizable ArrayBuffer unavailable');
  const tracking = new Uint8Array(resizable);
  const fixed = new Uint8Array(resizable, 0, 252);
  tracking.set(literalFrame(603));
  const detached = literalFrame(603);
  structuredClone(detached.buffer, { transfer: [detached.buffer] });
  equal(detached.byteLength, 0);
  for (const input of [shared, tracking, fixed, detached]) {
    reject(decodeFrameHeader(input, 8192), 'invalidBytes');
    frameRejected(input, 'invalidBytes');
  }
});
scenario('C063', 'truncated subview cannot borrow missing bytes from backing', () => {
  const source = literalFrame(603);
  const backing = new Uint8Array(source.length + 40);
  backing.set(source, 20);
  const shortHeader = backing.subarray(20, 31);
  const shortBody = backing.subarray(20, 20 + source.length - 1);
  reject(decodeFrameHeader(shortHeader, 8192), 'frameTooShort');
  reject(decodeFrameHeader(shortBody, 8192), 'invalidLength');
  frameRejected(shortHeader, 'frameTooShort');
  frameRejected(shortBody, 'invalidLength');
});
scenario('C064', 'route direction phase and selection reject before parse', () => {
  const bytes = literalFrame(603);
  for (const change of [
    { direction: 'A→P' },
    { phase: 'recovering' },
    { phase: 'inactive' },
    { activeVerified: false },
  ]) {
    frameRejected(bytes, 'ineligibleRoute', 8192, change);
  }
  const f = registryFixture();
  f.decisions.phase = false;
  reject(decodeFrame(bytes, routeFor(603), f.manifest, f.parse), 'ineligibleRoute');
  equal(f.trace, ['phase:603']);
  equal(f.handled, []);
  f.trace.length = 0;
  const absent = { ...f.manifest, enabled: f.manifest.enabled.filter((x) => x.messageId !== 603) };
  reject(decodeFrame(bytes, routeFor(603), absent, f.parse), 'reservedType');
  equal(f.trace, []);
  equal(f.handled, []);
});

// C065–C112: actual neutral UTF-8/lexical preflight and native parse boundary.
const jsonCap = (profile) => (profile === 'restricted' ? 2036 : 8180);
function jsonGood(text, expected, profile = 'ordinary', cap = jsonCap(profile)) {
  const bytes = utf8(text);
  const counts = independentCounts(expected);
  const preflight = preflightJson(bytes, profile, cap);
  equal(preflight, { kind: 'ok', text, ...counts });
  check(frozen(preflight), 'mutable preflight');
  equal(ok(parseBoundedJson(bytes, profile, cap)), expected);
}
function jsonBad(input, reason = 'malformedJSON', profile = 'ordinary', cap = jsonCap(profile)) {
  const bytes = typeof input === 'string' ? utf8(input) : input;
  reject(preflightJson(bytes, profile, cap), reason);
  reject(parseBoundedJson(bytes, profile, cap), reason);
}
function utf8Bad(bytes) {
  reject(validateUtf8(bytes, 8180), 'malformedUTF8');
  jsonBad(bytes, 'malformedUTF8');
}

scenario('C065', 'fatal UTF8 accepts exact ASCII view and rejects unsupported bytes', () => {
  const backing = new Uint8Array([0xff, 0x7b, 0x7d, 0xff]);
  const span = backing.subarray(1, 3);
  const result = validateUtf8(span, 2);
  equal(result, { kind: 'ok', text: '{}' });
  check(frozen(result));
  equal(Array.from(backing), [255, 123, 125, 255]);
  equal(ok(parseBoundedJson(span, 'restricted', 2)), {});
  for (const input of [null, undefined, [], {}, backing.buffer, new DataView(backing.buffer)])
    jsonBad(input, 'invalidBytes');
  jsonBad(new Uint8Array(0));
  jsonBad(new Uint8Array([0x30, 0x20]), 'oversize', 'restricted', 1);
});
scenario('C066', 'valid multibyte UTF8 supplementary scalar', () => {
  const bytes = new Uint8Array([0x22, 0xf0, 0x9f, 0x98, 0x80, 0x22]);
  equal(validateUtf8(bytes, 6), { kind: 'ok', text: '"😀"' });
  equal(ok(parseBoundedJson(bytes, 'restricted', 6)), '😀');
  jsonGood('"é€😀"', 'é€😀');
});
scenario('C067', 'initial byte order mark explicitly rejected', () => {
  utf8Bad(new Uint8Array([0xef, 0xbb, 0xbf, 0x7b, 0x7d]));
  utf8Bad(new Uint8Array([0xef, 0xbb, 0xbf]));
  jsonBad(' \uFEFF{}');
});
scenario('C068', 'overlong UTF8 encodings rejected', () => {
  for (const bytes of [
    [0xc0, 0xaf],
    [0xe0, 0x80, 0xaf],
    [0xf0, 0x80, 0x80, 0xaf],
  ])
    utf8Bad(Uint8Array.from([0x22, ...bytes, 0x22]));
});
scenario('C069', 'isolated UTF8 continuation bytes rejected', () => {
  for (const b of [0x80, 0x9f, 0xbf]) utf8Bad(Uint8Array.of(b));
  utf8Bad(Uint8Array.of(0x22, 0x80, 0x22));
});
scenario('C070', 'truncated multibyte UTF8 sequence rejected', () => {
  for (const bytes of [[0xc2], [0xe2, 0x82], [0xf0, 0x9f, 0x98]]) utf8Bad(Uint8Array.from(bytes));
});
scenario('C071', 'UTF8 encoded surrogate code points rejected', () => {
  for (const bytes of [
    [0xed, 0xa0, 0x80],
    [0xed, 0xbf, 0xbf],
  ])
    utf8Bad(Uint8Array.from([0x22, ...bytes, 0x22]));
});
scenario('C072', 'out of range UTF8 scalar and invalid leading bytes rejected', () => {
  for (const bytes of [[0xf4, 0x90, 0x80, 0x80], [0xf5, 0x80, 0x80, 0x80], [0xff], [0xfe]])
    utf8Bad(Uint8Array.from(bytes));
});
scenario('C073', 'exact allowed JSON whitespace and object key ordering', () => {
  jsonGood(' \t\r\n{ "b" : 2,\r\n"a": 1 }\t ', { b: 2, a: 1 });
  jsonGood('{"a":1,"b":2}', { a: 1, b: 2 });
});
scenario('C074', 'neutral parser accepts one primitive root at depth zero', () => {
  for (const [text, expected] of [
    ['null', null],
    ['true', true],
    ['false', false],
    ['42', 42],
    ['"x"', 'x'],
    ['""', ''],
  ])
    jsonGood(text, expected, 'restricted');
});
scenario('C075', 'empty object array and nested empty containers', () => {
  jsonGood('{}', {});
  jsonGood('[]', []);
  jsonGood('[{},[]]', [{}, []]);
});
scenario('C076', 'nested object and array counts exact', () => {
  const text = '{"a":[1,{"b":false}],"c":null}';
  const expected = { a: [1, { b: false }], c: null };
  equal(independentCounts(expected), { nodes: 9, maxDepth: 3 });
  jsonGood(text, expected, 'restricted');
});
scenario('C077', 'trailing commas never allowed', () => {
  for (const text of ['[1,]', '{"a":1,}', '[{},]', '{"a":[1,]}', '[,]', '{,}']) jsonBad(text);
});
scenario('C078', 'missing colon separators or mismatched closing delimiters', () => {
  for (const text of [
    '{"a" 1}',
    '{"a":1 "b":2}',
    '[1 2]',
    '{"a":}',
    '[1,,2]',
    '[}',
    '{]',
    '{"a":1]',
    '[1}',
  ])
    jsonBad(text);
});
scenario('C079', 'one root and only legal trailing whitespace', () => {
  for (const text of ['{}{}', 'true false', '1 2', '"x"0', '[]x', 'nullx', ' \r\t\n'])
    jsonBad(text);
});
scenario('C080', 'comments single quotes and illegal whitespace rejected', () => {
  for (const text of [
    "{'a':1}",
    '//comment\n{}',
    '/*comment*/{}',
    '[1/*x*/,2]',
    '\u00a0{}',
    '{}\u2028',
    '\u000b{}',
    '\u000c{}',
    '{a:1}',
  ])
    jsonBad(text);
});
scenario('C081', 'escaped quote slash and backslash preserve decoded value', () => {
  jsonGood('"a\\"b\\/c\\\\d"', 'a"b/c\\d');
  jsonGood('{"a\\"b":1,"a\\/b":2,"a\\\\b":3}', { 'a"b': 1, 'a/b': 2, 'a\\b': 3 });
});
scenario('C082', 'escaped controls valid but raw controls forbidden in strings', () => {
  jsonGood('"\\b\\f\\n\\r\\t\\u0000\\u001f"', '\b\f\n\r\t\u0000\u001f');
  for (let code = 0; code < 32; code++) jsonBad('"' + String.fromCharCode(code) + '"');
});
scenario('C083', 'raw and escaped supplementary scalars decode identically', () => {
  jsonGood('"😀"', '😀');
  jsonGood('"\\uD83D\\uDE00"', '😀');
  jsonGood('"\\ud83d\\ude00"', '😀');
  jsonGood('{"\\uD83D\\uDE00":1}', { '😀': 1 });
});
scenario('C084', 'unpaired reversed and interrupted surrogate escapes rejected', () => {
  for (const text of [
    '"\\uD800"',
    '"\\uDC00"',
    '"\\uDE00\\uD83D"',
    '"\\uD83Dx\\uDE00"',
    '"\\uD800\\uD800"',
    '{"\\uD800":1}',
  ])
    jsonBad(text);
});
scenario('C085', 'invalid hex unknown escape and truncated string rejected', () => {
  for (const text of [
    '"\\uZZZZ"',
    '"\\u12"',
    '"\\x41"',
    '"\\v"',
    '"unfinished',
    '"unfinished\\',
    '"\\u123',
    '{"a"',
    '[',
  ])
    jsonBad(text);
});
scenario('C086', 'all Unicode noncharacter ranges rejected raw and escaped', () => {
  for (const scalar of [0xfdd0, 0xfdef, 0xfffe, 0xffff, 0x1fffe, 0x10ffff]) {
    const value = String.fromCodePoint(scalar);
    jsonBad('"' + value + '"');
    const escaped = Array.from(
      { length: value.length },
      (_, i) => '\\u' + value.charCodeAt(i).toString(16).padStart(4, '0'),
    ).join('');
    jsonBad('"' + escaped + '"');
    jsonBad('{"' + escaped + '":1}');
  }
  jsonGood('"' + String.fromCodePoint(0x10fffd) + '"', String.fromCodePoint(0x10fffd));
});
scenario('C087', 'BOM inside quoted string is lexical data not initial byte BOM', () => {
  jsonGood('"\uFEFF"', '\uFEFF');
  jsonGood('"\\uFEFF"', '\uFEFF');
});
scenario('C088', 'decoded duplicate keys detected across escape spellings', () => {
  for (const text of [
    '{"a":1,"a":2}',
    '{"a":1,"\\u0061":2}',
    '{"😀":1,"\\uD83D\\uDE00":2}',
    '{"a/b":1,"a\\/b":2}',
    '{"":1,"":2}',
  ])
    jsonBad(text, 'duplicateKey');
});
scenario('C089', 'nested duplicate keys rejected locally', () => {
  jsonBad('{"outer":{"x":1,"x":2}}', 'duplicateKey');
  jsonBad('[{"a":0,"\\u0061":1}]', 'duplicateKey');
});
scenario('C090', 'same key in distinct sibling and nested objects is valid', () => {
  jsonGood('[{"x":1},{"x":2}]', [{ x: 1 }, { x: 2 }]);
  jsonGood('{"x":{"x":1}}', { x: { x: 1 } });
  jsonGood('{"a":1,"A":2,"é":3,"e\\u0301":4}', { a: 1, A: 2, é: 3, 'e\u0301': 4 });
});
scenario('C091', 'all thirteen forbidden names rejected literal and escaped', () => {
  equal(FORBIDDEN.length, 13);
  for (const name of FORBIDDEN) {
    jsonBad('{"' + name + '":1}', 'forbiddenKey');
    const escaped = '\\u' + name.charCodeAt(0).toString(16).padStart(4, '0') + name.slice(1);
    jsonBad('{"safe":{"' + escaped + '":1}}', 'forbiddenKey');
    jsonGood(JSON.stringify(name), name);
  }
});
scenario('C092', 'ASCII key 64 decoded bytes inclusive and 65 rejected', () => {
  const exact = 'a'.repeat(64);
  jsonGood(JSON.stringify({ [exact]: 1 }), { [exact]: 1 }, 'restricted');
  jsonGood('{"' + '\\u0061'.repeat(64) + '":1}', { [exact]: 1 }, 'restricted');
  jsonBad(JSON.stringify({ ['a'.repeat(65)]: 1 }), 'complexityLimit', 'restricted');
});
scenario('C093', 'emoji key sixteen versus seventeen scalars', () => {
  const exact = '😀'.repeat(16);
  jsonGood(JSON.stringify({ [exact]: 1 }), { [exact]: 1 });
  jsonBad(JSON.stringify({ ['😀'.repeat(17)]: 1 }), 'complexityLimit');
});
scenario('C094', 'restricted ASCII string 512 versus 513 bytes', () => {
  jsonGood(JSON.stringify('a'.repeat(512)), 'a'.repeat(512), 'restricted');
  jsonBad(JSON.stringify('a'.repeat(513)), 'complexityLimit', 'restricted');
});
scenario('C095', 'ordinary ASCII string 2048 versus 2049 bytes', () => {
  jsonGood(JSON.stringify('a'.repeat(2048)), 'a'.repeat(2048));
  jsonBad(JSON.stringify('a'.repeat(2049)), 'complexityLimit');
});
scenario('C096', 'decoded multibyte string byte limits not code unit limits', () => {
  for (const [profile, count] of [
    ['restricted', 128],
    ['ordinary', 512],
  ]) {
    const value = '😀'.repeat(count);
    jsonGood(JSON.stringify(value), value, profile);
    jsonBad(JSON.stringify(value + '😀'), 'complexityLimit', profile);
  }
  jsonGood('"' + 'é'.repeat(256) + '"', 'é'.repeat(256), 'restricted');
  jsonBad('"' + 'é'.repeat(256) + 'a"', 'complexityLimit', 'restricted');
});
function nestedArray(depth) {
  return '['.repeat(depth) + '0' + ']'.repeat(depth);
}
function nestedValue(depth) {
  let value = 0;
  for (let i = 0; i < depth; i++) value = [value];
  return value;
}
function memberObject(count) {
  return Object.fromEntries(Array.from({ length: count }, (_, i) => ['k' + i, 0]));
}
scenario('C097', 'restricted container depth twelve inclusive', () => {
  jsonGood(nestedArray(12), nestedValue(12), 'restricted');
  jsonBad(nestedArray(13), 'complexityLimit', 'restricted');
});
scenario('C098', 'ordinary container depth twenty-four inclusive', () => {
  jsonGood(nestedArray(24), nestedValue(24));
  jsonBad(nestedArray(25), 'complexityLimit');
});
scenario('C099', 'restricted array length 64 inclusive', () => {
  jsonGood(JSON.stringify(Array(64).fill(0)), Array(64).fill(0), 'restricted');
  jsonBad(JSON.stringify(Array(65).fill(0)), 'complexityLimit', 'restricted');
});
scenario('C100', 'ordinary array length 1024 inclusive', () => {
  jsonGood(JSON.stringify(Array(1024).fill(0)), Array(1024).fill(0));
  jsonBad(JSON.stringify(Array(1025).fill(0)), 'complexityLimit');
});
scenario('C101', 'restricted object member count 64 inclusive', () => {
  const exact = memberObject(64);
  jsonGood(JSON.stringify(exact), exact, 'restricted');
  jsonBad(JSON.stringify(memberObject(65)), 'complexityLimit', 'restricted');
});
scenario('C102', 'ordinary object member count 128 inclusive', () => {
  const exact = memberObject(128);
  jsonGood(JSON.stringify(exact), exact);
  jsonBad(JSON.stringify(memberObject(129)), 'complexityLimit');
});
scenario('C103', 'restricted exact independent 512 and 513 node boundaries', () => {
  const vector = (last) => Array.from({ length: 8 }, (_, i) => Array(i === 7 ? last : 64).fill(0));
  const exact = vector(55);
  const over = vector(56);
  equal(independentCounts(exact), { nodes: 512, maxDepth: 2 });
  equal(independentCounts(over), { nodes: 513, maxDepth: 2 });
  equal(utf8(JSON.stringify(exact)).length, 1023);
  equal(utf8(JSON.stringify(over)).length, 1025);
  jsonGood(JSON.stringify(exact), exact, 'restricted');
  jsonBad(JSON.stringify(over), 'complexityLimit', 'restricted');
});
scenario('C104', 'exact raw cap lower cap and feasible ordinary node boundary', () => {
  for (const [profile, cap] of [
    ['restricted', 2036],
    ['ordinary', 8180],
    ['ordinary', 2036],
    ['ordinary', 32],
  ]) {
    const text = '0' + ' '.repeat(cap - 1);
    jsonGood(text, 0, profile, cap);
    jsonBad(text + ' ', 'oversize', profile, cap);
  }
  const near = Array.from({ length: 4 }, () => Array(1020).fill(0));
  equal(independentCounts(near), { nodes: 4085, maxDepth: 2 });
  equal(utf8(JSON.stringify(near)).length, 8169);
  jsonGood(JSON.stringify(near), near);
  for (const [profile, cap] of [
    ['restricted', 2037],
    ['ordinary', 8181],
    ['ordinary', 0],
    ['ordinary', 1.5],
    ['ordinary', NaN],
    ['ordinary', '2036'],
  ])
    throws(() => preflightJson(utf8('0'), profile, cap), 'Invalid trusted JSON byte cap');
  throws(() => parseBoundedJson(utf8('0'), 'remote', 32), 'Invalid trusted JSON profile');
});
scenario('C105', 'nine independently accepted canonical numeric lexemes', () => {
  equal(NUMERIC_ACCEPTED, [
    '0',
    '1',
    '-1',
    '0.5',
    '1e-7',
    '1e+21',
    '5e-324',
    '9007199254740991',
    '9007199254740992',
  ]);
  const expected = [
    0,
    1,
    -1,
    0.5,
    0.0000001,
    1e21,
    Number.MIN_VALUE,
    9007199254740991,
    9007199254740992,
  ];
  NUMERIC_ACCEPTED.forEach((text, index) => jsonGood(text, expected[index]));
});
scenario('C106', 'nine independently rejected noncanonical numeric lexemes', () => {
  equal(NUMERIC_REJECTED.length, 9);
  for (const text of NUMERIC_REJECTED) jsonBad(text);
});
scenario(
  'C107',
  'canonical unsafe number is neutral JSON but not safe positive schema integer',
  () => {
    jsonGood('9007199254740992', 9007199254740992);
    equal(isPositiveSafeInteger(9007199254740992), false);
    equal(isPositiveSafeInteger(9007199254740991), true);
    const body = statusBody(603);
    body.seq = 9007199254740992;
    reject(decodeCommandStatusRequest(body), 'schemaMismatch');
  },
);
scenario('C108', 'leading zeros and leading plus reject numeric grammar', () => {
  for (const text of ['01', '-01', '00', '+1', '+0', '[01]']) jsonBad(text);
});
scenario('C109', 'missing numeric digits and double signs reject', () => {
  for (const text of ['-', '.5', '1.', '1e', '1e+', '1e-', '--1', '1e++1', '1e+-1', '-.1', '1..2'])
    jsonBad(text);
});
scenario('C110', 'number token 32 limit before canonicality and 33 over limit', () => {
  const exact = '1' + '0'.repeat(31);
  const over = exact + '0';
  equal(exact.length, 32);
  equal(over.length, 33);
  jsonBad(exact, 'malformedJSON');
  jsonBad(over, 'complexityLimit');
});
scenario('C111', 'malformed literals NaN Infinity undefined and case variants', () => {
  for (const text of [
    'NaN',
    'Infinity',
    '-Infinity',
    'undefined',
    'True',
    'FALSE',
    'Null',
    'tru',
    'nul',
    'false0',
    'truex',
  ])
    jsonBad(text);
});
scenario('C112', 'native JSON parse never invoked on preflight failure', () => {
  const original = JSON.parse;
  let calls = 0;
  const inputs = [
    [utf8('{"a":1,"a":2}'), 'duplicateKey'],
    [utf8('{"constructor":1}'), 'forbiddenKey'],
    [utf8('1.0'), 'malformedJSON'],
    [utf8('[1,]'), 'malformedJSON'],
    [utf8(nestedArray(25)), 'complexityLimit'],
    [Uint8Array.of(0xff), 'malformedUTF8'],
    [new Uint8Array(8181), 'oversize'],
  ];
  try {
    JSON.parse = function (...args) {
      calls++;
      return Reflect.apply(original, JSON, args);
    };
    for (const [bytes, reason] of inputs) reject(parseBoundedJson(bytes, 'ordinary', 8180), reason);
    equal(calls, 0);
    const result = parseBoundedJson(utf8('{"a":1}'), 'ordinary', 8180);
    equal(ok(result), { a: 1 });
    equal(calls, 1);
  } finally {
    JSON.parse = original;
  }
});

// C113–C120: bounded deterministic properties and native parse fault controls.
scenario('C113', 'seed 73101 valid bounded JSON and independent structural counts', () => {
  let trials = 0;
  property(validArbitrary, 73101, (value) => {
    trials++;
    const text = JSON.stringify(value);
    const bytes = utf8(text);
    const counts = independentCounts(value);
    check(bytes.length <= 512 && counts.maxDepth <= 4, 'generator exceeded frozen bounds');
    equal(JSON.parse(text), value, 'native reference differs from independent source');
    jsonGood(text, value);
    jsonGood(text, value, 'restricted');
  });
  equal(trials, 100);
});
scenario('C114', 'seed 73102 canonical finite numeric token equivalence', () => {
  let trials = 0;
  property(numberArbitrary, 73102, (value) => {
    trials++;
    check(Number.isFinite(value) && !Object.is(value, -0), 'invalid generator number');
    const text = JSON.stringify(value);
    check(text.length <= 32);
    equal(JSON.parse(text), value);
    jsonGood(text, value, 'restricted');
  });
  equal(trials, 100);
});
scenario('C115', 'seed 73103 malformed JSON grammar mutations reject', () => {
  let trials = 0;
  property(mutationArbitrary, 73103, (n) => {
    trials++;
    const valid = '{"a":' + n + ',"b":[true,null]}';
    jsonGood(valid, { a: n, b: [true, null] }, 'restricted');
    const invalid = [
      valid.slice(0, -1),
      valid.slice(0, -1) + ',}',
      valid.replace(':', ' '),
      valid + ' 0',
      valid.replace('[true,null]', '[true,,null]'),
      valid.replace('"a"', 'a'),
      valid.replace('true', 'tru'),
      valid.replace('null', 'undefined'),
    ][n % 8];
    jsonBad(invalid, 'malformedJSON', 'restricted');
  });
  equal(trials, 100);
});
scenario('C116', 'seed 73104 decoded duplicate and forbidden key mutations reject', () => {
  let trials = 0;
  property(mutationArbitrary, 73104, (n) => {
    trials++;
    const key = 'k' + n;
    const escapedKey = '\\u006b' + n;
    jsonGood('{"' + key + '":0}', { [key]: 0 }, 'restricted');
    jsonBad('{"' + key + '":0,"' + escapedKey + '":1}', 'duplicateKey', 'restricted');
    const forbidden = FORBIDDEN[n % FORBIDDEN.length];
    const escaped =
      '\\u' + forbidden.charCodeAt(0).toString(16).padStart(4, '0') + forbidden.slice(1);
    jsonBad('{"safe":{"' + escaped + '":0}}', 'forbiddenKey', 'restricted');
  });
  equal(trials, 100);
});
scenario('C117', 'seed 73105 malformed UTF8 mutations fail before lexical parse', () => {
  let trials = 0;
  property(mutationArbitrary, 73105, (n) => {
    trials++;
    const invalid = [
      [0x80 + n],
      [0xc0, 0x80 + n],
      [0xed, 0xa0, 0x80 + n],
      [0xf4, 0x90, 0x80, 0x80 + n],
      [0xe2, 0x82],
      [0xff],
    ][n % 6];
    // Truncated vectors stay at end of the actual span; no replacement decode.
    const bytes = Uint8Array.from([0x22, 0x61, ...invalid]);
    utf8Bad(bytes);
  });
  equal(trials, 100);
});
scenario('C118', 'seed 73106 frame length and type mutations reject before parse', () => {
  let trials = 0;
  property(frameMutationArbitrary, 73106, ({ size, choice }) => {
    trials++;
    const body = new Uint8Array(size).fill(0x20);
    const valid = makeFrame(603, body);
    headerGood(valid, 603, size);
    let bytes;
    let reason;
    if (choice === 0) {
      bytes = makeFrame(603, body, size + 1);
      reason = 'invalidLength';
    } else if (choice === 1) {
      bytes = makeFrame(603, body, size - 1);
      reason = 'invalidLength';
    } else if (choice === 2) {
      bytes = makeFrame(600, body);
      reason = 'unsupportedType';
    } else {
      bytes = makeFrame(602, body);
      reason = 'reservedType';
    }
    check(bytes.length <= 8192);
    if (reason === 'reservedType') headerGood(bytes, 602, size);
    else reject(decodeFrameHeader(bytes, 8192), reason);
    frameRejected(bytes, reason);
  });
  equal(trials, 100);
});
scenario('C119', 'native parser failure after successful preflight is internal codec fault', () => {
  const f = registryFixture();
  const original = JSON.parse;
  const bytes = utf8('{"a":1}');
  const preflight = preflightJson(bytes, 'ordinary', 8180);
  equal(preflight, { kind: 'ok', text: '{"a":1}', nodes: 3, maxDepth: 1 });
  let calls = 0;
  try {
    JSON.parse = function () {
      calls++;
      throw Error('fixture native failure private detail');
    };
    reject(parseBoundedJson(bytes, 'ordinary', 8180), 'internalCodecFault');
    equal(calls, 1);
    reject(
      decodeFrame(literalFrame(603), routeFor(603), f.manifest, f.parse),
      'internalCodecFault',
    );
    equal(calls, 2);
    equal(f.trace, ['phase:603', 'parse:ordinary:2036']);
    equal(f.handled, []);
  } finally {
    JSON.parse = original;
  }
  equal(ok(parseBoundedJson(bytes, 'ordinary', 8180)), { a: 1 });
});
scenario('C120', 'respective early guards prevent parser schema and handler access', () => {
  const f = registryFixture();
  const original = JSON.parse;
  let nativeCalls = 0;
  try {
    JSON.parse = function (...args) {
      nativeCalls++;
      return Reflect.apply(original, JSON, args);
    };
    const rejectAt = (bytes, route, reason, trace, count) => {
      f.trace.length = 0;
      reject(decodeFrame(bytes, route, f.manifest, f.parse), reason);
      equal(f.trace, trace);
      equal(f.handled, []);
      equal(nativeCalls, count);
    };
    rejectAt(makeFrame(603, '{}', 99), routeFor(603), 'invalidLength', [], 0);
    rejectAt(makeFrame(903, '{}'), routeFor(603), 'reservedType', [], 0);
    rejectAt(
      literalFrame(603),
      routeFor(603, 1, { phase: 'recovering' }),
      'ineligibleRoute',
      [],
      0,
    );
    rejectAt(
      makeFrame(603, '{"a":1,"a":2}'),
      routeFor(603),
      'duplicateKey',
      ['phase:603', 'parse:ordinary:2036'],
      0,
    );
    rejectAt(
      makeFrame(603, Uint8Array.of(0xff)),
      routeFor(603),
      'malformedUTF8',
      ['phase:603', 'parse:ordinary:2036'],
      0,
    );
    rejectAt(
      makeFrame(603, '{}'),
      routeFor(603),
      'schemaMismatch',
      ['phase:603', 'parse:ordinary:2036', 'decode:603'],
      1,
    );
  } finally {
    JSON.parse = original;
  }
});

// C121–C136: exact selected status schemas and canonical compact wire vectors.
function schemaFor(id) {
  return id === 603 ? decodeCommandStatusRequest : decodeCommandStatus;
}
function schemaBad(id, change) {
  const input = statusBody(id);
  change(input);
  reject(schemaFor(id)(input), 'schemaMismatch');
  reject(decodeSelectedStatus(id, input), 'schemaMismatch');
}
function compactVector(vector) {
  const [id, n, text, bodyBytes, frameBytes, detailBytes, headerHex] = vector;
  const input = JSON.parse(text);
  equal(input, statusBody(id, n));
  const body = accepted(schemaFor(id)(input), statusBody(id, n));
  independent(body, input);
  equal(JSON.stringify(body), text);
  equal(utf8(text).length, bodyBytes);
  equal(utf8(JSON.stringify(body.payload)).length, detailBytes);
  equal(frameBytes, bodyBytes + 12);
  equal(Array.from(literalFrame(id, n).subarray(0, 12)), Array.from(hex(headerHex)));
  return body;
}

scenario('C121', 'literal 603 small and maximum schema sizes', () => {
  const vectors = BODY_VECTORS.filter((v) => v[0] === 603);
  equal(
    vectors.map((v) => [v[1], v[3], v[4], v[5]]),
    [
      [1, 240, 252, 74],
      [MAX, 285, 297, 89],
    ],
  );
  for (const vector of vectors) compactVector(vector);
});
scenario('C122', 'literal 604 small and maximum unknown status sizes', () => {
  const vectors = BODY_VECTORS.filter((v) => v[0] === 604);
  equal(
    vectors.map((v) => [v[1], v[3], v[4], v[5]]),
    [
      [1, 286, 298, 120],
      [MAX, 331, 343, 135],
    ],
  );
  for (const vector of vectors) {
    const body = compactVector(vector);
    equal(measureStatusDetail(body.payload), vector[5]);
  }
});
scenario('C123', 'exact four independent binary roundtrip vectors', () => {
  for (const [id, n, text, bodyBytes, frameBytes, _detailBytes, headerHex] of BODY_VECTORS) {
    const f = registryFixture();
    const route = routeFor(id, n);
    const input = JSON.parse(text);
    const expected = literalFrame(id, n);
    const encoded = ok(encodeFrame(id, input, route, f.manifest, f.parse));
    equal(encoded.byteLength, frameBytes);
    equal(Array.from(encoded), Array.from(expected));
    equal(Array.from(encoded.subarray(0, 12)), Array.from(hex(headerHex)));
    headerGood(encoded, id, bodyBytes);
    equal(new TextDecoder().decode(encoded.subarray(12)), text);
    const decoded = accepted(decodeFrame(expected, route, f.manifest, f.parse), {
      messageId: id,
      body: statusBody(id, n),
    });
    independent(decoded.body, input);
    equal(f.handled, []);
    equal(f.trace, [
      'phase:' + id,
      'decode:' + id,
      'scope:' + id,
      'owner:' + id,
      'parse:ordinary:' + (id === 603 ? 2036 : 8180),
      'phase:' + id,
      'parse:ordinary:' + (id === 603 ? 2036 : 8180),
      'decode:' + id,
      'scope:' + id,
      'owner:' + id,
    ]);
  }
});
scenario('C124', 'reordered own data normalized to exact canonical DTO order', () => {
  for (const id of [603, 604]) {
    const source = statusBody(id);
    const reversed = (item) =>
      Object.fromEntries(
        Object.entries(item)
          .reverse()
          .map(([key, value]) => [
            key,
            value !== null && typeof value === 'object' ? reversed(value) : value,
          ]),
      );
    const input = reversed(source);
    check(JSON.stringify(input) !== literalBody(id));
    const dto = accepted(schemaFor(id)(input), source);
    equal(JSON.stringify(dto), literalBody(id));
    equal(Object.keys(dto), ['seq', 'context', 'payload']);
    equal(Object.keys(dto.context), ['sessionId', 'connectionGeneration', 'runId', 'authorityId']);
    equal(Object.keys(dto.payload.commandRef), ['operationOrdinal', 'requestId']);
    equal(Object.keys(dto.payload), id === 603 ? ['commandRef'] : ['commandRef', 'evidence']);
    const f = registryFixture();
    equal(
      Array.from(ok(encodeFrame(id, input, routeFor(id), f.manifest, f.parse))),
      Array.from(literalFrame(id)),
    );
  }
});
scenario('C125', 'fresh deep frozen DTO survives source mutation', () => {
  for (const id of [603, 604]) {
    const input = statusBody(id);
    const result = accepted(decodeSelectedStatus(id, input), {
      messageId: id,
      body: statusBody(id),
    });
    independent(result.body, input);
    input.seq = 2;
    input.context.runId = OTHER_ID;
    input.payload.commandRef.requestId = OTHER_ID;
    if (id === 604) input.payload.evidence.kind = 'changed';
    equal(result, { messageId: id, body: statusBody(id) });
    check(frozen(result));
    throws(() => {
      result.body.seq = 9;
    });
    throws(() => {
      result.body.context.authorityId = OTHER_ID;
    });
    throws(() => {
      result.body.payload.commandRef.operationOrdinal = 9;
    });
    if (id === 604)
      throws(() => {
        result.body.payload.evidence.kind = 'changed';
      });
    // A second accepted call owns a fresh tree, not a mutable cached DTO.
    const again = ok(decodeSelectedStatus(id, statusBody(id)));
    independent(again, result);
    equal(again, result);
  }
});
scenario('C126', 'root requires exact three own fields and object type', () => {
  for (const id of [603, 604]) {
    for (const key of ['seq', 'context', 'payload'])
      schemaBad(id, (v) => {
        delete v[key];
      });
    schemaBad(id, (v) => {
      v.extra = 0;
    });
    for (const input of [null, undefined, [], true, 1, '{}', {}])
      reject(schemaFor(id)(input), 'schemaMismatch');
    schemaBad(id, (v) => {
      v.payload = [];
    });
    schemaBad(id, (v) => {
      v.payload = null;
    });
    schemaBad(id, (v) => {
      v.payload.extra = true;
    });
    schemaBad(id, (v) => {
      delete v.payload.commandRef;
    });
  }
});
scenario('C127', 'R context exact required fields with no context discriminator', () => {
  for (const id of [603, 604]) {
    for (const key of ['sessionId', 'connectionGeneration', 'runId', 'authorityId'])
      schemaBad(id, (v) => {
        delete v.context[key];
      });
    for (const key of ['extra', 'kind', 'context', 'role'])
      schemaBad(id, (v) => {
        v.context[key] = 'R';
      });
    for (const value of [null, [], {}, 'R'])
      schemaBad(id, (v) => {
        v.context = value;
      });
  }
});
scenario('C128', 'Op reference requires exactly ordinal and request identity', () => {
  for (const id of [603, 604]) {
    for (const key of ['operationOrdinal', 'requestId'])
      schemaBad(id, (v) => {
        delete v.payload.commandRef[key];
      });
    for (const key of ['extra', 'commandId', 'id', 'globalId'])
      schemaBad(id, (v) => {
        v.payload.commandRef[key] = OTHER_ID;
      });
    for (const value of [null, [], {}, OTHER_ID])
      schemaBad(id, (v) => {
        v.payload.commandRef = value;
      });
  }
});
scenario('C129', '603 request never accepts status evidence', () => {
  for (const value of [undefined, null, {}, { kind: 'authorityOutcomeUnknown' }])
    schemaBad(603, (v) => {
      v.payload.evidence = value;
    });
  reject(decodeSelectedStatus(603, statusBody(604)), 'schemaMismatch');
});
scenario('C130', '604 evidence exact own kind only', () => {
  schemaBad(604, (v) => {
    delete v.payload.evidence;
  });
  schemaBad(604, (v) => {
    delete v.payload.evidence.kind;
  });
  for (const key of ['tick', 'result', 'reason', 'committed', 'target', 'detail'])
    schemaBad(604, (v) => {
      v.payload.evidence[key] = 1;
    });
  for (const value of [null, [], {}, undefined, 'authorityOutcomeUnknown'])
    schemaBad(604, (v) => {
      v.payload.evidence = value;
    });
  reject(decodeSelectedStatus(604, statusBody(603)), 'schemaMismatch');
});
scenario('C131', 'all nonselected status evidence discriminants reject', () => {
  for (const value of [
    'notRecorded',
    'retiredOutcomeUnavailable',
    'gameAccepted',
    'gameRejected',
    'committed',
    'rejected',
    'externalQueued',
    'authorityoutcomeunknown',
    'unknown',
    '',
    0,
    null,
  ])
    schemaBad(604, (v) => {
      v.payload.evidence.kind = value;
    });
  for (const id of [601, 602, 605, 903, 0, '603', null])
    reject(decodeSelectedStatus(id, statusBody(604)), 'schemaMismatch');
});
function eachIdField(id, value) {
  for (const key of ['sessionId', 'runId', 'authorityId'])
    schemaBad(id, (v) => {
      v.context[key] = value;
    });
  schemaBad(id, (v) => {
    v.payload.commandRef.requestId = value;
  });
}
scenario('C132', 'canonical ID alphabet and no base64 padding or coercion', () => {
  const allowed = 'Az09_-'.repeat(3) + 'Az0' + 'Q';
  equal(allowed.length, 22);
  equal(isCanonicalProtocolId(allowed), true);
  for (const id of [603, 604]) {
    const input = statusBody(id);
    input.context.sessionId = allowed;
    input.context.runId = allowed;
    input.context.authorityId = allowed;
    input.payload.commandRef.requestId = allowed;
    accepted(schemaFor(id)(input), input);
    for (const value of [
      '+' + 'A'.repeat(21),
      '/' + 'A'.repeat(21),
      'A'.repeat(21) + '=',
      'A'.repeat(20) + '==',
      ' ' + 'A'.repeat(21),
      'é' + 'A'.repeat(21),
      '\n' + 'A'.repeat(21),
      'A'.repeat(21) + '\n',
      22,
      null,
      undefined,
      {},
    ]) {
      equal(isCanonicalProtocolId(value), false);
      eachIdField(id, value);
    }
  }
});
scenario('C133', 'ID exact length and canonical final sextet low bits', () => {
  for (const last of ['A', 'Q', 'g', 'w'])
    equal(isCanonicalProtocolId('A'.repeat(21) + last), true);
  for (const last of 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-') {
    const value = 'A'.repeat(21) + last;
    const valid = 'AQgw'.includes(last);
    equal(isCanonicalProtocolId(value), valid);
    if (!valid) for (const id of [603, 604]) eachIdField(id, value);
  }
  for (const value of ['', 'A'.repeat(16), 'A'.repeat(21), 'A'.repeat(23), 'A'.repeat(24)]) {
    equal(isCanonicalProtocolId(value), false);
    for (const id of [603, 604]) eachIdField(id, value);
  }
});
scenario('C134', 'every counter rejects nonpositive fractional unsafe or nonfinite values', () => {
  for (const id of [603, 604]) {
    for (const value of [
      0,
      -0,
      -1,
      0.5,
      1.5,
      MAX + 1,
      NaN,
      Infinity,
      -Infinity,
      '1',
      null,
      undefined,
    ]) {
      equal(isPositiveSafeInteger(value), false);
      schemaBad(id, (v) => {
        v.seq = value;
      });
      schemaBad(id, (v) => {
        v.context.connectionGeneration = value;
      });
      schemaBad(id, (v) => {
        v.payload.commandRef.operationOrdinal = value;
      });
    }
    for (const n of [1, 2, MAX - 1, MAX]) {
      equal(isPositiveSafeInteger(n), true);
      accepted(schemaFor(id)(statusBody(id, n)), statusBody(id, n));
    }
  }
});
scenario(
  'C135',
  'own data records reject exotic prototype accessor symbol and hidden fields',
  () => {
    for (const id of [603, 604]) {
      const sites = [(v) => v, (v) => v.context, (v) => v.payload, (v) => v.payload.commandRef];
      if (id === 604) sites.push((v) => v.payload.evidence);
      let getterCalls = 0;
      for (const site of sites) {
        schemaBad(id, (v) => {
          Object.setPrototypeOf(site(v), { inherited: true });
        });
        schemaBad(id, (v) => {
          site(v)[Symbol('extra')] = true;
        });
        schemaBad(id, (v) => {
          const item = site(v);
          const key = Object.keys(item)[0];
          Object.defineProperty(item, key, { enumerable: false });
        });
        schemaBad(id, (v) => {
          const item = site(v);
          const key = Object.keys(item)[0];
          Object.defineProperty(item, key, {
            enumerable: true,
            get() {
              getterCalls++;
              return 1;
            },
          });
        });
      }
      equal(getterCalls, 0);
      const nullProto = statusBody(id);
      for (const site of sites) Object.setPrototypeOf(site(nullProto), null);
      const prepared = accepted(schemaFor(id)(nullProto), statusBody(id));
      independent(prepared, nullProto);
      equal(Object.getPrototypeOf(prepared), Object.prototype);
    }
  },
);
scenario('C136', 'wire bodies exclude routing authority and global command claims', () => {
  for (const id of [603, 604]) {
    for (const key of [
      'type',
      'messageId',
      'role',
      'priority',
      'recipient',
      'binding',
      'globalCommandId',
      'authority',
      'sender',
      'variant',
      'profileId',
    ]) {
      schemaBad(id, (v) => {
        v[key] = id;
      });
      schemaBad(id, (v) => {
        v.payload[key] = id;
      });
    }
    const selected = accepted(decodeSelectedStatus(id, statusBody(id)), {
      messageId: id,
      body: statusBody(id),
    });
    equal(Object.keys(selected), ['messageId', 'body']);
    equal(Object.keys(selected.body), ['seq', 'context', 'payload']);
    equal(JSON.stringify(selected.body), literalBody(id));
  }
});

// C137–C176: end-to-end private codec, current policy and bounded receipt.
const parseTrace = (id, cap = id === 603 ? 2036 : 8180) => [
  'phase:' + id,
  'parse:ordinary:' + cap,
  'decode:' + id,
];
const allowedTrace = (id) => [...parseTrace(id), 'scope:' + id, 'owner:' + id];
const consumeTrace = (id) => ['phase:' + id, 'decode:' + id, 'scope:' + id, 'owner:' + id];
function decodeStatus(f, id = 603, route = routeFor(id), bytes = literalFrame(id)) {
  return decodeFrame(bytes, route, f.manifest, f.parse);
}
function encodeStatus(f, id = 603, route = routeFor(id), body = statusBody(id)) {
  return encodeFrame(id, body, route, f.manifest, f.parse);
}
function clearTrace(f) {
  f.trace.length = 0;
}
function deniedPolicy(field, value, reason, trace) {
  for (const id of [603, 604]) {
    const f = registryFixture();
    f.decisions[field] = value;
    reject(decodeStatus(f, id), reason);
    equal(f.trace, trace(id));
    equal(f.handled, []);
    clearTrace(f);
    reject(encodeStatus(f, id), reason);
    equal(
      f.trace,
      trace(id).filter((x) => !x.startsWith('parse:')),
    );
    equal(f.handled, []);
  }
}
function candidateFor(f, id = 603) {
  const value = accepted(decodeStatus(f, id), { messageId: id, body: statusBody(id) });
  clearTrace(f);
  return value;
}
scenario('C137', 'valid decode yields exact immutable selected body without handler', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const candidate = accepted(decodeStatus(f, id), { messageId: id, body: statusBody(id) });
    equal(f.trace, allowedTrace(id));
    equal(f.handled, []);
    equal(JSON.stringify(candidate.body), literalBody(id));
  }
});
scenario('C138', 'valid encode returns fresh exact frame without handler', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const input = statusBody(id);
    const a = ok(encodeStatus(f, id, routeFor(id), input));
    const b = ok(encodeStatus(f, id, routeFor(id), input));
    equal(Array.from(a), Array.from(literalFrame(id)));
    equal(Array.from(b), Array.from(a));
    check(a !== b && a.buffer !== b.buffer);
    a.fill(0);
    equal(Array.from(b), Array.from(literalFrame(id)));
    equal(input, statusBody(id));
    const trace = [...consumeTrace(id), 'parse:ordinary:' + (id === 603 ? 2036 : 8180)];
    equal(f.trace, [...trace, ...trace]);
    equal(f.handled, []);
  }
});
scenario('C139', 'lexical rejection never reaches selected schema', () => {
  for (const id of [603, 604])
    for (const [text, reason] of [
      ['{"x":1,"x":2}', 'duplicateKey'],
      ['{"constructor":1}', 'forbiddenKey'],
      ['1.0', 'malformedJSON'],
    ]) {
      const f = registryFixture();
      reject(decodeStatus(f, id, routeFor(id), makeFrame(id, text)), reason);
      equal(f.trace, parseTrace(id).slice(0, 2));
      equal(f.handled, []);
    }
});
scenario('C140', 'invalid selected schema never reaches scope owner or handler', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    reject(decodeStatus(f, id, routeFor(id), makeFrame(id, '{}')), 'schemaMismatch');
    equal(f.trace, parseTrace(id));
    clearTrace(f);
    reject(encodeStatus(f, id, routeFor(id), {}), 'schemaMismatch');
    equal(f.trace, ['phase:' + id, 'decode:' + id]);
    equal(f.handled, []);
  }
});
scenario('C141', 'wrong observed direction rejects both codec paths early', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const route = routeFor(id, 1, { direction: id === 603 ? 'A→P' : 'P→A' });
    reject(decodeStatus(f, id, route), 'ineligibleRoute');
    reject(encodeStatus(f, id, route), 'ineligibleRoute');
    equal(f.trace, []);
    equal(f.handled, []);
  }
});
scenario('C142', 'recovering inactive and unverified active routes reject', () => {
  for (const id of [603, 604])
    for (const change of [
      { phase: 'recovering' },
      { phase: 'inactive' },
      { activeVerified: false },
      { activeVerified: 1 },
    ]) {
      const f = registryFixture();
      const route = routeFor(id, 1, change);
      reject(decodeStatus(f, id, route), 'ineligibleRoute');
      reject(encodeStatus(f, id, route), 'ineligibleRoute');
      equal(f.trace, []);
      equal(f.handled, []);
    }
});
scenario('C143', 'each current context field must match independently', () => {
  for (const id of [603, 604])
    for (const key of ['sessionId', 'connectionGeneration', 'runId', 'authorityId']) {
      const f = registryFixture();
      const route = routeFor(id);
      route.context[key] = key === 'connectionGeneration' ? 2 : OTHER_ID;
      reject(decodeStatus(f, id, route), 'ineligibleRoute');
      equal(f.trace, parseTrace(id));
      clearTrace(f);
      reject(encodeStatus(f, id, route), 'ineligibleRoute');
      equal(f.trace, ['phase:' + id, 'decode:' + id]);
      equal(f.handled, []);
    }
});
scenario('C144', 'own reference requires both ordinal and request identity', () => {
  for (const id of [603, 604])
    for (const key of ['operationOrdinal', 'requestId']) {
      const f = registryFixture();
      const route = routeFor(id);
      route.commandRef[key] = key === 'operationOrdinal' ? 2 : OTHER_ID;
      reject(decodeStatus(f, id, route), 'ineligibleRoute');
      equal(f.trace, parseTrace(id));
      clearTrace(f);
      reject(encodeStatus(f, id, route), 'ineligibleRoute');
      equal(f.trace, ['phase:' + id, 'decode:' + id]);
      equal(f.handled, []);
    }
});
scenario('C145', 'explicit false scope denies without owner or handler', () => {
  deniedPolicy('scope', false, 'ownerDenied', (id) => [...parseTrace(id), 'scope:' + id]);
});
scenario('C146', 'undefined scope is denial not implicit permission', () => {
  deniedPolicy('scope', undefined, 'ownerDenied', (id) => [...parseTrace(id), 'scope:' + id]);
});
scenario('C147', 'malformed scope decision is a fixed integrity fault', () => {
  for (const id of [603, 604])
    for (const value of [null, 1, 'true', {}, Promise.resolve(true)]) {
      const f = registryFixture();
      f.decisions.scope = value;
      throws(() => decodeStatus(f, id), 'Invalid trusted qualification predicate result');
      equal(f.trace, [...parseTrace(id), 'scope:' + id]);
      clearTrace(f);
      throws(() => encodeStatus(f, id), 'Invalid trusted qualification predicate result');
      equal(f.trace, ['phase:' + id, 'decode:' + id, 'scope:' + id]);
      equal(f.handled, []);
    }
});
scenario('C148', 'explicit false owner denies after scope success', () => {
  deniedPolicy('owner', false, 'ownerDenied', allowedTrace);
});
scenario('C149', 'undefined owner denies without handler', () => {
  deniedPolicy('owner', undefined, 'ownerDenied', allowedTrace);
});
scenario('C150', 'malformed owner decision is a fixed integrity fault', () => {
  for (const id of [603, 604])
    for (const value of [null, 1, 'true', {}, Promise.resolve(true)]) {
      const f = registryFixture();
      f.decisions.owner = value;
      throws(() => decodeStatus(f, id), 'Invalid trusted qualification predicate result');
      equal(f.trace, allowedTrace(id));
      clearTrace(f);
      throws(() => encodeStatus(f, id), 'Invalid trusted qualification predicate result');
      equal(f.trace, consumeTrace(id));
      equal(f.handled, []);
    }
});
scenario('C151', 'trusted capability exception identity preserved', () => {
  for (const id of [603, 604])
    for (const field of ['phase', 'scope', 'owner']) {
      const f = registryFixture();
      f.decisions[field] = f.sentinel;
      const trace =
        field === 'phase'
          ? ['phase:' + id]
          : field === 'scope'
            ? [...parseTrace(id), 'scope:' + id]
            : allowedTrace(id);
      throws(() => decodeStatus(f, id), f.sentinel);
      equal(f.trace, trace);
      clearTrace(f);
      throws(() => encodeStatus(f, id), f.sentinel);
      equal(
        f.trace,
        trace.filter((x) => !x.startsWith('parse:')),
      );
      equal(f.handled, []);
    }
});
scenario('C152', 'hidden and absent fixture denials expose same category and no response', () => {
  const outputs = [];
  // Labels distinguish isolated test conditions only, not a live target query.
  for (const condition of ['hidden', 'absent']) {
    const f = registryFixture();
    f.decisions.owner = condition === 'hidden' ? false : undefined;
    const decoded = decodeStatus(f, 604);
    reject(decoded, 'ownerDenied');
    equal(f.trace, allowedTrace(604));
    clearTrace(f);
    const encoded = encodeStatus(f, 604);
    reject(encoded, 'ownerDenied');
    equal(f.trace, consumeTrace(604));
    equal(f.handled, []);
    outputs.push([decoded, encoded]);
  }
  equal(outputs[0], outputs[1]);
});
scenario('C153', 'explicit authorized consumer invokes exactly one selected handler', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const candidate = candidateFor(f, id);
    const route = routeFor(id);
    const consumed = accepted(invokeQualifiedStatus(candidate, route, f.manifest), candidate);
    equal(f.trace, [...consumeTrace(id), 'handle:' + id]);
    equal(f.handled.length, 1);
    equal(f.handled[0].value, candidate.body);
    equal(f.handled[0].route, route);
    independent(consumed, candidate);
  }
});
scenario('C154', 'consumer rechecks phase and activation after decoding', () => {
  for (const id of [603, 604])
    for (const change of [
      { phase: 'recovering' },
      { phase: 'inactive' },
      { activeVerified: false },
    ]) {
      const f = registryFixture();
      const candidate = candidateFor(f, id);
      reject(
        invokeQualifiedStatus(candidate, routeFor(id, 1, change), f.manifest),
        'ineligibleRoute',
      );
      equal(f.trace, []);
      equal(f.handled, []);
    }
});
scenario('C155', 'consumer rechecks current context and reference', () => {
  for (const id of [603, 604])
    for (const field of ['context', 'commandRef']) {
      const f = registryFixture();
      const candidate = candidateFor(f, id);
      const route = routeFor(id);
      if (field === 'context') route.context.connectionGeneration = 2;
      else route.commandRef.requestId = OTHER_ID;
      reject(invokeQualifiedStatus(candidate, route, f.manifest), 'ineligibleRoute');
      equal(f.trace, ['phase:' + id, 'decode:' + id]);
      equal(f.handled, []);
    }
});
scenario('C156', 'consumer rechecks scope and owner after prior success', () => {
  for (const id of [603, 604])
    for (const field of ['scope', 'owner']) {
      const f = registryFixture();
      const candidate = candidateFor(f, id);
      f.decisions[field] = false;
      reject(invokeQualifiedStatus(candidate, routeFor(id), f.manifest), 'ownerDenied');
      equal(f.trace, field === 'scope' ? consumeTrace(id).slice(0, 3) : consumeTrace(id));
      equal(f.handled, []);
    }
});
scenario('C157', 'failed subsequent validation leaves prior candidate unchanged', () => {
  const f = registryFixture();
  const prior = candidateFor(f, 604);
  const snapshot = JSON.stringify(prior);
  f.decisions.owner = false;
  reject(invokeQualifiedStatus(prior, routeFor(604), f.manifest), 'ownerDenied');
  reject(encodeStatus(f, 604), 'ownerDenied');
  equal(JSON.stringify(prior), snapshot);
  check(frozen(prior));
  equal(f.handled, []);
});
scenario('C158', 'unknown observation has no committed rejection tick or result claim', () => {
  const f = registryFixture();
  const candidate = candidateFor(f, 604);
  equal(candidate.body.payload.evidence, { kind: 'authorityOutcomeUnknown' });
  equal(Object.keys(candidate.body.payload.evidence), ['kind']);
  equal(Object.keys(candidate.body.payload), ['commandRef', 'evidence']);
  for (const key of ['tick', 'result', 'reason', 'committed', 'rejected'])
    check(!Object.hasOwn(candidate.body.payload.evidence, key));
  equal(f.handled, []);
});
scenario('C159', 'unselected admission result and input status never reach decoder', () => {
  for (const id of [601, 602, 605]) {
    const f = registryFixture();
    reject(decodeStatus(f, id, routeFor(id), makeFrame(id, '{}')), 'reservedType');
    reject(encodeStatus(f, id), 'reservedType');
    reject(validateProtocolMessage(id, statusBody(604), routeFor(id), f.manifest), 'reservedType');
    equal(f.trace, []);
    equal(f.handled, []);
  }
});
scenario('C160', 'selected schema rejection has no generic fallback', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const other = id === 603 ? 604 : 603;
    reject(decodeStatus(f, id, routeFor(id), makeFrame(id, literalBody(other))), 'schemaMismatch');
    equal(f.trace, parseTrace(id));
    clearTrace(f);
    reject(encodeStatus(f, id, routeFor(id), statusBody(other)), 'schemaMismatch');
    equal(f.trace, ['phase:' + id, 'decode:' + id]);
    equal(f.handled, []);
  }
});
scenario('C161', 'encoder counts actual UTF8 bytes and honors lowered route cap', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const route = routeFor(id, MAX, { routeCap: 2048 });
    const bytes = ok(encodeStatus(f, id, route, statusBody(id, MAX)));
    equal(Array.from(bytes), Array.from(literalFrame(id, MAX)));
    equal(bytes.byteLength, id === 603 ? 297 : 343);
    equal(f.trace, [...consumeTrace(id), 'parse:ordinary:2036']);
    equal(f.handled, []);
    // Selected IDs are ASCII only; non-ASCII byte counts belong neutral parser.
    jsonGood('"😀"', '😀', 'ordinary', 6);
    jsonBad('"😀"', 'oversize', 'ordinary', 5);
  }
});
scenario('C162', 'invalid source schema rejected before any stringify', () => {
  const f = registryFixture();
  const original = JSON.stringify;
  let calls = 0;
  let getters = 0;
  const input = statusBody(604);
  Object.defineProperty(input, 'toJSON', {
    enumerable: true,
    get() {
      getters++;
      return () => ({});
    },
  });
  try {
    JSON.stringify = function (...args) {
      calls++;
      return Reflect.apply(original, JSON, args);
    };
    reject(encodeStatus(f, 604, routeFor(604), input), 'schemaMismatch');
    equal(calls, 0);
    equal(getters, 0);
    equal(f.trace, ['phase:604', 'decode:604']);
    equal(f.handled, []);
  } finally {
    JSON.stringify = original;
  }
});
scenario('C163', 'denied encode returns no frame or parser invocation', () => {
  const f = registryFixture();
  f.decisions.scope = false;
  reject(encodeStatus(f, 604), 'ownerDenied');
  equal(f.trace, ['phase:604', 'decode:604', 'scope:604']);
  equal(f.handled, []);
});
scenario('C164', 'selected maximum status detail exactly 135 UTF8 bytes', () => {
  const body = accepted(decodeCommandStatus(statusBody(604, MAX)), statusBody(604, MAX));
  equal(measureStatusDetail(body.payload), 135);
  equal(utf8(JSON.stringify(body.payload)).length, 135);
  equal(utf8(JSON.stringify(body)).length + 12, 343);
  equal(fitsStatusDetail(343, 135, 8192), true);
  equal(fitsStatusDetail(343, 2049, 8192), false);
});
scenario('C165', 'legal whitespace and escaped ID spelling normalize to compact body', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    const text =
      ' \n' + literalBody(id).replace('AAAAAAAAAAAAAAAAAAAAAA', '\\u0041' + 'A'.repeat(21)) + '\t ';
    check(utf8(text).length > utf8(literalBody(id)).length);
    const result = accepted(decodeStatus(f, id, routeFor(id), makeFrame(id, text)), {
      messageId: id,
      body: statusBody(id),
    });
    equal(JSON.stringify(result.body), literalBody(id));
    equal(f.trace, allowedTrace(id));
    clearTrace(f);
    equal(
      Array.from(ok(encodeStatus(f, id, routeFor(id), result.body))),
      Array.from(literalFrame(id)),
    );
    equal(f.handled, []);
  }
});
scenario('C166', 'legal padding exact receive cap and one byte over', () => {
  for (const [id, cap] of [
    [603, 2048],
    [604, 4096],
    [604, 8192],
  ]) {
    const f = registryFixture();
    const route = routeFor(id, 1, { routeCap: cap });
    const compact = literalBody(id);
    const text = compact + ' '.repeat(cap - 12 - utf8(compact).length);
    const bytes = makeFrame(id, text);
    equal(bytes.length, cap);
    accepted(decodeStatus(f, id, route, bytes), { messageId: id, body: statusBody(id) });
    clearTrace(f);
    reject(decodeStatus(f, id, route, makeFrame(id, text + ' ')), 'oversize');
    equal(f.trace, []);
    equal(f.handled, []);
  }
});
scenario('C167', 'ordinary lexical depth independent from lower 603 raw cap', () => {
  const text = nestedArray(13);
  jsonGood(text, nestedValue(13), 'ordinary', 2036);
  jsonBad(text, 'complexityLimit', 'restricted', 2036);
  const f = registryFixture();
  reject(decodeStatus(f, 603, routeFor(603), makeFrame(603, text)), 'schemaMismatch');
  equal(f.trace, parseTrace(603));
  equal(f.handled, []);
});
scenario('C168', 'decoded source tree mutation does not alter selected candidate', () => {
  const f = registryFixture();
  let parsedSource;
  const parse = (bytes, profile, cap) => {
    const result = f.parse(bytes, profile, cap);
    parsedSource = ok(result);
    return result;
  };
  const candidate = accepted(decodeFrame(literalFrame(604), routeFor(604), f.manifest, parse), {
    messageId: 604,
    body: statusBody(604),
  });
  independent(candidate.body, parsedSource);
  parsedSource.context.runId = OTHER_ID;
  parsedSource.payload.evidence.kind = 'changed';
  equal(candidate, { messageId: 604, body: statusBody(604) });
  check(frozen(candidate));
});
scenario('C169', 'registry exact measured 343 frame and 135 status detail required', () => {
  const f = registryFixture();
  equal(f.evidence[1].receipt, { kind: 'statusDetail', frameBytes: 343, detailBytes: 135 });
  equal(f.manifest.enabled[1].receipt, f.evidence[1].receipt);
  independent(f.manifest.enabled[1].receipt, f.evidence[1].receipt);
  equal(ok(encodeStatus(f, 604, routeFor(604, MAX), statusBody(604, MAX))).length, 343);
  for (const [key, value] of [
    ['frameBytes', 344],
    ['detailBytes', 136],
  ]) {
    bad((fixture) => {
      fixture.evidence[1].receipt[key] = value;
    });
  }
});
scenario('C170', 'closed local rejection never echoes payload or diagnostic data', () => {
  const f = registryFixture();
  const text = '{"privateFixtureMarker":"not a status"}';
  const results = [
    [decodeStatus(f, 603, routeFor(603), makeFrame(603, text)), 'schemaMismatch'],
    [
      decodeStatus(
        f,
        603,
        routeFor(603),
        makeFrame(603, '{"privateFixtureMarker":1,"privateFixtureMarker":2}'),
      ),
      'duplicateKey',
    ],
    [decodeStatus(f, 603, routeFor(603), makeFrame(600, text)), 'unsupportedType'],
  ];
  for (const [result, reason] of results) {
    reject(result, reason);
    equal(Object.keys(result), ['kind', 'reason']);
    check(!JSON.stringify(result).includes('privateFixtureMarker'));
  }
  equal(f.handled, []);
});
scenario('C171', 'exact schema context scope and owner invocation order', () => {
  for (const id of [603, 604]) {
    const f = registryFixture();
    accepted(validateProtocolMessage(id, statusBody(id), routeFor(id), f.manifest), {
      messageId: id,
      body: statusBody(id),
    });
    equal(f.trace, consumeTrace(id));
    clearTrace(f);
    const route = routeFor(id);
    route.context.authorityId = OTHER_ID;
    reject(validateProtocolMessage(id, statusBody(id), route, f.manifest), 'ineligibleRoute');
    equal(f.trace, consumeTrace(id).slice(0, 2));
    equal(f.handled, []);
  }
});
scenario('C172', 'predecode phase capability refusal never invokes body parser', () => {
  for (const id of [603, 604])
    for (const value of [false, undefined]) {
      const f = registryFixture();
      f.decisions.phase = value;
      reject(
        decodeFrame(literalFrame(id), routeFor(id), f.manifest, () => {
          throw f.sentinel;
        }),
        'ineligibleRoute',
      );
      equal(f.trace, ['phase:' + id]);
      equal(f.handled, []);
    }
});
scenario('C173', 'selected qualification profile never becomes live enablement', () => {
  const f = registryFixture();
  equal(f.manifest.purpose, 'qualification-only');
  equal(
    f.manifest.enabled.map((x) => x.messageId),
    [603, 604],
  );
  equal(
    f.manifest.disabled.map((x) => x.messageId),
    [601],
  );
  for (const change of [{ purpose: 'live' }, { profileId: 'other' }, { profileRevision: 2 }]) {
    const manifest = { ...f.manifest, ...change };
    reject(decodeFrame(literalFrame(603), routeFor(603), manifest, f.parse), 'reservedType');
    reject(encodeFrame(603, statusBody(603), routeFor(603), manifest, f.parse), 'reservedType');
  }
  equal(f.trace, []);
  equal(f.handled, []);
});
scenario('C174', 'deterministic bounded property seed replay', () => {
  // Separate short reproducibility probe, not part of C113–C118's 600 trials.
  const collect = () => {
    const observations = [];
    property(
      validArbitrary,
      73101,
      (value) => {
        const text = JSON.stringify(value);
        check(utf8(text).length <= 512);
        jsonGood(text, value);
        observations.push(text);
      },
      10,
    );
    equal(observations.length, 10);
    return observations;
  };
  equal(collect(), collect());
});
scenario('C175', 'selected metadata scope agrees with independent owner boundary inventory', () => {
  // Actual nondeclaration import closure is independently checked by the host.
  const f = registryFixture();
  equal(
    f.manifest.enabled.map((d) => [
      d.messageId,
      d.direction,
      d.context,
      d.trafficClass,
      d.maxEncodedBytes,
    ]),
    [
      [603, 'P→A', 'R', 'control', 2048],
      [604, 'A→P', 'R', 'critical', 8192],
    ],
  );
  equal(reservedMessages.map(row), RESERVED_ORACLE);
  equal(f.trace, []);
  equal(f.handled, []);
});
scenario('C176', 'immutable metadata and selected data retain no frame alias', () => {
  const f = registryFixture();
  const bytes = literalFrame(604);
  const header = headerGood(bytes, 604, 286);
  const candidate = accepted(decodeStatus(f, 604, routeFor(604), bytes), {
    messageId: 604,
    body: statusBody(604),
  });
  bytes.fill(0);
  equal(header, { messageId: 604, bodyLength: 286, frameBytes: 298, bodyKind: 'json' });
  equal(candidate, { messageId: 604, body: statusBody(604) });
  check(frozen(header) && frozen(candidate) && frozen(f.manifest) && frozen(reservedMessages));
  equal(f.handled, []);
});

// The hosted runner verifies the exact ordered denominator in both environments.
export function run() {
  const results = [];
  const failures = [];
  for (const { id, name, test } of cases) {
    try {
      test();
      results.push({ id, name, pass: true });
    } catch (error) {
      results.push({ id, name, pass: false });
      failures.push({ id, name, message: error instanceof Error ? error.message : String(error) });
    }
  }
  return { status: failures.length === 0 ? 'PASS' : 'FAIL', cases: results, failures };
}
