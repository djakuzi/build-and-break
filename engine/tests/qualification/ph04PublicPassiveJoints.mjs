// PH04 draft public qualification: ES-only declarations, Node and Chromium.
// Draft fault orchestration uses disposable instrumented projections in Node.
import assert from 'node:assert/strict';
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';
import { build } from 'vite';
import { chromium } from '@playwright/test';
import { inspectPrivateRapier } from '../../../tests/architecture/private-rapier.mjs';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-public-')));
const fixture = 'game/tests/qualification/ph04PublicPassiveJointsConsumer.ts';
const emit = (label, data) => console.log('PH04_PUBLIC_' + label + ' ' + JSON.stringify(data));
const put = (p, data) => writeFileSync(join(scratch, p), data);
function compile(path, emitDeclarations = false) {
  const cfgPath = join(scratch, 'game/tsconfig.json');
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile);
  assert.equal(cfg.error, undefined);
  const parsed = ts.parseJsonConfigFileContent(
    cfg.config,
    ts.sys,
    dirname(cfgPath),
    undefined,
    cfgPath,
  );
  assert.deepEqual(parsed.errors, []);
  const options = {
    ...parsed.options,
    ...(emitDeclarations
      ? { noEmit: false, declaration: true, emitDeclarationOnly: true, noEmitOnError: true }
      : {}),
  };
  assert.deepEqual(options.lib, ['lib.es2022.d.ts']);
  assert.deepEqual(options.types, []);
  assert.equal(options.skipLibCheck, false);
  const program = ts.createProgram([join(scratch, path)], options);
  const diagnostics = ts
    .getPreEmitDiagnostics(program)
    .map((d) => ({ code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, ' ') }));
  const platform = program
    .getSourceFiles()
    .filter((f) =>
      /lib\.(?:dom|webworker)|@types\/node\/|@dimforge\/rapier3d-compat\//.test(f.fileName),
    )
    .map((f) => f.fileName);
  const declarations = {};
  if (emitDeclarations && diagnostics.length === 0) {
    const emitted = program.emit(undefined, (name, content) => {
      declarations[relative(scratch, name).replaceAll('\\', '/')] = content;
    });
    assert.equal(emitted.emitSkipped, false);
  }
  return { diagnostics, platform, declarations };
}
// Instrument only exact, AST-identified PH04 statements in a disposable copy.
// No production instrumentation, native mock, or changes to the old profiles.
function instrumentPassive(projection) {
  const source = ts.createSourceFile(
    'projection.js',
    projection,
    ts.ScriptTarget.ES2022,
    true,
    ts.ScriptKind.JS,
  );
  assert.deepEqual(source.parseDiagnostics, [], 'Invalid PH04 projection syntax');
  const start = projection.indexOf('function createPassiveRegistry(');
  assert.ok(start > 0);
  assert.equal(projection.split('function createPassiveRegistry(').length, 2);
  const sites = new Map([
    ['new RAPIER.World', 'acquire'],
    ['passiveWorld.createRigidBody', 'body'],
    ['passiveWorld.createCollider', 'collider'],
    ['body.recomputeMassPropertiesFromColliders', 'mass'],
    ['passiveWorld.createImpulseJoint', 'joint'],
    ['joint.setLocalFrame1', 'frame1'],
    ['joint.setLocalFrame2', 'frame2'],
    ['joint.setContactsEnabled', 'contacts'],
    ['joint.setLimits', 'limits'],
    ['passiveWorld.removeImpulseJoint', 'removeJoint'],
    ['passiveWorld.removeRigidBody', 'removeBody'],
    ['passiveWorld.step', 'step'],
    ['passiveWorld.free', 'disposeFree'],
    ['acquired.free', 'acquisitionFree'],
    ['acquired.timestep =', 'dt'],
    ['acquired.numSolverIterations =', 'solver'],
    ['acquired.maxCcdSubsteps =', 'ccd'],
    // Separate logical publication marker, not a native mutator.
    ['stepIndex =', 'publishStep'],
  ]);
  const found = new Map();
  function expressionSite(expression) {
    if (ts.isCallExpression(expression)) return expression.expression.getText(source);
    if (
      ts.isBinaryExpression(expression) &&
      expression.operatorToken.kind === ts.SyntaxKind.EqualsToken
    ) {
      const target = expression.left.getText(source);
      if (
        target === 'acquired' &&
        ts.isNewExpression(expression.right) &&
        expression.right.expression.getText(source) === 'RAPIER.World'
      )
        return 'new RAPIER.World';
      if (target === 'stepIndex' && expression.right.getText(source) !== 'next') return null;
      if (ts.isCallExpression(expression.right)) return expression.right.expression.getText(source);
      return target + ' =';
    }
    return null;
  }
  function visit(node) {
    if (node.getStart(source) >= start) {
      let expression;
      if (ts.isExpressionStatement(node)) expression = node.expression;
      else if (ts.isVariableStatement(node) && node.declarationList.declarations.length === 1)
        expression = node.declarationList.declarations[0].initializer;
      const pattern = expression ? expressionSite(expression) : null;
      const name = pattern === null ? undefined : sites.get(pattern);
      if (name !== undefined) {
        assert.ok(!found.has(name), 'Ambiguous PH04 site ' + name);
        assert.ok(ts.isBlock(node.parent), 'PH04 site must be a block statement: ' + name);
        found.set(name, {
          start: node.getStart(source),
          end: node.end,
          statement: node.getText(source),
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.equal(found.size, sites.size, 'Missing PH04 instrumentation site');
  let result = projection;
  const edits = [...found].sort((a, b) => b[1].start - a[1].start);
  let previousStart = projection.length;
  for (const [name, site] of edits) {
    assert.ok(site.end <= previousStart, 'Overlapping PH04 instrumentation sites');
    previousStart = site.start;
    result =
      result.slice(0, site.start) +
      'ph04Before(' +
      JSON.stringify(name) +
      ');\n' +
      site.statement +
      '\nph04After(' +
      JSON.stringify(name) +
      ');' +
      result.slice(site.end);
  }
  const harness = [
    'export const ph04Attempts = Object.create(null), ph04Completed = Object.create(null);',
    'const ph04Faults = [];',
    'export function ph04Arm(site, phase) { if (ph04Faults.some(f=>f.site===site&&f.phase===phase)) throw Error("already armed"); ph04Faults.push({site,phase}); }',
    'function ph04Maybe(site,phase) { const i=ph04Faults.findIndex(f=>f.site===site&&f.phase===phase); if(i>=0){ph04Faults.splice(i,1);throw Error("injected "+site+" "+phase);} }',
    'export function ph04PendingFaults(){return ph04Faults.length;}',
    'function ph04Before(site) { ph04Attempts[site]=(ph04Attempts[site]??0)+1; ph04Maybe(site,"before"); }',
    'function ph04After(site) { ph04Completed[site]=(ph04Completed[site]??0)+1; ph04Maybe(site,"after"); }',
  ].join('\n');
  return { projection: harness + '\n' + result, sites: [...found.keys()].sort() };
}

// Each fault executes in its own Node process, including the deliberately
// uncompleted native free. Process exit is containment, not evidence of free.
async function qualifyFaults() {
  const raw = readFileSync(join(root, 'engine/src/physics/backend/rapier.generated.js'), 'utf8');
  const instrumented = instrumentPassive(raw);
  put('ph04-instrumented.mjs', instrumented.projection);
  const ownerStart = instrumented.projection.indexOf('function createPassiveWorld(');
  assert.ok(ownerStart > 0);
  assert.equal(instrumented.projection.split('function createPassiveWorld(').length, 2);
  const ownerPrefix = instrumented.projection.slice(0, ownerStart);
  const ownerSuffix = instrumented.projection.slice(ownerStart);
  const seedAnchor = 'let stepIndex = 0;';
  assert.equal(ownerSuffix.split(seedAnchor).length, 2, 'PH04 step seed anchor');
  // Only the overflow child loads this synthetic near-exhausted counter.
  // This is a guard test, not evidence of executing 2^53 physical steps.
  const seeded = ownerPrefix + ownerSuffix.replace(seedAnchor, 'let stepIndex = ph04TakeSeed();');
  put(
    'ph04-overflow.mjs',
    'let ph04Seed = 0; export function ph04SetSeed(value){ph04Seed=value;}\n' +
      'function ph04TakeSeed(){const value=ph04Seed;ph04Seed=0;return value;}\n' +
      seeded,
  );
  const child = String.raw`
import assert from 'node:assert/strict';
const id = process.argv[2];
const mod = await import(id === 'A01' ? './ph04-overflow.mjs' : './ph04-instrumented.mjs');
const config = {substeps:1};
const v = (x=0,y=0,z=0)=>({x,y,z});
const pose = (x=0)=>({position:v(x),rotation:{x:0,y:0,z:0,w:1}});
const body = (kind='dynamic',x=0)=>({kind,pose:pose(x),linearVelocityMetersPerSecond:v(),angularVelocityRadiansPerSecond:v()});
const descriptor = (a,b)=>({kind:'prismatic',bodyA:a,bodyB:b,bodyFromJointA:pose(1),bodyFromJointB:pose(-1),contactsEnabled:false,limits:{minMeters:-0.2,maxMeters:0.3}});
const own = ()=>mod.createOwnedPassiveJointWorld(config);
const counters = ()=>({attempts:{...mod.ph04Attempts},completed:{...mod.ph04Completed}});
const count = (phase,site)=>mod[phase === 'attempt'?'ph04Attempts':'ph04Completed'][site]??0;
const reject = (op,message)=>assert.throws(op,{message});
const closed = (w)=> {
  const before = counters();
  for(const op of [()=>w.config(),()=>w.counts(),()=>w.createBody(body()),()=>w.readBodyState({kind:'passive-body'}),()=>w.createJoint({}),()=>w.readJointState({kind:'passive-joint'}),()=>w.removeBody({kind:'passive-body'}),()=>w.removeJoint({kind:'passive-joint'}),()=>w.step()])
    reject(op,'Passive world not ready');
  assert.deepEqual(counters(),before);
};
const beforeReady = counters();
reject(own,'Physics runtime not ready');
assert.deepEqual(counters(),beforeReady);
const preparation = mod.prepareRuntime();
assert.equal(mod.prepareRuntime(),preparation);
await preparation;
const survivor = own();
const s = survivor.createBody(body('dynamic',6)).body;
const survivorState = survivor.readBodyState(s);
const baseline = counters();
let target = null;
try {
  if(id==='A01'){
    mod.ph04SetSeed(Number.MAX_SAFE_INTEGER-1);
    target=own();
    const first=target.step();
    assert.equal(first.stepIndex,Number.MAX_SAFE_INTEGER);
    assert.ok(Object.isFrozen(first));
    const before=counters();
    const state=target.counts();
    for(let i=0;i<2;i++){
      reject(()=>target.step(),'Passive step index exhausted');
      assert.equal(target.status(),'ready');
      assert.deepEqual(target.counts(),state);
      assert.deepEqual(counters(),before);
    }
    reject(()=>target.createBody(body()),'Passive topology closed');
    assert.deepEqual(counters(),before);
    const free=count('complete','disposeFree');
    target.dispose();target.dispose();
    assert.equal(count('complete','disposeFree'),free+1);
  } else if(id==='F12'||id==='F13'){
    // Acquisition succeeds; subsequent setup and its cleanup both fail.
    const before=counters();
    const a=count('attempt','acquisitionFree'),c=count('complete','acquisitionFree');
    mod.ph04Arm('dt','after');
    mod.ph04Arm('acquisitionFree',id==='F12'?'after':'before');
    reject(own,'Passive world acquisition and cleanup failed');
    assert.equal(count('complete','acquire'),(before.completed.acquire??0)+1);
    assert.equal(count('complete','dt'),(before.completed.dt??0)+1);
    assert.equal(count('attempt','solver'),before.attempts.solver??0);
    assert.equal(count('attempt','acquisitionFree'),a+1);
    assert.equal(count('complete','acquisitionFree'),c+(id==='F12'?1:0));
    assert.equal(count('attempt','disposeFree'),before.attempts.disposeFree??0);
  } else if(id==='F01'||id==='F02') {
    const phase=id==='F01'?'before':'after';
    const a=count('attempt','acquire'),c=count('complete','acquire');
    const fa=count('attempt','acquisitionFree'),fc=count('complete','acquisitionFree');
    mod.ph04Arm('acquire',phase);
    reject(own,'Passive world acquisition failed');
    assert.equal(count('attempt','acquire'),a+1);
    // F02 injects after assignment: acquired reference remains available.
    assert.equal(count('complete','acquire'),c+(id==='F02'?1:0));
    assert.equal(count('attempt','acquisitionFree'),fa+(id==='F02'?1:0));
    assert.equal(count('complete','acquisitionFree'),fc+(id==='F02'?1:0));
  } else {
    target=own();
    if(id==='F10'||id==='F11'){
      const a=count('attempt','disposeFree'),c=count('complete','disposeFree');
      mod.ph04Arm('disposeFree',id==='F10'?'after':'before');
      reject(()=>target.dispose(),'Passive world disposal failed');
      assert.equal(target.status(),'disposed');
      closed(target);
      target.dispose();
      assert.equal(count('attempt','disposeFree'),a+1);
      assert.equal(count('complete','disposeFree'),c+(id==='F10'?1:0));
    } else {
      let site, op;
      if(id==='F03'||id==='F04'){
        site=id==='F03'?'body':'collider';
        op=()=>target.createBody(body());
      } else {
        const a=target.createBody(body('fixed')).body;
        const b=target.createBody(body('dynamic',2)).body;
        const d=descriptor(a,b);
        if(id==='F05'||id==='F06'){
          site=id==='F05'?'joint':'frame1';
          op=()=>target.createJoint(d);
        } else {
          const j=target.createJoint(d);
          if(id==='F07'){site='removeJoint';op=()=>target.removeJoint(j);}
          if(id==='F08'){site='removeBody';op=()=>target.removeBody(b);}
          if(id==='F09'){site='step';op=()=>target.step();}
        }
      }
      assert.ok(site && op);
      const a=count('attempt',site),c=count('complete',site);
      const publicationAttempts=count('attempt','publishStep');
      const publications=count('complete','publishStep');
      mod.ph04Arm(site,'after');
      reject(op,'Passive world integrity fault');
      assert.equal(count('attempt',site),a+1);
      assert.equal(count('complete',site),c+1);
      assert.equal(count('attempt','publishStep'),publicationAttempts);
      assert.equal(count('complete','publishStep'),publications);
      assert.equal(target.status(),'faulted');
      closed(target);
      const free=count('complete','disposeFree');
      target.dispose();target.dispose();
      assert.equal(count('complete','disposeFree'),free+1);
      assert.equal(target.status(),'disposed');
    }
  }
  assert.equal(mod.ph04PendingFaults(),0,'unconsumed injected fault');
  assert.equal(survivor.status(),'ready');
  assert.deepEqual(survivor.readBodyState(s),survivorState);
  const beforePublish=count('complete','publishStep');
  assert.equal(survivor.step().stepIndex,1);
  assert.equal(count('complete','publishStep'),beforePublish+1);
} finally {
  if(target) target.dispose();
  survivor.dispose();
}
console.log('PH04_FAULT_RESULT '+JSON.stringify({id,baseline,final:counters(),status:'PASS',nativeFreeIncomplete:id==='F11'||id==='F13'}));
`;
  put('ph04-fault-child.mjs', child);
  const cases = [];
  const ids = [
    ...Array.from({ length: 13 }, (_, i) => 'F' + String(i + 1).padStart(2, '0')),
    'A01',
  ];
  for (const id of ids) {
    const result = spawnSync(process.execPath, [join(scratch, 'ph04-fault-child.mjs'), id], {
      cwd: scratch,
      encoding: 'utf8',
      timeout: 30000,
      maxBuffer: 2 * 1024 * 1024,
    });
    assert.equal(result.error, undefined, id);
    assert.equal(result.signal, null, id);
    assert.equal(result.status, 0, id + '\n' + result.stdout + '\n' + result.stderr);
    const lines = result.stdout.split('\n').filter((line) => line.startsWith('PH04_FAULT_RESULT '));
    assert.equal(lines.length, 1, id);
    const report = JSON.parse(lines[0].slice('PH04_FAULT_RESULT '.length));
    assert.equal(report.id, id);
    assert.equal(report.status, 'PASS');
    assert.equal(report.nativeFreeIncomplete, id === 'F11' || id === 'F13');
    cases.push(report);
  }
  assert.equal(cases.length, 14);
  emit('FAULTS', {
    status: 'PASS',
    scope: 'INJECTED_NODE_ORCHESTRATION_ONLY',
    sites: instrumented.sites,
    cases,
  });
}

// Re-run the same public Game fixture with a test-only counter reader.
// The bundle imports counters and the public factory from the same scratch
// projection. The original, uninstrumented dual-runtime evidence stays separate.
async function qualifyAdmissionCounters(reference) {
  const relativeProjection = 'engine/src/physics/backend/rapier.generated.js';
  const original = readFileSync(join(scratch, relativeProjection), 'utf8');
  const instrumented = instrumentPassive(original);
  const entry = 'ph04-counter-entry.mjs';
  const code = [
    "import {runPublicPassiveJoints} from './" + fixture + "';",
    "import {ph04Attempts,ph04Completed} from './" + relativeProjection + "';",
    'const snapshot=()=>({attempts:{...ph04Attempts},completed:{...ph04Completed}});',
    'export async function runCounters(){const result=await runPublicPassiveJoints(snapshot);return {result,counters:snapshot()};}',
  ].join('\n');
  put(entry, code);
  let report;
  try {
    put(relativeProjection, instrumented.projection);
    await build({
      root: scratch,
      configFile: false,
      logLevel: 'error',
      resolve: { alias: { '@engine': join(scratch, 'engine/src/index.ts') } },
      build: {
        ssr: join(scratch, entry),
        outDir: 'counter-node',
        emptyOutDir: false,
        target: 'node24',
        rollupOptions: { output: { entryFileNames: 'counter.mjs' } },
      },
    });
    report = await import(pathToFileURL(join(scratch, 'counter-node/counter.mjs'))).then((m) =>
      m.runCounters(),
    );
  } finally {
    put(relativeProjection, original);
  }
  const { result, counters } = report;
  assert.equal(result.error, null);
  assert.deepEqual(result.cleanupErrors, []);
  assert.equal(result.ownedRemaining, 0);
  assert.equal(result.worlds, reference.worlds);
  assert.equal(result.steps, reference.steps);
  assert.equal(result.admissionWorlds, reference.admissionWorlds);
  assert.equal(result.admissionSteps, reference.admissionSteps);
  assert.equal(result.controlWorlds, reference.controlWorlds);
  assert.equal(result.controlSteps, reference.controlSteps);
  assert.equal(result.controlObservations.length, 48);
  assert.equal(result.denials, 54);
  // 5 motion denials in each of 24 worlds, plus 54 supplemental denials.
  assert.equal(result.mutationDenials.length, 174);
  assert.equal(new Set(result.mutationDenials).size, 174);
  assert.equal(result.mutationDenials.filter((x) => x.startsWith('admission/')).length, 54);
  assert.deepEqual(
    result.checks.filter((x) => !x.endsWith('/no native mutation')),
    reference.checks,
  );
  assert.deepEqual(
    result.checks.filter((x) => x.endsWith('/no native mutation')),
    result.mutationDenials.map((x) => x + '/no native mutation'),
  );
  // Positive controls: all expected successful calls must hit the same counters.
  // PH01 foreign-token fixture is outside the scoped PH04 instrumentation.
  const expected = {
    acquire: 75,
    dt: 75,
    solver: 75,
    ccd: 75,
    body: 255,
    collider: 203,
    mass: 203,
    joint: 204,
    frame1: 204,
    frame2: 204,
    contacts: 204,
    limits: 204,
    removeJoint: 26,
    removeBody: 26,
    step: 11763,
    publishStep: 11763,
    disposeFree: 75,
  };
  // Do not assume counters from plan arithmetic alone: fail on any difference.
  assert.deepEqual(counters.attempts, counters.completed);
  assert.deepEqual(counters.completed, expected);
  emit('ADMISSION_COUNTERS', {
    status: 'PASS',
    scope: 'INSTRUMENTED_NODE_PH04_NATIVE_CALL_AND_PUBLICATION_SITES_ONLY',
    sites: instrumented.sites,
    denials: result.mutationDenials,
    counters,
  });
}

// These are scratch-only authored-contract mutations. The private source and
// generated outputs stay identical, so failure must come from the exact alias
// policy rather than compiler errors or stale projection bytes.
function qualifyPassiveDeclarationPolicy() {
  const path = 'engine/src/physics/world/world.types.ts';
  const original = readFileSync(join(scratch, path), 'utf8');
  const startAnchor = 'export type iPassiveJointDescriptor = {';
  const endAnchor = 'export interface iPassiveBodyState';
  assert.equal(original.split(startAnchor).length, 2);
  assert.equal(original.split(endAnchor).length, 2);
  const start = original.indexOf(startAnchor);
  const end = original.indexOf(endAnchor, start);
  assert.ok(end > start);
  const alias = original.slice(start, end);
  const cases = [
    ['mutable endpoint', 'readonly bodyA:', 'bodyA:'],
    ['optional endpoint', 'readonly bodyB:', 'readonly bodyB?:'],
    [
      'foreign endpoint type',
      'readonly bodyA: iPassiveBodyRef;',
      'readonly bodyA: iGeometryBodyRef;',
    ],
    [
      'widened contacts flag',
      'readonly contactsEnabled: false;',
      'readonly contactsEnabled: boolean;',
    ],
    ['wrong discriminant', "readonly kind: 'prismatic';", "readonly kind: 'fixed';"],
    ['widened lower limit', 'readonly minRadians: -0.2;', 'readonly minRadians: number;'],
    ['changed upper limit', 'readonly maxMeters: 0.3;', 'readonly maxMeters: 0.4;'],
    [
      'extra field',
      'readonly contactsEnabled: false;',
      'readonly contactsEnabled: false; readonly motor: false;',
    ],
  ];
  assert.equal(inspectPrivateRapier(scratch, true).status, 'PASS');
  const controls = [];
  for (const [label, anchor, replacement] of cases) {
    assert.equal(alias.split(anchor).length, 2, label);
    const mutant =
      original.slice(0, start) + alias.replace(anchor, replacement) + original.slice(end);
    assert.notEqual(mutant, original, label);
    put(path, mutant);
    try {
      const result = inspectPrivateRapier(scratch, true);
      assert.equal(result.status, 'FAIL', label);
      assert.deepEqual(
        result.issues.map((x) => x.code),
        ['PRIVATE_DECLARATION_LEAK'],
        label + ': ' + JSON.stringify(result.issues),
      );
      controls.push(label);
    } finally {
      put(path, original);
    }
  }
  assert.equal(readFileSync(join(scratch, path), 'utf8'), original);
  assert.equal(inspectPrivateRapier(scratch, true).status, 'PASS');
  assert.equal(controls.length, 8);
  emit('DECLARATION_POLICY', { status: 'PASS', controls, recovery: true });
}

let browser;
let server;
let disposition;
const failures = [];
try {
  assert.equal(process.versions.node, '24.23.0');
  assert.equal(ts.version, '6.0.3');
  assert.equal(inspectPrivateRapier(root, true).status, 'PASS');
  for (const path of ['engine', 'game', 'package.json', 'package-lock.json', 'tsconfig.base.json'])
    cpSync(join(root, path), join(scratch, path), { recursive: true });
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  qualifyPassiveDeclarationPolicy();
  const positive = compile(fixture, true);
  assert.deepEqual(positive.diagnostics, []);
  assert.deepEqual(positive.platform, []);
  const publicDecl = Object.entries(positive.declarations).filter(
    ([p]) =>
      p === 'engine/src/index.d.ts' ||
      p.startsWith('engine/src/physics/world/') ||
      p === 'engine/src/physics/index.d.ts',
  );
  assert.deepEqual(publicDecl.map(([path]) => path).sort(), [
    'engine/src/index.d.ts',
    'engine/src/physics/index.d.ts',
    'engine/src/physics/world/createPhysicsWorld.d.ts',
    'engine/src/physics/world/world.types.d.ts',
  ]);
  for (const [path, content] of publicDecl)
    assert.ok(
      !/rapier|backend|qualificationWorld|\bcreateOwned\w*|\biOwnedWorld\b|\btPassiveNativeJoint\b|\biPassive(?:Body|Collider|Joint)Entry\b|\biBodyRef\b|\biColliderRef\b|\biJointRef\b/.test(
        content,
      ),
      path,
    );
  const negativePath = 'game/tests/qualification/ph04Negative.ts';
  put(
    negativePath,
    "import {createPhysicsPassiveJointWorld} from '@engine';import type {iGeometryBodyRef,iPhysicsBodyRef,iSimulationBodyRef,iPassiveColliderRef,iPassiveJointRef,iPassiveBodyRef} from '@engine';declare const g:iGeometryBodyRef,b:iPhysicsBodyRef,s:iSimulationBodyRef,c:iPassiveColliderRef,j:iPassiveJointRef,p:iPassiveBodyRef;const cfg={substeps:1 as const};const w=createPhysicsPassiveJointWorld('ph04-passive-joint-v1',cfg);w.readBodyState(g);w.readBodyState(b);w.readBodyState(s);w.readBodyState(c);w.readBodyState(j);w.readJointState(p);createPhysicsPassiveJointWorld('wrong',cfg);",
  );
  const wrong = compile(negativePath);
  assert.deepEqual(
    wrong.diagnostics.map((d) => d.code),
    [2345, 2345, 2345, 2345, 2345, 2345, 2345],
  );
  assert.deepEqual(wrong.platform, []);
  put(
    negativePath,
    "import {createOwnedPassiveJointWorld,createOwnedWorld} from '@engine';import {createPhysicsPassiveJointWorld} from '@engine/physics';",
  );
  const hidden = compile(negativePath);
  assert.deepEqual(
    hidden.diagnostics.map((d) => d.code),
    [2305, 2305, 2307],
  );
  assert.deepEqual(hidden.platform, []);
  put(
    negativePath,
    [
      "import {createPhysicsPassiveJointWorld} from '@engine';",
      "import type {iPassiveJointDescriptor,iPassiveBodyState,iPassiveJointState,iPassiveJointConfig,iPassiveStepObservation} from '@engine';",
      'declare const d:iPassiveJointDescriptor, b:iPassiveBodyState, j:iPassiveJointState, c:iPassiveJointConfig, s:iPassiveStepObservation;',
      'c.substeps=2;',
      'b.pose.position.x=0;',
      'j.descriptor.contactsEnabled=false;',
      's.stepIndex=1;',
      "if(d.kind==='revolute') d.limits.minMeters;",
      'else d.limits.maxRadians;',
      "createPhysicsPassiveJointWorld('ph04-passive-joint-v1',{substeps:3});",
    ].join('\n'),
  );
  const invalidContract = compile(negativePath);
  assert.deepEqual(
    invalidContract.diagnostics.map((d) => d.code),
    [2540, 2540, 2540, 2540, 2339, 2339, 2322],
  );
  assert.deepEqual(invalidContract.platform, []);
  rmSync(join(scratch, negativePath));
  emit('TYPES', {
    positive: positive.diagnostics,
    platform: positive.platform,
    declarations: publicDecl.map(([path]) => path),
    wrong: wrong.diagnostics,
    hidden: hidden.diagnostics,
    invalidContract: invalidContract.diagnostics,
  });
  const alias = { '@engine': join(scratch, 'engine/src/index.ts') };
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    resolve: { alias },
    build: {
      ssr: join(scratch, fixture),
      outDir: 'node',
      emptyOutDir: false,
      target: 'node24',
      rollupOptions: { output: { entryFileNames: 'consumer.mjs' } },
    },
  });
  const node = await import(pathToFileURL(join(scratch, 'node/consumer.mjs'))).then((m) =>
    m.runPublicPassiveJoints(),
  );
  emit('NODE', node);
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put(
    'browser.mjs',
    "import {runPublicPassiveJoints} from './" +
      fixture +
      "';window.result=await runPublicPassiveJoints();",
  );
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    resolve: { alias },
    build: { target: 'esnext', outDir: 'web', emptyOutDir: false },
  });
  const dir = join(scratch, 'web'),
    routes = new Map([['/', join(dir, 'index.html')]]);
  for (const name of readdirSync(join(dir, 'assets')))
    routes.set('/assets/' + name, join(dir, 'assets', name));
  server = createServer((req, res) => {
    const p = routes.get(req.url);
    if (!p) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'text/javascript' });
    res.end(readFileSync(p));
  });
  await new Promise((ok, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ok);
  });
  browser = await chromium.launch({ headless: true, chromiumSandbox: true });
  const page = await browser.newPage(),
    address = 'http://127.0.0.1:' + server.address().port;
  const errors = [],
    external = [];
  await page.route('**/*', (route) => {
    if (
      route
        .request()
        .url()
        .startsWith(address + '/')
    )
      return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(address + '/');
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
  const result = await page.evaluate(() => window.result);
  emit('BROWSER', { browser: browser.version(), result, errors, external });
  for (const [label, report] of [
    ['NODE', node],
    ['BROWSER', result],
  ]) {
    assert.equal(report.error, null, label + ': ' + report.error);
    assert.deepEqual(report.cleanupErrors, [], label + ' cleanup');
    assert.equal(report.ownedRemaining, 0, label + ' owned remaining');
    assert.equal(report.worlds, 24, label + ' motion worlds');
    assert.equal(report.steps, 1680, label + ' motion steps');
    assert.equal(report.admissionWorlds, 3, label + ' supplemental worlds');
    assert.equal(report.admissionSteps, 3, label + ' supplemental steps');
    assert.equal(report.controlWorlds, 48, label + ' single-joint worlds');
    assert.equal(report.controlSteps, 10080, label + ' single-joint steps');
    assert.equal(report.controlObservations.length, 48, label + ' control observations');
    assert.equal(report.denials, 54, label + ' supplemental denials');
    assert.deepEqual(report.mutationDenials, [], label + ' uninstrumented fixture');
    assert.equal(report.observations.length, 24, label + ' motion observations');
    assert.equal(new Set(report.checks).size, report.checks.length, label + ' unique check names');
    assert.ok(report.checks.includes('matrix denominator'), label);
    assert.ok(report.checks.includes('admission denominator'), label);
    assert.ok(report.checks.includes('control denominator'), label);
  }
  assert.deepEqual(result.checks, node.checks);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await qualifyAdmissionCounters(node);
  await qualifyFaults();
  disposition = {
    status: 'PASS',
    scope: 'PH04_PUBLIC_TYPES_AND_GAME_MATRIX_ONLY',
    checksPerRuntime: node.checks.length,
    faults: 'PASS_INJECTED_NODE_ONLY',
    nativeMutationCounters: 'PASS_INSTRUMENTED_NODE_ONLY',
    fullQualification: 'INCOMPLETE',
  };
} catch (error) {
  failures.push(error);
} finally {
  // Attempt every cleanup even if a previous operation fails.
  // Never publish the overall PASS before resource cleanup succeeds.
  try {
    if (browser) await browser.close();
  } catch (error) {
    failures.push(new Error('PH04 browser cleanup failed', { cause: error }));
  }
  try {
    if (server?.listening) {
      await new Promise((ok, reject) => {
        server.close((error) => (error ? reject(error) : ok()));
        server.closeAllConnections();
      });
    }
  } catch (error) {
    failures.push(new Error('PH04 server cleanup failed', { cause: error }));
  }
  try {
    rmSync(scratch, { recursive: true, force: true });
  } catch (error) {
    failures.push(new Error('PH04 scratch cleanup failed', { cause: error }));
  }
}
if (failures.length) {
  emit('DISPOSITION', {
    status: 'FAIL',
    errors: failures.map(String),
    fullQualification: 'INCOMPLETE',
  });
  throw new AggregateError(failures, 'PH04 runner failed');
}
assert.ok(disposition);
emit('DISPOSITION', disposition);
