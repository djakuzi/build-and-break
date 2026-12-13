// Synthetic retained evidence fixtures; no real VM, candidate, or artifact.
import {createHash} from 'node:crypto';
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {requests,candidateSha256,runtimeVersions} from './ph04C3CcdCaseTransportDraft.mjs';
import {createCaseFiles,replayCaseFiles,fileCaps} from './ph04C3CcdReceiptDraft.mjs';
import {PREFIX,NODE_EXIT} from './ph04C3CcdSupervisorBridgeDraft.mjs';
// Reuse the authored transport fixture definition, not actual physics evidence.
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

const context={runId:'123456789',head:'a'.repeat(40),enumEvidenceSha256:'b'.repeat(64)};
const sha=b=>createHash('sha256').update(b).digest('hex');
const enc=o=>Buffer.from(JSON.stringify(o),'utf8');
const read=b=>JSON.parse(b.toString('utf8'));
function serial(r){
  const q=r.request,o=r.observation;
  return Buffer.from(['PH04_GUEST_ROOT_SUPERVISOR_OK','PH04_CCD_BEGIN '+q.runtime+' '+q.caseIndex,
    ...(q.runtime==='node'?[NODE_EXIT]:[]),PREFIX+r.raw,
    ...(q.runtime==='chromium'?['PH04_GUEST_CHROMIUM_SANDBOX_OK']:[]),
    ['PH04_CCD_WORKER_OBSERVATION',q.runtime,q.caseIndex,o.workerExit,o.remainingTasks,o.oomKills,o.afterCleanup,o.peakBytes].join(' '),
    'PH04_GUEST_BOOT_COMPLETE',''].join('\n'),'ascii');
}
function bundle(r){return createCaseFiles(r.request,r.observation,r.raw,serial(r),context,enums);}
function runReceiptControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  function deny(name,fn){let failed=false;try{fn();}catch{failed=true;}check(name,failed);}
  check('sha256-known-vector',sha(Buffer.from('abc'))==='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  check('caps',fileCaps['report.json']===262144&&fileCaps['serial.log']===2097152&&fileCaps['record.json']===528384&&fileCaps['verdict.json']===65536);
  const plan=requests();
  for(const q of plan){
    const r=authoredRecord(q),b=bundle(r);
    const v=replayCaseFiles(q,context,enums,b.receiptSha256,b.files);
    check('replay/'+q.caseIndex,v.status==='RETAINED_CASE_REPLAY_PASS'&&v.verdict.status==='SCOPED_OBSERVATIONS_PASS'&&
      JSON.stringify(v.record)===JSON.stringify(r)&&v.nativeQualification==='NOT_ESTABLISHED'&&v.liveHostChecks==='NOT_REPLAYABLE');
    const again=bundle(r);
    check('determinism/'+q.caseIndex,b.receiptSha256===again.receiptSha256&&Object.keys(b.files).length===6&&
      Object.keys(b.files).every(k=>b.files[k].equals(again.files[k])));
  }
  const r=authoredRecord(plan[0]),b=bundle(r),q=r.request;
  const copy=()=>Object.fromEntries(Object.entries(b.files).map(([k,v])=>[k,Buffer.from(v)]));
  const replay=(f=b.files,d=b.receiptSha256,c=context,e=enums,req=q)=>replayCaseFiles(req,c,e,d,f);
  for(const name of Object.keys(b.files)){
    const missing=copy();delete missing[name];deny('missing/'+name,()=>replay(missing));
    const changed=copy();changed[name][0]^=1;deny('altered/'+name,()=>replay(changed));
    const empty=copy();empty[name]=Buffer.alloc(0);deny('empty/'+name,()=>replay(empty));
    const oversized=copy();oversized[name]=Buffer.alloc(fileCaps[name]+1);deny('oversize/'+name,()=>replay(oversized));
  }
  deny('extra-file',()=>replay({...copy(),'extra.json':Buffer.from('{}')}));
  deny('bad-receipt-anchor',()=>replay(b.files,'0'.repeat(64)));
  deny('other-run',()=>replay(b.files,b.receiptSha256,{...context,runId:'987654321'}));
  deny('other-head',()=>replay(b.files,b.receiptSha256,{...context,head:'c'.repeat(40)}));
  deny('other-enum-evidence',()=>replay(b.files,b.receiptSha256,{...context,enumEvidenceSha256:'d'.repeat(64)}));
  deny('other-enum-map',()=>replay(b.files,b.receiptSha256,context,{node:{discrete:4,linearCast:8},chromium:{discrete:4,linearCast:8}}));
  deny('other-case',()=>replay(b.files,b.receiptSha256,context,enums,plan[1]));
  // Simulate an attacker who can rewrite a receipt and its supplied anchor:
  // semantic replay must still reject mismatched records. This is not authentication.
  function rehash(files){
    const receipt=read(files['receipt.json']);
    for(const n of Object.keys(receipt.files))receipt.files[n]={bytes:files[n].length,sha256:sha(files[n])};
    files['receipt.json']=enc(receipt);
    return sha(files['receipt.json']);
  }
  function forged(name,fn){const f=copy();fn(f);const digest=rehash(f);deny('rehash/'+name,()=>replay(f,digest));}
  forged('request',f=>{f['request.json']=enc(plan[1]);});
  forged('record-request',f=>{const x=read(f['record.json']);x.request=plan[1];f['record.json']=enc(x);});
  forged('record-raw',f=>{const x=read(f['record.json']);x.raw='{}';f['record.json']=enc(x);});
  forged('report-raw',f=>{f['report.json']=Buffer.from('{}');});
  forged('record-observation',f=>{const x=read(f['record.json']);x.observation.peakBytes++;f['record.json']=enc(x);});
  forged('record-boundary',f=>{const x=read(f['record.json']);x.observation.boundaryVerified=false;f['record.json']=enc(x);});
  forged('serial-peak',f=>{f['serial.log']=Buffer.from(f['serial.log'].toString().replace('100000','100001'));});
  forged('verdict',f=>{const x=read(f['verdict.json']);x.nativeQualification='PASS';f['verdict.json']=enc(x);});
  forged('noncanonical-request',f=>{f['request.json']=Buffer.from(' '+f['request.json'].toString());});
  forged('nonascii-verdict',f=>{f['verdict.json'][0]=255;});
  deny('writer-invalid-observation',()=>createCaseFiles(q,{...r.observation,vmExit:1},r.raw,serial(r),context,enums));
  deny('writer-mismatched-serial',()=>createCaseFiles(q,r.observation,r.raw,serial(authoredRecord(plan[1])),context,enums));
  const failure=authoredRecord(q),v=JSON.parse(failure.raw);v.samples[0].bodies[0].p[0]=1;failure.raw=JSON.stringify(v);
  const failed=bundle(failure);
  check('preserve-physical-failure',replayCaseFiles(q,context,enums,failed.receiptSha256,failed.files).verdict.status==='SCOPED_KINEMATIC_FAIL');
  const uncertain=authoredRecord(q),u=JSON.parse(uncertain.raw);for(const s of u.samples)s.cache[0].value=false;uncertain.raw=JSON.stringify(u);
  const inconclusive=bundle(uncertain);
  check('preserve-inconclusive',replayCaseFiles(q,context,enums,inconclusive.receiptSha256,inconclusive.files).verdict.status==='SCOPED_INCONCLUSIVE');
  return {status:'PASS',checks,scope:'SYNTHETIC_RECEIPT_ONLY',nativeQualification:'NOT_RUN'};
}
export {runReceiptControls};
