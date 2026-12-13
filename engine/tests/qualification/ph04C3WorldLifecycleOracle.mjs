// PH04.C3 C01 review-only, independent analytic oracle. No SDK import or native execution.
// Baseline: B02 actual PASS run 49097720793; issue #1 comment 7654947682.
// No tolerance changes. This validates reports, not the authenticity of native observations.
const roles = ["A", "B", "C"];
const orders = ["AB", "BA"];
const runtimes = ["node", "chromium"];
const fixture = Object.freeze({radius:0.5,gravity:Object.freeze([0,0,0]),linearDamping:0,angularDamping:0,allowSleeping:false,dtNumerator:1,dtDenominator:60,collisionSteps:1,ticksPerPhase:60,positionTolerance:0.0001,velocityTolerance:0.00001});
const phases = [
  ["initial", {A:[0,1],B:[10,-1]}, {A:0,B:0,C:0}],
  ["firstStepped", {A:[1,1],B:[10,-1]}, {A:60,B:0,C:0}],
  ["firstDisposed", {B:[10,-1]}, {A:0,B:0,C:0}],
  ["survivorStepped", {B:[9,-1]}, {A:0,B:60,C:0}],
  ["thirdCreated", {B:[9,-1],C:[20,0]}, {A:0,B:0,C:0}],
  ["thirdStepped", {B:[9,-1],C:[20,0]}, {A:0,B:0,C:60}],
  ["thirdDisposed", {B:[9,-1]}, {A:0,B:0,C:0}],
  ["allDisposed", {}, {A:0,B:0,C:0}],
];
const unchanged = [[0,1,"B"],[1,2,"B"],[3,4,"B"],[4,5,"B"],[5,6,"B"],[4,5,"C"]];
function exactKeys(v,keys){
  return v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
}
function vec(v){return Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);}
function eventsFor(order){
  return [order[0]+":create",order[1]+":create","A:step:60","A:remove","A:destroy-body","A:destroy-world","B:step:60","C:create","C:step:60","C:remove","C:destroy-body","C:destroy-world","B:remove","B:destroy-body","B:destroy-world"];
}
const boundaries=[2,3,6,7,8,9,12,15];
// Each observation has its own phase-local step count and prefix length, not only a final total.
function validateWorldReport(report){
  const errors=[];
  if(!exactKeys(report,["runtime","order","repetition","identities","events","phases","outstandingOwned","faulted"]))return ["report-shape"];
  const {runtime,order,repetition,identities,events}=report;
  if(!runtimes.includes(runtime))errors.push("runtime");
  if(!orders.includes(order))errors.push("order");
  if(!Number.isInteger(repetition)||repetition<0||repetition>2)errors.push("repetition");
  if(!exactKeys(identities,roles)||!roles.every(r=>typeof identities[r]==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(identities[r]))||new Set(roles.map(r=>identities[r])).size!==3)errors.push("identity-report");
  if(!orders.includes(order)||!Array.isArray(events)||JSON.stringify(events)!==JSON.stringify(eventsFor(order)))errors.push("event-sequence");
  if(report.outstandingOwned!==0)errors.push("owned-remaining");
  if(report.faulted!==false)errors.push("faulted");
  if(!Array.isArray(report.phases)||report.phases.length!==phases.length)return [...errors,"phase-count"];
  const observations=[];
  for(let i=0;i<phases.length;i++){
    const [name,expected,steps]=phases[i],actual=report.phases[i];
    if(!exactKeys(actual,["phase","worlds","steps","eventCount"])){errors.push("phase-shape:"+i);observations.push(null);continue;}
    if(actual.phase!==name)errors.push("phase-order:"+i);
    if(actual.eventCount!==boundaries[i])errors.push("event-boundary:"+name);
    if(!exactKeys(actual.steps,roles)||!roles.every(r=>actual.steps[r]===steps[r]))errors.push("phase-steps:"+name);
    const worlds=actual.worlds;observations.push(worlds);
    if(!exactKeys(worlds,Object.keys(expected))){errors.push("world-set:"+name);continue;}
    for(const [role,[x,v]] of Object.entries(expected)){
      const sample=worlds[role],label=name+":"+role;
      if(!exactKeys(sample,["position","velocity","bodyCount","active","identity"])||!vec(sample.position)||!vec(sample.velocity)){errors.push("sample-shape:"+label);continue;}
      if(sample.identity!==identities?.[role])errors.push("identity-binding:"+label);
      if(sample.bodyCount!==1||sample.active!==true)errors.push("body-state:"+label);
      if(Math.hypot(sample.position[0]-x,sample.position[1],sample.position[2])>fixture.positionTolerance)errors.push("position:"+label);
      if(Math.hypot(sample.velocity[0]-v,sample.velocity[1],sample.velocity[2])>fixture.velocityTolerance)errors.push("velocity:"+label);
    }
  }
  for(const [a,b,r] of unchanged){
    const l=observations[a]?.[r],q=observations[b]?.[r];
    if(!l||!q||!["position","velocity"].every(k=>vec(l[k])&&vec(q[k])&&l[k].every((v,i)=>Object.is(v,q[k][i]))))errors.push("unchanged:"+a+":"+b+":"+r);
  }
  return errors;
}
// All 12 sequences required; duplicates do not replace missing repetitions.
function validateCampaign(reports){
  if(!Array.isArray(reports)||reports.length!==12)return ["campaign-count"];
  const errors=[],seen=new Set();
  for(let i=0;i<reports.length;i++){
    const r=reports[i],e=validateWorldReport(r);
    errors.push(...e.map(x=>"report-"+i+":"+x));
    const key=[r?.runtime,r?.order,r?.repetition].join("/");
    if(seen.has(key))errors.push("duplicate:"+key);
    seen.add(key);
  }
  for(const runtime of runtimes)for(const order of orders)for(let rep=0;rep<3;rep++){
    const key=[runtime,order,rep].join("/");
    if(!seen.has(key))errors.push("missing:"+key);
  }
  return errors;
}
// Pure synthetic inputs: no SDK import. Never use as physical evidence.
function syntheticReport(runtime="node",order="AB",repetition=0){
  const identities={A:"module-A",B:"module-B",C:"module-C"};
  return {runtime,order,repetition,identities,events:eventsFor(order),phases:phases.map(([phase,expected,steps],i)=>({phase,steps:{...steps},eventCount:boundaries[i],worlds:Object.fromEntries(Object.entries(expected).map(([role,[x,v]])=>[role,{position:[x,0,0],velocity:[v,0,0],bodyCount:1,active:true,identity:identities[role]}]))})),outstandingOwned:0,faulted:false};
}
function syntheticControls(){
  const cases=[
    ["positive",()=>{},null],
    ["reverse order",r=>{r.order="BA";r.events=eventsFor("BA");},null],
    ["wrong order",r=>{r.order="BA";},"event-sequence"],
    ["wrong phase",r=>{r.phases[1].phase="initial";},"phase-order:1"],
    ["step drift",r=>{r.phases[1].steps.A=59;},"phase-steps:firstStepped"],
    ["untouched stepped",r=>{r.phases[1].steps.B=1;},"phase-steps:firstStepped"],
    ["early event",r=>{r.phases[1].eventCount=6;},"event-boundary:firstStepped"],
    ["missing remove",r=>{r.events.splice(3,1);},"event-sequence"],
    ["wrong destroy order",r=>{[r.events[3],r.events[4]]=[r.events[4],r.events[3]];},"event-sequence"],
    ["position",r=>{r.phases[1].worlds.A.position[0]+=0.001;},"position:firstStepped:A"],
    ["velocity",r=>{r.phases[1].worlds.A.velocity[0]+=0.001;},"velocity:firstStepped:A"],
    ["transverse drift",r=>{r.phases[1].worlds.A.position[1]=0.001;},"position:firstStepped:A"],
    ["nonfinite",r=>{r.phases[1].worlds.A.position[0]=NaN;},"sample-shape:firstStepped:A"],
    ["unstepped tiny drift",r=>{r.phases[1].worlds.B.position[0]+=1e-8;},"unchanged:0:1:B"],
    ["stationary C drift",r=>{r.phases[5].worlds.C.velocity[0]=1e-8;},"unchanged:4:5:C"],
    ["disposed still present",r=>{r.phases[2].worlds.A=r.phases[1].worlds.A;},"world-set:firstDisposed"],
    ["duplicate identity",r=>{r.identities.C=r.identities.A;},"identity-report"],
    ["wrong sample identity",r=>{r.phases[1].worlds.A.identity="module-B";},"identity-binding:firstStepped:A"],
    ["wrong count",r=>{r.phases[0].worlds.A.bodyCount=2;},"body-state:initial:A"],
    ["sleeping",r=>{r.phases[0].worlds.A.active=false;},"body-state:initial:A"],
    ["ownership leak",r=>{r.outstandingOwned=1;},"owned-remaining"],
    ["faulted",r=>{r.faulted=true;},"faulted"],
    ["wrong runtime",r=>{r.runtime="other";},"runtime"],
    ["wrong repetition",r=>{r.repetition=3;},"repetition"],
    ["unexpected sample key",r=>{r.phases[0].worlds.A.extra=true;},"sample-shape:initial:A"],
    ["empty-name key in disposed world set",r=>{r.phases[7].worlds[""]=0;},"world-set:allDisposed"],
    ["missing phase",r=>{r.phases.pop();},"phase-count"]
  ];
  const out=cases.map(([name,mutate,expected])=>{const r=syntheticReport();mutate(r);const errors=validateWorldReport(r);return {name,pass:expected===null?errors.length===0:errors.includes(expected),errors};});
  const all=runtimes.flatMap(runtime=>orders.flatMap(order=>[0,1,2].map(rep=>syntheticReport(runtime,order,rep))));
  for(const [name,reports,expected] of [["full campaign",all,null],["missing sequence",all.slice(1),"campaign-count"],["duplicate sequence",[all[1],...all.slice(1)],"duplicate:node/AB/1"]]){
    const errors=validateCampaign(reports);out.push({name,pass:expected===null?errors.length===0:errors.includes(expected),errors});
  }
  return out;
}
export {fixture,validateWorldReport,validateCampaign,syntheticControls};
