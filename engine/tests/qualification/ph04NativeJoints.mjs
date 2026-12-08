// PH04.2 native passive joint experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-joint-')));
const emit = (label, data) => console.log('PH04_JOINT_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
 const cases=[],observations=[],owned=new Set(),errors=[];
 const result={status:'FAIL',cases,observations,steps:0};
 const v=(x=0,y=0,z=0)=>({x,y,z});
 const xyz=p=>[p.x,p.y,p.z];
 const rotate=(q,p)=>{
  const t=[2*(q.y*p[2]-q.z*p[1]),2*(q.z*p[0]-q.x*p[2]),2*(q.x*p[1]-q.y*p[0])];
  return [p[0]+q.w*t[0]+q.y*t[2]-q.z*t[1],p[1]+q.w*t[1]+q.z*t[0]-q.x*t[2],p[2]+q.w*t[2]+q.x*t[1]-q.y*t[0]];
 };
 const axisAngle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,a.reduce((s,x,i)=>s+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b)))));
 const methods=x=>{const out=new Set();for(let p=x;p&&p!==Object.prototype;p=Object.getPrototypeOf(p))for(const k of Object.getOwnPropertyNames(p))if(typeof Object.getOwnPropertyDescriptor(p,k)?.value==='function')out.add(k);return [...out].sort()};
 const check=(name,ok,actual,expected)=>cases.push({name,pass:!!ok,actual,expected});
 const requireMethod=(o,k)=>{if(typeof o[k]!=='function')throw Error('Missing installed runtime method '+k)};
 function release(w){owned.delete(w);try{w.free()}catch(e){errors.push(String(e));throw e}}
 function fixture(kind,rotated){
  const w=new sdk.World(v());owned.add(w);w.timestep=1/60;w.numSolverIterations=4;w.maxCcdSubsteps=1;
  const a=w.createRigidBody(sdk.RigidBodyDesc.fixed());
  const desc=sdk.RigidBodyDesc.dynamic().setCanSleep(false).setLinearDamping(0).setAngularDamping(0);
  if(rotated)desc.setRotation({x:0,y:0,z:Math.SQRT1_2,w:Math.SQRT1_2});
  const b=w.createRigidBody(desc);
  w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(1),b);
  b.recomputeMassPropertiesFromColliders();
  requireMethod(sdk.JointData,kind);
  function create(x,y){
   if(x===y)throw Error('same endpoint fixture admission');
   return w.createImpulseJoint(sdk.JointData[kind](v(),v(),v(1)),x,y,true);
  }
  let same=false;try{create(a,a)}catch(e){same=String(e).includes('same endpoint fixture admission')}
  check(kind+' '+rotated+' same endpoint fixture guard',same,same,true);
  const j=create(a,b);
  check(kind+' '+rotated+' registry',w.bodies.len()===2&&w.colliders.len()===1&&w.impulseJoints.len()===1,[w.bodies.len(),w.colliders.len(),w.impulseJoints.len()],[2,1,1]);
  return {w,a,b,j};
 }
 function sample(f,kind,localB=[1,0,0]){
  const p=xyz(f.b.translation()),q=f.b.rotation(),qa=f.a.rotation();
  const axis=axisAngle(rotate(qa,[1,0,0]),rotate(q,localB));
  const coordinate=kind==='revolute'?2*Math.atan2(q.w<0?-q.x:q.x,Math.abs(q.w)):p[0];
  const anchor=kind==='revolute'?Math.hypot(...p):Math.hypot(p[1],p[2]);
  return {coordinate,anchor,axis,finite:[...p,q.x,q.y,q.z,q.w,...xyz(f.b.linvel()),...xyz(f.b.angvel()),coordinate,anchor,axis].every(Number.isFinite),rotation:[q.x,q.y,q.z,q.w]};
 }
 try{
  await sdk.init();result.version=sdk.version();result.factoryMethods=methods(sdk.JointData);
  for(const kind of ['revolute','prismatic']){
   for(const sign of [-1,1]){
    const label=kind+' '+sign,f=fixture(kind,false);
    const cap=kind==='revolute'?.4:.25,tol=kind==='revolute'?.02:.01;
    observations.push({label,methods:methods(f.j),mass:f.b.mass(),dt:f.w.timestep,iterations:f.w.numSolverIterations,ccd:f.w.maxCcdSubsteps});
    requireMethod(f.j,'setLimits');f.j.setLimits(-cap,cap);
    if(typeof f.j.setContactsEnabled==='function'&&typeof f.j.contactsEnabled==='function'){
     f.j.setContactsEnabled(false);check(label+' contact disabled readback',f.j.contactsEnabled()===false,f.j.contactsEnabled(),false);
     f.j.setContactsEnabled(true);check(label+' contact enabled readback',f.j.contactsEnabled()===true,f.j.contactsEnabled(),true);
    }
    if(kind==='revolute')f.b.addTorque(v(sign*.1,.03),true);else f.b.addForce(v(sign,.1),true);
    const peak={anchor:0,axis:0,limit:0},settled={anchor:0,axis:0,limit:0,stop:0};let allFinite=true,last;
    for(let i=0;i<600;i++){
     f.w.step();result.steps++;last=sample(f,kind);allFinite=allFinite&&last.finite;
     const limit=Math.max(0,Math.abs(last.coordinate)-cap);
     for(const k of ['anchor','axis'])peak[k]=Math.max(peak[k],last[k]);
     peak.limit=Math.max(peak.limit,limit);
     if(i>=480){
      for(const k of ['anchor','axis'])settled[k]=Math.max(settled[k],last[k]);
      settled.limit=Math.max(settled.limit,limit);settled.stop=Math.max(settled.stop,Math.abs(last.coordinate-sign*cap));
     }
    }
    check(label+' finite trajectory',allFinite,allFinite,true);
    check(label+' directed motion',sign*last.coordinate>cap/2,last.coordinate,sign*cap);
    check(label+' settled anchor',settled.anchor<=.01,settled.anchor,.01);
    check(label+' settled axis',settled.axis<=.02,settled.axis,.02);
    check(label+' settled limit',settled.limit<=tol,settled.limit,tol);
    check(label+' settled driven stop',settled.stop<=tol,settled.stop,tol);
    observations.push({label,peak,settled,last});
    f.w.removeImpulseJoint(f.j,true);check(label+' joint removed',f.w.impulseJoints.len()===0,f.w.impulseJoints.len(),0);release(f.w);
   }
   const f=fixture(kind,true),before=sample(f,kind,[0,-1,0]);
   check(kind+' independent local frame analytic initial',before.axis<=1e-6,before.axis,0);
   let last;for(let i=0;i<600;i++){f.w.step();result.steps++;last=sample(f,kind,[0,-1,0]);if(!last.finite)throw Error('nonfinite diagnostic')}
   observations.push({label:kind+' shared-axis diagnostic only',before,last,sharedAxis:sample(f,kind),methods:methods(f.j),disposition:'NOT independent frame qualification'});
   release(f.w);
  }
  check('exact steps',result.steps===3600,result.steps,3600);
  check('all worlds released',owned.size===0,owned.size,0);
  result.status=cases.every(c=>c.pass)?'PASS':'FAIL';
 }catch(e){result.error=String(e)}
 finally{for(const w of owned){try{release(w)}catch(e){errors.push(String(e))}}result.cleanup={ownedRemaining:owned.size,errors};if(errors.length||owned.size)result.status='FAIL'}
 return result;
}
`;
let browser;
let server;
try {
  const declarations = [];
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const selected = /\b(?:revolute|prismatic|setLimits|limitsEnabled|limitsMin|limitsMax|setContactsEnabled|contactsEnabled|setLocalAnchor1|setLocalAnchor2|axis|localAxis|frame|configureMotor\w*|motor\w*)\b/i;
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    if (!/joint/i.test(path)) continue;
    for (const line of readFileSync(join(dist, path), 'utf8').split('\n')) {
      if (selected.test(line)) declarations.push({ path, signature: line.trim() });
    }
  }
  emit('DECLARATIONS', declarations);
  for (const name of ['revolute','prismatic','setLimits']) {
    assert.ok(declarations.some(e => e.signature.includes(name+'(')), 'Missing installed declaration: '+name);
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
    scope: 'PH04_2_SHARED_AXIS_PASSIVE_JOINTS_ONLY',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
