// FT-A12: positive actual Vite artifact, seeded negative builds, recovery.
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

const root = fileURLToPath(new URL('../../', import.meta.url));
const sandbox = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-f05-artifact-')));
const out = join(sandbox, 'dist'),
  cases = [];
const put = (p, s) => {
  mkdirSync(dirname(join(sandbox, p)), { recursive: true });
  writeFileSync(join(sandbox, p), s);
};
const remove = (p) => rmSync(join(sandbox, p), { recursive: true, force: true });
function check(id, actual, expected) {
  const pass = JSON.stringify(actual) === JSON.stringify(expected);
  cases.push({ id, actual, expected, pass });
  console.log('F05_ART_CASE ' + JSON.stringify(cases.at(-1)));
}
function build() {
  remove('dist');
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
  console.log('F05_ART_BUILD ' + JSON.stringify({ status: r.status }));
  assert.equal(r.status, 0, r.stdout + r.stderr);
}
const scan = (options) => inspectStaticArtifact(out, options);
const has = (r, code) => r.issues.some((e) => e.code === code);
try {
  for (const p of ['tsconfig.base.json', 'apps/client', 'package.json']) {
    mkdirSync(dirname(join(sandbox, p)), { recursive: true });
    cpSync(join(root, p), join(sandbox, p), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(sandbox, 'node_modules'), 'dir');
  check('missing-output', scan().status, 'NOT_RUN');
  mkdirSync(out);
  check('empty-output-rejected', scan().status, 'FAIL');
  build();
  const clean = scan();
  console.log('F05_ART_BASELINE ' + JSON.stringify(clean));
  check('clean-build', clean.status, 'STATIC_ARTIFACT_SCOPE_PASS');
  check('clean-issues', clean.issues.length, 0);
  check('clean-files', clean.files.length, 2);
  check('nonmutating-scan', scan(), clean);

  // The actual bundler retains a visible synthetic value in a DOM write.
  // Never use real credentials; scanner reports codes/paths, not contents.
  const entry = 'apps/client/src/main.ts',
    original = readFileSync(join(sandbox, entry), 'utf8');
  for (const [id, marker, code] of [
    ['secret', 'RIVET_F05_FORBIDDEN_SECRET_SYNTHETIC', 'SYNTHETIC_SECRET'],
    ['debug', 'RIVET_F05_FORBIDDEN_DEBUG_SYNTHETIC', 'SYNTHETIC_DEBUG'],
    ['test', 'RIVET_F05_FORBIDDEN_TEST_SYNTHETIC', 'SYNTHETIC_TEST'],
  ]) {
    put(
      entry,
      original + '\ndocument.documentElement.dataset.f05Probe=' + JSON.stringify(marker) + ';\n',
    );
    build();
    const r = scan();
    check('bundled-' + id + '-status', r.status, 'FAIL');
    check(
      'bundled-' + id + '-marker',
      r.issues.some((e) => e.code === code && e.path.endsWith('.js')),
      true,
    );
  }
  put(entry, original);
  put('apps/client/public/debug/probe.txt', 'RIVET_F05_FORBIDDEN_DEBUG_PUBLIC');
  build();
  const copied = scan();
  check('public-debug-actually-copied', existsSync(join(out, 'debug/probe.txt')), true);
  check('public-debug-path', has(copied, 'ARTIFACT_FORBIDDEN_PATH'), true);
  check('public-debug-content', has(copied, 'SYNTHETIC_DEBUG'), true);
  check('public-debug-status', copied.status, 'FAIL');
  remove('apps/client/public/debug');
  put('apps/client/public/reviewed.txt', 'benign public fixture');
  build();
  check('unreviewed-public-rejected', has(scan(), 'ARTIFACT_UNEXPECTED_FILE'), true);
  check(
    'explicit-public-allowlist',
    scan({ publicFiles: ['reviewed.txt'] }).status,
    'STATIC_ARTIFACT_SCOPE_PASS',
  );
  check(
    'missing-admitted-public',
    has(scan({ publicFiles: ['reviewed.txt', 'missing.txt'] }), 'ARTIFACT_PUBLIC_MISSING'),
    true,
  );
  remove('apps/client/public');
  build();
  const js = scan().files.find((f) => f.path.endsWith('.js')).path;
  const jsOriginal = readFileSync(join(out, js), 'utf8');
  for (const [id, path, content, code] of [
    ['source-map', 'assets/leak.js.map', '{}', 'ARTIFACT_FORBIDDEN_PATH'],
    ['authoring-source', 'assets/author.blend', 'synthetic', 'ARTIFACT_FORBIDDEN_PATH'],
    ['source-ts', 'src/main.ts', 'export {};', 'ARTIFACT_FORBIDDEN_PATH'],
    ['node-modules', 'node_modules/probe/index.js', 'export {};', 'ARTIFACT_FORBIDDEN_PATH'],
    [
      'lfs',
      'assets/probe-Abc123.svg',
      'version https://git-lfs.github.com/spec/v1\noid sha256:0000\nsize 99\n',
      'LFS_POINTER',
    ],
    [
      'private-key',
      'assets/probe-Abc123.svg',
      '-----BEGIN PRIVATE KEY-----\nSYNTHETIC ONLY\n',
      'PRIVATE_KEY_MARKER',
    ],
    ['unexpected', 'unreviewed.json', '{}', 'ARTIFACT_UNEXPECTED_FILE'],
  ]) {
    put('dist/' + path, content);
    const r = scan();
    check(id + '-code', has(r, code), true);
    check(id + '-status', r.status, 'FAIL');
    remove('dist/' + path);
  }
  // Remove now-empty injected directories; scanner also rejects these.
  remove('dist/src');
  remove('dist/node_modules');
  put('dist/' + js, jsOriginal + '\n//# sourceMappingURL=leak.js.map');
  check('inline-map-reference', has(scan(), 'SOURCE_MAP_REFERENCE'), true);
  put('dist/' + js, jsOriginal);
  put('outside.txt', 'outside');
  symlinkSync(join(sandbox, 'outside.txt'), join(out, 'link.txt'));
  check('symlink', has(scan(), 'ARTIFACT_SYMLINK'), true);
  remove('dist/link.txt');
  linkSync(join(sandbox, 'outside.txt'), join(out, 'hardlink.txt'));
  check('hardlink', has(scan(), 'ARTIFACT_HARDLINK'), true);
  remove('dist/hardlink.txt');
  put('dist/assets/probe-Abc123.svg', Buffer.from([0, 255]));
  check('binary', has(scan(), 'ARTIFACT_UNEXPECTED_BINARY'), true);
  remove('dist/assets/probe-Abc123.svg');
  check('recovery', scan().status, 'STATIC_ARTIFACT_SCOPE_PASS');
  check('recovery-identical', scan(), clean);
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}
console.log(
  'F05_ART_SUMMARY ' +
    JSON.stringify({
      cases: cases.length,
      passed: cases.filter((c) => c.pass).length,
      scope: 'STATIC_TEXT_ARTIFACT_ALLOWLIST_AND_MARKERS_ONLY',
    }),
);
assert.ok(
  cases.every((c) => c.pass),
  'artifact fixture failure',
);
