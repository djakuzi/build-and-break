# 6.21 — Combat, Damage & Destruction

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 7/10.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Structural load and collision observation feasibility remain open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Combat GDD](../02-game-design/10-combat-system.md), [Damage GDD](../02-game-design/11-damage-and-destruction.md), [MVP](../02-game-design/17-mvp.md), [Physics](08-physics-architecture.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Construction](16-construction-architecture.md), [Structural Graph](17-structural-graph-and-assemblies.md), [Machines](18-machines-and-mechanical-systems.md), [Energy](19-energy-architecture.md), [Automation](20-signals-and-automation.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose and evidence

GD-CB01–15 approve hybrid combat, capability-based participants, device-specific resources, specialized hit detection, composite effects, defense and common mechanics with mode-specific rules. GD-DD01–16 approve multilevel individual damage, destructible connections, partial functional failure, state/load-based failure, controlled propagation and destruction detail. GD-MVP11/12 require basic character/machine combat, component damage and physical separation via breakable connections; procedural fracture and physical deformation deferred. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) assigns health, attacks, abilities and results to Game, technical movement/collisions to Engine. Preserve this boundary; no implemented RP damage or compound fracture system established in Blind. Alternatives: global machine HP, solver-owned destruction, separate character/vehicle damage systems, semantic effect evidence with individual condition and owner-coordinated consequences. Select last. Numerical balance and specific device catalog not selected.

## 2. Invariants

Physical contact != game damage != permission. Stable semantic targets, no native handle identity or visual hit authority. Individual damage persists across remap/custody. Condition state distinct from availability and physical existence. Every causal effect and energy/resource debit accounted once according to declared policy. No solver callback mutation, no recursive destruction. P7 prepare evaluation and P8 coherent consequences; next solver step sees new topology. No invented exact reaction/load API, no hidden information in projections. No network, UI or device input dependencies.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-DMG01 | Domain boundaries |
| ARCH-DMG02 | Capability model |
| ARCH-DMG03 | Intent and activation |
| ARCH-DMG04 | Targeting and query policy |
| ARCH-DMG05 | Hit model selection |
| ARCH-DMG06 | Projectile continuation |
| ARCH-DMG07 | Resource and cooldown contract |
| ARCH-DMG08 | Composite effect contract |
| ARCH-DMG09 | Defense and protection |
| ARCH-DMG10 | Individual damage state |
| ARCH-DMG11 | Material resistance |
| ARCH-DMG12 | Collision evidence |
| ARCH-DMG13 | Causal accounting |
| ARCH-DMG14 | Area and environmental effects |
| ARCH-DMG15 | Connection condition and load failure |
| ARCH-DMG16 | Functional degradation |
| ARCH-DMG17 | Damage evaluation batch |
| ARCH-DMG18 | Destruction plan and structural rebuild |
| ARCH-DMG19 | Cascades and bounded consequences |
| ARCH-DMG20 | Debris and deformation |
| ARCH-DMG21 | Character damage and control loss |
| ARCH-DMG22 | Repair and resource ownership |
| ARCH-DMG23 | Tick, state and diagnostics |
| ARCH-DMG24 | File organization and dependencies |
| ARCH-DMG25 | Verification and feasibility |

### 6.21.1. Domain boundaries (ARCH-DMG01)

Alternatives: Combat owns health and bodies; solver deletes damaged entities.

**Принято:** Combat owns combat capability activation, targeting/hit policy, attack continuation and effect proposals. Damage owns canonical damage facts, material resistance evaluation, failure decisions and repair condition changes. Construction owns physical edges and rebuild, World owns identity/mapping, Physics owns physical state, Energy owns balance/temperature/protection, Character owns locomotion/attachment, Participants control, Modes score/permissions. No arbitrary cross-owner writes. Blind game-flow provides headless semantic boundary, not a finished RP destruction system.

Основания: GD-CB01/02/08/13; GD-DD01; ARCH-SYS19; ARCH-STRUCT22.

### 6.21.2. Capability model (ARCH-DMG02)

Alternatives: Combat category or class grants abilities; separate character and vehicle combat rules.

**Принято:** Use exact definition revision/config and stable entity/capability key. Same owner validation and effect vocabulary for hand-held, installed and automated game devices. Device must be available, correctly located/bound, permitted and operational; physical structure category alone grants nothing. Environment may generate defined effects without pretending to be a participant. Device-specific runtime cooldown, supported action state and resource requirements, no duplicate equipment/charge state.

Основания: GD-CB02/03/07/10–12; ARCH-DEF07; ARCH-CHAR17; ARCH-MACH02.

### 6.21.3. Intent and activation (ARCH-DMG03)

Alternatives: Fire every render frame; signal bypasses permissions; admission equals action.

**Принято:** Discrete activation intent with causal identity distinct from held action. Held intent sampled after FIFO/revocation, owner derives allowed repeat by logical tick/cooldown and explicit capability rule, never repeats per physics substep. Direct/automation requests resolve through authorized channel and arbitration (6.20); validate current binding, target eligibility, mode, condition, supported action and resource availability. Admission not execution. One accepted command may start a process only with explicit continuation/terminal outcome contract. No unbounded retries or implicit automatic target selection.

Основания: GD-CB06/07/13; ARCH-PCE14–16; ARCH-AUTO12–17; ARCH-SYS07.

### 6.21.4. Targeting and query policy (ARCH-DMG04)

Alternatives: Client raycast proves hit; renderer camera provides attack origin; hidden target inferred.

**Принято:** Game derives origin/direction from actor/device semantic pose, local interface and permitted aim value; revalidate range, access and occlusion per abstract game capability. Fixed-direction, manual and automated aim share this validation; sensor input not authorization. Physics query result copied and resolved to stable semantic owner/shape role at sampling time. Query freshness explicit, deterministic ties where meaningful, unsupported/limited observation distinct from miss. No real-world device parameters or catalog chosen here.

Основания: GD-CB05/06; ARCH-CHAR13; ARCH-PHY15; ARCH-AUTO09; ARCH-WORLD11.

### 6.21.5. Hit model selection (ARCH-DMG05)

Alternatives: Every action physical projectile; visual effect determines damage; query and contact both count.

**Принято:** Capability selects exactly one authoritative hit detection policy per effect: instantaneous semantic query, contact observation, simulated virtual projectile, or bounded area query. MVP actual catalog selects minimal subset; all alternatives architectural, not mandatory. P6 authorized immediate queries use coherent pre-step geometry, physical projectile/contact evidence copied after substep, interpreted P7. Define sample time and ordering; never assert query result at a later pose. A shot cannot use both hit policies for same damage unless explicit distinct effect channels. Visualization never authoritative.

Основания: GD-CB04/05/08; GD-MVP11; ARCH-PHY14/15; ARCH-SYS14/15.

### 6.21.6. Projectile continuation (ARCH-DMG06)

Alternatives: All visual particles in ECS; duplicate ray and native projectile effects.

**Принято:** If supported, logical projectile has stable identity, owner/causal key, remaining lifetime, motion and hit-consumption policy. Choose native simulated body OR explicitly swept semantic trajectory for that capability; no duplicate movement/hits. Fast-motion crossing requires verified CCD/sweep behavior and relevant query freshness, no assumed exact hit. One-shot spawn once at permitted P6 boundary, expire by logical tick or validated terminal hit. Baseline no repeat impact from a consumed projectile even if native body remains until P8; mark hit eligibility internally and separate physical contacts. Native collider persistence through remaining substeps must be tested or use supported safe inhibition; no promise immediate removal. Render-only tracers not entities. Actual projectile support conditional.

Основания: GD-CB05; ARCH-PHY07/10/14/15; ARCH-SYS15/17; ARCH-WORLD02.

### 6.21.7. Resource and cooldown contract (ARCH-DMG07)

Alternatives: Debit at preview; refund on miss; same energy per substep.

**Принято:** P4 prepare action-specific demand including indivisible energy where required and reserve bounded non-energy resources through their owner. P5 grant; P6 recheck eligibility and execute once if all prerequisites satisfied. P7 settle actual defined cost; successful activation and hit are separate, miss does not imply refund. Cooldown starts at defined committed activation boundary, no wall time; if activation fails normally before effect, no consumed action cost unless explicit attempted-action rule. Inventory/ammo-like abstract resource owned by designated resource/custody owner, not Energy ledger or duplicated in Combat; device-local count only if explicitly owned there. No new demand from P5b output in same tick.

Основания: GD-CB07; ARCH-ENER09/13/15; ARCH-MACH08; ARCH-AUTO15; ARCH-TIME05.

### 6.21.8. Composite effect contract (ARCH-DMG08)

Alternatives: Unstructured global damage callback; impulse means HP; arbitrary commands from effects.

**Принято:** Typed effect evidence carries causal operation ID, effect channel/index, sample tick/substep, source semantic reference or environment rule, target stable identity/role, scope/validity and units. Distinguish damage request, authorized physical impulse/force, status/functional request, heat/energy disruption and structural consequence. Only supported declared families, no arbitrary payload or effect execution DSL. Physical effects P6 through shared aggregation; P7 damage evaluation and P8 state changes cannot retroactively affect already stepped motion. Later effects explicitly scheduled as future work with provenance; owner validates each request. Multiple channels allowed only with specified causal accounting.

Основания: GD-CB08; ARCH-SYS14–17; ARCH-PHY09/14; ARCH-PCE18.

### 6.21.9. Defense and protection (ARCH-DMG09)

Alternatives: Every shield grants invulnerability; apply armor twice; shield triggers free energy retrospectively.

**Принято:** Passive protection from actual geometry/material and authored resistance, active defense requires eligible capability and preallocated energy/effect envelope. Resolve geometry interception once at sample time; resistance and optional explicitly modeled protection reduction applied once in damage evaluation. Shared defensive budget consumed once in stable conflict order; if a defensive mechanism cannot reserve bounded demand before hit, defer or restrict model, not allocate retrospectively. Effects observed after P6 cannot undo physical collision/impulse unless a prior supported physical defense actually changed it. Defense status and charge separate owner state; exact shield mechanics/catalog deferred. Mode immunity applies only explicit scope and distinguish damage prevention from physical collision.

Основания: GD-CB09/13; ARCH-ENER13/15; ARCH-SYS14/16/17; ARCH-DEF10.

### 6.21.10. Individual damage state (ARCH-DMG10)

Alternatives: One machine HP; copy definition with reduced strength; native body damage shared by all parts.

**Принято:** Damage owns one canonical per-entity condition record and separate per-physical-connection condition record. Candidate normalized integrity in [0,1] with explicit initial value and supported typed local flags/history only if needed; no universal HP formula, no duplicate mutable health ratio. Character condition health facts Damage-owned, Character owns locomotion/physical state and derived impairment; reconcile earlier Character/Condition naming in 6.41 without two writers. Definition/material immutable; effective properties derived from current condition/config and supported thermal facts. State survives reinstall/remap and transfer. Disabled, broken, detached, removed are distinct semantic facts; zero integrity need not delete geometry.

Основания: GD-DD01/03/04/06/13; ARCH-CHAR10/17; ARCH-STRUCT02/09; ARCH-SYS19.

### 6.21.11. Material resistance (ARCH-DMG11)

Alternatives: One arbitrary coefficient mixes N/J/K; real-world material penetration simulator.

**Принято:** Use declarative material/connection profiles with supported damage family, explicit units and typed resistance/threshold/condition response. Candidate monotone normalized damage response from calibrated severity mapped by family; thermal exposure and mechanical load evaluated with their own dimensions, not added as raw incomparable values. Effective capacity depends on authored material, geometry/config and current condition; no universal formula or numerical balance selected. Validate finite outputs, no negative damage used as repair. Approximate material state, no FEM, no physical deformation MVP. Damage visual hints derived, not collider mutation.

Основания: GD-DD02/04/09; GD-CB14; ARCH-DEF10/13; ARCH-MATH04/06.

### 6.21.12. Collision evidence (ARCH-DMG12)

Alternatives: Damage every contact frame; speed alone; configured motor effort is collision impulse.

**Принято:** Read copied Physics observations mapped to semantic part/shape role before rebuild. Distinguish contact begin/persist/end, relative motion if observed, actual supported impulse or force estimate and interval, sensors vs solid interactions. A force in N is not impulse in N*s; integrate only with valid time/evidence. Prefer impact episodes keyed by stable collider roles/part pair and causal interval; contact multiplicity/substeps not independent hits by default. Need actual contact points/normals, relative motion and appropriate effective mass for energy estimate; total body mass or aggregate force alone insufficient. No assume exact per-point impulse API. Sustained support load handled by structural model, not repeated impact damage every tick. Candidate thresholds/rearming/hysteresis and episode continuity after rebuild verified; missing evidence explicitly uncertain, not fabricated zero.

Основания: GD-DD11; ARCH-PHY14/19; ARCH-SYS15/17; ARCH-STRUCT09/18/19.

### 6.21.13. Causal accounting (ARCH-DMG13)

Alternatives: Same hit counted as direct, collision, structural and thermal without rule.

**Принято:** Causal IDs and typed channels determine dedup scope (operation, target, effect kind/occurrence, interval). One accepted impact can legitimately have separate physical response and material damage; direct hit damage and its solver-contact evidence must not independently duplicate the same authored damage. Structural load and collision effects may coexist only with explicit distinct mechanism or reviewed attribution, no double claim of same dissipated work. Aggregate multiple colliders of same part per effect policy; area query dedups target IDs, not body IDs. Stable ordering for noncommutative defenses and effects. Persist dedup/episode state only as necessary for continued events, bounded lifetime; no infinite global seen set.

Основания: GD-CB08; GD-DD10/11; ARCH-STRUCT22; ARCH-SYS15/17/20.

### 6.21.14. Area and environmental effects (ARCH-DMG14)

Alternatives: One body hit damages every part automatically; radius query hits through everything.

**Принято:** Supported area/environment rule defines bounded eligible region, per-target attribution and attenuation/visibility where applicable, no arbitrary body-wide damage. Resolve unique semantic targets from fresh query and explicit sample frame, include static/character/part if eligible. Candidate effect list validated before use, no native order tie. Anomaly, ambient heat or physical collision can contribute independent typed evidence via owner ports. Scope/mode permissions checked at effect time; no arbitrary world access. If area requires force, schedule permitted P6 effect or explicit future occurrence, not P8 untracked impulse. Exact fictional effect profiles deferred.

Основания: GD-CB04/12; GD-DD10; ARCH-PHY15/20; ARCH-SYS14/17.

### 6.21.15. Connection condition and load failure (ARCH-DMG15)

Alternatives: Only part HP breaks weld; each weld reads exact native reaction; missing load is safe.

**Принято:** Damage canonical condition per Connection ID separate from Construction edge lifecycle. Consume approximate load evidence with validity, frame, units and interval from 6.17; evaluate supported instantaneous threshold and optional accumulation/fatigue. Failure candidates from explicit edge damage, component endpoint failure policy or overload. Normalize forces/moments against matching authored effective capacities; candidate combined utilization rule must be calibrated, no exact stress claim. Unknown/inconsistent load not treated as zero or successful critical feasibility. Do not silently drop GD-P10/GD-DD07 overload mechanic. Actual tree/cycle load method and feedback evidence remain critical gates; Damage does not solve structural graph itself.

Основания: GD-DD05/07; ARCH-STRUCT19–22; ARCH-PHY19; TS-PE11/12.

### 6.21.16. Functional degradation (ARCH-DMG16)

Alternatives: One scalar health multiplied into every function; power shortage reduces HP automatically.

**Принято:** Damage returns typed condition facts/effective capability restrictions (disabled, derated, unchanged) under per-capability authored rules. Owner applies operational consequence once: Machines limits effort, Energy storage/protection policy, Signals/Automation invalidates output, Character changes allowed movement/attachment. Power starvation or disconnected port not necessarily damage. No universal damage percentage→efficiency formula or recursively propagated arbitrary damage. Independent functions may remain active; derive availability from actual prerequisites and explicit dependencies. Damage facts are canonical, derived restrictions refreshed at P8/P9, not second damage authority.

Основания: GD-DD06; ARCH-MACH20; ARCH-ENER18/21; ARCH-AUTO21; ARCH-CHAR10.

### 6.21.17. Damage evaluation batch (ARCH-DMG17)

Alternatives: Mutate body during callback; apply effects in native order; re-evaluate until stable.

**Принято:** P7 collect all supported evidence from current tick after P6 and settlement, group/dedup by causal policy, take coherent pre-consequence condition snapshot/facts. Prepare stable ordered candidate condition changes, defense budget settlement facts and typed consequence requests. Ordinary simultaneous independent additive damage can aggregate once where defined; nonlinear resistance/defense/status ordering explicit. Same-tick effects do not retroactively revoke previously valid P6 operation. P8 commits owner condition changes then required dependent consequences with coherent plan. Invalid expected command rejected earlier; unsupported/missing observation handled according to defined device/feasibility contract, unexpected integrity fault stops Game. No promise whole-tick rollback.

Основания: ARCH-SYS16/17/20/21; ARCH-CO10; GD-DD10; ARCH-ENER15.

### 6.21.18. Destruction plan and structural rebuild (ARCH-DMG18)

Alternatives: Damage directly destroys native body; delete group because one part failed.

**Принято:** Separate condition transition, disable, disconnect exact edge, detach surviving part, explicit destroy/remove, optional future fragment. Prepare bounded final graph change for simultaneous failure set, include incident edges and owner cleanup. Construction uses ARCH-STRUCT05–18 affected-set connectivity and local rebuild; alternate paths may retain group, stable surviving part IDs and condition. No implicit whole-body destruction, no automatic functional edge removal unless invalid under own rule. Split mass/motion continuity closed fixture; removed/ejected mass and energy explicit source/sink. Candidate allocation/cleanup and partial native failure fault as prior contract. P8 physical break affects next solver tick baseline, not instantaneous retroactive fracture.

Основания: GD-DD05/07/08/15; ARCH-STRUCT05–18; ARCH-SYS17; ARCH-BUILD20.

### 6.21.19. Cascades and bounded consequences (ARCH-DMG19)

Alternatives: Recursive destruction until no events; discard mandatory work when limit reached.

**Принято:** P8 mandatory immediate integrity cleanup (dangling links, invalid bindings/mapping, required detachment) must fit validated supported operation/world bounds and finish coherently, not deferred into invalid state. Secondary causal effects (e.g. recomputed overload after split, declared delayed device failure) are explicit next-tick work if rule permits; bounded queue with dueTick, parent causal key, target and expiry/once policy. Stable ordering, no repeat same occurrence, no unbounded recursion or wall-time stop. Distinguish propagation delay from missing required structural cleanup. If mandatory plan cannot complete or overflow cannot be safely handled, fault rather than silently omit. Structural loads recomputed next tick baseline; no midstep topology mutation.

Основания: GD-DD10/16; ARCH-SYS17/20/21; ARCH-STRUCT06/22/23; ARCH-PCE12.

### 6.21.20. Debris and deformation (ARCH-DMG20)

Alternatives: Every visual fragment becomes body; delete active debris based on camera distance.

**Принято:** MVP surviving detached components remain physical and retain IDs/state. Physical debris only explicit semantic entities with bounded lifetime/removal policy, mass/resources accounted, no hidden deletion based on rendering or participant visibility. Visual debris/cracks/dents are Presentation-only derived from scope-safe events and condition, no gameplay collision or damage. Procedural fragmentation and physical deformation deferred by GD-MVP12; future prepared fragments/geometry changes require explicit mass/inertia, pose, link and identity mapping, resource conservation and validated budgets. No mandatory empty fracture module now.

Основания: GD-DD08/09/12/16; GD-MVP12; ARCH-STRUCT10/12; ARCH-GAME11.

### 6.21.21. Character damage and control loss (ARCH-DMG21)

Alternatives: Health zero automatically removes participant; seated actor immune; UI ragdoll changes physics.

**Принято:** Damage evaluates character condition via same typed effect families and authored equipment protection, body/attachment representation and actual observed hit owner. Character applies physical impairment/recovery, Participants revokes invalid control/binding, Modes determines elimination/respawn/score P9. Health/condition remains separate from participant identity. Seated character mass and damage representation verified, not immune by missing collider. Forced seat release on destruction uses explicit safe physical policy; no automatic arbitrary teleport. Full ragdoll not mandatory. Simultaneous outcomes resolved by Modes, not damage iteration.

Основания: GD-CB10; GD-DD13; ARCH-CHAR09/21/22; ARCH-MACH19; ARCH-SYS18.

### 6.21.22. Repair and resource ownership (ARCH-DMG22)

Alternatives: Set HP from UI; reconnect by restoring old native handle; refill battery on repair.

**Принято:** Repair is validated semantic operation, P2 for permitted direct repair; powered repair if supported follows P4–P7 budget and P8 condition update, explicit ordering against same-tick damage (baseline evaluate damage before powered repair, only surviving eligible targets; actual repair availability conditional). Validate actor/tool, target, reach, material/resource cost and mode; preserve identity, charge and unrelated memory. Repair restores only authorized condition, not erased edges or geometry automatically. Reconnect via Construction validation, replacement distinct new item/identity and explicit transfer. Destroyed/removed object cannot be repaired without supported reconstruction rule. No full-world rewind or free resources. Exact cost/repair scope 6.23.

Основания: GD-DD14/15; ARCH-BUILD14/20/21; ARCH-CHAR19; ARCH-ENER21.

### 6.21.23. Tick, state and diagnostics (ARCH-DMG23)

Alternatives: Save only HP; events are state; expose hidden hits; reset timers on restore.

**Принято:** Full continuation includes damage facts/edge condition, cooldown/process/projectile state, necessary impact episodes/dedup and pending consequences, causal allocator, owner resource/physical/condition continuation. No tick-local candidate on committed boundary baseline. Scoped independent events describe actual activation/hit/damage/disable/break outcomes, not raw solver callbacks; separate requested/applied, exact/approximate/unavailable evidence. No hidden target or defense data via reason/event count; no renderer/audio in Game. Limited state cannot fabricate hidden hit, material or load; reject/unknown unsupported effect calculation. P11 coherent publication, mode score P9 after consequences. Blueprint description does not copy live damage/cooldowns/charge by default. Restore invalidates runtime incarnation.

Основания: GD-CB15; ARCH-GAME11–16; ARCH-PCE17–23; ARCH-SYS18/22.

### 6.21.24. File organization and dependencies (ARCH-DMG24)

Alternatives: Combat and Damage import each other's runtime; universal effects manager owns all domains.

**Принято:** Combat capability/activation/targeting/hits/effects/defense/diagnostics; Damage condition/material/evidence/evaluation/failure/consequences/repair/diagnostics. Cross-domain evidence contracts are owner-local leaves; Combat stages effects, Damage consumes typed evidence and prepares requests, coordinator invokes Construction and other owners. No Damage→Combat runtime, no Combat→Damage mutator, no Construction→Damage runtime reverse dependency. Technical Physics through @engine and supplied World mapping/read capabilities. Explicit DAG below; no new generic event bus, weapon-specific class hierarchy, future fracture scaffold or SDK dependency.

Основания: ARCH-GAME19/20; ARCH-SYS23; ARCH-STRUCT25; ARCH-MD14/18.

### 6.21.25. Verification and feasibility (ARCH-DMG25)

Alternatives: Analytical damage model declared tested; remove difficult load requirement.

**Принято:** Preserve GD-MVP11/12 and prior critical structural-load requirement. Plan real solver contact/fast-crossing, semantic hit mapping, causal accounting, armor/defense budget, overload/tree/cycle fixtures, simultaneous failures, local split/momentum, functional cleanup, seat/repair, restore and scope tests. Balance formulas, catalog, actual native observations/CCD, performance, structural load and mechanical work gates remain unresolved; stage 8/9/11/13 evidence, 6.39/41/42 review. No source/config/install/tests/Blind changes; no new real-world weapon design, numeric combat parameters or procedural fracture implementation.

Основания: GD-CB14; GD-DD16; GD-MVP11/12/18; ARCH-PR17/18.

## 4. File layout and dependencies

Projected paths; actual implementation deferred.

```text
game/src/
├── combat/
│   ├── capabilities/
│   │   ├── combatCapability.types.ts
│   │   └── resolveCombatAvailability.ts
│   ├── activation/
│   │   ├── combatAction.types.ts
│   │   ├── combatActionRegistry.ts
│   │   ├── prepareCombatAction.ts
│   │   ├── prepareCombatDemand.ts
│   │   └── resolveCombatActivation.ts
│   ├── targeting/
│   │   ├── combatTarget.types.ts
│   │   └── resolveCombatTarget.ts
│   ├── hits/
│   │   ├── hitEvidence.types.ts
│   │   ├── resolveQueryHit.ts
│   │   ├── resolveContactHit.ts
│   │   └── resolveAreaTargets.ts
│   ├── projectiles/
│   │   ├── projectile.types.ts
│   │   ├── projectileRegistry.ts
│   │   └── advanceProjectile.ts
│   ├── effects/
│   │   ├── combatEffect.types.ts
│   │   └── prepareCombatEffects.ts
│   ├── defense/
│   │   ├── defense.types.ts
│   │   └── prepareDefenseDemand.ts
│   ├── diagnostics/
│   │   ├── combatDiagnostic.types.ts
│   │   └── getCombatDiagnostics.ts
│   └── index.ts
└── damage/
    ├── condition/
    │   ├── damageCondition.types.ts
    │   ├── damageConditionRegistry.ts
    │   ├── connectionConditionRegistry.ts
    │   └── resolveEffectiveCondition.ts
    ├── materials/
    │   ├── materialResponse.types.ts
    │   └── resolveMaterialResistance.ts
    ├── evidence/
    │   ├── damageEvidence.types.ts
    │   ├── impactEpisodeRegistry.ts
    │   ├── collectCollisionEvidence.ts
    │   ├── adaptStructuralLoadEvidence.ts
    │   └── resolveCausalDamage.ts
    ├── evaluation/
    │   ├── damagePlan.types.ts
    │   ├── resolveDefenseResponse.ts
    │   ├── evaluateDamage.ts
    │   └── prepareDamagePlan.ts
    ├── failure/
    │   ├── failure.types.ts
    │   ├── evaluateConnectionFailure.ts
    │   └── resolveFunctionalFailure.ts
    ├── consequences/
    │   ├── destructionPlan.types.ts
    │   ├── prepareDestructionPlan.ts
    │   ├── pendingConsequenceRegistry.ts
    │   └── commitDamageCondition.ts
    ├── repair/
    │   ├── repair.types.ts
    │   └── prepareRepair.ts
    ├── diagnostics/
    │   ├── damageDiagnostic.types.ts
    │   └── getDamageDiagnostics.ts
    └── index.ts
```

50 candidate TS paths (23 Combat, 27 Damage). Conditional hit families, projectile, active defense and repair files only if actual selected capabilities need them. No empty future fracture/deformation scaffold. Damage/evidence/adaptStructuralLoadEvidence.ts adapts already calculated structural evidence, not duplicate Construction/loads implementation. Damage commits its own condition only; destruction plan requests go through Game coordinator and domain owners. Character condition module consumes canonical Damage health facts, no duplicate health storage; reconcile component names in 6.41. Energy owns temperature and protection state, Damage owns condition consequences.

| Importer | Providers (abstract) |
| --- | --- |
| Combat index | activation/effects, diagnostics, supported operations and leaves |
| activation | capabilities, targeting, hits, projectile and defense operations, combat leaves, lower ports |
| effects | hit facts, combat leaves and lower ports |
| targeting/hits/projectile/defense | combat leaves, lower technical/semantic ports |
| Damage index | evaluation, consequences, repair, diagnostics |
| evaluation | evidence, materials, condition, failure, damage leaves and combat effect/defense contract leaves |
| failure | materials, condition, evidence and damage leaves |
| consequences/repair | condition and damage leaves, lower owner ports |
| evidence | combat effect/hit contract leaves, structural load facts and lower ports |
| diagnostics | read-only owner facts and leaves |
| contract leaves | semantic IDs/value/definition leaves |

```mermaid
flowchart TD
 CI[Combat index] --> CA[Activation and effects]
 CI --> CD[Combat diagnostics]
 CA --> CH[Capabilities targeting hits defense]
 CA --> CL[Combat leaves]
 CH --> CL
 CD --> CL
 DI[Damage index] --> DE[Evaluation]
 DI --> DC[Consequences and repair]
 DI --> DD[Damage diagnostics]
 DE --> EV[Evidence]
 DE --> F[Failure]
 DE --> M[Condition and materials]
 F --> EV
 F --> M
 EV --> CL
 EV --> DL[Damage leaves]
 DE --> DL
 DC --> M
 DC --> DL
 DD --> DL
 M --> DL
 CL --> L[Lower owner contracts / Engine]
 DL --> L
```

Abstract DAG only. Composition supplies read facts and approved operation ports; no runtime reverse dependency or global service locator. Combat may read Damage facts via supplied lower contract, not Damage implementation. Evaluation receives defense facts/contract, no Combat runtime. Construction computes load evidence, Damage interprets; Construction does not import Damage runtime. Actual combined file/type graph 6.41.

## 5. Ownership and contracts

| Canonical data | Owner |
| --- | --- |
| Entity identity and technical association | World |
| Nominal material/capability/connection profile | Definitions |
| Activation/cooldown/projectile semantic continuation | Combat |
| Part and connection condition | Damage |
| Physical edges / rigid groups / load evidence | Construction |
| Actual pose/contact/impulse observations | Physics |
| Stored energy / thermal / protection state | Energy |
| Inventory/resource quantity | Designated custody/resource owner |
| Functional capability operation | Machines / Energy / Signals / Automation |
| Character physical impairment/attachment | Character |
| Binding/held intent | Participants |
| Objectives, score and elimination | Modes |

Illustrative candidates, not final TS API:
```ts
type tDamageTarget =
  | { readonly kind: 'entity'; readonly entityId: tEntityId }
  | { readonly kind: 'connection'; readonly connectionId: tConnectionId };

interface iDamageCondition {
  readonly integrity: number; // normalized candidate, finite [0,1]
}
interface iDamageEvidenceRef {
  readonly causalId: tCausalOperationId;
  readonly effectKey: string;
  readonly target: tDamageTarget;
  readonly tick: number;
  // Explicit typed family, units, sample/substep, source and quality required.
}
```

No universal damage scalar input or final resistance model. Damage canonical condition records independent of physical group. Character condition interface may expose health facts, but canonical writer Damage. Distinguish disabled capability, failed edge, detached intact component, destroyed semantic component, explicit removal. A disabled device can remain solid. Zero integrity semantics depend on definition; no unconditional removal. Part ID stays on surviving item through remap. A repair is not charge refill.

## 6. Combat activation and evidence

```mermaid
flowchart TD
 A[Authorized intent / resolved held action] --> B[P4 validate and prepare demand]
 B --> C[P5 reserve and grant]
 C --> D[P6 eligible activation and physical effect]
 D --> E[Copy semantic hit / contact observations]
 E --> F[P7 settle resources and evaluate evidence]
 F --> G[P8 apply condition and consequences]
 G --> H[P9 mode result, P11 publication]
```

Use one hit policy for each authored effect. Immediate query samples coherent pre-step geometry; contact/physical projectile evidence copied after actual substep. A supported swept semantic projectile uses its own trajectory instead of duplicate native movement. Fast crossing must pass actual sweep/CCD feasibility; exact native availability not asserted. One-shot activation and cost once; miss not a refund. Projectile hit-consumed state prevents repeated gameplay effect; physical representation until P8 may still participate in contacts, must verify safe policy. No native deletion during callback. No new demand from P5b outputs. Owner permission/revision checked at activation; no implicit privilege from controller or camera.

Passive material and geometry protection, active defense only under approved prebudgeted plan. Defense shared budget allocated in explicit stable order, no retrospective free protection or physical rollback. Actual hit at one sample is distinct from later damage result. Composite effects can include distinct condition, motion, thermal or functional outcomes, each routed to its owner at legal phase. No real-world equipment specifications or numeric combat balance selected.

## 7. Collision and causal evidence

Contact observation may contain supported impulse, force/time estimate, relative motion, contact position/normal, shape role and substep. Do not assume full API coverage. Resolve native references against pre-rebuild semantic bindings before storing observations. Sensors/contact triggers distinct from physical contact. Force N and impulse N*s distinct; only integrate force over appropriate observed interval. Relative speed alone not enough for impact severity. Effective mass at contact and motion/geometry must be known for any energy estimate; not blindly use mass of complete assembly. No exact impact-energy claim from aggregate event.

Candidate episode policy: key stable semantic part/shape pair and explicit occurrence/interval; aggregate repeated solver contacts for same episode according to authored rule. Contact begin/end, separation/rearm and persistent support distinguished. Rebuild invalidates technical cache but not automatically creates a new impact. Actual episode policy and thresholds tested with N=1/2/4, resting body, repeated separated impact, remap and fast crossing. Unsupported observation explicit.

Causal accounting table:
| Evidence | Rule |
| --- | --- |
| Direct hit + corresponding contact | One damage channel unless authored separate effect with attribution |
| Multiple colliders same part | Dedup target per effect policy |
| Multiple parts same body | Attribute actual semantic hit, not arbitrary member |
| Structural load | Separate load failure model with explicit causal overlap rule |
| Heat | Read Energy thermal evidence; no duplicate loss accounting |
| Area query | Unique eligible semantic targets, declared visibility/attenuation |
| Persistent support | Not repeated impact damage every substep |

A damage cause can legitimately produce both physical movement and damage, but it does not justify duplicate damage or energy creation. Bounded causal registry stores only required continuation window; no unlimited global history.

## 8. Material and structural failure

Material profile contains authored supported family, effective resistance/capacity semantics and units; evaluate approximate condition response without modifying definition. Candidate normalized integrity loss per family calibrated to its own severity, no add raw N, J, K. Thermal state read from Energy. Connection condition separate from physical edge existence. Structural load evidence from ARCH-STRUCT19–22 (tree cut/cyclic approximate candidates), not a direct internal weld reaction from solver.

For a supported capacity model, candidate dimensionless utilization of a single quantity = absolute measured/estimated load / effective capacity of matching unit. Force and moment axes require declared frame, admissible capacity and calibrated combined criterion if needed. No final mixed-mode formula, fatigue law or threshold selected. Missing/inconsistent load evidence is uncertain/unsupported, not zero or proof safe. Structural load-based destruction required by GD-DD07/GD-P10; critical feasibility remains open. Test cantilever, free fall, cyclic load sharing, applied motor loads, overload and partial damage using analytic/reference and real solver evidence. If gate fails revisit model explicitly rather than quietly remove mechanic.

Damage evaluation P7 prepares condition changes and bounded consequence set from coherent facts. Define stable ordering where nonlinear defense/response matters; independent additive contributions may aggregate only per supported rule. P8 commits condition and owner-coordinated effects. Current-tick P6 already completed, no retrospective physical change.

## 9. Destruction and propagation

```mermaid
flowchart TD
 A[Condition / overload failure set] --> B[Prepare final semantic changes]
 B --> C[Commit condition facts]
 B --> D[Construction affected-set plan]
 D --> E[Local body / joint remap]
 E --> F[Owner cleanup]
 C --> F
 F --> G[Refresh topology and eligibility]
 G --> H[Next tick secondary effects if explicitly due]
 G --> I[Coherent publication]
 E -->|integrity uncertain| X[Faulted Game]
```

Preparation precedes irreversible mutation; diagram branches express dependencies, not concurrent commit. P8 bounded coherent operation, no external read or solver step while inconsistent. Remove exact failed edge; alternate path can preserve rigid group. Multiple simultaneous failures evaluated against final graph. Keep surviving IDs/condition, use 6.17 mass/pose/momentum policy, account removed mass/energy explicitly. Unchanged bodies retained. Incident invalid physical and functional links, seat/support/manipulation/control and device grants cleaned up through owners; do not sever valid independent links. Actual rebuild affects next tick physics baseline. No solver callback deletion.

Mandatory cleanup completes before commit: no dangling references, invalid binding, broken mappings or inconsistent ledger. Secondary load redistribution/failure evaluated following tick, or explicit bounded due consequence if supported. Queue record causal key/target/dueTick/expiry and once policy, persisted in checkpoint. No recursive avalanche, silent drop or wall-time cut. If required work exceeds admitted support and cannot preserve integrity, fault. Do not postpone mandatory cleanup to hide cost.

Debris: detached surviving parts are gameplay entities. Visual debris is Presentation only. Additional physical fragments and deformed colliders deferred; future approved geometry/mass/identity/resource plan required. No deletion of gameplay object merely because offscreen.

## 10. Repair, character and mode integration

Repair direct permitted P2 or optional budgeted process P4–P8. Powered repair if implemented applies after damage in P8 to surviving eligible targets under explicit resource settlement policy; no promise cost refund from already consumed work. Validate tool/reach/permission/resource/condition. Repair changes condition only; broken connection recreated via Construction operation; replacement has explicit identity/custody/cost. No charge refill, arbitrary memory reset or universal undo. Repair scope/cost pending 6.23.

Character damage uses same canonical health/condition facts with authored protection and physical representation. Character physical impairment/attachment and Participant binding distinct. Seated actor not automatically immune; actual mass/target representation must pass feasibility. Forced release and elimination governed by Character/Modes, not global deletion of participant. Mode results P9 from post-consequence state, simultaneous outcomes and scoring rules 6.23. Mode permission to damage separate from physical collision participation.

## 11. Tick, checkpoint and scoped feedback

| Phase | Combat and Damage |
| --- | --- |
| P1/P2 | Logical cooldown/permission and validated intent/config/repair operations |
| P3 | Current target and condition observations |
| P4 | Action and defense demand/eligibility plans |
| P5/P5b | Grant and current authorized action plan, next logic output separate |
| P6 | Authorized activation, effects, technical observation copy |
| P7 | Settlement, thermal/load interpretation, damage and failure proposals |
| P8 | Condition, disable, structural rebuild, mandatory cleanup |
| P9 | Mode results and final eligibility |
| P10/P11 | Validate coherent state, commit and scoped events |

Full checkpoint includes condition records, edge damage, cooldowns, live projectile/process state, necessary impact episode/dedup state, queued secondary effects, causal allocator and required owner continuation. No raw technical refs, visual debris, pending tick-local candidate or event subscriber. Scoped outcome distinguishes activation, hit, damage, disable, break, removal; visibility/authority rules may omit details. Missing data not fabricated; unsupported limited calculation explicit. Blueprint description not current condition or active cooldown by default. Restore invalidates stale external contexts. Visual/audio diagnostics Client-owned, no duplicate gameplay effects on replay.

## 12. Verification gates

| Planned test | Expected result |
| --- | --- |
| Same action from participant/automation | Same validation and owner rules |
| Held vs discrete activation across substeps | Exactly intended activation/cost |
| Query/contact/projectile chosen policy | No duplicate hit, actual fast-crossing evidence |
| Compound collider attribution | Correct stable part/role before remap |
| Resting support and separated impacts | No repeated fake collision damage |
| N=1/2/4 impact episode | Supported causal accounting, no count multiplication |
| Multi-channel effect and shared defense budget | No duplicated damage or resource debit |
| Material unit/range/condition | Valid bounded response, no definition mutation |
| Tree/cyclic load, free fall and overload | Supported approximate load/failure; critical gate |
| Bridge/alternate path and simultaneous failure | Correct local connectivity and retained IDs |
| Split/removal mass and motion | Prior 6.17 invariants and explicit sinks |
| Functional disable, seat and control revoke | Independent functions and no stale authority |
| Repair/demount/reinstall | No free health/charge or duplicate item |
| Pending secondary effects and queue bounds | Finite causal progression, mandatory cleanup complete |
| Native partial failure | Fault, no false commit |
| Restore next step and limited scope | Required continuation, no fabricated/hidden data |
| W1/W2/W3 destruction workloads | Measured graph/rebuild/observation cost and memory |

Planned only. Stage 8/9/11 real solver feasibility and 13 performance, 6.39/41/42 architectural verification. Numerical damage/resistance/load thresholds, repair costs, actual contact impulse/CCD, active-defense mechanism, projectile catalog and structural load solver remain unresolved. No new source or SDK verification.

## 13. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-DMGR01 | Capability or category bypasses permission | Critical | 6.23/11 |
| ARCH-DMGR02 | Stale control/target remains effective | Critical | 6.20/11 |
| ARCH-DMGR03 | Duplicate discrete activation or cost across substeps | Critical | 11 |
| ARCH-DMGR04 | Native query/contact/CCD support insufficient | Critical | 8/9/11 |
| ARCH-DMGR05 | Compound hit mapped to wrong part | Critical | 11 |
| ARCH-DMGR06 | Projectile hit consumed but physical representation causes unintended repeated effect | Critical | 11 |
| ARCH-DMGR07 | Direct hit and contact damage counted twice | Critical | 11 |
| ARCH-DMGR08 | Contact force/impulse/time semantics confused | Critical | 11 |
| ARCH-DMGR09 | Resting support repeatedly counted as impact | Critical | 11 |
| ARCH-DMGR10 | Defense grants free protection or double spends budget | Critical | 6.19/11 |
| ARCH-DMGR11 | Damage and Character duplicate canonical health | Critical | 6.41/11 |
| ARCH-DMGR12 | Material capacity and damage units mixed | Critical | 11 |
| ARCH-DMGR13 | Internal load evidence unavailable or treated as exact | Critical | 8/11 |
| ARCH-DMGR14 | Cyclic load or structural failure model inadequate | Critical | 8/11/13 |
| ARCH-DMGR15 | Failed edge causes wrong split or deletion | Critical | 11 |
| ARCH-DMGR16 | Removed mass/energy silently lost or duplicated | Critical | 6.19/11 |
| ARCH-DMGR17 | Partial native mutation published as success | Critical | 11 |
| ARCH-DMGR18 | Dangling functional/control/seat mapping | Critical | 11 |
| ARCH-DMGR19 | Unbounded cascade or mandatory cleanup skipped | Critical | 11/13 |
| ARCH-DMGR20 | Repair resets resources or invalid connection | Critical | 6.23/11 |
| ARCH-DMGR21 | Limited state fabricates hit or leaks hidden target | Critical | 6.27/7 |
| ARCH-DMGR22 | Missing impact/cooldown/pending continuation on restore | Critical | 6.25/26 |
| ARCH-DMGR23 | Offscreen gameplay debris removed by presentation | High | 6.30/11 |
| ARCH-DMGR24 | Overdesigned effect hierarchy or cross-owner cycles | High | 6.41/12 |
| ARCH-DMGR25 | Advanced fracture/defense/projectile scope expands MVP | High | 6.42 |
| ARCH-DMGR26 | Numerical thresholds and material balance uncalibrated | High | 11 |
| ARCH-DMGR27 | Contact/causal registry and rebuild cost exceeds budget | High | 13 |
| ARCH-DMGR28 | Analytical load examples treated as native proof | High | 8/11 |

28 records, 22 critical and 6 high, all open; overlaps prior design risks possible.

## 14. Result

25 decisions ARCH-DMG01–25. Independent choices: separate Combat and Damage, normalized condition candidate, Damage canonical character/connection condition ownership, causal impact episode candidate, one authoritative hit policy per effect, P7 evaluation/P8 consequence batch, explicit mandatory cleanup vs next-tick secondary propagation, direct repair vs optional powered repair order. Structural load approximation, native contact/CCD feedback, actual device/defense/repair catalog, numerical damage balance and workload remain open. No source/config/dependencies/install/tests or Blind changes. Next: 6.22 Anomalies & Field Systems.
