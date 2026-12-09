// DC06 Complete Leaf: strict actual owner-local source closure and dual-runtime qualification.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-dc06-complete-leaf-')));
const emit = (label, data) =>
  console.log('DC06_COMPLETE_LEAF_' + label + ' ' + JSON.stringify(data));
const suite = 'game/tests/qualification/dc06CompleteLeaf.mjs';
// Frozen exact inventory: 14 existing DC02 leaves plus seven DC06 leaves.
const roots = [
  'game/src/blueprints/portable/portableBlueprint.types.ts',
  'game/src/blueprints/portable/portableBlueprintData.ts',
  'game/src/blueprints/portable/validatePortableBlueprint.ts',
  'game/src/modes/configuration/publicConfiguration.types.ts',
  'game/src/modes/configuration/preparePublicConfiguration.ts',
  'game/src/modes/results/modeOutcome.types.ts',
  'game/src/modes/results/prepareScopedModeOutcome.ts',
  'game/src/definitions/catalog/createCatalog.ts',
  'game/src/participants/participant/participantRegistry.ts',
];
const expectedClosure = [
  'game/src/blueprints/portable/portableBlueprint.types.ts',
  'game/src/blueprints/portable/portableBlueprintData.ts',
  'game/src/blueprints/portable/validatePortableBlueprint.ts',
  'game/src/commands/intents/constructionCommand.types.ts',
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
  'game/src/modes/configuration/preparePublicConfiguration.ts',
  'game/src/modes/configuration/publicConfiguration.types.ts',
  'game/src/modes/results/modeOutcome.types.ts',
  'game/src/modes/results/prepareScopedModeOutcome.ts',
  'game/src/participants/participant/participant.types.ts',
  'game/src/participants/participant/participantRegistry.ts',
];
const expectedIds = Array.from({ length: 144 }, (_, i) => 'L' + String(i + 1).padStart(3, '0'));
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
      /lib\.(?:dom|webworker)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(f.fileName),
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
  await page.goto(address + '/');
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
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
    scope: 'DC06_OWNER_LOCAL_COMPLETE_LEAF',
    casesPerEnvironment: 144,
    total: 288,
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
