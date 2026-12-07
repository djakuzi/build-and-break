# F07 — Foundation Verification / M00 acceptance

Disposition: **DONE — scoped Foundation qualification PASS.** Stage9 / IT00 / M00 / WP-FOUND-LOCAL-CHECK. Evidence prepared for acceptance into main; exact qualified implementation identity is the non-workflow tree below. This does not certify actual gameplay, full headless architecture, network, physics, or release.

## 1. Exact revision and actual evidence

- Stage8 baseline: 04af1301d2d0dfc03145a094abb2e79e1f6024d1. F06 accepted main: b69618d98d81aead4c5c28394665326962f221ca.
- Final checked-out source: be5f63b7f088b8a8af00ae9b7a09d26581920ffe; workflow head: 941c72aad6d450076a8cb6af2b90c4819480e2a4; non-workflow implementation tree: 9bdec4d0b5ee99ad30838e707c9fa36a3d970d18.
- Final qualification: [47930389088](https://github.com/djakuzi/build-and-break/actions/runs/47930389088), job 147016929465, SUCCESS, 2026-12-07 UTC, Ubuntu24.04, Node24.23.0, npm11.21.3, TypeScript6.0.3, Vite8.4.1, Vue3.5.47, Vitest5.1.0, Playwright1.65.2 / Chromium159.0.8154.6. Hosted Linux is the recorded process exception; no permanent CI or deploy workflow accepted.
- npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund; exact reviewed lock SHA-256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83. Three actual manifest/lock/npmrc checksum rounds after root checks, regression, build; git diff and clean tracked status passed. No dependency changes, settings changes, deployment or new production modules.
- 208 Stage8 blobs unchanged. 287 non-workflow source blobs matched exactly; F07 delta 14 new, 44 modified, no deletion. Five temporary workflows in source candidate and the sixth final workflow excluded. Final report is the only additional file.

Sources: [8.10 qualification plan](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25 iteration backlog and DoD](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [8.30 handoff](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md).

| Prior package | Accepted evidence |
| --- | --- |
| F01 | [Environment](04-environment-qualification.md) |
| F02 | [Dependency lock](06-dependency-lock-qualification.md) |
| F03 | [Type contexts](07-type-context-qualification.md) |
| F04 | [Architecture](08-architecture-boundary-qualification.md) |
| F05 | [Static bootstrap](09-static-bootstrap-qualification.md) |
| F06 | [Test runner](10-test-runner-qualification.md) |

## 2. Run history

| Part | Run | Result |
| --- | --- | --- |
| F07.1 | [47925374710](https://github.com/djakuzi/build-and-break/actions/runs/47925374710) | FAIL 13/16: nested fixture omitted root solution tsconfig |
| F07.1 | [47925794307](https://github.com/djakuzi/build-and-break/actions/runs/47925794307) | PASS 16/16 after complete copied config |
| F07.2 inventory | [47926140978](https://github.com/djakuzi/build-and-break/actions/runs/47926140978) | Actual 45/56 files required formatting; one SFC typed lint false positive |
| F07.2 | [47926854277](https://github.com/djakuzi/build-and-break/actions/runs/47926854277) | FAIL: new fixture formatting |
| F07.2 inventory | [47927120920](https://github.com/djakuzi/build-and-break/actions/runs/47927120920) | Exact formatter output for one fixture |
| F07.2 | [47927297764](https://github.com/djakuzi/build-and-break/actions/runs/47927297764) | PASS 576/576 including 47 nested F03 assertions |
| F07.3 | [47928091964](https://github.com/djakuzi/build-and-break/actions/runs/47928091964) | FAIL: three new files formatting |
| F07.3 | [47928397932](https://github.com/djakuzi/build-and-break/actions/runs/47928397932) | PASS 20/20 |
| F07.4 | [47929212462](https://github.com/djakuzi/build-and-break/actions/runs/47929212462) | FAIL: two formatting failures |
| F07.4 | [47929517913](https://github.com/djakuzi/build-and-break/actions/runs/47929517913) | FAIL 29/32: Vue virtual helper and HTML entry not classified |
| F07.4 | [47929790530](https://github.com/djakuzi/build-and-break/actions/runs/47929790530) | FAIL: one formatting discrepancy |
| F07.4 | [47930114927](https://github.com/djakuzi/build-and-break/actions/runs/47930114927) | PASS 134/134 including F05 regression |
| F07.5 | [47930389088](https://github.com/djakuzi/build-and-break/actions/runs/47930389088) | PASS 644/644 direct logged assertions; 631 qualification cases + 13 repeated positive E2E assertions |

Failures retained; fixes use pinned formatter output, complete fixture checkout and exact helper attribution, not relaxed gate. The supplemental F02 hashes for esrecurse, imurmurhash and natural-compare were rechecked against original job146940915311 and match prior record.

## 3. Actual clean-checkout commands

| Command | Disposition |
| --- | --- |
| npm ci | PASS; pinned reviewed lock |
| npm run check | FOUNDATION_LOCAL_CHECK_SCOPE_PASS |
| npm run typecheck | PASS FOUNDATION_TYPE_CONTEXT_SCOPE_PASS / actual headless NOT_RUN |
| npm run architecture:check | PASS FOUNDATION_ARCHITECTURE_SCOPE_PASS / actual architecture BLOCKED |
| npm run lint | PASS  |
| npm run format:check | PASS  |
| npm run test | PASS REQUIRED_VITEST_PASS |
| npm run test:e2e | PASS 13/13, two actual Chromium tests, no skip |
| Full regression | PASS |
| npm run build | PASS |
| npm run artifact:check | STATIC_ARTIFACT_SCOPE_PASS |
| npm run artifact:inventory | FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS |
| Manifest, lock, npmrc and tracked checkout integrity | PASS |

Direct compiler contexts: engine=NOT_RUN, game=NOT_RUN, client=PASS, tools=PASS, engine-test=PASS, game-test=PASS, client-pure-test=PASS, client-ui-test=PASS, e2e-test=PASS. Actual headless NOT_RUN remains explicit. Required Vitest: 11/11 required tests, 11 collected, zero issues. Actual full architecture remains BLOCKED for missing headless roots. The Foundation aggregate acknowledges only planned scoped absence and runs real synthetic compiler/architecture controls, not actual headless gameplay.

19 scripts: dev/build/preview, typecheck:engine/game/client/tools/tests and typecheck, test/test:e2e, lint/format:check/format, architecture:check/architecture:check:actual/check, artifact:check/artifact:inventory. Check is ordered, fail-fast, nonmutating; independent browser/build/artifact checks remain required.

## 4. Final assertion counts

| Suite | Passed / total |
| --- | ---: |
| F03_CASE | 47/47 |
| F06_E2E_CASE | 36/36 |
| F07_COMMAND_CASE | 16/16 |
| F07_STYLE_CASE | 20/20 |
| F04_POLICY_CASE | 60/60 |
| F04_TS_CASE | 44/44 |
| F04_SFC_CASE | 35/35 |
| F04_GRAPH_CASE | 25/25 |
| F04_DECL_CASE | 43/43 |
| F04_CROSS_CASE | 15/15 |
| F04_GATE_CASE | 36/36 |
| F05_BOOT_CASE | 18/18 |
| F05_HTTP_CASE | 42/42 |
| F05_ART_CASE | 39/39 |
| F05_BROWSER_CASE | 22/22 |
| F06_RUN_CASE | 19/19 |
| F06_TYPES_CASE | 36/36 |
| F06_INTEGRATION_CASE | 21/21 |
| F06_REQUIRED_CASE | 15/15 |
| F07_QUALITY_CASE | 20/20 |
| F07_ARTIFACT_CASE | 35/35 |
| All directly logged assertions | 644/644 |
| Qualification basis excluding 13 repeated positive E2E assertions | 631/631 |

F03=47, F04=258, F05=121, F06=114 (including 23 qualified E2E), F07.1–4=91. These are assertion executions, not unique test functions. F03 includes explicit recovery rows with repeated IDs; ordinal below disambiguates. Nested subprocess assertions are not double counted. Real Playwright run summaries include positive and recovery, expected failing missing JS, no tests, missing browser and nonlocal origin; no failure suppressed. Actual browser version 159.0.8154.6, browser context isolation and missing bundle assertion validated. Cache hit NOT_TESTED (routing disables cache).

| Playwright invocation | Exit | Stats |
| --- | ---: | --- |
| [] | 0 | {"startTime":"2026-12-07T22:08:10.182Z","duration":1199.598,"expected":2,"skipped":0,"unexpected":0,"flaky":0} |
| [] | 0 | {"startTime":"2026-12-07T22:11:26.007Z","duration":1050.31,"expected":2,"skipped":0,"unexpected":0,"flaky":0} |
| ["--grep","mounts the production shell"] | 1 | {"startTime":"2026-12-07T22:11:27.572Z","duration":3721.591,"expected":0,"skipped":0,"unexpected":1,"flaky":0} |
| ["--grep","F06_NO_SUCH_TEST_QUALIFICATION"] | 1 | {"startTime":"2026-12-07T22:11:31.812Z","duration":42.76999999999998,"expected":0,"skipped":0,"unexpected":0,"flaky":0} |
| ["--grep","mounts the production shell"] | 1 | {"startTime":"2026-12-07T22:11:32.370Z","duration":497.88199999999995,"expected":0,"skipped":0,"unexpected":1,"flaky":0} |
| ["--list"] | 1 | null |
| [] | 0 | {"startTime":"2026-12-07T22:11:33.907Z","duration":1022.988,"expected":2,"skipped":0,"unexpected":0,"flaky":0} |

## 5. Production artifact and license inventory

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| assets/index-DbEGdB_2.js | 63190 | 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c |
| index.html | 339 | 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 |
| Total | 63529 | |

Independent Vite rebuild exactly matches every path, byte count and hash. No source map, unreviewed output, unknown module IDs or notice mismatch in actual build. Exact chunk module attribution:

| Module | Kind | Lock package | Rendered length (bundler metadata) |
| --- | --- | --- | ---: |
| plugin-vue:export-helper | VUE_GENERATED_HELPER | — | 197 |
| vite/modulepreload-polyfill.js | VITE_GENERATED_HELPER | — | 1185 |
| dist/reactivity.esm-bundler.js | PACKAGE | node_modules/@vue/reactivity | 37488 |
| dist/runtime-core.esm-bundler.js | PACKAGE | node_modules/@vue/runtime-core | 97047 |
| dist/runtime-dom.esm-bundler.js | PACKAGE | node_modules/@vue/runtime-dom | 12635 |
| dist/shared.esm-bundler.js | PACKAGE | node_modules/@vue/shared | 7810 |
| apps/client/index.html | PROJECT_SOURCE | — | 0 |
| apps/client/src/App.vue | PROJECT_SOURCE | — | 430 |
| apps/client/src/main.ts | PROJECT_SOURCE | — | 225 |

Four Vue runtime package modules, two exact generated helpers (Vite and @vitejs/plugin-vue), three project sources. Rendered length is not minified per-module shipped bytes. All 27 notice records verified: 25 non-dev and two build-tool helper owners; membership in lock does not prove shipment.

| Lock path | Version | License | Notice file | Actual SHA-256 |
| --- | --- | --- | --- | --- |
| node_modules/@babel/helper-string-parser | 7.29.17 | MIT | LICENSE | 117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76 |
| node_modules/@babel/helper-validator-identifier | 7.29.17 | MIT | LICENSE | 117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76 |
| node_modules/@babel/parser | 7.29.17 | MIT | LICENSE | 2e97627cb278aa7556fb9e8817368302301a595b6c7582512b8d74c57b773652 |
| node_modules/@babel/types | 7.29.17 | MIT | LICENSE | 117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76 |
| node_modules/@jridgewell/sourcemap-codec | 1.6.0 | MIT | LICENSE | 769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c |
| node_modules/@vitejs/plugin-vue | 6.1.1 | MIT | LICENSE | 29b68325fe026047d13e187b44c33b2acacf7dc647dec4583702e59f235e13b5 |
| node_modules/@vue/compiler-core | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/compiler-core/node_modules/entities | 7.0.1 | BSD-2-Clause | LICENSE | cb992345949ccd6e8394b2cd6c465f7b897c864f845937dbf64e8997f389e164 |
| node_modules/@vue/compiler-core/node_modules/estree-walker | 2.0.2 | MIT | LICENSE | 8a6dcbabe7179f9c8489c08a7d874d0f1e093ae7449e03756ccf87cb9d0e296e |
| node_modules/@vue/compiler-dom | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/compiler-sfc | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/compiler-sfc/node_modules/estree-walker | 2.0.2 | MIT | LICENSE | 8a6dcbabe7179f9c8489c08a7d874d0f1e093ae7449e03756ccf87cb9d0e296e |
| node_modules/@vue/compiler-sfc/node_modules/magic-string | 0.30.21 | MIT | LICENSE | 1cbe51b907662f6cb1492b16c359384a595180bf0e4d101603ed525e75c4e484 |
| node_modules/@vue/compiler-ssr | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/reactivity | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/runtime-core | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/runtime-dom | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/server-renderer | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/@vue/shared | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |
| node_modules/csstype | 3.2.4 | MIT | LICENSE | 11d55bd4541c75ee7879547ac49089c489163dae49551389713c3d026cab383e |
| node_modules/nanoid | 3.3.20 | MIT | LICENSE | da4db1480d9beea3483a2eda5c53b22238d0827d57da162b48f122e04d2d9987 |
| node_modules/picocolors | 1.1.1 | ISC | LICENSE | 6582629e2979466878f6014313dcc2f3756c9616148682227ce3063dde310750 |
| node_modules/postcss | 8.5.34 | MIT | LICENSE | 5be1f3465bba68a626777f984878814aaf35e7ef8e9fd314d469bcf887050fb8 |
| node_modules/source-map-js | 1.3.0 | BSD-3-Clause | LICENSE | 6cb0631f71c7749763fd3dd1d5bee52dd1070ec17f2edc1710079ad070bd2fbd |
| node_modules/typescript | 6.0.3 | Apache-2.0 | LICENSE.txt | a7d00bfd54525bc694b6e32f64c7ebcf5e6b7ae3657be5cc12767bce74654a47 |
| node_modules/vite | 8.4.1 | MIT | LICENSE.md | 08e33b877348f46a921426e3defcc97d010e720a20e21ebf008ce5d655d1e7aa |
| node_modules/vue | 3.5.47 | MIT | LICENSE | 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 |

## 6. Acceptance criteria and remaining limits

| Criterion | Evidence and result |
| --- | --- |
| FT-A10 | PASS scoped: unused forbidden production import of test helper NONPRODUCTION_TARGET; actual aggregate exits1, subsequent lint/format/test NOT_RUN; partial headless BLOCKED, missing App.vue rejected |
| FT-A12 | PASS scoped: actual F05 sentinel builds and output scan; allowed-shape modification rejected by independent inventory; notice mismatch; nested symlink/dangling symlink/hardlink and dangling public root rejected before copy |
| FT-A17 | PASS: explicit any/floating Promise and duplicate Vue attribute rejected; bad formatting nonzero without writes; recovery and exact snapshots |
| F01–F06 | DONE in previously accepted scopes; F03–F06 full regression passed |
| F07 / IT00 / M00 | Scoped local foundation contract PASS; all mandatory evidence observed |
| Stage10 F08 | Next eligible documentation and AI guardrails package; not implemented |
| Stage11 F09 / Q01 / G6 | Actual independent headless runtime NOT_RUN/BLOCKED; no promotion |
| Stage14/15 | Permanent CI, final license notices and permissioned release NOT_RUN |

Decisions and constraints:
- Temporary read-only GitHub Actions qualification on hosted Linux remains the recorded process exception because local toolchain/DNS unavailable. No claim Windows/macOS or all native binaries qualified. Actions Node20 target forced to Node24 warning remains for Stage14 review.
- Formatting normalized existing code using actual Prettier output; single SFC import lint exception justified by actual vue-tsc. Strict type contexts and negative cases retained. F02 Vue Test Utils deferred, createApp/jsdom only scoped component smoke.
- Static text artifact allowlist and known marker scanner not a general secret detector or concurrent-filesystem security sandbox. Public pre-copy links guard is scoped. No real secrets used. No release authorization, license legal certification, performance budget, deployment or actual cache-hit claim.
- Engine/Game tests synthetic; only App.vue and main.ts actual production source. No physics, network, persistence, real runtime determinism, Firefox/WebKit, real device or performance acceptance. No individual risk or later gate automatically closed. Stage9 completion is milestone count, not MVP completion.
- Nominal Stage9 31/31 RP at accepted package scope, not elapsed time or rework effort. Stage9 7/7 packages, roadmap 10/17 stages by count after main acceptance.

## 7. Exact F07 implementation delta

| Path | Git blob SHA |
| --- | --- |
| .editorconfig | 1014ba78880c899e842b397cb89a878be4671f7d |
| .prettierignore | c7e79235f26d38332e0d014898af4019e0653e97 |
| apps/client/src/main.ts | 69a517e6481a741d459db556991f01cd00ecafd7 |
| apps/client/tsconfig.app.json | c33875295648c082c6bdd20b00a855f74b04181f |
| apps/client/tsconfig.test.pure.json | a296ef6bfe824383731bd33f394debf88e97f7d2 |
| apps/client/tsconfig.test.ui.json | f7ff0b820d0de5ade64ed617c7552757c23ccce5 |
| apps/client/vite.config.ts | 3a28e202eee6cd38d826222510d46c428332d83f |
| engine/tsconfig.json | 6f0b3dbf999db0b9da2bf5ed357c9ca97011274f |
| engine/tsconfig.test.json | 7a2b33ab2c84517ff52811d0b96fbf66a7ab2532 |
| eslint.config.mjs | 21b281c5c9147abbfb9fa6a23f15737692430648 |
| game/tsconfig.json | 2462dc62ff8a7749fb1a65f0ffce34e0996475f9 |
| game/tsconfig.test.json | 1f250a2d73eb635f965b37722527659479bc3270 |
| package.json | 74734f7028facb34b83a57080fb59429cee17290 |
| playwright.config.ts | 4fa278792075b8375f23dc3701d874b693dd9802 |
| prettier.config.mjs | 6f94fc76b2c6da3750cc879c7e82d1c7f5c5bd8d |
| tests/architecture/boundary-cross-resolver.fixtures.mjs | 824b52f705e1a0def851ed7d106038e51496f2d8 |
| tests/architecture/boundary-cross-resolver.mjs | a8607888712bc9182ae749e8890b957a4e2ba2ac |
| tests/architecture/boundary-declarations.fixtures.mjs | 591ae34c4874624fbb45ae34429970801887f0b1 |
| tests/architecture/boundary-declarations.mjs | 71b3a4e91ae272c62ff4e5aa03f70c01a98ca29a |
| tests/architecture/boundary-gate.fixtures.mjs | 8f5ce1de5a37d85c7018c63c02afa9ab2b624458 |
| tests/architecture/boundary-gate.mjs | 7587876f62c418abf47b93b9c071394a2da8bdb5 |
| tests/architecture/boundary-graph.fixtures.mjs | d0ce8b61b0bbad09757ca66129894c9224ed570f |
| tests/architecture/boundary-graph.mjs | 015ef6ce4cc2d23f52d6c9698742cb5a8172322f |
| tests/architecture/boundary-policy.fixtures.mjs | d69d1f878f2bd3b4cb1f3386077457613cde1b64 |
| tests/architecture/boundary-policy.mjs | 44423cdc8bda4bf35b4436b2a5d12d0d26155b7f |
| tests/architecture/boundary-resolver.fixtures.mjs | 21ca8c2dae36a2e0aa0ed302b98dcb25b27676ce |
| tests/architecture/boundary-resolver.mjs | bef26843896fbfd632ba13492e2f8c6ae87054b7 |
| tests/architecture/boundary-sfc.fixtures.mjs | d9f3f5c86c0766011b27fd1edfc56a5a6f41a124 |
| tests/architecture/boundary-sfc.mjs | 431c82c13f84e5966280ec95a7fdb8f153e963bf |
| tests/architecture/boundary-ts-ast.mjs | a82a290b5198e1e9c3a92c1d2e0e096bc23c912b |
| tests/architecture/type-contexts.mjs | 99f6eb8e3d19f32d1f33a1e05f11b5e5d0693cba |
| tests/e2e/bootstrap.spec.ts | 7dd2b345ca7d6a9b1570eb1e4c66080f92579a7c |
| tests/e2e/tsconfig.test.json | 5ff600d80077613be58a4a68da2eefd785058791 |
| tests/foundation/architecture-check.mjs | 06418e6b13b33aa99eb42d18b14f59c67659545d |
| tests/foundation/artifact-check.mjs | 1ea1533204203c4b7534f13aa4d63868ba5d2bcb |
| tests/foundation/artifact-inventory.mjs | 0ea804f2527f75d45b68714d38181886ba1e60d2 |
| tests/foundation/artifact-license-baseline.json | be9006df5dd3fa736ffc9771b3a0dd67d4b15fc8 |
| tests/foundation/artifact-qualification.fixtures.mjs | b981b3f41683648dba5f448ac1c436fd4b2777e3 |
| tests/foundation/check.mjs | 0f5c28437c74f9a79da6ffe1c9ef6f67e36200c9 |
| tests/foundation/quality-gate.fixtures.mjs | 152144277bbae66400c458b74d50a7f3e3e7a313 |
| tests/foundation/required-vitest.fixtures.mjs | 502cf9267e89181705816d56ed278c76f1a8ff35 |
| tests/foundation/required-vitest.mjs | 29a59182c916964545bcbd2c2ad9085a6a25e7d3 |
| tests/foundation/root-commands.fixtures.mjs | 69a602611be02b8d665af0d8f7d53bd09c0a21db |
| tests/foundation/runner/client-ui/bootstrap.test.ts | b53c9771129db4135276b747bcd4298e1bbb37d2 |
| tests/foundation/runner/engine/property.test.ts | b8bc4c2da0cdfd09945d474e9fe786058005dbda |
| tests/foundation/static-artifact.fixtures.mjs | 7bae2a1e669105d8e02641a69fc7572a2f0d082c |
| tests/foundation/static-artifact.mjs | 1034698285af1af7026a7f86e854bfa196b6d40f |
| tests/foundation/static-bootstrap.fixtures.mjs | c7e7a77fb8dd9912f26a8b478b706ab54e5c07f9 |
| tests/foundation/static-browser.fixtures.mjs | 5c2c1874813320317e6406b3aea0108c65281cdd |
| tests/foundation/static-subpath.fixtures.mjs | 2f291cfa12a60c86a7219412c27c08df16a51234 |
| tests/foundation/style-qualification.fixtures.mjs | 194c9d8934ee7fa802a052136510dea152302bcf |
| tests/foundation/test-config-integration.fixtures.mjs | b26c291c90a18d3ad7e045f56d678ee21abc9e54 |
| tests/foundation/test-e2e.fixtures.mjs | 8349524239bd397e7950c2cc134f744de893ce3a |
| tests/foundation/test-runner.fixtures.mjs | 217ef0d2ff2be0f0d7d2157034af4451760939c2 |
| tests/foundation/test-type-contexts.fixtures.mjs | 53b22da611102ca32a6116188e29a6bfc4cf8a5a |
| tests/foundation/typecheck.mjs | 0a8f4e620e9ac52f8b460b5bdc0ea158726d6090 |
| tsconfig.node.json | de47282cb23d2d9aab4fd4bb05d0eac77ae46090 |
| vitest.config.ts | 6e3e9ac3a5bc999303783f3c3ca08ff4ab5f9045 |

## 8. Full final-run assertion register

Rows from actual final job, in execution order; repeated IDs retained. Large values shortened only here; original linked log contains full expected/actual. For F03 the oracle and actual compiler context/exit are recorded by its fixture, with full diagnostic in log. No reconstructed predictions.

| # | Suite | Case | Expected | Actual | Result |
| ---: | --- | --- | --- | --- | --- |
| 1 | F03_CASE | engine-positive | F03 fixture oracle | {"context":"engine","status":0} | PASS |
| 2 | F03_CASE | game-positive | F03 fixture oracle | {"context":"game","status":0} | PASS |
| 3 | F03_CASE | client-positive | F03 fixture oracle | {"context":"client","status":0} | PASS |
| 4 | F03_CASE | tools-positive | F03 fixture oracle | {"context":"tools","status":0} | PASS |
| 5 | F03_CASE | engine-type | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| 6 | F03_CASE | engine-dom | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'."]} | PASS |
| 7 | F03_CASE | engine-node | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig."]} | PASS |
| 8 | F03_CASE | engine-worker | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,17): error TS2304: Cannot find name 'DedicatedWorkerGlobalScope'."]} | PASS |
| 9 | F03_CASE | engine-test-global | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig."]} | PASS |
| 10 | F03_CASE | engine-strict-index | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,38): error TS2322: Type 'number \| undefined' is not assignable to type 'number'."]} | PASS |
| 11 | F03_CASE | engine-exact-optional | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,14): error TS2375: Type '{ a: undefined; }' is not assignable to type '{ a?: number; }' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties."]} | PASS |
| 12 | F03_CASE | engine-nonerasable | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,13): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled."]} | PASS |
| 13 | F03_CASE | engine-alias-@game | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,24): error TS2307: Cannot find module '@game' or its corresponding type declarations."]} | PASS |
| 14 | F03_CASE | engine-alias-@/local | F03 fixture oracle | {"context":"engine","status":2,"diagnostics":["engine/src/negative.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations."]} | PASS |
| 15 | F03_CASE | engine-ambient-baseline | F03 fixture oracle | {"context":"engine","leaked":[]} | PASS |
| 16 | F03_CASE | game-type | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| 17 | F03_CASE | game-dom | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'."]} | PASS |
| 18 | F03_CASE | game-node | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig."]} | PASS |
| 19 | F03_CASE | game-worker | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,17): error TS2304: Cannot find name 'DedicatedWorkerGlobalScope'."]} | PASS |
| 20 | F03_CASE | game-test-global | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig."]} | PASS |
| 21 | F03_CASE | game-strict-index | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,38): error TS2322: Type 'number \| undefined' is not assignable to type 'number'."]} | PASS |
| 22 | F03_CASE | game-exact-optional | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,14): error TS2375: Type '{ a: undefined; }' is not assignable to type '{ a?: number; }' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties."]} | PASS |
| 23 | F03_CASE | game-nonerasable | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,13): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled."]} | PASS |
| 24 | F03_CASE | game-alias-@game | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,24): error TS2307: Cannot find module '@game' or its corresponding type declarations."]} | PASS |
| 25 | F03_CASE | game-alias-@/local | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations."]} | PASS |
| 26 | F03_CASE | game-alias-@engine/internal | F03 fixture oracle | {"context":"game","status":2,"diagnostics":["game/src/negative.ts(1,24): error TS2307: Cannot find module '@engine/internal' or its corresponding type declarations."]} | PASS |
| 27 | F03_CASE | game-ambient-baseline | F03 fixture oracle | {"context":"game","leaked":[]} | PASS |
| 28 | F03_CASE | client-ts-type | F03 fixture oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| 29 | F03_CASE | client-sfc-script | F03 fixture oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/Negative.vue(1,31): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| 30 | F03_CASE | client-sfc-template | F03 fixture oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/Negative.vue(1,61): error TS2339: Property 'toUpperCase' does not exist on type '1'."]} | PASS |
| 31 | F03_CASE | client-node-global | F03 fixture oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig."]} | PASS |
| 32 | F03_CASE | client-test-global | F03 fixture oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig."]} | PASS |
| 33 | F03_CASE | client-engine-deep-alias | F03 fixture oracle | {"context":"client","status":2,"diagnostics":["apps/client/src/negative.ts(1,24): error TS2307: Cannot find module '@engine/internal' or its corresponding type declarations."]} | PASS |
| 34 | F03_CASE | client-direct-engine-resolution-only | F03 fixture oracle | {"context":"client","status":0,"architecture":"F04_MUST_REJECT"} | PASS |
| 35 | F03_CASE | tools-type | F03 fixture oracle | {"context":"tools","status":2,"diagnostics":["negative.config.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'."]} | PASS |
| 36 | F03_CASE | tools-dom | F03 fixture oracle | {"context":"tools","status":2,"diagnostics":["negative.config.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'."]} | PASS |
| 37 | F03_CASE | tools-client-alias | F03 fixture oracle | {"context":"tools","status":2,"diagnostics":["negative.config.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations."]} | PASS |
| 38 | F03_CASE | engine-transitive-dom | F03 fixture oracle | {"context":"engine","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.dom.d.ts"} | PASS |
| 39 | F03_CASE | engine-transitive-node | F03 fixture oracle | {"context":"engine","detected":66,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/@types/node/compatibility/iterators.d.ts"} | PASS |
| 40 | F03_CASE | engine-transitive-worker | F03 fixture oracle | {"context":"engine","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.webworker.d.ts"} | PASS |
| 41 | F03_CASE | game-transitive-dom | F03 fixture oracle | {"context":"game","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.dom.d.ts"} | PASS |
| 42 | F03_CASE | game-transitive-node | F03 fixture oracle | {"context":"game","detected":66,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/@types/node/compatibility/iterators.d.ts"} | PASS |
| 43 | F03_CASE | game-transitive-worker | F03 fixture oracle | {"context":"game","detected":1,"example":"/home/runner/work/build-and-break/build-and-break/node_modules/typescript/lib/lib.webworker.d.ts"} | PASS |
| 44 | F03_CASE | engine-positive | F03 fixture oracle | {"context":"engine","status":0} | PASS |
| 45 | F03_CASE | game-positive | F03 fixture oracle | {"context":"game","status":0} | PASS |
| 46 | F03_CASE | client-positive | F03 fixture oracle | {"context":"client","status":0} | PASS |
| 47 | F03_CASE | tools-positive | F03 fixture oracle | {"context":"tools","status":0} | PASS |
| 48 | F06_E2E_CASE | e2e-typecheck | 0 | 0 | PASS |
| 49 | F06_E2E_CASE | node-tooling-typecheck | 0 | 0 | PASS |
| 50 | F06_E2E_CASE | node-no-playwright-config | true | true | PASS |
| 51 | F06_E2E_CASE | node-no-playwright-declarations | true | true | PASS |
| 52 | F06_E2E_CASE | node-no-dom-libs | true | true | PASS |
| 53 | F06_E2E_CASE | e2e-config-included | true | true | PASS |
| 54 | F06_E2E_CASE | e2e-spec-included | true | true | PASS |
| 55 | F06_E2E_CASE | e2e-dom-libs | 2 | 2 | PASS |
| 56 | F06_E2E_CASE | artifact-scan | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| 57 | F06_E2E_CASE | positive-runner-exit | 0 | 0 | PASS |
| 58 | F06_E2E_CASE | positive-two-tests-no-skip | true | true | PASS |
| 59 | F06_E2E_CASE | actual-browser-evidence | true | true | PASS |
| 60 | F06_E2E_CASE | artifact-unchanged | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 61 | F07_COMMAND_CASE | engine-direct-not-run | [2,true] | [2,true] | PASS |
| 62 | F07_COMMAND_CASE | game-direct-not-run | [2,true] | [2,true] | PASS |
| 63 | F07_COMMAND_CASE | foundation-typecheck-exit | 0 | 0 | PASS |
| 64 | F07_COMMAND_CASE | foundation-scope-explicit | true | true | PASS |
| 65 | F07_COMMAND_CASE | foundation-f03-evidence | true | true | PASS |
| 66 | F07_COMMAND_CASE | client-type-error-nonzero | true | true | PASS |
| 67 | F07_COMMAND_CASE | client-recovery | 0 | 0 | PASS |
| 68 | F07_COMMAND_CASE | engine-real-compiler-fixture | 0 | 0 | PASS |
| 69 | F07_COMMAND_CASE | game-real-compiler-fixture | 0 | 0 | PASS |
| 70 | F07_COMMAND_CASE | engine-type-error-nonzero | true | true | PASS |
| 71 | F07_COMMAND_CASE | required-test-command | true | true | PASS |
| 72 | F07_COMMAND_CASE | build-command | 0 | 0 | PASS |
| 73 | F07_COMMAND_CASE | build-artifact | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| 74 | F07_COMMAND_CASE | nonempty-output-refused | true | true | PASS |
| 75 | F07_COMMAND_CASE | nonempty-output-preserved | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 76 | F07_COMMAND_CASE | manifest-lock-and-npmrc-preserved | ["326a77d19cbec38f418e5c5b663e08ff699bb22eabbe2eafd8cb484f920a6687","b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83","5cf536f946b007ed45b6936e85beb384a5aaecd39f801c54b1426c386792a0d3"] | ["326a77d19cbec38f418e5c5b663e08ff699bb22eabbe2eafd8cb484f920a6687","b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83","5cf536f946b007ed45b6936e85beb384a5aaecd39f801c54b1426c386792a0d3"] | PASS |
| 77 | F07_STYLE_CASE | clean-lint | 0 | 0 | PASS |
| 78 | F07_STYLE_CASE | clean-format-check | 0 | 0 | PASS |
| 79 | F07_STYLE_CASE | clean-checks-nonmutating | Full value in run log (7152 JSON characters) | Full value in run log (7152 JSON characters) | PASS |
| 80 | F07_STYLE_CASE | invalid-ts-exit | true | true | PASS |
| 81 | F07_STYLE_CASE | invalid-ts-explicit-any | true | true | PASS |
| 82 | F07_STYLE_CASE | invalid-ts-floating-promise | true | true | PASS |
| 83 | F07_STYLE_CASE | invalid-ts-nonmutating | Full value in run log (7267 JSON characters) | Full value in run log (7267 JSON characters) | PASS |
| 84 | F07_STYLE_CASE | invalid-vue-exit | true | true | PASS |
| 85 | F07_STYLE_CASE | invalid-vue-diagnostic | true | true | PASS |
| 86 | F07_STYLE_CASE | invalid-vue-nonmutating | Full value in run log (7280 JSON characters) | Full value in run log (7280 JSON characters) | PASS |
| 87 | F07_STYLE_CASE | invalid-format-exit | true | true | PASS |
| 88 | F07_STYLE_CASE | invalid-format-path | true | true | PASS |
| 89 | F07_STYLE_CASE | invalid-format-nonmutating | Full value in run log (7267 JSON characters) | Full value in run log (7267 JSON characters) | PASS |
| 90 | F07_STYLE_CASE | explicit-format-exit | 0 | 0 | PASS |
| 91 | F07_STYLE_CASE | explicit-format-only-probe-changed | ["apps/client/src/app/shared/lib/style-probe.ts"] | ["apps/client/src/app/shared/lib/style-probe.ts"] | PASS |
| 92 | F07_STYLE_CASE | formatted-probe-check | 0 | 0 | PASS |
| 93 | F07_STYLE_CASE | formatted-probe-lint | 0 | 0 | PASS |
| 94 | F07_STYLE_CASE | recovery-lint | 0 | 0 | PASS |
| 95 | F07_STYLE_CASE | recovery-format | 0 | 0 | PASS |
| 96 | F07_STYLE_CASE | recovery-identical-files | Full value in run log (7152 JSON characters) | Full value in run log (7152 JSON characters) | PASS |
| 97 | F04_POLICY_CASE | game-engine-public | "ALLOW" | "ALLOW" | PASS |
| 98 | F04_POLICY_CASE | game-engine-type | "ALLOW" | "ALLOW" | PASS |
| 99 | F04_POLICY_CASE | game-engine-relative | "PUBLIC_SPECIFIER" | "PUBLIC_SPECIFIER" | PASS |
| 100 | F04_POLICY_CASE | game-engine-private | "PUBLIC_ENTRY" | "PUBLIC_ENTRY" | PASS |
| 101 | F04_POLICY_CASE | engine-game | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 102 | F04_POLICY_CASE | game-client | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 103 | F04_POLICY_CASE | bootstrap-game | "ALLOW" | "ALLOW" | PASS |
| 104 | F04_POLICY_CASE | bootstrap-engine | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 105 | F04_POLICY_CASE | match-game | "ALLOW" | "ALLOW" | PASS |
| 106 | F04_POLICY_CASE | presentation-game-type | "ALLOW" | "ALLOW" | PASS |
| 107 | F04_POLICY_CASE | presentation-game-runtime | "GAME_TYPE_ONLY" | "GAME_TYPE_ONLY" | PASS |
| 108 | F04_POLICY_CASE | app-feature-game-type | "ALLOW" | "ALLOW" | PASS |
| 109 | F04_POLICY_CASE | app-feature-game-runtime | "GAME_TYPE_ONLY" | "GAME_TYPE_ONLY" | PASS |
| 110 | F04_POLICY_CASE | app-root-game | "APP_CAPABILITY" | "APP_CAPABILITY" | PASS |
| 111 | F04_POLICY_CASE | app-shared-game | "APP_CAPABILITY" | "APP_CAPABILITY" | PASS |
| 112 | F04_POLICY_CASE | app-match-public | "ALLOW" | "ALLOW" | PASS |
| 113 | F04_POLICY_CASE | app-match-private | "PUBLIC_ENTRY" | "PUBLIC_ENTRY" | PASS |
| 114 | F04_POLICY_CASE | app-presentation | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 115 | F04_POLICY_CASE | core-app | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 116 | F04_POLICY_CASE | core-config | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 117 | F04_POLICY_CASE | match-assets | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 118 | F04_POLICY_CASE | feature-peer | "FEATURE_PEER" | "FEATURE_PEER" | PASS |
| 119 | F04_POLICY_CASE | feature-local | "ALLOW" | "ALLOW" | PASS |
| 120 | F04_POLICY_CASE | feature-overlay | "APP_LAYER_EDGE" | "APP_LAYER_EDGE" | PASS |
| 121 | F04_POLICY_CASE | shared-feature | "APP_LAYER_EDGE" | "APP_LAYER_EDGE" | PASS |
| 122 | F04_POLICY_CASE | store-ui | "STORE_SHARED_UI" | "STORE_SHARED_UI" | PASS |
| 123 | F04_POLICY_CASE | store-pure-shared | "ALLOW" | "ALLOW" | PASS |
| 124 | F04_POLICY_CASE | shared-atoms-peer | "SHARED_COMPONENT_PEER" | "SHARED_COMPONENT_PEER" | PASS |
| 125 | F04_POLICY_CASE | shared-widget-atom | "ALLOW" | "ALLOW" | PASS |
| 126 | F04_POLICY_CASE | shared-atom-widget | "SHARED_LAYER_EDGE" | "SHARED_LAYER_EDGE" | PASS |
| 127 | F04_POLICY_CASE | runtime-tool | "CORE_RUNTIME_TOOL" | "CORE_RUNTIME_TOOL" | PASS |
| 128 | F04_POLICY_CASE | tool-runtime | "ALLOW" | "ALLOW" | PASS |
| 129 | F04_POLICY_CASE | tool-peer | "CORE_TOOL_PEER" | "CORE_TOOL_PEER" | PASS |
| 130 | F04_POLICY_CASE | production-test | "NONPRODUCTION_TARGET" | "NONPRODUCTION_TARGET" | PASS |
| 131 | F04_POLICY_CASE | production-fixture-in-src | "NONPRODUCTION_TARGET" | "NONPRODUCTION_TARGET" | PASS |
| 132 | F04_POLICY_CASE | unknown-owner | "UNKNOWN_SOURCE_OWNER" | "UNKNOWN_SOURCE_OWNER" | PASS |
| 133 | F04_POLICY_CASE | self-edge | "SELF_EDGE" | "SELF_EDGE" | PASS |
| 134 | F04_POLICY_CASE | traversal-canonical-required | "UNKNOWN_TARGET_OWNER" | "UNKNOWN_TARGET_OWNER" | PASS |
| 135 | F04_POLICY_CASE | unknown-kind | "UNKNOWN_EDGE_KIND" | "UNKNOWN_EDGE_KIND" | PASS |
| 136 | F04_POLICY_CASE | vue-app | "ALLOW" | "ALLOW" | PASS |
| 137 | F04_POLICY_CASE | vue-engine | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 138 | F04_POLICY_CASE | vue-match | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 139 | F04_POLICY_CASE | node-builtin | "NODE_BUILTIN" | "NODE_BUILTIN" | PASS |
| 140 | F04_POLICY_CASE | bare-builtin | "NODE_BUILTIN" | "NODE_BUILTIN" | PASS |
| 141 | F04_POLICY_CASE | unadmitted-package | "PACKAGE_NOT_ADMITTED" | "PACKAGE_NOT_ADMITTED" | PASS |
| 142 | F04_POLICY_CASE | math-candidate | "ALLOW" | "ALLOW" | PASS |
| 143 | F04_POLICY_CASE | game-math-direct | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 144 | F04_POLICY_CASE | trystero-adapter | "ALLOW" | "ALLOW" | PASS |
| 145 | F04_POLICY_CASE | trystero-local | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 146 | F04_POLICY_CASE | trystero-deep | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 147 | F04_POLICY_CASE | test-library | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 148 | F04_POLICY_CASE | unknown-external | "UNKNOWN_EXTERNAL" | "UNKNOWN_EXTERNAL" | PASS |
| 149 | F04_POLICY_CASE | classify:apps/client/src/main.ts | "bootstrap" | "bootstrap" | PASS |
| 150 | F04_POLICY_CASE | classify:apps/client/src/App.vue | "app" | "app" | PASS |
| 151 | F04_POLICY_CASE | classify:engine/src/index.ts | "engine" | "engine" | PASS |
| 152 | F04_POLICY_CASE | classify:game/src/index.ts | "game" | "game" | PASS |
| 153 | F04_POLICY_CASE | classify:apps/client/src/assets/x.png | "assets" | "assets" | PASS |
| 154 | F04_POLICY_CASE | classify:apps/client/src/unexpected/x.ts | "unknown" | "unknown" | PASS |
| 155 | F04_POLICY_CASE | classify:engine/src/x.test.ts | "nonproduction" | "nonproduction" | PASS |
| 156 | F04_POLICY_CASE | classify:../engine/src/index.ts | "unknown" | "unknown" | PASS |
| 157 | F04_TS_CASE | import | [["./x","runtime","import"]] | [["./x","runtime","import"]] | PASS |
| 158 | F04_TS_CASE | type-import | [["./x","type","import"]] | [["./x","type","import"]] | PASS |
| 159 | F04_TS_CASE | inline-type-import | [["./x","runtime","import"]] | [["./x","runtime","import"]] | PASS |
| 160 | F04_TS_CASE | side-effect | [["./x","runtime","import"]] | [["./x","runtime","import"]] | PASS |
| 161 | F04_TS_CASE | type-export | [["./x","type","reexport"]] | [["./x","type","reexport"]] | PASS |
| 162 | F04_TS_CASE | value-export | [["./x","runtime","reexport"]] | [["./x","runtime","reexport"]] | PASS |
| 163 | F04_TS_CASE | type-expression | [["./x","type","import-type-expression"]] | [["./x","type","import-type-expression"]] | PASS |
| 164 | F04_TS_CASE | dynamic | [["./x","runtime","dynamic-import"]] | [["./x","runtime","dynamic-import"]] | PASS |
| 165 | F04_TS_CASE | comments | [] | [] | PASS |
| 166 | F04_TS_CASE | nonliteral | true | true | PASS |
| 167 | F04_TS_CASE | require | true | true | PASS |
| 168 | F04_TS_CASE | import-equals | true | true | PASS |
| 169 | F04_TS_CASE | glob | true | true | PASS |
| 170 | F04_TS_CASE | wildcard | true | true | PASS |
| 171 | F04_TS_CASE | reference | true | true | PASS |
| 172 | F04_TS_CASE | parse-error | true | true | PASS |
| 173 | F04_TS_CASE | game-engine | "ALLOW" | "ALLOW" | PASS |
| 174 | F04_TS_CASE | client-game | "ALLOW" | "ALLOW" | PASS |
| 175 | F04_TS_CASE | client-engine | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 176 | F04_TS_CASE | game-private-engine | "PUBLIC_ENTRY" | "PUBLIC_ENTRY" | PASS |
| 177 | F04_TS_CASE | game-relative-public | "PUBLIC_SPECIFIER" | "PUBLIC_SPECIFIER" | PASS |
| 178 | F04_TS_CASE | engine-relative-game | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| 179 | F04_TS_CASE | engine-local | "ALLOW" | "ALLOW" | PASS |
| 180 | F04_TS_CASE | client-alias-shared | "ALLOW" | "ALLOW" | PASS |
| 181 | F04_TS_CASE | vue-client | "ALLOW" | "ALLOW" | PASS |
| 182 | F04_TS_CASE | vue-engine | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| 183 | F04_TS_CASE | test-helper | "NONPRODUCTION_TARGET" | "NONPRODUCTION_TARGET" | PASS |
| 184 | F04_TS_CASE | node | "NODE_BUILTIN" | "NODE_BUILTIN" | PASS |
| 185 | F04_TS_CASE | missing | "UNRESOLVED_MODULE" | "UNRESOLVED_MODULE" | PASS |
| 186 | F04_TS_CASE | deep-alias | "UNRESOLVED_MODULE" | "UNRESOLVED_MODULE" | PASS |
| 187 | F04_TS_CASE | wrong-case | "UNRESOLVED_MODULE" | "UNRESOLVED_MODULE" | PASS |
| 188 | F04_TS_CASE | query | "UNSUPPORTED_SPECIFIER" | "UNSUPPORTED_SPECIFIER" | PASS |
| 189 | F04_TS_CASE | positive-scan-status | "SOURCE_EDGE_SCAN_ONLY" | "SOURCE_EDGE_SCAN_ONLY" | PASS |
| 190 | F04_TS_CASE | positive-scan-edge-count | 3 | 3 | PASS |
| 191 | F04_TS_CASE | unused-file-rejected | true | true | PASS |
| 192 | F04_TS_CASE | debug-source-not-excluded | true | true | PASS |
| 193 | F04_TS_CASE | own-public-barrel-rejected | true | true | PASS |
| 194 | F04_TS_CASE | standalone-style-fails-closed | true | true | PASS |
| 195 | F04_TS_CASE | type-reexport-rejected | true | true | PASS |
| 196 | F04_TS_CASE | literal-dynamic-rejected | true | true | PASS |
| 197 | F04_TS_CASE | symlink-rejected | true | true | PASS |
| 198 | F04_TS_CASE | sfc-template-supported | 0 | 0 | PASS |
| 199 | F04_TS_CASE | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| 200 | F04_TS_CASE | ancestor-root-symlink-rejected | true | true | PASS |
| 201 | F04_SFC_CASE | script | [["./x","runtime","script"]] | [["./x","runtime","script"]] | PASS |
| 202 | F04_SFC_CASE | script-issues | 0 | 0 | PASS |
| 203 | F04_SFC_CASE | setup | [["./x","type","script-setup"]] | [["./x","type","script-setup"]] | PASS |
| 204 | F04_SFC_CASE | setup-issues | 0 | 0 | PASS |
| 205 | F04_SFC_CASE | both | [["./a","runtime","script"],["./b","runtime","script-setup"]] | [["./a","runtime","script"],["./b","runtime","script-setup"]] | PASS |
| 206 | F04_SFC_CASE | both-issues | 0 | 0 | PASS |
| 207 | F04_SFC_CASE | external-script | [["./x.ts","runtime","script"]] | [["./x.ts","runtime","script"]] | PASS |
| 208 | F04_SFC_CASE | external-script-issues | 0 | 0 | PASS |
| 209 | F04_SFC_CASE | invalid-sfc | true | true | PASS |
| 210 | F04_SFC_CASE | js-script | true | true | PASS |
| 211 | F04_SFC_CASE | setup-src | true | true | PASS |
| 212 | F04_SFC_CASE | template-src | true | true | PASS |
| 213 | F04_SFC_CASE | style-src | true | true | PASS |
| 214 | F04_SFC_CASE | style-inline | true | true | PASS |
| 215 | F04_SFC_CASE | custom | true | true | PASS |
| 216 | F04_SFC_CASE | nonliteral | true | true | PASS |
| 217 | F04_SFC_CASE | glob | true | true | PASS |
| 218 | F04_SFC_CASE | template-generated-vue | true | true | PASS |
| 219 | F04_SFC_CASE | template-dynamic | true | true | PASS |
| 220 | F04_SFC_CASE | computed | true | true | PASS |
| 221 | F04_SFC_CASE | destructured | true | true | PASS |
| 222 | F04_SFC_CASE | alias | true | true | PASS |
| 223 | F04_SFC_CASE | glob-property-alias | true | true | PASS |
| 224 | F04_SFC_CASE | env-allowed | 0 | 0 | PASS |
| 225 | F04_SFC_CASE | positive-project | [] | [] | PASS |
| 226 | F04_SFC_CASE | root-sfc | true | true | PASS |
| 227 | F04_SFC_CASE | aliased-sfc | true | true | PASS |
| 228 | F04_SFC_CASE | external-script-edge | true | true | PASS |
| 229 | F04_SFC_CASE | setup-engine | true | true | PASS |
| 230 | F04_SFC_CASE | script-engine | true | true | PASS |
| 231 | F04_SFC_CASE | literal-engine | true | true | PASS |
| 232 | F04_SFC_CASE | glob-denied | true | true | PASS |
| 233 | F04_SFC_CASE | missing-sfc | true | true | PASS |
| 234 | F04_SFC_CASE | external-private | true | true | PASS |
| 235 | F04_SFC_CASE | recovery | 0 | 0 | PASS |
| 236 | F04_GRAPH_CASE | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| 237 | F04_GRAPH_CASE | isolated-vertex | "PROJECT_GRAPH_ONLY" | "PROJECT_GRAPH_ONLY" | PASS |
| 238 | F04_GRAPH_CASE | dag | 0 | 0 | PASS |
| 239 | F04_GRAPH_CASE | runtime-scc | 1 | 1 | PASS |
| 240 | F04_GRAPH_CASE | inclusive-scc | 1 | 1 | PASS |
| 241 | F04_GRAPH_CASE | witness-closed | true | true | PASS |
| 242 | F04_GRAPH_CASE | type-cycle-not-runtime | 0 | 0 | PASS |
| 243 | F04_GRAPH_CASE | type-cycle-inclusive | 1 | 1 | PASS |
| 244 | F04_GRAPH_CASE | mixed-cycle | 1 | 1 | PASS |
| 245 | F04_GRAPH_CASE | self-loop | 1 | 1 | PASS |
| 246 | F04_GRAPH_CASE | unscanned-target | true | true | PASS |
| 247 | F04_GRAPH_CASE | owner-cycle-without-file-cycle | 1 | 1 | PASS |
| 248 | F04_GRAPH_CASE | no-file-cycle | 0 | 0 | PASS |
| 249 | F04_GRAPH_CASE | headless-hidden-type | true | true | PASS |
| 250 | F04_GRAPH_CASE | headless-hidden-not-runtime | 0 | 0 | PASS |
| 251 | F04_GRAPH_CASE | core-closure | true | true | PASS |
| 252 | F04_GRAPH_CASE | shared-closure | true | true | PASS |
| 253 | F04_GRAPH_CASE | iterative-long-chain | 5000 | 5000 | PASS |
| 254 | F04_GRAPH_CASE | actual-dag | 0 | 0 | PASS |
| 255 | F04_GRAPH_CASE | actual-runtime-cycle | true | true | PASS |
| 256 | F04_GRAPH_CASE | actual-type-cycle | true | true | PASS |
| 257 | F04_GRAPH_CASE | actual-type-runtime-separate | 0 | 0 | PASS |
| 258 | F04_GRAPH_CASE | actual-barrel-cycle | true | true | PASS |
| 259 | F04_GRAPH_CASE | actual-unused-owner-closure | true | true | PASS |
| 260 | F04_GRAPH_CASE | actual-recovery | 0 | 0 | PASS |
| 261 | F04_DECL_CASE | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| 262 | F04_DECL_CASE | one-context-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| 263 | F04_DECL_CASE | clean-headless | "HEADLESS_DECLARATIONS_ONLY" | "HEADLESS_DECLARATIONS_ONLY" | PASS |
| 264 | F04_DECL_CASE | public-local-exports | 2 | 2 | PASS |
| 265 | F04_DECL_CASE | standard-decorators-closure-engine | 59 | 59 | PASS |
| 266 | F04_DECL_CASE | standard-decorators-closure-game | 60 | 60 | PASS |
| 267 | F04_DECL_CASE | standard-decorators-no-false-rejection | 0 | 0 | PASS |
| 268 | F04_DECL_CASE | decorators-filename-spoof | true | true | PASS |
| 269 | F04_DECL_CASE | engine-dom | true | true | PASS |
| 270 | F04_DECL_CASE | engine-dom-reject | "FAIL" | "FAIL" | PASS |
| 271 | F04_DECL_CASE | engine-worker | true | true | PASS |
| 272 | F04_DECL_CASE | engine-worker-reject | "FAIL" | "FAIL" | PASS |
| 273 | F04_DECL_CASE | engine-node | true | true | PASS |
| 274 | F04_DECL_CASE | engine-node-reject | "FAIL" | "FAIL" | PASS |
| 275 | F04_DECL_CASE | engine-vite | true | true | PASS |
| 276 | F04_DECL_CASE | engine-vite-reject | "FAIL" | "FAIL" | PASS |
| 277 | F04_DECL_CASE | engine-vitest | true | true | PASS |
| 278 | F04_DECL_CASE | engine-vitest-reject | "FAIL" | "FAIL" | PASS |
| 279 | F04_DECL_CASE | engine-direct-dom | true | true | PASS |
| 280 | F04_DECL_CASE | engine-augmentation | true | true | PASS |
| 281 | F04_DECL_CASE | engine-ambient-script | true | true | PASS |
| 282 | F04_DECL_CASE | engine-outside-include | true | true | PASS |
| 283 | F04_DECL_CASE | engine-outside-dom | true | true | PASS |
| 284 | F04_DECL_CASE | game-dom | true | true | PASS |
| 285 | F04_DECL_CASE | game-dom-reject | "FAIL" | "FAIL" | PASS |
| 286 | F04_DECL_CASE | game-worker | true | true | PASS |
| 287 | F04_DECL_CASE | game-worker-reject | "FAIL" | "FAIL" | PASS |
| 288 | F04_DECL_CASE | game-node | true | true | PASS |
| 289 | F04_DECL_CASE | game-node-reject | "FAIL" | "FAIL" | PASS |
| 290 | F04_DECL_CASE | game-vite | true | true | PASS |
| 291 | F04_DECL_CASE | game-vite-reject | "FAIL" | "FAIL" | PASS |
| 292 | F04_DECL_CASE | game-vitest | true | true | PASS |
| 293 | F04_DECL_CASE | game-vitest-reject | "FAIL" | "FAIL" | PASS |
| 294 | F04_DECL_CASE | game-direct-dom | true | true | PASS |
| 295 | F04_DECL_CASE | game-augmentation | true | true | PASS |
| 296 | F04_DECL_CASE | game-ambient-script | true | true | PASS |
| 297 | F04_DECL_CASE | game-outside-include | true | true | PASS |
| 298 | F04_DECL_CASE | game-outside-dom | true | true | PASS |
| 299 | F04_DECL_CASE | vendor-declaration | true | true | PASS |
| 300 | F04_DECL_CASE | foreign-barrel | true | true | PASS |
| 301 | F04_DECL_CASE | foreign-type-export | true | true | PASS |
| 302 | F04_DECL_CASE | foreign-hidden-alias | true | true | PASS |
| 303 | F04_DECL_CASE | recovery | "HEADLESS_DECLARATIONS_ONLY" | "HEADLESS_DECLARATIONS_ONLY" | PASS |
| 304 | F04_CROSS_CASE | game-engine | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | PASS |
| 305 | F04_CROSS_CASE | game-engine-type | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | PASS |
| 306 | F04_CROSS_CASE | bootstrap-game | ["game/src/index.ts","game/src/index.ts","game/src/index.ts","ALLOW"] | ["game/src/index.ts","game/src/index.ts","game/src/index.ts","ALLOW"] | PASS |
| 307 | F04_CROSS_CASE | local-relative | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","ALLOW"] | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","ALLOW"] | PASS |
| 308 | F04_CROSS_CASE | client-shared | ["apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","ALLOW"] | ["apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","ALLOW"] | PASS |
| 309 | F04_CROSS_CASE | client-engine-forbidden | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","OWNER_EDGE"] | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","OWNER_EDGE"] | PASS |
| 310 | F04_CROSS_CASE | game-private-forbidden | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","PUBLIC_ENTRY"] | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","PUBLIC_ENTRY"] | PASS |
| 311 | F04_CROSS_CASE | bootstrap-sfc | ["apps/client/src/App.vue","apps/client/src/App.vue","apps/client/src/App.vue","ALLOW"] | ["apps/client/src/App.vue","apps/client/src/App.vue","apps/client/src/App.vue","ALLOW"] | PASS |
| 312 | F04_CROSS_CASE | sfc-alias | ["apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","ALLOW"] | ["apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","ALLOW"] | PASS |
| 313 | F04_CROSS_CASE | vitest-module-runner-marker | "GAME:ENGINE" | "GAME:ENGINE" | PASS |
| 314 | F04_CROSS_CASE | vite-mismatch | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/alternate.ts","game/src/index.ts"] | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/alternate.ts","game/src/index.ts"] | PASS |
| 315 | F04_CROSS_CASE | vitest-mismatch | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/index.ts","game/src/alternate.ts"] | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/index.ts","game/src/alternate.ts"] | PASS |
| 316 | F04_CROSS_CASE | vitest-mismatch-module-runner-marker | "WRONG" | "WRONG" | PASS |
| 317 | F04_CROSS_CASE | recovery | "ALLOW" | "ALLOW" | PASS |
| 318 | F04_CROSS_CASE | unsupported-deep-alias | "BASELINE_UNRESOLVED_OR_EXTERNAL" | "BASELINE_UNRESOLVED_OR_EXTERNAL" | PASS |
| 319 | F04_GATE_CASE | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| 320 | F04_GATE_CASE | missing-resolver-blocked | "BLOCKED" | "BLOCKED" | PASS |
| 321 | F04_GATE_CASE | clean-integrated-status | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| 322 | F04_GATE_CASE | clean-issues | 0 | 0 | PASS |
| 323 | F04_GATE_CASE | clean-blockers | 0 | 0 | PASS |
| 324 | F04_GATE_CASE | every-project-edge-compared | 5 | 5 | PASS |
| 325 | F04_GATE_CASE | external-edges-visible | 2 | 2 | PASS |
| 326 | F04_GATE_CASE | unused-forbidden-status | "FAIL" | "FAIL" | PASS |
| 327 | F04_GATE_CASE | unused-forbidden-code | true | true | PASS |
| 328 | F04_GATE_CASE | direct-client-engine-status | "FAIL" | "FAIL" | PASS |
| 329 | F04_GATE_CASE | direct-client-engine-code | true | true | PASS |
| 330 | F04_GATE_CASE | nonliteral-status | "FAIL" | "FAIL" | PASS |
| 331 | F04_GATE_CASE | nonliteral-code | true | true | PASS |
| 332 | F04_GATE_CASE | dom-reference-status | "FAIL" | "FAIL" | PASS |
| 333 | F04_GATE_CASE | dom-reference-code | true | true | PASS |
| 334 | F04_GATE_CASE | date-now-status | "FAIL" | "FAIL" | PASS |
| 335 | F04_GATE_CASE | date-now-code | true | true | PASS |
| 336 | F04_GATE_CASE | random-status | "FAIL" | "FAIL" | PASS |
| 337 | F04_GATE_CASE | random-code | true | true | PASS |
| 338 | F04_GATE_CASE | math-computed-status | "FAIL" | "FAIL" | PASS |
| 339 | F04_GATE_CASE | math-computed-code | true | true | PASS |
| 340 | F04_GATE_CASE | math-alias-status | "FAIL" | "FAIL" | PASS |
| 341 | F04_GATE_CASE | math-alias-code | true | true | PASS |
| 342 | F04_GATE_CASE | global-this-status | "FAIL" | "FAIL" | PASS |
| 343 | F04_GATE_CASE | global-this-code | true | true | PASS |
| 344 | F04_GATE_CASE | type-cycle-status | "FAIL" | "FAIL" | PASS |
| 345 | F04_GATE_CASE | type-cycle-code | true | true | PASS |
| 346 | F04_GATE_CASE | unsupported-style-status | "FAIL" | "FAIL" | PASS |
| 347 | F04_GATE_CASE | unsupported-style-code | true | true | PASS |
| 348 | F04_GATE_CASE | local-symbol-and-pure-math | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| 349 | F04_GATE_CASE | foreign-barrel-integrated | true | true | PASS |
| 350 | F04_GATE_CASE | test-helper-status | "FAIL" | "FAIL" | PASS |
| 351 | F04_GATE_CASE | test-helper-code | true | true | PASS |
| 352 | F04_GATE_CASE | resolver-mismatch-integrated | true | true | PASS |
| 353 | F04_GATE_CASE | resolver-mismatch-status | "FAIL" | "FAIL" | PASS |
| 354 | F04_GATE_CASE | recovery | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| 355 | F05_BOOT_CASE | actual-client-source-files | ["apps/client/src/App.vue","apps/client/src/main.ts"] | ["apps/client/src/App.vue","apps/client/src/main.ts"] | PASS |
| 356 | F05_BOOT_CASE | actual-client-source-issues | [] | [] | PASS |
| 357 | F05_BOOT_CASE | actual-client-project-edge | true | true | PASS |
| 358 | F05_BOOT_CASE | headless-roots-not-created | false | false | PASS |
| 359 | F05_BOOT_CASE | actual-client-typecheck | 0 | 0 | PASS |
| 360 | F05_BOOT_CASE | actual-tooling-typecheck | 0 | 0 | PASS |
| 361 | F05_BOOT_CASE | actual-static-build | 0 | 0 | PASS |
| 362 | F05_BOOT_CASE | hashed-js | true | true | PASS |
| 363 | F05_BOOT_CASE | html-prefix | true | true | PASS |
| 364 | F05_BOOT_CASE | no-source-entry | true | true | PASS |
| 365 | F05_BOOT_CASE | no-source-maps | false | false | PASS |
| 366 | F05_BOOT_CASE | nonempty-output-refused | true | true | PASS |
| 367 | F05_BOOT_CASE | existing-output-preserved | "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <title>Rivet Paradox</title>\n    <script type=\"module\" crossorigin src=\"/build-and-break/assets/index-DbEGdB_2.js\"></script>\n  </head>\n  <body>\n    <div id=\"app\"></div>\n  </body>\n</html>\n" | "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <title>Rivet Paradox</title>\n    <script type=\"module\" crossorigin src=\"/build-and-break/assets/index-DbEGdB_2.js\"></script>\n  </head>\n  <body>\n    <div id=\"app\"></div>\n  </body>\n</html>\n" | PASS |
| 368 | F05_BOOT_CASE | output-override-refused | true | true | PASS |
| 369 | F05_BOOT_CASE | unexpected-output-absent | false | false | PASS |
| 370 | F05_BOOT_CASE | output-symlink-refused | true | true | PASS |
| 371 | F05_BOOT_CASE | symlink-target-preserved | "preserve" | "preserve" | PASS |
| 372 | F05_BOOT_CASE | cwd-independent-build | 0 | 0 | PASS |
| 373 | F05_HTTP_CASE | actual-build | 0 | 0 | PASS |
| 374 | F05_HTTP_CASE | actual-html-prefix | true | true | PASS |
| 375 | F05_HTTP_CASE | actual-html-http | [200,"text/html; charset=utf-8"] | [200,"text/html; charset=utf-8"] | PASS |
| 376 | F05_HTTP_CASE | actual-html-body-hash | "7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78" | "7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78" | PASS |
| 377 | F05_HTTP_CASE | actual-single-module | 1 | 1 | PASS |
| 378 | F05_HTTP_CASE | actual-no-css-required | 0 | 0 | PASS |
| 379 | F05_HTTP_CASE | actual-js-prefix | true | true | PASS |
| 380 | F05_HTTP_CASE | actual-js-http | [200,"text/javascript; charset=utf-8"] | [200,"text/javascript; charset=utf-8"] | PASS |
| 381 | F05_HTTP_CASE | actual-js-body-hash | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | PASS |
| 382 | F05_HTTP_CASE | actual-reload | [200,"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"] | [200,"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"] | PASS |
| 383 | F05_HTTP_CASE | root-not-fallback | 404 | 404 | PASS |
| 384 | F05_HTTP_CASE | unprefixed-js-not-served | 404 | 404 | PASS |
| 385 | F05_HTTP_CASE | unknown-route-not-fallback | 404 | 404 | PASS |
| 386 | F05_HTTP_CASE | missing-resource | 404 | 404 | PASS |
| 387 | F05_HTTP_CASE | source-not-served | 404 | 404 | PASS |
| 388 | F05_HTTP_CASE | wrong-base-refused | true | true | PASS |
| 389 | F05_HTTP_CASE | wrong-base-output-absent | false | false | PASS |
| 390 | F05_HTTP_CASE | synthetic-build | 0 | 0 | PASS |
| 391 | F05_HTTP_CASE | synthetic-html-prefix | true | true | PASS |
| 392 | F05_HTTP_CASE | synthetic-html-http | [200,"text/html; charset=utf-8"] | [200,"text/html; charset=utf-8"] | PASS |
| 393 | F05_HTTP_CASE | synthetic-html-body-hash | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | PASS |
| 394 | F05_HTTP_CASE | synthetic-module-count | 1 | 1 | PASS |
| 395 | F05_HTTP_CASE | synthetic-stylesheet-count | 1 | 1 | PASS |
| 396 | F05_HTTP_CASE | synthetic-js-prefix | true | true | PASS |
| 397 | F05_HTTP_CASE | synthetic-js-http | [200,"text/javascript; charset=utf-8"] | [200,"text/javascript; charset=utf-8"] | PASS |
| 398 | F05_HTTP_CASE | synthetic-js-body-hash | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | PASS |
| 399 | F05_HTTP_CASE | synthetic-css-prefix | true | true | PASS |
| 400 | F05_HTTP_CASE | synthetic-css-http | [200,"text/css; charset=utf-8"] | [200,"text/css; charset=utf-8"] | PASS |
| 401 | F05_HTTP_CASE | synthetic-css-body-hash | "36f26cf492739c439fcac1eb9c3f39db6c5b8a1ad3aa1708d241adde398516c0" | "36f26cf492739c439fcac1eb9c3f39db6c5b8a1ad3aa1708d241adde398516c0" | PASS |
| 402 | F05_HTTP_CASE | css-asset-url-count | 1 | 1 | PASS |
| 403 | F05_HTTP_CASE | asset-same-origin | "http://127.0.0.1:37867" | "http://127.0.0.1:37867" | PASS |
| 404 | F05_HTTP_CASE | synthetic-svg-prefix | true | true | PASS |
| 405 | F05_HTTP_CASE | synthetic-svg-http | [200,"image/svg+xml"] | [200,"image/svg+xml"] | PASS |
| 406 | F05_HTTP_CASE | synthetic-svg-body-hash | "e2548dbddbfeaefe8eafaa4faa06ea93468b399f732bab09d68b85046efe118c" | "e2548dbddbfeaefe8eafaa4faa06ea93468b399f732bab09d68b85046efe118c" | PASS |
| 407 | F05_HTTP_CASE | synthetic-public-prefix | true | true | PASS |
| 408 | F05_HTTP_CASE | synthetic-public-http | [200,"text/plain; charset=utf-8"] | [200,"text/plain; charset=utf-8"] | PASS |
| 409 | F05_HTTP_CASE | synthetic-public-body-hash | "6f79575870c1e7402c2ba9763c210a6a3b0ce3436afd6036d0c61bb5199e9d28" | "6f79575870c1e7402c2ba9763c210a6a3b0ce3436afd6036d0c61bb5199e9d28" | PASS |
| 410 | F05_HTTP_CASE | public-content | "RIVET_F05_PUBLIC_ASSET_FIXTURE\n" | "RIVET_F05_PUBLIC_ASSET_FIXTURE\n" | PASS |
| 411 | F05_HTTP_CASE | hashed-css-and-svg | true | true | PASS |
| 412 | F05_HTTP_CASE | asset-root-leak-rejected | 404 | 404 | PASS |
| 413 | F05_HTTP_CASE | traversal-rejected | 404 | 404 | PASS |
| 414 | F05_HTTP_CASE | synthetic-reload | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | PASS |
| 415 | F05_ART_CASE | missing-output | "NOT_RUN" | "NOT_RUN" | PASS |
| 416 | F05_ART_CASE | empty-output-rejected | "FAIL" | "FAIL" | PASS |
| 417 | F05_ART_CASE | clean-build | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| 418 | F05_ART_CASE | clean-issues | 0 | 0 | PASS |
| 419 | F05_ART_CASE | clean-files | 2 | 2 | PASS |
| 420 | F05_ART_CASE | nonmutating-scan | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 421 | F05_ART_CASE | bundled-secret-status | "FAIL" | "FAIL" | PASS |
| 422 | F05_ART_CASE | bundled-secret-marker | true | true | PASS |
| 423 | F05_ART_CASE | bundled-debug-status | "FAIL" | "FAIL" | PASS |
| 424 | F05_ART_CASE | bundled-debug-marker | true | true | PASS |
| 425 | F05_ART_CASE | bundled-test-status | "FAIL" | "FAIL" | PASS |
| 426 | F05_ART_CASE | bundled-test-marker | true | true | PASS |
| 427 | F05_ART_CASE | public-debug-actually-copied | true | true | PASS |
| 428 | F05_ART_CASE | public-debug-path | true | true | PASS |
| 429 | F05_ART_CASE | public-debug-content | true | true | PASS |
| 430 | F05_ART_CASE | public-debug-status | "FAIL" | "FAIL" | PASS |
| 431 | F05_ART_CASE | unreviewed-public-rejected | true | true | PASS |
| 432 | F05_ART_CASE | explicit-public-allowlist | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| 433 | F05_ART_CASE | missing-admitted-public | true | true | PASS |
| 434 | F05_ART_CASE | source-map-code | true | true | PASS |
| 435 | F05_ART_CASE | source-map-status | "FAIL" | "FAIL" | PASS |
| 436 | F05_ART_CASE | authoring-source-code | true | true | PASS |
| 437 | F05_ART_CASE | authoring-source-status | "FAIL" | "FAIL" | PASS |
| 438 | F05_ART_CASE | source-ts-code | true | true | PASS |
| 439 | F05_ART_CASE | source-ts-status | "FAIL" | "FAIL" | PASS |
| 440 | F05_ART_CASE | node-modules-code | true | true | PASS |
| 441 | F05_ART_CASE | node-modules-status | "FAIL" | "FAIL" | PASS |
| 442 | F05_ART_CASE | lfs-code | true | true | PASS |
| 443 | F05_ART_CASE | lfs-status | "FAIL" | "FAIL" | PASS |
| 444 | F05_ART_CASE | private-key-code | true | true | PASS |
| 445 | F05_ART_CASE | private-key-status | "FAIL" | "FAIL" | PASS |
| 446 | F05_ART_CASE | unexpected-code | true | true | PASS |
| 447 | F05_ART_CASE | unexpected-status | "FAIL" | "FAIL" | PASS |
| 448 | F05_ART_CASE | inline-map-reference | true | true | PASS |
| 449 | F05_ART_CASE | symlink | true | true | PASS |
| 450 | F05_ART_CASE | hardlink | true | true | PASS |
| 451 | F05_ART_CASE | binary | true | true | PASS |
| 452 | F05_ART_CASE | recovery | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| 453 | F05_ART_CASE | recovery-identical | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 454 | F05_BROWSER_CASE | cold-http | 200 | 200 | PASS |
| 455 | F05_BROWSER_CASE | cold-vue-mounted | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | PASS |
| 456 | F05_BROWSER_CASE | cold-script-response | true | true | PASS |
| 457 | F05_BROWSER_CASE | cold-page-errors | [] | [] | PASS |
| 458 | F05_BROWSER_CASE | cold-request-failures | [] | [] | PASS |
| 459 | F05_BROWSER_CASE | cold-console-errors | [] | [] | PASS |
| 460 | F05_BROWSER_CASE | cold-external-requests | [] | [] | PASS |
| 461 | F05_BROWSER_CASE | cold-project-url | "/build-and-break/" | "/build-and-break/" | PASS |
| 462 | F05_BROWSER_CASE | repeat-http | 200 | 200 | PASS |
| 463 | F05_BROWSER_CASE | repeat-vue-mounted | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | PASS |
| 464 | F05_BROWSER_CASE | repeat-one-mount | 1 | 1 | PASS |
| 465 | F05_BROWSER_CASE | repeat-page-errors | [] | [] | PASS |
| 466 | F05_BROWSER_CASE | repeat-request-failures | [] | [] | PASS |
| 467 | F05_BROWSER_CASE | repeat-external-requests | [] | [] | PASS |
| 468 | F05_BROWSER_CASE | artifact-unchanged | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 469 | F05_BROWSER_CASE | missing-js-html-still-200 | 200 | 200 | PASS |
| 470 | F05_BROWSER_CASE | missing-js-resource-404 | true | true | PASS |
| 471 | F05_BROWSER_CASE | missing-js-no-mount | 0 | 0 | PASS |
| 472 | F05_BROWSER_CASE | missing-js-no-vue-marker | null | null | PASS |
| 473 | F05_BROWSER_CASE | recovery-vue-mounted | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | PASS |
| 474 | F05_BROWSER_CASE | recovery-page-errors | [] | [] | PASS |
| 475 | F05_BROWSER_CASE | recovery-external-requests | [] | [] | PASS |
| 476 | F06_RUN_CASE | all-projects-exit | 0 | 0 | PASS |
| 477 | F06_RUN_CASE | property-fixture-collected | true | true | PASS |
| 478 | F06_RUN_CASE | engine-exit | 0 | 0 | PASS |
| 479 | F06_RUN_CASE | engine-collected | true | true | PASS |
| 480 | F06_RUN_CASE | game-exit | 0 | 0 | PASS |
| 481 | F06_RUN_CASE | game-collected | true | true | PASS |
| 482 | F06_RUN_CASE | client-pure-exit | 0 | 0 | PASS |
| 483 | F06_RUN_CASE | client-pure-collected | true | true | PASS |
| 484 | F06_RUN_CASE | client-ui-exit | 0 | 0 | PASS |
| 485 | F06_RUN_CASE | client-ui-collected | true | true | PASS |
| 486 | F06_RUN_CASE | architecture-exit | 0 | 0 | PASS |
| 487 | F06_RUN_CASE | architecture-collected | true | true | PASS |
| 488 | F06_RUN_CASE | deliberate-failure-nonzero | true | true | PASS |
| 489 | F06_RUN_CASE | deliberate-failure-collected | true | true | PASS |
| 490 | F06_RUN_CASE | property-failure-nonzero | true | true | PASS |
| 491 | F06_RUN_CASE | property-failure-diagnostic | true | true | PASS |
| 492 | F06_RUN_CASE | empty-selection-nonzero | true | true | PASS |
| 493 | F06_RUN_CASE | empty-selection-diagnostic | true | true | PASS |
| 494 | F06_RUN_CASE | recovery | 0 | 0 | PASS |
| 495 | F06_TYPES_CASE | engine-positive | 0 | 0 | PASS |
| 496 | F06_TYPES_CASE | engine-list-exit | 0 | 0 | PASS |
| 497 | F06_TYPES_CASE | engine-dom-library | false | false | PASS |
| 498 | F06_TYPES_CASE | engine-type-error | true | true | PASS |
| 499 | F06_TYPES_CASE | engine-type-error-no-unrelated-diagnostics | true | true | PASS |
| 500 | F06_TYPES_CASE | engine-no-implicit-test-global | true | true | PASS |
| 501 | F06_TYPES_CASE | engine-no-dom-type | true | true | PASS |
| 502 | F06_TYPES_CASE | engine-recovery | 0 | 0 | PASS |
| 503 | F06_TYPES_CASE | game-positive | 0 | 0 | PASS |
| 504 | F06_TYPES_CASE | game-list-exit | 0 | 0 | PASS |
| 505 | F06_TYPES_CASE | game-dom-library | false | false | PASS |
| 506 | F06_TYPES_CASE | game-type-error | true | true | PASS |
| 507 | F06_TYPES_CASE | game-type-error-no-unrelated-diagnostics | true | true | PASS |
| 508 | F06_TYPES_CASE | game-no-implicit-test-global | true | true | PASS |
| 509 | F06_TYPES_CASE | game-no-dom-type | true | true | PASS |
| 510 | F06_TYPES_CASE | game-recovery | 0 | 0 | PASS |
| 511 | F06_TYPES_CASE | client-pure-positive | 0 | 0 | PASS |
| 512 | F06_TYPES_CASE | client-pure-list-exit | 0 | 0 | PASS |
| 513 | F06_TYPES_CASE | client-pure-dom-library | false | false | PASS |
| 514 | F06_TYPES_CASE | client-pure-type-error | true | true | PASS |
| 515 | F06_TYPES_CASE | client-pure-type-error-no-unrelated-diagnostics | true | true | PASS |
| 516 | F06_TYPES_CASE | client-pure-no-implicit-test-global | true | true | PASS |
| 517 | F06_TYPES_CASE | client-pure-no-dom-type | true | true | PASS |
| 518 | F06_TYPES_CASE | client-pure-recovery | 0 | 0 | PASS |
| 519 | F06_TYPES_CASE | client-ui-positive | 0 | 0 | PASS |
| 520 | F06_TYPES_CASE | client-ui-list-exit | 0 | 0 | PASS |
| 521 | F06_TYPES_CASE | client-ui-dom-library | true | true | PASS |
| 522 | F06_TYPES_CASE | client-ui-type-error | true | true | PASS |
| 523 | F06_TYPES_CASE | client-ui-type-error-no-unrelated-diagnostics | true | true | PASS |
| 524 | F06_TYPES_CASE | client-ui-no-implicit-test-global | true | true | PASS |
| 525 | F06_TYPES_CASE | client-ui-recovery | 0 | 0 | PASS |
| 526 | F06_TYPES_CASE | engine-production-positive | 0 | 0 | PASS |
| 527 | F06_TYPES_CASE | engine-production-no-test-input | true | true | PASS |
| 528 | F06_TYPES_CASE | game-production-positive | 0 | 0 | PASS |
| 529 | F06_TYPES_CASE | game-production-no-test-input | true | true | PASS |
| 530 | F06_TYPES_CASE | client-production-no-test-input | true | true | PASS |
| 531 | F06_INTEGRATION_CASE | actual-vite-config | "/tmp/rivet-f06-integration-DQBAvj/apps/client/vite.config.ts" | "/tmp/rivet-f06-integration-DQBAvj/apps/client/vite.config.ts" | PASS |
| 532 | F06_INTEGRATION_CASE | actual-vite-base | "/build-and-break/" | "/build-and-break/" | PASS |
| 533 | F06_INTEGRATION_CASE | actual-vitest-projects | ["architecture","client-pure","client-ui","engine","game"] | ["architecture","client-pure","client-ui","engine","game"] | PASS |
| 534 | F06_INTEGRATION_CASE | actual-client-files | ["apps/client/src/App.vue","apps/client/src/main.ts"] | ["apps/client/src/App.vue","apps/client/src/main.ts"] | PASS |
| 535 | F06_INTEGRATION_CASE | actual-client-no-issues | [] | [] | PASS |
| 536 | F06_INTEGRATION_CASE | actual-client-resolver-agreement | true | true | PASS |
| 537 | F06_INTEGRATION_CASE | actual-full-gate-not-green | "BLOCKED" | "BLOCKED" | PASS |
| 538 | F06_INTEGRATION_CASE | actual-missing-headless-roots | ["engine/src/index.ts","game/src/index.ts"] | ["engine/src/index.ts","game/src/index.ts"] | PASS |
| 539 | F06_INTEGRATION_CASE | synthetic-full-gate | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| 540 | F06_INTEGRATION_CASE | synthetic-no-issues | [] | [] | PASS |
| 541 | F06_INTEGRATION_CASE | synthetic-project-comparisons | 5 | 5 | PASS |
| 542 | F06_INTEGRATION_CASE | owner-project-engine | ["ALLOW","engine/src/a.ts","engine/src/a.ts","engine/src/a.ts"] | ["ALLOW","engine/src/a.ts","engine/src/a.ts","engine/src/a.ts"] | PASS |
| 543 | F06_INTEGRATION_CASE | owner-project-game | ["ALLOW","engine/src/index.ts","engine/src/index.ts","engine/src/index.ts"] | ["ALLOW","engine/src/index.ts","engine/src/index.ts","engine/src/index.ts"] | PASS |
| 544 | F06_INTEGRATION_CASE | owner-project-client-pure | ["ALLOW","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts"] | ["ALLOW","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts"] | PASS |
| 545 | F06_INTEGRATION_CASE | owner-project-client-ui | ["ALLOW","game/src/index.ts","game/src/index.ts","game/src/index.ts"] | ["ALLOW","game/src/index.ts","game/src/index.ts","game/src/index.ts"] | PASS |
| 546 | F06_INTEGRATION_CASE | actual-game-test-resolver-marker | 1 | 1 | PASS |
| 547 | F06_INTEGRATION_CASE | forbidden-unused-status | "FAIL" | "FAIL" | PASS |
| 548 | F06_INTEGRATION_CASE | forbidden-unused-policy | true | true | PASS |
| 549 | F06_INTEGRATION_CASE | real-config-mismatch-status | "FAIL" | "FAIL" | PASS |
| 550 | F06_INTEGRATION_CASE | real-config-mismatch-witness | true | true | PASS |
| 551 | F06_INTEGRATION_CASE | recovery | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| 552 | F06_E2E_CASE | e2e-typecheck | 0 | 0 | PASS |
| 553 | F06_E2E_CASE | node-tooling-typecheck | 0 | 0 | PASS |
| 554 | F06_E2E_CASE | node-no-playwright-config | true | true | PASS |
| 555 | F06_E2E_CASE | node-no-playwright-declarations | true | true | PASS |
| 556 | F06_E2E_CASE | node-no-dom-libs | true | true | PASS |
| 557 | F06_E2E_CASE | e2e-config-included | true | true | PASS |
| 558 | F06_E2E_CASE | e2e-spec-included | true | true | PASS |
| 559 | F06_E2E_CASE | e2e-dom-libs | 2 | 2 | PASS |
| 560 | F06_E2E_CASE | artifact-scan | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| 561 | F06_E2E_CASE | positive-runner-exit | 0 | 0 | PASS |
| 562 | F06_E2E_CASE | positive-two-tests-no-skip | true | true | PASS |
| 563 | F06_E2E_CASE | actual-browser-evidence | true | true | PASS |
| 564 | F06_E2E_CASE | actual-missing-js-nonzero | true | true | PASS |
| 565 | F06_E2E_CASE | actual-missing-js-unexpected | 1 | 1 | PASS |
| 566 | F06_E2E_CASE | actual-missing-js-assertion | true | true | PASS |
| 567 | F06_E2E_CASE | empty-selection-nonzero | true | true | PASS |
| 568 | F06_E2E_CASE | empty-selection-diagnostic | true | true | PASS |
| 569 | F06_E2E_CASE | missing-browser-nonzero | true | true | PASS |
| 570 | F06_E2E_CASE | missing-browser-diagnostic | true | true | PASS |
| 571 | F06_E2E_CASE | missing-browser-not-pass | true | true | PASS |
| 572 | F06_E2E_CASE | nonlocal-origin-rejected | true | true | PASS |
| 573 | F06_E2E_CASE | recovery | true | true | PASS |
| 574 | F06_E2E_CASE | artifact-unchanged | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 575 | F06_REQUIRED_CASE | clean-exit | 0 | 0 | PASS |
| 576 | F06_REQUIRED_CASE | clean-inventory | [11,11,11,11] | [11,11,11,11] | PASS |
| 577 | F06_REQUIRED_CASE | clean-status | "REQUIRED_VITEST_PASS" | "REQUIRED_VITEST_PASS" | PASS |
| 578 | F06_REQUIRED_CASE | required-skip-exit | 1 | 1 | PASS |
| 579 | F06_REQUIRED_CASE | required-skip-detected | true | true | PASS |
| 580 | F06_REQUIRED_CASE | required-skip-not-ordinary-failure | true | true | PASS |
| 581 | F06_REQUIRED_CASE | missing-required-file-exit | 1 | 1 | PASS |
| 582 | F06_REQUIRED_CASE | missing-required-file-detected | true | true | PASS |
| 583 | F06_REQUIRED_CASE | missing-file-not-ordinary-failure | true | true | PASS |
| 584 | F06_REQUIRED_CASE | extra-todo-exit | 1 | 1 | PASS |
| 585 | F06_REQUIRED_CASE | extra-todo-detected | true | true | PASS |
| 586 | F06_REQUIRED_CASE | ordinary-failure-exit | 1 | 1 | PASS |
| 587 | F06_REQUIRED_CASE | ordinary-failure-detected | true | true | PASS |
| 588 | F06_REQUIRED_CASE | recovery-exit | 0 | 0 | PASS |
| 589 | F06_REQUIRED_CASE | recovery-inventory | [11,11,11] | [11,11,11] | PASS |
| 590 | F07_QUALITY_CASE | strict-blocked | [2,"BLOCKED"] | [2,"BLOCKED"] | PASS |
| 591 | F07_QUALITY_CASE | scoped-pass | [0,"FOUNDATION_ARCHITECTURE_SCOPE_PASS"] | [0,"FOUNDATION_ARCHITECTURE_SCOPE_PASS"] | PASS |
| 592 | F07_QUALITY_CASE | underlying-blocked | "BLOCKED" | "BLOCKED" | PASS |
| 593 | F07_QUALITY_CASE | client-resolver-agreement | true | true | PASS |
| 594 | F07_QUALITY_CASE | aggregate-exit | 0 | 0 | PASS |
| 595 | F07_QUALITY_CASE | aggregate-scope | "FOUNDATION_LOCAL_CHECK_SCOPE_PASS" | "FOUNDATION_LOCAL_CHECK_SCOPE_PASS" | PASS |
| 596 | F07_QUALITY_CASE | aggregate-order | ["typecheck","architecture:check","lint","format:check","test"] | ["typecheck","architecture:check","lint","format:check","test"] | PASS |
| 597 | F07_QUALITY_CASE | aggregate-all-pass | true | true | PASS |
| 598 | F07_QUALITY_CASE | aggregate-headless-not-run | "NOT_RUN" | "NOT_RUN" | PASS |
| 599 | F07_QUALITY_CASE | aggregate-actual-architecture-blocked | "BLOCKED" | "BLOCKED" | PASS |
| 600 | F07_QUALITY_CASE | aggregate-nonmutating | "31998ef35c7cd73972e175dadcc48f62a6bab3e4e0840b672b8b45bf02696de7" | "31998ef35c7cd73972e175dadcc48f62a6bab3e4e0840b672b8b45bf02696de7" | PASS |
| 601 | F07_QUALITY_CASE | unused-test-import-fails | [1,"FAIL"] | [1,"FAIL"] | PASS |
| 602 | F07_QUALITY_CASE | unused-test-import-witness | true | true | PASS |
| 603 | F07_QUALITY_CASE | aggregate-forbidden-exit | 1 | 1 | PASS |
| 604 | F07_QUALITY_CASE | aggregate-first-failure | ["PASS","FAIL","NOT_RUN","NOT_RUN","NOT_RUN"] | ["PASS","FAIL","NOT_RUN","NOT_RUN","NOT_RUN"] | PASS |
| 605 | F07_QUALITY_CASE | aggregate-failure-nonmutating | "b96172908402394bfcd42061377df638a2fb763311cd317f35c564273ccf250e" | "b96172908402394bfcd42061377df638a2fb763311cd317f35c564273ccf250e" | PASS |
| 606 | F07_QUALITY_CASE | partial-headless-not-waived | [2,"BLOCKED"] | [2,"BLOCKED"] | PASS |
| 607 | F07_QUALITY_CASE | missing-client-not-waived | true | true | PASS |
| 608 | F07_QUALITY_CASE | recovery | 0 | 0 | PASS |
| 609 | F07_QUALITY_CASE | recovery-identical | "31998ef35c7cd73972e175dadcc48f62a6bab3e4e0840b672b8b45bf02696de7" | "31998ef35c7cd73972e175dadcc48f62a6bab3e4e0840b672b8b45bf02696de7" | PASS |
| 610 | F07_ARTIFACT_CASE | missing-dist | [2,"NOT_RUN"] | [2,"NOT_RUN"] | PASS |
| 611 | F07_ARTIFACT_CASE | clean-build | 0 | 0 | PASS |
| 612 | F07_ARTIFACT_CASE | clean-scan | [0,"STATIC_ARTIFACT_SCOPE_PASS"] | [0,"STATIC_ARTIFACT_SCOPE_PASS"] | PASS |
| 613 | F07_ARTIFACT_CASE | clean-inventory | 0 | 0 | PASS |
| 614 | F07_ARTIFACT_CASE | clean-inventory-status | "FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS" | "FOUNDATION_ARTIFACT_INVENTORY_SCOPE_PASS" | PASS |
| 615 | F07_ARTIFACT_CASE | notice-count | 27 | 27 | PASS |
| 616 | F07_ARTIFACT_CASE | vue-helper-attribution | true | true | PASS |
| 617 | F07_ARTIFACT_CASE | vue-helper-notice | true | true | PASS |
| 618 | F07_ARTIFACT_CASE | html-entry-attribution | true | true | PASS |
| 619 | F07_ARTIFACT_CASE | artifact-equality | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 620 | F07_ARTIFACT_CASE | release-not-run | "NOT_RUN" | "NOT_RUN" | PASS |
| 621 | F07_ARTIFACT_CASE | inventory-nonmutating | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 622 | F07_ARTIFACT_CASE | allowed-shape-tamper-scan | 0 | 0 | PASS |
| 623 | F07_ARTIFACT_CASE | tamper-inventory-fails | 1 | 1 | PASS |
| 624 | F07_ARTIFACT_CASE | tamper-rebuild-witness | true | true | PASS |
| 625 | F07_ARTIFACT_CASE | marker-scan-fails | 1 | 1 | PASS |
| 626 | F07_ARTIFACT_CASE | marker-diagnostic | true | true | PASS |
| 627 | F07_ARTIFACT_CASE | notice-mismatch-fails | 1 | 1 | PASS |
| 628 | F07_ARTIFACT_CASE | notice-mismatch-witness | true | true | PASS |
| 629 | F07_ARTIFACT_CASE | nested-symlink-exit | true | true | PASS |
| 630 | F07_ARTIFACT_CASE | nested-symlink-diagnostic | true | true | PASS |
| 631 | F07_ARTIFACT_CASE | nested-symlink-no-copy | true | true | PASS |
| 632 | F07_ARTIFACT_CASE | nested-dangling-symlink-exit | true | true | PASS |
| 633 | F07_ARTIFACT_CASE | nested-dangling-symlink-diagnostic | true | true | PASS |
| 634 | F07_ARTIFACT_CASE | nested-dangling-symlink-no-copy | true | true | PASS |
| 635 | F07_ARTIFACT_CASE | nested-hardlink-exit | true | true | PASS |
| 636 | F07_ARTIFACT_CASE | nested-hardlink-diagnostic | true | true | PASS |
| 637 | F07_ARTIFACT_CASE | nested-hardlink-no-copy | true | true | PASS |
| 638 | F07_ARTIFACT_CASE | dangling-public-root-exit | true | true | PASS |
| 639 | F07_ARTIFACT_CASE | dangling-public-root-diagnostic | true | true | PASS |
| 640 | F07_ARTIFACT_CASE | dangling-public-root-no-copy | true | true | PASS |
| 641 | F07_ARTIFACT_CASE | outside-input-preserved | "harmless outside fixture" | "harmless outside fixture" | PASS |
| 642 | F07_ARTIFACT_CASE | recovery-build | 0 | 0 | PASS |
| 643 | F07_ARTIFACT_CASE | recovery-artifact-identical | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| 644 | F07_ARTIFACT_CASE | recovery-inventory | 0 | 0 | PASS |
