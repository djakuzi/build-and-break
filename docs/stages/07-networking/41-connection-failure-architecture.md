# Rivet Paradox — Connection Failure Architecture

## 7.41 — Connection Failure Architecture

**Date:** 2026-12-07  
**Status:** evidence-based failure detection and fail-closed safety design; actual browser/SDK liveness and safe neutralization qualification open.  
**Baseline:** djakuzi/build-and-break main 77f58bb22edd103b0bf62de7370c64e6389ec6d8.  
**Plan:** [Networking plan](00-networking-plan.md), [Transport](06-transport-abstraction.md), [Signaling](09-signaling-and-peer-discovery.md), [ICE](10-ice-stun-and-turn.md), [Connection lifecycle](11-connection-lifecycle.md), [Delivery](12-transport-delivery-and-backpressure.md), [Start](18-session-start-and-lifecycle.md), [Registry](20-message-contracts-and-registry.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Time](25-network-time-architecture.md), [Clock](26-clock-synchronization.md), [Input recovery](29-command-results-and-input-recovery.md), [Resync](36-state-validation-and-resynchronization.md), [Adaptation](37-latency-and-network-adaptation.md).

## 1. Evidence and scope

Reviewed RP 7.6/7/9–12/18–20/22/24–26/29/36/37 at baseline and existing design through7.40. 7.11 Core interruption window5s and cleanup wait2s, terminal native evidence dominates, same ref requires positive proof. 7.26 already supplies bounded active401/402/403; two missed probes are metric degradation, not disconnection. 7.29 exact eligible sample receipt+250ms lease with unresolved safe P3 neutralization proof. 7.36 state-only recovery requires intact ordered route. No new SDK capability claim, no runtime or provider tests, no Blind changes.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-FAIL01 | Failure model | Independent technical, protocol, liveness, readiness and safety evidence |
| NET-FAIL02 | Ownership | Core observes; Match owns policy; Game source-neutral |
| NET-FAIL03 | Failure taxonomy | Separate degraded, interrupted, terminal and uncertain evidence |
| NET-FAIL04 | Signaling and ICE | Healthy open route survives discovery outage |
| NET-FAIL05 | Application liveness | Reuse active traffic and existing 401/402/403 |
| NET-FAIL06 | Progress evidence | Current source/sequence and accepted semantic processing |
| NET-FAIL07 | Watchdog | Candidate 3s suspect / 5s silence gate |
| NET-FAIL08 | Transport and protocol failure | Terminal evidence dominates; uncertain accepted sequence fenced |
| NET-FAIL09 | Backpressure and partial failure | Escalate mandatory work independently of liveness |
| NET-FAIL10 | Input lease | Independent fast safety deadline |
| NET-FAIL11 | Safe tick gate | No unsafe tick or release-only hidden step |
| NET-FAIL12 | Local fences and retention | Preserve facts; retire only unsubmitted work |
| NET-FAIL13 | State machine | Separate liveness and route lifecycle; no automatic resume |
| NET-FAIL14 | Lifecycle communication | Existing lifecycle IDs and best-effort truth |
| NET-FAIL15 | Deadline composition | Independent owner absolute deadlines and generations |
| NET-FAIL16 | Cleanup and resources | Logical close distinct from actual disposal |
| NET-FAIL17 | Diagnostics and UX | Observed causes, separate status and no false certainty |
| NET-FAIL18 | Verification and handoff | Design only; explicit safety and recovery gates |

## 3. Decisions

### 7.41.1. Failure model (NET-FAIL01)

**Принято:** Compare native-only disconnect, periodic generic heartbeat, application progress watchdog and redundant heartbeat. Choose native/adapter observations plus bounded existing application evidence and independent Input Lease. Keep signaling/discovery, physical path, logical endpoint, binding continuity, Player readiness, session/run and Game safety distinct. No one boolean connected or inferred global consensus. Unknown remains unknown. No new registry ID (72 candidates), dependency or provider activation.

### 7.41.2. Ownership (NET-FAIL02)

**Принято:** Core adapter owns actual SDK/native state, current endpoint generation, logical interruption and physical cleanup. Match Session owns admitted remote group/route, Authority owns run progression and safety, Player owns local read/intent fences. One drain owner per endpoint and existing scheduler. Match receives sanitized neutral observations and invokes ordinary Game semantic release only where valid; no Game network callback, clock, peer identifier or disconnect API. Presentation/App receive owned safe status, not native objects.

### 7.41.3. Failure taxonomy (NET-FAIL03)

**Принято:** Discovery unavailable, candidate/STUN observations, native disconnected, failed/closed, peer leave, actual send/receive failure, mandatory queue stall, application silence, sequence/source/schema fault, state-only recoverable discrepancy, consumer readiness fault and Game integrity fault are distinct. High RTT, a single failed optional probe, missing optional cue, stale visual view or missing stats alone do not prove physical disconnection. Multiple axes may coexist; report most restrictive required action, retain safe cause categories and unknown actual root cause.

### 7.41.4. Signaling and ICE (NET-FAIL04)

**Принято:** Preserve7.9/10/11: partial/total signaling outage reduces new admission/rejoin capability, not established route by itself. Missing STUN response/candidate error not definitive path failure; no guessed NAT type. Current native failed/closed or expected channel closed terminal; disconnected observation fences immediately even if another axis connected/checking. Candidate pair change alone not semantic rebind if adapter proves same viable endpoint and context. No native restartIce, SDK private access, custom STUN heartbeat, extra provider probes or automatic fallback profile; replacement/re-admission7.42.

### 7.41.5. Application liveness (NET-FAIL05)

**Принято:** Active admitted remote R routes on both owners track actual validated current inbound progress; mandatory liveness opportunity uses existing 401 TimeProbe/402 TimeReply and 403 TickMapping per7.26, not a new Ping/Pong registry. Ensure steady 1Hz probe/mapping opportunities even when idle (acquisition max2/s unchanged); only eligible active route, one pending probe/reply, reply deadline2s, no catch-up or retry same ID. Ordinary coherent application traffic also supplies inbound evidence. This refines optional metric sampling: remote active liveness opportunities are required design service, not a guarantee of delivery or mandatory probe per exact second. Probe timing samples remain independently optional-quality; Local pair uses same contracts when enabled and explicit local delivery/fault evidence, no remote silence dependency; Solo none. No probe before admission or after interruption unless explicitly approved by7.42/49; preactive and recovery governed by their own absolute parent deadlines.

### 7.41.6. Progress evidence (NET-FAIL06)

**Принято:** Advance lastInboundProgress only at receiving Match owner after actual current admitted R direction, schema, seq and semantic/correlation checks and bounded owned processing admission; fresh valid 401, matched live 402, current advancing valid403 mapping, eligible new command/input/receipt/state/service observation as applicable. An ordinary valid unchanged-state publication or lease refresh may prove new communication even if no new Game commit; do not confuse freshness of receive with sender freshness. Do not count duplicate/stale/retired semantic no-op, invalid correlation, old binding, rejected frame, native connected, local send completion, local queue enqueue or outbound traffic. Current valid correlated progress proves only inbound application communication observed now, not remote continuing health, actual tick progress, receipt of our latest output or neutral control. Late valid ordered data may have been queued; no timestamp trust.

### 7.41.7. Watchdog (NET-FAIL07)

**Принято:** At actual local activation initialize silence reference to activation time, mark evidence acquiring until first qualifying progress. Candidate active remote lastInboundProgress age>=3000ms enters suspect; age>=5000ms enters application interruption. Compare own monotonic time at pump/wakeup before dispatch; equality expires unless qualifying evidence actually processed earlier. Before interruption, qualifying progress clears silence suspicion; other pressure/freshness/safety gates remain independent. Existing two consecutive probe misses degrade metric quality only, no immediate disconnect. At 5s fence route at Match; physical Core state may still open. Do not reset timer on outgoing send, partial progress on other binding or callback alone. Absolute timeout wins over queued unread frame observed after deadline; processing backlog may cause conservative interruption, diagnose as observed application silence not proven remote failure. No hard real-time bound through suspended browser. Parent startup/recovery timers not replaced.

### 7.41.8. Transport and protocol failure (NET-FAIL08)

**Принято:** Core observed interrupted unavailable path denies new ordinary offers immediately and starts existing5s interruption observation deadline. Native failed/closed or peer replacement terminates old endpoint, no resurrection. Strict current-binding exact-next sequence: higher gap, invalid exact-next schema/source/context, conflicting ref or unknown continuity after accepted handoff follows7.22/36; no fill/reset or 705 across unknown hole. Distinguish known never accepted from accepted notHandedOff/indeterminate; accepted sequence consumed and continuity may be suspect even if no bytes reached peer. No resend with new operation ID. Physical open and later inbound traffic cannot repair terminal protocol fault. 7.42 explicit new binding eligibility, 7.45 abuse policy.

### 7.41.9. Backpressure and partial failure (NET-FAIL09)

**Принято:** Maintain inbound/outbound progress, actual unresolved SDK call, P0/P1 age250ms escalation, inline offer1s candidate and parent transfer deadlines7.24. Pause optional bulk, coalesce only approved unaccepted work and lower snapshot opportunity7.37. Mandatory stall escalates to owner interruption/fault when deadline/required capacity cannot be satisfied, not merely queue watermark; no bypass of accepted order, parallel SDK call or silent required drop. Incoming traffic may continue while outgoing path is unusable; positive inbound progress cannot clear outbound fault. One-way failure can yield different local observations. Never claim remote received or pause accepted because send resolved.

### 7.41.10. Input lease (NET-FAIL10)

**Принято:** Preserve7.29 active complete input refresh50ms nominal, max30Hz aggregate, pending age<100ms at authority dispatch and lease deadline original eligible receipt+250ms. Only valid current qualifying input sample renews; no TimeProbe, reply, TickMapping, snapshot ACK, native heartbeat, duplicate/rejected/stale sample or discrete action renewal. Potential accepted pending nonneutral activation is active risk even if last committed level neutral. Check authority deadline before each due tick and on lifecycle wake; equality expires; cannot wait for 3/5s watchdog. Guest local stale/focus fence best-effort503 only when old route/context eligible; does not prove remote neutral.

### 7.41.11. Safe tick gate (NET-FAIL11)

**Принято:** On active route interruption or affected lease expiry stop affected external admission and invalidate ordinary local intent/context as required; Authority conservatively stop shared runner at last coherent boundary on observed active run interruption, and on lease expiry if safety proof missing. At expiry determine actual affected current binding and all pending accepted causal work. Require actual coherent neutral/revoked evidence with no conflicting pending effects, or future explicitly verified safe P3 release guarantee under7.29; no existing guarantee of queued release. Ordinary release can be processed only if permitted tick progression independently safe. Do not patch ECS, bypass FIFO, forge peer release or step to discover if neutralization succeeds. If release cannot be safely established, remain interrupted or end under7.43; no automatic resume. Final shared interruption semantics7.43 may refine only with explicit safety proof.

### 7.41.12. Local fences and retention (NET-FAIL12)

**Принято:** Player on observed interruption fences target/control input, stops ordinary sends and optional prediction, invalidates affected action context, lease eligibility and visual/time continuity; mark last coherent authorized state stale/noninteractive, remove facts if scope/integrity uncertain. Preserve exact command ledger, P11 actual outcomes, accepted sequence/operation high-water and unfinished transport custody. Retire known unsent/unsubmitted operations explicitly, accepted Game FIFO remains Game-owned and not cancelled/replayed by Match. Pending result may be unknown; do not label failed or successful solely by timeout. Baseline pins/transfers follow owner cleanup and recovery continuity, no unbounded retained resources.

### 7.41.13. State machine (NET-FAIL13)

**Принято:** Match route health acquiring/healthy/suspect/interrupted/recoveryEligible/terminal; suspect only ordinary liveness evidence (other fences independent). Actual interrupt closes ordinary dispatch; recoveryEligible requires current owner, positive usable technical path, no terminal/unknown protocol hole, and before applicable deadlines; this is not active or safe input. Same Core endpoint may return open only per7.11 positive same-context proof before5s from first technical interruption; Match never resumes just on open. Application silence starts its own bounded5s observation window at first Match interruption if technical deadline absent; if both exist use earliest applicable absolute deadline, no reset/extension on checking/progress. Positive physical evidence alone on application silence is insufficient; recovery7.42 must establish protocol/current scope/safety within parent deadline. No active-only probe sent merely to prove recovery; if no eligible recovery evidence/path, expire. Terminal route may close while Session still interrupted pending explicit recovery policy7.42/43. No new wire state asserted by this internal state machine.

### 7.41.14. Lifecycle communication (NET-FAIL14)

**Принято:** Use existing1103 RunInterrupted A→P R active/interrupted Control<=2048B only on eligible intact ordered route; include bounded approved reason and actual last coherent tick/epoch as candidate refinement, not claim receipt/global pause. 1101 SessionClosing,1102 LeaveRequest,1104 RunEnded and1105 ProtocolRejected retain registry ownership and allowed contexts; exact leaves7.49. Do not send after terminal route or unknown sequence gap just to report error. Guest observing outage marks local disconnected/interrupted and authority status unknown unless actual valid notice; no fabricated game result. Preactivation failure follows7.18 start transaction policy; postactivation7.43. No mandatory remote ACK or wait before local safety action.

### 7.41.15. Deadline composition (NET-FAIL15)

**Принято:** Use Core local monotonic clock per7.11/25, no remote clock/Date.now authority. Timers wake owner; recheck generation, current context, observed actual evidence and deadline before transitions. All applicable parent deadlines clip child observation/transfer/resync; earlier deadline wins; no new incident for partial progress, no timer reset on rebind of same recovery transaction. 5s Core observation,5s Match silence-recovery observation and2s local close wait are distinct, not sequential guaranteed grace periods. 7.36 resync120s is state-only intact-route budget not permission to prolong failed transport or unsafe control. Browser suspension may delay detection; on wake check before ordinary dispatch/step, no catch-up and explicit continuity invalidation7.44.

### 7.41.16. Cleanup and resources (NET-FAIL16)

**Принято:** Use existing256KiB/256 outbound incl32KiB/32 reserve,128KiB/128 ingress, one actual unresolved SDK send per endpoint, bounded transfer custody. Store only constant-sized liveness timestamps/status and bounded existing metrics per admitted route, no per-packet history or arbitrary peer map. On terminal close invalidate generation, detach subscriptions, cancel timers/optional work, settle tickets once, release borrowed route lease per actual owner order; group remains Session-owned. 2s local close wait candidate, pending/failed actual cleanup ledger, max one unresolved retired group, no new acquisition while quarantined per7.11. No GC proof or repeated close; late completion only disposes owned resources or settles original custody, never republishes current route.

### 7.41.17. Diagnostics and UX (NET-FAIL17)

**Принято:** Candidate internal diagnostic axes discovery, transport, protocol, inbound progress age, pressure, state freshness, input safety and cleanup. Safe reason categories signalingUnavailable, technicalInterrupted, technicalTerminal, applicationSilence, mandatoryStall, continuityFault, inputSafetyUnproven, localReadFault, authorityFault, cleanupPending (illustrative not final schema). Unknown root cause permitted. Display reconnecting only when actual recovery active; connection degraded/suspect distinct from transport unavailable; state stale separate; authority paused only if observed. No raw SDP, IP, credentials, peer IDs, tokens, payload or hidden state. Count incidents, elapsed and reason bounded7.46; no cloud telemetry.

### 7.41.18. Verification and handoff (NET-FAIL18)

**Принято:** Static fixtures cover signaling loss with live path, mixed native axes, late callback, one missed probe, silence suspect/expiry, one-way failure, duplicate traffic, current seq hole, state stale, lease expiry before watchdog, pending active FIFO, same endpoint technical recovery not auto resume, terminal close, deadline composition, late cleanup and activation split. 7.42 defines authorized recovery/new binding;7.43 shared interruption/host loss/termination;7.44 suspension cleanup;7.46 protection;7.47 actual browser/SDK/HOL/clock and W1–W3;7.49 exact phase/registry;7.51 integration. No runtime implementation/test or provider activation. Safety release guarantee, actual visibility of SDK native state and actual liveness under congestion remain blockers.

## 4. Failure classification

| Observation | Immediate action | Does not prove |
| --- | --- | --- |
| Signaling outage; established route healthy | Discovery degraded | Game disconnected |
| Single probe timeout | Metric sample miss | Physical failure |
| Inbound silence >=3s | Suspect | Remote dead |
| Inbound silence >=5s | Match interruption/fence | Native closed |
| Native disconnected | Core interruption/fence | Terminal native failure |
| Native failed/closed or peer replacement | Retire old endpoint | Semantic defeat |
| Mandatory stall past applicable owner deadline | Interrupt/fault | Remote nondelivery |
| Current exact-next protocol fault | Fence logical binding | Recoverable Delta issue |
| State stale >=500/1000ms | Degrade / fence dependent input | Physical route failure |
| Lease expiry and unknown active safety | Stop before unsafe tick | Neutral committed |
| Actual Full Game integrity unknown | Stop Authority | Recoverable connection issue |

## 5. Candidate internal route health

```mermaid
flowchart TD
 A[Acquiring] --> H[Healthy]
 A --> S[Suspect]
 H --> S
 S --> H
 A --> I[Interrupted]
 H --> I
 S --> I
 I --> E[Recovery eligible]
 I --> T[Terminal]
 E --> T
 E --> R[Explicit recovery owner 7.42]
 R --> H
 A --> T
 H --> T
 S --> T
```

R→H requires completed authorized recovery, not merely native open or receipt of a late frame. Core endpoint terminal state never resurrects; if recovery uses new endpoint/binding, H belongs to new route instance. Existing Session/Run lifecycle independent. All operational transitions recheck current owner and applicable absolute deadlines.

## 6. Candidate liveness evidence contract (internal, not wire)

```ts
type tInboundLiveness =
  | { readonly kind: "acquiring"; readonly activatedAtMs: tLocalMs }
  | { readonly kind: "observed"; readonly lastProgressAtMs: tLocalMs };

type tRouteHealth =
  "acquiring" | "healthy" | "suspect" | "interrupted"
  | "recoveryEligible" | "terminal";
```

Match owns route generation, current observation, immutable first interruption deadline, independent technical and protocol eligibility, state freshness and actual safety evidence. Core owns actual endpoint and cleanup. Liveness timestamps sampled only at local owner, never sent as authority proof. Exact API and fields7.49; no public Game contract change.

## 7. Candidate timers and precedence

| Timer | Value | Owner / meaning |
| --- | ---: | --- |
| Active input refresh | 50 ms | Player opportunity |
| Pending input freshness | <100 ms | Authority dispatch eligibility |
| Input Lease | 250 ms | Eligible original receipt; independent safety gate |
| P0/P1 mandatory age | 250 ms | Escalation, not silent drop |
| State freshness | 500 / 1000 ms | Player degrade / dependent input fence |
| TimeProbe steady opportunity | 1 Hz | Current active remote Player |
| TimeProbe reply deadline | 2 s | One sample, not physical disconnect |
| Application silence suspect | 3 s | Receiving Match |
| Application silence interrupt | 5 s | Receiving Match |
| Technical interruption observation | 5 s | Core from first interruption |
| Application interruption observation | 5 s | Match from first application interruption, clipped by applicable deadlines |
| Local close wait | 2 s | Logical wait, not release proof |

Example: active input last eligible receipt at local authority1000ms, expiry1250ms. At 1250ms unknown active safety stops next unsafe tick even if latest probe was1200ms. Silence reference1000ms reaches suspect4000ms, interrupt6000ms; independent of input expiry. If Core technical interruption first observed at5000ms, its deadline10000ms; later Match observation cannot extend it to11000ms. Never add the2s close wait to an eligibility deadline. No wall-clock guarantee under suspension.

## 8. Safety and recovery path

```mermaid
flowchart TD
 A[Current failure evidence] --> B[Fence affected input and ordinary route dispatch]
 B --> C[Preserve actual committed and pending facts]
 C --> D{Authority next tick independently safe?}
 D -->|No or unknown| E[Stop runner at last coherent boundary]
 D -->|Yes| F[Apply active interruption or lease policy]
 E --> G[Explicit recovery or end owner]
 F --> G
 G --> H{Current route and scope and actual safety proven?}
 H -->|No| I[Remain interrupted or end]
 H -->|Yes| J[7.42/43 authorized activation gate]
```

On observed active run interruption baseline conservatively stops shared runner even if neutral; 7.43 owns final progression policy. An actual safe ordinary tick after lease expiry only with existing coherent neutral/revoked proof and no other fence, or future qualified domain contract. No hidden tick, no replay. Player cannot infer Authority stopped from local path failure.

## 9. Static verification matrix

| Fixture | Expected |
| --- | --- |
| All relays fail, healthy established RTC | Continue; discovery unavailable |
| ICE disconnected and PC connected | Interrupt, terminal evidence dominates |
| Native failed then connected callback | Old endpoint terminal |
| One/two missed TimeProbe replies | Metric degradation only |
| Age 2999/3000/4999/5000ms | Normal/suspect/suspect/interrupted |
| Late fresh frame processed after deadline | No implicit active recovery |
| Old generation or duplicate message | No liveness refresh |
| New valid unchanged-state publication | Inbound progress, not new tick proof |
| Inbound healthy, mandatory outbound stalled | Independent escalation |
| Exact-next sequence gap | Protocol fence, not705 |
| Lease expiry with fresh probe | No renewal; safety gate |
| Pending nonneutral admitted but not committed | Potential active risk |
| Native open before deadline | Recovery candidate only |
| Unknown active safety / queued release | Stop, no release-only tick |
| Parent deadline earlier than child | Earliest wins |
| Late cleanup completion | Actual custody settled, no route resurrection |
| Start committed but activation incomplete | Start failure policy, no first tick |
| Guest sees silence before Authority | Independent observation, no fake pause/result |

## 10. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-FAILR01 | Signaling failure closes healthy established route | Critical | Separate discovery and data path | 7.51 |
| NET-FAILR02 | Mixed native axes mask disconnected/terminal evidence | Critical | Conservative precedence and actual adapter observation | 7.47 |
| NET-FAILR03 | Native connected treated as admitted active Game | Critical | Separate Core and Match readiness | 7.48 |
| NET-FAILR04 | Duplicate/stale frame renews liveness | Critical | Exact current semantic progress only | 7.51 |
| NET-FAILR05 | Local send completion proves remote receipt | Critical | Separate evidence and unknown outcome | 7.51 |
| NET-FAILR06 | One-way failure hidden by inbound progress | Critical | Independent outbound mandatory gate | 7.47 |
| NET-FAILR07 | Silence deadline reset by progress on retired binding | Critical | Generation and absolute owner deadline | 7.42 |
| NET-FAILR08 | Late callback resurrects terminal endpoint | Critical | Terminal dominance and generation fence | 7.51 |
| NET-FAILR09 | Sequence gap treated as state-only resync | Critical | Fence protocol; explicit rebind only | 7.42 |
| NET-FAILR10 | Accepted unknown send replayed | Critical | Preserve sequence and receipt ledger | 7.51 |
| NET-FAILR11 | Mandatory traffic dropped during pressure | Critical | Deadline escalation, no silent drop | 7.46 |
| NET-FAILR12 | Heartbeat renews gameplay Input Lease | Critical | Only eligible current input sample | 7.51 |
| NET-FAILR13 | Watchdog waits seconds despite expired active input | Critical | Independent before-tick250ms lease gate | 7.51 |
| NET-FAILR14 | Pending nonneutral admission ignored | Critical | Account accepted pending FIFO | 7.43 |
| NET-FAILR15 | Queued release claimed as neutral | Critical | Require actual proof; fail closed | 7.43 |
| NET-FAILR16 | Hidden release tick violates Game invariants | Critical | No unsafe or cleanup-only step | 7.43 |
| NET-FAILR17 | Physical recovery resumes input automatically | Critical | Explicit scope and safety gate | 7.42 |
| NET-FAILR18 | Old input replayed on reconnect | Critical | Fresh context and press; retire speculative work | 7.42 |
| NET-FAILR19 | Historical outcomes lost on interruption | Critical | Preserve bounded actual evidence | 7.42 |
| NET-FAILR20 | Remote pause inferred from local detection | Critical | Independent local observations | 7.43 |
| NET-FAILR21 | Startup partial activation treated as running | Critical | Preserve7.18 barriers | 7.51 |
| NET-FAILR22 | Timer extends parent recovery or resync | Critical | Earliest absolute deadline | 7.42 |
| NET-FAILR23 | Suspension wake executes unsafe catch-up | Critical | Check safety before dispatch/step | 7.44 |
| NET-FAILR24 | Cleanup timeout claimed actual release | Critical | Quarantine and actual custody | 7.44 |
| NET-FAILR25 | Diagnostic leak of hidden IDs or credentials | Critical | Closed sanitized categories | 7.45 |
| NET-FAILR26 | Application silence mistaken for physical packet loss | High | Observed age, unknown cause | 7.46 |
| NET-FAILR27 | Probe backlog causes excessive false interruption | High | Measure HOL/CPU; qualify thresholds | 7.47 |
| NET-FAILR28 | Liveness opportunities starve mandatory traffic | High | Shared scheduler and caps | 7.47 |
| NET-FAILR29 | Metrics unknown interpreted as healthy | High | Explicit acquiring/unknown quality | 7.46 |
| NET-FAILR30 | Recovery state shown despite no active attempt | High | Truthful status mapping | 7.50 |

All risks open. Active remote liveness service and silence thresholds are provisional refinements; no new message ID. Actual safe neutralization, SDK state visibility, HOL, browser suspension and recovery protocol remain open. No code, dependencies, provider activation or Blind changes. Next: 7.42 — Reconnection & Session Recovery.
