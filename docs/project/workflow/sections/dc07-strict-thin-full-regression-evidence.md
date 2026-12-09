# DC07.7J — Strict thin codec full regression evidence

**Disposition:** full hosted regression PASS for bounded private qualification; final scoped review and guarded integration pending. Integrated baseline a82f5fc98c7eceed6220f4efc99434b1b13e2e7d, exact qualified source f307aa77567cd7958369b81a23a1ebf2ee2d5cca, documentary predecessor 41e947463f239a749a0263f92e12de361546b365. [Lease](dc07-qualification-plan.md), [Focused evidence](dc07-strict-thin-focused-evidence.md), [Prior full evidence](dc06-complete-leaf-full-regression-evidence.md).

Run [48409258847](https://github.com/djakuzi/build-and-break/actions/runs/48409258847), job 148679997526, workflow commit 0aaa7863358fc739767bc41514868b4c3c4b5447 on stage11/dc07-strict-thin-full-hosted-verification-v1, completed success 2026-12-09T21:31:38Z. Full decoded log 1161965 characters inspected. Ubuntu24.04, Node24.23.0, npm11.21.3, TS6.0.3, Vite8.4.1, Playwright1.65.2, Chromium159.0.8154.6, fast-check4.10.2. Exact checkout and environment, lock regeneration, dependency install and clean-tree assertions passed. Temporary workflow retains previous50 gates in exact order plus typecheck-client after typecheck-game and dc07-strict-thin after dc06-complete-leaf. All52 ordered F10_GATE markers exactly match pinned workflow with exit0.

| # | Gate | Exit |
| ---: | --- | ---: |
| 1 | filter-gravity | 0 |
| 2 | contact-observation | 0 |
| 3 | force-substeps | 0 |
| 4 | world-query-negative-control | 0 |
| 5 | direct-query | 0 |
| 6 | mass-inertia | 0 |
| 7 | shape-frame | 0 |
| 8 | private | 0 |
| 9 | architecture-actual | 0 |
| 10 | integrated | 0 |
| 11 | lifetime | 0 |
| 12 | joint-snapshot | 0 |
| 13 | handle-reuse | 0 |
| 14 | public-physics | 0 |
| 15 | public-geometry | 0 |
| 16 | public-simulation | 0 |
| 17 | f09 | 0 |
| 18 | boundary-fixtures | 0 |
| 19 | declaration-fixtures | 0 |
| 20 | policy-fixtures | 0 |
| 21 | resolver-fixtures | 0 |
| 22 | cross-resolver-fixtures | 0 |
| 23 | graph-fixtures | 0 |
| 24 | type-context-fixtures | 0 |
| 25 | graph-partition | 0 |
| 26 | typed-topology | 0 |
| 27 | typed-graph-change | 0 |
| 28 | typed-rigid-groups | 0 |
| 29 | typecheck-game | 0 |
| 30 | typecheck-client | 0 |
| 31 | typecheck-tests | 0 |
| 32 | ph08-synthetic | 0 |
| 33 | ph08-native | 0 |
| 34 | ph08-production | 0 |
| 35 | dc02-definitions | 0 |
| 36 | dc02-resources | 0 |
| 37 | dc02-permissions | 0 |
| 38 | dc02-discrete-commands | 0 |
| 39 | dc02-context | 0 |
| 40 | dc03-held-binding | 0 |
| 41 | dc04-result-event | 0 |
| 42 | dc05-scoped-state | 0 |
| 43 | dc06-complete-leaf | 0 |
| 44 | dc07-strict-thin | 0 |
| 45 | lint | 0 |
| 46 | format | 0 |
| 47 | root-check | 0 |
| 48 | e2e | 0 |
| 49 | build | 0 |
| 50 | artifact | 0 |
| 51 | inventory | 0 |
| 52 | static-bytes | 0 |

| Suite | Node cases | Chromium cases | TS nondeclaration closure | Disposition |
| --- | ---: | ---: | ---: | --- |
| DC02 Definitions | 60 | 60 | 10 | PASS |
| DC02 Resources | 48 | 48 | 16 | PASS |
| DC02 Permissions | 60 | 60 | 15 | PASS |
| DC02 Discrete Commands | 72 | 72 | 21 | PASS |
| DC02 Context | 64 | 64 | 25 | PASS |
| DC03 Held Binding | 80 | 80 | 18 | PASS |
| DC04 Result Event | 112 | 112 | 40 | PASS |
| DC05 Scoped State | 128 | 128 | 21 | PASS |
| DC06 Complete Leaf | 144 | 144 | 21 | PASS |
| DC07 Strict Thin | 176 | 176 | 14 | PASS |
| Total named DC executions | 944 | 944 | Not additive | 1888 |

All ten suite TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers individually unique. Exact ordered expected IDs and counts, unique nonempty names, exact case keys id/name/pass, all pass=true, failures=[], full Node/Chromium result equality; browser159.0.8154.6, errors=[], external=[], unexpected=[]; diagnostics=[], platform=[], unique actual closure paths; cleanup scratchRemoved=true/serverListening=false/browserConnected=false. Nine prior TYPES/NODE/DISPOSITION objects exactly equal actual DC06 regression log (job148623323642); DC07 closure equals all14 leased production paths, C001–C176 exact. DC07 scope DC07_QUALIFICATION_ONLY_STRICT_THIN_CODEC, 176 per environment /352 total; property cases include600 trials per environment plus separate reproducibility probe, not an additional named-case denominator. 1888 is named DC executions only, not whole repository test/assertion count.

PH02_WORLD_EXPECTED_FAILURE_CONFIRMED exactly once (expected negative control, not positive world-query capability); PH08_GATE_EXITS node=0 browser=0 exactly once, synthetic/native/production gates all exit0. F10_LOCK_REGENERATION_PASS exactly once. Installed Rapier0.21.0 Apache-2.0 exact prior hashes: LICENSE 4c05555705e3efde601fb1252ae48f1d63992af8a8fb8947745b7fa834e8f519; dist/rapier.mjs 02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0; dist/rapier_wasm3d_bg.wasm 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. Lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d. No F10_FORMAT_CANDIDATE. Static bytes checked OK: 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c dist/assets/index-DbEGdB_2.js; 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 dist/index.html. F10_ADVISORY exit0/error null, reported vulnerabilities info/low/moderate/high/critical/total all0; dependencies prod27/dev205/optional29/peer0/peerOptional0/total231. Advisory informational, not a gate or universal safety claim.

Prior scope audit confirmed all652 baseline blobs unchanged, exact17 leased Client leaves, all675 qualified source blobs preserved at documentary predecessor, only focused evidence added after tested source. Prior documentation audit67 relative links in seven documents resolved. This evidence write adds one documentation leaf only. No tests rerun by evidence write. Final review must independently recheck branch ancestry, path/line totals, relative links and exact qualified blobs before integration.

**Residual holds:** actual Q05/G3-thin and Q06/G4, approved live profile/owner predicates, actual semantic wire reasons and terminal ledger, authenticated route/seq, transport/resource/authority proof, public Core/Match seam, PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 remain OPEN. All72 live reservations disabled. No public API, dependencies, permanent CI or C2/C3 approval. DC07.8 next: scoped final review and guarded nonforced integration, DC08 handoff.
