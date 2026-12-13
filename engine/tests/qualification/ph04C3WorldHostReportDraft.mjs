// Host-side independent report oracle. No SDK import, execution, or IO.
// The launcher must acquire observation from trusted root/host, never from candidate JSON.
// Persist the exact raw bytes and their SHA256 separately before calling this checker.
// JSON numbers cannot preserve signed-zero identity; the guest oracle also checks Object.is.
// Acceptance here is scoped to reported observations, not proof against in-realm tampering.
const runtimeVersions=Object.freeze({node:"v24.23.0",chromium:"159.0.8154.6"});
const worldRelease=["destroy:world","retire:pairFilter","retire:broadInterface","retire:broadFilter"];
const rollback=Object.freeze({
  initialize:[],pairFilter:[],layer:["destroy:pairFilter"],
  broadInterface:["destroy:layer","destroy:pairFilter"],
  broadFilter:["destroy:broadInterface","destroy:pairFilter"],
  worldSettings:["destroy:broadFilter","destroy:broadInterface","destroy:pairFilter"],
  world:["destroy:worldSettings","destroy:broadFilter","destroy:broadInterface","destroy:pairFilter"],
  system:worldRelease,bodyInterface:worldRelease,gravity:worldRelease,shape:worldRelease,
  position:["release:shape",...worldRelease],
  rotation:["destroy:position","release:shape",...worldRelease],
  bodySettings:["destroy:rotation","destroy:position","release:shape",...worldRelease],
  body:["destroy:bodySettings",...worldRelease],
  addBody:["destroy:body",...worldRelease],
  velocity:["remove:body","destroy:body",...worldRelease],
  ready:["remove:body","destroy:body",...worldRelease]
});
const exact=(v,k)=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(key=>Object.hasOwn(v,key));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const ident=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const vector=x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite);
function requests(){
  return Object.keys(runtimeVersions).flatMap(runtime=>[
    ...["AB","BA"].flatMap(order=>[0,1,2].map(repetition=>({gate:"C01",runtime,order,repetition}))),
    ...Object.keys(rollback).map(stage=>({gate:"C02",runtime,case:"prefix",stage})),
    {gate:"C02",runtime,case:"survivor",stage:"velocity"}
  ]);
}
function requestKey(q){
  if(!q||!Object.hasOwn(runtimeVersions,q.runtime))return null;
  if(q.gate==="C01"&&exact(q,["gate","runtime","order","repetition"])&&["AB","BA"].includes(q.order)&&int(q.repetition,0,2))return [q.gate,q.runtime,q.order,q.repetition].join("/");
  if(q.gate==="C02"&&exact(q,["gate","runtime","case","stage"])&&Object.hasOwn(rollback,q.stage)&&(q.case==="prefix"||q.case==="survivor"&&q.stage==="velocity"))return [q.gate,q.runtime,q.case,q.stage].join("/");
  return null;
}
function observationOK(o,q){
  return exact(o,["runtime","version","elapsedMs","vmExit","workerExit","remainingTasks","afterCleanup","oomKills","peakBytes","timedOut","boundaryVerified","cleanupVerified","reportCount"])&&
    o.runtime===q.runtime&&o.version===runtimeVersions[q.runtime]&&int(o.elapsedMs,1,120000)&&o.vmExit===0&&o.workerExit===0&&o.remainingTasks===0&&o.afterCleanup===0&&o.oomKills===0&&int(o.peakBytes,1,536870912)&&o.timedOut===false&&o.boundaryVerified===true&&o.cleanupVerified===true&&o.reportCount===1;
}
function sampleOK(s,x,v,id){
  return exact(s,["position","velocity","bodyCount","active","identity"])&&vector(s.position)&&vector(s.velocity)&&
    Math.hypot(s.position[0]-x,s.position[1],s.position[2])<=0.0001&&Math.hypot(s.velocity[0]-v,s.velocity[1],s.velocity[2])<=0.00001&&
    s.bodyCount===1&&s.active===true&&s.identity===id;
}
function c01(r,q){
  if(!exact(r,["runtime","order","repetition","identities","events","phases","outstandingOwned","faulted"])||r.runtime!==q.runtime||r.order!==q.order||r.repetition!==q.repetition||r.outstandingOwned!==0||r.faulted!==false)return false;
  const ids=r.identities;
  if(!exact(ids,["A","B","C"])||!Object.values(ids).every(ident)||new Set(Object.values(ids)).size!==3)return false;
  const destroy=w=>[w+":remove",w+":destroy-body",w+":destroy-world"];
  const expectedEvents=[q.order[0]+":create",q.order[1]+":create","A:step:60",...destroy("A"),"B:step:60","C:create","C:step:60",...destroy("C"),...destroy("B")];
  if(!same(r.events,expectedEvents))return false;
  const table=[
    ["initial",2,0,0,0,{A:[0,1],B:[10,-1]}],
    ["firstStepped",3,60,0,0,{A:[1,1],B:[10,-1]}],
    ["firstDisposed",6,0,0,0,{B:[10,-1]}],
    ["survivorStepped",7,0,60,0,{B:[9,-1]}],
    ["thirdCreated",8,0,0,0,{B:[9,-1],C:[20,0]}],
    ["thirdStepped",9,0,0,60,{B:[9,-1],C:[20,0]}],
    ["thirdDisposed",12,0,0,0,{B:[9,-1]}],
    ["allDisposed",15,0,0,0,{}]
  ];
  if(!Array.isArray(r.phases)||r.phases.length!==table.length)return false;
  for(let i=0;i<table.length;i++){
    const [name,n,a,b,c,worlds]=table[i],p=r.phases[i];
    if(!exact(p,["phase","eventCount","steps","worlds"])||p.phase!==name||p.eventCount!==n||!exact(p.steps,["A","B","C"])||p.steps.A!==a||p.steps.B!==b||p.steps.C!==c||!exact(p.worlds,Object.keys(worlds)))return false;
    for(const [w,[x,v]] of Object.entries(worlds))if(!sampleOK(p.worlds[w],x,v,ids[w]))return false;
  }
  for(const [l,h,w] of [[0,1,"B"],[1,2,"B"],[3,4,"B"],[4,5,"B"],[5,6,"B"],[4,5,"C"]])
    for(const k of ["position","velocity"])if(!same(r.phases[l].worlds[w][k],r.phases[h].worlds[w][k]))return false;
  return true;
}
function summaryOK(s,ids,events,remaining){
  return exact(s,["identities","events","outstandingOwned","faulted"])&&same(s.identities,ids)&&same(s.events,events)&&s.outstandingOwned===remaining&&s.faulted===false;
}
function c02(r,q){
  if(!exact(r,["runtime","case","stage","role","trace","remaining","afterAbort","final","survivor"])||r.runtime!==q.runtime||r.case!==q.case||r.stage!==q.stage||r.remaining!==0||!same(r.trace,rollback[q.stage]))return false;
  if(q.case==="prefix")return r.role==="A"&&r.survivor===null&&summaryOK(r.afterAbort,{},[],0)&&summaryOK(r.final,{},[],0);
  if(r.role!=="B"||!exact(r.survivor,["before","after","stepped"]))return false;
  const {before,after,stepped}=r.survivor,id=before?.identity;
  if(!ident(id)||!sampleOK(before,0,1,id)||!sampleOK(after,0,1,id)||!sampleOK(stepped,1,1,id)||!same(before.position,after.position)||!same(before.velocity,after.velocity))return false;
  return summaryOK(r.afterAbort,{A:id},["A:create"],5)&&summaryOK(r.final,{A:id},["A:create","A:step:60","A:remove","A:destroy-body","A:destroy-world"],0);
}
function inspectCase(request,observation,raw){
  const key=requestKey(request);
  if(!key)return {status:"FAIL",reason:"request"};
  if(!observationOK(observation,request))return {status:"FAIL",reason:"host-observation"};
  // Only compact printable ASCII JSON from one bounded pipe frame, no duplicate keys,
  // alternative encodings, control characters or trailing data.
  if(typeof raw!=="string"||raw.length<2||raw.length>16384||!/^[ -~]+$/.test(raw))return {status:"FAIL",reason:"framing"};
  let value;
  try{value=JSON.parse(raw);if(JSON.stringify(value)!==raw)return {status:"FAIL",reason:"canonical"};}catch{return {status:"FAIL",reason:"json"};}
  if(!exact(value,["gate","report"])||value.gate!==request.gate)return {status:"FAIL",reason:"envelope"};
  if(!(request.gate==="C01"?c01(value.report,request):c02(value.report,request)))return {status:"FAIL",reason:"case-oracle"};
  return {status:"PASS",key};
}
function inspectCampaign(records){
  if(!Array.isArray(records)||records.length!==50)return ["campaign-count"];
  const seen=new Set(),errors=[];
  for(const row of records){
    if(!exact(row,["request","observation","raw"])){errors.push("record-shape");continue;}
    const r=inspectCase(row.request,row.observation,row.raw),key=requestKey(row.request);
    if(r.status!=="PASS")errors.push((key??"invalid")+":"+r.reason);
    if(seen.has(key))errors.push("duplicate:"+key);
    seen.add(key);
  }
  for(const q of requests())if(!seen.has(requestKey(q)))errors.push("missing:"+requestKey(q));
  return errors;
}
export {requests,requestKey,inspectCase,inspectCampaign};
