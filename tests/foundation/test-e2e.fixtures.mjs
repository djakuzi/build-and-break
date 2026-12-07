// Real Playwright Test runner. Default: positive suite; --qualify adds negative controls.
// All output, test report and deliberate faults stay in a disposable local copy.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { inspectStaticArtifact } from './static-artifact.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f06-e2e-')));
const out = join(sandbox, 'dist'),
  prefix = '/build-and-break/',
  cases = [];
const reportPath = join(sandbox, 'test-results', 'foundation-e2e.json');
const qualify = process.argv.includes('--qualify');
let server,
  origin,
  mode = 'clean',
  manifest;
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F06_E2E_CASE ' + JSON.stringify(cases.at(-1)));
}
const sha = (data) => createHash('sha256').update(data).digest('hex');
function run(bin, args) {
  const r = spawnSync(process.execPath, [join(root, 'node_modules', bin), ...args], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
  });
  if (r.error || r.signal || r.status === null)
    throw Error('tool execution ' + String(r.error ?? r.signal));
  console.log(
    'F06_E2E_TOOL ' + JSON.stringify({ bin, args, status: r.status, output: r.stdout + r.stderr }),
  );
  return r.status;
}
async function testRun(args = [], overrides = {}) {
  rmSync(reportPath, { force: true });
  // Async child process is essential: the parent's HTTP server must remain live.
  const result = await new Promise((ok, fail) => {
    const child = spawn(
      process.execPath,
      [
        join(root, 'node_modules/@playwright/test/cli.js'),
        'test',
        '--config',
        join(sandbox, 'playwright.config.ts'),
        ...args,
      ],
      {
        cwd: sandbox,
        env: { ...process.env, RIVET_E2E_ORIGIN: origin, NO_COLOR: '1', CI: '1', ...overrides },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let output = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), 120000);
    const collect = (chunk) => {
      output += chunk.toString();
      if (output.length > 8 * 1024 * 1024) child.kill('SIGKILL');
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.once('error', (e) => {
      clearTimeout(timer);
      fail(e);
    });
    child.once('close', (status, signal) => {
      clearTimeout(timer);
      if (signal || status === null) fail(Error('Playwright runner interrupted ' + signal));
      else ok({ status, output });
    });
  });
  const report = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, 'utf8')) : null;
  console.log(
    'F06_E2E_RUN ' +
      JSON.stringify({
        args,
        status: result.status,
        stats: report?.stats ?? null,
        output: result.output,
      }),
  );
  return { ...result, stats: report?.stats ?? null };
}
const passed = (r) =>
  r.status === 0 &&
  r.stats?.expected === 2 &&
  r.stats?.unexpected === 0 &&
  r.stats?.flaky === 0 &&
  r.stats?.skipped === 0;
try {
  for (const p of [
    'tsconfig.base.json',
    'tsconfig.node.json',
    'apps/client',
    'package.json',
    'playwright.config.ts',
    'tests/e2e',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  // Typecheck both the real Playwright configuration and specs; keep the
  // general Node tools context ES-only. Inspect actual compiler input closure.
  const list = (config) => {
    const r = spawnSync(
      process.execPath,
      [
        join(root, 'node_modules/typescript/bin/tsc'),
        '-p',
        config,
        '--listFilesOnly',
        '--pretty',
        'false',
      ],
      { cwd: sandbox, encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 },
    );
    if (r.error || r.signal || r.status !== 0)
      throw Error('compiler input enumeration failed: ' + (r.stdout ?? '') + (r.stderr ?? ''));
    return r.stdout
      .split(/\r?\n/)
      .filter(Boolean)
      .map((p) => p.replaceAll('\\', '/'));
  };
  check(
    'e2e-typecheck',
    run('typescript/bin/tsc', ['-p', 'tests/e2e/tsconfig.test.json', '--pretty', 'false']),
    0,
  );
  check(
    'node-tooling-typecheck',
    run('typescript/bin/tsc', ['-p', 'tsconfig.node.json', '--pretty', 'false']),
    0,
  );
  const toolInputs = list('tsconfig.node.json'),
    browserInputs = list('tests/e2e/tsconfig.test.json');
  check(
    'node-no-playwright-config',
    !toolInputs.some((p) => p.endsWith('/playwright.config.ts')),
    true,
  );
  check(
    'node-no-playwright-declarations',
    !toolInputs.some((p) => /\/node_modules\/(?:playwright(?:-core)?|@playwright)\//.test(p)),
    true,
  );
  check(
    'node-no-dom-libs',
    !toolInputs.some((p) => /\/lib\.dom(?:\.[a-z]+)?\.d\.ts$/.test(p)),
    true,
  );
  check(
    'e2e-config-included',
    browserInputs.some((p) => p.endsWith('/playwright.config.ts')),
    true,
  );
  check(
    'e2e-spec-included',
    browserInputs.some((p) => p.endsWith('/tests/e2e/bootstrap.spec.ts')),
    true,
  );
  check(
    'e2e-dom-libs',
    browserInputs.filter((p) => /\/lib\.dom(?:\.[a-z]+)?\.d\.ts$/.test(p)).length,
    2,
  );
  console.log(
    'F06_E2E_TYPE_INPUTS ' + JSON.stringify({ node: toolInputs.length, e2e: browserInputs.length }),
  );

  assert.equal(
    run('vite/bin/vite.js', ['build', '--config', join(sandbox, 'apps/client/vite.config.ts')]),
    0,
  );
  const artifact = inspectStaticArtifact(out);
  check('artifact-scan', artifact.status, 'STATIC_ARTIFACT_SCOPE_PASS');
  assert.equal(artifact.status, 'STATIC_ARTIFACT_SCOPE_PASS');
  manifest = new Map(artifact.files.map((f) => [prefix + f.path, f]));
  manifest.set(prefix, manifest.get(prefix + 'index.html'));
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
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', ok);
  });
  origin = 'http://127.0.0.1:' + server.address().port;
  const clean = await testRun();
  check('positive-runner-exit', clean.status, 0);
  check('positive-two-tests-no-skip', passed(clean), true);
  check('actual-browser-evidence', clean.output.includes('F06_E2E_BROWSER'), true);
  if (!passed(clean)) {
    if (/Executable doesn't exist|browserType\.launch|Missing dependencies/i.test(clean.output))
      console.log('F06_E2E_DISPOSITION BLOCKED_BROWSER');
    throw Error('required positive E2E suite did not pass');
  }
  if (qualify) {
    mode = 'missing-js';
    const broken = await testRun(['--grep', 'mounts the production shell']);
    check('actual-missing-js-nonzero', broken.status !== 0, true);
    check('actual-missing-js-unexpected', broken.stats?.unexpected, 1);
    check(
      'actual-missing-js-assertion',
      /toBeVisible/.test(broken.output) && /Rivet Paradox/.test(broken.output),
      true,
    );
    mode = 'clean';
    const empty = await testRun(['--grep', 'F06_NO_SUCH_TEST_QUALIFICATION']);
    check('empty-selection-nonzero', empty.status !== 0, true);
    check('empty-selection-diagnostic', /No tests found/i.test(empty.output), true);
    const unavailable = await testRun(['--grep', 'mounts the production shell'], {
      PLAYWRIGHT_BROWSERS_PATH: join(sandbox, 'no-browser-installation'),
    });
    check('missing-browser-nonzero', unavailable.status !== 0, true);
    check(
      'missing-browser-diagnostic',
      /Executable doesn't exist|browserType\.launch|install.*browser/i.test(unavailable.output),
      true,
    );
    check('missing-browser-not-pass', unavailable.stats?.expected === 0, true);
    console.log('F06_E2E_NEGATIVE_DISPOSITION BLOCKED_BROWSER_EXPECTED_CONTROL');
    const invalid = await testRun(['--list'], { RIVET_E2E_ORIGIN: 'https://example.invalid' });
    check(
      'nonlocal-origin-rejected',
      invalid.status !== 0 && invalid.output.includes('F06_E2E_LOCAL_ORIGIN_REQUIRED'),
      true,
    );
    check('recovery', passed(await testRun()), true);
  }
  check('artifact-unchanged', inspectStaticArtifact(out), artifact);
} finally {
  if (server)
    await new Promise((ok, fail) => {
      server.close((e) => (e ? fail(e) : ok()));
      server.closeAllConnections();
    });
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F06_E2E_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'REAL_PLAYWRIGHT_TEST_CHROMIUM',
      qualification: qualify,
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'E2E runner qualification failed',
);
