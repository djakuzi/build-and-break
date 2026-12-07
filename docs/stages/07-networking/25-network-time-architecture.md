# Rivet Paradox — Network Time Architecture

## 7.25 — Network Time Architecture

**Date:** 2026-12-07  
**Status:** independent clocks and authoritative runner design; exact synchronization, command scheduling and practical gates open.  
**Baseline:** djakuzi/build-and-break main c77080b8e48faead265cc39f3b30c446892d25b8.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Authority](03-network-authority.md); [Execution](05-network-execution-architecture.md); [Startup](18-session-start-and-lifecycle.md); [Registry](20-message-contracts-and-registry.md); [Sequencing](22-routing-sequencing-and-correlation.md); [Queues](24-protocol-queues-and-transfer-policies.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Read RP [6.9 Time](../06-architecture/09-time-and-simulation-infrastructure.md), [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.14 Execution](../06-architecture/14-game-systems-and-execution.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), preceding networking plan, 7.1/3/5/18/20/24. 6.9 and6.33 select 60Hz candidate, max4 steps/callback, max100ms admitted elapsed for Solo; Solo explicitly discards excess external debt, shared must choose separate policy. P11 is sole logical tick commit. 7.18 activates with zero debt. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) separates simulation/network/render, proposes60Hz and20–30Hz snapshot candidates, authority checks client timing; RP adopts separation, not unmeasured snapshot rate or rollback.

Public sources checked 2026-12-07: [MDN performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now), [timeOrigin](https://developer.mozilla.org/en-US/docs/Web/API/Performance/timeOrigin), [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API). Monotonic local time independent of wall-clock adjustments; actual sleep behavior differs, foreground callback cadence not guaranteed and background callbacks/timers may suspend/throttle. No guaranteed detection/real-time deadlines, cross-browser runtime tests or clock offset measurements. All chosen rate/debt limits design candidates; no implementation/prototype/dependencies/provider/deployment.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-TIME01 | Clock ownership | Seven independent time domains |
| NET-TIME02 | Logical time | Completed tick is canonical, not wall time |
| NET-TIME03 | Platform clock | Local monotonic sample, explicit origin |
| NET-TIME04 | Runner baseline | Single foreground Main Thread authority pump |
| NET-TIME05 | Activation origin | Start clock only after authoritative activation gate |
| NET-TIME06 | Accumulator | Bounded debt, consume only confirmed committed tick |
| NET-TIME07 | Shared overload | Explicit interruption rather than silent discarded wall debt |
| NET-TIME08 | Substeps and domain time | Fixed simulation semantics independent of network |
| NET-TIME09 | Tick mapping | Piecewise advisory observations, not schedule promise |
| NET-TIME10 | Clock discontinuities | Explicit mapping invalidation and resume segment |
| NET-TIME11 | Cadence candidates | Independent simulation, input, snapshot, clock and rendering |
| NET-TIME12 | Publication pacing | Coherent post-P11 samples and no burst catch-up |
| NET-TIME13 | Input timing | Local input samples and authority tick assignment distinct |
| NET-TIME14 | Guest time | Limited view advances by applied state, not local simulation runner |
| NET-TIME15 | Presentation time | Display timeline and stale bounds outside Game |
| NET-TIME16 | Deadlines | Local monotonic owner deadlines separate from tick timers |
| NET-TIME17 | Time messages | Refine three reserved contracts, no generic clock authority |
| NET-TIME18 | Metrics and performance | Separate observed scheduler cost and network estimates |
| NET-TIME19 | Verification and handoff | Static arithmetic and design only |

## 3. Decisions

### 7.25.1. Clock ownership (NET-TIME01)

**Принято:** Game owns completedTick and immutable tick rate/substeps, Match owns scheduler elapsed/debt and network estimates, Player Match owns sampling/send cadence, Host Runtime publication cadence, Presentation its display clock, Core platform monotonic clock and optional calendar metadata. No common mutable clock singleton, no remote time in Game or Engine, no direct Engine imports from Client. Compare global synchronized clock/lockstep vs external mapping; choose single authority fixed tick and advisory local mappings.

Основания: 6.9/14/33; NET-REQ13; 7.3/5.

### 7.25.2. Logical time (NET-TIME02)

**Принято:** Tick0 coherent initialized state; step from k to k+1 advances exactly once only after P11 success. Game time seconds=k/rate, dt=1/rate immutable within simulation epoch. Nonnegative safe integer ticks, overflow checked by Game; no timestamp multiplication interpreted as exact integer identity. Domain timers/cooldowns/mode phases use Game phase rules, not network deadlines. No hidden warm-up ticks or manual advancement from network clock. Candidate 60Hz, evaluate 30/60/120 only compatible design/prototype choices, no live rate negotiation.

Основания: 6.9/10/14; NET-START04/14.

### 7.25.3. Platform clock (NET-TIME03)

**Принято:** Core neutral clock capability samples performance.now() in ms from one execution context, finite nonnegative and nondecreasing (equal samples valid), convert ms to seconds once for runner. Date.now only optional external metadata or advisory suspension discrepancy detector, never advance game or enforce remote deadline using calendar time. performance.timeOrigin not a cross-device synchronization mechanism; no subtraction of unrelated context times. No promise monotonic clock advances through OS sleep uniformly; visible lifecycle and heartbeat/large-gap observations separately. Core no Game dependency.

Основания: 6.9/33; MDN Performance.now and timeOrigin; 7.11.

### 7.25.4. Runner baseline (NET-TIME04)

**Принято:** Keep one Match simulationRunner for shared authority (and independent existing Solo runner). Coordinate foreground requestAnimationFrame callback with Core scheduler, sample monotonic time at defined pump entry, not rAF display timestamp as authority. Process bounded current ingress/intent scheduling and fixed steps at safe owner boundary, presentation/render afterward, no second step owner or callback reentrancy. Local rendering cadence can skip rendering or execute zero/multiple ticks per callback. rAF/timers may throttle; Worker whole Game option only measured supersession. No interval that independently steps Game and no promise realtime scheduling.

Основания: 6.9/33; NET-EXEC12/21; MDN requestAnimationFrame/Page Visibility.

### 7.25.5. Activation origin (NET-TIME05)

**Принято:** 7.18 both observations and both mandatory activation offers accepted under current context before authority active, initialize lastSample at actual gate completion and debt=0, first complete dt due afterward. If one player observes activation earlier no first tick until host gate, remote receipt not time origin. Solo separate ready/activation, no network gate. No elapsed debt from startup, preload, initial sync or paused time. State tick0 valid before first step.

Основания: NET-START11–14; NET-SEQ15.

### 7.25.6. Accumulator (NET-TIME06)

**Принято:** On active callback sample delta from lastSample (one local origin); add finite nonnegative delta if permitted; while debt>=dt and <=4 completed steps per pump, flush eligible semantic commands and call Game.step() synchronously; decrement debt only on confirmed completed tick, including if later scoped publication fails. Use Game-reported completed tick, never duplicate counter as truth. Keep fractional remainder and bounded whole debt across normal callbacks; tested numeric comparisons near dt, no broad epsilon or rounding to integer ms. No variable dt, logical skip or invented completion. A failed/uncertain step stops/faults authority, no retry or false debt consumption.

Основания: 6.9/14/33; NET-EXEC12/13.

### 7.25.7. Shared overload (NET-TIME07)

**Принято:** Refine shared-only policy not Solo: candidate max4 successful steps per callback and max100ms admitted accumulated debt before step loop. If sampled delta or prospective debt exceeds100ms, clock invalid, lifecycle suspended, or mandatory owner work cannot preserve integrity, stop stepping at last coherent boundary, fence input and report time discontinuity/interruption. Do not clamp then silently continue shared run, execute catch-up hidden duration, drop logical ticks, or automatically change dt. Ordinary <=100ms debt retained across capped pump, latest coherent presentation if whole debt remains. On explicit authorized recovery reanchor and zero debt, account discarded external debt separately; no automatic resume until 7.43/44 recovery gate. If timer frozen through sleep, elapsed threshold alone cannot detect, combine lifecycle/connection evidence; unresolved fault close. Solo existing 6.33 clamp/discard policy unchanged.

Основания: 6.9/33; NET-EXEC12/18; 7.43/44.

### 7.25.8. Substeps and domain time (NET-TIME08)

**Принято:** Game config owns N substeps, candidate1 compare2/4, physics dt/N, one P11 per completed Game tick. No network-triggered substep count, solver quality, speed or timer adjustments; no send frequency influencing physics forces. Game P1/P9 phase expiry and objectives preserved, no external countdown adjudication. Local menu/focus not global pause authority; shared interruption decision external, actual mode timer freezes if no steps under approved interruption policy. No compensation rollback baseline; 7.40 conditional review.

Основания: 6.9/14/23; NET-AUTH10/17.

### 7.25.9. Tick mapping (NET-TIME09)

**Принято:** Authority publishes exact coherent completedTick and paired local monotonic sample at observation boundary plus mappingRevision, clockEpoch, publicationEpoch, status running/interrupted (only eligible context). Distinguish commit sample time and later send time; tick mapping observation sample may be taken later and denotes tick current at that sample, never falsely label send timestamp as commit timestamp. Mapping is piecewise, not global tick=wall×rate; pauses, overload, restore or drift invalidate extrapolation. 7.26 offset estimation and uncertainty, 7.37/38 interpolation bounds. Client cannot infer future committed tick from estimate. ClockEpoch local authority clock segment; mappingRevision advances each observation within current run, publicationEpoch separate state lineage. Rebind alone does not change Game tick, invalidates route clock estimates.

Основания: NET-MSG09; NET-SEQ16/17; 7.20/26.

### 7.25.10. Clock discontinuities (NET-TIME10)

**Принято:** At authorized pause/interruption freeze last completed tick, increment mappingRevision and invalidate active prediction/mapping; publish safe status only on eligible route. On recovery new mapping segment/clockEpoch if origin/continuity changed or explicit reanchor, fresh local sample/debt0, no old wall-time catchup. If Game restore authorized later, new PublicationEpoch and mapping segment, historical results remain historical; no automatic rollback. No cross-device comparison of monotonic values. Sequence/ConnectionGeneration separate; old mapping from stale binding/epoch/revision rejected. Exact interruption authority and recovery protocol 7.41–44; no claim pause reaches other peer synchronously.

Основания: NET-SEQ16/17; NET-REL18; 7.41–44.

### 7.25.11. Cadence candidates (NET-TIME11)

**Принято:** Choose provisional 60Hz authoritative sim, 30Hz continuous sample send cap (independent discrete input immediate eligible), 10Hz ordinary state publication opportunity for W2 initial sizing, 1Hz tick mapping/probe planning candidate refined 7.26, presentation target60FPS display-driven. Blind proposes20–30Hz snapshots; RP deliberately starts10Hz hypothesis because scoped construction payload budget, not measured sufficiency or final protocol target. Publication based on completed tick and elapsed pacing; 10Hz at60Hz roughly6 ticks, no mandatory every-six-tick send under stalls. Important outcomes/lifecycle not wait periodic snapshot. No automatic all full state at10Hz; choose representation and adaptive cadence 7.30/37/47.

Основания: NET-REQ13/22; NET-DEL13/16; Blind Match flow.

### 7.25.12. Publication pacing (NET-TIME12)

**Принято:** Host emits state only from coherent committed scope, per-recipient independent budget and publication identity. Publication opportunity uses monotonic cadence and at least new meaningful coherent state; initial/recovery exact state exempt periodic cadence, not queue caps. When missed opportunities, choose latest eligible coherent publication, never enqueue one for every missed interval. No duplicate same-tick state solely to satisfy rate; distinct same-tick semantic publication only explicitly defined. Mandatory events/result independent and causal. 64KiB/s ordinary cap/target includes commands/control/state; at10Hz theoretical 6553.6B per opportunity before other traffic, not actual snapshot budget or measured size. 7.30–36 chooses Full/Delta and baseline; no scope loss to fit.

Основания: NET-EXEC13; NET-DEL03/13; NET-QUE04/08.

### 7.25.13. Input timing (NET-TIME13)

**Принято:** Capture local monotonic sample time and desired semantic input context outside Game; discrete intent immediately eligible, continuous candidate30Hz send opportunities with replacement only permitted and neutralization critical. No send every DOM event/frame/tick. Client timingHint advisory and bounded, no trusted sender tick or direct Game clock; authority maps to eligible tick using own current completedTick and policy 7.27/28. No waiting for guest input before each step, no lockstep. Held expiry actual authority rule/monotonic safety and domain semantics 7.29; no stale replay after resume.

Основания: NET-AUTH09/10/17; NET-REL16; 7.27–29.

### 7.25.14. Guest time (NET-TIME14)

**Принято:** Guest and Host Player Match baseline Limited Game read/apply only, no authority step or synthetic committed ticks. Last applied completedTick known from verified scope; estimates may support render target/input hints, never state mutation or claim of future tick. Host local protocol same semantic mapping; can use shared local clock source if verified, no network latency estimate fabricated; fairness 7.40. No mandatory guest prediction baseline; if approved later separate nonauthoritative timeline/history, no overwriting authoritative Game truth.

Основания: NET-EXEC02/09/10/15; 7.38–40.

### 7.25.15. Presentation time (NET-TIME15)

**Принято:** Render driven by available compatible samples and local display callback; candidate target60FPS not guaranteed refresh. Presentation interpolation/extrapolation never advances canonical Game, no mixing topology/epochs/participant scope; if no compatible pair or debt>=dt on local full runner, latest coherent sample and explicit stale/overload. Remote render timeline uses estimated authority mapping with uncertainty and buffered observations; no extrapolation through paused/stale segments by default. Exact buffer/visual correction 7.38, optional prediction7.39. UI displays authoritative timer based on applied state, optional estimated display labeled, no client declares winner.

Основания: 6.9/30/33; NET-EXEC15; 7.38.

### 7.25.16. Deadlines (NET-TIME16)

**Принято:** Admission, startup, offer, transfer, status, recovery and cleanup deadlines use local monotonic absolute timestamp, check at every eligible completion and on resume; no remote wall-time comparison, no resetting on progress unless explicit policy. Paused Game does not pause network deadlines. Browser timer callback is wakeup, not proof deadline happened at exact real instant; OS sleep behavior limits actual elapsed guarantees. If continuity unknown after suspend, fail safe/revalidate and use 7.44 policy rather than assume deadline survived. Remote timestamps never extend local budget. No calendar time driving domain timer.

Основания: NET-LIFE08/09; NET-START15; NET-QUE17; 6.9.

### 7.25.17. Time messages (NET-TIME17)

**Принято:** 401 TimeProbe and402 TimeReply current R route with probeId, local send/authority receive/send sample, exact wire fields/RTT/offset estimator 7.26; 403 TickMapping carries coherent observation sample, completedTick, tickRateHz (must equal immutable config), clockEpoch, mappingRevision, publicationEpoch and run pacing status. All Control<=2KiB, same sequence and bounded current context, no clock mutation or step. 403 may be sent on eligible interrupted/recovering route for actual status only after explicit final registry policy; active-only baseline remains until refinement. No hidden Game data, no authority inferred from field. Exact per-entry schema, probe limits and sample quality 7.26/49.

Основания: NET-MSG09; NET-SEQ06/14; 7.20.

### 7.25.18. Metrics and performance (NET-TIME18)

**Принято:** Record actual tick commits/sec over local sample window, step duration, pump count, debt/remainder, external elapsed discarded only explicit policy, interruption reason, publication opportunities/actual sends/coalesced, input cadence, render fps, RTT/offset uncertainty later; unknown distinct zero. No wall-time claim from tick count alone; no absolute one-way latency from unrelated clocks. W2 host cost includes full+limited/projection/encoding/render; four-step cap not proof frame time. Actual devices/background/cross-browser and W1–W3 profile 7.47/51; no raw IDs or payload logs.

Основания: 6.33; NET-EXEC22; NET-DEL21.

### 7.25.19. Verification and handoff (NET-TIME19)

**Принято:** Test fake monotonic clock with 0/negative/nonfinite deltas, exact boundary, jitter, backlog cap, P11 vs projection failure, hidden/sleep/resume, mapping revision/epoch, independent cadences, no catch-up and no guest step; real rAF/visibility/sleep/browser performance later. No runtime or actual Game tests, source, dependency or prototype. Next 7.26 Clock Synchronization: RTT, offset, drift and uncertainty. No new layer, stage8 or Blind writes.

Основания: NET-REQ24; 7.25–29/47/51.

## 4. Time domains and runner ownership

| Domain | Owner | Unit / truth |
| --- | --- | --- |
| simulation | Game | completedTick, immutable tickRateHz, derived seconds |
| scheduling | Match runner | local monotonic elapsed/debt, seconds internally |
| network | Match Protocol | local monotonic ms, estimated remote mapping/uncertainty |
| input | Player Match | local sample/send cadence, semantic intent |
| publication | Host Runtime | coherent committed tick and per-recipient opportunity |
| presentation | Presentation | local display time / authorized buffered samples |
| calendar | Core/platform | optional metadata, not authority or deadline truth |

```mermaid
flowchart TD
 C[Core local monotonic clock] --> R[Match authority runner]
 C --> N[Match network time observations]
 C --> I[Player input sampling]
 C --> P[Publication pacing]
 R --> G[Full Game fixed step]
 G -->|P11 coherent tick| P
 G -->|actual completed tick| R
 P --> L[Authorized Limited Game apply]
 N --> V[Advisory render / input timing]
 L --> V
 V --> D[Presentation display]
```

Data flow, not import graph. Game receives no platform or network clocks; Core neutral clock and scheduling only, Client no Engine import. Game Time owns arithmetic and domain phases; Match runner consumes public config. Match protocol network/time estimates never call step. Host local and remote same semantic commands and state; Solo existing direct runner without protocol. Candidate match/runner, match/protocol/time, match/sync and existing Core platform clock/frame tool; exact tree7.50.

## 5. Authoritative runner algorithm and discontinuities

Game completedTick k, rate60Hz candidate, dt=1/rate seconds. Each actual successful step advances k→k+1; Game time k/rate. N physics substeps use dt/N, no network adjustment. Actual Game commit boundary P11. Runner starts only after7.18 activation gate; lastSample set at gate completion, debt=0. No startup debt.

Conceptual algorithm (not implementation):
- Verify current active owner/generation, permitted lifecycle and single pump ownership.
- Sample one local monotonic clock at callback entry, validate finite/nondecreasing; elapsed seconds=(sample-lastSample)/1000. Check visibility/suspension/continuity evidence. Equal timestamps valid.
- Shared candidate: if delta or prospective total debt exceeds100ms, or invalid continuity/lifecycle, stop before stepping, report interruption with last coherent tick and explicit debt evidence. Do not clamp and continue. Otherwise add elapsed, update sample.
- While debt>=dt and fewer than4 confirmed steps: flush eligible authorized intents under owner limits; call synchronous Game.step; account one dt only on actual confirmed P11; capture authorized coherent publication/outcomes after commit. If projection fails after known commit still consume dt once; fault/degrade per owner, never retry committed tick. Rejected/uncertain/faulted step stops, no invented commit or busy retry.
- Retain remaining bounded debt in normal shared callback; if at least one whole dt remains, latest coherent view/stale indication, no interpolation from invalid remainder. Render/update independently after step loop; schedule only current eligible callback.
- Authorized interruption recovery (7.43/44) reanchors local sample and zeroes external debt, accounting discarded observed duration separately. No hidden catch-up, no auto resume just because a frame arrives. Unknown suspension duration remains unknown. Solo existing6.33 clamp/discard policy unchanged.

Example candidate arithmetic at60Hz: dt=16.666667ms, four ticks=66.666667ms logical, 100ms=6 ticks mathematically. A 50ms elapsed sample with zero prior debt permits three ideal steps; 80ms permits four and retains about13.333ms, assuming exact arithmetic and no other debt; 100ms permits four and retains about33.333ms. If next sample would exceed total100ms interrupt. Actual near-boundary floating behavior tested, no broad epsilon. Count cap is not wall-clock CPU budget. No variable dt, skipped logical ticks or change to mode duration from network. Shared overload policy explicitly chosen; 7.43 final interruption authority and resume conditions, 7.44 actual browser lifecycle. No hidden-tab realtime guarantee. 

## 6. Rates and mapping

| Activity | Initial candidate | Policy |
| --- | ---: | --- |
| authority simulation | 60Hz | fixed compatible Game config |
| continuous input send opportunity | 30Hz | replaceable complete level only, discrete/neutralization independent |
| ordinary state publication opportunity | 10Hz | per recipient, coherent latest eligible state |
| clock probe / mapping planning | 1Hz | separate candidates, refine7.26 |
| presentation | 60FPS target | display-driven, not guaranteed |

At60Hz/10Hz roughly6 completed ticks per nominal publication interval. Do not force every sixth tick message or enqueue missed opportunity bursts. At64KiB/s ordinary cap theoretical 6553.6B per 10Hz opportunity *before other messages*, not allocated or measured state size; actual scoped DTO/codec/queue load and W1–W3 determine representation/cadence. 8KiB per frame at10Hz already80KiB/s ignoring other traffic, not acceptable steady W2 target. Full-first candidate not promise all Full states fit; 7.30–36 choose state strategy. 7.37 adapt publication/input opportunities within explicit policy, no changing physics precision or tick rate. Mandatory events/result/lifecycle not wait snapshot cadence. Initial/recovery complete state independent of periodic cadence, still bounded by7.24.

Conceptual TickMapping observation, refine registry403 (not final TS/wire):
```ts
interface iTickMappingObservation {
  readonly completedTick: number;
  readonly tickRateHz: number;
  readonly authorityMonotonicMs: number;
  readonly clockEpoch: number;
  readonly mappingRevision: number;
  readonly publicationEpoch: number;
  readonly pacingStatus: 'running' | 'interrupted';
}
```
Authority samples coherent current completedTick and paired local monotonic instant, no claim sample is exact commit instant unless explicitly captured there; send time separate. ClockEpoch identifies authority mapping segment, advances on reanchor/discontinuity; MappingRevision monotonic across observations in run, no reuse; PublicationEpoch identifies state lineage, independent. Positive safe counters and immutable tickRateHz, current RunId/AuthorityId/binding required by registry R context. No tick-to-wall global affine truth, use estimates only with valid current segment and uncertainty. Pause/recovery invalidates stale mapping and buffered estimates; explicit restore if allowed later changes PublicationEpoch/segment, not history rewriting. Rebind invalidates route offset estimator without necessarily changing authority clock segment. 7.26 defines actual clock epoch handling, RTT/offset/drift and uncertainty. Client estimate not authority and not future committed tick.

TimeProbe401 P→A, TimeReply402 A→P, TickMapping403 A→P, current R context, Control<=2048B, normal ordered sequence. 401/402 probe identity and local/authority monotonic samples per7.26. 403 revised logical fields above; active baseline, eligible interrupted/recovering status only after explicit phase policy finalization7.41/42/49. All entries remain unimplemented and reserved pending final schemas. No generic time command, remote deadline extension or step. Host-local clock capability may share actual origin only if proven, no fake RTT. 

Input time captured locally, authority assigns target/admission tick under7.27/28; do not trust client timestamps. Discrete immediate eligible and held send candidate30Hz, no mandatory send per browser event; neutralization critical and actual authority expiry7.29. Guest baseline Limited read/apply only, no autonomous step. Presentation uses scoped compatible observations and advisory mapping with uncertainty; no topology/epoch mixing, no extrapolation through paused segment baseline. Actual interpolation7.38, prediction7.39, fairness7.40.

## 7. Deadline and failure policy

Network owner deadlines remain local monotonic absolute and independent of paused Game. Callback merely wakeup, recheck generation/deadline before completion, no remote timestamp comparison or progress extension. Browser sleep may stop monotonic ticking on some platforms, so do not promise wall-clock timeout in all suspensions; combine visibility, lifecycle and actual connection evidence, fail safe/revalidate unknown continuity under7.44. Calendar time optional diagnostic discrepancy only. Local menu/focus separate, not automatic global pause. Shared overload stops authority at coherent boundary and notifies only if eligible, no guarantee peer hears immediately. Recovery and end policy7.41–44; no host migration or fabricated result. If P11 actual commit then send failure, retain fact. Tick-domain timers evaluated only by Game designated phases, no client wall countdown declares winner.

## 8. Verification and metrics

| Scenario | Required later oracle |
| --- | --- |
| fake clock equal/negative/nonfinite and origin change | no fabricated elapsed/tick |
| exact dt boundary / jitter / long drift | bounded remainder, correct committed count |
| >4 due steps and <=100ms debt | retain bounded debt, no skip |
| delta or prospective debt >100ms | shared explicit interruption, no clamp-continue |
| startup/authorized resume | zero debt, first dt due after activation |
| rejected/faulted step | stop without false debt consume |
| post-P11 projection fault | count once, no replay |
| rAF 30/60/120Hz or irregular | independent tick and render cadence |
| hidden tab / actual OS sleep | no blind catch-up, truthful continuity |
| clock/tick mapping stale epoch/rebind | invalidate estimate, no rollback |
| publication opportunities missed | no catch-up burst |
| guest estimated future tick | no Limited step or commit claim |
| paused Game owner timeout | independent monotonic deadline |
| actual W1–W3 | measured CPU, tick rate, debt, bandwidth and render performance |

Metrics: observed actual commits/sec, step/pump durations, debt, discarded external duration and reason, mapping age/quality, actual publication/input/render rates and queue delay; unknown not zero; no one-way claim from unsynchronized timestamps, no hidden payload/raw identity logs. No actual tests performed; static arithmetic only, browser docs not runtime proof. Actual conformance7.47/51 and implementation stages. 

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-TIMER01 | Game receives wall time or network offset | Critical | 7.48/50 | headless API audit |
| NET-TIMER02 | Tick advanced without successful P11 | Critical | 7.51 | commit oracle |
| NET-TIMER03 | Different browser time origins directly compared | Critical | 7.26/51 | local monotonic scope |
| NET-TIMER04 | System clock adjustment alters simulation | Critical | 7.51 | calendar isolation |
| NET-TIMER05 | Sleep freezes monotonic source and goes undetected | Critical | 7.44/51 | lifecycle/heartbeat evidence |
| NET-TIMER06 | Multiple callbacks step Full Game | Critical | 7.48/51 | single owner |
| NET-TIMER07 | Preparation elapsed becomes catch-up debt | Critical | 7.18/51 | activation origin |
| NET-TIMER08 | Rejected/faulted step consumes debt or retried | Critical | 7.51 | actual P11 evidence |
| NET-TIMER09 | Postcommit projection failure repeats tick | Critical | 7.51 | account commit once |
| NET-TIMER10 | Shared runner silently discards elapsed debt | Critical | 7.43/51 | explicit discontinuity |
| NET-TIMER11 | Unbounded catch-up blocks controls or resources | Critical | 7.47/51 | bounded pump |
| NET-TIMER12 | Clock threshold treated as guaranteed suspend detection | High | 7.44/52 | actual browser evidence |
| NET-TIMER13 | Network adaptive rate changes authoritative dt/substeps | Critical | 7.37/51 | immutable config |
| NET-TIMER14 | Tick mapping send time misrepresented as commit time | Critical | 7.26/51 | paired observation |
| NET-TIMER15 | Extrapolated tick treated as committed fact | Critical | 7.38/51 | estimate distinction |
| NET-TIMER16 | Old mapping survives rebind/rebase | Critical | 7.26/42 | context/epoch fence |
| NET-TIMER17 | Snapshot opportunities generate catch-up burst | Critical | 7.37/47 | coalescing and rate |
| NET-TIMER18 | 10Hz state target assumed feasible with large DTO | Critical | 7.30/47 | actual bytes |
| NET-TIMER19 | Continuous cap delays mandatory neutralization | Critical | 7.29/51 | critical release path |
| NET-TIMER20 | Guest Limited Game locally steps authority | Critical | 7.39/48 | capability test |
| NET-TIMER21 | Render interpolation crosses topology/epoch | Critical | 7.38/51 | compatible samples |
| NET-TIMER22 | Paused Game freezes admission/recovery deadlines | Critical | 7.44/51 | independent owner clock |
| NET-TIMER23 | Remote timestamp extends local deadline | Critical | 7.26/45 | local absolute guard |
| NET-TIMER24 | Time probe floods or confers authority | Critical | 7.26/46 | bounded registry |
| NET-TIMER25 | Four-step count cap presented as frame budget | High | 7.47/52 | measured time |
| NET-TIMER26 | Chosen frequency candidates mistaken for approved target | High | 7.47/52 | actual workload evidence |
| NET-TIMER27 | Design check presented as runtime or physical test | High | 7.51/52 | separate evidence |

All open, prior risks remain tracked.

## 10. Handoff

19 decisions, 27 risk records (23 Critical, 4 High). Selected independent time domains, fixed authoritative tick, one foreground runner, shared bounded debt with explicit interruption rather than silent discard, candidate60/30/10/1Hz and independent presentation, advisory piecewise mapping. Actual clock estimator, timing contracts, shared failure/resume policy and feasibility open. Next 7.26 — Clock Synchronization. No code, dependency, prototype, provider activation, deployment, Blind writes or stage8.
