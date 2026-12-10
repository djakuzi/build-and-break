// Standalone owned Linux fixtures. Run in a disposable child with limit2048.
// L09 full collector remains held until independent manifest orchestration.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  closeSync,
  constants,
  fstatSync,
  mkdtempSync,
  openSync,
  readFileSync,
  readlinkSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { normalizeDescriptor } from './tr02LabDescriptorCollector.mjs';
import { createLinuxDescriptorObservationAdapter } from './tr02LabLinuxDescriptorAdapter.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function closed(fd) {
  assert.throws(() => fstatSync(fd), { code: 'EBADF' });
}

function withFd(path, flags, use) {
  const fd = openSync(path, flags);
  try {
    assert(fd >= 3 && fd <= 1023, 'OWNED_FIXTURE_RANGE');
    return use(fd);
  } finally {
    closeSync(fd);
    closed(fd);
  }
}

// Independent readback for explicitly owned fixed-path references only.
function identity(fd) {
  const st = fstatSync(fd, { bigint: true });
  const info = readFileSync('/proc/self/fdinfo/' + fd, 'utf8');
  const mounts = [...info.matchAll(/^mnt_id:[ \t]*([1-9][0-9]*)$/gm)];
  const inodes = [...info.matchAll(/^ino:[ \t]*([1-9][0-9]*)$/gm)];
  assert(mounts.length === 1 && inodes.length === 1, 'REFERENCE_FIELDS');
  assert(inodes[0][1] === String(st.ino), 'REFERENCE_INODE');
  return { device: String(st.dev), inode: String(st.ino), mount: mounts[0][1] };
}

function reference(path, directory) {
  return withFd(path, constants.O_RDONLY | (directory ? constants.O_DIRECTORY : 0), (fd) => {
    const st = fstatSync(fd, { bigint: true });
    const direct = statSync(path, { bigint: true });
    assert(st.dev === direct.dev && st.ino === direct.ino, 'REFERENCE_PATH');
    assert(directory ? st.isDirectory() : st.isCharacterDevice() && st.rdev === 259n);
    return identity(fd);
  });
}

test('L01 owned local devnull stat and metadata', () => {
  const adapter = createLinuxDescriptorObservationAdapter();
  withFd('/dev/null', constants.O_RDONLY, (fd) => {
    const st = fstatSync(fd, { bigint: true });
    const actual = adapter.stat(fd);
    assert(st.isCharacterDevice() && st.rdev === 259n);
    assert(['dev', 'ino', 'mode', 'rdev'].every((key) => actual[key] === st[key]));
    const meta = adapter.metadata(fd);
    assert(meta.target === readlinkSync('/proc/self/fd/' + fd), 'TARGET');
    assert(meta.info === readFileSync('/proc/self/fdinfo/' + fd, 'utf8'), 'METADATA');
    assert(meta.target === '/dev/null');
  });
});

test('L02 initial closed owned slot preserves EBADF', () => {
  const adapter = createLinuxDescriptorObservationAdapter();
  const fd = withFd('/dev/null', constants.O_RDONLY, (value) => value);
  assert.throws(() => adapter.stat(fd), { code: 'EBADF' });
});

test('L03 out of domain inputs rejected before acquisition', () => {
  const adapter = createLinuxDescriptorObservationAdapter();
  for (const fd of [-1, -0, 1024, 1100, 1.5, NaN, Infinity, '0', null, undefined, 0n]) {
    for (const method of [adapter.stat, adapter.metadata]) {
      assert.throws(() => method(fd), { message: 'TR02_LINUX_ADAPTER_FD_RANGE' });
    }
  }
});

test('L04 independently lowered child limit', () => {
  const moduleUrl = new URL('./tr02LabLinuxDescriptorAdapter.mjs', import.meta.url).href;
  const code = [
    'import assert from "node:assert/strict";',
    'import {createLinuxDescriptorObservationAdapter as create} from ' +
      JSON.stringify(moduleUrl) +
      ';',
    'const value=create().limit();',
    'assert(value.soft===1024 && value.hard===1024);',
    'console.log("TR02_L04_LIMIT_PASS");',
  ].join('\n');
  const python = [
    'import os,resource,sys',
    'resource.setrlimit(resource.RLIMIT_NOFILE,(1024,1024))',
    'assert resource.getrlimit(resource.RLIMIT_NOFILE)==(1024,1024)',
    'os.execv(sys.argv[1],[sys.argv[1],"--input-type=module","-e",sys.argv[2]])',
  ].join('\n');
  // No shell; only the fixed local interpreter and pinned current Node binary.
  let output;
  try {
    output = execFileSync('/usr/bin/python3', ['-I', '-S', '-c', python, process.execPath, code], {
      encoding: 'utf8',
      timeout: 10000,
      maxBuffer: 1024,
      env: { PATH: '/usr/bin:/bin', LANG: 'C' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch {
    assert.fail('L04_CHILD_FAILED');
  }
  assert(output === 'TR02_L04_LIMIT_PASS\n', 'L04_CHILD_MARKER');
});

test('L05 independent boundary identities and reference slot cleanup', () => {
  const adapter = createLinuxDescriptorObservationAdapter();
  const expected = {
    root: reference('/', true),
    cwd: reference('.', true),
    devnull: reference('/dev/null', false),
  };
  // Capture two known available slots, not a proof of complete FD closure.
  const slots = withFd('/dev/null', constants.O_RDONLY, (first) =>
    withFd('/dev/null', constants.O_RDONLY, (second) => [first, second]),
  );
  for (let i = 0; i < 2; i++) {
    assert(same(adapter.boundary(), expected), 'BOUNDARY_IDENTITY');
    for (const fd of slots) closed(fd);
  }
});

test('L06 independently set limit above domain rejected', () => {
  const rows = readFileSync('/proc/self/limits', 'utf8').split('\n');
  assert(rows.some((line) => /^Max open files\s+2048\s+2048\s+files\s*$/.test(line)));
  const adapter = createLinuxDescriptorObservationAdapter();
  assert.throws(() => adapter.limit(), { message: 'TR02_LINUX_ADAPTER_LIMIT' });
});

test('L07 unchanged B1 accepts owned read-only devnull', () => {
  const localNull = reference('/dev/null', false);
  const adapter = createLinuxDescriptorObservationAdapter();
  withFd('/dev/null', constants.O_RDONLY, (fd) => {
    const actual = normalizeDescriptor(fd, adapter.stat(fd), adapter.metadata(fd), localNull);
    assert(same(actual, { fd, kind: 'devnull', mode: 'r', ...localNull }), 'DEVNULL_NORMALIZED');
  });
});

test('L08 unchanged B1 denies owned regular file', () => {
  const adapter = createLinuxDescriptorObservationAdapter();
  const localNull = reference('/dev/null', false);
  const directory = mkdtempSync(join(tmpdir(), 'tr02-linux-adapter-'));
  try {
    withFd(
      join(directory, 'owned'),
      constants.O_CREAT | constants.O_EXCL | constants.O_RDWR,
      (fd) => {
        assert(fstatSync(fd).isFile());
        const st = adapter.stat(fd);
        const meta = adapter.metadata(fd);
        assert.throws(() => normalizeDescriptor(fd, st, meta, localNull), {
          message: 'TR02_COLLECTOR_KIND',
        });
      },
    );
  } finally {
    rmSync(directory, { recursive: true, force: false });
  }
});
