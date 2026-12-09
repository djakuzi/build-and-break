// DC04 qualification only: literal independent owner facts and pure fixture operations.
import { createCatalog } from '../../src/definitions/catalog/createCatalog.ts';
import { resolveModePermission } from '../../src/modes/rules/resolveModePermission.ts';
import { createParticipantRegistry } from '../../src/participants/participant/participantRegistry.ts';
import { evaluatePermission } from '../../src/participants/permissions/evaluatePermission.ts';
import {
  createControlState,
  transitionControlBinding,
} from '../../src/participants/control/controlRegistry.ts';
import { createCandidateExecution } from '../../src/game/createCandidateExecution.ts';

export const MAX = 9007199254740991;
export function check(value, label) {
  if (!value) throw new Error(label);
}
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
export const encode = (value) => JSON.stringify(canonical(value));
export function equal(actual, expected, label = 'exact value') {
  check(encode(actual) === encode(expected), label + ': ' + encode(actual));
}
export function frozen(value) {
  return (
    value === null ||
    typeof value !== 'object' ||
    (Object.isFrozen(value) && Object.values(value).every(frozen))
  );
}
export function freeze(value) {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
export function ok(result) {
  check(result.kind === 'ok', 'expected ok: ' + encode(result));
  return result.value;
}
export function reject(result, reason) {
  equal(result, { kind: 'rejected', reason }, 'exact rejection');
  check(frozen(result), 'mutable rejection');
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
export function trap() {
  let reads = 0;
  const fail = () => {
    reads++;
    throw new Error('unexpected input reflection');
  };
  return {
    input: new Proxy({}, { ownKeys: fail, getPrototypeOf: fail, get: fail }),
    verify: () => check(reads === 0, 'input was inspected'),
  };
}

export const ref = (role, key, revision = 1) => ({
  id: 'qualification:' + role + '/' + key,
  revision,
});
const materialRef = () => ref('material', 'test-solid');
const catalogInput = () => ({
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
export const pose = () => ({
  positionMeters: { x: 0, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0, w: 1 },
});
const construction = (kind, participantId, payload) => ({
  kind,
  participantId,
  ruleRevision: 1,
  payload,
});
export const create = (actor = 1) =>
  construction('create', actor, {
    entryRef: ref('entry', 'block'),
    configuration: {},
    worldFromPart: pose(),
  });
export const reconfigure = (actor = 1) =>
  construction('reconfigure', actor, {
    partId: 11,
    expectedConfigRevision: 2,
    configuration: { lengthMeters: 3 },
  });
export const connect = (actor = 1) =>
  construction('connect', actor, {
    entryRef: ref('entry', 'rigid'),
    a: { partId: 11, mountKey: 'plusX', expectedConfigRevision: 2 },
    b: { partId: 12, mountKey: 'minusX', expectedConfigRevision: 2 },
  });
export const disconnect = (actor = 1) =>
  construction('disconnect', actor, { connectionId: 31, expectedConnectionRevision: 1 });
export const remove = (actor = 1, partId = 11) =>
  construction('remove', actor, { partId, expectedConfigRevision: 2 });
export const coast = () => ({ kind: 'drive', mode: 'coast' });
export const drive = () => ({ kind: 'drive', mode: 'drive', throttle: 1, steer: 0 });
const binding = (actor) => ({
  targetId: 21,
  interfaceKey: actor === 1 ? 'driveA' : 'driveB',
  expectedInterfaceRevision: 2,
  expectedBindingRevision: 2,
});
export const held = (actor = 1, level = drive()) => ({
  kind: 'setHeldLevel',
  participantId: actor,
  payload: { ...binding(actor), level },
});
export const neutral = (actor = 1) => ({
  kind: 'neutralizeHeld',
  participantId: actor,
  payload: binding(actor),
});
const part = (partId, ownerId, key = 'beam', revision = 2) => ({
  partId,
  ownerId,
  definitionRef: ref('part', key, revision),
  configRevision: 2,
  configuration: key === 'beam' ? { lengthMeters: 2 } : {},
});
const edge = () => ({
  connectionId: 31,
  revision: 1,
  edgeKind: 'rigid',
  definitionRef: ref('connection', 'rigid'),
  aPartId: 11,
  bPartId: 12,
  aMount: 'plusX',
  bMount: 'minusX',
});
export const roster = (ids = [1, 2]) => ok(createParticipantRegistry(ids));
const fact = (participantId, targetId, interfaceKey, interfaceRevision) => ({
  participantId,
  targetId,
  interfaceKey,
  interfaceRevision,
  eligible: true,
});

function assertConstruction(state) {
  check(
    frozen(state) && Array.isArray(state.parts) && Array.isArray(state.edges),
    'mutable fixture construction',
  );
  equal(Object.keys(state).sort(), ['edges', 'nextPartId', 'parts'], 'fixture state keys');
  check(Number.isSafeInteger(state.nextPartId) && state.nextPartId >= 41, 'fixture allocator');
  check(new Set(state.parts.map((p) => p.partId)).size === state.parts.length, 'duplicate part');
  check(
    new Set(state.edges.map((e) => e.connectionId)).size === state.edges.length,
    'duplicate edge',
  );
  for (const e of state.edges)
    check(
      state.parts.some((p) => p.partId === e.aPartId) &&
        state.parts.some((p) => p.partId === e.bPartId),
      'dangling edge',
    );
}

// This is deliberately not a gameplay Construction implementation.
function applyFixture(state, command) {
  const p = command.payload;
  let next;
  switch (command.kind) {
    case 'create': {
      const beam = p.entryRef.id === 'qualification:entry/beam';
      const created = {
        ...part(state.nextPartId, command.participantId, beam ? 'beam' : 'block', beam ? 2 : 1),
        configRevision: 1,
        configuration: p.configuration,
      };
      next = { ...state, nextPartId: state.nextPartId + 1, parts: [...state.parts, created] };
      break;
    }
    case 'reconfigure':
      next = {
        ...state,
        parts: state.parts.map((item) =>
          item.partId === p.partId
            ? { ...item, configuration: p.configuration, configRevision: item.configRevision + 1 }
            : item,
        ),
      };
      break;
    case 'connect':
      next = {
        ...state,
        edges: [
          ...state.edges,
          {
            ...edge(),
            aPartId: p.a.partId,
            bPartId: p.b.partId,
            aMount: p.a.mountKey,
            bMount: p.b.mountKey,
          },
        ],
      };
      break;
    case 'disconnect':
      next = { ...state, edges: state.edges.filter((e) => e.connectionId !== p.connectionId) };
      break;
    case 'remove':
      next = { ...state, parts: state.parts.filter((item) => item.partId !== p.partId) };
      break;
    default:
      throw new Error('unexpected fixture command');
  }
  return freeze({ kind: 'appliedCandidate', value: next });
}

export function fixture(options = {}) {
  const r = roster(options.ids);
  const c = ok(createCatalog(catalogInput()));
  const m = ok(
    resolveModePermission(c, {
      revision: 1,
      phase: options.closed ? 'closed' : 'active',
      sharedEdit: options.sharedEdit !== false,
      allowedActions: ['create', 'reconfigure', 'connect', 'disconnect', 'remove'],
      allowedEntries: [ref('entry', 'block'), ref('entry', 'beam'), ref('entry', 'rigid')],
    }),
  );
  const first = r.participantIds[0],
    second = r.participantIds[1] ?? first;
  const parts = [part(11, first), part(12, first), part(21, second, 'block', 1)];
  const initialConstruction = freeze({
    parts: options.parts ?? parts,
    edges: options.edge ? [edge()] : [],
    nextPartId: 41,
  });
  const facts = freeze([
    fact(1, 21, 'driveA', 2),
    fact(2, 21, 'driveB', 2),
    fact(1, 11, 'locomotion', 1),
    fact(1, 22, 'driveA', 1),
  ]);
  const trace = [];
  const hooks = {};
  let phase = 'admission';
  const eligibility = (actor, target, key) =>
    facts.find((f) => f.participantId === actor && f.targetId === target && f.interfaceKey === key);
  let control = createControlState(r);
  for (const actor of r.participantIds)
    control = ok(
      transitionControlBinding(r, control, eligibility, {
        kind: 'grant',
        participantId: actor,
        ...binding(actor),
        expectedBindingRevision: 1,
      }),
    );
  const initial = freeze({ construction: initialConstruction, control });
  const ports = {
    assertConstruction,
    readConstruction(state) {
      trace.push(['sources']);
      hooks.read?.();
      const permissions = {
        roster: r,
        mode: m,
        catalog: c,
        readPart(id) {
          trace.push(['permissionPart', id]);
          const p = state.parts.find((item) => item.partId === id);
          if (!p) return undefined;
          const { partId, ownerId, definitionRef, configRevision } = p;
          return { partId, ownerId, definitionRef, configRevision };
        },
        readConnection(id) {
          trace.push(['permissionEdge', id]);
          const e = state.edges.find((item) => item.connectionId === id);
          if (!e) return undefined;
          const { connectionId, revision, edgeKind, definitionRef, aPartId, bPartId } = e;
          return { connectionId, revision, edgeKind, definitionRef, aPartId, bPartId };
        },
      };
      return {
        catalog: c,
        evaluatePermission(query) {
          trace.push(['permission', query.kind, query.participantId]);
          return evaluatePermission(permissions, query);
        },
        readConstructionPart(id) {
          trace.push(['constructionPart', id]);
          const p = state.parts.find((item) => item.partId === id);
          if (!p) return undefined;
          const occupiedMountKeys = [];
          for (const e of state.edges) {
            if (e.aPartId === id) occupiedMountKeys.push(e.aMount);
            if (e.bPartId === id) occupiedMountKeys.push(e.bMount);
          }
          return {
            partId: id,
            definitionRef: p.definitionRef,
            configRevision: p.configRevision,
            configuration: p.configuration,
            occupiedMountKeys,
            incidentConnectionCount: occupiedMountKeys.length,
          };
        },
      };
    },
    readEligibility(state, actor, target, key) {
      trace.push(['eligibility', actor, target, key]);
      return hooks.eligibility
        ? hooks.eligibility(state, actor, target, key)
        : eligibility(actor, target, key);
    },
    beforeBatch(state, tick) {
      phase = 'event';
      trace.push(['before', tick]);
      return hooks.before ? hooks.before(state, tick) : state;
    },
    applyConstruction(state, command) {
      trace.push(['apply', command.kind, command.participantId]);
      return hooks.apply ? hooks.apply(state, command, applyFixture) : applyFixture(state, command);
    },
    afterBatch(state, tick) {
      phase = 'boundary';
      trace.push(['after', tick]);
      return hooks.after ? hooks.after(state, tick) : state;
    },
    allowOwnResult(state, actor, kind) {
      trace.push(['resultScope', actor, kind]);
      return hooks.resultScope ? hooks.resultScope(state, actor, kind) : true;
    },
    allowOwnHeld(state, event) {
      trace.push(['heldScope', phase, event.participantId, event.correlationId]);
      return hooks.heldScope ? hooks.heldScope(phase, state, event) : true;
    },
  };
  const game = createCandidateExecution(r, initial, ports);
  const token = (actor = first) => game.issueContext(actor);
  function admit(command) {
    const before = game.inspect();
    const result = game.admitCommand(token(command.participantId), command);
    if (result.kind === 'accepted') {
      const after = game.inspect();
      check(
        after.owner === before.owner && after.root !== before.root,
        'admission mutated owner or omitted root',
      );
      check(after.root.completedTick === before.root.completedTick, 'admission advanced tick');
      check(frozen(result) && frozen(after.root), 'mutable admission');
      for (let i = 0; i < before.root.pending.length; i++)
        check(after.root.pending[i] === before.root.pending[i], 'changed previous entry');
    }
    return result;
  }
  function accept(command, correlationId, earliestEligibleTick = 1) {
    equal(
      admit(command),
      { kind: 'accepted', correlationId, earliestEligibleTick },
      'admission receipt',
    );
  }
  function deny(command, reason) {
    const before = game.inspect();
    reject(admit(command), reason);
    unchanged(before);
  }
  function unchanged(before) {
    const after = game.inspect();
    check(after.root === before.root && after.owner === before.owner, 'published state changed');
    equal(after.delivery, before.delivery, 'delivery changed');
  }
  function listen(actor = first, listener) {
    const batches = [];
    const result = game.subscribeParticipantEvents(
      token(actor),
      listener ?? ((batch) => batches.push(batch)),
    );
    check(result.kind === 'subscribed' && frozen(result), 'subscription failed');
    return { batches, unsubscribe: result.unsubscribe };
  }
  function step(tick = 1) {
    equal(game.step(), { kind: 'completed', completedTick: tick }, 'step receipt');
    check(
      game.inspect().root.completedTick === tick && game.inspect().root.pending.length === 0,
      'commit state',
    );
  }
  function revoke(state, actor = first) {
    const slot = state.control.find((item) => item.participantId === actor);
    const next = ok(
      transitionControlBinding(r, state.control, eligibility, {
        kind: 'revoke',
        participantId: actor,
        expectedBindingRevision: slot.bindingRevision,
      }),
    );
    return freeze({ construction: state.construction, control: next });
  }
  trace.length = 0;
  return {
    r,
    initial,
    ports,
    trace,
    hooks,
    game,
    token,
    admit,
    accept,
    deny,
    unchanged,
    listen,
    step,
    revoke,
  };
}
