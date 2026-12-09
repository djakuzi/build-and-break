// DC06.6 frozen L001–L144: owner-local leaves and independent literal oracles.
import { validatePortableBlueprint } from '../../src/blueprints/portable/validatePortableBlueprint.ts';
import { blueprintCharge } from '../../src/blueprints/portable/portableBlueprintData.ts';
import { preparePublicConfiguration } from '../../src/modes/configuration/preparePublicConfiguration.ts';
import { prepareScopedModeOutcome } from '../../src/modes/results/prepareScopedModeOutcome.ts';
import {
  MAX,
  BLUEPRINT_FAULT,
  CONFIG_FAULT,
  MODE_FAULT,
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
  ref,
  materialRef,
  blockRef,
  beamRef,
  rigidRef,
  blockEntry,
  beamEntry,
  rigidEntry,
  longPartRef,
  longMaterialRef,
  MAX_ENTRY_IDS,
  TRACE_A,
  catalogFixture,
  lookupKey,
  pose,
  block,
  beam,
  edge,
  blueprintA,
  expectedA,
  expectedRing,
  ringInput,
  RING_IDS,
  RING_EDGE_IDS,
  RING_ENDPOINTS,
  expectedSandbox,
  sandboxInput,
  expectedArena,
  arenaInput,
  TRACE_SANDBOX,
  TRACE_ARENA,
  none,
  unknown,
  noCommitted,
  win,
  draw,
  completed,
  coherent,
  modeTrace,
  modeFixture,
} from './dc06CompleteLeafFixture.mjs';

const cases = [];
function scenario(id, name, test) {
  cases.push({ id, name, test });
}
const document = (parts, connections = []) => ({ schemaVersion: 1, parts, connections });
const bp = (f, input) => validatePortableBlueprint(f.catalog, input);
const cfg = (f, expected, input) => preparePublicConfiguration(f.catalog, expected, input);
const result = (f, actor = 1) => prepareScopedModeOutcome(f.roster, f.sources, actor);
function accepted(response, expected) {
  const value = ok(response);
  equal(value, expected);
  check(frozen(value), 'mutable accepted value');
  return value;
}
function blueprintGood(input, expected, trace, variant = 'base') {
  const f = catalogFixture(variant);
  const value = accepted(bp(f, input), expected);
  if (trace !== undefined) equal(f.trace, trace);
  f.noForbidden();
  return value;
}
function badBlueprint(change) {
  const f = catalogFixture();
  const input = blueprintA();
  change(input);
  reject(bp(f, input), 'invalidBlueprint');
  f.noAccess();
  f.noForbidden();
}
function incompatible(change, trace, variant = 'base') {
  const f = catalogFixture(variant);
  const input = blueprintA();
  change(input, f);
  reject(bp(f, input), 'invalidBlueprint');
  equal(f.trace, trace);
  f.noForbidden();
}
function brokenBlueprint(method, reference, response, trace, fault = BLUEPRINT_FAULT) {
  const f = catalogFixture();
  f.overrides.set(lookupKey(method, reference), response);
  throws(() => bp(f, blueprintA()), fault);
  equal(f.trace, trace);
  f.noForbidden();
}
function configGood(input, expected, trace = TRACE_SANDBOX, variant = 'base') {
  const f = catalogFixture(variant, 'config');
  const value = accepted(cfg(f, expected, input), expected);
  equal(f.trace, trace);
  f.noForbidden();
  return value;
}
function badConfig(change, input = sandboxInput()) {
  const f = catalogFixture('base', 'config');
  change(input);
  const trap = reflectionTrap();
  reject(cfg(f, trap.value, input), 'invalidConfiguration');
  equal(trap.count(), 0);
  f.noAccess();
  f.noForbidden();
}
function mismatch(change, input = sandboxInput(), expected = expectedSandbox()) {
  const f = catalogFixture('base', 'config');
  change(input);
  reject(cfg(f, expected, input), 'invalidConfiguration');
  f.noAccess();
  f.noForbidden();
}
function configFault(variant, configure, trace, fault = CONFIG_FAULT) {
  const f = catalogFixture(variant, 'config');
  configure(f);
  throws(() => cfg(f, expectedSandbox(), sandboxInput()), fault);
  equal(f.trace, trace);
  f.noForbidden();
}
function modeGood(change, expected, members = [1, 2], actor = 1) {
  const f = modeFixture(members);
  change(f.data, f);
  const value = result(f, actor);
  exactResult(value, expected);
  equal(f.trace, modeTrace(actor));
  f.noForbidden();
  return value;
}
function modeFault(change, trace = modeTrace(), members = [1, 2], fault = MODE_FAULT) {
  const f = modeFixture(members);
  change(f.data, f);
  throws(() => result(f), fault);
  equal(f.trace, trace);
  f.noForbidden();
}
const priorTrace = ['allows:1', 'modeKind', 'prior:1'];
const modePrefix = ['allows:1', 'modeKind'];
const firstPart = TRACE_A.slice(0, 1);
const firstMaterial = TRACE_A.slice(0, 2);
const blockOnly = [
  'readPart:qualification:part/block@1',
  'readMaterial:qualification:material/test-solid@1',
];

scenario('L001', 'literal Blueprint A exact sorted output and five reads', () => {
  blueprintGood(blueprintA(), expectedA(), TRACE_A);
});
scenario('L002', 'single block without edges', () => {
  blueprintGood(document([block()]), document([block()]), blockOnly);
});
scenario('L003', 'disconnected nonempty pair', () => {
  blueprintGood(document([block(), beam()]), document([beam(), block()]), TRACE_A.slice(0, 4));
});
scenario('L004', 'unrelated catalog revision preserves dependency meaning', () => {
  blueprintGood(blueprintA(), expectedA(), TRACE_A, 'unrelated');
});
scenario('L005', 'parallel distinct mounts accepted', () => {
  blueprintGood(
    document([block(), beam()], [edge(12, 11, 21, 'minusX', 'plusX'), edge(11, 11, 21)]),
    document([beam(), block()], [edge(11, 11, 21), edge(12, 11, 21, 'minusX', 'plusX')]),
    [...TRACE_A, TRACE_A[4]],
  );
});
scenario('L006', 'three-part cycle accepted', () => {
  const expected = document(
    [block(1, 0), block(2, 0), block(3, 0)],
    [edge(1, 1, 2), edge(2, 2, 3), edge(3, 3, 1)],
  );
  blueprintGood(
    document(
      [block(3, 0), block(1, 0), block(2, 0)],
      [edge(3, 3, 1), edge(1, 1, 2), edge(2, 2, 3)],
    ),
    expected,
    [...blockOnly, ...blockOnly, ...blockOnly, TRACE_A[4], TRACE_A[4], TRACE_A[4]],
  );
});
scenario('L007', 'numeric overlap of separate local namespaces', () => {
  const value = blueprintGood(blueprintA(), expectedA(), TRACE_A);
  equal(value.parts[0].localPartId, value.connections[0].localConnectionId);
});
scenario('L008', 'endpoint a and b order preserved', () => {
  const input = blueprintA(),
    expected = expectedA();
  input.connections[0] = edge(11, 21, 11, 'minusX', 'plusX');
  expected.connections[0] = edge(11, 21, 11, 'minusX', 'plusX');
  blueprintGood(input, expected, TRACE_A);
});
scenario('L009', 'eight-part ring exact twenty-four lookups', () => {
  const f = catalogFixture();
  const value = accepted(bp(f, ringInput()), expectedRing());
  equal(
    value.parts.map((p) => p.localPartId),
    RING_IDS,
  );
  equal(
    value.connections.map((e) => e.localConnectionId),
    RING_EDGE_IDS,
  );
  equal(
    value.connections.map((e) => [e.a.localPartId, e.b.localPartId]),
    RING_ENDPOINTS,
  );
  equal(f.trace, [...RING_IDS.flatMap(() => blockOnly), ...RING_EDGE_IDS.map(() => TRACE_A[4])]);
  equal(f.trace.length, 24);
  f.noForbidden();
});
scenario('L010', 'logical Blueprint charge and compact guards', () => {
  const value = blueprintGood(ringInput(), expectedRing());
  equal(512 + 8 * 1024 + 8 * 512, 12800);
  equal(blueprintCharge(8, 8), 12800);
  equal(blueprintCharge(9, 0), undefined);
  equal(blueprintCharge(0, 0), undefined);
  check(JSON.stringify(value).length <= 12800, 'compact document bound');
  check(
    value.parts.every((p) => JSON.stringify(p).length <= 1024),
    'part compact bound',
  );
  check(
    value.connections.every((e) => JSON.stringify(e).length <= 512),
    'edge compact bound',
  );
});
scenario('L011', 'long valid refs and safe maximum local ID', () => {
  const part = () => ({
    ...block(MAX, 0),
    definitionRef: longPartRef(),
    materialRef: longMaterialRef(),
  });
  equal(longMaterialRef().id.length, 96);
  blueprintGood(
    document([part()]),
    document([part()]),
    [lookupKey('readPart', longPartRef()), lookupKey('readMaterial', longMaterialRef())],
    'long',
  );
});
scenario('L012', 'fixed configuration is empty', () => {
  const value = blueprintGood(document([block()]), document([block()]), blockOnly);
  equal(Reflect.ownKeys(value.parts[0].configuration), []);
});
scenario('L013', 'all explicit enumerated choices', () => {
  for (const length of [1, 2, 3])
    blueprintGood(document([beam(11, length)]), document([beam(11, length)]), firstMaterial);
});
scenario('L014', 'near-unit rotation normalized', () => {
  const p = block();
  p.blueprintFromPart.rotation.w = 1.0000005;
  blueprintGood(document([p]), document([block()]), blockOnly);
});
scenario('L015', 'canonical nontrivial quaternion preserved', () => {
  const make = () => ({
    ...block(),
    blueprintFromPart: pose(4, 0, 0, { x: 0, y: 0, z: 0.6, w: 0.8 }),
  });
  blueprintGood(document([make()]), document([make()]), blockOnly);
});
scenario('L016', 'signed zero canonicalized', () => {
  const p = block();
  p.blueprintFromPart.positionMeters.y = -0;
  p.blueprintFromPart.rotation.x = -0;
  const value = blueprintGood(document([p]), document([block()]), blockOnly);
  check(Object.is(value.parts[0].blueprintFromPart.rotation.x, 0), 'signed zero retained');
});
scenario('L017', 'canonical repeat produces independent equal copies', () => {
  const a = blueprintGood(blueprintA(), expectedA(), TRACE_A);
  const b = blueprintGood(a, expectedA(), TRACE_A);
  independent(a, b);
});
scenario('L018', 'Blueprint deep freeze and source mutation isolation', () => {
  const input = expectedA(),
    value = blueprintGood(input, expectedA(), TRACE_A);
  independent(value, input);
  check(!Object.isFrozen(input) && !Object.isFrozen(input.parts[0]), 'source frozen');
  input.parts[0].configuration.lengthMeters = 3;
  input.connections[0].a.mountKey = 'minusX';
  equal(value, expectedA());
});
scenario('L019', 'wrong schema rejected before catalog', () =>
  badBlueprint((d) => {
    d.schemaVersion = 2;
  }),
);
scenario('L020', 'missing top-level field rejected', () =>
  badBlueprint((d) => {
    delete d.connections;
  }),
);
scenario('L021', 'extra top-level field rejected', () =>
  badBlueprint((d) => {
    d.catalogRevision = 1;
  }),
);
scenario('L022', 'empty part list rejected', () =>
  badBlueprint((d) => {
    d.parts = [];
    d.connections = [];
  }),
);
scenario('L023', 'nine parts rejected', () =>
  badBlueprint((d) => {
    d.parts = Array.from({ length: 9 }, (_, i) => block(i + 1));
  }),
);
scenario('L024', 'nine edges rejected', () =>
  badBlueprint((d) => {
    d.connections = Array.from({ length: 9 }, (_, i) => edge(i + 1, 11, 21));
  }),
);
scenario('L025', 'sparse array rejected', () =>
  badBlueprint((d) => {
    delete d.parts[0];
  }),
);
scenario('L026', 'extended array rejected', () =>
  badBlueprint((d) => {
    d.parts.extra = 1;
  }),
);
scenario('L027', 'array accessor not invoked', () => {
  let count;
  badBlueprint((d) => {
    count = accessorTrap(d.parts, '0');
  });
  equal(count(), 0);
});
scenario('L028', 'custom prototype rejected', () =>
  badBlueprint((d) => {
    Object.setPrototypeOf(d.parts[0], { inherited: true });
  }),
);
scenario('L029', 'symbol and nonenumerable fields rejected', () => {
  badBlueprint((d) => {
    d.parts[0][Symbol('hidden')] = 1;
  });
  badBlueprint((d) => {
    Object.defineProperty(d.parts[0], 'hidden', { value: 1 });
  });
});
scenario('L030', 'late malformed part accessor not invoked', () => {
  let count;
  badBlueprint((d) => {
    count = accessorTrap(d.parts[1], 'configuration');
  });
  equal(count(), 0);
});
scenario('L031', 'duplicate part identity rejected', () =>
  badBlueprint((d) => {
    d.parts[0].localPartId = 11;
  }),
);
scenario('L032', 'duplicate edge identity rejected', () =>
  badBlueprint((d) => {
    d.connections.push(edge(11, 11, 21, 'minusX', 'plusX'));
  }),
);
scenario('L033', 'dangling endpoint rejected', () =>
  badBlueprint((d) => {
    d.connections[0].b.localPartId = 99;
  }),
);
scenario('L034', 'self edge rejected', () =>
  badBlueprint((d) => {
    d.connections[0].b.localPartId = 11;
  }),
);
scenario('L035', 'reused mount including reversed duplicate pair rejected', () => {
  badBlueprint((d) => {
    d.connections.push(edge(12, 11, 21, 'plusX', 'plusX'));
  });
  badBlueprint((d) => {
    d.connections.push(edge(12, 21, 11, 'minusX', 'plusX'));
  });
});
scenario('L036', 'unsupported mount rejected', () =>
  badBlueprint((d) => {
    d.connections[0].a.mountKey = 'center';
  }),
);
scenario('L037', 'unsupported edge kind rejected', () =>
  badBlueprint((d) => {
    d.connections[0].kind = 'articulated';
  }),
);
scenario('L038', 'wrong reference roles rejected', () => {
  badBlueprint((d) => {
    d.parts[0].definitionRef = materialRef();
  });
  badBlueprint((d) => {
    d.parts[0].materialRef = blockRef();
  });
  badBlueprint((d) => {
    d.connections[0].definitionRef = blockRef();
  });
});
scenario('L039', 'invalid reference revision and grammar rejected', () => {
  for (const revision of [0, -1, 1.5, MAX + 1])
    badBlueprint((d) => {
      d.parts[0].definitionRef.revision = revision;
    });
  for (const id of ['qualification:part/Block', 'qualification:part/block\n', 'other:part/block'])
    badBlueprint((d) => {
      d.parts[0].definitionRef.id = id;
    });
});
scenario('L040', 'late malformed edge rejected before any lookup', () =>
  badBlueprint((d) => {
    d.connections.push({ ...edge(12, 11, 21, 'minusX', 'plusX'), runtimeId: 99 });
  }),
);
scenario('L041', 'nonfinite positions and quaternions rejected', () => {
  for (const n of [NaN, Infinity, -Infinity]) {
    badBlueprint((d) => {
      d.parts[0].blueprintFromPart.positionMeters.x = n;
    });
    badBlueprint((d) => {
      d.parts[0].blueprintFromPart.rotation.w = n;
    });
  }
});
scenario('L042', 'zero quaternion rejected', () =>
  badBlueprint((d) => {
    d.parts[0].blueprintFromPart.rotation.w = 0;
  }),
);
scenario('L043', 'position outside ten metres rejected', () =>
  badBlueprint((d) => {
    d.parts[0].blueprintFromPart.positionMeters.x = 10.001;
  }),
);
scenario('L044', 'rotation outside tolerance rejected', () =>
  badBlueprint((d) => {
    d.parts[0].blueprintFromPart.rotation.w = 1.000002;
  }),
);
scenario('L045', 'extra pose and configuration keys rejected', () => {
  badBlueprint((d) => {
    d.parts[0].blueprintFromPart.scale = 1;
  });
  badBlueprint((d) => {
    d.parts[0].configuration.color = 'red';
  });
});
scenario('L046', 'native runtime and private fields rejected at nested boundaries', () => {
  for (const select of [
    (d) => d,
    (d) => d.parts[0],
    (d) => d.parts[0].definitionRef,
    (d) => d.parts[0].materialRef,
    (d) => d.parts[0].configuration,
    (d) => d.parts[0].blueprintFromPart,
    (d) => d.parts[0].blueprintFromPart.positionMeters,
    (d) => d.parts[0].blueprintFromPart.rotation,
    (d) => d.connections[0],
    (d) => d.connections[0].definitionRef,
    (d) => d.connections[0].a,
    (d) => d.connections[0].b,
  ])
    for (const key of ['nativeHandle', 'runtimeId', 'ownerId'])
      badBlueprint((d) => {
        select(d)[key] = 1;
      });
});
scenario('L047', 'executable URL metadata and nested families rejected', () => {
  for (const [key, value] of [
    ['script', () => 1],
    ['url', 'https://example.invalid'],
    ['name', 'blueprint'],
    ['modules', []],
    ['signals', []],
  ])
    badBlueprint((d) => {
      d[key] = value;
    });
});
scenario('L048', 'source world pose and live charge rejected', () => {
  badBlueprint((d) => {
    d.parts[0].worldFromPart = pose();
  });
  badBlueprint((d) => {
    d.parts[0].chargeJ = 0;
  });
});
scenario('L049', 'sorted first stale part stops after one lookup', () =>
  incompatible(() => {}, firstPart, 'staleBeam'),
);
scenario('L050', 'missing part stops after one lookup', () =>
  incompatible(
    (d) => {
      d.parts[1].definitionRef = ref('qualification:part/missing');
    },
    ['readPart:qualification:part/missing@1'],
  ),
);
scenario('L051', 'wrong explicit material hint stops before material', () =>
  incompatible((d) => {
    d.parts[1].materialRef = ref('qualification:material/wrong');
  }, firstPart),
);
scenario('L052', 'fixed extra length stops before its material', () =>
  incompatible(
    (d) => {
      d.parts[0].configuration = { lengthMeters: 1 };
    },
    TRACE_A.slice(0, 3),
  ),
);
scenario('L053', 'missing explicit enumerated length stops before material', () =>
  incompatible((d) => {
    d.parts[1].configuration = {};
  }, firstPart),
);
scenario('L054', 'invalid enumerated choice stops before material', () =>
  incompatible((d) => {
    d.parts[1].configuration.lengthMeters = 1.5;
  }, firstPart),
);
scenario('L055', 'normal missing and stale material responses reject', () => {
  for (const reason of ['missingReference', 'revisionMismatch'])
    incompatible((_d, f) => {
      f.overrides.set(TRACE_A[1], () => ({ kind: 'rejected', reason }));
    }, firstMaterial);
});
scenario('L056', 'stale and missing edge after all parts', () => {
  incompatible(
    (d) => {
      d.connections[0].definitionRef.revision = 2;
    },
    [...TRACE_A.slice(0, 4), 'readConnection:qualification:connection/rigid@2'],
  );
  incompatible(
    (d) => {
      d.connections[0].definitionRef = ref('qualification:connection/missing');
    },
    [...TRACE_A.slice(0, 4), 'readConnection:qualification:connection/missing@1'],
  );
});
scenario('L057', 'malformed trusted part envelope faults', () =>
  brokenBlueprint('readPart', beamRef(), () => ({ kind: 'ok', value: {}, extra: true }), firstPart),
);
scenario('L058', 'wrong successful part identity faults', () => {
  const f = catalogFixture();
  f.overrides.set(TRACE_A[0], () => f.actual.readPart(blockRef()));
  throws(() => bp(f, blueprintA()), BLUEPRINT_FAULT);
  equal(f.trace, firstPart);
  f.noForbidden();
});
scenario('L059', 'invalid successful material definition faults', () =>
  brokenBlueprint(
    'readMaterial',
    materialRef(),
    () => ({ kind: 'ok', value: { ref: materialRef(), densityKgPerM3: 0 } }),
    firstMaterial,
  ),
);
scenario('L060', 'contradictory successful connection faults', () =>
  brokenBlueprint(
    'readConnection',
    rigidRef(),
    () => ({
      kind: 'ok',
      value: {
        kind: 'connection',
        ref: ref('qualification:connection/other'),
        edgeKind: 'rigid',
        mountProfile: 'axialEnds',
      },
    }),
    TRACE_A,
  ),
);
scenario('L061', 'unexpected trusted rejection reason faults', () =>
  brokenBlueprint(
    'readPart',
    beamRef(),
    () => ({ kind: 'rejected', reason: 'capacity' }),
    firstPart,
  ),
);
scenario('L062', 'noncallable trusted lookup checked only after preflight', () => {
  const f = catalogFixture();
  f.propertyOverrides.set('readMaterial', false);
  const invalid = blueprintA();
  invalid.connections[0].b.localPartId = 99;
  reject(bp(f, invalid), 'invalidBlueprint');
  f.noAccess();
  throws(() => bp(f, blueprintA()), BLUEPRINT_FAULT);
  equal(f.trace, []);
  f.noForbidden();
});
scenario('L063', 'trusted Blueprint exception identity preserved', () => {
  const sentinel = new Error('test sentinel');
  brokenBlueprint(
    'readMaterial',
    materialRef(),
    () => {
      throw sentinel;
    },
    firstMaterial,
    sentinel,
  );
});
scenario('L064', 'narrow catalog access and no preflight effects', () => {
  const f = catalogFixture();
  const input = blueprintA();
  accepted(bp(f, input), expectedA());
  equal(f.trace, TRACE_A);
  f.noForbidden();
  equal(input, blueprintA());
  badBlueprint((d) => {
    d.parts[0].runtimeId = 1;
  });
});

scenario('L065', 'literal sandbox public configuration', () =>
  configGood(sandboxInput(), expectedSandbox()),
);
scenario('L066', 'literal arena public configuration', () =>
  configGood(arenaInput(), expectedArena(), TRACE_ARENA),
);
scenario('L067', 'explicit approved zero budget', () =>
  configGood(arenaInput(0), expectedArena(0), TRACE_ARENA),
);
scenario('L068', 'safe maximum approved budget', () =>
  configGood(arenaInput(MAX), expectedArena(MAX), TRACE_ARENA),
);
scenario('L069', 'empty approved entries read revision only', () => {
  const input = sandboxInput(),
    expected = expectedSandbox();
  input.allowedEntryRefs = [];
  expected.allowedEntryRefs = [];
  configGood(input, expected, ['revision']);
});
scenario('L070', 'sixteen entries exact sorted lookup sequence', () => {
  const input = sandboxInput(),
    expected = expectedSandbox();
  input.allowedEntryRefs = [...MAX_ENTRY_IDS].reverse().map((id) => ref(id));
  expected.allowedEntryRefs = MAX_ENTRY_IDS.map((id) => ref(id));
  configGood(
    input,
    expected,
    ['revision', ...MAX_ENTRY_IDS.map((id) => 'readEntry:' + id + '@1')],
    'maxEntries',
  );
});
scenario('L071', 'entry set order does not change semantics', () => {
  const value = configGood(sandboxInput(), expectedSandbox());
  configGood(expectedSandbox(), expectedSandbox());
  equal(value, expectedSandbox());
});
scenario('L072', 'public config immutable independent copies', () => {
  const input = expectedArena(),
    expected = expectedArena();
  const a = configGood(input, expected, TRACE_ARENA),
    b = configGood(input, expected, TRACE_ARENA);
  independent(a, input);
  independent(a, expected);
  independent(a, b);
  check(!Object.isFrozen(input) && !Object.isFrozen(expected), 'source frozen');
  input.compatibility.ruleRevision = 99;
  expected.allowedEntryRefs[0].revision = 99;
  equal(a, expectedArena());
});
scenario('L073', 'wrong config schema rejected', () =>
  badConfig((d) => {
    d.schemaVersion = 2;
  }),
);
scenario('L074', 'missing required config fields rejected', () => {
  for (const key of Object.keys(sandboxInput()))
    badConfig((d) => {
      delete d[key];
    });
});
scenario('L075', 'private configuration fields rejected', () => {
  for (const key of ['seed', 'history', 'nativeCheckpoint', 'publicConfigDigest'])
    badConfig((d) => {
      d[key] = 1;
    });
});
scenario('L076', 'unknown mode rejected', () =>
  badConfig((d) => {
    d.modeKind = 'other';
  }),
);
scenario('L077', 'wrong participant count rejected', () => {
  for (const n of [0, 1, 3, '2'])
    badConfig((d) => {
      d.participantCount = n;
    });
});
scenario('L078', 'mode and budget mismatched variants rejected', () => {
  badConfig((d) => {
    d.modeKind = 'battleArena';
  });
  badConfig((d) => {
    d.modeKind = 'sandbox';
  }, arenaInput());
});
scenario('L079', 'both budget variants exclude live spend and extras', () => {
  for (const make of [sandboxInput, arenaInput])
    for (const key of ['spentUnits', 'extra'])
      badConfig((d) => {
        d.constructionBudget[key] = 0;
      }, make());
});
scenario('L080', 'invalid budget numeric representations rejected', () => {
  for (const n of [-1, NaN, Infinity, -Infinity, -0, 0.5, MAX + 1])
    badConfig((d) => {
      d.constructionBudget.limitUnits = n;
    }, arenaInput());
});
scenario('L081', 'invalid compatibility revisions rejected', () => {
  for (const key of ['catalogRevision', 'ruleRevision', 'worldConfigRevision'])
    for (const n of [0, -1, 0.5, MAX + 1])
      badConfig((d) => {
        d.compatibility[key] = n;
      });
});
scenario('L082', 'nonboolean shared edit rejected', () =>
  badConfig((d) => {
    d.sharedEdit = 1;
  }),
);
scenario('L083', 'wrong entry reference role rejected', () =>
  badConfig((d) => {
    d.allowedEntryRefs[0] = blockRef();
  }),
);
scenario('L084', 'duplicate entry IDs with same or different revisions rejected', () => {
  badConfig((d) => {
    d.allowedEntryRefs.push(blockEntry());
  });
  badConfig((d) => {
    d.allowedEntryRefs.push(ref(blockEntry().id, 2));
  });
});
scenario('L085', 'seventeen entries rejected', () =>
  badConfig((d) => {
    d.allowedEntryRefs = Array.from({ length: 17 }, (_, i) => ref('qualification:entry/e' + i));
  }),
);
scenario('L086', 'sparse and extended entry arrays rejected', () => {
  badConfig((d) => {
    delete d.allowedEntryRefs[0];
  });
  badConfig((d) => {
    d.allowedEntryRefs.extra = 1;
  });
});
scenario('L087', 'configuration accessor symbol and hidden keys rejected', () => {
  let count;
  badConfig((d) => {
    count = accessorTrap(d.compatibility, 'ruleRevision');
  });
  equal(count(), 0);
  badConfig((d) => {
    d.constructionBudget[Symbol('extra')] = 1;
  });
  badConfig((d) => {
    Object.defineProperty(d.allowedEntryRefs[0], 'extra', { value: 1 });
  });
});
scenario('L088', 'invalid input never reflects trusted descriptor or catalog', () => {
  const expected = reflectionTrap(),
    catalog = reflectionTrap();
  reject(
    preparePublicConfiguration(catalog.value, expected.value, { schemaVersion: 1 }),
    'invalidConfiguration',
  );
  equal(expected.count(), 0);
  equal(catalog.count(), 0);
});
scenario('L089', 'valid incompatible tuple rejected without catalog access', () =>
  mismatch((d) => {
    d.compatibility.ruleRevision = 99;
  }),
);
scenario('L090', 'valid alternate mode and budget not silently accepted', () =>
  mismatch(() => {}, arenaInput()),
);
scenario('L091', 'different approved finite limit rejected', () =>
  mismatch(
    (d) => {
      d.constructionBudget.limitUnits = 2000;
    },
    arenaInput(),
    expectedArena(),
  ),
);
scenario('L092', 'different entry set rejected', () =>
  mismatch((d) => {
    d.allowedEntryRefs.pop();
  }),
);
scenario('L093', 'different entry revision rejected', () =>
  mismatch((d) => {
    d.allowedEntryRefs[0].revision = 2;
  }),
);
scenario('L094', 'different shared edit rejected', () =>
  mismatch((d) => {
    d.sharedEdit = true;
  }),
);
scenario('L095', 'malformed trusted expected descriptor faults before catalog', () => {
  const f = catalogFixture('base', 'config');
  throws(() => cfg(f, { schemaVersion: 1 }, sandboxInput()), CONFIG_FAULT);
  f.noAccess();
  f.noForbidden();
});
scenario('L096', 'valid mismatch leaves forbidden catalog untouched', () => {
  const trap = reflectionTrap(),
    input = sandboxInput();
  input.sharedEdit = true;
  reject(preparePublicConfiguration(trap.value, expectedSandbox(), input), 'invalidConfiguration');
  equal(trap.count(), 0);
});
scenario('L097', 'wrong trusted catalog revision faults', () =>
  configFault('unrelated', () => {}, ['revision']),
);
scenario('L098', 'noncallable approved entry reader faults', () =>
  configFault(
    'base',
    (f) => {
      f.propertyOverrides.set('readEntry', null);
    },
    ['revision'],
  ),
);
scenario('L099', 'missing approved actual entry faults', () =>
  configFault('missingEntry', () => {}, TRACE_SANDBOX.slice(0, 2)),
);
scenario('L100', 'stale approved actual entry faults', () =>
  configFault('staleEntry', () => {}, TRACE_SANDBOX.slice(0, 2)),
);
scenario('L101', 'wrong successful approved entry identity faults', () =>
  configFault(
    'base',
    (f) => {
      f.overrides.set(TRACE_SANDBOX[1], () => f.actual.readEntry(blockEntry()));
    },
    TRACE_SANDBOX.slice(0, 2),
  ),
);
scenario('L102', 'invalid entry target role and envelope fault', () => {
  configFault(
    'base',
    (f) => {
      f.overrides.set(TRACE_SANDBOX[1], () => ({
        kind: 'ok',
        value: { ref: beamEntry(), definitionRef: materialRef() },
      }));
    },
    TRACE_SANDBOX.slice(0, 2),
  );
  configFault(
    'base',
    (f) => {
      f.overrides.set(TRACE_SANDBOX[1], () => ({ ...f.actual.readEntry(beamEntry()), extra: 1 }));
    },
    TRACE_SANDBOX.slice(0, 2),
  );
});
scenario('L103', 'trusted configuration exception identity preserved', () => {
  const sentinel = new Error('config sentinel');
  configFault(
    'base',
    (f) => {
      f.overrides.set(TRACE_SANDBOX[1], () => {
        throw sentinel;
      });
    },
    TRACE_SANDBOX.slice(0, 2),
    sentinel,
  );
});
scenario('L104', 'configuration compact bound and narrow capability', () => {
  const f = catalogFixture('base', 'config');
  const value = accepted(cfg(f, expectedSandbox(), sandboxInput()), expectedSandbox());
  equal(f.trace, TRACE_SANDBOX);
  f.noForbidden();
  const json = JSON.stringify(value);
  check(
    json.length <= 4096 && [...json].every((c) => c.charCodeAt(0) <= 127),
    'configuration compact ASCII bound',
  );
  equal(Reflect.ownKeys(value).sort(), [
    'allowedEntryRefs',
    'compatibility',
    'constructionBudget',
    'modeKind',
    'participantCount',
    'schemaVersion',
    'sharedEdit',
  ]);
});

scenario('L105', 'arena win participant one', () =>
  modeGood((d) => {
    d.current = coherent(win());
  }, win()),
);
scenario('L106', 'arena win participant two', () =>
  modeGood((d) => {
    d.current = coherent(win(2));
  }, win(2)),
);
scenario('L107', 'arena draw exact', () =>
  modeGood((d) => {
    d.current = coherent(draw());
  }, draw()),
);
scenario('L108', 'sandbox committed completion tick zero', () =>
  modeGood((d) => {
    d.modeKind = 'sandbox';
    d.current = coherent(completed(), 0);
  }, completed()),
);
scenario('L109', 'single participant sandbox completion', () =>
  modeGood(
    (d) => {
      d.modeKind = 'sandbox';
      d.current = coherent(completed());
    },
    completed(),
    [2],
    2,
  ),
);
scenario('L110', 'none and unknown remains unknown', () => modeGood(() => {}, unknown()));
scenario('L111', 'coherent end explicit none yields no committed result', () =>
  modeGood((d) => {
    d.current = coherent();
  }, noCommitted()),
);
scenario('L112', 'unknown current preserves prior committed', () =>
  modeGood((d) => {
    d.prior = win();
  }, win()),
);
scenario('L113', 'identical committed evidence retained as copy', () => {
  const f = modeFixture();
  f.data.prior = win();
  f.data.current = coherent(win());
  const value = result(f);
  exactResult(value, win());
  independent(value, f.data.prior);
  independent(value, f.data.current.terminal);
  equal(f.trace, modeTrace());
  f.noForbidden();
});
scenario('L114', 'conflicting winner faults', () =>
  modeFault((d) => {
    d.prior = win();
    d.current = coherent(win(2));
  }),
);
scenario('L115', 'conflicting terminal kind faults', () =>
  modeFault((d) => {
    d.prior = win();
    d.current = coherent(draw());
  }),
);
scenario('L116', 'conflicting result tick faults', () =>
  modeFault((d) => {
    d.prior = win();
    d.current = coherent(win(1, 8));
  }),
);
scenario('L117', 'prior committed and coherent none conflict', () =>
  modeFault((d) => {
    d.prior = win();
    d.current = coherent();
  }),
);
scenario('L118', 'coherent boundary older than prior faults', () =>
  modeFault((d) => {
    d.prior = win();
    d.current = coherent(none(), 6);
  }),
);
scenario('L119', 'current result tick above boundary faults', () =>
  modeFault((d) => {
    d.current = coherent(win(), 6);
  }),
);
scenario('L120', 'maximum safe winner and tick retained', () =>
  modeGood(
    (d) => {
      d.current = coherent(win(MAX, MAX), MAX);
    },
    win(MAX, MAX),
    [1, MAX],
  ),
);
scenario('L121', 'invalid recipient before any source reflection', () => {
  const f = modeFixture(),
    trap = reflectionTrap();
  for (const actor of [0, -1, NaN, 1.5, '1'])
    exactResult(prepareScopedModeOutcome(f.roster, trap.value, actor), unknown());
  equal(trap.count(), 0);
});
scenario('L122', 'nonmember never touches source', () => {
  const f = modeFixture(),
    trap = reflectionTrap();
  exactResult(prepareScopedModeOutcome(f.roster, trap.value, 3), unknown());
  equal(trap.count(), 0);
});
function deniedMode(policy) {
  const f = modeFixture();
  f.data.policy = policy;
  for (const name of ['modeKind', 'prior:1', 'end:1']) f.forbiddenCalls.add(name);
  exactResult(result(f), unknown());
  equal(f.trace, ['allows:1']);
  f.noForbidden();
}
scenario('L123', 'false authorization denies all evidence access', () => deniedMode(false));
scenario('L124', 'undefined authorization denies all evidence access', () => deniedMode(undefined));
scenario('L125', 'malformed truthy authorization faults', () =>
  modeFault(
    (d) => {
      d.policy = 1;
    },
    ['allows:1'],
  ),
);
scenario('L126', 'policy exception identity preserved', () => {
  const sentinel = new Error('policy sentinel');
  modeFault(
    (_d, f) => {
      f.overrides.set('allows:1', () => {
        throw sentinel;
      });
    },
    ['allows:1'],
    [1, 2],
    sentinel,
  );
});
scenario('L127', 'invalid mode faults before prior read', () =>
  modeFault((d) => {
    d.modeKind = 'other';
  }, modePrefix),
);
scenario('L128', 'single member arena faults before prior read', () =>
  modeFault(() => {}, modePrefix, [1]),
);
scenario('L129', 'nonmember and invalid winner IDs fault', () => {
  for (const id of [3, 0, -1, 1.5, '1'])
    modeFault((d) => {
      d.prior = win(id);
    }, priorTrace);
});
scenario('L130', 'missing winner faults', () =>
  modeFault((d) => {
    d.prior = win();
    delete d.prior.result.winnerParticipantId;
  }, priorTrace),
);
scenario('L131', 'extra winner on draw faults', () =>
  modeFault((d) => {
    d.prior = draw();
    d.prior.result.winnerParticipantId = 1;
  }, priorTrace),
);
scenario('L132', 'sandbox win or draw faults', () => {
  for (const outcome of [win(), draw()])
    modeFault((d) => {
      d.modeKind = 'sandbox';
      d.prior = outcome;
    }, priorTrace);
});
scenario('L133', 'arena completed without winner faults', () =>
  modeFault((d) => {
    d.prior = completed();
  }, priorTrace),
);
scenario('L134', 'invalid result tick representations fault', () => {
  for (const tick of [-1, -0, NaN, Infinity, 1.5, MAX + 1])
    modeFault((d) => {
      d.prior = win(1, tick);
    }, priorTrace);
});
scenario('L135', 'invalid coherent boundary ticks fault', () => {
  for (const tick of [-1, -0, NaN, Infinity, 1.5, MAX + 1])
    modeFault((d) => {
      d.current = coherent(none(), tick);
    });
});
scenario('L136', 'malformed prior stops before current reader', () => {
  for (const prior of [undefined, { kind: 'unsupported' }, { kind: 'none', extra: 1 }])
    modeFault((d, f) => {
      d.prior = prior;
      f.forbiddenCalls.add('end:1');
    }, priorTrace);
});
scenario('L137', 'undefined current faults rather than unknown', () =>
  modeFault((d) => {
    d.current = undefined;
  }),
);
scenario('L138', 'malformed current native and command outcomes fault', () => {
  modeFault((d) => {
    d.current = { kind: 'unknown', nativeCheckpoint: {} };
  });
  modeFault((d) => {
    d.current = coherent({ kind: 'applied', completedTick: 7 });
  });
  modeFault((d) => {
    d.current = coherent(win());
    d.current.terminal.result.nativeHandle = 1;
  });
});
scenario('L139', 'evidence accessor symbol and hidden keys fault without getter', () => {
  let count;
  modeFault((d) => {
    d.prior = win();
    count = accessorTrap(d.prior.result, 'winnerParticipantId');
  }, priorTrace);
  equal(count(), 0);
  modeFault((d) => {
    d.current = coherent(win());
    count = accessorTrap(d.current, 'terminal');
  });
  equal(count(), 0);
  modeFault((d) => {
    d.prior[Symbol('extra')] = 1;
  }, priorTrace);
  modeFault((d) => {
    Object.defineProperty(d.current, 'hidden', { value: 1 });
  });
});
scenario('L140', 'prior reader exception identity preserved', () => {
  const sentinel = new Error('prior sentinel');
  modeFault(
    (_d, f) => {
      f.overrides.set('prior:1', () => {
        throw sentinel;
      });
    },
    priorTrace,
    [1, 2],
    sentinel,
  );
});
scenario('L141', 'current reader exception identity preserved', () => {
  const sentinel = new Error('current sentinel');
  modeFault(
    (_d, f) => {
      f.overrides.set('end:1', () => {
        throw sentinel;
      });
    },
    modeTrace(),
    [1, 2],
    sentinel,
  );
});
scenario('L142', 'mode copies immutable and source data unmodified', () => {
  const f = modeFixture();
  f.data.prior = win();
  f.data.current = coherent(win());
  const a = result(f),
    b = result(f);
  exactResult(a, win());
  exactResult(b, win());
  independent(a, b);
  independent(a, f.data.prior);
  independent(a, f.data.current.terminal);
  equal(f.data.prior, win());
  equal(f.data.current, coherent(win()));
  check(!Object.isFrozen(f.data.prior) && !Object.isFrozen(f.data.current), 'source frozen');
  f.data.prior.result.winnerParticipantId = 2;
  equal(a, win());
  equal(b, win());
  equal(f.trace, [...modeTrace(), ...modeTrace()]);
  f.noForbidden();
});
scenario('L143', 'recipient disclosure isolated without retained evidence mutation', () => {
  const f = modeFixture(),
    prior = win();
  f.perRecipient.set(1, { policy: true, prior, current: unknown() });
  f.perRecipient.set(2, { policy: false, prior, current: unknown() });
  f.forbiddenCalls.add('prior:2');
  f.forbiddenCalls.add('end:2');
  exactResult(result(f, 1), win());
  exactResult(result(f, 2), unknown());
  equal(prior, win());
  equal(f.trace, [...modeTrace(), 'allows:2']);
  f.noForbidden();
});
scenario('L144', 'exact mode source sequence and closed bounded output', () => {
  const f = modeFixture();
  f.data.current = coherent(win());
  const value = result(f);
  exactResult(value, win());
  equal(f.trace, modeTrace());
  f.noForbidden();
  equal(Reflect.ownKeys(value).sort(), ['kind', 'result', 'resultTick']);
  equal(Reflect.ownKeys(value.result).sort(), ['kind', 'winnerParticipantId']);
  const json = JSON.stringify(value);
  check(
    json.length <= 512 && [...json].every((c) => c.charCodeAt(0) <= 127),
    'mode output compact bound',
  );
  equal(f.data.current, coherent(win()));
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
