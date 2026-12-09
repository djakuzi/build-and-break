// DC08 Input: exact private production closure, dual-runtime parity, actual DOM and native lock evidence.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc08-input-')));
const emit = (label, data) =>
  console.log('DC08_CLIENT_INPUT_' + label + ' ' + JSON.stringify(data));
const suite = 'apps/client/tests/qualification/dc08Input.mjs';
// Exact 15 leased production leaves; do not discover or widen this inventory.
const roots = [
  'apps/client/src/core/input/actions/aggregateBindings.ts',
  'apps/client/src/core/input/contexts/bindings.ts',
  'apps/client/src/core/input/contexts/contexts.ts',
  'apps/client/src/core/input/contexts/sessions.ts',
  'apps/client/src/core/input/dom/availability.ts',
  'apps/client/src/core/input/input.ts',
  'apps/client/src/core/input/layers/layers.ts',
  'apps/client/src/core/input/lifecycle/browserSources.ts',
  'apps/client/src/core/input/sources/keyboard/keyboard.ts',
  'apps/client/src/core/input/sources/mouse/lockedMouse.ts',
  'apps/client/src/core/input/sources/pointer/pointer.ts',
  'apps/client/src/core/input/type.ts',
  'apps/client/src/core/platform/tool/input/adapters/browser.adapter.ts',
  'apps/client/src/core/platform/tool/input/helpers/pointerLock.helper.ts',
  'apps/client/src/core/platform/tool/input/type.ts',
];
const expectedClosure = [...roots];
const browserSuite = 'apps/client/tests/qualification/dc08InputBrowser.mjs';
const expectedIds = Array.from({ length: 112 }, (_, i) => 'I' + String(i + 1).padStart(3, '0'));
const domIds = Array.from({ length: 16 }, (_, i) => 'B' + String(i + 1).padStart(3, '0'));
const evidenceClasses = [
  'trusted-keyboard-real-dom',
  'synthetic-keyboard-real-dom',
  'trusted-repeat-real-dom',
  'trusted-editable-real-dom',
  'trusted-native-keyboard',
  'trusted-native-click',
  'synthetic-composition-real-dom',
  'real-focus-synthetic-keyboard',
  'synthetic-pointer-chord-real-dom',
  'trusted-pointer-compatibility',
  'synthetic-pointer-cancellation',
  'synthetic-blur-real-dom',
  'actual-dom-eligibility',
  'synthetic-cancelable-real-dom',
  'actual-visibility-and-injected-hidden',
  'actual-listeners-stale-callback-injection',
];
function verify(result, ids, dom = false) {
  assert.deepEqual(
    Object.keys(result).sort(),
    dom ? ['cases', 'evidence', 'failures'] : ['cases', 'failures'],
  );
  assert.ok(Array.isArray(result.cases));
  assert.deepEqual(
    result.cases.map((c) => c.id),
    ids,
  );
  for (const item of result.cases) {
    assert.deepEqual(Object.keys(item).sort(), ['id', 'name', 'pass']);
    assert.equal(item.pass, true, item.id);
    assert.ok(typeof item.name === 'string' && item.name.length > 0);
  }
  assert.deepEqual(result.failures, []);
  assert.equal(new Set(result.cases.map((c) => c.name)).size, ids.length);
  if (dom)
    assert.deepEqual(
      result.evidence,
      ids.map((id, i) => ({ id, classification: evidenceClasses[i] })),
    );
}
function verifyProbe(probe) {
  assert.deepEqual(Object.keys(probe).sort(), [
    'changes',
    'cleanupPending',
    'controllerDisposed',
    'errors',
    'finalElement',
    'gestures',
    'observedOwned',
    'reason',
    'requestSettlement',
    'requests',
    'status',
    'supported',
    'unsafe',
  ]);
  assert.ok(['PASS', 'BLOCKED'].includes(probe.status), 'native probe: ' + JSON.stringify(probe));
  assert.equal(probe.unsafe, false);
  assert.equal(probe.cleanupPending, false);
  assert.equal(probe.controllerDisposed, true);
  assert.equal(typeof probe.supported, 'boolean');
  for (const list of [probe.changes, probe.errors, probe.gestures, probe.requests])
    assert.ok(Array.isArray(list));
  for (const observation of [...probe.changes, ...probe.requests]) {
    assert.notEqual(observation.element, 'foreign');
    if (observation.route === 'captured') assert.equal(observation.element, 'target');
  }
  if (probe.status === 'PASS') {
    assert.equal(probe.reason, 'observedOwnedAcquisitionAndRelease');
    assert.equal(probe.supported, true);
    assert.deepEqual(probe.gestures, [{ trusted: true, type: 'click' }]);
    assert.equal(probe.requests.length, 1);
    assert.equal(probe.requests[0].accepted, true);
    assert.equal(probe.observedOwned, true);
    assert.ok(
      probe.changes.some((change) => change.element === 'target' && change.route === 'captured'),
    );
    assert.ok(
      probe.changes.some((change) => change.element === 'none' && change.route !== 'captured'),
    );
    assert.equal(probe.finalElement, 'none');
    assert.deepEqual(probe.errors, []);
  } else {
    assert.equal(probe.observedOwned, false);
    assert.ok(
      ![...probe.changes, ...probe.requests].some(
        (change) => change.element === 'target' || change.route === 'captured',
      ),
    );
    if (probe.reason === 'capabilityUnavailable') {
      assert.equal(probe.supported, false);
      assert.deepEqual(probe.gestures, []);
      assert.deepEqual(probe.requests, []);
      assert.ok(['none', 'unknown'].includes(probe.finalElement));
      assert.equal(probe.requestSettlement, 'notIssued');
    } else {
      assert.equal(probe.reason, 'environmentDenied');
      assert.equal(probe.supported, true);
      assert.deepEqual(probe.gestures, [{ trusted: true, type: 'click' }]);
      assert.equal(probe.requests.length, 1);
      assert.equal(probe.finalElement, 'none');
      assert.ok(
        probe.errors.length > 0 ||
          ['rejected', 'threw'].includes(probe.requestSettlement) ||
          (probe.requests[0].accepted === false && probe.requestSettlement === 'notIssued'),
      );
    }
  }
}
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
    "import {run} from './" +
      suite +
      "';" +
      "import {runBrowser,runNativeLockProbe} from './" +
      browserSuite +
      "';" +
      'window.dc08RunBrowser=()=>runBrowser(window.dc08Driver);' +
      'window.dc08RunNativeLockProbe=()=>runNativeLockProbe(window.dc08Driver);' +
      'window.result=await run();',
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
  page.setDefaultTimeout(10000);
  const keys = new Set(['w', 'Space']);
  const selectors = Object.freeze({
    surface: '#dc08-surface',
    button: '#dc08-button',
    editor: '#dc08-editor',
    nativeLock: '#dc08-native-lock',
  });
  const heldKeys = new Set();
  await page.exposeBinding('dc08Driver', async (source, action) => {
    assert.equal(source.page, page);
    assert.equal(source.frame, page.mainFrame());
    assert.ok(action !== null && typeof action === 'object');
    if (action.kind === 'keyDown' || action.kind === 'keyUp') {
      assert.deepEqual(Object.keys(action).sort(), ['key', 'kind']);
      assert.ok(keys.has(action.key), 'driver key not permitted');
      if (action.kind === 'keyDown') {
        heldKeys.add(action.key);
        await page.keyboard.down(action.key);
      } else {
        await page.keyboard.up(action.key);
        heldKeys.delete(action.key);
      }
    } else {
      assert.equal(action.kind, 'click');
      assert.deepEqual(Object.keys(action).sort(), ['kind', 'target']);
      assert.ok(Object.hasOwn(selectors, action.target), 'driver target not permitted');
      await page.locator(selectors[action.target]).click({ timeout: 10000 });
    }
  });
  await page.goto(address + '/', { timeout: 30000 });
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
  assert.equal(await page.evaluate(() => window.crossOriginIsolated), true);
  const web = await page.evaluate(() => window.result);
  // Common parity is independent of real browser driver actions.
  const boundedEvaluate = async (fn, ms) => {
    let timer;
    try {
      return await Promise.race([
        page.evaluate(fn),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error('browser qualification timeout')), ms);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  };
  const dom = await boundedEvaluate(() => window.dc08RunBrowser(), 90000);
  emit('DOM', dom);
  assert.equal(heldKeys.size, 0, 'driver retained keys');
  const nativeProbe = await boundedEvaluate(() => window.dc08RunNativeLockProbe(), 30000);
  emit('NATIVE_LOCK_PROBE', nativeProbe);
  emit('BROWSER', {
    browser: browser.version(),
    result: web,
    errors,
    external,
    unexpected,
    requests,
  });
  verify(node, expectedIds);
  verify(web, expectedIds);
  verify(dom, domIds, true);
  verifyProbe(nativeProbe);
  assert.deepEqual(node, web);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(unexpected, []);
  disposition = {
    status: 'PASS',
    scope: 'DC08_QUALIFICATION_ONLY_CLIENT_INPUT',
    casesPerEnvironment: 112,
    total: 224,
    browserOnly: 16,
    namedTotal: 240,
    nativeLock: nativeProbe.status,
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
      const cleanup = {
        scratchRemoved: !existsSync(scratch),
        serverListening: server?.listening ?? false,
        browserConnected: browser?.isConnected() ?? false,
      };
      emit('CLEANUP', cleanup);
      assert.deepEqual(cleanup, {
        scratchRemoved: true,
        serverListening: false,
        browserConnected: false,
      });
    }
  }
}
emit('DISPOSITION', disposition);
