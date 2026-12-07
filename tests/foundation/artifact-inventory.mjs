// Rebuild in a disposable copy and bind bundler-reported module identities
// to the existing dist by comparing every artifact path, size and digest.
import { createHash } from 'node:crypto';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { inspectStaticArtifact } from './static-artifact.mjs';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const sha = (data) => createHash('sha256').update(data).digest('hex');
const original = inspectStaticArtifact(join(root, 'dist'));
const issues = [];
const notices = [];
const chunks = [];
const generated = [];
const installed = new Map();
const report = {
  status: 'FAIL',
  scope: 'REBUILT_STATIC_ARTIFACT_AND_BUNDLER_MODULE_INVENTORY',
  artifact: original,
  notices,
  chunks,
  generated,
  issues,
  release: 'NOT_RUN',
};
let sandbox;

try {
  if (original.status !== 'STATIC_ARTIFACT_SCOPE_PASS') {
    report.status = original.status;
    throw Error('Existing dist must pass static artifact scan');
  }
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const baseline = JSON.parse(
    readFileSync(join(root, 'tests/foundation/artifact-license-baseline.json'), 'utf8'),
  );
  const expected = Object.entries(lock.packages)
    .filter(
      ([p, v]) =>
        p && (!v.dev || ['node_modules/vite', 'node_modules/@vitejs/plugin-vue'].includes(p)),
    )
    .map(([p]) => p)
    .sort();
  if (JSON.stringify(baseline.map((r) => r.path).sort()) !== JSON.stringify(expected)) {
    throw Error('F02 notice inventory differs from lock');
  }
  for (const row of baseline) {
    const locked = lock.packages[row.path];
    const dir = realpathSync(join(root, row.path));
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    const digest = sha(readFileSync(join(dir, row.file)));
    if (
      locked.version !== row.version ||
      locked.license !== row.license ||
      Boolean(locked.dev) !== row.dev ||
      pkg.version !== row.version ||
      pkg.license !== row.license ||
      digest !== row.sha256
    ) {
      issues.push({ code: 'NOTICE_OR_VERSION_MISMATCH', path: row.path });
    }
    const notice = { ...row, name: pkg.name, actualSha256: digest };
    notices.push(notice);
    installed.set(dir, notice);
  }
  sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f07-inventory-')));
  for (const path of ['package.json', 'tsconfig.base.json', 'apps/client', 'engine', 'game']) {
    mkdirSync(dirname(join(sandbox, path)), { recursive: true });
    cpSync(join(root, path), join(sandbox, path), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const output = await build({
    configFile: join(sandbox, 'apps/client/vite.config.ts'),
    logLevel: 'error',
  });
  const rebuilt = inspectStaticArtifact(join(sandbox, 'dist'));
  report.rebuilt = rebuilt;
  if (JSON.stringify(rebuilt) !== JSON.stringify(original)) {
    issues.push({ code: 'REBUILD_ARTIFACT_MISMATCH' });
  }
  const within = (base, path) => {
    const rel = relative(base, path);
    return (
      rel === '' ||
      (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('../') && !rel.startsWith('..\\'))
    );
  };
  const packageRoots = [...installed.keys()].sort((a, b) => b.length - a.length);
  const items = (Array.isArray(output) ? output : [output]).flatMap((o) => o?.output ?? []);
  for (const item of items) {
    if (item.type !== 'chunk') continue;
    const modules = [];
    for (const id of Object.keys(item.modules ?? {}).sort()) {
      const renderedLength = item.modules[id]?.renderedLength ?? null;
      if (id === '\0vite/modulepreload-polyfill.js' || id === '\0vite/preload-helper.js') {
        generated.push({ id: id.slice(1), package: 'vite', renderedLength });
        modules.push({ id: id.slice(1), kind: 'VITE_GENERATED_HELPER', renderedLength });
        continue;
      }
      if (id === '\0plugin-vue:export-helper') {
        generated.push({ id: id.slice(1), package: '@vitejs/plugin-vue', renderedLength });
        modules.push({ id: id.slice(1), kind: 'VUE_GENERATED_HELPER', renderedLength });
        continue;
      }
      let canonical;
      try {
        canonical = realpathSync(id.split('?')[0]);
      } catch {
        issues.push({ code: 'UNREVIEWED_MODULE_ID', id });
        continue;
      }
      const owner = packageRoots.find((p) => within(p, canonical));
      if (owner) {
        const notice = installed.get(owner);
        if (notice.dev) issues.push({ code: 'DEV_PACKAGE_MODULE', package: notice.path });
        modules.push({
          id: relative(owner, canonical).replaceAll('\\', '/'),
          package: notice.path,
          kind: 'PACKAGE',
          renderedLength,
        });
      } else if (within(sandbox, canonical)) {
        const path = relative(sandbox, canonical).replaceAll('\\', '/');
        if (
          path !== 'apps/client/index.html' &&
          !/^(?:apps\/client\/src|engine\/src|game\/src)\//.test(path)
        ) {
          issues.push({ code: 'UNREVIEWED_PROJECT_MODULE', path });
        }
        modules.push({ id: path, kind: 'PROJECT_SOURCE', renderedLength });
      } else {
        issues.push({ code: 'UNREVIEWED_PACKAGE_MODULE', id });
      }
    }
    const artifact = rebuilt.files.find((f) => f.path === item.fileName);
    if (!artifact || artifact.sha256 !== sha(item.code)) {
      issues.push({ code: 'CHUNK_ARTIFACT_MISMATCH', path: item.fileName });
    }
    chunks.push({
      path: item.fileName,
      modules,
      imports: item.imports,
      dynamicImports: item.dynamicImports,
    });
  }
  const js = rebuilt.files
    .filter((f) => f.path.endsWith('.js'))
    .map((f) => f.path)
    .sort();
  if (!chunks.length || JSON.stringify(chunks.map((c) => c.path).sort()) !== JSON.stringify(js)) {
    issues.push({ code: 'CHUNK_INVENTORY_INCOMPLETE' });
  }
  if (chunks.some((c) => !c.modules.length)) issues.push({ code: 'EMPTY_MODULE_INVENTORY' });
  if (!chunks.some((c) => c.modules.some((m) => m.kind === 'PACKAGE'))) {
    issues.push({ code: 'NO_PACKAGE_ATTRIBUTION' });
  }
  report.status = issues.length ? 'FAIL' : 'FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS';
} catch (error) {
  issues.push({ code: 'INVENTORY_EXECUTION', message: String(error) });
} finally {
  if (sandbox) rmSync(sandbox, { recursive: true, force: true });
}
console.log('F07_INVENTORY_REPORT ' + JSON.stringify(report));
process.exitCode =
  report.status === 'FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS'
    ? 0
    : report.status === 'NOT_RUN'
      ? 2
      : 1;
