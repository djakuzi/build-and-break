# 6.10 — Game Core & Public API

**Проект:** Rivet Paradox.
**Блок:** Game Foundation, 1/5.
**Дата:** 2026-12-06.
**Статус:** архитектурное проектирование, не реализация API.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Principles](01-architecture-principles.md), [Repository](02-repository-and-package-architecture.md), [Dependencies](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Engine Core](05-engine-core.md), [ECS](07-ecs-architecture.md), [Physics](08-physics-architecture.md), [Time](09-time-and-simulation-infrastructure.md), [Engine Strategy](../05-tech-stack/04-game-engine-strategy.md), [Storage](../05-tech-stack/16-storage-and-serialization.md), [Modes](../02-game-design/14-game-modes.md), [MVP](../02-game-design/17-mvp.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define Game composition, public capability inventory, creation, configuration, logical lifecycle, complete and limited information scope, controlled operations and ownership. Preserve one implementation of gameplay rules independent of source and external session. No network model, final domain schemas, production code or new dependencies.

## 2. Blind evidence

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [game-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Independent simulation; config, battle/world state; commands, full and available state, controlled restore/application, bounded history | Preserve contracts; replace battle-specific schema with RP mode/world/construction state |
| [game/AGENTS.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/AGENTS.md) | No Match/apps/network/UI/input imports; public index, separate state scopes | Same headless invariant |
| [Game Architecture Skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/game/skills/game-architecture/SKILL.md) | Minimal semantic API, participant commands, limited instance, history, explicit systems, verification | Preserve source-agnostic core; do not adopt Blind network authority model before stage 7 |
| [game/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/src/index.ts) | Actual type-only exports of game mode types | No implemented Game factory/state/step to copy |
| TS-GE03/08–11 | Game owns rules, simulation time, recovery, participants and source-agnostic integration | Normative boundaries |
| GD-GM01–16 / GD-MVP01–18 | Configurable modes, common mechanics; Sandbox and Battle Arena MVP | No duplicate mode engines or scope expansion |

Blind's local npm package layout is adapted to the approved single npm root and @game alias in 6.2. Its target networking decisions are not imported. Reference is documentary evidence, not proof of implementation. Selected option: independently owned Game instances, explicit composition and source-agnostic semantic capabilities. Reject singleton, separate network/solo Game classes, universal engine framework, externally editable world.

## 3. Invariants

Game knows participants, rules, data availability and logical time; never source or transport. Domain identity is distinct from technical handles. All mutating operations are controlled. No fake full state from partial data. Coherent tick commit, bounded history, independent outputs, explicit resource ownership and faults. Full Game and limited data capability differ by information available, not external role. No DOM/Node/UI/Three/Vue/Pinia/network/Worker imports or hidden transitive/type dependencies.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-GAME01 | Source-agnostic Game |
| ARCH-GAME02 | Game Module & Composition |
| ARCH-GAME03 | Public Entrypoint |
| ARCH-GAME04 | Configuration & Definition Ownership |
| ARCH-GAME05 | Factory & Readiness |
| ARCH-GAME06 | Complete vs Limited Data Scope |
| ARCH-GAME07 | Capability Separation |
| ARCH-GAME08 | Lifecycle & Mode Phase |
| ARCH-GAME09 | Logical Time & Step |
| ARCH-GAME10 | Participants & Command Admission |
| ARCH-GAME11 | Semantic Queries & Read Views |
| ARCH-GAME12 | Events & Publication |
| ARCH-GAME13 | Full State & Checkpoint |
| ARCH-GAME14 | Controlled Full Restore |
| ARCH-GAME15 | Participant State & Controlled Apply |
| ARCH-GAME16 | Bounded Internal History |
| ARCH-GAME17 | Blueprint Boundary |
| ARCH-GAME18 | Mode & Gameplay Composition |
| ARCH-GAME19 | Domain Boundaries & File Organization |
| ARCH-GAME20 | Internal Dependency Direction |
| ARCH-GAME21 | Ownership & Technical Mapping |
| ARCH-GAME22 | Failure, Disposal & Diagnostics |
| ARCH-GAME23 | Compatibility & Trust Boundary |
| ARCH-GAME24 | Verification & Handoff |

### 6.10.1. Source-agnostic Game (ARCH-GAME01)

Alternatives: Game contains Host/Client; separate solo and multiplayer rule implementations; external framework owns world.

**Принято:** Game is the independent owner of Rivet Paradox simulation. Participants, permissions, actions, domain data, rules, logical time, results and recovery belong Game; source of data and reason for consuming API do not. No Host/Client, network roles, transport, UI, DOM, storage, renderer, input devices, Worker or Node APIs, including type and transitive dependencies. Same domain mechanisms for standalone, tests, bots and external sessions. GDD rules unchanged.

Основания: TS-GE01–11; ARCH-PR03/04/13; ARCH-MD03; Blind game-flow.

Проверка: 6.39/9/12 headless graph and independent use cases.

### 6.10.2. Game Module & Composition (ARCH-GAME02)

Alternatives: Global singleton; one god class; separate Game subclass per mode.

**Принято:** Game is a module with independently owned instances. Factory assembles Engine technical resources and domain subsystems; private composition root coordinates them via explicit dependencies and narrow owner-defined contracts. No universal service locator, dependency injection framework, event-driven hidden scheduling or required global instance. One public capability per instance; split public groups by semantics and consumer need, not arbitrary service proliferation. Game core owns orchestration, not implementation of every domain rule.

Основания: ARCH-ENG02/18; ARCH-CO01–03/05; TS-EC02.

Проверка: 6.11–14 and 6.41 composition audit.

### 6.10.3. Public Entrypoint (ARCH-GAME03)

Alternatives: Wildcard exports; import deep internal files; expose technical World.

**Принято:** @game resolves game/src/index.ts under ARCH-RP04/05. Explicit named type/value exports of factories, public contracts, necessary pure definitions/validation APIs only. No mutable singleton, import-time game instance or runtime initialization under project control. Game implementation never imports root barrel. Consumers use public API, not Engine technical refs or deep paths. Public semantic math value contracts may be explicitly re-exported/aliased when required, no SDK, ECS or Physics capability leakage; avoid duplicate competing vector formats. App uses only authorized types/pure APIs, Match owns gameplay capability, Presentation type-only per 6.3.

Основания: ARCH-RP04/05; ARCH-MD04/06–08; ARCH-CO03/04; ARCH-MATH05.

Проверка: 6.41 export inventory; 9/12 source/type closure.

### 6.10.4. Configuration & Definition Ownership (ARCH-GAME04)

Alternatives: Pass arbitrary app settings; shared mutable configs; constructor takes renderer or transport.

**Принято:** Creation accepts validated semantic configuration: mode/rule configuration, environment definition reference, participant initial descriptors, fixed-step rate/substeps, allowed catalog/version and initial scenario data, optional initial seed if randomness required, bounded history policy separately as instance maintenance option. No network/session/UI identifiers, URLs, graphics settings, storage handles or wall clock. Configuration normalized and independently owned/immutable-by-ownership; defaults belong Game definitions/rules. No arbitrary callback or injected SDK as public gameplay config. Exact field schema 6.11/12/13/23/26.

Основания: GD-GM01/07/13/16; TS-GE10/11; ARCH-CO07/18; ARCH-TIME03.

Проверка: 6.12/23/25 validation, mutation alias and compatibility.

### 6.10.5. Factory & Readiness (ARCH-GAME05)

Alternatives: Constructor with hidden loop; return partially initialized instance; require all callers know Rapier init.

**Принято:** createGame candidate async factory: normalize/validate config, prepare required physics runtime, acquire independent ECS/Physics worlds, register domain stores, initialize rules/participants/environment and initial entities, verify mappings and invariants, publish coherent ready tick 0. Actual acquisition order may vary by dependency; no need initialize Math/Time. Expected invalid config/unsupported prerequisites return explicit creation failure; unexpected fault reported distinctly. On failure cleanup acquired resources and no half-ready instance returned. No automatic stepping. External cancellation/late-result disposal handled by creating owner; no browser AbortSignal dependency.

Основания: ARCH-ENG11/18; ARCH-CO13/14/16; ARCH-TIME04; ARCH-PHY02.

Проверка: 9/11 factory, partial init, two instances, failure cleanup.

### 6.10.6. Complete vs Limited Data Scope (ARCH-GAME06)

Alternatives: isHost/isClient flags; fake full world; two divergent gameplay engines.

**Принято:** Preserve Blind distinction based on data completeness only: full instance created from complete validated initial scenario/checkpoint, limited instance initialized from validated participant-available state and necessary compatible definitions/config. Separate capability contracts/factory candidate createGameFromParticipantState; same Game core and domain operations where sufficient data. Scope describes information actually possessed and allowed operations, not authority/source/transport role. A limited instance never has hidden entities filled with guesses, and must not claim complete results. Exact minimum data and supported local calculation 6.27; no promise that arbitrary full physics interactions can be solved on incomplete world. No new network role or separate rules implementation.

Основания: Blind game-flow and game-architecture skill; ARCH-CO09/17; TS-GE09/10; ARCH-PR03/11.

Проверка: 6.25/27/7 boundary and sufficiency tests.

### 6.10.7. Capability Separation (ARCH-GAME07)

Alternatives: One mutable object passed everywhere; arbitrary setState; compile-only access control.

**Принято:** Define common read/lifecycle/intent/step capabilities and distinct full-state maintenance vs limited-state application capabilities. Factory return types discriminate by capability; runtime checks enforce invalid operations even if TS cast bypassed. Full instance exposes capture/restore and bounded full history operations; limited instance exposes available-state update and only compatible scoped history if explicitly designed 6.26/27 (never full checkpoint fabricated). App receives narrow Match intent/read ports; Presentation receives independent projection only. This is correctness boundary, not proof of security against malicious same-process caller; external trust model 7.

Основания: ARCH-CO03/09; ARCH-MD06–08; Blind game-flow.

Проверка: 6.25–27/33 public capability negative tests.

### 6.10.8. Lifecycle & Mode Phase (ARCH-GAME08)

Alternatives: start automatically schedules; one state enum mixes connection/round/pause; stop destroys world.

**Принято:** Choose instance lifecycle ready/paused/faulted/disposed after factory succeeds (initializing is factory-local). Ready means explicit step allowed, not automatically running; no mandatory start or autonomous loop. pause/resume optional public lifecycle operations selected for controlled suspension, pause stops advancement, does not change mode phase or reset state; paused instance may read/capture/restore when safe. Explicit step while paused rejected baseline; tests/replay resume before step. Game mode phase (build/battle/finished etc.) independent, mode owns allowed gameplay transitions 6.23; finished mode can reject advancement or permit further operations per rules. External runner pause and Game pause distinct; local menu never implicitly pauses shared world. Dispose terminal, no in-place restart; create new or controlled restore as appropriate.

Основания: ARCH-CO13/14; ARCH-TIME06/14; GD-GM08/09.

Проверка: 6.23/33 lifecycle and mode matrix.

### 6.10.9. Logical Time & Step (ARCH-GAME09)

Alternatives: Variable dt argument; tick advances when command accepted; step returns void.

**Принято:** step() synchronous, no elapsed argument, one attempted fixed tick. Prevalidate lifecycle, next safe tick, sufficient data/capabilities and allowed execution. Execute Game phases and explicit Physics substeps, publish coherent state and completedTick k+1 exactly once on success. Distinct result completed/rejected/faulted; delivery error after commit remains completed with separate diagnostic, never retries completed tick. Rejected step leaves logical time and gameplay state unchanged; unexpected partial mutation faults instance, no false valid reads. No arbitrary external callback during protected phase. Exact system order 6.14.

Основания: ARCH-TIME04/06–08; ARCH-CO10/11/15; ARCH-PHY10.

Проверка: 6.14/39 tick/fault/delivery tests.

### 6.10.10. Participants & Command Admission (ARCH-GAME10)

Alternatives: Game reads keyboard; trust caller role; commands mutate all state immediately.

**Принято:** Commands contain known participant ID and semantic intent; Game validates current membership, control/permissions, structure/range and admission phase; execution checks context again as required. Separate accepted submission from applied/rejected execution result, with correlation defined 6.13. No source field, peer ID, device event, connection flag, session token or automatic wall-clock assignment. Held actions and discrete actions distinguished, pending queue bounded and Game-owned. Paused admission baseline rejects new gameplay commands; existing pending state preserved unless domain rule or explicit maintenance operation says otherwise. No direct editing ECS, free resource changes or arbitrary debug patch as command.

Основания: GD-GM07/13; TS-ST11; ARCH-CO07/09; ARCH-TIME16.

Проверка: 6.13/14 command admission, pause and no duplicate actions.

### 6.10.11. Semantic Queries & Read Views (ARCH-GAME11)

Alternatives: Return raw ECS arrays; mutable instance object; every frame full checkpoint.

**Принято:** Public getters return independent or immutable-by-ownership data scoped to operation: instance status, validated read-only config/time metadata, available participant projection, specific read queries and pure definitions as required. Queries do not advance simulation or change gameplay facts. Full state capture separate, not default render read. All outputs have explicit tick and context where needed; no raw solver refs, buffers tied to live stores or inferred hidden facts. If faulted, only safe status/diagnostic and cleanup operations by default; no normal live-state read claiming coherent state. External UI retains previous independent read view as stale if required.

Основания: ARCH-CO03/08/09/12; TS-SM07/08; ARCH-MD07.

Проверка: 6.25/27 projection and alias tests.

### 6.10.12. Events & Publication (ARCH-GAME12)

Alternatives: Global event bus; subscriber mutates current step; raw full events shown to every participant.

**Принято:** Game publishes typed domain facts/results after coherent boundary, with completed tick and correlation as appropriate. Separate full event access from participant-filtered events; Game determines availability, including rejection reasons. Subscription scoped to instance and capability, returns explicit unsubscribe, no immediate consumer mutation in protected publication. Listener fault isolated, does not invalidate committed step, recorded by neutral diagnostics contract. Exact order, event envelope, bounded buffering and replay behavior 6.13/14/26/27. No delivery/network guarantee or UI callback side effect inside solver.

Основания: ARCH-CO12/15; ARCH-TIME04; Blind game-flow.

Проверка: 6.13/14/27 reentrancy, filtering, subscriber failure.

### 6.10.13. Full State & Checkpoint (ARCH-GAME13)

Alternatives: Use full Game object as JSON; native solver snapshot only; expose arbitrary bytes to import.

**Принято:** Full Game checkpoint is coherent independently owned continuation data: mode/rules, participants, identity/mapping, domain data/graphs, logical time/config, pending commands/system state, required RNG and physics payload. Capture on safe committed boundary, no UI/transport/renderer/clock. Distinguish ordinary read state from restorable checkpoint. Native solver bytes opaque compatible trusted payload; no arbitrary file/network bytes to WASM parser. Public full capture/restore capability only on full instance; exact schema, provenance, size/version and association contract 6.25/26. No checkpoint each frame requirement.

Основания: TS-SS16/17; ARCH-CO17; ARCH-PHY23; ARCH-ECS19; ARCH-TIME18.

Проверка: 6.25/26/11 capture independence and next-step.

### 6.10.14. Controlled Full Restore (ARCH-GAME14)

Alternatives: Mutate live world field-by-field; restore without checking compatibility; reset consumer clock inside Game.

**Принято:** restoreSnapshot candidate accepts compatible trusted full checkpoint, validates and prepares candidate complete domain/ECS/Physics state, verifies mapping/time/rules/invariants, swaps only at safe boundary; old resources retained until successful candidate where feasible, failed candidate released. Success may replace logical tick and invalidates internal technical refs and previous read compatibility generation. Preserve prior ready/paused scheduling permission as explicit policy; no automatic resume. Faulted instance baseline not repaired in-place: create replacement from validated checkpoint via factory maintenance path; any future faulted restore needs verified recovery contract. On failed restore preserve coherent original where guaranteed, otherwise fault. External runner rebase and presentation refresh outside Game. History branch policy 6.26; no network rollback.

Основания: ARCH-CO17; ARCH-PHY24; ARCH-ECS19; ARCH-TIME18; TS-SS17.

Проверка: 6.25/26 failure, stale refs, memory, next-step tests.

### 6.10.15. Participant State & Controlled Apply (ARCH-GAME15)

Alternatives: Treat projection as full snapshot; reveal hidden state via omission reason; fill missing facts; remove=destroy.

**Принято:** Full Game derives participant-available data/events by its own rules. Limited instance accepts compatible validated available-state initialization and controlled apply operation under separate contract; data scope, absence/revocation, visibility, completeness and logical time semantics explicit. Baseline full available-state replacement/update semantics considered 6.27; no delta transport, prediction or reconciliation policy. Revoked visibility not destruction of full-world entity. Unknown/unavailable facts explicit, required missing facts prevent corresponding calculation or step completion; no invented data and no unsupported authoritative claim. No generic patch of arbitrary ECS; validate candidate and apply coherently, invalidate stale views. Limited instance cannot produce full checkpoint or broader projections than data held.

Основания: Blind game-flow; ARCH-PR11/15; ARCH-CO09/17; TS-GE09/10.

Проверка: 6.27/7 insufficient-data and information leak tests.

### 6.10.16. Bounded Internal History (ARCH-GAME16)

Alternatives: External session owns all past states; keep all forever; every tick to storage.

**Принято:** Game owns optional bounded in-memory history of coherent checkpoints and, if needed, bounded semantic action history. Policy explicit cadence/count/bytes and oversized capture/eviction, exact parameters 6.26; TS-SS18 candidates unchanged. Query history metadata, retrieve retained independent checkpoint by tick and clear via maintenance capability, controlled restore via same restore path. No automatic rewind based on transport; no disk access, editor undo, unbounded log or arbitrary guarantee each tick recoverable. Limited history if designed must preserve scope, not contain hidden data. Restore history timeline/branch semantics explicit 6.26.

Основания: TS-SS18; ARCH-CO17; Blind game-flow.

Проверка: 6.26 history budget, retention, independence and branch tests.

### 6.10.17. Blueprint Boundary (ARCH-GAME17)

Alternatives: Blueprint equals snapshot; Game writes IndexedDB; paste bypasses rules.

**Принято:** Game provides pure semantic validation/description/capture capability as appropriate, and contextual recreation through controlled command/operation respecting current rules, budget, definitions and topology. Portable Blueprint excludes current durable IDs and live resources by default per prior decisions. External storage/library metadata/file parsing and UI preview outside Game; bounded semantic validation in Game. Exact format/API 6.24/32. Do not put Blueprint raw import bytes into native snapshot path.

Основания: GD-MVP17; TS-SS03/06/16; ARCH-CO18.

Проверка: 6.24/32 import/recreate rejection and round trip.

### 6.10.18. Mode & Gameplay Composition (ARCH-GAME18)

Alternatives: Separate physics per mode; Game imports client mode model; generic plugin system.

**Принято:** Game modes configure common mechanics through domain rule data and explicit mode logic; Sandbox and simple Battle Arena MVP reuse core, character, construction, physics, energy, signals, damage. Mode controls permissions, objectives, phases, spawn/respawn and outcomes, not network roles. No universal plugin registry or ability to execute arbitrary user code. Exact mode and environment definitions 6.12/23. Broader GDD features not automatically MVP.

Основания: GD-GM01/02/03/16; GD-MVP01–18; TS-GE11.

Проверка: 6.23 modes share mechanics and phase tests.

### 6.10.19. Domain Boundaries & File Organization (ARCH-GAME19)

Alternatives: All game logic in game.ts; component-type folders global; domain imports game root.

**Принято:** Use owner-local top-level folders game/, world/, definitions/, participants/, commands/, events/, systems/, character/, interaction/, construction/, machines/, energy/, signals/, automation/, combat/, damage/, anomalies/, environment/, modes/, blueprints/, state/, history/. Core game/ holds factories, lifecycle, public capability assembly, private instance context and step coordination, not system implementations. systems/ explicit sequencing/coordinator (6.14), owner systems in domains. Structural graph under construction/ candidate, not duplicate root data. Folder tree §5: only core leaves chosen now; actual domain subtrees 6.11–27. No global contracts/types/shared/utils or mandatory class hierarchy. Keep public contract leaf imports independent from implementation; no internal root barrel.

Основания: ARCH-MD14; ARCH-CO02/19; ARCH-ENG18; Blind codeStyle.

Проверка: 6.11–27/38/41 full tree and DAG.

### 6.10.20. Internal Dependency Direction (ARCH-GAME20)

Alternatives: Domain modules import game facade; cycles for signals/energy; core context imports itself.

**Принято:** Core implementation composes owner modules; lower domain logic receives narrow values/capabilities and never imports Game core implementation, root public index or higher-level execution coordinator. Core public types may aggregate owner-defined leaf contract types, but owner modules cannot import that aggregate. systems/ execution imports domain public internal contracts/operations and receives context, no reverse imports. Do not finalize all sibling gameplay edges before domain design. Where two domains exchange data, coordinator passes explicit inputs/results rather than cyclic imports. Proposed coarse dependency DAG §5 abstract only; actual file/type graph 6.41. Engine accesses only via @engine public entry.

Основания: ARCH-MD14/18; ARCH-CO02/03; ARCH-ENG04.

Проверка: 6.14/41 graph audit; 9/12 actual checks.

### 6.10.21. Ownership & Technical Mapping (ARCH-GAME21)

Alternatives: Expose ECS/Physics to Match; technical handle is part ID; shared mutable world.

**Принято:** Each full or limited instance owns needed technical worlds and semantic stores for scope. Game defines stable domain identity, mappings, construction/functional graphs, component state, command queues, logical time, mode, history. ECS/Physics independent technical resources owned by Game, no import between them. Game maps technical results and coordinates coherent mutation; no duplicate authoritative data (physical pose from solver plus derived part pose as appropriate). Exact world/component field ownership 6.11/14/17. Multiple independent Game instances with shared immutable definitions only; disposal one doesn't affect another.

Основания: ARCH-CO01/05/06; ARCH-ECS02/16; ARCH-PHY03/16; TS-EC10.

Проверка: 6.11/17/39 two worlds and mapping tests.

### 6.10.22. Failure, Disposal & Diagnostics (ARCH-GAME22)

Alternatives: Swallow exceptions; call native free twice; show localized error inside Game.

**Принято:** Expected input/domain/lifecycle failure stable local reason result; unexpected integrity failure faulted, no further simulation. Public safe status identifies fault without raw SDK stack or hidden participant data; internal cause available only via appropriate diagnostic contract. Dispose blocks new work, invalidates subscriptions/refs, releases owned technical resources in dependency order, clears queues/history/stores; repeat safe without duplicate free, cleanup failures explicit. No global logging, wall-time profiling, UI messages or external telemetry. Creating owner responsible for releasing late factory result if abandoned. No recovery guarantee from every native fault.

Основания: ARCH-CO10–16; ARCH-PHY25; ARCH-TIME20.

Проверка: 6.39/11 partial init, release, fault behavior.

### 6.10.23. Compatibility & Trust Boundary (ARCH-GAME23)

Alternatives: API typing is authorization; config/DTO from external automatically valid; public arbitrary native restore.

**Принято:** Semantic input validation independent of source; TS readonly/types not runtime protection. Versioned data contracts for portable state/Blueprint and compatible checkpoints, not necessarily semantic version each internal method. Participant identity in command is a gameplay identifier, not proof of external authentication. External integration must enforce who can invoke which capability; Game enforces domain permissions/available scope, not transport authentication or anti-cheat. No assumption arbitrary same-process consumer cannot inspect JS memory. Exact schema and external trust rules 6.13/24–27/7.

Основания: ARCH-CO04/07/19; ARCH-PR15; TS-SS08–10/17.

Проверка: 6.27/7 security boundary review, 11 negative tests.

### 6.10.24. Verification & Handoff (ARCH-GAME24)

Alternatives: Count design as implementation; mock all physics; add packages or scaffold now.

**Принято:** Plan headless factory/step, independent instances, same semantic inputs from different consumer fixtures, tick and lifecycle gates, invalid commands/config, participant state filtering, bounded history, restore next step, partial creation/cleanup, public API and transitive dependency tests. Real bitECS/Rapier compatibility and feasibility gates unchanged. No source/config/package/test implementation on 6. Core API operation names and coarse layout design, not final signatures; detailed contracts in 6.11–27, complete tree/graph 6.41/42. No network authority, sync or prediction design before 7.

Основания: ARCH-PR17/18; ARCH-MD17–20; TS-GE16.

Проверка: 6.39/41/42 and 9/11/13 practical gates.

## 5. Projected file organization

```text
game/
├── src/
│   ├── game/
│   │   ├── game.types.ts              # public capability aggregate contracts
│   │   ├── gameConfig.types.ts        # instance creation configuration
│   │   ├── validateGameConfig.ts       # orchestration of owner validators
│   │   ├── gameLifecycle.types.ts     # status, lifecycle operation outcomes
│   │   ├── createGame.ts              # full factory
│   │   ├── createGameFromParticipantState.ts  # limited factory
│   │   ├── createGameFromSnapshot.ts  # compatible trusted full checkpoint factory
│   │   ├── gameInstance.ts            # private composition/capability assembly
│   │   ├── gameContext.types.ts       # private composition context, not universal service locator
│   │   ├── gameLifecycle.ts           # readiness, pause/resume/fault/disposal
│   │   └── gameStep.ts                # controlled step/commit coordination
│   ├── world/                       # 6.11
│   ├── definitions/                 # 6.12
│   ├── participants/                 # 6.13
│   ├── commands/                     # 6.13
│   ├── events/                       # 6.13
│   ├── systems/                      # 6.14 explicit execution sequence
│   ├── character/                    # 6.15
│   ├── interaction/                  # 6.15
│   ├── construction/                 # 6.16/6.17
│   ├── machines/                     # 6.18
│   ├── energy/                       # 6.19
│   ├── signals/                      # 6.20
│   ├── automation/                   # 6.20
│   ├── combat/                       # 6.21
│   ├── damage/                       # 6.21
│   ├── anomalies/                    # 6.22
│   ├── environment/                  # 6.23
│   ├── modes/                        # 6.23
│   ├── blueprints/                   # 6.24
│   ├── state/                        # 6.25/6.27
│   ├── history/                      # 6.26
│   └── index.ts                     # @game explicit public entry
├── tests/                           # owner-local unit and integration tests
├── tsconfig.json                    # separate headless context per 6.2
└── AGENTS.md                        # future rules/docs per 6.40
```

Core leaf paths proposed here, not source scaffolding; combine small leaves if justified while preserving responsibility. Public capability aggregate contracts may import leaf owner contracts; lower modules must not import aggregate game.types.ts or private gameContext.types.ts. gameContext is composition-private; pass narrow dependencies to systems, no broad god-context in domain. Domain-local validators remain owners; core validates integration and delegates. No domain folder required until its actual responsibilities designed. No game/package.json per 6.2.

### Coarse dependency direction

```mermaid
flowchart TD
  I["@game / index.ts"] --> F["game factories / public types"]
  I --> C["public owner contracts (selected)"]
  F --> K["private composition / lifecycle / step"]
  F --> C
  K --> S["systems coordinator"]
  K --> D["domain implementations"]
  K --> C
  K --> E["@engine"]
  S --> D
  S --> C
  D --> C
  D --> E
  C --> E
```

Here C is a conceptual grouping of owner-local leaf semantic contracts, not a folder or shared package; C→Engine restricted to necessary neutral types/values (public Game API never technical world capabilities). D is grouping of domain implementations. This is only coarse graph, not blanket permission for sibling imports. Individual cross-domain dependencies refined in 6.11–27; mutual data exchange mediated by explicit coordinator inputs/results, not cycles. Root barrel only external entry, no inward import. systems never imported from owner domain implementations. Private core cannot leak broad context into domain contracts. Game may use only approved neutral dependencies under ARCH-MD16 and owner-specific need; no new library.

## 6. Game configuration and creation

| Configuration area | Meaning | Owner |
| --- | --- | --- |
| Mode/rule settings | Selected valid mode, goals/permissions/resource policy | modes |
| Environment | Compatible facility/scenario definition | environment/definitions |
| Participants | Initial gameplay IDs and applicable rule properties | participants |
| Catalog | Valid definitions/version and available component set | definitions |
| Simulation | Validated rate/substeps and applicable physical configuration | game/world with Engine technical validation |
| Initial scenario | Semantic initial state/placement as permitted | world/modes/environment |
| Seed if used | Explicit deterministic input with domain-owned RNG state | Game owner defined in 6.14/25 |
| History policy | Optional instance maintenance cadence and bounds, not mode rule | history |

Not final DTO fields; no transport, app or browser parameters. Full instance creation from validated complete initialization differs from full checkpoint restoration and limited initialization. All factories async candidates because physics readiness may require WASM preparation. Validation before acquisition where possible, explicit owner cleanup on failure. Game makes independent normalized config; share immutable catalog only under verified ownership.

```mermaid
flowchart TD
 A["Creation request"] --> V["Validate / normalize inputs"]
 V --> P["Prepare technical runtime"]
 P --> W["Acquire independent ECS and Physics"]
 W --> D["Compose domain owners and mapping"]
 D --> C["Validate coherent initial state"]
 C --> R["Return ready instance"]
 V -. failure .-> X["Explicit creation failure / cleanup"]
 P -. failure .-> X
 W -. failure .-> X
 D -. failure .-> X
 C -. failure .-> X
```

Fresh create commits tick 0 before return. Full checkpoint factory returns validated captured tick, not reset to zero. Limited factory initializes the declared available state/time, not fabricated full initial world. No mandatory separate Engine object; actual resource acquisition follows dependency order. No Game publishes half-initialized capability. No implicit start/loop on import/creation.

## 7. Public capability inventory

Design names, not implemented signatures. Owner contracts for command, event, state, checkpoint, history, definitions, participant IDs live with their respective modules. Public exports explicitly assembled in @game. No global generic Result required.

| API candidate | Full | Limited | Contract |
| --- | --- | --- | --- |
| createGame(config) | factory | — | Create fresh complete instance |
| createGameFromSnapshot(checkpoint, options) | factory | — | Restore compatible trusted full state into new instance |
| createGameFromParticipantState(availableState, context) | — | factory | Initialize only available information |
| getStatus() | yes | yes | Safe lifecycle/status; no hidden domain data |
| getConfig()/getTime() | yes | scope-safe | Read-only metadata; no hidden config fields |
| submitCommand(command) | yes | subject to scope | Explicit admission, not applied guarantee |
| step() | yes | only supported calculations | Exactly one coherent fixed tick if completed; explicit rejection/fault |
| getParticipantState(participantId) | yes | only permitted scope | Game derives or returns available information, never widens scope |
| subscribeParticipantEvents(participantId, listener) | yes | only permitted scope | Filtered committed events, unsubscribe |
| getState()/subscribeEvents(listener) | full-only | — | Full read data/events, not raw ECS, not default UI capability |
| captureSnapshot() | yes | — | Independent compatible continuation checkpoint |
| restoreSnapshot(checkpoint) | ready/paused | — | Controlled full replacement |
| applyParticipantState(state) | — | ready/paused | Separate validated available-state update |
| getHistoryInfo()/getHistorySnapshot(tick)/clearHistory() | optional configured | separate scoped contract if designed | Bounded retained checkpoints, no invented full data |
| pause()/resume() | yes | yes | Explicit lifecycle gating; no scheduler |
| dispose() | yes | yes | Explicit lifetime release |

Blueprint and pure definition operations owner-local and refined 6.12/24. Full read state vs full restorable snapshot distinct. Limited read metadata and diagnostic state must not leak unavailable facts. Limited step does not promise global exact simulation or prediction; sufficient local calculations and partial state advancement contract 6.27, subject to verification. Reject unsupported computation rather than label hidden unknown results complete. Full step and limited supported step share rules; no network flags. A full capability is trusted in-process API, not for untrusted remote callers. External caller identity/authentication/authority defined outside Game in stage 7.

Illustrative types (names selected as design candidates, not final TS declarations):

```ts
type tGameStatus = 'ready' | 'paused' | 'faulted' | 'disposed';

type tGameStepResult =
  | { readonly kind: 'completed'; readonly completedTick: number }
  | { readonly kind: 'rejected'; readonly reason: tGameStepRejection }
  | { readonly kind: 'faulted'; readonly reason: tGameFaultReason };

interface iGameCommon {
  getStatus(): tGameStatus;
  getTime(): iGameTimeResult;
  submitCommand(command: iGameCommand): tGameCommandAdmission;
  step(): tGameStepResult;
  pause(): tGameLifecycleResult;
  resume(): tGameLifecycleResult;
  dispose(): tGameDisposeResult;
}

interface iGame extends iGameCommon {
  captureSnapshot(): tGameCaptureResult;
  restoreSnapshot(snapshot: iGameSnapshot): tGameRestoreResult;
  // Full state, participant projection, event and history contracts.
}

interface iLimitedGame extends iGameCommon {
  applyParticipantState(state: iParticipantState): tGameApplyStateResult;
  // Scope-safe read and event contracts, no full checkpoint API.
}
```

Unspecified result/payload types intentionally owner-designed later. getTime result handles unavailable coherent state when faulted/disposed; status always safe. Completed variant may carry neutral delivery diagnostics separately; not a false rejected step after commit. Factories return explicit success capability or failure, no fabricated ready state. Exact readonly type names, factory result unions and operation signatures refined with consumers; not an API for code generation now. No optional raw world or generic setState.

## 8. Lifecycle and step boundary

```mermaid
stateDiagram-v2
  [*] --> Initializing
  Initializing --> Ready: valid creation
  Initializing --> CreationFailed: cleanup
  Ready --> Paused: pause
  Paused --> Ready: resume
  Ready --> Faulted: unexpected integrity fault
  Paused --> Faulted: unsafe maintenance fault
  Ready --> Disposed: release
  Paused --> Disposed: release
  Faulted --> Disposed: release
  CreationFailed --> [*]
  Disposed --> [*]
```

Initializing is factory-local; unsuccessful creation not a usable Game. Ready means explicit step allowed subject to domain phase and sufficient data. No automatic progression. Mode phase independent (e.g. Sandbox ongoing, Arena build/battle/result); exact transitions 6.23. Pause is explicit Game gate; external runner may also stop scheduling without changing Game status. No implied global pause from local menu. Baseline no manual step or new gameplay admission while Game paused; resume to step; pending state preserved. Read/capture/restore allowed in paused if coherent and capability valid. No in-place faulted restore baseline; recover by creating compatible replacement and disposing faulted instance. Disposed terminal; repeat disposal safe. Lifecycle/maintenance operation reentrant during protected mutation/publication rejected.

| Operation | Ready | Paused | Faulted | Disposed |
| --- | --- | --- | --- | --- |
| Safe status/diagnostics | yes | yes | yes | yes |
| Ordinary coherent read | yes | yes | no | no |
| Submit gameplay intent | conditional | no | no | no |
| Step | conditional | no | no | no |
| Capture/restore or scoped apply | conditional | conditional | no | no |
| Pause | yes | no-op or explicit already-paused result | no | no |
| Resume | already-ready result | yes | no | no |
| Dispose | yes | yes | yes | safe repeated call |

Conditional = actual scope, domain rules and safe boundary. Result semantics for idempotent pause/resume refined; no silent changes. Queries not permitted on incoherent faulted live world. Read-only last-good snapshot held independently may be used by external owner as stale; not current Game truth.

Step: preflight next tick and lifecycle → select/validate pending intents → explicit ordered domain/technical operations (6.14) → physics substeps → controlled structural/domain consequences → verify coherent boundary → commit completedTick → publish independent events/projections. This is responsibility sketch, not final system schedule. Step rejection without mutation does not advance; unexpected partial mutation faults. Publication failure after commit must be distinguished from step failure. No automatic retries, external clock or network callbacks. Match runner subtracts accumulated dt only after confirmed completed step.

## 9. Ownership and interaction

| Area | Game responsibility | External access |
| --- | --- | --- |
| Instance resources | Own ECS, Physics and domain stores, release in dependency order | Factory/lifecycle capabilities only |
| Identity and relations | Stable domain IDs, mappings and graphs | Semantic IDs in approved DTO |
| Configuration / rules | Validated mode, environment, catalog, simulation config | Scope-safe metadata |
| Participants / control | Membership, permissions, held/discrete intent semantics | Source-agnostic commands |
| Simulation | Logical time, phase sequence, controlled changes | Explicit step |
| Results/events | Domain facts, filter by availability | Scoped subscription/read |
| Full snapshot / history | Capture, bounded retention and compatible restore | Full maintenance capability |
| Limited data | Validated available state and controlled updates | Limited capability |
| Blueprints | Semantic description/validation/recreation | Pure queries and controlled operations |
| Device/connection/clock/UI/storage/render | Not Game | External modules |

```mermaid
flowchart TD
  T["Standalone tests / bots / replay / external integration"] --> API["@game semantic public API"]
  API --> G["Owned Game instance"]
  G --> D["Domain owners and systems"]
  G --> E["Owned Engine technical worlds"]
  G --> H["State / history"]
  G -. "independent scoped results" .-> T
```

Data flow is not import reversal. Full/limited read and execution capabilities determined by actual data and permissions, never consumer origin. Two instances can coexist with identical logical IDs in their own domains; technical token scope prevents cross-world writes. Exact stable ID semantics 6.11. Do not expose technical world handles to App/Match/Presentation. External Match owns orchestration and receives lifetime only by explicit transfer; UI gets restricted Match read/intents and Presentation gets projection only.

## 10. State operations and trust

| Operation | Input | Guarantee / limitation |
| --- | --- | --- |
| Capture full checkpoint | Coherent full Game | Independent required continuation data, not portable Blueprint |
| Full restore | Compatible trusted full checkpoint | Prepare/validate/swap at safe boundary; preserve original where feasible |
| Create from checkpoint | Compatible trusted full checkpoint | New owned complete instance, captured tick |
| Derive participant state | Full state + allowed participant context | Only data permitted by Game rules |
| Initialize limited instance | Compatible available state + needed public definitions | No hidden facts or complete-world guarantee |
| Apply available state | Compatible scoped data | Controlled update, distinguish unavailable vs destroyed |
| History read | Configured retained tick | Explicit found/missing, independent retained data |
| Blueprint recreate | Valid description + current context | Validate rules/resources/topology; no state overwrite |

No generic public patch or arbitrary deserialization of live Game. Full snapshot requires actual solver continuation and mapping evidence; native payload trusted/version-bound. Scope validation does not authenticate external sender. Limited-state update semantics, availability changes and temporal alignment are 6.27, no network packet/delta/prediction/reconciliation design here. Do not duplicate rule implementations for scope: each owner explicitly checks data sufficiency and returns supported result/unknown/rejection per contract. Unknown collider/forces can invalidate local dynamics, not assume equality with complete world. Full restore candidate ownership, history branch and event replay policy 6.26; external clock/generation rebase outside Game.

## 11. Verification and handoff

| Future check | Expected result |
| --- | --- |
| Import @game headless | No UI, DOM, Node, transport or renderer type/runtime closure; no automatic world |
| Create fresh Game | Complete validated tick 0, no implicit loop |
| Invalid config or failed runtime/world acquisition | Explicit creation failure; no partial instance/leak |
| Two Game instances | Independent mutable state, dispose one leaves other valid |
| Equivalent commands from test/bot/external fixture | Same semantic handling under same data/config, no source branch |
| Invalid participant/command/lifecycle | Explicit rejection, no gameplay mutation |
| Step ready vs paused/faulted/disposed | Exact completion or rejection; no false advancement |
| Fault mid-tick vs subscriber fault after commit | Separate outcomes; no unsafe repeat |
| Full vs limited capability | No full checkpoint from incomplete scope; runtime misuse rejected |
| Insufficient data in limited calculation | Explicit unsupported/unknown, no invented state |
| Projection and event filtering | No unavailable entity or reason leak |
| Capture/restore and next-step | Independent checkpoint; compatible mapping/time/pending state |
| Invalid restore or apply | No false success; original preserved where guaranteed or fault |
| History memory limits | Bounded retained state, no mutable aliases |
| Blueprint recreation | Current domain permissions and budget applied |
| Dispose/late creation | Correct owner cleanup, repeat safe, stale refs invalid |
| Real solver/ECS workload | Actual compatibility and critical feasibility measured later |

Tests planned, not run. 6.11 world/entities/mappings, 6.12 definitions, 6.13 participants/commands/events, 6.14 ordered systems, 6.15–24 gameplay, 6.25–27 state/history/scope, 6.33 external Match, 6.39 verification, 6.41 final file/contract/DAG inventory, 6.42 review. Stage 7 chooses networking. No source/config/dependency edits here.

## 12. Risks

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-GAMER01 | Source/Host/Client/transport concepts enter Game | Critical | ARCH-PRR01, TS-GE10 | 6.33/7/12 |
| ARCH-GAMER02 | Full and limited implementations diverge in gameplay rules | Critical | ARCH-PR03/11 | 6.27/11 |
| ARCH-GAMER03 | Limited data treated as complete simulation or hidden facts invented | Critical | ARCH-CO17, Blind scope principle | 6.27/7 |
| ARCH-GAMER04 | Full capability or hidden events leak through App/Presentation | Critical | ARCH-MD07/08, ARCH-COR12 | 6.27/33/35 |
| ARCH-GAMER05 | Public raw ECS/Physics refs or mutable state bypass rules | Critical | ARCH-COR02/11 | 6.11/25/39 |
| ARCH-GAMER06 | Factory publishes partial state or leaks acquired resources | Critical | ARCH-COR07, ARCH-ENGR05 | 9/11 |
| ARCH-GAMER07 | Shared mutable instances/catalog/cache corrupt other Game | Critical | ARCH-COR08 | 6.11/12/11 |
| ARCH-GAMER08 | Step completion confused with admission or subscriber error | Critical | ARCH-TIMER02/11 | 6.13/14/33 |
| ARCH-GAMER09 | Lifecycle fault allows unsafe advancement or read | Critical | ARCH-COR04 | 6.14/26/11 |
| ARCH-GAMER10 | Full checkpoint misses mappings/time/pending state | Critical | ARCH-COR05, ARCH-PHYR05/06 | 6.25/26/11 |
| ARCH-GAMER11 | Arbitrary incompatible native bytes accepted as safe restore | Critical | TS-SS17 | 6.25/26/7 |
| ARCH-GAMER12 | Scope update confuses unavailable with destroyed entity | Critical | ARCH-PR11 | 6.27 |
| ARCH-GAMER13 | Game stable ID coupled to technical handle | Critical | ARCH-ECSR01/08 | 6.11/17 |
| ARCH-GAMER14 | External identity supplied in command mistaken for authentication | Critical | ARCH-PR15 | 6.13/7 |
| ARCH-GAMER15 | God context, aggregate type imports or cycles | High | ARCH-MD14/18 | 6.14/41 |
| ARCH-GAMER16 | Pause/menu/mode phase conflated | High | ARCH-TIMER13 | 6.23/33/7 |
| ARCH-GAMER17 | Unbounded history or per-frame full capture | High | ARCH-COR13 | 6.26/39 |
| ARCH-GAMER18 | Config/version mismatches or mutable aliases | High | ARCH-COR02/15 | 6.12/25 |
| ARCH-GAMER19 | Mode-specific duplication of common mechanics | High | TS-GE11, GD-GM01 | 6.23 |
| ARCH-GAMER20 | Blueprint bypasses resource/rule validation | High | GD-MVP17, ARCH-CO18 | 6.24 |
| ARCH-GAMER21 | API overdesign/unused generic framework | High | ARCH-PR16 | 6.41 |
| ARCH-GAMER22 | Design mistaken for verified implementation | High | ARCH-PR17 | 9/11/13 |

22 new records, 14 critical and 8 high, all open. Overlap with prior records possible; not discovered defects.

## 13. Result

24 decisions ARCH-GAME01–ARCH-GAME24. Independently selected full/limited factory/capability split, ready/paused/faulted/disposed instance status, no mandatory start, paused admission/step rejection, baseline fault recovery via replacement, public core paths and coarse dependency direction. Full checkpoint/available-state distinction from Blind preserved; exact limited calculation sufficiency, participant projection, history and version schema remain open until 6.25–27. No network authority or sync model chosen. Abstract coarse graph checked; actual source graph and SDK/runtime behavior not verified. No implementation, install, build, test, empty scaffolds or Blind changes. Next: 6.11 Game World & Entities.
