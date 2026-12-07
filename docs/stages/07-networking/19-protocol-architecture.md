# Rivet Paradox — Protocol Architecture

## 7.19 — Protocol Architecture

**Date:** 2026-12-07.  
**Status:** application protocol architecture baseline; preliminary registry, codec, sequence and transfer details next.  
**Baseline:** djakuzi/build-and-break main 5d9ba838675eb16c10f60d9e7023a89da3ded012.  
**Plan:** [Networking plan](00-networking-plan.md); [Principles](02-networking-architecture-principles.md); [Authority](03-network-authority.md); [Trust](04-trust-model-and-network-topology.md); [Execution](05-network-execution-architecture.md); [Transport](06-transport-abstraction.md); [Delivery](12-transport-delivery-and-backpressure.md); [Identity](13-network-identity.md); [Admission](15-admission-and-handshake.md); [Compatibility](16-compatibility-architecture.md); [Lobby](17-lobby-architecture.md); [Start](18-session-start-and-lifecycle.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Reviewed preceding RP documents above at baseline, [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md). Preserve source-agnostic Game, one Full authority, two Limited players, common encoded Local/Remote runtime protocol, direct Solo, scoped coherent state, separate command/result and local lifecycle. 7.15/17/18 candidate inventories read explicitly, not treated as finalized wire registry.

[Blind Match flow, Protocol section](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) separates Command, Snapshot, Event and service messages, transport independence and same host-local protocol, Delta reconstruction outside Game. Adopt these boundaries, not Blind's Full+Delta-first requirement (RP 7.30–32 chooses after workload analysis), server/Bluetooth or persistent lobby. Target document not implementation. Project-specific architectural decisions, no fresh external technology claims; prior pinned adapter audits remain conditional. No runtime tests, production code, provider approval or dependencies.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-PROT01 | Protocol ownership | Match-owned application protocol |
| NET-PROT02 | Transport independence | Same protocol for local and remote players |
| NET-PROT03 | Protocol families | Eleven semantic message families |
| NET-PROT04 | Endpoint roles | Directional authority/participant ports |
| NET-PROT05 | Registry as policy | One explicit closed message registry |
| NET-PROT06 | Version boundary | Restricted bootstrap and strict negotiated run protocol |
| NET-PROT07 | Context shapes | Phase-specific envelopes, not one nullable bag |
| NET-PROT08 | Phase authorization | Default deny, contract-specific allowlist |
| NET-PROT09 | Receive custody | Bounded deferred drain before any semantic work |
| NET-PROT10 | Validation pipeline | Cheap checks then bounded decode and owner-specific semantics |
| NET-PROT11 | Dispatch | Explicit handler ownership and serialized mutations |
| NET-PROT12 | Command intent | Semantic intent only; map actual participant at authority |
| NET-PROT13 | Results and receipts | Distinct technical, protocol and domain evidence |
| NET-PROT14 | State family | Only authority-originated recipient-scoped DTOs |
| NET-PROT15 | Event family | Explicit domain facts vs presentation effects |
| NET-PROT16 | Time family | Technical observations independent of Game clock |
| NET-PROT17 | Transfer family | Explicit purpose and parent context |
| NET-PROT18 | Recovery and lifecycle | Current context control, no implicit resurrection |
| NET-PROT19 | Delivery policy | Registry-derived scheduling class independent of message family |
| NET-PROT20 | Errors | Typed local fault, bounded protocol rejection and semantic result separate |
| NET-PROT21 | Outbound pipeline | Authorize recipient scope before encoding |
| NET-PROT22 | Activation and causal edge | RunActivated cannot prove remote observation or host barrier completion |
| NET-PROT23 | Module placement | Narrow internal protocol modules and injected ports |
| NET-PROT24 | Verification and handoff | Architecture selected; complete registry and evidence open |

## 3. Decisions

### 7.19.1. Protocol ownership (NET-PROT01)

**Принято:** Reject SDK action names as domain protocol, Game-owned packets and a new root network layer. Match owns envelopes, registry, context, dispatcher, semantic mapping, scheduling, correlation, outcomes and sync. Core owns only neutral bytes, technical identity/capability, bounded offer/drain and lifecycle. Game owns semantic rules and domain state. Protocol can import approved Game public types/pure contracts and Core neutral ports, never SDK/Engine/App internals. No import edge added.

Основания: 7.2/5/6; 6.3/10/33.

### 7.19.2. Transport independence (NET-PROT02)

**Принято:** Use one common binary-unit protocol over advertised reliable ordered logical lane, conditional on adapter conformance. Trystero uses one fixed addressed action; SDK message names, raw peer IDs and metadata are not message types. Local pair uses same encoded bytes and receiver checks, different physical timing. No native object, broadcast, peer forwarding or unapproved relay gameplay. Solo directly calls Game, no codec, dispatcher, transport or handshake. Pre-run creator local Session intent port per 7.17 remains narrow and shares semantic validator, not a gameplay bypass.

Основания: 7.5/6/8/12/17.

### 7.19.3. Protocol families (NET-PROT03)

**Принято:** Admission, Lobby, Startup, Time, Command, CommandResult, State, Event, Transfer, Recovery and Lifecycle. Family is registry organization, not physical channel, authorization or necessarily wire field. Specific message contract determines direction, required context, phase, size, class, dependencies, retry, effect and result. Resume handshake owned by Recovery but restricted bootstrap/re-admission path, no duplicate parallel registry. Full inventory 7.20, future families refined later, final closure 7.49.

Основания: 7.12/15/17/18; 7.19 plan.

### 7.19.4. Endpoint roles (NET-PROT04)

**Принято:** Use Session owner, authority runtime, player role, provisional remote candidate and recovering player as capability contexts, not freely claimed wire roles. Host local player and guest player send same eligible run intents to authority. Only actual bound authority sends authoritative state/results/events to each authorized player. Initial admission/lobby host Session remains distinct from run authority. No player→player routes, generic forwarding, client-originated canonical state or admin/ICE role equivalence. Actual observed endpoint and binding determine sender and recipient.

Основания: 7.3/4/13/15/18.

### 7.19.5. Registry as policy (NET-PROT05)

**Принято:** Use single typed discriminated union and exhaustive registry descriptors as candidate, not arbitrary event bus or string RPC. Each entry defines stable type ID/version, family, source/destination capability, eligible phases, context shape, schema, size, delivery class, causal dependencies, correlation/dedup/expiry, handler owner, safe error/response and confidentiality projection policy. Match selects policy locally; peer cannot select handler, priority or schema by arbitrary name. Unsupported type/version reject safely without default handler. Generate compatibility semantic manifest from explicit reviewed registry, not reflection of TS source. Exact IDs and shapes 7.20/49.

Основания: 7.12/16; NET-COMP06; 7.15/18.

### 7.19.6. Version boundary (NET-PROT06)

**Принято:** Keep invitation version, minimal handshake framing version, protocol and codec versions distinct. Decode only bounded known bootstrap discriminator before reading version-specific body. Provisional initial/resume routes allow known bounded handshake family, no general protocol dispatch. After mutual exact-release compatibility bind current registry/codec to admitted session; no dynamic schema or downgrade. Unknown bootstrap may only receive safe bounded rejection if shared framing proven; otherwise drop/close. Wire layout and byte budgets 7.20/21.

Основания: NET-COMP01/05/14/15; NET-ADM03/17; NET-INV08.

### 7.19.7. Context shapes (NET-PROT07)

**Принято:** Conceptual discriminated context: bootstrap (session/request/txn only as established), lobby (session/current binding and required consent), startup (session/startTxn/run/authority/current binding), active run (session/run/authority/generation plus relevant scope/epoch), recovery (existing run and fresh recovery txn with current observed credential; proposed generation not trusted active), closure (exact still-current owner context). Local EndpointRef/operation generation never compared across peers; derive locally. Context fields are asserted correlation, not authentication. No fake run/participant ID before creation. Exact envelope/version/requiredness 7.20/22.

Основания: 7.13/15/17/18; NET-ID13/14; NET-COMP18.

### 7.19.8. Phase authorization (NET-PROT08)

**Принято:** Lifecycle phase, admission, observed route eligibility and run state independent axes. Provisional initial only restricted handshake; committed-unobserved only exact transaction recovery control; lobby after observation allows baseline and eligible lobby actions; startLocked only preparation/control and scoped initial transfer; armed before activation only exact activation controls, no gameplay; active only registry-permitted run traffic; interrupted only eligible control/recovery; terminal no new mutation. Recovery provisional only dedicated proof/handshake, then recovering route scoped refresh/control, not regular gameplay until recovery gate. Each message validates exact subphase and direction, coarse family table is never sufficient authorization.

Основания: 7.11/15/17/18; 7.41/42 refine.

### 7.19.9. Receive custody (NET-PROT09)

**Принято:** Core checks current technical origin/size, copies owned bytes and enqueues complete units under 7.6/12 caps. Match single consuming owner drains bounded count/bytes, no reentrancy, no direct callback Game step. Capture observed endpoint/group and local generation from trusted runtime, not decoded sender. Recheck before enqueue/dispatch and drop obsolete work. Parser errors cannot retain arbitrarily large bytes or cause unbounded replies. Actual in-flight resources charged until release.

Основания: NET-TR07/08/11; NET-DEL11/19; NET-LIFE15/16.

### 7.19.10. Validation pipeline (NET-PROT10)

**Принято:** Order: technical eligibility/limits; minimal known framing/version/type; registry cheap direction/phase/length checks where safely available; strict decode and runtime schema; context/origin/capability, correlation/freshness, rate and causal checks; queue validated immutable unit; recheck current owner and phase at dispatch; handler-specific external permission; map domain payload and invoke Game semantic admission/validation when appropriate. No dynamic eval, arbitrary object merge, trust TS type assertions or schema validation alone. Actual parsing/duplicate key handling 7.21, sequencing 7.22, command mapping 7.27.

Основания: 7.2/4/6/12/13; NET-COMP12.

### 7.19.11. Dispatch (NET-PROT11)

**Принято:** Registry associates specific contract with injected narrow owner handler. Session handles admission/lobby/start decisions; authority command router owns external authorization/scheduling; sync owns scoped reconstruction/apply; player owns pending outcomes/events; recovery owner owns interruption/rebind; clock owner handles time observations. Handlers return typed accepted/rejected/deferred outcomes and bounded effects; no generic execute(actionName,args), remote callback or arbitrary Game API. Mutations serialized at owner's safe boundary, no await in commit; async result generation checked and late handle released. Protocol router never becomes second domain state owner.

Основания: 6.33; 7.5/15/17/18; 7.25–44.

### 7.19.12. Command intent (NET-PROT12)

**Принято:** Players submit authorized semantic command intent, not raw DOM events, native handles, state patches, claimed hits, resources, tick results or Game maintenance calls. Authority verifies actual current binding, maps seat→tParticipantId, external context, limits, target timing and freshness then constructs existing Game command. Game validates own domain membership, permissions, constraints and execution. Preserve held vs discrete distinction, neutralization and P0–P11 authoritative commit; no protocol field leaks to Game. Game execution and tick scheduling 7.27–29. Host same path via Local Transport.

Основания: 6.10/13/33; 7.3/5/13.

### 7.19.13. Results and receipts (NET-PROT13)

**Принято:** Separate local offer/settlement, receiver structural receipt, external acceptance, Game submission, committed domain result, and player observation. Receipt names must declare what they prove; no generic ACK meaning success. Result from actual authority after coherent P11 where required, correlated to originating request and participant, safe scoped details; negative preadmission/validation rejection distinct from domain rejection. Unknown after possible handoff remains unknown; exact retry/status and dedup later 7.22/23/29. No transport success as Game result.

Основания: NET-DEL02; 7.15/18; 6.10/13.

### 7.19.14. State family (NET-PROT14)

**Принято:** Full means complete available state for one participant, not full Game checkpoint. Initial, runtime and recovery state use coherent Game-approved projection, version, recipient scope and current context. Delta is external optional representation requiring compatible acknowledged baseline; never arbitrary component patch directly into Game. Reconstruct complete scoped DTO before controlled Limited apply. No hidden IDs, revisions, native handles, full FIFO or allocator; missing != destroyed. No tick-only freshness or unfiltered fallback. Full-first candidate preserved; actual Full/Delta choice 7.30–32 and registry refinement 7.49.

Основания: 6.25/27; 7.3/5/16/18.

### 7.19.15. Event family (NET-PROT15)

**Принято:** Authority projects authorized committed events/results from Game at coherent boundary. Distinguish mandatory semantic facts (must be delivered/recoverable) from optional transient presentation notifications; never duplicate gameplay effect or sound due to retransmission. Events do not independently mutate canonical Limited state outside controlled state/event contract; missing event not evidence of state, absent entity not destruction. No remote arbitrary audio/script/UI callback. Event IDs/dedup and causal dependencies later 7.23/35/36; do not expose global hidden event ordinal or private count.

Основания: 6.27/33; NET-AUTH16; NET-PR14/16; 7.12.

### 7.19.16. Time family (NET-PROT16)

**Принято:** Bounded time probe/reply and authoritative tick mapping/control candidate, only eligible admitted/start/run context as exact registry allows. Actual monotonic local timestamps, no remote wall-clock trust, no direct Game step or change fixed dt. RTT/offset/drift uncertainty and request correlation external; clock synchronization not a permission or proof of one-way latency. Rate and expiry separate, no generic arbitrary ping echo amplification. 7.25/26 define exact contract.

Основания: 7.2/7/12; 7.25/26 plan.

### 7.19.17. Transfer family (NET-PROT17)

**Принято:** Bounded manifest/admission/chunk/completion/cancel/status policy, permitted purpose tied to parent state/Blueprint/start/recovery contract. No generic file upload, arbitrary remote URL, SDK bulk bypass, native checkpoint or automatic import. Manifest validates exact permitted purpose, direction, phase, scope, total/length/deadline and reservation before allocation. Payload chunks <=4KiB encoded candidate; ordinary units <=8KiB, preadmission <=2KiB with no bulk. Complete integrity/semantic validation before owner apply, no partial effect. Exact transfer state/ACK/caps 7.24, semantic consumers 7.31/34/36.

Основания: NET-DEL09/10/11/12/14; 7.18.

### 7.19.18. Recovery and lifecycle (NET-PROT18)

**Принято:** Recovery messages only explicit allowed re-admission, status, scoped rebaseline and recovery agreement under surviving authority; old invite, sequence or prior route does not confer eligibility. Initial incomplete admission cannot rejoin via recovery. Lobby terminal replacement closes. Lifecycle close/interrupt/reject reports technical/session facts, never automatically winner, Game pause or rollback. Precommit start abort separate from committed failure, no stale activation. No generic self-declared resume or arbitrary Game restore request; 7.41–44 refine exact recovery.

Основания: 7.11/13/14/15/17/18.

### 7.19.19. Delivery policy (NET-PROT19)

**Принято:** Retain P0 Control/P1 Critical/P2 Continuous/P3 State/P4 Bulk, distinct namespace from Game phases P0–P11; prefer names in contracts to prevent numeric confusion. Default reliable ordered logical lane conditional. A family can have multiple classes (state initial required dependency, normal replaceable publication, bulk chunks; command discrete vs held). Only registry and current context select replacement/expiry/priority; no sender priority claim. Mandatory causal predecessors before priority, sequence assigned at dispatch per 7.22; no accepted-byte recall. Shared 7.12 budgets and no physical QoS promise; exact scheduling 7.24.

Основания: NET-DEL01/03/04/05/06/15/17.

### 7.19.20. Errors (NET-PROT20)

**Принято:** Classify invalid framing/schema, unsupported version/type, wrong phase/direction/context, rate/backpressure, semantic rejection, internal owner fault, uncertain outcome and cleanup. Default malformed/untrusted traffic may drop or fault without reply; safe bounded error only if recognized eligible current context and registry permits. No generic error reflection or response to error loop, no raw payload/stack/secret/identity/hidden facts. Unknown request status != known failure. If invariant breach stop affected route/run per owner, no rollback committed facts. No user-chosen remote diagnostic string.

Основания: 7.11/15/16; NET-DEL02/20; 7.45/46.

### 7.19.21. Outbound pipeline (NET-PROT21)

**Принято:** Owner creates immutable approved semantic projection or intent result; registry selects exact contract/direction/phase/context and class, validates required scope and shape, scheduler checks dependencies/deadline/shared budget, codec encodes bounded unit, Core offerSend with actual target lease. No broadcast or full state then filter at player, no payload-provided routing address, no secret in general registry/logs. Per-recipient publication identity and result correlation independent. Backpressure/rejected offer explicit, accepted ticket not delivery/commit, no blind retry. State/event source after coherent boundary.

Основания: 7.3/4/5/6/12; 6.27.

### 7.19.22. Activation and causal edge (NET-PROT22)

**Принято:** Preserve 7.18 irreversible commit, both StartObserved, then both activation offers accepted before authority first step. One player's RunActivated receipt may precede final host gate; local view readiness is not proof authority active or a committed tick. Early intent must receive explicit notActive when permitted, no auto replay/new ID. RunActivated causally precedes later state/results on that route, and initial complete state/Prepared precede commit. If partial activation fails close committed session, never return to lobby. Refine exact wire evidence in 7.20/22/23; no distributed atomicity claim.

Основания: NET-START10/11/12/13/14/17; NET-DEL04.

### 7.19.23. Module placement (NET-PROT23)

**Принято:** Candidate match/protocol/ contracts/registry, codec/validation, routing/dispatch, scheduling/queue, correlation/outcomes and transfers, feature handlers in owning match/session, authority, player, sync and recovery responsibilities. Protocol primitives never import concrete owner implementations: composition injects handler ports, owner may depend on lower protocol contracts. Core neutral tool unchanged, Game pure contracts only, App consumes narrow Match read/intent APIs. No new root area, no source files now, exact DAG/tree 7.50. Design graph in §8 checked acyclic for internal dependencies.

Основания: 6.3/4/33/41; NET-PR05/07; NET-EXEC23.

### 7.19.24. Verification and handoff (NET-PROT24)

**Принято:** Test every registry entry with allowed/denied direction, phase, context, size and schema, unknown framing/type, claimed sender, stale dispatch, local/remote parity, causal gate, result uncertainty, scope, queue/transfer abuse and Solo no protocol. Trace all prior candidate message names; no new finalized message IDs/schema or external source claims. 7.20 complete preliminary contracts/registry, 7.21 codec/schema, 7.22 routing/sequence, 7.23 idempotency, 7.24 queues/transfers; later domain details update explicitly, 7.49 canonical complete registry. No runtime tests, source, dependencies, services, Blind changes or stage8.

Основания: 7.19–24/49/51 plan; NET-REQ24.

## 4. Message family and ownership map

| Family | Primary sender → recipient | Owner / semantic responsibility |
| --- | --- | --- |
| Admission | candidate ↔ Host Session | initial restricted hello, approval transaction, commit/observation |
| Lobby | Host Session → guest; guest → Host Session eligible own intent | canonical roster/config/readiness, full projection/result |
| Startup | Session/authority ↔ player | frozen consent, initial scoped transfer, prepared/commit/activation |
| Time | eligible player ↔ authority | bounded probe/reply and tick/clock mapping, external to Game |
| Command | player → authority | semantic intent and external admission |
| CommandResult | authority → originating player | explicit rejection/admission/commit outcome, status recovery |
| State | authority → authorized player | initial/runtime/recovery scoped full or conditional delta |
| Event | authority → authorized player | committed permitted facts and transient presentation notices |
| Transfer | authorized sender ↔ receiver according to purpose | manifest, bounded chunks, receipt/cancel/status |
| Recovery | eligible candidate/player ↔ surviving authority | re-admission, resync, recovery agreement |
| Lifecycle | current eligible owner/player as contract permits | departure/interrupt/close/status, no invented domain result |

No generic bidirectional message merely because family has both directions. Each entry binds actual source/destination, phase and purpose. Host local player uses same run contracts; creator settings/start local intent remains pre-run exception 7.17. Family and class independent; no need to encode redundant family if registry identifies it. Transfer purpose and parent context explicitly constrained, no arbitrary upload.

### 4.1. Previously selected candidate inventory carried forward

| Source | Candidate names / groups (not numeric wire IDs) |
| --- | --- |
| 7.15 initial admission | JoinHello, JoinChallenge, JoinResponse, AdmissionPrepared, AdmissionAccept, AdmissionCommitted, AdmissionObserved, AdmissionStatusRequest, AdmissionStatus, AdmissionRejected, AdmissionCancel |
| 7.15 resume | ResumeHello, ResumeChallenge, ResumeProof, ResumePrepared, ResumeAccept, ResumeCommitted, ResumeObserved |
| 7.17 lobby | LobbySnapshot, LobbyObserved, ReadyIntent, LobbyActionResult, LobbyResyncRequest, LobbyActionStatusRequest, SessionClosing |
| 7.17 local-only | ConfigEdit, StartRequest, creator Ready/Unready and approval/copy actions; not remotely granted creator capabilities |
| 7.18 start | StartPrepare, StartPrepareAccepted, InitialState, StartPrepared, StartCommitted, StartObserved, RunActivated, StartStatusRequest, StartStatus, StartCancelRequest, StartFailed, StartAborted, StartAbortObserved, SessionClosing |
| 7.12 and 7.18 transfer | purpose-bound manifest, admission/receipt, chunk, completion, cancellation/status; names/schema 7.20/24 |
| 7.25–44 future | time probes, command intents/results, full/delta snapshots and applied evidence, scoped events, resync/recovery and run closure; exact semantic contracts later |

SessionClosing is one contract with explicit phases, not duplicate message ID. InitialState is a semantic purpose, not permission for arbitrary transfer. Resume belongs to Recovery family but uses restricted admission boundary. No silently deleted prior candidate. 7.20 consolidates exact preliminary registry and marks unresolved domain fields; 7.49 final reconciliation.

## 5. Context, phase and authorization

```ts
// Illustrative Match-owned registry description, not production TypeScript.
interface iProtocolContractPolicy {
  readonly type: tProtocolMessageType;
  readonly family: tProtocolFamily;
  readonly contextKind: tProtocolContextKind;
  readonly source: tProtocolCapability;
  readonly destination: tProtocolCapability;
  readonly allowedPhases: readonly tProtocolPhase[];
  readonly deliveryClass: tDeliveryClass;
  readonly maxEncodedBytes: number;
  // schema, correlation, causality, retry, scope and handler policies
}
```

Actual registry entry must specify each omitted policy explicitly; sketch is not a valid complete registry. No peer-supplied policy object, handler selector, priority or schema. TS discriminated union not runtime validation. Numeric/string wire type selection and schema 7.20/21; do not infer version from SDK action or package.

| Context | Required facts (conceptual) | Excluded |
| --- | --- | --- |
| bootstrap initial | expected SessionId/profile, request/txn/nonces when established, actual provisional origin | invented RunId or participant |
| admitted lobby | SessionId, current observed binding, action-specific consent tuple/revision | Game tick or authority claim before run |
| startup | SessionId, StartTxnId, RunId, AuthorityId, current binding and frozen agreement as relevant | old cancelled txn, hidden full config |
| run | current session/run/authority/binding generation; message-specific epoch/tick/scope | local endpoint ref, hidden continuation revision |
| recovery | existing run/seat, expected surviving authority, fresh recovery txn and observed credential; authorized generation transition | old invite-only proof or claimed current generation as authority |
| closure | current applicable owner/transaction/run and safe reason | fabricated domain result |

Context assertion cannot authenticate sender. Local operation generation and EndpointRef only trusted local runtime values; peer endpoint refs differ. Do not compare local clocks/generations across browsers. Required fields depend on exact message phase; no nullable universal bag. 7.22 defines routing and sequence spaces.

| Receiver phase / route | Allowed family or subset | Explicitly not allowed |
| --- | --- | --- |
| provisional initial | Admission restricted known bootstrap | lobby, Game, transfers |
| committed membership unobserved | exact current admission receipt/status/cancel | normal lobby/private roster |
| lobby synchronizing | authorized Lobby baseline/observed and bounded status | Ready before required baseline observation |
| open eligible lobby | permitted Lobby and lifecycle; local creator start request | gameplay, arbitrary guest settings/start |
| startLocked / preparing | Startup, purpose-bound initial State/Transfer, exact lifecycle/control | normal lobby edits, gameplay |
| committed / armed | exact Startup observation/activation/status and permitted close | gameplay before authoritative gate |
| active current run | permitted Time, Command/Result, State/Event, Transfer, Recovery control, Lifecycle | new guest admission, arbitrary authority writes |
| interrupted | bounded eligible status/recovery/lifecycle only according to actual path | normal gameplay progression from stale route |
| provisional resume | Recovery restricted proof handshake | state before valid rebind, gameplay |
| recovering bound route | required scoped refresh/transfer/observation and recovery control | gameplay before recovery agreement |
| closing/terminal | bounded current close/status if explicitly allowed and path still valid | new mutation or resurrection |

Coarse family table is an upper bound, not a permissive allowlist. Registry entry and exact subphase, actual technical route, binding and context decide. No reply on stale/unknown route merely to satisfy matrix. 7.42 exact recovery and 7.18 activation partial acceptance remain separate from admission.

## 6. Inbound and outbound processing

```mermaid
flowchart TD
 A[Core observed endpoint and owned bounded unit] --> B[Match bounded drain]
 B --> C[Minimal framing/version/type and registry cheap guards]
 C --> D[Bounded decode and runtime schema]
 D --> E[Observed origin and current context authorization]
 E --> F[Correlation, freshness, rate and causal checks]
 F --> Q[Validated owned dispatch queue]
 Q --> R[Recheck generation and phase at owner boundary]
 R --> H[Explicit owner handler]
 H --> I[Game semantic API only if contract requires]
 H --> J[Session / clock / sync / recovery owner effect]
```

Every failure path typed and bounded. Cheap checks only use safely parsed fields, never assume payload before validation. Technical gate may reject before allocation where supported but browser/SDK already allocated bytes are not prevented. Candidate limits from 7.12: 2KiB preadmission, 8KiB ordinary encoded unit, 4KiB encoded chunk, 128KiB/128 complete receive entries aggregate, bounded drain <=32 units and <=64KiB per pump, no extra unbounded validated queue. Shared resource accounting and transfer caps preserved. Actual encoded envelope fit, decoder safety, queue sizing and native bounds later. No direct SDK callback→Game or handler reentrant mutation.

```mermaid
flowchart TD
 O[Semantic owner / scoped committed projection] --> V[Registry contract and recipient eligibility]
 V --> S[Bounded shape and scope]
 S --> E[Scheduler causal eligibility and capacity]
 E --> C[Encode bounded unit]
 C --> T[Core offerSend to actual endpoint lease]
 T --> L[Local settlement evidence]
 L --> R[Separate protocol observation / semantic result]
```

Encoding may be staged before scheduling for exact byte accounting under owner cap; sequence allocation at final dispatch per 7.22, not at removable enqueue. Any unaccepted replaceable work only under proven contract. Once accepted bytes not recalled. No broadcast or peer-controlled recipient. Outbound scope resolved before encoding; no full data then filter at recipient. Local/remote identical semantic validation, physical measurements separate. Game state/event capture only coherent committed boundary.

| Stage | Owner | Evidence |
| --- | --- | --- |
| local intent accepted | Player Match | queued locally, not remote |
| offer accepted / localComplete | Core | bounded ownership/local handoff only |
| structural receipt | receiving protocol | valid unit received as explicitly defined |
| external admission | Match authority/session | accepted into current eligible owner policy |
| Game submission | Game | domain queue acceptance, not execution |
| committed domain outcome | Game P11/Host Runtime | actual rule result, scoped projection |
| result observation | Player Match | current validated result known locally |

Not all contracts use all stages. Startup lifecycle commit and lobby membership commit not Game P11. ACK terminology must name exact evidence, no generic success. Unknown after possible handoff stays unknown, same-request status/dedup later. Command handler derives actual participant from binding, passes semantic Game command with no source/peer/session metadata. Game checks own permissions and execution, no remote native restore or arbitrary state write.

## 7. Delivery, causality and faults

| Scheduler class | Candidate use |
| --- | --- |
| Control (P0) | authorized admission/start/recovery/close, applied evidence and bounded time control |
| Critical (P1) | discrete intents, mandatory outcomes/events |
| Continuous (P2) | only semantically replaceable unaccepted level input |
| State (P3) | coherent scoped publication; initial baseline is mandatory causal dependency |
| Bulk (P4) | purpose-bound bounded transfer units |

These are Match scheduler names, not Game simulation phases P0–P11, independent native channels or family permissions. Registry chooses exact class and replacement/expiry policy; unknown class never default grants high priority. Preserve 256KiB/256 pending aggregate, reserve inside cap and one actual outstanding SDK call per endpoint. 7.24 refines fairness/rates/deadlines; 7.47 actual HOL suitability. Mandatory prerequisite before priority: AdmissionObserved→lobby baseline; baseline observation→eligible Ready; initial complete state→StartPrepared→StartCommitted→both StartObserved→RunActivated offers→first step; on each route RunActivated before later state/results; Delta only with compatible baseline; rebind and scoped refresh before resumed gameplay. No packet timestamp creates authority.

7.18 partial activation explicitly retained: one player may receive RunActivated before second offer accepted. Player's ready/active local view is not proof authoritative gate or first tick. Authority blocks premature gameplay, returns exact notActive if recognized eligible contract permits, no automatic replay. If partial gate fails, close committed session, no return to lobby or fabricated result. No distributed simultaneous activation guarantee.

Errors split into local transport/offer/lifecycle, protocol structural/context/rate rejection, owner lifecycle/admission result, Game semantic outcome and uncertain status. Unknown/malformed/stale input may drop/fault rather than respond. Safe bounded response only registry-authorized current context, no raw message/error echo, no recursive error reply or hidden metadata. Failure after P11 preserves committed facts; no invented undo. Exact discriminants 7.20/21/23/49.

## 8. Ownership and dependency sketch

| Internal responsibility | Depends on / uses |
| --- | --- |
| composition | sessionOwner, authorityOwner, playerOwner, syncOwner, recoveryOwner, dispatcher, scheduler |
| sessionOwner | contracts |
| authorityOwner | contracts |
| playerOwner | contracts |
| syncOwner | contracts |
| recoveryOwner | contracts |
| dispatcher | registry, validation, contracts |
| scheduler | registry, codec, contracts |
| registry | contracts |
| validation | registry, codec, contracts |
| codec | contracts |
| contracts | leaf (approved neutral imports only) |

Candidate grouped internal DAG: 12 nodes, 23 directed dependency edges, acyclic by static DFS. Composition injects owner handlers through narrow contract ports; dispatcher does not import feature-owner concrete implementation. This is a conservative grouping, not actual file import proof. Owner handlers receive injected protocol offer/scheduling ports; no reverse concrete import required. Contract leaf may use approved Game public types and neutral Core types, not concrete owner code. Core no Game/Match/Config imports; Match no SDK/Engine/App imports. Existing App and Presentation ports only. Candidate paths under match/protocol/ contracts, registry, codec, validation, routing/dispatch, scheduler, correlation and transfers; actual handlers under Session/Authority/Player/Sync/Recovery, exact paths and final graph 7.50. No new layer or source scaffolding.

## 9. Verification and handoff

| Scenario | Required later oracle |
| --- | --- |
| unknown framing/type/version | bounded safe failure, no arbitrary handler |
| every registry entry | allowed and denied origin/direction/phase/context fixtures |
| forged participant/authority/local route | actual origin authorization |
| malformed/oversized/deep payload | bounded runtime schema and memory |
| stale validated unit after revoke | recheck at dispatch, no mutation |
| duplicate/correlated outcome | distinct receipt/commit and no repeat effect |
| initial baseline / activation partial offer | causal order and first tick guard |
| hidden world/foreign scope | no unauthorized data/metadata in encoded output |
| invalid delta or incomplete transfer | no partial apply |
| guest state/hit/maintenance request | reject; Game rules only |
| time probe with false timestamps | no authority/tick modification |
| flood/error loop | bounded queue and no response amplification |
| Local/Remote | same valid semantics, separate physical evidence |
| Solo | no protocol initialization |

Only design DAG validation performed. No runtime tests, exact wire schemas, complete registry or measured feasibility. 7.20 formalizes preliminary message contracts, 7.21 serialization/validation, 7.22 routing/sequencing/correlation, 7.23 reliability/idempotency, 7.24 queues/transfers. 7.25–44 specify feature details and explicit supersession where necessary, 7.49 reconciles canonical complete registry and 7.51 tests. All provider, native resource/ordering/HOL and actual Game performance gates remain open.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-PROTR01 | SDK action names become application message dispatch | Critical | 7.20/48 (11/13 practical where applicable) | one fixed addressed binary action |
| NET-PROTR02 | Game or Core imports Match protocol DTO | Critical | 7.48/50 (11/13 practical where applicable) | dependency audit |
| NET-PROTR03 | Local host bypasses codec and semantic admission | Critical | 7.48/51 (11/13 practical where applicable) | same runtime path; pre-run exception bounded |
| NET-PROTR04 | Solo initializes protocol or transport | Critical | 7.48/51 (11/13 practical where applicable) | factory spy |
| NET-PROTR05 | Family/priority or claimed role grants permission | Critical | 7.20/45 (11/13 practical where applicable) | registry default-deny tests |
| NET-PROTR06 | Unknown type/version reaches fallback handler | Critical | 7.21/51 (11/13 practical where applicable) | bounded bootstrap and exhaustive dispatch |
| NET-PROTR07 | Protocol manifest omits semantic policy | Critical | 7.49 (11/13 practical where applicable) | compatibility registry trace |
| NET-PROTR08 | Nullable universal envelope admits missing context | Critical | 7.20/22 (11/13 practical where applicable) | phase-specific required fields |
| NET-PROTR09 | Local EndpointRef compared across peers | Critical | 7.22 (11/13 practical where applicable) | observed origin local-only |
| NET-PROTR10 | Committed unobserved route receives private roster | Critical | 7.20/45 (11/13 practical where applicable) | restricted admission stage |
| NET-PROTR11 | Recovery provisional route receives gameplay or bulk | Critical | 7.42/45 (11/13 practical where applicable) | phase-specific proof gate |
| NET-PROTR12 | Direct callback or reentrant handler mutates Game | Critical | 7.27/48 (11/13 practical where applicable) | deferred drain/serialized owner |
| NET-PROTR13 | Oversized frame or parser amplification exhausts resources | Critical | 7.21/46 (11/13 practical where applicable) | predecode caps and bounded replies |
| NET-PROTR14 | Schema-valid forged sender or stale route accepted | Critical | 7.22/27/45 (11/13 practical where applicable) | binding checks |
| NET-PROTR15 | Validated queued work bypasses revocation on dispatch | Critical | 7.24/42 (11/13 practical where applicable) | context recheck |
| NET-PROTR16 | Generic handler/RPC exposes Game maintenance | Critical | 7.20/45 (11/13 practical where applicable) | closed handler inventory |
| NET-PROTR17 | Command carries canonical hit/state/resource effect | Critical | 7.27 (11/13 practical where applicable) | semantic intent only |
| NET-PROTR18 | Receipt or transport completion reported as P11 commit | Critical | 7.23/29 (11/13 practical where applicable) | evidence stages |
| NET-PROTR19 | State contains native checkpoint or hidden metadata | Critical | 7.31/45 (11/13 practical where applicable) | scope audit |
| NET-PROTR20 | Delta applied without compatible base/full validation | Critical | 7.32/36 (11/13 practical where applicable) | reconstruction gate |
| NET-PROTR21 | Duplicate event causes duplicate effects | Critical | 7.23/35 (11/13 practical where applicable) | semantic/event dedup |
| NET-PROTR22 | Clock message changes Game time or authority | Critical | 7.25/26 (11/13 practical where applicable) | independent clocks |
| NET-PROTR23 | Transfer generic purpose permits unauthorized data/import | Critical | 7.24/45 (11/13 practical where applicable) | purpose-bound manifest |
| NET-PROTR24 | Priority jumps causal activation or initial baseline | Critical | 7.22/24 (11/13 practical where applicable) | dependency ordering |
| NET-PROTR25 | RunActivated observed treated as proof both routes active | Critical | 7.18/51 (11/13 practical where applicable) | partial activation test |
| NET-PROTR26 | Protocol error echoes private data or amplifies request | Critical | 7.45/46 (11/13 practical where applicable) | bounded safe errors |
| NET-PROTR27 | Internal protocol module graph develops cycles | High | 7.50 (11/13 practical where applicable) | DAG and actual imports |
| NET-PROTR28 | Unknown native delivery metrics or design caps treated as measured | High | 7.47/52 (11/13 practical where applicable) | actual evidence |
| NET-PROTR29 | Preliminary registry mistaken for final complete wire specification | High | 7.20/49/52 (11/13 practical where applicable) | trace and final closure |

All open. Earlier NET-DEL/ID/INV/ADM/COMP/LOB/START risk registers retained independently. Design choices do not close practical gates.

## 11. Handoff

24 decisions, 29 risk records (26 Critical, 3 High). Selected Match-owned closed registry with eleven semantic families, phase-specific context, explicit role/direction allowlist, bounded validation and injected owner dispatch, scoped outbound pipeline, distinct outcome stages and causal scheduling. Registry inventory carried forward, not finalized. Exact type IDs, schemas, sequence and transfer policy open; actual runtime/adapter evidence absent. Next 7.20 — Message Contracts & Registry. No source, dependency, prototype, provider activation, deployment, Blind writes or stage8.
