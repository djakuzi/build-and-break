// PH04.2B independent joint frame experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-joint-frames-')));
const emit = (label, data) =>
  console.log('PH04_JOINT_FRAMES_' + label + ' ' + JSON.stringify(data));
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
  function bodies(w,swapped){
    const makeA=()=>w.createRigidBody(sdk.RigidBodyDesc.fixed().setTranslation(pa.x,pa.y,pa.z).setRotation(ra));
    const makeB=()=>{
      const b=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(pb.x,pb.y,pb.z).setRotation(rb)
        .setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
      w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(2).setFriction(0).setRestitution(0),b);
      b.recomputeMassPropertiesFromColliders();return b;
    };
    let a,b;
    if(swapped){b=makeB();a=makeA()}else{a=makeA();b=makeB()}
    return {a,b,first:swapped?b:a,second:swapped?a:b};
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
  function identity(j,w,first,second,kind,name){
    check(name+' native endpoints',j.isValid()&&j.body1().handle===first.handle&&j.body2().handle===second.handle&&
      j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&w.impulseJoints.len()===1,
      {valid:j.isValid(),type:j.type(),count:w.impulseJoints.len()},'typed valid joint with exact endpoints');
  }
  function fixture(n,kind,variant,direction){
    const name=kind+' N='+n+' '+variant+' '+direction;
    const w=acquire(n);
    try{
      const swapped=variant==='swapped',axisSign=variant==='reverse-axis'?-1:1;
      const {b,first,second}=bodies(w,swapped);
      const a1=swapped?lb:la,a2=swapped?la:lb;
      const common=axisSign===1?q():q(0,0,1,0);
      const local1=mul(conj(swapped?rb:ra),common),local2=mul(conj(swapped?ra:rb),common);
      const j=w.createImpulseJoint(constructors(kind,a1,a2),first,second,true);
      identity(j,w,first,second,kind,name);
      j.setLocalFrame1(a1,local1);j.setLocalFrame2(a2,local2);
      j.setContactsEnabled(false);j.setLimits(-.2,.3);
      check(name+' exact configuration',!j.contactsEnabled()&&j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6&&
        Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&Math.abs(b.mass()-2)<=.00021,
        {dt:w.timestep,mass:b.mass(),limits:[j.limitsMin(),j.limitsMax()]},'fixed fixture configuration');
      const initial=sample(j,first,second,kind);
      observations.push({name,phase:'initial',initial});
      check(name+' independent frame reconstruction',near(j.anchor1(),a1,1e-6)&&near(j.anchor2(),a2,1e-6)&&
        near(initial.anchor1,anchor,1e-6)&&near(initial.anchor2,anchor,1e-6)&&near(initial.axis1,v(axisSign),1e-6)&&near(initial.axis2,v(axisSign),1e-6)&&
        Math.abs(initial.coordinate)<=1e-6&&initial.rotationError<=1e-3,initial,'world anchors coincide and full frames agree');
      const sign=direction*axisSign*(swapped?-1:1);
      if(kind==='revolute'){b.addTorque(v(2*sign),true);b.addForce(v(0,1),true)}
      else{b.addForce(v(4*sign,0,1),true);b.addTorque(v(0,1),true)}
      let peakError=0,peakAxis=0,peakRotation=0,peakCoordinate=0,settled=0,at15=null,last=null;
      const target=direction===1?.3:-.2;
      for(let tick=1;tick<=120;tick++){
        for(let i=0;i<n;i++){
          w.step();steps++;
          const x=sample(j,first,second,kind);
          if(![x.coordinate,x.error,x.axisError,x.rotationError].every(Number.isFinite)||!finite(b.linvel())||!finite(b.angvel())||!finite(b.translation())||!finite(b.rotation()))
            throw Error(name+' nonfinite native state');
          peakError=Math.max(peakError,x.error);peakAxis=Math.max(peakAxis,x.axisError);peakRotation=Math.max(peakRotation,x.rotationError);
          peakCoordinate=Math.max(peakCoordinate,Math.abs(x.coordinate));
          if(tick>90)settled=Math.max(settled,Math.abs(x.coordinate-target));
          last=x;
        }
        if(tick===15)at15=last.coordinate;
      }
      const observed={at15,last,peakError,peakAxis,peakRotation,peakCoordinate,settled,target,steps:120*n};
      observations.push({name,phase:'motion',...observed});
      check(name+' direction',at15*direction>.02,at15,'signed movement >.02');
      check(name+' anchor/transverse envelope',peakError<=.01,peakError,.01);
      check(name+' axis/frame envelope',peakAxis<=.02&&(kind==='revolute'||peakRotation<=.02),{peakAxis,peakRotation},.02);
      check(name+' transient bounded',peakCoordinate<=1,peakCoordinate,1);
      check(name+' settled limit',settled<=(kind==='revolute'?.02:.01),settled,kind==='revolute'?.02:.01);
      w.removeImpulseJoint(j,true);
      check(name+' removal',!j.isValid()&&w.impulseJoints.len()===0&&w.bodies.len()===2,
        {valid:j.isValid(),joints:w.impulseJoints.len(),bodies:w.bodies.len()},'joint removed, bodies retained');
    }finally{release(w)}
  }
  function constructorControl(n,kind,independent){
    const name=kind+' N='+n+' '+(independent?'independent-axes-constructor':'shared-axis-negative');
    const w=acquire(n);
    try{
      const {first,second}=bodies(w,false);
      const desc=independent?sdk.JointData.revoluteWithAxes(la,lb,v(0,-1),v(0,0,1)):constructors(kind,la,lb);
      const j=w.createImpulseJoint(desc,first,second,true);
      identity(j,w,first,second,kind,name);
      const x=sample(j,first,second,kind);
      observations.push({name,phase:'constructor-only',sample:x});
      check(name+' anchor coincidence',near(x.anchor1,anchor,1e-6)&&near(x.anchor2,anchor,1e-6),x,'coincident world anchors');
      check(name+' axis control',independent?near(x.axis1,v(1),1e-6)&&near(x.axis2,v(1),1e-6):x.axisError>1,x,
        independent?'both axes +X':'misalignment >1 rad');
    }finally{release(w)}
  }
  const failures=[];
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    check('oracle roundtrip',near(add(pa,rotate(ra,la)),anchor,1e-6)&&near(add(pb,rotate(rb,lb)),anchor,1e-6)&&
      near(rotate(ra,v(0,-1)),v(1),1e-6)&&near(rotate(rb,v(0,0,1)),v(1),1e-6),null,'independent anchors and axes');
    for(const n of [1,2,4]){
      attempt('constructor independent '+n,()=>constructorControl(n,'revolute',true));
      for(const kind of ['revolute','prismatic']){
        attempt('shared axis negative '+kind+n,()=>constructorControl(n,kind,false));
        for(const variant of ['normal','reverse-axis','swapped'])
          for(const direction of [1,-1])attempt(kind+n+variant+direction,()=>fixture(n,kind,variant,direction));
      }
    }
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
  for (const name of [
    'revoluteWithAxes',
    'setLocalFrame1',
    'setLocalFrame2',
    'setLimits',
    'frameX1',
    'frameX2',
  ])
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
  assert.equal(node.steps, 2 * 3 * 2 * (1 + 2 + 4) * 120);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 45);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_2B_INDEPENDENT_FRAMES_PASSIVE_MOTION_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
