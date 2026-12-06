# 5.15 — Assets & Resource Pipeline

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** форматы и технологические направления выбраны; качество, совместимость и производительность ожидают практических проверок.
**Основания:** [Plan](00-tech-stack-plan.md), [Platform](02-target-platform.md), [Rendering](05-rendering-engine.md), [Physics](06-physics-engine.md), [Mathematics](08-mathematics.md), [UI & Styling](11-ui-and-styling.md), [Audio](14-audio-technologies.md), [Materials & Textures](../03-art-direction/09-materials-and-textures.md), [Animation](../03-art-direction/14-animation-direction.md), [ADD Review](../03-art-direction/16-art-direction-review.md), [UX Review](../04-ui-ux/18-ui-ux-review.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Определить authoring, source/runtime formats, export, compression, delivery, loading, resource lifecycle, validation и происхождение ресурсов. Сохранить Experimental Industrial, Stylized PBR, Hybrid Functional Animation, одного оператора, RP-01 и согласованный MVP. Game независима от моделей, текстур, клипов, звука, DOM, renderer и сети. Не утверждать точные схемы ассетов, структуру файлов, toolchain, окончательные шрифты, технические бюджеты, CI или финальные ресурсы. Не создавать прототипы, не устанавливать зависимости.

## 2. Сравнение и выбор

| Область | Основной путь | Альтернативы / статус |
| --- | --- | --- |
| DCC | Blender 4.5.17 LTS | Другие редакторы не обязательны |
| Source 3D | .blend + dependencies | FBX/OBJ interchange по необходимости |
| Runtime 3D | GLB/glTF 2.0 | glTF separate при обосновании |
| Model loader | Three.js GLTFLoader | Другие форматы не нужны |
| Materials | Metallic-roughness PBR | Дополнительные extensions по нужде |
| Textures | PNG/JPEG | KTX2/Basis conditional, WebP UI |
| Geometry compression | Uncompressed initial | Meshopt first candidate, Draco alternative |
| Animation | glTF clips + state-driven transforms | Advanced IK deferred |
| UI assets | SVG, PNG/WebP | WOFF2 candidate |
| Audio | WAV PCM source; short/loop PCM, compressed candidate MP3 | Opus after decode tests |
| Validation | Khronos glTF Validator | CLI/npm version later |
| Optimization | glTF Transform/KTX tools candidate | No mandatory runtime extra dependency |
| Delivery | Same-origin static build | Vite candidate, base path verified later |

Решения качественные, не benchmark. Blender LTS 4.5.17 опубликован 2026-11-24. Выбран по поддерживаемой LTS ветке; точный инструмент фиксируется при подготовке производства. GLTFLoader из Three.js r187 — уже выбранного пакета. Не добавлять все декодеры и asset tools автоматически.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-AP01 | Pipeline Strategy | Offline authoring and static runtime assets |
| TS-AP02 | Authoring Tools | Blender 4.5 LTS |
| TS-AP03 | Model Format | glTF 2.0 GLB first |
| TS-AP04 | Coordinate and Geometry Contract | Meter-scale validated local frames |
| TS-AP05 | Asset and Domain Separation | Stable definitions and independent asset mappings |
| TS-AP06 | Modular Geometry | Reusable modular assets |
| TS-AP07 | Materials | Stylized metallic-roughness PBR |
| TS-AP08 | Textures and Color Space | Role-aware PNG/JPEG and color management |
| TS-AP09 | Texture Budget | Scalable texture tiers and measured memory |
| TS-AP10 | Texture Compression | KTX2/Basis Universal conditional optimization |
| TS-AP11 | Geometry Compression | Meshopt first candidate, uncompressed baseline |
| TS-AP12 | Animation and Rigging | glTF clips plus state-driven visual animation |
| TS-AP13 | UI and Auxiliary Assets | SVG, PNG/WebP and self-hosted fonts |
| TS-AP14 | Audio Pipeline | WAV source, PCM short loops and compressed delivery |
| TS-AP15 | Manifest and Versioning | Local manifest and reproducible export metadata |
| TS-AP16 | Static Delivery and Repository | Same-origin base-path-safe static resources |
| TS-AP17 | Loading and Failure | Grouped preload and explicit readiness |
| TS-AP18 | Resource Lifetime | Owned cache and explicit disposal |
| TS-AP19 | Validation and Provenance | Validated exports and license inventory |
| TS-AP20 | Verification and Budgets | Risk-first real asset validation |

## 4. Решения

### 5.15.1. Pipeline Strategy (TS-AP01)

- A. Runtime reads authoring projects.
- B. Mandatory cloud asset platform.
- C. Custom proprietary binary format.
- D. Offline authoring and static runtime assets.

**Принято:** D. Разделять редактируемые исходники, воспроизводимый экспорт, проверку, оптимизацию и runtime delivery. Основной путь локальный, без обязательных платных сервисов, CDN или backend. Сохранять связь версии исходника с экспортом и параметрами обработки. Не создавать все ресурсы процедурно в браузере, если это не обосновано. Game не зависит от графических/аудиоформатов; физические и предметные определения остаются отдельными.

### 5.15.2. Authoring Tools (TS-AP02)

- A. Proprietary DCC required.
- B. Browser-only model editor.
- C. Own model editor.
- D. Blender 4.5 LTS.

**Принято:** D. Blender 4.5.17 LTS (2026-11-24) — кандидат для hard-surface, UV, PBR, rigging, clips, экспортера glTF. Выбор стабильной LTS, не заявление о latest Blender. .blend сохраняется с нужными исходниками и ссылками. GPL Blender не распространяется автоматически на созданные художественные файлы; права на сторонние материалы проверяются отдельно. Blender не runtime dependency; точные версии и настройки экспорта фиксируются при производстве. Audacity — необязательный редактор звука, без фиксации версии; не требовать платных инструментов.

### 5.15.3. Model Format (TS-AP03)

- A. FBX runtime.
- B. OBJ only.
- C. Custom mesh format.
- D. glTF 2.0 GLB first.

**Принято:** D. Основной формат runtime 3D — GLB, glTF 2.0. Использовать GLTFLoader из выбранного Three.js r187 (5.5), не независимый latest addon. GLB упрощает упаковку ресурсов, но может иметь внешние URI; требовать self-contained для основного пути и проверять зависимости. .gltf с отдельными файлами допустим при обосновании переиспользования/размера. FBX/OBJ — опциональный обмен с редакторами, не runtime baseline. Не добавлять загрузчики всех форматов.

### 5.15.4. Coordinate and Geometry Contract (TS-AP04)

- A. Export arbitrary scale and axes.
- B. Treat mesh pivot as COM.
- C. Render mesh determines physical dimensions.
- D. Meter-scale validated local frames.

**Принято:** D. Соблюдать 5.8: right-handed, +Y up, +Z model forward, 1 unit=1 m. Blender Z-up преобразуется экспортом; проверять forward, ориентацию сокетов, origin, local transforms, scale и bounding dimensions. Не применять destructive transforms к rig/animation без проверки. Контролировать normals/tangents, negative scale, triangulation, material slots, UV seams и импортируемую геометрию. В Blender вершины и glTF vertices могут различаться из-за UV/normal splits; считать runtime triangles/vertices. Точные размеры деталей — Game definitions, а не mesh metadata.

### 5.15.5. Asset and Domain Separation (TS-AP05)

- A. Load Game rules from arbitrary glTF extras.
- B. Generate colliders from every visual mesh.
- C. Use file paths as entity IDs.
- D. Stable definitions and independent asset mappings.

**Принято:** D. Предметные определения содержат необходимые физические размеры, mass, collision shapes, sockets, ports и rules независимо от визуальных ресурсов. Presentation mapping связывает устойчивый definition/asset key с моделью, материалом, thumbnail и звуками. glTF extras/markers могут быть authoring aid, не безусловный источник игровых свойств. Импорт, проверка и преобразование нужных данных — контролируемый процесс до runtime. Не импортировать URL, GLTFLoader, render mesh или audio data в Game. Точная схема ID и каталога — 6/5.16.

### 5.15.6. Modular Geometry (TS-AP06)

- A. Unique mesh per placed part.
- B. One baked model for every user machine.
- C. Full dynamic geometric fracture.
- D. Reusable modular assets.

**Принято:** D. Модели отдельных компонентов и окружения, повторно используемые геометрии/материалы, согласованные pivot/attachment references. Составные машины визуализируются комбинацией деталей; не создавать готовый GLB для каждой пользовательской машины. Учитывать InstancedMesh, batch compatibility и повреждения без обязательной деформации. Для движущихся механизмов отделять необходимые визуальные части; их трансформации следуют Game. Кандидатный набор MVP не расширяется. Проверить производительность фактических сцен, а не только одной модели.

### 5.15.7. Materials (TS-AP07)

- A. Export arbitrary Blender shader graph.
- B. Unique material for every component.
- C. Texture-only representation.
- D. Stylized metallic-roughness PBR.

**Принято:** D. Сохранить AD-MAT01–14 и 5.5: glTF metallic-roughness, MeshStandardMaterial как основной кандидат, shared material families, controlled emission и cosmetic variants. BaseColor, metallic, roughness, normal, occlusion и emissive maps по необходимости, не обязательный полный набор для каждого объекта. Сложные Blender nodes запекать или адаптировать к поддерживаемым glTF material features; не считать экспорт точной копией offline render. Визуальный metallic не определяет массу/прочность; emission не означает фактическую энергию. Проверять gamma, lighting и читаемость.

### 5.15.8. Textures and Color Space (TS-AP08)

- A. All textures tagged sRGB.
- B. PNG for everything regardless of role.
- C. Use lossy JPEG for normal maps by default.
- D. Role-aware PNG/JPEG and color management.

**Принято:** D. Core glTF baseline — PNG/JPEG. Lossless PNG для alpha, data maps и точных значений; JPEG для подходящих непрозрачных color textures при визуально допустимой компрессии. BaseColor/emissive RGB — sRGB; normal, roughness, metallic, occlusion — non-color/linear data, без ошибочной sRGB conversion. При alpha BaseColor alpha остаётся линейным. Packed ORM: R occlusion, G roughness, B metallic, при совместимых UV и назначении. Не требовать packing всех карт. WebP для UI или glTF extension только после проверки. Исходники высокого качества хранить отдельно; не повторно сжимать lossy экспорт как master.

### 5.15.9. Texture Budget (TS-AP09)

- A. 4K maps on every part.
- B. One fixed resolution.
- C. Use disk size as VRAM estimate.
- D. Scalable texture tiers and measured memory.

**Принято:** D. Начальные кандидаты по роли: 256/512 px для небольших общих карт, 512/1024 для деталей, 1024/2048 для необходимых крупных или hero surfaces. Не утверждать размер всех ассетов, texel density или total VRAM. Переиспользовать material maps, mipmaps, atlas только при пользе; учитывать UV bleed, padding, sampling и material differences. RGBA8 1024² ≈4 MiB base, ≈5.33 MiB с полной mip chain без overhead; JPEG/PNG file size не равно GPU memory. Измерять textures/triangles/draw calls в реальных сценах. Точные budgets — 5.21/8.

### 5.15.10. Texture Compression (TS-AP10)

- A. Mandatory KTX2 for first asset.
- B. Assume universal GPU format.
- C. Compress every map identically.
- D. KTX2/Basis Universal conditional optimization.

**Принято:** D. Кандидат после uncompressed baseline: KHR_texture_basisu, KTX2Loader.detectSupport(renderer), локально поставляемый совместимый transcoder. ETC1S — кандидат для подходящих color maps, UASTC — кандидат для normal/data maps с требованием качества. Проверять color metadata, mipmaps, supported GPU format, fallback/transcode cost и decoded/GPU memory. KTX2 container сам по себе не гарантирует GPU compression на каждом устройстве. Не делать mandatory decoder/CDN или включать все кодеки. Сравнить качество и суммарный delivery size, включая WASM/worker. Конкретный профиль, tool version и licenses — 5.19/11.

### 5.15.11. Geometry Compression (TS-AP11)

- A. Always Draco and Meshopt together.
- B. Quantize without tolerance checks.
- C. Assume compressed geometry improves FPS.
- D. Meshopt first candidate, uncompressed baseline.

**Принято:** D. EXT_meshopt_compression + MeshoptDecoder — ведущий кандидат при необходимости уменьшения geometry payload; сверить поддерживаемые extensions и pinned loader. Draco/KHR_draco_mesh_compression — альтернативный кандидат, не обязательная пара декодеров. glTF Transform CLI — offline optimization candidate, не runtime dependency. Dedup/prune/quantization/simplification проверять на UV, normals, animation, names/markers, dimensions и visual quality; не удалять важные anchors. Не считать сжатие уменьшением decoded geometry или draw calls автоматически. Сравнить decode time, CPU, file size и общий overhead.

### 5.15.12. Animation and Rigging (TS-AP12)

- A. Pre-baked animation for complete user machines.
- B. Animation frames trigger authoritative hit.
- C. Full IK/ragdoll mandatory.
- D. glTF clips plus state-driven visual animation.

**Принято:** D. Сохранить Hybrid Functional Animation (ADD 3.14). Skeletal clips и AnimationMixer для нужных движений оператора/инструментов; transform animations и procedural motion по фактическому состоянию механизмов. Клипы не управляют правилами урона, физическим персонажем или временем Game. Контролировать skeleton compatibility, axes, skin weights, clip names, looping, root motion и переходы. Root motion не перемещает Game body автоматически. Не обещать весь набор clips, IK или motion capture. Проверять restore, split и equipment changes.

### 5.15.13. UI and Auxiliary Assets (TS-AP13)

- A. Use huge PNG for all icons.
- B. Embed arbitrary SVG from imports.
- C. Require remote font service.
- D. SVG, PNG/WebP and self-hosted fonts.

**Принято:** D. Lucide и собственные функциональные SVG (5.11), raster thumbnails PNG/WebP, PNG когда нужна точность/alpha, JPEG для подходящих изображений. SVG доверенные build-time resources; не вставлять непроверенный пользовательский markup. WOFF2 — кандидат web delivery при выборе конкретного шрифта и лицензии 5.18. Системный fallback, локальная доставка, glyph coverage и размеры. HDR environment map (.hdr или иной поддерживаемый формат) — необязательный ресурс по нуждам освещения, не обязательный новый loader. Не создавать финальные брендовые файлы здесь.

### 5.15.14. Audio Pipeline (TS-AP14)

- A. MP3 for every loop including gapless needs.
- B. Ship all studio masters.
- C. Require browser audio encoding.
- D. WAV source, PCM short loops and compressed delivery.

**Принято:** D. Редактируемые аудиоисточники WAV PCM, кандидат master 48 kHz/24-bit; runtime короткие/точно зацикленные эффекты PCM WAV (кандидат 16-bit mono 44.1/48 kHz) при приемлемом размере. MP3 — основной compressed candidate для более длинных звуков, Opus в Ogg/WebM — альтернативная оптимизация после проверки реального decodeAudioData на целевых браузерах. Не требовать дублировать все форматы. Mono для большинства spatial sources, stereo для подходящих ambience/UI. Проверять clipping, loop seams, resampling, latency, loudness и decoded memory; MP3 encoder delay/padding не гарантирует точную петлю. Audacity локальный кандидат. Музыка не утверждается.

### 5.15.15. Manifest and Versioning (TS-AP15)

- A. Hardcode arbitrary URLs in every component.
- B. Fetch mutable remote asset registry.
- C. Use runtime filenames as stable IDs.
- D. Local manifest and reproducible export metadata.

**Принято:** D. Кандидат локального типизированного manifest: stable asset key, runtime URL, kind, dependencies, version/hash, size и сведения о происхождении в подходящих metadata. Отделять build content hashes от предметного ID, cache key и Game version. Не утверждать схему JSON/API. Фиксировать authoring/export settings и версии toolchain, проверять воспроизводимость в допустимых пределах (не обещать byte-identical DCC output). Не создавать manifest generator сейчас. Согласованность release assets и code обязательна.

### 5.15.16. Static Delivery and Repository (TS-AP16)

- A. Use external CDN for mandatory files.
- B. Assume root-relative paths work everywhere.
- C. Deploy Git LFS pointer files.
- D. Same-origin base-path-safe static resources.

**Принято:** D. Runtime assets поставляются в статическом build на GitHub Pages. Vite candidate 5.19: imported URLs/build hashing или явно base-aware public assets; не закреплять build config до 9. Проверять case-sensitive paths, MIME, decoder paths, root/project base path и реальные файлы, не LFS pointers. GitHub Pages не обслуживает Git LFS как обычные опубликованные файлы; не выбирать LFS обязательным, возможная материализация в CI требует отдельной проверки квот/политики. Не публиковать .blend/masters в runtime site. Следить за repo/Pages size и bandwidth (5.2/5.21); большие исходники — отдельная политика хранения позже, без платной инфраструктуры по умолчанию.

### 5.15.17. Loading and Failure (TS-AP17)

- A. Load every asset at boot.
- B. Start mandatory scene while required data missing.
- C. Silently substitute missing gameplay definitions.
- D. Grouped preload and explicit readiness.

**Принято:** D. Различать bootstrap UI, необходимые ресурсы выбранного игрового контекста, optional/cosmetic и lazy resources. Загружать ограниченными группами, показывать реальные этапы/progress без ложного процента при неизвестном total; дедуплицировать in-flight loads. Required domain data валидируется до готовности Game; визуальный placeholder допустим только при сохранении читаемости/доступности и правил. Не скрывать ошибки обязательных ассетов. Retry/cancel поддерживаемых загрузок, stale completion и частичные ошибки — 6. Game не ждёт decode/render completion как условие выполнения правил. Solo offline после доступности всех необходимых ресурсов, не гарантировать cold start или reload offline; Service Worker не обязателен.

### 5.15.18. Resource Lifetime (TS-AP18)

- A. Dispose geometry on any instance removal.
- B. Keep decoded resources forever.
- C. Rely on browser GC for GPU memory.
- D. Owned cache and explicit disposal.

**Принято:** D. Переиспользовать loaded/decoded geometry, material, textures и audio buffers; создавать необходимые per-instance state отдельно. Учитывать shared ownership, release after last use, eviction budgets и session/application scope. Явно dispose GPU resources, loaders/workers и temporary previews; Material.dispose не освобождает texture автоматически, ImageBitmap close только после завершения использования. Skinned model clone при необходимости проверять skeleton/material sharing. Очистить audio buffers/voices по 5.14, не считать JS GC единственным механизмом. Context loss/reload не должны менять Game. Конкретный cache/ref-count design — 6/11, не обязательный универсальный framework.

### 5.15.19. Validation and Provenance (TS-AP19)

- A. Trust every exported asset.
- B. License assumed from download availability.
- C. Only validate filename extension.
- D. Validated exports and license inventory.

**Принято:** D. Khronos glTF Validator — выбранное направление offline validation (CLI/npm candidate); glTF Transform CLI и Khronos KTX tools — optional optimization candidates. Проверять glTF schema/extensions, URIs, dimensions, animation, texture slots, file signatures, missing resources и project budgets; validator не заменяет visual/semantic QA и не делает произвольный upload безопасным. MVP не расширяется до импорта пользовательских GLB. Для каждого внешнего ассета фиксировать source URL/author/license/version, attribution, modifications и разрешённость распространения; предпочтение own/CC0/разрешённым лицензиям с соблюдением условий. Не использовать неизвестные, NC/ND или editorial-only assets без отдельной проверки применимости. Проверить tool/decoder notices, шрифты и trademark отдельно. Точные версии CLI и лицензии фактических пакетов — 5.19/5.22/9/15.

### 5.15.20. Verification and Budgets (TS-AP20)

- A. Assume GLB compression solves performance.
- B. One synthetic benchmark only.
- C. Install all tools and generate final assets now.
- D. Risk-first real asset validation.

**Принято:** D. Будущие проверки: reference export round-trip, units/axes/socket poses, shader/texture correctness, clips, geometry/texture compression comparison, actual load/decode/instantiate time, GPU/CPU/decoded memory, static Pages base path, offline after readiness, cache sharing/cleanup, context loss, audio loops and licensing. Сцены: повторяющиеся детали, оператор, RP-01, динамические машины и разрушение. Измерить cold/warm loads, transfer bytes including decoders, p95 frame/tick impact. Бюджеты 5.21/8, практические проверки 11/13. Не утверждать final polycount, total package size или качество без замеров. Не устанавливать Blender/npm packages, не создавать финальные ассеты на этапе 5.

## 5. Концептуальный pipeline (не структура проекта)

Authoring source (.blend, texture/audio masters, SVG) → controlled export (GLB, images, audio) → validation → optional measured optimization → runtime asset set + manifest → static build → resource loading/cache → Three.js/Web Audio/Vue presentation. Отдельный поток проверенных domain definitions используется Game. Визуальная модель не является authoritative physical object. Конкретная структура папок, команды и CI — 6/9/14; создание ресурсов — 11.

| Тип ресурса | Исходник | Runtime |
| --- | --- | --- |
| Деталь/окружение | .blend | .glb |
| Оператор | .blend rig + clips | .glb skin/animations |
| Color textures | Lossless/editable master | PNG/JPEG, conditional KTX2 |
| Data maps | Lossless master | PNG, conditional KTX2 |
| UI | SVG/editable source, raster master | SVG/PNG/WebP |
| Audio | WAV PCM | WAV PCM / MP3; optional Opus |
| Fonts | Licensed source/distribution package | WOFF2 candidate, local fallback |
| Domain definitions | Typed validated data | Independent Game data (schema later) |

## 6. Кандидатные профили

| Параметр | Начальный кандидат | Статус |
| --- | --- | --- |
| Small shared textures | 256/512 px | Test candidates |
| Part material textures | 512/1024 px | Test candidates |
| Large/hero surfaces | 1024/2048 px only if needed | Test candidates |
| Texture formats | PNG/JPEG baseline | KTX2 later if justified |
| Geometry | No compression baseline | Meshopt/Draco comparison |
| Audio masters | WAV PCM 48 kHz/24-bit | Candidate |
| Short/precise loop playback | PCM WAV 16-bit mono 44.1/48 kHz | Candidate subject to size |
| Long playback | MP3 | Opus alternative subject to decoding |
| Total assets, triangles, memory, preload time | Not set | 5.21/8 |

Один RGBA8 texture 1024×1024: 4 MiB без mipmaps, около 5.33 MiB с полной цепочкой. Это арифметическая оценка, не измерение GPU. Суммарный budget учитывает уникальные shared textures, geometry buffers, render targets, decoded audio, WASM, JS heap и возможные временные копии. Не суммировать одинаковый ресурс как отдельный файл на каждую игровую деталь. Transfer bytes, decoded memory и GPU allocation — разные метрики.

## 7. Матрица будущих проверок

| Сценарий | Критерий |
| --- | --- |
| Blender export | Actual GLB, units, axes, pivot, UV, normals, dimensions |
| Domain separation | Game без model/texture/audio imports; definitions validated |
| GLB validator | No unresolved errors, required extensions supported; warnings triaged |
| Material quality | Color space, ORM, alpha, emission, readability |
| Reuse | Shared models/materials across repeated parts; dynamic separation |
| Compression | Size including decoder, decode time, quality, GPU/CPU memory |
| Animation | Clips/rig, actual state, restore, equipment, no root motion authority |
| Audio | Actual codec decode, loop seams, mono/stereo, memory and clipping |
| Static deploy | Base path, MIME, case-sensitive URLs, real files, no required CDN |
| Load lifecycle | Progress/error/cancel/stale completion, grouped readiness |
| Offline | Solo after required assets available; cold start not promised |
| Resource lifetime | Shared ownership, repeated sessions, disposal, context recovery |
| Provenance | Source/license/attribution and release notices |
| Performance | Cold/warm loading, peak memory, frame/tick impact on RP-01 and machines |

Все проверки запланированы. 5.20/5.21 — инструменты и бюджеты, 8 — приоритеты, 11/13 — практические проверки.

## 8. Источники

Документальное исследование 2026-12-06. Наличие документации не доказывает совместимость конкретного экспорта и pinned runtime.

| ID | Источник | Основание |
| --- | --- | --- |
| AP01 | [Blender 4.5 LTS](https://www.blender.org/releases/4-5/) | 4.5.17, 2026-11-24 |
| AP02 | [Blender license](https://www.blender.org/about/license/) | GPL application; artwork rights separate |
| AP03 | [Blender glTF exporter 4.5](https://docs.blender.org/manual/en/4.5/addons/import_export/scene_gltf2.html), [Khronos exporter repository](https://github.com/KhronosGroup/glTF-Blender-IO) | Export, materials, animations |
| AP04 | [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) | GLB, coordinate conventions, PBR, PNG/JPEG |
| AP05 | [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) | Loader and decoder integration |
| AP06 | [Three.js Color Management](https://threejs.org/manual/pages/color-management.html) | sRGB and non-color textures |
| AP07 | [KTX2Loader](https://threejs.org/docs/pages/KTX2Loader.html), [KHR_texture_basisu](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_texture_basisu/README.md) | Transcoding and extension |
| AP08 | [Khronos KTX artist guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md), [KTX tools](https://github.com/KhronosGroup/KTX-Software/blob/main/tools/ktxtools_mainpage.md) | Texture compression tools and profiles |
| AP09 | [glTF Transform CLI](https://gltf-transform.dev/cli) | Offline transforms, compression |
| AP10 | [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Validation tool |
| AP11 | [MDN image formats](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types), [MIME types](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/MIME_types) | UI formats, delivery |
| AP12 | [MDN audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs) | PCM/MP3/Opus candidate choices |
| AP13 | [Audacity FAQ](https://www.audacityteam.org/faq/) | Optional GPL editor |
| AP14 | [Vite assets](https://vite.dev/guide/assets.html), [production build](https://vite.dev/guide/build) | Asset URLs, base paths |
| AP15 | [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Git LFS limitations](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage) | Repository and deployment constraints |
| AP16 | [Three.js dispose guide](https://threejs.org/manual/pages/how-to-dispose-of-objects.html) | Shared GPU resource lifecycle |

Точные версии необязательных CLI и decoder binaries не зафиксированы; лицензии фактических дистрибутивов и сторонних ресурсов проверить при выборе/установке. Ссылки на текущие docs не заменяют проверку pinned exporter/runtime.

## 9. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-APR01 | Несогласованные размеры, оси, pivots и sockets | Критический | 6, 11, 13 |
| TS-APR02 | Визуальные ассеты становятся источником игровых правил | Критический | 6, 11, 12 |
| TS-APR03 | Ошибки PBR/color spaces и нечитаемые материалы | Высокий | 11, 13 |
| TS-APR04 | Texture/geometry compression ломает качество или loader | Высокий | 5.19, 11, 13 |
| TS-APR05 | Декодированные ресурсы превышают memory budgets | Высокий | 5.21, 11, 13 |
| TS-APR06 | Shared GPU resources освобождаются преждевременно или текут | Высокий | 6, 11, 13 |
| TS-APR07 | Base path, MIME, external URI или LFS pointers | Высокий | 9, 14, 15 |
| TS-APR08 | Загрузка обязательных ресурсов ошибочно считается завершённой | Высокий | 6, 11 |
| TS-APR09 | Несовместимость audio decode/loops | Высокий | 11, 13 |
| TS-APR10 | Нарушение лицензий, provenance или notices | Высокий | 5.22, 11, 15 |
| TS-APR11 | Рост repo/Pages delivery и затрат на хранение | Высокий | 5.21, 8, 9 |
| TS-APR12 | Невоспроизводимый export или несовместимые версии | Высокий | 5.19, 9, 11 |

Все риски открыты. Не считать GLB validation подтверждением физической модели, производительности или права на распространение.

## 10. Итог

20 решений TS-AP01–TS-AP20. Blender 4.5.17 LTS (кандидат), GLB/glTF 2.0, GLTFLoader, Stylized PBR, PNG/JPEG, условные KTX2/Basis и Meshopt, гибридная анимация, SVG/PNG/WebP, WAV PCM и compressed audio candidate, статическая доставка, validation и явный lifecycle. Выбор инструментов, форматов и стартовых профилей выполнен самостоятельно в рамках делегированного шага. Не утверждены exact versions optional CLI, окончательные бюджеты, схемы, файлы и шрифты. Ассеты, прототипы, код, зависимости и инфраструктура не создавались и не изменялись. Практические тесты не проводились.

Этап 5: 15/22 (68,18%), 278 решений суммарно, 16 документов с планом. Следующий — 5.16 Storage & Serialization после сообщения «Дальше».
