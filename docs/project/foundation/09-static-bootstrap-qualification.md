# F05 — Static Bootstrap qualification

Date: 2026-12-07 (runner UTC). Stage9 / IT00 / M00. WP-FOUND-STATIC-BOOTSTRAP.
Disposition: **DONE in minimal static Foundation scope.** No deployment or game runtime acceptance.
Sources: [F04](08-architecture-boundary-qualification.md), [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [8.30](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md), [6.2](../../stages/06-architecture/02-repository-and-package-architecture.md), [5.21](../../stages/05-tech-stack/21-performance-and-deployment.md).

## 1. Evidence and scope

Baseline main 78cdb588534adc8c731a008f99f8d815c005cc5e. Exact checked-out source f30d7869e3a8da261ce263347c93f09a9342f295; temporary workflow ab37b42b6d019dacf394e1d3f47bd601a40a7e64. [Final run 47919754207](https://github.com/djakuzi/build-and-break/actions/runs/47919754207), job 146979257303, SUCCESS. Ubuntu24.04, Node24.23.0, npm11.21.3, Vite8.4.1, Vue3.5.47, TypeScript6.0.3, Playwright1.65.2. Chromium 159.0.8154.6, provisioned via pinned Playwright CLI install chromium --only-shell. F02 lock SHA-256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83. npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund. Syntax, four fixture scripts, manifest/lock/npmrc SHA checks and clean tracked diff/status passed. Hosted runner is the recorded process exception. Four temporary workflows excluded from main; no release, deployment or settings changes.

| Suite | Passed / total |
| --- | ---: |
| BOOT | 18/18 |
| HTTP | 42/42 |
| ART | 39/39 |
| BROWSER | 22/22 |
| Total | 121/121 |

## 2. Actual artifact and dependency inventory

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| assets/index-DbEGdB_2.js | 63190 | 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c |
| index.html | 339 | 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 |
| Total | 63529 | — |

Actual clean text artifact repeated identically in browser and scanner builds; no production CSS or media needed by current shell. Synthetic CSS/SVG and public text asset were delivered separately in disposable copy only. No WASM/worker/font pipeline admitted yet. Source maps disabled. Non-dev lock package inventory (not a bundle module attribution report; dependency membership is not proof of inclusion in the bundle):

| Package | Version | Declared license |
| --- | --- | --- |
| @babel/helper-string-parser | 7.29.17 | MIT |
| @babel/helper-validator-identifier | 7.29.17 | MIT |
| @babel/parser | 7.29.17 | MIT |
| @babel/types | 7.29.17 | MIT |
| @jridgewell/sourcemap-codec | 1.6.0 | MIT |
| @vue/compiler-core | 3.5.47 | MIT |
| @vue/compiler-core/node_modules/entities | 7.0.1 | BSD-2-Clause |
| @vue/compiler-core/node_modules/estree-walker | 2.0.2 | MIT |
| @vue/compiler-dom | 3.5.47 | MIT |
| @vue/compiler-sfc | 3.5.47 | MIT |
| @vue/compiler-sfc/node_modules/estree-walker | 2.0.2 | MIT |
| @vue/compiler-sfc/node_modules/magic-string | 0.30.21 | MIT |
| @vue/compiler-ssr | 3.5.47 | MIT |
| @vue/reactivity | 3.5.47 | MIT |
| @vue/runtime-core | 3.5.47 | MIT |
| @vue/runtime-dom | 3.5.47 | MIT |
| @vue/server-renderer | 3.5.47 | MIT |
| @vue/shared | 3.5.47 | MIT |
| csstype | 3.2.4 | MIT |
| nanoid | 3.3.20 | MIT |
| picocolors | 1.1.1 | ISC |
| postcss | 8.5.34 | MIT |
| source-map-js | 1.3.0 | BSD-3-Clause |
| typescript | 6.0.3 | Apache-2.0 |
| vue | 3.5.47 | MIT |

License provenance: [F02 qualification](06-dependency-lock-qualification.md) records package archive/notice review. Published distribution attribution, exact bundle constituent and license notice assembly still require F07/Stage14 release review; no claim that this dev artifact is licensed for redistribution without those steps.

## 3. Decisions and run history

| Run | Result | Scope |
| --- | --- | --- |
| [47918300708](https://github.com/djakuzi/build-and-break/actions/runs/47918300708) | PASS | 18/18 bootstrap, compiler checks, actual build, output confinement |
| [47918783253](https://github.com/djakuzi/build-and-break/actions/runs/47918783253) | FAIL | 18 bootstrap + 3 HTTP assertions passed, EISDIR at root hash oracle; remaining HTTP not run |
| [47919272082](https://github.com/djakuzi/build-and-break/actions/runs/47919272082) | PASS | 99/99 after index route mapping correction and artifact scan tests |
| [47919754207](https://github.com/djakuzi/build-and-break/actions/runs/47919754207) | PASS | 121/121 including actual Chromium mount, missing JS negative control, recovery |

Client root apps/client; fixed /build-and-break/ base, absolute repository dist, publicDir client-local, envDir disabled, localhost dev host, exact alias regexes, no automatic emptyOutDir, refusal of nonempty or symlink output. Builds in disposable copies. Minimal Vue main/App and HTML only; no Engine/Game scaffolds or gameplay. Actual client source scan 2 files, no issues; no full integrated headless gate claim. Strict static prefix server checks MIME, status, content SHA; no fallback. Artifact scanner uses a conservative text allowlist and synthetic marker patterns; it is not a general secret detector. Browser checks use fresh contexts and block external page requests. Repeated navigation works but routing disables cache: actual cache hit and performance claims NOT_TESTED.

## 4. Criteria and limitations

| Assertion | Disposition |
| --- | --- |
| FT-A11 | F05-scoped PASS: actual build and local HTTP prefix, HTML/JS/CSS/SVG/public asset hashes and MIME, actual Chromium mount/reload, wrong base/missing asset negative controls |
| FT-A12 | F05-scoped PASS: real bundled synthetic secret/debug/test markers and copied debug resource rejected, clean artifact and recovery pass; F07 repeat scan mandatory |
| F05 | DONE in scoped static bootstrap tier |
| M00 / G6 / real game / deployment | NOT_RUN |

- F06: actual independent Vitest/Playwright runner suite, environment isolation and negative/no-test controls; browser fixture here uses Playwright library directly, not the complete test runner contract.
- F07: root command integration (dev/build/preview, checks), actual clean checkout reproducibility, nonmutating lint/format/check, final build scan, output cleanup contract and license/asset manifest. Existing build refuses nonempty output deliberately. No automatic deletion, arbitrary output paths or root/custom-domain variant.
- Actual cache-hit behavior, browser matrix, hardware, native/WASM/worker and game/transport performance remain unqualified. Repeated load is not cache or offline proof. Synthetic CSS/assets build does not expand F04 production source policy.
- Current output and public-root guards are scoped filesystem checks, not a sandbox against concurrent changes, nested public symlinks, arbitrary config/plugins or malicious code. Artifact scanner is conservative but does not detect every secret, encoded payload, dependency side effect or asset format. Review additional paths and stronger pre-copy/input policy before admitting real public assets. No real secrets used. Future production contracts and risk status remain open.
- No deployment. F05 3 baseline RP; Stage9 5/7 and 23/31 RP at accepted scope.

## 5. Qualified file identities

| Path | Git blob SHA |
| --- | --- |
| .gitignore | a4a2a1c7fe608f015bdb369f6e9534cbc07e30b0 |
| apps/client/index.html | 31fa75663777301ead041d0d9269cd4c72a5d7c9 |
| apps/client/src/App.vue | 5a95dfcfc91363e667ad820236b8aa854a1a8cac |
| apps/client/src/main.ts | ac3bd30337466b81e52958a0e2e2752f4520dbcf |
| apps/client/vite.config.ts | abb4235d4139cacfa4b6224b1938a8f742154b7f |
| tests/foundation/static-artifact.fixtures.mjs | 83499d54ac94d657e60922d51ef05101c206062d |
| tests/foundation/static-artifact.mjs | 8fb9d4360ce3c027bc9adf4d0fdb8619849a427f |
| tests/foundation/static-bootstrap.fixtures.mjs | 71e881e4078ea976979b711b0ef643aca08b3e5a |
| tests/foundation/static-browser.fixtures.mjs | 49c26b92b8d46e469fc014e891ce49305e00edf3 |
| tests/foundation/static-subpath.fixtures.mjs | e643cc0f5135bde03c70ba0dd613174b446b1676 |

## 6. Actual HTTP response evidence

| Path | HTTP | MIME | Bytes | SHA-256 |
| --- | ---: | --- | ---: | --- |
| /build-and-break/ | 200 | text/html; charset=utf-8 | 339 | 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 |
| /build-and-break/assets/index-DbEGdB_2.js | 200 | text/javascript; charset=utf-8 | 63190 | 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c |
| /build-and-break/ | 200 | text/html; charset=utf-8 | 339 | 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 |
| / | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /assets/index-DbEGdB_2.js | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /build-and-break/unknown | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /build-and-break/assets/not-found.js | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /build-and-break/src/main.ts | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /build-and-break/ | 200 | text/html; charset=utf-8 | 429 | 09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108 |
| /build-and-break/assets/index-B729ak9m.js | 200 | text/javascript; charset=utf-8 | 63190 | 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c |
| /build-and-break/assets/index-CyO0sBNI.css | 200 | text/css; charset=utf-8 | 100 | 36f26cf492739c439fcac1eb9c3f39db6c5b8a1ad3aa1708d241adde398516c0 |
| /build-and-break/assets/probe-WWGH5X6x.svg | 200 | image/svg+xml | 114 | e2548dbddbfeaefe8eafaa4faa06ea93468b399f732bab09d68b85046efe118c |
| /build-and-break/f05-probe.txt | 200 | text/plain; charset=utf-8 | 31 | 6f79575870c1e7402c2ba9763c210a6a3b0ce3436afd6036d0c61bb5199e9d28 |
| /assets/probe-WWGH5X6x.svg | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /build-and-break/%2e%2e%2fpackage.json | 404 | text/plain; charset=utf-8 | 10 | 8b1fed9e3d1a5f39432cd41bc6da43efa5709d9614adac8016edc1e834fe8fde |
| /build-and-break/ | 200 | text/html; charset=utf-8 | 429 | 09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108 |

Browser positive observation: {"errors":[],"failed":[],"responses":[{"path":"/build-and-break/","status":200,"mime":"text/html; charset=utf-8"},{"path":"/build-and-break/assets/index-DbEGdB_2.js","status":200,"mime":"text/javascript; charset=utf-8"},{"path":"/build-and-break/","status":200,"mime":"text/html; charset=utf-8"},{"path":"/build-and-break/assets/index-DbEGdB_2.js","status":200,"mime":"text/javascript; charset=utf-8"}],"external":[],"consoleErrors":[]}
Browser negative observation: {"errors":[],"failed":[{"path":"/build-and-break/assets/index-DbEGdB_2.js","error":"net::ERR_ABORTED"}],"responses":[{"path":"/build-and-break/","status":200,"mime":"text/html; charset=utf-8"},{"path":"/build-and-break/assets/index-DbEGdB_2.js","status":404,"mime":"text/plain"}],"external":[],"consoleErrors":["Failed to load resource: the server responded with a status of 404 (Not Found)"]}

## 7. Actual fixture results

| Suite | ID | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| BOOT | actual-client-source-files | ["apps/client/src/App.vue","apps/client/src/main.ts"] | ["apps/client/src/App.vue","apps/client/src/main.ts"] | PASS |
| BOOT | actual-client-source-issues | [] | [] | PASS |
| BOOT | actual-client-project-edge | true | true | PASS |
| BOOT | headless-roots-not-created | false | false | PASS |
| BOOT | actual-client-typecheck | 0 | 0 | PASS |
| BOOT | actual-tooling-typecheck | 0 | 0 | PASS |
| BOOT | actual-static-build | 0 | 0 | PASS |
| BOOT | hashed-js | true | true | PASS |
| BOOT | html-prefix | true | true | PASS |
| BOOT | no-source-entry | true | true | PASS |
| BOOT | no-source-maps | false | false | PASS |
| BOOT | nonempty-output-refused | true | true | PASS |
| BOOT | existing-output-preserved | "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <title>Rivet Paradox</title>\n    <script type=\"module\" crossorigin src=\"/build-and-break/assets/index-DbEGdB_2.js\"></script>\n  </head>\n  <body>\n    <div id=\"app\"></div>\n  </body>\n</html>\n" | "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n    <title>Rivet Paradox</title>\n    <script type=\"module\" crossorigin src=\"/build-and-break/assets/index-DbEGdB_2.js\"></script>\n  </head>\n  <body>\n    <div id=\"app\"></div>\n  </body>\n</html>\n" | PASS |
| BOOT | output-override-refused | true | true | PASS |
| BOOT | unexpected-output-absent | false | false | PASS |
| BOOT | output-symlink-refused | true | true | PASS |
| BOOT | symlink-target-preserved | "preserve" | "preserve" | PASS |
| BOOT | cwd-independent-build | 0 | 0 | PASS |
| HTTP | actual-build | 0 | 0 | PASS |
| HTTP | actual-html-prefix | true | true | PASS |
| HTTP | actual-html-http | [200,"text/html; charset=utf-8"] | [200,"text/html; charset=utf-8"] | PASS |
| HTTP | actual-html-body-hash | "7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78" | "7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78" | PASS |
| HTTP | actual-single-module | 1 | 1 | PASS |
| HTTP | actual-no-css-required | 0 | 0 | PASS |
| HTTP | actual-js-prefix | true | true | PASS |
| HTTP | actual-js-http | [200,"text/javascript; charset=utf-8"] | [200,"text/javascript; charset=utf-8"] | PASS |
| HTTP | actual-js-body-hash | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | PASS |
| HTTP | actual-reload | [200,"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"] | [200,"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"] | PASS |
| HTTP | root-not-fallback | 404 | 404 | PASS |
| HTTP | unprefixed-js-not-served | 404 | 404 | PASS |
| HTTP | unknown-route-not-fallback | 404 | 404 | PASS |
| HTTP | missing-resource | 404 | 404 | PASS |
| HTTP | source-not-served | 404 | 404 | PASS |
| HTTP | wrong-base-refused | true | true | PASS |
| HTTP | wrong-base-output-absent | false | false | PASS |
| HTTP | synthetic-build | 0 | 0 | PASS |
| HTTP | synthetic-html-prefix | true | true | PASS |
| HTTP | synthetic-html-http | [200,"text/html; charset=utf-8"] | [200,"text/html; charset=utf-8"] | PASS |
| HTTP | synthetic-html-body-hash | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | PASS |
| HTTP | synthetic-module-count | 1 | 1 | PASS |
| HTTP | synthetic-stylesheet-count | 1 | 1 | PASS |
| HTTP | synthetic-js-prefix | true | true | PASS |
| HTTP | synthetic-js-http | [200,"text/javascript; charset=utf-8"] | [200,"text/javascript; charset=utf-8"] | PASS |
| HTTP | synthetic-js-body-hash | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | "043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c" | PASS |
| HTTP | synthetic-css-prefix | true | true | PASS |
| HTTP | synthetic-css-http | [200,"text/css; charset=utf-8"] | [200,"text/css; charset=utf-8"] | PASS |
| HTTP | synthetic-css-body-hash | "36f26cf492739c439fcac1eb9c3f39db6c5b8a1ad3aa1708d241adde398516c0" | "36f26cf492739c439fcac1eb9c3f39db6c5b8a1ad3aa1708d241adde398516c0" | PASS |
| HTTP | css-asset-url-count | 1 | 1 | PASS |
| HTTP | asset-same-origin | "http://127.0.0.1:36513" | "http://127.0.0.1:36513" | PASS |
| HTTP | synthetic-svg-prefix | true | true | PASS |
| HTTP | synthetic-svg-http | [200,"image/svg+xml"] | [200,"image/svg+xml"] | PASS |
| HTTP | synthetic-svg-body-hash | "e2548dbddbfeaefe8eafaa4faa06ea93468b399f732bab09d68b85046efe118c" | "e2548dbddbfeaefe8eafaa4faa06ea93468b399f732bab09d68b85046efe118c" | PASS |
| HTTP | synthetic-public-prefix | true | true | PASS |
| HTTP | synthetic-public-http | [200,"text/plain; charset=utf-8"] | [200,"text/plain; charset=utf-8"] | PASS |
| HTTP | synthetic-public-body-hash | "6f79575870c1e7402c2ba9763c210a6a3b0ce3436afd6036d0c61bb5199e9d28" | "6f79575870c1e7402c2ba9763c210a6a3b0ce3436afd6036d0c61bb5199e9d28" | PASS |
| HTTP | public-content | "RIVET_F05_PUBLIC_ASSET_FIXTURE\n" | "RIVET_F05_PUBLIC_ASSET_FIXTURE\n" | PASS |
| HTTP | hashed-css-and-svg | true | true | PASS |
| HTTP | asset-root-leak-rejected | 404 | 404 | PASS |
| HTTP | traversal-rejected | 404 | 404 | PASS |
| HTTP | synthetic-reload | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | "09ca21a635a70a7d3d8462a5adaffa788c6ec32d15da73fbfcc1879e5aaca108" | PASS |
| ART | missing-output | "NOT_RUN" | "NOT_RUN" | PASS |
| ART | empty-output-rejected | "FAIL" | "FAIL" | PASS |
| ART | clean-build | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| ART | clean-issues | 0 | 0 | PASS |
| ART | clean-files | 2 | 2 | PASS |
| ART | nonmutating-scan | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| ART | bundled-secret-status | "FAIL" | "FAIL" | PASS |
| ART | bundled-secret-marker | true | true | PASS |
| ART | bundled-debug-status | "FAIL" | "FAIL" | PASS |
| ART | bundled-debug-marker | true | true | PASS |
| ART | bundled-test-status | "FAIL" | "FAIL" | PASS |
| ART | bundled-test-marker | true | true | PASS |
| ART | public-debug-actually-copied | true | true | PASS |
| ART | public-debug-path | true | true | PASS |
| ART | public-debug-content | true | true | PASS |
| ART | public-debug-status | "FAIL" | "FAIL" | PASS |
| ART | unreviewed-public-rejected | true | true | PASS |
| ART | explicit-public-allowlist | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| ART | missing-admitted-public | true | true | PASS |
| ART | source-map-code | true | true | PASS |
| ART | source-map-status | "FAIL" | "FAIL" | PASS |
| ART | authoring-source-code | true | true | PASS |
| ART | authoring-source-status | "FAIL" | "FAIL" | PASS |
| ART | source-ts-code | true | true | PASS |
| ART | source-ts-status | "FAIL" | "FAIL" | PASS |
| ART | node-modules-code | true | true | PASS |
| ART | node-modules-status | "FAIL" | "FAIL" | PASS |
| ART | lfs-code | true | true | PASS |
| ART | lfs-status | "FAIL" | "FAIL" | PASS |
| ART | private-key-code | true | true | PASS |
| ART | private-key-status | "FAIL" | "FAIL" | PASS |
| ART | unexpected-code | true | true | PASS |
| ART | unexpected-status | "FAIL" | "FAIL" | PASS |
| ART | inline-map-reference | true | true | PASS |
| ART | symlink | true | true | PASS |
| ART | hardlink | true | true | PASS |
| ART | binary | true | true | PASS |
| ART | recovery | "STATIC_ARTIFACT_SCOPE_PASS" | "STATIC_ARTIFACT_SCOPE_PASS" | PASS |
| ART | recovery-identical | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| BROWSER | cold-http | 200 | 200 | PASS |
| BROWSER | cold-vue-mounted | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | PASS |
| BROWSER | cold-script-response | true | true | PASS |
| BROWSER | cold-page-errors | [] | [] | PASS |
| BROWSER | cold-request-failures | [] | [] | PASS |
| BROWSER | cold-console-errors | [] | [] | PASS |
| BROWSER | cold-external-requests | [] | [] | PASS |
| BROWSER | cold-project-url | "/build-and-break/" | "/build-and-break/" | PASS |
| BROWSER | repeat-http | 200 | 200 | PASS |
| BROWSER | repeat-vue-mounted | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | PASS |
| BROWSER | repeat-one-mount | 1 | 1 | PASS |
| BROWSER | repeat-page-errors | [] | [] | PASS |
| BROWSER | repeat-request-failures | [] | [] | PASS |
| BROWSER | repeat-external-requests | [] | [] | PASS |
| BROWSER | artifact-unchanged | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | {"status":"STATIC_ARTIFACT_SCOPE_PASS","files":[{"path":"assets/index-DbEGdB_2.js","bytes":63190,"sha256":"043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c"},{"path":"index.html","bytes":339,"sha256":"7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78"}],"issues":[],"totalBytes":63529} | PASS |
| BROWSER | missing-js-html-still-200 | 200 | 200 | PASS |
| BROWSER | missing-js-resource-404 | true | true | PASS |
| BROWSER | missing-js-no-mount | 0 | 0 | PASS |
| BROWSER | missing-js-no-vue-marker | null | null | PASS |
| BROWSER | recovery-vue-mounted | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | {"title":"Rivet Paradox","heading":"Rivet Paradox","body":"Project Foundation","mounted":true} | PASS |
| BROWSER | recovery-page-errors | [] | [] | PASS |
| BROWSER | recovery-external-requests | [] | [] | PASS |
