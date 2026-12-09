# DC05.7I — First focused qualification result and bounded correction

**Status:** FOCUSED_FAIL (format only); actual owner-local scoped suite PASS. [Plan](dc05-scoped-state-focused-plan.md), [Qualification](dc05-qualification-plan.md). Main baseline 2013d20dc15bf249c0edf1fb2c3ebebebb38c4c3, source daca12e01884fb25c6666786c6c68377668e6eb4, work predecessor 29648d1d2f41cd43473f4413a1ed557cb960f2f3. Run [48381832435](https://github.com/djakuzi/build-and-break/actions/runs/48381832435), job 148581621953, temporary branch stage11/dc05-scoped-state-hosted-verification-v1, workflow commit 7c82a4ba45f761f1809ccc1e15ce4008f925e7cd. Exact workflow verified against saved plan; checkout/environment completed successfully, pinned lock and strict dependency install passed. Read complete job log (371655 characters), not summary alone. Job conclusion failure; no full regression or integration authorized.

## Actual ordered gates

| Gate | Exit |
| --- | ---: |
| scoped-state | 0 |
| typecheck-game | 0 |
| typecheck-tests | 0 |
| architecture-foundation | 0 |
| architecture-actual | 0 |
| lint | 0 |
| format | 1 |
| format-projections | 0 |

## Actual scoped qualification

Strict TS compiler closure21 (frozen inventory), diagnostics=[], platform=[]. Node24.23.0 and Chromium159.0.8154.6 both returned exact ordered S001–S128, 128 distinct names, every pass=true, failures=[]; complete Node/browser result identical. 256 executions, not assertion count. Browser errors=[], external=[], unexpected=[]. Cleanup scratchRemoved=true, serverListening=false, browserConnected=false. Host disposition PASS / DC05_OWNER_LOCAL_SCOPED_STATE / casesPerEnvironment128 / total256. Scope is data-only owner-local candidate; does not establish actual P11, authoritative privacy, Match publication/apply, native continuation, Q05/Q09 or protocol readiness.

## Sole failed gate and correction lease

Root Prettier reports exactly nine files; nonmutating format-projections gate exits0 and emits nine exact path/content records. Apply only those recorded bytes from the same job, atomically on the working branch after this evidence document. No handwritten semantic correction, no test changes outside exact formatter output, no dependencies/config or permanent workflow. Host already conforms. Preserve first failed result; next qualification must rerun all eight gates against corrected exact source and independently verify full results, with no format candidates. Full regression held until focused PASS.

| Exact formatting projection | Resulting lines |
| --- | ---: |
| game/src/state/scoped/createLimitedCandidate.ts | 156 |
| game/src/state/scoped/prepareLimitedDocument.ts | 125 |
| game/src/state/scoped/prepareScopedProjection.ts | 161 |
| game/src/state/scoped/scopedDefinitionClosure.ts | 175 |
| game/src/state/scoped/scopedDocumentClosure.ts | 178 |
| game/src/state/scoped/scopedState.types.ts | 158 |
| game/src/state/scoped/scopedStateData.ts | 354 |
| game/tests/qualification/dc05ScopedState.mjs | 1077 |
| game/tests/qualification/dc05ScopedStateFixture.mjs | 545 |

No full regression or main change in this evidence packet.
