# 6.14 — Game Systems & Execution

**Проект:** Rivet Paradox.
**Блок:** Game Foundation, 5/5.
**Дата:** 2026-12-06.
**Статус:** проектная архитектура исполнения; phase ordering baseline, domain algorithms and budgets pending. Не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Contracts](04-contracts-and-ownership.md), [ECS](07-ecs-architecture.md), [Physics](08-physics-architecture.md), [Time](09-time-and-simulation-infrastructure.md), [Game Core](10-game-core-and-public-api.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Participants/Commands/Events](13-participants-commands-and-events.md), [Simulation Tech](../05-tech-stack/09-simulation-technologies.md), [Physics GDD](../02-game-design/06-physics-system.md), [Energy](../02-game-design/08-energy-system.md), [Logic](../02-game-design/09-logic-and-automation.md), [Damage](../02-game-design/11-damage-and-destruction.md), [Anomalies](../02-game-design/12-anomalies.md), [Modes](../02-game-design/14-game-modes.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define explicit Game-owned system execution, temporal and mutation boundaries, FIFO command consistency, energy/signal/physics/damage causality, owner writes, commit and failure semantics. No final numerical solver, gameplay balance, source implementation, runtime tests or network model.

## 2. Evidence and alternatives

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [Blind engine-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Hybrid ECS/composition/TS functions, fixed timestep, explicit Game rules; exact order open | Explicit RP phase pipeline and separate technical solver |
| [Blind game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Source-agnostic commands, start/end held actions, state/events/history; exact system order open | FIFO, committed results, owner continuation |
| TS-ST08–12 / ARCH-ECS13–15 | Explicit Game step, controlled structural mutations | Fixed ordered phases, no backend-driven scheduling |
| GD-E01–14 / GD-LA08–14 | Actual energy consumption, governed computation and arbitration | Explicit causal plan/grant/settlement, registered signals candidate |
| GD-P10/11 / GD-DD07/10/11 | Load approximation, dynamic topology, bounded consequences | Post-physics damage and safe structural commit |
| ARCH-PCE11–23 | Admission FIFO, committed outcomes, scoped publication | Concrete phase boundaries |

Reference describes design, not ready implemented scheduler. Alternatives: event-driven implicit rule execution; generic ECS system scheduler; automatic dependency graph/fixed-point execution; explicit ordered pipeline coordinated by Game. **Selected explicit pipeline.** Domain algorithms and precise internal subphase rules remain owner design. No network assumptions from Blind imported.

## 3. Invariants

Only Game advances logical tick, one coherent completion per step. No platform clock, async IO, device/network/source branch. Explicit owner writes, no raw SDK or arbitrary callbacks during mutation. Accepted command not applied, FIFO context revalidation. No structural changes in ECS traversal/solver callback. No unbudgeted energy use, double-counted force or impulse, invented load observation. No hidden fixed point or unbounded cascade. Only committed facts published. Full vs limited scope remains data sufficiency, not role.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-SYS01 | Execution Ownership |
| ARCH-SYS02 | System Form & Registration |
| ARCH-SYS03 | Tick Context & Time |
| ARCH-SYS04 | Phase Graph |
| ARCH-SYS05 | Preflight & Scope |
| ARCH-SYS06 | Mode Boundary & Timers |
| ARCH-SYS07 | FIFO Command Execution |
| ARCH-SYS08 | Structural Mutation Windows |
| ARCH-SYS09 | Topology & Derived Data Freshness |
| ARCH-SYS10 | Control & Sensor Sampling |
| ARCH-SYS11 | Signals & Automation Causality |
| ARCH-SYS12 | Energy Planning & Reservation |
| ARCH-SYS13 | Powered Logic & Actuator Plan |
| ARCH-SYS14 | Physical Effect Composition |
| ARCH-SYS15 | Physical Substep Loop |
| ARCH-SYS16 | Settlement & Thermal |
| ARCH-SYS17 | Damage, Loads & Structural Consequences |
| ARCH-SYS18 | Control, Mode & Final State |
| ARCH-SYS19 | Single Writer & Access Matrix |
| ARCH-SYS20 | Ordering, Randomness & Bounded Work |
| ARCH-SYS21 | Coherent Commit & Fault Model |
| ARCH-SYS22 | Publication, History & Continuation |
| ARCH-SYS23 | Module Structure & Dependencies |
| ARCH-SYS24 | Verification & Handoff |

### 6.14.1. Execution Ownership (ARCH-SYS01)

Alternatives: Engine scheduler; ECS observers drive rules; external runner invokes individual systems.

**Принято:** Game owns all gameplay system scheduling. Game Core guards lifecycle, time and commit; systems/ coordinates explicit synchronous phase sequence; owner domains implement rules and mutations through narrow contracts. Engine only technical ECS/Physics/Math/Time, no Game callbacks or platform clocks. External consumer calls step(), not individual systems. Preserve Blind hybrid ECS and ordinary TS functions, adapt Physics to selected solver.

Основания: ARCH-ECS13–15; ARCH-TIME06/08; ARCH-GAME09/19/20; Blind engine-flow.

Проверка: 6.39/41/9/12 boundary audit..

### 6.14.2. System Form & Registration (ARCH-SYS02)

Alternatives: Global plugin registry; class per component; automatic discovery.

**Принято:** Prefer named synchronous functions or explicitly created owner-scoped stateful objects only where needed. Explicit composition selects supported domain operations for configured rules; no arbitrary dynamic registration mid-tick, no decorator reflection, auto systems or general scheduling framework. Per-instance mutable state initialized by owner; immutable descriptors shared only safely. Each operation documents phase, input, output, writes, failure, cost and continuation state. A system is not required for every component or folder.

Основания: ARCH-PR16; ARCH-DEF07; ARCH-GAME02/20; TS-ST10.

Проверка: 6.15–24 and 6.41 owner manifests..

### 6.14.3. Tick Context & Time (ARCH-SYS03)

Alternatives: Pass entire Game as context; mutate clock from any system; wall time.

**Принято:** Private execution context at coordinator carries k, nextTick=k+1, fixed dt, immutable config references and narrow capabilities; domains receive only needed values/ports and phase-local data, not gameContext as universal service locator. Physical substep context includes index 0..N-1 and dt/N. Only Game Core advances completedTick after coherent commit. Timers use explicit tick/seconds policy, no scheduler or wall clock inside Game. Context ephemeral, no escaping live views.

Основания: ARCH-CO03/08; ARCH-TIME03–08; ARCH-GAME09.

Проверка: 6.25/39 off-by-one, lifetime and access tests..

### 6.14.4. Phase Graph (ARCH-SYS04)

Alternatives: Run systems alphabetically; dependency inference at runtime; recalculate until stable.

**Принято:** Select baseline ordered pipeline P0 preflight/seal, P1 boundary mode/timer transitions, P2 FIFO commands + coherent structural operations, P3 refresh topology/eligibility and sample controls/sensors, P4 signal/control plan, P5 energy reservation/allocation, P6 explicit physics substeps with effects and observations, P7 settle energy/thermal + evaluate damage/load, P8 controlled consequences/topology/control cleanup, P9 mode/end-state and final derived state, P10 prepare commit artifacts, P11 commit/publication. No implicit fixed-point loop or general event scheduler. Details §6. Domain-level ordering provisional until 6.15–24, changes explicitly reviewed against invariants.

Основания: TS-ST10–12; ARCH-PCE11/15/20; GD-LA08; GD-P03/10/11.

Проверка: 6.15–24/41 phase refinement..

### 6.14.5. Preflight & Scope (ARCH-SYS05)

Alternatives: Consume queue before step validation; pretend partial state complete.

**Принято:** At coherent boundary validate readiness, no protected phase, next safe tick, config/required technical resources, scope sufficiency for supported calculation, sealed pending batch bounds and required phase capabilities. Rejected preflight does not consume queue/change gameplay/time. Limited instance uses same supported rules but cannot claim full progression with missing consequential data; if proof of sufficiency cannot be made, reject before mutation; no missing-data invention. If unanticipated failure after mutation threatens integrity, fault rather than return ordinary unchanged rejection. Exact limited execution capability 6.27.

Основания: ARCH-GAME06/09/15; ARCH-PCE09/11; ARCH-TIME04/06.

Проверка: 6.27/39 rejection vs partial fault tests..

### 6.14.6. Mode Boundary & Timers (ARCH-SYS06)

Alternatives: Check deadline in multiple phases; finish mode mid-loop; pause all on build.

**Принято:** P1 applies explicitly due mode transitions, eligibility changes and start-boundary timer actions before command execution. Define time context as transition k→k+1; deadline convention per owner, evaluate each timer once in its designated phase, no duplicate P1/P9 expiry. P9 evaluates post-consequence objectives/outcomes and schedules or commits end-boundary transition according to mode rule. Commands accepted earlier can be rejected by new phase. Mode/instance pause separate; if transition makes gameplay unavailable, resolve pending outcomes without silently abandoning admitted batch, complete only mode-allowed tick contract; 6.23 specifies finished-state behavior. No global build pause.

Основания: GD-GM08–13/15; ARCH-GAME08; ARCH-TIME05; ARCH-PCE15.

Проверка: 6.23 phase/deadline/finish boundary..

### 6.14.7. FIFO Command Execution (ARCH-SYS07)

Alternatives: Group all commands by kind; defer every structural change until after validation; normal rejection faults tick.

**Принято:** Process sealed admitted commands in private sequence at P2; validate each against current in-phase state; prepare and apply one owner operation at safe structural boundary so next command observes preceding successful semantic and required technical effects. Structural query freshness verified before next dependent validation. No wholesale prevalidation against old state, no automatic reorder, no batch atomicity promise. Normal rejection leaves that operation unchanged, records candidate outcome, continue. Unexpected partial native/domain mutation faults tick. Expensive commands bounded at admission; explicitly long-running domain process may commit initiation only with documented continuation, not claim completed effect. No implicit backlog.

Основания: ARCH-PCE11–16; ARCH-WORLD13–17; ARCH-PHY15/17; GD-B08/11.

Проверка: 6.16/17/24 contested edits, double-spend and fault injection..

### 6.14.8. Structural Mutation Windows (ARCH-SYS08)

Alternatives: Destroy while iterating ECS; let Physics callbacks mutate graph; generic deferred ECS framework.

**Принято:** Only explicit structural windows P1 (due mode/spawn), P2 (per command), P8 (consequences), P9 (mode-authorized end transitions if needed) may change entity membership, graph relations, bodies/colliders/joints. Within P6 allow only documented pre-substep safe structural work if future mechanic requires it and phase contract reviewed; baseline no structural change during substep series. P4–P7 may write owner field state and stage semantic change requests, no membership edits during traversal/native callbacks. Materialized query membership revalidated after topology change; stale handles invalidated. Pending structural requests are owner-local typed data, bounded, ordered; not universal Engine queue.

Основания: ARCH-ECS11–14; ARCH-PHY10/17; ARCH-WORLD15/17.

Проверка: 6.17/21/39 phase guards and stale refs..

### 6.14.9. Topology & Derived Data Freshness (ARCH-SYS09)

Alternatives: Rebuild every graph every tick; stale cache used for authorization; duplicate graph truth.

**Принято:** After any successful structural edit, affected domain owner marks or updates derived indexes/mappings; P2 dependent reads require relevant freshness before next operation, P3 establishes coherent start-of-calculation graph/version and query state. Independent structural, energy and signal networks, no inferred functional link from rigid edge. P8/P9 changes invalidate/rebuild affected derivations before commit. Dirty flags/version/cache not competing authority, all necessary reads explicit fresh or reject/fault; incremental optimization only measured. Full checkpoint stores needed canonical data, rebuildable indexes not necessarily persisted.

Основания: ARCH-WORLD09/12/17; ARCH-PHY15–17; ARCH-DEF12; TS-EC09–11.

Проверка: 6.17/19/20/25 cache invalidation fixtures..

### 6.14.10. Control & Sensor Sampling (ARCH-SYS10)

Alternatives: Sample input devices; query visual mesh; read live signal output in arbitrary order.

**Принято:** P3 samples final direct held state after FIFO/revocation and fresh semantic/physical observations once per logical tick by default. Sensors read coherent pre-physics pose and defined availability; no consumer camera/device or renderer raycast. New sensor observation is data, not automatic powered output. Powered sensor publication requires energy grant per owner; plan uses available prior committed output until new value latched. Preserve distinction direct control and internal automation; data missing in limited scope yields unsupported/unknown as defined. No mandatory resampling per substep unless documented physical feedback operation.

Основания: GD-LA05/08/12; GD-MT10/12; ARCH-PCE05/06/14; ARCH-PHY15.

Проверка: 6.15/18/20/27 sensor and binding tests..

### 6.14.11. Signals & Automation Causality (ARCH-SYS11)

Alternatives: Same-tick recursive signal propagation; depend on iteration order; free powered logic.

**Принято:** Baseline registered signal boundary: read previous committed signal outputs for downstream logic/control; sample new sensor/direct input, prepare supported control and computation demand; new output computed by permitted powered/unpowered logic after allocation and committed for following tick. Direct semantic held control may be used in current tick through explicit arbitration, not silently bypass configured signal network. Logical device memory and pending outputs owned by signals/automation; no recursive evaluation or algebraic loop in tick. A chain can incur tick latency per stage; exact port delay/graph semantics, initialization, missing/disabled output and any optimized combinational acyclic path require 6.20 review. No unconditional same-tick convergence; validate feedback and responsiveness.

Основания: GD-LA02/08–14; ARCH-DEF12; ARCH-PCE06/14; ARCH-TIME08.

Проверка: 6.20 latency/cycle/control arbitration; 11 scenario evidence..

### 6.14.12. Energy Planning & Reservation (ARCH-SYS12)

Alternatives: Motor uses unlimited configured force; consume energy after motion without budget; allocate twice by order.

**Принято:** P4 prepare bounded demand/work envelopes from sampled controls, prior signal outputs, device state and required logic/sensor operation, with explicit causal dependencies. P5 energy owner solves available supply/storage/transmission/conversion and allocation policy once per declared interval; reserves budget before enabling effects. No hidden priority for powered logic unless mode/domain rule explicitly defines it. Grants constrain actuators, sensors, anomaly devices and other consumers; unavailable power has defined inactive/degraded behavior. Actual work/consumption settlement P7, reservation not measured consumption. No duplicate spend of storage or supply and no use of unsettled mechanical generation in same tick baseline; energy generated by actual physical work becomes available at next boundary unless 6.19 proves a coherent alternative. Exact solver, losses, priority, carrier and power constraints 6.19.

Основания: GD-E01–11; ARCH-PHY12; ARCH-DEF07/12; GD-LA13.

Проверка: 6.18/19 energy conservation/limits; critical feasible work bound..

### 6.14.13. Powered Logic & Actuator Plan (ARCH-SYS13)

Alternatives: Recompute allocation recursively after controller output; execute new demand without grant.

**Принято:** After P5, permitted powered logic/sensors compute next latched values (P5b); direct/current actuator plan uses only already budgeted demand and agreed control snapshot. Any new demand resulting from next outputs enters following tick. Arbitration explicit domain policy, no last-writer-wins by incidental order. Validate grant and physical force/motor limits before applying; if actual solver capability cannot enforce defensible bound, critical feasibility unresolved, do not claim exact energy conservation. May use conservative bounded model reviewed at 6.18/19, not simply clamp accounting after excessive work. Unused grant handled at settlement; no repeated within-tick allocation baseline.

Основания: GD-E05/07; GD-LA08/13; ARCH-PHY12/19; ARCH-PCE06.

Проверка: 6.18–20/11 controller energy and motor bounds..

### 6.14.14. Physical Effect Composition (ARCH-SYS14)

Alternatives: Systems call addForce/resetForce independently; multiply impulse by N; fields double gravity.

**Принято:** P6 coordinator collects typed owner effect requests per physical body/substep; one technical application owner aggregates continuous force/torque with common frame/COM, explicit clamp/conflict rule where defined, then replaces persistent solver force state once. One-shot impulses have explicit consumption marker/phase; apply once at intended substep, never per substep by default. Kinematic targets and motor settings have distinct ownership/arbitration, no competing writes. Fields combine by type-specific rules; base gravity and supplemental effect counted once per ARCH-PHY20. Physical feedback may resample body state at safe substep boundaries using same grant and budget; not rerun full control/energy systems. No raw Rapier in Game.

Основания: ARCH-PHY09/10/12/20; GD-P04/13; GD-A11; ARCH-MATH13.

Проверка: 6.15/18/22 force, frame and substep tests..

### 6.14.15. Physical Substep Loop (ARCH-SYS15)

Alternatives: Variable dt; call solver while topology inconsistent; physics advances game tick.

**Принято:** For N validated positive substeps (candidate N=1), use dt/N; before each substep derive permitted bounded physical requests, apply explicit technical settings, step exactly once, extract/copy required contacts/observations and validate references/finite state. No arbitrary gameplay callbacks inside solver. Technical body pose authoritative, spatial reads derived. Aggregate observations with unit/time distinction: force vs impulse, contact begin/end vs persistent, sample index, causal identity; no assumption identical contact count across N. Candidate full-tick consequences after all substeps, not retroactive changes to already simulated motion. Solver iterations/CCD internal, separate. Game time advances once after P11.

Основания: ARCH-PHY10/14/15; ARCH-TIME07; GD-P03; ARCH-WORLD09/11.

Проверка: 6.21/11 substep contact/accounting tests..

### 6.14.16. Settlement & Thermal (ARCH-SYS16)

Alternatives: Charge nominal max power as actual work; create energy from unresolved feedback; unlimited thermal loop.

**Принято:** P7 settle reservations once with measured or explicitly modeled valid work/consumption, bounded by allocation and accepted approximation; account source/storage/losses/conversion consistently, return unused reservation only per energy owner policy. No retrospective bookkeeping that conceals unsupported excess physical work. Physical generation/heat and protective state updated in explicit causal order, effects on later grants/behavior next tick baseline unless a specified immediate safety effect within allowed physical step. Thermal owner writes temperature/heat; Damage reads evidence not independent heat store. Actual settlement equations, mechanical generation, conservation tolerance and priority unresolved 6.19; no exact claim from unverified Rapier motor reaction API.

Основания: GD-E05/08/10–12; ARCH-PHY12/19; ARCH-DEF10.

Проверка: 6.19/21 energy/thermal test and actual feasibility..

### 6.14.17. Damage, Loads & Structural Consequences (ARCH-SYS17)

Alternatives: Direct contact deletes native body; exact reaction force assumed; recursive break until stable.

**Принято:** P7 damage/combat/structural owners interpret copied observations, physical effects, material state, thermal data and mode rules; distinguish physical hit and game damage, dedup by causal operation/contact policy, approximate loads per ARCH-PHY19. Produce bounded typed consequence requests, stable conflict order. P8 commits damage/disable/remove/split/merge and functional graph/control cleanup; process explicitly ordered consequences, not unbounded recursion. Baseline physical break effect visible to next tick's solver (end-of-tick topology update), no earlier physical response claim; if immediate substep break needed, 6.17/21 must refine window and cost. Preserve destroyed vs disabled vs detached semantics. New chain requests beyond defined batch may become explicit persisted next-tick domain work if rule permits, not silently drop. Required unprocessable changes fault. Structural load model critical open.

Основания: GD-DD01–16; GD-P10/11; ARCH-PHY17–19; ARCH-WORLD15.

Проверка: 6.17/21 critical load/chain/split tests..

### 6.14.18. Control, Mode & Final State (ARCH-SYS18)

Alternatives: Dead seat still active at next tick; publish old indexes; mode result before damage.

**Принято:** After consequence commit, revoke invalid bindings, neutralize affected direct held state, invalidate stale technical refs, refresh affected structural/functional graphs and spatial mappings. P9 evaluate post-consequence mode objectives, score, spawn/respawn/phase transitions using actual resulting facts; mode-authorized changes pass same safe structural coordinator. If mode transition makes new effects due next tick, persist explicitly. No repeat damage or energy settlement. Validate final mappings/eligibility/availability before publication. Rules about elimination, simultaneous outcomes and tie order 6.23. State not reconstructed from events.

Основания: ARCH-PCE05/06; ARCH-WORLD17; GD-GM10–15; ARCH-GAME18.

Проверка: 6.15/23/27 lifecycle and final-state tests..

### 6.14.19. Single Writer & Access Matrix (ARCH-SYS19)

Alternatives: Every system gets mutable stores; copy full world per phase; generic global service registry.

**Принято:** Define owner writes by field and operation, not by arbitrary system access. Coordinator passes narrow read/write capabilities or typed requests; owner validates and commits canonical field. Physics owns live technical pose; World maps; Construction owns rigid graph; Energy owns balances; Signals/Automation own respective signal/memory; Damage owns damage facts; Participants owns control; Mode owns phase/results; Commands owns queue; Events owns buffer; Core owns completedTick. Cross-domain results are explicit input/output, no write via borrowed read DTO. Derived caches scoped, no full deep clone each phase. §7 matrix mandatory refinement at domain stages.

Основания: ARCH-CO01–03/08; ARCH-WORLD09; ARCH-ECS10/15; ARCH-GAME21.

Проверка: 6.15–24/41 ownership audit..

### 6.14.20. Ordering, Randomness & Bounded Work (ARCH-SYS20)

Alternatives: Sort everything by eid; Math.random ambient; run until no pending effects; skip systems if FPS low.

**Принято:** Gameplay-significant ties use explicit domain key/order: FIFO commands, stable semantic IDs for equivalent candidates, explicit priority where rule requires. Native query order not semantic. Order-independent operations may avoid sort after verified property. If RNG needed, Game-owned explicit seeded state/algorithm, versioned and captured; no Math.random/time source for gameplay. No RNG algorithm selected prematurely. Bounded queue, graph, effects, queries, event, cascade and controller work; no wall-time early exit inside tick or skip required systems. Prevalidate supported limits before mutation where feasible, normal domain limit handled explicitly, unexpected integrity fault stops. Actual cost measured W1–W3, no hard part cap from benchmark.

Основания: ARCH-ECS14; ARCH-TIME19/20; ARCH-PCE12/20; GD-LA14.

Проверка: 6.20/24/25/39; 8/11/13 workloads..

### 6.14.21. Coherent Commit & Fault Model (ARCH-SYS21)

Alternatives: Return rejected after partial mutation; publish callbacks before completion; whole tick transactional.

**Принято:** P10 validate required invariants and finite state, prepare independent required outcome/event data and continuation bookkeeping before commit. Commit point P11 advances completedTick once and retires processed queue; no ordinary rejection after mutation. No promise arbitrary whole-tick rollback; unexpected failure before commit faults if integrity uncertain, external reads blocked except safe status, retain last independent checkpoint. Normal command rejection doesn't fault tick. Postcommit delivery or optional history capture failure reported separately, never repeat committed tick or relabel failed; history policy 6.26. Required artifact preparation failure before commit cannot be hidden. No external callbacks until commit.

Основания: ARCH-CO10/11/15/17; ARCH-GAME09/12; ARCH-PCE16/20/21.

Проверка: 6.25/26/39 fault injection and completion..

### 6.14.22. Publication, History & Continuation (ARCH-SYS22)

Alternatives: Capture snapshot each substep; replay every old event; save subscriber registry.

**Принято:** Publish scoped coherent projections/events after commit with guarded subscriber calls. Availability projection failure must not leak unfiltered full data; precompute required per-recipient facts when necessary before commit, later delivery failure isolated. Optional bounded history at designated coherent boundary, capture includes held/pending/control revisions, latched outputs/memory, budgets/settled state, due timers, queued consequences and RNG only if needed for next tick. No unresolved live reservation at tick boundary baseline; long process reservation explicit persisted contract if needed. No substep checkpoint baseline, no external callbacks/time/transport. Restore invalidates runtime incarnation/subscriptions per 6.13; exact snapshot identity including admissions between ticks 6.25/26.

Основания: ARCH-PCE20–23; ARCH-GAME13–16; ARCH-TIME18; ARCH-PHY23/24.

Проверка: 6.25–27 next-step replay/scope tests..

### 6.14.23. Module Structure & Dependencies (ARCH-SYS23)

Alternatives: One giant gameStep.ts; domain imports coordinator; systems own duplicate state.

**Принято:** systems/ contains explicit phase contracts, execution coordinator, phase guards, narrow orchestration modules and commit preparation; actual command handlers, energy allocation, graph, damage and field algorithms live with owners. Core gameStep.ts owns lifecycle/commit/publication, calls coordinator for P1–P10, no reverse import. No global systems per domain folder required if existing owner functions suffice. Owner contracts/types must not import systems aggregate context, pass explicit input. No universal DAG scheduler; abstract dependency graph §5, refine owner edges 6.15–24/41. No source scaffolding or libraries.

Основания: ARCH-GAME19/20; ARCH-MD14/18; ARCH-ECS15; ARCH-PCE24.

Проверка: 6.41 real file graph and 9/12 static checks..

### 6.14.24. Verification & Handoff (ARCH-SYS24)

Alternatives: Assert actual pipeline works without implementation; design network rollback now.

**Принято:** Plan trace tests for phases, FIFO conflicts, zero/multiple steps, graph freshness, signal latency, grant/work constraints, substep force/impulse semantics, damage/topology, mode ties, failures, restore continuation and scoped publication. Real solver/bitECS required for feasibility; no claim exact determinism, timing performance or solver feedback validated. 6.15–24 owner schemas/algorithms and phase details; 6.25–27 state/recovery, 6.39/41/42 final validation. Stage 7 network requirements outside Game. Game Foundation documentary completion only; no source/config/install/test or Blind changes.

Основания: ARCH-PR17/18; TS-ST19/20; ARCH-GAME24; GD-MVP18.

Проверка: 6.39/41/42 and 9/11/13 practical evidence..

## 5. File organization and dependencies

Projected tree. Core remains entry owner; coordinator doesn't implement domain algorithms. No source files created.

```text
game/src/
├── game/
│   ├── gameStep.ts                   # public guarded step, commit, publication
│   └── gameContext.types.ts          # private composition (6.10)
└── systems/
    ├── execution/
    │   ├── execution.types.ts        # internal execution plan/results
    │   ├── tickContext.types.ts      # narrow time/phase values
    │   ├── executionPhase.types.ts
    │   ├── executeGameSystems.ts     # explicit ordered calls P1–P10
    │   └── phaseGuard.ts
    ├── phases/
    │   ├── applyBoundaryTransitions.ts
    │   ├── executePendingCommands.ts
    │   ├── prepareControlAndSensors.ts
    │   ├── prepareFunctionalDemand.ts
    │   ├── allocateFunctionalBudget.ts
    │   ├── executePhysicsSubsteps.ts
    │   ├── settleFunctionalEffects.ts
    │   ├── resolveDamageAndLoads.ts
    │   ├── applyWorldConsequences.ts
    │   ├── finalizeModeAndWorld.ts
    │   └── prepareTickCommit.ts
    ├── effects/
    │   ├── physicalEffect.types.ts
    │   ├── collectPhysicalEffects.ts
    │   └── applyPhysicalEffects.ts
    ├── changes/
    │   ├── worldChange.types.ts
    │   └── applyWorldChanges.ts
    └── index.ts                     # internal module entry to Game Core
```

22 projected files under systems/; game/ leaves already planned 6.10, not new files. Named functions candidate, combine small leaves if justified and boundaries maintained. Each phase function coordinates owner operations, never becomes alternate damage/energy/physics implementation. Owner-specific result contracts and state remain in owner. effects/ aggregates technical requests as coordination only; force/motor/field policies belong domains. changes/ executes explicitly validated owner-specific mutation plans; no arbitrary commands/undo framework. Private execution contract leaves must not depend on higher implementation or broad composition context. Do not expose systems/ through @game.

| Consumer | Allowed providers (abstract) |
| --- | --- |
| Game Core | systems public internal entry, owner modules/contract leaves, @engine |
| systems/index.ts | execution public internal entry |
| execution coordinator | phases, execution contract leaves, phase guard |
| phases | effects/changes coordination, execution contract leaves, relevant owner operations |
| effects/changes | owner operations/contract leaves, neutral @engine as needed |
| owner implementations | lower owner contracts and operations as individually approved; @engine |
| owner contract leaves | lower semantic contract leaves only, neutral technical types where justified |

No domain implementation imports execution/phase coordinator or phase types; shared semantic effect requests owned by appropriate domain contract leaves, coordinator can aggregate them. No systems self-barrel imports. execution contract leaves import only lower neutral contracts, not phases. Core doesn't need phase implementation imports; P0/P11 in gameStep, P1–P10 coordinator. Graph below separates execution contract leaves to avoid a phase→execution implementation cycle.

```mermaid
flowchart TD
    G[Game Core] --> I[systems index]
    I --> X[Execution coordinator]
    X --> P[Phases]
    X --> T[Execution contract leaves]
    P --> T
    P --> A[Effects coordination]
    P --> B[Changes coordination]
    P --> D[Domain operations]
    A --> D
    B --> D
    D --> C[Owner contract leaves]
    D --> N["@engine"]
    T --> C
    A --> N
    B --> N
    C --> N
    G --> D
    G --> N
```

Abstract group graph checked for acyclicity; this is not blanket permission for sibling domain imports or actual file closure. Precise owner edges 6.15–24 and complete graph 6.41. Tests under game/tests/systems/ and integration/ candidates, no actual tests created.

## 6. Normative baseline phase order

k is last completed tick; t=k+1 is candidate tick. Fixed dt from Game configuration. All phases synchronous. Owner details refined in later documents without silent deviation.

| Phase | Purpose / sequence | Main result | Structural window |
| --- | --- | --- | --- |
| P0 | Lifecycle, next tick, scope/resource/batch preflight; seal queue | Explicit execution context | No |
| P1 | Due boundary mode transitions, timers, eligibility and authorized spawn changes | Valid current rules/roster/control | Yes, safe owner operation |
| P2 | FIFO admission batch; per-command contextual validation and coherent owner operation | Candidate outcomes, fresh effects for later commands | Yes, per operation |
| P3 | Refresh affected derived topology/query state; sample held control and sensors | Consistent control/observation input | No |
| P4 | Evaluate control plan from allowed input/prior latched signal; plan device/logic demand | Bounded demand/effect plan | No |
| P5 | Allocate/reserve energy under owner policy; P5b powered sensor/logic next output and granted actuator plan | Grants, next latched outputs, permitted effect plan | No |
| P6 | N explicit physics substeps; aggregate/apply forces and one-shot impulses; collect observations | Physical results and technical evidence | No baseline |
| P7 | Settle energy/thermal; evaluate combat/damage/structural loads | Owner state updates and bounded consequence plan | No |
| P8 | Apply destruction/topology/functional and control revocation | Coherent world changes | Yes |
| P9 | Evaluate mode outcomes/phase transitions; authorized structural changes; final freshness | Final candidate state | Only explicit mode operation |
| P10 | Validate coherence, finalize required outcomes/event data and continuation bookkeeping | Prepared commit artifacts | No |
| P11 | Commit completedTick and consume sealed batch; optional bounded history; guarded scoped publication | Completed result and committed facts | No |

No hidden callbacks or scheduler. P10 required artifacts prepared before commit; optional history and delivery failures postcommit separately classified. No ordinary step rejection once mutation begun; expected command rejection is individual outcome, not failed tick. P1/P9 timer contract must ensure no double processing. P8/P9 rebuild affected mappings/graphs before final checks. P6 future pre-substep structural window only if explicit owner requirement and reviewed schedule; baseline end-of-tick failure changes. No intermediate state publicly visible except safe committed reads after commit. If preflight rejects, queue untouched. If unexpected integrity fault, no success for this tick and stop simulation.

```mermaid
flowchart TD
 P0[Preflight and seal] --> P1[Boundary rules]
 P1 --> P2[FIFO commands]
 P2 --> P3[Refresh and sample]
 P3 --> P4[Control and demand]
 P4 --> P5[Energy grants / powered logic]
 P5 --> P6[Physics substeps]
 P6 --> P7[Settlement and damage / loads]
 P7 --> P8[Consequences and topology]
 P8 --> P9[Mode and final state]
 P9 --> P10[Prepare coherent commit]
 P10 --> P11[Commit and publish]
```

### Context and system contract candidate

```ts
interface iTickContext {
  readonly completedTick: number;
  readonly nextTick: number;
  readonly dtSeconds: number;
}
interface iPhysicsSubstepContext extends iTickContext {
  readonly index: number;
  readonly count: number;
  readonly substepDtSeconds: number;
}
```

Not final TS signature; validate and derive from immutable config. Context has no clock/consumer type/whole Game or raw native World. Each domain receives relevant narrow read/operation capabilities and returns owner-defined results. Execution coordinator holds phase guard, no external callbacks, no async inside step. System contract template: owner/path, phase/frequency, read inputs and freshness, writes/requests, result and failure semantics, order/tie rule, structural permission, bounded work, continuation data, tests.

## 7. Single-writer matrix

| Canonical data | Writer / owner | Other systems |
| --- | --- | --- |
| completedTick, lifecycle | Game Core | Read tick context |
| Pending command order and identity | Commands | Submit intent/outcome via coordinator |
| Membership, bindings, held control | Participants | Read permitted control, request revocation |
| Entity identity/registry, mapping | World | Owner-specific create/remove plan |
| Definition catalog | Definitions, immutable after assembly | Read exact revision |
| Character condition and equipment | Character/Interaction per field | Semantic requests, read |
| Rigid graph, group membership | Construction | Read stable graph, request edit/failure |
| Technical body pose/velocity | Engine Physics, owned by Game | Read through mapping, submit effects |
| Motor/device state and operation request | Machines | Read grant/control, report observations |
| Energy balances/reservation/losses | Energy | Submit demand/settlement evidence |
| Signal edges/latched values | Signals | Read allowed values, request link change |
| Controller memory/arbitration | Automation (per rule) | Inputs and output requests |
| Damage state / failure evidence | Damage | Read/submit damage, request structure changes |
| Combat action/projectile behavior | Combat | Read control/rules, submit effects |
| Fields / effective anomaly policy | Anomalies / Environment (explicit field ownership) | Request effects; no independent force resets |
| Temperature/thermal state | Energy thermal owner candidate | Damage reads evidence |
| Mode phase/objectives/outcome/resource policy | Modes / resource owner | Read rules, submit outcomes |
| Candidate event buffer | Events | Append typed facts only |
| History retention | History | Capture at approved boundary |

Each field has a single owner even if owner group later splits. No implicit second state store in ECS vs Physics vs projections. Owner requests may trigger multiple coordinated writes in safe operation; no permission for unrelated system to mutate raw storage. Final detailed write/read matrix in 6.15–24/41. Pure read order-independent systems may use optimized traversal; semantic ordering stable IDs and explicit rules where needed.

## 8. Cross-domain causality and feedback

### Signal and energy boundary

Proposed baseline (one logical tick latency for registered signal output; not final device balance):
- At tick k coherent state includes latched outputs S_k, energy stores E_k, physical state X_k and held controls.
- P2 updates semantic configuration/held values and topology.
- P3 samples direct controls and observations from fresh pre-physics state. Sensors may require energy to make their outputs available.
- P4 reads S_k for signal-driven control and plans bounded demands including computation/sensors. Direct permitted control may act in current tick through explicit arbitration; not shortcut configured signal network.
- P5 reserves available energy under one explicit distribution policy; no implicit privilege for logic. Powered computations within grants generate S_(k+1) for following tick. Actuator plan uses current authorized inputs and existing grant. New output cannot silently expand current budget.
- P6 executes physical effects within grants, collecting observations. If solver cannot enforce appropriate work bound, flag critical feasibility, not pretend settlement fixes it.
- P7 settles actual or explicitly modeled consumption, losses and generation. Physical generation from actual work becomes available at next boundary baseline, no circular same-tick self-power.
- P8 revokes broken/disabled endpoints and applies defined neutral/unavailable outputs; ensure final S_(k+1) compatible with resulting graph. Exact semantics 6.20.
- Commit X_(k+1), E_(k+1), S_(k+1) and required memory/timers.

This is causal scheduling, not solved energy distribution/logic simulation. A chain may introduce a tick per registered stage; 6.20 evaluates acceptable latency and any acyclic combinational alternative. No instantaneous cycles/fixed point by default. 6.18/19 define actual work bounds, efficiencies, resource conservation and settlement; reaction impulse availability unverified. If a motor produces physical work above reserved allowance, do not merely clamp debit; investigate safe bounded model or revise architecture. Static sources, storage and mechanical converters need explicit no-double-count policy. Domain protective effects and functional damage apply at documented boundary; baseline next physical tick after end consequences.

### Physical step and effects

For N substeps:
1. Read required valid physical state at safe boundary; evaluate allowed substep-dependent effects under fixed tick grant/plan.
2. Collect force/torque requests with common frame and COM; combine by explicit owner rules; apply aggregate once (persistent forces replaced, not add endlessly).
3. Apply scheduled one-shot impulses once at declared substep. Motor/kinematic target separate operations with explicit arbitration.
4. Call Physics step with dt/N exactly once.
5. Extract copied contact/force/manifold data and necessary body state; verify valid mapping and finite data. No mutation in solver callbacks.
6. Accumulate evidence by physical units/time and explicit causal keys; do not treat force as impulse or contact event as internal joint reaction.

N=1 candidate, compare 2/4 later. Game tick advances once, not N. No structural changes during substep series baseline. End-of-tick damage/break alters next solver step. Any urgent immediate substep structural effect needs reviewed safe window and reproducibility tests. Structural loads remain approximate critical open model (6.17/21); no exact joint reaction assumption. Scope-limited solver may not have required interactions; reject unsupported step before mutation if possible.

### FIFO example

At k, A reserves an admission slot for placement and B later requests placement at overlapping location. No resource reservation implied by admission. During P2 A's owner validates and commits geometry/resource change coherently within protected phase; refresh affected queries before B validation. B sees current geometry/budget, rejects if rule forbids, no resource debit. Both outcomes candidates, published only at successful P11. If A fails normal validation, B evaluated on actual unchanged state. If native partial mutation faults, no false tick completion. No arbitrary full-tick transaction guarantee. Same principle for removal/seat ownership/port occupancy.

## 9. Failure, budgets and recovery

| Condition | Handling |
| --- | --- |
| Invalid lifecycle or unsupported scope at preflight | Step rejected; no queue consumption/state mutation |
| Ordinary command invalid at execution | Command rejected, continue batch, candidate outcome |
| Explicit domain limit | Defined bounded behavior or rejection before mutation, no silent required work loss |
| Unexpected partial technical/domain mutation | Fault instance, no coherent normal result, external safe status only |
| Required event/continuation preparation failure | Do not commit false complete tick |
| Subscriber throws after commit | Isolate delivery fault, tick remains completed |
| Optional history capture fails after commit | Separate maintenance diagnostic, retention policy 6.26; never repeat tick |
| Consumer cannot determine outcome | Stop external scheduling until resolved; no blind retry |

No wall-clock time cap inside Game. Admission bounds count/complexity/cost, domain graph/queries/controller loops and consequences bounded explicitly. Required mandatory work never skipped based on FPS. Exact budgets not determined; W1/W2/W3 and 30/60/120 Hz candidates measured later. If cascade needs multiple ticks, owner declares persisted pending state and explicit latency, not generic queue dropping. No arbitrary recursion/fixed-point iteration. Safe snapshots at coherent boundary, no live buffers/callbacks. Restore uses candidate world, rebinds pending commands and invalidates runtime context; all needed latches, timers, control revisions and queued work captured. Optional deterministic RNG state if actual mechanic requires it, no final algorithm yet. Fixed step/order not proof cross-platform bitwise reproducibility.

## 10. Verification and handoff

| Future test | Expected result |
| --- | --- |
| Explicit phase trace | P0–P11 order, only declared writes/windows |
| Preflight rejects | No queue/tick/gameplay change |
| Contested FIFO edits | Later command observes earlier safe effects; no double debit |
| Query after topology edits | Correct freshness or explicit failure |
| Held vs discrete at N=1/2/4 | No duplicated one-shot or lost pending input |
| Mode deadline and end outcome | One designated timer evaluation; actual post-damage results |
| Signal feedback loop | Registered causal latency; no recursive evaluation |
| Powered sensor/logic and grant contention | No output from unavailable operation; no free demand |
| Energy grant / actual work / generation | Enforce bounds, no double spending; verified approximation |
| Gravity/force/torque and motor ownership | Aggregate once, correct units/frames, no duplicate gravity |
| Contact extraction and damage | Copied valid evidence, no double counting or exact load fabrication |
| Break/split and control revocation | Safe window, affected mappings, neutral held state |
| Structural load fixtures | Required model feasibility on real solver + Game approximation |
| Bounded cascade and controller work | Explicit limit/continuation, no silent skipped work |
| Fault before vs after commit | No false completion; committed delivery failure separated |
| Restore next step | All latches, held/pending, timers and solver state sufficient |
| Full/limited scope | No fabricated missing interactions or hidden publication |
| Independent instances/order variation | No shared state; stable significant tie ordering |
| Actual performance workloads | p95 tick/phase costs, memory/GC and real solver evidence |
| Static graph and headless import | No platform/source/SDK leakage or reverse dependency |

Planned only, no source/tests installed or run. 6.15–24 domain algorithms, owner contracts and any reviewed phase refinements; 6.25/26 continuation/history; 6.27 scope; 6.33 external runner; 6.39 verification plan; 6.41 complete file/graph inventory; 6.42 review. Stage 7 networking separate. Stage 9 foundation compatibility and 11/13 implementation evidence.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-SYSR01 | Hidden scheduler or wall time affects Game rules | Critical | 6.41/12 |
| ARCH-SYSR02 | Phase ordering permits mutation while traversing or stepping | Critical | 6.17/11 |
| ARCH-SYSR03 | FIFO validation uses stale world or double debits resources | Critical | 6.16/17 |
| ARCH-SYSR04 | Derived topology/query stale after structural change | Critical | 6.17/19/20/11 |
| ARCH-SYSR05 | Signal feedback cyclic or order-dependent | Critical | 6.20/11 |
| ARCH-SYSR06 | Energy work exceeds grant or accounting hides excess | Critical | 6.18/19/11 |
| ARCH-SYSR07 | Mechanical generation double counted or creates circular energy | Critical | 6.19/11 |
| ARCH-SYSR08 | Force reset/accumulation or duplicate substep impulse | Critical | 6.15/18/22/11 |
| ARCH-SYSR09 | Contact observations mistaken for internal structural load | Critical | 6.17/21/11 |
| ARCH-SYSR10 | End-of-tick break latency invalid for required mechanics | High | 6.17/21/11 |
| ARCH-SYSR11 | Unbounded cascade or accepted required work silently lost | Critical | 6.21/24/39 |
| ARCH-SYSR12 | Control persists after destroyed/revoked binding | Critical | 6.15/18/11 |
| ARCH-SYSR13 | Deadline/mode outcome processed twice or in wrong phase | High | 6.23/11 |
| ARCH-SYSR14 | Multiple writers or broad mutable context bypass owner | Critical | 6.41/12 |
| ARCH-SYSR15 | Step failure and postcommit delivery fault conflated | Critical | 6.26/33/39 |
| ARCH-SYSR16 | Required event or checkpoint continuation missing | Critical | 6.25–27/11 |
| ARCH-SYSR17 | Limited step assumes unknown interactions | Critical | 6.27/7 |
| ARCH-SYSR18 | Registered signal latency unacceptable in feedback/control | High | 6.18/20/11 |
| ARCH-SYSR19 | Workload budget/queue limits fail real performance | Critical | 8/11/13 |
| ARCH-SYSR20 | Incidental backend iteration/RNG alters gameplay ties | High | 6.20/25/39 |
| ARCH-SYSR21 | Coordinator becomes god system / cyclic domain graph | High | 6.41/12 |
| ARCH-SYSR22 | Excessive allocations or history/event copy cost | High | 6.26/39/11 |
| ARCH-SYSR23 | Partial restore or stale generation corrupts subsequent execution | Critical | 6.26/27/11 |
| ARCH-SYSR24 | Design order mistaken for verified runtime feasibility | High | 9/11/13 |

24 records, 17 critical and 7 high, all open; overlapping previous risks not measured defects.

## 12. Game Foundation completion

| Substage | Document | Decisions | Status |
| --- | --- | ---: | --- |
| 6.10 | [Game Core & Public API](10-game-core-and-public-api.md) | 24 | Designed |
| 6.11 | [Game World & Entities](11-game-world-and-entities.md) | 22 | Designed |
| 6.12 | [Game Definitions & Catalog](12-game-definitions-and-catalog.md) | 22 | Designed |
| 6.13 | [Participants, Commands & Events](13-participants-commands-and-events.md) | 25 | Designed |
| 6.14 | [Game Systems & Execution](14-game-systems-and-execution.md) | 24 | Designed |

Game Foundation 5/5; 117 decisions. Independent choices: P0–P11 schedule, per-command safe commit windows, registered signal baseline, grant-before-effect and settlement boundary, end-of-tick topology consequences, explicit writer matrix and coordinator file layout. Critical uncertainties: energy work bound/motor feedback, approximate structural loads, limited calculation sufficiency, latency/ordering/phase feasibility and performance. Domain detail may refine phase ordering explicitly at 6.15–24, no hidden change. Abstract graph and document checked, no runtime evidence. No source/config/dependency/install/test/Blind changes. Next: 6.15 Character & World Interaction.
