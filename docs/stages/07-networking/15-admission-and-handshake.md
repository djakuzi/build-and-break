# Rivet Paradox — Admission & Handshake

## 7.15 — Admission & Handshake

**Date:** 2026-12-07.  
**Status:** application admission transaction and handshake design; compatibility, exact wire schemas, recovery and practical gates open.  
**Baseline:** djakuzi/build-and-break main 15a3b7903b23e6c59f1539d605e7d09ddcce9f48.  
**Plan:** [Networking plan](00-networking-plan.md); [Trust](04-trust-model-and-network-topology.md); [Trystero](08-trystero-integration.md); [Lifecycle](11-connection-lifecycle.md); [Delivery](12-transport-delivery-and-backpressure.md); [Identity](13-network-identity.md); [Invitation](14-room-and-invitation-architecture.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Re-read RP 7.8/11/12/13/14, networking plan and [6.33 Match and Session](../06-architecture/33-match-and-session-architecture.md). Preserve accepted roster, readiness revision, separate Game preparation, one current Match and no UI-only success. Prior [4.4 Session UX](../04-ui-ux/04-session-and-lobby.md) code/link/private two-player requirement and [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) target architecture. Blind does not specify a reusable complete RP admission handshake; no runtime claim.

Pinned Trystero 0.27.0 [handshake.ts142–178](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/handshake.ts#L142-L178): DTLS fingerprint mismatch rejection, peer/user public-key ID checks and dual transcript signature verification. [room.ts1131–1155](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/room.ts#L1131-L1155): active distinct user set including local and optionally reserved admissions; not native connection count. Prior 7.8 source findings on public action/roles/identity and 7.11 lifecycle apply. This is focused source confirmation, not exhaustive cryptographic/security audit. RP application handshake is new design, not SDK API or replacement for DTLS. No runtime tests, source, installs, external services or approved production discovery/ICE profile.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-ADM01 | Admission boundary | Separate SDK handshake, RP membership, readiness and Game |
| NET-ADM02 | Technical origin | Bind to current observed endpoint and expected creator |
| NET-ADM03 | Pre-admission isolation | Minimal phase-specific control allowlist |
| NET-ADM04 | Initial request | Versioned hello and bounded compatibility evidence |
| NET-ADM05 | Reservation | One provisional guest, no committed membership yet |
| NET-ADM06 | Challenge and transaction identity | Fresh host transaction ID and nonce, exact context |
| NET-ADM07 | Creator approval | Explicit per-candidate confirmation after checks |
| NET-ADM08 | Prepare phase | Propose membership and provision resume credential before commit |
| NET-ADM09 | Atomic commit | One owner transaction binds seat and consumes invite |
| NET-ADM10 | Commit confirmation | Separate committed membership from peer-observed receipt |
| NET-ADM11 | Idempotency | Exact transaction replay, immutable replies, no new side effects |
| NET-ADM12 | Lost messages and uncertain result | Bounded same-transaction retry/status, no blind new admission |
| NET-ADM13 | Timing policy | Finite stage and total budgets, independent from technical connect |
| NET-ADM14 | Rejection and cancellation | Terminal typed evidence, safe reason categories |
| NET-ADM15 | Duplicate and third peer | Reject by seat and endpoint, not UID count |
| NET-ADM16 | Rate and resource policy | Bound provisional work and replies |
| NET-ADM17 | Compatibility interface | Small trusted compatibility contract before commit |
| NET-ADM18 | Resume branch | Separate restricted handshake after established membership |
| NET-ADM19 | Resume rotation | Prepare new proof, then atomic rebind and commit |
| NET-ADM20 | Local creator admission | Trusted composition, equivalent semantic session permissions |
| NET-ADM21 | Post-admission boundary | Roster, readiness, start and domain admission remain distinct |
| NET-ADM22 | Ownership and diagnostics | Session transaction owner, neutral Core and safe App projection |
| NET-ADM23 | Verification and handoff | Static state/transaction design, actual gates open |

## 3. Decisions

### 7.15.1. Admission boundary (NET-ADM01)

**Принято:** Use verified Core endpoint as prerequisite only. SDK onPeerJoin, password knowledge, room root, matching protocol version or invitation syntax do not admit a player. Host Match Session alone commits membership; guest projects verified outcome, never edits canonical roster. Game does not receive handshake, room, credentials or network roles. No Game creation/start as side effect of admission.

Основания: NET-TRY07/09; NET-ID11/14; NET-INV12/16; 6.33.

### 7.15.2. Technical origin (NET-ADM02)

**Принято:** Guest verifies actual SDK credential equals expected creator UserId in invite and current group/effective room. Host verifies activated technical peer, not self, current room and current endpoint incarnation; exact origin from Core, no claimed user/seat/participant/local role accepted. Local host capability from composition is separately bound to creator seat; no fake SDK handshake or remote local-origin privilege. Reject unexpected direction before mutation.

Основания: NET-ID02/04/12/14; NET-TRY05/07; NET-LIFE06.

### 7.15.3. Pre-admission isolation (NET-ADM03)

**Принято:** Only bounded binary handshake/status/reject/cancel units allowed on provisional route. Technical gate checks current eligible endpoint and <=2KiB encoded unit, no SDK metadata or bulk; Match bounded decode and registry phase/direction check. No lobby roster/settings/ready, Game commands/state/results, transfer or arbitrary RPC. Prepare may carry only candidate's own proposed seat/context and provisional resume credential after creator approval, not other private data. No arbitrary message priority claims. Full allowlist in §5, final registry 7.19–24.

Основания: NET-DEL03/11/19; NET-TRUST12/15/16; NET-INV16.

### 7.15.4. Initial request (NET-ADM04)

**Принято:** Guest sends Hello with admission kind initial, SessionId, discovery profile and handshake version, independent 128-bit request ID and guest nonce, validated display label, compact compatibility descriptor candidate. No password, full catalog, state, claimed authority or RunId before run exists. Host checks current invitation active, seat eligibility and compatibility using local trusted release data, exact compatibility policy 7.16. Unknown/incompatible fail before user prompt or reservation commit; no peer-proposed downgrade. No assumption final descriptor fits cap until encoded size validation.

Основания: NET-INV05/07/12; NET-ID06/18; NET-DEL11; 7.16.

### 7.15.5. Reservation (NET-ADM05)

**Принято:** Host serializes candidate reservation under current session/owner: active invite, empty seat, observed credential/endpoint, request ID, deadline. Reserve only one candidate; no two prompts or parallel negotiations. Reservation and invitation Reserved transition atomic. Reject competitors regardless of same/different uid. Candidate cannot affect settings/readiness/gameplay. Before commit denial/cancel/expiry releases reservation only if invite remains valid; no fresh invite on mere discovery. Bound native resources separately.

Основания: NET-INV12/13/20; NET-ID07/11/15; NET-LIFE14.

### 7.15.6. Challenge and transaction identity (NET-ADM06)

**Принято:** Host creates independent 128-bit AdmissionTxnId and host nonce using secure randomness after valid Hello, binds to SessionId, observed endpoint/user, request ID and guest nonce. Challenge echoes request/guest nonce and includes txn/host nonce and compatible handshake descriptor; guest checks expected creator and local request then returns exact challenge response. Echo provides correlation/liveness within already authenticated path, not cryptographic proof of human identity or replacement for SDK auth. No custom signature scheme or secret in nonce. Replayed/unknown txn or wrong endpoint rejected; no arbitrary transaction allocation by repeated messages.

Основания: NET-ID06/14; NET-TRUST19; NET-INV16; NET-TRY07.

### 7.15.7. Creator approval (NET-ADM07)

**Принято:** Only after validated challenge response and compatibility show bounded creator prompt with untrusted display label rendered safely; label does not prove person. Approval action carries current local candidate transaction reference, rechecks reservation/context/deadline, cannot approve stale/new candidate accidentally. Deny/timeout/cancel ends reservation, no guest membership. No auto accept, no pre-approved identity list, no Game side/budget privilege. App sends intent to Match; cannot mutate roster. User has delegated design decisions; this is an in-game UX approval, not request for project approval.

Основания: NET-INV12; NET-ID18; 4.4 Session & Lobby; NET-REQ09.

### 7.15.8. Prepare phase (NET-ADM08)

**Принято:** After approval send AdmissionPrepared with same txn, proposed guest seat and next connection generation, independent 256-bit provisional resume secret (memory-only), bounded agreed compatibility context. No run/participant ID before Game preparation. Guest validates proposal and stores pending proof under txn then sends AdmissionAccept echoing txn and proposal generation. Accept confirms receipt of exact proposal in current authenticated context, not admission or cryptographic proof beyond channel. Do not send proof back in initial Accept. Provisional secret unusable for recovery until host commit. On abort revoke pending proof and clear guest refs. Exact codec 7.20/21.

Основания: NET-ID06/16/17; NET-INV12/17; NET-DEL02.

### 7.15.9. Atomic commit (NET-ADM09)

**Принято:** On valid Accept recheck observed endpoint, current reservation, compatibility, creator approval, live invitation deadline and empty seat. In one synchronous owner-serialized transition publish canonical guest binding/generation, mark invite consumed, activate prepared resume credential, bump roster revision once and invalidate readiness; retain immutable terminal admission receipt in bounded transaction ledger. No await/callback inside mutation; prepare allocations before commit, failure before commit leaves no membership, unexpected partial mutation owner fault closes session rather than repair by replay. No Game mutation or P11 claim. Send AdmissionCommitted only after local commit; send failure cannot undo consumption.

Основания: NET-ID07/11/17; NET-INV12/13/15; NET-REQ09/12; 6.33.

### 7.15.10. Commit confirmation (NET-ADM10)

**Принято:** Guest validates AdmissionCommitted against exact prepared txn/generation and creator endpoint, marks own membership known and sends AdmissionObserved. Host tracks peerObserved separately from canonical commit. Until observed, no ordinary roster/settings/ready/gameplay or start permission on that route; only exact admission recovery control. After observed, host sends bounded Lobby baseline under normal 7.17 policy; guest becomes lobby-ready only on valid baseline. Duplicate Observed no revision change; missing final baseline handled by later lobby resync, not second admission. No claim distributed atomic knowledge or infinite ACK-of-ACK.

Основания: NET-REQ09/12; NET-DEL02/04; NET-ID11; 6.33.

### 7.15.11. Idempotency (NET-ADM11)

**Принято:** Duplicate Hello same current request/context returns existing stage reply, no new nonce, reservation or prompt; duplicate Response/Accept/Observed with identical canonical fields returns current stage/terminal evidence or no-op as specified. Same txn/message kind with conflicting fields is protocol violation; no overwrite. Retain one active transaction and bounded recent terminal receipts (candidate 8 precommit terminal records, one committed receipt until session end), minimal fields only, no unbounded attacker IDs. Terminal committed receipt immutable, secret not included; prepared replay with secret only exact eligible same endpoint and stage, never after revocation. Old group/endpoint/txn cannot replay; expiry evicts precommit tombstones only when fresh challenge/context prevents resurrection. Wire correlation/dedup final 7.22–23.

Основания: NET-TRUST19; NET-PR15; NET-ID13/14; NET-DEL04.

### 7.15.12. Lost messages and uncertain result (NET-ADM12)

**Принято:** Allow same canonical stage message or AdmissionStatusRequest for existing txn over same current endpoint, candidate <=2 retransmissions per stage at 1s/2s intervals inside absolute deadline, not competing new transaction. Before commit owner may abort safely; after commit local send timeout/leave cannot make invite active again. Guest timeout after Accept may mean committed or not: report admission outcome unknown, query exact txn while path current. Host returns immutable committed receipt or known reject/current stage; unknown not rejection. If confirmation cannot complete within bounded postcommit window or path lost before lobby entry, close consumed temporary session explicitly and revoke credentials, no seat replacement/reopen. This baseline sacrifices recovery of unfinished initial join; 7.42 only eligible established membership recovery, not bypass of ambiguous first admission.

Основания: NET-INV12/15; NET-DEL02/20; NET-LIFE12/15; NET-ID17.

### 7.15.13. Timing policy (NET-ADM13)

**Принято:** Retain 7.11 group/guest technical acquisition deadlines and invitation30min. Candidate application initial handshake absolute45s per owner from activated eligible peer (guest own local start); initial Hello/challenge/compatibility phase <=15s, creator approval <=20s, prepare/Accept <=5s, postcommit observation <=5s, each bounded by remaining total; no stage resets on retries. Host must commit before invite expiry, postcommit observation not invalidated by expiry but bounded by own deadline. Independent monotonic clocks, no remote timestamps as authority. Timeout before commit releases eligible reservation, after commit explicit uncertainty/close. Browser suspension recheck before mutation. Values candidates and may need usability/performance revision 7.17/47.

Основания: NET-LIFE08/09; NET-INV13; NET-DEL14.

### 7.15.14. Rejection and cancellation (NET-ADM14)

**Принято:** Bounded AdmissionRejected/Cancel with exact request/txn context when known. Host handles precommit cancel as abort and valid release; after commit cancel means explicit departure/close, not rollback or reactivation. Guest local cancel invalidates acquisition and clears transient proof, not guarantee remote received cancel. Send best effort with bounded safe reason, no private roster, raw IDs/secret or untrusted message text. No specific expiry/full/denial claim without authenticated host evidence; generic timeout unknown. Close logical lease; native cleanup capability separate. Stale/unknown/oversized messages may drop/fault without reply to avoid amplification.

Основания: NET-INV19/21; NET-LIFE10/17/20; NET-ID07.

### 7.15.15. Duplicate and third peer (NET-ADM15)

**Принято:** Existing active or reserved guest excludes another initial candidate even same credential; same person not detectable. No automatic kick old valid endpoint or latest-tab-wins. Distinct unauthorized uid may use root user-wide ban only explicit policy, no blanket ban on ordinary denial/timeout; same uid duplicate cannot safely kick one tab. Logical reject then supported cleanup; if actual native resources not bounded/releasable fail group per NET-LIFE14, acknowledge potential legitimate interruption. SDK maxUsers2 is advisory distinct-user limit, no pre-activation PC cap. 7.46/47 hard suitability gate.

Основания: NET-ID15; NET-TRY09/10; NET-LIFE14; NET-TRUST20.

### 7.15.16. Rate and resource policy (NET-ADM16)

**Принято:** Candidate per provisional route 4 handshake units/s refill, burst8 units, total24 inbound units per transaction including retries, <=2KiB each; one active candidate lease and one deferred approval prompt, bounded parsing/drain and absolute deadlines. Count before expensive decode where feasible, no unlimited negative replies or new transaction allocation; only exact existing txn retries under bound. Host app-wide candidate attempt budget candidate 4 new reservations/60s rolling window, reject/defer without bypassing provider cooldown, 7.46 refines abuse/UX. No claim these bounds stop native SDK allocation before activation. Critical control class with reserved aggregate budget from 7.12, never bypass cap.

Основания: NET-DEL06/11/13/19; NET-INV20; NET-LIFE13/14.

### 7.15.17. Compatibility interface (NET-ADM17)

**Принято:** Host and guest compare locally produced descriptor and agreed protocol/config capability, not accept remote assertion compatible:true. 7.16 specifies protocol version, build/game content/catalog/config compatibility, canonical fingerprints and mismatch reasons; before then no exact hash algorithm or final bytes claimed. Only supported handshake version and known profile; no negotiation of weaker schema/security. Bind agreed descriptor to transaction and later readiness/start context, changes require new validated agreement rather than silently updating membership context.

Основания: NET-REQ10; NET-INV07; NET-ID10; 6.33.

### 7.15.18. Resume branch (NET-ADM18)

**Принято:** Initial invitation consumed cannot be used for new guest admission. Candidate resume request references existing SessionId/RunId/seat, same verified guest UserId, current expected authority and independent resume proof, old binding ineligible under policy, surviving Full Game. No run recovery for ambiguous initial join. Host challenge fresh and bound to observed endpoint/txn, guest proves possession of current 32-byte secret over verified encrypted channel with context; candidate simplest proof is exact secret presentation in restricted response, not password nor public nonce echo. Compare fixed-size canonical decoded values without early-exit by value where feasible, do not claim constant-time JS. No secret in logs, signaling, status, roster or Game. 7.42 finalizes eligible windows, challenge method and authoritative refresh, 7.45 security review; no reload/cross-device or host migration.

Основания: NET-ID16/17; NET-INV17; NET-AUTH20; NET-LIFE12.

### 7.15.19. Resume rotation (NET-ADM19)

**Принято:** Design constraint for 7.42: send provisional next secret only after valid current proof and recovery eligibility; guest retains old/current and pending next under exact txn and acknowledges preparation. Commit fences old route, increments generation once, activates next proof and retires old proof; preserve outcome/dedup history. Exact txn committed receipt excludes secret. If precommit abort, next proof invalid and old remains current within eligible recovery window. If commit receipt lost, guest has next proof; status on same authorized context or bounded recovery with current valid proof under 7.42, never accept retired secret for fresh rebind. No two valid proof generations, no unlimited fallback; if evidence ambiguous or deadline exhausted fail explicitly. Gameplay blocked until scoped full refresh and recovery agreement. No implementation here.

Основания: NET-ID16/17; NET-DEL20; NET-AUTH19/20; NET-PR15.

### 7.15.20. Local creator admission (NET-ADM20)

**Принято:** Creator membership initialized by owner after verified technical group and local capability, not through remote invitation. Bind actual Local Transport endpoint when composed, same encoded protocol and role validation for applicable lobby/run messages. Creator cannot use host UI to mutate Full Game directly. Local creator does not need remote cryptographic challenge to itself; technical access distinction is not gameplay privilege. Solo bypasses all admission/network initialization. Exact host runtime/local pairing timing 7.18/48.

Основания: NET-ID12; NET-EXEC05/07/11; NET-AUTH07/09; NET-INV02.

### 7.15.21. Post-admission boundary (NET-ADM21)

**Принято:** After verified membership and observation send recipient-authorized lobby projection from Host Session, not SDK roster. Config/roster revision and ready agreement later 7.17, start and RunId/AuthorityId mapping 7.18, Game commands only in eligible active context 7.27. Guest cannot claim ParticipantId or start authority in handshake. Admission consumes invite but not Game budget/resources; host gameplay permissions remain Game rules. No hidden game state or full checkpoint in any handshake.

Основания: NET-ID08/10/14; NET-INV12; NET-REQ09/11; NET-AUTH16.

### 7.15.22. Ownership and diagnostics (NET-ADM22)

**Принято:** Core manages verified evidence, bytes, caps and technical lifecycle; Match Session owns reservation, challenge, approval, terminal ledger, membership and secret custody; Protocol owns validation/dispatch; App safe prompt/status only, Game unaware. Never log raw invite/password/resume proof/nonces/full raw message/SDK identity/address. Track scoped local correlation alias, phase durations, reject category and bounded counts, unknown vs zero. No new root package/import edge, candidate match/session/admission and protocol handlers, final paths 7.50. Cleanup invalidates transaction/owner before releasing resources per 7.11.

Основания: NET-ID19/20; NET-LIFE18/19/23; NET-TR01/16/22.

### 7.15.23. Verification and handoff (NET-ADM23)

**Принято:** Design selected, not working implementation or complete security proof. Validate phase/direction matrix, simultaneous joins, duplicate and conflicting requests, expiry/cancel before and after commit, lost Accept/Committed/Observed, expected creator spoof, stale context, resource gates, resume rotation uncertainty and no Game leakage. Local/fault tests separate actual SDK/browser/physical evidence; no approved provider or runtime tests. Next 7.16 Compatibility Architecture; 7.17 lobby; 7.18 start; 7.19–24 exact wire and queue; 7.42 recovery and 7.45/46 security. No code, installs, prototypes, provider activation, Blind writes or stage8.

Основания: NET-REQ24; NET-ID21; NET-INV22; NET-TRY23.

## 4. Technical and application boundary

```mermaid
flowchart TD
 T[Core verified endpoint evidence] --> V[Bounded bytes and context]
 V --> P[Match protocol phase and schema]
 P --> S[Host Session admission owner]
 S --> B[Canonical seat binding and roster]
 B --> L[Authorized lobby projection]
 L --> R[Later readiness and start]
 R --> G[Game semantic roster and commands]
```

Not an import graph. SDK identity proves possession of negotiated technical keys, not person, authority honesty or admission. Host/creator and guest browser have independent local endpoint refs; do not put local EndpointRef in wire equality. Guest expects actual creator credential from invite; host binds observed current credential. No user/peer supplied role or ID grant. Core does not know application phase semantics except neutral technical limits/permits passed by Match. Match owns actual protocol allowlist. Local creator capability explicit; Solo no network acquisition.

## 5. Candidate handshake message inventory

Names below are semantic candidates, not final enum values, wire IDs or Zod schemas. All initial admission units P0 control, <=2KiB encoded pre-observation, exact sizes including envelope to verify 7.20/21. No SDK metadata or bulk. RequestId and nonces 128-bit canonical random IDs per NET-ID06; SessionId and known profile required where appropriate. No run ID/participant ID before actual run exists. Direction checked using observed origin, not claimed field.

| Message | Direction | Allowed owner stage | Minimal semantic fields / effect |
| --- | --- | --- | --- |
| JoinHello | guest→host | provisional | initial kind, handshake version, session/profile, requestId, guestNonce, label, compact compatibility descriptor |
| JoinChallenge | host→guest | reserved | requestId, txnId, guestNonce echo, hostNonce, bounded compatibility context |
| JoinResponse | guest→host | challenged | txnId, requestId, nonce echoes, exact agreed descriptor confirmation |
| AdmissionPrepared | host→guest | prepared | txnId, proposed guest seat/generation, agreed descriptor, provisional resume secret |
| AdmissionAccept | guest→host | prepared | txnId and exact proposal generation confirmation |
| AdmissionCommitted | host→guest | committed | immutable receipt: txnId, session, seat, generation, rosterRevision, agreement reference; no secret |
| AdmissionObserved | guest→host | committed/observed | txnId and matching committed receipt context |
| AdmissionStatusRequest | guest→host | existing current txn | requestId/txnId and expected stage, no new reservation |
| AdmissionStatus | host→guest | existing current txn | bounded current stage or immutable terminal evidence; prepared secret only exact eligible stage replay, not status |
| AdmissionRejected | host→guest | before commit | bounded reason and known request/txn reference |
| AdmissionCancel | guest→host | current attempt | exact current context; before commit abort, after commit departure/close |
| ResumeHello / ResumeChallenge / ResumeProof | respective guest/host/guest | eligible established recovery only | existing run/seat, new transaction/challenge, same credential and dedicated proof |
| ResumePrepared / ResumeAccept / ResumeCommitted / ResumeObserved | respective host/guest/host/guest | eligible recovery transaction | pending proof, generation and committed receipt, scoped refresh gate; detailed 7.42 |

Status must not create unknown transactions, leak roster or secret or claim known rejection from unknown. Before initial observation only these control categories in matching phase, no normal lobby ready/settings or world state. After committed+observed ordinary lobby baseline permitted. Post-commit failure is not precommit AdmissionRejected; use session closure/status. No separate application password echo: Trystero password used only for technical negotiation. ResumeProof uses dedicated secret, not invite, and is strictly restricted. 7.19–24 freeze names, direction, exact schema, sequence, routing, correlation and retry.

## 6. Initial admission sequence

```mermaid
sequenceDiagram
 participant G as Guest Match
 participant H as Host Session
 participant A as Creator App
 G->>H: JoinHello (current verified route)
 H->>H: validate and reserve exactly one guest candidate
 H-->>G: JoinChallenge
 G->>G: validate expected creator and challenge context
 G->>H: JoinResponse
 H->>H: verify context and compatibility
 H-->>A: bounded candidate prompt
 A->>H: approve exact current transaction
 H->>H: prepare generation and pending resume proof
 H-->>G: AdmissionPrepared
 G->>G: retain pending proof and validate proposal
 G->>H: AdmissionAccept
 H->>H: atomic seat binding + consume invite + revision
 H-->>G: AdmissionCommitted
 G->>G: verify exact receipt, membership known
 G->>H: AdmissionObserved
 H->>H: mark observation, enable lobby baseline
 H-->>G: authorized lobby baseline (7.17)
```

Approval, preparation and receipt are separate facts. Challenge echo binds exchange correlation within already authenticated SDK channel, not independent proof of human or cryptographic signature. No Game creation, world transfer or command before start. Host current state checked at every step and queued dispatch. Guest local membership observation not canonical write; no start until host has observed confirmation and 7.17/18 readiness gates. No claim both sides know that both know; no infinite ACK-of-ACK. Missing lobby baseline is lobby sync failure, not new seat admission.

## 7. Host state machine and atomic transition

```mermaid
stateDiagram-v2
 [*] --> provisional
 provisional --> reserved
 provisional --> rejected
 reserved --> challenged
 reserved --> rejected
 challenged --> awaitingApproval
 challenged --> rejected
 awaitingApproval --> prepared
 awaitingApproval --> rejected
 prepared --> committed
 prepared --> rejected
 committed --> observed
 committed --> closed
 observed --> closed
 rejected --> [*]
 closed --> [*]
```

Static graph check: 9 reachable states, 13 permitted edges; committed cannot go to rejected/reserved, terminal rejected/closed have no outgoing edge. This is design graph validation, not implementation/test of concurrency. Initial attempt only, recovery separate. On rejected before commit release seat reservation if still current/valid, invitation returns Active or terminal expiry/revoke; transaction itself never reopens. On committed/observed, closure never returns invitation Active.

| Host fact | Before commit | At commit | After observation |
| --- | --- | --- | --- |
| guest seat | reserved, not member | one canonical binding | same binding |
| invite | reserved | consumed permanently | consumed |
| proof | provisional, not valid for recovery | current for admitted seat | retained live only |
| rosterRevision | unchanged for membership | increments exactly once | no increment for duplicate receipt |
| readiness | no guest readiness | reset required readiness | eligible later 7.17 |
| Game | no admission mutation | no Game mutation | only later prepared semantic roster |
| message permissions | restricted handshake | committed unobserved, restricted | authorized lobby messages |

Commit preconditions: current group/operation and observed endpoint; matching verified credential and txn; reserved invitation and unoccupied seat; valid creator approval; matching compatible proposal and Accept; host monotonic deadline not expired. Prepare all bounded resources before synchronous owner mutation, no await or callback inside critical transition. Publish immutable canonical receipt only after membership, invite, generation, proof and roster revision committed together. Unexpected partial mutation is owner fault, close rather than duplicate application. No P11 or Game command commit here.

Conceptual contracts, not actual source:
```ts
type tAdmissionState =
  | 'provisional' | 'reserved' | 'challenged' | 'awaitingApproval'
  | 'prepared' | 'committed' | 'observed' | 'rejected' | 'closed';
interface iAdmissionReceipt {
  readonly sessionId: tSessionId;
  readonly transactionId: tAdmissionTxnId;
  readonly seatId: 'guest';
  readonly connectionGeneration: number;
  readonly rosterRevision: number;
  readonly agreementRef: tCompatibilityAgreementRef;
}
```
Private record additionally binds current endpoint/credential, nonce/request, deadline, proposal, approval, pending/current proof state. No proof in public receipt or App projection. TypeScript branding not runtime authentication. Exact types 7.16/20/21/49.

## 8. Duplicate, cancellation and uncertainty

| Event | Before commit | After commit |
| --- | --- | --- |
| identical Hello/Response retry | same txn/challenge/stage, no new reservation/prompt | status/immutable receipt, no new admission |
| identical Accept retry | commit at most once if still valid | replay immutable receipt |
| identical Observed | only valid after commit | mark once or no-op |
| conflicting same transaction fields | reject/fault, no overwrite | protocol fault, preserve committed fact |
| cancel/deny/timeout | abort reservation, release if invite valid | close/depart; no rollback/reopen |
| stale endpoint/session/txn | reject or bounded drop | no mutation |
| send rejection/timeout | actual local handoff evidence separate | committed fact retained |
| connection lost before observation | precommit abort if known | unknown to guest; close consumed initial session if cannot resolve |

Retain one active txn plus up to eight recent precommit terminal records candidate; committed receipt retained until session closure. Bound exact canonical fields and minimal evidence, no unbounded incoming ID map. Challenge unique for new transaction, no stale record eviction permits old Accept to commit. Same current endpoint and exact txn stage required for retry. Candidate <=2 retry submissions per stage, at 1s then2s intervals within absolute deadline and queue/rate budgets; no new request ID retry or competing admission. Status request uses exact txn, no secret echo. Before txn assigned repeat same Hello, not arbitrary status query. After possible Accept handoff guest can only say unknown until authenticated terminal evidence. If initial join cannot resolve over current endpoint within bounded deadline, host ends consumed session, guest reports unable to complete admission/unknown as appropriate. Do not reuse invite or allow new guest. This intentionally does not recover an unfinished initial join over new endpoint. Established membership recovery is separate.

```mermaid
sequenceDiagram
 participant G as Guest
 participant H as Host
 G->>H: AdmissionAccept
 H->>H: commit once, consume invite
 H--xG: AdmissionCommitted lost
 G->>H: same txn status request / same Accept
 H-->>G: immutable AdmissionCommitted
 G->>H: AdmissionObserved
 Note over G,H: if deadline/path prevents resolution, close consumed session; no second commit
```

No guarantee remote saw cancel/receipt; transport settlement is not remote semantic acknowledgement. No hidden retry of Game command. Normal roster baseline 7.17 and dedup 7.22–23 further specify status.

## 9. Candidate time and resource limits

| Policy | Candidate value / scope |
| --- | --- |
| technical setup | 7.11 group10s / guest technical30s, separate |
| initial app admission absolute | 45s from eligible SDK endpoint observed, each owner's monotonic clock |
| Hello/challenge/compatibility | <=15s, remaining total |
| creator approval | <=20s, remaining total |
| prepare/Accept | <=5s, remaining total |
| postcommit observation | <=5s, remaining total |
| invitation first admission | host 30min from publication, commit before deadline |
| max pre-observation unit | 2KiB incl envelope |
| per provisional ingress | 4 units/s refill, burst8, max24 inbound units per txn |
| new reservations | max4 per rolling60s per host app candidate |
| active candidate | one lease and one approval prompt |
| terminal ledger | <=8 precommit recent records + one committed receipt |
| retries | <=2 per stage, 1s/2s candidate intervals |

All numerical values provisional, no SLA. Stage deadlines clipped by remaining absolute deadline, precommit also clipped by invitation expiry; retries and intermediate progress never extend total. Postcommit expiry of invitation does not undo consumption; observation still finite. Independent guest/host time origins, no comparison of raw timestamps. JS suspend/resume recheck generation and time before mutation; user-facing approval duration may need revision after UX tests. No unlimited task/queue and no provider cooldown evasion. Count before expensive decode where feasible; technical receive gate cannot prevent SDK-native allocations before activation. P0 reserve inside aggregate cap from 7.12; no bypass of send/receive or rate limits. Invalid or unsolicited traffic may be dropped or endpoint faulted rather than reply for every malformed message.

## 10. Established membership resume branch

Preserve NET-ID16/17 and NET-INV17: invite consumed, original authority survives, same verified credential and dedicated memory-only proof, old route ineligible under recovery policy. Do not substitute participant, migrate Host or recover reload. Resume challenge and txn fresh, current context checked; nonce echo alone insufficient. Candidate simplest proof is presentation of exact current 32-byte secret within restricted verified encrypted current channel, with challenge/txn/run/seat binding. No custom cryptography; fixed-length canonical validation and non-early-exit comparison where feasible, no constant-time JavaScript guarantee. 7.45 review may require explicit supersession to stronger standard proof mechanism. No secret in status/logs/URL/signaling; no persistent proof. Exact challenge, window and schema 7.42/45/49.

```mermaid
flowchart TD
 A[Eligible established seat and surviving authority] --> B[Verify current credential, challenge and current proof]
 B --> C[Prepare pending next proof; guest retains and acknowledges]
 C --> D{Current owner commits rebind?}
 D -->|no| E[Invalidate pending next; current proof stays if eligible]
 D -->|yes| F[Fence old binding; increment generation; activate next proof only]
 F --> H[Immutable commit receipt, scoped refresh and recovery agreement]
 H --> I[Enable gameplay after recovery gates]
```

Old proof retired at commit, never valid for fresh rebind. Guest already holds pending next proof before commit, so lost receipt does not require minting a new token blindly. Before commit pending next invalid, after commit next current. Query same transaction where current authorized link permits; if link lost, 7.42 defines bounded safe reentry using whichever proof is actually current, without oracle that reveals sensitive proof or permits old proof fallback. If ambiguous/ineligible/deadline exhausted, explicit failure. No guarantee this complete recovery mechanism works until specified/tested. Keep same run/authority, old command dedup/outcome retention separate, no accepted queue replay. New binding recovering only until full scoped refresh and confirmed recovery policy.

## 11. Ownership, rejection and verification

| Owner | Responsibility |
| --- | --- |
| Core | verified technical evidence, bound bytes, lease and actual cleanup |
| Match Session | reservation, creator approval, current txn/receipt, canonical binding, secret |
| Match Protocol | bounded runtime schema, stage/direction/context, deferred dispatch |
| App | safe candidate label and explicit approve/deny, join status, no raw secret |
| Game | semantic participants only after later start |
| Config / Bootstrap | injected validated policies and explicit composition |

Candidate internal responsibilities match/session/admission, match/protocol/ handshake handlers and existing Core transport tool. No new inter-area edge, Core no Game/Match/Config import, Match no SDK; final paths 7.50. No production code. Safe candidate rejection categories incompatible, invalidContext, busy, roomFull, inviteExpired/revoked, denied, timeout, cancelled, protocolViolation and unknown as appropriate. Only authenticated owner evidence supports specific room/admission result. No raw detail, private roster, identity/secret, untrusted arbitrary reason or guessed NAT cause. Rejection does not prove native peer closed. Use supported eviction only; distinct-user moderation explicit, same-user duplicate not selectively banned. If actual native resources cannot be bounded, fail group per 7.11; may interrupt legitimate play. No robust DoS guarantee.

| Scenario | Required later oracle |
| --- | --- |
| correct expected root, valid hello | exactly one provisional candidate |
| wrong creator / spoofed sender / claimed local | no admission |
| wrong profile/compatibility | no creator prompt or commit |
| simultaneous distinct/same uid candidates | at most one reservation/seat |
| stale approve after replacement | no new candidate approval |
| duplicate/conflicting Hello/Response | one txn, no mutation on conflict |
| denial/cancel/expiry before Accept | no committed seat; valid release only |
| lost Accept / Committed / Observed | exact txn recovery or explicit uncertainty/close, no duplicate |
| commit fault and send failure | no second commit, no consumed invite reopen |
| postcommit invite expiry | membership not undone |
| preadmission gameplay/roster/oversized unit | no unauthorized effect/disclosure |
| invalid/expired resume proof, new uid | reject, no takeover |
| prepared rotation abort / lost receipt after commit | exactly one current proof generation |
| stale endpoint queued work after revoke | rejected on dispatch |
| local creator and guest semantic commands | equivalent Game permission policy |
| cleanup timeout, duplicate native resource | quarantine / fail group, actual evidence |
| Solo | no admission/transport initialization |
| actual browser/SDK/security tests | distinguish technical evidence and app membership |

No runtime tests run. Source inspection does not prove actual SDK identity, logical order, provider suitability or security under attack. 7.51 traces scenarios; implementation stages 11/13 collect evidence.

## 12. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-ADMR01 | SDK activation treated as app membership | Critical | 7.15/18 (11/13 practical where applicable) | independent state guards |
| NET-ADMR02 | Claimed sender/creator accepted without observed binding | Critical | 7.15/45 (11/13 practical where applicable) | wrong endpoint/root fixtures |
| NET-ADMR03 | Pre-admission gameplay or private roster exposed | Critical | 7.19/45/51 (11/13 practical where applicable) | allowlist and scope |
| NET-ADMR04 | Oversized or malformed hello causes unbounded decode | Critical | 7.21/46 (11/13 practical where applicable) | pre-decode limit and schema |
| NET-ADMR05 | Compatibility descriptor or remote assertion bypasses local check | Critical | 7.16/21 (11/13 practical where applicable) | mismatch cases |
| NET-ADMR06 | Two candidate reservations or approvals occupy guest seat | Critical | 7.17/51 (11/13 practical where applicable) | serialized reservation |
| NET-ADMR07 | Stale approval applies to different candidate | Critical | 7.17/44 (11/13 practical where applicable) | transaction-scoped UI action |
| NET-ADMR08 | Challenge echo claimed as independent authentication | High | 7.45/52 (11/13 practical where applicable) | document SDK dependence |
| NET-ADMR09 | Replay or conflicting txn payload mutates existing proposal | Critical | 7.22/23/45 (11/13 practical where applicable) | exact duplicate and mismatch |
| NET-ADMR10 | Provisional resume proof usable before commit | Critical | 7.42/45 (11/13 practical where applicable) | proof state fixture |
| NET-ADMR11 | Commit partially updates roster/invite/binding | Critical | 7.17/51 (11/13 practical where applicable) | atomic transaction oracle |
| NET-ADMR12 | SDK send failure rolls back committed membership | Critical | 7.23/51 (11/13 practical where applicable) | lost Committed |
| NET-ADMR13 | Host starts before guest observes committed membership | Critical | 7.17/18 (11/13 practical where applicable) | start eligibility guard |
| NET-ADMR14 | Lost final confirmation interpreted as known rejection | Critical | 7.23/51 (11/13 practical where applicable) | unknown outcome and status |
| NET-ADMR15 | Consumed invite reopened after uncertain initial join | Critical | 7.14/17 (11/13 practical where applicable) | terminal consumption invariant |
| NET-ADMR16 | Absolute deadline resets on retries or host clock trusted by guest | Critical | 7.44/51 (11/13 practical where applicable) | local monotonic deadlines |
| NET-ADMR17 | Approval timeout too short for real user workflow | High | 7.17/47 (11/13 practical where applicable) | UX timing evidence |
| NET-ADMR18 | Cancellation treated as guaranteed remote abort | Critical | 7.11/23 (11/13 practical where applicable) | lost cancel |
| NET-ADMR19 | Third/same-uid peer causes duplicate binding or valid user ban | Critical | 7.42/45 (11/13 practical where applicable) | seat and moderation scope |
| NET-ADMR20 | Logical caps treated as pre-handshake native memory bound | Critical | 7.46/47 (11/13 practical where applicable) | actual resource ledger |
| NET-ADMR21 | Negative replies/retries amplify flood or bypass cooldown | Critical | 7.46/47 (11/13 practical where applicable) | bounded producer tests |
| NET-ADMR22 | Retry ledger grows or terminal eviction resurrects stale txn | Critical | 7.23/46 (11/13 practical where applicable) | bounded records and freshness |
| NET-ADMR23 | Resume proof alone or old invite permits takeover | Critical | 7.42/45 (11/13 practical where applicable) | same credential/current authority required |
| NET-ADMR24 | Pending next proof active concurrently with old proof | Critical | 7.42/45 (11/13 practical where applicable) | rotation state oracle |
| NET-ADMR25 | Lost rotation receipt triggers blind new generation or old proof fallback | Critical | 7.42/51 (11/13 practical where applicable) | prepared/committed recovery cases |
| NET-ADMR26 | Recovery activates gameplay before scoped refresh | Critical | 7.36/42 (11/13 practical where applicable) | recovering gate |
| NET-ADMR27 | Creator local path bypasses semantic permission | Critical | 7.27/48 (11/13 practical where applicable) | equivalent command admission |
| NET-ADMR28 | Secret, raw nonce or identity leaked through error/log/UI | Critical | 7.45/46 (11/13 practical where applicable) | redaction and custody |
| NET-ADMR29 | Admission mistaken for Game command commit or match start | Critical | 7.18/27 (11/13 practical where applicable) | phase guards |
| NET-ADMR30 | Source review presented as runtime security or connectivity proof | High | 7.51/52 (11/13 practical where applicable) | separate test evidence |

All open. Earlier NET-IDR/INVR/TRYR/LIFER/DELR and other risks remain separately tracked. No risk closed by static graph/source checks.

## 13. Handoff

23 decisions, 30 risk records (27 Critical, 3 High). Selected bounded application handshake, explicit creator approval, one reservation and atomic binding+invite consumption, separate committed/observed membership, same-txn retries, conservative close on unresolved initial admission, dedicated resume proof/prepare-commit rotation constraints. Numerical deadlines and caps candidates. Exact compatibility descriptor, wire registry, lobby baseline, startup and complete recovery proof/rotation protocol remain open, provider and native resource/HOL/security evidence unresolved. Next 7.16 — Compatibility Architecture. No implementation, installs, prototypes, provider activation, deployment, Blind writes or stage8.
