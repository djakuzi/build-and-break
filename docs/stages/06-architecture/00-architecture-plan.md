# Этап 6 — Architecture: план

**Проект:** Rivet Paradox.  
**Статус:** план согласован продолжением «Дальше» после представления 42 подэтапов; конкретные решения принимаются последовательно.  
**Дата:** 2026-12-06.  
**Baseline Rivet Paradox:** [37c7e5c](https://github.com/djakuzi/build-and-break/commit/37c7e5c3c8cb4fe9ee9e52b9722bc157c93b24a4).  
**Архитектурный референс:** [Blind, feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), только чтение.  
**Основания:** [Project Plan](../00-project-plan.md), [Concept](../01-concept-design.md), [GDD](../02-game-design/19-gdd-review.md), [MVP](../02-game-design/17-mvp.md), [Art Direction](../03-art-direction/16-art-direction-review.md), [UI/UX](../04-ui-ux/18-ui-ux-review.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).

## 1. Цель

Спроектировать программную архитектуру до реализации: корень проекта, технические и предметные модули, приложение, связи и публичные контракты, жизненные циклы, владение данными, конкретное дерево файлов, проверки и риски. Blind — предпочтительный шаблон, не повод отменять согласованные механики/технологии. Его Engine/Game/Match в основном целевые, Client частично реализован; отличать код от документации.

## 2. Последовательность

42 подэтапа, 9 блоков; 43 плановых документа (включая этот план). Номера подэтапов определяют порядок, а не граф импортов и не трудоёмкость. Предварительные границы уточняются последующими решениями; при изменении согласованного контракта фиксировать причины и зависимые документы.

### Architecture Foundation

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.1 | Architecture Principles | Инварианты, основания, Blind, критерии проектирования и трассировка. | 01-architecture-principles.md |
| 6.2 | Repository & Package Architecture | Корень, пакеты, npm, публичные точки входа, TS-контексты, решение TS-DT13. | 02-repository-and-package-architecture.md |
| 6.3 | Module & Dependency Architecture | Слои, матрица разрешённых импортов, транзитивная изоляция и циклы. | 03-module-and-dependency-architecture.md |
| 6.4 | Contracts & Ownership | Контракты, владение состоянием, ресурсами, ошибки и мутации. | 04-contracts-and-ownership.md |

### Engine Architecture

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.5 | Engine Core | Композиция технического headless Engine, API и lifecycle. | 05-engine-core.md |
| 6.6 | Mathematics & Geometry | glMatrix, системы координат, SI, преобразования, геометрия и численные инварианты. | 06-mathematics-and-geometry.md |
| 6.7 | ECS Architecture | bitECS, World, handles, stores, queries и структурные мутации. | 07-ecs-architecture.md |
| 6.8 | Physics Architecture | Rapier, bodies, colliders, joints, queries, events, mapping, WASM lifecycle. | 08-physics-architecture.md |
| 6.9 | Time & Simulation Infrastructure | Тики, fixed step, игровое время, отделение wall-time. | 09-time-and-simulation-infrastructure.md |

### Game Foundation

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.10 | Game Core & Public API | Создание, конфигурация, экземпляры, API, lifecycle Game. | 10-game-core-and-public-api.md |
| 6.11 | Game World & Entities | Стабильные ID, сущности, компоненты, фабрики, регистрация и удаление. | 11-game-world-and-entities.md |
| 6.12 | Game Definitions & Catalog | Определения, материалы, capabilities, конфигурации и отделение ресурсов. | 12-game-definitions-and-catalog.md |
| 6.13 | Participants, Commands & Events | Участники, намерения, валидация, результаты, события. | 13-participants-commands-and-events.md |
| 6.14 | Game Systems & Execution | Фазы тика, явный порядок систем, structural mutations, ошибки. | 14-game-systems-and-execution.md |

### Gameplay Systems

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.15 | Character & World Interaction | Персонаж, движение, экипировка, взаимодействия и запросы. | 15-character-and-world-interaction.md |
| 6.16 | Construction Architecture | Размещение, sockets, snapping, редактирование, валидация и история операций. | 16-construction-architecture.md |
| 6.17 | Structural Graph & Assemblies | Граф, rigid groups, merge/split, нагрузки, стабильная идентичность. | 17-structural-graph-and-assemblies.md |
| 6.18 | Machines & Mechanical Systems | Моторы, колёса, приводы, ограничения, управление. | 18-machines-and-mechanical-systems.md |
| 6.19 | Energy Architecture | Энергосети, источники, накопители, потребители и распределение. | 19-energy-architecture.md |
| 6.20 | Signals & Automation | Сигналы, порты, контроллеры, сенсоры, порядок и ограничения. | 20-signals-and-automation.md |
| 6.21 | Combat, Damage & Destruction | Атаки, попадания, повреждения, разрушение и отказы. | 21-combat-damage-and-destruction.md |
| 6.22 | Anomalies & Field Systems | Поля, локальная гравитация, модификаторы и комбинации. | 22-anomalies-and-field-systems.md |
| 6.23 | Environment, Modes & Resources | Мир, Sandbox, Battle Arena, ресурсы, бюджеты, завершение. | 23-environment-modes-and-resources.md |
| 6.24 | Blueprint Architecture | Переносимые определения, версии, создание, импорт, валидация, размещение. | 24-blueprint-architecture.md |

### Game State & Recovery

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.25 | Game State & Snapshots | Полное состояние, checkpoints, физика, идентичность, сериализуемость. | 25-game-state-and-snapshots.md |
| 6.26 | State History & Recovery | Ограниченная история, restore, целостность, последующие тики. | 26-state-history-and-recovery.md |
| 6.27 | Participant State & External Projections | Доступное состояние, read models, контролируемое обновление и события. | 27-participant-state-and-external-projections.md |

### Client Core

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.28 | Client Core & Platform | Core, браузерные Tools, инфраструктура, контракты. | 28-client-core-and-platform.md |
| 6.29 | Input & Action Architecture | Sources, contexts, layers, targets, Pointer Lock, focus, tick input. | 29-input-and-action-architecture.md |
| 6.30 | Renderer & Presentation | Three.js, сцена, visual entities, камеры, интерполяция, picking, VFX. | 30-renderer-and-presentation.md |
| 6.31 | Assets, Resources & Audio | Реестры, загрузка, кэш, GPU lifecycle, Web Audio. | 31-assets-resources-and-audio.md |
| 6.32 | Storage & Serialization | IndexedDB, idb, LocalStorage, валидация, миграции, транзакции. | 32-storage-and-serialization.md |

### Client Application

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.33 | Match & Session Architecture | Координация Game, внешняя сессия, границы сети без протокола. | 33-match-and-session-architecture.md |
| 6.34 | Application Layers & Domain | App, domain, модели, сервисы, router, layouts, views. | 34-application-layers-and-domain.md |
| 6.35 | Features & Application Stores | Сценарии, composables, Setup Stores, read models, HUD. | 35-features-and-application-stores.md |
| 6.36 | Shared UI & Design System | Atoms, elements, effects, interaction, UI, widgets, overlays, i18n. | 36-shared-ui-and-design-system.md |
| 6.37 | Application Lifecycle & Setup | Registry, preMount/postMount, readiness, retry, cancel, dispose. | 37-application-lifecycle-and-setup.md |

### Engineering Standards

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.38 | Code Style & Module Organization | Именование, типы, суффиксы, экспорты, локальность, тесты. | 38-code-style-and-module-organization.md |
| 6.39 | Testing, Diagnostics & Verification | Headless, architecture checks, реальные физические сценарии, диагностика и бюджеты. | 39-testing-diagnostics-and-verification.md |
| 6.40 | Documentation & AI Architecture | Docs, AGENTS, Skills, источники истины, правила изменения. | 40-documentation-and-ai-architecture.md |

### Final Architecture

| Подэтап | Название | Назначение | Будущий файл |
| --- | --- | --- | --- |
| 6.41 | Complete Project Structure | Полное дерево файлов, назначение, API, матрица зависимостей и ownership. | 41-complete-project-structure.md |
| 6.42 | Architecture Review | Итоговый документ, аудит ID, контрактов, требований, рисков и handoff. | 42-architecture-review.md |

## 3. Инварианты и ограничения

- Game — самостоятельная headless-симуляция, независимая от источника команд, устройств, UI, графики, сети, хранения, wall-clock и сетевых ролей; владение полным игровым состоянием, контролируемые изменения, снимки, доступное состояние, ограниченная внутренняя история.
- Engine — технические механизмы только по реальным потребностям игры; Game управляет правилами и исполнением; направление зависимостей к техническим механизмам, без обратных импортов. Размещение и пакетные границы определяются на 6.2–6.5.
- Клиентский App/Core/Match/Presentation — предварительные области, не готовый граф зависимостей. Внешняя координация и presentation не становятся вторым источником игровых правил.
- Сохранить утверждённые GDD/MVP, Art Direction, UX и TS; Rapier, bitECS, Trystero условны, будущие проверки обязательны. TS-DT13 (один npm-проект) сохраняется до явно согласованного пересмотра. Vue Router, платформы Blind, сервер, Docusaurus и дополнительные зависимости не становятся обязательными автоматически.
- Не проектировать сетевую authority, протокол, delivery, prediction/reconciliation/rollback до 7. Определять только границы и независимые игровые операции.
- Не писать production-код, не создавать пустые исходники, не устанавливать зависимости, не создавать lockfile, не менять конфиги/CI/инфраструктуру, не запускать прототипы. Foundation 9 и практические проверки на согласованных последующих этапах.

## 4. Регламент

Один ответ — один подэтап. По «Дальше» выполнить ближайший незавершённый пункт. Для каждого: прочитать релевантные документы Rivet Paradox и исходники/документацию Blind на указанной ревизии; отделять факт от цели; определить варианты и решение, ID ARCH-<область><номер>, риски, будущие проверки; зафиксировать назначение, файловое дерево, API, вход/выход, зависимости, ownership, lifecycle, ошибки, тесты; использовать схемы, матрицы и концептуальные TS-контракты при необходимости. Не пересматривать согласованное молча. Существенные конфликты — отдельное согласование.

Сохранять документ в docs/stages/06-architecture/ на main, повторно читать, проверять содержимое и Git diff, сообщать реально выполненное, ограничения и следующий шаг. Blind не изменять. Уточнять состояние HEAD перед записью; не перезаписывать чужие изменения.

## 5. Definition of Done

Все 42 подэтапа и 43 документа сохранены и проверены. Итоговые 6.41/6.42 содержат полное дерево, карту зависимостей, ownership, индекс контрактов и решений, трассировку GDD/MVP/AD/UX/TS, проверку уникальности ID, проектируемой ацикличности, независимости Game, отсутствия сетевых зависимостей в ней, lifecycle/error paths, обоснованности различий с Blind и связи критических рисков с будущими проверками. Документальный аудит не означает фактического прохождения тестов. Сетевое проектирование начинается только по отдельному согласованию.
