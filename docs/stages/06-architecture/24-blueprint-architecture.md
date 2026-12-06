# 6.24 — Blueprint Architecture

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 10/10.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Flat portable description and atomic recreation candidate.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Blueprint GDD](../02-game-design/16-blueprints.md), [MVP](../02-game-design/17-mvp.md), [Storage tech stack](../05-tech-stack/16-storage-and-serialization.md), [Game](10-game-core-and-public-api.md), [Definitions](12-game-definitions-and-catalog.md), [Construction](16-construction-architecture.md), [Structural Graph](17-structural-graph-and-assemblies.md), [Energy](19-energy-architecture.md), [Automation](20-signals-and-automation.md), [Modes and Resources](23-environment-modes-and-resources.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

GD-BP01–15 approve independent reusable construction descriptions, any valid composition, structural/functional configuration, capture/editor, controlled placement, multilevel validation, mode resources, modular composition, versioning/compatibility, library/sharing, metadata and validated import. GD-MVP17 requires Save, Import & Recreate; exact format/content fields and interface remain open in GDD. TS-SS06 specifies versioned UTF-8 JSON; TS-SS07 portable configuration, TS-SS08 Zod 4.6.7 candidate, TS-SS09 layered checks, TS-SS10 bounded untrusted input. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) distinguishes independent Game and full simulation recovery; no implemented RP Blueprint system established. Reuse the boundary, not the full checkpoint data model.

Alternatives: full state snapshot, render geometry, arbitrary instructions/script, or portable semantic construction definition with ordinary placement validation. Select last. MVP flat description and authorized atomic recreation; future nested composition and stepwise creation explicitly separate. No runtime changes.

## 2. Invariants

Description != live instance != checkpoint != inventory/library. No original runtime IDs, charge, damage, velocity, memory, authority or native handles. Exact compatible definitions and typed local references. Separate physical/functional graphs, explicit frame. Capture and preview read only, import does not spawn. Fresh resource/permission/geometry checks at P2. Atomic expected rejection, unexpected partial fault per Game contracts. Bounded data-only input, no arbitrary code or hidden scope. Game source-agnostic and independent of file/storage/UI/network.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-BP01 | Ownership & scope |
| ARCH-BP02 | Description identity and version layers |
| ARCH-BP03 | Portable data model |
| ARCH-BP04 | Local identity namespaces |
| ARCH-BP05 | Frame and pivot |
| ARCH-BP06 | Physical topology description |
| ARCH-BP07 | Functional topology and reference remap |
| ARCH-BP08 | Capture selection and boundary |
| ARCH-BP09 | Dynamic pose and capture feasibility |
| ARCH-BP10 | Fresh instance initialization |
| ARCH-BP11 | External encoding and trust boundary |
| ARCH-BP12 | Validation layers and diagnostics |
| ARCH-BP13 | Compatibility and migration |
| ARCH-BP14 | Modular composition |
| ARCH-BP15 | Editing and immutable value lifetime |
| ARCH-BP16 | Preview and placement modes |
| ARCH-BP17 | Expansion and batch geometry |
| ARCH-BP18 | Resource quote and reservation |
| ARCH-BP19 | Coherent recreation and failure |
| ARCH-BP20 | Public capabilities and results |
| ARCH-BP21 | Library, metadata and sharing |
| ARCH-BP22 | Limits and performance |
| ARCH-BP23 | Recovery and state separation |
| ARCH-BP24 | File organization and dependencies |
| ARCH-BP25 | Verification and handoff |

### 6.24.1. Ownership & scope (ARCH-BP01)

Alternatives: Blueprint is checkpoint; library in Game; independent spawning subsystem.

**Принято:** Blueprints owns portable construction description, structural/semantic validation, capture and expansion into ordinary Construction operation requests. Definitions owns immutable catalog, Construction physical topology and placement, Energy/Signals functional edges, Automation configuration, Modes/resources cost, Interaction custody, World new IDs. Client owns file decoding/encoding, storage, library, editor drafts and presentation. Game has no file/UI/network/storage API. Blind game-flow is reference for headless rules and full recovery separation, not an implemented Blueprint subsystem.

Основания: GD-BP01/03/12/13; GD-MVP17; TS-SS06/07; ARCH-GAME17; ARCH-CO18.

### 6.24.2. Description identity and version layers (ARCH-BP02)

Alternatives: Global UUID of live construction; one version for all compatibility.

**Принято:** Separate document schema version, exact definition revision references, optional catalog compatibility manifest, and external user-library identity/revision. Core semantic description can be copied without global account or assigned permanent world ID. Candidate positive integer formatVersion; exact version chosen with initial schema 6.32/9. User revision and author metadata do not authorize creation. Existing instances independent of later edits; no automatic live propagation. Full checkpoint compatibility remains separate.

Основания: GD-BP10/11; ARCH-DEF04/17; TS-SS06/07.

### 6.24.3. Portable data model (ARCH-BP03)

Alternatives: Serialize ECS/solver; only meshes; arbitrary config JSON accepted.

**Принято:** Bounded data-only description contains local part IDs, exact definition refs, owner-validated editable config/material choices, blueprint-local rigid pose, independent physical edges and energy/signal/other explicitly supported functional links, remapped control configuration where applicable, optional logical groups/interface declarations. Flat description baseline. Explicit allowed fields per kind, no opaque runtime component dump or executable code, no raw SDK objects. Metadata external envelope not authority. Actual typed schemas and field names candidates; no final catalog data created.

Основания: GD-BP02/03; ARCH-DEF07/12/13; ARCH-STRUCT02/04; ARCH-AUTO22.

### 6.24.4. Local identity namespaces (ARCH-BP04)

Alternatives: Keep original Entity ID; use array position; same ID across module copies.

**Принято:** Candidate positive safe integer tBlueprintPartId local to description, separate local edge IDs or typed edge keys per graph family. IDs not derived from runtime IDs as semantic meaning, no array-position reference. Unique within namespace, stable on allowed edits; capture may assign dense 1..n in deterministic source order without exposing source IDs. Recreation constructs private local→new world ID mapping, every occurrence distinct, endpoints rewritten via explicit owner reference contracts. Reject duplicate/dangling IDs; no world ID, participant authority or native handle in portable graph. No global GUID requirement.

Основания: GD-BP03/09; ARCH-WORLD03–06; ARCH-STRUCT02; ARCH-ENER04; ARCH-AUTO03.

### 6.24.5. Frame and pivot (ARCH-BP05)

Alternatives: Save world coordinates; arbitrary mesh pivot; scale via matrix.

**Принято:** Use explicit blueprint frame B, part pose BFromPart, target placement WFromB; WFromPart=WFromB compose BFromPart. RH Y-up, metre, unit quaternion XYZW, rigid transform only. Capture default candidate anchor frame of explicitly selected reference part; caller may specify permitted finite frame, not UI camera. Preserve part-local socket/port anchors and relative transforms, no derived matrices or solver COM. No scale/shear; mirroring only supported definition/config and proper transforms per Construction. Normalize within existing Math tolerance policy, no silent identity for invalid rotation.

Основания: ARCH-MATH03/04/08–12; ARCH-BUILD03/18; GD-BP03/05.

### 6.24.6. Physical topology description (ARCH-BP06)

Alternatives: Infer welds from touching; save rigid body IDs; remove cycles.

**Принято:** Physical edge description references two local part IDs, exact connection definition revision/kind and allowed endpoint socket keys or explicit supported part-local frames, limits and authored configuration. Preserve legal parallel edges and cycles; validate occupancy, static/dynamic compatibility, coincident anchors/axes, rigid grouping and articulated same-body constraints using existing rules. Do not copy runtime edge condition, body/joint handle, warm-start or reaction state. Derived rigid groups/assemblies rebuilt from final graph, not imported authoritative group IDs. Internal connection failure in source reflected by actual surviving topology, not resurrected by old definition.

Основания: GD-BP03/06/09; ARCH-BUILD13–16; ARCH-STRUCT02–05/15.

### 6.24.7. Functional topology and reference remap (ARCH-BP07)

Alternatives: Treat physical connection as cable; retain external device/participant IDs.

**Принято:** Separate energy/signal links and any supported explicit mechanical interfaces, local endpoint part/capability/port keys, direction and allowed configuration. Validate exact graph family with its owner; no inference from physical graph. Control mappings reference local capability/channel and declarative source channel roles, not live participant binding/lease or held value. External resource, target or controller references forbidden unless explicit portable interface descriptor plus authorized new binding at recreation. Config references typed per owner, no generic string replacement; reject unknown reference semantics. Registered logic config allowed, live memory/events/timers excluded.

Основания: GD-BP03; ARCH-DEF12; ARCH-ENER04/05; ARCH-AUTO03/11/14/22; ARCH-MACH17.

### 6.24.8. Capture selection and boundary (ARCH-BP08)

Alternatives: Save whole connected graph silently; copy stale renderer selection; reveal hidden neighbors.

**Принято:** Capture read-only at coherent Game boundary using explicitly selected eligible part IDs and capture frame, bounded count; optional expansion only explicit requested policy and access. Single part, connected assembly or permitted disconnected logical composition valid. Copy selected definitions/config/poses and internal edges with both endpoints selected; cut external links by declared capture policy. Baseline omit external links and emit scope-safe warning/count only if authorized; if omitted dependency is mandatory for description validity, reject rather than fabricate. No traversal into unseen objects or hidden IDs. Required complete facts or explicit unsupported result in limited Game. Capture returns owned independent DTO, no changes to world/IDs/budget/history.

Основания: GD-BP02/04/06; ARCH-GAME11/17; ARCH-WORLD15; ARCH-STRUCT04; ARCH-CO08.

### 6.24.9. Dynamic pose and capture feasibility (ARCH-BP09)

Alternatives: Store joint velocity as configuration; capture arbitrary conflicting geometry.

**Принято:** Sample all selected poses/config at same committed tick. Articulated current geometric pose may become proposed initial pose only if owner validates anchors, limits and initial coordinate/reference semantics; no copy of current motor target when it is runtime state, unwrapped turn count or solver cache. Preserve authored neutral/reference frames where required; do not redefine joint zero merely because currently rotated. If observed pose cannot be expressed as legal authored initial arrangement, reject or explicit reviewed correction, not silent normalization of geometry. Damaged/deformed unsupported geometry cannot be reconstructed as arbitrary new shape. No runtime velocities, sleeping status or forces transferred.

Основания: GD-BP03/04; ARCH-STRUCT15; ARCH-MACH03/20; ARCH-PHY23; ARCH-DMG20.

### 6.24.10. Fresh instance initialization (ARCH-BP10)

Alternatives: Copy damage/charge/cooldown; force all initial charge to zero regardless rules.

**Принято:** Creation uses exact current definition/config and mode-authorized initialization, not saved source runtime state. New entity/connection IDs, new owner records, initial condition, storage charge, logic defaults and motion per regular creation policy. Explicit charged default if allowed only via same resource/energy initialization accounting as normal creation; Blueprint cannot set free initial energy or inventory through config. Initial velocity policy same as ordinary placement (including allowed moving anchor case, not source velocity). No inherited ownership/control authority; authorized creator/assignment policy. Source instance unchanged.

Основания: GD-BP01/03/07; ARCH-BUILD06/20; ARCH-CHAR17; ARCH-ENER07/21; ARCH-DMG23; ARCH-MODE20.

### 6.24.11. External encoding and trust boundary (ARCH-BP11)

Alternatives: Game opens files; TS cast; native snapshot import; fetch dependencies from content.

**Принято:** TS-SS06 versioned UTF-8 JSON external envelope, structural validation Zod 4.6.7 candidate per TS-SS08 conditional on actual package verification. Client/storage adapter owns bytes, parse, encoding and library. Enforce byte size before decoding, bounded nesting/token/container/string counts before expensive parse/traversal, strict plain data shape and known keys, finite numbers/safe integers, reject dangerous keys or accessor/prototype/non-data values in semantic admission. Define duplicate JSON key policy (reject candidate; standard JSON.parse alone cannot detect), no custom parser library chosen. Game revalidates semantic data independent of external adapter; no eval, dynamic import, URL fetching, archive expansion or native solver bytes. Actual parser/bounds tests 6.32/9; no claim Zod alone provides resource or security isolation.

Основания: TS-SS06–10; GD-BP15; ARCH-CO07; ARCH-DEF18; ARCH-AUTO20.

### 6.24.12. Validation layers and diagnostics (ARCH-BP12)

Alternatives: One valid flag means build allowed; all warnings block; silent defaults.

**Принято:** Separate input/schema, bounded normalized data, catalog/version resolution, graph/config/units/reference validation, contextual placement/permission/cost and technical feasibility. Each produces typed blocking reason or bounded nonblocking warning with path/local IDs; avoid reporting hidden world blockers. Structurally readable can be incompatible; semantically valid can be unavailable in mode or blocked at placement. Disconnected optional power/control can warn, not guarantee engineering performance. No silent unknown fields/default for missing required config; apply documented definition defaults only where allowed. Exact diagnostics and public signatures refined 6.27/35/41.

Основания: GD-BP06/14/15; GD-B08; ARCH-BUILD08/10; ARCH-DEF13; TS-SS09.

### 6.24.13. Compatibility and migration (ARCH-BP13)

Alternatives: Auto latest definition; replace unavailable device silently; rewrite live world.

**Принято:** Exact ID/revision lookup in active immutable catalog. Distinguish format migration (external data schema adapter), semantic definition/config/port migration (trusted explicit Game-owned known mapping), and mode availability. Missing/unsupported newer version or definition rejects recreation with diagnostic; original import can remain in external library as incompatible data only if safe to store. Migrate independent copy, bounded acyclic ordered steps, validate before/after each relevant change and final full graph, report behavior-affecting changes. No guessed substitution. Explicit user replacement creates edited revision under same validations; no live catalog hot-swap. No final migration table until versions exist.

Основания: GD-BP10/11; ARCH-DEF17/18; TS-SS06/09; ARCH-GAME04.

### 6.24.14. Modular composition (ARCH-BP14)

Alternatives: Recursive live references; use latest module automatically; physical cycles forbidden.

**Принято:** GD-BP09 extension via version-pinned module dependencies resolved from explicitly supplied bounded data bundle, never implicit library/network lookup in Game. MVP flattened self-contained description; no mandatory nested module runtime. Future module occurrence has own local instance key and transform, declared exported typed interfaces referencing its local endpoints, explicit parent connections. Dependency DAG checked by exact description identity/revision within resolved bundle; reject cycle/missing/ambiguous dependency, depth/expansion limits before materialization. Reuse same module in distinct branches valid; path occurrence identity ensures unique expanded IDs, compose transforms once; physical/energy/signal cycles unrelated to dependency cycle. No auto update or hash security claim. Future parameter overrides bounded and validated before expansion.

Основания: GD-BP09/10/11; ARCH-DEF16/17; ARCH-BUILD18; GD-MVP17.

### 6.24.15. Editing and immutable value lifetime (ARCH-BP15)

Alternatives: Modify live object from saved draft; mutable shared aliases.

**Принято:** External editor owns virtual draft, selection, undo, library revision and visualization. Game pure semantic validation and explicitly needed description helpers usable without live world; contextual queries separately require Game facts. Edits produce independent normalized description or new revision; remove part requires explicit remove/rebind dependent references, no dangling graph, no silent live change. Parametric editor may change only supported config, no arbitrary code/formula DSL. Reusing validated data never trusts stale caller mutation; copy/normalize retained command payload at admission, bound size. No universal editor model in Game.

Основания: GD-BP08/12; ARCH-CO07/08; ARCH-BUILD11/17; ARCH-GAME17.

### 6.24.16. Preview and placement modes (ARCH-BP16)

Alternatives: Ghost collision body; preview success guarantees creation; step-by-step mandatory.

**Принято:** MVP candidate one authorized atomic recreation from flat description with explicit target frame, optional supported module/socket attachment only when ordinary Construction supports it. Preview resolves candidate transforms, approximate geometry/diagnostics and current cost in scoped read query, no new IDs, resource reserve, physics bodies, live mutation or history change. Result tick/incarnation/config/account revisions advisory. Re-run all contextual validations P2; hidden blocker -> scope-safe unknown/reject. Future construction plan/stepwise/automated placement distinct explicit operation model with per-step resources, not fake atomic batch. Blueprint is not privileged paste.

Основания: GD-BP05/06; ARCH-BUILD06/08/18; ARCH-MODE19; GD-MVP17.

### 6.24.17. Expansion and batch geometry (ARCH-BP17)

Alternatives: Spawn each part then validate next; ignore internal candidate overlaps.

**Принято:** Normalize flat graph, resolve exact definitions and local reference mappings, compute WFromPart, preflight aggregate work/IDs, owner edge compatibility and final topology. Validate candidate-vs-world and candidate-vs-candidate geometry with normal supported tolerance/contact policy (not blanket no contact). Validate bounds, reach/access, attachment endpoints, current shape descriptors and group feasibility. All required physical and functional links included in one protected plan; no create disconnected parts then silently skip invalid wires. External attachment explicit target and permission, not serialized source ID. Reuse Construction bounded batch plan and affected-set rebuild, no duplicate solver algorithm.

Основания: GD-BP05/06; ARCH-BUILD12/16/18; ARCH-STRUCT16; ARCH-MODE05.

### 6.24.18. Resource quote and reservation (ARCH-BP18)

Alternatives: Trust stored price; charge per item after partial spawn; reuse source inventory.

**Принято:** Current cost resolved from actual expanded part/link configs, versioned mode schedule, account and explicit acquisition policy. Metadata estimated price ignored as authority. MVP creates new instances; installation from existing custody only future explicit plan with one-to-one item matching, no clone. Unlimited construction tag still enforces other limits. Candidate finite cumulative budget from ARCH-MODE18, checked sum and all expected validation before P2 reservation. No preview debit, no double charge for links or reused descriptors. Costs for initialized resources per normal creation rules; no charge transfer/refund from source. Commit debit once with operation, account revision before next command.

Основания: GD-BP07; GD-RP05; ARCH-MODE17–20; ARCH-BUILD20; ARCH-ENER06/07.

### 6.24.19. Coherent recreation and failure (ARCH-BP19)

Alternatives: Blueprint special transactional engine; publish half construction; retry after unknown failure.

**Принято:** Use existing P2 FIFO command admission, fresh full validation, private bounded expansion and reservation, acquire candidate technical resources where feasible, owner-coordinated canonical commit and required query/index refresh before next command. All-or-reject on expected validation for declared atomic batch; ordinary rejection leaves world/budget/custody unchanged. New IDs allocated under World/edge owner policy after preflight; allowed reservation gaps per existing contracts, no recycled live IDs. Unexpected partial native failure cleanup or Game fault, no true transactional guarantee or fabricated success. P11 publish scoped result only; no external arbitrary plan execution or repeated effects on retry. Actual SDK order/peak resource use tested later.

Основания: ARCH-BUILD12/18–20; ARCH-STRUCT16; ARCH-WORLD14; ARCH-MODE19; ARCH-SYS07/21.

### 6.24.20. Public capabilities and results (ARCH-BP20)

Alternatives: Expose registry mutation or entire Game context; library owns permission.

**Принято:** Candidate pure validateBlueprintDescription/resolveBlueprintCompatibility through explicit @game boundary when supplied required catalog context; full/limited scoped captureBlueprint and previewBlueprintPlacement read capability; recreation as typed command via submitCommand rather than direct spawn method. Exact public API merge 6.41; no root barrel inside module. Return independent description/diagnostics and command outcome with authorized new ID mapping only if needed; no native handles/private plan/source IDs. Pure validation has no stateful authority; limited capture/preview/recreation only when sufficient scope and allowed capability. No claim TypeScript protects arbitrary hostile in-process caller.

Основания: ARCH-GAME03/07/10/11/17/23; ARCH-CO03/07/08; ARCH-PCE17.

### 6.24.21. Library, metadata and sharing (ARCH-BP21)

Alternatives: Game IndexedDB; author name grants ownership; import auto-spawns.

**Принято:** Client library owns names/descriptions/tags/categories/favorites, user revisions, persistence and export/import interaction. TS-SS05 IndexedDB candidate for Blueprint library, 6.32 actual adapter/schema. Versioned portable envelope can carry metadata, but normalize bounded text and render as text, no markup execution or authority. Derived count/mass/bounds/cost estimates recomputed from validated config/catalog and current context where relevant, mark unavailable/stale; not runtime physics mass proof. Import validates description, does not create resources, bind actor or execute program. No mandatory account, backend, cloud or compact code. Game never knows origin.

Основания: GD-BP12–15; TS-SS05/06; ARCH-CO18; ARCH-MODE21.

### 6.24.22. Limits and performance (ARCH-BP22)

Alternatives: Only limit raw part count; dependency expansion exponential; per-frame full validation.

**Принято:** Bound raw bytes externally, normalized shape/nesting/text/config size, parts, each edge family, references, dependency expansion/depth/occurrences, candidate shapes, pairwise checks and diagnostic count/aggregate work. Checked arithmetic before allocations and multiplication, visited path tracking for future nested dependencies, no wall-time-dependent acceptance. Reuse safe indexes/caches only with version/freshness, no stale permission/cost cache. Candidate spatial cull of placement pairs, worst-case O(n²) bounded and measured; W1/W2/W3 workloads not hard caps. Reject unsupported size before mutation; no silent truncation of graph, diagnostics truncation explicit. Numeric limits selected with 6.32/39 and stage 8/11/13 evidence, not invented balance.

Основания: GD-BP15; TS-SS10; ARCH-SYS20; ARCH-DEF18; ARCH-BUILD18.

### 6.24.23. Recovery and state separation (ARCH-BP23)

Alternatives: Serialize library in checkpoint; restore by recreating blueprint.

**Принято:** Blueprints module normally stateless pure operations plus transient protected expansion; no canonical live library registry in Game. Pending admitted recreate command may require owned normalized description and placement intent in full checkpoint if pending commands persist (6.25), not external library key requiring I/O. Committed instance continuation captured by owning domains, not blueprint replay. History/restore does not create library revision or execute external export. No active resources, damage, controls, solver snapshot or participant hidden data in description. Scope invalidation/restore incarnation invalidates preview/plan contexts; portable validated data independent of incarnation, revalidated on use.

Основания: ARCH-GAME13–17; ARCH-PCE12/23; ARCH-CO17/18; TS-SS07/16.

### 6.24.24. File organization and dependencies (ARCH-BP24)

Alternatives: Blueprint imports whole Game; Construction imports Blueprint; global schema service.

**Принято:** Owner-local description/identity, capture, validation/compatibility, placement/expansion, diagnostics. No mandatory future nested/parametric/editor/library folder inside Game. Blueprint placement uses supplied narrow Construction planner contract and catalog/owner facts, not reverse Construction dependency; Construction consumes ordinary semantic batch request, no Blueprint type in structural runtime. Capture uses scoped read facts, no mutable World access. Pure schema leaves lower than validation/expansion. External encoding/storage in Client 6.32; no raw file path/SDK dependency. Abstract DAG below, final file closure 6.41.

Основания: ARCH-MD14/18; ARCH-GAME19/20; ARCH-SYS23; ARCH-BUILD18.

### 6.24.25. Verification and handoff (ARCH-BP25)

Alternatives: Treat format sketch as working import; expand all future composition features.

**Принято:** GD-MVP17 save/import/recreate including actual configurations and connections; test round trip, new IDs, frames, graph cycles/parallel edges, owner config, cut external links, dynamic pose, incompatible revisions, malicious/bounded input, scope, cost and atomic contention, no state cloning, restore pending command, performance. Candidate flat format and atomic recreation, nested modules and advanced editors deferred; no final format version, exact limits, parser or migration implementation. Stage 6.32 external storage, 6.25–27 state/scope, 6.39/41/42 verification; real runtime/geometry 8/9/11/13. No source/config/install/tests/Blind changes.

Основания: GD-BP01–15; GD-MVP17/18; ARCH-PR17/18.

## 4. Projected file organization

```text
game/src/blueprints/
├── description/
│   ├── blueprint.types.ts
│   ├── blueprintIdentity.types.ts
│   ├── blueprintPart.types.ts
│   ├── blueprintConnection.types.ts
│   └── blueprintFrame.types.ts
├── capture/
│   ├── blueprintCapture.types.ts
│   ├── resolveCaptureSelection.ts
│   ├── captureBlueprintParts.ts
│   ├── captureBlueprintConnections.ts
│   └── captureBlueprint.ts
├── validation/
│   ├── blueprintValidation.types.ts
│   ├── validateBlueprintShape.ts
│   ├── validateBlueprintReferences.ts
│   ├── validateBlueprintConfiguration.ts
│   └── validateBlueprintDescription.ts
├── compatibility/
│   ├── blueprintCompatibility.types.ts
│   ├── resolveBlueprintDefinitions.ts
│   └── resolveBlueprintCompatibility.ts
├── placement/
│   ├── blueprintPlacement.types.ts
│   ├── resolveBlueprintTransforms.ts
│   ├── expandBlueprint.ts
│   ├── previewBlueprintPlacement.ts
│   └── prepareBlueprintPlacement.ts
├── diagnostics/
│   ├── blueprintDiagnostic.types.ts
│   └── getBlueprintDiagnostics.ts
└── index.ts
```

26 candidate TS files; no placeholder files, no mandatory nested module runtime or library/editor/parser in Game. expandBlueprint builds ordinary semantic batch request, does not spawn or allocate live IDs. Actual new-ID allocation and mapping in owner-coordinated Construction/World operation. validateBlueprintShape is semantic DTO admission of unknown data, not UTF-8 decoder or external file parser. Compatibility handles semantic revision resolution; external format migration belongs Client adapter. Diagnostics are bounded facts, not full solver proof.

| Importer | Providers (abstract) |
| --- | --- |
| internal index | capture, validation, compatibility, placement, diagnostics |
| capture | description leaves, validation, supplied scoped read facts |
| validation | description leaves, compatibility, supplied owner validation ports |
| compatibility | description leaves, exact catalog/known migration facts |
| placement | validation, description leaves, ordinary Construction plan/read contracts |
| diagnostics | description leaves, supplied derived facts, bounded validation results |
| description leaves | lower neutral value/definition/endpoint contracts |

```mermaid
flowchart TD
 I[Blueprints index] --> C[Capture]
 I --> V[Validation]
 I --> K[Compatibility]
 I --> P[Placement]
 I --> D[Diagnostics]
 C --> V
 C --> L[Description leaves]
 V --> K
 V --> L
 K --> L
 P --> V
 P --> L
 P --> B[Construction batch contracts]
 D --> L
 B --> O[Lower owner contracts / Engine]
 L --> O
```

Abstract DAG, not blanket runtime import permission. Construction never imports Blueprints runtime/types for ordinary structural operations; Blueprint placement consumes normal batch contract and supplied planner port. Capture uses coherent owner facts, not mutable stores. No stateful library in Game. Actual combined file/type closure 6.41. No new dependency selection.

## 5. Portable description

Illustrative shape only, not final TS/wire format:
```ts
interface iBlueprintPart {
  readonly id: tBlueprintPartId;
  readonly definition: iDefinitionRef;
  readonly config: tValidatedPartConfig;
  readonly blueprintFromPart: iRigidTransform;
}
interface iBlueprintEndpoint {
  readonly partId: tBlueprintPartId;
  readonly capabilityKey: string;
  readonly portKey: string;
}
interface iBlueprintDescription {
  readonly formatVersion: number;
  readonly parts: readonly iBlueprintPart[];
  readonly physicalConnections: readonly iBlueprintPhysicalConnection[];
  readonly energyLinks: readonly iBlueprintEnergyLink[];
  readonly signalLinks: readonly iBlueprintSignalLink[];
  // Explicit supported mechanical interfaces and local control mappings as required.
}
```

Endpoint contracts per graph family: physical socket/anchor endpoint is not necessarily a functional capability port. Exact definition revision and supported config shape resolved from active catalog. Fields above illustrative; no arbitrary generic JSON configuration interpreted as authority. No array offset identity or raw world ID. Local edge identities separate by family where required. Author metadata external envelope. Positive safe integer local ID candidate, unique per namespace; copied occurrences remap separately.

| Preserve | Exclude |
| --- | --- |
| Definition revision, material and editable config | Native body/collider/joint handles |
| Blueprint-relative pose, local socket frames and authored joint limits | Source world position/velocity, impulses, sleep and solver cache |
| Internal physical graph and functional edges | Live group IDs, edge damage and current load |
| Declarative control mappings and logic config | Participant bindings, held intent, controller memory and timers |
| Explicit local references and optional allowed interfaces | Current energy, inventory, resource ownership, damage, cooldowns |
| Version/dependency facts | Full world snapshot/history and external session facts |

Fresh instance initial condition, charge, motion, memory and ownership follow same authorized creation rules as ordinary components, not blindly zero or full. Any allowed initial charge or material grant accounted by owner; no free resources via config. No automatic application to existing instances.

### Frames and reference mapping

WFromPart = WFromBlueprint compose BlueprintFromPart.
Capture BlueprintFromPart = inverse(WFromBlueprint) compose WFromPart. Default pivot candidate selected reference part frame. Keep part-local anchors and axis semantics, not solver COM/visual mesh pivot. Proper rigid transform, finite SI coordinates, valid normalized quaternion; no scale/shear. Example blueprint parts at (0,0,0) and (2,0,0), target origin (10,0,5), 90 degree rotation about +Y: positions (10,0,5) and (10,0,3) under agreed RH convention. Local edge (1,2) remaps to actual new IDs, e.g. (101,102); second recreation independent (203,204), no promise consecutive actual allocator IDs.

Capture may use current articulated geometric pose only if representable as legal initial arrangement with preserved authored reference coordinate; actual joint limits/frames validated, no hidden zero reset. Unsupported deformed or inconsistent source geometry rejects or explicit reviewed correction. New motion not captured source velocity.

## 6. Capture, editing and modular scope

```mermaid
flowchart TD
 A[Explicit eligible selection at coherent boundary] --> B[Resolve reference frame and current facts]
 B --> C[Map selected part IDs to local IDs]
 C --> D[Capture config and internal edges]
 D --> E[Handle external dependencies]
 E --> F[Validate portable description]
 F --> G[Independent result]
```

Selection may be one part, rigid/articulated assembly or valid disconnected composition; no implicit expansion. Default cut edges to outside selection, scope-safe diagnostic only where permitted; required omitted reference causing invalid description rejects. Do not reveal hidden neighbor IDs/counts. Limited world cannot invent hidden links/config, must establish sufficient capture facts or unsupported. Read-only capture allocates description data only, not world IDs/budget/history. Actual surviving internal topology, not resurrected broken edges. External editor draft independent, edit/delete with explicit local reference handling and validation; no automatic mutation of existing instances.

Future modular description: exact revision dependencies, explicit supplied bundle, occurrence-local transforms and exported interfaces. Dependency DAG by resolved description identity/revision, path stack cycle detection; repeated dependency in different branches allowed, each occurrence unique. Precompute checked expanded counts/depth/aggregate edges before materialization. Expand local namespaces and reference mappings, compose module transforms, connect only exported typed interfaces. No implicit latest, URL loading or recursive graph evaluation. Physical cycles may remain valid. MVP flat self-contained document; nested runtime and parameterized editing deferred, not discarded GDD direction.

## 7. Import, compatibility and validation

External versioned UTF-8 JSON envelope per TS-SS06, Zod candidate per TS-SS08. Client owns bounded file/byte parsing and format migration, library/import/export. Enforce byte and nesting/token limits before expensive allocation; reject duplicate JSON keys candidate, standard JSON.parse cannot by itself enforce this. Exact safe parsing approach and limits 6.32/9. Game validates DTO shape/semantic bounds from every source (including trusted adapter output), no executable data, prototype mutation, arbitrary URL fetching or native bytes. Strict known keys and plain data, bounded strings, arrays, numbers, depth and diagnostic output; no cast as validation.

| Layer | Result |
| --- | --- |
| External decode/schema | Supported data-only envelope |
| Semantic shape and bounds | Normalized allowed DTO, local IDs |
| Compatibility | Exact definitions or explicit known migration |
| Owner graph/config | Valid physical/functional refs, frames and capabilities |
| Contextual preview | Current scoped geometry, availability and cost facts |
| P2 fresh validation | Actual permission, geometry, resources, topology and bounded plan |

Reject unsupported versions and unknown revisions, no silent latest replacement. Format migration external, semantic definition/port migration Game known mapping. Migrate independent copy, explicit ordered bounded steps, validate before/after and report behavioral changes. Incompatible safe library record may be retained by external app but cannot recreate. User substitution explicit edited revision. Metadata price/mass/name never authoritative. Distinguish errors and engineering warnings; valid unusual construction not guaranteed operational. Unknown hidden fact not valid or zero.

## 8. Recreation and resource integrity

```mermaid
flowchart TD
 A[Owned Blueprint and placement intent] --> B[P2 fresh validation]
 B --> C[Expand normal construction batch]
 C --> D[Check final geometry / topology / aggregate cost]
 D --> E[Reserve in protected operation]
 E --> F[Owner-coordinated creation and mapping]
 F --> G[Settle debit once, refresh indexes]
 G --> H[P11 scoped outcome]
 D -->|expected invalid| R[Reject unchanged]
 F -->|uncertain partial failure| X[Faulted Game]
```

MVP one atomic creation request, subject to mode permission; optional external attachment only explicit validated target through ordinary Construction. Preview no IDs, solver objects, resources or state mutation; revision/tick/incarnation advisory. P2 revalidate current catalog/mode/actor, target frame, actual candidate/world and candidate/candidate geometry, legal contact and occupied ports, final topology, aggregate work and resource budget. No hidden collision or per-part partial success. Reuse ARCH-BUILD12/18 and ARCH-STRUCT16; plan is private protected-phase data, never public executable handle.

Resolve actual cost from expanded configuration and exact mode schedule, not stored estimate. Example finite account remaining 100, new parts cost 60, links 15 -> required 75, remaining 25 after coherent success. If cost becomes 110 before P2, reject unchanged; no reservation at preview. Recreate again uses current cost, not original item or charge. Unlimited tag still enforces geometry, ownership and complexity. Existing physical item installation distinct and not MVP Blueprint create path. Expected all-or-reject validation, not native database transaction; unexpected partial failure cleanup/fault and no false published success. All required links and owner records created coherently, new ID remap private unless scope-safe result needs it. Fresh instance references independent of source.

## 9. Public capabilities and continuation

| Candidate capability | Scope / effect |
| --- | --- |
| validateBlueprintDescription | Pure semantic description validation with explicit catalog context |
| resolveBlueprintCompatibility | Pure exact compatibility/migration result |
| captureBlueprint | Scoped coherent read, independent DTO |
| previewBlueprintPlacement | Scoped advisory read |
| submitCommand(recreateBlueprint intent) | Controlled ordinary command, P2 revalidation |

Names illustrative; reconcile @game export and capability split in 6.41. No direct registry or raw plan execution. Limited Game must establish required facts or explicit unsupported, no fabrication/leak of hidden neighbors. Pending owned normalized command description (not external library ID) captured in full checkpoint if admitted queue persists; precise state contract 6.25. Existing instances recovered from owner state/physics continuation, never re-created from Blueprint to restore live state. Preview context invalid after restore/incarnation. Library, metadata, revisions, persistence and exchange external (IndexedDB candidate TS-SS05, UTF-8 JSON TS-SS06). No auto-spawn at import. Game never invokes file/network APIs.

## 10. Bounds and verification gates

Candidate bound dimensions: byte size externally, data depth/token/string/config size, part/local edge counts by family, expanded dependency occurrences/depth, candidate shape count, geometry work, diagnostics and pending payload capacity. Checked arithmetic and early rejection; no silent graph truncation or wall-clock cutoff. Candidate pairwise geometry O(n²) worst-case; use measured spatial culling when needed, W1/W2/W3 workload targets not fixed caps. Exact limits TBD 6.32/39 and stage 8/11/13.

| Planned test | Expected result |
| --- | --- |
| Single part and multi-part round trip | Exact allowed config/internal graph preserved |
| Nonzero pivot, rotation, local anchors | Correct frame composition and no scale/shear |
| Repeat recreation / two worlds | Independent new semantic IDs and resources |
| Rigid cycles, parallel edges, articulated constraints | Valid graph preserved, invalid rejected |
| Energy/signal/control remap | Typed local refs, no old authority or external IDs |
| Partial capture and restricted scope | Explicit cut/reject, no hidden details |
| Dynamic joint pose and reference coordinate | Legal initial pose without resetting authored zero |
| Version mismatch / explicit migration | No silent substitution, validate result |
| Unknown fields, duplicate IDs/keys, NaN and malformed config | Bounded explicit rejection |
| Future nested cycle/depth/expansion | Finite checked expansion, repeated valid occurrences distinct |
| Preview then changed geometry/permission/cost | Fresh P2 rejection where invalid |
| Aggregate costs and simultaneous competing requests | No overspend, expected invalid unchanged |
| Native partial allocation failure | Coherent cleanup or fault, no false success |
| Source damage/charge/memory/velocity | Not cloned; ordinary initialization |
| Pending command full restore | Owned description continuation without external I/O |
| Import and library edit | No gameplay mutation or live update |
| W1/W2/W3 and adversarial input | Measured bounded workload/peak allocation |
| Static graph / headless closure | No reverse runtime imports or Client dependencies |

Planned only. GD-MVP17 unchanged. Runtime and physical feasibility 8/9/11/13, 6.25–27 state/scope, 6.32 storage/import, 6.35 editor/library, 6.39/41/42 architecture review. No final schema version, exact validation limits, parser, migration or nested implementation verified.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-BPR01 | Blueprint confused with snapshot or resource entitlement | Critical | 6.25/11 |
| ARCH-BPR02 | World/native IDs copied or reused | Critical | 11 |
| ARCH-BPR03 | Local identity or edge reference ambiguous | Critical | 11 |
| ARCH-BPR04 | Incorrect frame composition / invalid quaternion | Critical | 11 |
| ARCH-BPR05 | Physical topology/constraints changed on round trip | Critical | 11 |
| ARCH-BPR06 | Functional links/control references incomplete or stale | Critical | 11 |
| ARCH-BPR07 | External reference leaks hidden world or grants authority | Critical | 6.27/11 |
| ARCH-BPR08 | Dynamic joint pose resets authored zero or violates limits | Critical | 8/11 |
| ARCH-BPR09 | Charge/damage/inventory/memory cloned from source | Critical | 11 |
| ARCH-BPR10 | Malformed data/prototype/accessor/executable content admitted | Critical | 6.32/12 |
| ARCH-BPR11 | Unbounded decoding/nesting/duplicate keys | Critical | 6.32/9 |
| ARCH-BPR12 | Unknown schema/definition silently substituted | Critical | 6.32/11 |
| ARCH-BPR13 | Migration loses required configuration/port semantics | Critical | 11 |
| ARCH-BPR14 | Recursive/exponential module expansion | Critical | 6.42/11 |
| ARCH-BPR15 | Preview treated as authorization or stale valid plan | Critical | 11 |
| ARCH-BPR16 | Candidate geometry/topology not validated as batch | Critical | 11 |
| ARCH-BPR17 | Imported cost bypass / aggregate overspend | Critical | 11 |
| ARCH-BPR18 | Partial recreation or debit published as success | Critical | 11 |
| ARCH-BPR19 | Pending recreate command depends on external library | Critical | 6.25/26 |
| ARCH-BPR20 | Limited state invents missing configuration or topology | Critical | 6.27/11 |
| ARCH-BPR21 | Blueprint/Construction cross-owner dependency cycle | High | 6.41/12 |
| ARCH-BPR22 | Nested/editor scope expands MVP | High | 6.42 |
| ARCH-BPR23 | Cost/mass estimates presented as engineering proof | High | 6.35/11 |
| ARCH-BPR24 | Validation/copy/geometry peak memory and time | High | 13 |
| ARCH-BPR25 | External revision/storage compatibility not reconciled | High | 6.32 |
| ARCH-BPR26 | Candidate schema mistaken for implemented verified format | High | 9/11 |

26 records, 20 critical and 6 high, all open; overlaps prior design risks possible.

## 12. Result

25 decisions ARCH-BP01–25. Independent choices: flat self-contained MVP description, local numeric ID candidate, reference-part frame, explicit external link cut/reject policy, strict layered validation, exact revision compatibility, bounded future modular dependencies, atomic ordinary Construction recreation, current resource quote and fresh owner initialization. Actual final schema, parser and bounds, migration cases, articulated initial pose feasibility and performance remain unresolved; no practical tests, source/config/dependency/install or Blind changes. Gameplay Systems Architecture planned substeps 10/10 after this document. Next: 6.25 Game State & Snapshots.
