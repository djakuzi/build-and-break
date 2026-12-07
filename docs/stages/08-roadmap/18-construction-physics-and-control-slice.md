# Rivet Paradox — Construction, Physics & Control Slice

## 8.18 — Construction, Physics & Control Slice

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main ab4014368d8de6349d49fc2aabbc4a801f6736b6.  
**Status:** Production milestone planning only. Q12/M05 NOT_RUN; 8.18 is the construction/physics/control portion, not the full milestone.  
**Sources:** [02-game-design/04-construction-system.md](../02-game-design/04-construction-system.md), [02-game-design/07-machines-and-transport.md](../02-game-design/07-machines-and-transport.md), [02-game-design/19-gdd-review.md](../02-game-design/19-gdd-review.md), [04-ui-ux/05-input-and-camera.md](../04-ui-ux/05-input-and-camera.md), [04-ui-ux/08-build-interface.md](../04-ui-ux/08-build-interface.md), [04-ui-ux/18-ui-ux-review.md](../04-ui-ux/18-ui-ux-review.md), [06-architecture/15-character-and-world-interaction.md](../06-architecture/15-character-and-world-interaction.md), [06-architecture/16-construction-architecture.md](../06-architecture/16-construction-architecture.md), [06-architecture/17-structural-graph-and-assemblies.md](../06-architecture/17-structural-graph-and-assemblies.md), [06-architecture/18-machines-and-mechanical-systems.md](../06-architecture/18-machines-and-mechanical-systems.md), [06-architecture/23-environment-modes-and-resources.md](../06-architecture/23-environment-modes-and-resources.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [11-physics-and-structural-feasibility-plan](11-physics-and-structural-feasibility-plan.md), [12-gameplay-prototype-plan](12-gameplay-prototype-plan.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [16-game-foundation-and-headless-slice](16-game-foundation-and-headless-slice.md), [17-client-and-presentation-foundation](17-client-and-presentation-foundation.md).

## 1. Scope and dependencies

M05 Local Playable Machine follows actual Q04 RP-P01 prototype and Q11/M04 headless+client foundation. Relevant Q03/Q05/Q06/Q09 evidence current through predecessors, exact used leaves approved. Build on HF-S01/CF-S01; reuse qualified PH01–09 and RP-P01 only after actual compatibility/ownership review. 8.18 establishes actual construction, rigid and articulated physical assemblies, character and control; 8.19 integrates full minimum energy/signals/combat/destruction to close Q12. Earlier prototype may contain qualified minimal energy/signal implementation; reuse only if actual valid and reverified, never fake grant to avoid 8.19. No cycle requiring full Q12 for constituent packages. G3-thin/G5-small scoped, all22 MVP-S,14 AC,24 catalog candidates and later shared modes preserved. No production code, package, native/browser execution, assets, configuration, CI, provider or Blind mutation during Stage8.

Alternatives: grid-authoritative voxel world (reject contrary GD-B01/02); prebuilt vehicle class (reject GD-MT01/10); broad all-component editor first (reject excessive scope); incremental real owner commands, continuous geometry and graph-based physical assembly (accept). No renderer/camera/SDK roles in Game. No unsupported native behavior claimed.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-CPQ01 | Reuse Q04 reference design under Q11 foundation |
| ROAD-CPQ02 | Scoped M05 construction/control handoff |
| ROAD-CPQ03 | Versioned minimal catalog and fixture |
| ROAD-CPQ04 | Validated world/grid/socket frames |
| ROAD-CPQ05 | Advisory scoped preview |
| ROAD-CPQ06 | Current shape/permission validation at P2 |
| ROAD-CPQ07 | Exact custody and resource settlement |
| ROAD-CPQ08 | Stable semantic physical multigraph |
| ROAD-CPQ09 | Affected-set rigid component rebuild |
| ROAD-CPQ10 | Closed split/merge continuity |
| ROAD-CPQ11 | Explicit articulated constraint and wheel mapping |
| ROAD-CPQ12 | Actual character controller qualification |
| ROAD-CPQ13 | Gravity-relative support and bounded interactions |
| ROAD-CPQ14 | Seat and binding eligibility |
| ROAD-CPQ15 | Separate passive mechanism and powered effort seam |
| ROAD-CPQ16 | Stable workspace and semantic selection |
| ROAD-CPQ17 | Actual local assembly and conditional powered route |
| ROAD-CPQ18 | Checkpoint/fault/measurement handoff |

## 3. Work packages

CP01–CP12 local planning IDs, final WPs later8.24/25/29. 12 nodes, 19 hard internal edges, acyclic. CP09 defines actual mechanical seam using already qualified supported effort experiments, runtime powered effect remains disabled unless actual energy grant path exists. CP10 can prepare independently of seat/control work; CP11 joins them. Every package records actual permitted paths, supported contract, owner, prerequisites, fixture and independent oracle, exit evidence and failure disposition. No calendar or staffing assumptions.

| ID | Hard predecessors | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- |
| CP01 | — | Game Definitions / Architecture | Frozen RP-P01 subset and owner contracts | Q04/Q11 actual exit and Q03/Q05/Q06 evidence current; exact definitions, shapes, mounts, fixture and supported leaves |
| CP02 | CP01 | Game Environment / Modes / World | Local test yard and rules | Actual validated floor, build region, spawn, explicit resource policy; coherent tick0 |
| CP03 | CP02 | Game Character / Interaction | Operator locomotion and semantic interaction | Actual selected controller, support, reach, one-shot jump, unique custody and safe cancellation |
| CP04 | CP01,CP02 | Game Construction / Definitions | Placement resolver and scoped preview | Independent grid/frame/mount oracle, current geometry and advisory diagnostics; no mutation |
| CP05 | CP03,CP04 | Game Construction / World / Resources | Atomic semantic place/edit/remove/install | Actual FIFO conflict, ownership/cost and shape query invariants, ordinary rejection unchanged |
| CP06 | CP05 | Game Structure / Physics | Rigid multigraph and compound integration | Actual local partition, merge/split and continuity, exact IDs, per-part collider attribution |
| CP07 | CP06 | Game Construction / Machines | Articulated constraints and passive wheel assembly | Actual frame/limits/joint mapping, physical contact and passive motion, qualified remap |
| CP08 | CP03,CP07 | Game Character / Participants / Machines | Seat and bounded control binding | Actual occupancy/exit, mass once, authorized held input, revocation and no stale effort |
| CP09 | CP07,CP08 | Game Machines / Energy interface | Mechanical capability and demand/effort seam | Actual approved PH04 evidence, passive versus powered distinction; no grant=no powered effect |
| CP10 | CP04,CP05,CP07 | App / Match / Presentation | Build workspace, selection and connection UI | Ordinary controls, current context, real P11, scoped reason and coherent visuals |
| CP11 | CP08,CP09,CP10 | Game / Client / Verification | Assembled local machine fixture | From empty via actual commands, passive mechanics and seat mapping; powered route only with reused qualified energy/signal path |
| CP12 | CP11 | Verification / Architecture | Construction/control integration dossier | Actual source graph, physics, fault/restore and local workload evidence; handoff to8.19, not full Q12 exit |

## 4. Owner boundaries and incremental catalog

Construction owns installed part semantics, physical connection graph and semantic edit plan; World identity/native mapping; Definitions immutable geometry/capabilities; Character locomotion/seat state; Interaction unique custody; Participants binding; Machines mechanical capabilities and effort; Mode permissions and construction resource ledger; Physics actual technical bodies, shapes, queries and step; Energy and Signals functional networks. App workspace owns draft/selection, Presentation ghost/visuals, Match maps current action context to public Game API. No second canonical graph, item-location or pose writer. Compose narrow owner ports, no cross-domain import cycles or direct native setters from editor.

Reuse RP-P01 candidate11/24 catalog entries: block, beam, rigid connection, hinge, wheel, motor, battery, energy cable, controller, signal cable, control seat. CP01 freezes exact definition revisions/geometry/colliders/mass/COM/material/ports/mount frames/capabilities and permitted configuration ranges for supported subset. 8.18 physical minimum block/beam/rigid/hinge/wheel/motor/seat; battery/controller as physical parts only when exact definitions qualified, functional cable/logic and actual powered activation through already qualified seam or8.19. No generic placeholder functional capability, no new catalog item, other13 candidates unchanged. Prismatic/servo/spring and wider authored catalog require actual backend evidence and later implementation per baseline; not excluded from MVP by this slice. No final dimensions, gains, strength, material balance or construction caps selected.

CP02 uses local disposable RP-P01-derived yard with actual ground collider, finite build region and valid spawn, one authorized operator and explicit Sandbox unlimited resource policy. World definition and runtime state separate; geometry bounds apply to entire affected shape set, not just center. Unlimited means no construction debit only where mode permits; does not bypass reach, geometry, occupancy, resource custody or configuration. Finite-budget ledger tested in independent supported fixture with exact debit, later full modes8.21/22. Not final Testing Facility RP-01, no new product mode.

## 5. Placement and construction operations

Semantic intent distinguishes catalog creation vs existing item installation, free/world pose, grid frame, socket/mating, approved surface alignment when supported. Explicit optional connection plan, never infer from touching. User supplies semantic selection/target/revision, not native ref, camera permission, cost or raw collider description.

Continuous RH SI world, Y-up, +Z semantic model forward, quaternion XYZW. Grid is optional authoring convenience, global fixed frame or stable semantic part/local frame. Resolve current anchor and allowed step, quantize only declared axes, nearest integer ties away from zero: sign(q)*floor(abs(q)+0.5). Validate finite/bounded index; independently test negative/positive half and adjacent floating values. Rotation uses explicit frame/order and permitted angular increment, not component rounding. Surface normal needs tangent/reference; no invented orientation if degenerate. Pose, visual pivot, mount, COM distinct.

Socket target relation per6.16:
worldFromNewPart = worldFromTargetPart * targetPartFromMount * targetMountFromNewMount * inverse(newPartFromMount).
Mating transform exact interface policy, not universal flip. Validate stable keys, occupancy/capacity, alignment/relative speed and geometry. Anchor intent follows current semantic anchor by contract when still eligible; world-pose intent retains explicit pose. Stale revision/changed meaning rejects, not automatic retarget. Moving edits only within explicitly qualified policy; unsupported high-speed/mixed-body edit rejected rather than freeze world.

Preview pure owner query at coherent boundary, returns owned candidate pose and scope-safe diagnostics/context; no allocation, debit, collision ghost, lock or promise of later acceptance. Limited/unknown geometry not equal valid. AABB only coarse pruning; actual supported Physics shape query authoritative for clearance subject to Game rules. Distinguish touching, authored allowed overlap and forbidden penetration using predeclared shape-specific tolerances. Exclude only replaced shapes of actual plan, never whole target assembly; validate candidate shapes against each other and actor/seat/environment. Warning does not certify structural strength. UI localizes typed reason, no hidden target detail.

| Operation | Required owner contract and oracle |
| --- | --- |
| Place catalog part | Current authorized definition/pose/cost; allocate stable ID only valid operation; actual P11 part |
| Install existing item | Unique custody transition, same Entity ID/condition and authorized location/mass |
| Connect rigid/articulated | Exact endpoints, compatible mount/frames/limits; supported physical plan and stable Connection ID |
| Disconnect exact edge | Remove only selected relation; recompute final partition, not blanket delete pair |
| Move/rotate/edit | Full affected set, permitted state, explicit reposition work/pose policy; reject incompatible rigid member motion |
| Reconfigure | Preserve retained IDs and condition/charge, check every occupied mount/port; explicit migration or reject |
| Remove/dismantle | Actual owner policy for custody/salvage/debit/refund, dependent references and occupied seat; no free repair |
| Functional connect/configure | Delegate exact typed energy/signal owner; not rigid membership; unsupported until actual qualified leaf |

P2 sequence: resolve current context/permissions/definition/source, geometry and resources -> bounded operation-specific owned plan -> acquire candidate technical resources if feasible -> controlled owner commit and mapping/query refresh -> stage actual outcome -> P11. Expected rejection leaves canonical world/custody/ledger unchanged and no illegal ID/debit; accepted command ordinal may still be consumed according to admission contract. Two legitimately admitted conflicting placements execute FIFO, second sees current first result and rejects if overlapping/occupied. Do not execute old preview plan or optimize away inter-command ordering. Unexpected partial native fault blocks normal publication, cleanup known uncommitted resources and quarantine uncertain; no whole-tick rollback promise. Live undo is contextual permitted new operation or controlled history flow, never rewind other actions/budget.

## 6. Structural graph and physical assemblies

Canonical semantic physical multigraph G=(V,E), V active physical parts and E explicit physical connections with stable Connection IDs. Adjacency exact edge sets at both endpoints. Distinct parallel edges and cycles valid where interface policy permits; reject self/dangling/logical duplicate. Energy/signal/contact/user groups separate. Rigid connected components use only active aggregatable rigid edges; singleton physical part is a component. Articulated and explicit nonaggregatable fixed constraints form quotient graph across rigid groups; no implicit weld on lock or contact.

Affected closure algorithm: seed all old groups incident to edited vertices/edges, include both endpoint groups and newly reached rigid neighbors until final rigid closure. Remove deleted vertices, include new singleton, compute final partition by iterative BFS/DFS and stable ordering. O(Va+Ea) traversal excluding sort/physical plan/native costs; worst whole connected component, bound work before accept. Unaffected groups not rebuilt. Same membership retains group ID, topology/representation revisions separate; true membership change retires affected IDs and creates new IDs in stable minimum-member order. Semantic surviving part and connection IDs preserved, group handles not durable part identity. No union-find-only delete algorithm.

| Graph fixture | Independent expected partition |
| --- | --- |
| A,B,C,D singleton | four rigid groups |
| add AB, BC, CA, CD (all rigid) | one group A/B/C/D |
| remove AB with A-C-B alternate path | still one; no unnecessary native replacement if geometry unchanged |
| remove CD | A/B/C and D; actual physical split |
| add two distinct eligible parallel A-D rigid edges | merged group, both edges independently identified |
| remove one parallel edge | still merged; remove last -> split |
| replace last rigid path with permitted hinge | separate rigid groups, connected articulated assembly |
| add functional links or establish contact | rigid partition unchanged |

Each case uses authored compatible mounts/geometry; if a literal A-D parallel geometry is invalid, use independent compatible test graph plus actual separate authored physical fixture, never bypass validation. For simultaneous P8 damage removal evaluate final batch, not each edge in isolation; integration8.19. P2 ordinary edits remain ordered. Closed graph oracle independent implementation (simple full traversal) not same optimized algorithm.

Per-part addressable colliders maintain semantic role and unique owner; World maps part→group/body/local shape and connection→joint, no leaked native handles. Body reference frame and COM/principal inertia distinct; deterministic lowest-member reference on membership change, preserve same-membership reference when valid. Body/part transforms use current actual physical poses, not visual pivot. Capture actual surviving pose and velocity, exact mass and local inertia contributions including payload/operator once. Single supported solver mass policy (colliders OR additional mass with corresponding policy), actual mass/COM/tensor compared to independent reference.

Closed dynamic split: v_i = v_C + omega cross(c_i-c_C), omega_i=omega for surviving fragments; preserve world pose, mass, linear/angular momentum and kinetic energy within predeclared PH06 tolerances. Closed inelastic merge: M=sum m_i, C=sum(m_i*c_i)/M, P=sum(m_i*v_i), L_C=sum(I_i*omega_i+(c_i-C) cross (m_i*v_i)), I_C=sum(I_i + m_i*(||r_i||²*Identity-r_i*r_i^T)), v=P/M, omega=solve(I_C,L_C). Tensors expressed in common world frame, require admissible nonsingular supported tensor; no arbitrary inverse/zero fallback. Energy cannot spuriously increase for closed passive inelastic merge; residual documented. Open system add/remove material, fixed/dynamic/support transition, explicit reposition and actuator work use distinct owner policy, not false closed conservation. Never teleport to align live bodies, reject unsupported mismatch. Reuse 8.11 predeclared numerical tolerances for exact matched closed fixture, new fixtures freeze their own before running; IDs/counts/ownership exact.

Incident articulated joints re-resolve endpoint group/body, anchor/axis/frame/limits/coordinate and control/continuation state, preserve unaffected refs. No solver mutation mid-step, copy observation before rebuild and map by captured source identity; stale technical refs rejected, refresh actual query before next P2 or P3. Structural loads and real damage threshold qualification PH08/09 integrated8.19; no load guessed from missing joint reaction or visual motion.

## 7. Character and interaction

Carry6.15 A dynamic upright constrained capsule first, B position-driven kinematic candidate only after measured review; no final controller winner by planning. Actual support/moving/rotating platform and impact behavior must meet owner criteria, no force-free artificial teleport or overwrite full physical momentum. Body shape, slope, acceleration, jump, control gains and thresholds frozen after qualification. Ordinary move/aim held normalized finite axes, diagonal normalization, discrete jump once with fresh support and current binding at application. Effective local up from valid gravity fact, stable last/config fallback near zero, zero-g unsupported unless explicitly qualified. Support point velocity = vCOM + omega cross (p-cCOM); account once, relative movement correction bounded, preserve inherited motion per qualified model. On split/remap resolve semantic support/local anchor or invalidate; not old body handle. No dependence on FPS.

Interaction validates semantic actor/tool origin, reach/permissions and current target, not camera ray origin as authority. Unique item-location relation (world/stored/equipped/installed) and exact condition; equipment/installed mass counted once. Candidate bounded manipulation/push only when exact PH/owner capability qualified; no unbounded drag or force from cursor. If point force used, compute torque once (r cross F), no duplicate technical torque; work/energy policy explicit. Cancel on destroyed target, revoked binding, context loss. Full equipment/advanced locomotion/parkour not silently pulled into this slice or removed from established scope.

## 8. Mechanical constraints and control

Machine emerges from actual capabilities and graph; no canonical vehicle class or global vehicle list. Per (Entity ID, capability key) exact supported revision and mechanical axis/frame/limits. Wheel actual shape/contact on physical ground, hinge/revolute separate body, passive contact/friction and actual rotation. Use actual qualified native constraint or explicit model, never both native spring/actuator and duplicate forces. Rotary effort Nm and rate rad/s, linear N and m/s; joint coordinate orientation and endpoint ordering independent fixture. Locking a joint does not aggregate rigid groups. Same-body motor invalid after merge; remap current binding after split and revoke invalid dependency. No chassis pose or velocity drive bypass.

Seat entry validates available authorized seat, reach, actor condition, attachment, occupancy and mode. Transition preserves character semantic ID, damage/condition and actual hit representation, explicit mass contribution once. One eligible direct binding baseline, multioperator arbitration per original owner policy when implemented; no grant from proximity/vehicle type. Seat exit validates current candidate clearance, support and inherited motion; blocked exit explicit, never spawn through geometry or duplicate actor. On seat/part destruction or revocation resolve safe owner transition or hold, no stale effect. Game-owned binding revision and semantic held input; App/Match/Presentation context/camera independent. Q06 actual neutral/revoked proof or nonadvancing stop, accepted FIFO preserved, no hidden step or cached press.

RP-P01 reference differential mapping left=clamp(throttle-steer,-1,1), right=clamp(throttle+steer,-1,1) remains candidate controller configuration only. No direct signal shortcut around owner graph. P3 samples authorized held/prior committed signals, P4 resolves current device eligibility and bounded demand, P5 immutable scoped actual grant, P6 actual qualified effort per substep, P7 actual work evidence, P11 committed facts. 8.18 integrates passive mechanisms and actual device binding/demand seam; no grant means no powered effect (passive coast/brake only as qualified). If actual qualified minimal Energy/Signals already reused from Q04, powered route may run using same real integration; otherwise mark powered trial BLOCKED pending8.19, never zero-cost motor, fabricated grant, debug force or mock evidence. PH04 requires actual bounded effort/displacement envelope and settlement; target speed is not bound, no full grant per substep. Positive work cap and losses governed6.18/19, not changed here.

## 9. Workspace and player assembly

Build context does not pause live world or create permission. App owns local draft and tool selection; Match retains actual originating context, sends semantic intent through same public Game API; Presentation displays authorized preview and committed facts. Catalog exact definition/config, selection stable semantic ID+generation; clear invalid picks after restore/merge/split/revoke. Ordinary free/grid/socket placement, rotate, explicit connection target, edit/remove, actual pending/denied/committed feedback with text/shape cues not color alone. UI does not allocate ECS/body or reserve resources. Scope-limited preview can be unavailable; P2 actual result always authoritative. First/third-person, free build, contextual seat camera as supported; actual mode changes cancel prior held actions, fresh press required, no automatic Pointer Lock or UI/gameplay dual activation. Full later UI/Blueprint/shared workflows not prerequisite.

CP-S01 uses RP-P01 yard/11 candidate entries and four-wheel reference design, not new blueprint or mandatory vehicle. Player starts with no placed user machine; ordinary controls build two chassis beams, explicit rigid links, four articulated wheel bodies, two rotary drives and seat; battery/controller/functional links only per actual approved owner leaves, no fake capability. Test physical contacts, allowed edit/disconnect/reconnect with alternate path and joint remap, operator enters/exits seat, actual authorized control mapping and disabled/revoked cases. If actual drive grant unavailable, passive assembly and binding checks may complete as scoped 8.18 output; full route NOT_RUN/BLOCKED. Powered route with actual eligible energy/signal chain keeps8.12 candidate >=8m straight, >=45deg turn, >=2m changed direction, controlled <=0.2m/s for30 ticks,120s logical drive cap; no tuning after result without versioned review. Real break/improve via damage8.19, ordinary manual disconnect tests here not substitute for load-driven destruction. Reuse same-session improvement requirement. No final axle geometry or traction guarantee.

## 10. Verification and handoff

| Trial | Required actual oracle |
| --- | --- |
| CT01 empty yard | independent validated world, actual authorized operator |
| CT02 place/preview | frame, occupancy, stale geometry, current rule and unchanged expected reject |
| CT03 custody/resource | exact item identity/condition/location and finite ledger, unlimited separate |
| CT04 graph | cycle/parallel/last edge, actual rigid group partition and identity |
| CT05 physical continuity | actual mass/COM/inertia, pose, split/merge motion and incident joint remap |
| CT06 character | move/support/jump/reach, bounded effect and cancellation |
| CT07 seat | occupancy/exit/invalid actor, mass once, current binding and revocation |
| CT08 assembly | player-built passive actual mechanism, no auto build, no power without grant |
| CT09 powered route | only actual reused qualified grant/signal path, otherwise blocked to8.19 |
| CT10 restore/fault | actual continuation and fresh incarnation; expected reject vs uncertain native fault, cleanup |
| CT11 browser/measurement | ordinary action path and P11, small local profile and resource counts |

Candidate3 independent reproducible runs for mandatory supported scope, preserve all failures/unknown; actual physics tolerance and workload protocol8.11/15, no W2 proof. Exact fixture revision/commit/lock/WASM hash, owner definitions, initial state/action log, solver configuration, expected vs actual partition/poses/mass/impulses/ledger/tick/commands, fault/custody counters, browser/device and sanitized artifact. User observation per8.12 separate. Actual source/type/SFC/owner dependency graph and no transport Solo path. Test-only synthetic force/graph/fault fixtures not normal gameplay proof. Actual checkpoint continuation of supported assembly/seat/device state and pending FIFO, fresh contexts; no native handles serialized. No arbitrary live undo or hidden replay.

Candidate owner path roots from architecture: game/src/{definitions,environment,modes,world,character,interaction,construction,machines,participants,systems,state}/ and qualified Engine Math/Physics leaves; client App workspace/feature, Match input bridge, Presentation preview and visual map. Exact leaf paths verified against6.41 and actual tree before production; no scaffolding now. Planned source-linked tests construction/structuralGraph, character/custody, localGravity, machines/mechanicalWork plus actual native and browser fixtures; exact file names/locations validated at implementation.

## 11. Assertion register

20 candidate assertions, 86 distinct existing source risk IDs found in8.4–6. All PARTIAL/NOT_RUN/BLOCKED; no risk disposition change. Each retains independent owner oracle and source-specific closure; no aggregate pass.

| Assertion | Package | Source risks | Action/oracle |
| --- | --- | --- | --- |
| CP-A01 | CP01 | ARCH-BUILDR16,ARCH-MACHR25,ARCH-DEFR03,TS-PER03 | Actual supported geometry/constraint/device descriptors and runtime owner leaves; missing exact support disables dependent operation, no mock/native guess |
| CP-A02 | CP02 | ARCH-MODER01,ARCH-MODER02,ARCH-MODER03,ARCH-MODER04 | Two independent yard worlds; actual floor/spawn/extent bounds, render quality not collision authority, no silent out-of-bounds teleport |
| CP-A03 | CP03 | ARCH-CHARR02,ARCH-CHARR03,ARCH-CHARR04,ARCH-CHARR06 | Actual controller on stationary/moving/rotating support and gravity-relative up; support velocity counted once, bounded correction and real contact |
| CP-A04 | CP03 | ARCH-CHARR05,ARCH-CHARR07,ARCH-CHARR08,ARCH-CHARR09 | Current actor-origin reach, one jump/approved push across substeps, bounded manipulation and cancellation on revocation/destroy; camera cannot extend reach |
| CP-A05 | CP04 | ARCH-BUILDR01,ARCH-BUILDR02,ARCH-BUILDR17,ARCH-BUILDR18 | Independent nonidentity frame/mating transform, +/- half-grid ties and degenerate surface; no topology implied by coordinates |
| CP-A06 | CP04/05 | ARCH-BUILDR03,ARCH-BUILDR04,ARCH-BUILDR13,ARCH-BUILDR23 | Fresh actual shape query vs stale preview/obstacle/occupied mount; scoped safe reject, no hidden geometry detail or strength guarantee |
| CP-A07 | CP05 | ARCH-BUILDR06,ARCH-BUILDR07,ARCH-CHARR10,ARCH-CHARR11 | Install/remove existing damaged item preserves identity/condition and unique location; exact finite debit/refund or unlimited policy, mass once, reject no mutation |
| CP-A08 | CP05 | ARCH-BUILDR08,ARCH-BUILDR09,ARCH-BUILDR10,ARCH-BUILDR24 | Reconfigure occupied port/moving invalid transform and injected partial native failure; no invalid live edge, false outcome or deferred FIFO leapfrog |
| CP-A09 | CP06 | ARCH-BUILDR05,ARCH-BUILDR11,ARCH-STRUCTR01,ARCH-STRUCTR02,ARCH-STRUCTR03 | Independent multigraph oracle for parallel/cycle/bridge additions and deletions; functional/contact/articulated edges never union, affected closure complete |
| CP-A10 | CP06 | ARCH-STRUCTR04,ARCH-STRUCTR05,ARCH-STRUCTR06,ARCH-STRUCTR07,ARCH-STRUCTR08 | Actual compound semantic identity, per-part colliders, COM/tensor and mass contribution; same membership retains group ID and distinct revision |
| CP-A11 | CP06 | ARCH-STRUCTR09,ARCH-STRUCTR10,ARCH-STRUCTR11,ARCH-STRUCTR13 | Closed split/merge actual pose/momentum/energy oracle from PH06; reject incompatible fixed/dynamic merge, no partial success |
| CP-A12 | CP07 | ARCH-STRUCTR12,ARCH-STRUCTR14,ARCH-MACHR02,ARCH-MACHR16 | Actual incident joint remap and refreshed query after rebuild, endpoint frames/limits and device state preserved, old native refs invalid |
| CP-A13 | CP07/09 | ARCH-MACHR03,ARCH-MACHR04,ARCH-MACHR09,ARCH-MACHR11,ARCH-MACHR12 | Actual wheel contact and supported constraints; one effort owner, no duplicate spring/traction or direct chassis transform, invalid axis/limit rejected |
| CP-A14 | CP08 | ARCH-CHARR12,ARCH-CHARR13,ARCH-MACHR14,ARCH-MACHR15,ARCH-MACHR17 | Seat occupancy/exit clearance, semantic operator identity and mass/damage representation; invalid binding and occupied seat reject, revoked drive cannot persist |
| CP-A15 | CP09 | ARCH-MACHR05,ARCH-MACHR06,ARCH-MACHR07,ARCH-MACHR08,ARCH-MACHR13 | Actual qualified bounded effort fixture, missing grant yields zero powered work; remaining grant across N substeps, stall/backdrive distinguished, no accounting bypass |
| CP-A16 | CP10 | ARCH-BUILDR12,ARCH-BUILDR14,ARCH-INPUTR06,ARCH-FEATR07 | Build context, preview and ordinary action, stale selection and UI pending/rejected/committed distinction; no implicit pause, live undo or permission from camera |
| CP-A17 | CP11 | R-GDD01,R-GDD02,ARCH-STRUCTR22,ARCH-MACHR01 | Actual player assembly from empty and topology-derived capability; disconnection invalidates only dependent bindings; no prebuilt shortcut or new vehicle type |
| CP-A18 | CP11/12 | ARCH-MACHR20,ARCH-CHARR15,ARCH-STATER04,ARCH-PCER04 | Checkpoint/restore during supported mechanism and pending command, actual state and fresh incarnation; Q06 stop if unsafe, no cached input replay |
| CP-A19 | CP12 | ARCH-BUILDR15,ARCH-STRUCTR26,ARCH-MACHR23,TS-PDR02,TS-PDR03 | Actual affected set/query/rebuild and small workload measurements with unaffected resources stable; no claim W2, bounded oversized work rejects |
| CP-A20 | CP12 | ARCH-PRR11,ARCH-TESTR01,ARCH-MACHR22,TS-NTR04 | Actual Game owner/source closure and normal browser route, scoped cleanup/fault evidence; no complete Q12 or deferred feature claim |

Evidence A actual source/graph, U/P pure frame/graph/ledger properties, I actual native/Game/Match integration, E ordinary browser, F fault/cancellation, B measured small workload; no PLAN-only or mock solver qualification. Actual fixture and source row mapping in8.24/25/27/29. Changed definition/solver/handler/fixture invalidates affected proof.

## 12. Scoped exit and M05 continuation

Entry actual Q04 and Q11/M04, current Q03/Q05/Q06 relevant evidence and exact supported profile. 8.18 implementation exit only after actual CP01–12 construction/control requirements and CT01–08/10–11 applicable pass; CT09 is separate conditional path, if unavailable its blocker recorded and carried to8.19. Q12 remains open until integrated actual energy, signals, work, damage/destruction and required route+improve tests; no acceptance of passive mechanism as completed M05. No hidden reduction of required gameplay. Mandatory failure holds dependent Q12/Q13 exit while independent qualified work proceeds; reviewed alternative controller/solver/fixture only with same oracles.

8.19 receives exact owner-approved physical graph, remap/condition/custody, seat/binding, mechanical demand and grant/effect interface, actual contact/load evidence and current fixture. Integrate P4/P5/P5b/P6/P7/P8/P11 without duplicate owner or silent unpowered effects, qualify combat and actual load-driven break. 8.20 shared local and remote only after Q12 actual exit. G3/G4 BLOCKED, G5/G6/G8 NOT_RUN. Static 12 nodes/19 known hard edges no cycle; 20 assertions/86 existing source IDs. Actual code, exact leaf signatures, geometry/mounts, solver behavior, controller A/B selection, gains, clearances, energy and load evidence, fixtures and measured performance unresolved. No code/tests, config, lock, assets, provider or Blind changes.

## 13. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-CPQR01 | Prototype copied with debug bypass | Critical | Reuse review and actual normal command trace |
| ROAD-CPQR02 | Unverified definitions treated as supported | Critical | Frozen exact manifest and SDK evidence |
| ROAD-CPQR03 | Grid occupancy or touching creates implicit weld | Critical | Explicit physical edge and graph oracle |
| ROAD-CPQR04 | Mating frame or visual pivot used incorrectly | Critical | Independent asymmetric transform and shape fixture |
| ROAD-CPQR05 | Stale preview accepted without current query | Critical | P2 revalidation, advisory only |
| ROAD-CPQR06 | Hidden geometry leaked through denial | Critical | Scope-safe diagnostics |
| ROAD-CPQR07 | Install/remove duplicates item or restores condition | Critical | Unique custody and exact state retention |
| ROAD-CPQR08 | Unlimited build policy bypasses other rules | Critical | Separate permissions and finite-ledger negative fixture |
| ROAD-CPQR09 | Edit fails mid-native rebuild but publishes success | Critical | Candidate acquisition, fault fence and actual cleanup |
| ROAD-CPQR10 | Reconfiguration leaves occupied mount dangling | Critical | Explicit migration or reject |
| ROAD-CPQR11 | Deleting parallel edge splits valid group | Critical | Final affected multigraph oracle |
| ROAD-CPQR12 | COM or payload mass counted twice | Critical | Single contribution policy and actual native values |
| ROAD-CPQR13 | Split or merge injects energy or loses motion | Critical | PH06 continuity and explicit open-system accounting |
| ROAD-CPQR14 | Articulated lock silently welds bodies | Critical | Explicit edge policy and remap |
| ROAD-CPQR15 | Wheel traction faked with chassis movement | Critical | Native contact and bounded effort |
| ROAD-CPQR16 | Character support velocity applied twice | Critical | Actual rotating support and relative-motion oracle |
| ROAD-CPQR17 | Seat exit creates unsafe pose or duplicates actor | Critical | Clearance and exact attachment transition |
| ROAD-CPQR18 | Control persists after loss of binding | Critical | Actual Q06 proof or no next tick |
| ROAD-CPQR19 | Actuator enabled before actual grant | Critical | Zero powered effect until qualified integration |
| ROAD-CPQR20 | Workspace hides live simulation or rewinds world | Critical | Context separate from mode and history |
| ROAD-CPQR21 | Local passive assembly treated as full powered Q12 pass | Critical | Scoped exit and separate8.19 dependency |
| ROAD-CPQR22 | Exact fixture dimensions and gains not yet calibrated | High | Predeclare after qualification, version changes |
| ROAD-CPQR23 | High-speed edit or advanced mechanisms assumed supported | High | Explicit eligibility and unsupported reject |
| ROAD-CPQR24 | Small workload pass treated as W2 | High | Measure separately and preserve8.15 gate |

All open. Next **8.19 — Energy, Signals, Combat & Destruction**.
