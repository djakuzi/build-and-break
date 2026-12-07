# F03 — Independent TypeScript context qualification

Date: 2026-12-07. Stage9 / IT00 / M00. F03 / WP-FOUND-CONTEXTS.
Disposition: **DONE — FT-A04 PASS; FT-A05 F03-scoped PASS, F04 enforcement pending.**
Sources: [F02](06-dependency-lock-qualification.md), [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [6.2](../../stages/06-architecture/02-repository-and-package-architecture.md), [6.39](../../stages/06-architecture/39-testing-diagnostics-and-verification.md).

## 1. Scope and actual execution

- Accepted dependency baseline 6192b54b0a10dec7aa9f4c473f28506a503a819b, no manifest/lock changes. Temporary branch foundation/f03-contexts, workflow outside main. Ubuntu24.04, Node24.23.0, npm11.21.3; F02 exact lock SHA-256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83 verified before install and unchanged afterward. npm ci with scripts disabled, strict engines and peers passed.
- First [run 47911155770](https://github.com/djakuzi/build-and-break/actions/runs/47911155770), job146948665456, failed Client positive fixture with Game index TS2307 @engine. Engine and Game positive passed; Tools and negative cases not reached.
- Corrective commit 1804a23af98147e60614b3b2fd03790f41cd31a8, rerun [47911552685](https://github.com/djakuzi/build-and-break/actions/runs/47911552685), job 146950074846, workflow 5f58fa54adc29bb670b78914e2529abac2a2ad6e, conclusion success. Actual TS6.0.3 used by tsc and vue-tsc (vue-tsc package pin 3.4.0 from F02). Exact tested checkout 1804a23af98147e60614b3b2fd03790f41cd31a8.
- 47/47 cases passed: 8 positive initial/recovery, 30 expected compiler failures, 2 clean ambient baselines, 6 injected transitive ambient cases, 1 direct import resolution-only probe. Expected diagnostics may be annotated error by Actions, not a workflow failure. Final lock/config unchanged checks and tracked git diff passed.
- No production source roots yet. The runner constructs a disposable synthetic project using the actual six configs and installed compiler binaries with temporary linked node_modules. It cleans its own scratch directory. It does not import game runtime, start a browser, or prove native libraries.
- Exact allowed paths below, plus this evidence doc. No dependency, gameplay, network, permanent workflow, publication or historical stage-doc changes.

## 2. Configuration and resolution decision

Shared strict ES2022 / ESNext / Bundler, noEmit, noUncheckedIndexedAccess, exactOptionalPropertyTypes, useUnknownInCatchVariables, verbatimModuleSyntax, isolatedModules, erasableSyntaxOnly, skipLibCheck=false, explicit types. Headless Engine/Game use ES2022 only, types []; Client ES2022 + DOM/DOM.Iterable, vite/client; Tools ES2022 with explicit node, no DOM lib, config TS/MTS only. No test ambient globals injected. Node-native fixture harness is .mjs, not part of tools TS input. Separate test contexts and native NodeNext configuration only when actually required.

Game resolves exact @engine; Client resolves @game, @/* and **@engine for transitive Game source resolution**. The first run demonstrates why the mapping is required: compiler uses the consuming project's paths for the entire source graph. The direct Client -> Engine probe intentionally compiles; its architectural edge must be rejected by F04. No deep @engine/* or @game/* aliases. Engine/Tools have no cross-owner aliases. This is resolver compatibility, not permission to violate 6.3. Synchronize exact aliases in Vite/Vitest and test cross-resolver agreement in F04/F05/F06. The editor solution tsconfig references four projects; direct per-context -p checks are the evidence, not tsc -b. Empty production roots are not green typecheck; root npm scripts and real production inputs are completed and verified in later Foundation tasks.

## 3. Actual fixture outcomes

| ID | Context | Compiler exit | Diagnostic / oracle | Result |
| --- | --- | --- | --- | --- |
| 1. engine-positive | engine | 0 | Clean compilation | PASS |
| 2. game-positive | game | 0 | Clean compilation | PASS |
| 3. client-positive | client | 0 | Clean compilation | PASS |
| 4. tools-positive | tools | 0 | Clean compilation | PASS |
| 5. engine-type | engine | 2 | engine/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'. | PASS |
| 6. engine-dom | engine | 2 | engine/src/negative.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'. | PASS |
| 7. engine-node | engine | 2 | engine/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig. | PASS |
| 8. engine-worker | engine | 2 | engine/src/negative.ts(1,17): error TS2304: Cannot find name 'DedicatedWorkerGlobalScope'. | PASS |
| 9. engine-test-global | engine | 2 | engine/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig. | PASS |
| 10. engine-strict-index | engine | 2 | engine/src/negative.ts(1,38): error TS2322: Type 'number \| undefined' is not assignable to type 'number'. | PASS |
| 11. engine-exact-optional | engine | 2 | engine/src/negative.ts(1,14): error TS2375: Type '{ a: undefined; }' is not assignable to type '{ a?: number; }' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties. | PASS |
| 12. engine-nonerasable | engine | 2 | engine/src/negative.ts(1,13): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled. | PASS |
| 13. engine-alias-@game | engine | 2 | engine/src/negative.ts(1,24): error TS2307: Cannot find module '@game' or its corresponding type declarations. | PASS |
| 14. engine-alias-@/local | engine | 2 | engine/src/negative.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations. | PASS |
| 15. engine-ambient-baseline | engine | — | No forbidden baseline files | PASS |
| 16. game-type | game | 2 | game/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'. | PASS |
| 17. game-dom | game | 2 | game/src/negative.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'. | PASS |
| 18. game-node | game | 2 | game/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig. | PASS |
| 19. game-worker | game | 2 | game/src/negative.ts(1,17): error TS2304: Cannot find name 'DedicatedWorkerGlobalScope'. | PASS |
| 20. game-test-global | game | 2 | game/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig. | PASS |
| 21. game-strict-index | game | 2 | game/src/negative.ts(1,38): error TS2322: Type 'number \| undefined' is not assignable to type 'number'. | PASS |
| 22. game-exact-optional | game | 2 | game/src/negative.ts(1,14): error TS2375: Type '{ a: undefined; }' is not assignable to type '{ a?: number; }' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties. | PASS |
| 23. game-nonerasable | game | 2 | game/src/negative.ts(1,13): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled. | PASS |
| 24. game-alias-@game | game | 2 | game/src/negative.ts(1,24): error TS2307: Cannot find module '@game' or its corresponding type declarations. | PASS |
| 25. game-alias-@/local | game | 2 | game/src/negative.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations. | PASS |
| 26. game-alias-@engine/internal | game | 2 | game/src/negative.ts(1,24): error TS2307: Cannot find module '@engine/internal' or its corresponding type declarations. | PASS |
| 27. game-ambient-baseline | game | — | No forbidden baseline files | PASS |
| 28. client-ts-type | client | 2 | apps/client/src/negative.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'. | PASS |
| 29. client-sfc-script | client | 2 | apps/client/src/Negative.vue(1,31): error TS2322: Type 'string' is not assignable to type 'number'. | PASS |
| 30. client-sfc-template | client | 2 | apps/client/src/Negative.vue(1,61): error TS2339: Property 'toUpperCase' does not exist on type '1'. | PASS |
| 31. client-node-global | client | 2 | apps/client/src/negative.ts(1,18): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig. | PASS |
| 32. client-test-global | client | 2 | apps/client/src/negative.ts(1,1): error TS2593: Cannot find name 'describe'. Do you need to install type definitions for a test runner? Try `npm i --save-dev @types/jest` or `npm i --save-dev @types/mocha` and then add 'jest' or 'mocha' to the types field in your tsconfig. | PASS |
| 33. client-engine-deep-alias | client | 2 | apps/client/src/negative.ts(1,24): error TS2307: Cannot find module '@engine/internal' or its corresponding type declarations. | PASS |
| 34. client-direct-engine-resolution-only | client | 0 | Resolution succeeds; F04 MUST REJECT edge | PASS |
| 35. tools-type | tools | 2 | negative.config.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'. | PASS |
| 36. tools-dom | tools | 2 | negative.config.ts(1,18): error TS2584: Cannot find name 'document'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'. | PASS |
| 37. tools-client-alias | tools | 2 | negative.config.ts(1,24): error TS2307: Cannot find module '@/local' or its corresponding type declarations. | PASS |
| 38. engine-transitive-dom | engine | — | Detected 1 forbidden declaration file(s), example typescript/lib/lib.dom.d.ts | PASS |
| 39. engine-transitive-node | engine | — | Detected 66 forbidden declaration file(s), example @types/node/compatibility/iterators.d.ts | PASS |
| 40. engine-transitive-worker | engine | — | Detected 1 forbidden declaration file(s), example typescript/lib/lib.webworker.d.ts | PASS |
| 41. game-transitive-dom | game | — | Detected 1 forbidden declaration file(s), example typescript/lib/lib.dom.d.ts | PASS |
| 42. game-transitive-node | game | — | Detected 66 forbidden declaration file(s), example @types/node/compatibility/iterators.d.ts | PASS |
| 43. game-transitive-worker | game | — | Detected 1 forbidden declaration file(s), example typescript/lib/lib.webworker.d.ts | PASS |
| 44. engine-positive | engine | 0 | Clean compilation | PASS |
| 45. game-positive | game | 0 | Clean compilation | PASS |
| 46. client-positive | client | 0 | Clean compilation | PASS |
| 47. tools-positive | tools | 0 | Clean compilation | PASS |

Ambient probes use an external declaration outside context include, imported type-only; all six discovered by actual --listFilesOnly. This is a detector demonstration, not yet production fail-closed enforcement. F04 must reject real forbidden declaration/import closure, including explicit references, type-only paths and direct Client -> Engine. No DOM/Node leakage inferred from empty real sources. Real Engine/Game dependency packages not tested here.

## 4. File identity

| Qualified path | Git blob SHA |
| --- | --- |
| tsconfig.base.json | 4bb2a6e44847edd82dc5b13de9b010c2016d244f |
| tsconfig.json | cb0ec6e65b01af7d2a5eb3768fc40c143786fc50 |
| tsconfig.node.json | 99d31236cef062b330f07ee6bd70b6358d4ec176 |
| engine/tsconfig.json | f73122b158b32f0fec73911d3cf9d8b725363da2 |
| game/tsconfig.json | 56fa16422102196c20075eb7c884ad11cf3a759c |
| apps/client/tsconfig.app.json | 614889f4b14d8f748f2e70f77e45130ac34e49d7 |
| tests/architecture/type-contexts.mjs | 706e321b0e08c5d2768a36510379c725614970fa |

## 5. Acceptance and next task

| Assertion | Disposition |
| --- | --- |
| FT-A04 | PASS — actual valid and invalid TS/SFC fixtures across four contexts |
| FT-A05 | F03-scoped PASS — independent headless lib/types, negative globals, actual transitive declaration detection; F04 production enforcement still NOT_RUN |
| F03 | DONE — scoped context qualification |
| FT-A06–10 | NOT_RUN — F04/F07 |
| Production compile/build/browser/runtime, M00/G6 | NOT_RUN |

ARCH-MDR02, ARCH-RPR03, ARCH-RPR04, ARCH-STYLER04, TS-DTR02, TS-DTR03 remain open. No source risk automatically closed. F04 next, with F05 also eligible per dependency graph; F06 depends on F04. Need actual TS/SFC parser/resolver, owner edge rules, declaration/runtime graph and negative controls. F03 effort baseline 5 RP. Stage9 3/7 accepted, 12/31 RP nominal. Temporary Actions is a recorded process exception; none in main.
