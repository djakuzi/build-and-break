# Rivet Paradox — Latency & Network Adaptation

## 7.37 — Latency & Network Adaptation

**Date:** 2026-12-07  
**Status:** candidate adaptive publication and metric policy; actual latency, W2 feasibility, transport and input safety evidence open.  
**Baseline:** djakuzi/build-and-break main fcf239743fa604cd5109f8fc70db6f62bb127968.  
**Plan:** [Networking plan](00-networking-plan.md), [Requirements](01-networking-requirements.md), [Delivery](12-transport-delivery-and-backpressure.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Time](25-network-time-architecture.md), [Clock](26-clock-synchronization.md), [Scheduling](28-command-scheduling-and-ordering.md), [Input recovery](29-command-results-and-input-recovery.md), [State](30-state-synchronization-architecture.md), [Delta](32-delta-snapshot-and-baselines.md), [Resync](36-state-validation-and-resynchronization.md).

## 1. Evidence and scope

Reviewed actual RP 7.1/12/20/24/25/26/29/30/32/36 and [5.21 Performance](../05-tech-stack/21-performance-and-deployment.md). 7.26 defines gross/adjusted application RTT, eight-sample/10s clock estimator and EWMA variation; 7.24 defines high128KiB/128, low64KiB/64 and500ms hysteresis, ordinary64KiB/s and separate bulk32KiB/s. 7.29 holds active lease250ms and freshness100ms, not network QoS parameters; 7.30 starts with10Hz ordinary opportunity. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only at a82b73ed1be0b34e2282e6b9719ec0ddbba34796 separates simulation/network/render, proposes20–30Hz snapshots and adaptive host rate, leaves exact algorithm open. RP uses lower candidate tiers and existing pressure evidence, no Bluetooth or new quality-report contract. Project-specific design; no external technology claim beyond existing reviewed contracts, no actual runtime tests.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-LAT01 | Policy | Adapt optional publication, not the simulation |
| NET-LAT02 | Metric ownership | Use existing clocks and measurements, no new telemetry protocol |
| NET-LAT03 | RTT and variability | Preserve exact NET-CLOCK estimator and semantics |
| NET-LAT04 | Loss and delay | Distinguish observable missing progress from packet loss |
| NET-LAT05 | Freshness and latency | Use local elapsed observations and bounded clock estimate |
| NET-LAT06 | Health axes | Independent network estimate, backlog, state freshness and owner lifecycle |
| NET-LAT07 | Controller | Authority per-recipient tier, finite and conservative |
| NET-LAT08 | Pressure triggers | Use exact existing high/low watermark plus local stall evidence |
| NET-LAT09 | Hysteresis | Downshift on pressure, recover slowly from positive low evidence |
| NET-LAT10 | Budget adaptation | Bound actual encoded rate and avoid futile capture loops |
| NET-LAT11 | Queue policy | Prioritize mandatory eligible work and never preempt accepted bytes |
| NET-LAT12 | Input safety | No adaptation of lease or command semantics |
| NET-LAT13 | Receiver freshness | Local stale read thresholds separate from RTT and resync |
| NET-LAT14 | Baseline and events | Cadence independent of pin/mandatory lifecycle deadlines |
| NET-LAT15 | Local feedback and fairness | Immediate truthful pending feedback, no canonical speculation |
| NET-LAT16 | Verification | Static controller fixtures and actual evidence gates |

## 3. Decisions

### 7.37.1. Policy (NET-LAT01)

**Принято:** Select per-recipient discrete publication tiers and bounded pressure response over static cadence only, continuous bitrate PID, packet-loss guesses, adaptive simulation rate and arbitrary lossy quantization. Authority 60Hz fixed-step and current substeps unchanged; optional state opportunities adapt independently, mandatory results/control/neutralization remain subject to existing budgets and deadlines. No lockstep, no scope truncation, no physics/gameplay quality degradation. Host-local same semantics but separate local resource signals, Solo no network adaptation.

### 7.37.2. Metric ownership (NET-LAT02)

**Принято:** Player Match measures app probe round trip using 401/402 and existing 403 mapping, actual local receive/apply times and sample age; Host Match measures own per-recipient publication offer, queue/ticket, StateObserved and baseline timing, rate/CPU/resource pressure. Core exposes only approved neutral optional ICE RTT and adapter evidence, source/age/unknown; no SDK objects or native buffer guesses. No extra QualityReport or peer-controlled rate contract; no assumption Host knows Player's measured RTT. Player's local UI/visual adaptation does not set Authority rate. 72 preliminary messages unchanged.

### 7.37.3. RTT and variability (NET-LAT03)

**Принято:** Gross application RTT G=t4-t1, adjusted D=G-(t3-t2) only valid samples per7.26, reported processing may be untrusted. Keep latest8 valid within10s, min3 for offset; gross EWMA alpha1/8, variation EWMA abs successive gross RTT difference alpha1/4; do not call variation RFC3550 jitter or network-only latency. ICE selected candidate pair RTT separately sourced and normalized seconds→ms; SDK ping separately optional, not substitutes. Unknown/stale distinct zero. No one-way RTT/2 claim; no remote clock authority or time adjustment.

### 7.37.4. Loss and delay (NET-LAT04)

**Принято:** Count probe deadlines, accepted ticket settlements, state apply interarrival, exact observed publication receipts, baseline expiry, resync and route continuity faults separately with denominator/window. Probe timeout ratio is probe nonresponse, publication ordinal gaps may be valid supersession, reliable SCTP may hide loss via retries, wire seq gap is continuity fault not an estimate. No inferred packet loss percentage from these. Optional verified native metric only if public supported counters with known semantics and interval; do not compute from RTP counters for data-only path. No new getStats polling assumption or network probe flood.

### 7.37.5. Freshness and latency (NET-LAT05)

**Принято:** Record Host capture→first accepted offer age, queue wait, local ticket settlement age, exact accepted offer→704 arrival round-trip observation (includes remote apply and ACK cadence), Player validated receive→apply and apply→visible read timing, local latest successful apply age and committed tick progress. Exact observed ACK not proof all earlier applied; distinguish required retained vs coalesced appliedOnly. With usable 7.26 clock mapping in same continuity/epoch and pacing segment, optional mapped tick age estimate only with uncertainty and actual authority mapping bounds; unknown if insufficient, no subtracting raw timestamps or claim one-way delay. Local render freshness and input feedback not actual Game result.

### 7.37.6. Health axes (NET-LAT06)

**Принято:** Keep acquiring/known/degraded/unknown metric evidence, pressure state, state read freshness and actual connection/session/run state separate. Candidate Player display quality: usable gross RTT EWMA <=120ms and variation<=30ms normal; >120ms or >30ms degraded; >250ms or >60ms poor; require >=3 recent valid gross samples from current segment and age<=10s, threshold for display not hard admission/fault. Probe nonresponse displayed separately; two consecutive actual deadline misses mark measurement degraded/unknown, not disconnected. No hard RTT cutoff for safe idle route and no pretending high RTT means pressure. Reset quality on 7.26 continuity changes.

### 7.37.7. Controller (NET-LAT07)

**Принято:** Candidate tiers normal10Hz (100ms), constrained8Hz (125ms), pressured5Hz (200ms) for ordinary full/delta opportunities only. Default10Hz at active gate; no increase above10Hz without reviewed 7.47 profile. Host-local same default, may lower for actual local queue/CPU cost but not fake remote wire pressure. Each new eligible capture uses latest coherent scoped boundary; timer from last actual opportunity, on tier change reanchor next opportunity >=last opportunity+new period, no catch-up burst or per-tick publish. If delayed by scheduler, one opportunity and reanchor actual now. No guarantee delivered/applied cadence. Initial/recovery mandatory full and pin transitions separate; no routine large bulk.

### 7.37.8. Pressure triggers (NET-LAT08)

**Принято:** Preserve NET-QUE thresholds pending >=128KiB OR >=128 entries, capacity rejection, or actual mandatory age threshold; pause optional bulk immediately on pressure, do not wait for sampling window. Sample actual owner snapshot at most every250ms in normal pump plus actual event-triggered mandatory checks, no independent timer mutating Game. Shared aggregate pressure affects all contributing publication owners; route-specific pressure affects that recipient. Queue age optional state P3 200ms expiry/supersession unchanged; mandatory P0/P1 250ms escalation not drop. Unknown native buffer separate, cannot treat as free capacity. Actual mandatory blocked beyond policy interrupts/faults irrespective of tier.

### 7.37.9. Hysteresis (NET-LAT09)

**Принято:** On first observed pressure episode immediately lower one tier (10→8→5); if pressure remains at least1s after last downshift lower another tier, floor5. No repeated downshift from same sample, no more than one per1s except initial transition; stop optional bulk first. Pressure exit only both <=64KiB and <=64 entries and no unresolved mandatory stall for continuous500ms per7.24; positive actual low/resource evidence, not absence of metrics. While pressure cleared, after5s continuous healthy evidence and no rate-limited publication starvation or mandatory fault raise one tier, reset healthy window; another5s for next. On intermediate gray zone hold tier, reset healthy window, do not oscillate. New interruption/rebind resets controller only after authorized activation, no old token/debt catchup. Numeric candidates, measured tuning7.47.

### 7.37.10. Budget adaptation (NET-LAT10)

**Принято:** Ordinary per remote direction existing65536B/s refill196608B cap, bulk32768B/s refill4096B cap; charge exact frame on accepted offer, no refund uncertain accepted. Critical reserve inside total, no bypass or borrowing. Track per-recipient actual state bytes accepted and nonstate mandatory/control bytes plus eligible opportunities/deferrals in rolling2s local bounded aggregates (8 buckets250ms). Candidate state-only advisory share48KiB/s not hard guaranteed capacity; if actual encoded state demand at current tier or repeated token deferrals (>=2 eligible opportunities in rolling2s) exceeds sustainable residual, lower one tier under same1s guard even without queue high; reset healthy raise window. Use observed actual encoded sizes only, do not project throughput from ping; if no size sample unknown and bounded attempts. At5Hz still cannot fit unit/steady budget or freshness, explicit state feasibility fault/recovery7.36/41/47, never loop oversized encode or periodic bulk. Preserve actual token buckets and exact mandatory scheduling.

### 7.37.11. Queue policy (NET-LAT11)

**Принято:** At pressure pause new optional bulk chunk generation, keep actual mandatory initial/recovery transfer under owner deadlines or fail explicitly. Coalesce only independent unsent latest Full or regenerated exact-base Delta, and approved causal complete continuous levels per7.24/28; no drop of discrete command, required semantic event, neutralization, pin receipt or committed result. No recalling accepted seq or retry unknown delivery; single ordered native/logical lane may block critical messages behind accepted traffic. 7.47 measure p95/p99 critical latency under concurrent state/bulk and loss; if inadequate evaluate reserve raw multi-lane adapter with explicit ordered semantic guarantees, not pretend priority eliminates HOL.

### 7.37.12. Input safety (NET-LAT12)

**Принято:** Preserve candidate max30Hz held opportunity, active complete refresh nominal50ms, authority sample freshness<100ms, lease250ms from actual validated receipt; ordinary discrete expiry250ms local and neutralization reserve unchanged. Do not slow refresh along with snapshots, extend deadlines based on RTT, claim heartbeat renews, or automatically add Input Delay. Under severe pressure stop generating nonessential eligible work first, required release/admission safety per7.28/29. If active lease expires and safe proof absent, interrupt before unsafe next tick. High latency alone no permission to change Game rules. 7.40 fairness separate.

### 7.37.13. Receiver freshness (NET-LAT13)

**Принято:** Candidate age from most recent actual coherent apply at Player monotonic clock. Active ordinary path: age>=500ms marks state degraded/stale display indicator; age>=1000ms fences target-dependent gameplay input and affected read capability, old authorized coherent display noninteractive, if scope/integrity unknown unavailable. No extrapolation past approved visual limit7.38. These thresholds include scheduling/apply and not network-only delay; mandatory startup/recovery/paused states use lifecycle-specific gates not ordinary age alarm. No new publish of fabricated tick; ordinary state opportunity includes latest coherent eligible state even if unchanged gameplay, no assumption missing publication means unchanged. Silence alone not missing base; escalate via current failure owner if no progress, one bounded resync only when actual recoverable discrepancy exists under7.36. Clear freshness alarm after actual fresh coherent apply and consumer readiness, new eligible input context/lease if fenced, no cached press.

### 7.37.14. Baseline and events (NET-LAT14)

**Принято:** Keep 7.32 baseline max age5s, proposal ACK deadline2s, proposal max2Hz and ordinary appliedOnly up to2Hz; required appliedAndRetained immediate eligible, not coalesced. No automatic TTL increase for slower tier/high RTT; missing/expired base current bounded full reset, no guessed last-sent. 7.35 optional cosmetic cue expiry200ms, critical250ms escalation, own command/status and RunEnded evidence independent of cadence. If slower tier makes pin rotation or current Full budget infeasible, explicit gate7.47, no alternate incompatible profile at runtime.

### 7.37.15. Local feedback and fairness (NET-LAT15)

**Принято:** Player may show local intent registered/pending and compatible visual feedback with actual state age; never show applied result because local enqueue or prediction. Host-local latency may be lower, same command admission and Game rules, no artificial delay chosen in7.28; no claim equal latency. Player adapts presentation buffers only under7.38; prediction remains disabled baseline until sufficiency proof7.39. Quality indicator must separate transport interrupted, sync stale and high measured RTT; no fake ping zero or invented packet loss. No automatic network fallback to Solo.

### 7.37.16. Verification (NET-LAT16)

**Принято:** Measure actual remote and local W1–W3, sparse/dense motion, burst topology, queue pressure and recovery, real rate/RTT variability and loss-injected conditions with source labels, actual capture/apply/visible/command p95/p99, critical HOL, lease expiry and missed cadence. Distinguish synthetic impairment from actual Internet/NAT tests and browser CPU stalls. Compare tiers10/8/5 and full/delta compact candidates, require acceptable freshness and safety, actual bandwidth and CPU/memory7.47. No implementation, runtime tests, new dependencies or provider activation. Next7.38 Snapshot Interpolation & Extrapolation.

## 4. Measurement and evidence

| Metric | Actual owner/source | Meaning and limits |
| --- | --- | --- |
| gross app RTT | Player, t4-t1 | round trip including scheduling/processing |
| adjusted app RTT | Player, gross-(t3-t2) | estimate outside reported authority processing |
| gross RTT EWMA / variation | Player, alpha1/8 and alpha1/4 | absolute successive RTT difference smoothed; not packet jitter |
| ICE RTT / SDK ping | optional Core technical evidence | separate source/age, not offset substitute |
| probe nonresponse | Player, expired/attempted probes | not packet loss |
| queue bytes/entries, age, rejected offer | actual local owner | pressure, not estimated link capacity |
| capture→offer and local settlement | Host local clock | local scheduling/adapter evidence |
| accepted publication→704 | Host local clock | observed round trip incl apply and ACK policy, not pure RTT |
| receive→apply, apply→visible | Player local clock | local processing/display stages |
| current apply age | Player local clock | stale progress signal, not one-way delay |
| tick age | optional usable 7.26 mapping | estimate with uncertainty and current segment only |
| wire seq gap | protocol owner | continuity fault, not loss rate |
| state ordinal gaps | Match | allowed skipped publication, not packet loss |

Keep source, window, denominator, continuity and unknown evidence. No cross-device raw timestamp subtraction or RTT/2 as measured one-way latency. Existing 401/402/403 cadence and guards, no new messages, 72 preliminary registry. Host does not receive Player gross RTT automatically; local per-recipient adaptation uses actual owned evidence and optional Core metrics, Player uses own estimates for UI/presentation. No peer-driven arbitrary rate changes. Candidate Player display bands after3 recent valid gross samples: normal <=120ms RTT and <=30ms variation, poor >250ms or >60ms, otherwise degraded; unknown if evidence expired/insufficient. Two consecutive actual probe deadlines mark measurement degraded/unknown, not connection loss. These are UX bands only, no universal playability guarantee. 7.26 mapping reacquisition unchanged.

## 5. Publication controller

```mermaid
flowchart TD
 A[Actual queue and resource evidence] --> B{Pressure or repeated token starvation?}
 B -->|yes| P[Pause optional bulk and lower one tier]
 B -->|no| C{Positive low evidence and no unresolved mandatory stall?}
 C -->|no| H[Hold tier]
 C -->|yes| D[After 500ms low, clear pressure]
 D --> E[After 5s continuous healthy, raise one tier]
 P --> F[Next eligible coherent publication]
 H --> F
 E --> F
 F --> G[Actual encoded size and deadline checks]
 G --> I[Bounded offer or explicit defer / fault]
```
Tier normal10Hz, constrained8Hz, pressured5Hz. First pressure edge immediate lower, persistent >=1s another lower; subsequent downshift guard1s. Existing pressure high>=128KiB OR>=128 entries, rejected capacity, mandatory age; low<=64KiB AND<=64 entries with no unresolved stall for500ms. Actual mandatory failure escalates independently. Recovery after pressure cleared and5s continuous positive low/no starvation, raise one tier then reset healthy timer; gray zone hold/reset timer. Sample at most4Hz in existing pump and direct mandatory event checks. Local and remote separate route evidence; shared pressure affects contributing owners. No independent Game timer, no forced capture on every tick or missed-interval burst. Next opportunity from actual previous opportunity and current period. Pause optional bulk first, preserve required causal eligible work. Never override wire seq/lease/semantic rules.

Static illustrative controller fixture (input pressure already latched/cleared by 7.24; no actual queue, tokens or runtime):
| Local ms | Pressure | Low | Selected Hz |
| ---: | --- | --- | ---: |
| 0 | true | false | 8 |
| 250 | true | false | 8 |
| 1000 | true | false | 5 |
| 1500 | false | true | 5 |
| 6499 | false | true | 5 |
| 6500 | false | true | 8 |
| 8000 | false | false | 8 |
| 8500 | false | true | 8 |
| 13500 | false | true | 10 |
Nine static cases passed. Low at1500ms represents already cleared pressure with required low observation; no proof scheduling timer precision. Separate token starvation rule: >=2 eligible deferrals in rolling2s or demonstrated encoded demand beyond residual ordinary budget lowers one tier under1s guard and resets raise timer. Eight250ms aggregate buckets; do not allocate unbounded telemetry. No estimated capacity from ping. At floor with persistent infeasibility escalate, no repeated encode loop or mandatory deadline bypass.

## 6. Rate and budget arithmetic

Existing ordinary remote refill65536B/s cap196608B, <=262144B in any1s ideal accounting. Bulk refill32768B/s cap4096B, separate and shared path; charge exact full frames at accepted offer, no refund on uncertainty. Illustrative state share48KiB/s, other traffic16KiB/s, not reserve/guarantee. Actual per-recipient accepted bytes and required work determine residual. 8192B encoded frame cap unchanged.
| Tier Hz | Period ms | Total ordinary bytes/opportunity if no other traffic | Illustrative state share B/opportunity | 6000B state example KiB/s |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 100 | 6553.6 | 4915.2 | 58.59 |
| 8 | 125 | 8192.0 | 6144.0 | 46.88 |
| 5 | 200 | 13107.2 | 9830.4 | 29.30 |
At5Hz a6000B state example costs29.30KiB/s but lower cadence means more time between observations and larger changed sets relative to anchor. No measured payload, throughput or guaranteed responsiveness. A frame >8192B does not become legal at lower Hz. W2 actual dense movement may exceed budget even at floor; explicit compatible compact/Delta qualification or report unsupported, not truncate state or change physics. No automatic codec/profile switch. Actual Game60Hz/substeps and debt100ms/4steps per pump unchanged.

## 7. Freshness, input and recovery

| Candidate | Policy |
| --- | --- |
| active apply age >=500ms | stale/degraded indication, actual coherent authorized display only |
| active apply age >=1000ms | fence target-dependent input/read; stale noninteractive if authorized |
| unknown scope/integrity | affected view unavailable |
| input active refresh | nominal50ms, max30Hz aggregate |
| active lease | 250ms from validated receipt, freshness<100ms |
| Delta pin age / ACK | 5s / 2s, unchanged |
| optional event / mandatory escalation | 200ms / 250ms, unchanged |

Apply age measured since actual coherent local apply, includes publication scheduling/transport/processing; not RTT or wire delay. Startup/paused/recovery separate lifecycle gates. Silence alone no inferred unchanged world or missing base. Actual missing/expired base or valid recoverable discrepancy uses bounded7.36; broken wire continuity follows7.41/42, no resync past gap. Actual safe input neutralization proof required before unsafe next tick; no extension of lease from RTT, heartbeat, tier or clock estimate. Fresh apply and actual consumer readiness plus eligible new input context/lease after fencing; no automatic replay. No new activation semantics, no implicit resume. Player presentation buffers7.38 separate, no canonical prediction; immediate truthful local pending feedback. Host-local faster path remains fairness concern7.40. No automatic Solo fallback.

## 8. Verification and placement

Candidate existing match/sync publication policy and match/diagnostics route metrics, Player freshness/read policy, Core neutral clock/transport; no new area, dependencies, Game API or SDK access. Exact tree7.50. 
| Later test | Required evidence |
| --- | --- |
| RTT and variable delays, invalid/expired probes | known/unknown source-correct metric |
| reliable transport under loss/timeout | no fake packet loss or gap repair |
| queue high/low and gray zone | actual hysteresis, bounded down/up |
| token starvation and oversized Full | no futile encode, actual budget gate |
| concurrent bulk/state/critical input | mandatory latency p95/p99, actual HOL |
| 10/8/5Hz under W1–W3 sparse/dense and rebuild | actual bytes, age, CPU/memory, acceptable responsiveness |
| host-local CPU pressure and remote pressure | independent route vs shared resources |
| lease expiry / stale view / recovery | no unsafe tick, stale target or cached press |
| baseline expiration/required event | exact ACK and mandatory evidence |
| Local/Remote/Solo | same shared semantics, no Solo network |

Static controller and arithmetic only, no real browser/transport/Game tests. 7.47 qualify tiers and reserve transport if ordered lane cannot meet critical latency; 7.51 test architecture, 7.38 buffer policy, 7.39 conditional prediction and7.40 fairness. No source, dependency, prototype, deployment or provider activation.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-LATR01 | Adaptation changes Game tick/substeps or scope | Critical | 7.47/51 |
| NET-LATR02 | Unknown metric shown as zero | High | 7.47/51 |
| NET-LATR03 | Probe timeout or ordinal gap reported as packet loss | High | 7.47/51 |
| NET-LATR04 | RTT/2 treated as measured one-way delay | High | 7.47/51 |
| NET-LATR05 | Authority assumes remote Player RTT available | Critical | 7.47/51 |
| NET-LATR06 | Clock continuity reset ignored | Critical | 7.47/51 |
| NET-LATR07 | High RTT alone causes incorrect route fault | Critical | 7.47/51 |
| NET-LATR08 | Unbounded quality telemetry or probe traffic | Critical | 7.47/51 |
| NET-LATR09 | Rate changes produce missed-interval burst | Critical | 7.47/51 |
| NET-LATR10 | Shared pressure misattributed only to remote path | Critical | 7.47/51 |
| NET-LATR11 | Pressure recovery oscillates without hysteresis | High | 7.47/51 |
| NET-LATR12 | Queue low inferred from unknown native buffer | Critical | 7.47/51 |
| NET-LATR13 | Burst token cap bypassed by critical traffic | Critical | 7.47/51 |
| NET-LATR14 | Repeated oversized capture burns CPU indefinitely | Critical | 7.47/51 |
| NET-LATR15 | Optional bulk starves mandatory results/input release | Critical | 7.47/51 |
| NET-LATR16 | Accepted frame assumed preemptible | Critical | 7.47/51 |
| NET-LATR17 | Discrete command coalesced as latest level | Critical | 7.29/51 |
| NET-LATR18 | Held refresh slowed with snapshot tier | Critical | 7.29/51 |
| NET-LATR19 | Lease deadline increased without proof | Critical | 7.29/51 |
| NET-LATR20 | State silence treated as unchanged world | Critical | 7.47/51 |
| NET-LATR21 | Stale target remains interactive | Critical | 7.36/41/51 |
| NET-LATR22 | State age mistaken for one-way network latency | High | 7.47/51 |
| NET-LATR23 | Resync used to repair wire continuity | Critical | 7.36/41/51 |
| NET-LATR24 | Baseline age extended or guessed on degraded route | Critical | 7.47/51 |
| NET-LATR25 | Mandatory event suppressed with lower cadence | Critical | 7.47/51 |
| NET-LATR26 | Host fairness claimed from same tier | High | 7.40 |
| NET-LATR27 | 5Hz floor claimed viable without actual W2 evidence | High | 7.47 |
| NET-LATR28 | Synthetic policy fixture treated as network test | High | 7.51/52 |

All open; prior risks retained.

## 10. Handoff

16 decisions, 28 risks (20 Critical, 8 High). Selected independent per-recipient10/8/5Hz publication tiers, actual pressure and token evidence, hysteresis, optional bulk first, unchanged semantic timing/safety, explicit stale view. Candidate thresholds, real W2 viability, actual HOL, network/device tests and fairness remain open. Next7.38 — Snapshot Interpolation & Extrapolation. No implementation, dependencies, prototype, provider activation, deployment, Blind writes or stage8.
