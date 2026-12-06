# 5.12 — State Management

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** Pinia и стратегия разделения состояния выбраны; практическая совместимость не подтверждена.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Language](03-programming-language.md), [Game Engine Strategy](04-game-engine-strategy.md), [Physics](06-physics-engine.md), [ECS](07-ecs-and-game-core-libraries.md), [Simulation](09-simulation-technologies.md), [Frontend](10-frontend-framework.md), [UI & Styling](11-ui-and-styling.md), [UI/UX Review](../04-ui-ux/18-ui-ux-review.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Определить управление состоянием вне Game, реактивную интеграцию с Vue, lifecycle и правила разделения ownership. Не выбирать окончательные stores, API, схемы, хранилища, сетевой протокол, частоты публикации или способы сериализации. Game имеет собственное состояние и возможность истории; не зависит от frontend и сети. Не изменять исходный код, конфигурации и зависимости.

## 2. Сравнение

| Подход | Плюсы | Ограничения | Решение |
| --- | --- | --- | --- |
| Vue Reactivity / composables | Встроенные, гибкие, минимальные зависимости | Общий lifecycle, reset, devtools и соглашения проектировать самостоятельно | Локальное и ограниченное общее состояние |
| Pinia | Vue-native stores, типы, actions/getters, DevTools | Дополнительный пакет и peer dependency; не Game storage | Общий app/UI state |
| Vuex 4 | Знакомая централизованная модель | Для нового Vue проекта Pinia рекомендован официально | Не выбран |
| XState | Явные state machines/actors | Другой тип абстракции и дополнительный runtime | Не обязателен; только при доказанной сложности |
| Own universal state library | Полный контроль | Избыточная реализация и сопровождение | Не выбран |

Качественная оценка, не benchmark. Выбран гибридный подход: Vue локально, Pinia для необходимого разделяемого состояния, Game для предметного состояния, внешние подсистемы для собственных ресурсов. XState не считается непригодным; конечные автоматы могут быть реализованы простыми типизированными переходами при необходимости. Точные версии невыбранных пакетов не фиксируются.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-SM01 | State Strategy | Pinia + Vue Reactivity + independent Game |
| TS-SM02 | Version & Dependencies | Stable Pinia 4.1.0 candidate |
| TS-SM03 | Ownership | Explicit state ownership by domain |
| TS-SM04 | Game Independence | Framework-agnostic Game state |
| TS-SM05 | Store Authoring | Typed Setup Stores by responsibility |
| TS-SM06 | Store Scope | Local first, shared only when necessary |
| TS-SM07 | Read Models | Read-only selective Game projections |
| TS-SM08 | Reactivity Boundary | Shallow root replacement |
| TS-SM09 | Actions & Results | Intent and confirmed result separation |
| TS-SM10 | Entity References | Stable references and selection reconciliation |
| TS-SM11 | Application Session State | External lifecycle views |
| TS-SM12 | Async Consistency | Context-aware operation lifecycle |
| TS-SM13 | Update Cadence | Selective updates and separate presentation path |
| TS-SM14 | Settings and Persistence | Explicit allowlisted settings persistence |
| TS-SM15 | History and Restore | Separate UI drafts, editor history and Game history |
| TS-SM16 | Lifecycle & Cleanup | Explicit store and subscription lifecycle |
| TS-SM17 | Debugging & Store Composition | Minimal stores and explicit dependencies |
| TS-SM18 | Verification | State ownership and integration tests |

## 4. Решения

### 5.12.1. State Strategy (TS-SM01)

- A. Vuex as main store.
- B. Only global composables.
- C. XState for all application state.
- D. Pinia + Vue Reactivity + independent Game.

**Принято:** D. Pinia выбран для разделяемого состояния приложения; локальные состояния остаются в Vue ref/reactive/computed. Game владеет предметным состоянием независимо. Vuex — не нужен для нового проекта, XState — специализированная альтернатива для сложных переходов, не обязательная зависимость. Не добавлять второй глобальный store.

### 5.12.2. Version & Dependencies (TS-SM02)

- A. Pinia 2 for Vue 2.
- B. Unpinned latest.
- C. Ignore required peers.
- D. Stable Pinia 4.1.0 candidate.

**Принято:** D. На 2026-12-06 официальный релиз Pinia 4.1.0 (2026-10-14), MIT, ESM-only ветка 4. Начиная с v4 требуется @vue/devtools-api как peer dependency. Выбран pinia@4.1.0; совместимую версию @vue/devtools-api определить по метаданным выбранного пакета на 5.19/9. Точный manifest не удалось независимо получить через unpkg; не утверждать конкретные peer ranges или совместимость TS7 без проверки. Vue 3.5.47, TS7 candidate/TS6 fallback из 5.10 сохраняются. Проверить типы, exports, лицензии и production tree shaking; ничего не устанавливать.

### 5.12.3. Ownership (TS-SM03)

- A. One universal global state.
- B. Duplicate Game in Pinia.
- C. Vue store owns solver.
- D. Explicit state ownership by domain.

**Принято:** D. Game владеет сущностями, правилами, физикой, ресурсами, режимами и собственными снимками. Внешнее приложение владеет состоянием загрузки и сессии, настройки — локальными предпочтениями, UI — фокусом, открытыми панелями, фильтрами и черновиками. Сетевой слой владеет фактическим соединением, renderer — визуальными ресурсами и камерой. Pinia может хранить их ограниченные представления, но не заменяет владельцев. Не путать сетевую authority с владельцем локального экземпляра состояния. Точные границы — 6/7.

### 5.12.4. Game Independence (TS-SM04)

- A. Import Pinia in Game.
- B. Use Vue proxies for components.
- C. Emit network-specific mutations from Game.
- D. Framework-agnostic Game state.

**Принято:** D. Game не импортирует Vue, Pinia, браузерные API, renderer, хранилища приложения или сетевые реализации. Знает участников, полномочия, действия и состояние, не источник их поступления. Внутреннее ECS/physics/domain state сохраняет собственный lifecycle. Внешний код использует публичные операции Game; не передаёт ref/proxy/store как предметный аргумент. Проверить headless Game и два независимых экземпляра.

### 5.12.5. Store Authoring (TS-SM05)

- A. One giant store.
- B. Option Stores only.
- C. Wrap every property in a store.
- D. Typed Setup Stores by responsibility.

**Принято:** D. Основной Pinia API defineStore с setup function; ref/computed и функции для state/getters/actions, storeToRefs для извлечения реактивных свойств. Возвращать все реальные state properties, не прятать их от Pinia/DevTools. Не превращать каждый composable в store. Option Stores допустимы при обосновании; не вводить обязательную обёртку над Pinia. Имена stores, схемы и структура файлов — 6.

### 5.12.6. Store Scope (TS-SM06)

- A. All UI data globally.
- B. Duplicate common data locally.
- C. Global mutable singleton modules.
- D. Local first, shared only when necessary.

**Принято:** D. Внутри компонента — локальные ref/reactive, производные computed; для ограниченного поддерева — props/emits, composables, provide/inject с явным владельцем; Pinia — для данных с несколькими независимыми потребителями или нужным временем жизни. Не считать composable автоматически изолированным: module-level mutable state может стать singleton. Общая настройка и локальный черновик отличаются. Не хранить hover каждого элемента глобально.

### 5.12.7. Read Models (TS-SM07)

- A. Expose mutable Game data.
- B. Copy entire world on each UI change.
- C. Proxy Rapier or ECS stores.
- D. Read-only selective Game projections.

**Принято:** D. Внешняя интеграция формирует согласованные небольшие read models с доступными игровыми данными. UI не получает живые изменяемые ссылки на ECS/solver, не модифицирует предметные данные. Readonly TS — статическое ограничение, не deep freeze; обеспечить владение данными, при необходимости копирование/выделенные буферы. Не требовать полного снимка или неизменяемой копии всего мира на каждом шаге. Не вводить CQRS/event sourcing framework; projection здесь означает данные для чтения.

### 5.12.8. Reactivity Boundary (TS-SM08)

- A. Deep watch Game.
- B. reactive(physicsWorld).
- C. Mutate nested shallowRef and expect update.
- D. Shallow root replacement.

**Принято:** D. Использовать shallowRef для крупных внешних проекций, при обновлении заменять корень; внутри сохранять согласованность и отсутствие mutable aliases. markRaw — исключение для внешних объектов там, где реально нужно, не гарантия для всех вложенных объектов. Game/Rapier/Three.js/Worker resources не хранить в Pinia state. triggerRef при явном ownership и обосновании; не rely on deep proxy. Проверить storeToRefs, root replacement и подписки в pinned version.

### 5.12.9. Actions & Results (TS-SM09)

- A. UI sets health/energy/inventory.
- B. Optimistic success for every click.
- C. Watcher applies Game rules.
- D. Intent and confirmed result separation.

**Принято:** D. UI actions меняют локальное состояние или передают намерение через внешнюю интеграцию; Game определяет игровой результат. Не считать Pinia action игровой командой автоматически, не выполнять предметные правила в store. Для асинхронных операций различать pending, accepted/rejected, error и неизвестный результат по контексту. Preview и draft могут обновляться локально, authoritative state — только по подтверждённым данным Game. Не обещать отмену уже выполненного действия через отмену формы.

### 5.12.10. Entity References (TS-SM10)

- A. Use mesh ID or recycled eid.
- B. Keep mutable selected entity object forever.
- C. Persist all selection through new world.
- D. Stable references and selection reconciliation.

**Принято:** D. UI selection, target, inspected component, inventory/hotbar views используют предметную идентичность с проверкой контекста и доступности. ECS eid, physics handle, instanceId и Vue key не являются универсальным сохраняемым ID. При удалении, merge/split, restore или смене мира обновить/снять недействительные ссылки, не перенаправлять действие на переиспользованный handle. Различать локальный выбор в UI и фактическую игровую экипировку/выбранный активный предмет. Точные ID и generation — 6.

### 5.12.11. Application Session State (TS-SM11)

- A. Store WebRTC connection as game data.
- B. Local menu pauses all players.
- C. Treat connection success as Game ready.
- D. External lifecycle views.

**Принято:** D. Pinia может показывать загрузку ресурсов, меню, lobby/room, состояние подключения, доступность текущей сессии и ошибки на основе фактических внешних событий. Не хранить транспортные объекты, secrets, Worker, timers или solver как state. Подключение, Game lifecycle и UI navigation различаются; solo не зависит от сетевой инициализации. Локальная панель не останавливает общий мир. Политика reconnect, authority, протокол — 7; жизненные циклы — 6.

### 5.12.12. Async Consistency (TS-SM12)

- A. Last completed promise always wins.
- B. Retry every mutation automatically.
- C. Ignore stale events after reset.
- D. Context-aware operation lifecycle.

**Принято:** D. Операции, результаты и подписки привязаны к соответствующему контексту/поколению сессии или ресурса. При смене/закрытии контекста отменять допустимые локальные операции, игнорировать устаревшие результаты и очищать pending state согласованно. AbortController — кандидат для поддерживаемых внешних операций, не откат Game. Не считать timeout доказательством отказа. Не повторять необратимое действие без правил идемпотентности; exact identifiers and policies — 6/7.

### 5.12.13. Update Cadence (TS-SM13)

- A. All Pinia state updated each physics substep.
- B. Fixed throttling for all data.
- C. Renderer reads every entity via Pinia.
- D. Selective updates and separate presentation path.

**Принято:** D. Three.js получает высокочастотные transforms напрямую через внешнюю presentation integration, не через реактивное глобальное хранилище. UI получает нужные значения по изменению/выбранной частоте; критические результаты и сообщения не теряются при coalescing. Не привязывать весь HUD к 60 Hz или каждому кадру. Измерять UI latency, subscription cost, GC, projection size; числа — 5.21/8. Не создавать отдельный queue/cache framework заранее.

### 5.12.14. Settings and Persistence (TS-SM14)

- A. Persist entire pinia.state.
- B. Use storage as source of Game rules.
- C. Save session credentials and objects.
- D. Explicit allowlisted settings persistence.

**Принято:** D. Только разрешённые пользовательские предпочтения (графика, звук, язык, UI scale, remapping после 5.13) могут сохраняться отдельной внешней операцией с валидацией, версией, defaults и обработкой ошибок. Не сохранять автоматически весь Pinia state или Game/connection objects. Blueprint, inventory, editor history и Game Snapshot различаются. Не выбирать pinia-plugin-persistedstate, LocalStorage/IndexedDB или формат до 5.16. Сохранение и применение настроек различаются; сообщать о фактическом результате.

### 5.12.15. History and Restore (TS-SM15)

- A. Pinia time travel rolls back Game.
- B. Undo every gameplay action via store.
- C. Network history owns Game restore.
- D. Separate UI drafts, editor history and Game history.

**Принято:** D. Pinia DevTools и локальные UI undo не являются восстановлением физического мира. Game может хранить собственные прошлые состояния независимо от сети, контролируемо восстанавливая целостность; read models и выбранность после restore обновляются по актуальному состоянию. История редактора относится к согласованным операциям, не даёт бесплатного ремонта, ресурсов или произвольного отката физики. Не создавать второй authoritative snapshot в Pinia. Частота, глубина и форматы — 5.16/6.

### 5.12.16. Lifecycle & Cleanup (TS-SM16)

- A. Global stores survive all sessions unchanged.
- B. Assume $dispose deletes state.
- C. Close game when any panel unmounts.
- D. Explicit store and subscription lifecycle.

**Принято:** D. Различать app-lifetime settings и session-scoped state. Setup Stores требуют собственного reset; store.$dispose останавливает scope/регистрацию и подписки, но не гарантирует удаление сохранённого state entry; при необходимости очистить его явно в согласованном порядке. disposePinia — для уничтожения экземпляра Pinia, тестов/нескольких приложений, не обычного закрытия панели. Отписываться от внешних событий, timers и async tasks; не rely on GC/HMR. Перед повторным входом исключить stale state и listeners. Game lifecycle отдельный.

### 5.12.17. Debugging & Store Composition (TS-SM17)

- A. DevTools is production requirement.
- B. Circular store reads during initialization.
- C. Pinia plugins for every behavior.
- D. Minimal stores and explicit dependencies.

**Принято:** D. Использовать штатные getters/computed, actions и ограниченные $subscribe/$onAction для диагностики и нужных side effects. DevTools только инструмент разработчика; time travel не гарантирует restore Game. Не строить циклические зависимости и чтение друг друга при инициализации; вне компонентов использовать корректный Pinia instance после установки. Не добавлять Vuex, XState, persistence plugin или универсальный event bus без сценария. Не логировать секреты или большие снимки в DevTools. Проверить bundle и production behavior.

### 5.12.18. Verification (TS-SM18)

- A. Only test stores with mocked actions.
- B. Assume typecheck proves runtime correctness.
- C. Compare libraries by popularity.
- D. State ownership and integration tests.

**Принято:** D. Проверить real stores с fresh Pinia, reset/dispose, selectors и subscriptions, stale operations, settings failures, data projection and restore, lifecycle, selection identity, независимость Game от Vue и сети, UI нагрузку при реальной симуляции. @pinia/testing@2.0.2 — кандидат для component tests (не выбран до 5.20); учитывать что createTestingPinia по умолчанию может stub actions, это не доказательство их исполнения. Проверить actual action behavior отдельно. Практические проверки 11/13, budgets 5.21, toolchain 5.19. Не изменять код и зависимости на 5.12.

## 5. Матрица владения состоянием (не окончательная архитектура)

| Данные | Источник истины | Представление в UI |
| --- | --- | --- |
| Entities, damage, energy, resources, inventory, equipment, rules | Game | Read models |
| Physical state and constraints | Rapier внутри Game, под контролем Game | Доступные данные, не handles |
| Game time and history | Game | Выбранные показатели; не полные снимки |
| Component catalog definitions | Предметные определения | Каталог, фильтры, карточки |
| Current room/connection state | Внешняя сессионная/сетевая область | Pinia view; без transport instances |
| App loading/session readiness | Внешнее приложение | Shared app state |
| Graphics/audio/input/language preferences | Внешняя область настроек | Pinia при совместном использовании |
| Open panels, local selection, filters | UI (local/shared scope по необходимости) | Vue refs или Pinia |
| Form draft / preview | UI | Локальные или ограниченные draft stores |
| Confirmed configuration | Game | Read model |
| Camera/render resources | Внешнее представление | Только необходимые показатели |
| Blueprint library | Внешняя область хранения и операций | Метаданные/проекции; не автоматическая копия всего хранилища |

Роль Hotbar разделяется по семантике: представление/привязки локальны там, где это предусмотрено правилами, фактическая доступность, экипировка и применение определяются Game. Не изменять ранее согласованные UX требования. Таблица не утверждает количество stores, их названия, типы или конкретные программные зависимости.

## 6. Концептуальный поток

Game (предметное состояние) → внешняя интеграция → согласованные read models → Vue/Pinia → UI. Обратное направление: UI intention → внешняя интеграция → Game action → фактический результат и новые доступные данные. Внешняя интеграция может планировать работу с Game в main thread или Worker, не меняя предметные правила. Three.js получает отдельные высокочастотные данные представления. Сетевая доставка не относится к Game или Pinia как источнику игровых правил.

Пример: настройка двигателя в UI — черновик целевой скорости. При Apply отправляется намерение изменить настройку. Pending не означает изменение фактической скорости. После результата Game представление обновляется; если действие не принято, не показывать новый параметр как действующий. Если объект удалён при ожидании, старый результат не применяется к другому выбранному объекту. Пример не утверждает имена методов, параметры двигателя или сетевой протокол.

## 7. Матрица будущих проверок

| Сценарий | Критерий |
| --- | --- |
| Game isolation | Game запускается без Vue, Pinia, DOM, renderer и сети |
| Ownership | UI не пишет напрямую в domain stores, solver или ECS |
| Reactivity | Shallow projections обновляются при root replacement; нет aliasing |
| Shared/local scope | Данные доступны только нужным потребителям; независимые тесты |
| Action result | Pending, accepted, rejected, unknown; draft не выдаётся за факт |
| Identity | Removal/restore/reuse не перенаправляет старые selection/actions |
| Async lifecycle | Late result, cancellation, timeout, session generation |
| Reset | Session reset без потери разрешённых app preferences |
| Cleanup | Re-entry, $dispose, state removal when needed, external subscriptions |
| Persistence | Allowlist, invalid data, version/defaults, write failure |
| History | Game restore updates projections; no Pinia time-travel as Game rollback |
| Performance | Реальная UI и simulation load, allocation, cadence, paint, latency |
| Toolchain | Pinia/peer/Vue/TS compatibility, typecheck, production bundle |

Все проверки запланированы, не выполнены. Сценарии не расширяют MVP. Точные бюджеты в 5.21, инструменты 5.20, реализация и проверки 11/13.

## 8. Источники

Документальное исследование 2026-12-06. Метаданные версии и опубликованные документы не заменяют запуск конкретной сборки.

| ID | Источник | Основание |
| --- | --- | --- |
| SM01 | [Pinia npm](https://www.npmjs.com/package/pinia?activeTab=versions), [releases](https://github.com/vuejs/pinia/releases) | 4.1.0, MIT, TypeScript |
| SM02 | [Getting Started](https://pinia.vuejs.org/getting-started.html), [changelog](https://github.com/vuejs/pinia/blob/v4/packages/pinia/CHANGELOG.md) | v4 ESM, required devtools peer |
| SM03 | [Introduction](https://pinia.vuejs.org/introduction.html) | Рекомендация вместо Vuex |
| SM04 | [Defining a Store](https://pinia.vuejs.org/core-concepts/) | Setup Stores, state, getters, actions, storeToRefs |
| SM05 | [State](https://pinia.vuejs.org/core-concepts/state.html) | reset, patch, subscribe |
| SM06 | [Actions](https://pinia.vuejs.org/core-concepts/actions.html) | Actions, lifecycle subscriptions |
| SM07 | [Composing Stores](https://pinia.vuejs.org/cookbook/composing-stores.html) | Cross-store dependencies |
| SM08 | [Outside component usage](https://pinia.vuejs.org/core-concepts/outside-component-usage.html) | Pinia instance |
| SM09 | [Disposing Stores](https://pinia.vuejs.org/cookbook/disposing-stores.html), [StoreWithState](https://pinia.vuejs.org/api/pinia/interfaces/StoreWithState.html) | Cleanup, reset/state ownership |
| SM10 | [disposePinia](https://pinia.vuejs.org/api/pinia/functions/disposePinia.html) | Instance disposal |
| SM11 | [Testing stores](https://pinia.vuejs.org/cookbook/testing.html) | Fresh instances and action stubbing |
| SM12 | [Vue external state integration](https://vuejs.org/guide/extras/reactivity-in-depth.html) | shallowRef |
| SM13 | [Vue advanced reactivity](https://vuejs.org/api/reactivity-advanced.html) | shallowRef/markRaw and identity hazards |
| SM14 | [Vue performance](https://vuejs.org/guide/best-practices/performance.html) | Reactivity overhead |
| SM15 | [XState overview](https://stately.ai/docs/what-is-xstate), [Vue integration](https://stately.ai/docs/xstate-vue) | Specialized machines/actors alternative |

Не удалось получить exact npm package manifest через unpkg; необходима проверка peer dependencies и типов на 5.19/9. Наличие npm stable версии не доказывает совместимость TS7, Vue или всех tools. Не зафиксирована точная версия @vue/devtools-api.

## 9. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-SMR01 | Pinia становится вторым источником Game state | Критический | 6, 11, 12 |
| TS-SMR02 | Deep proxy или mutable alias повреждает Game/resources | Критический | 6, 11, 13 |
| TS-SMR03 | Устаревшие операции и ID после смены/restore | Высокий | 6, 7, 11, 13 |
| TS-SMR04 | Путаница draft/pending/actual result | Высокий | 6, 11, 13 |
| TS-SMR05 | Избыточные projections, частые updates, GC | Высокий | 5.21, 11, 13 |
| TS-SMR06 | Session state и подписки не очищаются | Высокий | 6, 11, 13 |
| TS-SMR07 | Неверная persistence policy и потеря настроек | Высокий | 5.16, 9, 11 |
| TS-SMR08 | UI history/DevTools ошибочно используются для Game restore | Высокий | 6, 11, 13 |
| TS-SMR09 | Несовместимость Pinia 4, peer devtools, Vue и TS | Высокий | 5.19, 5.22, 9 |
| TS-SMR10 | Избыточные stores, циклы и скрытые watchers | Средний | 6, 12 |

Все риски открыты. Риски предыдущих подэтапов сохраняются. Не утверждать техническую готовность до практических проверок.

## 10. Итог

18 решений TS-SM01–TS-SM18. Pinia@4.1.0 — кандидат версии, MIT; required @vue/devtools-api учесть при установке. Vue Reactivity для локальных данных, Setup Stores для разделяемого app/UI state, shallow read models и независимое состояние Game. Высокочастотное представление не проходит через глобальный UI store. Внешние сервисы владеют своими ресурсами. Не выбирать persist plugin, второй store, точные schemas, сетевой алгоритм или формат снимка. Выбор библиотеки, границ и критериев проверки сделан самостоятельно в пределах подэтапа. Код, зависимости, инфраструктура не изменены; практические тесты не проводились.

Этап 5: 12/22 (54,55%), 222 решения суммарно, 13 документов с планом. Следующий — 5.13 Input Technologies после сообщения «Дальше».
