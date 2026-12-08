// PH03.3 direct native contact observation experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph03-contact-')));
const emit = (label, data) => console.log('PH03_CONTACT_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run() {
  const cases=[],observations=[],worlds=new Set(),queues=new Set(),cleanupErrors=[];
  const result={status:'FAIL',cases,observations,steps:0,cleanup:null};
  const v=(x=0,y=0,z=0)=>({x,y,z});
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function requireMethods(owner,names){
    for(const name of names)if(typeof owner[name]!=='function')throw Error('Missing native method '+name);
  }
  function number(value){
    if(!Number.isFinite(value))throw Error('Nonfinite contact observation');
    return value;
  }
  function copyVector(value){
    if(!value)throw Error('Unsupported contact vector');
    return [number(value.x),number(value.y),number(value.z)];
  }
  function pair(labels,a,b){
    if(a===b||!labels.has(a)||!labels.has(b))throw Error('Unmapped collider pair');
    return [labels.get(a),labels.get(b)];
  }
  function pushBounded(batch,record,limit=64){
    if(batch.length>=limit)throw Error('Contact batch overflow');
    batch.push(record);
  }
  function sample(f){
    const dt=number(f.w.timestep);
    if(dt<=0||Math.abs(dt-1/(60*f.n))>1e-8)throw Error('Invalid sample interval');
    return {step:f.steps,dtSeconds:dt};
  }
  function drain(f){
    const timing=sample(f),collision=[],force=[];
    f.q.drainCollisionEvents((a,b,started)=>{
      if(typeof started!=='boolean')throw Error('Invalid collision event');
      pushBounded(collision,{...timing,pair:pair(f.labels,a,b),started});
    });
    f.q.drainContactForceEvents(event=>{
      requireMethods(event,['collider1','collider2','totalForce','totalForceMagnitude','maxForceDirection','maxForceMagnitude']);
      pushBounded(force,{...timing,pair:pair(f.labels,event.collider1(),event.collider2()),totalForce:copyVector(event.totalForce()),totalForceMagnitude:number(event.totalForceMagnitude()),maxForceDirection:copyVector(event.maxForceDirection()),maxForceMagnitude:number(event.maxForceMagnitude())});
    });
    return {collision,force};
  }
  function manifold(f,reverse=false){
    const records=[],timing=sample(f);
    const a=reverse?f.ball:f.floor,b=reverse?f.floor:f.ball;
    f.w.contactPair(a,b,(m,flipped)=>{
      requireMethods(m,['normal','numContacts','localContactPoint1','localContactPoint2','contactImpulse','numSolverContacts','solverContactPoint']);
      if(typeof flipped!=='boolean')throw Error('Unsupported manifold orientation');
      const normal=copyVector(m.normal()),points=[],solverPoints=[];
      const count=m.numContacts(),solverCount=m.numSolverContacts();
      for(const value of [count,solverCount])if(!Number.isSafeInteger(value)||value<0||value>64)throw Error('Invalid manifold count');
      for(let i=0;i<count;i++)pushBounded(points,{localPoint1:copyVector(m.localContactPoint1(i)),localPoint2:copyVector(m.localContactPoint2(i)),impulse:number(m.contactImpulse(i))});
      for(let i=0;i<solverCount;i++)pushBounded(solverPoints,copyVector(m.solverContactPoint(i)));
      pushBounded(records,{...timing,pair:pair(f.labels,a.handle,b.handle),flipped,normal,points,solverPoints});
    });
    return records;
  }
  function release(resource,set){
    if(!set.delete(resource))return;
    try{resource.free()}catch(e){cleanupErrors.push(String(e))}
  }
  function close(f){release(f.q,queues);release(f.w,worlds)}
  function fixture(n,height,label){
    const w=new sdk.World(v());worlds.add(w);w.timestep=1/(60*n);
    const q=new sdk.EventQueue(false);queues.add(q);
    requireMethods(q,['drainCollisionEvents','drainContactForceEvents','free']);
    requireMethods(w,['step','contactPair','removeCollider','free']);
    const flags=sdk.ActiveEvents.COLLISION_EVENTS|sdk.ActiveEvents.CONTACT_FORCE_EVENTS;
    if(!Number.isInteger(flags)||flags===0)throw Error('Missing event flags');
    const floorDesc=sdk.ColliderDesc.cuboid(4,0.5,4).setTranslation(0,-0.5,0);
    requireMethods(floorDesc,['setActiveEvents','setContactForceEventThreshold','setFriction','setRestitution']);
    const floor=w.createCollider(floorDesc.setActiveEvents(flags).setContactForceEventThreshold(0).setFriction(0).setRestitution(0));
    const b=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(0,height,0).setLinvel(0,-2,0).setLinearDamping(0).setAngularDamping(0).setCanSleep(false));
    const ballDesc=()=>sdk.ColliderDesc.ball(0.5).setDensity(2).setFriction(0).setRestitution(0).setActiveEvents(flags).setContactForceEventThreshold(0);
    const ball=w.createCollider(ballDesc(),b);
    b.recomputeMassPropertiesFromColliders();
    const mass=number(b.mass());
    check(label+' positive mass',mass>0,mass,'>0');
    observations.push({label,config:{dt:w.timestep,gravity:copyVector(w.gravity),iterations:w.numSolverIterations??null,ccdSubsteps:w.maxCcdSubsteps??null},mass,height});
    return {w,q,b,floor,ball,ballDesc,n,steps:0,labels:new Map([[floor.handle,'floor'],[ball.handle,'ball']])};
  }
  function step(f){
    f.w.step(f.q);f.steps++;result.steps++;
    copyVector(f.b.translation());copyVector(f.b.linvel());
    return drain(f);
  }
  function rejects(fn,message){
    try{fn();return false}catch(e){return e instanceof Error&&e.message===message}
  }
  function known(records){
    return records.every(r=>r.pair.length===2&&r.pair.includes('floor')&&r.pair.includes('ball'));
  }
  try{
    await sdk.init();result.version=sdk.version();
    for(const n of [1,2,4]){
      const label='N='+n;
      const f=fixture(n,0.6,label+' impact');
      let starts=[],forces=[],manifolds=[];
      for(let i=0;i<60*n;i++){
        const batch=step(f);
        for(const r of batch.collision)if(r.started)pushBounded(starts,r);
        for(const r of batch.force)if(r.totalForceMagnitude>0)pushBounded(forces,r);
        if(batch.force.some(r=>r.totalForceMagnitude>0))manifolds=manifold(f);
        if(starts.length&&forces.length&&manifolds.some(m=>m.points.length&&m.solverPoints.length))break;
      }
      observations.push({label:label+' impact evidence',starts,forces,manifolds});
      check(label+' native collision start',starts.length>0,starts.length,'>0');
      check(label+' native positive force',forces.length>0,forces.length,'>0');
      check(label+' mapped contact identity',known([...starts,...forces,...manifolds]),[...starts,...forces,...manifolds].map(r=>r.pair),'floor and ball');
      check(label+' native manifold coverage',manifolds.some(m=>m.points.length&&m.solverPoints.length),manifolds.length,'geometric and solver points');
      check(label+' normal axis',manifolds.every(m=>Math.abs(Math.hypot(...m.normal)-1)<=0.001&&Math.abs(m.normal[1])>=0.99),manifolds.map(m=>m.normal),'unit normal aligned with Y');
      check(label+' finite nonnegative impulse',manifolds.every(m=>m.points.every(p=>Number.isFinite(p.impulse)&&p.impulse>=0)),manifolds.map(m=>m.points.map(p=>p.impulse)),'nonnegative N*s');
      const reversed=manifold(f,true);
      observations.push({label:label+' reversed manifold',reversed});
      check(label+' single manifold both orders',manifolds.length===1&&reversed.length===1,[manifolds.length,reversed.length],[1,1]);
      const direct=manifolds[0],back=reversed[0];
      check(label+' reversed pair and sample',direct.pair.join(',')==='floor,ball'&&back.pair.join(',')==='ball,floor'&&direct.step===back.step&&direct.dtSeconds===back.dtSeconds,[direct.pair,back.pair,direct.step,back.step,direct.dtSeconds,back.dtSeconds],'reversed pair, same sample');
      check(label+' opposite flipped flag',direct.flipped!==back.flipped,[direct.flipped,back.flipped],'opposite');
      check(label+' single geometric and solver contact',direct.points.length===1&&back.points.length===1&&direct.solverPoints.length===1&&back.solverPoints.length===1,[direct.points.length,back.points.length,direct.solverPoints.length,back.solverPoints.length],[1,1,1,1]);
      const nearVector=(a,b)=>a.length===b.length&&a.every(Number.isFinite)&&Math.hypot(...a.map((x,i)=>x-b[i]))<=1e-4+1e-3*Math.hypot(...b);
      check(label+' native manifold fields stable across order',nearVector(back.normal,direct.normal)&&nearVector(back.points[0].localPoint1,direct.points[0].localPoint1)&&nearVector(back.points[0].localPoint2,direct.points[0].localPoint2),[direct,back],'native field ordering invariant');
      function canonical(m){
        const p=m.points[0];
        return {normal:m.flipped?m.normal.map(x=>-x):m.normal,localA:m.flipped?p.localPoint2:p.localPoint1,localB:m.flipped?p.localPoint1:p.localPoint2};
      }
      const a=canonical(direct),b=canonical(back);
      check(label+' canonical forward orientation',nearVector(a.normal,[0,1,0])&&nearVector(a.localA,[0,0.5,0])&&nearVector(a.localB,[0,-0.5,0]),a,'floor to ball');
      check(label+' canonical reverse orientation',nearVector(b.normal,[0,-1,0])&&nearVector(b.localA,[0,-0.5,0])&&nearVector(b.localB,[0,0.5,0]),b,'ball to floor');
      check(label+' world point and impulse invariant',nearVector(back.solverPoints[0],direct.solverPoints[0])&&nearVector([back.points[0].impulse],[direct.points[0].impulse]),[direct.solverPoints,back.solverPoints,direct.points[0].impulse,back.points[0].impulse],'same point and impulse');
      check(label+' null vector rejected',rejects(()=>copyVector(null),'Unsupported contact vector'),true,true);
      check(label+' nonfinite vector rejected',rejects(()=>copyVector(v(Infinity,0,0)),'Nonfinite contact observation'),true,true);
      check(label+' invalid interval rejected',rejects(()=>sample({w:{timestep:0},n,steps:f.steps}),'Invalid sample interval'),true,true);
      const empty=drain(f);
      check(label+' once only drain',!empty.collision.length&&!empty.force.length,empty,{collision:[],force:[]});
      const copied={starts,forces,manifolds,reversed},snapshot=JSON.stringify(copied);
      check(label+' extraction overflow control',rejects(()=>pushBounded([],forces[0],0),'Contact batch overflow'),true,true);
      check(label+' unmapped control',rejects(()=>pair(new Map(),f.floor.handle,f.ball.handle),'Unmapped collider pair'),true,true);
      f.b.setTranslation(v(0,10,0),true);f.b.setLinvel(v(),true);
      let stops=[];
      for(let i=0;i<60*n;i++){
        const batch=step(f);
        stops=batch.collision.filter(r=>!r.started);
        if(stops.length)break;
      }
      observations.push({label:label+' stop evidence',stops});
      check(label+' native collision end',stops.length>0&&known(stops),stops,'mapped stop');
      const old=f.ball.handle;
      f.w.removeCollider(f.ball,true);f.labels.delete(old);
      check(label+' removed mapping rejected',rejects(()=>pair(f.labels,f.floor.handle,old),'Unmapped collider pair'),true,true);
      const replacement=f.w.createCollider(f.ballDesc(),f.b);f.labels.set(replacement.handle,'replacement');
      check(label+' rebuilt mapping',pair(f.labels,f.floor.handle,replacement.handle).join(',')==='floor,replacement',pair(f.labels,f.floor.handle,replacement.handle),['floor','replacement']);
      observations.push({label:label+' handle observation',old:String(old),replacement:String(replacement.handle),reused:Object.is(old,replacement.handle)});
      close(f);
      check(label+' copied data after disposal',JSON.stringify(copied)===snapshot,JSON.stringify(copied)===snapshot,true);
      const separate=fixture(n,10,label+' separated');
      let eventCount=0;
      for(let i=0;i<60*n;i++){
        const batch=step(separate);eventCount+=batch.collision.length+batch.force.length;
      }
      check(label+' separated no events',eventCount===0,eventCount,0);
      close(separate);
    }
    check('all acquired resources released',worlds.size===0&&queues.size===0,[worlds.size,queues.size],[0,0]);
    result.status='PASS';
  }catch(e){result.error=String(e)}
  finally{
    for(const q of queues)release(q,queues);
    for(const w of worlds)release(w,worlds);
    result.cleanup={worldsRemaining:worlds.size,queuesRemaining:queues.size,errors:cleanupErrors};
    if(cleanupErrors.length||worlds.size||queues.size)result.status='FAIL';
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
    'drainCollisionEvents',
    'drainContactForceEvents',
    'contactPair',
    'setActiveEvents',
    'setContactForceEventThreshold',
    'collider1',
    'collider2',
    'totalForce',
    'totalForceMagnitude',
    'maxForceDirection',
    'maxForceMagnitude',
    'normal',
    'numContacts',
    'localContactPoint1',
    'localContactPoint2',
    'contactImpulse',
    'numSolverContacts',
    'solverContactPoint',
  ];
  const selected = new RegExp('\\b(?:' + required.join('|') + ')\\s*\\(');
  const documents = {};
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    const source = readFileSync(join(dist, path), 'utf8');
    for (const line of source.split('\n')) {
      if (selected.test(line)) declarations.push({ path, signature: line.trim() });
    }
    if (/event_queue|narrow_phase/.test(path)) documents[path] = source;
  }
  emit('DECLARATIONS', declarations);
  emit('API_DOCUMENTATION', documents);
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
    scope: 'PH03_3_DIRECT_NATIVE_CONTACT_OBSERVATION_ONLY',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
