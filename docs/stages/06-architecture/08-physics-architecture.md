# 6.8 — Physics Architecture

**Проект:** Rivet Paradox.
**Блок:** Engine Architecture, 4/5.
**Дата:** 2026-12-06.
**Статус:** технический дизайн; Rapier остаётся условным кандидатом. API names are conceptual, no installed package verification.
**План:** [Architecture Plan](00-architecture-plan.md).
**Предыдущие:** [Engine Core](05-engine-core.md), [Math](06-mathematics-and-geometry.md), [ECS](07-ecs-architecture.md).
**Основания:** [Contracts & Ownership](04-contracts-and-ownership.md), [Module & Dependency](03-module-and-dependency-architecture.md), [GDD Physics](../02-game-design/06-physics-system.md), [Construction](../02-game-design/04-construction-system.md), [Physics Tech Stack](../05-tech-stack/06-physics-engine.md), [Simulation](../05-tech-stack/09-simulation-technologies.md), [Math](../05-tech-stack/08-mathematics.md), [Storage](../05-tech-stack/16-storage-and-serialization.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose and scope

Define technical Physics World, runtime lifecycle, own contract types, body/collider/joint/force operations, query/event extraction, technical snapshot and dependency graph. Preserve GD-P01–18, especially aggregation, approximate loads, local rebuild and history. Game owns rules/graphs, not solver. No actual source or config creation, library install, prototype, final balancing, final character controller, network authority or rollback.

## 2. Reference and choices

| Evidence | Finding | Adaptation |
| --- | --- | --- |
| [Blind engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Target own movement/collision mechanisms, optional external adapter; Game interprets rules; independent rendering | Preserve boundary; Rapier chosen conditionally for more demanding RP rigid mechanisms |
| [Blind Engine Architecture Skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/engine/skills/engine-architecture/SKILL.md) | Minimal contracts, fixed-step, numerical edge cases, measured verification | Independent Physics World with semantic API |
| [Blind engine/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/src/index.ts) | Earlier verified actual export {}; no implemented physics | New detailed design, not copied working code |
| TS-PE01–24 | Candidate Rapier compat 0.21.0, Jolt fallback; known structural/snapshot gaps | Keep all candidates and open risks; no new dependency |
| ARCH-ENG04/09 and ARCH-MATH05 | Physics→Math only, own semantic values | No ECS→Physics or Physics→ECS coupling |

Alternatives: A own general solver; B raw Rapier API throughout Game; C general-purpose interchangeable engine framework; D thin semantic technical module with explicit world lifecycle. **Selected D.** Exact pinned JS calls, supported settings, declaration compatibility and native resource behavior must be verified at 9/11; stage-5 findings are recorded evidence, not a fresh installed SDK audit.

## 3. Critical GDD traceability

| GDD decision | Physics support | Domain owner / open gate |
| --- | --- | --- |
| GD-P01–08 | Technical bodies, fixed step, forces, mass, collision, material and joints | Game config and rules; actual numerical behavior |
| GD-P09 | Multiple local colliders on one body | Game rigid graph grouping, 6.17 |
| GD-P10 | Verified observations only | Game approximate structural loads; critical open |
| GD-P11 | Controlled local create/remove/replace and technical reads | Game topology plan, continuity, 6.17 |
| GD-P12–14 | Motors, field forces, movement/query primitives | Game mechanical/energy/character rules, 6.15/18/22 |
| GD-P15/16 | Configured stability, sleeping, CCD, measured optimization | Real scenarios and performance |
| GD-P17 | Technical native snapshot candidate | Game full state/history/restore, 6.25/26 |
| GD-P18 | Technical extensibility without gameplay coupling | Explicit new domain rules |

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-PHY01 | Scope & Solver |
| ARCH-PHY02 | Runtime Initialization |
| ARCH-PHY03 | Physics World & Ownership |
| ARCH-PHY04 | Technical References |
| ARCH-PHY05 | Coordinate & Numeric Boundary |
| ARCH-PHY06 | Body Types & Descriptors |
| ARCH-PHY07 | Collider & Shape Contracts |
| ARCH-PHY08 | Mass, COM & Inertia |
| ARCH-PHY09 | Forces, Torques & Impulses |
| ARCH-PHY10 | Explicit Step & Safe Phases |
| ARCH-PHY11 | Joints & Constraints |
| ARCH-PHY12 | Motor Capabilities |
| ARCH-PHY13 | Contact Materials & Filtering |
| ARCH-PHY14 | Technical Event Extraction |
| ARCH-PHY15 | Spatial Query Contract |
| ARCH-PHY16 | Rigid Aggregation Boundary |
| ARCH-PHY17 | Local Topology Rebuild |
| ARCH-PHY18 | Merge/Split Continuity |
| ARCH-PHY19 | Structural Load Boundary |
| ARCH-PHY20 | Local Gravity & Fields |
| ARCH-PHY21 | Character & Vehicle Technical Capabilities |
| ARCH-PHY22 | Stability & Performance |
| ARCH-PHY23 | Technical Snapshot & Association |
| ARCH-PHY24 | Restore Candidate & Lifetime |
| ARCH-PHY25 | Native Resource Management & Faults |
| ARCH-PHY26 | File Structure, Contracts & Verification |

### 6.8.1. Scope & Solver (ARCH-PHY01)

Alternatives: Own general solver; raw Rapier in Game; universal multi-solver framework.

**Принято:** Engine physics/ provides headless technical dynamics, constraints, contacts and queries; conditional @dimforge/rapier3d-compat@0.21.0 per TS-PE01/02. Only physics implementation imports Rapier. Game uses semantic contracts via @engine; no SDK objects in public types. No second solver installed, no general physics abstraction beyond real needs. Jolt fallback requires evidence and explicit review. No rendering, ECS, wall time, networking or gameplay dependencies.

Основания: TS-PE01–03/24; ARCH-ENG04/06/09; Blind engine-flow.

Проверка: 9 actual API/packaging; 11/13 feasibility..

### 6.8.2. Runtime Initialization (ARCH-PHY02)

Alternatives: Implicit init on import; every world initializes independent WASM; ready before success.

**Принято:** Explicit preparePhysicsRuntime candidate, asynchronous readiness before createPhysicsWorld. Runtime readiness scoped to execution context; deduplicate concurrent initialization only if actual API supports. State uninitialized/pending/ready/failed, report failure and documented retry or replacement, no indefinite automatic retry. No import-triggered Game/World/loop; verify upstream module evaluation and load behavior. Math/ECS independent. Runtime module shared code not shared world; no mandatory SharedArrayBuffer/cross-origin isolation.

Основания: TS-PE02/23; ARCH-ENG11; ARCH-CO05/13/16.

Проверка: 9 Node/browser/WASM init failure and concurrent worlds..

### 6.8.3. Physics World & Ownership (ARCH-PHY03)

Alternatives: Global singleton; ECS world owns solver; raw World public.

**Принято:** One independently owned iPhysicsWorld capability per required Game simulation world, with private Rapier World, technical registries, event queue, query state and owned optional controllers. World config includes validated base gravity and required solver settings; no Game participant/mode rules. Creating consumer owns lifetime, world owns native resources. No global body stores. World states ready/faulted/disposed, protected stepping/query/mutation phase as appropriate. Technical standalone consumer allowed. World construction sync candidate after runtime readiness.

Основания: TS-PE03/23; ARCH-CO01/05/14; ARCH-ENG12.

Проверка: Two-world isolation, creation failure, release..

### 6.8.4. Technical References (ARCH-PHY04)

Alternatives: Persist raw numeric handle; expose Rapier wrappers; use Game part IDs.

**Принято:** Opaque distinct iPhysicsBodyRef, iPhysicsColliderRef, iPhysicsJointRef tokens, world-local live maps plus reverse native handle maps, same semantic strategy as ECS without importing it. Token identity checked with world readiness and type; native handle stays private. Remove cascades invalidate dependent refs, restore creates new tokens even if native handles match. No public raw handle or wrapper, no unbounded tombstones, no stable Game IDs. Mapping overhead and exact native handle semantics verify. Snapshot-local association key distinct from live token; Game maps stable IDs separately.

Основания: TS-PE03/21; TS-EC03/10; ARCH-CO06; ARCH-ECS03/04.

Проверка: Wrong-world/type, stale/ref reuse, cascade, restore..

### 6.8.5. Coordinate & Numeric Boundary (ARCH-PHY05)

Alternatives: Three Vector3/Quaternion; arbitrary scaling; silently accept NaN.

**Принято:** Use iVector3/iQuaternion/iRigidTransform from Math public index, SI, right-handed Y-up, XYZW, physical pose rigid translation/rotation only. Rapier conversion private; explicit dimensions, local/world frames, mass, force, dt seconds. Validate finite input, positive shape dimensions, unit axes/quats within owner policy, representable solver range. Solver output finite and valid before publication; unacceptable invalid state faults technical world, no silent zero fallback. lengthUnit and tolerance candidates calibrated on actual version; no promise binary64 solver.

Основания: TS-MA03–12; ARCH-MATH05/08/10/15; TS-PE16.

Проверка: 9/11 conversion and finite tests; scale scenarios..

### 6.8.6. Body Types & Descriptors (ARCH-PHY06)

Alternatives: Everything dynamic; teleport kinematic as force; game categories in solver.

**Принято:** Technical body kind fixed, dynamic, kinematic position-driven or velocity-driven (actual capabilities verified). Descriptor discriminated by kind, initial worldFromBody pose, velocity where valid, damping, gravity scale, CCD/sleep/lock options only when needed. Fixed/dynamic/kinematic transitions explicit and validated, not automatic mode switch; Game decides why and when. Position-driven kinematic target differs from teleport; preserve/clear velocity and wake according to explicit operation contract. No domain category fields.

Основания: GD-P02/04; TS-PE05; ARCH-ENG09.

Проверка: 6.15/6.16 and 11 body transitions, moving platforms..

### 6.8.7. Collider & Shape Contracts (ARCH-PHY07)

Alternatives: Render mesh collision everywhere; implicit half size; dynamic trimesh default.

**Принято:** Collider descriptor includes owning body, bodyFromCollider local rigid pose, shape discriminated union and technical material/filter/event settings. Baseline cuboid halfExtents, ball radius, capsule halfHeight (cylinder half-length excluding caps) + radius; cylinder and convex hull when required; static environment trimesh/heightfield candidate subject to proof. No arbitrary dynamic mesh collision, no zero/negative size, no mutable geometry alias. Collider per part or multiple per part as needed; Game owns mapping. Sensor status distinct from collision group; no authoritative mesh LOD.

Основания: GD-P06/09; TS-PE06/15; ARCH-MATH09/11.

Проверка: 9 exact constructors; 11 shape, compound and query tests..

### 6.8.8. Mass, COM & Inertia (ARCH-PHY08)

Alternatives: Add density plus same body mass; assume body origin=COM; sum diagonal moments.

**Принято:** Per-body mass strategy explicit: derive contributions from collider densities or explicit collider masses as supported, or deliberate explicit body mass properties with collider contributions disabled/controlled. No unintentional additive double mass. Sensor mass policy explicit (non-contributing baseline, verify native API). Technical read of mass/local COM/inertia where needed; use solver-computed properties when valid, avoid redundant authority. Body frame ≠ COM; full tensor or principal inertia+orientation conversion only as verified. Positive total dynamic mass and valid inertia, fixed bodies not treated as infinite numeric mass. Recompute after collider changes at verified boundary.

Основания: GD-P05; TS-PE07/08; ARCH-MATH13; ARCH-CO01.

Проверка: Known mass/COM/inertia; sensor, attach/detach, recompute..

### 6.8.9. Forces, Torques & Impulses (ARCH-PHY09)

Alternatives: Every system resets forces; accumulating addForce per tick; impulse per substep regardless of semantics.

**Принято:** Game gathers effects per body with defined frame and point of application; Physics provides set/clear/apply technical forces and torques and instantaneous impulses as distinct operations. One Game owner of summed persistent force state; preferred per-substep replace/clear+apply aggregate once at safe boundary, verify Rapier persistence semantics. Don't clear one source after another applied; don't double count gravity or impulse. Force at point torque r×F relative COM; angular impulse distinct. Explicit wake policy; continuous force integrated over dt, one-shot impulse once unless domain deliberately subdivides total.

Основания: GD-P04; TS-PE10/19; TS-ST09; ARCH-MATH13.

Проверка: Force persistence, substep equivalence, point torque, wake tests..

### 6.8.10. Explicit Step & Safe Phases (ARCH-PHY10)

Alternatives: RAF inside solver; hidden automatic substeps; gameplay callback during step.

**Принято:** Physics step advances exactly one explicitly requested physical substep, dt>0 finite seconds and allowed config, caller Game owns total tick/substep count and order. Set solver timestep through verified API; N=1 initial candidate at 60 Hz Game rate, N=2/4 only measured. Distinguish solver iterations and internal CCD substeps from explicit physics steps. Step synchronous; no await/callback gameplay mutation; extract technical results at approved boundary. Query freshness and structural mutations tracked explicitly; no successful tick if solver integrity unknown. Final step order 6.9/6.14.

Основания: GD-P03; TS-PE04; TS-ST03/08–12; ARCH-CO10/15.

Проверка: 9 API, 11 step/forces/phase tests..

### 6.8.11. Joints & Constraints (ARCH-PHY11)

Alternatives: One universal constraint descriptor; weld every part with fixed joint; native multibody assumed.

**Принято:** Separate technical joint kinds with local anchors and frame/axes, explicit bodyA/bodyB, limits and contact policy. Baseline revolute and prismatic for moving mechanisms, fixed only when genuinely needed as constraint (rigid group aggregation preferred), spherical/spring/rope/generic conditional on consumer and actual JS support. Use impulse joints candidate; multibody joints not baseline. Normalize axes, validate endpoints and allowed ranges, local axis conventions per kind; verify whether API supports independent local axes/frames before promising arbitrary orientation. Reject same-body constraint where invalid; cycles allowed by Game graph subject to solver stability.

Основания: GD-P08/09/12; TS-PE09; ARCH-MATH10.

Проверка: 9 exact JointData; 11 anchors, cycles, limits, stability..

### 6.8.12. Motor Capabilities (ARCH-PHY12)

Alternatives: Motor target is energy consumption; pretend reaction impulse available; unlimited force.

**Принято:** Technical motor target mode velocity or position, parameters and force/torque limit only where actual JS joint API supports. Units per rotational/translational joint and motor model, verify setters/force limits and sign conventions. Game computes control signal, available energy and target/limit, interprets actual behavior and accounts for energy. No automatic power/energy formula from configured maximum force, no reaction measurement guarantee. Unsupported capability explicit, feasibility gate for powered mechanics.

Основания: TS-PE10/11/18; GD-P12; ARCH-ENG09.

Проверка: 11 motor under load, limit behavior, energy handoff 6.18/19..

### 6.8.13. Contact Materials & Filtering (ARCH-PHY13)

Alternatives: Use visual materials as collider config; hardcode team masks; disable all connected collisions.

**Принято:** Technical collider friction/restitution and combination settings according to pinned API, collision groups vs solver groups distinguished, sensors and event flags separate. Game defines material values and filtering policy, including related bodies and detached parts. World accepts neutral explicit masks/technical predicates only as required; no gameplay category knowledge. Validate supported bit widths/mask semantics, query filters independent of simulation groups where required. No global exclusion disabling legitimate contacts. Contact toggles on joints verified. Material/contact settings not linked to graphics.

Основания: GD-P06/07; TS-PE14/15; ARCH-CO04.

Проверка: 9 group API; 11 sensor, masks, joint contacts, material tests..

### 6.8.14. Technical Event Extraction (ARCH-PHY14)

Alternatives: Game callbacks from EventQueue; damage per contact event; expose temporary native event object.

**Принято:** World owns EventQueue and extracts bounded technical event batches after substep, copies necessary primitive fields before native temporary data invalidated, translates known refs or reports unmapped reference explicitly. Collision start/stop, contact force aggregate and manifold observations separate. Force event aggregate is not internal joint reaction or per-point impulse; distinguish force N, impulse N·s, normals/frame/sign, and substep association. Enable event flags/thresholds selectively. No mandatory gameplay decisions in callback. Drain once per defined step; overflow cannot silently discard required data, explicit fault/backpressure policy chosen with limits. Game converts to committed domain events and deduplicates effects.

Основания: TS-PE11/14; ARCH-CO08/15; TS-ST09.

Проверка: 9 event API; 11 start/stop, force thresholds, callback lifetime..

### 6.8.15. Spatial Query Contract (ARCH-PHY15)

Alternatives: Visual raycast authorizes placement; stale query after topology edit; return SDK hit.

**Принято:** Neutral ray cast (unit direction, maxDistance m), shape cast (explicit displacement or normalized direction and distance, verified backend parameterization), intersections/overlap, selected contact queries. Technical hit includes collider/body refs, distance or time parameter explicitly, point/normal where actually supported; no fabricated fields. Filters allow explicit exclusions, groups and sensor policy. Define inside/initial overlap behavior per query, optional nearest/all when needed and explicit tie policy (Game stable order where meaningful). Query results independent or scoped; no raw SDK. Ensure freshness after mutation using verified propagation/update procedure; reject query while inconsistent. Physics query is not gameplay authorization.

Основания: TS-PE20; ARCH-MATH11; GD-B08; ARCH-CO08.

Проверка: 9 exact query API/freshness; 11 moving shape, initial overlap, filters..

### 6.8.16. Rigid Aggregation Boundary (ARCH-PHY16)

Alternatives: One rigid body per part always; physics discovers construction graph; compound loses individual data.

**Принято:** Game computes connected rigid groups from domain graph; Physics accepts explicit technical body and many attached colliders/local poses. No Physics→ECS or domain graph dependency. Game maps part→body/collider refs and stable group identity if needed. Moving joint groups separate bodies; part properties/health retained by Game. Compound body's internal rigid edges have no solver joint reaction. No automatic part break or grouping in Physics. Actual aggregation algorithm and shape/mass policy 6.17.

Основания: GD-P09; TS-PE08/11; TS-EC09/10; ARCH-ECS16.

Проверка: 6.17/11 assembly mapping, individual contact addressability..

### 6.8.17. Local Topology Rebuild (ARCH-PHY17)

Alternatives: Destroy whole world on every edit; mutate during solver callback; assume transactional native mutation.

**Принято:** Game prepares affected rigid groups and mapping changes, verifies graph connectivity/alternate paths, captures old pose/COM/velocity/mass/joint data and plans replacements. Physics provides explicit creation/removal and validated technical operations at safe boundary. Local candidate operations preserve unaffected bodies where supported; temporarily created resources not published, no solver step during incoherent composition. If partial native failure cannot compensate reliably, mark faulted and recover via verified Game checkpoint/replace, not claim atomic rollback. Invalidation and event/query freshness explicit. Exact merge/split algorithm 6.17.

Основания: GD-P11; TS-PE12/13; ARCH-CO10; ARCH-ECS16.

Проверка: 6.17/11 failure injection, local rebuild, stale handle tests..

### 6.8.18. Merge/Split Continuity (ARCH-PHY18)

Alternatives: Copy old velocity to all fragments; reset movement after edit; conserve kinetic energy universally.

**Принято:** At split reference new COM velocity v_i=v_old+ω_old×(c_i−c_old), retain angular velocity baseline for rigid separation before modeled impulses; old/new COM in same world frame. Recompute mass/inertia, validate total mass and momenta for closed non-destructive fixture. Merge reference total linear P=Σm_i v_i, angular about new COM L=Σ(I_i^world ω_i+(c_i−c_new)×m_i v_i); v_new=P/M, ω_new=I_new^-1 L when well-conditioned, with physical/domain constraints and external work handled explicitly. Static/kinematic transitions and singular tensor cases separate. No unconditional energy conservation in inelastic merge. Game owns algorithm; Physics exposes necessary technical reads/writes; verify actual feasibility.

Основания: TS-PE07/13; ARCH-MATH13; GD-P05/11.

Проверка: 6.17/11 momentum and COM continuity tolerances..

### 6.8.19. Structural Load Boundary (ARCH-PHY19)

Alternatives: Contact force equals weld load; read nonexistent JS reaction API; solver decides strength.

**Принято:** Critical open design risk TS-PER01/02: no direct internal joint forces for aggregated rigid edges; stage-5 investigation did not establish full JS joint reaction impulse access. Physics provides only verified technical observations: body state, applied effects, mass properties, contacts and supported joint/motor data. Do not fabricate reaction values or infer exact internal loads from contact force. Game structural subsystem must approximate load distribution for gravity, external impacts, torques, devices and alternate paths; cyclic graph algorithm, calibration and failure thresholds 6.17/6.21. Preserve GDD requirement; if unsatisfactory evidence revise with owner approval, not silently drop load-based failure.

Основания: GD-P10; TS-PE11/12; TS-PER01/02/08.

Проверка: Critical early 8/11/13 fixtures: cantilever, supported beam, cycles, motor loads..

### 6.8.20. Local Gravity & Fields (ARCH-PHY20)

Alternatives: gravityScale sets arbitrary direction; apply full gravity twice; one COM force captures all gradients.

**Принято:** World base g and per-body scalar gravityScale are technical settings; Game owns effective field and anomaly rules. Uniform effective acceleration candidate supplemental F=m(g_eff−s*g_world) for active scale s, applied once via aggregate force owner. For spatially varying fields across compound group, investigate per-part force plus summed torque about COM; no universal exact force model. Explicit wake policy and field boundary transitions; fixed/kinematic body effects according to Game rules. No anomaly classes in Physics.

Основания: TS-PE19; GD-P13/18; ARCH-MATH13.

Проверка: 6.22, 11 field directions, sleep, force accumulation..

### 6.8.21. Character & Vehicle Technical Capabilities (ARCH-PHY21)

Alternatives: Choose controller prematurely; engine owns walking/driving; raycast vehicle as all cars.

**Принято:** Expose narrow technical movement/query primitives and optional character-controller resource only if validated. Dynamic controlled character vs kinematic capsule/KinematicCharacterController remains unresolved per TS-PE17, evaluate arbitrary gravity/up, platform support, contact response. User-built vehicle uses bodies, joints/motors and contacts; DynamicRayCastVehicleController optional candidate only if real consumer and mechanics fit. No mandatory dedicated controller framework or artificial traction model. Game character/mechanism rules 6.15/6.18.

Основания: GD-P12/14; TS-PE17/18; ARCH-ENG09.

Проверка: 8/11 scenarios; no final character backend..

### 6.8.22. Stability & Performance (ARCH-PHY22)

Alternatives: Change solver quality by graphics preset; all CCD; infinite iterations; hard limit from benchmark.

**Принято:** Technical config and supported overrides: sleep/wake, selective CCD, iterations, explicit substeps, shape choice, valid mass ratios and tolerances. Game selects settings under consistent simulation contract; no FPS-based rule drift. Avoid hard-coded unsupported limits. W1/W2/W3 workloads not caps, measure contacts, constraints, compound rebuilds, memory and solver time. Expose bounded diagnostic counters/read data only as needed, wall-time profiling external. No promise of stability on long beams/cycles or large ratios until tested.

Основания: GD-P15/16; TS-PE16/24; TS-RV09; ARCH-ENG16.

Проверка: 8/11/13 workload and numerical acceptance..

### 6.8.23. Technical Snapshot & Association (ARCH-PHY23)

Alternatives: Raw bytes portable Blueprint; restore old wrappers; assume all queues/controllers captured.

**Принято:** World native snapshot candidate from TS-PE21. Physics returns owned opaque compatible checkpoint payload + technical association metadata needed for reconstruction; native identifiers remain private inside payload/mapping mechanism, Game associates its stable IDs using opaque snapshot-local keys. Need verify native handle preservation or reliable mapping after restore; do not assume. Snapshot includes compatibility info from actual solver/build/config, required extra technical state not included by native snapshot (event drain boundary, optional controllers, parameters). Capture only coherent boundary, independent bytes; consumer mutation cannot corrupt internal history. Trusted payload only, size/provenance/version validation before native restore; no arbitrary imported binary. Game owns complete snapshot, history and formats.

Основания: GD-P17; TS-PE21/22; TS-SS16/17; ARCH-CO17; ARCH-ENG14.

Проверка: 6.25/26, 9 native API, 11 next-step and mapping tests..

### 6.8.24. Restore Candidate & Lifetime (ARCH-PHY24)

Alternatives: Restore in-place with old wrappers; free old before validating; assume exact replay.

**Принято:** Prepare candidate physics world from compatible trusted payload, create new technical refs, rebuild association mapping and necessary controller/event/query resources, validate finite state, body/collider/joint relationships and expected config. Game coordinates candidate ECS/domain mapping, publishes replacement only at safe boundary, retains old valid world until successful handoff where feasible; dispose failed candidate and old world after successful transfer. Old refs invalidated on replacement. Pending events policy at 6.25/26, no repeated old events by default; verify first and next step with real solver. Peak memory during candidate restore open; no deterministic cross-platform guarantee or network rollback decision.

Основания: TS-PE21–23; ARCH-CO17; ARCH-ECS19; TS-ST19.

Проверка: 6.26/11/13 next-step, stale refs, memory, failed restore..

### 6.8.25. Native Resource Management & Faults (ARCH-PHY25)

Alternatives: GC frees WASM immediately; free every borrowed object; retry broken world.

**Принято:** Track explicit ownership for World, EventQueue, optional controllers and any other documented separately owned WASM resources. Verify actual 0.21.0 free/remove semantics and dependencies; don't free borrowed wrappers or double-free world-owned bodies/colliders/joints. Creation failure cleans acquired resources; dispose safe repeat, block operations afterward; release independent resources even on cleanup error and report. Unexpected native failure marks world faulted if integrity uncertain; expected invalid descriptor/ref/phase rejected distinctly. No raw internal error in user output. Measure live resource counts and heap high-water, not assume allocated WASM pages shrink.

Основания: TS-PE23; ARCH-CO11–14; ARCH-ENG15.

Проверка: 9/11 repeated init/restore/dispose, partial failure/leak..

### 6.8.26. File Structure, Contracts & Verification (ARCH-PHY26)

Alternatives: One giant physics.ts; generic solver wrapper for everything; only mocked tests.

**Принято:** Owner-local runtime, handles, body, collider, joint, force, query, events, snapshot, world, backend groups with explicit public index and no internal self-barrel. Private backend leaf calls selected SDK; public contract leaves independent of native types; math only sibling dependency. Detailed graph and file tree §5. Verify selected actual package on Node/browser; critical structural and snapshot feasibility tests require real solver; no implementation now. No new library or unsupported API assumed. Fallback only with evidence and explicit decision.

Основания: ARCH-ENG03–06/17; TS-PE24; TS-TD03/04; Blind codeStyle.

Проверка: 6.39/6.41, 9/11/13..

## 5. File structure and dependencies

Projected design, not source scaffold. Each group has owner-local contracts; optional controller helpers or extra shape implementations only when chosen by consumer.

```text
engine/src/physics/
├── runtime/
│   ├── runtime.types.ts
│   └── preparePhysicsRuntime.ts
├── handles/
│   ├── handles.types.ts
│   └── handleRegistry.ts
├── backend/
│   ├── backend.types.ts
│   ├── rapier.ts
│   └── rapierConversion.ts
├── body/
│   ├── body.types.ts
│   ├── body.ts
│   └── massProperties.ts
├── collider/
│   ├── collider.types.ts
│   ├── shape.types.ts
│   ├── collider.ts
│   └── shape.ts
├── joint/
│   ├── joint.types.ts
│   ├── joint.ts
│   └── motor.ts
├── force/
│   ├── force.types.ts
│   └── force.ts
├── query/
│   ├── query.types.ts
│   ├── rayCast.ts
│   ├── shapeCast.ts
│   └── intersections.ts
├── events/
│   ├── events.types.ts
│   └── drainPhysicsEvents.ts
├── snapshot/
│   ├── snapshot.types.ts
│   ├── capturePhysicsSnapshot.ts
│   └── restorePhysicsSnapshot.ts
├── world/
│   ├── world.types.ts
│   ├── createPhysicsWorld.ts
│   ├── physicsStep.ts
│   └── disposePhysicsWorld.ts
└── index.ts
```

Runtime readiness and native module import routed through private backend; raw SDK types only in backend/private integration leaves as necessary, never public contract files. Backend leaf works on native/numeric technical arguments and own internal types, does not import higher body/world/query types. rapierConversion may import Math public types, maps components explicitly; domain descriptor conversion occurs in owning group or via neutral backend input. Public types import only lower contract leaves, not implementation. Snapshot restore helper prepares private restored native resources/metadata; world composition constructs public world capability without snapshot→world import. World owns step and teardown. If optional controller introduced, define separate responsibility and graph refinement before implementation. No generic managers/, systems/, gamePhysics/, rendering/ or graph library in Engine.

```mermaid
flowchart TD
    W[world] --> RT[runtime]
    W --> H[handles]
    W --> B[body]
    W --> C[collider]
    W --> J[joint]
    W --> F[force]
    W --> Q[query]
    W --> E[events]
    W --> S[snapshot]
    W --> BE[backend]
    RT --> BE
    B --> H
    C --> H
    J --> H
    F --> H
    Q --> H
    E --> H
    S --> H
    B --> BE
    C --> BE
    J --> BE
    F --> BE
    Q --> BE
    E --> BE
    S --> BE
    Q --> C
    S --> RT
    BE --> R[Rapier]
```

Group dependencies (additional direct Math public imports allowed for runtime-independent value contracts in body/collider/joint/force/query/events/snapshot/world/backend as needed; no Math reverse import):
| Consumer | Allowed providers |
| --- | --- |
| index | runtime, handles, body, collider, joint, force, query, events, snapshot, world public contracts/operations |
| world | runtime, handles, body, collider, joint, force, query, events, snapshot, backend |
| runtime | backend |
| handles | none |
| body / collider / joint / force / events | handles, backend |
| query | handles, collider (shape contract leaf), backend |
| snapshot | runtime, handles, backend |
| backend | Rapier, Math |
No own root or module barrel import from implementation; no cycle; group graph checked abstractly only. Query→collider restricted to shape contracts, not mutating collider operations. World composition passes necessary registry/resource contexts to lower functions; no lower group imports world. Contract leaves cannot reference SDK declarations. Root @engine exports selected public types/operations, no raw backend. Tests under engine/tests/physics/ by corresponding behavior, integration with Game separately. No files created now except this document.

## 6. Public semantic contract inventory

Names and signatures below are design candidates, not actual native API. Use ARCH-MATH05 types via Math; opaque tokens created by world. Public DTOs retain no SDK type or native wrapper.

```ts
type tPhysicsBodyKind =
  | 'fixed'
  | 'dynamic'
  | 'kinematicPosition'
  | 'kinematicVelocity';

type tPhysicsShape =
  | { readonly kind: 'cuboid'; readonly halfExtents: iVector3 }
  | { readonly kind: 'ball'; readonly radius: number }
  | {
      readonly kind: 'capsule';
      readonly halfHeight: number;
      readonly radius: number;
    };

interface iPhysicsBodyState {
  readonly worldFromBody: iRigidTransform;
  readonly linearVelocity: iVector3;
  readonly angularVelocity: iVector3;
}
```

Illustrative minimum shape set only; additional supported shape kind requires consumer and native compatibility. Full body descriptors discriminated by kind and supported properties, not final all-optional interface. BodyState linearVelocity reference point must be explicitly specified as COM velocity for dynamics and verified with native API; static/kinematic semantics documented separately. Pose origin not COM. Technical descriptor validation and explicit result/fault semantics per owner. Exact method names chosen after pinned API check.

| Group | Public candidates | Contract semantics |
| --- | --- | --- |
| Runtime | preparePhysicsRuntime | Async readiness/failure; no world |
| World | createPhysicsWorld, dispose | Explicit owned instance, validated config |
| References | iPhysicsBodyRef, iPhysicsColliderRef, iPhysicsJointRef | Opaque world-bound lifetime |
| Bodies | createBody, removeBody, readBodyState, setBodyVelocity, setKinematicTarget | Technical operations, kind/phase preconditions |
| Mass | readMassProperties, applyMassProperties where needed | COM/frame/inertia semantic values |
| Colliders | attachCollider, removeCollider, readColliderState | Body-local pose, validated shape/settings |
| Joints | createJoint, removeJoint, configureMotor | Local anchors/axes, limits, supported model |
| Forces | replaceBodyForces, applyImpulse, applyAngularImpulse | Explicit ownership, force vs impulse units; actual setter strategy verified |
| Queries | castRay, castShape, queryIntersections, readContacts | Filters, hit semantics, freshness |
| Step | stepPhysics | Exactly one requested physical substep, no gameplay clock |
| Events | drainPhysicsEvents | Copied technical batch per documented boundary |
| Snapshot | capturePhysicsSnapshot, restorePhysicsSnapshot | Owned trusted opaque payload, association mapping, candidate world |
| Diagnostics | readTechnicalStats where needed | Read-only counts/status, no wall-time profiling |

A coherent iPhysicsWorld capability may group these operations or expose owner-local interfaces as needed; no mandatory central global Engine. Operation names are illustrative. Game does not access native handles, World, EventQueue or objects through API.

## 7. World and native ownership

| Resource | Owner | Lifetime |
| --- | --- | --- |
| WASM module readiness | Runtime execution context | Shared readiness only where supported |
| Physics world capability | Creating Game/standalone consumer | Explicit transfer/dispose |
| Native World | Physics world implementation | Owned; actual free semantics verified |
| Bodies/colliders/joints | Native world / technical registry | Scoped refs, cascades tracked |
| EventQueue | Physics world | Separately released if owned per API |
| Optional controller | Physics world or explicit resource owner | Verified dependency order/release |
| Query state / event buffer / scratch | Physics world | Scoped; invalidate on mutation/restore |
| Game part/group mapping | Game | Not stored as domain IDs by Physics |
| Native snapshot bytes and association metadata | Returned owned capture, Game history owns retained copy | Version-bound; no live refs |
| Renderer objects | Client | Not Physics |

No double free of borrowed wrapper. Removing a body may cascade native collider/joint deletion; verify exact behavior, invalidate registry refs and track affected technical references before/after operation, do not issue duplicate removal. Removing a collider/joint explicit. Native allocation failure does not publish a false valid handle. Handle registry only live associations, no global mutable store or indefinitely retained tombstones. Need measure map/token overhead.

## 8. Step, forces, queries and events

Technical sequence for one substep (illustrative, final Game system phases 6.14):
1. Game gathers technical effects and controller targets, validates domain intent.
2. Apply controlled structural changes if required at safe boundary; update native query state as verified.
3. Set/reset aggregated persistent forces and torques once per designated owner policy; apply scheduled one-shot impulses once; configure motor targets.
4. Advance explicit physical dt. No Game logic inside native callbacks; narrow technical filters only if validated.
5. Extract copied technical state/contact/event data, drain event queue per substep. Verify finite solver state and reference mapping.
6. Game interprets results, performs later controlled structural changes, then publishes coherent state. If native world integrity is unknown, stop and fault; do not pretend step succeeded.

N=1 baseline candidate; if N explicit substeps, sum dt equals Game tick duration. Continuous force integrated over duration; one-shot impulse not multiplied by N. Solver internal CCD steps/iterations not equivalent to Game substeps. Technical event batch identifies substep through explicit input/context or caller association, not a Game tick scheduler in Physics. No promise event ordering from solver equals gameplay ordering; Game defines significant order/deduplication.

Query contract specifies query origin/shape frame, unit direction or displacement convention, max distance/time, filter groups/exclusions, sensor policy, initial overlap behavior, nearest/all and output validity. Native APIs differ, translate documented semantics not names. No query on partial incoherent state; update propagation after pose/collider mutation and restore must be tested; never claim fresh query based only on World.step assumption. Hit point/normal only when backend supports, no fabricated contact. Result refs may become stale after topology mutation; checked before reuse.

Event extraction distinguishes collision begin/end, contact force aggregate for pair/substep, manifold observations. No raw temporary event/manifold wrapper escapes callback. If removal invalidates reference before extraction, capture association at event extraction boundary before removal or explicit missing-ref status; Game maps events while association valid. Required data overflow is explicit failure, no silent drop. No joint reaction or internal stress implied by contact events. Game decides damage once per proper domain event.

## 9. Compound bodies and mechanical constraints

Game rigid graph determines group membership. Example:
- 5 frame parts connected rigidly: one technical body and at least one collider per represented physical part where needed, individual part IDs and damage retained.
- wheel connected by revolute: separate body and joint with validated local anchors/axes.
- If one edge breaks but alternative rigid path remains, Game need not split body.
- If connected rigid group partitions, local rebuild only affected groups, preserve other world objects when supported.

Collider local transform bodyFromCollider = bodyFromPart ∘ partFromCollider; Game supplies neutral descriptors. Physics doesn't know graph or part names. Body reference does not identify whole assembly durably. Technical native joints connect bodies, not arbitrary Game graph edges inside compound. A motor target or maximum configured effort is not actual measured reaction/work.

Physical continuity references (closed fixture before extra external impulses):
Split: v_i = v_old + ω_old × (c_i−c_old); ω_i=ω_old baseline. Recompute mass and inertia. Merge: P=Σm_i v_i; c_new common-frame COM; L=Σ(I_i^world ω_i+(c_i−c_new)×m_i v_i); v_new=P/M; solve I_new ω_new=L when well-conditioned. No general guarantee for fixed/kinematic conversions, external work, damaged mass, constraints or inelastic energy loss. Game algorithm 6.17; verify real Rapier mass update and state setting order. Physics provides needed values, no domain conservation policy. Partial mutation is not an automatically transactional solver operation; no step while inconsistent, verified compensation or fault/recovery.

## 10. Structural loads: unresolved critical feasibility

GD-P10 remains mandatory. TS-PE11 and TS-PER01/02 establish gap: internal edges in a rigid compound are not solved as native joints, and full JS joint reaction impulse access was not established by stage-5 research. ContactForceEvent cannot stand in for either internal stress or joint reaction. Required technical observations: body pose/velocity/mass/COM, applied effects, contact data and only verified joint/motor observations. Define appropriate units, frames and timing; do not invent reaction forces.

Game Structural/Damage model must approximate per-component/edge loads including self-weight, forces, torques, motors and alternative load paths. Need design in 6.17/6.21 and early feasibility fixtures:
| Fixture | Expected qualitative behavior |
| --- | --- |
| Unsupported cantilever under self-weight | Load distribution recognizes support and bending demand |
| Supported beam | Load response reflects support arrangement |
| Closed rigid frame with alternative path | One broken edge need not split group; load redistributes |
| Driven hinge and restrained load | Technical motor effect not assumed exact reaction |
| Collision at one collider | Correct part association, no double counting |
| Split under motion | Consistent mass/momentum and unaffected remaining topology |

No final structural load algorithm or numeric threshold at 6.8. Real solver and domain approximation must be compared; failed feasibility triggers explicit decision, not automatic GDD reduction. Jolt fallback cannot itself solve internal compound reactions absent a domain model. Keep TS-PER01/02/03/12 open.

## 11. Technical snapshot and restore

Native snapshot candidate is internal version-dependent data, not full Game or Blueprint. Proposed association protocol:
- Game supplies list of required live technical refs or associates snapshot-local keys to refs at capture boundary.
- Physics produces owned opaque payload and snapshot-local associations; raw native handle mapping remains private in physics capture data. Snapshot-local keys not durable Game IDs.
- During compatible restore, candidate creates new technical refs for restored objects; returns map from snapshot-local keys to new refs. Actual native identity restoration must be verified; if reliable association unavailable, alternate reconstruction/checkpoint strategy explicitly investigated.
- Game stores stable domain ID→snapshot-local key relationships and all required ECS/graph/rule/time state separately.
- Rebuild required query/event/controller state explicitly; native World snapshot does not imply serialization of external queues, callbacks or controllers.
- Validate candidate against Game and technical invariants, hand off at safe boundary; release old world only after successful replacement where feasible. Old refs invalid, failed candidate released.

Candidate payload compatibility includes actual package/build/config and format version; trusted origin, size and compatibility checked before native restore. Independent bytes (no mutable alias to retained history). No arbitrary external binary import. Snapshot memory including peak candidate+old world and history remains measured risk. First/next-step behavior, motor limits, sleep, topology, contact events and mapping verify. No bitwise deterministic or network reconciliation guarantee.

## 12. Numeric and lifecycle contracts

Technical value types, coordinates and units inherited from Math. Validate descriptors and conversion range, shape size, orientation, direction, mass and inertia; solver precision distinct from binary64. Tolerance policy per actual scenario, not global epsilon. Wake/sleep policy explicit on effects and edits. Base gravity plus supplemental field forces never double applied. For uniform g_eff, F_extra=m(g_eff−s*g_world); nonuniform field torque integration remains domain design. Sensor mass contribution explicit, test actual behavior.

Lifecycle: runtime uninitialized→pending→ready or failed; caller may use reviewed retry policy. World creating→ready, faults on unknown integrity, disposed terminal; step only ready and appropriate phase. Partial init cleanup, idempotent public dispose, exact native free/remove semantics verified later. Release dependency resources in appropriate order, not assume every native wrapper separately owned. No synchronous gameplay callback in solver. Invalid expected technical input/ref/phase distinguishable from unexpected invariant failure; no UI or network error strings. On fault Game owns controlled recovery; no unsafe continue. Profiling outside Physics and no browser clocks. No automatic reduction of simulation accuracy by graphics settings.

## 13. Verification and acceptance gates

| Future check | Expected criterion |
| --- | --- |
| Pinned Rapier install, TS headless, Node/browser WASM | Actual 0.21.0 API/types/init/free/load compatible |
| Concurrent init and two worlds | Independent data and native resources |
| Wrong-world/stale ref, body remove cascade | Explicit rejection and correct invalidation |
| Fixed/dynamic/kinematic body | Correct technical semantics, explicit transitions |
| Primitive/compound shapes | Dimensions/frames, per-collider addressability |
| Mass/COM/inertia and sensor policy | No double counting, recompute verified |
| Forces/torques/impulses across substeps | No accumulation/duplication, correct units |
| Revolute/prismatic anchors, limits and motors | Actual supported capabilities and stable behavior |
| Cyclic joints, long beams, ratios, CCD | Measured stability; no premature guarantee |
| Groups/sensors/query freshness | Expected contacts and fresh query after edits |
| EventQueue/manifold extraction | Copied valid values, proper lifetime and units |
| Rigid aggregation / local split and merge | Correct mapping and physical continuity |
| Structural loads fixtures | Feasibility of required approximate model (Game) |
| Local gravity field | Direction/force/wake, no double gravity |
| Character/platform/vehicle scenarios | Candidate support verified before selection |
| Snapshot association and next step | New refs, compatible state, no repeated stale events |
| Failed restore or partial mutation | No false coherent publish, cleanup/recovery |
| Repeated create/dispose/restore | No duplicate free/use-after-free, measured memory |
| W1/W2/W3 and mixed workloads | Actual solver, query, events, rebuild and memory cost |
| Boundary graph/type checks | No raw SDK public types, no Game/ECS/Client imports |

Tests are planned, not run. 9 package/API compatibility, 8 planning risk priority, 11 real solver/domain scenarios, 13 validation. Explicit technical tolerances derive from actual accepted scenarios and GDD; no new arbitrary cap. No silent fallback to mock/other solver or GDD simplification.

## 14. Risk register

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-PHYR01 | Internal compound loads approximation inadequate | Critical | TS-PER01, GD-P10 | 6.17/8/11/13 |
| ARCH-PHYR02 | JS joint reaction/motor capability not established | Critical | TS-PER02, TS-PE10/11 | 9/11 |
| ARCH-PHYR03 | Merge/split loses mass or momentum continuity | Critical | TS-PER03, ARCH-MATHR07 | 6.17/11 |
| ARCH-PHYR04 | Partial native topology mutation corrupts coherent state | Critical | ARCH-COR04 | 6.17/6.26/11 |
| ARCH-PHYR05 | Native snapshot insufficient for next-step behavior | Critical | TS-PER05, ARCH-ENGR08 | 6.25/26/11 |
| ARCH-PHYR06 | Restore cannot reconstruct technical associations | Critical | TS-PER06 | 9/11 |
| ARCH-PHYR07 | Wrong-world/stale handle or cascade invalidation missed | Critical | ARCH-COR03 | 9/11 |
| ARCH-PHYR08 | WASM init/cleanup/double-free or leaked controller | Critical | TS-PER09, ARCH-COR07 | 9/11/13 |
| ARCH-PHYR09 | Invalid solver numeric output or frame/units mismatch | Critical | ARCH-MATHR01/05 | 9/11 |
| ARCH-PHYR10 | Collider mass strategy double counts or wrong COM | Critical | TS-PE07 | 11 |
| ARCH-PHYR11 | Force accumulation or duplicated impulse under substeps | Critical | TS-PER07, TS-ST09 | 6.14/11 |
| ARCH-PHYR12 | Query stale after topology/pose mutation | Critical | TS-PE20 | 9/11 |
| ARCH-PHYR13 | Contact event misinterpreted as joint load or duplicate damage | Critical | TS-PER08 | 6.21/11 |
| ARCH-PHYR14 | Raw SDK/environment escapes technical API | Critical | ARCH-ENGR03/09 | 9/12 |
| ARCH-PHYR15 | Inadequate compound/constraint performance | Critical | TS-PER12 | 8/11/13 |
| ARCH-PHYR16 | Joint loops, mass ratios, long structures unstable | High | TS-PER04 | 11/13 |
| ARCH-PHYR17 | Incorrect mask, sensor, contact material semantics | High | TS-PE15 | 9/11 |
| ARCH-PHYR18 | Field force and wake policy incompatible with anomalies | High | TS-PER07/11 | 6.22/11 |
| ARCH-PHYR19 | Character/vehicle controller incompatible with mechanics | High | TS-PER11, TS-PE18 | 6.15/18/11 |
| ARCH-PHYR20 | Unbounded event buffers or native temporary references escape | High | ARCH-CO08/15 | 9/11 |
| ARCH-PHYR21 | Native snapshot memory or incompatible input | High | TS-PE22, TS-SS17 | 6.26/11 |
| ARCH-PHYR22 | False cross-platform determinism guarantee | High | TS-PER10 | 7/13 |
| ARCH-PHYR23 | Over-general solver wrapper obscures unsupported behavior | High | ARCH-PRR02, TS-GE12 | 6.41/12 |
| ARCH-PHYR24 | Visual quality alters solver behavior | High | GD-P15/16, ARCH-PR12 | 6.30/11 |

24 risk records, 15 critical and 9 high, all open; overlapping prior risks not distinct measured defects. TS-PER01–12 remain open.

## 15. Handoff and result

26 decisions ARCH-PHY01–26. Defined technical world/lifetime, opaque typed references, semantic descriptors, force/substep contract, query/event extraction, rigid aggregation and continuity boundary, native checkpoint association candidate, file organization and abstract DAG. Independent design choices: token representation, initial shape contract set, aggregate force ownership, snapshot-local association protocol, technical group layout. Actual APIs/signatures and capabilities are not verified against installed 0.21.0; structural load model remains critical open; character/vehicle controller and specific numeric parameters unresolved. No code/install/build/prototype/test. Blind unchanged. 6.9 defines time; 6.14 execution; 6.15 character; 6.17 topology/load model; 6.18/19 motor/energy; 6.21 damage; 6.22 fields; 6.25/26 complete state and restore; 6.39/41/42 verification/tree/review. Next: 6.9 Time & Simulation Infrastructure.
