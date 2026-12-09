// DC07 Strict Thin Codec: actual Client leaf closure and isolated dual-runtime qualification.
import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const root = realpathSync(fileURLToPath(new URL('../../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc07-strict-thin-')));
const emit = (label, data) => console.log('DC07_STRICT_THIN_' + label + ' ' + JSON.stringify(data));
const suite = 'apps/client/tests/qualification/dc07StrictThinCodec.mjs';
// All 14 leased Client production leaves; no other nondeclaration source.
const roots = [
  'apps/client/src/core/lib/json/parseBoundedJson.ts',
  'apps/client/src/core/lib/json/preflightJson.ts',
  'apps/client/src/core/lib/json/scanJsonTokens.ts',
  'apps/client/src/core/lib/json/validateUtf8.ts',
  'apps/client/src/match/protocol/codec/decodeFrame.ts',
  'apps/client/src/match/protocol/codec/decodeFrameHeader.ts',
  'apps/client/src/match/protocol/codec/encodeFrame.ts',
  'apps/client/src/match/protocol/codec/frame.types.ts',
  'apps/client/src/match/protocol/contracts/commandResult.types.ts',
  'apps/client/src/match/protocol/registry/createEnabledRegistry.ts',
  'apps/client/src/match/protocol/registry/messageDescriptor.types.ts',
  'apps/client/src/match/protocol/registry/messageIds.const.ts',
  'apps/client/src/match/protocol/schemas/commandResult.schema.ts',
  'apps/client/src/match/protocol/validation/validateProtocolMessage.ts',
];
const expectedClosure = [...roots];
const expectedIds = Array.from({ length: 176 }, (_, i) => 'C' + String(i + 1).padStart(3, '0'));
const verify = (result) => {
  assert.deepEqual(Object.keys(result).sort(), ['cases', 'failures', 'status']);
  assert.equal(result.status, 'PASS');
  assert.deepEqual(
    result.cases.map((c) => c.id),
    expectedIds,
  );
  assert.ok(result.cases.every((c) => c.pass === true));
  for (const item of result.cases)
    assert.deepEqual(Object.keys(item).sort(), ['id', 'name', 'pass']);
  assert.deepEqual(result.failures, []);
  assert.equal(new Set(result.cases.map((c) => c.name)).size, expectedIds.length);
  assert.ok(result.cases.every((c) => typeof c.name === 'string' && c.name.length > 0));
};
let server;
let browser;
let page;
let disposition;
try {
  assert.equal(process.versions.node, '24.23.0');
  assert.equal(ts.version, '6.0.3');
  for (const [name, version] of [
    ['vite', '8.4.1'],
    ['@playwright/test', '1.65.2'],
    ['fast-check', '4.10.2'],
  ]) {
    const manifest = JSON.parse(
      readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8'),
    );
    assert.equal(manifest.version, version);
  }
  // cpSync requires the parent of the copied Client directory.
  mkdirSync(join(scratch, 'apps'), { recursive: true });
  for (const path of ['apps/client', 'package.json', 'tsconfig.base.json'])
    cpSync(join(root, path), join(scratch, path), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  const configPath = join(scratch, 'apps/client/tsconfig.app.json');
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  assert.equal(config.error, undefined);
  const parsed = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    dirname(configPath),
    undefined,
    configPath,
  );
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.options.lib, [
    'lib.es2022.d.ts',
    'lib.dom.d.ts',
    'lib.dom.iterable.d.ts',
  ]);
  assert.deepEqual(parsed.options.types, ['vite/client']);
  assert.equal(parsed.options.strict, true);
  assert.equal(parsed.options.noUncheckedIndexedAccess, true);
  assert.equal(parsed.options.exactOptionalPropertyTypes, true);
  assert.equal(parsed.options.skipLibCheck, false);
  const program = ts.createProgram(
    roots.map((leaf) => join(scratch, leaf)),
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
  const files = program.getSourceFiles();
  const actual = files
    .filter((f) => !f.isDeclarationFile)
    .map((f) => f.fileName.replace(scratch + '/', ''))
    .sort();
  const platform = files
    .filter((f) =>
      /(?:\/(?:game|engine)\/src\/|\/@types\/node\/|\/@dimforge\/|\/(?:vue|@vue|fast-check|@playwright)\/|lib\.webworker)/.test(
        f.fileName,
      ),
    )
    .map((f) => f.fileName);
  emit('TYPES', { diagnostics, platform, actual });
  assert.deepEqual(diagnostics, []);
  assert.deepEqual(platform, []);
  assert.deepEqual(actual, expectedClosure);

  writeFileSync(join(scratch, 'node-entry.mjs'), "export {run} from './" + suite + "';");
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    build: {
      ssr: join(scratch, 'node-entry.mjs'),
      outDir: 'node',
      emptyOutDir: false,
      target: 'node24',
      rollupOptions: { output: { entryFileNames: 'consumer.mjs' } },
    },
  });
  const node = await import(pathToFileURL(join(scratch, 'node/consumer.mjs')).href).then((m) =>
    m.run(),
  );
  emit('NODE', node);

  writeFileSync(
    join(scratch, 'index.html'),
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  writeFileSync(
    join(scratch, 'browser.mjs'),
    "import {run} from './" + suite + "';window.result=run();",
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
  const requests = [];
  const unexpected = [];
  server = createServer((req, res) => {
    requests.push(req.url);
    const path = routes.get(req.url);
    if (!path) {
      // Chromium may request a favicon even in a minimal HTML document.
      if (req.url === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      unexpected.push(req.url);
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, {
      'cross-origin-opener-policy': 'same-origin',
      'cross-origin-embedder-policy': 'require-corp',
      'content-type': path.endsWith('.html') ? 'text/html' : 'text/javascript',
    });
    res.end(readFileSync(path));
  });
  await new Promise((ok, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ok);
  });
  const address = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ headless: true });
  assert.equal(browser.version(), '159.0.8154.6');
  page = await browser.newPage();
  const errors = [];
  const external = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(address + '/')) return route.continue();
    external.push(url);
    return route.abort();
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(address + '/');
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
  assert.equal(await page.evaluate(() => window.crossOriginIsolated), true);
  const web = await page.evaluate(() => window.result);
  emit('BROWSER', {
    browser: browser.version(),
    result: web,
    errors,
    external,
    unexpected,
    requests,
  });
  verify(node);
  verify(web);
  assert.deepEqual(node, web);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(unexpected, []);
  disposition = {
    status: 'PASS',
    scope: 'DC07_QUALIFICATION_ONLY_STRICT_THIN_CODEC',
    casesPerEnvironment: 176,
    total: 352,
  };
} finally {
  try {
    try {
      if (page) await page.close();
    } finally {
      if (browser) await browser.close();
    }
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
emit('DISPOSITION', disposition);
