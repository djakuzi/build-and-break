# Rivet Paradox — State Validation & Resynchronization

## 7.36 — State Validation & Resynchronization

**Date:** 2026-12-07  
**Status:** state validation and bounded resync design; actual Game safety, final schemas, transport and performance evidence open.  
**Baseline:** djakuzi/build-and-break main bc1ff561bf3d5ccadb677cd4f729298f6d20b8e2.  
**Plan:** [Networking plan](00-networking-plan.md), [Serialization](21-serialization-and-runtime-validation.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Input recovery](29-command-results-and-input-recovery.md), [Full](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md), [Entities](33-entity-and-component-synchronization.md), [Structure](34-structural-and-physics-synchronization.md), [Gameplay](35-gameplay-state-and-event-synchronization.md).

## 1. Evidence and scope

Reviewed actual RP 7.11/18/21/22/24/29/31/32/35 and [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md). 7.22 strict current-binding seq and uncertain accepted handoff fence; 7.31 complete guarded replacement and actual application evidence; 7.32 exact retained anchor/generation and bounded pins; 7.29 unresolved active-input safety precludes unsafe next step. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only at a82b73ed1be0b34e2282e6b9719ec0ddbba34796 confirms matching retained base, full recovery and Limited public API. RP uses distinct state-only resync vs binding/run recovery and does not assume seamless resume. No new external technology claim or runtime test.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-RES01 | Validation layers | Technical ownership, wire, Match lineage, semantic Game, consumer readiness |
| NET-RES02 | Wire faults | No state repair of broken ordered route |
| NET-RES03 | Compatibility and lineage | Check exact agreed schema/catalog/config, epoch and publication identity |
| NET-RES04 | Reference and owner validation | Complete closure without claiming hidden-world completeness |
| NET-RES05 | Divergence evidence | Compare exact authorized documents, not private checkpoint or physical hashes |
| NET-RES06 | Failure taxonomy | Separate stale, recoverable delta, invalid full and local integrity faults |
| NET-RES07 | Stale view and input safety | Fence before recovery, retain only proven and permitted read |
| NET-RES08 | Recovery owner | One scoped incident, one current full response |
| NET-RES09 | Authority response | Current coherent scoped Full, stop dependent offers |
| NET-RES10 | Receiver during reset | Explicit response lineage and bounded retirement |
| NET-RES11 | Completion barriers | State applied, retention, readiness and gameplay are independent |
| NET-RES12 | Deadlines | Absolute bounded attempts and rolling incident protection |
| NET-RES13 | Resource protection | Existing shared queues and explicit one candidate lease |
| NET-RES14 | Local repair and authority failure | No remote restore or automatic full-world rollback |
| NET-RES15 | Diagnostics | Safe evidence not inferred truth |
| NET-RES16 | Verification and closure | Static policy checks, actual implementation gates remain |

## 3. Decisions

### 7.36.1. Validation layers (NET-RES01)

**Принято:** Core bounds owned bytes and observed endpoint, Protocol checks header/schema/direction/phase and strict seq, Match checks actual current authority binding, recipient, compatibility, epoch/ordinal and base, reconstruction validates complete normalized DTO/digest/closure, Game independently validates domain and safe guarded swap. Consumer rebind/readiness separate. Never import Core/network into Game; Full Game never accepts Participant State; Host local same shared protocol, Solo direct.

### 7.36.2. Wire faults (NET-RES02)

**Принято:** Retain 7.21/22: malformed exact-next current frame, invalid direction/schema or seq gap faults route, no skip/fill/reuse or arbitrary seq reset. Old generation dropped without current seq change; valid structurally ordered stale publication may consume seq as explicit semantic no-op. Accepted notHandedOff/indeterminate marks continuity suspect; no 705 past unknown hole as recovery guarantee. New binding only authorized 7.42. Wrong authority/source not treated as a missing base. Safe errors no raw payload or hidden fields.

### 7.36.3. Compatibility and lineage (NET-RES03)

**Принято:** Validate expected run/participant and actual endpoint, approved immutable Full-only/Delta profile, exact compatible semantic schema/world/rules/catalog. New epoch only explicit authorized rebase; ordinary same epoch ordinal greater and tick nondecreasing, same tick valid. Exact retained duplicate no reapply; conflicting retained ref/ordinal/content faults. Retired lower ordinal no apply or historical allocation. No fallback to older schema, private full state or guessed definition. Metadata tick equals DTO.

### 7.36.4. Reference and owner validation (NET-RES04)

**Принято:** Enforce 7.33–35 keys and counts, exact kinds/definitions/units/finite ranges, unique records/owner facts, required refs and approved opaque boundary; group association revision, pose/reference point, structural edges, typed signal/energy/control and mode/resource facts coherent. Unknown != zero/deleted, no hidden placeholders or generic cascade; not require visible graph equal full graph. Domain semantic validation Game-owned, Match structural/context checking not duplicate rules. Actual field leaves 7.49.

### 7.36.5. Divergence evidence (NET-RES05)

**Принято:** For Delta validate exact retained anchor and targetDigest over normalized full publication per7.32; transfer exact byte/manifest digest per7.24; Full-only inline no mandatory new digest beyond approved schema, actual current normalized identity evidence retained. Compare only same scoped ref/profile/epoch, not successive different ticks or two recipients. Missing pin, reconstruction mismatch or apply refusal observable sync discrepancy, not proof cheating; digest not auth and cannot establish remote honest world or omitted fact truth. No global checksum, native solver hash, periodic hash exchange or client lockstep.

### 7.36.6. Failure taxonomy (NET-RES06)

**Принято:** Recoverable only current authorized ordered route: missing/expired retained base, eligible baseline mismatch or otherwise valid delta reconstruction/digest/closure failure with old Game integrity known; fence dependency, one bounded full reset. Structurally malformed wire, conflicting identity, unauthorized epoch/source or compatibility fault route/run. Full candidate schema-valid but semantically invalid/required closure failure is authority/compatibility integrity fault, not repeated full request; known transient local allocation pressure may use one bounded local recovery only if safe resources released and parent policy allows; baseline no automatic reapply of same failed document. Unknown mutation/candidate integrity or after-swap consumer failure explicit local fault, not guess intact. No retry on deterministic validation fault.

### 7.36.7. Stale view and input safety (NET-RES07)

**Принято:** On entering resync invalidate affected action context/local target capabilities, stop ordinary input and dependent delta apply, clear stale interpolation and optional pending events, preserve actual discrete result/event high-water. Player best-effort approved 503 old lease while eligible; authority revokes affected external action/input leases on receiving resync, handles potential active control per7.29. If safety unproven stop shared runner before unsafe next tick and escalate 7.42/43; do not imply 705 itself neutralizes or pauses. Old coherent view only visibly stale/noninteractive and still authorized; if scope uncertain remove affected display, if integrity uncertain unavailable. No old key replay or hidden tick.

### 7.36.8. Recovery owner (NET-RES08)

**Принято:** Match Player sync owns one outstanding resync per recipient/run/current binding. Authority sync owns one response transaction for actual authorized seat, no peer-requested historical ref or other recipient. Candidate 705 payload resyncRef random16B, closed reason missingBase/expiredBase/staleLineage/reconstructionFailed/applyFailed (applyFailed only known recoverable local condition), lastApplied exact tuple or unavailable. No raw error, desired tick/base or credentials. 702 resync variant echoes exact resyncRef in Match envelope or purpose-bound fullState transfer parent; ordinary 702 and explicit startup/recovery remain distinct. 704 echoes actual response stateRef and resyncRef when required, actual apply/pin per profile. No new registry ID, 72 candidates; final discriminants7.49.

### 7.36.9. Authority response (NET-RES09)

**Принято:** On valid705 reserve transaction and mandatory receipt capacity; suspend new ordinary state for that recipient, discard unsent dependent work, keep actual accepted order and unfinished custody. Revoke affected action/input lease; choose latest coherent authorized Full from actual tick0/P11/idle, fresh ref/ordinal same epoch unless explicit authorized rebase. Delta profile exact next baselineGeneration under7.32; Full-only no pin. One mandatory 702 inline if fits, otherwise existing fullState transfer exact parent resyncRef/state identity. No new full in response to duplicate request, no replay accepted frame or second concurrent reset. Actual authorization recheck before offer; if superseded scope invalidates mandatory response, fail transaction/route safely, not transmit revoked facts. No indefinite bulk stream or scope truncation.

### 7.36.10. Receiver during reset (NET-RES10)

**Принято:** While awaiting response discard valid ordered old ordinary Full/Delta as retired semantic work, no apply/ACK/pin; preserve strict seq. Existing accepted reset or transfer may race request: reconcile exact known current owner, do not permit two reset sources. If in-flight reset can be proven same eligible transaction only by matching resyncRef or explicitly adopted already pending reset before request acceptance; baseline no adoption, retire/cancel before new full if possible, otherwise escalate. Track accepted reset generation separately from applied; only exact expected next generation may be applied; missing/skipped generation after failed/retired reset requires authorized rebind or fault, not guess. No apply of unsolicited epoch change. Full replacement validate complete, reserve pin if profile requires, actual swap/ACK.

### 7.36.11. Completion barriers (NET-RES11)

**Принято:** StateObserved 704 only actual coherent apply; Delta retained variant only after real reservation/pin. Authority records exact ref/resyncRef, re-enables ordinary publication only after required evidence; Player consumer rebind and current scoped read separate, no reapply after actual swap even if rebind fails. Same-run active state-only resync can return to read-ready if route intact, actual safety proof and consumer readiness; new ActionContextRef/605 input lease only after actual authorized owner eligibility and fresh local input. No new global activation message here, no implicit resume of paused/interrupted run; any recovery needing run activation delegated7.42/43. Old outcomes remain independent; no historical event or command replay.

### 7.36.12. Deadlines (NET-RES12)

**Принято:** Candidate first accepted705 starts player120s total resync deadline (local owner incident starts at detection, preoffer included in same total); authority deadline from validated first request120s clipped by current run/parent safety deadline. Response first valid inline or manifest within5s of first accepted request candidate; at most2 total705 accepted offers same exact resyncRef, one retry after2s if no response and proven ordered continuity, fresh wire seq, no new transaction or full resend. Once response begins no request retry; transfer<=120s clipped by remaining total, 7.24 conservative rate/margin and actual custody; apply/ACK included, no progress extension. Timeout/failure escalates, no automatic second full reset in incident. Candidate <=2 new resync incidents per recipient in rolling60s by each owner, third interrupts/faults; preserve across same-run rebind and rebase, no new requestRef loophole. Actual timer policy7.42/43 may tighten, no hard latency guarantee.

### 7.36.13. Resource protection (NET-RES13)

**Принято:** Keep aggregate outbound256KiB/256 including32KiB/32 mandatory reserve, ingress128KiB/128, one outbound source/one inbound content lease, <=4MiB normalized document charge, entity2048/relations4096/aggregate records8192, Delta pins <=2 per role and aggregate8MiB. Required response/704 capacity reserved, no arbitrary decoded history or second candidate while cleanup unresolved; actual parser, hash, copy, old/new Game and unresolved work accounted separately. 705 <=2048B,702<=8192B inline, existing transfer IDs/purpose; rate/deadline gate before allocate. Reject oversized complete state, no partial shard apply. Actual feasibility7.47.

### 7.36.14. Local repair and authority failure (NET-RES14)

**Принято:** Expected Limited candidate failure only retains last coherent view if Game guarantees intact. After actual swap, cleanup/readiness failure preserves actual applied fact but blocks readiness; no double apply. If Limited faulted, new independent Limited factory from fresh authorized complete state only with explicit owner cleanup/lease and current recovery policy7.42; no in-place resurrection. Full Game fault/unknown commit stops authority; no 705 can repair Full solver/continuation. Genuine Game history local trusted maintenance separate, explicit authorized epoch transition if supported; no automatic rollback, remote checkpoint, guest promotion, winner or Solo fallback.

### 7.36.15. Diagnostics (NET-RES15)

**Принято:** Collect bounded local reason categories, current phase, ages, attempted/applied count, baseline hit/miss, resync duration/attempts, actual swap/ready/cleanup evidence and byte/work charges. Unknown distinct zero, no hidden IDs, full state dumps, credentials, remote IP or precise private facts in diagnostics. Distinguish validation rejection, scope denial, adapter continuity fault, resource exhaustion and actual Game fault; App reads safe status only. No remote timestamps treated as local deadlines. Actual detection lag and false positive rates measured later.

### 7.36.16. Verification and closure (NET-RES16)

**Принято:** Test stale/duplicate/conflict, bad seq, incompatible profile, missing pin, digest/closure failure, invalid full, expected reject/unknown integrity, old response and exact resyncRef, reset generation race, timeout/retry/incident exhaustion, scope loss, input safety, post-swap consumer failure, full authority fault, W1–W3 and Local/Remote/Solo. No source, dependency, prototype, runtime/physical tests. Close State Synchronization design only; unresolved exact leaves/ordering/performance/safe release gates 7.38/42/43/47/49/51. Next7.37 Latency & Network Adaptation.

## 4. Validation and classification

| Layer | Evidence |
| --- | --- |
| Core | owned bytes, actual observed endpoint, resource bounds |
| Protocol | strict frame/schema/direction/phase/current seq |
| Match | actual binding, expected participant/profile, epoch/ordinal/ref, exact base |
| Reconstruction | complete candidate, normalized digest when required, typed keys/closure |
| Game | semantic owner invariants, safe owned candidate and guarded swap |
| Consumers | new incarnation, actual read/interaction readiness and cleanup |

No digest of private Full world, no exact cross-recipient comparison or client deterministic simulation. Transfer digest verifies bytes; Delta digest compares exact normalized scoped target. Neither proves honest authority or unseen facts. Full-only inline no mandatory extra checksum adopted. Unknown data never repaired with defaults. Required relations must resolve; partial visible group need not contain all true members. Retired publication no reapply. Invalid exact-next current wire faults route; valid ordered stale semantic publication may consume seq as explicit no-op. No resync by skipping missing wire sequence.

| Condition | Action |
| --- | --- |
| old ordinal | ignore |
| duplicate | ignore |
| wire gap | fault |
| wrong authority | fault |
| conflicting ref | fault |
| missing pin | resync |
| delta mismatch | resync |
| invalid Full | fault |
| unknown local integrity | fault |
| unresolved safety | interrupt |
| valid candidate | eligible |
Eleven static classification cases passed; not actual parser/Game/security tests. Current valid delta mismatch with intact old view can recover; invalid complete Full, incompatible contract and identity conflict fault. Actual local transient pressure only bounded explicit safe policy, no automatic duplicate apply. Unknown integrity makes state unavailable, not stale usable data.

## 5. State-only resync protocol

```mermaid
stateDiagram-v2
 [*] --> current
 current --> fenced
 current --> faulted
 fenced --> requestPending
 fenced --> interrupted
 requestPending --> awaitingFull
 requestPending --> interrupted
 requestPending --> faulted
 awaitingFull --> validating
 awaitingFull --> interrupted
 awaitingFull --> faulted
 validating --> applied
 validating --> interrupted
 validating --> faulted
 applied --> readReady
 applied --> interrupted
 applied --> faulted
 readReady --> current
 readReady --> interrupted
 readReady --> faulted
 interrupted --> [*]
 faulted --> [*]
```
9 reachable states, 19 transitions (excluding initial/terminal pseudo nodes). current/readReady distinguish actual coherent state and restored consumer readiness. State-only incident is not connection recovery or run activation. Escalate unsafe held state under7.29/42/43; no hidden cleanup tick.

Conceptual 705 refinement, final7.49:
```ts
interface iStateResyncRequest {
  readonly resyncRef: tResyncRef;
  readonly reason: tApprovedResyncReason;
  readonly lastApplied: tLastAppliedEvidence;
}
```
resyncRef random16B, exact current R and actual seat/run/binding. lastApplied exact ref/ordinal/epoch/tick or unavailable, not request for history. Closed reasons missingBase/expiredBase/staleLineage/reconstructionFailed/applyFailed (last only known recoverable local cause). 702 explicit resync variant correlates same ref; fullState transfer parent binds exact resyncRef and state tuple; 704 exact response identity and correlation, appliedOnly or appliedAndRetained per profile. No new registry ID, 72 preliminary. Existing active/recovering phases subject to owner policy, startup and connection recovery separate. No new arbitrary request or activation channel.

```mermaid
sequenceDiagram
 participant P as Player Match
 participant A as Authority Match
 participant G as Limited Game
 P->>P: fence old view / dependent Delta
 P->>A: 705 exact current resyncRef
 A->>A: reserve one response, fence affected input
 A->>P: fresh 702 or eligible fullState transfer
 P->>P: verify exact transaction, lineage, complete target
 P->>G: controlled full replacement
 G-->>P: actual coherent application
 P-->>A: 704 exact applied evidence and retention if required
 P->>P: rebind consumers, wait for actual safe input eligibility
```
Authority revokes old context and input lease, no assumption of neutral state; if active-risk not resolved stop before next unsafe step. Valid ordered old ordinary state retired while waiting. No new ordinary state after response accepted until required 704; already accepted order preserved. No second pending reset, no silent adoption of unrelated in-flight reset. Exact next baselineGeneration; track recognized reset separately from applied; if sequence cannot be reconciled fault/authorized rebind. Same publication epoch unless explicit authorized rebase. Full-only no pin, Delta requires real pin and ACK. Current scoped projection only; no historical lookup. Old stale display only if still authorized and clearly noninteractive; uncertain scope/identity => remove affected display. Actual swapped state not undone for readiness failure. Same-run read recovery only with safe route and actual readiness; new control lease and fresh press required, paused/interrupted run activation only under7.42/43.

## 6. Deadlines and resource gates

| Candidate | Policy |
| --- | --- |
| outstanding resync | one per participant/current binding |
| total owner-local incident deadline | 120s from detection (Player), first validated request (Authority), clipped by parent |
| first valid response/manifest | 5s from first accepted 705 |
| request offers | at most2 total, same ref, one retry at2s if no response and continuity proven |
| response | one fresh complete Full, no repeat after accepted response |
| transfer | existing <=120s clipped by remaining incident, 32KiB/s cap and10s margin |
| new incidents | <=2 in rolling60s per recipient/run; third escalates |
| 705 / 702 inline | <=2048B / <=8192B |
| complete document charge | <=4MiB, existing single source/content leases |

No deadline extension by progress or request retry; apply and required evidence inside total. Incident limiter preserved across same surviving run rebind/rebase. No second automated reset in same incident. Actual safety/run deadline may be shorter; escalation not guaranteed recovery. Existing pending256KiB/256 incl32KiB/32 mandatory reserve, ingress128KiB/128, record caps2048 entities/4096 relations/8192 aggregate, Delta pin8MiB aggregate, no extra unbounded queue. Actual parser/digest/decoded/old-new Game and unfinished tasks separate charges. Full oversize explicit infeasibility, never truncate or recurring bulk. 7.47 actual measurement.

## 7. Failure ownership and verification

Expected rejected candidate leaves old view only if Game proves intact; stale/noninteractive/authorized only. Unknown integrity faults; post-swap consumer/cleanup failure preserves actual swap evidence, no second apply. Faulted Limited replacement only new independent factory with explicit cleanup/current recovery owner; no in-place resurrection. Full authority fault cannot be repaired with Participant State; trusted Game history maintenance separate and explicit epoch transition if supported. No guest promotion or fake result. Retain discrete high-water/actual results and event fences; no old input/event replay. Safe diagnostics reason/age/count/bytes and actual apply/cleanup evidence, no private IDs or payload.

| Test gate | Required oracle |
| --- | --- |
| stale/ref conflict/bad seq | no reapply or wire gap repair |
| missing pin/digest mismatch | one eligible current Full |
| invalid Full/unknown integrity | fault, no recursive reset |
| exact response ref/old reset generation | reject unrelated response, no guessed generation |
| duplicate705/timeout/quota | one response, bounded escalation |
| revoked scope during transfer | no stale disclosure or input |
| active held risk | actual safe neutral proof or interrupt before next tick |
| actual swap and consumer failure | separate evidence and readiness |
| Full authority fault | no limited recovery mistaken for canonical repair |
| W1–W3 / Local Remote Solo | measured resource, recovery and actual transport evidence |

Static graph and classification only. Exact schemas7.49; recovery7.42/43; measured performance7.47; tree7.50; tests7.51. No production code or dependencies.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-RESR01 | Malformed current frame consumed as harmless stale | Critical | 7.49/51 |
| NET-RESR02 | Wire gap repaired with arbitrary seq reset | Critical | 7.49/51 |
| NET-RESR03 | Unauthorized source treated as recoverable base miss | Critical | 7.49/51 |
| NET-RESR04 | Unapproved epoch or incompatible definition accepted | Critical | 7.49/51 |
| NET-RESR05 | Digest interpreted as proof of honest Full Game | High | 7.45/51 |
| NET-RESR06 | Hidden completeness inferred from scoped closure | Critical | 7.49/51 |
| NET-RESR07 | Invalid Full retried indefinitely | Critical | 7.49/51 |
| NET-RESR08 | Failed apply leaves unknown state interactive | Critical | 7.49/51 |
| NET-RESR09 | Resync automatically resumes unsafe held control | Critical | 7.42/43/51 |
| NET-RESR10 | Old input cached and replayed | Critical | 7.42/43/51 |
| NET-RESR11 | Resync request exposes arbitrary history | Critical | 7.49/51 |
| NET-RESR12 | Duplicate request generates second Full response | Critical | 7.49/51 |
| NET-RESR13 | Old ordinary update applied during reset | Critical | 7.49/51 |
| NET-RESR14 | Reset generation skipped after retired transfer | Critical | 7.49/51 |
| NET-RESR15 | StateObserved implies readiness or activation | Critical | 7.42/43/51 |
| NET-RESR16 | Retained ACK emitted without actual pin | Critical | 7.49/51 |
| NET-RESR17 | Post-swap consumer failure causes repeat apply | Critical | 7.49/51 |
| NET-RESR18 | Timeout extends on progress | Critical | 7.49/51 |
| NET-RESR19 | Resync incident quota reset on rebind | Critical | 7.42/43/51 |
| NET-RESR20 | Resync flood consumes safety reserve | Critical | 7.49/51 |
| NET-RESR21 | Second candidate allocated before actual cleanup | Critical | 7.49/51 |
| NET-RESR22 | Oversized Full truncated or split-applied | Critical | 7.49/51 |
| NET-RESR23 | Limited repair mutates Full Game or uses remote checkpoint | Critical | 7.49/51 |
| NET-RESR24 | Full fault creates fabricated winner | Critical | 7.42/43/51 |
| NET-RESR25 | Unknown old result treated as failed command | Critical | 7.49/51 |
| NET-RESR26 | Actual W2 resync feasibility unmeasured | High | 7.47 |
| NET-RESR27 | Static policy fixtures mistaken for runtime tests | High | 7.52 |
| NET-RESR28 | Stale authorized read leaks revoked scope | Critical | 7.45/51 |

All open; previous risks retained.

## 9. State Synchronization block closure

| Substep | Document | Design outcome |
| --- | --- | --- |
| 7.30 | [State synchronization](30-state-synchronization-architecture.md) | authority scoped hybrid |
| 7.31 | [Participant State and Full](31-participant-state-and-full-snapshot.md) | complete scoped publication and apply |
| 7.32 | [Delta and baselines](32-delta-snapshot-and-baselines.md) | exact retained anchor |
| 7.33 | [Entities](33-entity-and-component-synchronization.md) | semantic IDs and owner records |
| 7.34 | [Structure and physics](34-structural-and-physics-synchronization.md) | coherent group/graph/pose |
| 7.35 | [Gameplay and events](35-gameplay-state-and-event-synchronization.md) | committed facts and scoped occurrences |
| 7.36 | this document | bounded validation and resync |

16 decisions, 28 risks (25 Critical, 3 High). Block design complete after verified save; not implementation. Actual W2 bandwidth/CPU/memory, ordering, exact schemas, event/Blueprint readiness and unresolved Game neutralization proof remain open. Next7.37 — Latency & Network Adaptation. No source/dependency/prototype/provider/deployment/Blind changes or stage8.
