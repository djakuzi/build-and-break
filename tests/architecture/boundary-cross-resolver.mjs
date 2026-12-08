// F04.6: compare canonical project-file targets in real resolver environments.
// An agreement is not an architecture permission. Package declaration/runtime
// entrypoints are intentionally not equated; they need package-specific review.
import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';
import { privateDeclaration, privateJs } from './private-rapier.mjs';

export function candidateAliases(root) {
  return [
    { find: /^@engine$/, replacement: join(root, 'engine/src/index.ts') },
    { find: /^@game$/, replacement: join(root, 'game/src/index.ts') },
    { find: /^@\//, replacement: join(root, 'apps/client/src') + '/' },
  ];
}
function canonical(root, id) {
  if (
    typeof id !== 'string' ||
    !isAbsolute(id) ||
    id.includes('?') ||
    id.includes('#') ||
    id.includes('\0')
  )
    return null;
  try {
    const real = realpathSync(id);
    if (!statSync(real).isFile()) return null;
    const rel = relative(root, real);
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) return null;
    return rel.split(sep).join('/');
  } catch {
    return null;
  }
}
export async function compareResolvers({
  root,
  resolver,
  viteEnvironment,
  vitestEnvironment,
  from,
  specifier,
  kind = 'runtime',
}) {
  const edge = resolver.resolveEdge(from, {
    specifier,
    kind,
    syntax: 'cross-resolver',
    line: 1,
    column: 1,
  });
  if (!edge.to || edge.external)
    return { from, specifier, code: 'BASELINE_UNRESOLVED_OR_EXTERNAL', edge };
  const baseline = canonical(root, join(root, edge.to));
  const runtimeTarget = edge.to === privateDeclaration ? privateJs : baseline;
  const results = {};
  for (const [name, env] of [
    ['vite', viteEnvironment],
    ['vitest', vitestEnvironment],
  ]) {
    if (typeof env?.pluginContainer?.resolveId !== 'function')
      throw Error('Missing actual ' + name + ' resolver');
    const r = await env.pluginContainer.resolveId(specifier, join(root, from));
    results[name] = r && !r.external ? canonical(root, r.id) : null;
  }
  const agreement = !!baseline && Object.values(results).every((p) => p === runtimeTarget);
  return {
    from,
    specifier,
    kind,
    baseline,
    baselineKind:
      edge.to === privateDeclaration
        ? 'VERIFIED_PRIVATE_PROJECTION'
        : edge.to.endsWith('.vue')
          ? 'SFC_EXPLICIT_PATH'
          : 'TYPESCRIPT',
    ...(edge.to === privateDeclaration ? { runtimeTarget } : {}),
    ...results,
    agreement,
    policy: edge.code,
    code: !agreement ? 'RESOLVER_MISMATCH' : edge.allowed ? 'ALLOW' : edge.code,
  };
}
