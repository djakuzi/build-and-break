# 6.17 — Structural Graph & Assemblies

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 3/10.
**Дата:** 2026-12-06.
**Статус:** проектные решения, математические ориентиры и критические feasibility gates; не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Construction GDD](../02-game-design/04-construction-system.md), [Physics GDD](../02-game-design/06-physics-system.md), [Damage](../02-game-design/11-damage-and-destruction.md), [Physics Tech](../05-tech-stack/06-physics-engine.md), [Math](06-mathematics-and-geometry.md), [Physics](08-physics-architecture.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Construction](16-construction-architecture.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

GD-B01/04/05 and GD-P09–11 require semantic graph, automatic rigid aggregation, approximate structural loads and local rebuild. TS-PE07/08/11/12/13 and TS-PER01/03/12 identify mass, load, topology and performance gates. ARCH-PHY16–19 explicitly reserve algorithms for this step. Blind [engine-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) describes technical Engine boundaries and initially simple movement/collision; no ready compound construction implementation established. Preserve headless composition, not Blind's simpler physics implementation. Alternatives: one body per part with many fixed joints, hierarchy of assembly entities, full rebuild of world, canonical multigraph + connected rigid aggregation and local replacement. Selected last. No actual solver verification now.

## 2. Invariants

Parts retain semantic identities through physical remap. Only active aggregatable rigid edges define rigid connected components; other physical constraints define articulated connectivity, functional edges independent. No solver/world mutation during graph traversal or native callbacks. Closed dynamic split/merge must meet mass and momentum invariants within validated tolerance; open systems explicitly account matter/work/impulse. No exact stress or reaction claim from aggregate contact data. Coherent per-operation changes in P2, consequences P8, publication P11. No raw technical handles in public or portable semantic state.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-STRUCT01 | Graph Ownership |
| ARCH-STRUCT02 | Canonical Records & Indexes |
| ARCH-STRUCT03 | Rigid Connectivity |
| ARCH-STRUCT04 | Articulated & Logical Assemblies |
| ARCH-STRUCT05 | Traversal & Local Affected Set |
| ARCH-STRUCT06 | Alternate Paths & Batch Topology |
| ARCH-STRUCT07 | Rigid Group Identity & Revision |
| ARCH-STRUCT08 | Frames & Pose Continuity |
| ARCH-STRUCT09 | Collider Mapping & Physical Attribution |
| ARCH-STRUCT10 | Mass Contributions |
| ARCH-STRUCT11 | Aggregate COM & Inertia |
| ARCH-STRUCT12 | Split Continuity |
| ARCH-STRUCT13 | Merge Continuity |
| ARCH-STRUCT14 | Static/Kinematic & Anchored Groups |
| ARCH-STRUCT15 | Joint Remapping & Constraints |
| ARCH-STRUCT16 | Local Rebuild Plan |
| ARCH-STRUCT17 | Failure & Resource Ownership |
| ARCH-STRUCT18 | Rebuild Notifications & Dependent State |
| ARCH-STRUCT19 | Structural Load Evidence |
| ARCH-STRUCT20 | Tree Load Candidate |
| ARCH-STRUCT21 | Cyclic Load Candidate |
| ARCH-STRUCT22 | Load-to-Damage Boundary |
| ARCH-STRUCT23 | Phase & Budget Contract |
| ARCH-STRUCT24 | Checkpoint & Scope |
| ARCH-STRUCT25 | File Organization & Dependencies |
| ARCH-STRUCT26 | Verification & Feasibility Gates |

### 6.17.1. Graph Ownership (ARCH-STRUCT01)

Alternatives: ECS relation graph as authority; Physics discovers assemblies; spatial adjacency defines welding.

**Принято:** Construction owns canonical semantic physical multigraph of active physical parts and explicit physical connections. World owns identity and technical association, Physics owns live bodies/constraints, Definitions owns immutable properties. Nodes are stable Entity IDs, not body/eid, and edges stable Connection IDs. Functional networks, user groups and inventory custody distinct. No implicit graph inferred from contacts, rendering or hierarchy.

Основания: GD-B01/04/05; GD-P09; TS-EC09/10; ARCH-BUILD01/02; ARCH-WORLD12.

### 6.17.2. Canonical Records & Indexes (ARCH-STRUCT02)

Alternatives: Store duplicate edge objects in each part; pair-key excludes parallel edges.

**Принято:** Canonical edge record keyed by Connection ID, endpoint IDs plus part-local anchor/frames, kind and connection definition revision, limits and physical policy. Connection lifecycle/active rigidity explicit; Damage owns damage evaluation and canonical condition field per agreed owner boundary. Derived adjacency Map<PartId, Set<ConnectionId>> contains exact incident edges; no second mutable truth. Reject invalid self edges, dangling endpoints, incompatible duplicates and occupancy violations; allow distinct valid parallel edges and cycles. Add/remove updates both adjacency endpoints coherently. Stable positive safe integer Connection ID with checkpointed allocator; no reuse in timeline.

Основания: ARCH-BUILD13–15; GD-B04; ARCH-WORLD03/09; ARCH-PCE23.

### 6.17.3. Rigid Connectivity (ARCH-STRUCT03)

Alternatives: All physical edges unioned; locked motor treated as weld; one body per whole machine.

**Принято:** Rigid groups are connected components of active rigid-aggregation edges only; singleton active physical part is a group. Articulated links (revolute/prismatic etc), contact, energy and signal edges do not union groups. Fixed constraint not aggregatable when explicit policy requires separate bodies; do not silently treat rigid semantic weld as nonaggregatable: distinction and supported representation must be declared. Locking a joint changes limits/control not implicit weld. Static/dynamic compatibility validated before accepting aggregation. No artificial separate body per rigid edge.

Основания: GD-P09; TS-PE08; ARCH-PHY11/16; ARCH-BUILD14.

### 6.17.4. Articulated & Logical Assemblies (ARCH-STRUCT04)

Alternatives: One rooted tree of machines; global construction ownership inferred by connectedness.

**Принято:** Build quotient graph: rigid groups are vertices, supported nonaggregated physical constraints edges, including permitted parallel/cyclic constraints. Articulated assembly is connected component of this quotient graph for physical connectivity; singleton valid. Logical groups/construction labels may span multiple physical groups, retain distinct semantics and permissions; no automatic ownership transfer after merging or splitting. Functional topology remains independent. No required ECS entity for group/assembly. Reusable subassembly description in 6.24.

Основания: GD-B05; ARCH-WORLD12; ARCH-BUILD02; GD-P08.

### 6.17.5. Traversal & Local Affected Set (ARCH-STRUCT05)

Alternatives: Union-find only supports deletion; rebuild full world every edit; recursive traversal without bounds.

**Принято:** Baseline adjacency + iterative BFS/DFS on rigid subgraph, no new graph library or dynamic connectivity structure. For a batch, collect old rigid groups incident to removed/added/modified nodes/edges, include both endpoints and any newly reached rigid neighbors in final graph, expand until closed under final rigid adjacency; new singleton included, removed nodes excluded. Recompute final components only in that closed affected set. Nonaggregating edge changes alone update quotient/joint plan without recomputing unrelated rigid bodies. O(Va+Ea) traversal for affected vertices/edges with maintained indexes, excluding sorting/plan/native costs; worst case whole connected component. Union-find optional measured optimization for additions, never sole deletion algorithm. Stable sorted IDs where order matters; bounded work before accepting edits.

Основания: GD-P11/16; TS-PE13; ARCH-SYS07–09/20; ARCH-BUILD18.

### 6.17.6. Alternate Paths & Batch Topology (ARCH-STRUCT06)

Alternatives: Every broken edge splits; process each fracture with intermediate rebuild.

**Принято:** Prepare final candidate graph for one coherent operation or bounded simultaneous P8 consequence batch; evaluate connectivity after all validated edge/node changes. Removing one edge with alternate path or parallel edge may leave same rigid partition, update semantic graph/load caches only; no unnecessary body replacement when physical shape/mass/pose/constraint policy unchanged. Multiple removals can jointly split even if individually nonbridge. P2 FIFO operations remain distinct (dependent next command sees previous result). No batch-wide optimization that changes command semantics. P8 ordering per Damage rules, no unbounded cascade.

Основания: GD-P11; GD-DD05/07/10; ARCH-SYS07/17; ARCH-BUILD12/14.

### 6.17.7. Rigid Group Identity & Revision (ARCH-STRUCT07)

Alternatives: Use native body handle or smallest part as permanent ID; reuse old group after split unpredictably.

**Принято:** Select separate positive safe integer tRigidGroupId and allocator scoped to logical timeline. Preserve ID for unchanged membership (including edge-only changes and same-membership rebuild); increment group representation revision on relevant binding/pose-geometry contract replacement, topology revision separately on graph change. For true membership change retire affected old groups and allocate new IDs for all resulting changed groups in stable order by minimum member ID, including merge/split/attach/detach; no ambiguous survivor selection. Unchanged groups retain ID/revision. Group reference not durable part identity; external references must re-resolve via member/semantic anchor or reject with incarnation/revision guard. No independent permanent articulated ID required baseline; compute connected component description when needed. Persist group IDs/allocator and required revisions for continuation, derive membership from graph and validate saved association. Exact public group query scope 6.27.

Основания: ARCH-WORLD03–05/12; ARCH-CO06; ARCH-BUILD03; GD-B05.

### 6.17.8. Frames & Pose Continuity (ARCH-STRUCT08)

Alternatives: COM is part origin; body frame follows arbitrary native principal axes; reparent every part using render matrix.

**Принято:** Choose deterministic group reference frame from lowest surviving member ID at creation/rebuild (same-membership existing frame retained when valid); local part transforms computed from captured coherent world poses via inverse(worldFromBody)*worldFromPart, not using visual transforms or COM as origin by assumption. Distinguish body reference origin, world COM and inertia principal frame; technical backend may use own representation via verified mapping. New body pose and local shapes reproduce surviving part world geometry within explicit tolerance for non-reposition operations. Rigid constraints store actual mating relation; cyclic closure checks reject inconsistent relation, do not snap silently to satisfy loop. Explicit authorized reposition operation separately defines external work and changed poses. No graph traversal as transform authority after body exists.

Основания: ARCH-MATH10/13; ARCH-WORLD10/11; ARCH-BUILD03/06/14/16; TS-PE07.

### 6.17.9. Collider Mapping & Physical Attribution (ARCH-STRUCT09)

Alternatives: One compound collider loses part identity; body hit mapped to arbitrary first member.

**Принято:** Each part has zero or more supported colliders with stable local shape/role keys; aggregate body can carry multiple per-part colliders. Prefer individually addressable per-part collider records, not merged geometry losing semantic contact identity; one technical collider maps uniquely to semantic part/role or explicit environment owner. Part→group semantic membership Construction, part→body/shape ref and local transform World, group→body association coordinated with World; no duplicate editable membership. Joint association keyed Connection ID, native refs private. Material/contact/filter policy per collider where supported. Verify exact backend capabilities; unknown/unmapped technical hit explicit, never damage arbitrary member.

Основания: GD-P06/09; TS-PE06/08/14; ARCH-PHY13–16; ARCH-WORLD11.

### 6.17.10. Mass Contributions (ARCH-STRUCT10)

Alternatives: Use full collider volume for hollow part; add explicit mass plus density again; cargo/seat counted twice.

**Принято:** Resolve each part's nominal physical mass and local COM/inertia contributions from approved definition/config, damage and owner state. Include payload, installed equipment and seated operator once through explicit contribution owner; removed mass not preserved in remainder, stored nonspatial mass represented where applicable. Select one supported solver mass contribution policy per group (collider contributions or authored additional mass with corresponding collider policy), verify backend mass/COM/inertia against expected semantic model. Never blindly add both. For purely dynamic closed fixture mass positive, finite, symmetric physically admissible inertia; actual solver values authoritative for live dynamics. Reconfiguration changes mass with explicit incoming/outgoing matter and motion policy, not closed-system conservation claim.

Основания: GD-P05; TS-PE07; ARCH-DEF10; ARCH-PHY08; ARCH-CHAR18/21.

### 6.17.11. Aggregate COM & Inertia (ARCH-STRUCT11)

Alternatives: Average part centers unweighted; sum tensors in local frames; treat COM as origin.

**Принято:** Use common world or declared body frame: M=sum m_i, C=sum(m_i c_i)/M. Rotate each central inertia into same frame I_i=R_i I_local R_i^T; shift to C by parallel-axis theorem, sum I_C=sum(I_i+m_i[(r_i·r_i)I3−r_i r_i^T]). Include all nonoverlapping physical contributions. Do not mix local/principal/world tensor or solver mass vs nominal inconsistently. Validate finite positive M, symmetry, nonnegative principal moments and physical admissibility; require invertible well-conditioned dynamic tensor for unconstrained rotational momentum solve or explicit supported constrained model. No arbitrary epsilon inverse or silent diagonal approximation. Compare solver actual mass properties and reject unsupported representation before accepting where possible.

Основания: ARCH-MATH13; ARCH-PHY08/18; TS-PE07; GD-P05.

### 6.17.12. Split Continuity (ARCH-STRUCT12)

Alternatives: Copy original COM velocity to all fragments; zero all velocities; add unexplained separation kick.

**Принято:** For dynamic rigid group split without pose change/mass loss/external impulses, capture old actual COM C, linear v, angular omega. For each new group's actual world COM C_j set v_j=v+omega×(C_j−C), omega_j=omega; recreate surviving world poses, recompute mass/inertia. Conserves linear and angular momentum and rigid-field kinetic energy for exact partition of same mass/inertia in closed fixture. Use actual solver supported mass properties consistently. Any modeled fracture impulse, ejected mass, released stored energy or removal separately accounted, not automatic kick. For removed component preserve outgoing velocity if remains physical item; if deleted/salvaged record explicit sink policy. Rebind contacts/support/grabs by stable identity or revoke. No unconditional conservation for static/kinematic or mass-changing events.

Основания: ARCH-PHY18; ARCH-MATH13; GD-P11; TS-PER03; ARCH-CHAR08/14.

### 6.17.13. Merge Continuity (ARCH-STRUCT13)

Alternatives: Average velocities; choose biggest body's velocity; conserve kinetic energy in inelastic weld.

**Принято:** Only merge already aligned eligible bodies or explicitly repositioned by authorized plan. For closed dynamic merge with consistent unchanged mass: P=sum m_i v_i; L_C=sum(I_i_world omega_i+(c_i−C)×m_i v_i); v_new=P/M and omega_new=solve(I_C,L_C). Use total angular momentum about same new COM, world tensor; no direct matrix inverse if poor conditioning. Recreate poses; inelastic projection may lose kinetic energy, not create energy; check E_after≤E_before within tolerance for exact closed case. Loss may be dissipated by explicitly defined damage/heat model, not automatic charge. Relative speed and merge eligibility limits still 6.23/11. Source added parts, external work, support/kinematic drivers and mass changes require separate policy; no universal conservation guarantee. Unsupported restricted rotation/locked axes/mass policy rejects live merge until designed.

Основания: ARCH-PHY18; TS-PE07/13; GD-P05/11; ARCH-BUILD08/14.

### 6.17.14. Static/Kinematic & Anchored Groups (ARCH-STRUCT14)

Alternatives: Infinite mass in average; dynamic group weld to fixed wall keeps momentum; silently freeze.

**Принято:** Physical group body-kind policy explicit. Baseline homogeneous dynamic merge/split supported candidate; static-to-static may rebuild static geometry if allowed; mixed static/dynamic/kinematic weld rejected unless owner defines explicit anchoring/release transition, support impulse/external work, compatible poses and permission. Anchored assembly may become fixed through explicit policy, no claim closed-system conservation. Kinematic drivers carry semantic motion contract; no choose motion from arbitrary member. On dynamic detach from moving support inherit point velocity only per validated policy. Static scenery not automatically graph node; explicit anchor representation when required. Never convert on editor selection.

Основания: TS-PE05; ARCH-PHY06/18; GD-B12; ARCH-BUILD17; ARCH-CHAR21.

### 6.17.15. Joint Remapping & Constraints (ARCH-STRUCT15)

Alternatives: Copy native joint handle; convert all anchors to body origin; preserve invalid same-body joint.

**Принято:** Capture affected incident nonaggregated edges and required configuration/control/continuation before native replacement. Compute new body-local anchor/frame from current part-local endpoint via bodyFromPart, convert axes consistently, preserve semantic limit/reference coordinate and motor target if supported; do not reset hinge zero/turn counters inadvertently. Recreate only affected joints; unchanged neighboring body remains, may be woken if affected. If final rigid grouping puts articulated edge endpoints on same body, reject expected edit unless explicit valid semantic removal/conversion; damage consequence must have defined resolution or fault, not quietly drop constraint. Cyclic constraint feasibility and independent local axes/frames, warm start/accumulated impulses and backend API actual support remain gate. No claim exact preservation of native internal solver cache after rebuild.

Основания: ARCH-PHY11/12/17; GD-P08/11; ARCH-BUILD14/16; TS-PER04.

### 6.17.16. Local Rebuild Plan (ARCH-STRUCT16)

Alternatives: Replace entire world; mutate native world as graph traversal runs; always destroy/recreate body.

**Принято:** Compute affected-set final graph and semantic changes privately; capture old poses/actual COM/velocity/tensors, shape keys, body kind, incident joint config and necessary owner state; produce explicit retain/reconfigure/replace/create/remove plan. Retain body/colliders/joints when physical representation unchanged; same-membership geometry/mass change may update in place only if verified API and continuity; baseline replace affected resources when needed. Prepare descriptors, bounds, mass properties, mapping and effects, acquire candidate bodies/colliders before destructive operations where feasible without stepping/querying inconsistent world. Remove/recreate affected joints in safe verified order, release replaced resources once, install new bindings and canonical semantic changes, refresh query state and validate. No public visibility until coherent boundary. Candidate coexistence peak memory measured. Detailed native ordering depends on actual SDK, no invented API.

Основания: ARCH-PHY17/25; ARCH-WORLD14/15; ARCH-CO10/14; ARCH-BUILD12.

### 6.17.17. Failure & Resource Ownership (ARCH-STRUCT17)

Alternatives: Assume create/remove transactional; free old before prevalidation; retry native fault.

**Принято:** Expected graph/geometry/permission/unsupported-policy rejection before mutation, no ledger/custody change. Stage candidate allocations with cleanup ownership, validate required metadata before retirement. If isolated acquisition failure can fully clean up without changing old valid state, return technical failure according to Core contract; no ordinary gameplay rejection claim if integrity uncertain. If partial native or cross-owner mutation cannot reliably compensate, fault instance, stop stepping/publishing, last independent checkpoint recovery. World technical resource ownership and Physics native free semantics explicit; affected temporary refs private. No rollback by reconstructing old state from incomplete pose only; no blanket promise in-place transaction. P2 later dependent command sees new query state only after successful operation.

Основания: ARCH-CO10/11/14/17; ARCH-PHY17/25; ARCH-SYS07/21; ARCH-BUILD12.

### 6.17.18. Rebuild Notifications & Dependent State (ARCH-STRUCT18)

Alternatives: Treat remap as entity death/spawn; retain stale collider events; delete all functional edges.

**Принято:** Surviving part IDs/condition/config/custody/energy remain; remap technical generations, invalidate old refs/query caches and stale borrowed data. Pre-P8 copied contact evidence resolved against correct pre-rebuild semantic identities; do not relabel old native handles after reuse. Discard/reinitialize invalid technical event/cache data per explicit solver policy, no fake gameplay contact-start damage on rebuild without causal rule. Update seat/support/manipulation/control mapping and invalidate only affected semantic grants, functional owner checks endpoint validity and actual link rules, no universal functional cut. Wake affected dynamic bodies when appropriate and refresh technical query state before subsequent dependent action. Semantic events for actual graph/part changes, not native allocation noise.

Основания: ARCH-WORLD11/15/17; ARCH-PHY14/15; ARCH-PCE05/18; ARCH-SYS09/18; ARCH-CHAR08/21.

### 6.17.19. Structural Load Evidence (ARCH-STRUCT19)

Alternatives: Use contact force as internal weld force; divide total weight evenly; all missing evidence zero.

**Принято:** Game structural load subsystem derives approximate internal edge wrenches from known per-part external effects, material/mass distribution, rigid motion change, supported contact/constraint observations. Distinguish forces N/torques N·m vs impulses N·s/angular impulses; collect per substep and aggregate with explicit time basis. Gravity in freely falling rigid group should not create support stress from mass alone; supported beam needs reaction attribution. Solver contact event aggregate may be insufficient to attribute force point/direction; unverified joint reaction not assumed. Missing required evidence flagged unsupported/uncertain, not zero or exact. Structural load model critical TS-PER01/02; Damage owns thresholds and failure decisions 6.21.

Основания: GD-P10; TS-PE11/12; ARCH-PHY19; GD-DD07; ARCH-SYS17.

### 6.17.20. Tree Load Candidate (ARCH-STRUCT20)

Alternatives: Always assign weight to nearest weld; force ignores torque; recursive cut on every edge.

**Принято:** For acyclic rigid graph with sufficiently attributed external/inertial wrenches, use subtree cut balance in common reference frame O. Define residual demand b_i as required change of part linear/angular momentum over interval minus external wrench/impulse (all about same O). Internal edge wrench acts equal/opposite on endpoints. On tree, sum b_i on one side of edge to get required cut wrench, then shift moment to edge anchor M_anchor=M_O−(a−O)×F. Iterative postorder O(V+E), explicit sign convention, check root residual within tolerance. Quasi-static cantilever with support reactions and gravity is analytical fixture; dynamic free fall cancellation fixture. Not exact stress distribution, no invented forces if data missing, no automatic break threshold.

Основания: GD-P10; ARCH-MATH13; ARCH-PHY19; TS-PER01.

### 6.17.21. Cyclic Load Candidate (ARCH-STRUCT21)

Alternatives: Use arbitrary spanning tree and ignore redundant edges; exact FEM required; unlimited iterative relaxation.

**Принято:** For cycles evaluate a bounded weighted equilibrium model: assign edge force/torque at anchor, transform to common reference for incidence balance Bx≈b. Solve candidate constrained minimum weighted norm min sum(||F_e||²/sF_e²+||M_e||²/sM_e²) subject to Bx=b within numerical tolerance, with positive physically motivated scale/weight, explicit supported degrees and gauge handling. Wrench moment reference and scales chosen consistently (N and N·m), not sum incomparable units. This estimates load sharing, not exact elastic deformation; weight calibration and supported edge behavior need evidence. Prefer tree path for trees, bounded sparse/iterative solve only if verified cost and residual convergence; no new solver dependency selected. Singular/inconsistent or incomplete evidence reports uncertain/unsupported, not pretend safe; gate cannot be passed by silently disabling cyclic load failures. Fallback requires explicit GDD-compatible decision if approximation insufficient. Test symmetric parallel paths and closed frames against analytic/reference fixtures, including unequal stiffness and torque. No fixed solver/iteration count asserted.

Основания: GD-P10; TS-PE11/24; TS-PER01/02; ARCH-SYS20.

### 6.17.22. Load-to-Damage Boundary (ARCH-STRUCT22)

Alternatives: Physics breaks directly; graph load sets health; same impulse damages twice.

**Принято:** Construction/structural load returns typed approximate edge/part load evidence with provenance, interval, quality/validity and units; Damage applies material/connection state, thresholds, fatigue and causal dedup, schedules bounded failure consequences P8. Distinguish axial/shear/bending/torsion relative to declared connection frame; no final strength formulas or unsupported precision. Approximate load may be combined with collision damage under explicit causality, not duplicate energy/impulse. Failure of bridge vs redundant path determined from final graph after failure set. Re-evaluation next tick baseline; no unbounded recursive break loop. Required critical scenarios cannot claim feasibility until verified.

Основания: GD-DD05/07/10/11; ARCH-PHY19; ARCH-SYS17; TS-PE12.

### 6.17.23. Phase & Budget Contract (ARCH-STRUCT23)

Alternatives: Topology inside native callback; rebuild every frame; defer P2 conflict resolution.

**Принято:** P2 plan/application per command with fresh query state; P8 damage batch structural changes after P7 load interpretation; P1/P9 authorized scenario changes. No structural changes in P6 baseline. Limit affected nodes/edges, candidate colliders/joints, load iterations and consequence work via validated domain limits and measured cost; no silent omitted mandatory work or wall-time early exit. Unexpected unavoidable failure faults per Core; approved deferred consequences must be explicit persisted semantic state and latency. W1/W2/W3 workloads (100/300/600 parts) benchmarks, not hard caps. Measure local versus whole-component edits, dense cycles, repeated rebuild, WASM high-water and unaffected body stability.

Основания: ARCH-SYS08/17/20/21; TS-PE13/24; TS-PER12; ARCH-BUILD18.

### 6.17.24. Checkpoint & Scope (ARCH-STRUCT24)

Alternatives: Serialize native group refs; regenerate group IDs arbitrarily; derive topology from visible subset.

**Принято:** Full checkpoint includes canonical part/edge data, allocator/group association and required revisions, part-local transforms or sufficient authoritative reconstruction, physical continuation/opaque association metadata and required load/damage process state. Derived adjacency/quotient/index caches rebuilt and validated against saved group membership, no raw native refs. Trusted compatible solver snapshot preserves continuation where verified; reconstructing shapes alone not exact restore. Limited projection may omit hidden parts/edges, must not assume visible connected components are complete groups or exact mass/loads; expose only authorized summaries, reject unsupported edits/step where insufficient. Group context/old refs invalidated after restore, semantic part ID preserved.

Основания: ARCH-PHY23/24; ARCH-WORLD18/19; ARCH-GAME13–16; ARCH-PCE23.

### 6.17.25. File Organization & Dependencies (ARCH-STRUCT25)

Alternatives: Assembly depends on editor coordinator; graph imports Physics; common global helpers.

**Принято:** Extend 6.16 construction/graph, assemblies and loads with pure graph operations, derived group registry, physical plan/mass/motion math and load evidence. Graph does not import assemblies, Physics or higher operation implementation. Assembly consumes graph and lower part/connection contract leaves, World/Engine narrow technical ports; loads consume read graph/assembly/evidence contract leaves, not mutation coordinator. Higher operations call these; no reverse dependency. Connection contract leaves separate from prepareConnect implementation (avoid group→connection→group cycle). No new packages, public mutator or code scaffold. Full graph reconciliation 6.41.

Основания: ARCH-BUILD24; ARCH-GAME19/20; ARCH-SYS23; ARCH-MD14/18.

### 6.17.26. Verification & Feasibility Gates (ARCH-STRUCT26)

Alternatives: Declare solved from equations; mock-only physics; weaken load requirement silently.

**Принято:** Plan pure graph fixtures, analytical mass/momentum tests, actual selected Rapier integration with joint remap, moving/weld/split/cycles/contact attribution, failure injection, load model reference and performance checks. Critical TS-PER01/03/12 remain open. No external API claim, numeric thresholds, final load solver or balancing. Stage 8/9/11/13 implementation evidence and fallback decision if gates fail. 6.18 mechanisms, 6.19 energy, 6.21 failure and 6.25–27 state refine contracts; 6.39/41/42 verify. No source/config/install/tests/Blind changes.

Основания: TS-PE24; ARCH-PR17/18; GD-P09–11; GD-MVP18.

## 4. File layout and dependencies

Extend existing construction/ (6.16), not new top-level Engine/domain packages. Projected files only.

```text
game/src/construction/
├── graph/
│   ├── structuralGraph.types.ts
│   ├── structuralGraph.ts
│   ├── graphChange.types.ts
│   ├── prepareGraphChange.ts
│   ├── findRigidComponents.ts
│   ├── findAffectedParts.ts
│   ├── buildArticulatedGraph.ts
│   └── validateStructuralGraph.ts
├── assemblies/
│   ├── assembly.types.ts
│   ├── rigidGroupId.ts
│   ├── rigidGroupRegistry.ts
│   ├── resolveGroupFrame.ts
│   ├── resolveGroupMass.ts
│   ├── captureAssemblyMotion.ts
│   ├── resolveSplitMotion.ts
│   ├── resolveMergeMotion.ts
│   ├── assemblyRebuild.types.ts
│   ├── prepareAssemblyRebuild.ts
│   ├── prepareJointRemapping.ts
│   ├── applyAssemblyRebuild.ts
│   └── validateAssemblyMapping.ts
└── loads/
    ├── structuralLoad.types.ts
    ├── collectLoadEvidence.ts
    ├── resolveTreeLoads.ts
    ├── resolveCyclicLoads.ts
    └── evaluateStructuralLoads.ts
```

26 additional candidate TS paths, existing root index unchanged; total Construction 54 candidate paths after 6.16/17, subject to complete tree review. Cyclic solver file candidate contingent on feasibility; no source files created. Pure leaves and implementation separated even if file count adjusted. No mandatory empty scaffolds. Load collection coordination receives captured observations; graph itself never reads Physics.

| Importer | Providers (abstract) |
| --- | --- |
| operations implementation (6.16) | graph, assembly plan/apply, existing placement/connection/edit/validation, lower ports |
| assemblies implementation | graph operations, assembly/part/connection contract leaves, World/Engine ports |
| loads implementation | read-only graph/assembly operations or contract leaves, load evidence, Math |
| graph implementation | graph and part/connection contract leaves |
| contract leaves | lower semantic IDs, Definition/Math value contracts as needed |
| Damage / systems | load evidence and approved operations through composition |

```mermaid
flowchart TD
 O[Construction operations] --> A[Assemblies]
 O --> G[Graph]
 O --> L[Lower owner ports]
 A --> G
 A --> T[Contract leaves]
 A --> L
 A --> E["@engine"]
 S[Structural loads] --> G
 S --> T
 S --> E
 G --> T
 T --> E
 L --> E
```

Graph is abstract and acyclic. Graph and contract leaves cannot import placement/edit/apply/loads runtime. Existing connections/connection.types.ts is a lower leaf; prepareConnect is higher. Loads receives assembly semantic data via read-only input/contract, no dependency on assembly mutation. World accepts explicit technical binding plans, no reverse Construction dependency. Actual combined file-level graph 6.41. No new graph library, sparse solver dependency or SDK API assumed.

## 5. Canonical and derived models

| Data | Ownership |
| --- | --- |
| Active physical part ID | World identity; Construction membership semantics |
| Physical connection record | Construction |
| Edge condition / failure evaluation | Explicit Damage owner state, Construction relation lifecycle |
| Adjacency | Derived from canonical edges |
| Rigid membership | Derived from active aggregatable rigid edges; registry maintains coherent group ID association |
| Articulated connectivity | Derived quotient graph, nonaggregated physical edges |
| Logical grouping | Construction organization, independent of physics |
| Technical body/collider binding | World physical mapping |
| Technical joint binding | Connection owner + World/Physics coordination |
| Body pose, actual mass properties, motion | Engine Physics |
| Energy/signal topology | Separate owner networks |
| Load evidence | Construction/loads, consumed by Damage |

Illustrative contract candidates:
```ts
interface iRigidGroup {
  readonly id: tRigidGroupId;
  readonly representationRevision: number;
  readonly memberIds: readonly tEntityId[];
}
interface iGraphChange {
  readonly addedPartIds: readonly tEntityId[];
  readonly removedPartIds: readonly tEntityId[];
  readonly addedConnections: readonly iConnection[];
  readonly removedConnectionIds: readonly tConnectionId[];
  // Explicit validated changed edge/part data in final contract.
}
```
Group memberIds is derived index/view, not independently editable graph. Positive safe integer group IDs never reused within logical timeline. Preserve same membership identity, allocate new IDs for changed memberships, deterministic minimum-member order. Representation revision changes on required technical/geometry binding replacement; graph revision tracks semantic graph changes. Runtime incarnation separate, invalidates old external context. Group ID not solver ref. Articulated assembly baseline derived, no mandatory persistent ID. Logical groups/ownership do not follow physical merge automatically.

## 6. Local connectivity algorithm

For one P2 operation or bounded P8 consequence batch:

1. Validate nodes/edges and form candidate final graph delta, without mutating live state.
2. Seed affected set with old rigid groups of touched endpoints/members and new nodes; expand across final rigid adjacency until closed. Include all old members even if the deleted bridge disconnects traversal. Remove deleted vertices from final traversal.
3. BFS/DFS final rigid subgraph within affected set; singleton nodes are components. Preserve parallel edges by Connection ID. Compare old/new member sets and physical representation descriptors.
4. Unchanged membership and physical descriptors: keep body and group, update changed graph/indexes only. Same membership but modified mass/shape: retain ID, plan verified reconfigure or replacement. Changed membership: retire old IDs and allocate new groups, sorted by minimum member ID. Preserve unaffected groups.
5. Update quotient graph and incident nonaggregated edges; identify actual changed body/constraint resources. No full-world rebuild for local edit.
6. Build explicit semantic and technical operation plan, validate bounds and coherence.

Adjacency traversal O(Va+Ea) in affected subgraph; sorting, graph delta validation, collision checks and native rebuild have separate cost. Whole connected component may be affected in worst case. Union-find alone insufficient for deletions. Parallel edges and alternate paths: square 1-2-3-4-1 remains one component after removing 1-2; removal of 3-4 too yields {1,4} and {2,3}. Nonrigid edges do not prevent rigid split but may preserve articulated connectivity. P2 commands must remain FIFO; no merging distinct commands into final batch that invalidates intermediate effects. P8 simultaneous failure set can use one reviewed coherent plan.

## 7. Geometry and mass

Group reference frame chosen deterministically using lowest member ID at new group creation (retain prior valid frame on same-membership rebuild). Capture actual part world transforms and resolve bodyFromPart = inverse(worldFromBody) · worldFromPart. Body origin ≠ COM ≠ principal inertia frame. Rigid mating relation and cycle closure verified with explicit geometric tolerance, not render matrices. Surviving geometry remains in place for non-reposition operation. Authorized transforms distinguish external work.

All contributions expressed in a common frame:
- M = sum(m_i), C = sum(m_i c_i)/M.
- I_i^world = R_i I_i^local R_i^T.
- I_C = sum(I_i^world + m_i[(r_i·r_i)I_3 − r_i r_i^T]), r_i=c_i−C.

Only nonoverlapping material/device/cargo/occupant contributions; explicit effective shape/mass policy. Verify solver actual mass, COM and central inertia, including principal axes and precision. No collider-density plus duplicate explicit mass. Inertia admissibility, conditioning and locked axes handled explicitly. Actual solver properties authoritative for live motion, reference analytic calculations validation/model. No universal forced inversion.

## 8. Motion continuity

### Split (closed dynamic fixture)

For original actual COM C, velocity v, angular omega; new groups COM C_j:
```
v_j = v + omega × (C_j − C)
omega_j = omega
```
Recompute new mass/inertia and use consistent physical state. Preserves rigid velocity field; total linear momentum and angular momentum about common reference, and kinetic energy in exact partition with no external work or mass change. Do not copy same COM velocity to every fragment. Example: two equal 2 kg fragments at x=±1 m, original COM v=(0,3,0) m/s and omega=(0,0,2) rad/s. Left fragment v=(0,1,0), right v=(0,5,0), combined P=(0,12,0) kg·m/s; angular velocities unchanged. This is analytical, not solver test. Explicit fracture impulse, removal/ejection and released energy separate. If mass removed, account outgoing matter/momentum; no claim remainder alone conserves original totals.

### Merge (closed dynamic fixture)

For aligned eligible bodies, common new COM C:
```
P = sum(m_i v_i)
L_C = sum(I_i^world omega_i + (c_i − C) × (m_i v_i))
v_new = P / M
omega_new = solve(I_C, L_C)
```
Solve only well-conditioned admissible dynamic tensor and supported degrees. Kinetic energy K=0.5*m*dot(v,v)+0.5*dot(omega,I*omega). Inelastic projection into common rigid motion normally loses relative-motion energy, not universally conserves K. Example: two equal 2 kg bodies collinear, v=(3,0,0) and (-1,0,0) m/s, no rotation and collinear relative positions. New v=(1,0,0), K_before=10 J, K_after=2 J, loss=8 J; no automatic creation of stored energy. Only closed aligned same-mass model, not proof for live solver. External work/anchoring and config changes require explicit policy.

| Body situation | Baseline policy |
| --- | --- |
| Dynamic to dynamic aligned | Candidate momentum-conserving merge |
| Dynamic split, unchanged mass | Rigid velocity field continuity |
| Static group edit | Explicit static geometry rebuild if authorized |
| Mixed dynamic/static/kinematic merge | Reject until explicit anchor/driver/external-work policy |
| Removed or newly created mass | Account source/sink and motion, not closed-system formula alone |
| Singular/locked/incompatible tensor | Supported constrained solution or reject; no fake inverse |

Actual tolerances, speed/angle limits and mass ratios pending. No claim exact native preservation or energy law for arbitrary edits.

## 9. Native reconstruction and joint lifecycle

```mermaid
flowchart TD
 A["Validate final graph & affected set"] --> B["Capture old semantic / physical state"]
 B --> C["Prepare final group frames, mass, motion, descriptors"]
 C --> D["Plan retained / replaced bodies, colliders and incident joints"]
 D --> F["Acquire candidate resources where feasible"]
 F --> G["Controlled remap / retire affected resources"]
 G --> H["Commit graph, group association and mapping"]
 H --> I["Refresh queries, validate invariants"]
 I --> J["Stage coherent outcome"]
 G -->|integrity uncertain| X["Faulted Game"]
```

No solver step or external query during incoherent topology. Exact SDK lifecycle order verified later; temporary duplicate geometry may coexist privately only if safe, no querying/stepping it. Preserve unaffected body refs and semantic state; affected neighbors may need wake/recreated joint. Incident nonaggregated joint anchors converted via new bodyFromPart, preserve semantic joint limits/reference angles and targets. Same-body incompatible joint after merge requires explicit resolution or reject, not silently discarded. Native cached impulses/warm start may change, cannot claim exact continuity of all constraints. Rebind mapping generations and owner dependencies; pre-rebuild copied contact observations use original semantic association, not reused handles. Cleanup candidate allocations; expected validation no mutation, partial failure uncertain faults. Query freshness checked before next FIFO command. Resource/custody costs from 6.16, no duplicate debit.

## 10. Approximate structural load model

GD-P10 requires overload from self weight, torque and mechanism effects, not only collision HP. A compound body has no separate solver joint for each rigid edge. No exact reaction API established.

### Evidence contract

Per part: mass/inertia and world pose, attributed applied forces/torques/impulses and contact/constraint evidence if supported, time/substep and required momentum change. Use a common reference point O for wrench moment. Convert impulses consistently to average forces over specified interval only when model calls for it; don't mix instantaneous peak and average. Angular momentum change includes rotation/orbital terms in same frame; approximate finite difference or quasi-static model explicitly labeled. Required internal wrench residual b_i = required momentum change rate minus attributed external wrench, including torque about O. For free fall, gravity and inertial demand cancel in ideal model. Missing support/contact/joint reaction attribution may make equilibrium underdetermined or inconsistent; quality status explicit, no zero-load fallback masquerading as safe result.

### Acyclic graphs

Choose deterministic root for traversal, compute subtree sums of residual b_i iteratively. For an oriented edge, required internal cut wrench acting on subtree equals sum of residual on subtree. Opposite endpoint receives negative wrench; shift moment to edge anchor a by M_a=M_O−(a−O)×F. Check root balance residual. O(V+E) with bounded input. Under adequate evidence, analytical cantilever: point load W at perpendicular lever d produces force magnitude W and bending moment W*d at support cut; self weight distributed through part mass, no claim exact material stress.

### Cyclic graphs

Arbitrary spanning-tree loads disregard alternate paths and are not an acceptable final model. Candidate edge wrenches x=(F_e,M_e at anchor), linear balance Bx=b with endpoint signs and anchor-to-O moment shift. Solve minimum weighted norm with positive force and moment scales:
```
min sum_e (||F_e||²/sF_e² + ||M_e||²/sM_e²)
subject to Bx = b (within specified residual tolerance)
```
Scales carry matching units, approximate stiffness/connection capacity weighting requires calibration; force/moment weights not selected. This is constrained equilibrium load-sharing approximation, not FEM or unique physically exact internal stress. Handle redundant equations/gauge, unsupported degrees, singularity, finite values and residual; bounded iterative method candidate only after verification, no new solver library. Symmetric parallel identical supports should share equivalent symmetric load when fixture is symmetric; unequal stiffness and torsion require reference comparison. Actual contact attribution and cycle method feasibility critical open. If required observations/solver method fail, explicitly revisit model with user rather than remove approved load-based destruction.

### Output to Damage

Typed approximate load evidence: edge/part ID, force/torque or impulse semantics, reference frame, interval, validity/quality and causal provenance. Axial/shear and bending/torsion resolved against connection frame where supported. Damage decides thresholds, fatigue, failure, dedup and consequences (6.21). P7 compute loads from P6 observations; P8 apply bounded failure set; next tick baseline updated topology. No immediate recursive break loop, no silent skipped required failure.

## 11. Tick, state and scope

P2 controlled operation per FIFO, P8 consequence batch, P1/P9 explicit scenario transitions. P3–P7 no structural change baseline. Graph/index refresh before dependent operation and final coherent commit. Full checkpoint contains canonical edges/parts, group identities/revisions/allocator, required mappings via trusted opaque solver association, continuation state for load/damage if necessary. Derived adjacency, quotient and reconstructible indexes rebuilt; no raw native refs. Limited state may omit hidden members/links; visible subgraph not evidence of full mass, connectivity or load. Scope-safe queries and explicit unsupported calculation, no invented clearance or topology. Rebind support/seat/manipulation by semantic target, revoke invalid grants only; functional network owners determine link survival. No external/network source dependencies.

## 12. Verification gates

| Future test | Expected result |
| --- | --- |
| Isolated node / chain / cycle / parallel edges | Correct rigid partition and distinct edge IDs |
| Remove bridge vs redundant edge | Split only when connectivity changes |
| Multi-edge failure batch | Final partition from complete candidate delta |
| Add nonrigid joint / lock | No implicit rigid merge |
| Local change with unaffected bodies | Preserve unrelated IDs/resources; correct query freshness |
| Same membership edge-only change | No needless body replacement |
| Stable group ID lifecycle and restore | New IDs for changed membership, no stale references |
| Rotated part shapes and colliders | World geometry continuity, exact semantic hit ownership |
| Analytic mass/COM/tensor (including cargo) | Count once, solver agreement within validated tolerance |
| Rotating split | Correct fragment velocity field and closed-system momentum |
| Aligned inelastic merge | Momentum preserved, no spurious kinetic energy |
| Mixed body kinds / singular tensor | Explicit policy/rejection |
| Incident joint remap and cyclic constraints | Semantic anchors/limits preserved or supported rejection |
| Acquisition/native failure | Cleanup or fault, no false commit |
| Static cantilever / supported beam / free fall | Plausible load evidence and balance |
| Symmetric/unequal cyclic load / motor torque | Calibrated bounded residual/load-sharing candidate |
| Missing reaction data | Explicit uncertainty, not fabricated zero/exact load |
| Seat/support/grab/functional edges | Correct semantic rebind and cleanup |
| Snapshot next step / limited data | No stale refs or invented hidden topology |
| 100/300/600 part workloads | Real solver time, graph/load/rebuild cost and memory high-water |

All tests planned only. Critical risks from stage5 TS-PER01/03/12 remain open; real solver feasibility and performance gates stages 8/9/11/13. 6.18 motor/joint semantics, 6.19 energy accounting, 6.21 damage/strength, 6.23 mode permissions, 6.25–27 state and scope, 6.39/41/42 verification. No numeric balance or SDK signature claimed.

## 13. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-STRUCTR01 | Functional/physical/nonrigid relations incorrectly unioned | Critical | 6.18/19/20/11 |
| ARCH-STRUCTR02 | Alternate path or parallel edge missed on deletion | Critical | 11 |
| ARCH-STRUCTR03 | Affected set omits old members or new rigid neighbors | Critical | 11 |
| ARCH-STRUCTR04 | Group identity reuse or stale binding | Critical | 6.25–27/11 |
| ARCH-STRUCTR05 | Body frame/COM/principal inertia confused | Critical | 11 |
| ARCH-STRUCTR06 | Collider loses semantic hit owner | Critical | 6.21/11 |
| ARCH-STRUCTR07 | Mass counted twice or cargo/occupant omitted | Critical | 6.18/11 |
| ARCH-STRUCTR08 | Invalid tensor or unsupported solver mass policy | Critical | 9/11 |
| ARCH-STRUCTR09 | Split loses rigid velocity field/momentum | Critical | 11 |
| ARCH-STRUCTR10 | Merge creates spurious energy or loses angular momentum | Critical | 11 |
| ARCH-STRUCTR11 | Mixed body kind silently anchors/freezes | Critical | 6.23/11 |
| ARCH-STRUCTR12 | Joint remap resets axes/limits/control state | Critical | 6.18/11 |
| ARCH-STRUCTR13 | Partial native rebuild corrupts mapping/resources | Critical | 11 |
| ARCH-STRUCTR14 | Stale query or copied contact misattributed after rebuild | Critical | 6.21/11 |
| ARCH-STRUCTR15 | Internal load inferred from unavailable reaction API | Critical | 8/11 |
| ARCH-STRUCTR16 | Tree/cycle model fails gravity/support/motor loads | Critical | 8/11 |
| ARCH-STRUCTR17 | Cyclic solver fails bounded equilibrium/cost | Critical | 8/11/13 |
| ARCH-STRUCTR18 | Missing load evidence treated as safe or exact | Critical | 6.21/11 |
| ARCH-STRUCTR19 | Load damage double counted or unbounded cascade | Critical | 6.21/11 |
| ARCH-STRUCTR20 | Unaffected groups rebuilt or excessive WASM high-water | High | 13 |
| ARCH-STRUCTR21 | Native warm-start discontinuity destabilizes mechanism | High | 6.18/11 |
| ARCH-STRUCTR22 | Semantic dependencies not updated after split | Critical | 6.18–21/11 |
| ARCH-STRUCTR23 | Visible subset falsely presented as full group/load | Critical | 6.27/7 |
| ARCH-STRUCTR24 | Group revision/derived indexes become second authority | High | 6.25/41 |
| ARCH-STRUCTR25 | Graph/assembly/editor cycle or oversized coordinator | High | 6.41/12 |
| ARCH-STRUCTR26 | Unverified local rebuild workload exceeds budget | Critical | 8/11/13 |
| ARCH-STRUCTR27 | Numeric tolerances and stiffness weights uncalibrated | High | 6.21/11 |
| ARCH-STRUCTR28 | Abstract equations treated as verified native behavior | High | 9/11 |

28 records, 22 critical and 6 high, all open; overlaps prior design risks possible.

## 14. Result

26 decisions ARCH-STRUCT01–26. Independently selected adjacency+local BFS/DFS, separate rigid group ID with replacement on changed membership, reference frame and revision policy, explicit dynamic-only closed merge/split baseline, mixed-body restriction, local resource plan and joint remap, tree cut and weighted cyclic equilibrium candidates. No final numerical load model, strength thresholds, SDK mass/joint/contact API proof, topology cost or solver performance. No source/config/install/tests/Blind changes. Next: 6.18 Machines & Mechanical Systems.
