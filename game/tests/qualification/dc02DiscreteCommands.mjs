// DC02.10A D01–D72: independent literal oracles for actual command and permission leaves.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { evaluatePermission } from '../../src/participants/permissions/evaluatePermission.ts';
import { validateCommand } from '../../src/commands/validateCommand.ts';
import { precheckConstructionCommand } from '../../src/commands/precheckConstructionCommand.ts';

const ref = (role, key, revision = 1) => ({ id: 'qualification:' + role + '/' + key, revision });
const materialRef = () => ref('material', 'test-solid');
const fixture = () => ({
  revision: 1,
  materials: [{ ref: materialRef(), densityKgPerM3: 1000 }],
  parts: [
    {
      kind: 'part',
      ref: ref('part', 'block'),
      geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
      materialRef: materialRef(),
      mountProfile: 'axialEnds',
    },
    {
      kind: 'part',
      ref: ref('part', 'beam', 2),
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
    {
      kind: 'connection',
      ref: ref('connection', 'rigid'),
      edgeKind: 'rigid',
      mountProfile: 'axialEnds',
    },
  ],
  entries: [
    { ref: ref('entry', 'block'), definitionRef: ref('part', 'block') },
    { ref: ref('entry', 'beam'), definitionRef: ref('part', 'beam', 2) },
    { ref: ref('entry', 'rigid'), definitionRef: ref('connection', 'rigid') },
  ],
});

const ruleInput = () => ({
  revision: 1,
  phase: 'active',
  sharedEdit: false,
  allowedActions: ['create', 'reconfigure', 'connect', 'disconnect', 'remove'],
  allowedEntries: [ref('entry', 'block'), ref('entry', 'beam'), ref('entry', 'rigid')],
});

const require = (condition, label) => {
  if (!condition) throw Error(label);
};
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
  require(JSON.stringify(canonical(actual)) === JSON.stringify(canonical(expected)), label +
    ': ' +
    JSON.stringify(actual));
function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
function ok(result) {
  require(result.kind === 'ok' && Object.hasOwn(result, 'value'), 'expected ok: ' +
    JSON.stringify(result));
  require(Object.isFrozen(result), 'mutable result');
  return result.value;
}
function reject(result, reason) {
  equal(result, { kind: 'rejected', reason }, 'exact rejection');
  require(Object.isFrozen(result) && !Object.hasOwn(result, 'value'), 'rejection not isolated');
}
const catalog = () => ok(createCatalog(fixture()));
const mode = (input = ruleInput(), c = catalog()) => ok(resolveModePermission(c, input));
const roster = (ids = [1, 2]) => ok(createParticipantRegistry(ids));

const pose = () => ({ positionMeters: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: 0, z: 0, w: 1 } });
const actor = (participantId = 1, ruleRevision = 1) => ({ participantId, ruleRevision });
const create = (key = 'block', configuration = {}, worldFromPart = pose(), participantId = 1) => ({
  ...actor(participantId),
  kind: 'create',
  payload: { entryRef: ref('entry', key), configuration, worldFromPart },
});
const edit = (
  configuration = { lengthMeters: 3 },
  participantId = 1,
  partId = 11,
  expectedConfigRevision = 2,
) => ({
  ...actor(participantId),
  kind: 'reconfigure',
  payload: { partId, expectedConfigRevision, configuration },
});
const endpoint = (partId, mountKey, expectedConfigRevision = 2) => ({
  partId,
  mountKey,
  expectedConfigRevision,
});
const connect = (
  a = endpoint(11, 'plusX'),
  b = endpoint(12, 'minusX'),
  participantId = 1,
  key = 'rigid',
) => ({ ...actor(participantId), kind: 'connect', payload: { entryRef: ref('entry', key), a, b } });
const disconnect = (connectionId = 31, expectedConnectionRevision = 1, participantId = 1) => ({
  ...actor(participantId),
  kind: 'disconnect',
  payload: { connectionId, expectedConnectionRevision },
});
const remove = (partId = 11, participantId = 1, expectedConfigRevision = 2) => ({
  ...actor(participantId),
  kind: 'remove',
  payload: { partId, expectedConfigRevision },
});
const part = (partId, ownerId, key = 'beam', revision = 2) => ({
  partId,
  ownerId,
  definitionRef: ref('part', key, revision),
  configRevision: 2,
  configuration: key === 'beam' ? { lengthMeters: 2 } : {},
});
const edge = (
  connectionId = 31,
  aPartId = 11,
  bPartId = 12,
  aMount = 'plusX',
  bMount = 'minusX',
) => ({
  connectionId,
  revision: 1,
  edgeKind: 'rigid',
  definitionRef: ref('connection', 'rigid'),
  aPartId,
  bPartId,
  aMount,
  bMount,
});
function setup(options = {}) {
  const c = catalog(),
    m = mode(options.rule ?? ruleInput(), c),
    r = roster();
  const parts = [part(11, 1), part(12, 1), part(21, 2, 'block', 1)],
    edges = options.edges ?? [];
  const permissionParts = parts.map(({ partId, ownerId, definitionRef, configRevision }) => ({
    partId,
    ownerId,
    definitionRef,
    configRevision,
  }));
  const constructionParts = parts.map(
    ({ partId, definitionRef, configRevision, configuration }) => {
      const occupiedMountKeys = [];
      for (const e of edges) {
        if (e.aPartId === partId) occupiedMountKeys.push(e.aMount);
        if (e.bPartId === partId) occupiedMountKeys.push(e.bMount);
      }
      return {
        partId,
        definitionRef,
        configRevision,
        configuration,
        occupiedMountKeys,
        incidentConnectionCount: occupiedMountKeys.length,
      };
    },
  );
  const permissionEdges = edges.map(
    ({ connectionId, revision, edgeKind, definitionRef, aPartId, bPartId }) => ({
      connectionId,
      revision,
      edgeKind,
      definitionRef,
      aPartId,
      bPartId,
    }),
  );
  const partIndex = new Map(permissionParts.map((p) => [p.partId, p]));
  const constructionIndex = new Map(constructionParts.map((p) => [p.partId, p]));
  const edgeIndex = new Map(permissionEdges.map((e) => [e.connectionId, e]));
  options.alter?.(constructionParts, constructionIndex);
  const trace = [],
    queries = [];
  const permissions = {
    roster: r,
    mode: m,
    catalog: c,
    readPart(id) {
      trace.push('permissionPart:' + id);
      return partIndex.get(id);
    },
    readConnection(id) {
      trace.push('permissionEdge:' + id);
      return edgeIndex.get(id);
    },
  };
  const sources = {
    catalog: c,
    evaluatePermission(query) {
      trace.push('permission');
      queries.push(query);
      return evaluatePermission(permissions, query);
    },
    readConstructionPart(id) {
      trace.push('construction:' + id);
      return constructionIndex.get(id);
    },
  };
  const snapshot = () =>
    JSON.stringify(
      canonical({
        parts,
        edges,
        permissionParts,
        constructionParts,
        permissionEdges,
        indexedParts: [...partIndex],
        indexedConstruction: [...constructionIndex],
        indexedEdges: [...edgeIndex],
        rule: m.rule,
        roster: r.participantIds,
        catalog: c.manifest,
      }),
    );
  return { sources, snapshot, trace, queries };
}
function structural(input, expected = input) {
  const before = JSON.stringify(canonical(input)),
    result = validateCommand(input),
    value = ok(result);
  equal(result, { kind: 'ok', value: expected }, 'structural result');
  require(frozen(result) &&
    value !== input &&
    value.payload !== input.payload, 'alias or mutable command');
  require(before === JSON.stringify(canonical(input)), 'input changed');
  return value;
}
function candidate(f, input, expected) {
  const before = f.snapshot(),
    inputBefore = JSON.stringify(canonical(input));
  const result = precheckConstructionCommand(f.sources, input);
  if (typeof expected === 'string') reject(result, expected);
  else {
    equal(result, { kind: 'ok', value: expected }, 'candidate');
    require(frozen(result) &&
      result.value !== input &&
      result.value.payload !== input.payload, 'mutable or aliased candidate');
  }
  require(before === f.snapshot(), 'owner facts changed');
  require(inputBefore === JSON.stringify(canonical(input)), 'input changed');
}
function recovery(f, options) {
  const closed =
    options.rule?.phase === 'closed' ||
    (options.rule?.allowedActions && !options.rule.allowedActions.includes('create'));
  candidate(f, create(), closed ? 'notPermitted' : create());
  if (closed) candidate(setup(), create(), create());
}

export function run() {
  const cases = [],
    failures = [];
  const test = (id, name, fn) => {
    try {
      fn();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, error: String(error) });
    }
  };
  const invalid = (id, name, input, reason = 'invalidShape') =>
    test(id, name, () => {
      reject(validateCommand(input), reason);
      const f = setup(),
        before = f.snapshot();
      reject(precheckConstructionCommand(f.sources, input), reason);
      equal(f.trace, [], 'invalid shape read authority');
      require(before === f.snapshot(), 'invalid shape changed facts');
      recovery(f, {});
    });
  const check = (id, name, input, expected, options = {}) =>
    test(id, name, () => {
      const f = setup(options);
      candidate(f, input, expected);
      require(f.trace[0] === 'permission' &&
        f.queries.length === 1, 'permission not first or repeated');
      if (options.trace) equal(f.trace, options.trace, 'read ordering');
      if (options.query) equal(f.queries[0], options.query, 'permission projection');
      if (typeof expected === 'string') recovery(f, options);
    });
  test('D01', 'structural create', () => structural(create()));
  test('D02', 'structural reconfigure', () => structural(edit()));
  test('D03', 'structural connect', () => structural(connect()));
  test('D04', 'structural disconnect', () => structural(disconnect()));
  test('D05', 'structural remove', () => structural(remove()));
  invalid('D06', 'unknown kind', { ...create(), kind: 'repair' }, 'invalidValue');
  invalid('D07', 'extra envelope', { ...create(), participantRole: 'host' });
  test('D08', 'missing payload', () => {
    const input = create();
    delete input.payload;
    reject(validateCommand(input), 'invalidShape');
  });
  invalid('D09', 'zero participant', { ...create(), participantId: 0 }, 'invalidValue');
  invalid(
    'D10',
    'unsafe rule revision',
    { ...create(), ruleRevision: 9007199254740992 },
    'invalidValue',
  );
  invalid('D11', 'caller cost', { ...create(), payload: { ...create().payload, costUnits: 0 } });
  test('D12', 'inherited payload', () => {
    const input = create();
    input.payload = Object.create(input.payload);
    reject(validateCommand(input), 'invalidShape');
  });
  test('D13', 'accessor never called', () => {
    let calls = 0;
    const input = create();
    Object.defineProperty(input.payload, 'configuration', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    const f = setup();
    reject(validateCommand(input), 'invalidShape');
    reject(precheckConstructionCommand(f.sources, input), 'invalidShape');
    equal(f.trace, [], 'accessor read authority');
    require(calls === 0, 'getter called');
  });
  test('D14', 'symbol field', () => {
    const input = connect();
    input.payload.a[Symbol('extra')] = 1;
    reject(validateCommand(input), 'invalidShape');
  });
  test('D15', 'nonenumerable field', () => {
    const input = create();
    Object.defineProperty(input.payload, 'ownerId', { value: 1 });
    reject(validateCommand(input), 'invalidShape');
  });
  invalid(
    'D16',
    'wrong entry role',
    { ...create(), payload: { ...create().payload, entryRef: ref('part', 'block') } },
    'invalidValue',
  );
  invalid('D17', 'malformed entry ref', {
    ...create(),
    payload: { ...create().payload, entryRef: { id: 'qualification:entry/block' } },
  });
  invalid('D18', 'unknown mount', connect(endpoint(11, 'center')), 'invalidValue');
  invalid(
    'D19',
    'same part',
    connect(endpoint(11, 'plusX'), endpoint(11, 'minusX')),
    'invalidValue',
  );
  invalid('D20', 'zero endpoint revision', connect(endpoint(11, 'plusX', 0)), 'invalidValue');
  test('D21', 'empty config', () => structural(create('beam', {})));
  test('D22', 'explicit length', () => structural(create('beam', { lengthMeters: 2 })));
  invalid('D23', 'extra config', create('beam', { lengthMeters: 2, widthMeters: 1 }));
  test('D24', 'nonpositive and nonfinite length', () => {
    for (const lengthMeters of [0, -1, NaN, Infinity, -Infinity])
      reject(validateCommand(create('beam', { lengthMeters })), 'invalidValue');
  });
  test('D25', 'inclusive position bounds', () =>
    structural(
      create(
        'block',
        {},
        {
          ...pose(),
          positionMeters: { x: -10, y: 10, z: -10 },
        },
      ),
    ),
  );
  invalid(
    'D26',
    'position outside bounds',
    create(
      'block',
      {},
      {
        ...pose(),
        positionMeters: { x: 10.0001, y: 0, z: 0 },
      },
    ),
    'invalidValue',
  );
  test('D27', 'nonfinite position', () => {
    for (const x of [NaN, Infinity, -Infinity])
      reject(
        validateCommand(
          create(
            'block',
            {},
            {
              ...pose(),
              positionMeters: { x, y: 0, z: 0 },
            },
          ),
        ),
        'invalidValue',
      );
  });
  invalid(
    'D28',
    'missing position coordinate',
    create(
      'block',
      {},
      {
        ...pose(),
        positionMeters: { x: 0, y: 0 },
      },
    ),
  );
  test('D29', 'identity quaternion', () => structural(create()));
  invalid(
    'D30',
    'zero quaternion',
    create(
      'block',
      {},
      {
        ...pose(),
        rotation: { x: 0, y: 0, z: 0, w: 0 },
      },
    ),
    'invalidValue',
  );
  invalid(
    'D31',
    'norm two',
    create(
      'block',
      {},
      {
        ...pose(),
        rotation: { x: 1, y: 1, z: 1, w: 1 },
      },
    ),
    'invalidValue',
  );
  invalid(
    'D32',
    'component outside bound',
    create(
      'block',
      {},
      {
        ...pose(),
        rotation: { x: 0, y: 0, z: 0, w: 1.000002 },
      },
    ),
    'invalidValue',
  );
  test('D33', 'normalization', () =>
    structural(
      create(
        'block',
        {},
        {
          ...pose(),
          rotation: { x: 0, y: 0, z: 0, w: 1.0000005 },
        },
      ),
      create(),
    ),
  );
  test('D34', 'negative quaternion sign', () =>
    structural(
      create(
        'block',
        {},
        {
          ...pose(),
          rotation: { x: 0, y: 0, z: 0, w: -1 },
        },
      ),
    ),
  );
  test('D35', 'nonfinite rotation', () => {
    for (const w of [NaN, Infinity, -Infinity])
      reject(
        validateCommand(
          create(
            'block',
            {},
            {
              ...pose(),
              rotation: { x: 0, y: 0, z: 0, w },
            },
          ),
        ),
        'invalidValue',
      );
  });
  test('D36', 'deep copies', () => {
    const input = create('beam', { lengthMeters: 2 }),
      value = structural(input);
    input.payload.configuration.lengthMeters = 3;
    input.payload.entryRef.revision = 7;
    input.payload.worldFromPart.positionMeters.x = 5;
    input.payload.worldFromPart.rotation.w = 0;
    equal(value, create('beam', { lengthMeters: 2 }), 'create alias');
    const joint = connect(),
      copied = structural(joint);
    joint.payload.a.partId = 21;
    joint.payload.b.mountKey = 'plusX';
    joint.payload.entryRef.revision = 8;
    equal(copied, connect(), 'endpoint alias');
  });
  check('D37', 'block canonical', create(), create(), {
    trace: ['permission'],
    query: { ...actor(), kind: 'create', entryRef: ref('entry', 'block') },
  });
  check('D38', 'default beam canonical', create('beam'), create('beam', { lengthMeters: 2 }), {
    trace: ['permission'],
  });
  check(
    'D39',
    'explicit beam length',
    create('beam', { lengthMeters: 3 }),
    create('beam', { lengthMeters: 3 }),
  );
  check('D40', 'fixed config rejects length', create('block', { lengthMeters: 1 }), 'notPermitted');
  check('D41', 'unsupported length', create('beam', { lengthMeters: 1.5 }), 'notPermitted');
  check(
    'D42',
    'stale entry',
    { ...create(), payload: { ...create().payload, entryRef: ref('entry', 'block', 2) } },
    'notPermitted',
    { trace: ['permission'] },
  );
  check('D43', 'rigid entry create', create('rigid'), 'notPermitted', { trace: ['permission'] });
  check(
    'D44',
    'part entry connect',
    connect(endpoint(11, 'plusX'), endpoint(12, 'minusX'), 1, 'block'),
    'notPermitted',
    { trace: ['permission'] },
  );
  check('D45', 'nonmember', edit({ lengthMeters: 3 }, 3), 'notPermitted', {
    trace: ['permission'],
  });
  check('D46', 'stale rule', { ...edit(), ruleRevision: 2 }, 'notPermitted', {
    trace: ['permission'],
  });
  check('D47', 'closed phase', edit(), 'notPermitted', {
    rule: { ...ruleInput(), phase: 'closed' },
    trace: ['permission'],
  });
  check('D48', 'action excluded', edit(), 'notPermitted', {
    rule: { ...ruleInput(), allowedActions: ['create'] },
    trace: ['permission'],
  });
  check('D49', 'free resize', edit(), edit(), {
    trace: ['permission', 'permissionPart:11', 'construction:11'],
    query: { ...actor(), kind: 'reconfigure', partId: 11, expectedConfigRevision: 2 },
  });
  check('D50', 'occupied frame change', edit(), 'notPermitted', { edges: [edge()] });
  check('D51', 'unchanged occupied frame', edit({}), edit({ lengthMeters: 2 }), {
    edges: [edge()],
  });
  check('D52', 'stale target revision', edit({ lengthMeters: 3 }, 1, 11, 1), 'notPermitted', {
    trace: ['permission', 'permissionPart:11'],
  });
  check('D53', 'nonowner resize', edit({ lengthMeters: 3 }, 2), 'notPermitted', {
    trace: ['permission', 'permissionPart:11'],
  });
  check('D54', 'shared resize', edit({ lengthMeters: 3 }, 2), edit({ lengthMeters: 3 }, 2), {
    rule: { ...ruleInput(), sharedEdit: true },
  });
  check('D55', 'missing construction fact', edit(), 'notPermitted', {
    alter: (_parts, index) => index.delete(11),
  });
  test('D56', 'mismatched construction fact', () => {
    for (const change of [{ partId: 99 }, { configRevision: 3 }]) {
      const f = setup({ alter: (parts) => Object.assign(parts[0], change) });
      candidate(f, edit(), 'notPermitted');
      recovery(f, {});
    }
  });
  check('D57', 'own free endpoints', connect(), connect(), {
    trace: [
      'permission',
      'permissionPart:11',
      'permissionPart:12',
      'construction:11',
      'construction:12',
    ],
    query: {
      ...actor(),
      kind: 'connect',
      entryRef: ref('entry', 'rigid'),
      a: { partId: 11, expectedConfigRevision: 2 },
      b: { partId: 12, expectedConfigRevision: 2 },
    },
  });
  check(
    'D58',
    'mixed ownership',
    connect(endpoint(11, 'plusX'), endpoint(21, 'minusX')),
    'notPermitted',
    { trace: ['permission', 'permissionPart:11', 'permissionPart:21'] },
  );
  check(
    'D59',
    'shared mixed connect',
    connect(endpoint(11, 'plusX'), endpoint(21, 'minusX')),
    connect(endpoint(11, 'plusX'), endpoint(21, 'minusX')),
    { rule: { ...ruleInput(), sharedEdit: true } },
  );
  check(
    'D60',
    'stale endpoint',
    connect(endpoint(11, 'plusX'), endpoint(12, 'minusX', 1)),
    'notPermitted',
    { trace: ['permission', 'permissionPart:11', 'permissionPart:12'] },
  );
  check(
    'D61',
    'occupied a',
    connect(endpoint(11, 'plusX'), endpoint(12, 'plusX')),
    'notPermitted',
    {
      edges: [edge()],
      trace: ['permission', 'permissionPart:11', 'permissionPart:12', 'construction:11'],
    },
  );
  check(
    'D62',
    'occupied b',
    connect(endpoint(11, 'minusX'), endpoint(12, 'minusX')),
    'notPermitted',
    {
      edges: [edge()],
      trace: [
        'permission',
        'permissionPart:11',
        'permissionPart:12',
        'construction:11',
        'construction:12',
      ],
    },
  );
  check('D63', 'duplicate logical pair', connect(), 'notPermitted', { edges: [edge()] });
  check(
    'D64',
    'parallel different free mounts',
    connect(endpoint(11, 'minusX'), endpoint(12, 'plusX')),
    connect(endpoint(11, 'minusX'), endpoint(12, 'plusX')),
    { edges: [edge()] },
  );
  check('D65', 'disconnect actual edge', disconnect(), disconnect(), {
    edges: [edge()],
    trace: ['permission', 'permissionEdge:31', 'permissionPart:11', 'permissionPart:12'],
    query: { ...actor(), kind: 'disconnect', connectionId: 31, expectedConnectionRevision: 1 },
  });
  check('D66', 'stale edge', disconnect(31, 2), 'notPermitted', {
    edges: [edge()],
    trace: ['permission', 'permissionEdge:31'],
  });
  check('D67', 'wrong edge kind', disconnect(), 'notPermitted', {
    edges: [{ ...edge(), edgeKind: 'articulated' }],
    trace: ['permission', 'permissionEdge:31'],
  });
  check('D68', 'mixed owner disconnect', disconnect(32), 'notPermitted', {
    edges: [edge(32, 11, 21)],
  });
  check('D69', 'isolated remove', remove(), remove(), {
    trace: ['permission', 'permissionPart:11', 'construction:11'],
    query: { ...actor(), kind: 'remove', partId: 11, expectedConfigRevision: 2 },
  });
  check('D70', 'incident edge remove', remove(), 'notPermitted', { edges: [edge()] });
  check('D71', 'foreign owner remove', remove(21), 'notPermitted', {
    trace: ['permission', 'permissionPart:21'],
  });
  test('D72', 'corrupt owner facts deny', () => {
    for (const patch of [
      { occupiedMountKeys: ['plusX', 'plusX'], incidentConnectionCount: 2 },
      { occupiedMountKeys: [], incidentConnectionCount: 1 },
      { occupiedMountKeys: ['center'], incidentConnectionCount: 1 },
      { definitionRef: ref('part', 'beam', 1) },
    ]) {
      const f = setup({ alter: (parts) => Object.assign(parts[0], patch) });
      candidate(f, remove(), 'notPermitted');
      recovery(f, {});
    }
    const missing = setup({ alter: (_parts, index) => index.delete(11) });
    candidate(missing, remove(), 'notPermitted');
    recovery(missing, {});
  });
  return {
    status: cases.length === 72 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
  };
}
