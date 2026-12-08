// PH04.6B discrete actuator impulse calibration experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-impulse-calibration-')));
const emit = (label, data) =>
  console.log('PH04_IMPULSE_CALIBRATION_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
  const cases=[],observations=[],failures=[],owned=new Set(),cleanupErrors=[];
  let steps=0,worlds=0;
  const v=(x=0,y=0,z=0)=>({x,y,z}),q=(x=0,y=0,z=0,w=1)=>({x,y,z,w});
  const h=Math.SQRT1_2,ra=q(0,0,h,h),rb=q(0,h,0,h);
  const conj=a=>q(-a.x,-a.y,-a.z,a.w);
  const mul=(a,b)=>q(a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,
    a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,
    a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,
    a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z);
  const finite=a=>Object.values(a).every(Number.isFinite);
  const norm=a=>Math.hypot(a.x,a.y,a.z);
  const close=(a,b)=>Math.abs(a-b)<=1e-4+1e-3*Math.abs(b);
  const effortClose=(a,b,cap)=>Math.abs(a-b)<=.002+.01*cap;
  const rotationError=r=>2*Math.acos(Math.min(1,Math.abs(r.w)/Math.hypot(r.x,r.y,r.z,r.w)));
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function acquire(n,k){
    const w=new sdk.World(v());owned.add(w);worlds++;
    w.timestep=1/(60*n);w.numSolverIterations=k;w.maxCcdSubsteps=1;
    return w;
  }
  function release(w){
    if(!owned.delete(w))return;
    try{w.free()}catch(e){cleanupErrors.push(String(e))}
  }
  function create(w,kind,pair,name,n,k){
    function body(rotation,dynamic){
      const d=(dynamic?sdk.RigidBodyDesc.dynamic():sdk.RigidBodyDesc.fixed()).setRotation(rotation);
      if(dynamic)d.setCanSleep(false).setLinearDamping(0).setAngularDamping(0);
      const b=w.createRigidBody(d);
      if(dynamic){
        w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(2).setFriction(0).setRestitution(0),b);
        b.recomputeMassPropertiesFromColliders();
      }
      return b;
    }
    const a=body(ra,pair),b=body(rb,true);
    const d=kind==='revolute'?sdk.JointData.revolute(v(),v(),v(1)):sdk.JointData.prismatic(v(),v(),v(1));
    const j=w.createImpulseJoint(d,a,b,true);
    j.setLocalFrame1(v(),conj(ra));j.setLocalFrame2(v(),conj(rb));j.setContactsEnabled(false);
    const inertia=b.principalInertia();
    check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===k&&w.maxCcdSubsteps===1&&
      close(b.mass(),2)&&[inertia.x,inertia.y,inertia.z].every(x=>close(x,1/3))&&(!pair||close(a.mass(),2)),
      {mass:b.mass(),inertia,dt:w.timestep},'analytic cube and fixed settings');
    check(name+' identity and frames',j.isValid()&&j.body1().handle===a.handle&&j.body2().handle===b.handle&&
      j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&
      w.impulseJoints.len()===1&&!j.contactsEnabled()&&!j.limitsEnabled()&&
      norm(j.anchor1())<=1e-6&&norm(j.anchor2())<=1e-6&&
      rotationError(mul(a.rotation(),j.frameX1()))<=1e-3&&rotationError(mul(b.rotation(),j.frameX2()))<=1e-3,
      {type:j.type(),count:w.impulseJoints.len()},'correct independent centered joint without limits');
    return {a,b,j};
  }
  function rate(b,kind){return kind==='revolute'?b.angvel().x:b.linvel().x}
  function relativeCoordinate(a,b,kind){
    if(kind==='prismatic')return b.translation().x-a.translation().x;
    const ar=mul(a.rotation(),conj(ra)),br=mul(b.rotation(),conj(rb));
    const r=mul(conj(ar),br);
    const theta=2*Math.atan2(r.x,r.w);
    return Math.atan2(Math.sin(theta),Math.cos(theta));
  }
  function transverse(b,kind){
    const l=b.linvel(),a=b.angvel();
    if(!finite(l)||!finite(a)||!finite(b.translation())||!finite(b.rotation()))throw Error('Nonfinite body state');
    return kind==='revolute'?Math.max(norm(l),Math.hypot(a.y,a.z)):Math.max(norm(a),Math.hypot(l.y,l.z));
  }
  function apply(b,kind,value){
    if(kind==='revolute')b.applyTorqueImpulse(v(value),true);
    else b.applyImpulse(v(value),true);
  }
  function state(b){return {p:b.translation(),q:b.rotation(),v:b.linvel(),w:b.angvel(),mass:b.mass(),inertia:b.principalInertia(),
    force:b.userForce(),torque:b.userTorque()}}
  const same=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);
  const sum=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z);
  const scale=(a,k)=>v(a.x*k,a.y*k,a.z*k);
  const diff=(a,b)=>sum(a,scale(b,-1));
  const energy=states=>states.reduce((total,x)=>total+.5*2*norm(x.v)**2+.5*(1/3)*norm(x.w)**2,0);
  const momentum=states=>({linear:scale(sum(states[0].v,states[1].v),2),angular:scale(sum(states[0].w,states[1].w),1/3)});
  function signedWork(r,j,H){
    const slope=H*j,zero=slope===0?Infinity:-r/slope,times=zero>0&&zero<1?[0,zero,1]:[0,1];
    let positive=0,negative=0;
    for(let i=1;i<times.length;i++){
      const lo=times[i-1],hi=times[i],w=j*(r*(hi-lo)+.5*slope*(hi*hi-lo*lo));
      positive+=Math.max(0,w);negative+=Math.max(0,-w);
    }
    const r1=r+slope,k0=r*r/(2*H),k1=r1*r1/(2*H);
    const minimum=zero>0&&zero<1?0:Math.min(k0,k1);
    return {positive,negative,net:j*r+.5*H*j*j,bound:Math.abs(j)*(Math.abs(r)+H*Math.abs(j)),
      refPositive:k1-minimum,refNegative:k0-minimum,crossing:times.length===3};
  }
  function fixture(n,kind,sign,mode){
    const name=kind+' N='+n+' sign='+sign+' '+mode,w=acquire(n,4);
    try{
      const {a,b,j}=create(w,kind,true,name,n,4);
      const H=kind==='revolute'?6:1,M=kind==='revolute'?1/3:2,U=kind==='revolute'?.5:3,dt=w.timestep,J=U*dt;
      const initial=mode==='crossing'?-sign*H*J/2:mode==='rest'?0:mode==='backdrive'?-sign*.4:sign*.4;
      const impulse=mode==='zero'?0:sign*J;
      const set=(b,r)=>kind==='revolute'?b.setAngvel(v(r),true):b.setLinvel(v(r),true);
      set(a,-initial/2);set(b,initial/2);
      let pairs=0,completed=0,peakEnergyError=0,peakRateError=0,peakStepEnergyError=0;
      const samples=[];
      for(let index=1;index<=n;index++){
        const before=[state(a),state(b)],r0=rate(b,kind)-rate(a,kind),q0=relativeCoordinate(a,b,kind);
        check(name+' pre-effect mass and finite state '+index,before.every(x=>[x.p,x.q,x.v,x.w,x.inertia,x.force,x.torque].every(finite)&&
          Math.abs(x.mass-2)<=.00021&&Object.values(x.inertia).every(I=>Math.abs(I-1/3)<=1e-5+1e-3/3)&&norm(x.force)===0&&norm(x.torque)===0),
          before,'independent centered isotropic mass and no continuous effect');
        const oracle=signedWork(r0,impulse,H),m0=momentum(before),k0=energy(before);
        apply(a,kind,-impulse);apply(b,kind,impulse);pairs++;
        const after=[state(a),state(b)],r1=rate(b,kind)-rate(a,kind),m1=momentum(after),k1=energy(after);
        const deltaK=k1-k0,ra0=kind==='revolute'?before[0].w.x:before[0].v.x,rb0=kind==='revolute'?before[1].w.x:before[1].v.x;
        peakEnergyError=Math.max(peakEnergyError,Math.abs(deltaK-oracle.net));
        peakRateError=Math.max(peakRateError,Math.abs(r1-(r0+H*impulse)));
        check(name+' instantaneous paired effect '+index,after.every((x,i)=>[x.p,x.q,x.v,x.w,x.force,x.torque].every(finite)&&
          same(x.p,before[i].p)&&same(x.q,before[i].q)&&norm(x.force)===0&&norm(x.torque)===0)&&
          close(rate(a,kind),ra0-impulse/M)&&close(rate(b,kind),rb0+impulse/M)&&close(r1,r0+H*impulse)&&
          norm(diff(m1.linear,m0.linear))<=1e-4&&norm(diff(m1.angular,m0.angular))<=1e-4&&
          transverse(a,kind)<=.001&&transverse(b,kind)<=.001,
          {r0,r1,deltaK,oracle,m0,m1},'fixed-pose immediate effect and momentum');
        check(name+' signed work oracle '+index,close(deltaK,oracle.net)&&Math.abs(oracle.positive-oracle.refPositive)<=1e-12&&
          Math.abs(oracle.negative-oracle.refNegative)<=1e-12&&Math.abs(oracle.positive-oracle.negative-oracle.net)<=1e-12&&
          oracle.positive+oracle.negative<=oracle.bound+1e-12,{deltaK,oracle},'independent kinetic-energy extremum split and conservative analytic bound');
        if(index===1){
          const ok=mode==='crossing'?oracle.positive>0&&oracle.negative>0&&Math.abs(oracle.net)<=1e-8:
            mode==='backdrive'?oracle.positive===0&&oracle.negative>0:
            mode==='zero'?oracle.positive===0&&oracle.negative===0:oracle.positive>0&&oracle.negative===0;
          check(name+' initial work signs',ok,oracle,'predeclared sign case');
        }
        w.step();steps++;completed++;
        const end=[state(a),state(b)],r2=rate(b,kind)-rate(a,kind),raw=relativeCoordinate(a,b,kind)-q0;
        const dq=kind==='revolute'?Math.atan2(Math.sin(raw),Math.cos(raw)):raw;
        const stepEnergyError=Math.abs(energy(end)-k1);
        peakStepEnergyError=Math.max(peakStepEnergyError,stepEnergyError);
        const observation={index,r0,r1,r2,dq,impulse,oracle,deltaK,stepEnergyError};
        samples.push(observation);
        check(name+' separate passive native step '+index,close(r2,r1)&&close(dq,r1*dt)&&close(energy(end),k1)&&
          transverse(a,kind)<=.001&&transverse(b,kind)<=.001&&end.every(x=>norm(x.force)===0&&norm(x.torque)===0),
          observation,'free-axis motion after instantaneous effect; not attributed actuator work');
      }
      observations.push({name,n,kind,sign,mode,peakEnergyError,peakRateError,peakStepEnergyError,samples,pairs,completed});
      check(name+' exact completion',pairs===n&&completed===n&&j.isValid()&&w.bodies.len()===2&&w.colliders.len()===2&&w.impulseJoints.len()===1,
        {pairs,completed},'exact counts and unchanged topology');
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])for(const sign of [1,-1])
      for(const mode of ['motoring','backdrive','crossing','rest','zero'])
        attempt(kind+n+sign+mode,()=>fixture(n,kind,sign,mode));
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
    join(root, 'node_modules/@dimforge/rapier3d-compat/dist/dynamics/rigid_body.d.ts'),
    'utf8',
  );
  for (const name of ['applyImpulse', 'applyTorqueImpulse', 'principalInertia', 'mass'])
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
  assert.equal(node.steps, 2 * (1 + 2 + 4) * 2 * 5);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 60);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6B_DISCRETE_IMPULSE_CALIBRATION_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
