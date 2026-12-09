// DC02.11A C01–C64: actual opaque context and current owner predicates.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { evaluatePermission } from '../../src/participants/permissions/evaluatePermission.ts';
import { createCommandContext } from '../../src/commands/createCommandContext.ts';
import { precheckContextualConstructionCommand } from '../../src/commands/precheckContextualConstructionCommand.ts';
import { validateBindingContextProbe } from '../../src/commands/validateBindingContextProbe.ts';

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
  return { sources, snapshot, trace, queries, roster: r };
}

const context = (ids = [1, 2]) => createCommandContext(roster(ids));
const absent = (value, label) => require(value === undefined, label);
function issued(c, id = 1) {
  const token = c.issue(id);
  require(token !== undefined && typeof token === 'object' && token !== null, 'missing token');
  require(Object.isFrozen(token) && Reflect.ownKeys(token).length === 0, 'not opaque frozen token');
  require(c.currentParticipant(token) === id, 'incorrect current actor');
  return token;
}
function contextual(f, c, token, input, expected, trace) {
  const before = f.snapshot(),
    from = f.trace.length,
    queryCount = f.queries.length;
  const result = precheckContextualConstructionCommand(c, f.sources, token, input);
  if (typeof expected === 'string') reject(result, expected);
  else {
    equal(result, { kind: 'ok', value: expected }, 'candidate');
    require(frozen(result) &&
      result.value !== input &&
      result.value.payload !== input.payload, 'alias or mutable candidate');
  }
  require(before === f.snapshot(), 'owner facts changed');
  if (trace) {
    equal(f.trace.slice(from), trace, 'owner reads');
    require(f.queries.length - queryCount ===
      trace.filter((x) => x === 'permission').length, 'permission count');
  }
  return result;
}
function harness(options = {}) {
  const f = setup(options),
    c = createCommandContext(f.roster);
  return { f, c, t: issued(c) };
}
function recover(f, c, t) {
  contextual(f, c, t, create(), create(), ['permission']);
  require(c.currentParticipant(t) === 1, 'current token changed');
}
function stale(f, c, t, rotate) {
  const command = create(),
    before = JSON.stringify(command);
  require(rotate(), 'rotation failed');
  contextual(f, c, t, command, 'notPermitted', []);
  absent(c.currentParticipant(t), 'old context current');
  const fresh = issued(c);
  require(fresh !== t, 'old context resurrected');
  recover(f, c, fresh);
  contextual(f, c, t, command, 'notPermitted', []);
  require(JSON.stringify(command) === before, 'retained command changed');
}
const bindingFact = (participantId = 1) => ({
  participantId,
  targetId: participantId === 1 ? 11 : 21,
  channel: 'drive',
  revision: 2,
});
const bindingQuery = (participantId = 1) => ({
  participantId,
  targetId: participantId === 1 ? 11 : 21,
  channel: 'drive',
  expectedBindingRevision: 2,
});
function bindingFixture() {
  const c = context(),
    t = issued(c),
    facts = [bindingFact(), bindingFact(2)],
    reads = [];
  const read = (id) => {
    reads.push(id);
    return facts.find((x) => x?.participantId === id);
  };
  return { c, t, facts, reads, read };
}
function bindingCheck(b, input, allowed, expectedReads, token = b.t, read = b.read) {
  const before = JSON.stringify(canonical(b.facts)),
    start = b.reads.length;
  const result = validateBindingContextProbe(b.c, read, token, input);
  equal(
    result,
    allowed ? { kind: 'allowedCandidate' } : { kind: 'rejected', reason: 'notPermitted' },
    'binding decision',
  );
  require(frozen(result), 'mutable binding decision');
  require(before === JSON.stringify(canonical(b.facts)), 'binding facts changed');
  equal(b.reads.slice(start), expectedReads, 'binding read trace');
}
function thrownSame(fn, error) {
  let actual;
  try {
    fn();
  } catch (caught) {
    actual = caught;
  }
  require(actual === error, 'trusted fault swallowed or replaced');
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
  test('C01', 'opaque original token', () => {
    const c = context(),
      t = issued(c);
    require(Object.isFrozen(c), 'mutable capability');
    equal(JSON.stringify(t), '{}', 'token carries fields');
  });
  test('C02', 'repeat issue same original', () => {
    const c = context(),
      t = issued(c);
    require(c.issue(1) === t, 'identity rotated');
  });
  test('C03', 'distinct actors', () => {
    const c = context();
    require(issued(c) !== issued(c, 2), 'shared token');
  });
  test('C04', 'distinct factories', () => {
    require(issued(context()) !== issued(context()), 'shared instance token');
  });
  test('C05', 'foreign actor', () => {
    const c = context();
    absent(c.issue(3), 'foreign actor issued');
  });
  test('C06', 'invalid actor inputs', () => {
    const c = context();
    for (const id of [0, -1, 9007199254740992, '1', NaN, Infinity, null, {}])
      absent(c.issue(id), 'invalid actor issued');
  });
  test('C07', 'one member', () => {
    const c = context([1]);
    issued(c);
    absent(c.issue(2), 'nonmember issued');
  });
  test('C08', 'invalid issuance preserves original', () => {
    const c = context(),
      t = issued(c);
    absent(c.issue(3), 'invalid issuance');
    require(c.issue(1) === t, 'identity changed');
  });
  test('C09', 'actor1 lookup', () => {
    const c = context();
    require(c.currentParticipant(issued(c)) === 1, 'actor1');
  });
  test('C10', 'actor2 lookup', () => {
    const c = context();
    require(c.currentParticipant(issued(c, 2)) === 2, 'actor2');
  });
  test('C11', 'structural forgery', () => {
    const c = context(),
      t = issued(c);
    for (const copy of [{}, { ...t }, Object.freeze({ ...t })])
      absent(c.currentParticipant(copy), 'forged token');
  });
  test('C12', 'JSON roundtrip', () => {
    const c = context(),
      t = issued(c);
    absent(c.currentParticipant(JSON.parse(JSON.stringify(t))), 'serialized token accepted');
  });
  test('C13', 'foreign factory token', () => {
    const c = context();
    issued(c);
    absent(c.currentParticipant(issued(context())), 'foreign token');
  });
  test('C14', 'primitive tokens', () => {
    const c = context();
    issued(c);
    for (const t of [null, undefined, 1, '1', true, Symbol('token'), () => {}])
      absent(c.currentParticipant(t), 'primitive accepted');
  });
  test('C15', 'inherited token', () => {
    const c = context(),
      t = issued(c);
    absent(c.currentParticipant(Object.create(t)), 'prototype accepted');
  });
  test('C16', 'Proxy wrapper no traps', () => {
    const c = context(),
      t = issued(c);
    let calls = 0;
    const trap = () => {
      calls++;
      throw Error('token inspected');
    };
    const wrapped = new Proxy(t, {
      get: trap,
      getPrototypeOf: trap,
      ownKeys: trap,
      getOwnPropertyDescriptor: trap,
    });
    absent(c.currentParticipant(wrapped), 'Proxy accepted');
    require(calls === 0, 'token reflected');
  });
  test('C17', 'view invalidates both', () => {
    const c = context(),
      a = issued(c),
      b = issued(c, 2);
    require(c.advanceView(), 'rotation');
    absent(c.currentParticipant(a), 'old1');
    absent(c.currentParticipant(b), 'old2');
  });
  test('C18', 'new view identity', () => {
    const c = context(),
      t = issued(c);
    require(c.advanceView(), 'rotation');
    require(issued(c) !== t, 'same token');
  });
  test('C19', 'no refresh old view', () => {
    const c = context(),
      t = issued(c);
    require(c.advanceView(), 'rotation');
    issued(c);
    absent(c.currentParticipant(t), 'old valid');
  });
  test('C20', 'repeated rotations', () => {
    const c = context(),
      old = [];
    for (let i = 0; i < 8; i++) {
      old.push(issued(c));
      require(c.advanceView(), 'rotation');
    }
    issued(c);
    for (const t of old) absent(c.currentParticipant(t), 'old resurrected');
  });
  test('C21', 'replace invalidates both', () => {
    const c = context(),
      a = issued(c),
      b = issued(c, 2);
    require(c.replaceIncarnation(), 'replace');
    absent(c.currentParticipant(a), 'old1');
    absent(c.currentParticipant(b), 'old2');
  });
  test('C22', 'fresh incarnation same numeric actor', () => {
    const c = context(),
      t = issued(c);
    require(c.replaceIncarnation(), 'replace');
    require(issued(c) !== t, 'reused token');
  });
  test('C23', 'old incarnation remains stale', () => {
    const c = context(),
      t = issued(c);
    require(c.replaceIncarnation(), 'replace');
    issued(c);
    absent(c.currentParticipant(t), 'old incarnation valid');
  });
  test('C24', 'independent incarnation unaffected', () => {
    const a = context(),
      b = context(),
      t = issued(b);
    issued(a);
    require(a.replaceIncarnation(), 'replace');
    require(b.issue(1) === t && b.currentParticipant(t) === 1, 'other instance changed');
  });
  test('C25', 'paused', () => {
    const c = context(),
      t = issued(c);
    require(c.setPhase('paused'), 'pause');
    absent(c.currentParticipant(t), 'paused accepted');
    absent(c.issue(1), 'paused issued');
  });
  test('C26', 'protected', () => {
    const c = context(),
      t = issued(c);
    require(c.setPhase('protected'), 'protect');
    absent(c.currentParticipant(t), 'protected accepted');
    absent(c.issue(2), 'protected issued');
  });
  test('C27', 'non-ready rotation rejected', () => {
    for (const phase of ['paused', 'protected']) {
      const c = context(),
        t = issued(c);
      require(c.setPhase(phase), 'phase');
      require(!c.advanceView() && !c.replaceIncarnation(), 'rotation allowed');
      require(c.setPhase('ready') && c.issue(1) === t, 'failed rotation changed token');
    }
  });
  test('C28', 'explicit resume same identity', () => {
    const c = context(),
      t = issued(c);
    for (const phase of ['paused', 'protected']) {
      require(c.setPhase(phase) && c.setPhase(phase) && c.setPhase('ready'), 'phase');
      require(c.issue(1) === t && c.currentParticipant(t) === 1, 'resume changed token');
    }
  });
  test('C29', 'invalid phase unchanged', () => {
    const c = context(),
      t = issued(c);
    for (const phase of ['retired', 'running', 1, null, {}])
      require(!c.setPhase(phase), 'invalid phase accepted');
    require(c.issue(1) === t, 'phase changed');
  });
  test('C30', 'retire invalidates both', () => {
    const c = context(),
      a = issued(c),
      b = issued(c, 2);
    require(c.retire(), 'retire');
    absent(c.currentParticipant(a), 'retired1');
    absent(c.currentParticipant(b), 'retired2');
  });
  test('C31', 'repeat retire false', () => {
    const c = context();
    require(c.retire() && !c.retire(), 'retire repeat');
  });
  test('C32', 'retired terminal', () => {
    const c = context();
    require(c.setPhase('paused') && c.retire(), 'retire paused');
    for (const p of ['ready', 'paused', 'protected'])
      require(!c.setPhase(p), 'retired phase changed');
    require(!c.advanceView() && !c.replaceIncarnation(), 'retired rotation');
    absent(c.issue(1), 'retired issue');
  });
  test('C33', 'contextual create', () => {
    const { f, c, t } = harness();
    recover(f, c, t);
  });
  test('C34', 'contextual reconfigure', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, edit(), edit(), ['permission', 'permissionPart:11', 'construction:11']);
  });
  test('C35', 'contextual connect', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, connect(), connect(), [
      'permission',
      'permissionPart:11',
      'permissionPart:12',
      'construction:11',
      'construction:12',
    ]);
  });
  test('C36', 'disconnect and isolated remove', () => {
    const a = harness({ edges: [edge()] }),
      b = harness();
    contextual(a.f, a.c, a.t, disconnect(), disconnect(), [
      'permission',
      'permissionEdge:31',
      'permissionPart:11',
      'permissionPart:12',
    ]);
    contextual(b.f, b.c, b.t, remove(), remove(), [
      'permission',
      'permissionPart:11',
      'construction:11',
    ]);
  });
  test('C37', 'foreign instance denied', () => {
    const { f, c, t } = harness(),
      foreign = issued(context());
    contextual(f, c, foreign, create(), 'notPermitted', []);
    recover(f, c, t);
    contextual(f, c, foreign, create(), 'notPermitted', []);
  });
  test('C38', 'previous incarnation denied', () => {
    const { f, c, t } = harness();
    stale(f, c, t, () => c.replaceIncarnation());
  });
  test('C39', 'stale observation denied', () => {
    const { f, c, t } = harness();
    stale(f, c, t, () => c.advanceView());
  });
  test('C40', 'forged context denied', () => {
    const { f, c, t } = harness(),
      fake = Object.freeze({ ...t });
    contextual(f, c, fake, create(), 'notPermitted', []);
    recover(f, c, t);
    contextual(f, c, fake, create(), 'notPermitted', []);
  });
  test('C41', 'spoofed actor2', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, create('block', {}, pose(), 2), 'notPermitted', []);
    recover(f, c, t);
  });
  test('C42', 'foreign actor3', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, create('block', {}, pose(), 3), 'notPermitted', []);
    recover(f, c, t);
  });
  test('C43', 'malformed envelope', () => {
    const { f, c, t } = harness();
    for (const input of [
      null,
      { ...create(), extra: 1 },
      { kind: 'create', participantId: 1, ruleRevision: 1 },
    ])
      contextual(f, c, t, input, 'invalidShape', []);
    recover(f, c, t);
  });
  test('C44', 'invalid actor', () => {
    const { f, c, t } = harness();
    for (const participantId of [0, 9007199254740992, '1'])
      contextual(f, c, t, { ...create(), participantId }, 'invalidValue', []);
    recover(f, c, t);
  });
  test('C45', 'nested rejection preserved', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, create('beam', { lengthMeters: 2, extra: 1 }), 'invalidShape', []);
    recover(f, c, t);
  });
  test('C46', 'stale rule', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, { ...edit(), ruleRevision: 2 }, 'notPermitted', ['permission']);
    recover(f, c, t);
  });
  test('C47', 'nonowner action', () => {
    const { f, c, t } = harness();
    contextual(f, c, t, remove(21), 'notPermitted', ['permission', 'permissionPart:21']);
    recover(f, c, t);
  });
  test('C48', 'occupied mount edit', () => {
    const { f, c, t } = harness({ edges: [edge()] });
    contextual(f, c, t, edit(), 'notPermitted', [
      'permission',
      'permissionPart:11',
      'construction:11',
    ]);
    recover(f, c, t);
  });
  test('C49', 'paused and protected precheck', () => {
    const { f, c, t } = harness();
    for (const p of ['paused', 'protected']) {
      require(c.setPhase(p), 'phase');
      contextual(f, c, t, create(), 'notPermitted', []);
      require(c.setPhase('ready'), 'resume');
      recover(f, c, t);
    }
  });
  test('C50', 'retired precheck', () => {
    const { f, c, t } = harness();
    require(c.retire(), 'retire');
    contextual(f, c, t, create(), 'notPermitted', []);
    contextual(f, c, t, create(), 'notPermitted', []);
    const other = harness();
    recover(other.f, other.c, other.t);
  });
  test('C51', 'invalid context never inspects command', () => {
    const { f, c, t } = harness();
    let calls = 0;
    const trap = () => {
      calls++;
      throw Error('command inspected');
    };
    const command = Object.defineProperty({}, 'payload', { enumerable: true, get: trap });
    const proxied = new Proxy(command, {
      getPrototypeOf: trap,
      ownKeys: trap,
      getOwnPropertyDescriptor: trap,
    });
    contextual(f, c, {}, command, 'notPermitted', []);
    contextual(f, c, {}, proxied, 'notPermitted', []);
    require(calls === 0, 'invalid context inspected command');
    recover(f, c, t);
  });
  test('C52', 'owned candidate and one normalization', () => {
    const { f, c, t } = harness(),
      q = { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };
    const norm = Math.hypot(q.x, q.y, q.z, q.w);
    const input = create('beam', {}, { ...pose(), rotation: { ...q } });
    const expected = create(
      'beam',
      { lengthMeters: 2 },
      { ...pose(), rotation: { x: q.x / norm, y: 0, z: 0, w: q.w / norm } },
    );
    const before = JSON.stringify(input),
      result = contextual(f, c, t, input, expected, ['permission']);
    require(JSON.stringify(input) === before, 'input changed');
    input.payload.worldFromPart.rotation.x = 0;
    input.payload.entryRef.revision = 7;
    input.payload.configuration.lengthMeters = 3;
    equal(result, { kind: 'ok', value: expected }, 'retained alias or token');
    require(Reflect.ownKeys(result.value).length === 4 && frozen(result), 'token leaked');
  });
  test('C53', 'exact current binding', () => {
    const b = bindingFixture();
    bindingCheck(b, bindingQuery(), true, [1]);
    const t2 = issued(b.c, 2);
    bindingCheck(b, bindingQuery(2), true, [2], t2);
  });
  test('C54', 'old binding revision', () => {
    const b = bindingFixture();
    bindingCheck(b, { ...bindingQuery(), expectedBindingRevision: 1 }, false, [1]);
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C55', 'wrong target', () => {
    const b = bindingFixture();
    bindingCheck(b, { ...bindingQuery(), targetId: 12 }, false, [1]);
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C56', 'wrong known channel', () => {
    const b = bindingFixture();
    bindingCheck(b, { ...bindingQuery(), channel: 'aim' }, false, [1]);
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C57', 'spoofed binding actor', () => {
    const b = bindingFixture();
    bindingCheck(b, bindingQuery(2), false, []);
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C58', 'stale or foreign binding context', () => {
    const b = bindingFixture();
    bindingCheck(b, bindingQuery(), false, [], issued(context()));
    require(b.c.advanceView(), 'rotate');
    bindingCheck(b, bindingQuery(), false, []);
    const fresh = issued(b.c);
    bindingCheck(b, bindingQuery(), true, [1], fresh);
    bindingCheck(b, bindingQuery(), false, []);
  });
  test('C59', 'missing binding', () => {
    const b = bindingFixture();
    b.facts.shift();
    bindingCheck(b, bindingQuery(), false, [1]);
    b.facts.push(bindingFact());
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C60', 'malformed and mismatched binding facts', () => {
    const b = bindingFixture();
    for (const fact of [
      { ...bindingFact(), targetId: 0 },
      { ...bindingFact(), participantId: 2 },
      { ...bindingFact(), revision: 0 },
      { ...bindingFact(), channel: 'invalid' },
      { ...bindingFact(), extra: 1 },
      { ...bindingFact(), targetId: 12 },
    ]) {
      b.facts[0] = fact;
      bindingCheck(b, bindingQuery(), false, [1], b.t, (id) => {
        b.reads.push(id);
        return fact;
      });
    }
    b.facts[0] = bindingFact();
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C61', 'malformed binding input no reads', () => {
    const b = bindingFixture();
    let calls = 0;
    const getter = Object.defineProperty(bindingQuery(), 'channel', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    for (const input of [
      null,
      { ...bindingQuery(), channel: 'other' },
      { ...bindingQuery(), extra: 1 },
      { ...bindingQuery(), expectedBindingRevision: 0 },
      getter,
    ])
      bindingCheck(b, input, false, []);
    require(calls === 0, 'getter called');
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C62', 'binding changes same token', () => {
    const b = bindingFixture();
    bindingCheck(b, bindingQuery(), true, [1]);
    b.facts[0].revision = 3;
    bindingCheck(b, bindingQuery(), false, [1]);
    bindingCheck(b, { ...bindingQuery(), expectedBindingRevision: 3 }, true, [1]);
    require(b.c.issue(1) === b.t, 'binding implicitly rotated context');
  });
  test('C63', 'trusted binding fault propagates', () => {
    const b = bindingFixture(),
      fault = Error('binding owner fault');
    thrownSame(
      () =>
        validateBindingContextProbe(
          b.c,
          () => {
            throw fault;
          },
          b.t,
          bindingQuery(),
        ),
      fault,
    );
    bindingCheck(b, bindingQuery(), true, [1]);
  });
  test('C64', 'trusted permission fault propagates', () => {
    const { f, c, t } = harness(),
      fault = Error('permission owner fault'),
      before = f.snapshot();
    const sources = {
      ...f.sources,
      evaluatePermission() {
        f.trace.push('permissionFault');
        throw fault;
      },
    };
    thrownSame(() => precheckContextualConstructionCommand(c, sources, t, edit()), fault);
    equal(f.trace, ['permissionFault'], 'fault read ordering');
    require(f.snapshot() === before, 'fault mutated facts');
    recover(f, c, t);
  });
  return {
    status: cases.length === 64 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
  };
}
