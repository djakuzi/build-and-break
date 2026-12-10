// TR02.6: fail-closed runtime checks; this module never imports the SDK.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, readlinkSync } from 'node:fs';

const ip = '/usr/sbin/ip';
const labAddress = '192.0.2.1';

function requireFact(condition, code) {
  if (!condition) throw new Error('TR02_ISOLATION_' + code);
}

function jsonIp(args) {
  return JSON.parse(
    execFileSync(ip, ['-j', ...args], {
      encoding: 'utf8',
      timeout: 2000,
      maxBuffer: 128 * 1024,
      env: { PATH: '/usr/sbin:/usr/bin:/bin', LC_ALL: 'C' },
      stdio: ['ignore', 'pipe', 'ignore'],
    }),
  );
}

export function namespaceIdentity() {
  const identity = readlinkSync('/proc/self/ns/net');
  requireFact(/^net:\[\d+\]$/.test(identity), 'NAMESPACE_ID');
  return identity;
}

function statusField(status, key) {
  const line = status.split('\n').find((value) => value.startsWith(key + ':'));
  requireFact(line, 'STATUS');
  return line.slice(key.length + 1).trim();
}

function checkRuntimePrivilege() {
  requireFact(process.getuid() > 0 && process.getgid() > 0, 'ROOT');
  const status = readFileSync('/proc/self/status', 'utf8');
  for (const key of ['CapInh', 'CapPrm', 'CapEff', 'CapAmb', 'CapBnd']) {
    requireFact(/^0+$/.test(statusField(status, key)), 'CAPABILITY');
  }
  requireFact(statusField(status, 'NoNewPrivs') === '1', 'NO_NEW_PRIVS');
  requireFact(
    statusField(status, 'Uid')
      .split(/\s+/)
      .every((value) => Number(value) === process.getuid()),
    'UID',
  );
  requireFact(
    statusField(status, 'Gid')
      .split(/\s+/)
      .every((value) => Number(value) === process.getgid()),
    'GID',
  );
}

function checkInheritedDescriptors() {
  // Before opening any server or launching any browser, no inherited network
  // socket (including Unix sockets) may be present. Pipes/eventfds are allowed.
  for (const fd of readdirSync('/proc/self/fd')) {
    let target;
    try {
      target = readlinkSync('/proc/self/fd/' + fd);
    } catch (error) {
      // The directory enumeration descriptor can disappear between syscalls.
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    requireFact(!target.startsWith('socket:'), 'INHERITED_SOCKET');
  }
}

function checkAddresses(links) {
  requireFact(Array.isArray(links) && links.length === 2, 'LINK_COUNT');
  const byName = new Map(links.map((link) => [link.ifname, link]));
  requireFact(byName.has('lo') && byName.has('lab0'), 'LINK_SET');
  for (const name of ['lo', 'lab0']) {
    requireFact(byName.get(name).flags.includes('UP'), 'LINK_DOWN');
  }
  const lab = byName.get('lab0');
  requireFact(lab.linkinfo?.info_kind === 'dummy', 'LINK_KIND');
  const addresses = lab.addr_info;
  requireFact(Array.isArray(addresses), 'ADDRESS_SHAPE');
  requireFact(
    addresses.filter((entry) => entry.family === 'inet').length === 1 &&
      addresses.some(
        (entry) => entry.family === 'inet' && entry.local === labAddress && entry.prefixlen === 32,
      ),
    'LAB_ADDRESS',
  );
  for (const entry of addresses) {
    requireFact(
      entry.family === 'inet' ||
        (entry.family === 'inet6' && entry.scope === 'link' && entry.local.startsWith('fe80:')),
      'EXTERNAL_ADDRESS',
    );
  }
}

function checkRoutes(routes, family) {
  requireFact(Array.isArray(routes) && routes.length > 0 && routes.length <= 16, 'ROUTE_COUNT');
  for (const route of routes) {
    requireFact(
      !route.gateway &&
        !route.via &&
        !route.multipath &&
        route.dst !== 'default' &&
        ['lo', 'lab0'].includes(route.dev),
      'EXTERNAL_ROUTE',
    );
    const dst = route.dst;
    requireFact(typeof dst === 'string', 'ROUTE_DESTINATION');
    const allowed =
      family === 4
        ? /^(127\.0\.0\.(0|1|255)(\/8|\/32)?|127\.255\.255\.255|192\.0\.2\.1(\/32)?)$/.test(dst)
        : /^(::1(\/128)?|fe80:[0-9a-f:]+(\/64|\/128)?|ff00::\/8)$/.test(dst);
    requireFact(allowed, 'ROUTE_DESTINATION');
  }
}

// A privileged host must independently create the namespace and read back its
// nft default-drop rules before launching the unprivileged runtime. These checks
// are additional predicates, not a substitute for that host-side evidence.
export function assertLabRuntimeIsolation({ parentNamespace, expectedNamespace }) {
  const current = namespaceIdentity();
  requireFact(
    /^net:\[\d+\]$/.test(parentNamespace) &&
      current === expectedNamespace &&
      current !== parentNamespace,
    'NAMESPACE_MISMATCH',
  );
  checkRuntimePrivilege();
  requireFact(
    !Object.keys(process.env).some((key) =>
      /proxy|DBUS_SESSION_BUS_ADDRESS|DISPLAY|WAYLAND/i.test(key),
    ),
    'PROXY_ENV',
  );
  checkInheritedDescriptors();
  const links = jsonIp(['-d', 'address', 'show']);
  checkAddresses(links);
  const routes4 = jsonIp(['-4', 'route', 'show', 'table', 'all']);
  const routes6 = jsonIp(['-6', 'route', 'show', 'table', 'all']);
  checkRoutes(routes4, 4);
  checkRoutes(routes6, 6);
  return Object.freeze({
    distinctNamespace: true,
    unprivileged: true,
    noNewPrivileges: true,
    inheritedSocketCount: 0,
    interfaces: 2,
    routeCounts: [routes4.length, routes6.length],
    defaultRoute: false,
  });
}

// Pure normalized-snapshot policy only. The trusted kernel collector and
// launcher must prove provenance before this can be used for runtime admission.
const identityKeys = ['device', 'inode', 'mount'];
const descriptorKeys = ['fd', 'kind', 'mode', ...identityKeys];

function closedRecord(value, keys, code) {
  requireFact(
    value !== null &&
      typeof value === 'object' &&
      Object.getPrototypeOf(value) === Object.prototype,
    code,
  );
  const properties = Object.getOwnPropertyDescriptors(value);
  const own = Reflect.ownKeys(properties);
  requireFact(
    own.length === keys.length &&
      keys.every((key) => Object.hasOwn(properties, key) && 'value' in properties[key]),
    code,
  );
}

function denseArray(value, min, max, code) {
  requireFact(Array.isArray(value) && Object.getPrototypeOf(value) === Array.prototype, code);
  requireFact(value.length >= min && value.length <= max, code);
  requireFact(Reflect.ownKeys(value).length === value.length + 1, code);
  for (let i = 0; i < value.length; i++) {
    const entry = Object.getOwnPropertyDescriptor(value, String(i));
    requireFact(entry && 'value' in entry, code);
  }
}

function identityFields(value) {
  for (const key of identityKeys) {
    const field = value[key];
    requireFact(
      typeof field === 'string' &&
        /^(0|[1-9][0-9]*)$/.test(field) &&
        (key === 'device' || field !== '0'),
      'FD_IDENTITY',
    );
  }
}

function sameIdentity(a, b) {
  return identityKeys.every((key) => a[key] === b[key]);
}

function descriptorShape(value) {
  closedRecord(value, descriptorKeys, 'FD_SHAPE');
  requireFact(
    Number.isInteger(value.fd) && value.fd >= 0 && value.fd <= 1023,
    'FD_RANGE',
  );
  identityFields(value);
  requireFact(typeof value.kind === 'string', 'FD_KIND');
  requireFact(['r', 'w', 'rw'].includes(value.mode), 'FD_MODE');
}

function checkStandardStream(value, localNull) {
  requireFact(['pipe', 'devnull'].includes(value.kind), 'STDIO_KIND');
  requireFact(value.mode === (value.fd === 0 ? 'r' : 'w'), 'STDIO_MODE');
  if (value.kind === 'devnull')
    requireFact(sameIdentity(value, localNull), 'DEVNULL_IDENTITY');
}

export function validateDescriptorSnapshot(snapshot, expected) {
  closedRecord(snapshot, ['root', 'cwd', 'descriptors'], 'SNAPSHOT_SHAPE');
  closedRecord(expected, ['root', 'cwd', 'stdio', 'devnull'], 'SNAPSHOT_SHAPE');
  for (const value of [
    snapshot.root,
    snapshot.cwd,
    expected.root,
    expected.cwd,
    expected.devnull,
  ]) {
    closedRecord(value, identityKeys, 'FD_IDENTITY');
    identityFields(value);
  }
  requireFact(sameIdentity(snapshot.root, expected.root), 'ROOT_IDENTITY');
  requireFact(sameIdentity(snapshot.cwd, expected.cwd), 'CWD_IDENTITY');
  denseArray(expected.stdio, 3, 3, 'STDIO_MANIFEST');
  for (let fd = 0; fd < 3; fd++) {
    const value = expected.stdio[fd];
    descriptorShape(value);
    requireFact(value.fd === fd, 'STDIO_MANIFEST');
    checkStandardStream(value, expected.devnull);
  }
  denseArray(snapshot.descriptors, 3, 64, 'FD_COUNT');
  const seen = new Set();
  for (const value of snapshot.descriptors) {
    descriptorShape(value);
    requireFact(!seen.has(value.fd), 'FD_DUPLICATE');
    seen.add(value.fd);
    if (value.fd < 3) {
      checkStandardStream(value, expected.devnull);
      const reference = expected.stdio[value.fd];
      requireFact(
        sameIdentity(value, reference) &&
          value.kind === reference.kind &&
          value.mode === reference.mode,
        'STDIO_IDENTITY',
      );
      continue;
    }
    requireFact(['pipe', 'eventfd', 'eventpoll', 'devnull'].includes(value.kind), 'FD_KIND');
    if (value.kind === 'eventfd' || value.kind === 'eventpoll')
      requireFact(value.mode === 'rw', 'FD_MODE');
    if (value.kind === 'devnull')
      requireFact(sameIdentity(value, expected.devnull), 'DEVNULL_IDENTITY');
  }
  requireFact([0, 1, 2].every((fd) => seen.has(fd)), 'STDIO_MISSING');
  return Object.freeze({
    scope: 'normalized-snapshot',
    descriptorCount: seen.size,
    rootMatched: true,
    cwdMatched: true,
  });
}
