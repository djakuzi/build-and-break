# 6.23 — Environment, Modes & Resources

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 9/10.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Mode/budget policies are architectural candidates; final balance and scenario content open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Environment GDD](../02-game-design/13-environment.md), [Game Modes GDD](../02-game-design/14-game-modes.md), [Resources & Progression GDD](../02-game-design/15-resources-and-progression.md), [MVP](../02-game-design/17-mvp.md), [Game](10-game-core-and-public-api.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Construction](16-construction-architecture.md), [Energy](19-energy-architecture.md), [Damage](21-combat-damage-and-destruction.md), [Anomalies](22-anomalies-and-field-systems.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

GD-ENV01–15 select configurable independent worlds and hybrid environment mechanics. GD-GM01–16 select common mechanics, configurable modes, universal participants, lifecycle, objectives, victory and result rules. GD-RP01–14 select configurable resources, custody/consumption, reuse and optional progression. GD-MVP14–16 explicitly require one testing facility, solo/cooperative Sandbox and Battle Arena 1v1, unlimited construction resources and finite construction budget. Exact phases, spawn, victory/draw, map dimensions and prices are open. GD-MVP06 contains gravity field generator as candidate catalog item; 6.22 environmental field fixture does not supersede it.

Blind actual [gameMode.types.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/src/types/gameMode.types.ts) defines single-hit/health, survival and tOptionGameMode {players, teamSize?, rounds, winCondition}. Its [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) describes Game ownership of mode results, life cycle and source-independent participants; it explicitly distinguishes target architecture from implementation. Adopt typed mode configuration/common Game, not Blind-specific combat modes or an imagined completed runtime.

Alternatives: independent Game per mode, fully generic user-script rules, fixed map/rules combined, or shared simulation with typed world/mode/resource policies. Select last. No network model, infrastructure, code or final content design.

## 2. Invariants

World definition != initial scenario != live state != checkpoint. Mode permissions constrain common mechanics, never bypass fundamental validation. Participant identity independent from character/source. Mode phase separate from Core lifecycle and external session. Logical ticks only. Budget != operational energy != physical item custody. No automatic duplicate resources, refunds, refill or global progression advantage. Simultaneous results from same post-consequence facts. Scope-safe queries and no invented hidden information. No UI, storage or transport dependencies.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-MODE01 | Domain boundaries |
| ARCH-MODE02 | World description and instance |
| ARCH-MODE03 | Testing Facility and geometry |
| ARCH-MODE04 | Global conditions and zones |
| ARCH-MODE05 | Bounds and out-of-world policy |
| ARCH-MODE06 | Environment lifecycle & performance |
| ARCH-MODE07 | Mode definition and rule composition |
| ARCH-MODE08 | Permission resolution |
| ARCH-MODE09 | Sandbox baseline |
| ARCH-MODE10 | Battle Arena baseline |
| ARCH-MODE11 | Phase state machine and timing |
| ARCH-MODE12 | Permission matrix and phase transitions |
| ARCH-MODE13 | Participant sides and ownership |
| ARCH-MODE14 | Spawn and respawn |
| ARCH-MODE15 | Objectives and results |
| ARCH-MODE16 | Result and statistics lifecycle |
| ARCH-MODE17 | Resource model and account scope |
| ARCH-MODE18 | Cost and budget policy |
| ARCH-MODE19 | Reservation and operation atomicity |
| ARCH-MODE20 | Acquisition, custody, dismantle and recycling |
| ARCH-MODE21 | Progression and external persistence |
| ARCH-MODE22 | Tick integration and environmental consequences |
| ARCH-MODE23 | Checkpoint and limited state |
| ARCH-MODE24 | File organization and dependencies |
| ARCH-MODE25 | Verification and feasibility |

### 6.23.1. Domain boundaries (ARCH-MODE01)

Alternatives: Separate game implementations for each mode; Engine owns maps and match.

**Принято:** Environment owns authored world description and live environmental conditions/zone/resource-source facts; Modes owns rule configuration, phase/objective/result/spawn policy; modes/resources is a distinct resource owner-local submodule for abstract construction budget and supported fungible resources. Interaction owns individual item custody, World identity/mapping, Construction installed graph, Energy operational power, Damage condition, Participants membership/control. Core orchestrates, never delegates its lifecycle to a mode. Blind actual gameMode.types.ts has tPlayableGameModeKey single-hit/health, tGameModeKey adds survival, tOptionGameMode players/teamSize?/rounds/winCondition; reuse typed configuration principle, not these rules. Blind game-flow is target architecture, not implemented RP match runtime.

Основания: GD-ENV01/13; GD-GM01/07/16; GD-RP01/04; ARCH-GAME18–20; ARCH-SYS19.

### 6.23.2. World description and instance (ARCH-MODE02)

Alternatives: Map is rendered scene; shared mutable map object; saved map equals checkpoint.

**Принято:** Versioned immutable world definition keyed by stable world definition ID/revision, references catalog definitions and authored geometry, zones, spawn anchors, initial object/resource declarations and base conditions. Scenario initialization resolves world+mode+participants, validates compatibility before acquiring live resources, creates independent world-local state and semantic IDs. Runtime state stores mutable environmental facts, destroyed objects/availability and required source state; no editable shared definitions, UI assets or network/session metadata. Initial description != live world != full checkpoint != blueprint. Exact map format and authored coordinates deferred, no map file created.

Основания: GD-ENV01/13/14; ARCH-GAME04/05/13; ARCH-DEF04/17; GD-MVP14.

### 6.23.3. Testing Facility and geometry (ARCH-MODE03)

Alternatives: Procedural terrain required; render mesh authoritative collision; one body for entire world.

**Принято:** MVP one authored Testing Facility with floor, bounded build/test/combat space, eligible spawn anchors, static obstacles/support surfaces, explicit field source placement where needed. Candidate simple primitive collider descriptors through Engine and semantic mapping where targetable; fixed nonaddressable geometry allowed with explicit role. Separate visual asset key in Client mapping from authoritative collision geometry; terrain/mesh data semantic and bounded, no Three/DOM. No final dimensions, geometry, style or map editor. Destructible environment object uses regular capability/condition/graph rules, fixed terrain not automatically destructible; procedural/deformable terrain and full-world destruction deferred. Candidate generator from GD-MVP06 remains catalog candidate; 6.22 environmental field fixture is a test baseline, not removal of generator from catalog.

Основания: GD-ENV02–05; GD-MVP06/13/14; ARCH-WORLD02/11; ARCH-PHY07; ARCH-ANOM23.

### 6.23.4. Global conditions and zones (ARCH-MODE04)

Alternatives: Separate gravity engine in Environment; client weather causes physical effects.

**Принято:** Environment canonical base gravity, ambient conditions and authored zone placement; Anomalies resolves effective local/object gravity and combination per 6.22, Physics technical base setting once. Explicit typed environmental zone/selector with stable key, frame, supported bounds/eligibility; hazards provide semantic evidence, not direct damage mutation. Initial static ambient/base condition candidate. Future atmosphere/weather/fluid effects require declared physical models and power/load evidence; approximate buoyancy/drag not full hydrodynamics per GDD, deferred for MVP. Visual weather not gameplay authority. No universal per-object dt or arbitrary environmental script.

Основания: GD-ENV06–10; ARCH-ANOM01/07–14; ARCH-ENER19/20; ARCH-DMG14.

### 6.23.5. Bounds and out-of-world policy (ARCH-MODE05)

Alternatives: Delete anything offscreen; invisible unbounded floor; automatic teleport/refill.

**Принято:** Separate geometry containment, permitted building region, query/simulation support limits and gameplay out-of-bounds condition. Author finite world-space shape/ranges and boundary semantics. P2 validate entire candidate placement/affected geometry, not only center; P9 evaluate out-of-bounds from committed physical observations using configured point/extent and optional tick grace. Candidate hard physical containment for facility where practical, plus explicit out-of-bounds outcome: Arena character defeat or mode-defined neutral outcome, Sandbox controlled recovery/removal only under authorized policy. Large groups/linked entities require closure and resource-safe removal; do not silently delete or reset. No renderer-distance deletion, final geometry/grace/outcome pending.

Основания: GD-ENV12/15; GD-GM11–13; ARCH-BUILD16/17; ARCH-DMG20; ARCH-WORLD15.

### 6.23.6. Environment lifecycle & performance (ARCH-MODE06)

Alternatives: Load/stream collision on camera distance; respawn destroyed props each tick.

**Принято:** Create environment through Game composition and World/Physics resource owner, validated exact definitions/geometry/config; failure cleanup reverse order. Mutable object/zone availability changes at P2/P8/P9 safe phase, no missing physics in active gameplay due to graphics LOD. Derived spatial indexes refreshed before queries; simple bounded authored region lists initially, measured acceleration if needed. Future world streaming requires explicit simulation activation/identity/continuation policy and no hidden wall-time-dependent results; not MVP. Resource sources expose available quantities and authorized extraction requests, not duplicate ledger. Environment hazards use Damage/Anomalies owner routes; remove sources and invalidate dependent facts coherently.

Основания: GD-ENV11/13/15; ARCH-GAME05/22; ARCH-WORLD14–17; ARCH-SYS20; ARCH-ANOM20.

### 6.23.7. Mode definition and rule composition (ARCH-MODE07)

Alternatives: Inheritance per mode; arbitrary rules editor; isMultiplayer in Game.

**Принято:** Discriminated known mode kind sandbox or battleArena with typed validated settings and explicit supported rule composition (permissions, phases, resources, objectives, spawn/result). No generic dynamic plugin/DSL or arbitrary executable callbacks from user config; trusted owner-local functions. Mode and world independently selected subject to compatibility; exact configuration immutable for normal Game lifetime except specifically supported validated changes. Shared mechanics and one command API. Participant count and teams are semantic facts not source types. Future custom/cooperative/engineering modes reuse contracts but no required empty scaffolds. Difficulty is explicit scenario/limits, not hidden adaptive manipulation.

Основания: GD-GM01/04–07/13/14/16; ARCH-GAME04/18; ARCH-PCE02–05; GD-MVP15.

### 6.23.8. Permission resolution (ARCH-MODE08)

Alternatives: UI toggles allow build; mode permission bypasses physics/ownership.

**Принято:** Combine mode phase/rule allowlist, actor eligibility/binding, ownership/access, capability, resources, geometry and owner-specific invariants. Mode can restrict but never grant invalid operation bypass. Check at admission where useful, revalidate P2/P4/P6 at actual effect; phase revision invalidates stale prepared intent where appropriate. Return typed scope-safe rejection, no hidden target details. Separate create/edit/remove/repair/test/activate combat, damage eligibility, recovery and maintenance capabilities. Physical collision and gameplay damage permission distinct. No external authority role or network phase. Dynamic rule changes if supported are explicit logical operation with allowed scope and revision, not UI switch.

Основания: GD-GM13; ARCH-PCE04/05; ARCH-BUILD16/19; ARCH-DMG09; ARCH-GAME23.

### 6.23.9. Sandbox baseline (ARCH-MODE09)

Alternatives: Separate solo/co-op code; infinite operational power; mandatory win.

**Принято:** Continuous sandbox candidate with one or two participants and no mandatory objectives/winner. Same world/commands regardless source, configurable permitted component availability, edit/damage/anomaly/test/recovery rules. Unlimited construction acquisition in designated policy, not infinite health, power, ammo-like operational stores or unbounded simulation complexity. Normal physical/ownership/custody validation, bounded resources/workload and explicit permissions remain. No automatic freeze on editor open; no per-user global pause. Explicit termination may yield completedWithoutWinner, not implicit defeat. Local full maintenance access remains external capability decision, Game mode policy restricts operation semantics where required.

Основания: GD-GM02/05/08; GD-MVP15/16; ARCH-GAME08/13/14; ARCH-BUILD17; ARCH-ENER06.

### 6.23.10. Battle Arena baseline (ARCH-MODE10)

Alternatives: Separate physics; fixed car class; victory requires all parts destroyed.

**Принято:** Candidate 1v1 two participants on distinct semantic sides, same mechanics as Sandbox. Equal configured starting construction budgets and allowed catalog by default, world/initial equipment explicit. Build/test preparation then combat; proposed character defeat objective from GD-MVP15, not destruction of all opponent components. Construction during combat configurable, candidate disabled for baseline fairness; exact durations, permissions, initial equipment, scoring and respawn rules not approved final. No bots, ranked mode or external progression advantage. Arena may permit physical movement/testing in preparation; disable combat damage by explicit rule (not global solver pause). Accidental/environmental damage policy separate and explicit.

Основания: GD-GM03/09/11/13/14; GD-MVP15/16; ARCH-DMG09/21; ARCH-BUILD17.

### 6.23.11. Phase state machine and timing (ARCH-MODE11)

Alternatives: UI countdown drives transitions; wall-clock timeout; Game pause equals preparation.

**Принято:** Mode state distinct from Game ready/paused/faulted/disposed and external Match lifecycle. Sandbox active continuous; Arena candidate preparation/building/testing/combat/results, building/testing can be one configured phase; phase sequence typed explicit, no arbitrary graph. Logical enteredTick and optional deadlineTick, ready request only where authorized, both sides ready or deadline per configured transition. P1 apply scheduled boundary transition before evaluating actions, P9 derive transitions from post-consequence objectives; if P9 requests next phase, it is effective at next P1 except terminal result committed P9. Define inclusive interval: phase entered at boundary b, duration n ticks, eligible ticks b+1..b+n, deadline evaluated after nth tick; next P1 effective before next action. P1 must not double-advance due to both timer and ready. Ready accepted P2, transition staged P9 for next boundary. Game pause freezes logical time. No forced external reset or wall-clock callback.

Основания: GD-GM08/09; ARCH-TIME04/05; ARCH-SYS04/18; ARCH-AUTO18.

### 6.23.12. Permission matrix and phase transitions (ARCH-MODE12)

Alternatives: Phase change resets all actors/resources; already queued commands exempt.

**Принято:** Candidate preparation permits configured ready/configuration, build allows authorized creation/edit, test allows physical control and supported edits, combat allows authorized combat/control with building default off, results no gameplay mutation. Exact rule table versioned with mode definition; environment/damage rules explicit each phase. On transition revoke only invalid bindings/actions, neutralize affected held intents, invalidate prepared plans; retain existing physical entities, charge, damage and budget unless explicit mode-authorized reset plan. Phase timer deadline/ready evaluated once; no skip from UI phase. Terminal result prevents subsequent gameplay steps/commands under mode gate; Game remains ready/paused for read, checkpoint/dispose as permitted, no separate core lifecycle status. Exact public rejection shape reconcile 6.41.

Основания: GD-GM09/13; ARCH-GAME08/09/18; ARCH-PCE05/14; ARCH-SYS18.

### 6.23.13. Participant sides and ownership (ARCH-MODE13)

Alternatives: Team equals owner/driver; player index determines winner.

**Принято:** Mode reads stable participant/team/side and eligibility facts from Participants; validates cardinality and team assignment at create (Sandbox 1–2, Arena exactly 2 opposing sides baseline). No duplicated membership registry. Creator/owner/edit permission/controller separate. Shared budget only explicit account scope, no implicit sharing by team or seat. Defeated character does not destroy participant, their entire machine or resources. In-game join/leave only if explicitly supported mode transition; baseline fixed roster, no assumption about connection/disconnection/transport. External Match handles session lifecycle later 6.33/7, not game rule or authority state.

Основания: GD-GM07; GD-MVP15; ARCH-PCE02–06; ARCH-BUILD19; ARCH-DMG21.

### 6.23.14. Spawn and respawn (ARCH-MODE14)

Alternatives: Teleport into any point; death automatically refills all equipment and budgets.

**Принято:** World definition provides ordered stable spawn anchors with allowed role/side metadata, pose and clearance requirements. Mode chooses eligible candidate from current facts using explicit stable ordering or Game-owned seeded selection, validate actual geometry/clearance, no renderer query. Initial spawn through createGame transaction; subsequent authorized respawn via P9 safe owner operations or due next tick request if policy permits. No available spawn yields explicit pending/unavailable or mode failure rule, never overlap spawn. Candidate Arena no combat respawn; Sandbox configurable respawn/recovery. Recreate character only with explicit identity/condition/equipment/custody rules, preserve participant ID, no implicit restore of machines, charge or budget. Final spawn algorithm, protection grace and equipment pending.

Основания: GD-GM12; ARCH-CHAR04/21/22; ARCH-GAME05; ARCH-WORLD14/15; ARCH-DMG21.

### 6.23.15. Objectives and results (ARCH-MODE15)

Alternatives: Event order decides victory; UI derives winner; defeat equals absence of scoped entity.

**Принято:** Trusted known objective evaluator reads coherent post-P8 facts in P9; typed objective descriptor/state, eligibility, scope and progress. Candidate Arena elimination based on Damage/Character semantic defeat, not visibility or missing projection. Evaluate both sides simultaneously from same post-consequence facts, if both defeated draw; exactly one defeated other side wins. If neither and configured combat deadline expires, candidate draw (no arbitrary HP tie-break); explicit defeat vs deadline precedence: actual same-tick defeat evaluated first, both defeat draw. No winner on aborted/explicit stop unless rule defines; Game fault separate from normal result. Future delivery/performance/score/composed goals require explicit all/any/priority/tie policy, not mandatory engine now. No full destruction requirement.

Основания: GD-GM10/11/15; GD-MVP15; ARCH-SYS18; ARCH-DMG21/23; ARCH-GAME11.

### 6.23.16. Result and statistics lifecycle (ARCH-MODE16)

Alternatives: Mutable final score after publication; persist global ranking; repeat rewards on restore.

**Принято:** Canonical immutable terminal result once per match/scenario incarnation, outcome win/draw/completedWithoutWinner, logical completion tick, eligible winner/side and bounded objective facts; fault/abort distinguish where appropriate (fault core status, not invented win). Stats only meaningful bounded semantic counters driven by committed causal outcomes once, not external callback or visual effects. P9 stage result, P11 publish coherent final state/events; result-screen ownership Client. Restart creates new Game from validated initial config by external orchestrator, not reset arbitrary live stores; future round-based reset explicit owner plan. No persistent global ranking/mandatory account. Restore historical checkpoint may reproduce result in new incarnation; external reward persistence idempotency separate future contract, no implicit reward execution from replay.

Основания: GD-GM08/15/16; GD-RP12/13; ARCH-GAME13/14; ARCH-PCE18/23; ARCH-SYS18/22.

### 6.23.17. Resource model and account scope (ARCH-MODE17)

Alternatives: Budget is battery energy; infinite number means unlimited; mode directly owns item clones.

**Принято:** Resource policy tagged unlimitedConstruction or finiteConstructionBudget; future fungible material/resource accounts optional. Resource ledger owner modes/resources, independent of mode runtime implementation and Interaction custody. Abstract budget nonphysical integral safe nonnegative cost units candidate (not currency or J), account scope participant or explicitly shared side; cap/available/spent tracked with consistent single source of truth (limit and spent canonical, remaining derived). Unlimited uses explicit policy not Infinity; still validate definition/config/permission/geometry/complexity. Separate catalog existence, mode availability, individual custody, acquisition and placement. Operational energy remains Energy, physical items Interaction, no duplicated stock. No new top-level resources folder unless final review justifies.

Основания: GD-RP01/02/04/08/14; GD-MVP16; ARCH-CHAR17/18; ARCH-BUILD20; ARCH-ENER06.

### 6.23.18. Cost and budget policy (ARCH-MODE18)

Alternatives: Client supplied price; live parts count as sole spending; arbitrary fractional price.

**Принято:** Game-owned versioned cost schedule from validated definition/config/mode facts, integer nonnegative safe units, checked sum/product and explicit rounding for parameterized cost. Candidate Arena cumulative creation expenditure, no automatic refund for detach/destruction/removal; finite budget B and committed expenditure S<=B, remaining=B−S. Initial issued equipment/free map props explicit separate grant, not silently counted/spendable refund. Creating new component/link charges current resolved price once; existing item install/transfer no new creation charge, other operation costs explicit. Reconfigure candidate positive difference max(0,c_new−c_old) using current canonical configs and same schedule, no negative credit baseline; repeated resize may pay again, deliberate conservative policy pending balance review. Blueprint import same current cost and full batch validation. Repair costs explicit, no live market/currency. Do not mix cumulative budget with active-assembly cap; alternative reusable cap/refund policy requires explicit design review.

Основания: GD-RP05/07/14; ARCH-BUILD06/18/20; GD-MVP16.

### 6.23.19. Reservation and operation atomicity (ARCH-MODE19)

Alternatives: Subtract on preview; asynchronous resource race; native transaction guaranteed.

**Принято:** P2 FIFO resolve fresh authorized operation, exact candidate geometry/config, cost and resource account; prepare plan and reserve locally only within protected operation; expected invalid rejection leaves budget, custody and world unchanged. Commit debit once alongside successful coherent domain operation, using causal key/operation identity, update account revision before next command. No persistent preview/selection reservation. Atomic batch all-or-reject expected validation; check aggregate cost/overlap, no independent partial success. If unexpected native partial mutation cannot be compensated, Game faults, not true transactional guarantee or fabricated refund. P4–P7 resource reservations for operational actions where supported separate from P2 construction, one reservation per causal effect and settle actual defined amount before boundary. No cross-tick reservation baseline; long process requires explicit continuation. Same account debits coordinated across phases, no overbooking.

Основания: GD-RP05; ARCH-BUILD18/19/20; ARCH-PCE12/15; ARCH-CO10; ARCH-DMG07.

### 6.23.20. Acquisition, custody, dismantle and recycling (ARCH-MODE20)

Alternatives: Pick up clones; dismantle grants full budget and preserves item; repair restores charge.

**Принято:** Distinguish acquire existing item (custody transfer), create new (budget/material debit), install existing (same ID/state), detach/demount (same item), remove/destroy (explicit lifecycle/cost outcome), recycle (consume item, explicit recovery yield) and refund (separate mode policy). MVP candidate no recycling or budget refunds in Arena; reusable physical items allowed under permissions, no duplicate material credit. Damage/charge/config/memory follow semantic identity; no automatic health or energy reset on install/repair. Future material production/recycling requires input-output conservation, bounded recipe/process state and resource/energy reservation, no simultaneous retained item/full returned value. World resource source depletion and ownership explicit, no inventory clone or silent replenishment. No mandatory industrial chain.

Основания: GD-RP03–07; ARCH-CHAR17–19; ARCH-BUILD20; ARCH-DMG22; ARCH-ENER21.

### 6.23.21. Progression and external persistence (ARCH-MODE21)

Alternatives: Global account required; imported unlock grants Arena advantage.

**Принято:** MVP no mandatory progression/technology tree/grind, catalog availability by mode. External descriptions/library/achievements distinct from canonical Game resource state; Game accepts validated initial semantic data only under mode permission, never trusts external unlock as authority for competitive advantage. Future local progression and rewards use explicit mode result and idempotent application policy, no external storage/registration/backend in Game. No global currency or trade service. Game checkpoint preserves current mode resources, not full external profile; Blueprint is description, cannot carry live budget or ownership. 6.24/25/32 refine formats and storage.

Основания: GD-RP08–13; GD-MVP16/17; ARCH-GAME17/23; ARCH-CO18.

### 6.23.22. Tick integration and environmental consequences (ARCH-MODE22)

Alternatives: Mode evaluates result before damage; budget refresh after each phase.

**Принято:** P1 effective phase/timer transitions; P2 fresh permission and resource operations, authorized configuration; P3 current environment/zone/target observations; P4 demands including operational resources; P5 reserves/grants; P6 common simulation and physical fields; P7 settlement/damage/load evidence; P8 required topology/control/condition cleanup; P9 objectives, out-of-bounds, spawn and next phase/terminal decision; P10/11 validate and publish coherent state. Boundary defeat evidence included before simultaneous outcome evaluation; out-of-bounds candidate uses P9 semantic outcome, required structural removal uses same safe coordinator. Any new effects scheduled explicitly next tick, no repeated settlement or damage. No budget refill on phase change or respawn unless explicit authorized grant; no phase-specific physics bypass.

Основания: ARCH-SYS04–22; ARCH-ANOM22; ARCH-DMG23; ARCH-ENER22.

### 6.23.23. Checkpoint and limited state (ARCH-MODE23)

Alternatives: Restore initial map then infer resources; hidden opponent budget exposed; result derived from UI.

**Принято:** Full continuation includes world definition/config compatibility, mutable environment/source/zone facts, mode definition/revision, phase entry/deadline/ready/pending transition, objectives/result/stats/respawn state, budget accounts/spent/revision and needed operational resource continuation, participant and owner facts, RNG if used. Derived indexes rebuilt, no transient P2/P5 reservation at coherent boundary baseline. Full restore maintenance capability distinct from mode-authorized recovery; policy restricts gameplay undo, no claim in-process security boundary. Limited projection exposes authorized world/map facts, phase/timer/result and own/shared permitted budget; hidden opponent inventory, resource/zone or objectives not reconstructed from absence. Unknown result/availability distinct from defeat/zero. No network session/clock or renderer data.

Основания: ARCH-GAME13–16; ARCH-CO17; ARCH-SYS22; ARCH-ANOM21; GD-RP13.

### 6.23.24. File organization and dependencies (ARCH-MODE24)

Alternatives: Resources depend on mode runtime and vice versa; Environment imports all domains.

**Принято:** Environment world/terrain/objects/conditions/zones/boundaries/spawns, Modes definition/rules/lifecycle/objectives/results/sandbox/battleArena/resources. Resources is explicit isolated submodule with own account/cost/plan leaf contracts, consumes validated policy and facts, not mode implementation; mode runtime consumes resource read facts, no reciprocal runtime import. Composition calls owner operations; Environment does not import Anomalies runtime, Modes does not own Physics/Construction/Damage mutation. No generic rules engine or source-specific Match code, no future empty scaffolds. Preserve top-level tree from 6.10 and Blind owner-local naming. Abstract DAG below, actual file closure 6.41.

Основания: ARCH-MD14/18; ARCH-GAME19/20; ARCH-SYS23; ARCH-ANOM22.

### 6.23.25. Verification and feasibility (ARCH-MODE25)

Alternatives: Treat candidate phases/costs as approved balance; infer tests from documentation.

**Принято:** Preserve GD-MVP14–16 and actual candidate catalog; verify independent worlds and shared mechanics, geometry/boundary/spawn, permission and phase off-by-one, simultaneous defeat/time limit, budget/cost overflow/atomic contention, item state preservation, no refund duplication, scope/restore and terminal results. Stage 8/9/11/13 physical/map/workload evidence, 6.39/41/42 architecture verification. Candidate cumulative budget/no refund, phase timing, combat build restriction, no respawn and defeat/draw policies require design/balance review; exact values/map/repair costs and rules open. No implementation/tests/dependency changes, no Blind changes. Next 6.24 Blueprint Architecture.

Основания: GD-MVP14–18; ARCH-PR17/18.

## 4. Projected file organization

```text
game/src/
├── environment/
│   ├── world/
│   │   ├── worldDefinition.types.ts
│   │   ├── validateWorldDefinition.ts
│   │   └── prepareEnvironment.ts
│   ├── terrain/
│   │   ├── terrain.types.ts
│   │   └── prepareTerrainGeometry.ts
│   ├── objects/
│   │   ├── environmentObject.types.ts
│   │   └── prepareEnvironmentObjects.ts
│   ├── conditions/
│   │   ├── environmentCondition.types.ts
│   │   └── resolveBaseConditions.ts
│   ├── zones/
│   │   ├── environmentZone.types.ts
│   │   └── resolveEnvironmentZones.ts
│   ├── boundaries/
│   │   ├── worldBoundary.types.ts
│   │   ├── validateWorldPlacement.ts
│   │   └── evaluateWorldBounds.ts
│   ├── spawns/
│   │   ├── spawnAnchor.types.ts
│   │   └── findSpawnCandidates.ts
│   └── index.ts
└── modes/
    ├── definition/
    │   ├── modeDefinition.types.ts
    │   └── validateModeConfig.ts
    ├── rules/
    │   ├── modePermission.types.ts
    │   ├── resolveModePermission.ts
    │   └── resolveComponentAvailability.ts
    ├── lifecycle/
    │   ├── modeState.types.ts
    │   ├── prepareModeState.ts
    │   ├── resolvePhaseTransition.ts
    │   └── prepareSpawn.ts
    ├── objectives/
    │   ├── objective.types.ts
    │   └── evaluateObjectives.ts
    ├── results/
    │   ├── matchResult.types.ts
    │   ├── resolveMatchResult.ts
    │   └── collectMatchStatistics.ts
    ├── sandbox/
    │   └── sandboxMode.ts
    ├── battleArena/
    │   └── battleArenaMode.ts
    ├── resources/
    │   ├── account/
    │   │   ├── resourceAccount.types.ts
    │   │   └── resourceAccountRegistry.ts
    │   ├── cost/
    │   │   ├── resourceCost.types.ts
    │   │   └── resolveOperationCost.ts
    │   ├── operations/
    │   │   ├── resourcePlan.types.ts
    │   │   ├── prepareResourcePlan.ts
    │   │   ├── reserveResources.ts
    │   │   └── settleResources.ts
    │   ├── diagnostics/
    │   │   └── getResourceAvailability.ts
    │   └── index.ts
    └── index.ts
```

44 candidate TS paths (17 Environment, 27 Modes including 10 resources). Resource submodule under modes preserves the 6.10 top-level tree and isolates ledger from phase implementation. No new top-level resources directory, generic rules runtime, weather, procedural terrain, production, progression or future mode scaffolds. Concrete authored facility content location and data format in 6.41/9/implementation. Static geometry preparation is semantic descriptor preparation, actual allocation belongs World/Physics. Mode prepareSpawn selects authorized plan; World/Character own creation.

| Importer | Allowed providers (abstract) |
| --- | --- |
| Environment index | world preparation, conditions/zones, bounds/spawn operations |
| environment world preparation | geometry, condition, zone, spawn and object operations; lower leaves |
| environment operations | environment leaves, lower neutral contracts/technical query ports |
| Modes index | mode configuration/composition, lifecycle/rules/objectives/results, resources narrow API |
| mode composition | known sandbox/arena definitions, rule and lifecycle contracts |
| lifecycle/objectives/results/rules | owner-local leaves and supplied read facts; explicit orchestration, no mutual runtime cycles |
| resources index | cost, account, reservation/settlement, read diagnostics |
| resource operations | account/cost operations and resource leaves |
| resource cost/account | resource leaves, lower definition/identity contracts |
| contract leaves | lower owner contracts and neutral values |

```mermaid
flowchart TD
 EI[Environment index] --> W[World preparation]
 EI --> E[Environment operations]
 W --> E
 W --> EL[Environment leaves]
 E --> EL
 MI[Modes index] --> C[Mode composition]
 MI --> R[Rules / lifecycle / objectives / results]
 MI --> RI[Resources index]
 C --> R
 C --> ML[Mode leaves]
 R --> ML
 R --> RL[Resource leaves]
 RI --> O[Resource operations]
 O --> A[Account / cost]
 O --> RL
 A --> RL
 EL --> L[Lower owner contracts / Engine]
 ML --> L
 RL --> L
```

Abstract grouping, no broad sibling runtime permission. Mode rules consume resource read facts, resource policy/plan contracts are leaves, no Resources -> Mode runtime. Environment and Modes receive narrow owner facts via Game composition, no reverse dependency to Anomalies/Construction/Damage/Physics implementation. No global service locator or direct Client mutation. Actual combined file/type graph 6.41.

## 5. World description and lifecycle

Illustrative candidates, not final TS:
```ts
interface iWorldDefinitionRef {
  readonly id: tWorldDefinitionId;
  readonly revision: number;
}
interface iSpawnAnchor {
  readonly key: string;
  readonly pose: iRigidTransform;
  // Eligible side/role and clearance constraints explicit.
}
type tModeKind = 'sandbox' | 'battleArena';
```

Immutable world description contains exact catalog references, authoritative static geometry descriptors, named region/zone/spawn keys, base conditions and initial object/source facts. Scenario composition validates all references, bounded geometry, spawn compatibility, participant cardinality and mode policy before creating independent live instances. Runtime source/zone state and entity identity are not the authored descriptor. Restore from checkpoint, not regenerate initial defaults. Client assets and camera never collision authority.

MVP facility candidate floor/support surfaces, obstacles, build/test space, two eligible Arena spawn anchors and local gravity test region; no final size/layout or style selected. Destructible props use normal capabilities and Damage; fixed terrain can be nonaddressable, shape roles mapped explicitly. No world-wide physical destruction. Base gravity and ambient facts Environment, effective gravity Anomalies, actual solver settings Physics. Spatial/zone queries bounded and fresh, no visual LOD determines physical existence. Optional atmospheric/water/weather/procedural content only when specified later. Bounds distinguish build permission, physical containment and gameplay out-of-bounds; candidate explicit mode outcome/recovery instead of automatic teleport/delete.

## 6. Mode state and permission matrix

Sandbox continuous; Arena proposed phased candidate. Mode config and state separate, Game ready/paused/faulted/disposed separate, external Match/session separate. Same source-independent participant commands.

| Phase (candidate) | Build/edit | Physical control | Combat | Transition |
| --- | --- | --- | --- | --- |
| Sandbox active | Configured | Configured | Configured | Explicit permitted completion, no mandatory winner |
| Arena preparation | No unless configured | As configured | Disabled | Ready/deadline |
| Arena building | Yes, budget | As configured | Disabled | Ready/deadline |
| Arena testing | Configured | Yes | Disabled | Ready/deadline |
| Arena combat | Default no | Yes | Yes | Objective/deadline |
| Arena results | No gameplay mutation | No | No | External new Game / dispose |

All entries still require participant permission, actual capability, state, resource and geometry checks. Combat disabled does not necessarily mean physical collisions/environmental damage disabled; mode specifies separate damage permission. Candidate building+testing may be combined; exact phase durations and phase catalog unapproved. No automatic phase refill, repair or reset. Invalidation only affected bindings/queued requests; revalidate after transition. Results read/checkpoint allowed under existing maintenance policy; subsequent gameplay step/command rejected under terminal mode gate, not new Core lifecycle. No external session connectivity condition in Game.

Logical timing example: phase starts boundary 100, duration 3 ticks, legal action ticks 101/102/103, evaluate deadline after tick 103; effective next phase before commands in tick 104. P2 ready intent, P9 stage transition, P1 applies once. Pause freezes ticks. P9 terminal result committed same tick; no next phase race from both ready and deadline. Candidate rules, not final Arena duration.

Spawn initial validates pose/clearance and permitted role/side; choose stable ordered eligible anchor (seeded alternative only if explicit), no overlap fallback. No available spawn explicit pending/rejection. Candidate no combat respawn Arena; Sandbox mode-authorized respawn/recovery. Preserve participant identity, explicit new/surviving character and equipment policy, no machine/budget/charge reset.

## 7. Objectives and terminal result

```mermaid
flowchart TD
 A[P8 coherent damage and destruction] --> B[P9 boundary and defeat facts]
 B --> C[Evaluate both sides from same facts]
 C --> D{Both defeated?}
 D -->|yes| X[Draw]
 D -->|no| E{One defeated?}
 E -->|yes| W[Other side wins]
 E -->|no| F{Combat deadline reached?}
 F -->|yes| X
 F -->|no| G[Continue]
 X --> H[P11 terminal result publication]
 W --> H
```

Candidate Arena policy: actual semantic character defeat, not missing entity in participant view. Both defeated same committed tick → draw; exactly one → other wins; if neither and deadline expires → draw. Defeat evaluated before deadline at same tick; no arbitrary iteration, health-score tie-break or full assembly destruction. Out-of-bounds character defeat only under authored rule, evaluate before objective. No winner from Game fault. Sandbox can end without winner. Candidate result union includes winner/side, draw or completedWithoutWinner, completionTick and bounded objective facts. Immutable terminal result, bounded stats count committed causal outcomes once, no global ranking or external reward action from callback. Restart new Game with validated configuration; future round reset distinct explicit plan. Restoring historical state not a gameplay victory/rewind tool.

## 8. Resource accounts, costs and integrity

| Data | Owner |
| --- | --- |
| Definition cost inputs and availability profile | Definitions / authored mode config |
| Allowed acquisition/repair/recovery policy | Modes |
| Abstract budget and supported fungible accounts | Modes/resources |
| Individual item identity/location/condition | World / Interaction / Damage |
| Charge and operational power | Energy |
| Installed part/connection topology | Construction |
| Environment source availability | Environment, coordinated with resource owner |

Illustrative candidates:
```ts
type tConstructionResourcePolicy =
  | { readonly kind: 'unlimitedConstruction' }
  | { readonly kind: 'finiteConstructionBudget'; readonly limit: number };
interface iConstructionBudgetAccount {
  readonly accountId: tResourceAccountId;
  readonly limit: number;
  readonly spent: number;
  readonly revision: number;
}
```
Account scope explicit participant/shared side; limit/spent canonical, available derived limit−spent, finite safe integer cost units, not joules or currency. Unlimited explicit tag, not Infinity. Exact numeric range and rounding rule required; candidate integer schedule and checked aggregate operations. Versioned cost resolver validates exact definition/config and current mode. Caller price advisory only. Resource budget doesn't bypass placement/permission/capability or performance constraints; operational power remains separately bounded.

Candidate Arena cumulative expenditure, no automatic refund. Example starting 100 units, two new parts 30 and 45, spent 75, remaining 25. Removing one part or dismantling keeps remaining 25. Reinstall existing intact item retains ID/state and does not charge new creation cost; explicit other operation cost can apply. Creating another 30-unit item rejected. Authorized resize/reconfigure candidate charge positive difference in resolved cost, no negative refund; 30→45 charges 15, 45→30 credits 0, repeated growth can charge again. This is a conservative budget rule, not approved balance or live assembly cost cap. Reusable cap/partial refund alternative would need explicit policy and exploit tests; cannot mix both silently. Initial issued props/equipment are explicit grants, no resale/refund credit by default.

| Operation | Baseline effect |
| --- | --- |
| Preview | Read-only estimated cost, no reservation/debit |
| Create | New semantic instance, exact cost once |
| Acquire existing / install / detach | Custody/placement changes, same identity/condition |
| Transfer | Explicit permissions; no budget refund by ownership change |
| Reconfigure | Validated config, explicit operation/positive cost difference candidate |
| Repair | Authorized condition change, cost policy separate, no charge refill |
| Destroy/remove | Explicit lifecycle, no automatic Arena refund |
| Recycle | Future consumes instance for explicit materials, not retained clone |
| Blueprint recreate | New validated batch, current actual cost, no inherited resources |

P2 operation pipeline: fresh FIFO facts → permission and bounded geometry/config → exact cost/account preflight → local reservation (only protected operation) → owner-coordinated coherent mutation → debit once and revision update → next command. Expected rejection before mutation leaves account/custody/world unchanged. No promise of native transaction; unexpected partial failure faults Game. Example account 50 units, two commands cost 40 each, first successful P2 leaves 10, second revalidated rejects; no overbooking. Declared atomic Blueprint/duplicate batch preflights aggregate costs and geometry, all-or-reject expected validation. P4–P7 operational resource reservation separately scoped by causal operation, same account cannot double spend. No open reservations at committed boundary baseline. No material production, recycling or tech progression required now. Full checkpoint captures live accounts, external storage and library separate. No progression advantage from imported profile.

## 9. Integration and continuation

| Phase | Environment / Modes / Resources |
| --- | --- |
| P1 | Effective scheduled phase/timer boundary |
| P2 | Permissions, authorized config/build/custody and coherent cost debit |
| P3 | Current world/zone/spawn/target facts |
| P4/P5 | Operational demands/reservations/grants as supported |
| P6 | Shared physical simulation and environmental effects |
| P7 | Resource/energy settlement and damage evidence |
| P8 | Required destruction/invalid binding/graph cleanup |
| P9 | Bounds, objectives, simultaneous outcome, spawn/phase/result plans |
| P10/P11 | Validate coherent state and publish |

Full checkpoint: exact compatible world/mode config, live environment facts, phase timing/revision/ready/pending transition, objective/result/stat state, spawn/respawn continuation, canonical account/spent/revision, participants and relevant physical/energy/condition/command state, RNG if used. Derived query caches rebuilt. No transient grants or preview reservations. Limited scope provides permitted phase/time/results/own or shared authorized budget and world facts, not hidden opponent inventory/resources or unseen zone inferred from missing data. No external network session, UI, local-storage or wall clock. Game state restore and mode-specific recovery distinct; maintenance capability not an in-process security sandbox.

## 10. Verification gates

| Planned test | Expected result |
| --- | --- |
| Same world definition, two instances | Independent mutable state/resources |
| Invalid catalog/geometry/spawn compatibility | Reject before live allocation or verified cleanup |
| Map bounds / partial geometry / out-of-bounds | Defined containment and mode consequences |
| Field placement / base gravity | No duplicate field solver or gravity |
| Solo vs two-participant Sandbox | Same mechanics, no technical source role |
| Arena cardinality/sides/permission matrix | Exact semantic validation |
| Ready/deadline / phase edge / pause | No off-by-one or duplicate transition |
| Simultaneous defeat / same tick deadline | Explicit draw/winner policy |
| Terminal result / restart | No repeated actions/results or hidden reset |
| Blocked spawn / respawn | No overlap, no free resource restoration |
| Unlimited vs finite policy | No Infinity or bypass of physical limits |
| Cost overflow/config change | Valid safe accounting, no caller price authority |
| Two competing commands / atomic batch | No overspend, expected failure unchanged |
| Demount/reinstall/transfer/repair/remove | Preserve identity/state, no duplicate refund/charge |
| Operational reservation + build | No double spend across phases |
| Restore next step / limited projection | Required continuation, no fabricated budget/defeat |
| W1/W2/W3 facility and repeated changes | Measured performance/cleanup |
| Static graph / headless closure | No renderer, network, mode-resource cycle |

Planned only. Candidate cost policy, rules and exact map content remain open; real geometry/spawn/physical/field checks 8/9/11/13. 6.24 Blueprint uses cost and permission contracts; 6.25–27 state/scope; 6.30/33/35 Presentation/Match/App; 6.39/41/42 review. No runtime tests.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-MODER01 | World description shares mutable state across instances | Critical | 6.25/11 |
| ARCH-MODER02 | Render geometry/LOD used as physical authority | Critical | 6.30/11 |
| ARCH-MODER03 | Invalid environment geometry or spawn candidate | Critical | 8/11 |
| ARCH-MODER04 | Boundary policy silently deletes or teleports entities | Critical | 11 |
| ARCH-MODER05 | Environment duplicates anomaly/base gravity | Critical | 6.22/11 |
| ARCH-MODER06 | Mode-specific runtime duplicates common mechanics | Critical | 6.41/12 |
| ARCH-MODER07 | Mode or UI permission bypasses owner validation | Critical | 11 |
| ARCH-MODER08 | Participant/team/control ownership conflated | Critical | 11 |
| ARCH-MODER09 | Phase deadline off-by-one or duplicate transition | Critical | 11 |
| ARCH-MODER10 | Core lifecycle and mode/external session conflated | Critical | 6.33/41 |
| ARCH-MODER11 | Simultaneous defeat resolved by iteration order | Critical | 11 |
| ARCH-MODER12 | Limited absent character interpreted as defeat | Critical | 6.27/11 |
| ARCH-MODER13 | Respawn/restart restores unauthorized resources | Critical | 11 |
| ARCH-MODER14 | Budget and operational energy/custody conflated | Critical | 6.19/11 |
| ARCH-MODER15 | Cost integer overflow or caller price accepted | Critical | 11 |
| ARCH-MODER16 | Concurrent/aggregate operations overspend account | Critical | 11 |
| ARCH-MODER17 | Failed mutation debits resources or publishes partial success | Critical | 11 |
| ARCH-MODER18 | Dismantle/transfer/refund clones value or state | Critical | 11 |
| ARCH-MODER19 | Imported progression or blueprint bypasses budget | Critical | 6.24/11 |
| ARCH-MODER20 | Restore omits phase/result/account continuation | Critical | 6.25/26 |
| ARCH-MODER21 | Hidden opponent resource or world information exposed | Critical | 6.27/7 |
| ARCH-MODER22 | Cumulative budget policy harms gameplay/reuse | High | 11/6.42 |
| ARCH-MODER23 | Phase/respawn/timeout and repair policy unbalanced | High | 11/6.42 |
| ARCH-MODER24 | Map or economy scope expands beyond MVP | High | 6.42 |
| ARCH-MODER25 | Cross-owner dependency cycles / duplicated account | High | 6.41/12 |
| ARCH-MODER26 | World queries or stats exceed workload budget | High | 13 |
| ARCH-MODER27 | Candidate scenario and analytical accounting treated as implementation proof | High | 9/11 |

27 records, 21 critical and 6 high, all open; overlaps prior design risks possible.

## 12. Result

25 decisions ARCH-MODE01–25. Independent choices: typed world description/instance separation, environment owner boundaries, existing modes/resources isolated ledger submodule, continuous Sandbox and phased Arena candidate, tick boundary timing, simultaneous defeat/draw policy, cumulative construction expenditure/no automatic refund, cost/reservation/settlement semantics, explicit custody vs creation, no competitive progression advantage. Specific rule candidates require review (phase durations, building during combat, respawn, out-of-bounds, repair, refunds, initial budget/equipment and map geometry). GD-MVP06 gravity generator remains candidate; no substitution by environmental fixture. No source/config/dependencies/install/tests or Blind changes. Next: 6.24 Blueprint Architecture.
