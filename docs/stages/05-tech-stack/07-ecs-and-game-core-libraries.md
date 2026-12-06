# 5.7 — ECS & Game Core Libraries

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** bitECS условно выбран; пригодность под нагрузкой и совместимость ожидают проверки.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Language](03-programming-language.md), [Engine Strategy](04-game-engine-strategy.md), [Physics](06-physics-engine.md), [Construction](../02-game-design/04-construction-system.md), [GDD Physics](../02-game-design/06-physics-system.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель

Выбрать технологию организации сущностей, компонентов, запросов и вспомогательных данных Game. Не выбирать окончательную архитектуру, схемы, методы Game API, сетевую синхронизацию, форматы данных, математическую библиотеку или алгоритмы структурных нагрузок. ECS — инструмент реализации, не владелец игровых правил. Сохранять независимость Game от UI, рендера, браузерных событий и сети.

## 2. Сравнение кандидатов

| Критерий | bitECS | Miniplex | Becsy | Собственный ECS / обычные структуры |
| --- | --- | --- | --- | --- |
| Хранение | Гибкое SoA/AoS/typed arrays | Plain objects | Схемы и буферы | По задаче |
| Запросы | Готовые | Готовые | Готовые | Реализовать |
| Планирование систем | Собственное | Собственное | Framework scheduler | Собственное |
| Изоляция от UI | Возможна | Core без React | Возможна | Возможна |
| Многопоточность | Не обязательна; нет встроенного scheduler | Не обязательна | Документация отмечает, что ещё не реализована | Не обязательна |
| Лицензия | MPL-2.0 | MIT | Проверить конкретный пакет при пересмотре | Нет новой библиотечной лицензии |
| Версия-кандидат | 0.4.0 | 2.0.0 | Не фиксируется | Не применимо |
| Производительность проекта | Не измерена | Не измерена | Не измерена | Не измерена |

bitECS 0.4 — переработанный TypeScript API с гибким storage, relations, queries и отдельной serialization. Не использовать 0.3 API. Miniplex даёт более простой объектный подход и не навязывает scheduler; npm 2.0.0 опубликован в 2023, проверить актуальность при пересмотре. Becsy имеет более широкую модель систем и схем; заявленную цель многопоточности не принимать за реализованную возможность. Koota также рассмотрен качественно: ECS-based state management для TS/React, но дополнительные преимущества относительно минимального core не доказаны; не выбран. Собственный ECS имеет полный контроль, но требует самостоятельно поддерживать жизненный цикл, индексы и запросы. Не доказано, что bitECS быстрее альтернатив. Выбор условен до проверки совместимости и будущих прототипов.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-EC01 | ECS Strategy | bitECS 0.4 conditional selection |
| TS-EC02 | Execution Ownership | Game-owned system execution |
| TS-EC03 | Entity Identity | Stable Game identity, local ECS handles |
| TS-EC04 | World Ownership | Independent world-local storage |
| TS-EC05 | Storage Model | Hybrid AoS/SoA storage |
| TS-EC06 | Component Semantics | Data components and explicit domain behavior |
| TS-EC07 | Queries | Typed queries with explicit ordering needs |
| TS-EC08 | Mutation Boundaries | Controlled structural mutations |
| TS-EC09 | Construction Graph | Explicit domain graph with ECS integration |
| TS-EC10 | Physical Group Mapping | Independent entity-to-physics mapping |
| TS-EC11 | Functional Networks | Distinct physical and functional relations |
| TS-EC12 | Definitions and Resources | Definitions, instances and resources separated |
| TS-EC13 | Events and Observers | Explicit domain events, local observers where useful |
| TS-EC14 | Snapshots | Game-owned state capture and validation |
| TS-EC15 | History and Recovery | Bounded independent history capability |
| TS-EC16 | Core Utilities | Standard primitives before additional libraries |
| TS-EC17 | License and Versions | Pinned candidate and MPL compliance |
| TS-EC18 | Performance and Fallback | Measured workload and conditional acceptance |

## 4. Решения

### 5.7.1. ECS Strategy (TS-EC01)

- A. Object-only domain model.
- B. Full custom ECS.
- C. Opinionated ECS framework.
- D. bitECS 0.4 conditional selection.

**Принято:** D. Использовать bitecs@0.4.0 как основной кандидат для регистрации сущностей, состава компонентов и выборок. Miniplex 2.0.0 — резервный объектный подход; собственная компактная реализация допустима только после доказанного ограничения библиотек. Не устанавливать конкурирующие ECS. Выбор условен по совместимости, нагрузке и лицензионным обязательствам.

### 5.7.2. Execution Ownership (TS-EC02)

- A. Framework-owned loop.
- B. Render-driven systems.
- C. Automatic parallel scheduler.
- D. Game-owned system execution.

**Принято:** D. Системы — собственные функции/объекты предметной логики, вызываемые управляемым игровым циклом. bitECS не должен определять время, правила, UI или сетевой режим. Порядок, стадии, обработка ошибок и частота определяются в 5.9/6. Не вводить scheduler library заранее.

### 5.7.3. Entity Identity (TS-EC03)

- A. Persist raw eid.
- B. Persist physics handle.
- C. Use render UUID as identity.
- D. Stable Game identity, local ECS handles.

**Принято:** D. Числовой eid bitECS — локальный runtime handle, который может переиспользоваться. Устойчивые предметные идентификаторы принадлежат Game. При восстановлении проверять remapping, ссылки и принадлежность миру; не считать версионные eid автоматически стабильными между снимками. Типы ID и генератор — этап 6.

### 5.7.4. World Ownership (TS-EC04)

- A. Global singleton ECS.
- B. Share mutable component arrays across games.
- C. World per render scene.
- D. Independent world-local storage.

**Принято:** D. Каждый экземпляр Game владеет ECS world и изменяемыми хранилищами компонентов. Документация bitECS предупреждает о конфликте глобальных компонентных массивов при нескольких мирах с отдельными индексами; предпочтительны world-local stores. Не переносить mutable module-level stores из простых примеров. Проверить независимость двух миров и восстановление нового мира.

### 5.7.5. Storage Model (TS-EC05)

- A. Every component is a class.
- B. All data in fixed-size typed arrays.
- C. All state as nested objects.
- D. Hybrid AoS/SoA storage.

**Принято:** D. bitECS 0.4 допускает разные представления. Числовые часто обновляемые данные могут использовать SoA и typed arrays, редкие или сложные данные — обычные структуры/Map. Не выбирать все массивы Float32Array: точность, capacity, рост, очистка и профилирование обязательны. Схемы — 6; математика — 5.8.

### 5.7.6. Component Semantics (TS-EC06)

- A. Component objects own behavior.
- B. Everything is an ECS component.
- C. ECS types encode all domain rules.
- D. Data components and explicit domain behavior.

**Принято:** D. ECS-компонент — данные/признак состава, не обязательно физическая деталь. Игровая деталь может иметь несколько ECS-компонентов. Правила в Game, понятные операции и инварианты. Каталог, глобальные правила, очереди, графы и ресурсы не обязаны представляться сущностями. Не превращать ECS в универсальную базу данных.

### 5.7.7. Queries (TS-EC07)

- A. Scan entire game each time.
- B. Assume query order is stable.
- C. Use library results as public API.
- D. Typed queries with explicit ordering needs.

**Принято:** D. Использовать query(world, ...) и фильтры 0.4 по необходимости; не копировать defineQuery из 0.3. Контролировать типы, стоимость выборок, изменение состава при обходе и актуальность результатов. Порядок ECS query не считать контрактом детерминизма; задавать существенный для правил порядок явно на этапе 6.

### 5.7.8. Mutation Boundaries (TS-EC08)

- A. External writes directly into stores.
- B. Every component change triggers game rules.
- C. Mutate during physics step.
- D. Controlled structural mutations.

**Принято:** D. Добавление/удаление сущностей и компонентов, изменение связей и перестроение физики проходят согласованные операции Game. Проверять поведение удаления при обходе, deferred query commits и observers конкретной версии. Безопасные фазы и атомарность предметных переходов — 6. Не вводить универсальный command-buffer framework заранее.

### 5.7.9. Construction Graph (TS-EC09)

- A. ECS relation tree only.
- B. Physical bodies are the graph.
- C. Store every relation as render hierarchy.
- D. Explicit domain graph with ECS integration.

**Принято:** D. Сохранять граф игровых деталей и соединений из GDD. Поддерживать произвольные циклы, альтернативные жёсткие пути, подвижные связи, собственные данные ребра и несколько функциональных связей между одинаковыми деталями. bitECS relations — кандидат для простых ссылок, а не доказательство достаточности для мультиграфа. Специализированное графовое представление и алгоритмы — 6.

### 5.7.10. Physical Group Mapping (TS-EC10)

- A. One eid equals one rigid body.
- B. Use collider as stable entity.
- C. ECS automatically manages physics memory.
- D. Independent entity-to-physics mapping.

**Принято:** D. Жёсткие группы могут агрегировать несколько деталей в одно Rapier body с коллайдерами; подвижные части остаются отдельными телами. Сохранять идентичность деталей, связь с коллайдерами и актуальные handles. При merge/split/restore обновлять соответствия, не дублировать массу/повреждения. Rapier остаётся владельцем solver state, Game — предметных данных.

### 5.7.11. Functional Networks (TS-EC11)

- A. Reuse rigid graph as electrical network.
- B. Use hierarchy for all signals.
- C. Add generic graph engine dependency now.
- D. Distinct physical and functional relations.

**Принято:** D. Энергетические и сигнальные связи отличаются от механических. Не считать разрыв любого физического ребра автоматическим удалением всех функциональных связей. Проверять конфигурации, порты, циклы и последствия по GDD. На данном этапе не выбирается graph library; Map/Set и собственные предметные алгоритмы — базовые кандидаты.

### 5.7.12. Definitions and Resources (TS-EC12)

- A. Copy complete definitions into every entity.
- B. Put WASM objects in portable components.
- C. Serialize library objects indiscriminately.
- D. Definitions, instances and resources separated.

**Принято:** D. Различать каталог определений, экземпляры деталей, данные состояния и runtime ресурсы (World, коллайдеры, контроллеры). Не включать Three.js, Vue, WebRTC или browser events в ECS Game. Использовать ссылки на определения с проверкой совместимости; точные структуры и ownership — 6.

### 5.7.13. Events and Observers (TS-EC13)

- A. Global event bus required.
- B. Every rule implemented in observers.
- C. No typed event semantics.
- D. Explicit domain events, local observers where useful.

**Принято:** D. bitECS observe/onAdd/onRemove/onSet может помогать отслеживать состав, но прямое изменение пользовательских массивов не следует считать автоматически наблюдаемым. Не использовать callbacks как единственный механизм обязательных правил или восстановления. Не добавлять Event Bus/DI/FSM framework без доказанной необходимости. Семантика результатов, событий и порядка — 6.

### 5.7.14. Snapshots (TS-EC14)

- A. Serialize entire world blindly.
- B. Persist raw eid and all handles.
- C. Choose network serializer as Game core.
- D. Game-owned state capture and validation.

**Принято:** D. bitecs/serialization предоставляет SoA/AoS/observer/snapshot инструменты; это кандидаты, не полный Game snapshot. Сохранить предметные данные, графы, состояние времени, определения и физический снимок Rapier при необходимости; восстановить целостность, актуальные ссылки и transient caches. Сериализацию и форматы выбирать в 5.16; не импортировать сетевой транспорт в Game.

### 5.7.15. History and Recovery (TS-EC15)

- A. ECS rollback automatically.
- B. Retain all query results forever.
- C. Tie history to network packets.
- D. Bounded independent history capability.

**Принято:** D. Game может хранить собственные предыдущие состояния. История не равна ECS change tracking и не зависит от сети. Проверять восстановление после изменения топологии, id reuse, освобождение ресурсов и отсутствие повторных старых событий. Частота, глубина, память, full/delta и правила восстановления — 5.16/6/7 по ответственности.

### 5.7.16. Core Utilities (TS-EC16)

- A. Install broad utility suite.
- B. Implement universal engine toolkit.
- C. Choose all patterns as packages.
- D. Standard primitives before additional libraries.

**Принято:** D. В 5.7 выбрать только ECS как новую зависимость-кандидат. Map, Set, arrays и typed arrays достаточны как стартовые примитивы; graph algorithms, queues, ID, PRNG и FSM оценивать по предметной потребности. Математика, сериализация, профилирование и тесты имеют собственные подэтапы. Не выбирать lodash, DI, event bus, graph library или PRNG package без задачи.

### 5.7.17. License and Versions (TS-EC17)

- A. Assume MIT.
- B. Ignore copyleft in bundles.
- C. Use latest main branch.
- D. Pinned candidate and MPL compliance.

**Принято:** D. bitecs 0.4.0 опубликован под MPL-2.0. При распространении сборки предоставить доступ к соответствующему исходному коду MPL-covered файлов, включая изменения при их наличии, уведомления и условия лицензии согласно §§3.1–3.3. Отдельные файлы собственного приложения не обязаны автоматически переходить под MPL. Не модифицировать библиотеку без необходимости. Проверить точный source archive, notices, сборку и транзитивные зависимости до релиза. Не утверждать лицензию проекта. Точная версия проверяется в 5.19/5.22/9.

### 5.7.18. Performance and Fallback (TS-EC18)

- A. Assume ECS faster than objects.
- B. Benchmark only synthetic iteration.
- C. Treat documentation as completed tests.
- D. Measured workload and conditional acceptance.

**Принято:** D. Проверить создание/удаление, изменение состава, queries, переиспользование eid, capacity/GC, графы, массовые сборки, snapshot/restore, два независимых Game и взаимодействие с Rapier. Измерять на целевых браузерах и реальных сценариях; не обещать выигрыш относительно Miniplex или Map. Если ECS не даёт нужной корректности или приемлемой стоимости, пересмотреть bitECS/Miniplex/компактную реализацию без автоматического изменения GDD. Практические проверки в 11/13 по Roadmap.

## 5. Концептуальное распределение данных (не архитектура)

| Область | Технологическое направление |
| --- | --- |
| Entity registry, component membership, queries | bitECS |
| Часто обновляемые числа | SoA / typed arrays при обосновании |
| Редкие и сложные данные | AoS / обычные типизированные структуры |
| Каталог определений | Предметные данные вне обязательного ECS |
| Физические, энергетические, сигнальные связи | Предметные графы, возможные ECS relations |
| Physics solver | Rapier; отдельный World и ресурсы |
| Game rules, state, history | Собственные механизмы Game |
| UI, Rendering, Networking | Внешние области; не зависимости ECS Game |

Пример: машина с 20 деталями, объединёнными в 3 жёсткие группы, сохраняет 20 идентичностей деталей и граф связей; наличие 3 физических тел не означает 3 игровые сущности. Точная декомпозиция сущностей не утверждена.

## 6. Проверки

| Сценарий | Критерий |
| --- | --- |
| Headless | Работа Game без canvas, DOM, UI и сети |
| Multiple worlds | Данные двух экземпляров не пересекаются |
| ECS churn | Добавление/удаление, re-use eid, отсутствие stale data |
| Queries | Корректность состава при изменениях, значимый порядок явно задан |
| Graph | Циклы, параллельные ребра, альтернативные пути, отдельные функциональные связи |
| Physics | Агрегация, merge/split, актуальность handles |
| State | Восстановление состава, графов, данных, физического мира, identity mapping |
| History | Контролируемая память и повторное восстановление без stale events |
| Performance | Время систем, запросов, mutations, allocations, память и GC на целевых сценариях |
| Release | Совместимость pinned package и типов; MPL notices и доступ к covered source |

Ни одна практическая проверка не выполнена. Численные пороги — 5.21/8, реализация — 11/13. Не подменять структурную модель нагрузки и устойчивость solver выбором ECS.

## 7. Источники

Документальное исследование 2026-12-06. Точные API проверять после установки pinned package; документация может меняться.

| ID | Источник | Основание |
| --- | --- | --- |
| C01 | [bitECS npm](https://www.npmjs.com/package/bitecs?activeTab=readme) | Версия 0.4.0, MPL-2.0 |
| C02 | [Introduction](https://bitecs.dev/docs/introduction) | Storage agnostic, TypeScript rewrite |
| C03 | [Migration guide](https://github.com/NateTheGreatt/bitECS/blob/main/docs/MIGRATION_GUIDE_0.4.0.md) | Отличия 0.3 и 0.4 |
| C04 | [World](https://bitecs.dev/docs/world) | World ownership, shared entity index |
| C05 | [Entity](https://bitecs.dev/docs/entity) | Числовые и переиспользуемые eid |
| C06 | [Component](https://bitecs.dev/docs/component) | SoA, AoS, typed arrays, component identity |
| C07 | [Query](https://bitecs.dev/docs/query) | Выборки и изменения состава |
| C08 | [Relationships](https://bitecs.dev/docs/relationships) | Отношения и stores |
| C09 | [Serialization](https://bitecs.dev/docs/serialization) | Отдельные serializers |
| C10 | [API reference](https://bitecs.dev/api) | Core API и observers |
| C11 | [Multithreading](https://bitecs.dev/docs/multithreading) | Worker-friendly storage, без встроенного threading API |
| C12 | [Miniplex npm](https://www.npmjs.com/package/miniplex?activeTab=readme) | 2.0.0, MIT, plain objects, собственные системы |
| C13 | [Becsy introduction](https://lastolivegames.github.io/becsy/guide/introduction), [systems](https://lastolivegames.github.io/becsy/guide/architecture/systems) | Framework, статус многопоточности |
| C14 | [Koota repository](https://github.com/pmndrs/koota) | Дополнительный ECS-кандидат |
| C15 | [Mozilla MPL 2.0](https://www.mozilla.org/en-US/MPL/2.0/), [FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/) | Лицензионные обязательства при распространении |

## 8. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-ECR01 | Recycled eid и устаревшие ссылки | Высокий | 6, 11, 13 |
| TS-ECR02 | Общие stores между независимыми Game | Высокий | 6, 11 |
| TS-ECR03 | Некорректное восстановление ECS и physics mapping | Критический | 5.16, 6, 11, 13 |
| TS-ECR04 | Недостаточная модель графов/циклов/параллельных связей | Критический | 6, 8, 11 |
| TS-ECR05 | Churn, query updates, capacity и память | Высокий | 5.21, 11, 13 |
| TS-ECR06 | Случайное использование старого API 0.3 | Высокий | 5.19, 9, 11 |
| TS-ECR07 | MPL-covered source и уведомления отсутствуют в релизе | Высокий | 5.22, 9, 15 |
| TS-ECR08 | Избыточные ECS/utility abstractions | Средний | 6, 12 |
| TS-ECR09 | Недетерминированный порядок и скрытые observer effects | Высокий | 5.9, 6, 7, 13 |
| TS-ECR10 | Pre-1.0 API и совместимость TypeScript/toolchain | Высокий | 5.19, 5.22, 9 |

Все риски открыты. Никакие алгоритмы, API, capacity, частоты и форматы не утверждены. Риски не заменяют реестр 5.6.

## 9. Итог

18 решений TS-EC01–TS-EC18. bitECS@0.4.0 условно выбран; Miniplex — резерв. Собственные системы, hybrid storage, предметная идентичность, независимые world stores, отдельные графы конструкций и функциональных сетей, контролируемое состояние и история. MPL-2.0 требует выполнения условий распространения; лицензия приложения не утверждена. Другие core utility пакеты не выбраны. Версии и выбор критериев подготовлены самостоятельно, практические проверки не проводились. Исходный код, зависимости и инфраструктура не менялись.

Этап 5: 7/22 (31,82%), 128 решений суммарно, 8 документов с планом. Следующий подэтап — 5.8 Mathematics после сообщения «Дальше».
