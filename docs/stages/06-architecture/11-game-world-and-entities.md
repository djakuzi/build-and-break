# 6.11 — Game World & Entities

**Проект:** Rivet Paradox.
**Блок:** Game Foundation, 2/5.
**Дата:** 2026-12-06.
**Статус:** проектирование предметного мира и identity; не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Contracts](04-contracts-and-ownership.md), [Engine Core](05-engine-core.md), [Math](06-mathematics-and-geometry.md), [ECS](07-ecs-architecture.md), [Physics](08-physics-architecture.md), [Time](09-time-and-simulation-infrastructure.md), [Game Core](10-game-core-and-public-api.md), [ECS Tech Stack](../05-tech-stack/07-ecs-and-game-core-libraries.md), [Construction](../02-game-design/04-construction-system.md), [Components](../02-game-design/05-components-and-materials.md), [Character](../02-game-design/02-character.md), [Damage](../02-game-design/11-damage-and-destruction.md), [Environment](../02-game-design/13-environment.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define logical Game World, entity identity, registry, owner-local components, storage, spatial/physical mapping, factories and controlled removal, lifecycle and checkpoint remapping. Preserve independence from source/transport/presentation. No final domain schemas or topology/load algorithms, no implementation.

## 2. Evidence and alternatives

| Source | Finding | Adaptation |
| --- | --- | --- |
| [Blind game-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Game owns entities, components, gameplay state; Engine technical ECS/physics; full vs participant state | Preserve ownership, adapt to compound constructions and domain graphs |
| [Blind game/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/src/index.ts) | Actual type-only mode exports | No implemented entity registry or factory to copy |
| TS-EC03–12 | Stable domain IDs, world-local stores, hybrid ECS, graph and physical group mappings | Specify concrete initial identity and association model |
| GD-B01/04/05, GD-CM01 | Composition, multiple paths, individual parts and capabilities, definition/instance split | No tree or inheritance model |
| GD-DD03/05/06/15, GD-ENV01/03 | Individual damage, destructible connections, capability-based environment and independent worlds | Separate object lifetime, capability failure and technical representation |

Alternatives: A class-based GameObject hierarchy; B raw ECS world as all game state; C physics scene as authoritative game object tree; D domain-owned world with hybrid ECS and explicit physical mapping. **Selected D.** Blind provides target architecture, not working implementation. No changes to selected libraries or GDD.

## 3. Invariants

One Game owns each world and technical resources. Stable entity identity is not eid, native handle, definition ID, group ID or Blueprint local ID. Numeric IDs scoped to logical world timeline; live access additionally scoped to instance/incarnation. Each live addressable entity has one ECS token baseline; physical mapping optional and not 1:1. No duplicated authoritative pose/graph facts. Domain owners write their state, world handles technical mechanics. No public arbitrary mutation. Create/remove/restore only coherent boundaries; no hidden data invented in limited world.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-WORLD01 | Domain World Scope |
| ARCH-WORLD02 | Semantic Entity Model |
| ARCH-WORLD03 | Stable Entity ID Representation |
| ARCH-WORLD04 | Allocator & Timeline Scope |
| ARCH-WORLD05 | Runtime Reference Scope |
| ARCH-WORLD06 | Entity Registry & ECS Mapping |
| ARCH-WORLD07 | Definition, Instance & State |
| ARCH-WORLD08 | Component Ownership & Registration |
| ARCH-WORLD09 | Storage & Single Writer |
| ARCH-WORLD10 | Spatial Representation |
| ARCH-WORLD11 | Physical Association & Cardinality |
| ARCH-WORLD12 | Rigid Groups & Domain Relations |
| ARCH-WORLD13 | Entity Creation Factories |
| ARCH-WORLD14 | Creation & Coherent Commit |
| ARCH-WORLD15 | Removal, Destruction & Lifetime |
| ARCH-WORLD16 | Lookup, Query & References |
| ARCH-WORLD17 | Mutation and Invariants |
| ARCH-WORLD18 | Full Snapshot & Restore |
| ARCH-WORLD19 | Limited World & Unknown Entities |
| ARCH-WORLD20 | Resource Bounds & Performance |
| ARCH-WORLD21 | World File Structure & Dependencies |
| ARCH-WORLD22 | Verification & Handoff |

### 6.11.1. Domain World Scope (ARCH-WORLD01)

Alternatives: ECS equals Game World; Physics equals world; independent copies of simulation.

**Принято:** Game World is the aggregate of entity identity, composition, spatial representation and necessary technical resources; Game instance owns its lifetime. World is not the whole Game: participants, modes, command queues, domain graphs, definitions, time and history have separate semantic owners. World coordinates entity-level technical acquisition and mappings, never owns all gameplay rules. One world per initial Game instance, separate instances for independent simulations; no scene/renderer or network context.

Основания: GD-ENV01; TS-EC04/06/10/12; ARCH-GAME02/21; Blind game-flow.

Проверка: 6.14/23/25/41 owner inventory..

### 6.11.2. Semantic Entity Model (ARCH-WORLD02)

Alternatives: Class hierarchy of GameObject; every datum ECS entity; one object equals body.

**Принято:** Entity is an addressable live gameplay object identified independently of representation, with a semantic kind and composed state/capabilities. Candidate kinds character, part, environmentObject, projectile, field when independently addressable, other gameplay object only on actual need. No mandatory base class, per-entity update methods or inheritance by physical type. MVP does not require every possible kind. Participants, definitions, graph edges and assembly groups are not automatically entities; separate domain records. Entity classification is not a capability or permission rule.

Основания: GD-CM01/02; GD-B01/05; GD-ENV03; TS-EC06/12.

Проверка: 6.12/15–24 actual schemas and kinds..

### 6.11.3. Stable Entity ID Representation (ARCH-WORLD03)

Alternatives: Raw eid/native handle; global UUID; string from time/device.

**Принято:** Select positive safe integer Game-local tEntityId, 0 invalid; nominal/branded TypeScript type candidate plus runtime validation of numeric range and kind. One entity ID namespace per logical world timeline, monotonically allocated, no ID reuse after deletion within that timeline. Narrow kind IDs (e.g. tPartId/tCharacterId) refer to same entity ID, validated against kind, not second allocator. ParticipantId, DefinitionId, ConnectionId and Blueprint local IDs distinct semantic namespaces owned by respective domains. No wall time, random ID package, transport or global counter. Number DTO encoding candidate, not wire schema. IDs not array indexes or authentication.

Основания: TS-EC03/16; ARCH-CO06; ARCH-ECS03/04; TS-GE07.

Проверка: 6.13/17/24–27, type/shape and wrong-kind tests..

### 6.11.4. Allocator & Timeline Scope (ARCH-WORLD04)

Alternatives: Recycle deleted IDs; restore counter from largest live ID; global IDs across all instances.

**Принято:** Game-owned world-local allocator with persisted next allocation position (or explicit exhausted state), check bounds and reservation before mutation; gaps allowed, never recycle rejected reservations within active timeline. Initial next=1 candidate, allocate monotonically, reject exhaustion before mutation. Snapshot stores allocator state, not derive from max live ID (deleted IDs matter). Fresh world/independent instance may use same numbers; restore may intentionally fork logical timeline and reuse numbers from abandoned future, not same timeline. Candidate generation-bound reference admission below prevents stale runtime targets. No global uniqueness or cross-branch identity guarantee. Other domain allocator states 6.13/17/25.

Основания: ARCH-CO01/06; TS-EC03/14; ARCH-TIME18.

Проверка: 6.25/26 next allocation, deleted max ID and exhaustion tests..

### 6.11.5. Runtime Reference Scope (ARCH-WORLD05)

Alternatives: Numeric ID alone globally valid; prevent reuse by breaking checkpoint continuation; persist opaque token.

**Принято:** Distinguish stable numeric identity in checkpoint from live runtime reference context. Each world incarnation has an opaque instance/generation guard, renewed on successful full replacement, limited-state replacement when identity interpretation changes, disposal invalidation. Same ID across ordinary physical topology rebuild keeps semantic identity; technical refs independently invalidated. Live retained references and requests derived from old views must be scoped to current instance/generation at admission (separate context or scoped capability, not field encoding a source); stale generation rejected even if numeric ID exists. Snapshot-restored pending commands revalidated and bound to restored candidate, not treated as external old-view requests. Exact API/generation representation and handling of retained updates within same incarnation 6.13/26/27; no persisted runtime token or network epoch decision. A bare ID valid only relative to explicitly selected current world, not proof of origin.

Основания: ARCH-CO06; ARCH-TIME18; ARCH-GAME14/15/23.

Проверка: 6.13/26/27 stale future-ID and cross-instance tests..

### 6.11.6. Entity Registry & ECS Mapping (ARCH-WORLD06)

Alternatives: Mirror full entity objects in Map and ECS; expose raw ECS; use array by stable ID.

**Принято:** World-owned private registry maps tEntityId to live technical ECS ref, semantic kind and minimal metadata only; reverse ECS ref→ID for extraction. Canonical kind/definition metadata stored once, not duplicated as authoritative ECS field; optional derived kind query tags explicitly maintained from registry if justified. All addressable live entities use one ECS token baseline, including nonphysical field/projectile if actually needed; no requirement of body. Engine membership/store is technical, Game registry defines durable identity. Registry Map/Set with checked existence; no sparse allocation keyed by stable ID. Public queries project semantic DTOs only.

Основания: ARCH-ECS02–08/16/17; TS-EC03/04/06.

Проверка: 6.14 composition, bijection and no duplicate data tests..

### 6.11.7. Definition, Instance & State (ARCH-WORLD07)

Alternatives: Copy catalog into every object; mutable shared definition; behavior based on catalog category.

**Принято:** Separate immutable validated definition (type properties/capabilities), instance configuration (allowed overrides), current mutable domain state and runtime representation. Registry holds definition reference where applicable; actual definitions/catalog 6.12. Effective shape/mass/capability values derived from definition+validated config+state where allowed, not independent editable duplicate facts. ECS components describe technical composition of domain state, not physical catalog parts. Domain owner decides capability activation vs existence vs current failure; do not remove an entire part because a functional capability is damaged.

Основания: GD-CM01/02/06/09/12; GD-DD03/06; TS-EC12.

Проверка: 6.12/16/19/21 config, damage and compatibility..

### 6.11.8. Component Ownership & Registration (ARCH-WORLD08)

Alternatives: Global mutable components; universal component.ts with every domain schema; ECS component per catalog item.

**Принято:** Domain modules declare component semantics and typed descriptor near owner; world composition registers per-world tokens through Engine ECS. Common world spatial/configured representation contracts in world/; character, construction, energy, signals, damage etc own their data components. No single global schema bag or per-class component arrays. Registry of component registrations is instance-local and built from explicit owner contributions at composition, no runtime discovery/decorators. Lower world implementation consumes narrow generic registration/factory inputs, never imports higher domain modules. Domain may use world public internal contracts and @engine as needed under later graph; no reverse import.

Основания: ARCH-ECS06–10; ARCH-GAME19/20; ARCH-MD14.

Проверка: 6.12–14/41 registration graph and two-world tests..

### 6.11.9. Storage & Single Writer (ARCH-WORLD09)

Alternatives: All state in ECS; duplicate pose in Game Map and Physics; live mutable getters.

**Принято:** Use ECS for per-entity composition and suitable fields; AoS for sparse/structured values, SoA for measured numeric hot paths per ARCH-ECS08/09. World registry holds identity/mapping metadata only. Structural/mechanical/functional graph records, participants, definitions, mode/resources/history remain their owners outside ECS when appropriate. Solver owns dynamic body pose, velocity, contacts and actual mass properties; Game owns semantic config, local offsets, effects, damage and interpretation. Derived read caches cannot be mutated as second truth. Every field has one semantic owner/write phase; no global unrestricted context. Table §7 baseline, exact domain schemas 6.12–24.

Основания: ARCH-CO01/08; ARCH-ECS08/10/17; ARCH-PHY08; TS-EC05/10–12.

Проверка: 6.14 write matrix; 11/13 measured storage..

### 6.11.10. Spatial Representation (ARCH-WORLD10)

Alternatives: Every entity requires transform and physics body; duplicate world pose for rigid members; graph hierarchy implies transform tree.

**Принято:** Use discriminated spatial binding candidate: none (nonspatial), independent semantic pose (non-solver object), body binding (technical body and local bodyFromEntity offset), part of shared body (same technical form with separate local offsets). A body-bound entity's world pose derived from solver worldFromBody × bodyFromEntity; collider offset bodyFromEntity × entityFromCollider. No persistent second authoritative world transform. Static environment can use fixed body or semantic pose with explicit technical mapping; field/trigger sensors not mandatory dynamic bodies. Frame convention inherited Math, actual field/character policies later. Cache by world revision/phase only if needed, invalidate on pose or mapping change/restore.

Основания: ARCH-MATH05/10; ARCH-PHY05/07/16; TS-EC10.

Проверка: 6.15/17/22/23 frame and pose tests..

### 6.11.11. Physical Association & Cardinality (ARCH-WORLD11)

Alternatives: One entity equals one collider/body; raw handle on public DTO; body belongs to each part.

**Принято:** World-private physical mapping associates entity IDs and role/local shape keys with technical body/collider refs. Many parts→one body; one entity→zero/multiple colliders and, when later justified (e.g. ragdoll), multiple bodies with explicit role; no universal assumption of 1:1. Baseline MVP part uses one main body binding, possibly multiple colliders. Collider reverse mapping uniquely identifies semantic owner/role or explicitly environment surface/static geometry association; no unclassified hit silently used as part. Body reverse mapping can resolve group/set of members, not arbitrary chosen part. Joint association belongs structural/mechanical connection owner with technical refs and endpoints; no native ref in public data or portable checkpoint. World owns technical association mechanics, construction owns group membership and connection semantics; avoid duplicate editable graph membership.

Основания: TS-EC10; GD-B01/05; ARCH-PHY04/16; ARCH-ECS16.

Проверка: 6.17/21 ray/contact, multi-collider, aggregate mapping tests..

### 6.11.12. Rigid Groups & Domain Relations (ARCH-WORLD12)

Alternatives: Rigid assembly is parent entity; every graph edge an ECS relation; group ID replaces part ID.

**Принято:** Construction owns structural graph, rigid grouping and mechanical connection data, functional networks own own edges. World accepts explicit physical binding plans from domain/coordinator; does not discover grouping by proximity or graph rules. Group identity if required selected in 6.17, not a second entity ID or solver handle. Entity survives split/merge if gameplay object survives; replace mappings/local frames and derived caches only. Logical groups, constructions and assemblies not mandatory ECS entities. No assumptions about graph acyclicity, one parent or functional edge deletion on structural break.

Основания: GD-B01/04/05; TS-EC09–11; ARCH-PHY17/18; ARCH-GAME21.

Проверка: 6.17/19/20 topology and alternative path tests..

### 6.11.13. Entity Creation Factories (ARCH-WORLD13)

Alternatives: Generic spawn arbitrary raw components; all factory logic in world; public createEntity bypasses rules.

**Принято:** Owner-specific factories (character, construction part, environment, combat) validate semantic definition/config, allowed mode/permissions/resources and build typed technical creation plans. World lower-level internal create/register operation allocates ID/token, initializes registered state, acquires required technical resources and mappings, and returns internal outcome; domain/coordinator handles graph/resource commitments and events. No public unrestricted spawn/attach/delete access. Initial scenario, gameplay command and Blueprint recreation reuse domain validation/creation mechanics as appropriate, with explicit initialization context not source identity. Factory placement owner-local; no world→character/construction/combat import.

Основания: ARCH-GAME04/10/17/20; GD-B08; GD-MVP03/05/17; ARCH-CO10.

Проверка: 6.12/13/15/16/24 validate factory plans..

### 6.11.14. Creation & Coherent Commit (ARCH-WORLD14)

Alternatives: Publish entity immediately after eid allocation; assume solver operations transactional.

**Принято:** Preflight semantic plan, refs, bounds, capacity and required resources; stage candidate values and allocations, acquire technical resources in dependency order, record cleanup ownership. Complete registry, component membership, domain relationships and physical associations before coherent publication. Candidate may have private provisional entries during safe phase, not externally readable. On expected refusal no gameplay change; reserved ID gap allowed, allocator handling must be explicit and checkpointed (prefer reserve only after expected validation). If technical acquisition fails, release acquired resources, compensate only verified operations; unknown partial integrity faults Game. No step/query/public event during inconsistent topology. Actual resource debit/graph update ordering 6.14/16/17.

Основания: ARCH-CO09–11/14; ARCH-ECS11/20; ARCH-PHY17; ARCH-GAME09.

Проверка: 6.14/16/17 fault injection and no orphan resources..

### 6.11.15. Removal, Destruction & Lifetime (ARCH-WORLD15)

Alternatives: Delete ECS and assume cascade; mark destroyed=delete in all cases; removal equals loss of visibility.

**Принято:** Domain decides destroyed/disabled/debris/repaired/expired/removed semantics. Disable capability or detach part does not automatically remove entity. Permanent removal requires coordinated reference/relationship cleanup and affected physical rebuild: preflight dependencies, remove/update incident links and domain references per owner policy, remove/reassign appropriate colliders/joints/body without deleting surviving shared-body members, detach component data, invalidate registry mapping and technical refs, publish semantic event after commit. Actual order depends on resource ownership; capture event identifiers before invalidation. No generic cascade across every relation or implicit destruction on scope loss. Existing pending commands referencing removed ID reject or resolve per domain rules; no retarget to recycled entity.

Основания: GD-DD03/05/06/12/15; ARCH-ECS11/16; ARCH-PHY04/17; ARCH-GAME15.

Проверка: 6.13/17/21/27 removal and shared-body regression..

### 6.11.16. Lookup, Query & References (ARCH-WORLD16)

Alternatives: Expose technical queries directly; scan by visual mesh; rely on Map order.

**Принято:** Internal world lookup by stable ID, checked kind and current incarnation; map from technical hit refs to semantic owner with explicit missing mapping status. ECS selection by registered component membership for systems, convert to semantic IDs only where needed. Physics spatial queries for collision/clearance/hit candidates, Game rules for validity and availability. Independent public scoped read DTOs, no raw ECS/Physics refs or direct live mutable store. Significant order based on stable domain ID/explicit tie-break, not eid or incidental iteration order. Unknown/missing/inaccessible results separate internally; public filtered failure must not leak hidden facts. No mandatory custom spatial index; measure actual need.

Основания: ARCH-ECS12–14; ARCH-PHY15; ARCH-CO08/09; ARCH-GAME11/15.

Проверка: 6.13/16/21/27 query and information tests..

### 6.11.17. Mutation and Invariants (ARCH-WORLD17)

Alternatives: Public arbitrary ECS patch; edit membership during query; automatic observers drive rules.

**Принято:** World structural creation/removal/association change only in Game-controlled safe phase; domain data writes within owner phases and narrow capabilities. Use explicit plans/operations and coordinator, no universal command-buffer or transaction library. Validate local invariants before/after changes; verify comprehensive graph/mapping consistency at appropriate diagnostics/tests, not full O(N) scan unconditionally on every hot path. No reentrant callbacks during mutation, no publication until coherent commit. Failure taxonomy from 6.4/6.10; unexpected corruption faults world/Game, no false rollback guarantee.

Основания: ARCH-ECS13/18/20; ARCH-PHY10/17; ARCH-GAME09/22.

Проверка: 6.14 mutation/write matrix, partial failure tests..

### 6.11.18. Full Snapshot & Restore (ARCH-WORLD18)

Alternatives: Serialize Map tokens; restore old ECS handle; infer allocator from living entities.

**Принято:** Game snapshot captures stable entity IDs, kinds, definition/config references, owner-state composition, required local frames and logical association keys, allocator state and relevant domain relationships; native physics payload association per ARCH-PHY23. Technical ECS refs/body/collider/joint refs, derived caches and live generation guard not portable. Candidate reconstruct registers entities with preserved IDs via restore-only validated path (not ordinary spawn), rebinds technical refs in passes and validates all required references and mapping before publish. Invalidate old runtime context after successful replace. Explicit branch/history and compatibility 6.25/26; no promise cross-version/cross-platform identity.

Основания: TS-EC14/15; TS-SS16/17; ARCH-ECS19; ARCH-PHY23/24; ARCH-GAME14.

Проверка: 6.25/26 next-step, allocator and ref remapping..

### 6.11.19. Limited World & Unknown Entities (ARCH-WORLD19)

Alternatives: Allocate missing hidden parts; fabricate full registry; remove unavailable as destroyed.

**Принято:** Limited Game holds only validated available entity records and supported technical representation. Import semantic IDs with compatible scope; do not allocate globally meaningful new full-world IDs by guessing unseen allocator. Limited local creation/temporary IDs and calculations allowed only if explicit sufficiency/identity contract at 6.27, not baseline promise. Unavailable references may be represented only as approved opaque/unknown facts without revealing hidden identity, not unresolved mandatory full-world ref. Availability revocation removes limited representation according to scope without full-world destruction event. Distinguish not available, unknown and confirmed destroyed where rules permit. No hidden objects invented for physics; insufficient inputs reject/unknown per contract.

Основания: Blind game-flow; ARCH-GAME06/15; ARCH-PR11.

Проверка: 6.27/7 scope, stale mappings and no leak..

### 6.11.20. Resource Bounds & Performance (ARCH-WORLD20)

Alternatives: Fixed 600 entity cap; store all history in registry; global pool.

**Принято:** Use Map/Set and existing ECS/Physics mechanisms; no new graph/ID/spatial library. Validate count/size/work bounds for external scenario, restore, Blueprint and command paths; actual limits per owners and measured workloads, W1/W2/W3 are part-count fixtures not entity caps. Cleanup removed records, mapping indexes and cached references; no permanent tombstone list for every entity. Profile creation/removal, compound mapping, lookup, query and projection cost with real library. Only introduce dense indices, caches or pools if measured and explicit owner/lifetime; do not change stable ID semantics for optimization.

Основания: TS-EC16/18; ARCH-ENG16; ARCH-ECS09/14; ARCH-PR17.

Проверка: 6.39/8/11/13 profile and bounded input tests..

### 6.11.21. World File Structure & Dependencies (ARCH-WORLD21)

Alternatives: World imports all gameplay modules; global factories and types; core context cycles.

**Принято:** Organize world/ around identity, entity, component, spatial, physicsMapping and world composition/mutation. Exact proposed leaves and group DAG §5; all contracts owner-local, no self barrel. World receives narrow owner-defined data/registration and technical plan values, does not import Game core, systems, character/construction/energy/damage etc; domain implementations use world internal public boundary as needed. Definition ID references may depend on owner leaf from definitions/ after 6.12, never definitions implementation that depends on World. No new top-level module edge. Public @game reexports only semantic IDs/read contracts, not internal mutation/technical mapping capabilities.

Основания: ARCH-MD04/14/18; ARCH-GAME19/20; Blind codeStyle.

Проверка: 6.12/14/41 full graph; 9/12 actual imports..

### 6.11.22. Verification & Handoff (ARCH-WORLD22)

Alternatives: Claim design is tested implementation; test only isolated ECS; expand MVP.

**Принято:** Plan real Game/Engine integration and negative fixtures for identity, creation/removal, scope, mapping and recovery. Validate real bitECS/Rapier later, no source/config/install/test creation at stage 6. All domain component and factory payloads remain candidates until corresponding owner design. No character controller, graph algorithms, full snapshot format or network model chosen. Preserve GDD/MVP, critical load model open.

Основания: ARCH-PR17/18; TS-GE16; TS-EC18; GD-MVP18.

Проверка: 6.12–27/39/41/42 and 9/11/13 gates..

## 5. File organization and graph

Projected paths, not files created at stage 6:

```text
game/src/world/
├── identity/
│   ├── identity.types.ts          # semantic entity ID and internal scope contract
│   ├── entityId.ts                # validation and kind-safe narrowing support
│   ├── entityIdAllocator.ts       # world-local checked allocator
│   └── worldIncarnation.ts        # live instance/generation guard
├── entity/
│   ├── entity.types.ts            # kind, semantic metadata and registry contracts
│   ├── entityRegistry.ts          # stable ID↔ECS token, live metadata
│   └── entityLookup.ts            # checked semantic lookup
├── component/
│   ├── component.types.ts         # narrow registration contribution contracts
│   └── registerWorldComponents.ts # instantiate per-world registrations
├── spatial/
│   ├── spatial.types.ts           # semantic pose / body-local binding contracts
│   └── resolveEntityPose.ts       # derive pose from explicit spatial input
├── physicsMapping/
│   ├── physicsMapping.types.ts    # private semantic↔technical association
│   ├── physicalEntityMap.ts        # forward/reverse association indexes
│   └── resolvePhysicalHit.ts       # technical result→semantic owner
├── world/
│   ├── world.types.ts              # internal narrow world capabilities
│   ├── createGameWorld.ts          # technical world composition
│   ├── createWorldEntity.ts        # controlled technical creation primitive
│   ├── removeWorldEntity.ts        # controlled technical removal primitive
│   ├── validateWorldInvariants.ts  # local/full verification as appropriate
│   └── disposeGameWorld.ts         # owned resources and mappings
└── index.ts                       # internal Game module entry
```

20 leaf files plus index.ts. Owner-specific factory/state files stay in respective domains; no world/factories/ containing every gameplay implementation. No global component schema bag. No class hierarchy. Actual leaf granularity reviewed 6.41, optional leaves only on need. Tests game/tests/world/{identity,entity,component,spatial,physicsMapping,integration} candidates; no empty folders now.

```mermaid
flowchart TD
 I["world/index.ts"] --> W["world composition"]
 I --> ID[identity]
 I --> E[entity]
 I --> C[component]
 I --> S[spatial]
 I --> P[physicsMapping]
 W --> ID
 W --> E
 W --> C
 W --> S
 W --> P
 E --> ID
 S --> ID
 P --> ID
 P --> S
```

| Consumer group | Direct internal providers |
| --- | --- |
| index | world, identity, entity, component, spatial, physicsMapping selected contracts/capabilities |
| world composition | identity, entity, component, spatial, physicsMapping |
| entity | identity |
| component | none |
| spatial | identity |
| physicsMapping | identity, spatial (contract leaf only) |
| identity | none |

All groups may use only needed @engine public semantic types/technical operations as appropriate (identity ES-only). No direct SDK. spatial pose resolver takes explicit body pose and offset values, does not import physicalEntityMap; physicsMapping reads lower spatial contract. Entity registry does not import physics mapping. Component registration takes owner contributions from composition; no world import of higher domains. Definition reference type owner leaf dependency candidate 6.12; no implementation reverse dependency. World index internal to Game; @game public entry exports only approved semantic IDs/read contracts. No internal root barrel import, no broad Game context. Abstract graph checked; actual file graph later. World is lower-level dependency of domain implementations where needed, not owner of their rules.

## 6. Identity and entity contracts

Illustrative design, not final TS code. Nominal brands are compile-time safeguards, runtime validators remain mandatory.

```ts
declare const entityIdBrand: unique symbol;
type tEntityId = number & {
  readonly [entityIdBrand]: true;
};

type tEntityKind =
  | 'character'
  | 'part'
  | 'environmentObject'
  | 'projectile'
  | 'field';

interface iEntityIdentity {
  readonly id: tEntityId;
  readonly kind: tEntityKind;
}
```

Kind set is candidate for actual MVP consumers, not exhaustive future catalog. Definition reference/config where appropriate owned by respective domain and 6.12. Do not represent arbitrary environment background geometry or short-lived visual effect as entity without gameplay addressability. tPartId can refine tEntityId by kind with checked conversion; not a second ID assigned to part. ParticipantId not CharacterId: one participant can control different entities over time, exact permissions 6.13/15. Graph connection IDs independent of endpoints; no pair concatenation assumed unique. Blueprint local IDs independent and remapped on recreation.

| Identity / reference | Owner | Scope / lifetime | Snapshot |
| --- | --- | --- | --- |
| Entity ID | Game World | Positive safe integer, timeline-local | Preserve |
| Participant ID | participants | Gameplay participant identity | Owner schema |
| Definition ID | definitions | Catalog identity/version context | Reference |
| Connection ID | Domain graph | Distinct edge identity | Owner schema |
| Group ID if needed | construction | Group semantics 6.17 | To design |
| ECS token/eid | Engine ECS | Live technical world | Remap, never portable |
| Body/collider/joint ref | Engine Physics | Live technical world | Remap via association |
| Incarnation guard | Game runtime | Selected instance and replacement generation | Never persist |
| Snapshot-local association | Snapshot/Physics | One compatible checkpoint | Preserve association |
| Blueprint local ID | blueprints | Description-local graph | Remap new instances |

Allocator: positive safe integer start at 1, allocate monotonic, check capacity before commit; no reuse on ordinary delete. Persist next allocator position or exhausted state; not reconstruct from largest surviving ID. Gaps allowed. Explicit restore-only ID registration validates uniqueness, positive safe range, kind and allocator consistency. Do not permit new ordinary spawn to supply arbitrary ID.

Example: create entities 1,2,3; delete 3; next=4 (not 3). Capture at next=4, create future entity 4, then restore checkpoint; logical allocator returns to 4 for reproducible continuation on restored timeline. Old future reference (old incarnation, 4) must fail even if new entity 4 exists in new incarnation. Preserve logical IDs of restored entities, renew technical refs and generation. Runtime reference use requires selected current world context; raw number alone has no cross-instance meaning. Candidate context binding for commands derived from a read view specified at 6.13; snapshot-owned pending commands restored with validated new bindings. No automatic promise that old UI/async requests or historical event IDs refer to new branch. History/branch policy 6.26. Limited scope does not receive/guess full-world allocator state, 6.27.

## 7. Entity and state ownership inventory

Not final component schema; each domain defines actual fields and registration descriptors at its own substage.

| Fact | Canonical owner/storage | Derived or external |
| --- | --- | --- |
| Entity ID, kind, definition ref where needed | World registry / owner metadata single writer | ECS kind query tag only if useful and consistent |
| Technical membership | Owned ECS World | Stable registry mapping |
| Definition properties and allowed capabilities | Immutable definitions | Effective instance values |
| Validated instance configuration | Domain owner, suitable ECS/AoS | Derived shapes/settings |
| Character control/resources | character/participants owner-specific state | Projections |
| Part individual damage/function | damage and capability owner stores | Derived effective capability |
| Dynamic body pose/velocity | Engine Physics solver | Entity/part world pose extraction |
| Body-local entity/collider offset | Game physical binding plan/mapping | World pose derived |
| Actual mass/COM/inertia | Solver technical state | Domain mass input/definition distinct |
| Non-solver entity pose | Owning domain state | Rendering/queries as appropriate |
| Structural edges and rigid membership | construction graph/group owner | Technical mapping from explicit group plan |
| Energy/signals graph and state | energy/signals owners | Read views/results |
| Mode, resources, participants, queue, history | Separate Game owners | Not forced into ECS |
| Visual mesh/camera/UI state | External client | No Game storage |

World registry minimal metadata, not duplicate full ECS payload. Register every addressable entity with one ECS token baseline; data owner can choose AoS/SoA/tag, not every field mandatory. Nonaddressable terrain/static collision may map to environment surface association without allocating an entity for each triangle. Define actual environment ID semantics 6.23. World owns technical registration mechanics, Game core owns total lifecycle and coordination. Each owner registers data descriptors explicitly; no arbitrary domain import into world and no module-global stores.

## 8. Physical mapping and spatial queries

```mermaid
flowchart LR
 P1["Part ID 1"] --> B["Body ref A"]
 P2["Part ID 2"] --> B
 P3["Part ID 3"] --> B
 P1 --> C1["Collider A1"]
 P2 --> C2["Collider A2"]
 P3 --> C3["Collider A3"]
 B --> C1
 B --> C2
 B --> C3
```

Conceptual runtime associations, not imports. Each part keeps own ECS entity and state. Body may be shared, collider reverse lookup resolves owning entity/role or explicit environment surface. Multiple colliders per entity permitted. Body reverse lookup yields set/group, not arbitrary part. Joint association follows connection owner. Candidate internal maps:
- entity ID ↔ ECS token (one-to-one, live).
- entity ID → physical binding(s), with role/local shape keys where needed.
- collider ref → semantic owner/role or explicit non-entity environment association.
- body ref → participating entity bindings (derived membership index from mapping, not structural graph truth).
- connection owner → joint ref (under construction/mechanical domain, not world-owned graph).

All maps scoped to world, checked on creation/removal/rebuild. Avoid separately mutable forward/reverse maps without coordinated update. Stable entity ID must survive technical rebuild; old technical tokens invalidated. Unmapped hit treated as diagnostic or explicit non-addressable environment according to contract, not silently target another object. No assumption that every contact maps to a damageable part. Query results use domain permission/availability before public exposure. World owns neutral mapping/lookup, domain interprets damage/interaction/placement. Physics queries current only at verified coherent boundary.

Spatial alternatives: no spatial data for nonspatial record; semantic pose for non-solver spatial entity; body binding with local offset for physical entity (single or shared body). For primary physical binding:

worldFromEntity = worldFromBody ∘ bodyFromEntity

bodyFromCollider = bodyFromEntity ∘ entityFromCollider

Solver body pose authoritative; derive individual part world pose using Math rigid transforms. No duplicate editable transform on every member. Multiple-body entity needs explicit role and semantic primary pose contract before use, not implied by baseline. Cache only if measured with invalidation on solver pose/offset/mapping or generation changes. Graph can be cyclic, does not imply transform parent tree. Local rebuild algorithm and COM continuity 6.17; no new solver behavior asserted.

## 9. Creation and removal

```mermaid
flowchart TD
 A["Domain intent / initial scenario"] --> V["Owner validation and typed creation plan"]
 V --> R["Reserve identity / acquire ECS and resources"]
 R --> M["Initialize components and physical associations"]
 M --> G["Coordinate domain graph/resources"]
 G --> C["Validate coherent commit"]
 C --> E["Publish semantic result/event"]
 R -. failure .-> F["Cleanup / verified compensation or fault"]
 M -. failure .-> F
 G -. failure .-> F
```

Domain factory owns semantic validation: e.g. construction part definition/config, geometry, allowed mode and budget; character spawn rules; environment setup; projectile creation only after domain effects authorize it. World creation primitive internal, receives explicit typed plan and registered store capabilities, no public arbitrary spawn. Actual graph/resource commit order depends on owner plan (6.14/16/17). Check expected refusal before ID reservation where feasible. If ID reserved and operation aborts without publishing, gap allowed; allocator maintenance state may advance and must be checkpointed, but rejected gameplay command cannot debit resources or publish entity. Exact rejection semantics distinguish internal reservation from gameplay-visible effect; 6.13/14 to align with step rejection (do preflight before mutation; a rejected whole step must not consume IDs). No claims of native transactionality. No step during incomplete mutation.

Removal categories: capability disable, physical detach/split, destruction with surviving debris, actual entity removal, visibility revocation in limited world. These differ. Before permanent removal, determine reference policy and affected shared body/graph. Coordinate domain graph/participant/control references, technical removal/reassignment, component payload release and registry invalidation. Capture IDs for event before invalidation. A shared body cannot be destroyed merely because one member is deleted. Remove/rebuild only affected technical resources, validate survivors and clean indexes. Event after commit. Rejected action leaves no partial published state. Unknown integrity faults Game; release newly acquired resources where possible. No automatic cascade across all functional links, no ECS observer as only rule engine. No permanent tombstone store; history belongs Game.

## 10. Internal API and boundary

Candidate operation inventory; no final TypeScript signatures:
| Owner | Internal candidates | External equivalent |
| --- | --- | --- |
| identity | validateEntityId, allocateEntityId, validateIncarnation | Semantic ID contract only |
| entity | registerEntity, findEntity, resolveEntityRef, unregisterEntity | Scope-safe read/intent via @game |
| component | registerWorldComponents | None, domain internal |
| spatial | resolveEntityPose | Independent projection/query if allowed |
| physicsMapping | bindPhysicalEntity, unbindPhysicalEntity, resolvePhysicalHit | Semantic hit result, no raw refs |
| world | createGameWorld, createWorldEntity, removeWorldEntity, validateWorldInvariants, disposeGameWorld | Game factory/lifecycle only |

No public world object, raw component access, technical ref or universal setEntityState. Internal world operations receive scoped context and explicit phase; domain modules receive narrow capabilities, not unrestricted Game context. Creation/removal plans are domain-owned typed inputs, not arbitrary callback to mutate world during protected operation. Actual operation signatures refined with owner modules. Full vs limited query result semantics preserve information availability. Public command inputs containing ID derived from retained view must be validated against current context/generation as well as existence, kind, participant permission and mode. External authentication remains outside Game.

## 11. Coherence, recovery and verification

Required invariants at coherent boundary:
- unique live valid semantic IDs, allocator consistent with timeline;
- bijective registry↔live ECS association for addressable entities; no orphan membership or dangling payload;
- required component registrations belong to current ECS world;
- valid definition/config and owner-specific state;
- required physical bindings belong to current Physics world, forward/reverse indexes consistent, no dangling technical ref;
- shared-body membership matches explicit construction group plan where applicable; separate graph/functional invariants delegated to owners;
- body-bound pose derived consistently, finite numeric values;
- no pending structural mutation exposed as committed state;
- full required refs resolve; limited missing refs explicit and allowed only under scope contract.

Check local affected invariants during operations; full audit on candidate creation/restore and planned diagnostics/tests as appropriate, not unconditional full scan hot path. Capture logical IDs, registry/owner state, allocation position, required mappings with snapshot-local association keys, no native tokens or derived caches. Candidate restore preserves IDs, rebuilds ECS/Physics refs and association maps, validates reference graph and world generation, publishes only coherent candidate. Restore failure preserve old valid state where guaranteed or fault; disposal releases owned resources. Limited state application uses separate scope contract, never invent hidden entities or allocator. No networking model.

| Future check | Expected |
| --- | --- |
| Allocate/delete/recreate | Monotonic same-timeline IDs, no retarget |
| Max safe integer / invalid ID | Explicit refusal, no overflow |
| Cross-instance same number | Scoped reference rejected |
| Restore past allocator and future ID reused | Old incarnation request rejected, restored continuation valid |
| Restore deleted highest ID | Correct saved allocator, no derive from live max |
| Wrong kind ID / invalid definition | Rejection before creation |
| Two worlds register same component | Independent data and token scope |
| Entity without body | Valid if owner permits |
| Multiple parts→one body and multi-collider hit | Correct semantic mapping |
| Remove one member of shared body | Survivors preserved, mapping updated |
| Split/merge and cyclic graph | Surviving IDs unchanged; owner graph correctness 6.17 |
| Failure during entity creation/removal | Cleanup or fault, no orphan published |
| Query after rebuild | Fresh refs, no old collider redirected |
| Limited availability revoke | No full-world destroy claim |
| Mutate returned DTO | No change to canonical world |
| Capture/restore and next step | IDs, allocator, component state and mapping restored |
| Real W1/W2/W3 workload | Measured registry, query, creation/rebuild cost |
| Static dependency audit | No world→higher domain, no SDK/Client dependencies |

All tests planned, not run. Verify actual bitECS/Rapier 9/11 and full performance 13. 6.12 definitions and capabilities, 6.13 participant/command reference context, 6.14 write phases, 6.15–24 domain schemas/factories, 6.17 topology, 6.25–27 state/recovery/availability, 6.39 tests, 6.41 graph/tree, 6.42 review. Critical structural load feasibility unchanged.

## 12. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-WORLDR01 | Stable ID coupled to eid/native handle | Critical | 6.17/25/11 |
| ARCH-WORLDR02 | Stale future ID after restore targets new entity | Critical | 6.13/26/27 |
| ARCH-WORLDR03 | Incorrect allocator restore or overflow | Critical | 6.25/26/11 |
| ARCH-WORLDR04 | Registry↔ECS mapping diverges | Critical | 6.14/11 |
| ARCH-WORLDR05 | Shared mutable registration/storage across Game instances | Critical | 6.12/11 |
| ARCH-WORLDR06 | Duplicate authoritative pose or stale local frame | Critical | 6.17/30/11 |
| ARCH-WORLDR07 | Collider reverse mapping assigns impact to wrong part | Critical | 6.17/21/11 |
| ARCH-WORLDR08 | Removing one part deletes surviving shared body members | Critical | 6.17/21/11 |
| ARCH-WORLDR09 | Partial creation/removal publishes invalid state | Critical | 6.14/16/11 |
| ARCH-WORLDR10 | Graph/functional relations incorrectly cascade or dangle | Critical | 6.17/19/20 |
| ARCH-WORLDR11 | Scope revoke treated as destruction or hidden ID leaked | Critical | 6.27/7 |
| ARCH-WORLDR12 | Snapshot lacks association/allocator data | Critical | 6.25/26/11 |
| ARCH-WORLDR13 | Public world capability bypasses semantic rules | Critical | 6.13/24/41 |
| ARCH-WORLDR14 | Kind/definition/config/capability semantics conflated | High | 6.12/16 |
| ARCH-WORLDR15 | Overgeneral factory/context or reverse domain dependency | High | 6.14/41 |
| ARCH-WORLDR16 | Sparse ID array, registry/cache or allocation overhead | High | 6.39/11/13 |
| ARCH-WORLDR17 | Query ordering/phase invalidation changes outcomes | High | 6.14/11 |
| ARCH-WORLDR18 | Multi-body support promised without actual owner/solver evidence | High | 6.15/17/11 |
| ARCH-WORLDR19 | Resource bounds or invariant audit cost excessive | High | 6.39/8/13 |
| ARCH-WORLDR20 | Limited ID allocation invents full-world identity | High | 6.27/7 |

20 new records, 13 critical and 7 high, all open. Risks may overlap earlier records, not observed defects.

## 13. Result

22 decisions ARCH-WORLD01–22. Independently selected positive safe integer timeline-local entity IDs, persisted allocator, runtime incarnation validation, one ECS token per addressable entity baseline, explicit optional/many-to-one physical association, owner-local components/factories and projected world file organization. Generation binding details at 6.13/26/27; actual definition and domain component schemas later, no full graph/solver algorithm or network design. Abstract group graph checked; actual code/API compatibility, real solver, performance and failure tests not verified. No implementation, config, dependency or Blind changes. Next: 6.12 Game Definitions & Catalog.
