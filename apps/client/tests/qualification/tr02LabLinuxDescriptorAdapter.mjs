// Standalone Linux metadata acquisition only. Not a trusted launcher or
// runtime admission check; the existing B1 policy is deliberately unchanged.
import {
  closeSync,
  constants,
  fstatSync,
  openSync,
  readlinkSync,
  readSync,
  statfsSync,
  statSync,
} from 'node:fs';

const maxFd = 1023;
const maxInfo = 16384;
const maxTarget = 4096;
const procMagic = 0x9fa0n;

function demand(condition, code) {
  if (!condition) throw new Error('TR02_LINUX_ADAPTER_' + code);
}

function checkFd(fd) {
  demand(Number.isInteger(fd) && !Object.is(fd, -0) && fd >= 0 && fd <= maxFd, 'FD_RANGE');
}

function checkProcfs() {
  demand(process.platform === 'linux' && process.arch === 'x64', 'PLATFORM');
  for (const path of [
    '/proc',
    '/proc/self',
    '/proc/self/fd',
    '/proc/self/fdinfo',
    '/proc/self/limits',
  ]) {
    demand(statfsSync(path, { bigint: true }).type === procMagic, 'PROCFS');
  }
}

function readBounded(path) {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const buffer = Buffer.alloc(maxInfo + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const count = readSync(fd, buffer, offset, buffer.length - offset, null);
      if (count === 0) break;
      offset += count;
    }
    demand(offset <= maxInfo, 'INFO_SIZE');
    const bytes = buffer.subarray(0, offset);
    demand(
      bytes.every((value) => value === 9 || value === 10 || (value >= 32 && value <= 126)),
      'INFO_SHAPE',
    );
    return bytes.toString('ascii');
  } finally {
    closeSync(fd);
  }
}

function targetOf(fd) {
  const target = readlinkSync('/proc/self/fd/' + fd, { encoding: 'buffer' });
  demand(target.length <= maxTarget, 'TARGET_SIZE');
  return target.toString('utf8');
}

function stat(fd) {
  checkFd(fd);
  // Preserve the kernel EBADF result for the B1 initial empty-slot probe.
  const value = fstatSync(fd, { bigint: true });
  return { dev: value.dev, ino: value.ino, mode: value.mode, rdev: value.rdev };
}

function metadata(fd) {
  checkFd(fd);
  return { target: targetOf(fd), info: readBounded('/proc/self/fdinfo/' + fd) };
}

function limit() {
  const rows = readBounded('/proc/self/limits')
    .split('\n')
    .filter((line) => /^Max open files(?:\s|$)/.test(line));
  demand(rows.length === 1, 'LIMIT');
  const match = /^Max open files[ \t]+([1-9][0-9]*)[ \t]+([1-9][0-9]*)[ \t]+files[ \t]*$/.exec(
    rows[0],
  );
  demand(match, 'LIMIT');
  const soft = BigInt(match[1]);
  const hard = BigInt(match[2]);
  demand(soft >= 3n && soft <= hard && hard <= BigInt(maxFd + 1), 'LIMIT');
  return { soft: Number(soft), hard: Number(hard) };
}

function referenceIdentity(fd, value) {
  const fields = new Map();
  for (const line of readBounded('/proc/self/fdinfo/' + fd).split('\n')) {
    if (line === '') continue;
    const match = /^(pos|flags|mnt_id|ino):[ \t]*([0-9]+)$/.exec(line);
    demand(match && !fields.has(match[1]), 'REFERENCE_INFO');
    fields.set(match[1], match[2]);
  }
  demand(fields.size === 4 && fields.get('ino') === String(value.ino), 'REFERENCE_INFO');
  const mount = fields.get('mnt_id');
  const flags = fields.get('flags');
  demand(/^[1-9][0-9]*$/.test(mount) && /^0[0-7]+$/.test(flags), 'REFERENCE_INFO');
  const raw = BigInt('0o' + flags);
  demand((raw & 3n) === 0n && (raw & 0o10000000n) === 0n, 'REFERENCE_MODE');
  demand(value.ino > 0n && value.dev >= 0n, 'REFERENCE_INFO');
  return { device: String(value.dev), inode: String(value.ino), mount };
}

function sameStat(a, b) {
  return ['dev', 'ino', 'mode', 'rdev'].every((key) => a[key] === b[key]);
}

function confirmClosed(fd) {
  try {
    fstatSync(fd);
  } catch (error) {
    if (error?.code === 'EBADF') return;
    throw error;
  }
  throw new Error('TR02_LINUX_ADAPTER_REFERENCE_CLEANUP');
}

function reference(path, procPath) {
  const directory = procPath !== undefined;
  const flags =
    constants.O_RDONLY | constants.O_NOFOLLOW | (directory ? constants.O_DIRECTORY : 0);
  const fd = openSync(path, flags);
  try {
    const value = fstatSync(fd, { bigint: true });
    demand(sameStat(value, statSync(path, { bigint: true })), 'REFERENCE_IDENTITY');
    if (directory) {
      demand(
        value.isDirectory() && sameStat(value, statSync(procPath, { bigint: true })),
        'REFERENCE_IDENTITY',
      );
    } else {
      demand(
        value.isCharacterDevice() && value.rdev === 259n && targetOf(fd) === '/dev/null',
        'REFERENCE_DEVNULL',
      );
    }
    return referenceIdentity(fd, value);
  } finally {
    closeSync(fd);
    confirmClosed(fd);
  }
}

function boundary() {
  checkProcfs();
  return {
    root: reference('/', '/proc/self/root'),
    cwd: reference('.', '/proc/self/cwd'),
    devnull: reference('/dev/null'),
  };
}

// Fixed self-only observation interface; no host attestation or import-time IO.
// A bounded sweep cannot establish complete pre-exec closure or OFD ownership.
export function createLinuxDescriptorObservationAdapter() {
  checkProcfs();
  return Object.freeze({ stat, metadata, limit, boundary });
}
