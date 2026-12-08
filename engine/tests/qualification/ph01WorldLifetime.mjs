// PH01.3a actual native world lifetime; isolated injected failures are separate.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph01-lifetime-')));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const emit = (label, data) => console.log('PH01_LIFETIME_' + label + ' ' + JSON.stringify(data));
const runtime = `import {createOwnedWorld, prepareRuntime, getRuntimeStatus} from './engine/src/physics/backend/qualificationWorld.ts';
export async function run() {
  const cases=[];
  function check(name, value) {if(!value)throw Error(name);cases.push(name)}
  function rejects(name, op, message) {
    let rejected=false;try{op()}catch(e){rejected=e instanceof Error && e.message===message}
    check(name,rejected);
  }
  const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<=0.0002;
  const counts=(world,bodies,colliders)=>{const c=world.counts();return c.bodies===bodies&&c.colliders===colliders&&Object.isFrozen(c)};
  check('import is uninitialized', getRuntimeStatus()==='uninitialized');
  rejects('creation before readiness',createOwnedWorld,'Physics runtime not ready');
  const first=prepareRuntime();
  check('pending before init completes',getRuntimeStatus()==='pending');
  check('concurrent promise identity',first===prepareRuntime());
  await first;
  check('ready after actual init',getRuntimeStatus()==='ready');
  check('ready promise identity',first===prepareRuntime());
  const owned=new Set();
  try{
    const a=createOwnedWorld();owned.add(a);
    const b=createOwnedWorld();owned.add(b);
    check('empty independent registries',counts(a,0,0)&&counts(b,0,0));
    const a1=a.createBody('dynamic',0,1);
    const a2=a.createBody('fixed',100,0);
    const b1=b.createBody('dynamic',0,2);
    const ca=a.attachBall(a1,0.5);
    const ca2=a.attachBall(a1,0.25);
    const cb=b.attachBall(b1,0.5);
    check('native registry counts',counts(a,2,2)&&counts(b,1,1));
    check('neutral frozen tokens',Object.isFrozen(a1)&&Object.isFrozen(ca)&&Object.keys(a1).join(',')==='kind'&&Object.keys(ca).join(',')==='kind'&&a1!==b1&&ca!==ca2&&a1.kind==='body'&&ca.kind==='collider');
    rejects('foreign body',()=>a.position(b1),'Invalid body reference');
    rejects('foreign collider',()=>a.removeCollider(cb),'Invalid collider reference');
    rejects('foreign attachment',()=>a.attachBall(b1,0.5),'Invalid body reference');
    rejects('forged body',()=>a.position({kind:'body'}),'Invalid body reference');
    rejects('wrong body kind',()=>a.position(ca),'Invalid body reference');
    rejects('wrong collider kind',()=>a.removeCollider(a1),'Invalid collider reference');
    rejects('invalid coordinate',()=>a.createBody('dynamic',Infinity,1),'Invalid body descriptor');
    rejects('fixed velocity invalid',()=>a.createBody('fixed',0,1),'Invalid body descriptor');
    rejects('invalid body kind',()=>a.createBody('other',0,0),'Invalid body descriptor');
    rejects('invalid radius',()=>a.attachBall(a1,0),'Invalid collider radius');
    check('rejections do not mutate',counts(a,2,2)&&counts(b,1,1)&&a.status()==='ready'&&b.status()==='ready'&&a.position(a1)===0&&b.position(b1)===0);
    a.removeCollider(ca2);
    check('explicit collider removal',counts(a,2,1));
    rejects('removed collider stale',()=>a.removeCollider(ca2),'Invalid collider reference');
    for(let i=0;i<60;i++)a.step();
    check('first advances independently',near(a.position(a1),1)&&a.position(a2)===100&&b.position(b1)===0);
    for(let i=0;i<60;i++)b.step();
    check('second advances',near(b.position(b1),2));
    a.removeBody(a1);
    check('native cascade and fixed survivor',counts(a,1,0)&&a.position(a2)===100);
    rejects('removed body stale',()=>a.position(a1),'Invalid body reference');
    rejects('cascade collider stale',()=>a.removeCollider(ca),'Invalid collider reference');
    const replacement=a.createBody('dynamic',0,1);
    check('fresh replacement identity',replacement!==a1&&counts(a,2,0));
    rejects('old ref after replacement',()=>a.removeBody(a1),'Invalid body reference');
    rejects('massless fixture step',()=>a.step(),'Dynamic fixture body has no collider');
    check('expected refusal keeps ready',a.status()==='ready'&&a.position(replacement)===0);
    const cr=a.attachBall(replacement,0.5);
    check('fresh collider identity',cr!==ca&&cr!==ca2);
    a.step();
    check('replacement steps',near(a.position(replacement),1/60));
    a.dispose();owned.delete(a);a.dispose();
    check('disposed status',a.status()==='disposed');
    rejects('disposed ref rejected',()=>a.position(replacement),'Physics world not ready');
    rejects('disposed step rejected',()=>a.step(),'Physics world not ready');
    b.step();const survivor=b.position(b1);
    check('surviving world continues',near(survivor,2+2/60)&&counts(b,1,1));
    b.removeBody(b1);
    check('survivor registry empty',counts(b,0,0));
    b.dispose();owned.delete(b);
    check('all acquired fixture worlds disposed',owned.size===0&&b.status()==='disposed');
    return {status:'PASS',cases,survivor,ownedRemaining:owned.size};
  }finally{for(const w of owned)w.dispose()}
}
`;
function compileConsumer(source) {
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
    diagnostics: ts
      .getPreEmitDiagnostics(program)
      .map((d) => ({ code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, ' ') })),
    platform: program
      .getSourceFiles()
      .filter((f) =>
        /lib\.(?:dom|webworker)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(f.fileName),
      )
      .map((f) => f.fileName),
  };
}
function replaceOnce(source, old, next) {
  assert.equal(source.split(old).length, 2, 'Exact injection anchor missing or ambiguous');
  return source.replace(old, next);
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
  const imports =
    "import {createOwnedWorld} from './engine/src/physics/backend/qualificationWorld';\n";
  const good = compileConsumer(
    imports +
      "const w=createOwnedWorld(); const body=w.createBody('fixed',0,0); const collider=w.attachBall(body,1); w.removeCollider(collider); w.removeBody(body);",
  );
  assert.deepEqual(good.diagnostics, []);
  assert.deepEqual(good.platform, []);
  const bad = compileConsumer(
    imports +
      "const w=createOwnedWorld(); const body=w.createBody('fixed',0,0); const collider=w.attachBall(body,1); w.removeBody(collider); w.removeCollider(body);",
  );
  assert.equal(bad.diagnostics.length, 2);
  assert.ok(bad.diagnostics.every((d) => d.code === 2345));
  assert.deepEqual(bad.platform, []);
  emit('TYPES', { positive: good, negative: bad });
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
  const web = await page.evaluate(() => window.result);
  assert.deepEqual(web, node);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('BROWSER', { browser: browser.version(), result: web, errors, external });

  // Explicit disposable mutation of the actual compiler projection. Tests of
  // error orchestration, not evidence that native WASM spontaneously fails.
  const source = readFileSync(join(root, privateJs), 'utf8');
  const failure = replaceOnce(
    source,
    '.then(() => RAPIER.init())',
    '.then(() => { throw Error("injected init failure"); })',
  );
  put('init-failure.mjs', failure);
  const failed = await import(pathToFileURL(join(scratch, 'init-failure.mjs')));
  assert.equal(failed.getRuntimeStatus(), 'uninitialized');
  const first = failed.prepareRuntime();
  assert.equal(first, failed.prepareRuntime());
  await assert.rejects(first, { message: 'Physics runtime initialization failed' });
  assert.equal(failed.getRuntimeStatus(), 'failed');
  assert.equal(first, failed.prepareRuntime());
  await assert.rejects(failed.prepareRuntime(), {
    message: 'Physics runtime initialization failed',
  });
  assert.throws(failed.createOwnedWorld, { message: 'Physics runtime not ready' });
  // New independent module context explicitly prepares the real WASM.
  put('replacement-runtime.mjs', source);
  const replacement = await import(pathToFileURL(join(scratch, 'replacement-runtime.mjs')));
  await replacement.prepareRuntime();
  const recovered = replacement.createOwnedWorld();
  recovered.dispose();
  assert.equal(replacement.getRuntimeStatus(), 'ready');
  assert.equal(recovered.status(), 'disposed');

  let acquire = replaceOnce(
    source,
    'if (!payload) {\n            world.timestep = 1 / 60;',
    'if (!payload) {\n            world.timestep = 1 / 60; throw Error("injected acquisition failure");',
  );
  acquire =
    'export let observedFrees = 0;\n' +
    acquire.replaceAll('world.free();', 'world.free(); observedFrees++;');
  put('acquire-failure.mjs', acquire);
  const acquisition = await import(pathToFileURL(join(scratch, 'acquire-failure.mjs')));
  await acquisition.prepareRuntime();
  assert.throws(acquisition.createOwnedWorld, { message: 'Physics world acquisition failed' });
  assert.equal(acquisition.observedFrees, 1);
  let fault = replaceOnce(
    source,
    'world.step();',
    'world.step(); throw Error("injected after native step");',
  );
  fault =
    'export let observedFrees = 0;\n' +
    fault.replaceAll('world.free();', 'world.free(); observedFrees++;');
  put('step-failure.mjs', fault);
  const faulted = await import(pathToFileURL(join(scratch, 'step-failure.mjs')));
  await faulted.prepareRuntime();
  const world = faulted.createOwnedWorld();
  try {
    const body = world.createBody('dynamic', 0, 1);
    world.attachBall(body, 0.5);
    assert.throws(() => world.step(), { message: 'Physics world integrity fault' });
    assert.equal(world.status(), 'faulted');
    assert.throws(() => world.position(body), { message: 'Physics world not ready' });
    assert.throws(() => world.step(), { message: 'Physics world not ready' });
  } finally {
    world.dispose();
    world.dispose();
  }
  assert.equal(world.status(), 'disposed');
  assert.equal(faulted.observedFrees, 1);
  emit('INJECTION', {
    status: 'PASS',
    cases: [
      'terminal-init-failure',
      'explicit-replacement-context',
      'partial-acquisition-free-once',
      'post-step-fault-blocks-operations',
      'faulted-disposal-once',
    ],
    acquisitionFrees: 1,
    faultedFrees: 1,
    scope: 'CONTROLLED_INJECTED_FAILURES_NOT_NATIVE_FAILURE_RATE',
  });
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH01.3A_PRIVATE_WORLD_LIFETIME_ONLY',
    nativeCases: node.cases.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
