# 5.14 — Audio Technologies

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** Web Audio API выбран; практическая совместимость, качество и производительность не подтверждены.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Engine Strategy](04-game-engine-strategy.md), [Rendering](05-rendering-engine.md), [Physics](06-physics-engine.md), [Mathematics](08-mathematics.md), [Simulation](09-simulation-technologies.md), [Frontend](10-frontend-framework.md), [State](12-state-management.md), [Input](13-input-technologies.md), [Settings & Pause](../04-ui-ux/14-settings-and-pause.md), [Feedback](../04-ui-ux/15-feedback-and-system-states.md), [UX Review](../04-ui-ux/18-ui-ux-review.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Выбрать браузерный audio runtime, пространственное представление, микширование, воспроизведение эффектов и управляемый lifecycle. Поддержать требования TS-TR11, UX-SP06 и достоверную multimodal feedback. Game не зависит от аудио, устройства вывода, пользовательских настроек, UI, рендеринга или сети. Solo работает после доступности приложения и ресурсов без обязательной сети. Не утверждать конкретные звуковые ассеты, музыку, voice chat, codec pipeline, точные API, классы, схемы событий, окончательные voice limits или акустические параметры. Не расширять MVP, не устанавливать зависимости.

## 2. Сравнение

| Подход | Преимущества | Ограничения | Решение |
| --- | --- | --- | --- |
| Native Web Audio API | Audio graph, spatialization, scheduling, filters, gain, no additional runtime | Собственный voice management и lifecycle | Выбран |
| Howler.js | Playback/loading abstraction, Web Audio, HTMLMedia fallback, spatial plugin | Дополнительная зависимость и собственная модель playback | Резерв по необходимости |
| Three.js Audio / PositionalAudio | Интеграция с Object3D, listener и panner | Связь с визуальным lifecycle; нестандартный mixer всё равно требует интеграции | Вспомогательный кандидат |
| Custom DSP engine | Контроль низкоуровневой обработки | Избыточный объём, риск качества и совместимости | Отклонён |
| HTMLMediaElement only | Простое воспроизведение длинных файлов | Недостаточно для управляемого множества пространственных источников без audio graph | Вспомогательное средство |

Качественное сравнение, не benchmark. Howler.js MIT, Three.js MIT (5.5); Web Audio — стандартный browser API, новая npm-лицензия не добавляется. Не утверждать, что Three.js audio нельзя использовать независимо от обычных mesh, или что Howler не поддерживает пространственный звук. Не подключать несколько конкурирующих audio contexts/frameworks без задачи. Версии альтернатив не фиксируются.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-AU01 | Audio Technology | Native Web Audio API |
| TS-AU02 | Audio Boundary | Independent audio presentation |
| TS-AU03 | Audio Context | Single application-owned AudioContext |
| TS-AU04 | Activation and Failure | User-activated audio with graceful fallback |
| TS-AU05 | Mixer | GainNode-based grouped mixer |
| TS-AU06 | Audio Assets | Shared decoded short-sound buffers |
| TS-AU07 | Spatial Audio | PannerNode + AudioListener |
| TS-AU08 | Listener Policy | Contextual listener constrained by gameplay |
| TS-AU09 | Attenuation | Distance attenuation and explicit audibility budget |
| TS-AU10 | One-shot Effects | Event-driven confirmed effects |
| TS-AU11 | Continuous Sources | State-driven loops and parameter modulation |
| TS-AU12 | Voice Management | Bounded prioritized active voices |
| TS-AU13 | Effects and Dynamics | Minimal filters and controlled mix |
| TS-AU14 | Audio Time | Separate audio scheduling time |
| TS-AU15 | Pause and Lifecycle | Explicit presentation lifecycle |
| TS-AU16 | Resource Management | Explicit source and buffer ownership |
| TS-AU17 | Accessibility and Settings | Accessible multimodal feedback |
| TS-AU18 | Execution Context and Verification | External audio host and measured validation |

## 4. Решения

### 5.14.1. Audio Technology (TS-AU01)

- A. Howler.js as mandatory runtime.
- B. Three.js audio scene as sole owner.
- C. Custom DSP engine.
- D. Native Web Audio API.

**Принято:** D. Выбрать Web Audio API как основной звуковой runtime. Howler.js остаётся резервной абстракцией для playback/loading при доказанной пользе; Three.js Audio/PositionalAudio — возможные вспомогательные средства, не обязательные. Не устанавливать второй аудиодвижок. Не реализовывать собственный DSP, HRTF или codec decoder. Дополнительная npm dependency не выбрана; точные версии альтернатив не фиксируются.

### 5.14.2. Audio Boundary (TS-AU02)

- A. Game calls AudioContext.
- B. Physics bodies own audio nodes.
- C. Network sends sound playback commands as Game rules.
- D. Independent audio presentation.

**Принято:** D. Game владеет игровыми фактами, состоянием и результатами, не импортирует Web Audio, DOM, Three.js, Vue или networking. Внешний звуковой слой получает разрешённые предметные данные и отображает их звуком; звук не определяет урон, доступность, энергию или факт выполнения операции. Внутренние Game events не обязаны называться звуковыми. Выбор режима аудио, источник данных и устройство вывода не меняют Game. Контракты — 6.

### 5.14.3. Audio Context (TS-AU03)

- A. One context per sound.
- B. Context owned by each panel.
- C. Create context per physics tick.
- D. Single application-owned AudioContext.

**Принято:** D. Начальный кандидат — один AudioContext на экземпляр работающего приложения, один output graph и один listener. Не связывать его lifetime с отдельной сценой, Vue component или игровой сессией. При закрытии сессии очистить её источники, а контекст переиспользовать при необходимости UI-звуков. При завершении владельца закрыть контекст и освободить ссылки. Не создавать второй контекст при каждом отказе resume. Точный ownership — 6.

### 5.14.4. Activation and Failure (TS-AU04)

- A. Autoplay on page load.
- B. Block Game until audio permission.
- C. Assume resume always succeeds.
- D. User-activated audio with graceful fallback.

**Принято:** D. Создавать/resume контекст в подходящем пользовательском взаимодействии, отслеживать фактический AudioContext.state и statechange, обрабатывать rejected или ожидающий resume и interrupted там, где поддерживается. Не утверждать звук включённым до реального состояния. При блокировке, mute или сбое Game и обязательный UI остаются доступными, показывать понятный путь включения звука. Не зацикливать попытки autoplay и не запрашивать микрофон. Совместимость реальных браузеров — 11/13.

### 5.14.5. Mixer (TS-AU05)

- A. Volume on every source independently.
- B. One fixed volume.
- C. Use game parameters as volume settings.
- D. GainNode-based grouped mixer.

**Принято:** D. Сохранить UX-SP06. Кандидатные шины: Master, World/SFX, UI, Ambient при необходимости, Music только если музыка включена в согласованный объём. Источники направляются в соответствующие GainNode groups и master, без двойного подключения к destination. Пользовательские mute/volume локальны; не влияют на игровую физику или полномочия. Точная структура шин и диапазоны — 6/11; сохранение настроек — 5.16.

### 5.14.6. Audio Assets (TS-AU06)

- A. Every playback fetches and decodes.
- B. Decode all assets regardless of memory.
- C. Mandatory online audio CDN.
- D. Shared decoded short-sound buffers.

**Принято:** D. Короткие эффекты: загрузка локально поставляемых файлов, decodeAudioData, переиспользуемый AudioBuffer. Новый AudioBufferSourceNode для каждого запуска: одноразовый source нельзя restart, но buffer можно переиспользовать. Для длинных ambience/music при необходимости исследовать HTMLMediaElement и MediaElementAudioSourceNode; не обещать offline streaming без доступных ресурсов. Форматы MP3/Ogg/Opus/WAV — кандидаты 5.15, проверить decode конкретных файлов, размер, MIME и браузеры. WAV как исходник не означает обязательную поставку несжатых файлов. Не обязательная музыка.

### 5.14.7. Spatial Audio (TS-AU07)

- A. All sound non-positional.
- B. One panner for entire world.
- C. Attach audio to every visual mesh.
- D. PannerNode + AudioListener.

**Принято:** D. Использовать PannerNode для локализованных источников, AudioContext.listener для единственного активного представления слушателя. Координаты согласованы с 5.8: right-handed, Y-up, метры; forward/up берутся из допустимого listener pose, а не из предположения о направлении модели. Equalpower — начальный кандидат; HRTF для нужных источников по качеству и замерам. Не гарантировать точную локализацию для всех устройств. UI feedback обычно non-positional. Не создавать обязательный audio node для каждой детали.

### 5.14.8. Listener Policy (TS-AU08)

- A. Always attach listener to free build camera.
- B. Always attach to character ignoring context.
- C. Audio reveals hidden targets outside allowed view.
- D. Contextual listener constrained by gameplay.

**Принято:** D. Listener pose определяется внешним контекстом представления и разрешённым доступом. First/third-person, vehicle и free build camera могут требовать различной политики; не считать перемещение локальной камеры автоматически расширяющим слышимость или игровые полномочия. Аномальный up, повороты и переходы учитывать согласованно; не менять мировой базис. Точная позиция listener, distance/visibility rules — 6/11 по GDD/UX; не утверждать новое stealth/hearing mechanic.

### 5.14.9. Attenuation (TS-AU09)

- A. Assume maxDistance mutes every source.
- B. No distance limits.
- C. Always physically accurate propagation.
- D. Distance attenuation and explicit audibility budget.

**Принято:** D. PannerNode distanceModel, refDistance, rolloffFactor и directional cone — средства настройки; linear/inverse/exponential сравнивать по читаемости. maxDistance у linear ограничивает дальнейшее затухание, не обязательно делает источник неслышимым; не использовать его как универсальный culling cutoff. Явные диапазоны слышимости и приоритеты применяются во внешнем слое с учётом доступных данных, не выдумывают игровые свойства. Значения, единицы углов cone (degrees) и преобразование из rad проверять. Doppler/occlusion/reverb не считать встроенной полной симуляцией акустики.

### 5.14.10. One-shot Effects (TS-AU10)

- A. Play sound for every collision callback.
- B. Play on UI click before Game confirms build.
- C. Repeat audio every tick of persistent contact.
- D. Event-driven confirmed effects.

**Принято:** D. Звуки строительства, ударов, повреждения и разрыва выбираются по фактическим доступным результатам и контексту. UI click feedback может быть отдельным локальным сигналом, не подтверждением Game success. Учитывать интенсивность и тип поверхности по доступным данным, объединять повторяющиеся контакты, cooldown и приоритеты при массовом разрушении. Не использовать audio event как источник урона. Идентичность/время событий, дедупликация и обработка после restore — 6; численные пороги не утверждены.

### 5.14.11. Continuous Sources (TS-AU11)

- A. Restart motor loop every frame.
- B. One sound per rigid body regardless of parts.
- C. Infer motor state from key press.
- D. State-driven loops and parameter modulation.

**Принято:** D. Двигатели, работа устройств, аномалии и окружение — кандидаты непрерывных источников по фактическому состоянию. Позицию, громкость, playbackRate и при необходимости filter обновлять из ограниченных read models; не озвучивать устройство как работающие только из-за удержания клавиши. Плавные AudioParam ramps/setTargetAtTime вместо резких скачков, loop points и transitions проверять по ассетам. PlaybackRate изменяет длительность и высоту обычного buffer playback; не считать независимым pitch shifter. Не моделировать моторную физику через звук.

### 5.14.12. Voice Management (TS-AU12)

- A. Unlimited simultaneous sources.
- B. One sound node for each ECS entity forever.
- C. Mute all distant sounds without priority.
- D. Bounded prioritized active voices.

**Принято:** D. Предусмотреть ограниченное число активных источников, приоритет важных доступных эффектов, дистанцию, оценку слышимости, группировку повторяющихся событий и гистерезис для предотвращения постоянного запуска/остановки. Кандидаты прототипа: 32 spatial voices + 8 non-spatial, сравнить 16/32/64 spatial; это числа для измерений, не лимит деталей и не SLA. При перегрузке агрегировать/пропускать декоративные звуки, сохраняя обязательную визуальную обратную связь. Переиспользовать buffer и допустимые узлы/обёртки, не перезапускать одноразовый source. Порог, политика и бюджеты — 5.21/6/11.

### 5.14.13. Effects and Dynamics (TS-AU13)

- A. Full acoustic simulation.
- B. Mandatory custom AudioWorklet.
- C. Unbounded gain and clipping.
- D. Minimal filters and controlled mix.

**Принято:** D. GainNode, BiquadFilterNode и DynamicsCompressorNode — штатные средства. Использовать фильтрацию, плавные gain ramps и headroom при необходимости. Compressor не гарантирует отсутствия clipping и не заменяет корректный mix. Occlusion ray queries, convolver/reverb, Doppler approximation и AudioWorklet — необязательные кандидаты после измерений; не добавлять дорогостоящий raycast на каждый источник каждый tick и не читать скрытые сведения. Не вводить новый физический эффект аномалии через звук.

### 5.14.14. Audio Time (TS-AU14)

- A. AudioContext.currentTime is game clock.
- B. Schedule every sample from rAF.
- C. Stop Game if AudioContext suspended.
- D. Separate audio scheduling time.

**Принято:** D. AudioContext.currentTime и scheduled start/stop используются только для звукового представления. Game time и fixed step независимы (5.9). Аудиослой принимает согласованные события/состояния, планирует playback с ограниченной задержкой; не использовать таймеры аудио для продвижения симуляции. При suspend/resume, restore и смене сессии не воспроизводить весь накопившийся backlog. Точный scheduling horizon, latency и timestamps — 6/11; latency устройства не гарантируется.

### 5.14.15. Pause and Lifecycle (TS-AU15)

- A. Local menu pauses all players and devices.
- B. Keep all voices running after exit.
- C. Suspend context permanently when tab hidden.
- D. Explicit presentation lifecycle.

**Принято:** D. Отличать Game pause, local menu, background, mute, audio interruption, session stop и app dispose. Локальное меню не останавливает общую симуляцию. В зависимости от контекста допустимы снижение/приглушение звука и прекращение декоративных источников; UI может продолжать звучать. На resume восстановить текущие loop states, не проигрывать старые one-shots пачкой. State restore/смена поколения очищает устаревшие voices и pending loads; не останавливает Game автоматически. Точные правила — 6/7/11.

### 5.14.16. Resource Management (TS-AU16)

- A. Rely on GC alone.
- B. Never disconnect ended nodes.
- C. Keep every decoded sound forever.
- D. Explicit source and buffer ownership.

**Принято:** D. Останавливать/отсоединять sources и nodes, удалять обработчики ended/statechange и ссылки по lifecycle. Учитывать одноразовые sources, cancel scheduled playback и предотвращать stale decode completion после выхода; fetch cancellation не означает отмену уже запущенного decodeAudioData. AudioContext.close освобождает системные ресурсы контекста, но удерживаемые JS references могут сохранять объекты. Cache budget, eviction, loading errors и повторное использование — 5.15/5.21/6. Не вводить универсальный pooling framework до измерений.

### 5.14.17. Accessibility and Settings (TS-AU17)

- A. Critical alerts sound only.
- B. Mandatory headphones.
- C. Sound quality changes gameplay.
- D. Accessible multimodal feedback.

**Принято:** D. Master mute и групповые volume settings по UX-SP06, понятные статусы unavailable/blocked. Критичные события имеют визуальные/текстовые признаки по согласованному UX; не полагаться на stereo, pitch или звук как единственный канал. Избегать резких всплесков громкости; динамика и комфорт проверяются при массовых столкновениях. Не вводить обязательные voice chat, музыку, speech recognition, microphone permission или online audio service. Состав локализации/доступности — 5.18.

### 5.14.18. Execution Context and Verification (TS-AU18)

- A. Put Web Audio inside Game Worker.
- B. Assume audio cost is zero.
- C. Synthetic audio tests prove browser autoplay.
- D. External audio host and measured validation.

**Принято:** D. Audio graph остаётся во внешнем браузерном host, даже если Game целиком переносится в Dedicated Worker. Передавать компактные доступные данные, не AudioNodes, solver handles или полный Game snapshot каждый кадр. OfflineAudioContext — кандидат тестирования graph/DSP без hardware playback, не проверяет user activation, actual output или реальные устройства. Проверять autoplay, spatial orientation, loops, voice bounds, dense contacts, restoration, mute, lifecycle, memory и audio glitches на целевых браузерах. Бюджеты 5.21, тесты 5.20/11/13. Не создавать код и зависимости в 5.14.

## 5. Концептуальный аудиограф (не архитектура)

Short AudioBufferSourceNode / optional media source → individual gain / optional filter → PannerNode for spatial source → group gain → master gain → optional dynamics processing → AudioContext.destination. Non-spatial UI skips panner. Один listener задаёт положение и ориентацию для spatial sources; не подключается как обычный промежуточный audio node. Порядок filter/gain/panner и routing зависит от реального сценария; не утверждает программные модули.

Game facts and available state → external presentation integration → sound selection and voice lifecycle → Web Audio graph. Game не знает о звуковом воспроизведении, не ожидает его завершения, не хранит AudioBuffer или AudioNode. Renderer и audio могут пользоваться одинаковыми доступными пространственными данными без обязательного audio per mesh.

| Средство | Роль |
| --- | --- |
| AudioContext / AudioListener | Audio graph, context state, listener |
| AudioBuffer / decodeAudioData | Reusable decoded short effects |
| AudioBufferSourceNode | One-shot or loop playback, new source per start |
| GainNode / AudioParam | Source/group/master mix, smoothing |
| PannerNode | Spatial position, attenuation, optional directional cone |
| BiquadFilterNode | Optional filtering |
| DynamicsCompressorNode | Optional dynamics control, not guaranteed limiter |
| HTMLMediaElement | Optional long ambience/music playback |
| AudioWorklet / ConvolverNode | Not mandatory; research only if needed |

## 6. Candidate workload and audio categories

| Область | Технологическое направление |
| --- | --- |
| Construction/edit | One-shot feedback after available result |
| Collision/damage/break | Bounded aggregation, actual event information |
| Motor and active devices | State-driven loops, gain/rate modulation |
| Anomaly | State-driven spatial effects, visual feedback remains |
| Environment | Limited ambience where needed |
| UI | Non-spatial feedback, not confirmation of Game result |
| Music | Only if included in later agreed scope |

Кандидат 32 spatial + 8 non-spatial active voices; сравнить 16/32/64 spatial. Это гипотезы для измерений, не окончательные бюджеты. Декодированный PCM Float32 занимает ориентировочно duration × sampleRate × channels × 4 bytes без учёта overhead. Например, 10 s mono at 48 kHz ≈ 1.92 MB, stereo ≈ 3.84 MB. Сжатый файл на диске не определяет decoded memory. Не утверждать фиксированную sample rate устройства. Не выбирать точные форматы и битрейты до 5.15. Не создавать ассеты.

## 7. Будущие проверки

| Сценарий | Критерий |
| --- | --- |
| Game isolation | Headless Game without audio, browser, UI, network |
| Activation | User gesture, blocked/resume/interrupted, mute and silent operation |
| Spatial | Left/right, forward/up, distance, moving construction, camera transitions |
| Listener policy | Free camera does not bypass allowed information |
| One-shots | Confirmed results, repeated contacts, duplicate/stale events |
| Loops | Motor start/stop, changing values, break, resume, restore |
| Mix | Group/master volume, mute, headroom, simultaneous impact peaks |
| Voice budget | 16/32/64 spatial candidate workloads, aggregation and priorities |
| Assets | Decode, failure, base path, memory, offline after availability |
| Lifecycle | Repeated sessions, node cleanup, stale loads, context close |
| Background | Pause/menu distinction, visibility, interruption, no stale playback |
| Accessibility | Critical information remains available with audio muted |
| Worker | Compact presentation data; audio context outside Game |
| Performance | CPU/GC, audio glitches, latency, frame/tick impact, memory, browsers/devices |

Ни один практический сценарий не выполнен. Проверки 11/13 по Roadmap; 5.20 — инструменты, 5.21 — численные бюджеты. Не гарантировать отсутствие clipping, идеальную локализацию или нулевую latency.

## 8. Источники

Документальная проверка 2026-12-06; наличие API не заменяет real-device tests.

| ID | Источник | Основание |
| --- | --- | --- |
| A01 | [MDN Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) | Browser graph and nodes |
| A02 | [MDN best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) | Autoplay, buffers and media |
| A03 | [MDN Audio for Web games](https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games) | Game playback and timing |
| A04 | [AudioContext resume](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/resume), [state](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state), [close](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/close) | Context lifecycle |
| A05 | [AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode) | One-shot source and buffer reuse |
| A06 | [Basic concepts](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Basic_concepts_behind_Web_Audio_API) | PCM, sample rate, spatialization |
| A07 | [GainNode](https://developer.mozilla.org/en-US/docs/Web/API/GainNode), [AudioParam](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam) | Mix and automation |
| A08 | [Web audio spatialization basics](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Web_audio_spatialization_basics), [AudioListener](https://developer.mozilla.org/en-US/docs/Web/API/AudioListener) | Listener orientation and spatial sources |
| A09 | [PannerNode distanceModel](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode/distanceModel), [panningModel](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode/panningModel) | Attenuation, equalpower and HRTF |
| A10 | [DynamicsCompressorNode](https://developer.mozilla.org/en-US/docs/Web/API/DynamicsCompressorNode) | Optional compression |
| A11 | [AudioWorklet](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet), [Using AudioWorklet](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_AudioWorklet) | Optional custom processing |
| A12 | [Three.js AudioListener](https://threejs.org/docs/pages/AudioListener.html), [Audio](https://threejs.org/docs/pages/Audio.html), [PositionalAudio](https://threejs.org/docs/pages/PositionalAudio.html) | Alternative helpers, spatial parameters |
| A13 | [Howler npm](https://www.npmjs.com/package/howler), [repository](https://github.com/goldfire/howler.js) | MIT, playback and spatial plugin |
| A14 | [AudioBufferSourceNode start](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/start), [setTargetAtTime](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime) | Scheduling and ramps |

## 9. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-AUR01 | Autoplay denial, resume and browser interruptions | Высокий | 6, 11, 13 |
| TS-AUR02 | Массовые контакты создают неограниченные voices | Высокий | 5.21, 11, 13 |
| TS-AUR03 | Decoded buffers и nodes удерживают память | Высокий | 5.15, 5.21, 6, 11 |
| TS-AUR04 | Ошибки spatial frames и listener orientation | Высокий | 6, 11, 13 |
| TS-AUR05 | Звук раскрывает недоступную информацию | Высокий | 6, 7, 11, 13 |
| TS-AUR06 | Stale/duplicate effects после restore или смены сессии | Высокий | 6, 7, 11 |
| TS-AUR07 | Недостоверное подтверждение игрового действия звуком | Высокий | 6, 11, 13 |
| TS-AUR08 | Clipping, неприятные пики и недоступная обратная связь | Высокий | 5.18, 11, 13 |
| TS-AUR09 | Codec, decode and offline resource incompatibility | Высокий | 5.15, 9, 13 |
| TS-AUR10 | Audio CPU/latency и влияние на UI/simulation | Высокий | 5.21, 11, 13 |

Все риски открыты. Не изменять GDD ради обхода технических ограничений без согласования. Не обещать точность акустики и доступность аудио на всех устройствах.

## 10. Итог

18 решений TS-AU01–TS-AU18. Выбраны Native Web Audio API, application-owned AudioContext, GainNode mixer, spatial PannerNode, buffer reuse, confirmed one-shots, state-driven loops, bounded voices и независимый lifecycle. Howler/Three.js audio — резервные или вспомогательные средства; новая npm dependency не выбрана. Выбор API, стратегии и стартового voice budget выполнен самостоятельно. Числа кандидатные. Форматы, ассеты, музыка, точные параметры микшера и архитектура не утверждены. Практические тесты, установка зависимостей, изменение исходного кода и инфраструктуры не выполнялись.

Этап 5: 14/22 (63,64%), 258 решений суммарно, 15 документов с планом. Следующий — 5.15 Assets & Resource Pipeline после сообщения «Дальше».
