// DC05.6 frozen S001–S128 qualification register. Real owner-local leaves,
// independent literal fixture expectations, no live Game/Match claim.
import { prepareScopedProjection } from '../../src/state/scoped/prepareScopedProjection.ts';
import { prepareLimitedDocument } from '../../src/state/scoped/prepareLimitedDocument.ts';
import { createLimitedCandidate } from '../../src/state/scoped/createLimitedCandidate.ts';
import { scopedDocumentCharge } from '../../src/state/scoped/scopedDocumentClosure.ts';
import {
  MAX,
  MEMORY,
  TRACE_A,
  RING_IDS,
  RING_EDGES,
  check,
  equal,
  frozen,
  independent,
  ok,
  exactResult,
  reject,
  throws,
  reflectionTrap,
  accessorTrap,
  fixture,
  ringFixture,
  expectedA,
  expectedB,
  replacementA,
  catalogInput,
  ref,
  beamRef,
  blockRef,
  materialRef,
  rigidRef,
  pose,
  knownEnergy,
  knownLogic,
  unavailable,
  privateConfig,
  privateEdge,
  policyKey,
  inboundKey,
  lookupKey,
} from './dc05ScopedStateFixture.mjs';

const project = (f, actor = 1) => prepareScopedProjection(f.roster, f.sources, actor);
function projected(f, actor = 1) {
  const d = ok(project(f, actor));
  check(frozen(d), 'mutable projected document');
  f.noForbidden();
  return d;
}
const inbound = (f, d, actor = 1) => prepareLimitedDocument(f.compatibilitySources(actor), d);
function prepared(f, d, actor = 1) {
  const value = ok(inbound(f, d, actor));
  check(frozen(value), 'mutable prepared document');
  f.noForbidden();
  return value;
}
const make = (f, d = expectedA(), actor = 1) =>
  ok(createLimitedCandidate(f.compatibilitySources(actor), d));
const part = (d, id = 11) => {
  const p = d.parts.find((p) => p.partId === id);
  check(p !== undefined, 'expected visible part');
  return p;
};
const pkey = (group, id = 11, actor = 1) => policyKey(actor, { kind: 'part', partId: id, group });
const dkey = (r, actor = 1) => policyKey(actor, { kind: 'definition', ref: r });
const ekey = (id, actor = 1) => policyKey(actor, { kind: 'connection', connectionId: id });
const forbid = (f, ...keys) => keys.forEach((key) => f.forbidden.add(key));
const absent = (f, ...keys) => {
  keys.forEach((key) => check(!f.trace.includes(key), 'unexpected trace: ' + key));
  f.noForbidden();
};
const noLookups = (f) => check(f.counts().lookups === 0, 'unexpected lookup');
const noPartReads = (f, id) =>
  absent(f, ...['config', 'pose', 'energy', 'logic'].map((k) => 'read:' + k + ':' + id));
function badSource(change, actor = 1) {
  const f = fixture();
  change(f);
  throws(() => project(f, actor));
  f.noForbidden();
}
function badInbound(change) {
  const f = fixture();
  const d = expectedA();
  change(d);
  reject(inbound(f, d), 'invalidState');
  f.noForbidden();
}
function omittedPart(group, decision) {
  const f = fixture();
  f.decisions.set(pkey(group), decision);
  forbid(f, 'read:config:11', 'read:pose:11', 'read:energy:11', 'read:logic:11');
  const d = expectedA();
  d.parts.shift();
  d.connections = [];
  equal(projected(f), d);
  noPartReads(f, 11);
  absent(f, pkey('energyCategory'), pkey('logicCategory'));
  if (group === 'identity') absent(f, pkey('definitionConfig'), pkey('pose'));
  if (group === 'definitionConfig') absent(f, pkey('pose'));
}
function deniedDefinition(r) {
  const f = fixture();
  f.decisions.set(dkey(r), false);
  forbid(
    f,
    lookupKey('part', beamRef()),
    lookupKey('material', materialRef()),
    'read:pose:11',
    'read:pose:12',
  );
  const d = expectedA();
  d.parts = [];
  d.connections = [];
  equal(projected(f), d);
  noLookups(f);
  absent(f, 'read:pose:11', 'read:pose:12');
}
function energyDecision(group, decision) {
  const f = fixture();
  f.decisions.set(pkey(group), decision);
  forbid(f, 'read:energy:11');
  if (group === 'energyCategory') forbid(f, pkey('energyValue'));
  const d = expectedA();
  if (group === 'energyCategory') delete d.parts[0].energy;
  else d.parts[0].energy = { kind: 'unavailable' };
  equal(projected(f), d);
  absent(f, 'read:energy:11');
  if (group === 'energyCategory') absent(f, pkey('energyValue'));
}
function energyValue(value, expected) {
  const f = fixture();
  f.facts.energy.set(11, value);
  const d = expectedA();
  d.parts[0].energy = expected;
  equal(projected(f), d);
}
function badEnergy(value) {
  badSource((f) => f.facts.energy.set(11, value));
}
function logicValue(value, expected) {
  const f = fixture();
  f.facts.logic.set(11, value);
  const d = expectedA();
  d.parts[0].logic = expected;
  equal(projected(f), d);
}
function ringCheck(d) {
  equal(
    d.parts.map((p) => p.partId),
    RING_IDS,
  );
  equal(
    d.connections.map((e) => [e.connectionId, e.a.partId, e.b.partId]),
    RING_EDGES,
  );
  for (const p of d.parts) {
    equal(p, {
      kind: 'part',
      partId: p.partId,
      definitionRef: { id: 'qualification:part/block', revision: 1 },
      configRevision: 1,
      configuration: {},
      worldFromPart: {
        positionMeters: { x: p.partId - 11, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0, w: 1 },
      },
      energy: { kind: 'known', value: { chargeJ: 0, capacityJ: 100 } },
      logic: { kind: 'known', value: { enabled: false } },
    });
  }
  for (const e of d.connections) {
    equal(e.definitionRef, { id: 'qualification:connection/rigid', revision: 1 });
    equal([e.kind, e.revision, e.a.mountKey, e.b.mountKey], ['rigid', 1, 'plusX', 'minusX']);
  }
}
function freshApplied(h, d) {
  const old = h.issueView();
  const previous = h.getState();
  exactResult(h.applyParticipantState(old, d), { kind: 'applied', completedTick: d.completedTick });
  check(h.issueView() !== old && h.getState() !== previous, 'root or token reused');
  equal(h.getState(), d);
  check(frozen(h.getState()), 'mutable replacement');
  independent(h.getState(), d);
  return old;
}
function faultHandle() {
  const f = fixture(),
    h = make(f);
  const old = h.getState();
  const token = h.issueView();
  let calls = 0;
  f.hooks.set(lookupKey('part', beamRef()), () => {
    calls++;
    if (calls === 2) throw new Error('injected later trusted lookup');
    return f.actualCatalog.readPart(beamRef());
  });
  exactResult(h.applyParticipantState(token, expectedA()), { kind: 'faulted' });
  check(calls === 2, 'fault did not occur after earlier part');
  equal(old, expectedA());
  check(frozen(old), 'prior document mutable');
  return { f, h, old, token };
}
const cases = [];
function scenario(id, name, test) {
  cases.push({ id, name, test });
}

scenario('S001', 'literal participant A', () => equal(projected(fixture()), expectedA()));
scenario('S002', 'literal participant B', () => equal(projected(fixture(), 2), expectedB()));
scenario('S003', 'empty authorized document', () => {
  const f = fixture();
  f.facts.partIds = [];
  f.facts.connectionIds = [];
  const d = expectedA();
  d.parts = [];
  d.connections = [];
  equal(projected(f), d);
  equal(f.counts(), { policy: 1, readers: 3, lookups: 0, possession: 0 });
});
scenario('S004', 'single participant roster two', () =>
  equal(projected(fixture({ rosterIds: [2] }), 2), expectedB()),
);
scenario('S005', 'zero recipient before reads', () => {
  const f = fixture();
  reject(project(f, 0), 'notPermitted');
  equal(f.trace, []);
});
scenario('S006', 'nonmember before reads', () => {
  const f = fixture();
  reject(project(f, 3), 'notPermitted');
  equal(f.trace, []);
});
scenario('S007', 'document false before readers', () => {
  const f = fixture();
  f.decisions.set('allow:1:document', false);
  forbid(f, 'read:header', 'read:partIds', 'read:connectionIds');
  reject(project(f), 'notPermitted');
  equal(f.trace, ['allow:1:document']);
  f.noForbidden();
});
scenario('S008', 'document undefined before readers', () => {
  const f = fixture();
  f.decisions.set('allow:1:document', undefined);
  reject(project(f), 'notPermitted');
  equal(f.trace, ['allow:1:document']);
});
scenario('S009', 'nonboolean document decision faults', () =>
  badSource((f) => f.decisions.set('allow:1:document', 1)),
);
scenario('S010', 'document error identity propagated', () => {
  const f = fixture(),
    error = new Error('document sentinel');
  f.hooks.set('allow:1:document', () => {
    throw error;
  });
  throws(() => project(f), error);
  equal(f.trace, ['allow:1:document']);
});
scenario('S011', 'exact ordered projection trace', () => {
  const f = fixture();
  equal(projected(f), expectedA());
  equal(f.trace, TRACE_A);
});
scenario('S012', 'unsorted enumeration canonical output', () => {
  const f = fixture();
  f.facts.partIds = [12, 11, 21];
  f.facts.connectionIds = [31, 32];
  equal(projected(f), expectedA());
  equal(f.trace, TRACE_A);
});
scenario('S013', 'malformed authorized header', () =>
  badSource((f) => {
    f.facts.header.extra = 1;
  }),
);
scenario('S014', 'incompatible authorized header', () =>
  badSource((f) => {
    f.facts.header.compatibility.ruleRevision = 4;
  }),
);
scenario('S015', 'negative source tick', () =>
  badSource((f) => {
    f.facts.header.completedTick = -1;
  }),
);
scenario('S016', 'trusted catalog revision mismatch', () =>
  badSource((f) => {
    f.catalog.revision = 2;
  }),
);

scenario('S017', 'identity denial skips mandatory readers', () => omittedPart('identity', false));
scenario('S018', 'config denial skips mandatory readers', () =>
  omittedPart('definitionConfig', false),
);
scenario('S019', 'pose denial skips mandatory readers', () => omittedPart('pose', false));
scenario('S020', 'missing identity proof omits', () => omittedPart('identity', undefined));
scenario('S021', 'denied part definition before lookup', () => deniedDefinition(beamRef()));
scenario('S022', 'denied material before any catalog lookup', () =>
  deniedDefinition(materialRef()),
);
scenario('S023', 'authorized missing part definition', () =>
  badSource((f) => {
    f.facts.configs.get(11).definitionRef = ref('part', 'missing');
  }),
);
scenario('S024', 'contradictory material hint', () =>
  badSource((f) => {
    f.facts.configs.get(11).materialRef = ref('material', 'other');
  }),
);
scenario('S025', 'fixed canonical empty config', () =>
  equal(part(projected(fixture(), 2), 21).configuration, {}),
);
scenario('S026', 'explicit enumerated choice', () =>
  equal(part(projected(fixture()), 12).configuration, { lengthMeters: 3 }),
);
scenario('S027', 'enumerated missing override', () =>
  badSource((f) => {
    f.facts.configs.get(11).configuration = {};
  }),
);
scenario('S028', 'unknown enumerated choice', () =>
  badSource((f) => {
    f.facts.configs.get(11).configuration = { lengthMeters: 4 };
  }),
);
scenario('S029', 'fixed definition extra length', () =>
  badSource((f) => {
    f.facts.configs.get(21).configuration = { lengthMeters: 1 };
  }, 2),
);
scenario('S030', 'definition wrong role', () =>
  badSource((f) => {
    f.facts.configs.get(11).definitionRef = rigidRef();
  }),
);
scenario('S031', 'config extra and accessor rejected', () => {
  badSource((f) => {
    f.facts.configs.get(11).configuration.extra = 1;
  });
  const f = fixture(),
    verify = accessorTrap(f.facts.configs.get(11).configuration, 'lengthMeters');
  throws(() => project(f));
  verify();
  f.noForbidden();
});
scenario('S032', 'long definition and safe maximum ID', () => {
  const definitions = catalogInput(),
    long = ref('part', ['a'.repeat(24), 'b'.repeat(24), 'c'.repeat(24)].join('/'), MAX);
  definitions.parts.push({ ...definitions.parts[0], ref: long });
  const f = fixture({ definitions, allAllowed: true });
  f.facts.partIds = [MAX];
  f.facts.connectionIds = [];
  f.facts.configs.set(MAX, privateConfig(long, MAX, {}));
  f.facts.poses.set(MAX, pose());
  f.facts.energy.set(MAX, knownEnergy());
  f.facts.logic.set(MAX, knownLogic());
  const d = projected(f);
  equal(d.parts, [
    {
      kind: 'part',
      partId: MAX,
      definitionRef: long,
      configRevision: MAX,
      configuration: {},
      worldFromPart: pose(),
      energy: knownEnergy(),
      logic: knownLogic(),
    },
  ]);
  check(long.id.length === 93, 'longest part-role ref length');
});
scenario('S033', 'source near-unit rotation normalized', () => {
  const f = fixture();
  f.facts.poses.get(11).rotation.w = 1.0000005;
  equal(projected(f), expectedA());
});
scenario('S034', 'source signed zero canonicalized', () => {
  const f = fixture();
  f.facts.poses.get(11).rotation.x = -0;
  f.facts.poses.get(11).positionMeters.y = -0;
  equal(projected(f), expectedA());
});
scenario('S035', 'nonfinite source pose', () =>
  badSource((f) => {
    f.facts.poses.get(11).positionMeters.x = Infinity;
  }),
);
scenario('S036', 'zero quaternion', () =>
  badSource((f) => {
    f.facts.poses.get(11).rotation.w = 0;
  }),
);
scenario('S037', 'out of range position', () =>
  badSource((f) => {
    f.facts.poses.get(11).positionMeters.x = 11;
  }),
);
scenario('S038', 'extra pose field', () =>
  badSource((f) => {
    f.facts.poses.get(11).native = 1;
  }),
);
scenario('S039', 'pose accessor not invoked', () => {
  const f = fixture(),
    verify = accessorTrap(f.facts.poses.get(11).rotation, 'w');
  throws(() => project(f));
  verify();
});
scenario('S040', 'independent source pose copy', () => {
  const f = fixture(),
    d = projected(f);
  independent(part(d).worldFromPart, f.facts.poses.get(11));
  f.facts.poses.get(11).positionMeters.x = 9;
  equal(d, expectedA());
});

scenario('S041', 'energy category false omits', () => energyDecision('energyCategory', false));
scenario('S042', 'energy category undefined omits', () =>
  energyDecision('energyCategory', undefined),
);
scenario('S043', 'energy value false unavailable', () => energyDecision('energyValue', false));
scenario('S044', 'energy value undefined unavailable', () =>
  energyDecision('energyValue', undefined),
);
scenario('S045', 'explicit energy unavailable', () =>
  energyValue(unavailable(), { kind: 'unavailable' }),
);
scenario('S046', 'known zero energy', () =>
  energyValue(knownEnergy(), { kind: 'known', value: { chargeJ: 0, capacityJ: 100 } }),
);
scenario('S047', 'positive charge and capacity', () =>
  energyValue(knownEnergy(12.5, 50), { kind: 'known', value: { chargeJ: 12.5, capacityJ: 50 } }),
);
scenario('S048', 'energy signed zero normalization', () =>
  energyValue(knownEnergy(-0, -0), { kind: 'known', value: { chargeJ: 0, capacityJ: 0 } }),
);
scenario('S049', 'energy NaN', () => badEnergy(knownEnergy(NaN)));
scenario('S050', 'energy infinity', () => badEnergy(knownEnergy(1, Infinity)));
scenario('S051', 'energy negative', () => badEnergy(knownEnergy(-1)));
scenario('S052', 'charge above capacity', () => badEnergy(knownEnergy(101, 100)));
scenario('S053', 'capacity beyond fixture bound', () => badEnergy(knownEnergy(1, 1000001)));
scenario('S054', 'missing allowed energy response', () => badEnergy(undefined));
scenario('S055', 'unavailable exposes reason', () =>
  badEnergy({ kind: 'unavailable', reason: 'hidden' }),
);
scenario('S056', 'known energy extra field', () =>
  badEnergy({ kind: 'known', value: { chargeJ: 1, capacityJ: 100, private: MEMORY } }),
);
scenario('S057', 'logic category denial before value', () => {
  const f = fixture();
  f.decisions.set(pkey('logicCategory'), false);
  forbid(f, pkey('logicValue'), 'read:logic:11');
  const d = expectedA();
  delete d.parts[0].logic;
  equal(projected(f), d);
  absent(f, pkey('logicValue'), 'read:logic:11');
});
scenario('S058', 'logic value denial unavailable', () => {
  const f = fixture();
  f.decisions.set(pkey('logicValue'), false);
  forbid(f, 'read:logic:11');
  const d = expectedA();
  d.parts[0].logic = { kind: 'unavailable' };
  equal(projected(f), d);
  absent(f, 'read:logic:11');
});
scenario('S059', 'known logic false', () =>
  logicValue(knownLogic(false), { kind: 'known', value: { enabled: false } }),
);
scenario('S060', 'known logic true', () =>
  logicValue(knownLogic(true), { kind: 'known', value: { enabled: true } }),
);
scenario('S061', 'explicit logic unavailable', () =>
  logicValue(unavailable(), { kind: 'unavailable' }),
);
scenario('S062', 'nonboolean logic', () => badSource((f) => f.facts.logic.set(11, knownLogic(1))));
scenario('S063', 'private controller memory never read', () => {
  const f = fixture();
  check(f.privateMemory.value === MEMORY, 'missing sentinel');
  for (const [actor, d] of [
    [1, expectedA()],
    [2, expectedB()],
  ]) {
    const actual = projected(f, actor);
    equal(actual, d);
    check(!JSON.stringify(actual).includes(MEMORY), 'memory leaked');
  }
  absent(f, 'forbidden:memory');
});
scenario('S064', 'hidden versus absent equal available facts', () => {
  const f = fixture(),
    g = fixture();
  g.facts.partIds = [21, 11];
  g.facts.connectionIds = [];
  g.facts.configs.delete(12);
  g.facts.poses.delete(12);
  g.facts.energy.delete(11);
  g.facts.logic.delete(11);
  g.facts.connections.clear();
  forbid(f, 'read:energy:11', 'read:logic:11', 'read:config:12');
  forbid(g, 'read:energy:11', 'read:logic:11', 'read:config:12');
  equal(projected(f, 2), expectedB());
  equal(projected(g, 2), expectedB());
});

scenario('S065', 'visible edge ordered endpoints', () =>
  equal(projected(fixture()).connections, expectedA().connections),
);
scenario('S066', 'edge denied before read', () => {
  const f = fixture();
  f.decisions.set(ekey(31), false);
  forbid(f, 'read:connection:31');
  const d = expectedA();
  d.connections = [];
  equal(projected(f), d);
  absent(f, 'read:connection:31');
});
scenario('S067', 'hidden endpoint before definition permission', () => {
  const f = fixture();
  f.facts.connectionIds = [32];
  forbid(f, dkey(rigidRef()), lookupKey('connection', rigidRef()));
  const d = expectedA();
  d.connections = [];
  equal(projected(f), d);
  absent(f, dkey(rigidRef()), lookupKey('connection', rigidRef()));
});
scenario('S068', 'edge definition denied before lookup', () => {
  const f = fixture();
  f.decisions.set(dkey(rigidRef()), false);
  forbid(f, lookupKey('connection', rigidRef()));
  const d = expectedA();
  d.connections = [];
  equal(projected(f), d);
  absent(f, lookupKey('connection', rigidRef()));
});
scenario('S069', 'authorized missing connection definition', () =>
  badSource((f) => {
    f.facts.connections.get(31).definitionRef = ref('connection', 'missing');
  }),
);
scenario('S070', 'malformed authorized hidden-endpoint edge', () =>
  badSource((f) => {
    f.facts.connections.get(32).b.mountKey = 'other';
  }),
);
scenario('S071', 'self edge rejected', () =>
  badSource((f) => {
    f.facts.connections.set(31, privateEdge(11, 11));
  }),
);
scenario('S072', 'duplicate visible occupied mount', () =>
  badSource((f) => {
    f.facts.connections.set(32, privateEdge(11, 12, 2));
  }),
);
scenario('S073', 'parallel edges distinct mounts', () => {
  const f = fixture();
  f.facts.connections.set(32, privateEdge(11, 12, 2, 'minusX', 'plusX'));
  const d = expectedA();
  d.connections.push({
    connectionId: 32,
    kind: 'rigid',
    definitionRef: rigidRef(),
    revision: 2,
    a: { partId: 11, mountKey: 'minusX' },
    b: { partId: 12, mountKey: 'plusX' },
  });
  equal(projected(f), d);
});
scenario('S074', 'three-part cycle valid', () => {
  const f = fixture();
  f.decisions.set(pkey('identity', 21), true);
  for (const group of ['definitionConfig', 'pose']) f.decisions.set(pkey(group, 21), true);
  f.facts.connectionIds = [33, 32, 31];
  f.facts.connections.set(33, privateEdge(21, 11));
  const d = expectedA();
  d.parts.push(expectedB().parts[1]);
  d.connections.push(
    { connectionId: 32, ...privateEdge(12, 21, 2) },
    { connectionId: 33, ...privateEdge(21, 11) },
  );
  equal(projected(f), d);
});
scenario('S075', 'separate ID namespaces', () => {
  const f = fixture();
  f.facts.connectionIds = [11];
  f.facts.connections.set(11, privateEdge(11, 12));
  const d = expectedA();
  d.connections[0].connectionId = 11;
  equal(projected(f), d);
});
scenario('S076', 'duplicate part enumeration', () =>
  badSource((f) => {
    f.facts.partIds = [11, 11];
  }),
);
scenario('S077', 'duplicate edge enumeration', () =>
  badSource((f) => {
    f.facts.connectionIds = [31, 31];
  }),
);
scenario('S078', 'part count exceeds bound before queries', () => {
  const f = fixture();
  f.facts.partIds = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  throws(() => project(f));
  check(f.counts().policy === 1, 'per-entity queries before bounds');
  noLookups(f);
});
scenario('S079', 'edge count exceeds bound before queries', () => {
  const f = fixture();
  f.facts.connectionIds = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  throws(() => project(f));
  check(f.counts().policy === 1, 'per-entity queries before bounds');
  noLookups(f);
});
scenario('S080', 'sparse and extended enumerations', () => {
  badSource((f) => {
    f.facts.partIds = new Array(1);
  });
  badSource((f) => {
    f.facts.connectionIds.extra = 1;
  });
});
scenario('S081', 'maximum ring and exact invocation counts', () => {
  const f = ringFixture(),
    d = projected(f);
  ringCheck(d);
  equal(f.counts(), { policy: 89, readers: 43, lookups: 24, possession: 0 });
});
scenario('S082', 'maximum ring charge and compact guards', () => {
  const d = projected(ringFixture());
  equal(scopedDocumentCharge(8, 8), 12800);
  equal(scopedDocumentCharge(0, 0), 512);
  check(
    scopedDocumentCharge(9, 8) === undefined && scopedDocumentCharge(8, 9) === undefined,
    'count bound',
  );
  const ascii = (x, n) => {
    const s = JSON.stringify(x);
    check(s.length <= n && [...s].every((c) => c.charCodeAt(0) < 128), 'compact bytes');
  };
  ascii({ ...d, parts: [], connections: [] }, 498);
  d.parts.forEach((p) => ascii(p, 1024));
  d.connections.forEach((e) => ascii(e, 512));
  ascii(d, 12800);
});
scenario('S083', 'same tick changed available facts', () => {
  const f = fixture(),
    before = projected(f);
  f.facts.energy.set(11, knownEnergy(9, 100));
  const after = projected(f),
    d = expectedA();
  d.parts[0].energy = { kind: 'known', value: { chargeJ: 9, capacityJ: 100 } };
  equal(after, d);
  equal(before, expectedA());
});
scenario('S084', 'independent repeated projections', () => {
  const f = fixture(),
    a = projected(f),
    b = projected(f);
  equal(a, expectedA());
  equal(b, expectedA());
  independent(a, b);
});
scenario('S085', 'frozen output source unchanged and unfrozen', () => {
  const f = fixture(),
    d = projected(f);
  equal(d, expectedA());
  check(frozen(d), 'mutable output');
  const config = f.facts.configs.get(11),
    sourcePose = f.facts.poses.get(11),
    energy = f.facts.energy.get(11);
  equal(config, privateConfig());
  equal(sourcePose, pose());
  equal(energy, knownEnergy());
  check(
    !Object.isFrozen(config) &&
      !Object.isFrozen(config.configuration) &&
      !Object.isFrozen(sourcePose) &&
      !Object.isFrozen(energy.value),
    'source frozen',
  );
  independent(part(d), config);
  independent(part(d).worldFromPart, sourcePose);
  independent(part(d).energy, energy);
});
scenario('S086', 'late authorized read original fault', () => {
  const f = fixture(),
    error = new Error('late pose sentinel');
  f.hooks.set('read:pose:12', () => {
    throw error;
  });
  throws(() => project(f), error);
  check(f.trace.includes('read:logic:11'), 'not late');
});
scenario('S087', 'late malformed authorization faults', () => {
  const f = fixture();
  f.decisions.set(pkey('pose', 12), {});
  throws(() => project(f));
  check(f.trace.includes('read:logic:11'), 'not late');
});
scenario('S088', 'no manifest or extra owner capability', () => {
  const f = fixture();
  equal(projected(f), expectedA());
  equal(prepared(f, expectedA()), expectedA());
  absent(f, 'forbidden:manifest', 'forbidden:readEntry', 'forbidden:memory');
});

scenario('S089', 'inbound literal independent copy', () => {
  const f = fixture(),
    input = expectedA(),
    d = prepared(f, input);
  equal(d, expectedA());
  independent(d, input);
  input.parts[0].worldFromPart.positionMeters.x = 9;
  equal(d, expectedA());
  equal(f.counts(), { policy: 0, readers: 0, lookups: 5, possession: 5 });
});
scenario('S090', 'unordered inbound sorted', () => {
  const f = fixture(),
    d = expectedA();
  d.parts.reverse();
  equal(prepared(f, d), expectedA());
});
scenario('S091', 'wrong inbound participant before lookups', () => {
  const f = fixture();
  reject(inbound(f, expectedB()), 'invalidState');
  equal(f.trace, []);
});
scenario('S092', 'wrong inbound schema before lookups', () => {
  const f = fixture(),
    d = expectedA();
  d.schemaVersion = 2;
  reject(inbound(f, d), 'invalidState');
  equal(f.trace, []);
});
scenario('S093', 'wrong inbound compatibility before lookups', () => {
  const f = fixture(),
    d = expectedA();
  d.compatibility.ruleRevision = 3;
  reject(inbound(f, d), 'invalidState');
  equal(f.trace, []);
});
scenario('S094', 'top-level native checkpoint', () =>
  badInbound((d) => {
    d.nativeCheckpoint = { bytes: [1] };
  }),
);
scenario('S095', 'nested native payload', () =>
  badInbound((d) => {
    d.parts[0].worldFromPart.rotation.nativeHandle = 1;
  }),
);
scenario('S096', 'inbound accessor symbol nonenumerable shape', () => {
  const f = fixture(),
    d = expectedA(),
    verify = accessorTrap(d.parts[0].configuration, 'lengthMeters');
  reject(inbound(f, d), 'invalidState');
  verify();
  badInbound((x) => {
    x.parts[0].logic[Symbol('hidden')] = 1;
  });
  badInbound((x) => Object.defineProperty(x.connections[0].a, 'hidden', { value: 1 }));
});
scenario('S097', 'inbound dangling edge', () =>
  badInbound((d) => {
    d.connections[0].b.partId = 21;
  }),
);
scenario('S098', 'inbound duplicate part', () => badInbound((d) => d.parts.push(d.parts[0])));
scenario('S099', 'inbound duplicate connection', () =>
  badInbound((d) => d.connections.push(d.connections[0])),
);
scenario('S100', 'inbound duplicate occupied mount', () =>
  badInbound((d) => d.connections.push({ ...d.connections[0], connectionId: 32 })),
);
scenario('S101', 'inbound denied part before lookup', () => {
  const f = fixture();
  f.inboundDecisions.set(inboundKey(beamRef()), false);
  forbid(f, lookupKey('part', beamRef()));
  reject(inbound(f, expectedA()), 'invalidState');
  noLookups(f);
  f.noForbidden();
});
scenario('S102', 'inbound denied material before lookup', () => {
  const f = fixture();
  f.inboundDecisions.set(inboundKey(materialRef()), false);
  forbid(f, lookupKey('material', materialRef()));
  reject(inbound(f, expectedA()), 'invalidState');
  equal(f.trace, [inboundKey(beamRef()), lookupKey('part', beamRef()), inboundKey(materialRef())]);
  f.noForbidden();
});
scenario('S103', 'inbound denied connection before lookup', () => {
  const f = fixture();
  f.inboundDecisions.set(inboundKey(rigidRef()), false);
  forbid(f, lookupKey('connection', rigidRef()));
  reject(inbound(f, expectedA()), 'invalidState');
  absent(f, lookupKey('connection', rigidRef()));
});
scenario('S104', 'normal missing or stale catalog reference', () => {
  badInbound((d) => {
    d.parts[0].definitionRef = ref('part', 'absent');
  });
  badInbound((d) => {
    d.parts[0].definitionRef = ref('part', 'beam', 3);
  });
});
scenario('S105', 'inbound missing explicit config', () =>
  badInbound((d) => {
    d.parts[0].configuration = {};
  }),
);
scenario('S106', 'inbound noncanonical quaternion', () =>
  badInbound((d) => {
    d.parts[0].worldFromPart.rotation.w = 1.0000005;
  }),
);
scenario('S107', 'inbound canonical components preserved exactly', () => {
  const f = fixture(),
    d = expectedA();
  d.parts[0].worldFromPart.rotation = { x: 0, y: 0, z: 0, w: 1 - 5e-13 };
  equal(prepared(f, d), d);
});
scenario('S108', 'inbound rejects signed zero', () => {
  badInbound((d) => {
    d.parts[0].worldFromPart.positionMeters.x = -0;
  });
  badInbound((d) => {
    d.parts[0].energy.value.chargeJ = -0;
  });
  badInbound((d) => {
    d.completedTick = -0;
  });
});
scenario('S109', 'inbound invalid optional variants', () => {
  badInbound((d) => {
    d.parts[0].energy = undefined;
  });
  badInbound((d) => {
    d.parts[0].logic = { kind: 'unavailable', reason: 'hidden' };
  });
  badInbound((d) => {
    d.parts[0].energy = knownEnergy(101, 100);
  });
});
scenario('S110', 'inbound array bounds before lookups', () => {
  for (const field of ['parts', 'connections']) {
    const f = fixture(),
      d = expectedA();
    d[field] = Array.from({ length: 9 }, () => d[field][0]);
    reject(inbound(f, d), 'invalidState');
    equal(f.trace, []);
  }
});
scenario('S111', 'malformed trusted inbound decision throws', () => {
  const f = fixture();
  f.inboundDecisions.set(inboundKey(beamRef()), 'true');
  throws(() => inbound(f, expectedA()));
});
scenario('S112', 'contradictory trusted catalog success throws', () => {
  const f = fixture();
  f.hooks.set(lookupKey('part', beamRef()), () => f.actualCatalog.readPart(blockRef()));
  throws(() => inbound(f, expectedA()));
});

scenario('S113', 'factory ready root and opaque token', () => {
  const f = fixture(),
    d = expectedA(),
    h = make(f, d);
  check(Object.isFrozen(h), 'mutable handle');
  equal(h.getStatus(), 'ready');
  equal(h.getState(), expectedA());
  independent(h.getState(), d);
  check(h.getParticipantState() === h.getState(), 'inconsistent view');
  check(frozen(h.getState()), 'mutable state');
  const token = h.issueView();
  check(token === h.issueView() && Object.isFrozen(token), 'token identity');
  equal(Reflect.ownKeys(token), []);
});
scenario('S114', 'invalid initial no instance', () => {
  const f = fixture(),
    d = expectedA();
  d.schemaVersion = 2;
  reject(createLimitedCandidate(f.compatibilitySources(), d), 'invalidState');
  equal(f.trace, []);
});
scenario('S115', 'trusted factory failure contained', () => {
  const f = fixture();
  f.hooks.set(inboundKey(beamRef()), () => {
    throw new Error('factory fault');
  });
  exactResult(createLimitedCandidate(f.compatibilitySources(), expectedA()), { kind: 'faulted' });
});
scenario('S116', 'independent participant instances', () => {
  const f = fixture(),
    a = make(f),
    b = make(f, expectedB(), 2);
  check(a.issueView() !== b.issueView(), 'cross-instance token');
  equal(b.getState(), expectedB());
  freshApplied(a, replacementA());
  equal(b.getState(), expectedB());
  equal(b.getStatus(), 'ready');
  reject(b.applyParticipantState(b.issueView(), expectedA()), 'invalidState');
});
scenario('S117', 'complete replacement removes fields parts edges', () => {
  const h = make(fixture()),
    old = h.getState(),
    d = replacementA();
  freshApplied(h, d);
  equal(h.getState(), replacementA());
  equal(old, expectedA());
  check(
    !Object.hasOwn(part(h.getState()), 'energy') && !Object.hasOwn(part(h.getState()), 'logic'),
    'retained hidden field',
  );
});
scenario('S118', 'equal document renews nested copies and token', () => {
  const h = make(fixture()),
    old = h.getState();
  freshApplied(h, old);
  independent(h.getState(), old);
});
scenario('S119', 'lower and same tick replacement allowed', () => {
  const h = make(fixture());
  freshApplied(h, replacementA());
  freshApplied(h, replacementA());
  equal(h.getState().completedTick, 6);
});
scenario('S120', 'paused apply preserves lifecycle', () => {
  const h = make(fixture()),
    token = h.issueView();
  check(h.pause() && !h.pause(), 'pause transition');
  check(h.issueView() === token, 'pause rotated view');
  freshApplied(h, replacementA());
  equal(h.getStatus(), 'paused');
  const next = h.issueView();
  check(h.resume() && !h.resume() && h.issueView() === next, 'resume transition');
});
scenario('S121', 'stale foreign forged tokens before reflection', () => {
  const f = fixture(),
    h = make(f),
    other = make(f),
    stale = freshApplied(h, replacementA());
  const t = reflectionTrap();
  f.clearTrace();
  for (const token of [stale, other.issueView(), Object.freeze({}), undefined])
    reject(h.applyParticipantState(token, t.input), 'notPermitted');
  t.verify();
  equal(f.trace, []);
});
scenario('S122', 'invalid replacement preserves exact identity', () => {
  const f = fixture(),
    h = make(f);
  h.pause();
  const d = h.getState(),
    token = h.issueView(),
    input = expectedA();
  input.connections[0].b.partId = 99;
  reject(h.applyParticipantState(token, input), 'invalidState');
  check(h.getState() === d && h.issueView() === token, 'identity changed');
  equal(h.getStatus(), 'paused');
  equal(d, expectedA());
});
scenario('S123', 'unsupported execution does not inspect input', () => {
  const f = fixture(),
    h = make(f),
    t = reflectionTrap();
  f.clearTrace();
  reject(h.step(), 'unsupportedScope');
  reject(h.submitCommand(h.issueView(), t.input), 'unsupportedScope');
  h.pause();
  reject(h.step(), 'unsupportedScope');
  reject(h.submitCommand(undefined, t.input), 'unsupportedScope');
  t.verify();
  equal(f.trace, []);
});
scenario('S124', 'protected reentry denies reads and mutation', () => {
  const f = fixture(),
    h = make(f),
    token = h.issueView(),
    t = reflectionTrap();
  let probes = 0;
  f.hooks.set(inboundKey(beamRef()), () => {
    probes++;
    equal(h.getStatus(), 'ready');
    equal(h.getState(), undefined);
    equal(h.getParticipantState(), undefined);
    equal(h.issueView(), undefined);
    reject(h.applyParticipantState(token, t.input), 'notPermitted');
    reject(h.step(), 'notPermitted');
    reject(h.submitCommand(token, t.input), 'notPermitted');
    check(!h.pause() && !h.resume() && !h.dispose(), 'reentrant mutation');
    return true;
  });
  freshApplied(h, replacementA());
  check(probes === 1, 'missing protected probe');
  t.verify();
});
scenario('S125', 'late trusted apply fault preserves previous copy', () => {
  const { h, old } = faultHandle();
  equal(h.getStatus(), 'faulted');
  equal(old, expectedA());
  equal(h.getState(), undefined);
});
scenario('S126', 'faulted disables reads and resume', () => {
  const { f, h, token } = faultHandle(),
    t = reflectionTrap();
  f.clearTrace();
  equal(h.getStatus(), 'faulted');
  equal(h.getState(), undefined);
  equal(h.getParticipantState(), undefined);
  equal(h.issueView(), undefined);
  check(!h.pause() && !h.resume(), 'faulted recovered');
  exactResult(h.applyParticipantState(token, t.input), { kind: 'faulted' });
  exactResult(h.step(), { kind: 'faulted' });
  exactResult(h.submitCommand(token, t.input), { kind: 'faulted' });
  t.verify();
  equal(f.trace, []);
  check(h.dispose(), 'faulted disposal');
});
scenario('S127', 'dispose terminal idempotent and no reads', () => {
  const f = fixture(),
    h = make(f),
    token = h.issueView(),
    t = reflectionTrap();
  f.clearTrace();
  check(h.dispose() && !h.dispose(), 'dispose idempotence');
  equal(h.getStatus(), 'disposed');
  equal(h.getState(), undefined);
  equal(h.getParticipantState(), undefined);
  equal(h.issueView(), undefined);
  check(!h.pause() && !h.resume(), 'disposed resumed');
  reject(h.applyParticipantState(token, t.input), 'notPermitted');
  reject(h.step(), 'notPermitted');
  reject(h.submitCommand(token, t.input), 'notPermitted');
  t.verify();
  equal(f.trace, []);
});
scenario('S128', 'reappearance and exact limited methods', () => {
  const h = make(fixture()),
    token = h.issueView();
  freshApplied(h, replacementA());
  freshApplied(h, expectedA());
  equal(h.getState(), expectedA());
  reject(h.applyParticipantState(token, expectedA()), 'notPermitted');
  equal(Reflect.ownKeys(h).sort(), [
    'applyParticipantState',
    'dispose',
    'getParticipantState',
    'getState',
    'getStatus',
    'issueView',
    'pause',
    'resume',
    'step',
    'submitCommand',
  ]);
});

export function run() {
  const results = [],
    failures = [];
  for (const { id, name, test } of cases) {
    try {
      test();
      results.push({ id, name, pass: true });
    } catch (error) {
      results.push({ id, name, pass: false });
      failures.push({ id, name, message: error instanceof Error ? error.message : String(error) });
    }
  }
  return { status: failures.length === 0 ? 'PASS' : 'FAIL', cases: results, failures };
}
