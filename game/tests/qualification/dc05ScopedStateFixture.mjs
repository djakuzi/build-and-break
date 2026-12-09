// DC05 test-only authority and independent literal oracles. No live owner claim.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';

export const MAX = 9007199254740991;
export const MEMORY = 'DC05_PRIVATE_MEMORY_SENTINEL';

export function check(condition, label) {
  if (!condition) throw new Error(label);
}

// Compare exact own keys and primitive values (including signed zero).
// Do not stringify malformed input or evaluate any accessor.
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
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      return descriptor && Object.hasOwn(descriptor, 'value') && frozen(descriptor.value);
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

export function throws(action, sentinel) {
  let caught;
  try {
    action();
  } catch (error) {
    caught = error;
  }
  check(
    sentinel === undefined ? caught instanceof Error : caught === sentinel,
    'expected integrity fault',
  );
}

export function reflectionTrap() {
  let reads = 0;
  const fail = () => {
    reads++;
    throw new Error('forbidden input reflection');
  };
  return {
    input: new Proxy(
      {},
      { ownKeys: fail, getPrototypeOf: fail, get: fail, getOwnPropertyDescriptor: fail },
    ),
    verify: () => check(reads === 0, 'input was inspected'),
  };
}

export function accessorTrap(object, key) {
  let reads = 0;
  Object.defineProperty(object, key, {
    enumerable: true,
    configurable: true,
    get() {
      reads++;
      throw new Error('forbidden getter');
    },
  });
  return () => check(reads === 0, 'getter was invoked');
}

export const ref = (role, key, revision = 1) => ({
  id: 'qualification:' + role + '/' + key,
  revision,
});
export const materialRef = () => ref('material', 'test-solid');
export const beamRef = () => ref('part', 'beam', 2);
export const blockRef = () => ref('part', 'block');
export const rigidRef = () => ref('connection', 'rigid');
export const compatibility = () => ({
  catalogRevision: 1,
  ruleRevision: 2,
  worldConfigRevision: 3,
});
export const pose = (x = 0) => ({
  positionMeters: { x, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0, w: 1 },
});
export const knownEnergy = (chargeJ = 0, capacityJ = 100) => ({
  kind: 'known',
  value: { chargeJ, capacityJ },
});
export const knownLogic = (enabled = false) => ({ kind: 'known', value: { enabled } });
export const unavailable = () => ({ kind: 'unavailable' });

export function catalogInput() {
  return {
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
  };
}

// Literal DTO oracle, independent of source maps, visibility policy and subject.
export function expectedA() {
  return {
    schemaVersion: 1,
    participantId: 1,
    completedTick: 7,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    parts: [
      {
        kind: 'part',
        partId: 11,
        definitionRef: { id: 'qualification:part/beam', revision: 2 },
        configRevision: 2,
        configuration: { lengthMeters: 2 },
        worldFromPart: {
          positionMeters: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
        energy: { kind: 'known', value: { chargeJ: 0, capacityJ: 100 } },
        logic: { kind: 'known', value: { enabled: false } },
      },
      {
        kind: 'part',
        partId: 12,
        definitionRef: { id: 'qualification:part/beam', revision: 2 },
        configRevision: 3,
        configuration: { lengthMeters: 3 },
        worldFromPart: {
          positionMeters: { x: 2, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
      },
    ],
    connections: [
      {
        kind: 'rigid',
        connectionId: 31,
        definitionRef: { id: 'qualification:connection/rigid', revision: 1 },
        revision: 1,
        a: { partId: 11, mountKey: 'plusX' },
        b: { partId: 12, mountKey: 'minusX' },
      },
    ],
  };
}

export function expectedB() {
  return {
    schemaVersion: 1,
    participantId: 2,
    completedTick: 7,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    parts: [
      {
        kind: 'part',
        partId: 11,
        definitionRef: { id: 'qualification:part/beam', revision: 2 },
        configRevision: 2,
        configuration: { lengthMeters: 2 },
        worldFromPart: {
          positionMeters: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
        logic: { kind: 'unavailable' },
      },
      {
        kind: 'part',
        partId: 21,
        definitionRef: { id: 'qualification:part/block', revision: 1 },
        configRevision: 1,
        configuration: {},
        worldFromPart: {
          positionMeters: { x: 4, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
      },
    ],
    connections: [],
  };
}

export function replacementA() {
  return {
    schemaVersion: 1,
    participantId: 1,
    completedTick: 6,
    compatibility: { catalogRevision: 1, ruleRevision: 2, worldConfigRevision: 3 },
    parts: [
      {
        kind: 'part',
        partId: 11,
        definitionRef: { id: 'qualification:part/beam', revision: 2 },
        configRevision: 2,
        configuration: { lengthMeters: 2 },
        worldFromPart: {
          positionMeters: { x: 0, y: 0, z: 0 },
          rotation: { x: 0, y: 0, z: 0, w: 1 },
        },
      },
    ],
    connections: [],
  };
}

export const privateConfig = (
  definitionRef = beamRef(),
  configRevision = 2,
  configuration = { lengthMeters: 2 },
) => ({
  definitionRef,
  materialRef: materialRef(),
  configRevision,
  configuration,
});
export const privateEdge = (a, b, revision = 1, aMount = 'plusX', bMount = 'minusX') => ({
  kind: 'rigid',
  definitionRef: rigidRef(),
  revision,
  a: { partId: a, mountKey: aMount },
  b: { partId: b, mountKey: bMount },
});

// Trace keys deliberately encode only fixture facts; no production trace API.
export const policyKey = (participantId, query) => {
  if (query.kind === 'document') return 'allow:' + participantId + ':document';
  if (query.kind === 'part')
    return 'allow:' + participantId + ':part:' + query.partId + ':' + query.group;
  if (query.kind === 'connection')
    return 'allow:' + participantId + ':connection:' + query.connectionId;
  if (query.kind === 'definition')
    return 'allow:' + participantId + ':definition:' + query.ref.id + '@' + query.ref.revision;
  throw new Error('unexpected policy query');
};
export const inboundKey = (ref) => 'possess:' + ref.id + '@' + ref.revision;
export const lookupKey = (role, ref) => 'lookup:' + role + ':' + ref.id + '@' + ref.revision;

export function fixture({
  rosterIds = [1, 2],
  definitions = catalogInput(),
  allAllowed = false,
} = {}) {
  const roster = ok(createParticipantRegistry(rosterIds));
  const actualCatalog = ok(createCatalog(definitions));
  const trace = [];
  const decisions = new Map();
  const inboundDecisions = new Map();
  const hooks = new Map();
  const forbidden = new Set();
  const facts = {
    header: { completedTick: 7, compatibility: compatibility() },
    partIds: [21, 12, 11],
    connectionIds: [32, 31],
    configs: new Map([
      [11, privateConfig()],
      [12, privateConfig(beamRef(), 3, { lengthMeters: 3 })],
      [21, privateConfig(blockRef(), 1, {})],
    ]),
    poses: new Map([
      [11, pose()],
      [12, pose(2)],
      [21, pose(4)],
    ]),
    energy: new Map([[11, knownEnergy()]]),
    logic: new Map([[11, knownLogic()]]),
    connections: new Map([
      [31, privateEdge(11, 12)],
      [32, privateEdge(12, 21, 2)],
    ]),
  };
  let forbiddenCalls = 0;
  const privateMemory = { value: MEMORY };
  function invoke(key, fallback) {
    trace.push(key);
    if (forbidden.has(key)) {
      forbiddenCalls++;
      throw new Error('forbidden fixture call: ' + key);
    }
    const hook = hooks.get(key);
    return hook ? hook() : fallback();
  }
  function defaultDecision(actor, query) {
    if (allAllowed) return true;
    if (query.kind !== 'part') return true;
    const visible = actor === 1 ? [11, 12] : [11, 21];
    if (!visible.includes(query.partId)) return false;
    if (['identity', 'definitionConfig', 'pose'].includes(query.group)) return true;
    if (query.partId !== 11) return false;
    if (actor === 1) return true;
    return query.group === 'logicCategory';
  }
  function forbiddenAccess(key) {
    forbiddenCalls++;
    trace.push(key);
    throw new Error('forbidden private capability');
  }
  const catalog = {
    revision: actualCatalog.revision,
    readPart(value) {
      return invoke(lookupKey('part', value), () => actualCatalog.readPart(value));
    },
    readMaterial(value) {
      return invoke(lookupKey('material', value), () => actualCatalog.readMaterial(value));
    },
    readConnection(value) {
      return invoke(lookupKey('connection', value), () => actualCatalog.readConnection(value));
    },
    get manifest() {
      return forbiddenAccess('forbidden:manifest');
    },
    readEntry() {
      return forbiddenAccess('forbidden:readEntry');
    },
  };
  const sources = {
    expectedCompatibility: compatibility(),
    catalog,
    allows(actor, query) {
      const key = policyKey(actor, query);
      check(frozen(query), 'query is not frozen');
      return invoke(key, () =>
        decisions.has(key) ? decisions.get(key) : defaultDecision(actor, query),
      );
    },
    readHeader() {
      return invoke('read:header', () => facts.header);
    },
    enumeratePartIds() {
      return invoke('read:partIds', () => facts.partIds);
    },
    enumerateConnectionIds() {
      return invoke('read:connectionIds', () => facts.connectionIds);
    },
    readPartDefinitionConfig(id) {
      return invoke('read:config:' + id, () => facts.configs.get(id));
    },
    readPartPose(id) {
      return invoke('read:pose:' + id, () => facts.poses.get(id));
    },
    readEnergy(id) {
      return invoke('read:energy:' + id, () => facts.energy.get(id));
    },
    readLogic(id) {
      return invoke('read:logic:' + id, () => facts.logic.get(id));
    },
    readConnection(id) {
      return invoke('read:connection:' + id, () => facts.connections.get(id));
    },
    get privateMemory() {
      return forbiddenAccess('forbidden:memory');
    },
  };
  function compatibilitySources(participantId = 1) {
    return {
      participantId,
      expectedCompatibility: compatibility(),
      catalog,
      allowsDefinition(value) {
        const key = inboundKey(value);
        check(frozen(value), 'definition permission ref is not frozen');
        return invoke(key, () => (inboundDecisions.has(key) ? inboundDecisions.get(key) : true));
      },
    };
  }
  return {
    roster,
    facts,
    sources,
    catalog,
    actualCatalog,
    compatibilitySources,
    trace,
    decisions,
    inboundDecisions,
    hooks,
    forbidden,
    privateMemory,
    clearTrace: () => {
      trace.length = 0;
    },
    noForbidden: () => check(forbiddenCalls === 0, 'forbidden capability was accessed'),
    counts: () => ({
      policy: trace.filter((key) => key.startsWith('allow:')).length,
      readers: trace.filter((key) => key.startsWith('read:')).length,
      lookups: trace.filter((key) => key.startsWith('lookup:')).length,
      possession: trace.filter((key) => key.startsWith('possess:')).length,
    }),
  };
}

export function ringFixture() {
  const f = fixture({ allAllowed: true });
  f.facts.partIds = [18, 17, 16, 15, 14, 13, 12, 11];
  f.facts.connectionIds = [38, 37, 36, 35, 34, 33, 32, 31];
  f.facts.configs.clear();
  f.facts.poses.clear();
  f.facts.energy.clear();
  f.facts.logic.clear();
  f.facts.connections.clear();
  for (let id = 11; id <= 18; id++) {
    f.facts.configs.set(id, privateConfig(blockRef(), 1, {}));
    f.facts.poses.set(id, pose(id - 11));
    f.facts.energy.set(id, knownEnergy());
    f.facts.logic.set(id, knownLogic());
    f.facts.connections.set(id + 20, privateEdge(id, id === 18 ? 11 : id + 1));
  }
  return f;
}

// Fixed trace oracle for S011, not calculated from the source or projector.
export const TRACE_A = Object.freeze([
  'allow:1:document',
  'read:header',
  'read:partIds',
  'read:connectionIds',
  'allow:1:part:11:identity',
  'allow:1:part:11:definitionConfig',
  'allow:1:part:11:pose',
  'read:config:11',
  'allow:1:definition:qualification:part/beam@2',
  'allow:1:definition:qualification:material/test-solid@1',
  'lookup:part:qualification:part/beam@2',
  'lookup:material:qualification:material/test-solid@1',
  'read:pose:11',
  'allow:1:part:11:energyCategory',
  'allow:1:part:11:energyValue',
  'read:energy:11',
  'allow:1:part:11:logicCategory',
  'allow:1:part:11:logicValue',
  'read:logic:11',
  'allow:1:part:12:identity',
  'allow:1:part:12:definitionConfig',
  'allow:1:part:12:pose',
  'read:config:12',
  'allow:1:definition:qualification:part/beam@2',
  'allow:1:definition:qualification:material/test-solid@1',
  'lookup:part:qualification:part/beam@2',
  'lookup:material:qualification:material/test-solid@1',
  'read:pose:12',
  'allow:1:part:12:energyCategory',
  'allow:1:part:12:logicCategory',
  'allow:1:part:21:identity',
  'allow:1:connection:31',
  'read:connection:31',
  'allow:1:definition:qualification:connection/rigid@1',
  'lookup:connection:qualification:connection/rigid@1',
  'allow:1:connection:32',
  'read:connection:32',
]);

export const RING_IDS = Object.freeze([11, 12, 13, 14, 15, 16, 17, 18]);
export const RING_EDGES = Object.freeze(
  [
    [31, 11, 12],
    [32, 12, 13],
    [33, 13, 14],
    [34, 14, 15],
    [35, 15, 16],
    [36, 16, 17],
    [37, 17, 18],
    [38, 18, 11],
  ].map((edge) => Object.freeze(edge)),
);
