# 5.4 — Game Engine Strategy

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** направление принято в согласованном пошаговом порядке. Пригодность конкретных библиотек и интеграций ещё не доказана.
**Основания:** [Tech Stack Plan](00-tech-stack-plan.md), [Technical Requirements](01-technical-requirements.md), [Target Platform](02-target-platform.md), [Programming Language](03-programming-language.md), [Project Plan](../00-project-plan.md), [MVP](../02-game-design/17-mvp.md), [UI/UX Index](../04-ui-ux/18-ui-ux-review.md).

## 1. Цель

Выбрать стратегию формирования игровой основы, определить границы собственного кода и сторонних технологий. Не выбирать конкретные рендерер, физический движок, ECS, математическую библиотеку, структуру пакетов, API, модель исполнения или сетевой алгоритм. Стратегия должна соответствовать TypeScript, desktop web, статическому HTTPS-размещению, WebGL 2 baseline и отсутствию обязательной cross-origin isolation.

Под Game Core понимается предметное ядро конкретной игры, а не универсальный движок, пригодный для создания произвольных игр. Внешняя интеграция обслуживает его публичные возможности. Концептуальные роли ниже не являются утверждёнными программными модулями.

## 2. Сравнение стратегий

| Вариант | Стратегия | Преимущества | Ограничения |
| --- | --- | --- | --- |
| A | Unity / Godot как основа игры | Зрелые редакторы, сцены, ресурсы, инструменты физики | Другая основная языковая и инструментальная модель; web export и интеграция независимого TS Game требуют дополнительной работы |
| B | Babylon.js / PlayCanvas как владельцы игрового мира и жизненного цикла | Web-first, готовые сцены, компоненты, графика, физические интеграции | Риск зависимости правил и состояния от scene graph, runtime и его жизненного цикла |
| C | Собственный универсальный движок с нуля | Максимальный контроль над реализацией | Чрезмерный объём разработки рендеринга, физики, инструментов; высокие риски MVP |
| D | Custom Game Core with Specialized Libraries | Независимые правила и состояние, специализированные реализации сложных задач, естественная интеграция TypeScript | Команда отвечает за интеграцию, жизненные циклы, согласованность данных и проверку совместимости |

| Критический фильтр | A | B | C | D |
| --- | --- | --- | --- | --- |
| TypeScript как основной собственный язык | Не соответствует обычной модели; иной подход потребовал бы пересмотра | Соответствует | Соответствует при TS-реализации | Соответствует |
| Независимость Game от рендера | Возможна при специальной интеграции, не доказана | Условно; не соответствует при обязательной привязке правил к сцене | Возможна | Заложена в стратегию, требует проверки реализации |
| Desktop web / static hosting | Условно, зависит от export и настроек | Документально применимо | Условно | Условно до выбора библиотек |
| Физическое строительство и восстановление | Условно | Условно | Высокий риск объёма | Условно до 5.6 и практических проверок |
| Нет обязательных расходов | Godot MIT; Unity требует отдельной проверки условий | Ядра Babylon.js Apache-2.0 и PlayCanvas MIT; отдельно проверить плагины | Нет обязательной лицензии стороннего движка, но стоимость разработки | Проверять каждую зависимость и сервис |
| Производительность | Не измерена | Не измерена | Не измерена | Не измерена |

Оценка качественная. Не утверждается, что готовые движки принципиально не позволяют отделить доменную логику. Babylon.js имеет headless NullEngine, а PlayCanvas поддерживает standalone engine. Поэтому их использование как специализированного рендерера остаётся допустимым. Сравнивается способ владения игровым миром, а не только название пакета. Нельзя объявлять D фактически более быстрым без замеров.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-GE01 | Стратегия | Custom Game Core with Specialized Libraries |
| TS-GE02 | Масштаб | Game-specific, Not General-purpose Engine |
| TS-GE03 | Владение правилами | Game-owned Domain Rules |
| TS-GE04 | Зависимости ядра | Selective Core Libraries |
| TS-GE05 | Рендеринг | Presentation-only Rendering |
| TS-GE06 | Физика | Standalone-capable Physics |
| TS-GE07 | Сущности | Game-owned Entity Identity |
| TS-GE08 | Время | Explicit Simulation Ownership |
| TS-GE09 | Состояние | Game-owned State & Controlled Recovery |
| TS-GE10 | Внешняя интеграция | Source-agnostic Game Boundary |
| TS-GE11 | UI и режимы | Shared Game, External Presentation |
| TS-GE12 | Адаптеры | Thin, Purpose-driven Integration |
| TS-GE13 | Жизненный цикл | Explicit Ownership & Disposal |
| TS-GE14 | Инструменты | Code-first, Optional Authoring Tools |
| TS-GE15 | Замена технологий | Pragmatic Replaceability |
| TS-GE16 | Проверка | Risk-first Evidence & Scope Gate |

## 4. Решения

### 5.4.1. Engine Strategy (TS-GE01)

- A. Desktop-origin full engine.
- B. Web engine owns all game state and execution.
- C. Build all engine technologies from scratch.
- D. Custom Game Core with Specialized Libraries.

**Принято:** D. Разрабатывать собственную предметную логику и симуляцию Rivet Paradox, используя специализированные библиотеки для задач, которые не дают самостоятельной игровой ценности при реализации с нуля. Не выбирать универсальный движок как обязательного владельца игрового мира.

Unity/Godot не являются основой текущего проекта. Three.js, Babylon.js и PlayCanvas остаются кандидатами для рендеринга. Rapier и другие автономно управляемые физические библиотеки — кандидаты 5.6. Стратегия не означает предварительного выбора конкретной комбинации.

### 5.4.2. Scope of Custom Engine (TS-GE02)

- A. Build a reusable engine for any game.
- B. Build a full editor and plugin ecosystem first.
- C. No own gameplay abstractions.
- D. Game-specific, Not General-purpose Engine.

**Принято:** D. Собственное ядро обслуживает согласованные механики: персонаж, строительство, транспорт, компоненты, соединения, энергия, сигналы, повреждения, аномалия, правила режимов и состояния. Не создавать универсальные системы ради гипотетических игр.

Не входят в MVP собственный общий renderer, physics solver, shader compiler, универсальный редактор уровней, asset database или визуальный scripting engine. Расширяемость достигается понятными границами и композициями, а не преждевременной платформой.

### 5.4.3. Domain Rule Ownership (TS-GE03)

- A. UI determines outcomes.
- B. Scene graph determines gameplay rules.
- C. Network layer implements game rules.
- D. Game-owned Domain Rules.

**Принято:** D. Game определяет допустимость действий, эффекты, стоимость строительства, повреждения и правила режима. Физический solver вычисляет физические результаты в пределах своей ответственности; Game интерпретирует их по собственным правилам.

Не дублировать проверки допустимости в разных режимах. Предпросмотр UI может использовать доступные результаты и рекомендации, но не подменять итог Game. Не смешивать понятие владельца игровых правил с сетевой authority.

### 5.4.4. Core Dependencies (TS-GE04)

- A. No external dependency under any circumstances.
- B. Import the full visual engine into Game.
- C. Use a framework for every minor utility.
- D. Selective Core Libraries.

**Принято:** D. Game может зависеть от подходящих физической, ECS, математической и иных предметно нейтральных библиотек. Допустимость определяется реально необходимыми возможностями, типизацией, жизненным циклом, лицензией и независимостью от UI, визуальной сцены, браузерного ввода и сети.

Не считать библиотеку допустимой только потому, что она называется headless. Проверять фактические обязательные зависимости и способ управления симуляцией. Отсутствие внешних библиотек не является целью. Конкретный набор — 5.6–5.9.

### 5.4.5. Rendering Role (TS-GE05)

- A. Render objects are game entities.
- B. Visual scene is the authoritative state.
- C. Implement graphics backend from scratch.
- D. Presentation-only Rendering.

**Принято:** D. Рендеринг представляет доступные игровые данные, отвечает за визуальные объекты, камеры, освещение, анимацию представления, эффекты и качество. Game не хранит обязательные ссылки на mesh, material, scene или renderer.

Не требовать полной собственной копии физической геометрии, если ресурсы можно разумно переиспользовать, но физические параметры и коллайдеры не определяются произвольным визуальным качеством. Внешний выбор объекта и визуальная интерполяция не изменяют игровые правила. Сравнить Three.js, Babylon.js, PlayCanvas и релевантные альтернативы в 5.5.

### 5.4.6. Physics Role (TS-GE06)

- A. Write rigid-body solver.
- B. Require visual scene update to step physics.
- C. Only accept engines with native support for every game mechanic.
- D. Standalone-capable Physics.

**Принято:** D. Физическая библиотека предоставляет solver, тела, коллизии, ограничения и запросы; Game управляет предметными воздействиями, топологией и результатами. Должен существовать способ исполнения симуляции без визуальной сцены как обязательного владельца состояния.

Не запрещать интегрированные physics plugins, если их необходимую функциональность можно использовать в согласованных границах; не принимать headless renderer автоматически как достаточную независимость. Не выбирать самописный solver вместо проверки специализированных решений.

В 5.6 проверить explicit stepping, constraints, разрушение, составные тела, snapshots, lifecycle, браузерный runtime, WASM и реальные ограничения. Документированный standalone API не гарантирует устойчивость машин.

### 5.4.7. Entity Identity (TS-GE07)

- A. Use mesh IDs as game IDs.
- B. Expose physics handles as persistent game identity.
- C. Require framework-specific entity objects everywhere.
- D. Game-owned Entity Identity.

**Принято:** D. Игровая идентичность и предметные отношения принадлежат Game, не определяются жизненным циклом визуальных объектов или внешних сессий. Физические handles и render IDs могут связываться с игровыми сущностями, но не заменяют их идентичность в переносимых данных.

Конкретные ID, registry, ECS-модель, связи, mappings и хранение — 5.7 и 6. Не выбирать ECS заранее. Не требовать дополнительной таблицы соответствия для каждой сущности, если выбранная модель позволяет безопасное решение без неё.

### 5.4.8. Simulation Ownership (TS-GE08)

- A. Physics always runs from render FPS.
- B. Network callbacks are the only simulation clock.
- C. Require one engine loop for everything.
- D. Explicit Simulation Ownership.

**Принято:** D. Должна существовать управляемая возможность продвижения Game по фиксированному шагу. Внешнее приложение может планировать вызовы, но рендеринг, UI и сеть не задают правила игрового времени.

Рендеринг может работать с отдельной частотой, а тесты могут продвигать симуляцию без render loop. Не утверждать реализацию scheduler, accumulator, worker boundary, порядок систем, частоту тиков или способ интерполяции. Эти вопросы — 5.9 и 6; сетевые требования — 7.

### 5.4.9. State Ownership & Recovery (TS-GE09)

- A. Save entire scene as game state.
- B. Make the physics snapshot the entire Game snapshot.
- C. Depend on external network history.
- D. Game-owned State & Controlled Recovery.

**Принято:** D. Game отвечает за целостность предметного состояния и предоставляет контролируемую возможность получения, обновления и восстановления. Состояние solver может быть внутренней частью полного снимка, но не заменяет правила, сущности, связи, энергию, сигналы и другие игровые данные.

Допускается собственная история Game без сетевых причин и типов. Достаточность native snapshots или реконструкции физического мира проверяется отдельно. Blueprint остаётся описанием конструкции, не снимком. Не определять здесь точные методы, частоту, формат или гарантии rollback.

### 5.4.10. External Integration (TS-GE10)

- A. Game imports WebRTC and lobby.
- B. Game knows whether an action is remote or local.
- C. Separate game rules per transport.
- D. Source-agnostic Game Boundary.

**Принято:** D. Game знает игровых участников, идентичность, полномочия, действия и состояние, но не источник данных, комнаты, сетевые роли, транспорт, соединения или протокол. Внешний код использует публичные возможности Game в рамках её правил.

Local input, внешнее подключение, тесты и потенциальное воспроизведение могут обращаться к одним игровым возможностям. Это не требование принимать произвольное изменение внутренних данных. Источник, доставка, модель authority, протокол и синхронизация — вне данного выбора, этапы 6 и 7.

### 5.4.11. UI and Game Modes (TS-GE11)

- A. UI framework owns the simulation.
- B. Separate game implementations for solo and multiplayer.
- C. Require UI to run Game tests.
- D. Shared Game, External Presentation.

**Принято:** D. Solo и совместные режимы переиспользуют Game и общие механики; различия правил режимов определяет Game, внешний session context обслуживает подключение. UI отображает данные и формирует намерения, не становится второй реализацией игровых правил.

Game может работать в изолированном тестовом окружении при наличии необходимых core-зависимостей, без UI, canvas и сетевого слоя. Это критерий будущего теста, а не выполненная проверка. Frontend framework выбирается в 5.10.

### 5.4.12. Integration Strategy (TS-GE12)

- A. Universal abstraction over every API.
- B. Third-party objects exposed through every public boundary.
- C. Duplicate all library functionality.
- D. Thin, Purpose-driven Integration.

**Принято:** D. Изолировать существенные границы, типы и жизненные циклы там, где это защищает Game, данные, тесты и заменяемость. Допускается прямое использование библиотеки внутри соответствующей ответственности. Не писать обёртку на каждую функцию ради абстракции.

Адаптация может потребоваться для физики, представления данных, ошибок, resources и внешних платформенных API. Названия интерфейсов, dependency injection, структура packages и конкретные классы — этап 6.

### 5.4.13. Lifecycles (TS-GE13)

- A. One singleton for all sessions.
- B. Depend on page reload to clean up.
- C. Let GC own every external resource.
- D. Explicit Ownership & Disposal.

**Принято:** D. Выбираемые технологии должны поддерживать управляемую инициализацию, повторный запуск и освобождение ресурсов. Не оставлять physics handles, GPU objects, аудио, subscriptions, callbacks и Workers без понятного владельца.

Game lifecycle не тождественен lifecycle UI, рендерера, комнаты или вкладки. Точный порядок start/stop/dispose, восстановление ошибок и политика ресурсов — этап 6. Возможность создать два независимых экземпляра Game для теста — кандидатный критерий, не требование двух одновременных игровых миров в MVP.

### 5.4.14. Authoring Tools (TS-GE14)

- A. Mandatory cloud editor and proprietary project format.
- B. Build a universal game editor first.
- C. Refuse all authoring tools.
- D. Code-first, Optional Authoring Tools.

**Принято:** D. TypeScript code-first с обычным репозиторием и воспроизводимыми локальными инструментами. Внешние редакторы моделей, материалов, сцен, отладки и диагностики допустимы, если не становятся обязательной платной инфраструктурой и не заставляют Game зависеть от редактора.

PlayCanvas standalone и другие npm-ориентированные инструменты рассматриваются по пригодности, не исключаются по наличию редактора. Форматы ассетов и pipeline — 5.15. Строительный интерфейс самой игры не равен редактору игрового движка.

### 5.4.15. Replaceability (TS-GE15)

- A. Make every engine hot-swappable at runtime.
- B. Bind all game formats to vendor internals.
- C. Maintain multiple backends from the start.
- D. Pragmatic Replaceability.

**Принято:** D. Снижать ненужную привязку публичных игровых данных и правил к библиотечным внутренностям. Использовать конкретные эффективные API внутри допустимой области. Не обещать бесшовную замену solver: смена физического движка может изменить численное поведение, ограничения, восстановление и баланс.

Не создавать несколько конкурирующих backend-реализаций ради будущей миграции. Формат сохранения, совместимость версий и интеграционные тесты уточняются позднее.

### 5.4.16. Risk-first Verification (TS-GE16)

- A. Start universal engine development immediately.
- B. Treat documentation as benchmark.
- C. Approve MVP expansion for every missing feature.
- D. Risk-first Evidence & Scope Gate.

**Принято:** D. Критические возможности отбираются документально на этапе 5 и проверяются в разрешённых итерациях после архитектуры, сети и Roadmap. При несоответствии искать более подходящую библиотеку, допустимый способ реализации либо отдельно согласовать изменение требований.

Сценарии: запуск Game без canvas/UI/сети, управляемые fixed steps, составная машина с приводами, разрыв соединений, получение и восстановление полного состояния, визуальное представление, повторный запуск и освобождение ресурсов. Ни один сценарий не выполнен в рамках 5.4.

## 5. Границы ответственности (не утверждённая архитектура)

| Область | Собственная реализация | Переиспользование |
| --- | --- | --- |
| Game rules | Механики, допустимость, правила режимов | Типизированные утилиты при необходимости |
| Simulation | Предметная последовательность обновления, контроль состояния | Физический solver и подходящие core-библиотеки |
| Construction | Компоненты, соединения, топология и последствия | Constraints, collision queries, математика |
| State | Предметные данные, контроль восстановления, возможная история | Возможности snapshot/serialization выбранных библиотек |
| Rendering | Представление игровых данных, эффекты и камеры игры | 3D engine/renderer, loaders, материалы |
| UI | Сценарии, панели, HUD, инструменты строительства | Frontend framework, UI primitives |
| Networking | Внешняя интеграция с Game, протокол после этапа 7 | P2P транспорт и signaling по результатам выбора |
| Assets / audio | Контент и игровые настройки | Форматы, загрузчики, Web Audio и инструменты |

Таблица не утверждает отдельные процессы, папки, классы или зависимости между модулями. Game не зависит от внешних способов доставки действий.

## 6. Источники

Исследованы 2026-12-06. Точные версии пакетов не фиксируются на 5.4, так как не выбирается пакет; их проверять в соответствующих подэтапах.

| ID | Источник | Основание |
| --- | --- | --- |
| E01 | [Three.js: Making a Game](https://threejs.org/manual/pages/game.html) | 3D-библиотека, не полный игровой движок |
| E02 | [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) | Специализированный renderer |
| E03 | [Babylon.js specifications](https://www.babylonjs.com/specifications/) | Scene graph, графические API, интеграции |
| E04 | [Babylon.js repository](https://github.com/BabylonJS/Babylon.js) | Apache-2.0 для ядра |
| E05 | [Babylon.js Physics](https://doc.babylonjs.com/features/featuresDeepDive/physics) | Физические plugins, constraints и bodies |
| E06 | [Babylon.js server-side documentation](https://github.com/BabylonJS/Documentation/blob/master/content/setup/support/serverSide.md) | NullEngine без WebGL-устройства; не доказательство независимости доменной логики |
| E07 | [PlayCanvas Engine](https://developer.playcanvas.com/user-manual/engine/) | Standalone engine, MIT |
| E08 | [PlayCanvas engine repository](https://github.com/playcanvas/engine) | WebGL2/WebGPU, интеграция Ammo.js |
| E09 | [Godot scripting languages](https://docs.godotengine.org/en/stable/getting_started/step_by_step/scripting_languages.html) | Отличающаяся языковая модель |
| E10 | [Godot license](https://godotengine.org/license/) | MIT и обязанности по указанию лицензии |
| E11 | [Godot Web export](https://docs.godotengine.org/en/4.5/tutorials/export/exporting_for_web.html) | Ограничения web export и поточной изоляции в указанной версии |
| E12 | [Unity Web technical limitations](https://docs.unity.com/en-us/engine/6000.3/manual/platform-specific/webgl/intro/technical-overview) | Ограничения web runtime и threading в указанной версии |
| E13 | [Rapier getting started](https://rapier.rs/docs/user_guides/templates/getting_started_js/) | JS bindings и загрузка WASM |
| E14 | [Rapier World API](https://rapier.rs/javascript3d/classes/World.html) | Управление physics world и восстановление snapshot |
| E15 | [Rapier serialization](https://rapier.rs/docs/user_guides/javascript/serialization/) | Документированная возможность физического snapshot |

Лицензии отдельных physics plugins, ассетов, JS/WASM packages и редакторов проверяются отдельно. Unity не отклонён по неподтверждённому утверждению о стоимости. Не утверждать конкретную лицензию стороннего плагина по лицензии основного движка. Не переносить результаты документации одной версии на все релизы без проверки.

## 7. Риски

| ID | Риск | Приоритет | Где проверять |
| --- | --- | --- | --- |
| TS-GER01 | Избыточная разработка универсального движка | Высокий | 6, 8, 11 |
| TS-GER02 | Physics или ECS принуждает Game зависеть от scene/runtime | Высокий | 5.6, 5.7, 6 |
| TS-GER03 | Несовпадение игровой идентичности и физических handles | Высокий | 5.6, 5.7, 6, 11 |
| TS-GER04 | Неполное восстановление состояния solver и Game | Высокий | 5.6, 5.16, 6, 7, 11 |
| TS-GER05 | Интеграционные расходы и копирование данных | Высокий | 5.8, 5.9, 5.21, 11 |
| TS-GER06 | Ошибки освобождения WASM/GPU и повторных запусков | Высокий | 6, 11, 13 |
| TS-GER07 | Появление универсальных адаптеров без пользы | Средний | 6, 12 |
| TS-GER08 | Необходимость пересмотра стратегии при недоступности критической механики | Высокий | 5.5–5.9, 5.22, 8, 11 |
| TS-GER09 | Лицензионные условия дополнительных компонентов | Высокий | 5.5–5.20, 5.22, 15 |

Все риски открыты. Они уточняют предыдущий реестр, не заменяя его. В частности, TS-R02/03/04/10 остаются актуальными.

## 8. Итог

16 решений TS-GE01–TS-GE16. Выбран Custom Game Core with Specialized Libraries. Собственные правила, предметное состояние и контролируемая симуляция; сторонние специализированные технологии вместо универсального движка с нуля. Рендерер, физический движок, ECS, математика, frontend, сетевой транспорт и конкретные версии ещё не выбраны.

Стратегия, критерии интеграции, кандидатные проверки и границы авторских инструментов определены самостоятельно в пределах согласованного подэтапа. Готовые движки не объявлены технически неспособными обеспечить изоляцию; отказ от engine-owned Game обусловлен приоритетами проекта. Практические тесты, прототипы, установка зависимостей и изменение кода не выполнялись.

Этап 5: 4/22 (18,18%), 66 решений суммарно, 5 документов с планом. Следующий подэтап — 5.5 Rendering Engine после сообщения «Дальше».
