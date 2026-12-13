// Synthetic filesystem campaign; no real artifacts, VM or candidate.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {requests,shardRequests,candidateSha256,runtimeVersions} from './ph04C3CcdCaseTransportDraft.mjs';
import {createCaseFiles} from './ph04C3CcdReceiptDraft.mjs';
import {aggregateCcd,auditCcdBoundary,helpers} from './ph04C3CcdCampaignDraft.mjs';
import {PREFIX,NODE_EXIT} from './ph04C3CcdSupervisorBridgeDraft.mjs';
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

const identity={runId:'123456789',runAttempt:'1',headSha:'a'.repeat(40),enumEvidenceSha256:'b'.repeat(64)};
const context={runId:identity.runId,head:identity.headSha,enumEvidenceSha256:identity.enumEvidenceSha256};
const sha=b=>createHash('sha256').update(b).digest('hex');
const enc=x=>Buffer.from(JSON.stringify(x));
function serial(r){
  const q=r.request,o=r.observation,mode=q.runtime;
  const renderer=phase=>'PH04_GUEST_RENDERER '+JSON.stringify({phase,pid:7,Seccomp:'2',NoNewPrivs:'1',NSpid:'7 2',CapEff:'00000000'});
  const counters=[o.workerExit,o.remainingTasks,o.oomKills,o.afterCleanup,o.peakBytes].join(' ');
  return Buffer.from([
    'PH04_GUEST_PID1_OK','PH04_GUEST_KERNEL_OK','PH04_GUEST_LOOPBACK_ONLY','PH04_GUEST_RUNTIME '+mode,
    'PH04_GUEST_PRIVATE_FILES_OK','PH04_GUEST_NO_EXTERNAL_BLOCK_OK',
    'PH04_RESOURCE_SMALL_OK','PH04_RESOURCE_PIDS_OK 0 1','PH04_RESOURCE_CPU_OK 2 3',
    'PH04_RESOURCE_MEMORY_START','PH04_RESOURCE_MEMORY_OK 137 0 1',
    'PH04_GUEST_NODE_WASM_OK','PH04_GUEST_USERNS_OK','PH04_GUEST_NNP_CAPS_OK',
    'PH04_GUEST_SCRATCH_LIMIT_OK 134217728','PH04_GUEST_NETWORK_DENIED ENETUNREACH',
    'PH04_GUEST_UID_BOUNDARY_OK','PH04_GUEST_ROOT_SUPERVISOR_OK',
    ...(mode==='node'?['PH04_GUEST_NODE_ESM_OK']:['PH04_B02_BROWSER_UID_OK',renderer('before'),renderer('after'),'PH04_GUEST_CHROMIUM_ESM_OK','PH04_GUEST_ESM_ROUTE_COUNTS 4 1']),
    'PH04_B02_CANDIDATE_BEGIN '+mode,'PH04_CCD_BEGIN '+mode+' '+q.caseIndex,
    ...(mode==='node'?[NODE_EXIT]:[renderer('candidate-after')]),PREFIX+r.raw,
    ...(mode==='chromium'?['PH04_GUEST_CHROMIUM_SANDBOX_OK']:[]),
    'PH04_B02_WORKER_OBSERVATION '+mode+' '+counters,'PH04_CCD_WORKER_OBSERVATION '+mode+' '+q.caseIndex+' '+counters,
    'PH04_RESOURCE_WORKER_OK memory_peak '+o.peakBytes+' pids_current 0','PH04_GUEST_BOOT_COMPLETE',''
  ].join('\n'));
}
function runCampaignControls(onFixture=null){
  if(onFixture!==null&&typeof onFixture!=='function')throw TypeError('fixture-hook');
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  function deny(name,fn){let bad=false;try{fn();}catch{bad=true;}check(name,bad);}
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'ph04-ccd-campaign-'));
  const plan=requests(),anchors=[];
  const sd=i=>path.join(root,'ph04-ccd-shard-'+i);
  const cd=i=>path.join(sd(Math.floor(i/6)),'case-'+String(i).padStart(3,'0'));
  function store(r){
    const q=r.request,b=createCaseFiles(q,r.observation,r.raw,serial(r),context,enums);
    for(const [n,v] of Object.entries(b.files))fs.writeFileSync(path.join(cd(q.caseIndex),n),v);
    anchors[Math.floor(q.caseIndex/6)].receipts[q.caseIndex%6]={caseIndex:q.caseIndex,sha256:b.receiptSha256};
  }
  const run=(a=anchors,id=identity,e=enums)=>aggregateCcd(root,id,e,a);
  function mutate(file,fn,name){const old=fs.readFileSync(file);try{fs.writeFileSync(file,fn(old));deny(name,()=>run());}finally{fs.writeFileSync(file,old);}}
  const change=(x,p,v)=>x.map(l=>l.startsWith(p)?v:l);
  try{
    for(let i=0;i<23;i++){
      fs.mkdirSync(sd(i));
      const manifest=enc({shard:i,ramdiskSha256:'c'.repeat(64),candidateSha256,helpers,...identity,enumMap:enums}),p=enc(plan);
      fs.writeFileSync(path.join(sd(i),'manifest.json'),manifest);fs.writeFileSync(path.join(sd(i),'plan.json'),p);
      anchors.push({shard:i,artifactId:String(i+100),archiveSha256:sha(enc(['synthetic archive label',i])),
        manifestSha256:sha(manifest),planSha256:sha(p),receipts:[]});
      for(const q of shardRequests(i)){fs.mkdirSync(cd(q.caseIndex));store(authoredRecord(q));}
    }
    const result=run();
    if(onFixture!==null)onFixture(root,identity,enums,anchors,result);
    check('campaign',result.status==='RETAINED_CAMPAIGN_REPLAY_PASS'&&result.disposition==='COMPLETE_SCOPED_OBSERVATIONS'&&
      result.cases===138&&result.shards===23&&result.files===874&&result.counts.SCOPED_OBSERVATIONS_PASS===138&&
      result.liveHostChecks==='NOT_REPLAYABLE'&&result.nativeQualification==='NOT_ESTABLISHED');
    check('repeat',JSON.stringify(result)===JSON.stringify(run()));
    deny('wrong-run',()=>run(anchors,{...identity,runId:'42'}));
    deny('wrong-attempt',()=>run(anchors,{...identity,runAttempt:'2'}));
    deny('wrong-head',()=>run(anchors,{...identity,headSha:'d'.repeat(40)}));
    deny('wrong-enum-evidence',()=>run(anchors,{...identity,enumEvidenceSha256:'d'.repeat(64)}));
    deny('missing-anchor',()=>run(anchors.slice(0,-1)));
    deny('duplicate-anchor',()=>run([anchors[0],...anchors.slice(0,-1)]));
    for(const [name,fn] of [
      ['artifact-id',a=>{a[1].artifactId=a[0].artifactId;}],['archive-digest',a=>{a[1].archiveSha256=a[0].archiveSha256;}],
      ['manifest-digest',a=>{a[0].manifestSha256='0'.repeat(64);}],['plan-digest',a=>{a[0].planSha256='0'.repeat(64);}],
      ['receipt-digest',a=>{a[0].receipts[0].sha256='0'.repeat(64);}],['receipt-index',a=>{a[0].receipts[0].caseIndex=1;}],
      ['missing-receipt',a=>{a[0].receipts.pop();}],['foreign-field',a=>{a[0].extra=1;}]]) {
      const a=JSON.parse(JSON.stringify(anchors));fn(a);deny('anchor/'+name,()=>run(a));
    }
    const leaf=path.join(cd(0),'report.json');
    mutate(leaf,b=>Buffer.concat([b,Buffer.from(' ')]),'altered-report');
    mutate(path.join(sd(0),'manifest.json'),b=>Buffer.concat([b,Buffer.from(' ')]),'altered-manifest');
    mutate(path.join(sd(0),'plan.json'),b=>Buffer.concat([b,Buffer.from(' ')]),'altered-plan');
    for(const [name,fn] of [['symlink',()=>fs.symlinkSync(path.join(cd(1),'report.json'),leaf)],['hardlink',()=>fs.linkSync(path.join(cd(1),'report.json'),leaf)]]){
      const old=fs.readFileSync(leaf);fs.unlinkSync(leaf);try{fn();deny(name,()=>run());}finally{fs.unlinkSync(leaf);fs.writeFileSync(leaf,old);}
    }
    const extra=path.join(cd(0),'extra');fs.writeFileSync(extra,'x');try{deny('extra-leaf',()=>run());}finally{fs.unlinkSync(extra);}
    const missing=sd(22)+'-missing';fs.renameSync(sd(22),missing);try{deny('missing-shard',()=>run());}finally{fs.renameSync(missing,sd(22));}
    for(const i of [0,69]){
      const r=authoredRecord(plan[i]),original=serial(r).toString().split('\n');
      auditCcdBoundary(serial(r),r);check('boundary/'+i,true);
      for(const [name,fn] of [
        ['uid',l=>l.filter(x=>x!=='PH04_GUEST_UID_BOUNDARY_OK')],
        ['network',l=>change(l,'PH04_GUEST_NETWORK_DENIED','PH04_GUEST_NETWORK_DENIED EACCES')],
        ['scratch',l=>l.filter(x=>!x.startsWith('PH04_GUEST_SCRATCH_LIMIT_OK'))],
        ['pids',l=>change(l,'PH04_RESOURCE_PIDS_OK','PH04_RESOURCE_PIDS_OK 1 1')],
        ['cpu',l=>change(l,'PH04_RESOURCE_CPU_OK','PH04_RESOURCE_CPU_OK 3 3')],
        ['oom',l=>change(l,'PH04_RESOURCE_MEMORY_OK','PH04_RESOURCE_MEMORY_OK 137 0 2')],
        ['peak',l=>change(l,'PH04_RESOURCE_WORKER_OK','PH04_RESOURCE_WORKER_OK memory_peak 1 pids_current 0')],
        ['old-root',l=>l.filter(x=>!x.startsWith('PH04_B02_WORKER_OBSERVATION'))],
        ['old-begin',l=>l.filter(x=>!x.startsWith('PH04_B02_CANDIDATE_BEGIN'))],
        ['foreign',l=>[...l,'PH04_WORLD_REPORT {}']],
        ['fault',l=>[...l,'PH04_GUEST_BOOT_FAILED']],
        ['runtime',l=>change(l,'PH04_GUEST_RUNTIME','PH04_GUEST_RUNTIME other')],
        ['renderer',l=>i===0?[...l,'PH04_GUEST_RENDERER {}']:l.filter(x=>!x.includes('"phase":"candidate-after"'))]
      ])deny('boundary/'+i+'/'+name,()=>auditCcdBoundary(Buffer.from(fn(original).join('\n')),r));
    }
    // Re-seal a modified report and serial as complete consistent observations;
    // a valid retained receipt must preserve rather than erase physical failure.
    const r=authoredRecord(plan[0]),v=JSON.parse(r.raw);v.samples[0].bodies[0].p[0]=1;r.raw=JSON.stringify(v);store(r);
    const failed=run();check('retain-failure',failed.disposition==='COMPLETE_SCOPED_FAILURE'&&failed.counts.SCOPED_KINEMATIC_FAIL===1);
    const uncertain=authoredRecord(plan[0]),u=JSON.parse(uncertain.raw);for(const s of u.samples)s.cache[0].value=false;uncertain.raw=JSON.stringify(u);store(uncertain);
    check('retain-inconclusive',run().disposition==='COMPLETE_SCOPED_INCONCLUSIVE');
    store(authoredRecord(plan[0]));check('restored',JSON.stringify(run())===JSON.stringify(result));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
  return {status:'PASS',checks,scope:'SYNTHETIC_CAMPAIGN_ONLY',nativeQualification:'NOT_RUN'};
}
export {runCampaignControls};
