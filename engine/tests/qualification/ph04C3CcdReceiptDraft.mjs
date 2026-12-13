// Trusted host receipt format, no filesystem, archive extraction or candidate import.
// Expected receipt digest/run identity must be supplied by a separate custody layer.
// A digest alone does not authenticate its producer or establish live VM containment.
import {createHash} from 'node:crypto';
import {requestOK,enumParityOK,inspectTransportCase,limits} from './ph04C3CcdCaseTransportDraft.mjs';
import {extractSerial} from './ph04C3CcdSupervisorBridgeDraft.mjs';
const fileCaps=Object.freeze({'request.json':1024,'serial.log':limits.serialBytes,'report.json':limits.reportBytes,
  'record.json':2*limits.reportBytes+4096,'verdict.json':65536,'receipt.json':4096});
const names=Object.keys(fileCaps), payloadNames=names.filter(n=>n!=='receipt.json');
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
const hex=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const require=(ok,code)=>{if(!ok)throw Error(code);};
const sha=b=>createHash('sha256').update(b).digest('hex');
const encode=x=>Buffer.from(JSON.stringify(x),'utf8');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function contextOK(c){
  return exact(c,['runId','head','enumEvidenceSha256'])&&typeof c.runId==='string'&&
    /^[1-9][0-9]{0,19}$/.test(c.runId)&&hex(c.head,40)&&hex(c.enumEvidenceSha256,64);
}
function decode(b){
  require(b.every(x=>x>=32&&x<=126),'json-ascii');
  const raw=b.toString('utf8');
  let o;try{o=JSON.parse(raw);}catch{throw Error('json-parse');}
  require(JSON.stringify(o)===raw,'json-canonical');
  return o;
}
function copyBytes(b,name){
  require(b instanceof Uint8Array&&b.byteLength>0&&b.byteLength<=fileCaps[name],'file-size:'+name);
  return Buffer.from(b);
}
function compareSerial(q,o,raw,serial){
  const s=extractSerial(q,serial);
  require(s.raw===raw,'serial-report-mismatch');
  for(const k of ['caseIndex','runtime','workerExit','remainingTasks','oomKills','afterCleanup','peakBytes','reportCount'])
    require(s[k]===o[k],'serial-observation:'+k);
}
function verdictFor(q,o,raw,enums){
  const v=inspectTransportCase(q,o,raw,enums);
  require(!['INVALID_TRANSPORT','INVALID_REPORT'].includes(v.status),'case-invalid:'+v.status);
  return v;
}
function receiptFor(q,c,enums,files){
  return {schema:'PH04_CCD_RECEIPT_V1',runId:c.runId,head:c.head,
    enumEvidenceSha256:c.enumEvidenceSha256,enumMapSha256:sha(encode(enums)),
    caseIndex:q.caseIndex,runtime:q.runtime,key:q.key,
    files:Object.fromEntries(payloadNames.map(n=>[n,{bytes:files[n].length,sha256:sha(files[n])}]))};
}
// Host writer, after independently verified live observations. Invalid/aborted
// runs need a separate diagnostic retention path; never fabricate complete files.
function createCaseFiles(q,o,raw,serial,c,enums){
  require(requestOK(q)&&contextOK(c)&&enumParityOK(enums),'writer-input');
  require(typeof raw==='string'&&raw.length>0&&raw.length<=limits.reportBytes&&/^[\x20-\x7e]+$/.test(raw),'raw-bound');
  const serialBytes=copyBytes(serial,'serial.log');
  const verdict=verdictFor(q,o,raw,enums);
  compareSerial(q,o,raw,serialBytes);
  const files={'request.json':encode(q),'serial.log':serialBytes,'report.json':Buffer.from(raw,'ascii'),
    'record.json':encode({request:q,observation:o,raw}),'verdict.json':encode(verdict)};
  files['receipt.json']=encode(receiptFor(q,c,enums,files));
  for(const n of names)copyBytes(files[n],n);
  return {files,receiptSha256:sha(files['receipt.json']),verdict};
}
// Input file map must come from a bounded safe archive reader. No path traversal,
// symlink, duplicate ZIP entry or archive identity checks are provided here.
function replayCaseFiles(q,c,enums,expectedReceiptSha256,input){
  require(requestOK(q)&&contextOK(c)&&enumParityOK(enums)&&hex(expectedReceiptSha256,64),'replay-input');
  require(exact(input,names),'file-inventory');
  const files=Object.fromEntries(names.map(n=>[n,copyBytes(input[n],n)]));
  require(sha(files['receipt.json'])===expectedReceiptSha256,'receipt-digest');
  const receipt=decode(files['receipt.json']);
  require(same(receipt,receiptFor(q,c,enums,files)),'receipt-payload');
  const request=decode(files['request.json']),record=decode(files['record.json']);
  require(same(request,q)&&exact(record,['request','observation','raw'])&&same(record.request,q),'record-request');
  require(files['report.json'].every(x=>x>=32&&x<=126),'report-ascii');
  const raw=files['report.json'].toString('utf8');
  require(record.raw===raw,'record-report');
  const verdict=verdictFor(q,record.observation,raw,enums);
  compareSerial(q,record.observation,raw,files['serial.log']);
  require(same(decode(files['verdict.json']),verdict),'verdict-replay');
  return {status:'RETAINED_CASE_REPLAY_PASS',record,verdict,receiptSha256:expectedReceiptSha256,
    liveHostChecks:'NOT_REPLAYABLE',nativeQualification:'NOT_ESTABLISHED'};
}
export {createCaseFiles,replayCaseFiles,fileCaps};
