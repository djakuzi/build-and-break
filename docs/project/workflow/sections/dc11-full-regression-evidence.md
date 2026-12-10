# DC11.5H — Full regression evidence

**Status: PASS, exact qualification-only source candidate. Integration pending DC11.6.** [Entry](dc11-implementation-plan.md), [qualification plan](dc11-qualification-plan.md), [focused evidence](dc11-focused-qualification-evidence.md). Source 18cd4fd276408a8b39a09c0b7f6b0f59a881272e; tree 3cbcbb2b7bbb53cb28c980157e808b0ebd5ac896 (765 blobs). Main remains c6aa4a8f3bca950ffa1935af1f8aa89bf0feeba9. Only documentary evidence added since source qualification; no runtime delta.

## 1. Hosted run

Temporary workflow ea9d37c330f9b764ecc0561c52f8bd6265eee755 on stage11/dc11-input-faults-full-hosted-verification-v1, [run 48514784694](https://github.com/djakuzi/build-and-break/actions/runs/48514784694), job 149041928530, completed/success. Exact source checkout pinned to focused V2 candidate, clean checkout and final clean status enforced. Full decoded job log 1313728 characters. All job steps success. Ubuntu24.04, Node24.23.0/npm11.21.3; pinned qualification hosts and native artifacts. Prior 58 gate commands retained in original order from DC10 full V2; new Game and Match gates inserted after DC10 Match and before lint. Collector disables errexit within gate step so exit markers remain available. No permanent workflow change.

## 2. Full gate inventory

Exactly 60 unique F11_GATE markers, each exit0. Ordered inventory (every listed item observed):

| Ordinals | Gate labels |
| --- | --- |
| 1–8 | filter-gravity; contact-observation; force-substeps; world-query-negative-control; direct-query; mass-inertia; shape-frame; private |
| 9–16 | architecture-actual; integrated; lifetime; joint-snapshot; handle-reuse; public-physics; public-geometry; public-simulation |
| 17–24 | f09; boundary-fixtures; declaration-fixtures; policy-fixtures; resolver-fixtures; cross-resolver-fixtures; graph-fixtures; type-context-fixtures |
| 25–32 | graph-partition; typed-topology; typed-graph-change; typed-rigid-groups; typecheck-game; typecheck-client; typecheck-tests; ph08-synthetic |
| 33–40 | ph08-native; ph08-production; dc02-definitions; dc02-resources; dc02-permissions; dc02-discrete-commands; dc02-context; dc03-held-binding |
| 41–48 | dc04-result-event; dc05-scoped-state; dc06-complete-leaf; dc07-strict-thin; dc08-game-neutral; dc08-client-input; dc09-game-fifo; dc09-match-authority |
| 49–56 | dc10-game-safe-end; dc10-match-recovery; dc11-game-semantic-parity; dc11-match-input-faults; lint; format; root-check; e2e |
| 57–60 | build; artifact; inventory; static-bytes |

DC10 gate sequence and exit values exactly preserved after filtering two DC11 labels. PH02_WORLD_EXPECTED_FAILURE_CONFIRMED observed: the expected negative control is not a successful actual world-query capability. PH08_GATE_EXITS node=0 browser=0. Lock regeneration marker observed; installed Rapier0.21.0 Apache-2.0 and three pinned hashes verified. Lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d. Final package.json/package-lock.json/.npmrc/artifact-license-baseline.json hashes OK. Static bytes dist/assets/index-DbEGdB_2.js and dist/index.html SHA checks OK. No format candidates emitted. Informational npm audit exit0, error null, zero reported vulnerabilities, not a general security guarantee.

## 3. Named domain qualification executions

| Suite | Node | Chromium common | DOM-only |
| --- | ---: | ---: | ---: |
| DC02 definitions | 60 | 60 | 0 |
| DC02 resources | 48 | 48 | 0 |
| DC02 permissions | 60 | 60 | 0 |
| DC02 discrete | 72 | 72 | 0 |
| DC02 context | 64 | 64 | 0 |
| DC03 held binding | 80 | 80 | 0 |
| DC04 result event | 112 | 112 | 0 |
| DC05 scoped state | 128 | 128 | 0 |
| DC06 complete leaf | 144 | 144 | 0 |
| DC07 strict thin | 176 | 176 | 0 |
| DC08 Game neutral | 48 | 48 | 0 |
| DC08 Client input | 112 | 112 | 16 |
| DC09 Game FIFO | 32 | 32 | 0 |
| DC09 Match authority | 128 | 128 | 0 |
| DC10 Game safe end | 24 | 24 | 0 |
| DC10 Match recovery | 128 | 128 | 0 |
| DC11 Game semantic parity | 32 | 32 | 0 |
| DC11 Match input faults | 96 | 96 | 0 |
| Total | 1544 | 1544 | 16 |

3104/3104 named executions pass, including 256 DC11; 800 DC11 property trials within eight named executions, not counted again. 18 suites, 90 unique standard TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers plus one DC08 DOM marker =91. All dispositions PASS in their scoped categories; each common Node/browser result exactly equal, all pass flags true, failures/errors/external/unexpected empty, all cleanup objects scratchRemoved true/serverListening false/browserConnected false. DC08 DOM 16/16 pass; nativeLock PASS.

## 4. Regression comparisons and handoff

Reference DC10 full V2 job149004446740 ([run 48503724904](https://github.com/djakuzi/build-and-break/actions/runs/48503724904)): all 48 prior TYPES/NODE/DISPOSITION objects exactly equal parsed JSON; exact DC08_CLIENT_INPUT_DOM object equality. Reference DC11 focused V2 job149039722665 ([run 48514152804](https://github.com/djakuzi/build-and-break/actions/runs/48514152804)): all six new TYPES/NODE/DISPOSITION objects exactly equal. No mismatch. Static artifact hashes preserved. Scope does not establish a production Solo coordinator, live 501/502/503/605, authenticated transport, physical release latency or end-to-end shared recovery. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 and aggregate exits remain OPEN/BLOCKED as applicable.

DC11.5 complete within bounded qualification scope. DC11.6 next: exact tree/content/lease audit, verify documentary-only delta, guarded integration into unchanged main, readback and separate integration evidence. No merge performed by this document.
