// DC06 independent literal data and test-local trusted ports, not live owner proof.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';

export const MAX = 9007199254740991;
export const BLUEPRINT_FAULT = 'Invalid portable Blueprint catalog integrity';
export const CONFIG_FAULT = 'Invalid public configuration source integrity';
export const MODE_FAULT = 'Invalid mode outcome source integrity';

export function check(condition, label) {
  if (!condition) throw new Error(label);
}

export function equal(actual, expected, label = 'exact value') {
  function compare(a, b) {
    if (Object.is(a, b)) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ak = Reflect.ownKeys(a);
    const bk = Reflect.ownKeys(b);
    if (ak.length !== bk.length || ak.some((key) => !bk.includes(key))) return false;
    return bk.every((key) => {
      const ad = Object.getOwnPropertyDescriptor(a, key);
      const bd = Object.getOwnPropertyDescriptor(b, key);
      return (
        ad &&
        bd &&
        ad.enumerable === bd.enumerable &&
        Object.hasOwn(ad, 'value') &&
        Object.hasOwn(bd, 'value') &&
        compare(ad.value, bd.value)
      );
    });
  }
  check(compare(actual, expected), label);
}

export function frozen(value) {
  if (value === null || typeof value !== 'object') return true;
  return (
    Object.isFrozen(value) &&
    Reflect.ownKeys(value).every((key) => {
      const d = Object.getOwnPropertyDescriptor(value, key);
      return d && Object.hasOwn(d, 'value') && frozen(d.value);
    })
  );
}

export function independent(actual, source, label = 'nested alias') {
  if (
    actual === null ||
    source === null ||
    typeof actual !== 'object' ||
    typeof source !== 'object'
  )
    return;
  check(actual !== source, label);
  for (const key of Reflect.ownKeys(actual)) {
    const a = Object.getOwnPropertyDescriptor(actual, key);
    const b = Object.getOwnPropertyDescriptor(source, key);
    if (a && b && Object.hasOwn(a, 'value') && Object.hasOwn(b, 'value'))
      independent(a.value, b.value, label + '.' + String(key));
  }
}

export function ok(result) {
  check(result.kind === 'ok', 'expected ok');
  equal(Reflect.ownKeys(result).sort(), ['kind', 'value'], 'success envelope');
  check(Object.isFrozen(result), 'mutable success envelope');
  return result.value;
}

export function exactResult(result, expected) {
  equal(result, expected, 'result envelope');
  check(frozen(result), 'mutable result');
}

export function reject(result, reason) {
  exactResult(result, { kind: 'rejected', reason });
}

export function throws(action, expected) {
  let caught;
  let didThrow = false;
  try {
    action();
  } catch (error) {
    didThrow = true;
    caught = error;
  }
  check(didThrow, 'expected exception');
  if (typeof expected === 'string') {
    check(caught instanceof Error && caught.message === expected, 'wrong integrity fault');
  } else if (expected !== undefined) {
    check(caught === expected, 'trusted exception identity changed');
  } else {
    check(caught instanceof Error, 'expected Error');
  }
}

export function reflectionTrap() {
  let reads = 0;
  const fail = () => {
    reads++;
    throw new Error('forbidden input reflection');
  };
  return {
    value: new Proxy(
      {},
      {
        get: fail,
        getPrototypeOf: fail,
        ownKeys: fail,
        getOwnPropertyDescriptor: fail,
        has: fail,
      },
    ),
    count: () => reads,
  };
}

export function accessorTrap(target, key) {
  let reads = 0;
  Object.defineProperty(target, key, {
    configurable: true,
    enumerable: true,
    get() {
      reads++;
      throw new Error('forbidden accessor execution');
    },
  });
  return () => reads;
}

export function ref(id, revision = 1) {
  return { id, revision };
}

export const materialRef = () => ref('qualification:material/test-solid');
export const blockRef = () => ref('qualification:part/block');
export const beamRef = (revision = 2) => ref('qualification:part/beam', revision);
export const rigidRef = () => ref('qualification:connection/rigid');
export const blockEntry = () => ref('qualification:entry/block');
export const beamEntry = () => ref('qualification:entry/beam');
export const rigidEntry = () => ref('qualification:entry/rigid');
export const longPartRef = () =>
  ref(
    'qualification:part/abcdefghijklmnopqrstuvwx/abcdefghijklmnopqrstuvwx/abcdefghijklmnopqrstuvwx',
    MAX,
  );
export const longMaterialRef = () =>
  ref(
    'qualification:material/abcdefghijklmnopqrstuvwx/abcdefghijklmnopqrstuvwx/abcdefghijklmnopqrstuvw',
    MAX,
  );

export function catalogInput(variant = 'base') {
  const beamRevision = variant === 'staleBeam' ? 3 : 2;
  const value = {
    revision: variant === 'unrelated' ? 2 : 1,
    materials: [{ ref: materialRef(), densityKgPerM3: 1000 }],
    parts: [
      {
        kind: 'part',
        ref: blockRef(),
        materialRef: materialRef(),
        mountProfile: 'axialEnds',
        geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
      },
      {
        kind: 'part',
        ref: beamRef(beamRevision),
        materialRef: materialRef(),
        mountProfile: 'axialEnds',
        geometry: {
          kind: 'enumeratedLengthCuboid',
          lengthChoicesMeters: [1, 2, 3],
          defaultLengthMeters: 2,
          widthMeters: 0.5,
          heightMeters: 0.5,
        },
      },
    ],
    connections: [
      { kind: 'connection', ref: rigidRef(), edgeKind: 'rigid', mountProfile: 'axialEnds' },
    ],
    entries: [
      { ref: blockEntry(), definitionRef: blockRef() },
      { ref: beamEntry(), definitionRef: beamRef(beamRevision) },
      { ref: rigidEntry(), definitionRef: rigidRef() },
    ],
  };
  if (variant === 'unrelated') {
    value.parts.push({
      kind: 'part',
      ref: ref('qualification:part/unrelated'),
      materialRef: materialRef(),
      mountProfile: 'axialEnds',
      geometry: { kind: 'fixedCuboid', lengthMeters: 2, widthMeters: 1, heightMeters: 1 },
    });
    value.entries.push({
      ref: ref('qualification:entry/unrelated'),
      definitionRef: ref('qualification:part/unrelated'),
    });
  }
  if (variant === 'long') {
    value.materials.push({ ref: longMaterialRef(), densityKgPerM3: 1000 });
    value.parts.push({
      kind: 'part',
      ref: longPartRef(),
      materialRef: longMaterialRef(),
      mountProfile: 'axialEnds',
      geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
    });
  }
  if (variant === 'maxEntries') {
    for (const id of MAX_EXTRA_ENTRY_IDS)
      value.entries.push({ ref: ref(id), definitionRef: blockRef() });
  }
  if (variant === 'staleEntry') value.entries[1].ref = ref('qualification:entry/beam', 2);
  if (variant === 'missingEntry') value.entries.splice(1, 1);
  return value;
}

export const MAX_EXTRA_ENTRY_IDS = Object.freeze([
  'qualification:entry/extra-a',
  'qualification:entry/extra-b',
  'qualification:entry/extra-c',
  'qualification:entry/extra-d',
  'qualification:entry/extra-e',
  'qualification:entry/extra-f',
  'qualification:entry/extra-g',
  'qualification:entry/extra-h',
  'qualification:entry/extra-i',
  'qualification:entry/extra-j',
  'qualification:entry/extra-k',
  'qualification:entry/extra-l',
  'qualification:entry/extra-m',
]);

export const MAX_ENTRY_IDS = Object.freeze([
  'qualification:entry/beam',
  'qualification:entry/block',
  'qualification:entry/extra-a',
  'qualification:entry/extra-b',
  'qualification:entry/extra-c',
  'qualification:entry/extra-d',
  'qualification:entry/extra-e',
  'qualification:entry/extra-f',
  'qualification:entry/extra-g',
  'qualification:entry/extra-h',
  'qualification:entry/extra-i',
  'qualification:entry/extra-j',
  'qualification:entry/extra-k',
  'qualification:entry/extra-l',
  'qualification:entry/extra-m',
  'qualification:entry/rigid',
]);

export function lookupKey(method, reference) {
  return method + ':' + reference.id + '@' + reference.revision;
}

export const TRACE_A = Object.freeze([
  'readPart:qualification:part/beam@2',
  'readMaterial:qualification:material/test-solid@1',
  'readPart:qualification:part/block@1',
  'readMaterial:qualification:material/test-solid@1',
  'readConnection:qualification:connection/rigid@1',
]);

// The real catalog performs positive and ordinary absent/stale reads. Only
// explicit test overrides manufacture malformed trusted responses.
export function catalogFixture(variant = 'base', scope = 'blueprint') {
  const actual = ok(createCatalog(catalogInput(variant)));
  const trace = [];
  const accesses = [];
  const forbidden = [];
  const overrides = new Map();
  const propertyOverrides = new Map();
  const permitted = new Set(
    scope === 'blueprint'
      ? ['readPart', 'readMaterial', 'readConnection']
      : ['revision', 'readEntry'],
  );
  const target = {};
  const catalog = new Proxy(target, {
    get(_target, key) {
      accesses.push(String(key));
      if (!permitted.has(key)) {
        forbidden.push(String(key));
        throw new Error('forbidden catalog property');
      }
      if (key === 'revision') {
        trace.push('revision');
        return propertyOverrides.has(key) ? propertyOverrides.get(key) : actual.revision;
      }
      if (propertyOverrides.has(key)) return propertyOverrides.get(key);
      return function (reference) {
        check(this === catalog, 'catalog receiver changed');
        const label = lookupKey(key, reference);
        trace.push(label);
        return overrides.has(label) ? overrides.get(label)(reference) : actual[key](reference);
      };
    },
  });
  return {
    actual,
    catalog,
    trace,
    accesses,
    overrides,
    propertyOverrides,
    noForbidden() {
      equal(forbidden, [], 'forbidden catalog property access');
    },
    noAccess() {
      equal(accesses, [], 'catalog inspected before preflight');
      equal(trace, [], 'catalog called before preflight');
    },
  };
}

export function pose(x = 0, y = 0, z = 0, q = { x: 0, y: 0, z: 0, w: 1 }) {
  return { positionMeters: { x, y, z }, rotation: { x: q.x, y: q.y, z: q.z, w: q.w } };
}

export function block(id = 21, x = 4) {
  return {
    localPartId: id,
    definitionRef: blockRef(),
    materialRef: materialRef(),
    configuration: {},
    blueprintFromPart: pose(x),
  };
}

export function beam(id = 11, lengthMeters = 2) {
  return {
    localPartId: id,
    definitionRef: beamRef(),
    materialRef: materialRef(),
    configuration: { lengthMeters },
    blueprintFromPart: pose(),
  };
}

export function edge(id, a, b, am = 'plusX', bm = 'minusX') {
  return {
    kind: 'rigid',
    localConnectionId: id,
    definitionRef: rigidRef(),
    a: { localPartId: a, mountKey: am },
    b: { localPartId: b, mountKey: bm },
  };
}

export function blueprintA() {
  return { schemaVersion: 1, parts: [block(), beam()], connections: [edge(11, 11, 21)] };
}

// Independently written expected result, not a sorted copy of a subject output.
export function expectedA() {
  return {
    schemaVersion: 1,
    parts: [
      {
        localPartId: 11,
        definitionRef: { id: 'qualification:part/beam', revision: 2 },
        materialRef: { id: 'qualification:material/test-solid', revision: 1 },
        configuration: { lengthMeters: 2 },
        blueprintFromPart: {
          positionMeters: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
      },
      {
        localPartId: 21,
        definitionRef: { id: 'qualification:part/block', revision: 1 },
        materialRef: { id: 'qualification:material/test-solid', revision: 1 },
        configuration: {},
        blueprintFromPart: {
          positionMeters: { x: 4, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
      },
    ],
    connections: [
      {
        kind: 'rigid',
        localConnectionId: 11,
        definitionRef: { id: 'qualification:connection/rigid', revision: 1 },
        a: { localPartId: 11, mountKey: 'plusX' },
        b: { localPartId: 21, mountKey: 'minusX' },
      },
    ],
  };
}

export const RING_IDS = Object.freeze([11, 12, 13, 14, 15, 16, 17, 18]);
export const RING_EDGE_IDS = Object.freeze([31, 32, 33, 34, 35, 36, 37, 38]);
export const RING_ENDPOINTS = Object.freeze(
  [
    [11, 12],
    [12, 13],
    [13, 14],
    [14, 15],
    [15, 16],
    [16, 17],
    [17, 18],
    [18, 11],
  ].map((pair) => Object.freeze(pair)),
);

export function expectedRing() {
  return {
    schemaVersion: 1,
    parts: RING_IDS.map((id) => block(id, 0)),
    connections: RING_ENDPOINTS.map(([a, b], i) => edge(RING_EDGE_IDS[i], a, b)),
  };
}

export function ringInput() {
  return {
    schemaVersion: 1,
    parts: [18, 17, 16, 15, 14, 13, 12, 11].map((id) => block(id, 0)),
    connections: [
      edge(38, 18, 11),
      edge(37, 17, 18),
      edge(36, 16, 17),
      edge(35, 15, 16),
      edge(34, 14, 15),
      edge(33, 13, 14),
      edge(32, 12, 13),
      edge(31, 11, 12),
    ],
  };
}

export function expectedSandbox() {
  return {
    schemaVersion: 1,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    modeKind: 'sandbox',
    participantCount: 2,
    constructionBudget: { kind: 'unlimitedConstruction' },
    allowedEntryRefs: [
      { id: 'qualification:entry/beam', revision: 1 },
      { id: 'qualification:entry/block', revision: 1 },
    ],
    sharedEdit: false,
  };
}

export function sandboxInput() {
  return {
    schemaVersion: 1,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    modeKind: 'sandbox',
    participantCount: 2,
    constructionBudget: { kind: 'unlimitedConstruction' },
    allowedEntryRefs: [blockEntry(), beamEntry()],
    sharedEdit: false,
  };
}

export function expectedArena(limitUnits = 1000) {
  return {
    schemaVersion: 1,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    modeKind: 'battleArena',
    participantCount: 2,
    constructionBudget: { kind: 'finiteConstructionBudget', limitUnits },
    allowedEntryRefs: [
      { id: 'qualification:entry/beam', revision: 1 },
      { id: 'qualification:entry/rigid', revision: 1 },
    ],
    sharedEdit: true,
  };
}

export function arenaInput(limitUnits = 1000) {
  return {
    schemaVersion: 1,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    modeKind: 'battleArena',
    participantCount: 2,
    constructionBudget: { kind: 'finiteConstructionBudget', limitUnits },
    allowedEntryRefs: [rigidEntry(), beamEntry()],
    sharedEdit: true,
  };
}

export const TRACE_SANDBOX = Object.freeze([
  'revision',
  'readEntry:qualification:entry/beam@1',
  'readEntry:qualification:entry/block@1',
]);
export const TRACE_ARENA = Object.freeze([
  'revision',
  'readEntry:qualification:entry/beam@1',
  'readEntry:qualification:entry/rigid@1',
]);

export const none = () => ({ kind: 'none' });
export const unknown = () => ({ kind: 'unknown' });
export const noCommitted = () => ({ kind: 'noCommittedResult' });
export const win = (winnerParticipantId = 1, resultTick = 7) => ({
  kind: 'committed',
  resultTick,
  result: { kind: 'win', winnerParticipantId },
});
export const draw = (resultTick = 8) => ({
  kind: 'committed',
  resultTick,
  result: { kind: 'draw' },
});
export const completed = (resultTick = 0) => ({
  kind: 'committed',
  resultTick,
  result: { kind: 'completedWithoutWinner' },
});
export const coherent = (terminal = none(), completedTick = 9) => ({
  kind: 'coherentEnd',
  completedTick,
  terminal,
});
export const modeTrace = (recipient = 1) => [
  'allows:' + recipient,
  'modeKind',
  'prior:' + recipient,
  'end:' + recipient,
];

export function modeFixture(members = [1, 2]) {
  const roster = ok(createParticipantRegistry(members));
  const trace = [];
  const forbidden = [];
  const data = {
    modeKind: 'battleArena',
    policy: true,
    prior: none(),
    current: unknown(),
  };
  const perRecipient = new Map();
  const overrides = new Map();
  const calls = new Set();
  function observe(label, fallback) {
    trace.push(label);
    if (calls.has(label)) {
      forbidden.push(label);
      throw new Error('forbidden mode evidence access');
    }
    return overrides.has(label) ? overrides.get(label)() : fallback();
  }
  const sources = {
    get modeKind() {
      return observe('modeKind', () => data.modeKind);
    },
    allowsOutcome(recipient) {
      return observe('allows:' + recipient, () =>
        perRecipient.has(recipient) ? perRecipient.get(recipient).policy : data.policy,
      );
    },
    readPriorCommitted(recipient) {
      return observe('prior:' + recipient, () =>
        perRecipient.has(recipient) ? perRecipient.get(recipient).prior : data.prior,
      );
    },
    readEndEvidence(recipient) {
      return observe('end:' + recipient, () =>
        perRecipient.has(recipient) ? perRecipient.get(recipient).current : data.current,
      );
    },
  };
  return {
    roster,
    sources,
    data,
    perRecipient,
    overrides,
    trace,
    forbiddenCalls: calls,
    noForbidden() {
      equal(forbidden, [], 'forbidden mode source access');
    },
  };
}
