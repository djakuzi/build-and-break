# Rivet Paradox — Connection Lifecycle

## 7.11 — Connection Lifecycle

**Date:** 2026-12-07.  
**Status:** technical lifecycle design selected; runtime, timing, provider and native bounds gates open.  
**Baseline:** djakuzi/build-and-break main af682793edb8a172c0f71818435b60e5a2fde786.  
**Plan:** [Networking plan](00-networking-plan.md); [Execution](05-network-execution-architecture.md); [Transport](06-transport-abstraction.md); [WebRTC](07-webrtc-architecture.md); [Trystero](08-trystero-integration.md); [Signaling](09-signaling-and-peer-discovery.md); [ICE](10-ice-stun-and-turn.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and scope

Re-read RP plan and 7.5/6/8/9/10, preserve separate Game and Match lifecycle and ownership. Blind [App lifecycle](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/app-lifecycle.md) supports explicit cancellation and scoped UI cleanup; target reference, not network implementation. No Blind mutation.

Pinned Trystero 0.27.0 source, focused inspection:
- [peer.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer.ts): 24–38 timers/candidate limits, 115–155 terminal guard and pending cleanup, 560–606 overlapping native states and grace.
- [strategy.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/strategy.ts): 168–183 occupied/leaving registry, 215–250 cleanup, prior 7.9 stopRelays.
- [room.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/room.ts): 1013–1088 leave, 1890–1914 peer/user subscriptions.
- [handshake.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/handshake.ts): defaultHandshakeTimeoutMs=10000, 523–545 activates only current handshake entry.
- [offer-manager.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/offer-manager.ts): explicit lease/claim/reclaim, destroys failed offer and one retry, actual global concurrent native resource bound not established.
- [types.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts): 54–92 errors, Room ready/subscriptions; [relay-manager.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/relay-manager.ts): socket retry with randomized delay and exponentially increased period.
- Standards checked 2026-12-07: [W3C WebRTC](https://www.w3.org/TR/webrtc/), [MDN connectionState](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/connectionState), [iceConnectionState](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/iceConnectionState), [DataChannel readyState](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/readyState).

No runtime tests, source changes, dependencies, service activation or deployments. Nostr and STUN approved profile gates from 7.9/10 unresolved. State/timing values are architecture candidates, not observed performance.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-LIFE01 | Independent lifecycle axes | Separate operation, group, discovery, endpoint, admission and Game |
| NET-LIFE02 | Operation ownership | Single active acquisition owner and generation |
| NET-LIFE03 | Preflight | Validate profiles and options before network |
| NET-LIFE04 | Technical acquisition | Own Room immediately, await ready separately |
| NET-LIFE05 | Group state | Opening, ready, failed, closing, closed |
| NET-LIFE06 | Endpoint state | Opening, open, interrupted, failed, closing, closed |
| NET-LIFE07 | Observation mapping | Public events plus read-only native observations |
| NET-LIFE08 | Acquisition deadlines | Finite local budgets, distinct from SDK timers |
| NET-LIFE09 | Clock and timer semantics | Monotonic absolute deadlines, no timer guarantees |
| NET-LIFE10 | Cancellation | Logical invalidation precedes asynchronous cleanup |
| NET-LIFE11 | Transient interruption | Preserve context only if technical path proven |
| NET-LIFE12 | Replacement and recovery | New native context requires new ref and re-admission |
| NET-LIFE13 | Retry policy | SDK internal retries, no competing app loop |
| NET-LIFE14 | Candidate bounds | Logical limits and explicit native resource gate |
| NET-LIFE15 | Send lifecycle | Stop routing on interruption and terminal transition |
| NET-LIFE16 | Subscription lifetime | Versioned snapshots and deferred notifications |
| NET-LIFE17 | Endpoint closure | Logical release distinct from native eviction |
| NET-LIFE18 | Group cleanup | Idempotent close with actual evidence |
| NET-LIFE19 | Cleanup timeout and quarantine | Bound caller wait without pretending native cleanup complete |
| NET-LIFE20 | Error taxonomy | Typed neutral operation error and retry eligibility |
| NET-LIFE21 | Discovery and transport independence | Relay outage not automatic match termination |
| NET-LIFE22 | Local path lifecycle | Common endpoint lifecycle without external discovery |
| NET-LIFE23 | Diagnostics | Track observations and durations with privacy-safe evidence |
| NET-LIFE24 | Ownership and placement | Keep technical lifecycle in Core, session policy in Match |
| NET-LIFE25 | Evidence and handoff | Design only, test state permutations and bounded resources |

## 3. Decisions

### 7.11.1. Independent lifecycle axes (NET-LIFE01)

**Принято:** Do not use a global isConnected. Core owns group/endpoint states and observed discovery health; Match owns current operation, admitted context and run, Game owns domain lifecycle. Group ready only indicates technical initialization; absence of peer in lobby is not a failure. Native observations are not authoritative session results.

Основания: NET-TR02/09; NET-TRUST08; NET-EXEC17; NET-SIG15.

### 7.11.2. Operation ownership (NET-LIFE02)

**Принято:** Explicit create/join intent allocates operation token, cancellation scope, monotonic deadline and resource ledger before acquiring anything. No overlapping create/join for same app; repeated UI click observes same pending operation or explicit cancel/replace after cleanup. Candidate unpublished until current operation check succeeds. A newer operation cannot publish old resources.

Основания: NET-TR10; NET-EXEC08/17; ARCH-CO14/16.

### 7.11.3. Preflight (NET-LIFE03)

**Принято:** Validate approved common discovery and STUN profile, supported browser, invitation shape and limits before SDK acquisition. No approved profile means unavailable without opening external connection. No runtime fallback to unapproved defaults. Explicit no TURN baseline and no network in Solo. Actual invitation verification and version rules 7.14–16.

Основания: NET-SIG09/10/20; NET-ICE07/08; NET-TR22.

### 7.11.4. Technical acquisition (NET-LIFE04)

**Принято:** joinRoom returns Room synchronously, so register its ownership immediately even if ready rejects or cancellation occurs. Install bounded receive gate and listeners at earliest safe supported point, then reconcile public snapshots. Await room.ready with owner deadline; no peer wait implied. Handle synchronous joinRoom throw and asynchronous rejection distinctly. No second room creation to bypass occupied registry; SDK may finalize leaving slot internally, RP waits verified cleanup instead.

Основания: NET-TRY03; strategy.ts168–183; NET-TR10/11.

### 7.11.5. Group state (NET-LIFE05)

**Принято:** Group ready only after current technical initialization succeeded. Discovery health orthogonal and can be unknown/degraded; remote peer absence not group failure. Fatal owner/config/setup fault -> failed, no routing; cleanup -> closing -> closed with release evidence. No resurrection after failed. New acquisition fresh owner. Local pair has equivalent explicit ownership without discovery.

Основания: NET-TR02/09/19; NET-SIG15.

### 7.11.6. Endpoint state (NET-LIFE06)

**Принято:** Opening native context if observable, otherwise publish only SDK activated peer. open requires current expected data path evidence; for SDK onPeerJoin after internal handshake is baseline activation evidence, not RP admission. interrupted rejects new sends. failed terminal data-path fault, cleanup still required; closed no routing. Technical ref allocated fresh for each native incarnation, even if SDK peerId reused. No endpoint resurrection after leave.

Основания: NET-TR04/09; NET-TRY07; NET-RTC14.

### 7.11.7. Observation mapping (NET-LIFE07)

**Принято:** Subscribe onPeerJoin/Leave and onError with owner guards, reconcile getPeers after registration and on wakeup. Do not treat onUserLeave as endpoint leave when another tab remains. Optional read-only PC state/listeners or bounded observation at existing pump within adapter; never mutate SDK-owned PC, no private channel. Explicit failed/closed evidence dominates contradictory connected evidence, disconnected in either native axis conservatively interrupt; recovery requires same PC/context and positive usable-path evidence, not just ICE checking. If insufficient visibility keep unknown/interrupted and bounded policy. SDK state overlap implementation is a test gate.

Основания: peer.ts560–606; room.ts1897–1914; NET-TRY18; NET-RTC14.

### 7.11.8. Acquisition deadlines (NET-LIFE08)

**Принято:** Design candidates: group initialization 10s, guest total technical join 30s from explicit connect intent, first usable technical peer deadline bounded by remaining total; no additive reset on intermediate progress. Host create publishes invite after technical room ready; waiting for invited guest is separate lobby lifetime, not 30s failure. Host per-observed candidate preparation 15s candidate after first observation, cannot claim cap on unobserved SDK native peers. Lobby idle expiry candidate 30min, review 7.14/17. Existing feasible-route setup p95 <=15s remains target not deadline. Application admission/start/recovery timers separate 7.15/18/42.

Основания: NET-REQ22; NET-SIG17; NET-TR10; NET-EXEC16.

### 7.11.9. Clock and timer semantics (NET-LIFE09)

**Принято:** Use injected Core monotonic clock and explicit absolute deadline; callbacks only wake owner, recheck now and generation before accepting completion. At exact deadline timeout wins unless completion already committed by owner before deadline. Browser may suspend callback delivery; on resume expire overdue work without catch-up retry storm. No wall clock, Game tick, remote timestamp or synchronous wait for deadlines. Timer durations are candidates until profile evidence.

Основания: NET-TR14/21; NET-PR19/22; NET-EXEC21.

### 7.11.10. Cancellation (NET-LIFE10)

**Принято:** Cancel marks operation terminal once, invalidates publication token, aborts owned tasks and closes current/candidate leases. AbortSignal used where public SDK accepts; room.ready may not be abortable, do not claim abort kills underlying promise. Observe late resolution/rejection and dispose any late acquired handle exactly once. Cancelled UI state distinct from network error; cleanup state retained until actual release. No hidden restart on cancel.

Основания: NET-TR10/14/19; NET-EXEC17/20.

### 7.11.11. Transient interruption (NET-LIFE11)

**Принято:** On observed disconnected or current delivery failure indicating unavailable path, block new offers, notify Match and retain surviving context temporarily. Existing pending sends settle truthfully, not automatically replayed. Candidate RP interruption observation window 5s from first interruption, no reset by checking/partial progress; SDK itself has 5s disconnected grace in certain branches, not exact app deadline. At expiration mark logical failure and trigger bounded cleanup policy. Resume same ref only if no terminal event, same underlying context and usable-path evidence before expiry. Match still checks scope/current admission before gameplay resumes, 7.41–42.

Основания: NET-TR09; NET-ICE18; peer.ts560–606; NET-AUTH05/20.

### 7.11.12. Replacement and recovery (NET-LIFE12)

**Принято:** SDK can continue discovery after peer loss; classify newly activated peer as candidate with new ref even same user/peer ID. No automatic application admission or old send queue transfer. Recovery policy external to Core, exact identity and resume authorization 7.13/15/42; full scoped refresh before resumed gameplay as required. No manual restartIce/PC mutation in SDK path; no migration, no fabricated result or silent Solo conversion. Do not conflate native recovery with surviving Full Game.

Основания: NET-TR04/19; NET-TRY20; NET-ICE18; NET-EXEC18.

### 7.11.13. Retry policy (NET-LIFE13)

**Принято:** Retain SDK relay jitter/backoff and retirement; one explicit connect attempt per owner, no automatic new room retry baseline. Explicit user retry after verified cleanup and policy eligibility; local initial retry cooldown candidate 3s for ordinary non-policy failures, not permission to override longer relay/provider cooldown. If rate-limited/restricted, preserve observed cooldown or block until approved policy permits; do not reset SDK limits by rejoin. No parallel strategies, repeated join or identity rotation. Actual reconnect window/budget for active run 7.42.

Основания: NET-SIG13/17; NET-TRY19; NET-TR10.

### 7.11.14. Candidate bounds (NET-LIFE14)

**Принято:** At most one remote admitted endpoint and at most one unpublished candidate lease in current group baseline; no unbounded list of rejected endpoint objects. Additional observed candidate rejected logically, close if actual capability; distinct-user eligible moderation only under admission policy. Same-user duplicate cannot be evicted via generic public per-peer close; if extra native resources cannot be proven bounded/released, fail and close entire group, rather than silently retain unlimited peers. Does not bound pre-activation SDK allocations; native offer/handshake/PC count remains hard suitability gate. 7.15/46/47 verify actual limits.

Основания: NET-TRY09/10/23; NET-TRUST12/20; NET-TR19.

### 7.11.15. Send lifecycle (NET-LIFE15)

**Принято:** offerSend only open current lease; no hidden queue for reconnect. Reject before acceptance on cancelled/closed/unsupported/limit. On interrupt cancel pending work under owner; notHandedOff only proven, indeterminate if possible handoff, completed ticket not rewritten. Settle accepted tickets once by deadline; account actual still-running SDK work until release. Match owns outcome correlation and held-control recovery, no replay or game success inferred.

Основания: NET-TR06/14; NET-TRY14; NET-EXEC19.

### 7.11.16. Subscription lifetime (NET-LIFE16)

**Принято:** Single drain owner. Subscribe then reconcile snapshot; deferred coalesced wakeups, no callback directly steps Game. Check captured group token, endpoint ref and current lease before enqueue and before drain. Unsubscribe idempotent and suppress queued notifications after unsubscribe; close snapshot remains readable. Listener exception cannot prevent other cleanup; avoid retaining raw callbacks/payloads. Event history not authoritative roster.

Основания: NET-TR07/11; NET-EXEC11/17; NET-TRY13.

### 7.11.17. Endpoint closure (NET-LIFE17)

**Принято:** Invalidate endpoint route and lease first, deny offers/drains except authorized terminal status, abort tickets, clear buffers and listeners. If native owner supports close use actual capability, otherwise nativePeer logicalOnly/unknown. Local pair closes both directions and reports peer loss. Trystero roles ban is user-wide moderation, not generic peer close; never call PC.close as workaround. Group owns unresolved native peer resources. No remote receipt guarantee.

Основания: NET-TR19; NET-TRY10/18; NET-EXEC20.

### 7.11.18. Group cleanup (NET-LIFE18)

**Принято:** One close promise per owner, invalidate and stop producers, unsubscribe, abort pending work, close logical endpoints, call public room.leave once, verify release evidence from supported API/ledger. Source leave includes best-effort leave action and 50ms flush grace, clears handshake/peer resources; strategy cleanup releases offers and relay refs. Not a remote ACK or hard bound. Preserve App-owned resources and other rooms' shared relay leases. No setRelayConnectivity as per-room cleanup.

Основания: room.ts1013–1088; strategy.ts215–250,574–594; NET-SIG14; NET-TR19.

### 7.11.19. Cleanup timeout and quarantine (NET-LIFE19)

**Принято:** Candidate local close wait 2s; on timeout return cleanupPending/cleanupFailed evidence (refine NET-TR19 result in 7.49), logical state closed for routing but separate release state pending/failed. Track outstanding actual cleanup in owner ledger, handle late settlement; no repeated cleanup calls or orphan tasks. At most one unresolved retired group in application; refuse new remote acquisitions until proven released or explicit app restart under user control. No forced reload, no unbounded wait in UI, no claim GC proves release. Local Solo remains available when safe independent resources released; do not reuse old network context.

Основания: NET-TR19; NET-PR22; NET-EXEC20.

### 7.11.20. Error taxonomy (NET-LIFE20)

**Принято:** Use stable Core error code and stage, scope group/endpoint/offer, local evidence and safe detail. RoomError code mapping in §7; ActionError kind maps timeout/disconnected/aborted/rejected with conservative handoff evidence. No raw SDK messages, appId/roomId, cause, peer IDs or credentials in default UI/log. Distinguish cancellation, unavailable, timeout, technical rejection, fault and cleanup evidence. No exact NAT diagnosis or game defeat from SDK error.

Основания: types.ts54–92; NET-TR15/21; NET-ICE17.

### 7.11.21. Discovery and transport independence (NET-LIFE21)

**Принято:** Discovery health unavailable/degraded does not itself close an existing healthy RTC endpoint. Actual SDK behavior must be verified; if new link requires negotiation, unavailable discovery may block rejoin. No new gameplay data on signaling, no unapproved TURN fallback. Match decides interruption according to actual path and run policy, not relay count. Missing evidence unknown.

Основания: NET-SIG15/16; NET-TRUST22; NET-ICE17.

### 7.11.22. Local path lifecycle (NET-LIFE22)

**Принято:** Local pair acquired only for multiplayer or explicit test. Two owned endpoints deferred delivery, no RTC/identity/relay service. Close one invalidates pair traffic and notifies other endpoint; no local auto-reopen, new pair fresh refs. Local interruption only explicit fault/testing or owner lifecycle, no artificial NAT failure. Same send settlement/queue/cancel contract, Solo no transport.

Основания: NET-TR17; NET-EXEC05/07; NET-TR19.

### 7.11.23. Diagnostics (NET-LIFE23)

**Принято:** Record stage transition reason code, monotonic durations, counts of current/retired leases and pending tickets, actual cleanup evidence, optional path classification and SDK/native state. Unknown != zero. No raw addresses, payloads, invite, credentials, unredacted native error or persistent identity in default logs. Setup percentiles among successes plus failure/cancel denominator; no current measurement. Diagnostic bounds 7.46, performance 7.47.

Основания: NET-TR21; NET-REQ23; NET-ICE15/16.

### 7.11.24. Ownership and placement (NET-LIFE24)

**Принято:** Extend candidate core/platform/tool/transport/ owner/group/endpoint responsibilities; private web adapter maps SDK, local adapter implements pair. Match Session owns explicit operation deadline/retry/profile and admitted context, Run owns leases as transferred. Config injected, no Core->Config/Game/Match, no Match->SDK or Game network state. App status projection only. Exact public signatures and file tree 7.49/50.

Основания: NET-TR01/22; NET-EXEC08/23; ARCH-CORE05/19.

### 7.11.25. Evidence and handoff (NET-LIFE25)

**Принято:** Conformance on local/fault adapter, source-pinned SDK mapping, actual browser and physical routes separately. Test cancel before/after ready, duplicate join, stale callback/peer replacement, disconnect mixed states, deadlines while suspended, cleanup timeout, same-user extra peers and no Solo network. No production service approved or runtime tested. 7.12 delivery/backpressure next; session identity/admission and actual recovery later. All timing and cap values candidate, not measured.

Основания: NET-REQ24; NET-TRY23; NET-ICE21/22.

## 4. State machines and context

| Axis | Owner | States or observations |
| --- | --- | --- |
| Operation | Match coordinator / Session | idle, acquiring, succeeded, cancelled, failed; cleanup orthogonal |
| Group | Core | opening, ready, failed, closing, closed |
| Discovery | Core | pending, usable evidence, degraded, unavailable, unknown |
| Endpoint | Core | opening, open, interrupted, failed, closing, closed |
| Release | actual resource owner | notStarted, pending, released, failed, unknown |
| Admission | Match | provisional, admitted/rejected/revoked (7.15 refines) |
| Run / Game | Match / Game | independent lifecycle from 6.33 and later 7.18/43 |

```mermaid
stateDiagram-v2
 [*] --> Opening
 Opening --> Ready: technical initialization
 Opening --> Failed: setup failure
 Ready --> Failed: fatal group fault
 Opening --> Closing: cancel
 Ready --> Closing: leave
 Failed --> Closing: release
 Closing --> Closed: routing terminated
 Closed --> [*]
```

Group closed is logical terminal status; native release evidence separate. A healthy group may have zero endpoints, discovery unavailable, or a failed endpoint. No resurrection.

```mermaid
stateDiagram-v2
 [*] --> opening
 opening --> open
 opening --> failed
 opening --> closing
 open --> interrupted
 open --> failed
 open --> closing
 interrupted --> open
 interrupted --> failed
 interrupted --> closing
 failed --> closing
 closing --> closed
 closed --> [*]
```

Design graph validated: 6 states reachable from opening, 11 permitted edges; closed terminal, failed only cleanup. Interrupted→open requires same context, usable evidence and deadline. This is static graph check, not runtime proof.

| Transition | Required evidence | Effect |
| --- | --- | --- |
| opening→open | current expected technical path/SDK activation | eligible technical lease, not admitted |
| open→interrupted | observed path unavailable, no terminal evidence | reject new offers, notify Match |
| interrupted→open | same live context and positive recovery before deadline | technical availability only |
| opening/open/interrupted→failed | terminal event or owner policy deadline | revoke route, no resume |
| any eligible→closing | close/cancel | invalidate route, stop tasks |
| closing→closed | logical release completed | native release evidence may be pending |

Technical context contains owner operation generation, group instance, endpoint ref and local observed incarnation; not wire run ID. SDK peerId may repeat, fresh ref if native context replaced. No stale callback can publish when captured token differs from current. Game incarnation independent. Admission and reconnect identity 7.13/15/42.

## 5. Acquisition, cancellation and ownership

```mermaid
sequenceDiagram
 participant M as Match operation owner
 participant C as Core adapter
 participant S as SDK room
 M->>M: preflight and allocate token/deadline
 M->>C: acquire group
 C->>S: joinRoom
 S-->>C: owned Room handle
 C->>C: register lease, gate and subscriptions
 alt readiness before deadline/current
 S-->>C: ready
 C-->>M: technical group ready
 M->>M: publish current group
 else cancel or timeout or rejection
 M->>C: invalidate and abort
 C->>S: leave once under owner
 S-->>C: late completion or cleanup evidence
 C->>C: dispose late handles, never publish
 end
```

Host create operation ends when current group initialized and effective invite metadata available (7.14 details). Host waiting for guest is separate lobby lifetime. Guest join total technical deadline starts at explicit intent and includes initialization/discovery/SDK handshake; application admission remains separate. No premature Full Game creation before cheap checks and session preparation.

Register ownership immediately when synchronous factory returns a handle, even if asynchronous initialization fails. Subscribe before reconciliation, bounded onReceive gate and onMessage registration as early as supported. No assumption all SDK callbacks can be installed before native activity; actual race/early allocation evidence required. Catch sync throw, ready rejection, cancellation and timeout separately. Single owner settles operation once. SDK registry rejects occupied app/room, may finalize leaving slot; RP does not rely on implicit finalization to bypass cleanup. Never use global socket control as room close.

```ts
// Design sketch; not production code.
interface iConnectionOperationContext {
  readonly localGeneration: number;
  readonly deadlineAtMs: number;
  readonly signal: AbortSignal;
}
type tReleaseEvidence =
  | { kind: 'released' }
  | { kind: 'pending' }
  | { kind: 'failed'; error: iTransportError }
  | { kind: 'unknown' };
```

Refine NET-TR19 close result in 7.49 with separate native and group release evidence; no API implementation or exact new signature fixed. A timeout ends local waiting, not necessarily native work. Keep ledger of actual owned resources and pending tasks.

## 6. Timing policy and SDK evidence

| Timer | Candidate RP value | Meaning |
| --- | ---: | --- |
| Group initialization | 10 s | bounded local wait for ready |
| Guest total technical join | 30 s | absolute from intent; includes group setup and discovery/SDK handshake |
| Host observed candidate preparation | 15 s | per observed candidate, not bound on unseen native PCs |
| Host lobby idle expiry | 30 min | candidate review in 7.14/17, not match duration |
| Transient path interruption | 5 s | local logical observation window, not app rejoin deadline |
| Ordinary explicit retry cooldown | 3 s minimum | never overrides provider cooldown or terminal policy |
| Local close wait | 2 s | caller wait, not native release guarantee |
| Feasible-route setup p95 | <=15 s | prior performance target, not timeout |

All candidates injected through controlled Config; final limits 7.12/15/17/18/42/46/47. Use monotonic absolute times; no reset on partial progress; stage deadline min(remaining total, stage cap). Deadline tie: completion already committed wins, otherwise expiration wins. JS timers may run late; on resumed execution recheck before mutation. Browser suspension policy later 7.44. No continuous timer dependence in Game.

| Pinned SDK internal constant | Value | Meaning / caveat |
| --- | ---: | --- |
| iceTimeout | 15 s | nontrickle gathering wait, not total connection timeout |
| iceCandidateSettleMs | 150 ms | nontrickle settle after expected candidate |
| disconnectedCloseDelayMs | 5 s | conditional disconnected branch |
| defaultHandshakeTimeoutMs | 10 s | SDK identity handshake, not RP admission |
| maxPendingRemoteCandidates | 128 | per native peer staging, not all peers |
| maxRemoteCandidateSdpLength | 8192 chars | native candidate input bound |
| leaveFlushGraceMs | 50 ms | best-effort leave flush, no remote ACK |
| socket retry period | 3333 ms to 60 s | random delay within period, not fixed schedule |
| relay health cooldown | 60 s to 15 min | prior 7.9 source |

Source peer.ts560–606 prioritizes failed/closed, then connected/connecting/checking axes before disconnected grace branch. Mixed native axes may clear grace; do not claim every disconnected lasts exactly 5s or always closes. Adapter conservative observation independent, actual browser permutations and ability to monitor same context need tests. No SDK timer modification. On expiry of app operation cancel/release owner, no guess of NAT cause.

## 7. Event and error mapping

| Observation | Neutral interpretation |
| --- | --- |
| room.ready resolved | group initialization, not admitted endpoint |
| SDK peerJoin | technically activated SDK identity/path |
| SDK peerLeave | that endpoint no longer eligible, terminal |
| SDK userLeave | distinct-user observation, not sole endpoint evidence |
| native failed/closed | terminal path evidence, logical failure |
| native disconnected in either axis | interruption candidate, no new send |
| native checking/connecting | not sufficient to resume |
| healthy same current path | eligible technical resume, app policy separate |
| relay-failed | discovery unavailable evidence; do not terminate healthy RTC solely on this |
| unknown native metrics | unknown, not zero/healthy |

| RoomError code | Neutral category / scope |
| --- | --- |
| room-full | technical rejection, admission separate |
| banned | technical rejection, user-wide moderation |
| relay-failed | discovery unavailable |
| identity-failed | technical identity/setup fault |
| plugin-failed | adapter/configuration fault |
| decrypt-failed | negotiation failure, cause not proven |
| peer-connect-failed | connection unavailable; turnConfigured only config fact |
| handshake-failed | SDK technical handshake fault |
| peer-error | endpoint fault observation, inspect actual state |

ActionError kinds timeout/disconnected/aborted/rejected map to neutral operation categories with conservative send settlement; no proof of nondelivery after possible handoff. No raw error.message, cause, roomId, appId, peerId, provider secret or user-provided reason in default diagnostics. Stable error code/stage and safe detail; Match translates to user status, determines retry policy. No winner, rollback or Game command result from Core error. Exact complete error discriminants 7.49.

## 8. Interruption and replacement

```mermaid
flowchart TD
 A[Observed interrupted path] --> B[Block new offers and notify Match]
 B --> C{Same live context usable before deadline?}
 C -->|yes| D[Technical open; Match recovery checks]
 C -->|no| E[Revoke old endpoint and cleanup]
 E --> F{New SDK peer observed?}
 F -->|yes| G[Fresh endpoint ref / candidate]
 G --> H[Explicit application re-admission and scoped resync policy]
 F -->|no| I[Session interruption / failure policy]
```

No automatic application admission, old queue migration, host promotion or repeated command. Existing SDK discovery may continue while group owned and policy permits; new activated peer is provisional. No independent competing application auto-reconnect loop, no direct PC restart/close. Active run recovery timers and pause/end policy 7.41–44. Local pair close is terminal; new pair fresh refs. Local/remote common offer/drain semantics.

## 9. Resource cleanup and quarantine

| Resource | Owner / release |
| --- | --- |
| Operation timers and signal | acquiring Match owner; invalidate/abort |
| SDK room handle | Core group owner; leave once |
| Endpoint routing and queues | Core endpoint owner; revoke, cancel, discard owned data |
| SDK pending native peers/offers | SDK group; audited leave and eligible public moderation |
| Shared relay references | SDK room lease release, not global socket close |
| Accepted send tickets | Core owner; settle once, track actual unfinished SDK tasks |
| Subscriptions/wakeups | registering owner; unsubscribe and stale guard |
| Late candidate handle | acquiring owner; release once |
| Full/Limited Game, presentation | Match run owners per 7.5; not Core |
| App facilities | App owner; preserve independent resources |

Stop new routing and offers; invalidate owner token before asynchronous release. Close logical endpoints, settle tickets according to evidence, clear buffers/subscriptions, call room.leave once; inspect actual public completion and ledger. SDK leave best-effort control then 50ms flush when applicable, clears peer state; strategy destroys offers and releases relay refs. No remote ACK. Terminal status readable; no callbacks after unsubscribe except previously specified bounded terminal observation.

If close wait expires after 2s, logical route remains closed, release evidence pending/failed; keep actual cleanup task accounted, attach terminal observer, no second leave call or silent release. Refuse new remote group while unresolved retired group exists; at most one such owner. Late actual release can clear gate. Explicit app restart under user control may be needed if cleanup cannot finish, not automatic reload or guarantee OS/browser immediately frees everything. Solo independence retained when its own resources available; no unsafe reuse.

One admitted remote endpoint and one provisional logical candidate baseline. Extra observed endpoint rejected. Distinct unauthorized uid may be banned by eligible root moderation only; same-user duplicate cannot be selectively banned. If supported API cannot bound or release additional native resources, group close/fail explicitly; no generic per-peer close claimed. This is a conservative fallback that may interrupt legitimate play, not robust DoS immunity. Native unseen allocations still hard gate. 7.47 must reject adapter if unacceptable, not conceal behind logical cap.

## 10. Verification and placement

| Scenario | Later oracle |
| --- | --- |
| Invalid profile, Solo | zero remote acquisition |
| Synchronous join failure / ready rejection | typed outcome and no leaked owner |
| Cancel before/after handle / ready | release exactly once, no stale publication |
| Duplicate click/replace | one current operation and bounded retired owner |
| Guest slow setup / host idle lobby | independent absolute deadlines |
| Deadline tie or suspended callback | deterministic terminal owner outcome |
| Native conflicting states | conservative interruption, no fake healthy |
| Same context restored vs replacement | same ref only with positive evidence; new ref otherwise |
| Lost after handoff | indeterminate, no blind replay |
| Extra same-user peers | one admitted seat; actual native bound or explicit failure |
| Relay outage with healthy data channel | independent status and no unnecessary closure |
| Rate limited retry | no policy bypass |
| Repeated close / late callback / timeout | idempotent release and quarantine gate |
| Local pair and Solo | no external SDK init, common lifecycle contract |
| Physical mixed browser networks | actual versions, attempt denominator, setup and release evidence |

Candidate internal responsibilities under core/platform/tool/transport/ group, endpoint, ownership/queue, adapters/local and web; Match session operation policy, admission and lifecycle; Config/Bootstrap inject options. No new import edge or actual file creation. Final contract and tree 7.49/50, tests 7.51, practical evidence 11/13. No native graph claim from design graph check.

## 11. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-LIFER01 | Group ready or SDK peerJoin treated as active match | Critical | 7.15/18 (11/13 practical where applicable) | independent state guards |
| NET-LIFER02 | Overlapping operations publish two rooms | Critical | 7.11/48/51 (11/13 practical where applicable) | single owner and generation |
| NET-LIFER03 | Unapproved profile acquires external service | Critical | 7.47/51 (11/13 practical where applicable) | preflight spy |
| NET-LIFER04 | Room handle lost before ready resolves | Critical | 7.44/51 (11/13 practical where applicable) | ownership immediately on return |
| NET-LIFER05 | Duplicate join bypasses registry or cleanup | Critical | 7.44/51 (11/13 practical where applicable) | repeated create/join fixture |
| NET-LIFER06 | Peer ID reused without fresh native context | Critical | 7.13/42 (11/13 practical where applicable) | fresh ref on replacement |
| NET-LIFER07 | Contradictory native states hide interruption | Critical | 7.41/51 (11/13 practical where applicable) | mixed ICE/PC state fixture |
| NET-LIFER08 | Unobservable native path reported healthy | High | 7.46 (11/13 practical where applicable) | unknown and evidence |
| NET-LIFER09 | Setup p95 confused with hard timeout | High | 7.47 (11/13 practical where applicable) | separate metrics and deadlines |
| NET-LIFER10 | Host waiting for invitation expires as guest join timeout | Critical | 7.17/18 (11/13 practical where applicable) | separate host lobby lifetime |
| NET-LIFER11 | Deadline reset indefinitely on partial progress | Critical | 7.11/51 (11/13 practical where applicable) | absolute budget |
| NET-LIFER12 | Suspended tab executes overdue completion or retry storm | Critical | 7.44 (11/13 practical where applicable) | resume checks |
| NET-LIFER13 | Cancellation assumed aborts room.ready | Critical | 7.44/51 (11/13 practical where applicable) | late promise disposal |
| NET-LIFER14 | Interrupted transport accepts new messages or blind replay | Critical | 7.12/29/41 (11/13 practical where applicable) | send rejection and unknown outcome |
| NET-LIFER15 | Same ref resumes after terminal event | Critical | 7.42/51 (11/13 practical where applicable) | terminal guard |
| NET-LIFER16 | Native reconnect implicitly re-admits or migrates authority | Critical | 7.15/42/43 (11/13 practical where applicable) | new endpoint and surviving host |
| NET-LIFER17 | Application retries bypass provider backoff | Critical | 7.47/51 (11/13 practical where applicable) | cooldown/no evasion |
| NET-LIFER18 | Logical candidate cap treated as native PC bound | Critical | 7.15/46/47 (11/13 practical where applicable) | actual resource ledger |
| NET-LIFER19 | Same-user duplicate ban removes admitted user | Critical | 7.15/42 (11/13 practical where applicable) | moderation scope |
| NET-LIFER20 | Unresolved SDK sends dropped from resource accounting | Critical | 7.12/46 (11/13 practical where applicable) | actual task completion ledger |
| NET-LIFER21 | Late notification reenters disposed owner | Critical | 7.44/51 (11/13 practical where applicable) | unsubscribe/generation tests |
| NET-LIFER22 | Logical endpoint close reported as native release | Critical | 7.44/46 (11/13 practical where applicable) | separate evidence |
| NET-LIFER23 | Leave grace assumed guaranteed remote ACK | High | 7.23/44 (11/13 practical where applicable) | best effort only |
| NET-LIFER24 | Cleanup timeout permits unbounded orphan groups | Critical | 7.44/51 (11/13 practical where applicable) | quarantine and acquisition gate |
| NET-LIFER25 | Raw error leaks room/peer or secrets | Critical | 7.45/46 (11/13 practical where applicable) | safe mapping |
| NET-LIFER26 | Discovery outage kills healthy RTC unnecessarily | Critical | 7.41/43 (11/13 practical where applicable) | independent path test |
| NET-LIFER27 | Local pair closure or Solo triggers external RTC | Critical | 7.48/51 (11/13 practical where applicable) | factory and lifecycle tests |
| NET-LIFER28 | Source review presented as tested runtime guarantee | High | 7.51/52 (11/13 practical where applicable) | independent actual evidence |

All open, inherited risks remain tracked separately. No risk closed by source inspection.

## 12. Handoff

25 decisions, 28 risk records (24 Critical, 4 High). Separate operation/group/endpoint/discovery/release states, explicit ownership and absolute deadlines, one current acquisition, new ref on replacement, no auto app admission/retry, conservative interruption and bounded caller wait with cleanup quarantine. Source evidence only; timers and logical caps candidate, actual native resource bound, provider approval, SDK path/cleanup behavior and browser performance open. Next 7.12 — Transport Delivery & Backpressure, final Connection & Transport substep. No source, dependency, infrastructure, deployment or Blind writes.
