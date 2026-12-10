# DC11.5G — Focused qualification evidence

**Status: PASS, exact qualification-only source candidate; full regression NOT_RUN.** DC-A19/DC-A20, WP-DOMAIN-INPUT-FAULTS. [Entry](dc11-implementation-plan.md), [parity](dc11-semantic-route-parity-contract.md), [capacity and latency](dc11-receipt-capacity-latency-contract.md), [frozen qualification plan](dc11-qualification-plan.md). Remote-only verification, no local worktree claim. Main remains c6aa4a8f3bca950ffa1935af1f8aa89bf0feeba9.

## 1. Exact candidates and attempts

| Attempt | Exact source | Temporary workflow commit | Run / job | Result |
| --- | --- | --- | --- | --- |
| V1 | 3bacce0e7f1fc91d7cf211b66f527cb495fb9d57 | 59b8c9d1962f915ea07f24d41fbb675cfe2021ee | [48513679821](https://github.com/djakuzi/build-and-break/actions/runs/48513679821) / 149038098365 | Both runtime hosts PASS; format FAIL; overall failure |
| V2 | 18cd4fd276408a8b39a09c0b7f6b0f59a881272e | c06a4bb2dd1a49a89d838d708dd0c4b95bf34685 | [48514152804](https://github.com/djakuzi/build-and-break/actions/runs/48514152804) / 149039722665 | completed / success |

V1 decoded logs 506803 characters at inspection; both hosts reported all 256 named executions passed. Root format gate exit1, exact format count5. Shell errexit stopped before final format-projections gate marker; do not reconstruct it as an observed marker. Applied exact hosted Prettier projections only, five existing leased DC11 test files: Match cases/fixture and Game cases/fixture/host. Sequential commits 2fd3b43b7d86f82a28dcaefd9611256f6e02c746, f4dcc602bf0e38f8658811277aeb8f9be4f63b0f, a0c6315a36ac6ab656a5a1dddff99f70fb366e06, 9aa229361f0d8bb8a85043ea93b72d3838a2168f, 18cd4fd276408a8b39a09c0b7f6b0f59a881272e. Readback matched all five projections exactly; compare lists only those files. V2 temporary workflow explicitly disables errexit within collecting step so all gate exit markers are retained, and checks out exact corrected source. V2 is the only qualifying source for this focused result.

V2 source tree 3cbcbb2b7bbb53cb28c980157e808b0ebd5ac896, 765 blobs, nontruncated. No workflow in candidate tree. Ubuntu24.04, pinned Node24.23.0/npm11.21.3, TS6.0.3/Vite8.4.1/Playwright1.65.2/Chromium159.0.8154.6/fast-check4.10.2. Locked npm ci with scripts disabled, engine/peer strict; pinned private Rapier check inside Game host. Initial lock SHA check and final package.json/package-lock.json/.npmrc hashes OK; clean checkout enforced before/after. Pinned actions emitted Node20 deprecation warning (forced Node24 execution); no change to action versions in this packet.

## 2. Observed V2 focused gates

Decoded job log 368662 characters. Exact ten unique DC11_GATE markers, each exit0, in planned order:

| Gate | Exit |
| --- | ---: |
| dc11-game-semantic-parity | 0 |
| dc11-match-input-faults | 0 |
| typecheck-game | 0 |
| typecheck-client | 0 |
| typecheck-tests | 0 |
| architecture-foundation | 0 |
| architecture-actual | 0 |
| lint | 0 |
| format | 0 |
| format-projections | 0 |

DC11_FORMAT_COUNT 0. No new format corrections. All job steps completed successfully.

## 3. Exact runtime evidence

| Suite | Source closure | Node | Chromium | Named total |
| --- | --- | ---: | ---: | ---: |
| [Game](../../../../game/tests/qualification/dc11SemanticParityHost.mjs) | 40 private + 14 public = 54 unique nondeclaration leaves; expected private Rapier declaration only in public lane | 32/32 | 32/32 | 64 |
| [Match](../../../../apps/client/tests/qualification/dc11InputFaultsHost.mjs) | 28 unique nondeclaration leaves | 96/96 | 96/96 | 192 |
| Total | separate owner closures | 128/128 | 128/128 | 256 |

All ten unique TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers decoded. Both suites: exact Node/browser result equality; exact ordered IDs and literal names independently compared with DC11.4; every pass true, failures empty, type diagnostics/platform arrays empty, browser errors/external/unexpected empty. Browser requests restricted to root and one generated local JS asset per suite. Both cleanup objects exactly scratchRemoved true/serverListening false/browserConnected false. Both dispositions PASS in their explicit qualification-only scopes. Six TYPES/NODE/DISPOSITION objects exactly equal corresponding V1 objects. Four fixed-seed property cases M093–096 pass in each runtime, 100 trials each (800 trials within eight named executions; not added to denominator).

## 4. Scope and handoff

DC-A19 scoped evidence: actual public headless lifecycle and separate private Game semantic tests, conditional Host-local/Remote-model route using actual Match ports; only already qualified codec variants. DC-A20 scoped evidence: actual private Lease/Ledger markers, independent conditional capacity and clock models. No actual public submit, production Solo coordinator, live 501/502/503/605, authenticated transport, real mandatory queue, application observation, physical release latency or end-to-end shared recovery proof. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 and aggregate exits remain OPEN/BLOCKED as applicable.

Next DC11.5H: full hosted regression with exact qualified source, previous 58 gates retained in order plus 2 new gates, 18 suites, 1544 common named scenarios per runtime +16 DOM-only =3104 named executions; compare all 48 prior TYPES/NODE/DISPOSITION objects and DOM-only marker to DC10 full V2, plus six DC11 objects to focused V2. No full-regression PASS, merge or production activation until independently verified. This evidence commit is documentary only.
