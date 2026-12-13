// PH04.6F.2 draft; no candidate import, top-level SDK execution or workflow.
// Source pins: JoltPhysics.js 4a180925b90660a19b75ae576bd8abca6673bf71
// and native 1a14e5e68d25c425a70fd1f04dcad21339176615.
// One fresh module/world per case. Invoke only after separate native admission.
// Source API presence is not yet a published-declaration/runtime parity receipt.
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
class CcdWorkerFault extends Error {
  constructor(stage) { super('CCD worker disposal required: '+stage); this.name='CcdWorkerFault'; }
}
const classes=['ObjectLayerPairFilterTable','BroadPhaseLayer','BroadPhaseLayerInterfaceTable',
  'ObjectVsBroadPhaseLayerFilterTable','JoltSettings','JoltInterface','Vec3','RVec3','Quat',
  'SphereShape','BoxShape','BodyCreationSettings'];
const enums=['EMotionType_Static','EMotionType_Dynamic','EMotionQuality_Discrete',
  'EMotionQuality_LinearCast','EActivation_Activate','EActivation_DontActivate'];
const own=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value;
const close=(a,b,t)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
const vec=v=>[v.GetX(),v.GetY(),v.GetZ()];
const quat=v=>[v.GetX(),v.GetY(),v.GetZ(),v.GetW()];
const finite=a=>a.every(Number.isFinite);
const nominalMass=2*4*Math.PI*0.1**3/3;
const nominalInertia=0.4*nominalMass*0.1**2;
const settingsKeys=['mPenetrationSlop','mLinearCastThreshold','mLinearCastMaxPenetration',
  'mSpeculativeContactDistance','mNumVelocitySteps','mNumPositionSteps','mConstraintWarmStart',
  'mUseBodyPairContactCache','mAllowSleeping'];
// Only observes last completed update's cache. Does NOT prove exact impact time,
// contact begin/end events, applied impulse, or absence of all transient contacts.
function pairPlan(ids) {
  const pairs=[];
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)pairs.push([ids[i],ids[j]]);
  return pairs;
}
async function runCcdCase(initializer,key) {
  const f=buildPlan().find(q=>q.key===key);
  if(!f||typeof initializer!=='function')throw TypeError('CCD case arguments');
  let stage='initialize',J;
  const ledger=new Map(),bodies=new Map(),nativeIds=new Set(),cleanup=[];
  const fail=label=>{throw new CcdWorkerFault(label);};
  function at(label,fn) {stage=label;return fn();}
  function require(ok,label){if(!ok)fail(label);}
  function pointer(x,label) {
    require(x!==null&&typeof x==='object',label);
    const p=J.getPointer(x);
    require(Number.isSafeInteger(p)&&p>0,label);
    return x;
  }
  function acquire(name,fn,state='OWNED') {
    require(!ledger.has(name),'duplicate-resource:'+name);
    const x=at('acquire:'+name,()=>pointer(fn(),name));
    ledger.set(name,{x,state}); return x;
  }
  function release(name,fn) {
    const r=ledger.get(name);require(r?.state==='OWNED','release-state:'+name);
    at('release:'+name,()=>fn(r.x));r.state='RELEASED';r.x=null;
  }
  const destroy=name=>release(name,x=>J.destroy(x));
  function retire(name,state) {
    const r=ledger.get(name);require(r?.state===state,'retire-state:'+name);
    r.state='RELEASED';r.x=null;
  }
  function methods(o,names,label){for(const n of names)require(typeof o[n]==='function',label+':'+n);}
  function heap(){
    const a=own(J,'HEAPU8');
    require(a instanceof Uint8Array&&a.buffer instanceof ArrayBuffer&&a.byteOffset===0&&
      a.byteLength===a.buffer.byteLength&&a.byteLength>0,'heap');
  }
  try {
    J=await initializer();
    require(J&&typeof J==='object','namespace');
    for(const n of [...classes,'destroy','getPointer'])require(typeof own(J,n)==='function','API:'+n);
    for(const n of enums)require(Number.isSafeInteger(own(J,n)),'enum:'+n);
    require(J.EMotionQuality_Discrete!==J.EMotionQuality_LinearCast&&
      J.EMotionType_Static!==J.EMotionType_Dynamic,'enum-alias');
    heap();
    const pair=acquire('pairFilter',()=>new J.ObjectLayerPairFilterTable(1));
    at('enable-collision',()=>pair.EnableCollision(0,0));
    const layer=acquire('layer',()=>new J.BroadPhaseLayer(0));
    const broad=acquire('broadInterface',()=>new J.BroadPhaseLayerInterfaceTable(1,1));
    at('map-layer',()=>broad.MapObjectToBroadPhaseLayer(0,layer));destroy('layer');
    const filter=acquire('broadFilter',()=>new J.ObjectVsBroadPhaseLayerFilterTable(broad,1,pair,1));
    const ws=acquire('worldSettings',()=>new J.JoltSettings());
    at('world-settings',()=>{
      ws.mMaxBodies=16;ws.mMaxBodyPairs=32;ws.mMaxContactConstraints=32;ws.mMaxWorkerThreads=0;
      ws.mObjectLayerPairFilter=pair;ws.mBroadPhaseLayerInterface=broad;ws.mObjectVsBroadPhaseLayerFilter=filter;
      require(ws.mMaxBodies===16&&ws.mMaxBodyPairs===32&&ws.mMaxContactConstraints===32&&ws.mMaxWorkerThreads===0,'world-readback');
    });
    const world=acquire('world',()=>new J.JoltInterface(ws));
    for(const name of ['pairFilter','broadInterface','broadFilter']){const r=ledger.get(name);r.state='TRANSFERRED';r.x=null;}
    destroy('worldSettings');
    const sys=acquire('system',()=>world.GetPhysicsSystem(),'BORROWED');
    const bi=acquire('bodyInterface',()=>sys.GetBodyInterface(),'BORROWED');
    methods(world,['Step'],'world');
    methods(sys,['SetGravity','GetGravity','GetPhysicsSettings','GetNumBodies','WereBodiesInContact'],'system');
    methods(bi,['CreateBody','AddBody','IsAdded','RemoveBody','DestroyBody','SetLinearVelocity','GetMotionQuality','GetMaxLinearVelocity'],'body-interface');
    const g=acquire('gravity',()=>new J.Vec3(0,0,0));
    at('gravity',()=>sys.SetGravity(g));destroy('gravity');
    require(vec(sys.GetGravity()).every(x=>x===0),'gravity-readback');
    function readSettings(){
      const borrowed=pointer(sys.GetPhysicsSettings(),'physics-settings');
      return Object.fromEntries(settingsKeys.map(k=>{
        const v=borrowed[k];require(k==='mConstraintWarmStart'||k==='mUseBodyPairContactCache'||k==='mAllowSleeping'?typeof v==='boolean':Number.isFinite(v),'setting:'+k);return [k,v];
      }));
    }
    const settings=at('default-settings',readSettings);
    require(close(settings.mPenetrationSlop,.02,1e-7)&&close(settings.mLinearCastThreshold,.75,1e-7)&&
      close(settings.mLinearCastMaxPenetration,.25,1e-7)&&
      Number.isInteger(settings.mNumVelocitySteps)&&settings.mNumVelocitySteps>0&&
      Number.isInteger(settings.mNumPositionSteps)&&settings.mNumPositionSteps>=0,'default-settings-mismatch');
    function requireAdded(body,value,label){require(at(label,()=>bi.IsAdded(body.GetID()))===value,label);}
    function createBody(id,r) {
      const wall=id==='wall',prefix=id+':';
      let shape;
      if(wall){
        const half=acquire(prefix+'half',()=>new J.Vec3(.025,2,2));
        // Explicit zero convex radius to preserve sharp authored wall geometry.
        shape=acquire(prefix+'shape',()=>new J.BoxShape(half,0),'PENDING_REF');
        at(prefix+'shape-addref',()=>shape.AddRef());ledger.get(prefix+'shape').state='OWNED';
        destroy(prefix+'half');
        require(vec(shape.GetHalfExtent()).every((v,i)=>close(v,[.025,2,2][i],1e-7)),'wall-shape');
      }else{
        shape=acquire(prefix+'shape',()=>new J.SphereShape(.1),'PENDING_REF');
        at(prefix+'shape-addref',()=>shape.AddRef());ledger.get(prefix+'shape').state='OWNED';
        at(prefix+'density',()=>shape.SetDensity(2));
        require(close(shape.GetRadius(),.1,1e-7)&&close(shape.GetDensity(),2,1e-7),'sphere-shape');
      }
      const pos=acquire(prefix+'position',()=>new J.RVec3(wall?0:f.sign*r.start,wall?0:r.y,0));
      const rot=acquire(prefix+'rotation',()=>new J.Quat(0,0,0,1));
      const bs=acquire(prefix+'settings',()=>new J.BodyCreationSettings(shape,pos,rot,
        wall?J.EMotionType_Static:J.EMotionType_Dynamic,0));
      destroy(prefix+'position');destroy(prefix+'rotation');
      release(prefix+'shape',x=>x.Release());
      const quality=wall||!r.enabled?J.EMotionQuality_Discrete:J.EMotionQuality_LinearCast;
      at(prefix+'configure',()=>{
        bs.mFriction=0;bs.mRestitution=0;bs.mLinearDamping=0;bs.mAngularDamping=0;
        bs.mAllowSleeping=false;bs.mIsSensor=false;bs.mMotionQuality=quality;
        require(bs.mFriction===0&&bs.mRestitution===0&&bs.mLinearDamping===0&&bs.mAngularDamping===0&&
          bs.mAllowSleeping===false&&bs.mIsSensor===false&&bs.mMotionQuality===quality,'body-settings-readback:'+id);
      });
      const body=acquire(prefix+'body',()=>bi.CreateBody(bs));destroy(prefix+'settings');
      methods(body,['GetID','GetPosition','GetRotation','GetLinearVelocity','GetAngularVelocity','IsStatic','IsDynamic',
        'GetFriction','GetRestitution','IsSensor'],'body');
      const nativeId=at(prefix+'id',()=>body.GetID().GetIndexAndSequenceNumber());
      require(Number.isSafeInteger(nativeId)&&nativeId>=0&&!nativeIds.has(nativeId),'native-id:'+id);
      nativeIds.add(nativeId);
      requireAdded(body,false,prefix+'before-add');
      at(prefix+'add',()=>bi.AddBody(body.GetID(),wall?J.EActivation_DontActivate:J.EActivation_Activate));
      requireAdded(body,true,prefix+'after-add');
      require(body.GetFriction()===0&&body.GetRestitution()===0&&body.IsSensor()===false&&
        (wall?body.IsStatic():body.IsDynamic()),'body-readback:'+id);
      let config={id,nativeId,quality:null};
      if(!wall){
        const v=acquire(prefix+'velocity',()=>new J.Vec3(f.sign*f.speed,0,0));
        at(prefix+'velocity',()=>bi.SetLinearVelocity(body.GetID(),v));destroy(prefix+'velocity');
        const motion=pointer(body.GetMotionProperties(),'motion-properties');
        const invMass=motion.GetInverseMass(),invInertia=vec(motion.GetInverseInertiaDiagonal());
        const maxSpeed=bi.GetMaxLinearVelocity(body.GetID()),actualQuality=bi.GetMotionQuality(body.GetID());
        require(close(invMass,1/nominalMass,1e-3)&&invInertia.every(x=>close(x,1/nominalInertia,1)), 'mass-inertia:'+id);
        require(Number.isFinite(maxSpeed)&&maxSpeed>=f.speed&&actualQuality===quality&&body.GetAllowSleeping()===false&&
          motion.GetLinearDamping()===0&&motion.GetAngularDamping()===0,'dynamic-config:'+id);
        config={id,nativeId,quality:actualQuality,invMass,invInertia,maxSpeed};
      }
      bodies.set(id,{body,config});
    }
    createBody('wall',null);
    for(const id of f.insertion)createBody(id,f.rows.find(r=>r.id===id));
    const ids=['wall',...f.rows.map(r=>r.id)],pairs=pairPlan(ids);
    require(sys.GetNumBodies()===ids.length,'initial-body-count');
    function observe(){
      return ids.map(id=>{
        const b=bodies.get(id).body;
        requireAdded(b,true,'observe-membership:'+id);
        // Each borrowed/value wrapper is consumed before any later native call.
        const p=vec(b.GetPosition()),v=vec(b.GetLinearVelocity()),omega=vec(b.GetAngularVelocity()),q=quat(b.GetRotation());
        require(finite([...p,...v,...omega,...q]),'nonfinite:'+id);
        return {id,p,v,omega,q};
      });
    }
    const initial=at('initial-observation',observe);
    const configuration=ids.map(id=>({...bodies.get(id).config}));
    for(const b of initial){
      const r=f.rows.find(x=>x.id===b.id),p=r?[f.sign*r.start,r.y,0]:[0,0,0],v=r?[f.sign*f.speed,0,0]:[0,0,0];
      require(b.p.every((x,i)=>close(x,p[i],1e-6))&&b.v.every((x,i)=>close(x,v[i],1e-6))&&
        b.omega.every(x=>x===0)&&b.q.every((x,i)=>close(x,[0,0,0,1][i],1e-6)),'initial-state:'+b.id);
    }
    const samples=[],dt=1/(60*f.n);
    for(let i=1;i<=f.ticks*f.n;i++){
      at('step:'+i,()=>world.Step(dt,1));
      require(sys.GetNumBodies()===ids.length,'step-count:'+i);
      const all=at('observe:'+i,observe),wall=all[0];
      require(wall.p.every(x=>x===0)&&wall.v.every(x=>x===0)&&wall.omega.every(x=>x===0)&&
        wall.q.every((x,j)=>close(x,[0,0,0,1][j],1e-6)),'wall-state:'+i);
      for(const row of f.rows){
        const b=bodies.get(row.id);
        require(bi.GetMotionQuality(b.body.GetID())===b.config.quality,'quality-mutated:'+row.id);
      }
      const cache=at('cache:'+i,()=>pairs.map(([a,b])=>{
        const value=sys.WereBodiesInContact(bodies.get(a).body.GetID(),bodies.get(b).body.GetID());
        require(typeof value==='boolean','cache-type');
        return {a,b,value};
      }));
      samples.push({step:i,requestedDt:dt,bodies:all.slice(1),wall,cache});
      heap();
    }
    require(JSON.stringify(at('final-settings',readSettings))===JSON.stringify(settings),'settings-mutated');
    for(const id of f.insertion.slice().reverse().concat('wall')){
      const b=bodies.get(id).body;
      requireAdded(b,true,'before-remove:'+id);
      at('remove:'+id,()=>bi.RemoveBody(b.GetID()));
      requireAdded(b,false,'after-remove:'+id);cleanup.push('remove:'+id);
      at('destroy-body:'+id,()=>bi.DestroyBody(b.GetID()));
      retire(id+':body','OWNED');bodies.delete(id);cleanup.push('destroy:'+id);
    }
    require(sys.GetNumBodies()===0,'nonempty-world');
    retire('bodyInterface','BORROWED');retire('system','BORROWED');
    destroy('world');cleanup.push('destroy:world');
    for(const n of ['pairFilter','broadInterface','broadFilter'])retire(n,'TRANSFERRED');
    require([...ledger.values()].every(r=>r.state==='RELEASED'),'outstanding-ledger');
    return {key,settings,configuration,initial,samples,cleanup,outstanding:0,
      nativeUpdateStatus:'UNOBSERVED',contactEvidence:'LAST_UPDATE_CACHE_ONLY',nativeQualification:'NOT_EVALUATED'};
  }catch(e){
    // No speculative freeing after ambiguous SDK failure; do not continue another case in this worker.
    if(e instanceof CcdWorkerFault)throw e;
    throw new CcdWorkerFault(stage);
  }
}
export {runCcdCase,CcdWorkerFault,pairPlan};
