# Rivet Paradox — Transport Delivery & Backpressure

## 7.12 — Transport Delivery & Backpressure

**Date:** 2026-12-07.  
**Status:** delivery and backpressure design selected; adapter suitability and numerical budgets conditional.  
**Baseline:** djakuzi/build-and-break main 5fc32ba1e01616e236bfa326d91d246738d7fe91.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Execution](05-network-execution-architecture.md); [Transport](06-transport-abstraction.md); [WebRTC](07-webrtc-architecture.md); [Trystero](08-trystero-integration.md); [Signaling](09-signaling-and-peer-discovery.md); [ICE](10-ice-stun-and-turn.md); [Lifecycle](11-connection-lifecycle.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Re-read RP 7.1/6/8/11 and plan at baseline; preserve 7.5 local/common protocol, Game scope and direct Solo. Pinned [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) proposes separate simulation/network/render rates, Full/Delta baseline ACK and adaptive per-recipient cadence. Adopt separation and external ownership, not its Full+Delta-first or 20–30Hz candidate as RP decision. RP sync model 7.30–32 and rates 7.25/37/47. Blind target, not working implementation.

Pinned Trystero 0.27.0 source focused audit:
- [data-limits.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/data-limits.ts): exact native frame/pending/timeout constants.
- [action-wire.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/action-wire.ts): 43–70 headers/caps; 675–711 reservation/allocation; 867–890 receive drain; 1216–1245 local drain/send; 1380–1450 bulk permission/chunks/completion; 1610–1689 inline threshold; 1690–1776 inline queue and separate bulk path.
- [peer-transport.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer-transport.ts): 1–95 drain wait timeout and race recheck, 151–225 flush/transport getter and native bulk frame width.
- [actions.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/actions.ts): public gate/message adaptation, prior 7.8 source.
- Public [RFC8831](https://www.rfc-editor.org/rfc/rfc8831.html), [W3C WebRTC](https://www.w3.org/TR/webrtc/), [MDN bufferedAmount](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmount), [bufferedAmountLowThreshold](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmountLowThreshold), [Using data channels](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels), [send](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/send), reviewed 2026-12-07. Native buffers indicate local queued data; message interleaving absence can cause HOL even across channels.

No runtime tests, npm installation, service activation or real network measurements. Exact provider profiles from 7.9/10 remain unapproved. Source evidence and planning arithmetic are not throughput, latency, memory or ordering proof.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-DEL01 | Delivery baseline | Single reliable ordered logical lane, conditional on conformance |
| NET-DEL02 | Delivery vs outcome | Transport reliability does not imply application success |
| NET-DEL03 | Class policy | Five scheduling classes, not physical channels |
| NET-DEL04 | Causality | Scheduling priority cannot violate protocol dependencies |
| NET-DEL05 | Scheduling | Bounded priority scheduler with eligible fairness |
| NET-DEL06 | Outbound accounting | One aggregate pending budget with control reserve |
| NET-DEL07 | Bounded offer | Reject before copying/accepting when limit reached |
| NET-DEL08 | SDK submission | One actual outstanding send per endpoint |
| NET-DEL09 | Inline bound | Keep ordinary protocol units safely below SDK inline threshold |
| NET-DEL10 | Application fragmentation | Bounded transfer units, not giant SDK actions |
| NET-DEL11 | Receive and transfer bounds | Bound all layers independently |
| NET-DEL12 | Bulk source ownership | Bound retained source separately, produce lazily |
| NET-DEL13 | Rate shaping | Separate ordinary and admitted bulk, common path capacity |
| NET-DEL14 | Queue age and deadlines | Time bounds independent from byte cap |
| NET-DEL15 | Coalescing | Only unaccepted replaceable work with semantic proof |
| NET-DEL16 | Congestion policy | Degrade traffic production, not gameplay truth |
| NET-DEL17 | HOL limitations | Bound scheduling unit but no latency guarantee |
| NET-DEL18 | Native buffer evidence | Use documented observations, not private SDK channel |
| NET-DEL19 | Receive dispatch | Bounded single-consumer ordered drain |
| NET-DEL20 | Failure and cancellation | Stop actual producers and keep uncertainty |
| NET-DEL21 | Metrics and resource ledger | Track logical, physical and semantic metrics separately |
| NET-DEL22 | Local equivalence | Same policy, no fake physical network in host view |
| NET-DEL23 | Suitability and reserves | Conditional pass only, explicit hard gates |
| NET-DEL24 | Ownership and block handoff | Complete Connection & Transport design, not implementation |

## 3. Decisions

### 7.12.1. Delivery baseline (NET-DEL01)

Alternatives: A. mandatory unreliable lanes; B. parallel SDK actions as QoS; C. one reliable ordered lane plus application scheduler.

**Принято:** Choose C. Keep NET-TR05 baseline requirement, one fixed binary action and explicit peerId per remote endpoint. Trystero native default channel ordered/reliable, but completed logical action order is not proven. Restrict ordinary RP action payloads to inline-sized bounded units, one actual outstanding SDK send per endpoint, prompt synchronous technical receive gate and bounded ordered drain. Verify same logical lane semantics Local/Remote; if cannot demonstrate under actual mixed browser/fault tests, fail gate, not silently advertise ordered. Raw WebRTC/PeerJS reserve evaluated 7.47. No independent physical QoS, exactly-once effect or delivery after disconnect.

Основания: NET-TR05/18/20; NET-TRY11/15; NET-RTC12/13; RFC8831.

Verification gate: 7.23/47/51: complete-order and failure traces..

### 7.12.2. Delivery vs outcome (NET-DEL02)

Alternatives: A. SDK fulfilled means command committed; B. retry any uncertainty; C. separate evidence stages.

**Принято:** Choose C. Keep offer acceptance, actual local handoff/completion, remote receipt, structural validation, application admission, Game admission, P11 commit, terminal result and local observation separate. Native reliable order only while viable; no cross-endpoint continuity. No app duplicate effect, semantic ACK and dedup later 7.22–23/29. Timeout after possible handoff indeterminate, never invent failure or success. No auto retry using new command ID.

Основания: NET-REQ12; NET-TR06/14; NET-TRY14; NET-LIFE15.

Verification gate: 7.23/29/51: duplicate/lost result and commit oracle..

### 7.12.3. Class policy (NET-DEL03)

Alternatives: A. same FIFO for all; B. discard everything old; C. P0 control, P1 critical, P2 continuous, P3 state, P4 bulk.

**Принято:** Choose C, preliminary classification §4. Control includes authorized lifecycle/ACK/recovery, not arbitrary peer high-priority field. Critical includes discrete intents and terminal outcomes/events; no silent drop. Continuous may replace strictly equivalent latest intent before acceptance, subject to semantic neutralization. State may replace only unpublished independent complete projection or valid equivalent regenerated candidate, never arbitrary delta chain. Bulk bounded chunks. Assign classes by trusted registry and context, not payload priority claim. Final message registry and policy 7.19–24.

Основания: NET-PR21; NET-REQ19; NET-AUTH16/17; NET-TR12.

Verification gate: 7.20/24/27/32: registry and replacement tests..

### 7.12.4. Causality (NET-DEL04)

Alternatives: A. priority always jumps queue; B. global timestamp sort; C. eligibility before priority.

**Принято:** Choose C. Match orders eligible units using class and fair service only after checking required predecessor/phase/baseline/transfer context. Never send activation before required initial state, terminal result before required causal fact if contract forbids, or delta without known base. Preserve ordered class FIFO for nonreplaceable operations per semantic stream; actual sequence assigned at admission to dispatch, not enqueue if removable. Once accepted/handoff uncertain, no reorder, reuse sequence or silent sequence hole; terminal uncertainty handled by protocol recovery. 7.22 fixes sequence spaces and causal contracts.

Основания: NET-PR11/14/15; NET-TR06; NET-EXEC16; NET-AUTH16.

Verification gate: 7.18/22/23/32/36: dependency and sequence traces..

### 7.12.5. Scheduling (NET-DEL05)

Alternatives: A. strict priority forever; B. fixed bandwidth independent channels; C. bounded priority and age-aware service.

**Принято:** Choose C. Match maintains one scheduler per endpoint plus shared host aggregate ledger; P0 precedes P1 when eligible, then P2/P3/P4. Candidate fairness: after at most eight consecutive higher-priority dispatches, serve oldest eligible lower-class unit within remaining budget if no imminent critical deadline; rotate endpoint service and bound work per pump. No fairness guarantee under sustained critical overload: signal congestion, suspend optional production and escalate if mandatory traffic cannot progress. Do not bypass causal dependencies or send expired bytes. Local same semantic scheduler, no artificial physical latency/rate cap; use bounded local CPU/queue and tests. Exact algorithm and thresholds 7.24/47.

Основания: NET-TR12/20; NET-EXEC05/22; NET-PR21.

Verification gate: 7.24/47/51: starvation, critical deadline and host fairness..

### 7.12.6. Outbound accounting (NET-DEL06)

Alternatives: A. independent 256KiB each queue; B. native buffer only; C. shared logical charge and physical accounting.

**Принято:** Choose C. Preserve 256KiB aggregate pending outbound candidate per app across Match pending, Core accepted and actual unfinished SDK handoff (host local and remote combined), transfer charge without double-counting same logical item. Candidate reserve 32KiB and 32 entries for P0/P1 inside total 256KiB and 256 entries; ordinary classes may use <=224KiB and <=224 entries. Per-unit caps and count limit prevent tiny-message overhead. In-flight charged until actual SDK completion or definitive release, even if caller ticket timeout. Distinguish logical charge from physical copies, source/staging, SDK/native buffer and acknowledged protocol history. No unlimited Promise backlog.

Основания: NET-REQ22; NET-TR08/12/14; NET-EXEC22; NET-LIFE15.

Verification gate: 7.24/46/47: ledger invariants, allocation/copy peaks..

### 7.12.7. Bounded offer (NET-DEL07)

Alternatives: A. await indefinitely; B. drop accepted reliable message; C. synchronous bounded offer.

**Принято:** Choose C. Scheduler evaluates own producer policy, then Core validates current endpoint/lane/byte span/deadline/capacity and reserves before copying exact bytes. Rejected offer creates no accepted work; Match retains or rejects original according to class/deadline, no spinning. On accepted transfer logical custody charge atomically, distinct copies measured. Capacity notification advisory and deferred; recheck current owner and budget. Core never inspects gameplay class; reserve and scheduling remain Match (pass technical limits/permits, no semantic type). One bounded wakeup not one task per pending message.

Основания: NET-TR06/08/11/12; NET-EXEC05; NET-LIFE15.

Verification gate: 7.24/51: copy failure, rejected offer and wakeup race..

### 7.12.8. SDK submission (NET-DEL08)

Alternatives: A. parallel calls and hidden queues; B. wait for remote ACK before every send; C. serialize SDK action calls.

**Принято:** Choose C. Hold one actual unresolved SDK action call per endpoint including timeout-cancelled task until underlying settles; independent local and remote endpoint service allowed within shared aggregate cap. No waiting application ACK before every physical unit, no private access to DataChannel. SDK public send completion local evidence only; subsequent sends may still queue in native transport, so serialization does not bound all browser buffering or prove remote ordering. If unresolved call prevents mandatory traffic, fault/close under owner policy, not submit parallel bypass. Measure exact SDK/native retained resources. No concurrent SDK bulk transfer for normal RP sends.

Основания: NET-TRY14/15/17; NET-TR12; NET-LIFE19; action-wire.ts1690–1774.

Verification gate: 7.47/51: in-flight count, stalled call and native HOL..

### 7.12.9. Inline bound (NET-DEL09)

Alternatives: A. use SDK max receive as send size; B. giant actions; C. small encoded units.

**Принято:** Choose C. Source inline condition 36-byte header + metadata bytes + payload <=16384. With metadata absent max payload 16348 bytes. Candidate maximum encoded RP unit 8192 bytes including envelope, bulk chunk unit <=4096 bytes including envelope. No SDK metadata, no arbitrary action names. Normal units stay inline with margin (8192+36=8228). Native negotiated max size must still support frame; observe public pc.sctp.maxMessageSize where available, verify safe path; if lower adapt only via agreed profile or explicit failure, not truncate. This refines 7.8: avoid SDK bulk path in baseline app scheduling, not claim malicious peers cannot trigger it.

Основания: action-wire.ts43–57,1617–1684; data-limits.ts; NET-RTC16; NET-TRY16.

Verification gate: 7.20/21/24/47: exact encoded overhead and native limits..

### 7.12.10. Application fragmentation (NET-DEL10)

Alternatives: A. one SDK bulk send for full snapshot; B. arbitrary split Game objects; C. Match-level bulk framing.

**Принято:** Choose C. For data exceeding unit cap, Match transfer layer uses explicit manifest/transfer identity, total encoded length, bounded chunks with offset/index and integrity/compatibility context; each chunk an independent <=4KiB encoded action, payload smaller after header. Scheduler can choose next eligible control between chunks, not preempt already handed-off bytes. One active bulk transfer per endpoint direction candidate; no eager enqueue all chunks. Snapshot/Blueprint remains semantic object only after complete validation and atomic controlled apply. Exact schema/chunk payload/ACK 7.24/31/36/49. SDK handles native frames only, no duplicate unbounded reassembly.

Основания: NET-TR13; NET-TRY16; NET-PR17; NET-AUTH16.

Verification gate: 7.24/31/36/51: interleaving, cancel and atomic apply..

### 7.12.11. Receive and transfer bounds (NET-DEL11)

Alternatives: A. maxReceiveBytes alone sufficient; B. decode arbitrary payload then reject; C. layered caps and reservations.

**Принято:** Choose C. Keep SDK maxReceiveBytes:4MiB candidate as defense-in-depth; ordinary gate permits only current expected peer and <=8KiB encoded unit, lower preadmission candidate 2KiB with exact handshake schema later, no SDK metadata. Actual SDK inline frame already allocated before gate; source bulk allocation after reservation, gate cannot prevent all native/metadata allocations. Candidate Core complete receive queue 128KiB/128 entries aggregate plus separate 4MiB concurrent Match bulk reassembly aggregate, one active transfer per endpoint direction; actual combined peak includes SDK reserved bytes, copies, staging and old state. Reserve before allocation, reject malformed/inconsistent manifest, bound offsets/count/total/expiry, no partial apply. On accepted reliable receive overflow explicit fault, no silent discard. Final limits 7.24/46/47.

Основания: NET-TRY12/13; NET-REQ22; NET-TR07/13; action-wire.ts675–711.

Verification gate: 7.15/21/24/46/47: early rejection and peak memory..

### 7.12.12. Bulk source ownership (NET-DEL12)

Alternatives: A. pre-encode and enqueue every chunk; B. retain mutable Game reference; C. immutable bounded transfer source.

**Принято:** Choose C. Capture approved coherent source outside Game from permitted DTO, one immutable encoded transfer candidate retained under explicit separate staging ledger <=4MiB per app candidate, not an extension of 256KiB pending queue. Generate chunks lazily, charge each pending unit to outbound budget, release source on completion/cancel/expiry according to protocol. If source too large, explicit unsupported/overload or revised representation with preserved required facts; no hidden scope loss. No full checkpoint or native buffer. Receiver 4MiB cap independent; simultaneous host recipients share bounded source policy, not unbounded retained projections. Peak actual copies measured.

Основания: NET-AUTH16; NET-PR16/17; NET-EXEC22; NET-TR08.

Verification gate: 7.24/31/34/47: source lifetime, size and peak..

### 7.12.13. Rate shaping (NET-DEL13)

Alternatives: A. unlimited send on open channel; B. separate full bandwidth per class; C. explicit token/rolling-window policy.

**Принято:** Choose C. W2 remote app payload target <=64KiB/s each direction/peer ordinary steady; <=256KiB per any 1s ordinary burst candidate. Token bucket rate64KiB/s and capacity192KiB candidate yields <=256KiB in any 1s ideal continuous accounting, charge all ordinary encoded bytes incl app envelope at handoff; bounded monotonic refill, no catch-up excess. Critical reserve inside aggregate, not a bypass of rate policy; may need dynamic protection for mandatory traffic, 7.24/47. Bulk excluded only from specified ordinary burst budget, still separately admitted and charged to shared path scheduler; initial bulk rate cap32KiB/s candidate, total sustainable rate must be evaluated and adaptive bulk pauses first. Local bytes not remote traffic; CPU/memory separately. Receive-side malicious rate enforcement 7.46.

Основания: NET-REQ22; NET-TR21; NET-EXEC22.

Verification gate: 7.24/37/46/47: sliding windows, shaping and measured throughput..

### 7.12.14. Queue age and deadlines (NET-DEL14)

Alternatives: A. fill 256KiB normally; B. no timeout; C. finite per-class age and explicit outcome.

**Принято:** Choose C. Candidate unsent age objectives/expiry: P0/P1 250ms escalation threshold (not drop; mandatory queue stall reports fault/policy), P2 100ms stale replace/expire only if safe, P3 200ms candidate stale supersession only valid state, P4 500ms scheduling age observation, bulk transfer absolute 120s candidate subject to size/rate/deadline; no reset on each chunk. 120s at32KiB/s cannot carry 4MiB (128s payload-only), so full cap requires higher admitted rate, smaller source or revised bounded deadline by 7.24/47; do not admit infeasible manifest. Exact command deadlines and held controls 7.28/29, startup 7.18. Transport per-offer finite local deadline separate, initial inline 1s candidate; actual task cancellation may be indeterminate. No claim these are end-to-end delay guarantees.

Основания: NET-LIFE08/09/15; NET-TR14; NET-REQ18/22.

Verification gate: 7.24/28/29/47: deadline/size compatibility, overload..

### 7.12.15. Coalescing (NET-DEL15)

Alternatives: A. latest-wins all; B. remove old reliable events; C. explicit equivalence key and owner.

**Принято:** Choose C. Match may coalesce only before Core acceptance, by endpoint/run/class/semantic stream and verified replacement semantics. Continuous latest desired state may replace earlier equivalent level input, not edge-triggered actions, release/neutral transitions needed by semantics, or command result. Snapshot replacement only independent authorized coherent publication with required baseline dependencies preserved; no arbitrary delta discard or false ACK. Expired unsent item gets explicit local status, accepted bytes not recalled. Core never coalesces. Exact registry and recovery 7.20/24/29/32.

Основания: NET-PR15/18/21; NET-REQ12/13; NET-EXEC19.

Verification gate: 7.24/29/32: held input, delta chain and no lost result..

### 7.12.16. Congestion policy (NET-DEL16)

Alternatives: A. lower simulation tick under congestion; B. drop critical semantic facts; C. progressive traffic adaptation.

**Принято:** Choose C. Detect sustained pending bytes/age, actual offer rejections, local completion delay, optional protocol RTT/receipt and resync observations. Candidate high water128KiB, low water64KiB, age threshold independently. On pressure pause bulk first, coalesce eligible state/continuous, reduce future state publication cadence under later 7.37 policy; do not change Game rules, tick rate, authoritative outcome or participant scope silently. Mandatory traffic blocked beyond deadline -> explicit interruption/recovery/failure policy. Hysteresis with bounded observation windows later, not instantly oscillate. No guessed available bandwidth from single ping or unknown native buffer.

Основания: NET-REQ18/22; NET-AUTH17; NET-TR12/21; NET-LIFE11.

Verification gate: 7.37/41/47: overload and recovery under loss..

### 7.12.17. HOL limitations (NET-DEL17)

Alternatives: A. small chunks eliminate HOL; B. separate actions priority on wire; C. explicit residual HOL gate.

**Принято:** Choose C. Single ordered channel can delay later frames when earlier frames retransmitted; native SCTP/DTLS congestion and SDK queue may add delay. Chunking and serial dispatch only limit prehandoff work unit and allow scheduler choices before acceptance. A 4KiB encoded unit at64KiB/s represents62.5ms service time, 8KiB125ms, 256KiB4s; not actual RTT, worst-case latency or guaranteed scheduling quantum. SDK inline send may wait drain, native already accepted bytes not preemptible; loss amplifies. Measure critical p95/p99 during concurrent snapshot/bulk and loss, if unacceptable evaluate raw multi-channel/partial reliability reserve with same semantics. No unconditional Trystero approval.

Основания: RFC8831; NET-RTC18; NET-TRY15/17; NET-REQ22.

Verification gate: 7.47/51: actual queue/service/commit delay and reserve trigger..

### 7.12.18. Native buffer evidence (NET-DEL18)

Alternatives: A. read private peer.channel; B. report zero; C. bound submissions and expose unknown.

**Принято:** Choose C. Source peer-transport waits for bufferedAmount <= threshold, subscribes low/close/error and rechecks, wait timeout10000ms; internal fallback getter returns0 if absent, not valid RP observed metric. Public getPeers connection can expose stats, not DataChannel.bufferedAmount. RP nativeBufferedBytes remains unknown unless public verified evidence. Raw reserve uses actual bufferedAmount/low event, rechecks and finite wait. SDK maxControlBufferedBytes=1MiB internal guard not RP 32KiB reserve or all memory cap. No direct mutation of SDK native channel/PC or assumed exact byte drain. Verify actual hidden resource bounds.

Основания: peer-transport.ts1–95,197–225; action-wire.ts43–57; NET-TRY18; NET-TR12/21.

Verification gate: 7.46/47: actual memory/queue evidence and unknown..

### 7.12.19. Receive dispatch (NET-DEL19)

Alternatives: A. direct callbacks mutate Game; B. unbounded decode; C. deferred bounded drain.

**Принято:** Choose C. Adapter checks current context/observed peer/size, copies exact binary span, bounded complete-message queue. Match consumes in bounded work slices; candidate drain <=32 units and <=64KiB per pump, must permit largest admitted unit, no starvation by oversized head. Apply structural/runtime validation before semantic admission, no Game step from receive callback. Preserve receive order observed, reject stale contexts, protocol sequencing detects gaps/reorder; no synthetic order repair before contract established. Actual SDK inline per-peer/action queue and separate bulk dispatch verified source; normal RP sender avoids bulk action and uses prompt receive gate. Malicious unexpected SDK bulk rejected by cap/context and no unauthorized effects.

Основания: NET-TR07/08/11; NET-TRY13/15; NET-EXEC11/12.

Verification gate: 7.21/22/24/46/51: bounded drain and order..

### 7.12.20. Failure and cancellation (NET-DEL20)

Alternatives: A. timeout means no delivery; B. resume old queue on reconnect; C. terminal evidence and context invalidation.

**Принято:** Choose C. Cancel unsent pending item under its policy; after Core acceptance distinguish proven notHandedOff vs possible handoff indeterminate, no implicit retry. Abort underlying SDK task where supported; keep charge until actual completion, quarantine unresolved group on cleanup timeout per 7.11. Stop new sends while interrupted, discard stale queued publication/context and explicit recovery of mandatory outcomes; no migration of old queue to new endpoint. Partial bulk never applied; receiver releases bounded staging on cancel/expiry/revoke, sender cannot guarantee remote cancel receipt. Resync and dedup later.

Основания: NET-TR14/19; NET-LIFE10/11/15/19; NET-AUTH20.

Verification gate: 7.23/24/29/36/42/44: abort/close races and partial transfer..

### 7.12.21. Metrics and resource ledger (NET-DEL21)

Alternatives: A. use send latency as RTT; B. one aggregate byte number; C. per-stage measured counters.

**Принято:** Choose C. Count produced/coalesced/expired/rejected/accepted units, actual in-flight, pending logical bytes/count/age, physical retained source/copy/receive peak, SDK/native known/unknown buffers, local completion latency, actual remote app bytes and optional native counters. Measure critical end-to-end receive/commit/result latency via later clock/correlation policy, no one-way inference from unsynchronized clocks. Local not wire, SDK headers and native overhead separate; no raw payload/secret/address in logs. W1/W2/W3 and failure denominator. 7.46/47 final budgets/diagnostic sampling.

Основания: NET-REQ22/23; NET-TR21; NET-EXEC22; NET-ICE15.

Verification gate: 7.26/46/47/51: telemetry and accounting validation..

### 7.12.22. Local equivalence (NET-DEL22)

Alternatives: A. local bypass; B. simulate slow network in production; C. common semantic contract, different physical limits.

**Принято:** Choose C. Local pair uses same encoded message units, deferred delivery, ownership, bounded offer/drain, scheduler and outcome semantics. No actual network rate shaping needed for local path, but shared logical cap and local CPU/queue bounds; optional test fault harness injects delays/loss/disconnection explicitly and must not advertise reliable order when violating it. Host local latency advantage not solved by deliberate delay here; 7.40. Solo direct Game no transport. No SDK objects in Local or Game.

Основания: NET-EXEC05/07/22/24; NET-TR17; NET-AUTH21.

Verification gate: 7.40/48/51: same semantic results, actual path-specific latency..

### 7.12.23. Suitability and reserves (NET-DEL23)

Alternatives: A. unconditional SDK approval; B. premature raw implementation; C. preserve candidate and evaluate evidence.

**Принято:** Choose C. Trystero primary conditional because public caps, binary action and internal drain are usable design evidence. Hard gates: logical ordered conformance with inline strategy, bounded hidden native/SDK memory and candidate peers, critical latency under loss/bulk, acceptable full state sync time, approved discovery/STUN profile and supported physical routes. If fail, compare raw WebRTC or PeerJS with signaling/identity/terms/cost and multi-lane options; no silent dropping mandatory gameplay, paid activation, private SDK patch or parallel implementation. Need explicit supersession in 7.47/52. Candidate limits may be revised only with evidence/impact.

Основания: NET-TRY23; NET-SIG22; NET-ICE22; NET-TR24.

Verification gate: 7.47/51/52: measured pass/fail and decision record..

### 7.12.24. Ownership and block handoff (NET-DEL24)

Alternatives: A. queue policy in Game; B. finalize every message now; C. preserve Core/Match boundary and handoff.

**Принято:** Choose C. Core generic transport owns byte custody, bounded offer/drain, technical lifecycle and SDK adapter; Match protocol scheduler owns classes, causality, coalescing, transfer manifest and rate policy; Config injects controlled candidates, Game owns committed domain facts only. Candidate responsibilities under match/protocol/ and match/sync/ plus existing Core transport tool; final tree 7.50. Design 7.6–12 complete, practical gates open. Next 7.13 Network Identity, first Session & Lobby. No implementation/prototype/install/provider activation or Blind writes.

Основания: NET-PR05/07/21; NET-EXEC23; NET-TR01; NET-REQ24.

Verification gate: 7.24/48–52; 9/11/13 implementation evidence..

## 4. Scheduling classes and eligibility

| Class | Candidate messages (not registry) | Before transport acceptance | Overload |
| --- | --- | --- | --- |
| P0 Control | authorized handshake/lifecycle/receipt/recovery | causal priority, bounded dedup where defined | escalate, no silent mandatory loss |
| P1 Critical | discrete intent, terminal result, required gameplay event | FIFO in semantic stream, explicit outcome | backpressure/fault, no silent loss |
| P2 Continuous | replaceable level input | replace only equivalent unsent state | expire safely, neutralization separate |
| P3 State | coherent scoped state publication | replace eligible independent publication or regenerate valid base | lower future cadence, resync if needed |
| P4 Bulk | large scoped state/Blueprint transfer | lazy bounded transfer units | pause/cancel and recover, no partial apply |

Classification is internal trusted policy, not wire priority from remote peer. Not final directions or registry; 7.19–24 specify exact schema, eligibility, reliability, causal links and expiry. P0/P1 reserve protects admission capacity only, not wire latency. All normal encoded units one reliable ordered lane. No artificial extra delay for local host. Required causality precedes priority. E.g. initial state completion must precede activation if start contract requires it; a high-priority message cannot override missing dependencies. Sequence allocation later 7.22 must avoid artificial gaps when unsent replaceable work is removed. Never reuse uncertain sequence or treat accepted data as recalled.

```mermaid
flowchart TD
 A[Match producers] --> E[Eligibility and causal dependencies]
 E --> P0[P0 Control]
 E --> P1[P1 Critical]
 E --> P2[P2 Continuous]
 E --> P3[P3 State]
 E --> P4[P4 Bulk units]
 P0 --> S[Bounded priority and fairness scheduler]
 P1 --> S
 P2 --> S
 P3 --> S
 P4 --> S
 S --> T[Rate and capacity admission]
 T --> O[Core offerSend]
 O --> H[One actual SDK call per endpoint]
 H --> N[Native reliable ordered DataChannel]
```

All P lanes are logical queues in Match, not native SCTP streams. Candidate fairness after 8 consecutive higher class units if oldest eligible lower unit fits remaining budget and no imminent mandatory deadline. No strict fairness claim during saturation; if critical traffic overload persists, explicit fault/recovery rather than unlimited buffering. Local and remote serviced fairly under shared aggregate ledger; local no physical network rate limiter but bounded CPU/queue. Match does not create per-message SDK actions.

## 5. SDK framing and bounded transfer strategy

| SDK fact | Value / interpretation |
| --- | --- |
| Native action frame | 16384 bytes |
| Wide bulk frame | 65536 bytes, selected only when finite observed SCTP max >=64KiB |
| Inline header | 36 bytes |
| Offer header | 48 bytes |
| Chunk header | 14 bytes |
| Control header | 6 bytes |
| Inline payload without metadata | <=16348 bytes |
| SDK default receive reservation | 256MiB, overridden 4MiB candidate |
| SDK maxControlBufferedBytes | 1MiB internal guard, not RP queue/reserve |
| Pending transfers | 1024 internal, 64 per peer |
| Decisions | 128 internal, 8 per peer |
| Pre-listener messages | 32 internal |
| Pending data frames | 64 internal |
| Pending data timeout | 10s |
| Backpressure wait | 10s |
| Transfer idle timeout | 120s SDK internal |

Source inline condition = 36 + metadata UTF-8 bytes + payload bytes <= 16384. Normal RP no SDK metadata; max encoded RP unit 8192 bytes includes RP envelope, native frame 8228 bytes before native overhead. Bulk chunk unit 4096 bytes encoded incl RP envelope, native frame 4132 bytes. Actual chunk useful bytes smaller by final header; 7.24 fixes exact. Need actual native negotiated limits and conformance; do not claim universal support. No normal SDK bulk send by RP baseline. Malicious/mismatched peer may still send SDK bulk offers, onReceive gate and SDK limits remain essential. Prior 7.8 SDK fragmentation is available internal mechanism, not baseline app bulk policy.

Source inline outgoing queue waits previous inline task; bulk path independent and loops after receiver permission. SDK completion after local handoff/chunks, not final remote receipt. Incoming inline queues keyed per peer/action; bulk separate. One actual pending send, one fixed action, inline-sized units and prompt gate selected to simplify logical order; still test actual remote dispatch/order and loss. If failure, no fake ordered capability. Native buffer may contain previously submitted frames even after promise resolves.

```mermaid
sequenceDiagram
 participant A as Match sender
 participant C as Core adapter
 participant R as Remote Match
 A->>C: bounded manifest unit
 C-->>R: encoded manifest
 R->>R: validate and reserve bounded transfer
 Note over A,R: exact admission / ACK protocol 7.24
 loop lazy eligible chunks
 A->>C: next <=4KiB encoded unit
 C-->>R: chunk
 Note over A,C: scheduler may choose eligible control before next chunk
 end
 R->>R: verify complete length/integrity/context
 R->>R: decode/validate coherent semantic data
 R->>R: atomic controlled apply when eligible
```

Manifest identity/length/offset/count/integrity and admission/ACK schema not frozen. No partial state publication, no native checkpoint, no unbounded eager chunk generation. One active bulk transfer per endpoint direction candidate; aggregate reservation <=4MiB, source staging separate <=4MiB app candidate. Reassembly retained until complete/cancel/expiry/owner revoke. Source immutable authorized data, not live Game handle. If size exceeds cap or required time not feasible, explicit rejection/review, not truncated gameplay facts.

## 6. Candidate budget ledger

| Resource / policy | Value | Scope |
| --- | ---: | --- |
| Ordinary W2 steady remote | 64KiB/s | direction/peer app encoded payload |
| Ordinary burst | 256KiB / any 1s | excluding separately admitted bulk |
| Ordinary token bucket | rate64KiB/s, capacity192KiB | candidate; bounded refill |
| Bulk rate | 32KiB/s cap candidate | separately admitted, common path capacity |
| Pending outbound | 256KiB / 256 entries | aggregate per app across local/remote, Match/Core/actual unfinished send |
| P0/P1 reservation | 32KiB / 32 entries | inside above, not extra |
| Nonreserved classes | <=224KiB / 224 entries | inside aggregate |
| Complete receive queue | 128KiB / 128 entries | aggregate per app candidate |
| Match bulk receive | 4MiB | aggregate concurrent reassembly |
| SDK maxReceiveBytes | 4MiB | separate SDK reservation, not total memory |
| Retained outbound bulk source | 4MiB | separate app staging candidate |
| Maximum encoded unit | 8KiB | includes app envelope |
| Maximum bulk chunk unit | 4KiB | includes app envelope |
| Preadmission unit | 2KiB candidate | exact handshake sizes later |
| Actual SDK send calls | 1 per endpoint | until underlying settles/released |
| Drain per pump | <=32 units and <=64KiB | bounded work, largest unit fits |
| High/low pending water | 128/64KiB | candidate hysteresis |

Carry prior 5.21/NET-REQ22 budgets; new numerical values are planning hypotheses, subject to 7.24/46/47. Token bucket bound rate * interval + capacity =64+192=256KiB in any 1s ideal accounting. Charge actual ordinary encoded units at dispatch; no unlimited accumulation after suspension. Bulk cap is not guaranteed added bandwidth or exempt from shared capacity; pause bulk first and adapt rate with evidence. Mandatory control cannot override all caps silently. No local wire bytes; host local queue/source/copy CPU and memory counted.

Logical custody ledger:
- Before offer Match owns pending item charge.
- On acceptance transfer charge to Core/actual outstanding send (do not duplicate logical charge).
- On actual SDK completion/release remove pending charge; if application tracks result/history, separate bounded retention.
- If ticket times out but SDK call still pending, retain charge and slot until actual completion/release; quarantine per 7.11.
- Physical retained allocations include Match source, transport copy, native/SDK buffers, inbound bytes, decoded staging and old state; count actual copies, no assumption equal to logical cap.
- P0/P1 reserve enforced by Match scheduler/admission, Core remains neutral. SDK internal control cap is unrelated.

Backpressure is expected rejection, not Game reject. No busy retry loop; deferred capacity signal is advisory and check again. Single drain owner, release receive charge on custody transfer; Match charges its own retained bytes.

## 7. Queue time, HOL and quantitative examples

| Class | Candidate local unsent policy |
| --- | --- |
| P0/P1 | 250ms escalation threshold, no silent drop |
| P2 | 100ms stale expiry if safe equivalent semantics |
| P3 | 200ms stale supersession only valid coherent policy |
| P4 | 500ms scheduling age observation; transfer absolute candidate 120s |
| Inline offer | 1s local deadline candidate, actual SDK task may persist |

These are local policy objectives, not end-to-end deadlines, command validity or measured delays. 7.24/28/29 final age/expiry, 7.18 start and 7.42 rejoin. Mandatory work overdue -> explicit fault/escalation, not silent removal. Transfer admission must account size/rate/deadline and overhead: at32KiB/s a 4MiB payload alone takes128s, so cannot admit full cap under120s candidate without higher approved service rate, smaller encoded transfer or revised finite deadline. No contradiction hidden; exact feasible admission rule 7.24/47. Reserve per transfer, no reset on each chunk.

Illustrative service time = encoded volume / assumed payload rate, no queue, headers beyond app unit, loss, retransmit or latency. Not predicted HOL delay or measured throughput.

| Volume | 64KiB/s service time | 32KiB/s service time |
| --- | ---: | ---: |
| 1 KiB | 15.63 ms | 31.25 ms |
| 4 KiB | 62.50 ms | 125.00 ms |
| 8 KiB | 125.00 ms | 250.00 ms |
| 19 KiB | 296.88 ms | 593.75 ms |
| 64 KiB | 1000.00 ms | 2000.00 ms |
| 256 KiB | 4000.00 ms | 8000.00 ms |
| 4096 KiB | 64000.00 ms | 128000.00 ms |

19KiB at10Hz hypothetical snapshot stream =190KiB/s, exceeds64KiB/s W2 target; actual representation/rate not chosen, Full first vs delta 7.30–32. Do not assume one channel sufficient until real workload measured. 4KiB unit at64KiB/s =62.5ms service equivalent; cannot guarantee critical control delay <=62.5ms because prior native backlog, loss, retransmission and SDK wait can dominate. A full256KiB pending queue at64KiB/s represents4s ideal service; not normal queue goal. RFC8831 16KB guidance without interleaving does not guarantee independent QoS. Smaller app units permit scheduler decisions before handing off, not preemption of native bytes.

## 8. Congestion, expiry and lifecycle

```mermaid
flowchart TD
 A[Observe queue bytes / age / offer and completion] --> B{Pressure or mandatory deadline?}
 B -->|normal| C[Bounded eligible scheduling]
 B -->|pressure| D[Pause bulk first]
 D --> E[Coalesce eligible unsent work]
 E --> F[Reduce future state publication cadence if permitted]
 F --> G{Mandatory traffic progresses?}
 G -->|yes| C
 G -->|no| H[Explicit interruption / recovery / fault]
```

No Game tick change, hidden fact drop or fabricated outcome. State sampling changes later 7.37, exact policy and budgets 7.24/47. Queue age independent of bytes; unknown native buffer not zero. Raw reserve can observe bufferedAmount/low threshold, SDK internal wait10s with event/abort/close recheck, public channel unavailable. Internal getter fallback zero not RP metric. One outstanding SDK call limits concurrent submission but not all native memory. No private mutation. If actual task unresolved after local deadline, no next call on that endpoint until actual release; mandatory blocked -> lifecycle failure. Close invalidates current context, settles tickets once, no new send in interrupted state. Old accepted bytes may arrive; protocol validates generation and dedup. Partial bulk releases staging on owner cancellation/expiry, never applies; no guaranteed remote cancellation ACK.

Conceptual queue contract, not production TypeScript:
```ts
type tDeliveryClass = 'control' | 'critical' | 'continuous' | 'state' | 'bulk';
interface iPendingProtocolUnit {
  readonly endpointRef: tEndpointRef;
  readonly context: CurrentProtocolContext;
  readonly class: tDeliveryClass;
  readonly enqueuedAtMs: number;
  readonly encodedBytes: Uint8Array;
  // eligibility, replacement and deadline policy owned by registry/scheduler
}
```
No Core dependency on this shape. Core receives neutral bytes/lane/deadline and technical permit. No sequence reuse after uncertain send. Actual registry, queue policy types and manifest 7.19–24/49.

## 9. Verification, evidence and reserve

| Gate | Required later oracle |
| --- | --- |
| Logical ordering | actual complete inline units ordered under mixed browser and fault scenarios, no false advertised capability |
| Causality | required dependencies never overtaken by class scheduling |
| Pending cap | aggregate bytes/count never exceed limits; reserved capacity inside cap |
| Actual outstanding call | timeout/abort/close retains charge until actual underlying release |
| Ownership | exact byte span and immutable source, no shared mutable alias |
| Fragmentation | bounded manifest, lazy units, incomplete/corrupt transfer never applied |
| Receive cap | SDK gate, native staging and total actual peak, not reservation only |
| Rate | ordinary rolling burst/steady, bulk admitted separately and common capacity |
| Latency | critical receive/commit/result p95/p99 with bulk, loss, jitter and congestion |
| Fairness | bounded work, mandatory deadlines, no indefinite starvation hidden |
| Recovery | explicit uncertainty, no old queue replay or duplicate effect |
| Local equivalence | same encoded semantics, no physical proof from Local |
| Actual infrastructure | approved Nostr/STUN profile, native peer/resource bounds and physical route tests |

Measure W1=100, W2=300, W3=600 component workloads, host and guest incl Full + Limited materialization, projection/codec/copy/queues, input-to-authoritative-commit and displayed result. Record actual sample count, browser/version/device/network and failure/cancel denominator. Metrics separately local completion, application receipt, actual wire/native if observed, queue age and bytes, copy/source/reassembly peak. Unknown distinct from zero. No private diagnostics. 7.47 sets final evidence-based acceptance thresholds; no arbitrary measured p95 now. If critical latency or sync time fails on one ordered channel, evaluate raw multiple lanes/partial reliability with explicit sequence/semantic guarantees and shared congestion, or PeerJS reserve with approved signaling/terms/identity. No automatic fallback or mandatory paid service. Native candidate control and provider permission gates from 7.8–11 remain open. No code/prototype/test run.

## 10. Ownership and candidate placement

| Owner | Responsibility |
| --- | --- |
| Match protocol | class registry, causal eligibility, priority, rate/age and outcome policy |
| Match sync | coherent scoped publication, base/dependency and bulk source/assembly |
| Core transport | neutral bounded offer/drain, byte ownership, actual SDK call and lifecycle |
| Config / Bootstrap | injected validated candidates and approved provider profile |
| Game | authoritative rules, state and scoped read/apply; no queues or network classes |
| App / Presentation | approved status, congestion/recovery indication; no native handles |

Candidate match/protocol/ scheduling/queue/transfer policy and match/sync/ source/assembly responsibilities; Core existing platform/tool/transport/ adapters. Exact paths 7.50, public contracts 7.49. No new root package or inter-area edge. Solo direct Game with no network or protocol initialization. No source scaffolding.

## 11. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-DELR01 | Reliable native channel mistaken for logical ordered delivery | Critical | 7.22/47/51 (11/13 practical where applicable) | ordered complete-unit traces |
| NET-DELR02 | SDK completion interpreted as remote receive or commit | Critical | 7.23/29 (11/13 practical where applicable) | lost after handoff |
| NET-DELR03 | Priority inferred from untrusted payload field | Critical | 7.20/24/45 (11/13 practical where applicable) | registry direction/class validation |
| NET-DELR04 | Priority overtakes required causal predecessor | Critical | 7.22/24/32 (11/13 practical where applicable) | phase and baseline dependency fixtures |
| NET-DELR05 | Strict priority starves required lower-class sync | Critical | 7.24/47 (11/13 practical where applicable) | sustained load and fairness |
| NET-DELR06 | Pending budget independently duplicated at each layer | Critical | 7.24/46/47 (11/13 practical where applicable) | aggregate ledger |
| NET-DELR07 | Control reserve treated as extra unbounded queue | Critical | 7.24/46 (11/13 practical where applicable) | reserve inside cap |
| NET-DELR08 | Tiny-message count causes disproportionate allocation | Critical | 7.46/47 (11/13 practical where applicable) | count and byte limits |
| NET-DELR09 | Rejected offer spins or copies unbounded input | Critical | 7.24/51 (11/13 practical where applicable) | admission before copy and wakeup |
| NET-DELR10 | Timed-out SDK promise allows parallel unbounded calls | Critical | 7.12/46/47 (11/13 practical where applicable) | actual in-flight ledger |
| NET-DELR11 | SDK inline threshold ignores metadata/header | Critical | 7.21/24 (11/13 practical where applicable) | exact encoded size |
| NET-DELR12 | Native negotiated max assumed always >= frame | Critical | 7.47/51 (11/13 practical where applicable) | mixed-browser actual cap |
| NET-DELR13 | Large application transfer monopolizes scheduler | Critical | 7.24/47 (11/13 practical where applicable) | lazy bounded chunks and critical delay |
| NET-DELR14 | Partial bulk is applied or reassembly overallocates | Critical | 7.24/36/46 (11/13 practical where applicable) | manifest/atomic validation |
| NET-DELR15 | SDK maxReceiveBytes assumed whole memory bound | Critical | 7.46/47 (11/13 practical where applicable) | combined actual peak |
| NET-DELR16 | Source staging bypasses pending/memory limits | Critical | 7.24/47 (11/13 practical where applicable) | bounded immutable source ledger |
| NET-DELR17 | Bulk exempt from burst interpreted unlimited bandwidth | Critical | 7.24/37/47 (11/13 practical where applicable) | shared path shaping |
| NET-DELR18 | Token bucket accumulates unlimited credits after suspension | Critical | 7.44/47 (11/13 practical where applicable) | bounded refill |
| NET-DELR19 | Infeasible transfer admitted under size/rate/deadline | Critical | 7.24/47 (11/13 practical where applicable) | preflight transfer arithmetic |
| NET-DELR20 | Coalescing drops discrete command or release | Critical | 7.24/29 (11/13 practical where applicable) | semantic replacement cases |
| NET-DELR21 | Snapshot coalescing breaks delta base or leaks scope | Critical | 7.32/36/45 (11/13 practical where applicable) | baseline/recipient validation |
| NET-DELR22 | Congestion changes Game tick/rules silently | Critical | 7.37/48 (11/13 practical where applicable) | unchanged simulation semantics |
| NET-DELR23 | Small chunks claimed to eliminate HOL | High | 7.47/52 (11/13 practical where applicable) | loss and bulk measurements |
| NET-DELR24 | Unknown native buffered bytes represented as zero | High | 7.46/47 (11/13 practical where applicable) | typed unknown metrics |
| NET-DELR25 | Receive overflow silently drops reliable data | Critical | 7.24/36/46 (11/13 practical where applicable) | explicit fault and recovery |
| NET-DELR26 | Local path proof mistaken for actual RTC latency | High | 7.51/52 (11/13 practical where applicable) | separate test evidence |
| NET-DELR27 | Old pending queue replayed after reconnect | Critical | 7.29/42 (11/13 practical where applicable) | fresh context and dedup |
| NET-DELR28 | Provisional budget or SLA presented as measured | High | 7.47/52 (11/13 practical where applicable) | actual measurements and denominators |
| NET-DELR29 | Fallback introduces unapproved service/cost | Critical | 7.47/52 (11/13 practical where applicable) | requirements-preserving review |

All open. Inherited NET-TRR/RTCR/TRYR/SIGR/ICER/LIFER and earlier risks remain separately tracked. Source clarification and candidate budgets do not close practical gates.

## 12. Connection & Transport block closure

| Substep | Document | Design |
| --- | --- | --- |
| 7.6 | [Transport Abstraction](06-transport-abstraction.md) | neutral byte API and capability boundary |
| 7.7 | [WebRTC Architecture](07-webrtc-architecture.md) | native RTC/SDP/ICE/channel |
| 7.8 | [Trystero Integration](08-trystero-integration.md) | pinned conditional adapter source audit |
| 7.9 | [Signaling & Peer Discovery](09-signaling-and-peer-discovery.md) | Nostr conditional profile and terms gate |
| 7.10 | [ICE, STUN & TURN](10-ice-stun-and-turn.md) | direct-first, TURN disabled |
| 7.11 | [Connection Lifecycle](11-connection-lifecycle.md) | owner/deadline/cleanup quarantine |
| 7.12 | this document | delivery, bounded scheduler and HOL gate |

24 decisions, 29 risk records (25 Critical, 4 High). 7.6–7.12 design complete subject to saved readback/diff. Delegated selections: one logical reliable ordered lane conditional; five application classes; <=8KiB inline units and <=4KiB bulk units; one actual SDK call per endpoint; shared pending cap and control reserve, bounded source/reassembly, explicit overload. Numerical values provisional. Material blockers: native resources/ordering/HOL, actual bandwidth/latency/peak, provider eligibility and route feasibility; exact registry/transfer/ACK/deadlines not yet final. Next 7.13 — Network Identity, start Session & Lobby. No stage8, source, installs, prototypes, provider activation, deployment or Blind writes.
