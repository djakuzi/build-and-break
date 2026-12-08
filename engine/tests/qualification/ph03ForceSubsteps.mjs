// PH03.2 direct native force/substep experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph03-force-')));
const emit = (label, data) => console.log('PH03_FORCE_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run() {
  const cases=[],observations=[],owned=new Set(),cleanupErrors=[];
  const result={status:'FAIL',cases,observations,steps:0,cleanup:null};
  const v=(x=0,y=0,z=0)=>({x,y,z}),xyz=p=>[p.x,p.y,p.z];
  const norm=a=>Math.hypot(...a);
  const close=(a,b)=>a.every(Number.isFinite)&&norm(a.map((x,i)=>x-b[i]))<=1e-4+1e-3*norm(b);
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function vector(name,a,b){check(name,close(a,b),a,b)}
  function release(w){
    owned.delete(w);
    try{w.free()}catch(e){cleanupErrors.push(String(e));throw e}
  }
  function fixture(n,label){
    const w=new sdk.World(v());owned.add(w);w.timestep=1/(60*n);
    const b=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setLinvel(0,0,0).setLinearDamping(0).setAngularDamping(0).setCanSleep(false));
    w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setDensity(2),b);
    const required=['addForce','applyImpulse','resetForces','addTorque','resetTorques','addForceAtPoint','userForce','userTorque','linvel','angvel','worldCom','recomputeMassPropertiesFromColliders'];
    check(label+' runtime methods',required.every(k=>typeof b[k]==='function'),required.map(k=>[k,typeof b[k]]),'all functions');
    b.recomputeMassPropertiesFromColliders();
    const mass=b.mass(), inertia=xyz(b.principalInertia());
    check(label+' timestep',Number.isFinite(w.timestep)&&Math.abs(w.timestep-1/(60*n))<=1e-8,w.timestep,1/(60*n));
    check(label+' mass',Number.isFinite(mass)&&Math.abs(mass-2)<=0.00021,mass,2);
    check(label+' inertia',inertia.every(Number.isFinite)&&norm(inertia.map(x=>x-1/3))<=1e-5+1e-3*Math.sqrt(1/3),inertia,[1/3,1/3,1/3]);
    vector(label+' initial velocity',xyz(b.linvel()),[0,0,0]);
    vector(label+' initial angular velocity',xyz(b.angvel()),[0,0,0]);
    check(label+' registry',w.bodies.len()===1&&w.colliders.len()===1,[w.bodies.len(),w.colliders.len()],[1,1]);
    observations.push({label,config:{dt:w.timestep,gravity:xyz(w.gravity),numSolverIterations:w.numSolverIterations??null,numInternalPgsIterations:w.numInternalPgsIterations??null,maxCcdSubsteps:w.maxCcdSubsteps??null},mass,inertia});
    return {w,b,steps:0,ticks:0,impulses:0};
  }
  function tick(f,n,label){
    const before=f.steps;
    for(let i=0;i<n;i++){f.w.step();f.steps++;result.steps++}
    f.ticks++;
    check(label+' exact substeps',f.steps-before===n,f.steps-before,n);
    const position=xyz(f.b.translation()),linear=xyz(f.b.linvel()),angular=xyz(f.b.angvel());
    check(label+' finite state',[...position,...linear,...angular].every(Number.isFinite),{position,linear,angular},'finite');
    observations.push({label,position,linear,angular,steps:f.steps,ticks:f.ticks,impulses:f.impulses});
  }
  try{
    await sdk.init();result.version=sdk.version();
    for(const n of [1,2,4]){
      const label='N='+n;
      const combined=fixture(n,label+' combined');
      combined.b.addForce(v(6),true);
      combined.b.applyImpulse(v(2),true);combined.impulses++;
      tick(combined,n,label+' combined first');
      const observed=xyz(combined.b.linvel());
      vector(label+' combined velocity',observed,[1.05,0,0]);
      check(label+' exactly one impulse and logical tick',combined.impulses===1&&combined.ticks===1,[combined.impulses,combined.ticks],[1,1]);
      if(n>1){
        check(label+' duplicated impulse oracle rejected',!close(observed,[n+0.05,0,0]),observed,[n+0.05,0,0]);
        check(label+' divided force oracle rejected',!close(observed,[1+0.05/n,0,0]),observed,[1+0.05/n,0,0]);
      }
      tick(combined,n,label+' no reset');
      vector(label+' native force persistence',xyz(combined.b.linvel()),[1.10,0,0]);
      combined.b.resetForces(true);
      vector(label+' force reset readback',xyz(combined.b.userForce()),[0,0,0]);
      tick(combined,n,label+' after reset');
      vector(label+' no residual force',xyz(combined.b.linvel()),[1.10,0,0]);
      check(label+' exact combined counts',combined.steps===3*n&&combined.ticks===3&&combined.impulses===1,[combined.steps,combined.ticks,combined.impulses],[3*n,3,1]);
      release(combined.w);
      const force=fixture(n,label+' force only');
      force.b.addForce(v(6),true);
      tick(force,n,label+' force only first');
      vector(label+' force only velocity',xyz(force.b.linvel()),[0.05,0,0]);
      force.b.resetForces(true);
      tick(force,n,label+' force only reset');
      vector(label+' force only unchanged',xyz(force.b.linvel()),[0.05,0,0]);
      release(force.w);
      const impulse=fixture(n,label+' impulse only');
      impulse.b.applyImpulse(v(2),true);impulse.impulses++;
      tick(impulse,n,label+' impulse only');
      vector(label+' impulse only velocity',xyz(impulse.b.linvel()),[1,0,0]);
      check(label+' impulse only exact count',impulse.impulses===1&&impulse.ticks===1,[impulse.impulses,impulse.ticks],[1,1]);
      release(impulse.w);
      const torque=fixture(n,label+' torque');
      const com=torque.b.worldCom();
      torque.b.addForceAtPoint(v(0,2,0),v(com.x+0.5,com.y,com.z),true);
      vector(label+' point force readback',xyz(torque.b.userForce()),[0,2,0]);
      vector(label+' lever cross force',xyz(torque.b.userTorque()),[0,0,1]);
      torque.b.resetForces(true);torque.b.resetTorques(true);
      vector(label+' cleared point force',xyz(torque.b.userForce()),[0,0,0]);
      vector(label+' cleared point torque',xyz(torque.b.userTorque()),[0,0,0]);
      torque.b.addTorque(v(0,0,1),true);
      tick(torque,n,label+' torque first');
      vector(label+' angular integral',xyz(torque.b.angvel()),[0,0,0.05]);
      vector(label+' torque no translation velocity',xyz(torque.b.linvel()),[0,0,0]);
      torque.b.resetTorques(true);
      tick(torque,n,label+' torque reset');
      vector(label+' no residual torque',xyz(torque.b.angvel()),[0,0,0.05]);
      release(torque.w);
    }
    check('total explicit native steps',result.steps===56,result.steps,56);
    check('all acquired worlds released',owned.size===0,owned.size,0);
    result.status='PASS';
  }catch(e){result.error=String(e)}
  finally{
    for(const w of owned){try{release(w)}catch(e){cleanupErrors.push(String(e))}}
    result.cleanup={ownedRemaining:owned.size,errors:cleanupErrors};
    if(cleanupErrors.length||owned.size)result.status='FAIL';
  }
  return result;
}
`;
let browser;
let server;
try {
  const declarations = [];
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const selected =
    /\b(?:addForce|applyImpulse|resetForces|addTorque|resetTorques|addForceAtPoint|userForce|userTorque|linvel|angvel|worldCom|recomputeMassPropertiesFromColliders)\s*\(/;
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    for (const line of readFileSync(join(dist, path), 'utf8').split('\n')) {
      if (selected.test(line)) declarations.push({ path, signature: line.trim() });
    }
  }
  emit('DECLARATIONS', declarations);
  for (const name of [
    'addForce',
    'applyImpulse',
    'resetForces',
    'addTorque',
    'resetTorques',
    'addForceAtPoint',
    'userForce',
    'userTorque',
    'linvel',
    'angvel',
    'worldCom',
    'recomputeMassPropertiesFromColliders',
  ]) {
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
    scope: 'PH03_2_DIRECT_NATIVE_FORCE_SUBSTEPS_ONLY',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
