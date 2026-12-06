# 6.4 — Contracts & Ownership

**Проект:** Rivet Paradox.
**Дата:** 2026-12-06.
**Статус:** приняты общие правила контрактов, владения и lifecycle; конкретные API и форматы уточняются по владельцам. Документальный дизайн, не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Предыдущие решения:** [Principles](01-architecture-principles.md), [Repository & Package](02-repository-and-package-architecture.md), [Module & Dependency](03-module-and-dependency-architecture.md).
**Референс:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.
**Основания:** [Language](../05-tech-stack/03-programming-language.md), [ECS](../05-tech-stack/07-ecs-and-game-core-libraries.md), [Simulation](../05-tech-stack/09-simulation-technologies.md), [State Management](../05-tech-stack/12-state-management.md), [Storage](../05-tech-stack/16-storage-and-serialization.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).

## 1. Цель и границы

После определения topology и dependency matrix необходимо определить семантику взаимодействия: кто владеет данными, кто изменяет их, когда результат доступен, как освобождаются ресурсы и как сохраняется целостность при отказе. Game независима от источников команд. Не определяем сетевую модель, точный schema или production signatures.

## 2. Анализ Blind

| Файл на фиксированном коммите | Подтверждённое содержание | Перенос |
| --- | --- | --- |
| [docs/game/sections/game-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Целевой API Game, configuration/battle/world state, full vs participant, контролируемое обновление, bounded history; не реализованный API | Независимые state operations, история, проверки полноты |
| [docs/engine/sections/engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Целевые технические контракты скрывают сторонние типы и сохраняют семантику | Собственные types/units, no SDK leak; без universal engine |
| [docs/apps/client/architecture/sections/core-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/core-flow.md) | Tool владеет API, state, adapter, helpers; runtime→tool запрещён | Resource owner и generic platform boundary |
| [apps/client/src/core/platform/tool/storage/type.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/type.ts) | Реальные iStorageAdapter, async set/get/remove и тип результата; timed record | Owner-defined contract; внешнее I/O, не Game state |
| [apps/client/src/core/platform/tool/storage/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/tool.ts) | Реальная factory с injected adapter; validation key, helper JSON, wall-time cache | Узкие параметры; не переносить generic parse<T> как runtime validator |
| [apps/client/src/core/app/setup/lifecycle/setupLifecycle.runner.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/app/setup/lifecycle/setupLifecycle.runner.ts) | Реальные pre/post phases, blocking/background, retry; module-level registry; обработка error | Явная readiness; допроектировать partial cleanup, scoped lifetime, cancellation |
| [docs/project/code/rules/codeStyle.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeStyle.md) | i/t conventions, local types and public exports | Owner-local contracts, explicit export; class only where useful |

Blind Engine/Game пока не содержат полноценной симуляции. Нельзя приписывать им подтверждённую транзакционность, snapshot fidelity или освобождение WASM. Actual storage/runner — ограниченные примеры; их ошибки, singleton scopes и методы не копируются буквально.

## 3. Альтернативы

A. Shared mutable object graph: минимальный overhead API, но неясные права записи и lifetime.
B. Full immutable copy on every operation: ясные границы, но необоснованный hot-loop memory/copy cost.
C. Universal contract framework / DI / event sourcing: единообразие ценой лишних абстракций и потенциально скрытого порядка.
D. Explicit owner + minimal semantic contracts + controlled mutation + independent retained outputs + scoped borrowing where needed.

**Выбрано:** D. Не вводить новый framework/библиотеку. Не считать TS readonly runtime guarantee. Не строить второй источник игрового состояния.

## 4. Решения

| ID | Область |
| --- | --- |
| ARCH-CO01 | Explicit Ownership |
| ARCH-CO02 | Contract Owner & Placement |
| ARCH-CO03 | Minimal Public API & Capabilities |
| ARCH-CO04 | Semantic Type Contracts |
| ARCH-CO05 | Instance Isolation |
| ARCH-CO06 | Identity & Reference Lifetime |
| ARCH-CO07 | Input Ownership & Boundary Validation |
| ARCH-CO08 | Output Ownership & Read Views |
| ARCH-CO09 | Command, Query, Event & State Operations |
| ARCH-CO10 | Coherent Mutation Boundary |
| ARCH-CO11 | Failure Taxonomy & Results |
| ARCH-CO12 | Error Propagation & Diagnostics |
| ARCH-CO13 | Lifecycle Contract |
| ARCH-CO14 | Lifetime Ownership & Disposal |
| ARCH-CO15 | Subscription & Reentrancy |
| ARCH-CO16 | Asynchronous Context & Cancellation |
| ARCH-CO17 | Checkpoint, History & Recovery Ownership |
| ARCH-CO18 | Derived State & Persistence |
| ARCH-CO19 | Contract Documentation & Compatibility |
| ARCH-CO20 | Verification & Scope |

### 6.4.1. Explicit Ownership (ARCH-CO01)

Альтернативы: Равноправные mutable copies; глобальное состояние; ownership по месту ссылки.

**Принято:** У каждого изменяемого факта и ресурса один владелец в пределах конкретного экземпляра и времени жизни. Различать предметную истину, техническое хранение/solver, производные индексы, право на операцию и lifetime orchestration. Game владеет игровыми правилами и предметным состоянием, Engine реализует техническое состояние, Match координирует lifetime переданного ему экземпляра по договору. Владение локальным экземпляром не устанавливает network authority. Матрица §5 нормативна; детали 6.5–6.37.

Основания: ARCH-PR07/13/14; TS-SM03/04; TS-EC04/10.

Проверка: 6.41 ownership audit, two-instance isolation 11/13.

### 6.4.2. Contract Owner & Placement (ARCH-CO02)

Альтернативы: Глобальная папка contracts; типы из потребителя; копирование DTO.

**Принято:** Контракт принадлежит модулю, который предоставляет соответствующую семантику. Типы публичного Game API живут в Game рядом с owner domain/state/commands и экспортируются через @game; technical contracts в Engine через @engine. Match/Core/Presentation объявляют собственные интерфейсы на своих границах. Порт для зависимости определяется нуждающимся владельцем на допустимом нижнем уровне, реализация передаётся извне без обратного импорта. Не создавать глобальный shared contracts package, не дублировать игровые типы в App. Конкретные имена и файлы — профильные подэтапы.

Основания: ARCH-MD04/14/15; ARCH-PR06/16; Blind codeStyle.

Проверка: 6.5/6.10/6.28/6.33/6.41 API map.

### 6.4.3. Minimal Public API & Capabilities (ARCH-CO03)

Альтернативы: Экспорт mutable world; единый manager с любыми полномочиями; методы для каждой переменной.

**Принято:** Явно выделять read, intent, lifecycle, state maintenance capabilities по реальному потребителю. Полный Game API для самостоятельного использования вне Client; ограниченный порт Match для App; Presentation получает только данные для чтения, не Game instance. Не экспортировать ECS store, Rapier world, mutable arrays или private handles как универсальный публичный доступ. Не навязывать отдельный интерфейс для каждого метода или DI framework. Capability boundary — ограничение архитектуры, не криптографическая security boundary.

Основания: ARCH-PR03/06/08; ARCH-MD06–08/12; Blind game-flow.

Проверка: 6.10/6.33/6.35 public API review, prohibited mutation tests.

### 6.4.4. Semantic Type Contracts (ARCH-CO04)

Альтернативы: Строка/number для любых ID; implicit units; сторонние типы наружу.

**Принято:** Контракт фиксирует смысл, единицы, систему координат, тип ID, optionality, допустимые диапазоны, условия вызова, принадлежность и срок жизни результата. Явные interface i*, type t* по Blind; discriminated unions для разных вариантов, unknown на недоверенной границе; branded IDs только если оправданы и проверяемы. Не выдавать TypeScript типизацию за runtime validation. Engine public math/physics contracts не зависят от типов Three/Rapier/bitECS/glMatrix. Не вводить собственную универсальную type hierarchy.

Основания: TS-PL05–08/12; TS-MA03/04/06–08; ARCH-PR06/09; Blind engine-flow.

Проверка: 6.6/6.11/6.13 type and boundary checks.

### 6.4.5. Instance Isolation (ARCH-CO05)

Альтернативы: Singleton world; global counters; ECS stores общие для всех игр.

**Принято:** Game instance имеет собственные мир, предметные stores, identity allocator, systems state, RNG state (если используется), buffers и history. Engine instances принадлежат создающему Game, не пересекаются по mutable data. Immutable definitions и verified stateless pure functions могут совместно использоваться; WASM module init может быть shared technical resource с отдельным lifetime, без общего solver world. Любая mutable cache имеет owner/scope/limits. Не переиспользовать чужой world handle или temporary scratch между экземплярами.

Основания: TS-EC04/05; TS-SM04; ARCH-PR07/09; ARCH-MD02/03.

Проверка: 6.5/6.7/6.10/6.39; two worlds, independent dispose.

### 6.4.6. Identity & Reference Lifetime (ARCH-CO06)

Альтернативы: ECS eid как Game ID; хранить handle после удаления; ID без контекста.

**Принято:** Отдельно: stable domain ID, технический ECS/physics handle, snapshot-local references, UI selection, Blueprint local ID. Ссылки проверяются на принадлежность instance/world, существование и доступность. Смена мира/restore инвалидирует старые технические handles и несовместимые borrowed views; logical IDs могут сохраниться по snapshot contract. Exact ID generation/reuse and epoch semantics — 6.11/6.25/6.26. Не считать один глобальный counter достаточной защитой; stale references не перенаправляются на новую сущность.

Основания: ARCH-PR09/11; TS-EC03/10; TS-SM10.

Проверка: 6.11/6.17/6.26 stale ID, split/restore tests.

### 6.4.7. Input Ownership & Boundary Validation (ARCH-CO07)

Альтернативы: Сохранить ссылку на mutable command; доверять TS; передать ref/proxy.

**Принято:** Входные параметры рассматриваются как borrowed на время синхронного вызова, если иное явно не установлено. Если команда/данные хранятся дольше, владелец делает нормализованную независимую копию либо принимает явно переданное владение; не сохраняет mutable input alias. Внешняя структура unknown→bounded parse→semantic/context validation→controlled operation. Game проверяет правила и полномочия известных участников независимо от источника. Native snapshot bytes только по отдельному trusted contract, не через общий import Blueprint. Async операция захватывает нужные входные данные до await.

Основания: TS-PL07/08; TS-SS08–10/17; TS-SM04/09; ARCH-PR08/15.

Проверка: 6.13/6.24–6.26/6.32 input alias, malformed, validation side effects.

### 6.4.8. Output Ownership & Read Views (ARCH-CO08)

Альтернативы: Readonly TS достаточно; глубокая копия всего мира каждый кадр; ECS arrays наружу.

**Принято:** Public retained state/projection/result/event — независимые либо действительно immutable-by-ownership данные, пригодные к хранению потребителем; не содержат mutable references на Game/Engine. Borrowed views допустимы только для документированного узкого синхронного внутреннего/технического API с явным сроком, без хранения или async. Shared immutable data возможно без копирования; readonly не гарантирует runtime immutability, typed arrays особенно. Snapshot и history entries имеют независимое владение, consumer не может испортить внутренний архив. Для hot paths — selective projection/caller-provided output при явном договоре, не deep clone каждый tick.

Основания: TS-SM07/08; TS-SS16/18; TS-EC05/14; ARCH-PR06/07/11.

Проверка: 6.25–6.27/6.30/6.39 alias mutation + allocation profiling.

### 6.4.9. Command, Query, Event & State Operations (ARCH-CO09)

Альтернативы: Универсальный setState; observer вместо правил; query меняет мир.

**Принято:** Разделять операции: read query без предметной мутации (internal derived cache возможен без observable change); submit intent; controlled step; state capture; restore full; apply available state; lifecycle; subscription. Приём команды не равен исполнению, результат исполнения не равен отображению. Event описывает состоявшийся факт или явно типизированный lifecycle transition, не неявную команду. Controlled state update не позволяет обойти предметные инварианты. Никаких generic patch ECS через публичный API. Форматы, correlation и timing 6.10/6.13/6.14/6.25–27.

Основания: ARCH-PR08/10/11; TS-ST11/12; TS-SM09; Blind game-flow.

Проверка: 6.10/6.13/6.27, distinct operation contracts.

### 6.4.10. Coherent Mutation Boundary (ARCH-CO10)

Альтернативы: Публиковать частично изменённые графы; await в середине tick; implicit rollback.

**Принято:** Первый путь — синхронный single-context tick и controlled mutation phases. Команда проверяется до необратимого изменения, операции над graph/ECS/physics координируются Game. События/проекции публикуются после согласованного commit boundary. Prepare/validate/commit, временный candidate state либо локальная компенсация по реальному failure mode. Не обещать атомарность каждой физической операции; если нельзя гарантировать целостность после unexpected fault — остановить дальнейшее выполнение, перейти в faulted, не выдавать частичный tick за успешный. Политика восстановления 6.26.

Основания: TS-ST08/10–12/14; TS-EC08/10; ARCH-PR08; TS-SS17.

Проверка: 6.14/6.17/6.26 failure injection.

### 6.4.11. Failure Taxonomy & Results (ARCH-CO11)

Альтернативы: Все ошибки exception; boolean false без причины; catch and continue.

**Принято:** Ожидаемый отказ предметной операции — явный discriminated result с стабильным локальным reason code, не exception и не перевод строки UI. Некорректный input/unsupported version/lifecycle state — явная категория отказа на публичной границе. Unexpected invariant/SDK/programming fault — exception или явно fault result согласно конкретному contract, без продолжения потенциально повреждённого tick. Внешний I/O возвращает собственные результаты или typed exception по договору, unknown caught and normalized by owner; не делать единый universal Result для всего проекта. Не проглатывать ошибки и не выдавать accepted за applied.

Основания: TS-PL13; TS-SM09/12; TS-TR15; ARCH-PR14; Blind storage/tool.

Проверка: 6.10/6.13/6.28/6.32 fault handling tests.

### 6.4.12. Error Propagation & Diagnostics (ARCH-CO12)

Альтернативы: Game console/DOM toast; raw exception stack как UI; log failure at every layer.

**Принято:** Game и Engine сообщают структурированный контекст ошибки без локализации, сети, UI, wall-time. Предметный отказ содержит только нужные и разрешённые данные; internal cause/stack не входит в Participant State. Match/Core нормализуют external faults и добавляют контекст сессии; App переводит reason code в локализованный feedback. Диагностика по месту ответственности, без секретов и дублирования одного fault; internal logs outside Game, optional injected neutral observer только по нужде. Не маскировать отказ fallback-ом, не показывать raw internal stack пользователю.

Основания: ARCH-PR03/12/14; TS-TR15/16; TS-SM09; TS-DT16.

Проверка: 6.13/6.33/6.36/6.39 diagnostics and leakage tests.

### 6.4.13. Lifecycle Contract (ARCH-CO13)

Альтернативы: Constructor запускает loop; общий singleton init; disposed objects usable.

**Принято:** Для stateful owners описывать create/init, readiness, допустимые операции, stop/release, fault path. Game creation может быть async из-за physics initialization, но Game step синхронен и не выполняется до ready. Логический жизненный цикл candidate §7, не окончательные методы: initializing→ready→running/stopped as appropriate, faulted, disposed; pause/resume semantics игры и scheduler отдельно 6.9/6.10/6.33. После dispose операции не работают, кроме явно безопасной повторной cleanup/diagnostic status. Импорт модуля не создаёт instance. Вызовы в неверном состоянии явно отклоняются.

Основания: ARCH-PR10/14; TS-PE23; TS-ST14; ARCH-RP04; Blind app-lifecycle.

Проверка: 6.5/6.10/6.37 lifecycle state and repeat init tests.

### 6.4.14. Lifetime Ownership & Disposal (ARCH-CO14)

Альтернативы: Garbage collector освобождает WASM/GPU; Match и Game оба освобождают World; cleanup only success.

**Принято:** Создатель ресурса владеет им до явного transfer; получатель transfer отвечает за release, borrower не освобождает. Game освобождает собственные Engine resources через technical API; Match/Bootstrap — lifetime Game по явной передаче (не оба); Presentation — visual instance resources, Core tools — owned external resources. Shared cache/module init имеет отдельный owner, leases/ref counts только при необходимости. Cleanup в обратном порядке зависимостей, включая partial-init failure. Повторный публичный dispose безопасен без повторного free; ошибки cleanup агрегировать/фиксировать, продолжать освобождение независимых ресурсов, не обещать successful disposal при неизвестном исходе.

Основания: TS-GE13; TS-PE23; TS-SM03/11; ARCH-PR14; ARCH-MD05.

Проверка: 6.5/6.8/6.31/6.33/6.37 leak, partial init, double-dispose tests.

### 6.4.15. Subscription & Reentrancy (ARCH-CO15)

Альтернативы: Global event bus; observer меняет world в ходе step; listener exception портит Game.

**Принято:** Типизированные scoped subscriptions, явный unsubscribe, owner lifetime. Commit state до доставки внешнего уведомления, не вызывать arbitrary consumer callback в physics/structural mutation. Публичная mutating operation запрещена reentrantly во время protected phase/event publication; потребитель инициирует новое действие после возврата. Subscriber exception не отменяет committed state и не блокирует остальных без явной политики; delivery faults отделяются от Game faults и доступны diagnostics через neutral contract. Exact event buffering/order/consumption 6.13/6.14; не обещать exactly-once network delivery. Unsubscribe/dispose очищают удерживаемые ссылки.

Основания: TS-EC13; TS-ST10/12; ARCH-PR08/14; ARCH-MD15.

Проверка: 6.13/6.14/6.39 callback reentrancy, throwing listener, unsubscribe.

### 6.4.16. Asynchronous Context & Cancellation (ARCH-CO16)

Альтернативы: Late result меняет новый мир; Promise отменяет выполненную команду; AbortSignal в Game.

**Принято:** External async tasks привязаны к session/resource generation и владельцу. При смене context отменять где возможно и игнорировать/освобождать stale completion; не полагаться на отмену Promise. Browser AbortController/AbortSignal остаются во внешней инфраструктуре, Game receives source-agnostic parameters/explicit lifecycle operations. Game не выполняет network/storage/asset awaits внутри tick. Отмена UI draft не отменяет уже committed gameplay; retry только если контракт допускает повторение, не blindly repeat side effect. Init race and dispose while pending handled explicitly.

Основания: TS-SM12; TS-ST14; ARCH-PR03/14; ARCH-MD09.

Проверка: 6.10/6.31/6.33/6.37 async race tests.

### 6.4.17. Checkpoint, History & Recovery Ownership (ARCH-CO17)

Альтернативы: Snapshot как JSON world dump; history holds mutable live references; восстановить напрямую solver.

**Принято:** Game владеет full checkpoints/history, Capture независим от mutable current state, pending state/RNG included if required. Full restore and available-state update separate, latter never invents unknown entities. Prepare candidate domain/physics, validate compatibility, mapping, bounds, publish replacement at safe boundary; preserve old coherent state where feasible, dispose candidate on failure, invalidate stale references. Native bytes opaque/trusted exact build, external disk/network representation deferred. History bounded by count/bytes/time policy at 6.26; separate external transmission history and editor undo. Не обещать replay every tick.

Основания: TS-SS16–18; TS-EC14/15; ARCH-PR11; Blind game-flow.

Проверка: 6.25–6.27 next-step test, failed restore, bounded memory.

### 6.4.18. Derived State & Persistence (ARCH-CO18)

Альтернативы: Pinia хранит physics handles; Blueprint = full state; storage knows gameplay rules.

**Принято:** Game definitions, instance state, derived graphs/cache distinct. UI read models selective and root-replaced, store owns local app settings/drafts and read-only projections. Presentation owns meshes/interpolation/camera but no rules. External persistence owns DB transaction/file lifecycle; Blueprint semantic validation and recreation belong Game; library metadata and record revision belong external application repository; raw storage tool generic. No UI/DB data in Game checkpoints. Config immutable game rule inputs validated by Game; visual config separate.

Основания: TS-SM03/07–11; TS-SS03/06/13/16; TS-EC12; ARCH-MD09/12.

Проверка: 6.12/6.24/6.30/6.32/6.35 data ownership audit.

### 6.4.19. Contract Documentation & Compatibility (ARCH-CO19)

Альтернативы: Only TypeScript signature; change without audit; mandatory semantic version for every method.

**Принято:** Для существенного public contract документировать owner/path, purpose, allowed consumers, inputs/outputs, preconditions, mutation/effect, sync/async, ownership/lifetime, failures, ordering, invalidation, tests. Не version every internal interface; persisted/portable formats и snapshot compatibility require explicit separate versions. Breaking public changes trace dependent docs/tests, no silent change to GDD/TS/architecture invariants. Keep local contracts near owner, explicit public export; no empty files on stage 6. Template §9.

Основания: ARCH-PR06/18; ARCH-RP04; ARCH-MD04/20; TS-SS12.

Проверка: 6.41/6.42 contract inventory and traceability.

### 6.4.20. Verification & Scope (ARCH-CO20)

Альтернативы: Утвердить API как working code; mock-only tests; проверка ownership по readonly keyword.

**Принято:** Проверять negative mutation aliasing, multiple instances, lifecycle misuse, partial-init failure, failed restore next-step, event reentrancy, late completions, resource release, source-agnostic execution. Compile-time and runtime checks complement one another. No final method names, tick schedule, error-code enum, network authority, transport or rollback model at 6.4. Detailed contracts on 6.5–6.37, verification design 6.39, consolidated review 6.41/42. No actual code/dependencies/configs/tests until authorized stages.

Основания: ARCH-PR17/18; TS-TD03/04/07; ARCH-MD17–20.

Проверка: 6.39/9/11/12/13 actual tests.

## 5. Ownership matrix

Owner = единственный владелец конкретного изменяемого факта/ресурса. Consumer может иметь права на публичные операции, не право на прямую запись. Матрица определяет области, не физические структуры или сетевую authority.

| Данные / ресурс | Owner | Кто инициирует изменение | Чтение / ограничения |
| --- | --- | --- | --- |
| Game instance lifetime | Создатель до transfer; Match/standalone consumer после explicit transfer | Lifetime owner | Game owns internal lifecycle semantics; no double disposal |
| Game rules & validated configuration | Game | Valid creation or controlled rule operation | Public pure definitions/config per 6.10/6.12 |
| Definition catalog | Game definitions | Validated construction of catalog; version changes controlled | Immutable-by-ownership; visual mapping separate |
| Participants and gameplay permissions | Game | Public participant/lifecycle/command operation | Source-agnostic, available projection |
| Entity stable IDs and allocator | Game world | Game systems | No direct write; instance-scoped |
| ECS technical world and entity registry | Engine ECS instance owned by Game | Game via technical API | Internal technical access; no consumer handles |
| Domain component state | Game (world-local store) | Owning Game systems | Domain data may use Engine ECS storage; no second owner |
| Structural graph / joints semantic data | Game construction/structure | Controlled structural operations | Technical joint mapping separate |
| Solver state, bodies, colliders, technical joints | Engine physics world owned by Game | Game via technical operations; solver step | Rapier technical truth; no public raw world |
| Mapping stable ID ↔ technical handles | Game mapping owner; technical validity Engine | Game-controlled structural update/restore | Rebuild/validate; transient |
| Energy, signals, automation, damage | Respective Game domain subsystem | Explicit Game systems | Read views/controlled operations, no cross-writer |
| Game tick, rule timers, RNG | Game | Step and controlled restore | No wall time |
| Fixed step scheduling / wall-time accumulator | External runner/Match; technical mechanism if used | External lifecycle | Game consumes explicit steps, not RAF |
| Command queue and execution outcomes | Game | Participant intent, Game execution | Scope and bounds; network queue not here |
| Full checkpoint and bounded history | Game | Capture/restore/eviction API | Independent retained data; no live references |
| Participant state and events policy | Game | Game derivation at coherent boundary | Only permitted data; not full checkpoint |
| External session state and external queues | Match / external adapter | Session lifecycle | Not Game rules, networking details 7 |
| Presentation pose buffers / camera / effects | Presentation | Public projection/visual control | Not game truth |
| GPU resources and shared loaded assets | Resource owner Core renderer/media or Presentation as defined | Owned load/create/release | Lease only when shared; disposal contract 6.30/6.31 |
| Physical input and context | Core Input | Device/input lifecycle | Semantic mapping outside Game; game control state separate |
| Audio resource and playback instance | Core audio tool / consumer owning playback lifecycle | External presentation/UI | No game rules |
| Blueprint portable semantic content | Game Blueprint domain | Validation/capture/recreate operation | Immutable data, not live instance |
| Blueprint library records / metadata | External app repository | Application save/delete/import use case | Generic Storage tool does not know rules |
| DB connection/transaction, object URL | Core owning tool | Explicit storage/file operation | Browser-specific; commit/failure explicit |
| Settings, local UI selection/drafts, read models | App stores/local components | App actions or read-model binding | Not Game state; invalidate stale selection |
| Setup registry / readiness | App setup owner and Core lifecycle runner | Composition startup/teardown | Scope, retry, cancellation |
| Asset/config passive files | Client assets/config | Reviewed file/config updates | No reverse imports or behavior registry |

Distinguish Game as aggregate owner from subsystem writer: a subsystem may delegate technical storage to Engine, but cannot let two systems independently own the same field. Exact component field-level write matrix in 6.14. No shared mutable global ECS stores or physics handles across instances.

## 6. Contract classes and data access

| Contract kind | Owner and effect | Output lifetime |
| --- | --- | --- |
| Pure value / definition query | Owner, no gameplay mutation | Immutable or independent |
| Read projection | Game/Match, coherent allowed data | Retained, no aliases to mutable state |
| Intent submission | Game validates and accepts/rejects | Admission result, not applied guarantee |
| Step / execution | Game; invokes technical operations | Committed tick result or fault |
| Event subscription | Owner publishes committed facts | Independent event values, explicit unsubscribe |
| Full checkpoint | Game | Independent capture, compatible version |
| Full restore | Game controlled replace | Explicit outcome and invalidation |
| Available-state application | Game distinct contract | Scope-aware outcome; no invented unknown state |
| Resource lifecycle | Resource owner | Resource/lease according to explicit ownership |
| External async I/O | Core/app/session owner | Completion bound to operation context |

Access modes:
- owned: holder must release resource according to contract; explicit transfer changes owner.
- retained read data: consumer can retain, no mutation of owner through it.
- borrowed: synchronous limited lifetime, no transfer, no retention across mutation/await; mainly technical/internal.
- immutable shared: safe sharing by actual invariant, not merely type annotation.
- derived cache: rebuildable from owning facts, no independent authority.

Examples of invalid assumptions: Readonly<T> does not protect nested references; ReadonlyArray<T> does not make underlying array immutable; Object.freeze is shallow and not a universal protection of typed arrays; read-only view on ECS still changes if underlying store changes. Snapshot capture copies or safely owns all necessary data. A consumer-owned output buffer is possible for measured hot paths but ownership, aliasing, capacity and validity must be explicit. No native SDK object in public Game DTO.

## 7. Lifecycle and failure protocol

Conceptual states only; 6.10/6.33/6.37 choose actual states/API. Do not conflate scheduler paused with gameplay mode or session connection.

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Ready: success
    Initializing --> Faulted: failure
    Ready --> Running: begin execution
    Running --> Ready: stop stepping at safe boundary
    Ready --> Faulted: unexpected fault
    Running --> Faulted: invariant failure
    Faulted --> Disposed: release
    Initializing --> Disposed: cancel / cleanup
    Ready --> Disposed: release
    Running --> Disposed: stop then release
    Disposed --> [*]
```

Running denotes execution enabled, not implicit wall-clock loop inside Game. Headless consumers may drive explicit step directly according to eventual ready-state contract. Faulted is not guaranteed recoverable: controlled restore may be possible only if contract explicitly permits and verifies it; otherwise replace instance. Dispose repeated safely at public boundary, underlying SDK free only once; partially failed disposal status must be visible. No callbacks into destroyed resources. Init may have async technical prerequisites; main simulation step does not await I/O.

Resource lifetime protocol:
1. Create resources in dependency order; register cleanup after each successful acquisition.
2. Validate and publish ready object only after required prerequisites.
3. Transfer lifetime responsibility explicitly when handing an instance to Match.
4. On stop, block new operations, detach external producers/subscriptions, cancel/guard pending work, reach safe boundary.
5. Release owned resources in reverse dependency order; do not release shared resource while another valid owner/lease uses it.
6. On init failure release acquired resources; on release error continue independent cleanup and report failure.
7. If late async load completes after invalidation, dispose returned owned resource rather than publish into new context.

The exact cleanup ordering among Input, presentation, audio, Game, WASM, transport is defined by corresponding owner/lifecycle, not assumed all resources depend on each other. No mandatory disposable framework.

## 8. Errors and commit boundary

| Failure class | Example | Owner response |
| --- | --- | --- |
| Domain rejection | Insufficient build budget | Typed reason, no rejected operation's gameplay effect |
| Input validation | Unknown definition, invalid number | Reject before mutation; bounded parsing |
| Lifecycle rejection | Operation after dispose or while invalid phase | Explicit failure according to public contract |
| Technical expected failure | Unsupported operation or resource limit | Structured result or contract-defined error, no silent success |
| Unexpected invariant/SDK fault | Failure after partial topology modification | Stop unsafe execution; preserve coherent state if proven, else faulted; no successful tick publication |
| External I/O failure | Storage quota, asset fetch failure | External owner handles retry/fallback/status, not Game rules |
| Subscriber fault | UI consumer throws after commit | Delivery diagnostic; committed state remains valid; isolate other subscribers |

Intent admission, applied/rejected outcome and external UI pending/unknown state are separate. No user-facing string or locale in Game reason codes. No network delivery semantics selected. Error fields must not leak inaccessible world facts. Expected rejection must not mutate target gameplay state; command consumption/result bookkeeping may legitimately advance per contract. Unexpected fault may leave internal technical state unusable, so do not serve it as coherent state. Keep last valid independent projection only if clearly marked stale by external owner.

Conceptual discriminated result (not global shared type or approved Game API):
```ts
type tExampleOperationResult =
  | { readonly ok: true; readonly value: iExampleValue }
  | { readonly ok: false; readonly reason: tExampleRejection };

type tExampleRejection = 'invalidInput' | 'notAllowed';
```
Names illustrative; real domain codes and payloads defined by owner; ordinary getters need no Result wrapper absent fallibility. Unexpected errors not flattened into normal domain rejection. Caught unknown narrowed at boundary. No hidden fallback to partial state.

## 9. Public contract description template

For every significant contract, later documents must specify:

| Field | Required meaning |
| --- | --- |
| Owner / path / public export | Location and source of truth |
| Consumers | Allowed module(s) and restricted capabilities |
| Purpose | Gameplay or technical semantics, not just signature |
| Input | Type, units, IDs, bounds, trust and ownership |
| Preconditions | Lifecycle, permissions, execution phase, availability |
| Output | Result type, coherence boundary, lifetime/retention |
| Effects | Write set, resource creation, events and other observable effects |
| Execution | Sync/async, ordering, reentrancy, timeout/cancellation if relevant |
| Failure | Expected rejection vs fault, cleanup, state guarantee |
| Compatibility | Format/schema/build version where applicable |
| Verification | Positive/negative behavior, ownership tests, risk IDs |

Contract placement example only, not scaffold:
```text
engine/src/
  index.ts                # explicit public technical exports
  physics/                # technical types & implementation (6.8)
game/src/
  index.ts                # explicit public Game exports
  commands/               # owner-local command/result contracts (6.13)
  state/                  # state contracts (6.25–6.27)
apps/client/src/
  match/                  # external session public contract (6.33)
  presentation/           # visual contract (6.30)
  core/platform/tool/     # generic Tool contracts (6.28/6.32)
```
Files/names inside these areas deferred. No global contracts folder or generic manager. Public API compatibility changes traced across consumers and docs, version portable formats separately.

## 10. Ownership scenarios

| Scenario | Sequence and invariant |
| --- | --- |
| Build component | App intent→Match→Game validation→Game domain mutation + Engine technical operation→commit→result/projection; no App ECS mutation |
| Structural split | Game graph owner identifies change; mapping/technical world update coordinated; stable part identity and individual state preserved; partial failure not published |
| Render update | Match passes available read data to Presentation; renderer owns visual objects; no Game instance or gameplay write capability |
| Capture/restore | Game captures independent checkpoint; validate candidate, replace at boundary, invalidate old handles and projections, cleanup candidate/old resources according to outcome |
| Blueprint import | External bounded I/O + structural validation; Game semantic validation; library metadata externally committed; recreate under current gameplay rules |
| Two worlds | Game A/B own isolated mutable world state; dispose A does not invalidate B; immutable definitions may share |
| Switch session during asset load | External generation changes, cancel or ignore stale result, release late resource; no late mutation of new session |
| Listener failure | State already committed; listener exception isolated, report delivery failure; no rollback of committed state |

Sequences illustrate contracts and ownership, not final step order or network protocol.

## 11. Verification

| Future check | Criterion | Stage |
| --- | --- | --- |
| Mutate supplied command object after submission | Queued normalized command unaffected | 6.13 / 11/13 |
| Mutate returned data/typed buffer | Internal live state and retained history unaffected | 6.25–27 / 11/13 |
| Two instances and dispose one | Other world/handles/history remain valid | 6.5/6.10 / 11/13 |
| Invalid build/partial solver failure | Explicit failure; no invalid committed result | 6.14/6.17 / 11/13 |
| Restore candidate invalid | Original preserved where guaranteed; no leaked candidate | 6.26 / 11/13 |
| Restore then next step | Required state and mapping complete | 6.25/26 / 11/13 |
| Subscribe/unsubscribe/reentrant mutation | Determined ordering, no mutation during protected phase | 6.13/14 / 11/13 |
| Init/dispose race | No late publish, resources cleaned exactly by owner | 6.37 / 11/13 |
| Incorrect lifecycle use | Explicit rejection, no hidden side effects | 6.10 / 11/13 |
| Headless import graph | No DOM/network/UI, no SDK leak through public types | 6.39 / 9/12 |
| Error projection | No inaccessible entity facts or raw internal stack | 6.27/6.35 / 11/13 |
| Memory profile | Bounded history, no gratuitous per-tick full copies | 6.26/6.39 / 8/11/13 |

These are planned checks; no execution at 6.4. Exact quantitative criteria from TS and later Roadmap, not new thresholds.

## 12. Risk register

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-COR01 | Ambiguous writer / duplicate authoritative local state | Critical | ARCH-PRR04/08, TS-SMR01 | 6.14/6.35 |
| ARCH-COR02 | Input/output mutable alias corrupts live state or history | Critical | ARCH-MDR11, TS-SMR02, TS-SSR03 | 6.13/6.25/26 |
| ARCH-COR03 | Stale/reused ID or technical handle targets wrong entity | Critical | TS-ECR03/04 | 6.11/6.17/6.26 |
| ARCH-COR04 | Partial topology mutation published as successful | Critical | ARCH-PRR05, TS-SSR04 | 6.14/6.17/6.26 |
| ARCH-COR05 | Full restore missing pending state or wrong version | Critical | ARCH-PRR07, TS-TDR02 | 6.25/6.26 |
| ARCH-COR06 | Reentrant or throwing subscriber corrupts execution | Critical | ARCH-PRR06, TS-STR03/04 | 6.13/6.14 |
| ARCH-COR07 | Double free/leak of native/GPU resources | Critical | ARCH-PRR09, TS-PE23 | 6.8/6.30/6.37 |
| ARCH-COR08 | Shared mutable global instance resources | Critical | ARCH-PR07, TS-SM04 | 6.5/6.7/6.10 |
| ARCH-COR09 | Late async result updates replaced session | High | TS-SM12 | 6.31/6.33/6.37 |
| ARCH-COR10 | Expected rejection and technical fault indistinguishable | High | TS-PL13, TS-SM09 | 6.10/6.13 |
| ARCH-COR11 | Public contract exposes SDK/environment types | Critical | ARCH-MDR02/11 | 6.5/6.8/6.10 |
| ARCH-COR12 | Error/diagnostic leaks inaccessible state | Critical | ARCH-PR11/15, TS-TR16 | 6.27/6.35 |
| ARCH-COR13 | Oversized state copies and unmanaged history | High | ARCH-PRR14, TS-SS18 | 6.25/26/6.39 |
| ARCH-COR14 | Generic contract framework or unnecessary abstractions | High | ARCH-PRR02, ARCH-PR16 | 6.38/6.41 |
| ARCH-COR15 | Contract change silently invalidates consumers or format | High | ARCH-PR18, TS-SS12 | 6.41/6.42 |
| ARCH-COR16 | Cancellation/retry repeats an already committed effect | High | TS-SM09/12, TS-ST11 | 6.13/6.32/6.33 |

16 records, 10 critical, 6 high, all open. Prior risks remain open. These records may overlap underlying failure modes, not proof of distinct bugs.

## 13. Foundation block completion

20 decisions ARCH-CO01–ARCH-CO20. Architecture Foundation 4/4 complete at documentary level: 6.1 principles, 6.2 topology, 6.3 dependency allowlist, 6.4 contracts and ownership. Single npm project and module boundaries unchanged. New generic policies: explicit resource transfer, retained vs borrowed access, discriminated expected failure where needed, protected publication and no reentrant mutation, lifecycle fault state, stale async generation. These were selected within delegated plan, not independently confirmed by implementation.

Detailed Engine/Game internal API, field-level ownership, exact lifecycle transitions, state formats, event order, renderer placement and network model still open. Reviewed relevant Blind docs and actual storage/setup code, not all repository files. No new source/config files, dependencies, install/build/runtime tests. Next: 6.5 Engine Core.
