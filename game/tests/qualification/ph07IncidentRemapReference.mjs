// PH07 pure reference preparation. No native calls or production remap implementation.
// Roadmap 8.11 section 6 / PHY-A15, 6.17.15 and ARCH-STRUCT12.
// PH04, PH06 and Q02 remain prerequisites. Fixture tokens/labels are not public APIs.
const freeze = (x) => {
  if (x && typeof x === 'object') {
    Object.values(x).forEach(freeze);
    Object.freeze(x);
  }
  return x;
};
const I = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  Z = [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ];
const oldA = { id: 'oldAB', position: [1, 0, 0], rotation: I };
const newA = { id: 'newA', position: [1, 2, 0], rotation: Z };
const unchangedB = { id: 'bodyB', position: [0, 3, 0], rotation: I };
const worldA = { position: [1, 2, 0], rotation: Z };
const localA = { anchor: [1, 0, 0], axis: [1, 0, 0], frame: I };
const localB = { anchor: [1, 0, 0], axis: [0, 1, 0], frame: Z };
const fixture = freeze({
  oldA,
  newA,
  unchangedB,
  worldA,
  localA,
  localB,
  oldLocalA: { anchor: [0, 3, 0], axis: [0, 1, 0], frame: Z },
  newLocalA: { anchor: [1, 0, 0], axis: [1, 0, 0], frame: I },
  expectedWorldA: { anchor: [1, 3, 0], axis: [0, 1, 0], frame: Z },
  // Prismatic endpoint B is displaced 1/4m along the common world axis.
  prismaticB: { ...unchangedB, position: [0, 13 / 4, 0] },
  expectedPrismaticB: { anchor: [1, 13 / 4, 0], axis: [0, 1, 0], frame: Z },
  connections: [
    {
      id: 101,
      kind: 'revolute',
      partA: 1,
      partB: 3,
      limit: [-1, 2],
      reference: 0.25,
      target: 0.75,
      turns: 2,
    },
    {
      id: 102,
      kind: 'prismatic',
      partA: 1,
      partB: 3,
      limit: [-0.5, 1.5],
      reference: 0.25,
      target: 1,
      turns: 0,
    },
  ],
  unaffected: { body: 'bodyB', joint: 'jointBC', connection: 103 },
  functional: { id: 201, partA: 1, partB: 3 },
});
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
const add = (a, b) => a.map((n, i) => n + b[i]);
const sub = (a, b) => a.map((n, i) => n - b[i]);
const transpose = (m) => m[0].map((_, i) => m.map((r) => r[i]));
const mv = (m, v) => m.map((r) => dot(r, v));
const mm = (a, b) => a.map((r) => transpose(b).map((c) => dot(r, c)));
const world = (body, endpoint) => ({
  anchor: add(body.position, mv(body.rotation, endpoint.anchor)),
  axis: mv(body.rotation, endpoint.axis),
  frame: mm(body.rotation, endpoint.frame),
});
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const eq = (a, b) =>
  Array.isArray(a) &&
  Array.isArray(b) &&
  a.length === b.length &&
  a.every((n, i) =>
    Array.isArray(n)
      ? eq(n, b[i])
      : Number.isFinite(n) && Number.isFinite(b[i]) && Math.abs(n - b[i]) <= 1e-12,
  );
const endpointEqual = (a, b) =>
  eq(a.anchor, b.anchor) && eq(a.axis, b.axis) && eq(a.frame, b.frame);
const clone = (x) => JSON.parse(JSON.stringify(x));
// Authored expected post-rebuild observation, not an actual runtime report.
const expected = freeze(
  fixture.connections.map((c) => ({
    connection: clone(c),
    bodyA: 'newA',
    bodyB: 'bodyB',
    localA: clone(fixture.newLocalA),
    localB: clone(fixture.localB),
    unaffected: clone(fixture.unaffected),
    functional: clone(fixture.functional),
    oldBodyRetired: true,
    oldJointRetired: true,
    newJointCreated: true,
    noStepDuringRebuild: true,
    noPublicationDuringRebuild: true,
  })),
);
function inspectReference(report, index) {
  if (index !== 0 && index !== 1) return false;
  const e = expected[index],
    c = fixture.connections[index];
  if (
    !report ||
    !same(report.connection, c) ||
    report.bodyA !== e.bodyA ||
    report.bodyB !== e.bodyB
  )
    return false;
  if (!same(report.unaffected, e.unaffected) || !same(report.functional, e.functional))
    return false;
  if (
    ![
      'oldBodyRetired',
      'oldJointRetired',
      'newJointCreated',
      'noStepDuringRebuild',
      'noPublicationDuringRebuild',
    ].every((k) => report[k] === true)
  )
    return false;
  if (!report.localA || !report.localB) return false;
  const a = world(newA, report.localA),
    b = world(index === 0 ? unchangedB : fixture.prismaticB, report.localB);
  if (
    !endpointEqual(a, fixture.expectedWorldA) ||
    !endpointEqual(b, index === 0 ? fixture.expectedWorldA : fixture.expectedPrismaticB)
  )
    return false;
  const distance = dot(sub(b.anchor, a.anchor), a.axis);
  return Math.abs(distance - (index === 0 ? 0 : 0.25)) <= 1e-12;
}
function verifyIncidentReference() {
  const results = [],
    check = (name, pass) => results.push({ name, pass: Boolean(pass) });
  check(
    'old parent endpoint world',
    endpointEqual(world(oldA, fixture.oldLocalA), fixture.expectedWorldA),
  );
  check(
    'part endpoint world',
    endpointEqual(world(worldA, fixture.localA), fixture.expectedWorldA),
  );
  check(
    'new parent endpoint world',
    endpointEqual(world(newA, fixture.newLocalA), fixture.expectedWorldA),
  );
  check(
    'unchanged neighbor endpoint',
    endpointEqual(world(unchangedB, localB), fixture.expectedWorldA),
  );
  check(
    'prismatic neighbor endpoint',
    endpointEqual(world(fixture.prismaticB, localB), fixture.expectedPrismaticB),
  );
  // Independent inverse transform reconciles the literal new anchor/frame.
  const inv = transpose(newA.rotation);
  check(
    'new anchor inverse',
    eq(mv(inv, sub(fixture.expectedWorldA.anchor, newA.position)), fixture.newLocalA.anchor),
  );
  check('new axis inverse', eq(mv(inv, fixture.expectedWorldA.axis), fixture.newLocalA.axis));
  check('new frame inverse', eq(mm(inv, fixture.expectedWorldA.frame), fixture.newLocalA.frame));
  for (let i = 0; i < 2; i++) {
    const name = fixture.connections[i].kind,
      r = clone(expected[i]),
      before = JSON.stringify(r);
    check(name + ':reference', inspectReference(r, i));
    check(name + ':immutable observation', JSON.stringify(r) === before);
    const bad = (label, edit) => {
      const x = clone(r);
      edit(x);
      check(name + ':negative ' + label, !inspectReference(x, i));
    };
    bad('old body ref', (x) => {
      x.bodyA = 'oldAB';
    });
    bad('same body', (x) => {
      x.bodyA = x.bodyB;
    });
    bad('stale local anchor', (x) => {
      x.localA.anchor = clone(fixture.oldLocalA.anchor);
    });
    bad('axis reversal', (x) => {
      x.localA.axis = [-1, 0, 0];
    });
    bad('frame reset', (x) => {
      x.localB.frame = clone(I);
    });
    bad('connection ID changed', (x) => {
      x.connection.id = 999;
    });
    bad('limit reset', (x) => {
      x.connection.limit = [0, 0];
    });
    bad('reference reset', (x) => {
      x.connection.reference = 0;
    });
    bad('target reset', (x) => {
      x.connection.target = 0;
    });
    bad('turn counter changed', (x) => {
      x.connection.turns += 1;
    });
    bad('unaffected body replaced', (x) => {
      x.unaffected.body = 'replacement';
    });
    bad('unaffected joint replaced', (x) => {
      x.unaffected.joint = 'replacement';
    });
    bad('functional retarget', (x) => {
      x.functional.partB = 9;
    });
    bad('old body not retired', (x) => {
      x.oldBodyRetired = false;
    });
    bad('old joint not retired', (x) => {
      x.oldJointRetired = false;
    });
    bad('missing new joint', (x) => {
      x.newJointCreated = false;
    });
    bad('hidden step', (x) => {
      x.noStepDuringRebuild = false;
    });
    bad('premature publication', (x) => {
      x.noPublicationDuringRebuild = false;
    });
    bad('nonfinite anchor', (x) => {
      x.localA.anchor = [NaN, 0, 0];
    });
  }
  return results;
}
export { fixture, expected, inspectReference, verifyIncidentReference };
