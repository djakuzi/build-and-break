// PH04 draft public qualification: ES-only declarations, Node and Chromium.
// Fault injection is a separate required gate, not established by this runner.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-public-')));
const fixture = 'game/tests/qualification/ph04PublicPassiveJointsConsumer.ts';
const emit = (label, data) => console.log('PH04_PUBLIC_' + label + ' ' + JSON.stringify(data));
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
let browser;
let server;
try {
  assert.equal(process.versions.node, '24.23.0');
  assert.equal(ts.version, '6.0.3');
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
  const negativePath = 'game/tests/qualification/ph04Negative.ts';
  put(
    negativePath,
    "import {createPhysicsPassiveJointWorld} from '@engine';import type {iGeometryBodyRef,iPhysicsBodyRef,iSimulationBodyRef,iPassiveColliderRef,iPassiveJointRef,iPassiveBodyRef} from '@engine';declare const g:iGeometryBodyRef,b:iPhysicsBodyRef,s:iSimulationBodyRef,c:iPassiveColliderRef,j:iPassiveJointRef,p:iPassiveBodyRef;const cfg={substeps:1 as const};const w=createPhysicsPassiveJointWorld('ph04-passive-joint-v1',cfg);w.readBodyState(g);w.readBodyState(b);w.readBodyState(s);w.readBodyState(c);w.readBodyState(j);w.readJointState(p);createPhysicsPassiveJointWorld('wrong',cfg);",
  );
  const wrong = compile(negativePath);
  assert.deepEqual(
    wrong.diagnostics.map((d) => d.code),
    [2345, 2345, 2345, 2345, 2345, 2345, 2345],
  );
  assert.deepEqual(wrong.platform, []);
  put(
    negativePath,
    "import {createOwnedPassiveJointWorld,createOwnedWorld} from '@engine';import {createPhysicsPassiveJointWorld} from '@engine/physics';",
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
    m.runPublicPassiveJoints(),
  );
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put(
    'browser.mjs',
    "import {runPublicPassiveJoints} from './" +
      fixture +
      "';window.result=await runPublicPassiveJoints();",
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
  browser = await chromium.launch({ headless: true, chromiumSandbox: true });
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
  for (const [label, report] of [['NODE', node], ['BROWSER', result]]) {
    assert.equal(report.error, null, label + ': ' + report.error);
    assert.deepEqual(report.cleanupErrors, [], label + ' cleanup');
    assert.equal(report.worlds, 24, label + ' motion worlds');
    assert.equal(report.steps, 1680, label + ' motion steps');
    assert.equal(report.admissionWorlds, 3, label + ' supplemental worlds');
    assert.equal(report.admissionSteps, 3, label + ' supplemental steps');
    assert.equal(report.denials, 52, label + ' supplemental denials');
    assert.equal(report.observations.length, 24, label + ' motion observations');
    assert.equal(new Set(report.checks).size, report.checks.length, label + ' unique check names');
    assert.ok(report.checks.includes('matrix denominator'), label);
    assert.ok(report.checks.includes('admission denominator'), label);
  }
  assert.deepEqual(result.checks, node.checks);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_PUBLIC_TYPES_AND_GAME_MATRIX_ONLY',
    checksPerRuntime: node.checks.length,
    faults: 'NOT_RUN',
    nativeMutationCounters: 'NOT_RUN',
    fullQualification: 'INCOMPLETE',
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
