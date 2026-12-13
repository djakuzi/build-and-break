// Authored serialized report controls. No SDK, native candidate or VM.
import {buildPlan} from './ph04C3CcdKinematicReference.mjs';
import {inspectCcdReport,MAX_REPORT_BYTES} from './ph04C3CcdHostReportDraft.mjs';
const m=2*4*Math.PI*.1**3/3,I=.4*m*.1**2;
function authored(f,request){
  const wall=()=>({id:'wall',p:[0,0,0],v:[0,0,0],omega:[0,0,0],q:[0,0,0,1]});
  const stopped=row=>row.enabled||f.mode==='slow-disabled';
  const state=(r,t)=>{
    const x=r.start+f.speed*t,stop=stopped(r)&&x>=-.125;
    return {id:r.id,p:[f.sign*(stop?-.125:x),r.y,0],v:[f.sign*(stop?0:f.speed),0,0],omega:[0,0,0],q:[0,0,0,1]};
  };
  const ids=['wall',...f.rows.map(r=>r.id)],pairs=ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b]));
  return {key:f.key,settings:{mPenetrationSlop:.02,mLinearCastThreshold:.75,mLinearCastMaxPenetration:.25,
    mSpeculativeContactDistance:.02,mNumVelocitySteps:10,mNumPositionSteps:2,mConstraintWarmStart:true,
    mUseBodyPairContactCache:true,mAllowSleeping:true},
    configuration:[{id:'wall',nativeId:10,quality:null},...f.rows.map(r=>({id:r.id,nativeId:11+f.insertion.indexOf(r.id),
      quality:r.enabled?request.linearCast:request.discrete,invMass:1/m,invInertia:[1/I,1/I,1/I],maxSpeed:500}))],
    initial:[wall(),...f.rows.map(r=>state(r,0))],
    samples:Array.from({length:f.ticks*f.n},(_,i)=>{
      const t=(i+1)/(60*f.n);
      return {step:i+1,requestedDt:1/(60*f.n),bodies:f.rows.map(r=>state(r,t)),wall:wall(),
        cache:pairs.map(([a,b])=>({a,b,value:a==='wall'&&f.rows.some(r=>r.id===b&&stopped(r)&&r.start+f.speed*t>=-.125)}))};
    }),
    cleanup:[...f.insertion].reverse().concat('wall').flatMap(id=>['remove:'+id,'destroy:'+id]).concat('destroy:world'),
    outstanding:0,nativeUpdateStatus:'UNOBSERVED',contactEvidence:'LAST_UPDATE_CACHE_ONLY',nativeQualification:'NOT_EVALUATED'};
}
function runHostReportControls(){
  const checks=[],check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,pass:true});};
  const plan=buildPlan();
  for(const runtime of ['node','chromium'])for(const f of plan){
    const req={runtime,key:f.key,discrete:4,linearCast:7};
    const q=inspectCcdReport(req,JSON.stringify(authored(f,req)));
    check('authored/'+runtime+'/'+f.key,q.status==='SCOPED_OBSERVATIONS_PASS'&&q.nativeQualification==='NOT_ESTABLISHED'&&
      q.limitations.length===4&&q.kinematics.status==='KINEMATIC_PASS');
  }
  const f=plan.find(x=>x.key==='mixed/1/1/A-only/forward'),request={runtime:'node',key:f.key,discrete:4,linearCast:7};
  const raw=JSON.stringify(authored(f,request));
  const inspect=x=>inspectCcdReport(request,x);
  const invalid=x=>x.status==='INVALID_REPORT';
  function mutate(name,fn,test=invalid){
    const r=JSON.parse(raw);fn(r);check(name,test(inspect(JSON.stringify(r))));
  }
  check('empty',invalid(inspect('')));
  check('oversize',invalid(inspect('x'.repeat(MAX_REPORT_BYTES+1))));
  check('unicode',invalid(inspect(raw.replace('wall','wäll'))));
  check('whitespace',invalid(inspect(' '+raw)));
  check('duplicate-key',invalid(inspect(raw.replace('"outstanding":0','"outstanding":1,"outstanding":0'))));
  check('negative-zero',invalid(inspect(raw.replace('"outstanding":0','"outstanding":-0'))));
  check('noncanonical-number',invalid(inspect(raw.replace('"outstanding":0','"outstanding":0e0'))));
  check('broken-json',invalid(inspect(raw.slice(0,-1))));
  check('nonfinite-json-number',invalid(inspect(raw.replace('"outstanding":0','"outstanding":1e999'))));
  mutate('extra-root',r=>{r.status='PASS';});
  mutate('wrong-key',r=>{r.key='single/1/fast-enabled';});
  mutate('outstanding',r=>{r.outstanding=1;});
  mutate('invented-update-pass',r=>{r.nativeUpdateStatus='PASS';});
  mutate('invented-contact-impulse',r=>{r.contactEvidence='IMPULSE';});
  mutate('invented-qualification',r=>{r.nativeQualification='PASS';});
  mutate('tuning-drift',r=>{r.settings.mLinearCastMaxPenetration=.05;});
  mutate('setting-type',r=>{r.settings.mConstraintWarmStart=1;});
  mutate('negative-setting',r=>{r.settings.mSpeculativeContactDistance=-1;});
  mutate('fractional-iterations',r=>{r.settings.mNumVelocitySteps=1.5;});
  mutate('zero-velocity-iterations',r=>{r.settings.mNumVelocitySteps=0;});
  mutate('extra-setting',r=>{r.settings.extra=0;});
  mutate('config-missing',r=>{r.configuration.pop();});
  mutate('duplicate-id',r=>{r.configuration[2].nativeId=r.configuration[1].nativeId;});
  mutate('oversize-id',r=>{r.configuration[1].nativeId=4294967296;});
  mutate('wall-quality',r=>{r.configuration[0].quality=4;});
  mutate('wrong-quality',r=>{r.configuration[1].quality=4;});
  mutate('bad-mass',r=>{r.configuration[1].invMass=1;});
  mutate('bad-inertia',r=>{r.configuration[1].invInertia[1]=0;});
  mutate('speed-cap',r=>{r.configuration[1].maxSpeed=359;});
  mutate('initial-order',r=>{[r.initial[1],r.initial[2]]=[r.initial[2],r.initial[1]];});
  mutate('initial-position',r=>{r.initial[1].p[0]=-.6;});
  mutate('initial-rate',r=>{r.initial[1].v[0]=359;});
  mutate('initial-angular',r=>{r.initial[1].omega[0]=.01;});
  mutate('initial-rotation',r=>{r.initial[1].q[3]=0;});
  mutate('cleanup-order',r=>{r.cleanup.reverse();});
  mutate('cleanup-missing',r=>{r.cleanup.pop();});
  mutate('missing-sample',r=>{r.samples.pop();});
  mutate('duplicate-sample',r=>{r.samples[1].step=1;});
  mutate('wrong-dt',r=>{r.samples[0].requestedDt=1/30;});
  mutate('extra-sample-field',r=>{r.samples[0].result='PASS';});
  mutate('moving-wall',r=>{r.samples[0].wall.p[0]=.01;});
  mutate('wall-rate',r=>{r.samples[0].wall.v[1]=.01;});
  mutate('wall-rotation',r=>{r.samples[0].wall.q[0]=.01;});
  mutate('body-order',r=>{r.samples[0].bodies.reverse();});
  mutate('invalid-vector',r=>{r.samples[0].bodies[0].v=[0,0];});
  mutate('nonfinite-vector',r=>{r.samples[0].bodies[0].p[0]=NaN;});
  mutate('cache-missing',r=>{r.samples[0].cache.pop();});
  mutate('cache-pair-order',r=>{r.samples[0].cache.reverse();});
  mutate('cache-duplicate',r=>{r.samples[0].cache[1]=r.samples[0].cache[0];});
  mutate('cache-value',r=>{r.samples[0].cache[0].value=1;});
  mutate('cache-extra',r=>{r.samples[0].cache[0].impulse=0;});
  mutate('missing-expected-cache',r=>{for(const t of r.samples)t.cache[0].value=false;},
    q=>q.status==='SCOPED_INCONCLUSIVE'&&q.missing.includes('wall/A'));
  mutate('unexpected-cache',r=>{r.samples[0].cache[2].value=true;},
    q=>q.status==='SCOPED_CACHE_DISCREPANCY'&&q.unexpected.includes('wall/C'));
  mutate('crossing-with-cache',r=>{r.samples[0].bodies[0].p[0]=1;},
    q=>q.status==='SCOPED_KINEMATIC_FAIL'&&q.kinematics.summaries[0].crossed);
  mutate('excess-approach',r=>{r.samples[0].bodies[0].p[0]=-.114;},
    q=>q.status==='SCOPED_KINEMATIC_FAIL');
  mutate('selectivity-fail',r=>{for(const t of r.samples){t.bodies[1].p[0]=-.125;t.bodies[1].v[0]=0;}},
    q=>q.status==='SCOPED_KINEMATIC_FAIL'&&q.kinematics.checks.some(c=>c.name==='B/strict-selectivity-hypothesis'&&!c.pass));
  for(const [name,req] of [['runtime',{...request,runtime:'other'}],['enum-alias',{...request,linearCast:4}],
    ['enum-fraction',{...request,discrete:4.5}],['unknown-key',{...request,key:'other'}],['extra-request',{...request,extra:1}]]){
    let rejected=false;try{inspectCcdReport(req,raw);}catch{rejected=true;}check('host/'+name,rejected);
  }
  return {status:'PASS',checks,authoredReports:138,scope:'SYNTHETIC_REPORT_ONLY',nativeQualification:'NOT_RUN'};
}
export {runHostReportControls};
