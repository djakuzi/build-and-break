# 5.13 — Input Technologies

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** технологическое направление принято; реальные browser/device tests ожидают реализации.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Mathematics](08-mathematics.md), [Simulation](09-simulation-technologies.md), [Frontend](10-frontend-framework.md), [UI](11-ui-and-styling.md), [State](12-state-management.md), [Input & Camera](../04-ui-ux/05-input-and-camera.md), [UX Review](../04-ui-ux/18-ui-ux-review.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Выбрать браузерные технологии и способ интерпретации ввода, сохраняя UX-IC01–IC16. Клавиатура и мышь desktop web, переназначение, контексты, камеры и controlled capture. Game знает участников и предметные действия, но не устройства, DOM, камеру представления, UI или источник данных. Не утверждать точный API, порядок всех контекстов, окончательные bindings, camera parameters, persistence schema, сетевую доставку или численные бюджеты. Не расширять MVP и не устанавливать зависимости.

## 2. Сравнение

| Подход | Плюсы | Ограничения | Решение |
| --- | --- | --- | --- |
| Native Web API + custom mapping | Нет дополнительного runtime пакета; полный контроль контекста | Собственные правила, focus/lock и тесты | Выбран |
| Generic input library | Может упростить key state/hotkeys | Проверять scope, key semantics, lifecycle; не решает правила Game | Не требуется |
| Three.js controls as sole input | Готовый visual camera controller | Не охватывает все контексты и предметные действия | Не выбран |
| DOM events in Game | Прямая связь с устройством | Нарушает независимость и fixed-step model | Отклонён |

Сравнение качественное. Native API не гарантируют одинаковое поведение устройств, поддержку raw input или перехват системных сочетаний. Three.js controls могут быть локальным вспомогательным средством при доказанной пользе. Не выбирать сторонний input/shortcut package заранее.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-IN01 | Input Technology | Native browser APIs and custom mapping |
| TS-IN02 | Device Scope | Desktop keyboard and mouse |
| TS-IN03 | Keyboard Identity | Physical code plus layout-aware labels |
| TS-IN04 | Action State | Held, edge and delta semantics |
| TS-IN05 | Mouse Buttons and Wheel | Context-aware mouse and wheel input |
| TS-IN06 | Pointer Lock | Explicit capture lifecycle |
| TS-IN07 | Relative Look | Accumulated relative motion and optional raw input |
| TS-IN08 | Action Mapping | Typed context-aware action mapping |
| TS-IN09 | Context Resolution | Explicit context priority and consumption |
| TS-IN10 | Focus and Text Entry | Focus-aware capture and native text handling |
| TS-IN11 | Input Reset | Neutralize local intentions on interruption |
| TS-IN12 | Simulation Sampling | Independent capture with controlled tick consumption |
| TS-IN13 | Bindings and Conflicts | Configurable contextual bindings |
| TS-IN14 | Character and Vehicles | Game-validated character and machine intentions |
| TS-IN15 | Camera Technology | Custom contextual camera controllers |
| TS-IN16 | Sensitivity and Accessibility | Configurable look and camera preferences |
| TS-IN17 | Pointer Capture and Fullscreen | Independent drag and fullscreen handling |
| TS-IN18 | Lifecycle and Testing | Explicit subscriptions and real-device checks |

## 4. Решения

### 5.13.1. Input Technology (TS-IN01)

- A. Third-party input framework.
- B. Direct DOM events in Game.
- C. Renderer-owned input.
- D. Native browser APIs and custom mapping.

**Принято:** D. Использовать KeyboardEvent, MouseEvent, PointerEvent, WheelEvent, Pointer Lock, focus/blur, visibilitychange через внешний input layer. Дополнительный runtime пакет не выбран: базовые возможности доступны в Web API, предметные контексты всё равно требуют собственной логики. Не реализовывать универсальный input engine для всех устройств. Game не импортирует DOM, Vue, Three.js, Worker или сеть.

### 5.13.2. Device Scope (TS-IN02)

- A. Gamepad-first.
- B. Touch-first.
- C. Require raw hardware access.
- D. Desktop keyboard and mouse.

**Принято:** D. Сохранить UX-IC02: клавиатура и мышь, включая обычные кнопки и wheel; touch/gamepad не обязательны MVP. Не требовать WebHID, WebUSB, Keyboard Lock, Fullscreen или raw mouse input. При отсутствии необходимого захвата показать причину и доступный путь повторного захвата; не гарантировать полноценное управление без Pointer Lock до проверки. Поддерживаемые desktop browsers из 5.2.

### 5.13.3. Keyboard Identity (TS-IN03)

- A. Legacy keyCode.
- B. Only event.key for gameplay.
- C. Assume QWERTY labels always match.
- D. Physical code plus layout-aware labels.

**Принято:** D. Для игровых назначений предпочитать KeyboardEvent.code (физическая позиция); key — для логического текста, UI и понятных подписей с учётом раскладки. Различать Left/Right modifiers и Numpad при необходимости. code не всегда доступен или пригоден: не подменять незаметно физическое назначение текстовым. Keyboard.getLayoutMap — необязательное улучшение, ограниченная поддержка; fallback — понятное имя физической клавиши или подтверждённая пользователем подпись. Проверять QWERTY, AZERTY, QWERTZ и кириллицу, смену раскладки, IME. Не использовать deprecated keyCode/which.

### 5.13.4. Action State (TS-IN04)

- A. Every keydown is a new action.
- B. Only sample key state per frame.
- C. Use OS auto-repeat as simulation clock.
- D. Held, edge and delta semantics.

**Принято:** D. Различать непрерывные намерения (held/axis), дискретные переходы (pressed/released/one-shot) и накопленные дельты (look/wheel). KeyboardEvent.repeat не создаёт повторное одноразовое действие; удержание не зависит от частоты OS repeat. Учитывать несколько bindings одного действия: отпускание одного не обнуляет другое. Не терять короткое нажатие между ticks. Точные типы и правила повторения — 6.

### 5.13.5. Mouse Buttons and Wheel (TS-IN05)

- A. One handler for pointer and compatibility mouse events.
- B. Assume wheel always pixels.
- C. Prevent all page scrolling.
- D. Context-aware mouse and wheel input.

**Принято:** D. В игровом захваченном контексте использовать MouseEvent button/buttons и относительное движение; для UI — Pointer Events и native semantic controls. Не обрабатывать совместимые mouse/pointer/click как несколько действий. Учитывать chord кнопок и отличия pointerdown от mousedown. WheelEvent.deltaMode может означать pixels/lines/pages; преобразовывать в определённое контекстом значение, сохранять дробный остаток при дискретном переключении. Не считать wheel direction равным фактическому scroll. Контекстное меню и прокрутку подавлять только при необходимости и cancelable event; passive listener не может preventDefault.

### 5.13.6. Pointer Lock (TS-IN06)

- A. Lock immediately on app load.
- B. Assume request always succeeds.
- C. Force automatic relock after Escape.
- D. Explicit capture lifecycle.

**Принято:** D. Запрашивать Element.requestPointerLock при подходящем пользовательском действии, подтверждать состояние по document.pointerLockElement и pointerlockchange/error. Учитывать Promise и старые void implementations; не считать await подтверждением захвата без проверки состояния. exitPointerLock для явного выхода. После browser unlock gesture требуется подходящее новое взаимодействие; не пытаться захватывать курсор в бесконечном цикле. Клик для захвата не должен одновременно стрелять/строить. При отказе показать понятное сообщение и повторную попытку; браузерное освобождение всегда уважать.

### 5.13.7. Relative Look (TS-IN07)

- A. Multiply mouse delta by frame dt.
- B. Use clientX under pointer lock.
- C. Require unadjustedMovement.
- D. Accumulated relative motion and optional raw input.

**Принято:** D. В Pointer Lock использовать movementX/Y, аккумулировать дельты до потребления, учитывать различия единиц/ускорения между браузером и ОС. Чувствительность переводит измеренную дельту в углы; не умножать уже накопленное перемещение на dt. unadjustedMovement — опциональная возможность, не гарантировать raw input, обрабатывать неподдерживаемый параметр или отказ и разрешённый fallback обычного lock. При незахваченном drag использовать согласованные client coordinates, не смешивать системы единиц. Сбрасывать накопление при смене контекста/захвата. Не обещать одинаковую физическую чувствительность всех мышей.

### 5.13.8. Action Mapping (TS-IN08)

- A. DOM key names in game rules.
- B. Universal mapping irrespective of context.
- C. Hardcode bindings in each component.
- D. Typed context-aware action mapping.

**Принято:** D. Физические назначения преобразуются во внешние action IDs, состояния и параметры. Разделять локальные UI/camera actions и игровые player actions. Поддерживать контексты Character, Vehicle, Building, UI, Remapping и временные overlays; это кандидаты ролей, не классы. Конкретные названия, приоритеты, комбинации, типы значений и разрешение конфликтов — 6. Game получает предметные действия и участника, не сведения об устройстве, browser event или способе доставки.

### 5.13.9. Context Resolution (TS-IN09)

- A. Every active context handles key simultaneously.
- B. Always block all input when HUD exists.
- C. Escape always pauses world.
- D. Explicit context priority and consumption.

**Принято:** D. Кандидат приоритета: browser/system restrictions, focused text/IME и modal/remapping, активное интерактивное UI, локальный camera/gameplay context; отдельные разрешённые global app actions. Это не финальная матрица. Обработка одного физического события не должна случайно размещать деталь и нажимать UI-кнопку. При переходе между character/vehicle/building нейтрализовать устаревшие локальные намерения и не автоматически переносить удерживаемую кнопку в новый смысл; предпочтительно fresh press для дискретных/опасных действий. Смена локального контекста не останавливает общий мир.

### 5.13.10. Focus and Text Entry (TS-IN10)

- A. Ignore blur and hidden tabs.
- B. Global preventDefault all keys.
- C. Game stops whenever input field focused.
- D. Focus-aware capture and native text handling.

**Принято:** D. Учитывать focusin/focusout, window blur, visibilitychange, pointerlockchange, text input/textarea/contenteditable и IME composition. В текстовом контексте не интерпретировать набор текста как gameplay; сохранять native navigation, clipboard, editing и browser shortcuts. Отпускание уже учтённой клавиши обрабатывается или состояние сбрасывается даже при смене focus. Tab/Escape зависят от контекста, не блокировать доступную клавиатурную навигацию. Согласовать Reka Dialog/menu и input routing; не полагаться только на stopPropagation.

### 5.13.11. Input Reset (TS-IN11)

- A. Wait for all keyup events after blur.
- B. Automatically replay held keys on resume.
- C. Stop every physical mechanism.
- D. Neutralize local intentions on interruption.

**Принято:** D. При потере focus/visibility/lock, закрытии сессии, изменении bindings/контекста и ошибке ввода очищать held, pending local edges и deltas согласно границе их принятия; передавать нейтральное непрерывное намерение, если Game ранее получала активное. Уже принятые действия не отменяются автоматически. При возврате требовать понятное возобновление и новую активацию, не replay старых событий. Это не изменение физического состояния, не остановка автономных устройств и не глобальная пауза. Гарантии доставки при разрыве и timeout — 7; Game не знает browser focus.

### 5.13.12. Simulation Sampling (TS-IN12)

- A. Run Game on each DOM event.
- B. Drop press if no frame tick.
- C. Apply same mouse delta to every catch-up tick.
- D. Independent capture with controlled tick consumption.

**Принято:** D. События собираются независимо от FPS. Внешняя интеграция формирует игровой ввод на согласованных границах fixed timestep 5.9: held состояние применимо к последовательным шагам, one-shot edges сохраняются до допустимого потребления, mouse deltas распределяются/потребляются один раз по определённой политике. Не дублировать при catch-up или substeps, не терять короткие press/release при 0 ticks. Очередь ограничена, порядок и overload policy явны; не обещать exactly-once сетевой доставки. В Worker-варианте передавать компактные предметные данные, не DOM events. Точное время, ordering, IDs, queue limits и contracts — 6/7.

### 5.13.13. Bindings and Conflicts (TS-IN13)

- A. Hardcoded WASD everywhere.
- B. Automatically overwrite any conflicting binding.
- C. Intercept every OS shortcut.
- D. Configurable contextual bindings.

**Принято:** D. Сохранить UX-IC12/13. Предлагать defaults из 4.5 (WASD, Space, E, mouse и др.); не утверждать окончательную раскладку и число hotbar slots. Настройка физического ключа/кнопки, допустимых modifiers, контекста, отмена и reset defaults. Выявлять конфликты в совместно активных контекстах, учитывать global actions, предупреждать или предлагать замену по явному выбору. Не обещать перехват Alt+Tab, Cmd+Q, системных сочетаний, Escape lock gesture. Keyboard ghosting и аппаратные ограничения — тестировать. Подсказки выводятся из актуальных bindings, не из hardcoded WASD. Схема и сохранение — 5.16/6.

### 5.13.14. Character and Vehicles (TS-IN14)

- A. Keyboard moves rigid body directly.
- B. Every vehicle has mandatory steering and engine.
- C. Camera defines allowed actions.
- D. Game-validated character and machine intentions.

**Принято:** D. Управление персонажем задаёт предметные направления/действия и учитывает фактические состояния; Game решает доступность и физическое поведение. Для пользовательской машины bindings преобразуются в назначенные управляющие сигналы, не в прямые вызовы Rapier motor из UI. Не требовать конкретный тип машины. Отделять локальные настройки клавиш от игровых конфигураций портов и управляющих назначений. При выходе из машины прекращать соответствующий локальный ввод, но не отменять автономную логику. Диапазоны значений и сигналов — GDD/6.

### 5.13.15. Camera Technology (TS-IN15)

- A. Use OrbitControls as all gameplay.
- B. Game owns Three.js Camera.
- C. Generic controller directly moves player body.
- D. Custom contextual camera controllers.

**Принято:** D. Three.js PerspectiveCamera для first-person, third-person, free build и contextual machine views (UX-IC05–11). PointerLockControls и OrbitControls рассмотрены как визуальные помощники, не обязательные controllers; предпочесть собственное управление через единый input mapping, не дублировать захват/слушатели. Free build camera не двигает персонажа. Локальное положение/ориентация камеры, smoothing, FOV и comfort settings принадлежат представлению. Game может получать игровое направление взгляда и необходимые независимые пространственные данные; не доверять визуальному raycast как полномочию. Препятствия, ограничения видимости, аномальный up и переходы требуют проверки. Не фиксировать параметры/классы.

### 5.13.16. Sensitivity and Accessibility (TS-IN16)

- A. Fixed sensitivity.
- B. Require motion effects.
- C. Camera options change physics.
- D. Configurable look and camera preferences.

**Принято:** D. Предусмотреть чувствительность по осям, инверсию, доступные camera/FOV/distance и reduced motion настройки по UX; значения и диапазоны кандидатны до Architecture/Production. Не смешивать углы rad из 5.8 с градусами UI. Сглаживание не должно подменять игровые данные и скрывать задержку. Hold/toggle альтернативы исследовать для допустимых механик, не вводить новые игровые возможности. Keyboard-only UI, доступный remapping, focus и подписи — 5.18. Настройки вне Game, сохраняются allowlist по 5.16.

### 5.13.17. Pointer Capture and Fullscreen (TS-IN17)

- A. Treat capture as pointer lock.
- B. Require fullscreen.
- C. Teleport overlays outside fullscreen root.
- D. Independent drag and fullscreen handling.

**Принято:** D. Pointer Events setPointerCapture/releasePointerCapture для подходящего UI drag, pointercancel/lostpointercapture для прекращения drag; это не Pointer Lock. Не смешивать lifecycle и не запускать игровой look от UI drag. Fullscreen API — опционально, user activation, fullscreenchange/error; при совмещённом захвате учитывать порядок API (pointer lock before fullscreen при одной активации), не обещать успех. Reka portals/overlay должны быть доступны в fullscreen context; выход не ломает Game. Проверить фактический захват и focus на браузерах.

### 5.13.18. Lifecycle and Testing (TS-IN18)

- A. Global permanent listeners.
- B. Use synthetic events as proof of browser permissions.
- C. Log all keyboard activity.
- D. Explicit subscriptions and real-device checks.

**Принято:** D. Внешние input listeners имеют владельца и явный cleanup; AbortController/AbortSignal для поддерживаемых addEventListener или removeEventListener с тем же callback/capture. Не писать глобальный keylogger или сохранять произвольный ввод текста; диагностика ограничена игровыми actions и необходимыми событиями. Проверить unit mapping без DOM, реальные keyboard/mouse, lock denial/reacquire, blur/hidden, remap, IME, simultaneous keys, zero/multiple ticks, drag, resize/fullscreen, Worker candidate, cleanup и отсутствие лишних действий. Synthetic events не подтверждают user activation или аппаратное поведение. Измерять input-to-render/action latency, backlog и allocations; 5.20/5.21, 11/13. Код не создавать в 5.13.

## 5. Технологическая матрица

| API | Назначение | Статус |
| --- | --- | --- |
| keydown/keyup, KeyboardEvent.code/key/repeat/isComposing | Клавиатура | Основной |
| MouseEvent button/buttons/movementX/Y | Захваченный игровой ввод | Основной |
| Pointer Events, pointer capture | UI interaction/drag | По необходимости |
| WheelEvent.deltaMode | Контекстная прокрутка/действия | Основной |
| Pointer Lock API | Управляемый захват | Основной игровой путь |
| unadjustedMovement | Raw mouse candidate | Опциональный |
| Keyboard.getLayoutMap | Подписи раскладок | Опциональный |
| focus/blur, visibilitychange, composition events | Lifecycle and text context | Основной |
| Fullscreen API | Визуальный комфорт | Опциональный |
| Gamepad API, touch, WebHID, Keyboard Lock | Дополнительные устройства/режимы | Не требуются MVP |

Необходимые возможности проверяются по фактической инициализации и целевым браузерам, не только user agent. Не вводить зависимость solo от сети.

## 6. Концептуальный поток и кандидатные контексты

Browser events → local input state → context and binding resolution → local UI/camera actions либо participant actions → внешняя интеграция → Game. Результат возвращается через представление. Это не окончательная архитектура. Worker не получает DOM events; Game может работать напрямую в тесте.

| Ввод (пример из UX-IC) | Character | Vehicle | Building | UI |
| --- | --- | --- | --- | --- |
| KeyW | Вперёд | Назначенный сигнал | Камера вперёд | Текст/навигация по контексту |
| Space | Прыжок при доступности | Назначенное действие | Подъём камеры | Активация focused control |
| LMB | Основное действие | Назначенное действие | Размещение | Активация элемента |
| RMB | Доп. действие | Назначенное действие | Отмена preview | Контекстное меню |
| Mouse delta | Игровой взгляд | Камера | Камера | Обычный указатель |

Таблица иллюстративна. Escape может быть обработан браузером для снятия pointer lock; порядок отмены инструмента, меню и диалога требует согласованной проверки. Клик для reacquire не должен запускать игровое действие.

## 7. Будущие проверки

| Сценарий | Критерий |
| --- | --- |
| Mapping unit tests | Physical code, modifiers, multiple bindings, conflict contexts |
| Press/release | Короткое нажатие при 0 ticks; held и one-shot при нескольких ticks; repeat |
| Mouse | Multi-button, wheel modes, relative delta, sensitivity, no double dispatch |
| Lock | Explicit activation, success/error, Escape, reacquire, no unintended action |
| Focus | Alt+Tab, hidden tab, IME, fields/dialogs, release without stale movement |
| Context | Character/vehicle/building/UI, fresh activation, no autonomous device shutdown |
| Remap | Layout changes, conflicting/global bindings, reset, accurate prompts |
| Camera | First/third/build/vehicle, moving assemblies, obstacles, anomalous up |
| UI | Pointer capture, cancel/lost capture, Reka focus, fullscreen and portals |
| Simulation | Fixed step and substeps; no duplicated delta; bounded input backlog |
| Worker | Compact actions, no DOM dependency, lifecycle candidate |
| Cleanup | Repeated mount/session, listener ownership, late events |
| Real devices | Target browsers/OS, keyboard rollover, mice, high polling rate |
| Performance | Input latency, event processing, GC and UI responsiveness |

Не выполнено ни одного практического теста. Численные допуски, тестовые инструменты и бюджеты — 5.20/5.21/8; реализация 11/13. Отдельно проверять доступность browser permissions на реальном устройстве.

## 8. Источники

Документальная проверка 2026-12-06. Страницы описывают платформенные API; поддержка конкретных комбинаций устройств и браузеров не доказана.

| ID | Источник | Основание |
| --- | --- | --- |
| I01 | [KeyboardEvent](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent) | События, repeat, composition |
| I02 | [code](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code), [key](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key) | Физическая позиция и значение |
| I03 | [Keyboard.getLayoutMap](https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/getLayoutMap) | Необязательные layout labels |
| I04 | [MouseEvent](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent), [movementX](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX) | Buttons, relative movement, units caveat |
| I05 | [Pointer Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API) | Захват и относительный ввод |
| I06 | [requestPointerLock](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestPointerLock) | Activation, error, raw option, Promise/void |
| I07 | [W3C Pointer Lock](https://www.w3.org/TR/pointerlock/) | Unlock gesture, fullscreen activation order |
| I08 | [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [W3C](https://www.w3.org/TR/pointerevents/) | Capture, cancellation, compatibility events |
| I09 | [Wheel event](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event), [deltaMode](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaMode) | Wheel semantics and units |
| I10 | [preventDefault](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault), [addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener) | Cancelable/passive, listener cleanup |
| I11 | [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), [window blur](https://developer.mozilla.org/en-US/docs/Web/API/Window/blur_event) | Visibility and focus distinction |
| I12 | [compositionstart](https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionstart_event) | IME |
| I13 | [Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API), [requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen) | Optional fullscreen and activation |
| I14 | [Three.js PointerLockControls](https://threejs.org/docs/pages/PointerLockControls.html) | Visual control candidate |
| I15 | [Three.js OrbitControls](https://threejs.org/docs/pages/OrbitControls.html) | Orbit control candidate |

Нет новой runtime dependency, соответственно отдельная лицензия input library не появляется. Three.js addons при использовании остаются в рамках выбранной версии и лицензии 5.5; проверить точный пакет при установке. Не заявлять совместимость по одному наличию API.

## 9. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-INR01 | Зависший локальный ввод при blur/lock/context loss | Критический | 6, 7, 11, 13 |
| TS-INR02 | Потеря или дублирование one-shot/delta между ticks | Критический | 6, 11, 13 |
| TS-INR03 | Pointer Lock отказ, reacquire и raw incompatibility | Высокий | 6, 11, 13 |
| TS-INR04 | Layout/IME и конфликт bindings | Высокий | 5.18, 6, 11 |
| TS-INR05 | Browser shortcut и недоступная keyboard navigation | Высокий | 5.18, 13 |
| TS-INR06 | Непреднамеренное действие при UI/context transition | Высокий | 6, 11, 13 |
| TS-INR07 | Camera permissions/visibility и anomalous up | Высокий | 6, 11 |
| TS-INR08 | Mouse units, wheel normalization и device variation | Высокий | 11, 13 |
| TS-INR09 | Input latency, event backlog, worker exchange | Высокий | 5.21, 11, 13 |
| TS-INR10 | Listener leaks, portal/focus и fullscreen | Высокий | 6, 11, 13 |

Все риски открыты. Не изменять GDD/UX ради обхода технического ограничения без согласования. Потеря сетевой доставки нейтрального намерения — отдельное требование к внешней модели 7, не основание импортировать сеть в Game.

## 10. Итог

18 решений TS-IN01–TS-IN18. Native browser input + custom action mapping, controlled Pointer Lock, контекстные bindings, held/edge/delta semantics, независимая от кадров обработка, focus reset, собственные контекстные камеры. Дополнительная библиотека не выбрана. Raw input, layout map, fullscreen и визуальные helpers опциональны. Выбор API, приоритетов-кандидатов и политики обработки определён самостоятельно в пределах шага. Точные bindings, контракты, camera parameters, сохранение и сетевой протокол не утверждены. Исходный код, зависимости и инфраструктура не изменены; тесты не проводились.

Этап 5: 13/22 (59,09%), 240 решений суммарно, 14 документов с планом. Следующий — 5.14 Audio Technologies после сообщения «Дальше».
