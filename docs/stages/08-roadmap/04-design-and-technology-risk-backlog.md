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
