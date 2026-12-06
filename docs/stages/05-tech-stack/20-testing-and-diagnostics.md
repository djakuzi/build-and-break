# 5.20 — Testing & Diagnostics

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** инструменты и стратегия выбраны документально; практические тесты не выполнялись.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Physics](06-physics-engine.md), [ECS](07-ecs-and-game-core-libraries.md), [Math](08-mathematics.md), [Simulation](09-simulation-technologies.md), [Frontend](10-frontend-framework.md), [State](12-state-management.md), [Input](13-input-technologies.md), [Audio](14-audio-technologies.md), [Assets](15-assets-and-resource-pipeline.md), [Storage](16-storage-and-serialization.md), [Networking](17-networking-technologies.md), [Accessibility](18-localization-and-accessibility.md), [Toolchain](19-development-toolchain.md).

## 1. Цель и границы

Выбрать средства unit, integration, property-based, component, browser/E2E, profiling и диагностики. Game проверяется без UI, DOM, render, external storage и networking. Actual Rapier WASM and domain state testable independently. Не выбирать authority, network protocol, окончательные API, структуру файлов, CI workflow или финальные performance budgets. Не устанавливать зависимости, создавать код/прототипы или запускать тесты на этапе 5.20.

## 2. Tool selection

| Tool | Candidate | License / role |
| --- | --- | --- |
| vitest | 5.1.0 | MIT; unit/integration |
| @vitest/coverage-v8 | 5.1.0 | MIT; coverage |
| @playwright/test | 1.65.2 | Apache-2.0; browser/E2E |
| @vue/test-utils | 2.6.0 | MIT; component |
| jsdom | 31.0.1 | MIT; DOM emulation |
| fast-check | 4.10.2 | MIT; property-based |
| @axe-core/playwright | 4.14.1 | MPL-2.0; accessibility |
| axe-core | 4.14.1 corresponding candidate | MPL-2.0; resolve via adapter where possible |
| @vitest/browser-playwright | 5.1.0 optional | MIT; browser component tests only if justified |
| Browser DevTools / native APIs | Browser version | Profiling/diagnostics, no new runtime dependency |

Stable known candidates, not a claim all are latest. Jest/Node test runner/Cypress/Testing Library/Happy DOM are alternatives, not concurrent mandatory dependencies. Vitest 5.1.0 selected over 5.2 beta; Playwright 1.66 alpha not selected. All testing packages dev-only. No cloud testing or telemetry required. Exact packages and advisories checked before installation.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-TD01 | Test Strategy | Risk-based layered verification |
| TS-TD02 | Test Runner | Vitest 5.1.0 |
| TS-TD03 | Headless Game | Independent Node environment and real domain core |
| TS-TD04 | Physics Verification | Real Rapier scenario and invariant tests |
| TS-TD05 | Time and Reproducibility | Explicit tick stepping and reproducible fixtures |
| TS-TD06 | Property-based Testing | fast-check 4.10.2 |
| TS-TD07 | State Recovery | Checkpoint and next-step invariants |
| TS-TD08 | UI Components | Vue Test Utils + jsdom |
| TS-TD09 | Browser Automation | Playwright Test 1.65.2 |
| TS-TD10 | End-to-End Scenarios | User-visible flows and isolated fixtures |
| TS-TD11 | Networking Tests | Controlled transport tests plus real peer tests |
| TS-TD12 | Persistence and Input Tests | Native platform verification and failure cases |
| TS-TD13 | Accessibility Tests | axe-core + manual audit |
| TS-TD14 | Coverage and Gates | V8 coverage with risk-oriented thresholds |
| TS-TD15 | Diagnostics Ownership | Bounded read-only diagnostics outside Game |
| TS-TD16 | Performance Measurement | Native performance tools and separate metrics |
| TS-TD17 | Benchmark Design | Reproducible workload profiles |
| TS-TD18 | Failure Artifacts | Reproducible failures and privacy-aware artifacts |
| TS-TD19 | Quality Workflow | Independent local scripts and future CI gates |
| TS-TD20 | Acceptance and Compatibility | Documented tool compatibility and risk traceability |

## 4. Решения

### 5.20.1. Test Strategy (TS-TD01)

- A. Only manual playtesting.
- B. Only E2E.
- C. Mock all subsystems.
- D. Risk-based layered verification.

**Принято:** D. Выбрать Vitest unit/integration, property-based checks, Vue component tests, Playwright browser/E2E, real-device/manual and controlled performance scenarios. Prioritize critical risks from 5.1–5.19 over test count or artificial pyramid proportions. Separate fast deterministic checks from long-running and external-service tests. No tests implemented here; full test plan in 13 and priorities in 8.

### 5.20.2. Test Runner (TS-TD02)

- A. Jest separate toolchain.
- B. Node test runner only.
- C. Prerelease Vitest.
- D. Vitest 5.1.0.

**Принято:** D. Выбрать vitest@5.1.0 (MIT, stable release 2026-11-02), not claiming latest patch. Tagged manifest Node ^22.12.0 || ^24.0.0 || >=26.0.0; Vite ^6.4.0 || ^7.0.0 || ^8.0.0. Node24.23.0/Vite8.4.1 fit. Vitest test projects for independent core, integration and UI contexts; explicit config to avoid accidentally inheriting browser globals/aliases or Vue plugins in core tests. Vite transformation does not replace TS typecheck. Check exact published packages in 9; no install.

### 5.20.3. Headless Game (TS-TD03)

- A. Test Game through Vue.
- B. Mock Rapier for all tests.
- C. Run entire Game in jsdom.
- D. Independent Node environment and real domain core.

**Принято:** D. Game tests import core directly in Node environment without DOM, Vue, renderer, storage or network. Real bitECS, glMatrix and Rapier WASM for integration, mocks only narrow external boundaries. Explicit Game creation/init/step/dispose per test; two independent instances verify no global mutable state. No Date.now/rAF dependence inside simulation. Node test tooling may use Node APIs; production Game may not. If chosen Rapier package cannot load under Node with selected tooling, investigate packaging or real browser headless core harness without introducing browser dependencies into Game; critical gate.

### 5.20.4. Physics Verification (TS-TD04)

- A. Compare screenshots only.
- B. Mock solver responses.
- C. Require exact float equality everywhere.
- D. Real Rapier scenario and invariant tests.

**Принято:** D. Test primitive and compound colliders, mass/COM/inertia, contacts, constraints, motor forces, local gravity, character interaction, cyclic structural graph and breaking. Verify compound aggregation and split/merge continuity with mass/momentum/velocity invariants and contextual tolerances, no resource/energy creation except modeled mechanisms. Structural load approximation tested independently against simple supported/overloaded cases and alternative load paths; solver contact force not internal joint load. Use exact comparisons for IDs/counts/discrete facts, finite and scale-aware abs/relative tolerances for physical values; do not demand universal energy conservation under damping/motors/collisions. Define acceptance tolerances from GDD and actual scenarios in 6/8/13, not from convenient observed output.

### 5.20.5. Time and Reproducibility (TS-TD05)

- A. Sleep between simulation steps.
- B. Use fake timers as physics clock.
- C. Claim deterministic cross-browser replay.
- D. Explicit tick stepping and reproducible fixtures.

**Принято:** D. Inject elapsed time only in external scheduler tests, drive Game explicit ticks. Test 0/multiple ticks, overload, pause/resume, action edge/delta once, ordered stages, substeps and state publication. Vitest fake timers for supported external timers only, not proof of browser scheduling, WASM or real-time behavior. Seed test generators, record initial state, actions, tick, exact build and configuration; own Game random state if used. Repeat same environment within agreed tolerance; no bitwise cross-platform determinism claim. Avoid hidden dependencies on system clock, OS scheduler or random order.

### 5.20.6. Property-based Testing (TS-TD06)

- A. Only handpicked cases.
- B. Random Math.random without replay.
- C. Adopt generic fuzz platform now.
- D. fast-check 4.10.2.

**Принято:** D. Выбрать fast-check@4.10.2 (MIT, documented release 2026-09-19) for bounded generators and shrinking. Check graph cycles/dangling references, identity uniqueness, resource conservation, finite math, serialization round-trip, invalid operations leave state coherent, action sequences and independent instances. Seed/path and minimized counterexample saved for reproducibility; generator seed not equivalent to Game RNG or deterministic physics. Candidate 100 runs fast checks, larger separate stress runs after measurement; cap graph depth/count, steps and duration. No unbounded random solver cases or claim exhaustive coverage. Persist regression fixtures for discovered defects.

### 5.20.7. State Recovery (TS-TD07)

- A. Only compare positions after restore.
- B. Test native snapshot in isolation as complete Game.
- C. Restore arbitrary untrusted solver bytes.
- D. Checkpoint and next-step invariants.

**Принято:** D. Verify Game snapshot completeness, topology changes, stable domain IDs vs physical handles, tick, energy/damage/signals, controller state, bounded history, independence from live references, restore failure and cleanup. Compare subsequent valid steps in same supported build under tolerance; no guarantee of cross-version/peer determinism. Malformed domain envelopes tested without sending arbitrary opaque bytes to native WASM parser. Check oversized payloads and safe failure; Game controls replacement. Blueprint round-trip separate from runtime checkpoint; new instance identity and resource validation.

### 5.20.8. UI Components (TS-TD08)

- A. Only snapshot testing markup.
- B. Stub all actions and call success.
- C. Real browser for every simple form.
- D. Vue Test Utils + jsdom.

**Принято:** D. Выбрать @vue/test-utils@2.6.0 (MIT, Vue3.x peers; @vue/compiler-dom 3.x required, @vue/server-renderer optional) + jsdom@31.0.1 (MIT, Node ^22.22.2 || ^24.15.0 || >=26.0.0; Node24.23 fits). Verify compiler-dom matching Vue3.5.47 and published peer resolution. Test public props/emits, accessible names, form draft/result, pending/errors, stale responses, component cleanup and local projections. jsdom does not implement real layout/rendering or full browser APIs; no optional @napi-rs/canvas merely to claim WebGL coverage. Pinia tests use fresh real createPinia; @pinia/testing optional, default action stubs not proof of actual actions. Real-browser checks for focus, portals, canvas, permissions.

### 5.20.9. Browser Automation (TS-TD09)

- A. Cypress as additional suite.
- B. Chromium screenshots only.
- C. Use jsdom for all platform features.
- D. Playwright Test 1.65.2.

**Принято:** D. Выбрать @playwright/test@1.65.2 (Apache-2.0, release 2026-12-01, Node >=20) for Chromium/Firefox/WebKit isolated contexts, actual static production build and integration tests. Install pinned browser binaries with matching version in 9/14, not npm latest. Browser engines are not exact retail browser/OS/hardware equivalents; WebKit != actual Safari. Primary Chrome/Edge/Firefox and secondary Safari per 5.2 require real-browser checks. Vitest Browser Mode with @vitest/browser-playwright@5.1.0 optional if needed, not second mandatory browser suite; align Playwright versions.

### 5.20.10. End-to-End Scenarios (TS-TD10)

- A. Only localhost development server.
- B. Use arbitrary waitForTimeout.
- C. Assert hidden implementation internals.
- D. User-visible flows and isolated fixtures.

**Принято:** D. Playwright locators by role/name/label, explicit stable test IDs where needed for canvas/technical controls, web-first assertions, bounded timeouts, fresh contexts. Test bootstrap/readiness, solo sandbox, build/connect/control/damage, Blueprint library/import/export, settings/locale, invalid action feedback, join/leave and actual static base path. Use deterministic small authored fixtures and known scene state, not production debug API granting privileged Game mutations. No broad permanent window.game access in release. Screenshots only stable selected UI with pinned fonts/viewport/browser; do not compare all dynamic 3D pixels as main oracle.

### 5.20.11. Networking Tests (TS-TD11)

- A. Mock connection and claim two-PC P2P.
- B. Use one tab as both players.
- C. Make public relays mandatory for every PR.
- D. Controlled transport tests plus real peer tests.

**Принято:** D. Unit/integration of external message validation/session lifecycle using controllable in-memory adapter (not inside Game); inject delay, reorder/loss/duplication only consistent with modeled delivery semantics, congestion and disconnect. Playwright two separate browser contexts verify admission, session flow and views, can use controlled test transport and separate actual WebRTC smoke tests where permitted. HTTP routing/offline/CDP throttling does not prove WebRTC impairment or NAT coverage. Real two computers/different networks and actual public relays required for feasibility in 7/8/11/13, not mandatory external dependency of fast CI. No TURN secrets/account or deployment. Network model and protocol remain stage 7.

### 5.20.12. Persistence and Input Tests (TS-TD12)

- A. Fake IDB proves quota behavior.
- B. Synthetic events prove user activation.
- C. Mock all import errors.
- D. Native platform verification and failure cases.

**Принято:** D. Unit test pure mapping/parsing/validation; optional fake-indexeddb only if useful, not selected dependency. Real browser IndexedDB transactions/blocked upgrade, concurrent tabs, LocalStorage failure and export/import; controlled fault injection vs actual quota/private mode/eviction separately. Keyboard hold/edge/reset, IME, layout, pointer lock denial/reacquire, fullscreen and focus in real browsers/devices. Synthetic event or Playwright context permission grant is not proof of hardware/gesture behavior. Web Audio OfflineAudioContext candidate for graph tests, real device for autoplay/glitches, no mandatory audio input. Keep no network initialization in solo after required resources.

### 5.20.13. Accessibility Tests (TS-TD13)

- A. Only automated score.
- B. WCAG compliance from axe pass.
- C. Manual checks only.
- D. axe-core + manual audit.

**Принято:** D. Выбрать @axe-core/playwright@4.14.1 candidate (MPL-2.0; tagged manifest Node >=22.12.0, playwright-core >=1.0.0), axe-core 4.14.1 corresponding candidate, check exact resolved version/advisories; do not duplicate direct axe dependency unless needed. DOM checks for menu/forms/HUD/dialogs and key states, report violations and incomplete/manual items. WCAG 2.2 A/AA reference 5.18, not conformance claim. Manual keyboard, NVDA/VoiceOver, contrast over changing scene, zoom, long text, motion/flash, pointer lock and muted mode. Automated results cannot certify canvas/spatial accessibility.

### 5.20.14. Coverage and Gates (TS-TD14)

- A. 100% coverage as proof.
- B. Exclude untested source from denominator.
- C. Coverage disabled.
- D. V8 coverage with risk-oriented thresholds.

**Принято:** D. Use @vitest/coverage-v8@5.1.0 (MIT) same version as Vitest; source include explicit project-owned TS/Vue modules including not executed files where supported, exclude generated/vendor/test fixtures with documented rationale. Report statements/branches/functions/lines, HTML and machine-readable report. Candidate core line 80%, branch 70%, prioritize critical invariants and negative paths; not final release requirement or measured result. No threshold for aggregate entire app before baseline. V8 coverage not equivalent to WASM solver internal coverage or browser E2E, check source map correctness. Actual gates 8/9/13/14; coverage cannot replace assertions or architecture checks.

### 5.20.15. Diagnostics Ownership (TS-TD15)

- A. Game depends on debug HUD.
- B. Console.log every component each tick.
- C. Expose live solver mutation through debug panel.
- D. Bounded read-only diagnostics outside Game.

**Принято:** D. Game may expose independent domain facts, counters and controlled inspection APIs, no imports of browser Performance API/DevTools/renderer/network. External instrumentation observes step duration and views, optionally measures defined boundaries via injected observation at architecture level, not required game rule input. UI debug panel displays read-only Game/physics/graphics/network/audio/resource indicators, disabled or limited by production policy. Bounded ring buffers/aggregation, no full-world serialization per frame. Diagnostic toggles do not change rules or permissions; no required external telemetry/analytics. Do not publish raw invite tokens, IPs, SDP, personal data or hidden Game state.

### 5.20.16. Performance Measurement (TS-TD16)

- A. FPS average only.
- B. Treat render call CPU duration as GPU time.
- C. Mandatory unsupported memory API.
- D. Native performance tools and separate metrics.

**Принято:** D. performance.now/mark/measure, PerformanceObserver with supportedEntryTypes check, Chrome/Firefox/Safari DevTools performance/memory, Node perf tools for standalone core. Track frame intervals, tick/physics/update CPU durations, p50/p95/p99 and max with sample counts, catch-up/backlog, long tasks/LoAF where supported, input-to-visible/action latency defined by endpoints. Three.js renderer.info counts (not exact VRAM or GPU time); multi-pass reset policy verified. EXT_disjoint_timer_query_webgl2 optional asynchronous GPU timing, discard disjoint results; no synchronous polling/stall. Heap/WASM/decoded/GPU estimated vs measured labels; no universal memory API. Network getStats/RTT/queue, not inferred one-way latency. Audio voices/buffers/loading durations, no claim all metrics directly available.

### 5.20.17. Benchmark Design (TS-TD17)

- A. Benchmark dev server only.
- B. Compare different devices as regression.
- C. Assert exact ms in shared CI.
- D. Reproducible workload profiles.

**Принято:** D. Use production build, pinned versions, hardware/OS/browser/GPU/resolution/quality, scene and seed, warmup and measured windows; record foreground, refresh rate, thermal/power mode and network path. Candidate repeat 3 runs, 10s warmup + 60s steady observation for interactive profile, longer soak for leaks; refine in 5.21/8. Separate startup cold/warm load, steady mechanisms, burst destruction, history capture/restore and P2P load. Use representative RP-01 and different construction sizes, do not invent verified component limit. Measure profiling overhead with diagnostics off/on. CI functional smoke, controlled machine for perf comparisons; no absolute FPS gate on shared variable runners. Record raw summaries and baseline versions, not promise optimization results.

### 5.20.18. Failure Artifacts (TS-TD18)

- A. Silently rerun until green.
- B. Upload every raw trace publicly.
- C. Only console error strings.
- D. Reproducible failures and privacy-aware artifacts.

**Принято:** D. Vitest reporter and Playwright HTML/JUnit candidates, trace/screenshot on failure or first retry, store scenario/build/seed/path and minimal domain fixture where safe. Distinguish failed, flaky, skipped and unsupported; bounded retries for diagnosis, critical flaky tests not treated as healthy. No arbitrary sleeps replacing readiness. Traces may contain secrets, local storage and screenshots; synthetic test data, redact/minimize and restrict access/retention in 14. Avoid public trace upload or telemetry. Capture first failure context and preserve reproducible regression.

### 5.20.19. Quality Workflow (TS-TD19)

- A. Install all test packages now.
- B. One npm test script hides failure.
- C. Mandatory public network in CI.
- D. Independent local scripts and future CI gates.

**Принято:** D. Candidate npm run test (Vitest non-watch), test:watch, test:coverage, test:e2e (Playwright), test:bench optional, test:network:real manual opt-in. Keep typecheck/lint/format:check/build separate 5.19. CI 14 designs caching, browser binaries, isolation, timeouts and artifacts; no workflows created here. Critical failure cannot silently skipped; external-service unavailable explicitly recorded and release feasibility still open. No paid services, browser farm or monitoring subscription. Tests and fixtures remain dev-only, no debug capability in release that bypasses gameplay.

### 5.20.20. Acceptance and Compatibility (TS-TD20)

- A. Assume source ranges imply tests pass.
- B. Declare project tested from design docs.
- C. Add code or prototypes before authorization.
- D. Documented tool compatibility and risk traceability.

**Принято:** D. Check tagged manifests: Vitest5.1.0 Node/Vite, matching coverage provider; Playwright1.65.2 Node>=20; VTU2.6.0 Vue/compiler-dom3.x; jsdom31.0.1 Node24>=24.15; fast-check4.10.2 Node>=12.17; axe adapter4.14.1 Node>=22.12. Exact tarball manifests, peer resolution, transitive advisories/licenses and actual TS6.0.3/Vite8.4.1 compatibility require 9. Preserve source-agnostic Game, tests for every critical risk mapped to future scenarios. No final thresholds or CI architecture before 5.21/8/13/14. No code/dependency/config changes, installs, actual benchmarks or tests here.

## 5. Compatibility matrix

Tagged source manifests retrieved directly through GitHub. Range fit is not successful install/test.

| Package | Evidence | Candidate result |
| --- | --- | --- |
| vitest 5.1.0 | Node ^22.12.0 / ^24.0.0 / >=26; Vite ^6.4 / ^7 / ^8 | Node24.23, Vite8.4.1 fit |
| coverage-v8 5.1.0 | Same release workspace peer Vitest | Match version, verify published peer |
| playwright/test 1.65.2 | Node >=20 | Node24 fits |
| vue/test-utils 2.6.0 | Vue and compiler-dom 3.x, server-renderer optional 3.x | Vue3.5.47 fits; matching compiler resolution |
| jsdom 31.0.1 | Node ^22.22.2 / ^24.15.0 / >=26 | Node24.23 fits |
| fast-check 4.10.2 | Node >=12.17.0 | Node24 fits |
| axe-core/playwright 4.14.1 | Node >=22.12.0; playwright-core >=1.0.0 | Node24, Playwright1.65.2 fit declared ranges |
| browser-playwright 5.1.0 optional | Vitest workspace peer, playwright * | Verify if needed |

No published dependency tree, actual TypeScript6 typecheck, WASM import, browser install, build or security scan executed. Some npm pages inaccessible to direct web opening; version evidence from indexed npm results and tagged source manifests. Do not interpret ranges as proof of compatibility.

## 6. Critical risk verification mapping

| Prior risk | Scenario | Primary level |
| --- | --- | --- |
| TS-PER01 / TS-PER03 | Structural load and cycles; compound merge/split | Real physics integration |
| TS-PER05 / TS-SSR03 / TS-SSR04 | Complete checkpoint; next step; failed restore | Game integration |
| TS-ECR01–10 | Stable identity, graph, independent stores, churn | Unit/property/integration |
| TS-MAR03 | Mass/COM/inertia and coordinate invariants | Unit/physics integration |
| TS-STR01 / TS-PER12 | Tick and dense construction performance | Controlled benchmark |
| TS-STR03 / TS-STR04 | Fixed-step actions, substeps, system order | Game and scheduler integration |
| TS-SMR01 / TS-SMR02 | No second authority or mutable proxy alias | Boundary and integration |
| TS-INR01 / TS-INR02 | Focus reset and one-shot/delta consumption | Unit + browser/device |
| TS-APR01 / TS-APR02 | Asset coordinate fit; Game independent of models | Export validation + integration |
| TS-SSR01 / TS-SSR02 | Invalid Blueprint, resource duplication, bounded import | Property + Game integration |
| TS-NTR01 / TS-NTR02 / TS-DTR11 | Real direct connectivity and public signaling | Two physical computers, different networks |
| TS-NTR03 / TS-NTR05 | Delivery limits, validation, no unsafe native restore | Controlled transport + real path |
| TS-NTR04 / TS-DTR03 | Game has no network/browser/Node dependencies | Import graph + headless tests |
| TS-DTR02 | Core and SFC typecheck catches errors | Independent typecheck |
| TS-LAR01 / TS-LAR02 | Same semantics across locales, safe numeric input | Unit + UI + integration |

This is an initial mapping of major previously identified risks, not exhaustive final risk register. Stage 5.22 aggregates cross-stage risks; 8 schedules early feasibility; 13 expands complete test matrix. No risk closed by this document.

## 7. Diagnostic metric inventory

| Metric | Acquisition | Limitation |
| --- | --- | --- |
| Frame interval, FPS | rAF timestamps | Refresh/background affected; not GPU timing |
| Tick and subsystem duration | External monotonic measurement | Instrumentation overhead |
| Physics/body/collider/joint counts | Available Game/Rapier views | Counts not solver cost |
| Catch-up and overload | External scheduler counters | Distinguish elapsed vs simulation time |
| Draw calls, triangles, resource counts | renderer.info | No exact VRAM or GPU duration; pass reset policy |
| GPU duration | Optional disjoint timer query | Availability, async results, discard disjoint |
| CPU/heap | Browser/Node profiling | Device/runtime-specific, JS heap not total memory |
| WASM/asset/audio memory | Available metrics + explicit estimates | Estimates labeled, no full process guarantee |
| RTT/ICE path/bytes | getStats / app ping | RTT not measured one-way latency |
| Queue and message counts | External adapter | Not proof of remote application |
| Input latency | Defined event-to-action/presentation interval | Not physical display latency without device tests |
| Audio voices/buffers | External audio counters | Not proof of glitch-free playback |
| Storage/load/restore latency | External operation timing | Cold/warm and failure paths separated |

Use p50/p95/p99/max and sample count, bounded history, no invented values. 60 Hz corresponds to 16.667 ms per tick nominal interval, not measured CPU budget or guaranteed FPS. 5.21 determines preliminary budgets with headroom. No diagnostics may modify gameplay rules.

## 8. Future workloads and gates

| Check | Candidate direction |
| --- | --- |
| Fast local | Unit, bounded properties, small real WASM cases |
| Integration | Real topology, history, invalid operations, external adapters |
| Browser | Native APIs, build/base path, component and E2E |
| Real network/device | Actual target browsers, GPU, mouse, audio and two machines |
| Benchmark | Production build, fixed profile, 3 runs, 10s warmup + 60s observation candidate |
| Soak | Repeat sessions, creation/destruction, capture/restore, memory trend |
| Coverage | Core lines 80%, branches 70% candidate; risk-specific assertions first |
| CI | Non-mutating typecheck/lint/format/test/build, future E2E/artifacts |
| Release | All mandatory scenarios verified; open failures/limitations explicit |

Candidate counts and thresholds are independent starting hypotheses, not final acceptance, actual measured coverage or completed tests. CI design in 14, full acceptance 8/13/15, exact scripts/install 9.

## 9. Sources

Documentary research 2026-12-06. Source tags inspected; no empirical results.

| ID | Source | Evidence |
| --- | --- | --- |
| T01 | [Vitest 5.1](https://vitest.dev/blog/vitest-5-1.html), [manifest](https://github.com/vitest-dev/vitest/blob/v5.1.0/packages/vitest/package.json) | Release, engines/peers |
| T02 | [Vitest projects](https://vitest.dev/guide/projects.html), [environment](https://vitest.dev/guide/environment.html) | Separate test contexts |
| T03 | [Coverage](https://vitest.dev/guide/coverage.html), [provider manifest](https://github.com/vitest-dev/vitest/blob/v5.1.0/packages/coverage-v8/package.json) | V8 and same version |
| T04 | [Playwright v1.65.2](https://github.com/microsoft/playwright/releases/tag/v1.65.2), [manifest](https://github.com/microsoft/playwright/blob/v1.65.2/packages/playwright-test/package.json) | Version and Node |
| T05 | [Playwright browsers](https://playwright.dev/docs/browsers), [contexts](https://playwright.dev/docs/browser-contexts) | Engine coverage, isolation |
| T06 | [Playwright best practices](https://playwright.dev/docs/best-practices), [retries](https://playwright.dev/docs/test-retries), [trace](https://playwright.dev/docs/trace-viewer-intro) | Reliable assertions and artifacts |
| T07 | [Vue Test Utils](https://test-utils.vuejs.org/), [2.6.0 manifest](https://github.com/vuejs/test-utils/blob/v2.6.0/package.json) | Component testing and peers |
| T08 | [jsdom v31.0.1 manifest](https://github.com/jsdom/jsdom/blob/v31.0.1/package.json), [repository](https://github.com/jsdom/jsdom) | Node and DOM limitations |
| T09 | [fast-check 4.10.2 manifest](https://github.com/dubzzz/fast-check/blob/v4.10.2/packages/fast-check/package.json), [model-based tests](https://fast-check.dev/docs/advanced/model-based-testing/) | Seeds/path and generated sequences |
| T10 | [Pinia testing](https://pinia.vuejs.org/cookbook/testing.html) | Real store and stub semantics |
| T11 | [axe adapter manifest](https://github.com/dequelabs/axe-core-npm/blob/v4.14.1/packages/playwright/package.json), [axe-core](https://github.com/dequelabs/axe-core) | License and automated checks |
| T12 | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Accessibility reference |
| T13 | [MDN Performance API](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API), [User timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/User_timing) | Measurement and observer |
| T14 | [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) | Resource/render counters |
| T15 | [MDN timer query](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) | Optional GPU timing |
| T16 | [MDN RTC getStats](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/getStats) | Network diagnostics |
| T17 | [Rapier serialization](https://rapier.rs/docs/user_guides/javascript/serialization/) | Native checkpoint, not full Game |
| T18 | [Vitest Browser Mode](https://vitest.dev/guide/browser/) | Optional browser project |

## 10. Risks

| ID | Risk | Priority | Stages |
| --- | --- | --- | --- |
| TS-TDR01 | Mocks hide actual physics or integration failures | Critical | 8, 11, 13 |
| TS-TDR02 | Restore/invariants tested incompletely | Critical | 6, 11, 13 |
| TS-TDR03 | Browser automation mistaken for actual NAT/device feasibility | Critical | 7, 8, 11, 13 |
| TS-TDR04 | Core tests inherit DOM/network dependencies | Critical | 6, 9, 12 |
| TS-TDR05 | Nondeterministic tests and incorrect float tolerances | High | 11, 13 |
| TS-TDR06 | Version, native browser or WASM test incompatibility | High | 5.22, 9 |
| TS-TDR07 | Coverage or axe score falsely treated as correctness | High | 13, 15 |
| TS-TDR08 | Diagnostic overhead or wrong CPU/GPU/memory interpretation | High | 5.21, 11, 13 |
| TS-TDR09 | Shared CI variance mistaken for perf regression | High | 13, 14 |
| TS-TDR10 | Trace/log secrets or hidden state exposure | High | 12, 14 |
| TS-TDR11 | External relay flakiness blocks local test workflow | High | 7, 14 |
| TS-TDR12 | Test-only interfaces leak privileged changes into release | High | 6, 12, 15 |

All risks remain open. No actual test run, performance measurement, coverage result or compatibility certification.

## 11. Итог

20 решений TS-TD01–TS-TD20. Vitest 5.1.0 + matching V8 coverage, Playwright 1.65.2, Vue Test Utils 2.6.0 + jsdom 31.0.1, fast-check 4.10.2, axe adapter 4.14.1. Native performance instrumentation, actual Rapier integration, independent Game tests, risk-based browser/device/network verification, bounded privacy-aware diagnostics. Versions, strategy, provisional coverage and workload candidates independently selected. Tagged manifests show compatible declared ranges for key tools; actual install/build/tests and final budgets remain open. No source code, dependencies, configs or infrastructure changed.

Этап 5: 20/22 (90,91%), 376 решений суммарно, 21 документ с планом. Следующий — 5.21 Performance & Deployment после сообщения «Дальше».
