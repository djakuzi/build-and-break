// PH04.6F.2 qualification-only sampled kinematic reference; no SDK or production imports.
// Historical sources: 23e5dcb4bf036902ebd1618f1a41d5f135dc6a86,
// ph04-loop-ccd-plan.md and ph04-ccd-mixed-world-plan.md.
// Not a native runner, event/impulse oracle, approved tuning, or execution lease.
const R = 0.1, halfWidth = 0.025, contact = -(R + halfWidth);
const mass = 2 * 4 * Math.PI * R ** 3 / 3, inertia = 0.4 * mass * R ** 2;
const modes = ['none', 'A-only', 'A-only-later', 'both-tie', 'both-later'];
const nearFlight = (a,b) => Math.abs(a-b) <= 1e-4 + 1e-3*Math.abs(b);
const finiteArray = (a,n) => Array.isArray(a) && a.length===n && Array.from(a).every(Number.isFinite);
const vec = a => finiteArray(a,3);
const finiteQuat = a => finiteArray(a,4);
const norm = a => Math.hypot(...a);
const row = (id,y,start,enabled) => ({id,y,start,enabled});
function buildPlan() {
  const cases = [];
  for (const n of [1,2,4]) {
    for (const mode of ['fast-enabled','fast-disabled','slow-disabled']) {
      cases.push({key:'single/'+n+'/'+mode,kind:'single',n,sign:1,mode,
        ticks:mode==='slow-disabled'?30:6,speed:mode==='slow-disabled'?3:360,
        insertion:['A'],rows:[row('A',0,-0.5,mode==='fast-enabled')]});
    }
    for (const sign of [1,-1]) for (const mode of modes) for (const reverse of [false,true]) {
      cases.push({key:'mixed/'+n+'/'+sign+'/'+mode+'/'+(reverse?'reverse':'forward'),
        kind:'mixed',n,sign,mode,ticks:6,speed:360,
        insertion:reverse?['C','B','A']:['A','B','C'],
        rows:[row('A',-1,-0.5,mode!=='none'),
              row('B',1,mode.endsWith('later')?-1:-0.5,mode.startsWith('both')),
              row('C',3,-0.5,false)]});
    }
  }
  return cases;
}
// Positive analytic approach time, not an observed SDK sweep fraction or callback.
function geometricToi(start,speed) {
  if (!Number.isFinite(start)||!Number.isFinite(speed)||start>=contact||speed<=0)
    throw Error('invalid analytic approach');
  return (contact-start)/speed;
}
// Consumes already copied samples. Index and requested dt must agree; the SDK's
// internal time/update status is NOT established by the requested dt field.
function inspectKinematics(key,samples) {
  const f = buildPlan().find(q=>q.key===key);
  if (!f || !Array.isArray(samples) || samples.length!==f.ticks*f.n)
    throw Error('case/step inventory');
  const dt=1/(60*f.n), histories=new Map(f.rows.map(r=>[r.id,[]]));
  const checks=[];
  const check=(name,pass)=>checks.push({name,pass:!!pass});
  let elapsed=0;
  for (let i=0;i<samples.length;i++) {
    const s=samples[i];
    if (!s || s.step!==i+1 || !Number.isFinite(s.requestedDt) ||
        s.requestedDt<=0 || Math.abs(s.requestedDt-dt)>1e-8 ||
        !Array.isArray(s.bodies) || s.bodies.length!==f.rows.length)
      throw Error('sample inventory');
    elapsed+=s.requestedDt;
    const ids=new Set();
    for (const b of s.bodies) {
      if (!b || !histories.has(b.id) || ids.has(b.id) ||
          !vec(b.p)||!vec(b.v)||!vec(b.omega)||!finiteQuat(b.q))
        throw Error('body identity/finite state');
      ids.add(b.id);
      histories.get(b.id).push({x:f.sign*b.p[0],vx:f.sign*b.v[0],
        y:b.p[1],z:b.p[2],vy:b.v[1],vz:b.v[2],angular:norm(b.omega),
        K:0.5*mass*norm(b.v)**2+0.5*inertia*norm(b.omega)**2,time:(i+1)*dt});
    }
  }
  check('requested-time-accounting',Math.abs(elapsed-f.ticks/60)<=samples.length*1e-8);
  const K0=0.5*mass*f.speed**2, summaries=[];
  for(const r of f.rows) {
    const a=histories.get(r.id),last=a.at(-1),peakX=Math.max(r.start,...a.map(x=>x.x));
    const crossed=a.some(x=>x.x> -contact);
    const flight=a.every(x=>nearFlight(x.x,r.start+f.speed*x.time)&&nearFlight(x.vx,f.speed));
    const stop=Math.abs(last.x-contact)<=0.02&&Math.abs(last.vx)<=0.02;
    const approachLimit=f.mode==='slow-disabled'?-0.105:-0.115;
    const strictResponse=peakX<=approachLimit&&stop&&!crossed;
    const selectivity=f.kind==='mixed'&&r.id==='B'&&f.mode.startsWith('A-only');
    if(r.enabled||f.mode==='slow-disabled') check(r.id+'/sampled-response',strictResponse);
    else if(selectivity) check(r.id+'/strict-selectivity-hypothesis',flight);
    else check(r.id+'/free-flight',flight);
    if(f.mode==='fast-disabled') check(r.id+'/first-sample-tunnels',a[0].x> -contact);
    if(f.kind==='mixed') {
      check(r.id+'/transverse-angular-envelope',a.every(x=>
        Math.max(Math.abs(x.y-r.y),Math.abs(x.z),Math.abs(x.vy),Math.abs(x.vz))<=0.001&&x.angular<=0.02));
      check(r.id+'/energy-envelope',a.every(x=>Number.isFinite(x.K)&&x.K<=K0+1e-4+1e-3*K0));
      if(r.enabled) check(r.id+'/final-energy',last.K<=1e-4);
    }
    // A crossed body is NOT assigned a geometric penetration depth from x alone.
    // Even approach-side excess is a sampled plane measure, not continuous max overlap.
    summaries.push({id:r.id,peakX,crossed,flight,strictResponse,
      sampledApproachExcess:r.id==='C'||crossed?null:Math.max(0,peakX-contact),
      finalX:last.x,finalV:last.vx,analyticToi:r.id==='C'?null:geometricToi(r.start,f.speed)});
  }
  return {status:checks.every(x=>x.pass)?'KINEMATIC_PASS':'KINEMATIC_FAIL',
    key,checks,summaries,contactEvidence:'NOT_RUN',nativeUpdateStatus:'UNOBSERVED',
    nativeQualification:'NOT_RUN'};
}
// Authored ideal observations only. Never used to claim actual CCD response.
function ideal(f) {
  return Array.from({length:f.ticks*f.n},(_,i)=>{
    const t=(i+1)/(60*f.n);
    return {step:i+1,requestedDt:1/(60*f.n),bodies:f.rows.map(r=>{
      const x=r.start+f.speed*t;
      const stopped=(r.enabled||f.mode==='slow-disabled')&&x>=contact;
      return {id:r.id,p:[f.sign*(stopped?contact:x),r.y,0],
        v:[f.sign*(stopped?0:f.speed),0,0],omega:[0,0,0],q:[0,0,0,1]};
    })};
  });
}
function runReferenceControls() {
  const cases=buildPlan(),checks=[];
  const check=(name,ok)=>{checks.push({name,pass:!!ok});if(!ok)throw Error(name);};
  check('matrix-count',cases.length===69&&cases.filter(x=>x.kind==='single').length===9&&cases.filter(x=>x.kind==='mixed').length===60);
  check('unique-keys',new Set(cases.map(x=>x.key)).size===69);
  check('two-runtime-proposed-count',2*cases.length===138);
  check('nominal-step-denominator',cases.reduce((a,x)=>a+x.ticks*x.n,0)===1134);
  check('analytic-tie',Math.abs(geometricToi(-0.5,360)-0.0010416666666666667)<1e-15);
  check('analytic-later',Math.abs(geometricToi(-1,360)-0.0024305555555555556)<1e-15);
  check('analytic-distinct',Math.abs(geometricToi(-1,360)-geometricToi(-0.5,360)-0.5/360)<1e-15);
  for(const f of cases) {
    const q=inspectKinematics(f.key,ideal(f));
    check('ideal/'+f.key,q.status==='KINEMATIC_PASS'&&q.nativeQualification==='NOT_RUN');
  }
  const f=cases.find(x=>x.key==='mixed/1/1/A-only/forward');
  function mutation(name,fn,predicate) {
    const a=ideal(f); fn(a); let result; try{result=inspectKinematics(f.key,a);}catch(e){result=e;}
    check(name,predicate(result));
  }
  const fail=r=>r.status==='KINEMATIC_FAIL', reject=r=>r instanceof Error;
  mutation('crossing-even-if-final-stop',a=>{a[0].bodies[0].p[0]=1;},r=>fail(r)&&r.summaries[0].crossed&&r.summaries[0].sampledApproachExcess===null);
  mutation('penetration-above-original-limit',a=>{a[0].bodies[0].p[0]=-0.114;},fail);
  mutation('final-position-outside',a=>{a.at(-1).bodies[0].p[0]=-0.15;},fail);
  mutation('final-rate-above-original-limit',a=>{a.at(-1).bodies[0].v[0]=0.021;},fail);
  mutation('incidental-disabled-B-stop',a=>{for(const s of a){s.bodies[1].p[0]=contact;s.bodies[1].v[0]=0;}},r=>fail(r)&&r.checks.some(c=>c.name==='B/strict-selectivity-hypothesis'&&!c.pass));
  mutation('free-C-deviation',a=>{a[1].bodies[2].p[0]=0;},fail);
  mutation('transverse-drift',a=>{a[0].bodies[0].p[1]+=.002;},fail);
  mutation('energy-growth',a=>{a[0].bodies[0].v[0]=400;},fail);
  mutation('angular-rate',a=>{a[0].bodies[0].omega=[0,.03,0];},fail);
  mutation('missing-step',a=>{a.pop();},reject);
  mutation('duplicate-step',a=>{a[1].step=1;},reject);
  mutation('wrong-dt',a=>{a[0].requestedDt=1/30;},reject);
  mutation('foreign-id',a=>{a[0].bodies[0].id='foreign';},reject);
  mutation('duplicate-body',a=>{a[0].bodies[0].id='B';},reject);
  mutation('nonfinite-position',a=>{a[0].bodies[0].p[0]=Infinity;},reject);
  mutation('nonfinite-rotation',a=>{a[0].bodies[0].q[0]=NaN;},reject);
  mutation('sparse-vector',a=>{delete a[0].bodies[0].p[1];},reject);
  mutation('sparse-quaternion',a=>{delete a[0].bodies[0].q[1];},reject);
  const mirrored=cases.find(x=>x.key==='mixed/4/-1/both-later/reverse');
  const mirroredTrace=ideal(mirrored); mirroredTrace[0].bodies[0].p[0]=-1;
  check('mirrored-sign-crossing',inspectKinematics(mirrored.key,mirroredTrace).status==='KINEMATIC_FAIL');
  return {status:'PASS',checks,scope:'AUTHORED_REFERENCE_ONLY',nativeQualification:'NOT_RUN'};
}
export {buildPlan,geometricToi,inspectKinematics,runReferenceControls};
