// DC07.6 ordered C001–C176 qualification register, populated in scoped packets.
// C001–C040: reservation metadata and atomic qualification composition.
import { reservedMessages, readReservedMessage } from '../../src/match/protocol/registry/messageIds.const.ts';
import { createEnabledRegistry, fitsStatusDetail } from '../../src/match/protocol/registry/createEnabledRegistry.ts';
import {
  RESERVED_ORACLE, HISTORICAL_IDS, PROFILE, PURPOSE, registryFixture,
  check, equal, frozen, independent, ok, reject, throws,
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

// Remaining C041–C176 are appended before the hosted qualification packet.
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
