// DC09 Game FIFO: actual owner-local closure and dual-runtime qualification.
// Frozen 14 roots / 40 source leaves inherited from the qualified DC08 host.
// No actual native effects or safe next tick established.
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
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc09-game-fifo-')));
const emit = (label, data) => console.log('DC09_GAME_FIFO_' + label + ' ' + JSON.stringify(data));
const suite = 'game/tests/qualification/dc09LeaseFifo.mjs';
// Frozen expected inventory: union of DC02 discrete, DC03 held, contextual
// construction and nine DC04 leaves; no validateBindingContextProbe or public Game.
const roots = [
  'game/src/commands/admission/admission.types.ts',
  'game/src/commands/admission/normalizeAdmission.ts',
  'game/src/commands/admission/pendingQueue.ts',
  'game/src/events/candidateEvent.types.ts',
  'game/src/events/prepareCandidateEvents.ts',
  'game/src/events/scopedSubscriptions.ts',
  'game/src/game/candidateExecution.types.ts',
  'game/src/game/executeCandidateBatch.ts',
  'game/src/game/createCandidateExecution.ts',
  'game/src/definitions/catalog/createCatalog.ts',
  'game/src/modes/rules/resolveModePermission.ts',
  'game/src/participants/participant/participantRegistry.ts',
  'game/src/participants/permissions/evaluatePermission.ts',
  'game/src/participants/control/controlRegistry.ts',
];
const expectedClosure = [
  'game/src/commands/admission/admission.types.ts',
  'game/src/commands/admission/normalizeAdmission.ts',
  'game/src/commands/admission/pendingQueue.ts',
  'game/src/commands/commandContext.types.ts',
  'game/src/commands/constructionPrecheck.types.ts',
  'game/src/commands/createCommandContext.ts',
  'game/src/commands/intents/constructionCommand.types.ts',
  'game/src/commands/intents/controlCommand.types.ts',
  'game/src/commands/precheckConstructionCommand.ts',
  'game/src/commands/precheckContextualConstructionCommand.ts',
  'game/src/commands/precheckHeldCommand.ts',
  'game/src/commands/validateCommand.ts',
  'game/src/commands/validateConstructionPose.ts',
  'game/src/definitions/catalog/catalog.types.ts',
  'game/src/definitions/catalog/createCatalog.ts',
  'game/src/definitions/connections/connectionDefinition.types.ts',
  'game/src/definitions/geometry/geometry.types.ts',
  'game/src/definitions/identity/definitionRef.types.ts',
  'game/src/definitions/identity/validateDefinitionId.ts',
  'game/src/definitions/materials/material.types.ts',
  'game/src/definitions/parts/partDefinition.types.ts',
  'game/src/definitions/parts/resolvePartDefinition.ts',
  'game/src/definitions/validation/validateDefinition.ts',
  'game/src/events/candidateEvent.types.ts',
  'game/src/events/prepareCandidateEvents.ts',
  'game/src/events/scopedSubscriptions.ts',
  'game/src/game/candidateExecution.types.ts',
  'game/src/game/createCandidateExecution.ts',
  'game/src/game/executeCandidateBatch.ts',
  'game/src/modes/rules/modePermission.types.ts',
  'game/src/modes/rules/resolveModePermission.ts',
  'game/src/participants/control/controlBinding.types.ts',
  'game/src/participants/control/controlRegistry.ts',
  'game/src/participants/control/controlState.types.ts',
  'game/src/participants/control/heldControl.ts',
  'game/src/participants/control/validateHeldLevel.ts',
  'game/src/participants/participant/participant.types.ts',
  'game/src/participants/participant/participantRegistry.ts',
  'game/src/participants/permissions/evaluatePermission.ts',
  'game/src/participants/permissions/permission.types.ts',
];
const expectedIds = Array.from({ length: 32 }, (_, i) => 'F' + String(i + 1).padStart(3, '0'));
// Frozen literal names at authoring time, not runtime discovery from the subject.
const expectedNames = [
  'Neutral accepted activation HOLD',
  'active accepted release HOLD',
  'repeated observation unchanged',
  'active then release normal candidate',
  'release then active normal candidate',
  'remove21 before release changes eligibility',
  'release before remove21 final unavailable',
  'earlier removal does not rewrite retained active level',
  'Boundary revoke old activation',
  'boundary revoke old release',
  'boundary rebind old active/release',
  'other actor continues after revoke',
  'stale release cannot affect replacement',
  'unrelated owner sentinel preserved',
  'unavailable not neutral',
  'old sampled proof stale after new accepted entry',
  'Normal saturation with neutral reserve',
  'reserve saturated rejected release',
  'coast setHeldLevel ordinary budget',
  'interleaved two actors FIFO',
  'pause with accepted active',
  'pause with accepted release',
  'paused new admission denied',
  'no hidden resume or step',
  'Pure prepare not committed proof',
  'actual permitted commit retires once',
  'scoped terminal result exact order',
  'precommit owner throw no terminal',
  'malformed owner transition faults',
  'postcommit observer throw retains completion',
  'observer reentrant mutation denied',
  'immutable roots and independent instances',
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
  ]) {
    const manifest = JSON.parse(
      readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8'),
    );
    assert.equal(manifest.version, version);
  }
  for (const path of ['game', 'package.json', 'tsconfig.base.json'])
    cpSync(join(root, path), join(scratch, path), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  const configPath = join(scratch, 'game/tsconfig.json');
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
  assert.deepEqual(parsed.options.lib, ['lib.es2022.d.ts']);
  assert.deepEqual(parsed.options.types, []);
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
      /lib\.(?:dom|webworker|scripthost)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(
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
    scope: 'DC09_OWNER_LOCAL_FIFO',
    casesPerEnvironment: 32,
    total: 64,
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
