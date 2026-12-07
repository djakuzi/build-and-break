# Localization and display formatting

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** App settings/locale and Shared localization; Assets trusted catalog; Game owns language-independent semantic values (ARCH-UI16–17; UX-AL12–16).

Vue I18n11.4.25 composition legacy:false candidate, en baseline, ru candidate pending Roadmap completeness. Config supported locale IDs and fallback policy, Assets/locales trusted bundled JSON, localized display key mapping in App/Shared. Explicit user language choice and fallback, desired/effective/persisted status distinct; setup loads bounded preferences once, missing/default, corrupt/unsupported retained and safe supported locale. No network-required language load for basic Solo; no raw user markup, no translation strings in Game/Engine/public reason semantics.

Use Intl.NumberFormat/DateTimeFormat and locale-aware pluralization, verify Russian one/few/many. Units and labels localized but SI/numeric canonical values unchanged; percent fraction policy explicit, logical duration from ticks not wall clock, timestamps external metadata. Stable semantic IDs/keys not translated, no parsing localized display as canonical input without explicit validated owner policy. Missing translation fallback visible/testable, no concatenated sentences where grammar changes. Text expansion, wraps, flexible layout and consistent engineering terminology, no fixed truncation of critical status. Unknown/unavailable not default zero; scope-safe reason mapping only. Localizing UI does not alter physics, cost, ordering, identity, commands or results.

Verify actual language switching/fallback/unsupported stored locale, pluralization/numbers/long labels, semantic parity FT-A16, keyboard/accessibility, no untranslated required screen or fake language completeness. No i18n or font installed by this page.

## Source trace

- [6.36 ARCH-UI16–17](../../../../stages/06-architecture/36-shared-ui-and-design-system.md)
- [4.17 UX-AL12–16](../../../../stages/04-ui-ux/17-accessibility-and-localization.md)
- [5.18 localization stack](../../../../stages/05-tech-stack/18-localization-and-accessibility.md)
- [Preference owner](../../architecture/sections/storage-flow.md)
- [Interface typography](design-system.md)
