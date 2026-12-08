// PH01.2: disposable, independently compiled SDK/consumer boundary.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const scratch = mkdtempSync(join(tmpdir(), 'rivet-ph01-boundary-'));
const name = '@dimforge/rapier3d-compat';
const integrity =
  'sha512-tCl1HPGwOhn5aCQbgqWbOH+Nx/5fnr3IPAnzQuR7zIhC/raqi2yxC6LhvZqjdI2El5hQgY5RDAwDrAjAi2FdPA==';
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const emit = (label, value) => console.log('PH01_BOUNDARY_' + label + ' ' + JSON.stringify(value));
const write = (path, text) => writeFileSync(join(scratch, path), text);
const sdkSource = `import RAPIER from '@dimforge/rapier3d-compat';

export interface iProbeWorld {
  step(): void;
  position(): number;
  dispose(): void;
}

export async function prepareProbeRuntime(): Promise<void> {
  await RAPIER.init();
}

export function createProbeWorld(velocity: number): iProbeWorld {
  if (!Number.isFinite(velocity)) throw Error('Invalid velocity');
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  try {
    world.timestep = 1 / 60;
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setLinvel(velocity, 0, 0)
        .setLinearDamping(0).setAngularDamping(0).setCanSleep(false),
    );
    world.createCollider(RAPIER.ColliderDesc.ball(0.5).setDensity(1), body);
    let disposed = false;
    function live(): void {
      if (disposed) throw Error('Disposed world');
    }
    return Object.freeze({
      step(): void { live(); world.step(); },
      position(): number { live(); return body.translation().x; },
      dispose(): void {
        if (disposed) return;
        disposed = true;
        world.free();
      },
    });
  } catch (error) {
    world.free();
    throw error;
  }
}
`;
const neutralSource = `import { createProbeWorld, prepareProbeRuntime } from './bridge/adapter.js';
import type { iProbeWorld } from './bridge/adapter.js';
export async function fixture(): Promise<iProbeWorld> {
  await prepareProbeRuntime();
  return createProbeWorld(1);
}
`;
const runtimeSource = `import { createProbeWorld, prepareProbeRuntime } from './bridge/adapter.js';
function check(value, message) { if (!value) throw Error(message); }
export async function probe() {
  const owned = new Set();
  const checks = [];
  const record = (name, value) => { check(value, name); checks.push(name); };
  const near = (a, b) => Number.isFinite(a) && Math.abs(a-b) <= 0.0002;
  try {
    await prepareProbeRuntime();
    const a=createProbeWorld(1); owned.add(a);
    const b=createProbeWorld(2); owned.add(b);
    record('neutral surface', Object.keys(a).sort().join(',') === 'dispose,position,step');
    record('initial positions', a.position()===0 && b.position()===0);
    for(let i=0;i<60;i++) a.step();
    record('first advanced', near(a.position(),1));
    record('second unchanged', b.position()===0);
    for(let i=0;i<60;i++) b.step();
    record('second advanced', near(b.position(),2));
    a.dispose(); owned.delete(a);
    a.dispose();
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
const common = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  types: [],
  strict: true,
  skipLibCheck: false,
  verbatimModuleSyntax: true,
};
function compile(path, privateContext, outDir = 'bridge') {
  const options = {
    ...common,
    lib: privateContext
      ? ['lib.es2022.d.ts', 'lib.esnext.disposable.d.ts', 'lib.dom.d.ts']
      : ['lib.es2022.d.ts'],
    ...(privateContext
      ? { declaration: true, noEmitOnError: true, outDir: join(scratch, outDir) }
      : { noEmit: true }),
  };
  const source = join(scratch, path);
  const program = ts.createProgram([source], options);
  const diagnostics = ts.getPreEmitDiagnostics(program).map((d) => ({
    code: d.code,
    message: ts.flattenDiagnosticMessageText(d.messageText, ' '),
    file: d.file ? relative(scratch, d.file.fileName) : null,
  }));
  const files = program.getSourceFiles().map((file) => file.fileName.replaceAll('\\', '/'));
  const platform = files.filter((file) => /lib\.(?:dom|webworker)|@types\/node\//i.test(file));
  const vendor = files.filter((file) => file.includes('/node_modules/' + name + '/'));
  return { program, source, diagnostics, files, platform, vendor };
}

// Independent AST audit: exact import and no direct platform global symbols,
// including access through globalThis. Only source authored in this fixture is audited.
function audit(result) {
  const source = result.program.getSourceFile(result.source);
  const checker = result.program.getTypeChecker();
  const issues = [];
  const denied = new Set([
    'globalThis',
    'window',
    'document',
    'navigator',
    'process',
    'require',
    'fetch',
    'WebAssembly',
    'Date',
    'performance',
    'crypto',
    'eval',
    'Function',
    'setTimeout',
    'setInterval',
  ]);
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (
        node.moduleSpecifier &&
        (!ts.isStringLiteral(node.moduleSpecifier) || node.moduleSpecifier.text !== name)
      )
        issues.push('IMPORT');
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
      issues.push('DYNAMIC_IMPORT');
    if (ts.isIdentifier(node)) {
      const symbol = checker.getSymbolAtLocation(node);
      const declarations = symbol?.getDeclarations() ?? [];
      if (
        denied.has(node.text) ||
        declarations.some((d) =>
          /lib\.(?:dom|webworker)|@types\/node\//i.test(d.getSourceFile().fileName),
        )
      )
        issues.push('PLATFORM:' + node.text);
    }
    ts.forEachChild(node, visit);
  }
  assert.ok(source);
  visit(source);
  return [...new Set(issues)];
}

function summarize(result) {
  return {
    errors: result.diagnostics.length,
    diagnostics: result.diagnostics.slice(0, 10),
    files: result.files.length,
    vendor: result.vendor.length,
    platform: result.platform.map((file) => file.split('/').at(-1)),
  };
}
function emitBridge(result) {
  assert.deepEqual(result.diagnostics, []);
  assert.equal(result.program.emit().emitSkipped, false);
}
function run(command, args) {
  const r = spawnSync(command, args, {
    cwd: scratch,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
  });
  assert.equal(r.error, undefined);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}

let browser;
let server;
try {
  assert.equal(process.version, 'v24.23.0');
  write(
    'package.json',
    JSON.stringify({
      name: 'rivet-ph01-boundary',
      version: '0.0.0',
      private: true,
      type: 'module',
      dependencies: { [name]: '0.21.0' },
    }),
  );
  const args = [
    '--registry=https://registry.npmjs.org',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--fetch-retries=1',
    '--fetch-timeout=30000',
  ];
  run('npm', ['install', '--package-lock-only', '--save-exact', ...args]);
  const lock = readFileSync(join(scratch, 'package-lock.json'));
  const packages = JSON.parse(lock).packages;
  assert.deepEqual(Object.keys(packages).sort(), ['', 'node_modules/' + name].sort());
  assert.equal(packages['node_modules/' + name].integrity, integrity);
  run('npm', ['ci', ...args]);
  assert.equal(hash(readFileSync(join(scratch, 'package-lock.json'))), hash(lock));
  assert.equal(
    hash(readFileSync(join(scratch, 'node_modules', name, 'dist/rapier.mjs'))),
    '02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0',
  );
  assert.equal(
    hash(readFileSync(join(scratch, 'node_modules', name, 'dist/rapier_wasm3d.d.ts'))),
    '2f6b7f3ed27b9d94695969a3592548e15dd3550f03031fd90b6badcbf5b1bd63',
  );
  emit('LOCK', { sha256: hash(lock), integrity });

  write('adapter.ts', sdkSource);
  const adapter = compile('adapter.ts', true);
  const auditIssues = audit(adapter);
  emit('PRIVATE', { ...summarize(adapter), auditIssues });
  assert.ok(adapter.vendor.length > 0);
  assert.deepEqual(auditIssues, []);
  emitBridge(adapter);
  const generated = readFileSync(join(scratch, 'bridge/adapter.d.ts'), 'utf8');
  assert.ok(!/import|RAPIER|reference|WebAssembly|RequestInfo/.test(generated));
  emit('OUTPUT', {
    source: hash(sdkSource),
    js: hash(readFileSync(join(scratch, 'bridge/adapter.js'))),
    declaration: hash(generated),
    text: generated,
  });
  write('consumer.ts', neutralSource);
  const consumer = compile('consumer.ts', false);
  emit('CONSUMER', summarize(consumer));
  assert.deepEqual(consumer.diagnostics, []);
  assert.deepEqual(consumer.platform, []);
  assert.deepEqual(consumer.vendor, []);
  assert.ok(consumer.files.some((file) => file.endsWith('/bridge/adapter.d.ts')));

  // Negative controls: one independently changed input per compile.
  write(
    'direct.ts',
    "import RAPIER from '@dimforge/rapier3d-compat'; export const bad = RAPIER.World;",
  );
  const direct = compile('direct.ts', false);
  assert.ok(direct.diagnostics.length > 0 && direct.vendor.length > 0);
  write(
    'leak.ts',
    sdkSource +
      '\nexport function leak(): RAPIER.World { return new RAPIER.World({x:0,y:0,z:0}); }\n',
  );
  const leaked = compile('leak.ts', true, 'leak-output');
  emitBridge(leaked);
  write(
    'leak-consumer.ts',
    "import {leak} from './leak-output/leak.js'; export const escaped = leak();",
  );
  const leakConsumer = compile('leak-consumer.ts', false);
  assert.ok(leakConsumer.diagnostics.length > 0 && leakConsumer.vendor.length > 0);
  write('dom.ts', sdkSource + '\nexport function badDom(): string { return document.title; }\n');
  const dom = compile('dom.ts', true, 'dom-output');
  assert.deepEqual(dom.diagnostics, []);
  const domIssues = audit(dom);
  assert.ok(domIssues.includes('PLATFORM:document'));
  write('bad-sdk.ts', sdkSource.replace('.setLinvel(velocity, 0, 0)', ".setLinvel('wrong', 0, 0)"));
  const badSdk = compile('bad-sdk.ts', true, 'bad-output');
  assert.ok(badSdk.diagnostics.some((d) => d.code === 2345));
  emit('NEGATIVE', {
    direct: summarize(direct),
    leak: summarize(leakConsumer),
    domIssues,
    badSdk: summarize(badSdk),
    passed: 4,
  });

  write('runtime.mjs', runtimeSource);
  write(
    'node-probe.mjs',
    "import {probe} from './runtime.mjs'; console.log(JSON.stringify(await probe()));",
  );
  const node = JSON.parse(run(process.execPath, ['node-probe.mjs']).trim().split('\n').at(-1));
  assert.equal(node.status, 'PASS');
  emit('NODE', node);
  write(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  write('browser.mjs', "import {probe} from './runtime.mjs'; window.result=await probe();");
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    build: { target: 'esnext', outDir: 'web', emptyOutDir: false },
  });
  const dir = join(scratch, 'web');
  const routes = new Map([['/', join(dir, 'index.html')]]);
  for (const file of readdirSync(join(dir, 'assets')))
    routes.set('/assets/' + file, join(dir, 'assets', file));
  server = createServer((req, res) => {
    const file = routes.get(req.url);
    if (!file) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'content-type': file.endsWith('.html') ? 'text/html' : 'text/javascript',
    });
    res.end(readFileSync(file));
  });
  await new Promise((ok, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ok);
  });
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  const external = [];
  const address = 'http://127.0.0.1:' + server.address().port;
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
  assert.equal(web.status, 'PASS');
  assert.deepEqual(web.checks, node.checks);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  emit('BROWSER', { browser: browser.version(), result: web, errors, external });
  emit('DISPOSITION', { status: 'PASS', scope: 'PRIVATE_COMPILER_BOUNDARY_EXPERIMENT_ONLY' });
} catch (error) {
  emit('DISPOSITION', { status: 'FAIL', error: String(error) });
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
  emit('CLEANUP', { scratchRemoved: true });
}
