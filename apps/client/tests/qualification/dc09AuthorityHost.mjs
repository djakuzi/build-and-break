// DC09 Match Authority: exact private production closure and dual-runtime qualification.
// Fixed nine leased leaves; no live Game adapter, native effects or transport claim.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc09-match-authority-')));
const emit = (label, data) =>
  console.log('DC09_MATCH_AUTHORITY_' + label + ' ' + JSON.stringify(data));
const suite = 'apps/client/tests/qualification/dc09Authority.mjs';
// Exact nine leased production roots and closure, not wildcard discovery.
const roots = [
  'apps/client/src/match/authority/commands/commandLedger.types.ts',
  'apps/client/src/match/authority/commands/createCommandLedger.ts',
  'apps/client/src/match/authority/commands/scheduleCommandBatch.ts',
  'apps/client/src/match/authority/input/createInputLeaseController.ts',
  'apps/client/src/match/authority/input/evaluateInputSafety.ts',
  'apps/client/src/match/authority/input/inputLease.types.ts',
  'apps/client/src/match/runner/accumulator.ts',
  'apps/client/src/match/runner/runner.types.ts',
  'apps/client/src/match/runner/simulationRunner.ts',
];
const expectedClosure = [...roots];
const expectedIds = Array.from({ length: 128 }, (_, i) => 'A' + String(i + 1).padStart(3, '0'));
// Frozen literal names at authoring time, not runtime discovery from the subject.
const expectedNames = [
  'Fixed catalog copied frozen',
  'Invalid scope or canonical ref',
  'Unknown stream no allocation',
  'Grant requires active owner proof',
  'Grant neutral no submit or deadline',
  'One active stream cap',
  'Four approved record cap',
  'Independent participant instances',
  'First accepted active deadline',
  'Unchanged refresh no submit',
  'Changed level submits once',
  'Dependent pending forces submit',
  'Rejection no renew',
  'Unknown submit fences custody',
  'Receipt1000 dispatch1030 deadline1250',
  'Receipt1100 dispatch1199 deadline1350',
  'Freshness equality100 reject',
  'Prior deadline equality expires',
  'Duplicate revision no renew',
  'Older revision no renew',
  'Old receipt after last qualifying rejected',
  'Fractional99.5ms fresh',
  'Future receipt denied',
  'Equal monotonic sample valid',
  'Bad or backwards clock fence',
  'Counter max no wrap',
  'Stale scope rebind denial',
  'Explicit release fence',
  'Expiry wake without tick',
  'Late same ref cannot reopen',
  'Old duplicate release evidence only',
  'New grant exact neutral no pending',
  'Six ordinary positions full',
  'Two release reserve positions',
  'Ninth total denied',
  'No release leapfrog',
  'Fence cancels only unsubmitted',
  'Accepted and unknown preserved',
  'Aggregate refresh20/40Hz',
  'No opportunity catch-up burst',
  'High-water reserve before call',
  'Ordinal gap retires lower',
  'Jump32 accepted',
  'Jump33 fence',
  'Duplicate exact no call',
  'Conflicting nonce fault',
  'Conflicting semantic/context fault',
  'Malformed/unauthorized no allocation',
  'Retired detail unknown',
  'Above high-water read-only',
  'Active-only status',
  'Wrong owner/ref denied',
  'Rebind retains high-water',
  'New run denies old scope',
  'Maximum ordinal no wrap',
  'Reentrant duplicate no second call',
  'Pending32 saturation',
  'Terminal128 oldest eviction',
  'Terminal119999/120000 age',
  'Pending never age-evicted',
  'Payload64KiB boundary',
  'Metadata/detail2048 boundary',
  'Receipt reserve failure no effect',
  'Immutable copied evidence',
  'Dispatch249ms eligible',
  'Dispatch250ms expires',
  'Accepted not externally expired',
  'Unknown call retains possible accepted',
  'Actual scoped correlation required',
  'Lost result status no replay',
  'Postcommit delivery fault fact retained',
  'Stale terminal epoch preserved',
  'Observer queued unknown terminal',
  'Late admission no downgrade',
  'Contradictory terminal fault',
  'Unsolicited result no allocation',
  'Observation10s deadline',
  'Retry1s then2s bound',
  'Rate2/s burst2',
  'Suspect route no retry',
  'Odd creator first',
  'Even guest first',
  'Alternate causal heads',
  'Blocked head no successor bypass',
  'Cutoff late arrival excluded',
  'Ordinary count cap',
  'Weighted work cap',
  'Release separate cap',
  'Aggregate caps no borrowing',
  'Denial counts attempt',
  'Failed call counts attempt',
  'Head examination16 limit',
  'Required release blocked HOLD',
  'Accepted order unchanged',
  'Unsubmitted expiry explicit',
  'Unknown submit stops scheduling',
  'Neutral no conflict eligible',
  'Neutral accepted activation HOLD',
  'Active accepted release HOLD',
  'Unavailable empty list HOLD',
  'Exact revoked proof eligible',
  'Stale boundary stamp HOLD',
  'Unknown pending custody HOLD',
  'Ordinary valid active eligible',
  'Activate zero baseline',
  'Pump10 zero',
  'Pump20 one',
  'Pump50 three',
  'Pump100 four retain debt',
  'Same-time next pump two',
  'Delta101 interrupt',
  'Prospective debt>100 interrupt',
  'Exact dt and adjacent below/above',
  'Invalid clock no step',
  'Stale generation no ports',
  'Expiry no due tick',
  'Expiry between due ticks',
  'Post-admission proof invalidation',
  'Ingress late same pump excluded',
  'Rejected/faulted/throw no consumption',
  'Confirmed tick postcommit fault charged once',
  'Duplicate/skipped/unsafe tick fault',
  'Nested pump and stop in call',
  'N1/2/4 one logical step',
  'Dispose and no auto resume',
  'Property lease/revision seed93101',
  'Property ledger replay seed93102',
  'Property accumulator seed93103',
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
  assert.deepEqual(result.cases.map((c) => c.name), expectedNames);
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
  assert.deepEqual(parsed.options.lib, ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts']);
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
    scope: 'DC09_QUALIFICATION_ONLY_MATCH_AUTHORITY',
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
