# PH08 — Solver contact attribution API gap

**Disposition: BLOCKED for angular contact-moment attribution.** This is an API feasibility record, not a production change or backend adoption decision. Current repository baseline `7d79336eaad7d4243b0926d59a6aa12b670322f4`; pinned dependency `@dimforge/rapier3d-compat@0.21.0`.

## Upstream JavaScript surface

The official Rapier 0.21 JavaScript documentation distinguishes geometric contacts from contacts processed by the constraints solver:

- [Advanced collision detection](https://rapier.rs/docs/user_guides/javascript/advanced_collision_detection_js/) describes geometric contact manifolds and a separate solver-contact list.
- [`TempContactManifold` API](https://rapier.rs/javascript3d/classes/TempContactManifold.html) exposes `numContacts()`, `contactImpulse(i)`, `localContactPoint1/2(i)`, `numSolverContacts()`, `solverContactPoint(i)`, `solverContactDist(i)`, and `solverContactTangentVelocity(i)`. It does not expose `solverContactImpulse(i)`.
- [`IntegrationParameters` API](https://rapier.rs/javascript3d/classes/IntegrationParameters.html) lists its public accessors but no `contactClustering` getter/setter.
- [Integration parameters guide](https://rapier.rs/docs/user_guides/javascript/integration_parameters/) says 3D contact clustering defaults to true, merges nearly parallel contact manifolds into solver clusters, and warns that geometric-contact impulses do not reflect solver-applied impulses when clustering applies. The solver cluster representation is required.

The upstream warning is directly relevant: a geometric contact point and its reported geometric impulse cannot be treated as the actual solver point/impulse pair when clustering is active. The JavaScript wrapper exposes solver-point positions but not the impulse associated with each solver point, nor the solver-cluster total needed to reconstruct a wrench.

## Local experimental evidence

- PR #41, exact run [49433757508](https://github.com/djakuzi/build-and-break/actions/runs/49433757508): two child collider tokens each received positive geometric normal impulse observations. Their sum closed against measured linear momentum in the frozen frictionless two-cube impact fixture. This is a bounded aggregate/linear result.
- PR #42, exact run [49436685385](https://github.com/djakuzi/build-and-break/actions/runs/49436685385): the first impact manifold exposed two geometric points and four solver points. The geometric-point moment reconstruction failed angular-momentum closure for all six substep/order cases. The best pre-step residual norms were 0.001740, 0.000871 and 0.000219 N·m·s at N=1/2/4, all outside the frozen per-component tolerance. No tolerance was widened.

The scalar force integral and total normal impulse remain corroborating aggregate evidence only. They do not establish point of application or torque.

## Isolated alternative fork assessment — not adopted

An isolated Node-only probe evaluated `@absolutejs/rapier3d@0.21.0`, without adding it to the project dependency graph or lockfile. [CI 49438962471](https://github.com/djakuzi/build-and-break/actions/runs/49438962471) completed 12 executions: N=1/2/4, both collider registration orders, and contact clustering enabled/disabled. The package exposed a public `contactClustering` setting and a separate `solverContactPair` query, but no per-solver-contact impulse accessor.

The package build manifest reported upstream source base `b716d375efc0201003f0cd9ef7168eee0b62c177`, engine 0.36.0, collision library 0.31.1 from an AbsoluteJS Parry revision, WASM SHA-256 `f1a909f788cc332e4ed8a4af3da1f38c84fd9bd995aa1ffe85dd9bee36f04050`, and `solverChanges: true`. This is an unofficial distribution with a modified native kernel, not an API-only wrapper patch.

For this fixture, toggling contact clustering produced identical pre-step moment residuals: 0.001740, 0.000870 and 0.000211 N·m·s at N=1/2/4. The maximum selected-sign linear impulse residual was below 9e-7 N·s. The fork's solver-point query still supplied positions without corresponding applied impulses; no per-point wrench closure was established. This result is a research probe, not a full Node/Chromium or PH01–PH12 qualification.

**Decision: reject adoption for now.** The fork does not close the missing solver-point/impulse correspondence and changes the native solver/collision kernel. Its use would introduce a second physical implementation without satisfying the required observation contract. Keep official `@dimforge/rapier3d-compat@0.21.0` pinned. Do not treat a public clustering toggle or equal point counts as proof of impulse correspondence.

## Required future contract

A solver-wrench observation must preserve, per actual solver contact:

- exact collider/body endpoint tokens and canonical pair orientation;
- copied world-space solver anchors on both endpoints, with documented frame and contact-skin semantics;
- copied normal impulse vector and tangential impulse vector (or a mathematically complete equivalent);
- contact/cluster identity, substep index and actual dt;
- explicit absence/unsupported states rather than zero-filled values;
- immutability and safe retention after callback return and world disposal.

The adapter must not infer a correspondence between geometric and solver arrays by index. Qualification must verify linear and angular impulse closure, pair reversal, contact clustering on/off where supported, compound sub-shapes, Node/Chromium parity, cleanup and exact native build identity.

## Options and decision

1. **Upstream-supported API:** request or wait for a supported JavaScript binding that exposes solver-cluster contacts and their applied impulses, including a public contact-clustering control if needed.
2. **Maintained fork:** the evaluated AbsoluteJS distribution is insufficient and not adopted. Reconsider only a fork that exposes actual per-solver applied impulses and is independently audited for source ancestry, license, security, build reproducibility, native kernel hash, API completeness, test coverage, release cadence and full physical regression.
3. **Alternative backend:** evaluate only against the same immutable Engine contract and full PH01–PH12 regression matrix.

Do not use the wrapper's raw WASM object, private SDK APIs, guessed solver-point ordering, analytic substitutions presented as measured reactions, or post-hoc tolerance widening. The current decision is to keep official Rapier 0.21.0 pinned and T1/T3 blocked until a solver-wrench source is qualified.
