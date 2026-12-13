// Retained initializer-only evidence replay. No candidate execution or ZIP reader.
// External anchors must be obtained from the independently authenticated run/job logs.
// Input file map must be staged by a bounded exact-inventory archive reader.
import {createHash} from 'node:crypto';
import {inspectEnumReports,candidateSha256,runtimeVersions,MAX_BYTES} from './ph04C3CcdEnumEvidenceDraft.mjs';
const probeGitBlob='b39896425b9e79f4166c0283bc5ccfb72da3a1c9';
const caps=Object.freeze({'manifest.json':4096,'guest-node.log':2097152,'guest-chromium.log':2097152,
  'node-report.json':MAX_BYTES,'chromium-report.json':MAX_BYTES,'observations.json':8192,'verdict.json':8192,'receipt.json':8192});
const names=Object.keys(caps),payload=names.filter(n=>n!=='receipt.json').sort();
const hash=b=>createHash('sha256').update(b).digest('hex');
const hex=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function requireThat(ok,reason){if(!ok)throw Error(reason);}
function json(b){
  requireThat(b.every(x=>x>=32&&x<=126),'json-ascii');
  const raw=b.toString('ascii'),v=JSON.parse(raw);
  requireThat(JSON.stringify(v)===raw,'json-canonical');
  return v;
}
// Exact retained guest boundary checks reused from the reviewed CCD campaign decoder.
function auditGuestBoundary(lines,mode,o){
  const one=(m)=>lines.filter(x=>x===m).length===1;
  const pref=(p)=>lines.filter(x=>x.startsWith(p+' '));
  const common=['PH04_GUEST_PID1_OK','PH04_GUEST_KERNEL_OK','PH04_GUEST_LOOPBACK_ONLY','PH04_GUEST_RUNTIME '+mode,'PH04_GUEST_PRIVATE_FILES_OK','PH04_GUEST_NO_EXTERNAL_BLOCK_OK','PH04_GUEST_NODE_WASM_OK','PH04_GUEST_USERNS_OK','PH04_GUEST_NNP_CAPS_OK'];
  const node=['PH04_GUEST_NODE_ESM_OK'];
  const browser=['PH04_GUEST_CHROMIUM_ESM_OK','PH04_GUEST_ESM_ROUTE_COUNTS 4 1','PH04_GUEST_CHROMIUM_SANDBOX_OK'];
  const own=mode==='node'?node:browser,foreign=mode==='node'?browser:node;
  const markers=[...common,...own,'PH04_GUEST_BOOT_COMPLETE'];
  requireThat(markers.every(one)&&markers.every((m,i)=>i===0||lines.indexOf(markers[i-1])<lines.indexOf(m)),'guest-order');
  requireThat(pref('PH04_GUEST_RUNTIME').length===1&&!foreign.some(m=>lines.includes(m)),'runtime-exclusive');
  requireThat(one('PH04_GUEST_SCRATCH_LIMIT_OK 134217728')&&pref('PH04_GUEST_SCRATCH_LIMIT_OK').length===1,'scratch');
  const net=pref('PH04_GUEST_NETWORK_DENIED');
  requireThat(net.length===1&&/^PH04_GUEST_NETWORK_DENIED (ENETUNREACH|EHOSTUNREACH)$/.test(net[0]),'network');
  const render=pref('PH04_GUEST_RENDERER');
  if(mode==='node')requireThat(render.length===0,'renderer-node');
  else{
    requireThat(one('PH04_B02_BROWSER_UID_OK'),'browser-uid');
    const rs=render.map(x=>JSON.parse(x.slice('PH04_GUEST_RENDERER '.length)));
    for(const phase of ['before','after','candidate-after']){
      const group=rs.filter(r=>r.phase===phase);
      requireThat(group.length>0&&group.every(r=>r.Seccomp==='2'&&r.NoNewPrivs==='1'&&typeof r.CapEff==='string'&&/^0+$/.test(r.CapEff)&&typeof r.NSpid==='string'&&r.NSpid.split(/\s+/).length>=2),'renderer-'+phase);
    }
  }
  requireThat(one('PH04_RESOURCE_SMALL_OK')&&one('PH04_RESOURCE_MEMORY_START'),'resource-probe-markers');
  function counts(prefix,rx){
    const xs=pref(prefix),m=xs.length===1?rx.exec(xs[0]):null;
    requireThat(m,'counter-shape:'+prefix);
    const ns=m.slice(1).map(Number);
    requireThat(ns.every(n=>Number.isSafeInteger(n)&&n>=0),'counter-range:'+prefix);
    return ns;
  }
  for(const p of ['PH04_RESOURCE_PIDS_OK','PH04_RESOURCE_CPU_OK']){
    const [before,after]=counts(p,new RegExp("^"+p+" ([0-9]+) ([0-9]+)$"));
    requireThat(after>before,'counter-increase:'+p);
  }
  const [rc,mb,ma]=counts('PH04_RESOURCE_MEMORY_OK',/^PH04_RESOURCE_MEMORY_OK (\d+) (\d+) (\d+)$/);
  requireThat(rc===137&&ma===mb+1,'oom-probe');
  const [peak,after]=counts('PH04_RESOURCE_WORKER_OK',/^PH04_RESOURCE_WORKER_OK memory_peak (\d+) pids_current (\d+)$/);
  requireThat(peak===o.peakBytes&&peak>0&&peak<=536870912&&after===0&&after===o.afterCleanup,'worker-counters');
  requireThat(!lines.includes('PH04_GUEST_BOOT_FAILED')&&!lines.includes('PH04_RESOURCE_MEMORY_UNEXPECTED_SUCCESS')&&!/Kernel panic|BUG:|Oops:/.test(lines.join('\n')),'fault-marker');
}


function auditEnumSerial(serial,mode,o,raw){
  const text=serial.toString('latin1');
  requireThat(text.endsWith('\n'),'serial-incomplete');
  const lines=text.split(/\r?\n/);
  auditGuestBoundary(lines,mode,o);
  function unique(prefix,value){
    const hits=lines.flatMap((x,i)=>x.startsWith(prefix)?[i]:[]);
    requireThat(hits.length===1&&lines[hits[0]]===value,'serial:'+prefix);return hits[0];
  }
  const uid=unique('PH04_GUEST_UID_BOUNDARY_OK','PH04_GUEST_UID_BOUNDARY_OK');
  const supervisor=unique('PH04_GUEST_ROOT_SUPERVISOR_OK','PH04_GUEST_ROOT_SUPERVISOR_OK');
  const begin=unique('PH04_B02_CANDIDATE_BEGIN','PH04_B02_CANDIDATE_BEGIN '+mode);
  const frame=unique('PH04_CCD_ENUM_REPORT','PH04_CCD_ENUM_REPORT '+raw);
  const root=unique('PH04_B02_WORKER_OBSERVATION','PH04_B02_WORKER_OBSERVATION '+mode+' 0 0 0 0 '+o.peakBytes);
  const worker=unique('PH04_RESOURCE_WORKER_OK','PH04_RESOURCE_WORKER_OK memory_peak '+o.peakBytes+' pids_current 0');
  const boot=unique('PH04_GUEST_BOOT_COMPLETE','PH04_GUEST_BOOT_COMPLETE');
  requireThat([uid,supervisor,begin,frame,root,worker,boot].every((v,i,a)=>i===0||v>a[i-1]),'enum-serial-order');
  const child=lines.filter(x=>x.startsWith('PH04_B02_NODE_CHILD_EXIT'));
  if(mode==='node'){
    const p=unique('PH04_B02_NODE_CHILD_EXIT','PH04_B02_NODE_CHILD_EXIT {"code":0,"signal":null,"error":null}');
    requireThat(begin<p&&p<frame,'node-order');
  }else{
    requireThat(child.length===0,'foreign-node');
    const p=unique('PH04_GUEST_CHROMIUM_SANDBOX_OK','PH04_GUEST_CHROMIUM_SANDBOX_OK');
    requireThat(frame<p&&p<root,'browser-order');
  }
  requireThat(!lines.some(x=>/^(PH04_B02_REPORT|PH04_B02_FAILURE|PH04_B02_WORKER_FAILED|PH04_CCD_REPORT|PH04_WORLD_REPORT)/.test(x)),'foreign-fault-marker');
}
function replayEnumEvidence(anchor,input){
  requireThat(exact(anchor,['runId','headSha','ramdiskSha256','receiptSha256','serial'])&&
    typeof anchor.runId==='string'&&/^[1-9][0-9]{0,19}$/.test(anchor.runId)&&hex(anchor.headSha,40)&&
    hex(anchor.ramdiskSha256,64)&&hex(anchor.receiptSha256,64)&&exact(anchor.serial,['node','chromium']),'anchor');
  requireThat(exact(input,names),'file-inventory');
  const files=Object.fromEntries(names.map(n=>{
    const b=input[n];requireThat(b instanceof Uint8Array&&b.byteLength>0&&b.byteLength<=caps[n],'file-size:'+n);
    return [n,Buffer.from(b)];
  }));
  requireThat(hash(files['receipt.json'])===anchor.receiptSha256,'receipt-digest');
  const manifest=json(files['manifest.json']);
  const expected={scope:'INITIALIZER_ENUM_ONLY',runId:anchor.runId,runAttempt:'1',headSha:anchor.headSha,
    candidateSha256,probeGitBlob,ramdiskSha256:anchor.ramdiskSha256,runtimeVersions};
  requireThat(same(manifest,expected),'manifest');
  const receipt={schema:'PH04_CCD_ENUM_EVIDENCE_V1',manifest,
    files:Object.fromEntries(payload.map(n=>[n,{bytes:files[n].length,sha256:hash(files[n])}])),
    scope:'INITIALIZER_ENUM_ONLY',nativeQualification:'NOT_ESTABLISHED'};
  requireThat(same(json(files['receipt.json']),receipt),'receipt-files');
  const obs=json(files['observations.json']),reports={};
  requireThat(exact(obs,['node','chromium']),'observation-inventory');
  for(const mode of ['node','chromium']){
    const o=obs[mode],a=anchor.serial[mode],serial=files['guest-'+mode+'.log'],report=files[mode+'-report.json'];
    requireThat(exact(a,['sha256','bytes','peakBytes'])&&hex(a.sha256,64)&&int(a.bytes,1,2097152)&&
      int(a.peakBytes,1,536870912)&&a.bytes===serial.length&&a.sha256===hash(serial),'serial-anchor');
    requireThat(exact(o,['runtime','elapsedMs','vmExit','workerExit','remainingTasks','oomKills','afterCleanup','peakBytes',
      'serialSha256','reportSha256','boundaryVerified','cleanupVerified'])&&o.runtime===mode&&int(o.elapsedMs,1,120000)&&
      o.vmExit===0&&o.workerExit===0&&o.remainingTasks===0&&o.oomKills===0&&o.afterCleanup===0&&
      o.peakBytes===a.peakBytes&&o.serialSha256===a.sha256&&o.reportSha256===hash(report)&&
      o.boundaryVerified===true&&o.cleanupVerified===true,'observation');
    json(report);
    reports[mode]=report.toString('ascii');
    auditEnumSerial(serial,mode,o,reports[mode]);
  }
  const verdict=inspectEnumReports(reports);
  requireThat(same(json(files['verdict.json']),verdict),'verdict-replay');
  return {status:'RETAINED_ENUM_REPLAY_PASS',disposition:verdict.status,map:verdict.map,
    receiptSha256:anchor.receiptSha256,scope:'RETAINED_INITIALIZER_ONLY',
    provenance:'EXTERNAL_VERIFICATION_REQUIRED',liveHostChecks:'NOT_REPLAYABLE',nativeQualification:'NOT_ESTABLISHED'};
}
export {replayEnumEvidence,auditEnumSerial,caps};
