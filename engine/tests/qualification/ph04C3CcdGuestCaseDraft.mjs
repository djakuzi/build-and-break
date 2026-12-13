// PH04.6F.2 review-only one-shot guest case and worker stdout framing.
// No process, filesystem, network, candidate import or top-level execution.
// The trusted supervisor must enforce fresh worker/VM, timeout, byte limits,
// UID/resource boundaries and terminate the worker after either outcome.
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {runCcdCase} from './ph04C3CcdNativeDraft.mjs';
const REPORT_BYTES=262144;
const PREFIX='PH04_CCD_REPORT ';
const FRAME_BYTES=PREFIX.length+REPORT_BYTES+1;
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
function selectRequest(q){
  if(!exact(q,['caseIndex','runtime','key'])||!Number.isSafeInteger(q.caseIndex)||
    q.caseIndex<0||q.caseIndex>=138)throw Error('guest-request');
  const runtime=q.caseIndex<69?'node':'chromium';
  const f=buildPlan()[q.caseIndex%69];
  if(q.runtime!==runtime||q.key!==f.key)throw Error('guest-request-binding');
  return Object.freeze({caseIndex:q.caseIndex,runtime,key:f.key});
}
function rawReportOK(raw,key){
  if(typeof raw!=='string'||raw.length===0||raw.length>REPORT_BYTES||!/^[\x20-\x7e]+$/.test(raw))
    throw Error('guest-report-boundary');
  let r;try{r=JSON.parse(raw);}catch{throw Error('guest-report-json');}
  if(JSON.stringify(r)!==raw)throw Error('guest-report-canonical');
  // Only a framing/scope gate here. Independent host checks all fields and physics.
  if(!exact(r,['key','settings','configuration','initial','samples','cleanup','outstanding',
    'nativeUpdateStatus','contactEvidence','nativeQualification'])||r.key!==key||
    r.outstanding!==0||r.nativeUpdateStatus!=='UNOBSERVED'||
    r.contactEvidence!=='LAST_UPDATE_CACHE_ONLY'||r.nativeQualification!=='NOT_EVALUATED')
    throw Error('guest-report-scope');
  return raw;
}
function decodeWorkerStdout(q,stdout){
  const request=selectRequest(q);
  // One LF-terminated ASCII frame, no other stdout or CR. Bound before parsing.
  // Root serial log extraction is separate; never pass a full VM log here.
  if(typeof stdout!=='string'||stdout.length>FRAME_BYTES||!stdout.startsWith(PREFIX)||
    !stdout.endsWith('\n')||stdout.indexOf('\n')!==stdout.length-1)
    throw Error('guest-stdout-frame');
  return rawReportOK(stdout.slice(PREFIX.length,-1),request.key);
}
function createGuestCaseRunner(runCase=runCcdCase){
  if(typeof runCase!=='function')throw TypeError('guest-case-runner');
  let consumed=false;
  return async function execute(initializer,q){
    if(consumed)throw Error('guest-worker-consumed');
    // Consume on entry, including bad input and failure; never retry in this worker.
    consumed=true;
    const request=selectRequest(q);
    if(typeof initializer!=='function')throw TypeError('guest-initializer');
    let initCalls=0,initFault=false,initDone=false;
    const once=async()=>{
      if(++initCalls!==1){initFault=true;throw Error('guest-initializer-reuse');}
      try{const module=await initializer();initDone=true;return module;}catch(e){initFault=true;throw e;}
    };
    const report=await runCase(once,request.key);
    if(initCalls!==1||initFault||!initDone)throw Error('guest-initializer-count');
    // JSON serialization is not an authenticity proof. Host must independently
    // validate raw bytes and observed process state. Exceptions escape with no frame.
    const raw=rawReportOK(JSON.stringify(report),request.key);
    return PREFIX+raw+'\n';
  };
}
export {createGuestCaseRunner,decodeWorkerStdout,selectRequest,REPORT_BYTES,FRAME_BYTES,PREFIX};
