# PH03.7 — Final acceptance and integration conditions

**Decision: PASS — bounded engineering acceptance of exact qualified source; guarded integration pending.** Stage11 / IT03 / M02 / Q02. Main baseline 6135ffe4f983343b3ae92d45e527e887a5c28a30; exact formatted qualification candidate e49afeb4c5fc707af6c292d7d696d99b77af00e3. Temporary workflow 3c259468f3dcac84de2eff4d53743aaa1f2fae9c, [CI 48114193628](https://github.com/djakuzi/build-and-break/actions/runs/48114193628) in progress at preflight. The historical preflight below is retained; the final result supersedes its pending disposition. No separate human approval claimed.

## Evidence chain

- [Requirements and fixture policy](ph03-step-contacts-forces-plan.md)
- [Force/substep plan](ph03-force-substep-plan.md) and [actual evidence](ph03-force-substep-evidence.md)
- [Contact observation plan](ph03-contact-observation-plan.md) and [actual evidence](ph03-contact-observation-evidence.md)
- [Filter/gravity plan](ph03-filter-gravity-plan.md) and [actual evidence](ph03-filter-gravity-evidence.md)
- [Public verification preflight](ph03-public-verification-preflight.md)
- [Approved bounded contract, implementation, compiler and qualification history](ph03-neutral-contract-candidate.md)
- Prerequisites [PH01](ph01-final-acceptance.md), [PH02](ph02-final-acceptance.md); source [8.11 roadmap](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md).

## Confirmed prerequisite and intermediate evidence

| Evidence | Actual outcome | Scope |
| --- | --- | --- |
| Native final regression 48108110583 | 31/31 gates, A06 189, A07 82, A08 374 checks and 1875 steps per environment | Direct native fixture only |
| Private compiler 48111343665 | PASS, 103 compiler files/43 vendor files, issues=[] | Neutral declaration/byte projection; not runtime |
| Adapter baseline 48111694393 | 30/31, PH02 public geometry 76/76 both environments; injection suffix count failure | Test harness regression preserved |
| Public runtime 48112825483 | 2707 checks and 1631 published substeps each environment; eight injected controls; 30/32 full gates | Public bounded profile PASS, format/root-check failed; PH02 harness fix PASS |
| Hardened focused run 48113852611 | 2735 checks and 1632 published substeps each environment; ten injected controls | Exact pre-format hardened candidate 9c9c447bf279aeb474b1aec5562a910f56f47c3e; one focused gate PASS |
| Exact final regression 48114193628 | PENDING | Require all32 exit0 at pinned e49afeb4c5fc707af6c292d7d696d99b77af00e3 |

Confirmed focused run: positive diagnostics=[]; platform diagnostics=[]; expected four wrong-type/profile 2345 diagnostics and three hidden-import 2305/2305/2307 diagnostics. Node/Chromium mandatory case lists and step counts agree, ownedRemaining=0, cleanupErrors=[], browser errors/external=[]. Fault injection is controlled Node orchestration evidence, not proof of actual native deallocation or heap lifetime. No bitwise cross-platform state equality required.

## Roadmap assertion trace and residual boundaries

| Assertion | Verified intermediate evidence | Residual limitation |
| --- | --- | --- |
| PHY-A06 | N=1/2/4, one Game fixture logical tick at 60Hz, one impulse 2 Ns and aggregate 6 N on 2 kg body; v=1.05, persistent 1.10, clear unchanged; torque omegaZ=.05; wrong repeated impulse and divided force oracles rejected in hardened candidate | No production logical tick scheduler, arbitrary integrators, general force-at-point or motor contract |
| PHY-A07 | Copied collision/force/manifold batches, actual dt and technical ordinal, both creation orders, collision start/end, canonical local point/normal mapping, immutable retained output, injected unmapped/null/nonfinite/overflow faults | Force vector not attributed to a particular body; no per-point force conversion, structural reaction, arbitrary manifold coverage or native queue memory bound |
| PHY-A08 | Seven filter scenarios per N, zero-density sensor, local gravity supplement/cancellation/lateral/scale, compound aggregate force and torque, freefall and explicit wake, mass/COM checks | No Game field/part semantic mapping, character/vehicle, measured internal stress or general compound shape admission |

Isolated contact impact in the previously passed public candidate: N1 step4 dt0.01666666753590107 force125.66370391845703 N, N2 step7 dt0.008333333767950535 force251.32740783691406 N, N4 step13 dt0.004166666883975267 force502.6548156738281 N. Each impulse2.094395160675049 Ns; forward normal +Y, reverse -Y. This is not a general force/impulse equivalence theorem.

## Bounded public implementation

Separate createPhysicsSimulationWorld('ph03-simulation-v1',config), neutral types and technical opaque identity tokens, no Rapier SDK exposure. N=1/2/4 immutable, one native step per call, base gravity zero or (0,-9.81,0), solver iterations4, maxCCD substeps1. Fixed floor and dynamic centered ball/unit cube/two unit cubes, optional massless sensor on centered cube; zero damping/friction/restitution, restricted initial positions and velocities, explicit collision/solver masks and gravity scales. Up to32 bodies/64 colliders, admitted layouts at most2 per body. Topology closes after first successful publication; no removal, arbitrary editing, snapshot or joints. Explicit aggregate replacement, impulse, sleep and translation/velocity operations only. Bounded copied channels (64 records each and separate cumulative geometric/solver point caps64). Post-native integrity fault terminates world without publishing failed batch/ordinal; no rollback or retry. Queue and World independently owned, explicit cleanup attempts at most once.

## Final gate and documentary handoff

Before acceptance read actual final run/job/logs, check all32 gate exits, candidate SHA and hashes, positive/negative types, public/native counts, cleanup, browser errors and external requests, PH01/PH02/F09, exact original World-query negative control, architecture/private byte equality, format/root check, E2E/build/artifact/inventory/static bytes. Preserve failures and distinguish targeted from full runs. If successful update this report and relevant README, Engine index/physics/time/verification, workflow index, module boundaries and PH03 parent plan; retain historical scope and reconcile only explicitly superseded statuses. Verify relative links, documentary-only delta from exact qualified candidate, main ancestry and authorized path inventory. Guarded non-force fast-forward only after actual acceptance. No temporary hosted workflow, config/manifest/lock or unrelated owner edits.

PH03 acceptance can establish bounded PHY-A06–08 only. Q02/G5-small remains OPEN until PH04 constraints/motor/work feasibility; Q03/M02 remain OPEN, no general structural or gameplay qualification, no release. Do not mark broader source risks closed. Main unchanged at preflight.

## Final qualified result — PH03.6 accepted

Exact source e49afeb4c5fc707af6c292d7d696d99b77af00e3, temporary workflow 3c259468f3dcac84de2eff4d53743aaa1f2fae9c, [CI 48114193628](https://github.com/djakuzi/build-and-break/actions/runs/48114193628), job147647034690 SUCCESS. All32 gate exits zero: filter-gravity, contact-observation, force-substeps, world-query-negative-control, direct-query, mass-inertia, shape-frame, private, architecture-actual, integrated, lifetime, joint-snapshot, handle-reuse, public-physics, public-geometry, public-simulation, f09, boundary-fixtures, declaration-fixtures, policy-fixtures, resolver-fixtures, cross-resolver-fixtures, graph-fixtures, type-context-fixtures, lint, format, root-check, e2e, build, artifact, inventory, static-bytes. No formatting remediation outstanding. Native189/82/374 checks per environment; public2735 checks and1632 published substeps per environment, matching mandatory check names, zero ownedRemaining/cleanup errors, Chromium159.0.8154.6 errors/external empty. Ten injected Node controls PASS. Positive/platform diagnostics empty; four expected2345 and hidden2305/2305/2307. Rapier0.21.0 Apache-2.0, installed lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d, WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. Private compiler103 files/43 vendor files, issues=[]; exact generated JS SHA256 87aa3e42d2f2c516f61d044da9e6a13360f82bfb26272420e4afee2947890104; declarations SHA256 013f9651e9f1032cf61b0f7411578d100bace615ed148eb8b74154937681ee2e. Advisory npm audit --omit=dev exit0, reported zero vulnerabilities at execution; not a general security assurance. PHY-A06–08 PASS bounded, PH03.6 accepted. PH03.7 documentary handoff and guarded main integration pending. Q02/G5-small OPEN (PH04 required), Q03/M02 OPEN. Earlier compiler and harness/format failures retained in evidence chain.

## Documentary handoff and guarded integration review

Documentary handoff at e2091cbcf37de1bf89ecf328f5d6dbd945eb63c3: GitHub Compare from exact qualified source e49afeb4c5fc707af6c292d7d696d99b77af00e3 reports ahead10/behind0 and exactly nine authorized Markdown files; no code, tests, generated output, workflow or configuration changes after qualification. Main baseline6135ffe4f983343b3ae92d45e527e887a5c28a30 comparison ahead65/behind0,33 changed files within recorded PH03 scope. Relative link audit of nine handoff documents: all63 distinct relative target paths verified by exact repository reads, zero missing (path existence only, not fragment validation). No temporary workflow or dependency/config change. Guarded non-force fast-forward is authorized subject to exact main baseline and final documentation-only ancestry checks. PH03 bounded acceptance PASS; PH04 is next, Q02/Q03/M02 OPEN. Integration must be confirmed by actual main readback, not this pre-update statement.

Guarded integration precheck initially stopped before ref update because manually recorded expected file count34 was incorrect. Exact Compare returned 33 paths, all within the reviewed inventory, with ahead66/behind0 and zero prohibited paths. Count corrected above; rerun guarded checks against exact final document commit. No main ref update occurred during the rejected precheck.
