// Distinguish missing production roots from successful actual compilation.
// Only the explicit Foundation aggregate accepts the planned absence of
// both headless source roots, and it must run the real F03 compiler fixtures.
import { existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import { inspectPrivateRapier } from '../architecture/private-rapier.mjs';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const contexts = {
  engine: ['engine/tsconfig.json', 'typescript/bin/tsc', 'engine/src'],
  game: ['game/tsconfig.json', 'typescript/bin/tsc', 'game/src'],
  client: ['apps/client/tsconfig.app.json', 'vue-tsc/bin/vue-tsc.js'],
  tools: ['tsconfig.node.json', 'typescript/bin/tsc'],
  'engine-test': ['engine/tsconfig.test.json', 'typescript/bin/tsc'],
  'game-test': ['game/tsconfig.test.json', 'typescript/bin/tsc'],
  'client-pure-test': ['apps/client/tsconfig.test.pure.json', 'typescript/bin/tsc'],
  'client-ui-test': ['apps/client/tsconfig.test.ui.json', 'vue-tsc/bin/vue-tsc.js'],
  'e2e-test': ['tests/e2e/tsconfig.test.json', 'typescript/bin/tsc'],
};
const testNames = ['engine-test', 'game-test', 'client-pure-test', 'client-ui-test', 'e2e-test'];
const results = [];
function emit(context, status, extra = {}) {
  const row = { context, status, ...extra };
  results.push(row);
  console.log('F07_TYPECHECK ' + JSON.stringify(row));
  return row;
}
function execute(bin, args) {
  const r = spawnSync(process.execPath, [bin, ...args], {
    cwd: root,
    stdio: 'inherit',
    timeout: 120000,
  });
  return !r.error && !r.signal && Number.isInteger(r.status) ? r.status : 1;
}
function compile(name) {
  const [config, bin, sourceRoot] = contexts[name];
  if (name === 'engine') {
    const { outputs: _outputs, ...privateRapier } = inspectPrivateRapier(root, true);
    console.log('F10_PRIVATE_TYPECHECK ' + JSON.stringify(privateRapier));
    if (privateRapier.status !== 'PASS')
      return emit(name, 'FAIL', { reason: 'PRIVATE_COMPILER_BOUNDARY' });
  }
  if (sourceRoot) {
    const path = join(root, config);
    const parsed = ts.readConfigFile(path, ts.sys.readFile);
    if (parsed.error)
      return emit(name, 'FAIL', { reason: 'CONFIG_READ_FAILED', code: parsed.error.code });
    const p = ts.parseJsonConfigFileContent(
      parsed.config,
      ts.sys,
      join(root, name),
      undefined,
      path,
    );
    if (
      !p.fileNames.length &&
      p.errors.length === 1 &&
      p.errors[0].code === 18003 &&
      !existsSync(join(root, sourceRoot))
    )
      return emit(name, 'NOT_RUN', { reason: 'FOUNDATION_SOURCE_ROOT_ABSENT' });
  }
  const exit = execute(join(root, 'node_modules', bin), ['-p', config, '--pretty', 'false']);
  return emit(name, exit === 0 ? 'PASS' : 'FAIL', { exit });
}
const arg = process.argv[2];
if (
  process.argv.length !== 3 ||
  !['engine', 'game', 'client', 'tools', 'tests', 'foundation'].includes(arg)
) {
  console.error('Use typecheck.mjs engine|game|client|tools|tests|foundation');
  process.exitCode = 2;
} else if (arg === 'foundation') {
  // A partial headless implementation is not the initial empty-root scope.
  const headless = ['engine', 'game'].map(compile);
  const rest = ['client', 'tools', ...testNames].map(compile);
  const missing = headless.filter((r) => r.status === 'NOT_RUN').length;
  let status = 'FAIL';
  if (rest.every((r) => r.status === 'PASS') && headless.every((r) => r.status === 'PASS'))
    status = 'ACTUAL_TYPECHECK_PASS';
  else if (rest.every((r) => r.status === 'PASS') && missing === 2) {
    const exit = execute(join(root, 'tests/architecture/type-contexts.mjs'), []);
    if (exit === 0) status = 'FOUNDATION_TYPE_CONTEXT_SCOPE_PASS';
  }
  console.log(
    'F07_TYPECHECK_SUMMARY ' +
      JSON.stringify({
        status,
        actualHeadless: missing === 2 ? 'NOT_RUN' : headless.map((r) => r.status),
        results,
      }),
  );
  if (status === 'FAIL') process.exitCode = 1;
} else {
  const actual = (arg === 'tests' ? testNames : [arg]).map(compile);
  if (actual.some((r) => r.status === 'FAIL')) process.exitCode = 1;
  else if (actual.some((r) => r.status === 'NOT_RUN')) process.exitCode = 2;
}
