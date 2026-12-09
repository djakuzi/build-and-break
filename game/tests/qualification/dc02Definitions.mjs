// DC02.5A frozen scenario register. Expected values are independent literal fixture oracles.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { resolvePartDefinition } from '../../src/definitions/parts/resolvePartDefinition.ts';

const ref = (role, key, revision = 1) => ({ id: 'qualification:' + role + '/' + key, revision });
const materialRef = () => ref('material', 'test-solid');
const blockRef = () => ref('part', 'block');
const beamRef = () => ref('part', 'beam', 2);
const rigidRef = () => ref('connection', 'rigid');
const fixture = () => ({
  revision: 1,
  materials: [{ ref: materialRef(), densityKgPerM3: 1000 }],
  parts: [
    {
      kind: 'part',
      ref: blockRef(),
      geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
      materialRef: materialRef(),
      mountProfile: 'axialEnds',
    },
    {
      kind: 'part',
      ref: beamRef(),
      geometry: {
        kind: 'enumeratedLengthCuboid',
        lengthChoicesMeters: [1, 2, 3],
        defaultLengthMeters: 2,
        widthMeters: 0.5,
        heightMeters: 0.5,
      },
      materialRef: materialRef(),
      mountProfile: 'axialEnds',
    },
  ],
  connections: [
    { kind: 'connection', ref: rigidRef(), edgeKind: 'rigid', mountProfile: 'axialEnds' },
  ],
  entries: [
    { ref: ref('entry', 'block'), definitionRef: blockRef() },
    { ref: ref('entry', 'beam'), definitionRef: beamRef() },
    { ref: ref('entry', 'rigid'), definitionRef: rigidRef() },
  ],
});
const require = (condition, message) => {
  if (!condition) throw Error(message);
};
// Canonical comparison independent of object insertion order.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}
const equal = (actual, expected, label) =>
  require(JSON.stringify(canonical(actual)) === JSON.stringify(canonical(expected)), label);
function ok(result) {
  require(result.kind === 'ok' && Object.hasOwn(result, 'value'), 'expected ok: ' +
    JSON.stringify(result));
  return result.value;
}
function reject(result, reason) {
  equal(result, { kind: 'rejected', reason }, 'expected exact rejection ' + reason);
  require(!Object.hasOwn(result, 'value'), 'rejection published value');
}
const catalog = (input = fixture()) => ok(createCatalog(input));
const resolve = (c, definitionRef, config) =>
  resolvePartDefinition(ok(c.readPart(definitionRef)), c.readMaterial, config);
const manifestOracle = () => ({
  revision: 1,
  entries: [
    { id: 'qualification:connection/rigid', revision: 1, kind: 'connection' },
    { id: 'qualification:entry/beam', revision: 1, kind: 'entry' },
    { id: 'qualification:entry/block', revision: 1, kind: 'entry' },
    { id: 'qualification:entry/rigid', revision: 1, kind: 'entry' },
    { id: 'qualification:material/test-solid', revision: 1, kind: 'material' },
    { id: 'qualification:part/beam', revision: 2, kind: 'part' },
    { id: 'qualification:part/block', revision: 1, kind: 'part' },
  ],
});
function resolvedOracle(
  definitionRef,
  lengthMeters,
  widthMeters,
  heightMeters,
  nominalMassKg,
  half,
) {
  return {
    definitionRef,
    materialRef: materialRef(),
    lengthMeters,
    widthMeters,
    heightMeters,
    nominalMassKg,
    mounts: [
      {
        key: 'minusX',
        positionMeters: { x: -half, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0, w: 1 },
      },
      {
        key: 'plusX',
        positionMeters: { x: half, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0, w: 1 },
      },
    ],
  };
}
const blockOracle = () => resolvedOracle(blockRef(), 1, 1, 1, 1000, 0.5);
const beamDefaultOracle = () => resolvedOracle(beamRef(), 2, 0.5, 0.5, 500, 1);
function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
function distinctObjects(a, b) {
  if (a === null || typeof a !== 'object') return;
  require(a !== b, 'shared nested resolved value');
  for (const key of Object.keys(a)) distinctObjects(a[key], b[key]);
}

export function run() {
  const cases = [];
  const failures = [];
  const test = (id, name, fn) => {
    try {
      fn();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, error: String(error) });
    }
  };
  const invalid = (id, name, reason, mutate) =>
    test(id, name, () => {
      const f = fixture();
      mutate(f);
      reject(createCatalog(f), reason);
    });
  const retainedReject = (id, name, reason, operation) =>
    test(id, name, () => {
      const c = catalog();
      const before = JSON.stringify(c.manifest);
      reject(operation(c), reason);
      require(JSON.stringify(c.manifest) === before, 'manifest changed');
      equal(c.manifest, manifestOracle(), 'manifest oracle');
      equal(ok(resolve(c, beamRef(), {})), beamDefaultOracle(), 'valid read after refusal');
    });
  const resolved = (id, name, definitionRef, config, expected) =>
    test(id, name, () => equal(ok(resolve(catalog(), definitionRef, config)), expected, name));
  const oversized = (collection, role) => (f) => {
    const template = f[collection][0];
    f[collection] = Array.from({ length: 17 }, (_, i) => ({
      ...structuredClone(template),
      ref: ref(role, 'item-' + i),
    }));
  };

  test('D01', 'base catalog', () => require(catalog().revision === 1, 'revision'));
  test('D02', 'material density', () =>
    equal(
      ok(catalog().readMaterial(materialRef())),
      { ref: materialRef(), densityKgPerM3: 1000 },
      'material',
    ),
  );
  test('D03', 'block revision', () =>
    equal(ok(catalog().readPart(blockRef())), fixture().parts[0], 'block'),
  );
  test('D04', 'beam revision', () =>
    equal(ok(catalog().readPart(beamRef())), fixture().parts[1], 'beam'),
  );
  test('D05', 'rigid connection', () =>
    equal(ok(catalog().readConnection(rigidRef())), fixture().connections[0], 'rigid'),
  );
  resolved('D06', 'block geometry', blockRef(), {}, blockOracle());
  resolved('D07', 'beam default', beamRef(), {}, beamDefaultOracle());
  resolved(
    'D08',
    'beam length one',
    beamRef(),
    { lengthMeters: 1 },
    resolvedOracle(beamRef(), 1, 0.5, 0.5, 250, 0.5),
  );
  resolved(
    'D09',
    'beam length three',
    beamRef(),
    { lengthMeters: 3 },
    resolvedOracle(beamRef(), 3, 0.5, 0.5, 750, 1.5),
  );
  test('D10', 'entry mappings', () => {
    const c = catalog();
    for (const entry of fixture().entries)
      equal(ok(c.readEntry(entry.ref)), entry, 'entry mapping');
  });
  test('D11', 'canonical manifest', () => equal(catalog().manifest, manifestOracle(), 'manifest'));
  test('D12', 'input order independence', () => {
    const f = fixture();
    for (const key of ['materials', 'parts', 'connections', 'entries']) f[key].reverse();
    equal(catalog(f).manifest, manifestOracle(), 'reversed manifest');
  });
  test('D13', 'caller mutation isolation', () => {
    const f = fixture();
    const c = catalog(f);
    f.materials[0].densityKgPerM3 = 2000;
    f.parts[1].geometry.lengthChoicesMeters[1] = 4;
    equal(ok(c.readMaterial(materialRef())).densityKgPerM3, 1000, 'density alias');
    equal(ok(c.readPart(beamRef())).geometry.lengthChoicesMeters, [1, 2, 3], 'length alias');
    equal(ok(resolve(c, beamRef(), {})), beamDefaultOracle(), 'resolved alias');
  });
  test('D14', 'deep frozen values', () => {
    const c = catalog();
    for (const value of [
      c,
      c.manifest,
      ok(c.readMaterial(materialRef())),
      ok(c.readPart(blockRef())),
      ok(c.readPart(beamRef())),
      ok(c.readConnection(rigidRef())),
      ok(c.readEntry(ref('entry', 'beam'))),
      ok(resolve(c, beamRef(), {})),
    ])
      require(frozen(value), 'not deeply frozen');
  });
  test('D15', 'independent catalogs', () => {
    const a = catalog();
    const f = fixture();
    f.materials[0].densityKgPerM3 = 2000;
    const b = catalog(f);
    f.materials[0].densityKgPerM3 = 3000;
    require(a !== b && a.manifest !== b.manifest, 'shared catalog');
    equal(ok(resolve(a, beamRef(), {})), beamDefaultOracle(), 'first catalog changed');
    equal(ok(resolve(b, beamRef(), {})).nominalMassKg, 1000, 'second catalog changed');
  });
  test('D16', 'fresh resolved values and stable mounts', () => {
    const c = catalog();
    const a = ok(resolve(c, beamRef(), {}));
    const b = ok(resolve(c, beamRef(), {}));
    equal(a, beamDefaultOracle(), 'first resolution');
    equal(b, beamDefaultOracle(), 'second resolution');
    distinctObjects(a, b);
    equal(
      ok(resolve(c, beamRef(), { lengthMeters: 3 })).mounts.map((m) => m.key),
      ['minusX', 'plusX'],
      'stable keys',
    );
  });
  test('D17', 'null catalog', () => reject(createCatalog(null), 'invalidShape'));
  invalid('D18', 'extra catalog key', 'invalidShape', (f) => {
    f.extra = true;
  });
  test('D19', 'inherited record', () =>
    reject(createCatalog(Object.create(fixture())), 'invalidShape'),
  );
  test('D20', 'accessor never invoked', () => {
    const f = fixture();
    let calls = 0;
    Object.defineProperty(f, 'revision', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    reject(createCatalog(f), 'invalidShape');
    require(calls === 0, 'getter called');
  });
  invalid('D21', 'sparse materials', 'invalidShape', (f) => {
    delete f.materials[0];
  });
  invalid('D22', 'extra array key', 'invalidShape', (f) => {
    f.materials.extra = true;
  });
  invalid('D23', 'symbol key', 'invalidShape', (f) => {
    f[Symbol('extra')] = true;
  });
  invalid('D24', 'nonenumerable extra', 'invalidShape', (f) => {
    Object.defineProperty(f, 'extra', { value: true });
  });
  invalid('D25', 'empty materials', 'invalidValue', (f) => {
    f.materials = [];
  });
  invalid('D26', 'materials capacity', 'capacity', oversized('materials', 'material'));
  invalid('D27', 'parts capacity', 'capacity', oversized('parts', 'part'));
  invalid('D28', 'connections capacity', 'capacity', oversized('connections', 'connection'));
  invalid('D29', 'entries capacity', 'capacity', oversized('entries', 'entry'));
  invalid('D30', 'duplicate material', 'duplicateId', (f) => {
    f.materials.push(structuredClone(f.materials[0]));
  });
  invalid('D31', 'duplicate part different revision', 'duplicateId', (f) => {
    const p = structuredClone(f.parts[0]);
    p.ref.revision = 2;
    f.parts.push(p);
  });
  invalid('D32', 'duplicate connection', 'duplicateId', (f) => {
    f.connections.push(structuredClone(f.connections[0]));
  });
  invalid('D33', 'duplicate entry', 'duplicateId', (f) => {
    f.entries.push(structuredClone(f.entries[0]));
  });
  invalid('D34', 'material reference wrong role', 'invalidValue', (f) => {
    f.parts[0].materialRef = blockRef();
  });
  invalid('D35', 'uppercase ID', 'invalidValue', (f) => {
    f.parts[0].ref.id = 'qualification:part/Block';
  });
  invalid('D36', 'zero revision', 'invalidValue', (f) => {
    f.parts[0].ref.revision = 0;
  });
  invalid('D37', 'unsafe revision', 'invalidValue', (f) => {
    f.parts[0].ref.revision = Number.MAX_SAFE_INTEGER + 1;
  });
  invalid('D38', 'NaN density', 'invalidValue', (f) => {
    f.materials[0].densityKgPerM3 = NaN;
  });
  invalid('D39', 'zero density', 'invalidValue', (f) => {
    f.materials[0].densityKgPerM3 = 0;
  });
  invalid('D40', 'missing material', 'missingReference', (f) => {
    f.parts[0].materialRef = ref('material', 'missing');
  });
  invalid('D41', 'stale material revision', 'revisionMismatch', (f) => {
    f.parts[0].materialRef.revision = 2;
  });
  invalid('D42', 'missing entry target', 'missingReference', (f) => {
    f.entries[0].definitionRef = ref('part', 'missing');
  });
  invalid('D43', 'stale beam entry target', 'revisionMismatch', (f) => {
    f.entries[1].definitionRef.revision = 1;
  });
  invalid('D44', 'energy edge kind', 'unsupportedKind', (f) => {
    f.connections[0].edgeKind = 'energy';
  });
  invalid('D45', 'unsupported geometry', 'unsupportedKind', (f) => {
    f.parts[0].geometry.kind = 'sphere';
  });
  invalid('D46', 'infinite length', 'invalidValue', (f) => {
    f.parts[0].geometry.lengthMeters = Infinity;
  });
  invalid('D47', 'dimension below minimum', 'invalidValue', (f) => {
    f.parts[0].geometry.widthMeters = 0.09;
  });
  invalid('D48', 'descending choices', 'invalidValue', (f) => {
    f.parts[1].geometry.lengthChoicesMeters = [3, 2, 1];
  });
  invalid('D49', 'duplicate choices', 'invalidValue', (f) => {
    f.parts[1].geometry.lengthChoicesMeters = [1, 2, 2];
  });
  invalid('D50', 'default outside choices', 'invalidValue', (f) => {
    f.parts[1].geometry.defaultLengthMeters = 4;
  });
  invalid('D51', 'choices capacity', 'capacity', (f) => {
    f.parts[1].geometry.lengthChoicesMeters = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5];
  });
  invalid('D52', 'empty choices', 'invalidValue', (f) => {
    f.parts[1].geometry.lengthChoicesMeters = [];
  });
  retainedReject('D53', 'fixed config extra key', 'invalidShape', (c) =>
    resolve(c, blockRef(), { lengthMeters: 1 }),
  );
  retainedReject('D54', 'beam unknown key', 'invalidShape', (c) =>
    resolve(c, beamRef(), { widthMeters: 1 }),
  );
  retainedReject('D55', 'beam undefined length', 'invalidValue', (c) =>
    resolve(c, beamRef(), { lengthMeters: undefined }),
  );
  retainedReject('D56', 'beam unlisted length', 'invalidValue', (c) =>
    resolve(c, beamRef(), { lengthMeters: 1.5 }),
  );
  retainedReject('D57', 'stale beam lookup', 'revisionMismatch', (c) =>
    c.readPart(ref('part', 'beam')),
  );
  retainedReject('D58', 'missing part lookup', 'missingReference', (c) =>
    c.readPart(ref('part', 'missing')),
  );
  retainedReject('D59', 'wrong lookup role', 'invalidValue', (c) => c.readPart(rigidRef()));
  retainedReject('D60', 'recovery after rejected config', 'invalidValue', (c) =>
    resolve(c, beamRef(), { lengthMeters: 4 }),
  );

  return {
    status: cases.length === 60 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
  };
}
