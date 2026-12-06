# 6.7 — ECS Architecture

**Проект:** Rivet Paradox.
**Блок:** Engine Architecture, 3/5.
**Дата:** 2026-12-06.
**Статус:** проектная архитектура ECS; backend bitECS 0.4.0 условный, API signatures illustrative.
**План:** [Architecture Plan](00-architecture-plan.md).
**Предыдущий:** [Mathematics & Geometry](06-mathematics-and-geometry.md).
**Основания:** [Architecture Principles](01-architecture-principles.md), [Dependency Architecture](03-module-and-dependency-architecture.md), [Contracts & Ownership](04-contracts-and-ownership.md), [Engine Core](05-engine-core.md), [ECS & Game Core Libraries](../05-tech-stack/07-ecs-and-game-core-libraries.md), [Simulation](../05-tech-stack/09-simulation-technologies.md), [Construction](../02-game-design/04-construction-system.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define technical ECS world, entity references, component registration/storage, queries, structural mutation boundaries, lifetime, public contracts and verification. Game owns semantic components, systems, stable identity, domain graphs and history. No actual ECS source/config/install/tests, no network model, no final Game component schema.

## 2. Blind evidence and adaptation

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Target lightweight ECS with Entity/Component/System/World, composition and TS functions; backend not selected | Keep roles, use conditional bitECS selected at 5.7 |
| [game-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Game owns semantic components, rules, state and lifecycle; technical mechanisms Engine | Same boundary, explicit graph and physics mappings specific to RP |
| [Engine Architecture Skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/engine/skills/engine-architecture/SKILL.md) | Minimal typed technical APIs, independence, identity/order/release checks | World-local token and component stores, no universal scheduler |
| [engine/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/src/index.ts) | Actual export {}; no ECS implementation | No ready API to copy; design new owner-local files |

Blind stable Entity wording is adapted per TS-EC03: durable identity belongs Game; backend eid is a reusable runtime index. No claim that Blind implements ECS behavior or that bitECS meets RP workload. Stage-5 decisions provide library research; exact pinned library behavior remains verification gate. No public direct SDK import from Game per ARCH-MD03.

## 3. Alternatives

| Option | Strength | Limitation |
| --- | --- | --- |
| A. Plain objects only | Easy domain modeling | Membership/query indexing needs own implementation at scale |
| B. Full custom ECS | Full control | Duplicates technical work and increases correctness risk |
| C. Opinionated ECS framework | Provided scheduling and schema | Couples Game execution to framework |
| D. Thin private bitECS integration and world-local hybrid stores | Existing technical membership/query operations, explicit Game semantics | Need verify backend API, overhead, capacity and lifetime |

**Selected D.** Preserve TS-EC01–18, ARCH-ENG08. No second full ECS, no automatic scheduler, no library replacement without evidence. Source-owned semantic wrappers only around needed capabilities.

## 4. Decisions

| ID | Direction |
| --- | --- |
| ARCH-ECS01 | ECS Scope & Backend |
| ARCH-ECS02 | World-local Composition |
| ARCH-ECS03 | Identity Layers |
| ARCH-ECS04 | Handle Validation & Invalidation |
| ARCH-ECS05 | World API & Lifecycle |
| ARCH-ECS06 | Component Semantics & Registration |
| ARCH-ECS07 | Generic Typed Component Contract |
| ARCH-ECS08 | Hybrid Storage Strategy |
| ARCH-ECS09 | Storage Keys, Capacity & Growth |
| ARCH-ECS10 | Data Ownership & Field Access |
| ARCH-ECS11 | Composition Operations |
| ARCH-ECS12 | Typed Query API |
| ARCH-ECS13 | Iteration & Mutation Phases |
| ARCH-ECS14 | Query Ordering & Cost |
| ARCH-ECS15 | Systems & Execution Ownership |
| ARCH-ECS16 | Graph & Physics Separation |
| ARCH-ECS17 | Non-ECS Data & Resources |
| ARCH-ECS18 | Observers & Technical Notifications |
| ARCH-ECS19 | Capture, Restore & Remapping |
| ARCH-ECS20 | Errors, Cleanup & Resource Bounds |
| ARCH-ECS21 | File Structure & Dependency Boundary |
| ARCH-ECS22 | Verification, License & Fallback |

### 6.7.1. ECS Scope & Backend (ARCH-ECS01)

Alternatives: Full own ECS; opinionated scheduler framework; raw SDK throughout Game.

**Принято:** Engine ecs/ provides registration, membership, storage infrastructure and queries. bitecs@0.4.0 remains conditional per TS-EC01/18, not an installed or verified implementation. Keep selected backend private; implement only required semantic boundary, not a second ECS. Miniplex/custom compact implementation remain fallback only upon demonstrated blocker and separate review. No new dependency.

Основания: TS-EC01/16–18; ARCH-ENG06/08; Blind engine-flow.

Проверка: 9 install/type/API/license gate; 11/13 workloads.

### 6.7.2. World-local Composition (ARCH-ECS02)

Alternatives: Global world; shared component arrays; world bound to render scene.

**Принято:** Each createEcsWorld returns independent owned technical world with backend instance, live entity mapping, component registry, stores, queries and local lifecycle/phase. No singleton or module-level mutable component arrays, caches or scratch. Game creates and owns world lifetime. Definitions of schemas may be immutable shared; actual stores, registration tokens and handles are per world. No Math/Physics/Time or Game dependency.

Основания: TS-EC04; ARCH-CO05/14; ARCH-ENG04/12.

Проверка: Two worlds with identical local indices, distinct values and independent disposal.

### 6.7.3. Identity Layers (ARCH-ECS03)

Alternatives: Persist raw eid; global UUID for ECS; physics handle equals entity.

**Принято:** Separate Game durable ID from ECS entity reference and backend numeric eid. Engine public technical handle candidate is an opaque instance-scoped token, identity equality, not a serializable number/string. Backend eid remains private; public token is allocated once per live entity and maps to current eid. Game maps its own stable ID↔technical handle, not direct eid. No implicit equality across worlds. Opaque tokens are architectural safeguards, not hostile-JS security boundaries.

Основания: TS-EC03/10; ARCH-CO04/06; ARCH-ENG06.

Проверка: 6.11 stable ID design, wrong-world and recycled eid tests.

### 6.7.4. Handle Validation & Invalidation (ARCH-ECS04)

Alternatives: Trust TS branding only; reuse same token when eid recycled; retain tombstones forever.

**Принято:** Candidate private per-world live table keyed by opaque token plus reverse eid→token, not generation encoded in raw numeric eid. Validate token membership and world readiness for every checked access. Destroy removes mapping and invalidates token; reallocation of same eid obtains new token; replacement/dispose invalidates all old tokens. No permanent tombstone registry needed; stale token absent from live table. Token has no mutable public state; do not use global registry or persisted token ID. Benchmark per-entity token/mapping overhead; alternative numeric world/generation design only if proven needed, same semantics.

Основания: ARCH-CO06; TS-EC03/04/18; ARCH-ENG12.

Проверка: Delete/recreate, foreign token, restore replacement, no retained tombstone growth.

### 6.7.5. World API & Lifecycle (ARCH-ECS05)

Alternatives: Public raw World; world automatically steps; class Engine owns all worlds.

**Принято:** Public iEcsWorld capability returned by factory, conceptual ready/faulted/disposed lifecycle. Creation synchronous if verified backend permits, no physics runtime prerequisite. Technical entity/component operations, queries and release only; no tick/system scheduler, gameplay or automatic timers. Owner receives world on successful creation; dispose clears owned references/registries, releases backend resources if required by actual 0.4 API, repeat safe. Reject operations after dispose or fault; diagnostics/status if explicitly supported. No invented bitECS disposal method.

Основания: ARCH-CO03/13/14; ARCH-ENG02/11/15; TS-EC02.

Проверка: Lifecycle tests, actual pinned API audit.

### 6.7.6. Component Semantics & Registration (ARCH-ECS06)

Alternatives: One component equals physical part; global static registry; runtime classes for every entity.

**Принято:** Component is technical membership + optional data. Game declares semantic component definitions in its owner domain and registers per-world instances. Distinguish data component and tag (membership only), with own opaque world-bound typed registration tokens. Component identity is registration identity, not string name; debug name optional and not used as durable schema ID. Register during composition by default; dynamic registration only if actual requirement and safe phase. No public arbitrary unregister in MVP; release with world. Engine has no built-in health/transform/energy/physics components.

Основания: TS-EC06/12; ARCH-CO02/04; ARCH-ENG08.

Проверка: 6.11/6.12 actual schemas; duplicate/foreign registration tests.

### 6.7.7. Generic Typed Component Contract (ARCH-ECS07)

Alternatives: Any-based store; raw bitECS component exports; arbitrary schema DSL.

**Принято:** Public candidate iEcsDataComponent<T>, iEcsTagComponent, iEcsEntityRef and iEcsWorld use own opaque types with generic data typing (no runtime SDK type). API uses explicit data registration, tag registration, add/remove/has, read/write on data only. Exact generic variance/branding validated in 9; not rely on compile-time brand for runtime membership. Game provides typed storage descriptor with neutral layout and value ownership contract, not external library object. Optional clone/copy semantics for nested mutable values belong to Game component definition. No mandatory reflection/serialization decorators.

Основания: TS-EC05/06/07; TS-PL05–08; ARCH-ENG06; ARCH-CO07/08.

Проверка: Typecheck negative tag-as-data/wrong-value fixtures; 6.11.

### 6.7.8. Hybrid Storage Strategy (ARCH-ECS08)

Alternatives: All data objects; every field Float32Array; archetype engine reimplemented.

**Принято:** Backend membership/query index is technical composition truth; data storage paired with that membership, not independent entity registry. Default AoS for low-frequency/structured state (Map or indexed values, owner-local), SoA numeric fields for measured hot paths (typed arrays per field), tags carry no payload. Game defines field semantics and precision; Engine owns storage mechanics with chosen backend integration. Component-store membership cannot diverge from ECS index; attach initializes data, detach clears data. No duplicate full state in object and array. Do not implement custom archetype migration, scheduler or generic database.

Основания: TS-EC05/06; TS-MA10; ARCH-CO01; ARCH-ENG08.

Проверка: 6.11/6.14 schema and ownership; benchmark AoS vs SoA.

### 6.7.9. Storage Keys, Capacity & Growth (ARCH-ECS09)

Alternatives: Use eid blindly as dense index; fixed 600 entity cap; resize every attach.

**Принято:** Private storage key mapping per world. Candidate direct backend eid indexing for SoA only if pinned API proves bounded practical index range and reuse behavior; otherwise explicit dense slot mapping with swap/remove bookkeeping or sparse store, decided after evidence. Never allocate typed array based on untrusted external ID or unchecked sparse eid. Initial capacity and growth chosen by actual workloads, bounded checks and allocation failure; geometric growth candidate, preserve live values, zero/reinitialize reused slots and release object refs. Growth invalidates borrowed arrays. W1/W2/W3 part counts are performance fixtures, not entity caps; no final maxEntities now.

Основания: TS-EC03/05/18; ARCH-CO06/08; ARCH-ENG16.

Проверка: 9/11 measure index range, capacity growth, sparse IDs, GC and no overflow.

### 6.7.10. Data Ownership & Field Access (ARCH-ECS10)

Alternatives: Return live nested objects to all consumers; readonly means frozen; copy world each tick.

**Принято:** Game component owner controls field writes; technical ECS world operations enforce membership/valid handles. Input copies for retained mutable data according to explicit component copy contract, not generic JSON clone; primitive numeric SoA writes by value. Normal retained reads copy or return genuinely immutable data; no public live mutable backend store. Internal technical hot-path read/write access may use scoped borrowed views or caller-owned output only with explicit lifetime, phase and alias checks, benchmark before adding. Game API must not forward technical store/accessors to external consumer. No allocation-heavy wrapper per scalar if measured alternative needed.

Основания: ARCH-CO07/08; TS-SM07; TS-EC05; ARCH-ENG16.

Проверка: Mutation of input/output, nested fields, capacity growth invalidation.

### 6.7.11. Composition Operations (ARCH-ECS11)

Alternatives: Implicit create on read; add silently overwrites; remove data without membership.

**Принято:** Explicit entity create/destroy, attach/detach component/tag, has and checked read/write. Baseline duplicate attach and missing detach are explicit failure (not silent replacement); write changes existing data only, no implicit attach/upsert. Valid new entity starts empty, creation bundle can be coordinated by Game; no partially initialized gameplay entity published. Attach stages value normalization/capacity preparation before membership mutation where possible. On inconsistent backend/store partial failure mark technical world faulted, stop unsafe operations and surface cause; no false atomicity. Destroy removes all local membership and data; Game handles domain relations/physics before coherent publication.

Основания: TS-EC06/08; ARCH-CO09–11; ARCH-ENG13.

Проверка: Duplicate attach, missing access, failed attach/destroy, reused slot cleanup.

### 6.7.12. Typed Query API (ARCH-ECS12)

Alternatives: Use bitECS 0.3 defineQuery; expose backend array; assume query order.

**Принято:** Neutral all-of / none-of component membership query, any-of only if actual consumer requires. Query descriptor uses same-world component tokens; checked empty all-of policy: explicit all-entities query distinct, do not accidentally select all with invalid descriptor. Use 0.4 query(world,...) semantics after compatibility test; no raw QueryResult/array from SDK. Result candidate materialized independent list of opaque live tokens at query time, membership snapshot not immutable component values. Filter behavior and stale references explicit. Optional prepared queries/cached descriptors only if verified need; no mandatory query DSL.

Основания: TS-EC07; ARCH-CO04/06/08; ARCH-ENG08.

Проверка: 9 query API compatibility; positive/negative membership fixtures.

### 6.7.13. Iteration & Mutation Phases (ARCH-ECS13)

Alternatives: Delete during backend iteration; always snapshot all data; generic deferred engine queue.

**Принято:** Structural operations permitted only in explicit Game-controlled safe phase. Baseline queries materialize membership before returning, so backend iteration never invokes Game callbacks or mutates composition. Game systems consume result in read/data-write phase; no add/remove/create/destroy/register during protected traversal. ECS may expose scoped synchronous traversal/phase guard if needed, with finally release, no async, no reentrant structural mutation. Materialized token list remains a historical membership snapshot: revalidate live token and component presence before later use; do not treat list as current after phase change. Game owns any pending structural intents/commit queue at 6.14, no generic command buffer framework. Verify deferred backend query commits/removal semantics before declaring coherence.

Основания: TS-EC08/13; TS-ST10/12; ARCH-CO10/15; ARCH-ENG13.

Проверка: 6.14 phases; deletion/addition during iteration, query freshness, failure injection.

### 6.7.14. Query Ordering & Cost (ARCH-ECS14)

Alternatives: Depend on backend ordering; sort every query by eid; allocate all results per frame.

**Принято:** No semantic ordering guarantee for backend query iteration. Where ordering affects gameplay outcomes, Game sorts/iterates by stable domain ID or explicit priority/tie-break, not raw eid or incidental Map order. Pure independent operations may use backend order after checking order independence. Measure materialization and sorting cost on workloads; optional reusable caller-owned output or bounded borrowed iteration if proven need, preserve validation/lifetime. No determinism claims from ECS ordering alone.

Основания: TS-EC07/18; TS-ST19; ARCH-PR10/17.

Проверка: Randomized insertion order, domain order fixtures, performance.

### 6.7.15. Systems & Execution Ownership (ARCH-ECS15)

Alternatives: Engine registers all systems; ECS observers schedule rules; per-component update lifecycle.

**Принято:** Systems belong to Game as functions or scoped objects with explicit read/write responsibility and execution order. ECS world does not tick, call gameplay functions, schedule jobs or import Game. Technical queries/read/write only. Game coordinates Math/Physics/Time and domain graph. No ECS-driven physics or automatic physics-to-component synchronization. Detailed write matrix, safe phases, system composition at 6.14.

Основания: TS-EC02; TS-ST08/10; ARCH-ENG04/18; ARCH-MD14.

Проверка: 6.14 system execution and no reverse import.

### 6.7.16. Graph & Physics Separation (ARCH-ECS16)

Alternatives: Every edge is ECS relation; one entity one body; physical handles durable ID.

**Принято:** Construction graph and energy/signal networks are Game-owned domain structures (may have cycles/multiple edges). ECS membership is not authoritative graph; bitECS relations optional for simple technical references if later evidence, not baseline public API or multi-graph engine. Physics world independent, no direct ECS→Physics or Physics→ECS. Game maps stable part/entity IDs to technical ECS/physics handles and body/collider groups; many parts may share rigid body and retain individual state. Structural split/merge must not regenerate stable IDs simply because handles change. Exact mappings and graph schemas 6.11/6.17–6.20.

Основания: GD-B01/04/05; TS-EC09–11; ARCH-ENG04; ARCH-CO01/06.

Проверка: 6.8/6.11/6.17/6.19/6.20 mapping and cyclic graph tests.

### 6.7.17. Non-ECS Data & Resources (ARCH-ECS17)

Alternatives: All catalog/rules/queues as components; raw Rapier world stored in ECS.

**Принято:** Catalog definitions, participant/rule state, resource budgets, construction/functional graphs, queues, histories and external runtime resources need not be ECS entities. Game chooses natural owner data structures. ECS component data may contain semantic reference IDs or world-local technical handle references only if scoped and excluded/remapped during portable capture; do not store raw library instances, DOM/Vue objects, renderer or transport. Physics resource lifecycle remains separate Game-owned Engine instance. Technical component ≠ gameplay physical part; actual Game schema deferred.

Основания: TS-EC06/10/12; TS-SM03/04; ARCH-CO18.

Проверка: 6.11/6.12/6.25 resource and field inventory.

### 6.7.18. Observers & Technical Notifications (ARCH-ECS18)

Alternatives: Implicit gameplay effects in bitECS observe; all direct array writes observable; global bus.

**Принято:** Baseline explicit operations and Game domain events. No public generic observer bus required. Internal bitECS 0.4 observers only if needed for technical indexing/diagnostics, verify invocation/deferred timing and cleanup; don't assume direct user array writes trigger onSet. No user callback during protected backend mutation, no observer performing mandatory gameplay rules. Domain events after coherent commit according to 6.13/6.14. Dispose releases any registered technical observer if supported by actual API.

Основания: TS-EC13; ARCH-CO15; ARCH-ENG13.

Проверка: 9 observer API audit; 6.13/6.14 event ordering and reentrancy.

### 6.7.19. Capture, Restore & Remapping (ARCH-ECS19)

Alternatives: Serialize raw World/eids; bitECS snapshot equals complete Game; ECS history.

**Принято:** Game owns full checkpoint and bounded history; ECS exposes only required technical traversal/export/import support. Capture domain IDs, membership and semantic component values through Game schema; no durable backend eid, opaque token, storage slot or raw library reference. On restore candidate create new ECS world and register components, create entities and map IDs, hydrate validated values and references in suitable passes, rebuild queries/derived indexes; old tokens never valid in new world. Game coordinates physics/graph remapping and compatibility. bitECS serialization utilities optional after evidence, not public baseline or wire format. No ECS-owned history/scheduler or replay policy.

Основания: TS-EC14/15; TS-SS16/17; ARCH-CO17; ARCH-ENG14.

Проверка: 6.25/6.26 capture/restore next-step; old token and stale query tests.

### 6.7.20. Errors, Cleanup & Resource Bounds (ARCH-ECS20)

Alternatives: Return false for everything; catch and continue corrupted world; dispose only on happy path.

**Принято:** Invalid world/token/component, absent membership, duplicate attach, capacity failure and invalid phase have explicit technical failure semantics. Use local result where expected absence matters (has false for valid absent, not foreign token), unexpected invariant/SDK errors propagate as fault per contract. No gameplay localized reason from ECS. Factory/registration/structural failure releases newly acquired resources where possible; if integrity unknown faulted and owner stops. Cleanup removes values/handles/query caches/observer references; backend disposal actual method or release-by-reference confirmed at 9, no fabricated API. Repeated dispose safe, failure visible.

Основания: ARCH-CO10–14; ARCH-ENG15; TS-EC08/18.

Проверка: Partial failures, cleanup, invalid phase, repeated release.

### 6.7.21. File Structure & Dependency Boundary (ARCH-ECS21)

Alternatives: One god world file; import root barrel internally; generic shared bucket.

**Принято:** ecs/ groups entity, component, storage, query, world and private backend integration. Public index explicitly exposes owner contracts and factory; implementation imports leaf contracts, no self-barrel. Abstract graph §5 is acyclic; backend is private leaf wrapping selected SDK operations, no import of higher-level world/query/storage. Public contracts never import raw SDK types. Keep narrow shared technical references in world.types/entity.types/component.types as owned leaves; avoid cycles via contract separation, not global types bucket. Game only @engine; other Engine siblings have no ECS dependency.

Основания: ARCH-ENG03–06; ARCH-RP04/05; Blind codeStyle.

Проверка: Graph check abstract now; actual TS/runtime graph 9/12; 6.41.

### 6.7.22. Verification, License & Fallback (ARCH-ECS22)

Alternatives: Assume library works; benchmark only synthetic queries; install alternative packages now.

**Принято:** Validate pinned 0.4 API, world-local behavior, membership/data cleanup, id reuse, deferred query changes, storage capacity/precision, snapshot reconstruction and mixed workloads with actual library. Verify MPL-2.0 distribution obligations and source/notices per TS-EC17, not a new legal conclusion; 9/15 exact dependency audit. W1/W2/W3 reference workloads and actual gameplay composition/physics tests, no performance claims until measured. If critical compatibility/correctness/performance fails, evaluate fallback explicitly with owner approval; no install/build/prototype now.

Основания: TS-EC17/18; TS-TD03/04/17; ARCH-PR17/18; ARCH-ENG17.

Проверка: 6.39 test design; 9/11/13/15 evidence.

## 5. File organization and internal graph

Projected paths, not new files. Optional leaves only when actual consumers justify them.

```text
engine/src/ecs/
├── entity/
│   ├── entity.types.ts           # opaque technical entity reference
│   └── entityRegistry.ts         # live token↔backend eid mapping
├── component/
│   ├── component.types.ts        # typed data/tag registration tokens
│   └── componentRegistry.ts      # world-local registration and metadata
├── storage/
│   ├── storage.types.ts          # technical storage contract and ownership
│   ├── objectStorage.ts          # AoS/sparse values
│   ├── numericStorage.ts         # SoA when justified
│   └── capacity.ts               # checked growth, bounds and cleanup
├── query/
│   ├── query.types.ts            # neutral membership descriptor/results
│   └── query.ts                  # resolve tokens, backend query, materialize
├── backend/
│   ├── backend.types.ts          # private technical integration types
│   └── bitecs.ts                 # private 0.4 adapter and actual SDK calls
├── world/
│   ├── world.types.ts            # public technical capability
│   ├── world.const.ts            # lifecycle/status constants if needed
│   ├── createEcsWorld.ts          # composition, lifecycle, checked operations
│   └── worldMutation.ts          # coordinated membership/data mutations
└── index.ts                      # explicit public ECS exports
```

No separate Entity/Component class hierarchy, system folder, scheduler, relations engine or generic serialization framework in Engine ECS. Storage helper leaves remain internal. No mandatory public adapter abstraction across ECS backends; backend.types.ts private and may expose SDK details internally only. Avoid public dependence on backend types; private entity registry accepts internal index primitive, not library World. Public world types import only public leaf types; no implementation imports from those contract files. Component registration metadata may use neutral storage descriptor; storage contracts define generic value ownership independently of component tokens. Actual file-level grouping may combine small leaves if responsibilities remain clear; 6.41 final tree. All imports use local relative paths; no self-barrel. Root @engine explicitly reexports ECS public subset.

```mermaid
flowchart TD
    I["ecs/index.ts"] --> W[world]
    I --> E[entity]
    I --> C[component]
    I --> S[storage contracts]
    I --> Q[query]
    W --> E
    W --> C
    W --> S
    W --> Q
    W --> B[backend]
    Q --> E
    Q --> C
    Q --> B
    C --> S
    B --> LIB["bitecs@0.4.0"]
```

Allowed direct group dependencies (public export only for index; leaf type imports within ECS):
| Importer | Providers |
| --- | --- |
| index | world, entity, component, storage public contracts, query contracts |
| world | entity, component, storage, query, backend |
| query | entity, component, backend |
| component | storage |
| entity | none |
| storage | none |
| backend | bitecs only |

No cross-group reverse edges. No Engine Math/Physics/Time dependency from ECS, no Game import. Group diagram represents possible dependency, not required import. Public index exports types/factory only as needed, not registry/storage implementations. Type-only edges included in acyclicity check.

Tests projected under engine/tests/ecs/{world,entity,component,storage,query,integration}/; architecture boundary tests under root tests/architecture per 6.2. No empty scaffolding now.

## 6. Contract inventory and semantic API

Design names; not production signatures or verified compiler implementation. Component/value typing must reject wrong types, tags as data and cross-world access at actual checks. Opaque token type is not a raw eid and has no portable encoding.

| Public candidate | Semantics | Ownership |
| --- | --- | --- |
| iEcsEntityRef | Opaque entity token (world-scoped, live lifetime) | World creates/invalidates; Game holds reference |
| iEcsDataComponent<T> | Opaque typed registration token | World creates; Game semantic definition |
| iEcsTagComponent | Opaque membership-only token | World creates |
| iEcsWorld | Checked technical operations and lifecycle | Creating Game/standalone owner |
| iEcsStorageDescriptor<T> | Neutral layout and copy/ownership contract | Game declares; Engine instantiates storage |
| iEcsQuery | All/none membership criteria and explicit all-entities form | Caller supplies same-world registrations |
| createEcsWorld | Create independently owned ready world | Synchronous candidate; no physics init |
| createEntity / destroyEntity | Create empty entity, release membership/data | Technical effects; Game orchestrates domain changes |
| registerDataComponent / registerTag | Create world-local registration | Composition phase, no automatic global registry |
| attachData / attachTag | Initialize payload and membership / membership only | Explicit mutation, duplicate failure |
| detachComponent | Remove membership and payload | Explicit mutation, absent failure |
| hasComponent | Valid entity and registration membership test | false only for valid absent |
| readComponent / writeComponent | Existing typed value read/write | Read ownership explicit, no implicit attach |
| queryEntities | Materialized membership result | Independent token list, tokens remain world-scoped |
| dispose | Release owned ECS resources | Repeat safe, no double release |

Illustrative API shape only; type parameter variance, error types, descriptors and storage optimization refined at 9/11 with actual backend:

```ts
// Game composition, illustrative calls; no actual implementation.
const world = createEcsWorld();
const durability = world.registerDataComponent<iDurability>(
  durabilityStorageDescriptor,
);
const active = world.registerTag('active');
const entity = world.createEntity();

// Illustrative success path: real code handles operation failures.
world.attachData(entity, durability, { current: 100 });
world.attachTag(entity, active);

const entities = world.queryEntities({
  all: [durability, active],
  none: [],
});

for (const ref of entities) {
  // Game system owns semantics and permitted field writes.
  // Membership and live token validated on access.
  const value = world.readComponent(ref, durability);
}
world.dispose();
```

iDurability, descriptor and domain rules defined by Game, not engine. No implicit assumption of exact return type/error behavior from this example. Public contracts not exported as complete mutable world through @game. Actual shape of generic heterogeneous query token collection must preserve type safety without broad any or exposing SDK type.

## 7. World and handle ownership

```mermaid
flowchart TD
    G["Game instance"] --> W["Owned ECS World"]
    W --> R["Live entity registry"]
    W --> C["Component registrations"]
    W --> S["World-local stores"]
    W --> Q["Queries"]
    W --> B["Private bitECS World"]
    R -. private mapping .-> B
    C -. technical membership .-> B
    C --> S
```

Distinguish technical owner from domain owner. Game creates world, registers domain components and controls lifecycle; ECS owns technical live registry and membership/storage mechanics. Domain values stored in ECS have one semantic writer under Game policy. No separate independent copy of the same fact in ECS and Game Map. Game stable ID mapping lives outside ECS.

| Identity | Example (illustrative) | Scope | Persistence |
| --- | --- | --- | --- |
| Game stable ID | part-42 | Game domain | By Game state schema |
| ECS entity token | token A | One live ECS world | Never portable |
| Backend eid | 17 | Private bitECS implementation | Never portable |
| Storage slot | 6 | Private store layout | Never portable |
| Physics handle | separate technical ref | Physics world | Separate mapping |
| Blueprint local ID | local-3 | Portable blueprint graph | By Blueprint schema |

Token A→eid 17; deletion removes live mapping, clears membership and payload. If backend later reuses eid 17, new token B is allocated; A is invalid. Same eid in another world has no connection to A/B. On new ECS world restore, all registration/entity tokens are regenerated and Game remaps stable IDs. Retained stale tokens do not retain disposed backend world through token public shape; live table is owned by world and released on dispose. Private reference design may use Map/WeakMap as needed; no global token counter or permanent tombstone array. Measure token/mapping cost; no guarantee of optimal overhead.

## 8. Component storage model

| Kind | Intended data | Candidate representation |
| --- | --- | --- |
| Tag | Active/eligible membership, no value | Backend membership only |
| AoS data | Structured/rarely changed component data | World-local Map/indexed independent values |
| SoA data | Frequently updated numerical fields | Separate typed arrays by field, capacity checked |
| External domain structure | Graphs/catalog/queues/budgets/history | Game owner, not forced into ECS |
| Technical resource | ECS world, physics world, GPU, storage connection | Explicit respective owner, not component payload |

Examples such as durability and positions are illustrations only, not approved Game schema. Use JS number semantic type, field-specific Float32/Float64 or integer storage with explicit precision/overflow policy. Don't store entire mutable object graph as numeric array or mirror values in two authoritative stores. SoA storage descriptor describes only necessary field layout; no generalized runtime schema language until proven necessary. AoS copying semantics explicit for nested values; engine does not infer arbitrary clone rules. Membership index and payload lifecycle coordinated; no data read if component absent. Clear removed values, references and reused slots. Capacity and layout chosen with real index behavior and measurements. No global mutable arrays imported by Game, no raw bitECS API in Game. Growth strategy and slot remapping must preserve live data; no borrowed view survives growth/replacement. A component attachment fault after partial mutation must not be reported as success.

## 9. Queries and phases

| Operation | Query/read or data-write phase | Structural commit phase |
| --- | --- | --- |
| has / read / query membership | Allowed on live coherent data | Only when coherence and no active mutation guarantee |
| write existing component payload | Allowed for owning Game system | Allowed as controlled mutation |
| register component | No | Composition initially; later explicit approved safe phase |
| create/destroy entity | No | Yes |
| attach/detach membership | No | Yes |
| backend observer mutation | No | No arbitrary reentrant mutation |
| publish Game state/events | Game coherent boundary only | After successful completion |

This is technical phase constraint, not final Game tick order. Baseline Game-controlled phase discipline and technical checked structural operations; when introducing scoped traversal, ECS guard prevents reentrant structural access during its callback and releases in finally. Materialized query has no active backend iterator after return; Game explicitly controls phase while processing list. Query snapshot is list of membership at capture, not a live view or full state snapshot. Token and required membership must still be validated if reused after a structural change. No automatic scheduling or deferred gameplay mutation performed by ECS. Backend deferred query update semantics verified at 9/11 and accounted for before publication. Game stores structural intents and applies them in explicitly ordered safe phase; full system sequencing 6.14.

All-of matches required membership, none-of excludes specified tokens. Explicit all-entities form required for empty query; don't silently interpret invalid descriptor as unrestricted query. Conflicting required/excluded criteria rejected or explicitly empty per final contract; choose rejection baseline for obvious misuse. Optional any-of query only upon consumer need. Backend result order has no gameplay semantics. Stable ordering when relevant defined by Game using stable domain IDs or explicit tie-break. Membership result materialization cost must be measured; no persistent caches retaining destroyed entities. Query descriptor can be reused only with live registrations in same world. No hidden mutation during read except technical cache maintenance that does not change gameplay-visible data.

## 10. Relationship with Game and Physics

```mermaid
flowchart TD
    G["Game systems and domain owners"] --> E["ECS World"]
    G --> P["Physics World"]
    G --> S["Construction graph"]
    G --> F["Energy / signal networks"]
    G --> M["Stable ID and technical mapping"]
    E -. technical entities and values .-> G
    P -. solver results .-> G
```

Solid arrows indicate ownership/use, dotted arrows results, not reverse imports. ECS and Physics don't import one another. Example rigid assembly: several logical part entities retain individual durable IDs, damage, material and connections while Game maps them to a common technical rigid body; when split creates new bodies/colliders, part identity need not change. Graph cycles/parallel edges belong domain algorithms. Do not model every energy/structural/mechanical relation as one ECS membership. Physics handle and ECS token never substitute part identity in Game state or Blueprint.

## 11. Technical state and recovery

1. Game captures independent domain values, IDs, composition and any required technical snapshot payload under its full state contract.
2. Restore validates compatibility and semantic invariants before candidate publication.
3. Create candidate ECS world with own registrations; allocate entities and establish stable ID→new token mapping.
4. Hydrate component values and resolve references in later passes as needed, rebuild derived indexes/queries; coordinate candidate physics and domain graphs separately.
5. Game validates complete candidate, replaces at safe boundary and disposes old resources on success; invalid candidate released on failure. Old tokens and registration tokens invalid after world replacement.
6. Game owns history and event semantics; ECS does not replay old observers or serialize raw private world as full checkpoint.

Actual checkpoint schema, bounded history and atomicity/peak memory validation in 6.25/6.26. Native ECS serialization optional, not assumed portable or necessary. No network representation or authority policy.

## 12. Verification plan

| Future check | Expected result |
| --- | --- |
| Two worlds, same candidate eid | Independent values and refs |
| Foreign token / foreign component | Explicit rejection, no side effects |
| Destroy entity and reuse backend eid | Old token invalid, new token valid |
| Tag read as data | Compile-time failure and runtime boundary rejection if bypassed |
| Duplicate attach | Explicit failure; old value unchanged |
| Read/write absent component | Explicit absence/failure, no implicit attach |
| Detach/destroy AoS | References cleared, no stale payload |
| SoA slot reuse/growth | Initial values correct, live values preserved, stale borrow invalidated |
| Query all/none | Correct membership, no accidental unrestricted query |
| Query result after structural change | Historical membership only; checked stale access |
| Structural operation during protected traversal | Rejected; guard released even on fault |
| Backend deferred membership changes | Coherence at approved boundary verified |
| Random entity insertion order | Relevant Game ordering unaffected when explicitly sorted |
| Mutable input/output aliases | Internal data unaffected outside documented ownership |
| Partial mutation or allocation failure | Explicit fault or preserved coherent state; no false success |
| New world restore then next step | New handles mapped, required values present, old invalid |
| Dispose world twice | No duplicate cleanup; other world remains functional |
| Headless import & SDK types | No forbidden dependencies or public raw SDK types |
| W1/W2/W3 + mixed real solver workloads | Measured creation/deletion/query/storage cost and GC |
| MPL/source notices | Exact published license and distribution gate checked |

All tests planned, not executed. Real bitECS 0.4 and real Rapier for relevant integration; use existing Vitest tooling and property checks where useful. W1/W2/W3 are part-count workload profiles, not fixed entity capacity or performance result. No benchmark claims. Conditional library acceptance remains open at 9/11/13. License review per TS-EC17/15 release, not legal advice.

## 13. Risks

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-ECSR01 | Reused or foreign eid/token mutates wrong entity | Critical | TS-EC03, ARCH-COR03 | 9/11/13 |
| ARCH-ECSR02 | Global component stores contaminate independent worlds | Critical | TS-EC04, ARCH-ENGR04 | 9/11 |
| ARCH-ECSR03 | Membership and payload diverge during attach/destroy | Critical | ARCH-COR04, TS-EC08 | 11/13 |
| ARCH-ECSR04 | Query result invalidation/deferred commits missed | Critical | TS-EC07/08 | 9/11/6.14 |
| ARCH-ECSR05 | Stale component token after restore | Critical | ARCH-COR03/05 | 6.26/11 |
| ARCH-ECSR06 | Raw SDK types/backend imports escape ECS | Critical | ARCH-ENGR03, ARCH-MDR09 | 9/12 |
| ARCH-ECSR07 | ECS graph wrongly replaces cyclic domain multigraph | Critical | TS-EC09/11 | 6.17/6.19/6.20 |
| ARCH-ECSR08 | Physics group mapping treated as entity identity | Critical | TS-EC10 | 6.8/6.11/6.17 |
| ARCH-ECSR09 | Mutable stored/read value alias corrupts state | Critical | ARCH-COR02 | 6.11/11/13 |
| ARCH-ECSR10 | Unbounded sparse eid indexing/typed array growth | High | TS-EC05/18 | 9/11/13 |
| ARCH-ECSR11 | Token allocation, query materialization, sorting overhead | High | ARCH-ENGR10 | 6.39/11/13 |
| ARCH-ECSR12 | Backend observer reentrancy or stale event effects | Critical | TS-EC13, ARCH-COR06 | 6.14/11 |
| ARCH-ECSR13 | Implicit query order changes gameplay results | High | TS-EC07, TS-ST19 | 6.14/11 |
| ARCH-ECSR14 | Technical serialization assumed full Game checkpoint | Critical | TS-EC14/15, ARCH-ENGR08 | 6.25/6.26 |
| ARCH-ECSR15 | Pinned library API/types or license gate fails | High | TS-EC17/18 | 9/15 |
| ARCH-ECSR16 | Leaked stores/query caches or failed cleanup | High | ARCH-COR07, ARCH-ENGR04 | 11/13 |
| ARCH-ECSR17 | Wrapper evolves into duplicate ECS/scheduler | High | ARCH-PRR02, TS-EC02 | 6.41/12 |
| ARCH-ECSR18 | Synthetic benchmark hides real graph/solver cost | High | TS-EC18, ARCH-ENGR14 | 11/13 |

18 new records, 11 critical and 7 high, all open. Overlap with prior records is possible; these are design risks, not discovered bugs.

## 14. Handoff

| Substage | Required follow-up |
| --- | --- |
| 6.8 Physics | Independent world and technical handles; no ECS import |
| 6.10 Game Core | Own create/dispose, candidate world readiness |
| 6.11 World & Entities | Durable IDs, mappings, actual domain component schemas/placement |
| 6.12 Definitions | Catalog vs runtime data |
| 6.13/6.14 | Commands/events, structural safe phases, system read/write sets |
| 6.17–6.20 | Graphs, body mapping, energy/signals, cycles |
| 6.25–6.27 | Checkpoint serialization, remapping, projections |
| 6.39/6.41/6.42 | Actual verification design, final tree/API/graph audit |

## 15. Result

22 decisions ARCH-ECS01–ARCH-ECS22. World-local hybrid storage, opaque instance-bound tokens rather than persistent backend eids, explicit registration/composition/queries, Game-owned system execution and domain graphs. Independently selected candidate token representation, storage access policy, duplicate/missing membership handling and group/file placement under delegated architecture plan. Abstract group dependency DAG checked algorithmically. Exact bitECS signatures, capacity, allocation profile, generic typing, backend deferred query behavior, license artifact and actual runtime tests still unverified; no install/source/scaffold/config changes. Blind inspected at fixed revision, not modified. Next: 6.8 Physics Architecture.
