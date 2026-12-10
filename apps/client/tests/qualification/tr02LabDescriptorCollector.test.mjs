// B1 synthetic adapter controls only; no kernel, browser, SDK or network IO.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectDescriptorSnapshot, normalizeDescriptor } from './tr02LabDescriptorCollector.mjs';

const identity = (inode, mount = '10', device = '4') => ({ device, inode, mount });
const localNull = identity('30', '12', '5');
const root = identity('20');
const cwd = identity('21');
const pipe = (ino, flags = '02000000') => ({
  stat: { dev: 4n, ino: BigInt(ino), mode: 0o10600n, rdev: 0n },
  metadata: {
    target: 'pipe:[' + ino + ']',
    info: 'pos:\t0\nflags:\t' + flags + '\nmnt_id:\t10\nino:\t' + ino + '\n',
  },
});
const anon = (kind, extra) => ({
  stat: { dev: 4n, ino: 91n, mode: 0o600n, rdev: 0n },
  metadata: {
    target: 'anon_inode:[' + kind + ']',
    info: 'pos:\t0\nflags:\t02000002\nmnt_id:\t10\nino:\t91\n' + extra,
  },
});
const nullDevice = () => ({
  stat: { dev: 5n, ino: 30n, mode: 0o20666n, rdev: 259n },
  metadata: { target: '/dev/null', info: 'flags:\t02000002\nmnt_id:\t12\nino:\t30\n' },
});
const normalize = (entry) => normalizeDescriptor(3, entry.stat, entry.metadata, localNull);
const denied = (fn, code) => assert.throws(fn, { message: 'TR02_COLLECTOR_' + code });
const errno = (code) => Object.assign(new Error('synthetic'), { code });

function fixture() {
  const slots = new Map([
    [0, pipe(100)],
    [1, pipe(101, '02000001')],
    [2, pipe(102, '02000001')],
  ]);
  const expected = {
    root: { ...root },
    cwd: { ...cwd },
    devnull: { ...localNull },
    stdio: [
      { fd: 0, kind: 'pipe', mode: 'r', ...identity('100') },
      { fd: 1, kind: 'pipe', mode: 'w', ...identity('101') },
      { fd: 2, kind: 'pipe', mode: 'w', ...identity('102') },
    ],
  };
  const adapter = {
    limit: () => ({ soft: 1024, hard: 1024 }),
    boundary: () => ({ root: { ...root }, cwd: { ...cwd }, devnull: { ...localNull } }),
    stat: (fd) => {
      if (!slots.has(fd)) throw errno('EBADF');
      return { ...slots.get(fd).stat };
    },
    metadata: (fd) => ({ ...slots.get(fd).metadata }),
  };
  return { slots, expected, adapter };
}

test('C01 canonical pipe identity', () => {
  assert.deepEqual(normalize(pipe(103)), { fd: 3, kind: 'pipe', mode: 'r', ...identity('103') });
});
test('C02 canonical eventfd', () => {
  assert.deepEqual(normalize(anon('eventfd', 'eventfd-count: 0\neventfd-id: 7\n')), {
    fd: 3,
    kind: 'eventfd',
    mode: 'rw',
    ...identity('91'),
  });
});
test('C03 canonical eventpoll', () => {
  assert.deepEqual(normalize(anon('eventpoll', 'tfd: 4 events: 19 data: 0\n')), {
    fd: 3,
    kind: 'eventpoll',
    mode: 'rw',
    ...identity('91'),
  });
});
test('C04 local devnull', () => {
  assert.deepEqual(normalize(nullDevice()), { fd: 3, kind: 'devnull', mode: 'rw', ...localNull });
});
test('C05 empty slots and two complete sweeps', () => {
  const { adapter, expected } = fixture();
  const original = adapter.stat;
  let empty = 0;
  adapter.stat = (fd) => {
    if (fd >= 3) empty++;
    return original(fd);
  };
  assert.deepEqual(collectDescriptorSnapshot(adapter, expected), {
    scope: 'normalized-snapshot',
    descriptorCount: 3,
    rootMatched: true,
    cwdMatched: true,
  });
  assert.equal(empty, 2042);
});
test('C06 duplicate or absent mandatory field', () => {
  const entry = pipe(103);
  entry.metadata.info += 'ino: 103\n';
  denied(() => normalize(entry), 'INFO_REQUIRED');
  entry.metadata.info = 'flags: 02000000\nino: 103\n';
  denied(() => normalize(entry), 'INFO_REQUIRED');
});
test('C07 malformed octal and unsupported flags', () => {
  for (const flags of ['02000008', '02000003', '010000000'])
    denied(() => normalize(pipe(103, flags)), 'INFO_FLAGS');
});
test('C08 inode mismatch', () => {
  const entry = pipe(103);
  entry.stat.ino = 104n;
  denied(() => normalize(entry), 'INODE_MISMATCH');
});
test('C09 invalid mount ID', () => {
  const entry = pipe(103);
  entry.metadata.info = entry.metadata.info.replace('mnt_id:\t10', 'mnt_id:\t0');
  denied(() => normalize(entry), 'INFO_MOUNT');
});
test('C10 named FIFO', () => {
  const entry = pipe(103);
  entry.metadata.target = '/fixture/fifo';
  denied(() => normalize(entry), 'KIND');
});
test('C11 socket', () => {
  const entry = pipe(103);
  entry.stat.mode = 0o140600n;
  entry.metadata.target = 'socket:[103]';
  denied(() => normalize(entry), 'KIND');
});
test('C12 directory and regular file', () => {
  for (const mode of [0o40600n, 0o100600n]) {
    const entry = pipe(103);
    entry.stat.mode = mode;
    denied(() => normalize(entry), 'KIND');
  }
});
test('C13 non-null device', () => {
  const entry = nullDevice();
  entry.stat.rdev = 261n;
  denied(() => normalize(entry), 'KIND');
});
test('C14 unknown or unsupported anonymous metadata', () => {
  denied(() => normalize(anon('timerfd', '')), 'KIND');
  denied(() => normalize(anon('eventfd', '')), 'ANON_METADATA');
  denied(() => normalize(anon('eventpoll', '')), 'ANON_METADATA');
});
test('C15 disappears after open observation', () => {
  const { adapter, expected } = fixture();
  adapter.metadata = () => {
    throw errno('ENOENT');
  };
  denied(() => collectDescriptorSnapshot(adapter, expected), 'METADATA_READ');
});
test('C16 unexpected acquisition error', () => {
  const { adapter, expected } = fixture();
  adapter.stat = () => {
    throw errno('EACCES');
  };
  denied(() => collectDescriptorSnapshot(adapter, expected), 'STAT_READ');
  adapter.stat = () => null;
  denied(() => collectDescriptorSnapshot(adapter, expected), 'STAT_SHAPE');
});
test('C17 repeated identity changed', () => {
  const { adapter, expected } = fixture();
  const original = adapter.stat;
  let calls = 0;
  adapter.stat = (fd) => {
    const stat = original(fd);
    if (fd === 0 && ++calls === 2) stat.ino = 900n;
    return stat;
  };
  denied(() => collectDescriptorSnapshot(adapter, expected), 'FD_CHANGED');
});
test('C18 unstable sweep', () => {
  const { adapter, expected, slots } = fixture();
  const original = adapter.stat;
  adapter.stat = (fd) => {
    if (fd === 1023) slots.set(5, pipe(105));
    return original(fd);
  };
  denied(() => collectDescriptorSnapshot(adapter, expected), 'SWEEP_CHANGED');
});
test('C19 count above 64', () => {
  const { adapter, expected, slots } = fixture();
  for (let fd = 3; fd < 65; fd++) slots.set(fd, pipe(100 + fd));
  denied(() => collectDescriptorSnapshot(adapter, expected), 'FD_COUNT');
});
test('C20 missing or out-of-bound limit', () => {
  for (const limit of [undefined, { soft: 1024, hard: 1025 }, { soft: 10, hard: 5 }]) {
    const { adapter, expected } = fixture();
    adapter.limit = () => limit;
    denied(() => collectDescriptorSnapshot(adapter, expected), 'LIMIT');
  }
});
