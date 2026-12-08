// PH01.1 isolated exact-package experiment. No production dependency admission.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const here = dirname(fileURLToPath(import.meta.url));
const name = '@dimforge/rapier3d-compat';
const version = '0.21.0';
const exact = name + '@' + version;
const scratch = mkdtempSync(join(tmpdir(), 'rivet-ph01-'));
const registry = 'https://registry.npmjs.org';
const npmArgs = [
  '--registry=' + registry,
  '--ignore-scripts',
  '--no-audit',
  '--no-fund',
  '--fetch-retries=1',
  '--fetch-timeout=30000',
];
let server;
let browser;
let failure;
const hash = (bytes, algorithm = 'sha256', encoding = 'hex') =>
  createHash(algorithm).update(bytes).digest(encoding);
const emit = (label, value) => console.log('PH01_' + label + ' ' + JSON.stringify(value));

function run(label, command, args, allowFailure = false) {
  const result = spawnSync(command, args, {
    cwd: scratch,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
  emit('EXEC', {
    label,
    exit: result.status,
    signal: result.signal,
    error: result.error ? String(result.error) : null,
    stderr: result.stderr?.slice(-5000),
  });
  if (!allowFailure) {
    assert.equal(result.error, undefined);
    assert.equal(result.signal, null);
    assert.equal(result.status, 0, label);
  }
  return result;
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      assert.ok(!entry.isSymbolicLink(), 'Unexpected package symlink');
      if (entry.isDirectory()) return walk(path);
      assert.ok(entry.isFile(), 'Unexpected special package entry');
      return [path];
    });
}

try {
  assert.equal(process.version, 'v24.23.0');
  writeFileSync(
    join(scratch, 'package.json'),
    JSON.stringify({
      name: 'rivet-ph01-experiment',
      version: '0.0.0',
      private: true,
      type: 'module',
      dependencies: { [name]: version },
    }),
  );
  const meta = JSON.parse(
    run('registry-exact', 'npm', ['view', exact, '--json', ...npmArgs]).stdout,
  );
  assert.equal(meta.version, version);
  assert.equal(meta.name, name);
  assert.equal(meta.license, 'Apache-2.0');
  assert.match(meta.dist.integrity, /^sha512-/);
  assert.ok(meta.dist.tarball.startsWith(registry + '/'));
  emit('REGISTRY', {
    name: meta.name,
    version: meta.version,
    license: meta.license,
    dist: meta.dist,
    dependencies: meta.dependencies ?? {},
    optionalDependencies: meta.optionalDependencies ?? {},
    peerDependencies: meta.peerDependencies ?? {},
    repository: meta.repository,
    gitHead: meta.gitHead ?? null,
  });
  const pack = JSON.parse(run('pack-exact', 'npm', ['pack', exact, '--json', ...npmArgs]).stdout);
  assert.equal(pack.length, 1);
  assert.equal(pack[0].version, version);
  const archive = readFileSync(join(scratch, basename(pack[0].filename)));
  const integrity = 'sha512-' + hash(archive, 'sha512', 'base64');
  assert.equal(integrity, meta.dist.integrity);
  assert.equal(pack[0].integrity, integrity);
  emit('ARCHIVE', {
    bytes: archive.length,
    sha256: hash(archive),
    integrity,
    entries: pack[0].files.length,
  });
  run('scratch-lock', 'npm', ['install', '--package-lock-only', '--save-exact', ...npmArgs]);
  const lockBytes = readFileSync(join(scratch, 'package-lock.json'));
  const lock = JSON.parse(lockBytes.toString('utf8'));
  const locked = lock.packages['node_modules/' + name];
  assert.equal(locked.version, version);
  assert.equal(locked.integrity, integrity);
  assert.equal(locked.resolved, meta.dist.tarball);
  assert.deepEqual(Object.keys(lock.packages).sort(), ['', 'node_modules/' + name].sort());
  emit('LOCK', {
    sha256: hash(lockBytes),
    packages: lock.packages,
    lockfileVersion: lock.lockfileVersion,
  });
  run('scratch-ci', 'npm', ['ci', ...npmArgs]);
  assert.equal(hash(readFileSync(join(scratch, 'package-lock.json'))), hash(lockBytes));
  const pkgRoot = join(scratch, 'node_modules', name);
  const pkg = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf8'));
  assert.equal(pkg.version, version);
  assert.equal(pkg.license, 'Apache-2.0');
  emit('MANIFEST', {
    name: pkg.name,
    version: pkg.version,
    license: pkg.license,
    main: pkg.main,
    module: pkg.module,
    types: pkg.types,
    exports: pkg.exports,
    dependencies: pkg.dependencies ?? {},
    scripts: pkg.scripts ?? {},
  });
  const paths = walk(pkgRoot);
  const wasm = [];
  const notices = [];
  const declarationPaths = [];
  const entries = [];
  for (const path of paths) {
    const bytes = readFileSync(path);
    const rel = relative(pkgRoot, path).replaceAll('\\', '/');
    if (/license|notice|copying/i.test(basename(path))) {
      notices.push({
        path: rel,
        sha256: hash(bytes),
        bytes: bytes.length,
        prefix: bytes.toString('utf8').slice(0, 180),
      });
    }
    if (rel.endsWith('.d.ts')) declarationPaths.push(rel);
    if (/\.(?:mjs|cjs|js|wasm)$/.test(rel)) {
      entries.push({ path: rel, sha256: hash(bytes), bytes: bytes.length });
      if (rel.endsWith('.wasm')) wasm.push({ path: rel, sha256: hash(bytes), bytes: bytes.length });
      else {
        for (const match of bytes.toString('utf8').matchAll(/AGFzbQ[A-Za-z0-9+/=]{100,}/g)) {
          const decoded = Buffer.from(match[0], 'base64');
          if (decoded.subarray(0, 4).equals(Buffer.from([0, 97, 115, 109]))) {
            wasm.push({ path: rel, embedded: true, sha256: hash(decoded), bytes: decoded.length });
          }
        }
      }
    }
  }
  emit('INVENTORY', {
    files: paths.length,
    entries,
    notices,
    declarations: declarationPaths,
    wasm,
  });
  assert.ok(
    notices.some((entry) => /apache/i.test(entry.prefix)),
    'Apache license file not observed',
  );
  assert.ok(wasm.length > 0, 'WASM artifact bytes not identified');

  const source =
    'import RAPIER from "' +
    name +
    '";\nexport async function prepare() { await RAPIER.init(); return new RAPIER.World({x:0,y:0,z:0}); }\n';
  writeFileSync(join(scratch, 'typeProbe.ts'), source);
  writeFileSync(
    join(scratch, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        lib: ['ES2022'],
        types: [],
        strict: true,
        noEmit: true,
        skipLibCheck: false,
        verbatimModuleSyntax: true,
      },
      files: ['typeProbe.ts'],
    }),
  );
  const tsc = join(root, 'node_modules/typescript/bin/tsc');
  const types = run(
    'es-only-types',
    process.execPath,
    [tsc, '-p', 'tsconfig.json', '--pretty', 'false', '--listFiles'],
    true,
  );
  function reportTypes(result, profile) {
    const lines = result.stdout.split('\n').filter(Boolean);
    const diagnostics = lines.filter((line) => /error TS/.test(line));
    const files = lines
      .filter((line) => line.endsWith('.d.ts'))
      .map((line) => line.replaceAll(scratch, '<scratch>').replaceAll(root, '<root>'));
    const external = files.filter(
      (line) =>
        !line.startsWith('<root>node_modules/typescript/lib/') &&
        !line.startsWith('<root>/node_modules/typescript/lib/') &&
        !line.startsWith('<scratch>/node_modules/' + name + '/'),
    );
    const platform = files.filter((line) => /lib\.(?:dom|webworker)|@types\/node\//i.test(line));
    emit('DECLARATIONS', {
      profile,
      exit: result.status,
      diagnosticCount: diagnostics.length,
      diagnosticCodes: [...new Set(diagnostics.map((line) => line.match(/error TS\d+/)?.[0]))],
      diagnostics: diagnostics.slice(0, 40),
      files,
      external,
      platform,
    });
    return { diagnostics, external, platform };
  }
  const baselineTypes = reportTypes(types, 'ES2022');
  const disposable = run(
    'es-disposable-types',
    process.execPath,
    [
      tsc,
      '-p',
      'tsconfig.json',
      '--pretty',
      'false',
      '--listFiles',
      '--lib',
      'ES2022,ESNext.Disposable',
    ],
    true,
  );
  const admittedTypes = reportTypes(disposable, 'ES2022+ESNext.Disposable');
  emit(
    'DECLARATION_HASHES',
    declarationPaths.map((path) => ({
      path,
      sha256: hash(readFileSync(join(pkgRoot, path))),
    })),
  );

  copyFileSync(join(here, 'ph01NativeProbe.mjs'), join(scratch, 'probe.mjs'));
  writeFileSync(
    join(scratch, 'node-probe.mjs'),
    'import * as sdk from "' +
      name +
      '";\nimport {runNativeProbe} from "./probe.mjs";\nconst result=await runNativeProbe(sdk);\nconsole.log("PH01_NATIVE_NODE "+JSON.stringify(result));\nif(result.status!=="PASS")process.exitCode=1;\n',
  );
  const node = run('native-node', process.execPath, ['node-probe.mjs'], true);
  const line = node.stdout.split('\n').find((entry) => entry.startsWith('PH01_NATIVE_NODE '));
  if (line) console.log(line);
  else emit('NATIVE_NODE_MISSING', { stdout: node.stdout.slice(-2000) });

  writeFileSync(
    join(scratch, 'index.html'),
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser-probe.mjs"></script>',
  );
  writeFileSync(
    join(scratch, 'browser-probe.mjs'),
    'import * as sdk from "' +
      name +
      '";\nimport {runNativeProbe} from "./probe.mjs";\nwindow.ph01Result=await runNativeProbe(sdk);\n',
  );
  // Bundler target supports module top-level await in the pinned Chromium.
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    build: { target: 'esnext', outDir: 'dist', sourcemap: false, emptyOutDir: false },
  });
  const dist = join(scratch, 'dist');
  const outputs = walk(dist);
  const routes = new Map(
    outputs.map((path) => ['/' + relative(dist, path).replaceAll('\\', '/'), path]),
  );
  routes.set('/', join(dist, 'index.html'));
  emit(
    'BROWSER_BUILD',
    outputs.map((path) => ({
      path: relative(dist, path),
      bytes: statSync(path).size,
      sha256: hash(readFileSync(path)),
    })),
  );
  server = createServer((req, res) => {
    const path = routes.get(req.url);
    if (!path) {
      res.writeHead(404);
      res.end();
      return;
    }
    const type = path.endsWith('.html')
      ? 'text/html'
      : path.endsWith('.wasm')
        ? 'application/wasm'
        : 'text/javascript';
    res.writeHead(200, { 'content-type': type });
    res.end(readFileSync(path));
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
  await page.waitForFunction(() => window.ph01Result !== undefined, undefined, { timeout: 30000 });
  const result = await page.evaluate(() => window.ph01Result);
  emit('NATIVE_BROWSER', {
    browser: browser.version(),
    crossOriginIsolated: await page.evaluate(() => window.crossOriginIsolated),
    result,
    errors,
    externalRequests: external,
  });
  assert.equal(node.status, 0, 'Node native experiment failed');
  assert.equal(result.status, 'PASS', 'Browser native experiment failed');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.equal(types.status, 2, 'Expected observed ES2022 incompatibility');
  assert.ok(baselineTypes.diagnostics.length > 0);
  assert.equal(disposable.status, 0, 'Narrow disposable declaration closure failed');
  assert.deepEqual(admittedTypes.external, []);
  assert.deepEqual(admittedTypes.platform, []);
  emit('DISPOSITION', { status: 'PASS', scope: 'PH01.1_ARTIFACT_AND_NARROW_TYPE_CANDIDATE_ONLY' });
} catch (error) {
  failure = error;
  emit('DISPOSITION', { status: 'BLOCKED_OR_FAIL', error: String(error) });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
  emit('CLEANUP', { scratchRemoved: !existsSync(scratch) });
}
if (failure) process.exitCode = 1;
