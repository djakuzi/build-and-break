// F04.1: canonical project-relative owner policy, not a resolver.
// Source: 6.3 §§5–8, 7.50 transport restriction; narrower leaf rules follow.
import { isBuiltin } from 'node:module';
import { posix } from 'node:path';
import {
  privateSource,
  privateDeclaration,
  privateConsumer,
  publicPhysicsConsumer,
  sdkName,
} from './private-rapier.mjs';

const top = {
  bootstrap: ['app', 'match', 'presentation', 'core', 'game', 'config', 'assets'],
  app: ['match', 'core', 'game', 'config', 'assets'],
  match: ['game', 'presentation', 'core', 'config'],
  presentation: ['core', 'config', 'assets', 'game'],
  core: [],
  game: ['engine'],
  engine: [],
  config: [],
  assets: [],
};
const layers = {
  root: ['setup', 'router', 'view', 'providers', 'layouts', 'overlay', 'shared'],
  setup: ['overlay', 'features', 'stores', 'domain', 'shared'],
  router: ['view'],
  view: ['layouts', 'overlay', 'features', 'stores', 'domain', 'shared'],
  providers: ['overlay', 'features', 'stores', 'domain', 'shared'],
  layouts: ['stores', 'shared'],
  overlay: ['stores', 'domain', 'shared'],
  features: ['stores', 'domain', 'shared'],
  stores: ['domain', 'shared'],
  domain: [],
  shared: [],
};
const appExternal = {
  root: ['core', 'config', 'assets'],
  setup: ['match', 'core', 'config'],
  router: ['core', 'config'],
  view: ['core', 'match', 'config', 'assets'],
  providers: ['core', 'match', 'config', 'assets'],
  layouts: ['core', 'config', 'assets'],
  overlay: ['core', 'config', 'assets'],
  features: ['match', 'core', 'game', 'config', 'assets'],
  stores: ['core', 'match', 'game', 'config'],
  domain: ['core', 'game', 'config'],
  shared: ['core', 'config', 'assets'],
};
const sharedLayers = {
  atoms: [],
  effects: [],
  elements: ['atoms'],
  interaction: ['atoms', 'effects', 'elements'],
  ui: ['atoms', 'effects', 'elements', 'interaction'],
  widgets: ['atoms', 'effects', 'elements', 'interaction', 'ui'],
};
const known = (obj, key) => Object.hasOwn(obj, key);
const has = (obj, key, value) => known(obj, key) && obj[key].includes(value);
const allow = () => ({ allowed: true, code: 'ALLOW' });
const deny = (code) => ({ allowed: false, code });
const canonical = (p) =>
  typeof p === 'string' &&
  p.length > 0 &&
  !p.includes('\\') &&
  !p.includes('\0') &&
  !posix.isAbsolute(p) &&
  !p.split('/').some((s) => !s || s === '.' || s === '..') &&
  posix.normalize(p) === p;
const nonproduction = (parts) =>
  parts.some((s) =>
    [
      'tests',
      'test',
      'fixtures',
      '__tests__',
      '__fixtures__',
      '__mocks__',
      'node_modules',
    ].includes(s),
  ) || /\.(?:test|spec)\.[^.]+$/.test(parts.at(-1));

export function classify(path) {
  if (!canonical(path)) return { owner: 'unknown', path };
  const parts = path.split('/');
  if (nonproduction(parts)) return { owner: 'nonproduction', path };
  if (['engine', 'game'].includes(parts[0]) && parts[1] === 'src' && parts.length > 2)
    return { owner: parts[0], path, relative: parts.slice(2) };
  if (parts.slice(0, 3).join('/') !== 'apps/client/src') return { owner: 'nonproduction', path };
  const rel = parts.slice(3);
  if (rel.length === 1 && rel[0] === 'main.ts') return { owner: 'bootstrap', path, relative: rel };
  if (rel.length === 1 && rel[0] === 'App.vue')
    return { owner: 'app', layer: 'root', path, relative: rel };
  if (
    !['app', 'match', 'presentation', 'core', 'config', 'assets'].includes(rel[0]) ||
    rel.length < 2
  )
    return { owner: 'unknown', path };
  if (rel[0] !== 'app') return { owner: rel[0], path, relative: rel.slice(1) };
  if (!known(layers, rel[1]) || rel[1] === 'root') return { owner: 'unknown', path };
  return {
    owner: 'app',
    layer: rel[1],
    feature: rel[1] === 'features' ? rel[2] : null,
    path,
    relative: rel.slice(2),
  };
}

const publicEntry = (target) =>
  target.owner === 'engine' || target.owner === 'game'
    ? target.path === target.owner + '/src/index.ts'
    : target.path === 'apps/client/src/' + target.owner + '/index.ts';
const isTool = (x) =>
  x.owner === 'core' && x.relative?.[0] === 'platform' && x.relative?.[1] === 'tool';
const isRuntime = (x) =>
  x.owner === 'core' && x.relative?.[0] === 'platform' && x.relative?.[1] === 'runtime';
const sharedGroup = (x) =>
  x.layer === 'shared' && x.relative[0] === 'components'
    ? x.relative.slice(1, 3)
    : x.layer === 'shared' && known(sharedLayers, x.relative[0])
      ? x.relative.slice(0, 2)
      : [];
const pureShared = (x) =>
  x.relative.some((p) => ['types', 'lib', 'utils', 'contracts'].includes(p)) &&
  !/\.vue$/.test(x.path);

export function checkProjectEdge({ from, to, specifier, kind }) {
  if (!['type', 'runtime'].includes(kind)) return deny('UNKNOWN_EDGE_KIND');
  const a = classify(from),
    b = classify(to);
  if (!known(top, a.owner)) return deny('UNKNOWN_SOURCE_OWNER');
  if (b.owner === 'nonproduction') return deny('NONPRODUCTION_TARGET');
  if (!known(top, b.owner)) return deny('UNKNOWN_TARGET_OWNER');
  if (from === to) return deny('SELF_EDGE');
  if (from === privateSource || to === privateSource) return deny('PRIVATE_SOURCE_EDGE');
  if (to === privateConsumer) return deny('PRIVATE_QUALIFICATION_ONLY');
  if (
    to === privateDeclaration &&
    !(
      (from === privateConsumer && specifier === './rapier.generated.js') ||
      (from === publicPhysicsConsumer &&
        specifier === '../backend/rapier.generated.js' &&
        kind === 'runtime')
    )
  )
    return deny('PRIVATE_GENERATED_EDGE');
  if (a.owner !== b.owner) {
    if (!has(top, a.owner, b.owner)) return deny('OWNER_EDGE');
    if (a.owner === 'app' && !has(appExternal, a.layer, b.owner)) return deny('APP_CAPABILITY');
    if (b.owner === 'game' && ['app', 'presentation'].includes(a.owner) && kind !== 'type')
      return deny('GAME_TYPE_ONLY'); // No pure-value exception admitted yet.
    if (!publicEntry(b) && !(a.owner === 'bootstrap' && b.path === 'apps/client/src/App.vue'))
      return deny('PUBLIC_ENTRY');
    if (['engine', 'game'].includes(b.owner) && specifier !== '@' + b.owner)
      return deny('PUBLIC_SPECIFIER');
    return allow();
  }
  if (publicEntry(b) && !publicEntry(a)) return deny('OWN_PUBLIC_BARREL');
  if (a.owner === 'app') {
    if (a.layer !== b.layer && !has(layers, a.layer, b.layer)) return deny('APP_LAYER_EDGE');
    if (a.layer === 'features' && b.layer === 'features' && a.feature !== b.feature)
      return deny('FEATURE_PEER');
    if (a.layer === 'stores' && b.layer === 'shared' && !pureShared(b))
      return deny('STORE_SHARED_UI');
    const [al, ac] = sharedGroup(a),
      [bl, bc] = sharedGroup(b);
    if (al && bl && known(sharedLayers, al) && known(sharedLayers, bl)) {
      if (al !== bl && !has(sharedLayers, al, bl)) return deny('SHARED_LAYER_EDGE');
      if (al === bl && ac !== bc && !['ui', 'widgets'].includes(al))
        return deny('SHARED_COMPONENT_PEER');
    }
  }
  if (isRuntime(a) && isTool(b)) return deny('CORE_RUNTIME_TOOL');
  if (isTool(a) && isTool(b) && a.relative[2] !== b.relative[2]) return deny('CORE_TOOL_PEER');
  // Same-owner internal/domain public seams and cycles are separate F04 checks.
  return allow();
}

export function checkExternalEdge({ from, specifier, kind, admitted }) {
  const a = classify(from);
  if (!known(top, a.owner)) return deny('UNKNOWN_SOURCE_OWNER');
  if (!['runtime', 'type'].includes(kind)) return deny('UNKNOWN_EDGE_KIND');
  if (
    typeof specifier !== 'string' ||
    !specifier ||
    specifier.startsWith('.') ||
    specifier.startsWith('/') ||
    specifier.includes('\\') ||
    (specifier.includes(':') && !specifier.startsWith('node:'))
  )
    return deny('UNKNOWN_EXTERNAL');
  if (isBuiltin(specifier) || specifier.startsWith('node:')) return deny('NODE_BUILTIN');
  const parts = specifier.split('/');
  const pkg = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
  const sub = specifier.slice(pkg.length);
  if (!(admitted instanceof Set) || !admitted.has(pkg)) return deny('PACKAGE_NOT_ADMITTED');
  const r = a.relative ?? [];
  if (pkg === 'vue' && !sub && ['app', 'bootstrap'].includes(a.owner)) return allow();
  if (
    pkg === 'pinia' &&
    !sub &&
    (a.owner === 'bootstrap' || (a.owner === 'app' && ['stores', 'setup'].includes(a.layer)))
  )
    return allow();
  if (['reka-ui', '@lucide/vue'].includes(pkg) && !sub && a.owner === 'app' && a.layer === 'shared')
    return allow();
  if (pkg === 'vue-i18n' && !sub && a.owner === 'app' && ['setup', 'shared'].includes(a.layer))
    return allow();
  if (
    a.owner === 'engine' &&
    !sub &&
    ((pkg === 'gl-matrix' && r[0] === 'math') ||
      (pkg === 'bitecs' && r[0] === 'ecs') ||
      (pkg === sdkName && from === privateSource && kind === 'runtime'))
  )
    return allow();
  if (
    pkg === 'three' &&
    (!sub || sub.startsWith('/addons/')) &&
    a.owner === 'core' &&
    r[0] === 'renderer'
  )
    return allow();
  if (pkg === 'idb' && !sub && isTool(a) && r[2] === 'storage') return allow();
  if (
    pkg === 'trystero' &&
    !sub &&
    from === 'apps/client/src/core/platform/tool/transport/adapters/web.adapter.ts'
  )
    return allow();
  // Zod, narrow presentation renderer and other owner-specific exceptions need exact reviewed leaves.
  return deny('EXTERNAL_OWNER');
}
