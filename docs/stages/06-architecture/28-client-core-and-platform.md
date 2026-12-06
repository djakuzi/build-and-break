# 6.28 — Client Core & Platform

**Проект:** Rivet Paradox.
**Блок:** Client Core Architecture, 1/5.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Desktop web baseline; actual capability and browser verification open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Repository](02-repository-and-package-architecture.md), [Dependencies](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Time](09-time-and-simulation-infrastructure.md), [Participant state](27-participant-state-and-external-projections.md), [Target platform](../05-tech-stack/02-target-platform.md), [Input](../05-tech-stack/13-input-technologies.md), [Audio](../05-tech-stack/14-audio-technologies.md), [Storage](../05-tech-stack/16-storage-and-serialization.md), [Localization](../05-tech-stack/18-localization-and-accessibility.md), [Performance](../05-tech-stack/21-performance-and-deployment.md).

## 1. Reference evidence and scope

Read-only Blind branch feature/engine-math, commit 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Actual tree under apps/client/src/core has app, dom, http, input, lib, media, platform, types. The following exact sources were inspected:

| Blind source | Observed structure / behavior | Rivet adaptation |
| --- | --- | --- |
| [core-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/core-flow.md) | Core generic; runtime/adapter/tool; tool→runtime only; media obtains resource, tool uses it | Preserve boundaries and naming |
| [Client AGENTS](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/AGENTS.md) | Core and App separate; Game/Engine at root | Preserve, omit native platform and Host assumptions |
| [runtime.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/runtime/runtime.ts) | desktop/mobile/web detection, OS/device facts | Web-only runtime; capability-first, no native bridges |
| [resolver.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/adapter/resolver.ts) | typed registry/key selection | Preserve injected adapters; no mandatory multiruntime registry |
| [storage index](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/index.ts) and [tool](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/tool.ts) | module-level adapter selection; factory; async string store, JSON generic, Date.now cache | Explicit owner creation, strict validation above generic IO; no automatic timed cache |
| [view tool](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/view/tool.ts) | injected adapter, fullscreen and viewport orchestration | Browser viewport/fullscreen only |
| [frame scheduler](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/lib/scheduler/modules/createAnimationFrame.modules.ts) | one outstanding frame, cancel before request, clear ID before callback | Preserve cancellable semantics, locate browser calls under Platform to keep lib pure |
| [status types](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/types/status/index.ts) | pending/loaded/error type | Owner semantics first; neutral status only when shared |

Blind is reference for actual organization, not verified Rivet runtime. TS-TP01/09/10 fixes desktop web/static HTTPS and no mandatory cross-origin isolation. TS-TP15 actual capability gates. No native platform packaging, backend, package install or new SDK selection. This step defines shared infrastructure, owner boundaries and initial projected paths; Input, Renderer, Media/Audio, Storage and App lifecycle details deferred to 6.29–32/37.

## 2. Invariants

Core has no imports of App, Match, Presentation, Game, Engine, Config, Assets. Tool owns common semantics, adapter implementation and resources. Runtime describes environment only. Explicit creation and lifecycle, no side effects on import. Browser failure and unsupported capability explicit. Pure lib independent of SDK/framework. No game-specific action IDs, rules, asset names, localization strings or storage schemas in generic tools. No source-specific Game flags. Platform choices never modify simulation time or rules.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-CORE01 | Core ownership |
| ARCH-CORE02 | Platform target |
| ARCH-CORE03 | Runtime contract |
| ARCH-CORE04 | Adapter resolution |
| ARCH-CORE05 | Tool module convention |
| ARCH-CORE06 | Composition and lifetimes |
| ARCH-CORE07 | Results and diagnostics |
| ARCH-CORE08 | Async cancellation and resource ownership |
| ARCH-CORE09 | System capability tool |
| ARCH-CORE10 | View tool |
| ARCH-CORE11 | Clock and scheduling |
| ARCH-CORE12 | DOM utilities |
| ARCH-CORE13 | Pure lib and neutral types |
| ARCH-CORE14 | Input boundary |
| ARCH-CORE15 | Media, audio and assets boundary |
| ARCH-CORE16 | Storage and filesystem boundaries |
| ARCH-CORE17 | HTTP and communication boundary |
| ARCH-CORE18 | App infrastructure boundary |
| ARCH-CORE19 | Dependency and exports |
| ARCH-CORE20 | Verification and handoff |

### 6.28.1. Core ownership (ARCH-CORE01)

Alternatives: Move App services and Game-specific helpers into Core; separate universal SDK package.

**Принято:** Core provides reusable browser infrastructure, not gameplay/application orchestration. Preserve Blind core/app, dom, types, lib, platform, input, media; core/renderer remains candidate technical owner for 6.30; http only when justified. App, Match and Presentation consume narrow Core entrypoints; Core never imports those layers, Game, Engine, Config or Assets. Config/asset registries and parameters supplied by composition. No new packages/workspaces.

Основания: ARCH-RP; ARCH-MD09/10; Blind core-flow.

### 6.28.2. Platform target (ARCH-CORE02)

Alternatives: Copy Electron/Capacitor tools and detection; device identity selects simulation.

**Принято:** TS-TP01–04/09: ordinary desktop browser HTTPS (localhost development); keyboard/mouse; Windows/macOS primary, Linux/Safari supplementary according to prior matrix. Runtime web only for MVP. No Electron, Capacitor, native bridges, mobile packaging or dependency scaffolding. Browser capabilities measured independently of OS/device labels, no UA-based permission or Game rule. Fullscreen optional; no mandatory installation, SharedArrayBuffer or cross-origin isolation.

Основания: TS-TP01–10/15; ARCH-RP.

### 6.28.3. Runtime contract (ARCH-CORE03)

Alternatives: Runtime owns tool state; detect environment at import; use global mutable registry.

**Принято:** Retain platform/runtime and its type.ts/runtime.ts/index.ts convention. Explicit read/probe of supplied browser environment, neutral environment facts (runtime web, secure context, relevant capability availability; OS/device hints only if actually needed and explicitly advisory). Separate available API, attempted initialization, permission and operational readiness. No tool import, no resource acquisition, no permission prompt, no browser listeners at module import. Do not query high-entropy device data or assume supported OS means functional WebGL/storage/audio. Owner tools perform actual checks.

Основания: Blind runtime/runtime.ts; TS-TP06/15; ARCH-MD10.

### 6.28.4. Adapter resolution (ARCH-CORE04)

Alternatives: Global service locator; choose native implementation using UA; fallback masks errors.

**Принято:** Retain platform/adapter/{type.ts,resolver.ts,index.ts}. Generic typed resolution of explicitly supplied registry/key, reject missing implementation; for web-only tool use explicit web adapter factory without unnecessary resolver call. Alternate test adapter injected into factory, no mutable global registry or runtime swapping mid-operation. Future additional runtime only by approved scope and adapter semantics. No silent fallback for irreversible writes; optional degradation explicit result. Runtime knows nothing about tools, resolver depends on runtime only if resolving current runtime.

Основания: Blind adapter/resolver.ts; ARCH-MD10; ARCH-CO03/11.

### 6.28.5. Tool module convention (ARCH-CORE05)

Alternatives: One monolithic PlatformService; every tool has all folders; import-time global singleton.

**Принято:** Preserve Blind tool/<name>/{index.ts,tool.ts,type.ts,adapters/,helpers/,engines/,const.ts} as needed. index.ts exports explicit public factory/types, may compose default browser adapter when factory invoked; tool.ts owns common semantics/state/lifecycle, type.ts owns tool+adapter contracts, adapters own environment-specific calls, helpers/engines internal only. No mandatory empty folders. Generic tools independent of other tools by default; higher composition coordinates multiple capabilities. Private sibling imports, no root barrel inside. Do not expose native object except explicitly justified narrow technical boundary.

Основания: Blind core-flow; storage/index.ts and tool.ts; ARCH-MD10; ARCH-CO01/03.

### 6.28.6. Composition and lifetimes (ARCH-CORE06)

Alternatives: Copy Blind module-level tool instance; construct per Vue render; shared mutable process globals.

**Принято:** Select explicit application composition: create required tools once for owning app lifetime; inject narrow capabilities into App/Match/Presentation, not aggregate service locator. Session-specific listeners/loops/resources owned by actual consumer and disposed on session exit. No import-time IO, listener, timer, audio context or permission. Explicit start/stop/dispose where resource-owning, idempotent disposal, reverse cleanup on partial setup. Pure/stateless helpers need no lifecycle wrapper. Test can construct isolated instances with injected adapters. Lifecycle orchestration 6.37; no automatic Game pause from Core.

Основания: ARCH-CO13/14/16; ARCH-GAME22; TS-AU03; TS-TP14.

### 6.28.7. Results and diagnostics (ARCH-CORE07)

Alternatives: Return false for all failures; swallow quota or browser rejection; translate messages in Core.

**Принято:** Use owner-local typed discriminated result for expected unavailable/unsupported/denied/failed/cancelled as appropriate; success only after actual operation evidence. Not all APIs require same union: common neutral result/status leaves only where genuinely shared. Unexpected integrity/programming errors explicit and handled by owner boundary. Stable technical reason and safe bounded detail, no localization strings or game outcomes; App maps to localized feedback. Distinguish cancellation, unsupported capability, transient failure, invalid input and actual success; no raw stack/secret logging or telemetry by default.

Основания: ARCH-CO11/12; TS-TP15; TS-SS04; Blind core/types/status.

### 6.28.8. Async cancellation and resource ownership (ARCH-CORE08)

Alternatives: Timeout Promise.race assumed to cancel; late success overwrites new state; retry everything.

**Принято:** Accept AbortSignal where real operation supports it; owner tracks operation generation/lifetime and ignores/disposes stale completion where underlying browser API cannot abort. Timeout distinct from abort and actual completion; no claim failed timeout undoes external effect. Retry only explicit safe operation policy (write ambiguity not blindly retried). Subscriptions return idempotent unsubscribe; stable callback/target/options for removal, isolate listener failures at dispatch owner. Dispose stops owned timers/listeners and releases resources; async result cannot reactivate disposed owner. No central global cancellation bus.

Основания: ARCH-CO14–16; TS-TP14; TS-SS04; TS-AU04.

### 6.28.9. System capability tool (ARCH-CORE09)

Alternatives: One giant hardware fingerprint; OS detection guarantees support; poll everything.

**Принято:** platform/tool/system owns read-only environment/capability observations relevant to app (secure-context status, browser lifecycle visibility/focus facts and notifications where needed). Runtime supplies neutral environment probes; tools perform actual feature initialization and report own availability. No mandatory battery, vibration, clipboard, device enumeration, wake lock or OS version detection; no permission requests during startup probe. Lifecycle browser observation can be injected into Input/Match by composition, avoid cross-tool imports. Visibility and focus distinct; no gameplay scheduling policy here.

Основания: TS-TP06/14/15; ARCH-MD10; ARCH-TIME14/15.

### 6.28.10. View tool (ARCH-CORE10)

Alternatives: Viewport equals physical monitor; force fullscreen at startup; native status-bar/orientation APIs.

**Принято:** platform/tool/view owns browser viewport observation, CSS-pixel size/DPR and fullscreen request/exit/status with actual browser event confirmation, optional capability. Read target element measurements via owner-supplied element/ResizeObserver where appropriate; distinguish layout CSS pixels, render buffer and display. No renderer pixel ratio/quality policy or app layout state. Fullscreen requested on appropriate user gesture, denied/unavailable returned explicitly, Escape/browser exit respected. No fake success from request resolution alone; clean listeners on dispose. No orientation lock/status-bar/native bridge in desktop web MVP.

Основания: TS-TP01/08/15; TS-PD07; Blind view/tool.ts.

### 6.28.11. Clock and scheduling (ARCH-CORE11)

Alternatives: Place browser rAF and Date.now in Game or pure lib; global timer loop; automatic catch-up.

**Принято:** Explicit platform/tool/scheduler with injected browser adapter for monotonic now, wall timestamp only if actually needed, cancellable one-shot frame and timeout scheduling. rAF timestamp and performance.now belong external clock domain, not Date.now calendar timestamp or Game ticks; consumers select same clock origin. Track and cancel only owned IDs, handle zero ID, mark inactive before callback, idempotent disposal; no mandatory idle scheduler. Match runner owns accumulator/step policy per ARCH-TIME09–15; renderer/app own respective scheduling without competing simulation loops. Browser throttling/sleep observations passed to consumer. Divergence from Blind core/lib/scheduler: browser-facing code here preserves pure lib contract; no duplicate scheduler.

Основания: Blind createAnimationFrame.modules.ts; ARCH-TIME09–15/20; TS-TP14.

### 6.28.12. DOM utilities (ARCH-CORE12)

Alternatives: Generic DOM singleton writes all document styles; global attribute schema of UI and game.

**Принято:** Retain core/dom/attribute and property owner-local generic helpers for safe explicit target element attribute/CSS custom-property operations where shared. No global document mutation during import, no arbitrary HTML insertion or user strings as markup. Preserve native semantics, caller owns cleanup/restoration and names/values; no access to app stores or Game. Local Vue component DOM behavior remains component/composable owner; do not wrap every browser API. Input owns input-specific focus attributes/navigation, not generic DOM layer. Exact style tokens/DOM UI conventions 6.36.

Основания: Blind core/dom; ARCH-MD09/10; TS-LA04.

### 6.28.13. Pure lib and neutral types (ARCH-CORE13)

Alternatives: Copy all Blind helpers; utility dumping ground; duplicate Engine math.

**Принято:** Keep core/lib small pure independent helpers for actual reuse, core/types neutral technical types. Candidate number clamp/locale normalization where needed; no Game/Engine/Vue/SDK or DOM access, browser scheduler moved to platform. No generic event bus, global deep clone, game geometry or redundant math library. Locale helper accepts allowed locale list and hints; localization catalog/translation and user preference App, no game-specific messages. Status types explicit idle/pending/ready/failed only if common semantics match, no forced universal loading state. Add helpers only with consumers and tests.

Основания: Blind core/lib, core/types/status; ARCH-MD09; TS-LA02/03.

### 6.28.14. Input boundary (ARCH-CORE14)

Alternatives: Expose raw browser events directly to Game; duplicate Input sources in platform Tool.

**Принято:** Keep core/input as technical input owner (sources, actions, contexts, layers, focus), exact 6.29. Browser-specific low-level input adapter placed in platform/tool/input only for needed capabilities such as pointer lock and raw listener boundary, not a second action bus or duplicate listener registry; input composition injects adapter into Input. Generic action keys/values defined by consumers, app/match maps to semantic intentions; Core no game action names or participant identity. Pointer lock actual confirmation and fresh user gesture, focus/blur/visibility reset handled per 6.29. Keyboard/mouse only mandatory, no native/gamepad/touch feature scaffolds.

Основания: Blind core/input and platform/tool/input; TS-IN05–10; ARCH-MD09.

### 6.28.15. Media, audio and assets boundary (ARCH-CORE15)

Alternatives: Tool knows game sound IDs and assets; media playback and loading duplicate; per-scene AudioContext.

**Принято:** Preserve Blind split media obtains resource, platform/tool/audio performs technical playback; Core receives neutral supplied resource registry/config rather than import assets/config. Media loads/resolves/caches as owned resource contract; actual asset mapping definition→visual/audio selector belongs Presentation, UI sounds selected by App. Audio tool owns application AudioContext lifetime and browser activation/availability, session source cleanup by consumer. No mandatory autoplay, external audio service, secondary engine or hard-coded game resource IDs. Exact cache/load/decode/mixer/spatial contracts 6.31, renderer 6.30. Solo required assets local/static and no network initialization dependency.

Основания: TS-AU01–04/06; TS-TP11/12; ARCH-MD09; Blind core-flow.

### 6.28.16. Storage and filesystem boundaries (ARCH-CORE16)

Alternatives: Generic getJson<T> is validation; store whole Pinia/Game; native filesystem wrapper.

**Принято:** platform/tool/storage for small generic key-value preferences adapter (LocalStorage) and explicitly separate structured IndexedDB capability as 6.32 designs; no generic database service that knows Blueprint schema. Client owner library and preferences supply versioned data/validation, namespaces and migrations. platform/tool/filesystem handles bounded browser File/Blob read/export/download where needed, UI owns file selection gesture, no arbitrary path/OPFS/native filesystem required. No JSON generic cast as validation, no secrets/native snapshots persisted by default. Storage failures/quota/blocked treated explicitly; in-memory preference fallback does not imply saved. Exact idb candidate and schema 6.32.

Основания: TS-SS01–10; TS-TP13; Blind storage/tool.ts/type.ts; ARCH-STATE14.

### 6.28.17. HTTP and communication boundary (ARCH-CORE17)

Alternatives: Port entire Blind middleware/interceptor pipeline; Core is session transport.

**Принято:** Blind contains real generic HTTP middleware tree; Rivet has no mandatory backend or API endpoints. Do not create core/http implementation or universal request abstraction now. Owner media resource fetch or other required static resource IO uses browser API within owner boundary with bounded cancellation/response checks. If multiple real HTTP consumers arise, add generic core/http with explicit request/response semantics, no domain endpoints or network session rules. Stage 7 communication and 6.33 Match own session-specific integration; no network implementation hidden in Platform. No mandatory external service for solo.

Основания: Blind core/http tree; TS-TP09/11/12; ARCH-MD09; ARCH-GAME01.

### 6.28.18. App infrastructure boundary (ARCH-CORE18)

Alternatives: Core app imports concrete Vue router/views/stores; startup singleton and lazy route mandatory.

**Принято:** Keep core/app for generic setup lifecycle infrastructure as Blind, with registry/runner/state and narrow optional Vue integration only if justified; App owns actual setup tasks, dependencies, readiness UI and route/view registry. No Vue dependency in neutral platform/lib/input/media tools. Explicit readiness, blocking vs optional background initialization and cleanup designed in 6.37; no route-lazy module unless navigation needs it. Generic runner receives callbacks/facts, no direct App/Config/Assets import. No real setup code in this step.

Основания: Blind core/app/setup/lifecycle; ARCH-MD09; ARCH-CO13/14.

### 6.28.19. Dependency and exports (ARCH-CORE19)

Alternatives: Import root Core barrel everywhere; expose SDK and service state; Core depends on sibling App.

**Принято:** Use explicit module/tool entrypoints, @/* alias Client only. core/types/lib leaf; platform/runtime→neutral leaves, adapter→runtime/leaves, tool→own adapter/helpers/runtime/leaves. core/dom/app/input/media/renderer use narrow necessary Core contracts; Input may receive platform input capability, media/audio coupled through external composition, renderer exact 6.30. No reverse platform/runtime→tool, no default tool→other tool, no neutral module imports SDK or Vue. Core never imports @game/@engine or config/assets; higher layers pass plain values and narrow ports. No global root barrel required. Actual combined file graph verified 6.41.

Основания: ARCH-MD09/10/18; ARCH-RP; Blind AGENTS.

### 6.28.20. Verification and handoff (ARCH-CORE20)

Alternatives: Treat source reference as verified target runtime; implement every platform tool now.

**Принято:** Test isolated injected adapters, import side effects, capability vs actual readiness, denial/cancellation/stale async result, listener/timer cleanup and reverse partial init, view fullscreen/resize/zoom/DPR, browser background lifecycle, storage blocked/quota and audio activation gates in their owner stages. Unit with fake adapters plus real supported browser evidence; no assumption native/browser API compatibility from design. No new SDK/package/version choice, no code or placeholder directories created. Actual browser matrix, exact API shapes and deferred owner details 6.29–32/37/39/41, real tests 8/9/11/13. Blind read-only.

Основания: TS-TP16; ARCH-PR17/18; ARCH-MD10.

## 4. Core structure

Projected target structure; not created files. Detailed subtrees for later steps shown as responsibility reservations, not empty scaffolds.

```text
apps/client/src/core/
├── app/                  # generic setup/lifecycle, 6.37
├── dom/
│   ├── attribute/
│   │   ├── features.ts
│   │   └── index.ts
│   └── property/
│       ├── features.ts
│       └── index.ts
├── types/
│   └── status/
│       └── index.ts
├── lib/                  # pure helpers only when needed
├── input/                # 6.29
├── media/                # 6.31
├── renderer/             # candidate technical renderer, 6.30
└── platform/
    ├── runtime/
    │   ├── type.ts
    │   ├── runtime.ts
    │   └── index.ts
    ├── adapter/
    │   ├── type.ts
    │   ├── resolver.ts
    │   └── index.ts
    ├── tool/
    │   ├── system/
    │   │   ├── adapters/
    │   │   │   └── browser.adapter.ts
    │   │   ├── type.ts
    │   │   ├── tool.ts
    │   │   └── index.ts
    │   ├── view/
    │   │   ├── adapters/
    │   │   │   └── browser.adapter.ts
    │   │   ├── type.ts
    │   │   ├── tool.ts
    │   │   └── index.ts
    │   ├── scheduler/
    │   │   ├── adapters/
    │   │   │   └── browser.adapter.ts
    │   │   ├── type.ts
    │   │   ├── tool.ts
    │   │   └── index.ts
    │   ├── input/        # 6.29, narrow platform input capability
    │   ├── audio/        # 6.31
    │   ├── storage/      # 6.32
    │   └── filesystem/   # 6.32, bounded browser file operations
    ├── type.ts
    └── index.ts
```

25 candidate TS paths at this step, including generic DOM helpers and neutral status candidate. Later owner trees and shared helpers not counted. No core/http directory required now, no mobile/desktop runtime/adapters, power/vibration/native bridge or mandatory route-lazy scaffold. DOM/status helpers created only with actual consumers in implementation. platform/index.ts deliberate narrow public runtime/types exports, not all tool instances. Tool index.ts composes browser adapter on factory call and exports owner contracts. Preserve Blind naming within platform rather than enforce speculative uniform .types.ts rename; final naming reconciliation 6.38/41.

## 5. Dependency and ownership model

```mermaid
flowchart TD
 B[Bootstrap / composition] --> U[App / Match / Presentation]
 U --> T[Platform tools]
 U --> G[Core input / media / app / dom / renderer]
 G --> T
 T --> A[Adapter resolver]
 T --> R[Runtime]
 A --> R
 R --> L[Neutral types / pure helpers]
 A --> L
 T --> L
 G --> L
```

Diagram groups consumer-facing capabilities; G→T only narrow explicit required ports, not unrestricted cross imports. Within tools: own tool.ts→own type/adapters/helpers, adapter→runtime/neutral leaves and browser API. Runtime never imports tool. Each Tool independent by default; Input receives necessary capability, audio/media composition external; no cyclical app lifecycle or renderer import. Game/Engine not in Core dependency closure. App/Match/Presentation are distinct existing layers, not a new combined module. Abstract graph, actual file/type audit 6.41.

| Owner | Owns | Does not own |
| --- | --- | --- |
| Runtime | Neutral browser environment and API availability facts | Tool state, resource allocation, permission prompts |
| Adapter resolver | Typed implementation selection | Global tool registry, gameplay mode |
| Tool | Public semantics, adapter, internal state/resources | Consumer business rules |
| Core Input | Technical action routing/focus | Semantic Game commands and participant |
| Core Media | Neutral resource access/cache | Specific game assets and playback policy |
| Core App | Generic setup runner | Concrete setup tasks/views |
| Match | Game lifecycle, simulation runner, semantic intention bridge | Core generic API implementation |
| Presentation | Game read model to visual/audio representation | Game mutation or rule ownership |
| App | UI/preferences/localized feedback | Browser SDK scattered across features |

## 6. Tool contract and lifecycle

Illustrative shape only, not final TS API:
```ts
type tPlatformFailure = 'unsupported' | 'denied' | 'cancelled' | 'failed';
type tPlatformResult<T> =
  | { readonly kind: 'success'; readonly value: T }
  | { readonly kind: tPlatformFailure; readonly reason: string };

interface iSchedulerAdapter {
  nowMonotonicMs(): number;
  requestFrame(callback: (timeMs: number) => void): number;
  cancelFrame(id: number): void;
}
```

No universal union imposed on all tools; owner-specific codes and result contracts where meanings differ. Success is actual completed operation, not browser API presence. Fullscreen and audio activation need observed readiness; optional failures not fatal to base app. No localization in Core. AbortSignal where supported, explicit stale generation guard where not. Timeout does not guarantee external cancellation or rollback. No automatic retry of ambiguous writes.

Composition creates browser adapter and tool on explicit call, injects only necessary capability. App-level tool lifetime independent of Vue renders and Game sessions. Session consumer owns subscriptions/timers/sources it starts; disposing app releases remaining owned tools in reverse acquisition order. No side-effectful module import, no native resources held by ordinary DTOs. Subscription cleanup idempotent, stale async completion discarded or released, no callbacks mutate disposed owner. Concrete lifecycle registry 6.37.

## 7. Browser-specific decisions

- System: neutral runtime/secure-context and lifecycle observations; API presence != actual success. No fingerprinting or startup permission request. Visibility != focus, consumers decide consequences.
- View: CSS viewport dimensions and DPR, optional fullscreen confirmed via actual status/events. User gesture and browser exit respected. Layout/quality policy external, no native orientation/status bar.
- Scheduler: monotonic frame/elapsed times separate from calendar timestamp and logical Game time. Cancellable one-shot callbacks; owner holds outstanding IDs; callback marks inactive first. Match simulationRunner owns accumulator, debt, pause/rebase and max-tick policy; no second tick loop or wall-clock-based Game progression.
- DOM: explicit element helpers, attribute and CSS property operations only; input-specific focus owner Input; no markup insertion or global style side effects.
- Browser prerequisites: secure context per actual deployment, WebGL2 initialization gate in Renderer, WASM gate in Game/Engine preparation, input lock/audio/storage optional or owner-specific according to existing tech decisions. No claim Core probe proves solver or graphics readiness. Desktop target unchanged; no mandatory native or mobile SDK.

## 8. Deferred owner details

| Step | Boundary reserved here |
| --- | --- |
| 6.29 Input | Browser source adapter and actual pointer-lock/focus, generic Input contexts/actions; no duplicate source listener |
| 6.30 Renderer | Neutral technical renderer in Core if confirmed; Presentation maps Game facts |
| 6.31 Media/Audio | Supplied resource registry; one app AudioContext; ownership/cache/mixer and session source cleanup |
| 6.32 Storage | LocalStorage preferences IO, structured IndexedDB capability, bounded file export/import, owner schemas/versioning |
| 6.33 Match | External session and runner orchestration, not platform runtime |
| 6.37 Lifecycle | Generic Core setup, concrete App registry and readiness/error handling |
| 6.38/39/41 | Naming, test strategy, actual complete tree/contracts |

No generic HTTP pipeline copied: no mandatory API backend. Resource owner may fetch its static resources, cancellation/status/size validation belongs owner, no game API clients in Core. Add HTTP abstraction only after actual reuse. No cross-tool global event bus, global service locator or universal serializer.

## 9. Verification gates

| Planned check | Expected result |
| --- | --- |
| Import every public module | No listener, timer, IO or permission request |
| Two independently constructed tools and fake adapters | Independent state and explicit testable contracts |
| Missing adapter / unsupported API | Explicit unavailable, no wrong-runtime fallback |
| Request denied / async late resolution | Actual status, no stale mutation |
| Dispose / unsubscribe repeated / partial init | Owned resources released, no duplicate listener |
| Scheduler request/cancel including zero ID | One-shot semantics and no leaked callbacks |
| Hidden/blurred tab / return from sleep | Observations external, no Game clock dependency |
| Fullscreen refused/exited / viewport resize / DPR | Actual status and correct units |
| Storage blocked / audio activation rejected | Owner-specific degradation, no false success |
| Solo startup with required resources already loaded | No mandatory external services |
| Dependency fixtures | Reject Core→Game/App/Assets, runtime→tool and unapproved cross-tool imports |
| Real target browsers and device profiles | Actual supported capability and lifetime evidence |

Planned only. Real browser permission behavior, WebGL2, WASM, audio/storage, API shape and performance remain unverified. No source or configuration written, packages installed, SDK or Blind changed.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-CORER01 | Core absorbs game-specific rules or reverse App dependency | Critical | 6.41/12 |
| ARCH-CORER02 | Runtime imports Tool or circular Tool dependencies | Critical | 6.41/12 |
| ARCH-CORER03 | Import-time IO or resource initialization | Critical | 9/11 |
| ARCH-CORER04 | Shared global instance leaks state across owners | Critical | 11 |
| ARCH-CORER05 | Late async result mutates disposed or replaced owner | Critical | 11 |
| ARCH-CORER06 | Browser API presence mistaken for actual readiness | Critical | 8/11 |
| ARCH-CORER07 | Permission denial or storage failure reported as success | Critical | 11 |
| ARCH-CORER08 | Browser clock enters logical Game time | Critical | 6.33/11 |
| ARCH-CORER09 | Uncancelled callback/listener after session or app disposal | Critical | 11 |
| ARCH-CORER10 | UI visibility or renderer capability affects game rules | Critical | 11 |
| ARCH-CORER11 | Storage generic cast bypasses semantic validation | Critical | 6.32/11 |
| ARCH-CORER12 | Input adapter duplicates source events or pointer lock ownership | Critical | 6.29/11 |
| ARCH-CORER13 | Audio context duplicated or resource lifetime unclear | High | 6.31/11 |
| ARCH-CORER14 | CSS viewport/DPR confused with render buffer | High | 6.30/11 |
| ARCH-CORER15 | Native platform scope copied without need | High | 6.42 |
| ARCH-CORER16 | Generic utilities, HTTP or framework wrappers overengineered | High | 6.41/12 |
| ARCH-CORER17 | Capability/status contract loses actionable error meaning | High | 6.37/11 |
| ARCH-CORER18 | Browser compatibility and lifecycle untested | High | 8/13 |
| ARCH-CORER19 | Core projection/cache or scheduling overhead exceeds budget | High | 13 |
| ARCH-CORER20 | Blind structure mistaken for validated Rivet implementation | High | 9/11 |

20 records, 12 critical and 8 high, all open; overlaps prior design risks possible.

## 11. Result

20 decisions ARCH-CORE01–20. Independent choices: browser-only Runtime, explicit factory composition instead of import-time singleton, adapter injection, owner-specific results and lifecycle, browser scheduler under platform/tool rather than pure lib, no mandatory HTTP/native tools, deferred detailed Input/Renderer/Media/Storage/App lifecycle. No runtime tests, source/config/dependency/install or Blind changes. Next: 6.29 Input & Action Architecture.
