// PH04.6E.1 direct swept detection experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-ccd-sweep-')));
const emit = (label, data) => console.log('PH04_CCD_SWEEP_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
 const cases=[],observations=[],failures=[],owned=new Set(),cleanupErrors=[];
 let worlds=0,casts=0,steps=0;
 const v=(x=0,y=0,z=0)=>({x,y,z});
 const finite=o=>Object.values(o).every(Number.isFinite);
 function check(name,condition,actual,expected){
  cases.push({name,pass:!!condition,actual,expected});
  if(!condition)throw Error(name);
 }
 function release(w){if(!owned.delete(w))return;try{w.free()}catch(e){cleanupErrors.push(String(e))}}
 function fixture(n,s,mode){
  const name='N='+n+' sign='+s+' '+mode,w=new sdk.World(v());owned.add(w);worlds++;
  try{
   w.timestep=1/(60*n);w.numSolverIterations=4;w.maxCcdSubsteps=1;
   const wall=w.createRigidBody(sdk.RigidBodyDesc.fixed());
   const collider=w.createCollider(sdk.ColliderDesc.cuboid(.025,2,2).setFriction(0).setRestitution(0),wall);
   const speed=mode==='slow'?3:360,x=-s*.5,y=mode==='miss'?2.2:0,vx=s*speed*(mode==='retreat'?-1:1);
   const enabled=mode==='approach-on';
   const ball=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(x,y,0).setLinvel(vx,0,0).setLinearDamping(0).setAngularDamping(0).setCanSleep(false));
   w.createCollider(sdk.ColliderDesc.ball(.1).setDensity(2).setFriction(0).setRestitution(0),ball);
   ball.recomputeMassPropertiesFromColliders();ball.enableCcd(enabled);ball.setSoftCcdPrediction(0);
   const horizon=mode==='short'?.5*(.375/360):mode==='slow'?.2:w.timestep;
   const snapshot=()=>({wall:{p:wall.translation(),q:wall.rotation(),v:wall.linvel(),omega:wall.angvel()},ball:{p:ball.translation(),q:ball.rotation(),v:ball.linvel(),omega:ball.angvel(),ccd:ball.isCcdEnabled(),soft:ball.softCcdPrediction(),mass:ball.mass()},counts:[w.bodies.len(),w.colliders.len(),w.impulseJoints.len()],dt:w.timestep,solver:w.numSolverIterations,global:w.maxCcdSubsteps});
   const before=snapshot(),p=ball.translation(),q=ball.rotation(),velocity=ball.linvel();
   check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&ball.isCcdEnabled()===enabled&&ball.softCcdPrediction()===0&&Number.isFinite(ball.mass())&&ball.mass()>0&&finite(p)&&finite(q)&&finite(velocity)&&Math.abs(p.x-x)<=1e-6&&Math.abs(p.y-y)<=1e-6&&Math.abs(velocity.x-vx)<=1e-6&&velocity.y===0&&velocity.z===0&&JSON.stringify(before.counts)==='[2,2,0]',before,'frozen sphere/wall state');
   check(name+' runtime direct cast method',typeof collider.castShape==='function',typeof collider.castShape,'function');
   const raw=collider.castShape(v(),new sdk.Ball(.1),p,q,velocity,0,horizon,true);casts++;
   const after=snapshot();
   const field=__TOI_FIELD__,hit=raw===null?null:{time:raw[field],fields:Object.getOwnPropertyNames(raw),vectors:Object.fromEntries(Object.entries(raw).filter(([k,value])=>value&&typeof value==='object'&&Object.keys(value).length>0&&finite(value)).map(([k,value])=>[k,{...value}]))};
   const expectedHit=mode==='approach-on'||mode==='approach-off'||mode==='slow';
   observations.push({name,horizon,expectedHit,expectedToi:expectedHit?.375/speed:null,hit,unchanged:JSON.stringify(before)===JSON.stringify(after)});
   check(name+' read-only state',JSON.stringify(before)===JSON.stringify(after),{before,after},'exact immediate state unchanged');
   if(expectedHit){
    check(name+' analytic first contact',hit!==null&&Number.isFinite(hit.time)&&hit.time>=0&&hit.time<=horizon&&Math.abs(hit.time*speed-.375)<=.0004&&Math.abs(p.x+vx*hit.time+s*.125)<=.0004,hit,{time:.375/speed,distance:.375});
   }else check(name+' analytic no hit',raw===null,hit,null);
  }finally{release(w)}
 }
 try{
  await sdk.init();check('pinned version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
  for(const n of [1,2,4])for(const s of [1,-1])for(const mode of ['approach-on','approach-off','retreat','short','miss','slow']){
   try{fixture(n,s,mode)}catch(e){failures.push({name:'N='+n+' sign='+s+' '+mode,error:String(e)})}
  }
 }catch(e){failures.push({name:'setup',error:String(e)})}
 finally{for(const w of owned)release(w)}
 return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,worlds,casts,steps,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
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
  assert.equal(node.worlds, 36);
  assert.equal(web.worlds, 36);
  assert.equal(node.casts, 36);
  assert.equal(web.casts, 36);
  assert.equal(node.steps, 0);
  assert.equal(web.steps, 0);
  assert.deepEqual(node.cleanup, { ownedRemaining: 0, errors: [] });
  assert.deepEqual(web.cleanup, { ownedRemaining: 0, errors: [] });
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6E1_DIRECT_SWEEP_DETECTION_ONLY',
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
