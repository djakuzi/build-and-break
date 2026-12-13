// Review-only C01 executor. No Jolt import, top-level native work or CI registration.
// Source: JoltPhysics.js 4a180925b90660a19b75ae576bd8abca6673bf71
// JoltJS.h (world ownership), JoltJS.idl (bindings), Examples/proper_cleanup.html.
// Call only in an explicitly admitted disposable worker. Any ambiguous native failure
// poisons the entire sequence: terminate the worker, never guess which pointer to free.
import {fixture,validateWorldReport} from "./ph04C3WorldLifecycleOracle.mjs";

const inputs=Object.freeze({A:[0,1],B:[10,-1],C:[20,0]});
const roles=["A","B","C"];
const filters=["pairFilter","broadInterface","broadFilter"];
const ownData=(object,key)=>Object.getOwnPropertyDescriptor(object,key)?.value;
class SequenceFault extends Error{
  constructor(stage){super("C01 worker disposal required: "+stage);this.name="SequenceFault";this.stage=stage;}
}
// C02: deterministic injection BEFORE a known acquisition/transfer, never inside SDK code.
const abortStages=Object.freeze(["initialize","pairFilter","layer","broadInterface","broadFilter","worldSettings","world","system","bodyInterface","gravity","shape","position","rotation","bodySettings","body","addBody","velocity","ready"]);
class ControlledAbort extends Error{
  constructor(role,stage){super("controlled abort before "+role+":"+stage);this.name="ControlledAbort";this.role=role;this.stage=stage;this.cleanup=null;}
}
function createSequence(initializer,failBefore=null){
  if(typeof initializer!=="function")throw TypeError("initializer");
  if(failBefore!==null&&(!failBefore||typeof failBefore!=="object"||Object.keys(failBefore).sort().join(",")!=="role,stage"||!roles.includes(failBefore.role)||!abortStages.includes(failBefore.stage)))throw TypeError("failure checkpoint");
  const injection=failBefore===null?null:Object.freeze({role:failBefore.role,stage:failBefore.stage});
  function checkpoint(w,stage){if(injection?.role===w.role&&injection.stage===stage)throw new ControlledAbort(w.role,stage);}
  const worlds=new Map(),history=[],used=new Set();
  const moduleObjects=new WeakSet(),heapViews=new WeakSet(),heapBuffers=new WeakSet();
  const events=[],steps={A:0,B:0,C:0};
  const identities={};
  let faulted=false,busy=false;
  function fault(stage){faulted=true;throw new SequenceFault(stage);}
  function guard(){if(faulted)throw new SequenceFault("already-faulted");if(busy)throw Error("sequence busy");}
  function native(stage,fn){
    if(faulted)throw new SequenceFault("already-faulted");
    try{return fn();}catch{fault(stage);}
  }
  function pointer(w,x,stage){
    const p=native(stage,()=>w.module.getPointer(x));
    if(!x||!Number.isInteger(p)||p===0)fault(stage+":null");
    return x;
  }
  function record(w,name,value,state="OWNED"){
    if(w.ledger.has(name))fault("duplicate-resource:"+name);
    w.ledger.set(name,{value,state});return value;
  }
  function acquire(w,name,fn,state="OWNED"){
    checkpoint(w,name);
    const value=pointer(w,native("acquire:"+name,fn),"pointer:"+name);
    return record(w,name,value,state);
  }
  function release(w,name,fn){
    const r=w.ledger.get(name);
    if(r?.state!=="OWNED")fault("release-state:"+name);
    native("release:"+name,()=>fn(r.value));
    r.state="RELEASED";r.value=null;
  }
  function destroy(w,name){release(w,name,x=>w.module.destroy(x));}
  function borrow(w,name,fn){return acquire(w,name,fn,"BORROWED");}
  function retire(w,name,state){
    const r=w.ledger.get(name);
    if(r?.state!==state)fault("retire-state:"+name);
    r.value=null;r.state="RELEASED";
  }
  // AddBody/RemoveBody return void and may be no-ops. Observe actual membership
  // while BodyID is still live. Any mismatch is a worker-disposal fault.
  function requireAdded(w,expected,stage){
    const value=native(stage,()=>w.interface.IsAdded(w.body.GetID()));
    if(value!==expected)fault(stage+":membership");
  }
  // Only for a locally injected pre-call abort. Native exceptions bypass this path.
  function rollbackPrefix(w){
    const trace=[];
    const state=name=>w.ledger.get(name)?.state;
    const free=name=>{if(state(name)==="OWNED"){destroy(w,name);trace.push("destroy:"+name);}};
    if(state("body")==="OWNED"){
      requireAdded(w,w.bodyAdded,"rollback:before-remove");
      if(w.bodyAdded){
        native("rollback:remove-body",()=>w.interface.RemoveBody(w.body.GetID()));
        requireAdded(w,false,"rollback:after-remove");
        w.bodyAdded=false;trace.push("remove:body");
      }
      native("rollback:destroy-body",()=>w.interface.DestroyBody(w.body.GetID()));
      retire(w,"body","OWNED");w.body=null;trace.push("destroy:body");
    }
    for(const name of ["velocity","bodySettings","rotation","position"])free(name);
    if(state("shape")==="OWNED"){release(w,"shape",x=>x.Release());trace.push("release:shape");}
    if(state("shape")==="PENDING_REF")fault("rollback:unknown-shape-ref");
    for(const name of ["gravity","worldSettings","layer"])free(name);
    if(state("world")==="OWNED"){
      if(w.system&&native("rollback:empty-world",()=>w.system.GetNumBodies())!==0)fault("rollback:nonempty-world");
      for(const name of ["bodyInterface","system"])if(state(name)==="BORROWED")retire(w,name,"BORROWED");
      w.system=null;w.interface=null;
      free("world");w.world=null;
      for(const name of filters){retire(w,name,"TRANSFERRED");trace.push("retire:"+name);}
    }else{
      // Until successful world construction the filters remain separately owned.
      for(const name of ["broadFilter","broadInterface","pairFilter"])free(name);
    }
    const remaining=[...w.ledger.values()].filter(r=>r.state!=="RELEASED").length;
    if(remaining!==0)fault("rollback:remaining-obligations");
    w.state="DISPOSED";w.module=null;w.view=null;w.buffer=null;
    return Object.freeze({trace:Object.freeze(trace),remaining});
  }
  function checkedHeap(w){
    const view=ownData(w.module,"HEAPU8");
    if(!(view instanceof Uint8Array)||!(view.buffer instanceof ArrayBuffer)||view.byteLength===0||view.byteOffset!==0||view.byteLength!==view.buffer.byteLength)fault("heap-shape");
    if(view!==w.view){
      if(heapViews.has(view))fault("heap-view-alias");
      heapViews.add(view);w.view=view;
    }
    if(view.buffer!==w.buffer){
      if(heapBuffers.has(view.buffer))fault("heap-buffer-alias");
      heapBuffers.add(view.buffer);w.buffer=view.buffer;
    }
  }
  function refreshHeaps(){for(const w of history)if(w.state!=="DISPOSED")checkedHeap(w);}
  function get(handle){
    guard();
    const w=worlds.get(handle);
    if(!w||w.state!=="LIVE")throw Error("foreign or stale world");
    return w;
  }
  async function create(role){
    guard();
    if(!roles.includes(role)||used.has(role))throw Error("invalid or reused role");
    busy=true;used.add(role);
    const handle=Object.freeze({});
    const w={role,handle,module:null,ledger:new Map(),state:"CREATING",view:null,buffer:null,bodyAdded:false};
    try{
      refreshHeaps();
      checkpoint(w,"initialize");
      let J;
      try{J=await initializer();}catch{fault("initialize:"+role);}
      if(!J||typeof J!=="object"||moduleObjects.has(J))fault("module-alias");
      moduleObjects.add(J);w.module=J;history.push(w);
      checkedHeap(w);
      const classes=["ObjectLayerPairFilterTable","BroadPhaseLayer","BroadPhaseLayerInterfaceTable","ObjectVsBroadPhaseLayerFilterTable","JoltSettings","JoltInterface","Vec3","RVec3","Quat","SphereShape","BodyCreationSettings"];
      for(const name of classes)if(typeof ownData(J,name)!=="function")fault("missing-class:"+name);
      for(const name of ["destroy","getPointer"])if(typeof ownData(J,name)!=="function")fault("missing-function:"+name);
      if(!Number.isSafeInteger(ownData(J,"EMotionType_Dynamic"))||!Number.isSafeInteger(ownData(J,"EActivation_Activate")))fault("missing-enum");
      const pair=acquire(w,"pairFilter",()=>new J.ObjectLayerPairFilterTable(1));
      native("enable-collision",()=>pair.EnableCollision(0,0));
      const layer=acquire(w,"layer",()=>new J.BroadPhaseLayer(0));
      const broad=acquire(w,"broadInterface",()=>new J.BroadPhaseLayerInterfaceTable(1,1));
      native("map-layer",()=>broad.MapObjectToBroadPhaseLayer(0,layer));
      destroy(w,"layer");
      const filter=acquire(w,"broadFilter",()=>new J.ObjectVsBroadPhaseLayerFilterTable(broad,1,pair,1));
      const settings=acquire(w,"worldSettings",()=>new J.JoltSettings());
      native("configure-world",()=>{
        settings.mMaxBodies=16;settings.mMaxBodyPairs=32;settings.mMaxContactConstraints=32;settings.mMaxWorkerThreads=0;
        settings.mObjectLayerPairFilter=pair;settings.mBroadPhaseLayerInterface=broad;settings.mObjectVsBroadPhaseLayerFilter=filter;
      });
      // Construction is the transfer boundary. Do not recover speculatively if it throws.
      w.world=acquire(w,"world",()=>new J.JoltInterface(settings));
      for(const name of filters){const r=w.ledger.get(name);r.state="TRANSFERRED";r.value=null;}
      destroy(w,"worldSettings");
      w.system=borrow(w,"system",()=>w.world.GetPhysicsSystem());
      w.interface=borrow(w,"bodyInterface",()=>w.system.GetBodyInterface());
      const gravity=acquire(w,"gravity",()=>new J.Vec3(...fixture.gravity));
      native("gravity",()=>w.system.SetGravity(gravity));destroy(w,"gravity");
      const shape=acquire(w,"shape",()=>new J.SphereShape(fixture.radius),"PENDING_REF");
      native("shape-addref",()=>shape.AddRef());w.ledger.get("shape").state="OWNED";
      const [x,v]=inputs[role];
      const position=acquire(w,"position",()=>new J.RVec3(x,0,0));
      const rotation=acquire(w,"rotation",()=>new J.Quat(0,0,0,1));
      const bodySettings=acquire(w,"bodySettings",()=>new J.BodyCreationSettings(shape,position,rotation,J.EMotionType_Dynamic,0));
      destroy(w,"position");destroy(w,"rotation");
      // BodyCreationSettings now owns its reference. Release only our AddRef.
      release(w,"shape",s=>s.Release());
      native("configure-body",()=>{
        bodySettings.mLinearDamping=fixture.linearDamping;bodySettings.mAngularDamping=fixture.angularDamping;
        bodySettings.mAllowSleeping=fixture.allowSleeping;
      });
      w.body=acquire(w,"body",()=>w.interface.CreateBody(bodySettings));
      destroy(w,"bodySettings");
      // BodyID is a borrowed member: request it immediately before each call.
      requireAdded(w,false,"before-add");
      checkpoint(w,"addBody");
      native("add-body",()=>w.interface.AddBody(w.body.GetID(),J.EActivation_Activate));
      requireAdded(w,true,"after-add");w.bodyAdded=true;
      const velocity=acquire(w,"velocity",()=>new J.Vec3(v,0,0));
      native("set-velocity",()=>w.interface.SetLinearVelocity(w.body.GetID(),velocity));destroy(w,"velocity");
      if(native("body-count",()=>w.system.GetNumBodies())!==1)fault("initial-body-count");
      refreshHeaps();
      checkpoint(w,"ready");
      w.identity="module-"+(history.length);
      identities[role]=w.identity;w.state="LIVE";worlds.set(handle,w);events.push(role+":create");
      return handle;
    }catch(e){
      if(e instanceof ControlledAbort&&!faulted){
        try{e.cleanup=rollbackPrefix(w);}catch(cleanupError){
          if(cleanupError instanceof SequenceFault)throw cleanupError;
          fault("rollback:"+role);
        }
        throw e;
      }
      if(e instanceof SequenceFault)throw e;
      fault("create:"+role);
    }
    finally{busy=false;}
  }
  function step(handle){
    const w=get(handle);
    requireAdded(w,true,"before-step");
    for(let i=0;i<fixture.ticksPerPhase;i++){
      native("step:"+w.role,()=>w.world.Step(fixture.dtNumerator/fixture.dtDenominator,fixture.collisionSteps));steps[w.role]++;
    }
    requireAdded(w,true,"after-step");
    refreshHeaps();events.push(w.role+":step:"+fixture.ticksPerPhase);
  }
  function sample(handle){
    const w=get(handle);
    requireAdded(w,true,"before-sample");
    // Copy primitive components immediately; never retain or destroy [Value] wrappers.
    function components(x){return [x.GetX(),x.GetY(),x.GetZ()];}
    const position=native("observe-position",()=>components(w.body.GetPosition()));
    const velocity=native("observe-velocity",()=>components(w.body.GetLinearVelocity()));
    const bodyCount=native("observe-count",()=>w.system.GetNumBodies());
    const active=native("observe-active",()=>w.body.IsActive());
    refreshHeaps();
    return {position,velocity,bodyCount,active,identity:w.identity};
  }
  function dispose(handle){
    const w=get(handle);
    if(!w.bodyAdded)fault("body-not-added");
    requireAdded(w,true,"before-remove");
    native("remove-body",()=>w.interface.RemoveBody(w.body.GetID()));
    requireAdded(w,false,"after-remove");w.bodyAdded=false;events.push(w.role+":remove");
    native("destroy-body",()=>w.interface.DestroyBody(w.body.GetID()));retire(w,"body","OWNED");w.body=null;events.push(w.role+":destroy-body");
    if(native("empty-world",()=>w.system.GetNumBodies())!==0)fault("nonempty-world");
    retire(w,"system","BORROWED");retire(w,"bodyInterface","BORROWED");w.system=null;w.interface=null;
    destroy(w,"world");w.world=null;
    for(const name of filters)retire(w,name,"TRANSFERRED");
    w.state="DISPOSED";worlds.delete(handle);events.push(w.role+":destroy-world");
    // No native calls after disposal. Retain JS identity objects until sequence ends.
  }
  function phase(name){
    guard();const samples={};
    for(const [handle,w] of worlds)samples[w.role]=sample(handle);
    const result={phase:name,worlds:samples,steps:{...steps},eventCount:events.length};
    for(const role of roles)steps[role]=0;
    return result;
  }
  function summary(){
    return {identities:{...identities},events:[...events],outstandingOwned:history.reduce((n,w)=>n+[...w.ledger.values()].filter(r=>r.state!=="RELEASED"&&r.state!=="BORROWED").length,0),faulted};
  }
  return Object.freeze({create,step,sample,dispose,phase,summary});
}
async function runWorldSequence(initializer,runtime,order,repetition){
  if(!["node","chromium"].includes(runtime)||!["AB","BA"].includes(order)||!Number.isInteger(repetition)||repetition<0||repetition>2)throw Error("sequence arguments");
  const q=createSequence(initializer),handles={},phases=[];
  for(const role of order)handles[role]=await q.create(role);
  phases.push(q.phase("initial"));
  q.step(handles.A);phases.push(q.phase("firstStepped"));
  q.dispose(handles.A);phases.push(q.phase("firstDisposed"));
  q.step(handles.B);phases.push(q.phase("survivorStepped"));
  handles.C=await q.create("C");phases.push(q.phase("thirdCreated"));
  q.step(handles.C);phases.push(q.phase("thirdStepped"));
  q.dispose(handles.C);phases.push(q.phase("thirdDisposed"));
  q.dispose(handles.B);phases.push(q.phase("allDisposed"));
  const report={runtime,order,repetition,...q.summary(),phases};
  const errors=validateWorldReport(report);
  if(errors.length)throw new SequenceFault("oracle:"+errors.join(","));
  return report;
}
export {createSequence,runWorldSequence,SequenceFault,ControlledAbort,abortStages};
