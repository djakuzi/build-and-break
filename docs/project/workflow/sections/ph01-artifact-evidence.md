# PH01.1 — Actual Rapier artifact and native compatibility evidence

**Owner:** Engine Physics / Verification. **Experiment completed; negative outcome for production admission.** PH01 / PHY-A01–02 remains BLOCKED, Q02 NOT_RUN as a complete gate. Stage11 / IT03 / M02 / WP-PHYS-NATIVE-WORLDS. Main baseline `9cf22e3f272601ce7fe171282119a47bcbfb95f8` (Q01 scoped PASS); final experimental source `09b0a807713982140d0805597ac9e047e5c736a2`, tree `bd3a605f4e6cfc5f9648b7d0c2d23d7a70295295`. Work ref stage11/ph01-native-worlds. Read-only remote baseline and branch; no workstation or local checkout qualification. No production package, source, gate, manifest or lock change. No native adapter admitted, no actual public opaque token contract, no complete PH01 or Q02 claim.

Sources: [task packet](ph01-native-worlds-plan.md), [F09](f09-headless-evidence.md), [8.11 native qualification](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [5.6 selected candidate](../../../stages/05-tech-stack/06-physics-engine.md), [6.8 physics](../../../stages/06-architecture/08-physics-architecture.md), [8.25 DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [actual declaration checker](../../../../tests/architecture/boundary-declarations.mjs). Test-only [artifact runner](../../../../engine/tests/qualification/ph01ArtifactQualification.mjs) and [shared native probe](../../../../engine/tests/qualification/ph01NativeProbe.mjs).

## 1. Actual artifact and provenance

Exact registry npm view, pack, scratch lock and scratch npm ci all exit 0; no package scripts executed, no transitive dependency, no alternative solver. All three native attempts acquired the exact selected @dimforge/rapier3d-compat@0.21.0. Registry declared license Apache-2.0; LICENSE 11343 bytes, text begins Apache License Version 2.0. Registry repository dimforge/rapier, gitHead b716d375efc0201003f0cd9ef7168eee0b62c177; registry signature and provenance metadata observed, **not independently signature/attestation verified**. Do not equate metadata with build-to-source reproducibility or full redistribution clearance. Registry resolved https://registry.npmjs.org/@dimforge/rapier3d-compat/-/rapier3d-compat-0.21.0.tgz; tarball integrity matched actual SHA512 and generated scratch lock. 54 package files, unpacked 15038573 bytes. Scratch lock v3 has root plus exactly one package; no root lock change.

| Item | Bytes | SHA256 |
| --- | ---: | --- |
| npm archive | 4990881 | e036e2e958b8d314b5731cbae256d3c4e42198cda8a56bf3b25fce983ded05b4 |
| scratch package-lock.json | — | f866d84727c13eac920f371a47412860ce7470afc5a9c9f4ac790eebfd208c17 |
| LICENSE | 11343 | 4c05555705e3efde601fb1252ae48f1d63992af8a8fb8947745b7fa834e8f519 |
| dist/rapier_wasm3d_bg.wasm | 3082103 | 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b |
| dist/rapier_wasm3d.js | 342560 | 871d3ad44d82a952daa79dd98b62748c2f1fea4d0d38f737693a7bc5dba3c21e |
| dist/rapier.cjs | 4343409 | fca22b2f33d4e88d2992215f42df6312093476db7fea4197816fb8e4ce17cba4 |
| dist/rapier.mjs | 4340292 | 02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0 |

Archive integrity: `sha512-tCl1HPGwOhn5aCQbgqWbOH+Nx/5fnr3IPAnzQuR7zIhC/raqi2yxC6LhvZqjdI2El5hQgY5RDAwDrAjAi2FdPA==`. Embedded WASM decoded from CJS and ESM equals external WASM SHA256/bytes above. Root-only export: types ./dist/rapier.d.ts, require ./dist/rapier.cjs, import ./dist/rapier.mjs; no reviewed headless-only declaration subpath. No scripts or dependencies. Separate artifact and notice inventory will be required if later admitted to root.

### Declaration file hashes (45 observed)

| Path | SHA256 |
| --- | --- |
| dist/coarena.d.ts | 725e23eb72608995aa389ae6acbd6f719c13a8eae665c1e6c0012b0e6675803c |
| dist/control/character_controller.d.ts | 9e8315c9f474d0b4960792b6c12ed4c10aef49758f2c7e400425877860c06da0 |
| dist/control/index.d.ts | 924ad716eea184c044910281e437cbb3a22802d0bb5e4ab02da6d7cd384762bf |
| dist/control/pid_controller.d.ts | b891ce0325ce16c36a440ee3ff2aa967c9b2b8a5479ea21120e7e9b8218cbee8 |
| dist/control/ray_cast_vehicle_controller.d.ts | 448c4cfcf9a15895d6506fc4acb12d770f5d12ec2aad7821ef108a60d76f15ef |
| dist/dynamics/ccd_solver.d.ts | f103aa89570932ae3d2257763cc9de257e608ed33ae052edf11aecdf2fe5c6c4 |
| dist/dynamics/coefficient_combine_rule.d.ts | ff3b75425ae1a5e723087a077061883092b7c8b87ca39418ae9e901f19fe2338 |
| dist/dynamics/impulse_joint_set.d.ts | 7725508db200d2294ccd0037713496f093093abaa0fcdf651212147597efc577 |
| dist/dynamics/impulse_joint.d.ts | a1aff477394dbc65568d0870ab89ffbdfb33f2ba7244f3c818ff0886f820c385 |
| dist/dynamics/index.d.ts | fc56cbf2661969c926ebbb4b099ba58cac44a2f204ee51656096764c0cfb4e09 |
| dist/dynamics/integration_parameters.d.ts | 8c3c37ea2972a4835100ab6e6d2687b4c8c0b828f9f600821813e602e8fcf952 |
| dist/dynamics/island_manager.d.ts | 555d769b11e202f31d2ed3524300ee6c266b82920865456527731b5de7824170 |
| dist/dynamics/multibody_joint_set.d.ts | 887ba0d3284d495a6b9be7f933570e3d8155ae4af580bede84f4eabc44085395 |
| dist/dynamics/multibody_joint.d.ts | ae09009ba5f98a51d14cb8d7443b253e8792f25d0ec38123c735fd76404e53ae |
| dist/dynamics/rigid_body_set.d.ts | a168d96fc6c209a82269ecd9c761513f857e4b52162304d72ea87654624f79cf |
| dist/dynamics/rigid_body.d.ts | fba7353bae14afb9d22a355660ff346cab33627626d84c3d520cf3267e1e1695 |
| dist/dynamics/soft_body_set.d.ts | c06b58b0563d88256550f5bf216ee913be85419f13aec3d3b7a5e20c2408e6ee |
| dist/dynamics/soft_body.d.ts | a2e4260ea869de8f853a8b6c5f725c3d12c4ce52fb3440035bde65504a479420 |
| dist/exports.d.ts | 025e7d2d5951e63fdb1d32875f95a6afc5ffacc89255fc6544bb914ad0cc2898 |
| dist/geometry/broad_phase.d.ts | 5870e3157e830b643508a95d61547765e0bb6e62cfa3c7f52d224f4e78a36900 |
| dist/geometry/collider_set.d.ts | f7a6e6e727a72a4f5c1d33a13b444a1aa5ed3b51d5d69fedbbba89fc3cdef21a |
| dist/geometry/collider.d.ts | fc595f8e8f1a1106aaed0f377c63f0dd2d2d88d25e0b88a860c1e975677ea75e |
| dist/geometry/contact.d.ts | 1766cb07e0fa8b0eadcc1f3c0431d4d400cf441c7eb1a9ded1f523ff6badfd3d |
| dist/geometry/feature.d.ts | 2e8a26bcf5dcc690d5bcd53bcb268fc9841d730ba7a6d6d2deea219b684a1fd9 |
| dist/geometry/index.d.ts | c4901a47ca09589f782af8f7f73bf4102c53cf10f07f36f02c7fe5b81b0ab897 |
| dist/geometry/interaction_groups.d.ts | 5f3f913e4942c29f5c924f12ba42661d4fe52ca21f8d00ab8b5cb58d402066fa |
| dist/geometry/narrow_phase.d.ts | 4789e2241ff3e1f113f4a30e480f394ba66e71f2cb3c64a494bad9ad9e212d64 |
| dist/geometry/point.d.ts | 6bee78f28570d268b7b850df501d88bb4f29791bd67bc9d015cab1472cfdbdf2 |
| dist/geometry/ray.d.ts | dcd44303a53f9345cc57728c1c31c7261966f59a6abfa9364b8e7d08215c4bab |
| dist/geometry/shape.d.ts | b0e43db4e4bb5f72fccaff3bb4bd6151e67f8587e98352a1f5263b104946a8b6 |
| dist/geometry/toi.d.ts | 61d02f90b3ebd4824c095baa86a6982fd771873d3c664ab98f6376dfead914f3 |
| dist/init.d.ts | eda2bd8fb187e2087babff76ef5b01a7cc8c563ee7d2749f9e3dc91245bc4f57 |
| dist/math.d.ts | bdb9c07fca94b2c8a03b3a6a17f7e3e98622f6df0de15c8cfce9a508dd7182d4 |
| dist/pipeline/debug_render_pipeline.d.ts | bb9dc8e4761e623d2ea89d5a77ca332b2d40bbb22b5672134c94daf09f84ded5 |
| dist/pipeline/event_queue.d.ts | 53e67e99cef9780c2c4acb445494f60df3908f98cd1c3e74359ca230480f1ba6 |
| dist/pipeline/index.d.ts | c4b89c3eeef14aa0c0fdf471ffc31918b2488ed751718cb67e5278f71d018b23 |
| dist/pipeline/physics_hooks.d.ts | b540920dc7cb3fcd9f337cb53c2e30e029d1dd0a7fe0529229302dff4248a70b |
| dist/pipeline/physics_pipeline.d.ts | 983de8c13b87d358ce7fc313fd9b42b6984469376b7c995077de357c4a04aff5 |
| dist/pipeline/query_pipeline.d.ts | d6f67708340458125b830c5c7ccbc99321a713fddea99e58077377dc15378010 |
| dist/pipeline/serialization_pipeline.d.ts | 3c9cfaa21c1af78a7c013f464c188aebc291c17b38bfe49e67655e7e3b560df0 |
| dist/pipeline/world.d.ts | 427ab396be6d8a628bac322ce8bdf7792a5ff0e3a161c64e5de1f1434d40079d |
| dist/rapier_wasm3d_bg.wasm.d.ts | 54955c83fb2b1443bbcda61b18669bcdb520b527fc53c8bb21fce2402787d742 |
| dist/rapier_wasm3d.d.ts | 2f6b7f3ed27b9d94695969a3592548e15dd3550f03031fd90b6badcbf5b1bd63 |
| dist/rapier.d.ts | d38a78daa72781b6fe046cd95e76c55924b4acde46409ca9705ca326642d2b10 |
| dist/raw.d.ts | d8c9d61ab63a35b5db813dddfee3c29b2fe4bf9504758a4fe8b20d4a44382824 |


## 2. Actual native observations

Final run [47952803048](https://github.com/djakuzi/build-and-break/actions/runs/47952803048), job 147095008918, workflow commit 551a67872de056157979f6f107418ae5319f9252. Qualified Ubuntu24.04 hosted x86_64, Node v24.23.0, npm 11.21.3, TS6.0.3 pinned root; actual Chromium 159.0.8154.6. Source checkout exact; root lock SHA256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83 retained. Prior [47952223150](https://github.com/djakuzi/build-and-break/actions/runs/47952223150) source c62cf763eca4d3f03143d3907a1437756b38fbce, native 15/15 each, declaration FAIL and two formatting failures. [47952514428](https://github.com/djakuzi/build-and-break/actions/runs/47952514428) source a532605266bb46416ac8c208ae7dacb6c0748b4d, native 16/16 each, narrowed declaration experiment FAIL and remaining format issue. Exact formatter output applied, final rerun confirms format PASS. All overall run failures preserved, no synthetic success or suppression.

Two real worlds, zero gravity, linear/angular damping zero, sleep disabled, dt=1/60 s, one ball collider radius0.5 density1 per dynamic body, vA=1 and vB=2 m/s, no contacts. Independent analytical expected x=v*t, absolute tolerance0.0002 m (fixture only). Native Node and browser returned same values in these runs; no cross-platform bitwise guarantee. Browser bundled experiment 4339592-byte JS plus 114-byte HTML in initial run; actual loopback server and pinned headless Chromium, crossOriginIsolated=false, no page errors or external requests. Not client production build or Q15 size/performance evidence.

| Observation | Expected | Observed (Node and Chromium) |
| --- | ---: | ---: |
| 60 A steps | 1 | 0.9999992251396179 |
| B before its steps | 0 | 0 |
| 60 B steps | 2 | 1.9999984502792358 |
| B after A free and one further step | 2.033333333333333 | 2.033332109451294 |
| Restored B after one further step | 2.066666666666667 | 2.0666658878326416 |
| Original B after restored step | 2.033333333333333 | 2.033332109451294 |

Both simultaneous public init calls fulfilled; reported runtime version 0.21.0. Symbol.dispose available in both final environments. Initial worlds each counts body1/collider1; removal cascade yields 0/0; replacement native handle differs (observed 0 -> 2.121995791e-314, no assumption of equality/reuse); original handles not called after removal/free. Trusted native snapshot 2647 bytes, restored world counts1/1 and matching association via original body handle in this fixture, one-step continuation, original unaffected. Every acquired world freed, ownedRemaining=0, cleanup errors=[] in both runs. These are explicit ownership observations, not measurement of all native heap allocations or long-run leak absence.

Observed public method presence: fixed/dynamic/kinematic position/velocity descriptors; cuboid/ball/capsule/cylinder/convexHull; setDensity/setMass/setSensor; step/free/removeRigidBody/removeCollider/createImpulseJoint/castRay/intersectionsWithShape/takeSnapshot/restoreSnapshot; fixed/revolute/prismatic JointData and EventQueue. Presence only except operations actually exercised above; joint force/work, query freshness, sensor mass, rotated mass/tensor and native event/controller lifecycle remain later tests. No invented API or native restore from untrusted bytes.

## 3. Reproduced blocker: actual declaration closure

Standalone exact TS6.0.3 compiler, target ES2022, strict, types:[], skipLibCheck:false, moduleResolution Bundler, import actual package root, instantiate actual World contract. Original ES2022 exit2, 49 diagnostics (41 TS2550 for Symbol.dispose, remaining TS2304/TS2503). Narrow candidate ES2022 + ESNext.Disposable exit2, eight diagnostics; one additional ES-only lib, no DOM/Node library files admitted, no other external declaration paths. Actual Symbol.dispose runtime support confirmed. **Neither compiler profile satisfies the current production declaration policy.**

| Location in dist/rapier_wasm3d.d.ts | Missing types |
| --- | --- |
| 1976 | RequestInfo, URL, Response, BufferSource, WebAssembly |
| 1979 | WebAssembly |
| 2881 | BufferSource, WebAssembly |

The root declaration export brings generated raw WASM bindings into closure; merely using compat init does not avoid the type errors. Production root configs still ES2022/types:[]; no fake ambient types, skipLibCheck, DOM/Node leak or unsupported deep SDK import. No dependency/policy admission even though runtime probes pass. Prior two corrective experiments (narrow lib and repeat with exact formatting) retain negative evidence. Native experiment failure exit1 is intentionally nonpassing; PH01.1 is completed as a bounded experiment with disconfirmed compatibility hypothesis, not a passing dependency gate.

## 4. Final observed results and residual scope

| Check | Result |
| --- | --- |
| Exact registry/pack/scratch lock/scratch ci | exit0 |
| Native Node | 16/16 PASS |
| Native Chromium | 16/16 PASS |
| ES2022 declaration probe | exit2, 49 diagnostics |
| ES2022+ESNext.Disposable | exit2, 8 diagnostics |
| Overall experiment | exit1 (required declaration compatibility FAIL) |
| npm run lint | exit0 |
| npm run format:check | exit0 |
| npm run check | exit0, typecheck/architecture/lint/format/test PASS; actual headless contexts PASS; 19/19 Vitest |
| Disposable scratch cleanup / root lock and git integrity | confirmed |
| Fresh root E2E/build/artifact | NOT_RUN; no client/production input changed |
| Actual private adapter/typed opaque refs and failure retry | NOT_RUN |

PHY-A01 direct native initialization/isolation/free evidence PASS within test-only fixture; full assertion remains BLOCKED pending actual private adapter, no SDK public exports and ownership contract. PHY-A02 native removal/restore observations only, actual wrong-world/stale token/handle reuse rejection NOT_RUN; no assertion closure. ARCH-PHYR07/08/14, TS-PER06/09, ROAD-PFQR01/02 remain OPEN, no complete PH01, Q02, G5, M02 or AC06/09/13 pass. No root integration of failed admission; 374 M01/F09 baseline blobs unchanged in working source, no workflow or dependency in main, all modifications in isolated experiment branch. No release.

## 5. Next eligible corrective work

PH01.2 must address the declaration incompatibility before root activation. Prefer reviewing exact supported headless-compatible entry/artifact or a separately reviewed private SDK boundary that retains genuine vendor type checking and independent actual ES-only public closure; do not hide errors using ambient shims, skipLibCheck, blanket DOM libs, unapproved package patches or unchecked casts. If original architecture cannot be satisfied with selected artifact, record explicit material decision and verify permitted alternative packaging or solver in a new bounded packet, one solver at a time. No automatic version switch. Only after compatible actual evidence may F10 dependency/lock/notice admission, opaque ref adapter and actual PHY-A01/A02 negative tests proceed. No PH02 native work until PH01 exit. Independent eligible work requires its own scope and prerequisite check.
