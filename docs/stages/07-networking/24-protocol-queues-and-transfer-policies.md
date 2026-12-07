# Rivet Paradox — Protocol Queues & Transfer Policies

## 7.24 — Protocol Queues & Transfer Policies

**Date:** 2026-12-07  
**Status:** protocol scheduling and transfer baseline; actual schemas, implementation and feasibility open.  
**Baseline:** djakuzi/build-and-break main 22c46819feece4e69263d9a601763fa70b7e60c9.  
**Plan:** [Networking plan](00-networking-plan.md); [Delivery](12-transport-delivery-and-backpressure.md); [Startup](18-session-start-and-lifecycle.md); [Protocol](19-protocol-architecture.md); [Registry](20-message-contracts-and-registry.md); [Serialization](21-serialization-and-runtime-validation.md); [Sequencing](22-routing-sequencing-and-correlation.md); [Reliability](23-reliability-and-idempotency.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Read RP 7.12/18/20/21/22/23 and plan at baseline; preserve existing 256KiB/256 pending, 128KiB/128 receive, 32KiB/32 critical reserve, 4MiB separate staging/reassembly, 32KiB/s bulk cap and 120s deadline candidates. 7.21 defines 12B header and 3KiB raw chunk, 512B metadata; 7.22 sequencing at accepted offer, no reorder; 7.23 bounded semantic replay fence. [5.16 Serialization](../05-tech-stack/16-storage-and-serialization.md) retains 2MiB Blueprint and 1000 parts/4000 links/depth16 candidate ceilings. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) separates network cadence from Game and recommends measured filtering/compact encoding/adaptation; no fixed RP queue or transfer policy inherited. No new external technical claims; prior pinned Trystero audit and actual ordering/resource gates remain conditional. No runtime tests, source, dependencies, approved provider or deployment.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-QUE01 | Scheduler ownership | Match class policy, neutral Core custody |
| NET-QUE02 | Queue accounting | One aggregate reservation ledger, distinct actual memory |
| NET-QUE03 | Queue unit contract | Immutable work with explicit ownership and eligibility |
| NET-QUE04 | Priority and fairness | Causal-first, per-stream FIFO, bounded class service |
| NET-QUE05 | Pump and wakeup | Bounded deferred processing, one actual SDK call per endpoint |
| NET-QUE06 | Replacement and expiry | Registry-specific, only before acceptance |
| NET-QUE07 | Age and pressure | Hysteresis and explicit escalation |
| NET-QUE08 | Rate shaping | Ordinary and bulk independent buckets, shared path |
| NET-QUE09 | Ingress and work budgets | Bound complete units and validated work together |
| NET-QUE10 | Transfer purpose | Closed purpose policy, no generic file transfer |
| NET-QUE11 | Manifest contract | Reserve before allocation, exact metadata and integrity |
| NET-QUE12 | Transfer identity and replay fence | Bounded ordinal per actual binding direction |
| NET-QUE13 | Chunk framing | Fixed raw3KiB and ordered coverage |
| NET-QUE14 | Transfer scheduling | Lazy one chunk pending, no whole transfer queue |
| NET-QUE15 | Reassembly and verification | Exact bounded allocation, no partial semantic apply |
| NET-QUE16 | Transfer lifecycle | Separate sender/receiver stages and terminal evidence |
| NET-QUE17 | Cancellation and timeout | Absolute deadline and same-transaction evidence, no blind bulk retry |
| NET-QUE18 | Feasibility admission | Distinguish 4MiB memory ceiling from transferable size |
| NET-QUE19 | Ownership and teardown | Resource leases and actual release evidence |
| NET-QUE20 | Verification and block handoff | Static arithmetic/graph and prior contract coverage |

## 3. Decisions

### 7.24.1. Scheduler ownership (NET-QUE01)

**Принято:** Match owns registry-derived priority, deadlines, dependencies, coalescing, rate, transfer and explicit overload; Core owns neutral offer/drain, actual unfinished call and byte ownership. No Core Game/Match import, no SDK object in Match, no new root area. Local and remote common semantics; local not counted as wire bytes. Solo direct Game, no scheduler/codec/transfer. Per-endpoint logical scheduler, shared aggregate host ledger.

Основания: NET-DEL03/05/06/24; 7.19/22.

### 7.24.2. Queue accounting (NET-QUE02)

**Принято:** Maintain aggregate pending outbound <=256KiB and <=256 entries per app including host local/remote, Match queued, encoded/copy stages and actual unfinished Core/SDK accepted logical units. Reserve32KiB/32 entries inside cap exclusively available for P0/P1; P2–P4 collectively <=224KiB/224 entries. P0/P1 may use remaining total. Transfer logical charge atomically at custody, no double count same logical item, charge distinct physical copies separately. Reserve conservatively by registry maximum before encoding if exact size unknown, shrink only after validated actual length. Do not equate logical cap to heap or native bytes. No unbounded promises or tasks.

Основания: NET-DEL06/07/21; NET-SER16.

### 7.24.3. Queue unit contract (NET-QUE03)

**Принято:** Candidate queued record stores local owner/route generation, registry contract, semantic key, immutable authorized payload or bounded source slice ref, creation/deadline, causal prerequisites and charged bytes/count. No final seq before eligible offer, no sender-provided priority, no mutable Game handle. Feature-specific dependencies bounded, no arbitrary peer DAG. A deferred/rejected enqueue has typed local reason; no accepted work silently dropped. Reserve mandatory outcome production before irreversible owner effect where applicable.

Основания: NET-SEQ07/15; NET-REL07/09; NET-PROT registry.

### 7.24.4. Priority and fairness (NET-QUE04)

**Принято:** Select only current eligible work with rate/capacity and prerequisites met. P0 then P1 then P2/P3/P4; nonreplaceable first offers FIFO within semantic stream across class choices. After eight consecutive higher-priority accepted dispatches on an endpoint, serve oldest eligible lower-priority unit if no imminent mandatory deadline, then reset streak; rotate eligible endpoint service across host local/remote. Counter counts accepted offers, not blocked attempts. Fairness cannot override causal order or cap; no starvation guarantee under sustained mandatory overload. Blocked head of nonreplaceable stream blocks successors in that stream, not unrelated eligible route. No polling spin.

Основания: NET-DEL04/05; NET-REL05; NET-SEQ15.

### 7.24.5. Pump and wakeup (NET-QUE05)

**Принято:** One coalesced wakeup on enqueue, capacity, settlement, dependency/time eligibility or owner change; no callback directly steps Game. Candidate per pump <=32 accepted/attempted units and <=64KiB attempted encoded work, count rejected attempts too; same ingress drain limits; separate CPU time measurement, no claim of frame budget. Recheck current generation before dispatch, rotate across endpoints; capacity rejection schedules deferred wakeup or finite deadline, no immediate retry loop. At most one actual unresolved SDK action call per endpoint, including expired caller ticket, no parallel workaround. Core offer accepted consumes seq and ordinal once per 7.22/23. Local equivalent bounded deferred custody.

Основания: NET-DEL07/08/19; NET-SEQ07/08; NET-REL05.

### 7.24.6. Replacement and expiry (NET-QUE06)

**Принято:** P0/P1 mandatory nonreplaceable except exact contract-defined duplicate consolidation without losing evidence. P2 replace only complete equivalent desired level for same authorized binding/stream; never discard required neutral/release. P3 replace independent unpublished full projection or explicitly regenerated valid baseline-dependent state; no arbitrary delta discard, mandatory initial/recovery baseline not optional. P4 lazy chunk creation, do not coalesce accepted/required chunks. Unsuitable or expired item explicit local status or resync/fault; accepted bytes never recalled or seq reused. Stale context purge does not imply remote undo.

Основания: NET-DEL03/15/20; NET-REL16/17; NET-SEQ08.

### 7.24.7. Age and pressure (NET-QUE07)

**Принято:** Preserve candidate P0/P1 age250ms escalation not automatic drop, P2 100ms conditional expiry, P3 200ms conditional supersession, P4 500ms scheduling age observation, inline local offer deadline1s candidate. High water128KiB or128 entries, low64KiB and64 entries; enter pressure on threshold, rejected capacity or mandatory age, exit only both low and no unresolved mandatory stall for candidate500ms monotonic. Pause new optional bulk first, coalesce only allowed items, lower future publication cadence (7.37), never change Game rules/tick/scope. Mandatory traffic blocked beyond owner deadline -> interruption/fault, no fabricated success. Initial/recovery mandatory bulk cannot silently be discarded; stall escalates by parent deadline.

Основания: NET-DEL14/16; NET-LIFE09; 7.18.

### 7.24.8. Rate shaping (NET-QUE08)

**Принято:** Per remote direction/peer ordinary token bucket refill65536 B/s cap196608 B; <=262144 encoded B in any1s ideal accounting; initial tokens cap only once per binding, no suspension catch-up beyond cap. Bulk P4 refill32768 B/s cap4096 B, start at most one chunk worth, charge exact full RP frame on Core acceptance, no refund after accepted uncertainty. Transfer controls P0 charged ordinary. Both use common scheduler/native congestion; no borrowing bulk to bypass ordinary and no critical bypass. Long-run combined candidate <=96KiB/s app encoded (not physical wire rate or guaranteed capacity), bulk pauses first on pressure. Local no artificial wire shaping, shares memory/CPU caps. Actual receive adversarial limits 7.46.

Основания: NET-DEL13/17; NET-REQ22.

### 7.24.9. Ingress and work budgets (NET-QUE09)

**Принято:** Core technical gate current eligible origin and size, copy actual span only with reservation. Complete receive queue <=128KiB/128 entries aggregate; charge same logical unit through validated dispatch ownership until processed, no extra unlimited queue, decoded objects and scanner/validation temporaries actual measured separately. Drain <=32 units/64KiB per pump, preserve arrival and strict seq; reliable overflow explicit route fault, not discard next then continue. Preadmission2KiB, ordinary8KiB, LobbySnapshot4KiB, TransferChunk4KiB incl header; SDK 4MiB receive reservation separate defense-in-depth, no SDK bulk for normal RP. Invalid units bounded reject/fault, no arbitrary error reflection.

Основания: NET-DEL09/11/19; NET-SER15; NET-SEQ09.

### 7.24.10. Transfer purpose (NET-QUE10)

**Принято:** InitialState parent T authority→player only before Prepared; FullState parent R authority→authorized player when explicitly needed and eligible; RecoveryState parent R authority→recovering player before activation; Blueprint candidate disabled until domain permission and direction specified 7.35/49, preserve <=2MiB raw and import limits 5.16. No transfer in B/Q or lobby baseline, no native checkpoint, arbitrary URL/file/script, delta bulk baseline or guest world write. Content exact purpose-specific UTF8 JSON DTO, codecVersion1, no compression. Parent stateRef/context/scope chosen by owner; validate before manifest and before apply. Inline preferred if fits; no partial apply or silently omitted required facts.

Основания: NET-MSG13; NET-SER13/14; NET-START06; 6.27.

### 7.24.11. Manifest contract (NET-QUE11)

**Принято:** Refine registry901 X context contains parent L/T/R restricted by purpose, transferId and purpose once. Payload transferOrdinal, parentRef, contentCodecVersion=1, totalBytes, chunkPayloadBytes=3072, chunkCount, contentDigest. Positive safe bounded integers, totalBytes<=purpose and aggregate cap, chunkCount=ceil(totalBytes/3072), <=1366 for4MiB. Digest SHA256 exact content bytes canonical Base64URL43; manifestDigest domain-separated JCS of validated context+manifest payload excluding seq, no hidden values or credentials. ParentRef exact state/authorized operation reference, no generic object. Receiver validates actual route, current parent, scope, count/size/rate/deadline and reserve before allocate; no sender absolute clock trust. TransferAccepted echoes exact manifestDigest, permission not receipt or apply. Exact state/Blueprint ref shape 7.31/35/49.

Основания: NET-MSG13; NET-SEQ06; NET-SER13/14; NET-COMP13.

### 7.24.12. Transfer identity and replay fence (NET-QUE12)

**Принято:** One active transfer per endpoint direction, one aggregate outbound source and one aggregate inbound content reservation per app baseline (stricter than independent 4MiB pools across multiple transfers). Independent 4MiB source and 4MiB reassembly ceilings, separate from queue, not total heap. Add transferOrdinal positive safe integer in manifest payload, allocated at first accepted manifest offer, per committed binding direction, next exact ordinal required for new manifest, no wrap. Receiver consumes eligible structurally valid new ordinal on admission or explicit rejection under owner guard; highWater retained binding lifetime, exact active/last terminal ref+manifestDigest replay returns evidence without allocation; older unknown manifest never reopens. TransferId random16-byte nonce distinct, chunks/status resolve exact active or retained terminal ref only, no allocation from unknown ID. Same-context repair retains fence; authorized new binding new ordinal space, old contexts fenced. Semantic parent state/operation dedup survives where relevant. No new manifest retry with new ordinal to resolve unknown prior result.

Основания: NET-REL03/06/17; NET-SEQ05/17; NET-DEL10/12.

### 7.24.13. Chunk framing (NET-QUE13)

**Принято:** Type903 body metadataLength uint16 BE + strict JSON {seq,context:X,payload:{chunkIndex,offset}} <=512B metadata + raw bytes. Frame header12, total<=4096. Index zero-based, offset=index×3072 (checked), exact length min(3072,totalBytes-offset), 0<=index<chunkCount. No padding, empty chunk, overlap, sparse ranges or arbitrary allocation. All chunks same admitted manifest/context, accept next expected index only; identical duplicate earlier index compares exact already retained range, no effect, conflict faults; higher index gap faults transfer/route according to owner, no reorder/bitmap unbounded list. Once verified/retired no chunk can reopen or reapply; retained terminal status only. Strict wire seq remains separate.

Основания: NET-SER13; NET-SEQ06/09; NET-REL17.

### 7.24.14. Transfer scheduling (NET-QUE14)

**Принято:** Retain immutable encoded source under 4MiB aggregate staging, produce at most one unpublished chunk per active outbound direction plus one actual unfinished offer; chunk logical charge inside pending cap, source remains separate. Only after TransferAccepted and current parent eligibility; generate next chunk at eligible scheduling opportunity, no application ACK per chunk, ordered channel required. Control may interleave before next acceptance, never preempt handed-off/native buffered bytes. Sender retains source until verified TransferCompleted or terminal cleanup actual release, not local send completion. Local startup source first candidate then remote, never block critical dependency by unrelated optional transfer. No SDK bulk and no eager thousands of promises.

Основания: NET-DEL08/10/12/17; NET-START07.

### 7.24.15. Reassembly and verification (NET-QUE15)

**Принято:** Receiver reserves declared total bytes under aggregate cap then allocates owned buffer (failure releases reservation or quarantines unresolved task). Copy only validated exact next chunk, retain monotonic received count; no partial Game apply. When complete, verify exact SHA256 asynchronously under current transfer/generation and bounded work, recheck after result, mark verified bytes once and send TransferCompleted exact manifestDigest/contentDigest. Decode strict complete JSON and purpose schema, validate scope and Game compatibility separately before atomic owner apply/factory, StateObserved or semantic result separate. Verified content remains charged until actual consumer release; decoded/Zod/Game candidate and old state separate physical ledger. Digest mismatch/invalid schema explicit fault/reject; completion does not attest honest sender or successful apply.

Основания: NET-SER14/15; NET-REL17; NET-START08.

### 7.24.16. Transfer lifecycle (NET-QUE16)

**Принято:** Sender staged→manifestOffered→accepted→sending→awaitingVerified→completed/cancelled/failed; receiver reserved→receiving→verifying→verified→consuming→released or failed/cancelled. Independent evidence, no distributed atomicity. 901 manifest,902 accepted,903 chunk,904 completed,905 cancel,906 status request,907 status,908 rejected retain IDs. TransferRejected is before reservation or before verified completion on actual failure; after verified bytes semantic rejection separate. Status returns exact active stage or immutable terminal evidence/unknown, not arbitrary missing-range lists. No reply to unknown untrusted ref except safe authorized bounded policy. Terminal ledger last exact manifest/receipt per direction, high-water prevents eviction replay; pending charge until actual release. No generic retransmit chunk or resume offset.

Основания: NET-MSG13; NET-REL12/17.

### 7.24.17. Cancellation and timeout (NET-QUE17)

**Принято:** Candidate absolute120s per owner from sender manifest first accepted/receiver validated reservation, clipped by parent startup/recovery deadline; no reset on each chunk. Before manifest known unsent can cancel locally; after handoff cancel best effort exact context, not remote rollback. Stop generating chunks, fence owner/generation, retain actual outstanding charge until task/release; receiver expiry/cancel releases staged bytes only after actual consumer/task ends. Same current route exact manifest/status retry <=2 at1s/2s within deadline only if continuity intact; no retransmit already accepted chunks or unknown wire seq. If route suspect/changed, retire transfer, no offset resume; later authorized new full scoped publication under parent policy, not blind duplicate effect. Unknown verified outcome remains unknown; semantic owner dedup separate. No undo applied state by late cancel.

Основания: NET-SEQ08; NET-REL12/13/17; NET-START15.

### 7.24.18. Feasibility admission (NET-QUE18)

**Принято:** Before manifest, compute chunkCount and conservative encoded charge using worst 526B overhead/chunk (12+2+512). Remote 32KiB/s cap on full chunk frames, candidate10s margin for permission/verification/control inside120s, require conservative charge/rate <=110s and remaining parent budget minus margin; no guarantee actual path achieves cap. Local bounded CPU/copy and actual deadline, no wire rate formula. If infeasible, explicit tooLarge/deadline/overload or approved future representation; no truncation, no deadline extension by progress. Startup 180s total and 120s initial phase still clip; local work consumes remaining phase time. 7.47 measures and may explicitly revise cap/rate/deadline. Arithmetic §7.

Основания: NET-DEL13/14; NET-START07/15; NET-SER18.

### 7.24.19. Ownership and teardown (NET-QUE19)

**Принято:** Match scheduler owns pending logical work, Core owns accepted bytes/actual tasks, transfer owner source/reassembly and manifest ledger, semantic consumer holds verified content lease until decode/apply/release. Stop producers, fence context, cancel pending/unaccepted, release actual owned stages once; late crypto/decode/copy completions cannot publish and dispose under old owner. Quarantine unresolved SDK group per 7.11, no new group merely because timeout. Count all physical copies, source, reassembly, decoder, Game candidate, SDK reservation, native unknown; no promise 4MiB+4MiB total memory. Safe diagnostics stage/bytes/count/age/rejection/unknown, no raw payload/secret/digest/identity.

Основания: NET-DEL20/21; NET-LIFE18/19; NET-EXEC20.

### 7.24.20. Verification and block handoff (NET-QUE20)

**Принято:** Verify queue reservation and no silent overflow, priority/dependencies/FIFO, tentative seq/ordinal, exact chunk boundaries/digest/replay, timeout/cancel/late tasks, partial activation, local/remote and Solo. Actual SDK inline order/HOL, sustained rates, native allocations, decode/hash costs and W1–W3 feasibility remain hard gates 7.47/51. No new dependencies, prototype, deployment or provider. Network Protocol design complete subject to saved readback; registry still preliminary, feature payloads/final schemas 7.49. Next 7.25 Network Time Architecture.

Основания: NET-REQ24; 7.19–24 plan.

## 4. Scheduler and budget model

| Resource | Candidate limit | Accounting |
| --- | --- | --- |
| pending outbound | 256KiB / 256 entries | aggregate Match/Core/unfinished actual handoff, local+remote |
| reserved Control/Critical | 32KiB / 32 entries | inside above |
| other classes | <=224KiB / 224 entries | also total cap |
| receive/validated dispatch | 128KiB / 128 units | charge through owner processing |
| outbound immutable source | 4MiB, one active source per app | separate logical staging |
| inbound reassembly/verified content | 4MiB, one active content lease per app | separate, retained through semantic consumer |
| actual outstanding SDK call | one per endpoint | including timed-out unresolved task |
| pump | <=32 attempts and <=64KiB attempted encoded work | candidate bounded work, CPU measurement separate |
| SDK maxReceiveBytes | 4MiB | separate SDK reservation, not heap cap |

Reserve logical bytes/count before accepting work; use conservative contract cap until encoded length known. Logical charge moves once across custody; physical copy bytes and objects additionally measured. Feature outcome ledgers 7.23 separate, no unbounded producer. No promise about native bufferedAmount hidden by SDK. Inbound drain preserves reliable order and current seq, overflow faults. Per endpoint FIFO of nonreplaceable semantic streams, choose eligible heads; no global ordering across endpoint directions.

| Class | Priority | Unsent policy | Age candidate |
| --- | --- | --- | --- |
| Control P0 | first eligible | mandatory, exact duplicate only if contract permits | 250ms escalation |
| Critical P1 | next | nonreplaceable FIFO, explicit outcome | 250ms escalation |
| Continuous P2 | next | complete equivalent desired input only | 100ms conditional expiry |
| State P3 | next | independent full or proven regenerated baseline; mandatory initial/recovery not optional | 200ms conditional supersession |
| Bulk P4 | next | lazy ordered chunks, no arbitrary drop | 500ms observation |

P0–P4 scheduler classes distinct from Game phases. No accepted recall. Fairness candidate after eight consecutive higher-priority accepted dispatches serve oldest eligible lower class if no imminent mandatory deadline, rotating endpoints; not SLA under congestion. No bypass of causal prerequisites, rate, reserve or current owner. Blocked stream does not permit successor overtake. One coalesced deferred wakeup, bounded pump, count rejected attempts, no spin. Synchronous rejected Core offer consumes neither tentative seq nor first mutation ordinal; accepted consumes once, subsequent uncertain settlement fences continuity per 7.22. Local same semantic path, not physical shaping. Solo no protocol.

```mermaid
flowchart TD
 A[Authorized producer] --> B[Reserve aggregate count and bytes]
 B --> C[Eligible stream heads]
 C --> D[Causal and current context checks]
 D --> E[Priority / fairness / rate]
 E --> F[Tentative seq and encode]
 F --> G[Core offer]
 G -->|rejected before acceptance| H[Retain or explicit unsent outcome]
 G -->|accepted| I[Consume seq and transfer custody]
 I --> J[Actual settlement and release]
```

Pressure enter >=128KiB or >=128 entries, capacity rejection or mandatory age; leave only <=64KiB and <=64 entries and no unresolved mandatory stall for500ms candidate. Pause optional bulk production first, coalesce only permitted state/input, lower future publication cadence under 7.37. Mandatory initial/recovery work blocked -> explicit parent failure/interruption on deadline, no silent omission. Critical may use reserve, not bypass total or rate. Inline local offer1s candidate separate from end-to-end response.

| Remote direction token bucket | Refill B/s | Capacity B |
| --- | ---: | ---: |
| ordinary P0–P3 and transfer control | 65536 | 196608 |
| admitted P4 chunk frames | 32768 | 4096 |

Charge actual complete encoded RP bytes once on accepted Core offer; no refund on uncertain accepted work. Ordinary ideal envelope <=262144 B in any1s (capacity + rate); long-run combined cap96KiB/s, not physical throughput. Bulk initial burst at most one chunk, no unbounded catch-up after suspend, no borrowing or priority bypass. Common actual path/congestion, no independent physical QoS. Rate caps not guaranteed service. SDK header/native overhead separate. 4KiB at64KiB/s =62.5ms service-equivalent, no HOL bound. Actual receive adversarial rate and native resource protection 7.46/47.

## 5. Transfer contracts

| Purpose | Parent | Direction | Eligibility |
| --- | --- | --- | --- |
| initialState | T | Authority→Player | exact current start before Prepared |
| fullState | R | Authority→Player | authorized current full publication |
| recoveryState | R | Authority→recovering Player | current scoped refresh before activation |
| blueprint | future explicit parent | reserved | disabled until 7.35/49 defines permission and direction |

No B/Q, lobby bulk, generic file/URL, native checkpoint or automatic import. Inline if eligible and fits; no oversized ordinary frame. Content one purpose-specific validated UTF8 JSON DTO, codec1, no compression. Exact public parentRef state/operation schema later. Scope before encoding and before apply. Blueprint <=2MiB plus 5.16 semantic limits, not enabled by name.

Conceptual logical manifest, refinements to NET-MSG13, NET-SEQ06, NET-REL17:
```ts
interface iTransferManifestPayload {
  readonly transferOrdinal: number;
  readonly parentRef: tAuthorizedTransferParentRef;
  readonly contentCodecVersion: 1;
  readonly totalBytes: number;
  readonly chunkPayloadBytes: 3072;
  readonly chunkCount: number;
  readonly contentDigest: tDigest;
}
```
Context X includes transferId/purpose exactly once and current exact T/R parent. ManifestDigest domain-separated SHA256 over normalized JCS of context+manifest payload excluding seq, contentDigest hashes exact assembled bytes. No hidden config/secret. TransferOrdinal independent of wire seq, scoped committed binding direction, first accepted manifest consumes, no reset on same context repair. Receiver exact-next new ordinal, consume on valid admission or bounded explicit rejection; gap fault/recovery, never allocate by arbitrary jump. Retain active and last terminal evidence, older ordinal never newly allocates, stale unknown status not known failure. Same ordinal conflict while retained faults. New generation fresh scope, parent semantic dedup preserved. No new transfer ordinal as blind retry.

| ID | Contract | Payload / evidence |
| ---: | --- | --- |
| 901 | TransferManifest | fields above |
| 902 | TransferAccepted | exact manifestDigest, reservation permission |
| 903 | TransferChunk | chunkIndex, offset, raw bytes (X context) |
| 904 | TransferCompleted | manifestDigest, contentDigest, complete verified bytes only |
| 905 | TransferCancel | safeReason, exact existing context |
| 906 | TransferStatusRequest | exact existing context |
| 907 | TransferStatus | discriminated known stage/terminal evidence/unknown |
| 908 | TransferRejected | safeReason, exact manifest before verified completion |

901/902/904–908 Control, 903 Bulk; caps 2048 and4096 respectively. X direction derived from purpose; reverse receipts only actual recipient; cancel/status allowed exact current counterpart. Status no arbitrary missing range lists or new effect. Retain prior IDs, not runtime enabled until concrete schemas/handlers and owning feature contracts verified. Exact semantic apply evidence separate from TransferCompleted, e.g. StateObserved. After verified bytes semantic failure is owner-specific, not rewrite verified receipt.

## 6. Chunk and transfer lifecycle

Header12 + metadataLength2 + metadata<=512 + raw<=3072. Index zero-based, count ceil(totalBytes/3072), offset=index×3072, exact length min(3072,totalBytes-offset). Validate integer range, actual bytes, current admitted manifest before copy. Only next expected index; earlier duplicate compares actual retained bytes and no effect, conflict faults, forward gap no reorder. No empty chunk/padding/overlap. Retired ref cannot allocate or apply. One unpublished chunk plus one actual unfinished offer per active outbound direction; no eager chunk queue or per-chunk ACK. Permission before chunks, verified coverage and digest before decode/apply. Reserve before exact buffer allocation. SHA256 async generation guard, late result cannot publish. Receiver verified content lease held through actual semantic consumer release; decoded tree/Zod/candidate Game and old state separate actual costs.

```mermaid
stateDiagram-v2
 [*] --> staged
 staged --> manifestOffered
 staged --> cancelled
 staged --> failed
 manifestOffered --> accepted
 manifestOffered --> cancelled
 manifestOffered --> failed
 accepted --> sending
 accepted --> cancelled
 accepted --> failed
 sending --> awaitingVerified
 sending --> cancelled
 sending --> failed
 awaitingVerified --> completed
 awaitingVerified --> cancelled
 awaitingVerified --> failed
 completed --> [*]
 cancelled --> [*]
 failed --> [*]
```
Sender 8 reachable states, 15 permitted edges.
```mermaid
stateDiagram-v2
 [*] --> reserved
 reserved --> receiving
 reserved --> cancelled
 reserved --> failed
 receiving --> verifying
 receiving --> cancelled
 receiving --> failed
 verifying --> verified
 verifying --> cancelled
 verifying --> failed
 verified --> consuming
 verified --> cancelled
 verified --> failed
 consuming --> released
 consuming --> failed
 released --> [*]
 cancelled --> [*]
 failed --> [*]
```
Receiver 8 reachable states, 14 permitted edges. Graphs static, no distributed atomicity. Receiver verified fact remains true even if semantic consumption fails/cancels. Sender completion does not prove apply. Terminal cancellation not remote rollback; actual resource release evidence separate.

```mermaid
sequenceDiagram
 participant S as Transfer sender
 participant R as Transfer receiver
 S->>R: Manifest, current parent and exact size
 R->>R: validate and reserve bounded content
 R-->>S: TransferAccepted
 loop ordered lazy chunks
 S->>R: TransferChunk, exact index and bytes
 R->>R: validate and copy next range
 end
 R->>R: complete coverage and SHA256
 R-->>S: TransferCompleted verified bytes
 R->>R: strict decode / owner semantic validate / apply
 R-->>S: separate state or semantic outcome
```

Absolute candidate120s sender from first accepted manifest, receiver from reservation; clipped by current parent remaining deadline, no remote clock equality, no reset per chunk. Candidate <=2 exact manifest/status retries at1s/2s within deadline on proven continuous route only. No retransmit accepted chunks, no offset resume. On route suspect stop ordinary sends, fence transfer, release actual work under owner; new eligible scoped full publication after recovery only, not blind replay. Cancel best effort, no undo applied state. Source retained until verified receipt or actual terminal cleanup; receiver until actual consumer release. Late tasks disposed, unresolved SDK group quarantine per 7.11. No unbounded ACK wait.

## 7. Feasibility and size arithmetic

Conservative encoded charge C(n)=n+526×ceil(n/3072), excluding ordinary controls/SDK/native overhead. Admission candidate reserve10s inside120s for permission/verification/control; require C(n)/32768 <=110s and remaining parent deadline minus margin, not guaranteed actual throughput. Local no wire cap, actual CPU/copy deadline. Startup local work consumes remaining 120s initial phase; if infeasible explicit rejection/review, no scope loss. 

| Payload | Chunk count | Conservative encoded B | Service-equivalent s at32KiB/s |
| --- | ---: | ---: | ---: |
| 0.25 MiB | 86 | 307380 | 9.38 |
| 1 MiB | 342 | 1228468 | 37.49 |
| 2 MiB | 683 | 2456410 | 74.96 |
| 3 MiB | 1024 | 3684352 | 112.44 |
| 4 MiB | 1366 | 4912820 | 149.93 |
Full4MiB = 1366 chunks, last 1024B, 4912820B conservative encoded, 149.93s excluding ordinary controls/native overhead. Cannot fit 120s at cap even before margin. Arithmetic maximum under110s conservative charge budget 3604480B is 3077428 raw bytes (2.935MiB), 1002 chunks; not recommended target or actual guaranteed admissible state. Reevaluate with actual metadata and measured service 7.47. 4MiB is memory ceiling, not promise transferable maximum. No approved path capacity.

Synthetic ASCII startup manifest fixture with 16-digit seq/generation/ordinal, 22-char IDs/parentRef,43-char digest, max size/count: 565B with header, under2048. Startup chunk metadata sample with actual last index/offset: 366B under512; max full frame3598B under4096. ParentRef actual future schema may differ; sample not final maximum or actual encoder test. No production code.

## 8. Verification and ownership

Match scheduler/transfer owner and feature semantic consumer via narrow ports, Core neutral byte custody, Game semantic DTO and apply only. Candidate match/protocol/queues, scheduler, transfer, existing match/sync and feature handlers; final tree7.50. No new area. Diagnostics bounded bytes/count/age/stage/unknown, no raw secret/content or hidden identifiers. Physical peak includes source, reassembly, SDK reservation, copies, scanner, decoded objects, Game candidate and old state, unknown native. Actual memory/cpu/latency tests required. 

| Scenario | Required later oracle |
| --- | --- |
| local and remote pressure, reserve exhaustion | shared aggregate bound, explicit outcome |
| causal dependency vs priority, same-stream FIFO | no overtaking |
| replaceable unsent vs accepted | no sequence gap/reuse |
| unresolved actual SDK send | one actual call, retained charge |
| malicious ingress/overflow | bounded fault, no silent reliable loss |
| invalid manifest/context/count/digest | no allocation/apply outside reservation |
| replay retired manifest, duplicate/conflict chunk | no allocation/duplicate apply |
| exact final chunk and incomplete transfer | complete coverage only |
| lost permission/completion, cancel/expiry | same txn evidence or unknown, no blind retry |
| late async verification or apply | generation fence and actual release |
| initial state too large/slow | explicit failure before activation |
| Local/Remote/Solo | same applicable semantics, no Solo scheduler |
| actual bulk under loss / W1–W3 | measured HOL, rate, peak memory and latency |

Static graph and arithmetic checks only. No runtime tests, actual provider approval, logical ordered adapter proof or measured workload.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-QUER01 | Shared queue cap multiplied by endpoint or owner | Critical | 7.47/51 | aggregate ledger |
| NET-QUER02 | P0/P1 reserve treated as extra memory | Critical | 7.51 | 32KiB within cap |
| NET-QUER03 | Unknown size allocated before reservation | Critical | 7.46/51 | reserve before encode/copy |
| NET-QUER04 | Priority violates semantic FIFO or causal prerequisite | Critical | 7.28/51 | dependency scheduler |
| NET-QUER05 | Rejected offers consume seq or ordinal | Critical | 7.22/23/51 | tentative dispatch |
| NET-QUER06 | Pump spins or creates task per item | Critical | 7.44/47 | bounded wakeup and work |
| NET-QUER07 | Timeout releases actual SDK charge early | Critical | 7.44/47 | actual task ledger |
| NET-QUER08 | Mandatory release or result coalesced/dropped | Critical | 7.29/35/51 | class policy |
| NET-QUER09 | Pressure changes simulation rules or scope | Critical | 7.37/51 | external adaptation only |
| NET-QUER10 | Bulk rate bypasses ordinary or shared congestion | Critical | 7.47 | encoded byte accounting |
| NET-QUER11 | Receive validation queue escapes aggregate cap | Critical | 7.46/47 | custody through dispatch |
| NET-QUER12 | Unknown purpose/direction permits unauthorized import | Critical | 7.35/45 | closed purpose table |
| NET-QUER13 | Manifest length/count allocates beyond cap | Critical | 7.46/51 | validated reservation |
| NET-QUER14 | Evicted manifest reopens retired transfer | Critical | 7.51 | ordinal high-water |
| NET-QUER15 | Same transfer ordinal conflicting identity accepted | Critical | 7.45/51 | exact manifest evidence |
| NET-QUER16 | Chunk offset overlap/overflow/out-of-range | Critical | 7.51 | fixed index/range |
| NET-QUER17 | Duplicate chunk re-applies or reallocates | Critical | 7.51 | exact retained bytes |
| NET-QUER18 | Higher chunk index creates unbounded reorder storage | Critical | 7.46 | strict next index |
| NET-QUER19 | Eager chunk queue exhausts memory | Critical | 7.47 | lazy production |
| NET-QUER20 | Verified bytes treated as successful Game apply | Critical | 7.31/36 | separate receipts |
| NET-QUER21 | Digest failure or incomplete data applied | Critical | 7.31/51 | complete integrity guard |
| NET-QUER22 | Late async hash/decode publishes revoked data | Critical | 7.44/51 | generation fence |
| NET-QUER23 | Cancellation interpreted as remote rollback | Critical | 7.23/51 | explicit evidence |
| NET-QUER24 | Unknown transfer retried by new ID or old offset | Critical | 7.42/51 | terminal/recovery policy |
| NET-QUER25 | 4MiB ceiling assumed feasible within 120s | Critical | 7.47 | encoded feasibility calculation |
| NET-QUER26 | Logical cap claimed total JS/WASM/native peak | Critical | 7.47 | physical accounting |
| NET-QUER27 | Chunking claimed to eliminate SCTP HOL | High | 7.47/52 | actual latency evidence |
| NET-QUER28 | Fairness or rate cap claimed delivery SLA | High | 7.47/52 | actual service measurements |
| NET-QUER29 | Blueprint limits or state scope silently truncated | Critical | 7.31/35/47 | explicit failure |
| NET-QUER30 | Design registry/graph presented as runtime proof | High | 7.51/52 | separate evidence |

All open. Prior NET-DELR/SERR/SEQR/RELR and other risks retained.

## 10. Network Protocol block closure

| Substep | Document | Design |
| --- | --- | --- |
| 7.19 | [Protocol Architecture](19-protocol-architecture.md) | Match-owned closed protocol |
| 7.20 | [Message Contracts & Registry](20-message-contracts-and-registry.md) | 71 preliminary message contracts |
| 7.21 | [Serialization & Runtime Validation](21-serialization-and-runtime-validation.md) | binary framing, strict JSON and raw chunks |
| 7.22 | [Routing, Sequencing & Correlation](22-routing-sequencing-and-correlation.md) | binding direction, sequence and correlation |
| 7.23 | [Reliability & Idempotency](23-reliability-and-idempotency.md) | ordinal replay fence and bounded outcome ledger |
| 7.24 | this document | aggregate queues, rate and transfer policy |

20 decisions, 30 risk records (27 Critical, 3 High). Selected aggregate queue reserve, causal priority and bounded fairness, separate ordinary/bulk rate buckets, fixed 3KiB raw chunks, transfer ordinal replay fence and verified-content lease, conservative transfer feasibility gate. Block design complete subject to readback; exact final registry, concrete runtime schemas, state/command/recovery semantics and practical gates remain open. Next 7.25 — Network Time Architecture (Time & Command Synchronization). No source, dependency, prototype, provider activation, deployment, Blind writes or stage8.
