# 6.37 — Application Lifecycle & Setup

**Проект:** Rivet Paradox.  
**Блок:** Client Application Architecture, 5/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Modules](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Client Core](28-client-core-and-platform.md), [Input](29-input-and-action-architecture.md), [Media](31-assets-resources-and-audio.md), [Storage](32-storage-and-serialization.md), [Match](33-match-and-session-architecture.md), [App layers](34-application-layers-and-domain.md), [Features](35-features-and-application-stores.md), [Shared UI](36-shared-ui-and-design-system.md), [Performance](../05-tech-stack/21-performance-and-deployment.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected actual source and docs.

| Reference | Observed | Adaptation |
| --- | --- | --- |
| [main.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/main.ts) | app, Pinia, registry, preMount, router.isReady, mount, postMount | explicit owner; shell may mount before route ready |
| [App.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/App.vue) | loader always, RouterView gated, native orientation and online providers | preserve gating, omit native/online setup |
| [appSetup.registry.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/setup/appSetup.registry.ts) | concrete platform/interface modules | explicit dependencies, RP registry |
| [setupLifecycle.runner.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/app/setup/lifecycle/setupLifecycle.runner.ts) | sequential preMount, concurrent blocking, detached background, retry failed blocking | bounded per-instance attempts and cleanup |
| setupLifecycle.type.ts/state.ts/useSetupLifecycle.ts | key+phase+mode, module-level reactive status, computed readiness | neutral instance, read-only Vue adapter |
| input.setup.ts, view.setup.ts | preMount Input.start and native orientation/status bar setup | actual DOM root before input start, web only |
| audio.setup.ts, language.setup.ts | user activation listeners, blocking preload/language and loader callbacks | audio nonblocking, single preferences envelope, bundled locale |
| [ProviderLoaderApp.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/providers/ProviderLoaderApp.vue) | global loader Input trap and capture keydown | scoped layer with native/Reka semantics, no blanket key interception |
| [app-lifecycle.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/app-lifecycle.md) | readiness/retry/loader scope/errors | retain separation, explicit cancel/dispose and visible fatal shell |

Blind runner does not implement full cancellation/teardown dependency graph; not a tested RP implementation. Intentional adaptations above follow existing stage 6 choices, not new runtime requirements. No SDK version updates.

## 2. Invariants

One app lifetime owner, one idle Match coordinator, no active Game or network at startup. Core generic runner knows no App or concrete SDK. Phase != execution mode != readiness != loader visibility. Scope-bound resources and generation-checked attempts. Required failure cannot silently become ready. Optional capability failure does not block unrelated menu. No import-time effects; no claimed persistence or cleanup guarantee beyond actual evidence.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-SETUP01 | Composition ownership |
| ARCH-SETUP02 | Lifecycle contract |
| ARCH-SETUP03 | Registry validation and scheduling |
| ARCH-SETUP04 | PreMount and fallback shell |
| ARCH-SETUP05 | Router and shell mounting |
| ARCH-SETUP06 | PostMount readiness |
| ARCH-SETUP07 | Concrete setup plan |
| ARCH-SETUP08 | Preference application and locale |
| ARCH-SETUP09 | Input and viewport lifecycle |
| ARCH-SETUP10 | Match integration and subscriptions |
| ARCH-SETUP11 | Media, audio and storage readiness |
| ARCH-SETUP12 | Loader and progress ownership |
| ARCH-SETUP13 | Expected errors and degradation |
| ARCH-SETUP14 | Retry and cancellation |
| ARCH-SETUP15 | Resource registration and partial failure |
| ARCH-SETUP16 | Application disposal |
| ARCH-SETUP17 | Capability injection and dependency direction |
| ARCH-SETUP18 | Diagnostics and performance |
| ARCH-SETUP19 | File layout and verification |

### 6.37.1. Composition ownership (ARCH-SETUP01)

Alternatives: Global module singletons or Vue component owns all tools.

**Принято:** main.ts is composition root and owns one application lifetime. Preserve Blind createApp, createPinia, registry, preMount, router, mount, postMount order with explicit owner factory. Core/app/setup/lifecycle generic, App/setup concrete tasks. Bootstrap may compose Core, Match, Presentation, Game public factories, Config and Assets according to ARCH-MD05; App/setup receives narrow supplied capabilities, never imports Presentation or Engine. Match created idle via composition, owns sessions. No global mutable service locator; no IO/listener/context on import. Multiple isolated instances in tests, one mounted app baseline.

Основания: ARCH-MD05/08/09; ARCH-CORE06/18; Blind main.ts.

### 6.37.2. Lifecycle contract (ARCH-SETUP02)

Alternatives: Copy module-level setupState and registry.

**Принято:** Preserve iSetup key/preMount/postMount shape and blocking/background distinction, but factory creates per-app runner and owned read state. Candidate task identity phase+key, explicit dependencies, attempt token, cancellation signal and cleanup registration capability. Task result distinguishes ready, approved fallback, failed, cancelled; unexpected exception classified, bounded diagnostics. Sync or async callbacks allowed; no arbitrary task registration after start. Runner has no Vue/Pinia/Router or concrete tool imports. useSetupLifecycle is optional narrow Vue adapter reading owner via injected port, no singleton. Exact API naming reconciled 6.41.

Основания: Blind setupLifecycle.type/state/runner; ARCH-CORE18; ARCH-CO13/16.

### 6.37.3. Registry validation and scheduling (ARCH-SETUP03)

Alternatives: Run Promise.all over tasks and rely on source order.

**Принято:** Validate unique task keys/phases, referenced dependencies, acyclic graph and phase legality before executing effects. preMount sequential stable registry/topological order; postMount limited independent concurrency (initial candidate 2 tasks, measure); eligible only when dependencies committed ready/accepted fallback. A blocking task cannot depend on background task; preMount cannot depend on postMount. Dependencies on optional capabilities require explicit supported fallback or task promoted to blocking where actually essential. Stable scheduling ties by registry order, no guarantee concurrent completion order. No dynamic plugin/scheduler framework. Blocked descendants explicit, unrelated tasks may continue if safe.

Основания: Blind runPreMountSetup/runPostMountSetup; ARCH-CO; ARCH-MEDIA05.

### 6.37.4. PreMount and fallback shell (ARCH-SETUP04)

Alternatives: Wait for all assets/route network before any visible error; console-only fatal.

**Принято:** PreMount validates owner/config, creates app tools and preferences repository, reads bounded preferences once, chooses supported effective locale with bundled fallback, applies root relative scale/comfort/theme and installs required framework plugins before mount. Only cheap required work; no Game, GPU, DB library scan, network, audio activation or asset-heavy decode. Each step registers cleanup at acquisition. Fatal preMount/mount/router failures visible through minimal trusted bootstrap error shell even if Vue root cannot mount; use textContent, accessible retry/reload, no raw error or HTML. Failure cleanup precedes retry/new app; no console-only UX. Static boot message fallback if i18n unavailable. Exact static HTML composition stage9.

Основания: ARCH-STORE04/06; ARCH-UI06/16; ARCH-MEDIA04; Blind fatal preMount.

### 6.37.5. Router and shell mounting (ARCH-SETUP05)

Alternatives: Router readiness can indefinitely prevent loader; route mounts Game implicitly.

**Принято:** Create Pinia explicitly and install before accessing stores; configure i18n and router via root composition. Await initial router resolution before normal route rendering, with bounded startup policy; mount shell and loader as soon as required preMount complete, independent of lazy route chunk if feasible. Intentional refinement to Blind: mounting shell need not wait for route isReady; guard route UI with actual router-ready and blocking gates. Route records and guards read neutral facts only; direct game/lobby URL without context safe recovery, no implicit Game creation. If initial navigation rejects, shell shows actual retry/return path; if mount itself fails use bootstrap fallback. No network invite processing before stage7. Actual Vue Router timing and error handling verify 9/11.

Основания: ARCH-APP03–06; Blind main.ts/App.vue; ARCH-FEAT07.

### 6.37.6. PostMount readiness (ARCH-SETUP06)

Alternatives: Every startup task blocking; isReady from empty every before postMount.

**Принято:** Register expected blocking tasks before starting; explicit lifecycle states created/preMount/mounted/starting/ready/failed/disposing/disposed, task states waiting/running/ready/degraded/error/blocked/cancelled. App ready iff shell mounted, initial route resolution valid (or explicit safe route fallback), postMount started, required tasks ready or approved degraded-with-capability, and owner live. Zero blocking tasks ready only after required gates. Failure cannot become ready by simply dropping task. Background failure never blocks menu; later optional capability status separate. App readiness, route loading, match starting/active, audio readiness and loader visibility independent. No rerun all on every navigation.

Основания: Blind setupLifecycle.state; ARCH-CORE07/18; ARCH-MATCH06.

### 6.37.7. Concrete setup plan (ARCH-SETUP07)

Alternatives: Copy Blind native environment/gameModes API and blocking audio.

**Принято:** Registry concrete tasks: preferences preMount load/defaults; locale preMount bundled effective language/i18n; appearance preMount theme/scale/comfort; platform/view preMount capability construction and postMount root observation; input postMount blocking after mounted root (start UI context only); match postMount blocking bind idle coordinator read ports and current preferences, no Game start; menuAssets postMount blocking only assets essential to readable menu, approved fallback; audio postMount background encoded UI sound preparation/listener capability, no mandatory context; blueprint library on demand, optional background open only measured/explicit need. No remote gameModes request; pure public mode options resolve locally. No native orientation/mobile status bar/keepAwake setup or environment endpoint. Actual tasks may merge if dependencies preserved.

Основания: Blind registry/input/audio/language/view setup; ARCH-MATCH03; ARCH-FEAT07; ARCH-MEDIA04.

### 6.37.8. Preference application and locale (ARCH-SETUP08)

Alternatives: Each setup reads own storage and writes defaults on startup.

**Принято:** Read preferences envelope once via settings repository, validate/migrate per 6.32; distinguish missing/corrupt/future/unavailable, retain original where required. Apply effective safe defaults, report desired/effective/persisted status; no automatic overwrite invalid/future value. Locale bundled en fallback candidate and supported ru as roadmap permits, use Config policy and Vue I18n plugin, document lang and relevant Reka locale labels after ready; no duplicated Language Store. Appearance applies CSS scale once and system comfort preference with explicit override, no Game rule changes. Input mapping applies validated complete profile atomically before UI use. Subsequent changes feature/setup narrow effect path and coalesced store save, one owner per effect, no stale completion overwrites newer choice.

Основания: ARCH-STORE04–06; ARCH-FEAT15; ARCH-UI06/16/18.

### 6.37.9. Input and viewport lifecycle (ARCH-SETUP09)

Alternatives: Start global gameplay inputs before mount as Blind; loader catches all keys.

**Принято:** Prepare Input tool without listeners during construction; start one app-owned source registration after actual DOM root exists, register UI context and native controls policy, no gameplay binding until Match. Loader/overlay uses scoped input layer only when truly blocking, native/Reka semantics own focus and activation; no blanket document key interception or duplicate traps. View tool observes actual root/visibility/resize through one owner, no forced pointer lock/fullscreen or permission on startup. App-wide blur/visibility notifications delivered as facts, Match chooses session policy. On release cancel exact sessions/listeners and scope handles; fresh user press and no auto recapture. App shell usable without gameplay canvas.

Основания: ARCH-INPUT08/13–15; ARCH-UI09/10/14; ARCH-MATCH14; Blind input.setup/ProviderLoaderApp.

### 6.37.10. Match integration and subscriptions (ARCH-SETUP10)

Alternatives: Create Game as startup blocking task; store calls Match lifecycle.

**Принято:** Bootstrap supplies idle Match coordinator and narrow read/intent/binding ports. Setup binds read-only Session/Gameplay Store subscriptions once, initializes from coherent current read or explicit idle status, owns unsubscribe; generation change invalidates old actionable Workspace/Gameplay data before new read. Feature/setup invoke allowed lifecycle/intent, no store mutation capability. App readiness can coexist with absent/unsupported gameplay capability; Solo start separately validates mode and creates Game through Match, prepares required scene/assets and input. No network init on startup/Solo, no mock lobby, no renderer loop. App-lifetime settings/media/storage remain independent of session exit.

Основания: ARCH-MATCH02–07/15/19; ARCH-FEAT05/18; ARCH-APP02.

### 6.37.11. Media, audio and storage readiness (ARCH-SETUP11)

Alternatives: Preload all models/audio and open DB before menu.

**Принято:** Bootstrap essential UI assets only, then per-context required resources in Match; optional prefetch bounded and cancellable, no mandatory full asset cache. Audio tool factory does not create context; explicit supported trusted user gesture triggers activate promptly before unrelated await, no automatic retry storm; blocked/denied/optional decode nonfatal. UI activation listener or explicit button owned once and cleaned, no false ready if context merely exists. Settings LocalStorage failure degraded; IndexedDB library lazily opened through owner repository on demand; no persistent checkpoint. Graphics backend capability can be checked without assuming actual WebGL ready, real renderer initialization at session start. Optional resource failures surface relevant capability, no hidden substitution.

Основания: ARCH-MEDIA04/12/13/20; ARCH-RENDER02; ARCH-STORE07/20.

### 6.37.12. Loader and progress ownership (ARCH-SETUP12)

Alternatives: Runner duplicates loader resource state; 100% from guessed percentages.

**Принято:** Runner owns factual setup task status; loader store receives bounded scoped summaries from runner/Match/media owner, not second scheduler or canonical readiness. ProviderLoaderApp mounted with shell and independently presents startup/session/operation scopes; normal app route gating only startup readiness. Determinate progress only known completed/total of same defined unit, bytes/task counts not mixed; otherwise indeterminate and no aria-valuenow. Failure reason + safe retry/cancel/return actions. No artificial task delay or progress to 100 before success; optional short visual exit transition does not delay capability or block input after actual owner release. Reduced motion static and accessible status, avoid noisy announcements. Clear only own scope/generation, callbacks outside store. Background tasks do not acquire global blocking layer by default.

Основания: Blind app-lifecycle and ProviderLoaderApp; ARCH-FEAT17; ARCH-UI18.

### 6.37.13. Expected errors and degradation (ARCH-SETUP13)

Alternatives: Catch/log then mark loaded; fatal all errors.

**Принято:** Classify required recoverable, approved degraded, fatal bootstrap/owner integrity, optional capability failure and cancellation. Safe fallback explicit in task contract and status, e.g. memory preferences, supported bundled locale, no audio; missing required menu semantics not success. Dependency failure prevents dependent start, preserve independent ready owners when safe. Provide localized code/action and bounded diagnostic, no raw data/secrets or native stack as UI. Fatal invalid owner stops admission and cleans up; full restart/reload path, no auto retry of side effects. Initial route chunk failure distinct from Game failure. Later failure of required live capability handled by actual owner, not silently rewrite startup task success or globally recreate App.

Основания: Blind errors section; ARCH-CORE07; ARCH-MATCH18; ARCH-STORE20.

### 6.37.14. Retry and cancellation (ARCH-SETUP14)

Alternatives: Retry any task concurrently; timeout implies underlying work cancelled.

**Принято:** Explicit retry only eligible failed task or documented recovery group after cleanup; one active attempt per task, unique token and owner generation. Recheck dependencies and budget. Keep successful independent task leases; retry blocked descendants when prerequisites succeed, no duplicate watchers/contexts. If failed task invalidates ready dependents, quiesce/release dependent subtree in reverse order before retry or require full restart; no generic hot reconfiguration framework. Cancel stops new admission, abort supported work, mark attempt obsolete; underlying nonabortable promise may complete later, dispose acquired resources exactly once, never publish ready. Timeout is bounded UI wait/diagnostic, not proof stopped work; no overlapping unsafe retry until ownership settled. Explicit cancel and failure remain distinct.

Основания: Blind retryPostMountSetup; ARCH-CORE08; ARCH-MEDIA08; ARCH-CO14/16.

### 6.37.15. Resource registration and partial failure (ARCH-SETUP15)

Alternatives: Task returns disposer only on success; leak resources acquired before throw.

**Принято:** Register cleanup immediately at each successful acquisition within attempt scope, including subscriptions, listeners, leases and tool factories; synchronous registration before next await. Commit task transfers registered cleanup to app lifetime owner only after current attempt validated. Failure/cancel releases acquired resources in reverse acquisition/dependency order, independent tasks track their own ownership. Late resource register for obsolete scope immediately releases it via actual owner, no resurrection. Disposer idempotent and may be async; aggregate bounded cleanup diagnostics, continue independent cleanup, failed disposal not falsely claim fully released. No generic transaction or guarantee rollback of committed user data. Shared dependencies released by actual lease owners.

Основания: ARCH-CO14/16; ARCH-MEDIA07/08; ARCH-MATCH06.

### 6.37.16. Application disposal (ARCH-SETUP16)

Alternatives: Unmount Vue only; page unload always completes async save.

**Принято:** Explicit app owner dispose: stop new setup/feature/session admission, invalidate generations, cancel pending tasks; while valid capabilities remain, leave/dispose Match and neutralize/revoke input; detach app read/watch bindings and cancel overlay scopes; unmount Vue to release component roots; dispose owned tools in dependency-safe reverse acquisition order (Input/View, repositories, Media/Audio coordinated by actual buffer/voice leases, other owners), release Pinia and plugin references. Actual order from ownership graph, not fixed universal destructor list; Audio voices before buffers/context close, render instances before asset leases, dependent cleanup before provider removal. Close DB connections, remove DOM listeners/timers/URLs, aggregate failures. Committed storage writes remain, no full snapshot or unload durability promise. pagehide/visibility and BFCache not treated as guaranteed app destruction; lifecycle adapter policy verify real browser. HMR explicit disposal only where dev adapter supports, no hidden Game restore.

Основания: ARCH-CORE06/08; ARCH-MEDIA20; ARCH-MATCH19; ARCH-STORE20; ARCH-FEAT18.

### 6.37.17. Capability injection and dependency direction (ARCH-SETUP17)

Alternatives: Core runner imports stores; setup imports renderer; global aggregate context.

**Принято:** Core lifecycle takes neutral task callbacks and exposes copied status/read-only subscription, no concrete App. Bootstrap composes actual tool owners, registries and Match/Presentation factories and passes restricted ports to App setup; setup may use permitted features/stores/domain/shared and Core/Config/Match per ARCH-MD12. Root provides typed injection keys for specific consumer capabilities, not one public mutable context. Vue adapter observes neutral runner state and disposes subscription, no lifecycle mutation in Shared. Provider reads status and invokes explicit retry operation via owner port, not task internals. No circular imports or type-only bypass. Same rules for async imports; actual graph review 6.41.

Основания: ARCH-MD05/11/12/18; ARCH-APP02/18; ARCH-UI14.

### 6.37.18. Diagnostics and performance (ARCH-SETUP18)

Alternatives: Startup telemetry mandatory backend; count task completion as real timing evidence.

**Принято:** Measure external monotonic startup timings and task durations, time-to-menu-ready, route chunk, first Solo separately per 5.21, cold/warm, actual asset byte/decode metrics; no telemetry service, local bounded diagnostics only. Track operation attempts, cancellation/late cleanup, resource counts and subscription lifetime; never include private invite/user data or full Game state. Preserve candidate <=2 MiB menu, <=20 MiB cumulative first Solo, <=3s cold menu/<=12s first Solo/<=5s warm under specified profile, not measured. No universal timer wrapper for every function; exact limits/concurrency/timeout tuned by evidence. Do not equate loader animation with task performance.

Основания: 5.21; ARCH-MEDIA21; ARCH-MATCH22.

### 6.37.19. File layout and verification (ARCH-SETUP19)

Alternatives: Create empty scaffolds or claim Blind runtime proof.

**Принято:** Preserve core/app/setup/lifecycle and app/setup registry/interface/platform names where useful; add explicit application owner, bounded scheduler, scope cleanup and bootstrap fallback candidates. Existing main.ts/App.vue, router/providers/stores/features and assets remain previous paths, no duplication. Generic lifecycle tests fake async tasks and failures; browser integration tests actual Vue/Pinia/Router mount, startup without storage/audio/network, dependency/cleanup/retry races, viewport/input/locale, Solo separate readiness, dispose/restart/BFCache and performance. Exact API/library compatibility and startup budgets open; stages 6.38/39/41/42 and 8/9/11/13. No source/config/install or Blind changes. Completes Client Application Architecture 5/5.

Основания: ARCH-PR17/18; ARCH-CORE20; Blind app-lifecycle.

## 4. Projected file organization

```text
apps/client/src/
├── main.ts                          # prior entry, not counted
├── App.vue                          # prior root, not counted
├── core/app/setup/lifecycle/
│   ├── setupLifecycle.type.ts
│   ├── setupLifecycle.state.ts
│   ├── setupLifecycle.runner.ts
│   ├── validateSetupRegistry.ts
│   ├── scheduleSetupTasks.ts
│   ├── createSetupScope.ts
│   ├── disposeSetupScope.ts
│   ├── useSetupLifecycle.ts
│   └── index.ts
└── app/setup/
    ├── appSetup.registry.ts
    ├── appSetup.types.ts
    ├── createApplicationOwner.ts
    ├── disposeApplicationOwner.ts
    ├── showBootstrapError.ts
    ├── platform/
    │   └── view.setup.ts
    ├── interface/
    │   ├── preferences.setup.ts
    │   ├── locale.setup.ts
    │   ├── appearance.setup.ts
    │   ├── input.setup.ts
    │   ├── menuAssets.setup.ts
    │   └── audio.setup.ts
    └── match/
        ├── match.setup.ts
        └── bindMatchReadModels.ts
```

23 new candidate TypeScript paths (9 generic Core, 14 App setup). main.ts/App.vue, existing router/providers/stores and persistence files not counted. createApplicationOwner receives restricted ports; it does not import Presentation or Game runtime. Root main.ts composes concrete tools and Match/Presentation factories where allowed. No additional bootstrap package or native adapters. Exact folder naming/style reviewed 6.38/41. No scaffolds created.

## 5. Candidate setup task graph

Tasks keyed by phase + stable name; dependency completion means accepted actual readiness/fallback, not promise resolution alone. Shell mount and route-ready are outer gates, not synthetic completed tasks.

| Task | Phase / mode | Prerequisite | Readiness / fallback |
| --- | --- | --- | --- |
| preferences | preMount | owner tools | validated envelope or explicit in-memory defaults |
| locale | preMount | preferences | supported effective bundled locale |
| appearance | preMount | preferences | safe relative scale/theme/comfort |
| view | preMount | owner tools | neutral capability construction |
| viewRoot | postMount blocking | view, shell mounted | actual root binding and observation |
| input | postMount blocking | preferences, viewRoot | UI context active, no gameplay binding |
| match | postMount blocking | input, appearance, locale | idle coordinator read binding |
| menuAssets | postMount blocking | appearance, locale | required menu visuals or approved readable fallback |
| audio | postMount background | preferences, shell mounted | optional capability preparation, explicit gesture later |

Blueprint repository opens on explicit library use, not startup blocking. Mode options pure definitions; no network request. No Game/renderer/WebRTC initialization in registry. Actual task definitions may combine phases under same module key; unique phase+key. PreMount stable sequential; postMount up to 2 independent tasks candidate, bounded work, no blocking dependency on background. Registry validated before effects; no late dynamic insertion.

```mermaid
flowchart TD
 B[Bootstrap main.ts] --> A[App setup / owner]
 B --> M[Match / Presentation composition]
 B --> C[Core tools]
 B --> U[Vue / Pinia / Router / i18n]
 B --> X[Config / Assets]
 A --> L[Core lifecycle]
 A --> F[App feature / store ports]
 A --> M
 A --> C
 A --> X
 L --> N[Neutral Core contracts]
 C --> N
 M --> N
```

Abstract grouped graph, not a permission expansion. A→M denotes public Match capability only, not Presentation import. M group includes root composition of independent Match and Presentation, no reverse dependency. No framework imports Core. Actual type/SFC/reexport graph 6.41. Core runner receives callbacks, no App imports.

## 6. State and API candidates

```ts
type tSetupExecutionMode = 'blocking' | 'background';
type tSetupTaskState =
  | 'waiting' | 'running' | 'ready' | 'degraded'
  | 'error' | 'blocked' | 'cancelled';
interface iSetupTaskContext {
  readonly signal: AbortSignal;
  registerCleanup(cleanup: () => void | Promise<void>): void;
}
```

Illustrative client-side contract, not final TS or new Engine/Game type. Attempt identity and dependencies provided by neutral runner; signal advisory. Candidate createSetupLifecycle, runPreMountSetup, runPostMountSetup, getStatus, subscribeStatus, retryFailedSetup, cancel, dispose; useSetupLifecycle receives narrow read port. No module-level state. Application owner composes and delegates, not universal service locator.

| Readiness | Meaning |
| --- | --- |
| App ready | actual shell + route gate + required task results |
| Match ready | actual Game and required context prepared |
| Graphics ready | actual backend/viewport usable |
| Audio ready | actual compatible context/graph state; audible not guaranteed |
| Library ready | actual DB/repository availability |
| Loader visible | UI presentation, not authority |

Readiness formula: owner live AND shell mounted AND route resolved or explicit safe fallback AND postMount started AND every blocking task ready or approved degraded. Empty task list alone insufficient. Session startup failure after app ready doesn't reset bootstrap. App route shell may mount before initial router.isReady resolves; route content remains gated. Fatal preMount/mount uses minimal accessible text fallback, not console only. Router/locale API timing verify stage9/11.

## 7. Retry, cancellation and ownership

Example dependency A→B: A succeeds, B fails after acquiring listener and lease. Release B's partial scope in reverse acquisition order, keep A if valid. User retry B with fresh attempt; stale B result cannot publish or delete new state. If A fails before B starts, B blocked; retry A then unblock B. If A recovery invalidates already-ready B, quiesce/release dependent subtree or require full restart. Do not overlap unsafe attempts, promise timeout not actual cancellation.

Every resource registered immediately at acquisition, cleanup before next await; if attempt obsolete, late registration releases actual resource. Commit transfers ownership only when live attempt and dependencies valid. Dispose is idempotent and reports cleanup failures; no rollback of committed user storage. Background errors capability-local, not dropped silently. No retry loops or blanket restart.

## 8. Application shutdown

Stop admission and renew generation; cancel setup attempts. Dispose active Match while necessary capabilities still valid, including scoped input/presentation/audio and Game. Unsubscribe read/watch bindings, cancel scoped overlay and pending UI, unmount Vue (component cleanup), release app-owned tools in dependency-safe reverse order, Pinia and plugin ownership last where appropriate. Voice/instance stop precedes shared buffer/asset disposal, context close after dependent release. Actual ordering follows acquired resources, not unconditional calls on absent objects. App-wide settings/library survive normal session exit, DB closes on actual app dispose. Late nonabortable completions cleanup without publishing. Continue independent cleanup on error and report unresolved resources. No guaranteed unload async flush, no automatic checkpoint save, no assumption pagehide destroys app (BFCache). Verify browser lifecycle; HMR only explicit supported dev cleanup.

## 9. Verification gates

| Planned check | Expected |
| --- | --- |
| Duplicate/missing/cyclic/phase-incompatible task | Reject registry before effects |
| Blocking depends on background | Reject invalid plan |
| Zero blocking before mounted/postMount | Not ready prematurely |
| Independent tasks/concurrency limit | Dependencies and bounded admission respected |
| Failure during preMount or shell mount | Visible fallback and owned cleanup |
| Initial lazy route failure | Actual retry/return, no fake readiness |
| LocalStorage invalid/denied and locale fallback | Explicit effective/desired/persisted, original preserved |
| Audio blocked and DB unavailable | Menu remains usable, capability status truthful |
| Startup/Solo with network unavailable | No network init |
| Input mount/loader/portal/repeated setup | Single listener and native activation, no auto lock |
| Retry/late completion/cancel | No obsolete publication or duplicate acquisition |
| Failure after partial acquisition | Reverse cleanup and independent ready owners retained |
| Match read binding/reset/leave | Correct scope; no global Game state or leaked subscriber |
| App dispose/restart/HMR/BFCache | Owned cleanup; no hidden tick, verified actual policy |
| W1/W2 menu/first Solo performance | Measured cold/warm, task and resource budgets |

Candidate 5.21 menu <=2 MiB, cumulative first Solo <=20 MiB, cold menu <=3s/first Solo <=12s, warm <=5s under defined test profile; not measured. Exact task deadlines/concurrency, fallback assets, Vue Router/i18n/Pinia compatibility, BFCache/HMR and cleanup behavior require real tests. No runtime tests, source/config/install/Blind changes.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-SETUPR01 | Core lifecycle imports concrete App or Game | Critical | 6.41/12 |
| ARCH-SETUPR02 | Module singleton leaks state across app instances | Critical | 11 |
| ARCH-SETUPR03 | Import-time IO/listeners/AudioContext or network init | Critical | 11 |
| ARCH-SETUPR04 | Task dependency cycle/missing phase or blocking→background | Critical | 11 |
| ARCH-SETUPR05 | Early ready before shell or required tasks | Critical | 11 |
| ARCH-SETUPR06 | Fatal startup failure only logged, no recovery UI | Critical | 11 |
| ARCH-SETUPR07 | Router navigation implicitly creates/disposes Game | Critical | 11 |
| ARCH-SETUPR08 | Corrupt preferences overwritten during startup | Critical | 11 |
| ARCH-SETUPR09 | Audio/DB optional failure blocks required menu | Critical | 11 |
| ARCH-SETUPR10 | Duplicate input sources or global keyboard trap | Critical | 11 |
| ARCH-SETUPR11 | Setup binds mutable Game to Pinia or stale scope | Critical | 11 |
| ARCH-SETUPR12 | Loader progress/readiness diverges from actual owner | Critical | 11 |
| ARCH-SETUPR13 | Retry duplicates active task or uses invalid dependency | Critical | 11 |
| ARCH-SETUPR14 | Timeout mistaken for cancellation, late task resurrects owner | Critical | 11 |
| ARCH-SETUPR15 | Partial acquisition leaks resources before disposer registered | Critical | 11 |
| ARCH-SETUPR16 | Disposal closes shared resources before dependents | Critical | 11 |
| ARCH-SETUPR17 | Session exit destroys application tools | Critical | 11 |
| ARCH-SETUPR18 | Cleanup failure or storage commit falsely reported rolled back | Critical | 11 |
| ARCH-SETUPR19 | Actual Vue/Pinia/Router/i18n compatibility unverified | Critical | 9/11 |
| ARCH-SETUPR20 | Unbounded task concurrency/diagnostic growth | High | 13 |
| ARCH-SETUPR21 | Route/asset startup budget exceeds target | High | 13 |
| ARCH-SETUPR22 | BFCache/HMR/unload policy assumed without browser evidence | High | 11/13 |
| ARCH-SETUPR23 | Speculative setup framework expands scope | High | 6.42 |
| ARCH-SETUPR24 | Blind source mistaken for tested RP behavior | High | 9/11 |

24 records, 19 critical and 5 high, all open; overlaps prior design risks possible.

## 11. Result

19 decisions ARCH-SETUP01–19. Independent candidates: per-app lifecycle owner, validated dependency registry, bounded postMount scheduling, shell before initial route-ready where feasible, visible fatal fallback, explicit resource cleanup registration, separate readiness gates and deferred audio/DB/game/network startup. Exact API, concurrency/deadlines, browser behavior and performance unverified. No source/config/install/tests/Blind changes. Client Application Architecture 5/5 complete. Next 6.38 Code Style & Module Organization.
