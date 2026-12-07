# Rivet Paradox — Command Results & Input Recovery

## 7.29 — Command Results & Input Recovery

**Date:** 2026-12-07  
**Status:** outcome and input lease design; safe continuation after expired active control requires Game release evidence, actual runtime validation open.  
**Baseline:** djakuzi/build-and-break main ad2d3c256300b57cabc632f552d81c6d00eff936.  
**Plan:** [Networking plan](00-networking-plan.md), [Registry](20-message-contracts-and-registry.md), [Reliability](23-reliability-and-idempotency.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Time](25-network-time-architecture.md), [Clock](26-clock-synchronization.md), [Command admission](27-command-routing-and-admission.md), [Scheduling](28-command-scheduling-and-ordering.md).

## 1. Evidence and scope

Read actual RP 7.23/27/28, 7.20/11 and [6.13 Participants Commands Events](../06-architecture/13-participants-commands-and-events.md), [6.18 Machines](../06-architecture/18-machines-and-mechanical-systems.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md). Game owns held control, domain revocation and FIFO; admission is not execution, P3 samples final held state, P11 commits scoped outcomes. Release reserve does not guarantee admission or successful P2 execution. 7.27 actual saved CommandRef uses requestId and actionContextRef, not a new observation-history token. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only at a82b73ed1be0b34e2282e6b9719ec0ddbba34796 emphasizes important results and ending active controls on loss. RP does not adopt mandatory prediction replay or generic snapshot ACK. Project-specific design; no implementation, dependency, prototype, runtime test, provider activation or deployment.

## 2. Decision register

| ID | Topic | Policy |
| --- | --- | --- |
| NET-INP01 | Evidence model | Explicit discrete outcome and separate held evidence |
| NET-INP02 | Command reference | Preserve actual saved CommandRef |
| NET-INP03 | 601 admission | Closed discriminated admission evidence |
| NET-INP04 | 602 committed result | Actual P11 scoped terminal fact |
| NET-INP05 | 603/604 status | Read-only exact reference and truthful unknown |
| NET-INP06 | Result observation | Monotonic evidence merge, independent from snapshots |
| NET-INP07 | Result resources | Existing ledger and deadlines retained |
| NET-INP08 | Held control | Finite owner-defined complete semantic levels |
| NET-INP09 | Lease contract | New inputLeaseRef scoped to authorized stream |
| NET-INP10 | 605 input status | Add one explicit candidate protocol contract |
| NET-INP11 | Refresh | Complete level refresh, not repeat Game effect |
| NET-INP12 | Lease timing | Authority-owned monotonic expiry |
| NET-INP13 | Revision fence | Expiry and release close lease, do not revive from queued bytes |
| NET-INP14 | Neutralization plan | Use exact approved Game semantic release, not network API |
| NET-INP15 | Safe tick gate | No unproven neutralization as precondition to continuing |
| NET-INP16 | Recovery | Fresh lease after coherent safety and state refresh |
| NET-INP17 | Held resources | Bound stream storage and control traffic |
| NET-INP18 | Verification | Static evidence and block closure |

## 3. Decisions

### 7.29.1. Evidence model (NET-INP01)

**Принято:** Retain NET-REL01/02 and actual NET-CMD14/15: local intent, transport acceptance/settlement, externalQueued/externalRejected, gameAccepted/gameRejected, committed applied/executionRejected, observation and unknown are distinct. Game accepted FIFO not effect. Applied may mean valid no-op or initiation, never guarantee physical target or later process success. Unknown observer knowledge not authoritative rejection. No general ACK or state diff inferred as command success.

### 7.29.2. Command reference (NET-INP02)

**Принято:** Use exact 7.27 commandRef {operationOrdinal, requestId}, canonical 128-bit nonce and safe ordinal per surviving Run+participant. Private mapping to actual Game scoped participant-local correlation and incarnation/timeline; no global command allocator, SDK ticket or opaque Game token on wire. Retained duplicate exact original semantic identity only, status-only after accepted discrete; preserve high-water across rebind/rebase. Conflicting retained ref faults; retired detail unavailable is unknown, not permission to retry.

### 7.29.3. 601 admission (NET-INP03)

**Принято:** 601 CommandAdmission current R, seq, commandRef, stage discriminant externalQueued | externalRejected | gameAccepted | gameRejected. externalQueued no promised tick; externalRejected requires actual no-submit proof and closed safe reason; gameAccepted contains earliestEligibleTick from actual Game admission, not execution; gameRejected contains scope-safe Game admission reason. No optional mega-record, no global Game ID. Stage progression monotonic, duplicate identical evidence no-op, contradictory terminal evidence faults. If queued notification superseded by stronger proven stage before offer, may omit intermediate notification only if no semantic obligation lost; never drop terminal denial.

### 7.29.4. 602 committed result (NET-INP04)

**Принято:** 602 CommandResult current R seq, commandRef, original publicationEpoch, completedTick, outcome discriminant applied | executionRejected, closed approved scope-safe per-kind result or denial. Only actual Game committed execution outcome, not pre-submit rejection or fabricated failure on fault. Historical epoch/tick retained after authorized rebase; not current state assertion. Reserve required compact receipt before irreversible work/P11; Game prepares required scoped artifacts per6.13/27. Result cap8192 incl header, existing ledger detail2KiB candidate; if required evidence cannot fit approved compact representation, explicit feasibility fault before effect where possible, no silent truncation or fake result.

### 7.29.5. 603/604 status (NET-INP05)

**Принято:** 603 CommandStatusRequest commandRef only; 604 CommandStatus echoes ref and exact discriminated evidence: externalQueued, externalRejected, gameAccepted, gameRejected, committedOutcome (same fields as602), retiredOutcomeUnavailable, notRecordedAtObservation, authorityOutcomeUnknown. Scope actual original participant/run, current authorized route; no new ledger allocation or effect. Above high-water observation not future guarantee, retired ordinal never executable. Unknown authority fault not proof rejection. Status replay same known immutable receipt, no new mutation or ACK loop. Active and explicitly eligible recovering route only; no preadmission.

### 7.29.6. Result observation (NET-INP06)

**Принято:** Player retains bounded pending logical refs and terminal read model, accepts only exact expected current source/context and matching ref. Stronger verified terminal evidence can resolve local unknown, never downgrade terminal to queued, never create pending from unsolicited result; historical receipt can resolve exact retained pending after authorized rebind. No automatic command replay or optimistic canonical mutation. Snapshot applied evidence independent; state may precede/follow result. No generic result ACK required, status query and retained ledger provide bounded recovery, not eventual guarantee. App pending/confirmed/rejected/unknown, no duplicate reactions.

### 7.29.7. Result resources (NET-INP07)

**Принято:** 32 pending/128 terminal per participant, terminal detail <=2KiB logical per record, aggregate512KiB terminal plus128KiB pending metadata, pending semantic payload64KiB per participant from7.27; actual copies separate. Terminal retention min(120s, capacity eviction), pending not silently evicted. Observation10s candidate, max2 status retries 1s then2s within absolute deadline only continuous route; after accepted uncertain settlement fence route per NET-SEQ08. Status rate candidate2/s burst2 per participant, separate ingress bounds7.46. No persistence or host-loss recovery. Retained outcomes and high-water not reset by input lease changes.

### 7.29.8. Held control (NET-INP08)

**Принято:** Game6.13/18 holds control until changed or revoked, samples final direct state P3; no per-render or per-tick fake discrete repeat. Match owns desired, validated received, Game-admitted and actually committed level separately for fixed approved binding/stream. Neutral value is domain-specific (not universal numeric zero, brake/coast may differ); no direct actuator mutation, no reset unrelated automation or other participant. One primary direct binding per participant baseline, finite approved channels and stream keys, not arbitrary peer allocation.

### 7.29.9. Lease contract (NET-INP09)

**Принято:** Refine 502/503 (NET-CMD08) with authority-issued unpredictable canonical16B inputLeaseRef, separate from actionContextRef and Game binding revision. Authority owns per-stream current lease for actual seat/run/binding generation/current control binding revision and valid actionContextRef. InputRevision starts1 per new lease, positive safe integer monotonic, no wrap; old ref never reopens. New lease only actual current permission and verified neutral/no active held state at eligible boundary. Initial lease grant after activation and available control, no held input before grant; no effect from merely issuing ref. Reference not authentication, actual route and Game permissions required.

### 7.29.10. 605 input status (NET-INP10)

**Принято:** Reserve ID605 InputStatus A→P, R, Critical<=2048B. One stream status per frame, exact actionContextRef/inputStreamRef/inputLeaseRef where current, discriminants offeredNeutral, received, gameAccepted, committedLevel, neutralizationRequired, neutralCommitted, leaseRevoked, rejected; exact revision only when applicable, committedTick/epoch only actual committed evidence, safe reason where defined. No lease secret in logs, no entire held map. Status revision is evidence about exact/latest represented sample, not cumulative proof of all earlier revisions. No per-sample mandatory ACK baseline: grant/revoke/required release outcome mandatory, changed committed level/status may coalesce only independent unsent evidence or recover via authorized state metadata, no silent loss of required safety facts. Exact leaf schemas7.49. Registry grows from71 to72 candidates, 605 not runtime enabled.

### 7.29.11. Refresh (NET-INP11)

**Принято:** Player sends current complete authorized level with fresh inputRevision on changed input and periodic unchanged refresh, max30Hz overall opportunity and candidate50ms refresh interval while active/nonneutral. No catch-up burst, no stale physical press replay after focus loss. 502 unchanged refresh updates lease only after actual authority validation and eligibility at safe boundary; if exact current known committed level, no pending dependent occurrence or changed binding and domain equivalence proven, omit new Game submit (lease evidence only, not new Game commit). Otherwise use ordinary semantic Game admission and actual P11 outcome. Neutral idle stream no periodic refresh required; first active sample requires current offered lease and fresh eligible local intent. Separate 503 critical reserve.

### 7.29.12. Lease timing (NET-INP12)

**Принято:** Candidate active lease deadline first/new eligible validated sample receipt time +250ms, not player timestamp, no remote renewal claim. At authority safe dispatch require original receipt age<100ms (NET-SCH09), current lease and now<previous deadline when active; only qualifying sample extends deadline to receipt+250ms, never later dispatch+250. Duplicate/older, rejected/stale/invalid sample, probe, discrete command, status or transport heartbeat never renew. Check before every due step and on wakeup/lifecycle, equality expires. If lease first offered neutral, no active deadline until valid nonneutral submission; pending possible activation treated conservatively as active risk. Delay before receipt unknown; candidate expiry not guaranteed physical key-release latency. No timers in Game.

### 7.29.13. Revision fence (NET-INP13)

**Принято:** On explicit valid 503, authority expiry, input context revocation or connection interruption fence old lease immediately, stop accepting active refreshes and cancel known unsubmitted stale held work with explicit evidence. Preserve earlier required causal discrete work unless independently invalidated by current owner policy, never reorder accepted FIFO. Late same-lease 502/503 cannot reactivate; exact duplicate release status may return known evidence without new effect, unknown old refs cannot allocate. Same-context transport recovery does not revive old input lease. New ref only after actual neutral evidence/current eligible authorization and fresh activation; player flushes local held cache and requires fresh press after grant. Cannot prove remote hardware event honesty.

### 7.29.14. Neutralization plan (NET-INP14)

**Принято:** Authority tracks actual current binding and potential active level including accepted pending updates, not just last committed. On expiry/release create bounded safety work using genuine still-valid authority token and exact affected control channel; use ordinary approved Game neutral command under same semantic participant, no invented disconnect API or privileged ECS patch. Game-owned domain revocation may independently prove neutral for affected binding; if revoked, do not regenerate old token or neutralize new unrelated binding. Reserve and respect FIFO and 7.28 safety attempts/work, no priority leapfrog. 503 maps to exact approved release semantics and revision; owner-generated expiry action has private safety identity, not forged peer packet.

### 7.29.15. Safe tick gate (NET-INP15)

**Принято:** Before next due tick after lease expiry/interruption, if affected held state may remain active, require either actual coherent Game evidence of neutral/revoked binding or approved Game domain release contract proven to guarantee neutral at P3 in next sealed batch (including all earlier accepted FIFO changes and P1/P2 conditions). Existing6.13 only guarantees admission and revalidation, not this stronger proof. Therefore baseline fail closed: if proof absent, stop shared runner at last coherent boundary; do not step solely to discover whether release succeeds, claim queued release neutral, or bypass Game. If a release is processed during otherwise permitted active tick before expiry, observe actual P11 result; rejection while safety unresolved fences progression before next tick. Future verified ordinary release transition may permit bounded safe next tick only with explicit domain contract and test; until then unresolved expired active control may force match termination rather than resume. No new Game API or rule installed. 7.42/43 must reconcile pending FIFO and paused admission; no hidden cleanup tick.

### 7.29.16. Recovery (NET-INP16)

**Принято:** On local blur/menu/lock loss disable affected input and send best-effort 503 using old still-valid ref, do not claim delivered. On transport interruption both actual authority safety and local fencing, no automatic reconnect replay. Recovery gate requires authorized current binding, Game pending FIFO reconciled without replay/cancel bypass, actual safe neutral/revoked state for affected control, full scoped refresh and fresh action context as needed, eligible activation under7.42/43, then new lease offered and fresh press. If Game paused and cannot admit required neutral safely, remain interrupted or close; no silent tick/time advance. Host-local same protocol plus authority safety; Solo existing6.33 unchanged.

### 7.29.17. Held resources (NET-INP17)

**Принято:** Candidate one primary direct binding, at most4 explicitly approved stream records per participant (actual domain catalog may be stricter); <=8 unsubmitted held/release occurrences including2 release positions, per7.28 ordinary4 attempts/8 units + release2 attempts/2 units per seat per tick, aggregate caps unchanged. Refresh 50ms nominal active stream shares30Hz total; if multiple active streams cannot renew under cap, qualify grouping/stream count before enable, do not extend deadline silently. Initial baseline at most one simultaneously refreshed complete stream per participant unless measured policy proves feasible. No unbounded per-revision history; current received/admitted/committed markers and bounded in-flight Game correlation records tied to accepted batch. 605 critical traffic bounded by actual changes, required evidence capacity reserve; rate/size measured7.47. No silent required release drop.

### 7.29.18. Verification (NET-INP18)

**Принято:** Check lost result/status, retired ordinal, reordered evidence, P11 fault, unchanged refresh without submit, stale lease/revision, expiry equality, delayed receipt, queued release vs committed, old accepted FIFO conflict, recovery neutral proof, host parity and Solo. Actual Game semantic release guarantee is explicit blocker for safe continuation after expiry; no real runtime/transport tests. Exact schemas7.49, recovery7.42/43, resource and device evidence7.47/51. Next7.30 State Synchronization Architecture; no stage8.

## 4. Result contracts

All current R context and seq, actual direction. IDs601–604 unchanged; 605 newly reserved. Logical variants, not final runtime schemas. CommandRef exactly {operationOrdinal, requestId}. No Game global correlation on wire.

| ID | Type | Direction/class | Cap B | Logical payload |
| ---: | --- | --- | ---: | --- |
| 601 | CommandAdmission | A→P Critical | 2048 | commandRef, discriminated externalQueued/externalRejected/gameAccepted/gameRejected |
| 602 | CommandResult | A→P Critical | 8192 | commandRef, publicationEpoch, completedTick, applied/executionRejected with scoped result |
| 603 | CommandStatusRequest | P→A Control | 2048 | exact commandRef |
| 604 | CommandStatus | A→P Critical | 8192 | commandRef, known stage/committedOutcome/retiredOutcomeUnavailable/notRecordedAtObservation/authorityOutcomeUnknown |
| 605 | InputStatus | A→P Critical | 2048 | exact stream and current/retired lease reference, discriminated evidence |

Refines NET-MSG10/16, NET-CMD08/14 and NET-REL10–12. Registry count becomes72 preliminary entries (71+1), no runtime enable. 601 earliestEligibleTick only gameAccepted; denial only closed safe reason and actual evidence. 602 actual committed execution, not external denial. 604 known stage fields same evidence as601/602, unknown variants have no fake commit tick. Historical receipt retains original publicationEpoch. 605 exact variant fields per owning leaf; offeredNeutral includes current context/stream/lease, received and gameAccepted exact revision, committedLevel/neutralCommitted actual epoch/tick and allowed scoped level evidence, neutralizationRequired/leaseRevoked/rejected exact safe state/reason. No arbitrary optional fields. Mandatory grant/revoke/safety evidence, no generic ACK for each held refresh. Status on recovering route limited to exact authorized policy7.42/49; 605 normal active and narrowly eligible recovery status only after policy finalization. 502/503 add inputLeaseRef; no new gameplay command, timingHint omitted. Final actual sizes/schema7.49.

```mermaid
sequenceDiagram
 participant P as Player
 participant A as Authority Match
 participant G as Game
 P->>A: 501 exact commandRef
 A-->>P: 601 externalQueued
 A->>G: submitCommand once
 G-->>A: actual admission
 A-->>P: 601 gameAccepted
 G->>G: P2 then P11
 G-->>A: scoped committed outcome
 A--xP: 602 lost
 P->>A: 603 same commandRef
 A-->>P: 604 known result or explicit unknown
```

No repeated Game submit. Player stage merge monotonic; exact retained outcome may resolve unknown, delayed intermediate cannot overwrite terminal. App observes distinct local, admitted, committed and unknown. No state-diff causal inference. 32 pending/128 terminal per participant, 120s or capacity eviction, high-water lifetime; 10s observation, <=2 status retries at1s/2s within deadline; 2/s burst2 status candidate. Actual required compact record <=2KiB logical candidate despite8KiB frame ceiling; no silent truncation. No persistent authority recovery. Actual Game correlation bound privately to incarnation/timeline and external ref.

## 5. Input lease and timing

Conceptual wire refinement only:
```ts
interface iHeldLeaseRef {
  readonly actionContextRef: tActionContextRef;
  readonly inputStreamRef: tInputStreamRef;
  readonly inputLeaseRef: tInputLeaseRef;
}
```
502 includes lease refs, inputRevision, approved complete desiredSemanticInput; 503 same refs/revision plus closed neutralizationKind. Authority grant inputLeaseRef random16B, scoped actual seat/run/connection generation/control binding revision/current actionContextRef; Game never sees lease. One current lease per approved stream. New revision starts1, monotonic positive safe integer no wrap. No arbitrary stream map. Old ref never reopens. New lease offered only current authorized neutral/revoked-safe state, fresh local intent after grant. Current neutral idle no periodic refresh. Active risk includes admitted but not yet committed active level.

| Candidate | Value |
| --- | --- |
| aggregate held send opportunities | 30Hz / participant |
| unchanged active complete refresh | 50ms nominal |
| validated sample freshness before dispatch | strictly <100ms |
| active lease | 250ms from original validated receipt |
| unsubmitted held/release occurrences | 8 per participant, 2 release reserved |
| stream records | <=4 approved per participant, baseline one simultaneously refreshed stream |
| release attempts/units | 2/2 per seat per tick, separate existing ordinary budget |

A refresh extends only from original receipt time, after safe eligibility validation; not from dispatch, sender time, duplicate or heartbeat. If exact committed value and no dependent pending work, proven equivalent unchanged refresh needs no new Game submit, no new committed claim. Otherwise ordinary Game admission and P11. No stale or rejected sample renews. Check deadline before every due tick and on wakeup; equality expires. Transit age unknown, no hard real-time key-release guarantee. Two active streams at20Hz each exceed30Hz aggregate; do not enable without reviewed grouping/feasibility. No unbounded revision history, bounded in-flight Game correlations, distinct desired/received/admitted/committed markers.

Static deadline fixtures, assume current valid lease, monotonic ms:
| Receipt | Dispatch | Prior deadline | Revision / last | Renewed deadline |
| ---: | ---: | ---: | --- | --- |
| 1000 | 1030 | 1250 | 2/1 | 1250 |
| 1100 | 1200 | 1250 | 3/2 | reject/no renewal |
| 1240 | 1250 | 1250 | 3/2 | reject/no renewal |
| 1100 | 1120 | 1250 | 2/2 | reject/no renewal |
First sample extends to1250 (same deadline in this example); dispatch at age100 or at previous expiry rejects, repeated revision rejects. Arithmetic only.

## 6. Safety and recovery

```mermaid
stateDiagram-v2
 [*] --> offeredNeutral
 offeredNeutral --> activeRisk
 offeredNeutral --> fenced
 activeRisk --> activeRisk
 activeRisk --> fenced
 fenced --> neutralProven
 fenced --> interrupted
 interrupted --> neutralProven
 interrupted --> closed
 neutralProven --> retired
 retired --> [*]
 closed --> [*]
```
7 reachable states, 9 edges including activeRisk self-refresh. New lease is new graph instance, never transition retired back to active. Lease expiry/503/invalid binding/interruption fences active samples. Known unsubmitted stale work explicitly retired; accepted Game FIFO preserved. Actual domain revocation may prove neutral for affected binding. Otherwise ordinary source-independent neutral command using genuine current authority capability, no privileged mutation, no unrelated automation reset.

**Blocking condition:** 6.13 guarantees neither successful release admission nor successful P2 release execution. If active control might remain and required neutral proof absent after expiry/interruption, stop shared runner before next tick. Only a reviewed Game release contract guaranteeing neutral at P3 in next sealed batch (including prior FIFO and boundary changes) could permit a safe next tick; no such proof exists now. No hidden cleanup tick, no assuming queued release means neutral, no bypass or new Game API. If ordinary release processed during otherwise permitted active tick, observe actual P11; unresolved failure blocks next progression. 7.42/43 must reconcile this with pause, pending FIFO and recovery; fail closed/terminate if no safe path. This is a deliberate safety tradeoff, not proof of seamless reconnect.

On blur/menu/lock loss local input fences, best effort 503 original valid lease; no delivery claim. Authority expiry independent of guest release. Rebind preserves semantic ledger, invalidates old leases; same-context technical repair also invalidates active input. Recovery: actual safe neutral/revoked proof, reconcile Game-owned pending work without replay, full scoped refresh, fresh eligible context/activation and new lease, fresh press. Host-local identical protocol and authority safety; Solo existing direct6.33 unchanged. No network clock or expiry timer in Game.

## 7. Ownership and verification

Match authority command results/held safety owner, Player input and result read models, protocol contracts, existing runner gate. Core neutral clock/transport/input; Game owns ordinary semantic command, held state and scoped outcome. No new root area or dependency. Candidate files resolved7.50. Safe diagnostics counts, ages, lease stage, expiry, release evidence and unknown, no raw IDs or payload. 

| Scenario | Required later oracle |
| --- | --- |
| lost 602 / 603 duplicate / retired ref | same known evidence or unknown, no repeat effect |
| late queued receipt after terminal | no downgrade |
| P11 fault or postcommit delivery failure | actual evidence only, no replay |
| unchanged complete level refresh | no extra submit when proven equivalent |
| stale ref/revision/age/expiry equality | no renewal or reactivation |
| heartbeat or clock hint | no lease renewal |
| 503 lost and active lease expires | authority fences independent of player |
| queued release / P2 rejection / conflicting FIFO | no unproven neutral, stop before unsafe step |
| actual Game domain revocation | exact affected binding only |
| paused/rebound context | no hidden tick or cached key replay |
| result/605 reserve full | explicit fault, no silent mandatory loss |
| multiple active streams / actual network delay | measured feasibility and safe degradation |
| Local/Remote/Solo | common shared policy, no Solo protocol |

Four synthetic deadline cases and static graph checked; no actual runtime, browser, Game release proof or physical tests. All numerical limits candidate. 7.42/43 recovery safety gate, 7.47 workload/transport, 7.49 final registry, 7.51 tests.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-INPR01 | Transport accepted mistaken for actual command outcome | Critical | 7.51 |
| NET-INPR02 | Applied implies physical target achieved | High | 7.49/51 |
| NET-INPR03 | Global Game ID leaks hidden activity | Critical | 7.45 |
| NET-INPR04 | Unknown or evicted result permits repeat execution | Critical | 7.51 |
| NET-INPR05 | Terminal result overwritten by delayed admission | Critical | 7.51 |
| NET-INPR06 | Postcommit send loss rolls back/repeats step | Critical | 7.51 |
| NET-INPR07 | Unsolicited status creates operation | Critical | 7.46 |
| NET-INPR08 | Required compact result cannot fit ledger | Critical | 7.47/49 |
| NET-INPR09 | Snapshot change falsely confirms command | Critical | 7.36/51 |
| NET-INPR10 | Held refresh repeatedly submits effect | Critical | 7.51 |
| NET-INPR11 | Duplicate/stale sample renews lease | Critical | 7.51 |
| NET-INPR12 | Player timestamp extends deadline | Critical | 7.45 |
| NET-INPR13 | Late old lease reactivates control | Critical | 7.42/51 |
| NET-INPR14 | Unknown stream allocates unbounded state | Critical | 7.46 |
| NET-INPR15 | Neutralization resets unrelated automation | Critical | 7.51 |
| NET-INPR16 | Queued release treated as committed neutral | Critical | 7.43/51 |
| NET-INPR17 | Expiry next step executes old held state without proven release | Critical | 7.43/51 |
| NET-INPR18 | Game FIFO reordered for safety release | Critical | 7.51 |
| NET-INPR19 | Paused Game stepped secretly to clear held input | Critical | 7.43/51 |
| NET-INPR20 | Old pending commands replayed after reconnect | Critical | 7.42 |
| NET-INPR21 | New lease resumes cached pressed key | Critical | 7.44/51 |
| NET-INPR22 | Transport heartbeat renews gameplay lease | Critical | 7.51 |
| NET-INPR23 | 605 cumulative status implies all revisions applied | Critical | 7.49/51 |
| NET-INPR24 | Mandatory safety receipt dropped under pressure | Critical | 7.47 |
| NET-INPR25 | Multiple stream refresh budget cannot meet lease deadline | High | 7.47 |
| NET-INPR26 | Expiry interpreted as guaranteed end-to-end key-release bound | High | 7.40/52 |
| NET-INPR27 | No verified Game release proof forces interruption/termination | Critical | 7.43/51 |
| NET-INPR28 | Static design presented as tested implementation | High | 7.52 |

All open; prior risks retained.

## 9. Time & Command Synchronization block closure

| Substep | Document | Design |
| --- | --- | --- |
| 7.25 | [Network Time](25-network-time-architecture.md) | independent clocks and authoritative tick |
| 7.26 | [Clock Sync](26-clock-synchronization.md) | bounded RTT/offset estimate |
| 7.27 | [Command Admission](27-command-routing-and-admission.md) | actual binding and action context |
| 7.28 | [Scheduling](28-command-scheduling-and-ordering.md) | causal FIFO and next eligible tick |
| 7.29 | this document | scoped outcomes and input lease safety |

18 decisions, 28 risks (24 Critical, 4 High). Block design complete after verified save, not implementation. Selected explicit result variants, new reserved605, inputLeaseRef and authority expiry, safe progression gate, fresh input after recovery. Unproven release guarantee, final schemas, actual limits and recovery remain open. Next 7.30 — State Synchronization Architecture. No source/dependency/prototype/provider/deployment/Blind changes or stage8.
