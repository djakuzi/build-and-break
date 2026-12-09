// DC02.9A P01–P60: actual mode and participant predicates with independent literal oracles.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { evaluatePermission } from '../../src/participants/permissions/evaluatePermission.ts';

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
const part = (partId, ownerId, key = 'beam', revision = 2) => ({
  partId,
  ownerId,
  configRevision: 2,
  definitionRef: ref('part', key, revision),
});
const edge = (connectionId, aPartId, bPartId) => ({
  connectionId,
  revision: 1,
  edgeKind: 'rigid',
  definitionRef: ref('connection', 'rigid'),
  aPartId,
  bPartId,
});
const actor = (participantId = 1, ruleRevision = 1) => ({ participantId, ruleRevision });
const create = (participantId = 1) => ({
  ...actor(participantId),
  kind: 'create',
  entryRef: ref('entry', 'block'),
});
const edit = (participantId = 1, partId = 11, expectedConfigRevision = 2) => ({
  ...actor(participantId),
  kind: 'reconfigure',
  partId,
  expectedConfigRevision,
});
const remove = (participantId = 1, partId = 11, expectedConfigRevision = 2) => ({
  ...actor(participantId),
  kind: 'remove',
  partId,
  expectedConfigRevision,
});
const endpoint = (partId, expectedConfigRevision = 2) => ({ partId, expectedConfigRevision });
const connect = (aPartId = 11, bPartId = 12, participantId = 1) => ({
  ...actor(participantId),
  kind: 'connect',
  entryRef: ref('entry', 'rigid'),
  a: endpoint(aPartId),
  b: endpoint(bPartId),
});
const disconnect = (connectionId = 31, expectedConnectionRevision = 1, participantId = 1) => ({
  ...actor(participantId),
  kind: 'disconnect',
  connectionId,
  expectedConnectionRevision,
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
function setup(rule = ruleInput(), alter = () => {}) {
  const c = catalog();
  const m = mode(rule, c);
  const r = roster();
  const parts = [part(11, 1), part(12, 1), part(21, 2, 'block', 1)];
  const edges = [edge(31, 11, 12), edge(32, 11, 21)];
  // Lookup keys are captured before corruption so a mismatched fact ID is detectable.
  const partIndex = new Map(parts.map((p) => [p.partId, p]));
  const edgeIndex = new Map(edges.map((e) => [e.connectionId, e]));
  alter(parts, edges);
  const partReads = [],
    edgeReads = [];
  const sources = {
    roster: r,
    mode: m,
    catalog: c,
    readPart(id) {
      partReads.push(id);
      return partIndex.get(id);
    },
    readConnection(id) {
      edgeReads.push(id);
      return edgeIndex.get(id);
    },
  };
  const snapshot = () =>
    JSON.stringify(
      canonical({
        parts,
        edges,
        participantIds: r.participantIds,
        rule: m.rule,
        catalog: c.manifest,
      }),
    );
  return { sources, snapshot, partReads, edgeReads };
}
function decision(f, query, allowed) {
  const before = f.snapshot();
  const result = evaluatePermission(f.sources, query);
  equal(
    result,
    allowed ? { kind: 'allowedCandidate' } : { kind: 'rejected', reason: 'notPermitted' },
    'decision',
  );
  require(frozen(result) && !Object.hasOwn(result, 'value'), 'decision leaked facts');
  require(before === f.snapshot(), 'owner facts changed');
}
function recovery(f, closed = false) {
  // A closed immutable rule cannot legitimately allow a recovery operation.
  // Recheck denial on that same capability, then verify an independent active one.
  decision(f, create(), !closed);
  if (closed) decision(setup(), create(), true);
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
  const ruleReject = (id, name, reason, input) =>
    test(id, name, () => {
      const c = catalog(),
        before = JSON.stringify(c.manifest);
      reject(resolveModePermission(c, input), reason);
      require(before === JSON.stringify(c.manifest), 'catalog changed');
      require(mode(ruleInput(), c).allows(1, 'create', ref('entry', 'block')), 'rule recovery');
    });
  const rosterReject = (id, name, reason, ids) =>
    test(id, name, () => {
      const existing = roster();
      reject(createParticipantRegistry(ids), reason);
      equal(existing.participantIds, [1, 2], 'existing roster changed');
      require(existing.hasParticipant(1), 'membership recovery');
    });
  const permit = (id, name, query, allowed, options = {}) =>
    test(id, name, () => {
      const f = setup(options.rule ?? ruleInput(), options.alter);
      decision(f, query, allowed);
      if (options.partReads) equal(f.partReads, options.partReads, 'part read trace');
      if (options.edgeReads) equal(f.edgeReads, options.edgeReads, 'edge read trace');
      if (!allowed) recovery(f, options.rule?.phase === 'closed');
    });

  test('P01', 'immutable rule and exact actions', () => {
    const input = ruleInput(),
      m = mode(input);
    equal(m.rule, ruleInput(), 'rule copy');
    require(frozen(m) && frozen(m.rule), 'mutable rule');
    input.allowedActions[0] = 'remove';
    input.allowedEntries[0].revision = 9;
    input.sharedEdit = true;
    equal(m.rule, ruleInput(), 'rule alias');
    require(m.allows(1, 'create', ref('entry', 'block')) &&
      m.allows(1, 'connect', ref('entry', 'rigid')) &&
      ['reconfigure', 'disconnect', 'remove'].every((kind) =>
        m.allows(1, kind),
      ), 'known action denied');
  });
  test('P02', 'empty actions deny all', () => {
    const m = mode({ ...ruleInput(), allowedActions: [] });
    require(!m.allows(1, 'create', ref('entry', 'block')) &&
      !m.allows(1, 'remove'), 'empty actions grant');
  });
  test('P03', 'empty entries deny acquisitions', () => {
    const m = mode({ ...ruleInput(), allowedEntries: [] });
    require(!m.allows(1, 'create', ref('entry', 'block')) &&
      !m.allows(1, 'connect', ref('entry', 'rigid')), 'empty entries grant');
    require(m.allows(1, 'remove'), 'existing-target rule changed');
  });
  test('P04', 'closed phase denies owner', () => {
    const f = setup({ ...ruleInput(), phase: 'closed' });
    decision(f, edit(), false);
    equal(f.partReads, [], 'closed phase read target');
    recovery(f, true);
  });
  ruleReject('P05', 'zero rule revision', 'invalidValue', { ...ruleInput(), revision: 0 });
  ruleReject('P06', 'unknown phase', 'invalidValue', { ...ruleInput(), phase: 'combat' });
  ruleReject('P07', 'nonboolean shared edit', 'invalidValue', { ...ruleInput(), sharedEdit: 1 });
  ruleReject('P08', 'unknown action', 'invalidValue', {
    ...ruleInput(),
    allowedActions: ['repair'],
  });
  ruleReject('P09', 'duplicate action', 'duplicateId', {
    ...ruleInput(),
    allowedActions: ['create', 'create'],
  });
  ruleReject('P10', 'action capacity', 'capacity', {
    ...ruleInput(),
    allowedActions: [...ruleInput().allowedActions, 'create'],
  });
  ruleReject('P11', 'duplicate entry across revisions', 'duplicateId', {
    ...ruleInput(),
    allowedEntries: [ref('entry', 'block'), ref('entry', 'block', 2)],
  });
  ruleReject('P12', 'entry capacity', 'capacity', {
    ...ruleInput(),
    allowedEntries: Array.from({ length: 17 }, (_, i) => ref('entry', 'item-' + i)),
  });
  ruleReject('P13', 'stale entry', 'definitionRejected', {
    ...ruleInput(),
    allowedEntries: [ref('entry', 'beam', 2)],
  });
  ruleReject('P14', 'missing entry', 'definitionRejected', {
    ...ruleInput(),
    allowedEntries: [ref('entry', 'absent')],
  });
  test('P15', 'sparse rule arrays', () => {
    const c = catalog(),
      input = ruleInput();
    delete input.allowedActions[0];
    reject(resolveModePermission(c, input), 'invalidShape');
    const entries = ruleInput();
    delete entries.allowedEntries[0];
    reject(resolveModePermission(c, entries), 'invalidShape');
  });
  test('P16', 'rule accessor not invoked', () => {
    let calls = 0;
    const input = ruleInput();
    Object.defineProperty(input, 'sharedEdit', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    reject(resolveModePermission(catalog(), input), 'invalidShape');
    require(calls === 0, 'getter called');
  });
  test('P17', 'allowed block create', () =>
    require(mode().allows(1, 'create', ref('entry', 'block')), 'create denied'),
  );
  test('P18', 'stale rule expectation', () =>
    require(!mode().allows(2, 'create', ref('entry', 'block')), 'stale rule allowed'),
  );
  test('P19', 'wrong definition role', () => {
    const m = mode();
    require(!m.allows(1, 'create', ref('entry', 'rigid')) &&
      !m.allows(1, 'connect', ref('entry', 'block')), 'wrong role allowed');
  });
  test('P20', 'entry required and exact', () => {
    const m = mode({ ...ruleInput(), allowedEntries: [ref('entry', 'block')] });
    require(!m.allows(1, 'create', ref('entry', 'beam')) &&
      !m.allows(1, 'create') &&
      !m.allows(1, 'remove', ref('entry', 'block')) &&
      !m.allows(1, 'create', ref('entry', 'block', 2)), 'entry bypass');
  });
  test('P21', 'sorted membership', () => {
    const r = roster([2, 1]);
    equal(r.participantIds, [1, 2], 'order');
    require(r.hasParticipant(1) &&
      r.hasParticipant(2) &&
      !r.hasParticipant(3) &&
      !r.hasParticipant('1'), 'membership');
  });
  test('P22', 'one member', () => {
    const r = roster([1]);
    equal(r.participantIds, [1], 'single roster');
    require(r.hasParticipant(1) && !r.hasParticipant(2), 'single membership');
  });
  rosterReject('P23', 'duplicate member', 'duplicateId', [1, 1]);
  rosterReject('P24', 'roster capacity', 'capacity', [1, 2, 3]);
  rosterReject('P25', 'zero member', 'invalidValue', [0]);
  rosterReject('P26', 'unsafe member', 'invalidValue', [9007199254740992]);
  test('P27', 'sparse roster', () => {
    const ids = [1, 2];
    delete ids[0];
    reject(createParticipantRegistry(ids), 'invalidShape');
  });
  test('P28', 'independent immutable rosters', () => {
    const ids = [1, 2],
      first = roster(ids),
      second = roster([3]);
    ids[0] = 4;
    equal(first.participantIds, [1, 2], 'first snapshot');
    equal(second.participantIds, [3], 'second snapshot');
    require(frozen(first) &&
      frozen(second) &&
      first.participantIds !== ids &&
      first.participantIds !== second.participantIds &&
      !first.hasParticipant(3), 'alias');
  });
  permit('P29', 'member create without target reads', create(), true, {
    partReads: [],
    edgeReads: [],
  });
  permit('P30', 'owner edit', edit(), true, { partReads: [11] });
  permit('P31', 'nonowner edit denied', edit(2), false);
  permit('P32', 'explicit shared edit', edit(2), true, {
    rule: { ...ruleInput(), sharedEdit: true },
  });
  permit('P33', 'action excluded even owner', edit(), false, {
    rule: { ...ruleInput(), allowedActions: ['create'] },
    partReads: [],
    edgeReads: [],
  });
  permit('P34', 'closed phase', edit(), false, {
    rule: { ...ruleInput(), phase: 'closed' },
    partReads: [],
    edgeReads: [],
  });
  permit('P35', 'foreign actor even shared', edit(3), false, {
    rule: { ...ruleInput(), sharedEdit: true },
    partReads: [],
    edgeReads: [],
  });
  permit('P36', 'stale rule', { ...edit(), ruleRevision: 2 }, false, {
    partReads: [],
    edgeReads: [],
  });
  permit('P37', 'connect two owned parts', connect(), true, { partReads: [11, 12] });
  permit('P38', 'connect nonowned second', connect(11, 21), false, { partReads: [11, 21] });
  permit('P39', 'connect nonowned first', connect(21, 11), false, { partReads: [21] });
  permit('P40', 'shared connect', connect(11, 21), true, {
    rule: { ...ruleInput(), sharedEdit: true },
    partReads: [11, 21],
  });
  permit('P41', 'same part connect', connect(11, 11), false, { partReads: [] });
  permit('P42', 'stale endpoint a', { ...connect(), a: endpoint(11, 1) }, false, {
    partReads: [11],
  });
  permit('P43', 'stale endpoint b', { ...connect(), b: endpoint(12, 1) }, false, {
    partReads: [11, 12],
  });
  permit('P44', 'missing endpoint', connect(11, 99), false, { partReads: [11, 99] });
  permit('P45', 'owner remove', remove(), true);
  permit('P46', 'nonowner remove', remove(2), false);
  permit('P47', 'stale remove revision', remove(1, 11, 1), false);
  permit('P48', 'absent remove target', remove(1, 99), false);
  permit('P49', 'disconnect actual owner endpoints', disconnect(), true, {
    partReads: [11, 12],
    edgeReads: [31],
  });
  permit('P50', 'disconnect mixed ownership', disconnect(32), false, {
    partReads: [11, 21],
    edgeReads: [32],
  });
  permit('P51', 'shared disconnect', disconnect(32), true, {
    rule: { ...ruleInput(), sharedEdit: true },
    partReads: [11, 21],
    edgeReads: [32],
  });
  permit('P52', 'stale edge revision', disconnect(31, 2), false, {
    partReads: [],
    edgeReads: [31],
  });
  permit('P53', 'absent edge', disconnect(99), false, { partReads: [], edgeReads: [99] });
  permit('P54', 'wrong edge kind', disconnect(), false, {
    alter: (_parts, edges) => {
      edges[0].edgeKind = 'articulated';
    },
    partReads: [],
    edgeReads: [31],
  });
  permit('P55', 'same endpoint edge', disconnect(), false, {
    alter: (_parts, edges) => {
      edges[0].bPartId = 11;
    },
    partReads: [],
    edgeReads: [31],
  });
  permit('P56', 'caller injected endpoints', { ...disconnect(), aPartId: 11, bPartId: 12 }, false, {
    partReads: [],
    edgeReads: [],
  });
  permit('P57', 'foreign target owner even shared', edit(), false, {
    rule: { ...ruleInput(), sharedEdit: true },
    alter: (parts) => {
      parts[0].ownerId = 3;
    },
  });
  permit('P58', 'stale target definition', edit(), false, {
    alter: (parts) => {
      parts[0].definitionRef.revision = 1;
    },
  });
  permit('P59', 'target ID mismatch', edit(), false, {
    alter: (parts) => {
      parts[0].partId = 99;
    },
  });
  test('P60', 'query accessor and forged ownership', () => {
    const f = setup();
    let calls = 0;
    const query = edit();
    Object.defineProperty(query, 'partId', {
      enumerable: true,
      get() {
        calls++;
        throw Error('getter');
      },
    });
    decision(f, query, false);
    require(calls === 0, 'query getter called');
    decision(f, { ...edit(2), ownerId: 2 }, false);
    decision(f, { ...actor(), kind: 'repair' }, false);
    equal(f.partReads, [], 'malformed query read part');
    equal(f.edgeReads, [], 'malformed query read edge');
    recovery(f);
  });
  return {
    status: cases.length === 60 && failures.length === 0 ? 'PASS' : 'FAIL',
    cases,
    failures,
  };
}
