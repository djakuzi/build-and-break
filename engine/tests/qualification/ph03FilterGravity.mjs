// PH03.4 direct native filtering/gravity experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph03-gravity-')));
const emit = (label, data) =>
  console.log('PH03_FILTER_GRAVITY_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
  const cases=[],observations=[],worlds=new Set(),queues=new Set(),errors=[];
  const result={status:'FAIL',cases,observations,steps:0,cleanup:null};
  const v=(x=0,y=0,z=0)=>({x,y,z}),xyz=p=>[p.x,p.y,p.z];
  const norm=a=>Math.hypot(...a);
  const close=(a,b,abs=1e-4,rel=1e-3)=>a.length===b.length&&a.every(Number.isFinite)&&norm(a.map((x,i)=>x-b[i]))<=abs+rel*norm(b);
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function vector(name,a,b,abs,rel){check(name,close(a,b,abs,rel),a,b)}
  function requireMethods(owner,names){for(const name of names)if(typeof owner[name]!=='function')throw Error('Missing native method '+name)}
  function release(r,set){if(!set.delete(r))return;try{r.free()}catch(e){errors.push(String(e))}}
  function world(n,g=[0,0,0]){
    const w=new sdk.World(v(...g));worlds.add(w);w.timestep=1/(60*n);
    if(!Number.isFinite(w.timestep)||Math.abs(w.timestep-1/(60*n))>1e-8)throw Error('Invalid timestep');
    return w;
  }
  function config(w){return {dt:w.timestep,gravity:xyz(w.gravity),iterations:w.numSolverIterations??null,ccdSubsteps:w.maxCcdSubsteps??null}}
  function step(w,q){if(q)w.step(q);else w.step();result.steps++}
  function body(w,scale=1,sleep=false,y=0,vy=0){
    return w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(0,y,0).setLinvel(0,vy,0).setLinearDamping(0).setAngularDamping(0).setGravityScale(scale).setCanSleep(sleep));
  }
  function cube(w,b,x=0){return w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setTranslation(x,0,0).setDensity(2),b)}
  function finiteState(b){
    const data={position:xyz(b.translation()),linear:xyz(b.linvel()),angular:xyz(b.angvel())};
    if(!Object.values(data).flat().every(Number.isFinite))throw Error('Nonfinite body state');
    return data;
  }
  function advance(w,b,n){const before=result.steps;for(let i=0;i<n;i++)step(w);if(result.steps-before!==n)throw Error('Step count mismatch');return finiteState(b)}
  function mass(label,b,m){
    b.recomputeMassPropertiesFromColliders();
    check(label+' mass',Number.isFinite(b.mass())&&Math.abs(b.mass()-m)<=1e-5+1e-4*m,b.mass(),m);
  }
  const match=0x00010001,disjoint=0x00020002,oneSide=0x00010002;
  const filterCases=[
    ['solid',match,match,false,true,true],
    ['sensor',match,match,true,true,false],
    ['collision reject',disjoint,match,false,false,false],
    ['one-sided collision reject',oneSide,match,false,false,false],
    ['solver reject',match,disjoint,false,true,false],
    ['one-sided solver reject',match,oneSide,false,true,false]
  ];
  function filter(n,entry){
    const [name,cg,sg,sensor,hasStart,hasForce]=entry,label='N='+n+' '+name;
    const w=world(n),q=new sdk.EventQueue(false);queues.add(q);
    requireMethods(q,['drainCollisionEvents','drainContactForceEvents','free']);
    requireMethods(w,['intersectionPair','contactPair']);
    const flags=sdk.ActiveEvents.COLLISION_EVENTS|sdk.ActiveEvents.CONTACT_FORCE_EVENTS;
    const desc=sdk.ColliderDesc.cuboid(4,0.5,4).setTranslation(0,-0.5,0);
    requireMethods(desc,['setCollisionGroups','setSolverGroups','setSensor','setActiveEvents','setContactForceEventThreshold']);
    const configure=(d,c,s)=>d.setCollisionGroups(c).setSolverGroups(s).setFriction(0).setRestitution(0).setActiveEvents(flags).setContactForceEventThreshold(0);
    const floor=w.createCollider(configure(desc,cg,sg).setSensor(sensor).setDensity(0));
    const b=body(w,1,false,0.6,-2);
    const ball=w.createCollider(configure(sdk.ColliderDesc.ball(0.5).setDensity(2),match,match),b);
    requireMethods(floor,['collisionGroups','solverGroups','isSensor','mass']);
    requireMethods(ball,['collisionGroups','solverGroups','isSensor','mass']);
    b.recomputeMassPropertiesFromColliders();
    check(label+' positive collider mass',Number.isFinite(ball.mass())&&ball.mass()>0,ball.mass(),'>0');
    check(label+' group readback',floor.collisionGroups()===cg&&floor.solverGroups()===sg&&ball.collisionGroups()===match&&ball.solverGroups()===match&&floor.isSensor()===sensor&&!ball.isSensor(),[floor.collisionGroups(),floor.solverGroups(),ball.collisionGroups(),ball.solverGroups(),floor.isSensor(),ball.isSensor()],[cg,sg,match,match,sensor,false]);
    const labels=new Map([[floor.handle,'floor'],[ball.handle,'ball']]);
    function pair(a,b){if(a===b||!labels.has(a)||!labels.has(b))throw Error('Unmapped collider pair');return [labels.get(a),labels.get(b)]}
    let starts=0,stops=0,forceCount=0,positive=0,intersections=0,manifoldSteps=0,drains=0;
    const samples=[],before=result.steps;
    for(let i=1;i<=30*n;i++){
      step(w,q);finiteState(b);
      let cCount=0,fCount=0;
      q.drainCollisionEvents((a,b,started)=>{
        if(++cCount>64||typeof started!=='boolean')throw Error('Invalid collision batch');
        const p=pair(a,b);
        if(started)starts++;else stops++;
        if(samples.length<12)samples.push({step:i,dt:w.timestep,pair:p,started});
      });drains++;
      q.drainContactForceEvents(e=>{
        if(++fCount>64)throw Error('Force batch overflow');
        const p=pair(e.collider1(),e.collider2()),f=e.totalForceMagnitude();
        if(!Number.isFinite(f)||f<0)throw Error('Invalid force magnitude');
        forceCount++;if(f>0)positive++;
        if(samples.length<12)samples.push({step:i,dt:w.timestep,pair:p,totalForceMagnitude:f});
      });drains++;
      if(w.intersectionPair(floor,ball))intersections++;
      let seen=false;
      w.contactPair(floor,ball,m=>{if(m.numContacts()>0)seen=true});
      if(seen)manifoldSteps++;
    }
    const final=finiteState(b);
    observations.push({label,config:config(w),mass:ball.mass(),starts,stops,forceCount,positive,intersections,manifoldSteps,drains,steps:result.steps-before,final,samples});
    check(label+' exact steps and drains',result.steps-before===30*n&&drains===60*n,[result.steps-before,drains],[30*n,60*n]);
    check(label+' collision start policy',hasStart?starts>0:starts===0,starts,hasStart?'>0':0);
    check(label+' force response policy',hasForce?positive>0:forceCount===0,[positive,forceCount],hasForce?'positive force':'no force events');
    if(sensor)check(label+' native intersection',intersections>0,intersections,'>0');
    if(name.includes('solver reject'))check(label+' geometric manifold without solver response',manifoldSteps>0,manifoldSteps,'>0');
    if(hasForce)check(label+' solid response',final.position[1]>=0.45&&Math.abs(final.linear[1])<=0.25,final,'y>=0.45 and abs(vy)<=0.25');
    else{
      check(label+' free motion position',Math.abs(final.position[1]+0.4)<=0.001,final.position[1],-0.4);
      vector(label+' free motion velocity',final.linear,[0,-2,0]);
    }
    release(q,queues);release(w,worlds);
  }
  const gravityCases=[
    ['zero base local down',[0,0,0],1,[0,-9.81,0],[0,-19.62,0],[0,-0.1635,0]],
    ['same as base',[0,-9.81,0],1,[0,-9.81,0],[0,0,0],[0,-0.1635,0]],
    ['cancel base',[0,-9.81,0],1,[0,0,0],[0,19.62,0],[0,0,0]],
    ['lateral',[0,-9.81,0],1,[3,0,0],[6,19.62,0],[0.05,0,0]],
    ['half scale',[0,-9.81,0],0.5,[0,-9.81,0],[0,-9.81,0],[0,-0.1635,0]],
    ['zero scale',[0,-9.81,0],0,[0,0,0],[0,0,0],[0,0,0]]
  ];
  function uniform(n,entry){
    const [name,g,s,e,expectedF,expectedV]=entry,label='N='+n+' '+name;
    const w=world(n,g),b=body(w,s);cube(w,b);mass(label,b,2);
    requireMethods(b,['gravityScale','addForce','resetForces','userForce','angvel']);
    check(label+' gravity scale',b.gravityScale()===s,b.gravityScale(),s);
    vector(label+' base gravity',xyz(w.gravity),g);
    const force=e.map((x,i)=>2*(x-s*g[i]));
    vector(label+' independent supplemental reference',force,expectedF);
    b.addForce(v(...force),true);
    vector(label+' native force readback',xyz(b.userForce()),expectedF);
    const first=advance(w,b,n);
    vector(label+' effective velocity',first.linear,expectedV);
    vector(label+' uniform no angular response',first.angular,[0,0,0]);
    if(name==='same as base')check(label+' double gravity oracle rejected',!close(first.linear,[0,-0.327,0]),first.linear,[0,-0.327,0]);
    if(name==='lateral')check(label+' uncorrected base oracle rejected',!close(first.linear,[0.05,-0.1635,0]),first.linear,[0.05,-0.1635,0]);
    b.resetForces(true);vector(label+' cleared force',xyz(b.userForce()),[0,0,0]);
    const after=advance(w,b,n),expectedAfter=expectedV.map((x,i)=>x+s*g[i]/60);
    vector(label+' base only after reset',after.linear,expectedAfter);
    observations.push({label,config:config(w),scale:s,force,first,after});
    release(w,worlds);
  }
  function compound(n){
    const label='N='+n+' distributed',w=world(n),b=body(w);cube(w,b,-1);cube(w,b,1);mass(label,b,4);
    vector(label+' initial COM',xyz(b.localCom()),[0,0,0],0.0004,0);
    vector(label+' principal inertia',xyz(b.principalInertia()),[2/3,14/3,14/3],1e-5,1e-3);
    b.addForceAtPoint(v(0,-2,0),v(-1,0,0),true);b.addForceAtPoint(v(0,-6,0),v(1,0,0),true);
    vector(label+' distributed force',xyz(b.userForce()),[0,-8,0]);
    vector(label+' distributed torque',xyz(b.userTorque()),[0,0,-4]);
    b.resetForces(true);b.resetTorques(true);
    vector(label+' cleared force',xyz(b.userForce()),[0,0,0]);vector(label+' cleared torque',xyz(b.userTorque()),[0,0,0]);
    b.addForce(v(0,-8,0),true);b.addTorque(v(0,0,-4),true);
    const final=advance(w,b,n);
    vector(label+' aggregate translation',final.linear,[0,-1/30,0]);
    vector(label+' aggregate rotation',final.angular,[0,0,-1/70]);
    observations.push({label,config:config(w),final});release(w,worlds);
    const g=world(n,[0,-9.81,0]),fall=body(g);cube(g,fall,-1);cube(g,fall,1);mass(label+' freefall',fall,4);
    const state=advance(g,fall,n);
    vector(label+' freefall velocity',state.linear,[0,-0.1635,0]);vector(label+' freefall angular',state.angular,[0,0,0]);
    const residual=norm(state.linear.map((x,i)=>2*([0,-9.81,0][i]-60*x)));
    check(label+' per-part analytic residual',Number.isFinite(residual)&&residual<=0.02,residual,0.02);
    observations.push({label:label+' freefall',config:config(g),state,residual});release(g,worlds);
  }
  function sensorMass(n){
    const label='N='+n+' sensor mass',w=world(n),b=body(w);cube(w,b);mass(label+' baseline',b,2);
    const before={com:xyz(b.localCom()),inertia:xyz(b.principalInertia())};
    const sensor=w.createCollider(sdk.ColliderDesc.ball(0.5).setTranslation(0,2,0).setSensor(true).setDensity(0),b);
    mass(label+' after attach',b,2);
    check(label+' explicit zero density sensor',sensor.isSensor()&&sensor.mass()===0,[sensor.isSensor(),sensor.mass()],[true,0]);
    vector(label+' unchanged COM',xyz(b.localCom()),before.com,0.0004,0);
    vector(label+' unchanged inertia',xyz(b.principalInertia()),before.inertia,1e-5,1e-3);
    release(w,worlds);
  }
  function wake(n,flag){
    const label='N='+n+' wake='+flag,w=world(n),b=body(w,1,true);cube(w,b);mass(label,b,2);
    requireMethods(b,['sleep','isSleeping','addForce','userForce']);
    b.sleep();check(label+' initial sleeping',b.isSleeping(),b.isSleeping(),true);
    b.addForce(v(6),flag);
    const sleepingBeforeStep=b.isSleeping(),force=xyz(b.userForce());
    if(!force.every(Number.isFinite))throw Error('Invalid wake force');
    if(flag)check(label+' explicitly awake',!sleepingBeforeStep,sleepingBeforeStep,false);
    const state=advance(w,b,n);
    if(flag)vector(label+' awakened velocity',state.linear,[0.05,0,0]);
    observations.push({label,config:config(w),sleepingBeforeStep,sleepingAfter:b.isSleeping(),force,state});
    release(w,worlds);
  }
  try{
    await sdk.init();result.version=sdk.version();
    for(const n of [1,2,4]){
      for(const entry of filterCases)filter(n,entry);
      for(const entry of gravityCases)uniform(n,entry);
      compound(n);sensorMass(n);wake(n,true);wake(n,false);
    }
    check('total explicit steps',result.steps===1372,result.steps,1372);
    check('all acquired resources released',worlds.size===0&&queues.size===0,[worlds.size,queues.size],[0,0]);
    result.status='PASS';
  }catch(e){result.error=String(e)}
  finally{
    for(const q of queues)release(q,queues);
    for(const w of worlds)release(w,worlds);
    result.cleanup={worldsRemaining:worlds.size,queuesRemaining:queues.size,errors};
    if(errors.length||worlds.size||queues.size)result.status='FAIL';
  }
  return result;
}
`;
let browser;
let server;
try {
  const declarations = [];
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const required = [
    'setCollisionGroups',
    'setSolverGroups',
    'collisionGroups',
    'solverGroups',
    'setSensor',
    'isSensor',
    'setDensity',
    'setActiveEvents',
    'setContactForceEventThreshold',
    'intersectionPair',
    'contactPair',
    'setGravityScale',
    'gravityScale',
    'sleep',
    'isSleeping',
    'addForce',
    'addForceAtPoint',
    'addTorque',
    'resetForces',
    'resetTorques',
    'userForce',
    'userTorque',
  ];
  const selected = new RegExp('\\b(?:' + required.join('|') + ')\\s*\\(');
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    const source = readFileSync(join(dist, path), 'utf8');
    const lines = source.split('\n');
    for (let index = 0; index < lines.length; index++) {
      if (!selected.test(lines[index])) continue;
      const signature = lines[index].trim();
      const context = lines.slice(Math.max(0, index - 8), index).join('\n');
      declarations.push({ path, signature, context });
    }
  }
  emit('DECLARATIONS', declarations);
  for (const name of required) {
    assert.ok(
      declarations.some((entry) => entry.signature.startsWith(name + '(')),
      'Missing installed declaration: ' + name,
    );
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
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH03_4_DIRECT_NATIVE_FILTER_GRAVITY_ONLY',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
