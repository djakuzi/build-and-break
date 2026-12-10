// Standalone pure normalized-snapshot controls; no proc reads or SDK/network.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateDescriptorSnapshot } from './tr02LabIsolation.mjs';

const id = (inode, mount = '10', device = '4') => ({ device, inode, mount });
const fd = (number, kind, mode, identity = id(String(number + 100))) => ({
  fd: number,
  kind,
  mode,
  ...identity,
});

function fixture() {
  const root = id('20');
  const cwd = id('21');
  const devnull = id('30', '12', '5');
  const stdio = [fd(0, 'pipe', 'r'), fd(1, 'pipe', 'w'), fd(2, 'pipe', 'w')];
  return {
    snapshot: {
      root: { ...root },
      cwd: { ...cwd },
      descriptors: [
        ...stdio.map((item) => ({ ...item })),
        fd(3, 'pipe', 'rw'),
        fd(4, 'eventfd', 'rw'),
        fd(5, 'eventpoll', 'rw'),
        fd(6, 'devnull', 'rw', devnull),
      ],
    },
    expected: { root, cwd, stdio, devnull },
  };
}

function accept(snapshot, expected, count) {
  const result = validateDescriptorSnapshot(snapshot, expected);
  assert.deepEqual(result, {
    scope: 'normalized-snapshot',
    descriptorCount: count,
    rootMatched: true,
    cwdMatched: true,
  });
  assert.equal(Object.isFrozen(result), true);
}

test('D01 canonical runtime descriptor snapshot', () => {
  const { snapshot, expected } = fixture();
  accept(snapshot, expected, 7);
});
test('D02 minimal stdio snapshot', () => {
  const { snapshot, expected } = fixture();
  snapshot.descriptors.length = 3;
  accept(snapshot, expected, 3);
});
test('D03 exact local devnull standard stream', () => {
  const { snapshot, expected } = fixture();
  expected.stdio[0] = fd(0, 'devnull', 'r', expected.devnull);
  snapshot.descriptors[0] = { ...expected.stdio[0] };
  accept(snapshot, expected, 7);
});

const cases = [
  ['D04 root mount mismatch', 'ROOT_IDENTITY', (s) => (s.root.mount = '11')],
  ['D05 cwd inode mismatch', 'CWD_IDENTITY', (s) => (s.cwd.inode = '99')],
  ['D06 noncanonical root identity', 'FD_IDENTITY', (s) => (s.root.inode = '020')],
  ['D07 missing stdin', 'STDIO_MISSING', (s) => s.descriptors.shift()],
  ['D08 duplicate fd', 'FD_DUPLICATE', (s) => s.descriptors.push({ ...s.descriptors[3] })],
  ['D09 negative fd', 'FD_RANGE', (s) => (s.descriptors[3].fd = -1)],
  ['D10 fd above bound', 'FD_RANGE', (s) => (s.descriptors[3].fd = 1024)],
  ['D11 stdout inode mismatch', 'STDIO_IDENTITY', (s) => (s.descriptors[1].inode = '99')],
  ['D12 stdout wrong kind', 'STDIO_KIND', (s) => (s.descriptors[1].kind = 'file')],
  ['D13 stdin wrong mode', 'STDIO_MODE', (s) => (s.descriptors[0].mode = 'w')],
  [
    'D14 unapproved stdio devnull',
    'DEVNULL_IDENTITY',
    (s) => (s.descriptors[0] = fd(0, 'devnull', 'r')),
  ],
  ['D15 socket', 'FD_KIND', (s) => (s.descriptors[3].kind = 'socket')],
  ['D16 directory', 'FD_KIND', (s) => (s.descriptors[3].kind = 'directory')],
  ['D17 regular file', 'FD_KIND', (s) => (s.descriptors[3].kind = 'file')],
  ['D18 unexpected device', 'FD_KIND', (s) => (s.descriptors[3].kind = 'device')],
  ['D19 unknown anonymous handle', 'FD_KIND', (s) => (s.descriptors[3].kind = 'anon')],
  ['D20 runtime devnull mismatch', 'DEVNULL_IDENTITY', (s) => (s.descriptors[6].mount = '11')],
  ['D21 eventfd wrong mode', 'FD_MODE', (s) => (s.descriptors[4].mode = 'r')],
  ['D22 extra descriptor field', 'FD_SHAPE', (s) => (s.descriptors[3].extra = true)],
  ['D23 sparse descriptor list', 'FD_COUNT', (s) => delete s.descriptors[3]],
  [
    'D24 inherited descriptor record',
    'FD_SHAPE',
    (s) => (s.descriptors[3] = Object.create(s.descriptors[3])),
  ],
  [
    'D25 too many descriptors',
    'FD_COUNT',
    (s) => {
      for (let number = 7; number < 65; number++)
        s.descriptors.push(fd(number, 'pipe', 'r'));
    },
  ],
];
for (const [name, code, mutate] of cases) {
  test(name, () => {
    const { snapshot, expected } = fixture();
    mutate(snapshot, expected);
    assert.throws(() => validateDescriptorSnapshot(snapshot, expected), {
      message: 'TR02_ISOLATION_' + code,
    });
  });
}
