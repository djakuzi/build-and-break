// PH04.2A installed joint API experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-joint-api-')));
const emit = (label, data) => console.log('PH04_JOINT_API_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
  const result={status:'FAIL',version:null,exports:[],classes:{},bodyMass:null,config:null,ownedRemaining:0,cleanupErrors:[],error:null};
  let world;
  function shape(ctor){
    if(typeof ctor!=='function')return null;
    const chain=[];
    for(let p=ctor.prototype;p&&p!==Object.prototype;p=Object.getPrototypeOf(p))
      chain.push(Object.getOwnPropertyNames(p).sort());
    return {static:Object.getOwnPropertyNames(ctor).sort(),prototypeChain:chain};
  }
  try{
    await sdk.init();
    result.version=sdk.version();
    if(result.version!=='0.21.0')throw Error('Unexpected SDK version');
    result.exports=Object.keys(sdk).sort();
    const names=result.exports.filter(k=>/Joint|Motor|Limit|Axis|Axes|Spring/i.test(k));
    for(const name of new Set([...names,'JointData','ImpulseJoint','World','RigidBody','RigidBodyDesc'])){
      const desc=Object.getOwnPropertyDescriptor(sdk,name);
      if(desc&&'value' in desc)result.classes[name]=shape(desc.value);
      else result.classes[name]=null;
    }
    const v=(x=0,y=0,z=0)=>({x,y,z});
    world=new sdk.World(v());
    result.ownedRemaining=1;
    world.timestep=1/60;
    const body=world.createRigidBody(sdk.RigidBodyDesc.dynamic().setCanSleep(false));
    world.createCollider(sdk.ColliderDesc.cuboid(0.5,0.5,0.5).setDensity(2),body);
    body.recomputeMassPropertiesFromColliders();
    result.bodyMass=body.mass();
    result.config={dt:world.timestep,gravity:world.gravity,numSolverIterations:world.numSolverIterations,maxCcdSubsteps:world.maxCcdSubsteps};
    if(Math.abs(result.bodyMass-2)>0.00021||!Number.isFinite(result.bodyMass))throw Error('Body mass control');
    if(!result.classes.JointData||!result.classes.ImpulseJoint||!result.classes.World)throw Error('Required discovery control');
    result.status='PASS';
  }catch(e){result.error=String(e)}
  finally{
    if(world){try{world.free();result.ownedRemaining=0}catch(e){result.cleanupErrors.push(String(e))}}
    if(result.cleanupErrors.length||result.ownedRemaining)result.status='FAIL';
  }
  return result;
}
`;
let browser;
let server;
try {
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const files = readdirSync(dist, { recursive: true })
    .filter((p) => p.endsWith('.d.ts'))
    .sort();
  const selected = [];
  for (const path of files) {
    const source = readFileSync(join(dist, path), 'utf8');
    if (
      /^(?:impulse_joint|multibody_joint|joint|joint_data|joint_set|generic_joint).*\.d\.ts$/.test(
        path.split('/').pop(),
      )
    ) {
      selected.push(path);
      emit('DECLARATION_FILE', { path, source });
    } else {
      const lines = source.split('\n');
      const matches = [];
      for (let i = 0; i < lines.length; i++) {
        if (
          /(?:createImpulseJoint|removeImpulseJoint|impulseJoints|jointAxis|jointFrame|jointAnchor|jointLimits|jointMotor|jointReaction|jointImpulse|configureMotor|setMotorMax|setLocalAxis|setLocalFrame|raw.*Joint)/i.test(
            lines[i],
          )
        )
          matches.push({ line: i + 1, text: lines[i].trim() });
      }
      if (matches.length) emit('DECLARATION_MATCHES', { path, matches });
    }
  }
  assert.ok(
    selected.some((p) => p.includes('impulse_joint')),
    'Missing impulse joint declaration',
  );
  emit('DECLARATION_INVENTORY', { files: files.length, selected });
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
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(web.classes, node.classes);
  assert.deepEqual(web.exports, node.exports);
  assert.equal(node.ownedRemaining, 0);
  assert.equal(web.ownedRemaining, 0);
  assert.deepEqual(node.cleanupErrors, []);
  assert.deepEqual(web.cleanupErrors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_2A_API_INVENTORY_ONLY',
    classes: Object.keys(node.classes).length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
