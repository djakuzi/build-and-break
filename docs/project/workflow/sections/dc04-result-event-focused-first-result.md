# DC04.7I — First focused qualification result and exact correction lease

**Status:** focused FAIL (format only); owner-local dual-runtime suite PASS; full regression NOT_RUN. [Plan](dc04-result-event-focused-plan.md), [Qualification](dc04-qualification-plan.md). Candidate 939239a8cc9e4fadaf531e39938b6809684b56aa, main 92cb0391d2b635ac28f66e519e9a3cc3c01d7d83, work 069564ac67904877884a895c2f5b83323c62293b. Run [48370678748](https://github.com/djakuzi/build-and-break/actions/runs/48370678748), job148541747235, temporary workflow commit 07cfea1372e209c663f66c3f3d8a9c0bc89e0372. Exact workflow readback and one-file diff verified. Actual job conclusion failure; pinned checkout/setup/install passed. Decoded log 380436 characters. No claim overall PASS.

| Gate | Exit |
| --- | ---: |
| result-event | 0 |
| typecheck-game | 0 |
| typecheck-tests | 0 |
| architecture-foundation | 0 |
| architecture-actual | 0 |
| lint | 0 |
| format | 1 |
| format-projections | 0 |

Actual compiler closure40, diagnostics=[], platform=[]; Node and Chromium 159.0.8154.6 each R001–R112 in exact order once, all pass=true, failures=[], full result equality verified. Total224 named executions. Browser errors/external/unexpected empty. CLEANUP scratchRemoved=true, serverListening=false, browserConnected=false. DISPOSITION PASS scope DC04_OWNER_LOCAL_RESULT_EVENT. Both architecture gates and both typechecks passed, ESLint passed. Seven of eight gates passed; only Prettier format failed. Preserve initial failure; no test denominator reduction or architecture policy change.

## Exact correction lease

Use only the eleven actual DC04_FORMAT_CANDIDATE payloads from this job, not manually inferred changes. Each path is one of twelve DC04 leased leaves; copy exact content from CI log, verify readback and atomic guarded branch update. No deliberate logic, oracle, dependency or config changes. One other source leaf requires no formatting. Rerun focused in a fresh temporary branch from corrected exact candidate; all eight gates must pass, format projections empty. Full 48-gate regression still NOT_RUN.

| Path |
| --- |
| game/src/commands/admission/admission.types.ts |
| game/src/commands/admission/normalizeAdmission.ts |
| game/src/commands/admission/pendingQueue.ts |
| game/src/events/prepareCandidateEvents.ts |
| game/src/events/scopedSubscriptions.ts |
| game/src/game/candidateExecution.types.ts |
| game/src/game/createCandidateExecution.ts |
| game/src/game/executeCandidateBatch.ts |
| game/tests/qualification/dc04ResultEvent.mjs |
| game/tests/qualification/dc04ResultEventFixture.mjs |
| game/tests/qualification/dc04ResultEventHost.mjs |

Actual live Game/Match/transport, physical release, construction owner integration, scope owner and recovery remain open. No Q05/Q06/PH04/Q02/Q03/M02 closure, C2/C3 approval or protocol enable. This record is documentary evidence, not integration approval.
