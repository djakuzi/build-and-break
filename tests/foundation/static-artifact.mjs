// F05: conservative, nonmutating artifact allowlist for the minimal static shell.
// New asset formats and public paths require review. Not a general secret scanner.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const hashed = /^assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]+\.(?:js|css|svg)$/;
const forbiddenSegments = /^(?:\.|node_modules$|docs$|tests?$|fixtures?$|debug$|src$|coverage$)/i;
const markers = [
  ['SYNTHETIC_SECRET', /RIVET_F05_FORBIDDEN_SECRET_[A-Z0-9_]+/],
  ['SYNTHETIC_DEBUG', /RIVET_F05_FORBIDDEN_DEBUG_[A-Z0-9_]+/],
  ['SYNTHETIC_TEST', /RIVET_F05_FORBIDDEN_TEST_[A-Z0-9_]+/],
  ['PRIVATE_KEY_MARKER', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['LFS_POINTER', /^version https:\/\/git-lfs\.github\.com\/spec\/v1(?:\r?\n|$)/],
  ['SOURCE_MAP_REFERENCE', /(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL\s*=/],
];
export function inspectStaticArtifact(input, { publicFiles = [] } = {}) {
  const root = resolve(input),
    files = [],
    issues = [];
  const issue = (code, path) => issues.push({ code, path });
  const admitted = new Set(publicFiles);
  const permitted = (p) => p === 'index.html' || hashed.test(p) || admitted.has(p);
  try {
    const st = lstatSync(root);
    if (!st.isDirectory() || st.isSymbolicLink() || realpathSync(root) !== root) {
      issue('ARTIFACT_ROOT_INVALID', '.');
      return { status: 'FAIL', files, issues, totalBytes: 0 };
    }
  } catch {
    issue('ARTIFACT_ROOT_MISSING', '.');
    return { status: 'NOT_RUN', files, issues, totalBytes: 0 };
  }
  function walk(dir, base = '') {
    for (const n of readdirSync(dir).sort()) {
      const path = base ? base + '/' + n : n,
        full = join(dir, n),
        st = lstatSync(full);
      if (st.isSymbolicLink()) {
        issue('ARTIFACT_SYMLINK', path);
        continue;
      }
      if (forbiddenSegments.test(n) || /\.(?:map|ts|tsx|vue|pem|key|blend|psd|zip)$/i.test(n))
        issue('ARTIFACT_FORBIDDEN_PATH', path);
      if (st.isDirectory()) {
        if (path !== 'assets' && ![...admitted].some((x) => x.startsWith(path + '/')))
          issue('ARTIFACT_UNEXPECTED_DIRECTORY', path);
        walk(full, path);
        continue;
      }
      if (!st.isFile()) {
        issue('ARTIFACT_UNSUPPORTED_FILE', path);
        continue;
      }
      if (st.nlink !== 1) {
        issue('ARTIFACT_HARDLINK', path);
        continue;
      }
      if (!permitted(path)) issue('ARTIFACT_UNEXPECTED_FILE', path);
      const data = readFileSync(full);
      files.push({
        path,
        bytes: data.length,
        sha256: createHash('sha256').update(data).digest('hex'),
      });
      // This initial scope only admits text asset formats. Scan every byte
      // as UTF-8 for known marker patterns; never log matched secret values.
      if (data.includes(0)) issue('ARTIFACT_UNEXPECTED_BINARY', path);
      const text = data.toString('utf8');
      if (text.includes('\uFFFD')) issue('ARTIFACT_INVALID_UTF8', path);
      for (const [code, re] of markers) if (re.test(text)) issue(code, path);
      if (extname(path) === '.html' && /\/src\/main\.ts/.test(text))
        issue('ARTIFACT_SOURCE_ENTRY', path);
    }
  }
  walk(root);
  if (!files.some((f) => f.path === 'index.html')) issue('ARTIFACT_ENTRY_MISSING', 'index.html');
  if (!files.some((f) => hashed.test(f.path) && f.path.endsWith('.js')))
    issue('ARTIFACT_JS_MISSING', 'assets');
  for (const p of admitted)
    if (!files.some((f) => f.path === p)) issue('ARTIFACT_PUBLIC_MISSING', p);
  return {
    status: issues.length ? 'FAIL' : 'STATIC_ARTIFACT_SCOPE_PASS',
    files,
    issues,
    totalBytes: files.reduce((n, f) => n + f.bytes, 0),
  };
}
