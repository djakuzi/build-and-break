# Rivet Paradox — State Sync & Performance Feasibility Plan

## 8.15 — State Sync & Performance Feasibility Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main c59e38792961ac9cb072af63ad4ae58762b30163.  
**Status:** planning only; G5 NOT_RUN, G3/G1/G2/G4 remain BLOCKED.  
**Sources:** [05-tech-stack/21-performance-and-deployment.md](../05-tech-stack/21-performance-and-deployment.md), [06-architecture/27-participant-state-and-external-projections.md](../06-architecture/27-participant-state-and-external-projections.md), [07-networking/31-participant-state-and-full-snapshot.md](../07-networking/31-participant-state-and-full-snapshot.md), [07-networking/32-delta-snapshot-and-baselines.md](../07-networking/32-delta-snapshot-and-baselines.md), [07-networking/36-state-validation-and-resynchronization.md](../07-networking/36-state-validation-and-resynchronization.md), [07-networking/37-latency-and-network-adaptation.md](../07-networking/37-latency-and-network-adaptation.md), [07-networking/38-snapshot-interpolation-and-extrapolation.md](../07-networking/38-snapshot-interpolation-and-extrapolation.md), [07-networking/40-lag-compensation-and-host-advantage.md](../07-networking/40-lag-compensation-and-host-advantage.md), [07-networking/47-network-performance-and-infrastructure-budgets.md](../07-networking/47-network-performance-and-infrastructure-budgets.md), [07-networking/51-network-testing-architecture.md](../07-networking/51-network-testing-architecture.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [11-physics-and-structural-feasibility-plan](11-physics-and-structural-feasibility-plan.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [14-transport-and-infrastructure-feasibility-plan](14-transport-and-infrastructure-feasibility-plan.md).

## 1. Objective and dependencies

Q09 scoped state codec and atomic Limited apply (M02/M04) follows Q03 actual structural feasibility and Q05 exact semantic subset; Q15 integrated W1/W2 performance follows Q09,Q12,Q14 (M02/M06/M08). Preliminary headless/codec benchmarks need not wait for real remote or full production, but integrated G5 exit does. Q14 uses actual Q07/Q08 approved transport and shared local Q13; Q06 safety applies at all active control boundaries. This plan specifies experiments only; no source, dependencies, native/browser execution, provider activation, benchmark or device procurement at Stage8. Full22 MVP-S,14 AC and both shared modes retained. Alternative generic live patch or prediction/rollback (reject); always Delta or truncate scope (reject); Full-first correctness, actual size measurements and separately qualified conditional Delta (accept). No new protocol IDs (72), no Game transport API or solver migration.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-SPQ01 | Scoped Q09 before integrated Q15 |
| ROAD-SPQ02 | Full-first correctness |
| ROAD-SPQ03 | Independent per-recipient fact oracle |
| ROAD-SPQ04 | Publication identity and ownership |
| ROAD-SPQ05 | Atomic Limited replacement |
| ROAD-SPQ06 | Exact applied evidence |
| ROAD-SPQ07 | Fault versus recoverable resync |
| ROAD-SPQ08 | Conditional anchored Delta |
| ROAD-SPQ09 | Bounded baseline retention |
| ROAD-SPQ10 | Exact serialized byte accounting |
| ROAD-SPQ11 | W0–W3 authored fixture matrix |
| ROAD-SPQ12 | Pressure adaptation and input safety |
| ROAD-SPQ13 | Read-only interpolation |
| ROAD-SPQ14 | Reference hardware and actual measurement |
| ROAD-SPQ15 | Paired fairness without rule changes |
| ROAD-SPQ16 | Controlled optimization and gate handoff |

## 3. Qualification packages

Local planning IDs SS01–SS12, not final WP IDs. 12 nodes, 16 unconditional internal hard edges; SS07 is conditional and is additionally a hard predecessor of SS10/SS12 only when Delta is the enabled profile. Conditional edges SS07→SS10 and SS07→SS12 are acyclic. SS12 is final dossier, not a Q09 prerequisite; Q09 exit at SS01–SS05 independently of Q15. SS06/09 preliminary experiments can run on partial qualified seams; actual complete W1/W2 evidence cannot be inferred. SS10 has external hard requirements Q12,Q14 for integrated exit. No dependency cycle with M04/Q10.

| ID | Checkpoint | Internal prerequisites | Owner | Required output |
| --- | --- | --- | --- | --- |
| SS01 | Q09 | — | Game State / Definitions | Exact scoped fixture manifest and independent fact oracle |
| SS02 | Q09 | SS01 | Game Projection | Actual P11 per-recipient projection, immutable ownership and revocation tests |
| SS03 | Q09 | SS02 | Match Codec / Verification | Strict Full codec, identity, scope and exact UTF-8 size fixtures |
| SS04 | Q09 | SS03 | Game Limited / Match | Actual independent Limited candidate apply and faults, 704 evidence |
| SS05 | Q09 | SS04 | Match Sync / Control | Resync classification, bounded full repair and safe input fence |
| SS06 | Q15 prep | SS04 | Performance / Game / Art | W0–W3 authored workload and headless/codec baseline measurements |
| SS07 | Q15 conditional | SS03,SS04,SS05 | Match Sync | Exact-base Delta, pin/ACK and expiry qualification if needed/enabled |
| SS08 | Q15 prep | SS05,SS06 | Presentation / Match | Cadence adaptation, freshness and visual continuity |
| SS09 | Q15 prep | SS06,SS08 | Performance / Client | Actual browser CPU/GPU/memory, local shared and burst benchmarks |
| SS10 | Q15 | SS09 | Core Transport / Match / Verification | Actual remote W1/W2 on Q14 route, byte/cadence/HOL and full refresh qualification |
| SS11 | Q15 | SS10 | Verification / Modes | Paired role fairness and actual lifecycle/soak dossier |
| SS12 | Q09/Q15 | SS05,SS11 | Architecture / all owners | Scoped qualification decisions and production handoff |

## 4. Full-first state contract

Full Game derives exact per-recipient Participant State from actual coherent tick0/P11/idle boundary, by owner policy, not rendering visibility, byte budget or requested hidden data. Same boundary when comparing same-tick recipient scope; independent copies, no mutable ECS/Physics/renderer ref, native checkpoint, full pending FIFO, global allocator or network metadata. Known zero/false/empty, permitted unavailable and undisclosed omission are distinct. Required reference closure and owner completeness proof, no hidden placeholder or inferred full-world facts. Independent authored oracle lists permitted record/field/edge facts for each recipient; compare same scope only. Capture immutable and recheck actual generation/scope before async offer; discard stale unsent if authorization narrowed or unknown. No postcommit rollback on publication fault.

Match wraps approved DTO with exact publication identity: random canonical16B stateRef, positive safe publicationOrdinal per recipient/run/epoch, publicationEpoch, completedTick, current/unavailable actionContextRef; ordinal gaps allowed, wire seq distinct. Same tick newer ordinal valid, exact duplicate no reapply, conflicting identity/content faults. No ordinal reset on rebind, only authorized new epoch per source; initialStateRef alias exact. DTO tick equals metadata; schema/config/catalog compatible, current authorized participant. Scope and actual Game admission context separate. 701 initial,702 Full,704 actual applied evidence; exact leaves must qualify Q05. Full-only profile no pin directive; Delta-enabled profile uses designated reset/retention. Full capture/read not trusted complete continuation; actual history and restore separate8.11/16.

### Atomic Limited candidate

Decode bounded actual frame, verify current route/context and exact closed DTO, reference closure, finite values and allowed owner leaves; independently allocate candidate for same scope, derive only supported facts/technical resources, validate then guarded swap at safe ready/paused idle. Full instance rejects Limited apply; Limited cannot create full checkpoint. No generic ECS patch, spawn cost, implied destruction or refund on visibility revoke. Every successful full available-state replacement renews local incarnation; old views/refs/subscriptions and unsent target-dependent actions invalidated. Pending external ledger preserved; no cached key or automatic input. On expected reject or isolated failure old coherent state retained only if verified; uncertain partial mutation faults, no false valid read. 704 only actual successful apply (and actual retention if designated); readiness and P11 result distinct. If consumer fails after swap do not reapply or pretend ready. Exact scoped state after apply checked independently; two recipients need not have same world facts. Actual Full/limited same rules and insufficient-data rejection, no speculative client mutation.

## 5. Conditional Delta qualification

Only immutable negotiated approved profile; Full-first actual pass required. 703 active R only. Scope before diff. Per recipient exact acknowledged retained full anchor A; base tuple and baselineGeneration/recipient/run/binding/schema exact; never last sent, current mutable Limited state or another recipient's base. Closed keyed section remove/upsert, singleton replace, no array-index or generic patch; whole record replacement removes revoked omitted fields. Dependency closure and topology/pose together. No remove of hidden IDs unless explicitly authorized; if not, complete Full replacement. Reconstruct independent candidate, normalize and SHA256 domain-separated JCS of complete target publication per7.32, compare independent Full oracle. Digest mismatch detects discrepancy, not authentication or proof honest host. Actual apply same existing Limited API, no Game delta method.

Rotation: A active, at most one designated B; sender keeps A until exact valid704 appliedAndRetained B and sender has retained B. Receiver keeps A/B until first valid B-based target actually applies, then retires A. Ordinary latest applied C independent of pins; never promote on appliedOnly. No third retained pin; next candidate only after safe promotion. Already accepted A frames precede B-based frames on proven ordered lane; unsent old-dependent work discarded/regenerated. Lost/late ACK keeps A only to deadline, then bounded current full reset; no unbounded wait/retry or fallback profile negotiation. Reset initial/recovery/resync uses next generation per binding, actual exact reset apply/pin before deltas.

| Retention control | Candidate from7.32 |
| --- | --- |
| Pins | <=2 per recipient per endpoint role, active+proposed |
| Charge per normalized retained document | <=4MiB |
| Aggregate retained Delta charge | <=8MiB per app across roles incl host local sender/receiver |
| Baseline expiry | 5s local age |
| Proposal ACK timeout | 2s from first accepted offer |
| Proposal cadence | <=2Hz per recipient (500ms min), bounded required reset separate |
| Ordinary appliedOnly ACK | <=2Hz latest; mandatory pin ACK not coalesced |
| 703 /704 | <=8192B / <=2048B incl header |

Separate current applied document, source/reassembly, decode/encode/JCS/digest/copies, old/new Limited, visual/history and native custody. Actual measured peaks not inferred from logical sums. Test equal/sparse/dense changes, split/merge, scope shrink/expand, wrong generation, expired pin, reordered/lost ACK, digest/closure failure and actual exact full equality; ensure no canonical mutation from reconstruction fail. SS07 optional if Full-only meets all requirements; mandatory before Delta profile enabled. If Full or Delta cannot fit required facts at minimum supported cadence, block affected profile; no ordinary bulk workaround, no hidden scope/precision cut.

## 6. Resynchronization, age and presentation

7.36 precedence: malformed exact-next current frame, seq gap, wrong authority/epoch/source/compatibility or conflicting ref faults route/run; old generation dropped without current seq mutation; valid structurally ordered stale no-op distinct. Recoverable current ordered missing/expired base or eligible reconstruction failure with old integrity proven -> one bounded full repair. Semantically invalid Full not repeated; unknown apply integrity fault. Fence affected context and input, best effort503 not proof, Q06 stops runner if actual neutral/revoked safety unavailable. Old coherent authorized view stale/noninteractive only; if scope/integrity unknown unavailable. No hidden tick or replay.

One outstanding resync/recipient/run/binding; 705 exact scope-safe reason and ref, no arbitrary historical request. Total120s includes detection/preoffer and clipped parent, first response within5s, at most2 accepted same-ref offers (one retry after2s only before response and ordered continuity proven), <=2 new incidents per recipient rolling60s, third escalates; no deadline extension. Current response702 or purpose-bound transfer, actual704 required, no automatic second reset. Preserve discrete/event high-water. Resource caps entity2048/relations4096/aggregate records8192 per approved document,4MiB normalized charge; no partial shards. These caps not final construction limits.

Ordinary opportunities10/8/5Hz (100/125/200ms), reanchor from actual opportunity, no catchup. Pressure pause optional bulk first; lower one tier on entry, again after persistent>=1s, floor5. Clear pressure only actual low <=64KiB and64 entries/no mandatory stall continuous500ms; up one tier after5s healthy, gray zone hold/reset healthy. No fake delivery cadence or changes to60Hz Game. State-age timer from most recent actual coherent apply: >=500ms degrade/stale, >=1000ms fence affected target-dependent input; lifecycle gates separate. Record both receipt and apply times; 7.47 candidate W2 p95 applied-state age since local receipt <=300ms sampled at render, separate age since actual apply and true calibrated event age. No stale key replay after fresh state; scope/consumer readiness and eligible new context/lease required.

Presentation interpolation only compatible applied authorized poses, linear/SLERP, latest fallback; no canonical Game writes or prediction, baseline extrapolation disabled. <=8 visual frames, <=1000ms local retention, aggregate logical4MiB per app, separate from Delta/history. Same tick new ordinal replace sample; no divide zero; only explicit continuity and <=250ms logical gap (15 ticks). Topology split/merge, discontinuity/revocation/rebase clears affected pair or buffer; immediately purge revoked facts across retained samples, no invented missing geometry. Latest authorized discrete/danger cues per7.38. Nominal period median latest5 valid positive distinct-tick apply intervals (100–200ms, initial100ms), variation EWMA alpha1/4, target lag clamp(P+2V,100,300)ms, adjust <=50ms per500ms evaluation candidate, no rewind. Measure actual visual age, do not impose artificial host delay.

## 7. W0–W3 workload matrix

| Profile | User components | Dynamic bodies | Active joints | Role |
| --- | ---: | ---: | ---: | --- |
| W0 | No user assembly | Measure | Measure | Baseline environment/overhead |
| W1 | 100 | 25 | 12 | Low required candidate |
| W2 | 300 | 75 | 40 | Target/High required candidate |
| W3 | 600 | 150 | 80 | Exploratory stress only |

Actual authored fixture manifest: definitions/config, stable IDs, actual group/part/collider counts, active/sleep, contacts, rigid/functional graph edges/cycles, joint/motor/energy/signal state, environment/anomaly, two participants and scoped record counts (visible versus total), shader/material/draw calls and asset sizes. Include W0 empty, W1/W2 sparse (mostly sleeping), dense motion, topology split/merge and scope churn, powered machine, combat/anomaly once actual required content available; choose exact actions/seeds/counters and required coverage before run. Separate transient bursts and steady, startup/recovery and normal tick. No fabricated final scene catalog. Early simplified fixture labeled small/preliminary; W2 actual integrated required with both roles and real network. W3 failure investigation not a new game cap.

## 8. Byte and cadence feasibility

7.47 hypothetical binary64 pose7+velocity6 scalars per dynamic group =104B/group, not actual JSON or lower bound; exact UTF-8 encoded complete frame including12B header/context/metadata, all required owner fields, numbers and IDs measured. At W2 75*104=7800B leaves392B of8192 before other hypothetical fields; W3 15600B. Not measured or selected codec. Record actual min/p50/p95/p99/max and every oversized required frame, total per direction and per-opportunity size/cadence, mandatory control/events/ACK actual bytes, ordinary and bulk independently. Oversized required frame fails profile, not averaged away.

| Tier | Period | Advisory state budget at48KiB/s | Effective frame allowance |
| --- | --- | ---: | ---: |
| 10Hz | 100ms | 4915.2 B | 4915.2 B |
| 8Hz | 125ms | 6144 B | 6144 B |
| 5Hz | 200ms | 9830.4 B | 8192 B |

Advisory average share not hard per-unit cap; 8192 max actual frame and aggregate ordinary64KiB/s per direction, sender burst32KiB/32 units,96 units/s. At 5Hz full-sized8192B*5=40KiB/s, leaves24KiB/s nominal ordinary budget; actual other traffic/queue/age/receipt measured. 10Hz at full cap80KiB/s exceeds ordinary even before control. No byte cap as achieved throughput. Ingress128KiB/128 incl16KiB/16 reserve (7.47 explicit byte reserve), outbound256KiB/256 incl32KiB/32 reserve; no additive duplicate budgets. Receiver tokens192KiB/128, actual batching/HOL qualified8.14. Input lease250ms unchanged.

Large required Full startup/recovery/resync only, not routine snapshots. Remote cap2.5MiB, Local4MiB, source/reassembly4MiB, bulk32KiB/s/16 units/s, raw3072B/chunk, frame<=4096B. Preserve 7.47 conservative overhead526B/chunk, count ceil(content/3072), charge content+526*count (not 4096*count, which is a looser separate bound). Exact encoded charge and count plus10s margin: max(encoded/32768,count/16)+10<=min(120,remaining parent seconds), stricter purpose cap. 2.5MiB ->854 chunks,3070644B,93.709s+10s; 4MiB ->1366,4912820B,149.927s+10s reject. Parent180s startup/recovery with phase clip; actual prepare/decode/apply/ACK and readiness distinct. W2 required remote Full actual manifest offer→applied704 p95<=100s candidate for largest eligible document on qualified path. Actual throughput/byte overhead and time must be measured, not just arithmetic. Test exact equality and +1B, clipped deadline and unsafe interruption.

## 9. Hardware and measurement plan

Carry5.21 reference classes, not purchased or verified devices: Low4-core/8GB/Iris Xe-Vega; Target6-core/16GB/GTX1650-RX570 or M1; High8-core/16–32GB/RTX3060-RX6600. Record actual hardware/OS/browser/GPU/driver/resolution/DPR/preset, power/thermal/foreground, build/lock/profile/fixture, actual solver and native resources. No CI or emulator substitutes. High uses W2, W3 exploratory. Actual measurements with same authored scene across relevant preset; visual tuning cannot change Game rules, visibility, required cues or precision. Separate profiler overhead and uninstrumented confirmation.

| Metric | Low W1 | Target W2 |
| --- | ---: | ---: |
| Mean FPS candidate | >=29 | >=58 |
| Frame interval p95/p99 | <=37/67ms | <=20/34ms |
| Game tick p95/p99 | <=8/14ms | <=5/10ms |
| Physics subset p95 | <=5ms | <=3ms |
| GPU timing p95 if available | <=25ms | <=12ms |
| Draw calls / triangles p95 | <=150/200k | <=300/500k |
| Whole CPU-side live estimate | <=256MiB | <=512MiB |
| GPU allocation estimate | <=128MiB | <=256MiB |
| Attributable network CPU p95/frame | <=3ms | <=1.5ms |
| Network live/refresh peak | Measure | <=32/64MiB |
| Local immediate visible feedback p95 | <=100ms | <=50ms |
| Controlled viable setup p95 / success within deadline | <=15s / >=95% | same |
| Mandatory remote observed p95/p99 | Measure | <=150/250ms |
| Confirmed effect p95 | Measure | <=300ms |
| Required remote Full apply p95 | Measure | <=100s |
| Normal logical progression | >=99% foreground time | same |

High W2 draw calls/triangles450/800k and GPU384MiB candidate, other shared timing target same. Capture additional p95<=2ms and trusted restore p95<=100ms Target W2 separate from network apply. Whole frame, tick, physics, network subsets not additive; don't sum percentile values. Record actual JS/WASM/native/Three/decoded/current+candidate/old+new/staging/hash/baseline/SDK resource peaks; distinguish live estimate, high-water, process RSS and unknown. Logical caps not heap guarantee. Count stalls>50ms, actual tick debt/foreground advancement, failure/unknown and fault cleanup. 60Hz, max4 steps/runner pass and100ms debt baseline from source; no extra catchup or lowering Game tick for performance.

Protocol from7.51: three independent runs per required scenario,10s warmup+60s steady, fixed burst, p50/p95/p99/max per run and exact sample count. 30min soak,100 network lifecycle cycles, actual owned counts released or quarantined; no public provider load without authorization. 8.11 separate native-only exploratory protocol not substituted. Sample setup >=20 attempts per declared viable route profile, retain all attempts and success/unknown/failure denominator; prior8.14 three attempts are preliminary route probes, not setup SLO qualification. Candidate>=95% at20 attempts means >=19 within existing deadline, not global success. Small sample percentile caveat; predeclare quantile method (candidate nearest-rank), no averaging percentiles or cherry-pick. Use same-clock elapsed or calibrated instrumentation with error; no RTT/2 as exact one-way. No fake measured data.

## 10. Network performance and fairness matrix

Actual controlled W2 baseline RTT80ms jitter20ms loss0, paired hardware roles; other controlled profiles RTT30/80/150/250, jitter0/20/50, loss0/1/3/5 at named injection boundary, choose explicit required cases not full Cartesian. 8.14 lab HOL sweeps complementary, actual approved physical LAN/separate ISP plus conditional route coverage. >=100 scripted attempts per role/profile, compare actual confirmed outcomes and success/unknown denominators. Fairness RTT40/80/160/250 separate, same scenario/settings and paired device/role swap. Candidate review triggers confirmed effect p95<=300ms, role gap<=150ms, success gap<=10 percentage points; not guarantee identical latency or cheat resistance. No artificial Host delay, historical rewind/lag compensation, changed cooldown/cost/permissions or prediction. Measure actual source→P11→authorized observation correlation; state diff not proof. Report failure/unknown separate from successful latency samples with denominator; good p95 cannot excuse safety violation.

## 11. Assertion and evidence register

20 local assertions; 78 distinct original risk IDs checked against 8.4/8.5/8.8. NET-RESR01–08 here are 7.36 state-validation IDs, NOT historical 7.46 resource IDs (canonical NET-RSRCR...). Backlog retains both historical spellings; exact source document required, no ambiguous lookup. All PARTIAL / NOT_RUN or BLOCKED. Each source row keeps individual oracle and closure.

| Assertion | Package | Source risks | Action/oracle |
| --- | --- | --- | --- |
| SS-A01 | SS02 | ARCH-PROJR02,ARCH-PROJR03,NET-SYNCR02,NET-SYNCR04 | Two differently authorized recipient scopes from one coherent P11; independent field/edge allowlist; hidden/private fact absent before serialization |
| SS-A02 | SS02 | ARCH-PROJR04,NET-FULLR02,NET-FULLR03 | Known zero/false, unavailable and omitted categories remain distinct; no hidden placeholder or duplicated contradictory owner fact |
| SS-A03 | SS02/03 | ARCH-PROJR05,ARCH-STATER05,NET-FULLR04,NET-SYNCR05 | Capture then mutate/revoke during async encode; retained capture independent, stale unsent projection discarded; no mixed boundary |
| SS-A04 | SS03 | NET-SYNCR07,NET-SYNCR08,NET-FULLR06,NET-FULLR07,NET-FULLR08 | Same tick newer ordinal valid; duplicate exact ref no reapply, conflict faults; rebind ordinal preserved, initial alias exact |
| SS-A05 | SS03/04 | ARCH-STATER01,ARCH-PROJR06,NET-SYNCR01,NET-FULLR01 | Actual Full available-state codec/DTO no native checkpoint, allocator, network metadata; Full rejects Limited apply |
| SS-A06 | SS04 | ARCH-PROJR07,ARCH-PROJR08,NET-SYNCR03,NET-RESR08 | Apply scope shrink and topology replacement atomically; invalidate old contexts/refs, no fake destruction/refund, rejected candidate preserves known coherent old state or faults |
| SS-A07 | SS04 | NET-SYNCR06,ARCH-STATER03,R-GDD05 | Fault before/after swap and consumer callback; no false 704, actual committed result not replayed; actual consumer readiness separate |
| SS-A08 | SS05 | NET-RESR01,NET-RESR02,NET-RESR03,NET-RESR04,NET-RESR07 | Malformed exact-next/wrong source/epoch/seq gap fault; recoverable current ordered missing base only bounded full; invalid full no retry loop (7.36 IDs) |
| SS-A09 | SS07 | NET-DELTAR01,NET-DELTAR02,NET-DELTAR03,NET-DELTAR04 | Each target reconstructed from exact acknowledged retained anchor; wrong scope/base/generation/index patch rejected; independent full oracle equality |
| SS-A10 | SS07 | NET-DELTAR05,NET-DELTAR06,NET-DELTAR07,NET-DELTAR08 | Replace records, remove dependency closure, digest mismatch/unauthorized removed IDs fail; digest not authority proof |
| SS-A11 | SS07 | NET-PERFR03,NET-PERFR14,NET-PERFR15 | Lost/late ACK, rotation and expiry, dense churn; <=2 pins/role and aggregate8MiB charge, actual separate copies and no third pin |
| SS-A12 | SS06/10 | NET-PERFR02,NET-PERFR04,NET-PERFR05,TS-PDR04 | Measure actual UTF-8 complete Full/Delta bytes incl metadata/header at10/8/5Hz, required facts untouched; overflow explicit hold |
| SS-A13 | SS10 | NET-PERFR08,NET-PERFR09,NET-PERFR10 | Exact actual encoded transfer and clipped parent preflight; >2.5MiB remote reject; time to actual704, not bytes verified |
| SS-A14 | SS08 | NET-PERFR06,NET-PERFR07,NET-PERFR11,NET-PERFR17 | Pressure tiers and bulk/HOL, exact ordered ingress; safety lease/tick unchanged, mandatory stall escalates |
| SS-A15 | SS08 | R-GDD03,ARCH-PROJR08,NET-PERFR04 | Same tick new ordinal, split/revoke and long visual gap; no interpolation across topology/scope change, no canonical writes/prediction |
| SS-A16 | SS06/09 | TS-PDR01,TS-PDR02,TS-PDR03,R-GDD02,AD-R02,AD-R03 | Actual W1/W2 content and reference hardware, frame/tick/physics/GPU and quality metrics; no structural rule or cue removal |
| SS-A17 | SS09 | TS-PDR05,TS-PDR06,TS-PDR07,NET-PERFR12,NET-PERFR13 | Profile main-thread and actual old/new candidate/restore peaks; CPU subset not additive; context loss and cleanup measured |
| SS-A18 | SS10/11 | NET-PERFR16,NET-PERFR24,NET-PERFR28 | All setup/transfer/soak attempts including failure/unknown; actual native release or quarantine, no fabricated percentile |
| SS-A19 | SS11 | NET-LAGR01,NET-LAGR03,NET-LAGR04,NET-PERFR23,NET-PERFR29 | Paired hardware/role swap and >=100 attempts per role/profile; actual P11 effect evidence, no rewind/host delay or fake one-way clock |
| SS-A20 | SS12 | NET-PERFR01,NET-PERFR25,NET-PERFR26,NET-PERFR27 | Separate W3 exploratory and conditional Delta profile, versioned optimization and rerun; no unapproved precision/codec or inferred W2 pass |

Evidence A actual source/graph, U/P pure validation/clock/codec, I actual owner/Limited integration, F faults, E actual browser, B measurements, N physical approved routes. Exact fixture revision, commit/lock/schema/profile/owner/oracle, device/clock/injection, expected and actual bytes/counts/times/observations, status and evidence ref, sample/unknown/failure count; no secret/raw state dump. Change artifact/definition/scope/codec/fixture/device invalidates relevant evidence. Final WP and individual risk mapping8.24/25/27/29.

## 12. Stop/go and next block handoff

Q09 exit SS01–05 actual closed supported leaves, authorized immutable projection, strict Full codec, actual independent Limited apply and failure/scope/safety cases; no integrated G5 pass. Q15 exit required actual W1/W2 on reference hardware and supported physical profile, SS06/08/09/10/11, SS07 mandatory if Delta enabled, actual byte/CPU/heap/native/HOL/latency/refresh/safety evidence, reviewed fairness outcomes. W3 report exploratory. If Full correct but capacity fails, measure lossless scoped representation and implementation optimization, conditional exact-base Delta; if still fails review contract/transport/profile explicitly. No silent required scope loss, new construction cap, compression/precision change, prediction or bulk ordinary workaround. Failure blocks Q17/Q18 dependent exit while independent qualified work proceeds. G5 NOT_RUN, all risks open; no implementation or empirical proof.

Feasibility Planning block 8.10–8.15 complete as design documents only; practical M02/M03 experiments still pending. 8.16 Game Foundation & Headless Slice uses Q01/Q03/Q05/Q06/Q09 scoped evidence, explicit Engine/Game boundaries, P11 and controlled state. Production milestones remain plan-only during Stage8. 8.17 client foundation,8.18/19 local slice,8.20 early shared,8.21 Solo/Blueprint,8.22 Multiplayer/Arena,8.23 content/polish. No changes to previous documents, source/config/lock/registry, Blind, provider. Actual exact JSON size, native peak, reference devices, approved profile, supported leaves/actual safe input and final fixtures unresolved. Static 12 nodes/16 unconditional edges (+2 conditional), all acyclic; 20 assertions/78 distinct risk IDs verified against source backlog, not complete per-risk mapping.

## 13. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-SPQR01 | Scoped projection includes hidden field or relation | Critical | Independent scope oracle before serialization |
| ROAD-SPQR02 | Full DTO used as trusted native checkpoint | Critical | Distinct public capabilities and strict negative fixture |
| ROAD-SPQR03 | Mixed P11 or revoked async capture published | Critical | Immutable boundary capture and generation/scope recheck |
| ROAD-SPQR04 | Same tick publication mistaken for duplicate | Critical | Exact stateRef/ordinal/epoch identity |
| ROAD-SPQR05 | Candidate apply partially mutates Limited state | Critical | Guarded swap, fault injection and fail closed |
| ROAD-SPQR06 | 704 sent before actual apply/pin | Critical | Exact applied evidence and independent consumer readiness |
| ROAD-SPQR07 | Malformed current frame treated as recoverable gap | Critical | 7.36 route fault vs bounded valid repair |
| ROAD-SPQR08 | Delta built from last sent or cross-recipient base | Critical | Exact retained ACK and identity |
| ROAD-SPQR09 | Delta retains revoked fields or hidden remove IDs | Critical | Replace and validate complete scoped closure |
| ROAD-SPQR10 | Pin rotation creates unbounded decoded/native copies | Critical | Aggregate logical and actual custody metrics |
| ROAD-SPQR11 | Digest mistaken for proof of honest world | High | Digest scope documented, no trust inflation |
| ROAD-SPQR12 | Hypothetical binary64 size presented as JSON result | Critical | Measure actual normalized encoded bytes |
| ROAD-SPQR13 | W2 required ordinary Full exceeds cap | Critical | Full correctness first then qualified Delta/explicit optimization |
| ROAD-SPQR14 | Dense motion also defeats Delta | Critical | Independent worst required fixture and stop/go |
| ROAD-SPQR15 | Required full transfer impossible under parent deadline | Critical | Exact preflight and actual704 measurement |
| ROAD-SPQR16 | Cadence reduction masks stale target-dependent input | Critical | 500/1000ms age fence and Q06 safety |
| ROAD-SPQR17 | Interpolation creates invented canonical state | Critical | Visual only, discontinuity and revoke purge |
| ROAD-SPQR18 | Synthetic hardware or W0 pass substitutes W2 | Critical | Actual device/content profile evidence |
| ROAD-SPQR19 | Subset CPU budget added to whole frame budget | High | Inclusive attribution and separate percentiles |
| ROAD-SPQR20 | Logical memory caps hide native/old-new peak | Critical | Measured live and refresh peaks, unknown explicit |
| ROAD-SPQR21 | Failure omitted from latency/setup denominator | Critical | Record all attempts and separate outcome |
| ROAD-SPQR22 | Host advantage hidden by unequal devices or clocks | Critical | Paired swap and calibrated/same-clock timings |
| ROAD-SPQR23 | W3 failure or optimization silently changes gameplay | Critical | No scope cap, precision change or disabled rule without review |
| ROAD-SPQR24 | Full/Delta or Q09 pass treated as integrated G5 | Critical | Separate controlled and actual remote gates |

All open. Next **8.16 — Game Foundation & Headless Slice**.
