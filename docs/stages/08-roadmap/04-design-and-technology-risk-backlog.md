# Rivet Paradox — Design & Technology Risk Backlog

## 8.4 — Design & Technology Risk Backlog

**Date:** 2026-12-07  
**Status:** planning backlog; no actual risk mitigation or test execution.  
**Pinned source revision:** djakuzi/build-and-break 3e7479b85d954d387ee571962f4e29a06e7f83a0.  
**Plan:** [Roadmap plan](00-roadmap-plan.md), [Scope](01-scope-and-acceptance-baseline.md), [Delivery](02-delivery-strategy-and-milestone-model.md), [Risk model](03-risk-prioritization-and-evidence-model.md).  
**Method:** source-qualified identity; preserve exact named risk rows and original gate/priority, no merging. Source review references not new definitions. Unnumbered design questions indexed separately by actual source section/line; no invented historical ID. Specific critical assertions are planned, not executed. Noncritical rows inherit the explicit source-family fixture/owner/gate route below; exact per-row assertion refinement is still required when the named risk cannot be distinguished by that fixture. All rows OPEN. All practical assertions NOT_RUN or BLOCKED, not PASS. Provisional owner/outcome keys are not final WP IDs; resolve in8.24/29. G1–G10 unchanged.

## 1. Strategy and decision register

| ID | Topic | Decision |
| --- | --- | --- |
| ROAD-DTR01 | Source inventory | Count actual named definitions separately from unnumbered question sections and repeated references. |
| ROAD-DTR02 | Source fidelity | Preserve raw statements, source priority, source gate and line; never downgrade unclassified. |
| ROAD-DTR03 | Critical assertions | Each explicit Critical row receives individual fixture/action, oracle, owner, gate and evidence tier. |
| ROAD-DTR04 | Other risks | Preserve all rows with family-specific concrete verification route; elevate effective blockers in8.9. |
| ROAD-DTR05 | Design questions | Preserve unnumbered sections and their location; map by topic, report remaining item-level gaps. |
| ROAD-DTR06 | Evidence | All actual evidence pending; missing fixture/tolerance/profile/contract = PARTIAL. |
| ROAD-DTR07 | Priority | Early foundation/physics/transport/domain unknowns PRIO-0; near milestone integrity PRIO-1; later integration PRIO-2; due release PRIO-3. |
| ROAD-DTR08 | Change | No scope deletion, paid/provider activation, prototype or dependency change. |
| ROAD-DTR09 | Handoff | Resolve exact package IDs, dependency impact, mandatory assertion gaps in8.9/10–15/24/27/29. |

**Принято:** 8.3 lossless risk model and status axes. All source priorities retained; new scheduling priority is separate. No actual qualification; a negative feasibility experiment blocks dependent use even if work package completes. A release due risk remains mandatory. No blanket promotion of every High to Critical; unclassified with potential mandatory consequence gets conservative investigation. Source contract and numeric tolerance closure precede execution. Reused source scenario labels only as references, never fake executed tests.

## 2. Technology source register (5.1–5.11)

Each row references its document and original source line. Exact source wording and original priority/gate retained. Family route supplies provisional owner, gate, planning step and fixture; critical rows additionally mapped individually in §3. Noncritical rows remain PARTIAL until specific applicability and assertion refinement; no source risk omitted from named inventory.

### [5.1 01-technical-requirements.md](../05-tech-stack/01-technical-requirements.md)

Route: 8.10/14/15 · Foundation / Match · G1/G2/G5/G6. Planned fixture/closure: Actual clean static build, supported browser capability, dependency/license review, measured W1/W2, isolated remote feasibility; source risk selects applicable assertion. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-R01 | 310 | Совместимость браузеров, графические API, возможности статического хостинга | Высокий | 5.2, 5.5, 5.9, 5.21 |
| TS-R02 | 311 | Устойчивость constraints, составные машины, разрушаемые связи | Высокий | 5.6, 6, 8, 11, 13 |
| TS-R03 | 312 | Достаточность физического snapshot, целостность восстановления | Высокий | 5.6, 5.16, 6, 7, 11 |
| TS-R04 | 313 | Графическая и физическая нагрузка множества компонентов | Высокий | 5.5, 5.6, 5.21, 11, 13 |
| TS-R05 | 314 | Бесплатное P2P, доступность signaling и NAT traversal | Высокий | 5.17, 7, 11, 13 |
| TS-R06 | 315 | Фокус, pointer lock, клавиатурные раскладки, доступность UI | Высокий | 5.10–5.13, 5.18, 11, 13 |
| TS-R07 | 316 | Локальное хранение, квоты, валидация и совместимость версий | Высокий | 5.16, 6, 11, 13 |
| TS-R08 | 317 | Размер сборки, память, фоновые вкладки, жизненные циклы | Высокий | 5.9, 5.15, 5.19–5.21 |
| TS-R09 | 318 | Лицензии, прекращение поддержки, транзитивные зависимости | Высокий | Все выборы технологий, 5.22, 9, 15 |
| TS-R10 | 319 | Перерастание MVP в универсальный движок | Высокий | 5.4, 5.7, 6, 8, 11 |

### [5.2 02-target-platform.md](../05-tech-stack/02-target-platform.md)

Route: 8.10/17 · Core / App · G6/G8. Planned fixture/closure: Run actual supported browser matrix and production base-path artifact; exercise context loss and focus/lifecycle, record unavailable capability and safe failure. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-TPR01 | 296 | WebGL2 context недоступен или ограничен драйвером/GPU | Высокий | TS-R01, 5.5, 5.21, 11, 13 |
| TS-TPR02 | 297 | WebGPU и отдельные расширения не унифицированы | Средний | TS-R01, 5.5 |
| TS-TPR03 | 298 | Отсутствие необходимой cross-origin isolation на Pages | Высокий | TS-R01, 5.9, 9 |
| TS-TPR04 | 299 | Производительность низкого профиля неизвестна | Высокий | TS-R04, 5.6, 5.21, 11 |
| TS-TPR05 | 300 | Различия ввода, focus и WebKit | Высокий | TS-R06, 5.13, 5.18, 13 |
| TS-TPR06 | 301 | Ограничения фоновых вкладок и sleep | Высокий | TS-R08, 5.9, 6, 7 |
| TS-TPR07 | 302 | Квоты, очистка хранилища, offline-ресурсы | Высокий | TS-R07, 5.16, 11 |
| TS-TPR08 | 303 | Base path, MIME, лимиты статического хостинга | Высокий | TS-R01, 5.19, 5.21, 9 |
| TS-TPR09 | 304 | Недоступность реальных тестовых устройств и браузеров | Высокий | 8, 11, 13, 15 |
| TS-TPR10 | 305 | Бесплатная связность P2P зависит от сети | Высокий | TS-R05, 5.17, 7, 13 |

### [5.3 03-programming-language.md](../05-tech-stack/03-programming-language.md)

Route: 8.10 · Foundation · G6. Planned fixture/closure: Clean locked install and typecheck/lint/SFC/JS runtime validation against selected compiler; negative incompatible and forbidden import fixtures. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-PLR01 | 265 | Новый API компилятора TS7 несовместим с частью toolchain | Высокий | 5.10, 5.19, 9 |
| TS-PLR02 | 266 | TS-типизация ошибочно принимается за runtime validation | Высокий | 5.16, 6, 7, 13 |
| TS-PLR03 | 267 | DOM/Node или framework зависимости проникают в Game | Высокий | 6, 9, 12 |
| TS-PLR04 | 268 | GC, WASM interop и аллокации в горячих циклах | Высокий | 5.6, 5.9, 5.21, 11 |
| TS-PLR05 | 269 | Неточность, NaN, разные результаты вычислений | Высокий | 5.8, 5.9, 7, 13 |
| TS-PLR06 | 270 | Избыточная сложность типов и обход строгих проверок | Средний | 6, 12 |
| TS-PLR07 | 271 | Некорректные declarations сторонних библиотек | Средний | 5.5–5.20, 9 |
| TS-PLR08 | 272 | Версия компилятора меняется до установки | Средний | 5.19, 5.22, 9 |

### [5.4 04-game-engine-strategy.md](../05-tech-stack/04-game-engine-strategy.md)

Route: 8.10/16 · Engine / Game · G6. Planned fixture/closure: Actual two isolated headless Game instances, public source graph and native disposal; reject unnecessary generic engine dependencies; verify only justified slice paths. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-GER01 | 278 | Избыточная разработка универсального движка | Высокий | 6, 8, 11 |
| TS-GER02 | 279 | Physics или ECS принуждает Game зависеть от scene/runtime | Высокий | 5.6, 5.7, 6 |
| TS-GER03 | 280 | Несовпадение игровой идентичности и физических handles | Высокий | 5.6, 5.7, 6, 11 |
| TS-GER04 | 281 | Неполное восстановление состояния solver и Game | Высокий | 5.6, 5.16, 6, 7, 11 |
| TS-GER05 | 282 | Интеграционные расходы и копирование данных | Высокий | 5.8, 5.9, 5.21, 11 |
| TS-GER06 | 283 | Ошибки освобождения WASM/GPU и повторных запусков | Высокий | 6, 11, 13 |
| TS-GER07 | 284 | Появление универсальных адаптеров без пользы | Средний | 6, 12 |
| TS-GER08 | 285 | Необходимость пересмотра стратегии при недоступности критической механики | Высокий | 5.5–5.9, 5.22, 8, 11 |
| TS-GER09 | 286 | Лицензионные условия дополнительных компонентов | Высокий | 5.5–5.20, 5.22, 15 |

### [5.5 05-rendering-engine.md](../05-tech-stack/05-rendering-engine.md)

Route: 8.15/17 · Presentation · G5/G8. Planned fixture/closure: W1/W2 dynamic instances, actual bounds/picking removal, context loss and restore; record CPU/GPU/frame memory evidence. Priority candidate PRIO-2; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-RER01 | 329 | CPU/GPU нагрузка динамических instances и теней | Высокий | 5.21, 8, 11, 13 |
| TS-RER02 | 330 | Устаревшие bounds и mapping instanceId после удаления | Высокий | 6, 11, 13 |
| TS-RER03 | 331 | Picking, прозрачность и выделение отдельной детали | Высокий | 6, 11, 13 |
| TS-RER04 | 332 | Несогласованность визуальных и игровых состояний | Высокий | 6, 7, 11 |
| TS-RER05 | 333 | Несовместимые runtime и @types версии | Высокий | 5.19, 9 |
| TS-RER06 | 334 | Потеря контекста и GPU resource leaks | Высокий | 6, 11, 13 |
| TS-RER07 | 335 | Слабые GPU и браузерные ограничения | Высокий | 5.21, 11, 13 |
| TS-RER08 | 336 | Большой объём ресурсов и загрузка декодеров | Высокий | 5.15, 5.21, 9 |
| TS-RER09 | 337 | Неоправданная сложность WebGPU/dual backend | Средний | 5.22, 8, 11 |
| TS-RER10 | 338 | Визуальная читаемость и производительность preview | Высокий | 5.18, 5.21, 11, 13 |

### [5.6 06-physics-engine.md](../05-tech-stack/06-physics-engine.md)

Route: 8.11/15 · Engine / Game Physics · G5/G3. Planned fixture/closure: Actual native fixtures for constraints, split/merge, collision, snapshots, lifetime and W1/W2; exact semantic graph and predeclared physical tolerances. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-PER01 | 337 | Приближённая нагрузка внутри compound groups и циклы | Критический | 6, 8, 11, 13 |
| TS-PER02 | 338 | JS API реакций joint недостаточен | Высокий | 6, 8, 11 |
| TS-PER03 | 339 | Merge/split нарушает инварианты движения/массы | Критический | 6, 11, 13 |
| TS-PER04 | 340 | Constraints, моторы, массовые отношения нестабильны | Высокий | 5.21, 11, 13 |
| TS-PER05 | 341 | Snapshot не охватывает полное состояние Game | Критический | 5.16, 6, 7, 11 |
| TS-PER06 | 342 | Старая идентичность handles после restore/rebuild | Высокий | 6, 11, 13 |
| TS-PER07 | 343 | Накопление сил и пограничное поведение полей | Высокий | 6, 11 |
| TS-PER08 | 344 | Контактные события ошибочно интерпретируются как нагрузка | Высокий | 6, 11 |
| TS-PER09 | 345 | WASM init, доставка, память и освобождение | Высокий | 5.19, 5.21, 9, 11 |
| TS-PER10 | 346 | Детерминизм ошибочно гарантируется выбранным пакетом | Высокий | 5.9, 7, 13 |
| TS-PER11 | 347 | Контроллер персонажа не подходит для аномалий | Высокий | 6, 11 |
| TS-PER12 | 348 | Производительность больших физических сборок неизвестна | Критический | 5.21, 8, 11, 13 |

### [5.7 07-ecs-and-game-core-libraries.md](../05-tech-stack/07-ecs-and-game-core-libraries.md)

Route: 8.11/16 · Game / Engine · G3/G6. Planned fixture/closure: Two isolated ECS stores, entity recycle and topology mutation; actual restore and physics mapping, assert no stale identity or alias. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-ECR01 | 272 | Recycled eid и устаревшие ссылки | Высокий | 6, 11, 13 |
| TS-ECR02 | 273 | Общие stores между независимыми Game | Высокий | 6, 11 |
| TS-ECR03 | 274 | Некорректное восстановление ECS и physics mapping | Критический | 5.16, 6, 11, 13 |
| TS-ECR04 | 275 | Недостаточная модель графов/циклов/параллельных связей | Критический | 6, 8, 11 |
| TS-ECR05 | 276 | Churn, query updates, capacity и память | Высокий | 5.21, 11, 13 |
| TS-ECR06 | 277 | Случайное использование старого API 0.3 | Высокий | 5.19, 9, 11 |
| TS-ECR07 | 278 | MPL-covered source и уведомления отсутствуют в релизе | Высокий | 5.22, 9, 15 |
| TS-ECR08 | 279 | Избыточные ECS/utility abstractions | Средний | 6, 12 |
| TS-ECR09 | 280 | Недетерминированный порядок и скрытые observer effects | Высокий | 5.9, 6, 7, 13 |
| TS-ECR10 | 281 | Pre-1.0 API и совместимость TypeScript/toolchain | Высокий | 5.19, 5.22, 9 |

### [5.8 08-mathematics.md](../05-tech-stack/08-mathematics.md)

Route: 8.11/16 · Engine Math · G5/G6. Planned fixture/closure: Known analytic transform, units, mass/COM/inertia, frames and degenerate input; independent numeric oracle and declared tolerances. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-MAR01 | 300 | Перепутанные оси, frames и знаки поворотов | Высокий | 5.15, 6, 11, 13 |
| TS-MAR02 | 301 | Потеря точности при JS/WASM/GPU преобразованиях | Высокий | 5.9, 5.16, 5.21, 11 |
| TS-MAR03 | 302 | Некорректные unit conversion, COM и inertia | Критический | 6, 8, 11, 13 |
| TS-MAR04 | 303 | Нестабильность snap/anchors на движущихся сборках | Высокий | 6, 11 |
| TS-MAR05 | 304 | NaN, singular matrices и ошибочные tolerance | Высокий | 6, 11, 13 |
| TS-MAR06 | 305 | Изменение сохранённых значений через aliasing scratch | Высокий | 6, 11 |
| TS-MAR07 | 306 | Ошибочная гарантия детерминизма | Высокий | 5.9, 7, 13 |
| TS-MAR08 | 307 | Аллокации и GC в массовых вычислениях | Высокий | 5.21, 11 |
| TS-MAR09 | 308 | Несовместимость типов precision buffers и glMatrix 3 | Средний | 5.19, 9 |
| TS-MAR10 | 309 | Избыточные math abstractions и дублирование solver | Средний | 6, 12 |

### [5.9 09-simulation-technologies.md](../05-tech-stack/09-simulation-technologies.md)

Route: 8.11/16 · Game Runner / Engine · G5/G3. Planned fixture/closure: Actual fixed-step native fixture with exact command count, substeps, committed phase order and history; W1/W2 timing and discontinuity. Priority candidate PRIO-0; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-STR01 | 299 | Длительность tick и physics не укладывается в реальный бюджет | Критический | 5.21, 8, 11, 13 |
| TS-STR02 | 300 | Spiral of death, перегрузка и потеря wall-time | Высокий | 6, 7, 11, 13 |
| TS-STR03 | 301 | Неправильное применение действий/сил при нескольких подшагах | Критический | 6, 11, 13 |
| TS-STR04 | 302 | Неверный порядок систем и перестроения физики | Критический | 6, 11 |
| TS-STR05 | 303 | Снимок/restore не сохраняют достаточное время и состояние | Критический | 5.16, 6, 7, 11 |
| TS-STR06 | 304 | Interpolation через несопоставимые состояния | Высокий | 6, 11 |
| TS-STR07 | 305 | Worker exchange/allocations ухудшают latency или throughput | Высокий | 5.21, 6, 11 |
| TS-STR08 | 306 | Stale messages, detached buffers, unbounded queues | Высокий | 6, 11, 13 |
| TS-STR09 | 307 | Background throttling, sleep и невозможность реального времени | Высокий | 6, 7, 11, 13 |
| TS-STR10 | 308 | Ошибочная зависимость от SAB/COOP/COEP | Высокий | 5.21, 9 |
| TS-STR11 | 309 | Необоснованная гарантия детерминизма | Высокий | 6, 7, 13 |
| TS-STR12 | 310 | Избыточный scheduler/parallel abstractions | Средний | 6, 12 |

### [5.10 10-frontend-framework.md](../05-tech-stack/10-frontend-framework.md)

Route: 8.10/17 · App / Foundation · G6/G8. Planned fixture/closure: Actual locked Vue/SFC build, independent read models, no proxy on Game/native state, component mount/dispose and input lifecycle. Priority candidate PRIO-2; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-FFR01 | 274 | TS7/TypeScript API и vue-tsc несовместимы | Высокий | 5.19, 5.22, 9 |
| TS-FFR02 | 275 | Deep reactivity захватывает Game, ECS, solver или Three.js | Высокий | 5.12, 6, 11 |
| TS-FFR03 | 276 | Частые UI updates блокируют симуляцию и рендер | Высокий | 5.21, 11, 13 |
| TS-FFR04 | 277 | UI store становится вторым авторитетным состоянием | Высокий | 5.12, 6, 11 |
| TS-FFR05 | 278 | Lifecycle панелей ошибочно управляет общим миром | Высокий | 6, 7, 11 |
| TS-FFR06 | 279 | Stale subscriptions, listeners, async results | Высокий | 6, 11, 13 |
| TS-FFR07 | 280 | Base path, deep link, refresh и join несовместимы | Высокий | 6, 7, 9 |
| TS-FFR08 | 281 | Input/focus и доступность сложных панелей | Высокий | 5.11, 5.13, 5.18, 13 |
| TS-FFR09 | 282 | Избыточное число UI dependencies и размер сборки | Средний | 5.11, 5.12, 5.21 |
| TS-FFR10 | 283 | Недостоверная обратная связь при ошибках и restore | Высокий | 6, 7, 11, 13 |

### [5.11 11-ui-and-styling.md](../05-tech-stack/11-ui-and-styling.md)

Route: 8.10/17/23 · App / UX · G6/G8. Planned fixture/closure: Actual browser dialog/focus/pointer lock, scoped UI style and keyboard/contrast behavior; measured UI budget and dependency compatibility. Priority candidate PRIO-2; refine individual readiness. Owner and actual evidence later11/13 (toolchain9, audit12 as applicable).

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-USR01 | 296 | Reka/Vue/TS compatibility и изменения API | Высокий | 5.19, 9 |
| TS-USR02 | 297 | Конфликт focus, Escape, Pointer Lock и диалогов | Высокий | 5.13, 6, 11, 13 |
| TS-USR03 | 298 | Нечитаемый HUD на фоне сцены | Высокий | 5.18, 11, 13 |
| TS-USR04 | 299 | Недостаточный контраст или только цветовая семантика | Высокий | 5.18, 13 |
| TS-USR05 | 300 | Portal/stacking/fullscreen и потеря токенов | Высокий | 6, 11 |
| TS-USR06 | 301 | Layout/paint overhead и frequent HUD updates | Высокий | 5.21, 11, 13 |
| TS-USR07 | 302 | Переполнение панелей при zoom/локализации | Высокий | 5.18, 11, 13 |
| TS-USR08 | 303 | Иконки/ассеты без требуемых notices | Высокий | 5.15, 5.22, 15 |
| TS-USR09 | 304 | Избыточный UI framework и универсальные wrappers | Средний | 6, 12 |
| TS-USR10 | 305 | Недостоверные UI statuses и дублирование Game rules | Высокий | 5.12, 6, 11, 13 |

## 3. Individual critical assertion plan (5.1–5.11)

Assertion ID is source-qualified risk ID + /A01 (planning only), independent oracle below. Predeclare fixture version, domain tolerances/limits and exact authorized environment in indicated roadmap step. Failure holds affected dependent package, preserves evidence and requires rework/review; no inferred qualification. All11 exact critical source definitions linked.

| Risk ID | Planning step / owner | Gate | Tier | Fixture and action | Required assertion | Status |
| --- | --- | --- | --- | --- | --- | --- |
| TS-PER01 | 8.11 / Engine / Game Physics | G5 | B/I | Compound beam with cyclic rigid links and known loads; vary geometry/load under actual native solver | Document what stress can and cannot be observed; compare declared approximate break criterion against authored reference and exact graph outcome; no fabricated per-link force | PARTIAL / NOT_RUN |
| TS-PER03 | 8.11 / Engine / Game Physics | G5 | I | Merge and split asymmetric moving groups with known masses, poses and velocities | Mass and momentum/rigid velocity continuity within predeclared tolerances; exact membership, no duplicate body handles | PARTIAL / NOT_RUN |
| TS-PER05 | 8.13/16 / Engine / Game Physics | G3 | I | Trusted exact-build checkpoint at P11 including physics, pending state and semantic history; continue original/restored | Exact discrete state, independently specified physical tolerances and subsequent steps; reject missing state and no partial mutation | PARTIAL / NOT_RUN |
| TS-PER12 | 8.11/15 / Engine / Game Physics | G5 | B | Actual W1/W2 authored compound and articulated fixtures, dense contact and split burst on specified hardware | 60Hz and candidate tick/CPU/memory envelope per5.21/7.47; report each run and fail/unknown, W3 exploratory | PARTIAL / NOT_RUN |
| TS-ECR03 | 8.16 / Game / Engine | G3/G6 | I/P | Recycle entity IDs, capture exact checkpoint then restore to independent Game; include physical mappings | All stable identities resolve correct current native objects, stale handles rejected, no alias and owned resources released | PARTIAL / NOT_RUN |
| TS-ECR04 | 8.11 / Game / Engine | G5 | I/P | Graph with cycle, parallel edges and nonrigid relations; remove alternate path in sequence | Independent connected-component oracle, no split until last rigid path; correct split, nonrigid relation never unions rigid body | PARTIAL / NOT_RUN |
| TS-MAR03 | 8.11 / Engine Math | G5 | U/I | Analytic mass/COM/inertia and transformed point/vector fixtures with nonuniform offsets | Units, COM and inertia match independent analytic oracle within predeclared tolerance; reject nonfinite/degenerate input | PARTIAL / NOT_RUN |
| TS-STR01 | 8.15 / Game Runner / Engine | G5 | B | Actual W1/W2 physics+Game ticks under declared hardware/profile | Tick p95/p99, debt, progression and CPU within accepted candidate5.21/7.47 budgets; no hidden catch-up | PARTIAL / NOT_RUN |
| TS-STR03 | 8.11/16 / Game Runner / Engine | G3 | I/P | One discrete action and held force across varied allowed substep counts | One command/cost effect at actual commit, force integration per declared dt without duplicate impulses or lost control | PARTIAL / NOT_RUN |
| TS-STR04 | 8.16 / Game Runner / Engine | G3 | I/F | Instrument actual command, topology rebuild, native step and P11 phases; inject failure before commit | Required phase order and single commit; no stale body step or coherent live read after partial unexpected mutation | PARTIAL / NOT_RUN |
| TS-STR05 | 8.16 / Game Runner / Engine | G3 | I | Capture trusted checkpoint with logical tick, pending commands and physics; restore and continue | Same declared logical time/semantic state and pending FIFO; subsequent outcomes agree within predeclared physical tolerance; reject incompatible candidate | PARTIAL / NOT_RUN |

Batch count: 111 named technology rows, 11 explicit Critical. Further batches appended below.

## 4. Technology source register (5.12–5.21)

### [5.12 12-state-management.md](../05-tech-stack/12-state-management.md)

Route: 8.17 · App / Match read models · G3/G6/G8. Planned fixture/closure: Mount two independent Game owners; change store/read projection and dispose/rebind; assert no canonical mutation, stale view or deep proxy; observe actual result states. Priority candidate PRIO-2; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-SMR01 | 284 | Pinia становится вторым источником Game state | Критический | 6, 11, 12 |
| TS-SMR02 | 285 | Deep proxy или mutable alias повреждает Game/resources | Критический | 6, 11, 13 |
| TS-SMR03 | 286 | Устаревшие операции и ID после смены/restore | Высокий | 6, 7, 11, 13 |
| TS-SMR04 | 287 | Путаница draft/pending/actual result | Высокий | 6, 11, 13 |
| TS-SMR05 | 288 | Избыточные projections, частые updates, GC | Высокий | 5.21, 11, 13 |
| TS-SMR06 | 289 | Session state и подписки не очищаются | Высокий | 6, 11, 13 |
| TS-SMR07 | 290 | Неверная persistence policy и потеря настроек | Высокий | 5.16, 9, 11 |
| TS-SMR08 | 291 | UI history/DevTools ошибочно используются для Game restore | Высокий | 6, 11, 13 |
| TS-SMR09 | 292 | Несовместимость Pinia 4, peer devtools, Vue и TS | Высокий | 5.19, 5.22, 9 |
| TS-SMR10 | 293 | Избыточные stores, циклы и скрытые watchers | Средний | 6, 12 |

### [5.13 13-input-technologies.md](../05-tech-stack/13-input-technologies.md)

Route: 8.13/17 · Core Input / Match · G4/G8. Planned fixture/closure: Browser focus/pointer lock, held and one-shot input at tick boundaries, rebind and context change; assert fence, fresh press and exact counts. Priority candidate PRIO-0; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-INR01 | 290 | Зависший локальный ввод при blur/lock/context loss | Критический | 6, 7, 11, 13 |
| TS-INR02 | 291 | Потеря или дублирование one-shot/delta между ticks | Критический | 6, 11, 13 |
| TS-INR03 | 292 | Pointer Lock отказ, reacquire и raw incompatibility | Высокий | 6, 11, 13 |
| TS-INR04 | 293 | Layout/IME и конфликт bindings | Высокий | 5.18, 6, 11 |
| TS-INR05 | 294 | Browser shortcut и недоступная keyboard navigation | Высокий | 5.18, 13 |
| TS-INR06 | 295 | Непреднамеренное действие при UI/context transition | Высокий | 6, 11, 13 |
| TS-INR07 | 296 | Camera permissions/visibility и anomalous up | Высокий | 6, 11 |
| TS-INR08 | 297 | Mouse units, wheel normalization и device variation | Высокий | 11, 13 |
| TS-INR09 | 298 | Input latency, event backlog, worker exchange | Высокий | 5.21, 11, 13 |
| TS-INR10 | 299 | Listener leaks, portal/focus и fullscreen | Высокий | 6, 11, 13 |

### [5.14 14-audio-technologies.md](../05-tech-stack/14-audio-technologies.md)

Route: 8.17/23 · Presentation Audio · G5/G8. Planned fixture/closure: Actual browser autoplay denial and resume, many contact events, voice cap, dispose/recreate and settings; sound not sole information. Priority candidate PRIO-2; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-AUR01 | 289 | Autoplay denial, resume and browser interruptions | Высокий | 6, 11, 13 |
| TS-AUR02 | 290 | Массовые контакты создают неограниченные voices | Высокий | 5.21, 11, 13 |
| TS-AUR03 | 291 | Decoded buffers и nodes удерживают память | Высокий | 5.15, 5.21, 6, 11 |
| TS-AUR04 | 292 | Ошибки spatial frames и listener orientation | Высокий | 6, 11, 13 |
| TS-AUR05 | 293 | Звук раскрывает недоступную информацию | Высокий | 6, 7, 11, 13 |
| TS-AUR06 | 294 | Stale/duplicate effects после restore или смены сессии | Высокий | 6, 7, 11 |
| TS-AUR07 | 295 | Недостоверное подтверждение игрового действия звуком | Высокий | 6, 11, 13 |
| TS-AUR08 | 296 | Clipping, неприятные пики и недоступная обратная связь | Высокий | 5.18, 11, 13 |
| TS-AUR09 | 297 | Codec, decode and offline resource incompatibility | Высокий | 5.15, 9, 13 |
| TS-AUR10 | 298 | Audio CPU/latency и влияние на UI/simulation | Высокий | 5.21, 11, 13 |

### [5.15 15-assets-and-resource-pipeline.md](../05-tech-stack/15-assets-and-resource-pipeline.md)

Route: 8.10/18/23 · Assets / Game catalog · G3/G5/G8. Planned fixture/closure: Load authored asset through actual loader; compare semantic sockets/units and collision independent from render asset; missing asset, compression, license and lifetime. Priority candidate PRIO-2; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-APR01 | 320 | Несогласованные размеры, оси, pivots и sockets | Критический | 6, 11, 13 |
| TS-APR02 | 321 | Визуальные ассеты становятся источником игровых правил | Критический | 6, 11, 12 |
| TS-APR03 | 322 | Ошибки PBR/color spaces и нечитаемые материалы | Высокий | 11, 13 |
| TS-APR04 | 323 | Texture/geometry compression ломает качество или loader | Высокий | 5.19, 11, 13 |
| TS-APR05 | 324 | Декодированные ресурсы превышают memory budgets | Высокий | 5.21, 11, 13 |
| TS-APR06 | 325 | Shared GPU resources освобождаются преждевременно или текут | Высокий | 6, 11, 13 |
| TS-APR07 | 326 | Base path, MIME, external URI или LFS pointers | Высокий | 9, 14, 15 |
| TS-APR08 | 327 | Загрузка обязательных ресурсов ошибочно считается завершённой | Высокий | 6, 11 |
| TS-APR09 | 328 | Несовместимость audio decode/loops | Высокий | 11, 13 |
| TS-APR10 | 329 | Нарушение лицензий, provenance или notices | Высокий | 5.22, 11, 15 |
| TS-APR11 | 330 | Рост repo/Pages delivery и затрат на хранение | Высокий | 5.21, 8, 9 |
| TS-APR12 | 331 | Невоспроизводимый export или несовместимые версии | Высокий | 5.19, 9, 11 |

### [5.16 16-storage-and-serialization.md](../05-tech-stack/16-storage-and-serialization.md)

Route: 8.13/16/21 · Game State / Core Storage · G3/G6/G8. Planned fixture/closure: Actual Blueprint and trusted checkpoint fixtures; invalid/oversize/version/quota/migration/concurrent operations; verify atomicity, fresh IDs, resource cost and no alias. Priority candidate PRIO-0; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-SSR01 | 324 | Blueprint импорт обходит предметные правила/дублирует ресурсы | Критический | 6, 11, 13 |
| TS-SSR02 | 325 | Недоверенный файл, чрезмерная глубина/объём, unsafe merge | Критический | 6, 11, 13 |
| TS-SSR03 | 326 | Неполное или несовместимое Game/physics восстановление | Критический | 6, 7, 11, 13 |
| TS-SSR04 | 327 | Повреждение живого состояния при неудачном restore | Критический | 6, 11, 13 |
| TS-SSR05 | 328 | Потеря локальных данных из-за quota/eviction/origin change | Высокий | 9, 11, 13 |
| TS-SSR06 | 329 | Ошибки миграций, блокировки DB и concurrent replacement | Высокий | 6, 11, 13 |
| TS-SSR07 | 330 | Неподдерживаемые definitions и silent substitutions | Высокий | 6, 11 |
| TS-SSR08 | 331 | История и временные копии превышают память/step budget | Высокий | 5.21, 8, 11 |
| TS-SSR09 | 332 | JSON precision, serialization и identity mapping | Высокий | 6, 11, 13 |
| TS-SSR10 | 333 | idb/Zod/TS/CSP incompatibility | Высокий | 5.19, 5.22, 9 |
| TS-SSR11 | 334 | Stale UI state и effects после restore | Высокий | 6, 11, 13 |
| TS-SSR12 | 335 | Ложное подтверждение записи/экспорта и ненадёжный backup | Высокий | 6, 11, 13 |

### [5.17 17-networking-technologies.md](../05-tech-stack/17-networking-technologies.md)

Route: 8.14/20/22 · Core Transport / Match · G1/G2/G3/G4/G7/G8. Planned fixture/closure: Pinned SDK public adapter, authorized profile, actual physical devices and ordered frames; invalid origin/payload, interruption, cleanup, scope and native HOL. Priority candidate PRIO-0; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-NTR01 | 317 | Direct connectivity unavailable across restrictive networks without TURN | Critical | 7, 8, 11, 13 |
| TS-NTR02 | 318 | Public signaling availability, terms or rate limits | Critical | 5.19, 7, 11 |
| TS-NTR03 | 319 | Trystero delivery semantics / HOL blocking incompatible with game requirements | Critical | 7, 8, 11 |
| TS-NTR04 | 320 | Network-specific dependency or role leaks into Game | Critical | 6, 12 |
| TS-NTR05 | 321 | Malformed remote data or unsafe physics snapshot restore | Critical | 6, 7, 11, 13 |
| TS-NTR06 | 322 | Unauthorized/third endpoint, multi-tab or stale admission | High | 7, 11, 13 |
| TS-NTR07 | 323 | Cheating / hidden state leakage, false trust in encryption | High | 7, 12, 13 |
| TS-NTR08 | 324 | Backpressure, unbounded memory, stale data and bulk contention | High | 5.21, 7, 11 |
| TS-NTR09 | 325 | TURN credentials exposed or unexpected expenses | High | 7, 9, 15 |
| TS-NTR10 | 326 | Incompatible library, protocol or catalog versions | High | 5.19, 7, 9 |
| TS-NTR11 | 327 | Disconnect/reconnect and stuck participant intentions | High | 7, 11, 13 |
| TS-NTR12 | 328 | Background throttling, cross-browser and real-device discrepancies | High | 7, 11, 13 |
| TS-NTR13 | 329 | Sensitive address/invite data exposed in diagnostics | High | 7, 12 |
| TS-NTR14 | 330 | Solo accidentally initializes external network services | High | 6, 11, 13 |

### [5.18 18-localization-and-accessibility.md](../05-tech-stack/18-localization-and-accessibility.md)

Route: 8.17/23 · App / UX / Game contracts · G3/G6/G8. Planned fixture/closure: Normal UI on selected locales, exact canonical values independent of locale, invalid/ambiguous input, focus, contrast, text scale and translations. Priority candidate PRIO-2; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-LAR01 | 295 | Locale-dependent Game state or rules | Critical | 6, 11, 13 |
| TS-LAR02 | 296 | Ambiguous numeric input changes engineering value | Critical | 6, 11, 13 |
| TS-LAR03 | 297 | Critical information only through color/audio or unreadable HUD | High | 11, 13 |
| TS-LAR04 | 298 | Keyboard/focus trap and pointer lock conflicts | High | 6, 11, 13 |
| TS-LAR05 | 299 | Motion/flash reduction incomplete in combined effects | High | 11, 13 |
| TS-LAR06 | 300 | Missing translations, wrong plural forms or terminology | High | 8, 11, 15 |
| TS-LAR07 | 301 | Font glyph gaps, license or layout shift | High | 5.21, 11, 15 |
| TS-LAR08 | 302 | Overflow under zoom, scale or long strings | High | 11, 13 |
| TS-LAR09 | 303 | Vue I18n/compiler/CSP compatibility and unsafe interpolation | High | 5.19, 9, 11 |
| TS-LAR10 | 304 | False conformance claim or overreliance on automation | High | 13, 15 |

### [5.19 19-development-toolchain.md](../05-tech-stack/19-development-toolchain.md)

Route: 8.10/14 · Foundation · G1/G2/G6/G10. Planned fixture/closure: Actual clean locked install, resolved peers/engines/licenses, SFC+headless typecheck, forbidden imports, production base path and approved provider evidence; no auto upgrades. Priority candidate PRIO-0; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-DTR01 | 346 | TS7 introduced before stable Vue/lint support | High | 5.22, 9 |
| TS-DTR02 | 347 | SFC or core typecheck lacks coverage | Critical | 6, 9, 13 |
| TS-DTR03 | 348 | Browser/Node globals or indirect dependencies leak into Game | Critical | 6, 9, 12 |
| TS-DTR04 | 349 | Published peer/engine/transitive mismatch despite source ranges | High | 5.22, 9 |
| TS-DTR05 | 350 | Native bundler platform binaries/lock differences | High | 9, 14 |
| TS-DTR06 | 351 | WASM or worker build/base path incompatible | High | 9, 11, 13 |
| TS-DTR07 | 352 | Production build leaks secrets or debug artifacts | High | 9, 12, 15 |
| TS-DTR08 | 353 | Supply-chain scripts/advisories/license compliance | High | 5.22, 9, 15 |
| TS-DTR09 | 354 | Typed lint config/cost and format conflicts | Medium | 9, 12 |
| TS-DTR10 | 355 | Unnecessary toolchain complexity | Medium | 6, 9, 12 |
| TS-DTR11 | 356 | Unverified Trystero public endpoints/terms | Critical | 7, 9, 11 |
| TS-DTR12 | 357 | Stale or non-reproducible dependency versions | High | 9, 14 |

### [5.20 20-testing-and-diagnostics.md](../05-tech-stack/20-testing-and-diagnostics.md)

Route: 8.10/11/14/27 · Verification / domain owners · G1/G5/G6/G7/G9. Planned fixture/closure: Separate actual headless, native physics, browser and physical device suites; seed reproduction, declared tolerances, negative architecture and missing-evidence fixtures. Priority candidate PRIO-0; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-TDR01 | 340 | Mocks hide actual physics or integration failures | Critical | 8, 11, 13 |
| TS-TDR02 | 341 | Restore/invariants tested incompletely | Critical | 6, 11, 13 |
| TS-TDR03 | 342 | Browser automation mistaken for actual NAT/device feasibility | Critical | 7, 8, 11, 13 |
| TS-TDR04 | 343 | Core tests inherit DOM/network dependencies | Critical | 6, 9, 12 |
| TS-TDR05 | 344 | Nondeterministic tests and incorrect float tolerances | High | 11, 13 |
| TS-TDR06 | 345 | Version, native browser or WASM test incompatibility | High | 5.22, 9 |
| TS-TDR07 | 346 | Coverage or axe score falsely treated as correctness | High | 13, 15 |
| TS-TDR08 | 347 | Diagnostic overhead or wrong CPU/GPU/memory interpretation | High | 5.21, 11, 13 |
| TS-TDR09 | 348 | Shared CI variance mistaken for perf regression | High | 13, 14 |
| TS-TDR10 | 349 | Trace/log secrets or hidden state exposure | High | 12, 14 |
| TS-TDR11 | 350 | External relay flakiness blocks local test workflow | High | 7, 14 |
| TS-TDR12 | 351 | Test-only interfaces leak privileged changes into release | High | 6, 12, 15 |

### [5.21 21-performance-and-deployment.md](../05-tech-stack/21-performance-and-deployment.md)

Route: 8.15/27/28 · Performance / Release · G5/G8/G10. Planned fixture/closure: Actual W0–W3 workloads and defined hardware, frame/tick/network/heap/stall and repeated cleanup; audited production artifact, actual base path and source logs. Priority candidate PRIO-2; refine individual readiness. Owner and evidence later11/13, toolchain9, audit12, release15 as applicable.

| Original ID | Source line | Source statement | Source priority | Source gate |
| --- | ---: | --- | --- | --- |
| TS-PDR01 | 322 | 60Hz Game and dense physics exceed CPU budget | Critical | 8, 11, 13 |
| TS-PDR02 | 323 | Structural correctness sacrificed for performance | Critical | 6, 11, 12 |
| TS-PDR03 | 324 | Representative workload or hardware profile not actually tested | Critical | 8, 11, 13 |
| TS-PDR04 | 325 | Network throughput/queues incompatible with required synchronization | Critical | 7, 11, 13 |
| TS-PDR05 | 326 | GPU/CPU memory limits and context loss | High | 11, 13 |
| TS-PDR06 | 327 | History/restore and destruction burst cause stalls | High | 6, 11, 13 |
| TS-PDR07 | 328 | Main-thread congestion or Worker overhead | High | 6, 11 |
| TS-PDR08 | 329 | Startup/assets exceed transfer and memory targets | High | 9, 11, 13 |
| TS-PDR09 | 330 | Quality presets remove essential cues or change rules | High | 11, 13 |
| TS-PDR10 | 331 | Public Pages terms/quotas/visibility or unexpected costs | High | 9, 14, 15 |
| TS-PDR11 | 332 | Incompatible release/assets/base path or storage migration | High | 9, 14, 15 |
| TS-PDR12 | 333 | Incorrect metrics, profiler overhead or CI variance | High | 11, 13, 14 |

## 5. Individual critical assertion plan (5.12–5.21)

Assertion ID = source-qualified risk ID + /A01. Same status, owner review and fixture closure rules as §3. No practical PASS. Source review 5.22 cross-references prior risks, not new severity-bearing risk definitions. Plan 5.0 contains no named register. Initial scan read all23 stage5 docs; exact source registers reread in two batches.

| Risk ID | Planning step / owner | Gate | Tier | Fixture and action | Required assertion | Status |
| --- | --- | --- | --- | --- | --- | --- |
| TS-SMR01 | 8.17 / App / Match read models | G3/G6 | A/I | Actual Game command commits; change Pinia view/read model directly through permitted test seam | Canonical state only changes through Game; store has no authority, read projection matches actual committed facts | PARTIAL / NOT_RUN |
| TS-SMR02 | 8.17 / App / Match read models | G6/G8 | I/E | Pass owned scoped read snapshot and native wrapper through actual App bindings, mutate caller-owned data and dispose | No deep reactive/native proxy or mutable alias; independent Game state unchanged and owned resource release | PARTIAL / NOT_RUN |
| TS-INR01 | 8.13/17 / Core Input / Match | G4 | I/F/E | Hold control, trigger blur/lock/context loss in actual browser; interrupt Authority with queued release | Local fresh press fence, actual 250ms lease expiry and no unsafe ordinary tick; if actual neutral proof absent end, no hidden step | PARTIAL / NOT_RUN |
| TS-INR02 | 8.17 / Core Input / Match | G3 | I/P | One press and pointer delta across zero/one/multiple due ticks and frame batching | Each discrete action admitted once, delta consumed by declared input policy exactly once; no repeated effect or lost eligible input | PARTIAL / NOT_RUN |
| TS-APR01 | 8.18/23 / Assets / Game catalog | G3 | I/E | Import authored model with known physical dimensions, coordinate axes, pivots and sockets; attach two parts | Independent semantic transform/socket matches catalog and actual attachment; exact identities and predeclared geometric tolerance | PARTIAL / NOT_RUN |
| TS-APR02 | 8.16/23 / Assets / Game catalog | G6/G3 | A/I | Replace/miss visual model while same semantic catalog and Game fixture run | Same collision, permissions, cost, sockets and outcome; render metadata cannot determine Game rules; actual headless independent | PARTIAL / NOT_RUN |
| TS-SSR01 | 8.13/21 / Game State / Core Storage | G3 | I/P | Import Blueprint with repeated IDs, illegal parts and insufficient budget; legal rebuild twice | Game revalidates, assigns fresh IDs and actual current cost exactly once; denied import has no effect | PARTIAL / NOT_RUN |
| TS-SSR02 | 8.13/21 / Game State / Core Storage | G8 | U/P | Bounded local synthetic hostile file with excessive bytes/depth, duplicate keys and prototype names | Reject before unsafe parse/merge/owned alloc as applicable; no live state, no prototype mutation; exact bounds before run | PARTIAL / NOT_RUN |
| TS-SSR03 | 8.16/21 / Game State / Core Storage | G3 | I | Trusted exact-build checkpoint and incompatible/missing field/native variant; advance original/restored | Only compatible complete checkpoint restores; actual subsequent domain state and native continuation within declared tolerance | PARTIAL / NOT_RUN |
| TS-SSR04 | 8.16/21 / Game State / Core Storage | G8/G3 | I/F | Inject failure during staged candidate restore, including native acquisition before swap | Current trusted state and ownership unchanged if candidate rejected; candidate actually released; no partial replacement | PARTIAL / NOT_RUN |
| TS-NTR01 | 8.14 / Core Transport / Match | G1/G2/G7 | N | Actual two physical computers across approved viable and restrictive routes, no TURN fallback | Record real selected route evidence and success/failure; required supported profile qualifies, restrictive failures explicit, no universal NAT claim | PARTIAL / BLOCKED |
| TS-NTR02 | 8.14 / Core Transport / Match | G2 | PLAN/N | Review actual approved candidate signaling/STUN terms, limits, privacy and permitted use; authorized viable setup attempts later | Explicit approved no-mandatory-cost profile and measured route behavior; if absent no activation; no invented approval | PARTIAL / BLOCKED |
| TS-NTR03 | 8.14 / Core Transport / Match | G1 | N/B | Pinned actual SDK action on ordered logical lane, max legal units, bulk interleave and delayed settlement | Actual order/origin and one unresolved send custody; mandatory observation/HOL within declared candidate bounds or transport fails qualification | PARTIAL / BLOCKED |
| TS-NTR04 | 8.10/16 / Core Transport / Match | G6 | A/I | Actual AST/type/declaration/SFC graph including transitive imports, run two independent headless Game instances | Game only allowed Engine semantic dependencies; no network/role/DOM/SDK types/runtime; actual Solo no transport | PARTIAL / NOT_RUN |
| TS-NTR05 | 8.13/20 / Core Transport / Match | G3/G8 | U/P/I | Malformed synthetic remote payloads, wrong binding/scope and purported full checkpoint through actual protocol | Reject before unsafe Game/native restore; strict closed schema and current origin/permission; no canonical mutation | PARTIAL / NOT_RUN |
| TS-LAR01 | 8.17/23 / App / UX / Game contracts | G3/G6 | A/I | Same semantic fixture under two UI locales and numeric formats, run actual Game commands | Identical canonical quantities, keys, permissions and results; locale only display/input parsing, no Game rule dependency | PARTIAL / NOT_RUN |
| TS-LAR02 | 8.17/23 / App / UX / Game contracts | G3 | U/E/I | Enter ambiguous localized numeric strings and boundaries via actual UI | Ambiguous or invalid strings not silently transformed into engineering values; accepted normalized value matches displayed confirmation and Game validation | PARTIAL / NOT_RUN |
| TS-DTR02 | 8.10 / Foundation | G6 | A | Seed intentional type violation in actual SFC and one in core TS file in isolated test fixture | Configured CI/typecheck rejects both independently, clean valid build passes; actual coverage of source and declarations | PARTIAL / NOT_RUN |
| TS-DTR03 | 8.10 / Foundation | G6 | A/I | Seed forbidden direct/type/dynamic/reexport/alias browser or network import in Game and transitive fixture | Actual architecture resolver rejects each, headless valid Game loads and steps without DOM/network | PARTIAL / NOT_RUN |
| TS-DTR11 | 8.14 / Foundation | G2/G1 | PLAN/N | Inspect actual published SDK/default endpoints, provider terms and approved profile, run only authorized isolated connection later | No hidden default endpoint or unapproved provider activation; actual configured endpoints match approved profile; absent approval BLOCKED | PARTIAL / BLOCKED |
| TS-TDR01 | 8.11/27 / Verification / domain owners | G5/G9 | I | Run actual native physics split and integrated Game semantic command fixture separate from mocks | Actual committed graph/native body and outcome match independent oracle; mocks cannot satisfy native/integration assertions | PARTIAL / NOT_RUN |
| TS-TDR02 | 8.16/27 / Verification / domain owners | G3/G8 | I/F | Trusted complete checkpoint at coherent boundary and failed staged restore; continue original and restored | Exact discrete invariants, physical continuation tolerance and actual resource cleanup; rejected candidate no effect | PARTIAL / NOT_RUN |
| TS-TDR03 | 8.14/27 / Verification / domain owners | G1/G2/G7 | N | Separate browser automation from actual two physical computers on approved viable profile | Real route, join/start and peer observation recorded; browser mock or isolated contexts cannot substitute | PARTIAL / BLOCKED |
| TS-TDR04 | 8.10/16 / Verification / domain owners | G6 | A/I | Actual core test runner headless, forbidden dependency fixtures and two independent Game instances | No DOM/network shim required for Game; forbidden source/type edges rejected; real init/step/dispose | PARTIAL / NOT_RUN |
| TS-PDR01 | 8.15 / Performance / Release | G5 | B | Actual W1/W2 native physics/runner at 60Hz dense fixture, target hardware and profile | Per-run p95/p99 tick/frame and progression meet candidate5.21/7.47, no hidden debt catch-up; unknown/fail retained | PARTIAL / NOT_RUN |
| TS-PDR02 | 8.11/15 / Performance / Release | G5/G3 | I/B | Run structural split, collision and budget/identity tests before and after performance optimization | Exact semantic graph, cost and authorized scope unchanged, physical tolerance predeclared; faster result cannot mask regression | PARTIAL / NOT_RUN |
| TS-PDR03 | 8.15 / Performance / Release | G5 | B | Run actual authored W1 Low/W2 Target hardware, sparse/dense topology and declared warmup/repetition | Fixture counts/hardware and per-run observations match required profile; missing required workload BLOCKED, W3 only exploratory | PARTIAL / NOT_RUN |
| TS-PDR04 | 8.15 / Performance / Release | G5/G1 | B/N | Actual W2 authorized projections, encoded frames, ordinary/bulk queues and actual transport under qualified profile | Complete scope within 8192B and cadence/rate/queue/lease bounds, no truncation or hidden reliable drop; if fails qualify alternative or block | PARTIAL / BLOCKED |

Batch count: 114 named technology rows, 28 Critical. Combined Stage5 inventory 225 definitions, 39 Critical and186 noncritical. All39 individual critical plans PARTIAL until specific executable fixture/oracle/permission closure; no runtime tests. All186 others retained with family closure route, not individual assertion-complete.

## 6. Unnumbered GDD source questions (2.1–2.10)

Original sections reproduced as quoted evidence, not new decisions. One section locator may contain multiple questions, table rows, proposals, or next-stage references; count is sections only, not risk-row total. The original text remains normative at the pinned source. Family routes are not item-level assertion closure. No actual evidence.

### [2.1 01-world-and-setting.md](../02-game-design/01-world-and-setting.md)

Owner / planning step / gate: Game design / Environment · 8.23 · G7. Concrete topic closure: Author RP-01 scenario and content review: setting, world affordances and mode boundaries against GDD, no new world/lore dependency. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L69–L78:** 8. Риски и открытые вопросы

> - Риск однообразия полигонов и недостаточно выраженной идентичности мира.
> - Риск чрезмерного масштаба при добавлении большого количества зон и аномалий.
> - Не определены происхождение мира, его размер, история, наличие NPC, фракций и объём повествования.
> - Не определены конкретные локации, структура доступа к ним, процедурная генерация и набор карт MVP.
> - Не определены точная интенсивность юмора, визуальное направление и прогрессия.
> 
> Оценки качественные; техническое прототипирование не проводилось. Решение GD-W01 согласовано, перечисленные примеры и расширения остаются предложениями.

### [2.2 02-character.md](../02-game-design/02-character.md)

Owner / planning step / gate: Game Character / Presentation · 8.12/18/23 · G3/G5. Concrete topic closure: Actual character controller on stationary, moving and rotating platforms; gravity variation, allowed equipment and controlled recovery; compare normal UI/physical outcomes. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L216–L229:** 11. Риски

> | Риск | Причина и направление проверки |
> | --- | --- |
> | Стабильность гибридного контроллера | Переходы между управляемым и динамическим состояниями, восстановление после падений |
> | Перемещение по движущимся телам | Относительные скорости, вращение, столкновения и отрыв от платформы |
> | Изменяемая гравитация | Направление опоры, камера и управление |
> | Сетевое взаимодействие | Согласованность реакций, движения, ресурсов и состояния тела |
> | PvP-баланс | Оборудование, физические воздействия, Ragdoll и временная потеря управления |
> | Чрезмерное усложнение | Избыток ресурсов, модулей и параллельных систем строительства |
> | Визуальная идентичность | Природа и образ оператора пока не выбраны |
> 
> Оценки качественные, не подтверждены тестами.

**Source L230–L237:** 12. Открытые вопросы и следующий подэтап

> Открыты: конкретные атрибуты и численный баланс; параметры и состояния контроллера; список действий и клавиши; окончательные слоты и компоненты; правила использования оборудования; модель тела; косметика; доступность модулей и пресетов; восстановление и возрождение; точный состав MVP.
> 
> Согласованные направления GD-C01–GD-C06 позволяют продолжать Game Design без утверждения этих деталей. Следующий подэтап — 2.3 World Interaction: захват, перенос, бросание объектов, инструменты, взаимодействие с механизмами, подбор предметов и инвентарь.
> 
> После обсуждения последующих подэтапов документы следует уточнить, если новые согласованные правила затрагивают персонажа. Исходный код и технические решения этим документом не утверждаются.

### [2.3 03-world-interaction.md](../02-game-design/03-world-interaction.md)

Owner / planning step / gate: Game Interaction / Core Input · 8.12/17/18 · G3/G6. Concrete topic closure: Normal ray/target/interaction fixtures including stale target, blocked reach, context switch and actual semantic validation; no presentation authority. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L342–L360:** 11. Риски и открытые вопросы

> | Риск | Направление дальнейшей проверки |
> | --- | --- |
> | Перегруженное взаимодействие | Контекстный выбор, управление и обратная связь |
> | Нестабильность захватов | Силы, точки крепления, столкновения, разрыв |
> | Одновременные воздействия | Совместная манипуляция, приоритеты, PvP |
> | Сложность инструментов | Переиспользование функций без преждевременной универсализации |
> | Конфликтующие команды | Ручное и автоматическое управление |
> | Циклические функциональные связи | Правила обновления и ограничения |
> | Дублирование и потеря предметов | Целостность переходов, стаков и операций |
> | Большое число физических тел | Агрегирование хранения и будущая оптимизация |
> | Вложенные контейнеры | Масса, объём, циклическая вложенность |
> | Избыточная логистика | Удобство строительства, различия игровых режимов |
> 
> Открыты конкретные условия захвата, ограничения дистанционных инструментов, правила заморозки, совместимость модулей, каталог устройств и предметов, критерии стаков, вместимость, доступ, порядок конфликтующих команд, интерфейс, численный баланс и состав MVP.
> 
> Технические прототипы и тесты на данном подэтапе не проводились.

### [2.4 04-construction-system.md](../02-game-design/04-construction-system.md)

Owner / planning step / gate: Game Construction / Engine · 8.11/18 · G3/G5. Concrete topic closure: Build small machine from empty assembly; valid/invalid attachment, moving surface, edit and removal; exact graph/cost and physical bounds. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L473–L490:** 16. Риски и открытые вопросы

> | Риск | Предварительный приоритет | Что проверить |
> | --- | --- | --- |
> | Объединение и разделение физических тел | Критический | Изменение топологии и физического состояния |
> | Сложные механические соединения | Критический | Устойчивость замкнутых цепей и ограничений |
> | Производительность браузера | Критический | Масштаб конструкций, число тел и коллизий |
> | Восстановление состояния | Высокий | Целостность истории, ресурсы и физические данные |
> | Конфликтующие действия | Высокий | Актуальная проверка, зависимости, права |
> | Пространственные пересечения | Высокий | Монтажные исключения и движущиеся цели |
> | Разрушение составных тел | Высокий | Нагрузки, разрывы, перерасчёт сборок |
> | Сложность редактора | Высокий | Доступность базовых действий, массовые инструменты |
> | Резервирование и заморозка | Высокий | Злоупотребления, ограничения PvP |
> 
> Приоритеты предварительные. Технические прототипы, измерения производительности и выбор физического движка не проводились.
> 
> Открыты точная семантика Construction и Assembly, параметры и типы соединений, допуски, геометрия, размеры сеток, масштабирование, правила владения при разделении и объединении, политики массовых операций, историю и восстановление, режимы строительства, ограничения PvP, физические переходы и тестовые пространства. Конкретные структуры данных, алгоритмы, ECS или иной подход, сетевые контракты и состав MVP не определены этим документом.

### [2.5 05-components-and-materials.md](../02-game-design/05-components-and-materials.md)

Owner / planning step / gate: Game Catalog / Assets · 8.13/18/23 · G3/G5. Concrete topic closure: Close actual catalog definitions and relation vs component mapping, finite material/physical parameters; normal assembly and cost fixtures, authored assets checked separately. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L52–L55:** Риски и открытые вопросы

> Чрезмерная универсализация, несовместимые комбинации, сложность конфигурации. Не выбираются ECS, OOP или конкретная структура классов.

**Source L77–L80:** Риски и открытые вопросы

> Дублирование признаков, противоречивая классификация, чрезмерная сложность фильтров. Категории и их границы не окончательны.

**Source L106–L109:** Риски и открытые вопросы

> Детализация многослойности, контактных свойств и деградации, баланс аномалий, производительность. Полный набор физических свойств не обязателен для MVP.

**Source L134–L137:** Риски и открытые вопросы

> Численная нестабильность, большие отношения масс, стоимость пересчёта свойств, производительность. Поддержка движком и глубина физики не проверены.

**Source L160–L163:** Риски и открытые вопросы

> Генерация геометрии, перестроение коллизий и креплений, пересчёт свойств, производительность. Конкретные ограничения зависят от будущих тестов.

**Source L187–L190:** Риски и открытые вопросы

> Зависимости параметров, нарушение сохранения ресурсов и физической целостности, балансировка. Значения и конкретные пресеты не утверждены.

**Source L213–L216:** Риски и открытые вопросы

> Расчёт нагрузок внутри жёстких сборок, разрушение несущих деталей, масштаб сооружений. Детальная модель передачи нагрузок отложена до 2.6 и 2.11.

**Source L241–L244:** Риски и открытые вопросы

> Замкнутые цепи, конфликтующие ограничения, нагрузка на решатель, согласованность физической и упрощённой передачи. Детали реализации не выбраны.

**Source L269–L272:** Риски и открытые вопросы

> Циклические сигналы, зависимости, частичные отказы, производительность активных устройств. Энергетика и автоматизация будут уточнены в 2.8 и 2.9.

**Source L298–L301:** Риски и открытые вопросы

> Вложенность, зависимости, дублирование массы и ресурсов, детализация внутренних повреждений. Конкретные слоты и физическая агрегация не утверждены.

**Source L326–L329:** Риски и открытые вопросы

> Сложность редактора, пользовательские данные и логика, версии, циклические зависимости, произвольная геометрия. Формат обмена, ограничения и состав MVP открыты.

**Source L354–L357:** Риски и открытые вопросы

> Комбинаторная сложность интерфейсов, конфликтующие ограничения, динамические изменения и чрезмерное количество адаптеров. Конкретные стандарты не определены.

**Source L381–L384:** Риски и открытые вопросы

> Разрастание контента, совместимость версий, сложность пользовательских определений. Схема данных, состав каталога и правила доступности остаются открытыми.

**Source L395–L409:** 17. Открытые вопросы следующих этапов

> - 2.6 Physics System: глубина симуляции, динамические тела, ограничения, контактные модели, стабильность, нагрузки, агрегация.
> - 2.7 Machines & Transport: модели движения и управления машинами.
> - 2.8 Energy System: энергетические интерфейсы, накопление, потребление, потери.
> - 2.9 Logic & Automation: сигналы, управляющая логика, циклы, допустимые пользовательские операции.
> - 2.11 Damage & Destruction: повреждения материалов, компонентов, модулей и соединений, структурные отказы.
> - 2.12 Anomalies: явные правила нестандартного физического поведения.
> - 2.13 Environment: взаимодействие со средой.
> - 2.14–2.16: режимы, доступность, ресурсы, прогрессия, Blueprint и обмен описаниями.
> - 2.17 MVP: минимальный набор компонентов, геометрий, материалов и возможностей.
> - 3–7: арт, UI/UX, технологии, архитектура и независимый сетевой слой.
> 
> Не утверждены численные характеристики, точные стандарты интерфейсов, каталог контента, алгоритмы расчёта, формат пользовательских определений, технологии, программная архитектура и ограничения производительности. Техническое прототипирование не проводилось.

### [2.6 06-physics-system.md](../02-game-design/06-physics-system.md)

Owner / planning step / gate: Engine / Game Physics · 8.11/15 · G3/G5. Concrete topic closure: Actual native rigid bodies/constraints/compound/split/contact/restore and load fixtures with declared tolerance, no invented solver facts. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L51–L54:** Риски и открытые вопросы

> Глубина симуляции, точность, совместимость специализированных моделей и стоимость вычислений.

**Source L70–L73:** Риски и открытые вопросы

> Переходы типов, столкновения управляемых тел и динамических объектов.

**Source L89–L92:** Риски и открытые вопросы

> Частота, число подшагов, планирование обновлений, воспроизводимость и поведение при перегрузке.

**Source L108–L111:** Риски и открытые вопросы

> Согласованность непрерывных и дискретных воздействий, ограничения величин и аномальные исключения.

**Source L127–L130:** Риски и открытые вопросы

> Большие отношения масс, обновление тензора инерции, согласование с аномалиями.

**Source L146–L149:** Риски и открытые вопросы

> Проскакивание быстрых объектов, сложность коллайдеров, стоимость широких и узких проверок, поддержка движком.

**Source L165–L168:** Риски и открытые вопросы

> Устойчивость контактов, сцепление транспорта, трение в сложных механизмах.

**Source L184–L187:** Риски и открытые вопросы

> Конфликтующие ограничения, устойчивость решателя, допустимые типы и параметры.

**Source L203–L206:** Риски и открытые вопросы

> Стоимость перестроения, внутренние нагрузки, соответствие контактов деталям и ограничения движка.

**Source L222–L225:** Риски и открытые вопросы

> Неоднозначное распределение нагрузки по циклическим структурам, стоимость расчёта и ложные разрушения. Требуется прототипирование.

**Source L241–L244:** Риски и открытые вопросы

> Перестроение активных ограничений, перераспределение движения, внезапные коллизии, стоимость частых изменений.

**Source L260–L263:** Риски и открытые вопросы

> Замкнутые передачи, обратное воздействие нагрузок, энергетическая согласованность.

**Source L279–L282:** Риски и открытые вопросы

> Сочетание нескольких полей, стоимость пространственных расчётов, устойчивость.

**Source L298–L301:** Риски и открытые вопросы

> Устойчивость на движущихся поверхностях, взаимодействие тел с персонажем, переходы режимов.

**Source L317–L320:** Риски и открытые вопросы

> Большие скорости и массы, длинные цепи, замкнутые ограничения, аномальные поля.

**Source L336–L339:** Риски и открытые вопросы

> Ошибочное засыпание, пропущенные взаимодействия, сложные коллизии и стоимость пробуждения. Нужны браузерные бенчмарки.

**Source L355–L358:** Риски и открытые вопросы

> Расход памяти, целостность восстановления, скрытое состояние решателя и воспроизводимость. История действий сама по себе не гарантирует точного восстановления.

**Source L374–L377:** Риски и открытые вопросы

> Конфликтующие модификаторы, энергетические исключения, порядок применения и стоимость вычислений.

### [2.7 07-machines-and-transport.md](../02-game-design/07-machines-and-transport.md)

Owner / planning step / gate: Game Machines / Engine · 8.12/18/19 · G3/G5. Concrete topic closure: Build and drive a small ground assembly, test control/motor/joint limits and damage on actual physics; other mobility deferred. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L49–L52:** Риски и открытые вопросы

> Определение границ машины, сложные комбинации механизмов, сохранение индивидуальности деталей.

**Source L68–L71:** Риски и открытые вопросы

> Динамическая классификация, пересекающиеся категории, отсутствие искусственных ограничений.

**Source L87–L90:** Риски и открытые вопросы

> Устойчивость контактов, сцепление, производительность сложных механизмов.

**Source L106–L109:** Риски и открытые вопросы

> Устойчивость полёта, управление произвольными конфигурациями, стоимость расчёта.

**Source L125–L128:** Риски и открытые вопросы

> Устойчивость плавания, модель объёма, взаимодействие с поверхностью воды.

**Source L144–L147:** Риски и открытые вопросы

> Совмещение с общей физикой, ограничения, энергетическая согласованность.

**Source L163–L166:** Риски и открытые вопросы

> Модели тяги, потери, реактивные воздействия, согласование с Energy System.

**Source L182–L185:** Риски и открытые вопросы

> Замкнутые передачи, обратные нагрузки, потери и численная устойчивость.

**Source L201–L204:** Риски и открытые вопросы

> Стабильность ограничений, сцепление, настройка произвольных конструкций.

**Source L220–L223:** Риски и открытые вопросы

> Конфликты источников управления, права доступа, согласование с автоматизацией.

**Source L239–L242:** Риски и открытые вопросы

> Конфликтующие команды, циклические зависимости, удобство конфигурации.

**Source L258–L261:** Риски и открытые вопросы

> Конфликты управления, выход и перемещение оператора, повреждение управляющего места.

**Source L277–L280:** Риски и открытые вопросы

> Безопасные пределы вычислений, обратная связь, конфликты с ручным управлением.

**Source L296–L299:** Риски и открытые вопросы

> Стоимость диагностики, точность оценок, чрезмерная сложность интерфейса.

**Source L315–L318:** Риски и открытые вопросы

> Злоупотребления режимными инструментами, сохранение состояния и ресурсов.

**Source L334–L337:** Риски и открытые вопросы

> Изменение доступных функций, сохранение связей и ресурсов, перестроение движущихся конструкций.

### [2.8 08-energy-system.md](../02-game-design/08-energy-system.md)

Owner / planning step / gate: Game Energy · 8.13/19 · G3. Concrete topic closure: Energy graph fixture with generation, storage, transfer, work, depletion and disconnect; exact grant/consumption conservation and no duplicate debit. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L47–L50:** Риски и открытые вопросы

> Единицы, масштабы, точность расчётов, порядок взаимодействия с физикой.

**Source L66–L69:** Риски и открытые вопросы

> Границы моделей, учёт одной и той же энергии, доступность типов в MVP.

**Source L85–L88:** Риски и открытые вопросы

> Согласование с ресурсами, средой, физической работой и режимными исключениями.

**Source L104–L107:** Риски и открытые вопросы

> Согласование зарядки и разрядки, изменение ёмкости при повреждении, энергетическая целостность.

**Source L123–L126:** Риски и открытые вопросы

> Пусковые режимы, минимальная рабочая мощность, частичное обеспечение и вычислительная согласованность.

**Source L142–L145:** Риски и открытые вопросы

> Перестроение сетей, циклы, ограниченные соединения, пространственные эффекты.

**Source L161–L164:** Риски и открытые вопросы

> Однозначность распределения, обратные зависимости, колебания нагрузки, ограничения маршрутов передачи.

**Source L180–L183:** Риски и открытые вопросы

> Сопряжение механических и электрических моделей, циклы преобразования, двойной учёт.

**Source L199–L202:** Риски и открытые вопросы

> Сложность совместимости, разные типы энергии, пользовательские интерфейсы.

**Source L218–L221:** Риски и открытые вопросы

> Баланс, численная устойчивость, согласование с тепловой моделью.

**Source L237–L240:** Риски и открытые вопросы

> Конфликты приоритетов, циклы отключения/включения, сценарии отказа.

**Source L256–L259:** Риски и открытые вопросы

> Стоимость теплообмена, согласование с потерями, баланс перегрева.

**Source L275–L278:** Риски и открытые вопросы

> Стоимость анализа, достоверность прогнозов, удобство сложных сетей.

**Source L294–L297:** Риски и открытые вопросы

> Баланс, взаимодействие с обычными сетями, замкнутые преобразования и явность исключений.

### [2.9 09-logic-and-automation.md](../02-game-design/09-logic-and-automation.md)

Owner / planning step / gate: Game Signals · 8.13/19 · G3. Concrete topic closure: Signal graph with feedback, stale/disconnected source, conflicting input, causal tick and actual actuator response; bounded evaluation and permissions. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L49–L52:** Риски и открытые вопросы

> Сложность объединения способов управления, зависимости и порядок исполнения.

**Source L68–L71:** Риски и открытые вопросы

> Неоднозначные преобразования, размер данных, недействительные ссылки.

**Source L87–L90:** Риски и открытые вопросы

> Циклы, динамическая топология, стоимость распространения сигналов.

**Source L106–L109:** Риски и открытые вопросы

> Разрастание каталога и дублирование функций, совместимость блоков.

**Source L125–L128:** Риски и открытые вопросы

> Стоимость измерений, доступность информации, обработка отсутствующих объектов.

**Source L144–L147:** Риски и открытые вопросы

> Конфликтующие контроллеры, состояние, зависимости и ограничения ресурсов.

**Source L163–L166:** Риски и открытые вопросы

> Сложность редакторов, изоляция выполнения, удобство, доступность в MVP.

**Source L182–L185:** Риски и открытые вопросы

> Семантика циклов и событий, порядок вычислений, задержки, воспроизводимость и бюджеты.

**Source L201–L204:** Риски и открытые вопросы

> Расход памяти, полнота восстановления, совместимость версий программ.

**Source L220–L223:** Риски и открытые вопросы

> Повторное срабатывание, лавины событий, циклические зависимости.

**Source L239–L242:** Риски и открытые вопросы

> Накопление событий, обработка паузы и восстановление временного состояния.

**Source L258–L261:** Риски и открытые вопросы

> Колебания, задержки, насыщение исполнительных устройств, устойчивость.

**Source L277–L280:** Риски и открытые вопросы

> Конфликт нескольких операторов, неоднозначность приоритетов, резкие изменения команд.

**Source L296–L299:** Риски и открытые вопросы

> Безопасность исполнения, исчерпание ресурсов, справедливое распределение бюджета, восстановление состояния.

**Source L315–L318:** Риски и открытые вопросы

> Объём журналов, вычислительная нагрузка, доступность данных, режимные ограничения.

**Source L334–L337:** Риски и открытые вопросы

> Совместимость версий, циклические зависимости, перенос ссылок и состояния.

### [2.10 10-combat-system.md](../02-game-design/10-combat-system.md)

Owner / planning step / gate: Game Combat / Modes · 8.13/19/22 · G3/G4/G7. Concrete topic closure: Actual allowed attack/hit/component damage, friendly/phase restrictions, character and machine effects, energy/cost and actual Arena outcome. Source section identities = path + heading line at pinned revision; no numbered risk ID assigned. All sections PARTIAL / OPEN; exact individual item-level severity and assertion mapping still required when source includes multiple questions. Historical wording preserved below (including historical stage routing, not current instruction).

**Source L48–L51:** Риски и открытые вопросы

> Согласование боевых эффектов с физикой, баланс и производительность.

**Source L67–L70:** Риски и открытые вопросы

> Границы взаимодействий, нейтральные объекты, правила режимов.

**Source L86–L89:** Риски и открытые вопросы

> Баланс комбинаций, совместимость, состав каталога и MVP.

**Source L105–L108:** Риски и открытые вопросы

> Пересечения эффектов, согласованность с физикой, вычислительная стоимость.

**Source L124–L127:** Риски и открытые вопросы

> Быстрые объекты, точность обнаружения, повторное применение одного эффекта.

**Source L143–L146:** Риски и открытые вопросы

> Доступность информации, баланс автоматизации, конфликт управляющих действий.

**Source L162–L165:** Риски и открытые вопросы

> Баланс доступности, сохранение ресурсов, согласование с Energy System.

**Source L181–L184:** Риски и открытые вопросы

> Двойной учёт, последовательность эффектов, частичные отказы.

**Source L200–L203:** Риски и открытые вопросы

> Баланс защиты и воздействий, взаимодействие нескольких защитных эффектов.

**Source L219–L222:** Риски и открытые вопросы

> Отзывчивость управления, баланс персонажа и машин, физические реакции.

**Source L238–L241:** Риски и открытые вопросы

> Сложность пользовательских комбинаций, конфликты управления, частичные отказы.

**Source L257–L260:** Риски и открытые вопросы

> Стоимость симуляции окружения, правила повреждения и режимные ограничения.

**Source L276–L279:** Риски и открытые вопросы

> Согласованность режимов, разрешения, предотвращение злоупотреблений.

**Source L295–L298:** Риски и открытые вопросы

> Доминирующие комбинации, разница возможностей персонажа и техники, сложность настройки.

**Source L314–L317:** Риски и открытые вопросы

> Читаемость сложного боя, объём диагностической информации, производительность.

Batch count: 10 documents; 98 nonempty source sections. No numbered GDD risk definitions in this batch.

## 7. Unnumbered GDD source questions (2.11–2.19)

Same method as §6. Named review table excluded from unnumbered count to avoid counting it twice; actual source rows preserved separately below.

### [2.11 11-damage-and-destruction.md](../02-game-design/11-damage-and-destruction.md)

Owner / step / gate: Game Damage / Structure / Engine · 8.11/19 · G3/G5. Topic closure: Apply legal damage to particular part/link, break last rigid path and observe actual body split, continuity and cost/outcome; no visual-only damage or arbitrary fragmentation. All source sections PARTIAL / OPEN, not individual item closure.

**Source L49–L52:** Риски и открытые вопросы

> Двойной учёт повреждений, сложность зависимостей, согласованность разных уровней.

**Source L68–L71:** Риски и открытые вопросы

> Комбинации эффектов, совместимость с материалами, баланс.

**Source L87–L90:** Риски и открытые вопросы

> Адресуемость деталей внутри составных тел, стоимость хранения и обновления состояния.

**Source L106–L109:** Риски и открытые вопросы

> Связь с прочностью и тепловой моделью, стоимость детализации.

**Source L125–L128:** Риски и открытые вопросы

> Оценка нагрузок внутри составного тела, циклы графа, локальное перестроение и момент разрыва.

**Source L144–L147:** Риски и открытые вопросы

> Цепочки зависимостей, циклы отказов, восстановление функций.

**Source L163–L166:** Риски и открытые вопросы

> Неоднозначность нагрузок в циклических конструкциях, ложные разрушения, лавинообразные изменения.

**Source L182–L185:** Риски и открытые вопросы

> Сложность геометрии, рост числа тел и коллайдеров, наследование свойств и связей.

**Source L201–L204:** Риски и открытые вопросы

> Перестроение коллизий, стабильность ограничений, изменение геометрии и производительность.

**Source L220–L223:** Риски и открытые вопросы

> Каскадные отказы, циклы, повторное применение эффектов, вычислительный бюджет.

**Source L239–L242:** Риски и открытые вопросы

> Достоверность контактных данных, численный шум, повторяющиеся контакты и игровой баланс.

**Source L258–L261:** Риски и открытые вопросы

> Рост числа тел, стоимость коллизий, управление остатками, сохранение состояния.

**Source L277–L280:** Риски и открытые вопросы

> Баланс персонажа и машин, отзывчивость управления, переходы физического состояния.

**Source L296–L299:** Риски и открытые вопросы

> Учёт ресурсов, восстановление связей и функций, ремонт в активной симуляции.

**Source L315–L318:** Риски и открытые вопросы

> Идентичность остатков, ресурсы, корректное завершение существования объекта.

**Source L334–L337:** Риски и открытые вопросы

> Лавинообразное образование обломков, стоимость перестроения, производительность и согласованность состояния.

### [2.12 12-anomalies.md](../02-game-design/12-anomalies.md)

Owner / step / gate: Game Anomaly / Engine · 8.13/19/23 · G3/G5. Topic closure: Author local gravity field with boundary, entry/exit and affected bodies; check actual force/control, scope and energy policy, defined overlap behavior; other anomalies deferred. All source sections PARTIAL / OPEN, not individual item closure.

**Source L47–L50:** Риски и открытые вопросы

> Конфликтующие модификаторы, предсказуемость, согласованность с общей симуляцией.

**Source L66–L69:** Риски и открытые вопросы

> Сочетание источников, изменение состояния при разрушении, область действия.

**Source L85–L88:** Риски и открытые вопросы

> Разрастание масштаба проекта, совместимость эффектов, баланс.

**Source L104–L107:** Риски и открытые вопросы

> Пространственные запросы, перекрытия полей, границы воздействия, стоимость расчётов.

**Source L123–L126:** Риски и открытые вопросы

> Стабильность на границах поля, вращение составных тел, энергетический баланс.

**Source L142–L145:** Риски и открытые вопросы

> Численная устойчивость, большие отношения масс, сохранение или изменение импульса по явным правилам.

**Source L161–L164:** Риски и открытые вопросы

> Пересечения геометрии, связанные тела, перенос движения и состояния.

**Source L180–L183:** Риски и открытые вопросы

> Согласованность времени, взаимодействие объектов, ресурсы, воспроизводимость и сложность восстановления.

**Source L199–L202:** Риски и открытые вопросы

> Совместимость материалов, состояние, баланс и стоимость расчёта.

**Source L218–L221:** Риски и открытые вопросы

> Пределы конфигурации, энергетические требования, совместимость с автоматизацией.

**Source L237–L240:** Риски и открытые вопросы

> Неоднозначность комбинаций, зависимость от порядка, экстремальные значения, циклические зависимости.

**Source L256–L259:** Риски и открытые вопросы

> Баланс, доминирующие комбинации, энергетические циклы и эксплуатация исключений.

**Source L275–L278:** Риски и открытые вопросы

> Численная нестабильность, резкие переходы, воспроизводимость и баланс.

**Source L294–L297:** Риски и открытые вопросы

> Сложность визуализации перекрытий, стоимость диагностики и доступность информации.

### [2.13 13-environment.md](../02-game-design/13-environment.md)

Owner / step / gate: Game Environment / Assets · 8.23 · G5/G7. Topic closure: Author RP-01 terrain, zones, collision and spawn fixtures, drive/build across surfaces and check Arena access and readable landmarks within target workload. All source sections PARTIAL / OPEN, not individual item closure.

**Source L48–L51:** Риски и открытые вопросы

> Масштаб мира, повторное использование карт, требования различных режимов.

**Source L67–L70:** Риски и открытые вопросы

> Стоимость коллизий, изменение геометрии, сохранение изменений.

**Source L86–L89:** Риски и открытые вопросы

> Количество объектов, совмещение возможностей, адресуемость.

**Source L105–L108:** Риски и открытые вопросы

> Совместимость объектов среды и компонентов, проверки доступности.

**Source L124–L127:** Риски и открытые вопросы

> Стоимость разрушения окружения, границы карты, изменения опор и коллизий.

**Source L143–L146:** Риски и открытые вопросы

> Согласование движения, энергии, теплообмена и аномалий.

**Source L162–L165:** Риски и открытые вопросы

> Предсказуемость условий, производительность, влияние на управление машинами.

**Source L181–L184:** Риски и открытые вопросы

> Плавучесть сложной геометрии, переход через поверхность, устойчивость транспорта.

**Source L200–L203:** Риски и открытые вопросы

> Границы зон, составные тела, изменение движения персонажа.

**Source L219–L222:** Риски и открытые вопросы

> Баланс, читаемость опасностей, воспроизводимость.

**Source L238–L241:** Риски и открытые вопросы

> Исчерпание и восполнение, сохранение ресурсов, совместимость режимов.

**Source L257–L260:** Риски и открытые вопросы

> Потеря объектов, устойчивость симуляции, справедливость режимных ограничений.

**Source L276–L279:** Риски и открытые вопросы

> Полнота состояния, версии определения мира, объём истории и целостность восстановления.

**Source L295–L298:** Риски и открытые вопросы

> Сложность редактора, зависимости контента, версии и допустимость пользовательских миров.

**Source L314–L317:** Риски и открытые вопросы

> Большие карты, плотность физических объектов, пробуждение тел, стоимость изменяемой геометрии.

### [2.14 14-game-modes.md](../02-game-design/14-game-modes.md)

Owner / step / gate: Game Modes / Match · 8.13/21/22 · G3/G4/G7. Topic closure: Finalize mode phase/permissions, budget/defeat/draw/respawn precedence then exercise actual Solo and physical shared Sandbox/Arena; interruption not victory. All source sections PARTIAL / OPEN, not individual item closure.

**Source L49–L52:** Риски и открытые вопросы

> Согласованность ограничений и общих механик.

**Source L68–L71:** Риски и открытые вопросы

> Границы свободы, производительность, злоупотребление инструментами.

**Source L87–L90:** Риски и открытые вопросы

> Баланс, продолжительность подготовки, конфликт строительства и боя.

**Source L106–L109:** Риски и открытые вопросы

> Объективность оценки, разнообразие решений, сложность контента.

**Source L125–L128:** Риски и открытые вопросы

> Конфликты совместных действий, доступ к объектам, сложность сценариев.

**Source L144–L147:** Риски и открытые вопросы

> Несовместимые настройки, объём конфигурации, валидация.

**Source L163–L166:** Риски и открытые вопросы

> Границы полномочий, смена управляемого объекта, определение результата.

**Source L182–L185:** Риски и открытые вопросы

> Переходы состояний, сохранение результатов и ресурсов, прекращение игры.

**Source L201–L204:** Риски и открытые вопросы

> Затягивание подготовки, одновременные действия, переходы фаз.

**Source L220–L223:** Риски и открытые вопросы

> Однозначность оценки, зависимости, обход условий.

**Source L239–L242:** Риски и открытые вопросы

> Однозначность победы, ничьи, конфликт условий.

**Source L258–L261:** Риски и открытые вопросы

> Безопасное появление, баланс, сохранение ресурсов.

**Source L277–L280:** Риски и открытые вопросы

> Непротиворечивость ограничений, валидация, справедливость.

**Source L296–L299:** Риски и открытые вопросы

> Субъективность сложности, баланс, прозрачность.

**Source L315–L318:** Риски и открытые вопросы

> Корректность статистики, объём хранения, границы доверия.

**Source L334–L337:** Риски и открытые вопросы

> Комбинаторная сложность, совместимость и проверка правил.

### [2.15 15-resources-and-progression.md](../02-game-design/15-resources-and-progression.md)

Owner / step / gate: Game Resources / Modes · 8.13/19/22 · G3. Topic closure: Actual permitted construction, removal, insufficient resources, repeated command and phase restrictions; exact once debit and no invented resource or grind. All source sections PARTIAL / OPEN, not individual item closure.

**Source L47–L50:** Риски и открытые вопросы

> Согласованность правил, дублирование ресурсов, сложность физической экономики.

**Source L66–L69:** Риски и открытые вопросы

> Совместимость категорий, оценка стоимости, двойной учёт.

**Source L85–L88:** Риски и открытые вопросы

> Восполнение запасов, справедливость начальных условий, дублирование.

**Source L104–L107:** Риски и открытые вопросы

> Согласованность инвентарей и мира, масса содержимого, целостность операций.

**Source L123–L126:** Риски и открытые вопросы

> Атомарность операций, параметрическая стоимость, параллельные действия участников.

**Source L142–L145:** Риски и открытые вопросы

> Масштаб производственной системы, баланс, циклы и целостность ресурсов.

**Source L161–L164:** Риски и открытые вопросы

> Дублирование ресурсов, повреждённые детали, согласование возврата и стоимости.

**Source L180–L183:** Риски и открытые вопросы

> Излишняя сложность экономики, справедливость и локальная целостность.

**Source L199–L202:** Риски и открытые вопросы

> Гринд, блокирование творчества, преимущество накопленного прогресса в PvP.

**Source L218–L221:** Риски и открытые вопросы

> Различия режимов, совместимость сохранённых конструкций, баланс.

**Source L237–L240:** Риски и открытые вопросы

> Соревновательное преимущество, доступность инструментов, понятность развития.

**Source L256–L259:** Риски и открытые вопросы

> Повторное получение наград, баланс и перенос между режимами.

**Source L275–L278:** Риски и открытые вопросы

> Версии данных, потеря локальных сохранений, доверие к импортируемой прогрессии.

**Source L294–L297:** Риски и открытые вопросы

> Доминирующие комбинации, параметрические детали, баланс бюджета и доступности.

### [2.16 16-blueprints.md](../02-game-design/16-blueprints.md)

Owner / step / gate: Game Blueprint / Core Storage · 8.13/21 · G3/G8. Topic closure: Actual save/import/recreate and invalid/oversize/compatibility cases, fresh IDs and actual cost; no native checkpoint or partial mutation. All source sections PARTIAL / OPEN, not individual item closure.

**Source L48–L51:** Риски и открытые вопросы

> Смешение описания, ресурсов и состояния.

**Source L67–L70:** Риски и открытые вопросы

> Внешние соединения, неоднозначность границ, сохранение зависимостей.

**Source L86–L89:** Риски и открытые вопросы

> Полнота описания, конфигурация против состояния, перенос ссылок.

**Source L105–L108:** Риски и открытые вопросы

> Динамическое состояние во время сохранения, внешние ссылки, неполные выборки.

**Source L124–L127:** Риски и открытые вопросы

> Атомарность, динамическая геометрия, конфликт действий участников.

**Source L143–L146:** Риски и открытые вопросы

> Некорректные данные, устаревшие проверки, стоимость крупных описаний.

**Source L162–L165:** Риски и открытые вопросы

> Дублирование, изменение цен и доступности, целостность расхода.

**Source L181–L184:** Риски и открытые вопросы

> Нарушение ссылок, версии, несогласованные параметры.

**Source L200–L203:** Риски и открытые вопросы

> Рекурсия, версии модулей, переадресация локальных связей.

**Source L219–L222:** Риски и открытые вопросы

> Миграция, потеря совместимости, обновление зависимостей.

**Source L238–L241:** Риски и открытые вопросы

> Отсутствующие определения, изменение поведения, неполная миграция.

**Source L257–L260:** Риски и открытые вопросы

> Организация большого числа описаний, локальная сохранность, версии.

**Source L276–L279:** Риски и открытые вопросы

> Размер описаний, зависимости, недоверенные данные и переносимость.

**Source L295–L298:** Риски и открытые вопросы

> Устаревшие вычисленные значения, доверие к данным, стоимость расчёта.

**Source L314–L317:** Риски и открытые вопросы

> Некорректные входные данные, исчерпание ресурсов, рекурсия и безопасность пользовательской логики.

### [2.17 17-mvp.md](../02-game-design/17-mvp.md)

Owner / step / gate: Roadmap / verification · 8.24/27/29 · G9/G10. Topic closure: Trace all22 scope rows/14 AC; actual mode evidence, exact budgets and approved infrastructure; no deferred feature as prerequisite. All source sections PARTIAL / OPEN, not individual item closure.

**Source L262–L269:** 26. Риски и открытые вопросы

> - Даже сокращённый MVP имеет значительный объём для браузерной игры.
> - Критические технические проверки: физическое строительство, устойчивость ограничений, разрушение составных тел, сохранение индивидуальных состояний и синхронизация общего игрового мира.
> - P2P зависит от сетевых условий, механизмов обнаружения участников, сигнализации и прохождения NAT. Не обещается универсальная доступность прямого соединения без платной инфраструктуры.
> - Состав кандидатного каталога и механики требуют проверки игрового цикла; выявленные необходимости сократить или изменить согласованный объём следует обсуждать отдельно.
> - Технологии, архитектура, протоколы, бюджет производительности, форматы данных, конкретные параметры и календарный план ещё не выбраны. Техническое прототипирование не проводилось.

### [2.18 18-final-game-name.md](../02-game-design/18-final-game-name.md)

Owner / step / gate: Brand / Release · 8.28 · G10. Topic closure: Name and emblem review before release, document actual availability and licenses; do not claim clearance without evidence. No nonempty matching unnumbered section; named review register below where applicable.



### [2.19 19-gdd-review.md](../02-game-design/19-gdd-review.md)

Owner / step / gate: Roadmap / domain owners · 8.9/27 · G9. Topic closure: Reconcile named review risks with source topics, maintain source rows, owner and gate; no dedup or erased question. No nonempty matching unnumbered section; named review register below where applicable.



Batch: 9 documents, 91 nonempty unnumbered sections.

## 8. Named GDD review risks

Source [2.19](../02-game-design/19-gdd-review.md); original Russian severity retained. All rows OPEN, mapping PARTIAL, assertions NOT_RUN/BLOCKED; source 'Открытый' = UNCLASSIFIED. Priorities provisional and no practical gate closed.

| Source ID | Line | Original statement | Priority | Source gate | Planning priority | Step | Owner | Gate | Concrete closure |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| R-GDD01 | 166 | Масштаб MVP, физическое строительство и разрушение составных тел | Высокий | 5 Tech Stack, 6 Architecture, 8 Roadmap, 11 Production — прототипы | PRIO-0 | 8.11/12 | Engine / Game | G5/G3 | Actual compound build/drive/break/split prototype, real native graph/body continuity and exact P11. |
| R-GDD02 | 167 | Целевой FPS, бюджеты объектов и сложность конструкций | Высокий | 5, 6, 8, 11, 13 Testing & Audit | PRIO-0 | 8.15 | Performance | G5 | Actual W1/W2 workloads and target hardware, candidate tick/frame/CPU/heap limits; W3 stress only. |
| R-GDD03 | 168 | Расхождение физики на разных компьютерах | Высокий | 6, 7 Networking, 11, 13 | PRIO-0 | 8.13/20 | Game / Match | G3/G7 | Two independent Limited projections from one Full; no deterministic cross-machine physics assumption, actual scoped application and facts. |
| R-GDD04 | 169 | Бесплатное P2P, signaling, STUN, NAT, возможная потребность в TURN | Высокий | 7, 11, 13 | PRIO-0 | 8.14 | Core Transport / Match | G1/G2 | Approved no-mandatory-cost profile and physical routes, explicit failure and no automatic TURN. |
| R-GDD05 | 170 | Полнота снимков, восстановление, история и целостность состояния | Высокий | 6, 7, 11, 13 | PRIO-0 | 8.13/16 | Game History / Match | G3/G6 | Actual trusted checkpoint continuation and separate scoped state apply; reject incompatible candidate atomically. |
| R-GDD06 | 171 | Точные правила Battle Arena, ничьи, появление, фазы и баланс | Средний | 8, 11 — детализация и игровые проверки | PRIO-1 | 8.13/22 | Game Modes | G3/G4/G7 | Close exact phase/defeat/draw/spawn/balance rules and actual terminal fixtures, interruption not fabricated result. |
| R-GDD07 | 172 | Первоначальная загрузка приложения и ресурсов при отсутствии интернета | Средний | 5, 6, 8, 11, 13 | PRIO-2 | 8.10/21 | App / Core Assets | G6/G10 | Separate actual first-load offline policy and transport-free gameplay after assets available; record supported/unsupported condition. |
| R-GDD08 | 173 | Устаревшие исторические статусы и прежнее название | Низкий | Учтено в этом индексе; дальнейшая документация использует актуальные сведения | PRIO-3 | 8.29/30 | Documentation | G9 | Audit current names and statuses against source baseline; preserve historical documents and explicit supersessions. |
| R-GDD09 | 174 | Юридическая доступность названия | Открытый | Проверка перед публичным релизом (15) | PRIO-3 | 8.28 | Release / brand | G10 | Authorized actual name availability/legal review before publication; unresolved blocks affected release. |

9 named definitions retained. No explicit Critical severity in source; High risks with foundational consequence scheduled PRIO-0, not reclassified. All individual critical-effective oracle details and exact WPs pending8.9/10–15/24/27.

## 9. Art Direction unnumbered sections

Source plan3.0 scanned, no named/unnumbered risk section; 3.1–16 reread below. Same locator method as §6. Named review table excluded from section count. No historical severity inferred where absent.

### [3.1 01-visual-style.md](../03-art-direction/01-visual-style.md)

Owner / step / gate: Art / Presentation · 8.23 · G5/G8. Topic closure: Render dense and sparse assemblies with authored style, readability, device profile and actual frame budget; compare approved visual reference. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L184–L194:** 14. Риски и следующие вопросы

> - Сохранение читаемости при большом числе компонентов и перекрывающихся эффектах.
> - Согласованность произвольных пользовательских композиций.
> - Производительность визуальных ресурсов в браузере и трудоёмкость их создания.
> - Доступность различения функций без зависимости только от цвета.
> - 3.2 Visual Identity — собственные узнаваемые признаки и визуальная иерархия.
> - 3.3–3.15 — палитра, формы, персонаж, компоненты, машины, окружение, материалы, освещение, эффекты, разрушение, аномалии, анимации и брендинг.
> 
> Техническое прототипирование не проводилось. Финальные модели, текстуры, логотип и технический стек не утверждены. Создание игровых ассетов и исходного кода не выполнялось.

### [3.2 02-visual-identity.md](../03-art-direction/02-visual-identity.md)

Owner / step / gate: Art / UX · 8.23 · G8. Topic closure: Check recognizable identity and semantic hierarchy in normal scene/HUD and small-scale assets; compare visual references, no color-only identification. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L189–L199:** 14. Риски и следующие вопросы

> - Визуальный шум при большом числе компонентов и одновременных эффектах.
> - Различение функций, принадлежности и состояния без опоры только на цвет.
> - Согласованность визуального языка при пользовательском окрашивании и произвольных сборках.
> - Читаемость маркировки на разных дистанциях и её трудоёмкость.
> - 3.3 Color Palette — конкретная цветовая система, акценты и контраст.
> - Последующие подэтапы — формы, модели, материалы, освещение, эффекты, анимации и брендинг.
> 
> Окончательные цвета, символы, маркировка, игровые модели и технические бюджеты не утверждены. Технические проверки и создание финальных ассетов не проводились.

### [3.3 03-color-palette.md](../03-art-direction/03-color-palette.md)

Owner / step / gate: Art / UX · 8.23/27 · G8. Topic closure: Test actual palette semantic contrast and distinguishability without color alone, lighting variants and overlay states. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L200–L210:** 19. Риски и следующие вопросы

> - Проверить цвета в реальном 3D-окружении, при разных материалах и освещении.
> - Проверить доступность цветовых признаков при нарушениях цветовосприятия и читаемость в насыщенных пользовательских конструкциях.
> - Уточнить различимость близких акцентов (Mechanical / Energy / Warning и Anomalous / Anomaly Active), не полагаясь исключительно на оттенок.
> - Развести косметическое окрашивание, принадлежность игроку, функциональную маркировку и текущие состояния.
> - Не утверждены конкретные цвета игроков, точная палитра окружения по зонам, цветовое пространство технических ресурсов, шейдеры и постобработка.
> - Следующий подэтап: 3.4 Shape Language.
> 
> Финальные модели, текстуры, техническая реализация и результаты проверок отсутствуют. Исходный код не изменяется в рамках этого художественного решения.

### [3.4 04-shape-language.md](../03-art-direction/04-shape-language.md)

Owner / step / gate: Art / Game Catalog · 8.18/23 · G3/G5. Topic closure: Check actual silhouettes, sockets, orientations and dimensions against semantic catalog; authored visual budget and placement. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L221–L230:** 16. Риски и следующие вопросы

> - Читаемость функциональных силуэтов при разных ракурсах и в составе произвольных пользовательских машин.
> - Согласованность визуальных и физических границ объекта, разъёмов и рабочих областей.
> - Трудоёмкость моделирования и стоимость геометрии при большом количестве экземпляров.
> - Конкретные размеры, пропорции, стандарты крепления, фаски, полигональные бюджеты, LOD и форматы ресурсов открыты.
> - Следующий подэтап: 3.5 Character Design — внешний вид оператора, экипировка и идентификация игроков.
> 
> Финальные 3D-модели не создавались, технические проверки не проводились. Исходный код не изменяется.

### [3.5 05-character-design.md](../03-art-direction/05-character-design.md)

Owner / step / gate: Character Art / Presentation · 8.17/23 · G5/G8. Topic closure: Actual operator movement, two-player distinction and readable pose/camera across normal interaction. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L240–L248:** 17. Риски и открытые вопросы

> - Читаемость персонажа, экипировки и принадлежности на разных дистанциях, в первом и третьем лице, на фоне окружения.
> - Соответствие визуальных состояний реальным игровым данным, включая повреждения и оборудование.
> - Различимость игроков при одинаковых цветах и нарушениях цветовосприятия.
> - Уточнить пропорции, геометрию, визуальные точки размещения модулей, полигональный бюджет, скелет и анимации.
> - Техническая осуществимость и производительность не проверены. Финальные 3D-модели, материалы и текстуры не созданы. Исходный код не изменяется.
> - Следующий подэтап: 3.6 Component Design — дизайн строительных и функциональных компонентов.

### [3.6 06-component-design.md](../03-art-direction/06-component-design.md)

Owner / step / gate: Assets / Catalog · 8.18/23 · G3/G5. Topic closure: Load actual component geometry, correct scale/axes/sockets, variants, instancing and semantic separation; no mesh-derived rules. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L291–L300:** 20. Инварианты и открытые вопросы

> - Визуализация следует фактической конфигурации, соединениям, движению и состоянию. Game не зависит от визуальных ресурсов, способа рендеринга, UI и сети.
> - Функциональные признаки различимы не только по цвету; косметическая окраска не скрывает значимую информацию.
> - Видимые поверхности соединения помогают игроку, но совместимость и допустимость определяет Game.
> - Параметрическая геометрия поддерживает разрешённые конфигурации без искажения функциональных признаков, где это возможно.
> - Открыты размеры, геометрические стандарты, бюджет полигонов, форматы моделей, методы генерации, визуализация связей и правила детализации.
> - Проверить читаемость в сложных пользовательских машинах, соответствие визуальной и физической геометрии, производительность массовых компонентов.
> - Финальные 3D-ассеты не созданы; техническое прототипирование не проводилось. Исходный код не изменяется.

### [3.7 07-machine-design.md](../03-art-direction/07-machine-design.md)

Owner / step / gate: Presentation / Machines · 8.18/23 · G5/G8. Topic closure: Assemble moving machine, demonstrate functional connections and control/damage feedback under camera and load. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L249–L257:** 18. Риски и открытые вопросы

> - Читаемость сложных сборок, скрытых рабочих элементов и перекрывающихся эффектов.
> - Согласованность большого количества компонентов, в том числе при различных пропорциях и окраске.
> - Корректное визуальное обновление после разрыва соединений и разделения физических сборок.
> - Производительность массовых компонентов и визуализации связей; технические бюджеты не утверждены.
> - Финальные модели и технические прототипы не созданы. Исходный код не изменяется.
> - Следующий подэтап: 3.8 Environment Design — внешний вид мира и испытательного полигона.

### [3.8 08-environment-design.md](../03-art-direction/08-environment-design.md)

Owner / step / gate: Environment Art / Game · 8.23 · G5/G7. Topic closure: Author RP-01 playable zones, correct collision, spawns and visibility, verify traversal/construction and Arena constraints. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L259–L267:** 22. Риски и открытые вопросы

> - Проверить достаточность пространства для строительства и использования наземных машин.
> - Проверить баланс Battle Arena, видимость, доступность зон и понятность границ.
> - Определить фактические размеры, геометрию, количество объектов, коллизии и технические бюджеты.
> - Проверить читаемость объектов окружения и пользовательских машин при разных условиях освещения.
> - Финальные ассеты, карта, технические прототипы и исходный код не созданы.
> - Следующий подэтап: 3.9 Materials & Textures — визуальные материалы и текстуры.

### [3.9 09-materials-and-textures.md](../03-art-direction/09-materials-and-textures.md)

Owner / step / gate: Assets / Presentation · 8.15/23 · G5. Topic closure: Real asset pipeline, texture/material color space and memory/frame measurements in W1/W2; licenses and fallback. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L312–L319:** 22. Риски и открытые вопросы

> - Проверить визуальную различимость материалов при согласованном освещении и пользовательской окраске.
> - Проверить читаемость индикаторов, бликов, свечения и аномальных эффектов в сложных сборках.
> - Определить численные пресеты, размеры и бюджеты текстур, цветовые пространства, форматы, сжатие, методы переиспользования и шейдерную реализацию на соответствующих этапах.
> - Финальные материалы и текстуры не созданы. Техническое прототипирование и проверки производительности не проводились. Исходный код не изменяется.
> - Следующий подэтап: 3.10 Lighting — освещение и визуальная атмосфера.

### [3.10 10-lighting.md](../03-art-direction/10-lighting.md)

Owner / step / gate: Presentation · 8.15/23 · G5/G8. Topic closure: Compare actual daylight preset and lower quality options, visibility and shadows with W1/W2 measured overhead. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L257–L265:** 19. Риски и открытые вопросы

> - Проверить читаемость конструкций и персонажей на фоне RP-01, при различном освещении, на разных дистанциях и уровнях качества.
> - Проверить согласованную палитру, различимость материалов и индикаторов, включая отключённые декоративные эффекты.
> - Проверить производительность динамических теней, локальных источников, отражений, контактного затенения и постобработки при большом числе деталей.
> - Определить численные параметры света, алгоритмы, бюджеты источников и теней, поддерживаемые эффекты, графические пресеты и техническую реализацию после согласования стека и проверок.
> - Финальные ассеты, освещение карты и технические прототипы не созданы. Исходный код не изменяется.
> - Следующий подэтап: 3.11 Visual Effects — общие принципы игровых эффектов.

### [3.11 11-visual-effects.md](../03-art-direction/11-visual-effects.md)

Owner / step / gate: Presentation / Game Events · 8.19/23 · G5/G8. Topic closure: Real burst effects from committed events, capped lifetimes, cleanup and readability; comfort settings do not hide required facts. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L300–L308:** 22. Риски и открытые вопросы

> - Проверить читаемость событий при множественных одновременных столкновениях, разрушениях и активных устройствах.
> - Проверить соответствие эффектов фактическому состоянию, их завершение и корректное отображение при изменении или восстановлении состояния.
> - Проверить настройки комфорта, визуальную доступность и читаемость при снижении качества.
> - Определить численные бюджеты, методы генерации, переиспользования и ограничения эффектов, шейдеры и техническую архитектуру после выбора стека.
> - Финальные эффекты, ассеты и технические прототипы не созданы. Производительность не проверена. Исходный код не изменяется.
> - Следующий подэтап: 3.12 Damage & Destruction Visuals.

### [3.12 12-damage-and-destruction-visuals.md](../03-art-direction/12-damage-and-destruction-visuals.md)

Owner / step / gate: Presentation / Structure · 8.19/23 · G3/G5/G8. Topic closure: Actual committed damage/link break and physical split; visual states track actual identity and remove obsolete effects after restore. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L286–L294:** 21. Риски и открытые вопросы

> - Проверить соответствие визуальных признаков индивидуальным повреждениям, функциональным отказам, разрывам связей и фактической топологии.
> - Проверить восстановление визуального представления при ремонте, изменении и восстановлении состояния.
> - Проверить читаемость сложных повреждённых конструкций без обязательных декоративных эффектов.
> - Уточнить отображение отдельных типов повреждений и материалов, пороги визуальных признаков, допустимую визуальную деформацию и технические бюджеты.
> - Финальные ассеты, визуальная реализация и технические прототипы не созданы. Производительность не проверена. Исходный код не изменяется.
> - Следующий подэтап: 3.13 Anomaly Visuals.

### [3.13 13-anomaly-visuals.md](../03-art-direction/13-anomaly-visuals.md)

Owner / step / gate: Presentation / Anomaly · 8.19/23 · G3/G8. Topic closure: Actual local gravity field activation/boundary, visible accessible cue and lower effects setting, no visual-driven rules. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L289–L298:** 21. Риски и открытые вопросы

> - Проверить соответствие визуальной области реальной области воздействия, направления и интенсивности фактическим игровым данным.
> - Проверить различимость нескольких одновременных воздействий, функциональных индикаторов, постоянной маркировки и активного состояния.
> - Проверить читаемость обычного и диагностического представлений на разных уровнях качества, без bloom и необязательных частиц.
> - Уточнить отображение неравномерных полей, допустимые признаки границ и направление, включая конкретные возможности генератора MVP.
> - Проверить комфорт и доступность пространственных эффектов, ограничение вспышек и визуальных искажений.
> - Конкретные шейдеры, алгоритмы, параметры эффектов и технические бюджеты не утверждены. Производительность не проверена. Финальные ассеты и исходный код не созданы.
> - Следующий подэтап: 3.14 Animation Direction.

### [3.14 14-animation-direction.md](../03-art-direction/14-animation-direction.md)

Owner / step / gate: Animation / Presentation · 8.17/23 · G5/G8. Topic closure: Verify character pose and moving machine parts reflect actual authorized states, no stale animation after restore/dispose; budget. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L308–L316:** 22. Риски и открытые вопросы

> - Проверить соответствие визуальных движений фактическому состоянию, в том числе на движущихся конструкциях и при разделении машин.
> - Проверить плавность переходов, корректное прерывание и обновление представления при восстановлении состояния.
> - Проверить читаемость первого и третьего лица, инструментов, физически обусловленных реакций и анимаций повреждения.
> - Определить формат ресурсов, визуальный скелет, методы IK, смешивания и интерполяции, способы организации анимаций и технические бюджеты после выбора технологий.
> - Анимационные ресурсы и технические прототипы не созданы. Производительность не проверена. Исходный код не изменяется.
> - Следующий подэтап: 3.15 Logo & Branding.

### [3.15 15-logo-and-branding.md](../03-art-direction/15-logo-and-branding.md)

Owner / step / gate: Brand / Release · 8.23/28 · G10. Topic closure: Check logo legibility at target sizes and actual license/name availability before publication; no legal clearance inferred. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L254–L261:** 19. Риски и открытые вопросы

> - Проверить узнаваемость, читаемость и контраст в малых размерах, на светлом и тёмном фоне и в монохромном варианте.
> - Уточнить точную геометрию эмблемы, типографику, необходимые варианты и правила использования.
> - Проверить лицензии шрифта и ресурсов; юридическую уникальность названия и символа следует проверять отдельно.
> - Финальные логотипы, файлы и техническая реализация не созданы. Исходный код и название репозитория не изменяются.
> - Следующий подэтап: 3.16 Art Direction Review.

### [3.16 16-art-direction-review.md](../03-art-direction/16-art-direction-review.md)

Owner / step / gate: Art / Verification · 8.9/23/27 · G5/G8/G10. Topic closure: Reconcile named review rows with authored asset/UI scenarios, preserve separate evidence and no scope expansion. All source sections PARTIAL / OPEN; not individual assertion closure.



Batch: 16 documents plus previously scanned plan; 15 nonempty unnumbered sections.

## 10. Named Art Direction review risks

Source [3.16](../03-art-direction/16-art-direction-review.md). No source severity column: all8 UNCLASSIFIED, not Low. Preserve original action/gate. Scheduling priority separate. All PARTIAL / OPEN; evidence pending.

| Source ID | Line | Original statement | Source gate | Source action | Planning priority | Step | Owner | Gate | Concrete closure |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| AD-R01 | 155 | Читаемость цветов, индикаторов, принадлежности объектов; различимость без опоры только на цвет | 4 UI/UX; 13 Testing & Audit | Проверить смысловые признаки, контраст, цветовую доступность и перегруженные сцены. | PRIO-2 | 8.23/27 | Art / UX | G8 | Normal dense HUD and assembly; non-color semantic cues, contrast and distinguishability under actual settings. |
| AD-R02 | 156 | Производительность массовых компонентов и произвольных сборок | 5 Tech Stack; 8 Roadmap; 11 Production; 13 Testing & Audit | Определить сценарии измерения и подтвердить бюджет после разрешённых прототипов. | PRIO-0 | 8.15 | Presentation | G5 | Measure actual W1/W2 frame, CPU/GPU and memory using dense dynamic components. |
| AD-R03 | 157 | Бюджеты полигонов, текстур, теней, отражений и частиц | 5 Tech Stack; 8 Roadmap; 11 Production | Определить целевое оборудование, качество и ограничения; проверить на браузерных сценах. | PRIO-0 | 8.15/23 | Assets / Presentation | G5 | Predeclare hardware and asset budgets then measure geometry/textures/shadows/particles separately. |
| AD-R04 | 158 | Корректное обновление визуального представления после восстановления состояния, разделения сборок и изменения событий | 6 Architecture; 11 Production; 13 Testing & Audit | Согласовать контракты представления и жизненные циклы; проверить отсутствие устаревших эффектов. | PRIO-1 | 8.16/19/23 | Presentation / Game | G3/G8 | Restore and split actual Game assembly; obsolete identity/effects removed and visual state matches scoped facts. |
| AD-R05 | 159 | Масштаб, геометрия, доступность зон и баланс RP-01 | 8 Roadmap; 11 Production; 13 Testing & Audit | Уточнить размеры и планировку, проверить строительство и Battle Arena. | PRIO-1 | 8.23 | Environment / Game | G7 | Authored RP-01 layout, valid spawn, traversable surfaces and Arena construction/combat scenarios. |
| AD-R06 | 160 | Трудоёмкость создания игровых ресурсов | 8 Roadmap; 11 Production | Определить минимальный набор ресурсов и переиспользуемые шаблоны, согласовывать изменения MVP. | PRIO-2 | 8.23/26 | Art | G9 | Inventory minimum authored assets and reuse templates, assess relative effort; no silent reduction. |
| AD-R07 | 161 | Уникальность названия и эмблемы, лицензии шрифтов и ресурсов | 11 Production; 15 Release | Проверить юридическую уникальность, лицензии и необходимые разрешения до публикации. | PRIO-3 | 8.28 | Brand / Release | G10 | Actual license manifest for fonts/assets and name/emblem review before permissioned publication. |
| AD-R08 | 162 | Визуальная доступность и комфорт; вспышки, тряска, пространственные искажения | 4 UI/UX; 13 Testing & Audit | Предусмотреть настройки комфорта и проверить сохранение значимых признаков при снижении качества. | PRIO-2 | 8.23/27 | Art / UX | G8 | Actual comfort settings reduce effects without suppressing necessary feedback; accessibility scenario. |

## 11. UI/UX unnumbered source sections

Plan4.0 scanned earlier; 4.1–18 reread. Same locator method as §6, named review table excluded from unnumbered count. Source wording is quoted, not new instructions or newly adopted scope.

### [4.1 01-ux-principles.md](../04-ui-ux/01-ux-principles.md)

Owner / step / gate: UX / App · 8.17/23 · G8. Topic closure: Test consistent normal player flows, semantic feedback, context transitions and cancellation; compare against approved UX principles. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L293–L301:** 21. Риски и открытые вопросы

> - Проверить освоение интерфейса, понятность предупреждений, доступность диагностических сведений, количество действий в основных сценариях.
> - Уточнить управление клавиатурой и мышью, фокус, режимы камеры, приоритеты контекстных действий и навигацию.
> - Проверить читаемость по согласованной палитре, доступность обратной связи и сохранение управления при открытии или закрытии панелей.
> - Определить экранные и внешние состояния, обработку задержек, ошибок и восстановление интерфейса после изменения Game state.
> - Wireframes иллюстративны. Пользовательское тестирование и техническое прототипирование не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.2 User Flows.

### [4.2 02-user-flows.md](../04-ui-ux/02-user-flows.md)

Owner / step / gate: UX / App / Match · 8.12/17/20/21/22 · G7/G8. Topic closure: Execute actual Solo and shared user journeys from startup through session exit, construction and Arena result, with cancel/failure paths. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L324–L333:** 22. Риски и открытые вопросы

> - Проверить количество действий и понятность основных сценариев, возврат из меню и восстановление после ошибок.
> - Уточнить экраны главного меню, список режимов и параметров, последовательность подготовки Lobby и перехода к Gameplay.
> - Определить поведение при переходе по приглашению во время уже активной сессии, отмене загрузки и потере подключения.
> - Не определены формат кода, технические способы создания комнаты, правила переподключения и полномочия сетевых участников.
> - Одиночная игра независима от сети после доступности приложения и необходимых ресурсов. Первичная офлайн-загрузка приложения не утверждена.
> - Пользовательские испытания и технические прототипы не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.3 Main Menu.

### [4.3 03-main-menu.md](../04-ui-ux/03-main-menu.md)

Owner / step / gate: App / UX · 8.17/21 · G6/G8. Topic closure: Actual normal menu entry, mode selection, load/error/retry and settings flows; no network acquisition for Solo. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L251–L259:** 19. Риски и открытые вопросы

> - Проверить desktop-компоновку при различных размерах окна, контраст, доступность клавиатурной навигации и понятность переходов.
> - Уточнить отображение загрузки, отмену, возврат и ошибки, переход по приглашению из меню или активной сессии.
> - Уточнить параметры Sandbox, список настроек, операции Blueprint Library, источники информации о версии и необходимые графические ресурсы.
> - Проверить трудоёмкость и производительность фонового оформления; финальный фон, типографика, UI-ассеты и дизайн-система не созданы.
> - Пользовательские испытания и технические прототипы не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.4 Session & Lobby.

### [4.4 04-session-and-lobby.md](../04-ui-ux/04-session-and-lobby.md)

Owner / step / gate: App / Match Session · 8.14/20/22 · G1/G2/G7/G8. Topic closure: Approved profile and actual create/join, consent, ready/start/leave/error paths; show current safe status, no secret in UI/router. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L295–L303:** 21. Риски и открытые вопросы

> - Уточнить формат, срок действия, копирование и обработку ссылок приглашения; правила приватности и доступности комнаты.
> - Уточнить локальную идентичность, отображаемые имена, полномочия инициатора, критерии готовности, подтверждение изменений и условия запуска.
> - Определить поведение при отключении в Lobby и Gameplay, неудаче загрузки, отмене, повторной попытке и завершении сессии.
> - Выбрать технические механизмы сетевой сессии, сигнализации, синхронизации и восстановления на этапах Architecture и Networking.
> - Проверить доступность интерфейса и пользовательские сценарии. Wireframe иллюстративен, пользовательские испытания и технические прототипы не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.5 Input & Camera.

### [4.5 05-input-and-camera.md](../04-ui-ux/05-input-and-camera.md)

Owner / step / gate: Core Input / Presentation · 8.13/17 · G4/G8. Topic closure: Actual keyboard/mouse and pointer lock, first/third/free camera, context switch/focus loss, fresh press fence and normal interaction. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L335–L344:** 23. Риски и открытые вопросы

> - Проверить удобство переключения контекстов, конфликты назначений, различные раскладки клавиатуры и ограничения desktop-браузеров.
> - Уточнить захват мыши, потерю фокуса, ввод в поля, удерживаемые клавиши и контролируемое восстановление управления.
> - Проверить камеры первого и третьего лица, строительную и машинную камеры на сложных движущихся конструкциях, препятствиях и при физических реакциях.
> - Уточнить доступные действия, численные параметры камер, ограничения видимости, настройки чувствительности и комфорта.
> - Определить контракты ввода и Game, обработку состояний и событий, временные параметры и технические методы после согласования стека и архитектуры.
> - Пользовательские испытания и технические прототипы не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.6 Gameplay HUD.

### [4.6 06-gameplay-hud.md](../04-ui-ux/06-gameplay-hud.md)

Owner / step / gate: Presentation / App · 8.17/23 · G5/G8. Topic closure: Actual scoped HUD reads, accurate committed/pending/unknown distinctions, dense scene readability, measured budget and no hidden facts. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L290–L299:** 21. Риски и открытые вопросы

> - Проверить читаемость HUD на разных desktop-размерах окна, фоне, освещении и уровнях графического качества.
> - Уточнить реальные параметры персонажа, машин, инструментов и режимов, которые необходимо отображать, не расширяя MVP.
> - Уточнить число слотов, экранные зоны, прицел, приоритеты уведомлений, правила контекстной видимости и настройки масштаба.
> - Проверить доступность без опоры только на цвет, актуальность подсказок при переназначении клавиш, отсутствие перекрытия значимых игровых событий.
> - Уточнить контракты представления состояния, событий, результатов и обновления после восстановления на технических этапах.
> - Wireframe иллюстративен. Пользовательское тестирование и техническое прототипирование не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.7 World Interaction.

### [4.7 07-world-interaction.md](../04-ui-ux/07-world-interaction.md)

Owner / step / gate: Game Interaction / UX · 8.12/17/18 · G3/G8. Topic closure: Actual legal and invalid target interaction via normal controls; no stale target permission or presentation mutation. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L293–L302:** 21. Риски и открытые вопросы

> - Уточнить допустимые дистанции, правила видимости, приоритеты выбора целей, контекстные действия и ограничения отдельных объектов согласно GDD.
> - Проверить выбор близко расположенных и движущихся компонентов, контекстные подсказки, различимость состояний и предотвращение ошибочных действий.
> - Уточнить переходы между быстрым осмотром, физической манипуляцией, строительством, настройкой и диагностикой.
> - Уточнить обработку изменения цели, полномочий и состояния во время операции, а также совместные действия двух участников.
> - Определить конкретные контракты и методы выбора цели на технических этапах.
> - Wireframe иллюстративен. Пользовательские испытания и технические прототипы не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.8 Build Interface.

### [4.8 08-build-interface.md](../04-ui-ux/08-build-interface.md)

Owner / step / gate: Construction / App · 8.18/23 · G3/G5/G8. Topic closure: Normal place/connect/edit/remove and cancel/invalid overlap; UI preview never authoritative; actual graph and committed result. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L406–L414:** 28. Риски и открытые вопросы

> - Проверить скорость простых операций, точность редактирования, читаемость сложных сборок, удобство смены координатных систем и привязок.
> - Уточнить компоновку, приоритеты инструментов и конфликтующие назначения ввода, параметры сетки, трансформаций и точек крепления.
> - Уточнить поведение предпросмотра на движущихся объектах, подтверждение соединений, множественное выделение, допустимые групповые операции.
> - Уточнить возможности истории, состояния конструкций, переходы к испытаниям и координацию действий участников согласно GDD.
> - Методы привязки, проверки, Gizmo, программные контракты и технические бюджеты не утверждены. Wireframe иллюстративен; пользовательские испытания и технические прототипы не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.9 Component Catalog.

### [4.9 09-component-catalog.md](../04-ui-ux/09-component-catalog.md)

Owner / step / gate: Catalog / App · 8.18/23 · G3/G5/G8. Topic closure: Actual authored candidate catalog search/category/select and placement, disabled reasons, loaded/missing assets, measured list/preview cost. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L293–L302:** 21. Риски и открытые вопросы

> - Проверить поиск и фильтрацию, пустые состояния, читаемость карточек и скорость выбора в строительном контексте.
> - Уточнить окончательные определения и конфигурации, параметры поиска, сортировку, доступность, совместимость, отображение ссылок и физических компонентов.
> - Уточнить поведение выбранной карточки при фильтрации, переход к размещению, избранное, недавние позиции и связь с Hotbar.
> - Уточнить визуальные ассеты, семантические признаки, локализацию и стоимость 3D-предпросмотров.
> - Определить контракты представления, способы хранения и технические бюджеты на последующих этапах.
> - Wireframe иллюстративен. Пользовательское тестирование и техническое прототипирование не проводились; исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.10 Inventory & Equipment.

### [4.10 10-inventory-and-equipment.md](../04-ui-ux/10-inventory-and-equipment.md)

Owner / step / gate: Game Resources / UX · 8.13/18/22 · G3/G8. Topic closure: Actual equipment/slot and resource restrictions, legal and invalid operations, no duplicate debit, display actual authoritative state. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L333–L341:** 23. Риски и открытые вопросы

> - Уточнить фактические определения предметов, экипировки, вместимости, совместимости, группировки и допустимых операций согласно GDD.
> - Уточнить число и назначение слотов быстрого доступа, обработку недоступных ссылок, выбор и поиск, компоновку, альтернативы Drag & Drop.
> - Проверить сохранение индивидуального состояния, атомарность и корректность представления отказов при изменениях игрового мира и совместном взаимодействии.
> - Уточнить управление фокусом, клавиатурную навигацию, читаемость признаков состояния и связь с каталогом, настройками устройств и строительным интерфейсом.
> - Технические контракты, способы хранения и архитектура остаются открытыми. Wireframe иллюстративен, пользовательские испытания и техническое прототипирование не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.11 Configuration & Diagnostics.

### [4.11 11-configuration-and-diagnostics.md](../04-ui-ux/11-configuration-and-diagnostics.md)

Owner / step / gate: Game Machines / UX · 8.13/19/23 · G3/G5/G8. Topic closure: Actual machine config and observed diagnostic read models; command/result separation, invalid setting and bounded diagnostic lifetime. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L345–L354:** 24. Проверка и открытые вопросы

> - Сверены Energy System, Logic & Automation и MVP: различие запроса и фактической работы, многоуровневая диагностика, ограниченный состав MVP и отсутствие зависимости Game от интерфейса сохранены.
> - Уточнить доступные параметры устройств, единицы, диапазоны, редактируемость и фактические показания согласно окончательным определениям.
> - Проверить удобство настройки, различимость запрошенного и фактического результата, конфликты, обновление цели и состояния при совместной работе.
> - Уточнить видимость графа связей, обработку неизвестной причины, частоту обновления, объём диагностической истории и производительность.
> - Уточнить контракты Game и UI на архитектурном этапе, включая актуализацию после контролируемого восстановления состояния.
> - Концептуальный wireframe и числовой пример не являются техническим прототипом. Пользовательские испытания не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.12 Blueprint Interface.

### [4.12 12-blueprint-interface.md](../04-ui-ux/12-blueprint-interface.md)

Owner / step / gate: Game Blueprint / App · 8.13/21 · G3/G8. Topic closure: Normal save/import/validate/recreate, malformed/version/quota cases; explicit failure and no partial mutation or stale success. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L366–L375:** 24. Проверка и открытые вопросы

> - Сверены GDD 2.16 Blueprints, 2.17 MVP, 4.3 Main Menu и 4.8 Build Interface. Сохранены независимость описания, экземпляра и снимка, доступ к библиотеке, контролируемое создание, проверка ресурсов и неизменность границ MVP.
> - Уточнить форматы данных, хранение, миграции, ограничения размера, состава и вложенности; определить контракты на технических этапах.
> - Уточнить правила захвата состава и внешних связей, обработки отсутствующих зависимостей и сохранения, замены или удаления записей.
> - Проверить сценарии импорта, повторного создания, устаревшего предпросмотра, отказа сохранения, совместного изменения объектов и доступных разрешений.
> - Уточнить доступность, визуальные ассеты, производительность предпросмотров и локализацию.
> - Wireframe и примеры иллюстративны. Пользовательские испытания и техническое прототипирование не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.13 Game Mode Interfaces.

### [4.13 13-game-mode-interfaces.md](../04-ui-ux/13-game-mode-interfaces.md)

Owner / step / gate: Game Modes / App · 8.21/22 · G3/G4/G7. Topic closure: Actual Sandbox/Arena phase transitions and budget/result UI, no victory inferred from disconnect; explicit restart/leave. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L370–L379:** 23. Проверка и открытые вопросы

> - Сверены 2.14 Game Modes, 2.17 MVP, 4.4 Session & Lobby и 4.6 Gameplay HUD. Сохранены три предусмотренных варианта игры, независимость Game, различие игровых фаз и внешней сессии, открытые условия арены.
> - Уточнить точные правила и параметры Battle Arena: бюджет, фазы, длительность, доступность строительства в бою, поражение, победу, ничью, появление и повторное появление.
> - Уточнить правила выхода, повторной подготовки и результата при прерывании сессии на соответствующих этапах Game Design revision, Architecture, Networking и Roadmap. Существенные изменения GDD требуют отдельного согласования.
> - Проверить читаемость режима, доступность действий, понятность бюджетных ограничений и фактического результата при изменении состояния.
> - Уточнить доступные статистические сведения, разрешения на просмотр и технические контракты представления.
> - Wireframes иллюстративны; пользовательское тестирование и технические прототипы не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.14 Settings & Pause.

### [4.14 14-settings-and-pause.md](../04-ui-ux/14-settings-and-pause.md)

Owner / step / gate: App / Match · 8.13/17/23 · G4/G8. Topic closure: Actual pause/settings/focus transitions; Solo pause vs shared continued authority, fresh input fence, persistent valid settings. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L379–L388:** 25. Проверка и открытые вопросы

> - Сверены 4.5 Input & Camera, 4.13 Game Mode Interfaces, 3.10 Lighting и 2.14 Game Modes. Сохранены разделение локального ввода и симуляции, неизменность игровой физики от графических настроек, зависимость игрового жизненного цикла от режима.
> - Уточнить конкретные параметры, диапазоны, значения по умолчанию, допустимые сочетания и применение настроек.
> - Уточнить одиночную остановку симуляции, допустимые действия выхода и перезапуска, обработку риска потери данных и прерываний сессии. Существенные изменения игровых правил требуют отдельного согласования.
> - Уточнить браузерное поведение фокуса и захвата ввода, локальное хранение, восстановление предпочтений и контракты между Game и внешними контекстами на технических этапах.
> - Проверить производительность и читаемость уровней качества, удобство настройки и доступность на целевых desktop-браузерах.
> - Концептуальные wireframes не являются технической реализацией. Пользовательские испытания и технические прототипы не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.15 Feedback & System States.

### [4.15 15-feedback-and-system-states.md](../04-ui-ux/15-feedback-and-system-states.md)

Owner / step / gate: App / Match · 8.17/20/22 · G3/G4/G8. Topic closure: Actual delayed, failed, blocked and unknown operations; committed result distinct from delivery, accessible feedback and obsolete notice cleanup. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L370–L379:** 25. Проверка и открытые вопросы

> - Сверены 4.1 UX Principles, 4.4 Session & Lobby, 4.14 Settings & Pause, 3.11 Visual Effects и 2.6 Physics System. Сохранены фактическое подтверждение операций, независимость Game, различие внешнего и игрового состояния, контролируемое восстановление и отсутствие автоматической общей паузы.
> - Уточнить доступные игровые и внешние результаты, формат причин отказов, жизненный цикл ожидания и безопасное повторение операций.
> - Уточнить каналы, сроки жизни, агрегацию, локализацию, доступность и бюджеты обратной связи.
> - Уточнить реальные этапы загрузки, доступность прогресса, отмены, восстановления соединения и состояния на технических этапах.
> - Проверить актуальность UI при изменении или восстановлении состояния, отсутствие дублирования эффектов, понятность ошибок и сохранение критичных признаков.
> - Wireframes иллюстративны; техническое прототипирование и пользовательское тестирование не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.16 UI Design System.

### [4.16 16-ui-design-system.md](../04-ui-ux/16-ui-design-system.md)

Owner / step / gate: UX / App · 8.17/23 · G5/G8. Topic closure: Actual component library/design tokens applied to representative normal flows, responsive text scale and contrast, interaction consistency. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L371–L380:** 25. Проверка и открытые вопросы

> - Сверены 3.3 Color Palette, 3.15 Logo & Branding, 4.1 UX Principles и 4.15 Feedback & System States. Сохранены исходные значения палитры, независимость визуального и игрового состояния, контекстность и достоверная обратная связь.
> - Уточнить окончательные токены поверхностей, контрастных пар, границ, фокуса и семантических состояний; проверить их на фактических фонах и при разных настройках качества.
> - Уточнить типографику, лицензии, покрытие символов, интервалы, размеры целей, плотность и поведение в разных desktop-размерах окна.
> - Уточнить состав иконок, ассетов, компонентов, правила навигации и адаптации к языкам.
> - Определить техническую реализацию, формат токенов, производительность, способы проверки и документацию компонентов после выбора стека.
> - Wireframe и численные размеры иллюстративны. Контраст, доступность, удобство и производительность не проверялись на реализованном интерфейсе. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.17 Accessibility & Localization.

### [4.17 17-accessibility-and-localization.md](../04-ui-ux/17-accessibility-and-localization.md)

Owner / step / gate: UX / App · 8.17/23/27 · G8/G10. Topic closure: Actual locale formats, keyboard focus, semantic cues, text scaling/comfort and font coverage; no locale-dependent Game rules; license audit. All source sections PARTIAL / OPEN; not individual assertion closure.

**Source L370–L379:** 25. Проверка и открытые вопросы

> - Сверены 4.0 UI/UX Plan (файл 00), 4.5 Input & Camera, 4.14 Settings & Pause, 4.16 UI Design System и 3.3 Color Palette. Сохранены desktop-ориентация, дополнительные признаки, настройка комфорта, независимость Game и отсутствие автоматической общей паузы.
> - Уточнить целевые языки, объём переводов, глоссарий, шрифты и лицензии, форматы локализованного представления и резервного текста.
> - Определить проверяемые критерии контраста, размера текста, фокуса, кликабельных областей, масштаба, снижения движения и эффектов; проверить фактическую реализацию на целевых браузерах.
> - Уточнить допустимые альтернативы ввода, настройки, управление захватом и доступность инженерных панелей без мыши там, где это возможно.
> - Определить технические контракты, ресурсы локализации, способы хранения предпочтений и инструменты проверки после согласования стека.
> - Концептуальный wireframe и примеры иллюстративны. Пользовательские испытания, проверка соответствия стандарту и техническое прототипирование не проводились. Исходный код и зависимости не изменяются.
> - Следующий подэтап: 4.18 UI/UX Review.

### [4.18 18-ui-ux-review.md](../04-ui-ux/18-ui-ux-review.md)

Owner / step / gate: UX / Verification · 8.9/23/27 · G8/G9. Topic closure: Reconcile named UX risks with individual normal-user scenarios and specific acceptance assertions; preserve deferred scope and actual evidence. All source sections PARTIAL / OPEN; not individual assertion closure.



Batch: 18 documents plus previously scanned plan; 17 nonempty unnumbered sections.

## 12. Named UI/UX review risks

Source [4.18](../04-ui-ux/18-ui-ux-review.md). Preserve exact source priority and gate, all PARTIAL / OPEN. No explicit Critical in source; effective blockers scheduled PRIO-0 without replacing source severity.

| Source ID | Line | Original statement | Priority | Source gate | Planning priority | Step | Owner | Gate | Concrete closure |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| UX-R01 | 151 | Сложность интерфейса строительства, управление контекстами и перегрузка HUD | Высокий | 6 Architecture; 8 Roadmap; 11 Production; 13 Testing & Audit | PRIO-1 | 8.12/18/23 | UX / Construction | G3/G8 | Normal player build/edit/link/cancel task on small and dense assembly; measure task completion/errors and context transitions; review HUD readability. |
| UX-R02 | 152 | Фокус, захват указателя, раскладки, конфликтующие назначения и ограничения браузера | Высокий | 5 Tech Stack; 6 Architecture; 11 Production; 13 Testing & Audit | PRIO-0 | 8.13/17 | Core Input / UX | G4/G8 | Actual focus/pointer-lock/layout transitions with held and one-shot input; verify release/fence, fresh press, no unintended action. |
| UX-R03 | 153 | Контракты Game и представления: результаты, актуальность, восстановление, отсутствие устаревших эффектов | Высокий | 6 Architecture; 7 Networking; 11 Production; 13 Testing & Audit | PRIO-0 | 8.13/16/20 | Game / Match / Presentation | G3/G6/G8 | Actual committed result, controlled restore and scoped projection; obsolete effects/identity removed, no mutable alias or second truth. |
| UX-R04 | 154 | Подключение, ошибки, повтор операций, неизвестный результат, выход и возможность восстановления сессии | Высокий | 6 Architecture; 7 Networking; 11 Production; 13 Testing & Audit | PRIO-0 | 8.14/20/22 | Match Session / UX | G1/G2/G4/G7/G8 | Actual join/error/lost-result/retry/leave/recovery fixture; no duplicate effect or fake success, safe end if recovery proof absent. |
| UX-R05 | 155 | Фактическая модель арены: фазы, бюджет, победа, ничья, появление и повторный запуск | Высокий | Контролируемая детализация GDD до реализации; 8 Roadmap; 11 Production; 13 Testing & Audit | PRIO-1 | 8.13/22 | Game Modes / UX | G3/G4/G7 | Close phase/budget/defeat/draw/spawn/restart rules; normal UI follows actual terminal outcome, technical failure not victory. |
| UX-R06 | 156 | Объём UI MVP: точный набор компонентов, экипировка, слоты, настройки, диагностика, история и редакторские инструменты | Высокий | 5 Tech Stack; 8 Roadmap; 11 Production | PRIO-1 | 8.18/23/29 | UX / Catalog / Roadmap | G3/G9 | Map normal UI tasks to all applicable MVP scope, candidate catalog and deferred list; no hidden expansion or required omission. |
| UX-R07 | 157 | Формат и хранение Blueprint, совместимость, импорт, ограничения и сохранность предпочтений | Высокий | 6 Architecture; 8 Roadmap; 11 Production; 13 Testing & Audit | PRIO-1 | 8.13/21 | Game Blueprint / Storage / UX | G3/G8 | Normal file/IDB save/import/recreate, version/oversize/quota and preference persistence; exact IDs/current cost, rejected candidate unchanged. |
| UX-R08 | 158 | Производительность HUD, каталогов, 3D-предпросмотров и диагностических оверлеев | Высокий | 5 Tech Stack; 8 Roadmap; 11 Production; 13 Testing & Audit | PRIO-2 | 8.15/23 | Presentation / App | G5/G8 | Measure actual W1/W2 HUD, catalog, previews and overlays under specified hardware and candidate budget; no hidden scope reduction. |
| UX-R09 | 159 | Контраст, доступность, текстовый масштаб, фокус, комфорт камеры и эффекты | Высокий | 8 Roadmap; 11 Production; 13 Testing & Audit | PRIO-2 | 8.17/23/27 | UX / Accessibility | G8 | Actual focus, semantic contrast, keyboard controls, scale and comfort settings; lower effects preserve essential cues. |
| UX-R10 | 160 | Языки, полнота переводов, числовые форматы, шрифтовое покрытие и лицензии | Средний | 5 Tech Stack; 8 Roadmap; 11 Production; 13 Testing & Audit; 15 Release | PRIO-2 | 8.17/23/28 | UX / Localization / Release | G3/G8/G10 | Actual locale UI and numeric parsing, translation keys/fallbacks/font coverage, license manifest before public release. |

## 13. Consolidated inventory and limitations

All Stage2–5 source documents scanned in batches at the pinned revision: 19 GDD, 17 ADD, 19 UX, 23 Tech Stack (78 total, including plans/reviews where present). Named risk definitions below are counted separately from unnumbered heading sections. The scan targets actual definition tables and named risk/question headings; it does not certify that every concern appearing elsewhere in prose is a registered risk. Review references not counted again. Original source rows and section locators retained; no source file rewritten.

| Source | Named definitions | Explicit Critical | High | Medium | Low | Unclassified | Unnumbered sections |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| GDD | 9 | 0 | 5 | 2 | 1 | 1 | 189 |
| Art Direction | 8 | 0 | 0 | 0 | 0 | 8 | 15 |
| UI/UX | 10 | 0 | 9 | 1 | 0 | 0 | 17 |
| Tech Stack | 225 | 39 | 171 | 15 | 0 | 0 | 0 counted in this section index |
| Total | 252 | 39 | 185 | 18 | 1 | 9 | 221 |

All39 explicitly Critical source rows have distinct individual planned assertions (/A01), all PARTIAL until exact executable fixture, owner-defined tolerances/bounds, concrete WP and applicable environment/permission resolved. 33 assertions NOT_RUN, six BLOCKED: TS-NTR01, TS-NTR02, TS-NTR03, TS-DTR11, TS-TDR03, TS-PDR04. All other 213 named definitions have concrete topic/owner/gate closure routes, not fully individual executable assertions. 27 named GDD/ADD/UX entries have row-specific closure routes; 186 noncritical technology rows inherit their source-family closure route. All221 unnumbered sections preserved with source locator and topic route, but no item-level assertion completion claimed. No source row marked PLANNED under the strict8.3 full mapping criterion, no risk closed. Exact remaining mapping gaps are the rows and source section locators in §§2–12; keep these as open inputs and expand by owner before the affected work/gate. 8.9 prioritizes cross-domain and effective blockers, 8.10–23 closes fixtures/owner contracts, 8.24/29 resolves actual WPs, 8.27 specifies actual evidence, 8.30 audits unresolved mapping. This is not a claim that all individual risk closure plans are complete. No aggregate coverage percentage.

Explicit source High/UNCLASSIFIED not changed merely due to new scheduling priority. Scope remains 22 MVP features, 14 mandatory acceptance criteria. Actual proof remains required even when source question has a design-level resolution in a later stage. No external legal clearance, dependency compatibility, native physics measurement or network service approval inferred.

## 14. Verification

- 78 stage2–5 source documents located and scanned in bounded batches: PASS (source/planning structure only)
- 225 Tech Stack definitions: PASS (source/planning structure only)
- 9 GDD, 8 ADD, 10 UX named definitions: PASS (source/planning structure only)
- 252 named source definitions; no duplicate local ID in this slice: PASS (source/planning structure only)
- 39 explicit Critical rows; one planned individual assertion per row: PASS (source/planning structure only)
- 221 unnumbered section locators separately counted: PASS (source/planning structure only)
- No empirical PASS or mitigation: PASS (source/planning structure only)
- All relative source links resolve at pinned revision: PASS (source/planning structure only)
- Severity distribution counts every named definition: PASS (source/planning structure only)
- 9 unique planning decisions: PASS (source/planning structure only)

No prototype, runtime tests, package installation, service activation, production code, spend or release. WP-RISK-BACKLOG design/technology slice delivered as document, actual qualification and item-level gaps remain open. Bounded source batches used because initial combined tool batch exceeded call limit; this file has multiple incremental documentation commits rather than a single commit. Final diff/readback checked externally.

## 15. New planning risks

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-DTRR01 | Source risk row omitted by incompatible register parser | Critical | Compare source-local counts, raw line locators and review totals; maintain separate format rules | 8.5–8.9/30 |
| ROAD-DTRR02 | Unnumbered source question mistaken for closed risk | Critical | Preserve section content; enumerate material item-specific assertions before dependent work | 8.9/10–23 |
| ROAD-DTRR03 | Partial critical plan mistaken for actual qualification | Critical | Separate mapping status, concrete fixture/oracle closure and actual evidence | 8.11–15/27 |
| ROAD-DTRR04 | Effective blocker in High or unclassified risks postponed | Critical | Independent priority assessment and dependency promotion | 8.9/24 |
| ROAD-DTRR05 | Physics approximation used as native solver evidence | Critical | Actual declared fixture, independent physical/graph oracle and tolerances | 8.11 |
| ROAD-DTRR06 | Trusted checkpoint and scoped remote payload conflated | Critical | Separate restore and protocol validation fixtures | 8.13/16/21 |
| ROAD-DTRR07 | Browser test substitutes for actual transport/device qualification | Critical | Physical supported profile and evidence tier | 8.14/20/27 |
| ROAD-DTRR08 | Source-neutral Game dependency boundary bypassed by toolchain or assets | Critical | AST/type/runtime boundary and actual headless evidence | 8.10/16 |
| ROAD-DTRR09 | Failed semantic or physical feasibility silently removes MVP feature | Critical | Stop dependent work; reviewed alternatives with scope trace | 8.9/24/29 |
| ROAD-DTRR10 | Art/UX review without measurable scenario | High | Author representative scenes and normal-user tasks with declared oracle | 8.23/27 |
| ROAD-DTRR11 | Question section count treated as count of independent risks | High | Report separate inventory and denominators | 8.30 |
| ROAD-DTRR12 | Historical source gate interpreted as current authorization | High | Retain source routing separately from current stages and permissions | 8.24/29 |
| ROAD-DTRR13 | Provisional owner/gate route never resolves into executable WP | High | Resolve exact WPs and item-specific assertions or explicitly block | 8.9/24/29 |
| ROAD-DTRR14 | File length or commit count interpreted as completed implementation | High | Document-only audit; no source/test claims | 8.30 |
| ROAD-DTRR15 | Repeated source questions silently deduplicated | High | Preserve each locator and explicit related links | 8.9/30 |

All new risks OPEN. Next **8.5 — Architecture Risk Backlog — Core & Game (6.1–6.27)**.
