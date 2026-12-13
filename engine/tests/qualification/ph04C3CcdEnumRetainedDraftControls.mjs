// Authored synthetic enum evidence; no Jolt execution.
import {createHash} from 'node:crypto';
import {createEnumProbe,inspectEnumReports,candidateSha256,runtimeVersions} from './ph04C3CcdEnumEvidenceDraft.mjs';
import {replayEnumEvidence,caps} from './ph04C3CcdEnumRetainedDraft.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const enc=x=>Buffer.from(JSON.stringify(x));
const read=b=>JSON.parse(b.toString('ascii'));
const modes=['node','chromium'];
function serial(mode,raw,peak){
  const renderer=phase=>'PH04_GUEST_RENDERER '+JSON.stringify({phase,pid:7,Seccomp:'2',NoNewPrivs:'1',NSpid:'7 2',CapEff:'00000000'});
  return Buffer.from([
    'PH04_GUEST_PID1_OK','PH04_GUEST_KERNEL_OK','PH04_GUEST_LOOPBACK_ONLY','PH04_GUEST_RUNTIME '+mode,
    'PH04_GUEST_PRIVATE_FILES_OK','PH04_GUEST_NO_EXTERNAL_BLOCK_OK',
    'PH04_RESOURCE_SMALL_OK','PH04_RESOURCE_PIDS_OK 0 1','PH04_RESOURCE_CPU_OK 2 3',
    'PH04_RESOURCE_MEMORY_START','PH04_RESOURCE_MEMORY_OK 137 0 1',
    'PH04_GUEST_NODE_WASM_OK','PH04_GUEST_USERNS_OK','PH04_GUEST_NNP_CAPS_OK',
    'PH04_GUEST_SCRATCH_LIMIT_OK 134217728','PH04_GUEST_NETWORK_DENIED ENETUNREACH',
    'PH04_GUEST_UID_BOUNDARY_OK','PH04_GUEST_ROOT_SUPERVISOR_OK',
    ...(mode==='node'?['PH04_GUEST_NODE_ESM_OK']:['PH04_B02_BROWSER_UID_OK',renderer('before'),renderer('after'),'PH04_GUEST_CHROMIUM_ESM_OK','PH04_GUEST_ESM_ROUTE_COUNTS 4 1']),
    'PH04_B02_CANDIDATE_BEGIN '+mode,
    ...(mode==='node'?['PH04_B02_NODE_CHILD_EXIT {"code":0,"signal":null,"error":null}']:[renderer('candidate-after')]),
    'PH04_CCD_ENUM_REPORT '+raw,
    ...(mode==='chromium'?['PH04_GUEST_CHROMIUM_SANDBOX_OK']:[]),
    'PH04_B02_WORKER_OBSERVATION '+mode+' 0 0 0 0 '+peak,
    'PH04_RESOURCE_WORKER_OK memory_peak '+peak+' pids_current 0','PH04_GUEST_BOOT_COMPLETE',''
  ].join('\n'));
}
function seal(files){
  files['receipt.json']=enc({schema:'PH04_CCD_ENUM_EVIDENCE_V1',manifest:read(files['manifest.json']),
    files:Object.fromEntries(Object.keys(files).filter(n=>n!=='receipt.json').sort().map(n=>[n,{bytes:files[n].length,sha256:sha(files[n])}])),
    scope:'INITIALIZER_ENUM_ONLY',nativeQualification:'NOT_ESTABLISHED'});
}
async function fixture(a=0,b=1){
  const manifest={scope:'INITIALIZER_ENUM_ONLY',runId:'123456789',runAttempt:'1',headSha:'a'.repeat(40),
    candidateSha256,probeGitBlob:'b39896425b9e79f4166c0283bc5ccfb72da3a1c9',ramdiskSha256:'b'.repeat(64),runtimeVersions};
  const files={'manifest.json':enc(manifest)},raw={},obs={},anchors={};
  for(const mode of modes){
    raw[mode]=await createEnumProbe()(async()=>({EMotionQuality_Discrete:a,EMotionQuality_LinearCast:b}),mode);
    const r=Buffer.from(raw[mode]),peak=156000000,s=serial(mode,raw[mode],peak);
    files[mode+'-report.json']=r;files['guest-'+mode+'.log']=s;
    obs[mode]={runtime:mode,elapsedMs:20000,vmExit:0,workerExit:0,remainingTasks:0,oomKills:0,afterCleanup:0,
      peakBytes:peak,serialSha256:sha(s),reportSha256:sha(r),boundaryVerified:true,cleanupVerified:true};
    anchors[mode]={sha256:sha(s),bytes:s.length,peakBytes:peak};
  }
  files['observations.json']=enc(obs);files['verdict.json']=enc(inspectEnumReports(raw));seal(files);
  return {files,anchor:{runId:manifest.runId,headSha:manifest.headSha,ramdiskSha256:manifest.ramdiskSha256,
    receiptSha256:sha(files['receipt.json']),serial:anchors}};
}
async function runEnumRetainedControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  function deny(name,fn){let bad=false;try{fn();}catch{bad=true;}check(name,bad);}
  const {files,anchor}=await fixture(),good=replayEnumEvidence(anchor,files);
  check('match',good.status==='RETAINED_ENUM_REPLAY_PASS'&&good.disposition==='ENUM_OBSERVATIONS_MATCH_SOURCE');
  check('scope',good.nativeQualification==='NOT_ESTABLISHED'&&good.liveHostChecks==='NOT_REPLAYABLE'&&good.provenance==='EXTERNAL_VERIFICATION_REQUIRED');
  check('repeat',JSON.stringify(good)===JSON.stringify(replayEnumEvidence(anchor,files)));
  const mismatch=await fixture(4,7);
  check('preserve-mismatch',replayEnumEvidence(mismatch.anchor,mismatch.files).disposition==='ENUM_OBSERVATIONS_MISMATCH');
  const copy=()=>Object.fromEntries(Object.entries(files).map(([k,b])=>[k,Buffer.from(b)]));
  for(const n of Object.keys(caps)){
    const missing=copy();delete missing[n];deny('missing/'+n,()=>replayEnumEvidence(anchor,missing));
    const empty=copy();empty[n]=Buffer.alloc(0);deny('empty/'+n,()=>replayEnumEvidence(anchor,empty));
    const over=copy();over[n]=Buffer.alloc(caps[n]+1);deny('oversize/'+n,()=>replayEnumEvidence(anchor,over));
    const altered=copy();altered[n][0]^=1;deny('altered/'+n,()=>replayEnumEvidence(anchor,altered));
  }
  deny('extra-file',()=>replayEnumEvidence(anchor,{...files,extra:Buffer.from('x')}));
  for(const [k,v] of [['runId','42'],['headSha','c'.repeat(40)],['ramdiskSha256','d'.repeat(64)],['receiptSha256','0'.repeat(64)]])
    deny('anchor/'+k,()=>replayEnumEvidence({...anchor,[k]:v},files));
  for(const [k,v] of [['sha256','0'.repeat(64)],['bytes',1],['peakBytes',1]])
    deny('serial-anchor/'+k,()=>replayEnumEvidence({...anchor,serial:{...anchor.serial,node:{...anchor.serial.node,[k]:v}}},files));
  function forged(name,fn){
    const f=copy(),a=JSON.parse(JSON.stringify(anchor));fn(f,a);seal(f);a.receiptSha256=sha(f['receipt.json']);
    deny('resealed/'+name,()=>replayEnumEvidence(a,f));
  }
  forged('manifest',f=>{const m=read(f['manifest.json']);m.candidateSha256='0'.repeat(64);f['manifest.json']=enc(m);});
  forged('verdict',f=>{const v=read(f['verdict.json']);v.nativeQualification='PASS';f['verdict.json']=enc(v);});
  for(const [k,v] of [['vmExit',1],['workerExit',1],['remainingTasks',1],['oomKills',1],['afterCleanup',1],['elapsedMs',120001],['boundaryVerified',false],['cleanupVerified',false],['reportSha256','0'.repeat(64)]])
    forged('observation/'+k,f=>{const o=read(f['observations.json']);o.node[k]=v;f['observations.json']=enc(o);});
  for(const mode of modes){
    for(const [name,fn] of [
      ['network',s=>s.replace('ENETUNREACH','EACCES')],['uid',s=>s.replace('PH04_GUEST_UID_BOUNDARY_OK\n','')],
      ['duplicate-frame',s=>s.replace(/(PH04_CCD_ENUM_REPORT [^\n]+\n)/,'$1$1')],
      ['foreign-frame',s=>s+'PH04_CCD_REPORT {}\n'],['fault',s=>s+'PH04_GUEST_BOOT_FAILED\n'],
      ['root',s=>s.replace(' 0 0 0 0 156000000',' 0 0 1 0 156000000')],
      ['peak',s=>s.replace('memory_peak 156000000','memory_peak 1')],
      ['incomplete',s=>s.slice(0,-1)],
      ['runtime-specific',s=>mode==='node'?s.replace('"code":0','"code":1'):s.replace('"phase":"candidate-after"','"phase":"other"')]
    ])forged(mode+'/'+name,(f,a)=>{
      const key='guest-'+mode+'.log',s=Buffer.from(fn(f[key].toString('ascii')));
      f[key]=s;a.serial[mode]={...a.serial[mode],bytes:s.length,sha256:sha(s)};
      const o=read(f['observations.json']);o[mode].serialSha256=sha(s);f['observations.json']=enc(o);
    });
  }
  return {status:'PASS',checks,scope:'SYNTHETIC_ENUM_RETAINED_ONLY',nativeQualification:'NOT_RUN'};
}
export {runEnumRetainedControls,fixture as createEnumRetainedFixture};
