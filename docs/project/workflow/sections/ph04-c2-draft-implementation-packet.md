# PH04.C2 — current baseline implementation review packet (DRAFT)

**Disposition:** PROPOSED / BLOCKED / NOT_RUN. Preparation only. No material decision, active implementation lease or runtime evidence. Stage11 IT03/M02, WP-PHYS-DRIVE-WORK, CHG-PH04-PASSIVE-PUBLIC-V1, PHY-A09–11, Q02/Q03. Owner roles: Project Architecture, Engine Physics, Game Machines consumer; Game and Client regression consumers; independent technical verification remains required. [Decision #2](https://github.com/djakuzi/build-and-break/issues/2); governance [#5](https://github.com/djakuzi/build-and-break/issues/5) is a separate proposal, not a prerequisite substitute.

Baseline `017a647a7964ad77b589b6c04957cc3269b355ac`; review branch `stage11/ph04-c2-draft-review-v1`; historical evidence pin `23e5dcb4bf036902ebd1618f1a41d5f135dc6a86`. Remote-only file and Git identity checks, no local clean worktree or installed toolchain claim. This leaf is a non-normative draft, not a supersession of approved architecture. [Specification](https://github.com/djakuzi/build-and-break/blob/23e5dcb4bf036902ebd1618f1a41d5f135dc6a86/docs/project/workflow/sections/ph04-passive-joint-contract-specification.md), [engineering review](https://github.com/djakuzi/build-and-break/blob/23e5dcb4bf036902ebd1618f1a41d5f135dc6a86/docs/project/workflow/sections/ph04-passive-joint-contract-review.md), [inventory](https://github.com/djakuzi/build-and-break/blob/23e5dcb4bf036902ebd1618f1a41d5f135dc6a86/docs/project/workflow/sections/ph04-passive-joint-consumer-inventory.md), [readiness](https://github.com/djakuzi/build-and-break/blob/23e5dcb4bf036902ebd1618f1a41d5f135dc6a86/docs/project/workflow/sections/ph04-post-ph08-readiness-review.md). Applicable [DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [change control](../rules/changeRule.md), [8.26](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md), [Engine Physics](../../../engine/sections/physics.md) (owner contract remains unchanged). Root/Engine/Game/Client AGENTS and relevant Engine/Game skills directly read; no provider skill-loading claim.

## 1. Proposed exact implementation leaf inventory, not granted write permission

| Path | Baseline Git blob / status |
| --- | --- |
| engine/src/physics/world/world.types.ts | 613f226aef5c6628cdcef75729ad2a0d2ce8943f |
| engine/src/physics/world/createPhysicsWorld.ts | d850d29a6cb03208a3c909177eba323a4bdd2369 |
| engine/src/physics/index.ts | 1f90df37dc6e918cba644e3243beab340e70e30c |
| engine/src/index.ts | c1063606f532f59ea45ccb462c38e118fe400d76 |
| engine/src/physics/backend/rapier.adapter.ts | a8cbf7476d28110ec5660e8bd7fe1b7ef9691433 |
| engine/src/physics/backend/rapier.generated.js | 306399c17c8888a6f0a3868daa04032a023195da |
| engine/src/physics/backend/rapier.generated.d.ts | 5271e6df2083760bece4304fdab25231cca3a1cf |
| tests/architecture/private-rapier.mjs | f042e0f3dd04301d665c944b10d4683b802f1656 |
| engine/tests/qualification/ph04PublicPassiveJoints.mjs | absent, exact path fetch 404 |
| game/tests/qualification/ph04PublicPassiveJointsConsumer.ts | absent, exact path fetch 404 |

All eight existing blobs agree with the previously reconciled baseline. Protected package.json ec0a26e013e3a9531956dd290495f998c77368e5, package-lock.json ea3b59db4eb3a64ce689456122b6a611ae2b258e, engine/tsconfig.rapier.json f698bfd8ad9c783d1d475ecc2ae81bd8af9dd93a. No production Game/Client changes, no dependency change, no broad path lease. Generated files compiler-only. No disposable CI workflow authorized by this draft. Recheck exact HEAD and protected leaves before any approved edit.

## 2. Sequencing proposal

1. After approval, resolve exact test/oracle revisions and one writer lease; check actual current consumer graph and exact installed SDK declarations in qualified environment. Current blob identity does not prove complete consumer graph.
2. Append ten neutral types and one factory; separate literal profile, preserve all previous unions. Update exact private checker lists (baseline lines 127, 153–164, 205, 215–216, 229) for seven public functions/44 types, seven generated value imports, ten authored type imports, exact annotated return. No deny-list change.
3. Add separate private passive registry and native acquisition; retain PH01–03 helpers and error behavior. Admission before mutation; frozen original tokens; independent World only; actual frames from native readback; zero multibody; topology seal; full surviving relation verification after removal; terminal faults. Reuse arithmetic only where equivalent to approved bounds. Existing PH03 COM/quaternion tolerances and EventQueue lifecycle are not compatible substitutes.
4. Generate both projections via actual existing compiler workflow and verify exact private checks. New Game consumer imports @engine only; no gameplay integration.
5. Freeze candidate SHA, exact test denominators and mutation anchors before execution. Run all applicable tests in approved environment; inspect diff, evidence, cleanup and consumer closure before any integration decision. Do not merge historical evidence branch. Rollback boundary is discard of isolated unintegrated candidate after preserving failed evidence; no force-reset, no destructive cleanup, no promise of automatic rollback of native state.

## 3. Acceptance matrix (planned, no execution)

| ID | Proposed oracle and exit |
| --- | --- |
| P01 | 24 main motion worlds: N=1/2/4, two kinds, supported/free, both signs, 30 logical ticks; 1680 explicit native steps per environment. Verify every step, exact ordinal/dt, independent copied world frame reconstruction, rate/coordinate, signs and unaffected body, counts and immutable reads, against specification section 5. |
| P02 | Single-joint sign, reversed axis, swapped endpoints, q/-q and bounded undamped limits; no artificial settling requirement. Freeze exact fixture denominator and reach/excursion oracle before execution. |
| N01–N06 | Factory/config/runtime; invalid body; invalid joint; identity and endpoint/duplicate guards; capacity 32/33; topology seal/frozen retained outputs/independent worlds/disposal. Full before/after state and native mutator counts, stable errors and next valid operation after rejection. Exact scenario counts pending. |
| F01–F10 | Existing proposed acquisition, partial body/collider, joint creation/frame, removals, step and post-free controls; separate survivor and no publication after fault. Supplemental before/throwing native free control distinguishes attempt from completed release, no retry and no fabricated leak-free result. Exact anchors and denominator pending. |
| T01 | ES-only compile, neutral declaration closure and exact negative diagnostics wrong ref/profile and hidden private/deep alias. No suppressions. |
| R01 | All 60 inherited DC11 gates and relevant historical passive frame/lifetime/initial-rate controls, plus new qualification. Exact historical commands [recorded](https://github.com/djakuzi/build-and-break/issues/2#issuecomment-7599239340). Preserve original helper assertions and expected-negative PH02 world query; historical static byte digests not automatically replaced. |

P/N/F/T/R labels are local planning groups, not new canonical risk/assertion IDs. Runtime expected PASS is contingent on actual evidence; all new execution remains NOT_RUN. Exact historical DC11 checkout 18cd4fd276408a8b39a09c0b7f6b0f59a881272e; [run](https://github.com/djakuzi/build-and-break/actions/runs/48514784694), [workflow source](https://github.com/djakuzi/build-and-break/blob/ea9d37c330f9b764ecc0561c52f8bd6265eee755/.github/workflows/dc11-input-faults-full-regression.yml). Historical Ubuntu 24.04, Node 24.23.0/npm 11.21.3, locked Rapier 0.21.0; exact candidate runtime/browser/runner, commands, approved resource/timebox and evidence destination must be frozen before execution. Prior PH04 evidence is scoped and not new public qualification.

## 4. Ready boundary

Pending: actual reviewed C2 owner decision and applicable independent review; current consumer closure; exact execution environment and authorization; complete fixture case counts, reviewed anchors and active path lease. No code change from this packet. No new source risk closure. PHY-A09 remains bounded native only; PHY-A10/11 PARTIAL/BLOCKED; Q02/Q03/M02 OPEN. C3 Jolt/work/CCD, TR02 and TR08 remain separate. This draft must not be used to authorize itself or to represent an approved implementation. Next action after reviewed approval: rebaseline, freeze candidate implementation/test packet and execute authorized bounded scope.

## 5. Exact-main static source inventory (actual readback, runtime NOT_RUN)

Recursive Git tree GET at exact baseline `017a647a7964ad77b589b6c04957cc3269b355ac` returned 938 entries, including 792 blobs, truncated=false. Selected every blob beneath engine/src, game/src and apps/client/src with extension ts/tsx/mts/cts/js/mjs/cjs/vue: 139 paths (Engine 12 including generated JS/d.ts, Game 82, Client 45). Fetched all 139 at the exact commit; every returned blob SHA matched the tree, no missing fetches. This denominator is source-file inventory, not compiled module count or complete repository/config/test inventory.

For 127 Game/Client sources, line-based literal scan for @engine, path fragments engine/src and engine/, Rapier/@dimforge and named existing/proposed physics factories/runtime functions and selected world interface names. Two matching paths only:
- game/src/game/createGame.ts:1 — import { createFixedStep, getNextTick } from '@engine';
- game/src/game/validateGameConfig.ts:1 — import { createFixedStep } from '@engine'.

No direct literal physics factory/SDK match in this selected Game/Client source scope; both matches are Time consumers via the Engine barrel. Engine root reexports both Time and Physics; therefore even these Time consumers require actual barrel/runtime regression, and absence of direct physics imports does not establish absence of transitive loading. Static Engine import/export line inventory confirmed the public factory uses generated adapter values and authored types; private SDK literal imports in authored adapter and generated JS; qualificationWorld uses generated projection. Re-read private-rapier.mjs lines 116–242: exact six physics values/34 types, two imports in factory (six generated values/eight authored types), explicit return map. Candidate additive changes remain pending, no validator edits.

Limitations: literal source scan is not TypeScript AST/resolver equivalence, dynamic/reflective closure, complete test/config coverage or runtime qualification. Current consumer closure is partially prepared, not PASS; run actual architecture and required consumer checks on authorized candidate. No source/lock/CI changes, no material decision or new implementation lease. All earlier holds and historical failures remain.

## 6. Retained regression source-anchor compatibility (actual static counterexample)

At exact baseline 017a647a7964ad77b589b6c04957cc3269b355ac, read PH01/02/03 public qualification runners, PH01 integrated boundary, world lifetime, joint snapshot and handle reuse; PH08 native/production runners and selected architecture/foundation validators. Found source-text coupling that the existing ten-leaf proposal must preserve, not silently repair in legacy test files.

| Historical control | Exact condition | Baseline occurrence count | Hypothetical appended block |
| --- | --- | --- | --- |
| ph01WorldLifetime.mjs:256–263 | world.step(); in whole projection, unique replaceOnce | 1 | 2 (conflict) |
| ph01HandleReuse.mjs:28–39 | const handle = native.handle; in whole projection, exactly three creation sites | 3 | 4 (conflict) |
| ph03PublicSimulation.mjs:77–83 | world.free(); in suffix starting at function simulationVector(value, cap), unique replaceOnce | 1 | 2 (conflict) |
| ph03PublicSimulation.mjs:82–83 | queue.free(); and world.step(queue); in same suffix | 1 each | 1 each |
| ph02PublicGeometry.mjs:77–85 | world.free(); in bounded slice createGeometryRegistry to simulationVector | 2 | 2 |

Actual string-count experiment on baseline generated JS blob 306399c17c8888a6f0a3868daa04032a023195da, comparing original text to original plus a synthetic string containing function passiveExample(world,native) { const handle = native.handle; world.step(); world.free(); }. The appended string was never written to a file, compiled or executed. This demonstrates anchor collisions, not a candidate regression result or evidence of any physical effect.

Proposed review disposition: preserve existing legacy function bodies and exact test anchors; separate passive resource/registry identifiers for semantic clarity and independently scoped fault instrumentation. Do not select cosmetic code spelling merely to bypass a test or redefine its oracle; verify exact anchor cardinalities and full retained gates against compiler output. If a necessary implementation genuinely requires modifying legacy instrumentation scope, stop and request a separately reviewed path/fixture amendment with equivalent independent controls, never silently change tests. PH01–03 public runners each require four public declaration files, no native/private leakage, exact wrong-ref/profile and hidden-import diagnostic codes; preserve those requirements and original runners. No claim that all 73 enumerated architecture/Engine/Foundation/selected Game test files were read; this was targeted anchor review. New C2 remains BLOCKED/NOT_RUN; no material approval or source mutation.

## 7. Derived main-matrix denominators (static arithmetic only)

From exact historical specification section 5 and the reviewed pre-step AB/BC/B reconstruction fixture: enumerate N=1/2/4 × revolute/prismatic × supported/free × sign +/-; 24 unique scenario identities, eight at each N. Each scenario creates A,B,C,D, then replacement B; creates AB,BC, replacement AB, then reconstructed AB,BC; removes AB once, B once, cascading two incident joints and B collider. Supported A is fixed/colliderless, free A dynamic. The proposed public fixture authors initial rates through descriptors, not historical post-creation setters.

| Planned main-matrix metric | Per runtime | Node + Chromium if both execute |
| --- | ---: | ---: |
| Worlds | 24 | 48 |
| Explicit steps N=1 / 2 / 4 | 240 / 480 / 960 | 480 / 960 / 1920 |
| Explicit steps total | 1680 | 3360 |
| Body / collider / joint creations | 120 / 108 / 120 | 240 / 216 / 240 |
| Explicit joint / body removals | 24 / 24 | 48 / 48 |
| Cascaded joint / collider removals | 48 / 24 | 96 / 48 |
| Live body / collider / joint entries before final disposals, summed across worlds | 96 / 84 / 48 | 192 / 168 / 96 |
| Minimum post-step observations: step / two joints / four bodies | 1680 / 3360 / 6720 | 3360 / 6720 / 13440 |

Actual static JS enumeration verified unique scenario IDs and balances: 120-24=96 bodies, 108-24=84 colliders, 120-24-48=48 joints. These are expected logical operation/read counts for the selected main fixture only, not named assertion counts, allocation-attempt counts, native setter/getter counters, measured solver results or proof of leak-free disposal. Extra pre-step reads, negative/fault cases, independent native predecessor regressions and supplemental limit scenarios excluded.

Capacity combinatorics: labels 0..31, star pairs (0,1)..(0,31) plus (1,2) give 32 distinct unordered non-self pairs. Pair (1,3) is a distinct 33rd candidate. Actual static enumeration confirmed all endpoints within range and unique pairs. The capacity fixture requires compatible admitted body/joint descriptors, before-step only; the graph count alone does not establish native admission or motion. No capacity thresholds changed. Body and collider capacity failures must distinguish applicable reachable conditions; with one collider per dynamic body and max32 bodies, an independent collider-only overflow with body capacity still available is not reachable under this proposed profile. Do not invent a successful standalone collider allocation API or mislabel the combined 33rd dynamic-body rejection. Preserve the joint-only overflow control separately.

The existing six negative groups and F01–F10 plus supplemental disposal-attempt/completed-release controls are retained. No exact native injection anchors or final per-case test denominators claimed before candidate source exists. No extra contract, fixture implementation, approval, test execution or independent reviewer claim. This arithmetic section does not alter the previous READY boundary. All new runtime evidence remains NOT_RUN.
