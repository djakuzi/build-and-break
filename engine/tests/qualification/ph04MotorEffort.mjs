// PH04.3A motor effort experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-motor-effort-')));
const emit = (label, data) =>
  console.log('PH04_MOTOR_EFFORT_' + label + ' ' + JSON.stringify(data));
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
  function acquire(n){
    const w=new sdk.World(v());owned.add(w);worlds++;
    w.timestep=1/(60*n);w.numSolverIterations=4;w.maxCcdSubsteps=1;
    return w;
  }
  function release(w){
    if(!owned.delete(w))return;
    try{w.free()}catch(e){cleanupErrors.push(String(e))}
  }
  function create(w,kind,pair,name,n){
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
    check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&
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
  function coordinate(b,kind){
    if(kind==='prismatic')return b.translation().x;
    const r=mul(b.rotation(),conj(rb));
    const theta=2*Math.atan2(r.x,r.w);
    return Math.atan2(Math.sin(theta),Math.cos(theta));
  }
  function transverse(b,kind){
    const l=b.linvel(),a=b.angvel();
    if(!finite(l)||!finite(a)||!finite(b.translation())||!finite(b.rotation()))throw Error('Nonfinite body state');
    return kind==='revolute'?Math.max(norm(l),Math.hypot(a.y,a.z)):Math.max(norm(a),Math.hypot(l.y,l.z));
  }
  function apply(b,kind,value){
    if(kind==='revolute')b.addTorque(v(value),true);
    else b.addForce(v(value),true);
  }
  function fixture(n,kind,mode){
    const name=kind+' N='+n+' '+mode;
    const w=acquire(n);
    try{
      const {b,j}=create(w,kind,false,name,n);
      const M=kind==='revolute'?1/3:2,C=kind==='revolute'?.5:3;
      const direction=mode==='negative'?-1:1,external=mode==='opposing'?-2*C:mode==='zero-cap'?C:0;
      const cap=mode==='zero-cap'?0:mode==='track-velocity'||mode==='track-position'?10*C:C;
      const duration=mode==='track-velocity'?120:mode==='track-position'?240:mode==='disable'?24:12;
      const exploratory=mode==='acceleration-model';
      j.configureMotorModel(exploratory?sdk.MotorModel.AccelerationBased:sdk.MotorModel.ForceBased);
      if(mode==='track-position')j.configureMotorPosition(.1,20,8);
      else j.configureMotorVelocity(mode==='track-velocity'?.4:direction*10,mode==='track-velocity'?20:100);
      j.setMotorMaxForce(cap);
      if(external)apply(b,kind,external);
      let before=rate(b,kind),peakEffort=0,peakTransverse=0,peakRate=0,capExcess=0,oracleError=0,settled=0,firstPhaseRate=null;
      let minEffort=Infinity,maxEffort=-Infinity,disabledPeak=0,phaseOnePeak=0;
      for(let tick=1;tick<=duration;tick++){
        if(mode==='disable'&&tick===13){firstPhaseRate=before;j.setMotorMaxForce(0)}
        for(let i=0;i<n;i++){
          w.step();steps++;
          const after=rate(b,kind);
          const inferred=M*(after-before)/w.timestep-external;
          const currentCap=mode==='disable'&&tick>12?0:cap;
          if(!Number.isFinite(inferred)||!Number.isFinite(after))throw Error(name+' nonfinite effort');
          minEffort=Math.min(minEffort,inferred);maxEffort=Math.max(maxEffort,inferred);
          peakEffort=Math.max(peakEffort,Math.abs(inferred));peakRate=Math.max(peakRate,Math.abs(after));
          peakTransverse=Math.max(peakTransverse,transverse(b,kind));
          capExcess=Math.max(capExcess,Math.abs(inferred)-currentCap);
          if(mode==='disable'&&tick>12)disabledPeak=Math.max(disabledPeak,Math.abs(inferred));
          else phaseOnePeak=Math.max(phaseOnePeak,Math.abs(inferred));
          if(['positive','negative','opposing','zero-cap','disable'].includes(mode)){
            const expected=currentCap*direction;
            oracleError=Math.max(oracleError,Math.abs(inferred-expected));
          }
          if(tick>duration-30&&mode==='track-velocity')settled=Math.max(settled,Math.abs(after-.4));
          if(tick>duration-30&&mode==='track-position')settled=Math.max(settled,Math.abs(coordinate(b,kind)-.1));
          before=after;
        }
      }
      const result={name,mode,cap,external,duration,dt:w.timestep,finalRate:before,finalCoordinate:coordinate(b,kind),
        firstPhaseRate,peakEffort,minEffort,maxEffort,peakTransverse,peakRate,capExcess,oracleError,settled,disabledPeak,phaseOnePeak};
      observations.push(result);
      check(name+' finite constrained motion',peakTransverse<=.001&&peakRate<=20,result,{transverse:.001,rate:20});
      if(!exploratory)check(name+' cap every substep',capExcess<=.002+.01*cap&&disabledPeak<=.002,result,'bounded inferred motor effort');
      if(['positive','negative','opposing','zero-cap','disable'].includes(mode)){
        const expected=(direction*cap+external)*(12/60)/M;
        check(name+' saturation effort',oracleError<=.002+.01*cap,result,'constant expected signed effort');
        check(name+' analytic final rate',close(before,expected),before,expected);
        if(mode==='disable')check(name+' disable no additional effect',close(firstPhaseRate,expected)&&close(before,firstPhaseRate)&&effortClose(disabledPeak,0,0),
          result,'rate unchanged after cap0');
      }
      if(mode==='track-velocity')check(name+' settled rate',settled<=.02,settled,.02);
      if(mode==='track-position')check(name+' settled position',settled<=(kind==='revolute'?.02:.01),settled,kind==='revolute'?.02:.01);
    }finally{release(w)}
  }
  function pairFixture(n,kind){
    const name=kind+' N='+n+' explicit-pair';
    const w=acquire(n);
    try{
      const {a,b}=create(w,kind,true,name,n);
      const M=kind==='revolute'?1/3:2,C=kind==='revolute'?.5:3;
      const effect=x=>kind==='revolute'?x.userTorque():x.userForce();
      apply(a,kind,-C);apply(b,kind,C);
      check(name+' exact pair effects',effortClose(effect(a).x,-C,C)&&effortClose(effect(b).x,C,C)&&
        Math.hypot(effect(a).y,effect(a).z,effect(b).y,effect(b).z)<=1e-6,
        [effect(a),effect(b)],[-C,C]);
      let maxMomentum=0,maxTransverse=0,first=null;
      for(let tick=1;tick<=24;tick++){
        if(tick===13){
          first=[rate(a,kind),rate(b,kind)];
          if(kind==='revolute'){a.resetTorques(false);b.resetTorques(false)}
          else{a.resetForces(false);b.resetForces(false)}
          check(name+' reset pair readback',norm(effect(a))<=1e-6&&norm(effect(b))<=1e-6,[effect(a),effect(b)],'zero');
        }
        for(let i=0;i<n;i++){
          w.step();steps++;
          maxTransverse=Math.max(maxTransverse,transverse(a,kind),transverse(b,kind));
          maxMomentum=Math.max(maxMomentum,Math.abs(M*(rate(a,kind)+rate(b,kind))));
        }
      }
      const final=[rate(a,kind),rate(b,kind)],expected=C*(12/60)/M;
      observations.push({name,first,final,expected,maxMomentum,maxTransverse});
      check(name+' analytic pair integral',close(first[0],-expected)&&close(first[1],expected)&&close(final[0],-expected)&&close(final[1],expected),
        {first,final},[-expected,expected]);
      check(name+' pair momentum and blocked axes',maxMomentum<=1e-4&&maxTransverse<=.001,{maxMomentum,maxTransverse},{momentum:1e-4,transverse:.001});
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    check('motor model enum',sdk.MotorModel.ForceBased===1&&sdk.MotorModel.AccelerationBased===0,
      {force:sdk.MotorModel.ForceBased,acceleration:sdk.MotorModel.AccelerationBased},{force:1,acceleration:0});
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic']){
      for(const mode of ['positive','negative','opposing','zero-cap','acceleration-model','track-velocity','track-position','disable'])
        attempt(kind+n+mode,()=>fixture(n,kind,mode));
      attempt(kind+n+'pair',()=>pairFixture(n,kind));
    }
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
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
    'configureMotorModel',
    'configureMotorVelocity',
    'configureMotorPosition',
    'setMotorMaxForce',
    'setLocalFrame1',
    'setLocalFrame2',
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
  assert.equal(node.steps, 2 * (1 + 2 + 4) * 468);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 54);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_3A_MOTOR_AND_PAIRED_EFFORT_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
