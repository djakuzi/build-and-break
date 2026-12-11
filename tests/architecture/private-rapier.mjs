// F10: exact private compiler projection. No production code is executed here.
import ts from 'typescript';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { extractTsEdges } from './boundary-ts-ast.mjs';

export const privateSource = 'engine/src/physics/backend/rapier.adapter.ts';
export const privateJs = 'engine/src/physics/backend/rapier.generated.js';
export const privateDeclaration = 'engine/src/physics/backend/rapier.generated.d.ts';
export const privateConsumer = 'engine/src/physics/backend/qualificationWorld.ts';
export const publicPhysicsConsumer = 'engine/src/physics/world/createPhysicsWorld.ts';
export const publicPhysicsTypes = 'engine/src/physics/world/world.types.ts';
export const publicPhysicsEntry = 'engine/src/physics/index.ts';
export const privateConfig = 'engine/tsconfig.rapier.json';
export const sdkName = '@dimforge/rapier3d-compat';
const vendorHashes = {
  'dist/coarena.d.ts': '725e23eb72608995aa389ae6acbd6f719c13a8eae665c1e6c0012b0e6675803c',
  'dist/control/character_controller.d.ts':
    '9e8315c9f474d0b4960792b6c12ed4c10aef49758f2c7e400425877860c06da0',
  'dist/control/index.d.ts': '924ad716eea184c044910281e437cbb3a22802d0bb5e4ab02da6d7cd384762bf',
  'dist/control/pid_controller.d.ts':
    'b891ce0325ce16c36a440ee3ff2aa967c9b2b8a5479ea21120e7e9b8218cbee8',
  'dist/control/ray_cast_vehicle_controller.d.ts':
    '448c4cfcf9a15895d6506fc4acb12d770f5d12ec2aad7821ef108a60d76f15ef',
  'dist/dynamics/ccd_solver.d.ts':
    'f103aa89570932ae3d2257763cc9de257e608ed33ae052edf11aecdf2fe5c6c4',
  'dist/dynamics/coefficient_combine_rule.d.ts':
    'ff3b75425ae1a5e723087a077061883092b7c8b87ca39418ae9e901f19fe2338',
  'dist/dynamics/impulse_joint_set.d.ts':
    '7725508db200d2294ccd0037713496f093093abaa0fcdf651212147597efc577',
  'dist/dynamics/impulse_joint.d.ts':
    'a1aff477394dbc65568d0870ab89ffbdfb33f2ba7244f3c818ff0886f820c385',
  'dist/dynamics/index.d.ts': 'fc56cbf2661969c926ebbb4b099ba58cac44a2f204ee51656096764c0cfb4e09',
  'dist/dynamics/integration_parameters.d.ts':
    '8c3c37ea2972a4835100ab6e6d2687b4c8c0b828f9f600821813e602e8fcf952',
  'dist/dynamics/island_manager.d.ts':
    '555d769b11e202f31d2ed3524300ee6c266b82920865456527731b5de7824170',
  'dist/dynamics/multibody_joint_set.d.ts':
    '887ba0d3284d495a6b9be7f933570e3d8155ae4af580bede84f4eabc44085395',
  'dist/dynamics/multibody_joint.d.ts':
    'ae09009ba5f98a51d14cb8d7443b253e8792f25d0ec38123c735fd76404e53ae',
  'dist/dynamics/rigid_body_set.d.ts':
    'a168d96fc6c209a82269ecd9c761513f857e4b52162304d72ea87654624f79cf',
  'dist/dynamics/rigid_body.d.ts':
    'fba7353bae14afb9d22a355660ff346cab33627626d84c3d520cf3267e1e1695',
  'dist/dynamics/soft_body_set.d.ts':
    'c06b58b0563d88256550f5bf216ee913be85419f13aec3d3b7a5e20c2408e6ee',
  'dist/dynamics/soft_body.d.ts':
    'a2e4260ea869de8f853a8b6c5f725c3d12c4ce52fb3440035bde65504a479420',
  'dist/exports.d.ts': '025e7d2d5951e63fdb1d32875f95a6afc5ffacc89255fc6544bb914ad0cc2898',
  'dist/geometry/broad_phase.d.ts':
    '5870e3157e830b643508a95d61547765e0bb6e62cfa3c7f52d224f4e78a36900',
  'dist/geometry/collider_set.d.ts':
    'f7a6e6e727a72a4f5c1d33a13b444a1aa5ed3b51d5d69fedbbba89fc3cdef21a',
  'dist/geometry/collider.d.ts': 'fc595f8e8f1a1106aaed0f377c63f0dd2d2d88d25e0b88a860c1e975677ea75e',
  'dist/geometry/contact.d.ts': '1766cb07e0fa8b0eadcc1f3c0431d4d400cf441c7eb1a9ded1f523ff6badfd3d',
  'dist/geometry/feature.d.ts': '2e8a26bcf5dcc690d5bcd53bcb268fc9841d730ba7a6d6d2deea219b684a1fd9',
  'dist/geometry/index.d.ts': 'c4901a47ca09589f782af8f7f73bf4102c53cf10f07f36f02c7fe5b81b0ab897',
  'dist/geometry/interaction_groups.d.ts':
    '5f3f913e4942c29f5c924f12ba42661d4fe52ca21f8d00ab8b5cb58d402066fa',
  'dist/geometry/narrow_phase.d.ts':
    '4789e2241ff3e1f113f4a30e480f394ba66e71f2cb3c64a494bad9ad9e212d64',
  'dist/geometry/point.d.ts': '6bee78f28570d268b7b850df501d88bb4f29791bd67bc9d015cab1472cfdbdf2',
  'dist/geometry/ray.d.ts': 'dcd44303a53f9345cc57728c1c31c7261966f59a6abfa9364b8e7d08215c4bab',
  'dist/geometry/shape.d.ts': 'b0e43db4e4bb5f72fccaff3bb4bd6151e67f8587e98352a1f5263b104946a8b6',
  'dist/geometry/toi.d.ts': '61d02f90b3ebd4824c095baa86a6982fd771873d3c664ab98f6376dfead914f3',
  'dist/init.d.ts': 'eda2bd8fb187e2087babff76ef5b01a7cc8c563ee7d2749f9e3dc91245bc4f57',
  'dist/math.d.ts': 'bdb9c07fca94b2c8a03b3a6a17f7e3e98622f6df0de15c8cfce9a508dd7182d4',
  'dist/pipeline/debug_render_pipeline.d.ts':
    'bb9dc8e4761e623d2ea89d5a77ca332b2d40bbb22b5672134c94daf09f84ded5',
  'dist/pipeline/event_queue.d.ts':
    '53e67e99cef9780c2c4acb445494f60df3908f98cd1c3e74359ca230480f1ba6',
  'dist/pipeline/index.d.ts': 'c4b89c3eeef14aa0c0fdf471ffc31918b2488ed751718cb67e5278f71d018b23',
  'dist/pipeline/physics_hooks.d.ts':
    'b540920dc7cb3fcd9f337cb53c2e30e029d1dd0a7fe0529229302dff4248a70b',
  'dist/pipeline/physics_pipeline.d.ts':
    '983de8c13b87d358ce7fc313fd9b42b6984469376b7c995077de357c4a04aff5',
  'dist/pipeline/query_pipeline.d.ts':
    'd6f67708340458125b830c5c7ccbc99321a713fddea99e58077377dc15378010',
  'dist/pipeline/serialization_pipeline.d.ts':
    '3c9cfaa21c1af78a7c013f464c188aebc291c17b38bfe49e67655e7e3b560df0',
  'dist/pipeline/world.d.ts': '427ab396be6d8a628bac322ce8bdf7792a5ff0e3a161c64e5de1f1434d40079d',
  'dist/rapier_wasm3d_bg.wasm.d.ts':
    '54955c83fb2b1443bbcda61b18669bcdb520b527fc53c8bb21fce2402787d742',
  'dist/rapier_wasm3d.d.ts': '2f6b7f3ed27b9d94695969a3592548e15dd3550f03031fd90b6badcbf5b1bd63',
  'dist/rapier.d.ts': 'd38a78daa72781b6fe046cd95e76c55924b4acde46409ca9705ca326642d2b10',
  'dist/raw.d.ts': 'd8c9d61ab63a35b5db813dddfee3c29b2fe4bf9504758a4fe8b20d4a44382824',
};
const require = createRequire(import.meta.url);
const tsLib = realpathSync(dirname(require.resolve('typescript')));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const slash = (path) => path.replaceAll('\\', '/');
const expectedLibs = ['lib.es2022.d.ts', 'lib.esnext.disposable.d.ts', 'lib.dom.d.ts'];
const allowedLibs = /^lib\.(?:es\d*|esnext)(?:\.[a-z0-9.]+)?\.d\.ts$/i;
const denied = new Set([
  'globalThis',
  'window',
  'document',
  'navigator',
  'process',
  'require',
  'fetch',
  'WebAssembly',
  'Date',
  'performance',
  'crypto',
  'eval',
  'Function',
  'setTimeout',
  'setInterval',
  'queueMicrotask',
  'Math',
  'Intl',
]);

// PH01 public seam: exact named import and export topology, no generated type
// aliases in the authored public contract or inferred public return signatures.
function inspectPublicSeam(root, issue) {
  const values = [
    'preparePhysicsRuntime',
    'getPhysicsRuntimeStatus',
    'createPhysicsWorld',
    'createPhysicsGeometryWorld',
    'createPhysicsSimulationWorld',
    'createPhysicsPassiveJointWorld',
    'restorePhysicsWorld',
  ];
  const types = [
    'tPhysicsProfile',
    'tPhysicsRuntimeStatus',
    'iPhysicsBodyRef',
    'iPhysicsColliderRef',
    'iPhysicsJointRef',
    'iPhysicsBodyKey',
    'iPhysicsColliderKey',
    'iPhysicsJointKey',
    'iPhysicsSnapshot',
    'iPhysicsAssociations',
    'iPhysicsCapturedWorld',
    'iPhysicsRestoredWorld',
    'iPhysicsWorld',
    'iGeometryVector',
    'iGeometryQuaternion',
    'iGeometryPose',
    'iGeometryBodyRef',
    'iGeometryColliderRef',
    'iGeometryFilter',
    'iGeometryColliderDescriptor',
    'iGeometryMassProperties',
    'iPhysicsGeometryWorld',
    'iSimulationConfig',
    'iSimulationBodyRef',
    'iSimulationColliderRef',
    'iSimulationGroups',
    'iSimulationColliderDescriptor',
    'iSimulationBodyDescriptor',
    'iSimulationBodyState',
    'iSimulationCollisionObservation',
    'iSimulationForceObservation',
    'iSimulationManifoldObservation',
    'iSimulationStepObservation',
    'iPhysicsSimulationWorld',
    'iPassiveJointConfig',
    'iPassiveBodyRef',
    'iPassiveColliderRef',
    'iPassiveJointRef',
    'iPassiveBodyDescriptor',
    'iPassiveJointDescriptor',
    'iPassiveBodyState',
    'iPassiveJointState',
    'iPassiveStepObservation',
    'iPhysicsPassiveJointWorld',
  ];
  const paths = [
    publicPhysicsConsumer,
    publicPhysicsTypes,
    publicPhysicsEntry,
    'engine/src/index.ts',
  ];
  const files = new Map();
  for (const path of paths) {
    const full = join(root, path);
    if (!existsSync(full) || !lstatSync(full).isFile() || realpathSync(full) !== full) {
      issue('PRIVATE_PUBLIC_PATH_MISSING', path);
      continue;
    }
    files.set(
      path,
      ts.createSourceFile(full, readFileSync(full, 'utf8'), ts.ScriptTarget.ES2022, true),
    );
  }
  if (files.size !== paths.length) return;
  const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  const named = (clause) =>
    clause && ts.isNamedImports(clause)
      ? clause.elements.map((x) => (x.propertyName || x.isTypeOnly ? '' : x.name.text))
      : [];
  const consumer = files.get(publicPhysicsConsumer);
  const imports = consumer.statements.filter(ts.isImportDeclaration);
  const generated = imports.filter(
    (x) => x.moduleSpecifier.text === '../backend/rapier.generated.js',
  );
  const authored = imports.filter((x) => x.moduleSpecifier.text === './world.types');
  if (
    imports.length !== 2 ||
    generated.length !== 1 ||
    authored.length !== 1 ||
    generated[0].importClause?.isTypeOnly ||
    generated[0].importClause?.name ||
    !same(named(generated[0].importClause?.namedBindings), [
      'createOwnedWorld',
      'createOwnedGeometryWorld',
      'createOwnedSimulationWorld',
      'createOwnedPassiveJointWorld',
      'getRuntimeStatus',
      'prepareRuntime',
      'restoreOwnedWorld',
    ]) ||
    !authored[0].importClause?.isTypeOnly ||
    authored[0].importClause?.name ||
    !same(named(authored[0].importClause?.namedBindings), [
      'iPhysicsRestoredWorld',
      'iPhysicsGeometryWorld',
      'iPhysicsSimulationWorld',
      'iPassiveJointConfig',
      'iPhysicsPassiveJointWorld',
      'iSimulationConfig',
      'iPhysicsSnapshot',
      'iPhysicsWorld',
      'tPhysicsProfile',
      'tPhysicsRuntimeStatus',
    ])
  )
    issue('PRIVATE_PUBLIC_IMPORT_POLICY', publicPhysicsConsumer);
  const signatures = {
    preparePhysicsRuntime: 'Promise<void>',
    getPhysicsRuntimeStatus: 'tPhysicsRuntimeStatus',
    createPhysicsWorld: 'iPhysicsWorld',
    createPhysicsGeometryWorld: 'iPhysicsGeometryWorld',
    createPhysicsSimulationWorld: 'iPhysicsSimulationWorld',
    createPhysicsPassiveJointWorld: 'iPhysicsPassiveJointWorld',
    restorePhysicsWorld: 'iPhysicsRestoredWorld',
  };
  const exported = [];
  for (const s of consumer.statements) {
    if (ts.isImportDeclaration(s)) continue;
    if (!ts.isFunctionDeclaration(s) || !s.name || !s.body) {
      issue('PRIVATE_PUBLIC_COMPOSITION_POLICY', publicPhysicsConsumer);
      continue;
    }
    const isExport = s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!isExport) {
      if (s.name.text !== 'validateProfile')
        issue('PRIVATE_PUBLIC_COMPOSITION_POLICY', s.name.text);
      continue;
    }
    exported.push(s.name.text);
    if (
      !Object.hasOwn(signatures, s.name.text) ||
      s.type?.getText(consumer) !== signatures[s.name.text]
    )
      issue('PRIVATE_PUBLIC_SIGNATURE', s.name.text);
  }
  if (!same(exported, values)) issue('PRIVATE_PUBLIC_EXPORT_POLICY', publicPhysicsConsumer);
  const contract = files.get(publicPhysicsTypes);
  const typeNames = [];
  for (const s of contract.statements) {
    if (
      (!ts.isInterfaceDeclaration(s) && !ts.isTypeAliasDeclaration(s)) ||
      !s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    )
      issue('PRIVATE_PUBLIC_TYPE_POLICY', publicPhysicsTypes);
    else typeNames.push(s.name.text);
  }
  if (!same(typeNames, types)) issue('PRIVATE_PUBLIC_TYPE_POLICY', publicPhysicsTypes);
  const typeEdges = extractTsEdges(publicPhysicsTypes, contract.text);
  if (typeEdges.edges.length || typeEdges.issues.length)
    issue('PRIVATE_PUBLIC_TYPE_POLICY', publicPhysicsTypes);
  for (const [path, expected] of [
    [
      publicPhysicsEntry,
      [
        ['./world/createPhysicsWorld', false, values],
        ['./world/world.types', true, types],
      ],
    ],
    [
      'engine/src/index.ts',
      [
        ['./time/index', false, ['createFixedStep', 'getNextTick']],
        ['./time/index', true, ['iFixedStep']],
        ['./physics/index', false, values],
        ['./physics/index', true, types],
      ],
    ],
  ]) {
    const statements = files.get(path).statements;
    const valid =
      statements.length === expected.length &&
      expected.every(([module, isType, names]) =>
        statements.some(
          (s) =>
            ts.isExportDeclaration(s) &&
            s.moduleSpecifier?.text === module &&
            s.isTypeOnly === isType &&
            s.exportClause &&
            ts.isNamedExports(s.exportClause) &&
            same(
              s.exportClause.elements.map((x) =>
                x.propertyName || x.isTypeOnly ? '' : x.name.text,
              ),
              names,
            ),
        ),
      );
    if (!valid) issue('PRIVATE_PUBLIC_EXPORT_POLICY', path);
  }
}

function inspect(root, required, compare) {
  const issues = [];
  const issue = (code, detail) => issues.push({ code, detail });
  const targets = [privateSource, privateConfig, privateJs, privateDeclaration, privateConsumer];
  if (!required && targets.every((path) => !existsSync(join(root, path)))) {
    return { status: 'NOT_APPLICABLE', issues };
  }
  for (const path of [privateSource, privateConfig, privateConsumer]) {
    const full = join(root, path);
    if (!existsSync(full) || !lstatSync(full).isFile() || realpathSync(full) !== full) {
      issue('PRIVATE_SOURCE_MISSING_OR_NONCANONICAL', path);
    }
  }
  if (issues.length) return { status: 'FAIL', issues };
  inspectPublicSeam(root, issue);
  if (issues.length) return { status: 'FAIL', issues };
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const sdkRoot = realpathSync(join(root, 'node_modules', sdkName));
  const pkg = JSON.parse(readFileSync(join(sdkRoot, 'package.json'), 'utf8'));
  const entry = lock.packages['node_modules/' + sdkName];
  if (
    manifest.dependencies?.[sdkName] !== '0.21.0' ||
    pkg.version !== '0.21.0' ||
    pkg.license !== 'Apache-2.0' ||
    entry?.version !== '0.21.0' ||
    entry.integrity !==
      'sha512-tCl1HPGwOhn5aCQbgqWbOH+Nx/5fnr3IPAnzQuR7zIhC/raqi2yxC6LhvZqjdI2El5hQgY5RDAwDrAjAi2FdPA=='
  )
    issue('PRIVATE_SDK_IDENTITY', sdkName);
  for (const [path, expected] of Object.entries({
    'dist/rapier.mjs': '02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0',
    'dist/rapier_wasm3d_bg.wasm':
      '17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b',
    ...vendorHashes,
  })) {
    if (sha(readFileSync(join(sdkRoot, path))) !== expected) issue('PRIVATE_SDK_HASH', path);
  }

  const cfgPath = join(root, privateConfig);
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile);
  if (cfg.error)
    return { status: 'FAIL', issues: [{ code: 'PRIVATE_CONFIG_READ', detail: cfg.error.code }] };
  const parsed = ts.parseJsonConfigFileContent(
    cfg.config,
    ts.sys,
    dirname(cfgPath),
    undefined,
    cfgPath,
  );
  const o = parsed.options;
  const rawConfig = JSON.parse(readFileSync(cfgPath, 'utf8'));
  const expectedConfig = {
    extends: '../tsconfig.base.json',
    compilerOptions: {
      lib: ['ES2022', 'ESNext.Disposable', 'DOM'],
      types: [],
      noEmit: false,
      declaration: true,
      noEmitOnError: true,
    },
    files: ['src/physics/backend/rapier.adapter.ts'],
  };
  if (
    ts.version !== '6.0.3' ||
    JSON.stringify(rawConfig) !== JSON.stringify(expectedConfig) ||
    o.strictNullChecks === false ||
    o.noImplicitAny === false ||
    o.strictFunctionTypes === false ||
    o.skipDefaultLibCheck === true ||
    parsed.errors.length ||
    parsed.fileNames.length !== 1 ||
    parsed.fileNames[0] !== join(root, privateSource) ||
    JSON.stringify(o.lib) !== JSON.stringify(expectedLibs) ||
    JSON.stringify(o.types) !== '[]' ||
    o.strict !== true ||
    o.skipLibCheck !== false ||
    o.noEmit !== false ||
    o.declaration !== true ||
    o.noEmitOnError !== true ||
    o.target !== ts.ScriptTarget.ES2022 ||
    o.module !== ts.ModuleKind.ESNext ||
    o.moduleResolution !== ts.ModuleResolutionKind.Bundler ||
    o.noUncheckedIndexedAccess !== true ||
    o.exactOptionalPropertyTypes !== true ||
    o.verbatimModuleSyntax !== true ||
    o.erasableSyntaxOnly !== true ||
    o.allowJs ||
    o.paths ||
    o.outDir ||
    o.declarationDir ||
    o.sourceMap ||
    o.declarationMap
  )
    issue('PRIVATE_CONFIG_DRIFT', privateConfig);
  if (issues.length) return { status: 'FAIL', issues };
  const program = ts.createProgram(parsed.fileNames, o);
  const checker = program.getTypeChecker();
  const sf = program.getSourceFile(join(root, privateSource));
  const files = program.getSourceFiles();
  const vendor = [];
  for (const file of files) {
    const real = realpathSync(file.fileName);
    if (real === join(root, privateSource)) continue;
    const lib = slash(relative(tsLib, real));
    if (
      !lib.includes('/') &&
      lib !== '..' &&
      realpathSync(join(tsLib, lib)) === real &&
      (allowedLibs.test(lib) ||
        ['lib.dom.d.ts', 'lib.decorators.d.ts', 'lib.decorators.legacy.d.ts'].includes(lib))
    )
      continue;
    const v = slash(relative(sdkRoot, real));
    if (Object.hasOwn(vendorHashes, v)) {
      vendor.push(v);
      continue;
    }
    issue('PRIVATE_UNREVIEWED_COMPILER_INPUT', real);
  }
  if (vendor.length !== 43) issue('PRIVATE_VENDOR_CLOSURE_DRIFT', vendor.length);
  const edges = extractTsEdges(privateSource, sf.text);
  for (const entry of edges.issues) issue('PRIVATE_SOURCE_SYNTAX', entry.code);
  if (
    edges.edges.length !== 1 ||
    edges.edges[0].specifier !== sdkName ||
    edges.edges[0].kind !== 'runtime' ||
    edges.edges[0].syntax !== 'import'
  )
    issue('PRIVATE_IMPORT_POLICY', edges.edges);
  function visit(node) {
    if (ts.isModuleDeclaration(node)) issue('PRIVATE_AMBIENT_DECLARATION', node.getText(sf));
    if (ts.isIdentifier(node)) {
      const symbol = checker.getSymbolAtLocation(node);
      const declarations = symbol?.getDeclarations() ?? [];
      if (
        denied.has(node.text) ||
        declarations.some((d) =>
          /lib\.(?:dom|webworker)|@types\/node\//i.test(d.getSourceFile().fileName),
        )
      )
        issue('PRIVATE_PLATFORM_SYMBOL', node.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  for (const d of ts.getPreEmitDiagnostics(program)) {
    issue('PRIVATE_COMPILER_DIAGNOSTIC', {
      code: d.code,
      message: ts.flattenDiagnosticMessageText(d.messageText, ' '),
    });
  }
  if (issues.length) return { status: 'FAIL', issues, files: files.length, vendor: vendor.length };
  const outputs = {};
  const emitted = program.emit(undefined, (path, data) => {
    const name = slash(path);
    if (name.endsWith('/rapier.adapter.js')) outputs[privateJs] = data;
    else if (name.endsWith('/rapier.adapter.d.ts')) outputs[privateDeclaration] = data;
    else issue('PRIVATE_UNEXPECTED_EMIT', path);
  });
  if (emitted.emitSkipped || Object.keys(outputs).length !== 2)
    issue('PRIVATE_EMIT_MISSING', Object.keys(outputs));
  const declaration = outputs[privateDeclaration] ?? '';
  const generated = ts.createSourceFile(
    privateDeclaration,
    declaration,
    ts.ScriptTarget.ES2022,
    true,
  );
  // The PH03 discriminated union retains its exact original AST policy.
  // Compare structure, not printer punctuation (e.g. the optional leading pipe).
  const neutral = ts.createSourceFile(
    publicPhysicsTypes,
    readFileSync(join(root, publicPhysicsTypes), 'utf8'),
    ts.ScriptTarget.ES2022,
    true,
  );
  const stateAliases = neutral.statements.filter(
    (s) => ts.isTypeAliasDeclaration(s) && s.name.text === 'iSimulationBodyState',
  );
  const commonStateFields = [
    ['pose', 'ref:iGeometryPose'],
    ['linearVelocityMetersPerSecond', 'ref:iGeometryVector'],
    ['angularVelocityRadiansPerSecond', 'ref:iGeometryVector'],
    ['sleeping', 'boolean'],
  ];
  const expectedStateShape = JSON.stringify([
    [['kind', 'literal:fixed'], ...commonStateFields],
    [
      ['kind', 'literal:dynamic'],
      ...commonStateFields,
      ['massKg', 'number'],
      ['localComMeters', 'ref:iGeometryVector'],
    ],
  ]);
  function stateShape(s) {
    if (
      !ts.isTypeAliasDeclaration(s) ||
      s.name.text !== 'iSimulationBodyState' ||
      s.typeParameters ||
      !s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ||
      s.modifiers.some(
        (m) => m.kind !== ts.SyntaxKind.ExportKeyword && m.kind !== ts.SyntaxKind.DeclareKeyword,
      ) ||
      !ts.isUnionTypeNode(s.type) ||
      s.type.types.length !== 2
    )
      return null;
    const variants = [];
    for (const variant of s.type.types) {
      if (!ts.isTypeLiteralNode(variant)) return null;
      const fields = [];
      for (const field of variant.members) {
        if (
          !ts.isPropertySignature(field) ||
          !ts.isIdentifier(field.name) ||
          field.questionToken ||
          !field.type ||
          field.modifiers?.length !== 1 ||
          field.modifiers[0].kind !== ts.SyntaxKind.ReadonlyKeyword
        )
          return null;
        const t = field.type;
        let kind;
        if (ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal))
          kind = 'literal:' + t.literal.text;
        else if (ts.isTypeReferenceNode(t) && ts.isIdentifier(t.typeName) && !t.typeArguments)
          kind = 'ref:' + t.typeName.text;
        else if (t.kind === ts.SyntaxKind.NumberKeyword) kind = 'number';
        else if (t.kind === ts.SyntaxKind.BooleanKeyword) kind = 'boolean';
        else return null;
        fields.push([field.name.text, kind]);
      }
      variants.push(fields);
    }
    return JSON.stringify(variants);
  }
  function allowedStateAlias(s) {
    return (
      stateAliases.length === 1 &&
      stateShape(stateAliases[0]) === expectedStateShape &&
      stateShape(s) === expectedStateShape
    );
  }

  // PH04 permits exactly one additional neutral alias. Validate the literal
  // intersection/union and readonly members in both authored and emitted ASTs.
  const passiveAliases = neutral.statements.filter(
    (s) => ts.isTypeAliasDeclaration(s) && s.name.text === 'iPassiveJointDescriptor',
  );
  const expectedPassiveShape = [
    'intersection',
    [
      'object',
      ['bodyA', ['ref', 'iPassiveBodyRef']],
      ['bodyB', ['ref', 'iPassiveBodyRef']],
      ['bodyFromJointA', ['ref', 'iGeometryPose']],
      ['bodyFromJointB', ['ref', 'iGeometryPose']],
      ['contactsEnabled', ['boolean', false]],
    ],
    [
      'union',
      [
        'object',
        ['kind', ['string', 'revolute']],
        ['limits', ['object', ['minRadians', ['number', -0.2]], ['maxRadians', ['number', 0.3]]]],
      ],
      [
        'object',
        ['kind', ['string', 'prismatic']],
        ['limits', ['object', ['minMeters', ['number', -0.2]], ['maxMeters', ['number', 0.3]]]],
      ],
    ],
  ];
  function passiveTypeShape(t) {
    if (ts.isParenthesizedTypeNode(t)) return passiveTypeShape(t.type);
    if (ts.isIntersectionTypeNode(t) || ts.isUnionTypeNode(t)) {
      const members = t.types.map(passiveTypeShape);
      return members.every((x) => x !== null)
        ? [ts.isIntersectionTypeNode(t) ? 'intersection' : 'union', ...members]
        : null;
    }
    if (ts.isTypeLiteralNode(t)) {
      const fields = [];
      for (const field of t.members) {
        if (
          !ts.isPropertySignature(field) ||
          !ts.isIdentifier(field.name) ||
          field.questionToken ||
          !field.type ||
          field.modifiers?.length !== 1 ||
          field.modifiers[0].kind !== ts.SyntaxKind.ReadonlyKeyword
        )
          return null;
        const shape = passiveTypeShape(field.type);
        if (shape === null) return null;
        fields.push([field.name.text, shape]);
      }
      return ['object', ...fields];
    }
    if (ts.isTypeReferenceNode(t) && ts.isIdentifier(t.typeName) && !t.typeArguments)
      return ['ref', t.typeName.text];
    if (!ts.isLiteralTypeNode(t)) return null;
    const value = t.literal;
    if (ts.isStringLiteral(value)) return ['string', value.text];
    if (value.kind === ts.SyntaxKind.FalseKeyword) return ['boolean', false];
    if (ts.isNumericLiteral(value)) return ['number', Number(value.text)];
    if (
      ts.isPrefixUnaryExpression(value) &&
      value.operator === ts.SyntaxKind.MinusToken &&
      ts.isNumericLiteral(value.operand)
    )
      return ['number', -Number(value.operand.text)];
    return null;
  }
  function passiveAliasShape(s) {
    if (
      !ts.isTypeAliasDeclaration(s) ||
      s.name.text !== 'iPassiveJointDescriptor' ||
      s.typeParameters ||
      !s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ||
      s.modifiers.some(
        (m) => m.kind !== ts.SyntaxKind.ExportKeyword && m.kind !== ts.SyntaxKind.DeclareKeyword,
      )
    )
      return null;
    return passiveTypeShape(s.type);
  }
  function allowedPassiveAlias(s) {
    const expected = JSON.stringify(expectedPassiveShape);
    return (
      passiveAliases.length === 1 &&
      JSON.stringify(passiveAliasShape(passiveAliases[0])) === expected &&
      JSON.stringify(passiveAliasShape(s)) === expected
    );
  }

  // Only neutral types in this bounded contract. No imports, augmentations,
  // export-from, references, or SDK name in the generated declaration.
  const declEdges = extractTsEdges(privateDeclaration, declaration);
  if (
    declEdges.edges.length ||
    declEdges.issues.length ||
    /RAPIER|WebAssembly|RequestInfo/.test(declaration) ||
    generated.statements.filter(ts.isTypeAliasDeclaration).length !== 2 ||
    generated.statements.filter(allowedStateAlias).length !== 1 ||
    generated.statements.filter(allowedPassiveAlias).length !== 1 ||
    generated.statements.some(
      (s) =>
        !ts.isInterfaceDeclaration(s) &&
        !ts.isFunctionDeclaration(s) &&
        !allowedStateAlias(s) &&
        !allowedPassiveAlias(s),
    )
  ) {
    issue('PRIVATE_DECLARATION_LEAK', privateDeclaration);
  }
  if (compare) {
    for (const [path, bytes] of Object.entries(outputs)) {
      const full = join(root, path);
      if (!existsSync(full) || !lstatSync(full).isFile() || realpathSync(full) !== full)
        issue('PRIVATE_OUTPUT_MISSING', path);
      else if (readFileSync(full, 'utf8') !== bytes) issue('PRIVATE_OUTPUT_STALE', path);
    }
  }
  return {
    status: issues.length ? 'FAIL' : 'PASS',
    issues,
    files: files.length,
    vendor: vendor.length,
    hashes: Object.fromEntries(Object.entries(outputs).map(([p, s]) => [p, sha(s)])),
    outputs,
  };
}

export function inspectPrivateRapier(root, required = false, compare = true) {
  try {
    return inspect(realpathSync(root), required, compare);
  } catch (error) {
    return { status: 'FAIL', issues: [{ code: 'PRIVATE_EXECUTION_ERROR', detail: String(error) }] };
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2];
  if (process.argv.length !== 3 || !['--check', '--print', '--emit'].includes(mode))
    throw Error('Use --check, --print or --emit');
  const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
  const result = inspectPrivateRapier(root, true, mode === '--check');
  const { outputs, ...report } = result;
  console.log('F10_PRIVATE_REPORT ' + JSON.stringify(report));
  if (result.status !== 'PASS') process.exitCode = 1;
  else if (mode === '--print') console.log('F10_PRIVATE_EMIT ' + JSON.stringify(outputs));
  else if (mode === '--emit') {
    for (const path of Object.keys(outputs)) {
      const full = join(root, path);
      if (realpathSync(dirname(full)) !== dirname(full))
        throw Error('Noncanonical output directory');
      try {
        if (!lstatSync(full).isFile() || realpathSync(full) !== full)
          throw Error('Noncanonical generated output');
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
    for (const [path, data] of Object.entries(outputs)) writeFileSync(join(root, path), data);
  }
}
