# 6.12 — Game Definitions & Catalog

**Проект:** Rivet Paradox.
**Блок:** Game Foundation, 3/5.
**Дата:** 2026-12-06.
**Статус:** проектирование контрактов каталога; состав MVP из GDD кандидатный, не финальный баланс и не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Game Core](10-game-core-and-public-api.md), [World & Entities](11-game-world-and-entities.md), [Contracts](04-contracts-and-ownership.md), [Math](06-mathematics-and-geometry.md), [Physics](08-physics-architecture.md), [Components & Materials](../02-game-design/05-components-and-materials.md), [Construction](../02-game-design/04-construction-system.md), [Energy](../02-game-design/08-energy-system.md), [Logic](../02-game-design/09-logic-and-automation.md), [Blueprints](../02-game-design/16-blueprints.md), [MVP](../02-game-design/17-mvp.md), [ECS Tech Stack](../05-tech-stack/07-ecs-and-game-core-libraries.md), [Storage](../05-tech-stack/16-storage-and-serialization.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define Game-owned data-driven catalog, stable immutable definitions, materials, geometry, capabilities, mounts/ports, validated configuration, resolution and compatibility. Do not select final material properties, balancing, exact domain algorithms, production code, asset paths or network format.

## 2. Evidence and alternatives

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [Blind game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Game owns semantic components/rules, Engine technical mechanisms; configuration separated from world state | Same semantic ownership, data-driven engineering content |
| [Blind gameMode.types.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/game/src/types/gameMode.types.ts) | Actual literal mode types and readonly options | Explicit typed contracts; not evidence of working part catalog |
| GD-CM01–13 | Hybrid type/instance, material, geometry, capability and catalog models | Preserve hybrid scope and split declarative content from systems |
| GD-MVP06 / §21 | Minimal functional catalog, 24 candidate entries | Trace each entry without choosing implementation prematurely |
| GD-BP01/03/10/11/15 | Portable descriptions, version/compatibility and validation | Exact refs, explicit migration; no runtime state in recipes |

Alternatives: A hard-coded class per item; B general-purpose scripting/plugin catalog; C untyped JSON plus runtime convention; D typed data-driven definitions composed from supported capabilities and validated by Game. **Selected D.** Blind has no established ready construction catalog on inspected revision. Architecture adapted to RP requirements, not copied implementation.

## 3. Invariants

Definition ≠ catalog entry ≠ instance config ≠ runtime state ≠ technical representation. Static definition revision immutable; classifications not behavior; physical and visual materials distinct. One semantic owner of each fact; supported capability handlers implemented by owning domains. References stable and bounded; no implicit latest fallback, arbitrary execution, or hidden data leak. Game source-agnostic and headless. Catalog is not a storage service, ECS, asset manager or factory bypass.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-DEF01 | Catalog Boundary |
| ARCH-DEF02 | Definition Kinds |
| ARCH-DEF03 | Definition Identity |
| ARCH-DEF04 | Authored Content & Registry |
| ARCH-DEF05 | Catalog Entry & Classification |
| ARCH-DEF06 | Part Definition Contract |
| ARCH-DEF07 | Capability Contract Ownership |
| ARCH-DEF08 | Material Definition & Slots |
| ARCH-DEF09 | Geometry & Shape Families |
| ARCH-DEF10 | Nominal Mass & Physical Properties |
| ARCH-DEF11 | Mounts & Mechanical Interfaces |
| ARCH-DEF12 | Functional Ports |
| ARCH-DEF13 | Configuration Schema |
| ARCH-DEF14 | Presets & Composite Descriptions |
| ARCH-DEF15 | Effective Description Resolution |
| ARCH-DEF16 | Definition Validation Stages |
| ARCH-DEF17 | Version & Compatibility |
| ARCH-DEF18 | Public API & Scope |
| ARCH-DEF19 | MVP Catalog Mapping |
| ARCH-DEF20 | Definition Dependencies & Files |
| ARCH-DEF21 | Resource Bounds & Data Safety |
| ARCH-DEF22 | Verification & Handoff |

### 6.12.1. Catalog Boundary (ARCH-DEF01)

Alternatives: Catalog is UI menu; Game imports asset registry; definitions are mutable ECS entities.

**Принято:** definitions/ owns immutable declarative gameplay descriptions and catalog lookup/validation. Game systems own behavior, mutable instance state and context-dependent authorization. No App/Three/asset URL, storage, network or device dependencies. Use @engine only for necessary semantic Math/Physics descriptor contracts and pure functions. No arbitrary code embedded in content.

Основания: GD-CM01/13; TS-EC12; ARCH-WORLD07; Blind game-flow.

Проверка: 6.39/41 dependency and headless tests.

### 6.12.2. Definition Kinds (ARCH-DEF02)

Alternatives: Every catalog entry is a part; class hierarchy; untyped dictionary.

**Принято:** Use discriminated definitions by actual creation semantics: part, connection, functional link, and other owner-specific kinds where required. Catalog entry is a selectable offer/recipe referencing definition and default config, not necessarily a world entity. Rigid connection, cable and joint may be graph records, dedicated physical parts or composed recipes as approved by their domains; never decide this from category. Character/environment/mode definitions can use common identity convention but their full schema stays with owners (6.15/23). No universal base class or forced all-in-one catalog schema.

Основания: GD-CM08/10/13; GD-B04; ARCH-WORLD02/12; GD-MVP06.

Проверка: 6.16–20/23 representation and factory checks.

### 6.12.3. Definition Identity (ARCH-DEF03)

Alternatives: Array index/display name; reuse ID after deletion; random ID per launch.

**Принято:** Use stable namespaced ASCII string semantic IDs, e.g. core:part/structural/block (illustrative). Separate nominal tDefinitionId, tMaterialId, tCatalogEntryId and owner-specific identifiers with runtime syntax/length/uniqueness checks. Key stable across translations and ordering; never infer type or authorization from prefix. ID namespace owned by authored content, not network or player identity. Revision positive safe integer per definition; pair ID/revision identifies immutable semantics, never recycle retired revision. Catalog compatibility identity separate from format schema version. No global mutable ID counter, no external ID library.

Основания: ARCH-WORLD03/07; GD-BP10/11; TS-SS06/17.

Проверка: 6.24/25 stable refs, duplicate and wrong-kind tests.

### 6.12.4. Authored Content & Registry (ARCH-DEF04)

Alternatives: Runtime folder discovery; remote mutable catalog; one giant constant; JSON scripts.

**Принято:** Initial content authored as typed TypeScript data modules grouped by responsibility and category, assembled by explicit imports in coreCatalog.ts. Validation of runtime shape and semantic cross-refs before accepting catalog; TS satisfies/readonly not runtime validation. Normalize to independently owned plain immutable values; private Map indexes only, never expose mutable Map/array or rely on Object.freeze(Map) for immutability. Share sealed catalog safely across Game instances, each instance has separate availability/rules and config/state. No IO in Game; public catalog creation accepts bounded data only if actually needed. Built-in authored TS may call trusted pure helpers, resulting definitions are data only.

Основания: GD-CM13; ARCH-CO05/07/08; ARCH-RP11.

Проверка: 9/11 immutable two-instance and invalid content tests.

### 6.12.5. Catalog Entry & Classification (ARCH-DEF05)

Alternatives: Category determines behavior; UI order defines IDs; all entries unlocked.

**Принято:** Entry references definition revision and optional preset, category/tags and stable display metadata key. Multi-category classification per GDD; functional capability tags derived from actual descriptors if needed. No behavior triggered by categories, no localization strings or presentation asset paths needed for simulation. Catalog discoverability distinct from mode availability, resource cost, visibility and creation permission. Public scope-safe description/lookup only; not expose hidden definitions merely because full instance loaded them. App owns local labels/icons/order of visual navigation.

Основания: GD-CM02/13; ARCH-GAME11/15; ARCH-MD08.

Проверка: 6.23/27/35 catalog permissions and filtering.

### 6.12.6. Part Definition Contract (ARCH-DEF06)

Alternatives: One subclass per part; mandatory all fields; generic component bag.

**Принято:** Part definition groups identity/revision, classification, shape/geometry, material slots, nominal physical policy, mount definitions, capability descriptors and configuration schema/defaults. Fields optional/discriminated by supported semantics, not all-optional arbitrary object. No entity ID, live ECS/Physics ref, charge/health/velocity or per-instance material mutation. Capability list composition determines behavior; adding same-kind content should require data only when existing mechanisms suffice; new capability requires domain implementation and validation. Illustrative field names §6, exact owner parameters refined in 6.15–23.

Основания: GD-CM01/04/09; ARCH-WORLD07/08.

Проверка: 6.12/16/18–22 schema fixtures.

### 6.12.7. Capability Contract Ownership (ARCH-DEF07)

Alternatives: String tags grant behavior; functions/classes serialized; definitions import systems.

**Принято:** definitions/capabilities/ owns declarative vocabulary of supported discriminated descriptors (kind, stable local capability key, immutable parameters/port refs); semantic runtime implementation/state remains owning domain (energy/machines/damage/signals/etc). Domain designers specify and review descriptor semantics at own substage, definition contract leaves remain lower-level and import no runtime domains/world. Explicit static registry/switch in composition for known kinds only if needed, no discovery/DI/plugin or user code execution. Capabilities may coexist; multiplicity and conflicts explicit per kind, references resolve by local keys, no assumption all kinds repeatable. Reject unsupported kind instead of silently enabling/disabling it.

Основания: GD-CM09/10/11; ARCH-WORLD08; ARCH-GAME20.

Проверка: 6.14/18–22 capability handlers, unknown/duplicate tests.

### 6.12.8. Material Definition & Slots (ARCH-DEF08)

Alternatives: Render material equals physics; arbitrary replacement; single density on all devices.

**Принято:** Immutable material definitions specify only supported physical/gameplay properties with SI units and explicit ranges; families metadata not behavior. Part material slots identify stable local region/role, default material ref and allowed material set/constraints; fixed slot cannot be changed. Support homogeneous and explicit multi-material region contributions where actual geometry/mass model defined; effective composite properties as authored model, no microstructure simulation. Layer/coating and material degradation extension later if needed. No render material IDs, appearance or temperature as static physical property. Material change is semantic operation with cost/damage/physics consequences, not free repair.

Основания: GD-CM03/04; ARCH-PHY08; GD-DD03.

Проверка: 6.16/21 material replacement, mass and damage tests.

### 6.12.9. Geometry & Shape Families (ARCH-DEF09)

Alternatives: Visual mesh drives collider; unrestricted scaling; store arbitrary procedural functions.

**Принято:** Definition supports fixed dimensions, enumerated standard sizes or bounded parametric geometry families; actual family keys mapped to trusted pure resolvers, no arbitrary code/mesh import. Explicit local origin/axes and SI dimensions, positive finite sizes, parameter consistency (e.g. wall thickness). Derived collider descriptors with body-local/part-local transforms use own neutral Engine contracts; reject unsupported shape rather than synthesize approximation silently. Baseline primitive shapes per ARCH-PHY07; cylinder/convex/static mesh only on verified consumer need. Physical dimensions independent from visual asset. Geometric volume and collider approximation are distinct; hollow part must not use full bounding volume for mass unless explicitly authored effective model.

Основания: GD-CM05/06; TS-MA03/04; ARCH-PHY07; ARCH-MATH10.

Проверка: 6.16/17/9/11 shape accuracy, dimensions and transform tests.

### 6.12.10. Nominal Mass & Physical Properties (ARCH-DEF10)

Alternatives: Mass + density both applied; material determines every property; arbitrary dynamic modifier.

**Принято:** Nominal physical policy discriminates authored mass/mass properties vs derived material volumes/equipment mass. Sum nonoverlapping material volumes and separately accounted equipment/content only once. Physics receives one consistent mass contribution strategy per ARCH-PHY08, not duplicated Game and solver mass. Authored strength/contact/damping and material-derived properties distinguished; actual solver mass/COM/inertia authoritative for live dynamics. Game effective effects from damage/config/environment applied by owning domain in explicit order 6.17/21/22; no generic modifier pipeline before need. No final numerical balancing.

Основания: GD-CM03/04/07; ARCH-MATH13; ARCH-PHY08/18; ARCH-WORLD09.

Проверка: 6.17/21/22 analytic mass and live solver tests.

### 6.12.11. Mounts & Mechanical Interfaces (ARCH-DEF11)

Alternatives: One universal socket; names imply compatibility; world-space anchors stored in definition.

**Принято:** Definition mount uses stable part-local key, local rigid transform, interface kind/profile, explicit allowed connection/movement constraints, limits/occupancy metadata where meaningful. Mounts describe attachment geometry/capabilities, not live connections or current occupancy. Parametric geometry resolves mount positions with stable keys; if a config removes an occupied mount, contextual edit must reject or explicitly migrate affected links. Mechanical axes/frames from Math; physical joint implementation separate Engine. Compatibility evaluated by Game using geometry/interface/permissions/state, not fixed pair table alone; exact tolerances and graph 6.16/17.

Основания: GD-CM12; GD-B02/04/08; ARCH-MATH10/12; ARCH-PHY11.

Проверка: 6.16/17 socket key, orientation, compatibility tests.

### 6.12.12. Functional Ports (ARCH-DEF12)

Alternatives: Physical mount is energy port; one graph for all signals; port array index reference.

**Принято:** Port is declarative local endpoint with stable key, capability owner key, domain discriminator (energy/signal; others as actual mechanics require), direction/accepted kind and appropriate limits. Energy domain distinguishes electrical vs mechanical, capacity/rate/units; signal port declares value kind and direction with explicit conversion rules later. Mount association optional, never implies functional connection. Multiple ports between same entities, independent edges and link IDs. No live charge, signal value, routing or connection occupancy in definition. Unknown/incompatible types rejected; no implicit energy/signal conversion. Local keys stable across reorder, config-derived keys deterministic and bounded.

Основания: GD-E01/02; GD-LA02/03; GD-B04; TS-EC11.

Проверка: 6.19/20 port compatibility and independent links.

### 6.12.13. Configuration Schema (ARCH-DEF13)

Alternatives: Arbitrary Record<string,any>; UI schema validates rules; defaults copied from live instance.

**Принято:** Use explicit typed parameter descriptors for supported numeric/boolean/enum/material-ref values, optional vector/structured parameters only as justified. Stable keys, unit, finite bounds, discrete choices/step where required, authored default, owner-declared dependency constraints. Data descriptors plus trusted pure family validator/resolver; no expression evaluator or arbitrary JS. Normalize inputs and validate cross-field dependencies; reject unknown keys and wrong types, no silent coercion/clamp unless documented normalization contract. Candidate typed resolved config separate from raw input; Zod conditional for boundary structure per TS-SS08/09, semantic validation domain-owned. Presentation widgets derived externally, no UI schema in Game.

Основания: GD-CM06/11; ARCH-CO04/07; TS-SS08–10.

Проверка: 6.16/18–20 invalid defaults/config and range tests.

### 6.12.14. Presets & Composite Descriptions (ARCH-DEF14)

Alternatives: Preset creates new runtime kind; recursive arbitrary catalog import; all composite devices expand.

**Принято:** Presets are named validated configuration bundles referencing definition revision, not duplicated behavioral types. Monolithic device may combine multiple capabilities; modular composition expands to explicit part/link plans only if owner schema requires. User-reusable assembly remains Blueprint per GD-BP01/09, can appear in external catalog view without becoming mutable core definition. Actual custom type authoring and procedural forms deferred unless required MVP; allow bounded declarative evolution, no arbitrary uploaded code or scripts in catalog. Composite dependency DAG validation where descriptions recursively reference recipes, distinct from cyclic live construction graph.

Основания: GD-CM10/11/13; GD-BP01/09; ARCH-GAME17.

Проверка: 6.24 recipe cycles, expansion limits and preset equivalence.

### 6.12.15. Effective Description Resolution (ARCH-DEF15)

Alternatives: Store duplicate computed properties in every entity; read UI sliders directly in solver.

**Принято:** Pure resolution pipeline: locate exact immutable definition→validate/default config→resolve material slots/geometry/mounts/ports/capability parameters→derive nominal mass and technical shape plan→return independently owned resolved semantic description or diagnostics. No entity creation, resource debit, physics world mutation or gameplay state. Runtime domains apply context/effective damage/energy/environment separately. Cache only by immutable catalog revision + canonical config with bounded ownership if measured; no mutable global cache or assumption serialized object key order is canonical.

Основания: ARCH-WORLD07/09/13; GD-CM04/06; ARCH-CO08.

Проверка: 6.16/17/24 pure resolve, alias and consistency tests.

### 6.12.16. Definition Validation Stages (ARCH-DEF16)

Alternatives: Trust TS compile; only schema; validate every field every tick.

**Принято:** Catalog assembly validation: bounded structure, exact kinds/keys, numeric units/ranges, identity/revision uniqueness, reference graph integrity, defaults/presets, capability support and port/mount/config consistency, geometry/mass policy. Instance config validation on resolve; contextual placement/edit/availability/resource checks in domain command path. Diagnostics typed with stable code, definition ref, parameter/path and severity; missing required ref, invalid mass, unknown capability block; valid engineering inefficiency warning belongs contextual diagnostic. Report bounded errors, no UI prose/translation or hidden state leaks. No automatic repair of invalid definitions.

Основания: GD-B08; GD-CM12; TS-SS09/10; ARCH-CO11/12.

Проверка: 6.16/24/39 fixtures and bounded errors.

### 6.12.17. Version & Compatibility (ARCH-DEF17)

Alternatives: Same ID means compatible; auto-upgrade old snapshot; version string only.

**Принято:** Separate definition revision, catalog compatibility manifest and checkpoint/Blueprint schema version. Baseline immutable bundled content set identified by explicit catalog version + canonical ordered ID/revision manifest; require revision bump for gameplay-semantic change, tests/review catch drift; optional content digest only after canonicalization design, not security claim. Full checkpoint requires exact compatible gameplay definition set and solver/runtime compatibility independently. Blueprint may reference older revisions; exact match or explicit reviewed mapping/migration with validation and user-visible diagnostics, never silent latest substitution. Presentation asset changes do not change simulation definition revision unless gameplay data changed. No live hot swap of catalog in running instance.

Основания: GD-BP10/11; TS-SS16/17; ARCH-GAME13/14; ARCH-CO19.

Проверка: 6.24–26 version/migration and incompatibility tests.

### 6.12.18. Public API & Scope (ARCH-DEF18)

Alternatives: App imports internal data; full catalog object mutable; direct creation via resolve.

**Принято:** @game exports selected semantic IDs, read-only scoped catalog/definition projections, pure configuration validation/resolution if permitted, no registry mutation or Engine technical plan leakage. Internal resolve used by owner factories; public preview returns semantic dimensions/mounts/ports/properties necessary for user and scope, not raw solver descriptors or hidden facts. Standalone pure definition APIs operate only on explicitly provided authorized public content; instance-specific available catalog query through Game/Match respects current rules. App pure allowlist refined from 6.3, no unrestricted Game instance. Client maps semantic presentation keys/IDs externally.

Основания: ARCH-MD04/07/08; ARCH-GAME03/11/15; ARCH-WORLD21.

Проверка: 6.27/30/35/41 export/scope audit.

### 6.12.19. MVP Catalog Mapping (ARCH-DEF19)

Alternatives: 24 entries all separate ECS entities; all GDD capabilities required now.

**Принято:** Retain exact 24 candidate entries from GD-MVP06 §21, mapped to proposed definition/recipe roles §8; no final item parameters, balance, geometry asset or additional requirement. Connection/cable entries may create graph records or physical representations according to 6.16–20; role candidates not approval. Confirm coverage of build–test–use–break–improve, ground vehicle, energy/control and anomaly fixtures; do not add every GDD category. Full capability families beyond MVP remain extensible not preimplemented.

Основания: GD-MVP01/02/06–14; GD-CM13.

Проверка: 6.16–23/42 coverage and acceptance.

### 6.12.20. Definition Dependencies & Files (ARCH-DEF20)

Alternatives: Catalog depends on world; circular domain schema imports; global types folder.

**Принято:** definitions/ groups identity/materials/geometry/parameters/mounts/ports/capabilities/parts/connections/catalog/validation and explicit index. Pure contract leaves depend only on lower leaves and necessary @engine contracts. Catalog validation receives assembled data or lower resolver contracts, never imports catalog assembly; assembly may call validators. World may import only definitions identity leaf for tDefinitionId or selected semantic type; definitions never import world/runtime domains. Domain implementations depend on definitions owner contracts, not vice versa. Exact file groups/DAG §5. No blanket permission to import all sibling implementation.

Основания: ARCH-WORLD21; ARCH-GAME19/20; ARCH-MD14/18.

Проверка: 6.41 file/type graph; 9/12 actual lint/typecheck.

### 6.12.21. Resource Bounds & Data Safety (ARCH-DEF21)

Alternatives: Unlimited parameter arrays/composite expansion; accept arbitrary prototype-bearing payload; hash is trust.

**Принято:** Bound IDs, counts, config size, geometry complexity, nested depth, derived values and diagnostics before expensive work. Use own-key/plain data validation and safe Map indexing, reject unsupported shapes, nonfinite numbers and unsafe integers. No eval, dynamic imports from content, external asset fetching or arbitrary executable logic. Limit values set from actual workload and schema at 6.24/39 and 8/11, not arbitrary MVP hard cap now. No native payload path in catalog/Blueprint validation. Untrusted format decoding external; Game revalidates semantic data regardless of source. Exact trust/availability policies 6.27/7.

Основания: TS-SS08–10/17; GD-BP15; ARCH-CO07; ARCH-GAME23.

Проверка: 6.24/39 invalid/fuzz/expansion tests.

### 6.12.22. Verification & Handoff (ARCH-DEF22)

Alternatives: Catalog design equals implementation; install validation package now; all categories balanced.

**Принято:** Plan content completeness, reference resolution, revision drift, immutable sharing, config/mount/port key stability, derived mass and shape invariants, scope and dependency checks; integrate actual selected Engine capabilities at 9/11. 6.16–24 owns final schemas and handlers, 6.25–27 snapshot scope, 6.30/35 presentation mapping, 6.39/41/42 final verification/tree/review. No implementation, assets, config, library installation or changes to Blind; no new dependencies.

Основания: ARCH-PR17/18; TS-EC18; GD-MVP18.

Проверка: 6.39/41/42 and 9/11/13.

## 5. File organization and dependencies

Projected paths; no source files created. Category content files may split by actual family/volume; owner domain handlers stay outside definitions/.

```text
game/src/definitions/
├── identity/
│   ├── definitionId.types.ts
│   ├── definitionRef.types.ts
│   └── validateDefinitionId.ts
├── materials/
│   ├── material.types.ts
│   ├── materialSlot.types.ts
│   └── materialDefinitions.ts
├── geometry/
│   ├── geometry.types.ts
│   └── resolveGeometry.ts
├── parameters/
│   ├── parameter.types.ts
│   └── resolveParameters.ts
├── mounts/
│   ├── mount.types.ts
│   └── resolveMounts.ts
├── ports/
│   ├── port.types.ts
│   └── resolvePorts.ts
├── capabilities/
│   ├── capability.types.ts
│   └── capabilityDefinition.types.ts
├── parts/
│   ├── partDefinition.types.ts
│   ├── resolvedPart.types.ts
│   ├── resolvePartDefinition.ts
│   └── content/
│       ├── structural.definitions.ts
│       ├── mechanical.definitions.ts
│       ├── mobility.definitions.ts
│       ├── energy.definitions.ts
│       ├── control.definitions.ts
│       ├── interaction.definitions.ts
│       └── anomalous.definitions.ts
├── connections/
│   ├── connectionDefinition.types.ts
│   └── connectionDefinitions.ts
├── validation/
│   ├── definitionDiagnostic.types.ts
│   ├── validateDefinition.ts
│   └── validateCatalog.ts
├── catalog/
│   ├── catalog.types.ts
│   ├── catalogEntry.types.ts
│   ├── catalogManifest.ts
│   ├── createCatalog.ts
│   └── coreCatalog.ts
└── index.ts
```

37 candidate TypeScript files, including content placeholders only in projected tree. No mandatory empty files. Capability contract leaves split further by kind only when domain schemas designed. Connection content covers graph/link definition where applicable; actual cable/joint representation deferred. Catalog entry recipes may need a separate leaf at 6.24 if actual need. Character/environment/mode contracts stay in corresponding owners. No global schema bag; no world instance data.

Allowed group dependencies (contract leaves only where noted):
| Importer | Providers |
| --- | --- |
| index | all selected public semantic contracts and operations |
| identity | none |
| materials | identity |
| geometry | none |
| parameters | identity, materials contract leaves |
| mounts | geometry, parameters contract leaves |
| ports | parameters contract leaves |
| capabilities | parameters, ports contract leaves |
| parts | identity, materials, geometry, parameters, mounts, ports, capabilities |
| connections | identity, parameters, mounts, ports contract leaves |
| validation | identity, materials, geometry, parameters, mounts, ports, capabilities, parts, connections |
| catalog | identity, materials, parts, connections, validation |

Neutral @engine Math/Physics contracts and pure math operations only where needed; no resource creation. Validation accepts neutral inputs or an injected narrow read contract, not catalog implementation. Catalog assembly owns duplicate/index validation and cross-reference checking via lower validators. Catalog types may aggregate lower leaves; validation does not import catalog types back (validateCatalog accepts lower structural validation input defined in validation owner). Part resolution receives material lookup capability declared at lower owner, not catalog instance. No internal self-barrel imports. World→definitions/identity leaf allowed; definitions→world forbidden. Domain implementations→definitions lower contracts/operations allowed where justified; definitions→domain runtime forbidden. Abstract DAG checked, actual file closure later.

```mermaid
flowchart TD
 I[index] --> C[catalog]
 C --> V[validation]
 C --> P[parts]
 C --> L[connections]
 V --> P
 V --> L
 P --> A[capabilities]
 P --> M[mounts]
 P --> R[materials]
 P --> G[geometry]
 P --> O[ports]
 L --> M
 L --> O
 A --> O
 M --> G
 O --> T[parameters]
 M --> T
 A --> T
 T --> R
 R --> ID[identity]
 P --> ID
 L --> ID
```

Diagram illustrates main directions; matrix is normative abstract allowlist. Tests game/tests/definitions/{identity,materials,geometry,parameters,capabilities,catalog,integration} candidates.

## 6. Contract inventory (illustrative)

```ts
type tDefinitionId = string; // nominal candidate; validated
interface iDefinitionRef {
  readonly id: tDefinitionId;
  readonly revision: number;
}
interface iPartDefinition {
  readonly kind: 'part';
  readonly ref: iDefinitionRef;
  readonly classification: iPartClassification;
  readonly geometry: tGeometryDefinition;
  readonly materialSlots: readonly iMaterialSlotDefinition[];
  readonly physical: tNominalPhysicalPolicy;
  readonly mounts: readonly iMountDefinition[];
  readonly ports: readonly tPortDefinition[];
  readonly capabilities: readonly tCapabilityDefinition[];
  readonly parameters: readonly tParameterDefinition[];
}
```

Conceptual shape, types not implemented, optionality and exact schema refined by domain needs. IDs branded where justified; revision positive safe integer. Definition ref uses exact identity/revision. Local mount/port/capability/parameter keys are stable within definition context, not entity IDs. Discriminated unions for supported descriptor kinds, no arbitrary any or script. Classification/preset may belong catalog entry rather than definition when repeated display facts would duplicate truth; canonical owner selected per field at 6.35/41. Resolved description contains validated config and derived semantic shape/properties; no live mutable resource.

| Contract | Examples of required semantics | Runtime owner |
| --- | --- | --- |
| Geometry | Fixed/standard/parametric bounded shape, local frame | construction / Physics mapping |
| Material slot | Allowed material references, region/volume policy | construction / damage |
| Physical policy | Authored mass or derived contributions, contact properties | Game interpretation / Physics solver |
| Mount | Local key, local rigid transform, interface profile, allowed constraints | construction |
| Capability | Kind, local key, declared immutable parameters | owner domain |
| Energy port | Local key, carrier, direction, limits in defined units | energy |
| Signal port | Local key, value kind, direction | signals |
| Configuration | Parameter keys, defaults, ranges, choices, constraints | owner domain |
| Catalog entry | Entry ID, reference, preset and classification | definitions / mode availability |

No final electrical/logic type system, motor control, damage thresholds or anomaly parameters. Those contracts detailed at 6.18–22. Definitions declare what is possible; runtime owner decides currently active, powered, damaged or permitted.

## 7. Resolution, validation and compatibility

```mermaid
flowchart TD
 A["Definition ref + raw config"] --> B["Exact immutable lookup"]
 B --> C["Validate keys / apply defaults"]
 C --> D["Resolve shape, slots, mounts, ports, capabilities"]
 D --> E["Derive nominal mass and semantic description"]
 E --> F["Validated resolved description"]
 F --> H["Owner factory: contextual permission/resources/placement"]
 H --> J["Controlled World creation"]
```

Resolution through F pure with no world mutation. H/J not owned by definitions. Creation never implied by successful config validation. Missing definition/revision or unknown capability blocks. No silent defaults for invalid supplied values; default only absent allowed key. Validate dependencies and ensure stable local keys across parameter changes; occupied endpoint invalidation goes through contextual edit policy. Typed diagnostics code/path/ref/severity, bounded and scope-safe. No localization in Game. Runtime availability and budget not static schema.

Illustrative mass example, not content balance: nonoverlapping homogeneous regions have m=sum(rho_i*V_i)+equipmentMass if equipment is not already included. Bounding box volume need not equal actual material volume. Derived nominal mass distinct from actual solver mass; use consistent single contribution policy. Configuration edits recalculate affected description, then domain coordinates physical rebuild, state and resource changes; no direct setter in catalog. Material swap does not repair damage automatically.

| Compatibility context | Rule |
| --- | --- |
| Running Game | Fixed validated immutable catalog; no live hot replacement |
| Full checkpoint | Exact compatible catalog manifest + checkpoint/solver compatibility |
| Blueprint | Definition refs and configuration, explicit compatible migration or rejection |
| Catalog schema | Version separate from definition revisions and state formats |
| UI / localization | Presentation-only changes do not change gameplay definition |
| Unknown content | Explicit unsupported/missing diagnostics; never silently use newest definition |

Manifest candidate: catalog version and canonical sorted ID/revision/kind entries; semantic change requires revision bump. A manifest is a declared compatibility contract, not cryptographic proof of identical data; validate canonical data/revision drift in future tests, digest optional only after canonical format defined. No network negotiation in this step. Migration cannot bypass mode or resource rules.

## 8. Candidate MVP catalog traceability

Exact GDD §21 entries; proposed role mapping is architectural, not final entity or mechanics decision.

| Category | Entry | Candidate role / required capability |
| --- | --- | --- |
| Structural | Блок | part, mount, structural |
| Structural | Балка | part, geometry family, structural |
| Structural | Панель | part, structural |
| Structural | Клин | part, shape policy |
| Structural | Платформа | part or approved recipe, structural |
| Mechanical | Жёсткое соединение | connection definition, rigid graph |
| Mechanical | Шарнир | connection definition or physical part, revolute |
| Mechanical | Пружина | connection/part candidate, spring behavior |
| Mechanical | Подвижная направляющая | connection/part candidate, prismatic |
| Mobility & Actuation | Колесо | part, mobility/contact |
| Mobility & Actuation | Двигатель | part, energy conversion/actuation |
| Mobility & Actuation | Рулевой привод | part, control/actuation |
| Mobility & Actuation | Линейный привод | part, control/actuation |
| Energy | Аккумулятор | part, energy storage/ports |
| Energy | Источник питания | part, energy generation/ports |
| Energy | Энергетический кабель | functional link or physical link representation |
| Control & Logic | Контроллер | part, control mapping |
| Control & Logic | Переключатель | part, signal output/control |
| Control & Logic | Сигнальный кабель | functional link or physical link representation |
| Control & Logic | Датчик расстояния | part, query/signal capability |
| Interaction & Combat | Управляющее сиденье | part, control/interaction |
| Interaction & Combat | Игровое атакующее устройство | part, gameplay combat capability |
| Interaction & Combat | Защитная панель | part, protection/damage capability |
| Anomalous | Генератор гравитационного поля | part, field generation |

Total 24 candidate entries: 5+4+4+3+4+3+1. No asserted final IDs, masses, sizes, material choices, capabilities parameters or physical implementations. A functional link may be a graph edge with optional visible/physical representation; decide in 6.19/20, not by catalog grouping. Spring and other solver support remain open per ARCH-PHY11. No additional content requirement. Test catalog coverage through GDD MVP scenarios, not category count alone.

## 9. Public and internal API candidates

| Operation | Scope | Semantics |
| --- | --- | --- |
| createCatalog | internal | Validate assembled definitions, build immutable lookup |
| validateCatalog | internal | Structural and semantic validation |
| resolvePartDefinition | internal | Exact ref + validated config to nominal description |
| resolveParameters / Geometry / Mounts / Ports | internal | Pure family resolution |
| getCatalogManifest | maintenance | Scope-compatible version metadata |
| getAvailableCatalog | Game query | Only allowed entry descriptions |
| getDefinitionDescription | Game or approved pure public | Independent semantic description, scope-safe |
| validatePartConfiguration | Game or approved pure public | Pure validation/diagnostics; no placement authorization |
| previewPartConfiguration | scope-safe candidate | Dimensions, mount/port metadata, nominal properties |

Names design only; actual signatures and ownership of scope-safe pure functions reviewed at 6.27/35/41. @game never exports private registry mutation, raw Engine shape plan or stateful factory bypass. Game definition query can be reused by Match, editor, test or Blueprint consumer without source-specific behavior. No App direct import of internal definitions files. Public data contract leaves have no SDK types; Math semantic types allowed per 6.10. Presentation maps stable semantic identifiers to assets outside Game.

## 10. Verification and handoff

| Future test | Expected result |
| --- | --- |
| Duplicate ID/revision or unknown reference | Catalog rejected |
| Same content shared by two Games | No mutable alias or cross-instance state |
| Invalid default/preset or wrong parameter key | Explicit bounded diagnostics |
| Unknown capability or repeated singleton kind | Rejected before instance creation |
| Compatible composed capabilities | Same existing domain handlers reused |
| Material slot substitution | Only allowed slots/materials; mass resolved once |
| Nonfinite dimension, invalid thickness/shape | Rejected before solver |
| Parametric mount/port resolution | Stable keys, finite local transforms, no implicit links |
| Mechanical/energy/signal compatibility | Separate interfaces and semantics |
| Catalog classification changed | No gameplay capability change by category alone |
| Blueprint revision mismatch | Explicit validation/migration or refusal |
| Checkpoint incompatible manifest | No candidate published |
| Invalid nested/oversized input | Bounded validation, no execution |
| Scope restricted catalog | No hidden definition/availability leak |
| MVP content coverage | All 24 candidate entries traced and scenarios verified |
| Dependency graph and public DTOs | No reverse World/domain/Client/SDK import |

Planned only. 6.13 participant permission/context; 6.14 explicit registration/handler execution; 6.15–23 owner definitions and behavior; 6.24 Blueprint schema, expansion/migration; 6.25–27 versioned state/availability; 6.30/35 assets and catalog UX; 6.39 verification, 6.41 tree/exports, 6.42 review. Real library compatibility and numeric/performance checks 9/11/13.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-DEFR01 | Definition state mutable/shared between instances | Critical | 6.14/11 |
| ARCH-DEFR02 | Revision/manifest mismatch silently alters restored rules | Critical | 6.24–26 |
| ARCH-DEFR03 | Unsupported capability silently executes or disappears | Critical | 6.14/18–22 |
| ARCH-DEFR04 | Mass duplicated across material/equipment/collider policy | Critical | 6.17/11 |
| ARCH-DEFR05 | Invalid geometry or transform enters solver | Critical | 6.16/11 |
| ARCH-DEFR06 | Config edit leaves occupied mount/port dangling | Critical | 6.16–20 |
| ARCH-DEFR07 | Mechanical, energy and signal links conflated | Critical | 6.17/19/20 |
| ARCH-DEFR08 | Catalog validation bypasses context/resource rules | Critical | 6.16/24 |
| ARCH-DEFR09 | Unbounded imported definitions or executable content | Critical | 6.24/39 |
| ARCH-DEFR10 | Hidden definition or availability leaks | Critical | 6.27/35 |
| ARCH-DEFR11 | Definition ID tied to UI name/array order | High | 6.24/35 |
| ARCH-DEFR12 | Category mistaken for capability or entity kind | High | 6.14/16 |
| ARCH-DEFR13 | Definition→domain runtime or World cycle | High | 6.41/12 |
| ARCH-DEFR14 | Generic parameter/capability DSL overengineered | High | 6.41 |
| ARCH-DEFR15 | Derived description/cache stale after config change | High | 6.16/21 |
| ARCH-DEFR16 | Material substitution bypasses damage or costs | Critical | 6.16/21 |
| ARCH-DEFR17 | Candidate catalog promises unavailable solver capability | High | 9/11 |
| ARCH-DEFR18 | Compatibility manifest mistaken for proof of exact data | High | 6.25/39 |
| ARCH-DEFR19 | Composite recipe cycle/expansion or incorrect entity role | High | 6.24 |
| ARCH-DEFR20 | Catalog scope grows beyond MVP without justification | High | 6.42 |

20 new records: 11 critical, 9 high. All open; overlap with earlier risks possible, not observed defects.

## 12. Result

22 decisions ARCH-DEF01–22. Independently selected stable namespaced definition IDs + revision, typed authored content, explicit immutable catalog assembly, declarative capability vocabulary, material/geometry/config resolution, separate mounts and functional ports, manifest compatibility and initial file layout. GDD 24 candidate entries preserved; role mappings provisional. No final balance, domain descriptor schema, migration algorithm or tested SDK API. Abstract dependency DAG checked; actual implementation/type/runtime checks pending. No source/config/assets/packages/tests or Blind changes. Next: 6.13 Participants, Commands & Events.
