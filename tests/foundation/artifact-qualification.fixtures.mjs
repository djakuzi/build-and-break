// F07.4 actual root build, artifact scan, provenance and public input controls.
import assert from 'node:assert/strict';
import {
  cpSync,
  existsSync,
  linkSync,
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
import { inspectStaticArtifact } from './static-artifact.mjs';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f07-artifact-')));
const out = join(sandbox, 'dist');
const cases = [];
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F07_ARTIFACT_CASE ' + JSON.stringify(cases.at(-1)));
}
function run(command, marker) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const r = spawnSync(npm, ['run', command], {
    cwd: sandbox,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 16 * 1024 * 1024,
    shell: process.platform === 'win32',
    env: { ...process.env, CI: '1', NO_COLOR: '1' },
  });
  if (r.error || r.signal || r.status === null) throw Error('Artifact command interrupted');
  const output = r.stdout + r.stderr;
  console.log('F07_ARTIFACT_RUN ' + JSON.stringify({ command, exit: r.status, output }));
  let report;
  if (marker) {
    const rows = r.stdout.split(/\r?\n/).filter((line) => line.startsWith(marker));
    if (rows.length !== 1) throw Error('Missing artifact report: ' + output);
    report = JSON.parse(rows[0].slice(marker.length));
  }
  return { exit: r.status, output, report };
}
const scan = () => run('artifact:check', 'F07_ARTIFACT_REPORT ');
const inventory = () => run('artifact:inventory', 'F07_INVENTORY_REPORT ');
const remove = (path) => rmSync(join(sandbox, path), { recursive: true, force: true });
function put(path, content) {
  mkdirSync(dirname(join(sandbox, path)), { recursive: true });
  writeFileSync(join(sandbox, path), content);
}
function rejectedBuild(id, code) {
  const r = run('build');
  check(id + '-exit', r.exit !== 0, true);
  check(id + '-diagnostic', r.output.includes(code), true);
  check(id + '-no-copy', !existsSync(join(out, 'nested/probe.txt')), true);
  remove('dist');
}
try {
  for (const p of [
    'package.json',
    'package-lock.json',
    'tsconfig.base.json',
    'apps/client',
    'engine',
    'game',
    'tests/foundation/artifact-check.mjs',
    'tests/foundation/artifact-inventory.mjs',
    'tests/foundation/artifact-license-baseline.json',
    'tests/foundation/static-artifact.mjs',
  ]) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  const missing = scan();
  check('missing-dist', [missing.exit, missing.report.status], [2, 'NOT_RUN']);
  check('clean-build', run('build').exit, 0);
  const clean = scan();
  check('clean-scan', [clean.exit, clean.report.status], [0, 'STATIC_ARTIFACT_SCOPE_PASS']);
  const attribution = inventory();
  check('clean-inventory', attribution.exit, 0);
  check(
    'clean-inventory-status',
    attribution.report.status,
    'FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS',
  );
  check('notice-count', attribution.report.notices.length, 27);
  check(
    'vue-helper-attribution',
    attribution.report.generated.some(
      (m) => m.id === 'plugin-vue:export-helper' && m.package === '@vitejs/plugin-vue',
    ),
    true,
  );
  check(
    'vue-helper-notice',
    attribution.report.notices.some(
      (n) => n.path === 'node_modules/@vitejs/plugin-vue' && n.actualSha256 === n.sha256,
    ),
    true,
  );
  check(
    'html-entry-attribution',
    attribution.report.chunks.some((c) =>
      c.modules.some((m) => m.id === 'apps/client/index.html' && m.kind === 'PROJECT_SOURCE'),
    ),
    true,
  );
  check('artifact-equality', attribution.report.rebuilt, clean.report);
  check('release-not-run', attribution.report.release, 'NOT_RUN');
  check('inventory-nonmutating', inspectStaticArtifact(out), clean.report);

  const js = clean.report.files.find((f) => f.path.endsWith('.js')).path;
  const original = readFileSync(join(out, js));
  put('dist/' + js, Buffer.concat([original, Buffer.from('\n/* harmless modification */\n')]));
  check('allowed-shape-tamper-scan', scan().exit, 0);
  const tamper = inventory();
  check('tamper-inventory-fails', tamper.exit, 1);
  check(
    'tamper-rebuild-witness',
    tamper.report.issues.some((i) => i.code === 'REBUILD_ARTIFACT_MISMATCH'),
    true,
  );
  put('dist/' + js, original);
  put(
    'dist/' + js,
    Buffer.concat([original, Buffer.from('\n/* RIVET_F05_FORBIDDEN_TEST_SYNTHETIC */\n')]),
  );
  const marker = scan();
  check('marker-scan-fails', marker.exit, 1);
  check(
    'marker-diagnostic',
    marker.report.issues.some((i) => i.code === 'SYNTHETIC_TEST'),
    true,
  );
  put('dist/' + js, original);
  const noticePath = 'tests/foundation/artifact-license-baseline.json';
  const baseline = readFileSync(join(sandbox, noticePath), 'utf8');
  const altered = JSON.parse(baseline);
  altered[0].sha256 = '0'.repeat(64);
  put(noticePath, JSON.stringify(altered));
  const license = inventory();
  check('notice-mismatch-fails', license.exit, 1);
  check(
    'notice-mismatch-witness',
    license.report.issues.some((i) => i.code === 'NOTICE_OR_VERSION_MISMATCH'),
    true,
  );
  put(noticePath, baseline);

  remove('dist');
  put('outside.txt', 'harmless outside fixture');
  mkdirSync(join(sandbox, 'apps/client/public/nested'), { recursive: true });
  const probe = 'apps/client/public/nested/probe.txt';
  symlinkSync(join(sandbox, 'outside.txt'), join(sandbox, probe));
  rejectedBuild('nested-symlink', 'F07_PUBLIC_SYMLINK');
  remove(probe);
  symlinkSync(join(sandbox, 'missing.txt'), join(sandbox, probe));
  rejectedBuild('nested-dangling-symlink', 'F07_PUBLIC_SYMLINK');
  remove(probe);
  linkSync(join(sandbox, 'outside.txt'), join(sandbox, probe));
  rejectedBuild('nested-hardlink', 'F07_PUBLIC_NONREGULAR');
  remove('apps/client/public');
  symlinkSync(join(sandbox, 'missing-public'), join(sandbox, 'apps/client/public'));
  rejectedBuild('dangling-public-root', 'F05_PUBLIC_ROOT_INVALID');
  remove('apps/client/public');
  check(
    'outside-input-preserved',
    readFileSync(join(sandbox, 'outside.txt'), 'utf8'),
    'harmless outside fixture',
  );
  check('recovery-build', run('build').exit, 0);
  check('recovery-artifact-identical', scan().report, clean.report);
  check('recovery-inventory', inventory().exit, 0);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F07_ARTIFACT_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'STATIC_ARTIFACT_AND_NOTICE_INVENTORY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'artifact qualification failed',
);
