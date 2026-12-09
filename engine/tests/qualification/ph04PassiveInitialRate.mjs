// PH04.7P.5 native passive initial-rate experiment only. No production imports or exports.
import assert from 'node:assert/strict';
import {
  readFileSync,
  readdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-passive-initial-rate-')));
const emit = (label, data) =>
  console.log('PH04_PASSIVE_INITIAL_RATE_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
  const cases=[],observations=[],owned=new Set(),cleanupErrors=[];
  let steps=0,worlds=0;
  const v=(x=0,y=0,z=0)=>({x,y,z}),q=(x=0,y=0,z=0,w=1)=>({x,y,z,w});
  const add=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
  const scale=(a,k)=>v(a.x*k,a.y*k,a.z*k),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
  const norm=a=>Math.hypot(a.x,a.y,a.z),conj=a=>q(-a.x,-a.y,-a.z,a.w);
  const mul=(a,b)=>q(a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,
    a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,
    a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,
    a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z);
  const rotate=(r,p)=>{const t=mul(mul(r,q(p.x,p.y,p.z,0)),conj(r));return v(t.x,t.y,t.z)};
  const finite=a=>Object.values(a).every(Number.isFinite);
  const angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b)/(norm(a)*norm(b)))));
  const rotationAngle=r=>2*Math.acos(Math.min(1,Math.abs(r.w)/Math.hypot(r.x,r.y,r.z,r.w)));
  const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const near=(a,b,t)=>norm(sub(a,b))<=t;
  const h=Math.SQRT1_2,ra=q(0,0,h,h),rb=q(0,h,0,h),pa=v(),pb=v(0,1),anchor=v(0,.5);
  const la=v(.5,0,0),lb=v(0,-.5,0);
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)failures.push({name,error:'assertion failed'});
  }
  function acquire(n){
    const w=new sdk.World(v());owned.add(w);worlds++;
    w.timestep=1/(60*n);w.numSolverIterations=4;w.maxCcdSubsteps=1;
    return w;
  }
  function release(w){
    if(!owned.delete(w))return;
    try{w.free()}catch(e){cleanupErrors.push(String(e))}
  }
  let bodyCreates=0,colliderCreates=0,jointCreates=0;
  const cross=(a,b)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
  const unit=r=>{const n=Math.hypot(r.x,r.y,r.z,r.w);if(!finite(r)||n<.999999||n>1.000001)throw Error('invalid quaternion');return q(r.x/n,r.y/n,r.z/n,r.w/n)};
  const negate=r=>q(-r.x,-r.y,-r.z,-r.w);
  const chord=(a,b)=>Math.min(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z,a.w-b.w),Math.hypot(a.x+b.x,a.y+b.y,a.z+b.z,a.w+b.w));
  const spin=(r,p)=>{const u=v(r.x,r.y,r.z),t=scale(cross(u,p),2);return add(add(p,scale(t,r.w)),cross(u,t))};
  const state=b=>({p:{...b.translation()},r:{...b.rotation()},l:{...b.linvel()},a:{...b.angvel()},com:{...b.worldCom()},f:{...b.userForce()},t:{...b.userTorque()}});
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function frame(s,anchor,r,rotation){return {p:add(s.p,rotation(unit(s.r),anchor)),r:unit(mul(unit(s.r),unit(r)))}}
  function measure(sa,sb,a1,a2,r1,r2,rotation){
    const fa=frame(sa,a1,r1,rotation),fb=frame(sb,a2,r2,rotation),ea=rotation(fa.r,v(1)),eb=rotation(fb.r,v(1)),d=sub(fb.p,fa.p);
    const rel=unit(mul(conj(fa.r),fb.r)),axial=dot(d,ea),transverse=norm(sub(d,scale(ea,axial)));
    const ua=add(sa.l,cross(sa.a,sub(fa.p,sa.com))),ub=add(sb.l,cross(sb.a,sub(fb.p,sb.com)));
    return {fa,fb,ea,eb,rel,axial,transverse,axisChord:norm(sub(eb,ea)),angular:dot(sub(sb.a,sa.a),ea),anchorRate:dot(sub(ub,ua),ea),transport:dot(d,cross(sa.a,ea)),gap:norm(d)};
  }
  function observation(j,a,b,authored){
    const sa=state(a),sb=state(b),a1={...j.anchor1()},a2={...j.anchor2()},r1={...j.frameX1()},r2={...j.frameX2()};
    const x=measure(sa,sb,a1,a2,r1,r2,rotate),y=measure(sa,sb,authored.a1,authored.a2,authored.r1,authored.r2,spin);
    const error=Math.max(norm(sub(x.fa.p,y.fa.p)),norm(sub(x.fb.p,y.fb.p)),chord(x.fa.r,y.fa.r),chord(x.fb.r,y.fb.r),chord(x.rel,y.rel),norm(sub(x.ea,y.ea)),norm(sub(x.eb,y.eb)),...['axial','transverse','axisChord','angular','anchorRate','transport','gap'].map(k=>Math.abs(x[k]-y[k])));
    const finiteState=[sa,sb].every(s=>Object.values(s).every(finite))&&[x.axial,x.transverse,x.axisChord,x.angular,x.anchorRate,x.transport,x.gap,error].every(Number.isFinite);
    return {x,error,finiteState,zeroEffects:[sa,sb].every(s=>norm(s.f)===0&&norm(s.t)===0),sa,sb};
  }
  function fixture(n,kind,variant,direction){
    const readOnly=variant==='off-center',swapped=variant==='swapped',axisSign=variant==='reverse-axis'?-1:1;
    const name=kind+' N='+n+' '+variant+' '+direction,w=acquire(n);
    try{
      const positions=[v(),v(2)],rotations=[unit(ra),unit(direction<0?negate(rb):rb)];
      const target=direction===1?.3:-.2,sign=direction*axisSign*(swapped?-1:1);
      const linear=readOnly?[v(.02*direction),v(-.02*direction)]:[v(),kind==='prismatic'?v(.2*sign):v()];
      const angular=readOnly?[v(0,0,.1*direction),v(0,0,.15*direction)]:[v(),kind==='revolute'?v(.2*sign):v()];
      const bodies=positions.map((p,i)=>{
        const fixed=i===0&&!readOnly,d=fixed?sdk.RigidBodyDesc.fixed():sdk.RigidBodyDesc.dynamic().setCanSleep(false).setLinearDamping(0).setAngularDamping(0).setLinvel(linear[i].x,linear[i].y,linear[i].z).setAngvel(angular[i]);
        const body=w.createRigidBody(d.setTranslation(p.x,p.y,p.z).setRotation(rotations[i]));bodyCreates++;
        if(!fixed){w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(2).setFriction(0).setRestitution(0),body);colliderCreates++;body.recomputeMassPropertiesFromColliders()}
        const s=state(body);
        check(name+' body '+i+' initial descriptor',body.isValid()&&(fixed?body.isFixed()&&body.numColliders()===0:body.isDynamic()&&body.numColliders()===1&&Math.abs(body.mass()-2)<=.00021&&norm(body.localCom())<=1e-6)&&near(s.p,p,1e-6)&&rotationAngle(mul(conj(rotations[i]),s.r))<=1e-3&&near(s.l,linear[i],1e-7)&&near(s.a,angular[i],1e-7)&&norm(s.f)===0&&norm(s.t)===0,s,'authored initial state, no subsequent setters');
        return body;
      });
      const order=swapped?[1,0]:[0,1],first=bodies[order[0]],second=bodies[order[1]];
      const worldAnchor=readOnly?v(1,.5):v(1),common=readOnly?q(0,0,Math.sin(Math.PI/8),Math.cos(Math.PI/8)):axisSign===1?q():q(0,0,1,0);
      // Exact authored inverse body rotation matrices, independent of native frame readback.
      const local=(i,p)=>i===0?v(p.y,-p.x,p.z):v(-p.z,p.y,p.x);
      const a1=local(order[0],sub(worldAnchor,positions[order[0]])),a2=local(order[1],sub(worldAnchor,positions[order[1]]));
      let r1=unit(mul(conj(rotations[order[0]]),common)),r2=unit(mul(conj(rotations[order[1]]),common));
      if(n===2)r1=negate(r1);if(n===4)r2=negate(r2);
      const authored={a1,a2,r1,r2},data=kind==='revolute'?sdk.JointData.revolute(a1,a2,v(1)):sdk.JointData.prismatic(a1,a2,v(1));
      const j=w.createImpulseJoint(data,first,second,true);jointCreates++;
      j.setLocalFrame1(a1,r1);j.setLocalFrame2(a2,r2);j.setContactsEnabled(false);j.setLimits(-.2,.3);
      const topology=()=>w.bodies.len()===2&&w.colliders.len()===(readOnly?2:1)&&w.impulseJoints.len()===1&&w.multibodyJoints.len()===0&&bodies.every(x=>x.isValid())&&j.isValid()&&j.body1().handle===first.handle&&j.body2().handle===second.handle&&j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&!j.contactsEnabled()&&j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6&&Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1;
      const before=bodies.map(state),initial=observation(j,first,second,authored),x=initial.x;
      check(name+' native configuration',topology(),null,'exact registry/settings/association');
      check(name+' initial frame and sign',near(j.anchor1(),a1,1e-6)&&near(j.anchor2(),a2,1e-6)&&chord(unit(j.frameX1()),r1)<=1e-6&&chord(unit(j.frameX2()),r2)<=1e-6&&near(x.fa.p,worldAnchor,1e-6)&&near(x.fb.p,worldAnchor,1e-6)&&chord(x.fa.r,common)<=1e-6&&chord(x.fb.r,common)<=1e-6&&x.gap<=1e-5&&chord(x.fa.r,x.fb.r)<=.00049,x,'authored frame and q/-q equivalence');
      check(name+' initial observation no mutation',initial.finiteState&&initial.zeroEffects&&initial.error<=1e-6&&same(initial,observation(j,first,second,authored))&&same(before,bodies.map(state)),initial,'independent geometry/rates and unchanged native state');
      if(readOnly){
        const expected=-direction*.315/Math.SQRT2,comOnly=-direction*.04/Math.SQRT2;
        check(name+' off-center rate oracle',Math.abs(x.anchorRate-expected)<=1e-6&&Math.abs(x.angular)<=1e-6&&Math.abs(x.transport)<=1e-6&&Math.abs(x.anchorRate-comOnly)>.1,{observed:x.anchorRate,expected,comOnly,angular:x.angular,transport:x.transport},'point velocity with both COM levers');
        observations.push({name,n,kind,variant,direction,initial,expected,comOnly,steps:0});return;
      }
      check(name+' signed initial generalized rate',Math.abs((kind==='revolute'?x.angular:x.anchorRate)-direction*.2)<=1e-6,x,'signed .2 rate');
      let last=null,at15=null,peakError=0,peakAxis=0,peakRotation=0,peakViolation=0,peakObservationError=0,nearest=Infinity,tailMin=Infinity,tailMax=-Infinity,elapsed=0,valid=true,localSteps=0;
      for(let tick=1;tick<=120;tick++)for(let i=1;i<=n;i++){
        const dt=w.timestep;w.step();steps++;localSteps++;elapsed+=dt;
        const o=observation(j,first,second,authored),x=o.x,coordinate=kind==='revolute'?wrap(2*Math.atan2(x.rel.x,x.rel.w)):x.axial;
        if(!o.finiteState||!Number.isFinite(coordinate))throw Error('nonfinite native step');
        const axisError=angle(x.ea,x.eb),rotationError=rotationAngle(x.rel),error=kind==='revolute'?x.gap:x.transverse;
        peakError=Math.max(peakError,error);peakAxis=Math.max(peakAxis,axisError);peakRotation=Math.max(peakRotation,rotationError);peakViolation=Math.max(peakViolation,coordinate-.3,-.2-coordinate,0);peakObservationError=Math.max(peakObservationError,o.error);
        nearest=Math.min(nearest,Math.abs(coordinate-target));
        valid=valid&&o.zeroEffects&&topology()&&same(state(bodies[0]),before[0]);
        last={coordinate,rate:kind==='revolute'?x.angular:x.anchorRate,error,axisError,rotationError,observationError:o.error};
        if(tick>90){tailMin=Math.min(tailMin,coordinate);tailMax=Math.max(tailMax,coordinate)}
        if(tick===15&&i===n)at15=coordinate;
      }
      const result={name,n,kind,variant,direction,initial,at15,last,target,nearest,peakError,peakAxis,peakRotation,peakViolation,peakObservationError,tailMin,tailMax,elapsed,steps:localSteps,valid};observations.push(result);
      const tolerance=kind==='revolute'?.02:.01;
      check(name+' exact passive intervals and fixed survivor',valid&&localSteps===120*n&&Math.abs(elapsed-2)<=120*n*1e-8,result,'one step per interval, no forces or unrelated motion');
      check(name+' early analytic motion',direction*at15>.02&&Math.abs(direction*at15-.05)<=.001,at15,'signed .05 at .25s');
      check(name+' limit reach and excursion',nearest<=tolerance&&peakViolation<=tolerance,{nearest,peakViolation},'reach respective limit without exceeding tolerance');
      check(name+' frame and observation envelope',peakError<=.01&&peakAxis<=.02&&(kind==='revolute'||peakRotation<=.02)&&peakObservationError<=1e-6,{peakError,peakAxis,peakRotation,peakObservationError},'independent finite frames and rates');
    }finally{release(w)}
  }
  const failures=[];
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    const transport=dot(v(0,.1),cross(v(0,0,.2),v(1))),h=1e-5,fd=(.1*Math.sin(.2*h)-.1*Math.sin(-.2*h))/(2*h);
    check('pure displaced anchor transport control',Math.abs(transport-.02)<=1e-12&&Math.abs(fd-transport)<=1e-9,{transport,fd},'nonzero coordinate derivative at zero projected rate');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])for(const direction of [1,-1])for(const variant of ['normal','reverse-axis','swapped','off-center'])attempt(kind+n+direction+variant,()=>fixture(n,kind,variant,direction));
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,bodyCreates,colliderCreates,jointCreates,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}

`;
let browser;
let server;
try {
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  for (const [path, names] of Object.entries({
    'dynamics/rigid_body.d.ts': [
      'setLinvel',
      'setAngvel',
      'setRotation',
      'numColliders',
      'localCom',
      'worldCom',
      'userForce',
      'userTorque',
    ],
    'dynamics/impulse_joint.d.ts': [
      'setLocalFrame1',
      'setLocalFrame2',
      'setLimits',
      'frameX1',
      'frameX2',
      'body1',
      'body2',
      'isValid',
    ],
  })) {
    const declaration = readFileSync(join(dist, path), 'utf8');
    emit('DECLARATIONS', {
      path,
      signatures: declaration
        .split('\n')
        .filter((line) => names.some((name) => line.includes(name + '('))),
    });
    for (const name of names) assert.ok(declaration.includes(name + '('), name + ' missing');
    if (path.includes('rigid_body')) {
      const descriptor = declaration.slice(declaration.indexOf('class RigidBodyDesc'));
      assert.ok(
        /setAngvel\(vel:\s*Vector\):\s*RigidBodyDesc/.test(descriptor),
        'descriptor setAngvel(Vector) missing',
      );
      assert.ok(
        /setLinvel\(x:\s*number,\s*y:\s*number,\s*z:\s*number\)/.test(descriptor),
        'descriptor setLinvel(x,y,z) missing',
      );
    }
  }
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  put('runtime.mjs', runtime);
  const node = await import(pathToFileURL(join(scratch, 'runtime.mjs'))).then((m) => m.run());
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put('browser.mjs', "import {run} from './runtime.mjs';window.result=await run();");
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    build: { target: 'esnext', outDir: 'web', emptyOutDir: false },
  });
  const dir = join(scratch, 'web');
  const routes = new Map([['/', join(dir, 'index.html')]]);
  for (const name of readdirSync(join(dir, 'assets')))
    routes.set('/assets/' + name, join(dir, 'assets', name));
  server = createServer((req, res) => {
    const p = routes.get(req.url);
    if (!p) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'text/javascript' });
    res.end(readFileSync(p));
  });
  await new Promise((ok, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ok);
  });
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const address = 'http://127.0.0.1:' + server.address().port;
  const errors = [],
    external = [];
  await page.route('**/*', (route) => {
    if (
      route
        .request()
        .url()
        .startsWith(address + '/')
    )
      return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(address + '/');
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
  const web = await page.evaluate(() => window.result);
  emit('BROWSER', { browser: browser.version(), result: web, errors, external });
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  for (const result of [node, web]) {
    assert.equal(result.steps, 10080);
    assert.equal(result.worlds, 48);
    assert.equal(result.bodyCreates, 96);
    assert.equal(result.colliderCreates, 60);
    assert.equal(result.jointCreates, 48);
    assert.equal(result.observations.length, 48);
    assert.deepEqual(result.cleanup, { ownedRemaining: 0, errors: [] });
  }
  assert.deepEqual(
    web.cases.map((c) => c.pass),
    node.cases.map((c) => c.pass),
  );
  emit('DISPOSITION', {
    status: node.status === 'PASS' && web.status === 'PASS' ? 'PASS' : 'FAIL',
    scope: 'PH04_7P5_NATIVE_INITIAL_RATE_AND_OBSERVATION_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
