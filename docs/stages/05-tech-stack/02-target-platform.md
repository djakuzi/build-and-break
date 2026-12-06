# 5.2 — Target Platform

**Проект:** Rivet Paradox.
**Дата проверки источников:** 2026-12-06.
**Статус:** решения зафиксированы в согласованном пошаговом порядке; фактическая совместимость ожидает практической проверки.
**Основания:** [Tech Stack Plan](00-tech-stack-plan.md), [Technical Requirements](01-technical-requirements.md), [Project Plan](../00-project-plan.md), [MVP](../02-game-design/17-mvp.md), [ADD Index](../03-art-direction/16-art-direction-review.md), [UI/UX Index](../04-ui-ux/18-ui-ux-review.md).

## 1. Цель

Определить среду исполнения, политику браузерной поддержки, базовые возможности платформы, кандидатные аппаратные профили и ограничения статического размещения. Не выбирать конкретный рендерер, физический движок, инструмент сборки, сетевую библиотеку или архитектуру.

Решения ниже приняты AI-партнёром в пределах разрешённого подэтапа. Целевой охват не является подтверждённой совместимостью. Профили оборудования и значения разрешений — кандидаты для будущих измерений; не опубликованные минимальные системные требования.

## 2. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-TP01 | Платформа | Desktop Browser First |
| TS-TP02 | ОС | Windows & macOS Primary, Linux Secondary |
| TS-TP03 | Браузеры | Chromium & Gecko Primary, WebKit Secondary |
| TS-TP04 | Версии | Rolling Stable Support |
| TS-TP05 | Графическая база | WebGL 2 Baseline, Optional WebGPU |
| TS-TP06 | Web API | Capability-based Requirements |
| TS-TP07 | Аппаратные профили | Tiered Hardware Candidates |
| TS-TP08 | Экран и ввод | Desktop Responsive Viewport |
| TS-TP09 | Размещение | HTTPS Static GitHub Pages |
| TS-TP10 | Изоляция | No Mandatory Cross-origin Isolation |
| TS-TP11 | Ресурсы | Same-origin First & Base-path Safe |
| TS-TP12 | Офлайн | Offline Gameplay, Explicit Resource Availability |
| TS-TP13 | Хранение | Browser-local Storage, Non-guaranteed Persistence |
| TS-TP14 | Вкладки и фокус | Explicit Browser Lifecycle |
| TS-TP15 | Ограничения среды | Capability Check & Graceful Failure |
| TS-TP16 | Матрица проверки | Evidence-based Compatibility Certification |

## 3. Решения

### 5.2.1. Platform Scope (TS-TP01)

- A. Native desktop.
- B. Mobile-first web.
- C. All platforms simultaneously.
- D. Desktop Browser First.

**Принято:** D. Игра запускается в обычной вкладке desktop-браузера по HTTPS, управляется клавиатурой и мышью и не требует установки клиента, расширения или плагина. Fullscreen может быть удобством, но не обязательным условием.

Мобильные устройства, консоли, Electron, Tauri и нативные приложения вне MVP. Не запрещается последующее расширение, однако не вводить мобильные механики, управление касаниями и обязательную поддержку геймпада.

### 5.2.2. Operating Systems (TS-TP02)

- A. Windows only.
- B. All desktop operating systems with equal guarantees.
- C. OS-independent claim without tests.
- D. Windows & macOS Primary, Linux Secondary.

**Принято:** D. Windows 11 и актуальные поддерживаемые версии macOS — основные целевые среды; распространённые актуальные desktop Linux-дистрибутивы — дополнительная среда. Windows 10 и устаревшие ОС не являются обязательными целями.

Windows x64 и Apple Silicon — кандидатные базовые тестовые платформы. Intel Mac и Windows ARM не исключаются технически, но проверяются отдельно при наличии подходящего оборудования. Браузерные, драйверные и аппаратные ограничения важнее имени ОС. Не заявлять результаты тестов на конкретной ОС до их выполнения.

### 5.2.3. Browser Families (TS-TP03)

- A. Chromium only.
- B. Every browser.
- C. One browser per OS without cross-engine testing.
- D. Chromium & Gecko Primary, WebKit Secondary.

**Принято:** D. Google Chrome, Microsoft Edge и Mozilla Firefox — основные браузеры. Safari на поддерживаемой macOS — дополнительная цель проверки. Другие Chromium-браузеры могут работать, но не входят автоматически в гарантированный список.

Приоритет Chrome/Edge не исключает различий в настройках, политике браузера и GPU-драйверах. Firefox проверяет независимый браузерный движок. WebKit проверяется отдельно; эмуляция WebKit не равна проверке реального Safari. Приватные режимы и управляемые корпоративные браузеры не гарантируются.

### 5.2.4. Version Policy (TS-TP04)

- A. Pin one permanent browser version.
- B. Support all historical releases.
- C. Require beta or nightly releases.
- D. Rolling Stable Support.

**Принято:** D. Для основных браузеров целевой охват — текущая и предыдущая основные стабильные версии на дату релиза. Для Safari — актуальная стабильная версия на поддерживаемой macOS как дополнительная цель. Для Linux — актуальные стабильные браузеры на выбранном дистрибутиве.

Это политика будущей поддержки, а не фиксированные минимальные версии на сегодня. Фактические номера, ОС, устройства и драйверы фиксируются в матрице тестирования и release notes. Firefox ESR можно проверить отдельно, но он не включается автоматически. Не опираться на экспериментальные флаги и beta/nightly для обязательных функций.

### 5.2.5. Graphics API Baseline (TS-TP05)

- A. WebGL 1 baseline.
- B. WebGPU required.
- C. Software-rendered 3D baseline.
- D. WebGL 2 Baseline, Optional WebGPU.

**Принято:** D. Рабочий MVP должен иметь путь графического исполнения на WebGL 2. MDN описывает WebGL 2 как широко доступный API; WebGPU на дату исследования отмечен как Limited availability и требует secure context. Доступность API не гарантирует доступность контекста на конкретной машине.

WebGPU рассматривается как необязательный кандидат, если выбранный рендерер и реальные измерения оправдают его применение. Не требуется создавать два отдельных рендерера или автоматически включать WebGPU. WebGL 1 и программная отрисовка как гарантированная альтернатива не входят в объём.

Проверять успешное создание WebGL 2 контекста, лимиты GPU, необходимые extensions, потерю контекста и восстановление. Конкретная библиотека, набор эффектов, форматы материалов и графические режимы — 5.5, 5.15, 5.21.

### 5.2.6. Web Platform Capabilities (TS-TP06)

- A. Browser-name-only allowlist.
- B. Require every modern API.
- C. Polyfill every unavailable capability.
- D. Capability-based Requirements.

**Принято:** D. Проверять реально необходимые возможности, а не только user-agent. Разделять обязательные функции и условные возможности выбранной технологии.

| Возможность | Роль | Статус |
| --- | --- | --- |
| JavaScript, ES modules, DOM, CSS | Запуск и UI | Базовая среда; target сборки уточнить в 5.19 |
| WebGL 2, canvas | 3D | Обязательный графический путь |
| requestAnimationFrame, performance.now | Представление и измерения | Базовые, не источник игрового шага |
| KeyboardEvent, MouseEvent, Pointer Lock | Управление | Необходимые функции игрового ввода; отказ захвата обрабатывается |
| Page Visibility, focus/blur | Жизненный цикл | Базовые средства |
| Fetch, URL, Blob, File | Ресурсы и импорт | Базовые средства |
| Web Audio | Звук | Целевая возможность, отказ не должен блокировать Game |
| IndexedDB / Web Storage | Локальные данные | Кандидаты; выбор 5.16, учитывать отказ |
| WebAssembly | Возможность запуска вычислительных библиотек | Условно, если выбран WASM-кандидат |
| Dedicated Workers | Вынесение вычислений | Кандидат, не обязательная архитектура |
| WebRTC / RTCDataChannel | Потенциальный P2P | Для сетевого кандидата, не условие запуска solo |
| WebGPU | Расширенная графика | Необязательный кандидат |
| SharedArrayBuffer / WASM threads | Общая память | Необязательные, требуют проверки изоляции |
| Service Worker / Cache API | Офлайн-доставка | Необязательные кандидаты |
| Fullscreen, raw mouse input | Комфорт управления | Необязательные улучшения |

Таблица не утверждает новые зависимости, сетевой транспорт или обязательное использование всех перечисленных API.

### 5.2.7. Hardware Profiles (TS-TP07)

- A. No hardware targets.
- B. High-end GPUs only.
- C. Promise specific FPS on arbitrary computers.
- D. Tiered Hardware Candidates.

**Принято:** D. Сформировать кандидатные профили для воспроизводимых измерений, а не гарантировать готовность на заданном железе.

| Профиль | CPU (ориентир) | RAM | GPU (ориентир) | Разрешение рендера |
| --- | --- | --- | --- | --- |
| Low / compatibility candidate | Современный 4-ядерный desktop/mobile CPU | 8 GB | Intel Iris Xe / AMD Vega-класс либо сопоставимый | 1280×720 |
| Target / reference candidate | 6-ядерный CPU или сопоставимый SoC | 16 GB | GTX 1650 / RX 570-класс либо Apple M1-класс | 1920×1080 |
| High / scaling candidate | 8-ядерный CPU или сопоставимый SoC | 16–32 GB | RTX 3060 / RX 6600-класс либо сопоставимый | 2560×1440 |

Это ориентиры выбора тестовых машин, не утверждение эквивалентности производительности GPU, не рекомендации покупки и не минимальные системные требования. Учитывать CPU single-thread, память, графические лимиты, драйверы, тепловое ограничение и реальную нагрузку браузера. Количество логических потоков не заменяет фактический benchmark. Выбрать реальные доступные устройства и измеримые бюджеты в 5.21/8; подтвердить в 11/13.

### 5.2.8. Display & Input Environment (TS-TP08)

- A. Fixed full-screen resolution.
- B. Mobile-first layout.
- C. Unbounded native device-pixel rendering.
- D. Desktop Responsive Viewport.

**Принято:** D. Обычное окно браузера и полноэкранный режим; интерфейс адаптируется к desktop viewport, изменению размера, browser zoom и devicePixelRatio. Кандидатные размеры для проверки: 1280×720, 1920×1080, 2560×1440 CSS-пикселей там, где доступны, дополнительно HiDPI и уменьшенное окно. Не считать физическое разрешение монитора равным CSS viewport.

Разрешение 3D-буфера отделимо от CSS-размера и UI-масштаба; не обязано совпадать с максимальным DPR. Конкретные размеры буфера, render scale и ограничения качества — 5.5/5.21. Отказ fullscreen или raw input не блокирует игру; потерю pointer lock и фокуса обрабатывать. Раскладки, remapping и события ввода — 5.13.

### 5.2.9. Static Hosting & Secure Context (TS-TP09)

- A. Dedicated backend.
- B. Mandatory paid hosting.
- C. Local file:// deployment.
- D. HTTPS Static GitHub Pages.

**Принято:** D. Публикация статического приложения через GitHub Pages по HTTPS. Локальная разработка — HTTP на localhost либо подходящий защищённый контекст; file:// не является целевой средой. Не полагаться на серверные функции, собственные секреты, серверную БД или API backend.

Согласно GitHub Docs, Pages поддерживает HTTPS; опубликованный сайт не больше 1 GB, soft bandwidth limit 100 GB/месяц, deployment timeout 10 минут, soft limit 10 builds/hour с исключением для custom Actions workflow. Это ограничения площадки, не бюджеты приложения и не гарантии бесплатного обслуживания любого трафика. GitHub Free поддерживает Pages для публичных репозиториев; приватное размещение может требовать платный план.

Условия GitHub Pages должны оставаться совместимыми с некоммерческим экспериментальным проектом. Вопрос публикации и фактическая конфигурация проверяются на этапах 9, 14, 15. Не создавать hosting или workflow в этом подэтапе.

### 5.2.10. Cross-origin Isolation & Threads (TS-TP10)

- A. Mandatory SharedArrayBuffer and WASM threads.
- B. No Workers or WASM at all.
- C. Assume custom COOP/COEP on every host.
- D. No Mandatory Cross-origin Isolation.

**Принято:** D. MVP должен иметь рабочий путь без обязательной cross-origin isolation и SharedArrayBuffer. Обычные Dedicated Workers, сообщения, transferable buffers и однопоточный WASM остаются кандидатами. Это не выбор поточной архитектуры и не запрет оптимизации.

MDN связывает доступ к SharedArrayBuffer в web-контексте с secure context и cross-origin isolation; COOP/COEP — стандартный путь её включения. Документация GitHub Pages не подтверждает возможность произвольно конфигурировать response headers; существующие запросы сообщества указывают на это ограничение. Не предполагать наличие нужных заголовков и не считать HTML meta их универсальной заменой.

Service Worker workaround, отдельный proxy/host, иные способы изоляции не утверждаются. Они потребуют отдельной проверки первой загрузки, обновлений, cache scope, сторонних ресурсов и соответствия запрету обязательных расходов. Проверять window.crossOriginIsolated на реально опубликованном приложении. 5.9 уточнит выбор технологий симуляции.

### 5.2.11. Resource Delivery & Base Path (TS-TP11)

- A. Hard-coded root URLs.
- B. Mandatory external CDN for every asset.
- C. Embed all resources in one bundle.
- D. Same-origin First & Base-path Safe.

**Принято:** D. Обязательные runtime-ресурсы приложения и solo должны быть доступны без внешних сервисов после загрузки. Предпочитать собственные статические ресурсы того же origin; любые обязательные сторонние загрузки требуют обоснования.

Учитывать project site с подкаталогом /build-and-break/, относительные URL, MIME для WASM и модулей, загрузку Workers и ресурсов, CORS, кэширование и отсутствие серверного SPA rewrite по умолчанию. Не выбирать router, URL-композицию, CDN или формат ассетов здесь. Проверки — production build, открытие по фактическому пути Pages, перезагрузка и прямые ссылки, если они реализованы.

### 5.2.12. Offline Scope (TS-TP12)

- A. Always connected.
- B. Full PWA required.
- C. Guarantee cold offline startup without preparing resources.
- D. Offline Gameplay, Explicit Resource Availability.

**Принято:** D. Solo gameplay работает без сетевой инициализации после доступности всех необходимых ресурсов. Внешняя связь нужна для доставки приложения при отсутствии локальной копии и для P2P-сессии. Отсутствие интернета после подготовки ресурсов не должно блокировать одиночный игровой цикл.

Не гарантировать offline cold start, PWA-установку или сохранение всех ресурсов браузером. Service Worker и Cache API — возможные средства, но не выбранный обязательный стек. Проверить отключение интернета после загрузки необходимых ресурсов, включая отложенно загружаемые ресурсы.

### 5.2.13. Storage Environment (TS-TP13)

- A. Guaranteed permanent browser storage.
- B. Mandatory remote account.
- C. Assume unlimited quota.
- D. Browser-local Storage, Non-guaranteed Persistence.

**Принято:** D. Хранение Blueprint и настроек локально, без обязательного аккаунта. Браузер может ограничивать хранилище, удалять данные, запрещать доступ или иначе работать в приватном режиме. Хранилище привязано к origin; разные пути на одном origin не являются автоматической изоляцией данных разных приложений.

Возможность проверки доступности и ошибок хранилища, безопасного импорта/экспорта и предотвращения коллизий пространств имён — критерии 5.16. Не выбирать IndexedDB или LocalStorage заранее; не гарантировать бессрочное хранение.

### 5.2.14. Browser Lifecycle (TS-TP14)

- A. Background simulation guaranteed at full speed.
- B. Always pause the shared world if any tab is hidden.
- C. Ignore visibility and focus.
- D. Explicit Browser Lifecycle.

**Принято:** D. Браузеры могут приостанавливать requestAnimationFrame и ограничивать таймеры фоновых вкладок. Переходы visibility, focus, потеря контекста, возврат из sleep, закрытие и перезапуск обрабатываются внешним приложением и соответствующими подсистемами. Не рассчитывать на строгое wall-clock исполнение при скрытой вкладке.

Пауза локальной UI и остановка общего игрового мира — разные операции. Не связывать Game непосредственно с DOM-событиями. Возврат после долгого перерыва не должен автоматически инициировать неконтролируемое число шагов симуляции. Сетевая политика и восстановление определяются в 6/7/9 по соответствующим областям. Полноскоростная фоновая симуляция не гарантируется.

### 5.2.15. Capability Check & Degradation (TS-TP15)

- A. Crash on unsupported browser.
- B. User-agent whitelist only.
- C. Silently disable required mechanics.
- D. Capability Check & Graceful Failure.

**Принято:** D. До запуска соответствующей подсистемы проверять её необходимые возможности и фактическую инициализацию. При отсутствии обязательного графического пути показывать понятную ошибку; при отказе необязательного улучшения не блокировать базовую функциональность.

Если P2P недоступен, объяснить причину по имеющимся данным и оставить solo доступным. Если звук недоступен, не блокировать Game. Если хранение недоступно, не сообщать о якобы успешном сохранении. При отказе pointer lock сообщить о нём и предложить повторный захват; альтернативное полноценное управление не обещается до выбора решения. Не снижать игровую физику или правила из-за качества рендера.

Конкретный формат capability report, тексты ошибок, fallback и жизненные циклы — 6 и 11.

### 5.2.16. Compatibility Certification (TS-TP16)

- A. Documentation equals verified support.
- B. One browser on one computer.
- C. Headless tests replace real GPU and P2P tests.
- D. Evidence-based Compatibility Certification.

**Принято:** D. Документальный охват фиксируется отдельно от проверенного. Подтверждать поддержку через реальный браузер, устройство, ОС, версию и сценарий. Headless/automation помогают регрессиям, но не заменяют реальные GPU, ввод, аудио и межкомпьютерную сеть.

Кандидатная матрица приведена ниже. Фактические номера версий и оборудование записываются при проверке. Если основная комбинация не проходит обязательный сценарий, исправлять либо отдельно пересогласовать охват. Не публиковать результаты непроведённых тестов.

## 4. Кандидатная матрица совместимости

| ОС | Chrome | Edge | Firefox | Safari |
| --- | --- | --- | --- | --- |
| Windows 11 x64 | Основной | Основной | Основной | Не применимо |
| Поддерживаемая macOS / Apple Silicon | Основной | Основной | Основной | Дополнительный |
| Актуальный desktop Linux x64 | Дополнительный | Дополнительный при доступности | Дополнительный | Не применимо |

Все сочетания не проверены. Основные — целевой обязательный охват на момент релиза; дополнительный — best effort, отмечать фактические ограничения. Для каждого: актуальная стабильная версия, предыдущая основная версия для primary, реальные профили GPU и устройство ввода. Точный набор лаборатории зависит от доступных машин, согласовывается в Roadmap.

| Сценарий | Что проверять |
| --- | --- |
| Startup | HTTPS, production assets, WebGL2 context, ошибки инициализации |
| Input | Keyboard/mouse, захват и потеря указателя, focus, layouts |
| Resize | Windowed/fullscreen, DPR, resize, текстовый масштаб |
| Simulation | Фиксированный шаг вне FPS, длительная сессия, возврат из фона |
| Rendering | Массовые компоненты, качество, потеря контекста |
| Storage | Blueprint/settings, отказ записи, импорт повреждённых данных |
| Offline | Solo после доступности ресурсов, отсутствие P2P-инициализации |
| Networking | Два компьютера и поддерживаемые сети, ошибки и отключение |
| Deployment | Base path, MIME, CORS, загрузка ресурсов на Pages |
| Cleanup | Повторный запуск, отсутствие накопления ресурсов |

## 5. Источники и фактические ограничения

Проверены 2026-12-06. Источники используются для документального исследования платформы; конкретные версии браузеров не фиксируются, поскольку принята rolling policy.

| ID | Источник | Установленный факт |
| --- | --- | --- |
| P01 | [MDN WebGL2RenderingContext](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) | Широко доступный интерфейс 3D-контекста WebGL 2 |
| P02 | [MDN WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) | Limited availability, secure context |
| P03 | [MDN Pointer Lock](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API) | Относительные движения указателя и необходимость корректного захвата |
| P04 | [MDN requestPointerLock](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestPointerLock) | Условия вызова и различия поддержки расширений API |
| P05 | [MDN WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API) | Peer connection и data channels; остаются различия реализаций |
| P06 | [MDN WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly) | WASM как web-вычислительная технология |
| P07 | [MDN Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) | Выполнение в отдельном worker-контексте |
| P08 | [MDN crossOriginIsolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated) | Изоляция влияет на доступность SharedArrayBuffer |
| P09 | [MDN COOP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy), [COEP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy) | HTTP-политики для cross-origin isolation |
| P10 | [MDN Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) | Фоновые вкладки ограничивают callbacks и таймеры |
| P11 | [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) | Локальное браузерное хранилище, same-origin ограничения |
| P12 | [GitHub Docs: About Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) | Статическое размещение, доступность по тарифам |
| P13 | [GitHub Docs: HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) | Поддержка HTTPS и HTTPS enforcement |
| P14 | [GitHub Docs: Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Размер сайта, трафик, время deployment и лимиты сборок |
| P15 | [GitHub Community: COOP/COEP headers](https://github.com/orgs/community/discussions/13309), [custom headers request](https://github.com/orgs/community/discussions/199121) | Дополнительное свидетельство ограничения на пользовательские заголовки; не официальный SLA и не замена проверке фактических headers |

Спецификации и MDN не доказывают производительность игры. Не использовались вымышленные бенчмарки. Значения аппаратных профилей не заимствованы из результатов тестирования; это самостоятельно предложенные ориентиры.

## 6. Риски и открытые вопросы

| ID | Риск | Приоритет | Связь / дальнейшие проверки |
| --- | --- | --- | --- |
| TS-TPR01 | WebGL2 context недоступен или ограничен драйвером/GPU | Высокий | TS-R01, 5.5, 5.21, 11, 13 |
| TS-TPR02 | WebGPU и отдельные расширения не унифицированы | Средний | TS-R01, 5.5 |
| TS-TPR03 | Отсутствие необходимой cross-origin isolation на Pages | Высокий | TS-R01, 5.9, 9 |
| TS-TPR04 | Производительность низкого профиля неизвестна | Высокий | TS-R04, 5.6, 5.21, 11 |
| TS-TPR05 | Различия ввода, focus и WebKit | Высокий | TS-R06, 5.13, 5.18, 13 |
| TS-TPR06 | Ограничения фоновых вкладок и sleep | Высокий | TS-R08, 5.9, 6, 7 |
| TS-TPR07 | Квоты, очистка хранилища, offline-ресурсы | Высокий | TS-R07, 5.16, 11 |
| TS-TPR08 | Base path, MIME, лимиты статического хостинга | Высокий | TS-R01, 5.19, 5.21, 9 |
| TS-TPR09 | Недоступность реальных тестовых устройств и браузеров | Высокий | 8, 11, 13, 15 |
| TS-TPR10 | Бесплатная связность P2P зависит от сети | Высокий | TS-R05, 5.17, 7, 13 |

Все риски открыты; перечень уточняет TS-R01/04/05/06/07/08, не заменяет общий реестр. Конкретные аппаратные пороги, минимум FPS, лимит сложности машины, время загрузки, точные версии браузеров и политика WebGPU остаются открытыми до последующих подэтапов и фактических проверок.

## 7. Итог

16 решений TS-TP01–TS-TP16. Целевая платформа: desktop web, Chrome/Edge/Firefox primary, Safari и Linux secondary, WebGL 2 baseline, HTTPS GitHub Pages, без обязательной изоляции, WebGPU и WASM threads. Game остаётся независимым от браузерных событий и рендеринга.

Политика primary/secondary, rolling stable, аппаратные профили и WebGL2 baseline определены в пределах делегированного подэтапа и могут быть пересмотрены при блокирующем результате исследования. Прототипы, реальные browser/GPU tests, публикация, установка зависимостей и изменения исходного кода не выполнялись. Конкретный рендерер и физическая библиотека не выбраны.

Этап 5: 2/22 (9,09%); 34 решения суммарно, 3 документа с планом. Следующий подэтап — 5.3 Programming Language после сообщения «Дальше».
