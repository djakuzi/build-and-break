# 5.8 — Mathematics

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** glMatrix выбран; численная пригодность и совместимость конкретных пакетов подлежат проверке.
**Основания:** [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Language](03-programming-language.md), [Rendering](05-rendering-engine.md), [Physics](06-physics-engine.md), [ECS](07-ecs-and-game-core-libraries.md), [Construction](../02-game-design/04-construction-system.md), [GDD Physics](../02-game-design/06-physics-system.md), [Anomalies](../02-game-design/12-anomalies.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и границы

Выбрать математическую технологию, единицы, ориентацию осей, порядок преобразований, правила представления вращений и численной точности для независимого Game. Сохранять непрерывное пространство, локальные сетки, физические группы, изменение топологии, аномалии и контролируемое восстановление. Не определять окончательные типы/API, конкретные размеры мира, шаг сетки, solver parameters, бюджет, алгоритм нагрузки, формат сериализации или сетевую модель. Не устанавливать зависимости.

## 2. Сравнение

| Критерий | glMatrix | wgpu-matrix | Three.js Math | Собственная библиотека |
| --- | --- | --- | --- | --- |
| Векторы, матрицы, quaternion | Да | Да | Да | Реализовать |
| Типизация | Встроенные декларации | Встроенные декларации | @types/three | Собственная |
| Выходные буферы | Явный out | Опциональный dst, несколько precision API | Mutable objects | По задаче |
| Независимость от визуального движка | Да | Да | Пакет three | Да |
| Матрицы | Column-major, WebGL conventions, отдельные ZO операции | WebGPU-oriented; 0..1 clip Z, padded mat3 | Column-major elements | Определить |
| Лицензия | MIT | MIT | MIT | Нет новой зависимости |
| Версия-кандидат | 3.4.4 | 3.4.2 (резерв) | 0.187.0 (renderer) | — |
| Производительность Game | Не измерена | Не измерена | Не измерена | Не измерена |

gl-matrix 3.4.4 — стабильный релиз, v4 — beta по официальному сайту на дату проверки. Преимущество glMatrix — специализированная линейная алгебра, функциональный API с явными выходами и отсутствие зависимости от renderer. wgpu-matrix не требует WebGPU runtime для обычной математики, имеет Float64Array и number[] API, но другие соглашения по projection/mat3; это полноценный резерв. Three.js math остаётся допустимой в renderer, но не выбирается для Game. Собственная универсальная библиотека создаёт ненужную стоимость проверки. Выбор не является результатом бенчмарка.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-MA01 | Math Library | glMatrix 3.4.4 |
| TS-MA02 | Mathematical Boundary | Domain-neutral math with narrow conversions |
| TS-MA03 | Coordinate System | Right-handed Y-up |
| TS-MA04 | Physical Units | SI-based world units |
| TS-MA05 | Vector Semantics | Explicit vector semantics |
| TS-MA06 | Rotation | Normalized XYZW quaternions |
| TS-MA07 | Matrices and Composition | Column-vector, column-major convention |
| TS-MA08 | Reference Frames | Explicit local and world frames |
| TS-MA09 | Rigid Geometry and Scale | Explicit dimensions and rigid poses |
| TS-MA10 | Precision | Explicit mixed precision |
| TS-MA11 | Allocation | Explicit outputs and scoped scratch storage |
| TS-MA12 | Numerical Robustness | Finite values and contextual tolerances |
| TS-MA13 | Construction Math | Local snapping and socket transforms |
| TS-MA14 | Mass and Inertia Math | Mass-weighted centers and tensor math |
| TS-MA15 | Geometry Queries | Analytic helpers plus Rapier queries |
| TS-MA16 | Interpolation | Presentation interpolation independent of Game |
| TS-MA17 | Determinism | Determinism-aware math without premature lockstep |
| TS-MA18 | State Representation | Canonical domain values and explicit conversions |
| TS-MA19 | Math Scope | Minimal mathematical dependencies |
| TS-MA20 | Validation | Numerical invariants and cross-library checks |

## 4. Решения

### 5.8.1. Math Library (TS-MA01)

- A. Three.js math in Game.
- B. wgpu-matrix.
- C. Custom full linear algebra.
- D. glMatrix 3.4.4.

**Принято:** D. Выбрать gl-matrix@3.4.4 как независимую математическую библиотеку Game. MIT, встроенные декларации, операции с векторами, матрицами и кватернионами с явным out. wgpu-matrix — резервная независимая альтернатива. glMatrix v4 beta не выбирается. Не устанавливать конкурирующие библиотеки. Проверить точную версию, типы и сборку в 5.19/5.22/9; производительность не доказана.

### 5.8.2. Mathematical Boundary (TS-MA02)

- A. Expose Three.js classes everywhere.
- B. Use physics objects as all domain data.
- C. Wrap every mathematical operation.
- D. Domain-neutral math with narrow conversions.

**Принято:** D. Game использует собственные предметные данные и glMatrix внутри вычислений. Не импортировать Three.js в Game. Rapier Vector/Rotation имеют поля x,y,z и x,y,z,w, glMatrix использует массивоподобные значения, Three.js — собственные классы. На границах явно преобразовывать значения, не передавать mutable library instances в переносимое состояние. Конкретные типы и адаптеры — 6; не создавать универсальный math facade.

### 5.8.3. Coordinate System (TS-MA03)

- A. Left-handed.
- B. Z-up.
- C. Subsystem-specific world axes.
- D. Right-handed Y-up.

**Принято:** D. Единый правосторонний мир: X × Y = Z, +Y вверх в базовой среде, горизонтальная плоскость XZ. Аномальное локальное направление up не меняет мировую систему координат. Для предметной ориентации ассетов и деталей принять +Z forward, -X right при взгляде по +Z с +Y up (согласовано с glTF); камера Three.js смотрит вдоль локальной -Z, +X вправо. Не смешивать направления камеры и модели. У колёс, портов и шарниров собственные явно заданные локальные оси. Проверить базис и повороты при импорте.

### 5.8.4. Physical Units (TS-MA04)

- A. Pixels as physics length.
- B. Arbitrary units per subsystem.
- C. Centimeters in Game and meters elsewhere.
- D. SI-based world units.

**Принято:** D. 1 world unit = 1 m. Масса kg, время s, скорость m/s, ускорение m/s², сила N, импульс N·s, момент N·m, инерция kg·m², энергия J, мощность W, плотность kg/m³. Углы rad, угловая скорость rad/s. UI может форматировать градусы, kW, kWh и иные единицы без изменения Game. Точные размеры, масса, шаг сетки, gravity magnitude и игровые коэффициенты не утверждаются; не путать бюджет строительства с физической энергией. Rapier lengthUnit — кандидат настройки в соответствии с метрами, проверить pinned API.

### 5.8.5. Vector Semantics (TS-MA05)

- A. Use untyped arrays for all quantities.
- B. All vectors mean position.
- C. Store renderer Vector3 as canonical data.
- D. Explicit vector semantics.

**Принято:** D. Различать точку, направление, смещение, линейную/угловую скорость, силу, момент и нормаль. Векторы 3D для мира, 2D — для плоских вспомогательных задач. Точка преобразуется с переносом, направление без переноса; нормаль при неравномерном визуальном масштабе требует соответствующего inverse-transpose. Использовать осмысленные именования/типы, не требовать сложных branded types для каждого числа. Точные форматы — 6/5.16.

### 5.8.6. Rotation (TS-MA06)

- A. Euler angles as primary state.
- B. Store rotation matrices everywhere.
- C. Mix quaternion layouts.
- D. Normalized XYZW quaternions.

**Принято:** D. Ориентация Game — единичный кватернион (x,y,z,w), w — скаляр, identity=(0,0,0,1). Euler/axis-angle — удобство ввода и вычислений, не основное состояние; углы в rad, явный порядок Euler при использовании. q и -q представляют один поворот; сравнивать по эквивалентности ориентации, а не покомпонентному равенству. Проверять конечность, норму и вырожденность; не нормализовать нулевой кватернион как будто валидный. Правила коррекции малых ошибок и сериализации — 6/5.16.

### 5.8.7. Matrices and Composition (TS-MA07)

- A. Mix row/column conventions.
- B. Store world matrices as sole state.
- C. Multiply in arbitrary order.
- D. Column-vector, column-major convention.

**Принято:** D. Для необходимых матриц использовать column-major storage и столбцовые векторы: p_world = M_world · p_local, M_world = M_parent · M_local, TRS = T · R · S. Для rigid transform масштаб единичный. glMatrix mat4 и Three.js elements совместимы по layout; Three.js Matrix4.set принимает аргументы в другом порядке (row-major), не путать. Матрицы вычисляются там, где нужны, не дублируют авторитетное физическое состояние. Проекционные матрицы принадлежат renderer; clip-space WebGL/WebGPU различается.

### 5.8.8. Reference Frames (TS-MA08)

- A. World coordinates only.
- B. Grid is whole simulation.
- C. Scene hierarchy defines Game hierarchy.
- D. Explicit local and world frames.

**Принято:** D. Различать world, frame физического тела, детали, крепления, механизма, строительной сетки, визуального объекта и камеры. Композиция pose A→world с B→A даёт B→world; обратное преобразование — через inverse. Точки крепления и позиции коллайдеров в своих локальных системах; их world pose пересчитывается из актуального состояния. Структура графа не обязана быть деревом трансформаций; не накапливать циклические преобразования. Порядок и кэширование — 6.

### 5.8.9. Rigid Geometry and Scale (TS-MA09)

- A. Runtime nonuniform scaling of all rigid bodies.
- B. Pivot equals COM.
- C. Scale visual mesh and assume physics matches.
- D. Explicit dimensions and rigid poses.

**Принято:** D. Физическая pose — translation + rotation; размеры, форма коллизии, масса и свойства детали задаются отдельно. Pivot, геометрический центр, центр масс и сокет различны. Масштабирование, разрешённое правилами, меняет соответствующие размеры и физические свойства контролируемо, а не вводит произвольный shear. Полуразмеры Rapier cuboid не путать с полными размерами. Отрицательный/нулевой физический размер недопустим без специально определённой механики. Не утверждать универсальное масштабирование деталей.

### 5.8.10. Precision (TS-MA10)

- A. Float32 everywhere.
- B. Float64 guarantees exact simulation.
- C. Global glMatrix array-type switching.
- D. Explicit mixed precision.

**Принято:** D. JS number (binary64) — стандарт предметных вычислений; использовать явно выделенные number[]/tuple outputs или подходящие буферы для вычислений, требующих такой точности. glMatrix 3 по умолчанию создаёт Float32Array; не считать каждый результат double и не использовать глобальную setMatrixArrayType для изменения поведения отдельных Game. Float32Array/Float64Array для SoA и временных данных — по измерениям и совместимости типов; декларации 3.4.4 не считать поддержкой произвольного typed array без проверки. Rapier JS boundary может округлять значения до точности solver; renderer/GPU имеют свои ограничения. Не обещать выигрыш от Float64 без измерений.

### 5.8.11. Allocation (TS-MA11)

- A. Create new vectors each operation in hot loops.
- B. Shared global scratch across all worlds.
- C. Manual pool for everything.
- D. Explicit outputs and scoped scratch storage.

**Принято:** D. Использовать out-аргументы glMatrix, повторно применять временные буферы там, где есть измеримая польза. Различать принадлежащие состоянию значения и временные вычисления. Не хранить ссылку на scratch в снимке или результате; не разделять mutable буферы между независимыми Game или конкурирующими операциями. Проверять допустимость aliasing конкретных функций. Не вводить общий pool framework до профилирования.

### 5.8.12. Numerical Robustness (TS-MA12)

- A. Exact equality for all floats.
- B. One epsilon for all physical quantities.
- C. Silently replace NaN with zero.
- D. Finite values and contextual tolerances.

**Принято:** D. Проверять Number.isFinite и допустимые диапазоны на границах, нормы, деление на ноль, вырожденные оси, singular matrices, близкие к параллельным направления. Использовать абсолютные и относительные допуски с учётом единиц и масштаба задачи. Epsilon для расстояния, угла, энергии, нагрузки и solver — разные величины; библиотечный EPSILON не является универсальным игровым допуском. Отказ или контролируемая коррекция должны быть явными. Точные пороги в 6/8/11.

### 5.8.13. Construction Math (TS-MA13)

- A. Snap all physics to world grid.
- B. Use only visual transforms.
- C. Round repeatedly on moving parts.
- D. Local snapping and socket transforms.

**Принято:** D. Непрерывный физический мир; grid snap в явной системе координат, socket alignment через локальные pose и обратные преобразования, freeform с контролируемыми допусками. Сеточная привязка действует на намерение/операцию строительства, а не квантует движение всех тел. Определить округление на отрицательных координатах и на половине шага, правила ориентации сокетов и проверку фактических коллизий. Шаги сетки, углы и допуски не утверждены.

### 5.8.14. Mass and Inertia Math (TS-MA14)

- A. Average positions without mass.
- B. Reuse old inertia after split.
- C. Treat vector length as moment of inertia.
- D. Mass-weighted centers and tensor math.

**Принято:** D. Сохранять ранее утверждённую физическую модель: центр масс = сумма m_i r_i / сумма m_i при положительной общей массе. Для составных тел учитывать преобразование тензоров инерции и теорему о параллельных осях, не складывать главные моменты в несовпадающих базисах. При split использовать локальную скорость v + omega × (r_new - r_old) до дополнительных воздействий. При merge учитывать импульсы, новую инерцию, потери и явные правила. Не дублировать mass properties, уже рассчитанные solver. Это физические ориентиры, не окончательный алгоритм.

### 5.8.15. Geometry Queries (TS-MA15)

- A. Use graphics picking for game decisions.
- B. Implement collision solver in math module.
- C. Assume every overlap is a collision.
- D. Analytic helpers plus Rapier queries.

**Принято:** D. Векторные dot/cross, расстояния, проекции, AABB и локальные геометрические проверки — подходящие математические инструменты. Для фактических коллизий/доступности использовать Rapier queries и правила Game. OBB, BVH, пространственные индексы и geometry libraries — кандидаты только при доказанной необходимости. Не писать физический solver или дублировать authoritative collision system. Различать полный размер и half-extents.

### 5.8.16. Interpolation (TS-MA16)

- A. Lerp quaternion components without normalization.
- B. Interpolate authoritative state each render frame.
- C. Extrapolate every object indefinitely.
- D. Presentation interpolation independent of Game.

**Принято:** D. Линейная интерполяция позиции и shortest-path slerp для ориентации — кандидаты визуального представления. Учитывать эквивалентность q/-q и единичную норму; не интерполировать физические ограничения или произвольно менять Game state. После восстановления или топологического разрыва проверять, что интерполяция не соединяет несопоставимые состояния. Точные буферы, alpha, discontinuity policy — 5.9/6.

### 5.8.17. Determinism (TS-MA17)

- A. Assume same input yields bitwise equality everywhere.
- B. Use Math.random as deterministic PRNG.
- C. Quantize all state before network strategy.
- D. Determinism-aware math without premature lockstep.

**Принято:** D. Не обещать bitwise cross-platform equality от glMatrix, TypeScript, fixed step или WASM. Rapier отдельно указывает на возможные различия Math.sin/Math.cos между платформами. Существенные порядки вычислений, reduction order, округление, RNG и transcendentals исследовать при требованиях этапа 7. Не выбирать deterministic math library, PRNG algorithm, fixed-point или сетевую квантизацию заранее. Независимость Game от транспорта сохраняется.

### 5.8.18. State Representation (TS-MA18)

- A. Serialize glMatrix mutable instances blindly.
- B. Use GPU matrices as save format.
- C. Require exact binary equality of equivalent rotations.
- D. Canonical domain values and explicit conversions.

**Принято:** D. Снимки и Blueprint должны выражать семантику значений, а не внутренние объекты math library. Проверять конечность, порядок XYZW, единицы, frame, допустимость размеров и сохранение точности при преобразованиях. q/-q учитывать при сравнении; канонизация знака только если оправдана форматом/сравнением, с определённым tie-break. Не менять авторитетное значение ради удобства hash. Формат, квантование и binary schema — 5.16/6/7.

### 5.8.19. Math Scope (TS-MA19)

- A. Own linear algebra and physics from scratch.
- B. Install symbolic math and graph packages.
- C. Use every library feature.
- D. Minimal mathematical dependencies.

**Принято:** D. Использовать glMatrix для общих vec2/vec3/quat/mat3/mat4 operations, стандартный Math для скаляров и небольшие предметные функции для grid/socket/mass/units. Не выбирать mathjs, численный solver, symbolic math, отдельный graph engine или arbitrary-precision package без необходимого сценария. Three.js math допустима в renderer; Rapier types — в физической интеграции. Специализированная модель структурных нагрузок остаётся открытым критическим вопросом, glMatrix не является FEM или solver нагрузок.

### 5.8.20. Validation (TS-MA20)

- A. Verify only identity rotations.
- B. Use library benchmark as proof.
- C. Assume matching layout guarantees interoperability.
- D. Numerical invariants and cross-library checks.

**Принято:** D. Проверить известные базисы, повороты ±90°, композицию и inverse, XYZW round-trip, q/-q, moving sockets, COM/inertia, split motion, локальные поля, finite/degenerate inputs, большие координаты, накопление ошибок, независимость двух Game, аллокации и фактическую Rapier/Three.js совместимость. Численные пороги и golden cases определить в 6/8; практические проверки в 11/13. Не утверждать, что выбранная библиотека быстрее альтернатив или обеспечивает устойчивость структурной модели.

## 5. Соглашения

| Свойство | Принято |
| --- | --- |
| World handedness | Right-handed, X × Y = Z |
| World up | +Y в базовой среде |
| Component asset forward | +Z; right = -X при таком forward |
| Camera forward | Local -Z; right = +X |
| Length | m, 1 world unit = 1 m |
| Mass, time | kg, s |
| Angles | rad |
| Orientation | Unit quaternion XYZW, identity 0,0,0,1 |
| Transform | p_world = M_world · p_local; M_world = M_parent · M_local |
| Matrix storage | Column-major |
| Domain computation | JS number; explicit output precision |
| Visual projection | Renderer responsibility |
| Grid | Local or world snap for construction, continuous physics |

Разделение технических соглашений и параметров обязательно: не фиксировать здесь 9.81 m/s², размеры персонажа, шаг сетки, частоту симуляции, геометрические допуски или максимальный размер мира. Система координат мира не меняется при аномалии. Ввод и ассеты могут преобразовывать единицы и оси на границе.

## 6. Матрица будущих проверок

| Сценарий | Проверяемый инвариант |
| --- | --- |
| Basis and units | Right-handed cross, Y-up, +Z model и -Z camera не перепутаны; 1 m соответствует масштабам |
| Rotation | Identity, ±90°, q/-q, норма и корректное отклонение вырожденного входа |
| Transform | Compose/invert, local→world→local, матрицы и point/direction semantics |
| Interop | Round-trip glMatrix ↔ Rapier ↔ Three.js, явно заданные layouts и precision |
| Construction | Grid в отрицательных координатах, moving sockets, freeform, без накопления ошибки |
| Mass | COM, инерция, масса после merge/split, движение и энергия |
| Gravity | Нормализация направления, нулевое поле, локальный up, составные тела |
| Snapshot | Конечность, точность, frame/units, эквивалентность вращений, без ссылок на scratch |
| Robustness | Singular matrices, zero axes, NaN/Infinity, большие значения, близкие допуски |
| Performance | Число аллокаций, GC, math time, влияние storage precision на реальных сценах |
| Isolation | Независимость scratch и данных двух Game; нет Three.js/DOM/network в Game |

Это план проверок, а не выполненные тесты. Пороговые значения уточняются в 5.21/6/8 и подтверждаются в 11/13.

## 7. Источники

Документальное исследование 2026-12-06. Документация проверялась по доступным актуальным страницам; совместимость конкретной установленной версии не тестировалась.

| ID | Источник | Основание |
| --- | --- | --- |
| M01 | [gl-matrix npm](https://www.npmjs.com/package/gl-matrix) | 3.4.4, MIT |
| M02 | [glMatrix homepage](https://glmatrix.net/) | v4 beta, matrix conventions |
| M03 | [glMatrix releases](https://github.com/toji/gl-matrix/releases) | История релизов |
| M04 | [glMatrix vec3](https://glmatrix.net/docs/module-vec3.html) | Векторные операции и out |
| M05 | [glMatrix quat](https://glmatrix.net/docs/module-quat.html) | Quaternion normalize, slerp, composition |
| M06 | [glMatrix mat4](https://glmatrix.net/docs/module-mat4.html) | Матрицы, TRS, projection |
| M07 | [gl-matrix 3.4.4 declarations](https://app.unpkg.com/gl-matrix%403.4.4/files/index.d.ts) | Типы, column-major, setMatrixArrayType |
| M08 | [wgpu-matrix docs](https://wgpu-matrix.org/docs/) | f32/f64/number[], clip space |
| M09 | [wgpu-matrix 3.4.2 README](https://app.unpkg.com/wgpu-matrix%403.4.2/files/README.md) | Версия документации, операции и типы |
| M10 | [Rapier Vector](https://rapier.rs/javascript3d/interfaces/Vector.html), [Rotation](https://rapier.rs/javascript3d/interfaces/Rotation.html) | JS vector/quaternion layouts |
| M11 | [Rapier common mistakes](https://rapier.rs/docs/user_guides/templates/common_mistakes/) | Единицы, half-extents, length unit |
| M12 | [Rapier colliders](https://rapier.rs/docs/user_guides/javascript/colliders/) | Pose, quaternion, collision shapes |
| M13 | [Rapier determinism](https://rapier.rs/docs/user_guides/javascript/determinism/) | Условия детерминизма, transcendentals |
| M14 | [Three.js Quaternion](https://threejs.org/docs/pages/Quaternion.html), [Object3D](https://threejs.org/docs/pages/Object3D.html) | XYZW и визуальные transforms |
| M15 | [Three.js matrix transformations](https://threejs.org/manual/pages/matrix-transformations.html), [Matrix4](https://threejs.org/docs/pages/Matrix4.html) | Матрицы и порядок хранения |
| M16 | [Khronos glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) | Right-handed, meters, Y-up, model +Z, camera -Z, XYZW |
| M17 | [MDN Numbers and strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Numbers_and_strings), [Math.fround](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/fround) | binary64 и округление binary32 |

## 8. Риски

| ID | Риск | Приоритет | Где проверять |
| --- | --- | --- | --- |
| TS-MAR01 | Перепутанные оси, frames и знаки поворотов | Высокий | 5.15, 6, 11, 13 |
| TS-MAR02 | Потеря точности при JS/WASM/GPU преобразованиях | Высокий | 5.9, 5.16, 5.21, 11 |
| TS-MAR03 | Некорректные unit conversion, COM и inertia | Критический | 6, 8, 11, 13 |
| TS-MAR04 | Нестабильность snap/anchors на движущихся сборках | Высокий | 6, 11 |
| TS-MAR05 | NaN, singular matrices и ошибочные tolerance | Высокий | 6, 11, 13 |
| TS-MAR06 | Изменение сохранённых значений через aliasing scratch | Высокий | 6, 11 |
| TS-MAR07 | Ошибочная гарантия детерминизма | Высокий | 5.9, 7, 13 |
| TS-MAR08 | Аллокации и GC в массовых вычислениях | Высокий | 5.21, 11 |
| TS-MAR09 | Несовместимость типов precision buffers и glMatrix 3 | Средний | 5.19, 9 |
| TS-MAR10 | Избыточные math abstractions и дублирование solver | Средний | 6, 12 |

Все риски открыты. Выбор математики не закрывает критические риски структурных нагрузок, восстановления и устойчивости Rapier.

## 9. Итог

20 решений TS-MA01–TS-MA20. Выбран gl-matrix@3.4.4 (кандидат версии), MIT. Правосторонняя система Y-up, метры и SI, XYZW, column-major, явные local/world transforms и mixed precision. Выбор библиотеки, единиц, осей и численной политики сделан самостоятельно в рамках согласованного шага. Точные типы, алгоритмы, конфиги, допуски, форматы и параметры остаются открытыми. Никакие практические тесты, установка зависимостей или изменения исходного кода не выполнялись.

Этап 5: 8/22 (36,36%), 148 решений суммарно, 9 документов с планом. Следующий — 5.9 Simulation Technologies после сообщения «Дальше».
