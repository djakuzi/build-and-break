# DC10.6I — Focused qualification evidence

**Disposition: PASS for bounded private candidate only.** Exact tested source 68e313b4d73c1eef45b4fc3427ff9294fe1f6135. [Qualification plan](dc10-qualification-plan.md), [entry](dc10-implementation-plan.md), [stop/end](dc10-nonadvancing-end-contract.md), [identity/custody](dc10-recovery-identity-custody-contract.md), [barrier](dc10-recovery-activation-barrier-contract.md). No live recovery, native teardown or actual P3/P6/P11 proof.

## Retained attempts

| Attempt | Exact source | Temporary workflow commit | Run / job | Disposition |
| --- | --- | --- | --- | --- |
| V1 | fa1204e741b48eeb4c458d305844261b3ed0c910 | a7d3f508334cf6af85b6c05b57869e85efdbaf49 | [48501514140](https://github.com/djakuzi/build-and-break/actions/runs/48501514140) / 148996689799 | FAIL; Game 48/48, Match runtime NOT_RUN |
| V2 | 68e313b4d73c1eef45b4fc3427ff9294fe1f6135 | 7b46ac8f17112e06f46cfde261f8af9189275992 | [48501935056](https://github.com/djakuzi/build-and-break/actions/runs/48501935056) / 148998097256 | PASS 10/10, 304/304 |

V1 decoded log 605704 characters: Game strict closure40 and dual runtime PASS; Match closure14, two TS2367 at interruption controller lines292/306, no runtime, cleanup verified. Client typecheck fails for same diagnostics; lint unused unavailable helper, format10 affected leased files, projection count10 (nonzero fails). Game/test typechecks and both architecture gates pass. No missing test counted as pass.

Correction 68e313b: exact ten logged Prettier projections, plus removal of unused unavailable helper and redundant outer status checks in interruptSharedRun.ts; assessInternal already guards interrupted phase. No test assertion changed by this correction. Nontruncated source trees both750 blobs, only ten leased blobs changed, no mode/path change. Nonforced expected-parent ref update. All 152 scenario IDs/names retained. V2 workflow is one temporary file beyond tested source, not part of work/main.

## Actual V2 gates and runtime

Pinned Ubuntu24.04, Node24.23.0/npm11.21.3, TS6.0.3, Vite8.4.1, Playwright1.65.2 Chromium159.0.8154.6, fast-check4.10.2. Exact checkout, clean tree, locked npm ci; package/lock/.npmrc hashes checked before/after. Decoded log368125 characters, successful run, all ten DC10_GATE labels exact and exit0.

| Gate | Exit |
| --- | ---: |
| dc10-game-safe-end | 0 |
| dc10-match-recovery | 0 |
| typecheck-game | 0 |
| typecheck-client | 0 |
| typecheck-tests | 0 |
| architecture-foundation | 0 |
| architecture-actual | 0 |
| lint | 0 |
| format | 0 |
| format-projections | 0 |

Ten unique TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers verified. Game E001–E024: 24 each Node/Chromium, closure40; Match R001–R128:128 each, closure14. Exact ordered IDs and names against independent frozen plan, every pass true, failures empty, exact Node/Chromium result equality, diagnostics/platform/errors/external/unexpected empty, scratch removed, server not listening, browser disconnected. Total152 per environment, 304 named executions. R125–128 fixed seeds10301–10304, 100 trials each per environment, 800 trials within eight named executions. Format count0. No assertion that fixture receipts establish actual exclusive resumed Full or physical effects.

## Residual limitations and next

Conditional owner-local evidence only. Existing Runner cannot resume interrupted state and actual fixed lease/ledger ports do not establish live recovery composition. No transport/crypto/public activation or live P3/P6/P11 proof. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 OPEN. Next DC10.6J full58-gate regression from exact tested source, preserve all earlier suites and compare prior markers with DC09 job148783064243.

Independent main-only DC09 integration evidence was recorded during V2 at 50160194c1874b2458e350095d4e9d10c98e255a; preserve this documentary delta in eventual guarded integration. No DC10 source merged.
