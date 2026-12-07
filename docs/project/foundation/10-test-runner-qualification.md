# F06 — Test Runner qualification

Date: 2026-12-07 (runner UTC). Stage9 / IT00 / M00. WP-FOUND-TEST-RUNNER.
Disposition: **DONE in scoped Foundation test-runner tier.** Actual gameplay, headless runtime and release gates remain open.
Sources: [F03](07-type-context-qualification.md), [F04](08-architecture-boundary-qualification.md), [F05](09-static-bootstrap-qualification.md), [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [8.30](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md), [5.20](../../stages/05-tech-stack/20-testing-and-diagnostics.md).

## 1. Evidence

Baseline main 267ad21302cab6e79be37e5bbf677d8fd7b864fd. Exact checked-out source 96999b064f202f3288f918b2d80ee047611c3c9a; temporary workflow 8294ae18b3a9e26441fea18dcd50e0924bc16765. [Final run 47923923560](https://github.com/djakuzi/build-and-break/actions/runs/47923923560), job 146994046867, SUCCESS. Ubuntu24.04, Node24.23.0, npm11.21.3, TypeScript6.0.3, Vue3.5.47, Vitest5.1.0, fast-check4.10.2, jsdom31.0.1, Playwright1.65.2, Chromium 159.0.8154.6. npm ci with scripts disabled, engine/peer strict; pinned browser provisioned via Playwright CLI. F02 lock SHA-256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83. Manifest/lock/npmrc SHA checks and clean tracked diff/status passed. Temporary hosted-runner qualification is the previously recorded process exception; five workflows excluded from main. No new dependencies, deployment, settings changes or production source changes.

| Suite | Passed / total |
| --- | ---: |
| F03_CASE | 47/47 |
| F06_RUN_CASE | 19/19 |
| F06_TYPES_CASE | 36/36 |
| F06_INTEGRATION_CASE | 21/21 |
| F06_E2E_CASE | 23/23 |
| F06_REQUIRED_CASE | 15/15 |
| F06 subtotal | 114/114 |
| Total including F03 regression | 161/161 |

## 2. Run history and decisions

| Run | Result | Scope |
| --- | --- | --- |
| [47920777973](https://github.com/djakuzi/build-and-break/actions/runs/47920777973) | PASS | 16/16 independent Vitest controls |
| [47921274385](https://github.com/djakuzi/build-and-break/actions/runs/47921274385) | FAIL | 49/51; nullable fast-check counterexamplePath fails strict compiler, runtime suite passes |
| [47921758867](https://github.com/djakuzi/build-and-break/actions/runs/47921758867) | PASS | 55/55; explicit nonempty path guard, shrinking and exact negative compiler diagnostics |
| [47922271813](https://github.com/djakuzi/build-and-break/actions/runs/47922271813) | PASS | 76/76; component lifecycle and actual config resolution |
| [47922881175](https://github.com/djakuzi/build-and-break/actions/runs/47922881175) | FAIL | Playwright declarations need DOM; general Node typecheck stops before suite |
| [47923266456](https://github.com/djakuzi/build-and-break/actions/runs/47923266456) | PASS | 146/146 including F03 regression and actual Chromium E2E |
| [47923923560](https://github.com/djakuzi/build-and-break/actions/runs/47923923560) | PASS | 161/161 including mandatory inventory, skip/todo/missing file controls |

Five independent Vitest projects: Engine, Game, Client Pure, Client UI, Architecture. Node runtime in four, jsdom in UI; explicit test imports, no implicit globals, isolated tests, no retries. Real Vue createApp used instead of deferred Vue Test Utils as recorded in [F02](06-dependency-lock-qualification.md). Synthetic bounded property fixtures, not gameplay/RNG evidence. No blanket skipLibCheck or DOM added to general Node tools. Exact Playwright config excluded from tsconfig.node.json and included in tests/e2e/tsconfig.test.json; F03 fully retested.

## 3. Compiler and resolver evidence

| Context | Actual inputs | DOM standard libs |
| --- | ---: | ---: |
| engine | 200 | 0 |
| game | 195 | 0 |
| client-pure | 195 | 0 |
| client-ui | 214 | 2 |
| Node tooling | 230 | 0 |
| Playwright E2E | 179 | 2 |

Production compiler roots tested without test dependencies; negative type, implicit test globals and headless DOM probes rejected. Actual client graph: two source files, one internal edge, two Vue external declaration edges, zero issues, one matching comparison. Full actual architecture result **BLOCKED**: missing Engine and Game entrypoints and headless declarations NOT_RUN. Synthetic roots on real configs: 5 comparisons, zero issues/blockers, FOUNDATION_FIXTURE_SCOPE_PASS. Owner-specific resolver and deliberate mismatch/forbidden dependency controls passed. No promotion of real headless invariants.

Property replay observed: {"seed":20261207,"path":"0:0","counterexample":[1],"shrinks":1,"replayFailed":true}.

## 4. Runner outcomes

Mandatory Vitest inventory: 11 named tests across 6 files, five projects. JSON report and exit code both checked. Required path/title must occur exactly once with passed status; no skipped/todo/failure or count mismatch.

| Control | Wrapper exit | Required matched | Passed / collected | Issue codes |
| --- | ---: | ---: | ---: | --- |
| clean | 0 | 11/11 | 11/11 | none |
| required skip | 1 | 10/11 | 10/11 | VITEST_TEST_NOT_PASSED, VITEST_REQUIRED_TEST_MISSING_OR_NOT_PASSED, VITEST_NONPASSING_COUNTS |
| missing file | 1 | 9/11 | 9/9 | VITEST_REQUIRED_TEST_MISSING_OR_NOT_PASSED |
| extra todo | 1 | 11/11 | 11/12 | VITEST_TEST_NOT_PASSED, VITEST_NONPASSING_COUNTS |
| assertion failure | 1 | 11/11 | 11/12 | VITEST_NONZERO_EXIT, VITEST_REPORT_NOT_SUCCESS, VITEST_FILE_NOT_PASSED, VITEST_TEST_NOT_PASSED, VITEST_NONPASSING_COUNTS |
| recovery | 0 | 11/11 | 11/11 | none |

Playwright uses local static production artifact, no dev server, checked SHA-256, fresh contexts, one worker, zero retries, no trace/video/screenshot, external page requests blocked. Positive browser observation: {"version":"159.0.8154.6","scripts":[200,200],"pageErrors":[],"consoleErrors":[],"requestFailures":[],"external":[]}.

| Control | Exit | Passed | Unexpected | Skipped | Flaky |
| --- | ---: | ---: | ---: | ---: | ---: |
| clean | 0 | 2 | 0 | 0 | 0 |
| missing JavaScript | 1 | 0 | 1 | 0 | 0 |
| empty selection | 1 | 0 | 0 | 0 | 0 |
| missing browser | 1 | 0 | 1 | 0 | 0 |
| nonlocal origin | 1 | N/A | N/A | N/A | N/A |
| recovery | 0 | 2 | 0 | 0 | 0 |

Missing JavaScript produced real heading visibility assertion failure, despite HTTP 200 HTML. Missing browser launch failed, not a skipped-as-pass result. Recovery ran both E2E tests. Actual cache hit not claimed. Reports temporary and removed, compact runner observations retained here.

## 5. Acceptance and remaining limits

| Criterion | Disposition |
| --- | --- |
| FT-A13 | F06-scoped PASS: Node no injected browser globals, separate jsdom, real Chromium, missing browser fails |
| FT-A14 | F06-scoped PASS: actual broken static runtime fails E2E, synthetic headless success cannot promote real headless gate; F09 remains open |
| F06 | DONE in scoped Foundation test-runner tier |
| M00 / G6 / real headless Q01 / gameplay | NOT_RUN; F07 and F09 distinct |

- F07 must integrate actual root commands, nonmutating lint/format/check, source and artifact scan, exact dependency-lock and clean checkout evidence. No permanent CI before Stage14 under the recorded process policy.
- Mandatory inventory is the initial fixture contract, not a proof of every future test or invariant. New feature-specific required suites, project ownership and identities must be reviewed as they are introduced. Current E2E wrapper expects exactly two positive tests; update deliberately for later suites.
- Engine/Game tests are synthetic arithmetic and container fixtures. They do not prove actual game state isolation, physics, network, persistence or determinism. Actual production Engine/Game source absent; architecture full gate remains BLOCKED until later implementation.
- Vue createApp/jsdom is scoped component smoke, not complete Vue Test Utils compatibility, real browser rendering or accessibility proof. Browser qualification Chromium only; Firefox/WebKit, actual Safari, hardware, native/WASM and network coverage still unqualified.
- F06 adds 20 files and changes one existing config. F03 original evidence remains historical; this run records regression of revised Node config. F06 nominal 3 RP; Stage9 6/7 and 26/31 RP at accepted scope. No risks closed solely by fixture results.

## 6. Qualified file identities

| Path | Git blob SHA |
| --- | --- |
| apps/client/tsconfig.test.pure.json | 2822f26181c429aa9fd97c6d22155dadbb2f1003 |
| apps/client/tsconfig.test.ui.json | 0997283f5990a7aff6c05d0666604a0f77fb16ce |
| engine/tsconfig.test.json | d37001b55e3f731f9b022ef5c9e14fe6a0e248d2 |
| game/tsconfig.test.json | 595ceaa23e3fdb8b0c082df9aa261012d03b3a64 |
| playwright.config.ts | 327efd264f50ad6fab3b4033c8650eed09af338d |
| tests/e2e/bootstrap.spec.ts | 8ffc5b0108685c087ef1473a0e36d5f1ffd5285f |
| tests/e2e/tsconfig.test.json | 77461478e6df03fe8b1467ed25f0f92827e6a210 |
| tests/foundation/required-vitest.fixtures.mjs | fd19698554adf40a73a1c8527b60cad91695cdad |
| tests/foundation/required-vitest.mjs | b4512714153619e2d968a7bf7eec033a90d3e557 |
| tests/foundation/runner/architecture/source-scan.test.mjs | 1d757d28e734366d05d72b971d01791b47e93940 |
| tests/foundation/runner/client-pure/environment.test.ts | d11fd4129bc3fb88dc7b226d170e8701f58307c4 |
| tests/foundation/runner/client-ui/bootstrap.test.ts | 020057064d881a45cb23a34abb79c87e7dfa39d3 |
| tests/foundation/runner/engine/environment.test.ts | b0aac2534b9b2127eb332302c6d5ee723defefd4 |
| tests/foundation/runner/engine/property.test.ts | ba2bcbd469b053460eef26aca7777caeacc17301 |
| tests/foundation/runner/game/environment.test.ts | 07796dc4dc808e3ff8b8d283fddc1bcef8ac6aaf |
| tests/foundation/test-config-integration.fixtures.mjs | 44a80a0a45b0668a12fb98d73cda4640a3609030 |
| tests/foundation/test-e2e.fixtures.mjs | 6dbb2024ea0f02cd4f9adcd4ecf65fb443b7d65a |
| tests/foundation/test-runner.fixtures.mjs | d5b6dd7b313ed37adc6efffaadd0126a7c76a21d |
| tests/foundation/test-type-contexts.fixtures.mjs | 5852b7780680fdd3271054c3bf543a0205ba5fd6 |
| tsconfig.node.json | 1efe413b261b14ff29580ceee6dddce80f4d6d4e |
| vitest.config.ts | 0eb43a935da7a05e2552845db52d7d820bce5730 |

## 7. Actual qualification cases

F03 rows record actual context/compiler exit status (or exact recorded fields where status unavailable); remaining rows reproduce expected and actual from runner. All results are from final run, not reconstructed predictions.

| Suite | ID | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| F03_CASE | engine-positive | F03 oracle | {"context":"engine","status":0} | PASS |
| F03_CASE | game-positive | F03 oracle | {"context":"game","status":0} | PASS |
| F03_CASE | client-positive | F03 oracle | {"context":"client","status":0} | PASS |
| F03_CASE | tools-positive | F03 oracle | {"context":"tools","status":0} | PASS |
| F03_CASE | engine-type | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| F03_CASE | engine-dom | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'."]} | PASS |
| F03_CASE | engine-node | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig."]} | PASS |
| F03_CASE | engine-worker | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,17): error TS2304: Cannot find name 'DedicatedWorkerGlobalScope'."]} | PASS |
| F03_CASE | engine-test-global | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig."]} | PASS |
| F03_CASE | engine-strict-index | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,38): error TS2322: Type 'number \| undefined' is not assignable to type 'number'."]} | PASS |
| F03_CASE | engine-exact-optional | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,14): error TS2375: Type '{ a: undefined; }' is not assignable to type '{ a?: number; }' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties."]} | PASS |
| F03_CASE | engine-nonerasable | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,13): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled."]} | PASS |
| F03_CASE | engine-alias-@game | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,24): error TS2307: Cannot find module '@game' or its corresponding type declarations."]} | PASS |
| F03_CASE | engine-alias-@/local | F03 oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations."]} | PASS |
| F03_CASE | engine-ambient-baseline | F03 oracle | {"context":"engine","leaked":[]} | PASS |
| F03_CASE | game-type | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| F03_CASE | game-dom | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'."]} | PASS |
| F03_CASE | game-node | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig."]} | PASS |
| F03_CASE | game-worker | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,17): error TS2304: Cannot find name 'DedicatedWorkerGlobalScope'."]} | PASS |
| F03_CASE | game-test-global | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig."]} | PASS |
| F03_CASE | game-strict-index | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,38): error TS2322: Type 'number \| undefined' is not assignable to type 'number'."]} | PASS |
| F03_CASE | game-exact-optional | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,14): error TS2375: Type '{ a: undefined; }' is not assignable to type '{ a?: number; }' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties."]} | PASS |
| F03_CASE | game-nonerasable | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,13): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled."]} | PASS |
| F03_CASE | game-alias-@game | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,24): error TS2307: Cannot find module '@game' or its corresponding type declarations."]} | PASS |
| F03_CASE | game-alias-@/local | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations."]} | PASS |
| F03_CASE | game-alias-@engine/internal | F03 oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,24): error TS2307: Cannot find module '@engine/internal' or its corresponding type declarations."]} | PASS |
| F03_CASE | game-ambient-baseline | F03 oracle | {"context":"game","leaked":[]} | PASS |
| F03_CASE | client-ts-type | F03 oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| F03_CASE | client-sfc-script | F03 oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/Negative.vue(1,31): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| F03_CASE | client-sfc-template | F03 oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/Negative.vue(1,61): error TS2339: Property 'toUpperCase' does not exist on type '1'."]} | PASS |
| F03_CASE | client-node-global | F03 oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig."]} | PASS |
| F03_CASE | client-test-global | F03 oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig."]} | PASS |
| F03_CASE | client-engine-deep-alias | F03 oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,24): error TS2307: Cannot find module '@engine/internal' or its corresponding type declarations."]} | PASS |
| F03_CASE | client-direct-engine-resolution-only | F03 oracle | {"context":"client","status":0,"architecture":"F04_MUST_REJECT"} | PASS |
| F03_CASE | tools-type | F03 oracle | {"context":"tools","status":2,"diagnostics":["negative.config.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| F03_CASE | tools-dom | F03 oracle | {"context":"tools","status":2,"diagnostics":["negative.config.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'."]} | PASS |
| F03_CASE | tools-client-alias | F03 oracle | {"context":"tools","status":2,"diagnostics":["negative.config.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations."]} | PASS |
| F03_CASE | engine-transitive-dom | F03 oracle | {"context":"engine","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.dom.d.ts"} | PASS |
| F03_CASE | engine-transitive-node | F03 oracle | {"context":"engine","detected":66,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/@types/node/compatibility/iterators.d.ts"} | PASS |
| F03_CASE | engine-transitive-worker | F03 oracle | {"context":"engine","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.webworker.d.ts"} | PASS |
| F03_CASE | game-transitive-dom | F03 oracle | {"context":"game","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.dom.d.ts"} | PASS |
| F03_CASE | game-transitive-node | F03 oracle | {"context":"game","detected":66,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/@types/node/compatibility/iterators.d.ts"} | PASS |
| F03_CASE | game-transitive-worker | F03 oracle | {"context":"game","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.webworker.d.ts"} | PASS |
| F03_CASE | engine-positive | F03 oracle | {"context":"engine","status":0} | PASS |
| F03_CASE | game-positive | F03 oracle | {"context":"game","status":0} | PASS |
| F03_CASE | client-positive | F03 oracle | {"context":"client","status":0} | PASS |
| F03_CASE | tools-positive | F03 oracle | {"context":"tools","status":0} | PASS |
| F06_RUN_CASE | all-projects-exit | 0 | 0 | PASS |
| F06_RUN_CASE | property-fixture-collected | true | true | PASS |
| F06_RUN_CASE | engine-exit | 0 | 0 | PASS |
| F06_RUN_CASE | engine-collected | true | true | PASS |
| F06_RUN_CASE | game-exit | 0 | 0 | PASS |
| F06_RUN_CASE | game-collected | true | true | PASS |
| F06_RUN_CASE | client-pure-exit | 0 | 0 | PASS |
| F06_RUN_CASE | client-pure-collected | true | true | PASS |
| F06_RUN_CASE | client-ui-exit | 0 | 0 | PASS |
| F06_RUN_CASE | client-ui-collected | true | true | PASS |
| F06_RUN_CASE | architecture-exit | 0 | 0 | PASS |
| F06_RUN_CASE | architecture-collected | true | true | PASS |
| F06_RUN_CASE | deliberate-failure-nonzero | true | true | PASS |
| F06_RUN_CASE | deliberate-failure-collected | true | true | PASS |
| F06_RUN_CASE | property-failure-nonzero | true | true | PASS |
| F06_RUN_CASE | property-failure-diagnostic | true | true | PASS |
| F06_RUN_CASE | empty-selection-nonzero | true | true | PASS |
| F06_RUN_CASE | empty-selection-diagnostic | true | true | PASS |
| F06_RUN_CASE | recovery | 0 | 0 | PASS |
| F06_TYPES_CASE | engine-positive | 0 | 0 | PASS |
| F06_TYPES_CASE | engine-list-exit | 0 | 0 | PASS |
| F06_TYPES_CASE | engine-dom-library | false | false | PASS |
| F06_TYPES_CASE | engine-type-error | true | true | PASS |
| F06_TYPES_CASE | engine-type-error-no-unrelated-diagnostics | true | true | PASS |
| F06_TYPES_CASE | engine-no-implicit-test-global | true | true | PASS |
| F06_TYPES_CASE | engine-no-dom-type | true | true | PASS |
| F06_TYPES_CASE | engine-recovery | 0 | 0 | PASS |
| F06_TYPES_CASE | game-positive | 0 | 0 | PASS |
| F06_TYPES_CASE | game-list-exit | 0 | 0 | PASS |
| F06_TYPES_CASE | game-dom-library | false | false | PASS |
| F06_TYPES_CASE | game-type-error | true | true | PASS |
| F06_TYPES_CASE | game-type-error-no-unrelated-diagnostics | true | true | PASS |
| F06_TYPES_CASE | game-no-implicit-test-global | true | true | PASS |
| F06_TYPES_CASE | game-no-dom-type | true | true | PASS |
| F06_TYPES_CASE | game-recovery | 0 | 0 | PASS |
| F06_TYPES_CASE | client-pure-positive | 0 | 0 | PASS |
| F06_TYPES_CASE | client-pure-list-exit | 0 | 0 | PASS |
| F06_TYPES_CASE | client-pure-dom-library | false | false | PASS |
| F06_TYPES_CASE | client-pure-type-error | true | true | PASS |
| F06_TYPES_CASE | client-pure-type-error-no-unrelated-diagnostics | true | true | PASS |
| F06_TYPES_CASE | client-pure-no-implicit-test-global | true | true | PASS |
| F06_TYPES_CASE | client-pure-no-dom-type | true | true | PASS |
| F06_TYPES_CASE | client-pure-recovery | 0 | 0 | PASS |
| F06_TYPES_CASE | client-ui-positive | 0 | 0 | PASS |
| F06_TYPES_CASE | client-ui-list-exit | 0 | 0 | PASS |
| F06_TYPES_CASE | client-ui-dom-library | true | true | PASS |
| F06_TYPES_CASE | client-ui-type-error | true | true | PASS |
| F06_TYPES_CASE | client-ui-type-error-no-unrelated-diagnostics | true | true | PASS |
| F06_TYPES_CASE | client-ui-no-implicit-test-global | true | true | PASS |
| F06_TYPES_CASE | client-ui-recovery | 0 | 0 | PASS |
| F06_TYPES_CASE | engine-production-positive | 0 | 0 | PASS |
| F06_TYPES_CASE | engine-production-no-test-input | true | true | PASS |
| F06_TYPES_CASE | game-production-positive | 0 | 0 | PASS |
| F06_TYPES_CASE | game-production-no-test-input | true | true | PASS |
| F06_TYPES_CASE | client-production-no-test-input | true | true | PASS |
| F06_INTEGRATION_CASE | actual-vite-config | "/tmp/rivet-f06-integration-3i2YbE/apps/client/vite.config.ts" | "/tmp/rivet-f06-integration-3i2YbE/apps/client/vite.config.ts" | PASS |
| F06_INTEGRATION_CASE | actual-vite-base | "/build-and-break/" | "/build-and-break/" | PASS |
| F06_INTEGRATION_CASE | actual-vitest-projects | ["architecture","client-pure","client-ui","engine","game"] | ["architecture","client-pure","client-ui","engine","game"] | PASS |
| F06_INTEGRATION_CASE | actual-client-files | ["apps/client/src/App.vue","apps/client/src/main.ts"] | ["apps/client/src/App.vue","apps/client/src/main.ts"] | PASS |
| F06_INTEGRATION_CASE | actual-client-no-issues | [] | [] | PASS |
| F06_INTEGRATION_CASE | actual-client-resolver-agreement | true | true | PASS |
| F06_INTEGRATION_CASE | actual-full-gate-not-green | "BLOCKED" | "BLOCKED" | PASS |
| F06_INTEGRATION_CASE | actual-missing-headless-roots | ["engine/src/index.ts","game/src/index.ts"] | ["engine/src/index.ts","game/src/index.ts"] | PASS |
| F06_INTEGRATION_CASE | synthetic-full-gate | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| F06_INTEGRATION_CASE | synthetic-no-issues | [] | [] | PASS |
| F06_INTEGRATION_CASE | synthetic-project-comparisons | 5 | 5 | PASS |
| F06_INTEGRATION_CASE | owner-project-engine | ["ALLOW","engine/src/a.ts","engine/src/a.ts","engine/src/a.ts"] | ["ALLOW","engine/src/a.ts","engine/src/a.ts","engine/src/a.ts"] | PASS |
| F06_INTEGRATION_CASE | owner-project-game | ["ALLOW","engine/src/index.ts","engine/src/index.ts","engine/src/index.ts"] | ["ALLOW","engine/src/index.ts","engine/src/index.ts","engine/src/index.ts"] | PASS |
| F06_INTEGRATION_CASE | owner-project-client-pure | ["ALLOW","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts"] | ["ALLOW","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts"] | PASS |
| F06_INTEGRATION_CASE | owner-project-client-ui | ["ALLOW","game/src/index.ts","game/src/index.ts","game/src/index.ts"] | ["ALLOW","game/src/index.ts","game/src/index.ts","game/src/index.ts"] | PASS |
| F06_INTEGRATION_CASE | actual-game-test-resolver-marker | 1 | 1 | PASS |
| F06_INTEGRATION_CASE | forbidden-unused-status | "FAIL" | "FAIL" | PASS |
| F06_INTEGRATION_CASE | forbidden-unused-policy | true | true | PASS |
| F06_INTEGRATION_CASE | real-config-mismatch-status | "FAIL" | "FAIL" | PASS |
| F06_INTEGRATION_CASE | real-config-mismatch-witness | true | true | PASS |
| F06_INTEGRATION_CASE | recovery | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| F06_E2E_CASE | e2e-typecheck | 0 | 0 | PASS |
| F06_E2E_CASE | node-tooling-typecheck | 0 | 0 | PASS |
| F06_E2E_CASE | node-no-playwright-config | true | true | PASS |
| F06_E2E_CASE | node-no-playwright-declarations | true | true | PASS |
| F06_E2E_CASE | node-no-dom-libs | true | true | PASS |
| F06_E2E_CASE | e2e-config-included | true | true | PASS |
| F06_E2E_CASE | e2e-spec-included | true | true | PASS |
| F06_E2E_CASE | e2e-dom-libs | 2 | 2 | PASS |
| F06_E2E_CASE | artifact-scan | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| F06_E2E_CASE | positive-runner-exit | 0 | 0 | PASS |
| F06_E2E_CASE | positive-two-tests-no-skip | true | true | PASS |
| F06_E2E_CASE | actual-browser-evidence | true | true | PASS |
| F06_E2E_CASE | actual-missing-js-nonzero | true | true | PASS |
| F06_E2E_CASE | actual-missing-js-unexpected | 1 | 1 | PASS |
| F06_E2E_CASE | actual-missing-js-assertion | true | true | PASS |
| F06_E2E_CASE | empty-selection-nonzero | true | true | PASS |
| F06_E2E_CASE | empty-selection-diagnostic | true | true | PASS |
| F06_E2E_CASE | missing-browser-nonzero | true | true | PASS |
| F06_E2E_CASE | missing-browser-diagnostic | true | true | PASS |
| F06_E2E_CASE | missing-browser-not-pass | true | true | PASS |
| F06_E2E_CASE | nonlocal-origin-rejected | true | true | PASS |
| F06_E2E_CASE | recovery | true | true | PASS |
| F06_E2E_CASE | artifact-unchanged | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| F06_REQUIRED_CASE | clean-exit | 0 | 0 | PASS |
| F06_REQUIRED_CASE | clean-inventory | [11,11,11,11] | [11,11,11,11] | PASS |
| F06_REQUIRED_CASE | clean-status | "REQUIRED_VITEST_PASS" | "REQUIRED_VITEST_PASS" | PASS |
| F06_REQUIRED_CASE | required-skip-exit | 1 | 1 | PASS |
| F06_REQUIRED_CASE | required-skip-detected | true | true | PASS |
| F06_REQUIRED_CASE | required-skip-not-ordinary-failure | true | true | PASS |
| F06_REQUIRED_CASE | missing-required-file-exit | 1 | 1 | PASS |
| F06_REQUIRED_CASE | missing-required-file-detected | true | true | PASS |
| F06_REQUIRED_CASE | missing-file-not-ordinary-failure | true | true | PASS |
| F06_REQUIRED_CASE | extra-todo-exit | 1 | 1 | PASS |
| F06_REQUIRED_CASE | extra-todo-detected | true | true | PASS |
| F06_REQUIRED_CASE | ordinary-failure-exit | 1 | 1 | PASS |
| F06_REQUIRED_CASE | ordinary-failure-detected | true | true | PASS |
| F06_REQUIRED_CASE | recovery-exit | 0 | 0 | PASS |
| F06_REQUIRED_CASE | recovery-inventory | [11,11,11] | [11,11,11] | PASS |
