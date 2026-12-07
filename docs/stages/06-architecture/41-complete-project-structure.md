# 6.41 — Complete Project Structure

**Проект:** Rivet Paradox.  
**Блок:** Final Architecture, 1/2.  
**Дата:** 2026-12-07.  
**Статус:** консолидированная целевая структура; не реализация.  
**Базовая ревизия:** b3e3352ea933b7c74bd21e4fcc859da95c52956e.  
**Blind:** feature/engine-math, 3e3d64f432d3e6e10d171dac9931103df0db9dd5, read-only.

## 1. Sources and scope

Reopened repository/architecture plan, dependency matrix, Engine/Game API, all explicit source trees 6.5–37 and test/docs trees 6.39–40. 6.38 example trees are illustrative, not additional files. Actual baseline Git tree fetched at pinned revision; Blind actual tree re-read at pinned reference. Blind app ten layers, core tool ownership, Game/Engine independence, AGENTS/skills and docs organization retained. Differences: one root npm vs local file packages, Web-only vs native platforms, Presentation outside Engine, no Docusaurus, no selected Host/server model before stage7. See [repository](02-repository-and-package-architecture.md), [dependencies](03-module-and-dependency-architecture.md), [ownership](04-contracts-and-ownership.md), [style](38-code-style-and-module-organization.md), [tests](39-testing-diagnostics-and-verification.md), [docs](40-documentation-and-ai-architecture.md).

## 2. Decisions

| ID | Direction |
| --- | --- |
| ARCH-TREE01 | Consolidation scope |
| ARCH-TREE02 | Single npm and source roots |
| ARCH-TREE03 | Tree merging and duplicate identity |
| ARCH-TREE04 | Engine contracts |
| ARCH-TREE05 | Game ownership and public API |
| ARCH-TREE06 | Cross-domain static dependency discipline |
| ARCH-TREE07 | Client and ownership |
| ARCH-TREE08 | Naming reconciliation |
| ARCH-TREE09 | Authority conflicts and later refinements |
| ARCH-TREE10 | Execution stages and generated assets |
| ARCH-TREE11 | Verification and handoff |

### 6.41.1. Consolidation scope (ARCH-TREE01)

Alternative: Complete design inventory, not generated repo.

**Принято:** Merge explicit file leaves from 6.2, 6.5–37, 6.39–40 and existing historical tree at pinned baseline; 6.38 illustrative examples excluded. Existing stage files are factual, all other paths candidates. Asset files, conditional CI and optional plugin integration named only when specified. No placeholder scaffolds.

Основания: 6.2/6.38–40.

### 6.41.2. Single npm and source roots (ARCH-TREE02)

Alternative: Copy Blind independent packages.

**Принято:** One root manifest/lock; engine/src, game/src, apps/client/src. No workspace, file: package, server/native/documentation app or generic packages/shared. Root commands and Vite client root; dist generated not versioned. Explicit headless TS contexts and separate test/tool contexts.

Основания: ARCH-RP; ARCH-MD.

### 6.41.3. Tree merging and duplicate identity (ARCH-TREE03)

Alternative: Preserve duplicated declarations as multiple files.

**Принято:** Canonical path once, owner by path and responsibility, retain source references. Same filename in different owner directories is not duplicate. Merge directory descriptions and slash notation into one real nesting. Root files repeated in 6.34/37 are future, not existing. Config and assets leaf groups remain independent. No rename without identified reason.

Основания: ARCH-STYLE02/19.

### 6.41.4. Engine contracts (ARCH-TREE04)

Alternative: Expose full SDK or add facade.

**Принято:** Four technical modules, physics→math only; public index.ts root and four module entries. Game calls technical ports; no Game state, renderer, wall-clock, native SDK exposure. Conditional Rapier/bitECS/glMatrix details and actual SDK checks remain open.

Основания: 6.5–9.

### 6.41.5. Game ownership and public API (ARCH-TREE05)

Alternative: Create network roles, one universal state setter.

**Принято:** Game root explicitly exports factories, semantic contracts and documented capabilities; complete/limited capabilities separate, source-independent. Game composition and systems own phases, world and domain owners own facts. Refine older limited step wording using 6.27: no local full step/admission forwarding assumed. Blueprint read/preview vs P2 recreate separate. No new gameplay commands invented.

Основания: 6.10–27.

### 6.41.6. Cross-domain static dependency discipline (ARCH-TREE06)

Alternative: Declare all port calls as imports or treat grouped DAG as actual proof.

**Принято:** Maintain 6.3 top/app/shared and Engine graphs; domain-specific dependency diagrams describe composition and injected port contracts, not unrestricted sibling imports. Game orchestration imports narrow owner interfaces; owner interactions via explicit permitted contracts and injected facts/ports, no peer cycles. Consolidate semantic relationship map below; actual source allowlist and closure tested when code exists. No unsupported claim whole future file graph validated.

Основания: ARCH-MD16–18; ARCH-TEST04/05.

### 6.41.7. Client and ownership (ARCH-TREE07)

Alternative: Collapse Match/Core/Presentation into Vue stores.

**Принято:** Keep App/Core/Match/Presentation/Config/Assets siblings; Match owns coordination and external debt, scoped read models; Core technical capabilities; Presentation visual/audio; App scenario, UI, preference/library state. Config names/values leaf, Assets manifests/locale/immutable resource references leaf. No reverse edges. Bootstrap composition not a new domain package.

Основания: 6.28–37.

### 6.41.8. Naming reconciliation (ARCH-TREE08)

Alternative: Mass rename prior paths.

**Принято:** Retain scoped type.ts/tool.ts and setupLifecycle.type.ts convention; .const.ts/.constants.ts both allowed where already named. Keep web.adapter.ts vs browser.adapter.ts as owner-local candidate names, unify only if actual identical semantic responsibility in implementation. Preserve single definition of gameStep/context and app root; no speculative rename of domain keys.

Основания: ARCH-STYLE01/02.

### 6.41.9. Authority conflicts and later refinements (ARCH-TREE09)

Alternative: Silently resolve substantive differences.

**Принято:** Use established later refinements only when same scope explicitly clarified: 6.27 limited capability, 6.34 Config navigation, 6.35 store read-only, 6.36 native/Reka. Damage canonical condition vs Character condition projection and phase effects require owner contract check; no second health writer. 6.14 phase function names cover P5b/P7/P10/P11 internally, no extra task files implied. Router/App root dependency descriptions reconcile to 6.3, no new direct edges. Any genuine unresolved conflict listed for 6.42/owner approval.

Основания: ARCH-DMG; ARCH-SYS; ARCH-APP; ARCH-UI.

### 6.41.10. Execution stages and generated assets (ARCH-TREE10)

Alternative: Create all candidate files in stage9.

**Принято:** Tag existing, stage6 records, stage9 foundation/config, stage10 documentation/agents, stage11 production/owner tests, 9/11 conditional test context. Actual initial entry files may be minimal authorized foundation at 9; detailed semantics at 11. CI templates/workflow names stage14; asset filenames and licenses as actual content selected; plugin manifests only 10 if verified. Stage7 protocol and 8 feasibility can revise candidate paths with explicit record; no placeholders now.

Основания: project plan; ARCH-RP; ARCH-DOC.

### 6.41.11. Verification and handoff (ARCH-TREE11)

Alternative: Treat count or acyclic grouped model as runtime evidence.

**Принято:** Validate normalized unique paths, file/directory collision absence, source owner coverage, actual baseline tree, four grouped DAGs, public API scope and duplicate register. No source imports exist to analyze; no runtime/build/lint/test claims. Complete final audit of all decisions/risks/requirements in 6.42. Exact implementation signatures, allowed file-level edges, budgets, SDK checks remain stage8/9/11/13. Only one documentation commit.

Основания: 00 plan; ARCH-TEST; ARCH-DOC.

## 3. Complete consolidated tree

Every concrete leaf from the selected architecture trees is represented once; source tree declarations may repeat a path. Tags: [existing] actual baseline file, [6] stage documentation, [9] foundation candidate, [9/11] test setup/implementation as needed, [10] thematic documentation and AI, [11] production/test candidate. App.vue/main.ts and root public entrypoints are future files: minimal authorized bootstrap may be created in stage9, actual features stage11. No file is created by this tree. Conditional directories with no named leaf identify asset/CI/tool/test groups, not empty scaffolding. Generated node_modules/dist/coverage/test-results/playwright-report etc excluded; actual history shown at baseline. Stage7/8 may lead to explicit approved corrections before implementation.

```text
build-and-break/
├── .ai-core/
│   ├── client/
│   │   └── skills/
│   │       ├── match-architecture/
│   │       │   └── SKILL.md [10]
│   │       ├── platform-bridge/
│   │       │   └── SKILL.md [10]
│   │       ├── ui-animation/
│   │       │   └── SKILL.md [10]
│   │       ├── ui-ux-design/
│   │       │   └── SKILL.md [10]
│   │       ├── visual-asset-design/
│   │       │   └── SKILL.md [10]
│   │       └── visual-review/
│   │           └── SKILL.md [10]
│   ├── engine/
│   │   └── skills/
│   │       └── engine-architecture/
│   │           └── SKILL.md [10]
│   └── game/
│       └── skills/
│           ├── game-architecture/
│           │   └── SKILL.md [10]
│           └── game-design/
│               └── SKILL.md [10]
├── .github/
│   ├── ISSUE_TEMPLATE/ # conditional group, no named leaf
│   └── workflows/ # conditional group, no named leaf
├── apps/
│   └── client/
│       ├── public/ # conditional group, no named leaf
│       ├── src/
│       │   ├── app/
│       │   │   ├── domain/
│       │   │   │   ├── blueprints/
│       │   │   │   │   ├── blueprintDocument.schema.ts [11]
│       │   │   │   │   ├── blueprintDocument.types.ts [11]
│       │   │   │   │   ├── blueprintLibrary.types.ts [11]
│       │   │   │   │   ├── decodeBlueprintDocument.ts [11]
│       │   │   │   │   ├── encodeBlueprintDocument.ts [11]
│       │   │   │   │   ├── migrateBlueprintDocument.ts [11]
│       │   │   │   │   └── resolveBlueprintCompatibility.ts [11]
│       │   │   │   ├── construction/
│       │   │   │   │   ├── constructionDraft.types.ts [11]
│       │   │   │   │   └── mapConstructionDiagnostics.ts [11]
│       │   │   │   ├── game/
│       │   │   │   │   ├── gameConfigurationDraft.types.ts [11]
│       │   │   │   │   ├── gameModeOption.types.ts [11]
│       │   │   │   │   ├── mapGameModeOptions.ts [11]
│       │   │   │   │   └── resolveGameConfiguration.ts [11]
│       │   │   │   ├── gameplay/
│       │   │   │   │   ├── gameplayView.types.ts [11]
│       │   │   │   │   ├── mapHudView.ts [11]
│       │   │   │   │   └── mapInspectionView.ts [11]
│       │   │   │   ├── session/
│       │   │   │   │   ├── sessionPreparationDraft.types.ts [11]
│       │   │   │   │   └── validateSessionPreparationDraft.ts [11]
│       │   │   │   └── settings/
│       │   │   │       ├── migratePreferences.ts [11]
│       │   │   │       ├── preferences.schema.ts [11]
│       │   │   │       └── preferences.types.ts [11]
│       │   │   ├── features/
│       │   │   │   ├── blueprints/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   ├── useBlueprintLibrary.ts [11]
│       │   │   │   │   │   └── useBlueprintOperations.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetBlueprintDetails.vue [11]
│       │   │   │   │       └── WidgetBlueprintLibrary.vue [11]
│       │   │   │   ├── catalog/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useComponentCatalog.ts [11]
│       │   │   │   │   ├── ui/
│       │   │   │   │   │   └── UiComponentCard.vue [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetComponentCatalog.vue [11]
│       │   │   │   ├── configuration/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useDeviceConfiguration.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetDeviceConfiguration.vue [11]
│       │   │   │   ├── construction/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   ├── useConstruction.ts [11]
│       │   │   │   │   │   └── usePlacementPreview.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetBuildTools.vue [11]
│       │   │   │   │       └── WidgetBuildWorkspace.vue [11]
│       │   │   │   ├── diagnostics/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useDiagnostics.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetConnectionDiagnostics.vue [11]
│       │   │   │   │       └── WidgetDiagnostics.vue [11]
│       │   │   │   ├── gameMode/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useGameModeView.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetMatchResult.vue [11]
│       │   │   │   │       └── WidgetModeStatus.vue [11]
│       │   │   │   ├── gameplay/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useGameplayHud.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetCharacterStatus.vue [11]
│       │   │   │   │       ├── WidgetGameplayHud.vue [11]
│       │   │   │   │       └── WidgetMachineHud.vue [11]
│       │   │   │   ├── interaction/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useWorldInteraction.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetInteractionHints.vue [11]
│       │   │   │   │       └── WidgetObjectInspection.vue [11]
│       │   │   │   ├── inventory/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useInventory.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetEquipment.vue [11]
│       │   │   │   │       ├── WidgetHotbar.vue [11]
│       │   │   │   │       └── WidgetInventory.vue [11]
│       │   │   │   ├── lobby/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useLobby.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetLobby.vue [11]
│       │   │   │   │       └── WidgetSessionJoin.vue [11]
│       │   │   │   ├── locale/
│       │   │   │   │   └── composables/
│       │   │   │   │       ├── useAppLanguage.ts [11]
│       │   │   │   │       └── useLocale.ts [11]
│       │   │   │   ├── matchSetup/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useMatchSetup.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetMatchSetup.vue [11]
│       │   │   │   ├── pause/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── usePauseMenu.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetPauseMenu.vue [11]
│       │   │   │   └── settings/
│       │   │   │       ├── composables/
│       │   │   │       │   ├── useInputRemapping.ts [11]
│       │   │   │       │   └── useSettings.ts [11]
│       │   │   │       ├── helpers/
│       │   │   │       │   └── applyPreferences.helper.ts [11]
│       │   │   │       └── widgets/
│       │   │   │           ├── WidgetInputRemapping.vue [11]
│       │   │   │           └── WidgetSettingsPanel.vue [11]
│       │   │   ├── layouts/
│       │   │   │   ├── LayoutBase.vue [11]
│       │   │   │   ├── LayoutGame.vue [11]
│       │   │   │   └── LayoutRoot.vue [11]
│       │   │   ├── overlay/
│       │   │   │   ├── dialog/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useDialog.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetConfirm.vue [11]
│       │   │   │   ├── loader/
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetLoader.vue [11]
│       │   │   │   └── notifications/
│       │   │   │       └── widgets/
│       │   │   │           └── WidgetNotifications.vue [11]
│       │   │   ├── providers/
│       │   │   │   ├── ProviderDialog.vue [11]
│       │   │   │   ├── ProviderLoaderApp.vue [11]
│       │   │   │   └── ProviderNotifications.vue [11]
│       │   │   ├── router/
│       │   │   │   ├── routes/
│       │   │   │   │   ├── blueprints.ts [11]
│       │   │   │   │   ├── game.ts [11]
│       │   │   │   │   ├── lobby.ts [11]
│       │   │   │   │   ├── menu.ts [11]
│       │   │   │   │   └── settings.ts [11]
│       │   │   │   ├── types/
│       │   │   │   │   └── vue-router.d.ts [11]
│       │   │   │   └── index.ts [11]
│       │   │   ├── setup/
│       │   │   │   ├── interface/
│       │   │   │   │   ├── appearance.setup.ts [11]
│       │   │   │   │   ├── audio.setup.ts [11]
│       │   │   │   │   ├── input.setup.ts [11]
│       │   │   │   │   ├── locale.setup.ts [11]
│       │   │   │   │   ├── menuAssets.setup.ts [11]
│       │   │   │   │   └── preferences.setup.ts [11]
│       │   │   │   ├── match/
│       │   │   │   │   ├── bindMatchReadModels.ts [11]
│       │   │   │   │   └── match.setup.ts [11]
│       │   │   │   ├── platform/
│       │   │   │   │   └── view.setup.ts [11]
│       │   │   │   ├── appSetup.registry.ts [11]
│       │   │   │   ├── appSetup.types.ts [11]
│       │   │   │   ├── createApplicationOwner.ts [11]
│       │   │   │   ├── disposeApplicationOwner.ts [11]
│       │   │   │   └── showBootstrapError.ts [11]
│       │   │   ├── shared/
│       │   │   │   ├── components/
│       │   │   │   │   ├── atoms/
│       │   │   │   │   │   ├── block/
│       │   │   │   │   │   │   ├── AppBlock.vue [11]
│       │   │   │   │   │   │   ├── AppFlex.vue [11]
│       │   │   │   │   │   │   └── AppGrid.vue [11]
│       │   │   │   │   │   └── layer/
│       │   │   │   │   │       └── AppPosition.vue [11]
│       │   │   │   │   ├── effects/
│       │   │   │   │   │   └── transition/
│       │   │   │   │   │       ├── AppFadeTransition.vue [11]
│       │   │   │   │   │       └── AppScaleTransition.vue [11]
│       │   │   │   │   ├── elements/
│       │   │   │   │   │   ├── card/
│       │   │   │   │   │   │   └── AppCard.vue [11]
│       │   │   │   │   │   ├── media/
│       │   │   │   │   │   │   ├── AppIcon.vue [11]
│       │   │   │   │   │   │   └── AppImage.vue [11]
│       │   │   │   │   │   ├── row/
│       │   │   │   │   │   │   └── AppDistributedRow.vue [11]
│       │   │   │   │   │   └── typography/
│       │   │   │   │   │       ├── AppText.vue [11]
│       │   │   │   │   │       └── AppTitle.vue [11]
│       │   │   │   │   ├── interaction/
│       │   │   │   │   │   ├── overlay/
│       │   │   │   │   │   │   ├── AppAlertDialog.vue [11]
│       │   │   │   │   │   │   ├── AppContextMenu.vue [11]
│       │   │   │   │   │   │   ├── AppModal.vue [11]
│       │   │   │   │   │   │   ├── AppPopover.vue [11]
│       │   │   │   │   │   │   └── AppTooltip.vue [11]
│       │   │   │   │   │   └── slider/
│       │   │   │   │   │       └── AppSlider.vue [11]
│       │   │   │   │   ├── ui/
│       │   │   │   │   │   ├── button/
│       │   │   │   │   │   │   └── AppButton.vue [11]
│       │   │   │   │   │   ├── control/
│       │   │   │   │   │   │   ├── AppCheckbox.vue [11]
│       │   │   │   │   │   │   ├── AppSegmentedControl.vue [11]
│       │   │   │   │   │   │   ├── AppSelect.vue [11]
│       │   │   │   │   │   │   ├── AppSwitch.vue [11]
│       │   │   │   │   │   │   └── AppTabs.vue [11]
│       │   │   │   │   │   ├── info/
│       │   │   │   │   │   │   └── AppInfoRow.vue [11]
│       │   │   │   │   │   ├── input/
│       │   │   │   │   │   │   ├── AppInputNumber.vue [11]
│       │   │   │   │   │   │   ├── AppInputSearch.vue [11]
│       │   │   │   │   │   │   └── AppInputText.vue [11]
│       │   │   │   │   │   ├── loader/
│       │   │   │   │   │   │   └── AppProgress.vue [11]
│       │   │   │   │   │   └── status/
│       │   │   │   │   │       └── AppStatusBlock.vue [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── list/
│       │   │   │   │       │   └── WidgetList.vue [11]
│       │   │   │   │       ├── picker/
│       │   │   │   │       │   └── WidgetSearchPicker.vue [11]
│       │   │   │   │       ├── steps/
│       │   │   │   │       │   └── WidgetSteps.vue [11]
│       │   │   │   │       └── table/
│       │   │   │   │           └── WidgetDataTable.vue [11]
│       │   │   │   ├── composables/
│       │   │   │   │   ├── audio/
│       │   │   │   │   │   └── useAudio.ts [11]
│       │   │   │   │   ├── dom/
│       │   │   │   │   │   ├── useEventListener.ts [11]
│       │   │   │   │   │   └── useResizeObserver.ts [11]
│       │   │   │   │   ├── input/
│       │   │   │   │   │   ├── useInputLayer.ts [11]
│       │   │   │   │   │   └── useInputTarget.ts [11]
│       │   │   │   │   ├── style/
│       │   │   │   │   │   └── useControlSize.ts [11]
│       │   │   │   │   └── system/
│       │   │   │   │       └── usePrefersReducedMotion.ts [11]
│       │   │   │   ├── locale/
│       │   │   │   │   ├── formatDuration.ts [11]
│       │   │   │   │   ├── formatNumber.ts [11]
│       │   │   │   │   ├── formatTimestamp.ts [11]
│       │   │   │   │   ├── locale.types.ts [11]
│       │   │   │   │   ├── parseLocalizedNumber.ts [11]
│       │   │   │   │   └── resolveLocale.ts [11]
│       │   │   │   ├── styles/
│       │   │   │   │   ├── contracts/
│       │   │   │   │   │   ├── appScale.contract.ts [11]
│       │   │   │   │   │   ├── base.ts [11]
│       │   │   │   │   │   ├── border.contract.ts [11]
│       │   │   │   │   │   ├── color.contract.ts [11]
│       │   │   │   │   │   ├── fontSize.contract.ts [11]
│       │   │   │   │   │   ├── fontWeight.contract.ts [11]
│       │   │   │   │   │   ├── layer.contract.ts [11]
│       │   │   │   │   │   ├── radius.contract.ts [11]
│       │   │   │   │   │   └── space.contract.ts [11]
│       │   │   │   │   ├── core/
│       │   │   │   │   │   ├── base.css [11]
│       │   │   │   │   │   ├── fonts.css [11]
│       │   │   │   │   │   ├── reset.css [11]
│       │   │   │   │   │   └── root.css [11]
│       │   │   │   │   ├── helpers/
│       │   │   │   │   │   └── resolveSurface.helper.ts [11]
│       │   │   │   │   ├── presets/
│       │   │   │   │   │   └── control.preset.ts [11]
│       │   │   │   │   ├── tokens/
│       │   │   │   │   │   ├── borders.css [11]
│       │   │   │   │   │   ├── colors.css [11]
│       │   │   │   │   │   ├── layer.css [11]
│       │   │   │   │   │   ├── motion.css [11]
│       │   │   │   │   │   ├── radius.css [11]
│       │   │   │   │   │   ├── scale.css [11]
│       │   │   │   │   │   ├── spacing.css [11]
│       │   │   │   │   │   └── typography.css [11]
│       │   │   │   │   ├── utilities/
│       │   │   │   │   │   ├── focus-reveal.css [11]
│       │   │   │   │   │   ├── interactive.css [11]
│       │   │   │   │   │   └── selectable.css [11]
│       │   │   │   │   └── index.css [11]
│       │   │   │   └── types/
│       │   │   │       └── props/
│       │   │   │           ├── accessibility.props.ts [11]
│       │   │   │           ├── dimensions.props.ts [11]
│       │   │   │           ├── interaction.props.ts [11]
│       │   │   │           ├── spacing.props.ts [11]
│       │   │   │           └── surface.props.ts [11]
│       │   │   ├── stores/
│       │   │   │   ├── blueprints/
│       │   │   │   │   ├── actions/
│       │   │   │   │   │   └── createBlueprintActions.ts [11]
│       │   │   │   │   ├── persistence/
│       │   │   │   │   │   ├── blueprintDatabase.types.ts [11]
│       │   │   │   │   │   ├── createBlueprintRepository.ts [11]
│       │   │   │   │   │   ├── readBlueprintPage.ts [11]
│       │   │   │   │   │   ├── upgradeBlueprintDatabase.ts [11]
│       │   │   │   │   │   └── writeBlueprintRecord.ts [11]
│       │   │   │   │   ├── blueprints.store.ts [11]
│       │   │   │   │   └── blueprints.types.ts [11]
│       │   │   │   ├── dialog/
│       │   │   │   │   ├── dialog.store.ts [11]
│       │   │   │   │   └── dialog.types.ts [11]
│       │   │   │   ├── gameplay/
│       │   │   │   │   ├── actions/
│       │   │   │   │   │   └── applyGameplayRead.ts [11]
│       │   │   │   │   ├── gameplay.store.ts [11]
│       │   │   │   │   └── gameplay.types.ts [11]
│       │   │   │   ├── loader/
│       │   │   │   │   ├── loader.store.ts [11]
│       │   │   │   │   └── loader.types.ts [11]
│       │   │   │   ├── notifications/
│       │   │   │   │   ├── notifications.store.ts [11]
│       │   │   │   │   └── notifications.types.ts [11]
│       │   │   │   ├── preGame/
│       │   │   │   │   ├── preGame.store.ts [11]
│       │   │   │   │   └── preGame.types.ts [11]
│       │   │   │   ├── session/
│       │   │   │   │   ├── session.store.ts [11]
│       │   │   │   │   └── session.types.ts [11]
│       │   │   │   ├── settings/
│       │   │   │   │   ├── actions/
│       │   │   │   │   │   └── createSettingsActions.ts [11]
│       │   │   │   │   ├── persistence/
│       │   │   │   │   │   ├── createPreferencesRepository.ts [11]
│       │   │   │   │   │   └── createPreferencesSaveQueue.ts [11]
│       │   │   │   │   ├── settings.store.ts [11]
│       │   │   │   │   └── settings.types.ts [11]
│       │   │   │   └── workspace/
│       │   │   │       ├── actions/
│       │   │   │       │   └── createWorkspaceActions.ts [11]
│       │   │   │       ├── workspace.store.ts [11]
│       │   │   │       └── workspace.types.ts [11]
│       │   │   └── view/
│       │   │       ├── blueprints/
│       │   │       │   └── ViewBlueprints.vue [11]
│       │   │       ├── game/
│       │   │       │   └── ViewGame.vue [11]
│       │   │       ├── lobby/
│       │   │       │   └── ViewLobby.vue [11]
│       │   │       ├── menu/
│       │   │       │   └── ViewMenu.vue [11]
│       │   │       └── settings/
│       │   │           └── ViewSettings.vue [11]
│       │   ├── assets/
│       │   │   ├── audio/ # conditional group, no named leaf
│       │   │   ├── fonts/ # conditional group, no named leaf
│       │   │   ├── icons/ # conditional group, no named leaf
│       │   │   ├── images/ # conditional group, no named leaf
│       │   │   ├── locales/
│       │   │   │   ├── en/
│       │   │   │   │   ├── common.json [11]
│       │   │   │   │   └── gameplay.json [11]
│       │   │   │   └── ru/
│       │   │   │       ├── common.json [11]
│       │   │   │       └── gameplay.json [11]
│       │   │   ├── manifest/
│       │   │   │   ├── assetManifest.ts [11]
│       │   │   │   ├── audioAssets.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   ├── modelAssets.ts [11]
│       │   │   │   ├── textureAssets.ts [11]
│       │   │   │   └── uiAssets.ts [11]
│       │   │   ├── models/ # conditional group, no named leaf
│       │   │   └── textures/ # conditional group, no named leaf
│       │   ├── config/
│       │   │   ├── localization/
│       │   │   │   ├── localePolicy.ts [11]
│       │   │   │   └── supportedLocales.const.ts [11]
│       │   │   └── navigation/
│       │   │       ├── navigation.types.ts [11]
│       │   │       └── routeNames.const.ts [11]
│       │   ├── core/
│       │   │   ├── app/
│       │   │   │   └── setup/
│       │   │   │       └── lifecycle/
│       │   │   │           ├── createSetupScope.ts [11]
│       │   │   │           ├── disposeSetupScope.ts [11]
│       │   │   │           ├── index.ts [11]
│       │   │   │           ├── scheduleSetupTasks.ts [11]
│       │   │   │           ├── setupLifecycle.runner.ts [11]
│       │   │   │           ├── setupLifecycle.state.ts [11]
│       │   │   │           ├── setupLifecycle.type.ts [11]
│       │   │   │           ├── useSetupLifecycle.ts [11]
│       │   │   │           └── validateSetupRegistry.ts [11]
│       │   │   ├── dom/
│       │   │   │   ├── attribute/
│       │   │   │   │   ├── features.ts [11]
│       │   │   │   │   └── index.ts [11]
│       │   │   │   └── property/
│       │   │   │       ├── features.ts [11]
│       │   │   │       └── index.ts [11]
│       │   │   ├── input/
│       │   │   │   ├── actions/
│       │   │   │   │   ├── actionDeltas.ts [11]
│       │   │   │   │   ├── actionState.ts [11]
│       │   │   │   │   └── aggregateBindings.ts [11]
│       │   │   │   ├── contexts/
│       │   │   │   │   ├── bindings.ts [11]
│       │   │   │   │   ├── contexts.ts [11]
│       │   │   │   │   └── sessions.ts [11]
│       │   │   │   ├── dom/
│       │   │   │   │   └── availability.ts [11]
│       │   │   │   ├── events/
│       │   │   │   │   ├── actionBus.ts [11]
│       │   │   │   │   └── eventBus.ts [11]
│       │   │   │   ├── focus/
│       │   │   │   │   ├── attributes.ts [11]
│       │   │   │   │   ├── controller.ts [11]
│       │   │   │   │   ├── elements.ts [11]
│       │   │   │   │   ├── navigation.ts [11]
│       │   │   │   │   └── pointer.ts [11]
│       │   │   │   ├── layers/
│       │   │   │   │   └── layers.ts [11]
│       │   │   │   ├── lifecycle/
│       │   │   │   │   └── resetInput.ts [11]
│       │   │   │   ├── navigation/
│       │   │   │   │   ├── navigation.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── sources/
│       │   │   │   │   ├── keyboard/
│       │   │   │   │   │   └── keyboard.ts [11]
│       │   │   │   │   ├── mouse/
│       │   │   │   │   │   └── lockedMouse.ts [11]
│       │   │   │   │   ├── pointer/
│       │   │   │   │   │   └── pointer.ts [11]
│       │   │   │   │   └── wheel/
│       │   │   │   │       └── wheel.ts [11]
│       │   │   │   ├── targets/
│       │   │   │   │   └── targets.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   ├── input.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   ├── lib/
│       │   │   │   └── json/
│       │   │   │       ├── index.ts [11]
│       │   │   │       ├── json.types.ts [11]
│       │   │   │       ├── parseBoundedJson.ts [11]
│       │   │   │       ├── preflightJson.ts [11]
│       │   │   │       └── serializeBoundedJson.ts [11]
│       │   │   ├── media/
│       │   │   │   ├── audio/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── cache/
│       │   │   │   │   ├── acquireResource.ts [11]
│       │   │   │   │   ├── createResourceCache.ts [11]
│       │   │   │   │   ├── evictIdleResources.ts [11]
│       │   │   │   │   ├── releaseResource.ts [11]
│       │   │   │   │   ├── resolveResourceKey.ts [11]
│       │   │   │   │   └── resourceCache.types.ts [11]
│       │   │   │   ├── icons/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── lifecycle/
│       │   │   │   │   └── disposeMedia.ts [11]
│       │   │   │   ├── loading/
│       │   │   │   │   ├── createLoadQueue.ts [11]
│       │   │   │   │   ├── loadResource.ts [11]
│       │   │   │   │   ├── loadResourceGroup.ts [11]
│       │   │   │   │   └── resourceLoader.types.ts [11]
│       │   │   │   ├── models/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── registry/
│       │   │   │   │   ├── createResourceRegistry.ts [11]
│       │   │   │   │   └── validateResourceManifest.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   ├── platform/
│       │   │   │   ├── adapter/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── resolver.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── runtime/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── runtime.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── tool/
│       │   │   │   │   ├── audio/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── web.adapter.ts [11]
│       │   │   │   │   │   ├── engines/
│       │   │   │   │   │   │   └── web-audio.engine.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── audio.helper.ts [11]
│       │   │   │   │   │   ├── mixer/
│       │   │   │   │   │   │   └── createAudioMixer.ts [11]
│       │   │   │   │   │   ├── spatial/
│       │   │   │   │   │   │   └── updateAudioPose.ts [11]
│       │   │   │   │   │   ├── voices/
│       │   │   │   │   │   │   ├── createAudioVoice.ts [11]
│       │   │   │   │   │   │   ├── disposeAudioVoice.ts [11]
│       │   │   │   │   │   │   ├── voice.types.ts [11]
│       │   │   │   │   │   │   └── voiceRegistry.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── filesystem/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── web.adapter.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── download.helper.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── input/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── browser.adapter.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── pointerLock.helper.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── scheduler/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── browser.adapter.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── storage/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── web.adapter.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── browser-storage.helper.ts [11]
│       │   │   │   │   │   ├── indexedDb/
│       │   │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   │   ├── observeDatabaseLifecycle.ts [11]
│       │   │   │   │   │   │   ├── openDatabase.ts [11]
│       │   │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── system/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── browser.adapter.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   └── view/
│       │   │   │   │       ├── adapters/
│       │   │   │   │       │   └── browser.adapter.ts [11]
│       │   │   │   │       ├── index.ts [11]
│       │   │   │   │       ├── tool.ts [11]
│       │   │   │   │       └── type.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   ├── renderer/
│       │   │   │   ├── backend/
│       │   │   │   │   ├── createWebGLBackend.ts [11]
│       │   │   │   │   └── resolveGraphicsCapabilities.ts [11]
│       │   │   │   ├── camera/
│       │   │   │   │   └── createRenderCamera.ts [11]
│       │   │   │   ├── diagnostics/
│       │   │   │   │   └── getRenderMetrics.ts [11]
│       │   │   │   ├── instancing/
│       │   │   │   │   ├── createInstanceBatch.ts [11]
│       │   │   │   │   ├── instanceBatch.types.ts [11]
│       │   │   │   │   └── updateInstanceBatch.ts [11]
│       │   │   │   ├── objects/
│       │   │   │   │   ├── createRenderObject.ts [11]
│       │   │   │   │   ├── disposeRenderObject.ts [11]
│       │   │   │   │   ├── renderObject.types.ts [11]
│       │   │   │   │   └── renderObjectRegistry.ts [11]
│       │   │   │   ├── picking/
│       │   │   │   │   └── raycastRenderObjects.ts [11]
│       │   │   │   ├── resources/
│       │   │   │   │   ├── disposeRenderResource.ts [11]
│       │   │   │   │   ├── loadModelResource.ts [11]
│       │   │   │   │   ├── loadTextureResource.ts [11]
│       │   │   │   │   └── renderResource.types.ts [11]
│       │   │   │   ├── scene/
│       │   │   │   │   └── createRenderScene.ts [11]
│       │   │   │   ├── viewport/
│       │   │   │   │   ├── observeContextLifecycle.ts [11]
│       │   │   │   │   └── resizeRenderer.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   ├── renderer.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   └── types/
│       │   │       └── status/
│       │   │           └── index.ts [11]
│       │   ├── match/
│       │   │   ├── diagnostics/
│       │   │   │   ├── getMatchMetrics.ts [11]
│       │   │   │   └── matchDiagnostic.types.ts [11]
│       │   │   ├── events/
│       │   │   │   ├── createMatchSubscriptions.ts [11]
│       │   │   │   └── matchEvent.types.ts [11]
│       │   │   ├── input/
│       │   │   │   ├── createMatchInputBridge.ts [11]
│       │   │   │   ├── flushPendingIntents.ts [11]
│       │   │   │   ├── mapSemanticIntent.ts [11]
│       │   │   │   ├── matchIntent.types.ts [11]
│       │   │   │   └── neutralizeMatchInput.ts [11]
│       │   │   ├── lifecycle/
│       │   │   │   ├── disposeMatch.ts [11]
│       │   │   │   ├── matchLifecycle.types.ts [11]
│       │   │   │   ├── pauseMatch.ts [11]
│       │   │   │   ├── prepareMatchResources.ts [11]
│       │   │   │   ├── replaceMatchState.ts [11]
│       │   │   │   ├── restartMatch.ts [11]
│       │   │   │   ├── resumeMatch.ts [11]
│       │   │   │   └── startSoloMatch.ts [11]
│       │   │   ├── presentation/
│       │   │   │   ├── bindMatchPresentation.ts [11]
│       │   │   │   ├── presentationBinding.types.ts [11]
│       │   │   │   └── updateMatchPresentation.ts [11]
│       │   │   ├── readModels/
│       │   │   │   ├── captureScopedSample.ts [11]
│       │   │   │   ├── matchReadModel.types.ts [11]
│       │   │   │   └── projectMatchReadModel.ts [11]
│       │   │   ├── runner/
│       │   │   │   ├── accumulator.ts [11]
│       │   │   │   ├── runMatchFrame.ts [11]
│       │   │   │   ├── runner.types.ts [11]
│       │   │   │   └── simulationRunner.ts [11]
│       │   │   ├── session/
│       │   │   │   ├── createSessionController.ts [11]
│       │   │   │   ├── resolveSessionCapabilities.ts [11]
│       │   │   │   ├── session.types.ts [11]
│       │   │   │   ├── sessionLifecycle.ts [11]
│       │   │   │   └── validateSessionPreparation.ts [11]
│       │   │   ├── createMatchCoordinator.ts [11]
│       │   │   ├── index.ts [11]
│       │   │   └── match.types.ts [11]
│       │   ├── presentation/
│       │   │   ├── animation/
│       │   │   │   ├── characterAnimation.ts [11]
│       │   │   │   └── mechanismAnimation.ts [11]
│       │   │   ├── audio/
│       │   │   │   ├── applyAudioEvents.ts [11]
│       │   │   │   ├── audioPresentation.types.ts [11]
│       │   │   │   ├── createAudioPresentation.ts [11]
│       │   │   │   ├── reconcileAudioEmitters.ts [11]
│       │   │   │   ├── resolveListenerPose.ts [11]
│       │   │   │   ├── resolveSoundDefinition.ts [11]
│       │   │   │   └── selectAudibleEmitters.ts [11]
│       │   │   ├── camera/
│       │   │   │   ├── modes/
│       │   │   │   │   ├── firstPerson.ts [11]
│       │   │   │   │   ├── freeBuild.ts [11]
│       │   │   │   │   ├── machine.ts [11]
│       │   │   │   │   └── thirdPerson.ts [11]
│       │   │   │   ├── camera.types.ts [11]
│       │   │   │   ├── cameraController.ts [11]
│       │   │   │   ├── resolveCameraFrame.ts [11]
│       │   │   │   └── resolveCameraObstruction.ts [11]
│       │   │   ├── effects/
│       │   │   │   ├── applyVisualEvents.ts [11]
│       │   │   │   ├── effect.types.ts [11]
│       │   │   │   ├── effectRegistry.ts [11]
│       │   │   │   └── reconcilePersistentEffects.ts [11]
│       │   │   ├── environment/
│       │   │   │   ├── applyLightingPreset.ts [11]
│       │   │   │   └── createEnvironmentVisuals.ts [11]
│       │   │   ├── interpolation/
│       │   │   │   ├── interpolatePose.ts [11]
│       │   │   │   ├── interpolation.types.ts [11]
│       │   │   │   └── poseBuffer.ts [11]
│       │   │   ├── overlays/
│       │   │   │   ├── connectionOverlay.ts [11]
│       │   │   │   ├── constructionPreview.ts [11]
│       │   │   │   └── selectionOverlay.ts [11]
│       │   │   ├── quality/
│       │   │   │   ├── applyGraphicsQuality.ts [11]
│       │   │   │   └── quality.types.ts [11]
│       │   │   ├── selection/
│       │   │   │   ├── resolveVisualHit.ts [11]
│       │   │   │   └── selection.types.ts [11]
│       │   │   ├── world/
│       │   │   │   ├── createEntityVisual.ts [11]
│       │   │   │   ├── disposeEntityVisual.ts [11]
│       │   │   │   ├── reconcileWorldVisuals.ts [11]
│       │   │   │   ├── resolveVisualDefinition.ts [11]
│       │   │   │   ├── visualEntity.types.ts [11]
│       │   │   │   └── visualEntityRegistry.ts [11]
│       │   │   ├── createPresentation.ts [11]
│       │   │   ├── index.ts [11]
│       │   │   └── presentation.types.ts [11]
│       │   ├── App.vue [11]
│       │   └── main.ts [11]
│       ├── tests/
│       │   ├── app/
│       │   │   ├── components.test.ts [11]
│       │   │   ├── domainMappings.test.ts [11]
│       │   │   └── stores.test.ts [11]
│       │   ├── core/
│       │   │   ├── input.test.ts [11]
│       │   │   ├── resourceLifecycle.test.ts [11]
│       │   │   ├── setupLifecycle.test.ts [11]
│       │   │   └── storageCodec.test.ts [11]
│       │   └── match/
│       │       ├── runner.test.ts [11]
│       │       └── sessionLifecycle.test.ts [11]
│       ├── AGENTS.md [10]
│       ├── index.html [9]
│       ├── tsconfig.app.json [9]
│       ├── tsconfig.test.json [9/11]
│       └── vite.config.ts [9]
├── docs/
│   ├── apps/
│   │   └── client/
│   │       ├── architecture/
│   │       │   ├── sections/
│   │       │   │   ├── app-flow.md [10]
│   │       │   │   ├── app-lifecycle.md [10]
│   │       │   │   ├── core-flow.md [10]
│   │       │   │   ├── input-flow.md [10]
│   │       │   │   ├── match-flow.md [10]
│   │       │   │   ├── presentation-flow.md [10]
│   │       │   │   └── storage-flow.md [10]
│   │       │   └── index.md [10]
│   │       ├── code/
│   │       │   ├── rules/
│   │       │   │   ├── codeStyle.md [10]
│   │       │   │   ├── componentProps.md [10]
│   │       │   │   └── cssStyle.md [10]
│   │       │   └── index.md [10]
│   │       ├── interface/
│   │       │   ├── sections/
│   │       │   │   ├── accessibility.md [10]
│   │       │   │   ├── design-system.md [10]
│   │       │   │   └── localization.md [10]
│   │       │   └── index.md [10]
│   │       └── projectSetup/
│   │           ├── sections/
│   │           │   └── verification.md [10]
│   │           └── index.md [10]
│   ├── engine/
│   │   ├── sections/
│   │   │   ├── ecs.md [10]
│   │   │   ├── engine-flow.md [10]
│   │   │   ├── mathematics.md [10]
│   │   │   ├── physics.md [10]
│   │   │   ├── time.md [10]
│   │   │   └── verification.md [10]
│   │   └── index.md [10]
│   ├── game/
│   │   ├── sections/
│   │   │   ├── blueprints.md [10]
│   │   │   ├── construction.md [10]
│   │   │   ├── damage-and-anomalies.md [10]
│   │   │   ├── game-flow.md [10]
│   │   │   ├── gameplay.md [10]
│   │   │   ├── machines-and-energy.md [10]
│   │   │   ├── modes-and-resources.md [10]
│   │   │   ├── participant-state.md [10]
│   │   │   ├── participants-and-commands.md [10]
│   │   │   ├── signals-and-automation.md [10]
│   │   │   ├── state-and-history.md [10]
│   │   │   ├── verification.md [10]
│   │   │   └── world-and-definitions.md [10]
│   │   └── index.md [10]
│   ├── project/
│   │   ├── agents/
│   │   │   ├── rules/
│   │   │   │   ├── agentRule.md [10]
│   │   │   │   └── skillRule.md [10]
│   │   │   └── index.md [10]
│   │   ├── architecture/
│   │   │   ├── sections/
│   │   │   │   ├── contracts-and-ownership.md [10]
│   │   │   │   ├── module-boundaries.md [10]
│   │   │   │   └── project-structure.md [10]
│   │   │   └── index.md [10]
│   │   ├── code/
│   │   │   ├── rules/
│   │   │   │   ├── codeFormatting.md [10]
│   │   │   │   ├── codeStyle.md [10]
│   │   │   │   └── codeVerification.md [10]
│   │   │   └── index.md [10]
│   │   └── workflow/
│   │       ├── rules/
│   │       │   ├── changeRule.md [10]
│   │       │   └── docsRule.md [10]
│   │       └── index.md [10]
│   └── stages/
│       ├── 02-game-design/
│       │   ├── 01-world-and-setting.md [existing]
│       │   ├── 02-character.md [existing]
│       │   ├── 03-world-interaction.md [existing]
│       │   ├── 04-construction-system.md [existing]
│       │   ├── 05-components-and-materials.md [existing]
│       │   ├── 06-physics-system.md [existing]
│       │   ├── 07-machines-and-transport.md [existing]
│       │   ├── 08-energy-system.md [existing]
│       │   ├── 09-logic-and-automation.md [existing]
│       │   ├── 10-combat-system.md [existing]
│       │   ├── 11-damage-and-destruction.md [existing]
│       │   ├── 12-anomalies.md [existing]
│       │   ├── 13-environment.md [existing]
│       │   ├── 14-game-modes.md [existing]
│       │   ├── 15-resources-and-progression.md [existing]
│       │   ├── 16-blueprints.md [existing]
│       │   ├── 17-mvp.md [existing]
│       │   ├── 18-final-game-name.md [existing]
│       │   └── 19-gdd-review.md [existing]
│       ├── 03-art-direction/
│       │   ├── 00-art-direction-plan.md [existing]
│       │   ├── 01-visual-style.md [existing]
│       │   ├── 02-visual-identity.md [existing]
│       │   ├── 03-color-palette.md [existing]
│       │   ├── 04-shape-language.md [existing]
│       │   ├── 05-character-design.md [existing]
│       │   ├── 06-component-design.md [existing]
│       │   ├── 07-machine-design.md [existing]
│       │   ├── 08-environment-design.md [existing]
│       │   ├── 09-materials-and-textures.md [existing]
│       │   ├── 10-lighting.md [existing]
│       │   ├── 11-visual-effects.md [existing]
│       │   ├── 12-damage-and-destruction-visuals.md [existing]
│       │   ├── 13-anomaly-visuals.md [existing]
│       │   ├── 14-animation-direction.md [existing]
│       │   ├── 15-logo-and-branding.md [existing]
│       │   └── 16-art-direction-review.md [existing]
│       ├── 04-ui-ux/
│       │   ├── 00-ui-ux-plan.md [existing]
│       │   ├── 01-ux-principles.md [existing]
│       │   ├── 02-user-flows.md [existing]
│       │   ├── 03-main-menu.md [existing]
│       │   ├── 04-session-and-lobby.md [existing]
│       │   ├── 05-input-and-camera.md [existing]
│       │   ├── 06-gameplay-hud.md [existing]
│       │   ├── 07-world-interaction.md [existing]
│       │   ├── 08-build-interface.md [existing]
│       │   ├── 09-component-catalog.md [existing]
│       │   ├── 10-inventory-and-equipment.md [existing]
│       │   ├── 11-configuration-and-diagnostics.md [existing]
│       │   ├── 12-blueprint-interface.md [existing]
│       │   ├── 13-game-mode-interfaces.md [existing]
│       │   ├── 14-settings-and-pause.md [existing]
│       │   ├── 15-feedback-and-system-states.md [existing]
│       │   ├── 16-ui-design-system.md [existing]
│       │   ├── 17-accessibility-and-localization.md [existing]
│       │   └── 18-ui-ux-review.md [existing]
│       ├── 05-tech-stack/
│       │   ├── 00-tech-stack-plan.md [existing]
│       │   ├── 01-technical-requirements.md [existing]
│       │   ├── 02-target-platform.md [existing]
│       │   ├── 03-programming-language.md [existing]
│       │   ├── 04-game-engine-strategy.md [existing]
│       │   ├── 05-rendering-engine.md [existing]
│       │   ├── 06-physics-engine.md [existing]
│       │   ├── 07-ecs-and-game-core-libraries.md [existing]
│       │   ├── 08-mathematics.md [existing]
│       │   ├── 09-simulation-technologies.md [existing]
│       │   ├── 10-frontend-framework.md [existing]
│       │   ├── 11-ui-and-styling.md [existing]
│       │   ├── 12-state-management.md [existing]
│       │   ├── 13-input-technologies.md [existing]
│       │   ├── 14-audio-technologies.md [existing]
│       │   ├── 15-assets-and-resource-pipeline.md [existing]
│       │   ├── 16-storage-and-serialization.md [existing]
│       │   ├── 17-networking-technologies.md [existing]
│       │   ├── 18-localization-and-accessibility.md [existing]
│       │   ├── 19-development-toolchain.md [existing]
│       │   ├── 20-testing-and-diagnostics.md [existing]
│       │   ├── 21-performance-and-deployment.md [existing]
│       │   └── 22-tech-stack-review.md [existing]
│       ├── 06-architecture/
│       │   ├── 00-architecture-plan.md [existing]
│       │   ├── 01-architecture-principles.md [existing]
│       │   ├── 02-repository-and-package-architecture.md [existing]
│       │   ├── 03-module-and-dependency-architecture.md [existing]
│       │   ├── 04-contracts-and-ownership.md [existing]
│       │   ├── 05-engine-core.md [existing]
│       │   ├── 06-mathematics-and-geometry.md [existing]
│       │   ├── 07-ecs-architecture.md [existing]
│       │   ├── 08-physics-architecture.md [existing]
│       │   ├── 09-time-and-simulation-infrastructure.md [existing]
│       │   ├── 10-game-core-and-public-api.md [existing]
│       │   ├── 11-game-world-and-entities.md [existing]
│       │   ├── 12-game-definitions-and-catalog.md [existing]
│       │   ├── 13-participants-commands-and-events.md [existing]
│       │   ├── 14-game-systems-and-execution.md [existing]
│       │   ├── 15-character-and-world-interaction.md [existing]
│       │   ├── 16-construction-architecture.md [existing]
│       │   ├── 17-structural-graph-and-assemblies.md [existing]
│       │   ├── 18-machines-and-mechanical-systems.md [existing]
│       │   ├── 19-energy-architecture.md [existing]
│       │   ├── 20-signals-and-automation.md [existing]
│       │   ├── 21-combat-damage-and-destruction.md [existing]
│       │   ├── 22-anomalies-and-field-systems.md [existing]
│       │   ├── 23-environment-modes-and-resources.md [existing]
│       │   ├── 24-blueprint-architecture.md [existing]
│       │   ├── 25-game-state-and-snapshots.md [existing]
│       │   ├── 26-state-history-and-recovery.md [existing]
│       │   ├── 27-participant-state-and-external-projections.md [existing]
│       │   ├── 28-client-core-and-platform.md [existing]
│       │   ├── 29-input-and-action-architecture.md [existing]
│       │   ├── 30-renderer-and-presentation.md [existing]
│       │   ├── 31-assets-resources-and-audio.md [existing]
│       │   ├── 32-storage-and-serialization.md [existing]
│       │   ├── 33-match-and-session-architecture.md [existing]
│       │   ├── 34-application-layers-and-domain.md [existing]
│       │   ├── 35-features-and-application-stores.md [existing]
│       │   ├── 36-shared-ui-and-design-system.md [existing]
│       │   ├── 37-application-lifecycle-and-setup.md [existing]
│       │   ├── 38-code-style-and-module-organization.md [existing]
│       │   ├── 39-testing-diagnostics-and-verification.md [existing]
│       │   ├── 40-documentation-and-ai-architecture.md [existing]
│       │   ├── 41-complete-project-structure.md [6]
│       │   └── 42-architecture-review.md [6]
│       ├── 00-project-plan.md [existing]
│       └── 01-concept-design.md [existing]
├── engine/
│   ├── src/
│   │   ├── ecs/
│   │   │   ├── backend/
│   │   │   │   ├── backend.types.ts [11]
│   │   │   │   └── bitecs.ts [11]
│   │   │   ├── component/
│   │   │   │   ├── component.types.ts [11]
│   │   │   │   └── componentRegistry.ts [11]
│   │   │   ├── entity/
│   │   │   │   ├── entity.types.ts [11]
│   │   │   │   └── entityRegistry.ts [11]
│   │   │   ├── query/
│   │   │   │   ├── query.ts [11]
│   │   │   │   └── query.types.ts [11]
│   │   │   ├── storage/
│   │   │   │   ├── capacity.ts [11]
│   │   │   │   ├── numericStorage.ts [11]
│   │   │   │   ├── objectStorage.ts [11]
│   │   │   │   └── storage.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── createEcsWorld.ts [11]
│   │   │   │   ├── world.const.ts [11]
│   │   │   │   ├── world.types.ts [11]
│   │   │   │   └── worldMutation.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── math/
│   │   │   ├── geometry/
│   │   │   │   ├── aabb.ts [11]
│   │   │   │   ├── geometry.types.ts [11]
│   │   │   │   ├── projection.ts [11]
│   │   │   │   └── ray.ts [11]
│   │   │   ├── massProperties/
│   │   │   │   ├── centerOfMass.ts [11]
│   │   │   │   ├── inertia.ts [11]
│   │   │   │   ├── massProperties.types.ts [11]
│   │   │   │   └── pointVelocity.ts [11]
│   │   │   ├── matrix/
│   │   │   │   ├── matrix.types.ts [11]
│   │   │   │   ├── matrix3.ts [11]
│   │   │   │   └── matrix4.ts [11]
│   │   │   ├── quaternion/
│   │   │   │   ├── quaternion.ts [11]
│   │   │   │   └── quaternion.types.ts [11]
│   │   │   ├── scalar/
│   │   │   │   ├── scalar.ts [11]
│   │   │   │   └── scalar.types.ts [11]
│   │   │   ├── transform/
│   │   │   │   ├── rigidTransform.ts [11]
│   │   │   │   └── transform.types.ts [11]
│   │   │   ├── vector/
│   │   │   │   ├── vector.types.ts [11]
│   │   │   │   ├── vector2.ts [11]
│   │   │   │   └── vector3.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── physics/
│   │   │   ├── backend/
│   │   │   │   ├── backend.types.ts [11]
│   │   │   │   ├── rapier.ts [11]
│   │   │   │   └── rapierConversion.ts [11]
│   │   │   ├── body/
│   │   │   │   ├── body.ts [11]
│   │   │   │   ├── body.types.ts [11]
│   │   │   │   └── massProperties.ts [11]
│   │   │   ├── collider/
│   │   │   │   ├── collider.ts [11]
│   │   │   │   ├── collider.types.ts [11]
│   │   │   │   ├── shape.ts [11]
│   │   │   │   └── shape.types.ts [11]
│   │   │   ├── events/
│   │   │   │   ├── drainPhysicsEvents.ts [11]
│   │   │   │   └── events.types.ts [11]
│   │   │   ├── force/
│   │   │   │   ├── force.ts [11]
│   │   │   │   └── force.types.ts [11]
│   │   │   ├── handles/
│   │   │   │   ├── handleRegistry.ts [11]
│   │   │   │   └── handles.types.ts [11]
│   │   │   ├── joint/
│   │   │   │   ├── joint.ts [11]
│   │   │   │   ├── joint.types.ts [11]
│   │   │   │   └── motor.ts [11]
│   │   │   ├── query/
│   │   │   │   ├── intersections.ts [11]
│   │   │   │   ├── query.types.ts [11]
│   │   │   │   ├── rayCast.ts [11]
│   │   │   │   └── shapeCast.ts [11]
│   │   │   ├── runtime/
│   │   │   │   ├── preparePhysicsRuntime.ts [11]
│   │   │   │   └── runtime.types.ts [11]
│   │   │   ├── snapshot/
│   │   │   │   ├── capturePhysicsSnapshot.ts [11]
│   │   │   │   ├── restorePhysicsSnapshot.ts [11]
│   │   │   │   └── snapshot.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── createPhysicsWorld.ts [11]
│   │   │   │   ├── disposePhysicsWorld.ts [11]
│   │   │   │   ├── physicsStep.ts [11]
│   │   │   │   └── world.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── time/
│   │   │   ├── step/
│   │   │   │   ├── fixedStep.ts [11]
│   │   │   │   └── step.types.ts [11]
│   │   │   ├── substep/
│   │   │   │   ├── substep.ts [11]
│   │   │   │   └── substep.types.ts [11]
│   │   │   ├── tick/
│   │   │   │   ├── tick.ts [11]
│   │   │   │   └── tick.types.ts [11]
│   │   │   └── index.ts [11]
│   │   └── index.ts [11]
│   ├── tests/
│   │   ├── ecs/
│   │   │   └── worldIsolation.test.ts [11]
│   │   ├── integration/ # conditional group, no named leaf
│   │   ├── math/
│   │   │   └── geometry.test.ts [11]
│   │   ├── physics/
│   │   │   ├── checkpoint.test.ts [11]
│   │   │   ├── compoundBody.test.ts [11]
│   │   │   ├── constraints.test.ts [11]
│   │   │   └── resourceLifecycle.test.ts [11]
│   │   └── time/ # conditional group, no named leaf
│   ├── AGENTS.md [10]
│   ├── tsconfig.json [9]
│   └── tsconfig.test.json [9/11]
├── game/
│   ├── src/
│   │   ├── anomalies/
│   │   │   ├── diagnostics/
│   │   │   │   ├── anomalyDiagnostic.types.ts [11]
│   │   │   │   └── getAnomalyDiagnostics.ts [11]
│   │   │   ├── effects/
│   │   │   │   ├── anomalyEffect.types.ts [11]
│   │   │   │   ├── collectAnomalyWork.ts [11]
│   │   │   │   └── invalidateAnomalyEffects.ts [11]
│   │   │   ├── gravity/
│   │   │   │   ├── gravityField.types.ts [11]
│   │   │   │   ├── prepareGravityEffects.ts [11]
│   │   │   │   ├── resolveEffectiveGravity.ts [11]
│   │   │   │   └── resolveGravitySamples.ts [11]
│   │   │   ├── modifiers/
│   │   │   │   ├── anomalyModifier.types.ts [11]
│   │   │   │   ├── resolveEffectiveModifiers.ts [11]
│   │   │   │   └── validateAnomalyModifier.ts [11]
│   │   │   ├── regions/
│   │   │   │   ├── containsFieldPoint.ts [11]
│   │   │   │   ├── fieldRegion.types.ts [11]
│   │   │   │   ├── resolveFieldFrame.ts [11]
│   │   │   │   └── resolveFieldWeight.ts [11]
│   │   │   ├── sampling/
│   │   │   │   ├── fieldSample.types.ts [11]
│   │   │   │   ├── findFieldCandidates.ts [11]
│   │   │   │   └── sampleActiveFields.ts [11]
│   │   │   ├── sources/
│   │   │   │   ├── anomalySource.types.ts [11]
│   │   │   │   ├── anomalySourceRegistry.ts [11]
│   │   │   │   ├── prepareAnomalyDemand.ts [11]
│   │   │   │   └── resolveAnomalyAvailability.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── automation/
│   │   │   ├── arbitration/
│   │   │   │   ├── controlRequest.types.ts [11]
│   │   │   │   ├── resolveControlArbitration.ts [11]
│   │   │   │   └── validateControlRequest.ts [11]
│   │   │   ├── controllers/
│   │   │   │   ├── controller.types.ts [11]
│   │   │   │   ├── controllerRegistry.ts [11]
│   │   │   │   ├── evaluateController.ts [11]
│   │   │   │   └── validateControllerConfig.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── automationDiagnostic.types.ts [11]
│   │   │   │   └── getAutomationDiagnostics.ts [11]
│   │   │   ├── execution/
│   │   │   │   ├── automationExecution.types.ts [11]
│   │   │   │   ├── commitAutomationState.ts [11]
│   │   │   │   ├── evaluateAutomation.ts [11]
│   │   │   │   └── prepareAutomationDemand.ts [11]
│   │   │   ├── mapping/
│   │   │   │   ├── controlMapping.types.ts [11]
│   │   │   │   ├── resolveControlMapping.ts [11]
│   │   │   │   └── validateControlMapping.ts [11]
│   │   │   ├── memory/
│   │   │   │   ├── logicMemory.types.ts [11]
│   │   │   │   └── logicMemoryRegistry.ts [11]
│   │   │   ├── sensors/
│   │   │   │   ├── prepareSensorOutput.ts [11]
│   │   │   │   ├── sampleSensor.ts [11]
│   │   │   │   └── sensor.types.ts [11]
│   │   │   ├── timers/
│   │   │   │   ├── advanceLogicTimer.ts [11]
│   │   │   │   └── logicTimer.types.ts [11]
│   │   │   ├── triggers/
│   │   │   │   ├── evaluateTrigger.ts [11]
│   │   │   │   └── trigger.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── blueprints/
│   │   │   ├── capture/
│   │   │   │   ├── blueprintCapture.types.ts [11]
│   │   │   │   ├── captureBlueprint.ts [11]
│   │   │   │   ├── captureBlueprintConnections.ts [11]
│   │   │   │   ├── captureBlueprintParts.ts [11]
│   │   │   │   └── resolveCaptureSelection.ts [11]
│   │   │   ├── compatibility/
│   │   │   │   ├── blueprintCompatibility.types.ts [11]
│   │   │   │   ├── resolveBlueprintCompatibility.ts [11]
│   │   │   │   └── resolveBlueprintDefinitions.ts [11]
│   │   │   ├── description/
│   │   │   │   ├── blueprint.types.ts [11]
│   │   │   │   ├── blueprintConnection.types.ts [11]
│   │   │   │   ├── blueprintFrame.types.ts [11]
│   │   │   │   ├── blueprintIdentity.types.ts [11]
│   │   │   │   └── blueprintPart.types.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── blueprintDiagnostic.types.ts [11]
│   │   │   │   └── getBlueprintDiagnostics.ts [11]
│   │   │   ├── placement/
│   │   │   │   ├── blueprintPlacement.types.ts [11]
│   │   │   │   ├── expandBlueprint.ts [11]
│   │   │   │   ├── prepareBlueprintPlacement.ts [11]
│   │   │   │   ├── previewBlueprintPlacement.ts [11]
│   │   │   │   └── resolveBlueprintTransforms.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── blueprintValidation.types.ts [11]
│   │   │   │   ├── validateBlueprintConfiguration.ts [11]
│   │   │   │   ├── validateBlueprintDescription.ts [11]
│   │   │   │   ├── validateBlueprintReferences.ts [11]
│   │   │   │   └── validateBlueprintShape.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── character/
│   │   │   ├── condition/
│   │   │   │   ├── applyCharacterCondition.ts [11]
│   │   │   │   ├── condition.types.ts [11]
│   │   │   │   └── resolvePhysicalTransition.ts [11]
│   │   │   ├── definition/
│   │   │   │   ├── characterDefinition.types.ts [11]
│   │   │   │   └── resolveCharacterAttributes.ts [11]
│   │   │   ├── entity/
│   │   │   │   ├── character.component.ts [11]
│   │   │   │   ├── character.types.ts [11]
│   │   │   │   └── createCharacter.ts [11]
│   │   │   ├── equipment/
│   │   │   │   ├── equipment.types.ts [11]
│   │   │   │   └── validateEquipment.ts [11]
│   │   │   ├── locomotion/
│   │   │   │   ├── applyMovement.ts [11]
│   │   │   │   ├── locomotion.types.ts [11]
│   │   │   │   ├── movementFrame.ts [11]
│   │   │   │   ├── prepareJump.ts [11]
│   │   │   │   ├── prepareMovement.ts [11]
│   │   │   │   └── resolveSupport.ts [11]
│   │   │   ├── seat/
│   │   │   │   ├── enterSeat.ts [11]
│   │   │   │   ├── exitSeat.ts [11]
│   │   │   │   └── seatAttachment.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── combat/
│   │   │   ├── activation/
│   │   │   │   ├── combatAction.types.ts [11]
│   │   │   │   ├── combatActionRegistry.ts [11]
│   │   │   │   ├── prepareCombatAction.ts [11]
│   │   │   │   ├── prepareCombatDemand.ts [11]
│   │   │   │   └── resolveCombatActivation.ts [11]
│   │   │   ├── capabilities/
│   │   │   │   ├── combatCapability.types.ts [11]
│   │   │   │   └── resolveCombatAvailability.ts [11]
│   │   │   ├── defense/
│   │   │   │   ├── defense.types.ts [11]
│   │   │   │   └── prepareDefenseDemand.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── combatDiagnostic.types.ts [11]
│   │   │   │   └── getCombatDiagnostics.ts [11]
│   │   │   ├── effects/
│   │   │   │   ├── combatEffect.types.ts [11]
│   │   │   │   └── prepareCombatEffects.ts [11]
│   │   │   ├── hits/
│   │   │   │   ├── hitEvidence.types.ts [11]
│   │   │   │   ├── resolveAreaTargets.ts [11]
│   │   │   │   ├── resolveContactHit.ts [11]
│   │   │   │   └── resolveQueryHit.ts [11]
│   │   │   ├── projectiles/
│   │   │   │   ├── advanceProjectile.ts [11]
│   │   │   │   ├── projectile.types.ts [11]
│   │   │   │   └── projectileRegistry.ts [11]
│   │   │   ├── targeting/
│   │   │   │   ├── combatTarget.types.ts [11]
│   │   │   │   └── resolveCombatTarget.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── commands/
│   │   │   ├── intents/
│   │   │   │   ├── characterCommand.types.ts [11]
│   │   │   │   ├── constructionCommand.types.ts [11]
│   │   │   │   ├── controlCommand.types.ts [11]
│   │   │   │   ├── functionalCommand.types.ts [11]
│   │   │   │   └── interactionCommand.types.ts [11]
│   │   │   ├── admitCommand.ts [11]
│   │   │   ├── command.types.ts [11]
│   │   │   ├── commandContext.types.ts [11]
│   │   │   ├── commandId.ts [11]
│   │   │   ├── commandQueue.ts [11]
│   │   │   ├── commandResult.types.ts [11]
│   │   │   ├── index.ts [11]
│   │   │   └── validateCommand.ts [11]
│   │   ├── construction/
│   │   │   ├── assemblies/
│   │   │   │   ├── applyAssemblyRebuild.ts [11]
│   │   │   │   ├── assembly.types.ts [11]
│   │   │   │   ├── assemblyRebuild.types.ts [11]
│   │   │   │   ├── captureAssemblyMotion.ts [11]
│   │   │   │   ├── prepareAssemblyRebuild.ts [11]
│   │   │   │   ├── prepareJointRemapping.ts [11]
│   │   │   │   ├── resolveGroupFrame.ts [11]
│   │   │   │   ├── resolveGroupMass.ts [11]
│   │   │   │   ├── resolveMergeMotion.ts [11]
│   │   │   │   ├── resolveSplitMotion.ts [11]
│   │   │   │   ├── rigidGroupId.ts [11]
│   │   │   │   ├── rigidGroupRegistry.ts [11]
│   │   │   │   └── validateAssemblyMapping.ts [11]
│   │   │   ├── connections/
│   │   │   │   ├── connection.types.ts [11]
│   │   │   │   ├── connectionId.ts [11]
│   │   │   │   ├── prepareConnect.ts [11]
│   │   │   │   ├── prepareDisconnect.ts [11]
│   │   │   │   └── validateConnection.ts [11]
│   │   │   ├── editing/
│   │   │   │   ├── edit.types.ts [11]
│   │   │   │   ├── prepareReconfiguration.ts [11]
│   │   │   │   ├── prepareRemoval.ts [11]
│   │   │   │   └── prepareTransform.ts [11]
│   │   │   ├── graph/
│   │   │   │   ├── buildArticulatedGraph.ts [11]
│   │   │   │   ├── findAffectedParts.ts [11]
│   │   │   │   ├── findRigidComponents.ts [11]
│   │   │   │   ├── graphChange.types.ts [11]
│   │   │   │   ├── prepareGraphChange.ts [11]
│   │   │   │   ├── structuralGraph.ts [11]
│   │   │   │   ├── structuralGraph.types.ts [11]
│   │   │   │   └── validateStructuralGraph.ts [11]
│   │   │   ├── loads/
│   │   │   │   ├── collectLoadEvidence.ts [11]
│   │   │   │   ├── evaluateStructuralLoads.ts [11]
│   │   │   │   ├── resolveCyclicLoads.ts [11]
│   │   │   │   ├── resolveTreeLoads.ts [11]
│   │   │   │   └── structuralLoad.types.ts [11]
│   │   │   ├── operations/
│   │   │   │   ├── applyConstructionOperation.ts [11]
│   │   │   │   ├── constructionPlan.types.ts [11]
│   │   │   │   ├── prepareBatchOperation.ts [11]
│   │   │   │   └── prepareConstructionOperation.ts [11]
│   │   │   ├── parts/
│   │   │   │   ├── createPart.ts [11]
│   │   │   │   ├── part.component.ts [11]
│   │   │   │   └── part.types.ts [11]
│   │   │   ├── placement/
│   │   │   │   ├── placement.types.ts [11]
│   │   │   │   ├── preparePlacement.ts [11]
│   │   │   │   └── previewPlacement.ts [11]
│   │   │   ├── spatial/
│   │   │   │   ├── alignMounts.ts [11]
│   │   │   │   ├── constructionFrame.types.ts [11]
│   │   │   │   ├── resolveConstructionFrame.ts [11]
│   │   │   │   ├── resolvePlacementPose.ts [11]
│   │   │   │   └── snapToGrid.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── constructionDiagnostic.types.ts [11]
│   │   │   │   ├── validateConstructionOperation.ts [11]
│   │   │   │   └── validatePlacementGeometry.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── damage/
│   │   │   ├── condition/
│   │   │   │   ├── connectionConditionRegistry.ts [11]
│   │   │   │   ├── damageCondition.types.ts [11]
│   │   │   │   ├── damageConditionRegistry.ts [11]
│   │   │   │   └── resolveEffectiveCondition.ts [11]
│   │   │   ├── consequences/
│   │   │   │   ├── commitDamageCondition.ts [11]
│   │   │   │   ├── destructionPlan.types.ts [11]
│   │   │   │   ├── pendingConsequenceRegistry.ts [11]
│   │   │   │   └── prepareDestructionPlan.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── damageDiagnostic.types.ts [11]
│   │   │   │   └── getDamageDiagnostics.ts [11]
│   │   │   ├── evaluation/
│   │   │   │   ├── damagePlan.types.ts [11]
│   │   │   │   ├── evaluateDamage.ts [11]
│   │   │   │   ├── prepareDamagePlan.ts [11]
│   │   │   │   └── resolveDefenseResponse.ts [11]
│   │   │   ├── evidence/
│   │   │   │   ├── adaptStructuralLoadEvidence.ts [11]
│   │   │   │   ├── collectCollisionEvidence.ts [11]
│   │   │   │   ├── damageEvidence.types.ts [11]
│   │   │   │   ├── impactEpisodeRegistry.ts [11]
│   │   │   │   └── resolveCausalDamage.ts [11]
│   │   │   ├── failure/
│   │   │   │   ├── evaluateConnectionFailure.ts [11]
│   │   │   │   ├── failure.types.ts [11]
│   │   │   │   └── resolveFunctionalFailure.ts [11]
│   │   │   ├── materials/
│   │   │   │   ├── materialResponse.types.ts [11]
│   │   │   │   └── resolveMaterialResistance.ts [11]
│   │   │   ├── repair/
│   │   │   │   ├── prepareRepair.ts [11]
│   │   │   │   └── repair.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── definitions/
│   │   │   ├── capabilities/
│   │   │   │   ├── capability.types.ts [11]
│   │   │   │   └── capabilityDefinition.types.ts [11]
│   │   │   ├── catalog/
│   │   │   │   ├── catalog.types.ts [11]
│   │   │   │   ├── catalogEntry.types.ts [11]
│   │   │   │   ├── catalogManifest.ts [11]
│   │   │   │   ├── coreCatalog.ts [11]
│   │   │   │   └── createCatalog.ts [11]
│   │   │   ├── connections/
│   │   │   │   ├── connectionDefinition.types.ts [11]
│   │   │   │   └── connectionDefinitions.ts [11]
│   │   │   ├── geometry/
│   │   │   │   ├── geometry.types.ts [11]
│   │   │   │   └── resolveGeometry.ts [11]
│   │   │   ├── identity/
│   │   │   │   ├── definitionId.types.ts [11]
│   │   │   │   ├── definitionRef.types.ts [11]
│   │   │   │   └── validateDefinitionId.ts [11]
│   │   │   ├── materials/
│   │   │   │   ├── material.types.ts [11]
│   │   │   │   ├── materialDefinitions.ts [11]
│   │   │   │   └── materialSlot.types.ts [11]
│   │   │   ├── mounts/
│   │   │   │   ├── mount.types.ts [11]
│   │   │   │   └── resolveMounts.ts [11]
│   │   │   ├── parameters/
│   │   │   │   ├── parameter.types.ts [11]
│   │   │   │   └── resolveParameters.ts [11]
│   │   │   ├── parts/
│   │   │   │   ├── content/
│   │   │   │   │   ├── anomalous.definitions.ts [11]
│   │   │   │   │   ├── control.definitions.ts [11]
│   │   │   │   │   ├── energy.definitions.ts [11]
│   │   │   │   │   ├── interaction.definitions.ts [11]
│   │   │   │   │   ├── mechanical.definitions.ts [11]
│   │   │   │   │   ├── mobility.definitions.ts [11]
│   │   │   │   │   └── structural.definitions.ts [11]
│   │   │   │   ├── partDefinition.types.ts [11]
│   │   │   │   ├── resolvedPart.types.ts [11]
│   │   │   │   └── resolvePartDefinition.ts [11]
│   │   │   ├── ports/
│   │   │   │   ├── port.types.ts [11]
│   │   │   │   └── resolvePorts.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── definitionDiagnostic.types.ts [11]
│   │   │   │   ├── validateCatalog.ts [11]
│   │   │   │   └── validateDefinition.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── energy/
│   │   │   ├── allocation/
│   │   │   │   ├── allocateEnergy.ts [11]
│   │   │   │   ├── allocatePriorityClass.ts [11]
│   │   │   │   ├── allocateStorageCharge.ts [11]
│   │   │   │   ├── allocation.types.ts [11]
│   │   │   │   └── resolveRouteCosts.ts [11]
│   │   │   ├── conversion/
│   │   │   │   ├── energyConversion.types.ts [11]
│   │   │   │   ├── generationBuffer.ts [11]
│   │   │   │   └── settleConversion.ts [11]
│   │   │   ├── demand/
│   │   │   │   ├── energyDemand.types.ts [11]
│   │   │   │   └── validateEnergyDemand.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── energyDiagnostic.types.ts [11]
│   │   │   │   └── getEnergyDiagnostics.ts [11]
│   │   │   ├── ledger/
│   │   │   │   ├── energyGrant.types.ts [11]
│   │   │   │   ├── energyLedger.types.ts [11]
│   │   │   │   ├── reserveEnergy.ts [11]
│   │   │   │   ├── settleEnergy.ts [11]
│   │   │   │   └── validateEnergyBalance.ts [11]
│   │   │   ├── network/
│   │   │   │   ├── energyLink.types.ts [11]
│   │   │   │   ├── energyNetwork.ts [11]
│   │   │   │   ├── findEnergyRoutes.ts [11]
│   │   │   │   ├── prepareEnergyNetworkChange.ts [11]
│   │   │   │   └── validateEnergyLink.ts [11]
│   │   │   ├── ports/
│   │   │   │   ├── energyPort.types.ts [11]
│   │   │   │   └── resolveEnergyPort.ts [11]
│   │   │   ├── protection/
│   │   │   │   ├── energyProtection.types.ts [11]
│   │   │   │   └── resolveProtection.ts [11]
│   │   │   ├── sources/
│   │   │   │   ├── energySource.types.ts [11]
│   │   │   │   ├── prepareSourceOffers.ts [11]
│   │   │   │   └── settleSourceDraw.ts [11]
│   │   │   ├── storage/
│   │   │   │   ├── energyStorage.types.ts [11]
│   │   │   │   ├── resolveStorageLimits.ts [11]
│   │   │   │   ├── settleStorage.ts [11]
│   │   │   │   └── storageRegistry.ts [11]
│   │   │   ├── thermal/
│   │   │   │   ├── settleHeat.ts [11]
│   │   │   │   ├── thermal.types.ts [11]
│   │   │   │   └── thermalRegistry.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── environment/
│   │   │   ├── boundaries/
│   │   │   │   ├── evaluateWorldBounds.ts [11]
│   │   │   │   ├── validateWorldPlacement.ts [11]
│   │   │   │   └── worldBoundary.types.ts [11]
│   │   │   ├── conditions/
│   │   │   │   ├── environmentCondition.types.ts [11]
│   │   │   │   └── resolveBaseConditions.ts [11]
│   │   │   ├── objects/
│   │   │   │   ├── environmentObject.types.ts [11]
│   │   │   │   └── prepareEnvironmentObjects.ts [11]
│   │   │   ├── spawns/
│   │   │   │   ├── findSpawnCandidates.ts [11]
│   │   │   │   └── spawnAnchor.types.ts [11]
│   │   │   ├── terrain/
│   │   │   │   ├── prepareTerrainGeometry.ts [11]
│   │   │   │   └── terrain.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── prepareEnvironment.ts [11]
│   │   │   │   ├── validateWorldDefinition.ts [11]
│   │   │   │   └── worldDefinition.types.ts [11]
│   │   │   ├── zones/
│   │   │   │   ├── environmentZone.types.ts [11]
│   │   │   │   └── resolveEnvironmentZones.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── events/
│   │   │   ├── facts/
│   │   │   │   ├── constructionEvent.types.ts [11]
│   │   │   │   ├── functionalEvent.types.ts [11]
│   │   │   │   ├── modeEvent.types.ts [11]
│   │   │   │   ├── participantEvent.types.ts [11]
│   │   │   │   └── worldEvent.types.ts [11]
│   │   │   ├── event.types.ts [11]
│   │   │   ├── eventBatch.types.ts [11]
│   │   │   ├── eventBuffer.ts [11]
│   │   │   ├── eventSubscription.ts [11]
│   │   │   ├── index.ts [11]
│   │   │   └── projectParticipantEvents.ts [11]
│   │   ├── game/
│   │   │   ├── createGame.ts [11]
│   │   │   ├── createGameFromParticipantState.ts [11]
│   │   │   ├── createGameFromSnapshot.ts [11]
│   │   │   ├── game.types.ts [11]
│   │   │   ├── gameConfig.types.ts [11]
│   │   │   ├── gameContext.types.ts [11]
│   │   │   ├── gameInstance.ts [11]
│   │   │   ├── gameLifecycle.ts [11]
│   │   │   ├── gameLifecycle.types.ts [11]
│   │   │   ├── gameStep.ts [11]
│   │   │   └── validateGameConfig.ts [11]
│   │   ├── history/
│   │   │   ├── branching/
│   │   │   │   ├── commitHistoryTransition.ts [11]
│   │   │   │   ├── historyTransition.types.ts [11]
│   │   │   │   └── prepareHistoryTransition.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── historyDiagnostic.types.ts [11]
│   │   │   │   └── resolveHistoryDiagnostics.ts [11]
│   │   │   ├── entries/
│   │   │   │   ├── createHistoryEntry.ts [11]
│   │   │   │   └── historyEntry.types.ts [11]
│   │   │   ├── policy/
│   │   │   │   ├── historyPolicy.types.ts [11]
│   │   │   │   └── validateHistoryPolicy.ts [11]
│   │   │   ├── queries/
│   │   │   │   ├── getHistoryInfo.ts [11]
│   │   │   │   ├── getHistorySnapshot.ts [11]
│   │   │   │   └── historyQuery.types.ts [11]
│   │   │   ├── retention/
│   │   │   │   ├── clearHistory.ts [11]
│   │   │   │   ├── commitHistoryInsertion.ts [11]
│   │   │   │   ├── createHistoryBuffer.ts [11]
│   │   │   │   ├── historyRetention.types.ts [11]
│   │   │   │   └── prepareHistoryInsertion.ts [11]
│   │   │   ├── schedule/
│   │   │   │   ├── recordHistoryCaptureResult.ts [11]
│   │   │   │   └── shouldCaptureHistory.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── interaction/
│   │   │   ├── actions/
│   │   │   │   ├── getAvailableActions.ts [11]
│   │   │   │   ├── interaction.types.ts [11]
│   │   │   │   └── validateInteraction.ts [11]
│   │   │   ├── items/
│   │   │   │   ├── item.types.ts [11]
│   │   │   │   ├── itemLocation.types.ts [11]
│   │   │   │   ├── itemRegistry.ts [11]
│   │   │   │   └── transferItem.ts [11]
│   │   │   ├── manipulation/
│   │   │   │   ├── beginManipulation.ts [11]
│   │   │   │   ├── endManipulation.ts [11]
│   │   │   │   ├── manipulation.types.ts [11]
│   │   │   │   ├── manipulationRegistry.ts [11]
│   │   │   │   ├── prepareManipulationEffects.ts [11]
│   │   │   │   └── updateManipulation.ts [11]
│   │   │   ├── storage/
│   │   │   │   ├── resolveStoredMass.ts [11]
│   │   │   │   ├── storage.types.ts [11]
│   │   │   │   └── validateStorageTransfer.ts [11]
│   │   │   ├── targeting/
│   │   │   │   ├── resolveInteractionTarget.ts [11]
│   │   │   │   └── target.types.ts [11]
│   │   │   ├── tools/
│   │   │   │   ├── prepareToolDemand.ts [11]
│   │   │   │   ├── tool.types.ts [11]
│   │   │   │   └── validateToolAction.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── machines/
│   │   │   ├── actuation/
│   │   │   │   ├── actuator.types.ts [11]
│   │   │   │   ├── boundMechanicalWork.ts [11]
│   │   │   │   ├── collectMechanicalWork.ts [11]
│   │   │   │   ├── prepareActuatorDemand.ts [11]
│   │   │   │   ├── prepareLinearDrive.ts [11]
│   │   │   │   ├── preparePassiveSpring.ts [11]
│   │   │   │   ├── prepareRotaryDrive.ts [11]
│   │   │   │   ├── prepareSteeringServo.ts [11]
│   │   │   │   ├── resolveActuatorEffort.ts [11]
│   │   │   │   └── resolveActuatorTarget.ts [11]
│   │   │   ├── control/
│   │   │   │   ├── machineControl.types.ts [11]
│   │   │   │   ├── resolveControlInterface.ts [11]
│   │   │   │   └── validateDeviceControlTarget.ts [11]
│   │   │   ├── devices/
│   │   │   │   ├── device.types.ts [11]
│   │   │   │   ├── deviceRegistry.ts [11]
│   │   │   │   └── resolveDeviceAvailability.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── getMachineDiagnostics.ts [11]
│   │   │   │   └── machineDiagnostic.types.ts [11]
│   │   │   ├── mechanical/
│   │   │   │   ├── mechanicalPort.types.ts [11]
│   │   │   │   ├── resolveMechanicalBinding.ts [11]
│   │   │   │   └── sampleMechanicalCoordinate.ts [11]
│   │   │   ├── mobility/
│   │   │   │   └── ground/
│   │   │   │       ├── prepareSuspension.ts [11]
│   │   │   │       ├── resolveWheelBinding.ts [11]
│   │   │   │       ├── sampleWheelContact.ts [11]
│   │   │   │       └── wheel.types.ts [11]
│   │   │   ├── seats/
│   │   │   │   ├── resolveSeatInterface.ts [11]
│   │   │   │   └── seat.types.ts [11]
│   │   │   ├── transmission/
│   │   │   │   ├── mechanicalNetwork.ts [11]
│   │   │   │   ├── resolveTransmission.ts [11]
│   │   │   │   ├── transmission.types.ts [11]
│   │   │   │   └── validateTransmission.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── modes/
│   │   │   ├── battleArena/
│   │   │   │   └── battleArenaMode.ts [11]
│   │   │   ├── definition/
│   │   │   │   ├── modeDefinition.types.ts [11]
│   │   │   │   └── validateModeConfig.ts [11]
│   │   │   ├── lifecycle/
│   │   │   │   ├── modeState.types.ts [11]
│   │   │   │   ├── prepareModeState.ts [11]
│   │   │   │   ├── prepareSpawn.ts [11]
│   │   │   │   └── resolvePhaseTransition.ts [11]
│   │   │   ├── objectives/
│   │   │   │   ├── evaluateObjectives.ts [11]
│   │   │   │   └── objective.types.ts [11]
│   │   │   ├── resources/
│   │   │   │   ├── account/
│   │   │   │   │   ├── resourceAccount.types.ts [11]
│   │   │   │   │   └── resourceAccountRegistry.ts [11]
│   │   │   │   ├── cost/
│   │   │   │   │   ├── resolveOperationCost.ts [11]
│   │   │   │   │   └── resourceCost.types.ts [11]
│   │   │   │   ├── diagnostics/
│   │   │   │   │   └── getResourceAvailability.ts [11]
│   │   │   │   ├── operations/
│   │   │   │   │   ├── prepareResourcePlan.ts [11]
│   │   │   │   │   ├── reserveResources.ts [11]
│   │   │   │   │   ├── resourcePlan.types.ts [11]
│   │   │   │   │   └── settleResources.ts [11]
│   │   │   │   └── index.ts [11]
│   │   │   ├── results/
│   │   │   │   ├── collectMatchStatistics.ts [11]
│   │   │   │   ├── matchResult.types.ts [11]
│   │   │   │   └── resolveMatchResult.ts [11]
│   │   │   ├── rules/
│   │   │   │   ├── modePermission.types.ts [11]
│   │   │   │   ├── resolveComponentAvailability.ts [11]
│   │   │   │   └── resolveModePermission.ts [11]
│   │   │   ├── sandbox/
│   │   │   │   └── sandboxMode.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── participants/
│   │   │   ├── control/
│   │   │   │   ├── controlBinding.types.ts [11]
│   │   │   │   ├── controlRegistry.ts [11]
│   │   │   │   ├── controlState.types.ts [11]
│   │   │   │   └── revokeControl.ts [11]
│   │   │   ├── identity/
│   │   │   │   ├── participantId.types.ts [11]
│   │   │   │   └── validateParticipantId.ts [11]
│   │   │   ├── participant/
│   │   │   │   ├── participant.types.ts [11]
│   │   │   │   └── participantRegistry.ts [11]
│   │   │   ├── permissions/
│   │   │   │   ├── evaluatePermission.ts [11]
│   │   │   │   └── permission.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── signals/
│   │   │   ├── delivery/
│   │   │   │   ├── invalidateSignalSamples.ts [11]
│   │   │   │   └── resolveSignalInput.ts [11]
│   │   │   ├── network/
│   │   │   │   ├── prepareSignalNetworkChange.ts [11]
│   │   │   │   ├── signalLink.types.ts [11]
│   │   │   │   ├── signalNetwork.ts [11]
│   │   │   │   └── validateSignalLink.ts [11]
│   │   │   ├── ports/
│   │   │   │   ├── resolveSignalPort.ts [11]
│   │   │   │   └── signalPort.types.ts [11]
│   │   │   ├── samples/
│   │   │   │   ├── commitSignalOutputs.ts [11]
│   │   │   │   ├── signalSample.types.ts [11]
│   │   │   │   ├── signalSampleRegistry.ts [11]
│   │   │   │   └── stageSignalOutputs.ts [11]
│   │   │   ├── value/
│   │   │   │   ├── signalValue.types.ts [11]
│   │   │   │   └── validateSignalValue.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── state/
│   │   │   ├── capture/
│   │   │   │   ├── captureGameSnapshot.ts [11]
│   │   │   │   ├── captureGameState.ts [11]
│   │   │   │   ├── captureOwnerSections.ts [11]
│   │   │   │   └── createSnapshotHandle.ts [11]
│   │   │   ├── compatibility/
│   │   │   │   ├── resolveSnapshotCompatibility.ts [11]
│   │   │   │   ├── snapshotCompatibility.types.ts [11]
│   │   │   │   └── validateSnapshotCompatibility.ts [11]
│   │   │   ├── contracts/
│   │   │   │   ├── gameSnapshot.types.ts [11]
│   │   │   │   ├── gameState.types.ts [11]
│   │   │   │   ├── snapshotContinuation.types.ts [11]
│   │   │   │   ├── snapshotMetadata.types.ts [11]
│   │   │   │   └── snapshotResult.types.ts [11]
│   │   │   ├── participant/
│   │   │   │   ├── apply/
│   │   │   │   │   ├── applyParticipantState.ts [11]
│   │   │   │   │   ├── disposeParticipantStateCandidate.ts [11]
│   │   │   │   │   ├── participantStateCandidate.types.ts [11]
│   │   │   │   │   ├── prepareParticipantStateCandidate.ts [11]
│   │   │   │   │   └── resolveAvailabilityChanges.ts [11]
│   │   │   │   ├── availability/
│   │   │   │   │   ├── resolveAvailability.ts [11]
│   │   │   │   │   └── resolveReferenceAvailability.ts [11]
│   │   │   │   ├── contracts/
│   │   │   │   │   ├── availabilityScope.types.ts [11]
│   │   │   │   │   ├── availableFact.types.ts [11]
│   │   │   │   │   ├── participantState.types.ts [11]
│   │   │   │   │   └── participantStateResult.types.ts [11]
│   │   │   │   ├── projection/
│   │   │   │   │   ├── projectAvailableEntities.ts [11]
│   │   │   │   │   ├── projectAvailableRelations.ts [11]
│   │   │   │   │   └── projectParticipantState.ts [11]
│   │   │   │   ├── validation/
│   │   │   │   │   ├── resolveCalculationSufficiency.ts [11]
│   │   │   │   │   ├── validateAvailableReferences.ts [11]
│   │   │   │   │   └── validateParticipantState.ts [11]
│   │   │   │   └── index.ts [11]
│   │   │   ├── physics/
│   │   │   │   ├── capturePhysicsAssociation.ts [11]
│   │   │   │   ├── physicsAssociation.types.ts [11]
│   │   │   │   ├── restorePhysicsAssociation.ts [11]
│   │   │   │   └── validatePhysicsAssociation.ts [11]
│   │   │   ├── readModels/
│   │   │   │   ├── entityReadModel.types.ts [11]
│   │   │   │   ├── projectEntityReadModel.ts [11]
│   │   │   │   ├── projectWorldReadModel.ts [11]
│   │   │   │   └── worldReadModel.types.ts [11]
│   │   │   ├── restore/
│   │   │   │   ├── disposeSnapshotCandidate.ts [11]
│   │   │   │   ├── hydrateOwnerSections.ts [11]
│   │   │   │   ├── prepareSnapshotCandidate.ts [11]
│   │   │   │   ├── replaceGameState.ts [11]
│   │   │   │   ├── restoreCandidate.types.ts [11]
│   │   │   │   └── validateSnapshotCandidate.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── snapshotDiagnostic.types.ts [11]
│   │   │   │   ├── validateSnapshotBounds.ts [11]
│   │   │   │   ├── validateSnapshotReferences.ts [11]
│   │   │   │   └── validateSnapshotSections.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── systems/
│   │   │   ├── changes/
│   │   │   │   ├── applyWorldChanges.ts [11]
│   │   │   │   └── worldChange.types.ts [11]
│   │   │   ├── effects/
│   │   │   │   ├── applyPhysicalEffects.ts [11]
│   │   │   │   ├── collectPhysicalEffects.ts [11]
│   │   │   │   └── physicalEffect.types.ts [11]
│   │   │   ├── execution/
│   │   │   │   ├── executeGameSystems.ts [11]
│   │   │   │   ├── execution.types.ts [11]
│   │   │   │   ├── executionPhase.types.ts [11]
│   │   │   │   ├── phaseGuard.ts [11]
│   │   │   │   └── tickContext.types.ts [11]
│   │   │   ├── phases/
│   │   │   │   ├── allocateFunctionalBudget.ts [11]
│   │   │   │   ├── applyBoundaryTransitions.ts [11]
│   │   │   │   ├── applyWorldConsequences.ts [11]
│   │   │   │   ├── executePendingCommands.ts [11]
│   │   │   │   ├── executePhysicsSubsteps.ts [11]
│   │   │   │   ├── finalizeModeAndWorld.ts [11]
│   │   │   │   ├── prepareControlAndSensors.ts [11]
│   │   │   │   ├── prepareFunctionalDemand.ts [11]
│   │   │   │   ├── prepareTickCommit.ts [11]
│   │   │   │   ├── resolveDamageAndLoads.ts [11]
│   │   │   │   └── settleFunctionalEffects.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── world/
│   │   │   ├── component/
│   │   │   │   ├── component.types.ts [11]
│   │   │   │   └── registerWorldComponents.ts [11]
│   │   │   ├── entity/
│   │   │   │   ├── entity.types.ts [11]
│   │   │   │   ├── entityLookup.ts [11]
│   │   │   │   └── entityRegistry.ts [11]
│   │   │   ├── identity/
│   │   │   │   ├── entityId.ts [11]
│   │   │   │   ├── entityIdAllocator.ts [11]
│   │   │   │   ├── identity.types.ts [11]
│   │   │   │   └── worldIncarnation.ts [11]
│   │   │   ├── physicsMapping/
│   │   │   │   ├── physicalEntityMap.ts [11]
│   │   │   │   ├── physicsMapping.types.ts [11]
│   │   │   │   └── resolvePhysicalHit.ts [11]
│   │   │   ├── spatial/
│   │   │   │   ├── resolveEntityPose.ts [11]
│   │   │   │   └── spatial.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── createGameWorld.ts [11]
│   │   │   │   ├── createWorldEntity.ts [11]
│   │   │   │   ├── disposeGameWorld.ts [11]
│   │   │   │   ├── removeWorldEntity.ts [11]
│   │   │   │   ├── validateWorldInvariants.ts [11]
│   │   │   │   └── world.types.ts [11]
│   │   │   └── index.ts [11]
│   │   └── index.ts [11]
│   ├── tests/
│   │   ├── anomalies/
│   │   │   └── localGravity.test.ts [11]
│   │   ├── automation/
│   │   │   └── signalDelay.test.ts [11]
│   │   ├── blueprints/
│   │   │   └── blueprintRoundTrip.test.ts [11]
│   │   ├── commands/
│   │   │   └── admission.test.ts [11]
│   │   ├── construction/
│   │   │   └── structuralGraph.test.ts [11]
│   │   ├── damage/
│   │   │   └── destruction.test.ts [11]
│   │   ├── energy/
│   │   │   └── energyAccounting.test.ts [11]
│   │   ├── fixtures/
│   │   │   └── createGameScenario.ts [11]
│   │   ├── game/
│   │   │   └── publicApi.test.ts [11]
│   │   ├── machines/
│   │   │   └── mechanicalWork.test.ts [11]
│   │   ├── modes/
│   │   │   └── modeRules.test.ts [11]
│   │   ├── properties/
│   │   │   └── gameInvariants.property.test.ts [11]
│   │   └── state/
│   │       ├── historyRetention.test.ts [11]
│   │       ├── participantScope.test.ts [11]
│   │       └── snapshotContinuation.test.ts [11]
│   ├── AGENTS.md [10]
│   ├── tsconfig.json [9]
│   └── tsconfig.test.json [9/11]
├── tests/
│   ├── architecture/
│   │   ├── fixtures/
│   │   │   └── README.md [9/11]
│   │   ├── helpers/
│   │   │   ├── checkDependencyGraph.ts [9/11]
│   │   │   ├── checkEnvironmentClosure.ts [9/11]
│   │   │   ├── collectSourceEdges.ts [9/11]
│   │   │   └── resolveSourceTarget.ts [9/11]
│   │   └── architecture.test.ts [9/11]
│   └── e2e/
│       ├── accessibility.spec.ts [11]
│       ├── blueprints.spec.ts [11]
│       ├── bootstrap.spec.ts [11]
│       ├── browserCapabilities.spec.ts [11]
│       ├── settings.spec.ts [11]
│       └── soloGameplay.spec.ts [11]
├── .editorconfig [9]
├── .gitignore [9]
├── .prettierignore [9]
├── AGENTS.md [10]
├── CONTRIBUTING.md [10]
├── eslint.config.mjs [9]
├── package-lock.json [9]
├── package.json [9]
├── playwright.config.ts [9]
├── prettier.config.mjs [9]
├── README.md [existing]
├── tsconfig.base.json [9]
├── tsconfig.json [9]
├── tsconfig.node.json [9]
└── vitest.config.ts [9]
```

## 4. Inventory and source trace

| Category | Unique named paths |
| --- | ---: |
| Root/owner configuration and other | 22 |
| AGENTS | 4 |
| Engine source | 79 |
| Game source | 546 |
| Client source/assets | 444 |
| Tests | 42 |
| Thematic docs | 53 |
| Skills | 9 |
| Stage records | 123 |
| Total | 1322 |

| Stage tag | Count |
| --- | ---: |
| 6 | 2 |
| 9 | 17 |
| 10 | 67 |
| 11 | 1105 |
| existing | 122 |
| 9/11 | 9 |

122 baseline blobs, one current and one remaining stage6 document, 1198 future named files (including config, tests, docs and skills); 11 conditional leafless groups. Counts are inventory, not implementation progress. Case-sensitive normalized paths; same basename in different directories legitimate. No file/directory collision. Actual unnamed asset file count, workflow names, optional manifests and additional tests unknown.

| Source area | Paths / scope |
| --- | --- |
| 6.2/5 | root config and entrypoints, Engine boundaries |
| 6.6–9 | Engine math/ECS/physics/time |
| 6.10–14 | Game core/world/definitions/participants/commands/events/systems |
| 6.15–24 | gameplay domain owners |
| 6.25–27 | state/history and participant projection |
| 6.28–32 | Core, renderer, media, storage, presentation |
| 6.33–37 | Match, App, Features, Shared, Setup |
| 6.39 | owner tests, architecture and E2E |
| 6.40 | thematic docs/AGENTS/skills |

### Source module inventory

| Owner path | Named leaves |
| --- | ---: |
| `apps/client/src/app/` | 209 |
| `apps/client/src/assets/` | 10 |
| `apps/client/src/config/` | 4 |
| `apps/client/src/core/` | 142 |
| `apps/client/src/match/` | 35 |
| `apps/client/src/presentation/` | 42 |
| `engine/src/ecs/` | 17 |
| `engine/src/math/` | 21 |
| `engine/src/physics/` | 33 |
| `engine/src/time/` | 7 |
| `game/src/anomalies/` | 24 |
| `game/src/automation/` | 26 |
| `game/src/blueprints/` | 26 |
| `game/src/character/` | 20 |
| `game/src/combat/` | 23 |
| `game/src/commands/` | 13 |
| `game/src/construction/` | 54 |
| `game/src/damage/` | 27 |
| `game/src/definitions/` | 37 |
| `game/src/energy/` | 37 |
| `game/src/environment/` | 17 |
| `game/src/events/` | 11 |
| `game/src/game/` | 11 |
| `game/src/history/` | 20 |
| `game/src/interaction/` | 22 |
| `game/src/machines/` | 32 |
| `game/src/modes/` | 27 |
| `game/src/participants/` | 11 |
| `game/src/signals/` | 15 |
| `game/src/state/` | 49 |
| `game/src/systems/` | 22 |
| `game/src/world/` | 21 |

Counts exclude each source root index.ts/main.ts/App.vue when not inside a module folder. Test/config files excluded. Actual 6.36 locale JSON included in Client source/assets. Count by normalized path, not historical approximate per-step sums.

### Repeated file declarations consolidated

| Path | First source | Additional source |
| --- | --- | --- |
| `game/tsconfig.json` | 6.2 | 6.10 |
| `game/AGENTS.md` | 6.2 | 6.10 |
| `game/src/game/gameStep.ts` | 6.10 | 6.14 |
| `game/src/game/gameContext.types.ts` | 6.10 | 6.14 |
| `apps/client/src/main.ts` | 6.34 | 6.37 |
| `apps/client/src/App.vue` | 6.34 | 6.37 |
| `AGENTS.md` | 6.2 | 6.40 |
| `engine/AGENTS.md` | 6.2 | 6.40 |
| `game/AGENTS.md` | 6.2,6.10 | 6.40 |
| `apps/client/AGENTS.md` | 6.2 | 6.40 |
| `README.md` | 6.2 | baseline |

Repeated directories merged by full path, not counted as duplicate files. Parsed file occurrences from late source trees: 6.23=44; 6.24=26; 6.25=27; 6.26=20; 6.27=22; 6.28=25; 6.29=31; 6.30=55; 6.31=51; 6.32=36; 6.33=35; 6.34=37; 6.35=66; 6.36=85. 6.36 source uses slash-compressed groups; expanded relative to app/shared. 6.39/40 source paths likewise expanded. Early source trees transcribed by owner from exact source reads; future full source verification remains 6.42.

## 5. Final module ownership

| Owner | Canonical responsibility / outputs | Not owned |
| --- | --- | --- |
| Engine/math | SI-compatible technical math, vectors, transforms, mass properties | gameplay snapping, rendering |
| Engine/ecs | world-local technical membership/storage/query/handles | semantic entity identity/rules |
| Engine/physics | scoped native bodies/colliders/joints, solver, observations, trusted technical capture | damage/energy/structural rules, Game checkpoint |
| Engine/time | fixed-step/tick/substep primitives | wall clock, loop, Game phases |
| Game/game | instance composition, lifecycle, public API, guarded step/commit | App or network |
| Game/world | semantic entity allocator, ECS storage registration and native mappings, incarnation | part-specific rules |
| Game/definitions | immutable versioned catalog/material/geometry/parameter/capability definitions | instance/custody |
| Game/participants | roster, permissions, control binding | external identity/authority mapping |
| Game/commands | bounded admission, FIFO, semantic context and command results | unsubmitted Match intentions |
| Game/events | committed semantic fact batches and scoped delivery | transport/UI notification |
| Game/systems | explicit phase order, effects/change coordination and boundary | new universal scheduler or duplicate owner state |
| Game/character | locomotion/support/equipment interface/seat and effective condition | duplicate Damage health writer |
| Game/interaction | targeting, action validation, manipulation, item custody and storage mass | UI shortcuts |
| Game/construction | parts, physical links, rigid groups/assemblies, rebuild, structural load approximation | operational energy or signals graph |
| Game/machines | mechanism binding/actuation/mobility, work evidence, control interface | resource ledger or signal memory |
| Game/energy | energy ports/network/allocation/grants/settlement/storage/thermal | construction budget |
| Game/signals | typed ports/links, delivery and sample validity | controller memory or authority |
| Game/automation | sensors, controller memory, timers, mappings/arbitration | untrusted code runtime |
| Game/combat | activation, hit evidence, projectile/effect demand | canonical damage condition |
| Game/damage | condition/integrity, evaluation/failure/repair and destruction plan | actual structural graph rebuild |
| Game/anomalies | source effects and effective modifiers/field sampling/work | second physics clock |
| Game/environment | world/geometry/zones/base gravity/spawn anchors/bounds | phase/budget/result |
| Game/modes | mode/phase/objectives/results/permission and resource accounts | power/physical custody |
| Game/blueprints | independent design description, capture/validation and bounded recreation plan | live checkpoint, DB/JSON IO |
| Game/state | coherent full reads/checkpoints, controlled candidate replacement, scoped projection/apply | network sync policy |
| Game/history | bounded full checkpoint retention and branch/eviction | external journal/protocol, participant full history |
| Core | neutral platform/input/media/renderer/clock/setup infrastructure | Game rules/App state |
| Match | external session, idle coordinator, Game lifetime, action bridge, fixed runner, scoped read models | Game rules, full UI state |
| Presentation | visual mapping/interpolation/camera/picking/effects/audio | physics truth, command admission |
| App | views, feature intents, selected Pinia state, pure domain mappings, shared UI | Game mutation or renderer SDK |
| Config | neutral configuration values and contracts | runtime owners |
| Assets | trusted manifest/resource/catalog references and locale files | resource lifetime/SDK objects |
| Bootstrap | explicit composition and app lifetime | duplicate rules/hidden global service locator |

### Cross-owner coordination (data/port flow, not unrestricted import permission)

- Game composition injects Engine and owner capabilities; systems order P1 boundary/P2 commands/P3 observations/P4 demand/P5 allocation/P5b staged logic/P6 physics/P7 settle and evaluate/P8 changes/P9 result/P10 validation/P11 commit. Each phase function may include multiple suboperations; file names not one-to-one phase enum. P5b logic and P10/P11 commit must remain distinct contract boundaries even if co-located.
- Construction graph and World mapping own topology/technical associations; Damage computes failure set, Construction applies structural changes via coordinator; Character consumes effective condition and owns locomotion transition, not second integrity ledger.
- Machines supply demand/work, Energy grants/settles, Signals exposes authorized samples, Automation produces staged outputs/requests, systems enforce order. No direct cyclic static imports justified by these data flows.
- Modes permission/cost intersects participants, definition and world facts; P2 batch revalidation and cost reserve/settle, no preview debit. Blueprint recreation remaps new identities and follows same construction/resource rules.
- State and History consume coherent boundary owner captures; candidate restore validates all owners and swaps under Game lifecycle; history does not call arbitrary world setters. Limited apply is not full restore; no hidden data or replay inferred.
- Core media/tool consumes injected Asset manifest values; runtime never imports tool, renderer technical implementation owns Three.js, Presentation consumes narrow Core contracts. Match owns scoped samples and passes values, not Game instance to Presentation.
- App setup binds Match read-only stores, Features invoke allowed semantic intents, View/Provider composes isolated Features and generic Overlay. Shared never knows Game. App domain pure, no hidden dependency on Match type/runtime.
- These are semantic owner relations. File-level graph only possible after actual implementation; actual direct sibling imports must be justified by owner API and pass 6.3/6.39 checks. No global port bucket or universal services.

## 6. Public entrypoints and contract index

| Entry / owner | Candidate public contract | Scope |
| --- | --- | --- |
| `@engine` → engine/src/index.ts | explicit technical types/factories/operations from math, ecs, physics, time entries | Game and authorized technical tests only; no raw SDK |
| engine/src/math/index.ts | scalar/vector/quaternion/matrix/rigid transform, geometry, mass/inertia/point velocity | technical; physics internal dependency via math entry |
| engine/src/ecs/index.ts | create/dispose world, register/store/query and mutation, world-local handles | technical |
| engine/src/physics/index.ts | prepare runtime/create world, bodies/colliders/joints/forces, step/query/events, trusted capture/restore/dispose | technical, conditional Rapier |
| engine/src/time/index.ts | validated fixed-step/tick/substep contracts | no scheduling |
| `@game` → game/src/index.ts | Game factories, semantic types, explicit pure definitions/Blueprint validation and scoped APIs | approved consumers, not all internals |
| game/src/game/createGame*.ts | createGame(config), createGameFromSnapshot(checkpoint,options), createGameFromParticipantState(state,context) | full/limited factories, compatible input |
| Game instance | getStatus/getTime/getConfig, pause/resume/dispose | scoped lifecycle/read; no external timer |
| Game commands | submitCommand(command, context), step() | full: admission vs execution; limited default unsupported full step/forwarding |
| Game read/event capabilities | getState, getParticipantState, subscribeEvents, subscribeParticipantEvents | full maintenance only full read/event; scoped default for UI |
| Game state | captureSnapshot/restoreSnapshot; applyParticipantState | full maintenance vs separate limited replacement; no universal setState |
| Game history | getHistoryInfo/getHistorySnapshot/clearHistory | configured full maintenance, bounded and exact retained tick |
| Game construction/Blueprint | scoped placement preview; validateBlueprintDescription, captureBlueprint, previewBlueprintPlacement; recreate via submitCommand | advisory/semantic validation vs P2 execution, no IO |
| Core tools | public index.ts where defined, type.ts/tool.ts, adapters private | neutral owned capability, no App or Game imports |
| Core input | generic sources/events/state/context/layer/actions/targets/sessions, explicit create/start/stop and scoped subscriptions | physical events not Game commands |
| Core lifecycle | createSetupLifecycle, runPreMountSetup/runPostMountSetup, status/subscription/retry/cancel/dispose | generic; useSetupLifecycle narrow Vue integration exception |
| Core renderer/media/audio/storage | explicit create/prepare/acquire/release/observe/read/write/dispose | technical SDK private, ownership and result contracts |
| Match/index.ts | createMatchCoordinator, startSolo, getSessionState/getMatchState, subscribeState/Events, submitIntent, attach/detachViewport, preferences, pause/resume/restart/leave/dispose | external orchestration; read-only store ports; stage7 shared seam |
| Presentation/index.ts | createPresentation, scoped visual/audio updates, viewport and preference application, picking candidates, dispose | no Game mutation or hidden world |
| App owners | typed Store actions/getters, Feature composables/widgets, route records, provider/overlay composition | selected app state, no global runtime aggregate |
| Shared | typed props/emits/slots, tokens/contracts and generic composables | native/Reka semantics, no domain state |

Names are consolidated candidate API groups, not a fully frozen signature set or promise every internal module exports every listed helper. Exact optionality, ownership, context and expected result type derived from specific source decisions before implementation. In particular older 6.10 conditional limited step/submit wording is narrowed by 6.27: baseline limited read/apply, no unproved executable closure. No network protocol or transport interface specified. T/P = type or explicitly approved pure public functions; T = type-only. Public root export named, no wildcard deep aliases; internal owner imports direct files rather than self barrel.

## 7. Consolidated dependency matrices

### Top-level static allowlist (ARCH-MD05–10)

| From | Allowed targets |
| --- | --- |
| Bootstrap (main.ts) | App, Match, Presentation, Core, Game, Config, Assets |
| App | Match, Core, Game(T/P), Config, Assets |
| Match | Game, Presentation, Core, Config |
| Presentation | Game(T), Core, Config, Assets |
| Game | Engine |
| Engine, Core, Config, Assets | no sibling top-level edges |

Bootstrap can compose Presentation/Match, App/setup cannot import Presentation directly. App.vue root is App composition, not arbitrary Bootstrap permission. Core and Assets have no reverse edge; pass manifest/config by injection. No direct Client→Engine. Four technical submodules: physics→math, other three leaves; root index exports explicit submodule surfaces, not imported by implementation.

### App internal static allowlist (ARCH-MD11/12; 6.34)

| From | Allowed internal targets |
| --- | --- |
| Root | setup, router, view, providers, layouts, overlay, shared |
| setup | overlay, features, stores, domain, shared |
| router | view |
| view | layouts, overlay, features, stores, domain, shared |
| providers | overlay, features, stores, domain, shared |
| layouts | stores, shared |
| overlay | stores, domain, shared |
| features | stores, domain, shared |
| stores | domain, shared |
| domain | none |
| shared | none |

Root = App.vue (not main.ts). External allowlist:

| Layer | External capability |
| --- | --- |
| Root | Core bootstrap UI integration, Config, Assets |
| setup | Match lifecycle/intent/read, Core, Config |
| router | Core neutral navigation helper, Config |
| view/providers | Match read/binding, Core, Config, Assets |
| layouts/overlay | generic Core UI, Config, Assets |
| features | Match public intent/read, Core, Game T/P, Config, Assets |
| stores | Core persistence/pure helpers, Match read-only, Game T/P, Config |
| domain | Core pure, Game T/P, Config |
| shared | Core generic, Config, Assets |

No peer Feature or Feature→Overlay; no default store peer import; stores→shared pure utilities/contracts only. Router→view; neutral route names in Config. No view→router implementation. Same-owner internal edges acyclic; type/reexports/dynamic count.

### Shared component tiers (ARCH-MD13)

| From | Allowed lower tiers |
| --- | --- |
| atoms | none |
| effects | none |
| elements | atoms |
| interaction | atoms, effects, elements |
| ui | atoms, effects, elements, interaction; same tier only acyclic |
| widgets | atoms, effects, elements, interaction, ui; same tier only acyclic |

Atoms/effects leaf groups, no sibling component import except allowed UI/Widgets. Pure common contracts do not import components. Native controls/Reka own UI activation and focus; Core Input prevents conflict, not duplicate.

### Environment and library closure

Engine/Game ES2022-only libs/types[], no DOM/Node/WebWorker/Three/Vue/Pinia/network/storage or wall-clock input. glMatrix math private, bitECS ECS private conditional, Rapier physics private conditional; no direct raw SDK in Game. Client Three.js only technical Core renderer integration and allowed private adapter surfaces, Presentation uses Core contract; Vue/Pinia App/Bootstrap with narrow Core Vue adapter exception; Reka/Lucide Shared UI; Zod pure semantic/portable boundary validation as approved, idb Core storage only. Trystero/RTCDataChannel external integration candidate stage7, no startup/Solo dependency. Actual toolchain and native declaration compatibility stage8/9. Test environment separate; production never imports tests. See 6.3, 6.38, 6.39. No new package selection.

### Grouped graph check

| Graph | Nodes | Edges | Acyclic |
| --- | ---: | ---: | --- |
| top | 9 | 21 | yes |
| app | 11 | 34 | yes |
| shared | 6 | 13 | yes |
| engine | 4 | 1 | yes |

Actual static graph not yet testable. Grouped DAG validation excludes internal same-layer edges and does not prove per-file, dynamic, external SDK or declaration closure. Game gameplay owner port relationships described above not asserted as a complete static import graph; per-owner source diagrams and actual permitted edges reviewed during implementation, 6.42 contract audit. Automated AST tests from 6.39 enforce canonical alias paths and actual cycles. No artificial all-to-all allowed edges.

## 8. Reconciliation register and open issues

| Item | Disposition | Gate |
| --- | --- | --- |
| Same gameStep.ts/gameContext.types.ts 6.10/14 | one owner, one file each, systems composition uses them | 11 |
| Root main.ts/App.vue repeated 6.34/37 | future entrypoints, not existing baseline | 9/11 |
| Core media/renderer/platform audio and storage repeated directories | merge nested owner paths, preserve distinction technical tool/media lease and Presentation | 11 |
| 6.32 Settings/Blueprint domain and persistence vs 6.34/35 | preserve existing exact paths, store actions not duplicate repository | 11 |
| 6.36 slash-compressed component/locale groups | expand under shared, Config and Assets locale leaves separate | 11 |
| Tool type.ts vs grouped .types.ts; browser.adapter vs web.adapter | scoped convention, no global mass rename | 11 |
| 6.10 limited submit/step vs 6.27 | read/apply baseline; no unverified local full tick | 7/8/11 |
| Character condition vs Damage | Damage owns canonical integrity/health candidate, Character effective projection/transition; actual definition of shared condition fields must be audited, no duplicate writer | 6.42/11 |
| 6.14 phase file names vs detailed P5b/P10/P11 | contract order retained; no implicit skip because file not separately named | 6.42/11 |
| Root App vs Bootstrap and Router navigation | use 6.3 exact matrix, Config navigation leaf, composition in root/views | 11 |
| Public interfaces and full file-level Game import graph | candidate groups, exact signatures and permitted sibling imports not finalized code; owner-specific graph audit and real AST check required | 6.42/11/12 |
| Historical version/count/link discrepancies | path inventory recomputed; verify IDs, link targets, source truth and risk trace in 6.42; no silent old doc edits | 6.42 |
| Asset names, Config defaults/graphics/audio values, CI and plugin manifests | only explicit paths in tree; actual assets and further concrete config leaves when needed, no invented scaffolds | 8/9/10/11/14 |

## 9. Implementation ordering and scope

| Stage | What changes |
| --- | --- |
| 7 | external networking model and protocol, no Game source dependency |
| 8 | feasibility prototypes and evidence, conditional technology/physics/state/performance gates |
| 9 | actual root package/config, required minimal app entry and checks; install and compatibility verified |
| 10 | actual thematic docs, AGENTS, skills and optional verified AI integration |
| 11 | owner modules incrementally, tests alongside actual behavior, no empty skeleton requirement |
| 12/13 | integration/verification and risk evidence per project plan |
| 14/15 | actual CI/static deployment/release as authorized |

No implementation or tooling creation in 6.41. Stage6 remaining 6.42 audit, including complete decision/risk/requirements trace and final architecture handoff. Existing docs preserved. 

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-TREER01 | Consolidated paths omit previously designed source or duplicate canonical file | Critical | 6.42 |
| ARCH-TREER02 | Candidate tree mistaken for implemented repository | Critical | 9/10/11 |
| ARCH-TREER03 | Public boundary weakened by deep export/alias or type import | Critical | 11/12 |
| ARCH-TREER04 | Grouped DAG mistaken for actual whole file graph evidence | Critical | 6.42/12 |
| ARCH-TREER05 | Domain peer cycles introduced by data flow mistaken as imports | Critical | 11/12 |
| ARCH-TREER06 | Character and Damage maintain duplicate authoritative condition | Critical | 6.42/11 |
| ARCH-TREER07 | Limited Game capability expanded without complete closure | Critical | 7/8/11 |
| ARCH-TREER08 | P5b or boundary validation/commit lost in file consolidation | Critical | 6.42/11 |
| ARCH-TREER09 | App setup imports Presentation/Engine or store mutates Game | Critical | 11/12 |
| ARCH-TREER10 | Stage9 creates all future scaffolds or network prematurely | Critical | 9 |
| ARCH-TREER11 | SDK/asset/tool paths assumed available before validation | High | 8/9/11 |
| ARCH-TREER12 | Unspecified config values/asset names inferred as fixed paths | High | 11 |
| ARCH-TREER13 | Historical link/count/ID discrepancies remain unaudited | High | 6.42 |
| ARCH-TREER14 | CI/plugin/provider files introduced without verified need | High | 10/14 |
| ARCH-TREER15 | Blind native/server/package architecture copied despite RP boundaries | High | 6.42/11 |

15 open records, 10 critical, 5 high. Overlap prior risks possible.

## 11. Result

11 decisions ARCH-TREE01–11; complete named path inventory, source trace, canonical owner/contract index, duplicate register and four grouped DAG checks. 1322 unique named paths including 122 factual baseline blobs, two stage6 records, 1198 future candidates. 11 conditional groups without concrete named leaves. No source, config, tests, packages, assets, skills, CI or Blind modifications. Exact file-level import graph, full cross-decision/critical risk audit, source link checks and runtime evidence not complete. Next 6.42 Architecture Review.
