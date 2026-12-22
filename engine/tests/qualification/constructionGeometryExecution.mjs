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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-construction-geometry-execution-')));
const fixture = 'game/tests/qualification/constructionGeometryExecution.mjs';
const emit = (label, data) =>
  console.log('CONSTRUCTION_GEOMETRY_EXECUTION_' + label + ' ' + JSON.stringify(data));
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
  assert.equal(options.strict, true);
  assert.equal(options.noUncheckedIndexedAccess, true);
  assert.equal(options.exactOptionalPropertyTypes, true);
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
  const positive = compile('game/src/game/createConstructionGeometryExecution.ts', true);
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
  emit('TYPES', {
    positive: positive.diagnostics,
    platform: positive.platform,
    declarations: publicDecl.map(([path]) => path),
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
  const node = await import(pathToFileURL(join(scratch, 'node/consumer.mjs'))).then((m) => m.run());
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put('browser.mjs', "import {run} from './" + fixture + "';window.result=await run();");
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
  assert.equal(browser.version(), '159.0.8154.6');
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
  assert.deepEqual(
    node.cases.map((c) => c.id),
    ['G', 'F'].flatMap((prefix) =>
      Array.from({ length: 6 }, (_, i) => prefix + String(i + 1).padStart(2, '0')),
    ),
  );
  assert.ok(node.cases.every((c) => c.pass === true));
  assert.equal(new Set(node.cases.map((c) => c.name)).size, 12);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'STRICT_AUTHORED_GEOMETRY_FIFO',
    cases: node.cases.length,
  });
} finally {
  try {
    if (browser) await browser.close();
  } finally {
    try {
      if (server?.listening)
        await new Promise((ok, reject) => server.close((error) => (error ? reject(error) : ok())));
    } finally {
      rmSync(scratch, { recursive: true, force: true });
      assert.equal(existsSync(scratch), false);
      emit('CLEANUP', {
        scratchRemoved: true,
        serverListening: server?.listening ?? false,
        browserConnected: browser?.isConnected() ?? false,
      });
    }
  }
}
