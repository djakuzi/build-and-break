// PH04.6F.2 review-only trusted transport plan and independent host gate.
// No VM launcher, candidate import, acquisition, execution or receipt authentication.
// Trusted host must produce observation and enum inputs from separately verified evidence.
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {inspectCcdReport,MAX_REPORT_BYTES} from './ph04C3CcdHostReportDraft.mjs';
const runtimeVersions=Object.freeze({node:'v24.23.0',chromium:'159.0.8154.6'});
const candidateSha256='c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e';
const limits=Object.freeze({caseMs:120000,peakBytes:536870912,tasks:128,cpuCount:1,
  swapBytes:0,scratchBytes:134217728,serialBytes:2097152,reportBytes:MAX_REPORT_BYTES,
  casesPerShard:6,shards:23,maxParallel:2,jobMinutes:20});
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
function requests(){
  return Object.keys(runtimeVersions).flatMap(runtime=>buildPlan().map(f=>({runtime,key:f.key})))
    .map((q,caseIndex)=>({caseIndex,...q}));
}
function requestOK(q){
  if(!exact(q,['caseIndex','runtime','key'])||!int(q.caseIndex,0,137))return false;
  const expected=requests()[q.caseIndex];
  return expected.runtime===q.runtime&&expected.key===q.key;
}
function shardRequests(shard){
  if(!int(shard,0,limits.shards-1))throw Error('shard-index');
  return requests().slice(shard*limits.casesPerShard,(shard+1)*limits.casesPerShard);
}
// Numerical enum values must come from pinned actual runtime parity evidence;
// static declarations only establish names/types, never these values.
function enumParityOK(e){
  const pair=x=>exact(x,['discrete','linearCast'])&&int(x.discrete,0,0x7fffffff)&&
    int(x.linearCast,0,0x7fffffff)&&x.discrete!==x.linearCast;
  return exact(e,['node','chromium'])&&pair(e.node)&&pair(e.chromium)&&
    e.node.discrete===e.chromium.discrete&&e.node.linearCast===e.chromium.linearCast;
}
function observationOK(o,q){
  return exact(o,['caseIndex','runtime','version','candidateSha256','elapsedMs','vmExit','workerExit',
    'remainingTasks','afterCleanup','oomKills','peakBytes','timedOut','boundaryVerified',
    'cleanupVerified','reportCount'])&&o.caseIndex===q.caseIndex&&o.runtime===q.runtime&&
    o.version===runtimeVersions[q.runtime]&&o.candidateSha256===candidateSha256&&
    int(o.elapsedMs,1,limits.caseMs)&&o.vmExit===0&&o.workerExit===0&&o.remainingTasks===0&&
    o.afterCleanup===0&&o.oomKills===0&&int(o.peakBytes,1,limits.peakBytes)&&o.timedOut===false&&
    o.boundaryVerified===true&&o.cleanupVerified===true&&o.reportCount===1;
}
function inspectTransportCase(q,o,raw,enumByRuntime){
  const fail=reason=>({status:'INVALID_TRANSPORT',reason,caseIndex:requestOK(q)?q.caseIndex:null,
    nativeQualification:'NOT_ESTABLISHED'});
  if(!requestOK(q))return fail('request');
  if(!enumParityOK(enumByRuntime))return fail('enum-parity');
  if(!observationOK(o,q))return fail('trusted-observation');
  const verdict=inspectCcdReport({runtime:q.runtime,key:q.key,...enumByRuntime[q.runtime]},raw);
  return {...verdict,caseIndex:q.caseIndex};
}
// Aggregation over already verified transport records, NOT over uploaded ZIPs.
// The next layer must verify hashes, file inventory, run identity and live host
// provenance before calling this function. Do not equate complete evidence with
// a full CCD gate. Keep all nonpass outcomes instead of dropping failed rows.
function inspectTransportCampaign(records,enumByRuntime){
  const counts={SCOPED_OBSERVATIONS_PASS:0,SCOPED_KINEMATIC_FAIL:0,SCOPED_CACHE_DISCREPANCY:0,
    SCOPED_INCONCLUSIVE:0,INVALID_REPORT:0,INVALID_TRANSPORT:0};
  const errors=[],verdicts=[],seen=new Set();
  if(!enumParityOK(enumByRuntime))errors.push('enum-parity');
  if(!Array.isArray(records)||records.length!==138)return {status:'INCOMPLETE_OR_INVALID',errors:['campaign-count',...errors],
    counts,verdicts,nativeQualification:'NOT_ESTABLISHED'};
  for(let i=0;i<records.length;i++){
    const r=records[i];
    if(!exact(r,['request','observation','raw'])||!requestOK(r.request)){errors.push('record:'+i);continue;}
    const idx=r.request.caseIndex;
    if(seen.has(idx)){errors.push('duplicate:'+idx);continue;}
    seen.add(idx);
    if(idx!==i)errors.push('order:'+i);
    const v=inspectTransportCase(r.request,r.observation,r.raw,enumByRuntime);
    counts[v.status]++;verdicts.push(v);
  }
  for(const q of requests())if(!seen.has(q.caseIndex))errors.push('missing:'+q.caseIndex);
  const invalid=errors.length||counts.INVALID_REPORT||counts.INVALID_TRANSPORT;
  const status=invalid?'INCOMPLETE_OR_INVALID':
    counts.SCOPED_KINEMATIC_FAIL||counts.SCOPED_CACHE_DISCREPANCY?'COMPLETE_SCOPED_FAILURE':
    counts.SCOPED_INCONCLUSIVE?'COMPLETE_SCOPED_INCONCLUSIVE':'COMPLETE_SCOPED_OBSERVATIONS';
  return {status,errors,counts,verdicts,nativeQualification:'NOT_ESTABLISHED'};
}
export {requests,requestOK,shardRequests,enumParityOK,inspectTransportCase,inspectTransportCampaign,limits,candidateSha256,runtimeVersions};
