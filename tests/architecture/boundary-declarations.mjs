// F04.5: inspect actual TypeScript Program input closure, independently of
// the source edge graph. No project module or package code is evaluated.
import ts from 'typescript';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { classify } from './boundary-policy.mjs';
import { privateSource } from './private-rapier.mjs';

const require = createRequire(import.meta.url);
const tsLib = realpathSync(dirname(require.resolve('typescript')));
const within = (base, path) => {
  const r = relative(base, path);
  return r === '' || (!isAbsolute(r) && r !== '..' && !r.startsWith('..' + sep));
};
const slash = (p) => p.split(sep).join('/');
const canonical = (p) => realpathSync(p);
const configPaths = { engine: 'engine/tsconfig.json', game: 'game/tsconfig.json' };
const allowedOwners = { engine: ['engine'], game: ['engine', 'game'] };
// Exact built-in declaration exceptions observed in TS 6.0.3 ES2022 closure.
// This does not authorize decorator syntax or any third-party declaration.
const standardExceptions = new Set(['lib.decorators.d.ts', 'lib.decorators.legacy.d.ts']);
const esLib = /^lib\.(?:es\d*|esnext)(?:\.[a-z0-9.]+)?\.d\.ts$/i;

// No external headless declarations admitted by F02. Future package admission
// requires an explicit reviewed closure policy (including transitive packages).
function reasonFor(path, root, modules, context) {
  if (within(tsLib, path)) {
    const name = slash(relative(tsLib, path));
    if (/^lib\.(?:dom|webworker)(?:\.|$)/i.test(name)) return ['HEADLESS_BROWSER_LIB', name];
    if (!esLib.test(name) && !standardExceptions.has(name))
      return ['HEADLESS_UNREVIEWED_LIB', name];
    return null;
  }
  const normalized = slash(path);
  if (/\/node_modules\/@types\/node\//.test(normalized)) return ['HEADLESS_NODE_TYPES', normalized];
  if (/\/node_modules\/vite\//.test(normalized)) return ['HEADLESS_VITE_TYPES', normalized];
  if (/\/node_modules\/(?:vitest|@vitest|@types\/(?:jest|mocha))\//.test(normalized))
    return ['HEADLESS_TEST_TYPES', normalized];
  if ((modules && within(modules, path)) || normalized.includes('/node_modules/'))
    return ['HEADLESS_EXTERNAL_UNREVIEWED', normalized];
  if (!within(root, path)) return ['HEADLESS_OUTSIDE_ROOT', normalized];
  const rel = slash(relative(root, path)),
    owner = classify(rel).owner;
  if (!allowedOwners[context].includes(owner)) return ['HEADLESS_PROJECT_CLOSURE', rel];
  return null;
}
function location(sf, node) {
  const pos = sf.getLineAndCharacterOfPosition(node.getStart(sf));
  return { line: pos.line + 1, column: pos.character + 1 };
}
function globalDeclarations(sf) {
  const found = [];
  if (!ts.isExternalModule(sf)) found.push({ code: 'HEADLESS_GLOBAL_SCRIPT', line: 1, column: 1 });
  const walk = (n) => {
    if (
      ts.isModuleDeclaration(n) &&
      ((n.flags & ts.NodeFlags.GlobalAugmentation) !== 0 || ts.isStringLiteral(n.name))
    )
      found.push({ code: 'HEADLESS_AMBIENT_AUGMENTATION', ...location(sf, n) });
    ts.forEachChild(n, walk);
  };
  walk(sf);
  return found;
}

// Conservative source rule for nondeterministic ES globals that otherwise
// pass ES-only compilation. Local symbols with the same spelling are not globals.
const deniedGlobals = new Set([
  'Date',
  'globalThis',
  'performance',
  'crypto',
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'queueMicrotask',
  'fetch',
]);
const deterministicMath = new Set([
  'E',
  'LN10',
  'LN2',
  'LOG10E',
  'LOG2E',
  'PI',
  'SQRT1_2',
  'SQRT2',
  'abs',
  'acos',
  'acosh',
  'asin',
  'asinh',
  'atan',
  'atanh',
  'atan2',
  'ceil',
  'cbrt',
  'clz32',
  'cos',
  'cosh',
  'exp',
  'expm1',
  'floor',
  'fround',
  'hypot',
  'imul',
  'log',
  'log1p',
  'log10',
  'log2',
  'max',
  'min',
  'pow',
  'round',
  'sign',
  'sin',
  'sinh',
  'sqrt',
  'tan',
  'tanh',
  'trunc',
]);
function restrictedGlobalUses(sf, checker) {
  const found = [];
  const visit = (n) => {
    if (ts.isIdentifier(n) && (deniedGlobals.has(n.text) || n.text === 'Math')) {
      const symbol = checker.getSymbolAtLocation(n);
      const standard = (symbol?.getDeclarations() ?? []).some((d) => {
        try {
          return within(tsLib, canonical(d.getSourceFile().fileName));
        } catch {
          return false;
        }
      });
      // globalThis is an intrinsic symbol and may have no declaration.
      if (standard || (n.text === 'globalThis' && symbol && !symbol.getDeclarations()?.length)) {
        let permitted = false;
        if (n.text === 'Math') {
          const parent = n.parent;
          permitted =
            ts.isPropertyAccessExpression(parent) &&
            parent.expression === n &&
            deterministicMath.has(parent.name.text);
          if (
            ts.isElementAccessExpression(parent) &&
            parent.expression === n &&
            ts.isStringLiteralLike(parent.argumentExpression)
          )
            permitted = deterministicMath.has(parent.argumentExpression.text);
        }
        if (!permitted)
          found.push({
            code: 'HEADLESS_NONDETERMINISTIC_GLOBAL',
            symbol: n.text,
            ...location(sf, n),
          });
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

export function inspectHeadlessDeclarations(rootPath, scan) {
  const root = canonical(rootPath),
    modules = existsSync(join(root, 'node_modules')) ? canonical(join(root, 'node_modules')) : null;
  const issues = [],
    contexts = {};
  const sourceFiles = scan.files.filter((p) => p.endsWith('.ts'));
  const display = (p) =>
    within(root, p)
      ? slash(relative(root, p))
      : modules && within(modules, p)
        ? 'node_modules/' + slash(relative(modules, p))
        : p;
  for (const [context, configPath] of Object.entries(configPaths)) {
    const roots = sourceFiles
      .filter((p) => p.startsWith(context + '/src/') && p !== privateSource)
      .map((p) => join(root, p))
      .sort();
    if (!roots.length) {
      contexts[context] = { status: 'NOT_RUN', roots: 0, files: 0, issues: 0 };
      continue;
    }
    const before = issues.length,
      file = join(root, configPath),
      cfg = ts.readConfigFile(file, ts.sys.readFile);
    if (cfg.error) throw Error('Config read error ' + configPath + ': ' + cfg.error.code);
    const parsed = ts.parseJsonConfigFileContent(
      cfg.config,
      ts.sys,
      dirname(file),
      undefined,
      file,
    );
    for (const d of parsed.errors)
      if (d.code !== 18003)
        issues.push({ context, code: 'HEADLESS_CONFIG_DIAGNOSTIC', diagnostic: d.code });
    const options = parsed.options;
    if (
      options.skipLibCheck !== false ||
      options.strict !== true ||
      options.noEmit !== true ||
      JSON.stringify(options.lib) !== JSON.stringify(['lib.es2022.d.ts']) ||
      JSON.stringify(options.types) !== JSON.stringify([])
    )
      issues.push({ context, code: 'HEADLESS_CONFIG_DRIFT' });
    const configured = new Set(parsed.fileNames.map((p) => resolve(p)));
    if (context === 'engine' && configured.has(resolve(root, privateSource)))
      issues.push({ context, code: 'HEADLESS_PRIVATE_SOURCE_INCLUDED', from: privateSource });
    for (const p of roots)
      if (!configured.has(resolve(p)))
        issues.push({ context, code: 'HEADLESS_ROOT_EXCLUDED', from: display(p) });
    // Explicit roots include every scanned TS file, even unused sources or
    // declarations; config exclusions cannot hide them from this check.
    const program = ts.createProgram({ rootNames: roots, options });
    const all = program.getSourceFiles(),
      checker = program.getTypeChecker();
    for (const sf of all) {
      let real;
      try {
        real = canonical(sf.fileName);
      } catch {
        issues.push({ context, code: 'HEADLESS_MISSING_INPUT', from: sf.fileName });
        continue;
      }
      const reason = reasonFor(real, root, modules, context);
      if (reason) {
        issues.push({
          context,
          code: reason[0],
          from: configPath,
          to: display(real),
          detail: reason[1],
        });
        continue;
      }
      if (within(tsLib, real)) continue;
      if (display(real) === privateSource)
        issues.push({ context, code: 'HEADLESS_PRIVATE_SOURCE', to: display(real) });
      if (!sourceFiles.includes(display(real)))
        issues.push({ context, code: 'HEADLESS_INPUT_UNSCANNED', to: display(real) });
      for (const d of [...globalDeclarations(sf), ...restrictedGlobalUses(sf, checker)])
        issues.push({ context, from: display(real), ...d });
    }
    const diagnostics = ts.getPreEmitDiagnostics(program);
    for (const d of diagnostics) {
      const p = d.file ? d.file.getLineAndCharacterOfPosition(d.start ?? 0) : null;
      issues.push({
        context,
        code: 'HEADLESS_COMPILER_DIAGNOSTIC',
        diagnostic: d.code,
        from: d.file ? display(resolve(d.file.fileName)) : configPath,
        line: p ? p.line + 1 : null,
        column: p ? p.character + 1 : null,
        message: ts.flattenDiagnosticMessageText(d.messageText, ' '),
      });
    }
    // Check actual exported symbols, including aliases across local barrels.
    // Scope: symbol origins, not complete public signature/handle semantics.
    const entry = program.getSourceFile(join(root, context, 'src', 'index.ts'));
    let exportsChecked = 0;
    if (entry) {
      const symbol = checker.getSymbolAtLocation(entry);
      if (!symbol)
        issues.push({ context, code: 'PUBLIC_ENTRY_NOT_MODULE', from: display(entry.fileName) });
      else
        for (const exp of checker.getExportsOfModule(symbol)) {
          exportsChecked++;
          let target = exp;
          if (target.flags & ts.SymbolFlags.Alias) target = checker.getAliasedSymbol(target);
          const ds = target.getDeclarations() ?? [];
          if (!ds.length) {
            issues.push({
              context,
              code: 'PUBLIC_EXPORT_UNRESOLVED',
              from: display(entry.fileName),
              symbol: exp.getName(),
            });
            continue;
          }
          for (const d of ds) {
            const origin = canonical(d.getSourceFile().fileName);
            if (!within(root, origin) || classify(display(origin)).owner !== context)
              issues.push({
                context,
                code: 'PUBLIC_FOREIGN_SYMBOL',
                from: display(entry.fileName),
                to: display(origin),
                symbol: exp.getName(),
              });
          }
        }
    }
    contexts[context] = {
      status: issues.length > before ? 'FAIL' : 'PASS',
      roots: roots.length,
      files: all.length,
      exportsChecked,
      issues: issues.length - before,
    };
  }
  const complete = Object.values(contexts).every((c) => c.status === 'PASS');
  return {
    contexts,
    issues,
    status: issues.length ? 'FAIL' : complete ? 'HEADLESS_DECLARATIONS_ONLY' : 'NOT_RUN',
  };
}
