# F02 — Initial lock and artifact qualification evidence

Date: 2026-12-07. WP-FOUND-LOCK / FT-A02, FT-A03. **IN_PROGRESS — not acceptance.**
Scope: candidate branch `foundation/f02-lock`; no permanent CI or publication.
Sources: [F01 acceptance](04-environment-qualification.md), [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md).

## 1. Actual lock and execution

- Initial [configuration failure](https://github.com/djakuzi/build-and-break/actions/runs/47907618688) had no jobs. Corrected job-level runner context; [resolution run 47907753810](https://github.com/djakuzi/build-and-break/actions/runs/47907753810), job 146936704460, succeeded.
- Candidate manifest 7dfc1baf89f5b94a7d7728cbd1513b8a04b6658a; generated lock saved at 99baac8af05d6474d7110f6072956ec5984a9e43. Node 24.23.0, npm 11.21.3; 18 direct pins, 246 non-root lock entries; 29 optional, 219 installed on Linux, 27 absent optional platform entries.
- SHA-256 lock: `2a4f3ab3dc61f62fd39994ea96788607fbf91dfd534bb8c939d7eebd70ad9c20`, 125064 bytes. Strict engines/peers, official registry and scripts disabled; first clean npm ci and npm ls --all succeeded without manifest or lock drift.
- [Archive review run 47908375049](https://github.com/djakuzi/build-and-break/actions/runs/47908375049), job 146938874069, workflow f7824f8b2ef8ae812696f4b24229b0a9db57d98c. Independently measured same saved lock SHA-256. Downloaded all 246 exact locked tarballs (210127240 bytes combined, including non-Linux artifacts), computed and matched published SRI and package name/version. Inspected manifests, notices and lifecycle script declarations without running package code. No signature attestation or universal safety claim.
- 225 entries contain recognized separate notice/license files; 21 require supplemental review, all dev-only. Every one of the 24 non-dev lock entries has separate notice evidence. Non-dev is not synonymous with actually shipped files; final dist notice inventory remains Stage15.
- 36 lifecycle candidates; the only lock hasInstallScript is optional Darwin fsevents@2.3.3, which was absent on Linux and had no declared install command in its inspected manifest. Implicit native build behavior not authorized. All scripts remain disabled. 35 other candidates have prepare/prepublish declarations; none executed.
- Temporary Actions still uses pinned checkout/setup-node v4 revisions, runner warning about deprecated Node20 action runtime forced to Node24. Actual jobs succeeded; review Action revisions before final CI. This is separate from application Node pin.

## 2. Candidate license and archive register

One row per lock path (not unique package name). License hints are text-pattern matches, not a legal opinion. SHA-256 hashes identify actual notice contents. No notice missing is silently treated as a pass.

| Lock path | Exact version | Dev | Archive bytes | License metadata | Notice file / SHA-256 / recognized family | Lifecycle candidate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| node_modules/@babel/helper-string-parser | 7.29.17 | no | 8578 | MIT | LICENSE 117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76 (MIT) | — |
| node_modules/@babel/helper-validator-identifier | 7.29.17 | no | 14245 | MIT | LICENSE 117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76 (MIT) | — |
| node_modules/@babel/parser | 7.29.17 | no | 459256 | MIT | LICENSE 2e97627cb278aa7556fb9e8817368302301a595b6c7582512b8d74c57b773652 (MIT) | — |
| node_modules/@babel/types | 7.29.17 | no | 302142 | MIT | LICENSE 117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76 (MIT) | — |
| node_modules/@cacheable/memory | 2.2.0 | yes | 25442 | MIT | LICENSE 465e8da349d50d8512e4a0e9b26d2bee50392c394f17edaa3be6e0df7c2b27ad (MIT) | — |
| node_modules/@cacheable/utils | 2.5.0 | yes | 53414 | MIT | LICENSE 465e8da349d50d8512e4a0e9b26d2bee50392c394f17edaa3be6e0df7c2b27ad (MIT) | — |
| node_modules/@eslint-community/eslint-utils | 4.10.1 | yes | 80357 | MIT | LICENSE fcf6eabf68ca96988a6b506b4fdc6cc32535d80eb2e11c79724af5ac6f50262b (MIT) | — |
| node_modules/@eslint-community/eslint-utils/node_modules/eslint-visitor-keys | 3.4.3 | yes | 8109 | Apache-2.0 | LICENSE d8bf34ff6d190640a01e7704ad78253fc181bc128949d71273fbbaa12f33c0b4 (Apache-2.0) | {"prepare":"npm run build"} |
| node_modules/@eslint-community/regexpp | 4.12.4 | yes | 73799 | MIT | LICENSE fcf6eabf68ca96988a6b506b4fdc6cc32535d80eb2e11c79724af5ac6f50262b (MIT) | — |
| node_modules/@eslint/config-array | 0.23.7 | yes | 83922 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | — |
| node_modules/@eslint/config-helpers | 0.7.0 | yes | 14401 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | — |
| node_modules/@eslint/core | 1.2.1 | yes | 22326 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | — |
| node_modules/@eslint/object-schema | 3.0.5 | yes | 12709 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | — |
| node_modules/@eslint/plugin-kit | 0.7.3 | yes | 24453 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | — |
| node_modules/@exodus/bytes | 1.16.0 | yes | 145999 | MIT | LICENSE dbffd380d59504ba19fcf87ff5a1a33c37edf66d5b09966b0ad5368ab87bc2af (MIT) | — |
| node_modules/@humanfs/core | 0.19.2 | yes | 14260 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | {"prepare":"npm run build"} |
| node_modules/@humanfs/node | 0.16.8 | yes | 9398 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | {"prepare":"npm run build"} |
| node_modules/@humanfs/types | 0.15.0 | yes | 3866 | Apache-2.0 | SUPPLEMENTAL REVIEW REQUIRED | {"prepare":"npm run build"} |
| node_modules/@humanwhocodes/module-importer | 1.0.1 | yes | 7090 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | {"prepare":"npm run build"} |
| node_modules/@humanwhocodes/retry | 0.4.3 | yes | 11398 | Apache-2.0 | LICENSE c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4 (Apache-2.0) | {"prepare":"npm run build"} |
| node_modules/@isaacs/nonrecursive-glob-match | 1.1.0 | yes | 106359 | BlueOak-1.0.0 | LICENSE.md 8a1af140fdfbf5afd3df27f7e662f989c5b963a300020dfafce42033cae9e004 (BlueOak-1.0.0) | {"prepare":"tshy && bash scripts/build.sh"} |
| node_modules/@jridgewell/resolve-uri | 3.1.3 | yes | 9689 | MIT | LICENSE b8778b155bfde5a28b023a558753c0fa058a52bb9de35c343c250be1bbcdedab (MIT) | — |
| node_modules/@jridgewell/sourcemap-codec | 1.6.0 | no | 18401 | MIT | LICENSE 769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c (MIT) | — |
| node_modules/@jridgewell/trace-mapping | 0.3.31 | yes | 30747 | MIT | LICENSE 769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c (MIT) | — |
| node_modules/@keyv/bigmap | 1.3.1 | yes | 9505 | MIT | LICENSE f18cad8d98d4454ad42c33f1950d642cd3b939f2ccd3c36710fa8f50842cacc0 (MIT) | — |
| node_modules/@keyv/serialize | 1.1.1 | yes | 2937 | MIT | LICENSE 1f7dca26d2d328c3dbb9b6fe3b15ec3cda08ffe2288e47b73d617454b256f959 (MIT) | — |
| node_modules/@one-ini/wasm | 0.2.1 | yes | 40242 | MIT | LICENSE 8bff7c96e66561af0ccdbe3033c748684713aaff2daba7149f2feda334fee6de (MIT) | — |
| node_modules/@oxc-project/types | 0.160.0 | yes | 7643 | MIT | LICENSE 95ced5ecf1133fbf41d409b5555c86c344f83f3b019926057ddbc07cfdcc27b3 (MIT) | — |
| node_modules/@playwright/test | 1.65.2 | yes | 8742 | Apache-2.0 | LICENSE 45873d00a0dd243596deb4aa23b2493b3d1f0671921bf2538ea431d7380220eb (Apache-2.0); NOTICE 6d602191187b35b9b01d2cffa01c8469c2c8d9de8a96f1bf868e0f264f51c81d () | — |
| node_modules/@rolldown/binding-android-arm-eabi | 1.3.4 | yes | 7807514 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-android-arm64 | 1.3.4 | yes | 8909795 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-darwin-arm64 | 1.3.4 | yes | 8585628 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-darwin-x64 | 1.3.4 | yes | 9026502 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-freebsd-x64 | 1.3.4 | yes | 9401089 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-arm-gnueabihf | 1.3.4 | yes | 8670265 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-arm64-gnu | 1.3.4 | yes | 8917053 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-arm64-musl | 1.3.4 | yes | 8926463 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-ppc64-gnu | 1.3.4 | yes | 10399109 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-s390x-gnu | 1.3.4 | yes | 9675473 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-x64-gnu | 1.3.4 | yes | 9446400 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-linux-x64-musl | 1.3.4 | yes | 9419196 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-openharmony-arm64 | 1.3.4 | yes | 8802383 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-wasm32-wasi | 1.3.4 | yes | 4846383 | MIT | LICENSE 23ecfff35a5a2e80d92142f75228912c3b1abc4b5a8337a821ff4397e2f9f734 (MIT) | — |
| node_modules/@rolldown/binding-win32-arm64-msvc | 1.3.4 | yes | 9059526 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/binding-win32-x64-msvc | 1.3.4 | yes | 9537070 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/@rolldown/pluginutils | 1.1.1 | yes | 6884 | MIT | LICENSE e1919b3b98b8bf6c1b99fcc60a0ed46027c97ac947432e1278446c9606f50161 (MIT) | — |
| node_modules/@types/chai | 5.2.3 | yes | 9924 | MIT | LICENSE c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383 (MIT) | — |
| node_modules/@types/deep-eql | 4.0.2 | yes | 2014 | MIT | LICENSE c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383 (MIT) | — |
| node_modules/@types/esrecurse | 4.3.1 | yes | 2028 | MIT | LICENSE c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383 (MIT) | — |
| node_modules/@types/estree | 1.0.11 | yes | 5988 | MIT | LICENSE c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383 (MIT) | — |
| node_modules/@types/json-schema | 7.0.15 | yes | 6145 | MIT | LICENSE c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383 (MIT) | — |
| node_modules/@types/node | 24.19.4 | yes | 475096 | MIT | LICENSE c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383 (MIT) | — |
| node_modules/@typescript-eslint/eslint-plugin | 8.74.0 | yes | 356149 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@typescript-eslint/eslint-plugin/node_modules/ignore | 7.0.17 | yes | 43971 | MIT | LICENSE-MIT 9c94db23dc4b1e9aaee5d195668b916afc71efed54af226b66cf0ccc4389c1c0 (MIT) | — |
| node_modules/@typescript-eslint/parser | 8.74.0 | yes | 5381 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@typescript-eslint/project-service | 8.74.0 | yes | 5651 | MIT | LICENSE 053a75a14b7508a897466b65e12797201a06b0e9b5066d1223da72cac99601b5 (MIT) | — |
| node_modules/@typescript-eslint/scope-manager | 8.74.0 | yes | 67446 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@typescript-eslint/tsconfig-utils | 8.74.0 | yes | 3684 | MIT | LICENSE 053a75a14b7508a897466b65e12797201a06b0e9b5066d1223da72cac99601b5 (MIT) | — |
| node_modules/@typescript-eslint/type-utils | 8.74.0 | yes | 19852 | MIT | LICENSE f3c51ace7f159b21566d72535e84ff354505ae7ffdca835dac81fcdafbf9e879 (MIT) | — |
| node_modules/@typescript-eslint/types | 8.74.0 | yes | 20839 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@typescript-eslint/typescript-estree | 8.74.0 | yes | 102438 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@typescript-eslint/utils | 8.74.0 | yes | 44689 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@typescript-eslint/visitor-keys | 8.74.0 | yes | 4309 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/@vitejs/plugin-vue | 6.1.1 | yes | 24522 | MIT | LICENSE 29b68325fe026047d13e187b44c33b2acacf7dc647dec4583702e59f235e13b5 (MIT) | — |
| node_modules/@vitest/mocker | 5.1.0 | yes | 61496 | MIT | LICENSE 04575fc5bfae19a9b63100f8691f901a2e15a399011ac02db435a9ef27295551 (MIT) | — |
| node_modules/@vitest/mocker/node_modules/estree-walker | 3.0.3 | yes | 3965 | MIT | LICENSE 8a6dcbabe7179f9c8489c08a7d874d0f1e093ae7449e03756ccf87cb9d0e296e (MIT) | — |
| node_modules/@vitest/spy | 5.1.0 | yes | 10766 | MIT | LICENSE 04575fc5bfae19a9b63100f8691f901a2e15a399011ac02db435a9ef27295551 (MIT) | — |
| node_modules/@volar/language-core | 2.4.32 | yes | 7783 | MIT | LICENSE a56351045b45475385a9479d7310208ff0be9489babdb4e635fcea5d7dc1fb02 (MIT) | — |
| node_modules/@volar/language-service | 2.4.32 | yes | 33595 | MIT | LICENSE a56351045b45475385a9479d7310208ff0be9489babdb4e635fcea5d7dc1fb02 (MIT) | — |
| node_modules/@volar/source-map | 2.4.32 | yes | 4333 | MIT | LICENSE a56351045b45475385a9479d7310208ff0be9489babdb4e635fcea5d7dc1fb02 (MIT) | — |
| node_modules/@volar/typescript | 2.4.32 | yes | 49804 | MIT | LICENSE a56351045b45475385a9479d7310208ff0be9489babdb4e635fcea5d7dc1fb02 (MIT) | — |
| node_modules/@vue/compiler-core | 3.5.47 | no | 145563 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/compiler-dom | 3.5.47 | no | 168579 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/compiler-sfc | 3.5.47 | no | 612105 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/compiler-sfc/node_modules/magic-string | 0.30.21 | no | 89981 | MIT | LICENSE 1cbe51b907662f6cb1492b16c359384a595180bf0e4d101603ed525e75c4e484 (MIT) | — |
| node_modules/@vue/compiler-ssr | 3.5.47 | no | 11764 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/language-core | 3.4.0 | yes | 99092 | MIT | LICENSE a56351045b45475385a9479d7310208ff0be9489babdb4e635fcea5d7dc1fb02 (MIT) | — |
| node_modules/@vue/reactivity | 3.5.47 | no | 85524 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/runtime-core | 3.5.47 | no | 201341 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/runtime-dom | 3.5.47 | no | 347260 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/server-renderer | 3.5.47 | no | 110215 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/shared | 3.5.47 | no | 16412 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/@vue/test-utils | 2.6.0 | yes | 305173 | MIT | LICENSE fcb656436f40daac58b400b26ce8bcc7b4ece41ea39267ac8eef74126e57ff02 (MIT) | — |
| node_modules/abbrev | 5.0.0 | yes | 2496 | ISC | LICENSE 9e0d5c7989f7e9f07d7c4b158aceff270f235eb7464ace41c5e7b200834a43e0 (MIT, ISC) | — |
| node_modules/acorn | 8.19.0 | yes | 134282 | MIT | LICENSE 76a876cf886ff9be2a8b5e2e86514fed06223c8c9f0c1e9ee9606e93841e00b7 (MIT) | {"prepare":"cd ..; npm run build:main"} |
| node_modules/acorn-jsx | 5.3.2 | yes | 7635 | MIT | LICENSE cfa72b62b9ae173078823a3796b25c027a9071046a263beddf966df67018ce06 (MIT) | — |
| node_modules/ajv | 6.15.0 | yes | 202724 | MIT | LICENSE e85e131fa4ed25538ff1f4962ced1fb6f68b079bd9164a790597a0f30b8fd030 (MIT) | {"prepublish":"npm run build && npm run bundle"} |
| node_modules/alien-signals | 3.2.1 | yes | 8546 | MIT | LICENSE 75863f712f8f0603b0dba33edf4b725bab80fc858a51756e5905a3c4c8087169 (MIT) | — |
| node_modules/assertion-error | 2.0.1 | yes | 2472 | MIT | LICENSE 2130216d5ab4c02134f8247f32999feda0abe1eaf028218baeac445c19ce4cea (MIT) | — |
| node_modules/balanced-match | 4.0.4 | yes | 4199 | MIT | LICENSE.md d408f38ffa3355c5faec517153295338892eb0f1ea43f57874bb23c6075979b5 (MIT) | {"prepare":"tshy"} |
| node_modules/bcp-47 | 2.1.2 | yes | 9774 | MIT | license dd1081884a92952802f4803110a6bb543acea9a814c786d58605b4c1219b5ebb (MIT) | — |
| node_modules/bcp-47-match | 2.0.3 | yes | 5846 | MIT | license 3deefaee9d13b2f578671d459a89f2fc3dbe3a12cddf88984517a858e4ee6f76 (MIT) | — |
| node_modules/boolbase | 1.0.0 | yes | 851 | ISC | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/brace-expansion | 5.1.4 | yes | 37087 | MIT | LICENSE 9c63a23124d68cd30cd316a94a1a0bca34f032786df6df69fc4b5f136bac8d2e (MIT) | {"prepare":"tshy"} |
| node_modules/cacheable | 2.5.0 | yes | 50255 | MIT | LICENSE 465e8da349d50d8512e4a0e9b26d2bee50392c394f17edaa3be6e0df7c2b27ad (MIT) | — |
| node_modules/chai | 6.3.0 | yes | 30712 | MIT | LICENSE b181da80336ff9dd1043fc8be1a764d7382363433319aa872e4d2cb5ce2a3066 (MIT) | — |
| node_modules/commander | 14.0.3 | yes | 53293 | MIT | LICENSE 04512a63dce4d2d506ad612dc0bd7681ccf6e3655f7b6eaef7dfac8323d1ec0b (MIT) | — |
| node_modules/config-chain | 1.1.13 | yes | 5985 | {"type":"MIT","url":"https://raw.githubusercontent.com/dominictarr/config-chain/master/LICENCE"} | LICENCE 8937affb1fac84258c98aa2351eb161405999975b602140c43bcbac23b22f1e9 (MIT) | — |
| node_modules/cross-spawn | 7.1.2 | yes | 8790 | MIT | LICENSE aaa78451b6fecd1b9c4594c796c133c0e90cad100372ff8bc6de615e9ef9adf1 (MIT) | {"prepare":"husky"} |
| node_modules/csstype | 3.2.4 | no | 146990 | MIT | LICENSE 11d55bd4541c75ee7879547ac49089c489163dae49551389713c3d026cab383e (MIT) | {"prepublish":"npm install --no-save --prefix __tests__ && npm install --no-save --prefix __tests__/__fixtures__"} |
| node_modules/data-urls | 8.0.0 | yes | 3732 | MIT | LICENSE.txt 528eec83cb836a0adda9f8fc3d6a2a70a710d6cc0be9a155f92212c8df28acfa (MIT) | — |
| node_modules/debug | 4.4.3 | yes | 13449 | MIT | LICENSE 3a61c6c96caf5c1d9b623fb9b04c822b783dfcb78aa7e49c76a3f643e6ed7f95 (MIT) | — |
| node_modules/decimal.js | 10.6.0 | yes | 69924 | MIT | LICENCE.md 3108b546bcff5d346923a82f48b2d252ca722f9088076db6d145f6b67757ad6c (MIT) | — |
| node_modules/deep-is | 0.1.4 | yes | 3400 | MIT | LICENSE f2042f3634c4136d06b5139c9c6aefb81a3a462b514548bc1845953233dfba98 (MIT) | — |
| node_modules/detect-libc | 2.1.2 | yes | 7776 | Apache-2.0 | LICENSE b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1 (Apache-2.0) | — |
| node_modules/editorconfig | 3.0.2 | yes | 12907 | MIT | LICENSE bc6944d7fe185cc5185998482def16aeaa83f96405599bfd388a5611718139a5 (MIT) | — |
| node_modules/editorconfig/node_modules/minimatch | 10.2.6 | yes | 117068 | BlueOak-1.0.0 | LICENSE.md 2c7c5d22ed5a8ee968c64757710979afcd77438c48b4a265b94e615babd8a901 (BlueOak-1.0.0) | {"prepare":"tshy"} |
| node_modules/entities | 7.0.1 | no | 113587 | BSD-2-Clause | LICENSE cb992345949ccd6e8394b2cd6c465f7b897c864f845937dbf64e8997f389e164 (BSD) | — |
| node_modules/es-module-lexer | 2.3.2 | yes | 59919 | MIT | LICENSE 8a4b6c44eebfb026d23719a348145a661a555568dbfdc11618ff2d0dd9306b00 (MIT) | — |
| node_modules/escape-string-regexp | 4.0.0 | yes | 2017 | MIT | license 5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3 (MIT) | — |
| node_modules/eslint | 10.16.0 | yes | 633726 | MIT | LICENSE 3b6be04f862a077a4b97929dbf247299360824d9365f8603c263769303ace18c (MIT) | — |
| node_modules/eslint-config-prettier | 10.1.9 | yes | 15319 | MIT | LICENSE 607754a0e9fd71662876ce4f41b9a2519b4fd83c7524f60834405ed74f390fce (MIT) | — |
| node_modules/eslint-plugin-vue | 10.13.0 | yes | 242567 | MIT | LICENSE dbbf03317f0101fed5643cd87ca80fb769e358fa4f428445bf2315deeb23a154 (MIT) | — |
| node_modules/eslint-scope | 9.1.2 | yes | 36931 | BSD-2-Clause | LICENSE d3a724e2ed749f172ff70b62a1d0631b7d4b0ea273782365a3464d4e2d6b6dbd (BSD) | — |
| node_modules/eslint-visitor-keys | 5.0.1 | yes | 8751 | Apache-2.0 | LICENSE d8bf34ff6d190640a01e7704ad78253fc181bc128949d71273fbbaa12f33c0b4 (Apache-2.0) | — |
| node_modules/espree | 11.2.0 | yes | 24865 | BSD-2-Clause | LICENSE 26c95937762a3dc17a3934a0a2773c70259ba4bf28dab713c225e4af8eb9d349 (BSD) | — |
| node_modules/esquery | 1.7.0 | yes | 166185 | BSD-3-Clause | license.txt ac68116ae73740de4190892f334992e449a124600924ec761e64319d3aac9e6e (BSD) | — |
| node_modules/esrecurse | 4.3.0 | yes | 4053 | BSD-2-Clause | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/estraverse | 5.3.0 | yes | 8052 | BSD-2-Clause | LICENSE.BSD 0e74697a68cebdcd61502c30fe80ab7f9e341d995dcd452023654d57133534b1 (BSD) | — |
| node_modules/estree-walker | 2.0.2 | no | 8353 | MIT | LICENSE 8a6dcbabe7179f9c8489c08a7d874d0f1e093ae7449e03756ccf87cb9d0e296e (MIT) | — |
| node_modules/esutils | 2.0.3 | yes | 9542 | BSD-2-Clause | LICENSE.BSD 0e74697a68cebdcd61502c30fe80ab7f9e341d995dcd452023654d57133534b1 (BSD) | — |
| node_modules/expect-type | 1.4.0 | yes | 31799 | Apache-2.0 | LICENSE 7c6cc83c84eaa249a85bf12fe3eedd831bb50c696e8890b5248223ae68c7b408 (Apache-2.0) | — |
| node_modules/fast-check | 4.10.2 | yes | 335400 | MIT | LICENSE b2bd24f5c975f659433271170b17e0a769b12ef8065bbca6dcd5511d57e94ce0 (MIT) | — |
| node_modules/fast-deep-equal | 3.1.3 | yes | 3656 | MIT | LICENSE 7bf9b2de73a6b356761c948d0e9eeb4be6c1270bd04c79cd489c1e400ffdfc1a (MIT) | {"prepublish":"npm run build"} |
| node_modules/fast-json-stable-stringify | 2.1.0 | yes | 6318 | MIT | LICENSE a833d366242c298cf1b10263516572fb8dcbe68eb5072cdcac2b4546e2b4eb36 (MIT) | — |
| node_modules/fast-levenshtein | 2.0.6 | yes | 3699 | MIT | LICENSE.md 942a98cb8846a6354266193f173c1354615827fbb7d67f68399599dff12c4d6a (MIT) | {"prepublish":"npm run build"} |
| node_modules/fdir | 6.5.0 | yes | 9742 | MIT | LICENSE 9a39f2aadab11a3697edd668ff2d8ad885b649737b7ab4d3bf12b34e5ada0c86 (MIT) | — |
| node_modules/file-entry-cache | 11.1.5 | yes | 20125 | MIT | LICENSE 465e8da349d50d8512e4a0e9b26d2bee50392c394f17edaa3be6e0df7c2b27ad (MIT) | — |
| node_modules/find-up | 5.0.0 | yes | 3806 | MIT | license 5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3 (MIT) | — |
| node_modules/flat-cache | 6.1.23 | yes | 12500 | MIT | LICENSE 465e8da349d50d8512e4a0e9b26d2bee50392c394f17edaa3be6e0df7c2b27ad (MIT) | — |
| node_modules/flatted | 3.6.1 | yes | 21066 | ISC | LICENSE 148718606d34f467fd08a2176bb4c1ab275f999576f779368503d8d3e3642861 (ISC) | — |
| node_modules/fsevents | 2.3.3 | yes | 22808 | MIT | LICENSE 2a8a5d6197bb97a018b8a190dd3ed853d750ca87c8e80c17aad41d6c6ff448e1 (MIT) | implicit/lock hasInstallScript |
| node_modules/glob | 13.0.7 | yes | 364666 | BlueOak-1.0.0 | LICENSE.md a49c9ba464796f65b59fca3f1e6ca40912df1e859f575383223f7ec6c5baae09 (BlueOak-1.0.0) | {"prepare":"tshy && bash scripts/build.sh"} |
| node_modules/glob-parent | 6.0.2 | yes | 3449 | ISC | LICENSE fc68eb8f1c8e1d6b8be50f3c177927e24791cae7dc251e6253a012f37926a30c (ISC) | — |
| node_modules/glob/node_modules/minimatch | 10.2.6 | yes | 117068 | BlueOak-1.0.0 | LICENSE.md 2c7c5d22ed5a8ee968c64757710979afcd77438c48b4a265b94e615babd8a901 (BlueOak-1.0.0) | {"prepare":"tshy"} |
| node_modules/hashery | 1.5.1 | yes | 67625 | MIT | LICENSE 2eef776efe4bae7fcd2d8162ecadf2b0873aae20afac343a936ddb0de3d79253 (MIT) | {"prepare":"pnpm build"} |
| node_modules/hookified | 1.15.1 | yes | 32237 | MIT | LICENSE 3902e57e73412bd91ba81a47fa2cef45e1729c152c835114c1692cc5e685ddbe (MIT) | {"prepare":"pnpm build"} |
| node_modules/html-encoding-sniffer | 7.0.0 | yes | 5202 | MIT | LICENSE.txt 528eec83cb836a0adda9f8fc3d6a2a70a710d6cc0be9a155f92212c8df28acfa (MIT) | — |
| node_modules/ignore | 5.3.2 | yes | 15266 | MIT | LICENSE-MIT 9c94db23dc4b1e9aaee5d195668b916afc71efed54af226b66cf0ccc4389c1c0 (MIT) | — |
| node_modules/imurmurhash | 0.1.4 | yes | 4312 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/ini | 1.3.8 | yes | 3998 | ISC | LICENSE 4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b (ISC) | — |
| node_modules/is-alphabetical | 2.0.1 | yes | 3085 | MIT | license ca4662cb5d1b738fbe5350c0d5485ba11773b4b7208974082ae6e129a52d631d (MIT) | — |
| node_modules/is-alphanumerical | 2.0.1 | yes | 3050 | MIT | license ca4662cb5d1b738fbe5350c0d5485ba11773b4b7208974082ae6e129a52d631d (MIT) | — |
| node_modules/is-decimal | 2.0.1 | yes | 3020 | MIT | license ca4662cb5d1b738fbe5350c0d5485ba11773b4b7208974082ae6e129a52d631d (MIT) | — |
| node_modules/is-extglob | 2.1.1 | yes | 2663 | MIT | LICENSE 73b5283588baa142c5baaef5f56d3e8fdea7a30b214e8c5737e87640f882453a (MIT) | — |
| node_modules/is-glob | 4.0.3 | yes | 4255 | MIT | LICENSE 4cd903859549d4b20b571041f96dfae1136ed079c476126268f9d7cc1b611150 (MIT) | — |
| node_modules/is-potential-custom-element-name | 1.0.1 | yes | 1905 | MIT | LICENSE-MIT.txt 483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a (MIT) | — |
| node_modules/isexe | 2.0.0 | yes | 3756 | ISC | LICENSE 4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b (ISC) | — |
| node_modules/js-beautify | 2.0.3 | yes | 196475 | MIT | LICENSE 2829716775dfdac45467d7384d8eb1bcaa1ae186994eedca0f513fb09038c134 (MIT) | — |
| node_modules/js-cookie | 3.0.8 | yes | 8488 | MIT | LICENSE eff040f4184445a6d1f7f76d918101d631402436ff12256b924fb68e4df28a94 (MIT) | — |
| node_modules/jsdom | 31.0.1 | yes | 855496 | MIT | LICENSE.txt 8fbe420fb1fa891873359074f630997002afce10d9ac59028b8b4ed9976d52d7 (MIT) | {"prepare":"wireit"} |
| node_modules/json-schema-traverse | 0.4.1 | yes | 5141 | MIT | LICENSE 7bf9b2de73a6b356761c948d0e9eeb4be6c1270bd04c79cd489c1e400ffdfc1a (MIT) | — |
| node_modules/json-stable-stringify-without-jsonify | 1.0.1 | yes | 4621 | MIT | LICENSE 435a6722c786b0a56fbe7387028f1d9d3f3a2d0fb615bb8fee118727c3f59b7b (MIT) | — |
| node_modules/keyv | 5.6.0 | yes | 25027 | MIT | LICENSE 1f7dca26d2d328c3dbb9b6fe3b15ec3cda08ffe2288e47b73d617454b256f959 (MIT) | — |
| node_modules/levn | 0.4.1 | yes | 7465 | MIT | LICENSE b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c (MIT) | — |
| node_modules/lightningcss | 1.33.0 | yes | 87655 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | {"prepare":"patch-package"} |
| node_modules/lightningcss-android-arm64 | 1.33.0 | yes | 3632951 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-darwin-arm64 | 1.33.0 | yes | 3455710 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-darwin-x64 | 1.33.0 | yes | 3875799 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-freebsd-x64 | 1.33.0 | yes | 3863824 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-linux-arm-gnueabihf | 1.33.0 | yes | 3536007 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-linux-arm64-gnu | 1.33.0 | yes | 3593473 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-linux-arm64-musl | 1.33.0 | yes | 3592480 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-linux-x64-gnu | 1.33.0 | yes | 3855795 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-linux-x64-musl | 1.33.0 | yes | 3853971 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-win32-arm64-msvc | 1.33.0 | yes | 3429085 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/lightningcss-win32-x64-msvc | 1.33.0 | yes | 3706526 | MPL-2.0 | LICENSE 5eba353fe5076ac3432177f8ab1cf75e3afcd0584251e37c3bfead5f447d040e (MPL-2.0) | — |
| node_modules/locate-path | 6.0.0 | yes | 2954 | MIT | license 5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3 (MIT) | — |
| node_modules/lru-cache | 11.5.4 | yes | 802047 | BlueOak-1.0.0 | LICENSE.md 8a1af140fdfbf5afd3df27f7e662f989c5b963a300020dfafce42033cae9e004 (BlueOak-1.0.0) | {"prepare":"tshy && bash scripts/build.sh"} |
| node_modules/magic-string | 1.4.5 | yes | 25636 | MIT | LICENSE 1cbe51b907662f6cb1492b16c359384a595180bf0e4d101603ed525e75c4e484 (MIT) | — |
| node_modules/minimatch | 11.0.11 | yes | 125110 | BlueOak-1.0.0 | LICENSE.md 2c7c5d22ed5a8ee968c64757710979afcd77438c48b4a265b94e615babd8a901 (BlueOak-1.0.0) | {"prepare":"tshy"} |
| node_modules/minipass | 7.1.3 | yes | 83605 | BlueOak-1.0.0 | LICENSE.md 8a1af140fdfbf5afd3df27f7e662f989c5b963a300020dfafce42033cae9e004 (BlueOak-1.0.0) | {"prepare":"tshy"} |
| node_modules/ms | 2.1.3 | yes | 2967 | MIT | license.md 1662fae9b5314d11cf51284e2dcd1f006a354f7343f08712a730fcff9a359801 (MIT) | — |
| node_modules/muggle-string | 0.4.1 | yes | 7359 | MIT | LICENSE df52411dcd3c8f5897bbbec8c94e971519e13e75818c263e9a99a86255dd301b (MIT) | — |
| node_modules/nanoid | 3.3.20 | no | 5721 | MIT | LICENSE da4db1480d9beea3483a2eda5c53b22238d0827d57da162b48f122e04d2d9987 (MIT) | — |
| node_modules/napi-windows-process-start-time | 0.1.0 | yes | 4790 | MIT | LICENSE a5fe7fa0c6e92903feb544166a42404b617dc468301df3c9d722b56ed52bd143 (MIT) | — |
| node_modules/natural-compare | 1.4.0 | yes | 2510 | MIT | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/nopt | 10.0.1 | yes | 9344 | ISC | LICENSE 4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b (ISC) | — |
| node_modules/nth-check | 2.1.1 | yes | 8576 | BSD-2-Clause | LICENSE cb992345949ccd6e8394b2cd6c465f7b897c864f845937dbf64e8997f389e164 (BSD) | {"prepare":"npm run build"} |
| node_modules/obug | 3.0.0 | yes | 9311 | MIT | LICENSE ee48679d379ca6b4493d5e231094d85f818dd9be40b1a4f234fb7ff657ee35d9 (MIT) | — |
| node_modules/optionator | 0.9.4 | yes | 14017 | MIT | LICENSE b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c (MIT) | — |
| node_modules/p-limit | 3.1.0 | yes | 3265 | MIT | license 5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3 (MIT) | — |
| node_modules/p-locate | 5.0.0 | yes | 3151 | MIT | license 5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3 (MIT) | — |
| node_modules/parse5 | 8.1.1 | yes | 69066 | MIT | LICENSE 8c535800331e1e4439835555b3f9edc7fe9dee2fab0d8bbbd5a982e8b8343d4d (MIT) | — |
| node_modules/parse5-parser-stream | 8.1.1 | yes | 3674 | MIT | LICENSE 8c535800331e1e4439835555b3f9edc7fe9dee2fab0d8bbbd5a982e8b8343d4d (MIT) | — |
| node_modules/parse5/node_modules/entities | 9.0.0 | yes | 92324 | BSD-2-Clause | LICENSE cb992345949ccd6e8394b2cd6c465f7b897c864f845937dbf64e8997f389e164 (BSD) | — |
| node_modules/path-browserify | 1.0.1 | yes | 12477 | MIT | LICENSE a22b9d5763f574e5db347c30acc0b33eaf4846767c03d2e27d012e864e79a824 (MIT) | — |
| node_modules/path-exists | 4.0.0 | yes | 2073 | MIT | license 48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0 (MIT) | — |
| node_modules/path-key | 3.1.1 | yes | 2258 | MIT | license 48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0 (MIT) | — |
| node_modules/path-scurry | 2.0.2 | yes | 101468 | BlueOak-1.0.0 | LICENSE.md 8a1af140fdfbf5afd3df27f7e662f989c5b963a300020dfafce42033cae9e004 (BlueOak-1.0.0) | {"prepare":"tshy"} |
| node_modules/picocolors | 1.1.1 | no | 2625 | ISC | LICENSE 6582629e2979466878f6014313dcc2f3756c9616148682227ce3063dde310750 (ISC) | — |
| node_modules/picomatch | 4.0.7 | yes | 24326 | MIT | LICENSE d0cd141b0c322fded5dfad1d4645bb2fedfc05b7321fe1009469638190d59ef9 (MIT) | — |
| node_modules/playwright | 1.65.2 | yes | 909830 | Apache-2.0 | LICENSE 45873d00a0dd243596deb4aa23b2493b3d1f0671921bf2538ea431d7380220eb (Apache-2.0); NOTICE 6d602191187b35b9b01d2cffa01c8469c2c8d9de8a96f1bf868e0f264f51c81d () | — |
| node_modules/playwright-core | 1.65.2 | yes | 3232971 | Apache-2.0 | LICENSE 45873d00a0dd243596deb4aa23b2493b3d1f0671921bf2538ea431d7380220eb (Apache-2.0); NOTICE 6d602191187b35b9b01d2cffa01c8469c2c8d9de8a96f1bf868e0f264f51c81d () | — |
| node_modules/postcss | 8.5.34 | no | 53240 | MIT | LICENSE 5be1f3465bba68a626777f984878814aaf35e7ef8e9fd314d469bcf887050fb8 (MIT) | — |
| node_modules/postcss-selector-parser | 7.2.1 | yes | 57761 | MIT | LICENSE-MIT 2998094b38f7ace25f141fb36f334d8338f65a1812978d618b1161f4d77ae10e (MIT) | {"prepare":"npm run build"} |
| node_modules/prelude-ls | 1.2.1 | yes | 9408 | MIT | LICENSE b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c (MIT) | — |
| node_modules/prettier | 3.10.2 | yes | 3319286 | MIT | LICENSE b0f2417199889f1c0d28ec4e0244eacf1a15de5819d61f641dd7d8f45153ac9c (MIT) | — |
| node_modules/proto-list | 1.2.4 | yes | 2094 | ISC | LICENSE 4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b (ISC) | — |
| node_modules/punycode | 2.3.1 | yes | 7603 | MIT | LICENSE-MIT.txt 483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a (MIT) | — |
| node_modules/pure-rand | 8.4.2 | yes | 15060 | MIT | LICENSE e9d6a94ab01c6c9ab68c099d3ba8dd9f8aca60f2e2250c2302275405fca9e806 (MIT) | — |
| node_modules/qified | 0.10.1 | yes | 21247 | MIT | LICENSE 3902e57e73412bd91ba81a47fa2cef45e1729c152c835114c1692cc5e685ddbe (MIT) | — |
| node_modules/qified/node_modules/hookified | 2.2.0 | yes | 59568 | MIT | LICENSE 3902e57e73412bd91ba81a47fa2cef45e1729c152c835114c1692cc5e685ddbe (MIT) | — |
| node_modules/rolldown | 1.3.4 | yes | 236948 | MIT | LICENSE 23ecfff35a5a2e80d92142f75228912c3b1abc4b5a8337a821ff4397e2f9f734 (MIT) | — |
| node_modules/saxes | 6.0.0 | yes | 35374 | ISC | SUPPLEMENTAL REVIEW REQUIRED | — |
| node_modules/semver | 7.8.6 | yes | 33566 | ISC | LICENSE 4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b (ISC) | — |
| node_modules/shebang-command | 2.0.0 | yes | 1506 | MIT | license 69dee148a2cc470554dfa7142e830662062394d0fe67cddd379aba90dc60d6b3 (MIT) | — |
| node_modules/shebang-regex | 3.0.0 | yes | 1503 | MIT | license 48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0 (MIT) | — |
| node_modules/source-map-js | 1.3.0 | no | 42223 | BSD-3-Clause | LICENSE 6cb0631f71c7749763fd3dd1d5bee52dd1070ec17f2edc1710079ad070bd2fbd (BSD) | — |
| node_modules/std-env | 4.3.0 | yes | 6608 | MIT | LICENCE a6f36438e46fb911859f3b9c4cad045ba64e1af3d8f4512c60258fa2d7552d28 (MIT) | — |
| node_modules/tinybench | 6.2.5 | yes | 27951 | MIT | LICENSE cebc084d54e6dd99e53292ddb4bc1cdb63d9bfcd9ce438fe3aa6eb106d79e2ea (MIT) | — |
| node_modules/tinyexec | 1.5.1 | yes | 9520 | MIT | LICENSE f95f668fe64081ddb4153b322e34fdd719b991285ed08177d5ad7133b7988d92 (MIT) | {"prepare":"npm run build"} |
| node_modules/tinyglobby | 0.2.17 | yes | 7873 | MIT | LICENSE 22c68811e174cbbfb3813d4135918df4f540959c14d872e601d9abe83d3cde8f (MIT) | — |
| node_modules/tldts | 7.6.6 | yes | 752437 | MIT | LICENSE c64182d48160db948b6aa97a984f1a32974ce4d2053900361264cd33853796cb (MIT) | — |
| node_modules/tldts-core | 7.6.6 | yes | 123696 | MIT | LICENSE c64182d48160db948b6aa97a984f1a32974ce4d2053900361264cd33853796cb (MIT) | — |
| node_modules/tough-cookie | 6.1.0 | yes | 163949 | BSD-3-Clause | LICENSE 22ec6791c91ba42c0516a05f4cbdde019aae4687f8a38c5ca7e8a69ee68f851d (BSD) | — |
| node_modules/tr46 | 7.0.0 | yes | 65623 | MIT | LICENSE.md 499d6d466d064e0460427967a344e2a32fcb86ea8c6cd1a285ec4f1fa03fba67 (MIT) | {"prepublish":"node scripts/generateMappingTable.mjs && node scripts/generateRegexes.mjs"} |
| node_modules/ts-api-utils | 2.5.0 | yes | 51162 | MIT | LICENSE.md 76c9d5f5ea942054715c026f33f8717c9e24603196a3737b8899afa216bcbdab (MIT) | {"prepare":"husky"} |
| node_modules/type-check | 0.4.0 | yes | 6779 | MIT | LICENSE b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c (MIT) | — |
| node_modules/typescript | 6.0.3 | no | 4515854 | Apache-2.0 | LICENSE.txt a7d00bfd54525bc694b6e32f64c7ebcf5e6b7ae3657be5cc12767bce74654a47 (Apache-2.0) | — |
| node_modules/typescript-eslint | 8.74.0 | yes | 9386 | MIT | LICENSE 2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0 (MIT) | — |
| node_modules/undici | 8.14.1 | yes | 563578 | MIT | lib/web/fetch/LICENSE a21d6c8d3fc631198b97e57584697f7f9c37805c71c6cf9a12e4442b40394b88 (MIT); LICENSE a6db8096b2707bc0102d256917d4d33f298ba36d8c3f25de067a2b5bb379db27 (MIT); lib/milo/LICENSE.md ca5cc852fbcbe4598fe1f8b04c103c8073a64fa9cbb14b358bfdd87232ae8bd9 (ISC) | {"prepare":"husky && node ./scripts/platform-shell.js"} |
| node_modules/undici-types | 7.24.6 | yes | 28510 | MIT | LICENSE a6db8096b2707bc0102d256917d4d33f298ba36d8c3f25de067a2b5bb379db27 (MIT) | — |
| node_modules/uri-js | 4.4.1 | yes | 132003 | BSD-2-Clause | LICENSE 0af366eff4c01ec147c9c61ea9e8ffad64a4294754c9d79355f3fd1b97cb2fb9 (BSD) | — |
| node_modules/util-deprecate | 1.0.2 | yes | 2246 | MIT | LICENSE 0154425673db15cdfa80ecba2c9b1f1a867f7197a006764712849bfc3a93cbb7 (MIT) | — |
| node_modules/vite | 8.4.1 | yes | 640683 | MIT | LICENSE.md 08e33b877348f46a921426e3defcc97d010e720a20e21ebf008ce5d655d1e7aa (MIT, Apache-2.0, ISC, BSD) | — |
| node_modules/vitest | 5.1.0 | yes | 727875 | MIT | LICENSE.md 7f3ddf93a2280ef07bddd352939f5a09d345e1ffe619c518c010021344f22312 (MIT, ISC, BSD) | — |
| node_modules/vscode-jsonrpc | 10.0.2 | yes | 38193 | MIT | License.txt ec9ee83580841e8eb687aca9867f221503809ba6426c7f876ede17d91b9fcfd0 (MIT) | — |
| node_modules/vscode-languageserver-protocol | 3.18.7 | yes | 64372 | MIT | License.txt ec9ee83580841e8eb687aca9867f221503809ba6426c7f876ede17d91b9fcfd0 (MIT) | — |
| node_modules/vscode-languageserver-textdocument | 1.0.16 | yes | 8576 | MIT | License.txt ec9ee83580841e8eb687aca9867f221503809ba6426c7f876ede17d91b9fcfd0 (MIT) | — |
| node_modules/vscode-languageserver-types | 3.18.6 | yes | 79488 | MIT | License.txt ec9ee83580841e8eb687aca9867f221503809ba6426c7f876ede17d91b9fcfd0 (MIT) | — |
| node_modules/vscode-uri | 3.2.0 | yes | 59281 | MIT | LICENSE.md c669138cb1eb01fbb745e8e460b291e4f2869c14a40061390b6095d845ed4c82 (MIT) | {"prepublish":"npm run pack-production"} |
| node_modules/vue | 3.5.47 | no | 698663 | MIT | LICENSE 1bb85cc9b13b81ef41c81c51866172fc345e0503c86726a6755b796590b70175 (MIT) | — |
| node_modules/vue-component-type-helpers | 3.4.1 | yes | 2160 | MIT | LICENSE ac07310d94980d9819cf2c28b3a2f63d11db283f48f02f67208b549f44860ac0 (MIT) | — |
| node_modules/vue-eslint-parser | 10.4.2 | yes | 219385 | MIT | LICENSE fb58f56a8dab39ce70d61c7ff0179549bdd292cf3b4c564259feb30609cc670d (MIT) | — |
| node_modules/vue-tsc | 3.4.0 | yes | 3782 | MIT | LICENSE a56351045b45475385a9479d7310208ff0be9489babdb4e635fcea5d7dc1fb02 (MIT) | — |
| node_modules/w3c-xmlserializer | 6.0.0 | yes | 5340 | MIT | LICENSE.md ab654de803cdaa9e2819ab2e934bdf7f757e308649ec231d78e80e92425cdc34 (MIT) | — |
| node_modules/webidl-conversions | 8.0.1 | yes | 7326 | BSD-2-Clause | LICENSE.md a889cc4dbee2ae172c179856b25d75b0b7a5a136e1b97109b9b590b2ff1a879c (BSD) | — |
| node_modules/whatwg-mimetype | 5.0.0 | yes | 10895 | MIT | LICENSE.txt 528eec83cb836a0adda9f8fc3d6a2a70a710d6cc0be9a155f92212c8df28acfa (MIT) | — |
| node_modules/whatwg-url | 17.3.0 | yes | 24818 | MIT | LICENSE.txt db480f236292a093e77a83c35431a8496624e1e664a3547768a9ce2bdde39877 (MIT) | {"prepare":"node scripts/transform.js"} |
| node_modules/which | 2.0.2 | yes | 4496 | ISC | LICENSE 4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b (ISC) | {"prepublish":"npm run changelog"} |
| node_modules/why-is-node-running | 3.2.1 | yes | 3722 | MIT | LICENSE 6a134e51aa31496c15a741592fc5d782b2dbf8d8b6b8524e15c8520ae0cd6374 (MIT) | — |
| node_modules/word-wrap | 1.2.5 | yes | 4409 | MIT | LICENSE 73b5283588baa142c5baaef5f56d3e8fdea7a30b214e8c5737e87640f882453a (MIT) | — |
| node_modules/xml-name-validator | 5.0.0 | yes | 4678 | Apache-2.0 | LICENSE.txt a6cba85bc92e0cff7a450b1d873c0eaa2e9fc96bf472df0247a26bec77bf3ff9 (Apache-2.0) | — |
| node_modules/xmlchars | 2.2.0 | yes | 11752 | MIT | LICENSE 45d196313c2647d313cc65ca9b093d2d6974b64d35ee7346f2c60c9d518dff2c (MIT) | — |
| node_modules/yocto-queue | 0.1.0 | yes | 2765 | MIT | license 5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3 (MIT) | — |

## 3. Advisory triage (actual original lock)

Full audit exit 1, five moderate affected package entries, zero high/critical/low. Production-only audit exit 0, zero reported vulnerabilities. All six affected lock paths are dev-only (`@vue/test-utils@2.6.0`, `js-beautify@2.0.3`, `editorconfig@3.0.2`, `glob@13.0.7`, two nested `minimatch@10.2.6`). Four actual advisories:
- [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), glob; ignore-pattern brace expansion limit.
- [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), glob; absolute ignore handling.
- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), minimatch; pattern amplification.
- [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4), minimatch; escape matching.

The path is Vue Test Utils -> js-beautify -> editorconfig/glob -> minimatch. Direct Vue Test Utils is development-only; no user-controlled input path authorized. This reduces exposure but does not close security findings. npm proposes VTU 2.4.11; its declared js-beautify ^1.14.9 differs from current ^2.0.0. Patched glob 14.0.6 and minimatch 11.0.11 exist per registry but violate some current consumer ranges; no blanket override or automatic downgrade. Evaluate in disposable lock resolution, no scripts, and retain actual audit before selecting an alternative. No npm audit fix --force.

## 4. Pending

Supplemental evidence for 15 same-version Rolldown native bindings and six other dev packages; review declared license/source headers and notices, no redistribution of tools. Second independent clean install of exact saved candidate and native smoke after review. If the manifest changes, generate and requalify new lock (including two clean installs); original evidence remains historical. F02, FT-A02 and FT-A03 remain open.
