# 6.34 — Application Layers & Domain

**Проект:** Rivet Paradox.  
**Блок:** Client Application Architecture, 2/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Modules](03-module-and-dependency-architecture.md), [Client Core](28-client-core-and-platform.md), [Storage](32-storage-and-serialization.md), [Match](33-match-and-session-architecture.md), [Frontend](../05-tech-stack/10-frontend-framework.md), [State management](../05-tech-stack/12-state-management.md), [User flows](../04-ui-ux/02-user-flows.md), [Main menu](../04-ui-ux/03-main-menu.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected actual app tree and:

| Source | Observed | Adaptation |
| --- | --- | --- |
| [app-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/app-flow.md) | ten layers, feature isolation, shared component tiers | preserve |
| [App.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/App.vue) | RouterView readiness and global providers | preserve root composition, omit native/mobile-only scope |
| [router/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/router/index.ts) and routes/game.ts | hash desktop/history web, root/base layouts in route, lazy runner | hash static web candidate, layout outside Router, lazy import only |
| [ViewMenu.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/view/menu/ViewMenu.vue) | composes features, layout, store; imports route constants | preserve composition, Config navigation leaf |
| [ProviderDialog.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/providers/ProviderDialog.vue) | dialog store, localized labels, callback after take | scoped completion, no runtime callbacks in store state |
| [GameMode.model.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/domain/game/models/GameMode.model.ts) | typed model class, API payload and presentation fields | reuse typed mapping principle, prefer records/functions when sufficient |

Blind app-flow says its matrix is guidance, actual router imports layouts and views import router constants. Rivet ARCH-MD11–18 is stricter; resolve without changing internal App matrix. No Blind rules, mode keys, HTTP APIs or native bridges copied blindly. Vue Router was candidate in TS-FF12; this step chooses its hash-history architectural direction, version/install/compatibility unverified.

## 2. Invariants

App owns UI and user scenarios, not simulation. Game, Match, Presentation and Core remain independent. Domain pure, Shared generic, Feature isolated, View composes. Navigation is not session authority. Stores contain selected values not runtime instances. No reverse import or type-only bypass. Game outcomes always from Game. No new runtime code.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-APP01 | Application structure |
| ARCH-APP02 | Composition root |
| ARCH-APP03 | Navigation selection |
| ARCH-APP04 | Route contracts and dependency correction |
| ARCH-APP05 | Screen topology |
| ARCH-APP06 | Views |
| ARCH-APP07 | Layouts |
| ARCH-APP08 | Providers |
| ARCH-APP09 | Overlay ownership |
| ARCH-APP10 | Feature boundaries |
| ARCH-APP11 | Store boundaries |
| ARCH-APP12 | Domain definition |
| ARCH-APP13 | Mode and session draft domain |
| ARCH-APP14 | Gameplay domain mappings |
| ARCH-APP15 | Settings, Blueprints and locale domain |
| ARCH-APP16 | Shared boundary |
| ARCH-APP17 | Data and capability flow |
| ARCH-APP18 | Dependency matrix |
| ARCH-APP19 | File organization and naming |
| ARCH-APP20 | Verification and handoff |

### 6.34.1. Application structure (ARCH-APP01)

Alternatives: Replace Blind with FSD or generic clean architecture; flatten App into components.

**Принято:** Preserve ten Blind layers setup/router/layouts/providers/overlay/view/features/stores/domain/shared, root main.ts and App.vue distinct. Match, Presentation, Core remain sibling modules. No new packages, top-level layers or universal services folder. Vue 3 Composition API/SFC, Setup Stores per stage 5; not copy Blind Options Store as default. Paths reflect owner and actual need, not mandatory scaffolds.

Основания: ARCH-MD11–13; ARCH-RP10; TS-FF; TS-SM05; Blind app-flow.

### 6.34.2. Composition root (ARCH-APP02)

Alternatives: App.vue constructs Game and SDKs on every mount; use global service locator.

**Принято:** main.ts and App bootstrap coordinate explicit app-scope factories and readiness, App.vue composes root layout/navigation and global providers. setup binds application tools, Match and consumer ports, not gameplay logic or screen-specific UI. No import-time IO or mutable module singleton. Narrow injected capability by owner; no aggregate publicly accessible context. Actual setup registry/cleanup 6.37. App root uses approved layer matrix, not direct Game lifecycle mutation.

Основания: ARCH-CORE06/18; ARCH-MATCH05/06; ARCH-MD08/11/12; Blind App.vue.

### 6.34.3. Navigation selection (ARCH-APP03)

Alternatives: Each panel has URL; copy Blind web history and preload runner.

**Принято:** Choose Vue Router with hash history as architectural candidate because distinct menu/lobby/game/settings/library entry flows and static GitHub Pages deep links. No router version pinned or installation; compatibility check in 9. Hash history respects actual Vite base; no server rewrite requirement. Router only route records, navigation metadata and pure navigation guards; no room creation, Match start/leave, asset fetch or Game state mutations. Lazy view import at route boundary; no mandatory custom idle preload pipeline. Route chunk failure explicit retry/exit, no readiness claim from navigation. No secrets in router state/metadata/logs; invitation format/secret handling 7.

Основания: TS-FF12; UX-UF03/06; UX-MM04/07/08; ARCH-MD11.

### 6.34.4. Route contracts and dependency correction (ARCH-APP04)

Alternatives: Copy Blind router→layouts and view→router/constants; allow circular route imports.

**Принято:** Keep ARCH-MD11 matrix: router imports views, not layouts/features/stores/domain. Put neutral route names and minimal navigation value contract in Config/navigation, already allowed to router and view. Views use injected neutral navigation operations or framework useRouter with Config names; never import app/router internals. Root/layout composition in App/View, not router records. No shared→router imports, no new internal App edge. Static cycle test includes type and lazy edges.

Основания: ARCH-MD11/12/18; TS-FF12; Blind router/index.ts, ViewMenu.vue.

### 6.34.5. Screen topology (ARCH-APP05)

Alternatives: One route per building panel; opening settings destroys Match.

**Принято:** Candidate named views menu, lobby, game, settings, blueprints; results within game view; loading/error/global dialogs not routes. Solo setup and join as menu contextual scenario; in-game settings/blueprint access composed as panel or overlay within ViewGame so viewport/session stays mounted. Menu/library/settings standalone usable without Game. No durable live Match restoration on reload; direct game/lobby navigation without eligible context shows safe recovery/return, never creates Game. Route is navigation intent not lifecycle authority; explicit leave/start operations via feature/setup, view composes results. Route leave guard may consume injected neutral allow/deny state, never import Match or execute business operations. Browser Back does not silently dispose or start Game; explicit confirmation where necessary. Invitation parsing and routing details 7.

Основания: UX-UF04–14; UX-MM04/07/08; UX-SP15; ARCH-MATCH19.

### 6.34.6. Views (ARCH-APP06)

Alternatives: Place domain rules in View; View imports another View.

**Принято:** Preserve singular view/<screen>/ViewName.vue. Views compose layouts, feature public widgets/composables and local props/emits; own screen-specific wiring, navigation after actual operation result, overlay mediation and viewport mount via Match read/binding capability. No direct Match mutation except feature/setup routes; no Game runtime, no peer SDK, no feature business duplication. Local screen draft and refs lifecycle-bound; no cross-view imports, no blanket keepAlive. ViewGame stable canvas shell, panels switch inside; actual canvas detach/leave policy explicit. Route error does not imply match ended.

Основания: Blind ViewMenu.vue; ARCH-MD08/11/12; ARCH-MATCH07/19.

### 6.34.7. Layouts (ARCH-APP07)

Alternatives: Route-specific business in LayoutRoot; import features to render header.

**Принято:** Keep LayoutRoot and LayoutBase plus LayoutGame candidate if distinct fullscreen canvas/HUD shell needed. Layouts own structural regions/header/footer/background, safe spacing, responsive composition and transitions. Header actions supplied as slots/props or owner-scoped registration; no feature-specific decision or navigation runtime. Generic store read if necessary only per matrix, prefer explicit props. No duplicate viewport ownership; App owns root, views choose screen layout. No mobile orientation provider or native safe-area bridge required; responsive desktop CSS. No render loop or Game import.

Основания: Blind layouts tree; ARCH-MD11; UX-MM02/09; ARCH-RENDER04.

### 6.34.8. Providers (ARCH-APP08)

Alternatives: Every feature becomes global singleton; provider owns Match lifecycle.

**Принято:** Root global providers for startup loader and dialog/notification delivery, optional invite entry only when actual stage7 flow requires. Provider lives outside route, reads relevant store or overlay APIs and composes feature where permitted; does not contain concrete business rules or direct Match mutations. Generic overlay interaction state remains owner store/overlay; provider executes completion through explicit consumer callback/result, no hidden service locator. Unsubscribe on root unmount and avoid stale session-specific UI; global UI readiness gating 6.37. Native orientation/online-entry/provider cursor not blindly copied.

Основания: Blind App.vue, ProviderDialog.vue; ARCH-MD11/12; ARCH-CORE18.

### 6.34.9. Overlay ownership (ARCH-APP09)

Alternatives: Feature imports overlay directly; global dialog stores arbitrary Game callbacks.

**Принято:** Overlay generic presentation/composable contract for confirmation, notifications and loading where needed; allowed overlay→stores/domain/shared only for neutral UI purpose. Feature emits intent or exposes operation result, View/Provider composes overlay and forwards confirmed action to feature; setup may coordinate startup overlay. Keep dialog decisions scoped to owner/generation, resolve once, cancellation not rollback of committed action. Store serializable descriptor/status; callbacks/promises/lifecycle resolver held by overlay owner outside reactive state, no Game/runtime/DOM objects. Modal focus and Input layer owner explicit, native/Reka behavior not duplicated. Game-specific panels belong feature/view, not generic overlay. Exact UI 6.36.

Основания: ARCH-MD11/12; ARCH-INPUT08/13/15; UX-SP12/15; Blind ProviderDialog.

### 6.34.10. Feature boundaries (ARCH-APP10)

Alternatives: Feature imports siblings or global overlay; split every component into feature.

**Принято:** Feature is cohesive user scenario with public composable/widget and owner-local UI/services/helpers/actions as needed. Features may import stores/domain/shared/Core/Match public intent/read and allowed Game pure/type API; no siblings, overlay, views, providers, router internals, Presentation or Engine. Compose cross-feature flows in View/Provider/Setup via props/emits or narrow injected functions. Promote only demonstrably shared pure contracts to Domain/Shared; never relocate business logic into Shared to evade dependency. Detailed feature list and store ownership 6.35.

Основания: ARCH-MD11/12; Blind app-flow; UX-UF14.

### 6.34.11. Store boundaries (ARCH-APP11)

Alternatives: All UI data in Pinia; store owns lifecycle/render side effects.

**Принято:** Pinia Setup Stores hold app-lifetime preferences/library and bounded session read models, explicit actions/getters/reset. Store may subscribe narrow Match read-only port via setup injection, never call Match mutation/lifecycle; feature/setup invokes public intents. No DOM, Three, Game instance, external connection, timers or worker in reactive state; persistence repositories allowed under owner store per 6.32. Local component refs for transient hover/draft; props/emits/inject for scoped shared state. App store projections shallow replacement, no full snapshot or high-frequency pose tree. Exact list/actions in 6.35.

Основания: TS-SM05–09/12/16; ARCH-STORE09/21; ARCH-MATCH15.

### 6.34.12. Domain definition (ARCH-APP12)

Alternatives: App domain is second Game; generic CRUD API model layer copied from Blind.

**Принято:** App Domain owns pure client-specific data shapes, configuration drafts, labels/semantic selector keys, compatibility results, UI read-model mappings and portable file schemas. Game owns gameplay mechanics, catalog definitions, participants, validation and outcome; Match owns runtime projection. Domain imports only neutral Core pure types/lib, Config, @game type/pure approved functions, no UI/Pinia/Match runtime/DOM/IO. No domain HTTP API without actual backend. Use typed records and pure functions by default; class Model only when invariants/behavior justify, preserve Blind naming when used. No duplicated validation for gameplay rules; UI draft shape checks are not authority.

Основания: Blind GameMode.model.ts; ARCH-MD12; ARCH-BP; ARCH-STORE14.

### 6.34.13. Mode and session draft domain (ARCH-APP13)

Alternatives: Reuse Blind single-hit/health/locked/online mode values.

**Принято:** Mode option model maps supported Sandbox/Battle Arena and compatible world/presets via public Game pure definitions, localized key and static UI asset selector from Config. Separate selection draft, validated semantic Game config and external session preparation. Candidate local display name and lobby draft types do not define authority, endpoint mapping or invite format. No copied rounds/options/teamSize/locked values from Blind. Unavailable capability explicit, no unsupported mode presented as playable. Match validates actual start, Game validates semantic config, UI config mapper does not create Game.

Основания: ARCH-MODE; UX-SL04/07/08; ARCH-MATCH04/06; Blind GameMode.model.ts.

### 6.34.14. Gameplay domain mappings (ARCH-APP14)

Alternatives: App recalculates physical graph, energy, damage and permissions.

**Принято:** Pure App mappings format scoped HUD/inspection/catalog/construction/configuration/inventory views, using available facts and read-only Game types. Do not copy entire Match read model or invent new required facts; preserve unknown/unavailable and context token on actionable selection. Local draft transform and validation display advisory; Game actual validation at submit/execution. No physics calculation, authority inference or rule-based eligibility from UI alone. Match contracts consumed in feature/store; Domain mapper receives its own structural input or public Game T/P, no Match runtime or type import if it would violate closure. Define narrow mapping only with actual consumers 6.35.

Основания: ARCH-PROJ17; ARCH-RENDER15/16; ARCH-MATCH15; ARCH-PCE08.

### 6.34.15. Settings, Blueprints and locale domain (ARCH-APP15)

Alternatives: Duplicate repository in Domain or use shared as business layer.

**Принято:** Preserve 6.32 exact settings and blueprints domain paths: pure envelope/schema/codec/migration/compatibility, IO under owner stores. Settings desired vs effective vs persisted states; defaults and allowed ranges from Config; locale preference in settings, language support/label formatting pure utilities and localization resources owner per 6.36. No duplicated locale preference source. Blueprint library metadata/record revision distinct from Game description. Pure mappings reuse public semantic validation, no import of idb or browser APIs. No additional generic API abstraction.

Основания: ARCH-STORE04–09/12–21; TS-LA; ARCH-MD12.

### 6.34.16. Shared boundary (ARCH-APP16)

Alternatives: Shared imports stores/features/domain to build reusable gameplay widgets.

**Принято:** Retain Blind shared/components/{atoms,effects,elements,interaction,ui,widgets}, styles, generic composables, types, lib, locale support. No feature/store/domain/Match/Game/router/view/layout dependencies; generic labels/props supplied by consumer, no gameplay-specific IDs or mode constants. Shared may import Core generic helpers, Config and Assets only. Domain-neutral localized UI utility must not read language store directly; injected i18n context or explicit values. Actual components, CSS tokens and accessibility 6.36. No shared/api/client or generic HTTP pipeline in MVP without need.

Основания: ARCH-MD13; ARCH-CORE17; Blind app-flow.

### 6.34.17. Data and capability flow (ARCH-APP17)

Alternatives: Reactive mutations propagate into Game; use global event bus.

**Принято:** User gesture → feature local validation → Match intent/lifecycle → Game public operation → scoped result/read model → store/view. Local settings → validated store update → feature/setup applies narrow Core/Match presentation preference → confirmed persistence status. Distinguish optimistic draft and canonical game outcome, no fake success. App receives scoped values, no Vue proxies sent to Game; operation generation attached to selection/async result. Read-only contract separate from mutation capability; props/emits return data without reverse imports. No global domain event bus.

Основания: ARCH-MD15; ARCH-MATCH07/08/15; TS-SM07–09; ARCH-STORE05.

### 6.34.18. Dependency matrix (ARCH-APP18)

Alternatives: Allow type imports across forbidden layers; barrel hides cycles.

**Принято:** Keep exact 6.3 permitted edges, router→Config navigation leaf no added internal App edge. Root→setup/router/providers/view/layouts/overlay/shared; setup→overlay/features/stores/domain/shared; router→view; view→layouts/overlay/features/stores/domain/shared; providers→overlay/features/stores/domain/shared; layouts→stores/shared; overlay→stores/domain/shared; features→stores/domain/shared; stores→domain/shared (pure only); domain/shared no App outgoing edge. Same-layer feature cross import forbidden; stores/domain sibling coupling only justified owner contract and acyclic, no new generic barrels. External allowlist as ARCH-MD12. Actual imports/reexports/type/dynamic/SFC graph 6.41/39; no type-only exception.

Основания: ARCH-MD11–18.

### 6.34.19. File organization and naming (ARCH-APP19)

Alternatives: Generate every candidate empty file; universal folder suffixes.

**Принято:** Preserve Blind singular view, plural features/stores/layouts/providers, domain owner-local types/models/mapping, Vue View/Layout/Provider naming; previously designed settings/blueprints paths retained exactly. Config/navigation only neutral names/contract, no route implementations. Candidate tree below, no files created; feature/store/shared/setup subtrees deferred 6.35–37. Route and domain type names provisional, final style 6.38, full path reconciliation 6.41. No mandatory unused models/services/api directories.

Основания: ARCH-RP10; ARCH-MD11; ARCH-STORE21; Blind actual tree.

### 6.34.20. Verification and handoff (ARCH-APP20)

Alternatives: Treat static diagram as runtime proof or Router package confirmed.

**Принято:** Check graph and actual allowed imports, route reload/back/deep link on static base, navigation without session, session survives panel switches, global provider cleanup, one dialog resolution, feature composition no peer import, pure domain mapping and unknown preservation, no Game/SDK reactive state, stale action rejection. Vue Router version/compatibility, exact route names and join handling, store/domain shapes and readiness behavior open. No implementation/tests/dependency changes. Next 6.35 Features & Application Stores.

Основания: ARCH-PR17/18; TS-FF12; ARCH-MATCH22.

## 4. Projected structure

```text
apps/client/src/
├── main.ts                          # existing target entry
├── App.vue                          # existing target root
├── config/
│   └── navigation/
│       ├── routeNames.const.ts
│       └── navigation.types.ts
└── app/
    ├── setup/                       # 6.37
    ├── router/
    │   ├── index.ts
    │   ├── routes/
    │   │   ├── menu.ts
    │   │   ├── lobby.ts
    │   │   ├── game.ts
    │   │   ├── settings.ts
    │   │   └── blueprints.ts
    │   └── types/vue-router.d.ts
    ├── layouts/
    │   ├── LayoutRoot.vue
    │   ├── LayoutBase.vue
    │   └── LayoutGame.vue
    ├── providers/
    │   ├── ProviderLoaderApp.vue
    │   ├── ProviderDialog.vue
    │   └── ProviderNotifications.vue
    ├── overlay/
    │   ├── dialog/
    │   │   ├── composables/useDialog.ts
    │   │   └── widgets/WidgetConfirm.vue
    │   ├── loader/
    │   │   └── widgets/WidgetLoader.vue
    │   └── notifications/
    │       └── widgets/WidgetNotifications.vue
    ├── view/
    │   ├── menu/ViewMenu.vue
    │   ├── lobby/ViewLobby.vue
    │   ├── game/ViewGame.vue
    │   ├── settings/ViewSettings.vue
    │   └── blueprints/ViewBlueprints.vue
    ├── features/                    # 6.35
    ├── stores/                      # 6.35 + existing 6.32 plan
    ├── domain/
    │   ├── game/
    │   │   ├── gameModeOption.types.ts
    │   │   ├── gameConfigurationDraft.types.ts
    │   │   ├── mapGameModeOptions.ts
    │   │   └── resolveGameConfiguration.ts
    │   ├── session/
    │   │   ├── sessionPreparationDraft.types.ts
    │   │   └── validateSessionPreparationDraft.ts
    │   ├── gameplay/
    │   │   ├── gameplayView.types.ts
    │   │   ├── mapHudView.ts
    │   │   └── mapInspectionView.ts
    │   ├── construction/
    │   │   ├── constructionDraft.types.ts
    │   │   └── mapConstructionDiagnostics.ts
    │   ├── settings/                # 6.32 existing pure paths
    │   └── blueprints/              # 6.32 existing pure paths
    └── shared/                     # 6.36
```

35 new candidate file paths, excluding main.ts/App.vue and previously defined 6.32 paths. 21 TypeScript and 14 Vue SFC. Not actual scaffolds. LayoutGame only where distinct gameplay shell justified; notifications only actual UX need. No route for each HUD/editor panel, no placeholder networking files. Existing Settings/Blueprint paths retained. Domain mapping helpers may merge/split after concrete consumers in 6.35; no duplicate Match types or Game rules.

## 5. Internal App dependency matrix

| From | Allowed direct App layer targets |
| --- | --- |
| Root | setup, router, providers, view, layouts, overlay, shared |
| setup | overlay, features, stores, domain, shared |
| router | view |
| view | layouts, overlay, features, stores, domain, shared |
| providers | overlay, features, stores, domain, shared |
| layouts | stores, shared |
| overlay | stores, domain, shared |
| features | stores, domain, shared |
| stores | domain, shared (pure contracts/utilities) |
| domain | none |
| shared | none |

Same-feature internal imports allowed; sibling feature imports forbidden. Shared component tier rules ARCH-MD13 unchanged. Acyclic same-owner internals including type edges; explicit public entrypoints, no aggregate barrel bypass. External constraints:

| Owner | External capability |
| --- | --- |
| setup | Match lifecycle/intents, Core, Config |
| router | neutral Core navigation helper, Config navigation |
| view/providers | Match read/binding only, Core, Config, Assets |
| layouts/overlay | generic Core UI, Config, Assets |
| features | Match public intents/read, Core, @game T/P, Config, Assets |
| stores | Match read-only port, Core persistence/pure helpers, @game T/P, Config |
| domain | Core pure types/lib, @game T/P, Config |
| shared | Core generic helpers, Config, Assets |

T/P means public type or explicitly allowlisted pure API, not arbitrary import of Game runtime. No App→Presentation or @engine, no SDK in UI. Config/navigation leaf imports no App; neutral route names not in Router internals. Diagram in 6.3 remains normative. Group-level check excludes same-group edges by design; actual SFC/type/reexport/dynamic graphs verified 6.41/39.

## 6. Navigation and lifecycle

| Candidate screen | Navigation | Ownership |
| --- | --- | --- |
| Menu | menu | quick Solo/config, create/join intent |
| Lobby | lobby | actual session preparation/status |
| Game | game | stable viewport, HUD, contextual panels/results |
| Settings | settings | standalone from menu, in-game panel via same feature |
| Blueprints | blueprints | standalone library, in-game contextual panel via same feature |

Vue Router hash history candidate, Vite base-aware static paths; no pinned version. Route names and neutral navigation type in Config/navigation. Router only lazy view records/metadata and read-only neutral guard facts; layouts composed by root/views. No view import router internals; use framework API or injected navigation capability. No custom preload pipeline now. Direct reload into game/lobby without existing session shows unavailable/recovery/return, not fake world. Browser Back/forward and navigation leave requests do not create or dispose Match; user scenario performs actual lifecycle operation and only navigates after confirmed result. A guard may deny or redirect based on neutral read facts, no direct Match mutation or dependency. In-game panels preserve mounted gameplay shell; local settings/library use does not end session or auto-pause shared world. Invitation secrets and exact joining paths deferred stage 7, no secret in logs/route state.

## 7. Domain and data ownership

| App domain | Owns | Excludes |
| --- | --- | --- |
| game | mode option presentation keys, config drafts/maps | mode rules, actual Game create |
| session | local preparation draft/validation | actual lobby readiness, endpoint/authority |
| gameplay | pure HUD/inspection mapping | canonical state, physical calculations |
| construction | local draft/diagnostic mapping | placement authority, resource debit |
| settings | versioned allowed preference schema/migration | browser storage and runtime side effects |
| blueprints | portable document/schema/compatibility | live entities, database operations |

Illustrative mode option uses public definition reference, label key, availability status and UI asset key; actual supported mode list and semantic config from Game public pure definitions. No copied Blind rounds, lock/online flags or mode names. Draft shape validation is not contextual permission. Pure mapping consumes explicit available values; unknown remains unknown. Match read contracts handled by features/stores; domain may use structural input or Game public values, no reverse import Match. TypeScript records and functions baseline; Model class only justified behavior/invariant. No generic API/backend layer.

Data flow: local gesture → feature intent → Match → Game → scoped result/read → store/view. Local UI state changes are not gameplay results. Feature emits overlay request/result; View/Provider binds generic overlay completion to feature function. Confirmation resolver/callback kept outside serializable store state and guarded by owner/generation. Dialog cancellation cannot undo committed operation. Setup injects read-only Match subscription capability to stores; mutation/lifecycle belongs feature/setup. No global service locator/event bus.

## 8. Verification and handoff

| Planned check | Expected |
| --- | --- |
| Import graph and negative fixtures | 6.3 matrix including type and lazy edges |
| Direct hash navigation and static base | Actual route loading without server rewrite |
| Direct game/lobby URL without active context | Safe unavailable/recovery, no Game creation |
| Back/forward and leave confirmation | Navigation not implicit lifecycle |
| Game settings/library panel toggle | Same viewport/session retained |
| Provider/overlay cleanup and cancel | One completion, no stale callback |
| Cross-feature composition | Props/emits and owner contracts, no peer imports |
| Pure domain mapper and unknown facts | No IO or invented authority |
| Preferences/Blueprint codec vs repository | 6.32 ownership preserved |
| Read projection and action generation | No reactive Game/SDK, no stale intent |

Planned only. Real Vue Router version/compatibility, browser navigation and exact route names, guard/composition mechanics, concrete feature/store contracts and i18n integration remain open. 6.35 feature/store ownership, 6.36 shared UI, 6.37 setup, 6.38 style, 6.39/41/42 verification. No source/config/package or Blind changes.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-APPR01 | App or Domain duplicates Game rules | Critical | 6.41/11 |
| ARCH-APPR02 | Forbidden App→Presentation/Engine or mutable Game access | Critical | 6.41/12 |
| ARCH-APPR03 | Feature sibling/overlay imports create cyclic business coupling | Critical | 6.41/12 |
| ARCH-APPR04 | Router layout/view reverse imports bypass matrix | Critical | 6.41/12 |
| ARCH-APPR05 | Navigation starts or destroys session implicitly | Critical | 11 |
| ARCH-APPR06 | Reload/direct URL fabricates active session | Critical | 11 |
| ARCH-APPR07 | In-game panel switch remounts viewport or Game | Critical | 11 |
| ARCH-APPR08 | Provider stale callback invokes old session | Critical | 11 |
| ARCH-APPR09 | Dialog confirmation double execution or fake rollback | Critical | 11 |
| ARCH-APPR10 | Native modal and Input routing duplicate activation | Critical | 6.36/11 |
| ARCH-APPR11 | Store contains reactive SDK/Game or owns lifecycle | Critical | 11 |
| ARCH-APPR12 | Domain receives hidden facts or unknown becomes zero | Critical | 11 |
| ARCH-APPR13 | Draft validation treated as authority | Critical | 11 |
| ARCH-APPR14 | Shared imports domain/store or hardcodes game business | Critical | 6.41/12 |
| ARCH-APPR15 | Persistence repository moved into pure Domain | Critical | 6.41/12 |
| ARCH-APPR16 | Invitation secret leaked into navigation/logs | Critical | 7/11 |
| ARCH-APPR17 | Vue Router compatibility and static base not verified | High | 9/13 |
| ARCH-APPR18 | Speculative route/preload or provider framework expands scope | High | 6.42 |
| ARCH-APPR19 | UI mapping allocation or route load cost exceeds budget | High | 13 |
| ARCH-APPR20 | Feature/store naming and ownership drift across steps | High | 6.35/41 |
| ARCH-APPR21 | Blind structure mistaken for tested RP implementation | High | 9/11 |

21 risks, 16 critical and 5 high, all open; overlaps prior design risks possible.

## 10. Result

20 decisions ARCH-APP01–20. Independent candidates: Vue Router hash history, Config navigation leaf without new App edge, five view groups, stable gameplay shell, generic overlay completion outside store state, pure record/function domain models and selective reuse of Blind. Exact router version, route/guard contracts, feature/store details and practical behavior unverified. No source/config/install/tests/Blind changes. Next 6.35 Features & Application Stores.
