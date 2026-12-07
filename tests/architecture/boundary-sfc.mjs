// F04.3: parse SFCs with the reviewed Vue package, not regex extraction.
import { parse, compileTemplate } from 'vue/compiler-sfc';
import { extractTsEdges } from './boundary-ts-ast.mjs';

export function extractSfcEdges(file, source) {
  const edges = [],
    issues = [];
  const issue = (code, block, extra = {}) =>
    issues.push({
      code,
      line: block?.loc?.start?.line ?? 1,
      column: block?.loc?.start?.column ?? 1,
      ...extra,
    });
  let result;
  try {
    result = parse(source, { filename: file, sourceMap: false });
  } catch (e) {
    issue('SFC_PARSE_ERROR', null, { message: String(e) });
    return { edges, issues };
  }
  const { descriptor: d, errors } = result;
  for (const e of errors)
    issue('SFC_PARSE_ERROR', null, {
      message: typeof e === 'string' ? e : e.message,
      line: e.loc?.start?.line ?? 1,
      column: e.loc?.start?.column ?? 1,
    });
  const merge = (parsed, block, syntax, generated = false) => {
    const map = (x) => ({
      ...x,
      line: generated ? block.loc.start.line : block.loc.start.line + x.line - 1,
      column: generated
        ? block.loc.start.column
        : x.line === 1
          ? block.loc.start.column + x.column - 1
          : x.column,
      block: syntax,
    });
    edges.push(...parsed.edges.map(map));
    issues.push(...parsed.issues.map(map));
  };
  for (const [name, b] of [
    ['script', d.script],
    ['script-setup', d.scriptSetup],
  ]) {
    if (!b) continue;
    if (b.lang !== 'ts') {
      issue('SFC_SCRIPT_LANG', b, { lang: b.lang ?? 'js' });
      continue;
    }
    if (b.src) {
      if (name === 'script-setup') issue('SFC_SETUP_SRC_UNSUPPORTED', b);
      else
        edges.push({
          specifier: b.src,
          kind: 'runtime',
          syntax: 'sfc-script-src',
          line: b.loc.start.line,
          column: b.loc.start.column,
          block: name,
        });
    } else merge(extractTsEdges(file, b.content), b, name);
  }
  if (d.template) {
    const b = d.template;
    if (b.src) {
      edges.push({
        specifier: b.src,
        kind: 'runtime',
        syntax: 'sfc-template-src',
        line: b.loc.start.line,
        column: b.loc.start.column,
      });
      issue('SFC_TEMPLATE_SRC_PENDING', b);
    } else if (b.lang && b.lang !== 'html') issue('SFC_TEMPLATE_LANG', b);
    else {
      try {
        const c = compileTemplate({
          source: b.content,
          filename: file,
          id: 'boundary-fixture',
          compilerOptions: { isTS: true },
        });
        for (const e of c.errors)
          issue('SFC_TEMPLATE_ERROR', b, { message: typeof e === 'string' ? e : e.message });
        // Includes compiler-generated imports and dynamic expressions. Locations
        // identify the originating template block, not generated JS coordinates.
        merge(extractTsEdges(file, c.code), b, 'template-generated', true);
      } catch (e) {
        issue('SFC_TEMPLATE_ERROR', b, { message: String(e) });
      }
    }
  }
  for (const b of d.styles) {
    if (b.src)
      edges.push({
        specifier: b.src,
        kind: 'runtime',
        syntax: 'sfc-style-src',
        line: b.loc.start.line,
        column: b.loc.start.column,
      });
    // CSS, preprocessors and asset URLs are not silently treated as safe.
    issue('SFC_STYLE_PENDING', b);
  }
  for (const b of d.customBlocks) issue('SFC_CUSTOM_BLOCK', b, { type: b.type });
  return { edges, issues };
}
