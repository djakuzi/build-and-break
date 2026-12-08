// PH04.6E.2 explicit event-time collision experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-ccd-event-time-')));
const emit = (label, data) =>
  console.log('PH04_CCD_EVENT_TIME_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
 const cases=[],observations=[],failures=[],owned=new Set(),queues=new Set(),cleanupErrors=[];
 let worlds=0,steps=0,intervals=0,casts=0,queueCount=0;
 const v=(x=0,y=0,z=0)=>({x,y,z}),finite=o=>Object.values(o).every(Number.isFinite),norm=o=>Math.hypot(o.x,o.y,o.z);
 function check(name,condition,actual,expected){cases.push({name,pass:!!condition,actual,expected});if(!condition)throw Error(name)}
 function release(set,item){if(!set.delete(item))return;try{item.free()}catch(e){cleanupErrors.push(String(e))}}
 function fixture(n,s,mode){
  const name='N='+n+' sign='+s+' '+mode,w=new sdk.World(v());owned.add(w);worlds++;
  let queue;
  try{
   const slow=mode==='slow-discrete',split=mode==='event-time-on',miss=mode==='miss-on',free=mode==='free-on',negative=mode==='policy-off';
   const enabled=split||miss||free||mode==='native-on',global=mode.startsWith('native-')||slow?1:0,speed=slow?3:360,ticks=slow?30:6,dt=1/(60*n);
   w.timestep=dt;w.numSolverIterations=4;w.maxCcdSubsteps=global;
   queue=new sdk.EventQueue(false);queues.add(queue);queueCount++;
   const flags=sdk.ActiveEvents.COLLISION_EVENTS|sdk.ActiveEvents.CONTACT_FORCE_EVENTS;
   const decorate=d=>d.setFriction(0).setRestitution(0).setActiveEvents(flags).setContactForceEventThreshold(0);
   const wall=free?null:w.createRigidBody(sdk.RigidBodyDesc.fixed()),wc=wall?w.createCollider(decorate(sdk.ColliderDesc.cuboid(.025,2,2)),wall):null;
   const ball=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(-s*.5,miss?2.2:0,0).setLinvel(s*speed,0,0).setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
   const bc=w.createCollider(decorate(sdk.ColliderDesc.ball(.1).setDensity(2)),ball);
   ball.recomputeMassPropertiesFromColliders();ball.enableCcd(enabled);ball.setSoftCcdPrediction(0);
   const mass=2*4*Math.PI*.1**3/3,I=.4*mass*.1**2,K0=.5*mass*speed**2;
   const prediction=w.integrationParameters.normalizedPredictionDistance,error=w.integrationParameters.normalizedAllowedLinearError;
   check(name+' config',Math.abs(w.timestep-dt)<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===global&&ball.isCcdEnabled()===enabled&&ball.softCcdPrediction()===0&&Math.abs(prediction-.02)<=1e-7&&Math.abs(error-.005)<=1e-7&&Math.abs(ball.mass()-mass)<=1e-5+1e-4*mass&&w.bodies.len()===(free?1:2)&&w.colliders.len()===(free?1:2),{mass:ball.mass(),prediction,error,global,enabled},'frozen settings and mass');
   const trace=[],collision=[],forces=[],manifolds=[];
   let active=false,starts=0,ends=0,invalidEvents=0,forceImpulse=0,peakK=K0,peakTransverse=0,peakAngular=0,elapsed=0,firstTimeError=0,peakIntervalError=0,toi=null;
   const pair=(a,b)=>wc&&((a===wc.handle&&b===bc.handle)||(b===wc.handle&&a===bc.handle));
   const state=()=>({p:ball.translation(),r:ball.rotation(),l:ball.linvel(),a:ball.angvel()});
   if(split||miss){
    const pre=state(),hit=wc.castShape(v(),new sdk.Ball(.1),pre.p,pre.r,pre.l,0,dt,true);casts++;
    check(name+' sweep read only',JSON.stringify(state())===JSON.stringify(pre),null,'no state mutation');
    toi=hit===null?null:hit[__TOI_FIELD__];
    check(name+' sweep oracle',miss?hit===null:Number.isFinite(toi)&&toi>0&&toi<dt&&Math.abs(toi*speed-.375)<=.0004,{toi,dt},miss?'miss':'analytic TOI');
   }
   function sample(requested,tick,i,segment){
    w.timestep=requested;const actual=w.timestep;
    if(!Number.isFinite(actual)||actual<=0||Math.abs(actual-requested)>1e-8)throw Error('invalid segment dt');
    w.step(queue);steps++;elapsed+=actual;
    const z=state();if(![z.p,z.r,z.l,z.a].every(finite))throw Error('nonfinite state');
    const K=.5*mass*norm(z.l)**2+.5*I*norm(z.a)**2;
    peakK=Math.max(peakK,K);peakTransverse=Math.max(peakTransverse,Math.abs(z.p.y-(miss?2.2:0)),Math.abs(z.p.z),Math.abs(z.l.y),Math.abs(z.l.z));peakAngular=Math.max(peakAngular,norm(z.a));
    const timing={tick,i,segment,dt:actual};
    trace.push({...timing,x:s*z.p.x,vx:s*z.l.x,K});
    queue.drainCollisionEvents((a,b,started)=>{
     if(!pair(a,b)||typeof started!=='boolean'||started===active)invalidEvents++;
     active=started;if(started)starts++;else ends++;
     collision.push({...timing,a,b,started});
    });
    queue.drainContactForceEvents(e=>{
     const a=e.collider1(),b=e.collider2(),force=e.totalForce(),magnitude=e.totalForceMagnitude();
     if(!pair(a,b)||!finite(force)||!Number.isFinite(magnitude)||magnitude<0)invalidEvents++;
     forceImpulse+=magnitude*actual;forces.push({...timing,force:{...force},magnitude});
    });
    if(wc)w.contactPair(wc,bc,(m,flipped)=>{
     const normal=m.normal(),count=m.numContacts(),impulses=[];
     if(!finite(normal)||!Number.isInteger(count)||count<0||count>16)throw Error('invalid contact manifold');
     for(let k=0;k<count;k++){const impulse=m.contactImpulse(k);if(!Number.isFinite(impulse))throw Error('nonfinite impulse');impulses.push(impulse)}
     if(manifolds.length<256)manifolds.push({...timing,normal:{...normal},flipped,count,impulses});
    });
    return actual;
   }
   for(let tick=1;tick<=ticks;tick++)for(let i=1;i<=n;i++){
    const durations=split&&tick===1&&i===1?[toi,.005/360,dt-toi-.005/360]:[dt];
    let actual=0;for(let j=0;j<durations.length;j++)actual+=sample(durations[j],tick,i,j+1);
    intervals++;peakIntervalError=Math.max(peakIntervalError,Math.abs(actual-dt));
    if(tick===1&&i===1)firstTimeError=Math.abs(actual-dt);
   }
   const final=trace.at(-1),peakX=Math.max(...trace.map(x=>x.x)),crossed=trace.some(x=>x.x>.125),strictStop=peakX<=-.115&&Math.abs(final.x+.125)<=.02&&Math.abs(final.vx)<=.02;
   const analyticX=-.5+speed*ticks/60,expectedImpulse=mass*speed,momentumLoss=mass*(speed-final.vx),result={name,n,s,mode,toi,trace,collision,forces,manifolds,starts,ends,invalidEvents,elapsed,peakIntervalError,firstTimeError,peakK,K0,peakTransverse,peakAngular,peakX,crossed,strictStop,final,analyticX,forceImpulse,expectedImpulse,momentumLoss};
   observations.push(result);
   check(name+' interval accounting',trace.length===ticks*n+(split?2:0)&&peakIntervalError<=1e-8&&Math.abs(elapsed-ticks/60)<=ticks*n*1e-8&&w.maxCcdSubsteps===global&&ball.isCcdEnabled()===enabled&&bc.isValid()&&(!wc||wc.isValid())&&w.bodies.len()===(free?1:2)&&w.colliders.len()===(free?1:2),{elapsed,steps:trace.length,peakIntervalError},'exact explicit steps and time');
   check(name+' energy and finite motion',peakK<=K0+1e-4+1e-3*K0&&peakTransverse<=.001&&peakAngular<=.02&&(!wall||norm(wall.linvel())===0&&norm(wall.angvel())===0),{peakK,K0,peakTransverse,peakAngular},'bounded energy and stationary wall');
   check(name+' event consistency',invalidEvents===0,{invalidEvents,starts,ends},'mapped pair and transition sequence');
   if(split){
    check(name+' event time response',Math.abs(trace[0].x+.125)<=.0004&&Math.abs(trace[1].vx)<=.02,{first:trace[0],second:trace[1]},'first contact and stopped contact window');
    check(name+' strict stop',strictStop,{peakX,final},'original strict CCD envelope');
    check(name+' impact evidence',starts>=1&&forces.some(f=>f.magnitude>0)&&manifolds.some(m=>m.count>0&&m.impulses.length>0)&&Math.abs(forceImpulse-expectedImpulse)<=.001+.01*expectedImpulse&&Math.abs(momentumLoss-expectedImpulse)<=mass*.02&&final.K<=1e-4,{starts,forceImpulse,expectedImpulse,momentumLoss,finalK:final.K,manifolds:manifolds.length},'native event, impulse and energy evidence');
   }else if(negative||miss||free){
    check(name+' analytic flight',Math.abs(final.x-analyticX)<=1e-4+1e-3*Math.abs(analyticX)&&Math.abs(final.vx-speed)<=1e-4+1e-3*speed&&trace[0].x>.125&&collision.length===0&&forces.length===0&&manifolds.length===0,{final,analyticX,events:collision.length,forces:forces.length},'unobstructed flight with no contact evidence');
   }else if(slow)check(name+' slow geometry',peakX<=-.105&&Math.abs(final.x+.125)<=.02&&Math.abs(final.vx)<=.02,{peakX,final},'original slow envelope');
   else check(name+' reproduce native negative',!crossed&&peakX>-.115,{peakX,final},'original strict penetration failure preserved');
  }finally{if(queue)release(queues,queue);release(owned,w)}
 }
 try{
  await sdk.init();check('pinned version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
  for(const n of [1,2,4])for(const s of [1,-1])for(const mode of ['event-time-on','policy-off','native-on','native-off','miss-on','free-on','slow-discrete']){
   try{fixture(n,s,mode)}catch(e){failures.push({name:'N='+n+' sign='+s+' '+mode,error:String(e)})}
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
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.equal(node.worlds, 42);
  assert.equal(web.worlds, 42);
  assert.equal(node.casts, 12);
  assert.equal(web.casts, 12);
  assert.equal(node.steps, 936);
  assert.equal(node.intervals, 924);
  assert.equal(node.queueCount, 42);
  assert.equal(web.steps, 936);
  assert.equal(web.intervals, 924);
  assert.equal(web.queueCount, 42);
  assert.deepEqual(node.cleanup, { ownedRemaining: 0, queuesRemaining: 0, errors: [] });
  assert.deepEqual(web.cleanup, { ownedRemaining: 0, queuesRemaining: 0, errors: [] });
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6E2_EVENT_TIME_RESPONSE_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    worlds: node.worlds,
    casts: node.casts,
    steps: node.steps,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
