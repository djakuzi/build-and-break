// Synthetic transport and campaign controls; no native runtime or guest execution.
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {requests,requestOK,shardRequests,enumParityOK,inspectTransportCase,inspectTransportCampaign,limits,candidateSha256,runtimeVersions} from './ph04C3CcdCaseTransportDraft.mjs';
const m=2*4*Math.PI*.1**3/3,I=.4*m*.1**2;
const enums={node:{discrete:4,linearCast:7},chromium:{discrete:4,linearCast:7}};
function authoredRecord(q){
  const f=buildPlan().find(x=>x.key===q.key);
  const wall=()=>({id:'wall',p:[0,0,0],v:[0,0,0],omega:[0,0,0],q:[0,0,0,1]});
  const stops=r=>r.enabled||f.mode==='slow-disabled';
  const state=(r,t)=>{
    const x=r.start+f.speed*t,stop=stops(r)&&x>=-.125;
    return {id:r.id,p:[f.sign*(stop?-.125:x),r.y,0],v:[f.sign*(stop?0:f.speed),0,0],omega:[0,0,0],q:[0,0,0,1]};
  };
  const ids=['wall',...f.rows.map(r=>r.id)],pairs=ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b]));
  const report={key:f.key,settings:{mPenetrationSlop:.02,mLinearCastThreshold:.75,mLinearCastMaxPenetration:.25,
    mSpeculativeContactDistance:.02,mNumVelocitySteps:10,mNumPositionSteps:2,mConstraintWarmStart:true,mUseBodyPairContactCache:true,mAllowSleeping:true},
    configuration:[{id:'wall',nativeId:10,quality:null},...f.rows.map(r=>({id:r.id,nativeId:11+f.insertion.indexOf(r.id),
      quality:r.enabled?7:4,invMass:1/m,invInertia:[1/I,1/I,1/I],maxSpeed:500}))],
    initial:[wall(),...f.rows.map(r=>state(r,0))],
    samples:Array.from({length:f.ticks*f.n},(_,i)=>{
      const t=(i+1)/(60*f.n);
      return {step:i+1,requestedDt:1/(60*f.n),bodies:f.rows.map(r=>state(r,t)),wall:wall(),
        cache:pairs.map(([a,b])=>({a,b,value:a==='wall'&&f.rows.some(r=>r.id===b&&stops(r)&&r.start+f.speed*t>=-.125)}))};
    }),cleanup:[...f.insertion].reverse().concat('wall').flatMap(id=>['remove:'+id,'destroy:'+id]).concat('destroy:world'),
    outstanding:0,nativeUpdateStatus:'UNOBSERVED',contactEvidence:'LAST_UPDATE_CACHE_ONLY',nativeQualification:'NOT_EVALUATED'};
  return {request:{...q},observation:{caseIndex:q.caseIndex,runtime:q.runtime,version:runtimeVersions[q.runtime],
    candidateSha256,elapsedMs:1000,vmExit:0,workerExit:0,remainingTasks:0,afterCleanup:0,oomKills:0,peakBytes:100000,
    timedOut:false,boundaryVerified:true,cleanupVerified:true,reportCount:1},raw:JSON.stringify(report)};
}
function runTransportControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  const plan=requests(),records=plan.map(authoredRecord);
  check('plan-denominator',plan.length===138&&plan.filter(q=>q.runtime==='node').length===69&&plan.filter(q=>q.runtime==='chromium').length===69);
  check('plan-unique',new Set(plan.map(q=>q.runtime+'/'+q.key)).size===138&&plan.every((q,i)=>q.caseIndex===i&&requestOK(q)));
  for(let i=0;i<23;i++){
    const s=shardRequests(i);check('shard/'+i,s.length===6&&s.every((q,j)=>q.caseIndex===6*i+j&&requestOK(q)));
  }
  check('shard-coverage',JSON.stringify(Array.from({length:23},(_,i)=>shardRequests(i)).flat())===JSON.stringify(plan));
  check('limits',limits.caseMs===120000&&limits.peakBytes===536870912&&limits.tasks===128&&limits.cpuCount===1&&limits.swapBytes===0&&
    limits.scratchBytes===134217728&&limits.serialBytes===2097152&&limits.reportBytes===262144&&limits.maxParallel===2&&limits.jobMinutes===20);
  for(const i of [-1,23,1.5,NaN]){let denied=false;try{shardRequests(i);}catch{denied=true;}check('bad-shard/'+i,denied);}
  for(const r of records){
    const v=inspectTransportCase(r.request,r.observation,r.raw,enums);
    check('case/'+r.request.caseIndex,v.status==='SCOPED_OBSERVATIONS_PASS'&&v.caseIndex===r.request.caseIndex&&v.nativeQualification==='NOT_ESTABLISHED');
  }
  const full=inspectTransportCampaign(records,enums);
  check('full-campaign',full.status==='COMPLETE_SCOPED_OBSERVATIONS'&&full.counts.SCOPED_OBSERVATIONS_PASS===138&&full.errors.length===0&&full.nativeQualification==='NOT_ESTABLISHED');
  const first=records[0],inspect=(q=first.request,o=first.observation,raw=first.raw,e=enums)=>inspectTransportCase(q,o,raw,e);
  const deny=(name,q,o,raw,e,reason)=>{const v=inspect(q,o,raw,e);check(name,v.status==='INVALID_TRANSPORT'&&v.reason===reason);};
  for(const [name,patch] of [['index',{caseIndex:1}],['foreign-runtime',{runtime:'chromium'}],['foreign-key',{key:'single/1/fast-disabled'}],['extra',{extra:1}],['fraction',{caseIndex:.5}]]){
    deny('request/'+name,{...first.request,...patch},first.observation,first.raw,enums,'request');
  }
  for(const [name,patch] of [['index',{caseIndex:1}],['runtime',{runtime:'chromium'}],['version',{version:'v24.23.1'}],
    ['candidate',{candidateSha256:'0'.repeat(64)}],['elapsed-zero',{elapsedMs:0}],['timeout-limit',{elapsedMs:120001}],
    ['vm-exit',{vmExit:1}],['worker-exit',{workerExit:1}],['remaining',{remainingTasks:1}],['cleanup-tasks',{afterCleanup:1}],
    ['oom',{oomKills:1}],['memory-over',{peakBytes:536870913}],['memory-zero',{peakBytes:0}],['timeout',{timedOut:true}],
    ['boundary',{boundaryVerified:false}],['cleanup',{cleanupVerified:false}],['zero-frame',{reportCount:0}],['duplicate-frame',{reportCount:2}],
    ['extra',{extra:true}]]){
    deny('observation/'+name,first.request,{...first.observation,...patch},first.raw,enums,'trusted-observation');
  }
  for(const [name,e] of [['alias',{node:{discrete:4,linearCast:4},chromium:{discrete:4,linearCast:4}}],
    ['mismatch',{...enums,chromium:{discrete:7,linearCast:4}}],['missing',{node:enums.node}],
    ['fraction',{...enums,node:{discrete:4.5,linearCast:7}}],['negative',{...enums,node:{discrete:-1,linearCast:7}}]]){
    deny('enum/'+name,first.request,first.observation,first.raw,e,'enum-parity');
  }
  check('enum-valid',enumParityOK(enums));
  check('limits-inclusive',inspect(first.request,{...first.observation,elapsedMs:120000,peakBytes:536870912}).status==='SCOPED_OBSERVATIONS_PASS');
  check('foreign-report',inspect(first.request,first.observation,records[1].raw).status==='INVALID_REPORT');
  function campaignMutation(name,fn,status,test=()=>true){
    const a=JSON.parse(JSON.stringify(records));fn(a);const r=inspectTransportCampaign(a,enums);
    check(name,r.status===status&&r.nativeQualification==='NOT_ESTABLISHED'&&test(r));
  }
  campaignMutation('missing-case',a=>a.pop(),'INCOMPLETE_OR_INVALID');
  campaignMutation('extra-case',a=>a.push(a[0]),'INCOMPLETE_OR_INVALID');
  campaignMutation('duplicate-case',a=>{a[1]=a[0];},'INCOMPLETE_OR_INVALID',r=>r.errors.includes('duplicate:0')&&r.errors.includes('missing:1'));
  campaignMutation('reordered-case',a=>{[a[0],a[1]]=[a[1],a[0]];},'INCOMPLETE_OR_INVALID');
  campaignMutation('malformed-record',a=>{a[0]=null;},'INCOMPLETE_OR_INVALID');
  campaignMutation('unverified-boundary',a=>{a[0].observation.boundaryVerified=false;},'INCOMPLETE_OR_INVALID',r=>r.counts.INVALID_TRANSPORT===1);
  campaignMutation('bad-report',a=>{a[0].raw='{}';},'INCOMPLETE_OR_INVALID',r=>r.counts.INVALID_REPORT===1);
  campaignMutation('kinematic-failure',a=>{const r=JSON.parse(a[0].raw);r.samples[0].bodies[0].p[0]=1;a[0].raw=JSON.stringify(r);},
    'COMPLETE_SCOPED_FAILURE',r=>r.counts.SCOPED_KINEMATIC_FAIL===1&&r.verdicts.length===138);
  campaignMutation('cache-discrepancy',a=>{const r=JSON.parse(a[1].raw);r.samples[0].cache[0].value=true;a[1].raw=JSON.stringify(r);},
    'COMPLETE_SCOPED_FAILURE',r=>r.counts.SCOPED_CACHE_DISCREPANCY===1);
  campaignMutation('inconclusive',a=>{const r=JSON.parse(a[0].raw);for(const s of r.samples)s.cache[0].value=false;a[0].raw=JSON.stringify(r);},
    'COMPLETE_SCOPED_INCONCLUSIVE',r=>r.counts.SCOPED_INCONCLUSIVE===1);
  return {status:'PASS',checks,scope:'SYNTHETIC_TRANSPORT_ONLY',nativeQualification:'NOT_RUN'};
}
export {runTransportControls};
