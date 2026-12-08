// PH02.2 direct native experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph02-shape-')));
const emit = (label, data) => console.log('PH02_SHAPE_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run() {
  const cases = [], observations = [], owned = new Set();
  const result = {status:'FAIL',cases,observations,steps:0,cleanup:null};
  const v=(x,y,z)=>({x,y,z});
  const xyz=p=>[p.x,p.y,p.z];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  const close=(a,b,t)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
  function check(name,condition,actual,expected) {
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function point(name,a,b,t=0.0004) {check(name,distance(a,b)<=t,xyz(a),xyz(b))}
  function rotate(q,p) {
    const n=Math.hypot(q.x,q.y,q.z,q.w);
    if(!Number.isFinite(n)||n===0)throw Error('invalid observed quaternion');
    const x=q.x/n,y=q.y/n,z=q.z/n,w=q.w/n;
    const tx=2*(y*p.z-z*p.y),ty=2*(z*p.x-x*p.z),tz=2*(x*p.y-y*p.x);
    return v(p.x+w*tx+y*tz-z*ty,p.y+w*ty+z*tx-x*tz,p.z+w*tz+x*ty-y*tx);
  }
  const add=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z);
  const sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
  const angle=(a,b)=>{
    const d=Math.abs(a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w)/
      (Math.hypot(a.x,a.y,a.z,a.w)*Math.hypot(b.x,b.y,b.z,b.w));
    return 2*Math.acos(Math.min(1,d));
  };
  function world() {
    const w=new sdk.World(v(0,0,0));owned.add(w);w.timestep=1/60;return w;
  }
  function release(w) {owned.delete(w);w.free()}
  function propagate(w,label,c) {
    const before=xyz(c.translation());
    const available=typeof w.propagateModifiedBodyPositionsToColliders==='function';
    if(available)w.propagateModifiedBodyPositionsToColliders();
    observations.push({label,available,before,after:xyz(c.translation())});
  }
  try {
    await sdk.init();
    result.version=sdk.version();
    const s=Math.SQRT1_2;
    const q={x:0,y:0,z:s,w:s};
    const local=v(0.25,0.5,-0.75), expected=v(2.5,3.25,-1.75);
    for(const sign of [1,-1]) {
      const w=world();
      const rot={x:0,y:0,z:sign*s,w:sign*s};
      const b=w.createRigidBody(sdk.RigidBodyDesc.fixed().setTranslation(3,2,-1).setRotation(rot));
      const c=w.createCollider(sdk.ColliderDesc.cuboid(0.5,1,1.5).setTranslation(1,0,0),b);
      const label='cuboid sign '+sign;
      propagate(w,label,c);
      const center=c.translation(), orientation=c.rotation();
      point(label+' center',center,v(3,3,-1));
      check(label+' rotation',angle(orientation,q)<=0.001,angle(orientation,q),0);
      point(label+' half extents',c.halfExtents(),v(0.5,1,1.5),0.0001);
      const p=add(center,rotate(orientation,local));
      point(label+' local to world',p,expected);
      const inverse={x:-orientation.x,y:-orientation.y,z:-orientation.z,w:orientation.w};
      point(label+' world to local',rotate(inverse,sub(expected,center)),local);
      check(label+' contains interior',c.containsPoint(expected),true,true);
      check(label+' excludes beyond narrow local X',!c.containsPoint(v(3,3.75,-1)),false,false);
      check(label+' includes along wide local Y',c.containsPoint(v(2.25,3,-1)),true,true);
      check(label+' wrong oracle rejected',distance(p,v(3.25,3.5,-1.75))>0.0004,xyz(p),xyz(expected));
      check(label+' native ownership',w.bodies.len()===1&&w.colliders.len()===1,[w.bodies.len(),w.colliders.len()],[1,1]);
      release(w);
    }
    const w=world();
    const b=w.createRigidBody(sdk.RigidBodyDesc.fixed());
    const ball=w.createCollider(sdk.ColliderDesc.ball(0.5).setTranslation(-2,0,0),b);
    const capsule=w.createCollider(sdk.ColliderDesc.capsule(0.75,0.25).setTranslation(2,0,0),b);
    propagate(w,'ball',ball);propagate(w,'capsule',capsule);
    check('ball radius',close(ball.radius(),0.5,0.0001),ball.radius(),0.5);
    check('ball interior',ball.containsPoint(v(-1.6,0,0)),true,true);
    check('ball exterior',!ball.containsPoint(v(-1.4,0,0)),false,false);
    check('capsule radius',close(capsule.radius(),0.25,0.0001),capsule.radius(),0.25);
    check('capsule half height',close(capsule.halfHeight(),0.75,0.0001),capsule.halfHeight(),0.75);
    check('capsule cap interior',capsule.containsPoint(v(2,0.9,0)),true,true);
    check('capsule cap exterior',!capsule.containsPoint(v(2,1.1,0)),false,false);
    check('capsule radial exterior',!capsule.containsPoint(v(2.35,0,0)),false,false);
    check('primitive counts',w.bodies.len()===1&&w.colliders.len()===2,[w.bodies.len(),w.colliders.len()],[1,2]);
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
    /\b(?:cuboid|ball|capsule|setTranslation|setRotation|halfExtents|halfHeight|radius|containsPoint|propagateModifiedBodyPositionsToColliders)\s*\(/;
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
    scope: 'PH02_2_DIRECT_NATIVE_SHAPE_FRAME_ONLY',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
