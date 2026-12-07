# Rivet Paradox — Reliability & Idempotency

## 7.23 — Reliability & Idempotency

**Date:** 2026-12-07  
**Status:** reliability and bounded replay protection design; exact command, transfer and recovery contracts open.  
**Baseline:** djakuzi/build-and-break main bb8a07170367ef6f224edc8f2953271eb608a028.  
**Plan:** [Networking plan](00-networking-plan.md); [Delivery](12-transport-delivery-and-backpressure.md); [Identity](13-network-identity.md); [Admission](15-admission-and-handshake.md); [Lobby](17-lobby-architecture.md); [Startup](18-session-start-and-lifecycle.md); [Registry](20-message-contracts-and-registry.md); [Sequencing](22-routing-sequencing-and-correlation.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Read preceding RP design and [6.13 Participants, Commands & Events](../06-architecture/13-participants-commands-and-events.md), [6.26 State History & Recovery](../06-architecture/26-state-history-and-recovery.md). 6.13 explicitly says repeated payload is another attempt, Game assigns own command ID on acceptance, Game admission is synchronous queue acceptance, execution revalidates and outcomes are scoped. Game has no transport dedup; restore may fork logical IDs. 6.26 history independent of network, no automatic rollback. 7.22 accepted wire seq never reused, suspect continuity fenced; semantic retries distinct. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) separates network ACK/history, confirms important results must be delivered or recovered and repeated delivery must not duplicate reactions. Blind client prediction replay is not RP authority resubmission; prediction conditional 7.39. No runtime tests, source, dependencies, approved provider or durable backend.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-REL01 | Guarantee | At-most-once semantic admission/effect within surviving owner |
| NET-REL02 | Evidence | Separate transport, protocol and domain facts |
| NET-REL03 | Semantic identity | Ordered mutation ordinal plus correlation nonce |
| NET-REL04 | Ledger scopes | Fixed owner-defined streams, survive permitted rebind |
| NET-REL05 | Sender ordinal | Allocate at first accepted mutation offer, preserve first-offer FIFO |
| NET-REL06 | Receiver replay fence | Monotonic high-water with explicit retirement of gaps |
| NET-REL07 | Capacity and reservation | Reserve before Game call, never evict pending |
| NET-REL08 | Game admission bridge | One submitCommand attempt per authorized discrete record |
| NET-REL09 | Commit bridge | Record actual outcome once, never synthesize P11 |
| NET-REL10 | Retention | Bound terminal evidence separately from high-water |
| NET-REL11 | Retired evidence | Unknown outcome without re-execution |
| NET-REL12 | Retries | Bounded same-operation retry only with continuity |
| NET-REL13 | Timeout and cancellation | Local deadline is not remote rollback |
| NET-REL14 | Bootstrap replay | Retire candidate attempt lease, no resurrection from evicted Hello |
| NET-REL15 | Start and recovery | Transaction receipts and terminal generation fences |
| NET-REL16 | Continuous input | Revision replacement distinct from discrete effects |
| NET-REL17 | State, event and transfer idempotency | Different identity and evidence for each owner |
| NET-REL18 | Rebase | Preserve historical outcome, never imply current state after restore |
| NET-REL19 | Diagnostics and verification | Bounded evidence and explicit static proof scope |

## 3. Decisions

### 7.23.1. Guarantee (NET-REL01)

**Принято:** Reject exactly-once distributed guarantee, blindly retry every failure, or relying only on native reliability. Choose bounded at-most-once semantic admission, explicit outcome evidence and unknown result. Conditional on living consistent authority, correct Game and owner ledger, no persistence, crash recovery or malicious host guarantee. Game execution may reject/fault; delivery or eventual success not guaranteed. No automatic rollback or Game dependency on network.

Основания: 7.3/6/12/19/22; 6.13.

### 7.23.2. Evidence (NET-REL02)

**Принято:** Core accepted/localComplete/notHandedOff/indeterminate; remote schema receipt if explicit; Match permission/admission; Game accepted queue; actual P11 outcome; player observation distinct. Lobby/start/admission commit is owner fact not P11. Missing stage evidence not proof failure, no generic cumulative ACK. Terminal outcome immutable for exact logical operation; current state may later change. Unknown is epistemic status, not authoritative rejection.

Основания: NET-DEL02; NET-SEQ13/14; 6.13.

### 7.23.3. Semantic identity (NET-REL03)

**Принято:** Refine NET-SEQ12 and NET-LOB13: random RequestId alone with bounded recent cache cannot safely reject evicted replay. For mutable lobby actions and discrete commands add positive safe integer operationOrdinal to existing random correlation ID, together immutable logical identity. Ordinal is effect key in scope, nonce correlates exact record; same ordinal different nonce/content is conflict while retained, stale below high-water when evicted. New ordinal is genuinely new authorized intent, not retry. No global correlation map or claim to detect nonce reuse across unbounded history. Game-issued ID remains distinct. Read-only status/probes and transaction-specific operations use own exact references, not this generic mutation ordinal. Final command naming/fields 7.27–29/49.

Основания: NET-SEQ11/12; NET-LOB13; NET-MSG20; 6.13.

### 7.23.4. Ledger scopes (NET-REL04)

**Принято:** Lobby scope SessionId+seat+current binding generation+single mutable stream (creator local preparation scope uses its actual capability); discrete command scope RunId+semantic participant+single discrete stream independent of ConnectionGeneration and PublicationEpoch. No arbitrary peer-defined stream keys. Continuous input uses separate owner-approved semantic stream revision, not discrete ledger. Admission/start/recovery/transfer use exact transaction owner. No reset of discrete high-water on repair, rebind or authorized rebase while same run survives. New run new scope, old run rejected. Scope from observed binding not caller-selected.

Основания: NET-ID17; NET-SEQ05/16/17; NET-LOB13.

### 7.23.5. Sender ordinal (NET-REL05)

**Принято:** Prepare next ordinal and immutable nonce/content at first eligible dispatch, independent of tentative wire seq. For synchronous rejected offer no published operation, keep candidate or explicitly abandon before acceptance; no other semantic mutation overtakes it within stream. Accepted offer consumes ordinal once even if later notHandedOff/indeterminate, never recycle; same-operation retry uses same ordinal+nonce and semantic fields, new wire seq when permitted. Unsent cancellation/coalescing before accepted first offer no ordinal hole; discrete not replaceable after acceptance. Sender retains next ordinal across same run rebind; no blind replay of old queue, reconcile with authority high-water. Local pre-run mutation owner allocates equivalent ordinal directly at owner admission.

Основания: NET-SEQ07/08/11; NET-DEL04; 7.17.

### 7.23.6. Receiver replay fence (NET-REL06)

**Принято:** For current authorized stream, first previously unseen ordinal > highWater may enter ledger only if eligible for new-operation processing and capacity reserved; increase highWater before side effect. Values below/equal never newly admitted: retained exact record yields existing evidence, conflicting retained identity faults, evicted returns retiredOutcomeUnavailable (no claim of rejection or commit). Preserve first-offer FIFO and serialized owner admission; if a higher ordinal is accepted, lower missing ordinals permanently retired, no later execution. Intentional gaps possible after accepted-but-lost old route or abandoned operation; do not infer gap result. Candidate max forward jump32 per discrete stream and 1 lobby, larger -> explicit protocol fault/authorized recovery reconciliation without executing skipped IDs. On capacity denial for valid next mutation, consume ordinal with bounded terminal rejection or fence stream if cannot record even rejection. No bypass via new ordinal retry. This is semantic gap retirement, not wire seq gap tolerance; NET-SEQ09 unchanged.

Основания: NET-SEQ09/11/17; NET-LOB13.

### 7.23.7. Capacity and reservation (NET-REL07)

**Принято:** Each stream bounded fixed active slots and recent terminal entries; prepare bounded record, canonical fingerprint/equality evidence and capacity before irreversible admission. Synchronous owner transition registers ordinal and advances high-water once; duplicate lookup before side effects. Pending records not evicted to make room; reject new work or interrupt if mandatory receipt cannot be safely represented. Unexpected failure after reserving but before proven admission outcome -> unknown/fault, do not call Game again. Ledger record never inferred solely from queue or state hash. Fixed counters retained even if terminal details evicted.

Основания: NET-LOB13; NET-PR15; 6.13.

### 7.23.8. Game admission bridge (NET-REL08)

**Принято:** Authority maps observed binding to Game participant, validates command intent, gets actual current opaque admission context, then calls existing Game submitCommand(command, context) once at safe boundary. Reserve external ledger before call; synchronous returned accepted Game ID/correlation and earliest eligible tick linked privately; rejected terminal no gameplay effect. Game itself treats repeated payload as another attempt, so no resubmit on lost receipt, thrown call, callback or timeout. If call outcome cannot be proven, fence owner/run and preserve unknown, no retry. Game owns execution revalidation, IDs, queue and P11 result. No network identifiers in Game; use authorized participant correlation from Game contract; don't expose global allocator gaps.

Основания: 6.13/10; NET-AUTH10; 7.27–29.

### 7.23.9. Commit bridge (NET-REL09)

**Принято:** At coherent boundary correlate only actual Game authorized outcome to reserved operation and expected local incarnation/timeline; accepted Game ID not result. Prepare required outcome record capacity before step; capture terminal semantic success/reject with scoped result and commit context, immutable receipt. If step faults or result collection cannot be proven, mark unknown and stop affected authority as required, no automatic retry or rollback. Postcommit send failure retains actual facts, result status can replay known evidence. Unexpected ledger failure after P11 is integrity fault; never rerun step to regenerate result. Restore may fork Game IDs; external mapping includes incarnation/timeline/epoch so old ID cannot alias new result.

Основания: 6.13/25/26; NET-EXEC12/13/18; NET-SEQ16.

### 7.23.10. Retention (NET-REL10)

**Принято:** Candidate lobby one pending plus16 terminal per seat; discrete max32 pending and128 terminal per participant, terminal metadata/result charge <=2KiB per record candidate, separate 512KiB aggregate terminal charge for two seats, pending metadata cap128KiB aggregate (64×2KiB), actual payload/queue/encoding copies separately accounted. Use bounded compact safe result projection/ref; don't truncate required facts or promise all full results fit. If required receipt exceeds cap, explicit protocol/design fault and revise 7.29/47; no silent drop. Terminal retain until earlier of oldest-first capacity eviction or 120s monotonic age (candidate); high-water survives full scope lifetime. Do not evict pending based on age; owner resolves/faults explicitly. No persistent DB; exact actual memory measured. Admission committed receipt remains until Session end, start current terminal and resume current proof receipts independent bounded owner ledgers.

Основания: NET-LOB13; NET-ADM11; NET-START20; 7.12/47.

### 7.23.11. Retired evidence (NET-REL11)

**Принято:** If ordinal <= highWater and no exact retained record, return bounded retiredOutcomeUnavailable only for authorized existing scope/query; cannot prove whether executed, denied, skipped or result evicted. Never return notFound as permission to execute old operation. Current scoped state may help user reason but is not proof of causal outcome. No unbounded tombstone per ID. Pending status may be known queue/admission stage, not invented terminal. A query with ordinal > highWater is notRecordedAtObservation only, not future no-effect guarantee; no reservation by status. Unknown reply never resolves another request. App shows pending/confirmed/rejected/unknown distinctly.

Основания: NET-SEQ12/13; NET-DEL02; 7.19/20.

### 7.23.12. Retries (NET-REL12)

**Принято:** Before accepted offer: wait capacity/retry eligible unsent item within deadline without consuming wire seq. After accepted localComplete, if explicit response absent and route current/continuous, prefer status query; exact same mutation retry permitted only if registry allows and exact semantic record retained at sender, same ordinal/nonce, fresh seq; baseline discrete commands status-only after acceptance (no automatic re-submit). Accepted notHandedOff/indeterminate fences route per NET-SEQ08, no retry/status on suspect ordered route as guarantee. B/Q exact current transaction stage retries without seq. Candidate <=2 status/control retries at1s then2s from prior eligible attempt, within absolute owner deadline; no infinite retry, no new ID or reset timer. Retry count and rate shared with ordinary budgets. Rebind permits authorized status after recovery, not old queue replay.

Основания: NET-SEQ07/08/11; NET-ADM12; NET-START15; 7.12.

### 7.23.13. Timeout and cancellation (NET-REL13)

**Принято:** Local unsent cancelled/not accepted can be known not submitted. Once possible handoff, timeout/cancel cannot prove no effect. Discrete accepted Game command not remotely retracted by generic Cancel; no new cancellation message unless Game semantic rule explicitly designed. Owner expiry before actual Game submission yields known rejection only with actual evidence; after submission pending execution follows Game policy, no client wall-clock removal. Candidate status observation window10s for discrete/lobby after first accepted send, clipped by owner lifetime; not Game execution deadline. Terminal late evidence may resolve prior unknown only exact authorized retained context. Close preserves facts known locally; no fake defeat. Actual execution expiry and late input 7.28/29.

Основания: NET-TR14; NET-ADM14; NET-START16/17; 6.13.

### 7.23.14. Bootstrap replay (NET-REL14)

**Принято:** Keep existing 7.15 one active txn, eight recent precommit receipts, committed receipt until Session end. Refine: one initial admission attempt per actual provisional endpoint incarnation; exact duplicate Hello same active txn or retained terminal receipt, never new prompt. Terminal reject/abort retires that candidate lease; subsequent new initial attempt requires fresh actual eligible endpoint incarnation under 7.11 and still active invite, no recycling same ref or invented endpoint. Thus evicted Hello cannot create new transaction on retired lease. Fresh challenge/txn and actual origin prevent old Accept. If native cleanup cannot safely permit new candidate, close under prior gates. Initial commit consumes invite forever. Resume analogous exact attempt/fresh challenge; eligibility/rotation 7.42.

Основания: NET-ADM05/06/11/12/15; NET-INV12; NET-LIFE14.

### 7.23.15. Start and recovery (NET-REL15)

**Принято:** One current start txn; retired start IDs cannot reopen after safe return, fresh Start requires current readiness epoch and new explicit owner action, old replies ignored only by exact registry stale policy; commit irreversible. Recovery preserves original run/seat high-water and authorized outcome ledger; rotate proof atomically, no retired proof fallback or duplicate rebind. Current pending next proof unusable precommit, old proof invalid postcommit; immutable receipt excludes secret. No automatic initial admission recovery or lobby replacement. During recovery status permission restricted to same authenticated seat and eligible context, no gameplay before refresh.

Основания: NET-START11/16/17; NET-ADM18/19; NET-SEQ17.

### 7.23.16. Continuous input (NET-REL16)

**Принято:** Held level sample may replace only independent complete desired input before acceptance, input stream revisions monotonic per semantic binding and current authorization, old samples ignored not replayed. Required neutralization/release treated as critical and cannot silently expire/coalesce without equivalent proven semantic neutral state. On interruption authority expiry/neutralization under Game semantic command rules, never rely on guest last release. Fresh press/context after recovery. No discrete execution ledger for every sample; retain bounded latest revisions and binding fence, actual timing/expiry 7.28/29.

Основания: NET-DEL03; NET-MSG command; 6.13.

### 7.23.17. State, event and transfer idempotency (NET-REL17)

**Принято:** Full snapshot exact stateRef+epoch/scope, duplicate same content no-op, conflicting ref fault, older stale; applied evidence separate. Delta requires exact base and no repeat patch into Game. Mandatory event stable recipient-authorized identity and bounded dedup/recovery fence, optional cues expire, no repeat side effect; exact event ordinal/retention 7.35. Transfer chunk same manifest/index/range+bytes is duplicate no-op, conflict faults, no duplicate allocation/application; verify complete bytes once and owner semantic apply once under state/Blueprint operation identity. Retired transfer cannot reopen via stale chunk; new manifest purpose/parent eligibility and replay fence 7.24. No generic retry all families.

Основания: 7.20/21/22; 6.27.

### 7.23.18. Rebase (NET-REL18)

**Принято:** Full Game history restore is explicit trusted maintenance, not network request or automatic correction. If later policy permits same-run rebase, fence in-flight external admissions, keep discrete ordinal high-water and historical terminal outcomes with original publication epoch/tick; don't replay commands from abandoned future to recreate effects. Actual historical P11 result not proof current post-rebase state. Game pending commands in genuine checkpoint need explicit reconciliation with external ledger before resuming; if cannot prove no repeated semantic effect, disallow same-run restore/close rather than guess. Baseline no automatic rollback, full scoped refresh and new epoch only with authorized policy 7.36/40. No erasing dedup on Game incarnation change.

Основания: 6.25/26; NET-ID13/17; NET-SEQ16/17.

### 7.23.19. Diagnostics and verification (NET-REL19)

**Принято:** Track local alias, stage, attempt count, pending/terminal charge and eviction, high-water advance/gap retirement, unknown/late outcome and duplicate/conflict counters; no raw identity/secret/payload/hidden Game correlations. Test eviction replay, jump/retired gap, concurrent duplicates, pre-call fault, lost Game admission/result, transport fault, rebind/rebase, full ledger, neutralization, bootstrap replay and no Solo network. No practical tests, persistence or actual adapter proof. Next 7.24 queue/transfer; 7.27–29 exact command IDs/result schemas; 7.42 recovery, 7.49 final registry.

Основания: NET-REQ24; 7.46/47/51.

## 4. Replay fence and semantic identity

Conceptual internal contract, not implementation or final wire schema:
```ts
interface iMutationRef {
  readonly operationOrdinal: number;
  readonly requestId: tRequestId;
}
interface iMutationLedger {
  readonly highWater: number;
  // bounded pending and terminal records keyed by ordinal
}
```
For discrete commands requestId here denotes the nonce component of eventual external CommandId; exact naming 7.27–29/49. Refines NET-SEQ12 and NET-LOB13 explicitly: an opaque random identifier alone with finite cache cannot prove old request never repeats. Use ordered ordinal as effect key within fixed owner scope, nonce and normalized content identity for retained exact match. Sender first offers new operations FIFO per stream, ordinal assigned on first accepted offer; retries same identity, fresh wire seq only if continuity permits. Initial highWater=0, usable ordinals positive safe integers, no wrap. Reserve last safe value as exhaustion fence per 7.22. No arbitrary stream IDs. Scope lobby Session+seat+binding; discrete Run+semantic participant, survives authorized route replacement and epoch change. Game ID local and distinct. Correlation/status payload refinements required in 7.49.

| Incoming mutation | Owner policy |
| --- | --- |
| retained same ordinal, nonce and canonical fields | return exact existing stage/result; no new effect |
| retained same ordinal, different nonce or fields | protocol conflict; no overwrite |
| ordinal <= highWater, record absent | retiredOutcomeUnavailable; no execution |
| ordinal > highWater within allowed forward jump | validate current eligibility, reserve record and advance fence before side effect |
| ordinal beyond jump/cap | explicit fault or safe authorized recovery reconciliation; no execution |
| old route/run or unauthorized sender | reject before ledger lookup/mutation |
| read-only status query | inspect existing bounded scope; never reserve or execute |

Candidate discrete jump32, lobby jump1. Semantic gaps retired permanently when higher ordinal consumed. Do not confuse this with strict wire seq gap fault (NET-SEQ09 unchanged). A missing ordinal may have never arrived; retirement says no future effect for that ordinal, not what happened historically. Sender does not deliberately overtake first offers; after rebind reconcile next ordinal with authority under authenticated recovery and bounded gap policy. If cannot reconcile safely, fail rather than reset. No guarantee detecting maliciously changed request identity with a new ordinal; it is a separate intent still subject to all domain rules and limits.

Example (illustrative):
| Event | High-water | Outcome |
| --- | ---: | --- |
| ordinal 41 accepted and committed | 41 | effect once |
| repeat 41, fresh wire seq | 41 | existing result |
| terminal detail 41 evicted | 41 | fence retained |
| repeat 41 again | 41 | retiredOutcomeUnavailable |
| ordinal 42 lost before authority sees it, then eligible new ordinal 43 after recovery | 43 | 42 permanently retired, 43 evaluated once |
| delayed 42 | 43 | no new effect; unknown historical outcome |

No arbitrary replay of old pending queue. Unknown result can later become known only through exact authorized evidence.

## 5. Authority admission and result lifecycle

```mermaid
stateDiagram-v2
 [*] --> reserved
 reserved --> externallyRejected
 reserved --> submitted
 reserved --> unknownFault
 submitted --> committed
 submitted --> executionRejected
 submitted --> unknownFault
 externallyRejected --> [*]
 committed --> [*]
 executionRejected --> [*]
 unknownFault --> [*]
```

Static design graph: 6 reachable states, 6 permitted transitions. Terminal records never return to reserved/submitted. UnknownFault means no safe repeated admission; actual later verified evidence may refine observer knowledge, not rerun owner operation. ExecutionRejected is actual Game outcome at boundary, not transport rejection. Reserve external record before Game call, no async interleaving within owner commit. Exactly one call to Game submitCommand per reserved eligible discrete operation; synchronous rejection terminal or accepted private Game correlation. Game validates own domain and rechecks execution. No external request fields in Game. Link Game correlation with actual instance/incarnation and timeline to avoid reuse after restore. No repeated submit on exception, no repeat step if output lost. P11 facts preserved; if ledger integrity unavailable, explicit owner fault and unknown, no made-up rejection.

```mermaid
sequenceDiagram
 participant P as Player Match
 participant A as Authority Match
 participant G as Full Game
 P->>A: DiscreteIntent ordinal N + nonce
 A->>A: reserve ledger and advance highWater
 A->>G: submitCommand semantic command once
 G-->>A: accepted Game correlation
 A-->>P: CommandAdmission
 G->>G: actual execution and P11
 G-->>A: scoped actual outcome
 A->>A: terminal immutable record
 A--xP: CommandResult lost
 P->>A: CommandStatusRequest same ref
 A-->>P: known terminal outcome or retired unknown
```

Status-only default after accepted discrete command, no automatic retransmission of mutation. Same-ref exact retry for other permitted contracts uses fresh wire seq on continuous route only. Native settlement not proof of remote processing. If accepted ticket notHandedOff/indeterminate, fence route per NET-SEQ08. No retry through suspect sequence space. After recovery authorized query for original run/participant; never blind replay.

## 6. Candidate retention and timing

| Owner / policy | Candidate |
| --- | --- |
| Lobby mutable stream | 1 pending, 16 terminal records per seat |
| Discrete stream | 32 pending, 128 terminal records per participant |
| Discrete terminal detail | <=2KiB logical charge each, aggregate <=512KiB for two participants |
| Discrete pending metadata | <=2KiB each, aggregate <=128KiB for two participants |
| Terminal detail age | 120s monotonic, or oldest-first capacity eviction |
| High-water | lifetime of semantic scope, no age eviction |
| Admission | 1 active, 8 recent precommit receipts, 1 committed receipt until session end |
| Start / recovery | current active txn and bounded terminal evidence under owner lifetime |
| Status/control retry | <=2, 1s then 2s between eligible attempts, clipped by absolute deadline |
| Lobby/discrete observation window | 10s candidate after first accepted offer; not execution deadline |

Arithmetic: 2×128×2048=524288 bytes, 2×32×2048=131072 bytes; these are logical record charges, not measured heap, not an extension of send queue. Actual canonical input/fingerprint, result, Game queue, transport bytes, JS overhead and copies accounted separately. Reserve required bounded record before side effect and result capacity before actual step; no evict pending. Terminal compact projection must preserve necessary authorized evidence; oversized required receipt explicit failure/review, not truncate or pretend success. At 10 discrete operations/s per participant,128 records may cover only about12.8s at full throughput, not guaranteed 120s retention; expiry earlier of age/cap. Actual command rates/size 7.29/47. High-water protects retired IDs regardless of detail retention. No persistent storage or recovery after lost authority. Pending deadline is owner resolution/fault, not arbitrary eviction. Status lookup for absent above high-water only notRecordedAtObservation; no future guarantee. No reply amplification or arbitrary map allocation.

Local unsent cancelled before accepted offer can be known not submitted. After possible handoff timeout unknown; cancellation is not remote rollback. Domain command already accepted follows Game execution policy, no generic remote cancel. Late exact result can resolve local unknown while context eligible. Local monotonic deadlines independent, retry never extends owner deadline. 7.24 rate/queue and 7.28/29 command scheduling refine numerical policies.

## 7. Owner-specific replay policies

| Family | Identity / rule |
| --- | --- |
| Admission | exact current request/txn/nonces/actual endpoint; one attempt per endpoint incarnation; terminal retires lease, fresh real eligible endpoint required for new attempt |
| Lobby | scoped mutation ordinal and nonce, desired Ready not toggle; consent/revision recheck; high-water retained |
| Startup | exact frozen StartTxnId, immutable commit; safe abort requires new consent epoch and new explicit Start; no rollback after commit |
| Discrete | original Run+participant ordinal, one Game submit, historical result retained while available |
| Continuous | current semantic binding + inputRevision, complete level replacement only; required neutralization not silently dropped |
| State | exact recipient/run/epoch/ref and authorized complete data; no duplicate apply or guessed delta base |
| Event | stable scoped event identity, mandatory recovery vs optional expiry; exact fence 7.35 |
| Transfer | exact purpose/parent/manifest/index, duplicate bytes no-op, conflict fault; complete verified bytes separate from semantic apply |
| Recovery | fresh exact eligible transaction, same original credential/proof and run; rotate once, preserve discrete fence |
| Time/status | bounded read-only correlation, no new mutation or clock authority |

Admission refinement NET-ADM11: reject/abort retires actual provisional candidate lease; evicted Hello cannot allocate another txn on it. New attempt requires fresh actual endpoint incarnation, not fake ref, still active invite and bounded cleanup. No native peer kick assumption. If adapter cannot safely permit new candidate, close under 7.11/47. Committed invite never reopened. Resume challenge and rotation detailed 7.42. Start terminal cannot create another run; old messages have narrowly specified stale-discard policy per 7.22. Transfer manifest replay fence exact design 7.24; no new transfer from stale chunk. State/Event exact publication identity and evidence 7.30–36. Continuous expiry/neutralization 7.28/29, fresh input after recovery.

Authorized full Game restore/rebase is not baseline network retry. If permitted later, fence pending admissions, preserve same-run high-water and historical results with epoch/tick, no replay of abandoned future. Genuine checkpoint pending queue may conflict with external ledger; require explicit reconciliation before same-run continuation, otherwise disallow/close. Historical committed fact does not prove current post-rebase state. No automatic Game rollback, no network restore payload or host migration.

## 8. Ownership, faults and verification

Match feature owner maintains fixed-scope ledger/correlation; scheduler provides ordered first-offer and bounded retry scheduling; Core owns only neutral transport ticket; Game owns semantic command admission/execution/outcome and genuine history; App displays pending/confirmed/rejected/unknown from authorized projection. Candidate match/protocol/reliability and correlation, match/authority command owner, session txn ledgers and sync/transfer owners; no new area or prohibited edge. Solo direct Game, no protocol ledger. Exact tree7.50. Diagnostics bounded aliases/counts, no raw secret, nonce, hidden correlation, input/result payload or untrusted error.

| Scenario | Required later oracle |
| --- | --- |
| duplicate before/after Game submit | one record, at most one call |
| same ordinal different nonce/content | conflict while retained; never new effect |
| evicted old ordinal | retired unknown, no re-execution |
| gap after rebind, delayed lower ordinal | permanent retirement, no stale effect |
| large ordinal jump / exhaustion | bounded fault, no arbitrary cursor allocation |
| full pending ledger / terminal cap | reserve before effect, no pending eviction |
| Game throws or post-P11 collection fails | unknown/fault, no duplicate call/step |
| lost admission or terminal reply | same ref status only, no new command |
| accepted uncertain transport ticket | route continuity fenced |
| cancel before acceptance vs after | truthful notSubmitted vs unknown |
| stale Hello after terminal receipt eviction | retired endpoint lease |
| cancelled start / duplicate recovery | no resurrected run or proof generation |
| old held input, missing release | neutralization policy, no old replay |
| repeated snapshot/event/chunk | owner-specific idempotent handling |
| restore/rebase or Game ID reuse | historical outcome and explicit fence |
| Solo | no protocol ledger or retries |

Static design graph and arithmetic only. No actual concurrency, memory, delivery or Game tests. Final schema changes: mutation ordinal+nonce for discrete/lobby and status/result correlation, exact retirement outcomes in 7.29/49; no new generic ACK. All 71 previous registry candidates still subject to complete policy and schema gates. 7.24 next, 7.27–29 exact command, 7.42 recovery, 7.47 measurements, 7.51 testing.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-RELR01 | Exactly-once guarantee asserted after authority crash | High | 7.52 | explicit living-owner scope |
| NET-RELR02 | Transport receipt interpreted as committed effect | Critical | 7.29/51 | distinct evidence |
| NET-RELR03 | Random ID cache eviction permits replay | Critical | 7.29/51 | ordinal high-water |
| NET-RELR04 | Same operation retry uses new ordinal | Critical | 7.29/51 | immutable identity |
| NET-RELR05 | First-offer order permits lower ordinal overtaken | Critical | 7.24/28 | stream FIFO |
| NET-RELR06 | Ordinal gap confused with wire sequence gap | Critical | 7.22/51 | independent policies |
| NET-RELR07 | Attacker advances high-water by unbounded jump | Critical | 7.45/46 | bounded jump |
| NET-RELR08 | Pending entry evicted before outcome | Critical | 7.46/51 | reserve before admission |
| NET-RELR09 | Duplicate arrives during Game call and executes twice | Critical | 7.27/51 | owner reservation |
| NET-RELR10 | Game-issued ID mistaken for external operation identity | Critical | 7.29 | private correlation |
| NET-RELR11 | Thrown submit retried despite possible mutation | Critical | 7.27/51 | fault and unknown |
| NET-RELR12 | P11 outcome collection failure triggers step replay | Critical | 7.29/51 | preserve actual commit |
| NET-RELR13 | Result cache capacity silently loses mandatory facts | Critical | 7.29/47 | bounded receipt or explicit fault |
| NET-RELR14 | Evicted result treated as never executed | Critical | 7.51 | retired unknown |
| NET-RELR15 | Status request creates new effect or pending allocation | Critical | 7.46/51 | read-only bounded lookup |
| NET-RELR16 | Retry on suspect route skips accepted wire sequence | Critical | 7.22/42 | continuity fence |
| NET-RELR17 | Timeout cancels already submitted Game command | Critical | 7.28/29 | separate deadline |
| NET-RELR18 | Old rejected Hello recreates candidate prompt after eviction | Critical | 7.15/51 | retired endpoint lease |
| NET-RELR19 | Repeated Start creates new run | Critical | 7.18/51 | fresh consent and txn |
| NET-RELR20 | Recovery resets dedup high-water or rotates proof twice | Critical | 7.42/45 | original scope and receipt |
| NET-RELR21 | Old held sample replayed or neutralization dropped | Critical | 7.29/42 | revision and expiry |
| NET-RELR22 | Duplicate state/event/transfer applies twice | Critical | 7.24/35/36 | owner-specific idempotency |
| NET-RELR23 | Rebase aliases Game ID or replays abandoned future | Critical | 7.36/40 | historical mapping and fence |
| NET-RELR24 | Secret or hidden Game outcome exposed in status/log | Critical | 7.45/46 | recipient authorization |
| NET-RELR25 | Memory accounting ignores actual retained copies | Critical | 7.47 | measured peak |
| NET-RELR26 | Candidate retry and cache limits unsuitable for gameplay | High | 7.29/47 | workload evidence |
| NET-RELR27 | Design checks presented as runtime correctness | High | 7.51/52 | explicit evidence boundary |

All open. Earlier NET-SEQR/ADMR/LOBR/STARTR and other risks retained.

## 10. Handoff

19 decisions, 27 risk records (24 Critical, 3 High). Selected bounded at-most-once semantic admission, mutation ordinal replay fence (refines NET-SEQ12/LOB13), fixed scopes and retained high-water, status-only discrete retry after accepted offer, explicit unknown and historical evidence, candidate limits and terminal candidate lease retirement. Actual command contract, queue/transfer replay, rebase/recovery and measured limits open. Next 7.24 — Protocol Queues & Transfer Policies, final Network Protocol substep. No source, dependency, prototype, provider activation, deployment, Blind writes or stage8.
