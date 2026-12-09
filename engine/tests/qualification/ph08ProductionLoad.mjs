// PH08 production load qualification host; actual Game evaluator and public Engine fixture.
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
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { inspectPrivateRapier } from '../../../tests/architecture/private-rapier.mjs';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph08-production-')));
const fixture = 'game/tests/qualification/ph08NativeFreefallConsumer.ts';
const adapter = 'game/tests/qualification/ph08ProductionLoadAdapter.ts';
const suite = 'game/tests/qualification/ph08ProductionLoad.mjs';
const emit = (label, data) => console.log('PH08_PRODUCTION_' + label + ' ' + JSON.stringify(data));
let browser;
let server;
try {
  assert.equal(inspectPrivateRapier(root, true).status, 'PASS');
  for (const path of ['engine', 'game', 'package.json', 'tsconfig.base.json'])
    cpSync(join(root, path), join(scratch, path), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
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
  assert.deepEqual(parsed.options.lib, ['lib.es2022.d.ts']);
  assert.deepEqual(parsed.options.types, []);
  assert.equal(parsed.options.skipLibCheck, false);
  assert.equal(parsed.options.strict, true);
  assert.equal(parsed.options.noUncheckedIndexedAccess, true);
  const integration = 'game/tests/qualification/ph08ProductionNativeCompile.ts';
  // This compile-only bridge ensures the readonly production result is adapted at the
  // legacy mutable consumer boundary without weakening the actual production types.
  writeFileSync(
    join(scratch, integration),
    [
      "import {runNativeFreefall} from './ph08NativeFreefallConsumer';",
      "import {solveProductionFreefall} from './ph08ProductionLoadAdapter';",
      'export function runProductionNative() {',
      '  return runNativeFreefall(input => {',
      '    const result = solveProductionFreefall(input);',
      "    if (result.kind !== 'ok') return result;",
      "    if (result.provenance !== 'bounded-freefall' || result.quality !== 'approximate') throw Error('native provenance');",
      '    return {...result, loads: result.loads.map(load => ({',
      '      id: load.id, force: [...load.force] as [number,number,number],',
      '      moment: [...load.moment] as [number,number,number],',
      '    }))};',
      '  });',
      '}',
    ].join('\n'),
  );
  const production = [
    'structuralLoad.types.ts',
    'collectLoadEvidence.ts',
    'resolveTreeLoads.ts',
    'resolveCyclicLoads.ts',
    'evaluateStructuralLoads.ts',
  ].map((name) => join(scratch, 'game/src/construction/loads', name));
  const program = ts.createProgram(
    [...production, join(scratch, fixture), join(scratch, adapter), join(scratch, integration)],
    parsed.options,
  );
  const diagnostics = ts.getPreEmitDiagnostics(program).map((d) => ({
    code: d.code,
    message: ts.flattenDiagnosticMessageText(d.messageText, ' '),
    file: d.file?.fileName.replace(scratch, ''),
    line:
      d.file && d.start !== undefined
        ? d.file.getLineAndCharacterOfPosition(d.start).line + 1
        : undefined,
  }));
  const platform = program
    .getSourceFiles()
    .filter((f) =>
      /lib\.(?:dom|webworker)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(f.fileName),
    )
    .map((f) => f.fileName);
  emit('TYPES', { diagnostics, platform });
  assert.deepEqual(diagnostics, []);
  assert.deepEqual(platform, []);
  const alias = { '@engine': join(scratch, 'engine/src/index.ts') };
  const entry =
    "import {runProductionNative} from './" +
    integration +
    "';import {run as runPure} from './" +
    suite +
    "';";
  const run = 'async function run(){return {pure:runPure(),native:await runProductionNative()};}';
  writeFileSync(join(scratch, 'node-entry.mjs'), entry + run + 'export {run};');
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    resolve: { alias },
    build: {
      ssr: join(scratch, 'node-entry.mjs'),
      outDir: 'node',
      emptyOutDir: false,
      target: 'node24',
      rollupOptions: { output: { entryFileNames: 'consumer.mjs' } },
    },
  });
  const node = await import(pathToFileURL(join(scratch, 'node/consumer.mjs'))).then((m) => m.run());
  emit('NODE', node);
  writeFileSync(
    join(scratch, 'index.html'),
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  writeFileSync(join(scratch, 'browser.mjs'), entry + run + 'window.result=await run();');
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    resolve: { alias },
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
      'content-type': path.endsWith('.html')
        ? 'text/html'
        : path.endsWith('.wasm')
          ? 'application/wasm'
          : 'text/javascript',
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
  const web = await page.evaluate(() => window.result);
  emit('BROWSER', { browser: browser.version(), result: web, errors, external });
  for (const environment of [node, web]) {
    const pure = environment.pure;
    assert.equal(pure.status, 'PASS');
    assert.equal(pure.mathematical.cases.length, 30);
    assert.equal(pure.contracts.cases.length, 24);
    assert.equal(pure.cases.length, 54);
    assert.equal(new Set(pure.cases.map((c) => c.name)).size, 54);
    assert.ok(pure.cases.every((c) => c.pass));
    assert.deepEqual(pure.failures, []);
    const result = environment.native;
    assert.equal(result.status, 'PASS');
    assert.equal(result.cases.length, 18);
    assert.ok(result.cases.every((c) => c.pass));
    assert.deepEqual(result.failures, []);
    assert.deepEqual(result.cleanupErrors, []);
    assert.equal(result.steps, 7);
    assert.equal(result.worlds, 3);
    assert.equal(result.ownedRemaining, 0);
  }
  assert.deepEqual(web.pure.cases, node.pure.cases);
  assert.deepEqual(web.native.cases, node.native.cases);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH08_OWNER_LOCAL_PRODUCTION_AND_BOUNDED_FREEFALL',
    casesPerEnvironment: 72,
    total: 144,
  });
} finally {
  try {
    if (browser) await browser.close();
  } finally {
    try {
      if (server?.listening) await new Promise((ok) => server.close(ok));
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  }
}
