# 6.2 — Repository & Package Architecture

**Проект:** Rivet Paradox.
**Статус:** решения о структуре и npm-модели приняты в рамках согласованного плана; конфиги, исходники и lockfile ещё не создаются.
**Дата:** 2026-12-06.
**Предыдущий подэтап:** [Architecture Principles](01-architecture-principles.md).
**План:** [Architecture Plan](00-architecture-plan.md).
**Референс:** [Blind, feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.
**Основания:** [Project Plan](../00-project-plan.md), [MVP](../02-game-design/17-mvp.md), [Programming Language](../05-tech-stack/03-programming-language.md), [Toolchain](../05-tech-stack/19-development-toolchain.md), [Testing](../05-tech-stack/20-testing-and-diagnostics.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).

## 1. Назначение

Определить физическую организацию репозитория, пакетную модель, entrypoints, TS-контексты, placement конфигураций и tooling. Не проектировать внутренние системы Game/Engine, окончательные API и сетевой протокол. Логические модули не обязаны быть npm-пакетами.

## 2. Исследование Blind

| Область | Источник на фиксированной ревизии | Факт и перенос |
| --- | --- | --- |
| Repository | [AGENTS.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/AGENTS.md) | Корень tooling, локальные packages, независимые приложения; без Workspaces. Сохраняем директории и ownership. |
| Root manifest | [package.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/package.json) | blind-tooling, private ESM, общие devDependencies, отдельные проверки Engine/Game. Переносим общие команды, объединяем runtime dependencies в один manifest. |
| Engine manifest | [engine/package.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/package.json) | @blind/engine, exports ./src/index.ts, three dependency. Сохраняем entrypoint, не переносим Three.js в headless и отдельный package. |
| Game manifest | [game/package.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/package.json) | @blind/game, exports ./src/index.ts; зависимость Engine пока отсутствует. |
| Client manifest | [apps/client/package.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/package.json) | @blind/game в devDependencies через file:../../game; Vue и native SDK. Нет доказательства полной runtime интеграции. Сохраняем Client root, без native SDK. |
| Engine entrypoint | [engine/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/src/index.ts) | Только export {}; не готовый SDK. |
| Game entrypoint | [game/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/src/index.ts) | Экспорт типов режима; симуляция пока целевая. |
| Base TS | [tsconfig.base.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/tsconfig.base.json) | noEmit, noUncheckedIndexedAccess, Bundler. Дополняем строгость по TS-DT07. |
| Engine TS | [engine/tsconfig.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/tsconfig.json) | ES2022, types [], strict, skipLibCheck; последнее только по обоснованию в RP. |
| Game TS | [game/tsconfig.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/tsconfig.json) | ES2022, types [], strict, отдельный include. |
| Client TS | [apps/client/tsconfig.app.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/tsconfig.app.json) | DOM context, @/* alias; переносим alias, не добавляем @vue/tsconfig автоматически. |
| Node TS | [apps/client/tsconfig.node.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/tsconfig.node.json) | Node types, configs + Electron; оставляем только необходимое tooling. |
| Vite | [apps/client/vite.config.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/vite.config.ts) | Client-local config, absolute alias, explicit fs allow; в RP не открывать .ai-core для dev server. |
| Verification | [docs/project/code/rules/codeVerification.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeVerification.md) | Разные установки, проверки потребителей, границы преимущественно review. RP один install и автоматические boundary tests. |
| CI | [.github/workflows/engine-verify.yml](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.github/workflows/engine-verify.yml) | npm ci root и npm ci --prefix engine; Node22. RP Node24 и один install; CI позже. |
| Imports | [docs/project/code/rules/codeStyle.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeStyle.md) | Публичные package exports и import type. RP точные source aliases вместо package names. |

## 3. Альтернативы пакетной модели

| Вариант | Изоляция | Установка | Ограничение |
| --- | --- | --- | --- |
| A. Single npm project, независимые модули | Логические границы, отдельные type contexts | Один manifest/lock | Нужны автоматические import checks |
| B. Blind-style file: packages | Package exports и отдельные manifests | Отдельные npm ci и lockfiles по потребности | Повторные установки, packaging, зависимость Game→Engine ещё не доказана в Blind |
| C. npm Workspaces | Явные packages, один lock | Root npm ci | Workspace resolution и manifests; hoisting не гарантирует изоляцию |
| D. Separate repositories/publishing | Независимые release/version | Много репозиториев/артефактов | Избыточно для одного приложения |

**Направление:** A. TS-DT13 сохраняется. У RP только один поставляемый browser app. Нет доказанной потребности в независимом package release. Вариант B ближе к Blind на уровне npm, A сохраняет его архитектурные модули и снижает операционную сложность. Не утверждается, что A обеспечивает package isolation или быстрее в runtime.

## 4. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| ARCH-RP01 | Repository Topology | Repository Topology |
| ARCH-RP02 | npm Package Model | npm Package Model |
| ARCH-RP03 | Dependency Inventory & Ownership | Dependency Inventory & Ownership |
| ARCH-RP04 | Public Module Entrypoints | Public Module Entrypoints |
| ARCH-RP05 | Import Specifiers & Resolution | Import Specifiers & Resolution |
| ARCH-RP06 | TypeScript Base | TypeScript Base |
| ARCH-RP07 | Independent Headless Contexts | Independent Headless Contexts |
| ARCH-RP08 | Client & Tool Contexts | Client & Tool Contexts |
| ARCH-RP09 | Client Build Topology | Client Build Topology |
| ARCH-RP10 | Client Internal Layout | Client Internal Layout |
| ARCH-RP11 | Resource & Configuration Placement | Resource & Configuration Placement |
| ARCH-RP12 | Documentation & Agent Topology | Documentation & Agent Topology |
| ARCH-RP13 | Testing Layout & Contexts | Testing Layout & Contexts |
| ARCH-RP14 | Tooling & Quality Commands | Tooling & Quality Commands |
| ARCH-RP15 | Artifacts & Git Boundaries | Artifacts & Git Boundaries |
| ARCH-RP16 | Migration & Scope Gate | Migration & Scope Gate |

## 5. Решения

### 6.2.1. Repository Topology (ARCH-RP01)

Альтернативы: Один src; раздельные репозитории; структура Blind с лишними приложениями.

**Принято:** Один репозиторий, корневые engine/, game/, apps/client/, docs/, .ai-core/, .github/. Engine и Game — соседние модули, не внутренние сервисы Vue. Единственное поставляемое приложение Client. Не создавать apps/documentation, server, packages/shared или platform apps без реального требования.

Основания: ARCH-PR02/03/04/16; Blind AGENTS.

Проверка: Проверка дерева на 6.41, независимые entrypoints.

### 6.2.2. npm Package Model (ARCH-RP02)

Альтернативы: Несколько file:-пакетов Blind; npm workspaces; публикация пакетов.

**Принято:** Один private root npm package, type: module, один package-lock.json и root node_modules. Сохраняется TS-DT13 без supersedes. engine/game/client не имеют собственных package.json/lockfile. Не обещать отдельную npm-установку Game: независимость исполнения и импорта не равна независимой поставке. Переход к workspace или отдельным локальным пакетам только при доказанной потребности и отдельном согласовании.

Основания: TS-DT03/13; ARCH-PR02/05.

Проверка: На 9 npm ci из корня; 6.39/9/12 проверка границ, не имитация package isolation.

### 6.2.3. Dependency Inventory & Ownership (ARCH-RP03)

Альтернативы: Все зависимости разрешены везде; дублирование версий; новые SDK из Blind.

**Принято:** Единый manifest с точными прямыми версиями по TS Review; runtime и devDependencies разделены. Логическое владение библиотеками определяется allowlist независимо от установки. Rapier/bitECS/glMatrix — технические области Engine; Zod — только проверка данных в уместных контекстах, не обязательный импорт Game. Vue/Pinia/Reka/Lucide/i18n/Three/idb/Trystero не допускаются в headless graph. Сеть импортируется только из внешнего модуля по этапу 7. Все 13 runtime кандидатов сохраняются; новых пакетов не добавлять.

Основания: TS-RV02/03/07; TS-DT11/20.

Проверка: 6.3 точная allowlist, 9 manifest/lockfile audit, 12 graph verification.

### 6.2.4. Public Module Entrypoints (ARCH-RP04)

Альтернативы: Cross-root relative imports; wildcard barrels; package exports с фиктивными пакетами.

**Принято:** engine/src/index.ts и game/src/index.ts — явные публичные API, без export * на весь src, без произвольных side effects и singleton Game/World. Client имеет браузерный main.ts, не публичный API для headless. Технические entrypoints могут уточняться при необходимости; renderer не экспортируется через headless entry. Не вводить package exports или file: зависимости ради имитации npm пакетов.

Основания: ARCH-PR03/05/06; Blind engine/game index.

Проверка: 6.5/6.10 конкретные экспорты, тест импорта без DOM.

### 6.2.5. Import Specifiers & Resolution (ARCH-RP05)

Альтернативы: Глобальный @/* на весь repo; длинные переходы ../../ за модуль; фиктивные scoped npm-пакеты.

**Принято:** Точные внутренние алиасы @engine и @game на соответствующие src/index.ts, без @engine/* или @game/*; @/* только apps/client/src/* в клиентском контексте, как Blind. Внутри Engine и Game относительные импорты, import type для типов; межмодульные импорты через разрешённый entrypoint. Алиасы синхронизировать в TS/Vite/Vitest; это не package names и не native Node resolution. Node-native tools не используют их без проверенного resolver; тесты headless через Vitest. 6.3 запрещает обходы через относительные пути, reexports, dynamic imports и alias variants.

Основания: TS-DT11/13; ARCH-PR05/06; Blind codeStyle.

Проверка: 6.3/9/12: проверка положительных и отрицательных fixtures, runtime resolution и canonical paths.

### 6.2.6. TypeScript Base (ARCH-RP06)

Альтернативы: Один глобальный DOM/Node config; emit в src; разные версии TS.

**Принято:** Общий tsconfig.base.json содержит согласованные strict, noEmit, noUncheckedIndexedAccess, exactOptionalPropertyTypes, useUnknownInCatchVariables, verbatimModuleSyntax, isolatedModules; erasableSyntaxOnly по совместимости. ES2022 language target и ESNext/Bundler для bundled contexts; окружение и aliases задаёт конкретный context. Один TS6.0.3 baseline, не наследовать implicit ambient types. skipLibCheck только обоснованное исключение. Не объявлять точный рабочий конфиг до 9.

Основания: TS-PL05/06/09–11; TS-DT04/07/08.

Проверка: 9 clean install и намеренно ошибочные TS/SFC fixtures.

### 6.2.7. Independent Headless Contexts (ARCH-RP07)

Альтернативы: Game проверяется только вместе с Vue; Node globals в core; lib DOM для удобства Rapier types.

**Принято:** engine/tsconfig.json и game/tsconfig.json: lib ES2022, types [], src/**/*.ts, noEmit, без DOM/Node/WebWorker declarations и клиентских alias. Game разрешает @engine; Engine не разрешает @game. tsc проверяет исходники зависимостей по фактическим импортам, include не является sandbox. При несовместимых сторонних declarations исследовать узкий boundary/типизацию и реальные imports; не добавлять DOM всему Game. Если непригодность пакета доказана — отдельное решение.

Основания: ARCH-PR03/05; TS-DT07/08/11; TS-TDR04.

Проверка: 6.39/9/12: tsc отдельно, проверка транзитивного графа и headless test в Node environment.

### 6.2.8. Client & Tool Contexts (ARCH-RP08)

Альтернативы: Один конфиг на browser и Node; копирование Electron configs; обязательный worker.

**Принято:** apps/client/tsconfig.app.json проверяет src TS и SFC, ES2022 + DOM/DOM.Iterable, явные vite/client types, @/* и разрешённые публичные aliases. tsconfig.node.json в корне для config/tooling с types node, без DOM; отдельная конфигурация для native Node scripts при появлении с NodeNext resolution. Корневой tsconfig.json как solution/editor discovery candidate, не смешивает глобальные типы. Не полагаться на tsc -b/noEmit references до проверки TS6; прямые -p проверки. Worker context отдельный только если выбран после замеров.

Основания: TS-DT07/08/15; Blind client tsconfig.

Проверка: 9 SFC errors, Node context errors, IDE resolution, no DOM/Node leak.

### 6.2.9. Client Build Topology (ARCH-RP09)

Альтернативы: Vite root всего репозитория; отдельная сборка всех модулей; SSR.

**Принято:** Vite config и index.html принадлежат apps/client; все npm scripts запускаются из корня. В конфиге root=absolute apps/client, outDir=absolute root/dist, publicDir относится к client, base для /build-and-break/ — кандидат TS-DT14. Алиасы absolute, не зависят от cwd; необходимые source roots доступны dev server без открытия docs/.ai-core/secrets. Удаление dist ограничено собственным output path, явный emptyOutDir только после проверки. Engine/Game собираются как зависимости client bundler, без самостоятельного JS emit. Статический build, не SSR.

Основания: TS-DT05/14/16; ARCH-PR12; Blind vite.config.ts.

Проверка: 9 dev/build/preview с root cwd, base path, WASM/GLB URLs; 14/15 Pages.

### 6.2.10. Client Internal Layout (ARCH-RP10)

Альтернативы: Смешать app и core; разместить Game внутри stores; перенести все tools Blind.

**Принято:** apps/client/src содержит app/, core/, match/, presentation/, assets/, config/, App.vue, main.ts. App и Core сохраняют структуру Blind; match и presentation — отдельные предварительные области внешней координации и предметного отображения. Технический renderer предпочтительно core/renderer, окончательное размещение и связи 6.30/6.33. Не создавать пустые layers. Router directory допустима как будущая навигация, Vue Router не становится обязательным пакетом.

Основания: ARCH-PR02/12/13; TS-RV02; Blind app-flow/core-flow.

Проверка: 6.28–6.37 и 6.41: согласовать дерево и публичные границы.

### 6.2.11. Resource & Configuration Placement (ARCH-RP11)

Альтернативы: Все assets в public; secrets в env; game definitions в client assets.

**Принято:** Client src/assets — импортируемые графика/звук/шрифты, public/ только ресурсы с реальной необходимостью стабильных путей, без source maps/secrets. Client src/config — публичная прикладная конфигурация. Game definitions и физические параметры принадлежат game/src, не визуальным ассетам. Игровой checkpoint не включается в build artifacts. .env.example только при необходимости и только публичные параметры; реальные локальные env игнорируются. Не создавать обязательные env без потребности.

Основания: TS-DT14/16; TS-EC12; TS-RV03.

Проверка: 6.12/6.31/6.32; 9/15 build artifact inspection.

### 6.2.12. Documentation & Agent Topology (ARCH-RP12)

Альтернативы: Перенести Docusaurus; смешать стадии и живые правила; копировать чужие skills.

**Принято:** Сохранить docs/stages/ как историю решений; docs/project/, docs/engine/, docs/game/, docs/apps/client/ — будущая тематическая документация, AGENTS.md в корне и каждой области. .ai-core/{engine,game,client}/skills — по реальной специализации; не копировать устаревшие инструкции Blind. Связанные документы обновляются согласованно; создание canonical rules/skills — 6.40 дизайн и этап 10 исполнение. Не делать отдельный docs npm app.

Основания: ARCH-PR18; Blind AGENTS/docsRule/agentRule; TS-DT17.

Проверка: 6.40/6.42 ссылки и отсутствие дублирования; 10 создание.

### 6.2.13. Testing Layout & Contexts (ARCH-RP13)

Альтернативы: Все тесты в браузере; смешивать Node ambient с Game; новый runner.

**Принято:** Unit и integration тесты рядом с областью в engine/tests/, game/tests/, apps/client/tests/; root tests/architecture и tests/e2e для cross-module и browser сценариев. Тестовый код не является production export; Node/Vitest types только в отдельных test contexts, тестируемые headless исходники отдельно проверяются без них. Root vitest.config.ts и playwright.config.ts; разделение projects/environment и точные fixtures 6.39/9. Test helpers не импортируются production code. Реальный Rapier в физических проверках.

Основания: TS-TD01–09/19; ARCH-PR17.

Проверка: 6.39/9/13 headless, SFC, actual browser/WASM, negative dependency fixtures.

### 6.2.14. Tooling & Quality Commands (ARCH-RP14)

Альтернативы: Несколько установок; глобальные CLI; build как единственная проверка.

**Принято:** Общие root eslint.config.mjs, prettier.config.mjs, .prettierignore, .editorconfig, tsconfig.base.json. Scope-aware rules в общей конфигурации по module/context; локальный конфиг лишь при потребности. Root scripts dev/build/preview, typecheck:engine/game/client/tools, lint/format:check/test/test:e2e/check, отдельный format write. Команды и точные настройки 9, проверка потребителей при изменении Engine/Game, CI 14. Не переносить printWidth 140 автоматически, решение TS-DT12 и 6.38.

Основания: TS-DT08–12/19; Blind verification.

Проверка: 9 независимые команды, intentional failure, check не меняет файлы.

### 6.2.15. Artifacts & Git Boundaries (ARCH-RP15)

Альтернативы: Commit node_modules/dist; output в исходниках; перенос нативных сборок.

**Принято:** Versioned: исходники, docs, конфиги, lockfile, лицензии и разрешённые исходные ассеты; generated локальные node_modules/, dist/, coverage/, test-results/, playwright-report/, *.tsbuildinfo и временные caches исключаются из Git по назначению. Не хранить секреты и приватные диагностические данные. Pages публикует только проверенный dist на этапе 14/15; не включать .ai-core/docs/internal fixtures автоматически. Игровые сохранения принадлежат браузерному Storage, не файловой структуре репозитория.

Основания: TS-DT14/16/20; TS-RV08/10.

Проверка: 9 ignore/build review; 14/15 release artifact audit.

### 6.2.16. Migration & Scope Gate (ARCH-RP16)

Альтернативы: Преждевременно workspace; обещание бесшовной миграции; изменить TS-DT13 без согласия.

**Принято:** Повод для пересмотра: реальный второй consumer с независимой поставкой, отдельная сборка/версионирование, доказанный конфликт зависимостей либо измеримая необходимость package isolation. Сначала сравнить local file: и npm Workspaces, проверить transitive installs/exports/lock/CI/Node resolution, затем получить согласие и явно обновить TS-DT13. Публичные entrypoints и логические границы уменьшают объём миграции, но не гарантируют её бесплатность. Сейчас только документация.

Основания: TS-DT13; ARCH-PR18.

Проверка: 6.42 audit, 8/9/11 при появлении потребности; отдельное согласование.

## 6. Проектируемое дерево верхнего уровня

Обозначения: [F] Foundation 9; [D] будущие docs/agents 10; [P] по мере реализации 11; [C] CI/CD 14. Дерево не является списком файлов, которые нужно немедленно создать. Только README.md и docs/stages уже существуют; текущие изменения — этот документ.

```text
build-and-break/
├── engine/
│   ├── src/
│   │   └── index.ts                # [P] технический публичный API
│   ├── tests/                      # [P] технические проверки
│   ├── tsconfig.json               # [F] ES-only type context
│   └── AGENTS.md                   # [D] правила Engine
├── game/
│   ├── src/
│   │   └── index.ts                # [P] публичный Game API
│   ├── tests/                      # [P] domain/physics scenarios
│   ├── tsconfig.json               # [F] ES-only type context
│   └── AGENTS.md                   # [D]
├── apps/
│   └── client/
│       ├── src/
│       │   ├── app/                # [P] прикладные сценарии
│       │   ├── core/               # [P] инфраструктура
│       │   ├── match/              # [P] внешняя координация, границы 6.33
│       │   ├── presentation/       # [P] игровое представление
│       │   ├── assets/             # [P] импортируемые ресурсы
│       │   ├── config/             # [P] публичная конфигурация
│       │   ├── App.vue             # [P] корневой UI
│       │   └── main.ts             # [P] composition/bootstrap
│       ├── public/                 # [P] только при необходимости
│       ├── tests/                  # [P] клиентские проверки
│       ├── index.html              # [F/P] browser entry
│       ├── vite.config.ts          # [F] client Vite config
│       ├── tsconfig.app.json       # [F] DOM/SFC context
│       └── AGENTS.md               # [D]
├── docs/
│   ├── stages/                     # существует, история этапов
│   ├── project/                    # [D] общие правила
│   ├── engine/                     # [D] документация Engine
│   ├── game/                       # [D] документация Game
│   └── apps/client/                # [D] клиент
├── .ai-core/                       # [D] skills engine/game/client
├── .github/                        # [C] workflows, templates по необходимости
├── tests/
│   ├── architecture/               # [F/P] cross-module checks
│   └── e2e/                        # [P] browser scenarios
├── README.md                       # существует
├── AGENTS.md                       # [D]
├── CONTRIBUTING.md                 # [D]
├── package.json                    # [F] единственный manifest
├── package-lock.json               # [F] npm-generated
├── tsconfig.base.json              # [F] common strict flags
├── tsconfig.json                   # [F] editor solution candidate
├── tsconfig.node.json              # [F] Node tooling context
├── eslint.config.mjs               # [F] scoped rules
├── prettier.config.mjs             # [F] common formatting
├── .prettierignore                 # [F]
├── .editorconfig                   # [F]
├── .gitignore                      # [F]
├── vitest.config.ts                # [F] test projects
└── playwright.config.ts            # [F/P] browser tests
```

Test contexts с именами tsconfig.test.json по области вводятся при появлении тестов; отдельный worker config только при выборе Worker. Никаких пустых src dirs ради дерева на 6; точные минимальные bootstrap-файлы Foundation согласуются на 9, production на 11. Никаких engine/package.json, game/package.json, apps/client/package.json, вложенных lockfiles, npm workspaces, apps/server или apps/documentation.

## 7. Dependency inventory

Версии ниже — кандидаты из TS Review, не установленные и не проверенные заново внешние версии. Все перечисленные библиотеки установятся в root, но наличие в node_modules не разрешает импорт в любой модуль.

| Dependency | Version | Логический потребитель |
| --- | --- | --- |
| @dimforge/rapier3d-compat | 0.21.0 | Engine physics |
| bitecs | 0.4.0 | Engine ECS |
| gl-matrix | 3.4.4 | Engine math |
| three | 0.187.0 | Client renderer |
| vue | 3.5.47 | Client App |
| pinia | 4.1.0 | Client App stores |
| @vue/devtools-api | 8.2.1 | Обязательный peer Pinia, не прикладной API |
| reka-ui | 2.12.0 | Client shared UI |
| @lucide/vue | 1.88.0 | Client icons/UI |
| vue-i18n | 11.4.25 | Client localization |
| idb | 8.0.4 | Client storage |
| zod | 4.6.7 | Проверка внешних структур; разрешённые contexts 6.3/6.32 |
| trystero | 0.27.0 | Внешний network adapter, 7 |

Development inventory — TS Review §4, включая TS6.0.3, Node24/npm11 baseline, Vite8.4.1, vue-tsc, lint/format/test packages. Node/npm — инструменты окружения, не runtime dependencies. Не добавлять Vue Router, @vue/tsconfig, Docusaurus, Electron, Capacitor, workspaces tooling и дополнительные adapters автоматически.

## 8. Entrypoints and resolution

| Specifier | Target | Context |
| --- | --- | --- |
| @engine | engine/src/index.ts | Game; прочие разрешённые потребители по 6.3 |
| @game | game/src/index.ts | Client и внешние тестовые consumers по 6.3 |
| @/* | apps/client/src/* | Только Client |
| ./..., ../... | Файлы внутри своей области | Внутримодульные импорты |

TS paths задаются относительно конкретного config или явно абсолютного корня при генерации; Vite/Vitest используют одинаковые absolute target paths. Алиасы не npm exports, не native Node resolution и не гарантия границы. Не использовать wildcard на headless internals. Иллюстрация формы импорта (имена функций не утверждены):

```ts
// game/src/... — пример границы
import type { iExampleTechnicalContract } from '@engine';
// apps/client/src/... — пример границы
import type { iExampleGameContract } from '@game';
```

API symbols в примерах условные. Точные контракты 6.5/6.10. Не добавлять root barrel, экспортирующий Game вместе с Client. Импорт Engine/Game не должен создавать мир, запускать scheduler, подключаться к сети, загружать GPU/DOM или создавать глобальные изменяемые игровые ресурсы. Явная инициализация WASM допускается через будущий API. При необходимости отдельной entrypoint решение обосновывается потребителем.

## 9. Type contexts

| Config | lib / types | Scope | Проверка |
| --- | --- | --- | --- |
| tsconfig.base.json | Без ambient environment | Общие строгие flags | Наследование |
| engine/tsconfig.json | ES2022 / [] | engine/src | tsc -p |
| game/tsconfig.json | ES2022 / [] | game/src + импортированный Engine | tsc -p |
| apps/client/tsconfig.app.json | ES2022, DOM, DOM.Iterable / vite/client | Client TS/SFC + импортированный Game | vue-tsc -p |
| tsconfig.node.json | ES2022 / node | Vite/Vitest/Playwright configs, bundled tooling | tsc -p |
| tsconfig.test.json per area (optional) | environment-specific | tests, fixtures | tsc + Vitest |
| Worker config (deferred) | ES2022, WebWorker | только worker adapter | отдельная проверка |

Base strict flags из TS-DT07 не ослаблять при наследовании без решения. include определяет roots проверки, не ограничивает разрешение импортов. App DOM types могут влиять на импортированную Game при app typecheck; независимые headless проверки обязательны. Node-native scripts при появлении используют отдельный NodeNext context, не Bundler и не неподдерживаемые aliases. В 9 проверить проектные references с noEmit и editor discovery; не утверждать работоспособность заранее.

## 10. Build / installation / checks

Целевая последовательность (команды не запускались):

```sh
npm ci
npm run typecheck:engine
npm run typecheck:game
npm run typecheck:client
npm run typecheck:tools
npm run lint
npm run format:check
npm test
npm run build
npm run test:e2e
```

Root scripts запускают локальные tools; Vite явно указывает config apps/client/vite.config.ts. Root и outDir вычисляются из местоположения config, не из случайного cwd. Node tooling context включает config из client. dev/preview также используют тот же config; output root/dist. Client base определяется TS-DT14 и deployment verification, не hardcoded для всех окружений. Vite не заменяет tsc/vue-tsc. Не обещать прямой запуск source alias через node; Vitest resolves aliases в тестах и предоставляет Node environment. При будущей самостоятельной поставке Game определить её сборку отдельно.

## 11. Проверка соответствия

| Проверка | Критерий | Этап |
| --- | --- | --- |
| npm-model | Один private manifest/lock, один clean install | 9 |
| Isolation | Engine/Game typecheck без DOM/Node/Vue; запрещённые imports fail | 6.3 design, 9/12 |
| Runtime graph | Headless import и создание двух независимых экземпляров, no browser/network | 6.39 design, 11/13 |
| Alias consistency | TS/Vite/Vitest resolve одинаковые файлы; negative paths blocked | 9/12 |
| SFC gate | Намеренная ошибка template props/events вызывает failure | 9 |
| Build | Root dev/build/preview, base paths, WASM/asset load, dist only | 9/11/14/15 |
| Package inventory | Нет extra deps без решения; license/transitive audit | 9/15 |
| Layout audit | Каждый существенный path имеет владельца и purpose | 6.41/6.42 |

## 12. Риски

| ID | Риск | Приоритет | Связь | Проверка |
| --- | --- | --- | --- | --- |
| ARCH-RPR01 | Единый node_modules позволяет forbidden import | Критический | ARCH-PRR01, TS-DTR03 | 6.3/6.39/9/12 |
| ARCH-RPR02 | TS/Vite/Vitest alias drift | Высокий | TS-DT13 | 9/12 |
| ARCH-RPR03 | Headless types загрязнены DOM/Node через transitive declarations | Критический | TS-TDR04, TS-DTR03 | 9/12 |
| ARCH-RPR04 | include/noEmit references скрывают непроверенный код | Высокий | TS-DTR02 | 9/13 |
| ARCH-RPR05 | Публичный barrel загружает browser side effects | Критический | ARCH-PRR01/11 | 6.3/6.5/6.10/12 |
| ARCH-RPR06 | Неверный Vite root/base/outDir, потеря assets либо unsafe cleanup | Высокий | TS-DTR06 | 9/14 |
| ARCH-RPR07 | Копирование dependencies/платформ Blind расширяет MVP | Высокий | ARCH-PRR03 | 6.42/9 |
| ARCH-RPR08 | Tool/test helpers попадают в production graph | Высокий | TS-DTR07 | 6.3/6.39/12/15 |
| ARCH-RPR09 | Изменение npm-модели без согласования и проверки lock | Высокий | TS-DT13/20 | 8/9/11 |
| ARCH-RPR10 | dist содержит secrets, internal diagnostics или лишние ресурсы | Критический | TS-DTR07 | 9/12/15 |
| ARCH-RPR11 | Node-native tools пытаются использовать bundler-only aliases | Средний | TS-DT07/13 | 9 |
| ARCH-RPR12 | Отдельные npm-пакеты нужны позднее; стоимость миграции недооценена | Средний | ARCH-PR18 | 8/9/11 |

12 новых записей рисков, 4 критических, 6 высоких, 2 средних; все открыты. Не считать пересекающиеся failure modes уникальными дефектами. Не закрывать предыдущие риски по документации.

## 13. Итог

16 решений ARCH-RP01–ARCH-RP16; единый npm-проект подтверждён, TS-DT13 не меняется. Физическая организация Blind сохраняется максимально близко без лишних приложений и пакетов. Приняты новые внутренние source aliases, размещение Vite config и root dist, test topology и раздельные TS contexts; это проектные решения в рамках делегированного плана. Точное размещение renderer, матрица импортов и API уточняются позднее. Никаких install/build/test, создания конфигов или production-кода. Анализ основан на конкретных manifests/configs/docs и проверенных entrypoints, а не полном аудите всех файлов Blind. Следующий подэтап: 6.3 Module & Dependency Architecture.
