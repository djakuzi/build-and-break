// Host-side report schema and scoped verdict, independent of candidate imports.
// This is a draft evidence decoder, not a VM admission or full CCD oracle.
// Input is bounded JSON text from a separately trusted transport. Authenticity,
// host containment and raw-byte receipts remain the responsibility of that transport.
import {buildPlan,inspectKinematics} from './ph04C3CcdKinematicReference.mjs';
const MAX_REPORT_BYTES=262144;
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&
  Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const arr=(x,n)=>Array.isArray(x)&&x.length===n;
const finite=(x,n)=>arr(x,n)&&Array.from(x).every(Number.isFinite);
const close=(a,b,t)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const mass=2*4*Math.PI*.1**3/3,I=.4*mass*.1**2;
const settingKeys=['mPenetrationSlop','mLinearCastThreshold','mLinearCastMaxPenetration',
  'mSpeculativeContactDistance','mNumVelocitySteps','mNumPositionSteps','mConstraintWarmStart',
  'mUseBodyPairContactCache','mAllowSleeping'];
const limitReasons=['NATIVE_UPDATE_FLAGS_UNOBSERVED','CONTACT_EVENTS_UNOBSERVED',
  'CONTACT_IMPULSES_UNOBSERVED','CONTINUOUS_TRAJECTORY_UNOBSERVED'];
function inspectCcdReport(request,raw){
  // Require exact request from host plan, with numeric enum identity supplied
  // by a separately pinned runtime/declaration preflight, not the case report.
  if(!exact(request,['runtime','key','discrete','linearCast'])||
     !['node','chromium'].includes(request.runtime)||
     !Number.isSafeInteger(request.discrete)||!Number.isSafeInteger(request.linearCast)||
     request.discrete===request.linearCast)throw Error('host-request');
  const f=buildPlan().find(q=>q.key===request.key);
  if(!f)throw Error('host-case-key');
  const require=(ok,code)=>{if(!ok)throw Error(code);};
  const invalid=reason=>({status:'INVALID_REPORT',runtime:request.runtime,key:request.key,reason,nativeQualification:'NOT_ESTABLISHED'});
  try{
    // All adapter report fields are ASCII names/numbers/bools. Reject alternate
    // encodings and noncanonical JSON (including duplicate keys or -0 spelling).
    require(typeof raw==='string'&&raw.length>0&&raw.length<=MAX_REPORT_BYTES&&
      /^[\x20-\x7e]+$/.test(raw),'frame-boundary');
    let r;try{r=JSON.parse(raw);}catch{throw Error('json');}
    require(JSON.stringify(r)===raw,'noncanonical-json');
    require(exact(r,['key','settings','configuration','initial','samples','cleanup','outstanding',
      'nativeUpdateStatus','contactEvidence','nativeQualification']),'report-keys');
    require(r.key===f.key&&r.outstanding===0&&r.nativeUpdateStatus==='UNOBSERVED'&&
      r.contactEvidence==='LAST_UPDATE_CACHE_ONLY'&&r.nativeQualification==='NOT_EVALUATED','report-scope');
    const s=r.settings;
    require(exact(s,settingKeys)&&close(s.mPenetrationSlop,.02,1e-7)&&
      close(s.mLinearCastThreshold,.75,1e-7)&&close(s.mLinearCastMaxPenetration,.25,1e-7)&&
      Number.isFinite(s.mSpeculativeContactDistance)&&s.mSpeculativeContactDistance>=0&&
      Number.isSafeInteger(s.mNumVelocitySteps)&&s.mNumVelocitySteps>0&&
      Number.isSafeInteger(s.mNumPositionSteps)&&s.mNumPositionSteps>=0&&
      ['mConstraintWarmStart','mUseBodyPairContactCache','mAllowSleeping'].every(k=>typeof s[k]==='boolean'),'settings');
    const ids=['wall',...f.rows.map(x=>x.id)];
    const pairs=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)pairs.push([ids[i],ids[j]]);
    require(arr(r.configuration,ids.length)&&arr(r.initial,ids.length),'initial-inventory');
    const nativeIds=new Set();
    function state(b,id){
      require(exact(b,['id','p','v','omega','q'])&&b.id===id&&finite(b.p,3)&&finite(b.v,3)&&
        finite(b.omega,3)&&finite(b.q,4),'state:'+id);
    }
    const identityQ=[0,0,0,1],zero=[0,0,0];
    const vectorNear=(a,b)=>a.every((x,i)=>close(x,b[i],1e-6));
    for(let i=0;i<ids.length;i++){
      const id=ids[i],c=r.configuration[i],b=r.initial[i],row=f.rows[i-1];
      require(exact(c,id==='wall'?['id','nativeId','quality']:['id','nativeId','quality','invMass','invInertia','maxSpeed'])&&
        c.id===id&&Number.isSafeInteger(c.nativeId)&&c.nativeId>=0&&c.nativeId<=0xffffffff&&
        !nativeIds.has(c.nativeId),'configuration:'+id);
      nativeIds.add(c.nativeId);
      if(id==='wall')require(c.quality===null,'wall-quality');
      else require(c.quality===(row.enabled?request.linearCast:request.discrete)&&
        close(c.invMass,1/mass,1e-3)&&finite(c.invInertia,3)&&c.invInertia.every(x=>close(x,1/I,1))&&
        Number.isFinite(c.maxSpeed)&&c.maxSpeed>=f.speed,'dynamic-configuration:'+id);
      state(b,id);
      require(vectorNear(b.p,row?[f.sign*row.start,row.y,0]:zero)&&
        vectorNear(b.v,row?[f.sign*f.speed,0,0]:zero)&&same(b.omega,zero)&&vectorNear(b.q,identityQ),'initial-state:'+id);
    }
    const expectedCleanup=[];
    for(const id of [...f.insertion].reverse().concat('wall'))expectedCleanup.push('remove:'+id,'destroy:'+id);
    expectedCleanup.push('destroy:world');
    require(same(r.cleanup,expectedCleanup),'cleanup-order');
    require(arr(r.samples,f.ticks*f.n),'sample-count');
    const cacheHits=Object.fromEntries(pairs.map(([a,b])=>[a+'/'+b,0]));
    const firstHit=Object.fromEntries(pairs.map(([a,b])=>[a+'/'+b,null]));
    for(let i=0;i<r.samples.length;i++){
      const t=r.samples[i];
      require(exact(t,['step','requestedDt','bodies','wall','cache'])&&t.step===i+1&&
        close(t.requestedDt,1/(60*f.n),1e-8)&&t.requestedDt>0&&
        arr(t.bodies,f.rows.length)&&arr(t.cache,pairs.length),'sample:'+i);
      state(t.wall,'wall');
      require(same(t.wall.p,zero)&&same(t.wall.v,zero)&&same(t.wall.omega,zero)&&
        vectorNear(t.wall.q,identityQ),'wall-state:'+i);
      for(let j=0;j<f.rows.length;j++)state(t.bodies[j],f.rows[j].id);
      for(let j=0;j<pairs.length;j++){
        const c=t.cache[j],[a,b]=pairs[j],key=a+'/'+b;
        require(exact(c,['a','b','value'])&&c.a===a&&c.b===b&&typeof c.value==='boolean','cache:'+i+':'+j);
        if(c.value){cacheHits[key]++;if(firstHit[key]===null)firstHit[key]=i+1;}
      }
    }
    const k=inspectKinematics(f.key,r.samples);
    // Separate physically unexpected observations from malformed reports.
    // Missing wall-cache evidence is inconclusive, not proof of no collision.
    const expectedWall=f.rows.filter(row=>row.enabled||f.mode==='slow-disabled').map(row=>'wall/'+row.id);
    const unexpected=Object.keys(cacheHits).filter(key=>cacheHits[key]>0&&!expectedWall.includes(key));
    const missing=expectedWall.filter(key=>cacheHits[key]===0);
    const cacheStatus=unexpected.length?'UNEXPECTED_CACHE':missing.length?'MISSING_EXPECTED_CACHE':'EXPECTED_CACHE_PATTERN';
    const status=k.status==='KINEMATIC_FAIL'?'SCOPED_KINEMATIC_FAIL':
      unexpected.length?'SCOPED_CACHE_DISCREPANCY':missing.length?'SCOPED_INCONCLUSIVE':'SCOPED_OBSERVATIONS_PASS';
    return {status,runtime:request.runtime,key:f.key,kinematics:k,cacheStatus,cacheHits,firstHit,unexpected,missing,
      nativeQualification:'NOT_ESTABLISHED',limitations:[...limitReasons]};
  }catch(e){return invalid(e instanceof Error?e.message:'report-error');}
}
export {inspectCcdReport,MAX_REPORT_BYTES};
