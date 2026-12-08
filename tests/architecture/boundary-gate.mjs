// F04.7: integrated Foundation gate. Never treats an empty tree, missing
// resolver context or incomplete coverage as an unconditional production PASS.
import { realpathSync } from 'node:fs';
import { createBoundaryResolver } from './boundary-resolver.mjs';
import { analyzeDependencyGraph } from './boundary-graph.mjs';
import { inspectHeadlessDeclarations } from './boundary-declarations.mjs';
import { compareResolvers } from './boundary-cross-resolver.mjs';
import {
  inspectPrivateRapier,
  privateSource,
  privateDeclaration,
  privateConsumer,
  publicPhysicsConsumer,
  publicPhysicsTypes,
  publicPhysicsEntry,
  sdkName,
} from './private-rapier.mjs';

const required = [
  'engine/src/index.ts',
  'game/src/index.ts',
  'apps/client/src/main.ts',
  'apps/client/src/App.vue',
];
export async function inspectArchitecture({
  root: input,
  viteEnvironment,
  vitestEnvironment,
  requirePrivate = false,
}) {
  const root = realpathSync(input),
    resolver = createBoundaryResolver(root);
  const scan = resolver.scan();
  const { outputs: _outputs, ...privateRapier } = inspectPrivateRapier(root, requirePrivate);
  if (privateRapier.status === 'PASS') {
    if (
      ![
        privateSource,
        privateDeclaration,
        privateConsumer,
        publicPhysicsConsumer,
        publicPhysicsTypes,
        publicPhysicsEntry,
      ].every((p) => scan.files.includes(p))
    ) {
      scan.issues.push({ code: 'PRIVATE_GRAPH_UNSCANNED' });
    } else {
      const requiredEdges = ['runtime', 'type'].every((kind) =>
        scan.edges.some(
          (edge) =>
            edge.from === privateConsumer &&
            edge.to === privateDeclaration &&
            edge.kind === kind &&
            edge.allowed,
        ),
      );
      const sdkEdge = scan.edges.some(
        (edge) =>
          edge.from === privateSource &&
          edge.specifier === sdkName &&
          edge.kind === 'runtime' &&
          edge.external &&
          edge.allowed,
      );
      const publicEdge = scan.edges.some(
        (edge) =>
          edge.from === publicPhysicsConsumer &&
          edge.to === privateDeclaration &&
          edge.kind === 'runtime' &&
          edge.allowed,
      );
      if (!requiredEdges || !sdkEdge || !publicEdge)
        scan.issues.push({ code: 'PRIVATE_GRAPH_EDGE_MISSING' });
      scan.edges.push({
        from: privateDeclaration,
        to: privateSource,
        kind: 'runtime',
        syntax: 'verified-generated-source',
        allowed: true,
        external: false,
        code: 'ALLOW',
      });
    }
  }
  const graph = analyzeDependencyGraph(scan);
  const declarations = inspectHeadlessDeclarations(root, scan);
  const issues = [...graph.issues, ...declarations.issues, ...privateRapier.issues];
  const blockers = [],
    comparisons = [],
    externalEdges = [];
  for (const path of required)
    if (!scan.files.includes(path)) blockers.push({ code: 'REQUIRED_ROOT_MISSING', path });
  const ready = [viteEnvironment, vitestEnvironment].every(
    (e) => typeof e?.pluginContainer?.resolveId === 'function',
  );
  if (!ready) blockers.push({ code: 'RESOLVER_CONTEXT_MISSING' });
  for (const edge of scan.edges) {
    if (!edge.allowed) continue;
    if (edge.syntax === 'verified-generated-source') continue;
    if (edge.external) {
      // TS declaration entry and actual runtime export need distinct checks.
      // Keep every external edge visible; F05/F06/F07 qualify actual consumers.
      externalEdges.push(edge);
      continue;
    }
    if (!ready) continue;
    try {
      const r = await compareResolvers({
        root,
        resolver,
        viteEnvironment,
        vitestEnvironment,
        from: edge.from,
        specifier: edge.specifier,
        kind: edge.kind,
      });
      comparisons.push(r);
      if (r.code !== 'ALLOW') issues.push({ ...r, line: edge.line, column: edge.column });
    } catch (error) {
      issues.push({
        code: 'RESOLVER_EXECUTION_ERROR',
        from: edge.from,
        specifier: edge.specifier,
        message: String(error),
      });
    }
  }
  if (declarations.status === 'NOT_RUN') blockers.push({ code: 'HEADLESS_CONTEXT_NOT_RUN' });
  if (!comparisons.length) blockers.push({ code: 'NO_PROJECT_RESOLVER_COMPARISONS' });
  const status = issues.length
    ? 'FAIL'
    : !scan.files.length
      ? 'NOT_RUN'
      : blockers.length
        ? 'BLOCKED'
        : 'FOUNDATION_FIXTURE_SCOPE_PASS';
  return {
    status,
    scope: 'FOUNDATION_SOURCE_AND_CANDIDATE_RESOLVERS',
    files: scan.files,
    issues,
    blockers,
    graph: graph.metrics,
    declarations: declarations.contexts,
    privateRapier,
    comparisons,
    externalEdges,
  };
}
