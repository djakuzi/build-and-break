// Trusted supervisor bridge draft: no candidate import, subprocess or VM launch.
// Only consumes bounded captures supplied by the actual trusted supervisor.
// Report bytes and retained marker order are not proof of live containment.
import {requestOK,limits} from './ph04C3CcdCaseTransportDraft.mjs';
const PREFIX='PH04_CCD_REPORT ';
const FRAME_BYTES=PREFIX.length+limits.reportBytes+1;
const CDP_PENDING_BYTES=1048576;
const NODE_EXIT='PH04_CCD_NODE_CHILD_EXIT {"code":0,"signal":null,"error":null}';
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&
  Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
function require(ok,code){if(!ok)throw Error(code);}
function frame(q,text){
  require(requestOK(q),'bridge-request');
  require(typeof text==='string'&&text.length<=FRAME_BYTES&&text.startsWith(PREFIX)&&
    text.endsWith('\n')&&text.indexOf('\n')===text.length-1,'frame-boundary');
  const raw=text.slice(PREFIX.length,-1);
  require(raw.length>0&&raw.length<=limits.reportBytes&&/^[\x20-\x7e]+$/.test(raw),'frame-ascii');
  let r;try{r=JSON.parse(raw);}catch{throw Error('frame-json');}
  require(JSON.stringify(r)===raw,'frame-canonical');
  require(exact(r,['key','settings','configuration','initial','samples','cleanup','outstanding',
    'nativeUpdateStatus','contactEvidence','nativeQualification'])&&r.key===q.key&&r.outstanding===0&&
    r.nativeUpdateStatus==='UNOBSERVED'&&r.contactEvidence==='LAST_UPDATE_CACHE_ONLY'&&
    r.nativeQualification==='NOT_EVALUATED','frame-scope');
  return raw;
}
// Caller normalizes actual spawnSync result; check error/exit before accepting stdout.
// Actual process must be unprivileged and have an independently enforced byte cap.
function nodeBridge(q,capture){
  require(requestOK(q)&&q.runtime==='node','node-request');
  require(exact(capture,['code','signal','error','stdout','stderr'])&&capture.code===0&&
    capture.signal===null&&capture.error===null&&capture.stderr==='','node-exit');
  return frame(q,capture.stdout);
}
// CDP Runtime.evaluate result only. Browser close, route allowlist, renderer
// sandbox and process lifetime MUST separately pass in the trusted supervisor.
function chromiumBridge(q,response){
  require(requestOK(q)&&q.runtime==='chromium','chromium-request');
  require(exact(response,['result'])&&exact(response.result,['type','value'])&&
    response.result.type==='string','cdp-result');
  return frame(q,response.result.value);
}
// Serial input must be raw bytes from the host, not a decoded/trimmed log.
// Convert bytes losslessly; CRLF is permitted only as a line terminator.
// Kernel/boot noise is ignored, but reserved CCD markers cannot be duplicated,
// malformed, foreign, or reordered. Full guest boundary checks are separate.
function extractSerial(q,bytes){
  require(requestOK(q),'serial-request');
  require(bytes instanceof Uint8Array&&bytes.byteLength>0&&bytes.byteLength<=limits.serialBytes,'serial-size');
  let text='';
  for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
  require(text.endsWith('\n'),'serial-incomplete');
  const lines=text.split('\n').slice(0,-1).map(s=>s.endsWith('\r')?s.slice(0,-1):s);
  const hits=(prefix)=>lines.flatMap((s,i)=>s.startsWith(prefix)?[i]:[]);
  function unique(prefix,value){
    const a=hits(prefix);require(a.length===1&&lines[a[0]]===value,'serial-marker:'+prefix);return a[0];
  }
  const supervisor=unique('PH04_GUEST_ROOT_SUPERVISOR_OK','PH04_GUEST_ROOT_SUPERVISOR_OK');
  const begin=unique('PH04_CCD_BEGIN','PH04_CCD_BEGIN '+q.runtime+' '+q.caseIndex);
  const frames=hits('PH04_CCD_REPORT');
  require(frames.length===1,'serial-frame-count');
  const pos=frames[0],raw=frame(q,lines[pos]+'\n');
  const root=hits('PH04_CCD_WORKER_OBSERVATION');
  require(root.length===1,'serial-root-count');
  const m=/^PH04_CCD_WORKER_OBSERVATION (node|chromium) (\d{1,3}) (\d{1,3}) (\d{1,3}) (\d{1,8}) (\d{1,3}) (\d{1,12})$/.exec(lines[root[0]]);
  require(m&&m[1]===q.runtime&&Number(m[2])===q.caseIndex,'serial-root-shape');
  const [workerExit,remainingTasks,oomKills,afterCleanup,peakBytes]=m.slice(3).map(Number);
  require(workerExit===0&&remainingTasks===0&&oomKills===0&&afterCleanup===0&&
    Number.isSafeInteger(peakBytes)&&peakBytes>0&&peakBytes<=limits.peakBytes,'serial-root-resources');
  const boot=unique('PH04_GUEST_BOOT_COMPLETE','PH04_GUEST_BOOT_COMPLETE');
  require(supervisor<begin&&begin<pos&&pos<root[0]&&root[0]<boot,'serial-order');
  const node=hits('PH04_CCD_NODE_CHILD_EXIT'),browser=hits('PH04_GUEST_CHROMIUM_SANDBOX_OK');
  if(q.runtime==='node'){
    require(node.length===1&&lines[node[0]]===NODE_EXIT&&begin<node[0]&&node[0]<pos&&browser.length===0,'serial-node');
  }else{
    require(node.length===0&&browser.length===1&&lines[browser[0]]==='PH04_GUEST_CHROMIUM_SANDBOX_OK'&&
      pos<browser[0]&&browser[0]<root[0],'serial-chromium');
  }
  return {raw,caseIndex:q.caseIndex,runtime:q.runtime,workerExit,remainingTasks,oomKills,afterCleanup,peakBytes,
    reportCount:1,scope:'RETAINED_MARKERS_ONLY'};
}
export {nodeBridge,chromiumBridge,extractSerial,FRAME_BYTES,CDP_PENDING_BYTES,PREFIX,NODE_EXIT};
