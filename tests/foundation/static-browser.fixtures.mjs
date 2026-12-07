// F05.4: execute the real static artifact in Chromium, not jsdom or a dev server.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import { inspectStaticArtifact } from './static-artifact.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f05-browser-')));
const out = join(sandbox, 'dist'),
  prefix = '/build-and-break/',
  cases = [];
const sha = (data) => createHash('sha256').update(data).digest('hex');
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F05_BROWSER_CASE ' + JSON.stringify(cases.at(-1)));
}
function build() {
  rmSync(out, { recursive: true, force: true });
  const r = spawnSync(
    process.execPath,
    [
      join(root, 'node_modules/vite/bin/vite.js'),
      'build',
      '--config',
      join(sandbox, 'apps/client/vite.config.ts'),
    ],
    { cwd: sandbox, encoding: 'utf8', timeout: 120000, maxBuffer: 8 * 1024 * 1024 },
  );
  if (r.error || r.signal || r.status === null) throw Error('build execution failure');
  console.log(
    'F05_BROWSER_BUILD ' + JSON.stringify({ status: r.status, output: r.stdout + r.stderr }),
  );
  assert.equal(r.status, 0);
  const a = inspectStaticArtifact(out);
  assert.equal(a.status, 'STATIC_ARTIFACT_SCOPE_PASS', JSON.stringify(a.issues));
  return a;
}
let server, browser, context, negativeContext, origin;
let manifest = new Map(),
  mode = 'clean';
function setArtifact(a) {
  manifest = new Map(a.files.map((f) => [prefix + f.path, f]));
  manifest.set(prefix, manifest.get(prefix + 'index.html'));
}
function observe(page) {
  const errors = [],
    failed = [],
    responses = [],
    external = [],
    consoleErrors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) =>
    failed.push({ path: new URL(r.url()).pathname, error: r.failure()?.errorText }),
  );
  page.on('request', (r) => {
    if (new URL(r.url()).origin !== origin) external.push(r.url());
  });
  page.on('response', (r) =>
    responses.push({
      path: new URL(r.url()).pathname,
      status: r.status(),
      mime: r.headers()['content-type'],
    }),
  );
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  return { errors, failed, responses, external, consoleErrors };
}
async function mounted(page) {
  await page
    .getByRole('heading', { name: 'Rivet Paradox', exact: true })
    .waitFor({ state: 'visible', timeout: 10000 });
  return {
    title: await page.title(),
    heading: await page.locator('#app h1').textContent(),
    body: await page.locator('#app p').textContent(),
    mounted: (await page.locator('#app').getAttribute('data-v-app')) !== null,
  };
}
try {
  for (const p of ['tsconfig.base.json', 'apps/client', 'package.json']) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const clean = build();
  setArtifact(clean);
  console.log('F05_BROWSER_ARTIFACT ' + JSON.stringify(clean));
  const js = clean.files.find((f) => f.path.endsWith('.js'));
  assert.ok(js);
  server = createServer((req, res) => {
    const f = manifest.get((req.url ?? '').split('?')[0]);
    if (req.method !== 'GET' || !f || (mode === 'missing-js' && f.path.endsWith('.js'))) {
      res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.end('Not served');
      return;
    }
    const data = readFileSync(join(out, f.path));
    if (sha(data) !== f.sha256) {
      res.writeHead(500);
      res.end('Artifact changed');
      return;
    }
    res.writeHead(200, {
      'Content-Type': f.path.endsWith('.js')
        ? 'text/javascript; charset=utf-8'
        : 'text/html; charset=utf-8',
      'Cache-Control':
        f.path.endsWith('.js') && mode === 'clean'
          ? 'public, max-age=31536000, immutable'
          : 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', ok);
  });
  origin = 'http://127.0.0.1:' + server.address().port;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    console.log('F05_BROWSER_DISPOSITION BLOCKED: Chromium launch failed: ' + String(e));
    throw e;
  }
  console.log(
    'F05_BROWSER_ENV ' +
      JSON.stringify({
        browser: 'chromium',
        version: browser.version(),
        executable: chromium.executablePath(),
      }),
  );
  context = await browser.newContext({ serviceWorkers: 'block' });
  // Block external network without routing local requests (routing disables cache).
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  );
  // Playwright routing disables HTTP cache. The cold/warm control below proves
  // repeat navigation in the same context, not a browser cache hit.
  const page = await context.newPage(),
    obs = observe(page);
  const first = await page.goto(origin + prefix, { waitUntil: 'load', timeout: 15000 });
  check('cold-http', first?.status(), 200);
  const expected = {
    title: 'Rivet Paradox',
    heading: 'Rivet Paradox',
    body: 'Project Foundation',
    mounted: true,
  };
  check('cold-vue-mounted', await mounted(page), expected);
  check(
    'cold-script-response',
    obs.responses.some(
      (r) =>
        r.path === prefix + js.path && r.status === 200 && r.mime?.startsWith('text/javascript'),
    ),
    true,
  );
  check('cold-page-errors', obs.errors, []);
  check('cold-request-failures', obs.failed, []);
  check('cold-console-errors', obs.consoleErrors, []);
  check('cold-external-requests', obs.external, []);
  check('cold-project-url', new URL(page.url()).pathname, prefix);
  const reload = await page.reload({ waitUntil: 'load', timeout: 15000 });
  check('repeat-http', reload?.status(), 200);
  check('repeat-vue-mounted', await mounted(page), expected);
  check('repeat-one-mount', await page.locator('#app main').count(), 1);
  check('repeat-page-errors', obs.errors, []);
  check('repeat-request-failures', obs.failed, []);
  check('repeat-external-requests', obs.external, []);
  check('artifact-unchanged', inspectStaticArtifact(out), clean);
  console.log('F05_BROWSER_POSITIVE ' + JSON.stringify(obs));
  await context.close();
  context = null;

  // Negative control: an actual HTML document loads, but its JS is absent.
  // A new context prevents a previously loaded script from masking the fault.
  mode = 'missing-js';
  negativeContext = await browser.newContext({ serviceWorkers: 'block' });
  await negativeContext.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  );
  const broken = await negativeContext.newPage(),
    neg = observe(broken);
  const bad = await broken.goto(origin + prefix, { waitUntil: 'load', timeout: 15000 });
  check('missing-js-html-still-200', bad?.status(), 200);
  check(
    'missing-js-resource-404',
    neg.responses.some((r) => r.path === prefix + js.path && r.status === 404),
    true,
  );
  check('missing-js-no-mount', await broken.locator('#app h1').count(), 0);
  check('missing-js-no-vue-marker', await broken.locator('#app').getAttribute('data-v-app'), null);
  console.log('F05_BROWSER_NEGATIVE ' + JSON.stringify(neg));
  await negativeContext.close();
  negativeContext = null;
  mode = 'clean';
  context = await browser.newContext({ serviceWorkers: 'block' });
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  );
  const recovered = await context.newPage(),
    rec = observe(recovered);
  await recovered.goto(origin + prefix, { waitUntil: 'load', timeout: 15000 });
  check('recovery-vue-mounted', await mounted(recovered), expected);
  check('recovery-page-errors', rec.errors, []);
  check('recovery-external-requests', rec.external, []);
} finally {
  await negativeContext?.close();
  await context?.close();
  await browser?.close();
  if (server)
    await new Promise((ok, fail) => {
      server.close((e) => (e ? fail(e) : ok()));
      server.closeAllConnections();
    });
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F05_BROWSER_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'REAL_CHROMIUM_STATIC_BOOTSTRAP',
      cacheHit: 'NOT_TESTED_ROUTING_DISABLED_CACHE',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'browser fixture failure',
);
