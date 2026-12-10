# DC09.7K — Lease, FIFO and safe tick focused qualification evidence

**Disposition:** focused PASS for bounded private qualification; full regression and final review pending. Integrated baseline 231d3e1b2855567a69cad3b62724e1fb59bb7c2f; exact qualified source 40b757eb787219d3e3084f58c0df87dea550fdf9. Documentary write only, no new test execution. [Qualification plan](dc09-qualification-plan.md), [implementation plan](dc09-implementation-plan.md), [lease timing](dc09-lease-timing-contract.md), [receipt ordinal](dc09-receipt-ordinal-contract.md), [accepted FIFO](dc09-accepted-fifo-neutral-risk-contract.md), [safe tick runner](dc09-safe-tick-runner-contract.md).

| Attempt | Exact source | Temporary workflow commit | Run / job | Gates / named executions |
| --- | --- | --- | --- | --- |
| V1 | 9643cba14b126b7cd1c6349063c88651959c4291 | 030ca7c221985d600d169f1749dfdbeeda89c7df | [48437305098](https://github.com/djakuzi/build-and-break/actions/runs/48437305098) / 148779383790 | FAIL 9/10; 320/320 |
| V2 | 40b757eb787219d3e3084f58c0df87dea550fdf9 | d8767372095cfb4ccaa8d7149cd12865bf8ae623 | [48437814122](https://github.com/djakuzi/build-and-break/actions/runs/48437814122) / 148781172240 | PASS 10/10; 320/320 |

Decoded V1/V2 logs 654875/360283 characters inspected. Ubuntu24.04, Node24.23.0, npm11.21.3; pinned TS6.0.3, Vite8.4.1, Playwright1.65.2, Chromium159.0.8154.6, fast-check4.10.2. Exact checkout/environment, lock hash, npm ci, unchanged package.json/package-lock.json/.npmrc and clean-tree assertions passed. Temporary workflow outside candidate branch.

| Gate (ordered) | V1 exit | V2 exit |
| --- | ---: | ---: |
| dc09-game-fifo | 0 | 0 |
| dc09-match-authority | 0 | 0 |
| typecheck-game | 0 | 0 |
| typecheck-client | 0 | 0 |
| typecheck-tests | 0 | 0 |
| architecture-foundation | 0 | 0 |
| architecture-actual | 0 | 0 |
| lint | 0 | 0 |
| format | 1 | 0 |
| format-projections | 0 | 0 |

## Retained corrections

V1 passed both dual-runtime suites, all compiler, architecture and lint gates; only format failed. Four test/host files aligned to exact plan names in e90a62b: 139 names changed, including seven wording/punctuation differences beyond letter case; test bodies and assertion logic unchanged. V1 emitted 14 unique Prettier projections on the exact 15-path lease. 40b757e applied those projections with the already corrected literals preserved, all 14 exact readbacks verified. Accumulator unchanged by formatting. V2 zero projections and format PASS. No runtime oracle weakened, no baseline source changed. Earlier ledger correction c064521 separates ordinal exhaustion from the integrity fence; the stage's source/test commits remain retained in branch history.

## Positive V2 evidence

| Suite | Node | Chromium | Strict roots / source closure |
| --- | ---: | ---: | --- |
| Game FIFO | 32 | 32 | 14 / 40 |
| Match authority | 128 | 128 | 9 / 9 |
| Total | 160 | 160 | Not additive |

All ten required TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers unique. Exact ordered F001–F032 and A001–A128, exact plan names and case keys id/name/pass, all pass=true, failures=[]; complete common Node/Chromium result equality. Strict diagnostics=[] and platform=[] in both hosts. Browser errors=[], external=[], unexpected=[]; scratchRemoved=true/serverListening=false/browserConnected=false for both. Game disposition PASS scope DC09_OWNER_LOCAL_FIFO casesPerEnvironment32 total64; Match disposition PASS scope DC09_QUALIFICATION_ONLY_MATCH_AUTHORITY casesPerEnvironment128 total256. 160 distinct named cases, 320 executions; A126–128 fixed seeds93101/93102/93103, 100 trials each per environment, 600 total property trials within the named cases, not extra named executions or whole assertion count. Exact nine production roots and 40 Game source leaves inherited from DC08 verified through host assertions. Tested source consists of 21 added files (6 docs, 9 TS, 6 MJS), 8990 lines; 709 baseline blobs unchanged, exact 15 leased source/test paths.

## Scope limits and next gate

A055 checks ordinal input and jump boundaries, not an actual sequence reaching MAX_SAFE_INTEGER with bounded increments. A092 exercises 14 reachable head examinations under the stricter per-seat budgets and checks the 16 upper bound. A071 uses an injected postcommit delivery callback; A124 uses modeled substep traces, not native physics. Owner facts, canonical deterministic fixture refs, semantic level tokens, receipt provenance and custody classifications are local qualification capabilities, not live authorization. The suite does not establish a live route, actual physical effects, or a Game public proof seam.

Actual Q05 evidence edge, Q06, live lease/receipt/authority and transport, real owner ref issuance, Game public admission/neutral proof, actual P3/P6/P11 and safe recovery, PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 remain OPEN. No C2/C3 self-approval, aggregate G3/G4 pass, release/provider activation, or permanent CI/dependency changes. Full regression separately required on exact source 40b757eb787219d3e3084f58c0df87dea550fdf9; preserve [DC08 full evidence](dc08-neutral-proof-full-regression-evidence.md), its 54 ordered gates and native lock probe, add the two DC09 suites for 56 gates and 2544 named DC executions. PH02 expected failure, PH08 distinct gates, lock regeneration, Rapier integrity, static artifact bytes and advisory separation remain required. Full regression NOT_RUN at this write. Final audit and guarded integration pending.
