# 6.35 — Features & Application Stores

**Проект:** Rivet Paradox.  
**Блок:** Client Application Architecture, 3/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [App layers](34-application-layers-and-domain.md), [Match](33-match-and-session-architecture.md), [Storage](32-storage-and-serialization.md), [Input](29-input-and-action-architecture.md), [Projections](27-participant-state-and-external-projections.md), [State management](../05-tech-stack/12-state-management.md), UX 4.2–4.15.

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected actual features/stores tree and sources:

| Reference | Observed | Adaptation |
| --- | --- | --- |
| [app-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/app-flow.md) | isolated features, store state/actions, side effects outside store | preserve |
| [settings.store.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/stores/settings/settings.store.ts) | Options Store and action factories | Setup Store, retain owner action organization |
| [useSettings.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/features/settings/composables/useSettings.ts) | applies theme/scale outside store, coordinates save | preserve effects boundary |
| [preGame.store.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/stores/preGame/preGame.store.ts) | selection and reset | local draft, not session readiness |
| [gameMode.store.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/stores/gameMode/gameMode.store.ts) | loaded options | derive supported options from pure Game/Config, no duplicate immutable store |
| [dialog.store.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/stores/dialog/dialog.store.ts) | queue, nextId, active getter, enqueue/take | scoped serializable queue, callbacks outside state |

Blind tree includes lobby/locale/matchSetup/preGame/settings features and dialog/gameMode/language/loader/preGame/settings/user stores. MockLobby is not production evidence; no account/backend implied. Rivet feature boundaries derive from actual approved UX 4.6–4.15 and existing architecture 6.32–34. No new gameplay requirements. Pinia Setup Store preference from TS-SM05 overrides reference Options Store form.

## 2. Invariants

Feature owns scenario, store owns app state, Game owns simulation and rules, Match owns lifecycle and admission, Presentation owns visual/audio runtime. No feature peer or overlay import, no Store lifecycle mutation, no authoritative copy of Game, no reactive SDK objects. Scope/generation and outcome meaning preserved. App data not hidden gameplay authority. No persistence of entire Pinia.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-FEAT01 | Feature and Store ownership |
| ARCH-FEAT02 | State placement |
| ARCH-FEAT03 | Store API and actions |
| ARCH-FEAT04 | Store inventory and lifetimes |
| ARCH-FEAT05 | Read model subscription and atomic coherence |
| ARCH-FEAT06 | Operation results and bounded delivery |
| ARCH-FEAT07 | Match setup and Lobby |
| ARCH-FEAT08 | Gameplay HUD and mode |
| ARCH-FEAT09 | Interaction and selection |
| ARCH-FEAT10 | Construction workspace |
| ARCH-FEAT11 | Catalog and hotbar |
| ARCH-FEAT12 | Inventory and equipment |
| ARCH-FEAT13 | Configuration and diagnostics |
| ARCH-FEAT14 | Blueprint feature and library |
| ARCH-FEAT15 | Settings and locale |
| ARCH-FEAT16 | Pause and lifecycle scenario |
| ARCH-FEAT17 | Generic loader, dialog and notifications |
| ARCH-FEAT18 | Reset and disposal |
| ARCH-FEAT19 | Performance and diagnostics |
| ARCH-FEAT20 | File layout and dependency graph |
| ARCH-FEAT21 | Verification and handoff |

### 6.35.1. Feature and Store ownership (ARCH-FEAT01)

Alternatives: One store per feature; copy Blind Options Stores.

**Принято:** Preserve Blind feature-local composables/widgets/ui/helpers and owner store actions/ contracts. Use Pinia Setup Stores (TS-SM05), not Options Store copying. Feature owns scenario and effect orchestration, Store owns shared UI state/persistence/projection, Game owns gameplay, Match owns lifecycle/intent and pending admission. Fourteen feature candidates below based on existing UX, not new mechanics. No new package, universal feature base, store wrapper or global event bus.

Основания: Blind app-flow, settings.store.ts/useSettings.ts; ARCH-APP10/11; TS-SM05.

### 6.35.2. State placement (ARCH-FEAT02)

Alternatives: All local state in Pinia; one global gameplay store with all world.

**Принято:** Use component ref/computed for local transient input/hover/filter; props/emits or owner-scoped composable/provide for screen subtree; Pinia only for independent consumers or cross-mount lifetime. No module-level mutable composable singleton. Distinguish application settings/library, preGame draft, session projection, gameplay projection, workspace local draft and generic overlay/loader. No Game/Engine/Three/DOM/timer/connection/Worker/AudioContext in reactive state; private owned technical closures only for injected ports and explicit disposal, not hidden reactive state.

Основания: TS-SM06–08/16; ARCH-APP11; ARCH-MATCH15.

### 6.35.3. Store API and actions (ARCH-FEAT03)

Alternatives: Public state mutable by arbitrary features; factory for each trivial setter.

**Принято:** Setup Store returns every actual state ref, computed getters and named actions. Type contracts describe owned values; actions perform validated state transitions and repository calls where applicable, not Game mutation or DOM/presentation effects. Consumer convention read through storeToRefs/computed, use actions rather than arbitrary $patch; static readonly is not security. Small actions inline, complex actions/ factories owner-local as in Blind, not mandatory file for each. No cyclic store initialization or sibling-store imports baseline; compose via setup/view/feature with explicit ports. Store IDs stable app-lifetime, fresh Pinia in tests.

Основания: TS-SM05/08/16/17; Blind createSetSoundEnabled; ARCH-APP18.

### 6.35.4. Store inventory and lifetimes (ARCH-FEAT04)

Alternatives: Copy gameMode/language/user stores; persist session data automatically.

**Принято:** Nine candidate stores: settings, blueprints, preGame, session, gameplay, workspace, loader, dialog, notifications. settings/blueprints app lifetime, preGame editable preparation draft reset on explicit flow completion/cancel, session/gameplay/workspace reset on session generation change or leave per ownership below. loader/dialog/notifications app scope with scoped entries. No separate user/account, language or static mode catalog store; language preference settings only, supported definitions derived pure. No authoritative transport or Game store. App tools survive session exit.

Основания: ARCH-APP13/15; ARCH-STORE01/09; ARCH-MATCH19; Blind actual store tree.

### 6.35.5. Read model subscription and atomic coherence (ARCH-FEAT05)

Alternatives: Store subscribes full Game or copies world on each frame; update related refs independently.

**Принято:** Setup injects narrow read-only Match subscription/read capability and binds session/gameplay stores once; store never invokes lifecycle/submitIntent. Match supplies owned scope-safe DTOs. Each accepted coherent read slice is shallowRef root replacement, correlated session generation and completed boundary/context; UI composing slices checks compatibility, not assume simultaneous independent Pinia notifications. Gameplay projection contains grouped related facts as one root, session status separate; on replacement invalidate old actionable slices before publishing new. No hidden global counters, whole world, raw pose stream or proxy DTO passed into Game. Selective getters by identity/version and actual changes, no exact cadence asserted.

Основания: ARCH-MATCH15/16; ARCH-PROJ17/18; TS-SM07/08/13; ARCH-APP17.

### 6.35.6. Operation results and bounded delivery (ARCH-FEAT06)

Alternatives: Store pending command queue; show success on local enqueue; retry on timeout.

**Принято:** Match remains owner of unsubmitted intent, admitted status and outcome correlation. Feature submits through public intent capability; UI tracks only bounded scoped display records/status (local pending, rejected, admitted, committed success/rejection, unknown/interrupted as supported), not executable commands. Do not equate admission with success, timeout with failure or cancellation with rollback. Use local operation token and originating generation/context; never refresh stale intent to new actor. Required outcomes not silently dropped in cosmetic notification aggregation; if delivery unavailable show explicit unknown/recovery. Display record eviction never affects Match/Game execution. No automatic replay of accepted command.

Основания: ARCH-PCE; ARCH-INPUT17/18; ARCH-MATCH07/09/15; UX 4.15.

### 6.35.7. Match setup and Lobby (ARCH-FEAT07)

Alternatives: Static GameMode Store fetches backend; mock lobby success; readiness in Pinia becomes authority.

**Принято:** matchSetup reads pure supported mode options and edits preGame selection (mode/world/preset/allowed options, local display preferences/draft), no final config from UI alone. Resolve pure config then call Match.startSolo or supported session preparation through feature. Lobby uses actual Session projection and explicit preparation intents, no fake room, no endpoint mapping or invite protocol before 7. Significant config change confirmation reset belongs Session, preGame never asserts ready. ViewMenu/ViewLobby navigate only after actual operation result; no feature cross import. Local draft distinct from accepted session config. Solo available without network initialization.

Основания: ARCH-APP05/13; ARCH-MATCH02–06; UX 4.2–4.4; Blind preGame and MockLobby.

### 6.35.8. Gameplay HUD and mode (ARCH-FEAT08)

Alternatives: HUD calculates health/phase from timers or infers missing values; duplicate phase state.

**Принято:** gameplay feature maps authorized character/control/equipment/target/resource/anomaly cues to HUD. gameMode feature reads same scoped mode phase/objectives/time/result and explicit capabilities; no separate phase clock or winner calculation, Sandbox no invented mandatory victory. Technical interruption not defeat. Character/vehicle HUD dynamic controls from available semantic interface, not assumed throttle. Hotbar display can combine local shortcut reference and actual active item but never equate them. HUD visibility affects only presentation. No unconditional enemy or hidden statistics.

Основания: UX 4.6/4.13; ARCH-MODE; ARCH-MATCH15/18.

### 6.35.9. Interaction and selection (ARCH-FEAT09)

Alternatives: Mesh/instance ID stored as target; refresh stale action context.

**Принято:** interaction feature obtains current permitted candidate and action hints through Match/public read, submits semantic operation via Match. Workspace stores bounded local selection reference with semantic ID/type + originating generation/read context, not Object3D/ECS handles. Revalidate at current read and admission; missing/revoked clears actionable selection or marks unavailable, not proof destroyed. Never carry old selection across restore/limited apply without explicit permitted re-selection. Context menu and tool hints reflect available facts, not permission grant. One input path per gesture, no competing action subscription in panel and Match.

Основания: UX 4.7; ARCH-PCE08/17; ARCH-RENDER15; ARCH-INPUT16; ARCH-MATCH08.

### 6.35.10. Construction workspace (ARCH-FEAT10)

Alternatives: UI mutates ECS; editor undo restores full checkpoint; reserve resources on preview.

**Принято:** workspace store owns local editor context, selected part/connection/group refs, selected definition/config draft, placement transform, grid/snap/frame/selection mode, bounded preview request revision and advisory diagnostics. No authoritative topology, cost ledger or live physics. Construction feature requests scoped preview through Match, discards late results against draft revision+origin context, applies semantic commands, Game revalidates P2. Local draft undo only unsubmitted reversible editor changes if supported; committed operation compensation only explicit Game command and rules, no free repair/refund/history rollback. Preview nonauthoritative and no cost reservation. Mode/permission change invalidates incompatible draft, do not secretly submit.

Основания: UX 4.8; ARCH-BUILD; ARCH-BP; ARCH-RENDER16; ARCH-MATCH08/16.

### 6.35.11. Catalog and hotbar (ARCH-FEAT11)

Alternatives: Hardcode duplicate catalog and availability; shortcut is an owned item.

**Принято:** catalog feature reads exact public definitions and current scoped availability/price; pure search/filter/sort and labels, local query/filter state. No GameMode/Catalog Store duplicating immutable definitions. Selection emits definition/config reference to View/workspace; View coordinates construction, no feature import. Hotbar references tagged item/definition/tool/action as supported, local workspace owns session shortcut choices; actual custody/equipment and active control from Game. Invalid shortcut disabled/unavailable, not create item; persistence of favorites/recent/hotbar beyond current session only after explicitly approved preference schema, no extra storage assumed. Candidate list bounded, exact count UX implementation.

Основания: UX 4.6/4.9/4.10; ARCH-DEF; ARCH-CHAR17; ARCH-STORE04.

### 6.35.12. Inventory and equipment (ARCH-FEAT12)

Alternatives: Optimistically transfer actual item on drag; calculate capacity from UI slots.

**Принято:** inventory feature reads permitted custody/equipment/container facts, presents actual capacity only where available, local selection/drag draft. Drag/drop constructs explicit source/target intent with item identity and originating context, never changes canonical list until committed scoped result. Pending move overlay distinct, reject/stale resets draft and refreshes facts. No invented fixed grid, item stacking, nesting or ownership; Game rules from 6.15/23. No duplicate inventory store; gameplay projection scoped and details requested only when needed. Hotbar edit local vs actual equip semantic action distinct.

Основания: UX 4.10; ARCH-CHAR17/18; ARCH-MODE20; ARCH-PCE17.

### 6.35.13. Configuration and diagnostics (ARCH-FEAT13)

Alternatives: UI writes live machine state on each slider; derive hidden network values.

**Принято:** configuration feature uses allowed parameter descriptors/capabilities and typed draft with base context/definition revision; explicitly apply semantic config, display requested/admitted/actual separately. Numeric local validation advisory, no direct motor/energy API. Diagnostics feature reads scoped mechanical/energy/signal/anomaly/connection facts; unknown distinct from zero or false. Bounded owner-local diagnostic samples only if actual need, clear on generation/availability loss, no global event ordinal or native snapshot, no second authoritative history. Graph UI emits preview/selection requests and uses permitted endpoints, never expands hidden graph. No user code evaluator.

Основания: UX 4.11; ARCH-AUTO; ARCH-ENER; ARCH-ANOM; ARCH-PROJ; ARCH-MATCH15.

### 6.35.14. Blueprint feature and library (ARCH-FEAT14)

Alternatives: Store Game instance or auto-instantiate imported record.

**Принято:** blueprints store owns repository access, bounded page metadata, on-demand selected validated document, CRUD status/revision; retains app lifetime independent of Match. Reuse 6.32 persistence/domain exact paths, no direct IDB from feature. Feature import/export via Core filesystem and pure codec, explicit save/replace/delete with expected recordRevision; conflict prompts through View/Overlay. Capture/preview/recreate only through Match capability, independent description handed to library save; stale capture cannot modify new context. Creation outcome not persistence outcome. Shared library widget reused menu/game, no construction feature dependency. Incompatible records preserved per 6.32, no auto creation or cost reservation.

Основания: ARCH-STORE07–21; ARCH-BP; UX 4.12; ARCH-APP05.

### 6.35.15. Settings and locale (ARCH-FEAT15)

Alternatives: Separate language store, persist entire Pinia and apply effects inside store.

**Принято:** settings store owns validated desired preferences, persisted status/revision and effective status values reported by owner; repository/coalesced writes from 6.32. settings/locale features and setup apply via narrow Core/Match/i18n capabilities, no DOM/renderer in store. One language preference, supported locale registry pure/Config, i18n runtime integration 6.36/37; no two-way watchers that overwrite newer preference. Remapping modal emits confirmation and registers isolated input scope, validate atomic mapping; fresh press and neutralization per 6.29. Defaults reset explicit, failure shows unsaved/effective fallback separately. No persistent Game state.

Основания: ARCH-STORE04–06; ARCH-INPUT19; ARCH-APP15; UX 4.14.

### 6.35.16. Pause and lifecycle scenario (ARCH-FEAT16)

Alternatives: Route unmount stops Game; settings panel pauses multiplayer.

**Принято:** pause feature uses Match public requestPause/resume/leave/restart and actual capability; View mediates confirmation, navigation after actual lifecycle result. Local menu state scoped to View/feature, no authoritative pause boolean in Pinia. Solo allowed pause and resume gate per 6.33, shared local menu only releases input until stage7 policy. On leave warn about unsaved local drafts/world consequences, no full snapshot save promise. Closing panel does not cancel admitted commands. Result feature consumes actual terminal result, not timeout.

Основания: ARCH-MATCH10/14/18/19; ARCH-APP05/09; UX 4.14.

### 6.35.17. Generic loader, dialog and notifications (ARCH-FEAT17)

Alternatives: Store arbitrary callbacks/promises/DOM nodes; global modal queue changes Game.

**Принято:** loader stores scoped factual readiness summaries from setup/Match/resource owners, no duplicate task runner, unknown progress explicit. dialog store serializable descriptor queue and active getter; overlay owner holds bounded callback/resolver registry outside reactive state, resolve once and clear owner generation, no callback in Pinia. notifications store bounded display messages by scope/severity/local receipt key, aggregate cosmetic repetition only, preserve required operation status elsewhere. Provider/overlay owns timers, focus/Input layer and display; feature emits request/result, View/Provider mediates, no feature→overlay import. Actual errors localized via safe code and bounded detail, no raw secret/log payload.

Основания: Blind dialog/loader stores; ARCH-APP08/09; ARCH-INPUT08/13; UX 4.15.

### 6.35.18. Reset and disposal (ARCH-FEAT18)

Alternatives: $dispose automatically deletes all state; keep stale subscribers on restart.

**Принято:** Explicit resetSession(oldGeneration) clears session/gameplay/workspace actionable data and scoped display entries, invalidates pending local UI operations without claiming rollback of committed effects. Setup owns read port subscription cleanup, feature/component scopes own listeners, dialog/notification provider cleans callbacks/timers. Settings and library survive session leave; repository close on app dispose; stale async result ignored for old UI but actual committed storage effect reported/re-read when relevant. Setup Stores explicit reset, $dispose stops own scope/registration but state entry may remain; explicitly remove only owned state where required, disposePinia for entire app/test only. No HMR or DevTools time travel as Game restore.

Основания: TS-SM12/15/16; ARCH-CORE08; ARCH-MATCH16/19; ARCH-STORE20.

### 6.35.19. Performance and diagnostics (ARCH-FEAT19)

Alternatives: Every physics tick triggers full Vue render; deep watch whole Game.

**Принято:** Match supplies selective coherent read models, shallowRef immutable-by-ownership replacement on relevant change; avoid deep watchers and giant reactive array of all parts. UI computes local derived labels/filters, bounded visible pages and optional measured virtualization; display clocks interpolate only presentation with authoritative phase deadline facts, never advance mode. Required result/critical feedback separate from coalesced cosmetic state. Profile subscriptions/allocation/HUD latency on W1/W2/W3, no unverified cadence or FPS claim. No new reactive/event framework.

Основания: TS-SM07/08/13; ARCH-MATCH15; ARCH-RENDER21; 5.21.

### 6.35.20. File layout and dependency graph (ARCH-FEAT20)

Alternatives: Feature sibling imports and shared gameplay widgets; duplicate 6.32 persistence files.

**Принято:** Fourteen feature groups and nine stores under existing App architecture, candidate public owner index.ts only where multiple consumers justify, scoped composables/widgets and owner contracts. Preserve exact existing settings/blueprints persistence and domain paths; no route or new layer. Feature→store/domain/shared/Core/Match public capability, store→domain/shared pure/Core persistence/Match read contract via setup, no sibling feature or default cross-store edge. View/Provider/Setup compose through injected props/emits. Actual TypeScript/SFC/type graph 6.41, exact naming 6.38.

Основания: ARCH-MD11–18; ARCH-APP18/19; ARCH-STORE21.

### 6.35.21. Verification and handoff (ARCH-FEAT21)

Alternatives: Treat planned graph as working implementation.

**Принято:** Test actual Pinia fresh instance and action behavior (not only stubbed), read-slice coherence, no proxy/SDK state, stale selection/operation, zero/multiple tick admission display, workspace preview and inventory/config rejects, Blueprint transaction conflict, settings apply/persist failure, scoped overlay completion and reset/dispose, no feature peer imports or domain rule duplication. Exact fields/API, cadence, UI components and route/setup binding remain open; 6.36/37/38/39/41/42 and stages 8/9/11/13. No code/config/dependency/install or Blind change.

Основания: ARCH-PR17/18; TS-SM18; ARCH-APP20.

## 4. Feature ownership and public scenario surface

| Feature | Store/read source | Candidate public operations (not final signatures) |
| --- | --- | --- |
| matchSetup | preGame; pure mode options | setDraft, resolveConfig, startSolo, requestPreparation |
| lobby | session; Match preparation capability | requestCreate/Join/Ready/Start/Leave only as supported in 7 |
| gameplay | gameplay scoped HUD | derive HUD, show current hints |
| interaction | gameplay/workspace | selectCandidate, requestAction |
| construction | workspace; scoped current facts | editDraft, requestPreview, submitPlacement/connection/edit |
| catalog | pure definitions + scoped availability | filter, selectDefinition (local intent) |
| inventory | gameplay; scoped detail | requestTransfer/Equip/Drop, shortcut intent |
| configuration | gameplay; local draft | editParameter, applyConfiguration |
| diagnostics | scoped detail/read facts | selectDiagnosticView, inspect available relations |
| blueprints | blueprints repository + Match optional capability | list/read/import/export/save/delete; capture/preview/recreate intent |
| gameMode | gameplay/session | display phase/objectives/result; supported mode intent |
| settings | settings | edit/apply/reset/remap/flush |
| pause | session/gameplay and Match | requestPause/Resume/Leave/Restart |
| locale | settings and injected i18n | selectLocale, resolve localized labels |

These operations are conceptual UI-facing scenarios, not new Game commands. Actual semantic commands use previously approved Game union and current context. Feature local UI outputs composed by View/Provider/Setup. Catalog and blueprint selection emitted to construction workspace through composition, no sibling feature import. Inventory shortcut selection distinct from actual equip. Settings widget reused menu/game. Shared UI components remain domain-neutral.

## 5. Store contracts

| Store ID | Lifetime / owned state | Candidate actions and getters |
| --- | --- | --- |
| settings | app; desired envelope, effective status, persisted revision/status | load, patchValidated, reportEffective, resetDefaults, flush; dirty, saveStatus |
| blueprints | app; bounded metadata page, selected document, record revision, CRUD state | loadPage, read, create, replace(expectedRevision), delete(expectedRevision), clearSelection; compatibility, canExport |
| preGame | preparation flow; local mode/config draft | setDraft, reset; pure resolved draft validity |
| session | app instance / current session projection | applyRead, invalidate, resetSession; actual status, supported capability |
| gameplay | current scope; grouped owned read slice and bounded result display | applyRead, applyOutcome, invalidate, resetSession; HUD/phase/own capability selectors |
| workspace | current gameplay context; local selection, editor draft, shortcuts, preview diagnostics | setSelection, editDraft, setSnap, setShortcut, applyPreviewIfCurrent, invalidate, resetSession |
| loader | app; scope-keyed readiness summaries | applyProgress, closeScope, resetScope; actual readiness summary |
| dialog | app; bounded descriptor queue with owner generation | enqueue, takeOnce, cancelScope; active descriptor |
| notifications | app; bounded scoped presentation entries | push, aggregateCosmetic, dismiss, clearScope; visible entries |

Getter availability is display hint only, not authorization. Store actions are app-state operations, not Game lifecycle calls. Actual read-only Match capability bound by Setup, features use intent/lifecycle capability. Never expose mutable Game or actual pending queue; UI result records bounded and read-only by convention. No store-to-store imports baseline, compose at allowed layer. Store state properties returned from Setup Store; nonreactive injected ports/cleanup handles held outside state and scoped by owner, not hidden reactive state. Explicit reset, unsubscribe and cleanup.

### 5.1 Read coherence and action display

Match owns delivery and pending commands. Setup binds read-only subscriptions. Replace grouped gameplay read slice atomically at coherent boundary; session and gameplay separate, cross-slice UI checks matching context/generation before deriving action. On restore/limited apply, invalidate actionable views then publish new scoped values, no stale carry-over. Shallow root replacement with owned DTO; high-frequency poses bypass Pinia. No hidden global revision/ordinal. UI operations distinguish local draft, queued local intent, Game admission, terminal committed outcome, expected rejection and unknown/interrupted where supported. UI cancel cannot revoke accepted work. No retry on timeout unless separate approved policy. Required outcome handling independent of toast retention.

### 5.2 Workspace versus authoritative state

| Local workspace | Game / Match source |
| --- | --- |
| Selected reference + origin context | actual available entity and authority |
| Placement draft and snap policy | validated plan and actual created entity |
| Preview diagnostics (versioned advisory) | revalidation at P2 |
| Shortcut reference | actual custody/equipment/control |
| Local undo of unsubmitted edit | explicit permitted semantic compensation only |
| Display status | actual committed result |

Preview response matches draft revision AND current scope; discard stale results. Invalidation clears actionable selection without inferring destruction. Unknown state never becomes false/zero by fallback. No persistent hotbar/favorite/history schema added without approval. Local undo cannot restore Game or refund construction. Configuration draft base revision and origin context checked, exact parameter capability from Game, no direct energy/physics write.

## 6. Projected file organization

```text
apps/client/src/app/
├── features/
│   ├── matchSetup/
│   │   ├── composables/useMatchSetup.ts
│   │   └── widgets/WidgetMatchSetup.vue
│   ├── lobby/
│   │   ├── composables/useLobby.ts
│   │   ├── widgets/WidgetLobby.vue
│   │   └── widgets/WidgetSessionJoin.vue
│   ├── gameplay/
│   │   ├── composables/useGameplayHud.ts
│   │   ├── widgets/WidgetGameplayHud.vue
│   │   ├── widgets/WidgetCharacterStatus.vue
│   │   └── widgets/WidgetMachineHud.vue
│   ├── interaction/
│   │   ├── composables/useWorldInteraction.ts
│   │   ├── widgets/WidgetInteractionHints.vue
│   │   └── widgets/WidgetObjectInspection.vue
│   ├── construction/
│   │   ├── composables/useConstruction.ts
│   │   ├── composables/usePlacementPreview.ts
│   │   ├── widgets/WidgetBuildWorkspace.vue
│   │   └── widgets/WidgetBuildTools.vue
│   ├── catalog/
│   │   ├── composables/useComponentCatalog.ts
│   │   ├── widgets/WidgetComponentCatalog.vue
│   │   └── ui/UiComponentCard.vue
│   ├── inventory/
│   │   ├── composables/useInventory.ts
│   │   ├── widgets/WidgetInventory.vue
│   │   ├── widgets/WidgetEquipment.vue
│   │   └── widgets/WidgetHotbar.vue
│   ├── configuration/
│   │   ├── composables/useDeviceConfiguration.ts
│   │   └── widgets/WidgetDeviceConfiguration.vue
│   ├── diagnostics/
│   │   ├── composables/useDiagnostics.ts
│   │   ├── widgets/WidgetDiagnostics.vue
│   │   └── widgets/WidgetConnectionDiagnostics.vue
│   ├── blueprints/
│   │   ├── composables/useBlueprintLibrary.ts
│   │   ├── composables/useBlueprintOperations.ts
│   │   ├── widgets/WidgetBlueprintLibrary.vue
│   │   └── widgets/WidgetBlueprintDetails.vue
│   ├── gameMode/
│   │   ├── composables/useGameModeView.ts
│   │   ├── widgets/WidgetModeStatus.vue
│   │   └── widgets/WidgetMatchResult.vue
│   ├── settings/
│   │   ├── composables/useSettings.ts
│   │   ├── composables/useInputRemapping.ts
│   │   ├── helpers/applyPreferences.helper.ts
│   │   ├── widgets/WidgetSettingsPanel.vue
│   │   └── widgets/WidgetInputRemapping.vue
│   ├── pause/
│   │   ├── composables/usePauseMenu.ts
│   │   └── widgets/WidgetPauseMenu.vue
│   └── locale/
│       ├── composables/useLocale.ts
│       └── composables/useAppLanguage.ts
└── stores/
    ├── settings/
    │   ├── settings.store.ts
    │   ├── settings.types.ts
    │   ├── actions/createSettingsActions.ts
    │   └── persistence/ # existing 6.32 paths
    ├── blueprints/
    │   ├── blueprints.store.ts
    │   ├── blueprints.types.ts
    │   ├── actions/createBlueprintActions.ts
    │   └── persistence/ # existing 6.32 paths
    ├── preGame/
    │   ├── preGame.store.ts
    │   └── preGame.types.ts
    ├── session/
    │   ├── session.store.ts
    │   └── session.types.ts
    ├── gameplay/
    │   ├── gameplay.store.ts
    │   ├── gameplay.types.ts
    │   └── actions/applyGameplayRead.ts
    ├── workspace/
    │   ├── workspace.store.ts
    │   ├── workspace.types.ts
    │   └── actions/createWorkspaceActions.ts
    ├── loader/
    │   ├── loader.store.ts
    │   └── loader.types.ts
    ├── dialog/
    │   ├── dialog.store.ts
    │   └── dialog.types.ts
    └── notifications/
        ├── notifications.store.ts
        └── notifications.types.ts
```

66 new candidate paths (41 TS, 25 Vue SFC), 44 feature files and 22 store files. Existing 6.32 settings/blueprints persistence paths retained and not counted. Existing 6.34 domain/view/overlay paths retained. No empty scaffolds. Public owner index optional where needed, exact final contracts/naming and combined tree 6.38/41. Some widgets may merge if implementation confirms fewer components sufficient; no additional MVP feature implied.

## 7. Dependency and composition

```mermaid
flowchart TD
 V[View / Provider / Setup] --> F[Feature]
 V --> S[Store]
 V --> O[Overlay]
 O --> S
 O --> U[Shared]
 F --> S
 F --> D[Pure Domain]
 F --> U
 F --> C[Core]
 F --> I[Match intent / read port]
 S --> D
 S --> U
 S --> C
 S --> R[Match read-only port]
 D --> G[Game type / pure API]
 D --> C
 U --> C
```

Grouped ownership graph, not wider import permission: only existing ARCH-MD11/12/APP18 edges. View/Provider/Setup group represents distinct allowed composition per 6.34, no Setup→View. Feature never imports Overlay or other Feature, store→Shared pure contracts only, domain→Core pure only. Feature/store may use permitted Game T/P and Config/Assets per prior matrix. Match ports point to public Match, no reverse import; store sees only read capability supplied by setup. No source graph exists yet; group-level check cannot prove actual files acyclic.

## 8. Scenario boundaries

- Start: local draft -> pure resolve -> feature calls Match -> actual readiness -> View navigation. No mock success, no room protocol now.
- Build: catalog emits selection -> workspace draft -> scoped preview -> explicit submit -> Game outcome -> scoped read. No optimistic canonical topology.
- Inventory: drag draft -> semantic transfer intent -> pending display -> committed result; no UI custody mutation.
- Blueprint: capture/read/import -> validated independent description -> explicit library transaction; recreate separate contextual Match intent. Conflicts preserve existing record.
- Settings: validated desired preference -> feature/setup applies actual effect -> report effective status -> coalesced save -> actual persisted status. No language duplication.
- Pause: local overlay and Input scope -> Match capability -> actual pause/resume/leave; shared menu no automatic Game stop.
- Generic feedback: feature emits request or result -> View/Provider mediates -> generic overlay; callbacks outside Pinia, generation-scoped resolve once; required operation status retained independently of cosmetic toast.

## 9. Lifecycle and tests

Application starts with explicit Pinia instance and setup injection; actual order 6.37. On leave/replacement invalidate scope, stop feature/overlay operations, detach read bindings as required, reset session/gameplay/workspace and old scoped dialog/notification/loader entries, rebind only current owner. App-lifetime settings/library survive; close repository only by actual owner disposal. Do not treat Pinia $dispose as guaranteed state deletion; explicit owned reset/removal where needed. No devtools time travel into Game.

| Planned check | Expected |
| --- | --- |
| Fresh Pinia, actual actions, reset/dispose | independent store lifetime, no hidden state |
| Static imports/type/SFC fixtures | no feature peers, forbidden store/Game/DOM edges |
| Match read slices/replacement | coherent scope, no old actionable selection |
| Admission vs outcome, timeout/cancel | no fake success or retry |
| Catalog/build preview and draft invalidation | advisory only, no stale submit |
| Inventory/configuration rejection | no optimistic authoritative mutation |
| Blueprint conflict/invalid/import without Game | correct 6.32 repository/semantic boundary |
| Settings apply/save failure/remap | desired/effective/persisted distinct |
| Modal/focus/notification scope and stale callback | single completion, correct cancellation |
| Menu/back/leave/restart | explicit lifecycle, no shared pause inference |
| W1/W2/W3 HUD/read allocation and latency | measured selective updates |

No runtime tests. Actual Pinia compatibility, exact DTO/action signatures, preview semantics, page/notification/diagnostic bounds, cadence and UI implementation open. 6.36/37/38/39/41/42 integration and review; 7 shared integration, 8/9/11/13 runtime evidence.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-FEATR01 | Feature peer import or overlay coupling | Critical | 6.41/12 |
| ARCH-FEATR02 | Store invokes Game or Match lifecycle | Critical | 6.41/11 |
| ARCH-FEATR03 | Game/SDK instance in reactive state | Critical | 11 |
| ARCH-FEATR04 | Whole hidden world or global ordinal leaked to App | Critical | 7/11 |
| ARCH-FEATR05 | Incoherent slices combine incompatible contexts | Critical | 11 |
| ARCH-FEATR06 | Old selection/action rebound after restore | Critical | 11 |
| ARCH-FEATR07 | UI local enqueue interpreted as committed result | Critical | 11 |
| ARCH-FEATR08 | UI pending display becomes executable queue/retry | Critical | 11 |
| ARCH-FEATR09 | Mock lobby or draft asserts actual readiness | Critical | 7/11 |
| ARCH-FEATR10 | HUD calculates hidden facts or authoritative phase | Critical | 11 |
| ARCH-FEATR11 | Preview treated as valid placement/cost reserve | Critical | 11 |
| ARCH-FEATR12 | Local undo restores Game or refunds resources | Critical | 11 |
| ARCH-FEATR13 | Shortcut interpreted as owned item/control | Critical | 11 |
| ARCH-FEATR14 | Inventory drag changes canonical custody | Critical | 11 |
| ARCH-FEATR15 | Config draft directly mutates machine state | Critical | 11 |
| ARCH-FEATR16 | Blueprint library write and Game creation conflated | Critical | 11 |
| ARCH-FEATR17 | Settings effect and persistence falsely reported | Critical | 11 |
| ARCH-FEATR18 | Local pause menu stops shared world | Critical | 7/11 |
| ARCH-FEATR19 | Dialog stale callback or double completion | Critical | 11 |
| ARCH-FEATR20 | Session reset leaks subscriptions/old scope | Critical | 11 |
| ARCH-FEATR21 | Unbounded reactive projection or notification history | High | 13 |
| ARCH-FEATR22 | Feature/store count and exact contracts drift | High | 6.41 |
| ARCH-FEATR23 | Localization state duplicates preferences | High | 6.36/37 |
| ARCH-FEATR24 | Pinia API compatibility and actual UI performance unverified | High | 9/13 |
| ARCH-FEATR25 | Blind structure mistaken for tested RP | High | 9/11 |

25 records, 20 critical and 5 high, all open; overlaps prior design risks possible.

## 11. Result

21 decisions ARCH-FEAT01–21. Independent candidates: 14 features, nine stores, local workspace separate from scoped gameplay read, one settings locale preference, pure mode options rather than duplicate store, grouped read coherence and bounded result display, no default cross-store imports. No new game mechanics. Exact contracts/limits, Pinia runtime behavior and performance unverified. No source/config/dependency/install/tests/Blind changes. Next 6.36 Shared UI & Design System.
