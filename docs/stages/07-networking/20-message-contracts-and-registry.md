# Rivet Paradox — Message Contracts & Registry

## 7.20 — Message Contracts & Registry

**Date:** 2026-12-07  
**Status:** preliminary closed registry and semantic contract candidates; no implemented wire codec or handlers.  
**Baseline:** djakuzi/build-and-break main cd3645e1ec45b5ab20968a998bc01edbabf37bc7.  
**Plan:** [Networking plan](00-networking-plan.md), [Delivery](12-transport-delivery-and-backpressure.md), [Identity](13-network-identity.md), [Admission](15-admission-and-handshake.md), [Compatibility](16-compatibility-architecture.md), [Lobby](17-lobby-architecture.md), [Startup](18-session-start-and-lifecycle.md), [Protocol architecture](19-protocol-architecture.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Read preceding RP candidate message inventories and contracts directly, including [6.10 Game API](../06-architecture/10-game-core-and-public-api.md). Game exposes semantic commands and scoped state only. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) confirms Command, Snapshot, Event and service families outside Game; RP uses its own expanded registry and does not inherit mandatory Delta-first, Bluetooth or dedicated Online architecture. No external service or dependency change; no runtime validation tests. Exact Game payload variants, protocol byte layout, sequence, transfer and recovery details are later gates, not silently invented.

## 2. Decision register

| ID | Topic | Selected policy |
| --- | --- | --- |
| NET-MSG01 | Registry | Single closed Match-owned registry; no dynamic RPC, SDK action type or generic event bus. Both Local and Remote runtime use same registry; Solo no protocol. D denotes detailed design candidate, R reserved pending later decisions; neither executable now. |
| NET-MSG02 | Type IDs | Unsigned 16-bit numeric logical identifiers with family bands 100–1199, 0 invalid, unused values denied. Actual binary/JSON encoding 7.21. Never renumber or recycle a published ID; incompatible semantics require new version/ID and release. No range-based automatic dispatch. |
| NET-MSG03 | Envelope | Shared version discriminator plus type-specific context and payload. No sender role, recipient address, priority or schema supplied by peer. Bootstrap decoder independent of negotiated codec; no unsupported version downgrade. Exact byte layout 7.21. |
| NET-MSG04 | Context variants | B0 request, B1 initial transaction, L lobby, T startup, R run, Q0/Q1 recovery, X parent-bound transfer. Registry fixes allowed variant, no nullable mega-context; correlation and generation validated against observed binding, local EndpointRef never wire field. |
| NET-MSG05 | Identity primitives | Public RP IDs and nonces canonical 16-byte Base64URL, full SHA-256 digest and proof 32-byte canonical Base64URL distinguished by brand; safe positive counters, tick nonnegative; exact Game semantic IDs reused from Game public contracts. No fabricated participant or authority before initialization. |
| NET-MSG06 | Admission | Carry all eleven initial contracts, exact request/txn context, commit receipt separate from observation, no ordinary roster before AdmissionObserved. Secrets only prepared/proof-specific allowed fields; no secret in status or committed receipt. |
| NET-MSG07 | Lobby | Full snapshot and explicit desired readiness, exact consent/revisions. Creator-only ConfigEdit/StartRequest/approval local port, not remotely exposed. Snapshot cap4KiB and no hidden private roster. Status request uses existing request ID. |
| NET-MSG08 | Startup | Preserve StartPrepare/Accepted/Prepared/Committed/Observed/RunActivated plus cancellation/status. InitialState is State family with startup context, or purpose-bound transfer of same DTO. No gameplay or first step before authoritative activation gate. |
| NET-MSG09 | Time | Reserve TimeProbe/Reply/TickMapping; timestamps local monotonic, no trusted remote wall clock or Game step. Exact fields/units, rate and clock model 7.25/26. |
| NET-MSG10 | Command | Reserve discrete, continuous, neutralization and distinct admission/results/status. Semantic intent discriminated by approved Game command kind; sender participant derived from binding, no canonical state/hit/maintenance or raw DOM. Exact Game mapping and timing 7.27–29. |
| NET-MSG11 | State | InitialState, FullSnapshot, DeltaSnapshot, StateObserved, StateResyncRequest. Full scoped DTO, Delta conditional; never native checkpoint, hidden revisions or arbitrary component write. Exact baseline/state reference and application evidence 7.30–36. |
| NET-MSG12 | Event | Reserve mandatory SemanticEvent and optional PresentationEvent; scoped facts only. Separate recovery/dedup and expiry from Game effects, no arbitrary UI or script dispatch; event class/payload later 7.35. |
| NET-MSG13 | Transfer | Reserve purpose-bound manifest, accept, chunk, completed, cancel/status/rejected. Direction X/Y resolved from approved parent purpose, never peer arbitrary route; no general file upload, native checkpoint or automatic import. TransferCompleted confirms verified bytes, not Game application. Exact chunk encoding and policies 7.24. |
| NET-MSG14 | Recovery | Carry seven prior Resume messages and reserve ready/activation/status/reject. Q0/Q1 use restricted verified route even when old binding invalid; proposed generation not authorized current generation. Rotation and status details 7.42/45. No initial incomplete admission recovery. |
| NET-MSG15 | Lifecycle | Single SessionClosing contract with phase-specific context, plus reserved LeaveRequest, RunInterrupted, RunEnded and ProtocolRejected. No automatic winner or pause/restore. RunEnded requires actual domain outcome if present; 7.41–44. |
| NET-MSG16 | Policy fields | Each row supplies family/id/name/owner/direction/context/phase/class/cap/payload/correlation and duplicate policy. Required final registry also includes runtime schema, exact eligibility, effect/result, scope, causal dependencies, expiry/rate, retries and handler binding; unresolved entries disabled until specified. |
| NET-MSG17 | Schema contract | TypeScript discriminated union maps type→exact context/payload; runtime validation independent, reject unknown keys and unsafe shape. No any, arbitrary payload record or generic handler. Draft semantic field lists below are not final runtime schemas; 7.21 and feature sections refine. |
| NET-MSG18 | Causality | Use local registry dependencies before priority: observation before lobby baseline, exact initial state before Prepared, both observations and activation offers before first tick, transfer acceptance before chunks, verified complete DTO before apply, rebind/refresh before gameplay. |
| NET-MSG19 | Limits | 2KiB restricted units, 8KiB ordinary, 4KiB lobby snapshot/chunk including envelope; all caps candidate, actual maximal valid serialized size tested 7.21. No arbitrary data allocation on length claim, no extra unbounded queues, no bulk before admission. |
| NET-MSG20 | Correlation | No single global ID for semantic identity, transport ticket and request. Registry identifies correlation scope; sequencing/dedup/expiry in 7.22–23. No reuse after uncertain send. Receipt does not imply commit; unknown stays unknown. |
| NET-MSG21 | Compatibility | Registry manifest hashes explicit reviewed contract semantics per 7.16, no schema/function reflection alone. Reserved entries are part of versioned design but not advertised supported capabilities; final release manifest generated later from enabled concrete contracts. |
| NET-MSG22 | Verification | Check unique type IDs/names, family ranges, prior name coverage, caps and default-deny reservation status. Static design check only; actual codecs, handlers and tests not implemented. 7.21 next, final reconciliation 7.49. |

## 3. Logical envelope and primitives

Conceptual shape, not production TypeScript:
```ts
type tProtocolMessage = {
  [K in tKnownMessageType]: {
    readonly type: K;
    readonly context: tContextByType[K];
    readonly payload: tPayloadByType[K];
  }
}[tKnownMessageType];
```
Version discriminator belongs to bounded framing; actual placement and byte representation 7.21. No universal optional context, any, arbitrary object map or remote-selected handler. Unknown IDs, unknown version, reserved entries and invalid context fail closed. Runtime schema distinct from TS. Type ID candidate uint16 (1..65535); 0 invalid; family band reserves allocation only, not wire permission. Bootstrap and admitted codec separate parsing contexts. No sender role, raw endpoint, recipient, priority, raw SDK metadata or network fields in Game. All refs validated in current observed context.

| Primitive | Candidate validation |
| --- | --- |
| RP public random ID/nonce | 16 bytes, 22-char canonical unpadded Base64URL |
| Digest | 32 bytes, 43-char canonical unpadded Base64URL; distinct from secret |
| Resume proof / pending proof | 32 bytes, 43-char canonical encoding; only restricted eligible fields |
| Revision/generation | positive safe integer, scoped, no reuse/wrap |
| Completed tick | nonnegative safe integer, Game semantics, no authority from value alone |
| Display label | NFC/trim, 1–32 code points, <=128 UTF-8 bytes, safe text |
| Game IDs/semantic DTO | approved Game public contract, no new representation here |
| Safe reason | closed discriminant, no arbitrary remote text |

Canonical bytes, depth, keys, numeric bounds, exact representation of chunks and unknown-key rejection 7.21. Correlation IDs and sequence fields not interchangeable; exact sequence/receipt envelope 7.22–23.

| Context | Fields (logical required shape) |
| --- | --- |
| B0 | sessionId, requestId; expected known profile derived/validated, no run |
| B1 | B0 + admissionTxnId; proposed/committed generation only as specific payload evidence |
| L | sessionId, connectionGeneration; consent/revision required by specific action |
| T | L + startTxnId, runId, authorityId; frozen agreement as relevant |
| R | sessionId, connectionGeneration, runId, authorityId; state/epoch/tick only as relevant payload |
| Q0 | sessionId, runId, authorityId, requestId; provisional observed credential, no claim of current generation |
| Q1 | Q0 + recoveryTxnId; proposed/current generation checked at owner transition |
| X | exact parent L/T/R context plus transfer identity/purpose; parent contract defines permission |

B0/B1 and Q0/Q1 are restricted independently parsed contexts. If rejection before transaction assigned use request-context variant only, not invented txn. Status after commit still constrained by exact eligible transaction and endpoint. Local generation and endpoint refs live in trusted receive metadata, never wire correlation. No raw technical credentials in normal payload. A request/txn field appearing in context is not duplicated as separate wire payload; tables use logical fields, exact deduplicated representation later. AgreementRef scope per 7.16; context and receipts bind to actual observed sender.

## 4. Preliminary registry

D = detailed design candidate inherited from 7.15–18; R = reserved pending feature/transfer/lifecycle design. Neither status means runtime-enabled. All entries require runtime schema and exact policy before dispatch; R explicitly disabled until specified. Direction legend S=Host Session, A=authority runtime, G=guest, P=player (host-local or guest), X/Y=authorized sender/receiver resolved by purpose; ↔ denotes two explicitly checked allowed roles, never arbitrary broadcast. S/A only current appropriate owner. Max bytes include entire encoded unit. Class names control/critical/continuous/state/bulk map to 7.12. Phase is coarse upper bound, not sufficient authorization; exact state/direction checks apply.

### 4.1. Admission (100–199)

Owner: Session.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 101 | JoinHello | G→S | B0 | provisional | control | 2048 | D |
| 102 | JoinChallenge | S→G | B1 | reserved | control | 2048 | D |
| 103 | JoinResponse | G→S | B1 | challenged | control | 2048 | D |
| 104 | AdmissionPrepared | S→G | B1 | prepared | control | 2048 | D |
| 105 | AdmissionAccept | G→S | B1 | prepared | control | 2048 | D |
| 106 | AdmissionCommitted | S→G | B1 | committed | control | 2048 | D |
| 107 | AdmissionObserved | G→S | B1 | committed/observed | control | 2048 | D |
| 108 | AdmissionStatusRequest | G→S | B1 | current txn | control | 2048 | D |
| 109 | AdmissionStatus | S→G | B1 | current txn | control | 2048 | D |
| 110 | AdmissionRejected | S→G | B0/B1 | precommit | control | 2048 | D |
| 111 | AdmissionCancel | G→S | B0/B1 | current attempt | control | 2048 | D |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| JoinHello | requestId, guestNonce, profileId, label, compatibility | request | same request replay |
| JoinChallenge | guestNonceEcho, hostNonce, compatibility | txn | same challenge |
| JoinResponse | guestNonceEcho, hostNonceEcho, agreementRef | txn | exact replay |
| AdmissionPrepared | seat=guest, proposedGeneration, agreementRef, pendingResumeSecret | txn | eligible exact replay only |
| AdmissionAccept | proposedGeneration, agreementRef | txn | commit once |
| AdmissionCommitted | seat=guest, committedGeneration, rosterRevision, agreementRef | txn | immutable receipt |
| AdmissionObserved | committedGeneration, rosterRevision, agreementRef | txn | mark once |
| AdmissionStatusRequest | expectedStage | txn | bounded query |
| AdmissionStatus | stage / terminalReceipt / unknown | txn | no secret |
| AdmissionRejected | safeReason | request/txn | terminal reject |
| AdmissionCancel | safeReason | request/txn | abort or departure |

### 4.2. Lobby (200–299)

Owner: Session.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 201 | LobbySnapshot | S→G | L | sync/open/startLocked | state | 4096 | D |
| 202 | LobbyObserved | G→S | L | sync/open/startLocked | control | 2048 | D |
| 203 | ReadyIntent | G→S | L | eligible open | critical | 2048 | D |
| 204 | LobbyActionResult | S→G | L | current lobby txn | critical | 2048 | D |
| 205 | LobbyResyncRequest | G→S | L | sync/open | control | 2048 | D |
| 206 | LobbyActionStatusRequest | G→S | L | current lobby txn | control | 2048 | D |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| LobbySnapshot | lobbyRevision, phase, consent, publicConfig, twoSeatProjection | revision | complete; unsent coalesce only |
| LobbyObserved | lobbyRevision, consent | revision | no ACK loop |
| ReadyIntent | requestId, desired, consent | request | set not toggle |
| LobbyActionResult | requestId, outcome, lobbyRevision, consent | request | immutable result |
| LobbyResyncRequest | requestId, lastKnownRevision? | request | bounded query |
| LobbyActionStatusRequest | requestId | request | existing result only |

### 4.3. Startup (300–399)

Owner: Session/Run.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 301 | StartPrepare | S→P | T | locked/preparing | control | 8192 | D |
| 302 | StartPrepareAccepted | P→S | T | preparing | control | 2048 | D |
| 303 | StartPrepared | P→S | T | preparing/prepared | control | 2048 | D |
| 304 | StartCommitted | S→P | T | committed | control | 2048 | D |
| 305 | StartObserved | P→S | T | committed/activating | control | 2048 | D |
| 306 | RunActivated | A→P | T | activating/active | control | 2048 | D |
| 307 | StartStatusRequest | P→S | T | current start txn | control | 2048 | D |
| 308 | StartStatus | S→P | T | current start txn | control | 2048 | D |
| 309 | StartCancelRequest | P→S | T | current start txn | control | 2048 | D |
| 310 | StartFailed | P→S | T | preparing/armed | control | 2048 | D |
| 311 | StartAborted | S→P | T | aborting | control | 2048 | D |
| 312 | StartAbortObserved | P→S | T | aborting | control | 2048 | D |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| StartPrepare | frozenConsent, agreementRef, publicConfigRef, proposedSeatMapping?, initialTick=0 | start txn | exact proposal |
| StartPrepareAccepted | agreementRef, preflightReady | start txn | mark once |
| StartPrepared | agreementRef, initialStateRef, initialTick=0, requiredReady=true | start txn | exact evidence |
| StartCommitted | agreementRef, initialStateRef, decision=committed | start txn | immutable receipt |
| StartObserved | agreementRef, initialStateRef | start txn | mark once |
| RunActivated | agreementRef, initialStateRef, initialTick=0 | start txn | arm current view once |
| StartStatusRequest | expectedStage | start txn | bounded query |
| StartStatus | stage / terminalReceipt / unknown | start txn | no new run |
| StartCancelRequest | safeReason | start txn | before commit abort; after close |
| StartFailed | safeReason | start txn | fault once |
| StartAborted | safeReason | start txn | terminal abort |
| StartAbortObserved | releasedEvidence | start txn | mark once |

### 4.4. Time (400–499)

Owner: Clock.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 401 | TimeProbe | P→A | R | active | control | 2048 | R |
| 402 | TimeReply | A→P | R | active | control | 2048 | R |
| 403 | TickMapping | A→P | R | active | control | 2048 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| TimeProbe | probeId, localSendMonotonic | probe | bounded |
| TimeReply | probeId, echoedSend, authorityReceive, authoritySend | probe | no clock authority |
| TickMapping | completedTick, authorityMonotonic, mappingRevision | revision | fresh observation |

### 4.5. Command (500–599)

Owner: Authority.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 501 | DiscreteIntent | P→A | R | active | critical | 8192 | R |
| 502 | ContinuousIntent | P→A | R | active | continuous | 8192 | R |
| 503 | InputNeutralize | P→A | R | active/recovery gate as allowed | critical | 2048 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| DiscreteIntent | commandId, semanticIntent, timingHint? | command | dedup effect |
| ContinuousIntent | inputStreamRef, inputRevision, desiredSemanticInput, timingHint? | stream revision | replace only proven equivalent unsent |
| InputNeutralize | inputStreamRef, inputRevision, neutralizationKind | stream revision | never silently drop required release |

### 4.6. CommandResult (600–699)

Owner: Authority/Player.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 601 | CommandAdmission | A→P | R | active | critical | 2048 | R |
| 602 | CommandResult | A→P | R | active | critical | 8192 | R |
| 603 | CommandStatusRequest | P→A | R | active/recovering | control | 2048 | R |
| 604 | CommandStatus | A→P | R | active/recovering | critical | 8192 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| CommandAdmission | commandId, externalOrGameAdmissionStage, outcome | command | not commit |
| CommandResult | commandId, outcome, committedTick? , scopedResult? | command | terminal semantic receipt |
| CommandStatusRequest | commandId | command | existing outcome only |
| CommandStatus | commandId, stage / terminalOutcome / unknown | command | immutable known facts |

### 4.7. State (700–799)

Owner: Sync.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 701 | InitialState | A→P | T | preparing | state | 8192 | D |
| 702 | FullSnapshot | A→P | R | active/recovering | state | 8192 | R |
| 703 | DeltaSnapshot | A→P | R | active | state | 8192 | R |
| 704 | StateObserved | P→A | T/R | preparing/active/recovering | control | 2048 | R |
| 705 | StateResyncRequest | P→A | R | active/recovering | control | 2048 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| InitialState | initialStateRef, scopedState | state ref | complete tick0; transfer alternative |
| FullSnapshot | stateRef, publicationEpoch, completedTick, scopedState | state ref | complete; transfer alternative |
| DeltaSnapshot | stateRef, baseRef, publicationEpoch, completedTick, scopedDelta | state ref | conditional; no base guessing |
| StateObserved | stateRef, publicationEpoch? , completedTick, appliedEvidence | state ref | applied not received |
| StateResyncRequest | requestId, lastAppliedRef?, safeReason | request | bounded resync |

### 4.8. Event (800–899)

Owner: Authority/Player.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 801 | SemanticEvent | A→P | R | active | critical | 8192 | R |
| 802 | PresentationEvent | A→P | R | active | state | 8192 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| SemanticEvent | eventRef, completedTick, scopedFact | event | mandatory dedup/recover |
| PresentationEvent | eventRef, completedTick, scopedCue | event | optional expiry; not canonical effect |

### 4.9. Transfer (900–999)

Owner: Transfer+purpose owner.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 901 | TransferManifest | X→Y | X | eligible parent phase | control | 2048 | R |
| 902 | TransferAccepted | Y→X | X | manifest eligible | control | 2048 | R |
| 903 | TransferChunk | X→Y | X | accepted transfer | bulk | 4096 | R |
| 904 | TransferCompleted | Y→X | X | complete verified transfer | control | 2048 | R |
| 905 | TransferCancel | X↔Y | X | current transfer | control | 2048 | R |
| 906 | TransferStatusRequest | X↔Y | X | current transfer | control | 2048 | R |
| 907 | TransferStatus | X↔Y | X | current transfer | control | 2048 | R |
| 908 | TransferRejected | Y→X | X | current manifest/transfer | control | 2048 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| TransferManifest | transferId, purpose, parentRef, totalBytes, chunkCount, digest | transfer | reserve before allocation |
| TransferAccepted | transferId, manifestDigest | transfer | permission not completion |
| TransferChunk | transferId, chunkIndex, offset, bytes | transfer/index | exact duplicate or reject conflict |
| TransferCompleted | transferId, manifestDigest, contentDigest | transfer | verified bytes not Game apply |
| TransferCancel | transferId, safeReason | transfer | release once; no remote retraction |
| TransferStatusRequest | transferId | transfer | bounded query |
| TransferStatus | transferId, stage / terminalEvidence / unknown | transfer | no arbitrary missing-range lists |
| TransferRejected | transferId, safeReason | transfer | no partial apply |

### 4.10. Recovery (1000–1099)

Owner: Recovery/Session.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 1001 | ResumeHello | G→A | Q0 | eligible provisional resume | control | 2048 | R |
| 1002 | ResumeChallenge | A→G | Q1 | resume reserved | control | 2048 | R |
| 1003 | ResumeProof | G→A | Q1 | challenged | control | 2048 | R |
| 1004 | ResumePrepared | A→G | Q1 | prepared | control | 2048 | R |
| 1005 | ResumeAccept | G→A | Q1 | prepared | control | 2048 | R |
| 1006 | ResumeCommitted | A→G | Q1 | committed | control | 2048 | R |
| 1007 | ResumeObserved | G→A | Q1 | committed | control | 2048 | R |
| 1008 | RecoveryReady | P→A | R | recovering | control | 2048 | R |
| 1009 | RecoveryActivated | A→P | R | recovering | control | 2048 | R |
| 1010 | RecoveryStatusRequest | G→A | Q1 | current recovery txn | control | 2048 | R |
| 1011 | RecoveryStatus | A→G | Q1 | current recovery txn | control | 2048 | R |
| 1012 | RecoveryRejected | A→G | Q0/Q1 | eligible current recovery | control | 2048 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| ResumeHello | requestId, guestNonce, seat=guest, agreementRef | request | existing seat only |
| ResumeChallenge | guestNonceEcho, hostNonce, agreementRef | recovery txn | exact challenge |
| ResumeProof | nonceEchoes, currentResumeProof | recovery txn | proof only over verified route |
| ResumePrepared | proposedGeneration, pendingNextProof | recovery txn | pending proof not valid |
| ResumeAccept | proposedGeneration | recovery txn | commit once |
| ResumeCommitted | committedGeneration, agreementRef | recovery txn | no secret receipt |
| ResumeObserved | committedGeneration | recovery txn | mark once |
| RecoveryReady | recoveryTxnId, appliedStateRef, readinessEvidence | recovery txn | no gameplay yet |
| RecoveryActivated | recoveryTxnId, appliedStateRef, publicationEpoch | recovery txn | gate policy 7.42 |
| RecoveryStatusRequest | expectedStage | recovery txn | bounded query |
| RecoveryStatus | stage / terminalReceipt / unknown | recovery txn | no secret |
| RecoveryRejected | safeReason | request/recovery txn | no resurrection |

### 4.11. Lifecycle (1100–1199)

Owner: Session/Run.

| ID | Type | Direction | Context | Phase | Class | Max B | Status |
| ---: | --- | --- | --- | --- | --- | ---: | --- |
| 1101 | SessionClosing | S/A→P | L/T/R | current closing context | control | 2048 | D |
| 1102 | LeaveRequest | P→S/A | L/T/R | current admitted context | control | 2048 | R |
| 1103 | RunInterrupted | A→P | R | active/interrupted | control | 2048 | R |
| 1104 | RunEnded | A→P | R | active/ending | critical | 8192 | R |
| 1105 | ProtocolRejected | S/A/P→eligible counterpart | L/T/R | recognized current contract | control | 2048 | R |

| Type | Logical payload fields / alternatives | Correlation | Duplicate / effect policy |
| --- | --- | --- | --- |
| SessionClosing | safeReason, finalOutcomeRef? | context | best effort; no invented result |
| LeaveRequest | requestId, safeReason | request | owner decides actual closure |
| RunInterrupted | interruptRef, safeReason, completedTick? | interrupt | actual status not winner |
| RunEnded | endRef, terminationKind, scopedCommittedOutcome? | end ref | domain outcome only if actual |
| ProtocolRejected | rejectedRef, safeReason | correlation | no error reply loop |

Field lists are candidate semantic contracts, not actual runtime schemas. ? denotes optional only if the specific final discriminant permits it. Alternatives such as stage/terminalReceipt/unknown must be discriminated, not multiple optional fields. Nested semantic fields (publicConfig, scopedState, semanticIntent, scopedFact, scopedResult, bytes, readinessEvidence) must be defined by owning feature section and closed schemas; no generic unknown/any escape hatch. R contracts reserve IDs but do not grant capabilities. Existing D payloads also require actual schema, exact allowable states, rate/expiry and handler policy. No actual code generated. InitialState and SessionClosing appear exactly once. No new guest admission after consumed invite. Recovery proof candidate follows 7.15 and may be superseded in 7.42/45.

## 5. Contract-specific invariants and dependencies

- AdmissionPrepared pending proof becomes valid only at atomic membership commit; AdmissionCommitted/Status no proof. JoinHello and Challenge compatibility full descriptor candidate <=1024 bytes, full encoded unit <=2048; exact max valid label/envelope/descriptor tested 7.21.
- AdmissionObserved precedes normal lobby snapshot; LobbyObserved current consent precedes eligible guest Ready. ConfigEdit, StartRequest, approval/copy, creator pre-run Ready are local intents, no remote creator command ID. LobbyActionResult is distinct from snapshot and SDK completion.
- StartPrepare and current mapping before initial state; InitialState complete validated scope and actual resources before StartPrepared; both Prepared before StartCommitted; both Observed before activation offers; authority no step until both offers accepted per 7.18. One local RunActivated receipt may precede host gate, not evidence of P11. Before commit abort only under bilateral release policy; after commit no lobby rollback.
- State refs scoped to recipient/current run/epoch; FullSnapshot means full available DTO, DeltaSnapshot disabled until 7.32 evidence/design; if large, use exact parent transfer instead of oversize message. StateObserved proves applied state only, not generic transport ACK or remote honesty. No hidden native checkpoint, allocator, continuation revision, private event ordinal.
- Transfer purpose candidates initialState(T,A→P), fullState(R,A→P), recoveryState(R,A→P), Blueprint semantic transfer only if later authorized domain contract (7.24/35); no arbitrary peer upload. Parent scope and exact purpose allowlist before reservation. TransferAccepted before chunks; TransferCompleted verified bytes only; semantic apply separate. TransferStatus bounded, no arbitrary remote missing-range allocation. R entries not usable until finalized.
- Recovery Q0/Q1 same original live credential and dedicated proof, not old invite alone; only eligible original surviving authority. Proposed proof/generation not active until atomic commit; exact rotation and same transaction status 7.42. Current scoped refresh and agreement before gameplay. No replacement guest or host migration.
- Lifecycle messages reflect actual owner evidence; closing best effort, no invented victory. ProtocolRejected only recognized eligible counterpart, no reply to error or stale unknown input. Bound negative replies.
- Time and command/result payloads are reserved candidates, not final 7.25–29 schedules. No arbitrary remote timestamp authority or gameplay state mutation from packet.
- Sequence assigned at dispatch after causal eligibility; exact ordering, retry/expiry and dedup ledger 7.22–23. Class not sender input. Preserve 7.12 shared budgets, one actual SDK send per endpoint, no accepted recall, no delivery guarantee after disconnect.

## 6. Registry ownership and implementation gates

Match owns explicit contracts, codec, validation, routing and handler injection. Core byte transport neutral; Game only approved semantic public DTO/API, no protocol types. App only narrow intent/read projections; no raw message dispatch. Solo direct Game, no registry initialization. Candidate internal responsibilities match/protocol/contracts, registry, validation, codec, routing, scheduling and transfers, feature handlers in existing owners. No new root area/import edge, actual files and DAG 7.50.

Final entry must include schema version, exact runtime context/payload schema, direction/role, subphase predicate, cap, class, replacement/expiry and rate, causal prerequisites, sequence/correlation scope, retry/receipt/duplicate policy, owner handler and effect/result, privacy projection and test trace. Compatibility digest from explicit reviewed enabled registry policy (7.16), not TS reflection or reserved names treated as supported. 7.21 serialization/runtime validation, 7.22 routing/sequence, 7.23 reliability/dedup, 7.24 queues/transfers; feature sections 7.25–44 refine reserved candidates with explicit supersession. 7.49 final canonical registry. No default dispatch of incomplete contracts.

## 7. Static verification

71 unique numeric IDs and names, 11 nonoverlapping family ranges, 38 previously named candidates carried forward, 31 detailed design candidates and 40 reserved. Checked ID/name uniqueness, prior-name coverage and cap <=8192 bytes, restricted B/Q caps <=2048. This does not validate encoded size, payload schema, allowed state behavior, actual transport or security. Required tests: unknown/reserved IDs, all context/direction/subphase permutations, max bytes incl envelope, canonical values, forged origin, stale generation, duplicate commit/status, activation partial acceptance, scope and transfer purpose, unknown outcome, no Solo codec. No runtime tests executed.

## 8. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-MSGR01 | Duplicate or recycled type ID | Critical | 7.49 | unique registry and version audit |
| NET-MSGR02 | Unknown or reserved ID dispatched | Critical | 7.21/51 | deny unknown/disabled |
| NET-MSGR03 | Family range treated as authorization | Critical | 7.22/45 | exact entry checks |
| NET-MSGR04 | Universal optional envelope bypasses context | Critical | 7.21/22 | discriminated contexts |
| NET-MSGR05 | Local EndpointRef or role accepted from peer | Critical | 7.22/45 | observed origin |
| NET-MSGR06 | Bootstrap uses unknown codec | Critical | 7.21 | bounded discriminator |
| NET-MSGR07 | Preadmission secrets leaked by status or logs | Critical | 7.45/46 | field-specific redaction |
| NET-MSGR08 | Proposed generation activates binding before commit | Critical | 7.42/51 | transaction gate |
| NET-MSGR09 | Creator-only local actions remotely callable | Critical | 7.22/45 | no remote registry entry |
| NET-MSGR10 | Ready toggle replays or stale consent accepted | Critical | 7.23/51 | desired state and revision |
| NET-MSGR11 | InitialState accepted as full checkpoint | Critical | 7.31/45 | scoped DTO validation |
| NET-MSGR12 | StartActivated receipt treated as authoritative first tick | Critical | 7.18/51 | partial activation case |
| NET-MSGR13 | Wrong state ref confirms initial preparation | Critical | 7.31/51 | exact evidence |
| NET-MSGR14 | Time probe mutates Game time | Critical | 7.25/26 | clock separation |
| NET-MSGR15 | Command includes claimed participant or canonical effect | Critical | 7.27/45 | semantic mapping |
| NET-MSGR16 | Neutralization dropped as ordinary replaceable input | Critical | 7.29 | release policy |
| NET-MSGR17 | Admission receipt implies P11 result | Critical | 7.23/29 | evidence discriminant |
| NET-MSGR18 | Delta enabled before baseline design | Critical | 7.32/49 | conditional disabled |
| NET-MSGR19 | State/event metadata leaks hidden facts | Critical | 7.35/45 | scope audit |
| NET-MSGR20 | Transfer arbitrary purpose or direction accepted | Critical | 7.24/45 | purpose registry |
| NET-MSGR21 | Transfer completion conflated with apply | Critical | 7.24/36 | separate evidence |
| NET-MSGR22 | Chunk encoded overhead exceeds cap | Critical | 7.21/24 | max size fixtures |
| NET-MSGR23 | Recovery receipt allows stale secret fallback | Critical | 7.42/45 | rotation gate |
| NET-MSGR24 | Closure fabricates match result | Critical | 7.43 | actual domain result |
| NET-MSGR25 | Error replies amplify invalid input | Critical | 7.46 | bounded reply policy |
| NET-MSGR26 | Registry drift from compatibility manifest | Critical | 7.49 | semantic digest trace |
| NET-MSGR27 | Draft payload fields mistaken for final runtime schema | High | 7.21/49 | explicit unresolved markers |
| NET-MSGR28 | Provisional numeric IDs treated as installed wire format | High | 7.49/52 | design status |
| NET-MSGR29 | Static checks described as runtime evidence | High | 7.51/52 | separate test proof |

All open. Prior registers retained. No actual release/profile approval, runtime or native resource/ordering/HOL proof.

## 9. Handoff

22 decisions, 29 risk records (26 Critical, 3 High). Selected numeric ID bands, type-discriminated context/payload, 71 initial contracts and explicit reserved status, inherited admission/lobby/start and scoped result/transfer constraints. Exact wire encoding, runtime schema, sequence, retry and feature payloads open. No source, dependency, prototype, provider activation, deployment, Blind writes or stage8. Next 7.21 — Serialization & Runtime Validation.
