# 5.5 — Rendering Engine

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** Three.js выбран для рендеринга; версия и пригодность под нагрузкой требуют последующей проверки.
**Основания:** [Tech Stack Plan](00-tech-stack-plan.md), [Technical Requirements](01-technical-requirements.md), [Target Platform](02-target-platform.md), [Programming Language](03-programming-language.md), [Game Engine Strategy](04-game-engine-strategy.md), [MVP](../02-game-design/17-mvp.md), [ADD Index](../03-art-direction/16-art-direction-review.md), [UI/UX Index](../04-ui-ux/18-ui-ux-review.md).

## 1. Цель и границы

Выбрать графическую библиотеку для desktop web, WebGL 2 baseline, TypeScript, GitHub Pages и Custom Game Core. Рендеринг должен поддерживать Experimental Industrial, массовые компоненты, динамическое строительство, отделение деталей, камеры, предварительный просмотр и диагностику. Game не зависит от графического движка, canvas, визуальной сцены или GPU.

Не определять структуру модулей, контракты Game API, физический движок, математическую библиотеку ядра, точные параметры камеры, финальные ассеты и бюджеты. Не устанавливать пакеты и не создавать прототипы. Выбор библиотечных возможностей не означает, что все они обязательны в MVP.

## 2. Сравнение кандидатов

| Критерий | Three.js | Babylon.js | PlayCanvas |
| --- | --- | --- | --- |
| Графический API | WebGL2; отдельный WebGPURenderer | WebGL2, WebGPU | WebGL2, WebGPU |
| Стратегия | 3D-библиотека | Графический/игровой движок | Графический/игровой движок |
| TypeScript | Внешние @types/three | Встроенные типы | Типовые декларации |
| PBR, glTF, камеры | Да | Да | Да |
| Массовый рендеринг | InstancedMesh, BatchedMesh | Instances, thin instances | Hardware instancing, batching |
| Picking | Raycaster | Mesh picking, GPU picking | Picking и mesh/layer API |
| Code-first | Да | Да | Standalone engine доступен |
| Лицензия ядра | MIT | Apache-2.0 | MIT |
| Независимость Game | Возможна | Возможна | Возможна |
| Размер и скорость | Не измерены | Не измерены | Не измерены |

Собственный низкоуровневый WebGL2 renderer и непосредственная реализация WebGPU отвергнуты как необоснованный объём. PixiJS и другие преимущественно 2D-библиотеки не являются основным 3D-решением. Альтернативы Babylon.js и PlayCanvas остаются полноценными резервными кандидатами; их не требуется устанавливать параллельно.

Three.js предпочтителен по сочетанию специализированной роли, прямого управления сценой, рендерингом и геометрией, доступности instancing, raycasting и glTF. Не доказано, что он быстрее или меньше альтернатив в реальной игре. Внешние декларации типов и ручное управление ресурсами — существенные недостатки. Babylon.js предоставляет больше готовых интеграций и встроенные типы; PlayCanvas поддерживает standalone и рендеринг без entities. Они не исключены по причине наличия собственных scene graph или редактора.

### Версии и совместимость

На 2026-12-06 официальный latest release Three.js — r187; npm three — 0.187.0; @types/three — 0.187.0. Это согласованный кандидатный комплект, не установленная версия. Точный набор проверить в 5.19, 5.22 и 9 вместе с TypeScript, сборщиком и зависимостями. Не выбирать dev branch или будущий r188. Для невыбранных альтернатив точные patch-версии не фиксируются; официальные документы исследованы на дату выше. Лицензионные обязанности MIT включают сохранение уведомлений об авторском праве и лицензии при распространении соответствующего ПО. Проверить отдельно типы, загрузчики, декодеры и ассеты.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-RE01 | Библиотека | Three.js |
| TS-RE02 | Backend | WebGLRenderer First |
| TS-RE03 | Версии и типы | Matched Three.js and Type Declarations |
| TS-RE04 | Граница Game | Presentation-only Scene |
| TS-RE05 | Преобразования | Game-derived Visual Transforms |
| TS-RE06 | Геометрия | Shared Geometry & Materials |
| TS-RE07 | Массовые компоненты | Dynamic Instancing and Selective Batching |
| TS-RE08 | Выбор объектов | Visual Picking with Game Validation |
| TS-RE09 | Камеры | Contextual Perspective Cameras |
| TS-RE10 | Материалы | Metallic-Roughness PBR |
| TS-RE11 | Освещение | Scalable Industrial Lighting |
| TS-RE12 | Строительство | Explicit Build Preview & Overlay |
| TS-RE13 | Разрушение | State-driven Visual Separation |
| TS-RE14 | Эффекты | Bounded Readable Effects |
| TS-RE15 | Видимость | Culling & Measured LOD |
| TS-RE16 | Ассеты | glTF-capable Resource Loading |
| TS-RE17 | Качество | Independent Render Scale & Quality |
| TS-RE18 | Ресурсы | Explicit GPU Resource Lifecycle |
| TS-RE19 | Сбои | Context-loss-aware Presentation |
| TS-RE20 | Проверки | Rendering Metrics & Risk-first Validation |

## 4. Решения

### 5.5.1. Rendering Library (TS-RE01)

- A. Babylon.js.
- B. PlayCanvas.
- C. Custom low-level graphics renderer.
- D. Three.js.

**Принято:** D. Использовать Three.js как специализированную библиотеку 3D-представления. Game не импортирует Three.js для рендеринга или представления своих сущностей. Выбор математической библиотеки ядра отдельно в 5.8; не считать использование Three.js в renderer основанием автоматически выбирать её типы для Game.

Решение условно по производительности и пригодности сложных сцен, но направление стека фиксируется. При блокирующем результате рассмотреть альтернативу через контролируемый пересмотр.

### 5.5.2. Rendering Backend (TS-RE02)

- A. Require WebGPU.
- B. Support WebGL1 as minimum.
- C. Maintain independent WebGL and WebGPU implementations.
- D. WebGLRenderer First.

**Принято:** D. Начальный MVP использует WebGLRenderer с WebGL 2. WebGL1 не поддерживается WebGLRenderer начиная с r163. WebGPURenderer имеет WebGL2 fallback, но отличается системой материалов и постобработки; не считать его полностью взаимозаменяемым.

WebGPU, TSL и GPU compute остаются необязательными направлениями, которые можно пересмотреть при доказанной пользе. Не поддерживать два графических backend одновременно ради эксперимента. Не требовать SharedArrayBuffer или cross-origin isolation.

### 5.5.3. Packages & Types (TS-RE03)

- A. Untyped CDN script.
- B. Independent floating versions of runtime and declarations.
- C. Install development branch.
- D. Matched Three.js and Type Declarations.

**Принято:** D. Кандидаты three@0.187.0 и @types/three@0.187.0, ESM imports и необходимые addons из того же runtime-релиза. Проверить декларации для реально используемых API и addons, совместимость со строгим TypeScript и сборщиком. Не добавлять другие рендереры в runtime.

Three.js распространяется под MIT; npm @types/three относится к DefinitelyTyped. Зафиксировать фактические лицензии и lockfile при установке. Не скрывать несовместимость типов через произвольный any. Не устанавливать зависимости в 5.5.

### 5.5.4. Scene Boundary (TS-RE04)

- A. Scene graph is Game world.
- B. Game entities inherit Object3D.
- C. Renderer decides construction or combat.
- D. Presentation-only Scene.

**Принято:** D. Scene, Object3D, Mesh, Material, Camera и визуальные ресурсы принадлежат представлению. Их идентичность и жизненные циклы не определяют существование сущности Game. Renderer может получать доступные данные и отражать изменения, но не назначает игровые результаты.

UI и сеть не входят в Game; внешний визуальный слой не требует сетевых ролей. Точные способы получения данных, mapping и зависимостей — 6.

### 5.5.5. Transform Synchronization (TS-RE05)

- A. Derive authoritative positions from meshes.
- B. Advance Game from visual delta time.
- C. Require one visual object per physics body.
- D. Game-derived Visual Transforms.

**Принято:** D. Позиции, ориентации и существенные состояния отображаются по данным Game. Допустимы визуальная интерполяция, локальная анимация и эффекты, не меняющие правила и физическое состояние. Один игровой компонент может иметь несколько визуальных примитивов, несколько компонентов могут отображаться одним batch.

Не закреплять координатную систему, формат матриц, порядок обновления, интерполяцию, буферизацию или алгоритм восстановления. При восстановлении состояния визуальные объекты приводятся к актуальным данным без повторной выдачи устаревших эффектов. Детали — 5.8, 5.9 и 6.

### 5.5.6. Geometry & Material Reuse (TS-RE06)

- A. Allocate unique geometry/material for each component.
- B. Merge every machine into immutable geometry.
- C. Generate all models every frame.
- D. Shared Geometry & Materials.

**Принято:** D. Переиспользовать геометрии, материалы и текстуры совместимых типов компонентов. Различия состояния, принадлежности и выбора показывать доступными атрибутами, дополнительной геометрией или ограниченным набором вариантов, сохраняя читаемость.

BufferGeometry и общие Material — доступные средства Three.js. Не объединять физическую идентичность с совместным использованием mesh. Не менять shared material для одного компонента так, чтобы непреднамеренно изменились остальные.

### 5.5.7. Instancing & Batching (TS-RE07)

- A. Individual Mesh for all objects forever.
- B. Static merge for all dynamic assemblies.
- C. Instancing regardless of geometry or interaction.
- D. Dynamic Instancing and Selective Batching.

**Принято:** D. Начинать с корректного представления и применять InstancedMesh для повторяющихся совместимых геометрий и материалов. BatchedMesh исследовать для разных геометрий с общим материалом и совместимым layout. Индивидуальные mesh допустимы для уникальных деталей, preview и обоснованных исключений.

InstancedMesh требует обновления матриц/цветов и соответствующих needsUpdate, корректных bounds при перемещении. Предусмотреть проверку удаления, добавления, перераспределения instance slots, выделения конкретной детали и обновления отделившихся частей. Индексы instanceId не являются стабильным Game ID. Оценивать CPU uploads, draw calls, culling, picking и тени; не обещать фиксированное число draw calls или FPS. Выбор структуры буферов и групп — 6/11 после замеров.

### 5.5.8. Picking (TS-RE08)

- A. Visual raycast always authorizes game action.
- B. Read Game state directly from mesh userData.
- C. Require GPU picking from the start.
- D. Visual Picking with Game Validation.

**Принято:** D. Three.js Raycaster подходит для выбора видимой детали и строительного preview; результат может содержать instanceId для InstancedMesh. Связывать визуальный hit с предметной идентичностью без превращения mesh в источник истины.

Фактические дальность, допустимость взаимодействия, занятость, препятствия и воздействие определяет Game с необходимыми физическими запросами. Фильтровать preview, вспомогательную геометрию и недоступные объекты. Проверять стоимость raycasting по множеству instances; BVH или GPU picking — только после исследования, не выбранные зависимости.

### 5.5.9. Cameras (TS-RE09)

- A. One fixed camera.
- B. Camera object is a Game participant.
- C. Use generic orbit controls as all gameplay control.
- D. Contextual Perspective Cameras.

**Принято:** D. PerspectiveCamera — базовый инструмент представления первого и третьего лица и свободной строительной камеры. OrthographicCamera допускается для вспомогательных preview при необходимости, не обязательный новый режим.

Положение камеры может зависеть от доступного состояния персонажа и локального ввода. Камера не даёт дополнительных игровых полномочий и не хранится в Game как Three.js объект. FOV, collision avoidance, переключения, near/far, controls и комфорт — 5.13/6/11; не фиксировать значения сейчас.

### 5.5.10. Materials & Color (TS-RE10)

- A. Unlit-only visual style.
- B. Custom shader per component.
- C. Maximum physical material complexity everywhere.
- D. Metallic-Roughness PBR.

**Принято:** D. MeshStandardMaterial — базовый кандидат для металлических, окрашенных и промышленных поверхностей. Более сложные MeshPhysicalMaterial или специальные shaders использовать только по необходимости. Unlit/basic материалы допустимы для диагностики, вспомогательных элементов и подходящих ассетов.

Сохранять функциональные признаки, различение владельца/состояния и выбранности не только цветом. Проверить color spaces, tone mapping и окружение; выбор художественных параметров следует ADD, не вводит новые визуальные требования. Не создавать shader framework заранее.

### 5.5.11. Lighting & Shadows (TS-RE11)

- A. Every object casts dynamic shadows from every light.
- B. No depth cues.
- C. Mandatory advanced global illumination.
- D. Scalable Industrial Lighting.

**Принято:** D. Использовать управляемое сочетание основного освещения, окружения, необходимых локальных источников и ограниченных динамических теней. Three.js предоставляет lights, shadow maps и environment maps; точный набор и параметры определить на тестовом полигоне.

Проверять стоимость теней для массовых динамических компонентов, разрешение shadow maps, число источников, контраст, читаемость и GPU-нагрузку. Не утверждать обязательную real-time GI, SSR, ambient occlusion или volumetric effects.

### 5.5.12. Build Preview & Diagnostics (TS-RE12)

- A. Preview is already a physical entity.
- B. Use color alone for validity.
- C. Always show all diagnostic layers.
- D. Explicit Build Preview & Overlay.

**Принято:** D. Поддерживать отдельные визуальные представления размещения, сетки, точек крепления, направлений, выбранных деталей и доступных диагностических данных. Прозрачность, outline, линии, значки и материал preview — кандидаты, не окончательные UI-решения.

Preview не создаёт физическое тело и не является фактическим результатом до принятого действия. Проверять depth sorting, перекрытия, z-fighting, читаемость и выбор отдельных instances. Не обещать автоматическую поддержку outline для всех типов batch без проверки.

### 5.5.13. Destruction Presentation (TS-RE13)

- A. Renderer decides when a joint breaks.
- B. Every damage event requires geometric fracture.
- C. Destroy all visual and shared resources on each break.
- D. State-driven Visual Separation.

**Принято:** D. Отображать отделение, повреждения и функциональное состояние компонентов по результатам Game. Визуальное представление может переиспользовать геометрию и менять трансформации, принадлежность или ограниченные варианты материалов; не требовать процедурной деформации и фрагментации вне MVP.

Проверять обновление instance mapping, исчезновение/появление компонентов, сохранение выделения при допустимости и очистку устаревших эффектов при восстановлении. Физическая топология и damage rules не определяются renderer.

### 5.5.14. Effects & Post-processing (TS-RE14)

- A. Heavy post-processing mandatory.
- B. Unlimited particles and lights.
- C. Effects determine actual impacts.
- D. Bounded Readable Effects.

**Принято:** D. Использовать ограниченные визуальные эффекты для контактов, работы устройств, повреждений и аномального поля. Particle buffers, emissive materials, линии, sprite-представления и selective postprocessing — возможные инструменты Three.js.

Критическая игровая информация не зависит только от эффекта, цвета или звука. Постобработка не обязательна для запуска, эффекты масштабируются без изменения Game. Точные библиотеки addon, параметры, интенсивность и лимиты не выбраны.

### 5.5.15. Visibility & LOD (TS-RE15)

- A. Render every object at maximum detail.
- B. Hide game-relevant targets by quality settings.
- C. Mandatory complex occlusion system.
- D. Culling & Measured LOD.

**Принято:** D. Использовать корректные bounds и frustum culling; исследовать разделение больших instance groups и LOD там, где замеры подтверждают пользу. Three.js LOD поддерживает дистанционные уровни с hysteresis.

LOD относится к представлению, не меняет коллайдеры, дальность воздействия или доступность информации. Не закреплять spatial partitioning, LOD-distance и octree до анализа архитектуры и нагрузки. Проверять крупные динамические сборки и стоимость обновления bounds.

### 5.5.16. Asset Loading (TS-RE16)

- A. Proprietary mandatory asset editor.
- B. Runtime model parsing from arbitrary unvalidated input.
- C. Require external CDN.
- D. glTF-capable Resource Loading.

**Принято:** D. GLTFLoader предоставляет загрузку glTF 2.0, включая ряд расширений. glTF/GLB — ведущий кандидат для моделей и материалов в 5.15, не окончательный asset pipeline. KTX2Loader, DRACOLoader, MeshoptDecoder и другие декодеры — опциональные кандидаты; не подключать все сразу.

Обязательные ресурсы доставляются с учётом base path GitHub Pages, MIME, offline solo после доступности ресурсов и корректных ошибок загрузки. Не считать визуальную геометрию единственным источником коллайдеров и свойств компонента. Проверить лицензии моделей, текстур и декодеров.

### 5.5.17. Render Quality (TS-RE17)

- A. Fixed maximum devicePixelRatio.
- B. Change physical tick rate with graphics quality.
- C. Require adaptive quality algorithm immediately.
- D. Independent Render Scale & Quality.

**Принято:** D. Возможность управлять разрешением рендера, DPR cap, тенями, количеством эффектов, детализацией и подходящими параметрами качества независимо от CSS viewport и игрового шага. Целевые Low/Target/High профили из 5.2 — кандидаты тестирования, не гарантии производительности.

Режимы качества не меняют игровые правила, состояние, стоимость, характеристики и доступную информацию. Конкретные численные настройки, автоматический quality scaling и перечень presets — 5.21/11.

### 5.5.18. Resource Lifecycle (TS-RE18)

- A. Rely on JS garbage collection for GPU resources.
- B. Dispose every shared asset when one instance is removed.
- C. Reload page after every game.
- D. Explicit GPU Resource Lifecycle.

**Принято:** D. Three.js требует явного освобождения геометрий, материалов, текстур, render targets и других ресурсов по соответствующим API. Material.dispose не освобождает его текстуры автоматически. ImageBitmap при необходимости закрывается отдельно после завершения всех использований. Удаление Mesh из Scene не означает освобождение общих ресурсов.

Определить владельцев, переиспользование, освобождение временных preview и эффекты смены сессии на этапе 6. Не утверждать universal reference-counting framework. Проверять повторные запуски, отсутствие роста ресурсов, корректность очистки listeners и renderer disposal; не требовать нулевых внутренних кешей.

### 5.5.19. Context Loss (TS-RE19)

- A. Ignore WebGL context loss.
- B. Reset Game automatically on every graphics error.
- C. Guarantee restoration on every device.
- D. Context-loss-aware Presentation.

**Принято:** D. Проверять успешную инициализацию WebGL2 и необходимые limits. Ошибки графики, resize, скрытие вкладки и потеря контекста обрабатываются во внешнем представлении. Game не зависит от GPU lifecycle и не обязана уничтожаться вместе с renderer.

Политика паузы или остановки внешней сессии при невозможности взаимодействия определяется позднее с учётом других участников. Попытка восстановления допустима, если библиотека и среда позволяют; нельзя гарантировать восстановление всех GPU-generated данных. Проверить восстановление визуального представления из доступного актуального состояния.

### 5.5.20. Metrics & Validation (TS-RE20)

- A. Benchmark only empty scene.
- B. Promise universal 60 FPS.
- C. Compare renderers by GitHub stars.
- D. Rendering Metrics & Risk-first Validation.

**Принято:** D. Использовать renderer.info для доступной статистики, performance timing и браузерный профилировщик. Измерять frame time и перцентили, draw calls, triangles, CPU/GPU нагрузку там, где доступна, память и ресурсы, задержки загрузки, picking и обновления instances. renderer.info не является полным измерителем VRAM или GPU time.

Проверять реальные сцены с повторяющимися деталями, динамическими машинами, добавлением/удалением/отделением компонентов, UI, preview, тенями, аномалией, resize, context loss и повторным запуском. Разделять расходы рендера и физики. Бюджеты — 5.21; реализация тестовых сцен — 11 по утверждённому Roadmap. Ни один benchmark в 5.5 не выполнен.

## 5. Технологии и статус

| Средство | Статус |
| --- | --- |
| three / @types/three | Выбраны, версия-кандидат 0.187.0 |
| WebGLRenderer | Основной |
| Scene / Object3D / Mesh / BufferGeometry | Базовые графические инструменты |
| InstancedMesh | Выбранное направление для повторяющихся компонентов |
| BatchedMesh / LOD | Кандидаты оптимизации |
| Raycaster / PerspectiveCamera | Основные инструменты представления |
| MeshStandardMaterial | Базовый кандидат материалов |
| GLTFLoader | Доступный инструмент, pipeline в 5.15 |
| WebGPURenderer / TSL | Необязательное будущее исследование |
| BVH, GPU picking, дополнительные postprocessing и декодеры | Не выбраны |
| Babylon.js / PlayCanvas | Резервные альтернативы; не устанавливать одновременно |

## 6. Источники

Официальная документация, npm и репозитории проверены 2026-12-06. Документация текущих API не заменяет проверку конкретного pinned release после установки.

| ID | Источник | Подтверждаемое свойство |
| --- | --- | --- |
| R01 | [Three.js releases/latest](https://github.com/mrdoob/three.js/releases/latest) | r187 |
| R02 | [three npm](https://www.npmjs.com/package/three) | 0.187.0 |
| R03 | [@types/three npm](https://www.npmjs.com/package/@types/three) | 0.187.0, внешние типы |
| R04 | [Three.js repository](https://github.com/mrdoob/three.js) | MIT |
| R05 | [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) | WebGL2, capabilities, info |
| R06 | [WebGPURenderer](https://threejs.org/manual/pages/webgpurenderer.html) | WebGPU и WebGL2 fallback, TSL, отличия |
| R07 | [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) | Повторяющиеся геометрии, updates, bounds |
| R08 | [BatchedMesh](https://threejs.org/docs/pages/BatchedMesh.html) | Batching разных геометрий с совместимым layout |
| R09 | [Raycaster](https://threejs.org/docs/pages/Raycaster.html) | Picking |
| R10 | [PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html) | FOV, проекция |
| R11 | [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html) | Metallic-roughness PBR |
| R12 | [LOD](https://threejs.org/docs/pages/LOD.html) | Дистанционные уровни и hysteresis |
| R13 | [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) | glTF2 и расширения |
| R14 | [How to dispose of Objects](https://threejs.org/manual/pages/how-to-dispose-of-objects.html) | Явное освобождение ресурсов |
| R15 | [Babylon.js specifications](https://www.babylonjs.com/specifications/) | Возможности альтернативы |
| R16 | [Babylon instances](https://doc.babylonjs.com/features/featuresDeepDive/mesh/copies/instances), [picking](https://doc.babylonjs.com/features/featuresDeepDive/mesh/interactions/picking_collisions) | Instancing и выбор |
| R17 | [PlayCanvas Engine](https://playcanvas.com/products/engine), [Supported browsers](https://developer.playcanvas.com/user-manual/engine/supported-browsers/) | MIT, типы и WebGL2 |
| R18 | [PlayCanvas hardware instancing](https://developer.playcanvas.com/user-manual/graphics/advanced-rendering/hardware-instancing/), [Rendering without entities](https://developer.playcanvas.com/user-manual/graphics/advanced-rendering/rendering-without-entities/) | Массовый рендеринг и standalone возможности |

## 7. Риски и план проверки

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-RER01 | CPU/GPU нагрузка динамических instances и теней | Высокий | 5.21, 8, 11, 13 |
| TS-RER02 | Устаревшие bounds и mapping instanceId после удаления | Высокий | 6, 11, 13 |
| TS-RER03 | Picking, прозрачность и выделение отдельной детали | Высокий | 6, 11, 13 |
| TS-RER04 | Несогласованность визуальных и игровых состояний | Высокий | 6, 7, 11 |
| TS-RER05 | Несовместимые runtime и @types версии | Высокий | 5.19, 9 |
| TS-RER06 | Потеря контекста и GPU resource leaks | Высокий | 6, 11, 13 |
| TS-RER07 | Слабые GPU и браузерные ограничения | Высокий | 5.21, 11, 13 |
| TS-RER08 | Большой объём ресурсов и загрузка декодеров | Высокий | 5.15, 5.21, 9 |
| TS-RER09 | Неоправданная сложность WebGPU/dual backend | Средний | 5.22, 8, 11 |
| TS-RER10 | Визуальная читаемость и производительность preview | Высокий | 5.18, 5.21, 11, 13 |

Все риски открыты. Численные значения FPS, draw calls, triangles, памяти, DPR, лимитов компонентов и освещения не утверждены. Проверки должны выполняться на реальных сценах и устройствах, а не только в headless.

## 8. Итог

20 решений TS-RE01–TS-RE20. Выбраны Three.js, WebGLRenderer и согласованная типизация; r187/0.187.0 — версия-кандидат. Выбор сделан самостоятельно в пределах разрешённого шага по пригодности для независимого Game Core. Instancing, визуальный picking, PBR, загрузка glTF, управление качеством и ресурсами определены как технологические направления. Конкретная архитектура и asset pipeline не утверждены. WebGPU необязателен.

Документальное сравнение не доказывает превосходство Three.js по производительности. Реальные GPU-тесты, прототипы, установка зависимостей и изменение исходного кода не выполнялись. Физический движок ещё не выбран.

Этап 5: 5/22 (22,73%), 86 решений суммарно, 6 документов с планом. Следующий подэтап — 5.6 Physics Engine после сообщения «Дальше».
