// PH04.5A long duration stability experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-stability-sweep-')));
const emit = (label, data) =>
  console.log('PH04_STABILITY_SWEEP_' + label + ' ' + JSON.stringify(data));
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
    if(!condition)throw Error(name);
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
  function frame(body,localAnchor,localRotation){
    const r=body.rotation(),p=body.translation();
    if(!finite(r)||!finite(p)||!finite(localAnchor)||!finite(localRotation))throw Error('Nonfinite frame');
    return {p:add(p,rotate(r,localAnchor)),r:mul(r,localRotation)};
  }
  function sample(j,first,second,kind){
    const f1=frame(first,j.anchor1(),j.frameX1()),f2=frame(second,j.anchor2(),j.frameX2());
    const axis1=rotate(f1.r,v(1)),axis2=rotate(f2.r,v(1)),delta=sub(f2.p,f1.p);
    const rel=mul(conj(f1.r),f2.r);
    const coordinate=kind==='revolute'?wrap(2*Math.atan2(rel.x,rel.w)):dot(delta,axis1);
    const error=kind==='revolute'?norm(delta):norm(sub(delta,scale(axis1,coordinate)));
    return {coordinate,error,axisError:angle(axis1,axis2),rotationError:rotationAngle(rel),axis1,axis2,
      anchor1:f1.p,anchor2:f2.p,relativeRotation:rel};
  }
  function constructors(kind,a1,a2){
    return kind==='revolute'?sdk.JointData.revolute(a1,a2,v(1)):sdk.JointData.prismatic(a1,a2,v(1));
  }
  function fixture(n,kind,ratio,L,supported,negativeControl=false){
    const name=kind+' N='+n+' ratio='+ratio+' L='+L+' '+(supported?'supported':'free')+(negativeControl?' insufficient-reversal-control':'');
    const w=acquire(n),exploratory=ratio===100;
    try{
      function body(rotation,position,density,fixed){
        const desc=(fixed?sdk.RigidBodyDesc.fixed():sdk.RigidBodyDesc.dynamic()).setRotation(rotation)
          .setTranslation(position.x,position.y,position.z);
        if(!fixed)desc.setCanSleep(false).setLinearDamping(0).setAngularDamping(0);
        const b=w.createRigidBody(desc);
        if(!fixed){
          w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(density).setFriction(0).setRestitution(0),b);
          b.recomputeMassPropertiesFromColliders();
        }
        return b;
      }
      const a=body(ra,v(),2,supported),b=body(rb,v(0,L),2*ratio,false);
      const localA=v(),localB=v(0,-L);
      const j=w.createImpulseJoint(constructors(kind,localA,localB),a,b,true);
      j.setLocalFrame1(localA,conj(ra));j.setLocalFrame2(localB,conj(rb));j.setContactsEnabled(false);j.setLimits(-.2,.3);
      const initial=sample(j,a,b,kind);
      check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&
        Math.abs(b.mass()-2*ratio)<=1e-5+1e-4*2*ratio&&(supported||Math.abs(a.mass()-2)<=.00021)&&
        w.bodies.len()===2&&w.colliders.len()===(supported?1:2)&&w.impulseJoints.len()===1&&
        j.isValid()&&j.body1().handle===a.handle&&j.body2().handle===b.handle&&
        j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&
        !j.contactsEnabled()&&j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6,
        {dt:w.timestep,massB:b.mass(),massA:supported?null:a.mass(),count:w.impulseJoints.len()},'frozen settings');
      check(name+' initial frames',near(initial.anchor1,v(),1e-6)&&near(initial.anchor2,v(),1e-6)&&
        near(initial.axis1,v(1),1e-6)&&near(initial.axis2,v(1),1e-6)&&Math.abs(initial.coordinate)<=1e-6&&initial.rotationError<=1e-3,
        initial,'independent aligned frames');
      const baseline=kind==='revolute'&&ratio===1&&L===1&&supported;
      let effectCount=0,reversalMoment=null;
      function effects(sign){
        for(const [body,direction] of [[a,-1],[b,1]]){
          if(body===a&&supported)continue;
          body.resetForces(false);body.resetTorques(false);
          const force=kind==='revolute'?v(0,0,direction):v(3*sign*direction,0,direction);
          const magnitude=baseline&&!negativeControl&&sign<0?2:.5;
          const torque=kind==='revolute'?v(magnitude*sign*direction):v();
          body.addForce(force,true);body.addTorque(torque,true);
          if(!near(body.userForce(),force,1e-6)||!near(body.userTorque(),torque,1e-6))throw Error('Effect readback');
        }
        effectCount++;
      }
      const empty=()=>({anchor:0,axis:0,rotation:0,coordinate:0,violation:0,center:0,linearRate:0,angularRate:0,momentum:0,comDrift:0});
      const peak=empty(),first=empty(),tail=empty();
      const com0=scale(add(a.translation(),scale(b.translation(),ratio)),1/(1+ratio));
      let q300=null,last=null,completed=0;
      effects(1);
      for(let tick=1;tick<=600;tick++){
        if(tick===301){
          effects(-1);
          if(baseline){
            const offset=sub(b.translation(),sample(j,a,b,kind).anchor1);
            const force=b.userForce(),torque=b.userTorque();
            reversalMoment=offset.y*force.z-offset.z*force.y+torque.x;
            check(name+' independent reversal moment',negativeControl?reversalMoment>.4:reversalMoment<-.9,
              reversalMoment,negativeControl?'positive net pivot moment':'negative net pivot moment');
          }
        }
        for(let i=0;i<n;i++){
          w.step();steps++;completed++;
          const x=sample(j,a,b,kind),ap=a.translation(),bp=b.translation(),al=a.linvel(),bl=b.linvel(),aa=a.angvel(),ba=b.angvel();
          if(![ap,bp,al,bl,aa,ba,a.rotation(),b.rotation()].every(finite))throw Error(name+' nonfinite body');
          const m=supported?0:norm(add(scale(al,2),scale(bl,2*ratio)));
          const comDrift=supported?0:norm(sub(scale(add(ap,scale(bp,ratio)),1/(1+ratio)),com0));
          const value={anchor:x.error,axis:x.axisError,rotation:x.rotationError,coordinate:Math.abs(x.coordinate),
            violation:Math.max(x.coordinate-.3,-.2-x.coordinate,0),center:Math.max(norm(ap),norm(bp)),
            linearRate:Math.max(norm(al),norm(bl)),angularRate:Math.max(norm(aa),norm(ba)),momentum:m,comDrift};
          if(!Object.values(value).every(Number.isFinite)||value.center>L+20||value.linearRate>20||value.angularRate>20)
            throw Error(name+' unsafe runaway '+JSON.stringify(value));
          for(const k of Object.keys(value)){
            peak[k]=Math.max(peak[k],value[k]);
            if(tick<=300)first[k]=Math.max(first[k],value[k]);
            if(tick>=541)tail[k]=Math.max(tail[k],value[k]);
          }
          last=x;
        }
        if(tick===300)q300=last.coordinate;
      }
      const envelope={anchor:peak.anchor<=.01,axis:peak.axis<=.02,
        lockedRotation:kind==='revolute'||peak.rotation<=.02,coordinate:peak.coordinate<=1,
        settledLimit:tail.violation<=(kind==='revolute'?.02:.01),momentum:supported||peak.momentum<=.01,
        baselineMotion:!(L===1&&ratio===1&&supported)||(q300>.02&&(negativeControl?Math.abs(last.coordinate-q300)<=.02:last.coordinate<q300-.02))};
      const envelopePass=Object.values(envelope).every(Boolean);
      observations.push({name,n,kind,ratio,L,supported,exploratory,negativeControl,reversalMoment,completed,peak,first,tail,q300,finalCoordinate:last.coordinate,
        envelope,envelopePass,effectCount});
      check(name+' exact completion',completed===600*n&&effectCount===2&&j.isValid()&&w.bodies.len()===2&&w.impulseJoints.len()===1&&w.colliders.len()===(supported?1:2),
        {completed,effectCount},'exact steps, topology and effects');
      if(!exploratory)check(name+(negativeControl?' insufficient-reversal control envelope':' mandatory stability envelope'),envelopePass,{peak,tail,envelope,q300,finalCoordinate:last.coordinate},'all declared thresholds');
      else check(name+' exploratory completion',true,{envelopePass,envelope},'report same envelope without mandatory promotion');
    }finally{release(w)}
  }
  const failures=[];
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])for(const ratio of [1,10,100])
      for(const L of [1,3,5])for(const supported of [true,false])
        attempt(kind+n+ratio+L+supported,()=>fixture(n,kind,ratio,L,supported));
    for(const n of [1,2,4])attempt('insufficient-reversal-control '+n,()=>fixture(n,'revolute',1,1,true,true));
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,
    cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}
`;
let browser;
let server;
try {
  const declaration = readFileSync(
    join(root, 'node_modules/@dimforge/rapier3d-compat/dist/dynamics/impulse_joint.d.ts'),
    'utf8',
  );
  for (const name of ['setLocalFrame1', 'setLocalFrame2', 'setLimits', 'setContactsEnabled'])
    assert.ok(declaration.includes(name + '('), name + ' missing installed declaration');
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
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.equal(node.steps, (2 * 3 * 3 * 2 + 1) * (1 + 2 + 4) * 600);
  assert.equal(web.steps, node.steps);
  assert.deepEqual(
    web.observations.map((x) => [x.name, x.exploratory, x.negativeControl, x.envelopePass]),
    node.observations.map((x) => [x.name, x.exploratory, x.negativeControl, x.envelopePass]),
  );
  assert.equal(node.worlds, 111);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_5A_LONG_DURATION_STABILITY_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
