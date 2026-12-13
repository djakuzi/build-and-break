// Authored synthetic namespace/enum observations, not actual WASM evidence.
import {createEnumProbe,inspectEnumReports,MAX_BYTES} from './ph04C3CcdEnumEvidenceDraft.mjs';
async function runEnumControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  async function deny(name,fn){let failed=false;try{await fn();}catch{failed=true;}check(name,failed);}
  const make=(a=0,b=1)=>({EMotionQuality_Discrete:a,EMotionQuality_LinearCast:b});
  const init=async()=>make();
  const raw={node:await createEnumProbe()(init,'node'),chromium:await createEnumProbe()(init,'chromium')};
  const v=inspectEnumReports(raw);
  check('source-match',v.status==='ENUM_OBSERVATIONS_MATCH_SOURCE'&&v.map.node.discrete===0&&v.map.chromium.linearCast===1);
  check('scope',v.provenance==='EXTERNAL_VERIFICATION_REQUIRED'&&v.nativeQualification==='NOT_ESTABLISHED');
  for(const runtime of ['node','chromium']){
    let calls=0;
    const run=createEnumProbe();
    check('two-initializations/'+runtime,await run(async()=>{calls++;return make();},runtime)===raw[runtime]&&calls===2);
    await deny('consumed/'+runtime,()=>run(init,runtime));
    check('no-retry/'+runtime,calls===2);
  }
  for(const [name,initializer] of [
    ['null',async()=>null],['missing',async()=>({})],['inherited',async()=>Object.create(make())],
    ['accessor',async()=>({get EMotionQuality_Discrete(){return 0;},EMotionQuality_LinearCast:1})],
    ['fraction',async()=>make(.5,1)],['negative',async()=>make(-1,1)],['oversize',async()=>make(0,0x80000000)],
    ['nan',async()=>make(NaN,1)],['throws',async()=>{throw Error('init');}],['alias',(()=>{const m=make();return async()=>m;})()]
  ]){
    const run=createEnumProbe();
    await deny('probe/'+name,()=>run(initializer,'node'));
    await deny('probe-consumed/'+name,()=>run(init,'node'));
  }
  const bad=createEnumProbe();await deny('bad-runtime',()=>bad(init,'other'));await deny('bad-runtime-consumed',()=>bad(init,'node'));
  await deny('nonfunction',()=>createEnumProbe()(null,'node'));
  let resolve;const first=new Promise(r=>resolve=r),concurrent=createEnumProbe();let count=0;
  const pending=concurrent(async()=>++count===1?first:make(),'node');
  await deny('concurrent',()=>concurrent(init,'node'));resolve(make());
  check('concurrent-first-only',await pending===raw.node&&count===2);
  function mutate(fn){const r=JSON.parse(raw.node);fn(r);return {...raw,node:JSON.stringify(r)};}
  for(const [name,fn] of [
    ['extra',r=>r.extra=1],['runtime',r=>r.runtime='chromium'],['schema',r=>r.schema='other'],
    ['world',r=>r.worldsCreated=1],['alias',r=>r.distinctNamespaces=false],['scope',r=>r.scope='NATIVE_PASS'],
    ['pair-alias',r=>r.first.linearCast=0],['pair-type',r=>r.first.discrete='0'],
    ['pair-extra',r=>r.first.extra=1],['pair-missing',r=>delete r.after],
    ['pair-fraction',r=>r.second.linearCast=.5],['pair-negative',r=>r.second.linearCast=-1]
  ])await deny('report/'+name,()=>inspectEnumReports(mutate(fn)));
  for(const [name,r] of [
    ['missing',{node:raw.node}],['extra',{...raw,other:raw.node}],['oversize',{...raw,node:'x'.repeat(MAX_BYTES+1)}],
    ['empty',{...raw,node:''}],['nonascii',{...raw,node:raw.node.replace('node','nöde')}],
    ['space',{...raw,node:' '+raw.node}],['duplicate',{...raw,node:raw.node.replace('"worldsCreated":0','"worldsCreated":1,"worldsCreated":0')}],
    ['negative-zero',{...raw,node:raw.node.replace('"discrete":0','"discrete":-0')}]
  ])await deny('frame/'+name,()=>inspectEnumReports(r));
  const mismatch=inspectEnumReports({node:await createEnumProbe()(async()=>make(4,7),'node'),chromium:raw.chromium});
  check('cross-runtime-mismatch',mismatch.status==='ENUM_OBSERVATIONS_MISMATCH'&&mismatch.diagnostics.includes('cross-runtime-mismatch'));
  const both=inspectEnumReports({node:await createEnumProbe()(async()=>make(4,7),'node'),chromium:await createEnumProbe()(async()=>make(4,7),'chromium')});
  check('equal-but-wrong',both.status==='ENUM_OBSERVATIONS_MISMATCH'&&!both.diagnostics.includes('cross-runtime-mismatch'));
  const drift=inspectEnumReports(mutate(r=>r.second={discrete:4,linearCast:7}));
  check('initialization-drift',drift.status==='ENUM_OBSERVATIONS_MISMATCH'&&drift.diagnostics.includes('node:second:initialization-drift'));
  const a=make();let n=0;const changed=await createEnumProbe()(async()=>{if(++n===1)return a;a.EMotionQuality_LinearCast=2;return make();},'node');
  check('first-module-mutated',inspectEnumReports({...raw,node:changed}).diagnostics.includes('node:after:initialization-drift'));
  return {status:'PASS',checks,scope:'SYNTHETIC_ENUM_ONLY',nativeQualification:'NOT_RUN'};
}
export {runEnumControls};
