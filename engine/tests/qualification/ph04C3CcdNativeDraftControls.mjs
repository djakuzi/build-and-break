// Synthetic SDK ownership/fault controls only. Does not emulate collision physics.
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {runCcdCase,CcdWorkerFault} from './ph04C3CcdNativeDraft.mjs';
function mock({throwAt=0,mode='normal'}={}) {
  const events=[],live=new Set(),bodies=new Map(),created=[],removed=[],steps=[];
  let serial=0,world=null,settingsReads=0,cacheReads=0,failedAt=0,initCount=0;
  function call(label) {
    events.push(label);
    if(events.length===throwAt){failedAt=events.length;throw Error('injected '+label);}
  }
  function assert(v,label){if(!v)throw Error('mock invariant: '+label);}
  function owned(x,kind){call('new:'+kind);x.kind=kind;x.ptr=++serial;live.add(x);return x;}
  function check(x){assert(live.has(x),'dead '+x?.kind);}
  function free(x){check(x);live.delete(x);}
  function ref(s){check(s);s.refs++;}
  function unref(s){check(s);assert(s.refs>0,'shape ref');if(--s.refs===0)free(s);}
  const value=a=>({GetX:()=>a[0],GetY:()=>a[1],GetZ:()=>a[2],GetW:()=>a[3]});
  class V {
    constructor(...a){owned(this,'vector');this.a=a;}
    GetX(){check(this);return this.a[0];} GetY(){check(this);return this.a[1];}
    GetZ(){check(this);return this.a[2];} GetW(){check(this);return this.a[3];}
  }
  class Pair {constructor(){owned(this,'pair');}EnableCollision(){call('enable');check(this);}}
  class Layer {constructor(){owned(this,'layer');}}
  class Broad {constructor(){owned(this,'broad');}MapObjectToBroadPhaseLayer(i,l){call('map');check(this);check(l);}}
  class Filter {constructor(b,n,p){owned(this,'filter');check(b);check(p);}}
  class Settings {constructor(){owned(this,'world-settings');}}
  class Shape {
    AddRef(){call('shape-addref');ref(this);}
    Release(){call('shape-release');unref(this);}
    SetDensity(d){call('density');check(this);this.d=d;}
    GetDensity(){check(this);return this.d;}
  }
  class Sphere extends Shape {constructor(r){super();owned(this,'sphere');this.r=r;this.refs=0;}
    GetRadius(){check(this);return this.r;}}
  class Box extends Shape {constructor(v,r){super();owned(this,'box');check(v);assert(r===0,'sharp box');this.h=v.a.slice();this.refs=0;}
    GetHalfExtent(){check(this);return value(this.h);}}
  class BS {
    constructor(shape,p,q,type,layer){owned(this,'body-settings');check(p);check(q);ref(shape);
      Object.assign(this,{shape,p:p.a.slice(),q:q.a.slice(),type,layer});}
  }
  const mass=2*4*Math.PI*.1**3/3,I=.4*mass*.1**2;
  const borrowed=(kind,o)=>Object.assign(o,{kind,ptr:++serial});
  const msettings={mPenetrationSlop:.02,mLinearCastThreshold:.75,mLinearCastMaxPenetration:.25,
    mSpeculativeContactDistance:.02,mNumVelocitySteps:10,mNumPositionSteps:2,
    mConstraintWarmStart:true,mUseBodyPairContactCache:true,mAllowSleeping:true};
  let gravity=[0,0,0],settings;
  const bodyFor=id=>{const b=bodies.get(id.id);assert(b&&live.has(b),'unknown/dead body ID');return b;};
  class Body {
    constructor(bs){owned(this,'body');ref(bs.shape);this.shape=bs.shape;this.id=created.length+1;
      this.p=bs.p.slice();this.q=bs.q.slice();this.v=[0,0,0];this.omega=[0,0,0];this.type=bs.type;
      this.quality=bs.mMotionQuality;this.added=false;this.sleep=bs.mAllowSleeping;
      this.friction=bs.mFriction;this.restitution=bs.mRestitution;this.sensor=bs.mIsSensor;
      this.ld=bs.mLinearDamping;this.ad=bs.mAngularDamping;
      this.motion=borrowed('motion',{GetInverseMass:()=>mode==='bad-mass'?1:1/mass,
        GetInverseInertiaDiagonal:()=>value([1/I,1/I,1/I]),GetLinearDamping:()=>this.ld,GetAngularDamping:()=>this.ad});
    }
    GetID(){check(this);return {id:this.id,GetIndexAndSequenceNumber:()=>mode==='duplicate-id'?1:this.id};}
    GetPosition(){call('position');check(this);return value(mode==='nonfinite'&&steps.length&&this.type===1?[NaN,0,0]:this.p.slice());}
    GetRotation(){check(this);return value(this.q.slice());}
    GetLinearVelocity(){check(this);return value(this.v.slice());}
    GetAngularVelocity(){check(this);return value(this.omega.slice());}
    IsStatic(){return this.type===0;} IsDynamic(){return this.type===1;}
    GetFriction(){return this.friction;} GetRestitution(){return this.restitution;} IsSensor(){return this.sensor;}
    GetAllowSleeping(){return this.sleep;} GetMotionProperties(){check(this);assert(this.type===1,'static motion');return this.motion;}
  }
  const bi=borrowed('body-interface',{
    CreateBody(bs){call('create-body');check(bs);if(mode==='null-body')return null;const b=new Body(bs);bodies.set(b.id,b);created.push(b.id);return b;},
    AddBody(id){call('add-body');const b=bodyFor(id);assert(!b.added,'double add');if(mode!=='add-noop')b.added=true;},
    IsAdded(id){call('membership');return bodyFor(id).added;},
    RemoveBody(id){call('remove-body');const b=bodyFor(id);assert(b.added,'remove unadded');if(mode!=='remove-noop'){b.added=false;removed.push(b.id);}},
    DestroyBody(id){call('destroy-body');const b=bodyFor(id);assert(!b.added,'destroy added');unref(b.shape);free(b);bodies.delete(id.id);},
    SetLinearVelocity(id,v){call('velocity');check(v);bodyFor(id).v=v.a.slice();},
    GetMotionQuality(id){call('quality');const b=bodyFor(id);return mode==='quality-mutated'&&steps.length?99:b.quality;},
    GetMaxLinearVelocity(){return mode==='speed-cap'?100:500;}
  });
  const sys=borrowed('system',{
    GetBodyInterface(){call('borrow-interface');return bi;},
    SetGravity(v){call('gravity');check(v);gravity=v.a.slice();},
    GetGravity(){return value(gravity);},
    GetPhysicsSettings(){call('physics-settings');settingsReads++;
      if(!settings)settings=borrowed('physics-settings',{...msettings});
      if(mode==='settings-mutated'&&settingsReads>1)settings.mLinearCastMaxPenetration=.05;
      return settings;},
    GetNumBodies(){call('count');return bodies.size+(mode==='wrong-count'&&steps.length?1:0);},
    WereBodiesInContact(a,b){call('cache');bodyFor(a);bodyFor(b);cacheReads++;
      assert(a.id!==b.id,'self cache');return mode==='bad-cache'?1:false;}
  });
  class World {
    constructor(ws){owned(this,'world');check(ws);assert(!world,'second world');
      this.filters=[ws.mObjectLayerPairFilter,ws.mBroadPhaseLayerInterface,ws.mObjectVsBroadPhaseLayerFilter];
      this.filters.forEach(check);world=this;}
    GetPhysicsSystem(){call('borrow-system');check(this);return sys;}
    Step(dt,n){call('step');check(this);assert(n===1,'hidden step');steps.push(dt);
      for(const b of bodies.values()){assert(b.added,'unadded step');if(b.type===1)b.p=b.p.map((x,i)=>x+b.v[i]*dt);}
      if(mode==='moving-wall')bodies.get(1).p[0]=.01;
    }
  }
  const J={HEAPU8:new Uint8Array(64),ObjectLayerPairFilterTable:Pair,BroadPhaseLayer:Layer,
    BroadPhaseLayerInterfaceTable:Broad,ObjectVsBroadPhaseLayerFilterTable:Filter,JoltSettings:Settings,
    JoltInterface:World,Vec3:V,RVec3:V,Quat:V,SphereShape:Sphere,BoxShape:Box,BodyCreationSettings:BS,
    EMotionType_Static:0,EMotionType_Dynamic:1,EMotionQuality_Discrete:0,EMotionQuality_LinearCast:1,
    EActivation_Activate:1,EActivation_DontActivate:0,
    getPointer(x){call('pointer');return x?.ptr??0;},
    destroy(x){call('destroy:'+x.kind);check(x);assert(!['body','sphere','box'].includes(x.kind),'wrong destructor');
      if(x.kind==='body-settings')unref(x.shape);
      if(x.kind==='world'){assert(bodies.size===0,'nonempty world');x.filters.forEach(free);world=null;}
      free(x);}
  };
  return {initialize:()=>{initCount++;call('initialize');return J;},
    summary:()=>({events:events.slice(),live:live.size,bodies:bodies.size,created:created.slice(),removed:removed.slice(),steps:steps.slice(),cacheReads,failedAt,initCount})};
}
async function runNativeDraftControls(){
  const checks=[];
  function check(name,ok){if(!ok)throw Error(name);checks.push({name,pass:true});}
  for(const f of buildPlan()){
    const m=mock(),r=await runCcdCase(m.initialize,f.key),s=m.summary();
    check('ownership/'+f.key,s.live===0&&s.bodies===0&&s.initCount===1&&r.outstanding===0&&
      JSON.stringify(s.removed)===JSON.stringify(s.created.slice().reverse())&&r.cleanup.at(-1)==='destroy:world');
    const ids=['wall',...f.rows.map(x=>x.id)];
    const expectedPairs=ids.length*(ids.length-1)/2;
    check('inventory/'+f.key,r.samples.length===f.ticks*f.n&&s.steps.length===f.ticks*f.n&&
      s.steps.every(x=>x===1/(60*f.n))&&s.cacheReads===s.steps.length*expectedPairs&&
      r.samples.every(x=>x.cache.length===expectedPairs)&&r.nativeUpdateStatus==='UNOBSERVED'&&r.nativeQualification==='NOT_EVALUATED');
    check('creation-order/'+f.key,r.configuration.every(x=>x.nativeId===(x.id==='wall'?1:f.insertion.indexOf(x.id)+2)));
  }
  const key='mixed/1/1/both-later/reverse',baseline=mock();
  await runCcdCase(baseline.initialize,key);
  const trace=baseline.summary().events;
  // Inject at every observed mock API call, including pointer reads and destruction.
  // The trace must end exactly at the injected failure. Never infer actual native cleanup.
  for(let i=1;i<=trace.length;i++){
    const m=mock({throwAt:i});let rejected=false;
    try{await runCcdCase(m.initialize,key);}catch(e){rejected=e instanceof CcdWorkerFault;}
    const s=m.summary();
    check('fail-stop/'+i+'/'+trace[i-1],rejected&&s.failedAt===i&&s.events.length===i&&
      JSON.stringify(s.events)===JSON.stringify(trace.slice(0,i)));
  }
  const negatives=['null-body','duplicate-id','add-noop','remove-noop','bad-mass','speed-cap',
    'nonfinite','quality-mutated','settings-mutated','wrong-count','bad-cache','moving-wall'];
  for(const mode of negatives){
    const m=mock({mode});let rejected=false;
    try{await runCcdCase(m.initialize,key);}catch(e){rejected=e instanceof CcdWorkerFault;}
    const s=m.summary();
    check('semantic/'+mode,rejected&&s.live>0&&!s.events.includes('destroy:world'));
    if(mode==='remove-noop')check('no-destroy-after-remove-noop',!s.events.includes('destroy-body'));
    if(mode==='add-noop')check('no-step-after-add-noop',s.steps.length===0);
  }
  return {status:'PASS',checks,positiveCases:69,injectedCalls:trace.length,semanticModes:negatives.length,
    scope:'SYNTHETIC_OWNERSHIP_ONLY',nativeQualification:'NOT_RUN'};
}
export {runNativeDraftControls};
