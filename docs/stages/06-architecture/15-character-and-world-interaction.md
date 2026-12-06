# 6.15 — Character & World Interaction

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 1/10.
**Дата:** 2026-12-06.
**Статус:** проектные контракты; backend персонажа, численные параметры и расширенный объём MVP не утверждены.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Character](../02-game-design/02-character.md), [World Interaction](../02-game-design/03-world-interaction.md), [Physics](../02-game-design/06-physics-system.md), [Machines](../02-game-design/07-machines-and-transport.md), [MVP](../02-game-design/17-mvp.md), [Input & Camera](../04-ui-ux/05-input-and-camera.md), [Physics Tech](../05-tech-stack/06-physics-engine.md), [Physics Architecture](08-physics-architecture.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Participants/Commands/Events](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define headless semantic character, movement, support, physical response, equipment, action targeting, manipulation, items/storage, tool reuse and machine control transitions. Preserve GDD hybrid directions without expanding MVP. No final numerical balancing, SDK implementation, camera/UI, network model or runtime tests.

## 2. Source evidence & alternatives

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [Blind game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Game owns character, commands, available state and gameplay rules | Semantic owner architecture, no input/camera/transport |
| GD-C01–06 | Hybrid operator, character, attributes, movement, equipment, customization | Composition of state and capabilities, no mandatory RPG or ragdoll |
| GD-I01–06 | Hybrid direct/tool/contextual actions, manipulation, tools, devices, item forms and storage | Shared owner operations, explicit custody and physical sessions |
| TS-PE17 / ARCH-PHY21 | Dynamic and kinematic controller candidates unresolved | Evaluate both, prioritize dynamic candidate investigation |
| UX-IC01/04/05/08/16 | Input actions, gameplay aim separate from camera | Game validates semantic actor/aim/target |
| GD-MVP03/04 | Basic controllable character and basic interactions, exact action set open | Minimum contracts, optional expansion not mandated |

Blind provides target architecture, not a ready RP controller/inventory implementation. Alternatives: camera-driven movement, unrestricted dynamic actor, universal character class, explicit hybrid state and capability-based interaction. Selected last. Dynamic vs kinematic technical backend remains a verification gate, not selected by analogy.

## 3. Invariants

Participant identity independent of character. Character pose derived from authoritative technical state or explicit semantic attachment. Camera and input device absent from Game. Physical manipulation retains meaningful mass and collisions. A stateful item has exactly one canonical custody location, state persists through valid transitions. Tool and machine share supported domain operations, no free energy/creation/repair. Control binding revision and runtime incarnation validated. All mutations in explicit safe phases. No hidden or invented scope data.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-CHAR01 | Character & Interaction Boundaries |
| ARCH-CHAR02 | Entity & Character Definition |
| ARCH-CHAR03 | Orthogonal Character State |
| ARCH-CHAR04 | Controller Strategy & Feasibility |
| ARCH-CHAR05 | Semantic Motion & Aim |
| ARCH-CHAR06 | Support & Gravity Frames |
| ARCH-CHAR07 | Controlled Locomotion |
| ARCH-CHAR08 | Moving Platforms |
| ARCH-CHAR09 | Jump & Physical Response |
| ARCH-CHAR10 | Attributes & Condition |
| ARCH-CHAR11 | Equipment & Capability Reuse |
| ARCH-CHAR12 | Interaction Capability Model |
| ARCH-CHAR13 | Target Resolution & Reach |
| ARCH-CHAR14 | Physical Manipulation Session |
| ARCH-CHAR15 | Manipulation Forces & Multiple Actors |
| ARCH-CHAR16 | Editor vs Physical Interaction |
| ARCH-CHAR17 | Item Identity & Location |
| ARCH-CHAR18 | Inventory, Storage & Mass |
| ARCH-CHAR19 | Item Transfer & Conflicts |
| ARCH-CHAR20 | Tool Activation & Functional Operations |
| ARCH-CHAR21 | Seat & Vehicle Control |
| ARCH-CHAR22 | Spawn, Despawn & Recovery |
| ARCH-CHAR23 | Tick Integration & Fault Boundaries |
| ARCH-CHAR24 | State, Projections & Recovery |
| ARCH-CHAR25 | Module Layout & Dependencies |
| ARCH-CHAR26 | Verification & MVP Handoff |

### 6.15.1. Character & Interaction Boundaries (ARCH-CHAR01)

Alternatives: Character class owns all gameplay; camera controller is character; duplicate manual/device rules.

**Принято:** character/ owns character identity association, body policy, locomotion, condition and equipment eligibility. interaction/ owns semantic action resolution, targeting, manipulation sessions, item location/storage and tool activation orchestration. World owns entity registry and physical mappings, Participants control bindings, Damage damage rules, Energy budgets, Construction edits, Machines actuators and Modes permissions. Owner operations reused across manual/tool/automation contexts, no camera/input/platform/network APIs. Blind gives boundaries, not implemented RP character controller.

Основания: GD-C01–06; GD-I01–06; ARCH-GAME01/20; ARCH-SYS19; Blind game-flow.

Проверка: 6.16–23/41 ownership graph..

### 6.15.2. Entity & Character Definition (ARCH-CHAR02)

Alternatives: Participant equals character; character is ECS handle; duplicate base character classes.

**Принято:** Character is world entity kind character, stable tEntityId, associated with known participant by explicit semantic association; roster persists independently. Character definition describes base body geometry/mass, movement limits, allowed equipment slots and required capabilities, owner-local character/definition contracts referencing immutable catalog identity convention. Runtime state references exact revision and current instance config. No class per loadout or role; no appearance-driven hitbox/stat change. Actual base body shape and numeric parameters candidates, no final humanoid dimensions.

Основания: GD-C01/02/06; ARCH-WORLD02/03/07; ARCH-DEF02/03; ARCH-PCE01–03.

Проверка: 6.23/25/30 definitions, spawn and identity tests..

### 6.15.3. Orthogonal Character State (ARCH-CHAR03)

Alternatives: One combinatorial FSM for locomotion/equipment/control/health; all ragdoll conditions mandatory.

**Принято:** Separate physical control state (controlled, impaired/dynamic response, recovering; optional ragdoll extension), support state (supported/unsupported, optional specialized movement), occupancy/control attachment (free/seated as candidate), and condition/liveness. Avoid invalid combinations through explicit transition guards, not independent unconstrained booleans. Game mode/participant binding distinct. State changes drive actual eligibility and physics behavior. MVP basic control plus meaningful physical interactions; full active ragdoll, swimming/climbing/parkour not required by GD-MVP03. Exact impact thresholds/animation policy deferred.

Основания: GD-C02/03/04; GD-MVP03; ARCH-GAME08; ARCH-PCE05.

Проверка: 6.21/23/30 transition tests..

### 6.15.4. Controller Strategy & Feasibility (ARCH-CHAR04)

Alternatives: Select untested Rapier KCC as final; visual camera collision; full ragdoll mandatory.

**Принято:** Preserve TS-PE17 / ARCH-PHY21 unresolved backend selection. Architecture candidate A: upright constrained dynamic capsule with bounded velocity/force controller, physically responsive support and impulses. Candidate B: position-driven kinematic capsule with verified movement/ground query and explicit interaction/impact transition policy, including KinematicCharacterController if suitable. Prefer evaluate A first for moving constructions and arbitrary gravity, compare B responsiveness/stability; no final winner until tests. Both behind narrow Game-owned locomotion operations using neutral Engine primitives, no SDK types or mandatory generic controller layer. No promise equivalent physical reaction or arbitrary-up support. Capsule shape baseline candidate.

Основания: TS-PE17/19; ARCH-PHY21; GD-C02/04; GD-P14.

Проверка: 8/11 comparative tests on actual selected Rapier..

### 6.15.5. Semantic Motion & Aim (ARCH-CHAR05)

Alternatives: Move by camera object; trust arbitrary aim origin; raw key state; unrestricted teleport.

**Принято:** Held movement intent finite normalized local planar axes (or explicit gravity-relative direction contract), aim semantic direction with validation and explicit turn policy; jump discrete baseline, run/crouch only if approved scope, no physical input events. Game derives world movement basis from validated character orientation/aim and effective up; normalize/clamp input magnitude per documented rule to avoid diagonal boost. View direction not visual camera transform; use world-space unit aim, controlled actor/tool origin computed by Game. Free build camera does not grant remote reach. Aim ray chosen by owner action; no arbitrary camera FOV or renderer hitbox.

Основания: UX-IC01/04/05/16; GD-C04; ARCH-MATH03/05/06; ARCH-PCE14.

Проверка: 6.16/21/29/30 diagonal, aim and camera independence..

### 6.15.6. Support & Gravity Frames (ARCH-CHAR06)

Alternatives: Global Y-up grounding only; assume every hit is ground; divide by zero gravity.

**Принято:** World convention RH +Y up, but locomotion uses effective local up opposite nonzero effective gravity where rule permits. Separate frame generation from gravity force accounting. Stable fallback last valid orientation / configured mode frame in near-zero g, never normalize zero; zero-g behavior explicit unsupported/limited until defined, not invent ground. Support candidate from technical shape/ray/contact evidence, slope normal relative to local up, proximity and relative motion, exclude self/ineligible sensors. Ground snap/step climbing and hysteresis candidates with explicit tolerances; no final numeric slopes. Grounding recomputed on structural change, do not trust stale cached body.

Основания: GD-C04; GD-A05; ARCH-MATH03/06/11; ARCH-PHY15/20/21.

Проверка: 6.22/11 arbitrary gravity, zero g, slopes and invalid support..

### 6.15.7. Controlled Locomotion (ARCH-CHAR07)

Alternatives: Set body velocity every tick ignoring collisions; infinite acceleration; per-frame movement.

**Принято:** Character owns desired relative velocity, acceleration/braking, air control and allowed movement constraints; solver owns actual body pose/velocity. Dynamic candidate applies bounded corrective force/impulse relative to support, not overwrite all physical momentum each tick. Kinematic candidate solves bounded displacement through technical shape casts and explicitly modeled dynamic interactions; do not claim physical equivalence. Movement requests P3/P4; physical actuation P6 per substep under dt/N, no duplicate impulses or base gravity. Game attributes/equipment and mode constrain request, no FPS dependence. Keep physical and cosmetic animations separate.

Основания: GD-C02/04; ARCH-PHY09/10/21; ARCH-SYS10/14/15.

Проверка: 8/11 acceleration, wall, air and impulse response..

### 6.15.8. Moving Platforms (ARCH-CHAR08)

Alternatives: Parent character to visual mesh; add support velocity twice; use body origin as COM.

**Принято:** Support records identify semantic support entity and contact/local anchor where needed, runtime body mapping re-resolved at safe boundary. For rigid support point p, vSupport=vCOM+omega cross (p-cCOM); relative movement uses vCharacter-vSupport. Dynamic solver interaction may already transfer motion; controller corrects relative target without adding platform velocity again. Kinematic candidate explicitly accounts support transform delta or velocity once, avoid double carry. On loss/jump preserve inherited physical motion according to chosen model; split/merge re-resolve by semantic support and local anchor, invalidate if no longer valid. Rotating platform, elevators and moving vehicles are required feasibility cases, not guaranteed.

Основания: GD-C04 §6.2; ARCH-MATH13; ARCH-PHY18/21; ARCH-WORLD11.

Проверка: 6.17/18/11 moving/rotating platform tests..

### 6.15.9. Jump & Physical Response (ARCH-CHAR09)

Alternatives: Jump each substep while held; immediate ground jump from stale contact; impacts purely visual.

**Принято:** Jump is single discrete attempt in FIFO P2, validates actor/binding and fresh available support; successful preparation creates bounded one-shot action request for intended P6 substep, not jump once per substep. Revalidate physical prerequisites at application if later FIFO/phase changes support/eligibility; stage terminal outcome only after actual accepted effect or documented initiation, no false applied label. Normal invalidation returns command rejected; define reservations so no cost lost. Actual jump direction based on valid local up and inherited motion policy. Impacts from solver observations P7, condition transitions and controlled-to-dynamic body policy at safe P8/P1; no mid-solver mutation. Recovery requires permitted pose/clearance and conditions. Thresholds, cooldowns and coyote time not selected.

Основания: GD-C02/04; ARCH-PCE13/15/16; ARCH-SYS07/08/15/17.

Проверка: 6.21/11 one-shot, support loss, impact/recovery tests..

### 6.15.10. Attributes & Condition (ARCH-CHAR10)

Alternatives: Universal stat modifier engine; all GDD candidate resources required; duplicate health.

**Принято:** Character owns canonical condition and movement parameters, Damage owns damage evaluation and invokes narrow Character condition operation; one writer per field. Health/physical impairment needed as mode/combat requires; stamina, stability, personal energy and shield only if gameplay scope requires them (GD-C03 candidates). Energy-owned storage for powered devices, no duplicate charge in character. Effective mass, speed/acceleration/grip/impact limits resolve from definition + equipment + allowed effects with explicit units/order and finite bounds; no general stat DSL. Health and loss of balance separate effects. Damage/thermal/anomaly owners submit typed evidence/effects, not raw writes.

Основания: GD-C03/05/06; GD-DD13; ARCH-DEF10; ARCH-SYS19.

Проверка: 6.19/21/22/23 field ownership and resource tests..

### 6.15.11. Equipment & Capability Reuse (ARCH-CHAR11)

Alternatives: Mandatory seven slots; copy tool charge/health into equipment; body customization RPG.

**Принято:** Equipment is explicit item-location relation to actor and allowed semantic slot/interface. Character owns slot compatibility/eligibility and active loadout, Interaction item location is canonical custody; equipped relation projected from location or unique index, no second mutable ownership. Baseline ready tool/loadout per mode, exact slots/items not final MVP. Equipment grants supported capabilities through same owner rules as machine-mounted functions, mass and resource consumption handled once. Cosmetic appearance outside gameplay except semantic allowed cosmetic identifier if needed, no hitbox advantage. Modular user-authored tools/body future scope, no arbitrary code or universal module editor now.

Основания: GD-C05/06; GD-I03/05/06; GD-MVP03/04; ARCH-DEF07.

Проверка: 6.19/21/23/30 item and equipment invariants..

### 6.15.12. Interaction Capability Model (ARCH-CHAR12)

Alternatives: Every object has all actions; generic interact calls arbitrary method; separate duplicated manual/tool/device logic.

**Принято:** Use typed supported action vocabulary and target capabilities; Interaction resolves actor/tool/target/action context, delegates actual operation to owner via narrow read and mutation ports supplied by composition. Direct manipulation, tools and contextual device interactions share authorization and semantic owner functions. Action categories physical/functional/construction/configuration/maintenance/inspection/inventory/control/combat are classification, not requirement all implement MVP. No dynamic method invocation by string, arbitrary executeAction payload or UI popup in Game. Explicit action registry/switch only as needed and bounded; no plugin framework.

Основания: GD-I01/03/04; ARCH-DEF07; ARCH-PCE07/15; ARCH-GAME20.

Проверка: 6.16–24 actual action contracts and reuse..

### 6.15.13. Target Resolution & Reach (ARCH-CHAR13)

Alternatives: Accept client ray hit as proof; choose closest renderer mesh; reveal hidden target existence.

**Принято:** Public request includes semantic target ID and optional local anchor/aim/intent data validated by Game; Game computes authorized actor/tool origin, reach, query mask/filters, line of sight where action requires, semantic hit via World mapping and current Physics queries. Shape query for volume as needed, deterministic ties where significant, reject stale/destroyed target or insufficient scope with non-revealing reason. Available action query is read-only hint, not authorization or resource reservation; recheck P2 current context. Different mode-specific construction/edit reach policy possible 6.16/23, camera position not authority. Local anchor checked against target geometry and units; never pass raw collider handle or visual triangle ID.

Основания: GD-I01/02; GD-B08; UX-IC05/08/16; ARCH-PHY15; ARCH-WORLD11/16; ARCH-PCE17.

Проверка: 6.16/27/29/30 range, occlusion, scope and stale target tests..

### 6.15.14. Physical Manipulation Session (ARCH-CHAR14)

Alternatives: Teleport held object; disable all collision; unlimited force; store body handle as target.

**Принято:** Grab/hold is Game-owned bounded session with participant/actor, semantic target and local anchor, tool/capability, control revision, desired target pose/point and limits. P2 validate and create/release session, no automatic body-kind change or collision bypass. P3/P4 prepare effect demand, P5 grant if powered, P6 apply bounded force/torque or verified technical constraint at safe windows, retain mass/inertia/collisions. Baseline force-based controller candidate; joint-based option requires explicit P2/P8 lifecycle and real solver feasibility. Session follows semantic target mapping through topology only if valid; on destruction/revocation/limit failure release or explicit next-tick consequence, stop unsafe effect immediately if detected at safe substep. No freeze tool by default.

Основания: GD-I02; ARCH-PHY09/11/17; ARCH-PCE05/06; ARCH-SYS08/14.

Проверка: 6.17/19/21/11 grab, break and collision tests..

### 6.15.15. Manipulation Forces & Multiple Actors (ARCH-CHAR15)

Alternatives: Infinite spring; force applied at COM regardless anchor; exclusive grab all bodies; sum without limit.

**Принято:** Candidate bounded PD-style point control: request F=clampMagnitude(kp*(target-point)+kd*(targetVelocity-pointVelocity), Fmax) with valid units and explicit frame; optional torque separately bounded. Torque about COM from r cross F counted exactly once by aggregate owner or technical at-point force, not both. Gains/limits/stability and energy cost unverified. For multiple allowed manipulation sessions, independent owner grants and effect aggregation with explicit mode/access and arbitration; no blanket exclusive object rule except specific interaction interface if needed. Throw/push discrete bounded impulse once, release is not automatic free impulse. Mechanical cranes use machine/constraint owner, same relevant rules not duplicate physics. Dynamic held object response and actor reaction model explicit; do not claim Newton pair if controller uses external powered source.

Основания: GD-I02; ARCH-MATH13; ARCH-PHY09/12; ARCH-SYS14; GD-P04.

Проверка: 6.18/19/23/11 stability, energy, multi-grab and off-center tests..

### 6.15.16. Editor vs Physical Interaction (ARCH-CHAR16)

Alternatives: Dragging UI changes native body pose every frame; free camera bypasses placement rules.

**Принято:** Physical manipulation operates in current simulation via forces/constraints. Construction editor supplies semantic placement/edit intent and preview external to Game; Construction validates and applies controlled topology/pose changes P2 according to mode and physical policy 6.16. No universal freeze, collision disable, teleport or world pause. Switching activity/camera does not itself revoke participant control or make actor invulnerable; semantic mode/interaction transitions only under explicit rules. No hidden edit state in Character.

Основания: GD-I02 §4.5; GD-B08; UX-IC08; ARCH-GAME08; ARCH-SYS07.

Проверка: 6.16/23/29 editor vs physics tests..

### 6.15.17. Item Identity & Location (ARCH-CHAR17)

Alternatives: Clone on pickup; item ID equals definition; duplicate inventory and world representation.

**Принято:** For individually stateful items use stable world Entity ID across free world, carried, stored, equipped and installed forms where same semantic instance persists. Nonspatial stored entity can remain registry/ECS record without active body; no forced active Physics object. If a truly different item representation is required later, explicit identity mapping/transform contract, never silent clone/reset. Interaction/items owns single discriminated location: world/free, storage with holder/container and slot key if needed, equipped actor/slot, installed semantic construction location or held-world session reference derived separately. Physical grab leaves item in world, not inventory. Installed topology owned Construction, location changes coordinated, no duplicate authoritative graph. Preserve per-item damage/charge/config and definition ref; external Blueprint is description, not this item. Fungible resource stacks separate mode/resource owner, no forced individual ECS entity per unit.

Основания: GD-I05/06; ARCH-WORLD02/07/09/15; ARCH-GAME17.

Проверка: 6.16/19/21/23/24 identity, item state preservation..

### 6.15.18. Inventory, Storage & Mass (ARCH-CHAR18)

Alternatives: Hotbar owns items; all containers unlimited; sum nested mass twice.

**Принято:** Storage records and indexes scoped to Game world, canonical item custody location; slot/capacity/access rules by storage definition/owner, no mandatory grid/stack engine. Hotbar is external access mapping unless actual gameplay-selected slot matters, not second storage. Container nesting baseline disallow unless explicitly supported; later bounded acyclic containment, reject self/ancestor insertion. Aggregate carried/stored mass and COM by nonoverlapping contributions, update character/body physical properties via owner before dependent simulation; no active collider for each stored item by default, don't count installed or free item twice. Catalog availability != inventory. Unlimited Sandbox creation and Arena budget independent mode/resource policy. Exact capacities and MVP inventory depth open.

Основания: GD-I06; GD-MVP04; ARCH-DEF10; ARCH-PHY08; ARCH-WORLD09.

Проверка: 6.17/23/11 storage mass, bounds and nested-cycle tests..

### 6.15.19. Item Transfer & Conflicts (ARCH-CHAR19)

Alternatives: Delete then insert without checking; same object picked up twice; repair by reinstall.

**Принято:** P2 FIFO operation validates actual source location/identity, access, capacity, compatibility, target placement clearance for drop/install, resource/mass consequences and affected graph/control sessions. Prepare candidate plan and technical allocations before destructive changes where feasible; commit one semantic location transition and preserve individual state, update registry/spatial mapping and derived indexes. Expected rejection leaves custody/state unchanged; unexpected partial mutation faults as 6.14, not transaction promise. Later command sees updated location. Pickup/drop/equip/unequip/transfer/install/uninstall candidates, no stack merge for individually stateful items without explicit lossless rule. No duplication, invalid dangling holder or arbitrary teleport on drop.

Основания: GD-I05/06; ARCH-PCE11/15; ARCH-SYS07/09; ARCH-WORLD13–17.

Проверка: 6.16/17/23/11 contention and injected failure tests..

### 6.15.20. Tool Activation & Functional Operations (ARCH-CHAR20)

Alternatives: Tool independently creates resource/force/repair; one class per mode; all tools require power.

**Принято:** Tool definitions reference supported capability, operating limits, action modes and resource requirements. Interaction validates actor/equipment/binding/reach, then owner operation handles construction, repair, scan, control or physical effects. Instant semantic edits P2; powered continuous actions follow P3–P7 demand/grant/settlement. Discrete powered operation may stage authorized attempt and only commit applied outcome when grant/effect succeeds; any delayed structural operation must revalidate target at P8 safe window and specify ordering with FIFO contract. No unapproved multi-phase edit shortcut: baseline MVP edits use explicit mode/tool rule with immediate cost validation, powered deferred edits only after 6.16/19 reviewed semantics. Direct device activation/control/configuration/inspection distinct, no unrestricted read. Automation uses domain ports, not fake participant.

Основания: GD-I03/04; ARCH-PCE06/13/16; ARCH-SYS07/12/13; ARCH-DEF07.

Проверка: 6.16/18–21 power, authorization and reuse..

### 6.15.21. Seat & Vehicle Control (ARCH-CHAR21)

Alternatives: Camera entering car equals control; teleport actor inside collider; two writers of pose.

**Принято:** Seat interaction P2 validates target capability, occupancy, reach, eligibility and mode. Coordinate Participants binding revision and Character seated attachment plus Machines seat occupancy as single canonical relation with derived indexes, owner chosen: Character owns occupancy/attachment; Participants owns control binding; Machines declares seat interface and reads occupancy. Prepare safe pose/body policy: seated pose derived from seat frame, not independent solver movement; candidate suppress independent locomotion body via explicit safe technical change while seated, include operator mass and necessary damage representation exactly once. Actual collider/hitbox/weight treatment and moving seat collision feasibility open 6.18/21/11. Do not silently hide physical character or grant invulnerability. Exit validates clear supported pose/allowed fallback, inherits seat point motion once; blocked voluntary exit rejects and preserves binding. Destroyed seat triggers forced revocation P8, safe release/recovery or explicit mode failure policy, no dangling attachment or arbitrary safe teleport. Rebind neutralizes old held input, unrelated automation unaffected.

Основания: GD-I04; GD-MT10–13; GD-C04; ARCH-PCE05/06; ARCH-SYS08/18.

Проверка: 6.18/21/23/11 seat, mass, hit and exit tests..

### 6.15.22. Spawn, Despawn & Recovery (ARCH-CHAR22)

Alternatives: Respawn reuses old entity ID; UI reset health; destroy actor leaves held actions.

**Принято:** Modes owns spawn/respawn permission/time and scenario; Character factory initializes validated body/condition/loadout and participant association via World at P1/P9 or initial creation. New character gets new Entity ID, participant stable; no implicit resurrection from inventory/restore. Despawn/death/disabled states distinct per 6.21/23, release/revoke affected sessions and bindings, resolve equipment custody and resource consequences explicitly; no dropped/duplicated item by cleanup. Restore uses persisted identity and condition, not spawn defaults. Recovery state physical clearance and eligibility checked, no UI animation callback gates gameplay.

Основания: GD-GM12; ARCH-WORLD04/15; ARCH-PCE02/06; ARCH-SYS06/18.

Проверка: 6.21/23/25 death/respawn/restore tests..

### 6.15.23. Tick Integration & Fault Boundaries (ARCH-CHAR23)

Alternatives: Character update owns its own loop; interaction callback mutates solver; mark deferred command applied early.

**Принято:** P1 boundary timers/spawn; P2 FIFO semantic control, item, seat, manipulation and permitted edits; P3 sample held/aim/support/targets; P4 motion/tool demand; P5 energy grant; P6 bounded locomotion/effects and technical observations; P7 damage/energy evidence/condition proposals; P8 consequences/revocation/topology and safe physical transitions; P9 mode/final freshness; P10/11 outcomes and publication. Distinguish immediate semantic applied command from deferred effect attempt; terminal outcomes reflect actual operation contract, no implicit queue reorder or silent resource reservation. P2 later dependent operations observe committed semantic changes; staged action conflicts handled by explicit reservation/revalidation, no promise effects committed before P6. No structural changes in P6 baseline. Phase refinements only explicitly with owner documents.

Основания: ARCH-SYS04–22; ARCH-PCE11–16; ARCH-GAME09.

Проверка: 6.16–23/39 phase/ordering tests..

### 6.15.24. State, Projections & Recovery (ARCH-CHAR24)

Alternatives: Serialize controller pointers; expose hidden support/target; treat absent as destroyed.

**Принято:** Full continuation includes actor association, definition/config, condition/control/support state needed for next step, authoritative physical payload via World, equipment/item custody and individual owner data, manipulation sessions and semantic anchors, active tool/timers, seat relation, pending effects if allowed and needed. Derived queries/cache rebuilt; runtime handles/context/subscribers not persisted. Limited state may omit hidden contact, actor or target; do not fabricate support or guarantee collision outcome, scope-safe unknown/reject before unsupported step. Public read action hints, condition, motion/aim and available equipment/control only as permitted. No raw technical access or camera state. Restore validates all relationships and rebinds new technical mappings/incarnation.

Основания: ARCH-GAME13–16; ARCH-WORLD18/19; ARCH-PCE23; ARCH-SYS22.

Проверка: 6.25–27 next-step restore and leakage tests..

### 6.15.25. Module Layout & Dependencies (ARCH-CHAR25)

Alternatives: Character imports Interaction runtime and vice versa; every tool imports Game; global component folder.

**Принято:** Use owner-local character/definition, character/entity, locomotion, condition, equipment, seat and interaction/targeting, actions, manipulation, items, storage, tools. Separate contract leaves and implementation. Interaction runtime may consume narrow Character semantic operations/contracts; Character does not import Interaction implementation or aggregate. Character equipment/seat read item custody through owner-declared narrow input port supplied by composition; Character contract leaves cannot depend on Interaction aggregate. Interaction owns canonical item location/transfer and coordinates Character slot operations via injected narrow ports, no circular ownership. Commands/events leaf contracts remain under 6.13; domain handlers here. Domain runtime cross-calls mediated by composition, explicit owner interfaces; no reverse systems/core import. Graph §5.

Основания: ARCH-GAME19/20; ARCH-PCE24; ARCH-SYS23; ARCH-WORLD08.

Проверка: 6.41 file/type graph; 9/12 static checks..

### 6.15.26. Verification & MVP Handoff (ARCH-CHAR26)

Alternatives: Implement full GDD inventory/ragdoll now; claim physics works from architecture.

**Принято:** Retain GD-MVP03 basic controllable character and GD-MVP04 basic physical/construction interaction. Candidate walk/aim/jump, supported movement, bounded grab/release and ready tool, seat control where machine scenario needs; exact action set/loadout and inventory depth remain scope decision, no extra mandatory ragdoll, modular body, survival, full container nesting or programming. Test dynamic/kinematic feasibility with real solver, moving/rotating support, arbitrary gravity, impact/recovery, grab stability, seat/exit/mass, transfer integrity, command order, scope/restore and headless API. No source/config/install/tests/Blind changes; no networking. Stage 6.16–23 refines domain policies; 8/11 critical experiments.

Основания: GD-MVP03/04/18; TS-PE17; ARCH-PR17/18.

Проверка: 6.39/41/42 and 8/11/13..

## 5. Projected file organization and dependencies

```text
game/src/
├── character/
│   ├── definition/
│   │   ├── characterDefinition.types.ts
│   │   └── resolveCharacterAttributes.ts
│   ├── entity/
│   │   ├── character.types.ts
│   │   ├── character.component.ts
│   │   └── createCharacter.ts
│   ├── locomotion/
│   │   ├── locomotion.types.ts
│   │   ├── movementFrame.ts
│   │   ├── resolveSupport.ts
│   │   ├── prepareMovement.ts
│   │   ├── applyMovement.ts
│   │   └── prepareJump.ts
│   ├── condition/
│   │   ├── condition.types.ts
│   │   ├── applyCharacterCondition.ts
│   │   └── resolvePhysicalTransition.ts
│   ├── equipment/
│   │   ├── equipment.types.ts
│   │   └── validateEquipment.ts
│   ├── seat/
│   │   ├── seatAttachment.types.ts
│   │   ├── enterSeat.ts
│   │   └── exitSeat.ts
│   └── index.ts
└── interaction/
    ├── targeting/
    │   ├── target.types.ts
    │   └── resolveInteractionTarget.ts
    ├── actions/
    │   ├── interaction.types.ts
    │   ├── getAvailableActions.ts
    │   └── validateInteraction.ts
    ├── manipulation/
    │   ├── manipulation.types.ts
    │   ├── manipulationRegistry.ts
    │   ├── beginManipulation.ts
    │   ├── updateManipulation.ts
    │   ├── endManipulation.ts
    │   └── prepareManipulationEffects.ts
    ├── items/
    │   ├── item.types.ts
    │   ├── itemLocation.types.ts
    │   ├── itemRegistry.ts
    │   └── transferItem.ts
    ├── storage/
    │   ├── storage.types.ts
    │   ├── validateStorageTransfer.ts
    │   └── resolveStoredMass.ts
    ├── tools/
    │   ├── tool.types.ts
    │   ├── validateToolAction.ts
    │   └── prepareToolDemand.ts
    └── index.ts
```

42 candidate TypeScript paths. No empty scaffolds. character.component.ts represents owner-local component registration/contract, not global mutable store. Implementation-specific locomotion leaves may split after candidate validation, do not implement two permanent abstraction stacks now. Interaction item registry is canonical location store plus needed derived indexes, not duplicate stateful World identity registry. Commands/intents and events/facts from 6.13 extended only by actual owner contract need.

| Importer | Allowed providers (abstract) |
| --- | --- |
| Core/systems | Character and Interaction owner internal entries, other approved owners, Engine |
| Interaction implementation | Character narrow contracts/operations, own contract leaves, lower world/participant/definition/intent/event leaves, Engine |
| Character implementation | Own contract leaves, lower world/participant/definition/intent/event leaves, Engine |
| Character/Interaction contracts | Lower semantic leaves and neutral Engine value types where necessary |
| Character | No Interaction implementation or root barrel |
| Lower modules | No Character/Interaction runtime imports |

Cross-domain coordination (Construction, Energy, Damage, Machines, Modes) through owner-defined ports or explicit composition call sequence; not blanket permission for sibling imports. Character equipment eligibility takes semantic item facts through narrow owner-local input contract; no Character→Interaction import required. Interaction item transfer coordinates Character eligibility and World representation with narrow capabilities; no raw world access external. Intent/event leaf types used by domains cannot import aggregate runtime modules.

```mermaid
flowchart TD
 G["Game / systems"] --> I["Interaction implementation"]
 G --> C["Character implementation"]
 G --> L["Lower domain operations"]
 I --> C
 I --> IT["Interaction contract leaves"]
 I --> CT["Character contract leaves"]
 I --> L
 C --> CT
 C --> L
 IT --> L
 CT --> L
 L --> E["@engine"]
 I --> E
 C --> E
 CT --> E
 IT --> E
```

Lower grouping represents approved leaf operations/contracts only, not a new directory. No lower reverse import. Diagram abstract, actual file closure 6.41. Tests under game/tests/{character,interaction,integration} proposed.

## 6. Character model and ownership

| Data | Canonical owner |
| --- | --- |
| Stable character entity ID / physical mapping | World |
| Participant association / binding / revision | Participants (association coordinated by Character factory) |
| Base body and movement definition | Character definition, immutable |
| Runtime locomotion and support context | Character locomotion |
| Physical pose/velocity | Physics if independently simulated; derived from seat attachment when seated |
| Condition / health and physical eligibility | Character condition; Damage evaluates and requests changes |
| Seat occupancy/attachment | Character seat; index derived, Machines interface definition |
| Item custody/equipped relation | Interaction items; Character validates slot eligibility |
| Energy balance / powered equipment | Energy |
| Mode rules / spawn / defeat | Modes |

Illustrative contract candidates (not final signatures):
```ts
type tCharacterPhysicalState = 'controlled' | 'impaired' | 'recovering';
type tSupportState = 'supported' | 'unsupported';
type tCharacterAttachment =
  | { readonly kind: 'free' }
  | { readonly kind: 'seated'; readonly seatEntityId: tEntityId };

interface iCharacterMotionIntent {
  readonly moveRight: number;
  readonly moveForward: number;
  readonly aimDirection: iVector3;
  readonly bindingRevision: number;
}
```
Physical state is separate from support, occupancy, liveness and participant control. Validate allowed combinations; ragdoll is optional future state, not hidden mandatory backend. Axes finite in [-1,1], combined magnitude bounded; aim unit vector validated/normalized according to documented policy, no camera object. World convention RH +Y, local effective up may differ. Final input shape and state ownership detail with 6.22/29.

### Movement backend gate

| Candidate | Advantages | Risk / test |
| --- | --- | --- |
| Upright dynamic capsule + bounded locomotion control | Physical collision/impulse interaction, relative movement | Stable grounding, responsiveness, stairs/slopes, arbitrary up, support feedback |
| Kinematic capsule + technical movement/query controller | Responsive bounded motion | Transfer of forces/impulses, moving platforms, gravity, dynamic transition and collision policy |

Investigate dynamic first, compare actual candidates at 8/11. TS-PE17 explicitly leaves final backend open. No proof of supported Rapier controller feature or final dimensions. Character domain must preserve same semantic contracts; implementation behavior difference requires tests, not claim bitwise equivalence.

Support point velocity:
`v_support = v_COM + omega × (p - c_COM)`.
Relative target velocity is evaluated in validated support/gravity frame. Do not add support motion twice if solver already transfers it. At support loss use chosen explicit motion inheritance policy; structural split/merge invalidates technical references, semantic support anchor re-resolved. Near zero effective gravity must not normalize zero; stable fallback frame and limited zero-g semantics only when approved.

Jump is discrete: P2 validates and stages one-shot request, P6 applies once at intended substep if still eligible, terminal outcome reflects actual application. If later command removes support or changes binding, revalidate, reject or documented rule, no false applied. No arbitrary jump force/health threshold selected.

## 7. Interaction, manipulation and tool model

```mermaid
flowchart TD
 A["Semantic participant intent"] --> B["Actor / capability / target resolution"]
 B --> C["Reach / permission / current state"]
 C --> D["Owner operation or bounded effect plan"]
 D --> F["P2 safe semantic change"]
 D --> P["P4–P7 grant / physical work"]
 F --> O["Committed outcome"]
 P --> O
```

Game computes actual origin/target from semantic actor/tool frame, validates reach/occlusion where action requires, current mapping and allowed information. Action preview is hint, revalidate at execution. Build editor uses explicit Construction policy; camera position never an authorization token.

Manipulation candidate:
```ts
interface iManipulationSession {
  readonly participantId: tParticipantId;
  readonly actorEntityId: tEntityId;
  readonly targetEntityId: tEntityId;
  readonly targetLocalAnchor: iVector3;
  readonly bindingRevision: number;
  // Validated capability, target pose and bounded limits, owner-defined.
}
```
No retained native body pointer. Session target position is semantic desired point, not teleport. For candidate bounded PD point control, F=clampMagnitude(kp*(target-point)+kd*(targetVelocity-pointVelocity),Fmax). kp N/m, kd N·s/m; gains/limits and stability unverified. Torque r×F about COM, applied once. Powered tool requests grant before effects, real work bound remains 6.19 feasibility. Joint alternative creates/removes native resource only in approved structural windows, not during query/solver. Multiple permitted sessions aggregate effects with explicit arbitration; release/throw distinct, no free force or automatic global collision disable. Actor reaction policy explicit; mechanical cranes use Machines/Construction owners.

| Operation family | Owner |
| --- | --- |
| Grab/adjust/release | Interaction manipulation |
| Place/connect/edit | Construction |
| Device activation/control | Machines/Automation |
| Scan/inspect | Relevant owner via scope-safe query |
| Repair/damage | Damage |
| Powered capability | Energy + owner execution |
| Equip/transfer/drop | Interaction items + Character eligibility |
| Seat enter/exit | Character seat + Participants binding |

Instant semantic tool edits in P2 must validate actual cost/permission. Powered deferred edits require reviewed phase/order/reservation contract before approval; no arbitrary P8 command execution bypass. Ready tools and basic interactions candidate; full modular tools not MVP requirement.

## 8. Item custody and equipment

```mermaid
flowchart LR
 W["World / free"] <--> S["Stored"]
 S <--> E["Equipped"]
 W <--> I["Installed"]
 S <--> I
 E <--> W
```

Arrows denote possible reviewed semantic transitions, not every pair unconditional. Individually stateful item retains Entity ID, definition revision, config, damage and energy state. Item location union candidate: free world; stored(holder, location key); equipped(actor, slot); installed(semantic location). Physical grip remains world location, with separate session. Stored nonspatial item need not own active rigid body; installed graph membership Construction owns. Equipment index derived from custody, Character validates compatible slots. Hotbar not inventory. Fungible resource amounts separately owned where needed; no forced ECS entity per unit. Container nesting baseline disallowed unless needed, later explicit acyclic bounded hierarchy. Mass contribution counted once, including carried/contained contents, recompute affected aggregate at safe boundary before dependent step.

Transfer: resolve actual source → validate destination/access/capacity/geometry/compatibility → prepare resource/physical changes → commit single custody transition and mapping/index changes → stage outcome. Normal failure leaves source intact, unexpected partial mutation faults. FIFO contention: first valid pickup changes custody, second observes unavailable target; no duplicate copies or free repairs. No final slot count/capacity/stack policy.

## 9. Seat & character lifecycle

| Transition | Required semantics |
| --- | --- |
| Spawn | Mode-authorized factory, new stable Entity ID, validated loadout and association |
| Enter seat | Check reach/occupancy/permission, prepare safe attachment and body policy, commit binding revision |
| Seated | Semantic pose derived from moving seat; independent locomotion disabled; valid damage and mass representation required |
| Voluntary exit | Validate clearance, safe pose and inherited support motion; blocked exit rejects without losing binding |
| Seat destroyed | Revoke affected binding and held input, detach using defined safe consequence/recovery or mode outcome; no dangling ref |
| Impact/recovery | Physical evidence, condition transition and valid recovery clearance at safe boundary |
| Death/despawn | Owner rules for condition, binding/session cleanup and equipment custody |
| Respawn | Participant ID unchanged; new actor ID; no implicit old-state restoration |

Occupancy owned Character; binding Participants; seat definition/interface Machines. No camera-driven state changes. Candidate seated technical representation may disable independent locomotion body, but hit/damage representation and operator mass must be accounted exactly once and verified (6.18/21). No automatic immunity/teleport. Equipment/custody consequences and respawn rules 6.21/23.

## 10. Tick integration and continuation

| Phase | Character / Interaction |
| --- | --- |
| P1 | Due timers, mode-authorized spawn/recovery transitions |
| P2 | FIFO actor/seat/tool/item/manipulation intents; safe structural operations; stage one-shot attempts |
| P3 | Refresh relevant state, sample control/aim/support/target |
| P4 | Movement plan, manipulation/tool demand |
| P5 | Grant powered effects; reject/degrade as rule permits |
| P6 | Apply bounded physical effects, one-shot impulses once; collect observations |
| P7 | Condition/damage and energy evidence; prepare consequences |
| P8 | Safe transition, revoke sessions/bindings, detach or rebuild affected representation |
| P9 | Mode outcomes and final freshness |
| P10/P11 | Validate/commit and publish scoped facts |

Owner timers and conditions designated once. Immediate P2 operations visible to later FIFO commands; staged effect attempts must define conflict/revalidation and terminal outcome, not report applied at preparation. No structural mutation mid-substep baseline. No separate character clock. Full checkpoint includes actor/definition/condition, required support and orientation, seat relation, held/pending and timers, individual item location and state, sessions/anchors, required physics continuation through World. Rebuild runtime mapping, no camera, callbacks or native refs. Limited state does not invent hidden support/target or collision effect; scope sufficiency 6.27. Public query and events only available facts, reason scope safe.

## 11. Verification gates

| Future test | Expected result |
| --- | --- |
| Same intent from different consumer fixtures | Same semantic result, no input/camera branch |
| Dynamic vs kinematic controller on real solver | Measured responsiveness, support, physical reactions; explicit selection |
| Flat/sloped ground, air, obstacle | Valid grounding and bounded motion |
| Moving/rotating platform, split support | Relative movement and inherited velocity once, no stale mapping |
| Changed/zero gravity | Finite frames and explicit allowed behavior |
| Jump with N=1/2/4, support invalidated | One attempt, no repeated impulse or false success |
| Impact/recovery | Actual eligibility and safe pose, not animation-only |
| Reach/occlusion and camera switch | No bypass or hidden target leak |
| Grab heavy object/off-center/obstacle | Bounded force, correct torque and collision response |
| Two manipulation sessions | Explicit arbitration, no unbounded effect or free energy |
| Pick up/install/drop same damaged item | Identity and state preserved, no duplicates |
| Two participants pick same item | FIFO, only authorized valid transfer |
| Equipment/container mass | Count once, coherent physical representation |
| Seat enter/exit/blocked exit/destruction | Consistent attachment, binding, mass and damage treatment |
| Respawn and old command | Stable participant, new actor ID, stale binding rejected |
| Restore next step | Required held/session/location/condition data restored |
| Limited data / independent instances | No fabricated interactions, no shared mutable state |
| Static graph / performance | No headless violation, bounded work and real measured costs |

Planned only. GD-MVP03/04 retain basic controllable character/basic physical and construction actions, exact ready tools, equipment and inventory detail open. Do not expand MVP to ragdoll/modular body/advanced parkour/nested container logistics. 6.16 Construction, 6.17 topology/mass, 6.18 seats/machines, 6.19 energy, 6.20 controls, 6.21 damage, 6.22 gravity, 6.23 modes/resources, 6.25–27 state/scope, 6.29/30 input/presentation, 6.39/41/42 verification. 8/11 real solver feasibility.

## 12. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-CHARR01 | Character imports device/camera/transport or source-specific rules | Critical | 6.29/41/12 |
| ARCH-CHARR02 | Controller candidate fails required moving platform/impact interaction | Critical | 8/11 |
| ARCH-CHARR03 | Support velocity counted twice or stale mapping after split | Critical | 6.17/11 |
| ARCH-CHARR04 | Gravity frame invalid or grounding assumes global up | Critical | 6.22/11 |
| ARCH-CHARR05 | Jump/throw impulse repeated or applied after revoked control | Critical | 6.14/21/11 |
| ARCH-CHARR06 | Unbounded velocity correction erases physical response | Critical | 8/11 |
| ARCH-CHARR07 | Camera/target request bypasses reach or visibility | Critical | 6.16/27/29 |
| ARCH-CHARR08 | Manipulation unstable, unbounded, wrong torque or free energy | Critical | 6.19/11 |
| ARCH-CHARR09 | Grab/session survives destroyed target or revoked binding | Critical | 6.17/21/11 |
| ARCH-CHARR10 | Item custody duplicate/lost or state reset after transfer | Critical | 6.16/23/11 |
| ARCH-CHARR11 | Mass counted twice across storage/equipment/installed body | Critical | 6.17/18/11 |
| ARCH-CHARR12 | Seat transition dangling attachment or unsafe exit | Critical | 6.18/21/11 |
| ARCH-CHARR13 | Seated actor invisible to damage or operator mass lost | Critical | 6.18/21/11 |
| ARCH-CHARR14 | Deferred effect reported applied before actual execution | Critical | 6.16/19/39 |
| ARCH-CHARR15 | Missing continuation or hidden target/support fabricated | Critical | 6.25–27 |
| ARCH-CHARR16 | Recovery/respawn bypasses mode or duplicates equipment | Critical | 6.21/23 |
| ARCH-CHARR17 | Character and Interaction cyclic dependency or duplicate owner | High | 6.41/12 |
| ARCH-CHARR18 | Orthogonal states permit contradictory combinations | High | 6.21/39 |
| ARCH-CHARR19 | Full GDD equipment/inventory/parkour expands MVP | High | 6.42 |
| ARCH-CHARR20 | Multiple manipulators/control conflict unresolved | High | 6.18/20/23 |
| ARCH-CHARR21 | Storage/queries/session work unbounded | High | 6.39/11 |
| ARCH-CHARR22 | Numeric gains, thresholds, body geometry unverified | High | 8/11 |
| ARCH-CHARR23 | Scope-safe hints mistaken for permission or definitive physics | High | 6.27/35 |
| ARCH-CHARR24 | Abstract tests substitute for actual solver feasibility | High | 9/11/13 |

24 records, 16 critical and 8 high, all open; overlaps prior design risks possible.

## 13. Result

26 decisions ARCH-CHAR01–26. Independently selected orthogonal state organization, dynamic-first investigation (not final backend), semantic aim/support frame, bounded manipulation session candidate, stable individually stateful item identity/custody, no nested storage baseline, seat attachment and owner separation, explicit deferred-effect outcome constraint, projected files and dependencies. No final movement parameters, tool set, inventory capacity, impact/recovery thresholds, seated hitbox/mass solution or actual Rapier compatibility. No source/config/install/tests or Blind changes. Next: 6.16 Construction Architecture.
