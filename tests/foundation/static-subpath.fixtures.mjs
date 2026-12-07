// FT-A11: real production builds served at a strict loopback-only project prefix.
// Synthetic CSS/assets live only in a disposable copy, not the application tree.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f05-subpath-')));
const out = join(sandbox, 'dist'),
  prefix = '/build-and-break/',
  cases = [];
const sha = (b) => createHash('sha256').update(b).digest('hex');
const put = (p, s) => {
  mkdirSync(dirname(join(sandbox, p)), { recursive: true });
  writeFileSync(join(sandbox, p), s);
};
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F05_HTTP_CASE ' + JSON.stringify(cases.at(-1)));
}
function build(extra = []) {
  const args = ['build', '--config', join(sandbox, 'apps/client/vite.config.ts'), ...extra];
  const r = spawnSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), ...args], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
  });
  if (r.error || r.signal || r.status === null)
    throw Error('build execution ' + String(r.error ?? r.signal));
  console.log(
    'F05_HTTP_BUILD ' + JSON.stringify({ args, status: r.status, output: r.stdout + r.stderr }),
  );
  return { status: r.status, output: r.stdout + r.stderr };
}
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};
let server, origin;
async function serve() {
  server = createServer((req, res) => {
    const reject = (code) => {
      res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not served');
    };
    try {
      if (req.method !== 'GET') return reject(405);
      const raw = (req.url ?? '').split('?')[0];
      if (!raw.startsWith(prefix)) return reject(404);
      const tail = decodeURIComponent(raw.slice(prefix.length));
      const name = tail || 'index.html';
      if (
        name.includes('\\') ||
        name.includes('\0') ||
        name.split('/').some((p) => !p || p === '.' || p === '..')
      )
        return reject(404);
      const p = join(out, name);
      if (!existsSync(p) || !lstatSync(p).isFile() || lstatSync(p).isSymbolicLink())
        return reject(404);
      const real = realpathSync(p),
        rel = relative(out, real);
      if (rel.startsWith('..' + sep) || rel === '..' || real !== p || !mime[extname(p)])
        return reject(404);
      res.writeHead(200, {
        'Content-Type': mime[extname(p)],
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(readFileSync(p));
    } catch {
      return reject(404);
    }
  });
  await new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', ok);
  });
  origin = 'http://127.0.0.1:' + server.address().port;
}
async function stop() {
  if (!server) return;
  await new Promise((ok, fail) => {
    server.close((e) => (e ? fail(e) : ok()));
    server.closeAllConnections();
  });
  server = null;
}
async function get(path) {
  const r = await fetch(origin + path, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
  const data = Buffer.from(await r.arrayBuffer());
  const record = {
    path,
    status: r.status,
    mime: r.headers.get('content-type'),
    bytes: data.length,
    sha256: sha(data),
  };
  console.log('F05_HTTP_RESPONSE ' + JSON.stringify(record));
  return { ...record, data };
}
function urls(html) {
  const dom = new JSDOM(html);
  try {
    return {
      modules: [...dom.window.document.querySelectorAll('script[type="module"][src]')].map((e) =>
        e.getAttribute('src'),
      ),
      styles: [...dom.window.document.querySelectorAll('link[rel="stylesheet"][href]')].map((e) =>
        e.getAttribute('href'),
      ),
    };
  } finally {
    dom.window.close();
  }
}
async function verifyFile(id, url, type) {
  check(id + '-prefix', typeof url === 'string' && url.startsWith(prefix), true);
  if (typeof url !== 'string' || !url.startsWith(prefix)) return;
  const r = await get(url);
  check(id + '-http', [r.status, r.mime], [200, type]);
  check(
    id + '-body-hash',
    r.sha256,
    sha(readFileSync(join(out, url.slice(prefix.length) || 'index.html'))),
  );
  return r;
}
try {
  for (const p of ['tsconfig.base.json', 'apps/client', 'package.json']) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const actual = build();
  check('actual-build', actual.status, 0);
  assert.equal(actual.status, 0);
  await serve();
  const first = await verifyFile('actual-html', prefix, 'text/html; charset=utf-8');
  const refs = urls(first.data.toString('utf8'));
  check('actual-single-module', refs.modules.length, 1);
  check('actual-no-css-required', refs.styles.length, 0);
  await verifyFile('actual-js', refs.modules[0], 'text/javascript; charset=utf-8');
  const reload = await get(prefix);
  check('actual-reload', [reload.status, reload.sha256], [200, first.sha256]);
  check('root-not-fallback', (await get('/')).status, 404);
  check(
    'unprefixed-js-not-served',
    (await get(refs.modules[0].slice(prefix.length - 1))).status,
    404,
  );
  check('unknown-route-not-fallback', (await get(prefix + 'unknown')).status, 404);
  check('missing-resource', (await get(prefix + 'assets/not-found.js')).status, 404);
  check('source-not-served', (await get(prefix + 'src/main.ts')).status, 404);
  await stop();
  rmSync(out, { recursive: true, force: true });
  const badBase = build(['--base', '/']);
  check(
    'wrong-base-refused',
    badBase.status !== 0 && badBase.output.includes('F05_CONFIG_DRIFT'),
    true,
  );
  check('wrong-base-output-absent', existsSync(out), false);

  // Actual Vite build of synthetic CSS with a local non-inlined SVG.
  put(
    'apps/client/src/assets/probe.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><rect width="12" height="12" fill="#123456"/></svg>',
  );
  put(
    'apps/client/src/probe.css',
    '.f05-probe{background-image:url("./assets/probe.svg");width:12px;height:12px}',
  );
  put('apps/client/public/f05-probe.txt', 'RIVET_F05_PUBLIC_ASSET_FIXTURE\n');
  const entry = 'apps/client/src/main.ts';
  put(entry, 'import "./probe.css";\n' + readFileSync(join(sandbox, entry), 'utf8'));
  const augmented = build();
  check('synthetic-build', augmented.status, 0);
  assert.equal(augmented.status, 0);
  await serve();
  const page = await verifyFile('synthetic-html', prefix, 'text/html; charset=utf-8');
  const links = urls(page.data.toString('utf8'));
  check('synthetic-module-count', links.modules.length, 1);
  check('synthetic-stylesheet-count', links.styles.length, 1);
  await verifyFile('synthetic-js', links.modules[0], 'text/javascript; charset=utf-8');
  const css = await verifyFile('synthetic-css', links.styles[0], 'text/css; charset=utf-8');
  const cssUrls = [
    ...css.data.toString('utf8').matchAll(/url\((?:"([^"]+)"|'([^']+)'|([^)"']+))\)/g),
  ].map((m) => m[1] ?? m[2] ?? m[3]);
  check('css-asset-url-count', cssUrls.length, 1);
  const assetUrl = new URL(cssUrls[0], origin + links.styles[0]);
  check('asset-same-origin', assetUrl.origin, origin);
  await verifyFile('synthetic-svg', assetUrl.pathname, 'image/svg+xml');
  const publicFile = await verifyFile(
    'synthetic-public',
    prefix + 'f05-probe.txt',
    'text/plain; charset=utf-8',
  );
  check('public-content', publicFile.data.toString('utf8'), 'RIVET_F05_PUBLIC_ASSET_FIXTURE\n');
  check(
    'hashed-css-and-svg',
    readdirSync(join(out, 'assets'))
      .filter((n) => /\.(css|svg)$/.test(n))
      .every((n) => /-[A-Za-z0-9_-]+\.(css|svg)$/.test(n)),
    true,
  );
  check(
    'asset-root-leak-rejected',
    (await get(assetUrl.pathname.slice(prefix.length - 1))).status,
    404,
  );
  check('traversal-rejected', (await get(prefix + '%2e%2e%2fpackage.json')).status, 404);
  check('synthetic-reload', (await get(prefix)).sha256, page.sha256);
} finally {
  await stop();
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F05_HTTP_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'STATIC_HTTP_SUBPATH_ONLY',
      browserExecution: 'NOT_RUN',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'subpath fixture failure',
);
