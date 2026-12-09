// PH05.3C owner-local rigid group registry qualification.
import assert from 'node:assert/strict';
import ts from 'typescript';
import { createHash } from 'node:crypto';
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph05-typed-rigid-groups-')));
const emit = (label, data) =>
  console.log('PH05_TYPED_RIGID_GROUPS_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
let browser;
let server;
try {
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  const source = 'game/tests/qualification/ph05TypedRigidGroupsConsumer.ts';
  const leaves = [
    source,
    ...[
      'structuralGraph.types.ts',
      'validateStructuralGraph.ts',
      'structuralGraph.ts',
      'findRigidComponents.ts',
      'graphChange.types.ts',
      'prepareGraphChange.ts',
      'findAffectedParts.ts',
      'buildArticulatedGraph.ts',
    ].map((name) => 'game/src/construction/graph/' + name),
    'game/src/construction/assemblies/rigidGroupId.ts',
    'game/src/construction/assemblies/rigidGroupRegistry.ts',
  ].sort();
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.es2022.d.ts'],
    types: [],
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    useUnknownInCatchVariables: true,
    verbatimModuleSyntax: true,
    isolatedModules: true,
    erasableSyntaxOnly: true,
    skipLibCheck: false,
    noEmitOnError: true,
    rootDir: root,
    outDir: join(scratch, 'compiled'),
  };
  assert.equal(ts.version, '6.0.3');
  const program = ts.createProgram([join(root, source)], options);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  const actual = program
    .getSourceFiles()
    .filter((f) => !program.isSourceFileDefaultLibrary(f))
    .map((f) => f.fileName.slice(root.length + 1))
    .sort();
  emit('COMPILE', {
    version: ts.version,
    files: actual,
    diagnostics: diagnostics.map((d) => ({
      code: d.code,
      message: ts.flattenDiagnosticMessageText(d.messageText, ' '),
    })),
  });
  assert.deepEqual(actual, leaves);
  assert.equal(diagnostics.length, 0);
  const emitted = program.emit();
  assert.equal(emitted.emitSkipped, false);
  assert.equal(emitted.diagnostics.length, 0);
  // Bundle only the independently compiled ES-only modules; no TS transpile-only test.
  const entry = join(scratch, 'compiled', source.replace(/\.ts$/, '.js'));
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    build: {
      target: 'esnext',
      outDir: 'node',
      lib: { entry, formats: ['es'], fileName: () => 'runtime.mjs' },
      minify: false,
    },
  });
  const node = await import(pathToFileURL(join(scratch, 'node/runtime.mjs'))).then((m) => m.run());
  emit('NODE', {
    status: node.status,
    cases: node.cases.length,
    passed: node.cases.filter((c) => c.pass).length,
    failures: node.failures,
    observations: node.observations,
  });
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put(
    'browser.mjs',
    "import {run} from './compiled/game/tests/qualification/ph05TypedRigidGroupsConsumer.js';window.result=await run();",
  );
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
  emit('BROWSER', {
    browser: browser.version(),
    result: {
      status: web.status,
      cases: web.cases.length,
      passed: web.cases.filter((c) => c.pass).length,
      failures: web.failures,
      observations: web.observations,
    },
    errors,
    external,
  });
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(web.observations, node.observations);
  assert.deepEqual(node.failures, []);
  assert.deepEqual(web.failures, []);
  assert.deepEqual(web.cases, node.cases);
  assert.equal(node.observations.exhaustive, 4096);
  assert.equal(node.observations.exhaustiveNoop, 64);
  assert.equal(node.observations.seeded, 256);
  assert.equal(node.observations.sequential, 128);
  assert.equal(node.observations.named, 14);
  assert.equal(node.observations.negative, 8);
  assert.equal(node.observations.boundary, 7);
  assert.equal(node.observations.invariant, 4);
  assert.equal(node.observations.upstreamPartRejects, 16);
  assert.equal(node.observations.upstreamEdgeRejects, 16);
  assert.equal(node.cases.length, 4513);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH05_3C_TYPED_RIGID_GROUP_CANDIDATE_ONLY',
    casesPerEnvironment: node.cases.length,
    orderedNameSha256: createHash('sha256')
      .update(JSON.stringify(node.cases.map((c) => c.name)))
      .digest('hex'),
    observations: node.observations,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
