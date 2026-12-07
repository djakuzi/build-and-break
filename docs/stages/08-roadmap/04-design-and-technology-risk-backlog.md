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
