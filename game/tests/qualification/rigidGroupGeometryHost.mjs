// Rigid group geometry: exact ES-only closure and dual-runtime evidence.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-rigid-group-geometry-')));
const emit = (label, data) =>
  console.log('RIGID_GROUP_GEOMETRY_' + label + ' ' + JSON.stringify(data));
const suite = 'game/tests/qualification/rigidGroupGeometry.mjs';
const definitions = 'game/src/definitions/';
const leaves = [
  'identity/definitionRef.types.ts',
  'identity/validateDefinitionId.ts',
  'materials/material.types.ts',
  'geometry/geometry.types.ts',
  'parts/partDefinition.types.ts',
  'connections/connectionDefinition.types.ts',
  'validation/validateDefinition.ts',
  'catalog/catalog.types.ts',
  'catalog/createCatalog.ts',
  'parts/resolvePartDefinition.ts',
];
const permissionLeaves = [
  'game/src/modes/rules/modePermission.types.ts',
  'game/src/modes/rules/resolveModePermission.ts',
  'game/src/participants/participant/participant.types.ts',
  'game/src/participants/participant/participantRegistry.ts',
  'game/src/participants/permissions/permission.types.ts',
  'game/src/participants/permissions/evaluatePermission.ts',
];
const commandLeaves = [
  'game/src/commands/intents/constructionCommand.types.ts',
  'game/src/commands/validateConstructionPose.ts',
  'game/src/commands/validateCommand.ts',
  'game/src/commands/constructionPrecheck.types.ts',
  'game/src/commands/precheckConstructionCommand.ts',
];
const planLeaves = [
  'game/src/construction/assemblies/prepareRigidGroupGeometry.ts',
  'game/src/construction/operations/createRigidConstructionDraft.ts',
  'game/src/world/identity/entityIdAllocator.ts',
  'game/src/construction/operations/prepareRigidConstructionPlan.ts',
  'game/src/construction/assemblies/rigidGroupRegistry.ts',
  'game/src/construction/assemblies/rigidGroupId.ts',
  ...[
    'structuralGraph.types.ts',
    'validateStructuralGraph.ts',
    'structuralGraph.ts',
    'graphChange.types.ts',
    'prepareGraphChange.ts',
    'findAffectedParts.ts',
    'buildArticulatedGraph.ts',
  ].map((name) => 'game/src/construction/graph/' + name),
  'game/src/modes/resources/account/resourceAccount.types.ts',
  'game/src/modes/resources/account/resourceAccountRegistry.ts',
  'game/src/modes/resources/cost/resourceCost.types.ts',
  'game/src/modes/resources/cost/resolveOperationCost.ts',
  'game/src/modes/resources/operations/resourcePlan.types.ts',
  'game/src/modes/resources/operations/prepareResourcePlan.ts',
];
const roots = [
  'game/src/construction/assemblies/prepareRigidGroupGeometry.ts',
  'game/src/construction/operations/createRigidConstructionDraft.ts',
  definitions + 'catalog/createCatalog.ts',
  'game/src/modes/rules/resolveModePermission.ts',
  'game/src/participants/participant/participantRegistry.ts',
  'game/src/participants/permissions/evaluatePermission.ts',
  'game/src/modes/resources/account/resourceAccountRegistry.ts',
];
const expectedClosure = [
  ...commandLeaves,
  ...permissionLeaves,
  ...leaves.map((leaf) => definitions + leaf),
  ...planLeaves,
].sort();
const expectedIds = Array.from({ length: 18 }, (_, i) => 'G' + String(i + 1).padStart(2, '0'));
const verify = (result) => {
  assert.equal(result.status, 'PASS');
  assert.deepEqual(
    result.cases.map((c) => c.id),
    expectedIds,
  );
  assert.ok(result.cases.every((c) => c.pass === true));
  assert.deepEqual(result.failures, []);
};
let server;
let browser;
let page;
let disposition;
try {
  assert.equal(process.versions.node, '24.23.0');
  assert.equal(ts.version, '6.0.3');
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
    scope: 'RIGID_GROUP_GEOMETRY_ONLY',
    casesPerEnvironment: 18,
    total: 36,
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
