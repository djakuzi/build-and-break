// PH02.4 direct native query experiment only. No production imports or exports.
import assert from 'node:assert/strict';
import {
  readFileSync,
  existsSync,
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph02-native-cuboid-')));
const emit = (label, data) =>
  console.log('PH02_NATIVE_CUBOID_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run() {
  const cases=[], observations=[], owned=new Set(), errors=[];
  const v=(x=0,y=0,z=0)=>({x,y,z});
  const q=(x=0,y=0,z=0,w=1)=>({x,y,z,w});
  const unit=v(.5,.5,.5), beam=v(1,.1,.1), identity=q(), perm=q(.5,.5,.5,.5);
  const turn=q(0,0,Math.SQRT1_2,Math.SQRT1_2);
  const A=0x00010002;
  const result={status:'FAIL',cases,observations,steps:0,cleanup:null};
  function check(condition,message){if(!condition)throw Error(message);}
  function test(id,name,fn){try{fn();cases.push({id,name,pass:true});}catch(e){cases.push({id,name,pass:false});observations.push({id,error:String(e)});}}
  function own(){const world=new sdk.World(v());owned.add(world);world.timestep=1/60;return world;}
  function release(world){owned.delete(world);try{world.free();}catch(e){errors.push(String(e));throw e;}}
  function box(world,center=v(),rotation=identity,e=unit,group=A,sensor=false,parent){
    const body=parent??world.createRigidBody(sdk.RigidBodyDesc.fixed());
    const collider=world.createCollider(sdk.ColliderDesc.cuboid(e.x,e.y,e.z).setTranslation(center.x,center.y,center.z).setRotation(rotation).setCollisionGroups(group).setSensor(sensor),body);
    world.propagateModifiedBodyPositionsToColliders();
    return {body,collider};
  }
  function probe(c,center,e=unit,rotation=identity){
    const hit=c.intersectsShape(new sdk.Cuboid(e.x,e.y,e.z),center,rotation);
    check(typeof hit==='boolean','nonboolean native response');
    return hit;
  }
  function pair(expected,center,extent=unit,rotation=identity,obstacleCenter=v(),obstacleExtent=unit,obstacleRotation=identity){
    const world=own();
    try{
      const a=box(world,obstacleCenter,obstacleRotation,obstacleExtent);
      const forward=probe(a.collider,center,extent,rotation);
      check(forward===expected,'forward expected '+expected+' got '+forward);
      const b=box(world,center,rotation,extent);
      const reverse=probe(b.collider,obstacleCenter,obstacleExtent,obstacleRotation);
      check(reverse===expected,'reverse expected '+expected+' got '+reverse);
      check(world.bodies.len()===2&&world.colliders.len()===2,'query changed cardinality');
    }finally{release(world);}
  }
  try{
    await sdk.init();result.version=sdk.version();
    test('K01','far separation',()=>pair(false,v(3)));
    test('K02','coincident interiors',()=>pair(true,v()));
    test('K03','face gap 1 mm',()=>pair(false,v(1.001)));
    test('K04','face penetration 1 mm',()=>pair(true,v(.999)));
    test('K05','corner penetration',()=>pair(true,v(.9,.9,.9)));
    test('K06','diagonal gap despite overlapping bounding spheres',()=>pair(false,v(1.05,1.05,0)));
    test('K07','contained cuboid',()=>pair(true,v(.4,.1,.2),v(.1,.2,.3),identity,v(),v(2,2,2)));
    test('K08','exact axis permutation gap',()=>pair(false,v(1),beam,perm));
    test('K09','rounded quarter-turn overlap',()=>pair(true,v(0,.8),v(1,.25,.25),turn));
    test('K10','rotated obstacle gap',()=>pair(false,v(3,3),unit,identity,v(2,3),v(1,.25,.25),turn));
    test('K11','rotated obstacle overlap',()=>pair(true,v(2,3.8),unit,identity,v(2,3),v(1,.25,.25),perm));
    test('K12','negative quaternion same geometry',()=>pair(true,v(2,3.8),unit,identity,v(2,3),v(1,.25,.25),q(-.5,-.5,-.5,-.5)));
    test('K13','edge-cross-only separating witness',()=>pair(false,v(-1.2,-.7,.4),beam,q(.5,.5,0,Math.SQRT1_2),v(),beam));
    test('K14','parallel rotated beams AABB false positive',()=>{
      const r=q(0,0,Math.sin(Math.PI/8),Math.cos(Math.PI/8));
      pair(false,v(-.3*Math.SQRT1_2,.3*Math.SQRT1_2),beam,r,v(),beam,r);
    });
    test('K15','thin shape gap',()=>pair(false,v(.3),v(.05,.05,.05),identity,v(),v(.05,.05,.05)));
    test('K16','large shape overlap',()=>pair(true,v(4.5),v(2.5,2.5,2.5),identity,v(),v(2.5,2.5,2.5)));
    test('K17','translated negative positions',()=>pair(false,v(-2.8,-2,3),unit,identity,v(-4,-2,3)));
    test('K18','exact contact observed not permission',()=>{
      const world=own();
      try{
        const a=box(world);
        const boundaries=[v(1),v(1,1),v(1,1,1)].map(center=>probe(a.collider,center));
        observations.push({id:'K18',face:boundaries[0],edge:boundaries[1],corner:boundaries[2]});
        check(probe(a.collider,v(.999))&&!probe(a.collider,v(1.001)),'contact bracket');
      }finally{release(world);}
    });
    test('K19','parent rotation and local pose composition',()=>{
      const world=own();
      try{
        const parent=world.createRigidBody(sdk.RigidBodyDesc.fixed().setTranslation(2,3,0).setRotation(turn));
        const a=box(world,v(1),identity,v(1,.25,.25),A,false,parent);
        const p=a.collider.translation();
        check(Math.hypot(p.x-2,p.y-4,p.z)<.0004,'actual world collider center');
        check(probe(a.collider,v(2,4.8))&&!probe(a.collider,v(3,4)),'composed query pose');
      }finally{release(world);}
    });
    test('K20','zero-step local translation and rotation freshness',()=>{
      const world=own();
      try{
        const a=box(world,v(),identity,beam);
        check(probe(a.collider,v(.9))&&!probe(a.collider,v(0,.9)),'before rotate');
        a.collider.setRotationWrtParent(turn);
        world.propagateModifiedBodyPositionsToColliders();
        check(!probe(a.collider,v(.9))&&probe(a.collider,v(0,.9)),'after rotate');
        a.collider.setTranslationWrtParent(v(4));
        world.propagateModifiedBodyPositionsToColliders();
        check(!probe(a.collider,v(0,.9))&&probe(a.collider,v(4,.9)),'after move');
      }finally{release(world);}
    });
    test('K21','active registry remove and replacement',()=>{
      const world=own();
      try{
        const a=box(world);
        const registry=new Map([['old',a.collider]]);
        const hits=center=>[...registry].filter(([,c])=>probe(c,center)).map(([id])=>id);
        check(JSON.stringify(hits(v()))==='["old"]','old hit');
        world.removeCollider(a.collider,true);registry.delete('old');
        world.propagateModifiedBodyPositionsToColliders();
        check(hits(v()).length===0&&world.colliders.len()===0,'removed');
        const b=box(world,v(4),identity,unit,A,false,a.body);
        registry.set('new',b.collider);
        check(hits(v()).length===0&&JSON.stringify(hits(v(4)))==='["new"]','fresh mapping');
        check(world.bodies.len()===1&&world.colliders.len()===1,'replacement counts');
      }finally{release(world);}
    });
    test('K22','explicit bilateral policy and insertion order',()=>{
      const world=own();
      try{
        const a=box(world),b=box(world,v(),identity,unit,A,true),c=box(world,v(),identity,unit,0x00040008);
        const entries=[{id:'a',native:a.collider,group:A,sensor:false},{id:'b',native:b.collider,group:A,sensor:true},{id:'c',native:c.collider,group:0x00040008,sensor:false}];
        function hits(membership,filter,sensors){return entries.filter(e=>(sensors||!e.sensor)&&((membership&(e.group&65535))!==0)&&((filter&(e.group>>>16))!==0)&&probe(e.native,v())).map(e=>e.id);}
        check(JSON.stringify(hits(2,1,true))==='["a","b"]','bilateral and order');
        check(JSON.stringify(hits(2,1,false))==='["a"]','sensor exclusion');
        check(hits(4,1,true).length===0&&hits(2,4,true).length===0,'one-way mismatch');
        check(JSON.stringify(hits(8,4,true))==='["c"]','other group');
      }finally{release(world);}
    });
    test('K23','independent worlds and query no hidden step',()=>{
      const a=own(),b=own();
      try{
        const first=box(a),second=box(b,v(4));
        for(let i=0;i<32;i++)check(probe(first.collider,v())&&!probe(second.collider,v()),'independence');
        check(a.bodies.len()===1&&b.bodies.len()===1&&a.colliders.len()===1&&b.colliders.len()===1,'counts');
      }finally{release(a);release(b);}
    });
    test('K24','fixed ball and capsule obstacle compatibility',()=>{
      const world=own();
      try{
        const body=world.createRigidBody(sdk.RigidBodyDesc.fixed());
        const a=world.createCollider(sdk.ColliderDesc.ball(.5),body);
        const b=world.createCollider(sdk.ColliderDesc.capsule(.75,.25).setTranslation(4,0,0),body);
        world.propagateModifiedBodyPositionsToColliders();
        check(probe(a,v(.8))&&!probe(a,v(1.2)),'ball obstacle');
        check(probe(b,v(4,1.2))&&!probe(b,v(4,1.8)),'capsule obstacle');
      }finally{release(world);}
    });
    result.status=cases.length===24&&cases.every(c=>c.pass)?'PASS':'FAIL';
  }catch(e){result.error=String(e)}
  finally{
    for(const world of owned){try{release(world)}catch{}}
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
    /\b(?:class Cuboid|intersectsShape|setRotationWrtParent|propagateModifiedBodyPositionsToColliders)\b/;
  for (const path of readdirSync(dist, { recursive: true }).filter((p) => p.endsWith('.d.ts'))) {
    for (const line of readFileSync(join(dist, path), 'utf8').split('\n')) {
      if (selected.test(line)) declarations.push({ path, signature: line.trim() });
    }
  }
  emit('DECLARATIONS', declarations);
  assert.ok(declarations.some((d) => /class Cuboid/.test(d.signature)));
  assert.ok(declarations.some((d) => /intersectsShape\(/.test(d.signature)));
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
  assert.deepEqual(web, node);
  assert.equal(node.steps, 0);
  assert.deepEqual(node.cleanup, { ownedRemaining: 0, errors: [] });
  assert.deepEqual(
    node.cases.map((c) => c.id),
    Array.from({ length: 24 }, (_, i) => 'K' + String(i + 1).padStart(2, '0')),
  );
  assert.ok(node.cases.every((c) => c.pass));
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH02_FIXED_CUBOID_INTERSECTION_EXPERIMENT',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
  emit('CLEANUP', {
    scratchRemoved: !existsSync(scratch),
    serverListening: server?.listening ?? false,
    browserConnected: browser?.isConnected() ?? false,
  });
}
