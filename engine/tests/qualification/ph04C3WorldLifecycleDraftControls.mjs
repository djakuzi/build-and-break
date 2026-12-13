// Synthetic SDK only. Models ownership transitions; not evidence of actual Jolt semantics.
import {createSequence,runWorldSequence,SequenceFault,ControlledAbort,abortStages} from "./ph04C3WorldLifecycleDraft.mjs";
import {validateCampaign} from "./ph04C3WorldLifecycleOracle.mjs";
function mockSdk(options={}){
  let next=1;
  const live=new Set(),calls=[];
  function check(x){if(!x||!live.has(x))throw Error("mock invalid object");}
  function note(s){calls.push(s);if(options.fail===s)throw Error("mock injected "+s);}
  function alloc(x,kind){note("new:"+kind);x.ptr=next++;x.kind=kind;live.add(x);return x;}
  function del(x){check(x);note("free:"+x.kind);live.delete(x);}
  function ref(s){check(s);s.refs++;}
  function unref(s){check(s);if(--s.refs<0)throw Error("negative refs");if(s.refs===0)del(s);}
  const val=(v)=>({GetX:()=>v[0],GetY:()=>v[1],GetZ:()=>v[2]});
  const J={
    HEAPU8:new Uint8Array(64),
    EMotionType_Dynamic:2,EActivation_Activate:1,
    getPointer(x){check(x);return x.ptr;},
    destroy(x){
      check(x);
      if(["Body","System","Interface","Sphere"].includes(x.kind))throw Error("incorrect direct destruction");
      if(x.kind==="World"){
        if(x.system.body)throw Error("live body");
        del(x.system.interface);del(x.system);
        for(const f of x.filters)del(f);
      }
      if(x.kind==="BodySettings")unref(x.shape);
      del(x);
    },
    ObjectLayerPairFilterTable:class {constructor(){alloc(this,"Pair");}EnableCollision(){check(this);}},
    BroadPhaseLayer:class {constructor(){alloc(this,"Layer");}},
    BroadPhaseLayerInterfaceTable:class {constructor(){alloc(this,"Broad");}MapObjectToBroadPhaseLayer(i,l){check(this);check(l);}},
    ObjectVsBroadPhaseLayerFilterTable:class {constructor(b,n,p){check(b);check(p);alloc(this,"Filter");}},
    JoltSettings:class {constructor(){alloc(this,"Settings");}},
    Vec3:class {constructor(...v){alloc(this,"Vec");this.v=v;}},
    RVec3:class {constructor(...v){alloc(this,"Pos");this.v=v;}},
    Quat:class {constructor(...v){alloc(this,"Quat");this.v=v;}},
    SphereShape:class {
      constructor(){alloc(this,"Sphere");this.refs=0;}
      AddRef(){note("addref");ref(this);}
      Release(){note("release-ref");unref(this);}
    },
    BodyCreationSettings:class {
      constructor(shape,p,q){check(shape);check(p);check(q);alloc(this,"BodySettings");this.shape=shape;ref(shape);this.pos=p.v.slice();}
    },
    JoltInterface:class {
      constructor(s){
        check(s);alloc(this,"World");
        if(s.mMaxBodies!==16||s.mMaxBodyPairs!==32||s.mMaxContactConstraints!==32||s.mMaxWorkerThreads!==0)throw Error("settings");
        this.filters=[s.mObjectLayerPairFilter,s.mBroadPhaseLayerInterface,s.mObjectVsBroadPhaseLayerFilter];
        this.filters.forEach(check);
        const sys=alloc({body:null},"System");
        sys.GetBodyInterface=()=>{check(sys);return sys.interface;};
        sys.SetGravity=g=>{check(g);if(g.v.some(n=>n!==0))throw Error("gravity");};
        sys.GetNumBodies=()=>{check(sys);return Number(sys.body!==null);};
        const bi=alloc({},"Interface");
        function body(id){check(bi);const b=sys.body;if(!b||id!==b.id)throw Error("foreign body ID");check(b);return b;}
        bi.CreateBody=s=>{
          check(s);if(sys.body)throw Error("duplicate body");
          if(s.mLinearDamping!==0||s.mAngularDamping!==0||s.mAllowSleeping!==false)throw Error("body settings");
          const b=alloc({id:{},pos:s.pos.slice(),vel:[0,0,0],active:false,added:false,shape:s.shape},"Body");
          ref(b.shape);
          b.GetID=()=>{check(b);return b.id;};
          b.GetPosition=()=>{check(b);return val(b.pos);};
          b.GetLinearVelocity=()=>{check(b);return val(b.vel);};
          b.IsActive=()=>{check(b);return b.active;};sys.body=b;return b;
        };
        bi.IsAdded=id=>options.nonBooleanMembership?1:body(id).added;
        bi.AddBody=id=>{note("add-body");const b=body(id);if(!options.noopAdd){b.added=true;b.active=true;}};
        bi.SetLinearVelocity=(id,v)=>{check(v);body(id).vel=v.v.slice();};
        bi.RemoveBody=id=>{note("remove-body");const b=body(id);if(!b.added)throw Error("not added");if(!options.noopRemove){b.added=false;b.active=false;}};
        bi.DestroyBody=id=>{note("destroy-body");const b=body(id);if(b.added)throw Error("not removed");unref(b.shape);del(b);sys.body=null;};
        sys.interface=bi;this.system=sys;
      }
      GetPhysicsSystem(){check(this);return this.system;}
      Step(dt,n){
        check(this);note("step");const b=this.system.body;if(!b?.active||dt!==1/60||n!==1)throw Error("step");
        b.pos=b.pos.map((v,i)=>v+b.vel[i]*dt);
        if(options.grow){J.HEAPU8=new Uint8Array(128);options.grow=false;}
        if(options.dropMembership)b.added=false;
      }
    }
  };
  return {J,live,calls};
}
async function syntheticAdapterControls(){
  const results=[];
  async function run(name,fn){try{await fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:String(e)});}}
  function assert(v){if(!v)throw Error("assertion");}
  async function rejects(fn,test){let error;try{await fn();}catch(e){error=e;}assert(error&&test(error));}
  function factory(list,opts={}){return async()=>{const x=mockSdk({...opts});list.push(x);return x.J;};}
  function fault(stage){return e=>e instanceof SequenceFault&&e.stage===stage;}
  await run("12 complete sequences and independent oracle",async()=>{
    const reports=[],mocks=[];
    for(const rt of ["node","chromium"])for(const order of ["AB","BA"])for(let i=0;i<3;i++)reports.push(await runWorldSequence(factory(mocks),rt,order,i));
    assert(validateCampaign(reports).length===0&&mocks.length===36&&mocks.every(m=>m.live.size===0&&m.calls.filter(x=>x==="step").length===60));
  });
  await run("foreign, stale and duplicate role rejected without native calls",async()=>{
    const mocks=[],a=createSequence(factory(mocks)),b=createSequence(factory(mocks)),h=await a.create("A");
    let n=mocks[0].calls.length;
    await rejects(()=>b.step(h),e=>/foreign or stale/.test(e.message));
    await rejects(()=>a.create("A"),e=>/role/.test(e.message));assert(mocks[0].calls.length===n);
    a.dispose(h);n=mocks[0].calls.length;
    await rejects(()=>a.sample(h),e=>/foreign or stale/.test(e.message));
    await rejects(()=>a.dispose(h),e=>/foreign or stale/.test(e.message));assert(mocks[0].calls.length===n&&mocks[0].live.size===0);
  });
  await run("same module rejects before second native constructor",async()=>{
    const m=mockSdk(),q=createSequence(async()=>m.J);await q.create("A");const n=m.calls.length;
    await rejects(()=>q.create("B"),fault("module-alias"));assert(m.calls.length===n&&q.summary().faulted);
  });
  await run("aliased backing buffer rejects",async()=>{
    const a=mockSdk(),b=mockSdk();b.J.HEAPU8=new Uint8Array(a.J.HEAPU8.buffer);let i=0;
    const q=createSequence(async()=>[a.J,b.J][i++]);await q.create("A");
    await rejects(()=>q.create("B"),fault("heap-buffer-alias"));assert(b.calls.length===0);
  });
  await run("heap growth allowed for independent replacement",async()=>{
    const mocks=[];await runWorldSequence(factory(mocks,{grow:true}),"node","AB",0);assert(mocks.every(m=>m.J.HEAPU8.length===128&&m.live.size===0));
  });
  await run("initializer rejection is faulted",async()=>{
    const q=createSequence(async()=>{throw Error("init");});await rejects(()=>q.create("A"),fault("initialize:A"));assert(q.summary().faulted);
  });
  for(const [injection,stage,operation] of [
    ["new:World","acquire:world","create"],["new:BodySettings","acquire:bodySettings","create"],
    ["addref","shape-addref","create"],["release-ref","release:shape","create"],
    ["add-body","add-body","create"],["step","step:A","step"],
    ["remove-body","remove-body","dispose"],["destroy-body","destroy-body","dispose"],
    ["free:World","release:world","dispose"]
  ])await run("ambiguous "+injection+" -> no speculative cleanup",async()=>{
    const m=mockSdk({fail:injection}),q=createSequence(async()=>m.J);let h;
    if(operation==="create")await rejects(()=>q.create("A"),fault(stage));
    else{h=await q.create("A");await rejects(()=>q[operation](h),fault(stage));}
    const n=m.calls.length;assert(q.summary().faulted&&q.summary().outstandingOwned>0);
    await rejects(()=>q.create("B"),fault("already-faulted"));if(h)await rejects(()=>q.dispose(h),fault("already-faulted"));
    assert(m.calls.length===n);
  });
  // C02 independent expected constructor prefixes and release suffixes.
  // Never derive expected cleanup from the adapter ledger.
  const worldFree=["free:Interface","free:System","free:Pair","free:Broad","free:Filter","free:World"];
  const worldTrace=["destroy:world","retire:pairFilter","retire:broadInterface","retire:broadFilter"];
  const base=["Pair","Layer","Broad","Filter","Settings","World","System","Interface"];
  const post=[...base,"Vec","Sphere","Pos","Quat","BodySettings","Body"];
  const matrix=[
    ["initialize",[],[],[]],
    ["pairFilter",[],[],[]],
    ["layer",["Pair"],["free:Pair"],["destroy:pairFilter"]],
    ["broadInterface",["Pair","Layer"],["free:Layer","free:Pair"],["destroy:layer","destroy:pairFilter"]],
    ["broadFilter",["Pair","Layer","Broad"],["free:Broad","free:Pair"],["destroy:broadInterface","destroy:pairFilter"]],
    ["worldSettings",["Pair","Layer","Broad","Filter"],["free:Filter","free:Broad","free:Pair"],["destroy:broadFilter","destroy:broadInterface","destroy:pairFilter"]],
    ["world",["Pair","Layer","Broad","Filter","Settings"],["free:Settings","free:Filter","free:Broad","free:Pair"],["destroy:worldSettings","destroy:broadFilter","destroy:broadInterface","destroy:pairFilter"]],
    ["system",base,worldFree,worldTrace],
    ["bodyInterface",base,worldFree,worldTrace],
    ["gravity",base,worldFree,worldTrace],
    ["shape",[...base,"Vec"],worldFree,worldTrace],
    ["position",[...base,"Vec","Sphere"],["release-ref","free:Sphere",...worldFree],["release:shape",...worldTrace]],
    ["rotation",[...base,"Vec","Sphere","Pos"],["free:Pos","release-ref","free:Sphere",...worldFree],["destroy:position","release:shape",...worldTrace]],
    ["bodySettings",[...base,"Vec","Sphere","Pos","Quat"],["free:Quat","free:Pos","release-ref","free:Sphere",...worldFree],["destroy:rotation","destroy:position","release:shape",...worldTrace]],
    ["body",post.slice(0,-1),["free:Sphere","free:BodySettings",...worldFree],["destroy:bodySettings",...worldTrace]],
    ["addBody",post,["destroy-body","free:Sphere","free:Body",...worldFree],["destroy:body",...worldTrace]],
    ["velocity",post,["remove-body","destroy-body","free:Sphere","free:Body",...worldFree],["remove:body","destroy:body",...worldTrace]],
    ["ready",[...post,"Vec"],["remove-body","destroy-body","free:Sphere","free:Body",...worldFree],["remove:body","destroy:body",...worldTrace]]
  ];
  function eq(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error("expected "+JSON.stringify(b)+" got "+JSON.stringify(a));}
  await run("C02 complete checkpoint matrix",async()=>eq(matrix.map(x=>x[0]),abortStages));
  for(const [stage,prefix,suffix,trace] of matrix)await run("C02 abort before "+stage,async()=>{
    const mocks=[],q=createSequence(factory(mocks),{role:"A",stage});
    await rejects(()=>q.create("A"),e=>{
      if(!(e instanceof ControlledAbort)||e.role!=="A"||e.stage!==stage||e.cleanup?.remaining!==0)return false;
      eq(e.cleanup.trace,trace);return true;
    });
    eq(mocks.length,stage==="initialize"?0:1);
    const calls=mocks[0]?.calls??[];
    eq(calls.filter(x=>x.startsWith("new:")).map(x=>x.slice(4)),prefix);
    if(suffix.length)eq(calls.slice(-suffix.length),suffix);
    assert(mocks.every(m=>m.live.size===0)&&q.summary().outstandingOwned===0&&q.summary().faulted===false);
    eq(q.summary().events,[]);eq(q.summary().identities,{});
    const n=calls.length;await rejects(()=>q.create("A"),e=>/role/.test(e.message));assert(calls.length===n);
  });
  await run("C02 aborted second world preserves first world",async()=>{
    const mocks=[],q=createSequence(factory(mocks),{role:"B",stage:"velocity"});
    const a=await q.create("A"),before=q.sample(a),calls=mocks[0].calls.length;
    await rejects(()=>q.create("B"),e=>e instanceof ControlledAbort&&e.cleanup.remaining===0);
    eq(q.sample(a),before);assert(mocks[0].calls.length===calls&&mocks[1].live.size===0);
    q.step(a);assert(Math.abs(q.sample(a).position[0]-1)<1e-12);q.dispose(a);
    assert(mocks.every(m=>m.live.size===0)&&q.summary().outstandingOwned===0&&!q.summary().faulted);
  });
  await run("C02 ambiguous rollback failure stops every further native call",async()=>{
    const m=mockSdk({fail:"remove-body"}),q=createSequence(async()=>m.J,{role:"A",stage:"velocity"});
    await rejects(()=>q.create("A"),fault("rollback:remove-body"));
    assert(q.summary().faulted&&q.summary().outstandingOwned>0);
    const n=m.calls.length;await rejects(()=>q.create("B"),fault("already-faulted"));assert(m.calls.length===n);
  });
  await run("C02 ambiguous world destruction during rollback stops before any duplicate release",async()=>{
    const m=mockSdk({fail:"free:World"}),q=createSequence(async()=>m.J,{role:"A",stage:"gravity"});
    await rejects(()=>q.create("A"),fault("release:world"));
    assert(q.summary().faulted);const n=m.calls.length;
    await rejects(()=>q.create("B"),fault("already-faulted"));assert(m.calls.length===n);
  });
  await run("C02 unsupported checkpoint rejected before SDK call",async()=>{
    let n=0;await rejects(()=>createSequence(async()=>{n++;},{role:"A",stage:"inside-native"}),e=>e instanceof TypeError);assert(n===0);
  });
  // Membership query is independent from local ownership flag and active state.
  for(const [name,opts,inject,operation,stage] of [
    ["silent AddBody no-op",{noopAdd:true},null,"create","after-add:membership"],
    ["silent RemoveBody no-op",{noopRemove:true},null,"dispose","after-remove:membership"],
    ["silent rollback RemoveBody no-op",{noopRemove:true},{role:"A",stage:"velocity"},"create","rollback:after-remove:membership"],
    ["nonboolean membership",{nonBooleanMembership:true},null,"create","before-add:membership"],
    ["membership lost during Step",{dropMembership:true},null,"step","after-step:membership"]
  ])await run(name,async()=>{
    const m=mockSdk(opts),q=createSequence(async()=>m.J,inject);
    if(operation==="create")await rejects(()=>q.create("A"),fault(stage));
    else{const h=await q.create("A");await rejects(()=>q[operation](h),fault(stage));}
    assert(q.summary().faulted&&q.summary().outstandingOwned>0);
    assert(!m.calls.includes("destroy-body")&&!m.calls.includes("free:World"));
    const n=m.calls.length;
    await rejects(()=>q.create("B"),fault("already-faulted"));assert(m.calls.length===n);
  });
  return results;
}
export {mockSdk,syntheticAdapterControls};
