// Trusted host-only aggregator. No candidate imports, archive extraction, or native execution.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {requests,requestKey,inspectCase,inspectCampaign} from "./ph04C3WorldHostReportDraft.mjs";
const candidate="c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e";
const helpers=Object.freeze({
  "ph04C3WorldLifecycleOracle.mjs":"69060994c602f6826a696749acfe7c9701e91e35",
  "ph04C3WorldLifecycleDraft.mjs":"377430230e53ad6663e324ff64cc795aa7c7529f",
  "ph04C3WorldCaseDraft.mjs":"644552f18d1b151f2359e57755cfc2ab28fd45f0",
  "ph04C3WorldHostReportDraft.mjs":"ce05f55edaa8a23ebc7a01df6d67094a2fdd8913"
});
const hex64=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const exact=(x,keys)=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
function requireThat(ok,reason){if(!ok)throw Error(reason);}
function names(dir,expected){
  requireThat(fs.lstatSync(dir).isDirectory(),"directory-type");
  const actual=fs.readdirSync(dir).sort();
  requireThat(JSON.stringify(actual)===JSON.stringify([...expected].sort()),"directory-inventory");
}
function read(dir,name,max){
  const p=path.join(dir,name),s=fs.lstatSync(p);
  requireThat(s.isFile()&&s.nlink===1&&s.size>0&&s.size<=max,"file-boundary:"+name);
  const bytes=fs.readFileSync(p);
  requireThat(bytes.length===s.size,"file-size:"+name);
  return bytes;
}
function json(bytes){
  const raw=bytes.toString("utf8"),v=JSON.parse(raw);
  // Python host serialization of the outer record may preserve exponent spelling;
  // the raw candidate frame is separately canonicalized by inspectCase.
  requireThat(Buffer.from(raw,"utf8").equals(bytes)&&!raw.includes("\u0000"),"json-encoding");
  return v;
}
function sameRequest(a,b){return requestKey(a)!==null&&requestKey(a)===requestKey(b);}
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
function serialCheck(bytes,record){
  const lines=bytes.toString("utf8").split(/\r?\n/);
  const mode=record.request.runtime,o=record.observation;
  const unique=(m)=>lines.filter(x=>x===m).length===1;
  const frames=lines.filter(x=>x.startsWith("PH04_WORLD_REPORT "));
  requireThat(frames.length===1&&frames[0].slice("PH04_WORLD_REPORT ".length)===record.raw,"serial-frame");
  const root="PH04_B02_WORKER_OBSERVATION "+[mode,o.workerExit,o.remainingTasks,o.oomKills,o.afterCleanup,o.peakBytes].join(" ");
  const roots=lines.filter(x=>x.startsWith("PH04_B02_WORKER_OBSERVATION "));
  requireThat(roots.length===1&&roots[0]===root,"serial-observation");
  const start="PH04_B02_CANDIDATE_BEGIN "+mode;
  requireThat(unique(start)&&unique("PH04_GUEST_ROOT_SUPERVISOR_OK")&&unique("PH04_GUEST_UID_BOUNDARY_OK")&&unique("PH04_GUEST_BOOT_COMPLETE"),"serial-boundary");
  requireThat(lines.indexOf("PH04_GUEST_UID_BOUNDARY_OK")<lines.indexOf("PH04_GUEST_ROOT_SUPERVISOR_OK")&&lines.indexOf("PH04_GUEST_ROOT_SUPERVISOR_OK")<lines.indexOf(start)&&lines.indexOf(start)<lines.indexOf(frames[0])&&lines.indexOf(frames[0])<lines.indexOf(root)&&lines.indexOf(root)<lines.indexOf("PH04_GUEST_BOOT_COMPLETE"),"serial-order");
  requireThat(!lines.includes("PH04_GUEST_BOOT_FAILED")&&!/Kernel panic|BUG:|Oops:/.test(bytes.toString("utf8")),"serial-fault");
  if(mode==="node")requireThat(unique('PH04_WORLD_NODE_CHILD_EXIT {"code":0,"signal":null,"error":null}'),"node-exit");
  else requireThat(unique("PH04_B02_BROWSER_UID_OK")&&unique("PH04_GUEST_CHROMIUM_SANDBOX_OK")&&lines.indexOf(frames[0])<lines.indexOf("PH04_GUEST_CHROMIUM_SANDBOX_OK")&&lines.indexOf("PH04_GUEST_CHROMIUM_SANDBOX_OK")<lines.indexOf(root),"browser-exit");
  auditGuestBoundary(lines,mode,o);
}
function aggregate(root,identity){
  requireThat(exact(identity,["runId","runAttempt","headSha"])&&/^[1-9]\d{0,19}$/.test(identity.runId)&&/^[1-9]\d{0,5}$/.test(identity.runAttempt)&&/^[a-f0-9]{40}$/.test(identity.headSha),"run-identity");
  const plan=requests(),records=[],receipts=[];
  names(root,Array.from({length:10},(_,i)=>"ph04-world-shard-"+i));
  for(let shard=0;shard<10;shard++){
    const dir=path.join(root,"ph04-world-shard-"+shard);
    const indices=Array.from({length:5},(_,i)=>5*shard+i);
    names(dir,["manifest.json","plan.json",...indices.map(i=>"case-"+String(i).padStart(2,"0"))]);
    const manifest=json(read(dir,"manifest.json",4096)),p=json(read(dir,"plan.json",16384));
    requireThat(exact(manifest,["shard","ramdiskSha256","candidateSha256","helpers","runId","runAttempt","headSha"])&&manifest.shard===shard&&hex64(manifest.ramdiskSha256)&&manifest.candidateSha256===candidate&&exact(manifest.helpers,Object.keys(helpers))&&Object.entries(helpers).every(([n,d])=>manifest.helpers[n]===d)&&Object.keys(identity).every(k=>manifest[k]===identity[k]),"manifest:"+shard);
    requireThat(Array.isArray(p)&&p.length===plan.length&&p.every((q,i)=>sameRequest(q,plan[i])),"plan:"+shard);
    for(const i of indices){
      const caseDir=path.join(dir,"case-"+String(i).padStart(2,"0"));
      names(caseDir,["request.json","serial.log","report.json","record.json","verdict.json","receipt.json"]);
      const req=json(read(caseDir,"request.json",1024)),serial=read(caseDir,"serial.log",2*1024*1024),report=read(caseDir,"report.json",16384),rawRecord=read(caseDir,"record.json",32768),rawVerdict=read(caseDir,"verdict.json",1024),receipt=json(read(caseDir,"receipt.json",2048));
      requireThat(exact(receipt,["caseIndex","serialSha256","reportSha256","recordSha256","verdictSha256"])&&receipt.caseIndex===i&&receipt.serialSha256===hash(serial)&&receipt.reportSha256===hash(report)&&receipt.recordSha256===hash(rawRecord)&&receipt.verdictSha256===hash(rawVerdict),"receipt:"+i);
      const record=json(rawRecord),verdict=json(rawVerdict);
      requireThat(exact(record,["request","observation","raw"])&&sameRequest(req,plan[i])&&sameRequest(record.request,plan[i])&&Buffer.from(record.raw,"ascii").equals(report),"record-binding:"+i);
      const checked=inspectCase(plan[i],record.observation,record.raw);
      requireThat(checked.status==="PASS"&&exact(verdict,["status","key"])&&verdict.status===checked.status&&verdict.key===checked.key,"case-oracle:"+i);
      serialCheck(serial,record);
      records.push(record);receipts.push(receipt);
    }
  }
  const errors=inspectCampaign(records);
  requireThat(errors.length===0,"campaign-oracle");
  return {status:"PASS",runId:identity.runId,runAttempt:identity.runAttempt,headSha:identity.headSha,shards:10,cases:records.length,c01:records.filter(r=>r.request.gate==="C01").length,c02:records.filter(r=>r.request.gate==="C02").length,receipts};
}
export {aggregate};
