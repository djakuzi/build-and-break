# Rivet Paradox — Gameplay Prototype Plan

## 8.12 — Gameplay Prototype Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 5a64ee0abde592b86c2ea4fa463031398a089119.  
**Status:** planning only; no prototype, assets, dependencies or tests executed.  
**Sources:** [02-game-design/17-mvp.md](../02-game-design/17-mvp.md), [02-game-design/19-gdd-review.md](../02-game-design/19-gdd-review.md), [02-game-design/04-construction-system.md](../02-game-design/04-construction-system.md), [02-game-design/07-machines-and-transport.md](../02-game-design/07-machines-and-transport.md), [04-ui-ux/05-input-and-camera.md](../04-ui-ux/05-input-and-camera.md), [04-ui-ux/08-build-interface.md](../04-ui-ux/08-build-interface.md), [04-ui-ux/18-ui-ux-review.md](../04-ui-ux/18-ui-ux-review.md), [06-architecture/14-game-systems-and-execution.md](../06-architecture/14-game-systems-and-execution.md), [06-architecture/16-construction-architecture.md](../06-architecture/16-construction-architecture.md), [06-architecture/18-machines-and-mechanical-systems.md](../06-architecture/18-machines-and-mechanical-systems.md), [06-architecture/20-signals-and-automation.md](../06-architecture/20-signals-and-automation.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [02-delivery-strategy-and-milestone-model](02-delivery-strategy-and-milestone-model.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [11-physics-and-structural-feasibility-plan](11-physics-and-structural-feasibility-plan.md).

## 1. Objective and boundaries

Q04 / M03 at authorized Stage11 proves the central loop Build — Test — Use — Break — Improve, not a physics demo, scripted animation or complete game. Entry Q03 actual native and structural qualification (8.11), Q01 and stages9/10 via its prerequisites. M03 before M04/M05; build only a minimal real semantic seam and browser interaction harness, not all later modules. Used command/state leaves and safe input behavior must be explicit and validated before use. Q05/Q06 exact wider contracts planned at8.13 can be prepared independently; do not require complete G3/G4 or complete M04 before Q04. This is not authority to enable an unresolved leaf. M05 integrates full local slice; M06 early shared slice remains before M07 Solo completion. No networks, service accounts, deployment, new dependencies or actual source now.

Alternatives: prebuilt vehicle showcase (reject, does not test construction); isolated headless mechanics only (insufficient usability); full Sandbox/Arena prototype (too much speculative scope); narrow normal-control ground machine with actual build, powered movement and physical failure (accept). All22 MVP-S,14 AC,24 catalog candidates,15 deferred and5 excluded remain intact.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-GPP01 | Playable experiment over feature showcase |
| ROAD-GPP02 | Q04 scope and predecessor |
| ROAD-GPP03 | Empty-yard construction |
| ROAD-GPP04 | Differential-drive reference design |
| ROAD-GPP05 | Minimal functional catalog subset |
| ROAD-GPP06 | Real semantic command path |
| ROAD-GPP07 | Advisory build preview and committed feedback |
| ROAD-GPP08 | Minimal camera and context controls |
| ROAD-GPP09 | Explicit seat authorization |
| ROAD-GPP10 | Actual signal latency |
| ROAD-GPP11 | Bounded powered work and depletion |
| ROAD-GPP12 | Physical load-driven failure |
| ROAD-GPP13 | Player-authored improvement |
| ROAD-GPP14 | Independent acceptance and usability evidence |
| ROAD-GPP15 | Prototype artifact isolation and reuse policy |
| ROAD-GPP16 | Scoped stop/go and handoff |

## 3. Experiment package graph

GP01–GP09 are local planning IDs, not final WP IDs. All require scoped actual Q03 exit at execution, and the used semantic/input safety subset must be defined. No code created. 9 nodes, 9 hard edges, valid topological order GP01–GP09.

| Package | Predecessors | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- |
| GP01 | — | Game / Verification | Prototype scenario contract | Qualified Q03, fixture revision, minimal semantic leaves and acceptance script frozen |
| GP02 | GP01 | Game Definitions / Environment | Catalog subset and test yard | Valid authored ports/shapes/masses, empty build area and reproducible route; no prebuilt substitute |
| GP03 | GP01 | Game / Core / Presentation | Minimal real input and read presentation | Ordinary mouse/keyboard, camera and typed result; Game independent from browser, renderer and network |
| GP04 | GP02,GP03 | Game Construction | Player construction and editing | Actual accepted placements/rigid and articulated links; invalid preview/commit negative fixtures |
| GP05 | GP04 | Game Character / Machines / Control | Seat, control and signal graph | Authorized binding, actual latched signal, neutral input and seat exit; no direct movement |
| GP06 | GP05 | Game Energy / Machines / Physics | Powered ground motion | Explicit battery and cable, bounded actual work and depletion case; wheel-ground contact |
| GP07 | GP06 | Game Damage / Structure | Damage and recovery loop | Actual load/contact evidence, condition and last rigid edge break; physical split and player rebuild |
| GP08 | GP07 | Game / UX / Verification | End-to-end player observations | Unassisted normal-control build/test/use/break/improve; negative cases, repeatability and usability observations |
| GP09 | GP08 | Verification / Architecture | Prototype disposition | Scoped Q04 evidence and architecture audit; hold/rework or proceed to M04, retain all MVP gaps |

## 4. Minimal playable scenario: RP-P01

Candidate name RP-P01 — ground machine construction trial, a local disposable test-yard fixture, not the final authored RP-01 facility or a new product mode. Flat ground, visible marked build area, straight lane, turn marker and a controlled load/contact station. Static scenery with real collisions, neutral lighting, readable geometry and component roles. Start with one controllable operator in an empty build area and Sandbox-style unlimited resource policy. Construction budget, full modes and final facility remain later; no cost bypass in modes that require cost. No network initialization; after necessary local assets available. No cold-cache offline guarantee.

Target fixture: two chassis beams connected by explicit rigid relation, four wheel bodies via articulated hinges, two driven wheels (left/right) and two passive wheels, battery, controller, seat and explicit power/signal links. A separable nonessential structural appendage or beam segment serves as sacrificial break test; ensure chosen connection is final path and break does not invalidate all ability to rebuild. Exact geometry/ports/mass, clearances, wheel axes, driver capability mapping, actuator mounting and load threshold must be frozen before execution from supported definitions; this is a reference design, not a proven engineering blueprint. Avoid asserting four-wheel differential turn feasible without real traction; if needed adjust supported wheel arrangement or use verified steering servo after documented review, not direct chassis motion. No automatic assembly, preplaced vehicle, hidden fast-build macro or special debug propulsion. User performs construction using normal actions.

### Candidate reduced catalog (11 of existing 24 positions)

| Existing position | Role in trial | Representation |
| --- | --- | --- |
| Блок | Sacrificial or mounting element | Physical part |
| Балка | Chassis and replaceable structural member | Physical part |
| Жёсткое соединение | Explicit rigid group union | Semantic relation |
| Шарнир | Wheel axle rotation | Articulated physical relation |
| Колесо | Physical ground contact | Physical part/capability |
| Двигатель | Bounded rotary drive | Part/capability with verified mounting |
| Аккумулятор | Finite stored electrical energy | Part and Energy-owned state |
| Энергетический кабель | Explicit power connection | Functional relation |
| Контроллер | Authorized control mapping and evaluated signal output | Part/capability |
| Сигнальный кабель | Directed typed signal edge | Functional relation |
| Управляющее сиденье | Seat occupancy and control binding | Part/capability |

Remaining13 candidate positions retain baseline status, not removed or reclassified. Count is functional catalog entries, not body count or maximum instances. Optional steering actuator only through reviewed alternative design; final balance, geometry and definition IDs not selected. Ground and markers are environment, not new catalog entries. Reuse qualified native primitives, not visual mesh authority. No arbitrary scripting, advanced fabrication, Blueprint import shortcut, combat weapons or anomaly as a prerequisite for this reduced scenario.

## 5. Player flow and interaction contract

| Phase | Normal player action | Actual evidence and feedback |
| --- | --- | --- |
| Start | Spawn, move/look, enter build context | Local operator, empty yard, current camera and target state; no transport |
| Build | Select parts, preview, rotate/snap, confirm, create rigid/hinge links | Advisory ghost; actual P2 permission/geometry/topology check; P11 accepted result and visible committed state |
| Configure | Mount motor/seat/controller, attach typed energy and signal links, assign left/right channels | Explicit port identities/direction, current valid configuration; invalid connection gives reason |
| Test | Enter seat, test low throttle and direction, stop and inspect | Actual seat binding and signal/energy/drive effects; no movement from unbound actor |
| Use | Drive forward, turn and return/stop in marked area | Actual wheel-ground interaction, displacement/orientation, work and battery changes |
| Break | Drive into controlled load/contact trial or apply allowed mechanical test load through normal control | Actual load evidence, per-part/link condition, final-edge break and independent bodies; no debug delete |
| Improve | Exit safely, remove/replace damaged member or reconnect, adjust configuration, repeat route | Same session; actual new/reused identities according to owner rules, no free reset substitute; verified capability restored |

Keyboard/mouse candidate bindings remain external action mappings (WASD movement/drive as context allows, pointer look, normal confirm/cancel/interact, explicit build context); exact keys follow UX 4.5 and future input plan, not fixed here. At minimum one ordinary operable character view and free build camera, switchable without implicit permissions, full first/third-person and settings later. Pointer-lock denial, focus/blur, menu and context switch neutralize or stop safely according to defined semantic binding; fresh deliberate press after resume. If safe recovery cannot be guaranteed, nonadvancing fault/end rather than hidden tick or continuing stale actuation. No camera coordinate, physical key code or renderer object in Game. Presentation uses read-only scoped facts, selection resolved to stable semantic identity; visual ghost is not allocated part. UI reports pending vs committed/denied and scope-safe reason; no optimistic success. Minimum visible feedback: selected part and link type, placement validity, occupancy/control mode, power availability and damage/broken state. Do not expose hidden state or rely only on color.

## 6. Minimum real semantic mechanism

Use Game-owned typed actions for place/edit/remove/connect/disconnect/configure/interact/seat entry-exit and held movement/control as applicable. Exact supported leaves/permission matrix/limits defined before execution and refined in8.13; unsupported default deny. Every operation validates against current owner state, no direct ECS/native write or raw SDK handle. P0/P1 boundary and lifecycle, P2 FIFO command admission, P3 coherent query and held sample, P4 control/demand, P5 grant and P5b next latched outputs, P6 physics, P7/P8 damage/structural consequence, P11 coherent publication as in6.14; no alternate prototype tick order. Renderer/App do not own semantic result. Same Game API works headless; minimal browser composition outside Game.

### Control and power path

Seat binding -> authorized normalized throttle t and steering s -> registered controller with supported map left=clamp(t-s,-1,1), right=clamp(t+s,-1,1) -> typed directed signal edges -> motor requests from prior committed outputs (one tick per evaluated block, passive link no extra delay) -> current eligible power demand and scoped grant -> bounded wheel effort -> actual physical contact and movement -> P11 facts. Explicit sign and port orientation verified, no bypass when output unavailable. Formula is candidate configuration only, not a vehicle class or final balance. Neutral held input and revocation invalidate binding-scoped requests; autonomous data cannot grant authority. No direct chassis translation/rotation, hidden traction force or unlimited motor.

Energy: finite battery, explicit energy cable and eligible motor demand, immutable grant for interval, positive work bounded by actual qualified envelope from8.11, auxiliary/stall/backdrive handling per owner; independent ledger start + admitted input - actual debits/losses = end, no negative store/free work. Test disconnect and depletion: passive movement/coasting may continue, powered effort cannot. Actual current values and exact efficiency/energy thresholds frozen in fixture; no final battery capacity selected.

Damage: controlled native observation -> copied part/edge attribution -> typed load/impact evidence with units -> Game Damage condition and threshold -> bounded P8 final graph rebuild -> actual P11. Only final rigid-edge disconnection splits; alternate paths retain group. Never use debug direct damage or forced delete to pass actual physical failure; independent synthetic negative fixtures can test causality but not substitute. Rebuild follows 8.11 continuity, safe faults stop publication. Improvement performed through normal edit/placement/link operations, retaining same session; compare capability before/after repair and new state. No required repair mechanic beyond currently supported replacement/editing, no reset as repair.

## 7. Fixture profile and explicit success thresholds

Proposed trial parameters (planning defaults, not product caps): flat straight lane 8 m from start marker, turn at marked area, 2 m return/clearance region, sacrificial load station independent of route. Normal physics 60 logical Hz, qualified substep choice from8.11. Author marker dimensions, vehicle geometry, traction, surface and actual expected work before run; no obstacle geometry invented as final facility. Candidate route pass: after construction from empty, drive at least8 m forward along intended lane, turn at least45 degrees using own steering, then move at least2 m in changed direction and achieve controlled stop (speed <=0.2 m/s sustained30 logical ticks on declared flat surface). Route need not be timed against other players; declare trial time cap and initial pose in fixture before execution (candidate 120 seconds logical driving time, not build time). No teleport/reposition or external helper propulsion. If physics does not permit these candidate measures, record failure and review fixture/model without silently changing thresholds. Separate movement distances from wheel spin. Depletion, focus loss and revocation are separate negative cases; stop threshold is for controlled stop scenario, not all passive coasting.

Construction from empty and actual accepted per-part/link operations are hard criteria. A connection failing physically must show actual condition loss, coherent graph change and two physical groups for final edge; verify identity and continuity per applicable 8.11 tolerance. After user improvement, repeat route successfully within same scenario rules. Expected rejects leave canonical state/ledger unchanged. Invalid/uncertain native state cannot pass; no duplicate commit/command, negative energy or stale binding tolerated.

## 8. Trial matrix

| Trial | Action and oracle |
| --- | --- |
| T01 empty build | Normal control construction from no vehicle; record actual part and relation facts and accepted operations |
| T02 rejection | Overlap, invalid anchor/port, stale preview, wrong actor; explicit reason and unchanged expected-reject state |
| T03 power and signals | Compare committed sample sequence and actual finite energy use; disabled/disconnected/depleted negative cases |
| T04 drive | Forward8m, turn45deg, move2m in changed direction, controlled stop; actual positions, no hidden propulsion |
| T05 interruption | Focus loss/seat exit/revocation while held; no stale powered actuation or unsafe continuation; fresh input |
| T06 structural failure | Real load/impact on sacrificial element, final rigid edge breaks; physical separation, no visual-only result |
| T07 alternative path | Parallel/redundant link remains: damage/remove one, graph remains connected; last edge split; actual native continuity |
| T08 improve | Normal edit/replacement/reconnect, same session, repeat route and observed improvement |
| T09 lifecycle | Two isolated trial worlds, exit/dispose/restart; no cross-instance state, stale input or retained native resources |
| T10 evidence & usability | Actual browser artifact, ordinary player task observation, bounded performance and architecture audit; no claim of complete MVP |

Each mandatory trial records PASS/FAIL/BLOCKED/NOT_RUN separately; three reproducible developer executions of T01–T08 positive/negative scenarios with fresh fixture per run are candidate technical minimum, retain all failures, no best run selection. T09 actual repeated lifecycle minimum five cycles for prototype only, does not replace8.11/7.52 required cycles. Technical execution can include reproducible input scripts through the same normal controls, never bypassing owner. Human usability evidence separate: propose at least two independent first-time testers unfamiliar with implementation, neutral task card ("assemble a powered machine, drive the route, cause a break, improve and repeat"), no live coaching except safety/bug termination; record consent and anonymous session code, completion per phase, time, errors/retries, interventions, confusion and qualitative feedback. Do not invent tester availability, sample, observations or general UX pass. If no testers available, evidence BLOCKED; developer loop success is not independent usability. Proposed usability target both can complete essential sequence without direct intervention; small sample is directional only, not population inference. Freeze task wording before run, version any changes and rerun. No mandatory analytics service or identifying recordings.

## 9. Evidence and performance

Artifact record: commit/lock/WASM hash, fixture/catalog version, hardware/OS/browser, solver/config and initial state, command/action logs and P11 outcomes, relevant pose/time/energy/signal/condition/group facts, fault and cleanup counts, expected threshold and actual measured output. Record run ID, exact settings, assertion, failure context and sanitized artifact path. Measure tick/frame intervals, input-to-visible feedback for defined immediate local action, native work, rebuild and resource peaks; small profile separately from W1/W2, 5.21 candidate limits and 8.11 protocol govern where applicable. No arbitrary performance claim from headless or a single machine. Scope and evidence change invalidates relevant run; keep baseline and regression fixture.

Actual prototype source and fixtures only Stage11, minimal justified paths and private test harness, no final architecture shortcuts. Reuse production-compatible modules only after boundary, ownership, quality and evidence review; discard isolated spike code rather than copy debug mutation to production. Temporary harness not shipped; no test-only public production API. Stage9 Foundation does not create this playable prototype, Stage10 documents actual rules, Stage11 builds it after dependencies. No release/Pages changes.

## 10. Trace and acceptance

Trial coverage is a subset, not final acceptance: MVP-S01/02/03/04/05/06/07/08/09/10/11/15/17 touched by trial or scoped subfeatures; S02 full camera variants, S15 complete Sandbox, S17 full Solo remain future; S12 combat, S13 anomaly, S14 final facility, S16 Arena, S18/19 network, S20 budget, S21 Blueprint, S22 full controlled state remain later. No source scope removed. Q04 contributes to AC01/03/06/07/08/09/13; all14 remain unpassed by this plan. Actual shared play Q13/Q14, W2 Q15, complete Solo/Blueprint Q16, Arena Q17, release Q20 separate. Q04 must not be marked pass from a prebuilt vehicle, debug force, render-only damage, fake battery or missing tester evidence. If actual minimal motor/load path cannot be qualified, hold affected Q04 and Q12 exits; parallel authorized independent work can continue. Candidate two corrective iterations per failure hypothesis from8.11, then reviewed alternative/model; no scope reduction or endless tuning.

| Assertion | Package | Source risk refs | Concrete action / oracle |
| --- | --- | --- | --- |
| GP-A01 | GP02 | R-GDD01 | Start empty authored yard; no placed vehicle or automatic blueprint; each required part/link comes from player operation and actual commit |
| GP-A02 | GP03 | ARCH-INPUTR01,ARCH-RENDERR01,ARCH-MATCHR03 | Actual browser input through semantic actions; headless graph clean and transport factory never invoked; read-only renderer |
| GP-A03 | GP03 | UX-R02,ARCH-INPUTR03 | Switch build/operate context, keyboard repeat and focus loss; one discrete operation; held input cleared or safe stopped, no hidden resume |
| GP-A04 | GP04 | ARCH-BUILDR01,ARCH-BUILDR02,ARCH-BUILDR03,ARCH-BUILDR04 | Select snap target, rotate and place; stale preview/overlap rejected after fresh owner validation; no mutation or allocation on expected reject |
| GP-A05 | GP04 | ARCH-BUILDR05,ARCH-STRUCTR01 | Create rigid hinge, power and signal relations using supported ports; only rigid edge changes union; invalid typed edge denied |
| GP-A06 | GP05 | ARCH-CHARR01,ARCH-MACHR01,ARCH-AUTOR01 | Enter eligible seat, obtain actual semantic binding; unrelated/unseated actor request denied; no generic vehicle class grant |
| GP-A07 | GP05 | ARCH-AUTOR02,ARCH-AUTOR04,ARCH-AUTOR05 | Controller maps held steering/throttle to wired outputs; observe prior committed sample and expected one-block delay; no implicit bypass |
| GP-A08 | GP06 | ARCH-ENERR01,ARCH-ENERR02,ARCH-ENERR03,ARCH-MACHR05 | Independent energy ledger with explicit battery/cable/grant, work and auxiliary terms; disconnect/deplete gives no powered effort; no fake debit clamp |
| GP-A09 | GP06 | ARCH-MACHR02,ARCH-MACHR03,ARCH-MACHR04 | Actual wheels and hinges propel and steer via contact; no direct chassis pose/velocity mutation, duplicate effort or unsupported motor claim |
| GP-A10 | GP07 | ARCH-DMGR03,ARCH-DMGR05,ARCH-PHYR13 | Physical contact/load damages intended part and connection; copied evidence correct semantic identity, duplicate observation not duplicate damage |
| GP-A11 | GP07 | ARCH-STRUCTR02,ARCH-STRUCTR09,ARCH-STRUCTR14 | Break sacrificial last rigid edge, observe two actual dynamic groups and preserved motion per 8.11; no visual-only break or stale selection |
| GP-A12 | GP07 | ARCH-STRUCTR22,ARCH-BUILDR04 | Normal edit/remove/reconnect/replace restores route capability with actual current validation; no reset or hidden state write substitutes for improvement |
| GP-A13 | GP08 | UX-R01,UX-R03 | Record ordinary player task outcomes, operation/reason feedback and first failed step; visual commit matches actual fact; missing study participants not pass |
| GP-A14 | GP08 | ARCH-SYSR02,ARCH-SYSR03,ARCH-SYSR04 | Repeat exact input/command log in controlled fixture; order and results coherent, logical ticks explicit, no duplicate effects or stale query |
| GP-A15 | GP08 | R-GDD02,ARCH-PHYR15 | Measure small actual browser/native fixture and report frame/tick/custody; no W2 or all-device acceptance |
| GP-A16 | GP09 | ARCH-PRR11,ARCH-TESTR01 | Review actual code and evidence scope; prototype results cannot waive final Solo, shared modes, performance or MVP acceptance |

16 local assertion IDs; 41 distinct source risk references resolved against actual 8.4–8.6 risk backlogs. All PARTIAL / NOT_RUN or BLOCKED. Candidate evidence tiers: actual I/E/F for native and domain/browser/fault assertions, A for graph/ownership, B for measured performance, human observation separately; exact evidence-tier requirements, fixture revisions, and final WP mapping later. Shared fixture does not close every source /A01 automatically.

## 11. Handoff and static verification

Entry: Q03 actual pass, minimal supported command/input/energy/signal/structure subset defined, Stage9/10 done, authorized Stage11. Exit: all applicable GP01–GP09 and T01–T10 technical requirements actual pass, separate independent usability observations meet or explicitly hold usability requirement, no mandatory unresolved blocker, actual scoped architecture and teardown evidence. Pass Q04 only for exact trial scope; G3/G5/G6 aggregate not passed. Deliver fixture manifest, evidence bundle, failure/UX observations and retained change decisions to 8.16/17 M04, 8.18/19 M05, 8.20 M06; 8.13 next planning step closes domain contracts and input safety, 8.15 wider performance. Exact final WPs in8.24/25/29 and test acceptance in8.27.

Static verification: source GDD/UX and architecture decisions reread at pinned revision, catalog subset11/24, full22/14 maintained; 9 packages / 9 known hard edges acyclic; 16 assertions and 41 existing source IDs verified. No native/browser/human test executed, no user study arranged, no measured usability or actual performance. Candidate geometry, tolerances, trial thresholds, exact definitions, actuator/control configuration, participant availability, and executable fixtures unresolved; no new product requirements. No dependency install or source/config change. No Blind mutation. All risks open.

## 12. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-GPPR01 | Prebuilt machine replaces construction task | Critical | Empty start and command trace; no auto assembly |
| ROAD-GPPR02 | Reference design turns into mandatory blueprint or catalog limit | High | Fixture-only count and preserve alternatives/24 candidates |
| ROAD-GPPR03 | Unqualified physics used as gameplay proof | Critical | Q03 exit and actual solver evidence prerequisite |
| ROAD-GPPR04 | Prototype requires complete M04 foundation causing cycle | Critical | Minimal real seam, no full UI or full domain dependency |
| ROAD-GPPR05 | UI manipulates ECS or native body directly | Critical | Semantic commands, read-only presentation and actual graph |
| ROAD-GPPR06 | Preview treated as committed placement | Critical | Fresh P2 validation and actual P11 outcome |
| ROAD-GPPR07 | Snap or functional relation silently changes rigid topology | Critical | Explicit edge kinds and independent graph |
| ROAD-GPPR08 | Seat or stale input grants unauthorized drive | Critical | Binding and neutral/fail-closed tests |
| ROAD-GPPR09 | Differential steering faked by chassis translation | Critical | Actual powered wheel contact and joint evidence |
| ROAD-GPPR10 | Signal graph bypass or same-tick feedback | Critical | Explicit latched path and recorded samples |
| ROAD-GPPR11 | Battery cosmetic or motor work exceeds grant | Critical | Independent energy ledger and verified bound |
| ROAD-GPPR12 | Load-driven break replaced by debug delete or visual effect | Critical | Actual evidence, P8 and physical split |
| ROAD-GPPR13 | Player repair replaced by whole-world reset | Critical | Normal edit, replacement and reconnect in same session |
| ROAD-GPPR14 | Route target encourages tuning after result | High | Freeze profile and tolerances; version changes/retest |
| ROAD-GPPR15 | Expert-only run presented as general usability | High | Separate developer verification and user observations |
| ROAD-GPPR16 | Missing participant or incomplete task counted as pass | High | Report sample and missing evidence separately |
| ROAD-GPPR17 | Prototype retained debug mutation in production | Critical | Artifact graph, clean reuse review and test-only separation |
| ROAD-GPPR18 | Small performance mistaken for W2 qualification | High | Scoped measures, Q15 remains open |
| ROAD-GPPR19 | Prototype failure silently removes MVP scope | Critical | Bounded rework or architecture review |
| ROAD-GPPR20 | Full shared/arena requirements delayed indefinitely | High | Preserve M06 early shared and M08 completion, no scope waiver |

All open. Next **8.13 — Domain Contract & Input Safety Plan**.
