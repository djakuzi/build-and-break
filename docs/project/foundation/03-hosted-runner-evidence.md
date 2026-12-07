# F01 — hosted runner evidence, attempt 1

Date: 2026-12-07. WP-FOUND-ENVIRONMENT / FT-A01. **IN_PROGRESS — metadata collected, final review pending.**

Sources: [inventory](01-environment-inventory.md), [recovery](02-environment-recovery.md), [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.30](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md).

## Execution identity

- [Workflow run 47906459070](https://github.com/djakuzi/build-and-break/actions/runs/47906459070), job 146932146509, conclusion success.
- Workflow commit 620190e1d675adb197647189a69ecaed98cd71a5, branch foundation/f01-qualification; checked out aceaa468adbcd10a0baf1139a79666eff7053938.
- Ubuntu 24.04 standard public runner, Linux x86_64, Git 2.56.1, Node v24.23.0, npm 11.21.3.
- Checkout HEAD, clean worktree before/after, exact tool pins and configured official npm registry assertions passed.
- 30/30 exact npm candidate metadata probes succeeded, including integrity and registry tarball URL. No package install, build, game tests, provider initialization or deployment.
- Runner qualification is not qualification of the user's workstation. Temporary isolated Actions is a recorded process deviation from Stage14-only workflow plan; no workflow in main.

## Exact metadata retrieved from npm

A dash means no value returned, not an affirmative absence of constraints. Integrity is the published reference, not a measured tarball checksum. License is registry metadata, not a license-file review.

| Package | Version | Node engines | Peer dependencies | Optional peers | License | Registry integrity | Tarball |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| three | 0.187.0 | — | {} | — | MIT | sha512-Qiu7R+Cmh8CstZsY1uJOSWnVlfo7ZtNLV7mF8Jltk3LB3AtDu9cRZlcnRKkAk8Y4z6KKw35z7Y7Urd7jWY8etA== | https://registry.npmjs.org/three/-/three-0.187.0.tgz |
| @dimforge/rapier3d-compat | 0.21.0 | — | {} | — | Apache-2.0 | sha512-tCl1HPGwOhn5aCQbgqWbOH+Nx/5fnr3IPAnzQuR7zIhC/raqi2yxC6LhvZqjdI2El5hQgY5RDAwDrAjAi2FdPA== | https://registry.npmjs.org/@dimforge/rapier3d-compat/-/rapier3d-compat-0.21.0.tgz |
| bitecs | 0.4.0 | — | {} | — | MPL-2.0 | sha512-ho6Zop/L79DRTnBAfakPpGPuX7y0+lAjX06CpaAW+5tnAc7BH3L3RlSrWAXAqwnQGDZ10GsoxaxyTTsddlun3g== | https://registry.npmjs.org/bitecs/-/bitecs-0.4.0.tgz |
| gl-matrix | 3.4.4 | — | {} | — | MIT | sha512-latSnyDNt/8zYUB6VIJ6PCh2jBjJX6gnDsoCZ7LyW7GkqrD51EWwa9qCoGixj8YqBtETQK/xY7OmpTF8xz1DdQ== | https://registry.npmjs.org/gl-matrix/-/gl-matrix-3.4.4.tgz |
| vue | 3.5.47 | — | {"typescript":"*"} | typescript | MIT | sha512-eb2WX28Y895u9wSVVDXr5pvipHb3U8wSvYqoT5UUqG5idmNjT169BDnhigOfkEP+zI6nDVnhHqZgrERpJ90M0w== | https://registry.npmjs.org/vue/-/vue-3.5.47.tgz |
| reka-ui | 2.12.0 | — | {"vue":">= 3.5.22"} | — | MIT | sha512-MRH1Pn913Ddh/3z9AklI5AykWAkeCCkNcBBDRomCF6jW4liVlXUWwXLFYi8IgXWt7OAPO1wmOBMEvuO2Rgp9cw== | https://registry.npmjs.org/reka-ui/-/reka-ui-2.12.0.tgz |
| @lucide/vue | 1.88.0 | — | {"vue":">=3.0.1"} | — | ISC | sha512-+wtuGkpUt7XrEzVWRt7Licm5rZRuNatdHtyBjKfqNipEnqGy4I8a6nC42u3+MLNvhU90i6TQ2AqZzZHTgt2UUQ== | https://registry.npmjs.org/@lucide/vue/-/vue-1.88.0.tgz |
| pinia | 4.1.0 | — | {"vue":"^3.5.11","typescript":">=5.6.0","@vue/devtools-api":"^8.2.1"} | typescript | MIT | sha512-+5/HMuVjYQfKlCD5xQ7zfXn1xUzYFEa7pd0DQK5SaMfZCaFRTHlaH/c02N1FoGOdlzSiwf5EOPgJx//1QDw6gw== | https://registry.npmjs.org/pinia/-/pinia-4.1.0.tgz |
| @vue/devtools-api | 8.2.1 | — | {} | — | MIT | sha512-6u4vXBlIBAC1wMplIZgpyPn7uh/s4Bf6F5bMzvLv+EdJ0aHs/+4B7Ygv864EStQSjRbsRzTko/kUG1A1IejQ3A== | https://registry.npmjs.org/@vue/devtools-api/-/devtools-api-8.2.1.tgz |
| idb | 8.0.4 | — | {} | — | ISC | sha512-jd0ITCrN+Zah4J7R/Z2jnR3W7A4BXDAjmo62MwWuSjxCiueUAf7X5rbodEdidWzeknwXHmLpdZkoiiCppNi30Q== | https://registry.npmjs.org/idb/-/idb-8.0.4.tgz |
| zod | 4.6.7 | — | {} | — | MIT | sha512-g8W2D2kU6a8untc053fX1uVBKzM7yqAxW/3zwk83+6RyF2+SKOuV+c0wBDhUwzV1PaGapmZH+rmcUzPf+3CGwg== | https://registry.npmjs.org/zod/-/zod-4.6.7.tgz |
| trystero | 0.27.0 | >=22 | {} | — | MIT | sha512-2oUTc/G7K8/l5DOXA6pajFBMXKPuy7WcU1So1S+NVFvzL5xy7DlbIVSBQkIkV7ALL9uBEuFuCuacvKuUWxNdlw== | https://registry.npmjs.org/trystero/-/trystero-0.27.0.tgz |
| vue-i18n | 11.4.25 | >= 22 | {"vue":"^3.0.0"} | — | MIT | sha512-JLMXulnebYWaMKxaxZTf50a5x3EQStylAqU8nw3jA3s/x3AcNJwlbyTESN+QbbxbhkXBwMc8xYOZvRoIYhs90w== | https://registry.npmjs.org/vue-i18n/-/vue-i18n-11.4.25.tgz |
| typescript | 6.0.3 | >=14.17 | {} | — | Apache-2.0 | sha512-y2TvuxSZPDyQakkFRPZHKFm+KKVqIisdg9/CZwm9ftvKXLP8NRWj38/ODjNbr43SsoXqNuAisEf1GdCxqWcdBw== | https://registry.npmjs.org/typescript/-/typescript-6.0.3.tgz |
| vite | 8.4.1 | ^20.19.0 \|\| >=22.12.0 | {"tsx":"^4.8.1","jiti":">=1.21.0","less":"^4.0.0","sass":"^1.70.0","yaml":"^2.4.2","stylus":">=0.54.8","terser":"^5.16.0","esbuild":"^0.27.0 \|\| ^0.28.0","sugarss":"^5.0.0","@types/node":"^20.19.0 \|\| >=22.12.0","sass-embedded":"^1.70.0","@vitejs/devtools":"^0.7.1 \|\| ^0.8.0"} | tsx, jiti, less, sass, yaml, stylus, terser, esbuild, sugarss, @types/node, sass-embedded, @vitejs/devtools | MIT | sha512-2bl8n3+GkKBKQQR8CZC+t+3NvjWCBNh9S0Dbfu7hr7+Jjeg71jcZk7uKF6mo8GZXjIws+Nl6jhvAfHUO320VuQ== | https://registry.npmjs.org/vite/-/vite-8.4.1.tgz |
| @vitejs/plugin-vue | 6.1.1 | ^20.19.0 \|\| >=22.12.0 | {"vue":"^3.2.25 \|\| ^3.6.0-rc.15","vite":"^5.0.0 \|\| ^6.0.0 \|\| ^7.0.0 \|\| ^8.0.0"} | — | MIT | sha512-ESHe2nVa454xILK3YHLF0NCbtk6CMib3VdxAcGuyis1P6amD5WtTxkPXrQc6s6NtGzqz/Nf9aNA22wJJA8rK7g== | https://registry.npmjs.org/@vitejs/plugin-vue/-/plugin-vue-6.1.1.tgz |
| vue-tsc | 3.4.0 | — | {"typescript":">=5.0.0"} | — | MIT | sha512-+EsoxXjDGdxBo6eyzG9toRnnQSvVp8FaIzg7VNBEvtm20svPsNi5/GB7pajGx3OHHj6fZfVog0XxEBc8t3WKxQ== | https://registry.npmjs.org/vue-tsc/-/vue-tsc-3.4.0.tgz |
| @types/three | 0.187.0 | — | {} | — | MIT | sha512-v+vKNarUtk4n2QRZ4+CN5ygMM0ARUjXjIQl0R/unMUfmStFeVqGbgqarbrpoGTXRZoulSH16ePrVJVxPJEbMUA== | https://registry.npmjs.org/@types/three/-/three-0.187.0.tgz |
| eslint | 10.16.0 | ^20.19.0 \|\| ^22.13.0 \|\| >=24 | {"jiti":"*"} | jiti | MIT | sha512-Xu3PRLG/wCaZWZ20gkExUcNqL2mWWsXTR+Lln3Sof4Y9WuA678fH9hrlQ8B6UNwbTnsKdDdBYOd2jxtycXVTGQ== | https://registry.npmjs.org/eslint/-/eslint-10.16.0.tgz |
| typescript-eslint | 8.74.0 | ^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0 | {"eslint":"^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0","typescript":">=4.8.4 <6.1.0"} | — | MIT | sha512-OsWQlsedt1ZpZXfZZMNK3m4SoQONFFcy4h/uRznsCeRfVuEic3gh4KGUs2pJJ5o0Jj0Jr7keUHQGN1Ns9aDw7Q== | https://registry.npmjs.org/typescript-eslint/-/typescript-eslint-8.74.0.tgz |
| eslint-plugin-vue | 10.13.0 | ^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0 | {"eslint":"^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0","vue-eslint-parser":"^10.4.2","@stylistic/eslint-plugin":"^2.0.0 \|\| ^3.0.0 \|\| ^4.0.0 \|\| ^5.0.0 \|\| ^6.0.0","@typescript-eslint/parser":"^7.0.0 \|\| ^8.0.0"} | @stylistic/eslint-plugin, @typescript-eslint/parser | MIT | sha512-6WJaRHDEhGw+aklA2byYXtlA4Nq6JpZXRfw9OZp8lSGDcNtWcQztNSmJk11/4WyoTj9qL2/gqNZMQPL9t1lbsA== | https://registry.npmjs.org/eslint-plugin-vue/-/eslint-plugin-vue-10.13.0.tgz |
| prettier | 3.10.2 | >=14 | {} | — | MIT | sha512-VQGIFOC0JNYLvfT57+Tre9wvgpc1Njx0JcnTDwRD6IFQGPTfPMghvi2A7gSwa/I0emKTK4KpBIN4mWYHyCDNDQ== | https://registry.npmjs.org/prettier/-/prettier-3.10.2.tgz |
| eslint-config-prettier | 10.1.9 | — | {"eslint":">=7.0.0"} | — | MIT | sha512-JnOR0K4u67CWOiSS3vaduGlLUWS32lGiyglMIV6AyvK9DBRpS+QhR2ESKaUe2eWGRsdVmrxy77yaOk2hzDa4Bg== | https://registry.npmjs.org/eslint-config-prettier/-/eslint-config-prettier-10.1.9.tgz |
| vitest | 5.1.0 | ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 | {"vite":"^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0","jsdom":"*","happy-dom":"*","@vitest/ui":"5.1.0","@types/node":"^22.0.0 \|\| >=24.0.0","@edge-runtime/vm":"*","@opentelemetry/api":"^1.9.0","@vitest/coverage-v8":"5.1.0","@vitest/browser-preview":"5.1.0","@vitest/coverage-istanbul":"5.1.0","@vitest/browser-playwright":"5.1.0","@vitest/browser-webdriverio":"^5.0.0-beta.5 \|\| >=5.0.0"} | jsdom, happy-dom, @vitest/ui, @types/node, @edge-runtime/vm, @opentelemetry/api, @vitest/coverage-v8, @vitest/browser-preview, @vitest/coverage-istanbul, @vitest/browser-playwright, @vitest/browser-webdriverio | MIT | sha512-MzmNFnrwa8v8lF1bLxw3UJ4EREwVOVb75VqJZmUDRjJ6EluK/x9th7qTbaeDk41WxE1GxWqmTXcdsfobfH5sOA== | https://registry.npmjs.org/vitest/-/vitest-5.1.0.tgz |
| @vitest/coverage-v8 | 5.1.0 | — | {"vitest":"5.1.0","@vitest/browser":"5.1.0"} | @vitest/browser | MIT | sha512-OY9aShBQG5KOIw2zCo9fDoCHI9RHliNHJ//nM7m6jGg41Hyke9JOGWmeMlK74xYErsxMoK8mIB3gAeEyFVA7LA== | https://registry.npmjs.org/@vitest/coverage-v8/-/coverage-v8-5.1.0.tgz |
| @playwright/test | 1.65.2 | >=20 | {} | — | Apache-2.0 | sha512-YCNiTHPXCL7V3SOXfjAW27WcmwhqtInvsSbz8by1nRKZ7n6/GGgZfXtEx2ALLs+yUpiMptPFCT9V4HskTVw8Tg== | https://registry.npmjs.org/@playwright/test/-/test-1.65.2.tgz |
| @vue/test-utils | 2.6.0 | — | {"vue":"3.x","@vue/compiler-dom":"3.x","@vue/server-renderer":"3.x"} | @vue/server-renderer | MIT | sha512-kTB6s2p34cA/xXSpt17G0enU9A3F3pdm+o5GZgE3WGXXXpXJ5SVBsRhgCJNCc+ekGAzY0T7Hjyo5yEfwencBlg== | https://registry.npmjs.org/@vue/test-utils/-/test-utils-2.6.0.tgz |
| jsdom | 31.0.1 | ^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0 | {"@napi-rs/canvas":"^1.0.13"} | @napi-rs/canvas | MIT | sha512-CbhJL8ZQg3eKswxSZth4QO9tW0jPIhmR0vtSXQSbKSfWbwIT6hoRc17wdHIVTQ43KI0mdV5iTJr3281IDgVZ5g== | https://registry.npmjs.org/jsdom/-/jsdom-31.0.1.tgz |
| fast-check | 4.10.2 | >=12.17.0 | {} | — | MIT | sha512-iK2f+YrcmoeGqk6fA0ea2bptcu/itMIm4NfEozq6N25+aG6h7s5HZbB/k1aV7b5w5sFLMCbbtRUsTVR+BgC3xw== | https://registry.npmjs.org/fast-check/-/fast-check-4.10.2.tgz |
| @axe-core/playwright | 4.14.1 | >=22.12.0 | {"playwright-core":">= 1.0.0"} | — | MPL-2.0 | sha512-cSN1ijrWLnlOof22sPN4RtWGSoPpt7GzOVyOKomyhnPsy1fPNoRdBiJAUziuCRs8KoK50kKufiMUFt7itAuwOg== | https://registry.npmjs.org/@axe-core/playwright/-/playwright-4.14.1.tgz |

## Open peer and provenance review

Observed mandatory peers not explicitly pinned in the 30 rows: vue-eslint-parser (^10.4.2), @vue/compiler-dom (3.x), playwright-core (>=1.0.0). @types/node 24.x remains unresolved; registry returned 74 versions, including 24.19.4. Proposed next exact metadata probes: @types/node@24.19.4 (highest observed 24.x; tools only), vue-eslint-parser@10.4.2 (minimum declared peer range), @vue/compiler-dom@3.5.47 (align Vue), playwright-core@1.65.2 (align Playwright). Additional direct tooling packages only if actually needed; review required peer closure and actual resolver in F02. Optional peers are not automatically installed/admitted. TypeScript 6.0.3 fits reported typescript-eslint range >=4.8.4 <6.1.0. Node24.23.0 fits reported jsdom range ^22.22.2 || ^24.15.0 || >=26.0.0. Full systematic range check pending. @axe-core/playwright reports MPL-2.0; verify actual package notices in F02.

## Disposition

Previous sandbox blockers bypassed for hosted execution. Original negative evidence preserved. F01 not accepted until exact remaining manifests, required peer/engine range review and provenance disposition are recorded. F02 remains blocked by F01. No risk or gate closure. No final CI or release activation. 
