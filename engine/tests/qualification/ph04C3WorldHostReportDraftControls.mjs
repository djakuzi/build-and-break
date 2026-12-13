// Synthetic-only host oracle mutation controls. Pass a full mock campaign; do not use
// fabricated observations as native evidence. No SDK or IO imports.
import {inspectCase,inspectCampaign} from "./ph04C3WorldHostReportDraft.mjs";
function syntheticHostControls(records){
  const copy=x=>JSON.parse(JSON.stringify(x));
  const results=[];
  function run(name,fn){try{if(!fn())throw Error("unexpected disposition");results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:String(e)});}}
  const valid=records.find(x=>x.request.gate==="C01"&&x.request.runtime==="node");
  const prefix=records.find(x=>x.request.gate==="C02"&&x.request.stage==="position");
  const survivor=records.find(x=>x.request.gate==="C02"&&x.request.case==="survivor");
  const check=(r,expected)=>inspectCase(r.request,r.observation,r.raw).status===expected;
  run("all 50 positive reports",()=>records.length===50&&records.every(r=>check(r,"PASS")));
  run("complete campaign",()=>inspectCampaign(records).length===0);
  for(const [name,mutate] of [
    ["wrong runtime version",r=>{r.observation.version="unknown";}],
    ["worker failure",r=>{r.observation.workerExit=1;}],
    ["VM failure",r=>{r.observation.vmExit=1;}],
    ["leftover processes",r=>{r.observation.remainingTasks=1;}],
    ["incomplete cleanup",r=>{r.observation.afterCleanup=1;}],
    ["OOM kill",r=>{r.observation.oomKills=1;}],
    ["memory ceiling",r=>{r.observation.peakBytes=536870913;}],
    ["time ceiling",r=>{r.observation.elapsedMs=120001;}],
    ["timeout",r=>{r.observation.timedOut=true;}],
    ["unverified boundary",r=>{r.observation.boundaryVerified=false;}],
    ["unverified cleanup",r=>{r.observation.cleanupVerified=false;}],
    ["missing report",r=>{r.observation.reportCount=0;}],
    ["duplicate report",r=>{r.observation.reportCount=2;}],
    ["extra observation",r=>{r.observation.extra=0;}],
    ["wrong case",r=>{r.request.repetition=1;}],
    ["invalid order",r=>{r.request.order="AA";}],
    ["duplicate JSON key",r=>{r.raw=r.raw.replace('"gate":"C01"','"gate":"C01","gate":"C01"');}],
    ["noncanonical JSON",r=>{r.raw=" "+r.raw;}],
    ["trailing data",r=>{r.raw+="{}";}],
    ["newline",r=>{r.raw+="\n";}],
    ["oversize",r=>{r.raw=" ".repeat(16385);}],
    ["invalid JSON",r=>{r.raw="{";}],
    ["wrong envelope",r=>{r.raw=r.raw.replace('"gate":"C01"','"gate":"C02"');}]
  ])run(name,()=>{const r=copy(valid);mutate(r);return check(r,"FAIL");});
  for(const [name,mutate] of [
    ["position drift",v=>{v.phases[1].worlds.A.position[0]+=0.001;}],
    ["velocity drift",v=>{v.phases[1].worlds.A.velocity[0]+=0.001;}],
    ["unstepped drift within tolerance",v=>{v.phases[1].worlds.B.position[0]+=1e-8;}],
    ["wrong phase-local count",v=>{v.phases[1].steps.A=59;}],
    ["wrong untouched count",v=>{v.phases[1].steps.B=1;}],
    ["incorrect event boundary",v=>{v.phases[1].eventCount=6;}],
    ["wrong disposal sequence",v=>{[v.events[3],v.events[4]]=[v.events[4],v.events[3]];}],
    ["invalid identity",v=>{v.identities.B=v.identities.A;}],
    ["wrong sample identity",v=>{v.phases[1].worlds.A.identity=v.identities.B;}],
    ["body count",v=>{v.phases[0].worlds.A.bodyCount=0;}],
    ["sleeping body",v=>{v.phases[0].worlds.A.active=false;}],
    ["nonfinite via null",v=>{v.phases[0].worlds.A.position[0]=null;}],
    ["disposed still present",v=>{v.phases[7].worlds.A=v.phases[0].worlds.A;}],
    ["empty-name key in disposed world set",v=>{v.phases[7].worlds[""]=0;}],
    ["remaining obligations",v=>{v.outstandingOwned=1;}],
    ["faulted",v=>{v.faulted=true;}]
  ])run(name,()=>{const r=copy(valid),v=JSON.parse(r.raw);mutate(v.report);r.raw=JSON.stringify(v);return check(r,"FAIL");});
  for(const [name,row,mutate] of [
    ["rollback order",prefix,v=>{v.trace.reverse();}],
    ["rollback missing release",prefix,v=>{v.trace.pop();}],
    ["rollback remaining",prefix,v=>{v.remaining=1;}],
    ["rollback published handle",prefix,v=>{v.afterAbort.events=["A:create"];}],
    ["rollback fault",prefix,v=>{v.final.faulted=true;}],
    ["survivor drift",survivor,v=>{v.survivor.after.position[0]+=1e-8;}],
    ["survivor wrong displacement",survivor,v=>{v.survivor.stepped.position[0]=0;}],
    ["survivor leaked obligation",survivor,v=>{v.final.outstandingOwned=1;}],
    ["survivor missing release",survivor,v=>{v.final.events.pop();}]
  ])run(name,()=>{const r=copy(row),v=JSON.parse(r.raw);mutate(v.report);r.raw=JSON.stringify(v);return check(r,"FAIL");});
  run("campaign missing case",()=>inspectCampaign(records.slice(1)).includes("campaign-count"));
  run("campaign duplicate and missing case",()=>{const errors=inspectCampaign([records[1],...records.slice(1)]);return errors.some(e=>e.startsWith("duplicate:"))&&errors.some(e=>e.startsWith("missing:"));});
  return results;
}
export {syntheticHostControls};
