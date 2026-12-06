# 5.9 — Simulation Technologies

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** технологическое направление принято; частоты, подшаги и параметры перегрузки — кандидатные до практических измерений.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Language](03-programming-language.md), [Engine Strategy](04-game-engine-strategy.md), [Rendering](05-rendering-engine.md), [Physics](06-physics-engine.md), [ECS](07-ecs-and-game-core-libraries.md), [Mathematics](08-mathematics.md), [GDD Physics](../02-game-design/06-physics-system.md), [Construction](../02-game-design/04-construction-system.md), [MVP](../02-game-design/17-mvp.md), [UX Review](../04-ui-ux/18-ui-ux-review.md).

## 1. Цель и границы

Выбрать средства продвижения игрового времени, управления physics step, планирования исполнения и опционального вынесения вычислений. Сохранить независимость Game от UI, Three.js, сети, браузерных часов и конкретного execution context. Solo не требует сети. Game знает участников, действия и состояние, может хранить предыдущие состояния. Не утверждать окончательный API, структуру систем, порядок всех вычислений, сетевой протокол, параметры баланса, многопоточную архитектуру или измеренные бюджеты. Не добавлять код и зависимости.

## 2. Сравнение стратегий

| Вариант | Преимущество | Ограничение | Решение |
| --- | --- | --- | --- |
| Variable timestep tied to render | Простота | Зависимость физики от frame delta и нестабильность больших шагов | Отклонён |
| Fixed setInterval as only game clock | Отдельная частота | Таймеры не гарантируют точный интервал; фон и long tasks | Не как единственный источник |
| Fixed-step accumulator, single execution context | Управляемые шаги, простой тестовый путь | Main thread может блокироваться | Основной начальный подход |
| Whole Game in Dedicated Worker | Потенциальная отзывчивость UI | Обмен данными, задержка, lifecycle, WASM init | Кандидат по результатам измерений |
| Parallel ECS/physics jobs, shared memory | Возможная пропускная способность | Изоляция, сложность, синхронизация, Pages constraints | Не требуется MVP |

Сравнение качественное. Не доказано, что Worker быстрее main thread. Не добавлять сторонний game loop или scheduler package без необходимости.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-ST01 | Execution Strategy | Independent Fixed-step Game |
| TS-ST02 | Time Domains | Separate wall, simulation and presentation time |
| TS-ST03 | Tick Rate | 60 Hz initial candidate |
| TS-ST04 | Clock Representation | Integer tick index and explicit duration |
| TS-ST05 | Frame Scheduling | requestAnimationFrame for presentation |
| TS-ST06 | Accumulator | Fixed-step accumulator |
| TS-ST07 | Overload Policy | Bounded catch-up and explicit overload |
| TS-ST08 | Rapier Step | Explicit World.step with fixed dt |
| TS-ST09 | Substeps and Iterations | Distinct game ticks, physics substeps and solver iterations |
| TS-ST10 | System Execution | Explicit sequential scheduling |
| TS-ST11 | Action Timing | Controlled application at simulation boundaries |
| TS-ST12 | Structural Mutations | Safe mutation and coherent tick boundaries |
| TS-ST13 | Presentation Interpolation | Interpolate between coherent presentation states |
| TS-ST14 | Execution Context | Single-thread first, whole-Game Worker candidate |
| TS-ST15 | Worker Transport | Message passing with owned transferable buffers |
| TS-ST16 | Shared Memory | No mandatory shared memory or WASM threads |
| TS-ST17 | Lifecycle and Background | Explicit pause, suspend and resume policies |
| TS-ST18 | State and History | Coherent checkpoints and controlled recovery |
| TS-ST19 | Determinism | Determinism-aware, no premature network model |
| TS-ST20 | Measurement and Failure | Measured step budgets and feasibility gates |

## 4. Решения

### 5.9.1. Execution Strategy (TS-ST01)

- A. Variable frame step.
- B. Engine-owned loop.
- C. Mandatory parallel scheduler.
- D. Independent Fixed-step Game.

**Принято:** D. Game выполняет контролируемые дискретные шаги; внешняя среда планирует вызовы. Возможность headless выполнения без DOM, canvas, браузерных таймеров, UI, Worker и сети обязательна. Время продвижения определяется Game, не временем прибытия сообщения. Не выбирать структуру классов и контракты API в 5.9.

### 5.9.2. Time Domains (TS-ST02)

- A. Use Date.now for physics.
- B. Use render delta as game time.
- C. One global clock for all contexts.
- D. Separate wall, simulation and presentation time.

**Принято:** D. Различать внешнее монотонное измерение elapsed time, игровое время и время представления. performance.now() в браузерной интеграции; Date.now() только для календарных меток, не для elapsed simulation. Внутри Game — управляемое время, не прямой доступ к browser clocks. Разные timeOrigin main/worker не сравнивать без преобразования; точность таймера ограничена браузером.

### 5.9.3. Tick Rate (TS-ST03)

- A. Variable delta per frame.
- B. Require 120 Hz everywhere.
- C. Tie tick rate to GPU preset.
- D. 60 Hz initial candidate.

**Принято:** D. Кандидат 60 Hz, fixed dt=1/60 s (16.666… ms), не подтверждённый бюджет и не окончательная настройка. Сравнить 30, 60, 120 Hz на одинаковых сценариях, включая структурные нагрузки, приводы, коллизии и отзывчивость. Параметры сессии согласованы и не меняются произвольно под FPS. Если tick rate изменяется в будущем, проверить семантику таймеров и снимков.

### 5.9.4. Clock Representation (TS-ST04)

- A. Increment milliseconds as integers.
- B. Use accumulated floats as sole identity.
- C. Use rendered frames as tick ID.
- D. Integer tick index and explicit duration.

**Принято:** D. Предпочитать целочисленный индекс завершённого шага и фиксированную длительность шага в секундах. При фиксированной частоте elapsed simulation time выводим из числа шагов и длительности, а не округления каждого шага до 16 ms. Проверять safe integer, значения и совместимость конфигурации при restore. Семантика tick 0, epoch/generation и типы — 6. Не вводить BigInt без потребности.

### 5.9.5. Frame Scheduling (TS-ST05)

- A. setInterval(16) guarantees 60 Hz.
- B. Run render from every physics call.
- C. Require a busy loop.
- D. requestAnimationFrame for presentation.

**Принято:** D. Использовать requestAnimationFrame во внешнем браузерном представлении. Частота callback зависит от дисплея и нагрузки, фоновые вкладки могут его останавливать. Начальный single-thread вариант может на каждом callback планировать несколько/ноль фиксированных шагов через accumulator; это не переменный dt и не зависимость Game от rAF. Для Worker-режима внешний планировщик другой, Game тот же. Не считать таймеры браузера real-time scheduler.

### 5.9.6. Accumulator (TS-ST06)

- A. Discard fractional elapsed time each frame.
- B. Use variable residual physics step.
- C. Always run exactly one tick per frame.
- D. Fixed-step accumulator.

**Принято:** D. Внешний планировщик накапливает допустимое прошедшее время; пока accumulator >= dt и не исчерпан лимит, выполняет целый шаг и вычитает dt. Остаток сохраняется для следующего вызова. При pause/restore/смене поколения переинициализировать внешний clock и остаток по согласованной политике. Не применять остаток как произвольный физический dt. Конкретная реализация — 6/11.

### 5.9.7. Overload Policy (TS-ST07)

- A. Unlimited catch-up.
- B. Silently drop simulated ticks and events.
- C. Increase dt automatically under load.
- D. Bounded catch-up and explicit overload.

**Принято:** D. Ограничивать число шагов и объём вычислений за callback, избегать spiral of death. Кандидат для foreground prototype: максимум 4 game ticks за callback при 60 Hz, clamp входного wall delta до 100 ms; это не окончательные параметры и не универсальное решение при 30/120 Hz. Если backlog остаётся, явно учитывать его и сообщать о перегрузке. Не перескакивать индексы Game или выдавать необработанные действия за выполненные. Для solo допустима согласованная потеря привязки к wall time с замедлением/отбрасыванием только внешнего долга; для общего мира политика определяется в 6/7. Не менять dt под графический preset.

### 5.9.8. Rapier Step (TS-ST08)

- A. Step physics from Three.js.
- B. Set timestep to frame delta.
- C. Run solver independently of Game.
- D. Explicit World.step with fixed dt.

**Принято:** D. Rapier World.step() и timestep — средства управления solver. Устанавливать timestep в секундах согласно выбранному физическому подшагу. Game определяет момент воздействия, чтения результатов и применения игровых последствий. Не делать вложенный неконтролируемый цикл physics. Сверить конкретные API с 0.21.0 при установке.

### 5.9.9. Substeps and Iterations (TS-ST09)

- A. Treat solver iterations as game ticks.
- B. Use CCD substeps as all global substeps.
- C. Increase everything to maximum.
- D. Distinct game ticks, physics substeps and solver iterations.

**Принято:** D. Различать игровой tick, явный физический substep (dt/N), внутренние итерации solver и maxCcdSubsteps для CCD. Начать с N=1; исследовать N=2/4 и настройки solver на реальных механизмах при сохранении общего времени tick. События, приводы, импульсы и непрерывные силы не удваивать при substepping; определить частоту пересчёта по механике. Не считать увеличение CCD-подшагов эквивалентом глобального 120 Hz. Настройки и лимиты подтвердить измерениями.

### 5.9.10. System Execution (TS-ST10)

- A. Unspecified order.
- B. Every system on a separate thread.
- C. Depend on bitECS query iteration order.
- D. Explicit sequential scheduling.

**Принято:** D. Начальная стратегия — последовательное выполнение предметных систем, с явно определёнными зависимостями, стадиями чтения/записи и существенным порядком. bitECS 0.4 не предоставляет встроенный multithreading API; собственный scheduler минимален, не универсальный job system. Иллюстративные области: действия, управляющие сигналы/энергия, воздействия, physics, контакты/нагрузки, изменения структуры, результаты. Это не окончательный порядок и не утверждение, что все области выполняются ровно один раз за tick; уточнить зависимости и частоты в 6.

### 5.9.11. Action Timing (TS-ST11)

- A. Mutate world immediately from callbacks.
- B. Repeat all inputs at every render frame.
- C. Use network arrival time as gameplay rule.
- D. Controlled application at simulation boundaries.

**Принято:** D. Различать непрерывные намерения и дискретные действия; Game принимает действия известных участников без сведений о способе доставки. Проверять актуальность, полномочия и допустимость; обработка происходит в согласованных границах симуляции. Удержание и одноразовые операции не должны теряться или дублироваться при нуле/нескольких шагах за кадр. Время/порядок действий, буферы, лимиты и результаты — 6; сетевые delivery policies — 7.

### 5.9.12. Structural Mutations (TS-ST12)

- A. Remove bodies while solver is executing.
- B. Change topology only when paused.
- C. Reset physics state on every edit.
- D. Safe mutation and coherent tick boundaries.

**Принято:** D. Обновление графа, коллайдеров, тел, joints и ECS выполнять в безопасных стадиях, не модифицировать solver в неподдерживаемом callback. Учитывать GD-P09–P11: агрегация, нагрузки, merge/split, физическая непрерывность и индивидуальные данные. Целостное завершённое состояние публиковать после необходимых изменений. Конкретный порядок, обработка частичной ошибки и транзакционность — 6/11.

### 5.9.13. Presentation Interpolation (TS-ST13)

- A. Render only latest tick with no smoothing.
- B. Interpolate authoritative simulation.
- C. Extrapolate indefinitely.
- D. Interpolate between coherent presentation states.

**Принято:** D. Внешний renderer получает доступные согласованные состояния. Для непрерывных поз — lerp позиции, shortest-path slerp ориентации (5.8). При обычном accumulator alpha=accumulator/dt, если остаток меньше dt; при backlog не использовать alpha>1, выбрать явно обработанную политику. Интерполяция двух завершённых состояний добавляет примерно один tick задержки относительно текущего ideal wall-time; не выдавать её за предсказание. При spawn/despawn, restore, teleport и split исключать смешивание несопоставимых данных. Game не меняется от interpolation; точные presentation buffers и UI cadence — 6.

### 5.9.14. Execution Context (TS-ST14)

- A. Mandatory Worker from first iteration.
- B. Game must run on main forever.
- C. Split ECS and Rapier across separate workers.
- D. Single-thread first, whole-Game Worker candidate.

**Принято:** D. Первый рабочий путь — один execution context, синхронные контролируемые шаги, main thread для начальной интеграции. Если измерения выявят блокировки/неотзывчивость, кандидат — Dedicated Worker, владеющий целым Game, включая ECS, Rapier и историю. Не разносить тесно связанные solver/graph systems по потокам без доказанной пользы. Game не импортирует Worker API; внешний host обслуживает запуск, команды и представление. Сохранить возможность headless прямого вызова. Worker может улучшить отзывчивость, но не гарантирует скорость solver; измерять стоимость обмена и задержку.

### 5.9.15. Worker Transport (TS-ST15)

- A. Share mutable JS object references.
- B. Send full world every render frame.
- C. Transfer authoritative ECS buffers without ownership rules.
- D. Message passing with owned transferable buffers.

**Принято:** D. Если Worker выбран, использовать postMessage/structured clone для компактных данных и transferable ArrayBuffer для больших выделенных буферов, когда это оправдано. Transfer передаёт владение и отсоединяет буфер на стороне отправителя; typed array переносится через underlying buffer. Не передавать живые Rapier objects, Game instance, callbacks, ECS store или текущую WASM memory как будто обычные DTO. Кандидаты — отдельные presentation buffers, double/triple buffering, bounded queues, поколения/ticks и backpressure. Не делать полный Game snapshot на каждый кадр по умолчанию. Worker protocol внутренний, не сетевой протокол, контракты — 6.

### 5.9.16. Shared Memory (TS-ST16)

- A. Require SharedArrayBuffer for startup.
- B. Assume arbitrary Pages headers.
- C. Mandatory WASM threads.
- D. No mandatory shared memory or WASM threads.

**Принято:** D. Сохранить 5.2: полноценный путь без cross-origin isolation, SharedArrayBuffer и WASM threads. Dedicated Worker с сообщениями не требует общей памяти. SharedArrayBuffer/Atomics/parallel WASM допустимы только после замеров, проверки браузеров, фактических headers GitHub Pages и отдельного согласования. Не использовать busy wait на main thread. OffscreenCanvas — необязательный кандидат графической оптимизации, не требование к Game.

### 5.9.17. Lifecycle and Background (TS-ST17)

- A. Guarantee full speed in hidden tabs.
- B. Pause every participant because local UI opened.
- C. Process entire sleep backlog on resume.
- D. Explicit pause, suspend and resume policies.

**Принято:** D. Внешний host отслеживает visibility/focus, freeze/sleep, stop и ошибки таймеров/worker. Браузер может throttle timers, приостановить rAF и Worker; worker не гарантирует фоновый real-time. При возврате не делать многоминутный catch-up, обновить clock и применить согласованную политику. Локальное меню не равнозначно остановке общего мира. Solo pause, interruption, multiplayer lifecycle и восстановление согласовать в 6/7; не внедрять их в Game как DOM/сетевые зависимости.

### 5.9.18. State and History (TS-ST18)

- A. Snapshot at arbitrary mid-step.
- B. Keep every snapshot forever.
- C. Worker/presentation state equals Game state.
- D. Coherent checkpoints and controlled recovery.

**Принято:** D. Снимок Game должен включать необходимое предметное и физическое состояние, логическое время, параметры симуляции и необходимые для продолжения данные. Предпочитать согласованные границы завершённого tick, не снимки посредине solver step. Восстановление проверяет целостность, актуализирует runtime handles, результаты, внешние presentation states и clock; не повторяет устаревшие эффекты. История собственная и ограниченная по политике, не зависит от транспорта. Частота, глубина, формат, совместимость и pending actions — 5.16/6. Не обещать полный rollback только через Rapier.takeSnapshot().

### 5.9.19. Determinism (TS-ST19)

- A. Fixed timestep guarantees bitwise replay.
- B. Always require lockstep.
- C. Use uncontrolled Math.random for critical replay.
- D. Determinism-aware, no premature network model.

**Принято:** D. Фиксированный шаг, одинаковый порядок операций и согласованные параметры полезны для повторяемости, но не гарантируют межплатформенную идентичность. Документация Rapier указывает на одинаковые исходные условия и порядок создания/удаления, а также различия transcendental Math; учитывать отдельно выбранный пакет и deterministic-варианты из 5.6. RNG, seed/state, сравнение/хеширование и требования воспроизведения определить по 6/7; никакой сетевой модели на этом этапе. Не менять физический пакет автоматически.

### 5.9.20. Measurement and Failure (TS-ST20)

- A. Use average FPS only.
- B. Guarantee 60 Hz on all devices.
- C. Silently skip mandatory systems under load.
- D. Measured step budgets and feasibility gates.

**Принято:** D. Измерять game tick, physics step, systems, graph mutations, snapshot, очередь, presentation latency, p50/p95/p99 frame/tick time, backlog, GC и ресурсы. Rapier API предоставляет profiling/timing methods; проверить наличие и стоимость в pinned package. Кандидатный total frame budget 16.67 ms при 60 FPS не является бюджетом только Game; оставить время для рендера/UI и передачи. Проверять 30/60/120 Hz, substeps 1/2/4, main/worker при необходимости, реальные машины, нагрузки, split, поля, restore, фон и повторные запуски. Не менять правила или пропускать обязательные системы ради FPS. Численные бюджеты — 5.21/8; практическая проверка — 11/13. При блокирующем результате пересмотреть технологию или согласовать изменение требований.

## 5. Кандидатные параметры

| Параметр | Начальный кандидат | Альтернативы / статус |
| --- | --- | --- |
| Game tick | 60 Hz | 30/120 Hz для сравнения |
| Game dt | 1/60 s | 1/30, 1/120 s |
| Явные physics substeps | 1 | 2/4 при необходимости; dt/N |
| Solver iterations / CCD | Начальные настройки выбранной версии, затем измерения | Не утверждены |
| Catch-up cap | 4 game ticks/callback при 60 Hz | Только стартовый foreground профиль |
| Wall-delta clamp | 100 ms | Проверить перегрузку и resume |
| Rendering | rAF, независимая частота | Не фиксировать FPS к tick |
| Execution | Main-thread first | Whole-Game Dedicated Worker по измерениям |
| Shared memory | Не требуется | Только после пересогласования и проверки |

Числа — гипотезы для прототипов, не SLA и не окончательные требования. При 60 Hz 4 тика представляют 66.67 ms игрового времени, не 66.67 ms CPU work. При ограничении catch-up внешний долг может оставаться; нельзя просто увеличивать dt, пропускать обязательные события или silently drop Game ticks. Отдельно фиксировать пропущенный wall time. Не переносить solo policy на общий мир без сетевого решения.

## 6. Концептуальный поток (не утверждённая архитектура)

Внешний host: clock → накопитель elapsed time → ограниченное число вызовов фиксированного шага Game → согласованные данные представления → interpolation → renderer. В Game: предметные системы, bitECS, Rapier и состояние. Внешние UI и сетевое взаимодействие могут пользоваться публичными возможностями Game, но не определяют её внутренний цикл. При Worker-варианте host может выполнять обмен сообщениями с целым Game; не требуется менять игровые правила. Не вводить названия методов, классов, модулей или message schema.

Пример при 60 Hz: первый внешний callback через 8 ms — 0 шагов, следующий через 12 ms — 1 шаг и остаток ~3.33 ms, следующий через 35 ms — 2 шага и остаток ~5 ms. Предполагается отсутствие caps и перегрузки. Это арифметическая иллюстрация, не исполненный benchmark.

## 7. Матрица будущих проверок

| Сценарий | Проверяемый критерий |
| --- | --- |
| Headless steps | Game работает без браузерных часов, renderer, UI и сети |
| Clock & accumulator | Разные frame intervals, 0/несколько шагов, отсутствие потери дробного остатка |
| Tick rates | 30/60/120 Hz; механика, энергия, контакты, нагрузка и затраты |
| Substeps | N=1/2/4, корректная сумма времени, отсутствие двойного импульса |
| Overload | Ограниченный catch-up, backlog telemetry, отсутствие skipped Game ticks |
| Actions | Held input и one-shot, 0/несколько шагов, понятный результат |
| Topology | Безопасное изменение графов и тела, непрерывность merge/split |
| Presentation | Interpolation, низкий/high refresh, discontinuities, restore |
| Worker candidate | Startup, exchange/transfer, stale messages, queue, errors, shutdown |
| Isolation | Две независимые Game, без shared mutable stores |
| Lifecycle | Hidden tab, focus loss, sleep/resume, stop/dispose, общий мир не останавливается от локального UI |
| Snapshot | Состояние после завершённого шага, восстановление времени и последующее исполнение |
| Performance | Step/frame percentiles, backlog, CPU, allocation, memory, latency, real devices |

Ни один сценарий не выполнен. Подтверждение на этапах 11/13 по согласованному Roadmap, бюджеты 5.21. При необходимости разделить сравнение physics frequency, game frequency и solver parameters без смешения причин.

## 8. Источники

Проверены 2026-12-06. Документальное исследование, не тестирование pinned packages.

| ID | Источник | Основание |
| --- | --- | --- |
| S01 | [Rapier World API](https://rapier.rs/javascript3d/classes/World.html) | World.step, timestep, snapshot, profiling |
| S02 | [Rapier IntegrationParameters](https://rapier.rs/javascript3d/classes/IntegrationParameters.html) | dt, solver iterations, CCD substeps |
| S03 | [Rapier integration parameters guide](https://rapier.rs/docs/user_guides/javascript/integration_parameters/) | Отличие внутренних параметров solver и CCD |
| S04 | [Rapier determinism](https://rapier.rs/docs/user_guides/javascript/determinism/) | Условия повторяемости, порядок и transcendental functions; сверять с вариантом пакета 5.6 |
| S05 | [bitECS multithreading](https://bitecs.dev/docs/multithreading) | Нет встроенного multithreading API |
| S06 | [bitECS world](https://bitecs.dev/docs/world) | Миры и независимое хранение |
| S07 | [MDN performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) | Монотонное измерение времени, timeOrigin и точность |
| S08 | [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) | Refresh cadence, background pause |
| S09 | [MDN setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout) | Задержки и ограничения таймеров |
| S10 | [MDN Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) | Ограничения фона |
| S11 | [MDN Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) | Изолированный контекст и сообщения |
| S12 | [MDN Worker.postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Worker/postMessage) | Очередь сообщений, transfer list |
| S13 | [MDN Transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects) | Передача владения ArrayBuffer и detachment |
| S14 | [MDN crossOriginIsolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated) | Условия SharedArrayBuffer |
| S15 | [MDN OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) | Опциональный worker rendering |

## 9. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-STR01 | Длительность tick и physics не укладывается в реальный бюджет | Критический | 5.21, 8, 11, 13 |
| TS-STR02 | Spiral of death, перегрузка и потеря wall-time | Высокий | 6, 7, 11, 13 |
| TS-STR03 | Неправильное применение действий/сил при нескольких подшагах | Критический | 6, 11, 13 |
| TS-STR04 | Неверный порядок систем и перестроения физики | Критический | 6, 11 |
| TS-STR05 | Снимок/restore не сохраняют достаточное время и состояние | Критический | 5.16, 6, 7, 11 |
| TS-STR06 | Interpolation через несопоставимые состояния | Высокий | 6, 11 |
| TS-STR07 | Worker exchange/allocations ухудшают latency или throughput | Высокий | 5.21, 6, 11 |
| TS-STR08 | Stale messages, detached buffers, unbounded queues | Высокий | 6, 11, 13 |
| TS-STR09 | Background throttling, sleep и невозможность реального времени | Высокий | 6, 7, 11, 13 |
| TS-STR10 | Ошибочная зависимость от SAB/COOP/COEP | Высокий | 5.21, 9 |
| TS-STR11 | Необоснованная гарантия детерминизма | Высокий | 6, 7, 13 |
| TS-STR12 | Избыточный scheduler/parallel abstractions | Средний | 6, 12 |

Все риски открыты. Не заменяют риски physics/ECS/math. Критические сценарии требуют ранних разрешённых прототипов.

## 10. Итог

20 решений TS-ST01–TS-ST20. Fixed Timestep, accumulator, внешний performance.now/rAF, явное Rapier stepping, собственное последовательное исполнение систем, интерполяция, main-thread first и Whole-Game Dedicated Worker как кандидат по замерам; без обязательных SAB/WASM threads. 60 Hz, 1 substep, cap 4 и clamp 100 ms — самостоятельно предложенные стартовые параметры, не проверенные ограничения. Сетевую модель и окончательную архитектуру не утверждать. Исходный код, зависимости, CI/CD и инфраструктура не изменены. Практические проверки не проводились.

Этап 5: 9/22 (40,91%), 168 решений суммарно, 10 документов с планом. Следующий подэтап — 5.10 Frontend Framework после сообщения «Дальше».
