// Actual Game consumer through public @engine alias, independent ES-only compile and runtime.
import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph02-overlap-cuboid-')));
const fixture = 'game/tests/qualification/ph02OverlapCuboidConsumer.ts';
const emit = (label, data) =>
  console.log('PH02_OVERLAP_CUBOID_' + label + ' ' + JSON.stringify(data));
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
// Disposable private projection variants: fault orchestration only.
function replaceOnce(source, anchor, replacement) {
  assert.equal(source.split(anchor).length, 2, 'cuboid injection anchor missing or ambiguous');
  return source.replace(anchor, replacement);
}
async function qualifyFaults() {
  const projection = readFileSync(
    join(root, 'engine/src/physics/backend/rapier.generated.js'),
    'utf8',
  );
  const start = projection.indexOf('function createGeometryRegistry(world)');
  const end = projection.indexOf('function simulationVector(value, cap)', start);
  assert.ok(start > 0 && end > start);
  const prefix = projection.slice(0, start);
  const suffix = projection.slice(end);
  const instrumented = projection
    .slice(start, end)
    .replaceAll('world.free();', 'world.free(); observedFrees++;');
  assert.equal(instrumented.split('observedFrees++;').length, 3);
  const pose = { position: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } };
  const half = { x: 0.5, y: 0.5, z: 0.5 };
  const descriptor = {
    shape: { kind: 'cuboid', halfExtentsMeters: half },
    localPose: pose,
    densityKgPerM3: 0,
    sensor: false,
    membership: 1,
    filter: 2,
  };
  const filter = { membership: 2, filter: 1, includeSensors: true };
  const hitAnchor =
    'const hit = entry.native.intersectsShape(cuboid, pose.position, pose.rotation);';
  const refreshAnchor =
    'refresh();\n                const cuboid = new RAPIER.Cuboid(half.x, half.y, half.z);';
  async function load(name, source) {
    const file = 'cuboid-' + name + '.mjs';
    put(
      file,
      'export let observedFrees = 0, observedCalls = 0, observedTrue = 0, observedSteps = 0, observedCreates = 0, observedRemoves = 0;\n' +
        prefix +
        source +
        suffix,
    );
    const module = await import(pathToFileURL(join(scratch, file)));
    await module.prepareRuntime();
    return module;
  }
  const cases = [];
  for (const [id, anchor, replacement, expectedCalls] of [
    [
      'F01',
      hitAnchor,
      'const hit = entry.native.intersectsShape(cuboid, pose.position, pose.rotation); observedCalls++; if (observedCalls === 1) throw Error("injected cuboid throw");',
      1,
    ],
    [
      'F02',
      hitAnchor,
      'const nativeHit = entry.native.intersectsShape(cuboid, pose.position, pose.rotation); observedCalls++; if (nativeHit === true) observedTrue++; const hit = observedCalls === 2 ? 7 : nativeHit;',
      2,
    ],
    [
      'F03',
      refreshAnchor,
      'refresh(); observedCalls++; if (observedCalls === 1) throw Error("injected cuboid refresh");\n                const cuboid = new RAPIER.Cuboid(half.x, half.y, half.z);',
      1,
    ],
  ]) {
    const mod = await load(id, replaceOnce(instrumented, anchor, replacement));
    const broken = mod.createOwnedGeometryWorld();
    const survivor = mod.createOwnedGeometryWorld();
    try {
      broken.createBody('fixed', pose, [descriptor, descriptor]);
      const own = survivor.createBody('fixed', pose, [descriptor]).colliders[0];
      let published = false;
      assert.throws(
        () => {
          broken.overlapCuboid(pose, half, filter);
          published = true;
        },
        { message: 'Geometry world integrity fault' },
      );
      assert.equal(published, false);
      assert.equal(broken.status(), 'faulted');
      assert.equal(mod.observedCalls, expectedCalls);
      if (id === 'F02') assert.equal(mod.observedTrue, 2);
      assert.throws(() => broken.overlapCuboid(null, half, filter), {
        message: 'Geometry world not ready',
      });
      assert.throws(() => broken.counts(), { message: 'Geometry world not ready' });
      broken.dispose();
      broken.dispose();
      assert.equal(mod.observedFrees, 1);
      assert.equal(broken.status(), 'disposed');
      assert.equal(survivor.status(), 'ready');
      assert.deepEqual(survivor.overlapCuboid(pose, half, filter), [own]);
      assert.deepEqual(survivor.counts(), { bodies: 1, colliders: 1 });
    } finally {
      broken.dispose();
      survivor.dispose();
    }
    assert.equal(mod.observedFrees, 2);
    cases.push(id);
  }
  const disposalAnchor =
    "world.free(); observedFrees++;\n            }\n            catch {\n                throw Error('Geometry world disposal failed');";
  const faulted = await load(
    'F04',
    replaceOnce(
      replaceOnce(
        instrumented,
        hitAnchor,
        'const hit = entry.native.intersectsShape(cuboid, pose.position, pose.rotation); throw Error("injected query fault");',
      ),
      disposalAnchor,
      "world.free(); observedFrees++; throw Error('injected after native free');\n            }\n            catch {\n                throw Error('Geometry world disposal failed');",
    ),
  );
  const broken = faulted.createOwnedGeometryWorld();
  try {
    broken.createBody('fixed', pose, [descriptor]);
    assert.throws(() => broken.overlapCuboid(pose, half, filter), {
      message: 'Geometry world integrity fault',
    });
    assert.equal(broken.status(), 'faulted');
    assert.throws(() => broken.dispose(), { message: 'Geometry world disposal failed' });
    assert.equal(broken.status(), 'disposed');
    broken.dispose();
    assert.equal(faulted.observedFrees, 1);
  } finally {
    broken.dispose();
  }
  cases.push('F04');
  const instrumentation = replaceOnce(
    instrumented,
    'function createGeometryRegistry(world) {',
    'function createGeometryRegistry(world) {\n    for (const name of ["step","createCollider","createRigidBody","removeCollider","removeRigidBody"]) { const original = world[name].bind(world); world[name] = (...args) => { if (name === "step") observedSteps++; else if (name.startsWith("create")) observedCreates++; else observedRemoves++; return original(...args); }; }',
  );
  const mod = await load('instrumentation', instrumentation);
  const world = mod.createOwnedGeometryWorld();
  try {
    const own = world.createBody('fixed', pose, [descriptor]).colliders[0];
    const before = [mod.observedSteps, mod.observedCreates, mod.observedRemoves];
    for (let i = 0; i < 32; i++) assert.deepEqual(world.overlapCuboid(pose, half, filter), [own]);
    assert.deepEqual([mod.observedSteps, mod.observedCreates, mod.observedRemoves], before);
    assert.deepEqual(before, [0, 2, 0]);
  } finally {
    world.dispose();
  }
  assert.equal(mod.observedFrees, 1);
  emit('FAULTS', {
    status: 'PASS',
    scope: 'INJECTED_NODE_ORCHESTRATION_ONLY',
    cases,
    explicitQueryStepCreateRemoveCalls: 0,
  });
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
  const negativePath = 'game/tests/qualification/ph02OverlapNegative.ts';
  put(
    negativePath,
    "import {createPhysicsGeometryWorld} from '@engine';const w=createPhysicsGeometryWorld('ph02-geometry-v1');const p={position:{x:0,y:0,z:0},rotation:{x:0,y:0,z:0,w:1}},h={x:1,y:1,z:1},f={membership:1,filter:1,includeSensors:true};const r=w.overlapCuboid(p,h,f);r.push(r[0]);w.overlapCuboid(p,1,f);w.overlapCuboid(p,h,{...f,includeSensors:1});",
  );
  const wrong = compile(negativePath);
  assert.deepEqual(
    wrong.diagnostics.map((d) => d.code),
    [2339, 2345, 2322],
  );
  assert.deepEqual(wrong.platform, []);
  put(
    negativePath,
    "import {createOwnedGeometryWorld} from '@engine';import {createPhysicsGeometryWorld} from '@engine/physics';",
  );
  const hidden = compile(negativePath);
  assert.deepEqual(
    hidden.diagnostics.map((d) => d.code),
    [2305, 2307],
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
    m.runOverlapCuboid(),
  );
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put(
    'browser.mjs',
    "import {runOverlapCuboid} from './" + fixture + "';window.result=await runOverlapCuboid();",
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
  emit('BROWSER', { browser: browser.version(), result, errors, external });
  assert.deepEqual(result, node);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.equal(node.status, 'PASS');
  assert.deepEqual(node.failures, []);
  assert.equal(node.ownedRemaining, 0);
  assert.deepEqual(
    node.cases.map((c) => c.id),
    Array.from({ length: 40 }, (_, i) => 'C' + String(i + 1).padStart(2, '0')),
  );
  assert.ok(node.cases.every((c) => c.pass));
  assert.equal(node.observations.length, 3);
  await qualifyFaults();
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH02_BOUNDED_PUBLIC_CUBOID_OVERLAP',
    cases: node.cases.length,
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
