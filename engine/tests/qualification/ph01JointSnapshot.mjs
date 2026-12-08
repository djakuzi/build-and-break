// PH01.3b.1: actual native joints and trusted checkpoint candidates.
import assert from 'node:assert/strict';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { inspectPrivateRapier, privateJs } from '../../../tests/architecture/private-rapier.mjs';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph01-snapshot-')));
const put = (p, data) => writeFileSync(join(scratch, p), data);
const emit = (label, data) => console.log('PH01_SNAPSHOT_' + label + ' ' + JSON.stringify(data));
const runtime = `import {createOwnedWorld,prepareRuntime,restoreOwnedWorld} from './engine/src/physics/backend/qualificationWorld.ts';
export async function run(){
 const cases=[],owned=new Set();
 const check=(name,ok)=>{if(!ok)throw Error(name);cases.push(name)};
 function rejects(name,fn,msg){let ok=false;try{fn()}catch(e){ok=e instanceof Error&&e.message===msg}check(name,ok)}
 const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<=0.0002;
 const count=(w,b,c,j)=>{const x=w.counts();return x.bodies===b&&x.colliders===c&&x.joints===j};
 const find=(links,key)=>{const found=links.find(x=>x.key===key);if(!found)throw Error('Missing association');return found.ref};
 const key=(links,ref)=>{const found=links.find(x=>x.ref===ref);if(!found)throw Error('Missing key');return found.key};
 await prepareRuntime();
 try{
  const a=createOwnedWorld();owned.add(a);
  const b=createOwnedWorld();owned.add(b);
  const fixed=a.createBody('fixed',100,0);
  const moving=a.createBody('dynamic',102,0);
  const free=a.createBody('dynamic',0,1);
  const cm=a.attachBall(moving,0.5);
  const cf=a.attachBall(free,0.5);
  const other=b.createBody('fixed',100,0);
  const other2=b.createBody('fixed',102,0);
  const oj=b.createFixedJoint(other,other2,2,0);
  const joint=a.createFixedJoint(fixed,moving,2,0);
  check('native joint counts',count(a,3,2,1)&&count(b,2,0,1));
  check('frozen kind-only joint',Object.isFrozen(joint)&&Object.keys(joint).join(',')==='kind'&&joint.kind==='joint'&&joint!==oj);
  rejects('foreign endpoint',()=>a.createFixedJoint(fixed,other,2,0),'Invalid body reference');
  rejects('same endpoint',()=>a.createFixedJoint(fixed,fixed,0,0),'Invalid joint descriptor');
  rejects('invalid anchor',()=>a.createFixedJoint(fixed,moving,Infinity,0),'Invalid joint descriptor');
  rejects('foreign joint',()=>a.removeJoint(oj),'Invalid joint reference');
  rejects('forged joint',()=>a.removeJoint({kind:'joint'}),'Invalid joint reference');
  rejects('wrong kind joint',()=>a.removeJoint(cm),'Invalid joint reference');
  check('invalid requests preserve worlds',count(a,3,2,1)&&count(b,2,0,1)&&a.status()==='ready');
  a.removeJoint(joint);
  check('explicit joint removal',count(a,3,2,0));
  rejects('removed joint stale',()=>a.removeJoint(joint),'Invalid joint reference');
  const replacement=a.createFixedJoint(fixed,moving,2,0);
  check('fresh joint token',replacement!==joint);
  rejects('stale after replacement',()=>a.removeJoint(joint),'Invalid joint reference');
  const incomplete=a.createBody('dynamic',10,0);
  rejects('incoherent capture',()=>a.capture(),'Dynamic fixture body has no collider');
  a.removeBody(incomplete);
  for(let i=0;i<60;i++)a.step();
  check('analytic original state',near(a.position(free),1)&&near(a.position(moving),102)&&a.position(fixed)===100);
  const snapshot=a.capture();
  check('capture bounded and immutable',snapshot.byteLength>0&&snapshot.byteLength<=8*1024*1024&&Object.isFrozen(snapshot)&&Object.isFrozen(snapshot.snapshot)&&Object.keys(snapshot.snapshot).join(',')==='kind'&&snapshot.bodies.length===3&&snapshot.colliders.length===2&&snapshot.joints.length===1&&[snapshot.bodies,snapshot.colliders,snapshot.joints].every(x=>Object.isFrozen(x)&&x.every(y=>Object.isFrozen(y)&&Object.isFrozen(y.key))));
  const kf=key(snapshot.bodies,free),km=key(snapshot.bodies,moving),kc=key(snapshot.colliders,cm),kj=key(snapshot.joints,replacement);
  check('snapshot key not live token',kf!==free&&kf.kind==='body-key'&&kc.kind==='collider-key'&&kj.kind==='joint-key');
  const another=a.capture();
  check('independent capture keys',key(another.bodies,free)!==kf&&another.snapshot!==snapshot.snapshot);
  rejects('forged snapshot',()=>restoreOwnedWorld({kind:'physics-snapshot'}),'Invalid physics snapshot');
  rejects('wrong snapshot kind',()=>restoreOwnedWorld(free),'Invalid physics snapshot');
  rejects('association key not live ref',()=>a.position(kf),'Invalid body reference');
  const r=restoreOwnedWorld(snapshot.snapshot);owned.add(r.world);
  const rf=find(r.bodies,kf),rm=find(r.bodies,km),rc=find(r.colliders,kc),rj=find(r.joints,kj);
  check('fresh restored token kinds',rf!==free&&rm!==moving&&rc!==cm&&rj!==replacement&&rf.kind==='body'&&rc.kind==='collider'&&rj.kind==='joint');
  check('restored counts and pose',count(r.world,3,2,1)&&near(r.world.position(rf),1)&&near(r.world.position(rm),102));
  rejects('old body in restored world',()=>r.world.position(free),'Invalid body reference');
  rejects('old collider in restored world',()=>r.world.removeCollider(cm),'Invalid collider reference');
  rejects('old joint in restored world',()=>r.world.removeJoint(replacement),'Invalid joint reference');
  rejects('restored ref in original world',()=>a.position(rf),'Invalid body reference');
  r.world.step();
  check('candidate next step analytic',near(r.world.position(rf),1+1/60)&&near(r.world.position(rm),102));
  r.world.step();
  check('candidate second step analytic',near(r.world.position(rf),1+2/60)&&near(r.world.position(rm),102));
  check('original unaffected',near(a.position(free),1)&&count(a,3,2,1));
  r.world.removeBody(rm);
  check('restored joint and collider cascade',count(r.world,2,1,0));
  rejects('restored removed joint stale',()=>r.world.removeJoint(rj),'Invalid joint reference');
  rejects('restored removed collider stale',()=>r.world.removeCollider(rc),'Invalid collider reference');
  check('original still intact',count(a,3,2,1)&&near(a.position(moving),102));
  a.removeBody(moving);
  check('original joint cascade',count(a,2,1,0));
  rejects('original cascaded joint stale',()=>a.removeJoint(replacement),'Invalid joint reference');
  a.dispose();owned.delete(a);
  rejects('disposed capture',()=>a.capture(),'Physics world not ready');
  const again=restoreOwnedWorld(snapshot.snapshot);owned.add(again.world);
  const af=find(again.bodies,kf);
  check('repeat restore after source dispose',af!==rf&&near(again.world.position(af),1)&&count(again.world,3,2,1));
  again.world.step();
  check('repeat continuation',near(again.world.position(af),1+1/60));
  check('unrelated world unchanged',count(b,2,0,1)&&b.position(other)===100);
  for(const world of owned){world.dispose();world.dispose();owned.delete(world)}
  check('all acquired worlds disposed',owned.size===0);
  return {status:'PASS',cases,byteLength:snapshot.byteLength,ownedRemaining:owned.size};
 }finally{for(const world of owned)world.dispose()}
}
`;
function compile(source) {
  put('type-probe.ts', source);
  const program = ts.createProgram([join(scratch, 'type-probe.ts')], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.es2022.d.ts'],
    types: [],
    strict: true,
    skipLibCheck: false,
    noEmit: true,
    verbatimModuleSyntax: true,
  });
  return {
    codes: ts.getPreEmitDiagnostics(program).map((d) => d.code),
    platform: program
      .getSourceFiles()
      .filter((f) =>
        /lib\.(?:dom|webworker)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(f.fileName),
      )
      .map((f) => f.fileName),
  };
}
let browser;
let server;
try {
  assert.equal(inspectPrivateRapier(root, true).status, 'PASS');
  for (const path of ['engine/src', 'package.json']) {
    mkdirSync(dirname(join(scratch, path)), { recursive: true });
    cpSync(join(root, path), join(scratch, path), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  const prefix =
    "import {createOwnedWorld,restoreOwnedWorld} from './engine/src/physics/backend/qualificationWorld';\nconst w=createOwnedWorld();const a=w.createBody('fixed',0,0);const b=w.createBody('fixed',1,0);const j=w.createFixedJoint(a,b,1,0);const s=w.capture();\n";
  const positive = compile(prefix + 'w.removeJoint(j);restoreOwnedWorld(s.snapshot);');
  const negative = compile(prefix + 'w.removeJoint(a);w.removeBody(j);restoreOwnedWorld(a);');
  assert.deepEqual(positive, { codes: [], platform: [] });
  assert.deepEqual(negative, { codes: [2345, 2345, 2345], platform: [] });
  emit('TYPES', { positive, negative });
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
  const dir = join(scratch, 'web'),
    routes = new Map([['/', join(dir, 'index.html')]]);
  for (const name of readdirSync(join(dir, 'assets')))
    routes.set('/assets/' + name, join(dir, 'assets', name));
  server = createServer((req, res) => {
    const path = routes.get(req.url);
    if (!path) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'content-type': path.endsWith('.html') ? 'text/html' : 'text/javascript',
    });
    res.end(readFileSync(path));
  });
  await new Promise((ok, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ok);
  });
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage(),
    address = 'http://127.0.0.1:' + server.address().port;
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
  const result = await page.evaluate(() => window.result);
  assert.deepEqual(result.cases, node.cases);
  assert.equal(result.status, 'PASS');
  assert.equal(result.ownedRemaining, 0);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('BROWSER', { browser: browser.version(), result, errors, external });
  // Inject after actual native restore acquisition and registry reconstruction.
  const source = readFileSync(join(root, privateJs), 'utf8');
  const anchor = 'restoredJoints.push(Object.freeze({ key: item.key, ref }));';
  assert.equal(source.split(anchor).length, 2);
  const modified =
    'export let observedFrees=0;\n' +
    source
      .replace(anchor, anchor + ' throw Error("injected restore failure");')
      .replaceAll('world.free();', 'world.free(); observedFrees++;');
  put('restore-failure.mjs', modified);
  const injected = await import(pathToFileURL(join(scratch, 'restore-failure.mjs')));
  await injected.prepareRuntime();
  const w = injected.createOwnedWorld();
  try {
    const a = w.createBody('fixed', 0, 0),
      b = w.createBody('fixed', 2, 0);
    w.createFixedJoint(a, b, 2, 0);
    const s = w.capture();
    assert.throws(() => injected.restoreOwnedWorld(s.snapshot), {
      message: 'Physics world acquisition failed',
    });
    assert.equal(injected.observedFrees, 1);
    assert.equal(w.status(), 'ready');
    assert.equal(w.counts().joints, 1);
  } finally {
    w.dispose();
  }
  assert.equal(injected.observedFrees, 2);
  emit('INJECTION', {
    status: 'PASS',
    candidateFrees: 1,
    originalFrees: 1,
    scope: 'CONTROLLED_POST_RESTORE_ACQUISITION_FAILURE',
  });
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH01.3B1_PRIVATE_JOINT_SNAPSHOT_ONLY',
    cases: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
