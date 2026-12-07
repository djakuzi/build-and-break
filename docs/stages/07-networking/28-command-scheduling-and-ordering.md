# Rivet Paradox — Command Scheduling & Ordering

## 7.28 — Command Scheduling & Ordering

**Date:** 2026-12-07  
**Status:** authority external scheduling design; input recovery, exact Game cost limits, final schemas and practical evidence open.  
**Baseline:** djakuzi/build-and-break main 30e17a48b5645b48029adbb9e9840fae3eeb7330.  
**Plan:** [Networking plan](00-networking-plan.md), [Delivery](12-transport-delivery-and-backpressure.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Reliability](23-reliability-and-idempotency.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Time](25-network-time-architecture.md), [Clock](26-clock-synchronization.md), [Command admission](27-command-routing-and-admission.md).

## 1. Evidence and scope

Reviewed actual RP [6.13 Participants Commands Events](../06-architecture/13-participants-commands-and-events.md), [6.14 Execution](../06-architecture/14-game-systems-and-execution.md), [6.24 Blueprint](../06-architecture/24-blueprint-architecture.md), [6.29 Input](../06-architecture/29-input-and-action-architecture.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), network 7.23–27 and plan. 6.13 selects one Game FIFO accepted at k for next tick, bounded queue/cost and release reserve without priority leapfrog. 6.14 P0 seal, P1 boundary, P2 sequential current-state revalidation, P3 held sampling, P11 commit. 6.29 preserves causal order and coalesces only equivalent consecutive level changes. 6.33 Solo existing runner stays unchanged. 7.27 actual saved design uses actionContextRef per recipient lease, genuine Full Game token and external commandRef {operationOrdinal, requestId}, pending32/128 and64KiB payload per participant. No competing historical snapshot authorization model.

[Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only at feature/engine-math a82b73ed1be0b34e2282e6b9719ec0ddbba34796 confirms authority time checks and network policy outside Game. RP chooses next eligible tick without baseline lag compensation, not Blind-specific rollback or timing protocol. Project-specific design, no external technology claim; no source, dependency, prototype, actual runtime tests or provider activation.

## 2. Decision register

| ID | Topic | Policy |
| --- | --- | --- |
| NET-SCH01 | Timing model | Next eligible authority tick without intentional delay |
| NET-SCH02 | Scheduling owner | Single Authority runner, no second Game scheduler |
| NET-SCH03 | Cutoff | Finite pump ingress snapshot, stable eligibility |
| NET-SCH04 | Order | Per-seat causal FIFO across command classes |
| NET-SCH05 | Inter-seat arbitration | Alternating first eligible seat per next Game tick |
| NET-SCH06 | Admission boundary | Reserve first, submit once, seal actual accepted batch |
| NET-SCH07 | Tick execution | P0 seal, P2 revalidate, P11 evidence |
| NET-SCH08 | Discrete deadlines | Known local age only; explicit no-submit expiration |
| NET-SCH09 | Held scheduling | Causally complete level updates, not input replay |
| NET-SCH10 | Revision and barriers | Distinct freshness from execution ordering |
| NET-SCH11 | Neutralization | Reserve capacity but no priority leapfrog |
| NET-SCH12 | Pending budgets | Reuse shared ledger, no hidden scheduling queue |
| NET-SCH13 | Per-tick count and fairness | Candidate bounded ordinary attempt and safety reserve |
| NET-SCH14 | Weighted costs | External bounded admission units, Game owns actual feasibility |
| NET-SCH15 | Overload | Bound new admission, preserve accepted facts |
| NET-SCH16 | Conflict examples | Authority order is observable policy, domain resolves actual effects |
| NET-SCH17 | Lifecycle and recovery | Fence before submit, no old work replay |
| NET-SCH18 | Observability and handoff | Measure eligibility wait separately from network and execution |

## 3. Decisions

### 7.28.1. Timing model (NET-SCH01)

**Принято:** Compare fixed/adaptive input delay, lockstep, rollback and next eligible admission. Choose no deliberate additional delay for MVP; no wait for peer, no remote-selected target tick, no rollback for late commands. Match uses actual local receipt/dispatch and Game completedTick. Game accepts at k for transition k→k+1; external waiting occurs only before submit. Host latency advantage remains, fairness evaluation7.40. Retain omitted timingHint in 501/502; no client timestamp or RTT authority. Refines NET-CMD08/18, NET-TIME13.

### 7.28.2. Scheduling owner (NET-SCH02)

**Принято:** Authority Match owns eligible external work; only existing synchronous runner flushes before P0 at safe ready boundary. No direct SDK/DOM callback submit, no reentrant mutation, no await within admission/step. Game owns its FIFO, sealed batch and all domain phase order; never alter already accepted queue or assign external targetTick inside Game. Solo existing direct Match flush unchanged. Source 6.13/14/33.

### 7.28.3. Cutoff (NET-SCH03)

**Принято:** At foreground pump entry verify lifecycle/debt and drain current owned ingress within existing 32-unit/64KiB work caps; validate and stage within shared receive/command charges. Seal a local scheduling cutoff of currently validated candidates before first step, per-seat order preserved. No native arrival claims; callback arriving after cutoff waits next pump. For each eligible fixed step recheck current context/expiry and select only candidates within cutoff; do not drain unlimited new work between catch-up steps. Required safety work generated by authority from actual current state is a bounded exception, checked before any next step. No extra tick solely to flush input.

### 7.28.4. Order (NET-SCH04)

**Принято:** One bounded participant occurrence order for 501/502/503, based on sender eligible first offers and actual validated wire sequence; independent of operationOrdinal and inputRevision. At Player Match retain local causal barriers across discrete, held and neutralization occurrences; outbound priority may choose only eligible heads, never overtake a causal predecessor. At authority retain actual received command order per seat, ignore unrelated service messages; reject invalid predecessors explicitly rather than invent order. Do not require global cross-endpoint arrival sequence. No arbitrary peer-defined dependency DAG. 7.24 fairness operates on eligible heads only.

### 7.28.5. Inter-seat arbitration (NET-SCH05)

**Принято:** At each intended transition k→k+1, deterministic first seat based on parity of nextTick: creator first for odd, guest first for even (semantic seat order frozen at start; no Game role). Round-robin eligible FIFO heads, one attempt per visit, skip empty or budget-blocked seat; stable per-seat order and bounded attempts. No wait for both. If one seat's head cannot fit remaining ordinary budget, defer that seat head and successors to next eligible boundary or explicit expiry, never choose later cheap item from same seat. Terminal no-submit denial consumes attempt budget, no repeated scan. No claim fair wall-time access or elimination of host advantage; parity choice deterministic but initial creator tie preference disclosed. No global order across different ticks beyond actual Game FIFO.

### 7.28.6. Admission boundary (NET-SCH06)

**Принято:** Recheck actual binding/run/actionContextRef/current authorized target/cost and genuine Full Game token; duplicate/status paths do not consume new mutation. Reserve external outcome record per7.23 and candidate cost before call. Game submitCommand once, accepted owns pending FIFO; rejected terminal with safe reason, no automatic retry of same discrete operation. Flush until caps or no eligible work, call Game.step only under existing time owner gate. Every accepted command intended for next step; no implicit backlog inside Game, no external hold of accepted FIFO. If actual queue/step integrity uncertain, stop and preserve unknown, no resubmit or rollback.

### 7.28.7. Tick execution (NET-SCH07)

**Принято:** Game P0 seals FIFO, P1 applies boundary mode changes, P2 processes in accepted order against current in-phase state, subsequent owner phases derive effects and P11 commits. Admission does not reserve resources or ownership; normal individual rejection may continue subsequent commands. First remove may succeed, second may reject; earlier valid action does not guarantee next action. No Match conflict resolution by target IDs, timestamps, creator priority, or latest-write-wins. Domain arbitration for simultaneous effects remains Game rule, not blanket FIFO for every physical consequence.

### 7.28.8. Discrete deadlines (NET-SCH08)

**Принято:** Candidate unsent player discrete lifetime250ms from local occurrence, authority external candidate lifetime250ms from first actual validated Match receipt (sample at drain, not native arrival). Absolute per-owner deadline, no extension on queue movement, retry or clock hint; check before each dispatch, equality expired. Unsent before Core acceptance known notSubmitted; valid reserved but expired before Game call externalRejected/expiredBeforeSubmit, ordinal fenced. Once accepted by Game no external expiry/cancel or retry; execution policy Game. Transit age unknown, no promise global end-to-end 250ms bound. A delayed but still current and permitted command may execute next eligible tick; stale action context or domain facts reject. No backdating/late rollback.

### 7.28.9. Held scheduling (NET-SCH09)

**Принято:** Keep 30Hz send opportunity candidate and Game 60Hz held sampling. Game samples final authorized held state at P3 each tick; unchanged value not resubmitted per tick/substep. 502 only complete approved stream level; authority may replace consecutive not-yet-submitted equivalent levels for same current binding and stream with no intervening dependent action/release, if feature proves equivalence. Baseline preserve transitions otherwise. Candidate ordinary held external freshness100ms from validated receipt; expiry cannot silently leave active input indefinitely, trigger required neutralization policy7.29. Meaningful taps use discrete approved intent or explicitly preserved transitions; no generic conversion to lost level. Aim-dependent discrete action retains original semantic aim/target, not later look.

### 7.28.10. Revision and barriers (NET-SCH10)

**Принято:** Track latest accepted eligible revision per fixed approved stream and actual control binding; no arbitrary stream keys. Replaced/expired unsent or unsubmitted revision does not prove Game applied it. Older revision ignored only when semantic replacement policy safe; if a required barrier conflicts with revision ordering, explicit fault/denial, no leapfrog. Wire seq strict; mutation ordinal replay fence independent, no reset after same-run rebind. Neutralization revisions fence stale held levels; fresh activation after recovery required. Exact acknowledged revision and expiry state machine7.29. Preserve look→click→look order and local source context per6.29.

### 7.28.11. Neutralization (NET-SCH11)

**Принято:** Required release 503 or authority-originated approved semantic neutralization gets separate bounded Match/Game admission reserve and urgent consideration at next eligible boundary. Do not reorder ahead of already admitted Game FIFO or earlier required causal occurrences. On context revocation cancel only known unsubmitted stale predecessors with explicit terminal evidence and preserve ordinal fence; accepted predecessors remain Game-owned. If unresolved release cannot be admitted before safe next progression, fence affected input and interrupt before next step under7.29/43; no automatic hidden tick or bypass. A successfully queued release in same batch is not proof held state neutral until actual committed effect; Game P2/P3 order applies, domain revocation independent. Paused Game rejects submit; recovery ordering7.29/42.

### 7.28.12. Pending budgets (NET-SCH12)

**Принято:** Keep discrete32 pending/128 terminal per participant, pending semantic payload<=64KiB per participant from NET-CMD17; same records cover staged and submitted unresolved work. Held pending candidates bounded fixed streams and within aggregate validated receive/work custody, no per-frame history. Candidate max8 unsubmitted held/release occurrences per participant (including two release-reserved positions); if exhausted coalesce only proven equivalent or deny/interrupt required release. No extra unlimited decoded queue; actual retained objects/copies separate physical budget. Preserve 256KiB/256 outbound and 128KiB/128 receive limits and owner reservations.

### 7.28.13. Per-tick count and fairness (NET-SCH13)

**Принято:** Candidate ordinary max8 Game submission attempts per tick, max4 per participant, separate up to4 release attempts (max2 per participant); total <=12, including Game rejections/failed attempts, not just accepted. No borrowing unused per-seat quota in baseline; unused capacity may remain. External expiry/denial processing also bounded under pump work; pre-admission checks max16 candidate head examinations/tick (including blocked/denied), no repeated scanning; mandatory release blocked by limits interrupts rather than exceed. Game-owned quotas/cost/neutral reserve independently enforce and may be stricter; these Match candidates do not install or override Game limits. At four catch-up ticks max48 submission attempts theoretical, still separate actual CPU gate7.47. No measured frame guarantee.

### 7.28.14. Weighted costs (NET-SCH14)

**Принято:** Candidate ordinary work budget8 coarse units per seat per tick,16 total; release separate2 units per seat,4 total. Charge at least1 per attempt: simple held/aim/neutral1, bounded one-shot interaction/control2, ordinary structural edit4, larger approved compound operation conservative owner-reviewed cost class within8. Count, encoded size and semantic expansion bounds all checked; costs are scheduling weights, not CPU ms or Game physical cost. Never derive work solely from packet length, trust client cost, or query hidden topology in Match. Game owns actual owner-local preflight, affected-set/geometry/constraint limits and weighted queue contract6.13/16/24; if no safe class/actual Game feasibility gate, reject unsupported/tooComplex, do not split atomic Blueprint into hidden multi-tick work. Exact domain cost table and measured limits must be qualified stage9/11 and7.47/51; no new mandatory Game public API invented.

### 7.28.15. Overload (NET-SCH15)

**Принято:** Use existing queue pressure and runner debt guards; bounded expiry, deny new work rather than overwrite accepted discrete or skip logical tick. If budget unavailable defer only before Game submit with current absolute deadline; Game rejection not silently requeued. Required safety/receipt capacity unavailable triggers explicit fault/interruption; don't use pressure to alter Game rate, rules, resource cost, scope or physics precision. No work-unit quota promise under actual heavy physics; if shared elapsed/debt exceeds100ms interrupt per7.25, no silent clamp. Game unexpected batch integrity failure stops owner, no partial claimed commit or replay.

### 7.28.16. Conflict examples (NET-SCH16)

**Принято:** Illustrate two valid same-tick removes, competing budget and same socket placement, seat grant vs held input, and simultaneous combat. First admitted structural action can alter current facts; second revalidates at P2, may reject. Control revision invalidates old request even if earlier visible. Simultaneous damage/energy arbitration follows Game phase-specific rules, no winner solely by packet order. Separate ticks ordered by actual commit; no rewind to claimed earlier client time. Scoped results only, no hidden opponent commands or global sequence gaps.

### 7.28.17. Lifecycle and recovery (NET-SCH17)

**Принято:** On interruption/rebind/full incarnation/epoch change stop ordinary dispatch, invalidate current actionContextRef and old input lease, retire known unsubmitted operations with explicit evidence; Game-submitted pending commands remain owned and need explicit safe policy7.42/43, never blindly cancel/replay. High-water and actual historical outcomes retained for surviving run. No resume catch-up of elapsed debt or previous input samples, fresh press/authorized context. If cannot reconcile accepted pending/required neutralization without violating Game FIFO, fail closed; no fabricated result.

### 7.28.18. Observability and handoff (NET-SCH18)

**Принято:** Collect bounded per-seat counts of staged/admitted/denied/expired, local authority queue age, Game admission tick, committed outcome latency, work units, count cap, release failures and runner debt; unknown distinct zero, no remote timestamps treated as exact one-way delay, no hidden command/global ID logs. Test fairness with equal backlog and asymmetric arrival, same-seat causal barriers, cutoff, budget head blocking, expiry, catch-up, conflict, Game rejection and rebind. No runtime implementation/tests; static fixtures only. 7.29 results and input recovery next; 7.40 fairness, 7.47 feasibility, 7.49 schemas, 7.51 tests.

## 4. Scheduling flow

```mermaid
flowchart TD
 P[Player causal occurrence order] --> W[Protocol eligible heads and wire sequence]
 W --> A[Authority validated per-seat candidate queues]
 A --> C[Bounded pump cutoff]
 C --> R[Alternating eligible seat heads and budget]
 R --> G[Game submitCommand at idle boundary]
 G --> F[Game FIFO and P0 seal]
 F --> E[P2 current-state execution and P3 held sample]
 E --> K[P11 actual committed outcome]
```

Data flow, not import graph. No Game network roles, remote clock or external targetTick. Core only technical bytes; Match scheduler owns fixed external queue and genuine action context, Game owns actual FIFO. Authority time runner from 7.25: at most four committed steps per callback, max100ms shared admitted debt, explicit interruption rather than clamp-continue. No new step owner or step without time due. Freeze validated candidate cutoff before first step, no unbounded re-drain between steps. Bounded authority-origin safety work checked at each boundary. Actual late incoming frames wait next eligible pump; no cross-route global arrival time.

| Stage | Ordering fact |
| --- | --- |
| Player occurrence | local semantic causal order, original aim/control context |
| Wire seq | exact current binding direction order |
| Discrete ordinal | per run+participant replay fence |
| InputRevision | current approved stream freshness |
| Authority scheduler | actual selected eligible per-seat head |
| Game FIFO | private actual accepted admission order |
| P11 | committed outcome and completed tick |

Do not use any one identifier as substitute for another. Independent service messages not gameplay FIFO entries. Control priority only among causal eligible heads. No mandatory new wire causal field: same-route command order and explicit local barriers; if a future dependent contract needs more than that, review registry7.49 rather than assume. Discrete first offer FIFO unchanged from7.23. Invalid or expired known unsubmitted work gets explicit bounded terminal evidence where required, never silent skip of accepted command. 

## 5. Tick assignment and deadlines

If completedTick=k and an eligible command is accepted by Game in ready boundary, intended execution transition k→k+1. External queued status does not promise particular tick. Authority may defer before submit within absolute owner deadline. No lockstep, client-selected tick, added baseline fixed delay, backdated execution or rollback. TimingHint omitted in baseline 501/502. Unknown clock estimate not rejection reason. Host local latency advantage explicit7.40.

| Candidate local timer | Policy |
| --- | --- |
| player unsent discrete | 250ms from local occurrence |
| authority unsubmitted discrete | 250ms from first validated Match receipt sample |
| authority unsubmitted ordinary held level | 100ms from validated receipt |
| held send opportunity | 30Hz |
| required neutralization | urgent next eligible safe boundary; unresolved safety failure interrupts |

Use own monotonic source, absolute deadline, equality expired; recheck current route/context and age at each dispatch. No remote timestamp comparison or extending by retries. Unsent before accepted offer known notSubmitted; authority record expired before Game call known external rejection. Transit age unknown; no end-to-end 250ms freshness guarantee. Valid late current action next eligible tick, stale context/target rejected. Once Game accepted, no external expiry, cancel or retry. Game owns pending continuation, execution and actual committed result. Continuous expiry and authority hold lease/heartbeat exact design7.29; do not assume dropping stale packet neutralizes existing Game state.

## 6. Arbitration and candidate budgets

For nextTick odd start creator seat, even start guest seat; then alternate eligible head attempts, skip unavailable seat. Fixed semantic roster order, not Game team/ownership. No work borrowing in baseline. A budget-blocked head blocks its own successors, not other seat. If required release cannot be handled without violating FIFO, explicit fence/interruption rather than reorder. No claim this eliminates wall-clock host advantage. Actual Game accepts in order of submit calls; accepted earlier work never reordered. Candidate weights are abstract scheduling units, not physical estimates.

| Bound | Per participant / tick | Aggregate / tick |
| --- | ---: | ---: |
| ordinary submit attempts | 4 | 8 |
| ordinary work units | 8 | 16 |
| safety release submit attempts | 2 | 4 |
| safety release work units | 2 | 4 |
| all submit attempts | 6 | 12 |
| candidate head examinations (including blocked/denied) | shared | 16 |

One examination may lead to one submission; count actual attempts even if Game rejects. No busy scanning, cap mandatory safety work too; inability to represent required safety interrupts. These Match limits do not override Game independent count, bytes, weighted operation and neutral reserve. No extra unbounded scheduling ledger: discrete32 pending/128 terminal, pending semantic payload64KiB per participant, held/release max8 unsubmitted occurrences (2 positions reserved for release) within bounded validated work. Existing 256KiB/256 pending and128KiB/128 receive custody, actual copies tracked separately. At four catch-up steps theoretical 48 Game submission attempts, not measured CPU capacity. Expiry/denial work also counts against bounded pump. 

| External weight | Example | Qualification |
| --- | --- | --- |
| 1 | simple complete held / aim / neutral | exact approved semantic leaf |
| 2 | bounded one-shot interaction/control | owner-defined shape and cost class |
| 4 | ordinary structural edit | current owner preflight mandatory |
| up to 8 | explicitly supported bounded compound operation | reviewed class and actual Game cost gate |

No automatic classification of arbitrary Blueprint as weight8. If unknown or exceeds supported class, explicit unsupported/tooComplex before submission; Game owner still independently validates topology affected-set, expansion, geometry, constraint/resource and technical cost. No packet-byte-only estimate or peer-supplied cost. No splitting declared atomic operations into implicit multi-tick batches. Exact measured domain cost matrix and caps remain feasibility gate7.47/51 and implementation stages; no new Game API required by this design.

### Static ordering fixtures

Synthetic A1/A2 structural weight4, A3 held weight1, B1–B3 interaction weight2. Only ordinary eligible FIFO heads, no actual Game calls or network. 
| Next tick | Initial priority | Selected attempt order | Remaining |
| ---: | --- | --- | --- |
| 121 | creator/A | A1 → B1 → A2 → B2 → B3 | A3 |
| 122 | guest/B | B1 → A1 → B2 → A2 → B3 | A3 |
| 121, A2 weight8 | creator/A | A1 → B1 → B2 → B3 | A2, A3 |

Third case A1 consumes4, A2 cannot fit remaining4; do not bypass A2 for A3. B continues independently. Actual Game rejection still consumes scheduler attempt and reserved coarse work charge. These arithmetic fixtures show selection policy only, not runtime, fair gameplay or cost verification.

## 7. Causal examples and domain effects

| Input sequence / conflict | Required policy |
| --- | --- |
| aim L → click → aim R | retain click semantic aim/target; no cross-barrier coalesce |
| held level A → equivalent level B, no dependent action | replace only if approved complete semantics prove equivalence and both unsubmitted |
| press/release meaningful tap | preserve defined transitions or approved discrete action; no silent loss |
| release after already Game-accepted action | no reorder; ordinary domain FIFO and P3 final held state |
| old control after grant changes | binding revision and current Game rules reject or neutralize |
| A removes part then B removes same part | B revalidates actual P2 facts, no unconditional success |
| competing socket/budget | Game decides actual geometry, permission, cost and operation ordering |
| simultaneous damage/energy effects | Game phase-specific arbitration and settlement, not packet-order winner |
| pause/recovery | no hidden tick or old input replay |

Mandatory safety reserve is not permission to leapfrog already accepted Game commands. On control revocation cancel only known unsubmitted stale predecessors with explicit evidence. Accepted commands belong Game; if mandatory release cannot be safely admitted before progression, stop at coherent boundary and resolve via7.29/42/43. Successfully queued release not proof committed neutral. Game independently neutralizes revoked domain binding, not unrelated controls/automation. Paused Game does not accept commands. No external bypass, no fabricated outcome.

## 8. Ownership and verification

Candidate match/authority/command scheduler, match/player/input causal queue, protocol eligibility ports, existing runner and Game public API. No new root area, dependency, transport/game imports or implementation. Game-owned FIFO, domain cost and P11 untouched. Candidate diagnostics bounded per-seat counts, actual local admission wait, Game admission tick, result timing, cost units, release failure, debt; no hidden command IDs or raw payload. 

| Scenario | Required later oracle |
| --- | --- |
| equal backlog, alternating tick parity | deterministic eligible seat order |
| asymmetric arrival / host-local faster | no invented equality or global timestamp sort |
| same-seat expensive blocked head | no overtaking |
| causal continuous/discrete/release barriers | no cross-barrier coalescing |
| ingress after cutoff / catch-up | no midstep admission or repeated discrete |
| expired before submit / accepted afterward | known rejection vs actual Game-owned pending |
| count/work/queue full including denied calls | bounded attempts, no unsafe retry |
| two conflicting structural commands | actual P2 revalidation and P11 outcome |
| release reserve exhausted | stop/fault/interruption, no silent active input |
| oversized expensive Blueprint | no blind split, actual Game feasibility |
| shared debt and P11/projection failure | no skipped/replayed tick |
| rebind/rebase/old lease | no old work replay; historical result preserved |
| Solo | existing direct path, no protocol scheduler |

Three static selection fixtures and arithmetic checked. No actual runtime, device/network or Game performance test. Numerical policy provisional, 7.29 exact results/input recovery, 7.40 fairness, 7.47 measured cost/transport feasibility, 7.49 final schemas and 7.51 verification architecture. 

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-SCHR01 | Client-provided target tick or clock decides authority order | Critical | 7.40/51 |
| NET-SCHR02 | Lockstep or artificial delay accidentally stalls every tick | Critical | 7.51 |
| NET-SCHR03 | Transport callback submits during protected Game phase | Critical | 7.48/51 |
| NET-SCHR04 | Ingress after cutoff enters already sealed batch | Critical | 7.51 |
| NET-SCHR05 | Protocol priority overtakes same-seat dependent intent | Critical | 7.24/51 |
| NET-SCHR06 | Global cross-route arrival order invented | Critical | 7.51 |
| NET-SCHR07 | Creator always selected first at same tick | High | 7.40/51 |
| NET-SCHR08 | Round robin mistaken for latency fairness | High | 7.40/52 |
| NET-SCHR09 | Blocked head skipped for cheaper same-seat successor | Critical | 7.51 |
| NET-SCHR10 | Game FIFO reordered after admission | Critical | 7.51 |
| NET-SCHR11 | Game rejection resubmitted as same operation | Critical | 7.29/51 |
| NET-SCHR12 | Expiry after Game acceptance cancels pending domain operation | Critical | 7.29/51 |
| NET-SCHR13 | Local age limit claimed as end-to-end freshness | High | 7.37/52 |
| NET-SCHR14 | Late valid command backdated or causes unapproved rollback | Critical | 7.40/51 |
| NET-SCHR15 | Held coalescing crosses click/release or loses tap | Critical | 7.29/51 |
| NET-SCHR16 | Old revision or binding reactivates held control | Critical | 7.29/42 |
| NET-SCHR17 | Neutralization reserve becomes priority leapfrog | Critical | 7.29/51 |
| NET-SCHR18 | Required release fails but runner advances silently | Critical | 7.29/43 |
| NET-SCHR19 | Extra scheduler queue bypasses pending ledger | Critical | 7.46/47 |
| NET-SCHR20 | Rejected attempts escape per-tick work budget | Critical | 7.46/51 |
| NET-SCHR21 | Budget units treated as proven CPU cost | High | 7.47/52 |
| NET-SCHR22 | Complex Blueprint admitted from wire size alone | Critical | 7.35/47 |
| NET-SCHR23 | Atomic structural operation split implicitly across ticks | Critical | 7.51 |
| NET-SCHR24 | Overload alters dt/game rules or discards shared debt | Critical | 7.43/51 |
| NET-SCHR25 | Match declares conflict winner instead of Game | Critical | 7.51 |
| NET-SCHR26 | Recovery replays old accepted command or held input | Critical | 7.42/51 |
| NET-SCHR27 | Historical outcome or hidden global correlation leaked | Critical | 7.45/51 |
| NET-SCHR28 | Static examples treated as runtime or measured proof | High | 7.51/52 |

All open; prior NET-CMDR, NET-RELR, NET-QUER and other risks retained.

## 10. Handoff

18 decisions, 28 risks (23 Critical, 5 High). Selected next eligible tick, no artificial delay, pump cutoff, per-seat causal FIFO and alternating first eligible seat, bounded candidate count/work budgets, known local expiry and mandatory release reserve without leapfrog. Actual Game cost model, exact input hold lease/neutralization, receipt schema and practical fairness open. Next 7.29 — Command Results & Input Recovery, final Time & Command Synchronization substep. No implementation, dependencies, prototypes, provider activation, deployment, Blind writes or stage8.
