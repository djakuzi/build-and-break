// Foundation scope may acknowledge absent headless roots; actual scope never does.
import { lstatSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { createVitest } from 'vitest/node';
import { inspectArchitecture } from '../architecture/boundary-gate.mjs';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const mode = process.argv[2];
const expectedBlockers = [
  'HEADLESS_CONTEXT_NOT_RUN',
  'REQUIRED_ROOT_MISSING:engine/src/index.ts',
  'REQUIRED_ROOT_MISSING:game/src/index.ts',
];
function absent(path) {
  try {
    lstatSync(join(root, path));
    return false;
  } catch (error) {
    if (error.code === 'ENOENT') return true;
    throw error;
  }
}

if (process.argv.length !== 3 || !['--foundation', '--actual'].includes(mode)) {
  console.error('Use architecture-check.mjs --foundation|--actual');
  process.exitCode = 2;
} else {
  let vite, vitest;
  let result;
  let status = 'FAIL';
  try {
    vite = await createServer({
      configFile: join(root, 'apps/client/vite.config.ts'),
      server: { middlewareMode: true, watch: null, ws: false },
      optimizeDeps: { noDiscovery: true, include: [] },
      logLevel: 'error',
    });
    vitest = await createVitest(
      'test',
      { root, config: join(root, 'vitest.config.ts'), watch: false },
      { server: { watch: null, ws: false }, logLevel: 'error' },
    );
    const project = vitest.projects.find((p) => p.name === 'client-ui');
    if (!project) throw Error('Required client-ui resolver is unavailable');
    result = await inspectArchitecture({
      root,
      requirePrivate: true,
      viteEnvironment: vite.environments.client,
      vitestEnvironment: project.vite.environments.ssr,
    });
    const blockers = result.blockers.map((b) => b.code + (b.path ? ':' + b.path : '')).sort();
    const plannedAbsence =
      absent('engine/src') &&
      absent('game/src') &&
      JSON.stringify(blockers) === JSON.stringify(expectedBlockers);
    if (result.status === 'FOUNDATION_FIXTURE_SCOPE_PASS') {
      status = 'ACTUAL_ARCHITECTURE_SCOPE_PASS';
    } else if (
      mode === '--foundation' &&
      result.status === 'BLOCKED' &&
      plannedAbsence &&
      result.issues.length === 0 &&
      result.comparisons.length > 0
    ) {
      status = 'FOUNDATION_ARCHITECTURE_SCOPE_PASS';
    } else if (result.status === 'BLOCKED' || result.status === 'NOT_RUN') {
      status = result.status;
    }
  } catch (error) {
    result = {
      status: 'FAIL',
      issues: [{ code: 'ARCHITECTURE_EXECUTION_ERROR', message: String(error) }],
    };
  } finally {
    const closed = await Promise.allSettled([vitest?.close(), vite?.close()]);
    if (closed.some((x) => x.status === 'rejected')) status = 'FAIL';
  }
  console.log('F07_ARCHITECTURE_REPORT ' + JSON.stringify({ status, mode, actual: result }));
  process.exitCode = status.endsWith('_PASS')
    ? 0
    : status === 'BLOCKED' || status === 'NOT_RUN'
      ? 2
      : 1;
}
