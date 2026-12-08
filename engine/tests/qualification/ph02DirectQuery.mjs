// PH02.4 direct native query experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph02-direct-')));
const emit = (label, data) => console.log('PH02_DIRECT_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run() {
  const cases=[],observations=[],owned=new Set(),cleanupErrors=[];
  const result={status:'FAIL',cases,observations,steps:0,cleanup:null};
  const v=(x,y,z)=>({x,y,z});
  const A=0x00010001,B=0x00020002;
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function release(w){
    owned.delete(w);
    try{w.free()}catch(e){cleanupErrors.push(String(e));throw e}
  }
  try{
    await sdk.init();result.version=sdk.version();
    const w=new sdk.World(v(0,0,0));owned.add(w);w.timestep=1/60;
    const body=w.createRigidBody(sdk.RigidBodyDesc.fixed());
    const labels=new Map(),active=new Map();
    function create(x,label,group,sensor=false){
      const c=w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setTranslation(x,0,0).setCollisionGroups(group).setSensor(sensor),body);
      labels.set(c.handle,label);active.set(label,{c,label,group,sensor});return c;
    }
    function eligible(entry,flags,groups){
      if((flags??0)&sdk.QueryFilterFlags.EXCLUDE_SENSORS && entry.sensor)return false;
      if(groups===undefined)return true;
      return !!(((groups>>>16)&(entry.group&65535))&&((entry.group>>>16)&(groups&65535)));
    }
    function ray(x,max=10,flags=undefined,groups=undefined){
      const hits=[];
      for(const entry of active.values()){
        if(!eligible(entry,flags,groups))continue;
        const toi=entry.c.castRay(new sdk.Ray(v(x,0,-5),v(0,0,1)),max,true);
        if(Number.isFinite(toi)&&toi>=0&&toi<=max)hits.push({label:entry.label,toi});
        else if(observations.length<20)observations.push({label:'native miss',collider:entry.label,toi:String(toi)});
      }
      hits.sort((a,b)=>a.toi-b.toi||(a.label<b.label?-1:a.label>b.label?1:0));
      return hits[0]??null;
    }
    function shape(x,flags=undefined,groups=undefined){
      const hits=[];
      for(const entry of active.values()){
        if(eligible(entry,flags,groups)&&entry.c.intersectsShape(new sdk.Ball(0.2),v(x,0,0),{x:0,y:0,z:0,w:1}))hits.push(entry.label);
      }
      return hits.sort();
    }
    function hit(name,x,label,flags=undefined,groups=undefined){
      const h=ray(x,10,flags,groups);
      check(name,h!==null&&h.label===label&&Number.isFinite(h.toi)&&Math.abs(h.toi-4.5)<=0.0004,h,{label,toi:4.5});
    }
    function miss(name,x,flags=undefined,groups=undefined,max=10){
      const h=ray(x,max,flags,groups);check(name,h===null,h,null);
    }
    function overlap(name,x,expected,flags=undefined,groups=undefined){
      const h=shape(x,flags,groups);check(name,JSON.stringify(h)===JSON.stringify(expected),h,expected);
    }
    function refresh(label,positions){
      const before=positions.map(x=>({x,ray:ray(x),shape:shape(x)}));
      w.propagateModifiedBodyPositionsToColliders();
      const updateAvailable=typeof w.updateSceneQueries==='function';
      if(updateAvailable)w.updateSceneQueries();
      observations.push({label,updateAvailable,before,after:positions.map(x=>({x,ray:ray(x),shape:shape(x)}))});
    }
    const a=create(-2,'A',A),b=create(2,'B',B);
    create(6,'S',A,true);
    refresh('initial',[-2,2,6]);
    hit('A ray',-2,'A');hit('B ray',2,'B');
    miss('short ray',-2,undefined,undefined,4);
    overlap('A overlap',-2,['A']);overlap('B overlap',2,['B']);
    hit('A mask match',-2,'A',undefined,A);miss('A mask mismatch',-2,undefined,B);
    hit('B mask match',2,'B',undefined,B);miss('B mask mismatch',2,undefined,A);
    overlap('A shape mask match',-2,['A'],undefined,A);overlap('A shape mask mismatch',-2,[],undefined,B);
    const exclude=sdk.QueryFilterFlags.EXCLUDE_SENSORS;
    check('sensor filter exists',Number.isInteger(exclude)&&exclude!==0,exclude,'nonzero integer');
    hit('sensor included',6,'S',undefined,A);miss('sensor excluded',6,exclude,A);miss('sensor mask mismatch',6,undefined,B);
    overlap('sensor shape included',6,['S'],undefined,A);overlap('sensor shape excluded',6,[],exclude,A);
    hit('solid survives sensor filter',-2,'A',exclude,A);
    miss('bilateral mask forward only',-2,undefined,0x00020001);
    miss('bilateral mask reverse only',-2,undefined,0x00010002);
    const tie=create(-2,'Z',A);
    hit('equal distance tie',-2,'A');
    w.removeCollider(tie,true);labels.delete(tie.handle);active.delete('Z');
    const near=w.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setTranslation(-2,0,-2).setCollisionGroups(A),body);
    active.set('N',{c:near,label:'N',group:A,sensor:false});
    w.propagateModifiedBodyPositionsToColliders();
    const nearest=ray(-2);
    check('nearest hit',nearest?.label==='N'&&Math.abs(nearest.toi-2.5)<=0.0004,nearest,{label:'N',toi:2.5});
    w.removeCollider(near,true);active.delete('N');
    a.setTranslationWrtParent(v(-4,0,0));
    refresh('moved',[-2,-4]);
    miss('old A ray misses',-2);hit('new A ray hits',-4,'A');
    overlap('old A overlap misses',-2,[]);overlap('new A overlap hits',-4,['A']);
    const old=b.handle;w.removeCollider(b,true);labels.delete(old);active.delete('B');
    refresh('removed',[2]);miss('removed B ray misses',2);overlap('removed B overlap misses',2,[]);
    const replacement=create(4,'C',B);
    observations.push({label:'replacement identity',oldHandle:old,newHandle:replacement.handle,reused:old===replacement.handle});
    refresh('rebuilt',[2,4]);miss('old B ray still misses',2);hit('replacement ray',4,'C');
    overlap('replacement overlap',4,['C']);overlap('old B overlap still misses',2,[]);
    check('native counts',w.bodies.len()===1&&w.colliders.len()===3,[w.bodies.len(),w.colliders.len()],[1,3]);
    release(w);
    check('zero simulation steps',result.steps===0,result.steps,0);
    check('owned worlds released',owned.size===0,owned.size,0);
    result.status='PASS';
  }catch(e){result.error=String(e)}
  finally{
    for(const w of owned){try{release(w)}catch{}}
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
    /\b(?:castRay|intersectsShape|intersectionsWithShape|setCollisionGroups|setTranslationWrtParent|removeCollider|propagateModifiedBodyPositionsToColliders|updateSceneQueries|EXCLUDE_SENSORS|timeOfImpact)\b/;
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
    scope: 'PH02_4_BOUNDED_COLLIDER_QUERY_ALTERNATIVE',
    casesPerEnvironment: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
