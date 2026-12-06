# 6.16 — Construction Architecture

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 2/10.
**Дата:** 2026-12-06.
**Статус:** проектирование, не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Construction GDD](../02-game-design/04-construction-system.md), [Build Interface](../04-ui-ux/08-build-interface.md), [MVP](../02-game-design/17-mvp.md), [Math](06-mathematics-and-geometry.md), [Physics](08-physics-architecture.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Participants/Commands/Events](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Character/Interaction](15-character-and-world-interaction.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose and evidence

Design Game-owned placement, snapping, connection operations, editing, geometry validation, bounded plans, resources and collaborative conflicts. GD-B01–12 select hybrid graph/spatial/placement/connection/assembly/build/edit/validation/utilities/history/collaboration/simulation directions. UX-BI01–20 require independent intent-producing editor and informative preview. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) establishes headless Game and technical Engine, not an implemented construction system. Preserve those boundaries; adapt domain to RP. Alternatives: global occupancy grid, hierarchy of assembly classes, direct editor mutation, semantic graph and validated owner operations. Selected last. No scope expansion or network decisions.

## 2. Invariants

Continuous space, grid is helper; placement is not connection. Physical graph separate from functional links and logical grouping. Stable semantic identities separate from technical refs. One canonical item custody and one resource ledger. Game validates current intent independently of camera/preview. P2 FIFO coherent operation and freshness, P8 controlled consequences. No raw solver access or whole-tick atomicity promise. No arbitrary freeze or hidden information. 6.17 owns actual connectivity and physical aggregation algorithms.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-BUILD01 | Construction Ownership |
| ARCH-BUILD02 | Part & Connection Model |
| ARCH-BUILD03 | Spatial Frames |
| ARCH-BUILD04 | Grid Snap |
| ARCH-BUILD05 | Orientation & Surface Alignment |
| ARCH-BUILD06 | Socket Alignment |
| ARCH-BUILD07 | Placement Intent & Source |
| ARCH-BUILD08 | Moving Anchor Semantics |
| ARCH-BUILD09 | Preview & Read Queries |
| ARCH-BUILD10 | Geometry Validation |
| ARCH-BUILD11 | Validation Layers & Diagnostics |
| ARCH-BUILD12 | Operation Plan & Commit |
| ARCH-BUILD13 | Physical Edge Contract |
| ARCH-BUILD14 | Connect & Disconnect |
| ARCH-BUILD15 | Connection Creation Policy |
| ARCH-BUILD16 | Transform & Reconfiguration |
| ARCH-BUILD17 | Build Context & Simulation Policy |
| ARCH-BUILD18 | Batch Operations & Utilities |
| ARCH-BUILD19 | Ownership & Collaborative Conflicts |
| ARCH-BUILD20 | Resources & Removal |
| ARCH-BUILD21 | History & Undo |
| ARCH-BUILD22 | Tick Integration & Deferred Work |
| ARCH-BUILD23 | State & Public API |
| ARCH-BUILD24 | File Organization & Dependencies |
| ARCH-BUILD25 | Verification & Scope |

### 6.16.1. Construction Ownership (ARCH-BUILD01)

Alternatives: Grid as world authority; editor owns live world; generic engine builder.

**Принято:** Construction owns installed part semantics, physical connection graph, placement/edit policy, construction operation preparation and structural change requests. World owns identity and technical mapping; Definitions immutable geometry/capabilities; Interaction item custody; Mode/resource owner permissions and ledger; Energy/Signals own functional edges; Physics owns technical body state. No renderer, camera, input, network, storage or UI dependencies. Detailed rigid group algorithm 6.17.

Основания: GD-B01/04/05; ARCH-WORLD09/12; ARCH-CHAR17; ARCH-SYS19.

Проверка: 6.17/19/20/23/41 ownership audit.

### 6.16.2. Part & Connection Model (ARCH-BUILD02)

Alternatives: One class per block; one body per part; hierarchy tree.

**Принято:** Part is a stable semantic world entity referencing exact definition revision and validated config. Construction membership/physical connections explicit, not proximity or grid occupancy. Distinguish part, physical edge, rigid group, articulated assembly, logical user group and Blueprint. Graph permits cycles and multiple edges where valid, not mandatory tree. A loose part can be physically free without installed connections. Functional edges separate. Exact group IDs and derived components 6.17.

Основания: GD-B01/05; ARCH-WORLD02/07/11; ARCH-DEF03/06.

Проверка: 6.17/24 graph and identity fixtures.

### 6.16.3. Spatial Frames (ARCH-BUILD03)

Alternatives: Single global lattice; arbitrary visual matrix; group pivot equals COM.

**Принято:** Continuous RH SI world; explicit rigid frames worldFromPart, bodyFromPart, partFromMount, worldFromGrid. Global grid is fixed semantic frame; local grid anchored to stable part and defined local rigid offset, resolved from current pose (not native body ID); assembly-grid convenience may reference stable part anchor, group membership does not define a unique immutable frame. Editor draft frame external, validated world or semantic anchored request required. Pivot, geometry center, COM and mount distinct. Reject missing/invalid frame, no implicit world fallback. Local frame remains valid through body rebuild only while anchor part valid.

Основания: GD-B02; UX-BI08; ARCH-MATH03/04/10; ARCH-WORLD11.

Проверка: 6.17/29/30 moving anchor and frame tests.

### 6.16.4. Grid Snap (ARCH-BUILD04)

Alternatives: Round negative ties inconsistently; grid occupancy as collision; global step only.

**Принято:** Select nearest integer grid index with ties away from zero as ARCH-MATH12 candidate confirmed for Construction. Resolve position in selected grid frame, quantize only requested axes, transform back. Finite positive step, bounded safe index, explicit origin and axes; per-operation allowed step/ranges from Game rule or validated config, visual grid preference outside Game. At exact half step q use sign(q)*floor(abs(q)+0.5); test floating point neighborhoods without broad epsilon that changes intended tie. Quantized coordinates do not imply allowed placement or connection. No universal dimensions equal cell size.

Основания: GD-B02; UX-BI09/10; ARCH-MATH12.

Проверка: 6.39 negative/half/rotated grid fixtures.

### 6.16.5. Orientation & Surface Alignment (ARCH-BUILD05)

Alternatives: Euler rounding world axes; arbitrary scale/shear; normal alone determines rotation.

**Принято:** Use unit quaternion rigid transforms; explicit selected-frame rotation increments with reference axis/order, not round quaternion components. Surface alignment candidate uses verified semantic surface normal and tangent/reference orientation, handles parallel/degenerate aim explicitly, no unique tangent from normal alone. Free placement finite rigid pose, no shear/reflection. Actual supported surface/alignment snapping and allowed angle set per definition/mode, no final degrees. Parametric size change goes through definition resolver, not transform scale. No visual mesh triangle as authority.

Основания: GD-B02/03; ARCH-MATH08–12; ARCH-DEF09/13; UX-BI07/10.

Проверка: 6.16/30/39 quaternion and normal tests.

### 6.16.6. Socket Alignment (ARCH-BUILD06)

Alternatives: Always flip 180 degrees; align via AABB center; port equals mount.

**Принято:** Resolve current target part pose and mount local frame, new part mount and compatible interface mating transform. worldFromNewPart=worldFromTargetPart*targetPartFromMount*targetMountFromNewMount*inverse(newPartFromMount). Mating transform from connection/interface policy, no universal flip. Validate stable local keys, allowed orientation/offset/occupancy and geometry; alignment alone doesn't create edge. Config-derived mount keys stable where retained; occupied removed/changed endpoints require explicit edit migration or rejection. Socket may support multiple links only by explicit capacity.

Основания: GD-B02/04; ARCH-MATH12; ARCH-DEF11/12.

Проверка: 6.17/39 moving socket and orientation fixtures.

### 6.16.7. Placement Intent & Source (ARCH-BUILD07)

Alternatives: Client creates entity by arbitrary pose; Blueprint spawns free resources; copy item on install.

**Принято:** Typed placement intent distinguishes creation from exact catalog definition/config and installation of existing stateful item. Semantic placement discriminator free/world pose, grid anchored frame+parameters, socket anchor+interface; surface/alignment only if approved. Explicit optional connection plan, never infer from touching. Actor/tool and context validated by Game; existing item keeps Entity ID and condition, custody changes through Interaction. Catalog creation consumes mode resources or allowed unlimited policy; Blueprint is description, not resource. No caller-supplied native descriptors or cost as authority.

Основания: GD-B03/08; GD-I05; ARCH-CHAR13/17/19; ARCH-DEF15.

Проверка: 6.23/24 placement and resource tests.

### 6.16.8. Moving Anchor Semantics (ARCH-BUILD08)

Alternatives: Use stale preview world position; silently snap to different part; require global freeze.

**Принято:** Anchor intent specifies stable target ID/local key and relative placement, re-resolve pose at P2 current state. World-pose intent retains explicit world pose, not silently follow target. Revalidate endpoint revision/config/compatibility, reach, overlap and mode velocity constraints. If anchor changed but still same valid semantic interface, follow current pose by contract; if key/meaning changed reject stale expectation where required. No runtime native refs persisted. Exact acceptable relative speed/pose tolerance and permission for moving edits pending; MVP may restrict live high-speed editing explicitly, not claim universally safe.

Основания: GD-B03/07/12; ARCH-WORLD05; ARCH-PCE08/15; ARCH-CHAR16.

Проверка: 6.17/23/27 moving target and stale intent.

### 6.16.9. Preview & Read Queries (ARCH-BUILD09)

Alternatives: Ghost exists in ECS; UI validation authorizes commit; expose full hidden colliders.

**Принято:** Pure definition/placement resolution and scoped contextual read query on coherent Game state; returns independent candidate pose, available mount/connection hints and typed diagnostics with tick/incarnation context. No entity allocation, resource reservation, solver mutation or ghost collision. Presentation owns ghost mesh/colors, App draft/selection. Preview is advisory, never guarantees future placement; limited scope unknown distinguished from valid, no hidden target or obstacle detail leak. Re-run at P2 with fresh query state. No raw technical query plan in public DTO.

Основания: GD-B03/08; UX-BI06/15/20; ARCH-GAME11; ARCH-PCE17; ARCH-CHAR13.

Проверка: 6.27/30/35 preview parity and scope.

### 6.16.10. Geometry Validation (ARCH-BUILD10)

Alternatives: AABB overlap alone rejects; ignore all related bodies; touching equals penetration.

**Принято:** Use neutral Math bounds for coarse rejection/candidate pruning; authoritative allowed clearance based on verified Physics shape queries and Game geometry/interface rules. Validate finite dimensions and rigid transforms, environment bounds, overlap with world and other candidate parts, actor/seat clearance as applicable. Distinguish touching, tolerated numerical penetration, intentional authored mating overlap and forbidden penetration; explicit shape/scale-aware tolerances not final numeric. Do not blanket exclude target/assembly; exclude only replaced geometry of affected part(s) under edit plan, check proposed geometry against remaining world and each other. Sensors/query masks separate. Actual query freshness after mutations mandatory; reject unsupported shape/query, no fake exact answer.

Основания: GD-B08; ARCH-MATH11; ARCH-PHY13/15; ARCH-SYS09.

Проверка: 9/11 shape query, self filter and contact fixtures.

### 6.16.11. Validation Layers & Diagnostics (ARCH-BUILD11)

Alternatives: Warnings block every inefficient design; validate only in App; arbitrary string errors.

**Принято:** Layer structure/config/identity; rule/permission/reach/resource; frame/geometry; physical/functional endpoint compatibility; topology/mapping plan feasibility; cost and bounded work. Return typed blocking errors vs nonblocking engineering warnings with scope-safe references and stable codes. Examples unsupported definition, occupied mount, invalid pose, forbidden overlap, insufficient resources are blockers; unstable balance or disconnected optional power candidate warnings when safe. Exact warning models owned later, do not claim structural strength from preview. Expected rejection no live change. UI translates codes, no localization in Game.

Основания: GD-B08; UX-BI15; ARCH-DEF16; ARCH-PCE17.

Проверка: 6.17/19/21/23/27/39 validation.

### 6.16.12. Operation Plan & Commit (ARCH-BUILD12)

Alternatives: Mutate while validating; promise transactional solver; apply preview cached plan without refresh.

**Принято:** P2 FIFO: resolve current context and source, validate complete bounded semantic operation, prepare immutable/owned operation-specific plan (resolved parts, poses, edges, resource deltas, affected groups and technical changes), acquire candidate resources when feasible, apply controlled World/Construction/Interaction/resource changes, refresh required indexes/query state before next command, stage outcome for P11. Plan valid only in current protected phase, no arbitrary public plan execution or reused stale plan. Ordinary validation failure leaves state/custody/budget unchanged; unexpected partial technical failure faults Game, no guarantee entire tick rollback. Cleanup uncommitted allocations, do not publish partial success.

Основания: ARCH-SYS07–09/21; ARCH-PCE11/15; ARCH-WORLD13–17; ARCH-CHAR19.

Проверка: 6.17/39 fault injection and FIFO.

### 6.16.13. Physical Edge Contract (ARCH-BUILD13)

Alternatives: Edge stores native joint pointer; every rigid edge is solver joint; energy wire holds structure.

**Принято:** Stable owner-local connection ID (positive safe integer candidate with allocator per timeline); endpoints stable part IDs and part-local mount or validated custom anchor, exact connection kind/ref, local frame/axes, allowed limits/contact policy and owner state. Rigid edge means no relative motion and may aggregate body; articulated constraints separate bodies; functional links delegated to Energy/Signals. No raw body/joint handle in semantic record, mapping technical. Connection may have independent damage/strength state, Damage owns evaluation. Multiple links same endpoints valid if distinct interfaces and constraints; duplicate same logical edge rejected under explicit identity rule.

Основания: GD-B04/05; ARCH-PHY11/16; ARCH-WORLD12; ARCH-DEF11/12.

Проверка: 6.17/18/21 edge ID and mapping.

### 6.16.14. Connect & Disconnect (ARCH-BUILD14)

Alternatives: Automatic welding on contact; disconnect destroys parts; lock implies merge.

**Принято:** Connect explicit typed operation, validate endpoints existence/permissions/interface capacity, current pose/anchor fit and supported constraint. Initial rigid connect of separate bodies requires valid alignment and merge plan; no implicit snapping/teleport of already live bodies unless authorized separate reposition plan. Disconnect removes exact physical edge, not every edge between pair; recompute affected connectivity, may or may not split. Lock/unlock articulated motion distinct from rigid topology conversion, motor force distinct from constraint. Functional dependency cleanup only when domain policy requires, no automatic delete all links. Exact merge/split and joint recreation 6.17.

Основания: GD-B04/05; ARCH-PHY11/16–18; ARCH-SYS08.

Проверка: 6.17/18/19/20 graph and constraint tests.

### 6.16.15. Connection Creation Policy (ARCH-BUILD15)

Alternatives: Mandatory automatic neighbor attachment; unsupported custom anchors always accepted.

**Принято:** Explicit connection intent baseline; quick placement may include declared compatible edge(s) as one logical plan. Auto-connect is candidate policy producing bounded explicit edge list, deterministic candidate order and conflict checks; touching alone never welds. MVP prioritized rigid and required articulated types per GDD/tech, spring and unsupported backend capability conditional. Custom anchors validate geometry, frames, allowed profile and limits; no arbitrary constraint or native setter. Exact occupancy, alignment tolerances, degrees of freedom 6.17/18. No new dependency.

Основания: GD-B03/04; GD-MVP05/06; ARCH-DEF11; ARCH-PHY11.

Проверка: 6.17/18/11 joint support and edge fixtures.

### 6.16.16. Transform & Reconfiguration (ARCH-BUILD16)

Alternatives: Move one member of rigid body by direct pose setter; resize arbitrary collider; destroy then recreate identity.

**Принято:** Define semantic operations move/rotate target set, change permitted config/material, edit connection. Rigid member cannot move independently while preserving incompatible edge transforms; reject or explicit disconnect/reconnect/rebuild plan with full affected set, permissions and resource checks. Whole connected group transform candidate under authorized editor policy; articulate relative pose requires constraints and valid limits, not force solver to contradictory pose. Reconfigure uses exact definition resolver; preserve damage/charge/identity unless domain explicitly transforms them, no free repair or resource gain. Validate every affected mount/port and technical mass/inertia plan; reject dangling occupied endpoints or apply explicit reviewed migration.

Основания: GD-B07/08; ARCH-DEF08/13/15; ARCH-CHAR17; ARCH-PHY17/18.

Проверка: 6.17/19/21/23 edit preservation tests.

### 6.16.17. Build Context & Simulation Policy (ARCH-BUILD17)

Alternatives: Build mode pauses entire world; freeze on selection; free camera makes invulnerable.

**Принято:** Separate external activity/draft/selection, Game permission to perform build operation, physical state of affected construction, global Game lifecycle/mode phase. Physical manipulation uses forces; editor operations explicitly authorize pose/topology changes under mode policy. Baseline no universal freeze tool, no automatic body-kind switch on UI open. Optional stabilized/test state requires explicit semantic command, valid scope and resource/physical policy, not hidden pause or collision disable. Active moving edits conditional on safe geometry/velocity and affected bindings. Mode rules 6.23; test restore uses full Game maintenance policy 6.26, not arbitrary local undo.

Основания: GD-B06/12; ARCH-GAME08; ARCH-CHAR16; UX-BI16/19.

Проверка: 6.17/23/26/33 state and control tests.

### 6.16.18. Batch Operations & Utilities (ARCH-BUILD18)

Alternatives: Symmetry tool writes directly to world; each repeated placement partially succeeds silently.

**Принято:** Multi-place, pattern, symmetry, duplicate and group transform produce bounded explicit semantic operation plan. External tools may calculate candidate transforms but Game validates all results, pairwise candidate overlap and aggregate cost. Baseline all-or-reject on expected validation for declared atomic logical batch; no partial success unless explicitly different result contract. Native failure after partial writes faults, not true transactional guarantee. Blueprint expansion 6.24 shares planner and limits. Mirror geometry not negative-scale rigid transform: only supported mirrored definition/config and proper rotation, otherwise reject. No generic in-Game gizmo/UI DSL.

Основания: GD-B09; UX-BI13/14; ARCH-MATH09; ARCH-PCE12/15.

Проверка: 6.24/39 batch bounds and symmetry tests.

### 6.16.19. Ownership & Collaborative Conflicts (ARCH-BUILD19)

Alternatives: Selection locks world; creator owns all forever; whole construction mutex.

**Принято:** Use existing participant membership/permission policy, distinguish creator/owner/control and editing rights. P2 FIFO revalidation against latest state: overlapping placement, same occupied mount, item or budget competition handled by actual earlier successful operation, later rejects if invalid. Independent edits allowed if constraints hold. Baseline no persistent reservation or global editing lock; optional semantic reservation only explicit mode need with bounded lifetime in logical ticks, not UI selection. Damage permission distinct from editor removal. Scope-safe rejection no hidden blocker details. No transport authority/coordination protocol.

Основания: GD-B11; ARCH-PCE04/11/15/17; ARCH-SYS07.

Проверка: 6.23/27/7 conflict and permission fixtures.

### 6.16.20. Resources & Removal (ARCH-BUILD20)

Alternatives: Delete refunds full cost; item disappears then cloned; placement free if preview accepted.

**Принято:** Creation/install/remove/replace have explicit resource source and mode-authorized cost/refund policy. Prepare budget check on aggregate plan and debit once at coherent application, not admission/preview. Removal distinguishes uninstall to world/storage preserving item ID and state, authorized dismantle/salvage, destruction via Damage; no implicit refund or health reset. Clean affected physical edges and functional dependencies via owners; control/seat/manipulation consequences coordinated. Exact refund, budget and salvage rules 6.23, no invented economy. Native failure handled by fault model, ordinary refusal no debit.

Основания: GD-B03/07/08; ARCH-CHAR17–19; ARCH-SYS07/19.

Проверка: 6.17/21/23 conservation and cleanup.

### 6.16.21. History & Undo (ARCH-BUILD21)

Alternatives: Restore whole world on Ctrl+Z; replay original command ignoring changes.

**Принято:** External virtual draft history separate from Game live operations and full Game history. Live undo candidate is a new validated inverse/compensating operation using current context, permission, item/resource and topology checks. May reject if intervening changes make inverse invalid; no promise arbitrary reversibility, no automatic refund, no undo of unrelated actions. Redo is fresh validated intent. Batch history logical grouping only as supported; retain bounded semantic operation receipt/inverse-relevant facts if needed, not raw solver pointers. Full restore only maintenance scope, 6.25/26. No mandatory comprehensive live undo MVP.

Основания: GD-B10; UX-BI17; ARCH-GAME13–16; ARCH-PCE23.

Проверка: 6.24/26/35 history and conflict tests.

### 6.16.22. Tick Integration & Deferred Work (ARCH-BUILD22)

Alternatives: Apply edits during solver callbacks; powered build bypass FIFO; defer all graph changes until end.

**Принято:** Initial semantic placement/connect/edit/removal executes in P2 safe operation window, required mapping and query freshness before next dependent command. P1/P9 authorized scenario/mode operations, P8 damage and structural consequences reuse same consistency primitives with different owner permission semantics. No structural changes P3–P7 baseline. Powered deferred editing not baseline; if later required define explicit reservation, revalidation, terminal outcome and FIFO conflict contract with 6.19. Do not mark applied when merely planned. Graph rebuild algorithm 6.17; no automatic per-tick whole-world rebuild.

Основания: ARCH-SYS04/07–09/17; ARCH-CHAR20/23; ARCH-PCE16.

Проверка: 6.17/19/21/39 phase tests.

### 6.16.23. State & Public API (ARCH-BUILD23)

Alternatives: Expose mutable graph and body handles; serialize ghost; full state in preview.

**Принято:** Public candidate scoped preview, available mount/connection description, semantic part/connection queries and typed commands via @game. Internal plans, graph mutators and technical mappings not public. Full checkpoint captures installed part/connection semantics, canonical config, required owner state/allocators and physical continuation; no draft ghost, selection, editor camera or raw handles. Derived indexes rebuilt. Limited world cannot invent hidden collisions, graph endpoints or resource state; unknown preview/reject unsupported command calculation per 6.27. Blueprint captures description not live identity/charge/history by default per 6.24.

Основания: ARCH-GAME03/11/13/15/17; ARCH-WORLD18/19; ARCH-DEF17.

Проверка: 6.24–27/41 state/export audit.

### 6.16.24. File Organization & Dependencies (ARCH-BUILD24)

Alternatives: Construction imports all domain implementations; graph imports editor; global build helpers.

**Принято:** Owner-local parts/spatial/placement/connections/editing/validation/operations plus graph/assemblies reserved for 6.17 detailed design. Composition coordinates cross-owner changes via narrow capabilities; Construction consumes lower definitions/world/participants/intent/event leaves, neutral @engine, no reverse core/systems import. Interaction may request construction operation through supplied port; Construction takes custody/permission/resource facts and operation ports without importing Interaction runtime back. Validation consumes plan contracts and pure geometry, not coordinator or commit implementation. Explicit dependency DAG below, no global service locator. Actual file names candidate, combine small leaves if justified.

Основания: ARCH-GAME19/20; ARCH-CHAR25; ARCH-SYS23.

Проверка: 6.17/41 static graph.

### 6.16.25. Verification & Scope (ARCH-BUILD25)

Alternatives: Claim solved physics from design; add full editor, mechanisms and history now.

**Принято:** Preserve GD-MVP05 basic placement, connections and editing. Verify grid/negative coordinates, moving anchors, socket frames, shape clearance, atomic logical batch validation, item identity, resource/permission conflicts, supported connection backend, topology change, restore and scope. No final dimensions, tolerances, velocity limits, complete connection catalog, exact solver rebuild or balance. No new code/config/install/tests/assets, no Blind changes, no network design. 6.17 formalizes graph/group/body mapping, mass/momentum/rebuild; 6.39 test plan; 8/9/11 actual feasibility.

Основания: GD-MVP05/06/18; ARCH-PR17/18; TS-PE17/18.

Проверка: 6.17/39/41/42 and 8/9/11/13.

## 4. Projected file organization

```text
game/src/construction/
├── parts/
│   ├── part.types.ts
│   ├── part.component.ts
│   └── createPart.ts
├── spatial/
│   ├── constructionFrame.types.ts
│   ├── resolveConstructionFrame.ts
│   ├── snapToGrid.ts
│   ├── alignMounts.ts
│   └── resolvePlacementPose.ts
├── placement/
│   ├── placement.types.ts
│   ├── preparePlacement.ts
│   └── previewPlacement.ts
├── connections/
│   ├── connection.types.ts
│   ├── connectionId.ts
│   ├── validateConnection.ts
│   ├── prepareConnect.ts
│   └── prepareDisconnect.ts
├── editing/
│   ├── edit.types.ts
│   ├── prepareTransform.ts
│   ├── prepareReconfiguration.ts
│   └── prepareRemoval.ts
├── validation/
│   ├── constructionDiagnostic.types.ts
│   ├── validatePlacementGeometry.ts
│   └── validateConstructionOperation.ts
├── operations/
│   ├── constructionPlan.types.ts
│   ├── prepareConstructionOperation.ts
│   ├── applyConstructionOperation.ts
│   └── prepareBatchOperation.ts
├── graph/                  # detailed in 6.17
├── assemblies/             # detailed in 6.17
└── index.ts
```

28 candidate TypeScript files, not scaffolding. graph/ and assemblies/ responsibility placeholders only; no files specified here. Commands/intents and events/facts use prior owner-local leaf contracts. Operation plan types may aggregate specific lower data contracts but cannot import commit implementation. No generic undo framework or one-file-per-trivial helper requirement.

| Importer | Allowed providers (abstract) |
| --- | --- |
| index | operations, selected semantic contracts and preview |
| operations implementation | placement, connections, editing, validation, graph/assemblies operations, lower owner capabilities |
| placement | parts, spatial, validation contract/helpers, plan contract leaves |
| connections / editing | parts, spatial, validation contract/helpers, plan contract leaves, graph read ports |
| validation | parts, spatial, lower contracts, plan contract leaves |
| spatial | parts semantic contracts, lower frame/Math helpers |
| graph/assemblies | detailed in 6.17; no reverse import of higher edit/placement orchestration |
| lower owners | no Construction runtime import |

Core/systems invoke owner operations; cross-owner custody, resources, permission and control cleanup coordinated through supplied narrow ports. No Construction→Interaction runtime or reverse runtime cycle. Internal helper imports use relative owner paths, no self barrel. Abstract DAG excludes future graph/assemblies internals, does not prove actual file closure.

## 5. Spatial and placement contracts

Illustrative types, not implemented signatures:
```ts
type tPlacementFrame =
  | { readonly kind: 'world'; readonly worldFromGrid: iRigidTransform }
  | { readonly kind: 'part'; readonly partId: tEntityId;
      readonly partFromGrid: iRigidTransform };

type tPlacementSource =
  | { readonly kind: 'catalog'; readonly definition: iDefinitionRef;
      readonly configuration: iPartConfiguration }
  | { readonly kind: 'existingItem'; readonly entityId: tEntityId };
```
Frame input is validated against allowed semantic origin/axes and rules, not arbitrary authorization. World-pose and anchor-relative intent separate. Exact mount key, expected semantic revision where needed, connection plan and allowed source parameters refined with domain schemas. Source determines creation vs custody transfer, not input origin.

For grid frame G, local p=inv(worldFromGrid)*worldPoint, quantize each selected coordinate q=x/step with index sign(q)*floor(abs(q)+0.5), then transform back. For step 0.5 m, +0.25→+0.5 and -0.25→-0.5 at exact ties. No global epsilon or grid occupancy assumption. Numerical range and floating tie neighborhoods tested. Socket:
`worldFromNewPart = worldFromTargetPart · targetPartFromMount · targetMountFromNewMount · inverse(newPartFromMount)`.
Explicit mating frame, not universal 180 degrees. Local mounts follow current semantic part pose through body rebuild. Surface normal needs tangent/reference orientation. Quaternion rigid transforms, no scale/shear/reflection.

| Intent | Resolution at execution |
| --- | --- |
| Free world pose | Keep requested validated world pose |
| Grid | Resolve current allowed grid frame, snap selected axes |
| Socket | Resolve live semantic mount and mating transform |
| Surface / alignment | Conditional supported geometric rule; validate orientation |
| Existing item installation | Preserve identity/config/condition; coordinate custody |
| Catalog placement | Resolve exact revision/config, validate resource policy |

Placement never implies automatic connection. Explicit quick-place connection plan is allowed, subject to all validation.

## 6. Validation and execution

```mermaid
flowchart TD
 A["Semantic build intent"] --> B["Resolve source, actor, current frame"]
 B --> C["Definition / permission / resource validation"]
 C --> D["Shape clearance / endpoint compatibility"]
 D --> E["Bounded operation plan and affected topology"]
 E --> F["Prepare technical changes"]
 F --> G["Controlled owner application P2"]
 G --> H["Refresh required mapping and query state"]
 H --> J["Candidate outcome, commit at P11"]
 C -->|expected rejection| R["No operation mutation"]
 D -->|expected rejection| R
 E -->|expected rejection| R
 G -->|unexpected partial fault| X["Faulted Game"]
```

Preview uses same pure resolution and scope-safe validation where available, no live body/ECS/ledger mutation. AABB candidate pruning is not proof of actual collision; use verified shape query and explicit filters. Validate candidate-vs-world and candidate-vs-candidate geometry, including target body colliders unless particular replaced geometry excluded. Touching and permitted mating overlap distinguished from penetration. Actual tolerances, minimum dimensions and movement limits not selected. Unknown scope or unsupported shape is not green-light. No broad assembly exclusion.

| Diagnostic candidate | Category |
| --- | --- |
| invalidDefinition / invalidConfiguration | Blocking |
| staleAnchor / invalidFrame | Blocking |
| notPermitted / unavailableTarget | Blocking, scope-safe |
| mountOccupied / incompatibleConnection | Blocking |
| forbiddenOverlap / unsupportedShape | Blocking |
| insufficientResources / operationLimit | Blocking |
| possible instability / optional power disconnected | Warning if supported and no invariant violation |

No final reason taxonomy or warning physics claim. Operation plan includes resolved affected parts and connections, poses, custody/resource deltas, physical change requests and required cleanup. Only valid within current protected operation. Prepare allocations where feasible, no claim native transactional guarantee. Normal rejection no debit or mutation, unexpected partial error faults instance. Required event/outcome prepared before P11. Later FIFO commands see earlier changes and refreshed queries.

## 7. Physical connections and edits

| Semantic relation | Technical implication |
| --- | --- |
| Rigid edge | Candidate shared rigid body; not mandatory individual joint |
| Revolute / prismatic | Separate moving rigid groups and supported joint |
| Spring / other constraint | Conditional actual backend and domain semantics |
| Energy / signal edge | Separate owner network; no physical fastening implied |
| Logical group | Organizational metadata, no physical constraint |

Connection record candidate: stable ID, exact definition/kind, endpoint part IDs and mount/custom anchor, local frames/axes, limits/contact policy, required state. Technical joint/body refs kept in mapping. Duplicate identity rules and occupancy capacity checked. Remove exact edge; alternate path may retain group. Locking a joint is not automatically rigid merge. Motor separate from passive constraint. Functional cleanup via owner policy.

| Operation | Baseline |
| --- | --- |
| Place / install | Validate source, pose, optional explicit edges and cost |
| Connect / disconnect | Exact edge and topology plan |
| Transform | Authorized target set; reject incompatible existing constraints or explicit rebuild |
| Reconfigure | Re-resolve definition, preserve identity/state, validate affected endpoints |
| Remove / uninstall | Explicit destination/custody or approved dismantle policy |
| Batch | Validate complete plan and aggregate cost; expected rejection all-or-reject |
| Undo / redo | New validated operation if supported; no global rewind |

Rigid member move cannot silently preserve invalid relative edge. Transform whole group only under authorized edit policy; physical manipulation uses forces, not editor teleport. Mirror may require supported mirrored content, not negative-scale rigid transform. No default freeze, no pause caused by camera. Grouping and selection do not reserve objects. Draft and virtual history external. Full snapshot restore separate maintenance operation; no guaranteed live undo. No final salvage/refund rules.

## 8. Collaboration and ownership

| Data | Owner |
| --- | --- |
| Identity / technical mapping | World |
| Definition / nominal properties | Definitions |
| Installed part semantics / physical edges | Construction |
| Item custody | Interaction |
| Resource balance / cost policy | Mode/resource owner |
| Active control | Participants |
| Functional links | Energy / Signals |
| Technical body state | Physics |
| Damage evaluation | Damage |

P2 sequence example: A installs part at mount M; B requests same exclusive mount. A applies if valid, refreshes mappings/occupancy; B revalidates and rejects if occupied. Both committed outcomes at P11. If A fails validation, B may succeed. No global lock or implicit reservation. Aggregate multi-placement validation includes overlaps and cost before mutation; no silent partial success. Resource debit/refund per approved policy exactly once. Existing item remains same Entity ID, configuration, charge/damage, custody transitions once. No fabricated resource from Blueprint. Destruction P8 distinct from editor removal.

## 9. Integration and continuation

P1/P9 authorized mode operations; P2 ordinary semantic construction; P3 freshness and sample; P4–P7 no structural change baseline; P8 damage consequences; P10/P11 verify coherent state and publish. Powered deferred build not baseline, needs reviewed reservation/revalidation/outcome ordering. Same topology primitives reused with owner-specific rules, not arbitrary public mutation. 6.17 defines rigid graph, connected components, mass/inertia/momentum and physical reconstruction. Capture semantic parts/edges, counters and required state with physical continuation; derived indexes rebuilt. No ghost, editor selection/camera, raw SDK handle. Limited scope cannot fabricate hidden obstacles or claim complete clearance. Public scoped preview and typed commands only.

## 10. Verification gates

| Future test | Expected result |
| --- | --- |
| Grid signs and exact ties | Symmetric round away from zero, valid rotated frame |
| Socket alignment / moving anchor | Correct local mating transform and live pose |
| Invalid/stale target / occupied mount | Explicit rejection, no mutation |
| Touch vs penetration / shape query | Actual supported geometry policy, no AABB-only proof |
| Multiple candidate parts / aggregate cost | Complete plan validation |
| Concurrent mount / resource edits | FIFO, no double debit or duplication |
| Install/uninstall damaged item | Same identity and owner state |
| Rigid member transform / config change | No invalid preserved edges/ports |
| Disconnect edge with alternate path | No erroneous split |
| Articulated lock vs rigid merge | Distinct policies |
| Preview vs execution / hidden geometry | Advisory scope-safe result, execution revalidation |
| Batch failure / native fault | Normal no mutation; unsafe partial fault, no false commit |
| Restore / stale context | Canonical data rebuilt, old context rejected |
| Independent instances / static graph | No shared mutable state or forbidden imports |

Planned only. MVP scope GD-MVP05 unchanged; exact dimensions, tolerances, limits, allowed tools and supported joint implementations unresolved. 6.17/18/19/20/21/23/24 domain detail; 6.25–27 state and scope; 6.29/30/35 editor; 6.39/41/42 verification. 8/9/11 actual feasibility, 13 performance.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-BUILDR01 | Grid becomes authoritative topology | Critical | 6.17/41 |
| ARCH-BUILDR02 | Wrong frame / mating transform on moving part | Critical | 6.17/11 |
| ARCH-BUILDR03 | AABB-only or broad self-filter permits overlap | Critical | 9/11 |
| ARCH-BUILDR04 | Stale preview bypasses current validation | Critical | 6.27/35 |
| ARCH-BUILDR05 | Physical and functional edge semantics conflated | Critical | 6.17/19/20 |
| ARCH-BUILDR06 | Item duplicated or repaired by install/removal | Critical | 6.23/11 |
| ARCH-BUILDR07 | Resource debit/refund duplicated under conflict | Critical | 6.23/11 |
| ARCH-BUILDR08 | Partial native mutation reported successful | Critical | 6.17/11 |
| ARCH-BUILDR09 | Occupied mount/port invalid after reconfiguration | Critical | 6.17/19/20 |
| ARCH-BUILDR10 | Moving edit invalidates physics/control consistency | Critical | 6.17/18/11 |
| ARCH-BUILDR11 | Disconnect destroys still-connected rigid group | Critical | 6.17/11 |
| ARCH-BUILDR12 | Editor/camera bypasses permission or pauses world | Critical | 6.23/29/33 |
| ARCH-BUILDR13 | Hidden geometry leaked through diagnostics | Critical | 6.27/7 |
| ARCH-BUILDR14 | Live undo rewinds unrelated actions/resources | Critical | 6.26/35 |
| ARCH-BUILDR15 | Batch expansion and query work unbounded | Critical | 6.24/39 |
| ARCH-BUILDR16 | Candidate joint/shape unavailable in actual SDK | Critical | 9/11 |
| ARCH-BUILDR17 | Floating tie / snap tolerance inconsistent | High | 6.39 |
| ARCH-BUILDR18 | Surface alignment degeneracy or improper mirror | High | 6.30/39 |
| ARCH-BUILDR19 | Overspecified editor tools expand MVP | High | 6.42 |
| ARCH-BUILDR20 | Persistent reservation/lock unnecessary complexity | High | 6.23/35 |
| ARCH-BUILDR21 | Operation coordinator duplicates owner logic | High | 6.41/12 |
| ARCH-BUILDR22 | Full-world query/rebuild on every small edit | High | 6.17/13 |
| ARCH-BUILDR23 | Warnings misrepresent actual structural safety | High | 6.17/21 |
| ARCH-BUILDR24 | Powered deferred edit violates FIFO/outcome contract | Critical | 6.19/39 |

24 records, 17 critical and 7 high, all open; overlaps prior design risks possible.

## 12. Result

25 decisions ARCH-BUILD01–25. Independently selected symmetric grid tie rule, semantic part-relative frame, explicit placement/connection separation, candidate operation plan, scoped advisory preview, bounded all-or-reject validation for logical batches and explicit live inverse operation policy. Moving edit limits, numerical geometry tolerances, physical aggregation, actual SDK behavior and economy remain unresolved. No source, configuration, dependencies, assets, install, practical tests or Blind changes. Next: 6.17 Structural Graph & Assemblies.
