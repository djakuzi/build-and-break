# DC09.7L — Lease/FIFO full regression evidence

**Disposition:** actual hosted full regression PASS for bounded private candidate; final scoped review and integration HOLD pending ancestry reconciliation. Original DC09 baseline 231d3e1b2855567a69cad3b62724e1fb59bb7c2f; exact tested source 40b757eb787219d3e3084f58c0df87dea550fdf9; documentary predecessor 7a0b7009b42b9c632fa03be1f3deb5378ded0a7d. [Qualification plan](dc09-qualification-plan.md), [focused evidence](dc09-lease-fifo-focused-evidence.md), [prior full regression](dc08-neutral-proof-full-regression-evidence.md).

## Actual execution

Run [48438352975](https://github.com/djakuzi/build-and-break/actions/runs/48438352975), job 148783064243, temporary workflow commit dc160f93ff2342b7b489cd2694fa0bc52b065f96 on stage11/dc09-lease-fifo-full-hosted-verification-v1, completed success. Decoded log 1253983 characters inspected; exact source checkout and lock regeneration confirmed. Actual 56 F10_GATE results all exit0, in order:

```text
filter-gravity contact-observation force-substeps world-query-negative-control
direct-query mass-inertia shape-frame private architecture-actual integrated lifetime
joint-snapshot handle-reuse public-physics public-geometry public-simulation f09
boundary-fixtures declaration-fixtures policy-fixtures resolver-fixtures
cross-resolver-fixtures graph-fixtures type-context-fixtures graph-partition
typed-topology typed-graph-change typed-rigid-groups typecheck-game typecheck-client
typecheck-tests ph08-synthetic ph08-native ph08-production dc02-definitions
dc02-resources dc02-permissions dc02-discrete-commands dc02-context dc03-held-binding
dc04-result-event dc05-scoped-state dc06-complete-leaf dc07-strict-thin
dc08-game-neutral dc08-client-input dc09-game-fifo dc09-match-authority
lint format root-check e2e build artifact inventory static-bytes
```

| Suite | Node | Chromium |
| --- | ---: | ---: |
| DC02 Definitions / Resources / Permissions / Discrete / Context | 60/48/60/72/64 | 60/48/60/72/64 |
| DC03 Held Binding | 80 | 80 |
| DC04 Result Event | 112 | 112 |
| DC05 Scoped State | 128 | 128 |
| DC06 Complete Leaf | 144 | 144 |
| DC07 Strict Thin | 176 | 176 |
| DC08 Game Neutral | 48 | 48 |
| DC08 Client Input | 112 | 112 |
| DC09 Game FIFO | 32 | 32 |
| DC09 Match Authority | 128 | 128 |
| Total common | 1264 | 1264 |

All 14 suites have unique required TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers (70 total), unique case IDs, all pass=true, failures=[], exact full common Node/Chromium result equality. All 12 previous TYPES/NODE/DISPOSITION objects exactly match decoded DC08 job148742150745. All compiler diagnostics/platform arrays empty; browser159.0.8154.6 errors/external/unexpected empty, scratchRemoved=true/serverListening=false/browserConnected=false. DC09 Game closure40, Match closure9. DC08 additional16 browser-only cases and native lock probe PASS (trusted click, actual acquisition/release). Total2528 common executions plus16 browser-only =2544 named executions, not full assertion or repository test count. PH02 expected negative control retained, PH08 synthetic/native/production gates pass, PH08_GATE_EXITS node=0 browser=0. F10_LOCK_REGENERATION_PASS, static asset/index HTML hashes verified by static-bytes gate; F10_ADVISORY exit0/error null, reported vulnerabilities all0, informational only.

## Integration ancestry hold

Observed main 4028010c195cdaf2dacf5b140f5ecc61d2bd86ec and DC09 work predecessor 7a0b7009b42b9c632fa03be1f3deb5378ded0a7d diverge at original baseline 231d3e1b2855567a69cad3b62724e1fb59bb7c2f: compare ahead23/behind1, 22 DC09 added paths and zero reported deletions. Main's independent DC08 integration evidence document is not on the work ancestry. Preserve both histories; do not force update, discard the main document or pretend fast-forward is available. Next final audit must reconcile via reviewed non-destructive integration, independently compare source and documentary paths and preserve qualified source bytes, then verify actual main and record any additional checks required by resulting tree. No integration performed here.

No new tests run by this documentary review. No production modification, live authority/transport/public seam activation, owner approval, Q05/Q06 or aggregate G3/G4 pass. All focused-evidence limitations remain, including fixture-only receipt/clock/semantic proof, actual P3/P6/P11 and physics substeps, safe recovery and actual Q05 evidence edge. Next DC09 final scoped review and ancestry reconciliation.
