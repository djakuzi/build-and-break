// B1 only: normalized acquisition policy over a synthetic observation adapter.
// No real procfs reader, launcher proof, browser or SDK admission in this module.
import { validateDescriptorSnapshot } from './tr02LabIsolation.mjs';

const maxFd = 1023;
const maxOpen = 64;
const maxInfo = 16384;
const emptySlot = Symbol('empty-slot');
const typeMask = 0o170000n;
const fifo = 0o010000n;
const character = 0o020000n;

function demand(condition, code) {
  if (!condition) throw new Error('TR02_COLLECTOR_' + code);
}

function decimal(value) {
  return typeof value === 'string' && /^(0|[1-9][0-9]*)$/.test(value);
}

function acquire(read, code, emptyAllowed = false) {
  try {
    return read();
  } catch (error) {
    if (emptyAllowed && error?.code === 'EBADF') return emptySlot;
    throw new Error('TR02_COLLECTOR_' + code);
  }
}

function parseInfo(text) {
  demand(typeof text === 'string' && text.length <= maxInfo, 'INFO_SIZE');
  demand(/^[\x09\x0a\x20-\x7e]*$/.test(text), 'INFO_SHAPE');
  const required = new Map();
  const extra = [];
  for (const line of text.split('\n')) {
    if (line === '') continue;
    const match = /^([a-zA-Z0-9_-]+):[ \t]*(.*)$/.exec(line);
    demand(match, 'INFO_SHAPE');
    const [, name, value] = match;
    if (['flags', 'mnt_id', 'ino'].includes(name)) {
      demand(!required.has(name), 'INFO_REQUIRED');
      required.set(name, value);
    } else {
      extra.push([name, value]);
    }
  }
  demand(required.size === 3, 'INFO_REQUIRED');
  const flags = required.get('flags');
  demand(/^0[0-7]{1,15}$/.test(flags), 'INFO_FLAGS');
  const access = BigInt('0o' + flags) & 3n;
  // O_PATH does not convey readable/writable access, even if low bits are zero.
  demand(access !== 3n && !(BigInt('0o' + flags) & 0o10000000n), 'INFO_FLAGS');
  const mount = required.get('mnt_id');
  const inode = required.get('ino');
  demand(decimal(mount) && mount !== '0', 'INFO_MOUNT');
  demand(decimal(inode) && inode !== '0', 'INFO_INODE');
  return { mount, inode, mode: ['r', 'w', 'rw'][Number(access)], extra };
}

function oneExtra(extra, name, pattern) {
  const values = extra.filter(([key]) => key === name).map(([, value]) => value);
  return values.length === 1 && pattern.test(values[0]);
}

function statShape(stat) {
  demand(
    stat &&
      ['dev', 'ino', 'mode', 'rdev'].every(
        (key) => typeof stat[key] === 'bigint' && stat[key] >= 0n,
      ) &&
      stat.ino > 0n &&
      stat.mode <= 0o177777n,
    'STAT_SHAPE',
  );
}

export function normalizeDescriptor(fd, stat, observation, localNull) {
  demand(Number.isInteger(fd) && fd >= 0 && fd <= maxFd, 'FD_RANGE');
  statShape(stat);
  demand(
    observation && typeof observation.target === 'string' && observation.target.length <= 4096,
    'TARGET',
  );
  const info = parseInfo(observation.info);
  demand(info.inode === String(stat.ino), 'INODE_MISMATCH');
  const type = stat.mode & typeMask;
  const device = String(stat.dev);
  const identity = { device, inode: info.inode, mount: info.mount };
  const target = observation.target;
  let kind;
  if (type === fifo && target === 'pipe:[' + info.inode + ']' && stat.rdev === 0n) {
    kind = 'pipe';
  } else if (type === 0n && stat.rdev === 0n && target === 'anon_inode:[eventfd]') {
    demand(
      oneExtra(info.extra, 'eventfd-count', /^[0-9a-fA-F]+$/) &&
        oneExtra(info.extra, 'eventfd-id', /^(0|[1-9][0-9]*)$/),
      'ANON_METADATA',
    );
    kind = 'eventfd';
  } else if (type === 0n && stat.rdev === 0n && target === 'anon_inode:[eventpoll]') {
    // Candidate evidence for a nonempty instance only. Empty instances and
    // unrecognized kernel formats remain unsupported until actual qualification.
    demand(
      info.extra.some(
        ([key, value]) => key === 'tfd' && /^\d+\s+events:\s+[0-9a-fA-F]+(?:\s|$)/.test(value),
      ),
      'ANON_METADATA',
    );
    kind = 'eventpoll';
  } else if (type === character && stat.rdev === 259n && target === '/dev/null') {
    demand(
      localNull &&
        identity.device === localNull.device &&
        identity.inode === localNull.inode &&
        identity.mount === localNull.mount,
      'DEVNULL_IDENTITY',
    );
    kind = 'devnull';
  } else {
    throw new Error('TR02_COLLECTOR_KIND');
  }
  return { fd, kind, mode: info.mode, ...identity };
}

function inspect(adapter, fd, localNull) {
  const first = acquire(() => adapter.stat(fd), 'STAT_READ', true);
  if (first === emptySlot) return null;
  statShape(first);
  // Copy the first observation before subsequent reads, so a reused record
  // cannot retrospectively alter it.
  const before = { dev: first.dev, ino: first.ino, mode: first.mode, rdev: first.rdev };
  const raw = acquire(() => adapter.metadata(fd), 'METADATA_READ');
  const normalized = normalizeDescriptor(fd, before, raw, localNull);
  const saved = { target: raw.target, info: raw.info };
  const after = acquire(() => adapter.stat(fd), 'FD_CHANGED');
  statShape(after);
  demand(
    ['dev', 'ino', 'mode', 'rdev'].every((key) => before[key] === after[key]),
    'FD_CHANGED',
  );
  const repeated = acquire(() => adapter.metadata(fd), 'FD_CHANGED');
  demand(
    repeated && repeated.target === saved.target && repeated.info === saved.info,
    'FD_CHANGED',
  );
  return normalized;
}

function checkLimit(adapter) {
  const limit = acquire(() => adapter.limit(), 'LIMIT');
  demand(
    limit &&
      Number.isInteger(limit.soft) &&
      Number.isInteger(limit.hard) &&
      limit.soft >= 3 &&
      limit.soft <= limit.hard &&
      limit.hard <= maxFd + 1,
    'LIMIT',
  );
  return [limit.soft, limit.hard];
}

function sweep(adapter, localNull) {
  const entries = [];
  for (let fd = 0; fd <= maxFd; fd++) {
    const value = inspect(adapter, fd, localNull);
    if (value !== null) {
      entries.push(value);
      demand(entries.length <= maxOpen, 'FD_COUNT');
    }
  }
  return entries;
}

function boundary(adapter) {
  const value = acquire(() => adapter.boundary(), 'BOUNDARY');
  demand(value && value.root && value.cwd && value.devnull, 'BOUNDARY');
  for (const key of ['root', 'cwd', 'devnull']) {
    const id = value[key];
    demand(
      decimal(id.device) &&
        decimal(id.inode) &&
        id.inode !== '0' &&
        decimal(id.mount) &&
        id.mount !== '0',
      'BOUNDARY',
    );
  }
  return {
    root: { ...value.root },
    cwd: { ...value.cwd },
    devnull: { ...value.devnull },
  };
}

function equal(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

// The adapter is a trusted synthetic observation seam, NOT kernel evidence.
// A bounded sweep cannot detect inherited fds above its domain; pre-exec
// closure and real limit provenance are separately required in B2.
export function collectDescriptorSnapshot(adapter, expected) {
  const limit = checkLimit(adapter);
  const start = boundary(adapter);
  demand(equal(start.devnull, expected.devnull), 'DEVNULL_IDENTITY');
  const first = sweep(adapter, start.devnull);
  const second = sweep(adapter, start.devnull);
  const end = boundary(adapter);
  demand(equal(limit, checkLimit(adapter)) && equal(start, end), 'BOUNDARY_CHANGED');
  demand(equal(first, second), 'SWEEP_CHANGED');
  return validateDescriptorSnapshot(
    { root: start.root, cwd: start.cwd, descriptors: second },
    expected,
  );
}
