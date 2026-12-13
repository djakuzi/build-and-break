// Authored capture and retained serial controls, not actual processes or VM.
import {requests,limits} from './ph04C3CcdCaseTransportDraft.mjs';
import {nodeBridge,chromiumBridge,extractSerial,FRAME_BYTES,CDP_PENDING_BYTES,PREFIX,NODE_EXIT} from './ph04C3CcdSupervisorBridgeDraft.mjs';
const bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
function rawFor(q){
  return JSON.stringify({key:q.key,settings:{},configuration:[],initial:[],samples:[],cleanup:[],
    outstanding:0,nativeUpdateStatus:'UNOBSERVED',contactEvidence:'LAST_UPDATE_CACHE_ONLY',nativeQualification:'NOT_EVALUATED'});
}
const frameFor=q=>PREFIX+rawFor(q)+'\n';
const capture=q=>({code:0,signal:null,error:null,stdout:frameFor(q),stderr:''});
const response=q=>({result:{type:'string',value:frameFor(q)}});
function serial(q,raw=rawFor(q)){
  return ['kernel noise','PH04_GUEST_ROOT_SUPERVISOR_OK','PH04_CCD_BEGIN '+q.runtime+' '+q.caseIndex,
    ...(q.runtime==='node'?[NODE_EXIT]:[]),PREFIX+raw,
    ...(q.runtime==='chromium'?['PH04_GUEST_CHROMIUM_SANDBOX_OK']:[]),
    'PH04_CCD_WORKER_OBSERVATION '+q.runtime+' '+q.caseIndex+' 0 0 0 0 156000000',
    'PH04_GUEST_BOOT_COMPLETE',''].join('\n');
}
function runSupervisorBridgeControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  function denied(name,fn){let bad=false;try{fn();}catch{bad=true;}check(name,bad);}
  const plan=requests(),n=plan[0],c=plan[69];
  for(const q of plan){
    const raw=rawFor(q),out=q.runtime==='node'?nodeBridge(q,capture(q)):chromiumBridge(q,response(q));
    check('bridge/'+q.caseIndex,out===raw);
    const r=extractSerial(q,bytes(serial(q)));
    check('serial/'+q.caseIndex,r.raw===raw&&r.caseIndex===q.caseIndex&&r.runtime===q.runtime&&r.workerExit===0&&
      r.remainingTasks===0&&r.oomKills===0&&r.afterCleanup===0&&r.peakBytes===156000000&&r.reportCount===1&&r.scope==='RETAINED_MARKERS_ONLY');
    check('crlf/'+q.caseIndex,extractSerial(q,bytes(serial(q).replaceAll('\n','\r\n'))).raw===raw);
  }
  check('bounds',FRAME_BYTES===262161&&CDP_PENDING_BYTES===1048576&&limits.serialBytes===2097152);
  denied('node-foreign-runtime',()=>nodeBridge(c,capture(c)));
  denied('chromium-foreign-runtime',()=>chromiumBridge(n,response(n)));
  for(const [name,patch] of [['code',{code:1}],['signal',{signal:'SIGKILL'}],['error',{error:'ENOBUFS'}],
    ['stderr',{stderr:'error'}],['undefined-error',{error:undefined}],['extra',{extra:1}],
    ['duplicate-frame',{stdout:frameFor(n).repeat(2)}],['no-lf',{stdout:frameFor(n).slice(0,-1)}],
    ['crlf',{stdout:frameFor(n).replaceAll('\n','\r\n')}],['wrong-key',{stdout:frameFor(plan[1])}]]){
    denied('node/'+name,()=>nodeBridge(n,{...capture(n),...patch}));
  }
  for(const [name,r] of [['exception',{...response(c),exceptionDetails:{}}],['wrong-type',{result:{type:'object',value:frameFor(c)}}],
    ['missing-value',{result:{type:'string'}}],['extra-value',{result:{...response(c).result,objectId:'x'}}],
    ['duplicate-frame',{result:{type:'string',value:frameFor(c).repeat(2)}}],
    ['nonstring',{result:{type:'string',value:1}}],['wrong-key',response(plan[70])]]){
    denied('cdp/'+name,()=>chromiumBridge(c,r));
  }
  const raw=rawFor(n),log=serial(n),root='PH04_CCD_WORKER_OBSERVATION node 0 0 0 0 0 156000000';
  for(const [name,s] of [['no-frame',log.replace(PREFIX+raw+'\n','')],['duplicate-frame',log.replace(PREFIX+raw,PREFIX+raw+'\n'+PREFIX+raw)],
    ['malformed-marker',log.replace(PREFIX,'PH04_CCD_REPORT_BAD ')],
    ['duplicate-begin',log.replace('PH04_CCD_BEGIN node 0','PH04_CCD_BEGIN node 0\nPH04_CCD_BEGIN node 0')],
    ['wrong-begin-index',log.replace('PH04_CCD_BEGIN node 0','PH04_CCD_BEGIN node 1')],
    ['wrong-begin-runtime',log.replace('PH04_CCD_BEGIN node 0','PH04_CCD_BEGIN chromium 0')],
    ['missing-supervisor',log.replace('PH04_GUEST_ROOT_SUPERVISOR_OK\n','')],
    ['duplicate-supervisor',log.replace('PH04_GUEST_ROOT_SUPERVISOR_OK','PH04_GUEST_ROOT_SUPERVISOR_OK\nPH04_GUEST_ROOT_SUPERVISOR_OK')],
    ['missing-exit',log.replace(NODE_EXIT+'\n','')],['bad-exit',log.replace(NODE_EXIT,NODE_EXIT.replace('"code":0','"code":1'))],
    ['foreign-browser',log.replace(root,'PH04_GUEST_CHROMIUM_SANDBOX_OK\n'+root)],
    ['missing-root',log.replace(root+'\n','')],['duplicate-root',log.replace(root,root+'\n'+root)],
    ['wrong-root-index',log.replace(root,root.replace('node 0','node 1'))],
    ['wrong-root-runtime',log.replace(root,root.replace('node','chromium'))],
    ['worker-fail',log.replace(root,root.replace('node 0 0','node 0 1'))],
    ['remaining-task',log.replace(root,root.replace('node 0 0 0','node 0 0 1'))],
    ['oom',log.replace(root,'PH04_CCD_WORKER_OBSERVATION node 0 0 0 1 0 156000000')],
    ['cleanup-task',log.replace(root,'PH04_CCD_WORKER_OBSERVATION node 0 0 0 0 1 156000000')],
    ['zero-peak',log.replace('156000000','0')],['over-peak',log.replace('156000000','536870913')],
    ['boot-missing',log.replace('PH04_GUEST_BOOT_COMPLETE\n','')],['truncated',log.slice(0,-1)],
    ['frame-before-begin',log.replace('PH04_CCD_BEGIN node 0\n'+NODE_EXIT+'\n'+PREFIX+raw,PREFIX+raw+'\nPH04_CCD_BEGIN node 0\n'+NODE_EXIT)],
    ['root-before-frame',log.replace(PREFIX+raw+'\n'+root,root+'\n'+PREFIX+raw)],
    ['nonascii',log.replace('UNOBSERVED','ÜNOBSERVED')],['extra-cr',log.replace(PREFIX+raw,PREFIX+raw+'\r\r')],
    ['duplicate-json-key',log.replace('"outstanding":0','"outstanding":0,"outstanding":0')]]){
    denied('serial/'+name,()=>extractSerial(n,bytes(s)));
  }
  denied('serial-empty',()=>extractSerial(n,new Uint8Array(0)));
  denied('serial-over-limit',()=>extractSerial(n,new Uint8Array(limits.serialBytes+1)));
  denied('serial-string',()=>extractSerial(n,log));
  denied('serial-browser-missing-sandbox',()=>extractSerial(c,bytes(serial(c).replace('PH04_GUEST_CHROMIUM_SANDBOX_OK\n',''))));
  denied('serial-browser-foreign-node',()=>extractSerial(c,bytes(serial(c).replace(PREFIX,NODE_EXIT+'\n'+PREFIX))));
  denied('serial-browser-sandbox-before-report',()=>extractSerial(c,bytes(serial(c).replace(PREFIX+rawFor(c)+'\nPH04_GUEST_CHROMIUM_SANDBOX_OK','PH04_GUEST_CHROMIUM_SANDBOX_OK\n'+PREFIX+rawFor(c)))));
  const pad=JSON.parse(raw);pad.settings={padding:''};pad.settings.padding='x'.repeat(limits.reportBytes-JSON.stringify(pad).length);
  const max=JSON.stringify(pad);
  check('max-frame',max.length===limits.reportBytes&&nodeBridge(n,{...capture(n),stdout:PREFIX+max+'\n'})===max);
  pad.settings.padding+='x';
  denied('max-plus-one',()=>nodeBridge(n,{...capture(n),stdout:PREFIX+JSON.stringify(pad)+'\n'}));
  check('peak-inclusive',extractSerial(n,bytes(log.replace('156000000','536870912'))).peakBytes===536870912);
  return {status:'PASS',checks,scope:'SYNTHETIC_SUPERVISOR_BRIDGE_ONLY',nativeQualification:'NOT_RUN'};
}
export {runSupervisorBridgeControls};
