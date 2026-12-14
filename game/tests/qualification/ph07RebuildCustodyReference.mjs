// PH07/PH10 reference preparation, not a native lifecycle implementation.
// 6.17.15–17 (ARCH-STRUCT15–17), section 9; roadmap 8.11 PHY-A15/A19.
// Logical observation boundaries only; no native SDK operation order is approved.
// Preconditions PH04, PH06, Q02 unchanged. Tokens and outcome labels fixture-local.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const initial = ['body-old', 'shape-old', 'joint-old', 'body-neighbor', 'joint-unrelated'];
const retired = ['joint-old', 'shape-old', 'body-old'];
const candidates = ['body-new', 'shape-new', 'joint-new'];
const retained = ['body-neighbor', 'joint-unrelated'];
const event = (op, id) => ({ op, id });
const E = event;
const success = [
  E('validate', 'accepted'),
  E('capture', 'old-state'),
  E('begin-private', 'rebuild'),
  E('acquire', 'body-new'),
  E('acquire', 'shape-new'),
  E('verify-candidate', 'descriptors'),
  E('retire', 'joint-old'),
  E('retire', 'shape-old'),
  E('retire', 'body-old'),
  E('acquire', 'joint-new'),
  E('verify-binding', 'all'),
  E('commit', 'graph-and-mapping'),
  E('refresh', 'queries'),
  E('validate-coherence', 'all'),
  E('end-private', 'rebuild'),
  E('publish', 'coherent'),
  E('step', 'next-tick'),
  E('end', 'success'),
];
const rejection = [E('validate', 'rejected'), E('end', 'rejected')];
const cleanFailure = [
  E('validate', 'accepted'),
  E('capture', 'old-state'),
  E('begin-private', 'rebuild'),
  E('acquire', 'body-new'),
  E('acquire', 'shape-new'),
  E('failure', 'isolated-acquisition'),
  E('release', 'shape-new'),
  E('release', 'body-new'),
  E('verify-old', 'unchanged'),
  E('end-private', 'rebuild'),
  E('end', 'technical-failure'),
];
const uncertainFailure = [
  E('validate', 'accepted'),
  E('capture', 'old-state'),
  E('begin-private', 'rebuild'),
  E('acquire', 'body-new'),
  E('acquire', 'shape-new'),
  E('verify-candidate', 'descriptors'),
  E('retire', 'joint-old'),
  E('failure', 'integrity-uncertain'),
  E('fault', 'instance'),
  E('end', 'faulted'),
];
// The fault fixture deliberately has unresolved resources. No invented cleanup
// or rollback: terminal ownership is handed to fault disposal, not safe reuse.
const cases = freeze([
  {
    name: 'success',
    trace: success,
    expected: {
      outcome: 'success',
      live: [...retained, ...candidates],
      private: false,
      faulted: false,
      published: 1,
      steps: 1,
    },
  },
  {
    name: 'rejection',
    trace: rejection,
    expected: {
      outcome: 'rejected',
      live: [...initial],
      private: false,
      faulted: false,
      published: 0,
      steps: 0,
    },
  },
  {
    name: 'clean failure',
    trace: cleanFailure,
    expected: {
      outcome: 'technical-failure',
      live: [...initial],
      private: false,
      faulted: false,
      published: 0,
      steps: 0,
    },
  },
  {
    name: 'uncertain failure',
    trace: uncertainFailure,
    expected: {
      outcome: 'faulted',
      live: ['body-old', 'shape-old', ...retained, 'body-new', 'shape-new'],
      private: true,
      faulted: true,
      published: 0,
      steps: 0,
    },
  },
]);
const sameSet = (a, b) =>
  a.length === b.length && new Set(a).size === a.length && a.every((v) => b.includes(v));
function inspectTrace(trace) {
  if (!Array.isArray(trace) || trace.length > 64) return null;
  let admitted = false,
    captured = false,
    privatePhase = false,
    descriptors = false,
    binding = false,
    committed = false,
    refreshed = false,
    coherent = false;
  let ended = false,
    faulted = false,
    failed = null,
    oldVerified = false,
    rejected = false,
    published = 0,
    steps = 0,
    outcome = null;
  const live = new Set(initial),
    ever = new Set(initial),
    removed = new Set();
  for (const e of trace) {
    if (
      ended ||
      !e ||
      Object.keys(e).length !== 2 ||
      typeof e.op !== 'string' ||
      typeof e.id !== 'string'
    )
      return null;
    const { op, id } = e;
    if (faulted && op !== 'end') return null;
    if (failed && !['release', 'verify-old', 'end-private', 'fault', 'end'].includes(op))
      return null;
    switch (op) {
      case 'validate':
        if (admitted || rejected || captured || !['accepted', 'rejected'].includes(id)) return null;
        admitted = id === 'accepted';
        rejected = !admitted;
        break;
      case 'capture':
        if (!admitted || captured || id !== 'old-state') return null;
        captured = true;
        break;
      case 'begin-private':
        if (!captured || privatePhase || committed || id !== 'rebuild') return null;
        privatePhase = true;
        break;
      case 'acquire':
        if (!privatePhase || committed || !candidates.includes(id) || ever.has(id)) return null;
        if (
          id === 'joint-new' &&
          (!live.has('body-new') || !live.has('shape-new') || live.has('joint-old'))
        )
          return null;
        live.add(id);
        ever.add(id);
        break;
      case 'verify-candidate':
        if (
          !privatePhase ||
          descriptors ||
          id !== 'descriptors' ||
          !live.has('body-new') ||
          !live.has('shape-new')
        )
          return null;
        descriptors = true;
        break;
      case 'retire':
        if (!privatePhase || !descriptors || committed || !retired.includes(id) || !live.has(id))
          return null;
        if (id === 'body-old' && (live.has('joint-old') || live.has('shape-old'))) return null;
        live.delete(id);
        removed.add(id);
        break;
      case 'verify-binding':
        if (
          !privatePhase ||
          binding ||
          id !== 'all' ||
          !sameSet([...live], [...retained, ...candidates])
        )
          return null;
        binding = true;
        break;
      case 'commit':
        if (!privatePhase || !binding || committed || id !== 'graph-and-mapping') return null;
        committed = true;
        break;
      case 'refresh':
        if (!privatePhase || !committed || refreshed || id !== 'queries') return null;
        refreshed = true;
        break;
      case 'validate-coherence':
        if (!privatePhase || !refreshed || coherent || id !== 'all') return null;
        coherent = true;
        break;
      case 'failure':
        if (
          !privatePhase ||
          failed ||
          !['isolated-acquisition', 'integrity-uncertain'].includes(id)
        )
          return null;
        if (id === 'isolated-acquisition' && (removed.size !== 0 || committed)) return null;
        failed = id;
        break;
      case 'release':
        if (
          !privatePhase ||
          failed !== 'isolated-acquisition' ||
          !candidates.includes(id) ||
          !live.has(id)
        )
          return null;
        if (id === 'body-new' && (live.has('joint-new') || live.has('shape-new'))) return null;
        live.delete(id);
        break;
      case 'verify-old':
        if (
          failed !== 'isolated-acquisition' ||
          oldVerified ||
          id !== 'unchanged' ||
          !sameSet([...live], initial)
        )
          return null;
        oldVerified = true;
        break;
      case 'fault':
        if (failed !== 'integrity-uncertain' || id !== 'instance' || !privatePhase) return null;
        faulted = true;
        break;
      case 'end-private':
        if (
          !privatePhase ||
          id !== 'rebuild' ||
          !(failed === 'isolated-acquisition' ? oldVerified : !failed && coherent)
        )
          return null;
        privatePhase = false;
        break;
      case 'publish':
        if (privatePhase || failed || !coherent || published || id !== 'coherent') return null;
        published++;
        break;
      case 'step':
        if (privatePhase || failed || !coherent || published !== 1 || steps || id !== 'next-tick')
          return null;
        steps++;
        break;
      case 'end':
        if (
          id === 'success' &&
          (!coherent || privatePhase || published !== 1 || steps !== 1 || failed)
        )
          return null;
        else if (id === 'rejected' && (!rejected || !sameSet([...live], initial) || privatePhase))
          return null;
        else if (
          id === 'technical-failure' &&
          (!oldVerified || privatePhase || failed !== 'isolated-acquisition')
        )
          return null;
        else if (id === 'faulted' && !faulted) return null;
        else if (!['success', 'rejected', 'technical-failure', 'faulted'].includes(id)) return null;
        outcome = id;
        ended = true;
        break;
      default:
        return null;
    }
  }
  return ended
    ? { outcome, live: [...live], private: privatePhase, faulted, published, steps }
    : null;
}
const matches = (actual, expected) =>
  actual !== null &&
  sameSet(actual.live, expected.live) &&
  ['outcome', 'private', 'faulted', 'published', 'steps'].every((k) => actual[k] === expected[k]);
function verifyRebuildReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const c of cases) {
    const pre = JSON.stringify(c.trace);
    check(c.name, matches(inspectTrace(c.trace), c.expected));
    check(c.name + ':immutable trace', pre === JSON.stringify(c.trace));
  }
  const bad = (name, trace) => check('negative:' + name, inspectTrace(trace) === null);
  const omit = (t, op, id) => t.filter((e) => !(e.op === op && e.id === id));
  const insert = (t, i, e) => [...t.slice(0, i), e, ...t.slice(i)];
  bad('retire before candidate proof', omit(success, 'verify-candidate', 'descriptors'));
  bad('missing old joint retirement', omit(success, 'retire', 'joint-old'));
  bad('missing old shape retirement', omit(success, 'retire', 'shape-old'));
  bad('retire unaffected body', insert(success, 7, E('retire', 'body-neighbor')));
  bad('retire unrelated joint', insert(success, 7, E('retire', 'joint-unrelated')));
  bad('duplicate candidate token', insert(success, 5, E('acquire', 'body-new')));
  bad('duplicate retirement', insert(success, 7, E('retire', 'joint-old')));
  bad('reuse old token', insert(success, 5, E('acquire', 'body-old')));
  bad('commit without binding proof', omit(success, 'verify-binding', 'all'));
  bad('publish before query refresh', omit(success, 'refresh', 'queries'));
  bad('publish before coherence', omit(success, 'validate-coherence', 'all'));
  bad('publish while private', omit(success, 'end-private', 'rebuild'));
  bad('hidden step', insert(success, 4, E('step', 'next-tick')));
  bad('hidden query', insert(success, 4, E('query', 'external')));
  bad('duplicate publication', insert(success, 16, E('publish', 'coherent')));
  bad('mutation after rejection', insert(rejection, 1, E('acquire', 'body-new')));
  bad('isolated cleanup leak', omit(cleanFailure, 'release', 'shape-new'));
  bad('unverified old state', omit(cleanFailure, 'verify-old', 'unchanged'));
  bad('duplicate release', insert(cleanFailure, 7, E('release', 'shape-new')));
  bad(
    'uncertain failure called isolated',
    uncertainFailure.map((e) => (e.op === 'failure' ? E('failure', 'isolated-acquisition') : e)),
  );
  bad('continue after fault', insert(uncertainFailure, 9, E('step', 'next-tick')));
  bad('publish after fault', insert(uncertainFailure, 9, E('publish', 'coherent')));
  bad('fault omitted', omit(uncertainFailure, 'fault', 'instance'));
  bad('truncated trace', success.slice(0, -1));
  bad('unexpected event after terminal', insert(success, success.length, E('step', 'next-tick')));
  return results;
}
export { cases, inspectTrace, verifyRebuildReference };
