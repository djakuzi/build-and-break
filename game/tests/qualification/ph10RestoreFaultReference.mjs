// PH10 fixture-only observation oracle, not actual restore or fault injection.
// 8.11 PHY-A19/A20 and Game state/history; no native handles or SDK imports.
// Candidate and original ownership are distinct. Tokens are not public contracts.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const E = (op, id) => ({ op, id });
const old = ['old-world', 'old-body', 'old-joint'],
  fresh = ['new-world', 'new-body', 'new-joint'];
const prefix = [E('validate', 'compatible'), E('begin', 'private')];
const allocated = [...prefix, E('acquire', 'new-world'), E('acquire', 'new-body')];
const bound = [
  ...allocated,
  E('acquire', 'new-joint'),
  E('verify', 'association'),
  E('verify', 'continuation'),
];
const swapped = [...bound, E('swap', 'replacement')];
const success = [
  ...swapped,
  E('release', 'old-joint'),
  E('release', 'old-body'),
  E('release', 'old-world'),
  E('publish', 'replacement'),
  E('end', 'restored'),
];
const reject = [E('validate', 'incompatible'), E('end', 'rejected')];
const earlyFailure = [
  ...prefix,
  E('failure', 'isolated'),
  E('verify', 'original'),
  E('end', 'failed-clean'),
];
const allocationFailure = [
  ...allocated,
  E('failure', 'isolated'),
  E('release', 'new-body'),
  E('release', 'new-world'),
  E('verify', 'original'),
  E('end', 'failed-clean'),
];
const bindingFailure = [
  ...allocated,
  E('acquire', 'new-joint'),
  E('failure', 'isolated'),
  E('release', 'new-joint'),
  E('release', 'new-body'),
  E('release', 'new-world'),
  E('verify', 'original'),
  E('end', 'failed-clean'),
];
const uncertainFailure = [
  ...allocated,
  E('failure', 'uncertain'),
  E('fault', 'instance'),
  E('end', 'faulted'),
];
// A failure after the root swap must never be reported as a clean rejection.
// This specific fixture assumes uncertain integrity and stops without publication.
const retirementFailure = [
  ...swapped,
  E('release', 'old-joint'),
  E('failure', 'uncertain'),
  E('fault', 'instance'),
  E('end', 'faulted'),
];
const cases = freeze([
  {
    name: 'successful restore',
    trace: success,
    expected: {
      outcome: 'restored',
      root: 'replacement',
      live: fresh,
      publications: 1,
      faulted: false,
    },
  },
  {
    name: 'incompatible before allocation',
    trace: reject,
    expected: { outcome: 'rejected', root: 'original', live: old, publications: 0, faulted: false },
  },
  {
    name: 'failure before allocation',
    trace: earlyFailure,
    expected: {
      outcome: 'failed-clean',
      root: 'original',
      live: old,
      publications: 0,
      faulted: false,
    },
  },
  {
    name: 'candidate allocation failure',
    trace: allocationFailure,
    expected: {
      outcome: 'failed-clean',
      root: 'original',
      live: old,
      publications: 0,
      faulted: false,
    },
  },
  {
    name: 'candidate joint rebind failure',
    trace: bindingFailure,
    expected: {
      outcome: 'failed-clean',
      root: 'original',
      live: old,
      publications: 0,
      faulted: false,
    },
  },
  {
    name: 'unknown integrity during candidate creation',
    trace: uncertainFailure,
    expected: {
      outcome: 'faulted',
      root: 'original',
      live: [...old, 'new-world', 'new-body'],
      publications: 0,
      faulted: true,
    },
  },
  {
    name: 'unknown integrity after old retirement',
    trace: retirementFailure,
    expected: {
      outcome: 'faulted',
      root: 'replacement',
      live: ['old-world', 'old-body', ...fresh],
      publications: 0,
      faulted: true,
    },
  },
]);
const sameSet = (a, b) =>
  a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));
function inspectRestoreTrace(trace) {
  if (!Array.isArray(trace) || trace.length > 32) return null;
  let validated = null,
    begun = false,
    association = false,
    continuation = false,
    root = 'original',
    failed = null,
    originalVerified = false,
    faulted = false,
    publications = 0,
    outcome = null;
  const live = new Set(old),
    ever = new Set(old);
  for (const e of trace) {
    if (
      outcome ||
      !e ||
      Object.keys(e).length !== 2 ||
      typeof e.op !== 'string' ||
      typeof e.id !== 'string'
    )
      return null;
    const { op, id } = e;
    if (faulted && op !== 'end') return null;
    if (failed && !['release', 'verify', 'fault', 'end'].includes(op)) return null;
    switch (op) {
      case 'validate':
        if (validated !== null || !['compatible', 'incompatible'].includes(id)) return null;
        validated = id;
        break;
      case 'begin':
        if (validated !== 'compatible' || begun || id !== 'private') return null;
        begun = true;
        break;
      case 'acquire': {
        if (!begun || root !== 'original' || association || !fresh.includes(id) || ever.has(id))
          return null;
        const i = fresh.indexOf(id);
        if (i > 0 && !live.has(fresh[i - 1])) return null;
        live.add(id);
        ever.add(id);
        break;
      }
      case 'verify':
        if (id === 'association') {
          if (!begun || failed || association || !fresh.every((x) => live.has(x))) return null;
          association = true;
        } else if (id === 'continuation') {
          if (!association || failed || continuation) return null;
          continuation = true;
        } else if (id === 'original') {
          if (
            failed !== 'isolated' ||
            root !== 'original' ||
            originalVerified ||
            !sameSet([...live], old)
          )
            return null;
          originalVerified = true;
        } else return null;
        break;
      case 'swap':
        if (!continuation || failed || root !== 'original' || id !== 'replacement') return null;
        root = 'replacement';
        break;
      case 'release': {
        if (!live.has(id)) return null;
        const allowed =
          failed === 'isolated' && root === 'original'
            ? fresh
            : !failed && root === 'replacement'
              ? old
              : null;
        if (!allowed || !allowed.includes(id)) return null;
        const i = allowed.indexOf(id);
        if (allowed.slice(i + 1).some((x) => live.has(x))) return null;
        live.delete(id);
        break;
      }
      case 'failure':
        if (!begun || failed || publications || !['isolated', 'uncertain'].includes(id))
          return null;
        if (id === 'isolated' && (root !== 'original' || !old.every((x) => live.has(x))))
          return null;
        failed = id;
        break;
      case 'fault':
        if (failed !== 'uncertain' || id !== 'instance') return null;
        faulted = true;
        break;
      case 'publish':
        if (
          root !== 'replacement' ||
          failed ||
          publications ||
          id !== 'replacement' ||
          !sameSet([...live], fresh)
        )
          return null;
        publications++;
        break;
      case 'end':
        if (id === 'restored') {
          if (root !== 'replacement' || failed || publications !== 1 || !sameSet([...live], fresh))
            return null;
        } else if (id === 'rejected') {
          if (
            validated !== 'incompatible' ||
            begun ||
            root !== 'original' ||
            !sameSet([...live], old) ||
            publications
          )
            return null;
        } else if (id === 'failed-clean') {
          if (
            failed !== 'isolated' ||
            !originalVerified ||
            root !== 'original' ||
            publications ||
            !sameSet([...live], old)
          )
            return null;
        } else if (id === 'faulted') {
          if (!faulted || publications) return null;
        } else return null;
        outcome = id;
        break;
      default:
        return null;
    }
  }
  return outcome ? { outcome, root, live: [...live], publications, faulted } : null;
}
const matches = (a, b) =>
  a !== null &&
  sameSet(a.live, b.live) &&
  ['outcome', 'root', 'publications', 'faulted'].every((k) => a[k] === b[k]);
function verifyRestoreFaultReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  for (const c of cases) {
    const pre = JSON.stringify(c.trace);
    check(c.name, matches(inspectRestoreTrace(c.trace), c.expected));
    check(c.name + ':immutable observation', JSON.stringify(c.trace) === pre);
  }
  const bad = (name, t) => check('negative:' + name, inspectRestoreTrace(t) === null);
  const omit = (t, i) => t.filter((_, j) => j !== i);
  const insert = (t, i, e) => [...t.slice(0, i), e, ...t.slice(i)];
  bad('allocation after incompatible metadata', insert(reject, 1, E('acquire', 'new-world')));
  bad('candidate allocation before private boundary', omit(success, 1));
  bad('native token reuse', insert(success, 3, E('acquire', 'old-body')));
  bad('duplicate acquisition', insert(success, 3, E('acquire', 'new-world')));
  bad('missing parent resource', omit(success, 2));
  bad('missing joint association', omit(success, 5));
  bad('missing continuation verification', omit(success, 6));
  bad('retire original before swap', insert(success, 4, E('release', 'old-joint')));
  bad(
    'old body retired before dependent joint',
    success.map((e, i) => (i === 8 ? E('release', 'old-body') : e)),
  );
  bad('duplicate old release', insert(success, 9, E('release', 'old-joint')));
  bad('old resource leaked on success', omit(success, 10));
  bad('private candidate publication', insert(success, 5, E('publish', 'replacement')));
  bad('hidden step during restore', insert(success, 5, E('step', 'tick')));
  bad('duplicate publication', insert(success, 12, E('publish', 'replacement')));
  bad('candidate leak on isolated failure', omit(allocationFailure, 5));
  bad('unverified old state', omit(allocationFailure, 7));
  bad('candidate joint leak', omit(bindingFailure, 6));
  bad(
    'failure after swap labeled isolated',
    retirementFailure.map((e) => (e.op === 'failure' ? E('failure', 'isolated') : e)),
  );
  bad(
    'unknown integrity labeled clean rejection',
    uncertainFailure.map((e) => (e.op === 'end' ? E('end', 'failed-clean') : e)),
  );
  bad('fault omitted', omit(uncertainFailure, 5));
  bad('continue after fault', insert(uncertainFailure, 6, E('step', 'tick')));
  bad('publication after fault', insert(retirementFailure, 11, E('publish', 'replacement')));
  bad('truncated trace', success.slice(0, -1));
  bad('event after terminal', [...success, E('release', 'new-world')]);
  return results;
}
export { cases, inspectRestoreTrace, verifyRestoreFaultReference };
