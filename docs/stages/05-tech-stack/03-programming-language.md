# 5.3 — Programming Language

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** решения приняты в согласованном пошаговом порядке; версия компилятора предварительная до проверки совместимости toolchain.
**Основания:** [Tech Stack Plan](00-tech-stack-plan.md), [Technical Requirements](01-technical-requirements.md), [Target Platform](02-target-platform.md), [Project Plan](../00-project-plan.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Выбрать основной язык, правила типизации, модульности и использования дополнительных языков для браузерной игры. Не выбирать ECS, физический движок, frontend-фреймворк, конкретный сборщик, runtime-валидатор, архитектуру или протокол. Не создавать конфигурации, зависимости или код.

## 2. Сравнение

| Вариант | Типизация | Web API | Инженерная сложность | Вывод |
| --- | --- | --- | --- | --- |
| JavaScript + JSDoc/checkJs | Возможна статическая проверка через инструменты | Нативные | Низкая | Допустимо для существующих зависимостей; менее удобное выражение сложных контрактов |
| TypeScript | Статическая, структурная, с выводом типов | Через обычный JS runtime | Низкая–средняя | Основной выбор |
| Rust + WASM | Статическая, ownership/borrowing | Через bindings | Повышенная | Кандидат для специализированных библиотек, не основной язык |
| C++ + WASM | Статическая, RAII и ручное управление ресурсами | Через bindings | Повышенная | Кандидат для специализированных библиотек, не основной язык |

TypeScript не обеспечивает ускорение игрового кода относительно эквивалентного JavaScript. WASM не гарантирует выигрыш без измерений: взаимодействие с JS, преобразование данных, загрузка, память, особенности браузера и реализация алгоритмов влияют на результат. Rust/C++ не исключены как языки реализации сторонних библиотек. Сравнение качественное, не benchmark.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-PL01 | Основной язык | TypeScript First |
| TS-PL02 | Runtime | Standard JavaScript Runtime |
| TS-PL03 | Версии | Stable TypeScript 7.0 Candidate & Compatibility Gate |
| TS-PL04 | Дополнительные языки | Optional WASM, No Mandatory Native Toolchain |
| TS-PL05 | Строгость | Strict Type Checking |
| TS-PL06 | Индексирование и optional | Explicit Absence |
| TS-PL07 | Небезопасные типы | Unknown-first Boundaries |
| TS-PL08 | Runtime-проверки | Validate External Data |
| TS-PL09 | Модули | ESM & Explicit Type Imports |
| TS-PL10 | Синтаксис | Prefer Erasable TypeScript |
| TS-PL11 | Среды | Environment-specific Type Contexts |
| TS-PL12 | Представление данных | Typed Domain Data & Explicit Semantics |
| TS-PL13 | Ошибки | Explicit Error Handling |
| TS-PL14 | Числа и память | Measured Numeric & Allocation Strategy |
| TS-PL15 | Проверка типов | Separate Type-check Gate |
| TS-PL16 | Зависимости и обновления | Typed Interop & Controlled Upgrades |

## 4. Решения

### 5.3.1. Primary Language (TS-PL01)

- A. JavaScript only.
- B. Rust-first WASM application.
- C. C++-first WASM application.
- D. TypeScript First.

**Принято:** D. Собственный Game Core, приложение, UI-логика, интеграции, тесты и инструменты проекта преимущественно пишутся на TypeScript. HTML, CSS, форматы ресурсов и конфигурационные языки остаются соответствующими своим задачам. Допустимы JS-конфигурации, если инструмент не поддерживает TS либо это документированное практическое ограничение.

Основание: предпочтение владельца, требования строгой типизации, нативная интеграция с JS-экосистемой, отсутствие необходимости разрабатывать дополнительный WASM-слой для каждой игровой системы. TypeScript не означает обязательную объектно-ориентированную модель, Vue или ECS.

### 5.3.2. Execution Runtime (TS-PL02)

- A. TypeScript-specific browser VM.
- B. WASM-only runtime.
- C. Runtime type reflection for all TS types.
- D. Standard JavaScript Runtime.

**Принято:** D. TypeScript преобразуется в JavaScript для исполнения в браузере. Type annotations и большинство типовых конструкций стираются. Runtime-поведение соответствует JavaScript и результату компиляции, а не статическим типам.

Не рассчитывать на автоматическую проверку контрактов или освобождение ресурсов при исчезновении TS-объекта. GC не заменяет освобождение ресурсов WASM, GPU, аудио, таймеров и обработчиков. Game не зависит от конкретного браузерного движка или Node API.

### 5.3.3. Compiler Version (TS-PL03)

- A. Pin an old version indefinitely.
- B. Always install latest prerelease.
- C. Choose compiler without considering tooling.
- D. Stable TypeScript 7.0 Candidate & Compatibility Gate.

**Принято:** D. На дату исследования стабильная ветка TypeScript 7.0, официальный релиз 22 июля 2026; 7.1 RC опубликован 4 декабря 2026 и не считается стабильным. Основной кандидат — стабильная 7.0.x, точный patch и совместимость проверить в 5.19 перед утверждением инструментов и в 9 перед установкой.

TypeScript 7 использует нативный компилятор на Go. Ускорение компилятора не означает ускорение игрового runtime. Официальный анонс указывает, что инструменты, которым нужен прежний программный API компилятора, могут требовать TypeScript 6.0 рядом с 7.0. Учитывать будущий framework type checker, ESLint-интеграцию, тесты и сборщик. Предпочесть единственную совместимую стабильную версию; временный fallback на 6.0 либо side-by-side — только при подтверждённой необходимости и с отдельной фиксацией причины. Не устанавливать RC/beta в MVP.

### 5.3.4. Additional Languages & WASM (TS-PL04)

- A. Prohibit WASM dependencies.
- B. Implement whole Game in Rust or C++.
- C. Require native toolchain from day one.
- D. Optional WASM, No Mandatory Native Toolchain.

**Принято:** D. Допускаются сторонние проверенные WASM-библиотеки (например физический движок, если будет выбран), с типизированным JS/TS API, управляемыми ресурсами и совместимостью с целевыми браузерами. Не писать собственные Rust/C++/WASM модули без измеренного bottleneck и отдельного согласования.

Выбор WASM не означает обязательное применение SharedArrayBuffer, threads, cross-origin isolation или собственных компиляторов Rust/C++. Проверять single-thread путь на GitHub Pages, загрузку бинарников, MIME, лицензию, API, размер и lifecycle. Выбор конкретных библиотек — 5.6/5.9.

### 5.3.5. Strictness (TS-PL05)

- A. Disable strict.
- B. Enable strict only in Game.
- C. Rely on linting instead of compiler checks.
- D. Strict Type Checking.

**Принято:** D. Явно использовать strict: true для собственного TS-кода. Включаемые им проверки, включая strictNullChecks, noImplicitAny и useUnknownInCatchVariables, не отключаются ради удобства без документированной причины. Не полагаться только на defaults конкретной версии.

Строгая типизация не доказывает корректность физики, игровых правил или данных. Типы должны отражать предметную область, а не маскировать ошибки широкими unions и assertions.

### 5.3.6. Absence & Index Access (TS-PL06)

- A. Assume array indexes exist.
- B. Treat missing and undefined as interchangeable everywhere.
- C. Add non-null assertions by default.
- D. Explicit Absence.

**Принято:** D. Использовать noUncheckedIndexedAccess и exactOptionalPropertyTypes. Учитывать отсутствие сущности, компонента, элемента массива и ключа. Отличать отсутствующее свойство от присутствующего со значением undefined там, где это имеет семантику.

Для горячих циклов допускаются проверенные инварианты с локальным обоснованием, но не глобальное отключение проверок. Особенности передачи и сохранения absent/null/undefined уточняются при проектировании форматов.

### 5.3.7. Unsafe Types (TS-PL07)

- A. any everywhere.
- B. Cast unknown data to desired type immediately.
- C. Ban all type assertions without exceptions.
- D. Unknown-first Boundaries.

**Принято:** D. Предпочитать unknown на непроверенной границе, narrowing и обоснованные assertions. Явный any допускается лишь в узкой интеграционной границе с документированной причиной, не как стандартный тип Game.

Не применять @ts-ignore, двойные assertions через unknown или non-null assertion для обхода реальных ошибок. Допустимы контролируемые @ts-expect-error в типовых тестах либо временных исключениях с объяснением. Точная lint-политика — 5.19.

### 5.3.8. Runtime Validation (TS-PL08)

- A. Trust static types for external JSON.
- B. Validate only network messages.
- C. Make Game aware of external source types.
- D. Validate External Data.

**Принято:** D. Внешние данные требуют проверки во время исполнения. Импорт Blueprint, сохранения, snapshot, сетевые сообщения и непроверенные данные библиотек не становятся корректными от type assertion.

Структурная проверка, семантическая проверка и проверка игровых инвариантов различаются. Game проверяет допустимость игровых операций без знания их источника. Выбор validator, форматов и границ — 5.16, 6, 7. Не вводить runtime validation library здесь.

### 5.3.9. Module Semantics (TS-PL09)

- A. Global scripts and namespaces.
- B. CommonJS-only browser source.
- C. Mix module systems arbitrarily.
- D. ESM & Explicit Type Imports.

**Принято:** D. Собственный runtime-код использует ECMAScript modules, import/export и import type/export type для чисто типовых зависимостей. Предпочесть verbatimModuleSyntax при подтверждении выбранного toolchain. Учитывать isolatedModules для инструментов, преобразующих файлы независимо; окончательные module/moduleResolution и форматы конфигураций — 5.19.

Не считать type-only imports разрешением нарушать архитектурные границы Game. Сторонние CJS-пакеты допускаются при корректной сборке. Не выбирать структуру пакетов здесь.

### 5.3.10. Language Subset (TS-PL10)

- A. Prefer runtime-emitting TS syntax everywhere.
- B. Restrict code to ES5.
- C. Require experimental decorators.
- D. Prefer Erasable TypeScript.

**Принято:** D. Предпочитать стандартные JS-конструкции плюс стираемые типы: type, interface, generics, unions, narrowing. Не использовать runtime enums, parameter properties, runtime namespaces или экспериментальные decorators без отдельного основания. Кандидат — erasableSyntaxOnly при совместимости сборки и библиотек.

Не запрещать классы, composition, функции, стандартные JS private fields и иные обоснованные конструкции. Выбор ООП, ECS и конкретных паттернов — не следствие выбора TypeScript.

### 5.3.11. Environment Contexts (TS-PL11)

- A. All browser and Node globals everywhere.
- B. DOM required inside Game.
- C. One configuration implies all environments identical.
- D. Environment-specific Type Contexts.

**Принято:** D. Различать типовые среды Game, browser application, возможных Workers, dev tooling и tests. Game не должен зависеть от DOM, сетевых браузерных API, визуального renderer или Node-specific globals. Ограничивать доступные типы соответствующим lib/types и проверкой зависимостей, где это практически возможно.

Точные tsconfig, project references и module targets определяются в 5.19/6/9. Отсутствие DOM-типов не является полной гарантией изоляции; её проверяют границы импортов и тесты. WASM-адаптер может потребовать соответствующие стандартные типы, не вводя DOM в Game.

### 5.3.12. Domain Data (TS-PL12)

- A. All objects unstructured.
- B. Complex generic framework for every field.
- C. Class instances as universal serialization format.
- D. Typed Domain Data & Explicit Semantics.

**Принято:** D. Использовать ясные типы для различимых состояний, действий, идентификаторов и результатов. Discriminated unions подходят для конечных наборов вариантов; branded IDs, readonly и generics — при реальной пользе. Не закреплять API или ECS-схему преждевременно.

Отличать runtime-объекты от переносимых данных. Не считать readonly глубокой runtime-неизменяемостью, а структурную типизацию — проверкой идентичности. Выбор форматов и схем — 5.16 и 6.

### 5.3.13. Error Handling (TS-PL13)

- A. Ignore exceptions.
- B. All failures throw indiscriminately.
- C. One universal result framework regardless of need.
- D. Explicit Error Handling.

**Принято:** D. Различать ожидаемый отказ игрового действия, внешнюю ошибку, ошибку инициализации и нарушение инварианта. Типизированные результаты подходят для ожидаемых исходов; exceptions допустимы для исключительных состояний и интеграций. Обрабатывать unknown в catch, не скрывать ошибку и не подменять отказ успехом.

Конкретная модель Result, события, ошибки Game и границы обработки — 6. Не вводить универсальную error-библиотеку без необходимости.

### 5.3.14. Numbers & Memory (TS-PL14)

- A. Assume TS is faster than JS.
- B. BigInt for all simulation numbers.
- C. Force typed arrays and object pooling everywhere.
- D. Measured Numeric & Allocation Strategy.

**Принято:** D. JavaScript number является IEEE 754 binary64, а не произвольным целым; учитывать NaN, Infinity, диапазон безопасных целых и преобразования. Не смешивать BigInt и number без явных правил. Форматы чисел физики зависят от движка; JS number не гарантирует равенство его внутренней точности.

Float32Array, Float64Array и иные typed arrays, переиспользование буферов и pooling применяются по измеренной необходимости. Не считать типовые аннотации способом избежать GC. Межплатформенная детерминированность не гарантируется выбором языка. Бюджеты и формат чисел — 5.8/5.9/5.16/5.21, сетевые требования — 7.

### 5.3.15. Type-checking Gate (TS-PL15)

- A. Transpilation alone proves correctness.
- B. Check types only before release.
- C. Require all type checks to run in the browser.
- D. Separate Type-check Gate.

**Принято:** D. Транспиляция/сборка и проверка типов — отдельные проверяемые операции. Успех сборки не означает успешный typecheck. Нужна обязательная проверка собственного кода, включая тесты и типизированные framework-файлы, если применимо. Ошибки typecheck блокируют принятие production-сборки.

Кандидат — tsc --noEmit или совместимый checker для выбранного toolchain. skipLibCheck допустим как осознанная настройка проверки зависимостей, но не средство скрыть ошибки собственного кода. Конкретные команды, CI и конфиги — 5.19/9/14.

### 5.3.16. Typed Interop & Upgrades (TS-PL16)

- A. Untyped dependencies are always acceptable.
- B. Ban every dependency without bundled types.
- C. Upgrade every package automatically without checks.
- D. Typed Interop & Controlled Upgrades.

**Принято:** D. Предпочитать зависимости со встроенными корректными типами либо поддерживаемыми декларациями. При необходимости — узкий локальный typed adapter, проверяемый runtime-контракт и тесты. Не добавлять фиктивные declarations для подавления ошибок.

TypeScript распространяется под Apache-2.0. Лицензии конкретных runtime-зависимостей и транзитивных пакетов проверяются отдельно; выбор компилятора не утверждает лицензию игры. Версию компилятора и toolchain зафиксировать воспроизводимо в этапе 9 после проверки совместимости, обновлять контролируемо. Не выбирать версии иных библиотек здесь.

## 5. Предварительная политика конфигурации

Это требования к будущей конфигурации, не готовый tsconfig и не результат запуска компилятора.

| Опция / правило | Направление |
| --- | --- |
| strict | true |
| noUncheckedIndexedAccess | true |
| exactOptionalPropertyTypes | true |
| useUnknownInCatchVariables | true (включается strict) |
| noImplicitAny / strictNullChecks | true (включаются strict) |
| verbatimModuleSyntax | предпочтительно true, проверить toolchain |
| isolatedModules | проверить необходимость и совместимость |
| erasableSyntaxOnly | предпочтительно true, проверить toolchain |
| noEmit | для отдельной проверки типов, если применимо |
| module / moduleResolution / target / lib / types | уточнить по средам и сборщику в 5.19 |

Не фиксировать ES target по номеру последнего TypeScript: поддержка браузерами и возможность трансформации синтаксиса отличаются от наличия runtime Web API. Не вводить обязательные polyfills без исследования.

## 6. Источники

Проверка 2026-12-06; документальные сведения, не результаты тестов проекта.

| ID | Источник | Назначение |
| --- | --- | --- |
| L01 | [TypeScript Handbook: Basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html) | Стирание типов и runtime |
| L02 | [TypeScript 7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) | Стабильный релиз, нативный компилятор, совместимость API |
| L03 | [TypeScript 7.1 RC](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/) | Статус prerelease на дату проверки |
| L04 | [TypeScript download](https://www.typescriptlang.org/download/) | Стабильная ветка |
| L05 | [TypeScript repository](https://github.com/microsoft/TypeScript) | Лицензия Apache-2.0, официальный репозиторий |
| L06 | [strict](https://www.typescriptlang.org/tsconfig/strict.html) | Строгий режим |
| L07 | [noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/noUncheckedIndexedAccess.html) | Потенциально отсутствующие элементы |
| L08 | [exactOptionalPropertyTypes](https://www.typescriptlang.org/tsconfig/exactOptionalPropertyTypes.html) | Семантика optional |
| L09 | [verbatimModuleSyntax](https://www.typescriptlang.org/tsconfig/verbatimModuleSyntax.html) | ESM и type imports |
| L10 | [TSConfig reference](https://www.typescriptlang.org/tsconfig/) | Остальные настройки, erasableSyntaxOnly |
| L11 | [Choosing compiler options](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html) | Различие типовых сред и модульных конфигураций |
| L12 | [MDN WebAssembly concepts](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts) | WASM дополняет JavaScript |
| L13 | [MDN WASM JS API](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Using_the_JavaScript_API) | Интеграция, модули и память |

## 7. Риски

| ID | Риск | Приоритет | Где проверять |
| --- | --- | --- | --- |
| TS-PLR01 | Новый API компилятора TS7 несовместим с частью toolchain | Высокий | 5.10, 5.19, 9 |
| TS-PLR02 | TS-типизация ошибочно принимается за runtime validation | Высокий | 5.16, 6, 7, 13 |
| TS-PLR03 | DOM/Node или framework зависимости проникают в Game | Высокий | 6, 9, 12 |
| TS-PLR04 | GC, WASM interop и аллокации в горячих циклах | Высокий | 5.6, 5.9, 5.21, 11 |
| TS-PLR05 | Неточность, NaN, разные результаты вычислений | Высокий | 5.8, 5.9, 7, 13 |
| TS-PLR06 | Избыточная сложность типов и обход строгих проверок | Средний | 6, 12 |
| TS-PLR07 | Некорректные declarations сторонних библиотек | Средний | 5.5–5.20, 9 |
| TS-PLR08 | Версия компилятора меняется до установки | Средний | 5.19, 5.22, 9 |

Все риски открыты. Версия 7.0.x — кандидат, а не установленная зависимость. В этом подэтапе не проверялись фактическая совместимость компилятора с ещё не выбранным frontend/framework checker, ESLint или сборщиком; практические тесты не проводились.

## 8. Итог

16 решений TS-PL01–TS-PL16. TypeScript — основной язык; JavaScript runtime, ESM, строгие типы, runtime validation внешних данных и возможность использования специализированных WASM-зависимостей. Стабильная ветка 7.0.x предварительно рекомендована с проверкой совместимости; точный patch и конфигурация отложены. Правила синтаксиса и типизации, политика обновлений и оценка рисков определены самостоятельно в рамках подэтапа.

Исходный код, конфигурации и зависимости не изменялись. Game Core сохраняет независимость от UI и сети. Архитектура, физический движок и frontend-фреймворк не выбраны.

Этап 5: 3/22 (13,64%), 50 решений суммарно, 4 документа с планом. Следующий подэтап — 5.4 Game Engine Strategy, после сообщения «Дальше».
