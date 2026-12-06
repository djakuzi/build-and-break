# 6.36 — Shared UI & Design System

**Проект:** Rivet Paradox.  
**Блок:** Client Application Architecture, 4/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Modules](03-module-and-dependency-architecture.md), [Input](29-input-and-action-architecture.md), [Renderer](30-renderer-and-presentation.md), [Media](31-assets-resources-and-audio.md), [App layers](34-application-layers-and-domain.md), [Features](35-features-and-application-stores.md), [ADD Palette](../03-art-direction/03-color-palette.md), [UX Design System](../04-ui-ux/16-ui-design-system.md), [UX Accessibility](../04-ui-ux/17-accessibility-and-localization.md), [UI stack](../05-tech-stack/11-ui-and-styling.md), [Localization](../05-tech-stack/18-localization-and-accessibility.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected shared tree and actual sources:

| Reference | Observed | Adaptation |
| --- | --- | --- |
| [styles/index.css](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/styles/index.css) | ordered CSS imports core/tokens/utilities | preserve organization, explicit cascade |
| [color.contract.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/styles/contracts/color.contract.ts), base.ts, control.preset.ts | generated token names/resolver, permissive CSS values, small/middle/big presets | finite contracts and drift check; no generator baseline |
| [scale.css](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/styles/tokens/scale.css), layer.css | viewport-based font scale and z-index tokens | relative user scale, preserve layer-role concept |
| [AppButton.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/components/ui/button/AppButton.vue) | typed props, variants/preset, custom Input release click | native semantic activation, no duplicate |
| [AppModal.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/components/interaction/overlay/AppModal.vue) | own Input trap, backdrop, focus/scroll state | Reka owns supported behavior |
| [useInputLayer.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/composables/input/useInputLayer.ts) | watch mounted root, cleanup layer, singleton Input | retain lifecycle pattern, injected owner capability |
| [locale.registry.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/locale/locale.registry.ts) | en/ru static bootstrap strings | bundled fallback and unified Vue I18n catalogs |

Blind actual tree has six component groups, many animation/custom cursor/mobile-oriented primitives. Preserve its structure, not every implementation. 5.11/18 selected Reka/native controls, CSS, Vue I18n and Inter candidates; no new version selection or compatibility proof here.

## 2. Invariants

Shared is generic and independent of all App business layers and Game/Match/Presentation. CSS values are presentation only. One owner per activation/focus/scroll/portal behavior. Locale, scale and comfort do not change simulation rules. No hidden game facts or fake success. No runtime source changes.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-UI01 | Component hierarchy |
| ARCH-UI02 | Technology boundary |
| ARCH-UI03 | Palette and semantic roles |
| ARCH-UI04 | CSS cascade and root scope |
| ARCH-UI05 | Contracts and presets |
| ARCH-UI06 | Typography, spacing and scale |
| ARCH-UI07 | Component contracts |
| ARCH-UI08 | Atoms, effects and elements |
| ARCH-UI09 | Interaction and Reka integration |
| ARCH-UI10 | Overlay and Input coordination |
| ARCH-UI11 | Controls and form drafts |
| ARCH-UI12 | Widgets and data presentation |
| ARCH-UI13 | HUD and world separation |
| ARCH-UI14 | Generic composables |
| ARCH-UI15 | Icons, fonts and accessibility labels |
| ARCH-UI16 | Localization ownership |
| ARCH-UI17 | Formatting and strict numeric fields |
| ARCH-UI18 | Accessibility and comfort |
| ARCH-UI19 | Performance and test boundary |
| ARCH-UI20 | File layout and handoff |

### 6.36.1. Component hierarchy (ARCH-UI01)

Alternatives: Replace Blind with a monolithic component library or copy all components.

**Принято:** Preserve six directories, five dependency levels: atoms/effects are independent leaves, elements→atoms, interaction→atoms/effects/elements, ui→lower/ui, widgets→lower/widgets. Same-layer imports only ui/widgets and acyclic. Type imports/reexports count. Shared has no Domain/Store/Feature/Router/Match/Game dependencies. Core generic capabilities, Config and Assets only. Reuse component names where responsibility matches; no automatic copy of liquid fills, custom cursor, mobile bottom sheet or hold-to-confirm behavior.

Основания: ARCH-MD13; ARCH-APP16; Blind shared tree.

### 6.36.2. Technology boundary (ARCH-UI02)

Alternatives: Custom control engine everywhere; Tailwind or additional framework.

**Принято:** Preserve standard CSS, Vue SFC scoped styles, native HTML for simple controls, Reka UI for justified complex primitives. Candidate pins reka-ui@2.12.0, @lucide/vue@1.88.0 from 5.11; not verified/installed here. Reka imports confined to actual generic adapters, no mandatory wrapping every export; feature-specific composition remains in Feature. No second design framework or chart library. Native disabled/form semantics and keyboard behavior not overridden by custom Input.

Основания: 5.11; ARCH-INPUT13; UX-DS09/10.

### 6.36.3. Palette and semantic roles (ARCH-UI03)

Alternatives: Copy Blind red/white theme; inline raw colors everywhere.

**Принято:** Preserve ADD 3.3 Experimental Industrial palette exactly: Graphite #20262E, Gunmetal #414C58, Steel #84919E, Light Alloy #DCE2E7, Industrial White #F0F2F4, Rubber Black #171B20, Industrial Amber #E5AD57, Anomaly Violet #A78BFA. Primitive palette→semantic roles→optional local component tokens. Surface/text/action/border/focus/status independently named; functional category color separate from actual state, selection and focus. Dark baseline, no mandatory light theme. Actual contrast pairs and HUD compositing validated later; do not assume Steel small text or white on Amber passes. Use labels/icons/shapes alongside color.

Основания: ADD 3.3; UX-DS02/03/13; 5.11/5.18.

### 6.36.4. CSS cascade and root scope (ARCH-UI04)

Alternatives: Uncontrolled global styles or CSS preprocessors.

**Принято:** Preserve Blind styles/index.css, core/tokens/contracts/presets/utilities/helpers. Candidate explicit normal layer order reset, tokens, base, utilities, components, overrides; document that unlayered normal styles outrank layered normal rules and important order differs. Put own SFC rules in intended layer or explicitly document unlayered component policy; third-party CSS only when required and verified order. Base CSS custom properties rooted at document or explicit app scope covering portal root. Scoped styles not Shadow DOM; restrict deep/global and specificity. No arbitrary CSS strings from user/Blueprint data. CSS root loaded once by bootstrap.

Основания: 5.11; Blind styles/index.css.

### 6.36.5. Contracts and presets (ARCH-UI05)

Alternatives: Copy permissive string & {} tokens and generator; duplicate values in TS.

**Принято:** CSS custom properties authoritative for values. TS contract leaf exports finite token names, typed role-specific value and resolver to var(--app-...). Props accept semantic token or narrowly validated numeric values where justified, no untrusted raw CSS; internal trusted escape only explicit. Presets map small/middle/big and density to token keys (retain Blind names), not duplicate physical color/spacing values. Blind generates contracts from CSS; choose small handwritten contracts plus test of token existence and drift, no new generator until scale warrants. Contract types pure, no component imports. Do not equate palette/semantic/functional roles.

Основания: Blind color.contract.ts/base.ts/control.preset.ts; 5.11; ARCH-CO.

### 6.36.6. Typography, spacing and scale (ARCH-UI06)

Alternatives: Viewport min(vw,dvh) controls root font as Blind; fixed px everything.

**Принято:** Inter 4.1 variable WOFF2 candidate local Latin/Cyrillic, OFL-1.1 notices, system fallback, tabular nums and ui-monospace as needed. Preserve UX sizes display 28–32, section 18–24, body/data 14–16, supporting 12–14 CSS px at nominal scale, not accessibility minimum. Spacing 4/8/12/16/24/32px reference, radius 4–8px. rem/em and unitless line height; root default 100% user/browser basis, app scale 100/125/150% candidate applied once via relative root/theme contract, no viewport-shrinking font formula or double multiplier. Browser zoom remains supported. Grid/Flex minmax/min-width/overflow and wrapping, no mobile platform or docking manager. Critical controls reachable at scale; test 200% zoom and narrow reflow ordinary UI.

Основания: Blind scale.css; UX-DS04–06; UX-AL04; 5.18.

### 6.36.7. Component contracts (ARCH-UI07)

Alternatives: Universal props interface with all CSS or global Input event as click.

**Принято:** Typed minimal PropsAppName, emits and slots, native attributes forwarded to actual semantic control, explicit inheritAttrs when multiple roots/wrappers, no unintended event duplicate. Controlled value + update:modelValue or explicit apply/activate event, never mutate prop. Stable IDs via appropriate Vue facility, accessible label/description/error linkage. Distinguish visual variant, size, disabled, pending, selected, focused, invalid and status. Pending behavior explicit, preserve focus when appropriate, no default repeat/retry. No Game DTO in shared; render domain labels/data passed by Feature. Native click MouseEvent or semantic activate as appropriate, not Blind iInputTargetEvent for standard button.

Основания: Blind AppButton.vue; ARCH-INPUT13; 5.11.

### 6.36.8. Atoms, effects and elements (ARCH-UI08)

Alternatives: Make every HTML tag a component; effects trigger business.

**Принято:** Reuse AppBlock/AppFlex/AppGrid/AppPosition where actual layout policy reused, angular frame only if design need. Effects limited fade/scale transition and optional bounded attention; no repeated expensive liquid fill or permanent pulsing baseline. Elements AppText/AppTitle/AppIcon/AppImage/AppCard/AppDistributedRow expose semantic rendering (heading level independent of visual size). Effects have no control activation or business meaning, reduced motion path immediate and information retained. No imports among leaf component siblings per matrix; share pure types/styles only. No required component for every token or DOM tag.

Основания: Blind tree; ARCH-MD13; UX-DS14.

### 6.36.9. Interaction and Reka integration (ARCH-UI09)

Alternatives: Copy Blind custom modal trap and native slider plus custom keyboard.

**Принято:** AppModal/AppAlertDialog/Popover/Tooltip/ContextMenu/Slider adapters use Reka only where needed; Tabs/Select/Combobox/ScrollArea actual usage decides. Each complex control has one owner for semantics, keyboard, focus, selection and outside dismissal. Reka/HTML own supported behavior, Core Input only suppresses conflicting gameplay context and explicitly handles custom surface actions. No duplicate native click or focus trap, no global Tab/Escape preventDefault. Native control use remains accessible when no custom Input target registered. Actual Reka API/peer/portal compatibility verified stage9/11.

Основания: Blind AppModal.vue; ARCH-INPUT08/12/13; 5.11.

### 6.36.10. Overlay and Input coordination (ARCH-UI10)

Alternatives: z-index equals Input priority; global portal outside fullscreen.

**Принято:** Visual layer tokens base/world canvas/HUD/panel/popover/modal/notification/loader/blocking, relative order not absolute browser guarantee. CSS stacking context and Input context/layer priority independent. App composition owns portal root in token scope and active fullscreen element when applicable; validate actual DOM/root and nested dialogs. Modal open cancels underlying gameplay sessions and releases Pointer Lock via owner, before accepting conflicting controls; close restores eligible focus via native/Reka mechanism, no auto recapture or held-action reactivation. Input layer composable uses injected app-owned generic capability and actual root; trapFocus false when Reka owns it. Nested close order and scroll lock owner single; stale unmount closes only its own handle. Escape may be consumed by browser lock exit; never promise event arrival. No automatic Game pause.

Основания: Blind useInputLayer.ts/layer.css/AppModal.vue; ARCH-INPUT14/15; ARCH-APP09; 5.11.

### 6.36.11. Controls and form drafts (ARCH-UI11)

Alternatives: Bind inputs directly to live Game; disable all pending controls globally.

**Принято:** UI controls AppButton, AppSwitch, AppCheckbox, AppInputText, AppInputSearch, AppInputNumber, AppSegmentedControl, AppSelect, AppTabs, AppProgress and AppStatusBlock candidate; select/tabs adapter where needed, standard native fallback. Expose controlled UI values and labels/units/errors; local text draft preserves invalid intermediate, IME/caret, explicit apply where semantic operation needed. Actual and requested readouts separate, no auto clamp/coerce authoritative data. Pending and disabled separate, aria-disabled requires actual prevention. Feature maps to Game intent; shared has no semantic command API. No mandatory custom hold gesture; confirmation via generic dialog and keyboard alternative.

Основания: UX-DS08–10; UX-AL06; ARCH-FEAT06/13.

### 6.36.12. Widgets and data presentation (ARCH-UI12)

Alternatives: Shared WidgetInventory/BlueprintLibrary imports domain; chart library and virtualization now.

**Принято:** Generic WidgetList, WidgetSearchPicker, WidgetDataTable, WidgetSteps candidates receive rows/stable keys/slots/status via props. Specific HUD/catalog/inventory/diagnostics/Blueprint widgets stay 6.35 Features. Use semantic table/list/progress elements and SVG for generic small data display, units and unknown values explicit. No arbitrary sorting or treating unavailable as zero. Large lists paginated by owner; optional virtualization after evidence incl focus/scroll/selection. No graph/chart library or universal form generator. Critical UI feedback independent of notification expiry.

Основания: Blind widgets tree; UX-DS11/12; ARCH-FEAT19.

### 6.36.13. HUD and world separation (ARCH-UI13)

Alternatives: Render all interface in Three canvas; use pointer-events none as focus control.

**Принято:** DOM Vue HUD and panels, Three world-space marker ownership Presentation per 6.30, no Shared import of renderer. Noninteractive HUD pointer-events:none with explicit interactive descendants and keyboard/focus policy, not hidden focusable controls. Canvas/DOM CSS pixel vs buffer vs world units separate. Layered surfaces maintain actual background contrast with opaque backing where needed. Generic icon/text/status components used by Feature HUD, no duplicated gameplay state. Critical cues readable beyond audio/color; no forced layout reflow every tick.

Основания: 5.11; UX-DS12; ARCH-RENDER16; ARCH-FEAT08.

### 6.36.14. Generic composables (ARCH-UI14)

Alternatives: Import singleton Input/Audio/Settings; lifecycle listeners never removed.

**Принято:** Preserve useEventListener/useResizeObserver/useControlSize/usePrefersReducedMotion/useInputLayer/useInputTarget where justified, injected narrow Core capability rather than module singleton. Observe actual mounted root, watch cleanup and onScopeDispose/unmount, idempotent remove, stale callbacks guarded. Generic useAudio optional UI feedback takes supplied asset key/port, no concrete game sound lookup or duplicate AudioContext. No useConnectionTypeOptions in Shared; owner session feature. System matchMedia observed with cleanup, preference applied by feature/setup. No store imports or arbitrary global app context. Pure helpers no Vue dependencies where used by stores/domain.

Основания: Blind shared composables; ARCH-CORE06/08; ARCH-MEDIA12; ARCH-APP16.

### 6.36.15. Icons, fonts and accessibility labels (ARCH-UI15)

Alternatives: Import entire icon namespace; use icon title instead of button label.

**Принято:** Named @lucide/vue imports within actual components/feature; AppIcon generic supplied asset/symbol, trusted own SVG via Assets, no raw SVG markup from users. Decorative icon aria-hidden, actionable icon-only control accessible localized name at control, tooltip not sole label. Consistent currentColor/stroke/size where applicable; functional ports/markings authored separate. Local Inter/font fallback and required glyph coverage incl Cyrillic/Ё/×/−/±/°/units, license notices per 5.15/18. No font download or generated asset this stage.

Основания: 5.11/5.18; ARCH-MEDIA11; UX-DS07.

### 6.36.16. Localization ownership (ARCH-UI16)

Alternatives: Shared imports Language Store; copy static two separate dictionaries; translate Game state.

**Принято:** Preserve vue-i18n@11.4.25 candidate, composition mode legacy:false. Config/localization supplies supported locale IDs and fallback policy, Assets/locales trusted build-time JSON catalogs (en baseline, ru candidate pending Roadmap completeness), Shared/locale neutral locale types/formatters and safe generic keys, feature/locale and setup apply effective preference/i18n through injected capability; one Settings desired locale. No concrete Feature imports from Shared. Bundled small catalogs baseline, fallback available during startup; missing/extra/duplicate keys and placeholder/plural parity checks. Localized text in App, Game stable codes/data unchanged. No translation of names, IDs, invite codes, Blueprint format. Precompile plugin optional verification, CSP gate; no v-html/user templates. Runtime i18n readiness failure leaves valid effective locale, no Game/session recreation.

Основания: 5.18; ARCH-FEAT15; Blind locale.registry.ts.

### 6.36.17. Formatting and strict numeric fields (ARCH-UI17)

Alternatives: Intl formats and parses; silently replace commas with periods.

**Принято:** Use Intl.NumberFormat/DateTimeFormat and Vue I18n plurals with explicit Russian one/few/many verification, technical units supplied localized labels, canonical numbers/SI untouched. Percent fraction policy explicit; logical durations from ticks, metadata timestamp timezone local display labeled as needed. Candidate strict editor grammar: optional sign per field, decimal digits with optional locale decimal separator and fraction, no grouping, whitespace around value trimmed, no mixed separators or exponent baseline; explicit field opt-in exponent later. en 1500.5, ru 1500,5 accepted; en 1,500.5 and ru grouped 1 500,5 rejected in editing despite formatted readout allowed. Derive separator supported locale, reject incomplete draft on apply, finite/range/precision checks no silent rounding/clamp; preserve text while typing/IME. Freeze draft parsing locale during edit or explicitly revalidate/convert on locale change; never reinterpret 1,5 as 15. Game revalidates canonical number.

Основания: 5.18; UX-AL14/15; ARCH-FEAT13.

### 6.36.18. Accessibility and comfort (ARCH-UI18)

Alternatives: Claim WCAG compliance from Reka; full keyboard equivalent for all 3D.

**Принято:** WCAG 2.2 A/AA engineering reference for ordinary web UI, WAI APG pattern reference; no conformance claim. Contrast candidates 4.5:1 normal, 3:1 large and essential nontext subject to criteria; check actual composited HUD. Native labels, landmarks, headings, logical DOM order, focus-visible/not obscured, keyboard alternative for screen drag, target size 24×24 CSS px or applicable exceptions, prefer larger. 200% text/zoom, reflow 320 CSS px ordinary UI (not mobile promise or all 3D), long translations +30–50%, text spacing, reduced motion and forced-colors. Distinct states by noncolor cues; meaningful role=status/polite and urgent alert only, rate-limit diagnostics. System preference plus explicit local comfort override via Settings, CSS and Presentation receive effective value; no gameplay rule changes. Avoid intentional repeated flashes, evaluate combined effects per 5.18. No guarantee medical safety or full 3D assistive equivalent.

Основания: UX-AL01–16; 5.18; ARCH-INPUT13.

### 6.36.19. Performance and test boundary (ARCH-UI19)

Alternatives: Storybook/visual regression infrastructure mandatory now; every CSS animation cheap.

**Принято:** Prefer simple CSS transitions/Vue Transition, bounded durations and no action confirmation dependent on animation completion. Avoid unnecessary blur/filter/backdrop and continuous effect loops. Measure DOM style/layout/paint, input latency, allocations and bundle with W1/W2/W3; no claimed FPS. Verify actual browser focus, portals, fullscreen/lock, native form, reduced motion, scale, translations, font glyphs, contrast and axe candidates (manual checks also). No Storybook/Histoire or runtime dependency additions now. Planned tests stage 6.39/8/9/11/13. Exact token values beyond approved palette/scales, components and Reka APIs unverified.

Основания: 5.11/5.18/5.21; ARCH-RENDER21.

### 6.36.20. File layout and handoff (ARCH-UI20)

Alternatives: Copy all Blind paths and generate unused placeholders.

**Принято:** Candidate tree preserves Blind role directories and App component naming, combines small pure contracts when useful, no generator or unused native/mobile/animation scaffolds. Actual Shared dependency DAG matches ARCH-MD13; style/contracts/helpers independent of component imports. Locale catalogs under Assets, Config supported locale/scale values, Settings persistence existing. Generic components emit data, not business operations; no Feature/Store/Domain dependencies. Final naming 6.38, full path reconciliation 6.41. No CSS/SFC/translation/font/asset/code/config/package changes. Next 6.37 Application Lifecycle & Setup.

Основания: ARCH-MD13; ARCH-APP16; ARCH-FEAT20.

## 4. Projected file organization

Paths relative to apps/client/src/app/shared/; slash notation groups nested directories, not new top-level component layers.

```text
components/atoms/
  ├── block/AppBlock.vue
  ├── block/AppFlex.vue
  ├── block/AppGrid.vue
  └── layer/AppPosition.vue
components/effects/
  ├── transition/AppFadeTransition.vue
  └── transition/AppScaleTransition.vue
components/elements/
  ├── card/AppCard.vue
  ├── media/AppIcon.vue
  ├── media/AppImage.vue
  ├── row/AppDistributedRow.vue
  ├── typography/AppText.vue
  └── typography/AppTitle.vue
components/interaction/
  ├── overlay/AppModal.vue
  ├── overlay/AppAlertDialog.vue
  ├── overlay/AppPopover.vue
  ├── overlay/AppTooltip.vue
  ├── overlay/AppContextMenu.vue
  └── slider/AppSlider.vue
components/ui/
  ├── button/AppButton.vue
  ├── control/AppSwitch.vue
  ├── control/AppCheckbox.vue
  ├── control/AppSegmentedControl.vue
  ├── control/AppSelect.vue
  ├── control/AppTabs.vue
  ├── input/AppInputText.vue
  ├── input/AppInputSearch.vue
  ├── input/AppInputNumber.vue
  ├── status/AppStatusBlock.vue
  ├── loader/AppProgress.vue
  └── info/AppInfoRow.vue
components/widgets/
  ├── list/WidgetList.vue
  ├── picker/WidgetSearchPicker.vue
  ├── table/WidgetDataTable.vue
  └── steps/WidgetSteps.vue
styles/
  ├── index.css
  ├── core/fonts.css
  ├── core/reset.css
  ├── core/base.css
  ├── core/root.css
  ├── tokens/colors.css
  ├── tokens/spacing.css
  ├── tokens/typography.css
  ├── tokens/radius.css
  ├── tokens/borders.css
  ├── tokens/layer.css
  ├── tokens/motion.css
  ├── tokens/scale.css
  ├── contracts/base.ts
  ├── contracts/color.contract.ts
  ├── contracts/space.contract.ts
  ├── contracts/fontSize.contract.ts
  ├── contracts/fontWeight.contract.ts
  ├── contracts/radius.contract.ts
  ├── contracts/border.contract.ts
  ├── contracts/layer.contract.ts
  ├── contracts/appScale.contract.ts
  ├── presets/control.preset.ts
  ├── helpers/resolveSurface.helper.ts
  ├── utilities/focus-reveal.css
  ├── utilities/interactive.css
  └── utilities/selectable.css
types/props/
  ├── dimensions.props.ts
  ├── spacing.props.ts
  ├── surface.props.ts
  ├── accessibility.props.ts
  └── interaction.props.ts
composables/
  ├── dom/useEventListener.ts
  ├── dom/useResizeObserver.ts
  ├── style/useControlSize.ts
  ├── system/usePrefersReducedMotion.ts
  ├── input/useInputLayer.ts
  ├── input/useInputTarget.ts
  └── audio/useAudio.ts
locale/
  ├── locale.types.ts
  ├── formatNumber.ts
  ├── formatDuration.ts
  ├── formatTimestamp.ts
  ├── parseLocalizedNumber.ts
  └── resolveLocale.ts
```

Outside Shared, candidate additions:
```text
apps/client/src/
├── config/localization/
│   ├── supportedLocales.const.ts
│   └── localePolicy.ts
├── assets/locales/
│   ├── en/
│   │   ├── common.json
│   │   └── gameplay.json
│   └── ru/                      # candidate second locale, Roadmap scope
│       ├── common.json
│       └── gameplay.json
└── app/features/locale/        # existing 6.35 paths, no duplication
```

81 candidate TS/CSS/Vue file paths, including 2 Config TS; 4 candidate locale JSON files separately. 31 TS, 16 CSS, 34 Vue SFC. No placeholders created; exact catalog segmentation follows real messages/roadmap. Prior 6.34 overlay/providers and 6.35 feature widgets remain their owners; AppModal is generic primitive, WidgetConfirm is overlay composition, ProviderDialog orchestrates scoped completion. No extra shared gameplay widget or Settings store. Font/model/icon files already planned 6.31, not counted. Actual final merged tree 6.41.

## 5. Component dependency matrix

| From / To | atoms | effects | elements | interaction | ui | widgets |
| --- | --- | --- | --- | --- | --- | --- |
| atoms | no | no | no | no | no | no |
| effects | no | no | no | no | no | no |
| elements | yes | no | no | no | no | no |
| interaction | yes | yes | yes | no | no | no |
| ui | yes | yes | yes | yes | acyclic | no |
| widgets | yes | yes | yes | yes | yes | acyclic |

Same-component internal files allowed; sibling imports only ui/widgets acyclic. Pure styles/contracts/types/helpers allowed, no hidden component import in composable or barrel. Reka and Lucide are external implementation dependencies, not layers. Group graph (same-layer acyclic edges excluded) is DAG; actual file/type graph 6.41/39. No Shared→store/domain/feature/overlay/route/Match/Game.

## 6. Design tokens and CSS

| Primitive | Value | Candidate role |
| --- | --- | --- |
| Graphite | #20262E | base surface |
| Gunmetal | #414C58 | raised surface |
| Steel | #84919E | muted border |
| Light Alloy | #DCE2E7 | primary text candidate |
| Industrial White | #F0F2F4 | high contrast text |
| Rubber Black | #171B20 | dark background/on-accent candidate |
| Industrial Amber | #E5AD57 | primary engineering accent |
| Anomaly Violet | #A78BFA | anomaly family |

ADD status colors Operational #4ADE80, Inactive #64748B, Warning #FBBF24, Critical #F87171, Selected #38BDF8, Anomaly Active #C084FC remain distinct from category colors. Do not redefine them as UI disabled/focus/error without explicit semantic mapping. CSS role example (illustrative, not final stylesheet):

```css
:root {
  --app-palette-graphite: #20262E;
  --app-palette-amber: #E5AD57;
  --app-color-surface-primary: var(--app-palette-graphite);
  --app-color-action-primary: var(--app-palette-amber);
}
```

Contracts map allowed names to CSS custom properties, presets use token names, no duplicate TS numeric values. Drift test checks referenced token exists, not automatically proof of computed contrast. No generator. Explicit cascade order reset/tokens/base/utilities/components/overrides; define all own styles consistently, unlayered normal rules outrank layered ones. CSS variables cover actual portal root. Component-specific variables local and typed, no arbitrary imported CSS. Baseline dark, no automatic light mode commitment. Typography candidate sizes display 28–32/section 18–24/body-data 14–16/supporting 12–14 CSS px at nominal scale; spacing 4/8/12/16/24/32, radius 4–8. User scale 100/125/150 relative to browser default, not viewport-min sizing. Do not scale twice via inherited root plus component multiplier. Zoom and long translations tested.

## 7. Control and overlay behavior

| Component class | Behavior owner |
| --- | --- |
| Button/text input/checkbox | native HTML |
| Complex modal/menu/tabs/slider/select | chosen Reka primitive |
| Custom world/editor gesture | Core Input + explicit feature/Match bridge |
| Generic overlay composition | Overlay/Provider |
| Game effects and rules | Game via Match, never Shared |

AppButton uses semantic button type (button by default, submit explicitly), accessible name and disabled behavior, controlled props and one activation emission. No global custom Input subscription for normal clicks. AppInputNumber retains text draft, strict parser, unit/error, emits validated number on explicit apply. No direct v-model into authoritative Game state. Modal owner registers input layer to suppress conflicting gameplay, Reka handles focus trap/restore and scroll lock; don't run two traps. Visual z-index distinct from Input priority. Actual portal root in theme/fullscreen scope, verify nested dialogs and focus not obscured. On open release lock/neutralize conflicting local intent through proper owner; close requires fresh user activation for lock. Escape browser priority, no global pause. Generic composables inject narrow capabilities and remove exact listener/layer on scope disposal; no module singleton. Screen HUD DOM, world markers Presentation. No gameplay-specific shared components.

## 8. Locale and numeric contract

Candidate en base/fallback, ru second locale subject to Roadmap coverage. One language preference in settings store, actual effective locale via setup/locale feature, locale registry config, assets trusted JSON. Shared formatters accept locale explicitly or generic injected i18n context, no store import. Vue I18n composition mode, fallback available at bootstrap, bundle small catalogs initially. Update document lang and Reka locale labels only after ready; actual API verification stage9. No translation of stable codes/IDs, user names or invites. Check plural categories, parameter parity, no user-as-template or raw HTML.

| Read display | Editable draft (candidate) |
| --- | --- |
| en: 1,500.5 | 1500.5 |
| ru: 1 500,5 | 1500,5 |

Strict ungrouped numeric grammar: optional sign per field, decimal digits, at most one locale decimal separator and fractional digits; trim outer whitespace, no grouping/mixed separator/exponent baseline. Preserve incomplete input while editing, reject at apply, check finite/range/precision. No silently removing separators or coercing. Field-specific integer/unsigned policy. Freeze editing locale until apply/cancel or explicitly revalidate on locale change. Intl formatting not parsing. Game gets canonical number and validates again. Unknown separate from zero; tick duration not wall timestamp. SI labels and percent fraction convention explicit. Inter 4.1 local WOFF2 candidate, fallback/glyph/licenses required, no font downloaded.

## 9. Verification gates

| Planned check | Expected |
| --- | --- |
| Static layer/type/SFC fixtures | ARCH-MD13, no Shared business dependencies |
| Token drift/cascade/portal root | actual semantic tokens applied |
| Native button/forms + Input | one activation, accessible labels |
| Dialog/menu/focus/scroll/lock/fullscreen | one owner, valid root and fresh recapture |
| Scale 100/125/150 and browser zoom 200% | critical controls reachable |
| Actual HUD contrast and noncolor indicators | readable cues over plausible backgrounds |
| Keyboard/drag alternative, target size/focus order | ordinary screen UI usable |
| Reduced motion/forced colors/combined flashes | essential cues retained |
| en/ru long strings, plural/placeholder/glyphs | valid fallback, unchanged Game |
| Localized decimal parser, IME and locale switch | no ambiguous coercion |
| Scoped composable mount/unmount | no duplicate/stale listeners |
| W1/W2/W3 UI cost and bundle | measured not assumed |

WCAG 2.2 A/AA criteria reference, not conformance claim; axe and manual browser/assistive technology checks per 5.18. 4.5:1 normal text, 3:1 large/essential nontext as applicable; 24 CSS px targets or valid exceptions; 320 CSS px reflow for ordinary UI, 3D exceptions assessed separately. No mobile/full nonvisual 3D guarantee. Actual CSS/contrast, Reka API, locale parser, font and browser behavior untested. 6.37 setup, 6.38 style, 6.39/41/42 final verification; stages 8/9/11/13/15 real evidence.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-UIR01 | Shared imports feature/domain/store or Game | Critical | 6.41/12 |
| ARCH-UIR02 | Component type/reexport introduces forbidden cycle | Critical | 6.41/12 |
| ARCH-UIR03 | Native/Reka and Input both activate control | Critical | 11 |
| ARCH-UIR04 | Duplicate modal trap/scroll lock or inaccessible close | Critical | 11 |
| ARCH-UIR05 | Portal outside active theme/fullscreen/input scope | Critical | 11 |
| ARCH-UIR06 | Dialog closes and silently reactivates gameplay/lock | Critical | 11 |
| ARCH-UIR07 | Disabled/pending state allows unintended operation | Critical | 11 |
| ARCH-UIR08 | Shared input mutates canonical gameplay value | Critical | 11 |
| ARCH-UIR09 | Color-only or insufficient HUD cue hides essential information | Critical | 11/13 |
| ARCH-UIR10 | Locale parser silently changes numeric meaning | Critical | 11 |
| ARCH-UIR11 | Locale switch changes Game state or reinterprets draft | Critical | 11 |
| ARCH-UIR12 | User string interpreted as HTML/CSS/template | Critical | 11 |
| ARCH-UIR13 | Late composable callback retains obsolete layer | Critical | 11 |
| ARCH-UIR14 | Required feedback lost when reduced motion/audio muted | Critical | 11 |
| ARCH-UIR15 | Actual Reka/Lucide/i18n integration or CSP unverified | Critical | 9/11 |
| ARCH-UIR16 | Token contract drift or incorrect cascade | High | 11 |
| ARCH-UIR17 | Viewport scale/long text clips controls | High | 11/13 |
| ARCH-UIR18 | Translation/plural/font glyph coverage incomplete | High | 8/11 |
| ARCH-UIR19 | UI animation and layout cost exceed budgets | High | 13 |
| ARCH-UIR20 | Accessibility compliance overstated without audit | High | 13/15 |
| ARCH-UIR21 | Speculative UI framework or generator expands scope | High | 6.42 |
| ARCH-UIR22 | Blind implementation mistaken for verified RP behavior | High | 9/11 |

22 records, 15 critical and 7 high, all open; overlaps prior design risks possible.

## 11. Result

20 decisions ARCH-UI01–20. Independent candidates: native/Reka ownership, finite handwritten token contracts plus drift tests, relative UI scaling, curated component inventory, explicit portal/input coordination, ungrouped localized numeric editing grammar and one locale preference. Exact styling, API compatibility, locale coverage and accessibility/performance unverified. No source/CSS/SFC/config/dependency/asset/font/translation/tests or Blind changes. Next 6.37 Application Lifecycle & Setup.
