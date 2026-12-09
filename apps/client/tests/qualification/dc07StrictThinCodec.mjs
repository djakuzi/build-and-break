// DC07.6 ordered C001–C176 qualification register, populated in scoped packets.
// C001–C064: reservation, composition and structural binary framing.
import { decodeFrameHeader } from '../../src/match/protocol/codec/decodeFrameHeader.ts';
import { decodeFrame } from '../../src/match/protocol/codec/decodeFrame.ts';
import { reservedMessages, readReservedMessage } from '../../src/match/protocol/registry/messageIds.const.ts';
import { createEnabledRegistry, fitsStatusDetail } from '../../src/match/protocol/registry/createEnabledRegistry.ts';
import {
  RESERVED_ORACLE, HISTORICAL_IDS, PROFILE, PURPOSE, registryFixture,
  check, equal, frozen, independent, ok, reject, throws,
  structuralFrame, makeFrame, literalFrame, routeFor, statusBody,
} from './dc07StrictThinCodecFixture.mjs';

const cases = [];
function scenario(id, name, test) {
  cases.push({ id, name, test });
}
const key604 = () => ({ messageId: 604, variant: 'authority-outcome-unknown', schemaRevision: 1 });
const key603 = () => ({ messageId: 603, variant: 'status-request', schemaRevision: 1 });
const key601 = () => ({ messageId: 601, variant: 'external-queued', schemaRevision: 1 });
const build = (f) => createEnabledRegistry(f.plan, f.descriptors, f.evidence);
const row = (x) => [x.messageId, x.name, x.direction, x.context, x.trafficClass,
  x.maxEncodedBytes, x.sourceTag, x.bodyKind];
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
  equal(reservedMessages.map((x) => [x.messageId, x.name]), RESERVED_ORACLE.map((x) => x.slice(0, 2)));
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
  equal([2048, 4096, 8192].map((cap) => reservedMessages.filter((x) => x.maxEncodedBytes === cap).length), [59, 2, 11]);
  equal(reservedMessages.filter((x) => x.sourceTag === 'conditional').length, 16);
});
scenario('C004', 'reservation metadata deeply frozen', () => {
  check(frozen(reservedMessages));
  throws(() => { reservedMessages[0].name = 'changed'; });
  throws(() => { reservedMessages.push({}); });
  equal(reservedMessages.map(row), RESERVED_ORACLE);
});
scenario('C005', 'unknown reservation IDs never coerced', () => {
  for (const id of [0, -1, 100, 112, 600, 606, 65535, '603', null, undefined, NaN, Infinity, 603.5, {}])
    equal(readReservedMessage(id), undefined);
});
scenario('C006', 'raw chunk reservation is uniquely distinct', () => {
  equal(reservedMessages.filter((x) => x.bodyKind === 'rawChunk').map((x) => x.messageId), [903]);
  equal(row(readReservedMessage(903)), [903, 'TransferChunk', 'X→Y', 'X', 'bulk', 4096, 'outer', 'rawChunk']);
});
scenario('C007', 'historical 71 identities preserved and 605 sole addition', () => {
  equal(HISTORICAL_IDS.length, 71);
  equal(reservedMessages.map((x) => x.messageId).filter((id) => !HISTORICAL_IDS.includes(id)), [605]);
  equal(reservedMessages.map((x) => x.messageId).filter((id) => id !== 605), HISTORICAL_IDS);
});
scenario('C008', 'reservation does not grant enabled authority', () => {
  for (const item of reservedMessages) {
    equal(Object.keys(item).sort(), ['bodyKind','context','direction','maxEncodedBytes','messageId','name','sourceTag','trafficClass']);
  }
  const f = registryFixture();
  equal(f.manifest.enabled.map((x) => x.messageId), [603, 604]);
  equal(f.manifest.purpose, PURPOSE);
  equal(f.trace, []);
});
scenario('C009', 'required pair composes exact sorted private candidate', () => {
  const f = registryFixture(false);
  const manifest = ok(build(f));
  equal(Object.keys(manifest).sort(), ['disabled','enabled','profileId','profileRevision','purpose']);
  equal([manifest.purpose, manifest.profileId, manifest.profileRevision], [PURPOSE, PROFILE, 1]);
  equal(manifest.enabled.map((x) => [x.messageId,x.variant,x.schemaRevision,x.descriptorRevision]), [
    [603,'status-request',1,1], [604,'authority-outcome-unknown',1,1],
  ]);
  equal(manifest.enabled.map((x) => x.dependencies), [[key604()], []]);
  equal(manifest.enabled.map((x) => x.receipt), [{kind:'none'}, {kind:'statusDetail',frameBytes:343,detailBytes:135}]);
  equal(manifest.disabled, []);
  equal(f.trace, []);
  check(frozen(manifest));
});
scenario('C010', 'optional absent 601 explicitly disabled', () => {
  const f = registryFixture();
  equal(f.manifest.disabled, [key601()]);
  equal(f.manifest.enabled.map((x) => x.messageId), [603,604]);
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
    for (const name of ['decode','scope','owner','phase','handle']) equal(selected[name], original[name]);
  }
  independent(f.manifest.disabled[0], requirement(f,601));
  independent(f.manifest.enabled[1].receipt, requirement(f,604).receipt);
  f.descriptors[0].dependencies[0].schemaRevision = 9;
  requirement(f,604).receipt.detailBytes = 0;
  equal(f.manifest.enabled[0].dependencies, [key604()]);
  equal(f.manifest.enabled[1].receipt.detailBytes, 135);
  check(frozen(f.manifest));
});
scenario('C013', 'missing required 603 refuses whole candidate', () => {
  bad((f) => { f.descriptors.shift(); f.evidence.shift(); });
});
scenario('C014', 'missing required 604 refuses whole candidate', () => {
  bad((f) => { f.descriptors.pop(); f.evidence.pop(); });
});
scenario('C015', 'empty requirement set is not a profile', () => {
  bad((f) => { f.plan.requirements = []; f.descriptors = []; f.evidence = []; });
});
scenario('C016', 'wrong purpose profile and requirement dispositions refuse', () => {
  for (const [field,value] of [['purpose','live'],['profileId','other'],['profileRevision',2]])
    bad((f) => { f.plan[field] = value; });
  bad((f) => { requirement(f,603).required = false; });
  bad((f) => { requirement(f,601).required = true; });
});
scenario('C017', 'missing concrete decoder refuses', () => {
  bad((f) => { delete f.descriptors[0].decode; });
  bad((f) => { f.descriptors[0].decode = null; });
});
scenario('C018', 'missing scope predicate refuses', () => {
  bad((f) => { delete f.descriptors[0].scope; });
});
scenario('C019', 'missing owner predicate refuses', () => {
  bad((f) => { delete f.descriptors[0].owner; });
});
scenario('C020', 'missing phase predicate refuses', () => {
  bad((f) => { delete f.descriptors[0].phase; });
});
scenario('C021', 'missing handler refuses', () => {
  bad((f) => { delete f.descriptors[0].handle; });
});
scenario('C022', 'missing required evidence refuses', () => {
  bad((f) => { f.evidence.pop(); });
  bad((f) => { f.evidence = []; });
});
scenario('C023', 'stale schema descriptor and profile revisions refuse', () => {
  for (const field of ['schemaRevision','descriptorRevision','profileRevision']) {
    bad((f) => { f.descriptors[0][field] = 2; });
    bad((f) => { f.evidence[0][field] = 2; });
  }
});
scenario('C024', 'different callable identity cannot reuse evidence', () => {
  for (const field of ['decode','scope','owner','phase','handle'])
    bad((f) => { f.evidence[0][field] = () => { throw Error('must not invoke'); }; });
});
scenario('C025', 'failed or not-run evidence refuses', () => {
  for (const field of ['positive','negative']) for (const value of ['FAIL','NOT_RUN',undefined])
    bad((f) => { f.evidence[0][field] = value; });
});
scenario('C026', 'canonical direction context class and cap enforced', () => {
  for (const [field,value] of [['direction','A→P'],['context','T'],['trafficClass','critical'],['maxEncodedBytes',8192]])
    bad((f) => { f.descriptors[0][field] = value; });
});
scenario('C027', 'unknown or unselected variant cannot activate', () => {
  bad((f) => { f.descriptors[0].variant = 'unknown'; });
  bad((f) => { f.descriptors[0].messageId = 999; });
  bad((f) => { f.descriptors.push({...f.descriptors[0],...key601()}); });
});
scenario('C028', 'duplicate requirements descriptors and evidence refuse', () => {
  bad((f) => { f.plan.requirements.push(f.plan.requirements[0]); });
  bad((f) => { f.descriptors.push(f.descriptors[0]); });
  bad((f) => { f.evidence.push(f.evidence[0]); });
});
scenario('C029', 'orphan descriptor or evidence refuses', () => {
  bad((f) => { f.plan.requirements = f.plan.requirements.filter((x) => x.messageId !== 603); });
  bad((f) => { f.evidence.push({...f.evidence[0],...key601()}); });
});
scenario('C030', 'unknown or contradictory dependency refuses', () => {
  bad((f) => { requirement(f,603).dependencies = [{...key604(),messageId:999}]; });
  bad((f) => { f.descriptors[0].dependencies = []; });
  bad((f) => { requirement(f,603).dependencies = []; f.descriptors[0].dependencies = []; });
});
scenario('C031', 'required dependency on disabled optional refuses', () => {
  bad((f) => { requirement(f,603).dependencies = [key601()]; f.descriptors[0].dependencies = [key601()]; });
});
scenario('C032', 'cycles and repeated dependency edges refuse', () => {
  bad((f) => { requirement(f,604).dependencies = [key603()]; f.descriptors[1].dependencies = [key603()]; });
  bad((f) => { requirement(f,603).dependencies = [key604(),key604()]; f.descriptors[0].dependencies = [key604(),key604()]; });
});
scenario('C033', 'oversized composition arrays and invalid array shapes refuse', () => {
  bad((f) => { f.plan.requirements = Array(73).fill(f.plan.requirements[0]); });
  bad((f) => { f.descriptors = Array(73).fill(f.descriptors[0]); });
  bad((f) => { f.evidence = Array(73).fill(f.evidence[0]); });
  bad((f) => { delete f.descriptors[0]; });
  bad((f) => { f.evidence.extra = true; });
});
scenario('C034', 'more than sixteen dependencies refuses before closure', () => {
  bad((f) => { requirement(f,603).dependencies = Array.from({length:17},key604); });
  bad((f) => { f.descriptors[0].dependencies = Array.from({length:17},key604); });
});
scenario('C035', 'own-data reflection rejects accessors prototypes symbols and hidden keys', () => {
  let calls = 0;
  bad((f) => { Object.defineProperty(f.descriptors[0],'decode',{enumerable:true,get(){ calls++; return () => {}; }}); });
  bad((f) => { Object.setPrototypeOf(f.descriptors[0], { inherited: true }); });
  bad((f) => { f.evidence[0][Symbol('hidden')] = true; });
  bad((f) => { Object.defineProperty(f.plan,'purpose',{enumerable:false}); });
  equal(calls,0);
});
scenario('C036', 'malformed receipt applicability and counts refuse', () => {
  bad((f) => { requirement(f,603).receipt = {kind:'statusDetail',frameBytes:252,detailBytes:74}; });
  bad((f) => { requirement(f,604).receipt = {kind:'none'}; });
  for (const value of [NaN,Infinity,-1,0,1.5,'343',undefined])
    bad((f) => { f.evidence[1].receipt.frameBytes = value; });
});
scenario('C037', 'synthetic complete frame size bound inclusive', () => {
  for (const cap of [2048,4096,8192]) {
    equal(fitsStatusDetail(cap,0,cap), true);
    equal(fitsStatusDetail(cap+1,0,cap), false);
  }
  for (const value of [0,-1,NaN,Infinity,1.5,'2048'])
    equal(fitsStatusDetail(value,0,2048),false);
  equal(fitsStatusDetail(1,0,123),false);
});
scenario('C038', 'synthetic logical detail bound inclusive', () => {
  equal(fitsStatusDetail(8192,2048,8192),true);
  equal(fitsStatusDetail(8192,2049,8192),false);
  for (const value of [-1,-0,NaN,Infinity,1.5,'135'])
    equal(fitsStatusDetail(343,value,8192),false);
});
scenario('C039', 'contradictory selected receipt size refuses despite fitting cap', () => {
  bad((f) => { f.evidence[1].receipt.frameBytes = 342; });
  bad((f) => { f.evidence[1].receipt.detailBytes = 134; });
  bad((f) => { requirement(f,604).receipt.frameBytes = 344; f.evidence[1].receipt.frameBytes = 344; });
});
scenario('C040', 'failed candidate invokes no capability and preserves prior manifest', () => {
  bad((f) => { f.evidence[1].purpose = 'live'; });
  const f = registryFixture();
  const previous = f.manifest;
  const priorMetadata = JSON.stringify(previous);
  f.descriptors[0].decode = () => { throw f.sentinel; };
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
  reject(decodeFrame(input, routeFor(603, 1, { routeCap: cap, ...route }), f.manifest, f.parse), reason);
  equal(f.trace, [], 'early frame failure reached a capability');
  equal(f.handled, []);
}

scenario('C041', 'literal 603 header with 100 body bytes', () => {
  headerGood(structuralFrame('52 50 01 01 02 5b 00 00 00 00 00 64',100),603,100);
});
scenario('C042', 'literal 604 maximum ordinary frame header', () => {
  headerGood(structuralFrame('52 50 01 01 02 5c 00 00 00 00 1f f4',8180),604,8180);
});
scenario('C043', 'literal 603 maximum per-type frame header', () => {
  headerGood(structuralFrame('52 50 01 01 02 5b 00 00 00 00 07 f4',2036),603,2036,'json',2048);
});
scenario('C044', 'literal 903 raw chunk structural recognition only', () => {
  const bytes = structuralFrame('52 50 01 01 03 87 00 00 00 00 0e 02',3586);
  headerGood(bytes,903,3586,'rawChunk',4096);
  frameRejected(bytes,'reservedType',4096);
});
scenario('C045', 'nonzero offset view uses exact span rather than backing length', () => {
  const source = literalFrame(603);
  const backing = new Uint8Array(9000).fill(0xa5);
  backing.set(source,37);
  const view = new Uint8Array(backing.buffer,37,source.length);
  headerGood(view,603,240,'json',2048);
  const f = registryFixture();
  const result = ok(decodeFrame(view,routeFor(603),f.manifest,f.parse));
  equal(result,{messageId:603,body:statusBody(603)});
  equal(f.trace,['phase:603','parse:ordinary:2036','decode:603','scope:603','owner:603']);
  equal(f.handled,[]);
});
scenario('C046', 'prefix suffix and input bytes remain untouched', () => {
  const source = literalFrame(604);
  const backing = new Uint8Array(source.length+23).fill(0x9b);
  backing.set(source,7);
  const view = backing.subarray(7,7+source.length);
  const snapshot = Array.from(backing);
  const metadata = headerGood(view,604,286);
  const f = registryFixture();
  const decoded = ok(decodeFrame(view,routeFor(604),f.manifest,f.parse));
  equal(Array.from(backing),snapshot);
  equal(decoded,{messageId:604,body:statusBody(604)});
  view.fill(0);
  equal(metadata,{messageId:604,bodyLength:286,frameBytes:298,bodyKind:'json'});
  equal(decoded,{messageId:604,body:statusBody(604)});
  check(frozen(decoded));
});
scenario('C047', 'every short complete frame length zero through eleven', () => {
  for (let length=0;length<12;length++) {
    const bytes = new Uint8Array(length);
    reject(decodeFrameHeader(bytes,8192),'frameTooShort');
    frameRejected(bytes,'frameTooShort');
  }
});
scenario('C048', 'header-only invalid and one-byte body structurally valid', () => {
  const empty = makeFrame(603,new Uint8Array(0));
  reject(decodeFrameHeader(empty,2048),'invalidLength');
  frameRejected(empty,'invalidLength');
  const minimal = makeFrame(603,'0');
  headerGood(minimal,603,1,'json',2048);
  const f = registryFixture();
  reject(decodeFrame(minimal,routeFor(603),f.manifest,f.parse),'schemaMismatch');
  equal(f.trace,['phase:603','parse:ordinary:2036','decode:603']);
  equal(f.handled,[]);
});
scenario('C049', 'route cap exact equality and one byte over', () => {
  for (const cap of [2048,4096,8192]) {
    const exact = makeFrame(604,new Uint8Array(cap-12));
    headerGood(exact,604,cap-12,'json',cap);
    const over = makeFrame(604,new Uint8Array(cap-11));
    reject(decodeFrameHeader(over,cap),'oversize');
    frameRejected(over,'oversize',cap);
  }
  // Actual span bound wins before malformed magic is inspected.
  reject(decodeFrameHeader(new Uint8Array(2049),2048),'oversize');
});
scenario('C050', 'per-type frame cap equality and one byte over', () => {
  for (const [id,cap,kind] of [[603,2048,'json'],[201,4096,'json'],[903,4096,'rawChunk'],[604,8192,'json']]) {
    headerGood(makeFrame(id,new Uint8Array(cap-12)),id,cap-12,kind);
    const over = makeFrame(id,new Uint8Array(cap-11));
    reject(decodeFrameHeader(over,8192),'oversize');
    frameRejected(over,'oversize');
  }
});
scenario('C051', 'invalid trusted route cap is an integrity fault', () => {
  for (const cap of [0,-1,12,2047,2049,8193,NaN,Infinity,'2048',undefined]) {
    throws(() => decodeFrameHeader(literalFrame(603),cap),'Invalid trusted frame route cap');
    const f = registryFixture();
    throws(() => decodeFrame(literalFrame(603),routeFor(603,1,{routeCap:cap}),f.manifest,f.parse),
      'Invalid trusted frame route cap');
    equal(f.trace,[]);
    equal(f.handled,[]);
  }
});
scenario('C052', 'invalid and reversed magic reject before body', () => {
  for (const magic of [[0,0x50],[0x52,0],[0x50,0x52]]) {
    const bytes=literalFrame(603);
    bytes.set(magic,0);
    reject(decodeFrameHeader(bytes,8192),'badMagic');
    frameRejected(bytes,'badMagic');
  }
});
scenario('C053', 'framing version zero future and max reject', () => {
  for (const version of [0,2,255]) {
    const bytes=literalFrame(603);
    bytes[2]=version;
    reject(decodeFrameHeader(bytes,8192),'unsupportedVersion');
    frameRejected(bytes,'unsupportedVersion');
  }
});
scenario('C054', 'codec version zero future and max reject', () => {
  for (const version of [0,2,255]) {
    const bytes=literalFrame(603);
    bytes[3]=version;
    reject(decodeFrameHeader(bytes,8192),'unsupportedVersion');
    frameRejected(bytes,'unsupportedVersion');
  }
});
scenario('C055', 'any reserved flag bits reject', () => {
  for (const flags of [[0,1],[1,0],[255,255]]) {
    const bytes=literalFrame(603);
    bytes.set(flags,6);
    reject(decodeFrameHeader(bytes,8192),'invalidFlags');
    frameRejected(bytes,'invalidFlags');
  }
});
scenario('C056', 'declared length zero short long max and wrong endian reject', () => {
  for (const declared of [0,99,101,0xffffffff,0x64000000]) {
    const bytes=makeFrame(603,new Uint8Array(100),declared);
    reject(decodeFrameHeader(bytes,8192),'invalidLength');
    frameRejected(bytes,'invalidLength');
  }
});
scenario('C057', 'trailing byte and concatenated frame are not a complete unit', () => {
  const first=literalFrame(603);
  const second=literalFrame(604);
  for (const extra of [new Uint8Array([0x20]),second]) {
    const bytes=new Uint8Array(first.length+extra.length);
    bytes.set(first);
    bytes.set(extra,first.length);
    reject(decodeFrameHeader(bytes,8192),'invalidLength');
    frameRejected(bytes,'invalidLength');
  }
});
scenario('C058', 'unknown reserved numeric ID rejects before body', () => {
  for (const id of [0,100,606,999,65535,0x5b02]) {
    const bytes=makeFrame(id,'{}');
    reject(decodeFrameHeader(bytes,8192),'unsupportedType');
    frameRejected(bytes,'unsupportedType');
  }
});
scenario('C059', 'known unselected JSON reservations have no selected decode', () => {
  for (const id of [101,501,601,602,605,703,1105]) {
    const bytes=makeFrame(id,'{}');
    headerGood(bytes,id,2);
    frameRejected(bytes,'reservedType');
  }
});
scenario('C060', 'raw chunk cannot fall back to generic JSON', () => {
  const bytes=makeFrame(903,'{}');
  headerGood(bytes,903,2,'rawChunk');
  frameRejected(bytes,'reservedType');
  const invalidBody=makeFrame(903,new Uint8Array([0xff,0xff]));
  frameRejected(invalidBody,'reservedType');
});
scenario('C061', 'non-byte views arbitrary objects and subclasses reject', () => {
  const source=literalFrame(603);
  class DerivedBytes extends Uint8Array {}
  for (const input of [null,undefined,603,'bytes',Array.from(source),source.buffer,
    new DataView(source.buffer),new Uint16Array(32),new Uint8ClampedArray(source),
    new DerivedBytes(source),Object.create(Uint8Array.prototype)]) {
    reject(decodeFrameHeader(input,8192),'invalidBytes');
    frameRejected(input,'invalidBytes');
  }
  let reads=0;
  const impostor={get byteLength(){ reads++; return 252; },get buffer(){ reads++; return source.buffer; }};
  frameRejected(impostor,'invalidBytes');
  equal(reads,0);
});
scenario('C062', 'shared resizable and detached backing buffers reject', () => {
  // SharedArrayBuffer is not exposed in every browser context. The hosted
  // harness must provide cross-origin isolation for this mandatory case.
  check(typeof SharedArrayBuffer==='function','SharedArrayBuffer unavailable');
  const shared=new Uint8Array(new SharedArrayBuffer(252));
  shared.set(literalFrame(603));
  const resizable=new ArrayBuffer(252,{maxByteLength:512});
  check(resizable.resizable===true,'resizable ArrayBuffer unavailable');
  const tracking=new Uint8Array(resizable);
  const fixed=new Uint8Array(resizable,0,252);
  tracking.set(literalFrame(603));
  const detached=literalFrame(603);
  structuredClone(detached.buffer,{transfer:[detached.buffer]});
  equal(detached.byteLength,0);
  for (const input of [shared,tracking,fixed,detached]) {
    reject(decodeFrameHeader(input,8192),'invalidBytes');
    frameRejected(input,'invalidBytes');
  }
});
scenario('C063', 'truncated subview cannot borrow missing bytes from backing', () => {
  const source=literalFrame(603);
  const backing=new Uint8Array(source.length+40);
  backing.set(source,20);
  const shortHeader=backing.subarray(20,31);
  const shortBody=backing.subarray(20,20+source.length-1);
  reject(decodeFrameHeader(shortHeader,8192),'frameTooShort');
  reject(decodeFrameHeader(shortBody,8192),'invalidLength');
  frameRejected(shortHeader,'frameTooShort');
  frameRejected(shortBody,'invalidLength');
});
scenario('C064', 'route direction phase and selection reject before parse', () => {
  const bytes=literalFrame(603);
  for (const change of [{direction:'A→P'},{phase:'recovering'},{phase:'inactive'},{activeVerified:false}]) {
    frameRejected(bytes,'ineligibleRoute',8192,change);
  }
  const f=registryFixture();
  f.decisions.phase=false;
  reject(decodeFrame(bytes,routeFor(603),f.manifest,f.parse),'ineligibleRoute');
  equal(f.trace,['phase:603']);
  equal(f.handled,[]);
  f.trace.length=0;
  const absent={...f.manifest,enabled:f.manifest.enabled.filter((x)=>x.messageId!==603)};
  reject(decodeFrame(bytes,routeFor(603),absent,f.parse),'reservedType');
  equal(f.trace,[]);
  equal(f.handled,[]);
});

// Remaining C065–C176 are appended before the hosted qualification packet.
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
