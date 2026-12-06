# 5.10 — Frontend Framework

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** Vue 3 выбран; версия и совместимость компилятора требуют проверки.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Language](03-programming-language.md), [Engine Strategy](04-game-engine-strategy.md), [Rendering](05-rendering-engine.md), [Simulation](09-simulation-technologies.md), [UI/UX Plan](../04-ui-ux/00-ui-ux-plan.md), [UI/UX Review](../04-ui-ux/18-ui-ux-review.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Выбрать UI-фреймворк для desktop browser SPA с Three.js, Rapier и независимым Game. Реализовать согласованное направление Adaptive Hybrid UX на уровне технологической пригодности, без расширения MVP. Не проектировать окончательные модули, API, layout, дизайн-токены, store schemas, маршруты, сетевой join protocol или точные UI cadence. Не устанавливать зависимости и не создавать исходный код.

## 2. Сравнение

| Критерий | Vue 3 | React | Svelte 5 | Vanilla DOM |
| --- | --- | --- | --- | --- |
| TypeScript | SFC + vue-tsc | TSX | SFC + checker | TS |
| UI model | Composition API, ref/proxy | JSX, hooks | Compiler, runes | Imperative |
| Внешнее состояние | shallowRef, explicit updates | useSyncExternalStore | stores/createSubscriber | Собственные подписки |
| Static SPA | Да | Да | Да | Да |
| Game independence | Возможна | Возможна | Возможна | Возможна |
| 3D integration | Imperative canvas host | Imperative canvas host | Imperative canvas host | Imperative canvas host |
| Лицензия core | MIT | MIT | MIT | Нет новой зависимости |
| Производительность проекта | Не измерена | Не измерена | Не измерена | Не измерена |

Vue предпочтителен по ранее зафиксированному направлению владельца, SFC/Composition API, удобной реактивной границе и пригодности для сложного DOM UI. React и Svelte не отклоняются по неподтверждённым заявлениям о производительности. Vanilla DOM увеличивает объём собственной реализации интерактивных компонентов и управления обновлениями. Не использовать SSR/meta-framework без задачи.

### Версии и совместимость

Vue 3.5.47 опубликован 2026-12-03; vue-tsc 3.4.0 / Vue Language Tools 3.4.0 — 2026-12-05. Это версии-кандидаты, не установленные зависимости. Vue MIT; проверить лицензии compiler/plugin/других пакетов отдельно. В issue vuejs/language-tools#6156 задокументирована несовместимость vue-tsc 3.3.8 с TypeScript 7.0.2, а maintainer указывает на промежуточный native bridge. Tracker #5381 описывает переход на typescript-native-bridge; release 3.4.0 не является сам по себе подтверждением прямой совместимости с npm typescript@7.0.x. Не считать issue closed доказательством. В 5.19 проверить стабильное сочетание Vue, SFC checker, TS, ESLint и сборщика; при необходимости использовать TS6.0.x согласно TS-PL03. Не добавлять native bridge либо prerelease автоматически. Тесты не выполнялись.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-FF01 | Framework | Vue 3 |
| TS-FF02 | Version & License | Stable Vue 3.5.47 candidate |
| TS-FF03 | App Delivery | Client-side SPA |
| TS-FF04 | Component Authoring | SFC Composition API with script setup |
| TS-FF05 | Type Checking | Strict SFC checking and compiler compatibility gate |
| TS-FF06 | Game Boundary | Framework-independent Game |
| TS-FF07 | External Reactivity | Shallow external state integration |
| TS-FF08 | UI Update Cadence | Selective UI updates by need |
| TS-FF09 | Renderer Integration | Imperative Three.js canvas host |
| TS-FF10 | Presentation Structure | Feature-oriented UI composition |
| TS-FF11 | State Ownership | Local UI state and external projections |
| TS-FF12 | Navigation | Static-safe client navigation |
| TS-FF13 | Input and Focus | Context-aware external input integration |
| TS-FF14 | Lifecycle and Cleanup | Explicit component and session ownership |
| TS-FF15 | Accessibility and Localization | Semantic DOM and localization-ready components |
| TS-FF16 | Performance | Measured UI overhead and lazy loading |
| TS-FF17 | Async Errors and Security | Explicit UI operation states and safe rendering |
| TS-FF18 | Testing & Dependency Scope | Minimal Vue dependency and integration verification |

## 4. Решения

### 5.10.1. Framework (TS-FF01)

- A. React.
- B. Svelte 5.
- C. Vanilla DOM only.
- D. Vue 3.

**Принято:** D. Выбрать Vue 3 как UI-фреймворк, не игровой движок. Основания: предпочтение владельца, SFC и TypeScript, Composition API, удобная интеграция внешнего состояния через shallowRef, полноценный DOM для сложного строительного интерфейса. React и Svelte остаются допустимыми альтернативами, не доказано превосходство Vue по FPS. Не подключать несколько UI-фреймворков.

### 5.10.2. Version & License (TS-FF02)

- A. Vue 2.
- B. Unpinned latest.
- C. Prerelease runtime.
- D. Stable Vue 3.5.47 candidate.

**Принято:** D. На 2026-12-06 npm и официальный release указывают Vue 3.5.47 (2026-12-03), MIT. Кандидат vue@3.5.47; связанные compiler/runtime пакеты должны быть совместимыми. Проверить актуальные stable patches, лицензии, notices и зависимость от toolchain на 5.19/5.22/9. Не устанавливать Vue 2, compat build или beta без причины. Выбор не фиксирует версию Vite.

### 5.10.3. App Delivery (TS-FF03)

- A. Mandatory SSR.
- B. Nuxt backend.
- C. Multiple independently hosted apps.
- D. Client-side SPA.

**Принято:** D. Одна клиентская Vue SPA, статический production build на GitHub Pages, обычный HTTPS, без SSR, обязательного backend, server components или Nuxt. Vue createApp и build-time SFC compilation. Учитывать project base path и offline solo после доступности ресурсов. Не утверждать конфигурацию сборки до 5.19.

### 5.10.4. Component Authoring (TS-FF04)

- A. Options API only.
- B. TSX everywhere.
- C. Runtime templates from strings.
- D. SFC Composition API with script setup.

**Принято:** D. Основной формат .vue с <script setup lang="ts">, Composition API, template и styles. Типизированные props, emits, slots, template refs; composables для переиспользуемой UI-логики. TSX/render functions только при обосновании. Не запрещать стандартные API Vue, но не смешивать стили без причины. Не компилировать произвольные шаблоны из пользовательских данных.

### 5.10.5. Type Checking (TS-FF05)

- A. Only transpile SFC.
- B. Disable checks on templates.
- C. Assume TS7 works with every tool.
- D. Strict SFC checking and compiler compatibility gate.

**Принято:** D. Сохранить TS-PL05–15. vue-tsc@3.4.0 — кандидат (release 2026-12-05); обязательна отдельная проверка .vue script и template, включая props/emits. Старые vue-tsc несовместимы напрямую с TS7.0 (issue #6156, maintainer указывает на typescript-native-bridge); #5381 описывает направление native bridge, но закрытие issue и новый релиз не доказывают поддержку конкретного сочетания. TS7.0.x остаётся условным кандидатом 5.3. В 5.19 проверять published stable packages, обычный TS7, checker и lint; при отсутствии совместимого стабильного пути предпочесть единый TS6.0.x, не отключая проверку SFC и не принуждая установку prerelease/bridge. Точные версии и команды — 5.19/9; фактический запуск не выполнялся.

### 5.10.6. Game Boundary (TS-FF06)

- A. Vue reactive Game.
- B. Game imports composables.
- C. UI owns validation of gameplay.
- D. Framework-independent Game.

**Принято:** D. Game не импортирует vue, Vue Router, Pinia, DOM, Three.js или networking. Game знает участников, действия, состояния и правила. UI получает разрешённые данные и выражает намерения; Game определяет допустимость и исход. Не передавать Vue ref/proxy в Game API. Никакого знания Game о локальном/удалённом источнике действия. Точные контракты — 6.

### 5.10.7. External Reactivity (TS-FF07)

- A. reactive(game).
- B. Deep proxy physics world.
- C. Watch every ECS field.
- D. Shallow external state integration.

**Принято:** D. Не помещать Game, Rapier World, ECS stores, Three.js Scene/Mesh в глубокую Vue реактивность. Для внешнего состояния shallowRef и замена корневого значения на согласованную проекцию; markRaw — ограниченный escape hatch при необходимости, не гарантия отсутствия proxy у всех вложенных объектов. triggerRef допустим только с явным ownership; предпочтительны простые DTO/селективные read models. Избегать identity hazards, mutable alias и deep watchers. Точные контракты — 6/5.12.

### 5.10.8. UI Update Cadence (TS-FF08)

- A. Every entity reactive at 60 Hz.
- B. Throttle all UI indiscriminately.
- C. Update DOM from physics callbacks.
- D. Selective UI updates by need.

**Принято:** D. Различать высокочастотные данные для Three.js и UI read models. Не публиковать полный snapshot Game на каждый кадр и не связывать Vue rerender с каждым physics substep. HUD и диагностика обновляются по необходимой частоте/изменению; дискретные результаты, ошибки и критическая обратная связь не теряются. Отдельные частоты не утверждены; измерять responsiveness, Vue updates, latency и allocations. Политика подписок — 5.12/6.

### 5.10.9. Renderer Integration (TS-FF09)

- A. Vue component per 3D entity.
- B. Use declarative Three wrapper as mandatory.
- C. Vue lifecycle equals simulation lifecycle.
- D. Imperative Three.js canvas host.

**Принято:** D. Vue монтирует контейнер/canvas и UI вокруг него; Three.js управляет сценой и собственным render loop в согласованной внешней интеграции. Не использовать TresJS как обязательную зависимость, не представлять каждую mesh Vue-компонентом. Template ref/onMounted для DOM-доступа, очистка по фактическому ownership. Смена панели не уничтожает Game; resize/context loss и жизненный цикл определяются в 6.

### 5.10.10. Presentation Structure (TS-FF10)

- A. Monolithic App.vue.
- B. One component for every data field.
- C. Universal page framework first.
- D. Feature-oriented UI composition.

**Принято:** D. Компонентная декомпозиция по утверждённым UX-областям: меню, lobby, HUD, строительство, каталог, инвентарь, конфигурация, Blueprint, режимы, настройки, обратная связь. Общие primitives и feature-specific components. Не превращать UI в повторную реализацию Game. Точные папки, границы компонентов, слоты и дизайн-система — 5.11/6. Не расширять MVP.

### 5.10.11. State Ownership (TS-FF11)

- A. All state in global store.
- B. Only local refs even for shared concerns.
- C. Mirror entire Game in UI store.
- D. Local UI state and external projections.

**Принято:** D. Локальное UI-состояние через ref/reactive/computed, при необходимости shared app state отдельно. Не дублировать авторитетные данные Game в store как второй источник истины; черновик формы и подтверждённое значение различаются. Pinia и альтернативы будут исследованы в 5.12, выбор не предрешён. Persist только допустимые настройки; Blueprint и snapshot принадлежат отдельным операциям.

### 5.10.12. Navigation (TS-FF12)

- A. Server rewrite required.
- B. Every panel is URL route.
- C. Mandatory router before requirements.
- D. Static-safe client navigation.

**Принято:** D. Меню, настройки и игровая сессия имеют внешние навигационные состояния. Не обязателен URL для каждого HUD/panel. Vue Router — кандидат при реальной необходимости URL-навигации; hash history не требует server rewrite, history mode требует fallback для deep links. Не утверждать пакет, версию или URL комнаты здесь: join link, reload и base path проверить в 6/7/9. Не помещать секреты в URL или frontend.

### 5.10.13. Input and Focus (TS-FF13)

- A. All key events handled by Game directly.
- B. Pointer lock from arbitrary watcher.
- C. UI always consumes every gameplay input.
- D. Context-aware external input integration.

**Принято:** D. Vue работает с DOM focus, формами, диалогами и доступными элементами; внешний input layer различает контексты, захват указателя, ввод текста и gameplay. Pointer Lock и Audio unlock зависят от реального пользовательского взаимодействия. Не восстанавливать захват автоматически без соблюдения браузерных правил. Не считать local pause/menu остановкой общей симуляции. Подробности — 5.13/6.

### 5.10.14. Lifecycle and Cleanup (TS-FF14)

- A. Global app singleton owns everything.
- B. Destroy Game on every component unmount.
- C. Watchers and listeners never disposed.
- D. Explicit component and session ownership.

**Принято:** D. Использовать onMounted/onUnmounted, onScopeDispose и явную очистку внешних подписок, watchers, DOM listeners, timers и observers по владельцу. Vue автоматически останавливает связанные синхронно созданные effects при unmount, но внешние ресурсы и асинхронно созданные подписки требуют контроля. Renderer/Game/session lifecycle не тождественны Vue component lifecycle. Проверить повторные входы/выходы, поздние callbacks и отмену загрузок.

### 5.10.15. Accessibility and Localization (TS-FF15)

- A. Only canvas UI.
- B. Color alone for status.
- C. Add localization after release.
- D. Semantic DOM and localization-ready components.

**Принято:** D. Предпочитать native semantic HTML, keyboard focus, accessible names, понятные labels и error/status feedback. Canvas используется для 3D и подходящих специализированных представлений; ключевая UI-информация не должна существовать только в canvas/цвете/звуке. Не hardcode пользовательский текст там, где нужна локализация. Выбор i18n и аудит — 5.18; CSS/UI primitives — 5.11. Не заявлять WCAG compliance до проверки.

### 5.10.16. Performance (TS-FF16)

- A. Deep watch full world.
- B. Virtualize every small list.
- C. Assume Vue solves rendering bottleneck.
- D. Measured UI overhead and lazy loading.

**Принято:** D. Использовать computed для производных UI-данных, стабильные keys по предметной identity, селективные подписки, lazy loading тяжёлых экранов при пользе. Виртуализация длинных списков, v-memo и shallow state — кандидаты после измерений. Не делать watcher бизнес-правил и не использовать лишнюю компонентную вложенность. Проверить HUD/каталог/диагностику одновременно с физикой и рендерингом, UI latency и frame time; budgets 5.21.

### 5.10.17. Async Errors and Security (TS-FF17)

- A. Treat async request as completed immediately.
- B. v-html for untrusted data.
- C. Ignore stale session results.
- D. Explicit UI operation states and safe rendering.

**Принято:** D. Различать idle/pending/success/failure и неизвестный результат по UX, проверять актуальность результата при смене контекста/сессии, не повторять автоматически необратимые действия. Vue escaping не заменяет validation; не использовать v-html, динамические шаблоны или произвольные URL из непроверенных данных. Сообщения об ошибках не должны раскрывать лишние данные. Error boundaries и контракты — 6/7; не выбирать дополнительную библиотеку.

### 5.10.18. Testing & Dependency Scope (TS-FF18)

- A. Install full UI ecosystem now.
- B. Test only isolated components.
- C. Assume visual correctness.
- D. Minimal Vue dependency and integration verification.

**Принято:** D. В 5.10 выбирается vue; vue-tsc — dev-tool candidate, SFC compiler plugin будет выбран с toolchain. UI library, styling, store, router, i18n и test runner не устанавливаются автоматически. Проверить typecheck включая намеренные ошибки templates, mount/unmount, shallow projection updates, input/focus, menus и shared session lifecycle, responsive HUD, static deployment и Game без Vue. Vue Test Utils и browser E2E — кандидаты 5.20. Не выполнять прототипы на 5.10. При блокирующем результате пересмотреть toolchain или framework с отдельным обоснованием.

## 5. Концептуальное разделение (не архитектура)

| Область | Роль |
| --- | --- |
| Vue SPA | Меню, HUD, строительные панели, каталог, формы, настройки, диагностика |
| UI state | Состояние панелей, черновики, выбор, представление; решение 5.12 |
| Application integration | Получение доступных данных, намерения, lifecycle, внешние операции |
| Three.js | Императивное визуальное представление, canvas, интерполяция |
| Game | Предметные правила, сущности, физика, состояние, история |
| Networking | Внешняя сессия, доставка; Game не знает о транспорте |

Game не является reactive store Vue. UI-проекции не содержат обязательных экземпляров Rapier/Three.js или внутренних mutable ECS stores. UI action не равен подтверждённому игровому результату. Worker-вариант 5.9 остаётся доступным при доказанной необходимости; Vue не знает внутреннюю реализацию симуляции, а Game не знает Vue. Точные интерфейсы и направления импортов — этап 6.

## 6. Будущие проверки

| Сценарий | Критерий |
| --- | --- |
| SFC typecheck | Строгий checker ловит ошибки script, template, props и emits; точная версия TS совместима |
| Game isolation | Game запускается и тестируется без Vue, DOM, canvas и сети |
| UI projections | Изменение доступных данных обновляет нужные панели; нет deep proxy solver/ECS |
| HUD load | Измерить input latency, DOM updates, frame time одновременно с физикой |
| Canvas lifecycle | Mount, resize, context loss, повторный запуск, очистка ресурсов |
| Navigation | Меню, настройки, lobby, переходы, reload и join link на Pages |
| Focus | Текстовые поля, keyboard navigation, захват/потеря pointer lock |
| Session lifecycle | Локальная панель не останавливает общий мир; stale async updates отклоняются |
| Accessibility | Семантические элементы, focus, сообщения об ошибках, zoom и locale |
| Build | Статический production build, base path, отсутствие обязательного backend |
| Resource cleanup | Повторные сессии, подписки, watchers, listeners, память |

Все проверки ожидают реализации. Бюджеты 5.21; точные тестовые инструменты 5.20; практические тесты 11/13 по Roadmap.

## 7. Источники

Проверка 2026-12-06. Официальная документация и release сведения; не результаты запуска проекта.

| ID | Источник | Основание |
| --- | --- | --- |
| F01 | [Vue releases](https://github.com/vuejs/core/releases), [npm](https://www.npmjs.com/package/vue?activeTab=versions) | Vue 3.5.47 |
| F02 | [Vue FAQ](https://vuejs.org/about/faq) | MIT, SFC |
| F03 | [Creating a Vue application](https://vuejs.org/guide/essentials/application.html) | createApp, component tree |
| F04 | [script setup](https://vuejs.org/api/sfc-script-setup.html) | Composition API и typed props/emits |
| F05 | [TypeScript overview](https://vuejs.org/guide/typescript/overview.html), [Composition API types](https://vuejs.org/guide/typescript/composition-api.html) | SFC typechecking, template refs |
| F06 | [Vue Language Tools releases](https://github.com/vuejs/language-tools/releases/tag/v3.4.0), [vue-tsc npm](https://www.npmjs.com/package/vue-tsc) | 3.4.0 |
| F07 | [TS7 compatibility issue #6156](https://github.com/vuejs/language-tools/issues/6156), [native support tracker #5381](https://github.com/vuejs/language-tools/issues/5381) | Историческая несовместимость и bridge direction |
| F08 | [Advanced reactivity](https://vuejs.org/api/reactivity-advanced.html) | shallowRef, markRaw, identity hazards |
| F09 | [External state integration](https://vuejs.org/guide/extras/reactivity-in-depth.html) | Shallow reactive boundary |
| F10 | [Performance](https://vuejs.org/guide/best-practices/performance.html) | Stable props, virtualization, reactivity overhead |
| F11 | [Lifecycle hooks](https://vuejs.org/api/composition-api-lifecycle.html), [template refs](https://vuejs.org/guide/essentials/template-refs.html) | DOM lifecycle и cleanup |
| F12 | [Router history modes](https://router.vuejs.org/guide/essentials/history-mode.html) | Hash history и server fallback |
| F13 | [React useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore) | External store integration |
| F14 | [Svelte overview](https://svelte.dev/docs/svelte/overview), [Svelte 5 announcement](https://svelte.dev/blog/svelte-5-is-alive) | Compiler, runes, TS |

## 8. Риски

| ID | Риск | Приоритет | Где проверять |
| --- | --- | --- | --- |
| TS-FFR01 | TS7/TypeScript API и vue-tsc несовместимы | Высокий | 5.19, 5.22, 9 |
| TS-FFR02 | Deep reactivity захватывает Game, ECS, solver или Three.js | Высокий | 5.12, 6, 11 |
| TS-FFR03 | Частые UI updates блокируют симуляцию и рендер | Высокий | 5.21, 11, 13 |
| TS-FFR04 | UI store становится вторым авторитетным состоянием | Высокий | 5.12, 6, 11 |
| TS-FFR05 | Lifecycle панелей ошибочно управляет общим миром | Высокий | 6, 7, 11 |
| TS-FFR06 | Stale subscriptions, listeners, async results | Высокий | 6, 11, 13 |
| TS-FFR07 | Base path, deep link, refresh и join несовместимы | Высокий | 6, 7, 9 |
| TS-FFR08 | Input/focus и доступность сложных панелей | Высокий | 5.11, 5.13, 5.18, 13 |
| TS-FFR09 | Избыточное число UI dependencies и размер сборки | Средний | 5.11, 5.12, 5.21 |
| TS-FFR10 | Недостоверная обратная связь при ошибках и restore | Высокий | 6, 7, 11, 13 |

Все риски открыты. Не считать выбор Vue доказательством качества UX или производительности.

## 9. Итог

18 решений TS-FF01–TS-FF18. Выбраны Vue 3 (кандидат 3.5.47), Composition API, SFC + TypeScript, client-side SPA и shallow boundary внешнего состояния. Vue Language Tools / vue-tsc 3.4.0 — кандидат; прямая совместимость с TypeScript 7.0 не доказана. При необходимости применяется стабильный TS6 fallback из 5.3. Three.js остаётся императивной внешней подсистемой, Game независима от UI и сети. Выбор framework, integration policy, navigation candidates и рисков сделан самостоятельно в согласованных границах. UI библиотека, store, router, i18n, toolchain и окончательная архитектура не утверждены. Практические тесты не проводились, исходный код, зависимости и инфраструктура не изменены.

Этап 5: 10/22 (45,45%), 186 решений суммарно, 11 документов с планом. Следующий подэтап — 5.11 UI & Styling после сообщения «Дальше».
