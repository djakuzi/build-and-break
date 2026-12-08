// PH04.6I effective mass and inertia experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-effective-inertia-')));
const emit = (label, data) =>
  console.log('PH04_EFFECTIVE_INERTIA_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
 const cases=[],observations=[],failures=[],owned=new Set(),cleanupErrors=[];
 let worlds=0,calls=0,steps=0;
 const v=(x=0,y=0,z=0)=>({x,y,z}),xyz=p=>[p.x,p.y,p.z],norm=a=>Math.hypot(...a);
 const delta=(a,b)=>norm(a.map((x,i)=>x-b[i])),close=(a,b,abs=1e-5,rel=1e-3)=>a.length===b.length&&a.every(Number.isFinite)&&delta(a,b)<=abs+rel*norm(b);
 const finite=o=>Object.values(o).every(Number.isFinite);
 function check(name,ok,actual,expected){cases.push({name,pass:!!ok,actual,expected});if(!ok)failures.push({name,error:'assertion failed'})}
 function require(ok,label){if(!ok)throw Error(label)}
 function release(w){if(!owned.delete(w))return;try{w.free()}catch(e){cleanupErrors.push(String(e))}}
 const rotations=[
  {id:'identity',q:{x:0,y:0,z:0,w:1},r:[1,0,0,0,1,0,0,0,1]},
  {id:'z90',q:{x:0,y:0,z:Math.SQRT1_2,w:Math.SQRT1_2},r:[0,-1,0,1,0,0,0,0,1]},
  {id:'z45',q:{x:0,y:0,z:Math.sin(Math.PI/8),w:Math.cos(Math.PI/8)},r:[Math.SQRT1_2,-Math.SQRT1_2,0,Math.SQRT1_2,Math.SQRT1_2,0,0,0,1]}
 ];
 const tensor=(r,d)=>Array.from({length:9},(_,i)=>d.reduce((s,x,k)=>s+r[3*Math.floor(i/3)+k]*x*r[3*(i%3)+k],0));
 const mv=(m,a)=>[0,1,2].map(i=>m[3*i]*a[0]+m[3*i+1]*a[1]+m[3*i+2]*a[2]);
 const masked=(m,p)=>m.map((x,i)=>x*p[Math.floor(i/3)]*p[i%3]);
 const diag=d=>[d[0],0,0,0,d[1],0,0,0,d[2]];
 function copyMatrix(m){return [m.m11,m.m12,m.m13,m.m12,m.m22,m.m23,m.m13,m.m23,m.m33]}
 const state=b=>({p:xyz(b.translation()),q:{...b.rotation()},v:xyz(b.linvel()),w:xyz(b.angvel()),f:xyz(b.userForce()),t:xyz(b.userTorque())});
 function read(b){
  return {mass:b.mass(),inv:b.invMass(),effective:xyz(b.effectiveInvMass()),tensor:copyMatrix(b.effectiveWorldInvInertia()),angular:copyMatrix(b.effectiveAngularInertia()),principal:xyz(b.principalInertia()),local:xyz(b.localCom()),world:xyz(b.worldCom())};
 }
 function fixture(shape,rotation,mode,sign){
  const name=shape.id+' '+rotation.id+' '+mode+' sign='+sign,w=new sdk.World(v());owned.add(w);worlds++;
  try{
   w.timestep=1/60;w.numSolverIterations=4;w.maxCcdSubsteps=1;
   const b=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setRotation(rotation.q).setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
   w.createCollider(sdk.ColliderDesc.cuboid(...shape.h).setDensity(2),b);b.recomputeMassPropertiesFromColliders();
   const tm=mode==='all-locked'?[0,0,0]:mode==='translation-x'?[1,0,0]:[1,1,1];
   const am=mode==='all-locked'?[0,0,0]:mode==='rotation-x'?[1,0,0]:[1,1,1];
   b.setEnabledTranslations(...tm.map(Boolean),true);b.setEnabledRotations(...am.map(Boolean),true);
   const [x,y,z]=shape.h,m=16*x*y*z,I=[m*(y*y+z*z)/3,m*(x*x+z*z)/3,m*(x*x+y*y)/3],T=tensor(rotation.r,I.map(i=>1/i)),W=tensor(rotation.r,I);
   const expectedMass=tm.map(x=>x/m),expectedTensor=masked(T,am),expectedAngular=mode==='all-locked'?diag([0,0,0]):mode==='rotation-x'?diag([1/T[0],0,0]):W;
   const before=state(b),a=read(b),again=read(b),afterRead=state(b);
   require([a.mass,a.inv,...a.effective,...a.tensor,...a.angular,...a.principal,...a.local,...a.world].every(Number.isFinite),'nonfinite readback');
   check(name+' config and COM',Math.abs(a.mass-m)<=1e-5+1e-4*m&&norm(a.local)<=1e-6&&norm(a.world)<=1e-6&&w.bodies.len()===1&&w.colliders.len()===1&&w.impulseJoints.len()===0&&b.isValid(),{mass:a.mass,local:a.local,world:a.world},'authored centered body');
   check(name+' read-only copies',JSON.stringify(before)===JSON.stringify(afterRead)&&JSON.stringify(a)===JSON.stringify(again)&&norm(before.v)===0&&norm(before.w)===0,null,'unchanged state and equal copies');
   check(name+' inverse mass',close([a.inv],[1/m])&&close(a.effective,expectedMass),{scalar:a.inv,vector:a.effective},{scalar:1/m,vector:expectedMass});
   check(name+' inverse angular tensor',close(a.tensor,expectedTensor),a.tensor,expectedTensor);
   check(name+' effective angular inertia hypothesis',close(a.angular,expectedAngular),a.angular,expectedAngular);
   const principalBound=1/Math.min(...I),rowNorm=Math.max(...[0,1,2].map(i=>a.tensor.slice(3*i,3*i+3).reduce((s,x)=>s+Math.abs(x),0)));
   check(name+' diagonal spectral envelope', [0,4,8].every(i=>a.tensor[i]>=-1e-5&&a.tensor[i]<=principalBound+1e-5+1e-3*principalBound),{diagonal:[a.tensor[0],a.tensor[4],a.tensor[8]],principalBound},'ideal bound diagnostic');
   if(shape.id==='anisotropic'&&rotation.id!=='identity'&&am.every(x=>x===1))check(name+' rotated tensor discriminator',!close(a.tensor,diag(I.map(x=>1/x))),a.tensor,'different from unrotated reference');
   const j=[.03,.02,.01].map(x=>Math.fround(sign*x)),t=[.002,.003,.004].map(x=>Math.fround(sign*x));
   b.applyImpulse(v(...j),true);calls++;const middle=state(b);
   b.applyTorqueImpulse(v(...t),true);calls++;const end=state(b);
   require([middle,end].every(s=>[...s.p,...s.v,...s.w,...s.f,...s.t,...Object.values(s.q)].every(Number.isFinite)),'nonfinite effect');
   const expV=expectedMass.map((x,i)=>x*j[i]),expW=mv(expectedTensor,t),readV=a.effective.map((x,i)=>x*j[i]),readW=mv(a.tensor,t);
   check(name+' linear analytic response',close(middle.v,expV,1e-6)&&norm(middle.w)<=1e-6,middle.v,expV);
   check(name+' angular analytic response',close(end.w,expW,1e-6),end.w,expW);
   check(name+' readback operator response',close(middle.v,readV,1e-6)&&close(end.w,readW,1e-6),{v:middle.v,w:end.w},{v:readV,w:readW});
   check(name+' locked axes',tm.every((x,i)=>x||Math.abs(end.v[i])<=1e-6)&&am.every((x,i)=>x||Math.abs(end.w[i])<=1e-6),{v:end.v,w:end.w},'zero disabled components');
   check(name+' unchanged poses and unrelated state',JSON.stringify(before.p)===JSON.stringify(middle.p)&&JSON.stringify(before.p)===JSON.stringify(end.p)&&JSON.stringify(before.q)===JSON.stringify(middle.q)&&JSON.stringify(before.q)===JSON.stringify(end.q)&&JSON.stringify(middle.v)===JSON.stringify(end.v)&&norm(end.f)===0&&norm(end.t)===0&&w.bodies.len()===1&&w.colliders.len()===1&&w.impulseJoints.len()===0,{before,middle,end},'no step or unrelated effect');
   observations.push({name,shape:shape.id,rotation:rotation.id,mode,sign,read:a,expectedMass,expectedTensor,expectedAngular,linearError:delta(middle.v,expV),angularError:delta(end.w,expW),readLinearError:delta(middle.v,readV),readAngularError:delta(end.w,readW),tensorError:delta(a.tensor,expectedTensor),inertiaError:delta(a.angular,expectedAngular),principalBound,rowNorm,actualV:middle.v,actualW:end.w});
  }finally{release(w)}
 }
 try{
  await sdk.init();check('pinned version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
  for(const shape of [{id:'isotropic',h:[.5,.5,.5]},{id:'anisotropic',h:[.5,1,1.5]}])for(const rotation of rotations)for(const mode of ['free','translation-x','rotation-x','all-locked'])for(const sign of [1,-1]){
   try{fixture(shape,rotation,mode,sign)}catch(e){failures.push({name:shape.id+' '+rotation.id+' '+mode+' sign='+sign,error:String(e)})}
  }
 }catch(e){failures.push({name:'setup',error:String(e)})}
 finally{for(const w of owned)release(w)}
 return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,worlds,calls,steps,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}

`;
let browser;
let server;
try {
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const declaration = readFileSync(join(dist, 'dynamics/rigid_body.d.ts'), 'utf8');
  const methods = [
    'invMass',
    'effectiveInvMass',
    'effectiveWorldInvInertia',
    'effectiveAngularInertia',
    'setEnabledTranslations',
    'setEnabledRotations',
    'applyImpulse',
    'applyTorqueImpulse',
  ];
  emit(
    'DECLARATIONS',
    declaration.split('\n').filter((line) => methods.some((name) => line.includes(name + '('))),
  );
  for (const name of methods) assert.ok(declaration.includes(name + '('), name + ' absent');
  const matrix = readdirSync(dist, { recursive: true })
    .filter((p) => p.endsWith('.d.ts'))
    .flatMap((path) => {
      const source = readFileSync(join(dist, path), 'utf8');
      const found = source.match(/(?:class|interface)\s+SdpMatrix3\b[^\{]*\{([\s\S]*?)\n\}/);
      return found ? [{ path, body: found[1] }] : [];
    });
  emit('MATRIX_DECLARATION', matrix);
  assert.equal(matrix.length, 1, 'expected one public SdpMatrix3 declaration');
  for (const name of ['m11', 'm12', 'm13', 'm22', 'm23', 'm33'])
    assert.ok(
      new RegExp('\\b' + name + '(?:\\(\\))?\\s*:\\s*number').test(matrix[0].body),
      'matrix component not verified: ' + name,
    );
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
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  for (const result of [node, web]) {
    assert.equal(result.steps, 0);
    assert.equal(result.worlds, 48);
    assert.equal(result.calls, 96);
    assert.equal(result.observations.length, 48);
    assert.deepEqual(result.cleanup, { ownedRemaining: 0, errors: [] });
  }
  assert.deepEqual(
    web.cases.map((c) => c.pass),
    node.cases.map((c) => c.pass),
  );
  emit('DISPOSITION', {
    status: node.status === 'PASS' && web.status === 'PASS' ? 'PASS' : 'FAIL',
    scope: 'PH04_6I_EFFECTIVE_MASS_INERTIA_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    worlds: node.worlds,
    calls: node.calls,
    steps: node.steps,
  });
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
