# F09 — Actual headless boundary qualification evidence

**Decision:** F09 / IT02 / Q01 PASS for the bounded headless qualification profile only, subject to exact final documentary handoff readback and guarded integration. M02 is NOT accepted; Stage11 continues. This is a real runtime fixture with an empty physical world, not a mock solver, a playable game, or a full Game API. No new normative scope or blanket risk closure.

**Owner:** Engine / Game / Architecture / Verification. **Date:** 2026-12-08. WP-FOUND-HEADLESS-QUALIFICATION. S17/S22, AC03/AC11/AC13 impact tags, FT-A14–16. Baseline M01 `6b1246b0d251a52e7ec339359a3a1df76c43e2ee`; qualified source `56917ac46734b80e6f12f46dd69baecc9ccdc92e`, tree `e09b3e6471aa1838e401cda968ac316fa4be1159`. Work ref stage11/f09-headless-qualification. [Task packet](f09-implementation-plan.md), [M01](m01-final-acceptance.md), [F09 and FT assertions](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [IT02 and DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [Q01 register](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md).

## 1. Scope and actual source contract

F09 minimum actual fixture allowed by 8.10: real public import, independent init/step/dispose, source/declaration closure, independent IDs/state/history and locale parity; native initialization only when relevant to the selected minimum seam. Do not equate this with HF/Q10, native Q02/Q03 or normal player gameplay. Reopened [Engine](../../../stages/06-architecture/05-engine-core.md), [Time](../../../stages/06-architecture/09-time-and-simulation-infrastructure.md), [Game](../../../stages/06-architecture/10-game-core-and-public-api.md), [participants](../../../stages/06-architecture/13-participants-commands-and-events.md), [history](../../../stages/06-architecture/26-state-history-and-recovery.md), root and owner AGENTS and relevant canonical skills.

- Engine root `@engine` exposes two actual Time operations and iFixedStep type. Valid 30/60/120Hz fixture rates; derive duration; next safe tick or reject. Pure ES2022, no ambient time, native SDK or instance singleton.
- Game root exposes createGame and explicitly named headless qualification types; async creation, normalized immutable fixed roster of 1–2 positive safe integer participant IDs, independent ready/paused/faulted/disposed lifecycle, one coherent tick per successful step, read-only tick/revision/roster/time. Fixture has no live addressable entities and no ECS/Physics operations, commands or active systems; no general Full/Limited capability. Fixed roster IDs scoped to instance, not proof of actual live entity allocation, stale reference/restore or dynamic participant policy.
- State owner holds fixture immutable read checkpoints/history records, explicit cadence, max 20 retained entries and logical byte limit up to 32MiB. Charge 64 + 8 per roster ID is fixture logical accounting, not JS heap measurement; oversize skipped, disabled distinct, eviction and capture failures do not relabel committed tick. History read only; no opaque general Full Snapshot restore, no native continuation or participant projection. This is not a third production scope.
- Actual fixture public types contain no Engine technical handles; state module owns its types, no reverse core imports. No new dependency, public game deployment or speculative SDK. Source candidate 11 new production TS leaves (5 Engine, 6 Game), 2 owner test leaves, separate required F09 runner, coordination plan. Main baseline 358 blobs, candidate 373, 358 identical path/mode/blob hashes, 15 new regular files, no deletions or modified previous files. No workflow in candidate. All source changes exact to task packet.

## 2. Execution environment and actual runs

Local preflight Node22.16.0/npm10.9.2/TS5.8.3, git ls-remote exit128 (DNS failed). Required qualified Node24.23.0/npm11.21.3/TS6.0.3. Used user-authorized, isolated temporary hosted runner per M00 precedent; Ubuntu24.04 x86_64, exact pinned checkout/setup-node action SHAs, contents:read, no persisted credentials, no deployment, branch stage11/f09-hosted-verification only. Actual final run [47950857324](https://github.com/djakuzi/build-and-break/actions/runs/47950857324), job 147088254510, workflow commit `56db2d411d50a7ecc853a423d1e3fad0e54459ae`, checkout exactly qualified source above; Node v24.23.0, npm 11.21.3, Linux 7.0.0-1018-aws x86_64. Exact lock SHA256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83 verified before and after. Locked npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000 succeeded; clean checkout/diff confirmed. No local workstation qualification.

| Run | Source | Disposition |
| --- | --- | --- |
| [47949615519](https://github.com/djakuzi/build-and-break/actions/runs/47949615519) | a510d6adb053455d29c3038bc73caf3696ceda6f | Initial real fixture/root/build/Chromium PASS; strengthened actual negative runtime/import controls still needed |
| [47950141427](https://github.com/djakuzi/build-and-break/actions/runs/47950141427) | 173cc4bcbaf02481b71fde43808dfb40cd6a6c44 | FAIL format; shell errexit interrupted later checks; retained |
| [47950405008](https://github.com/djakuzi/build-and-break/actions/runs/47950405008) | 317dbb18eb69de47065e8e36e287a6c079eb0c98 | Actual negatives and 36/36 boundary fixtures PASS; format FAIL, root gate fail-fast; diagnostic git diff base unavailable in shallow checkout; retained |
| [47950700724](https://github.com/djakuzi/build-and-break/actions/runs/47950700724) | 317dbb18eb69de47065e8e36e287a6c079eb0c98 | Read-only actual Prettier output; formatting-only final change, not a full gate |
| [47950857324](https://github.com/djakuzi/build-and-break/actions/runs/47950857324) | 56917ac46734b80e6f12f46dd69baecc9ccdc92e | SUCCESS; final actual full applicable checks, no failed mandatory check |

Final workflow explicitly collects individual exit codes while keeping aggregate failure; previous failures never relabeled. Job log contains actual F09_SCOPED_EXECUTION_PASS; source candidate checkout never modified. The intentionally failed fixture is isolated in a temporary directory, not a failed main candidate test. No temporary workflow retained in source tree.

## 3. Exact final evidence

| Command / check | Exit / observed result |
| --- | --- |
| npm ci | 0, qualified lock verified |
| npm run typecheck | 0, ACTUAL_TYPECHECK_PASS, 9/9 contexts, both actual headless PASS |
| npm run architecture:check:actual | 0, ACTUAL_ARCHITECTURE_SCOPE_PASS; 13 production vertices, 9 runtime edges, 22 type-inclusive edges, 0 file/owner cycles, 0 closure violations, 22 resolver comparisons, issues/blockers 0 |
| Headless declaration closure | Engine PASS roots5/files62/exports3/issues0; Game PASS roots6/files68/exports9/issues0 |
| npm run lint | 0 |
| npm run format:check | 0 |
| node tests/foundation/f09-headless-qualification.mjs | 0; actual8, reportControls4, actualNegative2, recovery2 |
| node tests/architecture/boundary-gate.fixtures.mjs | 0; 36/36 existing integrated fixture cases |
| npm run check | 0; all five stages PASS, F06_REQUIRED_REPORT required11/observed11/passed19/collected19 (11 baseline +8 F09) |
| npm run test:e2e | 0; 13/13 actual Playwright Chromium, qualification:false normal run |
| npm run build | 0 |
| npm run artifact:check | 0, STATIC_ARTIFACT_SCOPE_PASS, 63529 bytes, issues0 |
| npm run artifact:inventory | 0, FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS, 27 notices |
| Lock integrity / git diff / clean status | 0, package-lock verified at three boundaries |

Counts are different evidence sets, not summed as unique tests. Exact production artifact equals accepted M00 by both paths, lengths and SHA256: assets/index-DbEGdB_2.js 63190 / 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c; index.html 339 / 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78. Static UI does not yet consume Game; unchanged artifact is scope/consumer regression, not gameplay proof. Fresh F09 runtime checks resolve the M01 regression gap for this exact source, not a retroactive M01 run.

### FT-A14–16
- FT-A14: PASS. Actual eight named owner tests required independently of synthetic baseline. Four altered report controls rejected. Real failing expectation on actual a.step() in disposable identical source copy (expected 9 rather than 1) produced nonzero exit and named actual test failure; gate rejected, restored copy passed. No source mutation persisted.
- FT-A15: PASS for minimum actual profile. Real Engine public entry via @engine and Game public root import under browser/network global access traps; actual init/step/dispose. Two instances with same valid fixed roster IDs, independent frozen arrays/state/history, input ownership, pause/rejection/dispose, independent survivor. Actual production type/runtime closure as above. Actual disposable source copy seeded type-only Engine→Game import: OWNER_EDGE, nonzero, restored graph PASS. No native or live entity claim.
- FT-A16: PASS for minimum fixture. Different explicit external locale/navigator and LANG, differing actual Intl formatting, identical same-input seven-step semantic read and retained history. No locale/clock dependencies in actual headless closure. Not a complete locale/accessibility gate.

History tests exercise cadence, count/byte bound, oversized and disabled, immutable past read, no tick consumption while paused. Time tests cover unsupported rate, invalid/overflow tick, 30/60/120 rates and 120 actual successful steps per rate. Real test code and exact oracles: [Engine](../../../../engine/tests/time/fixedStep.test.ts), [Game](../../../../game/tests/headless/headlessBoundary.test.ts), [required evidence runner](../../../../tests/foundation/f09-headless-qualification.mjs).

## 4. Risk and gate dispositions

ARCH-PRR01 / ARCH-PRR11 ([principles](../../../stages/06-architecture/01-architecture-principles.md)), ARCH-RPR05 ([repository](../../../stages/06-architecture/02-repository-and-package-architecture.md)), ARCH-TESTR01 ([verification](../../../stages/06-architecture/39-testing-diagnostics-and-verification.md)), TS-NTR04 ([networking technology](../../../stages/05-tech-stack/17-networking-technologies.md)), TS-LAR01 ([locale](../../../stages/05-tech-stack/18-localization-and-accessibility.md)): scoped evidence as above, original risks remain OPEN for evolving actual source and full later acceptance. Q01 actual bounded headless seam accepted under original F09 minimum-fixture predicate; no independent entity allocation/native/full-state claim or blanket G6 PASS. Q02/Q03, Q05/Q06, Q07/Q08, Q09/Q10 etc remain NOT_RUN; M02 remains open. All candidate numeric choices subject to later owner feasibility and integration. No final performance/hardware/route/release claim.

## 5. Final integration and next work

Final DOC-only handoff exact leaves: README.md, docs/engine/index.md, docs/game/index.md, docs/engine/sections/verification.md, docs/game/sections/verification.md, docs/project/workflow/index.md, f09-implementation-plan.md and this report. Source, test, config, manifest, lock and original historical evidence must be byte/mode-identical to qualified source; read back all new/modified docs, resolve links, compare source tree and baseline, verify ancestry and guarded main fast-forward without force; no workflow copied. This report does not pretend the later ref update already occurred. If publication check fails hold main.

Next actual eligible risk-first package PH01 (Q02 physical feasibility) after Q01, exact owner/SDK/artifact/lock review and task packet. Separate DC01 and TR01 require their exact prerequisites; TR07 provider dossier independent with explicit approval constraints; no service activation. Stage11 not complete; overall stage count remains 11/17, not production percentage. No marker of complete project delivery.
