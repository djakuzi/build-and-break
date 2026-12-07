# Rivet Paradox — Reconnection & Session Recovery

## 7.42 — Reconnection & Session Recovery

**Date:** 2026-12-07  
**Status:** bounded authenticated recovery and activation design; safe continuation, actual transport and exact schema qualification open.  
**Baseline:** djakuzi/build-and-break main ed939d48d885201e290e2fed1937bab0b41d2fd5.  
**Plan:** [Networking plan](00-networking-plan.md), [Identity](13-network-identity.md), [Invitation](14-room-and-invitation-architecture.md), [Admission](15-admission-and-handshake.md), [Compatibility](16-compatibility-architecture.md), [Start](18-session-start-and-lifecycle.md), [Registry](20-message-contracts-and-registry.md), [Sequence](22-routing-sequencing-and-correlation.md), [Idempotency](23-reliability-and-idempotency.md), [Transfers](24-protocol-queues-and-transfer-policies.md), [Input recovery](29-command-results-and-input-recovery.md), [Full](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md), [Resync](36-state-validation-and-resynchronization.md), [Failure](41-connection-failure-architecture.md).

## 1. Evidence and scope

Reviewed pinned RP 7.11/13–16/18/20/22–24/29/31/32/36/41. 7.13 and7.15 establish original verified live-page credential and memory-only32B proof, provisional rotation and atomic commit; 7.16 exact original compatibility; 7.22 Q0/Q1 unsequenced restricted transaction and fresh seq only on committed new binding; 7.23 preserves semantic high-water; 7.32 requires fresh full/reset pin; 7.29 safe P3 proof unresolved. Refine 7.41 five-second old-route observation as child of separate bounded incident; 7.15 optional postcommit fresh proof retry narrowed to same-txn same-endpoint receipt recovery only in baseline. No new technology claim or code.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-RECO01 | Recovery scope | Surviving authority and original live guest only |
| NET-RECO02 | Owners | Session owns credentials/binding; Authority owns activation |
| NET-RECO03 | Eligibility and identity | Same verified UserId, expected authority and current proof |
| NET-RECO04 | Recovery modes | Same endpoint repair distinct from new binding |
| NET-RECO05 | Deadlines | One parent incident, route observation is child eligibility |
| NET-RECO06 | Attempts and resources | One incident transaction and bounded replacement |
| NET-RECO07 | Restricted handshake | Existing Q0/Q1 exact stage correlation |
| NET-RECO08 | Prepare and proof rotation | One valid proof, provisional next proof not yet usable |
| NET-RECO09 | Atomic rebind | Fence old binding before new canonical publication |
| NET-RECO10 | Lost commit evidence | Exact same-transaction status; no dual valid secrets |
| NET-RECO11 | Same-binding recovery transaction | Reuse 1103 and R recovery contracts |
| NET-RECO12 | State reset | Fresh scoped Full for each required Player before readiness |
| NET-RECO13 | Local application | Apply once and rebind real consumers |
| NET-RECO14 | Semantic continuity | Preserve discrete ledger and reconcile unknowns |
| NET-RECO15 | Safety barrier | No resume while old accepted activity unresolved |
| NET-RECO16 | Readiness and activation | Two-player observed barrier, no first tick on receipt alone |
| NET-RECO17 | Time and state machine | No elapsed-time catch-up; explicit recovery phases |
| NET-RECO18 | Failure and cleanup | Fail closed on unresolved authorization or unsafe continuation |
| NET-RECO19 | Diagnostics and verification | Explicit remaining feasibility gates |

## 3. Decisions

### 7.42.1. Recovery scope (NET-RECO01)

**Принято:** Compare transparent transport retry, new binding, persistent reload recovery, Host migration and new match. Choose bounded repair of same proven endpoint or authenticated new endpoint rebind for established active/interrupted Run with original surviving Full Game, original Session/Run/Authority/seat/participant and compatible live Guest credential. No initial admission/startup ambiguity recovery, no terminal lobby replacement (7.22), no cross-device/reload persistence, new authority or Solo conversion. Terminal Run/unknown Full Game integrity cannot recover. Design is conditional on actual safe continuation; 7.43 finalizes termination. No new registry IDs (72 candidates).

### 7.42.2. Owners (NET-RECO02)

**Принято:** Core owns technical EndpointRef, group and actual resource evidence; Session owns one recovery incident and one provisional transaction, verified identity, private proof rotation, canonical binding and deadlines; Authority owns shared stop, Full Game, safety and recovery activation; Player Match owns Limited replacement/readiness, receipts and local fences. Protocol validates current actual origin and context. Game receives semantic reads/controlled apply only, no network role, secret, timer or rebind API. Host-local participates via existing Local pair, no direct Full read or bypass.

### 7.42.3. Eligibility and identity (NET-RECO03)

**Принято:** Require original verified Guest UserId, expected original creator credential, SessionId/RunId/AuthorityId/seat, exact original compatible release/profile/public config agreement, current recoverable incident, current authority integrity, old route fenced before new commit, one eligible candidate. Invite/password, label, PeerId, claimed participant or proposed generation not enough. Same live page may retain credential and 32-byte memory-only resume proof; reload may lose both. Host must not replace departed guest or transfer seat. Recheck eligibility before every commit and ordinary offer; stale/expired/unknown deny without revealing proof validity details.

### 7.42.4. Recovery modes (NET-RECO04)

**Принято:** Same Core context positive usable-path evidence before its 5s deadline and demonstrably intact ordered protocol including no unresolved accepted sequence hole: retain ConnectionGeneration, send/receive seq, secret and semantic ledger; explicitly recover, never just open→active. New EndpointRef on actual native replacement or retired endpoint; same underlying open but unprovable continuity is closed/retired before new endpoint acquisition, not reset seq in place. Candidate new generation via restricted Q handshake only. Terminal source/schema/authorization fault not generally recoverable: only explicitly classified benign transport continuity loss may rebind, no bypass of compatibility/security/integrity fault. No manual restartIce/private SDK calls.

### 7.42.5. Deadlines (NET-RECO05)

**Принято:** Candidate Authority incident total180s from first observed active Run interruption, Guest local total180s from first local interruption; independent clocks, no claim same deadline. Core/Match same-route observation5s under7.41, earliest applicable deadline limits old route; expiry retires that route and does not by itself extend or close the distinct already-established incident. Explicit refinement NET-FAIL13/15: 5s is same-route eligibility, not total new-route recovery budget. Replacement acquisition<=30s and Q handshake<=15s from their actual phase starts, refresh/readiness<=120s, activation<=15s, all clipped by fixed remaining incident deadline; phases not guaranteed additive. Recovery cannot begin before parent established; later detection, retries, rebind and progress never reset parent. 7.43 may shorten. No 120s state resync used to prolong dead transport. Guest local expiry fences/disposes, does not assert host ended. Deadline equality expiry, no catch-up after wake.

### 7.42.6. Attempts and resources (NET-RECO06)

**Принято:** At most one concurrent recovery transaction per Run and one provisional remote endpoint candidate; at most2 new endpoint attempts per incident (same-route observation is not new endpoint attempt), candidate retry cooldown2s, no provider cooldown bypass or auto loop; only while parent remains and owner explicitly permits. One successful commit per incident baseline; if committed rebind later fails, no second rotation/activation transaction except exact same transaction receipt recovery; terminate recovery rather than credential ambiguity. Precommit abort may retry within same incident/attempt count. Preserve 7.15 provisional 4/s burst8,24 inbound units per Q txn incl retries, aggregate4 reservations/60s candidate; no extra hidden allocations. Existing shared queues and one actual unresolved SDK call; one source/receiver transfer lease and <=4MiB logical caps, actual pending cleanup accounted; no acquire while unresolved group quarantined.

### 7.42.7. Restricted handshake (NET-RECO07)

**Принято:** 1001 ResumeHello Q0 G→A carries requestId, guestNonce, seat=guest, original agreementRef, current Session/Run/Authority context and expected prior generation as approved candidate (not authority claim). 1002 ResumeChallenge Q1 A→G exact recoveryTxnId/nonce echo/fresh hostNonce/agreement; 1003 ResumeProof exact nonce echoes and current secret. Only verified encrypted current channel and actual matching credentials; fixed decoded32-byte canonical secret compare without early exit by value where feasible, no constant-time JS claim; no secret in signaling, URLs, App, status or logs. Q no ordinary wire seq, exact endpoint/txn/direction/stage allowlist <=2048B, no gameplay, state transfer or arbitrary RPC. Existing 1001–1007/1010–1012, exact schemas7.49, privacy/security7.45.

### 7.42.8. Prepare and proof rotation (NET-RECO08)

**Принято:** After verified current proof and compatibility, reserve fresh proposed generation=current+1 (safe integer no wrap), CSPRNG 32B next proof and immutable transaction metadata; send1004 ResumePrepared exact proposedGeneration/pendingNextProof. Guest holds current and pending secret under exact txn in live memory; 1005 ResumeAccept acknowledges exact proposal/generation, no secret echo. Pending proof cannot authenticate fresh resume before commit. Abort precommit invalidates pending secret and proposal; old proof remains valid only within eligible incident. No new secret/challenge for duplicate stage. Use original agreement bound to surviving run, not fresh downgrade.

### 7.42.9. Atomic rebind (NET-RECO09)

**Принято:** On valid1005 recheck actual endpoint, current transaction/identity/proof, compatibility, incident/phase deadline, old binding fenced, reserved resources. Owner-serialized synchronous commit: retire old admission/action/input capability, invalidate old dispatch/transfer generation, publish new binding and increment once, activate next secret and retire old secret, create immutable committed receipt, initialize fresh direction seq counters1 only for committed binding. No await/partial publication or Game step; unexpected partial owner mutation faults session, not replay. Send1006 ResumeCommitted after actual commit, 1007 ResumeObserved only after guest validates exact receipt and installs current binding/secret. No R traffic until Authority observes1007; exact bounded Q status exception remains. Preserve RunId, PublicationEpoch, publication ordinal, command/event high-water and actual Game pending FIFO.

### 7.42.10. Lost commit evidence (NET-RECO10)

**Принято:** 1006 lost after 1005 may mean committed or not. Guest retains pending proof until known actual outcome, never assumes old/current from timeout. 1010/1011 exact Q1 current transaction on same verified endpoint returns safe stage/immutable terminal receipt or unknown, no secret; candidate at most2 same-stage retries at1s/2s within phase and total deadline, no stage reset. Duplicate1005 returns same1006, duplicate1007 marks once. Commit receipt loss with endpoint gone: baseline fail closed and end incident; no second fresh handshake using old or guessed pending proof, no dual active secrets. Explicit conservative narrowing of7.15 optional bounded current-proof recovery; may revisit only with verified proof-rotation protocol. After commit no rollback generation or old proof reactivation.

### 7.42.11. Same-binding recovery transaction (NET-RECO11)

**Принято:** For intact same binding, Authority creates one incident recoveryTxnId and sends existing1103 RunInterrupted candidate variant with exact txn, last coherent tick/epoch and safe reason on eligible ordered R route after positive technical proof; Player accepts only current Authority, enters recovering. No Q proof rotation or generation reset. If Player-only detection while Authority still active, Player fences and may not invent pause; recovery requires Authority actual incident/stop. Candidate restricted 401/402/403 in recovery remain disabled except explicit 403 interrupted status as already contemplated; 1103 is authoritative entry evidence, existing parent deadlines govern. If cannot establish bilateral recovery context on intact route before applicable old-route deadline, retire it and use eligible new endpoint path. For new binding, Q1 committed receipt and observed transaction establish R recovering context. No extra message ID.

### 7.42.12. State reset (NET-RECO12)

**Принято:** After observed rebind or accepted same-binding recovery context, Authority captures latest coherent permitted Participant State at stopped boundary, same actual completedTick/epoch, fresh stateRef and increasing publicationOrdinal per recipient. Send702 recovery variant R or existing recoveryState transfer X exact parent recoveryTxnId/state tuple. No Full Game checkpoint or arbitrary requested history. Recheck permission before offer/apply; actionContextRef unavailable during recovery. For Delta profile reset generation next on same binding or1 on new binding; retire old pins/transfer lineage, require exact appliedAndRetained704 before readiness. Full-only appliedOnly704. No stale/partial apply, no offset-resume of old transfer, no codec downgrade. Host-local gets fresh authorized state too, using same protocol; serialize capture/transfer within shared source budget.

### 7.42.13. Local application (NET-RECO13)

**Принято:** Player validates actual current authority/binding/txn/schema/epoch/ordinal and full authorized closure; existing applyParticipantState atomic controlled swap or explicit new Limited instance only if old integrity fault and safe owner cleanup per7.36, never recreate Full Game. Record actual apply once; 704 confirms actual state/pin not renderer readiness. Invalidate previous incarnation contexts, subscriptions, visual/prediction history, tick mapping and stale input; rebind approved resources/viewport and current scoped read. Failed candidate with known intact old state stays stale/noninteractive; unknown integrity unavailable. Failure after swap does not reapply same Full. No speculative or historical events emitted. Scope loss removes old display immediately.

### 7.42.14. Semantic continuity (NET-RECO14)

**Принято:** Retain per Run+participant command high-water, next sender ordinal, exact pending/terminal refs, actual Game accepted FIFO, result/event high-water, resync incident counters; do not reset on binding or epoch unchanged. Old wire seq rejected before current seq. Known unsubmitted work retire, never replay; accepted effect uncertain not rejection. Candidate recovery Ready metadata conveys bounded exact discrete highWater from Authority in 1103/1006 or fresh702 recovery metadata (choose 702 metadata as canonical for both paths), Guest reconciles next ordinal=max(existingNext,highWater+1) without treating gaps as outcomes. If forward gap>32, fail explicit recovery gate unless approved nonexecuting reconciliation contract7.49; never fabricate receipts or reset high-water. 603/604 exact current authorized retained pending status query after recovery active under7.29; no automatic retry new ID or arbitrary historical status sweep. Input revisions/leases reset only through new lease grant, actual pending Game work remains.

### 7.42.15. Safety barrier (NET-RECO15)

**Принято:** Authority stops shared runner and fences both ordinary input routes; preserve actual held/accepted FIFO. Require actual coherent neutral/revoked control with no conflicting accepted pending work, or explicit future verified domain safe P3 guarantee from7.29. Baseline no such stronger guarantee; unknown potentially active state, queued release or uncertain Full integrity blocks recovery. Do not use resume to cancel accepted FIFO, patch ECS, create hidden neutralization tick or treat snapshot as proof of neutral. If unable to establish safety without prohibited step, remain interrupted then end under7.43; may end earlier when impossible. Both Players must rebind current scope and fresh context; no cached key, lease or speculative work carried.

### 7.42.16. Readiness and activation (NET-RECO16)

**Принято:** Refine1008 RecoveryReady R P→A with discriminant prepared or activationObserved, exact recoveryTxnId, appliedStateRef/epoch/tick and actual readiness evidence; both Players prepared only after actual704/pin and consumer readiness. Authority rechecks safety, current binding and deadline, sends1009 RecoveryActivated exact txn and state identity as arm authorization, not assertion of actual resumed progression. Both Players observe exact arm, still ordinary input fenced, respond1008 activationObserved once. Authority records both observations, rechecks actual scope/route/safety, then atomically activates runner at existing tick with fresh time mapping/debt0. Only then issue fresh ordinary authorized702 with current ActionContextRef (if eligible) and605 new neutral Input Lease after actual control eligibility. 403 running mapping advisory status, not activation proof alone. Player ordinary gameplay admission requires exact recovery arm plus actual current postgate grant, fresh press; no 1009 local receipt alone or queued early commands. 1008 phase refinement no new ID; exact causal/duplicate/phase rules7.49. Failure before full barrier no step, no automatic rollback or restart.

### 7.42.17. Time and state machine (NET-RECO17)

**Принято:** Candidate interrupted→observingSameRoute or acquiringReplacement→Q handshake if new→boundObserved→fullRefreshing→preparedBoth→activationArmed→observedBoth→active. Any phase deadline, terminal context, revoked scope or unsafe continuation -> failed/ending; no backwards transition to active from partial progress. Core technical open separate. Reset local timing/clock mapping segments under7.25/26 at actual resumed activation, no Game tick reset or wall debt; publication epoch unchanged for same continuing Full Game, no restore. Incident closes only after actual Authority activation, Player independently confirms current grant/readiness. New incident quotas candidate max2 new incidents per rolling60s per owner, separate from 7.36 state resync count; third ends/faults policy7.43. No deadline reset by callback.

### 7.42.18. Failure and cleanup (NET-RECO18)

**Принято:** Before commit abort only candidate and pending secret, preserve original eligible binding fenced; after commit never undo rotation. Timeout or failed refresh/ready/arm observation blocks gameplay and escalates7.43; no partial unilateral resume, no hidden retry loop. Retire transfer, cancel optional work, detach old route/subscriptions, release exact leases, settle actual send custody; 2s local close wait does not prove release, quarantine under7.11. Late result generation guard may dispose/settle old resource only; no state publish or regrant. On terminal run revoke proofs and close temporary session per policy; no fake winner, keep actual observed result if any. 1101/1104 only eligible route, no required remote ACK before local safety.

### 7.42.19. Diagnostics and verification (NET-RECO19)

**Принято:** Safe stages observing, reconnecting, authenticating, refreshing, waitingReadiness, waitingActivation, blockedSafety, recoveryFailed; no raw identifiers/proofs/hidden facts in logs, no false recovered status. Test exact credential and original compatibility, duplicate Q stages/rotation, lost accept/commit/observed, old generation/seq rejection, same-route continuity, full/Delta reset, ledger preservation, no old commands, safety and activation partial, deadline and cleanup. Practical SDK identity/reacquisition, crypto/secret custody7.45, large transfer/HOL and user wait7.47, exact registry7.49, integration7.51. No runtime/provider tests, no code/dependency/Blind changes. Next7.43 Match Interruption & Host Failure.

## 4. Recovery contract inventory

| ID | Message | Context | Direction / role |
| --- | --- | --- | --- |
| 1001 | ResumeHello | Q0 | Guest→Authority existing seat request |
| 1002 | ResumeChallenge | Q1 | Authority→Guest exact fresh challenge |
| 1003 | ResumeProof | Q1 | Guest→Authority current proof |
| 1004 | ResumePrepared | Q1 | Authority→Guest proposed generation and pending proof |
| 1005 | ResumeAccept | Q1 | Guest→Authority exact prepared receipt |
| 1006 | ResumeCommitted | Q1 | Authority→Guest actual immutable commit receipt |
| 1007 | ResumeObserved | Q1 | Guest→Authority installed actual binding |
| 1008 | RecoveryReady | R | Both Players→Authority prepared / activationObserved |
| 1009 | RecoveryActivated | R | Authority→both Players arm authorization |
| 1010 | RecoveryStatusRequest | Q1 | Guest→Authority exact same transaction |
| 1011 | RecoveryStatus | Q1 | Authority→Guest actual stage/receipt/unknown |
| 1012 | RecoveryRejected | Q0/Q1 | Authority→Guest safe bounded rejection |
| 1103 | RunInterrupted | R | Authority→Player same-binding recovery context/status |
| 702 / 704 | Full / StateObserved | R | fresh recovery scoped state and actual apply evidence |
| 901–908 | Transfer family | X | existing recoveryState purpose, not new transfer |

All 1001–1012 existing reserved IDs Control<=2048B, no new ID. 1008 phase discriminants and 1103 recovery context are candidate refinements7.49, not implemented. R recovering context is restricted to exact recovery/transfer/receipt/lifecycle allowlist, no ordinary gameplay. Q cannot carry state.

## 5. Authenticated replacement sequence

```mermaid
sequenceDiagram
 participant G as Guest
 participant A as Authority Session
 G->>A: 1001 ResumeHello Q0
 A->>G: 1002 ResumeChallenge Q1
 G->>A: 1003 ResumeProof Q1
 A->>G: 1004 ResumePrepared (pending proof)
 G->>A: 1005 ResumeAccept
 Note over A: atomic fence + generation increment + proof rotation
 A->>G: 1006 ResumeCommitted
 G->>A: 1007 ResumeObserved
 Note over A,G: R recovering, no ordinary gameplay
```

Same-binding repair skips Q and retains generation/seq/proof, establishes actual incident on eligible R via1103. New binding starts seq1 after observed commit, not after Hello. No remote proof of actual human identity or honest authority.

## 6. Activation barrier

```mermaid
flowchart TD
 A[Authority interrupted, route authorized] --> B[Fresh scoped Full to both Players]
 B --> C[Actual apply and 704 evidence]
 C --> D[Both 1008 prepared]
 D --> E{Current safety and scope proven?}
 E -->|No| F[Remain interrupted or end]
 E -->|Yes| G[1009 arm both Players]
 G --> H[Both 1008 activationObserved]
 H --> I{Recheck route deadline and safety}
 I -->|No| F
 I -->|Yes| J[Activate runner at existing boundary]
 J --> K[Fresh current 702 context and 605 neutral lease]
 K --> L[Fresh eligible input]
```

No hidden tick or state rewind. Ready/arm/observed do not themselves grant input. If 1009 lost or only one player observed, no activation. Same binding and new binding use same activation barrier.

## 7. Candidate limits and composition

| Parameter | Candidate |
| --- | ---: |
| Total incident | 180 s |
| Same-route observation | 5 s |
| Replacement acquisition phase | 30 s |
| Q handshake phase | 15 s |
| Full refresh / readiness phase | 120 s |
| Activation phase | 15 s |
| New endpoint attempts | 2 |
| Successful rebind commits per incident | 1 |
| Retry cooldown | 2 s |
| Q per-stage retry | <=2 at1s/2s |
| Recovery incidents | <=2 per rolling60s (new starts) |
| Active provisional candidate | 1 |

Each owner samples its own monotonic time. Child deadline=min(parent,phaseStart+duration). Example: parent starts0, same route expires5s, new acquisition starts5s→35s, Q starts35s→50s, refresh starts50s→170s, activation at170s has only10s remaining, not15s. No additive guarantee. Parent may be shortened by7.43 and actual fatal eligibility. Old route expiry is not permission to resurrect or extend parent. Transfer feasibility per7.24. No real-time guarantee during suspension.

## 8. State and evidence retention

| State | Same binding repair | New binding |
| --- | --- | --- |
| Full Game / Run / tick / publicationEpoch | Preserve | Preserve |
| EndpointRef | Same proven context | Fresh |
| ConnectionGeneration / seq | Preserve | Increment once / seq1 |
| Resume proof | Preserve | Rotate at commit |
| Publication ordinal / discrete and event high-water | Preserve | Preserve |
| Action context / input lease | Fence; fresh grant | Fence; fresh grant |
| Delta baseline | Reset next generation | Reset generation1 |
| Visual/prediction/clock samples | Clear/reacquire | Clear/reacquire |
| Accepted Game pending FIFO | Preserve; safety gate | Preserve; safety gate |
| Old unsubmitted work | Retire | Retire |

No Game History use for ordinary recovery. New publication at same tick allowed, old publication never re-applied. Actual terminal results preserved independent of state transfer.

## 9. Static verification matrix

| Fixture | Expected policy |
| --- | --- |
| Original invite only / wrong UserId | Reject |
| Wrong authority or incompatible release | Reject |
| Same context open but unknown accepted seq hole | No same-binding repair |
| Terminal endpoint callback connected | No resurrection |
| Pending proof before commit | Not valid |
| Duplicate1005 | One generation increment |
| Lost1006 same exact Q context | Status/immutable receipt |
| Lost1006 plus lost endpoint | Fail closed |
| Old proof after commit | Deny fresh handshake |
| R frame before1007 | No admission |
| Old generation seq1 after rebind | Reject without changing current seq |
| Full same tick, new ordinal | Eligible actual apply once |
| Delta old anchor | Reset and exact retained ACK |
| 704 success but consumer failed | Not ready |
| Accepted command result unknown | No replay; retain ledger |
| Pending nonneutral FIFO / safety unknown | Block activation |
| Only one1008 prepared / observed | No runner activation |
| 1009 received before actual gate | Input fenced |
| Phase extends past parent | Clip / expire |
| Late resource completion | Cleanup only |
| Third incident in60s | Escalate end/fault |
| Actual active grant after barrier | Fresh input only |

## 10. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-RECOR01 | Invite or claimed identity permits recovery takeover | Critical | Verify original credential and current secret | 7.45 |
| NET-RECOR02 | Guest accepts replacement authority | Critical | Verify original creator and run | 7.45 |
| NET-RECOR03 | Reload recovery assumed without live credentials | Critical | Memory-only explicit eligibility | 7.44 |
| NET-RECOR04 | Terminal Full Game recovered as alive | Critical | Require coherent surviving authority | 7.43 |
| NET-RECOR05 | Same endpoint resets sequence after gap | Critical | Keep counters or authorized new endpoint | 7.51 |
| NET-RECOR06 | Security fault bypassed via rebind | Critical | Explicit recoverable classification | 7.45 |
| NET-RECOR07 | Concurrent recovery candidates claim seat | Critical | Single owner reservation | 7.51 |
| NET-RECOR08 | Pending next proof authenticates before commit | Critical | One active proof invariant | 7.45 |
| NET-RECOR09 | Old proof remains usable after commit | Critical | Atomic retire/activate | 7.45 |
| NET-RECOR10 | Duplicate Accept increments generation twice | Critical | Exact immutable receipt | 7.51 |
| NET-RECOR11 | Lost commit causes rollback of credential | Critical | Exact status or fail closed | 7.51 |
| NET-RECOR12 | Proof leaks through status/log/storage | Critical | Restricted encrypted channel and redaction | 7.45 |
| NET-RECOR13 | R traffic admitted before ResumeObserved | Critical | Separate Q and R gate | 7.49 |
| NET-RECOR14 | Old binding dispatch after rebind | Critical | Generation and owner fence | 7.51 |
| NET-RECOR15 | Old Full or Delta anchor applied | Critical | Fresh scoped full and reset lineage | 7.51 |
| NET-RECOR16 | Recovery exposes Full Game checkpoint | Critical | Participant-only projection | 7.45 |
| NET-RECOR17 | Full apply treated as consumer readiness | Critical | Separate 704 and1008 | 7.51 |
| NET-RECOR18 | Same state reapplied after consumer fault | Critical | Actual apply evidence retained | 7.51 |
| NET-RECOR19 | Command high-water reset on reconnect | Critical | Preserve Run+participant ledger | 7.51 |
| NET-RECOR20 | Unknown command automatically replayed | Critical | Status-only exact retained refs | 7.51 |
| NET-RECOR21 | Ordinal gap treated as successful outcome | Critical | Separate nonexecuting high-water evidence | 7.49 |
| NET-RECOR22 | Accepted pending activation ignored | Critical | Actual FIFO safety proof | 7.43 |
| NET-RECOR23 | Recovery executes hidden neutralization tick | Critical | Fail closed without safe domain proof | 7.43 |
| NET-RECOR24 | Old lease/cached press reactivated | Critical | Fresh neutral lease and fresh input | 7.51 |
| NET-RECOR25 | Partial activation resumes runner | Critical | Both prepared and observed barriers | 7.51 |
| NET-RECOR26 | Late arm or old grant activates wrong incident | Critical | Exact txn/state/binding context | 7.49 |
| NET-RECOR27 | Progress extends total deadline | Critical | Fixed parent and clipped child deadlines | 7.51 |
| NET-RECOR28 | Retired resources leak into new owner | Critical | Quarantine and generation cleanup | 7.44 |
| NET-RECOR29 | Recovery budget too long for users | High | Measure and tune with explicit UX gate | 7.47 |
| NET-RECOR30 | Recovery full transfer exceeds remaining budget | High | Preflight feasible size/rate and fail explicitly | 7.47 |
| NET-RECOR31 | Proof loss conservative close harms usability | High | Evaluate exact transaction recovery evidence | 7.52 |
| NET-RECOR32 | User sees active before actual recovery | High | Truthful phase and grant status | 7.50 |

All risks open. Recovery is conditional, not a guarantee. Actual safe neutralization, transport/credential retention, timing and large recovery state feasibility, exact 1008/1103 phase contracts remain open. No new message ID, source, dependencies, provider activation or Blind changes. Next: 7.43 — Match Interruption & Host Failure.
