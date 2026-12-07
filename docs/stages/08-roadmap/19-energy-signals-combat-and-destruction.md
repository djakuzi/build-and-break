# Rivet Paradox — Energy, Signals, Combat & Destruction

## 8.19 — Energy, Signals, Combat & Destruction

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main f9d0224b0390a7ccaecd9330200dda2d0e7c8e65.  
**Status:** Production milestone planning only. Q12/M05 NOT_RUN.  
**Sources:** [02-game-design/17-mvp.md](../02-game-design/17-mvp.md), [06-architecture/14-game-systems-and-execution.md](../06-architecture/14-game-systems-and-execution.md), [06-architecture/17-structural-graph-and-assemblies.md](../06-architecture/17-structural-graph-and-assemblies.md), [06-architecture/19-energy-architecture.md](../06-architecture/19-energy-architecture.md), [06-architecture/20-signals-and-automation.md](../06-architecture/20-signals-and-automation.md), [06-architecture/21-combat-damage-and-destruction.md](../06-architecture/21-combat-damage-and-destruction.md), [06-architecture/22-anomalies-and-field-systems.md](../06-architecture/22-anomalies-and-field-systems.md), [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [11-physics-and-structural-feasibility-plan](11-physics-and-structural-feasibility-plan.md), [12-gameplay-prototype-plan](12-gameplay-prototype-plan.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [18-construction-physics-and-control-slice](18-construction-physics-and-control-slice.md).

## 1. Scope and prerequisites

Complete M05 Local Playable Machine planning after8.18. Q12 hard predecessors Q04/Q11; actual CP12 scoped construction/control exit, qualified PH04/08/09, relevant Q05/Q06/Q09 owner evidence and current Q01–03 prerequisites. Reuse actual RP-P01 battery, cable, controller and effort implementation if qualified; no prototype stub, no full M05 required for prior experiment. Establish actual Build–Test–Use–Break–Improve with exact owner facts. Scope8.1: MVP-S07 breakable connections,08 individual damage,09 ground transport,10 electricity,11 signals,12 basic combat,13 local gravity field,20 construction budget. Q12 thin scope does not close full S12/13/20 catalog, modes or all AC. Full combat/arena8.22 and final RP-01 content8.23 retain remaining obligations. No source, dependency, native/browser execution, final assets, provider, CI or Blind change at Stage8.

Alternatives: unlimited power and instantaneous live logic (reject); exact electrical circuit/FEM or universal scripting engine first (reject excessive scope); typed bounded ledger and registered logic with actual physical evidence and coherent damage consequences (accept). No new catalog identity or final parameter balance. No network concept in Game/Engine.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-EDQ01 | Reuse scoped CP12 and prototype evidence |
| ROAD-EDQ02 | Exact owner-enabled M05 profile |
| ROAD-EDQ03 | Electrical directed graph and canonical storage |
| ROAD-EDQ04 | Deterministic bounded allocation |
| ROAD-EDQ05 | Reserve then actual settlement |
| ROAD-EDQ06 | Total-variation actuator work bound |
| ROAD-EDQ07 | Single loss and protection accounting |
| ROAD-EDQ08 | Typed registered signal transport |
| ROAD-EDQ09 | Powered controller and arbitration |
| ROAD-EDQ10 | Authorization provenance and Q06 fence |
| ROAD-EDQ11 | Explicit environmental field provenance |
| ROAD-EDQ12 | One approved hit policy per capability |
| ROAD-EDQ13 | Condition and causal evidence ownership |
| ROAD-EDQ14 | Tree/cycle load integration |
| ROAD-EDQ15 | Final P8 graph failure batch |
| ROAD-EDQ16 | Repair and same-session improvement |
| ROAD-EDQ17 | Integrated M05 fixture and evidence |
| ROAD-EDQ18 | Scoped Q12 exit and M06 handoff |

## 3. Work packages

ED01–ED12 local plan IDs, final WPs later8.24/25/29. 12 nodes, 15 hard internal edges, acyclic. ED02/05/07 branches may proceed independently after ED01. ED06 joins actual power and signals, ED08 combat uses actual authorized effects, ED09 combines damage/load evidence, ED10 owns consequences; ED11 joins complete local route. Preparatory pure fixtures permitted before integration but no early PASS. Every WP records exact supported leaves, actual allowed paths, owner, dependencies, independent oracle and observed evidence, failure disposition. No duration or staffing assumptions.

| ID | Hard predecessors | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- |
| ED01 | — | Architecture / Game owners | Freeze exact M05 enabled leaves and fixture | Current Q04/Q11 and CP12 scoped evidence, explicit owner models, definitions and independent oracles |
| ED02 | ED01 | Energy / Definitions | Electrical ports, directed links, stores and sources | Actual typed graph, availability, custody, no implicit physical power |
| ED03 | ED02 | Energy | Bounded routing, demand and reservation | Independent balance/capacity/fairness oracle, full-or-zero atomic demand |
| ED04 | ED03 | Energy / Machines / Physics | Actual work, settlement and protection | PH04 qualified work envelope, exact debit/loss/remaining grant and fault checks |
| ED05 | ED01 | Signals / Automation | Typed links, committed samples and controller state | Strict bounded topology, one block delay, unknown and provenance |
| ED06 | ED04,ED05 | Automation / Machines / Participants | Powered control and arbitration | Actual P3–P7/P11 chain, safe revocation, power dropout and no bypass |
| ED07 | ED01 | Anomalies / Environment / Physics | Environmental gravity field fixture | Actual supplemental force/torque, source provenance and local up, no double base |
| ED08 | ED04,ED06 | Combat / Interaction / Modes | Minimum legal character and machine effect | Actual approved fictional capability, fresh hit and once-only cost/activation |
| ED09 | ED07,ED08 | Damage / Structure | Condition and load evidence | Actual per-part/edge facts, causal dedup, calibrated PH08 load model |
| ED10 | ED09 | Construction / Damage / World | P8 bounded destruction and repair integration | Actual final partition, native continuity and dependent cleanup, no free repair |
| ED11 | ED06,ED10 | Game / Match / App / Presentation | Integrated local playable machine | Actual build-drive-break-improve, battery/signal status, real physical effects, finite ledger |
| ED12 | ED11 | Verification / Architecture | Q12/M05 qualification and handoff | Actual scoped acceptance, continuation/fault/cleanup and safe shared profile manifest |

## 4. Energy — graph, allocation and actual ledger

Energy sole canonical owner of stores, source availability, electrical links, allocation/reservation/settlement, conversion/protection/thermal facts. Machines owns mechanical work, Damage owns condition, Construction physical graph, Modes construction resources. No global pool; unlimited Sandbox construction never implies unlimited operating energy. Stable endpoint(entityId,capabilityKey,portKey) exact revision, directional compatible carrier and shared rate/capacity; distinct stable link ID. Explicit internal bus, physical contact/weld does not supply power. Directed multigraph, simple bounded paths, cycles topology allowed but no circulating flow, shared directional budgets charged once. P2 edits refresh current indexes, physical split alone not automatic electrical disconnect: revalidate own geometry/condition/endpoint policy.

SI J and W, interval energy P*dt at actual60Hz; finite and nonnegative, signed directional work separately. Battery E in [0,C], efficiencies eta_c,eta_d in (0,1], discharge delivered X<=min(P_out*dt,E*eta_d), internal debit X/eta_d; charge input Y<=min(P_in*dt,(C-E)/eta_c), retained eta_c*Y. Actual settlement not reservation updates E. No simultaneous charge/discharge per tick, operational demand first, charge only residual non-storage source, no battery-to-battery baseline. Capacity decrease/removed stored energy explicit destination, no silent clipping; repair/transfer/rebuild retains charge. Source output bounded by actual availability and reserved input resource, no double offers. Dispatchable vs must-run/buffer separate where supported.

P4 demand exact causal device/operation, desired J, minimum/full-or-zero where defined, configured priority and degraded policy. P5 stable priority high→low, equal priority proportional fulfillment on bounded selected routes, generation-first preference when feasible, then eligible storage. Candidate progressive filling per6.19: finite route enumeration with deterministic weights, aggregate linear capacity coefficients, advance to first saturation and freeze exhausted route/resource; no reroute already allocated baseline. Failing minimum/atomic consumer removed by documented precedence/stable tie and restart class bounded by number of such consumers. No claim global optimum or hidden controller priority, explicit underuse/starvation measurements. Input-side link charge, upstream required delivery / product efficiencies; per-route and aggregate source/port/link capacities. Bound search/hops/work before accept, no wall-time cutoff dropping mandatory work.

P5 immutable grant tick/incarnation/demand/allocation scoped. Reserve source/input/link budget, no consumer direct store write. P6 remaining grant across substeps. P7 actual supported u<=g, scale variable reserved routes proportionally by actual consumption, fixed costs separately defined, release unused reservation without generating energy or same-tick reallocation. Actual debit/charge/loss/resource state committed once; zero grant no powered effect. Unsupported required work evidence or overrun => integrity/feasibility failure, never min(u,g). Mechanical work, auxiliary/stall and negative work/dissipation/regen separate; loss counted once to thermal or other explicit sink. If supported generation, actual extracted work bounded, ordinary conversion eta<=1 and available next boundary only; buffer/capacity/overflow policy explicit. Generator and detailed thermal/protection models beyond enabled RP-P01 path remain conditional on exact definitions; do not remove baseline catalog obligation. Protection from actual evidence, capacity saturation alone not damage, P8 isolation; no midstep topology mutation. No free reset or automatically restored charge.

### Independent numeric fixtures (synthetic J, not product balance)

| Fixture | Inputs | Exact expected ledger (within predeclared numeric tolerance) |
| --- | --- | --- |
| E1 lossy discharge reservation | E=100, eta_d=.8, one link eta=.9, delivered grant36 | reserve source40 and internal50; live E unchanged at P5 |
| E2 partial settlement of E1 | actual delivered18, no fixed cost in this fixture | source draw20, battery debit25, storage loss5, link loss2, delivered18; E=75; total25=5+2+18 |
| E3 charge | E=75, C=100, eta_c=.9, input20 within rates | E=93, loss2; no discharge this tick |
| E4 priority bottleneck | ideal common capacity30, equal priority demands20 and40, divisible | grants10 and20, each50%; no order dependence |
| E5 indivisible | only demand20, feasible route capacity19 | grant0, no activation or spend |
| E6 failure | actual u>g or missing required effort/work evidence | fault / qualification failure, not clipped balance |
| E7 depletion/disconnect | no eligible source or path | grant0, no powered effect, passive dynamics remain |

Rate limits in fixtures deliberately chosen sufficient except specified bottleneck; exact arithmetic independently derived, test actual routed graph not just scalar functions. Separate explicit fixed-cost and auxiliary loss fixture, no double count. Per-quantity tolerances frozen before run; exact identities and once-only settlements.

### Mechanical work bound

PH04 and ARCH-ENER14: W_positive <= eta_min*(E_remaining-A_reserved) for qualified ordinary conversion, eta_min>0. For constant bounded effort, |effort|<=W_remaining/Dmax only if Dmax bounds total absolute generalized displacement integral |dq| over interval including reversal/external disturbance, not merely endpoint displacement or target speed. For rotary torque*angular displacement, linear force*displacement, actual observed effort or verified conservative accounting. Example synthetic E=10J, A=2J, eta_min=.5, Dmax=.2rad => mechanical cap4J, effort cap20Nm for this interval only; .15rad forward + .15rad reverse violates assumed .2rad total variation even if net displacement0. Do not execute using unjustified Dmax. Split remaining grant among N substeps, never each gets whole grant; native servo target/limit not evidence. Stall auxiliary losses explicit, negative work dissipated or qualified next-tick regeneration, no free powered brake. If actual envelope not defensible, hold powered route/Q12 and review PH04 alternatives. No direct chassis velocity/pose edit.

## 5. Signals and automation

Signals owns typed ports/edges/committed samples, Automation owns bounded trusted evaluator, memory/timer/trigger/mapping/arbitration. Boolean and finite bounded Number with quantity/unit/range; unavailable distinct from 0/false. Stable endpoints, one incoming by default, bounded fan-out; explicit combiner policy for supported fan-in, no last-writer or implicit conversions. Directed logical links separate from physical/electrical graph. No user executable code/VM, ambient browser access or controller mutation of Game. P2 actual validated config and topology; occupied removed port explicit migration or reject. Sensor from coherent permitted observations, not camera/hidden world; unsupported not miss.

At tick k, P3 freezes S[k-1], current eligibility/topology after P2; P4 resolves current authorized requests and demand. P5 reserves energy; P5b powered block evaluates at most once using frozen inputs/prior memory if exact grant permits, stages S[k]/M[k]. No downstream reading pending values, no new current P6 demand from new outputs. P7 settles actual compute cost once; P8 invalidates destroyed/revoked provenance and invalid pending outputs; P11 publishes. One logical tick per evaluated block, not passive wire; explicit configured direct held path can act current tick if qualified, never automatic bypass missing signal. Controller power denial: no powered memory advance, explicit unavailable next sample; prior earned valid sample may still be consumed current tick only if authorized/valid and actuator separately granted, safety inhibition can suppress. No indefinitely held stale output. Data-only old sample not permission; binding-scoped command provenance revoked, unrelated authorized automation unaffected. Q06 actual neutral/revoked proof or nonadvancing stop.

| Logical tick | Sensor candidate at P5b | Controller reads at P3/P4 | Actuator current signal |
| --- | --- | --- | --- |
| k | sample x (commits k) | prior eligible sample | prior eligible controller output |
| k+1 | new sample | x, stages f(x) | prior eligible output |
| k+2 | new sample | later eligible sample | f(x) if still valid and actually granted |

Self-NOT initial false yields true,false,true on successive eligible evaluations (not recursive oscillation within tick). Denied powered evaluation produces defined unavailable/frozen memory; reacquired trigger baseline no invented rising edge, explicit timer counts logical eligible ticks/no catchup. Feedback stability not guaranteed. Direct/latched control arbitration one effective value/channel, eligible sources only; baseline single, explicit priority/exclusive/mix where supported; conflict neutral/diagnostic per owner, no incidental iteration order or universal manual override. Powered brake needs grant. RP-P01 mapping clamp(t−s), clamp(t+s) from8.12/18, not actual wheel speed. Actual controller memory/latches/trigger baseline/timers and causal occurrence continuation in checkpoint. Exact supported evaluator/catalog selected ED01, no generic visual programming system.

## 6. Local gravity field

MVP-S13 one local gravity field, preliminary actual environmental fixture ED07, final content8.23. Use existing6.22 candidate sphere with explicit world/source frame, linear falloff candidate (uniform analytic test), finite bounded resultant g_eff=g_base+sum(w_i*deltaG_i), no final radius/intensity or extra anomaly family. Physics base gravity once: F_extra=m*(g_eff-s*g_world), same actual mass, no force for fixed and separate qualified kinematic response. Compound per-part/payload COM samples verified against native mass; sum F_i and torque sum((c_i-C) cross F_i) about actual group COM, one aggregation path or point force equivalent, never both. Uniform supplemental field zero net torque about correct COM, gradient fixture independent analytic oracle, approximation not exact volume integral. Coherent pre-substep source/target poses, sleeping wake/exit and no stale force, character local up/support (zero-g explicit unsupported fallback). P6 field work provenance per contribution, include in load evaluation once. Environmental anomaly explicit bounded fictional external reservoir/rule, not electrical credit or ordinary eta>1; powered source only actual operating grant plus verified work envelope or approved external rule. No generator free energy loop. Test outside/edge/center/overlap, moved/destroyed source, split, mass and actual force signs, actual controller response, unknown evidence held. This is required local field evidence for supported fixture, not complete final anomaly catalog.

## 7. Combat and canonical damage

GD-MVP11 basic character and machine combat with common owner rules, exact fictional capabilities/catalog not selected. ED01 chooses minimum approved abstract character and machine effect profiles from existing supported definitions or blocks missing leaf. Prefer single supported instantaneous semantic query for first bounded integration if owner-approved; contact or virtual projectile only if required and actually qualified, no promise all hit policies. No real-world device parameters. Actor/device capability, current binding, mode permission, condition, origin/aim/range/occlusion and resource eligibility at actual sample; sensor or camera not authority. Discrete activation causal ID once per tick as supported, P4 exact indivisible cost demand/reserve, P5 grant, P6 current validation and actual effect once, P7 actual cost; successful activation != hit, ordinary miss not automatic refund. Cooldown logical committed boundary. Held repeat only defined cadence, not every substep. No duplicated query and contact damage for same effect. Actual copied hit mapping to semantic part/shape role before rebuild. Unsupported query not miss. If projectile required, separate native/swept path, actual CCD and consumed-hit policy, bounded lifetime; no visual tracer authority. Full Arena scoring later8.22.

Damage owns one condition record per entity and separate per Connection ID; normalized integrity candidate[0,1], material/connection profiles typed resistance/load quantities, no universal HP or raw sum of N/J/temperature. Character consumes condition fact, no second health writer. Contact force vs impulse interval explicit; per-contact episode/rearm, not repeated damage per solver callback/substep or resting support. Physical response and damage separate causal channels, dedup operation,target,effect occurrence,interval, explicit attribution where load and impact both supported. Per-part attribution not whole compound blanket damage. Protection conditional actual supported budget/geometry, once only; no retrospective undo of collision. P7 collect actual evidence against coherent pre-consequence condition, prepare stable bounded simultaneous update. Power starvation not automatically damage. Derating/disable based on authored capability rules, no universal proportional efficiency.

## 8. Structural load and actual destruction

Reuse PH08/09 and6.17. Approximate internal edge wrench from actual external effects, motion and supported contact/constraint observations. Tree cut equilibrium in common reference; gravity in freely falling rigid group no support stress from mass alone. Cyclic weighted minimum norm Bx=b with physically motivated scales for force and moment, finite bounded iterations/residual, not FEM/exact elastic stress. Independent tree cantilever/freefall and symmetric/unequal cyclic path fixture, actual support/motor/field attribution; unsupported observation unknown, no invented zero or safe pass. Calibrate capacities per matching units and material/edge condition before tests, no final strengths. Missing joint reaction API requires supported alternative evidence or hold; never silently disable overload failure.

P7 prepares actual failed edge/part set; P8 condition update and mandatory coherent dependent cleanup, final graph after simultaneous failure set, not intermediate per-edge rebuild. Use CP06 affected closure and PH06/07 pose/mass/momentum/energy/incident remap oracles. Redundant/parallel edge removal preserves group if remaining path; last valid path actual split, surviving IDs/condition retained, new group IDs only membership change. Detached components remain physical; remove only by explicit owner policy, mass/energy destination. Functional links survive only if still valid own endpoint/geometry/condition; revoke affected seats/control and outputs before next effect, no automatic delete all links or unrelated authority. Required cleanup same batch or fault; optional secondary consequences bounded explicit dueTick/causal key/expiry with next-tick reevaluation, no recursive unlimited break or wall-time early exit. P8 affects next solver tick, not retroactive fracture. Partial native/cross-owner mutation with uncertain integrity => fault, no normal P11 publication or retry. Visual cracks/debris derived only, procedural fragmentation/deformation deferred. Repair exact current permission/cost/condition, direct P2 if supported, powered repair only qualified; no battery refill/reset memory or implicit reconnect, surviving item ID retained; replacement new identity. No free world rewind.

## 9. Integrated tick and local scenario ED-S01

| Phase | Actual owner responsibility |
| --- | --- |
| P0–P2 | Seal FIFO, mode/permissions, actual edits/links/bindings/finite budget |
| P3–P4 | Coherent control/sensor samples, current requests, demands/offers |
| P5/P5b | Reserve energy and stage next controller latches |
| P6 | Actual bounded mechanical/field/combat effects, N substeps, copied evidence |
| P7 | Settle energy/thermal; evaluate hit, condition and structural load |
| P8 | Apply final damage/graph plan, remap, invalidation and required cleanup |
| P9–P11 | Actual mode facts, prepare coherent results, publish completed tick and latches |

RP-P01/CP-S01 from empty yard,11 existing trial entries (block,beam,rigid relation,hinge,wheel,motor,battery,energy cable,controller,signal cable,control seat). Two chassis beams, four articulated wheels, two driven, sacrificial nonessential segment, actual battery/controller and typed links. No new vehicle category. ED01 freezes actual geometry, definitions and trial thresholds after feasibility; no prebuilt shortcut. User builds and configures via ordinary UI/semantic commands, enters seat, tests low throttle, drives >=8m straight, >=45deg turn, >=2m changed direction, controlled stop <=.2m/s sustained30 ticks within120s logical drive cap from8.12. Actual displacement not wheel spin, record work and battery depletion; disabled/disconnected/revoked negative cases and Q06. Real load/impact at declared safe game test station causes actual failure of sacrificial connection and physical separation, separate redundant-path case. Player improves by permitted edit/replace/reconnect same session, repeats route; predeclare improvement criterion (candidate restore route completion without prior sacrificial failure under identical test load, no change to oracle after run), retain failures. Manual disconnect or render-only break not proof. Separate actual abstract legal character/machine combat fixtures, environmental local field and finite budget fixture; no requirement to turn RP-P01 into combat vehicle or add unapproved catalog items. UI shows actual requested/granted/settled, charge, signal validity, condition and scoped diagnostics, pending vs committed, no hidden info; no new final UI styling.

| Trial | Required oracle |
| --- | --- |
| ET01 | Actual electrical graph, independent E1–E7 ledger and finite cost/no illegal debit |
| ET02 | Actual typed control latch sequence, power dropout, provenance and Q06 safety |
| ET03 | Player-built route with actual work bound and physical movement, negative cases |
| ET04 | Actual bounded local field force/torque and support, explicit external source |
| ET05 | Actual legal abstract character/machine activation/hit and prohibited/unknown no illegal effect |
| ET06 | Actual contact/structural load evidence, per-part and edge condition, causal dedup |
| ET07 | Real break and split, alternate path, cleanup and native continuity |
| ET08 | Same-session improve/retest and explicit repair cost/condition/no free resource |
| ET09 | Actual trusted continuation incl storage/latches/cooldown/impact episodes/pending consequences and FIFO; fresh incarnation |
| ET10 | Ordinary browser path, independent instances, fault/cancellation/disposal and small workload; user observation per8.12 |

Candidate three independent reproducible technical runs per supported mandatory trial; actual human observation scope as8.12, do not fabricate participants. Predeclare fixture, thresholds, failure/unknown denominators. Reuse qualified PH tolerances only for matched closed fixture, new thresholds justified before execution. Actual artifact/commit/lock/WASM hash, owner definitions, source identity, logical tick/substep, grant/effort/work/loss/sample provenance, condition/graph/pose and observed outcome, resource counts, exact independent oracle, browser/device and sanitized trace. Checkpoint no open tick-local grant/candidate; scoped Limited projection cannot invent hidden source, hit, load or permission. No native handle or sensitive data in logs. Source graph and actual owner boundaries, transport-free Solo thin path. No W2 or shared pass.

## 10. Assertions

20 candidate assertions, 93 distinct original risk IDs verified against8.4–6. All PARTIAL / NOT_RUN / BLOCKED. Individual source row oracle and closure preserved; no aggregate pass.

| Assertion | Package | Source risks | Action/oracle |
| --- | --- | --- | --- |
| ED-A01 | ED02 | ARCH-ENERR01,ARCH-ENERR02,ARCH-ENERR03,ARCH-ENERR04 | Actual explicit compatible ports, directed paths and shared capacities; no power from contact/weld or unlimited build budget; reject nonfinite/invalid units |
| ED-A02 | ED03 | ARCH-ENERR05,ARCH-ENERR06,ARCH-ENERR07,ARCH-ENERR09 | Independent ledger: lossy paths, shared-source bottleneck, equal priority proportional delivery and atomic full-or-zero; no storage loop or double reservation |
| ED-A03 | ED03 | ARCH-ENERR10,ARCH-ENERR21,ARCH-ENERR22 | Bounded cyclic topology/routing and stable allocation order; detect heuristic underuse/starvation, no fabricated optimum or wall-time skip |
| ED-A04 | ED04 | ARCH-ENERR08,ARCH-ENERR11,ARCH-ENERR14,ARCH-ENERR17 | Actual partial settlement scales variable debit/loss, no reallocation, no per-substep full grant, explicit capacity-change sink and no duplicate heat |
| ED-A05 | ED04 | ARCH-ENERR12,ARCH-ENERR13,ARCH-MACHR05,ARCH-MACHR06,ARCH-MACHR07 | Actual bounded effort and total-variation envelope incl reversal/disturbance/stall; unsupported or overspent evidence faults, no clipped debit |
| ED-A06 | ED04 | ARCH-ENERR15,ARCH-ENERR16,ARCH-ENERR18,ARCH-ENERR19 | If supported converter, next-tick generation only, explicit overflow sink; protection invalidation and actual checkpoint charge/timer continuation |
| ED-A07 | ED05 | ARCH-AUTOR01,ARCH-AUTOR02,ARCH-AUTOR03,ARCH-AUTOR08 | Strict Boolean/Number/unit/range/port and occupancy; unknown != false/zero, no implicit fan-in or authorization |
| ED-A08 | ED05 | ARCH-AUTOR04,ARCH-AUTOR05,ARCH-AUTOR13,ARCH-AUTOR15 | Independent latch sequence and self-feedback, power-frozen memory/timer, no same-tick recursion or catchup |
| ED-A09 | ED06 | ARCH-AUTOR06,ARCH-AUTOR07,ARCH-AUTOR10,ARCH-AUTOR11,ARCH-AUTOR12 | Actual P5b power denial, invalid binding provenance and safety suppression; previously valid independent sample vs revoked authority; no unbudgeted new effect |
| ED-A10 | ED06 | ARCH-AUTOR09,ARCH-AUTOR14,ARCH-AUTOR16,ARCH-AUTOR17 | Actual sensor scope and trigger baseline/one occurrence; bounded evaluation, reject executable config and unknown readings |
| ED-A11 | ED07 | ARCH-ANOMR03,ARCH-ANOMR04,ARCH-ANOMR05,ARCH-ANOMR06,ARCH-ANOMR07,ARCH-ANOMR08 | Actual per-contribution mass/force and common COM torque, uniform/gradient and zero/outside cases; base counted once |
| ED-A12 | ED07 | ARCH-ANOMR09,ARCH-ANOMR10,ARCH-ANOMR11,ARCH-ANOMR13,ARCH-ANOMR14,ARCH-ANOMR16 | Coherent moving field samples, wake/exit and local up; explicit bounded external work provenance, no automatic electrical credit or duplicate load |
| ED-A13 | ED08 | ARCH-DMGR01,ARCH-DMGR02,ARCH-DMGR03,ARCH-DMGR04,ARCH-DMGR05 | Legal abstract character/machine capability and prohibited/occluded/stale case; actual supported query and semantic part mapping; activation once, miss distinct |
| ED-A14 | ED09 | ARCH-DMGR07,ARCH-DMGR08,ARCH-DMGR09,ARCH-DMGR10,ARCH-DMGR11,ARCH-DMGR12 | Distinct causal channels and typed units; resting support not repeated impact; condition single owner, protection only if actual granted |
| ED-A15 | ED09 | ARCH-DMGR13,ARCH-DMGR14,ARCH-STRUCTR15,ARCH-STRUCTR16,ARCH-STRUCTR17,ARCH-STRUCTR18 | Independent analytic tree/cyclic PH08 load oracles, residual/quality; missing observation unknown, cannot claim overload mechanic safe |
| ED-A16 | ED10 | ARCH-DMGR15,ARCH-DMGR16,ARCH-DMGR17,ARCH-STRUCTR09,ARCH-STRUCTR10 | Simultaneous failure set, alternate path vs last edge; actual P8 native continuity and explicit removed mass/energy, partial fault no publication |
| ED-A17 | ED10 | ARCH-DMGR18,ARCH-DMGR19,ARCH-DMGR20,ARCH-STRUCTR22 | Required cleanup incl seat/control/functional validity in same batch, bounded next-tick secondary queue; repair no refill or automatic reconnect |
| ED-A18 | ED11 | ARCH-MACHR11,ARCH-MACHR17,ARCH-MODER04,ARCH-BUILDR07,R-GDD02 | Ordinary player-built machine drives route, safe revoke, finite cost and real load break/improvement same session; no scripted success |
| ED-A19 | ED11/12 | ARCH-DMGR21,ARCH-DMGR22,ARCH-AUTOR19,ARCH-STATER04,ARCH-PCER04 | Scoped actual P11 facts, trusted restore incl charge/latch/cooldown/pending effects, fresh incarnation; unknown projection not fake hit or permission |
| ED-A20 | ED12 | ARCH-PRR11,ARCH-TESTR01,TS-NTR04,TS-PDR04 | Actual owner source closure, ordinary browser, headless/fault and small workload evidence; no W2, full G3 or shared pass |

A actual source/declaration graph, U/P pure ledger/graph/timing, I actual native and domain integration, F faults, E actual browser and usability, B measured small workload. PLAN and mock cannot certify actual effects. Evidence revision changes invalidate affected assertions. Final WP/individual mapping8.24/25/27/29.

## 11. Q12/M05 exit and M06 handoff

DoR actual Q04/Q11 and CP12 scoped results; exact used leaves and physical/work/load evidence. Exit actual CP01–12 + ED01–12, mandatory integrated route and real break/improve, valid electrical and signal causal chain, actual permitted abstract combat and local field/finite budget fixtures, actual safe input or nonadvancing stop, actual checkpoint/scoped facts, failure/cleanup and architecture evidence. All mandatory supported trial requirements actual pass; missing required owner/capability or independent user observation blocks relevant exit, no substitute manual break or free power. G3-thin/G5-small scoped qualification only; full G1–4 BLOCKED, G5/G6/G7/G8 NOT_RUN at planning time. No risk closed. Actual full mode/catalog and W2 remain later. Q13 follows actual Q12,Q06,Q09; Q14 additionally actual Q07/Q08. Handoff exact approved thin profile, world/definitions, command/held/result/event and scoped state leaves, committed evidence, limits, failure/neutral and revision contract; no extra Match authority or network concept in Game. Q12 negative holds dependent exits, independent authorized work continues; review bounded alternative per8.11/12. No scope deletion.

M05 planning8.18/19 complete, practical qualification NOT_RUN. Static 12 nodes/15 known edges no cycle; 20 assertions/93 source IDs checked. Actual artifact and numeric thresholds, verified work envelope, load observations/cycle calibration, exact combat profiles, field geometry, device/fixture availability and empirical user/performance evidence remain unresolved. No code, tests, service activation, config, lock, assets or Blind mutation.

## 12. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-EDQR01 | Prototype grant stub survives integration | Critical | Actual source, ledger and no-grant fixture |
| ROAD-EDQR02 | Physical graph implies power or signal link | Critical | Separate typed graph and current endpoints |
| ROAD-EDQR03 | Power/rate treated as interval energy | Critical | SI conversion with actual fixed dt |
| ROAD-EDQR04 | Source/storage/link reservation double counted | Critical | Independent aggregated capacity oracle |
| ROAD-EDQR05 | Routing heuristic mistaken for global optimum | High | Measure fairness/underuse and bounded search |
| ROAD-EDQR06 | Atomic partial grant creates action | Critical | Full-or-zero and actual eligibility |
| ROAD-EDQR07 | Charge/discharge loop or capacity change hides energy | Critical | Explicit owner destination and actual settlement |
| ROAD-EDQR08 | Repeated substep grant or target-speed work estimate | Critical | Total variation and remaining budget |
| ROAD-EDQR09 | Posthoc clipping conceals overspent work | Critical | Fault and block qualification |
| ROAD-EDQR10 | Loss and heat double counted | Critical | Single causal destination |
| ROAD-EDQR11 | Signal unknown interpreted as false or zero | Critical | Discriminated validity and scope |
| ROAD-EDQR12 | New latch creates same-tick unbudgeted action | Critical | Frozen inputs and P11 publication |
| ROAD-EDQR13 | Old latched value preserves revoked authority | Critical | Provenance and affected eligibility fence |
| ROAD-EDQR14 | Controller timer/memory resets on dropout | Critical | Exact continuation and no catchup |
| ROAD-EDQR15 | Environmental field duplicates base/payload force | Critical | Verified mass decomposition and supplemental force |
| ROAD-EDQR16 | Fictional field credited as free electricity | Critical | Explicit external provenance and separate conversion |
| ROAD-EDQR17 | Combat activation inferred from hit/visual cue | Critical | Actual causal activation and hit evidence |
| ROAD-EDQR18 | Contact/substeps duplicate damage | Critical | Episode and channel dedup |
| ROAD-EDQR19 | Missing internal load evidence declared safe | Critical | PH08 uncertainty and hold |
| ROAD-EDQR20 | Simultaneous breaks rebuild wrong intermediate partition | Critical | Final affected set and actual continuity |
| ROAD-EDQR21 | Failure cleanup deferred with dangling binding | Critical | Mandatory coherent P8 or fault |
| ROAD-EDQR22 | Repair refills battery or resurrects deleted edge | Critical | Exact cost/condition and explicit reconnect |
| ROAD-EDQR23 | Preliminary anomaly/combat fixture becomes final catalog | High | Scope-specific manifest and later content review |
| ROAD-EDQR24 | Successful passive route or small scene claims full Q12/W2 | Critical | Actual integrated route and separate W2/shared gate |
| ROAD-EDQR25 | Usability observation or fixture unavailable | High | Explicit blocked evidence, no simulated player results |

All open. Next **8.20 — Early Shared Vertical Slice**.
