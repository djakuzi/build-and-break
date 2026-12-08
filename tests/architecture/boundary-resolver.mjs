// F04.2: exact installed TypeScript resolver + conservative canonical path checks.
import ts from 'typescript';
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { isBuiltin } from 'node:module';
import { classify, checkProjectEdge, checkExternalEdge } from './boundary-policy.mjs';
import { extractTsEdges } from './boundary-ts-ast.mjs';
import { extractSfcEdges } from './boundary-sfc.mjs';
import { privateJs } from './private-rapier.mjs';

const roots = ['engine/src', 'game/src', 'apps/client/src'];
const contexts = {
  engine: 'engine/tsconfig.json',
  game: 'game/tsconfig.json',
  client: 'apps/client/tsconfig.app.json',
};
const slash = (p) => p.split(sep).join('/');
const within = (base, p) => {
  const r = relative(base, p);
  return r === '' || (!isAbsolute(r) && r !== '..' && !r.startsWith('..' + sep));
};
const codeFile = /\.(?:[cm]?[jt]sx?|vue|css|scss|sass|less|styl|stylus|html|htm|wasm)$/i;
const isTs = (p) => p.endsWith('.ts');
const packageRoot = (s) =>
  s.startsWith('@') ? s.split('/').slice(0, 2).join('/') : s.split('/')[0];
const bare = (s) =>
  !s.startsWith('.') &&
  !s.startsWith('/') &&
  !s.startsWith('@/') &&
  !['@engine', '@game'].includes(s) &&
  !s.startsWith('@engine/') &&
  !s.startsWith('@game/');

export function createBoundaryResolver(rootPath) {
  const root = realpathSync(rootPath);
  const modules = join(root, 'node_modules');
  const canonicalModules = existsSync(modules) ? realpathSync(modules) : null;
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  // Production may only consume admitted direct runtime dependencies.
  const admitted = new Set(Object.keys(manifest.dependencies ?? {}));
  const options = {};
  for (const [name, path] of Object.entries(contexts)) {
    const file = join(root, path),
      config = ts.readConfigFile(file, ts.sys.readFile);
    if (config.error) throw new Error('Config read error ' + path + ': ' + config.error.code);
    const parsed = ts.parseJsonConfigFileContent(
      config.config,
      ts.sys,
      dirname(file),
      undefined,
      file,
    );
    // Empty source context is allowed here, but the scanner reports NOT_RUN.
    const errors = parsed.errors.filter((d) => d.code !== 18003);
    if (errors.length)
      throw new Error('Config parse error ' + path + ': ' + errors.map((d) => d.code).join(','));
    options[name] = parsed.options;
  }
  const contextOf = (p) =>
    p.startsWith('engine/src/') ? 'engine' : p.startsWith('game/src/') ? 'game' : 'client';
  const exactProjectPath = (path) => {
    if (!within(root, path)) return false;
    let current = root;
    for (const part of relative(root, path).split(sep)) {
      if (!part || !readdirSync(current).includes(part)) return false;
      current = join(current, part);
      if (lstatSync(current).isSymbolicLink()) return false;
    }
    return true;
  };
  function resolveEdge(from, edge) {
    const s = edge.specifier,
      base = { from, ...edge };
    const reject = (code, extra = {}) => ({ ...base, ...extra, allowed: false, code });
    if (
      typeof s !== 'string' ||
      !s ||
      s.includes('\\') ||
      s.includes('\0') ||
      s.includes('?') ||
      s.includes('#') ||
      s.startsWith('/') ||
      (s.includes(':') && !s.startsWith('node:'))
    )
      return reject('UNSUPPORTED_SPECIFIER');
    if (isBuiltin(s) || s.startsWith('node:')) return reject('NODE_BUILTIN');
    if (
      !within(root, resolve(root, from)) ||
      !existsSync(join(root, from)) ||
      !exactProjectPath(join(root, from))
    )
      return reject('SOURCE_CANONICAL');
    const config = options[contextOf(from)];
    let result = ts.resolveModuleName(s, join(root, from), config, ts.sys).resolvedModule;
    // TS does not natively resolve Vue SFC files. Explicit .vue paths only;
    // use actual configured @/* mapping, no implicit extension or virtual shim.
    if (!result && s.endsWith('.vue') && contextOf(from) === 'client') {
      let candidate;
      if (s.startsWith('./') || s.startsWith('../'))
        candidate = resolve(dirname(join(root, from)), s);
      else if (s.startsWith('@/') && config.paths?.['@/*']?.length === 1) {
        const pattern = config.paths['@/*'][0];
        if (pattern.endsWith('*') && config.pathsBasePath)
          candidate = resolve(config.pathsBasePath, pattern.slice(0, -1) + s.slice(2));
      }
      if (candidate && existsSync(candidate) && lstatSync(candidate).isFile())
        result = { resolvedFileName: candidate, isExternalLibraryImport: false };
    }
    if (!result) {
      // Do not turn a missing module into an allowed edge from a string prefix.
      return reject('UNRESOLVED_MODULE');
    }
    const resolved = resolve(result.resolvedFileName);
    let canonical;
    try {
      canonical = realpathSync(resolved);
    } catch {
      return reject('RESOLVED_FILE_MISSING');
    }
    const inModules = canonicalModules && within(canonicalModules, canonical);
    if (inModules) {
      const target = slash(relative(canonicalModules, canonical));
      const pkg = packageRoot(s);
      // A relative or alias path into node_modules is never an admitted package import.
      if (
        !bare(s) ||
        !result.isExternalLibraryImport ||
        result.packageId?.name !== pkg ||
        !within(join(canonicalModules, pkg), canonical)
      )
        return reject('EXTERNAL_RESOLUTION_MISMATCH', { to: 'node_modules/' + target });
      const policy = checkExternalEdge({ from, specifier: s, kind: edge.kind, admitted });
      return { ...base, to: 'node_modules/' + target, external: true, ...policy };
    }
    if (!within(root, canonical)) return reject('OUTSIDE_ROOT');
    const to = slash(relative(root, canonical));
    if (resolved !== canonical || !exactProjectPath(resolved))
      return reject('NONCANONICAL_TARGET', { to });
    if (bare(s)) return reject('PROJECT_BARE_SPECIFIER', { to });
    const policy = checkProjectEdge({ from, to, specifier: s, kind: edge.kind });
    if (!policy.allowed) return { ...base, to, external: false, ...policy };
    if (
      !isTs(to) &&
      !(to.endsWith('.vue') && contextOf(from) === 'client' && contextOf(to) === 'client')
    )
      return reject('TARGET_FORMAT_PENDING', { to });
    return { ...base, to, external: false, ...policy };
  }
  function scan() {
    const files = [],
      issues = [],
      edges = [];
    const issue = (from, code, extra = {}) => issues.push({ from, code, ...extra });
    function walk(folder) {
      if (!existsSync(folder)) return;
      if (!exactProjectPath(folder)) {
        issue(slash(relative(root, folder)), 'NONCANONICAL_SOURCE_ROOT');
        return;
      }
      for (const name of readdirSync(folder).sort()) {
        const full = join(folder, name),
          rel = slash(relative(root, full)),
          st = lstatSync(full);
        if (st.isSymbolicLink()) {
          issue(rel, 'SYMLINK_SOURCE');
          continue;
        }
        if (classify(rel).owner === 'nonproduction') continue;
        // Exact JS projection is verified by independent fresh compiler emit.
        if (rel === privateJs && st.isFile()) continue;
        if (st.isDirectory()) walk(full);
        else if (st.isFile() && codeFile.test(rel)) files.push(rel);
      }
    }
    for (const p of roots) walk(join(root, p));
    for (const from of files) {
      if (classify(from).owner === 'unknown') {
        issue(from, 'UNKNOWN_SOURCE_OWNER');
        continue;
      }
      const sfc = from.endsWith('.vue') && contextOf(from) === 'client';
      if (!isTs(from) && !sfc) {
        issue(from, 'SOURCE_FORMAT_PENDING');
        continue;
      }
      const parsed = (sfc ? extractSfcEdges : extractTsEdges)(
        from,
        readFileSync(join(root, from), 'utf8'),
      );
      for (const x of parsed.issues) issues.push({ from, ...x });
      for (const e of parsed.edges) {
        const r = resolveEdge(from, e);
        edges.push(r);
        if (!r.allowed) issues.push(r);
      }
    }
    return {
      files,
      edges,
      issues,
      status: issues.length ? 'FAIL' : files.length ? 'SOURCE_EDGE_SCAN_ONLY' : 'NOT_RUN',
    };
  }
  return { resolveEdge, scan };
}
