# 5.6 — Physics Engine

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** Rapier 3D условно выбран как основной физический движок; критическая пригодность для структурных нагрузок, перестроения составных тел и восстановления ожидает разрешённых прототипов.
**Основания:** [Plan](00-tech-stack-plan.md), [Technical Requirements](01-technical-requirements.md), [Target Platform](02-target-platform.md), [Programming Language](03-programming-language.md), [Engine Strategy](04-game-engine-strategy.md), [Rendering](05-rendering-engine.md), [Construction](../02-game-design/04-construction-system.md), [Physics](../02-game-design/06-physics-system.md), [Damage & Destruction](../02-game-design/11-damage-and-destruction.md), [Anomalies](../02-game-design/12-anomalies.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Выбрать автономно управляемый 3D rigid-body solver для TypeScript Game, без зависимости от Three.js, UI, браузерного ввода и сети. Сохранять утверждённые GD-P09–P11: агрегацию жёстко соединённых компонентов, приближённые структурные нагрузки (включая собственный вес и усилия механизмов) и локальное перестроение при объединении/разделении. Не подменять нагрузочное разрушение исключительно повреждениями от контактов. Не утверждать точные алгоритмы, формулы, API, частоты, бюджеты, сетевой режим или топологию всех типов механизмов. Не устанавливать зависимости и не создавать прототипы.

## 2. Сравнение

| Критерий | Rapier JS | JoltPhysics.js | Ammo.js | Cannon-es |
| --- | --- | --- | --- | --- |
| Runtime | Rust/WASM | C++/WASM | C++/Emscripten JS/WASM | JS/TS |
| Версия npm, где проверена | 0.21.0 | 1.1.2 | Не фиксируется | 0.20.0 |
| Лицензия ядра | Apache-2.0 | MIT | zlib (проверять сборку Bullet) | MIT |
| Типы и автономный world | Да | Да, bindings | Зависят от конкретной сборки | Да |
| Rigid bodies, compound shapes, joints | Да | Да | Да | Да |
| Моторы, пружины, ограничения | Да; детали API проверять | Да; проверять JS bindings | Да в Bullet; проверять bindings | Базовые constraints, hinge motor, spring |
| Явное управление шагом | Да | Да | Да | Да |
| Контакты и запросы | Да | Да, проверять покрытие JS API | Да, проверять bindings | Да |
| Реакции соединений | Публичный ImpulseJoint JS не подтверждает чтение полного solver impulse | Native GetTotalLambda*; доступность в выбранном JS build не доказана | Возможности Bullet не равны доступности в Ammo | Проверять equation/multiplier и достаточность |
| Snapshot / restore | World.takeSnapshot / restoreSnapshot | Native SaveState/RestoreState; полноту JS API и топологию проверять | Полный переносимый JS snapshot не подтверждён | Собственная реконструкция, полнота не подтверждена |
| Производительность и устойчивость машин | Не измерены | Не измерены | Не измерены | Не измерены |

Rapier предпочтителен по ясному TypeScript API, самостоятельному World, документированной сериализации физического состояния и простому пути интеграции. Jolt — сильная резервная альтернатива, особенно для доступа к реакциям constraints, но C++-возможности не считаются автоматически доступными в JoltPhysics.js. Ammo требует проверки конкретного дистрибутива и ручного управления объектами. Cannon-es имеет простой JS/TS API, но стабильный пакет 0.20.0 и отсутствие подтверждённого полного snapshot повышают риск. Сравнение качественное, не benchmark.

Обязательные фильтры: standalone, desktop web, отсутствие обязательных платных сервисов и cross-origin isolation, лицензия, контролируемый шаг, возможность реалистичного пути к GDD. Последний фильтр условный: структурная модель и перестроение не доказаны. Не выдавать условный выбор за доказанную работоспособность.

### Версии и варианты сборки

На дату исследования npm latest для @dimforge/rapier3d и @dimforge/rapier3d-compat — 0.21.0. Выбран кандидат @dimforge/rapier3d-compat@0.21.0 (WASM встроен в JS в base64, что упрощает доставку, но может увеличить объём JS и время инициализации). Обычный @dimforge/rapier3d@0.21.0 — кандидат альтернативной упаковки, если toolchain корректно доставляет WASM и измерения оправдывают замену. Не устанавливать оба. Детерминированные и SIMD-варианты доступны, но не выбраны. npm описывает стандартную сборку как отличную от deterministic-варианта; широкая формулировка руководства о детерминизме не является гарантией для любого пакета. В 5.19/5.22/9 проверить точные версии, экспорт, типы, лицензии и сборку. Rust release version не равен npm version. Старый rapier.js архивирован после переноса TS bindings в dimforge/rapier/typescript; это не означает прекращение разработки bindings. Не использовать архивный master как источник новых API без проверки версии.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-PE01 | Solver | Rapier 3D Conditional Selection |
| TS-PE02 | Пакет | Single-thread Compatible WASM Build |
| TS-PE03 | Граница | Game-owned Standalone Physics |
| TS-PE04 | Шаг | Explicit Fixed-step World |
| TS-PE05 | Тела | Static, Dynamic & Kinematic Bodies |
| TS-PE06 | Коллизии | Primitive & Compound Colliders |
| TS-PE07 | Масса | Consistent Mass and Inertia |
| TS-PE08 | Агрегация | Rigid Groups with Component Identity |
| TS-PE09 | Ограничения | Configurable Mechanical Joints |
| TS-PE10 | Приводы | Energy-aware Motors & Forces |
| TS-PE11 | Нагрузки | Approximate Structural Load Model |
| TS-PE12 | Разрушение | Game-owned Break Decisions |
| TS-PE13 | Топология | Local Merge & Split |
| TS-PE14 | Контакты | Contact Events & Impact Attribution |
| TS-PE15 | Фильтрация | Collision Groups & Sensors |
| TS-PE16 | Устойчивость | Selective CCD & Solver Tuning |
| TS-PE17 | Персонаж | Controller Candidates with Physical Interaction |
| TS-PE18 | Транспорт | User-built Physical Mechanisms |
| TS-PE19 | Поля | Explicit Local Force Modifiers |
| TS-PE20 | Запросы | Physics Queries for Game Validation |
| TS-PE21 | Состояние | Physics Snapshot + Domain State |
| TS-PE22 | История | Versioned Controlled Recovery |
| TS-PE23 | Lifecycle | Explicit WASM Resource Ownership |
| TS-PE24 | Проверка | Critical Feasibility Gates & Fallback |

## 4. Решения

### 5.6.1. Solver (TS-PE01)

- A. JoltPhysics.js.
- B. Ammo.js.
- C. Cannon-es or custom solver.
- D. Rapier 3D Conditional Selection.

**Принято:** D. Rapier 3D — основной выбор; JoltPhysics.js — резерв при блокирующем результате. Не добавлять два физических solver одновременно. Отсутствие полноценного публичного JS доступа к реакциям joints и неизвестная стоимость структурной модели явно остаются риском; переход к Jolt потребует отдельного исследования именно JavaScript bindings и пересогласования.

### 5.6.2. WASM Distribution (TS-PE02)

- A. Mandatory native build.
- B. Mandatory WASM threads.
- C. Multiple distributions at runtime.
- D. Single-thread Compatible WASM Build.

**Принято:** D. Кандидат @dimforge/rapier3d-compat@0.21.0, штатная асинхронная инициализация WASM перед созданием World. Не требовать SharedArrayBuffer или cross-origin isolation. Отдельная WASM-доставка через обычный пакет может быть предпочтительнее после проверки сборки, MIME, кэша, загрузки и размера. Детерминированная сборка не утверждена автоматически. Пакеты не установлены.

### 5.6.3. Game Boundary (TS-PE03)

- A. Renderer-owned physics.
- B. Network-owned physics.
- C. Expose all solver internals in public Game API.
- D. Game-owned Standalone Physics.

**Принято:** D. Game управляет предметной симуляцией с Rapier World как внутренним ресурсом. Three.js только отображает результаты. Допускается целевой адаптер без универсальной обёртки каждого метода. Игровые ID и правила не зависят от solver handles, UI, DOM или сети. Точные контракты — 6.

### 5.6.4. Simulation Step (TS-PE04)

- A. Render delta.
- B. Independent physics clock uncontrolled by Game.
- C. Mandatory variable step.
- D. Explicit Fixed-step World.

**Принято:** D. Использовать управляемый World.step и timestep, фиксированное игровое время с возможными подшагами и измеряемой стоимостью. Обновления приводов, воздействий, событий и топологии должны согласовываться с шагом. Частоты, подшаги, порядок систем, clock и worker boundary — 5.9/6/8. Не обещать одинаковую симуляцию от одного только fixed step.

### 5.6.5. Rigid Bodies (TS-PE05)

- A. Dynamic only.
- B. Static scenery as moving bodies.
- C. Kinematic-only vehicles.
- D. Static, Dynamic & Kinematic Bodies.

**Принято:** D. Использовать fixed/dynamic/kinematic возможности Rapier по предметной роли. Kinematic position/velocity control не является обычной реакцией на силы; не заменять физическую машину телепортацией. Политика перевода типа, стабилизации при редактировании и персонажа уточняется. Отложенные soft bodies не требуются.

### 5.6.6. Colliders (TS-PE06)

- A. Render mesh equals collision shape.
- B. Every dynamic body uses arbitrary concave trimesh.
- C. Single collider per entire machine.
- D. Primitive & Compound Colliders.

**Принято:** D. Примитивы, convex shapes, несколько коллайдеров на rigid body; trimesh/heightfield для подходящего окружения после проверки. Коллайдеры имеют локальное размещение и связь с компонентами. Проверять стоимость и адресуемость отдельных деталей в составном теле. Визуальный LOD не меняет физические формы. Конкретные формы и допуски — 6/11.

### 5.6.7. Mass Properties (TS-PE07)

- A. Uniform mass per component.
- B. Use mesh pivot as center of mass.
- C. Add explicit mass on top of collider mass without accounting.
- D. Consistent Mass and Inertia.

**Принято:** D. Согласованно вычислять/назначать массу, центр массы и инерцию из физических свойств и конфигурации. Rapier позволяет использовать density/mass и дополнительные mass properties; не удваивать массу коллайдеров. Проверять recomputation, массу при добавлении и удалении, локальные координаты, угловое движение. Различать инерцию и гравитационное воздействие.

### 5.6.8. Rigid Aggregation (TS-PE08)

- A. One body for every component permanently.
- B. One rigid body for every whole machine including movable joints.
- C. Visual grouping only.
- D. Rigid Groups with Component Identity.

**Принято:** D. Сохранять GD-P09: жёсткие группы автоматически агрегируются в составные тела при сохранении отдельных игровых компонентов и связей. Ведущий способ — несколько коллайдеров на тело; шарнирные части остаются отдельными телами. Физический handle не заменяет ID детали. Внутри одного тела solver не вычисляет реакции внутренних жёстких связей. Граф, локальные группы, построение коллайдеров и edge cases — 6/11, не выбирать алгоритм заранее.

### 5.6.9. Mechanical Joints (TS-PE09)

- A. Fixed joints for every connection.
- B. Custom constraint solver.
- C. Visual-only hinge.
- D. Configurable Mechanical Joints.

**Принято:** D. Rapier JointData и impulse joints: fixed, revolute, prismatic, spherical, spring, rope, generic как доступные инструменты, не обязательный полный каталог. Revolute — кандидат шарнира/колеса, prismatic — направляющей, spring — упругого соединения. Многотельные joints исследовать лишь при пользе и совместимости с произвольной топологией. Проверять локальные anchors/axes, limits, motors, циклы, contactsEnabled и стабильность. Конкретные API проверять по установленной версии.

### 5.6.10. Motors (TS-PE10)

- A. Set wheel velocity directly as normal actuation.
- B. Unlimited motor power.
- C. Physics engine owns energy rules.
- D. Energy-aware Motors & Forces.

**Принято:** D. Моторы ограничений, силы, моменты и импульсы являются средствами физического исполнения; энергия и управляющие сигналы принадлежат Game. Проверять configureMotorVelocity/Position, motor model, max force на конкретном API и соответствие доступной мощности. Ограничение усилия двигателя не равно измерению фактической реакции соединения или расходу энергии. Не утверждать формулу преобразования электрической энергии и механической работы.

### 5.6.11. Structural Loads (TS-PE11)

- A. Native breakable joints assumed available.
- B. Only collision damage.
- C. Full FEM in MVP.
- D. Approximate Structural Load Model.

**Принято:** D. Сохранить GD-P10 и GD-DD07: приблизительная модель нагрузок по компонентам и связям, учитывающая собственный вес, внешние воздействия, кручение и усилия устройств. Публичный JS ImpulseJoint API на дату исследования не показывает метод чтения полного solver reaction impulse; не переносить Rust/C/Bevy API в JS. ContactForceEvent относится к контактам коллайдеров, а не реакциям joint. Для внутренних связей compound body прямой solver reaction отсутствует независимо от движка.

Кандидатные входы: контактные импульсы, приложенные силы/моменты, масса, положение центра масс, движение, команды приводов, конфигурация графа. Распределение по альтернативным путям, статическая опора, циклы и численные допуски остаются исследованием. Не обещать точную силу по одному изменению скорости; не называть оценку инженерным расчётом. При невозможности реализовать приемлемую нагрузочную модель требуется пересмотр технологии/алгоритма, а не молчаливое исключение механики.

### 5.6.12. Break Decisions (TS-PE12)

- A. Solver alone owns damage.
- B. Break every joint on any contact.
- C. Remove visual mesh only.
- D. Game-owned Break Decisions.

**Принято:** D. Game определяет повреждение и допустимый разрыв по состоянию связей, нагрузкам и правилам. World.removeImpulseJoint — средство удаления физического constraint, а не автоматическая модель прочности. Для внутренней жёсткой связи изменить граф и при необходимости перестроить физическую группу. Проверять оставшиеся пути удержания, повреждения и функциональные связи. Не изменять мир в неподдерживаемом callback/во время solver step; порядок безопасных изменений — 6.

### 5.6.13. Merge & Split (TS-PE13)

- A. Reset velocities at every topology edit.
- B. Rebuild the whole world for each change.
- C. Always split at every broken edge.
- D. Local Merge & Split.

**Принято:** D. Сохранять GD-P11: локально перестраивать затронутые физические группы. После разрыва при наличии альтернативного жёсткого пути тело может остаться единым. При разделении ориентир физической непрерывности — скорость центра новой группы v_new = v_old + omega × (r_new - r_old) при мгновенном разделении жёстко движущегося тела до дополнительных воздействий. При объединении учитывать суммарный линейный и угловой импульс, новые mass properties, потери/работу и игровые правила. Это ориентиры, не полный алгоритм.

Проверить смену collider parent, локальных transforms, связанных joints, handles и состояния контактов. Не обещать сохранение solver warm-start cache после перестроения. Не восстанавливать прочность, энергию или сигналы за счёт изменения физического представления.

### 5.6.14. Contact Data (TS-PE14)

- A. Damage equals collision start event.
- B. Every pair emits unbounded events.
- C. Contact force equals joint stress.
- D. Contact Events & Impact Attribution.

**Принято:** D. Использовать EventQueue, collision/contact-force events и contact manifolds как документированные средства. ActiveEvents и пороги включать осознанно. Contact-force events агрегируют контакты пары коллайдеров за шаг; не считать их точной силой в каждом внутреннем соединении. Для воздействия учитывать соответствие collider к компоненту, характер импульса и условия, избегать двойного учёта и повторного повреждения по одному событию. Формула damage остаётся открытой.

### 5.6.15. Filtering & Sensors (TS-PE15)

- A. All pairs collide always.
- B. Disable all self collisions blindly.
- C. Sensors represent physical obstacles.
- D. Collision Groups & Sensors.

**Принято:** D. Collision/solver groups, contactsEnabled у joints и sensors — средства различения контактов, сигналов и областей поля. Проверять маски, исключения связанных деталей, корректное поведение отделившихся частей, query filtering и ограничения количества групп. Sensor пересечение не создаёт физический импульс. Правила фильтрации не должны скрыто отключать нужные столкновения.

### 5.6.16. Stability (TS-PE16)

- A. CCD on every body.
- B. Assume solver solves arbitrary mass ratios.
- C. Unlimited iterations.
- D. Selective CCD & Solver Tuning.

**Принято:** D. Сон тел, выборочное CCD, стабильные формы, допустимые отношения масс, управляемые solver iterations/substeps и ограничения корректных параметров — кандидаты настройки. Проверять длинные балки, циклы, большие отношения масс, быстрые столкновения, моторы, пробуждение от аномалии и повторные перестроения. Не менять физические правила через графические presets. Численные параметры не утверждены.

### 5.6.17. Character (TS-PE17)

- A. Visual-only camera collision.
- B. Always use kinematic controller without testing.
- C. Fully simulate ragdoll as required MVP.
- D. Controller Candidates with Physical Interaction.

**Принято:** D. Исследовать динамический управляемый персонаж и Rapier KinematicCharacterController с capsule collider и явными физическими реакциями. Контроллер вычисляет допустимое перемещение и поддерживает взаимодействие с dynamic bodies при настройке; не гарантирует естественную реакцию на произвольную гравитацию. Проверить движение, опору, подвижную платформу, воздействие и поле. Выбор динамической/кинематической модели — после архитектуры и проверок; не подменять согласованную механику.

### 5.6.18. User-built Vehicles (TS-PE18)

- A. Prefabricated vehicle physics only.
- B. Apply velocity to entire machine ignoring joints.
- C. Mandatory raycast vehicle for all constructions.
- D. User-built Physical Mechanisms.

**Принято:** D. Наземные машины состоят из пользовательских деталей, жёстких групп и приводимых constraints. Rapier DynamicRayCastVehicleController — кандидат специального средства, не основа всех пользовательских машин и не обязательная зависимость. Проверять колесо с приводом, рулевой механизм, подвеску, передачу воздействия, отрыв детали и энергетические ограничения. Не обещать реалистичную модель шин без измерений и игрового решения.

### 5.6.19. Local Gravity (TS-PE19)

- A. Change global gravity for every local field.
- B. Teleport objects.
- C. Change inertial mass to imitate gravity.
- D. Explicit Local Force Modifiers.

**Принято:** D. Использовать world gravity, gravityScale и явные силы/моменты. gravityScale масштабирует базовый вектор, а не задаёт произвольное направление. Для однородного эффективного ускорения тела кандидат дополнительной силы F = m(g_eff - s*g_world), где s — активный gravityScale; исключать двойное применение. При неоднородном поле и составных телах исследовать распределение по компонентам и моменты. addForce накапливает силы до resetForces; определить владельца суммарных сил, чтобы не стирать чужие воздействия и не накапливать их бесконтрольно. Проверять границы зоны, сон тел и направление up персонажа. Формула поля, энергия и сочетание эффектов — предмет Game.

### 5.6.20. Queries (TS-PE20)

- A. Renderer raycast authorizes physical action.
- B. Brute force all collider pairs.
- C. Sensors replace all queries.
- D. Physics Queries for Game Validation.

**Принято:** D. World ray/shape casts, intersections и contact queries — средства проверки физической доступности, строительства, датчиков и воздействий. Точные filters и актуальность query после изменения тел/коллайдеров проверять по версии API; визуальный Raycaster не авторизует действия. Не раскрывать недоступную игровую информацию. Параметры запросов и допуски — 6.

### 5.6.21. Snapshot (TS-PE21)

- A. Mesh transforms as state.
- B. Native snapshot equals complete Game.
- C. Only velocities and positions sufficient for every restore.
- D. Physics Snapshot + Domain State.

**Принято:** D. World.takeSnapshot() возвращает бинарный снимок, World.restoreSnapshot() создаёт новый World. Использовать как кандидат внутренней части Game snapshot. Сохранить предметный граф, идентичность, повреждения, энергию, сигналы, параметры, тайминг, необходимые дополнительные controller/event данные. Проверить mapping после restore, валидность handles, stale wrappers, восстановление motor settings, sleeping, constraints, изменение топологии и дальнейшее движение. Не обещать сериализацию внешних callbacks, очередей или контроллеров автоматически.

### 5.6.22. History & Compatibility (TS-PE22)

- A. Unbounded history.
- B. Raw solver bytes as portable permanent Blueprint.
- C. Require deterministic lockstep because WASM.
- D. Versioned Controlled Recovery.

**Принято:** D. Game может хранить собственные предыдущие состояния. Native snapshots считать версионно-зависимыми внутренними данными, не стабильным форматом Blueprint. Не принимать произвольный внешний бинарный snapshot без проверки происхождения, совместимости, размера и необходимых игровых инвариантов. Точная глубина, частота, восстановление и представление — 5.16/6. Детерминированный пакет и необходимость воспроизведения идентичных шагов исследуются по требованиям 7; не вводить сетевые понятия в Game.

### 5.6.23. Resource Lifecycle (TS-PE23)

- A. GC alone.
- B. Keep old World after restoration forever.
- C. Free shared handles without ownership.
- D. Explicit WASM Resource Ownership.

**Принято:** D. Использовать документированное освобождение World, EventQueue и отдельных ресурсов по их API; проверять ownership и избегать double-free/use-after-free. После восстановления не использовать wrappers старого мира. Инициализация, dispose, ошибки и повторный запуск — 6/11. Измерять WASM memory и рост heap, а не обещать немедленное уменьшение выделенной памяти. Не вводить универсальный memory manager без необходимости.

### 5.6.24. Verification & Fallback (TS-PE24)

- A. Documentation proves engineering feasibility.
- B. Choose by benchmark unrelated to assemblies.
- C. Remove load destruction if difficult.
- D. Critical Feasibility Gates & Fallback.

**Принято:** D. До закрепления необратимых архитектурных решений и в первых разрешённых прототипах проверить критические сценарии ниже. Стратегия может быть пересмотрена при доказанной невозможности, неприемлемой устойчивости, стоимости или несовместимости. JoltPhysics.js — резерв, проверить actual JS API реакций, контактов, snapshots, shape mutations и memory management, не только native C++ документацию. Не реализовывать самописный general-purpose solver. Не изменять MVP без согласования.

## 5. Матрица будущих проверок

| Сценарий | Критерий (численные допуски позже) |
| --- | --- |
| Standalone world | Создание, шаг, запросы, dispose без canvas/UI/network |
| Compound body | Масса, COM, инерция, идентичность деталей, локальные collider poses |
| Merge/split in motion | Согласованные скорости, угловое движение, состояние деталей и связи |
| Redundant rigid paths | Разрыв одного ребра не разделяет группу при оставшемся пути |
| Structural loading | Собственный вес, внешние усилия, кручение, циклы и альтернативные пути; приближённая, но предсказуемая нагрузка |
| Driven machine | Колёса, мотор, направляющая, рулевое управление, упругость, отрыв детали |
| Impact | Контактные данные, адресуемость детали, CCD и отсутствие двойной обработки |
| Gravity | Изменение направления/величины, переход через границу, составное тело, сон |
| Character | Опора, подвижные тела, физическая реакция и аномалия |
| Snapshot | Restore нового мира после изменения топологии, повторный шаг, согласованность Game |
| Performance | Разные числа компонентов, rigid groups, constraints, contacts; измерить step time, allocations, память |
| Lifecycle | Повторные init/restore/dispose, корректность handles и ресурсных границ |

Проверки пока не выполнялись. Численные пределы определяются в 5.21/8 и подтверждаются на этапе 11/13.

## 6. Источники

Проверка 2026-12-06. Точные API выбранного pinned npm пакета подтвердить после установки; текущие страницы могут отражать более новые изменения. Не переносить методы native API в JS автоматически.

| ID | Источник | Основание |
| --- | --- | --- |
| P01 | [Rapier npm](https://www.npmjs.com/package/@dimforge/rapier3d?activeTab=versions) | 0.21.0, варианты сборок |
| P02 | [Rapier compat npm](https://www.npmjs.com/package/@dimforge/rapier3d-compat?activeTab=versions) | 0.21.0, упаковка WASM |
| P03 | [Rapier repository](https://github.com/dimforge/rapier), [migration](https://github.com/dimforge/rapier.js/) | Исходники, лицензия, перенос bindings |
| P04 | [Getting started](https://rapier.rs/docs/user_guides/javascript/getting_started_js/) | Инициализация и compat |
| P05 | [World](https://rapier.rs/javascript3d/classes/World.html) | Step, timestep, removeImpulseJoint, snapshot |
| P06 | [RigidBody](https://rapier.rs/javascript3d/classes/RigidBody.html) | Масса, силы, gravityScale |
| P07 | [Colliders](https://rapier.rs/docs/user_guides/javascript/colliders/) | Формы, коллизии |
| P08 | [Joints](https://rapier.rs/docs/user_guides/javascript/joints/) | Типы constraints и motors |
| P09 | [ImpulseJoint API](https://rapier.rs/javascript3d/classes/ImpulseJoint.html) | Публичные методы; полный reaction impulse не подтверждён |
| P10 | [UnitImpulseJoint](https://rapier.rs/javascript3d/classes/UnitImpulseJoint.html) | Motor config, limits |
| P11 | [Advanced collision detection](https://rapier.rs/docs/user_guides/javascript/advanced_collision_detection_js/) | Events, contact forces и manifolds |
| P12 | [Forces and impulses](https://rapier.rs/docs/user_guides/javascript/rigid_body_forces_and_impulses/) | Накопление и сброс сил |
| P13 | [Character controller](https://rapier.rs/docs/user_guides/javascript/character_controller/) | Контроллеры персонажа/транспорта |
| P14 | [Collision groups](https://rapier.rs/docs/user_guides/javascript/collider_collision_groups/) | Фильтрация |
| P15 | [Integration parameters](https://rapier.rs/docs/user_guides/javascript/integration_parameters/) | Параметры solver |
| P16 | [Determinism](https://rapier.rs/docs/user_guides/javascript/determinism/), [deterministic compat npm](https://www.npmjs.com/package/@dimforge/rapier3d-deterministic-compat?activeTab=versions) | Условия и отдельная сборка |
| P17 | [JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js/), [npm](https://www.npmjs.com/package/jolt-physics?activeTab=versions) | MIT, WASM builds, 1.1.2 |
| P18 | [Jolt Architecture](https://github.com/jrouwe/JoltPhysics/blob/master/Docs/Architecture.md), [FixedConstraint](https://jrouwe.github.io/JoltPhysics/class_fixed_constraint.html) | Native reactions, ограничения SaveState; не доказательство JS API |
| P19 | [Ammo.js](https://github.com/kripken/ammo.js/), [license](https://github.com/kripken/ammo.js/blob/main/LICENSE) | Bullet port и лицензия |
| P20 | [Cannon-es](https://github.com/pmndrs/cannon-es), [package.json](https://github.com/pmndrs/cannon-es/blob/master/package.json) | MIT, типы и версия 0.20.0 |

## 7. Реестр рисков

| ID | Риск | Приоритет | Дальнейшие этапы |
| --- | --- | --- | --- |
| TS-PER01 | Приближённая нагрузка внутри compound groups и циклы | Критический | 6, 8, 11, 13 |
| TS-PER02 | JS API реакций joint недостаточен | Высокий | 6, 8, 11 |
| TS-PER03 | Merge/split нарушает инварианты движения/массы | Критический | 6, 11, 13 |
| TS-PER04 | Constraints, моторы, массовые отношения нестабильны | Высокий | 5.21, 11, 13 |
| TS-PER05 | Snapshot не охватывает полное состояние Game | Критический | 5.16, 6, 7, 11 |
| TS-PER06 | Старая идентичность handles после restore/rebuild | Высокий | 6, 11, 13 |
| TS-PER07 | Накопление сил и пограничное поведение полей | Высокий | 6, 11 |
| TS-PER08 | Контактные события ошибочно интерпретируются как нагрузка | Высокий | 6, 11 |
| TS-PER09 | WASM init, доставка, память и освобождение | Высокий | 5.19, 5.21, 9, 11 |
| TS-PER10 | Детерминизм ошибочно гарантируется выбранным пакетом | Высокий | 5.9, 7, 13 |
| TS-PER11 | Контроллер персонажа не подходит для аномалий | Высокий | 6, 11 |
| TS-PER12 | Производительность больших физических сборок неизвестна | Критический | 5.21, 8, 11, 13 |

Все риски открыты. Пороговые значения, структура solver adapters, точный алгоритм агрегации/нагрузок, тип персонажа, частота шагов, формат снимка и сетевой режим не утверждены. Критические риски должны быть явно включены в Roadmap и ранние разрешённые проверки. Документальное исследование не означает завершения реализации.

## 8. Итог

24 решения TS-PE01–TS-PE24. Условно выбран Rapier 3D; пакет-кандидат @dimforge/rapier3d-compat@0.21.0, JoltPhysics.js резерв. Сохранены обязательные GDD: агрегация жёстких групп, нагрузочное разрушение, локальное перестроение, индивидуальная идентичность, управляемое состояние и независимость Game. Не подтверждён прямой доступ к полным реакциям joints через JS; это не скрывается и не отменяет структурную модель.

Выбор движка, упаковки, набор технологических направлений и критерии будущих проверок подготовлены самостоятельно. Исходный код, зависимости и инфраструктура не менялись; практические проверки не проводились. Этап 5: 6/22 (27,27%), 110 решений суммарно, 7 документов с планом. Следующий — 5.7 ECS & Game Core Libraries после сообщения «Дальше».
