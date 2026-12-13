// Host-only retained campaign replay. No candidate execution or ZIP extraction.
// Receipt anchors and archive digests must originate in an independently verified
// run/artifact inventory, not from the untrusted extracted tree itself.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {requests,shardRequests,enumParityOK,inspectTransportCampaign,candidateSha256,limits} from './ph04C3CcdCaseTransportDraft.mjs';
import {replayCaseFiles,fileCaps} from './ph04C3CcdReceiptDraft.mjs';
const helpers=Object.freeze({
  'ph04C3CcdKinematicReference.mjs':'a6825ee6e9cea15af33a9e7d3d22107fd7575af8',
  'ph04C3CcdNativeDraft.mjs':'cd7f98a9867cbbf6774dd6cc06155eb5c90e16e5',
  'ph04C3CcdGuestCaseDraft.mjs':'a7ee01122f06290e83fe847c1cf110d634f73a86',
  'ph04C3CcdHostReportDraft.mjs':'785c5ac963bf97e401c4b27624047a8811abafd4',
  'ph04C3CcdCaseTransportDraft.mjs':'995568fe98bf042be1088a483dfb21c5f8300a2b',
  'ph04C3CcdSupervisorBridgeDraft.mjs':'1f48ffd6e63c83c0533395952d0e7687ff1752ab',
  'ph04C3CcdReceiptDraft.mjs':'cd3bcf10ecbe7ef620aa1942a6c581e8046df05e'
});
const hash=b=>createHash('sha256').update(b).digest('hex');
const hex=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const positive=s=>typeof s==='string'&&/^[1-9][0-9]{0,19}$/.test(s);
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function requireThat(ok,reason){if(!ok)throw Error(reason);}
const shardName=i=>'ph04-ccd-shard-'+i;
const caseName=i=>'case-'+String(i).padStart(3,'0');
function names(dir,expected){
  requireThat(fs.lstatSync(dir).isDirectory(),'directory-type');
  requireThat(same(fs.readdirSync(dir).sort(),[...expected].sort()),'directory-inventory');
}
// Private immutable staging directory required; O_NOFOLLOW also protects the final leaf.
// Parent directory replacement races are outside this decoder's trust boundary.
function read(dir,name,max){
  const fd=fs.openSync(path.join(dir,name),fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
  try{
    const s=fs.fstatSync(fd);
    requireThat(s.isFile()&&s.nlink===1&&s.size>0&&s.size<=max,'file-boundary:'+name);
    const out=Buffer.alloc(s.size);
    let at=0;
    while(at<out.length){const n=fs.readSync(fd,out,at,out.length-at,null);requireThat(n>0,'short-file');at+=n;}
    requireThat(fs.readSync(fd,Buffer.alloc(1),0,1,null)===0,'file-growth');
    return out;
  }finally{fs.closeSync(fd);}
}
function json(b){
  requireThat(b.every(x=>x>=32&&x<=126),'json-ascii');
  const raw=b.toString('ascii'),v=JSON.parse(raw);
  requireThat(JSON.stringify(v)===raw,'json-canonical');
  return v;
}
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

function auditCcdBoundary(serial,record){
  const lines=serial.toString('latin1').split(/\r?\n/);
  const q=record.request,o=record.observation,mode=q.runtime;
  auditGuestBoundary(lines,mode,o);
  const unique=(prefix,expected)=>{
    const a=lines.flatMap((x,i)=>x.startsWith(prefix)?[i]:[]);
    requireThat(a.length===1&&lines[a[0]]===expected,'boundary:'+prefix);return a[0];
  };
  const uid=unique('PH04_GUEST_UID_BOUNDARY_OK','PH04_GUEST_UID_BOUNDARY_OK');
  const supervisor=unique('PH04_GUEST_ROOT_SUPERVISOR_OK','PH04_GUEST_ROOT_SUPERVISOR_OK');
  const oldBegin=unique('PH04_B02_CANDIDATE_BEGIN','PH04_B02_CANDIDATE_BEGIN '+mode);
  const begin=unique('PH04_CCD_BEGIN','PH04_CCD_BEGIN '+mode+' '+q.caseIndex);
  const frame=unique('PH04_CCD_REPORT','PH04_CCD_REPORT '+record.raw);
  const counters=[o.workerExit,o.remainingTasks,o.oomKills,o.afterCleanup,o.peakBytes].join(' ');
  const oldRoot=unique('PH04_B02_WORKER_OBSERVATION','PH04_B02_WORKER_OBSERVATION '+mode+' '+counters);
  const root=unique('PH04_CCD_WORKER_OBSERVATION','PH04_CCD_WORKER_OBSERVATION '+mode+' '+q.caseIndex+' '+counters);
  const worker=unique('PH04_RESOURCE_WORKER_OK','PH04_RESOURCE_WORKER_OK memory_peak '+o.peakBytes+' pids_current 0');
  const boot=unique('PH04_GUEST_BOOT_COMPLETE','PH04_GUEST_BOOT_COMPLETE');
  requireThat([uid,supervisor,oldBegin,begin,frame,oldRoot,root,worker,boot].every((v,i,a)=>i===0||v>a[i-1]),'ccd-boundary-order');
  requireThat(!lines.some(x=>x.startsWith('PH04_WORLD_REPORT')||x.startsWith('PH04_WORLD_NODE_CHILD_EXIT')||x.startsWith('PH04_B02_WORKER_FAILED')),'foreign-or-fault-marker');
}
// Inventory must be supplied by trusted run metadata and archive verification.
// This decoder does not prove that the provided archive digest was actually
// calculated over the source ZIP or that an external receipt anchor is authentic.
function aggregateCcd(root,identity,enums,anchors){
  requireThat(exact(identity,['runId','runAttempt','headSha','enumEvidenceSha256'])&&
    positive(identity.runId)&&identity.runAttempt==='1'&&hex(identity.headSha,40)&&
    hex(identity.enumEvidenceSha256,64)&&enumParityOK(enums),'identity');
  requireThat(Array.isArray(anchors)&&anchors.length===limits.shards,'anchor-count');
  const ids=new Set(),digests=new Set();
  for(let i=0;i<anchors.length;i++){
    const a=anchors[i];
    requireThat(exact(a,['shard','artifactId','archiveSha256','manifestSha256','planSha256','receipts'])&&
      a.shard===i&&positive(a.artifactId)&&!ids.has(a.artifactId)&&hex(a.archiveSha256,64)&&
      !digests.has(a.archiveSha256)&&hex(a.manifestSha256,64)&&hex(a.planSha256,64)&&
      Array.isArray(a.receipts)&&a.receipts.length===limits.casesPerShard,'anchor:'+i);
    ids.add(a.artifactId);digests.add(a.archiveSha256);
    for(let j=0;j<a.receipts.length;j++)requireThat(exact(a.receipts[j],['caseIndex','sha256'])&&
      a.receipts[j].caseIndex===i*limits.casesPerShard+j&&hex(a.receipts[j].sha256,64),'receipt-anchor:'+i+':'+j);
  }
  names(root,anchors.map(a=>shardName(a.shard)));
  const plan=requests(),records=[],receipts=[];
  const context={runId:identity.runId,head:identity.headSha,enumEvidenceSha256:identity.enumEvidenceSha256};
  for(const a of anchors){
    const dir=path.join(root,shardName(a.shard)),qs=shardRequests(a.shard);
    names(dir,['manifest.json','plan.json',...qs.map(q=>caseName(q.caseIndex))]);
    const mb=read(dir,'manifest.json',8192),pb=read(dir,'plan.json',65536);
    requireThat(hash(mb)===a.manifestSha256&&hash(pb)===a.planSha256,'shard-file-digest:'+a.shard);
    const m=json(mb),p=json(pb);
    requireThat(exact(m,['shard','ramdiskSha256','candidateSha256','helpers','runId','runAttempt','headSha','enumEvidenceSha256','enumMap'])&&
      m.shard===a.shard&&hex(m.ramdiskSha256,64)&&m.candidateSha256===candidateSha256&&
      exact(m.helpers,Object.keys(helpers))&&Object.entries(helpers).every(([n,d])=>m.helpers[n]===d)&&
      Object.keys(identity).every(k=>m[k]===identity[k])&&same(m.enumMap,enums),'manifest:'+a.shard);
    requireThat(same(p,plan),'plan:'+a.shard);
    for(let j=0;j<qs.length;j++){
      const q=qs[j],d=path.join(dir,caseName(q.caseIndex));
      names(d,Object.keys(fileCaps));
      const files=Object.fromEntries(Object.entries(fileCaps).map(([n,cap])=>[n,read(d,n,cap)]));
      const replay=replayCaseFiles(q,context,enums,a.receipts[j].sha256,files);
      auditCcdBoundary(files['serial.log'],replay.record);
      records.push(replay.record);
      receipts.push({caseIndex:q.caseIndex,sha256:replay.receiptSha256});
    }
  }
  const campaign=inspectTransportCampaign(records,enums);
  requireThat(campaign.status!=='INCOMPLETE_OR_INVALID','campaign-invalid');
  return {status:'RETAINED_CAMPAIGN_REPLAY_PASS',disposition:campaign.status,counts:campaign.counts,
    shards:anchors.length,cases:records.length,files:anchors.length*2+records.length*6,
    receiptSetSha256:hash(Buffer.from(JSON.stringify(receipts))),
    scope:'RETAINED_ONLY',archiveIdentity:'EXTERNALLY_SUPPLIED',liveHostChecks:'NOT_REPLAYABLE',
    nativeQualification:'NOT_ESTABLISHED'};
}
export {aggregateCcd,auditCcdBoundary,helpers};
