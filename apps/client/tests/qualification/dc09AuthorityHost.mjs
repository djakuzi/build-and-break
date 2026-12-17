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
const expectedIds = Array.from({ length: 137 }, (_, i) => 'A' + String(i + 1).padStart(3, '0'));
// Frozen literal names at authoring time, not runtime discovery from the subject.
const expectedNames = [
  'Fixed catalog copied frozen',
  'invalid scope or canonical ref',
  'unknown stream no allocation',
  'grant requires active owner proof',
  'grant neutral no submit/deadline',
  'one active stream cap',
  'four approved record cap',
  'independent participant instances',
  'First accepted active deadline',
  'unchanged refresh no submit',
  'changed level submits once',
  'dependent pending forces submit',
  'rejection no renew',
  'unknown submit fences custody',
  'receipt1000 dispatch1030 deadline1250',
  'receipt1100 dispatch1199 deadline1350',
  'Freshness equality100 reject',
  'prior deadline equality expires',
  'duplicate revision no renew',
  'older revision no renew',
  'old receipt after last qualifying rejected',
  'fractional99.5ms fresh',
  'future receipt denied',
  'equal monotonic sample valid',
  'Bad or backwards clock fence',
  'counter max/no wrap',
  'stale scope/rebind denial',
  'explicit release fence',
  'expiry wake without tick',
  'late same ref cannot reopen',
  'old duplicate release evidence-only',
  'new grant exact neutral/no pending',
  'Six ordinary positions full',
  'two release reserve positions',
  'ninth total denied',
  'no release leapfrog',
  'fence cancels only unsubmitted',
  'accepted/unknown preserved',
  'aggregate refresh20/40Hz',
  'no opportunity catch-up burst',
  'High-water reserve before call',
  'ordinal gap retires lower',
  'jump32 accepted',
  'jump33 fence',
  'duplicate exact no call',
  'conflicting nonce fault',
  'conflicting semantic/context fault',
  'malformed/unauthorized no allocation',
  'Retired detail unknown',
  'above high-water read-only',
  'active-only status',
  'wrong owner/ref denied',
  'rebind retains high-water',
  'new run denies old scope',
  'maximum ordinal no wrap',
  'reentrant duplicate no second call',
  'Pending32 saturation',
  'terminal128 oldest eviction',
  'terminal119999/120000 age',
  'pending never age-evicted',
  'payload64KiB boundary',
  'metadata/detail2048 boundary',
  'receipt reserve failure no effect',
  'immutable copied evidence',
  'Dispatch249ms eligible',
  'dispatch250ms expires',
  'accepted not externally expired',
  'unknown call retains possible accepted',
  'actual scoped correlation required',
  'lost result status no replay',
  'postcommit delivery fault fact retained',
  'stale terminal epoch preserved',
  'Observer queued unknown terminal',
  'late admission no downgrade',
  'contradictory terminal fault',
  'unsolicited result no allocation',
  'observation10s deadline',
  'retry1s then2s bound',
  'rate2/s burst2',
  'suspect route no retry',
  'Odd creator first',
  'even guest first',
  'alternate causal heads',
  'blocked head no successor bypass',
  'cutoff late arrival excluded',
  'ordinary count cap',
  'weighted work cap',
  'release separate cap',
  'Aggregate caps no borrowing',
  'denial counts attempt',
  'failed call counts attempt',
  'head examination16 limit',
  'required release blocked HOLD',
  'accepted order unchanged',
  'unsubmitted expiry explicit',
  'unknown submit stops scheduling',
  'Neutral no conflict eligible',
  'neutral accepted activation HOLD',
  'active accepted release HOLD',
  'unavailable empty list HOLD',
  'exact revoked proof eligible',
  'stale boundary stamp HOLD',
  'unknown pending custody HOLD',
  'ordinary valid active eligible',
  'Activate zero baseline',
  'pump10 zero',
  'pump20 one',
  'pump50 three',
  'pump100 four retain debt',
  'same-time next pump two',
  'delta101 interrupt',
  'prospective debt>100 interrupt',
  'Exact dt and adjacent below/above',
  'invalid clock no step',
  'stale generation no ports',
  'expiry no due tick',
  'expiry between due ticks',
  'post-admission proof invalidation',
  'ingress late same pump excluded',
  'rejected/faulted/throw no consumption',
  'Confirmed tick postcommit fault charged once',
  'duplicate/skipped/unsafe tick fault',
  'nested pump and stop in call',
  'N1/2/4 one logical step',
  'dispose and no auto resume',
  'property lease/revision seed93101',
  'property ledger replay seed93102',
  'property accumulator seed93103',
  'discrete renewal cannot prove submission',
  'held renewal remains valid',
  'release no-submit disposition remains valid',
  'expired retirement rejects renewal evidence',
  'committed correlation cannot be allocated again',
  'retired correlation cannot be allocated again',
  'decreasing distinct correlation cannot be allocated',
  'correlation gaps and route rotation remain valid',
  'equal correlations across participants remain distinct',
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
    scope: 'DC09_QUALIFICATION_ONLY_MATCH_AUTHORITY',
    casesPerEnvironment: 137,
    total: 274,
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
