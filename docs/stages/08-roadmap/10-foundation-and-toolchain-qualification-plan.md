# Rivet Paradox — Foundation & Toolchain Qualification Plan

## 8.10 — Foundation & Toolchain Qualification Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 05aabfbf8504e32f7e4d5d97b5bfc2704cd39a4f.  
**Status:** planning only; dependencies not installed, no build or runtime proof.  
**Sources:** [00-project-plan.md](../00-project-plan.md), [05-tech-stack/19-development-toolchain.md](../05-tech-stack/19-development-toolchain.md), [05-tech-stack/20-testing-and-diagnostics.md](../05-tech-stack/20-testing-and-diagnostics.md), [05-tech-stack/21-performance-and-deployment.md](../05-tech-stack/21-performance-and-deployment.md), [05-tech-stack/22-tech-stack-review.md](../05-tech-stack/22-tech-stack-review.md), [06-architecture/02-repository-and-package-architecture.md](../06-architecture/02-repository-and-package-architecture.md), [06-architecture/03-module-and-dependency-architecture.md](../06-architecture/03-module-and-dependency-architecture.md), [06-architecture/38-code-style-and-module-organization.md](../06-architecture/38-code-style-and-module-organization.md), [06-architecture/39-testing-diagnostics-and-verification.md](../06-architecture/39-testing-diagnostics-and-verification.md), [06-architecture/41-complete-project-structure.md](../06-architecture/41-complete-project-structure.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [02-delivery-strategy-and-milestone-model](02-delivery-strategy-and-milestone-model.md), [03-risk-prioritization-and-evidence-model](03-risk-prioritization-and-evidence-model.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md).

## 1. Objective and boundaries

Prepare M00 Stage9 foundation and Q01/G6 qualification path without speculative implementation. Canonical candidate selection is 5.22, package model 6.2, dependency rules 6.3/6.41 and verification algorithm 6.39, networking restrictions 7.52. No external package metadata refresh in this planning substep; versions below are carried documentary candidates, not current availability/compatibility claims or final resolved lock. Stage9 checks exact artifacts and creates minimal authorized bootstrap; Stage10 documents actual commands/guardrails; Stage11 runs real risk-first experiments. Stage14 owns actual CI/CD workflow, Stage15 permissioned release. No CI config, install, code, service setup, deployment, account or Blind mutation at Stage8.

Alternative A: install all conceivable tools and create projected tree; reject speculative scope and unqualified dependencies. B: use latest versions or blindly copy Blind; reject uncontrolled changes and platform assumptions. C: narrow root tooling with pinned candidate manifests, actual negative fixtures, staged evidence; accept. Preserve 22 MVP-S,14 MVP-AC and no mandatory paid/registration infrastructure.

## 2. Decision register

| ID | Decision |
| --- | --- |
| ROAD-FTQ01 | Preserve canonical candidate baseline |
| ROAD-FTQ02 | Root private npm and lock |
| ROAD-FTQ03 | Exact direct and reviewed transitive resolution |
| ROAD-FTQ04 | Package/asset license and script controls |
| ROAD-FTQ05 | Environment-specific strict TypeScript |
| ROAD-FTQ06 | Actual resolver plus negative architecture fixtures |
| ROAD-FTQ07 | Headless source neutrality and independent instances |
| ROAD-FTQ08 | Minimal authorized bootstrap |
| ROAD-FTQ09 | Static project-base build qualification |
| ROAD-FTQ10 | Separate test environments |
| ROAD-FTQ11 | Nonmutating local check contract |
| ROAD-FTQ12 | Evidence status and reproducibility |
| ROAD-FTQ13 | Scoped Q01/G6 handoff |
| ROAD-FTQ14 | Stage9/10/11/14 boundaries |
| ROAD-FTQ15 | Failure and dependency change control |

## 3. Candidate dependency baseline (5.22)

### 3.1 Runtime npm inventory

| Package | Exact candidate | License from 5.22 | Intended owner / qualification |
| --- | --- | --- | --- |
| three | 0.187.0 | MIT | Presentation renderer; not Engine/Game |
| @dimforge/rapier3d-compat | 0.21.0 | Apache-2.0 | Engine Physics; conditional Q02/Q03 |
| bitecs | 0.4.0 | MPL-2.0 | Engine ECS; conditional isolation and lifecycle |
| gl-matrix | 3.4.4 | MIT | Engine Math private |
| vue | 3.5.47 | MIT | Client only |
| reka-ui | 2.12.0 | MIT | Client UI |
| @lucide/vue | 1.88.0 | ISC + applicable MIT | Client icons; exact package/export check |
| pinia | 4.1.0 | MIT | UI state only |
| @vue/devtools-api | 8.2.1 | MIT upstream | Required Pinia peer per 5.22; verify package |
| idb | 8.0.4 | ISC | Core Storage |
| zod | 4.6.7 | MIT | Owner-bound schema validation; not semantic authorization |
| trystero | 0.27.0 | MIT | Core Transport adapter only; conditional Q07/Q08 |
| vue-i18n | 11.4.25 | MIT | Client locale; no Game rules |

13 explicit candidates including required Pinia peer. Not an installed list or blanket requirement to import each package in Stage9. Install/activate only justified dependencies under the canonical plan and reviewed resolution. Conditional Rapier, bitECS, Trystero do not become approved production choices merely through installation or smoke. No competing renderer/physics/ECS/network library by default; no automatic Router, compression, worker, backend, Electron or Docusaurus. Inter4.1 local WOFF2, Blender4.5.17 LTS and glTF Validator (version unresolved) are separate asset/tool inventory, not browser npm runtime packages. Asset provenance independent.

### 3.2 Development inventory

| Tool | Candidate | Qualification |
| --- | --- | --- |
| Node.js | 24.23.0 | Exact candidate runtime; record OS/arch |
| npm | 11.21.3 | Bundled candidate; one root lock |
| typescript | 6.0.3 | Canonical compiler; supersedes TS7 |
| vite | 8.4.1 | Verify engines/native Rolldown/Oxc |
| @vitejs/plugin-vue | 6.1.1 | Verify Vue/compiler peers |
| vue-tsc | 3.4.0 | Real TS and SFC typecheck |
| @types/three | 0.187.0 | Verify declarations against renderer |
| @types/node | 24.x | Exact patch unresolved; tools only |
| eslint | 10.16.0 | Flat root scoped config |
| typescript-eslint | 8.74.0 | Verify parser/compiler compatibility |
| eslint-plugin-vue | 10.13.0 | SFC parser chain |
| prettier | 3.10.2 | Nonmutating check |
| eslint-config-prettier | 10.1.9 | No lint-format conflict |
| vitest | 5.1.0 | Separate test environments |
| @vitest/coverage-v8 | 5.1.0 | Same Vitest version; when required |
| @playwright/test | 1.65.2 | Pinned browser revision and actual execution |
| @vue/test-utils | 2.6.0 | Matching compiler-dom peer |
| jsdom | 31.0.1 | Client component tests, not actual browser |
| fast-check | 4.10.2 | Reproducible seed/path |
| @axe-core/playwright | 4.14.1 | Dev only; license and peer review |

20 rows including Node/npm, 18 npm development package candidates; Node/npm are environment tools, not devDependencies. Resolve actual exact @types/node patch, Vue compiler/VTU peers, vue-eslint-parser, @eslint/js, globals, axe-core and browser binaries where necessary; don't invent patches or silently adopt newest. No extra graph library selected. Actual manifest/lock at Stage9 may differ only via explicit recorded compatibility decision; canonical baseline TS6.0.3 supersedes TS7. Distinguish direct package version, resolved transitive versions, artifact integrity and environment-specific binary. Review actual license file and notice, not only registry SPDX.

## 4. Foundation execution plan

F01–F10 are local planning package IDs, not final WP IDs. Map to Q01/M00/M01/M02 and subsequent checkpoints in 8.24/25/29. Stage9 F01–F07; Stage10 F08; Stage11 F09/F10. No execution authorized by this document alone.

| ID | Stage/milestone | Owner | Hard prerequisites | Output | Exit criterion / evidence | Failure policy |
| --- | --- | --- | --- | --- | --- | --- |
| F01 | 9/M00 | Foundation | — | Inventory and environment manifest | Actual node/npm/git/OS/arch, clean baseline commit, resolved exact candidate manifests and source provenance | Block missing/unsupported candidate; no auto upgrade |
| F02 | 9/M00 | Foundation / license review | F01 | Reviewed dependency resolution + lock | Root private ESM; exact direct versions; engines/peers/transitives/native packages/scripts/license review; one generated lock, clean npm ci twice with unchanged manifest/lock | Hold affected install; reviewed compatible replacement only |
| F03 | 9/M00 | Foundation / Engine / Game | F02 | Context configs and minimal compile fixtures | Direct independent engine/game/client/tools checks with positive and negative sentinel; no ambient pollution | Repair context/peer incompatibility, no blanket skip |
| F04 | 9/M00 | Architecture | F03 | Resolver and boundary checker qualification | Actual TS/SFC resolver with all approved edge categories and negative cases; graph excludes test-to-production imports | Fail closed on unsupported parser/resolution |
| F05 | 9/M00 | Client / Foundation | F03 | Minimal static bootstrap and build artifact | Vite root/base/outDir, synthetic asset and local static prefix tests, no source leak, client entry works | No Pages deploy; fix base/assets/build |
| F06 | 9/M00 | Verification | F03,F04 | Independent test runner smoke | Unit/property/component/browser fixture, deliberate negative controls, stable seed and no-test failure; optional native/browser missing reported | Missing required runner blocks affected check |
| F07 | 9/M00 | Foundation / Verification | F04,F05,F06 | Local check contract and evidence bundle | Clean checkout + npm ci + nonmutating checks + build scan; record commands/artifacts/status and no unintended file changes | Hold Stage9 exit if required check fails |
| F08 | 10/M01 | Documentation / AI | F07 | Scoped implementation guardrails | Actual foundation paths and commands documented; AGENTS and skills preserve source policy; no scope widening | Hold dependent production until stage10 readiness |
| F09 | 11/M02 | Engine / Game / Architecture | F08 | Real Headless Game boundary qualification | Actual public import/init/step/dispose two instances, independent IDs/state/history; no forbidden globals/types, transport never initialized; real native when relevant | Hold Q01/G6 instance, redesign boundary; no mock substitute |
| F10 | 11/M02 onward | Domain owners | F09 | Per-slice dependency qualification | Rapier/bitECS/native, client rendering, transport adapter and production graph proven in relevant gates; only needed dependencies activated | Hold affected Q02/Q05/Q07 etc; no global pass |

F01→F02→F03; F04/F05 branch independently after F03; F06 depends on F03/F04; F07 joins F04/F05/F06; F08→F09→F10. No cycle; 10 nodes, 12 hard edges. Q01 actual headless evidence F09 does not require a completed Game feature set or full G3/G5/G7. If a minimal real seam requires native runtime or domain leaf, qualify the minimum compatible initialization as part of F09, not complete Q02/Q05. The actual physics/transport feasibility evidence is later and not inferred from install/smoke. Stage9 foundation exit requires its scoped tooling evidence; it does not wait for Stage11 actual gameplay. F10 is per-slice recurring verification, not a global predecessor that blocks independent experiments.

## 5. Reproducible package and supply-chain policy

- One private root package.json (type module), one npm-generated package-lock.json, one root node_modules. No child manifests/locks or workspaces by default; Engine/Game independently usable by API/runtime, not independently published npm packages.
- Stage9 record clean commit, OS/arch, exact node/npm/git, actual registry origin, manifests, engines, peer graph, platform optional packages, resolved URLs/integrity, review status. Exact stable direct versions; strict peers and engines. No force/legacy-peer-deps or undocumented overrides. Do not manually edit lock to suppress optional native platform packages.
- Before running package lifecycle scripts, inspect actual package provenance, scripts, required permissions, integrity, known advisories and licensing. A nonexecuting resolution/inspection approach first where possible; if an approved script is needed for platform native tooling, review and allow narrowly, record results. No secrets or arbitrary remote scripts in evidence. No blanket security claim from npm audit.
- Verify clean npm ci twice in isolated disposable checkout using reviewed lock; manifest and lock bytes unchanged; record actual platform and binary differences. Lock does not guarantee bit-identical builds across environments. Missing artifact, incompatible peer, necessary install script not reviewed or license unresolved = hold affected package; document alternatives and rerun affected checks.
- Maintain dependency license/notice and asset provenance register. bitECS MPL-2.0 covered source availability and modifications obligations; MIT/ISC notices; Apache-2.0 applicable NOTICE/change terms; Inter OFL reserved-name/subset constraints; axe dev-only obligations if redistributed. Verify actual tarballs and final distributed files; no legal certification or final project license chosen here.
- Updates are controlled changes, not automatic fixes. Record old/new pin, reason, affected owners/gates, changed lock and evidence invalidation; preserve architecture/MVP or explicit review.

## 6. Type contexts and package boundaries

| Context | Candidate configuration | Ambient environment / checks |
| --- | --- | --- |
| Shared | tsconfig.base.json | strict, noEmit, noUncheckedIndexedAccess, exactOptionalPropertyTypes, useUnknownInCatchVariables, verbatimModuleSyntax, isolatedModules; erasableSyntaxOnly subject to actual compiler compatibility |
| Engine | engine/tsconfig.json | ES2022 lib, types [], no DOM/Node/Worker/client alias; no @game |
| Game | game/tsconfig.json | ES2022 lib, types [], no DOM/Node/Worker/client alias; @engine public API only |
| Client | apps/client/tsconfig.app.json | ES2022 + DOM/DOM.Iterable, explicit vite/client; TS and SFC via vue-tsc |
| Tooling | tsconfig.node.json | explicit Node types, no DOM; native Node scripts NodeNext only where required |
| Tests | area-specific tsconfig.test.json when needed | no test globals leak into production; headless vs jsdom vs actual browser |
| Editor | tsconfig.json | solution/discovery candidate; not sole proof of complete typecheck |

ESNext/Bundler for bundled contexts; direct per-context -p checks, don't rely on project references/noEmit behavior without proof. Include is not sandbox. Type-only edges count. No blanket skipLibCheck; any narrow exception documented, bounded and verified; do not add DOM to core to hide vendor declaration problems. Private wrapper or reviewed alternative only if actual incompatible API. Language target and browser API availability separate.

Core top-level graph from 6.3: Game→Engine; Engine no Game/client. Bootstrap may compose App/Match/Presentation/Core/Game/Config/Assets, not Engine directly. App→Match/Core/Config/Assets and public Game types or explicit pure definitions only. Match→Game/Presentation/Core/Config. Presentation→Core/Config/Assets and Game type-only. Core/Config/Assets leaf relative to top-level peers. Full internal allowlists and Stage7 adapter restrictions remain controlling; no path wildcard grants forbidden imports. Game/Engine know no networking, UI, browser, wall-clock or Host/Guest role. Match owns authority/protocol; SDK only Core Transport adapter. Solo never initializes transport. Separate state ownership is not separate npm installation.

## 7. Architecture checker qualification

Use actual TS compiler and Vue SFC parser facilities from reviewed stack, no additional graph package by default. Enumerate all production roots including unused files. Parse static imports/exports, type references, import expressions, dynamic literals, globs and explicit asset/SFC external sources; unknown/nonliteral mechanisms denied unless explicitly reviewed. Resolve actual TS/Vite/Vitest context and canonical filesystem target (case/symlink/alias/deep path), classify external package root/subpath and owner. Check public entrypoint, owner and edge kind, build separate runtime and declaration closure, type-inclusive SCC/cycles. Report source location, forbidden target and dependency chain. Actual declarations and runtime are independent; static analysis cannot prove all third-party side effects. Negative fixtures isolated from production, no test helpers exported in release.

| Negative fixture family | Required result |
| --- | --- |
| Engine→Game, Game→Client/SDK, Core→App | Reject even if path resolves |
| Game import DOM/Node/worker globals or ambient transitive types | Reject |
| Client deep Game/Engine access or traversal | Reject |
| App→Game mutation, Presentation value import from Game | Reject; allow only source-permitted types/pure exports |
| Shared→feature/store/domain, sibling feature import | Reject according to 6.3 |
| Reexport, literal dynamic, glob or unresolved nonliteral hides forbidden edge | Reject |
| Same-owner type/runtime circular dependency | Reject |
| Unused production path with invalid import | Reject |
| SFC script/script setup or external source edge | Reject if forbidden, actual parser coverage mandatory |
| Production→test/fixture/debug | Reject |

Positive controls for each relevant rule, actual path aliases and permitted Game→Engine public API. A false negative, unknown parser coverage or resolution mismatch is a blocker. F04 proves checker on fixtures; F09/F10 prove actual evolving code. Never mark G6 complete merely from empty graph.

## 8. Minimal Stage9 path and command contract

Use canonical projected paths in 6.2/6.41; exact minimal files selected at Stage9 with justification and actual diff. Root candidates: package.json, package-lock.json, tsconfig.base.json, tsconfig.json, tsconfig.node.json, eslint.config.mjs, prettier.config.mjs, .prettierignore, .editorconfig, .gitignore, vitest.config.ts, playwright.config.ts if required; engine/tsconfig.json, game/tsconfig.json, apps/client/tsconfig.app.json, apps/client/vite.config.ts, apps/client/index.html. Test configs/fixtures only as necessary to prove commands and boundaries. Minimal actual bootstrap entrypoints App.vue/main.ts and engine/game public seams only if required and permitted at Stage9; no gameplay, full protocol, content, network init or speculative empty directories. All production feature source remains Stage11. AGENTS/skills and thematic docs Stage10. No .github workflow until Stage14; local CI-ready check contract only.

| Proposed root command | Purpose |
| --- | --- |
| npm ci | Reproducible locked install in reviewed environment |
| npm run dev / build / preview | Vite local dev, static artifact, local preview |
| npm run typecheck:engine / :game / :client / :tools | Independent actual context checks |
| npm run typecheck | Aggregate independent checks with failure propagation |
| npm run lint / format:check | Nonmutating scoped lint and format verification |
| npm run format | Explicit user-invoked mutation only; not in check |
| npm run test | Vitest non-watch required fixtures |
| npm run test:e2e | Playwright actual browser, separate status |
| npm run check | Ordered nonmutating typecheck, architecture verification, lint, format, tests; Stage9 define exact inclusion and failure propagation |
| Optional test:watch / test:coverage / test:bench | Only as justified; not a substitute for required checks |
| test:network:real | Future explicit opt-in Stage11/13 only, no automatic provider calls |

Exact shell scripts, architecture-check entrypoint and output location chosen at Stage9 against actual project paths, not created here. Required test with zero collected, skipped, missing browser or unavailable platform = NOT_RUN/BLOCKED/FAIL as appropriate, never green. npm run check must not imply real network/native/performance acceptance; independent build + artifact scan required at F07. Stage14 translates proven commands to CI with least privilege, artifact identity and no untrusted deploy.

## 9. Static browser build qualification

Vite client root apps/client, output confined to reviewed dist path; exact relative resolution and safe clean policy established Stage9. Project base /build-and-break/ candidate from 5.21; root/custom path variant only if explicitly supported. Use synthetic local subpath static server test; preview alone at root is insufficient. Verify HTML module resolution, hashed JS/CSS, local asset URLs, fonts if required, response status/MIME, no absolute-root path leak, direct reload/static-safe navigation for paths actually implemented. WASM loading and worker URLs when admitted (workers not mandatory). Test cold and warm bootstrap separately, no service-worker/COOP/COEP assumption, no cold-cache offline promise. No external provider initialization from smoke. No production backend proxy requirement.

Artifact scan: exclude node_modules, authoring source, credentials, private fixtures/diagnostics, unsafe source maps according to approved distribution policy, LFS pointers and unintended resources. Seed harmless synthetic sentinel in disposable negative fixture to prove scanner catches it. Record actual dist tree, byte sizes, hashes, asset/license manifest. 5.21 size/loading targets remain hypotheses, not achieved by minimal shell. Actual Pages settings/visibility/terms/HTTPS and deployed artifact verification later14/15; no settings mutation now.

## 10. Individual foundation assertion candidates

Every row below specifies a concrete planned action and independent expected result or check. IDs FT-A01–18 local planning assertions, source-specific risk refs retain original meaning. Status PARTIAL / NOT_RUN except missing prerequisites BLOCKED; exact fixture paths, tool versions and artifact evidence assigned Stage9/11 and WP mapping in8.24/25/29. No empirical pass. Shared fixtures do not close each risk automatically.

| Assertion | Package | Source risk refs | Action and oracle | Evidence tier |
| --- | --- | --- | --- | --- |
| FT-A01 | F01 | TS-PLR08,TS-DTR04 | Record exact executable versions/platform and actual manifests; compare pin, engines and peers, no silent drift | A/PLAN |
| FT-A02 | F02 | TS-DTR04,TS-DTR05 | Resolve lock on supported environment; compare direct pins, resolved/integrity, optional platform packages; clean npm ci twice, lock SHA unchanged | I |
| FT-A03 | F02 | TS-DTR08 | Inspect actual tarballs/license text/scripts/advisories and transitive graph; disallow unknown required obligations; retain review record, no claim zero vulnerabilities | A |
| FT-A04 | F03 | TS-DTR02,ARCH-RPR04 | Inject invalid Engine/Game TS, client SFC template/type and tools TS individually; relevant command must fail; valid counterparts pass | A |
| FT-A05 | F03/F04 | TS-DTR03,ARCH-RPR03,ARCH-MDR02,ARCH-STYLER04 | Seed DOM/Node/worker types and transitive declaration into headless contexts; reject each even type-only; no ambient types from test or Vite | A |
| FT-A06 | F04 | ARCH-RPR01,ARCH-MDR01,ARCH-STYLER03 | Seed forbidden bare dependency, alias, deep path and relative traversal; actual resolution succeeds where applicable but architecture rejects each | A |
| FT-A07 | F04 | ARCH-MDR03,ARCH-TESTR03 | Seed reexport, literal dynamic, nonliteral dynamic, forbidden glob and SFC script/setup edge; reject forbidden or unresolved constructs | A |
| FT-A08 | F04 | ARCH-STYLER02 | Seed same-owner cycle and leaking public barrel; type-inclusive SCC and export checks reject; permitted public edges pass | A |
| FT-A09 | F04 | ARCH-RPR02 | Compare TS/Vite/Vitest canonical resolution for same permitted fixture; mismatch fails; actual paths rather than prefix matching | A/I |
| FT-A10 | F04/F07 | ARCH-RPR08,ARCH-TREER10 | Add unused forbidden file and production import of test helper; reject even if bundle tree shakes; inspect Stage9 diff only justified paths | A |
| FT-A11 | F05 | TS-FFR07,TS-DTR06,ARCH-RPR06 | Build at project prefix and serve from actual local subpath; fetch HTML/JS/CSS/local asset, verify status, path/MIME; WASM smoke when dependency admitted, real Pages later | E/I |
| FT-A12 | F05/F07 | TS-DTR07,ARCH-RPR10 | Inject synthetic forbidden secret/debug/test asset into disposable fixture build; artifact scan rejects; positive fixture contains no forbidden marker | A/I |
| FT-A13 | F06 | ARCH-TESTR02 | Run ES-only test without injected browser globals; client test separately jsdom; real browser fixture separately; unavailable browser = blocked not skipped-as-pass | U/E |
| FT-A14 | F06/F09 | ARCH-TESTR01 | Passing synthetic test cannot promote actual runtime invariant; actual failing runtime fixture leaves gate nonpassing | I |
| FT-A15 | F09 | TS-NTR04,ARCH-PRR01,ARCH-PRR11,ARCH-RPR05 | Import real public Engine/Game in headless environment; actual init/step/dispose twice; no browser/network module evaluation, shared mutable state or forbidden declaration closure | A/I |
| FT-A16 | F09 | TS-LAR01 | Change client locale/env outside Game; same exact logical input produces same semantic fixture; no locale dependency in Game closure | A/I |
| FT-A17 | F07 | TS-DTR09 | Lint TS and SFC with intentional invalid code; format check fails on intentionally unformatted file without writes; correct fixture passes | A |
| FT-A18 | F10 | TS-DTR06 | Actual native WASM init and minimal step with bundled artifact; verify failure/dispose separately, no claim physics qualification from module loading | I/E |

## 11. Evidence and gate handoff

| Instance | Entry | Required evidence | State |
| --- | --- | --- | --- |
| G6 / tooling | F01–F03 actual artifacts | F04/F06 actual resolver and context negative/positive fixtures | NOT_RUN |
| M00 / foundation | F01–F07 | Reviewed lock, repeatable install, direct typecheck, architecture fixture coverage, lint/format/test, static build evidence, diff | NOT_RUN |
| M01 / docs and agents | F07 | Actual path/command documentation and guardrails | NOT_RUN |
| Q01 / G6 headless | F08 | Real public Engine/Game import, init/step/dispose; independent instances, no browser/network globals or SDK/declaration leakage | NOT_RUN |
| G6 integration/Solo | Q10/Q11/Q16 later | Actual production dependency closure and Solo path with transport factory failing if called; no network init | NOT_RUN |
| G1/G2/G3/G4/G5/G7/G8/G9/G10 | Their own later prerequisites | None closed by foundation | Existing statuses unchanged |

Versioned evidence record: assertion ID, risk key, WP revision, baseline commit, lock hash, tool/browser versions, OS/arch, fixture hash, expected oracle, exact command/exit code, observed output, sanitized artifact ref, limitations, PASS/FAIL/BLOCKED/NOT_RUN and reviewer. Distinguish actual native resources vs synthetic fixture, browser automation vs physical network. Store only bounded nonsecret diagnostics. Changes to lock, runtime, config/alias graph, source, fixture or criteria invalidate affected evidence; rerun before dependent gate. Release on same tested artifact later, no publication authority granted.

DoR Stage9: completed Stage8 and scope handoff, explicit permission to proceed in established workflow, pinned source decisions, environment and dependency review plan. DoD: F01–F07 evidence with all required assertions observed; no fake green/blank suite, no unintended source or historical docs edits, documented open later gates. Missing required tooling is a blocker, not an automatic waiver. Stage11 Q01 remains open until real core tests; no full game demanded at Stage9. 8.11 receives only qualified minimal native experiment environment and evidence contract, not assumed Rapier feasibility.

## 12. Planning verification and limits

- Candidate runtime count13 and development inventory20 rows (including Node/npm); canonical 5.22 pins retained, unresolved patch explicitly marked.
- Ten local package IDs, predecessor resolution and acyclic order checked; 18 assertion IDs; 32 unique referenced source risk IDs resolved against actual 8.4–8.6 backlog text.
- Source paths based on actual retrieved documents; no external dependency metadata, license audit or environment qualification performed in this substep.
- No source/config/lock/CI/deployment changes; no practical tests. Exact final WPs, test fixtures, OS/browser support matrix and evidence remain later work.
- G6 remains NOT_RUN. No risk disposition changed. All 22/14 MVP scope/acceptance preserved.

## 13. New planning risks

| ID | Risk | Severity | Mitigation | Due |
| --- | --- | --- | --- | --- |
| ROAD-FTQR01 | Candidate version absent or incompatible | Critical | Record exact metadata, hold and reviewed alternative | F01/F02 |
| ROAD-FTQR02 | Peer conflict bypassed by force flags | Critical | Strict peer and engine checks, no force/legacy-peer-deps | F02 |
| ROAD-FTQR03 | Platform optional binary stripped from lock | High | Preserve npm lock and qualify affected OS/arch | F02/F07 |
| ROAD-FTQR04 | Unreviewed install script executes or package provenance unknown | Critical | Review scripts, artifact and required permissions before execution | F02 |
| ROAD-FTQR05 | MPL covered source or notices omitted | Critical | bitECS provenance and source availability plan, asset/license inventory | F02/14 |
| ROAD-FTQR06 | Exact compiler candidate changed without review | High | Pin TS6 baseline and record supersession | F01/F03 |
| ROAD-FTQR07 | SFC template errors not checked by tsc | Critical | Independent vue-tsc negative fixture | F03 |
| ROAD-FTQR08 | Ambient Node/DOM/worker leaks through declarations | Critical | ES-only context, actual declaration closure, negative fixtures | F03/F04 |
| ROAD-FTQR09 | Alias resolver mismatch permits deep import | Critical | Canonical actual resolution across tools and explicit public boundary | F04 |
| ROAD-FTQR10 | Dynamic or SFC edge escapes checker | Critical | Parse TS/SFC and deny unresolved constructs | F04 |
| ROAD-FTQR11 | Graph passes while public entry has runtime side effect | Critical | Actual independent headless import/init/step/dispose | F09 |
| ROAD-FTQR12 | Synthetic fixture passes and closes whole G6 | Critical | Separate tooling, headless, integration and Solo evidence | F07/F09 |
| ROAD-FTQR13 | Wrong static root/base/outDir damages files or serves invalid assets | Critical | Confined clean output and static subpath negative fixture | F05 |
| ROAD-FTQR14 | Synthetic build contains test hooks or secrets | Critical | Artifact allowlist and seeded negative scan | F05/F07 |
| ROAD-FTQR15 | jsdom or mock passes substituted for native/browser proof | Critical | Separate environments and actual required evidence | F06/F09 |
| ROAD-FTQR16 | Format or check modifies repo unintentionally | High | Nonmutating command and diff verification | F07 |
| ROAD-FTQR17 | Empty test suite or skipped runner marked green | Critical | Required fixture inventory and fail on missing evidence | F06/F07 |
| ROAD-FTQR18 | Stage9 scaffolds all projected source paths | High | Justified path delta only; no production features | F07 |
| ROAD-FTQR19 | Stage9 CI workflow or Pages activation crosses stage boundary | Critical | Local check contract only; actual CI14 and release15 approval | F07/14 |
| ROAD-FTQR20 | Changed lock/context invalidates old evidence | High | Version evidence and rerun affected checks | F07/F10 |

All open. Next **8.11 — Physics & Structural Feasibility Plan**.
