# F01 — Environment Inventory acceptance

Date: 2026-12-07. Stage 9 / IT00 / M00. F01 / WP-FOUND-ENVIRONMENT.
Disposition: **DONE — FT-A01 PASS, scoped hosted Linux inventory**. F02 is next; M00 not yet accepted.

## Evidence and scope

- [Inventory](01-environment-inventory.md) and [recovery](02-environment-recovery.md): previous sandbox failure retained.
- [First hosted run evidence](03-hosted-runner-evidence.md).
- [Second run 47906845018](https://github.com/djakuzi/build-and-break/actions/runs/47906845018), job 146933507143, workflow commit 9c2e969d190d1b84c4a6064413375a85b2a466c0. Completed success; checked out 7e158c9901ebb44828175844fcf787a441e90106.
- [F01 definition and FT-A01](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [DoD](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [register](../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md), [handoff](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md).
- Actual hosted Ubuntu 24.04 / Linux x86_64 / Git 2.56.1 / Node v24.23.0 / npm 11.21.3; pinned checkout and before/after cleanliness tests succeeded, official npm registry configured. Original local ChatGPT sandbox remains unsupported; no claims about physical developer machines.
- Temporary Actions in isolated foundation/f01-qualification branch is a process exception to Stage14 workflow timing; main does not contain a workflow. Standard public runner, no publication or service activation. User continuation interpreted as authorization for isolated qualification; no broader infrastructure change.

## Candidate metadata and range evidence

34 unique exact packages retrieved, 30 initial pinned entries unchanged in reported integrity, plus four resolved candidates. Registry metadata and URLs record published provenance; package tarball bytes, signatures, notices, lifecycle scripts and transitive resolution not yet verified. Hosted tool provisioning used pinned setup-node action and actual version checks, not independent verification of Node release signatures. Scope of this PASS is FT-A01 inventory and direct ranges, not supply-chain certification. F02 must review actual artifacts prior to package execution.

| Package | Version | License metadata | Integrity | Tarball |
| --- | --- | --- | --- | --- |
| three | 0.187.0 | MIT | sha512-Qiu7R+Cmh8CstZsY1uJOSWnVlfo7ZtNLV7mF8Jltk3LB3AtDu9cRZlcnRKkAk8Y4z6KKw35z7Y7Urd7jWY8etA== | https://registry.npmjs.org/three/-/three-0.187.0.tgz |
| @dimforge/rapier3d-compat | 0.21.0 | Apache-2.0 | sha512-tCl1HPGwOhn5aCQbgqWbOH+Nx/5fnr3IPAnzQuR7zIhC/raqi2yxC6LhvZqjdI2El5hQgY5RDAwDrAjAi2FdPA== | https://registry.npmjs.org/@dimforge/rapier3d-compat/-/rapier3d-compat-0.21.0.tgz |
| bitecs | 0.4.0 | MPL-2.0 | sha512-ho6Zop/L79DRTnBAfakPpGPuX7y0+lAjX06CpaAW+5tnAc7BH3L3RlSrWAXAqwnQGDZ10GsoxaxyTTsddlun3g== | https://registry.npmjs.org/bitecs/-/bitecs-0.4.0.tgz |
| gl-matrix | 3.4.4 | MIT | sha512-latSnyDNt/8zYUB6VIJ6PCh2jBjJX6gnDsoCZ7LyW7GkqrD51EWwa9qCoGixj8YqBtETQK/xY7OmpTF8xz1DdQ== | https://registry.npmjs.org/gl-matrix/-/gl-matrix-3.4.4.tgz |
| vue | 3.5.47 | MIT | sha512-eb2WX28Y895u9wSVVDXr5pvipHb3U8wSvYqoT5UUqG5idmNjT169BDnhigOfkEP+zI6nDVnhHqZgrERpJ90M0w== | https://registry.npmjs.org/vue/-/vue-3.5.47.tgz |
| reka-ui | 2.12.0 | MIT | sha512-MRH1Pn913Ddh/3z9AklI5AykWAkeCCkNcBBDRomCF6jW4liVlXUWwXLFYi8IgXWt7OAPO1wmOBMEvuO2Rgp9cw== | https://registry.npmjs.org/reka-ui/-/reka-ui-2.12.0.tgz |
| @lucide/vue | 1.88.0 | ISC | sha512-+wtuGkpUt7XrEzVWRt7Licm5rZRuNatdHtyBjKfqNipEnqGy4I8a6nC42u3+MLNvhU90i6TQ2AqZzZHTgt2UUQ== | https://registry.npmjs.org/@lucide/vue/-/vue-1.88.0.tgz |
| pinia | 4.1.0 | MIT | sha512-+5/HMuVjYQfKlCD5xQ7zfXn1xUzYFEa7pd0DQK5SaMfZCaFRTHlaH/c02N1FoGOdlzSiwf5EOPgJx//1QDw6gw== | https://registry.npmjs.org/pinia/-/pinia-4.1.0.tgz |
| @vue/devtools-api | 8.2.1 | MIT | sha512-6u4vXBlIBAC1wMplIZgpyPn7uh/s4Bf6F5bMzvLv+EdJ0aHs/+4B7Ygv864EStQSjRbsRzTko/kUG1A1IejQ3A== | https://registry.npmjs.org/@vue/devtools-api/-/devtools-api-8.2.1.tgz |
| idb | 8.0.4 | ISC | sha512-jd0ITCrN+Zah4J7R/Z2jnR3W7A4BXDAjmo62MwWuSjxCiueUAf7X5rbodEdidWzeknwXHmLpdZkoiiCppNi30Q== | https://registry.npmjs.org/idb/-/idb-8.0.4.tgz |
| zod | 4.6.7 | MIT | sha512-g8W2D2kU6a8untc053fX1uVBKzM7yqAxW/3zwk83+6RyF2+SKOuV+c0wBDhUwzV1PaGapmZH+rmcUzPf+3CGwg== | https://registry.npmjs.org/zod/-/zod-4.6.7.tgz |
| trystero | 0.27.0 | MIT | sha512-2oUTc/G7K8/l5DOXA6pajFBMXKPuy7WcU1So1S+NVFvzL5xy7DlbIVSBQkIkV7ALL9uBEuFuCuacvKuUWxNdlw== | https://registry.npmjs.org/trystero/-/trystero-0.27.0.tgz |
| vue-i18n | 11.4.25 | MIT | sha512-JLMXulnebYWaMKxaxZTf50a5x3EQStylAqU8nw3jA3s/x3AcNJwlbyTESN+QbbxbhkXBwMc8xYOZvRoIYhs90w== | https://registry.npmjs.org/vue-i18n/-/vue-i18n-11.4.25.tgz |
| typescript | 6.0.3 | Apache-2.0 | sha512-y2TvuxSZPDyQakkFRPZHKFm+KKVqIisdg9/CZwm9ftvKXLP8NRWj38/ODjNbr43SsoXqNuAisEf1GdCxqWcdBw== | https://registry.npmjs.org/typescript/-/typescript-6.0.3.tgz |
| vite | 8.4.1 | MIT | sha512-2bl8n3+GkKBKQQR8CZC+t+3NvjWCBNh9S0Dbfu7hr7+Jjeg71jcZk7uKF6mo8GZXjIws+Nl6jhvAfHUO320VuQ== | https://registry.npmjs.org/vite/-/vite-8.4.1.tgz |
| @vitejs/plugin-vue | 6.1.1 | MIT | sha512-ESHe2nVa454xILK3YHLF0NCbtk6CMib3VdxAcGuyis1P6amD5WtTxkPXrQc6s6NtGzqz/Nf9aNA22wJJA8rK7g== | https://registry.npmjs.org/@vitejs/plugin-vue/-/plugin-vue-6.1.1.tgz |
| vue-tsc | 3.4.0 | MIT | sha512-+EsoxXjDGdxBo6eyzG9toRnnQSvVp8FaIzg7VNBEvtm20svPsNi5/GB7pajGx3OHHj6fZfVog0XxEBc8t3WKxQ== | https://registry.npmjs.org/vue-tsc/-/vue-tsc-3.4.0.tgz |
| @types/three | 0.187.0 | MIT | sha512-v+vKNarUtk4n2QRZ4+CN5ygMM0ARUjXjIQl0R/unMUfmStFeVqGbgqarbrpoGTXRZoulSH16ePrVJVxPJEbMUA== | https://registry.npmjs.org/@types/three/-/three-0.187.0.tgz |
| eslint | 10.16.0 | MIT | sha512-Xu3PRLG/wCaZWZ20gkExUcNqL2mWWsXTR+Lln3Sof4Y9WuA678fH9hrlQ8B6UNwbTnsKdDdBYOd2jxtycXVTGQ== | https://registry.npmjs.org/eslint/-/eslint-10.16.0.tgz |
| typescript-eslint | 8.74.0 | MIT | sha512-OsWQlsedt1ZpZXfZZMNK3m4SoQONFFcy4h/uRznsCeRfVuEic3gh4KGUs2pJJ5o0Jj0Jr7keUHQGN1Ns9aDw7Q== | https://registry.npmjs.org/typescript-eslint/-/typescript-eslint-8.74.0.tgz |
| eslint-plugin-vue | 10.13.0 | MIT | sha512-6WJaRHDEhGw+aklA2byYXtlA4Nq6JpZXRfw9OZp8lSGDcNtWcQztNSmJk11/4WyoTj9qL2/gqNZMQPL9t1lbsA== | https://registry.npmjs.org/eslint-plugin-vue/-/eslint-plugin-vue-10.13.0.tgz |
| prettier | 3.10.2 | MIT | sha512-VQGIFOC0JNYLvfT57+Tre9wvgpc1Njx0JcnTDwRD6IFQGPTfPMghvi2A7gSwa/I0emKTK4KpBIN4mWYHyCDNDQ== | https://registry.npmjs.org/prettier/-/prettier-3.10.2.tgz |
| eslint-config-prettier | 10.1.9 | MIT | sha512-JnOR0K4u67CWOiSS3vaduGlLUWS32lGiyglMIV6AyvK9DBRpS+QhR2ESKaUe2eWGRsdVmrxy77yaOk2hzDa4Bg== | https://registry.npmjs.org/eslint-config-prettier/-/eslint-config-prettier-10.1.9.tgz |
| vitest | 5.1.0 | MIT | sha512-MzmNFnrwa8v8lF1bLxw3UJ4EREwVOVb75VqJZmUDRjJ6EluK/x9th7qTbaeDk41WxE1GxWqmTXcdsfobfH5sOA== | https://registry.npmjs.org/vitest/-/vitest-5.1.0.tgz |
| @vitest/coverage-v8 | 5.1.0 | MIT | sha512-OY9aShBQG5KOIw2zCo9fDoCHI9RHliNHJ//nM7m6jGg41Hyke9JOGWmeMlK74xYErsxMoK8mIB3gAeEyFVA7LA== | https://registry.npmjs.org/@vitest/coverage-v8/-/coverage-v8-5.1.0.tgz |
| @playwright/test | 1.65.2 | Apache-2.0 | sha512-YCNiTHPXCL7V3SOXfjAW27WcmwhqtInvsSbz8by1nRKZ7n6/GGgZfXtEx2ALLs+yUpiMptPFCT9V4HskTVw8Tg== | https://registry.npmjs.org/@playwright/test/-/test-1.65.2.tgz |
| @vue/test-utils | 2.6.0 | MIT | sha512-kTB6s2p34cA/xXSpt17G0enU9A3F3pdm+o5GZgE3WGXXXpXJ5SVBsRhgCJNCc+ekGAzY0T7Hjyo5yEfwencBlg== | https://registry.npmjs.org/@vue/test-utils/-/test-utils-2.6.0.tgz |
| jsdom | 31.0.1 | MIT | sha512-CbhJL8ZQg3eKswxSZth4QO9tW0jPIhmR0vtSXQSbKSfWbwIT6hoRc17wdHIVTQ43KI0mdV5iTJr3281IDgVZ5g== | https://registry.npmjs.org/jsdom/-/jsdom-31.0.1.tgz |
| fast-check | 4.10.2 | MIT | sha512-iK2f+YrcmoeGqk6fA0ea2bptcu/itMIm4NfEozq6N25+aG6h7s5HZbB/k1aV7b5w5sFLMCbbtRUsTVR+BgC3xw== | https://registry.npmjs.org/fast-check/-/fast-check-4.10.2.tgz |
| @axe-core/playwright | 4.14.1 | MPL-2.0 | sha512-cSN1ijrWLnlOof22sPN4RtWGSoPpt7GzOVyOKomyhnPsy1fPNoRdBiJAUziuCRs8KoK50kKufiMUFt7itAuwOg== | https://registry.npmjs.org/@axe-core/playwright/-/playwright-4.14.1.tgz |
| @types/node | 24.19.4 | MIT | sha512-s04odlR3ksJrLu7QLi+pddkWLD0RmSbcP9KuWn2/ozQKAp/YgwBC/6x9kJj8yAzZnGPfxePm7zm7nysVPCRagw== | https://registry.npmjs.org/@types/node/-/node-24.19.4.tgz |
| vue-eslint-parser | 10.4.2 | MIT | sha512-WMpzulb50kb6snghzoGzS++62wcOszAk/piYcnvzdStM8Wni/BmogYltpoOFv2eK9hDbXxvwFQgnwZGpAoUfpA== | https://registry.npmjs.org/vue-eslint-parser/-/vue-eslint-parser-10.4.2.tgz |
| @vue/compiler-dom | 3.5.47 | MIT | sha512-FSRyMXkIo+qfYNAUFpPipSvXzsbH7uQ2cIcNIk4/kpcSwoy2osIIrVyuPNG1vW6Anvf6kU8Oib+iYs2hBRoikA== | https://registry.npmjs.org/@vue/compiler-dom/-/compiler-dom-3.5.47.tgz |
| playwright-core | 1.65.2 | Apache-2.0 | sha512-aHu9F46Mx5ha9iiB+VLZMUUtex3PBw4am9MHptc0IXaJhz++6YXsH96eEyThwCwMkIUiB8TdZcwXqnb3xKDzmA== | https://registry.npmjs.org/playwright-core/-/playwright-core-1.65.2.tgz |

Four decisions: @types/node 24.19.4 (highest previously observed 24.x, tools only); vue-eslint-parser 10.4.2 (declared required peer minimum); @vue/compiler-dom 3.5.47 (Vue version alignment); playwright-core 1.65.2 (Playwright version alignment). These are qualified candidates, not an instruction to put every package into the root manifest. No existing exact candidate changed. Required and selected optional peers fit; absent optional peers explicitly remain unselected at this tier.

| Owner | Constraint kind | Peer | Range | Actual pin | Optional | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| vue | peer | typescript | * | 6.0.3 | yes | PASS |
| reka-ui | peer | vue | >= 3.5.22 | 3.5.47 | no | PASS |
| @lucide/vue | peer | vue | >=3.0.1 | 3.5.47 | no | PASS |
| pinia | peer | vue | ^3.5.11 | 3.5.47 | no | PASS |
| pinia | peer | typescript | >=5.6.0 | 6.0.3 | yes | PASS |
| pinia | peer | @vue/devtools-api | ^8.2.1 | 8.2.1 | no | PASS |
| trystero | node-engine | — | >=22 | v24.23.0 | — | PASS |
| vue-i18n | node-engine | — | >= 22 | v24.23.0 | — | PASS |
| vue-i18n | peer | vue | ^3.0.0 | 3.5.47 | no | PASS |
| typescript | node-engine | — | >=14.17 | v24.23.0 | — | PASS |
| vite | node-engine | — | ^20.19.0 \|\| >=22.12.0 | v24.23.0 | — | PASS |
| vite | peer | tsx | ^4.8.1 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | jiti | >=1.21.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | less | ^4.0.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | sass | ^1.70.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | yaml | ^2.4.2 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | stylus | >=0.54.8 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | terser | ^5.16.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | esbuild | ^0.27.0 \|\| ^0.28.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | sugarss | ^5.0.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | @types/node | ^20.19.0 \|\| >=22.12.0 | 24.19.4 | yes | PASS |
| vite | peer | sass-embedded | ^1.70.0 | — | yes | OPTIONAL NOT SELECTED |
| vite | peer | @vitejs/devtools | ^0.7.1 \|\| ^0.8.0 | — | yes | OPTIONAL NOT SELECTED |
| @vitejs/plugin-vue | node-engine | — | ^20.19.0 \|\| >=22.12.0 | v24.23.0 | — | PASS |
| @vitejs/plugin-vue | peer | vue | ^3.2.25 \|\| ^3.6.0-rc.15 | 3.5.47 | no | PASS |
| @vitejs/plugin-vue | peer | vite | ^5.0.0 \|\| ^6.0.0 \|\| ^7.0.0 \|\| ^8.0.0 | 8.4.1 | no | PASS |
| vue-tsc | peer | typescript | >=5.0.0 | 6.0.3 | no | PASS |
| eslint | node-engine | — | ^20.19.0 \|\| ^22.13.0 \|\| >=24 | v24.23.0 | — | PASS |
| eslint | peer | jiti | * | — | yes | OPTIONAL NOT SELECTED |
| typescript-eslint | node-engine | — | ^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0 | v24.23.0 | — | PASS |
| typescript-eslint | peer | eslint | ^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0 | 10.16.0 | no | PASS |
| typescript-eslint | peer | typescript | >=4.8.4 <6.1.0 | 6.0.3 | no | PASS |
| eslint-plugin-vue | node-engine | — | ^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0 | v24.23.0 | — | PASS |
| eslint-plugin-vue | peer | eslint | ^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0 | 10.16.0 | no | PASS |
| eslint-plugin-vue | peer | vue-eslint-parser | ^10.4.2 | 10.4.2 | no | PASS |
| eslint-plugin-vue | peer | @stylistic/eslint-plugin | ^2.0.0 \|\| ^3.0.0 \|\| ^4.0.0 \|\| ^5.0.0 \|\| ^6.0.0 | — | yes | OPTIONAL NOT SELECTED |
| eslint-plugin-vue | peer | @typescript-eslint/parser | ^7.0.0 \|\| ^8.0.0 | — | yes | OPTIONAL NOT SELECTED |
| prettier | node-engine | — | >=14 | v24.23.0 | — | PASS |
| eslint-config-prettier | peer | eslint | >=7.0.0 | 10.16.0 | no | PASS |
| vitest | node-engine | — | ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0 | v24.23.0 | — | PASS |
| vitest | peer | vite | ^6.4.0 \|\| ^7.0.0 \|\| ^8.0.0 | 8.4.1 | no | PASS |
| vitest | peer | jsdom | * | 31.0.1 | yes | PASS |
| vitest | peer | happy-dom | * | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @vitest/ui | 5.1.0 | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @types/node | ^22.0.0 \|\| >=24.0.0 | 24.19.4 | yes | PASS |
| vitest | peer | @edge-runtime/vm | * | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @opentelemetry/api | ^1.9.0 | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @vitest/coverage-v8 | 5.1.0 | 5.1.0 | yes | PASS |
| vitest | peer | @vitest/browser-preview | 5.1.0 | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @vitest/coverage-istanbul | 5.1.0 | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @vitest/browser-playwright | 5.1.0 | — | yes | OPTIONAL NOT SELECTED |
| vitest | peer | @vitest/browser-webdriverio | ^5.0.0-beta.5 \|\| >=5.0.0 | — | yes | OPTIONAL NOT SELECTED |
| @vitest/coverage-v8 | peer | vitest | 5.1.0 | 5.1.0 | no | PASS |
| @vitest/coverage-v8 | peer | @vitest/browser | 5.1.0 | — | yes | OPTIONAL NOT SELECTED |
| @playwright/test | node-engine | — | >=20 | v24.23.0 | — | PASS |
| @vue/test-utils | peer | vue | 3.x | 3.5.47 | no | PASS |
| @vue/test-utils | peer | @vue/compiler-dom | 3.x | 3.5.47 | no | PASS |
| @vue/test-utils | peer | @vue/server-renderer | 3.x | — | yes | OPTIONAL NOT SELECTED |
| jsdom | node-engine | — | ^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0 | v24.23.0 | — | PASS |
| jsdom | peer | @napi-rs/canvas | ^1.0.13 | — | yes | OPTIONAL NOT SELECTED |
| fast-check | node-engine | — | >=12.17.0 | v24.23.0 | — | PASS |
| @axe-core/playwright | node-engine | — | >=22.12.0 | v24.23.0 | — | PASS |
| @axe-core/playwright | peer | playwright-core | >= 1.0.0 | 1.65.2 | no | PASS |
| vue-eslint-parser | node-engine | — | ^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0 | v24.23.0 | — | PASS |
| vue-eslint-parser | peer | eslint | ^8.57.0 \|\| ^9.0.0 \|\| ^10.0.0 | 10.16.0 | no | PASS |
| playwright-core | node-engine | — | >=20 | v24.23.0 | — | PASS |

SemVer evaluation used the npm-bundled semver implementation on the hosted runner. 66 findings: 16 Node engine, 0 npm engine (none declared in retrieved metadata if zero), 50 peer entries; 41 matched, 25 unselected optional, 0 failed. No missing mandatory direct peer in this candidate set. DIRECT_RANGES_PASS. No blanket compatibility guarantee for transitive packages or runtime APIs.

## Acceptance and handoff

| F01 exit element | Result |
| --- | --- |
| Actual runner/tool versions/platform | PASS |
| Pinned checkout identity and cleanliness | PASS |
| Exact candidate registry metadata and origin | PASS |
| Direct engines and mandatory peer constraints | PASS |
| FT-A01 / F01 scoped inventory | PASS |
| F02 actual lock and install | NOT_RUN |

TS-DTR04, TS-PLR08 and all other source risks remain open; no acceptance criterion, Q01, G6 or M00 passed through this inventory. F02 must choose only justified initial dependencies, keep one private root ESM manifest and lock, resolve exact direct/peer and transitive artifacts with strict engines/peers, review lifecycle scripts, licenses, integrity and native options before execution, and perform two actual clean npm ci checks with no drift. Optional and production-only dependencies are not automatically admitted. Do not silently add an unverified dependency or use force/legacy-peer-deps. No permanent CI workflow until its designated stage. Stage9 acceptance 1/7.
