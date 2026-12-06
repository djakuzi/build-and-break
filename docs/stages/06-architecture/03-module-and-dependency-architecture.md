# 6.3 — Module & Dependency Architecture

**Проект:** Rivet Paradox.
**Дата:** 2026-12-06.
**Статус:** нормативные границы верхнего уровня и Client layers; внутренние Engine/Game graphs детализируются в профильных подэтапах. Проверки пока проектные.
**План:** [Architecture Plan](00-architecture-plan.md).
**Предыдущие решения:** [Principles](01-architecture-principles.md), [Repository & Package Architecture](02-repository-and-package-architecture.md).
**Референс:** [Blind 3e3d64f, feature/engine-math](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.
**Основания:** [MVP](../02-game-design/17-mvp.md), [Engine Strategy](../05-tech-stack/04-game-engine-strategy.md), [Toolchain](../05-tech-stack/19-development-toolchain.md) TS-DT07/08/11/13, [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).

## 1. Цель

Установить directed acyclic dependency graph, публичные границы, ограничения runtime/type imports, разрешённые библиотечные зависимости и автоматические проверки. Не утверждать сетевой протокол, конкретные Game signatures или полное дерево внутренней симуляции.

## 2. Blind: evidence and transfer

| Источник (fixed commit) | Факт | Перенос / отличие |
| --- | --- | --- |
| [engine/AGENTS.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/AGENTS.md) | Engine независим, API через index, отдельный renderer entry целевой | Headless без Three; конкретный renderer 6.30 |
| [game/AGENTS.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/AGENTS.md) | Game может зависеть от Engine; не от Match/UI/network | Тот же инвариант, @engine/@game вместо npm packages |
| [apps/client/AGENTS.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/AGENTS.md) | App/Core и планируемый Match; platform runtime не зависит от tool | Сохранить направления; не переносить Host и native SDK |
| [docs/engine/sections/engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Целевые technical APIs, не реализация; Three math допускается внутри | glMatrix выбран отдельно; Three исключён из headless |
| [docs/game/sections/game-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Целевые commands/state/events и Game→Engine | Сохраняем source-agnostic rules; не копируем отсутствующие API |
| [docs/apps/client/architecture/sections/app-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/app-flow.md) | Layer table — ориентир, feature→feature/overlay запрещены; shared layers | Делаем явную allowlist, сохраняем naming |
| [docs/apps/client/architecture/sections/core-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/core-flow.md) | Tool→runtime, generic core; media получает resource, tool использует | Web-only; параметры assets/config инъецируются, без обратной зависимости |
| [docs/apps/client/architecture/sections/match-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/match-flow.md) | Целевой App→Match→Game, App→Game public types/config; Host/network details | Только архитектурные направления, сеть 7; Presentation отдельная область |
| [apps/client/src/app/features/settings/composables/useSettings.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/features/settings/composables/useSettings.ts) | Реальный feature импортирует store/shared и выполняет apply helpers | Сохраняем orchestration вне store, не переносим Options Store как форму |
| [apps/client/src/core/platform/tool/storage/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/tool.ts) | Реальный Tool принимает adapter, импортирует runtime helper, использует Date.now | Сохраняем tool ownership; wall-time только внешняя инфраструктура |
| [apps/client/src/main.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/main.ts) | Реальная композиция Vue/Pinia/setup registry/lifecycle/router | Composition root, router optional |
| [eslint.config.mjs](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/eslint.config.mjs) | Реальные basic TS lint rules, нет boundary rule | Добавить scoped rules и graph test позже |
| [apps/client/eslint.config.mjs](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/eslint.config.mjs) | Browser globals, Vue parser, Node overrides | Отдельные contexts; не переносить native SDK |

## 3. Альтернативы

A. Convention-only: минимум инфраструктуры, но shared node_modules позволяет нарушать границы.
B. Mandatory package split: package exports помогают, но не гарантируют transitive isolation, против TS-DT13.
C. Global dependency injection/event bus: скрывает реальные зависимости и ownership.
D. Explicit directed allowlist + public API + scoped lint + graph/runtime checks.

**Направление:** D. Не добавляем новые пакеты, не меняем TS-DT13. Совместимость с Blind — по смыслу архитектуры, не по npm manifest.

## 4. Решения

| ID | Направление |
| --- | --- |
| ARCH-MD01 | Default-deny Directed Graph |
| ARCH-MD02 | Headless Engine Boundary |
| ARCH-MD03 | Game Boundary |
| ARCH-MD04 | Public Entrypoint Discipline |
| ARCH-MD05 | Composition Root |
| ARCH-MD06 | Match Boundary |
| ARCH-MD07 | Presentation Boundary |
| ARCH-MD08 | Client App Boundary |
| ARCH-MD09 | Core Boundary |
| ARCH-MD10 | Platform Tool Direction |
| ARCH-MD11 | App Layer Matrix |
| ARCH-MD12 | Cross-layer Capabilities |
| ARCH-MD13 | Shared UI Dependency Matrix |
| ARCH-MD14 | Internal Domain Dependencies |
| ARCH-MD15 | Data Flow vs Import Flow |
| ARCH-MD16 | External Dependency & Environment Allowlist |
| ARCH-MD17 | Static Boundary Enforcement |
| ARCH-MD18 | Cycle & Transitive Closure Checks |
| ARCH-MD19 | Test & Tool Boundaries |
| ARCH-MD20 | Boundary Evolution & Audit |

### 6.3.1. Default-deny Directed Graph (ARCH-MD01)

Альтернативы: Свободные импорты; только review; все связи через event bus.

**Принято:** Разрешены только явно перечисленные направления. Граф архитектурных областей ацикличен; import type, dynamic import и reexport тоже образуют ребро. Прямое разрешение не означает разрешение импорта через промежуточный модуль в обход публичной границы. Матрицы ниже нормативны для текущего уровня; уточнения в профильных документах не расширяют allowlist молча.

Основания: ARCH-PR05; ARCH-RP02/05; TS-DT11.

Проверка: 6.39/9/12 graph checks и negative fixtures.

### 6.3.2. Headless Engine Boundary (ARCH-MD02)

Альтернативы: Engine импортирует игровые definitions; renderer внутри headless entry; global shared.

**Принято:** Engine не импортирует Game, apps, tests, config или assets Client. Только ES-only технические контракты, выбранные библиотеки и собственные реализации. Engine не называет предметные сущности, не определяет gameplay scheduler и правила. Не экспортировать Three/Rapier/bitecs handles как предметные идентификаторы. Renderer остаётся вне headless графа; окончательное место 6.30.

Основания: ARCH-PR03/04/12; ARCH-RP03/07; Blind engine-flow.

Проверка: 6.5–6.9; отдельный engine typecheck, runtime closure.

### 6.3.3. Game Boundary (ARCH-MD03)

Альтернативы: Game знает сеть, UI, платформу; Game импортирует engine internals; дублирует SDK wrappers.

**Принято:** Game импортирует собственные модули и @engine; допускается чистая source-agnostic структурная валидация Zod только при обосновании в 6.24–6.27. Не импортирует Rapier/bitECS/glMatrix напрямую: технические контракты Engine сохраняют семантику операций, без ненужной универсализации. Никаких transport roles, источников команд, DOM, wall-clock, storage, Node или Vue types. Game owns rules, scheduler order, participants, state/history.

Основания: ARCH-PR03/04/10/13; ARCH-RP03/07; TS-DT11; Blind game-flow.

Проверка: 6.10–6.27; headless runtime and type closure; no isHost/isRemote/networkMode.

### 6.3.4. Public Entrypoint Discipline (ARCH-MD04)

Альтернативы: Deep aliases; экспорт всех файлов; import из внутреннего index.

**Принято:** Между Engine/Game/Client только точные @engine/@game; в Client между независимыми областями — их явный публичный index.ts либо специально документированный leaf contract. Локальные feature/shared component API уточняются 6.34–6.38. Внутри модуля относительные импорты; нельзя импортировать собственный агрегирующий barrel обратно из реализации. Реэкспорт явный, type exports отделены, без скрытой инициализации. Не создавать index в каждой папке механически.

Основания: ARCH-RP04/05; ARCH-PR06/16; Blind codeStyle.

Проверка: 6.38 naming, 9/12 canonical path fixtures.

### 6.3.5. Composition Root (ARCH-MD05)

Альтернативы: Singleton service locator; обратный импорт setup из Core; global event bus.

**Принято:** main.ts и app/setup собирают зависимости на границе запуска, передают узкие порты и параметры. App.vue собирает UI/providers; не служит глобальным сервисом и не управляет ECS. Bootstrap — верхний узел, никто из подсистем его не импортирует. Config и assets пассивные leaf areas; registry с поведением принадлежит владельцу, не assets. Без DI framework.

Основания: ARCH-PR05/14/16; ARCH-RP10/11; Blind main.ts/app-flow.

Проверка: 6.37 lifecycle, отсутствие cycle startup.

### 6.3.6. Match Boundary (ARCH-MD06)

Альтернативы: Match импортирует Vue/store/view; App напрямую меняет Game; Match копирует правила.

**Принято:** Match — внешний lifecycle/coordination adapter. Использует @game, публичные Core tools, Config, публичный Presentation для согласованной координации либо передаёт её порты через composition. Не импортирует App/Pinia/Vue/физические DOM events, Engine internals или raw SDK. Прикладные намерения и доступное состояние через Match public contract. Не утверждать сетевую authority или transport/API 7. Solo работает без network initialization.

Основания: ARCH-PR03/08/13; ARCH-RP10; Blind match-flow.

Проверка: 6.33 и 7; local consumer test, Match no App.

### 6.3.7. Presentation Boundary (ARCH-MD07)

Альтернативы: Renderer рассчитывает gameplay; Game передаёт mesh; presentation вызывает Game mutation.

**Принято:** Presentation знает публичные Game types, read-only data/events и Core render/media/input-independent APIs; Game runtime instance и mutating API не импортирует и не получает. Config/assets допустимы; никакой зависимости от Match/App. Получает projection как аргумент, выдаёт визуальные/геометрические результаты или нейтральное событие, внешняя оркестрация формирует намерение. Three.js только в техническом renderer и нужных presentation adapters по 6.30. Доступ к @engine по умолчанию запрещён; при доказанном reuse math — отдельное обоснование публичного технического контракта, не прямой SDK импорт.

Основания: ARCH-PR12/13; ARCH-RP03/10; Blind match-flow/engine-flow.

Проверка: 6.27/6.30: renderer replacement, projection tests, no mutation.

### 6.3.8. Client App Boundary (ARCH-MD08)

Альтернативы: Vue components владеют Game; App напрямую импортирует Engine; stores оборачивают Game в reactive.

**Принято:** App использует Match для игровых операций, read models и событий; прямые @game imports только type-only и явно выделенные чистые публичные definitions/configuration getters по будущему allowlist. Не создавать Game/вызывать step/restore/submit напрямую из features/store; bootstrap может создать instance и передать Match. App не импортирует Presentation напрямую на текущем уровне: lifecycle/viewport binding через узкий внешний контракт Match/композиции, детализировать 6.30/6.33. Не вводить новое UI API на 6.3.

Основания: ARCH-PR07/12/13; ARCH-RP10; Blind match-flow.

Проверка: 6.33–6.37; mutation ownership fixtures.

### 6.3.9. Core Boundary (ARCH-MD09)

Альтернативы: Core знает Game DTO, Pinia, конкретные экраны; core/lib универсальная свалка.

**Принято:** Core предоставляет браузерную инфраструктуру без Game/Engine/App/Match/Presentation. Core не импортирует client Config/Assets напрямую: получает параметры или нейтральные registries от композиции; это сохраняет generic tools. core/media владеет механизмом загрузки/доступа, конкретные game assets передаются потребителем. Core не содержит игровых action names, budget, localization strings сценариев. Vue-specific generic adapters возможны в узком Core app/UI integration только если нужны; нейтральные tools не зависят от Vue.

Основания: ARCH-PR05/16; ARCH-RP10/11; Blind core-flow.

Проверка: 6.28/6.29/6.31; no reverse dependency tests.

### 6.3.10. Platform Tool Direction (ARCH-MD10)

Альтернативы: runtime импортирует tool; tool A напрямую меняет tool B; прикладной SDK import.

**Принято:** Как Blind: platform/tool → runtime; runtime не импортирует tool. Tool владеет public API, type.ts, implementation, adapters/helpers при необходимости; runtime нейтрален. Инструменты по умолчанию независимы друг от друга, общую orchestration выполняет более высокий consumer, узкий общий runtime helper только по реальному reuse. Browser-specific APIs допустимы в владельцах инфраструктуры, а не разрозненно в features. Исключение: компонентные DOM взаимодействия Vue по 6.36.

Основания: Blind core-flow; ARCH-PR05/14/16.

Проверка: 6.28/6.32; positive/negative tool fixtures.

### 6.3.11. App Layer Matrix (ARCH-MD11)

Альтернативы: Feature-to-feature imports; router owns business; setup imports concrete view.

**Принято:** Сохраняем Blind app/setup, router, layouts, providers, overlay, view, features, stores, domain, shared. Допустимые связи — таблица §6. Root App.vue отдельно от main.ts. Feature не импортирует другую feature или overlay; view/provider/setup композиционно связывают сценарии. Router лишь navigation metadata/guards и lazy view, без feature logic. Store не импортирует components или view; shared не знает domain/features. Router и overlays не обязательны как зависимости/директории до потребности.

Основания: Blind app-flow; ARCH-RP10; ARCH-PR05/16.

Проверка: 6.34–6.37; fixtures cross-feature and store → component.

### 6.3.12. Cross-layer Capabilities (ARCH-MD12)

Альтернативы: Любая App-зона импортирует Match; shared UI знает игровые types; domain переиспользует Pinia.

**Принято:** Дополнительные ограничения по смыслу поверх §6: feature и setup могут использовать Match public commands/lifecycle; view/provider используют только read/presentation bindings и композицию; store может подписаться на read models через узкий read-only контракт, не владеет lifecycle/mutation; domain использует Game type-only или явно чистые definitions и mapping, без UI/Pinia/Match runtime; shared/layout/router не импортируют Game/Match напрямую. Domain и store могут использовать только необходимый Core API, не DOM/renderer side effects. View/layout/provider composition не дублирует rules. Конкретные adapters 6.34/6.35.

Основания: ARCH-PR07/08/12; TS-SM04/05/07; Blind app-flow.

Проверка: 6.34/6.35 read-model and UI separation.

### 6.3.13. Shared UI Dependency Matrix (ARCH-MD13)

Альтернативы: Каждый shared component импортирует любой другой; widgets как базовый слой.

**Принято:** Переносим Blind: atoms/effects не импортируют другие component layers; elements→atoms; interaction→atoms/effects/elements; ui→предыдущие/ui; widgets→все нижние/widgets. Same-layer cross-component imports только ui/widgets и без циклов. CSS tokens/contracts и чистые shared utilities разрешены по нужде, но не обходят component boundaries. Shared не импортирует feature, store, domain, route, Game/Match. Подробная организация 6.36.

Основания: Blind app-flow; ARCH-PR05/16.

Проверка: 6.36; SFC dependency graph.

### 6.3.14. Internal Domain Dependencies (ARCH-MD14)

Альтернативы: Объявить преждевременно все связи gameplay; циклы для совместной обработки; универсальный shared types.

**Принято:** На 6.3 не утверждать полный внутренний граф Game/Engine, поскольку responsibilities и API уточняются 6.5–6.27. Принцип: owner-defined contracts, локальные модули, technical primitives не импортируют systems; Game composition/system execution связывает независимые подсистемы. Если энергия/сигналы/структурный граф требуют двустороннего обмена, передавать read views, команды/результаты через явный порядок систем, не взаимный import. Общие контракты выделять на самом низком смысловом уровне с реальным потребителем; нельзя вводить глобальный shared bucket. Детальная allowlist 6.41.

Основания: ARCH-PR04/05/06/16; TS-EC02/09–11.

Проверка: 6.5–6.27, 6.41 полный DAG.

### 6.3.15. Data Flow vs Import Flow (ARCH-MD15)

Альтернативы: Считать callback обратным импортом; шина событий вместо контрактов; передача mutable state.

**Принято:** Импорт определяет compile/runtime dependency, а данные могут возвращаться через result, read-only projection и events. Callback interface определяется владельцем контракта/нейтральным нижним модулем, реализация передаётся composition root; Game не импортирует consumer. Не передавать capability, позволяющую внешнему коду мутировать ECS; не скрывать dependency через global registry. Ownership, synchronous/reentrant policy, error semantics 6.4/6.13/6.14.

Основания: ARCH-PR06/07/08/13.

Проверка: 6.4 contract review; no reverse imports.

### 6.3.16. External Dependency & Environment Allowlist (ARCH-MD16)

Альтернативы: Разрешить всё из node_modules; только blacklist package strings; DOM types в headless.

**Принято:** Allowlist §8 по владельцу и environment. Проверять package root и subpaths, node: и bare builtins, aliases, external declaration type closure и runtime import closure отдельно. Engine/Game исключают browser/Node/network/UI/storage, включая triple-slash references и forbidden public types; WASM library internal implementation проверяется в реальном headless runtime, не трактовать любое упоминание DOM в optional upstream declaration как доказательство runtime dependency. Не добавлять DOM lib для обхода; исследовать и согласовать несовместимость. TS configs и lint дополняют, не заменяют graph tests.

Основания: TS-DT07/11; ARCH-RP03/07; ARCH-PR03.

Проверка: 9/12 real package audit, headless smoke test.

### 6.3.17. Static Boundary Enforcement (ARCH-MD17)

Альтернативы: Только documentation; только no-restricted-imports; новый mandatory plugin.

**Принято:** В Foundation использовать scoped ESLint no-restricted-imports/no-restricted-globals, при необходимости AST-specific правила, отдельные TS contexts и project-owned graph test в tests/architecture/ на уже выбранных TS/Vue tooling. Точная реализация 6.39/9; без новой зависимости. Проверка резолвит canonical file paths по соответствующему context, проверяет all source roots, SFC script/script setup, reexports, dynamic imports, import type expressions и alias/relative paths. Не считать ESLint rule достаточным для dynamic imports или транзитивности. Неизвестный/неразрешимый source import — fail, не skip; generated/vendor boundaries отдельно.

Основания: TS-DT11; ARCH-PR05/17; Blind verification (отличие).

Проверка: 9 negative fixtures, graph coverage report, 12 audit.

### 6.3.18. Cycle & Transitive Closure Checks (ARCH-MD18)

Альтернативы: Проверять только direct imports; игнорировать type-only cycle; lint suppression.

**Принято:** Нормативный DAG на уровне модулей; проверять SCC/DFS циклы на реальном графе project modules и internal source cycles, включая type edges. Same-area edge не значит разрешение любых циклов. Headless closure от всех production files и entrypoints, runtime и type closure отдельно, чтобы tree shaking не маскировал запрещённый source import. Проверять core closure на App/Game, shared closure на feature/store/domain. Dynamic nonliteral imports запрещены по умолчанию; Vite glob только узко документированный literal pattern с перечислением targets в разрешённом owner, не универсальный bypass. CommonJS require в ESM source запрещён без согласованного interop.

Основания: ARCH-PR05; TS-DT11; ARCH-RPR01/05.

Проверка: 9 fixtures hidden reexport, type cycles, dynamic and glob paths; 12.

### 6.3.19. Test & Tool Boundaries (ARCH-MD19)

Альтернативы: Production imports test helpers; tests обходят public API во всех сценариях; Node config shared in Game.

**Принято:** Tests могут импортировать owner internals для локального unit-теста, но cross-module integration использует public API. tests/architecture читает paths/AST без необходимости исполнять modules, fixtures с запрещёнными imports не входят в production/typecheck contexts. Node config/tools могут читать repo/files, но production не импортирует tooling, fixtures, tests или docs. Не смешивать test-only dependencies и ambient types с source. E2E использует browser entrypoints.

Основания: ARCH-RP13/14/15; TS-DT07/11; TS-TD03.

Проверка: 6.39/9/13 test boundary fixtures.

### 6.3.20. Boundary Evolution & Audit (ARCH-MD20)

Альтернативы: Молчаливое исключение; permanent lint-disable; перенос всех Blind dependencies.

**Принято:** Новая зависимость требует purpose, owner, source/target, kind runtime/type, affected paths, cycle/closure check и risk assessment. Не расширять матрицы convenience imports; значимое изменение принятых инвариантов требует согласования. Допустимые технические исключения документированы, узкие, проверяемые, с причиной и сроком пересмотра; не разрешать исключения Game→network/UI/DOM или Engine→Game. 6.41 сводит все уточнённые графы, 6.42 проверяет трассировку. Никакого production implementation на 6.

Основания: ARCH-PR18; GD-GDD05; TS-DT11/20.

Проверка: 6.42 consistency audit, 9/12 actual checks.

## 5. Top-level graph

Направление стрелки: импортирующий consumer → provider. Не flow данных. Разрешение — верхняя граница; не обязательство создать импорт. Не перечисленные связи запрещены.

```mermaid
flowchart TD
    Bootstrap --> App
    Bootstrap --> Match
    Bootstrap --> Presentation
    Bootstrap --> Core
    Bootstrap --> Game
    Bootstrap --> Config
    Bootstrap --> Assets
    App --> Match
    App --> Core
    App -. public types / pure definitions .-> Game
    App --> Config
    App --> Assets
    Match --> Game
    Match --> Presentation
    Match --> Core
    Match --> Config
    Presentation -. public types .-> Game
    Presentation --> Core
    Presentation --> Config
    Presentation --> Assets
    Game --> Engine
```

| From ↓ / To → | Bootstrap | App | Match | Presentation | Core | Game | Engine | Config | Assets |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bootstrap | — | + | + | + | + | + | × | + | + |
| App | × | — | + | × | + | T/P | × | + | + |
| Match | × | × | — | + | + | + | × | + | × |
| Presentation | × | × | × | — | + | T | × | + | + |
| Core | × | × | × | × | — | × | × | × | × |
| Game | × | × | × | × | × | — | + | × | × |
| Engine | × | × | × | × | × | × | — | × | × |
| Config | × | × | × | × | × | × | × | — | × |
| Assets | × | × | × | × | × | × | × | × | — |

+ = разрешённый public API, с дополнительными ограничениями ответственности; T = type-only; T/P = type-only или явно выделенный pure public definition/config API; × = запрещено; — = собственная область, внутренние правила. Bootstrap — main.ts composition code; App.vue принадлежит App root. App/setup является App-layer, не получает автоматически все права Bootstrap. Match→Presentation — public lifecycle/data adapter; composition может передать порт вместо прямого импорта. Core/Config/Assets leaf **относительно этих областей**, не относительно сторонних SDK или внутренних файлов. Не утверждать конкретную сигнатуру порта. App→Game исключает mutating API и Game instance; pure exports allowlist создаётся на 6.10/6.12, до неё только types.

## 6. App layer matrix

Root = App.vue / UI composition, не main.ts. Разные feature dirs независимы. Матрица разрешает прямые связи, но ограничивает scope, например store→shared только pure contracts/utilities, не Vue components.

| From ↓ / To → | Root | setup | router | view | providers | layouts | overlay | features | stores | domain | shared |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Root | — | + | + | + | + | + | + | × | × | × | + |
| setup | × | — | × | × | × | × | + | + | + | + | + |
| router | × | × | — | + | × | × | × | × | × | × | × |
| view | × | × | × | — | × | + | + | + | + | + | + |
| providers | × | × | × | × | — | × | + | + | + | + | + |
| layouts | × | × | × | × | × | — | × | × | + | × | + |
| overlay | × | × | × | × | × | × | — | × | + | + | + |
| features | × | × | × | × | × | × | × | — | + | + | + |
| stores | × | × | × | × | × | × | × | × | — | + | + |
| domain | × | × | × | × | × | × | × | × | × | — | × |
| shared | × | × | × | × | × | × | × | × | × | × | — |

| Layer | Дополнительные разрешения вне App | Ограничение |
| --- | --- | --- |
| Root | Core bootstrap UI integration, Config, Assets | Не Game/Match runtime; через setup/provider/view |
| setup | Match, Core, Config | Lifecycle и binding, не экранная логика |
| router | Core navigation helpers, Config | Не Match/Game/feature business |
| view | Core, Match read/binding, Config, Assets | Composition; не прямой Game mutation |
| providers | Core, Match read/binding, Config, Assets | Global UI, не правила Game |
| layouts | Core UI helpers, Config, Assets | Без specific feature logic |
| overlay | Core UI helpers, Config, Assets | Generic overlay, не игровые команды |
| features | Match public intent/read API, Core, @game T/P, Config, Assets | Не другая feature, не overlay; не Game mutating API |
| stores | Core persistence/neutral helpers, Match read-only contract, @game T/P, Config | Не lifecycle, DOM, renderer, Vue components |
| domain | Core pure types/lib, @game T/P, Config | Не Match runtime, Pinia, UI; mapping, не дублирование Game rules |
| shared | Core generic helpers, Config, Assets | Не Game/Match/store/domain/feature |

Уточнение относительно Blind: view→overlay и overlay→store/domain разрешены только по generic UI composition/read data без feature-specific сценария. Если такой связи не требуется, не вводить. Store→shared ограничен pure contracts/utilities, а не всем слоем. Feature, требующая overlay, сообщает intent/props/event view/provider, не импортирует overlay. Router lazy import view — обычное ребро; view не импортирует router internals; route data передаётся публичным navigation contract, framework composable допустим при выбранном router на 6.34. Vue Router всё ещё optional.

## 7. Shared components / Core internal direction

| From ↓ / To → | atoms | effects | elements | interaction | ui | widgets |
| --- | --- | --- | --- | --- | --- | --- |
| atoms | — | × | × | × | × | × |
| effects | × | — | × | × | × | × |
| elements | + | × | — | × | × | × |
| interaction | + | + | + | — | × | × |
| ui | + | + | + | + | — | × |
| widgets | + | + | + | + | + | — |

Within same layer: atoms/effects/elements/interaction не импортируют другие компоненты своего слоя; ui/widgets могут при отсутствии циклов. Собственные локальные helpers/types допустимы. Styles tokens/contracts/helpers — отдельно от component graph; styles не импортируют UI logic. Assets/Config доступны по §6 и не содержат обратных imports.

Core internal constraints (точная структура 6.28–6.32):
- core/types и core/lib — нейтральные базовые контракты/утилиты, без SDK, Vue, предметной логики.
- core/dom, core/input, core/media, core/app infrastructure используют только необходимые базовые контракты и явно разрешённые внутренние tools; не импортируют App-layer.
- platform/tool → platform/runtime; runtime ↛ tool; tool A ↛ tool B по умолчанию. Общая композиция выше Tool, shared helper не должен знать конкретный инструмент.
- Renderer placement не утверждается окончательно; core/renderer — предпочтительный нейтральный technical layer, не Game-specific rules. Если используется другой browser-only entry, обновить граф явно на 6.30, не менять @engine headless.
- core/media получает конкретный resource registry как параметр; assets — пассивные данные/файлы; mapping gameplay definition→visual asset принадлежит Presentation, не Core.
- Не переносить HTTP/native tools из Blind без реального потребителя. Не вводить глобальный SDK adapter framework.

## 8. External dependencies and environment

| Package / family | Разрешённый владелец | Запрещённый доступ |
| --- | --- | --- |
| @dimforge/rapier3d-compat | Engine physics | Game direct import, Client direct solver access |
| bitecs | Engine ECS | Game direct library import, Client |
| gl-matrix | Engine math | Game direct library import; Client direct import по умолчанию |
| zod | Owner of structural validation, в Game только source-agnostic при доказанной потребности | Game IO/network-specific schemas; runtime authority via parser |
| three, three/addons/* | Client renderer, narrow presentation adapter (6.30) | Engine/Game headless, App gameplay rules |
| vue | Client App/Bootstrap; узкий Core Vue integration при нужде | Engine/Game/Match/neutral Core/Presentation |
| pinia | App stores/setup/bootstrap | Engine/Game/Core/Match/Presentation |
| @vue/devtools-api | Peer of Pinia | Прямое прикладное использование без решения |
| reka-ui, @lucide/vue | App shared UI | Headless/Core/Match |
| vue-i18n | App localization / setup | Game/Engine/Match rules |
| idb | Core browser storage tool | Game/Engine/Match direct import |
| trystero | External networking adapter, location and contract 7 | Game/Engine/App direct, generic Core SDK without decision |
| Node builtins, dev tools | Tooling/test context | Production source |
| DOM, Web Audio, IndexedDB, Pointer Lock | Client owning infrastructure and UI context | Game/Engine |
| Date.now, performance.now, timers, browser RAF | External scheduler/diagnostics/UI as appropriate | Headless simulation time |
| WebWorker globals | Optional worker context only | Headless source |

Game can use deterministic/injected time values and RNG contract; no wall-clock or uncontrolled Math.random in simulation. Standard ES math/collections/typed arrays permitted. Engine dependency internal loading details checked in Node and browser; no claims of third-party package compatibility. Direct project dependency allowlist differs from upstream internal transitive tree audit; exact package exports/ambient types at 9. Zod schema may validate shape only, Game validates meaning. No mandatory new libraries.

## 9. Import and contract examples (illustrative)

```ts
// Game source: permitted technical dependency
import type { iTechnicalWorld } from '@engine';
// Match source: permitted game API
import { createGame } from '@game';
// Presentation source: permitted type-only dependency
import type { iParticipantProjection } from '@game';
// App feature: public external coordination, symbol/path example
import type { iSessionReadModel } from '@/match';
```

Forbidden:
```ts
// Engine → Game
import type { iParticipant } from '@game';
// Game → Client, even if type-only
import type { iSettings } from '../../apps/client/src/app/stores/settings';
// Game → private Engine file or unsupported alias
import { createWorld } from '@engine/ecs/world';
// Game → transport (including dynamic import)
const module = await import('trystero');
// shared UI → feature
import { useBuild } from '@/app/features/build';
// Game → raw library instead of technical boundary
import RAPIER from '@dimforge/rapier3d-compat';
```

Names are illustrative; not approved signatures or actual existing files. Cross-area imports use public index or explicit leaf contract, no barrel of all App/Client. Internal code imports direct owner files, not self public barrel. No export * across boundary; explicit type exports. Avoid exporting live mutable collections, external objects or stateful singleton instances. Exact public contracts 6.4/6.5/6.10.

## 10. Data flow without reverse dependencies

Example build intent:
1. Physical input is interpreted outside Game (Core/Input).
2. Feature/Match maps to semantic command using public contract, not physics handle.
3. Match calls Game public operation; Game validates participant and world context and invokes Engine technical operations.
4. Game publishes result/event and available state at coherent boundary.
5. Match consumes state, updates external read model, passes projection to Presentation; UI renders read data.
6. No Engine→Game or Game→Match import. Presentation emits neutral interaction result, not direct world mutation.

The sequence describes responsibility, not final API/tick scheduling. Network delivery, prediction, rollback and authority explicitly out of scope.

## 11. Automated enforcement design

Future architecture policy source location: tests/architecture/; machine-readable allowlist derived from this document at 9, reviewed alongside changes. No actual files created now. Use existing TypeScript compiler tooling and Vue parser where needed, plus ESLint; do not introduce new mandatory plugin.

Checks:
- classify canonical importer/target paths by area, feature, component layer, source/test/tool and public boundary; distinguish package names/subpaths, builtins and resources;
- resolve using the relevant TS/Vite/Vitest context; compare real canonical paths including aliases, relative paths, reexports and symlink variants; no unresolved project import silently ignored;
- collect static imports, side-effect imports, export from, type-only imports/exports, import() type expressions, literal dynamic imports, Vue SFC script/script setup (and generated template references if relevant), explicit glob targets; deny nonliteral dynamic/require patterns unless narrow documented case;
- validate each direct edge and public entrypoint rule; classify runtime vs type; compute graph SCC or DFS, reject cross-module and internal source cycles; same-area matrix diagonal is not an exemption;
- traverse headless runtime/type closures from both entrypoints and every production source file; check no forbidden client/environment dependency; verify transitive project edges and relevant external runtime/declaration surfaces separately;
- check source→tests/tools/docs, assets/config reverse edges, feature sibling imports, Core runtime→tool, shared→App higher layers;
- combine with distinct tsc contexts, Vue SFC checks, real headless Node test and browser build; static analysis is not proof of execution safety or semantic ownership.

Import restrictions, AST rules and graph test are complementary. ESLint no-restricted-imports alone does not cover every import kind or transitive path. No blank ignore directives, no accidental lint-only bypass. Unknown resolver/AST forms fail or require a reviewed explicit handling. Do not promise exact AST implementation until Foundation.

### Negative and positive fixtures

| Fixture | Expected |
| --- | --- |
| Game → @engine exact entry | Pass |
| Engine → @game type-only | Fail |
| Game → Client relative alias | Fail |
| Game → Three via reexported local helper | Fail |
| Game → DOM type through public contract | Fail |
| Game → dynamic literal import of forbidden SDK | Fail |
| Nonliteral dynamic import / unresolved alias | Fail unless explicitly approved narrow case |
| Match → App Store | Fail |
| Presentation → Game type-only projection | Pass |
| Presentation → Game create/step runtime | Fail |
| Feature A → Feature B | Fail |
| View composing two Features | Pass |
| Store → shared pure contract | Pass |
| Store → shared component | Fail |
| core/platform/runtime → tool | Fail |
| UI component → lower shared layer | Pass |
| Atom → UI or sibling component | Fail |
| Cross-module type-only cycle | Fail |
| Internal source barrel cycle | Fail |
| Production → tests/tools | Fail |
| Owner unit test → internal subject | Pass |
| Cross-module test → public entry | Pass |

Fixtures are planned, not executed. Test on approved install in 9; actual Game runtime independence 11/13; architecture audit 12. Exceptions and graph policy versioned; significant change requires explicit review.

## 12. Risks

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-MDR01 | Shared node_modules/alias bypass allowlist | Critical | ARCH-RPR01, ARCH-PRR01 | 9/12 |
| ARCH-MDR02 | Type-only dependency contaminates headless contracts | Critical | ARCH-RPR03 | 9/12 |
| ARCH-MDR03 | Dynamic imports/globs/reexports bypass static rule | Critical | ARCH-PRR01 | 9/12 |
| ARCH-MDR04 | Barrel side effect or hidden internal cycle | High | ARCH-RPR05 | 6.38/9/12 |
| ARCH-MDR05 | Match/App/Presentation becomes second gameplay owner | Critical | ARCH-PRR04/08 | 6.4/6.33/6.35 |
| ARCH-MDR06 | Core absorbs game-specific behavior or reverse App imports | High | ARCH-PR05 | 6.28/6.39 |
| ARCH-MDR07 | Feature/store/shared boundaries erode via helpers | High | ARCH-PR05/16 | 6.34–6.36/12 |
| ARCH-MDR08 | Game subsystem cycles resolved by global shared bucket | High | ARCH-PR05/16 | 6.14/6.41 |
| ARCH-MDR09 | Third-party declaration/runtime incompatibility | Critical | ARCH-RPR03, TS-TDR04 | 9/11 |
| ARCH-MDR10 | Graph checker misses SFC, alias or test paths | High | ARCH-RPR02/08 | 9/12 |
| ARCH-MDR11 | Public API leaks handles/mutable state | Critical | ARCH-PRR04/07 | 6.4/6.10/6.25 |
| ARCH-MDR12 | Premature network decisions or renderer placement invalidate graph | High | ARCH-PRR11 | 6.30/6.33/7 |
| ARCH-MDR13 | Boundary checks overengineered or silently suppressed | High | ARCH-PRR02/12 | 6.39/9 |
| ARCH-MDR14 | Architecture graph documented but runtime behavior differs | Critical | ARCH-PRR12 | 11/12/13 |

14 new risk records, 7 critical and 7 high, all open. Existing TS and ARCH risks remain open. Repeated failure modes may overlap.

## 13. Result and scope

20 decisions ARCH-MD01–ARCH-MD20. Top-level, App and shared component layer graph matrices checked for acyclicity as abstract directed graphs during document generation; internal same-area/cross-component file graphs cannot be verified before code exists. Source inspection of targeted Blind docs/configs and three concrete implementation files, not full repository audit. No production code, lint config, dependency install, build or runtime tests. App→Presentation direct imports disallowed for now, Match→Presentation retained per ARCH-PR05/13 conceptual graph. Core accepts config/assets data as parameters; this deliberate refinement avoids reverse domain coupling. Renderer placement and exact public APIs still open, Game and Engine internal graphs elaborated later. Next: 6.4 Contracts & Ownership.
