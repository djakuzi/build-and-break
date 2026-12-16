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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph03-public-')));
const fixture = 'game/tests/qualification/ph03PublicSimulationConsumer.ts';
const emit = (label, data) => console.log('PH03_PUBLIC_' + label + ' ' + JSON.stringify(data));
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
  assert.equal(source.split(anchor).length, 2, 'PH03 injection anchor missing or ambiguous');
  return source.replace(anchor, replacement);
}
async function qualifyFaults() {
  const projection = readFileSync(
    join(root, 'engine/src/physics/backend/rapier.generated.js'),
    'utf8',
  );
  const start = projection.indexOf('function simulationVector(value, cap)');
  assert.ok(start > 0);
  const prefix = projection.slice(0, start);
  let scoped = projection.slice(start);
  scoped = replaceOnce(scoped, 'world.free();', 'world.free(); observedWorldFrees++;');
  scoped = replaceOnce(scoped, 'queue.free();', 'queue.free(); observedQueueFrees++;');
  scoped = replaceOnce(scoped, 'world.step(queue);', 'world.step(queue); observedSteps++;');
  const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
  const config = { substeps: 1, baseGravityMetersPerSecondSquared: v() };
  const groups = { membership: 1, filter: 1 };
  const cube = {
    shape: { kind: 'cuboid', halfExtentsMeters: v(0.5, 0.5, 0.5) },
    localPositionMeters: v(),
    densityKgPerM3: 2,
    sensor: false,
    collisionGroups: groups,
    solverGroups: groups,
  };
  const body = {
    kind: 'dynamic',
    positionMeters: v(),
    linearVelocityMetersPerSecond: v(),
    gravityScale: 1,
    canSleep: false,
    colliders: [cube],
  };
  const floor = {
    ...body,
    kind: 'fixed',
    positionMeters: v(0, -0.5),
    gravityScale: 0,
    colliders: [
      { ...cube, shape: { kind: 'cuboid', halfExtentsMeters: v(4, 0.5, 4) }, densityKgPerM3: 0 },
    ],
  };
  const ball = {
    ...body,
    positionMeters: v(0, 0.6),
    linearVelocityMetersPerSecond: v(0, -2),
    colliders: [{ ...cube, shape: { kind: 'ball', radiusMeters: 0.5 } }],
  };
  const cases = [];
  async function load(name, anchor, replacement) {
    const file = 'simulation-' + name + '.mjs';
    put(
      file,
      'export let observedWorldFrees=0, observedQueueFrees=0, observedSteps=0;\n' +
        prefix +
        replaceOnce(scoped, anchor, replacement),
    );
    const module = await import(pathToFileURL(join(scratch, file)));
    await module.prepareRuntime();
    return module;
  }
  const acquire = await load(
    'queue-acquisition',
    'queue = new RAPIER.EventQueue(false);',
    'throw Error("injected before queue acquisition");',
  );
  assert.throws(() => acquire.createOwnedSimulationWorld(config), {
    message: 'Simulation world acquisition failed',
  });
  assert.equal(acquire.observedWorldFrees, 1);
  assert.equal(acquire.observedQueueFrees, 0);
  cases.push('queue acquisition failure releases world once');

  const lateAcquire = await load(
    'post-queue-acquisition',
    'return createSimulationRegistry(world, queue, config, profile);',
    'throw Error("injected after successful queue acquisition");',
  );
  assert.throws(() => lateAcquire.createOwnedSimulationWorld(config), {
    message: 'Simulation world acquisition failed',
  });
  assert.equal(lateAcquire.observedWorldFrees, 1);
  assert.equal(lateAcquire.observedQueueFrees, 1);
  cases.push('post-queue acquisition failure releases both resources once');

  const partial = await load(
    'partial-effect',
    'native.resetTorques(false);',
    'native.resetTorques(false); throw Error("injected after native reset");',
  );
  const broken = partial.createOwnedSimulationWorld(config);
  const survivor = partial.createOwnedSimulationWorld(config);
  try {
    const b = broken.createBody(body).body;
    assert.throws(() => broken.replaceContinuousEffects(b, v(6), v(), true), {
      message: 'Simulation world integrity fault',
    });
    assert.equal(broken.status(), 'faulted');
    assert.throws(() => broken.step(), { message: 'Simulation world not ready' });
    assert.equal(partial.observedSteps, 0);
    broken.dispose();
    broken.dispose();
    assert.equal(partial.observedWorldFrees, 1);
    assert.equal(partial.observedQueueFrees, 1);
    const s = survivor.createBody(body).body;
    survivor.applyImpulse(s, v(2), true);
    assert.equal(survivor.step().stepIndex, 1);
    assert.ok(Math.abs(survivor.readBodyState(s).linearVelocityMetersPerSecond.x - 1) < 0.001);
    cases.push('partial effect terminal fault', 'independent survivor after fault');
  } finally {
    broken.dispose();
    survivor.dispose();
  }
  assert.equal(partial.observedWorldFrees, 2);
  assert.equal(partial.observedQueueFrees, 2);

  for (const [name, anchor, replacement] of [
    [
      'unmapped',
      'const refs = pair(event.collider1(), event.collider2());',
      'const refs = pair(NaN, event.collider2());',
    ],
    [
      'null-point',
      'const first = simulationRequiredPoint(manifold.localContactPoint1(k));',
      'const first = simulationRequiredPoint(null);',
    ],
    [
      'nonfinite-force',
      'const totalForceMagnitudeNewtons = simulationNonnegative(event.totalForceMagnitude());',
      'const totalForceMagnitudeNewtons = simulationNonnegative(NaN);',
    ],
    ['overflow', 'const simulationObservationLimit = 64;', 'const simulationObservationLimit = 0;'],
  ]) {
    const injected = await load(name, anchor, replacement);
    const w = injected.createOwnedSimulationWorld(config);
    try {
      w.createBody(floor);
      w.createBody(ball);
      let published = 0;
      let failed = false;
      for (let i = 0; i < 60; i++) {
        try {
          const batch = w.step();
          published++;
          assert.equal(batch.stepIndex, published);
        } catch (e) {
          assert.equal(e.message, 'Simulation world integrity fault');
          failed = true;
          break;
        }
      }
      assert.equal(failed, true, name);
      assert.equal(injected.observedSteps, published + 1);
      assert.equal(w.status(), 'faulted');
      assert.throws(() => w.step(), { message: 'Simulation world not ready' });
      assert.equal(injected.observedSteps, published + 1);
      cases.push(name + ' post-step fault without publication or retry');
    } finally {
      w.dispose();
      w.dispose();
    }
    assert.equal(injected.observedWorldFrees, 1);
    assert.equal(injected.observedQueueFrees, 1);
  }

  for (const [name, anchor] of [
    ['queue', 'queue.free(); observedQueueFrees++;'],
    ['world', 'world.free(); observedWorldFrees++;'],
  ]) {
    const injected = await load(
      'dispose-' + name,
      anchor,
      anchor + ' throw Error("injected after successful native free");',
    );
    const w = injected.createOwnedSimulationWorld(config);
    assert.throws(() => w.dispose(), { message: 'Simulation resource disposal failed' });
    assert.equal(w.status(), 'disposed');
    w.dispose();
    assert.equal(injected.observedWorldFrees, 1);
    assert.equal(injected.observedQueueFrees, 1);
    cases.push(name + ' release error attempts both frees once');
  }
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
  const negativePath = 'game/tests/qualification/ph03Negative.ts';
  put(
    negativePath,
    "import {createPhysicsSimulationWorld} from '@engine';import type {iGeometryBodyRef,iPhysicsBodyRef,iSimulationColliderRef} from '@engine';declare const g:iGeometryBodyRef,b:iPhysicsBodyRef,c:iSimulationColliderRef;const cfg={substeps:1 as const,baseGravityMetersPerSecondSquared:{x:0,y:0,z:0}};const w=createPhysicsSimulationWorld('ph03-simulation-v1',cfg);w.readBodyState(g);w.readBodyState(b);w.readBodyState(c);createPhysicsSimulationWorld('wrong',cfg);",
  );
  const wrong = compile(negativePath);
  assert.deepEqual(
    wrong.diagnostics.map((d) => d.code),
    [2345, 2345, 2345, 2345],
  );
  assert.deepEqual(wrong.platform, []);
  put(
    negativePath,
    "import {createOwnedSimulationWorld,createOwnedWorld} from '@engine';import {createPhysicsSimulationWorld} from '@engine/physics';",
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
    m.runPublicSimulation(),
  );
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put(
    'browser.mjs',
    "import {runPublicSimulation} from './" +
      fixture +
      "';window.result=await runPublicSimulation();",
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
  assert.equal(node.status, 'PASS', node.error);
  assert.equal(result.status, 'PASS', result.error);
  assert.deepEqual(result.checks, node.checks);
  assert.equal(result.steps, node.steps);
  assert.equal(result.ownedRemaining, 0);
  assert.equal(node.ownedRemaining, 0);
  assert.deepEqual(node.cleanupErrors, []);
  assert.deepEqual(result.cleanupErrors, []);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await qualifyFaults();
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH03_BOUNDED_PUBLIC_SIMULATION',
    checks: node.checks.length,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
