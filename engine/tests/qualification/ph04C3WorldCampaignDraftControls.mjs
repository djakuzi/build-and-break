// Filesystem synthetic controls only; no native SDK or VM.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {mockSdk} from "./ph04C3WorldLifecycleDraftControls.mjs";
import {runWorldCase} from "./ph04C3WorldCaseDraft.mjs";
import {requests,inspectCase} from "./ph04C3WorldHostReportDraft.mjs";
import {aggregate} from "./ph04C3WorldCampaignDraft.mjs";
const hash=x=>crypto.createHash("sha256").update(x).digest("hex");
const identity={runId:"12345",runAttempt:"1",headSha:"a".repeat(40)};
const helpers={"ph04C3WorldLifecycleOracle.mjs":"69060994c602f6826a696749acfe7c9701e91e35","ph04C3WorldLifecycleDraft.mjs":"377430230e53ad6663e324ff64cc795aa7c7529f","ph04C3WorldCaseDraft.mjs":"644552f18d1b151f2359e57755cfc2ab28fd45f0","ph04C3WorldHostReportDraft.mjs":"ce05f55edaa8a23ebc7a01df6d67094a2fdd8913"};
const write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x));
export async function syntheticCampaignControls(){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),"ph04-world-synthetic-")),results=[];
  const plan=requests(),records=[];
  const shardDir=i=>path.join(root,"ph04-world-shard-"+i);
  const caseDir=i=>path.join(shardDir(Math.floor(i/5)),"case-"+String(i).padStart(2,"0"));
  function assert(v){if(!v)throw Error("assertion");}
  function check(name,fn){try{fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:String(e)});}}
  function reject(fn,reason){let e;try{fn();}catch(x){e=x;}assert(e instanceof Error&&e.message.startsWith(reason));}
  function mutate(file,change,reason){const old=fs.readFileSync(file);try{change(file);reject(()=>aggregate(root,identity),reason);}finally{fs.writeFileSync(file,old);}}
  function reseal(i){
    const d=caseDir(i),r={caseIndex:i};
    for(const [key,file] of [["serialSha256","serial.log"],["reportSha256","report.json"],["recordSha256","record.json"],["verdictSha256","verdict.json"]])r[key]=hash(fs.readFileSync(path.join(d,file)));
    write(path.join(d,"receipt.json"),r);
  }
  try{
    for(let i=0;i<10;i++){
      fs.mkdirSync(shardDir(i));write(path.join(shardDir(i),"plan.json"),plan);
      write(path.join(shardDir(i),"manifest.json"),{shard:i,ramdiskSha256:"b".repeat(64),candidateSha256:"c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e",helpers,...identity});
    }
    for(let i=0;i<plan.length;i++){
      const request=plan[i],mode=request.runtime,d=caseDir(i);
      fs.mkdirSync(d);
      const raw=JSON.stringify(await runWorldCase(async()=>mockSdk().J,request));
      const observation={runtime:mode,version:mode==="node"?"v24.23.0":"159.0.8154.6",elapsedMs:1000,vmExit:0,workerExit:0,remainingTasks:0,afterCleanup:0,oomKills:0,peakBytes:1000000,timedOut:false,boundaryVerified:true,cleanupVerified:true,reportCount:1};
      const record={request,observation,raw};records.push(record);
      write(path.join(d,"request.json"),request);write(path.join(d,"record.json"),record);
      fs.writeFileSync(path.join(d,"report.json"),raw);
      write(path.join(d,"verdict.json"),inspectCase(request,observation,raw));
      fs.writeFileSync(path.join(d,"serial.log"),["PH04_GUEST_UID_BOUNDARY_OK","PH04_GUEST_ROOT_SUPERVISOR_OK",...(mode==="chromium"?["PH04_B02_BROWSER_UID_OK"]:[]),"PH04_B02_CANDIDATE_BEGIN "+mode,...(mode==="node"?['PH04_WORLD_NODE_CHILD_EXIT {"code":0,"signal":null,"error":null}']:[]),"PH04_WORLD_REPORT "+raw,...(mode==="chromium"?["PH04_GUEST_CHROMIUM_SANDBOX_OK"]:[]),"PH04_B02_WORKER_OBSERVATION "+mode+" 0 0 0 0 1000000","PH04_GUEST_BOOT_COMPLETE",""].join("\n"));
      reseal(i);
    }
    check("50-case complete campaign",()=>{const r=aggregate(root,identity);assert(r.status==="PASS"&&r.c01===12&&r.c02===38&&r.receipts.length===50);});
    check("different run",()=>reject(()=>aggregate(root,{...identity,runId:"999"}),"manifest:"));
    check("wrong attempt",()=>reject(()=>aggregate(root,{...identity,runAttempt:"2"}),"manifest:"));
    check("wrong head",()=>reject(()=>aggregate(root,{...identity,headSha:"c".repeat(40)}),"manifest:"));
    check("missing shard",()=>{const d=shardDir(9),tmp=d+"-missing";fs.renameSync(d,tmp);try{reject(()=>aggregate(root,identity),"directory-inventory");}finally{fs.renameSync(tmp,d);}});
    check("extra leaf",()=>{const p=path.join(caseDir(0),"extra");fs.writeFileSync(p,"x");try{reject(()=>aggregate(root,identity),"directory-inventory");}finally{fs.unlinkSync(p);}});
    check("report hash drift",()=>mutate(path.join(caseDir(0),"report.json"),p=>fs.appendFileSync(p," "),"receipt:"));
    check("serial hash drift",()=>mutate(path.join(caseDir(0),"serial.log"),p=>fs.appendFileSync(p,"x"),"receipt:"));
    check("plan substitution",()=>mutate(path.join(shardDir(0),"plan.json"),p=>write(p,[plan[1],...plan.slice(1)]),"plan:"));
    check("manifest candidate substitution",()=>mutate(path.join(shardDir(0),"manifest.json"),p=>{const m=JSON.parse(fs.readFileSync(p));m.candidateSha256="a".repeat(64);write(p,m);},"manifest:"));
    for(const [name,file,change,reason] of [
      ["resealed report mismatch","report.json",p=>fs.appendFileSync(p," "),"record-binding:"],
      ["resealed serial observation drift","serial.log",p=>fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace("0 0 0 0 1000000","0 0 0 0 999999")),"serial-observation"],
      ["resealed duplicate root marker","serial.log",p=>fs.appendFileSync(p,"PH04_B02_WORKER_OBSERVATION node 0 0 0 0 1000000\n"),"serial-observation"],
      ["resealed verdict mismatch","verdict.json",p=>write(p,{status:"PASS",key:"wrong"}),"case-oracle:"],
      ["resealed missing UID boundary","serial.log",p=>fs.writeFileSync(p,fs.readFileSync(p,"utf8").replace("PH04_GUEST_UID_BOUNDARY_OK","MISSING")),"serial-boundary"]
    ])check(name,()=>{const p=path.join(caseDir(0),file),r=path.join(caseDir(0),"receipt.json"),old=fs.readFileSync(p),receipt=fs.readFileSync(r);try{change(p);reseal(0);reject(()=>aggregate(root,identity),reason);}finally{fs.writeFileSync(p,old);fs.writeFileSync(r,receipt);}});
    check("symlink denied",()=>{const p=path.join(caseDir(0),"report.json"),old=fs.readFileSync(p);fs.unlinkSync(p);fs.symlinkSync(path.join(caseDir(1),"report.json"),p);try{reject(()=>aggregate(root,identity),"file-boundary:");}finally{fs.unlinkSync(p);fs.writeFileSync(p,old);}});
    check("restored campaign",()=>assert(aggregate(root,identity).cases===50));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
  return results;
}
