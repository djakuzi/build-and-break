// Separate mock-only replay. Never returns an enum admission anchor.
import {createHash} from 'node:crypto';
import {inspectEnumReports,runtimeVersions} from './ph04C3CcdEnumEvidenceDraft.mjs';
import {auditEnumSerial,replayEnumEvidence,caps} from './ph04C3CcdEnumRetainedDraft.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const mockSha256=hash(Buffer.from("export default async function(){return {EMotionQuality_Discrete:0,EMotionQuality_LinearCast:1};}\n"));
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function need(ok,label){if(!ok)throw Error(label);}
function json(b){
  need(b.every(x=>x>=32&&x<=126),'ascii');
  const raw=b.toString('ascii'),v=JSON.parse(raw);
  need(JSON.stringify(v)===raw,'canonical');return v;
}
function replayMockEnum(anchor,input){
  need(exact(anchor,['runId','headSha','ramdiskSha256','receiptSha256','serial'])&&
    typeof anchor.runId==='string'&&/^[1-9][0-9]{0,19}$/.test(anchor.runId)&&hex(anchor.headSha,40)&&
    hex(anchor.ramdiskSha256,64)&&hex(anchor.receiptSha256,64)&&exact(anchor.serial,['node','chromium']),'anchor');
  need(exact(input,Object.keys(caps)),'inventory');
  const files=Object.fromEntries(Object.entries(caps).map(([n,cap])=>{
    const b=input[n];need(b instanceof Uint8Array&&b.byteLength>0&&b.byteLength<=cap,'size:'+n);return [n,Buffer.from(b)];
  }));
  need(hash(files['receipt.json'])===anchor.receiptSha256,'receipt');
  const manifest={scope:'SYNTHETIC_ENUM_ONLY',candidateDownloaded:false,candidateExecuted:false,mockSha256,
    runId:anchor.runId,runAttempt:'1',headSha:anchor.headSha,probeGitBlob:'b39896425b9e79f4166c0283bc5ccfb72da3a1c9',
    ramdiskSha256:anchor.ramdiskSha256,runtimeVersions};
  need(same(json(files['manifest.json']),manifest),'mock-manifest');
  const receipt={schema:'PH04_CCD_ENUM_EVIDENCE_V1',manifest,
    files:Object.fromEntries(Object.keys(files).filter(n=>n!=='receipt.json').sort().map(n=>[n,{bytes:files[n].length,sha256:hash(files[n])}])),
    scope:'SYNTHETIC_ENUM_ONLY',nativeQualification:'NOT_ESTABLISHED'};
  need(same(json(files['receipt.json']),receipt),'receipt-files');
  const obs=json(files['observations.json']),reports={};
  need(exact(obs,['node','chromium']),'observations');
  for(const mode of ['node','chromium']){
    const o=obs[mode],a=anchor.serial[mode],s=files['guest-'+mode+'.log'],r=files[mode+'-report.json'];
    need(exact(a,['sha256','bytes','peakBytes'])&&hex(a.sha256,64)&&int(a.bytes,1,2097152)&&
      int(a.peakBytes,1,536870912)&&a.bytes===s.length&&a.sha256===hash(s),'serial-anchor');
    need(exact(o,['runtime','elapsedMs','vmExit','workerExit','remainingTasks','oomKills','afterCleanup','peakBytes',
      'serialSha256','reportSha256','boundaryVerified','cleanupVerified'])&&o.runtime===mode&&int(o.elapsedMs,1,120000)&&
      o.vmExit===0&&o.workerExit===0&&o.remainingTasks===0&&o.oomKills===0&&o.afterCleanup===0&&
      o.peakBytes===a.peakBytes&&o.serialSha256===a.sha256&&o.reportSha256===hash(r)&&
      o.boundaryVerified===true&&o.cleanupVerified===true,'observation');
    json(r);reports[mode]=r.toString('ascii');auditEnumSerial(s,mode,o,reports[mode]);
  }
  const v=inspectEnumReports(reports);
  need(v.status==='ENUM_OBSERVATIONS_MATCH_SOURCE'&&same(json(files['verdict.json']),v),'verdict');
  let rejected=false;try{replayEnumEvidence(anchor,files);}catch{rejected=true;}
  need(rejected,'native-decoder-must-reject-mock');
  return {status:'MOCK_ENUM_RETAINED_REPLAY_PASS',files:8,runtimes:2,scope:'SYNTHETIC_ENUM_ONLY',
    nativeDecoderRejected:true,nativeAdmissionEligible:false,liveHostChecks:'NOT_REPLAYABLE',nativeQualification:'NOT_ESTABLISHED'};
}
export {replayMockEnum,mockSha256};
