// DC11 Match: exact private source closure and isolated dual-runtime qualification.
// Conditional models do not qualify a live transport, Game adapter or physical release.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc11-match-input-faults-')));
const emit = (label, data) =>
  console.log('DC11_MATCH_INPUT_FAULTS_' + label + ' ' + JSON.stringify(data));
const suite = 'apps/client/tests/qualification/dc11InputFaults.mjs';
// Exact union of the DC10 Match and DC07 Core/protocol source closures.
const roots = [
  'apps/client/src/core/lib/json/parseBoundedJson.ts',
  'apps/client/src/core/lib/json/preflightJson.ts',
  'apps/client/src/core/lib/json/scanJsonTokens.ts',
  'apps/client/src/core/lib/json/validateUtf8.ts',
  'apps/client/src/match/authority/commands/commandLedger.types.ts',
  'apps/client/src/match/authority/commands/createCommandLedger.ts',
  'apps/client/src/match/authority/commands/scheduleCommandBatch.ts',
  'apps/client/src/match/authority/input/createInputLeaseController.ts',
  'apps/client/src/match/authority/input/evaluateInputSafety.ts',
  'apps/client/src/match/authority/input/inputLease.types.ts',
  'apps/client/src/match/lifecycle/endSharedRun.ts',
  'apps/client/src/match/lifecycle/interruptSharedRun.ts',
  'apps/client/src/match/lifecycle/resumeMatch.ts',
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
  'apps/client/src/match/runner/accumulator.ts',
  'apps/client/src/match/runner/runner.types.ts',
  'apps/client/src/match/runner/simulationRunner.ts',
  'apps/client/src/match/session/recovery/createRecoveryController.ts',
  'apps/client/src/match/session/recovery/recovery.types.ts',
];
const expectedClosure = [...roots];
const expectedIds = Array.from({ length: 96 }, (_, i) => 'M' + String(i + 1).padStart(3, '0'));
// Names frozen in DC11.4 independently of the executable register.
const expectedNames = [
  'Host local deferred receipt no submit',
  'Remote model deferred receipt no submit',
  'Same eligible boundary semantic parity',
  'Role swapped endpoint parity',
  'Odd tick first configured seat',
  'Even tick second configured seat',
  'Per seat causal FIFO',
  'Later arrival waits next cutoff',
  'Missing peer no artificial wait',
  'Host bypass absent',
  'Wrong endpoint no semantic call',
  'Claimed actor mismatch denied',
  'Stale route generation denied',
  'Stale action context denied',
  'Inactive route denied',
  'Sequence gap fences continuity',
  'Duplicate envelope no second admission',
  'Owned envelope copy immutable',
  'Malformed extra field denied',
  'Reentrant pump no nested call',
  'Ordinary budget symmetric',
  'Release cannot overtake causal head',
  'Required release hold before step',
  'Known deferred versus unknown admission',
  'Ledger port exact semantic args',
  'Lease port exact semantic args',
  'Unknown submit no retry',
  'Postcommit delivery retains known fact',
  'Actual status request codec parity',
  'Actual status unknown codec parity',
  'Actual status preactive denied',
  'Actual input reservations remain disabled',
  'Grant revision zero not commit',
  'First revision must be one',
  'Later revision gap not cumulative',
  'Stale received marker not admitted',
  'Accepted marker not committed',
  'Exact FIFO head commit required',
  'Wrong correlation no commit',
  'Wrong binding no commit',
  'Wrong owner boundary no commit',
  'Exact commit original revision',
  'Execution rejected not neutral',
  'Equivalent refresh no new admission',
  'Equivalent refresh no new commit',
  'Release acceptance not neutral proof',
  'Revocation fence not neutral proof',
  'Old lease cannot reactivate',
  'Missing later observation retains commit',
  'Foreign scope marker isolated',
  'Discrete receipt capacity before submit',
  'Discrete unknown admission retains custody',
  'Duplicate status no owner submit',
  'Retired detail not retry permission',
  'Accepted custody survives fence',
  'Mandatory evidence distinct from ledger eviction',
  'Outbound ordinary bytes exact cap',
  'Outbound ordinary count exact cap',
  'Ingress ordinary bytes exact cap',
  'Ingress ordinary count exact cap',
  'Outbound mandatory reserve inside total',
  'Ingress mandatory reserve inside total',
  'Mandatory may use spare ordinary capacity',
  'Mandatory total cap never exceeded',
  'Atomic byte and count reservation',
  'Unknown size reserve maximum',
  'Validated size shrink once',
  'Declared oversize denied before copy',
  'Untrusted priority cannot borrow reserve',
  'Mandatory grant nonreplaceable',
  'Mandatory revoke nonreplaceable',
  'Required release outcome nonreplaceable',
  'Optional unsent approved coalescing',
  'Assigned sequence no replacement',
  'Unresolved offer retains charge',
  'Timeout not actual release',
  'Exact settlement releases once',
  'Mandatory saturation faults before effect',
  'Posteffect pressure preserves known result',
  'Aggregate reserve shared across roles',
  'Held receipt age99 versus100',
  'Discrete receipt age249 versus250',
  'Lease deadline249 versus250',
  'Delayed dispatch no deadline extension',
  'Mandatory age249 versus250 escalation',
  'Backward clock denied',
  'Foreign clock generation denied',
  'Nonfinite clock denied',
  'Missing observation latency unknown',
  'Late observation not guaranteed release',
  'Unsynchronized clock subtraction denied',
  'Attempt denominator includes unknown',
  'Property route FIFO seed10401',
  'Property receipt capacity seed10402',
  'Property observation model seed10403',
  'Property lease time seed10404',
];
const verify = (result) => {
  assert.deepEqual(Object.keys(result).sort(), ['cases', 'failures']);
  assert.ok(Array.isArray(result.cases));
  assert.ok(Array.isArray(result.failures));
  for (const item of result.cases)
    assert.deepEqual(Object.keys(item).sort(), ['id', 'name', 'pass']);
  assert.deepEqual(
    result.cases.map((c) => c.id),
    expectedIds,
  );
  assert.ok(result.cases.every((c) => c.pass === true));
  assert.deepEqual(result.failures, []);
  assert.equal(new Set(result.cases.map((c) => c.name)).size, expectedIds.length);
  assert.ok(result.cases.every((c) => typeof c.name === 'string' && c.name.length > 0));
  assert.deepEqual(
    result.cases.map((c) => c.name),
    expectedNames,
  );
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
  await page.goto(address + '/', { timeout: 30000 });
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
  assert.equal(await page.evaluate(() => window.crossOriginIsolated), true);
  let evaluationTimer;
  let web;
  try {
    web = await Promise.race([
      page.evaluate(() => window.result),
      new Promise((_, reject) => {
        evaluationTimer = setTimeout(() => reject(new Error('result evaluation timeout')), 30000);
      }),
    ]);
  } finally {
    clearTimeout(evaluationTimer);
  }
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
    scope: 'DC11_QUALIFICATION_ONLY_MATCH_INPUT_FAULTS',
    casesPerEnvironment: 96,
    total: 192,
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
