# 5.11 — UI & Styling

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** технологическое направление принято; реализация и совместимость не проверены практически.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Rendering](05-rendering-engine.md), [Frontend](10-frontend-framework.md), [Color Palette](../03-art-direction/03-color-palette.md), [ADD Review](../03-art-direction/16-art-direction-review.md), [HUD](../04-ui-ux/06-gameplay-hud.md), [Design System](../04-ui-ux/16-ui-design-system.md), [UX Review](../04-ui-ux/18-ui-ux-review.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель

Реализовать Unified Industrial Design System и Adaptive Hybrid UX на Vue 3 без передачи UI игровых правил. Выбрать styling, headless primitives, icon technology, подход к токенам, поведению, layout и HUD. Не менять утверждённую палитру, продуктовые механики и UX-семантику. Не утверждать окончательные визуальные макеты, API компонентов, структуру файлов, шрифты, i18n, state management, input layer или бюджеты. Не устанавливать зависимости.

## 2. Сравнение подходов

| Подход | Контроль визуального языка | Готовое поведение | Ограничения |
| --- | --- | --- | --- |
| Vuetify / PrimeVue styled kit | Средний, зависит от темы | Широкое | Дополнительная стилизация и дизайн-система поставщика |
| Tailwind CSS + custom components | Высокий | Не предоставляет сам по себе | Дополнительный build layer, conventions и browser requirements |
| Fully custom CSS + widgets | Максимальный | Нет | Собственная реализация сложного focus/keyboard/ARIA |
| Native CSS + Reka UI + custom Vue | Высокий | Headless primitives | Нужно корректно реализовать стили, семантику и интеграцию |

Выбран последний вариант. Сравнение качественное, не benchmark. Reka UI не гарантирует доступность всего продукта, а native CSS не гарантирует минимальный размер или лучший FPS. Tailwind, Sass, CSS-in-JS и другие kits не запрещены навсегда, но не требуются MVP. Версии невыбранных пакетов не фиксируются. UI не зависит от конкретных механизмов сети.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-US01 | Styling Strategy | Native CSS and scoped SFC styles |
| TS-US02 | UI Primitives | Reka UI + semantic HTML |
| TS-US03 | Versions | Stable package candidates and compatibility gate |
| TS-US04 | Design Tokens | Semantic CSS custom properties |
| TS-US05 | Palette | Preserve Experimental Industrial |
| TS-US06 | CSS Organization | Layered base styles and component encapsulation |
| TS-US07 | Typography | Readable scalable typography |
| TS-US08 | Layout and Density | CSS Grid/Flexbox adaptive desktop layout |
| TS-US09 | UI Composition | Own semantic UI components |
| TS-US10 | Icons | Lucide SVG + domain-specific assets |
| TS-US11 | HUD and Canvas | DOM HUD and selective world overlays |
| TS-US12 | Overlay and Focus | Controlled overlay layers and focus |
| TS-US13 | Action and Input States | Orthogonal interaction and semantic states |
| TS-US14 | Data Presentation | Progressive technical data display |
| TS-US15 | Motion | Restrained CSS motion |
| TS-US16 | Accessibility and Localization | Semantic accessible and localization-ready UI |
| TS-US17 | Performance | Measured rendering and style cost |
| TS-US18 | Documentation and Verification | Documented components and risk-first verification |

## 4. Решения

### 5.11.1. Styling Strategy (TS-US01)

- A. Tailwind-only.
- B. Sass-first.
- C. CSS-in-JS.
- D. Native CSS and scoped SFC styles.

**Принято:** D. Использовать стандартный CSS, Vue SFC scoped styles, общие токены и ограниченные глобальные стили. CSS Modules допустимы локально при обосновании. Tailwind, UnoCSS, Sass и CSS-in-JS не обязательны: не добавлять дополнительный синтаксис и сборочный слой без задачи. Tailwind v4 технически применим при проверке браузеров, но не выбран. Не утверждать превосходство по производительности без измерений.

### 5.11.2. UI Primitives (TS-US02)

- A. Full styled Vuetify/PrimeVue kit.
- B. All behavior from scratch.
- C. Multiple headless libraries.
- D. Reka UI + semantic HTML.

**Принято:** D. Reka UI — выбранная headless-библиотека для сложных компонентов: Dialog, AlertDialog, Popover, Tooltip, DropdownMenu, ContextMenu, Tabs, Select/Combobox, Slider, ScrollArea и другие по необходимости. Простые button, input, select, checkbox и семантические элементы предпочитать нативными, если достаточно. Не дублировать поведение библиотеки, не устанавливать все компоненты как обязательные и не считать accessibility автоматически доказанной. Headless UI и собственные нативные примитивы — альтернативы.

### 5.11.3. Versions (TS-US03)

- A. Use prereleases.
- B. Pin incompatible peer versions.
- C. Always latest at runtime.
- D. Stable package candidates and compatibility gate.

**Принято:** D. Reka UI 2.12.0 — кандидат стабильного релиза, MIT; документация v2.12 указывает минимум Vue 3.5.22, кандидат Vue 3.5.47 удовлетворяет этому порогу. Проверить npm dist-tags, exports, точные peer dependencies и typecheck в 5.19/9. Не использовать experimental Vapor/agent entrypoints или alpha primitives в MVP. Lucide Vue 1.88.0 — кандидат по npm latest; актуальное имя @lucide/vue, не lucide-vue-next (v0). Проверить pinned package и notices. Ни одна зависимость не установлена.

### 5.11.4. Design Tokens (TS-US04)

- A. Hardcode screen colors.
- B. Theme per feature.
- C. Runtime JS theme engine.
- D. Semantic CSS custom properties.

**Принято:** D. Сохранить UX-DS02 и ADD 3.3. Разделить primitive palette, semantic roles (surface/text/action/focus/status) и при необходимости component-specific tokens. CSS custom properties — основной формат UI tokens, наследование от :root или корневого UI theme scope. Portal content должен получать нужные токены. Токены не являются Game attributes; при необходимости общих визуальных значений renderer получает явное представление вне Game. Не вводить отдельный token compiler или JSON pipeline без необходимости.

### 5.11.5. Palette (TS-US05)

- A. Replace approved colors.
- B. Use one color for all meanings.
- C. Hardcode arbitrary gradients.
- D. Preserve Experimental Industrial.

**Принято:** D. Сохранить значения палитры ADD, включая Graphite, Gunmetal, Steel, Light Alloy, Amber, Violet. Развести категории, фактические статусы, выбор, фокус, предупреждения и UI errors. Использовать цвет вместе с формой/текстом; выбранность и фокус независимы. Контрастные пары и итоговые поверхности подлежат проверке. Не заменять ADD палитру и не утверждать каждый цвет подходящим для мелкого текста.

### 5.11.6. CSS Organization (TS-US06)

- A. Unbounded global selectors.
- B. All inline styles.
- C. Heavy utility framework.
- D. Layered base styles and component encapsulation.

**Принято:** D. Кандидатные области: reset/base, tokens, layout utilities, component styles, overrides; @layer применять с осознанным порядком каскада (unlayered normal rules выше layered normal rules). Scoped CSS не Shadow DOM; :deep и :global использовать ограниченно. Предпочитать семантические классы, ограничивать specificity и !important. Точная структура файлов и слой third-party CSS — 6/9. Dynamic CSS via validated values/classes, не произвольный CSS из внешних данных.

### 5.11.7. Typography (TS-US07)

- A. Decorative font everywhere.
- B. Remote-only fonts.
- C. Fixed pixel UI.
- D. Readable scalable typography.

**Принято:** D. Sans-serif для основного UI, tabular-nums для числовых значений, monospace для подходящей диагностики. rem/em и unitless line-height, масштабируемость и перенос длинных строк. Сохранить кандидатные размеры UX-DS (12–32 CSS px по ролям), не фиксировать их как минимумы доступности. Системный fallback обязателен; конкретные шрифты, WOFF2, локальные файлы и лицензии — 5.18/5.15. Не загружать обязательный шрифт с внешнего CDN.

### 5.11.8. Layout and Density (TS-US08)

- A. Fixed 1920×1080 layout.
- B. Mobile-first redesign.
- C. Absolute position all panels.
- D. CSS Grid/Flexbox adaptive desktop layout.

**Принято:** D. Grid для рабочих областей и каталогов, Flexbox для рядов и элементов управления, minmax/min-width/overflow и media queries; container queries при пользе. Общая кандидатная шкала 4,8,12,16,24,32 CSS px, радиусы 4–8 px из UX-DS. Компактность по контексту; scrollable panels, изменение окна и zoom без потери критичных действий. Проверить 5.2 desktop viewport и HiDPI. Не вводить мобильную платформу, произвольный docking/window manager.

### 5.11.9. UI Composition (TS-US09)

- A. Every screen invents controls.
- B. Import styled vendor kit everywhere.
- C. One universal component with many props.
- D. Own semantic UI components.

**Принято:** D. Собственные Vue primitives и compositions для actions/inputs/surfaces/navigation/data/HUD/feedback. Reka используется внутри нужных компонентов, не универсальная обёртка над каждым экспортом. Сохранять typed props/emits/slots и семантику. Не утверждать API, файловые имена и package boundaries до 6. Feature-specific панели используют общие токены и элементы, но не смешивают каталог, инвентарь, Blueprint и состояние деталей.

### 5.11.10. Icons (TS-US10)

- A. Emoji or icon font.
- B. Download random SVG at runtime.
- C. Custom draw all general icons.
- D. Lucide SVG + domain-specific assets.

**Принято:** D. @lucide/vue@1.88.0, named imports для нужных SVG, единый stroke/size/currentColor, проверять tree shaking. Lucide v1 переименовал пакет и удалил brand icons; не использовать v0 примеры автоматически. ISC плюс MIT notices для Feather-derived icons согласно официальной лицензии; сохранить оба где применимо. Собственные пиктограммы механических связей/портов, миниатюры компонентов и знак RP — отдельные ассеты. Декоративные иконки aria-hidden; icon-only buttons получают accessible name на кнопке. Не загружать весь icon namespace или произвольный SVG из непроверенного ввода.

### 5.11.11. HUD and Canvas (TS-US11)

- A. All UI rendered in 3D.
- B. Full-screen DOM overlay blocks input.
- C. Vue component per physics object.
- D. DOM HUD and selective world overlays.

**Принято:** D. Three.js canvas для мира, Vue DOM для HUD, панелей, форм и сообщений; SVG/CSS для подходящих схем. Canvas/world-space markers допустимы для пространственных признаков, но критичная информация имеет читаемое представление. Pointer-events none для неинтерактивного HUD с контролируемыми interactive descendants; это не замена управлению focus/keyboard. Различать screen-space CSS pixels, canvas buffer и world coordinates. Прозрачность проверять на меняющихся фонах. Не выбирать отдельную 2D библиотеку.

### 5.11.12. Overlay and Focus (TS-US12)

- A. Arbitrary z-index 999999.
- B. Each modal controls Game pause.
- C. Handle Escape in every component independently.
- D. Controlled overlay layers and focus.

**Принято:** D. Предусмотреть понятные уровни canvas/HUD/panels/popovers/modal/critical feedback. Vue Teleport и Reka Portal/FocusScope — средства реализации; DOM portal должен оставаться в корректном token scope и fullscreen context. Проверить stacking contexts, overflow clipping, focus return, nested dialogs, Escape, scroll lock, outside click и конфликт с Pointer Lock. CSS pointer-events не управляет keyboard focus. Local dialog не останавливает общий мир; input context — 5.13/6.

### 5.11.13. Action and Input States (TS-US13)

- A. Color indicates all states.
- B. Disabled means operation succeeded.
- C. UI clamps arbitrary game limits.
- D. Orthogonal interaction and semantic states.

**Принято:** D. Использовать :hover/:focus-visible/:active/:disabled, aria/data-state для соответствующих примитивов; выбранность, доступность, pending, focus и фактический статус независимы. Disabled semantics отличать от aria-disabled (нужен контроль поведения). Поля имеют label, units, draft и actual reading, ошибки, допустимые диапазоны из Game. Не менять Game напрямую через v-model внешнего solver state. Сохранять фактическую обратную связь, не считать UI animation подтверждением.

### 5.11.14. Data Presentation (TS-US14)

- A. Chart library for everything.
- B. Virtualize every list.
- C. Unknown values become zero.
- D. Progressive technical data display.

**Принято:** D. Карточки, списки, таблицы, progress/status через HTML/CSS/SVG. Неопределённое и недоступное значение отличать от нуля; единицы и число значащих цифр форматировать по контексту. Диагностические графики только если нужны по GDD/UX; не выбирать chart package сейчас. Виртуализация длинных списков/таблиц — кандидат после профилирования, проверить focus, selection и scroll. Ключи по стабильной предметной identity.

### 5.11.15. Motion (TS-US15)

- A. Cinematic transitions on all panels.
- B. No response feedback.
- C. Animation changes Game timing.
- D. Restrained CSS motion.

**Принято:** D. CSS transitions и Vue Transition при необходимости, короткие функциональные эффекты без задержки действия. prefers-reduced-motion и локальная настройка комфорта; важная информация не только в движении. Transform/opacity предпочтительны для подходящих анимаций, не гарантируют GPU acceleration. Не использовать обязательный blur/filter, costly shadows и постоянные animations на множестве HUD items. Точные durations/easing и accessibility — позже.

### 5.11.16. Accessibility and Localization (TS-US16)

- A. Assume Reka guarantees WCAG.
- B. Icon-only without label.
- C. Fixed strings and layouts.
- D. Semantic accessible and localization-ready UI.

**Принято:** D. Native semantics, доступные имена, видимый focus, управление клавиатурой, сообщения ошибок, проверка контраста, текстового масштаба и длинных переводов. WAI APG как руководство поведения widgets; WCAG 2.2 критерии как ориентиры, аудит и scope в 5.18. Не заявлять полное соответствие игры стандарту. Reka ConfigProvider translations — кандидат для встроенных labels, проверить интеграцию с будущим i18n. Учитывать logical CSS properties и locale formatting; RTL не становится обязательным языковым требованием.

### 5.11.17. Performance (TS-US17)

- A. Render full diagnostic DOM each tick.
- B. Heavy blur on all HUD layers.
- C. Assume scoped CSS is free.
- D. Measured rendering and style cost.

**Принято:** D. Разделять high-frequency 3D data и UI read models (5.10). Ограничивать layout thrashing, deep watchers, массовые transitions, filter/backdrop-filter и дорогое измерение DOM. Не делать per-frame update всего каталога. Проверить UI cost вместе с Rapier/Three.js: frame time, style/layout/paint, input latency, memory, bundle. Использовать virtualization/lazy mounting и containment только при пользе и проверке поведения. Бюджеты 5.21.

### 5.11.18. Documentation and Verification (TS-US18)

- A. Storybook required immediately.
- B. Only screenshot review.
- C. Assume palette and primitives pass tests.
- D. Documented components and risk-first verification.

**Принято:** D. Документировать семантические токены, states, slots/props и примеры использования по мере реализации. Storybook/Histoire — невыбранные кандидаты, отдельный инструмент лишь при пользе; тесты 5.20. Проверить keyboard/focus, portals, Pointer Lock, fullscreen, контраст, zoom, translation, pending/error, restore, repeated mount/unmount и production bundle. Не создавать макеты, код, зависимости или прототипы на 5.11. При блокирующем результате пересмотреть primitive или согласовать корректировку без смены продуктовой семантики.

## 5. Кандидатные CSS-токены

Имена ниже — иллюстративные семантические роли, не утверждённый программный контракт. Значения перенесены из ADD 3.3 и UX-DS, без новой палитры.

| Роль | Исходное значение | Примечание |
| --- | --- | --- |
| surface-base | #20262E | Graphite |
| surface-deep | #171B20 | Rubber Black |
| surface-raised | #414C58 | Gunmetal |
| text-primary | #DCE2E7 | Light Alloy |
| text-emphasis | #F0F2F4 | Industrial White |
| border/muted candidate | #84919E | Steel; не гарантирует контраст текста |
| action-accent | #E5AD57 | Industrial Amber; предпочтителен тёмный текст |
| anomaly-brand | #A78BFA | Anomaly Violet; не факт активности |
| status-operational | #4ADE80 | Фактическая исправность/активность |
| status-inactive | #64748B | Неактивность |
| status-warning | #FBBF24 | Предупреждение |
| status-critical | #F87171 | Фактический критический статус; UI error — отдельная роль |
| selection | #38BDF8 | Выбор, не focus |
| status-anomaly-active | #C084FC | Активное поле |

Цвета категорий Structural #84919E, Mechanical #B99A63, Energy #E5AD57, Logic & Control #60A5DA, Protection #63B49B, Combat #D77958, Anomalous #A78BFA остаются согласно ADD. Не смешивать selection/focus/status/category/ownership. Не считать одинаковый hex одинаковой семантикой. Контраст, размеры текста, прозрачность HUD и состояния проверяются на реальном фоне.

## 6. Технологическое распределение UI

| Семейство | Предпочтительное средство |
| --- | --- |
| Button, label, input, checkbox | Native HTML + CSS, Vue composition |
| Dialog, alert, popover, tooltip | Reka primitives при необходимости |
| Tabs, menus, complex select/combobox | Reka primitives |
| Numeric fields, slider | Native или Reka по поведению и доступности |
| Cards, tables, panels, HUD, hotbar | Собственные Vue components, CSS |
| General icons | @lucide/vue, selected imports |
| Part thumbnails, ports and connection symbols | Собственные assets, SVG/Three.js по контексту |
| Data indicators | HTML/CSS/SVG; графики по необходимости |
| 3D world and spatial overlays | Three.js |
| Styling | Native CSS, custom properties, scoped SFC |

Никакой конкретный набор примитивов не означает расширения MVP. Компоненты, tokens и UI state находятся вне Game. UI не авторизует действия, не подменяет actual state черновиком и не получает сетевые полномочия из стилей.

## 7. Проверки

| Сценарий | Проверяемый критерий |
| --- | --- |
| Tokens | Цвета из ADD; semantic roles; portals и cascade |
| Keyboard/focus | Focus-visible, modal trap/return, tabs/menu, Escape, input conflicts |
| Pointer/fullscreen | HUD hit testing, pointer lock, portal visibility/fullscreen |
| States | Disabled, selected, pending, success/failure, unknown value |
| Layout | 1280×720 и другие desktop profiles, zoom, HiDPI, long strings, overflow |
| Contrast | Текст, controls, status/focus, прозрачные панели на реальном фоне |
| Motion | Reduced-motion и локальный комфорт; нет задержки игрового результата |
| Icons | Accessible names, SVG imports, bundle, license notices |
| Load | Frame/UI timing, style/layout/paint, catalog/HUD/diagnostics concurrent with Game |
| Lifecycle | Повторный mount, смена сессии, overlays, stale subscriptions, focus |
| Build | CSS/SFC compile, Vue/Reka/TS peer compatibility, static Pages, no mandatory CDN |

Все проверки запланированы, не выполнены. Точные критерии 5.18/5.20/5.21; реализация и тесты 11/13.

## 8. Источники

Документальное исследование 2026-12-06. Точные версии и лицензии установленных пакетов проверяются позднее.

| ID | Источник | Основание |
| --- | --- | --- |
| U01 | [Vue SFC CSS features](https://vuejs.org/api/sfc-css-features.html) | Scoped CSS, CSS Modules, CSS v-bind |
| U02 | [Vue class/style bindings](https://vuejs.org/guide/essentials/class-and-style.html) | Динамические классы и стили |
| U03 | [Reka introduction](https://reka-ui.com/docs/overview/introduction) | Headless primitives |
| U04 | [Reka releases](https://reka-ui.com/docs/overview/releases), [npm](https://www.npmjs.com/package/reka-ui?activeTab=versions) | v2.12, minimum Vue 3.5.22, MIT |
| U05 | [Reka styling](https://reka-ui.com/docs/guides/styling) | Unstyled and data-state |
| U06 | [Reka accessibility](https://reka-ui.com/docs/overview/accessibility) | Focus, ARIA, keyboard |
| U07 | [Reka Dialog](https://reka-ui.com/docs/components/dialog), [Select](https://reka-ui.com/docs/components/select), [Tooltip](https://reka-ui.com/docs/components/tooltip) | Сложные виджеты и portal |
| U08 | [Lucide Vue](https://lucide.dev/guide/vue), [npm](https://www.npmjs.com/package/@lucide/vue?activeTab=versions) | Tree shaking, version 1.88.0 |
| U09 | [Lucide v1](https://lucide.dev/guide/version-1) | Rename @lucide/vue, brand icons, aria-hidden |
| U10 | [Lucide license](https://lucide.dev/license) | ISC и MIT для Feather-derived icons |
| U11 | [MDN custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) | Cascade/inheritance |
| U12 | [MDN cascade layers](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers) | @layer и specificity |
| U13 | [MDN pointer-events](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/pointer-events) | Hit testing; не управление focus |
| U14 | [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | Системное предпочтение |
| U15 | [Tailwind compatibility](https://tailwindcss.com/docs/compatibility) | Альтернативный build approach и требования браузеров |
| U16 | [WAI APG keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/), [dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Keyboard/focus patterns |
| U17 | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Кандидатная база критериев доступности |

## 9. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-USR01 | Reka/Vue/TS compatibility и изменения API | Высокий | 5.19, 9 |
| TS-USR02 | Конфликт focus, Escape, Pointer Lock и диалогов | Высокий | 5.13, 6, 11, 13 |
| TS-USR03 | Нечитаемый HUD на фоне сцены | Высокий | 5.18, 11, 13 |
| TS-USR04 | Недостаточный контраст или только цветовая семантика | Высокий | 5.18, 13 |
| TS-USR05 | Portal/stacking/fullscreen и потеря токенов | Высокий | 6, 11 |
| TS-USR06 | Layout/paint overhead и frequent HUD updates | Высокий | 5.21, 11, 13 |
| TS-USR07 | Переполнение панелей при zoom/локализации | Высокий | 5.18, 11, 13 |
| TS-USR08 | Иконки/ассеты без требуемых notices | Высокий | 5.15, 5.22, 15 |
| TS-USR09 | Избыточный UI framework и универсальные wrappers | Средний | 6, 12 |
| TS-USR10 | Недостоверные UI statuses и дублирование Game rules | Высокий | 5.12, 6, 11, 13 |

Все риски открыты, не заменяют UX/ADD/Frontend register. Практическая доступность, дизайн и производительность не подтверждены.

## 10. Итог

18 решений TS-US01–TS-US18. Native CSS, Vue scoped styles, semantic CSS custom properties, собственная дизайн-система, Reka UI@2.12.0 (кандидат, MIT), @lucide/vue@1.88.0 (кандидат, ISC + Feather-derived MIT notices), Grid/Flexbox и DOM HUD с Three.js world overlays. Выбор библиотек и реализационных направлений сделан самостоятельно в рамках делегированного шага. Точные версии проверяются при выборе toolchain и установке. Согласованная палитра сохранена. Шрифты, i18n, state management, input, UI API и финальные макеты не утверждены. Код, зависимости и инфраструктура не изменены; тесты не проводились.

Этап 5: 11/22 (50%), 204 решения суммарно, 12 документов с планом. Следующий — 5.12 State Management после сообщения «Дальше».
