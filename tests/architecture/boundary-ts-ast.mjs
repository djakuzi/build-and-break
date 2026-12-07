// F04.2: TypeScript AST edge extraction. No project modules are executed.
// Glob patterns require an explicit reviewed allowlist; none admitted yet.
import ts from 'typescript';

export function extractTsEdges(file, text) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edges = [],
    issues = [];
  const loc = (node) => {
    const p = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    return { line: p.line + 1, column: p.character + 1 };
  };
  const issue = (node, code) => issues.push({ code, ...loc(node) });
  const edge = (node, value, kind, syntax) => {
    if (!value || !ts.isStringLiteralLike(value)) {
      issue(node, 'NONLITERAL_SPECIFIER');
      return;
    }
    edges.push({ specifier: value.text, kind, syntax, ...loc(node) });
  };
  for (const d of sf.parseDiagnostics ?? []) {
    const p = sf.getLineAndCharacterOfPosition(d.start ?? 0);
    issues.push({
      code: 'TS_PARSE_ERROR',
      line: p.line + 1,
      column: p.character + 1,
      diagnostic: d.code,
    });
  }
  for (const ref of [
    ...sf.referencedFiles,
    ...sf.typeReferenceDirectives,
    ...sf.libReferenceDirectives,
  ]) {
    const p = sf.getLineAndCharacterOfPosition(ref.pos);
    issues.push({
      code: 'REFERENCE_DIRECTIVE_PENDING',
      line: p.line + 1,
      column: p.character + 1,
      specifier: ref.fileName,
    });
  }
  const visit = (n) => {
    if (ts.isMetaProperty(n) && n.keywordToken === ts.SyntaxKind.ImportKeyword) {
      const parent = n.parent;
      if (ts.isPropertyAccessExpression(parent) && parent.expression === n) {
        if (['glob', 'globEager'].includes(parent.name.text)) issue(parent, 'GLOB_PENDING');
        else if (parent.name.text !== 'env') issue(parent, 'IMPORT_META_PENDING');
      } else issue(n, 'IMPORT_META_PENDING'); // Includes computed access and destructuring.
    }
    if (ts.isImportDeclaration(n)) {
      const c = n.importClause;
      // Under verbatimModuleSyntax, import {type T} can emit import {}.
      // Only a whole-clause import type is guaranteed erased.
      edge(n, n.moduleSpecifier, c?.isTypeOnly ? 'type' : 'runtime', 'import');
      if (n.attributes) issue(n, 'IMPORT_ATTRIBUTES_PENDING');
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier) {
      edge(n, n.moduleSpecifier, n.isTypeOnly ? 'type' : 'runtime', 'reexport');
      if (!n.exportClause) issue(n, 'WILDCARD_REEXPORT');
      if (n.attributes) issue(n, 'IMPORT_ATTRIBUTES_PENDING');
    } else if (ts.isImportTypeNode(n)) {
      const literal = ts.isLiteralTypeNode(n.argument) ? n.argument.literal : undefined;
      edge(n, literal, 'type', 'import-type-expression');
      if (n.attributes) issue(n, 'IMPORT_ATTRIBUTES_PENDING');
    } else if (ts.isImportEqualsDeclaration(n)) {
      issue(n, 'IMPORT_EQUALS_UNSUPPORTED');
    } else if (ts.isCallExpression(n)) {
      if (n.expression.kind === ts.SyntaxKind.ImportKeyword) {
        edge(n, n.arguments[0], 'runtime', 'dynamic-import');
        if (n.arguments.length !== 1) issue(n, 'DYNAMIC_IMPORT_OPTIONS_PENDING');
      } else if (
        ts.isIdentifier(n.expression) &&
        ['require', 'eval', 'Function'].includes(n.expression.text)
      ) {
        issue(n, 'UNSUPPORTED_LOADER');
      } else if (ts.isPropertyAccessExpression(n.expression)) {
        const name = n.expression.name.text;
        if (
          name === 'require' ||
          (name === 'resolve' && n.expression.expression.getText(sf) === 'require')
        )
          issue(n, 'UNSUPPORTED_LOADER');
      }
    } else if (
      ts.isNewExpression(n) &&
      ts.isIdentifier(n.expression) &&
      ['Function', 'Worker', 'SharedWorker', 'URL'].includes(n.expression.text)
    ) {
      issue(n, 'CONSTRUCTOR_REVIEW_PENDING');
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { edges, issues };
}
