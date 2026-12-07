# Rivet Paradox — Routing, Sequencing & Correlation

## 7.22 — Routing, Sequencing & Correlation

**Date:** 2026-12-07  
**Status:** binding, sequence and correlation design baseline; reliability/retention and actual runtime evidence open.  
**Baseline:** djakuzi/build-and-break main 0e16b4132b39751b4926db834b71d53ca14dc998.  
**Plan:** [Networking plan](00-networking-plan.md); [Transport](06-transport-abstraction.md); [Delivery](12-transport-delivery-and-backpressure.md); [Identity](13-network-identity.md); [Admission](15-admission-and-handshake.md); [Lobby](17-lobby-architecture.md); [Startup](18-session-start-and-lifecycle.md); [Protocol](19-protocol-architecture.md); [Registry](20-message-contracts-and-registry.md); [Serialization](21-serialization-and-runtime-validation.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Read plan and RP 7.6/12/13/15/18/20/21 directly at baseline. 7.6 distinguishes accepted offer, localComplete/notHandedOff/indeterminate, no remote ACK. 7.12 allocates sequence at dispatch, not removable enqueue, and prohibits silent holes/reuse after accepted uncertain handoff. 7.13 separates actual endpoint/operation generation, binding generation and Game/PublicationEpoch. 7.15 exact transaction/nonce retries, 7.18 partial activation and first-step gate, 7.20 eight context variants, 7.21 12-byte header and raw chunks. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) places network identifiers, ordering, ACK and network snapshot history outside Game; no concrete RP sequence scheme inherited. Project-specific design, no new external technical claims. No runtime tests, source, installs, provider approval or deployment. Arithmetic uses synthetic ASCII JSON, not actual codec.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-SEQ01 | Route ownership | Actual endpoint lease, never claimed route |
| NET-SEQ02 | Route contexts | Separate local evidence from wire assertions |
| NET-SEQ03 | Sequence scope | One ordered sequence per admitted binding direction |
| NET-SEQ04 | Restricted handshake | Transaction-correlated B/Q frames without sequence |
| NET-SEQ05 | Sequence lifetime | No reset across lobby, startup, run or same-context repair |
| NET-SEQ06 | Envelope refinement | Add required seq only to bound messages |
| NET-SEQ07 | Dispatch ordering | Sequence only when current eligible item offered |
| NET-SEQ08 | Accepted failure | No silent holes or sequence reuse after acceptance |
| NET-SEQ09 | Receiver high-water | Exact next expected frame, no unbounded reorder buffer |
| NET-SEQ10 | Phase transition and stale work | Separate sequence consumption from semantic authorization |
| NET-SEQ11 | Duplicates and retries | New wire sequence for same semantic operation |
| NET-SEQ12 | Request correlation | Typed correlation identity owned by initiating feature |
| NET-SEQ13 | Request lifecycle | Separate local ticket, pending request and terminal receipt |
| NET-SEQ14 | ACK model | Contract-specific evidence, no generic cumulative ACK |
| NET-SEQ15 | Causality | Explicit prerequisites before scheduler priority and sequencing |
| NET-SEQ16 | Publication freshness | Independent state revision/epoch and semantic time |
| NET-SEQ17 | Recovery fencing | Retire old binding without losing semantic outcome history |
| NET-SEQ18 | Bounds and fault handling | Bounded sequence counters and no reordering allocation |
| NET-SEQ19 | Size verification | Check sequenced metadata with maximal scalar examples |
| NET-SEQ20 | Ownership and verification | Narrow Match route and sequence owners |

## 3. Decisions

### 7.22.1. Route ownership (NET-SEQ01)

**Принято:** Alternatives: payload recipient/sender, global message bus, explicit route binding. Choose binding-based routing: Match resolves an observed Core endpoint under current group/operation to canonical Session seat and eligible capability. Outbound owner selects current destination from private binding table, not a wire address. Guest verifies expected creator/authority against observed binding; host local uses composed Local Transport capability. No peer forwarding, broadcast, sender role or fake SDK IDs. Solo direct Game; preparation local intent port per 7.17 unchanged.

Основания: 7.3/5/6/13/17/19.

### 7.22.2. Route contexts (NET-SEQ02)

**Принято:** Resolve B0/B1 initial request/txn and Q0/Q1 resume request/txn against actual provisional/eligible exact endpoint, SessionId, expected credential and current transaction; L/T/R against committed seat binding and ConnectionGeneration; X inherits exact parent context and transfer lease. T validates StartTxnId, RunId, AuthorityId; R validates current RunId/AuthorityId. EndpointRef and OperationGeneration local only; neither sent nor compared cross-device. Check actual direction/subphase and scope even if IDs match. Never treat a claimed proposed generation as active.

Основания: NET-MSG04/05; 7.13/15/18.

### 7.22.3. Sequence scope (NET-SEQ03)

**Принято:** Compare global per-session counter, per-type/class sequences, one sequence per bound route/direction. Choose latter for reliable ordered logical lane baseline. Match owns send and receive sequence per (SessionId, seat, ConnectionGeneration, direction); host local and remote independent, opposite directions independent. Seq starts at 1, positive safe integer, no wrap. No tick, state revision, authority-wide or player-wide shared sequence. Direction derived from actual role; no sequence-space ID in wire. Do not compare sequences across bindings. New generation starts fresh; old sequence cannot authorize old work.

Основания: 7.6/12/13; NET-PROT context; 7.20.

### 7.22.4. Restricted handshake (NET-SEQ04)

**Принято:** B0/B1 and Q0/Q1 explicitly lack binding sequence: no committed binding yet, exact request/txn/nonce/credential/phase checks and immutable stage replies per 7.15. Retries reuse semantic transaction and stage, no new challenge on duplicate Hello. After commit allow only narrow exact status/receipt/observation exceptions until observation or bounded txn lifetime; no arbitrary bootstrap on admitted route. AdmissionObserved/ResumeObserved stay B1/Q1. L/T/R/X seq required; no peer-selected alternate space. This refines 7.20/21 envelope, prevents provisional counter reset from granting permission.

Основания: NET-ADM06/09/10/11/19; NET-MSG04; 7.21.

### 7.22.5. Sequence lifetime (NET-SEQ05)

**Принято:** Use same direction counter throughout a committed binding across L/T/R and transfer X; first host LobbySnapshot after AdmissionObserved uses host→guest seq1, first eligible guest LobbyObserved uses guest→host seq1. Host local runtime pair starts independent sequence at 1 when bound; pre-run local Session intent has no wire sequence. Recovery new binding uses fresh seq1 only after committed rebind and applicable ResumeObserved; Q replay window remains exact and bounded. Safe startup abort returns to same binding counters, not reset; publication epoch or tick changes do not reset. Same proven endpoint repair retains counters; new generation only on authorized rebind, not arbitrary gap reset. Exhaustion close/recover by policy, never wrap.

Основания: 7.11/13/15/17/18.

### 7.22.6. Envelope refinement (NET-SEQ06)

**Принято:** Retain 12-byte frame header and codec1; JSON body for L/T/R/X is {seq,context,payload}, positive safe integer seq root. B/Q body exactly {context,payload}. Context kind literal, X has kind X and exact parent L/T/R context, transferId, purpose (no duplicate fields); transferId repeated in payload prohibited, parentRef in manifest and owner ledger, not every chunk. For chunk type903 same sequenced metadata shape plus raw bytes per 7.21. No generic ack, sender address, priority or timestamp field. 7.20 logical X field refinement and 7.21 body shape refinement explicit; final schema 7.49.

Основания: NET-MSG03/04/20; NET-SER02/05/13.

### 7.22.7. Dispatch ordering (NET-SEQ07)

**Принято:** Choose enqueue without final seq; owner selects causal eligible item, verifies context, prepares exact candidate seq=nextSend and encodes within cap; single serialized dispatch for direction. If Core offer synchronously rejects with no acceptance, candidate seq not published/consumed, may reuse number for another eligible item (retry policy separate). On accepted offer advance nextSend exactly once synchronously, record local ticket link, even if later settlement notHandedOff/indeterminate; no callback reentrancy. No sequence assignment to superseded/expired unsent work. Count actual encoded bytes and charge accepted work until release. If encoding fails before offer no consumed seq.

Основания: NET-TR06/14; 7.12 causality and custody; NET-SER16.

### 7.22.8. Accepted failure (NET-SEQ08)

**Принято:** If accepted ticket later settles notHandedOff, a definite missing seq is possible even if no remote side effect; if indeterminate, delivery unknown. Both mark ordered route continuity suspect, stop new ordinary dispatch, invalidate eligibility and use owner failure policy; do not skip, reuse, retransmit old seq or send later control past unknown hole as recovery guarantee. Already accepted later bytes cannot be recalled; receive gap fails closed. localComplete not receipt or proof contiguous remote observation. No automatic replay. Same-context repair only if continuity remains demonstrable and no accepted unresolved hole; otherwise close or explicit new eligible binding via 7.42. Lobby terminal replacement closes; startup committed fault closes before gate. Actual unfinished tasks remain charged.

Основания: NET-TR06/14; NET-LIFE11/12/15; NET-DEL04; 7.17/18.

### 7.22.9. Receiver high-water (NET-SEQ09)

**Принято:** Initialize expectedReceive=1 for committed binding direction, independent from feature owner state. After valid header/schema/current observed binding, compare seq: equal -> eligible structural sequencing transition; lower -> stale/duplicate no dispatch; higher -> gap, stop route and report explicit protocol continuity failure (no synthetic fill or future buffering). Do not allocate based on gap magnitude. Receiver high-water only advances for structurally valid current-binding exact-next frame accepted into bounded owned dispatch processing, not on schema/context fault or queue overflow. Invalid expected frame causes route fault rather than silently skipping; no later mutation after fault. Receiver counter not semantic commit/ACK. Need actual adapter ordered-lane conformance; if failed reserve adapter review 7.47.

Основания: NET-TR05/07; 7.12; NET-PROT09/10.

### 7.22.10. Phase transition and stale work (NET-SEQ10)

**Принято:** After binding sequence guard, allowed contract-specific semantic denial/no-op (old consent, notActive, stale request, explicitly retired publication/txn) consumes the valid ordered frame and returns bounded result or silent stale per registry, not effect. Malformed, wrong origin/binding, unauthorized type/direction or unexpected phase is fault/drop per policy, cannot silently create same-binding hole; if exact-next invalid protocol on current route fault that route. Only explicit narrowly defined late receipt/status/stale context tombstone rules can consume without mutation. At dispatch recheck owner generation/phase/binding and dependencies; if revoked, discard queued work without effect, do not rewind already consumed seq. No seq advance from old generation or unrelated route. Queue full faults reliable route; no silent drop.

Основания: NET-ID14/17; NET-LOB12/13/15; NET-START13; 7.19–21.

### 7.22.11. Duplicates and retries (NET-SEQ11)

**Принято:** Distinguish duplicate wire seq (<expected) dropped without effect/ACK amplification from application retry of same request/command/txn using new bound seq and exact semantic content. Bootstrap retries use same B/Q transaction without seq. Owner ledger returns prior immutable result/status or defined no-op; conflicting same semantic ID/fields fault, never repeats effect. Compare approved normalized semantic fields excluding current seq and route-local metadata, not raw JSON order. Exact retention, high-water and retry eligibility 7.23/29. No transport retry of same accepted seq, no new request ID to resolve uncertain outcome.

Основания: NET-ADM11/12; NET-LOB13; NET-START20; NET-SER05.

### 7.22.12. Request correlation (NET-SEQ12)

**Принято:** RequestId canonical random16 bytes, scoped by SessionId, seat, request family/operation lifetime (lobby mutation additionally current binding context). Transaction IDs independent for admission/start/recovery, CommandId scoped run+semantic participant independent of route generation for dedup, StateRef recipient/run/publication epoch, TransferId parent/purpose/sender/recipient, probeId current route and clock sample. No universal MessageId or independent CorrelationId string required: response echoes exact typed request/txn/state/transfer/probe reference defined by registry. No unsolicited reply creates pending request; bounded lookup only. Do not match on sequence/tick/label alone. Command representation final 7.27–29.

Основания: NET-ID06/13/17; NET-MSG20; 7.20.

### 7.22.13. Request lifecycle (NET-SEQ13)

**Принято:** Match owns bounded pending request context, exact expected reply types, deadlines, actual route and semantic ID. Local Core ticket opaque, never sent. Before offer known not accepted vs accepted uncertain vs remote validated receipt vs semantic admission vs committed outcome vs observed result tracked separately. Resolve pending only matching expected sender/context/reply/ref and permitted transition; duplicate terminal receipt idempotent, unknown or mismatched response not success. Timeout after possible handoff unknown, never fabricate rejection. Status queries reference existing ID and must not allocate new effect. Exact retry/retention budgets 7.23; no infinite pending map.

Основания: NET-TR06; NET-ADM10/12; NET-LOB13; 7.19/20.

### 7.22.14. ACK model (NET-SEQ14)

**Принято:** Reject global seq ACK as semantic success or default reliable resend protocol. Use AdmissionObserved/StartObserved/LobbyObserved/StateObserved/TransferCompleted/CommandAdmission/CommandResult and exact status contracts, each defines evidence and scope. No generic new ACK ID or ACK-of-ACK loop; receive high-water local diagnostics not wire permission. StateObserved only complete validated applied scoped state, TransferCompleted only exact verified bytes, StartObserved exact lifecycle decision not active, CommandResult actual authority outcome not transport completion. Missing evidence does not imply failure; no global acknowledgment that authorizes arbitrary delta or result eviction.

Основания: 7.15/17/18/20/21; NET-DEL02.

### 7.22.15. Causality (NET-SEQ15)

**Принято:** Owner maintains bounded dependency facts, not arbitrary peer-specified DAG. AdmissionObserved before normal LobbySnapshot; LobbyObserved current consent before Ready; StartPrepare and complete scoped tick0 before Prepared; both Prepared before commit; both Observed before activation offers; RunActivated offered before later same-route state/result, both offers accepted before authority first step. TransferAccepted before chunks; exact complete verified content before semantic apply; Delta requires exact compatible applied baseline; resume commit/rebind and full refresh before regular gameplay. A message may be received early on opposite direction despite outbound order; legitimate notActive rejection per 7.18. No priority bypass, no global ordering across routes or clocks.

Основания: NET-DEL04; NET-START10–14; 7.15/17/20.

### 7.22.16. Publication freshness (NET-SEQ16)

**Принято:** Sequence only transport-protocol frame order. StateRef and completedTick/PublicationEpoch current authorized recipient and run distinguish fresh logical state, same-tick publications, restored epoch or stale queued snapshot. LobbyRevision/config/roster/readiness epoch separate; input stream revision and command scheduling separate. An exact-next seq can contain stale semantic data and must not overwrite newer state. No inferred destruction from missing scope, no old baseline reuse on generation/epoch change unless later explicitly proven; default full refresh. Exact rules 7.28/30–36/42.

Основания: NET-ID13; NET-COMP17; 7.17/20.

### 7.22.17. Recovery fencing (NET-SEQ17)

**Принято:** On committed rebind fence old actual endpoint, generation, pending wire queues and sequence space; new route starts seq1 after authorized observation, recovering-only until scoped sync and agreement. Do not replay old queued bytes, reset Game time or erase already committed command dedup/outcomes scoped to same surviving run/participant. Pending semantic requests may resolve only via explicit status/recovery contract, not stale reply on old route. Old publication bases invalidated according to 7.36/42. No host migration, no reload recovery, no replacement guest. Initial unresolved admission and terminal lobby replacement close. Same-context temporary repair does not reset sequence; gap/uncertain accepted send blocks blind resume.

Основания: NET-ID16/17; NET-ADM18/19; NET-LOB16; 7.42.

### 7.22.18. Bounds and fault handling (NET-SEQ18)

**Принято:** No gap buffer baseline, one local send and receive cursor per direction of current binding plus at most one provisional candidate transaction. Current queue budget 256KiB/256 outbound and 128KiB/128 complete receive, no extra unbounded validated queue; tickets/ledgers bounded by ownership. Candidate seq uses safe max 9007199254740991, terminate before increment beyond safe range (last value reserved as exhaustion fence, usable 1..MAX_SAFE_INTEGER-1). Never let attacker jump cursor or create stream by arbitrary key. Safe fault codes seqGap, staleSequence, sequenceExhausted, invalidContext, continuityUnknown; bounded diagnostics aliases/counts, no raw IDs/secret. Specific replies only allowed current route and no error loop.

Основания: 7.12/19/21; 7.46.

### 7.22.19. Size verification (NET-SEQ19)

**Принято:** Static UTF-8 arithmetic for bound R and startup X metadata with max 16-digit seq/generation, 22-char IDs, parent T and transferId, purpose and chunk index/offset. No extra generic CorrelationId field, dedup refs only once. Compare to 512B metadata, 4KiB chunk, header12+prefix2+raw3072. B/Q unchanged, 7.21 Hello/Challenge 988/901B examples. Ordinary frame seq adds up to 23 ASCII bytes with minified root field (comma plus key and colon plus 16 digits). Final exact schema and purpose enums may alter size; 7.24/49 require actual maxima. Not implementation or runtime tests.

Основания: NET-SER13/18; 7.20.

### 7.22.20. Ownership and verification (NET-SEQ20)

**Принято:** Match protocol routing owns lookup and current context guard; sequence ledger owns ordered dispatch/receive cursor; feature owners own semantic correlation/outcomes and causal predicates; scheduler uses injected route/sequence ports; Core owns neutral ticket and actual technical origin. Game receives only semantic command/read/apply, no seq/ack/context. Candidate match/protocol/routing, sequencing, correlation and existing feature owners, exact tree7.50. Test sequence reject/accept/settle, gap/duplicate, old binding/epoch, semantic replay and partial activation, metadata size, local/remote parity. No source, runtime tests or dependency changes. Next 7.23.

Основания: 7.5/6/19/20/21; NET-REQ24.

## 4. Route and envelope

```mermaid
flowchart TD
 C[Core observed endpoint and owned bytes] --> M[Match current group and binding lookup]
 M --> V[Registry direction and context validation]
 V --> S[Bound sequence or restricted txn guard]
 S --> Q[Bounded dispatch with recheck]
 Q --> H[Specific feature owner]
 H --> G[Game semantic API when permitted]
```

Actual source capability derived locally, never from wire. No destination string or role in message. Host/guest endpoint refs differ. Host-local creator pre-run Session intent uses trusted narrow local owner port; runtime Local Transport encoded path equivalent to remote. Solo no protocol.

| Variant | Required context | Sequence |
| --- | --- | --- |
| B0 | kind, sessionId, requestId | absent |
| B1 | B0 facts, admissionTxnId | absent |
| L | kind, sessionId, connectionGeneration | required |
| T | L facts, startTxnId, runId, authorityId | required |
| R | kind, sessionId, connectionGeneration, runId, authorityId | required |
| Q0 | kind, sessionId, runId, authorityId, requestId | absent |
| Q1 | Q0 facts, recoveryTxnId | absent |
| X | kind X, exact parent L/T/R, transferId, purpose | required, parent's binding space |

Explicit refinement of NET-MSG04 and NET-SER05/13: B/Q body {context,payload}; bound L/T/R/X body {seq,context,payload}. 12-byte header unchanged; no new header field. Header selects type and allowable variant. X uses nested exact parent discriminant, transferId/purpose once, parentRef in authorized manifest/ledger, not every chunk. Registry 7.20 transfer payload field lists were logical, do not duplicate context transferId. Type903 metadata same bound JSON shape followed by raw chunk bytes. Parent phase/direction and admitted transfer determine permission. No generic correlation field or ACK flag. Actual final schema 7.49, all incomplete/reserved registry entries remain disabled.

## 5. Sequence spaces and send/receive transition

Conceptual internal types, not implementation:
```ts
interface iRouteSequenceCursor {
  readonly nextSend: number;
  readonly expectedReceive: number;
}
type tSequencedBody<C, P> = {
  readonly seq: number;
  readonly context: C;
  readonly payload: P;
};
```

Each side owns cursor pair for one current binding, directional keys derived from SessionId+seat+ConnectionGeneration+direction. Counter values 1..9007199254740990; 9007199254740991 reserved exhaustion fence. No wrap or reset within same binding. Initial B/Q request/txn only, same observed route and narrow exact stage exceptions; ordinary sequenced traffic starts after AdmissionObserved/ResumeObserved. Host local pair independent, lobby local intents no seq. Same endpoint repair retains cursors if continuity not suspect. New authorized binding new counters; old queued bytes fenced. T→R and cancelled T→L preserve same cursor. PublicationEpoch/tick independent.

```mermaid
sequenceDiagram
 participant S as Match scheduler
 participant C as Core
 participant R as Receiver Match
 S->>S: eligible item; tentative next seq N
 S->>C: offer encoded bytes N
 alt synchronous rejection, no accepted work
 C-->>S: rejected
 S->>S: N remains next, no accepted bytes
 else accepted
 C-->>S: ticket
 S->>S: consume N, advance nextSend
 C->>R: if delivered, actual observed endpoint
 R->>R: exact expected N and current binding
 R->>R: bounded owned queue and advance receive cursor
 Note over C,S: settlement localComplete / notHandedOff / indeterminate
 end
```

Core accepted failure after acceptance never reuses sequence, even proven notHandedOff. Stop ordinary dispatch and mark continuity suspect; no blind continuation over missing N or automatic same-seq retry. Already accepted work may arrive, cannot recall. If exact continuity cannot be proven, close or new eligible binding only via recovery policy. Do not assume one in-flight SDK call is proof remote contiguous delivery. Same-context interruption before any uncertain accepted frame may resume retaining cursors under 7.11/42, not reset. No guarantee actual SDK ordering until conformance test; reserve raw/PeerJS decision at 7.47 if fail.

| Receive case | Cursor | Semantic effect |
| --- | --- | --- |
| actual current binding, valid frame seq==expected | advance only after bounded ownership | dispatch if authorized; recheck current owner |
| valid current frame seq<expected | unchanged | drop duplicate/stale, no repeated handler |
| valid current frame seq>expected | unchanged, continuity fault | no buffering or jump |
| invalid exact-next frame / queue overflow | unchanged, route fault | no mutation or later silent skip |
| old group/endpoint/generation | unchanged current cursor | reject/drop, no stale effect |
| valid exact-next, known semantic denial/no-op | advance as normal | explicit bounded denial/no-op per contract |
| exact-next explicit retired context tombstone | advance only if registry permits stale discard | no stale mutation |
| validated queued unit after revocation | no rewind | discard at dispatch; no effect |

Structural sequencing and semantic acceptance are different. Unknown direction/type or unauthorized phase not a legitimate semantic denial. If current binding invalid expected frame, fault instead of silently consuming. Legitimate early gameplay after partial activation may be denied notActive only under 7.18 authorized error contract. No generic allow-late rule; exact exceptions finalized 7.49. Rate/queue constraints remain. Gap baseline no reorder buffer or application retransmit old sequence, because selected transport must provide ordered logical lane.

## 6. Correlation and explicit acknowledgement

| Identity | Scope / owner | Used for |
| --- | --- | --- |
| RequestId | Session, seat, operation family and binding where required | exact request/response |
| AdmissionTxnId | initial candidate/current verified route | stage and commit receipt |
| StartTxnId | frozen candidate run | prepare/commit/abort/status |
| RecoveryTxnId | original seat/run and verified candidate | rotation/rebind/status |
| CommandId | run and semantic participant | effect dedup across binding replacement |
| StateRef | recipient/run/publication epoch | exact state observation/base |
| TransferId | parent/purpose/sender/recipient | manifest/chunks/verified receipt |
| ProbeId | current route and clock sample | probe/reply |
| Core ticket | local endpoint owner only | local settlement |
| seq | current committed binding direction | frame order only |

No standalone universal CorrelationId or MessageId required. Specific response echoes typed reference and validates expected sender, stage/context and pending lookup; no arbitrary map allocation or matching by tick. CommandId exact representation/sequence fences 7.27–29; other RP request/txn IDs use 128-bit canonical random IDs where already selected. Never blindly mint new ID for uncertain outcome. Same request with fresh seq is semantic retry, not duplicate wire frame; compare canonical approved semantic fields independent of seq and JSON order. Exact semantic retention, replay fences and status 7.23; old generation does not clear command outcome history.

| Receipt | Evidence (not inferred stronger fact) |
| --- | --- |
| Core accepted/localComplete | local custody/handoff only |
| AdmissionObserved | guest observed exact admission commit |
| LobbyObserved | exact authorized baseline applied |
| StartPrepared | actual local candidate ready, exact initial state |
| StartObserved | observed start lifecycle commit, not active tick |
| StateObserved | validated complete scoped state applied |
| TransferCompleted | complete bytes verified, not Game application |
| CommandAdmission | explicit external/Game queue acceptance or denial |
| CommandResult | actual semantic outcome as specified, P11 when committed |

No generic cumulative sequence ACK, ACK-of-ACK loop or automatic retransmission from gap. Pending request bounded under owner deadline, exact expected reply set and current route. Unsolicited/unknown reply does not create pending state. Timeout after possible handoff unknown, not rejected. Existing status requests query same operation, no new effect. No claim honest peer actually applied based only on acknowledgement. 7.23 chooses exact reliability/dedup/expiry. 

## 7. Causal and recovery rules

- Causal eligibility precedes priority and sequence assignment. AdmissionObserved→LobbySnapshot→current consent observed→Ready; scoped tick0→StartPrepared both→StartCommitted→StartObserved both→RunActivated offers→authoritative runner. Same-route activation unit must precede later state/results. Opposite direction and different player routes have no global sequence; partial activation may yield early intent denied notActive.
- TransferAccepted precedes chunk dispatch; verified complete bytes precede semantic decode/apply; StateObserved separately establishes exact applied baseline as policy later. Delta disabled until 7.32/49. No arbitrary peer-defined dependency graph.
- Semantic freshness checks independent: LobbyRevision/config/roster/ReadyEpoch, stateRef/publicationEpoch/completedTick, input revision, command scheduling. Exact next seq can carry stale data, no rollback or arbitrary skip. Per-recipient scope, unknown != destroyed.
- Committed rebind fences old actual endpoint and generation, cancels old queued wire work, starts fresh sequence after eligible ResumeObserved; keep same surviving run/authority and semantic dedup/outcome. Scoped full refresh and recovery agreement before gameplay. Do not clear Game history or replay old commands. No host migration or reload recovery; terminal lobby replacement closes. Same context repair retains sequence and only proceeds when continuity evidence sufficient.
- Cursors and route lookup bounded by actual admitted bindings and one provisional transaction; no arbitrary streams or gap allocation. Shared pending256KiB/256 and receive128KiB/128 remain; validated queue counted, no extra unbounded work. Safe reason categories seqGap/staleSequence/sequenceExhausted/invalidContext/continuityUnknown candidate. No error reflection, raw IDs, secrets, or negative-reply flood. Exact owner failure policy 7.41–46.

## 8. Static size checks

Synthetic maximum scalar examples using minified ASCII JSON. Seq/generation 16 digits; IDs 22 chars; startup parent T includes startTxnId/runId/authorityId; X includes transferId and purpose; payload includes chunkIndex=1365 and offset=4194303 (independent scalar ceiling examples, not a valid paired final chunk). No duplicated transfer ID or arbitrary parentRef in chunk.

| Sample | Metadata B | Whole chunk with raw3072 B |
| --- | ---: | ---: |
| startup initialState | 366 | 3452 |
| run recoveryState | 329 | 3415 |
| metadata cap | 512 | 3598 |

Seq root member adds at most 23 ASCII bytes to minified existing object. Both sample metadata under512, full chunks under4096. 7.21 B/Q Hello/Challenge example 988/901 bytes unchanged, no seq on restricted messages. Final metadata and all actual maximal payload schemas not established; 7.24/49 verify exact purpose/context and actual encoder. No runtime encoding/decoder test, just JSON length arithmetic.

## 9. Ownership and verification

| Owner | Responsibility |
| --- | --- |
| Core | observed technical origin, neutral bytes/tickets, actual release |
| Match routing | current binding lookup and exact direction/context |
| Match sequencing | tentative send seq, receive cursor, continuity fault |
| Match scheduler | causal eligible dispatch and caps, no accepted recall |
| Feature owners | typed correlation, semantic dedup/status and domain effects |
| Game | semantic command/admission/commit, no sequence or ACK |
| App | scoped status/outcome only |

Candidate match/protocol/routing, sequencing, correlation and existing owner modules, injected narrow ports, no new root area/import edge, final tree7.50. No source files. 

| Scenario | Required later oracle |
| --- | --- |
| local/remote and both directions | independent counters |
| B/Q retries and observation | exact txn, no ordinary seq before commit gate |
| coalesced unsent item / rejected offer | no consumed seq |
| accepted notHandedOff/indeterminate | fence route, no skip/reuse |
| exact-next/duplicate/gap | ordered accept, drop or fault |
| invalid expected frame / overflow | no later silent mutation |
| lobby/start/run/abort transition | same cursor lifetime |
| old generation or stale queued item | no current effect |
| semantic retry with fresh seq | prior outcome, no duplicate effect |
| wrong reply context/unsolicited reply | no false success or pending allocation |
| lost commit/ACK | unknown or existing evidence, not new operation |
| activation and transfer dependencies | no priority bypass |
| state epoch or old readiness | independent freshness guards |
| same-context repair / rebind | retain or authorized reset, no old queue replay |
| maximum seq and metadata | bounded numeric and actual encoded size |
| actual RTC/Local and Solo | ordered adapter evidence, no Solo codec |

No actual runtime tests. 7.23 reliability and ledger policy, 7.24 queue/transfer, 7.25–44 feature semantics, 7.47 actual adapter and resource gates, 7.49 final registry and 7.51 tests. No approved profile or actual network proof.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-SEQR01 | Payload route or claimed sender selects authorization | Critical | 7.45/51 | actual binding lookup |
| NET-SEQR02 | Sequence shared across host local and remote or opposite directions | Critical | 7.51 | independent cursors |
| NET-SEQR03 | Bootstrap counter reset grants committed capability | Critical | 7.42/45 | restricted B/Q txn |
| NET-SEQR04 | Lobby/start/run resets current sequence | Critical | 7.51 | same-binding lifetime |
| NET-SEQR05 | Queue assigns seq before coalescing creates artificial gap | Critical | 7.24/51 | dispatch-time assignment |
| NET-SEQR06 | Synchronous rejected offer consumes seq | Critical | 7.51 | tentative candidate only |
| NET-SEQR07 | Accepted uncertain/notHandedOff sequence reused or skipped | Critical | 7.23/42/51 | continuity fence |
| NET-SEQR08 | Local completion treated as remote sequence ACK | Critical | 7.23/51 | separate evidence |
| NET-SEQR09 | Gap causes unbounded buffer or cursor jump | Critical | 7.46/51 | fail closed |
| NET-SEQR10 | Invalid exact-next frame silently skipped | Critical | 7.45/51 | fault current route |
| NET-SEQR11 | Duplicate wire seq repeats handler effect | Critical | 7.23/51 | drop before dispatch |
| NET-SEQR12 | Fresh seq retry duplicates semantic command | Critical | 7.23/29 | semantic dedup |
| NET-SEQR13 | Request correlation matches wrong seat/txn/context | Critical | 7.45/51 | typed scoped lookup |
| NET-SEQR14 | Unsolicited response creates request state | Critical | 7.46/51 | bounded existing lookup |
| NET-SEQR15 | Timeout represented as known failure or new operation | Critical | 7.23/29 | unknown outcome |
| NET-SEQR16 | Generic ACK interpreted as Game commit or applied base | Critical | 7.23/32 | explicit evidence |
| NET-SEQR17 | Priority jumps mandatory dependency | Critical | 7.24/51 | causal eligibility |
| NET-SEQR18 | Partial activation interpreted as both players ready | Critical | 7.18/51 | early intent denial |
| NET-SEQR19 | Sequence mistaken for tick or state freshness | Critical | 7.30/36 | independent epoch and refs |
| NET-SEQR20 | Rebind erases semantic committed outcomes | Critical | 7.23/42 | run participant ledger |
| NET-SEQR21 | Same-context repair resets counters despite hole | Critical | 7.42/51 | no blind reset |
| NET-SEQR22 | Late queued work mutates revoked context | Critical | 7.44/51 | dispatch recheck |
| NET-SEQR23 | Seq overflow or arbitrary stream key allocation | Critical | 7.46/51 | bounded safe integer and spaces |
| NET-SEQR24 | Chunk metadata exceeds 512B after final fields | Critical | 7.24/49 | max encoded fixture |
| NET-SEQR25 | Protocol sequence included in Game domain contract | Critical | 7.48/50 | dependency audit |
| NET-SEQR26 | No reorder baseline fails actual SDK conformance | High | 7.47/51 | physical adapter gate |
| NET-SEQR27 | Synthetic arithmetic described as complete schema proof | High | 7.49/52 | explicit limits |
| NET-SEQR28 | Design decisions presented as runtime test evidence | High | 7.51/52 | separate test results |

All open. Earlier NET-MSGR/SERR/DELR/IDR and other risk records retained.

## 11. Handoff

20 decisions, 28 risk records (25 Critical, 3 High). Selected binding-based routes, single ordered sequence per committed binding direction, B/Q exact transaction correlation without seq, dispatch-time tentative seq and acceptance consumption, strict gap fault, independent semantic correlation and explicit evidence. Refines NET-MSG04 and NET-SER05/13 with seq root and X parent context. Exact reliability ledger/retry, schema/metadata maxima, same-context continuity evidence, actual adapter conformance and runtime tests open. Next 7.23 — Reliability & Idempotency. No implementation, dependencies, prototypes, provider activation, deployment, Blind writes or stage8.
