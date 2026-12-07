# F04 — Architecture Boundary Checker qualification

Date: 2026-12-07. Stage9 / IT00 / M00. WP-FOUND-BOUNDARY-CHECKER.
Disposition: **DONE in Foundation fixture scope; production qualification remains open.**
Sources: [F03](07-type-context-qualification.md), [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [6.3](../../stages/06-architecture/03-module-and-dependency-architecture.md), [7.50](../../stages/07-networking/50-complete-networking-project-structure.md).

## 1. Evidence and scope

Baseline main 13b20866620bac1b2f43cafec97b8751bcaf2128. Exact qualified source commit 5c85bad4e8b6256e696260710439cf25cbfb28ab; temporary workflow commit 6f0a3114d0f69263fc8e42a04af076ea5f9af3e4. [Final run 47916997646](https://github.com/djakuzi/build-and-break/actions/runs/47916997646), job 146969487838, SUCCESS. Ubuntu24.04, Node24.23.0, npm11.21.3, TypeScript6.0.3. F02 lock SHA-256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83 verified; npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund installed 203 packages. Syntax checks, 7 fixture scripts, manifest/lock/npmrc SHA checks and tracked git diff passed. No additional dependencies. Hosted runner is the recorded process exception; temporary workflows remain outside main.

| Suite | Passed / total |
| --- | ---: |
| POLICY | 60/60 |
| TS | 44/44 |
| SFC | 35/35 |
| GRAPH | 25/25 |
| DECL | 43/43 |
| CROSS | 15/15 |
| GATE | 36/36 |
| Total | 258/258 |

Integrated positive fixture: 6 source files, 4 runtime project edges, 5 type-inclusive edges, zero cycles/closure violations, 5 actual project-target resolver comparisons, 2 visible Vue external declaration edges (not runtime package entrypoint equivalence). Engine compiler inputs 59, Game 61; zero issues and blockers. The separate declaration baseline uses 59/60 inputs. Empty tree returns NOT_RUN; missing resolver BLOCKED; fixture negative controls FAIL. No actual production roots exist in main at this stage.

## 2. History and corrective decisions

| Run | Result | Evidence |
| --- | --- | --- |
| [47912627962](https://github.com/djakuzi/build-and-break/actions/runs/47912627962) | PASS | 60 owner policy cases |
| [47913291540](https://github.com/djakuzi/build-and-break/actions/runs/47913291540) | PASS | 100 cumulative |
| [47913822067](https://github.com/djakuzi/build-and-break/actions/runs/47913822067) | FAIL | 132/135; SFC external script fixture violated component ownership |
| [47914297084](https://github.com/djakuzi/build-and-break/actions/runs/47914297084) | PASS | 160/160; fixture moved inside own component; graph suite |
| [47914918291](https://github.com/djakuzi/build-and-break/actions/runs/47914918291) | FAIL | 196/199; positive declaration controls failed |
| [47915277920](https://github.com/djakuzi/build-and-break/actions/runs/47915277920) | FAIL | exact two built-in decorators declarations identified |
| [47915545134](https://github.com/djakuzi/build-and-break/actions/runs/47915545134) | PASS | 203/203; exact standard-library exception and filename spoof control |
| [47916005342](https://github.com/djakuzi/build-and-break/actions/runs/47916005342) | PASS | 218/218; actual isolated Vite/Vitest resolvers |
| [47916573745](https://github.com/djakuzi/build-and-break/actions/runs/47916573745) | PASS | 254/254; integrated gate |
| [47916997646](https://github.com/djakuzi/build-and-break/actions/runs/47916997646) | PASS | 258/258; debug inventory, own public barrel, standalone styles, ancestor symlink controls |

Default deny for unsupported mechanisms, exact public aliases, direct and transitive paths separated from permission, no new package. Runtime/type-inclusive SCC via iterative Kosaraju. Strict headless TypeScript Program and foreign export alias origin checks. Two built-in decorator declarations allowed by exact canonical compiler-directory name, not decorator syntax. Conservative standard global Date/Math rules; local symbols differentiated. Client -> Engine remains forbidden even with three matching resolvers.

## 3. Acceptance boundaries

| Assertion | Disposition |
| --- | --- |
| FT-A05 | PASS on F03/F04 fixtures: actual headless declaration closure, ambient and global negative controls |
| FT-A06 | PASS on fixtures: resolved forbidden owner/public/bare/relative edges; unknown paths fail |
| FT-A07 | PASS on fixtures: static/type/reexport/dynamic/SFC; glob, style and unsupported constructs denied |
| FT-A08 | PASS on fixtures: runtime/type SCC and foreign public export origins |
| FT-A09 | PASS on isolated candidate configurations: actual Vite client and Vitest SSR resolver; deliberate mismatches and runtime marker |
| FT-A10 | F04-scoped PASS: unused forbidden file, test helper, debug scan, styles, symlink, exact added paths; final F07 diff and actual source verification pending |
| F04 | Foundation fixture deliverable DONE, not an unrestricted production architecture gate |
| M00 / G6 / real runtime | NOT_RUN |

## 4. Explicit limitations and follow-up gates

- F05/F06: adopt and qualify actual Vite/Vitest configs with exact aliases; production and test resolver drift and actual build/test runner remain unqualified. F07: executable root check integration, nonmutating lint/format and final diff/coverage. The current gate is a callable module with explicit environments, not a root npm command or permanent CI.
- CSS/asset imports, external templates, custom blocks, glob patterns, worker loaders and other unsupported mechanisms fail closed in tested paths. Implement reviewed parsers/resolution before introducing such features; do not broaden permissions merely to pass a build. HTML entrypoint and public asset handling are separate F05 checks; no complete CSS/asset dependency graph yet.
- Internal owner/domain/feature capability rules are initial conservative path rules, not complete semantic symbol permissions; review exact internal allowlists and leaf contracts when introducing actual modules. Current foreign symbol checks cover alias origins, not complete public signature provenance or mutable handle semantics. F09/F10 and later owner-specific work must exercise those contracts.
- External runtime package entrypoints and side effects are not proven by TS declaration resolution. External edges are reported separately. F02 admitted Vue only as runtime; no headless third-party declaration closure allowed yet. Future dependency-specific review mandatory before admission.
- Static checks are not a security sandbox or a proof of deterministic execution. Unknown AST forms, alternate loader mechanisms, policy omissions and test-directory classification must be reassessed against actual source; no claim of exhaustive bypass resistance. Actual runtime, browser, native libraries and network lifecycle untested. No source risks closed by this fixture evidence.
- Stage9 F04 accepts tooling at fixture tier, not all future architecture invariants. F05 next, F06 uses qualified checker, F07 must verify integration. Nominal baseline F04 8 RP; Stage9 4/7 and 20/31 RP accepted at this tier.

## 5. Qualified file identities

| Path | Git blob SHA |
| --- | --- |
| tests/architecture/boundary-cross-resolver.fixtures.mjs | b7a921420d7fd12f914a6f5f65aa04c876d08011 |
| tests/architecture/boundary-cross-resolver.mjs | 17ab58a086e9dbd48b6a027612fca3123d15b725 |
| tests/architecture/boundary-declarations.fixtures.mjs | dfb0bf669a85fc11338a2240d7b50e9414fe5a9a |
| tests/architecture/boundary-declarations.mjs | 3eb2ee2e61e826946c645bb2b5af3a41a53d6490 |
| tests/architecture/boundary-gate.fixtures.mjs | 5e8103bb04af8811f1e669930f227c81b24c02f0 |
| tests/architecture/boundary-gate.mjs | e0de57548205e8328c62315329977efcd0657309 |
| tests/architecture/boundary-graph.fixtures.mjs | c4e3a4997f9792c4819a0ed905e81a5d4eb08218 |
| tests/architecture/boundary-graph.mjs | cd48d7fdd9288a36baf1ff14588b58a3c263f48d |
| tests/architecture/boundary-policy.fixtures.mjs | 059a5562a95a17f611d82329f0a44745da768a51 |
| tests/architecture/boundary-policy.mjs | d450aee4d4c2fe5a0fc64d1bb18584987b34e696 |
| tests/architecture/boundary-resolver.fixtures.mjs | 79e0a0ff08ee354eb2205cbf8d5949c979a7852a |
| tests/architecture/boundary-resolver.mjs | d4e6588723c6cdb7c0e7325e0182659b7724a088 |
| tests/architecture/boundary-sfc.fixtures.mjs | 30259f8143f156e49eab4d185b0a567658c608ed |
| tests/architecture/boundary-sfc.mjs | 293b4255b6cec742ef7f623af7a0a493e6dfc70b |
| tests/architecture/boundary-ts-ast.mjs | 8237f22798036a7791dfdef8044857b1e2ce17e3 |

## 6. Actual fixture results (runner output)

Expected and actual values below are taken from the final successful run, not reconstructed predictions.

| Suite | ID | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| POLICY | game-engine-public | "ALLOW" | "ALLOW" | PASS |
| POLICY | game-engine-type | "ALLOW" | "ALLOW" | PASS |
| POLICY | game-engine-relative | "PUBLIC_SPECIFIER" | "PUBLIC_SPECIFIER" | PASS |
| POLICY | game-engine-private | "PUBLIC_ENTRY" | "PUBLIC_ENTRY" | PASS |
| POLICY | engine-game | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | game-client | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | bootstrap-game | "ALLOW" | "ALLOW" | PASS |
| POLICY | bootstrap-engine | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | match-game | "ALLOW" | "ALLOW" | PASS |
| POLICY | presentation-game-type | "ALLOW" | "ALLOW" | PASS |
| POLICY | presentation-game-runtime | "GAME_TYPE_ONLY" | "GAME_TYPE_ONLY" | PASS |
| POLICY | app-feature-game-type | "ALLOW" | "ALLOW" | PASS |
| POLICY | app-feature-game-runtime | "GAME_TYPE_ONLY" | "GAME_TYPE_ONLY" | PASS |
| POLICY | app-root-game | "APP_CAPABILITY" | "APP_CAPABILITY" | PASS |
| POLICY | app-shared-game | "APP_CAPABILITY" | "APP_CAPABILITY" | PASS |
| POLICY | app-match-public | "ALLOW" | "ALLOW" | PASS |
| POLICY | app-match-private | "PUBLIC_ENTRY" | "PUBLIC_ENTRY" | PASS |
| POLICY | app-presentation | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | core-app | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | core-config | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | match-assets | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| POLICY | feature-peer | "FEATURE_PEER" | "FEATURE_PEER" | PASS |
| POLICY | feature-local | "ALLOW" | "ALLOW" | PASS |
| POLICY | feature-overlay | "APP_LAYER_EDGE" | "APP_LAYER_EDGE" | PASS |
| POLICY | shared-feature | "APP_LAYER_EDGE" | "APP_LAYER_EDGE" | PASS |
| POLICY | store-ui | "STORE_SHARED_UI" | "STORE_SHARED_UI" | PASS |
| POLICY | store-pure-shared | "ALLOW" | "ALLOW" | PASS |
| POLICY | shared-atoms-peer | "SHARED_COMPONENT_PEER" | "SHARED_COMPONENT_PEER" | PASS |
| POLICY | shared-widget-atom | "ALLOW" | "ALLOW" | PASS |
| POLICY | shared-atom-widget | "SHARED_LAYER_EDGE" | "SHARED_LAYER_EDGE" | PASS |
| POLICY | runtime-tool | "CORE_RUNTIME_TOOL" | "CORE_RUNTIME_TOOL" | PASS |
| POLICY | tool-runtime | "ALLOW" | "ALLOW" | PASS |
| POLICY | tool-peer | "CORE_TOOL_PEER" | "CORE_TOOL_PEER" | PASS |
| POLICY | production-test | "NONPRODUCTION_TARGET" | "NONPRODUCTION_TARGET" | PASS |
| POLICY | production-fixture-in-src | "NONPRODUCTION_TARGET" | "NONPRODUCTION_TARGET" | PASS |
| POLICY | unknown-owner | "UNKNOWN_SOURCE_OWNER" | "UNKNOWN_SOURCE_OWNER" | PASS |
| POLICY | self-edge | "SELF_EDGE" | "SELF_EDGE" | PASS |
| POLICY | traversal-canonical-required | "UNKNOWN_TARGET_OWNER" | "UNKNOWN_TARGET_OWNER" | PASS |
| POLICY | unknown-kind | "UNKNOWN_EDGE_KIND" | "UNKNOWN_EDGE_KIND" | PASS |
| POLICY | vue-app | "ALLOW" | "ALLOW" | PASS |
| POLICY | vue-engine | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| POLICY | vue-match | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| POLICY | node-builtin | "NODE_BUILTIN" | "NODE_BUILTIN" | PASS |
| POLICY | bare-builtin | "NODE_BUILTIN" | "NODE_BUILTIN" | PASS |
| POLICY | unadmitted-package | "PACKAGE_NOT_ADMITTED" | "PACKAGE_NOT_ADMITTED" | PASS |
| POLICY | math-candidate | "ALLOW" | "ALLOW" | PASS |
| POLICY | game-math-direct | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| POLICY | trystero-adapter | "ALLOW" | "ALLOW" | PASS |
| POLICY | trystero-local | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| POLICY | trystero-deep | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| POLICY | test-library | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| POLICY | unknown-external | "UNKNOWN_EXTERNAL" | "UNKNOWN_EXTERNAL" | PASS |
| POLICY | classify:apps/client/src/main.ts | "bootstrap" | "bootstrap" | PASS |
| POLICY | classify:apps/client/src/App.vue | "app" | "app" | PASS |
| POLICY | classify:engine/src/index.ts | "engine" | "engine" | PASS |
| POLICY | classify:game/src/index.ts | "game" | "game" | PASS |
| POLICY | classify:apps/client/src/assets/x.png | "assets" | "assets" | PASS |
| POLICY | classify:apps/client/src/unexpected/x.ts | "unknown" | "unknown" | PASS |
| POLICY | classify:engine/src/x.test.ts | "nonproduction" | "nonproduction" | PASS |
| POLICY | classify:../engine/src/index.ts | "unknown" | "unknown" | PASS |
| TS | import | [["./x","runtime","import"]] | [["./x","runtime","import"]] | PASS |
| TS | type-import | [["./x","type","import"]] | [["./x","type","import"]] | PASS |
| TS | inline-type-import | [["./x","runtime","import"]] | [["./x","runtime","import"]] | PASS |
| TS | side-effect | [["./x","runtime","import"]] | [["./x","runtime","import"]] | PASS |
| TS | type-export | [["./x","type","reexport"]] | [["./x","type","reexport"]] | PASS |
| TS | value-export | [["./x","runtime","reexport"]] | [["./x","runtime","reexport"]] | PASS |
| TS | type-expression | [["./x","type","import-type-expression"]] | [["./x","type","import-type-expression"]] | PASS |
| TS | dynamic | [["./x","runtime","dynamic-import"]] | [["./x","runtime","dynamic-import"]] | PASS |
| TS | comments | [] | [] | PASS |
| TS | nonliteral | true | true | PASS |
| TS | require | true | true | PASS |
| TS | import-equals | true | true | PASS |
| TS | glob | true | true | PASS |
| TS | wildcard | true | true | PASS |
| TS | reference | true | true | PASS |
| TS | parse-error | true | true | PASS |
| TS | game-engine | "ALLOW" | "ALLOW" | PASS |
| TS | client-game | "ALLOW" | "ALLOW" | PASS |
| TS | client-engine | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| TS | game-private-engine | "PUBLIC_ENTRY" | "PUBLIC_ENTRY" | PASS |
| TS | game-relative-public | "PUBLIC_SPECIFIER" | "PUBLIC_SPECIFIER" | PASS |
| TS | engine-relative-game | "OWNER_EDGE" | "OWNER_EDGE" | PASS |
| TS | engine-local | "ALLOW" | "ALLOW" | PASS |
| TS | client-alias-shared | "ALLOW" | "ALLOW" | PASS |
| TS | vue-client | "ALLOW" | "ALLOW" | PASS |
| TS | vue-engine | "EXTERNAL_OWNER" | "EXTERNAL_OWNER" | PASS |
| TS | test-helper | "NONPRODUCTION_TARGET" | "NONPRODUCTION_TARGET" | PASS |
| TS | node | "NODE_BUILTIN" | "NODE_BUILTIN" | PASS |
| TS | missing | "UNRESOLVED_MODULE" | "UNRESOLVED_MODULE" | PASS |
| TS | deep-alias | "UNRESOLVED_MODULE" | "UNRESOLVED_MODULE" | PASS |
| TS | wrong-case | "UNRESOLVED_MODULE" | "UNRESOLVED_MODULE" | PASS |
| TS | query | "UNSUPPORTED_SPECIFIER" | "UNSUPPORTED_SPECIFIER" | PASS |
| TS | positive-scan-status | "SOURCE_EDGE_SCAN_ONLY" | "SOURCE_EDGE_SCAN_ONLY" | PASS |
| TS | positive-scan-edge-count | 3 | 3 | PASS |
| TS | unused-file-rejected | true | true | PASS |
| TS | debug-source-not-excluded | true | true | PASS |
| TS | own-public-barrel-rejected | true | true | PASS |
| TS | standalone-style-fails-closed | true | true | PASS |
| TS | type-reexport-rejected | true | true | PASS |
| TS | literal-dynamic-rejected | true | true | PASS |
| TS | symlink-rejected | true | true | PASS |
| TS | sfc-template-supported | 0 | 0 | PASS |
| TS | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| TS | ancestor-root-symlink-rejected | true | true | PASS |
| SFC | script | [["./x","runtime","script"]] | [["./x","runtime","script"]] | PASS |
| SFC | script-issues | 0 | 0 | PASS |
| SFC | setup | [["./x","type","script-setup"]] | [["./x","type","script-setup"]] | PASS |
| SFC | setup-issues | 0 | 0 | PASS |
| SFC | both | [["./a","runtime","script"],["./b","runtime","script-setup"]] | [["./a","runtime","script"],["./b","runtime","script-setup"]] | PASS |
| SFC | both-issues | 0 | 0 | PASS |
| SFC | external-script | [["./x.ts","runtime","script"]] | [["./x.ts","runtime","script"]] | PASS |
| SFC | external-script-issues | 0 | 0 | PASS |
| SFC | invalid-sfc | true | true | PASS |
| SFC | js-script | true | true | PASS |
| SFC | setup-src | true | true | PASS |
| SFC | template-src | true | true | PASS |
| SFC | style-src | true | true | PASS |
| SFC | style-inline | true | true | PASS |
| SFC | custom | true | true | PASS |
| SFC | nonliteral | true | true | PASS |
| SFC | glob | true | true | PASS |
| SFC | template-generated-vue | true | true | PASS |
| SFC | template-dynamic | true | true | PASS |
| SFC | computed | true | true | PASS |
| SFC | destructured | true | true | PASS |
| SFC | alias | true | true | PASS |
| SFC | glob-property-alias | true | true | PASS |
| SFC | env-allowed | 0 | 0 | PASS |
| SFC | positive-project | [] | [] | PASS |
| SFC | root-sfc | true | true | PASS |
| SFC | aliased-sfc | true | true | PASS |
| SFC | external-script-edge | true | true | PASS |
| SFC | setup-engine | true | true | PASS |
| SFC | script-engine | true | true | PASS |
| SFC | literal-engine | true | true | PASS |
| SFC | glob-denied | true | true | PASS |
| SFC | missing-sfc | true | true | PASS |
| SFC | external-private | true | true | PASS |
| SFC | recovery | 0 | 0 | PASS |
| GRAPH | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| GRAPH | isolated-vertex | "PROJECT_GRAPH_ONLY" | "PROJECT_GRAPH_ONLY" | PASS |
| GRAPH | dag | 0 | 0 | PASS |
| GRAPH | runtime-scc | 1 | 1 | PASS |
| GRAPH | inclusive-scc | 1 | 1 | PASS |
| GRAPH | witness-closed | true | true | PASS |
| GRAPH | type-cycle-not-runtime | 0 | 0 | PASS |
| GRAPH | type-cycle-inclusive | 1 | 1 | PASS |
| GRAPH | mixed-cycle | 1 | 1 | PASS |
| GRAPH | self-loop | 1 | 1 | PASS |
| GRAPH | unscanned-target | true | true | PASS |
| GRAPH | owner-cycle-without-file-cycle | 1 | 1 | PASS |
| GRAPH | no-file-cycle | 0 | 0 | PASS |
| GRAPH | headless-hidden-type | true | true | PASS |
| GRAPH | headless-hidden-not-runtime | 0 | 0 | PASS |
| GRAPH | core-closure | true | true | PASS |
| GRAPH | shared-closure | true | true | PASS |
| GRAPH | iterative-long-chain | 5000 | 5000 | PASS |
| GRAPH | actual-dag | 0 | 0 | PASS |
| GRAPH | actual-runtime-cycle | true | true | PASS |
| GRAPH | actual-type-cycle | true | true | PASS |
| GRAPH | actual-type-runtime-separate | 0 | 0 | PASS |
| GRAPH | actual-barrel-cycle | true | true | PASS |
| GRAPH | actual-unused-owner-closure | true | true | PASS |
| GRAPH | actual-recovery | 0 | 0 | PASS |
| DECL | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| DECL | one-context-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| DECL | clean-headless | "HEADLESS_DECLARATIONS_ONLY" | "HEADLESS_DECLARATIONS_ONLY" | PASS |
| DECL | public-local-exports | 2 | 2 | PASS |
| DECL | standard-decorators-closure-engine | 59 | 59 | PASS |
| DECL | standard-decorators-closure-game | 60 | 60 | PASS |
| DECL | standard-decorators-no-false-rejection | 0 | 0 | PASS |
| DECL | decorators-filename-spoof | true | true | PASS |
| DECL | engine-dom | true | true | PASS |
| DECL | engine-dom-reject | "FAIL" | "FAIL" | PASS |
| DECL | engine-worker | true | true | PASS |
| DECL | engine-worker-reject | "FAIL" | "FAIL" | PASS |
| DECL | engine-node | true | true | PASS |
| DECL | engine-node-reject | "FAIL" | "FAIL" | PASS |
| DECL | engine-vite | true | true | PASS |
| DECL | engine-vite-reject | "FAIL" | "FAIL" | PASS |
| DECL | engine-vitest | true | true | PASS |
| DECL | engine-vitest-reject | "FAIL" | "FAIL" | PASS |
| DECL | engine-direct-dom | true | true | PASS |
| DECL | engine-augmentation | true | true | PASS |
| DECL | engine-ambient-script | true | true | PASS |
| DECL | engine-outside-include | true | true | PASS |
| DECL | engine-outside-dom | true | true | PASS |
| DECL | game-dom | true | true | PASS |
| DECL | game-dom-reject | "FAIL" | "FAIL" | PASS |
| DECL | game-worker | true | true | PASS |
| DECL | game-worker-reject | "FAIL" | "FAIL" | PASS |
| DECL | game-node | true | true | PASS |
| DECL | game-node-reject | "FAIL" | "FAIL" | PASS |
| DECL | game-vite | true | true | PASS |
| DECL | game-vite-reject | "FAIL" | "FAIL" | PASS |
| DECL | game-vitest | true | true | PASS |
| DECL | game-vitest-reject | "FAIL" | "FAIL" | PASS |
| DECL | game-direct-dom | true | true | PASS |
| DECL | game-augmentation | true | true | PASS |
| DECL | game-ambient-script | true | true | PASS |
| DECL | game-outside-include | true | true | PASS |
| DECL | game-outside-dom | true | true | PASS |
| DECL | vendor-declaration | true | true | PASS |
| DECL | foreign-barrel | true | true | PASS |
| DECL | foreign-type-export | true | true | PASS |
| DECL | foreign-hidden-alias | true | true | PASS |
| DECL | recovery | "HEADLESS_DECLARATIONS_ONLY" | "HEADLESS_DECLARATIONS_ONLY" | PASS |
| CROSS | game-engine | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | PASS |
| CROSS | game-engine-type | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","ALLOW"] | PASS |
| CROSS | bootstrap-game | ["game/src/index.ts","game/src/index.ts","game/src/index.ts","ALLOW"] | ["game/src/index.ts","game/src/index.ts","game/src/index.ts","ALLOW"] | PASS |
| CROSS | local-relative | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","ALLOW"] | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","ALLOW"] | PASS |
| CROSS | client-shared | ["apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","ALLOW"] | ["apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","apps/client/src/app/shared/lib/x.ts","ALLOW"] | PASS |
| CROSS | client-engine-forbidden | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","OWNER_EDGE"] | ["engine/src/index.ts","engine/src/index.ts","engine/src/index.ts","OWNER_EDGE"] | PASS |
| CROSS | game-private-forbidden | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","PUBLIC_ENTRY"] | ["engine/src/internal.ts","engine/src/internal.ts","engine/src/internal.ts","PUBLIC_ENTRY"] | PASS |
| CROSS | bootstrap-sfc | ["apps/client/src/App.vue","apps/client/src/App.vue","apps/client/src/App.vue","ALLOW"] | ["apps/client/src/App.vue","apps/client/src/App.vue","apps/client/src/App.vue","ALLOW"] | PASS |
| CROSS | sfc-alias | ["apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","ALLOW"] | ["apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","apps/client/src/app/shared/components/atoms/X.vue","ALLOW"] | PASS |
| CROSS | vitest-module-runner-marker | "GAME:ENGINE" | "GAME:ENGINE" | PASS |
| CROSS | vite-mismatch | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/alternate.ts","game/src/index.ts"] | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/alternate.ts","game/src/index.ts"] | PASS |
| CROSS | vitest-mismatch | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/index.ts","game/src/alternate.ts"] | ["RESOLVER_MISMATCH","game/src/index.ts","game/src/index.ts","game/src/alternate.ts"] | PASS |
| CROSS | vitest-mismatch-module-runner-marker | "WRONG" | "WRONG" | PASS |
| CROSS | recovery | "ALLOW" | "ALLOW" | PASS |
| CROSS | unsupported-deep-alias | "BASELINE_UNRESOLVED_OR_EXTERNAL" | "BASELINE_UNRESOLVED_OR_EXTERNAL" | PASS |
| GATE | empty-not-green | "NOT_RUN" | "NOT_RUN" | PASS |
| GATE | missing-resolver-blocked | "BLOCKED" | "BLOCKED" | PASS |
| GATE | clean-integrated-status | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| GATE | clean-issues | 0 | 0 | PASS |
| GATE | clean-blockers | 0 | 0 | PASS |
| GATE | every-project-edge-compared | 5 | 5 | PASS |
| GATE | external-edges-visible | 2 | 2 | PASS |
| GATE | unused-forbidden-status | "FAIL" | "FAIL" | PASS |
| GATE | unused-forbidden-code | true | true | PASS |
| GATE | direct-client-engine-status | "FAIL" | "FAIL" | PASS |
| GATE | direct-client-engine-code | true | true | PASS |
| GATE | nonliteral-status | "FAIL" | "FAIL" | PASS |
| GATE | nonliteral-code | true | true | PASS |
| GATE | dom-reference-status | "FAIL" | "FAIL" | PASS |
| GATE | dom-reference-code | true | true | PASS |
| GATE | date-now-status | "FAIL" | "FAIL" | PASS |
| GATE | date-now-code | true | true | PASS |
| GATE | random-status | "FAIL" | "FAIL" | PASS |
| GATE | random-code | true | true | PASS |
| GATE | math-computed-status | "FAIL" | "FAIL" | PASS |
| GATE | math-computed-code | true | true | PASS |
| GATE | math-alias-status | "FAIL" | "FAIL" | PASS |
| GATE | math-alias-code | true | true | PASS |
| GATE | global-this-status | "FAIL" | "FAIL" | PASS |
| GATE | global-this-code | true | true | PASS |
| GATE | type-cycle-status | "FAIL" | "FAIL" | PASS |
| GATE | type-cycle-code | true | true | PASS |
| GATE | unsupported-style-status | "FAIL" | "FAIL" | PASS |
| GATE | unsupported-style-code | true | true | PASS |
| GATE | local-symbol-and-pure-math | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
| GATE | foreign-barrel-integrated | true | true | PASS |
| GATE | test-helper-status | "FAIL" | "FAIL" | PASS |
| GATE | test-helper-code | true | true | PASS |
| GATE | resolver-mismatch-integrated | true | true | PASS |
| GATE | resolver-mismatch-status | "FAIL" | "FAIL" | PASS |
| GATE | recovery | "FOUNDATION_FIXTURE_SCOPE_PASS" | "FOUNDATION_FIXTURE_SCOPE_PASS" | PASS |
