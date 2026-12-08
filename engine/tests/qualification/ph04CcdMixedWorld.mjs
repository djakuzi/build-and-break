// PH04.6E.3 mixed-world CCD scheduling experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-ccd-mixed-world-')));
const emit = (label, data) =>
  console.log('PH04_CCD_MIXED_WORLD_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
 const cases=[],observations=[],failures=[],owned=new Set(),queues=new Set(),cleanupErrors=[];
 let worlds=0,steps=0,intervals=0,casts=0,queueCount=0;
 const v=(x=0,y=0,z=0)=>({x,y,z}),finite=o=>Object.values(o).every(Number.isFinite),norm=o=>Math.hypot(o.x,o.y,o.z);
 function check(name,condition,actual,expected){cases.push({name,pass:!!condition,actual,expected});if(!condition)failures.push({name,error:'assertion failed'})}
 function require(ok,label){if(!ok)throw Error(label)}
 function release(set,item){if(!set.delete(item))return;try{item.free()}catch(e){cleanupErrors.push(String(e))}}
 const mass=2*4*Math.PI*.1**3/3,I=.4*mass*.1**2,speed=360,K0=.5*mass*speed**2,window=.005/360;
 const near=(a,b)=>Math.abs(a-b)<=1e-4+1e-3*Math.abs(b);
 const state=b=>({p:b.translation(),r:b.rotation(),l:b.linvel(),a:b.angvel()});
 const flight=(row,t)=>row.initial+speed*t;
 function fixture(n,s,mode){
  const name='N='+n+' sign='+s+' '+mode,w=new sdk.World(v());owned.add(w);worlds++;
  let queue;
  try{
   const dt=1/(60*n),later=mode.endsWith('later'),aEnabled=mode!=='none',bEnabled=mode.startsWith('both');
   w.timestep=dt;w.numSolverIterations=4;w.maxCcdSubsteps=0;
   queue=new sdk.EventQueue(false);queues.add(queue);queueCount++;
   const flags=sdk.ActiveEvents.COLLISION_EVENTS|sdk.ActiveEvents.CONTACT_FORCE_EVENTS;
   const decorate=d=>d.setFriction(0).setRestitution(0).setActiveEvents(flags).setContactForceEventThreshold(0);
   const wall=w.createRigidBody(sdk.RigidBodyDesc.fixed()),wc=w.createCollider(decorate(sdk.ColliderDesc.cuboid(.025,2,2)),wall);
   const rows=[['A',-1,-.5,aEnabled],['B',1,later?-1:-.5,bEnabled],['C',3,-.5,false]].map(([id,y,initial,enabled])=>{
    const body=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(s*initial,y,0).setLinvel(s*speed,0,0).setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
    const collider=w.createCollider(decorate(sdk.ColliderDesc.ball(.1).setDensity(2)),body);
    body.recomputeMassPropertiesFromColliders();body.enableCcd(enabled);body.setSoftCcdPrediction(0);
    return {id,y,initial,enabled,body,collider,trace:[],boundaries:[],collision:[],forces:[],manifolds:[],active:false,starts:0,ends:0,invalid:0,impulse:0,peakK:K0,peakTransverse:0,peakAngular:0};
   });
   const [A,B,C]=rows;
   const config=w.bodies.len()===4&&w.colliders.len()===4&&w.impulseJoints.len()===0&&w.numSolverIterations===4&&w.maxCcdSubsteps===0&&Math.abs(w.timestep-dt)<=1e-8&&Math.abs(w.integrationParameters.normalizedPredictionDistance-.02)<=1e-7&&Math.abs(w.integrationParameters.normalizedAllowedLinearError-.005)<=1e-7&&rows.every(r=>r.body.isCcdEnabled()===r.enabled&&r.body.softCcdPrediction()===0&&Math.abs(r.body.mass()-mass)<=1e-5+1e-4*mass&&near(r.body.translation().x,s*r.initial)&&near(r.body.translation().y,r.y)&&near(r.body.linvel().x,s*speed));
   check(name+' config',config,null,'frozen topology, settings and mass');require(config,'invalid fixture config');
   let elapsed=0,peakIntervalError=0,unknown=0,localSteps=0;const schedule=[],queries=[];
   function cast(row,horizon,phase){
    require(row.enabled,'disabled scheduling query');
    const before=state(row.body),hit=wc.castShape(v(),new sdk.Ball(.1),before.p,before.r,before.l,0,horizon,true);casts++;
    const t=hit===null?null:hit[__TOI_FIELD__],distance=-.125-s*before.p.x,rate=s*before.l.x;
    const valid=JSON.stringify(before)===JSON.stringify(state(row.body))&&Number.isFinite(t)&&t>0&&t<horizon&&rate>0&&Math.abs(t*rate-distance)<=.0004;
    queries.push({id:row.id,phase,horizon,t,distance,rate,valid});check(name+' '+phase+' '+row.id+' fresh sweep',valid,queries.at(-1),'read-only analytic TOI');require(valid,'invalid sweep');
    return t;
   }
   function identify(a,b){return rows.find(r=>(a===wc.handle&&b===r.collider.handle)||(b===wc.handle&&a===r.collider.handle))}
   function sample(requested,tick,i,label){
    w.timestep=requested;const actual=w.timestep;
    require(Number.isFinite(actual)&&actual>0&&Math.abs(actual-requested)<=1e-8,'invalid native dt');
    w.step(queue);steps++;localSteps++;elapsed+=actual;
    const timing={tick,i,label,dt:actual,elapsed};schedule.push(timing);
    for(const row of rows){
     const z=state(row.body);require([z.p,z.r,z.l,z.a].every(finite),'nonfinite body');
     const K=.5*mass*norm(z.l)**2+.5*I*norm(z.a)**2;
     row.peakK=Math.max(row.peakK,K);row.peakTransverse=Math.max(row.peakTransverse,Math.abs(z.p.y-row.y),Math.abs(z.p.z),Math.abs(z.l.y),Math.abs(z.l.z));row.peakAngular=Math.max(row.peakAngular,norm(z.a));
     row.trace.push({x:s*z.p.x,vx:s*z.l.x,K,elapsed,label});
    }
    queue.drainCollisionEvents((a,b,started)=>{
     const row=identify(a,b);if(!row){unknown++;return}
     if(typeof started!=='boolean'||started===row.active)row.invalid++;
     row.active=started;if(started)row.starts++;else row.ends++;
     row.collision.push({...timing,started});
    });
    queue.drainContactForceEvents(e=>{
     const row=identify(e.collider1(),e.collider2());if(!row){unknown++;return}
     const force=e.totalForce(),magnitude=e.totalForceMagnitude();
     if(!finite(force)||!Number.isFinite(magnitude)||magnitude<0)row.invalid++;
     row.impulse+=magnitude*actual;row.forces.push({...timing,force:{...force},magnitude});
    });
    for(const row of rows)w.contactPair(wc,row.collider,(m,flipped)=>{
     const normal=m.normal(),count=m.numContacts(),impulses=[];
     require(finite(normal)&&Number.isInteger(count)&&count>=0&&count<=16,'invalid manifold');
     for(let k=0;k<count;k++){const impulse=m.contactImpulse(k);require(Number.isFinite(impulse),'nonfinite impulse');impulses.push(impulse)}
     require(row.manifolds.length<256,'manifold observation overflow');
     row.manifolds.push({...timing,normal:{...normal},flipped,count,impulses});
    });
    return actual;
   }
   const expectedExtra=mode==='none'?0:mode==='both-later'?4:2;
   let firstA=null,firstB=null,order=[];
   for(let tick=1;tick<=6;tick++)for(let i=1;i<=n;i++){
    let actual=0;
    const advance=(duration,label)=>{actual+=sample(duration,tick,i,label)};
    if(tick===1&&i===1&&aEnabled){
     firstA=cast(A,dt,'initial');if(bEnabled)firstB=cast(B,dt,'initial');
     const ordered=bEnabled?[{id:'A',t:firstA},{id:'B',t:firstB}].sort((a,b)=>a.t-b.t||a.id.localeCompare(b.id)):[{id:'A',t:firstA}];
     order=ordered.map(x=>x.id);
     const valid=order[0]==='A'&&(!bEnabled||(later?firstB>firstA+window:firstA===firstB));
     check(name+' stable impact order',valid,{firstA,firstB,order},'A first; exact tie or separate impact');require(valid,'unexpected schedule');
     advance(firstA,'A-toi');
     check(name+' A contact position',Math.abs(A.trace.at(-1).x+.125)<=.0004,A.trace.at(-1),'analytic contact');
     if(bEnabled&&!later)check(name+' B tied contact position',Math.abs(B.trace.at(-1).x+.125)<=.0004,B.trace.at(-1),'same TOI');
     advance(window,'A-window');
     check(name+' A contact response',Math.abs(A.trace.at(-1).vx)<=.02,A.trace.at(-1),'native stop');
     if(bEnabled&&!later)check(name+' B tied response',Math.abs(B.trace.at(-1).vx)<=.02,B.trace.at(-1),'native stop');
     if(bEnabled&&later){
      const fresh=cast(B,dt-actual,'fresh-after-A');
      advance(fresh,'B-toi');
      check(name+' B contact position',Math.abs(B.trace.at(-1).x+.125)<=.0004,B.trace.at(-1),'analytic contact');
      advance(window,'B-window');
      check(name+' B contact response',Math.abs(B.trace.at(-1).vx)<=.02,B.trace.at(-1),'native stop');
     }
     advance(dt-actual,'remainder');
    }else advance(dt,'nominal');
    intervals++;peakIntervalError=Math.max(peakIntervalError,Math.abs(actual-dt));
    for(const row of rows)row.boundaries.push({x:row.trace.at(-1).x,vx:row.trace.at(-1).vx,time:(tick-1)/60+i*dt});
   }
   const summaries=rows.map(row=>{
    const final=row.trace.at(-1),peakX=Math.max(...row.trace.map(x=>x.x)),expectedImpulse=mass*speed,momentumLoss=mass*(speed-final.vx),strict=peakX<=-.115&&Math.abs(final.x+.125)<=.02&&Math.abs(final.vx)<=.02;
    const flightPass=near(final.x,flight(row,.1))&&near(final.vx,speed)&&row.boundaries.every(b=>near(b.x,flight(row,b.time))&&near(b.vx,speed))&&row.collision.length===0&&row.forces.length===0&&row.manifolds.length===0;
    return {id:row.id,enabled:row.enabled,initial:row.initial,trace:row.trace,boundaries:row.boundaries,collision:row.collision,forces:row.forces,manifolds:row.manifolds,starts:row.starts,ends:row.ends,invalid:row.invalid,impulse:row.impulse,expectedImpulse,momentumLoss,peakK:row.peakK,peakTransverse:row.peakTransverse,peakAngular:row.peakAngular,peakX,strict,flightPass,final};
   });
   const result={name,n,s,mode,order,queries,schedule,elapsed,peakIntervalError,unknown,rows:summaries,selectivity:mode.startsWith('A-only')?summaries[1].flightPass:null};observations.push(result);
   check(name+' interval accounting',localSteps===6*n+expectedExtra&&peakIntervalError<=1e-8&&Math.abs(elapsed-.1)<=6*n*1e-8&&w.maxCcdSubsteps===0&&rows.every(r=>r.body.isCcdEnabled()===r.enabled&&r.collider.isValid())&&wc.isValid()&&w.bodies.len()===4&&w.colliders.len()===4,{localSteps,elapsed,peakIntervalError},'exact interval count and state');
   check(name+' event and energy envelope',unknown===0&&summaries.every(r=>r.invalid===0&&r.peakK<=K0+1e-4+1e-3*K0&&r.peakTransverse<=.001&&r.peakAngular<=.02)&&norm(wall.linvel())===0&&norm(wall.angvel())===0,{unknown,rows:summaries.map(r=>({id:r.id,invalid:r.invalid,peakK:r.peakK,peakTransverse:r.peakTransverse,peakAngular:r.peakAngular}))},'finite bounded state and valid pair events');
   for(const r of summaries){
    if(r.enabled)check(name+' '+r.id+' strict native response',r.strict&&r.starts>=1&&r.forces.some(f=>f.magnitude>0)&&r.manifolds.some(m=>m.count>0&&m.impulses.length>0)&&Math.abs(r.impulse-r.expectedImpulse)<=.001+.01*r.expectedImpulse&&Math.abs(r.momentumLoss-r.expectedImpulse)<=mass*.02&&r.final.K<=1e-4,{peakX:r.peakX,final:r.final,impulse:r.impulse,starts:r.starts},'strict spatial, event and impact evidence');
    else if(r.id==='B'&&mode.startsWith('A-only'))check(name+' B SELECTIVITY',r.flightPass,{final:r.final,starts:r.starts,impulse:r.impulse,peakX:r.peakX},'disabled body retains unsplit flight');
    else check(name+' '+r.id+' free flight',r.flightPass,r.final,'analytic flight at nominal boundaries without contacts');
   }
  }finally{if(queue)release(queues,queue);release(owned,w)}
 }
 try{
  await sdk.init();check('pinned version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
  for(const n of [1,2,4])for(const s of [1,-1])for(const mode of ['none','A-only','A-only-later','both-tie','both-later']){
   try{fixture(n,s,mode)}catch(e){failures.push({name:'N='+n+' sign='+s+' '+mode,error:String(e)})}
  }
  for(const r of observations.filter(x=>x.mode!=='none')){
   const base=observations.find(x=>x.mode==='none'&&x.n===r.n&&x.s===r.s);
   const c=r.rows[2],d=base?.rows[2];
   check(r.name+' C unsplit comparison',!!d&&c.boundaries.length===d.boundaries.length&&c.boundaries.every((p,i)=>near(p.x,d.boundaries[i].x)&&near(p.vx,d.boundaries[i].vx)),null,'noncolliding body matches unsplit nominal samples');
  }
 }catch(e){failures.push({name:'setup',error:String(e)})}
 finally{for(const q of queues)release(queues,q);for(const w of owned)release(owned,w)}
 return {status:failures.length||cleanupErrors.length||owned.size||queues.size?'FAIL':'PASS',cases,observations,failures,worlds,steps,intervals,casts,queueCount,cleanup:{ownedRemaining:owned.size,queuesRemaining:queues.size,errors:cleanupErrors}};
}


`;
let browser;
let server;
try {
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const declarations = [];
  let colliderDeclaration;
  const texts = [];
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    const source = readFileSync(join(dist, path), 'utf8');
    texts.push({ path, source });
    if (path === 'geometry/collider.d.ts') colliderDeclaration = source;
    for (const line of source.split('\n')) {
      if (
        /\b(?:castShape|ShapeCastHit|ColliderShapeCastHit|time_of_impact|timeOfImpact)\b/.test(line)
      )
        declarations.push({ path, signature: line.trim() });
    }
  }
  emit('DECLARATIONS', declarations);
  assert.ok(colliderDeclaration, 'Installed collider declaration absent');
  const signature = colliderDeclaration.match(/\bcastShape\s*\(([^)]*)\)\s*:\s*([^;]+);/);
  assert.ok(signature, 'Installed direct collider castShape declaration absent');
  const parameters = signature[1].split(',').map((p) => p.trim().replace(/\s+/g, ''));
  const expected = [
    'collider1Vel:Vector',
    'shape2:Shape',
    'shape2Pos:Vector',
    'shape2Rot:Rotation',
    'shape2Vel:Vector',
    'targetDistance:number',
    'maxToi:number',
    'stopAtPenetration:boolean',
    'target?:ShapeCastHit',
  ];
  assert.deepEqual(parameters, expected, 'Direct cast argument contract mismatch; do not invoke');
  const returnType = signature[2].trim().match(/^(\w+)\s*\|\s*null$/);
  assert.ok(returnType, 'Unexpected direct cast return contract');
  const hitDeclarations = texts.flatMap(({ path, source }) => {
    const found = source.match(
      new RegExp('(?:class|interface)\\s+' + returnType[1] + '\\b[^\\{]*\\{([\\s\\S]*?)\\n\\}'),
    );
    return found ? [{ path, body: found[1] }] : [];
  });
  const fields = [
    ...new Set(
      hitDeclarations.flatMap(({ body }) =>
        [...body.matchAll(/\b(time_of_impact|timeOfImpact)\s*:\s*number\s*;/g)].map((m) => m[1]),
      ),
    ),
  ];
  emit('API', { parameters, returnType: returnType[1], fields, hitDeclarations });
  assert.equal(fields.length, 1, 'No unique declared numeric TOI field; do not invoke');
  for (const name of [
    'drainCollisionEvents',
    'drainContactForceEvents',
    'contactPair',
    'contactImpulse',
    'setActiveEvents',
    'setContactForceEventThreshold',
  ]) {
    assert.ok(
      texts.some(({ source }) => source.includes(name + '(')),
      name + ' missing installed public declaration',
    );
  }
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  put('runtime.mjs', runtime.replace('__TOI_FIELD__', JSON.stringify(fields[0])));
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
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.equal(node.worlds, 30);
  assert.equal(web.worlds, 30);
  assert.equal(node.casts, 42);
  assert.equal(web.casts, 42);
  assert.equal(node.steps, 480);
  assert.equal(node.intervals, 420);
  assert.equal(node.queueCount, 30);
  assert.equal(web.steps, 480);
  assert.equal(web.intervals, 420);
  assert.equal(web.queueCount, 30);
  assert.deepEqual(node.cleanup, { ownedRemaining: 0, queuesRemaining: 0, errors: [] });
  assert.deepEqual(web.cleanup, { ownedRemaining: 0, queuesRemaining: 0, errors: [] });
  assert.deepEqual(web.cases.map(c => c.pass), node.cases.map(c => c.pass));
  emit('DISPOSITION', {
    status: node.status === 'PASS' && web.status === 'PASS' ? 'PASS' : 'FAIL',
    scope: 'PH04_6E3_MIXED_WORLD_SELECTIVITY_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    worlds: node.worlds,
    casts: node.casts,
    steps: node.steps,
  });
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
