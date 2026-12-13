// Synthetic guest orchestration and exact stdout framing controls.
// No SDK, real physics, process execution or VM.
import {requests} from './ph04C3CcdCaseTransportDraft.mjs';
import {createGuestCaseRunner,decodeWorkerStdout,selectRequest,REPORT_BYTES,FRAME_BYTES,PREFIX} from './ph04C3CcdGuestCaseDraft.mjs';
function envelope(key){
  // Deliberately minimal framing fixture, not a valid host physics report.
  return {key,settings:{},configuration:[],initial:[],samples:[],cleanup:[],
    outstanding:0,nativeUpdateStatus:'UNOBSERVED',contactEvidence:'LAST_UPDATE_CACHE_ONLY',nativeQualification:'NOT_EVALUATED'};
}
async function runGuestCaseControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  async function denied(name,fn){
    let rejected=false;try{await fn();}catch{rejected=true;}check(name,rejected);
  }
  const plan=requests(),q=plan[0];
  const normal=async(init,key)=>{await init();return envelope(key);};
  for(const request of plan){
    const selected=selectRequest(request);
    check('binding/'+request.caseIndex,JSON.stringify(selected)===JSON.stringify(request)&&Object.isFrozen(selected));
    let calls=0;
    const run=createGuestCaseRunner(normal);
    const frame=await run(()=>{calls++;return {};},request);
    check('frame/'+request.caseIndex,calls===1&&decodeWorkerStdout(request,frame)===JSON.stringify(envelope(request.key)));
    await denied('consumed/'+request.caseIndex,()=>run(()=>{calls++;return {};},request));
    check('no-reinit/'+request.caseIndex,calls===1);
  }
  check('bounds',REPORT_BYTES===262144&&FRAME_BYTES===262161);
  const raw=JSON.stringify(envelope(q.key)),frame=PREFIX+raw+'\n';
  for(const [name,patch] of [['index',{caseIndex:1}],['runtime',{runtime:'chromium'}],
    ['key',{key:plan[1].key}],['extra',{extra:1}],['negative',{caseIndex:-1}],
    ['fraction',{caseIndex:.5}],['overflow',{caseIndex:138}]]){
    const bad={...q,...patch};let calls=0;
    const run=createGuestCaseRunner(normal);
    await denied('bad-request/'+name,()=>run(()=>{calls++;},bad));
    await denied('bad-request-consumed/'+name,()=>run(()=>{calls++;},q));
    check('bad-request-no-init/'+name,calls===0);
    await denied('decode-binding/'+name,()=>decodeWorkerStdout(bad,frame));
  }
  for(const [name,value] of [
    ['nonstring',null],['empty',''],['prefix','OTHER '+raw+'\n'],
    ['missing-lf',PREFIX+raw],['crlf',PREFIX+raw+'\r\n'],
    ['duplicate',frame+frame],['extra-before','noise\n'+frame],
    ['extra-after',frame+'noise'],['extra-lf',frame+'\n'],
    ['embedded-lf',PREFIX+raw.replace('{','{\n')+'\n'],
    ['embedded-cr',PREFIX+raw.replace('{','{\r')+'\n'],
    ['tab',PREFIX+'\t'+raw+'\n'],['space',PREFIX+' '+raw+'\n'],
    ['unicode',PREFIX+raw.replace('wall','wäll').replace('UNOBSERVED','ÜNOBSERVED')+'\n'],
    ['broken-json',PREFIX+raw.slice(0,-1)+'\n'],
    ['duplicate-key',PREFIX+raw.replace('"outstanding":0','"outstanding":1,"outstanding":0')+'\n'],
    ['negative-zero',PREFIX+raw.replace('"outstanding":0','"outstanding":-0')+'\n'],
    ['noncanonical-number',PREFIX+raw.replace('"outstanding":0','"outstanding":0e0')+'\n'],
    ['wrong-key',PREFIX+JSON.stringify(envelope(plan[1].key))+'\n'],
    ['extra-field',PREFIX+JSON.stringify({...envelope(q.key),extra:1})+'\n'],
    ['false-pass',PREFIX+JSON.stringify({...envelope(q.key),nativeQualification:'PASS'})+'\n'],
    ['false-impulse',PREFIX+JSON.stringify({...envelope(q.key),contactEvidence:'IMPULSE'})+'\n'],
    ['false-update',PREFIX+JSON.stringify({...envelope(q.key),nativeUpdateStatus:'PASS'})+'\n'],
    ['outstanding',PREFIX+JSON.stringify({...envelope(q.key),outstanding:1})+'\n'],
    ['oversize',PREFIX+'x'.repeat(REPORT_BYTES+1)+'\n']
  ])await denied('stdout/'+name,()=>decodeWorkerStdout(q,value));
  const padded=n=>{const r=envelope(q.key);r.settings={padding:''};const empty=JSON.stringify(r);
    r.settings.padding='x'.repeat(n-empty.length);return JSON.stringify(r);};
  const atLimit=padded(REPORT_BYTES);
  check('exact-size-limit',atLimit.length===REPORT_BYTES&&decodeWorkerStdout(q,PREFIX+atLimit+'\n')===atLimit);
  await denied('one-byte-over',()=>decodeWorkerStdout(q,PREFIX+padded(REPORT_BYTES+1)+'\n'));
  for(const [name,runner,init] of [
    ['no-init',async(i,k)=>envelope(k),()=>({})],
    ['double-init',async(i,k)=>{await i();await i();return envelope(k);},()=>({})],
    ['swallowed-double-init',async(i,k)=>{await i();try{await i();}catch{}return envelope(k);},()=>({})],
    ['init-throws',normal,()=>{throw Error('init');}],
    ['swallowed-init-fault',async(i,k)=>{try{await i();}catch{}return envelope(k);},()=>{throw Error('init');}],
    ['adapter-throws',async(i)=>{await i();throw Error('adapter');},()=>({})],
    ['undefined-report',async(i)=>{await i();},()=>({})],
    ['cyclic-report',async(i,k)=>{await i();const r=envelope(k);r.settings.self=r;return r;},()=>({})],
    ['wrong-report',async(i,k)=>{await i();return envelope(plan[1].key);},()=>({})],
    ['over-report',async(i,k)=>{await i();return {...envelope(k),settings:{padding:'x'.repeat(REPORT_BYTES)}};},()=>({})]
  ]){
    const run=createGuestCaseRunner(runner);
    await denied('runner/'+name,()=>run(init,q));
    await denied('runner-consumed/'+name,()=>run(()=>({}),q));
  }
  let completeInit;
  const unfinished=new Promise(resolve=>{completeInit=resolve;});
  const premature=createGuestCaseRunner(async(i,k)=>{void i();return envelope(k);});
  await denied('pending-initializer-no-frame',()=>premature(()=>unfinished,q));
  completeInit({});
  await denied('pending-initializer-consumed',()=>premature(()=>({}),q));
  const badInit=createGuestCaseRunner(normal);
  await denied('nonfunction-init',()=>badInit(null,q));
  await denied('nonfunction-init-consumed',()=>badInit(()=>({}),q));
  await denied('nonfunction-runner',()=>createGuestCaseRunner(null));
  let finish,calls=0;
  const wait=new Promise(resolve=>{finish=resolve;});
  const concurrent=createGuestCaseRunner(normal);
  const pending=concurrent(()=>{calls++;return wait;},q);
  await denied('concurrent-denied',()=>concurrent(()=>{calls++;return {};},q));
  finish({});
  check('concurrent-first-only',calls===1&&decodeWorkerStdout(q,await pending)===raw);
  const mutable={...q};
  let resume;const pause=new Promise(resolve=>{resume=resolve;});
  const stable=createGuestCaseRunner(normal);
  const saved=stable(()=>pause,mutable);mutable.key=plan[1].key;resume({});
  check('request-snapshot',decodeWorkerStdout(q,await saved)===raw);
  return {status:'PASS',checks,scope:'SYNTHETIC_GUEST_FRAME_ONLY',nativeQualification:'NOT_RUN'};
}
export {runGuestCaseControls};
