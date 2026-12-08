// Actual Game consumer through public @engine alias, independent ES-only compile and runtime.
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
import { join, relative, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { inspectPrivateRapier } from '../../../tests/architecture/private-rapier.mjs';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph02-public-')));
const fixture = 'game/tests/qualification/ph02PublicGeometryConsumer.ts';
const emit = (label, data) => console.log('PH02_PUBLIC_' + label + ' ' + JSON.stringify(data));
const put = (p, data) => writeFileSync(join(scratch, p), data);
function compile(path, emitDeclarations = false) {
  const cfgPath = join(scratch, 'game/tsconfig.json');
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile);
  assert.equal(cfg.error, undefined);
  const parsed = ts.parseJsonConfigFileContent(
    cfg.config,
    ts.sys,
    dirname(cfgPath),
    undefined,
    cfgPath,
  );
  assert.deepEqual(parsed.errors, []);
  const options = {
    ...parsed.options,
    ...(emitDeclarations
      ? { noEmit: false, declaration: true, emitDeclarationOnly: true, noEmitOnError: true }
      : {}),
  };
  assert.deepEqual(options.lib, ['lib.es2022.d.ts']);
  assert.deepEqual(options.types, []);
  assert.equal(options.skipLibCheck, false);
  const program = ts.createProgram([join(scratch, path)], options);
  const diagnostics = ts
    .getPreEmitDiagnostics(program)
    .map((d) => ({ code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, ' ') }));
  const platform = program
    .getSourceFiles()
    .filter((f) =>
      /lib\.(?:dom|webworker)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(f.fileName),
    )
    .map((f) => f.fileName);
  const declarations = {};
  if (emitDeclarations && diagnostics.length === 0) {
    const emitted = program.emit(undefined, (name, content) => {
      declarations[relative(scratch, name).replaceAll('\\', '/')] = content;
    });
    assert.equal(emitted.emitSkipped, false);
  }
  return { diagnostics, platform, declarations };
}
// Disposable exact-source mutations qualify failure orchestration only.
function replaceOnce(source, anchor, replacement) {
  assert.equal(source.split(anchor).length, 2, 'PH02 injection anchor missing or ambiguous');
  return source.replace(anchor, replacement);
}
async function qualifyFaults() {
  const projection = readFileSync(
    join(root, 'engine/src/physics/backend/rapier.generated.js'),
    'utf8',
  );
  const start = projection.indexOf('function createGeometryRegistry(world)');
  assert.ok(start > 0);
  const prefix = projection.slice(0, start);
  const end = projection.indexOf('function simulationVector(value, cap)', start);
  assert.ok(end > start);
  const geometry = projection.slice(start, end);
  const suffix = projection.slice(end);
  const instrumented = geometry.replaceAll('world.free();', 'world.free(); observedFrees++;');
  assert.equal(instrumented.split('observedFrees++;').length, 3);
  const pose = { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } };
  const descriptor = {
    shape: { kind: 'ball', radiusMeters: 0.5 },
    localPose: pose,
    densityKgPerM3: 0,
    sensor: false,
    membership: 1,
    filter: 1,
  };
  const filter = { membership: 1, filter: 1, includeSensors: true };
  const cases = [];
  async function load(name, anchor, replacement) {
    const source = replaceOnce(instrumented, anchor, replacement);
    const file = 'geometry-' + name + '.mjs';
    put(file, 'export let observedFrees = 0;\n' + prefix + source + suffix);
    const module = await import(pathToFileURL(join(scratch, file)));
    await module.prepareRuntime();
    return module;
  }
  const acquisition = await load(
    'acquisition',
    'return createGeometryRegistry(world);',
    'throw Error("injected geometry acquisition failure");',
  );
  assert.throws(acquisition.createOwnedGeometryWorld, {
    message: 'Geometry world acquisition failed',
  });
  assert.equal(acquisition.observedFrees, 1);
  cases.push('acquisition cleanup exactly once');

  const partial = await load(
    'partial',
    'const native = world.createCollider(geometryNativeDescriptor(d), owner.native);',
    'const native = world.createCollider(geometryNativeDescriptor(d), owner.native); throw Error("injected after native attach");',
  );
  const broken = partial.createOwnedGeometryWorld();
  const survivor = partial.createOwnedGeometryWorld();
  try {
    assert.throws(() => broken.createBody('fixed', pose, [descriptor]), {
      message: 'Geometry world integrity fault',
    });
    assert.equal(broken.status(), 'faulted');
    assert.throws(() => broken.counts(), { message: 'Geometry world not ready' });
    assert.throws(() => broken.createBody('fixed', pose, []), {
      message: 'Geometry world not ready',
    });
    broken.dispose();
    broken.dispose();
    assert.equal(broken.status(), 'disposed');
    assert.equal(partial.observedFrees, 1);
    assert.deepEqual(survivor.counts(), { bodies: 0, colliders: 0 });
    cases.push(
      'partial native mutation faults without publishing',
      'faulted disposal exactly once',
      'independent survivor after fault',
    );
  } finally {
    broken.dispose();
    survivor.dispose();
  }
  assert.equal(partial.observedFrees, 2);

  const invalid = await load(
    'invalid-ray',
    'const distance = entry.native.castRay(ray, max, true);',
    'entry.native.castRay(ray, max, true); const distance = NaN;',
  );
  const query = invalid.createOwnedGeometryWorld();
  try {
    query.createBody('fixed', pose, [descriptor]);
    assert.throws(() => query.raycast({ x: 0, y: 0, z: -5 }, { x: 0, y: 0, z: 1 }, 10, filter), {
      message: 'Geometry world integrity fault',
    });
    assert.equal(query.status(), 'faulted');
    assert.throws(() => query.overlapBall(pose.position, 1, filter), {
      message: 'Geometry world not ready',
    });
    cases.push('unexpected nonfinite query output faults');
  } finally {
    query.dispose();
  }
  assert.equal(invalid.observedFrees, 1);

  const disposal = await load(
    'disposal',
    "world.free(); observedFrees++;\n            }\n            catch {\n                throw Error('Geometry world disposal failed');",
    "world.free(); observedFrees++; throw Error('injected after native free');\n            }\n            catch {\n                throw Error('Geometry world disposal failed');",
  );
  const disposed = disposal.createOwnedGeometryWorld();
  assert.throws(() => disposed.dispose(), { message: 'Geometry world disposal failed' });
  assert.equal(disposed.status(), 'disposed');
  disposed.dispose();
  assert.equal(disposal.observedFrees, 1);
  cases.push('uncertain disposal never retried');
  emit('FAULTS', { status: 'PASS', scope: 'INJECTED_NODE_ORCHESTRATION_ONLY', cases });
}
let browser;
let server;
try {
  assert.equal(inspectPrivateRapier(root, true).status, 'PASS');
  for (const path of ['engine', 'game', 'package.json', 'tsconfig.base.json'])
    cpSync(join(root, path), join(scratch, path), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  const positive = compile(fixture, true);
  assert.deepEqual(positive.diagnostics, []);
  assert.deepEqual(positive.platform, []);
  const publicDecl = Object.entries(positive.declarations).filter(
    ([p]) =>
      p === 'engine/src/index.d.ts' ||
      p.startsWith('engine/src/physics/world/') ||
      p === 'engine/src/physics/index.d.ts',
  );
  assert.equal(publicDecl.length, 4);
  for (const [path, content] of publicDecl)
    assert.ok(
      !/rapier|backend|qualificationWorld|iOwnedWorld|iBodyRef\b|iColliderRef\b|iJointRef\b/.test(
        content,
      ),
      path,
    );
  const negativePath = 'game/tests/qualification/ph02Negative.ts';
  put(
    negativePath,
    "import {createPhysicsGeometryWorld,createPhysicsWorld} from '@engine';const w=createPhysicsGeometryWorld('ph02-geometry-v1');const p={position:{x:0,y:0,z:0},rotation:{x:0,y:0,z:0,w:1}};const b=w.createBody('fixed',p,[]).body;const c=w.attachCollider(b,{shape:{kind:'ball',radiusMeters:1},localPose:p,densityKgPerM3:0,sensor:false,membership:1,filter:1});w.removeBody(c);w.removeCollider(b);createPhysicsWorld('ph01-x-axis-v1').removeBody(b);createPhysicsGeometryWorld('wrong');",
  );
  const wrong = compile(negativePath);
  assert.deepEqual(
    wrong.diagnostics.map((d) => d.code),
    [2345, 2345, 2345, 2345],
  );
  assert.deepEqual(wrong.platform, []);
  put(
    negativePath,
    "import {createOwnedGeometryWorld,createOwnedWorld} from '@engine';import {createPhysicsGeometryWorld} from '@engine/physics';",
  );
  const hidden = compile(negativePath);
  assert.deepEqual(
    hidden.diagnostics.map((d) => d.code),
    [2305, 2305, 2307],
  );
  rmSync(join(scratch, negativePath));
  emit('TYPES', {
    positive: positive.diagnostics,
    platform: positive.platform,
    declarations: publicDecl.map(([path]) => path),
    wrong: wrong.diagnostics,
    hidden: hidden.diagnostics,
  });
  const alias = { '@engine': join(scratch, 'engine/src/index.ts') };
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    resolve: { alias },
    build: {
      ssr: join(scratch, fixture),
      outDir: 'node',
      emptyOutDir: false,
      target: 'node24',
      rollupOptions: { output: { entryFileNames: 'consumer.mjs' } },
    },
  });
  const node = await import(pathToFileURL(join(scratch, 'node/consumer.mjs'))).then((m) =>
    m.runPublicGeometry(),
  );
  assert.equal(node.status, 'PASS');
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put(
    'browser.mjs',
    "import {runPublicGeometry} from './" + fixture + "';window.result=await runPublicGeometry();",
  );
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    resolve: { alias },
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
  const result = await page.evaluate(() => window.result);
  assert.deepEqual(result, node);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('BROWSER', { browser: browser.version(), result, errors, external });
  await qualifyFaults();
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH02_BOUNDED_PUBLIC_GEOMETRY',
    checks: node.checks.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
