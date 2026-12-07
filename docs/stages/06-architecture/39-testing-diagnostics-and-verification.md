# 6.39 — Testing, Diagnostics & Verification

**Проект:** Rivet Paradox.
**Блок:** Engineering Standards, 2/3.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Repository](02-repository-and-package-architecture.md), [Modules](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Physics](08-physics-architecture.md), [Time](09-time-and-simulation-infrastructure.md), [Snapshots](25-game-state-and-snapshots.md), [History](26-state-history-and-recovery.md), [Projections](27-participant-state-and-external-projections.md), [Match](33-match-and-session-architecture.md), [Style](38-code-style-and-module-organization.md), [Testing stack](../05-tech-stack/20-testing-and-diagnostics.md), [Performance](../05-tech-stack/21-performance-and-deployment.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected [project codeVerification](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeVerification.md), [Engine verification](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/verification.md), [Game verification](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/verification.md), [Client verification](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/code/rules/codeVerification.md). Blind separates module type/lint/format checks, checks affected consumers, keeps fixes explicit; docs state Engine/Game behavioral runner not yet configured and architectural imports mostly review-based. Rivet preserves these principles but adds automated graph and real behavioral tests. One root npm package per 6.2, no copying Blind separate lockfiles, desktop/CLI workflow. All versions below are already selected candidates in 5.20, not newly verified packages.

## 2. Invariants

Verification is independent of production rule execution. Game source-agnostic and headless; actual solver and ECS evidence required. A mock proves its consumer contract, not actual external behavior. Exact discrete facts, justified physical tolerance, no blanket determinism. Bounded inputs, reproducible scenarios and owned cleanup. No hidden debug mutation, external telemetry or release bypass. Design evidence != runtime evidence.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-TEST01 | Verification ownership |
| ARCH-TEST02 | Test contexts and tools |
| ARCH-TEST03 | Fixture ownership and reproducibility |
| ARCH-TEST04 | Architecture policy and canonical resolution |
| ARCH-TEST05 | Graph and environment enforcement |
| ARCH-TEST06 | Engine math and ECS tests |
| ARCH-TEST07 | Real physics verification |
| ARCH-TEST08 | Game rules and ownership tests |
| ARCH-TEST09 | Gameplay critical scenario coverage |
| ARCH-TEST10 | Property tests and bounds |
| ARCH-TEST11 | State, history and projections |
| ARCH-TEST12 | Runner, input and Match tests |
| ARCH-TEST13 | Client component and store tests |
| ARCH-TEST14 | Persistence, media and lifecycle tests |
| ARCH-TEST15 | Browser and E2E |
| ARCH-TEST16 | Network testing handoff |
| ARCH-TEST17 | Accessibility and manual checks |
| ARCH-TEST18 | Diagnostics ownership and privacy |
| ARCH-TEST19 | Performance scenarios and budgets |
| ARCH-TEST20 | Reports and failure classification |
| ARCH-TEST21 | Verification commands and release evidence |
| ARCH-TEST22 | File layout and final handoff |

### 6.39.1. Verification ownership (ARCH-TEST01)

Alternatives: One browser suite proves whole project; copy Blind static checks only.

**Принято:** Preserve Blind independent module checks, affected-consumer verification and read-only check commands. Extend to unit/property/headless integration, actual browser/E2E, manual and controlled benchmark evidence. Test owner-local behavior internally; cross-module tests use public API. Separate architecture design checks from runtime test results and risk acceptance. No test implementation, infrastructure or dependencies at stage 6.

Основания: Blind codeVerification and Engine/Game verification; TS-TD01/19/20; ARCH-STYLE19.

### 6.39.2. Test contexts and tools (ARCH-TEST02)

Alternatives: One Vitest config with DOM and Node globals for all tests.

**Принято:** Retain 5.20 candidates Vitest 5.1.0, fast-check 4.10.2, Vue Test Utils 2.6.0, jsdom 31.0.1, Playwright 1.65.2, coverage-v8 5.1.0 and axe adapter 4.14.1. Root Vitest projects separate engine/game Node, client pure Node, client UI jsdom and architecture Node; production TS contexts separately typechecked without test ambient globals. Match/Client integration may use Node fakes or browser as appropriate. Actual peer/tarball/runner compatibility stage9. No second mandatory browser suite, new test runner or extra dependency. Vite transform is not typecheck.

Основания: TS-TD02/06/08/09/13/14; ARCH-RP; ARCH-STYLE09.

### 6.39.3. Fixture ownership and reproducibility (ARCH-TEST03)

Alternatives: Tests use global Game, sleeps, real wall clock and shared mutable fixtures.

**Принято:** Per-test owned factories with explicit init/dispose even after failure; independent Game worlds, injected external elapsed, bounded fixed tick count. Authored small semantic configurations, trusted catalog, stable action inputs and expected facts; test fixtures live in owner tests, cross-owner scenarios root tests, never production exports. Record build/runtime/config/seed/action boundary; fast-check seed/path and minimized counterexample distinct from Game RNG. No broad release debug API/window.game. Tests may use internal owner imports only for owner-local units, not bypass public cross-module behavior. Shared actual WASM module init only if owner isolation verified.

Основания: TS-TD03/05/06/10; ARCH-MD17; ARCH-CO05/14.

### 6.39.4. Architecture policy and canonical resolution (ARCH-TEST04)

Alternatives: Regex grep aliases or lint alone; ignore dynamic/type imports.

**Принято:** Project-owned AST graph check under tests/architecture, using selected TS and verified Vue SFC parser/compiler already available in toolchain; no new graph dependency. Enumerate all production files (including currently unreachable source), parse TS and both Vue script blocks, use actual context resolver plus explicit public alias/entrypoint restrictions. Record source/target/specifier/kind/location, canonical real path and owner, distinguish type-only/runtime/mixed. Handle export from, import type expressions, literal dynamic import, import equals/require detection and triple-slash directives; no nonliteral dynamic loading or require in ESM unless narrow approved interop; literal Vite glob expansion explicit and bounded. Fail unknown or unresolved production imports, not silently skip. Treat CSS/asset imports via explicit typed asset rules, not as arbitrary TS module bypass; verify SFC style/template external sources and build-resolved generated edges where supported. Symlinks/case/path aliases must not evade owner classification. Parser limitations explicit and gated.

Основания: ARCH-MD16–18; ARCH-RP; ARCH-STYLE07–09.

### 6.39.5. Graph and environment enforcement (ARCH-TEST05)

Alternatives: Only check package roots reachable at runtime; type imports permitted across layers.

**Принято:** Use 6.3 and owner-specific allowlists consolidated 6.41; direct edge and public API checks, SCC/DFS with readable cycle path, type-inclusive graph and separate runtime closure. Check Engine/Game source and declaration closure, forbidden DOM/Node/UI/network/storage globals and external package subpaths, Core no App/Game, Shared no business layers, no feature peers. Validate native package declaration compatibility separately from actual runtime dependency; don't infer runtime from optional upstream types or add DOM to fix. Headless Node actual import/init/step/dispose verifies practical independence, not merely tree-shaken build. ESLint restricted imports/globals and separate TS lib/types contexts complement graph. Negative fixtures include alias/relative traversal, type/reexport/dynamic/SFC/glob, same-layer cycle, ambient/global violation and unreachable file. No blanket exception; explicit reviewed owner/path/reason and review gate.

Основания: ARCH-MD16–20; ARCH-CO; ARCH-STYLE19.

### 6.39.6. Engine math and ECS tests (ARCH-TEST06)

Alternatives: Assert SDK implementation details only; use one absolute epsilon everywhere.

**Принято:** Math reference cases with analytically known vectors/quaternions, composition/inverse, point vs direction, coordinate conventions and degenerate finite checks. ECS real selected bitECS integration: isolated world, stable semantic ID mapping vs token, add/remove/query mutation boundaries, stale handle and disposal. Test actual glMatrix representation precision at adapter boundary. Exact discrete facts and scale/unit-specific physical tolerances; for finite scalar comparison candidate abs(a-b)<=absTol+relTol*max(abs(a),abs(b)), each test defines meaningful tolerances before measurement; quaternion orientation compare q/-q equivalence via angular error. No universal epsilon or bitwise cross-platform claim. Expected invariants cannot be relaxed to hide bugs.

Основания: TS-TD04; ARCH-MATH; ARCH-ECS; ARCH-CO06.

### 6.39.7. Real physics verification (ARCH-TEST07)

Alternatives: Mock solver for physics acceptance; compare positions only.

**Принято:** Real Rapier WASM Node and actual browser build: init/dispose, primitive/compound colliders, query freshness, actual mass/COM/inertia, constraints/motors, force application once per intended substep, sleeping/waking and local gravity. Split/merge isolated fixtures compare total mass and linear/angular momentum about a common reference with justified tolerance, point velocity at preserved points where model permits; distinguish external impulse and inelastic weld losses from expected continuity. Structural load approximation separately validated against simple known cases and cyclic alternative paths; solver contact impulse not weld internal force. Verify per-part damage/load mapping after topology change and native resource release. Native snapshot mapping/continuation separate gate; if SDK cannot meet requirement stop and escalate, do not claim approximate recreation equivalent.

Основания: TS-TD03/04/07; ARCH-PHY; ARCH-GRAPH; ARCH-ANOM.

### 6.39.8. Game rules and ownership tests (ARCH-TEST08)

Alternatives: Test methods in isolation only; UI mock defines expected mechanics.

**Принято:** Drive public Game API in headless fixtures: participant actions, admission FIFO, exact tick/phase, construction atomic expected reject, stable entity identity, custody/equipment, graph splits, mode/resource cost/permission, energy/signals/control, damage/destruction, anomaly and Blueprint. Inspect owner-specific semantic facts and scoped events, not raw solver ID as identity. Invalid operation leaves canonical affected state unchanged for expected rejection; unexpected technical fault stops further ticks and never reported success. Verify cross-instance independence, input/output alias safety, reentrancy, old contexts and disposal. Solo/multi-participant scenarios use identical Game API without network roles.

Основания: TS-TD03/04/05; ARCH-GAME; ARCH-PCE; ARCH-CO; ARCH-MODE.

### 6.39.9. Gameplay critical scenario coverage (ARCH-TEST09)

Alternatives: One happy path per mechanism; count tests as completeness.

**Принято:** Maintain trace matrix requirement/decision/risk→scenario ID→assertion/oracle→evidence→status; exact exhaustive mapping of stage5/6 critical records in 6.42/13, not claimed now. Build–Test–Use–Break–Improve end-to-end logical scenario plus targeted negative tests for structure, motion/energy budget, registered signal delay, arbitration, impact dedup, anomalous force/energy, finite construction budget, terminal result. Test resource conservation under actual modeled sources/sinks; no blanket mechanical energy conservation under damping/motors. Arena draw/defeat/deadline priority, Sandbox unlimited construction not infinite operational energy. Use public API scenario setup or approved authored fixture, no production mutation bypass.

Основания: GDD MVP; ARCH-BUILD/ENER/AUTO/DMG/ANOM/MODE/BP; TS-TD04/06.

### 6.39.10. Property tests and bounds (ARCH-TEST10)

Alternatives: Unbounded random worlds or fuzz arbitrary WASM bytes.

**Принято:** Use fast-check bounded generators for valid and invalid graphs, ID uniqueness, finite math, blueprint local references and roundtrip, cost ledger, FIFO and action sequences. Separate valid generator and targeted invalid mutation, explicit sizes/depth/ticks/time budget, initial candidate 100 runs per fast property, stress separate. Preserve seed/path/minimal reproducer; generated tests do not replace hand-authored critical cases. Test exact bounds and one-over, not only typical values; malformed domain DTO/JSON inputs safe rejection. Never feed untrusted arbitrary bytes to native snapshot parser. Shrinking must preserve defined scenario preconditions or report invalid case, not false defect.

Основания: TS-TD06/07; ARCH-BP; ARCH-STORE13/15; ARCH-STATE.

### 6.39.11. State, history and projections (ARCH-TEST11)

Alternatives: Snapshot equality at restore boundary enough; assert hidden facts from limited state.

**Принято:** Capture coherent trusted full snapshot, mutate, restore into original or new compatible Game, compare saved semantic facts and next/multi-step behavior using same admitted actions. Verify allocator, pending FIFO, timers, controller/signal memory, energy/damage, native associations, stale handles/context/subscription invalidation, no historical event replay, failed candidate cleanup and original preserved, postcommit cleanup fault distinct. History cadence/byte/count/gaps/branch prefix/eviction and independent handle ownership, optional journal only if implemented. Limited state complete relative to scope, no hidden values/IDs/counts/correlation, full instance rejects apply, replacement does not execute local full tick, unknown distinct from false/zero. No trusted native bytes from portable Blueprint. No promise cross-version or bitwise cross-peer determinism.

Основания: ARCH-STATE; ARCH-HIST; ARCH-PROJ; TS-TD07.

### 6.39.12. Runner, input and Match tests (ARCH-TEST12)

Alternatives: Fake timers prove real rAF; replay accepted actions on catch-up.

**Принято:** Inject elapsed samples and narrow fake scheduling/IO ports for deterministic unit tests; real Game for runner integration. Zero/multiple ticks, cap/clamp/debt accounting near boundaries, confirmed tick counted once even if projection fails, action edge/delta once, causal look-click-look, pause/visibility/rebase and neutralization-before-resume, stale generation and restore rebind. No local menu shared pause inference. Actual browser input lock/fullscreen/focus/IME, event/gesture permissions and rAF separate; synthetic events or fake timers do not prove device behavior. Startup/cancel/retry/dispose race, no obsolete callbacks, Solo no relay/RTC initialization. No network model before 7.

Основания: ARCH-TIME; ARCH-INPUT; ARCH-MATCH; ARCH-SETUP; TS-TD05/12.

### 6.39.13. Client component and store tests (ARCH-TEST13)

Alternatives: Mock all Pinia actions; jsdom proves layout and WebGL.

**Принято:** Use actual fresh createPinia per test, Vue Test Utils and jsdom for props/emits, native activation and role/label, local draft, desired/effective/persisted status, stale selection/operation, scoped projection coherence, overlay resolve once, cleanup. Stubs only when testing consumer contract, not evidence of actual owner action. Pure App domain parser/mapping and unknown handling Node tests. Browser for layout, portals, actual CSS contrast, viewport/resize/WebGL context, media/audio permissions and real input. Test read/intent separation and no reactive native objects. No snapshot-only UI oracle or production debug hooks.

Основания: TS-TD08/12; ARCH-APP; ARCH-FEAT; ARCH-UI.

### 6.39.14. Persistence, media and lifecycle tests (ARCH-TEST14)

Alternatives: Fake DB proves transaction durability; count requested downloads as saved.

**Принято:** Unit controlled adapter faults and bounded JSON scanner tests (UTF-8/depth/escaped duplicate keys/version/size/invalid refs). Actual browser LocalStorage/IndexedDB concurrency, revision conflict, request success then abort, blocked upgrade, quota/denied/terminated and incompatible record preservation; fault injection not proof actual private mode/eviction. File import/export portable roundtrip and download requested vs saved distinction. Media shared lease, inflight cancellation, stale decode/release, separate voices and context lifetime; OfflineAudioContext optional graph tests, actual browser/device for autoplay and glitches. Setup registry DAG, fallback readiness, late cleanup, retry and app/session disposal. No extra fake-indexeddb mandatory dependency.

Основания: TS-TD12; ARCH-STORE; ARCH-MEDIA; ARCH-SETUP.

### 6.39.15. Browser and E2E (ARCH-TEST15)

Alternatives: Development server screenshot test or broad privileged debug bridge.

**Принято:** Playwright isolated fresh contexts on actual static production dist and real base path, Chromium/Firefox/WebKit engines, role/name/label selectors, explicit stable test ID only technical canvas/UI need, web-first assertions and bounded waits. Test boot/menu/solo/build/connect/control/damage/blueprint/settings/locale/leave and recovery/error states. Deterministic small authored scenario through allowed entrypoints and normal user interactions, no permanent privileged window hook. Screenshot only stable selected UI with pinned fonts/viewport; do not make dynamic 3D pixel equality primary oracle. Browser engine tests not actual retail Safari/OS/hardware evidence; separate real-browser/device checks.

Основания: TS-TD09/10; ARCH-APP03; ARCH-MATCH; 5.21.

### 6.39.16. Network testing handoff (ARCH-TEST16)

Alternatives: Treat HTTP offline simulation as actual WebRTC/NAT evidence; introduce protocol in Game.

**Принято:** Stage7 defines message/authority/freshness/admission policy and controlled external adapter fault model. Later test loss/duplicate/reorder only according to actual delivery semantics, queue bounds, disconnect/recovery and two contexts with explicit supported capability. Actual WebRTC/public relay smoke and two computers/different networks separate opt-in feasibility evidence, no required public service in fast CI; HTTP route throttling not WebRTC impairment or NAT proof. Do not select transport topology, ACK, prediction, rollback, migration or shared pause here. Game headless tests remain source-independent.

Основания: TS-TD11; ARCH-MATCH17/18; 5.17; stage7.

### 6.39.17. Accessibility and manual checks (ARCH-TEST17)

Alternatives: Axe passing certifies WCAG or all 3D accessibility.

**Принято:** Use axe adapter candidate for ordinary DOM states menu/forms/HUD/dialog/feedback; review violations and incomplete/manual items. Manual keyboard/focus not obscured, screen reader NVDA/VoiceOver where available, 200% zoom, 320 CSS px ordinary UI reflow, long locale strings, noncolor cues, actual HUD contrast, reduced motion/flash and muted audio, pointer lock and drag alternatives. Verify actual browser focus/portal/fullscreen and hardware controls. WCAG 2.2 A/AA engineering reference not conformance claim; spatial accessibility limits explicit. Stage13 formal matrix and real-device evidence.

Основания: TS-TD13; ARCH-UI18; 5.18.

### 6.39.18. Diagnostics ownership and privacy (ARCH-TEST18)

Alternatives: Game imports Performance API or global logger; debug panel exposes full state.

**Принято:** Game/Engine expose bounded semantic facts/counters or explicitly injected neutral observation hooks only if needed; no wall-clock measurement or browser/Node/network dependency in Game. Match times public step/frame externally and owns scoped diagnostics; Presentation owns render/audio counts, Core neutral browser clock/resource instrumentation. Optional diagnostics panel receives scoped read-only facts; private developer headless harness may inspect full state outside participant UI. No rule change, capability escalation or debug mutation. Bounded aggregation/ring, sample rate/cost explicit, no raw invite/IP/SDP/hidden facts or full world per frame, no external telemetry. Unavailable metric unknown, distinguish measurement/estimate.

Основания: TS-TD15/16; ARCH-CO12; ARCH-MATCH15; ARCH-FEAT13.

### 6.39.19. Performance scenarios and budgets (ARCH-TEST19)

Alternatives: Benchmark empty scene on CI and report 60 FPS; sum independent p95s.

**Принято:** Preserve W0/W1/W2/W3 candidate scenarios 5.21: W0 facility/operator, W1 100 components/25 dynamic bodies/12 active joints, W2 300/75/40 two participants and active mechanisms, W3 600/150/80 exploratory. Actual fixture validated against GDD in 8/11, not hard limits. Low W1 30 FPS profile, Target/High W2 60 FPS, W3 failure envelope. Record hardware/OS/browser/GPU/power/refresh/viewport/render buffer/seed/config, cold/warm, actual scene counts, 3 runs 10s warmup+60s steady candidate. Measure Game inclusive physics p95<=5ms Target/8ms Low, p99<=10/14; Rapier subset p95<=3/5 if available, no additive double count. Frame p95<=20/37ms and p99<=34/67, avg>=58/29 candidate on specified profiles, backlog/time discarded, visible latency and stall counts. Separate burst, snapshot, startup, memory, audio and soak. No absolute FPS gate on variable shared CI; actual hardware stage13.

Основания: TS-TD16/17; 5.21; ARCH-TIME/RENDER/MEDIA/HIST.

### 6.39.20. Reports and failure classification (ARCH-TEST20)

Alternatives: Retries erase failure; screenshots/traces published with user data.

**Принято:** Record build, exact config/seed/path, assertion, failure context, runner/browser and test counts. Distinguish passed, failed, flaky, skipped, unsupported/not run; bounded retry for diagnosis, first failure retained, critical flaky/unsupported cannot count as passed. Vitest and Playwright HTML/JUnit candidates, trace/screenshot on failure/first retry, synthetic data and artifact minimization/access/retention stage14. No arbitrary sleep or test-order coupling. Coverage candidate core lines 80%, branches 70% after baseline, include unexecuted project-owned modules where supported, exclude justified generated/test/vendor, validate source maps. Coverage not native WASM/internal solver or semantic completeness. No aggregate app threshold before baseline.

Основания: TS-TD14/18/19.

### 6.39.21. Verification commands and release evidence (ARCH-TEST21)

Alternatives: One verify command silently autofixes and reports skipped tests as success.

**Принято:** Use agreed root scripts typecheck:engine/game/client/tools, lint, format:check, test, test:coverage, test:e2e, build and check; test:watch/bench/network:real optional as previously selected. Define check baseline nonmutating source verification (may write generated artifacts), all static contexts, architecture tests and fast unit/integration; production build and E2E explicit required gates before release. Actual script composition, CI 14 and test matrix 13, no workflow/config creation now. Upstream changes verify affected consumers; critical open risks require scenario evidence or explicit approved change, not automatic acceptance. Stage8 technical feasibility, 9 install/foundation, 11 implementation and 13 full validation, 14 CI and 15 release. Stage6 checks documentation only.

Основания: ARCH-RP; ARCH-STYLE18/19; TS-TD19/20; Blind verification.

### 6.39.22. File layout and final handoff (ARCH-TEST22)

Alternatives: Create one file per risk or empty directories now.

**Принято:** Keep engine/tests, game/tests, apps/client/tests and root tests/architecture and tests/e2e, root vitest.config.ts/playwright.config.ts previously planned. Candidate representative paths and owner responsibilities below, no empty scaffold or mandatory file per test. Reuse earlier Match diagnostics and Core clock/Presentation resource metrics rather than new global diagnostics package. Actual test naming, source import graph, fixtures and scripts stage9/11, critical trace matrix 6.42/13. No code/config/install/test/benchmark/Blind modifications. Next 6.40 Documentation & AI Architecture.

Основания: ARCH-RP; ARCH-MD17; ARCH-STYLE19; TS-TD20.

## 4. Projected test organization

```text
engine/tests/
  ├── math/geometry.test.ts
  ├── ecs/worldIsolation.test.ts
  ├── physics/compoundBody.test.ts
  ├── physics/constraints.test.ts
  ├── physics/checkpoint.test.ts
  └── physics/resourceLifecycle.test.ts
game/tests/
  ├── fixtures/createGameScenario.ts
  ├── game/publicApi.test.ts
  ├── commands/admission.test.ts
  ├── construction/structuralGraph.test.ts
  ├── machines/mechanicalWork.test.ts
  ├── energy/energyAccounting.test.ts
  ├── automation/signalDelay.test.ts
  ├── damage/destruction.test.ts
  ├── anomalies/localGravity.test.ts
  ├── modes/modeRules.test.ts
  ├── blueprints/blueprintRoundTrip.test.ts
  ├── state/snapshotContinuation.test.ts
  ├── state/historyRetention.test.ts
  ├── state/participantScope.test.ts
  └── properties/gameInvariants.property.test.ts
apps/client/tests/
  ├── core/input.test.ts
  ├── core/resourceLifecycle.test.ts
  ├── core/storageCodec.test.ts
  ├── core/setupLifecycle.test.ts
  ├── match/runner.test.ts
  ├── match/sessionLifecycle.test.ts
  ├── app/domainMappings.test.ts
  ├── app/stores.test.ts
  └── app/components.test.ts
tests/architecture/
  ├── architecture.test.ts
  ├── helpers/collectSourceEdges.ts
  ├── helpers/resolveSourceTarget.ts
  ├── helpers/checkDependencyGraph.ts
  ├── helpers/checkEnvironmentClosure.ts
  └── fixtures/README.md
tests/e2e/
  ├── bootstrap.spec.ts
  ├── soloGameplay.spec.ts
  ├── blueprints.spec.ts
  ├── settings.spec.ts
  ├── browserCapabilities.spec.ts
  └── accessibility.spec.ts
```

41 new candidate TS test/helper paths and one fixture README. The two root runner configurations vitest.config.ts and playwright.config.ts already planned in 6.2, not counted again. This is representative initial decomposition, not every future scenario/file; actual negative fixtures added with tests, not empty scaffolds. No production path added in this step. Diagnostics reuse existing core clock/Match diagnostics/Presentation owner paths. Owner-specific tests can inspect their own internals; cross-owner and E2E use public contract. Test helpers and negative fixtures excluded from production compilation/exports and generated dist.

## 5. Architecture verification algorithm

1. Enumerate all production roots and resolve actual context/owner per path, including unused files.
2. Parse TS and Vue script/script setup; collect static imports/exports, type expressions, dynamic literals, directives and prohibited unresolved constructs; handle actual SFC external sources and explicit asset/glob rules.
3. Resolve target with actual configured context; canonicalize filesystem identity; classify external package root/subpath, public alias vs deep/traversal, kind and owner. Fail unresolved source imports.
4. Check direct allowlist and public boundary, then SCC/DFS for type-inclusive graph; separate runtime and declaration closure from all relevant roots. Report source, location, edge and path to violation.
5. Check explicit ambient contexts/restricted globals, actual Node headless behavior, build generated resolution where needed. Keep vendor type/runtime evidence distinct.
6. Run negative fixtures for each forbidden edge family and positive fixtures for allowed cases. Unknown parser/resolve behavior remains a blocker, not silent skip.

| Negative case | Required result |
| --- | --- |
| Game imports browser or network, even type-only | Reject |
| Engine imports Game | Reject |
| Client imports @game/* or traverses to internals | Reject |
| Shared imports feature/store/domain | Reject |
| Feature imports sibling feature or overlay | Reject |
| Reexport or literal dynamic import hides forbidden edge | Reject |
| Same-owner circular dependency | Reject |
| Unresolved/nonliteral production import | Reject unless explicit approved mechanism |
| Unreachable production file violates boundary | Reject |
| Test/fixture imported by production | Reject |

No new graph plugin. Actual TS/SFC parser integration and resolver correctness 9; consolidated full allowlists 6.41. Static graph cannot prove arbitrary third-party runtime behavior or absence of all side effects; real import/init/step/dispose tests required.

## 6. Critical scenario coverage

| Scenario family | Main oracle | Design source |
| --- | --- | --- |
| Math/frame/unit | Known transforms, finite/degenerate handling | 6.6 |
| ECS isolation/identity | Exact semantic IDs, world-local handles | 6.7/6.11 |
| Compound/split/merge | Actual mass, COM, momentum, mapping and cleanup | 6.8/6.17 |
| Timing/commands | Tick count, order, once-only discrete actions, rejection | 6.9/6.13/6.14 |
| Interaction/custody | Unique item custody, scope, no duplicate mass | 6.15 |
| Construction | Atomic expected reject, exact debit and topology | 6.16/6.17/6.23 |
| Machines/energy | Actual grant/work/settlement, bounded sources/sinks | 6.18/6.19 |
| Signals/automation | Registered delay, availability, arbitration | 6.20 |
| Damage/destruction | Hit dedup, P8 failure set, preserved identities | 6.21 |
| Anomalies | Base/effective acceleration, no duplicate gravity/work | 6.22 |
| Modes | Phase timing, budget, draw/defeat priority | 6.23 |
| Blueprint | Local references, new IDs, no live state or bypass | 6.24/6.32 |
| Snapshot/history | Trusted provenance, failed restore, exact pending state, next-step | 6.25/6.26 |
| Participant state | Scope, unknown, independent replacement, no hidden facts | 6.27 |
| Client/Match | Ordered intent, actual readiness, bounded debt, cleanup | 6.28–6.37 |

Full critical risk traceability is a 6.42/13 deliverable; this table is grouped coverage plan, not claim every risk already mapped to a runnable test. Test scenario record candidate fields: scenarioId, decision/requirement/risk references, setup/config, action sequence and boundary, expected oracle, tolerance justification where physical, cleanup and evidence status. Fail expected rejection if canonical affected facts changed; unexpected solver fault stops simulation. Physics conservation only within defined modeled system and external impulse/work/loss assumptions. Use exact equality for IDs/counts/phase/order; scale-aware numerical tolerance for physical quantities selected from requirements/analytical fixtures, not fitted to observed failure. Check q and -q equivalent orientation. No universal epsilon or deterministic cross-platform guarantee.

## 7. Performance and diagnostic evidence

| Scenario | Components / dynamic bodies / active joints | Purpose |
| --- | --- | --- |
| W0 | facility/operator | baseline |
| W1 | 100 / 25 / 12 | Low |
| W2 | 300 / 75 / 40 | Target/High, two participants and active mechanisms |
| W3 | 600 / 150 / 80 | exploratory stress |

Candidate 5.21 targets, not measurements:

| Metric | Target/High W2 | Low W1 |
| --- | --- | --- |
| Average FPS on defined profile | >=58 | >=29 |
| p95 frame interval | <=20 ms | <=37 ms |
| p99 frame interval | <=34 ms | <=67 ms |
| Game inclusive tick p95 / p99 | <=5 / 10 ms | <=8 / 14 ms |
| Physics subset p95 | <=3 ms | <=5 ms |
| Local input receipt→visible result p95 | <=50 ms | <=100 ms |
| Attributable live CPU-side data | <=512 MiB | <=256 MiB |
| Estimated GPU allocation | <=256 MiB (High 384) | <=128 MiB |

Additional candidate gates 5.21: steady foreground processed simulation time >=99% of elapsed (separate accounting of clamp/discard), capture extra path p95<=2ms Target and restore p95<=100ms W2, history 30 ticks/20 entries/32MiB logical retained, W2 burst p99 frame<=67ms and recovery<=1s, 10 sessions/30min soak, W2 investigation peak 768MiB. Measure startup separately (menu <=2MiB, first Solo cumulative <=20MiB, dist <=100MiB, profile cold menu<=3s/first Solo<=12s/warm<=5s), decoded audio 24/48MiB and 32+8 voices candidates. All targets require specified actual profile, not capacities or release claims. W3 exploratory, not promise of support.

Use monotonic external clock (browser performance/Node tooling) outside Game. Count completed ticks and dropped external debt, per-callback total CPU, frame intervals, p50/p95/p99/max and sample count; distinguish inclusive tick and physics subset, don't add percentile values. Physics subphase timing only with explicitly approved neutral observational hook, not wall-time inside Game or changed rule input. GPU query optional asynchronous, discard disjoint samples, unknown if absent. Renderer counts not GPU time/VRAM; estimated/actual labeled. WASM allocated vs used, JS/CPU asset/decoded audio/temporary restore and GPU separately, no double count or exact heap-return promise. Profiling on/off overhead. Three repeats, 10s warmup +60s steady candidate, actual hardware and version metadata, longer soak, burst and cold/warm separately. No absolute FPS gate on shared CI.

## 8. Test execution and evidence gates

| Command candidate | Scope |
| --- | --- |
| typecheck:engine/game/client/tools | separate contexts |
| lint / format:check | nonmutating source checks |
| test | Vitest fast unit/integration and architecture |
| test:coverage | scoped V8 coverage |
| test:e2e | Playwright real browser against production build |
| build | actual static artifacts |
| check | agreed fast source verification aggregate |
| test:watch / test:bench / test:network:real | optional developer/controlled/manual as appropriate |

Actual scripts not created. Build and E2E required release gates separately; 14 decides CI. Coverage candidate core lines 80% and branches 70%, not current result/final release threshold. Reports retain first failure and explicit flaky/skipped/unsupported status; critical failure or missing evidence cannot count as passed. No source auto-fix in checks. Generated reports/artifacts local/restricted, synthetic test data; privacy/retention policy in 14. Browser tests include actual static base path, storage/permissions, accessibility; real devices/browser/network evidence separate. Stage 7 network protocol and impairment model, 8 feasibility, 9 actual installation/config, 11 implementation checks, 13 full QA matrix, 14 CI and 15 release. No current runtime evidence.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-TESTR01 | Static checks mistaken for runtime proof | Critical | 6.42/13 |
| ARCH-TESTR02 | Test ambient globals hide headless dependency | Critical | 9/11 |
| ARCH-TESTR03 | Architecture resolver misses alias/relative/type/reexport/SFC edge | Critical | 9/12 |
| ARCH-TESTR04 | Unresolved imports or unreachable sources silently skipped | Critical | 9/12 |
| ARCH-TESTR05 | Dynamic/require/glob/ambient escape bypasses allowlist | Critical | 9/12 |
| ARCH-TESTR06 | Public API boundary not checked by cross-owner test | Critical | 11/12 |
| ARCH-TESTR07 | Mock solver treated as actual physics evidence | Critical | 8/11 |
| ARCH-TESTR08 | Wrong physical tolerance hides momentum/topology failure | Critical | 8/13 |
| ARCH-TESTR09 | Structural approximation treated as exact weld force | Critical | 8/11 |
| ARCH-TESTR10 | Expected rejection mutates canonical state undetected | Critical | 11/13 |
| ARCH-TESTR11 | Generator unbounded or unsafe native byte fuzz | Critical | 11 |
| ARCH-TESTR12 | Restore boundary passes but next-step fails | Critical | 8/11 |
| ARCH-TESTR13 | Hidden participant facts leak via test/debug UI | Critical | 7/11 |
| ARCH-TESTR14 | Runner repeats commands or counts failed tick | Critical | 11 |
| ARCH-TESTR15 | Fake timer/synthetic input misrepresented as browser evidence | Critical | 11/13 |
| ARCH-TESTR16 | Mock store/DB claims real transaction correctness | Critical | 11 |
| ARCH-TESTR17 | Test hook grants release mutation privilege | Critical | 12/15 |
| ARCH-TESTR18 | Network adapter results mistaken for NAT/WebRTC proof | Critical | 7/8/13 |
| ARCH-TESTR19 | Diagnostic observer changes rule input or exposes secrets | Critical | 11/13 |
| ARCH-TESTR20 | Critical flaky/skipped case counted as passed | Critical | 13/14 |
| ARCH-TESTR21 | Test package/SDK actual compatibility unverified | Critical | 8/9 |
| ARCH-TESTR22 | Coverage target substitutes for semantic assertions | High | 13 |
| ARCH-TESTR23 | Perf sample/profile or percentile calculation misleading | High | 13 |
| ARCH-TESTR24 | Unbounded reports/diagnostics or memory double count | High | 13/14 |
| ARCH-TESTR25 | Axe result overstated as accessibility conformance | High | 13/15 |
| ARCH-TESTR26 | Candidate workload mistaken for hard gameplay cap | High | 6.42/13 |
| ARCH-TESTR27 | Risk-to-scenario trace incomplete or naming drifts | High | 6.42/13 |
| ARCH-TESTR28 | Blind verification mistaken for tested RP | High | 9/11 |

28 records, 21 critical and 7 high, all open; overlaps prior design risks possible.

## 10. Result

22 decisions ARCH-TEST01–22. Independent candidates: test project separation, AST/canonical resolver and negative fixtures, representative test path decomposition, scenario trace record, explicit numerical oracle policy and fast check composition. Existing tools and workload candidates preserved. Exact parser/runner/SDK compatibility, test fixtures/tolerances, performance/accessibility and full critical trace coverage remain unverified. No source/config/install/test/benchmark/workflow/Blind changes. Next 6.40 Documentation & AI Architecture.
