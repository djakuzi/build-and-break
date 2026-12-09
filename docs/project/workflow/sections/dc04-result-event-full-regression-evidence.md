# DC04.7J — Full regression evidence

**Disposition:** owner-local full regression PASS; actual live WP-DOMAIN-RESULT-EVENT remains OPEN. Stage11 IT04/M02/Q05, L04/L07/L10, DC-A03/05/06/07. [Full plan](dc04-result-event-full-regression-plan.md), [First focused result](dc04-result-event-focused-first-result.md), [Qualification](dc04-qualification-plan.md), [DC03 evidence](dc03-held-binding-full-regression-evidence.md). Exact tested source 490acbfb076804783526291a6fb8b46852ce5e10, audited work acf310830aa69fc3e6c26a55b8a94064e318fb72, unchanged main 92cb0391d2b635ac28f66e519e9a3cc3c01d7d83. Temporary workflow 00bcf9a5c478edeabbc6a9af7370fd576f7d3618, [run48372085662](https://github.com/djakuzi/build-and-break/actions/runs/48372085662), job148546741872, branch stage11/dc04-result-event-full-hosted-verification-v1. Completed success; decoded log 1005701 characters. Workflow matches frozen YAML byte-for-byte; source to work diff only full plan document. Remote-only evidence, no local execution claim.

## 1. Actual ordered gate results

| Gate | Exit |
| --- | ---: |
| filter-gravity | 0 |
| contact-observation | 0 |
| force-substeps | 0 |
| world-query-negative-control | 0 |
| direct-query | 0 |
| mass-inertia | 0 |
| shape-frame | 0 |
| private | 0 |
| architecture-actual | 0 |
| integrated | 0 |
| lifetime | 0 |
| joint-snapshot | 0 |
| handle-reuse | 0 |
| public-physics | 0 |
| public-geometry | 0 |
| public-simulation | 0 |
| f09 | 0 |
| boundary-fixtures | 0 |
| declaration-fixtures | 0 |
| policy-fixtures | 0 |
| resolver-fixtures | 0 |
| cross-resolver-fixtures | 0 |
| graph-fixtures | 0 |
| type-context-fixtures | 0 |
| graph-partition | 0 |
| typed-topology | 0 |
| typed-graph-change | 0 |
| typed-rigid-groups | 0 |
| typecheck-game | 0 |
| typecheck-tests | 0 |
| ph08-synthetic | 0 |
| ph08-native | 0 |
| ph08-production | 0 |
| dc02-definitions | 0 |
| dc02-resources | 0 |
| dc02-permissions | 0 |
| dc02-discrete-commands | 0 |
| dc02-context | 0 |
| dc03-held-binding | 0 |
| dc04-result-event | 0 |
| lint | 0 |
| format | 0 |
| root-check | 0 |
| e2e | 0 |
| build | 0 |
| artifact | 0 |
| inventory | 0 |
| static-bytes | 0 |

48/48 gates exit0, exact workflow order verified. All required setup steps passed. No format projection candidates.

## 2. Actual dual-runtime evidence

| Suite | Node | Chromium | TS closure |
| --- | ---: | ---: | ---: |
| DC02_DEFINITIONS | 60/60 | 60/60 | 10 |
| DC02_RESOURCES | 48/48 | 48/48 | 16 |
| DC02_PERMISSIONS | 60/60 | 60/60 | 15 |
| DC02_DISCRETE | 72/72 | 72/72 | 21 |
| DC02_CONTEXT | 64/64 | 64/64 | 25 |
| DC03_HELD_BINDING | 80/80 | 80/80 | 18 |
| DC04_RESULT_EVENT | 112/112 | 112/112 | 40 |
| Total named executions | 496/496 | 496/496 | — |

992 DC executions in this run, not assertion count or entire repository test count. Each suite actual ordered expected IDs once, unique names, all pass flags true, failures=[], full result object equality across Node and Chromium159.0.8154.6, compiler diagnostics/platform=[], browser errors/external/unexpected=[], cleanup scratchRemoved=true/serverListening=false/browserConnected=false, disposition PASS. PH08 synthetic/native/production gates passed separately; PH02 world-query expected failure confirmed as negative control, not positive query capability. First focused format-only failure retained, corrected focused8/8 and224/224 documented in full plan.

## 3. Reproducibility and residual holds

F10_LOCK_REGENERATION_PASS, installed Rapier0.21.0 Apache-2.0 with exact pinned LICENSE/JS/WASM hashes from frozen workflow, lock hash efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d. Static artifact checks passed for dist/assets/index-DbEGdB_2.js (043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c) and dist/index.html (7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78). Advisory exit0, reported vulnerabilities total0; informational at run time, not an additional gate or future security assurance. Deprecation warnings for punycode retained, not failed gate. No permanent workflow, dependency or public entry changes. No actual live Construction effect, authoritative admission/visibility, native P0–P11 integration, actual Match recovery/wire size/neutral release proof. No Q05/Q06/PH04/Q02/Q03/M02 closure or C2/C3 approval. This evidence qualifies the bounded candidate only; final scope audit and guarded integration remain separate. Next DC04.8.
