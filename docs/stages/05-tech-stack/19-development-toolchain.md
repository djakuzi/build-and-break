# 5.19 — Development Toolchain

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** toolchain выбран на уровне документации; установка и практическая совместимость не подтверждены.
**Основания:** [Plan](00-tech-stack-plan.md), [Platform](02-target-platform.md), [Language](03-programming-language.md), [Engine Strategy](04-game-engine-strategy.md), [Frontend](10-frontend-framework.md), [UI](11-ui-and-styling.md), [State](12-state-management.md), [Assets](15-assets-and-resource-pipeline.md), [Storage](16-storage-and-serialization.md), [Networking](17-networking-technologies.md), [Localization](18-localization-and-accessibility.md).

## 1. Цель и границы

Выбрать Node, package manager, build, compiler, lint/format, типовые контексты, воспроизводимые зависимости и quality gates. Preserve independent Game and desktop static Pages. Не утверждать final file structure, implementation, CI workflow or test framework before stages 6/9/14 and 5.20. No installation, lockfile creation or prototype.

## 2. Version decision and comparison

| Область | Выбранный кандидат | Альтернатива |
| --- | --- | --- |
| Runtime development | Node 24.23.0 LTS | Node 26 LTS after validation |
| Package manager | npm 11.21.3 bundled | pnpm/Yarn |
| Build | Vite 8.4.1 | Webpack/custom toolchain not selected |
| SFC plugin | @vitejs/plugin-vue 6.1.1 | No competing compiler |
| Compiler | TypeScript 6.0.3 | TS7 once stable ecosystem support |
| SFC checker | vue-tsc 3.4.0 | No template-check omission |
| Lint | ESLint 10.16.0 | Oxlint conditional |
| TS lint | typescript-eslint 8.74.0 | Experimental TS7 backend not selected |
| Vue lint | eslint-plugin-vue 10.13.0 | Native parser configured |
| Formatting | Prettier 3.10.2 | No duplicate formatter |
| Lint conflict config | eslint-config-prettier 10.1.9 | Verify exact config |
| Dependency lock | package-lock.json | One package manager |

**Version resolution:** TS-PL03 and TS-FF05 explicitly allow fallback. typescript-eslint 8.74.0 supports TypeScript >=4.8.4 <6.1.0; TS7.0 outside supported range. Thus TS6.0.3 supersedes TS7.0.x as initial compiler candidate. Earlier decisions about strict types, ESM and Game independence remain. TS7.1 RC and experimental native bridge not selected. Node24 is Maintenance LTS, not newest LTS; select supported mature line. All exact versions are documentary candidates pending actual clean install in 9.

## 3. Decision register

| ID | Area | Direction |
| --- | --- | --- |
| TS-DT01 | Development Runtime | Node.js 24 LTS |
| TS-DT02 | Package Manager | Bundled npm 11.21.3 |
| TS-DT03 | Reproducible Dependencies | Exact direct versions and npm lockfile |
| TS-DT04 | Compiler Version | TypeScript 6.0.3 initial baseline |
| TS-DT05 | Build Tool | Vite 8.4.1 |
| TS-DT06 | Vue SFC Tooling | Official Vue plugin and vue-tsc |
| TS-DT07 | Type Contexts | Separate strict no-emit contexts |
| TS-DT08 | Typecheck Gate | Independent core and Vue SFC checks |
| TS-DT09 | Static Analysis | ESLint 10.16.0 flat config |
| TS-DT10 | Typed Lint | typescript-eslint 8.74.0 and Vue plugin 10.13.0 |
| TS-DT11 | Architecture Boundaries | Scoped import rules and transitive checks |
| TS-DT12 | Formatting | Prettier 3.10.2 and EditorConfig |
| TS-DT13 | Project Structure | Single npm project with enforceable module boundaries |
| TS-DT14 | Browser Build | Explicit browser target and static production output |
| TS-DT15 | WASM and Workers | Bundled Rapier and optional module Worker |
| TS-DT16 | Environment and Security | Public client config and safe build defaults |
| TS-DT17 | Optional Tooling | Minimal dev dependency surface |
| TS-DT18 | Dependency Compatibility | Versioned metadata matrix and explicit remaining gates |
| TS-DT19 | Scripts and Quality Gates | Local npm scripts and independent quality gates |
| TS-DT20 | Supply Chain and Release Gate | Controlled install, licenses and reproducibility |

## 4. Decisions

### 5.19.1. Development Runtime (TS-DT01)

- A. Use Bun runtime for everything.
- B. Use latest Current Node.
- C. Require Node in browser.
- D. Node.js 24 LTS.

**Принято:** D. Выбрать Node.js 24.23.0 Krypton, Maintenance LTS, релиз 2026-11-30, поддержка до 2028-04-30. Node 26 Active LTS — допустимый кандидат следующего обновления, но не обязательный. Node используется только для разработки, сборки и тестов, не является runtime игры или backend. Зафиксировать exact version в .node-version/.nvmrc (один канонический источник либо синхронизированные значения), engines и будущей CI; проверять Windows/macOS/Linux. Не считать version manager обязательной зависимостью.

### 5.19.2. Package Manager (TS-DT02)

- A. Yarn and npm mixed.
- B. pnpm workspaces from day one.
- C. Bun package manager required.
- D. Bundled npm 11.21.3.

**Принято:** D. Выбрать npm 11.21.3 согласно официальному архиву Node 24.23.0. npm встроен в дистрибутив, один lockfile и единый набор команд. pnpm и Yarn допустимы, но дополнительные менеджеры не нужны для одной SPA. packageManager field as metadata; не считать его автоматическим enforcement во всех средах. Проверять node/npm versions, локальные executable scripts, no global installs required. Не требовать Corepack.

### 5.19.3. Reproducible Dependencies (TS-DT03)

- A. Floating latest on every install.
- B. Commit node_modules.
- C. Ignore peer conflicts.
- D. Exact direct versions and npm lockfile.

**Принято:** D. Фиксировать direct deps exact stable versions при 9, commit package-lock.json, clean npm ci, strict-peer-deps и engine checking, контролируемые обновления. npm ci fails on manifest/lock mismatch and does not rewrite lock. Не применять --force/--legacy-peer-deps для обхода incompatibility; overrides только при документированной причине и проверке. Lockfile не гарантирует byte-identical platform-dependent builds. Optional native packages for Rolldown/Oxc and different OS/architecture test; do not manually delete optional packages from lock. No lockfile generated now.

### 5.19.4. Compiler Version (TS-DT04)

- A. Use TS7 despite unsupported lint.
- B. Use two compilers by default.
- C. Disable typed lint and SFC checker.
- D. TypeScript 6.0.3 initial baseline.

**Принято:** D. Активировать предусмотренный TS-PL03 fallback. TypeScript 6.0.3 (Apache-2.0) — основной кандидат; typescript-eslint 8.74.0 source manifest and official docs require >=4.8.4 <6.1.0; TS7.0 не проходит supported range. Vue-tsc 3.4.0 declares >=5.0.0 but historical issue #6156 and native bridge direction do not establish direct TS7 support. TS7.1 RC and experimental backend not selected. Одна стабильная TS6 version для core/UI/config/lint; при необходимости точный patch уточнить 9. TS7 upgrade only after stable support, typecheck parity, lint and build validation. This is a superseding version decision, not a language change.

### 5.19.5. Build Tool (TS-DT05)

- A. Webpack from scratch.
- B. Custom esbuild pipeline.
- C. Nuxt SSR.
- D. Vite 8.4.1.

**Принято:** D. Выбрать vite@8.4.1 (MIT, published 2026-12-02), Vite 8 uses Rolldown bundler and Oxc transformation. Node engine in tag ^20.19.0 || >=22.12.0 fits 24.23.0. Vite dev/HMR/build/preview for SPA. No separate Rolldown/Oxc/esbuild package by default, no SSR, no own Rust toolchain. Vite transpiles TS, not typechecks. Actual runtime/build/performance not measured; stable version recheck 9.

### 5.19.6. Vue SFC Tooling (TS-DT06)

- A. Runtime template compiler for all UI.
- B. Independent mismatched compiler-sfc.
- C. Skip template checking.
- D. Official Vue plugin and vue-tsc.

**Принято:** D. @vitejs/plugin-vue@6.1.1 (MIT) tag peer vite ^5||^6||^7||^8, vue ^3.2.25 || ^3.6.0-rc.15; node ^20.19.0||>=22.12.0. Vue@3.5.47 and Vite 8.4.1 satisfy stated ranges. vue-tsc@3.4.0 (MIT) candidate; source peer typescript >=5.0.0 not proof of TS7 compatibility. Keep SFC compiler same Vue release family; no redundant direct compiler-sfc unless needed. Vue Language Tools editor extension uses workspace TS where supported. Do not install competing Vetur or mandatory proprietary editor. Prove intentional SFC script/template errors fail.

### 5.19.7. Type Contexts (TS-DT07)

- A. One tsconfig with all globals.
- B. DOM and Node in Game.
- C. Emit JavaScript from tsc into source.
- D. Separate strict no-emit contexts.

**Принято:** D. Сохранить strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, useUnknownInCatchVariables, verbatimModuleSyntax, isolatedModules, erasableSyntaxOnly where compatible. Candidate ES2022 language/lib for Game, module ESNext and moduleResolution Bundler for bundled code, DOM only browser context; WebWorker only worker, Node types only config/tools/tests requiring them. Explicit types arrays to prevent implicit globals; @types/node 24.x candidate, exact patch at 9. noEmit; skipLibCheck only if justified, not hide own errors. Node-only scripts using native ESM follow Node resolution semantics if executed directly. Separate configs or project refs chosen in 6/9; no environment globals inside Game.

### 5.19.8. Typecheck Gate (TS-DT08)

- A. Vite build equals typecheck.
- B. Only editor diagnostics.
- C. Only check .ts files.
- D. Independent core and Vue SFC checks.

**Принято:** D. Use local tsc --noEmit for pure TS Game context, vue-tsc --noEmit for app/SFC, check tools and worker contexts if present. Project references/build mode only if noEmit/reference behavior verified in selected TS6. Keep build and typecheck independently runnable and future CI requires both. Avoid redundant repeated checks if coverage proven. Test intentionally invalid types and template props/events; no blanket ts-ignore. Actual commands finalized at 9.

### 5.19.9. Static Analysis (TS-DT09)

- A. ESLint 9 EOL baseline.
- B. Oxlint only without verified Vue typed rules.
- C. Formatting as linter.
- D. ESLint 10.16.0 flat config.

**Принято:** D. eslint@10.16.0 (MIT), source node range ^20.19.0||^22.13.0||>=24; typescript-eslint supported ESLint 10; eslint-plugin-vue 10.x supports ESLint 10. eslint.config.js or .mjs ESM, scoped files/ignores and language options. @eslint/js 10.x matching stable candidate if used, globals candidate exact versions at 9. No .eslintrc legacy config. Oxlint alternative only after equivalent rule coverage and measured benefit. No lint runtime dependency.

### 5.19.10. Typed Lint (TS-DT10)

- A. Disable type-aware rules.
- B. Every rule strict regardless of cost.
- C. Parser for .vue without Vue parser.
- D. typescript-eslint 8.74.0 and Vue plugin 10.13.0.

**Принято:** D. typescript-eslint@8.74.0 (MIT) exact source peer ESLint ^8.57||^9||^10 and TS >=4.8.4 <6.1.0. eslint-plugin-vue@10.13.0 candidate (MIT), vue-eslint-parser required as documented; exact peer and parser version at 9. Use Vue parser for SFC and TS parser inside script, typed rules on project-owned TS/SFC where supported (projectService candidate, extraFileExtensions/.vue configuration verify). Start recommended + type-checked essentials, no unsafe any/use, floating promises, explicit boundary validation, unused disables. Do not rely on lint for runtime safety; profile typed lint cost.

### 5.19.11. Architecture Boundaries (TS-DT11)

- A. Only README conventions.
- B. Game imports UI through aliases.
- C. Import restriction on package names only.
- D. Scoped import rules and transitive checks.

**Принято:** D. After Architecture 6 define allowlisted domain dependencies and enforce via ESLint no-restricted-imports/no-restricted-globals and separate tsconfig; cover relative/alias paths, type-only imports, reexports, dynamic imports and indirect dependencies with graph check/test if necessary. Game no vue/pinia/three/trystero/idb/DOM/Node imports or network roles. Rapier/bitECS/glMatrix and source-agnostic validation allowed subject to architecture. Rule alone cannot prove transitive graph or runtime independence; headless tests mandatory. No new boundary plugin without need.

### 5.19.12. Formatting (TS-DT12)

- A. ESLint formatting rules as sole formatter.
- B. Different editor formatters.
- C. Run formatter as runtime tool.
- D. Prettier 3.10.2 and EditorConfig.

**Принято:** D. prettier@3.10.2 (MIT) candidate, eslint-config-prettier@10.1.9 candidate disables conflicting stylistic rules; verify plugin/rule compatibility. Run separately from ESLint, no eslint-plugin-prettier required. .prettierrc.json, .prettierignore, .editorconfig candidates. Proposed style: 2 spaces, LF, UTF-8, singleQuote true, semi true, trailingComma all, printWidth 100; not mandatory exact line length. Respect Vue templates and JSON syntax. Ignore generated dist/coverage/lockfiles/binary assets where appropriate. Do not reformat historical design docs as side effect.

### 5.19.13. Project Structure (TS-DT13)

- A. Monorepo required for independence.
- B. Everything in one module.
- C. Publish Game as npm package now.
- D. Single npm project with enforceable module boundaries.

**Принято:** D. Start one private package and one lockfile. Separate logical areas by architecture, not necessarily separate npm packages. Game independently importable/testable without frontend/network. Workspaces only with actual independent build/package needs. Candidate configs for app/core/node/worker, not finalized folder names or API. Native ESM, import type, alias configuration synchronized across Vite/TS/tests; no alias to bypass boundaries. No package publishing or module split now.

### 5.19.14. Browser Build (TS-DT14)

- A. Use esnext without compatibility review.
- B. Assume TS target controls Vite output.
- C. Mandatory legacy polyfill for every API.
- D. Explicit browser target and static production output.

**Принято:** D. Vite build.target candidate baseline-widely-available (pinned Vite default) or explicit target versions per 5.2/9; separately define tsconfig language target and supported Web APIs. Vite syntax transforms do not provide all polyfills. Use dist static output, base-aware asset URLs for /build-and-break/ project path candidate and root/custom domain where configured. No backend proxy required in production, no SSR. Validate GitHub Pages actual base, reload/deep link per navigation decision, MIME, wasm and asset paths; vite preview is local check, not production server.

### 5.19.15. WASM and Workers (TS-DT15)

- A. Compile own native physics solver.
- B. Require SAB or threaded wasm.
- C. Use CDN loader from worker.
- D. Bundled Rapier and optional module Worker.

**Принято:** D. Keep @dimforge/rapier3d-compat candidate from 5.6, asynchronous init with actual packaged resources. Vite supports wasm and module workers; inspect chosen package WASM delivery, no mandatory external CDN, cross-origin isolation or Rust/C++ toolchain. Dedicated Worker optional after measurement, new Worker(new URL(..., import.meta.url), {type:'module'}) candidate; separate worker type context and bundled imports. Test init, base path, cleanup, repeated sessions, worker transfer if selected. No Worker implementation now.

### 5.19.16. Environment and Security (TS-DT16)

- A. Put secrets in VITE_ env.
- B. Publish raw debug data by default.
- C. Expose dev server publicly.
- D. Public client config and safe build defaults.

**Принято:** D. VITE_ variables exposed to client bundle; use only public configuration, validate required values; no API tokens/TURN secrets/invite credentials in files or build. dev server localhost by default; explicit opt-in LAN for testing, not trusted backend. Production sourcemaps off by default candidate, optional private/local diagnostics; hidden maps still files if deployed. No arbitrary env injection, no runtime eval required; verify Zod JIT disable and Vue I18n compile path if CSP constraints. Build mode not gameplay authority. .env.example only public settings; no actual config now.

### 5.19.17. Optional Tooling (TS-DT17)

- A. Install all asset/i18n/test plugins now.
- B. Mandatory Storybook and Husky.
- C. Use runtime remote translations.
- D. Minimal dev dependency surface.

**Принято:** D. Khronos glTF Validator and Blender as offline asset tools; glTF Transform/KTX CLI optional, exact versions when needed. @intlify/unplugin-vue-i18n build-time message compile candidate; not selected until verify Vite8/TS6 and runtime-only build. Vue Router optional, no Nuxt/TresJS/Tailwind/Sass. Vitest/Playwright/axe and test utilities evaluated 5.20. Avoid mandatory pre-commit framework, code generator or editor-specific build. Do not install unselected alternatives.

### 5.19.18. Dependency Compatibility (TS-DT18)

- A. Assume every stable release compatible.
- B. Use upstream monorepo engines as package engines.
- C. Ignore mandatory peers.
- D. Versioned metadata matrix and explicit remaining gates.

**Принято:** D. Inspect tagged source manifests for Vite, Vue plugin, vue-tsc, typescript-eslint, ESLint, Pinia, Reka, Vue I18n and Trystero. Pinia 4.1.0 peers @vue/devtools-api ^8.2.1, vue ^3.5.11, TS >=5.6.0; select devtools-api@8.2.1 as required runtime peer. Reka 2.12.0 Vue >=3.5.22; Vue I18n 11.4.25 Node >=22 and Vue ^3.0.0. Trystero tag 0.27.0 packages/trystero, nostr, core engines >=22, upstream workspace root >=26 only authoring; validate published tarball. Exact manifests for remaining runtime packages/transitive tree not all verified. No npm install, npm ls or audit. See matrix; missing evidence remains open, not inferred compatibility.

### 5.19.19. Scripts and Quality Gates (TS-DT19)

- A. Global CLI commands.
- B. One opaque script with all operations.
- C. Auto-fix everything in CI.
- D. Local npm scripts and independent quality gates.

**Принято:** D. Candidate dev=vite, build=vite build, preview=vite preview, typecheck=core+app+tools checks, lint=eslint with no warnings gate when stabilized, format=prettier --write, format:check=prettier --check, check=non-mutating quality aggregate. test/test:e2e details 5.20. Use local binaries via npm scripts, cross-platform commands, no npx latest fetch during checks, CI no format writes. Build output only after successful gates in release workflow; exact scripts and CI stage 9/14. Commands illustrative, not executed.

### 5.19.20. Supply Chain and Release Gate (TS-DT20)

- A. Install unreviewed packages/scripts.
- B. npm audit fix --force automatically.
- C. Treat clean audit as proof of security.
- D. Controlled install, licenses and reproducibility.

**Принято:** D. At 9 inspect exact npm manifests/engines/peers/exports, direct and transitive dependencies, registry integrity/lock and lifecycle scripts; use reviewed allow-scripts policy if supported, do not indiscriminately disable required native installs. npm audit and advisories, manual triage, no automatic forced upgrade; verify lock diffs, notices for MPL bitECS and OFL Inter as prior decisions, MIT/ISC/Apache and transitive licenses. Recheck runtime candidates/security on release. Trystero relay/STUN exact endpoint list and service terms/reachability still open (7/9), not resolved by package engines. Clean install/build/typecheck/lint across target dev platforms and actual Pages smoke test only after authorization. No implementation/dependency/config changes now.

## 5. Documented compatibility checks

Tagged source manifests inspected directly in GitHub; published tarball metadata can differ. This is a range check, not successful install/build.

| Package | Checked requirement | Candidate result |
| --- | --- | --- |
| vite 8.4.1 | Node ^20.19.0 or >=22.12.0 | Node24 fits |
| @vitejs/plugin-vue 6.1.1 | Node same; Vite ^5/^6/^7/^8; Vue ^3.2.25 or ^3.6.0-rc.15 | Vite8 and Vue3.5.47 fit |
| vue-tsc 3.4.0 | TS >=5.0.0 | TS6 fits declared range; actual SFC test pending |
| typescript-eslint 8.74.0 | TS >=4.8.4 <6.1.0; ESLint ^8.57/^9/^10 | TS6/ESLint10 fit; TS7 outside |
| eslint 10.16.0 | Node ^20.19.0 or ^22.13.0 or >=24 | Node24 fits |
| eslint-plugin-vue 10.13.0 | Official guide ESLint ^8.57/^9/^10 | ESLint10 documented; exact manifest/parser pending |
| pinia 4.1.0 | Vue ^3.5.11, TS >=5.6.0, devtools-api ^8.2.1 | Vue3.5.47/TS6/devtools-api8.2.1 fit |
| reka-ui 2.12.0 | Vue >=3.5.22 | Vue3.5.47 fits |
| vue-i18n 11.4.25 | Node >=22; Vue ^3.0.0 | Node24/Vue3.5.47 fit |
| trystero 0.27.0 | Tagged packages/trystero, core and nostr Node >=22 | Node24 fits source package; upstream root >=26 is dev workspace |
| prettier 3.10.2 | Published stable candidate | Exact engines and formatter run pending |
| eslint-config-prettier 10.1.9 | Published stable candidate | Actual config/rules pending |

## 6. Runtime dependency inventory carried forward

| Package | Candidate | Status |
| --- | --- | --- |
| vue | 3.5.47 | Range fit for checked UI peers |
| three / @types/three | 0.187.0 / 0.187.0 | Match release family; exact package/types check pending; types dev |
| @dimforge/rapier3d-compat | 0.21.0 | Conditional physics gate, WASM init/build pending |
| bitecs | 0.4.0 | Conditional ECS gate, MPL-2.0 obligations |
| gl-matrix | 3.4.4 | Runtime numeric/output behavior test pending |
| reka-ui | 2.12.0 | Vue range checked |
| @lucide/vue | 1.88.0 | Package exports/peer and notices pending |
| pinia | 4.1.0 | Peer ranges checked |
| @vue/devtools-api | 8.2.1 | Newly fixed candidate required by Pinia |
| idb | 8.0.4 | Exact types/build pending |
| zod | 4.6.7 | Exact types/CSP/JIT configuration pending |
| trystero | 0.27.0 | Node range checked; networking feasibility open |
| vue-i18n | 11.4.25 | Node/Vue range checked |
| Inter | 4.1 | Asset, not npm runtime dependency; font files/licensing pending |

Prior candidate versions preserved except explicit TS compiler fallback and required peer addition. No claim every version is latest. No transitive dependency resolution; no exact npm manifest/registry integrity for all packages. Verify prior versions and licenses at 5.22/9; don't auto-install all optional candidates.

## 7. Candidate config and command responsibilities

| File / command | Responsibility |
| --- | --- |
| package.json / package-lock.json | Private app, exact versions, scripts, lock |
| .node-version or .nvmrc | Pinned Node version |
| tsconfig.*.json | Strict environment-specific no-emit checks |
| vite.config.ts | Vue plugin, static base, browser targets, assets |
| eslint.config.js | Flat lint, TS/SFC and boundaries |
| .prettierrc.json / .prettierignore | Formatting |
| .editorconfig | Basic editor conventions |
| npm run dev / build / preview | Development and static build |
| npm run typecheck / lint / format:check | Independent non-mutating gates |
| npm run format | Explicit formatting operation |
| npm run check | Aggregate quality checks candidate |

Names and commands are proposals, not created files. Exact TS project reference strategy, aliases, tests and CI later. No server runtime required. npm ci from reviewed lockfile, no force flags.

## 8. Future verification

| Scenario | Criterion |
| --- | --- |
| Clean install | Exact Node/npm, reviewed scripts, no peer or engine conflicts, lock unchanged |
| TS | Core and Vue SFC intentional errors fail; no DOM/Node globals in Game |
| Lint | TS6/ESLint10/Vue parser, typed rules, import boundaries, no bypass via aliases |
| Formatter | Stable local check, no unrelated file modifications |
| Build | Vue SFC, Three, Rapier WASM, bitECS, glMatrix and selected UI/storage/network/i18n modules resolve |
| Static | dist at root/project base, actual Pages assets/MIME, no backend |
| Solo | No signaling/network initialization |
| Worker | Optional module worker builds with correct type context and WASM init |
| CSP/public env | No secrets, validate actual build-time/runtime choices |
| Cross-platform | Windows/macOS/Linux installs, native optional deps, consistent lock |
| Security/licenses | Audit triage, exact package manifests, notices and source obligations |
| Toolchain update | Upgrade TS7 only after documented support and practical parity |

All tests planned, not executed. Testing tools 5.20; performance 5.21; architecture 6; foundation 9; CI 14.

## 9. Sources

Documentary research 2026-12-06. Tagged source manifests inspected; published tarballs and install not inspected.

| ID | Source | Evidence |
| --- | --- | --- |
| D01 | [Node 24.23.0 archive](https://nodejs.org/en/download/archive/v24.23.0), [release schedule](https://github.com/nodejs/Release) | Node/npm and LTS |
| D02 | [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/), [npm config](https://docs.npmjs.com/cli/v11/using-npm/config/) | Lock, strict peers |
| D03 | [TypeScript 6.0.3](https://github.com/microsoft/TypeScript/releases/tag/v6.0.3), [TS6 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html) | Stable compiler fallback |
| D04 | [typescript-eslint supported versions](https://typescripteslint.com/users/dependency-versions/), [8.74.0 manifest](https://github.com/typescript-eslint/typescript-eslint/blob/v8.74.0/packages/typescript-eslint/package.json) | TS range and ESLint10 |
| D05 | [Vue TS7 issue](https://github.com/vuejs/language-tools/issues/6156), [vue-tsc 3.4.0 manifest](https://github.com/vuejs/language-tools/blob/v3.4.0/packages/tsc/package.json) | SFC checker and compatibility caveat |
| D06 | [Vite 8 announcement](https://vite.dev/blog/announcing-vite8), [8.4.1 manifest](https://github.com/vitejs/vite/blob/v8.4.1/packages/vite/package.json) | Rolldown and Node engines |
| D07 | [Vue plugin 6.1.1 manifest](https://github.com/vitejs/vite-plugin-vue/blob/plugin-vue%406.1.1/packages/plugin-vue/package.json) | Vue/Vite/Node peers |
| D08 | [Vite features](https://vite.dev/guide/features.html), [build](https://vite.dev/guide/build) | Transpile-only, workers/WASM and static base |
| D09 | [ESLint 10.16 release](https://eslint.org/blog/2026/11/eslint-v10.16.0-released/), [manifest](https://github.com/eslint/eslint/blob/v10.16.0/package.json) | Version and engines |
| D10 | [ESLint flat config](https://eslint.org/docs/latest/use/configure/configuration-files), [no-restricted-imports](https://eslint.org/docs/latest/rules/no-restricted-imports) | Config and boundaries |
| D11 | [eslint-plugin-vue guide](https://eslint.vuejs.org/user-guide/), [npm versions](https://www.npmjs.com/package/eslint-plugin-vue?activeTab=versions) | ESLint range and version |
| D12 | [Prettier install](https://prettier.io/docs/install/), [eslint-config-prettier versions](https://www.npmjs.com/package/eslint-config-prettier?activeTab=versions) | Exact candidate versions |
| D13 | [Pinia 4.1.0 manifest](https://github.com/vuejs/pinia/blob/v4.1.0/packages/pinia/package.json), [devtools-api versions](https://www.npmjs.com/package/@vue/devtools-api?activeTab=versions) | Required peer range |
| D14 | [Reka 2.12.0 manifest](https://github.com/unovue/reka-ui/blob/v2.12.0/packages/core/package.json) | Vue range |
| D15 | [Vue I18n 11.4.25 manifest](https://github.com/intlify/vue-i18n/blob/v11.4.25/packages/vue-i18n/package.json) | Node and Vue |
| D16 | [Trystero 0.27.0 package](https://github.com/dmotz/trystero/blob/0.27.0/packages/trystero/package.json), [core](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/package.json), [nostr](https://github.com/dmotz/trystero/blob/0.27.0/packages/nostr/package.json), [workspace root](https://github.com/dmotz/trystero/blob/0.27.0/package.json) | Package engines vs upstream dev |
| D17 | [Trystero signaling](https://trystero.dev/docs/signaling-strategies/) | External service caveat |
| D18 | [Vite env and modes](https://vite.dev/guide/env-and-mode) | Public client config |

Raw GitHub URLs for several manifests were inaccessible through web; obtained tagged source contents through GitHub connector instead. Exact published metadata and transitive tree, individual relay/STUN endpoints and terms, runtime compatibility, advisories and license inventory remain to verify. No actual dependency install or vulnerability scan.

## 10. Risks

| ID | Risk | Priority | Stages |
| --- | --- | --- | --- |
| TS-DTR01 | TS7 introduced before stable Vue/lint support | High | 5.22, 9 |
| TS-DTR02 | SFC or core typecheck lacks coverage | Critical | 6, 9, 13 |
| TS-DTR03 | Browser/Node globals or indirect dependencies leak into Game | Critical | 6, 9, 12 |
| TS-DTR04 | Published peer/engine/transitive mismatch despite source ranges | High | 5.22, 9 |
| TS-DTR05 | Native bundler platform binaries/lock differences | High | 9, 14 |
| TS-DTR06 | WASM or worker build/base path incompatible | High | 9, 11, 13 |
| TS-DTR07 | Production build leaks secrets or debug artifacts | High | 9, 12, 15 |
| TS-DTR08 | Supply-chain scripts/advisories/license compliance | High | 5.22, 9, 15 |
| TS-DTR09 | Typed lint config/cost and format conflicts | Medium | 9, 12 |
| TS-DTR10 | Unnecessary toolchain complexity | Medium | 6, 9, 12 |
| TS-DTR11 | Unverified Trystero public endpoints/terms | Critical | 7, 9, 11 |
| TS-DTR12 | Stale or non-reproducible dependency versions | High | 9, 14 |

All risks open; TS7 support mismatch identified and avoided by proposed TS6 baseline, not proof of full compatibility.

## 11. Итог

20 решений TS-DT01–TS-DT20. Node 24.23.0 LTS + npm 11.21.3, Vite 8.4.1 + Vue plugin 6.1.1, TypeScript 6.0.3 (supersedes TS7 candidate per existing fallback), vue-tsc 3.4.0, ESLint 10.16.0, typescript-eslint 8.74.0, eslint-plugin-vue 10.13.0, Prettier 3.10.2, eslint-config-prettier 10.1.9. Required Pinia peer @vue/devtools-api 8.2.1 identified. Version choices, style and config directions independently selected. Manifest ranges partly verified, no actual install/typecheck/build/test/audit. No source code, config files, lockfile, dependencies or infrastructure changed.

Этап 5: 19/22 (86,36%), 356 решений суммарно, 20 документов с планом. Следующий — 5.20 Testing & Diagnostics после сообщения «Дальше».
