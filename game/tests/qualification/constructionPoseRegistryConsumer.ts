import { createCatalog } from '../../src/definitions/catalog/createCatalog';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission';
import { createResourceAccountRegistry } from '../../src/modes/resources/account/resourceAccountRegistry';
import { validateResourceCostSchedule } from '../../src/modes/resources/cost/resolveOperationCost';
import { createConstructionPoseDraft } from '../../src/construction/operations/createConstructionPoseDraft';
import type { iConstructionPoseDraft } from '../../src/construction/operations/createConstructionPoseDraft';

const ref = (role: string, key: string, revision = 1) => ({
  id: 'qualification:' + role + '/' + key,
  revision,
});
const materialRef = ref('material', 'test-solid');
const v = (x = 0, y = 0, z = 0) => ({ x, y, z });
const q = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w });
const I = q();
const at = (positionMeters = v(), rotation = I) => ({ positionMeters, rotation });
const command = (kind: string, payload: unknown) => ({
  kind,
  participantId: 1,
  ruleRevision: 1,
  payload,
});
const create = (key: string) =>
  command('create', { entryRef: ref('entry', key), configuration: {}, worldFromPart: at() });
function check(value: boolean, label: string): asserts value {
  if (!value) throw Error(label);
}
function equal(a: unknown, b: unknown): void {
  check(
    JSON.stringify(a) === JSON.stringify(b),
    'expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a),
  );
}
function ok<T>(
  result: { readonly kind: 'ok'; readonly value: T } | { readonly kind: 'rejected' },
): T {
  if (result.kind !== 'ok') throw Error('fixture rejected ' + JSON.stringify(result));
  return result.value;
}
function rejects(run: () => unknown): void {
  let rejected = false;
  try {
    run();
  } catch {
    rejected = true;
  }
  check(rejected, 'expected rejection');
}
function fixture() {
  const catalog = ok(
    createCatalog({
      revision: 1,
      materials: [{ ref: materialRef, densityKgPerM3: 1000 }],
      parts: [
        {
          kind: 'part',
          ref: ref('part', 'block'),
          geometry: { kind: 'fixedCuboid', lengthMeters: 1, widthMeters: 1, heightMeters: 1 },
          materialRef,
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
          materialRef,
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
      entries: ['block', 'beam', 'rigid'].map((key) => ({
        ref: ref('entry', key),
        definitionRef: ref(key === 'rigid' ? 'connection' : 'part', key, key === 'beam' ? 2 : 1),
      })),
    }),
  );
  const roster = ok(createParticipantRegistry([1, 2]));
  const mode = ok(
    resolveModePermission(catalog, {
      revision: 1,
      phase: 'active',
      sharedEdit: false,
      allowedActions: ['create', 'reconfigure', 'connect', 'disconnect', 'remove'],
      allowedEntries: ['block', 'beam', 'rigid'].map((key) => ref('entry', key)),
    }),
  );
  const accounts = ok(
    createResourceAccountRegistry(
      [1, 2],
      [1, 2].map((participantId) => ({
        participantId,
        revision: 1,
        policy: { kind: 'finiteConstructionBudget', limitUnits: 100, spentUnits: 0 },
      })),
    ),
  );
  const schedule = ok(
    validateResourceCostSchedule({
      revision: 1,
      blockUnits: 5,
      beamUnitsPerMeter: 3,
      rigidConnectionUnits: 2,
    }),
  );

  return {
    draft: createConstructionPoseDraft({ roster, catalog, mode, schedule, accounts }),
    catalog,
  };
}

function apply(f: ReturnType<typeof fixture>, state: iConstructionPoseDraft, input: unknown) {
  const result = f.draft.prepare(state, input);
  check(result.kind === 'prepared', 'prepare rejected');
  return result.state;
}

export async function runConstructionPoseRegistry() {
  const cases: { id: string; name: string; pass: boolean }[] = [];
  const failures: { id: string; message: string }[] = [];
  function test(id: string, name: string, run: () => void) {
    try {
      run();
      cases.push({ id, name, pass: true });
    } catch (error) {
      cases.push({ id, name, pass: false });
      failures.push({ id, message: String(error) });
    }
  }
  test('P01', 'empty initial state', () => {
    const f = fixture();
    equal(f.draft.initial.poses, []);
    equal(f.draft.initial.semantic.parts, []);
  });
  test('P02', 'authored pose retained and frozen', () => {
    const f = fixture();
    const pose = at(v(3, 4));
    const next = apply(
      f,
      f.draft.initial,
      command('create', {
        entryRef: ref('entry', 'block'),
        configuration: {},
        worldFromPart: pose,
      }),
    );
    pose.positionMeters.x = 9;
    equal(next.poses, [{ partId: 1, pose: at(v(3, 4)) }]);
    check(Object.isFrozen(next.poses[0]?.pose.positionMeters), 'mutable position');
  });
  test('P03', 'alternative states independent', () => {
    const f = fixture();
    const a = apply(f, f.draft.initial, create('block'));
    const b = apply(
      f,
      f.draft.initial,
      command('create', {
        entryRef: ref('entry', 'block'),
        configuration: {},
        worldFromPart: at(v(2)),
      }),
    );
    equal(a.poses[0]?.partId, b.poses[0]?.partId);
    equal(a.poses[0]?.pose, at());
    equal(b.poses[0]?.pose, at(v(2)));
  });
  test('P04', 'reconfigure retains pose identity', () => {
    const f = fixture();
    const a = apply(f, f.draft.initial, create('beam'));
    const b = apply(
      f,
      a,
      command('reconfigure', {
        partId: 1,
        expectedConfigRevision: 1,
        configuration: { lengthMeters: 3 },
      }),
    );
    check(a.poses === b.poses, 'pose identity changed');
    equal(b.semantic.parts[0]?.configRevision, 2);
  });
  test('P05', 'remove retires pose without changing old state', () => {
    const f = fixture();
    const a = apply(f, f.draft.initial, create('block'));
    const b = apply(f, a, command('remove', { partId: 1, expectedConfigRevision: 1 }));
    equal(b.poses, []);
    equal(a.poses.length, 1);
  });
  test('P06', 'foreign and fabricated states rejected', () => {
    const f = fixture();
    rejects(() => f.draft.assertState(fixture().draft.initial));
    rejects(() => f.draft.assertState({ ...f.draft.initial }));
  });
  return { status: failures.length === 0 ? 'PASS' : 'FAIL', cases, failures, ownedRemaining: 0 };
}
