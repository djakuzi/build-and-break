# Construction, structural graph and assemblies

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Construction / Structural Load (ARCH-BUILD01–25, ARCH-STRUCT01–26). World owns identity/mapping, Physics technical resources, Definitions immutable data, Damage condition, Resource owner cost.

## Placement and editing

Stable part references exact revision/config. Continuous RH SI frames worldFromPart, bodyFromPart, partFromMount, worldFromGrid. Grid snap selected axes nearest with ties away from zero candidate; local grid anchored to semantic part, re-resolve current pose at P2; finite positive step/safe indices. Rotation in selected frame, not round quaternion components. Socket alignment WFromNewPart=WFromTargetPart·targetPartFromMount·targetMountFromNewMount·inverse(newPartFromMount). World-pose intent retains explicit pose, anchor intent follows current authorized anchor; revalidate revision. Surface alignment requires actual valid normal. Pure preview advisory, scoped query with originating context; Physics shape clearance and owner interface/rules authoritative, not renderer overlap.

Create exact catalog configuration vs install existing item. P2 validate fresh permission, reach, configuration, geometry, connections, resources and bounded topology/work; prepare owner plan for aggregate changes; staged candidate resources where feasible; commit coherent records/mappings/cost once. Multi-place/group transform/symmetry explicit bounded operation, check candidate-vs-world and candidate-vs-candidate. Stable Connection ID, endpoints/local anchors/kind/revision, explicit attach/detach. Quick/auto-connect only explicit validated bounded edges and deterministic candidates. Rigid member cannot move independently while preserving incompatible edge transforms. No generic freeze/teleport, topology by proximity or unconditional undo. Live undo is new validated compensating action, editor draft undo external.

## Graph and rigid-body representation

Canonical semantic physical multigraph (parallel edges/cycles allowed). Rigid groups = connected components of active rigid aggregation edges, singleton active physical part included; articulated joint, contact, energy and signal edges do not union. Assembly = connected component of quotient graph with supported nonaggregated physical constraints. Separate group allocator positive safe integer candidate; unchanged membership preserves group ID, changed groups per 6.17 allocation policy; representation revision changes as required. Lowest surviving part ID reference frame candidate, preserve valid same-membership frame. BFS/DFS affected-set final batch; alternate path/parallel edge removal does not imply split. No graph library or native handle as semantic identity.

Per-part shape keys and local poses retained on shared compound body. Mass from definitions/material/payload/equipment/operator exactly once, COM/tensor common frame; verified solver properties. Closed dynamic split preserves poses, v_j=v+ω×(C_j−C), ω_j=ω before modeled impulses; merge P=Σm v, L_C=Σ(I_worldω+(c−C)×mv), v=P/M, ω=I⁻¹L only valid well-conditioned. Inelastic energy loss modeled, no free energy. Mixed static/dynamic/kinematic weld rejected unless supported explicit policy; no guessed locked/singular axes.

## Coherent rebuild and load

Capture actual old poses/COM/velocity/tensors, incident joints/anchors/limits/control and affected graph before destructive change. Stage final graph and explicit retain/recreate/remap plan, verify unaffected resources and new associations. If partial native failure cannot preserve coherent old state, fault and stop; no universal rollback. Surviving part IDs/config/condition/custody/energy retained, old technical refs invalid, recompute query/index freshness. P2 per command, P8 bounded consequence batch final topology, P1/P9 authorized mode operations; not P6 baseline.

Rigid internal edges have no solver joint reaction. Derive approximate edge wrenches from attributed external/inertial effects and supported observations. Tree subtree cut balance in common reference; cyclic candidate bounded weighted equilibrium Bx≈b, explicit weights/residual/uncertainty. Missing or unsupported evidence is not zero/safe; no exact FEM or inferred exact internal load. Construction produces provenance/units/interval/quality, Damage owns threshold/condition and requests break. Causal contact evidence copied and attributed before rebuild; no recursive same-event cascade.

Checkpoint retains semantic nodes/edges/group allocator/revision, local frames and required technical association; derived indexes rebuilt. Verify independent graph BFS, alignment/negative grid, stale anchor, collision/cost/permission atomicity, parallel paths, mass/momentum/energy, incident remap, native failure, cyclic residual and actual structural break. Q02/Q03 aggregate gates remain open. PH01–PH03 bounded native/public evidence and PH05 bounded structural graph engineering evidence are accepted; remaining native representation, general load attribution and continuation capabilities are not inferred.

## PH05 actual bounded implementation

Ten internal Construction TypeScript leaves implement copied immutable projected topology, bidirectional incidence, rigid partition, final delta preparation, affected closure, articulated quotient and monotone group candidate allocation. The graph does not depend on assemblies or Engine; assemblies consume the graph. No public Game export changed. [PH05 acceptance](../../project/workflow/sections/ph05-final-acceptance.md): 38/38 full gates and 27322 named graph checks across two environments. Functional isolation and retired upstream part/Connection identity are fixture/adapter evidence; actual World authority, geometry/compatibility, native replacement, representation revision update, live incarnation, P2/P8/P11 publication and checkpoint remain unqualified. Affected DFS visits are local, but full validation/index/quotient rebuild costs remain; no universal local-cost guarantee. Q02/PH04 held, PH06 held. PH08 subsequent scoped evidence is below.

## PH08 actual bounded implementation

Five internal Construction TypeScript leaves under `game/src/construction/loads/` qualify a pure projected rigid-group load evaluator: immutable interval-average RH world-axis SI capture and result types, evidence collection from actual registry membership/revisions and rigid incidence, tree subtree cuts, bounded dense cyclic minimum-scaled-norm equilibrium, and full endpoint residual certification including the omitted root. Required minus external wrench is explicit; missing, stale, unsupported, invalid, capacity and numerical failures never become successful zero loads. The result is approximate, with caller-declared provenance, interval and reference; no live authority. Bounds16 parts/32 rigid edges, at most90 independent equations/192 variables, no general workload performance guarantee or calibrated strength scales. Collector may scan nonrigid incidence and registry membership.

[PH08 acceptance](../../project/workflow/sections/ph08-final-acceptance.md) records 41/41 full regression gates and 240 fresh PH08 named checks in Node and Chromium, independent analytical/KKT oracle, direct contract cases and actual public Engine nonrotating freefall replay. T1/T3 supported native reactions and motor attribution remain BLOCKED; fixture-local measured residuals are not general per-part contact/torque attribution. No live World mapping, native representation replacement, Damage condition or break decision, P7/P8/P11 publication, general checkpoint or gameplay capability. PHY-A16/A17 partial; Q02/Q03/M02 OPEN, PH06 held. No public Game or Engine export changed.

## Source trace

- [6.16 ARCH-BUILD01–25](../../stages/06-architecture/16-construction-architecture.md)
- [6.17 ARCH-STRUCT01–26](../../stages/06-architecture/17-structural-graph-and-assemblies.md)
- [2.4 Construction](../../stages/02-game-design/04-construction-system.md)
- [8.11 native and structural qualification](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [8.18 implementation slice](../../stages/08-roadmap/18-construction-physics-and-control-slice.md)
- [Physics technical operations](../../engine/sections/physics.md)
- [Construction cost](modes-and-resources.md)
- [Damage consequences](damage-and-anomalies.md)
