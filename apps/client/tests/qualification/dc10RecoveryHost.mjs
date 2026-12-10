// DC10 Match Recovery: exact private production closure and dual-runtime qualification.
// Five DC10 and nine DC09 leased leaves; no live Game adapter, native effects or transport claim.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc10-match-recovery-')));
const emit = (label, data) =>
  console.log('DC10_MATCH_RECOVERY_' + label + ' ' + JSON.stringify(data));
const suite = 'apps/client/tests/qualification/dc10Recovery.mjs';
// Exact fourteen leased production roots and closure, not wildcard discovery.
const roots = [
  'apps/client/src/match/authority/commands/commandLedger.types.ts',
  'apps/client/src/match/authority/commands/createCommandLedger.ts',
  'apps/client/src/match/authority/commands/scheduleCommandBatch.ts',
  'apps/client/src/match/authority/input/createInputLeaseController.ts',
  'apps/client/src/match/authority/input/evaluateInputSafety.ts',
  'apps/client/src/match/authority/input/inputLease.types.ts',
  'apps/client/src/match/lifecycle/endSharedRun.ts',
  'apps/client/src/match/lifecycle/interruptSharedRun.ts',
  'apps/client/src/match/lifecycle/resumeMatch.ts',
  'apps/client/src/match/runner/accumulator.ts',
  'apps/client/src/match/runner/runner.types.ts',
  'apps/client/src/match/runner/simulationRunner.ts',
  'apps/client/src/match/session/recovery/createRecoveryController.ts',
  'apps/client/src/match/session/recovery/recovery.types.ts',
];
const expectedClosure = [...roots];
const expectedIds = Array.from({ length: 128 }, (_, i) => 'R' + String(i + 1).padStart(3, '0'));
// Frozen literal names at authoring time, not runtime discovery from the subject.
const expectedNames = [
  'Idle stop fences both routes',
  'Busy stop latched not interrupted',
  'Busy commit retained once',
  'Busy precommit fault no tick',
  'Postcommit delivery fault preserves tick',
  'Stale stop generation denied',
  'Duplicate stop no owner call',
  'Reentrant end dominates recovery',
  'First route fence fault still fences other',
  'Runner fence failure blocks continuation',
  'Neutral complete custody conditional',
  'Neutral pending activation impossible end',
  'Active queued release impossible end',
  'Missing proof supported hold',
  'Unknown Full integrity end',
  'Guest silence not authority stop',
  'Explicit leave no invented winner',
  'Committed result takes precedence',
  'Coherent no committed result',
  'Unavailable result unknown',
  'Unknown cannot downgrade committed',
  'Conflicting terminal evidence retains first',
  'Wrong scope end rejected',
  'End receipt immutable copy',
  'Duplicate end idempotent',
  'End seals before notification callback',
  'Ineligible route no notification',
  'Offer failure does not block disposal',
  'Notification1999 eligible',
  'Notification2000 expires',
  'Earlier owner limit clips notification',
  'No remote ACK needed',
  'Cleanup ordered dependency trace',
  'Cleanup requested before callback',
  'Pending cleanup not actual release',
  'Cleanup fault independent releases continue',
  'Unsafe dependency release blocked',
  'Duplicate disposal no second call',
  'Close deadline separate from notice',
  'Late cleanup isolated from new generation',
  'Original Run and Full identity required',
  'Wrong seat or agreement denied',
  'Terminal Run cannot recover',
  'Same route continuity preserves sequence',
  'Open route with sequence gap denied',
  'Old child4999 eligible',
  'Old child5000 retires only route',
  'Parent179999 versus180000',
  'Parent clipped acquisition deadline',
  'Q phase equality expiry',
  'Backward or foreign clock fault',
  'Duplicate incident no reset',
  'Rolling third incident denied',
  'Rolling window equality releases slot',
  'Replacement attempt cap two',
  'Cooldown1999 versus2000',
  'Quarantined old resource blocks acquire',
  'Same route no replacement attempt',
  'Distinct endpoint and old fence required',
  'Wrong Q identity or stage denied',
  'Precommit abort preserves old fence',
  'Proposed generation not published',
  'Commit rotates once and resets sequence',
  'Generation exhaustion no wrap',
  'Duplicate accept same immutable receipt',
  'Conflicting accept faults',
  'R denied before committed observation',
  'Stale observed receipt denied',
  'Lost commit exact status only',
  'Retry1000 then2000 bounded',
  'Postcommit endpoint loss ends',
  'Indeterminate commit never retried',
  'Accepted FIFO exact order retained',
  'Unknown custody not replayed',
  'Ledger high-water survives binding change',
  'Sender ordinal max reconciliation',
  'Forward gap32 allowed',
  'Forward gap33 blocked',
  'Exhausted high-water blocked',
  'Old generation denied before status',
  'Both scoped state tuples exact',
  'Wrong recipient state ACK denied',
  'Stale publication ordinal denied',
  'Wrong stopped tick or epoch denied',
  'Recovery context unavailable',
  'Full only apply receipt valid',
  'Delta pin missing blocks readiness',
  'Delta exact generation digest required',
  'Apply alone not consumer ready',
  'Ordinal contradiction blocks prepared',
  'One prepared cannot arm',
  'Both prepared arm eligible',
  'Wrong arm tuple denied',
  'Early observed before offer denied',
  'Duplicate observation not second slot',
  'Conflicting observation faults',
  'Partial arm no activation',
  'One observed no activation',
  'Both observed final recheck',
  'Refresh deadline equality blocks',
  'Arm deadline clipped by parent',
  'Safety changes after prepared',
  'Boundary changes before activation',
  'Scope revoked before activation',
  'Exclusive activation once unchanged tick',
  'Activation requires zero debt',
  'Wrong fresh generation denied',
  'Unknown activation no retry',
  'Reentrant end during activation',
  'Postcallback safety recheck fails',
  'No preactivation step or submit',
  'No elapsed catchup after activation',
  'Status denied throughout preactive phases',
  'Current active retained status only',
  'Postgate context before eligible lease',
  'Ineligible direct control no lease',
  'Fresh neutral lease revision zero',
  'Old context or lease denied',
  'Cached repeat and mask no fresh press',
  'New observed press eligible',
  'Host local and Guest symmetric gates',
  'Same route and replacement barrier parity',
  'Late old callback no activation',
  'Terminal transition prevents future grant',
  'Property deadline model seed10301',
  'Property custody ordinal model seed10302',
  'Property barrier order model seed10303',
  'Property cleanup once model seed10304',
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
    scope: 'DC10_QUALIFICATION_ONLY_MATCH_RECOVERY',
    casesPerEnvironment: 128,
    total: 256,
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
