# 5.18 — Localization & Accessibility

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** технологии выбраны; объём локализаций и результаты проверок остаются открытыми.
**Основания:** [Plan](00-tech-stack-plan.md), [Platform](02-target-platform.md), [Mathematics](08-mathematics.md), [Frontend](10-frontend-framework.md), [UI & Styling](11-ui-and-styling.md), [State](12-state-management.md), [Input](13-input-technologies.md), [Audio](14-audio-technologies.md), [Assets](15-assets-and-resource-pipeline.md), [Storage](16-storage-and-serialization.md), [Accessibility & Localization UX](../04-ui-ux/17-accessibility-and-localization.md), [Design System](../04-ui-ux/16-ui-design-system.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Сохранить UX-AL01–16: integrated accessibility, readable UI, independent locale, настройка ввода/комфорта, значимые признаки не только цветом или звуком. Выбрать библиотеку, ресурсы, форматирование, шрифт и проверяемые ориентиры. Game не знает о языке, шрифте, браузере, доступности, UI, рендеринге или сети. English/Russian — кандидаты, не обязательство двух полных переводов. Desktop keyboard/mouse сохраняются; не расширять MVP до полной доступности пространственной игры, mobile, gamepad или всех языков. Не утверждать окончательные keys, schemas, translation coverage, API или сертификацию. Не создавать код/ассеты.

## 2. Сравнение

| Область | Выбранное направление | Альтернативы |
| --- | --- | --- |
| Localization | vue-i18n 11.4.25, MIT | i18next, own dictionaries |
| Message resources | Local JSON, trusted build resources | SFC custom blocks when justified |
| Formatting | Native Intl + localized unit labels | Dedicated formatting package not needed |
| Font | Inter 4.1 WOFF2, SIL OFL-1.1 | system-ui fallback, other OFL fonts if needed |
| Accessible primitives | Native HTML + Reka UI | Custom behavior only as needed |
| Accessibility reference | WCAG 2.2 A/AA + WAI APG | Not a conformance claim |
| Testing | axe-core candidate + manual testing | No paid platform required |

Qualitative selection, not a benchmark. Vue I18n 11.4.25 release dated 2026-12-02; v12 prereleases not selected. Inter 4.1 official distribution selected, not a claim of newest font across all distributions. Exact package compatibility and font glyph coverage need tests. No dependency installation.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-LA01 | Localization Library | Vue I18n Composition API |
| TS-LA02 | Language Scope | English and Russian candidates, explicit choice |
| TS-LA03 | Game Boundary | Stable domain semantics independent of locale |
| TS-LA04 | Resources and Security | Local JSON message catalogs and safe interpolation |
| TS-LA05 | Locale Lifecycle | Atomic presentation-only locale updates |
| TS-LA06 | Number and Unit Formatting | Intl formatting with explicit SI unit labels |
| TS-LA07 | Numeric Input | Explicit locale-aware bounded parsing |
| TS-LA08 | Pluralization and Terminology | Locale-sensitive full messages and glossary |
| TS-LA09 | Typography and Licensing | Inter 4.1 WOFF2 with system fallback |
| TS-LA10 | Accessibility Scope | Integrated accessibility with WCAG 2.2 AA reference |
| TS-LA11 | Color and Contrast | Redundant cues and measured contrast |
| TS-LA12 | Scale and Layout | Coherent scaling and reflow of screen UI |
| TS-LA13 | Semantics and Keyboard | Native HTML and Reka accessible patterns |
| TS-LA14 | Feedback and Live Regions | Accessible contextual status and restrained announcements |
| TS-LA15 | Motion and Flash Comfort | CSS and presentation-level comfort controls |
| TS-LA16 | Preferences and Input Adaptation | Local allowlisted preferences and input integration |
| TS-LA17 | Testing Technologies | axe-core candidate plus manual accessibility checks |
| TS-LA18 | Release and Scope Gate | Documented coverage and independent validation |

## 4. Решения

### 5.18.1. Localization Library (TS-LA01)

- A. Hardcoded strings.
- B. Custom dictionary engine.
- C. i18next with Vue adapter.
- D. Vue I18n Composition API.

**Принято:** D. Выбрать vue-i18n@11.4.25 (кандидат, релиз 2026-12-02, MIT); v12 alpha не использовать. createI18n с legacy:false, useI18n, t/n/d и подходящие scopes. i18next и простые словари — допустимые альтернативы, не устанавливать параллельно. Проверить exact package manifest, peer dependencies, security advisories, TS7/TS6 и Vite compatibility в 5.19/5.22/9. Не считать наличие release практическим тестом.

### 5.18.2. Language Scope (TS-LA02)

- A. English only forever.
- B. Require complete translations for many languages.
- C. Automatic language without choice.
- D. English and Russian candidates, explicit choice.

**Принято:** D. Сохранить UX-AL13: en и ru — кандидаты, не обязательство двух полных локализаций. Английский — предложенная базовая locale/fallback, русский — кандидат второй локали. Roadmap 8 определяет объём, приоритет и completeness gate. Предпочтение пользователя хранится локально по 5.16, без аккаунта и сети. navigator.languages — необязательный начальный hint; explicit choice takes precedence. BCP 47 locale tags, supported allowlist, deterministic fallback. Не обещать RTL/MVP translations других языков.

### 5.18.3. Game Boundary (TS-LA03)

- A. Game returns translated sentences.
- B. Locale-specific entity IDs.
- C. Language affects gameplay numerical values.
- D. Stable domain semantics independent of locale.

**Принято:** D. Game не импортирует vue-i18n, Intl-based formatting, font, browser или accessibility APIs. Предметные результаты содержат стабильную семантику и необходимые данные, внешняя область выбирает localized text. Точные коды и контракты — 6. Название Rivet Paradox, user names, invite codes и идентификаторы не переводить; Blueprint/Snapshot/network data не зависят от языка. Два участника с разными языками используют одинаковые правила. Не создавать переводную версию Game.

### 5.18.4. Resources and Security (TS-LA04)

- A. Remote translation API on every screen.
- B. Execute untrusted message templates.
- C. Concatenate every sentence from fragments.
- D. Local JSON message catalogs and safe interpolation.

**Принято:** D. Поставлять trusted build-time JSON catalogs по языкам и смысловым областям. Stable message keys, named parameters, complete messages, context for translators, consistent glossary. Проверять missing/extra keys, placeholders, duplicate JSON keys, plural variants. Не использовать произвольные пользовательские строки как message templates, v-html или remote executable translation. Rich text только безопасной Vue component interpolation при необходимости. Build-time precompilation via @intlify/unplugin-vue-i18n — кандидат 5.19; проверить runtime-only/AST compatibility, CSP и bundle. Не утверждать точные имена файлов/keys или устанавливать plugin сейчас.

### 5.18.5. Locale Lifecycle (TS-LA05)

- A. Reload Game on language switch.
- B. Always fetch translations remotely.
- C. Set locale before catalog available.
- D. Atomic presentation-only locale updates.

**Принято:** D. Обновлять язык интерфейса после готовности требуемого каталога; fallback locale доступна вместе с bootstrap. Для двух небольших каталогов bundled baseline; lazy loading лишь при пользе и offline readiness, guard stale async results. При ошибке загрузки оставить рабочую локаль, сообщить причину, не показывать ложный успех. Обновлять document.documentElement.lang, lang для существенных fallback fragments где применимо, Reka ConfigProvider locale/labels и dir по поддерживаемому API. В MVP LTR, logical CSS properties полезны; RTL отдельно. Locale switch не пересоздаёт Game или сетевую сессию.

### 5.18.6. Number and Unit Formatting (TS-LA06)

- A. String interpolation fixed decimal separator.
- B. Store localized numeric strings in Game.
- C. Use currency formatting for physical energy.
- D. Intl formatting with explicit SI unit labels.

**Принято:** D. Intl.NumberFormat, DateTimeFormat, pluralization via Vue I18n; Intl.PluralRules при необходимости. Показатели используют SI (5.8), context-specific precision, grouped numbers, locale decimal separators, clear units. Не все инженерные единицы доступны в Intl.NumberFormat style:unit; использовать проверенные localized labels для W, N·m, RPM и т.д. Percent formatting accepts fraction, not 0–100 unless transformed; не путать displayed rounding с actual value. Game duration from ticks, not DateTimeFormat wall date. Для timestamp metadata явно определить timezone display; не менять timestamps. Unknown/invalid отличается от 0. Не вводить unit conversion package.

### 5.18.7. Numeric Input (TS-LA07)

- A. parseFloat on every locale string.
- B. Strip all separators blindly.
- C. Accept localized strings inside Game.
- D. Explicit locale-aware bounded parsing.

**Принято:** D. Intl.NumberFormat formats, does not parse. Для технических полей предпочесть однозначный текстовый decimal input с inputmode where appropriate, явной единицей и строгим parser for supported locales. formatToParts помогает определить locale symbols; определить grouping rules, decimal separator, sign, allowed exponent and precision; ambiguous strings reject, no silent coercion. Example en 1,500.5 vs ru 1 500,5; не принимать произвольные mixed separators. Preserve draft, validate finite/range and convert to canonical number before Game; Game повторно проверяет допустимость. Не форматировать текст заново на каждый keystroke, учитывать IME/caret. Exact parser and acceptance rules — 6/11.

### 5.18.8. Pluralization and Terminology (TS-LA08)

- A. English plural suffix only.
- B. Translate stable IDs.
- C. Use automatic translation without review.
- D. Locale-sensitive full messages and glossary.

**Принято:** D. Использовать Vue I18n pluralization с проверкой русского one/few/many и decimal/zero cases; если default rule недостаточна, explicit pluralRules с Intl.PluralRules/category mapping. Не предполагать, что pipe alternatives автоматически совпадают с CLDR categories. Проверять 0,1,2,5,11,21,22,25, fractions. Сохранить distinctions Blueprint/чертёж, instance/экземпляр, snapshot/снимок, catalog/inventory, requested/allocated power. Не переводить код приглашения или имя пользователя; для технических ключей и чисел обеспечить читаемое отображение. Глоссарий и human review — 8/11; машинный перевод не доказательство полноты.

### 5.18.9. Typography and Licensing (TS-LA09)

- A. Remote Google Fonts required.
- B. Decorative display font everywhere.
- C. Ship many separate font families.
- D. Inter 4.1 WOFF2 with system fallback.

**Принято:** D. Выбрать Inter 4.1 (официальная загрузка), SIL OFL-1.1, variable sans-serif для UI. Локально поставляемые WOFF2, Latin/Cyrillic and required symbols, normal styles/weights по фактической задаче; проверить наличие glyphs (Ё/ё, №, ×, −, ±, °, SI symbols), font fallback и tabular nums. System-ui/Arial fallback, ui-monospace for appropriate diagnostics; отдельный monospace font не обязателен. font-display:swap candidate, измерить layout shift и size. Не использовать внешнее CDN. Сохранить copyright/OFL notices; Inter — Reserved Font Name, при модификации/subsetting проверить условия переименования; предпочтительно официальные готовые файлы. Не скачивать/устанавливать шрифты на этапе 5.18.

### 5.18.10. Accessibility Scope (TS-LA10)

- A. Separate accessibility mode only.
- B. Claim whole game WCAG AA.
- C. Only automated accessibility checks.
- D. Integrated accessibility with WCAG 2.2 AA reference.

**Принято:** D. WCAG 2.2 A/AA — инженерный ориентир для обычных web UI/menu/forms/HUD and overlays, WAI APG — patterns. Не объявлять conformance для отдельного выбранного набора критериев или всей игры: WCAG conformance относится к полным страницам и процессам; реальная оценка scope, exceptions and all applicable criteria нужна позже. Desktop 3D gameplay remains keyboard/mouse; полная альтернатива пространственным действиям без зрения/мыши не согласована. Не отменять доступность экранных controls ссылкой на canvas. Не утверждать медицинскую безопасность/сертификацию.

### 5.18.11. Color and Contrast (TS-LA11)

- A. Replace approved palette.
- B. Color-only state.
- C. Assume hex contrast proves HUD readability.
- D. Redundant cues and measured contrast.

**Принято:** D. Сохранить ADD palette and UX-AL02/03. Для обычного текста ориентир >=4.5:1, large text >=3:1 (18 pt regular / 14 pt bold, approximately 24 / 18.67 CSS px), essential UI component/state indicators and meaningful graphics >=3:1 against adjacent colors subject to criterion exceptions. Фокус, выбор, предупреждение, actual status различаются символом/формой/текстом. Проверять composited HUD over worst plausible backgrounds, не только static swatches. Допустим непрозрачный backdrop, semantic token adjustments without changing palette meaning. Если нужна существенная смена ADD — согласовать. Не считать color-blind simulation полной проверкой.

### 5.18.12. Scale and Layout (TS-LA12)

- A. Fixed pixels and hidden overflow.
- B. Disable browser zoom.
- C. Promise all 3D canvas reflows like text.
- D. Coherent scaling and reflow of screen UI.

**Принято:** D. CSS rem/em, unitless line-height, Grid/Flexbox, logical properties, wrapping, scroll and responsive overlays. Кандидат in-app scale 100/125/150%, дополнительно проверять browser zoom/text resize 200% without loss of content/function and reflow reference 320 CSS px width for ordinary screen content (WCAG 1.4.10, exceptions for necessary two-dimensional content). Это не mobile support requirement; 3D viewport/necessary diagrams assess separately, menus/forms still usable. Candidate target size >=24×24 CSS px or allowed spacing/other exceptions under 2.5.8, prefer larger when possible. Verify text spacing 1.4.12, long strings, pseudo-localization +30–50%, focus not obscured. In-app scale doesn't replace browser zoom.

### 5.18.13. Semantics and Keyboard (TS-LA13)

- A. Clickable divs everywhere.
- B. Role overrides native semantics.
- C. Trap focus in canvas forever.
- D. Native HTML and Reka accessible patterns.

**Принято:** D. Native buttons/links/inputs/labels/fieldset/headings and logical DOM order; Reka primitives for dialogs/tabs/menus as 5.11. ARIA only where needed, accessible names for icon buttons, decorative SVG hidden; not use role=application globally. Focus-visible, modal focus containment with accessible exit/return, no keyboard trap, Escape and pointer lock handling coordinated with 5.13. Keyboard alternatives to screen drag operations, e.g. choose item and activate move/action; do not promise alternative all 3D interactions. Test assistive tech and browser actual focus, not only generated ARIA.

### 5.18.14. Feedback and Live Regions (TS-LA14)

- A. Announce every physics tick.
- B. Only color or sound for errors.
- C. Claim success before Game result.
- D. Accessible contextual status and restrained announcements.

**Принято:** D. Use clear localized labels, errors and next steps from known facts. Pending vs accepted/rejected/unknown distinct. Native labels, aria-describedby/error semantics where appropriate; role=status or aria-live polite for meaningful updates, alert/assertive only urgent relevant messages. Aggregate/rate-limit noisy changing diagnostics; do not continuously announce velocity/energy. Critical accessible information available visually/textually when muted, without hidden-state leaks. Not invent full captions or voice chat; captions for relevant actual content when present. Distinguish unknown vs zero, no translated technical stack traces as user guidance.

### 5.18.15. Motion and Flash Comfort (TS-LA15)

- A. CSS-only reduction ignores WebGL.
- B. All camera shake mandatory.
- C. Declare safe because no strobe option.
- D. CSS and presentation-level comfort controls.

**Принято:** D. prefers-reduced-motion is initial/system preference; local override according to UX. Apply also to Three.js visual effects: camera shake, transitions, nonessential animation, intensity; actual Game physics/aim/visibility unchanged. Use WCAG 2.3.1 reference: no more than three flashes in any one-second period unless below general and red flash thresholds; assess combined rendered effects, not per effect alone. Avoid intentionally intense repetitive flashes; reduced effects path retains semantic signals. No guarantee safety for all users. Screen comfort settings independent of Game/network; actual ranges later.

### 5.18.16. Preferences and Input Adaptation (TS-LA16)

- A. Accessibility state changes rules.
- B. Save locale globally on server.
- C. Override browser shortcuts.
- D. Local allowlisted preferences and input integration.

**Принято:** D. Language, UI scale, motion/visual comfort, volume, sensitivity and remapping outside Game; persist allowed versioned values via 5.16; defaults/fallback on failure. CSS prefers-reduced-motion/forced-colors where applicable, matchMedia change handling and cleanup; canvas colors need own accessible representation, not assumed forced-colors automatically changes 3D. Native text/IME and contextual bindings per 5.13; no automatic pointer recapture or global pause. Provide actual bindings in localized hints. No additional input devices required by 5.18.

### 5.18.17. Testing Technologies (TS-LA17)

- A. Automated score equals conformance.
- B. Only visual screenshots.
- C. Paid accessibility platform required.
- D. axe-core candidate plus manual accessibility checks.

**Принято:** D. axe-core (MPL-2.0) and @axe-core/playwright adapter as dev/test candidates for 5.20, exact versions and licenses later; do not ship test code in runtime bundle. Automated DOM audits help find selected violations, cannot verify all WCAG or 3D gameplay. Manual keyboard, NVDA+Firefox/Chromium on Windows and VoiceOver+Safari on macOS candidates, browser accessibility tree, zoom, contrast over actual scenes, motion/flash assessment, localization/locale parsing. No mandatory paid service. Check fonts offline, glyphs, Reka labels, fallback messages, no hidden info or state changes. Tests not run.

### 5.18.18. Release and Scope Gate (TS-LA18)

- A. Guarantee every locale before roadmap.
- B. Treat accessibility failures as cosmetic.
- C. Implement localization now.
- D. Documented coverage and independent validation.

**Принято:** D. Roadmap defines language coverage and release gate; all required UI texts for declared supported locales reviewed, missing translations reported with usable fallback, no placeholder keys in critical flows. Keep accessibility issues and limitations explicit, resolve mandatory usability/critical information blockers; do not claim WCAG compliance without full audit. Test same Game actions/state in different locales and comfort settings; check locale changes during multiplayer and errors. 5.20/5.21 tools and budgets, 8 priorities, 11/13 implementation/audit. No code, dependency, font file, translations or infrastructure changes in 5.18.

## 5. Presentation responsibilities (not architecture)

| Data | Ownership / representation |
| --- | --- |
| Participant actions, rules, state, results | Game, stable semantics |
| User-visible error/label/help | External UI translation from known semantic data |
| Language preference | External settings, LocalStorage allowlist |
| Message catalogs | Trusted local assets, Vue I18n |
| Display values | Intl + explicit unit labels, no change to canonical values |
| Input drafts | UI parser and validation; Game receives canonical values |
| Fonts, color, scale, motion | Presentation only |
| Network/Blueprint/Snapshot | Independent stable data; no translated identifiers |

Example: requested power 1500.5 W → en: 1,500.5 W; ru: 1 500,5 Вт (actual whitespace from Intl may be nonbreaking). One canonical number; display rounding and localized parsing are separate. An operation rejected by Game stays rejected regardless of locale. English and Russian users need not have the same language setting. No user-facing final copy or Game API established.

## 6. Candidate accessibility criteria

| Criterion | Reference / project direction |
| --- | --- |
| Non-color cues | WCAG 1.4.1; status/selection/focus distinction |
| Normal / large text contrast | 1.4.3: 4.5:1 / 3:1 respectively, applicable exceptions |
| Essential non-text contrast | 1.4.11: 3:1 for relevant adjacent colors, applicable exceptions |
| Text scaling | 1.4.4: 200% without loss for applicable content |
| Reflow | 1.4.10: 320 CSS px width reference; necessary 2D content exceptions, evaluate screen controls separately |
| Text spacing | 1.4.12: no loss with specified spacing overrides |
| Keyboard / no trap | 2.1.1 / 2.1.2; screen controls, essential path-dependent exceptions assessed |
| Focus | 2.4.3 / 2.4.7 / 2.4.11; order, visible, not fully obscured |
| Drag alternative | 2.5.7 applicable screen actions; essential exceptions assessed |
| Target size | 2.5.8: 24×24 CSS px or defined exceptions |
| Flashes | 2.3.1: <=3 flashes in any one-second period or below thresholds |
| Names, errors, status | 3.3.1 / 3.3.2 / 4.1.2 / 4.1.3 |
| Language | 3.1.1 / 3.1.2; page/parts as applicable |

These are selected engineering reference criteria, not an exhaustive A/AA checklist or conformance assertion. Applicability and exceptions must be documented at actual audit, not assumed by default. Candidate in-app scale 100/125/150% and pseudo-localization expansion 30–50% are independent test proposals, not final accessibility limits. Full 3D alternative input, mobile platform and complete WCAG certification not approved. No medical safety guarantee.

## 7. Future verification

| Scenario | Expected criterion |
| --- | --- |
| Locale | Explicit selection, fallback, invalid preference, no Game restart |
| Catalogs | Keys, parameters, missing messages, safe interpolation, no runtime remote dependencies |
| Plurals | English/Russian integer and fractional cases; grammar review |
| Numbers | Format/parse across locale, grouping, ambiguous input rejected, canonical value unchanged |
| Fonts | WOFF2 local, Latin/Cyrillic and technical glyphs, fallback, license |
| Layout | 1280×720 and target profiles; long text, zoom, scale, reflow, text spacing |
| Contrast | Actual composited background, UI states, focus, non-color cues |
| Keyboard | Menus/dialogs/forms, screen drag alternative, pointer lock and focus return |
| Assistive tech | Names, roles, labels, state/error feedback, restrained announcements |
| Comfort | Reduced motion/flash settings cover DOM and WebGL; no changes to rules |
| Mute | Essential information available without audio, no additional hidden information |
| Multiplayer | Different locales and settings; identical domain semantics |
| Toolchain | Vue I18n types, stable dependency/security gate, build-time catalog compile if selected |
| Automation | axe-core rules and manual issues tracked; no conformance claim from score |

All tests planned, not run. Exact tools 5.20, budgets 5.21, release coverage 8/15, implementation and audit 11/13.

## 8. Sources

Documentary research 2026-12-06. Published documentation does not establish compatibility of actual installed packages or font files.

| ID | Source | Evidence |
| --- | --- | --- |
| LA01 | [Vue I18n release 11.4.25](https://github.com/intlify/vue-i18n/releases/tag/v11.4.25), [npm](https://www.npmjs.com/package/vue-i18n) | Version and release |
| LA02 | [Vue I18n repository](https://github.com/intlify/vue-i18n) | License and Vue integration |
| LA03 | [Composition API](https://vue-i18n.intlify.dev/guide/advanced/composition.html) | legacy:false and useI18n |
| LA04 | [Fallback](https://vue-i18n.intlify.dev/guide/essentials/fallback.html), [pluralization](https://vue-i18n.intlify.dev/guide/essentials/pluralization.html) | Locale fallback and plural forms |
| LA05 | [Optimization](https://vue-i18n.intlify.dev/guide/advanced/optimization.html) | Build-time precompile/runtime-only option |
| LA06 | [Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat), [formatToParts](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/formatToParts) | Locale formatting, parts not a parser |
| LA07 | [Inter official download](https://rsms.me/inter/download/), [repository](https://github.com/rsms/inter) | 4.1, variable font, tabular numerals |
| LA08 | [Inter OFL license](https://github.com/rsms/inter/blob/master/LICENSE.txt) | OFL-1.1, Reserved Font Name |
| LA09 | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Reference criteria, exceptions and conformance requirements |
| LA10 | [WAI APG](https://www.w3.org/WAI/ARIA/apg/) | Widget patterns and keyboard interaction |
| LA11 | [Reka ConfigProvider](https://reka-ui.com/docs/utilities/config-provider) | Direction and assistive labels |
| LA12 | [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | System motion preference |
| LA13 | [axe-core repository](https://github.com/dequelabs/axe-core) | Automated testing, MPL-2.0 |

Exact peer dependency ranges, security audit, actual font subset coverage and CSP behavior not tested. Recheck in 5.19/5.22/9. No fonts copied or third-party service configured.

## 9. Risks

| ID | Risk | Priority | Stages |
| --- | --- | --- | --- |
| TS-LAR01 | Locale-dependent Game state or rules | Critical | 6, 11, 13 |
| TS-LAR02 | Ambiguous numeric input changes engineering value | Critical | 6, 11, 13 |
| TS-LAR03 | Critical information only through color/audio or unreadable HUD | High | 11, 13 |
| TS-LAR04 | Keyboard/focus trap and pointer lock conflicts | High | 6, 11, 13 |
| TS-LAR05 | Motion/flash reduction incomplete in combined effects | High | 11, 13 |
| TS-LAR06 | Missing translations, wrong plural forms or terminology | High | 8, 11, 15 |
| TS-LAR07 | Font glyph gaps, license or layout shift | High | 5.21, 11, 15 |
| TS-LAR08 | Overflow under zoom, scale or long strings | High | 11, 13 |
| TS-LAR09 | Vue I18n/compiler/CSP compatibility and unsafe interpolation | High | 5.19, 9, 11 |
| TS-LAR10 | False conformance claim or overreliance on automation | High | 13, 15 |

Все риски открыты. No claim of WCAG compliance or universal accessibility. Do not silently relax GDD/UX; release coverage and unresolved issues documented later.

## 10. Итог

18 решений TS-LA01–TS-LA18. Vue I18n@11.4.25 candidate (MIT), local JSON catalogs, Intl, Inter 4.1 local WOFF2 (OFL-1.1), semantic HTML/Reka, WCAG 2.2 A/AA reference and manual plus axe-core candidate checks. English base/fallback and Russian second locale proposed within UX candidates, final coverage Roadmap. Library/font, formatting direction, target criteria and provisional scale profiles selected independently within delegated step. Exact translation resources, font files, compatible dependencies and tests not produced. No source code, assets, dependencies or infrastructure changed.

Этап 5: 18/22 (81,82%), 336 решений суммарно, 19 документов с планом. Следующий — 5.19 Development Toolchain после сообщения «Дальше».
