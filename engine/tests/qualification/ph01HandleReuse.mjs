// PH01.3b.2a: native handle observations only in a disposable compiler-output copy.
import assert from 'node:assert/strict';
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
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
import { inspectPrivateRapier, privateJs } from '../../../tests/architecture/private-rapier.mjs';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph01-reuse-')));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const emit = (label, data) => console.log('PH01_REUSE_' + label + ' ' + JSON.stringify(data));

function instrument(source) {
  // Observe after actual native creation and after native restore lookup.
  // No alteration of handles, native calls, returned tokens or control flow.
  const kinds = ['body', 'collider', 'joint'];
  let index = 0;
  let result = source.replaceAll('const handle = native.handle;', (anchor) => {
    const kind = kinds[index++];
    assert.ok(kind);
    return anchor + ' observed.push({phase:"create",kind:"' + kind + '",handle});';
  });
  assert.equal(index, kinds.length);
  for (const [kind, getter] of [
    ['body', 'getRigidBody'],
    ['collider', 'getCollider'],
    ['joint', 'getImpulseJoint'],
  ]) {
    const anchor = 'const native = world.' + getter + '(item.handle);';
    assert.equal(result.split(anchor).length, 2);
    result = result.replace(
      anchor,
      anchor + ' observed.push({phase:"restore",kind:"' + kind + '",handle:native?.handle});',
    );
  }
  return 'export const observed=[];\n' + result;
}

const runtime = `import * as actual from './actual.mjs';
import * as instrumented from './observed.mjs';

function exercise(sdk) {
  const cases = [];
  const owned = new Set();
  const check = (name, value) => {if (!value) throw Error(name);cases.push(name)};
  const rejects = (fn, message) => {
    try {fn()} catch (error) {return error instanceof Error && error.message === message}
    return false;
  };
  const count = (w,b,c,j) => {const x=w.counts();return x.bodies===b&&x.colliders===c&&x.joints===j};
  const getRef = (links,key) => {const link=links.find(x=>x.key===key);if(!link)throw Error('Missing link');return link.ref};
  const keyFor = (links,ref) => {const link=links.find(x=>x.ref===ref);if(!link)throw Error('Missing key');return link.key};
  const add = w => {owned.add(w);return w};
  try {
    const a=add(sdk.createOwnedWorld());
    const b=add(sdk.createOwnedWorld());
    const anchor=a.createBody('fixed',100,0);
    const foreign=b.createBody('fixed',200,0);
    const foreignBody=b.createBody('dynamic',202,0);
    const foreignCollider=b.attachBall(foreignBody,0.5);
    const foreignJoint=b.createFixedJoint(foreign,foreignBody,2,0);
    let previous;
    for (let i=0;i<32;i++) {
      const body=a.createBody('dynamic',102,0);
      const collider=a.attachBall(body,0.5);
      const joint=a.createFixedJoint(anchor,body,2,0);
      check('live counts '+i,count(a,2,1,1)&&a.position(body)===102);
      check('foreign rejected '+i,
        rejects(()=>a.position(foreignBody),'Invalid body reference')&&
        rejects(()=>a.removeCollider(foreignCollider),'Invalid collider reference')&&
        rejects(()=>a.removeJoint(foreignJoint),'Invalid joint reference'));
      check('forged rejected '+i,
        rejects(()=>a.position({kind:'body'}),'Invalid body reference')&&
        rejects(()=>a.removeCollider({kind:'collider'}),'Invalid collider reference')&&
        rejects(()=>a.removeJoint({kind:'joint'}),'Invalid joint reference'));
      if(previous) {
        check('recycled stale refs '+i,body!==previous.body&&collider!==previous.collider&&joint!==previous.joint&&
          rejects(()=>a.position(previous.body),'Invalid body reference')&&
          rejects(()=>a.removeCollider(previous.collider),'Invalid collider reference')&&
          rejects(()=>a.removeJoint(previous.joint),'Invalid joint reference'));
      }
      if(i===0) {
        const captured=a.capture();
        const restored=sdk.restoreOwnedWorld(captured.snapshot);
        add(restored.world);
        const rb=getRef(restored.bodies,keyFor(captured.bodies,body));
        const rc=getRef(restored.colliders,keyFor(captured.colliders,collider));
        const rj=getRef(restored.joints,keyFor(captured.joints,joint));
        check('restored identities',rb!==body&&rc!==collider&&rj!==joint);
        check('source refs rejected in candidate',
          rejects(()=>restored.world.position(body),'Invalid body reference')&&
          rejects(()=>restored.world.removeCollider(collider),'Invalid collider reference')&&
          rejects(()=>restored.world.removeJoint(joint),'Invalid joint reference'));
        check('candidate refs rejected in source',
          rejects(()=>a.position(rb),'Invalid body reference')&&
          rejects(()=>a.removeCollider(rc),'Invalid collider reference')&&
          rejects(()=>a.removeJoint(rj),'Invalid joint reference'));
        check('restore isolation',count(restored.world,2,1,1)&&restored.world.position(rb)===102&&count(a,2,1,1));
        restored.world.dispose();owned.delete(restored.world);
      }
      check('live state preserved '+i,count(a,2,1,1)&&a.position(body)===102&&a.status()==='ready');
      a.removeBody(body);
      check('cascade and immediate stale '+i,count(a,1,0,0)&&
        rejects(()=>a.position(body),'Invalid body reference')&&
        rejects(()=>a.removeCollider(collider),'Invalid collider reference')&&
        rejects(()=>a.removeJoint(joint),'Invalid joint reference'));
      check('unrelated state preserved '+i,count(b,2,1,1)&&b.position(foreignBody)===202&&b.status()==='ready');
      previous={body,collider,joint};
    }
    for(const w of owned){w.dispose();owned.delete(w)}
    check('all acquired worlds disposed',owned.size===0);
    return {cases,ownedRemaining:owned.size};
  } finally {for(const w of owned)w.dispose()}
}

function words(handle) {
  if(!Number.isFinite(handle))throw Error('Nonfinite observed handle');
  const view=new DataView(new ArrayBuffer(8));
  view.setFloat64(0,handle,true);
  const low=view.getUint32(0,true).toString(16).padStart(8,'0');
  const high=view.getUint32(4,true).toString(16).padStart(8,'0');
  return {low,high,bits:high+low};
}

export async function run() {
  await actual.prepareRuntime();
  const plain=exercise(actual);
  await instrumented.prepareRuntime();
  const measured=exercise(instrumented);
  if(JSON.stringify(plain)!==JSON.stringify(measured))throw Error('Observation changed behavior');
  const events=instrumented.observed.map(x=>({phase:x.phase,kind:x.kind,...words(x.handle)}));
  const results={};
  for(const kind of ['body','collider','joint']){
    const created=events.filter(x=>x.phase==='create'&&x.kind===kind);
    const restored=events.filter(x=>x.phase==='restore'&&x.kind===kind);
    const count=kind==='body'?35:33;
    if(created.length!==count||restored.length!==(kind==='body'?2:1))throw Error('Observation count '+kind);
    // Source creations precede restore. Ignore unrelated world in churn series.
    const source=kind==='body'?created.slice(3):created.slice(1);
    if(source.length!==32)throw Error('Churn count '+kind);
    const sourceCapture=kind==='body'?[created[0],source[0]]:[source[0]];
    const restoredBits=restored.map(x=>x.bits).sort();
    const capturedBits=sourceCapture.map(x=>x.bits).sort();
    if(JSON.stringify(restoredBits)!==JSON.stringify(capturedBits))throw Error('Restore changed native handle '+kind);
    const lows=new Set(source.map(x=>x.low));
    const full=new Set(source.map(x=>x.bits));
    const lowWordRepetition=source.length-lows.size;
    if(lowWordRepetition===0||full.size<=lows.size)throw Error('No observed low-word recycling '+kind);
    results[kind]={created:created.length,restored:restored.length,churn:source.length,lowWordRepetition,distinctFullHandles:full.size,sourceCapture:capturedBits,restoredBits,churnBits:source.map(x=>x.bits)};
  }
  return {status:'PASS',cases:plain.cases.length,ownedRemaining:plain.ownedRemaining,observationCases:measured.cases.length,results};
}
`;

let browser;
let server;
try {
  assert.equal(inspectPrivateRapier(root, true).status, 'PASS');
  const source = readFileSync(join(root, privateJs), 'utf8');
  cpSync(join(root, 'package.json'), join(scratch, 'package.json'));
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  put('actual.mjs', source);
  put('observed.mjs', instrument(source));
  put('runtime.mjs', runtime);
  const node = await import(pathToFileURL(join(scratch, 'runtime.mjs'))).then((m) => m.run());
  assert.equal(node.status, 'PASS');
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
  for (const name of readdirSync(join(dir, 'assets'))) {
    routes.set('/assets/' + name, join(dir, 'assets', name));
  }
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
  const page = await browser.newPage();
  const address = 'http://127.0.0.1:' + server.address().port;
  const errors = [];
  const external = [];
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
  assert.equal(result.status, 'PASS');
  assert.equal(result.cases, node.cases);
  assert.equal(result.ownedRemaining, 0);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('BROWSER', { browser: browser.version(), result, errors, external });
  emit('DISPOSITION', { status: 'PASS', scope: 'PH01.3B2A_HANDLE_OBSERVATION_ONLY' });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
