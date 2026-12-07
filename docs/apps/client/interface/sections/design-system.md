# Design system and UI ownership

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client Shared UI, App feature UX and Art Direction for visual rules (ARCH-UI01–20; UX-DS01–16). Unified Experimental Industrial style, functional cues over decoration, clear build/test/use/break/improve feedback. Use actual UX flows 4.1–4.18, not a second gameplay specification.

## Palette and type

| Primitive | Value |
| --- | --- |
| Graphite | #20262E |
| Gunmetal | #414C58 |
| Steel | #84919E |
| Light Alloy | #DCE2E7 |
| Industrial White | #F0F2F4 |
| Rubber Black | #171B20 |
| Industrial Amber | #E5AD57 |
| Anomaly Violet | #A78BFA |

Primitive palette→semantic roles/status/surface/functional marks. Protect functional markings from cosmetic coloring; redundant text/icon/shape cues, not color alone. Angular industrial surfaces, restrained depth/effects, readable numeric data. Inter4.1 variable WOFF2 Latin/Cyrillic candidate with OFL notices and fallback; nominal display28–32, section18–24, body/data14–16, supporting12–14 CSS px candidates, not min accessibility guarantee. Tabular nums/monospace where useful; flexible spacing/layout and text expansion.

## Shared dependency levels and controls

Six directories/five levels: atoms/effects independent leaves; elements→atoms; interaction→atoms/effects/elements; ui→lower/ui; widgets→lower/widgets. Same-layer ui/widgets only acyclic. Type/reexports count. Shared no features/stores/domain/Match/Game/router/view/layout; generic props/slots/events and contracts, no mechanics. Native HTML simple controls, Reka UI2.12.0 candidate justified complex accessible adapters; @lucide/vue1.88.0 candidate named icons, trusted own SVG, no raw user SVG. Actual dependencies not installed. Component names AppBlock/Flex/Grid/Position only real reuse; AppButton/Switch/Checkbox/Input/Select/Tabs/Progress/StatusBlock candidates, dialog/popover/tooltip/menu/slider owner one semantic keyboard/focus behavior. Generic WidgetList/SearchPicker/DataTable/Steps with stable keys/slots/status; HUD/catalog/inventory/diagnostic/Blueprint specific Feature, not Shared. No scaffolding unused components.

DOM HUD/panels; world markers Presentation. Show actual available status, pending vs accepted vs committed, unavailable distinct from zero, selection and validation advisory; no hidden scope. Progressive data detail, functional action/feedback states, no fake progress or automatic outcome. Visual transitions simple bounded and optional, actual effect from committed facts, reduced motion retains meaning; no reliance on animation end for operation. Contrast actual composited HUD, responsive reflow and localization; see [accessibility](accessibility.md) and [localization](localization.md). No screenshot or UI asset generated/approved by this consolidation.

## Source trace

- [6.36 ARCH-UI01–20](../../../../stages/06-architecture/36-shared-ui-and-design-system.md)
- [4.16 UX-DS01–16](../../../../stages/04-ui-ux/16-ui-design-system.md)
- [4.18 UX review](../../../../stages/04-ui-ux/18-ui-ux-review.md)
- [3.3 AD-CP palette](../../../../stages/03-art-direction/03-color-palette.md)
- [3.16 Art Direction review](../../../../stages/03-art-direction/16-art-direction-review.md)
- [CSS policy](../../code/rules/cssStyle.md)
- [Component contract](../../code/rules/componentProps.md)
- [World presentation](../../architecture/sections/presentation-flow.md)
