// PH01.2b.2: actual tracked SDK projection, negative controls and runtime.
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
import { build } from 'vite';
import { chromium } from '@playwright/test';
import {
  inspectPrivateRapier,
  privateSource,
  privateDeclaration,
  privateJs,
  privateConfig,
  privateConsumer,
  publicPhysicsConsumer,
  publicPhysicsTypes,
  publicPhysicsEntry,
} from '../../../tests/architecture/private-rapier.mjs';
import { createBoundaryResolver } from '../../../tests/architecture/boundary-resolver.mjs';
import { inspectArchitecture } from '../../../tests/architecture/boundary-gate.mjs';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph01-integrated-')));
const emit = (label, value) => console.log('F10_INTEGRATED_' + label + ' ' + JSON.stringify(value));
function copy(path) {
  mkdirSync(dirname(join(scratch, path)), { recursive: true });
  cpSync(join(root, path), join(scratch, path), { recursive: true });
}
const put = (path, data) => writeFileSync(join(scratch, path), data);
function checkPrivate(code) {
  const result = inspectPrivateRapier(scratch, true);
  assert.equal(result.status, 'FAIL');
  assert.ok(
    result.issues.some((issue) => issue.code === code),
    JSON.stringify(result.issues),
  );
}
function change(path, modify, verify) {
  const old = readFileSync(join(scratch, path), 'utf8');
  put(path, modify(old));
  try {
    verify();
  } finally {
    put(path, old);
  }
}
function checkGraph(code) {
  const scan = createBoundaryResolver(scratch).scan();
  assert.ok(
    scan.issues.some((issue) => issue.code === code),
    JSON.stringify(scan.issues),
  );
}

const runtime = `import { createQualificationWorld } from './engine/src/physics/backend/qualificationWorld.ts';
export async function run() {
  const checks = [];
  const owned = new Set();
  function record(name, value) {
    if (!value) throw Error(name);
    checks.push(name);
  }
  const near = (x, y) => Number.isFinite(x) && Math.abs(x-y) <= 0.0002;
  try {
    const a=await createQualificationWorld(1); owned.add(a);
    const b=await createQualificationWorld(2); owned.add(b);
    record('neutral surface', Object.keys(a).sort().join(',') === 'dispose,position,step');
    record('initial positions', a.position()===0 && b.position()===0);
    for(let i=0;i<60;i++) a.step();
    record('first advanced', near(a.position(),1));
    record('second unchanged', b.position()===0);
    for(let i=0;i<60;i++) b.step();
    record('second advanced', near(b.position(),2));
    a.dispose(); owned.delete(a); a.dispose();
    let rejected=false; try {a.step()} catch {rejected=true}
    record('disposed rejects', rejected);
    b.step();
    record('survivor', near(b.position(),2+2/60));
    const survivor=b.position();
    b.dispose(); owned.delete(b);
    record('all owned freed', owned.size===0);
    return {status:'PASS',checks,survivor,ownedRemaining:owned.size};
  } finally {for(const world of owned) world.dispose()}
}
`;

let browser;
let server;
try {
  const { outputs, ...actual } = inspectPrivateRapier(root, true);
  assert.equal(actual.status, 'PASS', JSON.stringify(actual.issues));
  assert.equal(Object.keys(outputs).length, 2);
  emit('BASELINE', actual);
  for (const path of [
    'engine',
    'game',
    'apps/client',
    'package.json',
    'package-lock.json',
    'tsconfig.base.json',
  ])
    copy(path);
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  assert.equal(inspectPrivateRapier(scratch, true).status, 'PASS');
  const controls = [];
  function control(name, fn) {
    fn();
    controls.push(name);
  }
  control('stale-js', () =>
    change(
      privateJs,
      (s) => s + '\n// stale\n',
      () => checkPrivate('PRIVATE_OUTPUT_STALE'),
    ),
  );
  control('stale-declaration', () =>
    change(
      privateDeclaration,
      (s) => s + '\n// stale\n',
      () => checkPrivate('PRIVATE_OUTPUT_STALE'),
    ),
  );
  control('missing-js', () => {
    const old = readFileSync(join(scratch, privateJs));
    rmSync(join(scratch, privateJs));
    try {
      checkPrivate('PRIVATE_OUTPUT_MISSING');
    } finally {
      put(privateJs, old);
    }
  });
  control('missing-source', () => {
    const old = readFileSync(join(scratch, privateSource));
    rmSync(join(scratch, privateSource));
    try {
      checkPrivate('PRIVATE_SOURCE_MISSING_OR_NONCANONICAL');
    } finally {
      put(privateSource, old);
    }
  });
  control('config-drift', () =>
    change(
      privateConfig,
      (s) => {
        const c = JSON.parse(s);
        c.compilerOptions.skipLibCheck = true;
        return JSON.stringify(c);
      },
      () => checkPrivate('PRIVATE_CONFIG_DRIFT'),
    ),
  );
  control('direct-dom', () =>
    change(
      privateSource,
      (s) => s + '\nexport function dom(): string { return document.title; }\n',
      () => checkPrivate('PRIVATE_PLATFORM_SYMBOL'),
    ),
  );
  control('direct-global', () =>
    change(
      privateSource,
      (s) => s + '\nexport function ambient(): number { return Math.random(); }\n',
      () => checkPrivate('PRIVATE_PLATFORM_SYMBOL'),
    ),
  );
  control('vendor-leak', () =>
    change(
      privateSource,
      (s) =>
        s + '\nexport function leak(): RAPIER.World { return new RAPIER.World({x:0,y:0,z:0}); }\n',
      () => checkPrivate('PRIVATE_DECLARATION_LEAK'),
    ),
  );
  control('extra-import', () =>
    change(
      privateSource,
      (s) => s + '\nimport "./qualificationWorld";\n',
      () => checkPrivate('PRIVATE_IMPORT_POLICY'),
    ),
  );
  control('direct-sdk-elsewhere', () =>
    change(
      'engine/src/time/tick/tick.ts',
      (s) => s + '\nimport RAPIER from "@dimforge/rapier3d-compat"; export const leak=RAPIER;\n',
      () => checkGraph('EXTERNAL_OWNER'),
    ),
  );
  control('direct-private-source', () =>
    change(
      privateConsumer,
      (s) => s.replaceAll('./rapier.generated.js', './rapier.adapter'),
      () => checkGraph('PRIVATE_SOURCE_EDGE'),
    ),
  );
  control('generated-import-from-other-leaf', () =>
    change(
      'engine/src/index.ts',
      (s) => s + '\nexport {createWorld} from "./physics/backend/rapier.generated.js";\n',
      () => checkGraph('PRIVATE_GENERATED_EDGE'),
    ),
  );
  control('qualification-public-export', () =>
    change(
      'engine/src/index.ts',
      (s) =>
        s + '\nexport {createQualificationWorld} from "./physics/backend/qualificationWorld";\n',
      () => checkGraph('PRIVATE_QUALIFICATION_ONLY'),
    ),
  );
  control('missing-declaration', () => {
    const old = readFileSync(join(scratch, privateDeclaration));
    rmSync(join(scratch, privateDeclaration));
    try {
      checkPrivate('PRIVATE_OUTPUT_MISSING');
    } finally {
      put(privateDeclaration, old);
    }
  });
  control('unreviewed-js-leaf', () => {
    const path = 'engine/src/physics/backend/unreviewed.js';
    put(path, 'export const value = 1;');
    try {
      checkGraph('SOURCE_FORMAT_PENDING');
    } finally {
      rmSync(join(scratch, path));
    }
  });
  control('public-projection-reexport', () =>
    change(
      publicPhysicsConsumer,
      (s) => s + '\nexport {createOwnedWorld} from "../backend/rapier.generated.js";\n',
      () => checkPrivate('PRIVATE_PUBLIC_COMPOSITION_POLICY'),
    ),
  );
  control('public-projection-type-import', () =>
    change(
      publicPhysicsConsumer,
      (s) => s + '\nimport type {iOwnedWorld} from "../backend/rapier.generated.js";\n',
      () => checkGraph('PRIVATE_GENERATED_EDGE'),
    ),
  );
  control('public-missing-projection-import', () =>
    change(
      publicPhysicsConsumer,
      (s) => s.replace(/import\s*\{[^}]+\}\s*from\s*'\.\.\/backend\/rapier\.generated\.js';/s, ''),
      () => checkPrivate('PRIVATE_PUBLIC_IMPORT_POLICY'),
    ),
  );
  control('public-inferred-return', () =>
    change(
      publicPhysicsConsumer,
      (s) => s.replace('): iPhysicsWorld {', ') {'),
      () => checkPrivate('PRIVATE_PUBLIC_SIGNATURE'),
    ),
  );
  control('public-generated-type-alias', () =>
    change(
      publicPhysicsTypes,
      (s) => s + '\nexport type Leak = import("../backend/rapier.generated.js").iOwnedWorld;\n',
      () => checkPrivate('PRIVATE_PUBLIC_TYPE_POLICY'),
    ),
  );
  control('public-extra-export', () =>
    change(
      publicPhysicsEntry,
      (s) => s + '\nexport {createOwnedWorld} from "./backend/rapier.generated.js";\n',
      () => checkPrivate('PRIVATE_PUBLIC_EXPORT_POLICY'),
    ),
  );
  control('game-deep-physics-import', () =>
    change(
      'game/src/game/createGame.ts',
      (s) => s + '\nimport {createPhysicsWorld} from "../../../engine/src/physics/index";\n',
      () => checkGraph('PUBLIC_ENTRY'),
    ),
  );
  const originalConsumer = readFileSync(join(scratch, privateConsumer), 'utf8');
  try {
    put(privateConsumer, 'export const disconnected = true;\n');
    const disconnected = await inspectArchitecture({ root: scratch, requirePrivate: true });
    assert.equal(disconnected.status, 'FAIL');
    assert.ok(disconnected.issues.some((x) => x.code === 'PRIVATE_GRAPH_EDGE_MISSING'));
    controls.push('missing-required-edge');
  } finally {
    put(privateConsumer, originalConsumer);
  }
  assert.equal(inspectPrivateRapier(scratch, true).status, 'PASS');
  assert.deepEqual(createBoundaryResolver(scratch).scan().issues, []);
  emit('NEGATIVE', { controls, passed: controls.length, recovery: true });

  // Real Node imports exact tracked TS consumer and verified generated JS.
  const actualConsumer = await import(
    new URL('../../src/physics/backend/qualificationWorld.ts', import.meta.url)
  );
  assert.equal(typeof actualConsumer.createQualificationWorld, 'function');
  put('runtime.mjs', runtime);
  const node = await import(pathToFileURL(join(scratch, 'runtime.mjs'))).then((m) => m.run());
  assert.equal(node.status, 'PASS');
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put('browser.mjs', "import {run} from './runtime.mjs'; window.result=await run();");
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
  assert.deepEqual(result, node);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('BROWSER', { browser: browser.version(), result, errors, external });
  emit('DISPOSITION', { status: 'PASS', scope: 'PRIVATE_COMPILER_INTEGRATION_ONLY' });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
