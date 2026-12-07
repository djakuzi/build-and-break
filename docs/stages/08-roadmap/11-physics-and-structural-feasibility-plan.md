# Rivet Paradox — Physics & Structural Feasibility Plan

## 8.11 — Physics & Structural Feasibility Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 681c873b8ff8722c77fd85766e330710c2dee780.  
**Status:** planning only; no native tests executed, Rapier remains conditional.  
**Sources:** [05-tech-stack/06-physics-engine.md](../05-tech-stack/06-physics-engine.md), [05-tech-stack/21-performance-and-deployment.md](../05-tech-stack/21-performance-and-deployment.md), [05-tech-stack/22-tech-stack-review.md](../05-tech-stack/22-tech-stack-review.md), [06-architecture/08-physics-architecture.md](../06-architecture/08-physics-architecture.md), [06-architecture/09-time-and-simulation-infrastructure.md](../06-architecture/09-time-and-simulation-infrastructure.md), [06-architecture/17-structural-graph-and-assemblies.md](../06-architecture/17-structural-graph-and-assemblies.md), [06-architecture/18-machines-and-mechanical-systems.md](../06-architecture/18-machines-and-mechanical-systems.md), [06-architecture/21-combat-damage-and-destruction.md](../06-architecture/21-combat-damage-and-destruction.md), [06-architecture/26-state-history-and-recovery.md](../06-architecture/26-state-history-and-recovery.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [10-foundation-and-toolchain-qualification-plan](10-foundation-and-toolchain-qualification-plan.md).

## 1. Objective and decision boundary

Qualify the actual native solver and the Game-owned rigid aggregation/load/destruction model before broad gameplay implementation. Q02 (native small fixture) follows Q01 real headless qualification; Q03 (structural feasibility) follows Q02. Stage11 M02 performs experiments after Foundation9 and Documentation10, not Stage8. A minimal native initialization seam in F09 is not full Q02. Q04 gameplay prototype depends on Q03. Exact fixture code and final WP IDs later. All 22 scope items and14 acceptance criteria preserved, notably actual build/drive (AC06), energy/signals (AC07), damage (AC08), physical split (AC09), controlled continuation (AC11), independence (AC13). These fixtures do not pass complete ACs.

Retain @dimforge/rapier3d-compat@0.21.0 candidate from 5.22, one solver at a time, private Engine adapter. Actual public JS artifact/API, type and native behavior require proof. Do not infer native Rust/C++ capability in JS, internal joint reaction in a compound, or exact FEM/stress from equilibrium. Alternative JoltPhysics.js reserved for separately reviewed failure evidence; no parallel install, no general-purpose custom solver. No current external metadata or benchmarks claimed.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-PFQ01 | Conditional Rapier baseline |
| ROAD-PFQ02 | Scope of Q02/Q03 |
| ROAD-PFQ03 | Independent analytic and graph oracles |
| ROAD-PFQ04 | Predeclared scenario tolerances |
| ROAD-PFQ05 | Native lifetime and private refs |
| ROAD-PFQ06 | Fixed logical timestep and explicit substeps |
| ROAD-PFQ07 | Compound mass and reference frames |
| ROAD-PFQ08 | Closed dynamic split continuity |
| ROAD-PFQ09 | Closed aligned merge and dissipative energy |
| ROAD-PFQ10 | Constraint remap and actual actuator work |
| ROAD-PFQ11 | Tree cut load model |
| ROAD-PFQ12 | Bounded cyclic equilibrium |
| ROAD-PFQ13 | Uncertainty and causal load damage |
| ROAD-PFQ14 | Staged topology mutation and fault policy |
| ROAD-PFQ15 | Trusted checkpoint continuation |
| ROAD-PFQ16 | Measured scaling and separate W2 gate |
| ROAD-PFQ17 | Bounded alternatives and stop/go |
| ROAD-PFQ18 | Evidence handoff |

## 3. Experiment package graph

PH01–PH12 are local plan identifiers, not final WP IDs. Each row represents an independently verifiable output. Q03 graph preparation may occur while Q02 qualification is running; Q03 exit requires actual Q02 pass. PH12 also requires PH01–PH11 applicable mandatory evidence through dependency closure. All NOT_RUN / BLOCKED where prerequisites absent.

| ID | Checkpoint | Hard predecessor(s) | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- | --- |
| PH01 | Q02 | — | Engine Physics | Pinned native API and independent worlds | Actual Node/browser WASM init, two worlds, typed opaque refs, actual disposal |
| PH02 | Q02 | PH01 | Engine Math / Physics | Shape, frame, mass and query fixture | Analytic mass/COM/tensor and per-collider identity, finite output, fresh query |
| PH03 | Q02 | PH01,PH02 | Engine Physics / Game Time | Step, contacts and force fixture | 60Hz N=1/2/4, exact once effects, supported copied contact data |
| PH04 | Q02 | PH02,PH03 | Engine Physics / Machines | Constraint and drive capabilities | Revolute/prismatic frames, limits, bounded effort/work; stable load, stall and backdrive |
| PH05 | Q03 | PH02 | Game Construction | Graph partition oracle | Independent connectivity, parallel paths, stable identity and affected set |
| PH06 | Q03 | PH03,PH05 | Game Structure / Physics | Closed dynamic split and merge | Actual native bodies reproduce poses, mass, momentum and energy or reject unsupported merge |
| PH07 | Q03 | PH04,PH06 | Game Structure / Machines | Incident constraint and functional remap | Preserved anchor/frame/limit/control; unaffected body retained; stale refs rejected |
| PH08 | Q03 | PH03,PH05 | Game Structural Load | Tree and cyclic equilibrium prototype | Supported observations, bounded residual, symmetric/weighted load sharing, uncertainty explicit |
| PH09 | Q03 | PH07,PH08 | Game Damage / Construction | Load-driven failure and P8 rebuild | Per-edge condition, causal dedup, final graph partition, one coherent P11 publication |
| PH10 | Q03 | PH06,PH07 | Game State / Physics | Checkpoint and failure injection | Compatible trusted candidate, independent native association, next-step proof, no partial publish |
| PH11 | Q02/Q03 | PH04,PH06,PH08,PH10 | Performance / Engine | Small workload and scaling investigation | Native timing, rebuild peak, graph/load cost and cleanup counts; no full W2 gate |
| PH12 | Q03 | PH09,PH10,PH11 | Verification / domain owners | Scoped physics qualification dossier | Required assertions current and passing, documented unsupported cases, stop/go decision |

Graph: 12 nodes, 23 hard edges, valid topological order PH01–PH12. PH05 graph and PH08 load model remain Game-owned; Engine never imports Game, ECS or transport. PH04 technical motor feasibility is not complete energy system; minimum real domain harness tests the actual required effect and ledger contract, not a mock claimed as production. Final domain leaves and complete energy owner integration in8.13/19. Avoid requiring complete Q05 or Q15 before Q03.

## 4. Fixture and evidence contract

Record pinned commit, lock and actual solver/WASM artifact hash, runtime/browser/OS/CPU, world config, solver iterations/CCD/internal substeps, explicit tick/substep count, shape/mass/material and graph manifest, RNG seed and exact initial pose/velocity, observation units and frames, independent oracle revision, expected tolerances, raw bounded diagnostics and observed status. Use synthetic authored SI fixtures, no final component balance implied. Native world has private live refs; copy observations before mutation. Positive and negative controls. Independently computed reference must not invoke tested graph/tensor/solver wrapper to derive expected result. Tests run on actual headless and actual browser where relevant; mocks only for fault orchestration and independent pure math/graph logic, never substitute for native behavior.

Coordinate convention RH, Y-up, SI, quaternion XYZW. Use gravity (0,-9.81,0) m/s² in gravity fixtures; zero gravity/damping/external contact in closed continuity fixtures. Finite valid states, no hidden ticks. Compare quaternions sign-invariant using shortest rotation error. Distinguish actual solver mass/COM/tensor from semantic nominal values and body reference origin. Dynamic tensor must be physically admissible and well-conditioned for the supported unconstrained solve. Static/kinematic, locked-axis, mass-change, external support, fracture impulse and reposition cases are separate policies, not closed-system conservation.

### Candidate numerical tolerances — not measured or final gameplay bounds

For authored small fixtures with scale 0.1–10 m, mass 0.5–20 kg per part, finite well-conditioned tensors and no external impulse unless specified. Predeclare combined absolute+relative threshold before first run; use norm of vector or Frobenius norm of tensor, scalar absolute difference. Reference magnitude on expected side, never actual. Zero reference uses absolute floor. Numerical candidates may be revised only by explicit reason, independent calibration and new version/retest, never after seeing failure merely to pass. Solver stability under contact, constraints and load uses separate scenario-specific envelopes below.

| Metric | Absolute floor | Relative fraction | Applies to |
| --- | ---: | ---: | --- |
| Mass | 1e-5 kg | 1e-4 | Closed same-mass fixtures |
| World COM / part translation | 1e-4 m | 1e-4 | Rebuild at same instant; reference extent, not arbitrary world offset |
| Rotation error | 1e-3 rad | 0 | Rebuild pose |
| Inertia tensor | 1e-5 kg*m² | 1e-3 | Common frame and COM |
| Linear velocity | 1e-4 m/s | 1e-3 | Closed split/merge or analytic free motion |
| Angular velocity | 1e-4 rad/s | 1e-3 | Closed split/merge |
| Linear momentum | 1e-4 kg*m/s | 1e-3 | Closed system |
| Angular momentum | 1e-4 kg*m²/s | 1e-3 | Same world reference |
| Kinetic energy | 1e-4 J | 1e-3 | Closed split equality / merge upper bound |
| Tree/cycle force equilibrium | 1e-3 N | 1e-2 | Complete attributed quasi-static fixture |
| Tree/cycle torque equilibrium | 1e-3 N*m | 1e-2 | Common anchor/reference |
| Identity, graph membership, command count, resource ownership | exact | 0 | No numeric tolerance |

For momentum/energy cancellation, additionally normalize diagnostic residual by sum of contribution norms; acceptance uses absolute+relative target reference above for small fixtures, not a denominator that vanishes. No tolerance for invalid/nonfinite state, duplicate causal effect, stale ref, unauthorized mutation or unsafe continuation. Fixture dimensions, mass ranges and tolerances are experiment choices only, not world limits.

## 5. Native capability and motion qualification (Q02)

PH01 verifies explicit runtime init/failed-init retry policy, independent owned worlds, private Rapier refs, remove cascades, actual free and stale token rejection. Record actual supported body kinds (fixed/dynamic/kinematic position/velocity), collider primitives, mass policy, native shapes/queries/events/motors and snapshot support. Unsupported capabilities explicit. Do not add unsupported method names to public contract. Baseline cuboid/ball/capsule; other shapes only when needed. Sensor noncontribution verified, not assumed. PH02 checks local/world conversion, rotated asymmetric shape and tensor, semantic per-collider mapping, masks and query freshness at verified safe boundary.

PH03 uses dt=1/60 s, N=1 baseline, N=2/4 candidate comparisons. Force F=(6,0,0) N on mass2 kg for one logical tick with zero gravity/damping/contact, one impulse J=(2,0,0) N*s once gives expected delta-v=1.05 m/s; same initial state for each N, expected logical tick and command effect count exactly one. Torque uses actual lever relative COM and independent cross product. Explicit physics step per dt/N, solver internal iterations/CCD not extra logical ticks. Validate continuous force reset/persistence, copied contact evidence with sample interval, valid identity and units; event force N is not impulse N*s, aggregate is not internal edge reaction. Local gravity fixture checks force/torque distribution, no double base gravity and wake; actual character/vehicle qualification follows their slice.

PH04 test matrix: revolute/prismatic joints with independently rotated endpoint frames; target/limit/sign, passive vs driven, fixed joint only if needed, same-body rejection; mass ratios 1:1, 10:1, 100:1 exploratory, lever lengths1/3/5 m, free vs supported, simple closed joint loop, collision and CCD fast-object fixture. Initial baseline simple joint run600 ticks, candidate anchor separation <=0.01 m and angular axis misalignment <=0.02 rad where applicable; limit violation <=0.01 m linear or0.02 rad angular in declared settled baseline; no nonfinite values, uncontrolled growth or prohibited duplicate effect. 100:1 and extreme closed-loop sweeps are exploratory until exact mandatory catalog envelope known. Report transients, peak and settled values separately, solver settings and supported load envelope. Do not assert universal stability or physical realism.

### Actuator work

Use actual bounded paired effort or proven native motor limit + conservative actual motion envelope, not configured target speed alone. P4 demand, P5 scoped grant, P6 actual bounded effect, P7/owner settlement according to 6.18/19; exact phase contract rechecked for domain integration. For example fixture mechanical budget Wmax=4 J, proven absolute displacement envelope Dmax=0.2 rad gives maximum constant torque20 N*m over that interval; if Dmax cannot be justified this is NOT proof. Track remaining grant across N substeps, positive mechanical work vs negative/backdrive separately, auxiliary/idle/stall losses per owner policy. External disturbance can increase actual displacement beyond target; test this, stall, power loss, reverse load and constraint coupling. Compare independently integrated effort*relative displacement and conservative bound; no unverified reaction, no free work or hidden debit clamp. Failure blocks powered mechanics, not a reason to disable energy requirements.

## 6. Compound topology and analytical continuity (Q03)

Game rigid graph unions only eligible rigid relations, not functional, energy, signal or articulated constraints. Independent BFS/DFS oracle over final graph, multiedge identity preserved. A–B–C plus A–C: remove A–C -> one group; remove B–C -> two groups if no other path. Parallel edges between same endpoints: removing first leaves one group, removing last splits. Simultaneous removal/addition computed from final accepted set; stable part IDs survive, technical tokens do not. Select deterministic surviving reference per6.17; retain unaffected resources. Pose recomputed from coherent actual physical state, not renderer.

M=sum m_i; C=sum(m_i c_i)/M. Rotate each central inertia to common world frame and sum I_C=sum(R_i I_local R_i^T + m_i[(r_i dot r_i)I3 - r_i r_i^T]). Single explicit mass contribution policy. For closed dynamic split v_j=v+omega cross(C_j-C), omega_j=omega; no artificial fracture kick. Merge P=sum m_i v_i; L_C=sum(I_i omega_i+(c_i-C) cross m_i v_i); v_new=P/M, solve I_C omega_new=L_C without blind inverse. Closed aligned merge is inelastic, energy may decrease but not increase beyond tolerance.

### S1 — analytic rotating split

Two 1 m side uniform cubes each mass2 kg, centers (-1,0,0) and (1,0,0), orientation identity, initially rigid compound. No external effects, no contact at split instant. Per-cube central inertia diagonal (1/3,1/3,1/3) kg*m². Combined mass4 kg, COM zero, tensor diagonal (2/3,14/3,14/3). Initial v=(3,0,0) m/s, omega=(0,0,2) rad/s. Remove final rigid edge at coherent boundary.

| Observable | Independent expected value |
| --- | --- |
| New centers | (-1,0,0), (1,0,0) m |
| New velocities | (3,-2,0), (3,2,0) m/s |
| New angular velocities | (0,0,2) both rad/s |
| Total mass | 4 kg |
| Total linear momentum | (12,0,0) kg*m/s |
| Total angular momentum about origin | (0,0,28/3) kg*m²/s |
| Total kinetic energy | 82/3 J |
| Graph | Two groups; exactly same surviving part IDs |

Compare actual native pre/post at same instant before subsequent stepping. Pose and individual collider geometry preserved within tolerance; old native refs reject; separate actual next-step run for stability.

### S2 — analytic inelastic merge

Same aligned cubes, initial separate v_left=(0,1,0), v_right=(0,-1,0), omega=0. Author fixture eligible rigid connection with matching reference and no reposition; initial kinetic energy2 J. Expected combined P=0, L=(0,0,-4) kg*m²/s, new v=0, omega=(0,0,-6/7) rad/s, energy12/7 J, loss2/7 J. No automatic credit to storage. Reject unsupported mixed body kinds, locked axes, singular tensor or unauthorized reposition before mutation. S1/S2 are ideal closed tests with exact physical properties verified; removed mass, payload, anchors/kinematic drivers and modeled fracture impulses require separately specified open-system balances.

### Constraint remap and topology ownership

PH07 capture incident nonaggregated links by stable Connection ID, part-local anchors/frames and semantic reference/control. Recompute body-local anchor from current bodyFromPart. Verify actual world anchor/axes, limit/reference position and control continuity; do not assume warm-start caches preserved. Unaffected body and unrelated constraints retained. Reject invalid same-body articulated link unless explicitly valid semantic change; damage path must have defined consequence or fault. Refresh query before dependent action, resolve copied pre-rebuild contact with pre-rebuild identity, no fabricated damage on new native handle. Functional edges and grants reevaluated by respective owners, not universal cut.

## 7. Structural load feasibility — hardest unresolved requirement

Engine provides only actual supported technical observations. Game derives approximate internal edge force/torque from attributed external/inertial wrenches, not nonexistent native internal compound joints. Define interval and units, residual b_i = required change in momentum over interval minus known external wrench/impulse in common reference frame. Internal equal/opposite wrench. For tree, subtree cut sum and moment shift to anchor; verify root balance. For cyclic graph, weighted minimum-norm equilibrium Bx=b, positive declared force and moment scales/weights and supported DOFs; bounded iterations/cost, compare independent reference, not exact elasticity/FEM. Missing observation coverage, ill-conditioned solve or insufficient residual -> uncertain/unsupported, never zero/safe.

| Fixture | Analytic/independent oracle |
| --- | --- |
| T1 supported cantilever | Support at x=0; two 1kg point-mass contributions at x=1,2 m, g=-9.81Y, no acceleration. Root reaction +19.62 N Y, moment +29.43 N*m Z; cut at x=1 with only distal mass requires +9.81 N Y and +9.81 N*m Z on distal side. Actual fixture geometry/support and attribution must realize these assumptions. |
| T2 free fall | Same unconstrained rigid assembly, acceleration g; residual per mass zero absent other loads; no fictitious gravity-only edge stress. |
| T3 imposed pure torque / supported lever | Known external couple or force at declared point, independent cut moment and sign; root balance within tolerance. |
| C1 two parallel paths | Scalar supported force demand100 N, two identical parallel edge weights/scales, expected50/50 N, residual near zero. |
| C2 unequal weights | Same scalar demand, minimize F1²/1²+F2²/2², expected20/80 N; computational objective oracle only, not measured stiffness law. |
| C3 closed frame | Independent small dense reference solution of declared weighted incidence system, force/torque transforms, symmetry/perturbation, bounded residual and iteration cap; actual native observation availability separately verified. |
| C4 invalid evidence | Missing reaction/contact attribution, inconsistent constraints or singular unsupported case; explicit uncertainty, no pass or fabricated stress. |

For T1/T3 actual supported geometry includes masses/inertias and measured supported observation; if API lacks required reaction attribution, report blocked rather than inject analytic reaction and call native load verified. Tree/cycle math unit pass insufficient. For C3 record predeclared solver algorithm/cap from minimum implementation, compare objective and residual to independently solved small system, use force/torque tolerance above; candidate relative objective gap <=1% on same scaled problem. C1/C2 scalar tests do not prove all six-DOF cycle behavior. Include asymmetric loads, redundant edge damage, actual supported/motor/freefall case and performance. No universal failure strength values selected; fixture-only thresholds chosen before run to separate above/below calculated demand with margin. Damage owns condition and P7 evaluation/P8 bounded consequence, one causal effect, no recursive unbounded break, next-tick reevaluation. Actual final graph and P11 publication required.

## 8. Fault injection and checkpoint continuation

Stage candidate graph/descriptors, validate and acquire resources before destructive retirement where possible, no step/query/publication during incoherence. At PH10 inject failure before allocation, during candidate allocation, during joint rebind and after destructive retirement. Expected rejection before mutation preserves current semantic state/ledger/refs; isolated candidate failure releases owned resources and preserves old state only if proven. Partial native/domain mutation of uncertain integrity faults instance, prevents further stepping and coherent publication; no fake rollback. Postcommit delivery failure does not undo actual P11. Track every resource acquire/release, actual native allocator limitations separate.

Capture trusted complete checkpoint at coherent boundary including native candidate bytes, logical time, semantic part/group/constraint mappings, pending state and required controller/event continuation. No live native world retained by history. Restore into separate candidate, fresh technical refs, validate compatibility and association; stale handles never reused as authority. Compare original and restored same-build fixture at next1/30/120 ticks under exact same command schedule and predeclared error envelope; discrete topology/IDs/events/count exact, numeric compare tolerances for controlled closed fixture, for dynamic constrained/contact fixture define separate pre-run continuation envelope and require qualitative invariant; no cross-device bitwise determinism. Include failed/corrupt/incompatible trusted candidate, independent copy mutation, sleeping/active joints and topology changes. External untrusted Full/Blueprint cannot enter native restore. Candidate history30 ticks,20 snapshots,32 MiB retained aggregate from6.26; history policy optional per instance, no final performance claim.

## 9. Scaling and workload evidence

| Profile | Components | Dynamic bodies | Active joints | Role |
| --- | ---: | ---: | ---: | --- |
| Small | authored S1/S2 + local graph/constraints | actual count | actual count | Q02/Q03 correctness |
| W1 | 100 | 25 | 12 | Low qualification later |
| W2 | 300 | 75 | 40 | Target qualification later |
| W3 | 600 | 150 | 80 | Exploratory stress only |

5.21 candidate Game tick p95/p99 Low8/14ms, Target5/10ms; Rapier step subset p95 Low5ms Target3ms (not additive); capture path p95<=2ms Target and W2 controlled restore p95<=100ms; W2 burst frame p99<=67ms and recovery <=1s from source, full actual browser/renderer context later. CPU live data W1 256 MiB/W2 512 MiB, W2 investigation peak768 MiB (whole attributable app, not a physics-only entitlement). Measure actual colliders, graph edges, active/sleep, contact counts, solver iterations, rebuild count, load solver cost, native allocated vs live bytes, candidate peak, retained resources. Unknown metrics reported unknown. No claim CI runner benchmark qualifies reference hardware.

Proposed exploratory measurement protocol: declare device/browser/scene revision; warm up300 ticks, then measure1800 ticks per run, five independent runs per supported configuration, report p50/p95/p99 and worst per run, raw sample count and no best-run selection. Separate normal motion and scripted rebuild bursts; 30 repeated create/split/restore/dispose cycles for early native custody investigation, not final network lifecycle100 cycles /30min soak. N=1/2/4 compare with same 60Hz Game semantics, no automatic quality-based physics changes. PH11 small/scaling results inform 8.15 Q15; W1/W2 complete integrated performance remains NOT_RUN. W3 not a component cap.

## 10. Source risk and assertion register

The following 22 local assertions are candidate action/oracle mappings, all PARTIAL / NOT_RUN or BLOCKED. 69 distinct original risk IDs resolve against existing 8.4/8.5 source backlog rows; not exhaustive or new risk identities. Each specific source row retains own /A01 and due criteria; compound shared fixtures must record each assertion result independently. Exact file, fixture and WP revision later.

| Assertion | Package | Source risk refs | Action and oracle | Required tier |
| --- | --- | --- | --- | --- |
| PHY-A01 | PH01 | TS-PER09,ARCH-PHYR08,ARCH-PHYR14 | Initialize actual pinned WASM twice concurrently where supported; create two worlds, dispose one; other continues, no raw SDK public export, ownership counts return to baseline | A/I/E |
| PHY-A02 | PH01 | TS-PER06,ARCH-PHYR07 | Use foreign-world refs, stale refs after removal/restore and reused native handles; explicit reject, unaffected world unchanged | I/F |
| PHY-A03 | PH02 | ARCH-MATHR01,ARCH-MATHR02,ARCH-MATHR03,ARCH-PHYR09 | Asymmetric rotated cuboid and local point round-trip against independent scalar math; invalid quaternion/NaN rejected, no silent zero | U/P/I |
| PHY-A04 | PH02 | ARCH-PHYR10,ARCH-STRUCTR05,ARCH-STRUCTR07,ARCH-STRUCTR08 | Two authored cubes plus optional noncontributing sensor; measure native mass/COM/full world tensor, compare analytical fixture; no double counting | I |
| PHY-A05 | PH02 | ARCH-STRUCTR06,ARCH-PHYR12 | Cast at separated part colliders before/after local pose/rebuild; hit correct semantic part/role, no stale query | I |
| PHY-A06 | PH03 | TS-PER07,ARCH-PHYR11,ARCH-TIMER04,TS-STR03 | One force for dt plus one impulse, N=1/2/4; velocity matches analytic integral within tolerance, discrete command count exactly one | I/P |
| PHY-A07 | PH03 | TS-PER08,ARCH-PHYR13,ARCH-STRUCTR14 | Record collision/contact/force evidence with actual substep and units; copy before invalidation; reject unmapped or unsupported point/normal instead of fabricating | I/F |
| PHY-A08 | PH03 | ARCH-PHYR17,ARCH-PHYR18,TS-PER11 | Separate solid/sensor/group fixtures, local gravity field with wake and free-fall cancellation; actual observed masks/forces; character/vehicle full proof later | I |
| PHY-A09 | PH04 | TS-PER02,ARCH-PHYR02,ARCH-MACHR02,ARCH-MACHR04 | Test independently rotated joint local frames, limits, sign and actual public motor/force capabilities; unsupported API explicitly blocks dependent model | I |
| PHY-A10 | PH04 | ARCH-MACHR05,ARCH-MACHR06,ARCH-MACHR07,ARCH-MACHR08 | Stall/backdrive/disturbance at N=1/2/4; independent work integration/envelope and grant remaining; no extra effort or reused grant; unsupported bound fails | I/F |
| PHY-A11 | PH04 | TS-PER04,ARCH-PHYR16,ARCH-STRUCTR21 | Sweep mass ratios, long lever, loop and CCD; declared scenario-specific error envelope, no nonfinite or uncontrolled drift; record settings and tail | I/B |
| PHY-A12 | PH05 | ARCH-STRUCTR01,ARCH-STRUCTR02,ARCH-STRUCTR03,ARCH-STRUCTR04 | Compare graph changes to independent BFS oracle incl parallel edges, nonrigid and functional links, batch final graph; no stale/reused semantic ID | P/I |
| PHY-A13 | PH06 | TS-PER03,ARCH-MATHR07,ARCH-PHYR03,ARCH-STRUCTR09 | Split closed rotating compound fixture S1; verify each world pose, COM velocity, angular momentum, kinetic energy; old refs invalid | I |
| PHY-A14 | PH06 | ARCH-STRUCTR10,ARCH-STRUCTR11 | Merge aligned moving fixture S2, compare P/L/energy; reject unsupported mixed-kind or singular/locked axes before mutation; no free energy | I/F |
| PHY-A15 | PH07 | ARCH-STRUCTR12,ARCH-STRUCTR22 | Split parent with incident hinge and powered/functional links; preserve anchors and semantic reference/control where supported, invalidate affected grants and no unjustified cut | I |
| PHY-A16 | PH08 | TS-PER01,ARCH-PHYR01,ARCH-STRUCTR15,ARCH-STRUCTR16 | Analytic tree cantilever and free fall; independently expected cut force/torque, explicit observation coverage and reference frame, no assumed joint reaction | I |
| PHY-A17 | PH08 | ARCH-STRUCTR17,ARCH-STRUCTR18,ARCH-STRUCTR27 | Equal/unequal parallel edges and closed frame; independent incidence residual and objective reference; singular/missing evidence yields unsupported/uncertain, not safe | U/P/I/B |
| PHY-A18 | PH09 | ARCH-STRUCTR19,ARCH-PHYR04,ARCH-TIMER02 | Apply calibrated synthetic threshold and repeated same causal contact evidence, final edge removal in P8; exactly one damage consequence and coherent P11; no recursive cascade | I/F |
| PHY-A19 | PH10 | ARCH-STRUCTR13,ARCH-PHYR04 | Inject allocation/rebinding failures before and after destructive mutation; old state preserved if verified, otherwise fault and stop stepping/publishing, cleanup tracked | I/F |
| PHY-A20 | PH10 | TS-PER05,ARCH-PHYR05,ARCH-PHYR06,ARCH-HISTR05 | Capture actual trusted native+domain candidate and independent bytes; restore fresh refs, compare continuation at 1/30/120 ticks, reject corrupt/incompatible candidate without live mutation | I/F |
| PHY-A21 | PH11 | TS-PER12,ARCH-PHYR15,ARCH-STRUCTR20,ARCH-STRUCTR26 | Measure normal and repeated rebuild fixture, exact unaffected-resource counts, latency and native allocation peaks; W1/W2 further qualification Q15 | B/I |
| PHY-A22 | PH12 | ARCH-STRUCTR23,ARCH-STRUCTR28 | Verify evidence scoped to actual full physical fixture, no claim of complete visible-group or real SDK behavior from abstract equation; scoped projection separate Q09 | PLAN/A/I |

## 11. Stop/go, alternatives and handoff

Q02/G5-small requires PH01–PH04 actual applicable native evidence. Q03/G5-structure requires PH05–PH12 and Q02, including actual native load attribution and closed continuity, safe fault behavior and preliminary scaling. No general PASS from pure math fixture. If required capability missing or unbounded, hold dependent Q04/Q09/Q12 exits; independent semantic/transport investigations may continue. For each failed mandatory fixture retain actual observation and hypothesis, allow up to two bounded corrective iterations per failure hypothesis (candidate planning limit, not retry mandate), then review architecture/model/solver rather than endless tuning. Reproduce negative result on same fixture. Compare alternative only after explicit documented reason: first verify actual Rapier API/mass policy/solver settings and improve supported Game load model; if fundamental missing capability, evaluate Jolt JS bindings on same fixtures, license/size/WASM/cleanup/continuation and actual performance, one solver at a time. No silent omission of cyclic loads, breakage, control, energy or other mandatory feature; no invented final gameplay caps.

Handoff: 8.12 Q04 gameplay prototype consumes qualified small machine/structure seam, 8.13 Q05/Q06 closes exact domain/input contracts, 8.15 Q15 qualifies W1/W2, 8.18/19 production construction/energy/damage/anomalies, 8.27 actual evidence and acceptance. PH09 minimum damage fixture does not implement full combat. G5 aggregate stays NOT_RUN; actual Stage11 result can pass only scoped instances; all source risks open. No changes to code, dependencies, infrastructure, Blind or preceding documents. No full physics implementation or prototype executed in Stage8.

## 12. Static verification and remaining gaps

- Read actual governing 5.6,5.21,5.22,6.8,6.9,6.17,6.18,6.21,6.26,6.42 and Roadmap plan/baselines at pinned revision.
- 12 local package nodes and 23 known predecessor edges form DAG; 22 assertion IDs, 69 distinct existing source IDs resolve.
- S1/S2 and scalar load references are independently derived analytic planning oracles, not observed native results. Tolerances, stress sweep and measurement protocol are new candidates requiring review before actual execution.
- Exact physical API, load observability, cyclic weights, disturbance/work envelope, mandatory catalog ranges, full fixture implementation, reference device and final WP IDs still open. No current benchmark or native feasibility claim.
- Next step 8.12 planning only; do not run prototype or install solver here.

## 13. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-PFQR01 | Actual WASM API or init differs from candidate | Critical | PH01 exact artifact and real init/free |
| ROAD-PFQR02 | Native resource or ref crosses instance lifetime | Critical | PH01 wrong-world/stale negative cases |
| ROAD-PFQR03 | Body origin mistaken for COM or principal tensor frame | Critical | PH02 independent rotated analytic fixture |
| ROAD-PFQR04 | Sensor or payload mass counted twice | Critical | PH02 explicit contribution policy |
| ROAD-PFQR05 | Solver float32 error concealed by arbitrary tolerance widening | Critical | Freeze tolerance before run, version change and rerun |
| ROAD-PFQR06 | Substeps duplicate impulse or command | Critical | PH03 analytic impulse and exact count |
| ROAD-PFQR07 | Force event confused with impulse or joint reaction | Critical | PH03 actual API semantics and units |
| ROAD-PFQR08 | Native joint axis/limit capability unsupported | Critical | PH04 rotated frames and actual public API |
| ROAD-PFQR09 | Configured speed treated as bound on actual work | Critical | PH04 disturbance envelope and energy ledger |
| ROAD-PFQR10 | Mass ratio or closed joint loop unstable | High | PH04 declared sweep and measured drift |
| ROAD-PFQR11 | Functional edge accidentally unions rigid group | Critical | PH05 independent BFS |
| ROAD-PFQR12 | Alternative edge path missed | Critical | PH05 final graph and multiedge fixtures |
| ROAD-PFQR13 | Split loses rigid velocity field or outgoing mass | Critical | PH06 analytic split and separate open system policy |
| ROAD-PFQR14 | Merge creates artificial energy | Critical | PH06 closed momentum and energy oracle |
| ROAD-PFQR15 | Joint rebind resets semantic reference/control | Critical | PH07 actual remap and negative cases |
| ROAD-PFQR16 | Tree model assumes unavailable support reactions | Critical | PH08 coverage and free-fall vs supported load |
| ROAD-PFQR17 | Cyclic solution numerically balanced but physically arbitrary | Critical | PH08 weighted objective and independent reference |
| ROAD-PFQR18 | Missing load evidence becomes safe zero | Critical | PH08 unsupported state blocks required feasibility |
| ROAD-PFQR19 | Damage duplicated during rebuild or substeps | Critical | PH09 causal key and bounded P8 |
| ROAD-PFQR20 | Partial native mutation published as coherent state | Critical | PH10 fault injection and no advance |
| ROAD-PFQR21 | Checkpoint byte snapshot mistaken for complete Game continuation | Critical | PH10 semantic associations and next ticks |
| ROAD-PFQR22 | Native allocator high-water mistaken for live leak or vice versa | High | PH11 separate live custody and allocated peaks |
| ROAD-PFQR23 | Small workload pass implies W2 acceptance | High | Separate Q15 profiles and actual device evidence |
| ROAD-PFQR24 | Fallback solver installed in parallel or MVP silently reduced | Critical | Explicit review, one solver, retain required scope |

All open. Next **8.12 — Gameplay Prototype Plan**.
