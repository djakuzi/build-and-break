# 6.6 — Mathematics & Geometry

**Проект:** Rivet Paradox.
**Блок:** Engine Architecture, 2/5.
**Дата:** 2026-12-06.
**Статус:** проектные контракты Math; не реализация. Numeric thresholds marked candidate.
**План:** [Architecture Plan](00-architecture-plan.md).
**Предыдущий:** [Engine Core](05-engine-core.md).
**Основания:** [Principles](01-architecture-principles.md), [Dependencies](03-module-and-dependency-architecture.md), [Contracts & Ownership](04-contracts-and-ownership.md), [Mathematics](../05-tech-stack/08-mathematics.md), [Physics](../05-tech-stack/06-physics-engine.md), [ECS](../05-tech-stack/07-ecs-and-game-core-libraries.md), [Simulation](../05-tech-stack/09-simulation-technologies.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define technical mathematical value types, file organization, numerical and memory contracts, transforms, geometry and reusable physical math. No gameplay rules, physics solver, network formats, browser APIs or actual implementation. Decisions follow TS-MA01–20 and ARCH-ENG07.

## 2. Blind evidence

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Target own semantic math types and isolated third-party operations; Three math candidate | Same boundary, glMatrix selected in RP |
| [Engine Architecture Skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/engine/skills/engine-architecture/SKILL.md) | Minimal typed technical API, numerical edge cases and measurement | Pure Math, explicit units, frames, ownership |
| [engine/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/src/index.ts) | Actual export {}; no math implementation | No ready-to-copy classes or functions |
| [codeStyle.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeStyle.md) | camelCase, i/t prefixes, owner-local types, public API | Preserve naming and layout conventions |

Reference is architecture guidance, not tested math implementation. No new package/version research requested; use canonical TS review. Direct Game glMatrix import allowed in stage-5 broad scope refined by ARCH-MD03 and ARCH-ENG07: Math owns library integration. No change to chosen library.

## 3. Alternatives and selected direction

A. SDK types throughout Game: simple initially, couples state/precision/ownership to library.
B. Custom full math implementation: expensive verification and redundant operations.
C. Mutable vector classes plus global scratch: convenient API but risk of cross-instance mutable aliases.
D. Semantic structural values, small stateless operations, local glMatrix implementation, explicit owned output when justified.

**Selected D.** No mandatory facade class, no universal numeric framework. The types describe meanings not library layout. Default value contracts optimize clarity and correctness; hot paths get explicit out variants only after evidence.

## 4. Decisions

| ID | Direction |
| --- | --- |
| ARCH-MATH01 | Math Boundary |
| ARCH-MATH02 | Functional Organization |
| ARCH-MATH03 | Coordinate Conventions |
| ARCH-MATH04 | Units & Value Semantics |
| ARCH-MATH05 | Canonical Value Types |
| ARCH-MATH06 | Scalar & Tolerance Policy |
| ARCH-MATH07 | Vector Operations |
| ARCH-MATH08 | Quaternion Contract |
| ARCH-MATH09 | Matrix Representation |
| ARCH-MATH10 | Rigid Transform & Frames |
| ARCH-MATH11 | Geometry Primitives |
| ARCH-MATH12 | Grid & Socket Mathematics |
| ARCH-MATH13 | Mass & Inertia Mathematics |
| ARCH-MATH14 | Interpolation Boundary |
| ARCH-MATH15 | Precision & Library Interop |
| ARCH-MATH16 | Allocation & Ownership |
| ARCH-MATH17 | Numerical Failure Contract |
| ARCH-MATH18 | Serialization & Representation |
| ARCH-MATH19 | Reproducibility & Scope |
| ARCH-MATH20 | Verification & Extension |

### 6.6.1. Math Boundary (ARCH-MATH01)

Alternatives: Raw glMatrix in Game; own math library from scratch; Three math.

**Принято:** Own semantic mathematical values and functions, gl-matrix@3.4.4 internal to Math only. Math has no ECS/Physics/Time/Game/Client dependency. Physics imports Math public index; Game imports selected exports through @engine. No universal facade or wrapper for every glMatrix function. Native scalar Math and straightforward expressions appropriate; glMatrix used for substantial vector/quaternion/matrix operations. No new dependency.

Основания: TS-MA01/02/19; ARCH-ENG04/06/07; ARCH-MD03.

Проверка: 9 API/type/precision compatibility; 6.41 graph.

### 6.6.2. Functional Organization (ARCH-MATH02)

Alternatives: One math.ts; classes with mutable methods; folder per scalar operation.

**Принято:** Group by semantic responsibility: scalar, vector, quaternion, matrix, transform, geometry, massProperties. Functions and structural value types, no ModelVector class, singleton service or mandatory allocation pool. Keep types next to owner; exact files in §5. One Math public index, explicit root exports; no self-barrel imports. Internal reusable helper stays in its semantic area.

Основания: ARCH-ENG02/03/05; ARCH-CO02/04; Blind codeStyle.

Проверка: 6.38/6.41 file and export audit.

### 6.6.3. Coordinate Conventions (ARCH-MATH03)

Alternatives: Left-handed; Y/Z conventions per library; change world basis for anomalies.

**Принято:** Right-handed X×Y=Z, +Y base up, horizontal XZ, model +Z forward, -X model right for observer facing +Z with +Y up; camera local -Z forward and +X right, presentation only. Local gravity/up may vary without changing world basis. Explicit port, joint, wheel and grid axes in domain definitions; do not assume all use same forward axis. No renderer clip-space in Math public gameplay types.

Основания: TS-MA03/08; ARCH-CO04.

Проверка: Basis, ±90° and asset adapter tests.

### 6.6.4. Units & Value Semantics (ARCH-MATH04)

Alternatives: Pixel units; arbitrary scale; every scalar branded.

**Принято:** SI per TS-MA04: m, kg, s, rad, m/s, m/s², rad/s, N, N·s, N·m, kg·m², J, W, kg/m³. One world unit = one metre. Semantic parameter names specify meaning and frame; no universal brand for every number. Game defines construction budget separately and UI unit formatting remains outside Math. Numeric bounds depend on actual owner; no invented map size or grid increment.

Основания: TS-MA04/05/09; ARCH-CO04.

Проверка: Unit-sensitive tests, physics lengthUnit gate 6.8/9.

### 6.6.5. Canonical Value Types (ARCH-MATH05)

Alternatives: Expose glMatrix arrays; use typed arrays for all DTOs; generic vector class.

**Принято:** Public iVector2 {x,y}, iVector3 {x,y,z}, iQuaternion {x,y,z,w}, iRigidTransform {position,rotation}; readonly properties and readonly nested types for input/read data; separate writable output shapes only where needed. Ordinary finite JS numbers in value DTOs. tMatrix3/tMatrix4 fixed-length readonly number tuples, column-major, named size and order. iAabb3 {min,max}, iRay3 {origin,direction} with normalized direction contract. tMatrix inputs do not imply invertibility. No type-level guarantee of normalization or finiteness; runtime validation. Public data no library instance or unscoped scratch.

Основания: TS-MA05–10/18; ARCH-CO04/08; ARCH-ENG06.

Проверка: 6.8/6.11/6.25 contract compatibility; shape and alias tests.

### 6.6.6. Scalar & Tolerance Policy (ARCH-MATH06)

Alternatives: One EPSILON for everything; exact equality floats; silent clamp.

**Принято:** Scalar finite/range helpers, absolute+relative comparison: |a−b| ≤ max(absTol, relTol·max(|a|,|b|)), finite inputs and nonnegative finite tolerances. Overflow/underflow guard for comparisons or bounded operating domain. Distances, radians, normalized vectors, mass and inertia need distinct thresholds. Baseline test-only candidates in §9, not gameplay snapping/contact thresholds. Explicit tolerance where units matter; no exported universal EPSILON. Reject NaN/Infinity and invalid bounds; normalize signed zero only if specific format requires it.

Основания: TS-MA10/12/20; ARCH-CO04/07.

Проверка: Finite/scale/edge tests and measurement.

### 6.6.7. Vector Operations (ARCH-MATH07)

Alternatives: Vector objects with hidden mutation; point and direction interchangeable; zero normalize returns valid direction.

**Принято:** Separate semantic functions for add/subtract/scale/dot/cross, lengths/distances, projection, normalize, lerp and point/direction operations. Vector2 for planar utility, Vector3 world. Normalization rejects zero/degenerate vectors using caller/owner threshold (squared norm comparison only if safe); no arbitrary replacement direction. Cross uses right-hand convention, direction transforms omit translation. Unit normal and ray direction validated explicitly. Scalar/vector computation overflow cannot be published as valid result.

Основания: TS-MA05/12/15; ARCH-CO11.

Проверка: Zero, parallel, orthogonal, large/small finite and alias tests.

### 6.6.8. Quaternion Contract (ARCH-MATH08)

Alternatives: Euler state; implicit degrees; canonicalize w each step; zero quat→identity.

**Принято:** Unit XYZW, identity (0,0,0,1). Active rotation of local vectors; Hamilton product composition qAC=qAB⊗qBC for C→B→A. Axis-angle radians, axis must normalize validly; Euler helpers only if actual consumer with explicit order/convention, not baseline state. Compare orientations via absolute normalized dot or angular distance, q and -q equivalent. At trusted computation boundary renormalize valid small drift; reject near-zero/nonfinite, external data rejects excessive norm deviation before correction. No mandatory canonical sign or hash-driven mutation. Distinct threshold/tolerance policy §9.

Основания: TS-MA06/12/18; ARCH-CO07.

Проверка: Identity, ±90°, composition, q/-q, invalid quaternion tests.

### 6.6.9. Matrix Representation (ARCH-MATH09)

Alternatives: Row-major arrays; authoritative matrix+pose; renderer projections in Math.

**Принято:** Column-major storage, column vectors, M_AC=M_AB·M_BC, TRS=T·R·S where relevant; translation indices 12,13,14 for mat4. Physics rigid transform uses no scale/shear/reflection. Mat3 for basis/inertia as needed, Mat4 for transform interoperability; matrices derived not duplicate authoritative state. Invert only when valid and sufficiently conditioned for consumer; singular failure explicit. No public projection/view matrices or camera logic. No generic decomposition of arbitrary affine/sheared matrices into physics pose.

Основания: TS-MA07/09/14; ARCH-ENG07.

Проверка: Known matrix product, inverse, transpose, column-major golden tests.

### 6.6.10. Rigid Transform & Frames (ARCH-MATH10)

Alternatives: Generic pose chain from structural graph; position add only; implicit frame.

**Принято:** iRigidTransform maps local frame into parent frame. Compose (R_A,t_A) and (R_B,t_B) as R_A R_B, t_A+R_A t_B; inverse rotation conjugate for unit q, translation −R^-1 t. Distinguish transformPoint and transformDirection; rigid normal rotates only, nonuniform visual normal handling outside headless. Frames explicitly named in caller contracts (worldFromBody, bodyFromPart, partFromSocket); not embed Game IDs or graph in Math. No arbitrary cyclic hierarchy traversal. World pose derived from actual physical body and local offsets, cache owned/invalidation by Game.

Основания: TS-MA08/09; TS-EC10; ARCH-CO04.

Проверка: Round-trip and moving socket golden cases.

### 6.6.11. Geometry Primitives (ARCH-MATH11)

Alternatives: Authoritative collision system in Math; spatial tree now; generic mesh intersection.

**Принято:** Neutral ray, plane if needed, AABB and geometric helpers: point-to-plane projection, bounds inclusion/overlap, closest point, distance and ray/AABB candidate where required. AABB min≤max, finite; degenerate geometric box may be valid for bounds but physical shape positive dimensions per Physics. Clearly specify touching inclusive vs strict; ray parameter distance only with unit direction; parallel slab handling if ray test used. Real placement clearance, collision/sensor queries delegated to Physics and Game rules. OBB/BVH/mesh algorithms deferred to need.

Основания: TS-MA09/12/15; TS-PE20; ARCH-ENG09.

Проверка: AABB touching, parallel ray, degenerate geometry; real solver comparison 6.8.

### 6.6.12. Grid & Socket Mathematics (ARCH-MATH12)

Alternatives: Grid in Engine gameplay; world snap all bodies; assume all sockets opposite.

**Принято:** Generic frame, rounding and alignment primitives in Math; Game Construction owns grid step, anchors, allowed angles, socket compatibility and clearance. Baseline snap candidate nearest grid index with ties away from zero (symmetric for negative values), explicit finite positive step and safe index, test around ties; domain acceptance on 6.16. Formula localPoint=inverse(worldFromGrid)·worldPoint; snapped axes→world. Socket alignment worldFromNewPart=worldFromTargetSocket·targetSocketFromNewSocket·inverse(newPartFromNewSocket); alignment transform from domain, not hardcoded 180° flip. No graph traversal or collision decisions in Math.

Основания: TS-MA13; ARCH-PR04; ARCH-ENG07.

Проверка: 6.16/6.17 validate snapping semantics, moving sockets.

### 6.6.13. Mass & Inertia Mathematics (ARCH-MATH13)

Alternatives: Sum inertia diagonal regardless of basis; recompute solver properties indiscriminately; zero mass division.

**Принято:** Generic weighted center, tensor rotation R I R^T, parallel-axis shift I+m[(d·d)I3−dd^T], point velocity v+ω×r, technical operations as required. All masses/centres expressed consistently, positive total mass, finite values; tensor symmetric and physically admissible in relevant owner. Game/Physics determines physical model and uses solver-computed properties where sufficient. Merge/split conservation, impulse/momentum, energy loss and structural load model remain 6.8/6.17, not hidden in Math. No general FEM or solver.

Основания: TS-MA14; TS-PE07/08/11/13; ARCH-ENG09.

Проверка: Golden two-mass COM/inertia, rigid point velocity, real solver 6.8/6.17.

### 6.6.14. Interpolation Boundary (ARCH-MATH14)

Alternatives: Game interpolates authoritative physics; renderer imports @engine now; extrapolate alpha silently.

**Принято:** Provide neutral lerp and shortest-path unit quaternion slerp only if consumer needs. t∈[0,1] for interpolation, validate rather than implicitly extrapolate; q/-q shortest path, near parallel stable fallback and normalization. Presentation owns buffers, alpha, spawn/despawn/restore discontinuity and may use Three math independently. No Client @engine access granted by this document, no duplicate gameplay rules. Actual visual interpolation policy 6.30; no interpolation of constraints/damage.

Основания: TS-MA16; TS-ST13; ARCH-MD07; ARCH-ENG04.

Проверка: Endpoint, antipodal equivalent, shortest path tests; 6.30 discontinuity.

### 6.6.15. Precision & Library Interop (ARCH-MATH15)

Alternatives: Global setMatrixArrayType; default Float32 everywhere; unsafe cast of typed arrays.

**Принято:** JS number binary64 canonical values and scalar arithmetic. Explicit local number tuples/arrays for glMatrix out where selected declarations and functions support them; verify exact 3.4.4 types and runtime at 9, no any assertion workaround. No global glMatrix ARRAY_TYPE mutation or default create() assumed binary64; typed arrays for measured storage/temporary needs with precision documented. Physics/renderer adapters convert own values componentwise; solver/GPU precision separate. Reject nonfinite outputs, define tolerance for conversions; do not promise cross-platform equality.

Основания: TS-MA10/11/17/18; ARCH-CO05/08.

Проверка: 9 compatibility, 11/13 precision and allocation tests.

### 6.6.16. Allocation & Ownership (ARCH-MATH16)

Alternatives: Every op allocates; all modules use global scratch; retained result aliases input.

**Принято:** Default value-returning functions for clarity, allocate independent retained outputs; optional explicit out variants in measured hot paths with writable caller-owned output type. Out functions document whether aliases input allowed; default disallow overlap unless operation proven alias-safe, not rely on SDK undocumented semantics. Scratch local or per owning instance, not shared mutable global; no retained result or checkpoint aliases scratch. Stateless Math requires no create/dispose. No generic object-pool framework.

Основания: TS-MA11; ARCH-CO05/07/08; ARCH-ENG16.

Проверка: Alias tests, independent worlds, measured allocation profile.

### 6.6.17. Numerical Failure Contract (ARCH-MATH17)

Alternatives: Silent NaN or identity fallback; throw on all expected degeneracy; return invalid partial output.

**Принято:** For fallible geometry/normalize/inverse use explicit local result contract or nullable result where only one absence reason matters; expected domain-neutral degeneracy distinguishable from valid value, invalid range validated. Simple total operations on valid bounded inputs return values directly; out operation failure must preserve output or explicitly mark it unusable, prefer validate-before-write. Unexpected internal faults surface per ARCH-CO11/12, no logging/UI/wall-clock. Finite check at trust boundaries and risky operations; avoid redundant validation in proven hot loop only under documented preconditions and tests.

Основания: TS-MA12/20; ARCH-CO10–12.

Проверка: Failure, no partial result, finite outputs.

### 6.6.18. Serialization & Representation (ARCH-MATH18)

Alternatives: Serialize glMatrix internals; duplicate pose and matrix; quantize state for hash.

**Принято:** Public semantic object/tuple layouts are candidates for Game-owned portable DTO mapping, not final Blueprint/checkpoint JSON schemas. Finite values, XYZW and frame semantics validated. No native math class instances, temporary buffers or derived matrices in portable state by default. q/-q equivalence does not require canonical sign; future format canonicalization explicit. Game owns schema/version/compatibility at 6.24–6.26. No compression, network quantization or wire format here.

Основания: TS-MA18; TS-SS06/16/17; ARCH-CO17/19.

Проверка: 6.24–6.26 round trip, 6.42 traceability.

### 6.6.19. Reproducibility & Scope (ARCH-MATH19)

Alternatives: Fixed-step guarantees deterministic math; deterministic library now; universal math package.

**Принято:** No bitwise cross-platform guarantee. Reduction order, transcendental functions, precision and solver conversion matter. Use explicit order where materially relevant, test approximate invariants. No fixed-point, new PRNG, deterministic math library, arbitrary precision, general-purpose collision solver or graph library. Stage 7 defines any further reproducibility requirement and later checks; no network knowledge in Math.

Основания: TS-MA17/19; TS-ST19; ARCH-PR03/17.

Проверка: 7 requirement handoff; 11/13 numerical and physical tests.

### 6.6.20. Verification & Extension (ARCH-MATH20)

Alternatives: Only example calculations; mock solver; optimize based on intuition.

**Принято:** Plan golden cases, property checks with selected fast-check where useful, degenerate and extreme cases, alias tests, actual Rapier conversion tests and actual renderer adapter tests in respective owners. Test-only numeric tolerances in §9 provisional; no measured performance or final gameplay tolerance. New API requires actual consumer and explicit contract; no speculative operation variants or empty folders on stage 6. 6.39 verification plan, 9 compatibility, 11/13 practical evidence.

Основания: TS-MA20; TS-TD03/04/06; ARCH-PR17/18.

Проверка: 6.39/9/11/13; 6.41 inventory.

## 5. File organization

Design paths, not files to create now. Each group has a concrete owner; optional leaves created only for actual use.

```text
engine/src/math/
├── scalar/
│   ├── scalar.ts                 # finite/range/approximate scalar operations
│   └── scalar.types.ts           # tolerance contract
├── vector/
│   ├── vector.types.ts           # iVector2, iVector3
│   ├── vector2.ts                # planar operations
│   └── vector3.ts                # spatial operations
├── quaternion/
│   ├── quaternion.types.ts       # iQuaternion, fallible rotation contracts
│   └── quaternion.ts             # compose, rotate, normalize, inverse, slerp
├── matrix/
│   ├── matrix.types.ts           # tMatrix3, tMatrix4
│   ├── matrix3.ts                # basis/tensor operations
│   └── matrix4.ts                # rigid transform interoperability
├── transform/
│   ├── transform.types.ts        # iRigidTransform
│   └── rigidTransform.ts         # compose/inverse/point/direction
├── geometry/
│   ├── geometry.types.ts         # ray, AABB; plane when needed
│   ├── aabb.ts                   # bounds checks
│   ├── ray.ts                    # geometric ray helpers when needed
│   └── projection.ts             # projection and local geometric helpers
├── massProperties/
│   ├── massProperties.types.ts    # weighted points/tensor contract
│   ├── centerOfMass.ts           # weighted center
│   ├── inertia.ts                # rotation and parallel-axis shift
│   └── pointVelocity.ts          # rigid point velocity
└── index.ts                      # explicit Math public exports
```

Grid/socket gameplay functions are future Game Construction files, not Math. Neutral round-to-step helper may live scalar/scalar.ts when consumed. Interop glMatrix conversion stays in owning operations; if repeated, extract local helper with proven need, not a new mandatory adapters/ folder. No root Math singleton or generic utils/. Public exports from Math to @engine are explicit subset needed by Game. Physics imports Math public index. Tests engine/tests/math/{scalar,vector,quaternion,matrix,transform,geometry,massProperties} by corresponding behavior, not empty scaffold.

### Internal dependencies

```mermaid
flowchart TD
    I["math/index.ts"] --> S[scalar]
    I --> V[vector]
    I --> Q[quaternion]
    I --> M[matrix]
    I --> T[transform]
    I --> G[geometry]
    I --> P[massProperties]
    V --> S
    Q --> V
    Q --> S
    M --> S
    M --> V
    T --> Q
    T --> V
    T --> M
    G --> V
    G --> S
    P --> M
    P --> V
    P --> S
```

Only arrows shown are allowed between groups. Direct leaf imports inside Math, no import of math/index.ts or engine/src/index.ts from implementations. Types may be imported from lower group. Matrix consumes numeric vector values but does not import Quaternion or Transform; rigid conversion involving quaternion is composed in Transform (not matrix4.ts importing quaternion). Mass tensor rotation takes matrix basis, not quaternion dependency. Geometry does not own transforms; consumers transform queries explicitly. glMatrix imports only in operation implementation files where needed; no package types in public declarations. Group graph is abstract, not verified source graph.

## 6. Contract shapes (design, not implementation)

```ts
interface iVector2 {
  readonly x: number;
  readonly y: number;
}
interface iVector3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
interface iQuaternion {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}
interface iRigidTransform {
  readonly position: iVector3;
  readonly rotation: iQuaternion;
}
type tMatrix3 = readonly [
  number, number, number,
  number, number, number,
  number, number, number,
];
type tMatrix4 = readonly [
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
];
interface iAabb3 {
  readonly min: iVector3;
  readonly max: iVector3;
}
interface iRay3 {
  readonly origin: iVector3;
  readonly direction: iVector3;
}
interface iNumericTolerance {
  readonly absolute: number;
  readonly relative: number;
}
```

Readonly describes API access; runtime ownership still required. Structural types accept any numbers, so validate finite/range/unit constraints. Ray direction is unit length by contract; no assumption that type ensures it. Matrices fixed layout and length, no inherent validity/invertibility guarantee. Writable output shape introduced locally only on demand, no blanket mapped mutable type. Names selected at design level; signatures refined with actual consumers and compatibility gates.

| Contract group | Example API names (candidate) | Input / output semantics |
| --- | --- | --- |
| Scalar | isFiniteNumber, nearlyEqual, roundToStep | explicit tolerances, finite valid step |
| Vector2/3 | addVector3, subtractVector3, scaleVector3, dotVector3, crossVector3, distanceVector3 | independent values; semantic units follow caller |
| Normalize | tryNormalizeVector3 | valid direction or explicit degeneracy |
| Quaternion | composeQuaternion, tryNormalizeQuaternion, rotateVector3, slerpQuaternion | normalized XYZW; documented order |
| Matrix | multiplyMatrix3, transposeMatrix3, multiplyMatrix4, tryInvertMatrix4 | column-major values; invertibility check |
| Transform | composeRigidTransform, invertRigidTransform, transformPoint, transformDirection, rigidTransformToMatrix4 | explicit frame direction; rigid only |
| Geometry | overlapsAabb, containsPoint, projectPointToPlane, intersectRayAabb | inclusion policy explicit; no authoritative collision |
| Mass properties | calculateCenterOfMass, rotateInertiaTensor, shiftInertiaTensor, calculatePointVelocity | consistent frame/units, finite valid masses |
| Interpolation | lerpVector3, slerpQuaternion | alpha in [0,1], no automatic extrapolation |

Every function name above is a design candidate, not promise to implement unused variants. Functions pure unless explicit caller-owned out. Total operations may reject invalid/out-of-domain input at checked boundaries; fallible functions choose local discriminated result or nullable result per semantics, not mandatory Result framework. For try* one documented failure vs multiple reasons decide with actual consumer. No implicit output mutation on failure.

## 7. Coordinate, units and transform semantics

| Quantity | Convention |
| --- | --- |
| World | right-handed, +Y up; XZ horizontal |
| Model forward / right | +Z / -X when facing +Z with +Y up |
| Camera forward / right | local -Z / +X, presentation only |
| Position | m, world/local frame named |
| Orientation | unit quaternion XYZW, w scalar |
| Linear / angular velocity | m/s / rad/s |
| Force / torque | N / N·m |
| Mass / inertia | kg / kg·m² |
| Energy / power | J / W |
| Angle / time | rad / s |

Other SI units from TS-MA04 apply. Grid step, gravity magnitude, dimensions, energy thresholds and solver precision not selected here.

Notation AFromB maps B→A. pA=R_AB pB+t_AB. AFromC=AFromB∘BFromC. Quaternion q_AC=q_AB⊗q_BC, matrix M_AC=M_AB M_BC, rigid translation t_AC=t_AB+R_AB t_BC. Inverse: R_BA=R_AB^T, t_BA=−R_BA t_AB. Transform direction omits t, rigid normal rotates by R. For nonuniform visual scale use inverse-transpose in presentation, not physics pose. No transform hierarchy in Engine based on arbitrary cyclic structural graph.

World pose of socket: worldFromBody∘bodyFromPart∘partFromSocket. Alignment target: worldFromTargetSocket∘targetSocketFromNewSocket∘inverse(newPartFromNewSocket). Domain selects mating orientation (not always 180°), validates compatibility and physics clearance. Grid math works in grid-local coordinates, snap step >0, finite and index safe integer; initial ties-away-from-zero rule proposed for 6.16 confirmation. Free motion never quantized by grid.

## 8. Mass, geometry and physical integration

For common frame positions r_i and nonnegative masses m_i, positive total M:
- center c = Σ(m_i r_i)/M.
- tensor basis rotation I_world = R I_local R^T.
- shift to parallel axis by d: I_shifted=I_center+m[(d·d)I3−dd^T].
- rigid velocity at offset r: v_point=v_origin+ω×r.

Tensor values not just diagonal sums; all tensors in same basis before combining. Body origin, visual pivot, geometric center and COM are distinct. Validate finite values and physical plausibility at owner boundary, and avoid duplicate solver mass computation. Split/merge, load estimation, contact interpretation, topology and energy accounting remain Game/Physics design, not Math. AABB is a bounds primitive, not a placement permission. Half-extents vs full size must be explicit in Physics descriptors. Ray/plane operations define parallel/degenerate result; actual hit query uses Rapier. Ray with unit direction measures t in metres. No broadphase tree or custom collision system without evidence.

## 9. Numeric policies and golden cases

Provisional pure binary64 test fixture tolerances (not gameplay defaults): absolute 1e-9 for small dimensionless values, relative 1e-9; small-world metre fixtures absolute 1e-8 m; normalized quaternion angular comparison candidate 1e-7 rad with numerically stable metric. Near-zero normalization norm threshold candidate 1e-12 for dimensionless vector/quaternion test cases; meaningful thresholds for physical vectors are owner-specific. Trusted quaternion drift correction candidate |norm−1|≤1e-6, external unit-quaternion admission threshold candidate same until state-format design confirms; reject excessive drift rather than silently repairing, no near-zero normalization. These values require calibration against glMatrix output type and real solver precision. Solver/renderer round-trip tolerances separate; no claim of 1e-9 accuracy from Float32. Inverse conditioning/large world limits to be selected with actual use; do not equate determinant absolute magnitude with conditioning in all scales. For overflow/underflow use stable norms or bounded/scaled arithmetic where needed.

| Case | Expected reference |
| --- | --- |
| X cross Y | Z |
| +90° rotation about +Y of +Z | +X |
| −90° rotation about +Y of +Z | −X |
| Identity quaternion | (0,0,0,1) |
| q and −q | same rotation |
| Compose parent t=(10,0,0), yaw +90°, local t=(0,0,2) | world t=(12,0,0) |
| Point (0,0,2) through same parent | (12,0,0) |
| Direction (0,0,1) through same parent | (1,0,0), no translation |
| Matrix translation | indices 12,13,14 |
| Rigid inverse round trip | original point within tolerance |
| Snap step 1, x=−1.5 / +1.5 | −2 / +2 (candidate tie rule) |
| Masses 1 kg at x=0, 3 kg at x=4 | COM x=3 m |
| Point mass 2 kg at offset (3,0,0) | parallel-axis contribution diag(0,18,18) kg·m² |
| v=(1,0,0), ω=(0,2,0), r=(3,0,0) | v_point=(1,0,−6) m/s |
| AABB touching | inclusive overlap true; strict overlap false |
| Zero quaternion / zero direction | explicit rejection |
| Singular matrix | no valid inverse |
| NaN / Infinity input | rejection at boundary |
| Slerp q and −q | orientation unchanged, unit norm |
| Mutate input after returned value | retained output not changed |

Golden cases are analytical references, not executed library tests. Verify randomized compose/inverse, quaternion orientation equivalence, AABB symmetry, finite outputs, scaled/large-coordinate behavior, stale scratch and independent worlds. Avoid tests comparing arbitrary rotations componentwise or requiring exact float equality.

## 10. glMatrix, ownership and performance

```mermaid
flowchart LR
    Game --> API["Math public semantic API"]
    Physics --> API
    API --> Ops["Math operation implementations"]
    Ops --> GL["gl-matrix"]
    Ops --> JS["Native scalar Math"]
```

Public structural values ↔ local numeric tuples or buffers in operation implementation. Pinned glMatrix 3.4.4 API/declarations verified later; no global setMatrixArrayType. Prefer explicit number tuple output when binary64 required and supported; verify no hidden Float32 intermediates. Physics conversions in Physics, Three conversions in Presentation. Do not import either SDK into Math. No global mutable scratch or private retained aliases. Out API optional when profiling supports it; input/output overlap default forbidden, exception per operation tested. Read-only output can be independent mutable JS object internally owned by recipient, not live alias of state. No deep cloning entire world for mathematics. No performance claims until workloads measured.

## 11. Verification and handoff

| Area | Required follow-up |
| --- | --- |
| 6.7 ECS | Component storage may use scalar/typed fields; no ECS→Math import; Game supplies typed data semantics |
| 6.8 Physics | Exact Rapier conversion, handles, shapes, length units, COM/inertia, finite solver state, precision tolerance |
| 6.11/6.12 | Game entity and definitions own frames, pose and part dimensions |
| 6.16/6.17 | Grid step/ties confirmation, socket mating, graph/physics mapping, merge/split conservation |
| 6.22 | Local gravity field and orientation semantics, world basis unchanged |
| 6.24–6.26 | Portable formats, quaternion validation/canonicalization decisions, checkpoint precision |
| 6.30 | Camera/asset conversion, interpolation, clip-space/normal matrix, discontinuity |
| 6.39 | Golden/property/negative tests, precision and allocation checks |
| 9/11/13 | Actual package installation, compiler compatibility, real physics and rendering integration |

No new Client→Engine dependency. No direct bitECS→Math dependency. No deterministic network model or serialization chosen.

## 12. Risks

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-MATHR01 | Axis/handedness or local/world frame mismatch | Critical | TS-MA03/08, ARCH-PRR05 | 6.8/6.16/6.30 |
| ARCH-MATHR02 | Quaternion order, sign or invalid normalization | Critical | TS-MA06/12 | 6.8/6.25/11 |
| ARCH-MATHR03 | Matrix storage or multiplication order mismatch | Critical | TS-MA07 | 6.8/6.17/6.30 |
| ARCH-MATHR04 | Float32 truncation or global glMatrix config changes behavior | Critical | TS-MA10/11, ARCH-COR08 | 9/11/13 |
| ARCH-MATHR05 | NaN, overflow or singular values enter solver | Critical | TS-MA12, ARCH-COR04 | 6.8/11/13 |
| ARCH-MATHR06 | Scratch/returned mutable aliases corrupt retained data | Critical | ARCH-COR02, TS-MA11 | 6.25/11/13 |
| ARCH-MATHR07 | Wrong COM/tensor frame/point velocity during merge/split | Critical | TS-MA14, TS-PE13 | 6.17/11 |
| ARCH-MATHR08 | Inappropriate uniform tolerance masks physical or geometry error | High | TS-MA12/20 | 6.8/6.16/8 |
| ARCH-MATHR09 | Grid ties/socket orientation inconsistent across contexts | High | TS-MA13 | 6.16/11 |
| ARCH-MATHR10 | Math geometry substitutes solver clearance or gameplay validation | Critical | TS-MA15, ARCH-PR04 | 6.8/6.16 |
| ARCH-MATHR11 | Public SDK types or unsupported tuple casts leak boundary | High | ARCH-ENGR03/09 | 9/12 |
| ARCH-MATHR12 | Unmeasured allocation or conversion overhead | High | ARCH-ENGR10, TS-MA11 | 6.39/11/13 |
| ARCH-MATHR13 | Incorrect assumption of bitwise cross-platform determinism | High | TS-MA17 | 7/11/13 |
| ARCH-MATHR14 | Visual interpolation mutates game pose or crosses discontinuity | High | TS-MA16, ARCH-PR12 | 6.30/11 |
| ARCH-MATHR15 | Portable state precision/schema changes without compatibility checks | High | TS-MA18, ARCH-COR15 | 6.24–26/15 |
| ARCH-MATHR16 | Premature broad math framework and unused APIs | High | TS-MA19, ARCH-PR16 | 6.41 |

16 risk records, 8 critical and 8 high, all open. These may overlap earlier records; not discovered defects.

## 13. Result

20 decisions ARCH-MATH01–20. Seven internal semantic groups, own readonly value contracts, column-major matrices and rigid transform conventions, explicit numerical/ownership policies and analytical golden cases. Selected object/tuple shapes, candidate tie behavior and candidate pure-test thresholds independently within delegated design; gameplay thresholds and library compatibility still open. Actual source, glMatrix install/runtime, solver validation, benchmark and integration tests not performed. Blind remains unchanged. Abstract internal group graph checked for cycles. Next: 6.7 ECS Architecture.
