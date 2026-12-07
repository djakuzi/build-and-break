# Rivet Paradox — Lag Compensation & Host Advantage

## 7.40 — Lag Compensation & Host Advantage

**Date:** 2026-12-07  
**Status:** current-state authority selected; historical spatial query investigation only, disabled; fairness qualification open.  
**Baseline:** djakuzi/build-and-break main c5d6480b33c8636cd99b5ec528be9c43b89abd9f.  
**Plan:** [Networking plan](00-networking-plan.md), [Authority](03-network-authority.md), [Trust](04-trust-model-and-network-topology.md), [Clock](26-clock-synchronization.md), [Admission](27-command-routing-and-admission.md), [Scheduling](28-command-scheduling-and-ordering.md), [Adaptation](37-latency-and-network-adaptation.md), [Interpolation](38-snapshot-interpolation-and-extrapolation.md), [Prediction](39-client-prediction-and-reconciliation.md).

## 1. Evidence and scope

Reviewed pinned RP [GDD Combat](../02-game-design/10-combat-system.md), [6.15 Character](../06-architecture/15-character-and-world-interaction.md), [6.21 Combat](../06-architecture/21-combat-damage-and-destruction.md), [6.26 History](../06-architecture/26-state-history-and-recovery.md), and network 7.3/4/26–28/37–39. 6.21 selects one hit policy per effect, coherent P6 query, P7/P8 consequences and P11 publication. 6.26 full history is optional bounded genuine checkpoints, not per-tick hit geometry. 7.28 uses actual next eligible boundary, alternating first seat and no deliberate delay. 7.39 disables baseline prediction. 7.4 acknowledges malicious Host can manipulate hidden truth. No new external technology claim; Blind not modified. Design only.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-LAG01 | Model | Current-state authority; no baseline rewind or deliberate delay |
| NET-LAG02 | Fairness and trust | Equal rules and bounded service, not equal network latency |
| NET-LAG03 | Scheduling | Actual eligible FIFO heads and alternating first seat |
| NET-LAG04 | Time evidence | No RTT/2 or player-selected target tick |
| NET-LAG05 | Combat policy | Exactly one Game-owned hit policy per effect |
| NET-LAG06 | Projectile and contact | No retroactive projectile flight or contact rewind |
| NET-LAG07 | Other interactions | Current geometry, permissions and resources only |
| NET-LAG08 | History separation | Trusted full checkpoint is not historical hit query storage |
| NET-LAG09 | Future query ownership | Read-only semantic history/query capability, no live mutation |
| NET-LAG10 | Future eligibility | Explicit opt-in review for narrow instantaneous effect only |
| NET-LAG11 | Query budget | Candidate investigation bounded independently |
| NET-LAG12 | Fallback | Do not choose a more favorable hit outcome |
| NET-LAG13 | Presentation | Immediate intent response and confirmed danger cues |
| NET-LAG14 | Measurement | Separate latency components and report role distributions |
| NET-LAG15 | Qualification | Paired role swap and provisional usability triggers |
| NET-LAG16 | Tradeoffs | No hidden host handicap or adaptive gameplay rules |
| NET-LAG17 | Verification and closure | Design completion; practical blockers stay open |

## 3. Decisions

### 7.40.1. Model (NET-LAG01)

**Принято:** Compare next eligible current-state action, fixed/adaptive input delay, historical spatial query, world rewind and rollback/replay. Select current-state P0–P11 execution for MVP, no artificial Host delay, no per-player Game rules, no mandatory historical hit query. Conditional historical-query investigation only, disabled and not an approved gameplay mutation path. Preserve 7.28/39. No new message IDs, protocol fields, packages or dependencies; registry remains 72 candidates.

### 7.40.2. Fairness and trust (NET-LAG02)

**Принято:** Distinguish rule symmetry, scheduler service, information/render age, network delay, hardware load and malicious authority. Host-local and Guest use shared Player Match/transport semantics and same genuine Game admission path. Host can still inspect Full Game or modify code; no competitive integrity claim, trusted ranking or accusation from lag. 7.4 trust boundary unchanged. No hidden-state shortcut in normal Host UI.

### 7.40.3. Scheduling (NET-LAG03)

**Принято:** Keep 7.28 deterministic first seat creator on odd nextTick, guest on even nextTick; round-robin eligible FIFO heads, one attempt per visit, skip empty/budget-blocked seat, preserve causal barriers and required safety reserve. Seal actual eligible cutoff; no wait for other seat, no privileged local direct submit and no reordering already accepted Game FIFO. Earlier arrival may execute earlier; alternating first seat only mitigates same-boundary contention, not wall-clock arrival asymmetry. No fake tie based on user timestamps.

### 7.40.4. Time evidence (NET-LAG04)

**Принято:** Actual authority completedTick, validated local receipt and dispatch determine next eligible admission. 7.26 offset mapping is advisory; RTT/2 is not measured one-way delay. Player-reported ping, rendered pose, timestamp and state reference do not prove event time, historical eligibility or geometry. 501/502 timingHint remains omitted per7.28. 250ms discrete owner-local expiry, 100ms pending input freshness and 250ms lease unchanged; do not backdate or extend on RTT.

### 7.40.5. Combat policy (NET-LAG05)

**Принято:** Use 6.21 approved capability-specific policy: instantaneous semantic query at coherent P6 pre-step geometry, contact observation or simulated virtual projectile, or bounded area query. Game validates current actor origin/aim, permission, reach/range, blockers, cooldown, energy and condition under existing phases. No claim all capabilities implemented. Hit/impact evaluated once and consequences P7/P8 then P11; no extra hit on delayed publication. Current committed state and permitted outcome/event distinct.

### 7.40.6. Projectile and contact (NET-LAG06)

**Принято:** If catalog selects a simulated projectile, spawn once at actual permitted P6 boundary; integrate only forward with verified CCD/sweep and normal collision/consumption. Do not advance by estimated transit time, retroactively spawn, teleport to a past target, double test with historical ray or rewind a moving obstacle. Contact/area/field damage and structural/energy propagation remain coherent current simulation. 7.38 projectiles/danger cues latest authorized pose with no extra interpolation lag; no invented trajectory.

### 7.40.7. Other interactions (NET-LAG07)

**Принято:** Construction placement/removal, pickup, machine control, joint manipulation, support/jump, item custody, budget, energy, automation, damage and mode deadlines use current Game validation. Never grant historical reach, historical resource balance or retroactive ownership. Visual picking selects a candidate semantic target only; stale selection fails or requires genuinely fresh intent under7.27/38, not automatic retarget/retry. A current-state miss is an actual result even if old displayed geometry suggested a hit.

### 7.40.8. History separation (NET-LAG08)

**Принято:** 6.26 optional complete history uses candidate interval30 ticks, max20 snapshots,32MiB logical at60Hz, not every tick or guaranteed coverage. Opaque native-compatible checkpoint includes pending continuation and restore renews runtime context; no live restore for input/hits, no history export to peers, no use of participant Delta or visual samples as authoritative collision scene. Optional independent restoration for offline verification only, with explicit trusted lifecycle and no effects to live Game. A complete checkpoint is not itself a historical-query API.

### 7.40.9. Future query ownership (NET-LAG09)

**Принято:** If evidence requires investigation, Game may independently own bounded coherent semantic spatial observations with exact logical boundary, scene/topology/geometry revision, generation, relevant transform and shape/mask facts, approved actor/target/blocker identities and continuity. Source-neutral query over exact retained evidence; no network IDs, RTT, player-selected tick, compensation policy or direct Client→Engine. Match owns any future compensation policy, not hit resolution. Read-only analysis fixture first; no public API or historical gameplay path adopted. Missing closure, shape state, moving obstruction or exact boundary rejects query; no nearest-frame guess or interpolation across topology.

### 7.40.10. Future eligibility (NET-LAG10)

**Принято:** Only investigate a specifically approved instantaneous effect; current authority must still validate command, actor/target eligibility, current resources and rules. Require actual authority-observed timing evidence, exact retained boundary, historical and current scope/identity/representation evidence, full relevant geometry including blockers and no intervening discontinuity invalidating policy. No trust in claimed observedStateRef or client timestamp. Candidate investigation horizon <=6 completed ticks (100ms logical); no assumption sufficient or fair. Do not expose chosen history or hidden target on denial. A historical hit cannot currently cause damage: owner-approved new causal semantics, current-target validity and safety proof plus explicit supersession of7.28/40 required before gameplay adoption.

### 7.40.11. Query budget (NET-LAG11)

**Принято:** Optional disabled research budget: at most7 coherent boundary observations (inclusive six-tick horizon), logical charge <=2MiB total per authority, max1 query in flight, <=2ms measured optional work per pump, explicit bounded individual operations, no synchronous unbounded restore or solver step. Reserve before copy; on overflow/age/invalid evidence discard optional history and deny historical query, no incomplete scene masquerading as complete. Actual shape ownership, broadphase construction, native/JS memory, CPU and privacy remain open. No allocation in baseline; do not borrow mandatory queue or Game history capacity.

### 7.40.12. Fallback (NET-LAG12)

**Принято:** Baseline always current-state resolution. Disabled/failed research query returns unavailable independently and cannot create a second hit attempt, consume resource twice or change actual result. Any future gameplay qualification must select exact policy before execution and define explicit missing-history outcome, never take better of current/historical hit. No rewind of P11, no retroactive correction of damage or score, no speculative client result.

### 7.40.13. Presentation (NET-LAG13)

**Принято:** Use 7.38/39 local camera and pending UI, compatible authorized visual interpolation, actual discrete results and latest authorized projectile poses. Visual target lag is relative to latest applied tick, not true event-to-screen latency; continuity missing means snap. No mandatory delay to Host renderer to imitate Guest. Do not remove critical safety fence to improve responsiveness. Optional cues may not imply successful hit or defeat. UI describes network degradation and Host authority honestly.

### 7.40.14. Measurement (NET-LAG14)

**Принято:** Use same-device monotonic intervals for input-to-visible-intent, input-to-terminal-result and input-to-first-applied-confirmed-effect when correlation actually proves effect; record unknown/timeout separately, not zero. Authority local receipt-to-admission and admission-to-commit; Player apply-to-render; instrument controlled fixture common clock or calibrated uncertainty for cross-device end-to-end cue-to-visible and event-to-command, never subtract raw unsynchronized clocks. Report p50/p95, sample count, misses, context rejects, fences, successful action rate and role difference per scenario/profile. RTT, publication cadence, W2 load, buffer lag and scope eligibility separately. No hidden payloads, secret IDs or public per-opponent latency feed.

### 7.40.15. Qualification (NET-LAG15)

**Принято:** Candidate synthetic network profiles: local reference, RTT40/80/160/250ms, controlled one-way asymmetry, jitter0/20/50ms, backpressure and real W1–W3. Use identical input schedules and scenario seeds/config, swap Host/Guest and hardware, same eligible opportunity and actual authority boundary evidence. At least100 attempts per role/profile for scripted latency comparison; separate human usability trials, misses/timeouts not excluded from success denominator. Candidate review triggers at controlled RTT80ms W2: p95 confirmed-effect latency>300ms or paired role difference>150ms, or >10 percentage-point success gap in repeatable symmetric interaction fixture; not automatic fail/disconnect or proven final requirements. Safety/authority violations are hard failures regardless latency; tune/measure7.47, evidence7.51. Disclose remaining advantage and escalate unacceptable baseline to Roadmap, not silently activate compensation.

### 7.40.16. Tradeoffs (NET-LAG16)

**Принято:** Fixed delay could improve same-boundary arrivals but adds input latency and cannot equalize asymmetric/jittered paths. RTT-adaptive delay risks manipulation and extends safety exposure; lockstep and rollback require unverified whole-world continuation and conflict with scoped state. Dedicated authority outside MVP infrastructure. Choose common scheduler, freshness diagnostics and measured UX first. Any deliberate delay, historical hit resolution or transport change requires explicit future design revision, renewed safety/fairness gates and tests. No tick-rate, cooldown, cost, damage, reach or lease adjustment by player ping.

### 7.40.17. Verification and closure (NET-LAG17)

**Принято:** Trace NET-AUTH21, NET-SCH, NET-VIS and NET-PRED. Static fixtures cover current geometry hit/miss, projectile no backdating, alternating seat order, causal FIFO, timestamp spoof, stale context, history gap/representation, no duplicate effect, no live rollback, optional query failure and role comparison. Exact source-neutral query API not committed; 7.49 retain baseline registry and public contracts. 7.45 privacy/trust,7.47 resource and latency,7.51 integration tests and later actual controller/physics feasibility. No source changes or runtime evidence. Close Latency Handling design; next7.41 Connection Failure Architecture.

## 4. Capability matrix

| Operation | Baseline | Historical compensation |
| --- | --- | --- |
| Instantaneous effect | Actual P6 coherent geometry | Research only; no gameplay mutation |
| Simulated projectile | Forward-only actual P6 spawn | No retroactive trajectory |
| Contact / area / field | Actual rule-defined physical evidence | No rewind |
| Build / remove / grab | Current eligibility and geometry | No |
| Energy / control / custody | Current owner state | No |
| Full checkpoint restore | Explicit trusted maintenance | No live match rewind |
| Host/Guest scheduling | Same eligible FIFO and parity | No intentional delay |
| Camera / UI | Immediate intent feedback | Not gameplay authority |

## 5. Authority path

```mermaid
flowchart TD
 A[Host local or Guest remote intent] --> B[Validate current route and context]
 B --> C[Eligible FIFO heads and cutoff]
 C --> D[Game admission at k]
 D --> E[P6 approved current hit policy]
 E --> F[P7/P8 consequences]
 F --> G[P11 coherent commit]
 G --> H[Scoped result and state]
```

P0/P1/P2 and other P0–P11 phases remain as designed; graph compresses phases, not a new execution order. No backdated Game time, no second evaluation after commit.

## 6. Conditional historical analysis contract (illustrative, not public API)

```ts
type tHistoricalSpatialEvidence =
  | { readonly kind: "unavailable"; readonly reason: tApprovedLocalReason }
  | { readonly kind: "complete"; readonly boundary: tGameBoundary;
      readonly scene: tOwnedSemanticSpatialObservation };

type tHistoricalQueryResult =
  | { readonly kind: "unavailable" }
  | { readonly kind: "observed"; readonly facts: tApprovedQueryFacts };
```

Game semantic boundary is not wire sequence or requested remote tick. Candidate exact observation captures appropriate P6 query geometry if owner qualifies it; P11 checkpoint alone cannot establish P6 geometry. Full query closure includes blockers and current/relevant historical eligibility checked separately. Contract not exported, no new network message or path from research result to authoritative damage.

## 7. Candidate budget and simple calculation

At fixed 60Hz: six ticks = 100ms logical. Seven boundary samples include both ends. Existing full checkpoint cadence30 ticks = 500ms, insufficient to guarantee exact historical boundary within six ticks; full history enabled status and byte eviction also matter. Do not interpolate arbitrary checkpoints into a collision scene.

| Research limit | Candidate |
| --- | ---: |
| Historical horizon | 6 ticks |
| Boundary samples | 7 |
| Logical custody | 2 MiB |
| Concurrent queries | 1 |
| Measured optional work target | 2 ms/pump |

Example synthetic same-cutoff scheduling: both eligible at transition to tick101 => creator first; tick102 => guest first. If guest arrives after cutoff101, it cannot be moved to tick101 by parity or reported timestamp. No network fairness guarantee.

## 8. Measurement and fixtures

| Metric | Source / interpretation |
| --- | --- |
| Input to local visible intent | Same Player monotonic clock |
| Input to terminal result | Same Player clock, exact receipt |
| Input to confirmed rendered effect | Same Player clock, actual effect correlation or unknown |
| Receipt to admission to commit | Authority clock and actual logical boundaries |
| Cross-device reaction | Controlled common clock/calibrated uncertainty |
| Role success gap | Matched scenario, attempts incl. timeouts |

Candidate comparison at RTT80ms W2: p95 effect >300ms, role p95 gap >150ms or success gap >10 percentage points triggers review, not measured SLA. At least100 scripted attempts per role/profile; report counts/uncertainty and timeout separately. Example 92/100 vs80/100 =12 percentage points gap. Not experimental evidence.

| Fixture | Expected policy |
| --- | --- |
| Current-state query misses previously visible target | Current result only |
| Projectile delayed by route | No retrospective spawn |
| Both eligible odd/even nextTick | Alternating first seat |
| Guest arrives after cutoff | Next eligible boundary |
| Causal predecessor blocked | No later same-seat bypass |
| Client reports favorable past tick | Ignored for authority timing |
| Stale scope / context | Denied, fresh intent needed |
| Exact historical geometry unavailable | Research unavailable |
| Historical representation changed | Research denied |
| Unknown blocker closure | Research denied |
| Research exceeds budget | Discard optional result |
| Query result favorable but baseline miss | No mutation or second attempt |
| Authority input safety unknown | Stop unsafe progression |
| Role swap with unequal success | Report gap; review gate |
| Full restore requested as ordinary attack | Unsupported |

## 9. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-LAGR01 | Live Full Game rewind used for late action | Critical | Prohibit ordinary restore; one current commit | 7.51 |
| NET-LAGR02 | Guest supplied tick or RTT authorizes past action | Critical | Authority actual boundary only | 7.49 |
| NET-LAGR03 | RTT/2 treated as exact one-way delay | Critical | Advisory metrics only | 7.47 |
| NET-LAGR04 | Host bypasses shared admission | Critical | Shared Match path and genuine context | 7.48 |
| NET-LAGR05 | Same-tick scheduler violates causal FIFO | Critical | Alternate eligible heads, preserve barriers | 7.51 |
| NET-LAGR06 | Host priority hidden in budget handling | Critical | Measure per-seat opportunities and reserve | 7.47 |
| NET-LAGR07 | Visual ray used as authoritative hit | Critical | Game-owned current query | 7.51 |
| NET-LAGR08 | Instant hit and projectile both apply damage | Critical | One approved policy per effect | 7.51 |
| NET-LAGR09 | Projectile spawned or advanced retroactively | Critical | Actual P6 spawn and forward motion | 11 |
| NET-LAGR10 | Historical resource/ownership permits current mutation | Critical | Current rules and resource validation | 7.51 |
| NET-LAGR11 | Current hit result replaced after commit | Critical | No correction of committed outcomes | 7.51 |
| NET-LAGR12 | Opaque history treated as exact per-tick scene | Critical | Separate verified spatial evidence | 11 |
| NET-LAGR13 | Historical geometry omits moving blocker | Critical | Exact closure or deny query | 11 |
| NET-LAGR14 | Historical query crosses split/merge or teleport | Critical | Require compatible continuity | 11 |
| NET-LAGR15 | Old actor/target identity reused after respawn | Critical | Generation and semantic validity gate | 7.51 |
| NET-LAGR16 | Hidden information inferred through history query | Critical | No peer history API; scoped denial | 7.45 |
| NET-LAGR17 | Optional historical query mutates live world | Critical | Read-only isolated analysis | 7.51 |
| NET-LAGR18 | Choose better of current and historical hit | Critical | Single policy before execution | 7.51 |
| NET-LAGR19 | Artificial delay extends lease or changes safety | Critical | No adaptive input safety changes | 7.43 |
| NET-LAGR20 | Historical query monopolizes mandatory work | Critical | Independent bounded optional budget | 7.47 |
| NET-LAGR21 | Host manipulation mistaken for solved fairness | Critical | Explicit honest-host trust limit | 7.45 |
| NET-LAGR22 | Unauthorized old scope displayed as target | Critical | Current scope wins; invalidate | 7.51 |
| NET-LAGR23 | Interpolation hides real reaction delay | High | Separate confirmed effect and display age | 7.47 |
| NET-LAGR24 | Uncalibrated clocks produce false role comparison | High | Same-clock metrics or calibrated fixture | 7.47 |
| NET-LAGR25 | Timeout samples excluded from success analysis | High | Report censored/unknown and denominator | 7.51 |
| NET-LAGR26 | Role comparison confounded by hardware | High | Paired role swap and controlled workload | 7.47 |
| NET-LAGR27 | Optional history memory exceeds logical budget | High | Measure actual JS/native allocation | 7.47 |
| NET-LAGR28 | Honest Host advantage unacceptable for PvP MVP | High | Usability review and roadmap gate | 7.52 |
| NET-LAGR29 | Candidate thresholds advertised as tested SLA | High | Label provisional; qualify before release | 7.52 |

All risks open. No gameplay historical-query capability or compensation wire contract adopted. Candidate limits and comparison thresholds require qualification, actual latency/physical solver/network tests not performed. No code, dependency or Blind changes. Latency Handling design complete. Next: 7.41 — Connection Failure Architecture.
