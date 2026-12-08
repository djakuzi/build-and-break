// PH02.3 direct native mass experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph02-mass-')));
const emit = (label, data) => console.log('PH02_MASS_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run() {
  const cases=[], observations=[], owned=new Set();
  const result={status:'FAIL',cases,observations,steps:0,cleanup:null};
  const v=(x,y,z)=>({x,y,z}), xyz=p=>[p.x,p.y,p.z];
  const norm=a=>Math.hypot(...a);
  const close=(a,b,t)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
  const massTol=m=>1e-5+1e-4*Math.abs(m);
  const tensorTol=a=>1e-5+1e-3*norm(a);
  const delta=(a,b)=>norm(a.map((x,i)=>x-b[i]));
  function check(name,condition,actual,expected) {
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function matrix(q) {
    const n=Math.hypot(q.x,q.y,q.z,q.w);
    if(!Number.isFinite(n)||n===0||Math.abs(n-1)>0.001)throw Error('invalid native quaternion');
    const x=q.x/n,y=q.y/n,z=q.z/n,w=q.w/n;
    return [1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
  }
  function rotateTensor(r,d) {
    return Array.from({length:9},(_,i)=>{
      const row=Math.floor(i/3),col=i%3;
      return d.reduce((s,x,k)=>s+r[3*row+k]*x*r[3*col+k],0);
    });
  }
  function rotateFull(r,a) {
    return Array.from({length:9},(_,i)=>{
      const row=Math.floor(i/3),col=i%3;
      let s=0;for(let j=0;j<3;j++)for(let k=0;k<3;k++)s+=r[3*row+j]*a[3*j+k]*r[3*col+k];
      return s;
    });
  }
  function world(){
    const w=new sdk.World(v(0,0,0));owned.add(w);w.timestep=1/60;return w;
  }
  function release(w){owned.delete(w);w.free()}
  function read(b){
    const principal=xyz(b.principalInertia());
    if(!principal.every(x=>Number.isFinite(x)&&x>=0))throw Error('invalid native principal inertia');
    const frame=b.principalInertiaLocalFrame(),rotation=b.rotation();
    const localTensor=rotateTensor(matrix(frame),principal);
    const worldTensor=rotateFull(matrix(rotation),localTensor);
    return {mass:b.mass(),localCom:xyz(b.localCom()),worldCom:xyz(b.worldCom()),principal,frame,rotation,localTensor,worldTensor};
  }
  function verify(label,a,mass,localCom,worldCom,localTensor,worldTensor){
    check(label+' mass',close(a.mass,mass,massTol(mass)),a.mass,mass);
    check(label+' local COM',delta(a.localCom,localCom)<=0.0004,a.localCom,localCom);
    check(label+' world COM',delta(a.worldCom,worldCom)<=0.0004,a.worldCom,worldCom);
    check(label+' local tensor',delta(a.localTensor,localTensor)<=tensorTol(localTensor),a.localTensor,localTensor);
    check(label+' world tensor',delta(a.worldTensor,worldTensor)<=tensorTol(worldTensor),a.worldTensor,worldTensor);
  }
  function recompute(b,label){
    const before=read(b);
    if(typeof b.recomputeMassPropertiesFromColliders!=='function')throw Error('native recompute absent');
    b.recomputeMassPropertiesFromColliders();
    const after=read(b);observations.push({label,before,after});return after;
  }
  try{
    await sdk.init();result.version=sdk.version();
    const lt=[2/3,0,0,0,14/3,0,0,0,14/3],wt=[8/3,-2,0,-2,8/3,0,0,0,14/3];
    for(const offset of [0,1]){
      const w=world(),label='compound offset '+offset;
      const b=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(3,2,-1).setRotation({x:0,y:0,z:Math.sin(Math.PI/8),w:Math.cos(Math.PI/8)}));
      for(const x of [-1+offset,1+offset])w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setTranslation(x,0,0).setDensity(2),b);
      const lc=[offset,0,0],wc=[3+offset*Math.SQRT1_2,2+offset*Math.SQRT1_2,-1];
      const a=recompute(b,label+' initial');
      verify(label,a,4,lc,wc,lt,wt);
      check(label+' doubled mass oracle rejected',!close(a.mass,8,massTol(8)),a.mass,4);
      check(label+' unrotated tensor oracle rejected',delta(a.worldTensor,lt)>tensorTol(lt),a.worldTensor,wt);
      const sensor=w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setTranslation(0,3,0).setSensor(true).setDensity(0),b);
      check(label+' sensor flag',sensor.isSensor(),sensor.isSensor(),true);
      check(label+' sensor mass zero',close(sensor.mass(),0,1e-5),sensor.mass(),0);
      verify(label+' sensor added',recompute(b,label+' sensor added'),4,lc,wc,lt,wt);
      w.removeCollider(sensor,true);
      verify(label+' sensor removed',recompute(b,label+' sensor removed'),4,lc,wc,lt,wt);
      check(label+' counts',w.bodies.len()===1&&w.colliders.len()===2,[w.bodies.len(),w.colliders.len()],[1,2]);
      release(w);
    }
    const w=world(),b=w.createRigidBody(sdk.RigidBodyDesc.dynamic());
    w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setDensity(1),b);
    const t=[1/6,0,0,0,1/6,0,0,0,1/6];
    verify('positive contribution',recompute(b,'positive contribution'),1,[0,0,0],[0,0,0],t,t);
    release(w);
    check('zero simulation steps',result.steps===0,result.steps,0);
    check('all acquired worlds released',owned.size===0,owned.size,0);
    result.status='PASS';
  }catch(e){result.error=String(e)}
  finally{
    const errors=[];
    for(const w of owned){try{release(w)}catch(e){errors.push(String(e))}}
    result.cleanup={ownedRemaining:owned.size,errors};
    if(errors.length||owned.size)result.status='FAIL';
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
    /\b(?:mass|localCom|worldCom|principalInertia|principalInertiaLocalFrame|recomputeMassPropertiesFromColliders|setDensity|setSensor|isSensor|removeCollider)\s*\(/;
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    for (const line of readFileSync(join(dist, path), 'utf8').split('\n')) {
      if (selected.test(line)) declarations.push({ path, signature: line.trim() });
    }
  }
  emit('DECLARATIONS', declarations);
  assert.ok(declarations.length > 0);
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
    scope: 'PH02_3_DIRECT_NATIVE_MASS_INERTIA_ONLY',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
