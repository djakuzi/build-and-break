# Rivet Paradox — Complete Protocol & Public Contracts

## 7.49 — Complete Protocol & Public Contracts

**Date:** 2026-12-07  
**Status:** canonical 72-entry registry and structural contract design; semantic leaf closure and actual runtime qualification NOT complete.  
**Pinned baseline:** djakuzi/build-and-break main dd023634972c46a26765df8f64cb67342c412d0f.  
**Plan:** [Networking plan](00-networking-plan.md), [Integration](48-complete-network-integration.md).

## 1. Sources and limits

Reopened pinned [registry](20-message-contracts-and-registry.md), [codec](21-serialization-and-runtime-validation.md), [routing](22-routing-sequencing-and-correlation.md), [idempotency](23-reliability-and-idempotency.md), [queues/transfers](24-protocol-queues-and-transfer-policies.md), [clock](26-clock-synchronization.md), [commands](27-command-routing-and-admission.md), [results](29-command-results-and-input-recovery.md), [full](31-participant-state-and-full-snapshot.md), [delta](32-delta-snapshot-and-baselines.md), [events](35-gameplay-state-and-event-synchronization.md), [resync](36-state-validation-and-resynchronization.md), [compatibility](16-compatibility-architecture.md), [lobby](17-lobby-architecture.md), [startup](18-session-start-and-lifecycle.md), [recovery](42-reconnection-and-session-recovery.md), [failure](41-connection-failure-architecture.md), [transport API](06-transport-abstraction.md), [Match API](../06-architecture/33-match-and-session-architecture.md). 7.43/45/46/47/48 integrated from prior reviewed decisions. No new external claim. Field naming choices below are explicit candidate refinements, not existing compiled schemas. Complete registry inventory does NOT mean full semantic contract closure; see §8. Earlier documents remain historical.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-CON01 | Registry | 72 stable IDs and eleven families |
| NET-CON02 | Framing | 12B BE, two JSON body shapes and raw chunk |
| NET-CON03 | Primitive schemas | Closed structural grammar and branded values |
| NET-CON04 | Context and sequence | Eight variants, one binding-direction seq |
| NET-CON05 | Admission and compatibility | Exact descriptor and secret custody |
| NET-CON06 | Lobby | Desired readiness and Op ordinal |
| NET-CON07 | Startup | Committed/arming/active separate |
| NET-CON08 | Clock | Advisory local monotonic observations |
| NET-CON09 | Commands | Current lease and exact domain leaves |
| NET-CON10 | Results | Discriminated evidence not generic ACK |
| NET-CON11 | State | Full/profile/reset variants and actual applied evidence |
| NET-CON12 | Events | Scoped fact and cue separate |
| NET-CON13 | Transfer | Purpose-bound parent and exact chunk spans |
| NET-CON14 | Recovery | Atomic rotation and two ready phases |
| NET-CON15 | Lifecycle | Observed stop and terminal result evidence |
| NET-CON16 | Resource policies | Causal eligibility before priority |
| NET-CON17 | Core API | Neutral typed lease and byte custody |
| NET-CON18 | Match API and closure | Narrow App intents/read/lifecycle, explicit unresolved leaf gates |

## 3. Decisions

### 7.49.1. Registry (NET-CON01)

**Принято:** Carry 71 original entries plus605. No new ID or dynamic RPC. Registry supplies exact direction, context, cap, class, payload and owner predicate. All runtime dispatch disabled until implemented/qualified. Leaf-blocked variants fail closed, not permissive placeholders.

### 7.49.2. Framing (NET-CON02)

**Принято:** Magic RP, framing1 codec1, uint16 type, reserved0, uint32 bodyLength. B/Q {context,payload}; L/T/R/X {seq,context,payload}. 903 u16BE metadata length, strict JSON metadata<=512B then raw bytes 1..3072. No redundant type, priority, role, transferId or version body fields. 7.22 supersedes7.21 unsequenced ordinary body.

### 7.49.3. Primitive schemas (NET-CON03)

**Принято:** Use exact fields/discriminants below, strict UTF8, duplicate decoded and forbidden keys, canonical numeric lexemes, safe integer counters, no unknown keys/coercion. id16/digest32/secret32 distinct brands; no authority from asserted correlation. Local semantic IDs only owner schemas.

### 7.49.4. Context and sequence (NET-CON04)

**Принято:** B/Q restricted unsequenced exact transaction; L/T/R/X same direction sequence starts1 after observed binding, valid exact-next accepted advances, lower no dispatch, gap/invalid exact-next/overflow faults. Same repair retains counters; new authorized generation resets wire seq not semantic ledger. Actual observed endpoint and owner generation never wire.

### 7.49.5. Admission and compatibility (NET-CON05)

**Принято:** Fixed public Compat descriptor <=1024B; AgreementRef domain-separated SHA256 JCS of validated public descriptor/session/txn; candidate prefix below. Actual observed credential separate. Pending secret104/1004 activates only at commit; proof1003 restricted verified channel. Status immutable no secret. No roster before AdmissionObserved.

### 7.49.6. Lobby (NET-CON06)

**Принято:** 203/204/206 use operationRef {operationOrdinal,requestId} supersedes bare request per7.23. Frozen consent configRevision/rosterRevision/readinessEpoch/publicConfigDigest. Jump1, retained exact status, creator local edits/start/approval no remote ID. Public config and roster exact owner leaves required.

### 7.49.7. Startup (NET-CON07)

**Принято:** 701 or initialState after exact301; 704 actual apply separate303 consumer readiness. Both303 then304, both305 then306, both local acceptances before first dt/admission; no extra ACK. Early receipt cannot bypass gate. Postcommit failure closes not rollback. 312 actual release evidence.

### 7.49.8. Clock (NET-CON08)

**Принято:** 401/402 active one pending and exact echo, 2s deadline,2/s acquire1/s steady;403 mapping1/s current epoch/revision, interrupted status only explicitly authorized. No remote time authority or active heartbeat in interrupted route.

### 7.49.9. Commands (NET-CON09)

**Принято:** 501 Op/context, 502/503 add inputLeaseRef from7.29 and exact stream/revision; omit timingHint per7.28. Derive participant from actual seat. No raw DOM/canonical state/claimed result. Active only except exact eligible release; missing owner leaf disabled. No hidden release tick.

### 7.49.10. Results (NET-CON10)

**Принято:** 601 four stages,602 actual P11 only,603 exact own ref,604 known/retired/notRecorded/unknown,605 exact stream lease evidence not cumulative. Preserve semantic high-water, pending FIFO and receipts across rebind; reserve required compact result, never truncate or fabricate rejection.

### 7.49.11. State (NET-CON11)

**Принято:** 701 initialStateRef alias, tick0/epoch1/ordinal1. 702 ordinary/resync/recovery variants, exact txn and recovery high-water;703 exact base and target digest,704 actual apply or appliedAndRetained separate readiness,705 intact active route only. Owner scope and closure, no checkpoints, no routine bulk.

### 7.49.12. Events (NET-CON12)

**Принято:** 801 mandatory nonreplaceable actual scoped fact,802 optional expirable cue. Closed event leaves and state dependency; no raw solver contact, generic event name or duplicate own command result. Unknown leaf disabled.

### 7.49.13. Transfer (NET-CON13)

**Принято:** X parent T initialState or R fullState/recoveryState, Blueprint active R conditional P→A only. 901 reserve before allocation,902 permission,903 exact next index/offset/length,904 verified bytes not apply,905–908 exact current only. Remote<=2.5MiB and clipped preflight; local<=4MiB; Blueprint<=2MiB. No compressed/native checkpoint.

### 7.49.14. Recovery (NET-CON14)

**Принято:** 1001 priorGeneration correlation only, exact Q nonces and proof,1005 commit once,1007 observed before R. Same-txn status only if same verified endpoint. 1008 prepared/activationObserved,1009 arm only; both observations and safety before actual activation then fresh context/605. 1103 actual stopped same-binding incident.

### 7.49.15. Lifecycle (NET-CON15)

**Принято:** 1103 actual boundary and recovery variant;1104 committed/noCommittedResult/unknown distinct, preserve actual known result. 1101/1102 external lifecycle only. 1105 no reflection/error loop or unknown gap; disabled until exact safe rejectedRef and reason subset. Best effort notice<=2s.

### 7.49.16. Resource policies (NET-CON16)

**Принято:** Control/critical/continuous/state/bulk map P0–P4; mandatory reset nonreplaceable. Apply7.46/47 limits incl sender32KiB/32 burst, receiver caps and reserves, remote2.5MiB. All exact owner phase, source, scope, deadline/rate and custody gates cumulative; no unlimited retries.

### 7.49.17. Core API (NET-CON17)

**Принято:** Retain 7.6 explicit factories, getSnapshot/offerSend/drainReceived/subscribeChanged/close; group acquireEndpoint exclusive; one accepted ticket settlement; actual release separate. No protocol, Game, SDK handles in API. Names below candidate design not code.

### 7.49.18. Match API and closure (NET-CON18)

**Принято:** Preserve6.33/7.48, Solo direct, explicit session operations, no generic send/receive or Full handle. Exact owner leaves and runtime schemas required before enabling; reason subsets and maximum serialized sizes still qualify. Static design checks only;7.50 paths,7.51 tests,7.52 audit. No source/dependencies/provider or Blind changes.

## 4. Framing and schema notation

| Offset | Field | Rule |
| ---: | --- | --- |
| 0 | magic 2B | 52 50 hex |
| 2 | framing u8 | 1 |
| 3 | codec u8 | 1 |
| 4 | type u16BE | exact registry ID |
| 6 | reserved u16BE | 0 |
| 8 | bodyLength u32BE | actual frame length minus12 |

B/Q JSON exactly {context,payload}. L/T/R/X JSON exactly {seq,context,payload}. 903 body u16BE metadataLength + strict UTF8 JSON of sequenced body (no raw bytes field) + raw nonempty chunk. No trailing bytes, concatenated frames or bodyType. Caps include header. Closed record notation: comma-separated field:type denotes object with exactly those required fields; named record references replace whole payload when alone. Literal strings and numbers exact; union variants use kind discriminator, never optional mega-record. empty = {}. Unresolved owner leaf is a **deny gate**, not JSON unknown/any. A message whose variant requires such leaf cannot be enabled until actual schema and handler certified.

| Primitive | Rule |
| --- | --- |
| id | canonical unpadded base64url of16B,22 chars, decode/reencode equality |
| digest / secret | distinct brands, canonical unpadded base64url of32B,43 chars |
| pos | safe integer1..MAX_SAFE_INTEGER, no wrap |
| index/tick | safe integer0..MAX_SAFE_INTEGER; field-specific cap |
| ms | finite nonnegative <=2^43-1 |
| bool | true or false only |
| Label | NFC/trim,1–32 code points, <=128 UTF8 bytes, safe text |
| Profile | exact immutable approved profile ID, no endpoint URL |
| KnownRevision / KnownTick / KnownClock | {kind:known,value:pos/tick/pos} or {kind:unavailable}; clock initial only before known |

Reject BOM, malformed UTF8, decoded duplicate keys, forbidden prototype keys, noncanonical numeric lexemes, unsafe Unicode and unknown fields before owned dispatch. Preserve7.21 lexical caps provisional2036B/depth12/nodes512, ordinary8180B/depth24/nodes4096, complete<=4MiB/depth24/nodes262144; stricter field, array, string, number, object caps as original. Runtime schema independent of TS. No actual parser implementation.

| Context kind | Exact fields besides kind |
| --- | --- |
| B0 | sessionId:id,requestId:id |
| B1 | sessionId:id,requestId:id,admissionTxnId:id |
| L | sessionId:id,connectionGeneration:pos |
| T | sessionId:id,connectionGeneration:pos,startTxnId:id,runId:id,authorityId:id |
| R | sessionId:id,connectionGeneration:pos,runId:id,authorityId:id |
| Q0 | sessionId:id,runId:id,authorityId:id,requestId:id |
| Q1 | sessionId:id,runId:id,authorityId:id,requestId:id,recoveryTxnId:id |
| X | parent:T or R,transferId:id,purpose:initialState/fullState/recoveryState/blueprint |

X purpose selects exact parent and direction; L reserved but denied. seq root positive safe integer only for L/T/R/X. Actual source/seat derived from current local binding, not fields.

## 5. Canonical registry

S=Host Session, A=Authority, G=Guest, P=authorized Player (including Host-local); X/Y=sender/receiver selected by purpose, not peer. Source registry direction and class retained; phase refinements shown. Outer specified does not mean enabled, and may still depend on unresolved release descriptors, reason subsets or parent predicates. Conditional/owner leaf is explicit non-dispatch gate for dependent variant. All 72 currently design only. Family effects below and §§6–8 are mandatory per-entry policy, not a permissive family handler.

### 1. Admission

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 101 | JoinHello | G→S | B0 | provisional | control | 2048 | guestNonce:id,profileId:Profile,label:Label,compatibility:Compat | outer specified |
| 102 | JoinChallenge | S→G | B1 | reserved | control | 2048 | guestNonceEcho:id,hostNonce:id,compatibility:Compat | outer specified |
| 103 | JoinResponse | G→S | B1 | challenged | control | 2048 | guestNonceEcho:id,hostNonceEcho:id,agreementRef:digest | outer specified |
| 104 | AdmissionPrepared | S→G | B1 | prepared | control | 2048 | seat:guest,proposedGeneration:pos,agreementRef:digest,pendingResumeSecret:secret | outer specified |
| 105 | AdmissionAccept | G→S | B1 | prepared / exact committed retry | control | 2048 | proposedGeneration:pos,agreementRef:digest | outer specified |
| 106 | AdmissionCommitted | S→G | B1 | committed | control | 2048 | AdmissionReceipt | outer specified |
| 107 | AdmissionObserved | G→S | B1 | committed/observed | control | 2048 | committedGeneration:pos,rosterRevision:pos,agreementRef:digest | outer specified |
| 108 | AdmissionStatusRequest | G→S | B1 | current txn | control | 2048 | expectedStage:AdmissionStage | outer specified |
| 109 | AdmissionStatus | S→G | B1 | current txn | control | 2048 | AdmissionStatusEvidence | outer specified |
| 110 | AdmissionRejected | S→G | B0/B1 | precommit | control | 2048 | reason:AdmissionReason | outer specified |
| 111 | AdmissionCancel | G→S | B0/B1 | current attempt | control | 2048 | reason:CancelReason | outer specified |

101–111: exact B request/txn; immutable challenge, prepare and receipt; commit once; observed before L; status no secret; cancellation precommit or departure.

### 2. Lobby

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 201 | LobbySnapshot | S→G | L | sync/open/startLocked | state | 4096 | lobbyRevision:pos,phase:LobbyPhase,consent:Consent,publicConfig:PublicConfig, twoSeatProjection:Roster | conditional / owner leaf |
| 202 | LobbyObserved | G→S | L | sync/open/startLocked | control | 2048 | lobbyRevision:pos,consent:Consent | outer specified |
| 203 | ReadyIntent | G→S | L | open and current consent observed | critical | 2048 | operationRef:Op,desired:bool,consent:Consent | outer specified |
| 204 | LobbyActionResult | S→G | L | current lobby txn | critical | 2048 | operationRef:Op,outcome:LobbyOutcome,lobbyRevision:pos,consent:Consent | outer specified |
| 205 | LobbyResyncRequest | G→S | L | sync/open | control | 2048 | requestId:id,lastKnownRevision:KnownRevision | outer specified |
| 206 | LobbyActionStatusRequest | G→S | L | current lobby txn | control | 2048 | operationRef:Op | outer specified |

201–206: complete current lobby revision; observed actual apply; desired readiness set not toggle; mutation Op jump1; exact retained status only; resync bounded; no ACK loop.

### 3. Startup

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 301 | StartPrepare | S→P | T | locked/preparing | control | 8192 | frozenConsent:Consent,agreementRef:digest,publicConfigRef:digest,seatMapping:SeatMapping,initialTick:0 | conditional / owner leaf |
| 302 | StartPrepareAccepted | P→S | T | preparing | control | 2048 | agreementRef:digest,preflightReady:true | outer specified |
| 303 | StartPrepared | P→S | T | preparing/prepared | control | 2048 | agreementRef:digest,initialStateRef:id,initialTick:0,requiredReady:true | outer specified |
| 304 | StartCommitted | S→P | T | committed | control | 2048 | StartReceipt | outer specified |
| 305 | StartObserved | P→S | T | committed/activating | control | 2048 | agreementRef:digest,initialStateRef:id | outer specified |
| 306 | RunActivated | A→P | T | arming / active exact txn | control | 2048 | agreementRef:digest,initialStateRef:id,initialTick:0 | outer specified |
| 307 | StartStatusRequest | P→S | T | current start txn | control | 2048 | expectedStage:StartStage | outer specified |
| 308 | StartStatus | S→P | T | current start txn | control | 2048 | StartStatusEvidence | outer specified |
| 309 | StartCancelRequest | P→S | T | current start txn | control | 2048 | reason:CancelReason | outer specified |
| 310 | StartFailed | P→S | T | preparing/armed | control | 2048 | reason:StartReason | outer specified |
| 311 | StartAborted | S→P | T | aborting | control | 2048 | reason:StartReason | outer specified |
| 312 | StartAbortObserved | P→S | T | aborting | control | 2048 | releasedEvidence:ReleasedEvidence | outer specified |

301–312: exact T txn; initial apply and consumer ready before303; both303 before304; both305 before306 offers; both local acceptances before actual first tick. Status no second run; abort before commit; postcommit close.

### 4. Time

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 401 | TimeProbe | P→A | R | active | control | 2048 | probeId:id,playerSendMs:ms,expectedClockEpoch:KnownClock | outer specified |
| 402 | TimeReply | A→P | R | active | control | 2048 | probeId:id,echoedPlayerSendMs:ms,authorityReceiveMs:ms,authoritySendMs:ms,clockEpoch:pos | outer specified |
| 403 | TickMapping | A→P | R | active / explicit interrupted status | control | 2048 | completedTick:tick,tickRateHz:60,authorityMonotonicMs:ms,clockEpoch:pos,mappingRevision:pos,publicationEpoch:pos,pacingStatus:Pacing | outer specified |

401–403: actual active route; one probe/reply; exact echo, no retransmission; mapping advisory, interrupted variant no active lease.

### 5. Command

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 501 | DiscreteIntent | P→A | R | active | critical | 8192 | commandRef:Op,actionContextRef:id,semanticIntent:DiscreteLeaf | conditional / owner leaf |
| 502 | ContinuousIntent | P→A | R | active | continuous | 8192 | actionContextRef:id,inputStreamRef:id,inputLeaseRef:id,inputRevision:pos,desiredSemanticInput:HeldLeaf | conditional / owner leaf |
| 503 | InputNeutralize | P→A | R | active / exact still-eligible safety release | critical | 2048 | actionContextRef:id,inputStreamRef:id,inputLeaseRef:id,inputRevision:pos,neutralizationKind:NeutralLeaf | conditional / owner leaf |

501–503: actual seat→participant, current context/lease; discrete ordinal once, full held sample, neutralization mandatory and not proof of committed level. No replay or early input.

### 6. CommandResult

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 601 | CommandAdmission | A→P | R | active | critical | 2048 | commandRef:Op,evidence:AdmissionEvidence | outer specified |
| 602 | CommandResult | A→P | R | active | critical | 8192 | commandRef:Op,evidence:CommittedEvidence | conditional / owner leaf |
| 603 | CommandStatusRequest | P→A | R | active / explicitly eligible recovering | control | 2048 | commandRef:Op | outer specified |
| 604 | CommandStatus | A→P | R | active / explicitly eligible recovering | critical | 8192 | commandRef:Op,evidence:CommandStatusEvidence | conditional / owner leaf |
| 605 | InputStatus | A→P | R | active / exact permitted safety evidence | critical | 2048 | actionContextRef:id,inputStreamRef:id,inputLeaseRef:id,evidence:InputEvidence | conditional / owner leaf |

601–605: own exact command or stream evidence; reserve mandatory receipt, immutable committed fact, bounded status only; no cumulative ACK or invented outcome.

### 7. State

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 701 | InitialState | A→P | T | preparing | state | 8192 | InitialPublication | conditional / owner leaf |
| 702 | FullSnapshot | A→P | R | active / resync / recovering exact purpose | state | 8192 | FullPublication | conditional / owner leaf |
| 703 | DeltaSnapshot | A→P | R | active Delta-enabled only | state | 8192 | baseRef:Base,baselineGeneration:pos,target:StateMeta,deltaSections:DeltaLeaf,targetDigest:digest,retainTarget:bool | conditional / owner leaf |
| 704 | StateObserved | P→A | T/R | preparing / active / resync / recovering exact apply | control | 2048 | state:StateIdentity,transaction:StateTransaction,evidence:StateEvidence | outer specified |
| 705 | StateResyncRequest | P→A | R | active intact ordered route | control | 2048 | resyncRef:id,reason:ResyncReason,lastApplied:KnownState | outer specified |

701–705: exact scoped publication identity; apply once, pin only actual retained target, no base guess, one bounded resync on intact ordered route. No routine bulk.

### 8. Event

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 801 | SemanticEvent | A→P | R | active | critical | 8192 | eventRef:id,eventOrdinal:pos,publicationEpoch:pos,completedTick:tick,event:SemanticEventLeaf,dependency:EventDependency | conditional / owner leaf |
| 802 | PresentationEvent | A→P | R | active | state | 8192 | eventRef:id,eventOrdinal:pos,publicationEpoch:pos,completedTick:tick,event:PresentationEventLeaf,dependency:EventDependency | conditional / owner leaf |

801–802: recipient-scoped actual P11 fact or optional cue, own event ordinal, dependency; mandatory nonreplaceable vs optional unsent expiry; no duplicate own outcome.

### 9. Transfer

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 901 | TransferManifest | X→Y | X | eligible parent phase | control | 2048 | transferOrdinal:pos,parentRef:TransferParent,contentCodecVersion:1,totalBytes:pos,chunkPayloadBytes:3072,chunkCount:pos,contentDigest:digest | conditional / owner leaf |
| 902 | TransferAccepted | Y→X | X | manifest eligible | control | 2048 | manifestDigest:digest | outer specified |
| 903 | TransferChunk | X→Y | X | accepted transfer | bulk | 4096 | chunkIndex:index,offset:index (raw bytes outside JSON) | outer specified |
| 904 | TransferCompleted | Y→X | X | complete verified transfer | control | 2048 | manifestDigest:digest,contentDigest:digest | outer specified |
| 905 | TransferCancel | X↔Y | X | current transfer | control | 2048 | reason:TransferReason | outer specified |
| 906 | TransferStatusRequest | X↔Y | X | current transfer | control | 2048 | empty | outer specified |
| 907 | TransferStatus | X↔Y | X | current transfer | control | 2048 | TransferStatusEvidence | outer specified |
| 908 | TransferRejected | Y→X | X | current manifest/transfer | control | 2048 | reason:TransferReason | outer specified |

901–908: exact X parent and purpose; reserve before allocation; accepted before exact next chunk; completed verified bytes only; cancel/status/reject exact current, no new transfer effect.

### 10. Recovery

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 1001 | ResumeHello | G→A | Q0 | eligible provisional resume | control | 2048 | guestNonce:id,seat:guest,agreementRef:digest,priorGeneration:pos | outer specified |
| 1002 | ResumeChallenge | A→G | Q1 | resume reserved | control | 2048 | guestNonceEcho:id,hostNonce:id,agreementRef:digest | outer specified |
| 1003 | ResumeProof | G→A | Q1 | challenged | control | 2048 | guestNonceEcho:id,hostNonceEcho:id,currentResumeProof:secret | outer specified |
| 1004 | ResumePrepared | A→G | Q1 | prepared | control | 2048 | proposedGeneration:pos,pendingNextProof:secret | outer specified |
| 1005 | ResumeAccept | G→A | Q1 | prepared / exact committed retry | control | 2048 | proposedGeneration:pos | outer specified |
| 1006 | ResumeCommitted | A→G | Q1 | committed | control | 2048 | ResumeReceipt | outer specified |
| 1007 | ResumeObserved | G→A | Q1 | committed | control | 2048 | committedGeneration:pos | outer specified |
| 1008 | RecoveryReady | P→A | R | recovering prepared / armed | control | 2048 | recoveryTxnId:id,appliedState:StateIdentity,evidence:RecoveryReadyEvidence | outer specified |
| 1009 | RecoveryActivated | A→P | R | recovering both prepared | control | 2048 | recoveryTxnId:id,appliedState:StateIdentity | outer specified |
| 1010 | RecoveryStatusRequest | G→A | Q1 | same verified endpoint exact txn | control | 2048 | expectedStage:ResumeStage | outer specified |
| 1011 | RecoveryStatus | A→G | Q1 | same verified endpoint exact txn | control | 2048 | ResumeStatusEvidence | outer specified |
| 1012 | RecoveryRejected | A→G | Q0/Q1 | eligible current recovery | control | 2048 | reason:RecoveryReason | outer specified |

1001–1012: original verified live guest, Q exact txn/nonce, one rotation commit; observed before R, same endpoint status only; both1008 prepared,1009 arm, both1008 observed before actual activation and fresh grant.

### 11. Lifecycle

| ID | Name | Direction | Context | Eligible phase upper bound | Class | Max B | Payload | Leaf gate |
| ---: | --- | --- | --- | --- | --- | ---: | --- | --- |
| 1101 | SessionClosing | S/A→P | L/T/R | current closing context | control | 2048 | reason:EndReason,finalOutcome:KnownEndRef | outer specified |
| 1102 | LeaveRequest | P→S/A | L/T/R | current admitted context | control | 2048 | requestId:id,reason:LeaveReason | outer specified |
| 1103 | RunInterrupted | A→P | R | actual stopped active/interrupted boundary | control | 2048 | interruptRef:id,reason:InterruptReason,boundary:KnownBoundary,recovery:KnownRecovery | outer specified |
| 1104 | RunEnded | A→P | R | active/interrupted/recovering/ending eligible terminal | critical | 8192 | endRef:id,reason:EndReason,lastCoherentTick:KnownTick,domainOutcome:DomainOutcome | conditional / owner leaf |
| 1105 | ProtocolRejected | S/A/P→eligible counterpart | L/T/R | recognized current eligible intact route | control | 2048 | rejectedRef:RejectedRef,reason:ProtocolReason | conditional / owner leaf |

1101–1105: exact eligible lifecycle owner, actual stop/end, scoped actual result or unknown; best effort, no reply loop, no report across unknown gap.

## 6. Structural schema library (candidate normative outer shapes)

Records and discriminated alternatives use §4 notation. Field names introduced here resolve earlier logical-field ambiguities; exact owner leaves deliberately not fabricated.

```text
Op = {operationOrdinal:pos,requestId:id}
Consent = {configRevision:pos,rosterRevision:pos,readinessEpoch:pos,publicConfigDigest:digest}
Compat = {releaseId:ReleaseId,profileId:Profile,handshakeVersion:pos,protocolVersion:pos,codecVersion:pos,
 profileDigest:digest,protocolDigest:digest,rulesDigest:digest,physicsDigest:digest,
 catalogDigest:digest,worldModeDigest:digest,stateContractDigest:digest,blueprintContractDigest:digest}
AdmissionReceipt = {seat:guest,committedGeneration:pos,rosterRevision:pos,agreementRef:digest}
StartReceipt = {agreementRef:digest,initialStateRef:id,decision:committed}
ResumeReceipt = {committedGeneration:pos,agreementRef:digest}
AdmissionStage = reserved/challenged/prepared/committed/observed/rejected/cancelled
StartStage = preparing/prepared/committed/arming/active/aborted/failed
ResumeStage = reserved/challenged/prepared/committed/observed/rejected
AdmissionStatusEvidence = {kind:stage,stage:AdmissionStage} or {kind:committed,receipt:AdmissionReceipt} or {kind:unknown}
StartStatusEvidence = {kind:stage,stage:StartStage} or {kind:committed,receipt:StartReceipt} or {kind:unknown}
ResumeStatusEvidence = {kind:stage,stage:ResumeStage} or {kind:committed,receipt:ResumeReceipt} or {kind:unknown}
LobbyPhase = sync/open/startLocked
LobbyOutcome = {kind:accepted} or {kind:rejected,reason:LobbyReason} or {kind:retiredOutcomeUnavailable}
ReleasedEvidence = {kind:released} or {kind:cleanupPending} or {kind:cleanupFailed}
Pacing = running/interrupted
AdmissionEvidence = {kind:externalQueued} or {kind:externalRejected,reason:ExternalReason}
 or {kind:gameAccepted,earliestEligibleTick:tick} or {kind:gameRejected,reason:GameAdmissionReason}
CommittedEvidence = {publicationEpoch:pos,completedTick:tick,outcome:CommittedOutcome}
CommittedOutcome = {kind:applied,result:ScopedCommandResult} or {kind:executionRejected,reason:GameExecutionReason}
CommandStatusEvidence = AdmissionEvidence or {kind:committedOutcome,evidence:CommittedEvidence}
 or {kind:retiredOutcomeUnavailable} or {kind:notRecordedAtObservation} or {kind:authorityOutcomeUnknown}
InputEvidence = {kind:offeredNeutral} or {kind:received,inputRevision:pos}
 or {kind:gameAccepted,inputRevision:pos}
 or {kind:committedLevel,inputRevision:pos,publicationEpoch:pos,completedTick:tick,level:HeldLevel}
 or {kind:neutralizationRequired,reason:SafetyReason}
 or {kind:neutralCommitted,inputRevision:pos,publicationEpoch:pos,completedTick:tick}
 or {kind:leaseRevoked,reason:SafetyReason} or {kind:rejected,inputRevision:pos,reason:ExternalReason}
StateIdentity = {stateRef:id,publicationOrdinal:pos,publicationEpoch:pos,completedTick:tick}
ActionContext = {kind:current,ref:id} or {kind:unavailable}
StateMeta = StateIdentity + {actionContextRef:ActionContext}
Base = StateIdentity + {targetDigest:digest}
FullProfile = {kind:fullOnly} or {kind:deltaReset,baselineGeneration:pos,targetDigest:digest}
InitialPublication = {initialStateRef:id,publicationOrdinal:1,publicationEpoch:1,completedTick:0,
 actionContextRef:ActionContext,profile:FullProfile,scopedState:ParticipantLeaf}
FullPublication = StateMeta + {profile:FullProfile,scopedState:ParticipantLeaf,transaction:FullTransaction}
FullTransaction = {kind:ordinary} or {kind:resync,resyncRef:id}
 or {kind:recovery,recoveryTxnId:id,discreteHighWater:index}
StateTransaction = {kind:startup} or {kind:ordinary} or {kind:resync,resyncRef:id}
 or {kind:recovery,recoveryTxnId:id}
StateEvidence = {kind:appliedOnly} or {kind:appliedAndRetained,baselineGeneration:pos,targetDigest:digest}
KnownState = {kind:known,state:StateIdentity} or {kind:unavailable}
ResyncReason = missingBase/expiredBase/staleLineage/reconstructionFailed/applyFailed
EventDependency = {kind:independent} or {kind:exactState,state:StateIdentity}
 or {kind:semanticTarget,target:ScopedTarget,minCompletedTick:tick}
TransferParent = {kind:initialState,initialStateRef:id}
 or {kind:fullState,resyncRef:id,state:StateIdentity}
 or {kind:recoveryState,recoveryTxnId:id,state:StateIdentity}
 or {kind:blueprint,blueprintOfferRef:id,actionContextRef:id}
TransferStatusEvidence = {kind:stage,stage:reserved/accepted/receiving/verifying}
 or {kind:completed,manifestDigest:digest,contentDigest:digest}
 or {kind:cancelled,reason:TransferReason} or {kind:rejected,reason:TransferReason} or {kind:unknown}
RecoveryReadyEvidence = {kind:prepared,requiredReady:true} or {kind:activationObserved}
KnownRecovery = {kind:eligible,recoveryTxnId:id} or {kind:unavailable}
KnownBoundary = {kind:known,completedTick:tick,publicationEpoch:pos} or {kind:unavailable}
KnownEndRef = {kind:known,endRef:id} or {kind:unavailable}
DomainOutcome = {kind:committed,resultTick:tick,result:ScopedActualModeResult}
 or {kind:noCommittedResult} or {kind:unknown}
```

"+" denotes union of disjoint required keys into one closed record, not runtime merge. Literal enum slash notation not arbitrary strings. FullProfile exact negotiated profile; Delta enabled requires actual base identity and pin, no fallback. Startup 704 uses initialStateRef normalized to StateIdentity.stateRef, no duplicate ID. Recovery high-water is nonexecuting ordinal evidence, not receipt; gap>32 fails gate. 1008/1009 use exact state tuple and txn, both observations required. KnownBoundary unavailable only when actual owner cannot prove coherent tick; if Full integrity uncertain, no recovery. Candidate agreement digest input JCS({domain:"RP/compat/v1",descriptor:Compat,sessionId,admissionTxnId}); manifest digest similarly JCS({domain:"RP/transfer/v1",context,payload}) excluding seq. Actual canonical hashing tests required.

Reason policy: use closed enumerated subsets, candidate names (not arbitrary string): cancelled, userLeft, timeout, incompatible, unauthorized, busy, invalidContext, invalidSchema, resourceLimit, unavailable, continuityLost, inputSafetyUnknown, integrityFault, recoveryFailed, completed. Each reason type (AdmissionReason, CancelReason, LobbyReason, StartReason, ExternalReason, SafetyReason, TransferReason, RecoveryReason, EndReason, LeaveReason, InterruptReason, ProtocolReason) requires specific owner-approved subset and generic privacy-safe mapping before enabled. GameAdmissionReason/GameExecutionReason remain owner leaves; do not map unknown to valid refusal. RejectedRef exact approved current correlation union remains disabled pending safe subset; no arbitrary error echo. ReleaseId exact compatible local manifest and field bound from7.16/21; no arbitrary remote release.

## 7. Operational policies

| Owner/stream | Required eligibility, correlation and rate/deadline |
| --- | --- |
| B/Q | actual verified route, exact txn/phase and nonce, 4/s burst8,24 inbound units/txn,4 reservations/60s app; current exact retries only |
| Lobby | observed consent, new mutation ordinal jump1, one pending/16 terminal; bounded existing lobby status |
| Startup | exact frozen consent/agreement; total180s candidate, no new run on status; both observations and both local activation accepts |
| Clock | one probe/reply,2s local deadline,2/s acquire1/s steady,mapping1/s; no active probes while interrupted |
| Discrete | current semantic context, forward gap<=32; 32 pending/128 terminal per participant,120s or capacity terminal retention; 603 2/s burst2, exact status only |
| Held | current lease and exact revision,30Hz total opportunities,50ms refresh,100ms pending freshness,250ms lease independent; safety before next tick |
| State | 10/8/5Hz; Delta<=80% full and8192B, exact applied/retained pin;5s anchor age,2s ACK deadline; no routine bulk |
| Resync | one current incident,120s parent, response5s, one retry after2s if no response, max2 new/60s |
| Event | actual scoped fact; 801 mandatory,802 optional expiry before offer; no accepted replay |
| Transfer | 901–908 exact parent; one source and receiver each4MiB aggregate; remote2.5MiB,32KiB/s and16/s; <=120s clipped parent,10s margin |
| Recovery | old route5s, parent180s,2 replacement attempts,1 commit; acquire30s,Q15s,refresh120s,activation15s clipped; two ready phases |
| Lifecycle | current eligible route, terminal notice<=2s; local close wait2s separate; optional negative reply<=2/s burst2, no response to unknown origin |

Causal eligibility before priority. Ordinary sender64KiB/s burst32KiB,96/s burst32; receiver64KiB/s burst192KiB,96/s burst128. Outbound256KiB/256 incl32KiB/32 mandatory reserve; ingress128KiB/128 incl16KiB/16. Bulk4KiB frame and3072 raw; preflight max(worstEncodedBytes/32768,chunkCount/16)+10 <= min(120,remainingParentSeconds). Receiver exact manifest count/offset/length; no allocation by declaration before reservation. All latest7.47 supersessions. Detailed individual owner deadlines and causal rules remain normative in linked source sections; table is not a substitute for actual handler predicates. No runtime claim.

## 8. Unresolved leaf register and release closure

| Leaf | Owner / source | Required closure before enabled |
| --- | --- | --- |
| PublicConfig, Roster, SeatMapping, ReleaseId/Profile | Session + Game definitions 7.16–18 | closed actual authored config/seat projection and identifier bounds; no invented world or catalog |
| DiscreteLeaf, HeldLeaf, NeutralLeaf, HeldLevel | Game + Match 6.13/15–24,7.27–29 | explicit kind-by-kind payload, units/ranges, current permission and safe neutral proof |
| ScopedCommandResult, GameAdmissionReason, GameExecutionReason | Game 6.13/27,7.29 | exact per-kind result/denial and bounded compact scope |
| ParticipantLeaf | Game 6.27,7.31/33–35 | complete typed owner record/field/edge leaves and closure, no arbitrary record |
| DeltaLeaf | Match sync + Game 7.32–35 | explicit keyed section remove/upsert and singleton replace, no generic patch |
| SemanticEventLeaf, PresentationEventLeaf, ScopedTarget | Game + Match 7.35 | exact approved facts/cues, permission and dependency leaves |
| Blueprint content | Game 6.24,7.35 | exact portable DTO, one-use staged ref; disabled default |
| ScopedActualModeResult | Game 6.23,7.43 | exact actual result projection, unknown vs no committed result |
| Reason subsets, RejectedRef | owner + Protocol 7.45/46 | exact per-message safe enumeration/correlation;1105 disabled unless fully specified |

This is a material limitation of the stage: the 72 message identities, outer shapes and intended owner policies are consolidated, but executable closed schemas for these Game-owned leaves are NOT yet available as complete source contracts. No fictitious universal payload validator. A release cannot enable a dependent variant until its exact type, strict runtime schema, semantic predicate, maximum size and handler tests are approved; baseline registry can describe a contract without enabling it. Delta, Blueprint and optional event variants separately profile-gated. Affected required leaf missing blocks that multiplayer feature/release, not silently removes required facts. Final stage7.52 must report this open gate. Exact source implementation belongs later roadmap stages.

## 9. Public contract seam (conceptual signatures)

```ts
interface iTransportEndpoint {
  getSnapshot(): iEndpointSnapshot;
  offerSend(request: iSendRequest): tSendOffer;
  drainReceived(budget: iDrainBudget): readonly iReceivedMessage[];
  subscribeChanged(listener: () => void): () => void;
  close(): Promise<tCloseResult>;
}
interface iTransportGroup {
  getSnapshot(): iTransportGroupSnapshot;
  acquireEndpoint(ref: tEndpointRef): tEndpointLeaseResult;
  subscribeChanged(listener: () => void): () => void;
  close(): Promise<tGroupCloseResult>;
}
type tProtocolMessage = {
  [K in tEnabledMessageType]: {
    readonly type: K;
    readonly context: tContextByType[K];
    readonly payload: tPayloadByType[K];
  }
}[tEnabledMessageType];
```

The enabled union is generated from explicit reviewed concrete descriptor/schema contracts, never all 72 by default. TS shape alone not validation. Core 7.6 factory createLocalTransportPair and openRemoteTransportGroup explicit owner acquisition; actual send result rejected or accepted ticket with exactly one settlement localComplete/notHandedOff/indeterminate; no remote receipt. Actual custody retained through timeout, deferred wakeups, exclusive drain lease, logical close separate release. No raw SDK or protocol fields in Core. Exact factory options and native capabilities remain typed 7.6/8/11 design and require implementation qualification.

| Match public capability | Contract |
| --- | --- |
| createMatchCoordinator / dispose | per-app idle owner, explicit lifecycle, idempotent cleanup |
| startSolo | validated semantic config; no transport, direct Game |
| createSession / joinSession | explicit approved profile and private invite custody; safe public status |
| approveCandidate / rejectCandidate | current creator reservation, no raw credential in App |
| editConfig / setReady / startShared | current revision and consent, actual local intent acceptance not commit |
| submitIntent | typed semantic local intent and originating context, no generic message |
| getSessionState / getMatchState | owned scoped immutable read models |
| subscribeState / subscribeEvents | owned subscription and idempotent unsubscribe |
| attachViewport / detachViewport / setPresentationPreferences | narrow technical binding, no Game handle |
| requestPause / resume | local policy; shared no arbitrary global pause, authorized recovery only |
| leave / cancelRecovery / restart | explicit lifecycle; no automatic replay, shared new session only |

Public names refined from6.33; no generic remote dispatch, private proof or Full Game exposed. Exact owner DTO leaf types not installed; 7.50 file/export ownership, later implementation exact signatures and tests. Game public create/submit/step/getParticipantState/createGameFromParticipantState/applyParticipantState/read/lifecycle unchanged; no network parameter. No new Game API or Engine edge.

## 10. Static verification matrix

| Fixture | Expected |
| --- | --- |
| all72 unique ID/name,11 family counts | closed inventory |
| 605 addition and original71 retained | no renumber |
| B/Q with seq, ordered without seq | reject |
| unknown key, wrong discriminator | reject |
| prior generation frame | no current seq change |
| exact-next gap | fence |
| 903 maximum metadata fixture | <=512B, frame<=4096 |
| 203 bare requestId | reject, Op required |
| 502/503 missing lease or timingHint | reject |
| unknown 604 evidence | not Game rejection |
| 704 appliedOnly versus retained | exact actual evidence, not readiness |
| 705 with unknown route gap | deny |
| 901 remote4MiB | reject before reservation |
| 1004 pending proof | inactive |
| 1008 one observed | no activation |
| 1104 unknown outcome | no invented winner |
| 1105 unknown origin | no reply |
| unresolved domain leaf | disabled |
| Solo | no protocol or remote factory |

## 11. Risk register

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-CONR01 | Unknown or unresolved leaf dispatched | Critical | Default deny and explicit manifest | 7.51 |
| NET-CONR02 | ID collision or reuse | Critical | Stable ID audit | 7.52 |
| NET-CONR03 | Wrong B/Q ordered body accepted | Critical | Exact contexts | 7.51 |
| NET-CONR04 | Duplicate keys or coercion | Critical | Strict preflight | 7.51 |
| NET-CONR05 | Claimed origin selects handler | Critical | Actual binding | 7.51 |
| NET-CONR06 | Seq gap silently skipped | Critical | Fence | 7.51 |
| NET-CONR07 | Duplicated transfer identity | Critical | X context only | 7.51 |
| NET-CONR08 | Chunk metadata exceeds512B | Critical | Max fixture | 7.51 |
| NET-CONR09 | Proof leaks in status/log | Critical | Restricted fields | 7.51 |
| NET-CONR10 | Agreement digest treated as identity | Critical | Observed credential | 7.51 |
| NET-CONR11 | Ready replay toggles | Critical | Op and desired state | 7.51 |
| NET-CONR12 | Partial startup starts step | Critical | Both barriers | 7.51 |
| NET-CONR13 | Clock mapping grants input | Critical | Advisory only | 7.51 |
| NET-CONR14 | Missing input lease on502/503 | Critical | Exact schema | 7.51 |
| NET-CONR15 | Unknown result becomes rejection | Critical | Discriminated evidence | 7.51 |
| NET-CONR16 | 605 treated as cumulative ACK | Critical | Exact sample | 7.51 |
| NET-CONR17 | Permissive owner leaf | Critical | Closed schema gate | 7.52 |
| NET-CONR18 | Apply ACK treated as ready | Critical | Distinct evidence | 7.51 |
| NET-CONR19 | Delta base guessed | Critical | Exact retained identity | 7.51 |
| NET-CONR20 | 705 repairs seq gap | Critical | Intact route only | 7.51 |
| NET-CONR21 | Arbitrary transfer purpose | Critical | Closed parent and cap | 7.51 |
| NET-CONR22 | 904 implies apply | Critical | Separate evidence | 7.51 |
| NET-CONR23 | Old proof remains valid | Critical | Atomic rotation | 7.51 |
| NET-CONR24 | 1009 enables early input | Critical | Both observed plus actual grant | 7.51 |
| NET-CONR25 | Disconnect fabricates outcome | Critical | Actual scoped outcome | 7.51 |
| NET-CONR26 | Error amplification | Critical | Exact eligible bounded reply | 7.51 |
| NET-CONR27 | Earlier budget reintroduced | Critical | 7.47 supersession | 7.52 |
| NET-CONR28 | Core exposes game protocol | Critical | Neutral API | 7.50 |
| NET-CONR29 | App accesses Full Game | Critical | Narrow Match port | 7.50 |
| NET-CONR30 | TS types replace runtime checks | Critical | Independent validator | 7.51 |
| NET-CONR31 | Size fixture overclaimed | High | Actual maximal leaves | 7.51 |
| NET-CONR32 | Design API mistaken for implemented | High | Explicit status | 7.52 |
| NET-CONR33 | Reason enum too broad | High | Owner subset and privacy | 7.51 |
| NET-CONR34 | Status traffic collides with mandatory | High | HOL qualification | 7.51 |
| NET-CONR35 | Unqualified manifest advertised | High | No production profile | 7.52 |
| NET-CONR36 | Outer schema mistaken for full semantic schema | High | Open leaf closure gate | 7.52 |

All risks open. Registry design complete as inventory and outer structure, not fully executable schemas or production qualification. No source/dependency/provider/Blind changes. Next7.50 — Complete Networking Project Structure.
