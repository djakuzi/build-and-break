# PH01.2b.1 — F10 Rapier lock candidate qualification

**Decision:** PASS for the exact locked dependency installation, installed artifact identity, notice inventory and existing F09/static regression scope. Candidate kept on isolated branch. PH01.2b.2 private compiler/graph integration remains pending; PH01 / PHY-A01–02 / complete FT-A18 not accepted; Q02 NOT_RUN as a complete gate. No production source import or native public API; main unchanged.

**Owner:** Engine Physics / Architecture / Verification; Game and Client build consumers. Stage11 IT03 M02, F10-Rapier scoped instance, WP-PHYS-NATIVE-WORLDS. Baseline main `9cf22e3f272601ce7fe171282119a47bcbfb95f8`; previous experiment handoff `1385a68bb65273c8bde8df680c160bd3aed1b94c`; qualified source candidate `0114397870f2291e1cd3e0934cd00030be7ee0e0`, tree `d2d283199a88a90a1210dfbae138315f4ba54e53`. Work ref stage11/ph01-native-worlds. Remote Git inspection, qualified hosted execution, no workstation claim. User delegated ongoing technical work; no release or external provider activation.

Sources: [exact task packet](ph01-f10-admission-plan.md), [PH01.1 artifact and failed direct typecheck](ph01-artifact-evidence.md), [PH01.2a isolated compiler experiment](ph01-boundary-compatibility-evidence.md), [F09](f09-headless-evidence.md), [8.10 F10](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.11 PH01](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [8.26 change control](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md), [F02 historical lock evidence](../../foundation/06-dependency-lock-qualification.md).

## 1. Exact dependency and notice delta

| File / evidence | Observed |
| --- | --- |
| [Root manifest](../../../../package.json) | Add only @dimforge/rapier3d-compat exact 0.21.0 to dependencies; vue and all 19 scripts, dev pins, engines unchanged |
| [Root lock](../../../../package-lock.json) | 231 -> 232 package records including root; 230 prior nonroot records identical; only root dependencies map changed; exactly one new package; no removed record |
| [License inventory baseline](../../../../tests/foundation/artifact-license-baseline.json) | 27 -> 28 exact records, all 27 previous records preserved; new Apache-2.0 LICENSE hash |
| Transitive/optional/peer/lifecycle additions | None in new lock record; original scratch package inspection reported no scripts/dependencies |

Candidate lock was constructed from actual PH01.1 npm-generated scratch record plus existing root records, then verified with actual npm regeneration. It was not originally produced by an npm root install. Exact dependency version 0.21.0, registry https://registry.npmjs.org/@dimforge/rapier3d-compat/-/rapier3d-compat-0.21.0.tgz, integrity `sha512-tCl1HPGwOhn5aCQbgqWbOH+Nx/5fnr3IPAnzQuR7zIhC/raqi2yxC6LhvZqjdI2El5hQgY5RDAwDrAjAi2FdPA==`. Existing root lock SHA256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83, new qualified lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d.

## 2. Actual hosted run

[Run 47954952469](https://github.com/djakuzi/build-and-break/actions/runs/47954952469), job147102421202, workflow `b6fc8c168b149170b4edf2824cee263fd6d9cdc3`. SUCCESS. Ubuntu24.04 hosted, Node v24.23.0, npm 11.21.3, TS6.0.3 pinned. Temporary workflow on stage11/ph01-hosted-verification, exact candidate checkout with pinned action SHAs, contents:read, no persisted credentials; no workflow copied to source tree.

- Actual npm install --package-lock-only --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000 in a disposable copy returned 0; cmp confirmed byte-identical lock. Marker F10_LOCK_REGENERATION_PASS.
- Actual npm ci with same strict flags returned 0. Installed version/license and exact SHA256 verified; actual ESM 02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0, WASM 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b, LICENSE 4c05555705e3efde601fb1252ae48f1d63992af8a8fb8947745b7fa834e8f519. All match PH01.1.
- npm audit --json --omit=dev --ignore-scripts returned 0, registry report error:null, total reported vulnerabilities 0 (info/low/moderate/high/critical all0). This is one actual registry observation for the queried runtime dependency scope, not security clearance, guarantee of no vulnerability, or dev dependency audit.
- SHA256 of root manifest/lock/.npmrc/notice inventory checked before and after; clean diff and tracked status verified.

| Actual check | Exit / scoped result |
| --- | --- |
| npm run check | 0; typecheck, architecture, lint, formatting, test PASS; 19/19 Vitest |
| npm run architecture:check:actual | 0; actual existing headless graph PASS |
| node tests/foundation/f09-headless-qualification.mjs | 0; actual8, reportControls4, actualNegative2, recovery2 |
| node engine/tests/qualification/ph01BoundaryQualification.mjs | 0; private/consumer compiler experiment, 4 negatives, Node8/8, Chromium8/8 |
| npm run test:e2e | 0; 13/13 real Chromium (normal run; qualification:false) |
| npm run build | 0 |
| npm run artifact:check | 0; STATIC_ARTIFACT_SCOPE_PASS, 63529 bytes, issues0 |
| npm run artifact:inventory | 0; FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS, 28 actual notice records, issues0 |
| Static byte identity | 0; exact F09 SHA256 for both output files |

Nine command gates returned exit0. These are separate evidence sets, not unique assertion counts to sum. The private boundary runner still installs and compiles a scratch copy of the exact package; it does not exercise production import. Root graph currently has no Rapier source edge, so this PASS does not demonstrate the proposed exception or full production SDK closure.

## 3. Actual artifact remains unchanged

| File | Bytes | SHA256 |
| --- | ---: | --- |
| assets/index-DbEGdB_2.js | 63190 | 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c |
| index.html | 339 | 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 |

Rebuild inventory: four Vue package modules, two generated helpers and three project modules; no Rapier module, no additional chunk or WASM in current client dist. License inventory includes installed Rapier, not proof it is shipped. Actual package LICENSE is present and hash-checked; embedded native third-party notices, source provenance and redistribution review remain explicit before release. Not a game-performance or distribution clearance.

## 4. Next bounded C2 integration design review

Current resolver scans every TS/Vue production source under engine/src, game/src and apps/client/src. Current headless declaration checker checks every scanned TS root using original ES2022 options, rejects all unreviewed external declarations, DOM and Node inputs; original Engine config includes all source TS. Current architecture gate compares project resolutions through TS, Vite and Vitest and external edges are separately visible. No broad bypass permitted. Candidate next design: exact Engine-owned private backend source with a dedicated genuine vendor compiler program, deterministic generated neutral JS/d.ts pair, explicit one-to-one source/artifact graph mapping. Every source file must be covered by either the unchanged ordinary headless program or the exact special program; graph must retain the private source vertex and runtime edge to the pinned SDK, and compare actual consumer resolutions to generated identity. Before choosing final paths, review typecheck fixtures, F09 disposable copy, Vite/Vitest and inventory rebuild inputs. Missing or stale pair must fail all applicable gates, not silently use older output. Candidate choice between tracked generated pair with byte verification and build-prepared output requires explicit review of build ordering and all disposable fixture paths; neither is implemented here. No new public physics API or policy exception authorized by lock success.

C2 record must version exact source-rule mapping ARCH-MD02/16–18/20 and owner/consumer impact, preserve existing checks, prove private source platform/API restrictions with actual symbol inspection and exact import allowlist, independent ES-only public/consumer compiler, real resolution and actual native runtime. Negative controls: direct import elsewhere, SDK public leak, direct DOM/platform/global access, unexpected dependency, unscanned private source, stale/missing generated output and drift in config. Preserve existing Foundation/F09 evidence and rerun affected regression. PH01.3 follows with native lifecycle, opaque token ownership, wrong-world/stale rejection and restore remapping. No PHY-A01/A02 or Q02 closure yet. Main stays at F09. All previous historical risks retained.
