# Rivet Paradox — Participant State & Full Snapshot

## 7.31 — Participant State & Full Snapshot

**Date:** 2026-12-07  
**Status:** scoped full publication and controlled apply design; domain leaves, final schemas, recovery and measured feasibility open.  
**Baseline:** djakuzi/build-and-break main d402dfe6f48ee32713643a4ece4db48dadc84966.  
**Plan:** [Networking plan](00-networking-plan.md), [Startup](18-session-start-and-lifecycle.md), [Registry](20-message-contracts-and-registry.md), [Serialization](21-serialization-and-runtime-validation.md), [Queues and Transfer](24-protocol-queues-and-transfer-policies.md), [Command admission](27-command-routing-and-admission.md), [Input recovery](29-command-results-and-input-recovery.md), [Synchronization](30-state-synchronization-architecture.md).

## 1. Evidence and scope

Reviewed actual [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), network 7.18/20/21/24/27/29/30. 6.27 defines iParticipantState semantic DTO, known/unavailable distinction, owner projection, complete replacement, local incarnation renewal, Limited read/apply baseline, same/lower tick maintenance apply. 7.27 actual saved ActionContextRef is one genuine Full capability lease per recipient, not historical snapshot proof; local old context invalidation distinct. 7.24 complete purpose-bound transfer; 7.30 external ref and ordinal. [Blind Game flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/game/architecture/sections/game-flow.md) read-only confirms scoped apply is not full world restore and no inference of destruction from lost availability. No new external technology claim, no runtime implementation/tests.

## 2. Decision register

| ID | Topic | Policy |
| --- | --- | --- |
| NET-FULL01 | Semantic contract | Preserve Game-owned complete available DTO |
| NET-FULL02 | Availability | Known, unavailable and omitted are distinct |
| NET-FULL03 | Owner sections | Fixed semantic field groups, one owner per fact |
| NET-FULL04 | Projection boundary | Coherent capture before encode |
| NET-FULL05 | Publication reference | Opaque ref plus monotonic recipient ordinal |
| NET-FULL06 | Envelope | Separate state metadata from Game DTO |
| NET-FULL07 | Action context | Lease lifetime distinct from Limited incarnation |
| NET-FULL08 | Closure | Validate exact authorized records and dependencies |
| NET-FULL09 | Serialization | One logical publication representation inline or transfer |
| NET-FULL10 | Full eligibility | Ordinary inline versus essential bounded bulk |
| NET-FULL11 | Freshness | Current context plus monotonic ordinal and tick guard |
| NET-FULL12 | Receiver pipeline | Validate and stage complete replacement before swap |
| NET-FULL13 | Failure atomicity | Separate Game commit, consumer readiness and resource cleanup |
| NET-FULL14 | Availability transition | Local replacement is not global destruction |
| NET-FULL15 | Observed evidence | Exact application acknowledgement and bounded sender ledger |
| NET-FULL16 | Resync | Bounded request, no historical snapshot query |
| NET-FULL17 | Retention and memory | Explicit full-document custody separate from wire queue |
| NET-FULL18 | Startup and recovery | Complete state before readiness, not start by receipt |
| NET-FULL19 | Verification and handoff | Static contract and scenario checks; actual schema and performance open |

## 3. Decisions

### 7.31.1. Semantic contract (NET-FULL01)

**Принято:** Use 6.27 iParticipantState with schemaVersion, participantId, completedTick, entities, relations and explicit compatible public config/approved owner sections. Network metadata never becomes Game DTO or Game API input except semantic fields already approved. No new Game type for remote player, no native checkpoint, no continuationRevision, full FIFO or global allocator. Field leaves 7.33–35/49; do not invent mandatory unknown facts.

### 7.31.2. Availability (NET-FULL02)

**Принято:** Use actual tAvailableFact<T> known(value) or unavailable only when fact category disclosure permitted; otherwise omit field under closed approved variant. Known zero/false/empty collection not unknown; absent relation does not prove no connection. No generic completeness flag or hidden placeholder. Full Game availability owner decides, not camera/frustum, sender convenience, byte budget or client request. No new fog/sensor policy; domain disclosure still explicit GDD/6.27 gate.

### 7.31.3. Owner sections (NET-FULL03)

**Принято:** Identity/config/time, available entities/definition/pose, construction membership/relations, approved physical groups, character/control, machines/energy/signals, damage/condition, fields, mode/resources. Owner projectors generate only allowed values; Damage owns canonical condition, physics owns actual pose, construction graph owns membership, no conflicting duplicates. Public static definition references only if compatible and authorized. 7.33–35 fixes exact field shapes and closure. No universal component property dictionary or executable object.

### 7.31.4. Projection boundary (NET-FULL04)

**Принято:** Host reads each participant scope at initialized tick0 or safe coherent committed/idle boundary; normal running publication after actual P11, no protected phase reads or partial projection. Capture both recipient documents from same boundary if claiming same boundary; separate opportunities otherwise independently stamped. Snapshot ownership immutable copy, no live stores/SDK/renderer/native refs. Async encode/hash may use only immutable captured data; recheck generation/current access lease before offer. If scope may have narrowed since capture and no proof still authorized, discard unsent candidate and regenerate current projection. No rollback on postcommit publication failure.

### 7.31.5. Publication reference (NET-FULL05)

**Принято:** Refine NET-SYNC07: tStateRef canonical random16B base64url22, exact immutable publication identity. InitialStateRef uses same wire representation and equals initial publication stateRef in startup transaction; type/role remains explicit. Positive safe publicationOrdinal begins1 per RunId+recipient+PublicationEpoch (epoch1 at initial run candidate), assigned on publication materialization, never reuse after discard; gaps allowed, not wire seq. Continue ordinal across same-run binding replacement; reset only authorized new epoch, no wrap. Bind ref to exact metadata and semantic document, actual route, recipient and agreement. Same tick distinct publications valid; no global continuationRevision. If collision with retained ref, fail before publish or regenerate before identity assigned; random collision probability not guarantee.

### 7.31.6. Envelope (NET-FULL06)

**Принято:** Define logical full publication {stateRef,publicationOrdinal,publicationEpoch,completedTick,actionContextRef,scopedState}; metadata tick must equal DTO completedTick, expected participant/config/schema from accepted agreement. actionContextRef discriminated current(ref) or unavailable (no valid lease), not a Game opaque token; current allowed only genuine per-recipient lease under7.27. Initial state uses same immutable publication metadata incl ordinal1/epoch1/tick0; 701 retains initialStateRef field as alias naming instead of duplicate stateRef. No input allowed from initial metadata until activation and actual eligible lease. Recovery fresh ref and current ordinal even same tick; 702 active/recovering. Refines NET-MSG11, NET-SYNC07/09; exact wire schemas7.49.

### 7.31.7. Action context (NET-FULL07)

**Принято:** Actual 7.27 ActionContextRef random16B per recipient binds genuine Full Game token, Run/Epoch/ConnectionGeneration and actual permission scope. Do not create on each ordinary snapshot, do not renew invalid token blindly, revoke old lease before new exposure on changed binding/incarnation/epoch or permission revocation. Current scope and target checks required at submit; ref not proof past visibility or permission. On every Limited apply local incarnation renews, invalidate unsent target-dependent stale occurrences and old subscriptions; external pending command ledger independent. New snapshot does not grant inputLeaseRef; 605/7.29 actual control authorization separately.

### 7.31.8. Closure (NET-FULL08)

**Принято:** Mandatory refs resolve within possessed records or compatible authorized definitions; opaque boundary variant only explicitly permitted with no leaked hidden ID/count/geometry. Domain completeness claims only actual owner-approved facts; cannot verify hidden-world truth from scoped data. Stable semantic IDs only when authorized, possible allocation-gap side channels disclosed. No universal assumption visible group complete. Same participant scope for Limited lifetime, changing participant requires new factory. Exact uniqueness, numeric units, owner consistency and limits required twice: protocol schema and Game candidate semantics.

### 7.31.9. Serialization (NET-FULL09)

**Принято:** 701/702 ordinary body current T/R context+seq and full publication payload under8192B incl12B header. If not fit, serialize identical normalized publication content (without wire seq/context) as codec1 UTF8 JSON transfer payload under purpose-bound X parent; parentRef binds exact stateRef/epoch/ordinal/tick and current startup/recovery transaction where applicable, verify manifest against content and context before Game apply. No separate oversized 701/702 after transfer or partial state application. ContentDigest hashes exact bytes, manifestDigest binds metadata per7.24; semantic equality uses normalized approved data/JCS where needed, not raw received JSON hash. TransferCompleted verified bytes != StateObserved. 7.49 final wire schema and parentRef exact union.

### 7.31.10. Full eligibility (NET-FULL10)

**Принято:** Ordinary periodic Full only if complete encoded unit fits8192B, budget and freshness. Initial/recovery/explicit resync may use existing initialState/fullState/recoveryState transfer; no new purpose or recurring bulk workaround. Enforce aggregate one outbound source/one inbound content lease, 4MiB logical caps separately; conservative charge and remaining parent deadline per7.24 (32KiB/s remote,120s candidate,10s margin). Local source first then remote for startup, shared app memory; no direct object shortcut. Oversized/infeasible state explicit failure or approved compact representation/Delta, no scope truncation or split applies.

### 7.31.11. Freshness (NET-FULL11)

**Принято:** Validate actual authorized authority endpoint, T/R context, recipient, run/generation, current compatible config/schema, authorized epoch. Ordinary same epoch new ordinal>lastApplied and tick>=lastApplied; equal tick valid; lower ordinal stale even if tick high. Same ordinal/ref and exact normalized content duplicate no reapply; conflicting retained identity/content protocol fault. Retired lower refs do not allocate history or reapply; detect conflicts only while retained, never promise unbounded replay detection. New epoch requires explicit authorized rebase/recovery transaction, fresh complete baseline, not sender epoch jump. Same-run recovery fresh ordinal, no lower tick unless explicitly authorized new epoch. No auto apply stale packet or wire-seq reset.

### 7.31.12. Receiver pipeline (NET-FULL12)

**Принято:** Core owns bounded bytes; Match validates strict schema/context/metadata and compatibility then complete authorized DTO under count/size/work limits; Game performs independent semantic validation, owned normalized candidate, reference closure and guarded replacement at safe ready/paused idle. Pass genuine local expected-context guard where supported, not network ref. Never call apply on Full Game. On successful swap set exact DTO completedTick, no missing step execution; old state fields not merged. Renew Limited incarnation, rebind scoped readers/subscriptions and presentation; dispose old actual resources. Only then publish coherent current reference and local read model; no historical events, spawn/debit or automatic resume.

### 7.31.13. Failure atomicity (NET-FULL13)

**Принято:** Expected candidate rejection preserves previous coherent representation only if Game proves intact; mark stale/unavailable, fence affected action/read capability, do not emit StateObserved for failed apply. If swap succeeded but rebind/cleanup fails, retain actual applied fact, no repeat apply/rollback; gate gameplay readiness separately, fault if active integrity uncertain, quarantine unresolved resource per owner. StateObserved attests actual Game apply and exact reference, not Presentation readiness; initial/recovery StartPrepared/RecoveryReady require actual additional readiness. Do not expose old revoked facts as current while waiting for safe apply.

### 7.31.14. Availability transition (NET-FULL14)

**Принято:** Absent→available create representation; available→available replace entire permitted record, omitted fields cease to be known; available→absent revoke local association and interaction, no inferred destruction/refund; reappearance new local incarnation with same allowed semantic ID where valid. Explicit authorized destruction only from allowed fact/event. Old visual sample permitted only separate stale noninteractive Presentation policy7.38; if revocation no longer permits display, remove it. No hidden tombstone list. Never reconstruct unavailable facts from older view.

### 7.31.15. Observed evidence (NET-FULL15)

**Принято:** 704 T/R carries exact ref (initialStateRef naming in T), publicationOrdinal, publicationEpoch, completedTick and appliedEvidence discriminant applied; emit only after actual coherent factory/apply. Initial/recovery mandatory exact receipt, ordinary Full candidate latest applied at up to2Hz with preoffer coalescing only; no cumulative guarantee. Host retains bounded offered metadata candidate32 recent per recipient, <=5s, plus pinned required startup/current recovery receipt until parent completion; reserve before offer and retire optional oldest. Match validates exact offered ref/epoch/ordinal/tick and actual origin before recording observation, unknown/evicted optional receipt cannot establish base; no arbitrary map or reply amplification. Delta exact retained complete bases separate7.32, no reuse of Full metadata as base content. Mandatory pinned evidence never evicted merely to admit optional.

### 7.31.16. Resync (NET-FULL16)

**Принято:** 705 current R carries reason closed candidate missingBase/staleLineage/invalidCandidate/applyFailed plus current last applied ref metadata if known; no arbitrary requested state ID/recipient/config or raw error. Only authorized recoverable route, coalesce one outstanding request per participant, candidate max2 attempts within actual owner deadline; authority checks current scope and produces fresh complete publication or explicit safe fault, never replays private history. Structural invalid/forged source faults instead of automatic retry. Exact timeout and phase rules7.36/42. Recovery must satisfy 7.29 input safety and readiness; no auto host migration.

### 7.31.17. Retention and memory (NET-FULL17)

**Принято:** Host per recipient one optional unpublished candidate, offered metadata ledger and mandatory source only within shared 256KiB pending and separate4MiB staging; no full-state per-tick history. Receiver one current complete protocol document if needed for verification/Delta qualification plus one candidate under aggregate4MiB inbound content staging; candidate decode/normalized Game representation and old/new actual bytes charged separately. Retain current duplicate identity/equality evidence under bounded ownership; when equality cannot be established for exact current ref, fault/resync rather than reapply. No unlimited retained copies, pinning or parser tasks. Delta base/history7.32 and Presentation buffer7.38 distinct; actual W2 memory/capture/apply7.47.

### 7.31.18. Startup and recovery (NET-FULL18)

**Принято:** 701 tick0 per frozen agreement and actual seat, immutable initial publication per participant, no simulation step during preparation. 704 actual apply and StartPrepared exact same initialStateRef plus real local resources; both activation gates7.18. Initial transfer metadata and content must match same ref; duplicate no factory rebuild. Recovering surviving run fresh authorized full with new binding context and cleared uncertain baselines, exact receipt then recovery readiness/activation; unresolved neutralization blocks7.29/42/43. No automatic restore from remote or old input replay.

### 7.31.19. Verification and handoff (NET-FULL19)

**Принято:** Verify semantic/network separation, same/lower tick and ref rules, per-recipient closure, unavailable/zero/omitted, duplicate/retired conflict, context lease and local incarnation, inline/transfer equality, atomic apply, observed evidence, required readiness, resource cleanup and Solo no network. No runtime tests, source, dependencies or prototypes. Next7.32 Delta Snapshot & Baselines; exact component/physics/gameplay fields7.33–35, validation/resync7.36, measured W2 feasibility7.47, final registry7.49, tree7.50, tests7.51.

## 4. Semantic contract and external envelope

Existing conceptual Game shape from6.27 (not implementation):
```ts
type tAvailableFact<T> =
  | { readonly kind: 'known'; readonly value: T }
  | { readonly kind: 'unavailable' };
interface iParticipantState {
  readonly schemaVersion: number;
  readonly participantId: tParticipantId;
  readonly completedTick: number;
  readonly entities: readonly iAvailableEntity[];
  readonly relations: readonly tAvailableRelation[];
  // Explicit compatible public config and approved owner sections.
}
```
Unavailable tag only when category disclosure authorized, otherwise closed variant omission. Known false/zero/empty distinct. No universal completeness, hidden geometry or placeholder. Fixed owner sections include permitted definition/config, entity/physical/functional relations, character/control, machines/energy/signals, damage, environment/mode/resource facts; exact leaves7.33–35. No raw solver/ECS, full pending FIFO, allocators, continuationRevision, clock/peer/route or opaque Game token.

Candidate Match-only contract:
```ts
type tActionContextAvailability =
  | { readonly kind: 'current'; readonly ref: tActionContextRef }
  | { readonly kind: 'unavailable' };
interface iFullPublicationPayload {
  readonly stateRef: tStateRef;
  readonly publicationOrdinal: number;
  readonly publicationEpoch: number;
  readonly completedTick: number;
  readonly actionContextRef: tActionContextAvailability;
  readonly scopedState: iParticipantState;
}
```
Metadata tick must equal scopedState.completedTick. stateRef random16B canonical base64url22, immutable exact publication. InitialStateRef equals first publication ref, 701 uses initialStateRef naming instead of duplicate field. Initial ordinal1/epoch1/tick0; positive safe ordinal scoped Run+recipient+epoch, gaps allowed, continue on rebind, reset only authorized new epoch. Different recipients distinct refs; no global counter. Ref not authentication; actual binding and agreement checks mandatory. Action context per7.27 and 605 input lease independent; local Limited incarnation renews every successful apply, authority ActionContextRef does not rotate merely for ordinary snapshot. No blind stale remap. Initial metadata does not activate input.

| Field group | Policy |
| --- | --- |
| Own identity/control and results | approved recipient facts; results separate protocol |
| Available entity/definition/pose | entity and each field allowed |
| Construction and physics relations | authorized endpoints and attributes or explicit opaque boundary |
| Energy/signals/condition | specific owner and permission, not visible-object inference |
| Mode/world/resource facts | rule-approved scope, no unknown-as-zero |
| Native handles/global continuation and private FIFO | forbidden |

## 5. Publication and transport

```mermaid
flowchart TD
 G[Coherent Full Game boundary] --> P[Game authorized participant projection]
 P --> I[Owned immutable DTO and publication reference]
 I --> V[Current scope / byte / deadline checks]
 V --> F[Inline 701 or 702]
 V --> T[Purpose-bound complete transfer if essential]
 F --> R[Receiver strict context and semantic validation]
 T --> R
 R --> A[Limited factory or guarded apply]
 A --> O[Actual application evidence]
 O --> S[Consumer rebind and readiness gate]
```
No claim identical boundary if projections captured at different times. Recheck authorization before offer after async work; if current scope uncertain discard unsent and recapture. Postcommit failure not rollback. 701 T preparing, 702 R active/recovering, 704 T/R actual applied,705 R resync; no new registry ID, 72 preliminary. 701/702 <=8192B including12B header; ordinary oversized state not periodic bulk. Essential full transfer serializes same normalized publication content excluding wire seq/context under X current parent and purpose; parentRef binds exact publication identity/epoch/ordinal/tick and applicable txn, verify against content, no second oversized frame or partial apply. SHA256 content digest exact bytes and manifest digest per7.24; semantic comparison normalized approved data, not raw JSON byte equality. Actual final schema7.49. 4MiB staging/reassembly separate ceilings and actual release, not guaranteed transferable size. Apply conservative 7.24 deadline/rate gate. 

## 6. Freshness, atomic replacement and evidence

Current authorized route, exact participant/run/epoch and compatible config/schema first. Compare ordinal independent of tick. Static examples assume current applied epoch1 ordinal7 tick100 ref a, exact same normalized content for duplicate:
| Incoming ordinal | Tick | Epoch | Ref | Policy |
| ---: | ---: | ---: | --- | --- |
| 8 | 100 | 1 | b | apply |
| 7 | 100 | 1 | a | duplicate |
| 6 | 101 | 1 | c | stale |
| 8 | 99 | 1 | d | stale |
| 1 | 20 | 2 | e | requiresAuthorizedRebase |
| 7 | 100 | 1 | f | conflict |
Six synthetic decision checks passed. Same ref with conflicting retained content faults; stale retired ref never newly applied; cannot prove all historical conflicts with finite memory. New epoch only authorized transition, full refresh required. Same-run rebind new publication ordinal, no implicit lower tick. No remote clock ordering.

```mermaid
stateDiagram-v2
 [*] --> received
 received --> rejected
 received --> validated
 validated --> rejected
 validated --> candidate
 candidate --> rejected
 candidate --> swapped
 candidate --> faulted
 swapped --> applied
 swapped --> faultedAfterSwap
```
Static 8 reachable states, 9 transitions. Match validates strict wire and semantic metadata; Game independently validates complete DTO, builds candidate, resolves references, guarded swap at ready/paused idle. Limited only, same participant for lifetime. Set supplied completedTick, renew local incarnation, invalidate old consumers and stale target occurrences; no simulation, ordinary spawn/debit/events or automatic resume. Old data not merged. Expected reject leaves old coherent state only if integrity known; mark stale/unavailable and gate input. After actual swap, consumer/cleanup failure does not undo apply or trigger reapply; keep actual fact, separate readiness and fault. No old revoked facts current.

| Prior / current | Meaning |
| --- | --- |
| absent / available | new local representation |
| available / available | complete permitted record replacement |
| available / absent | revoke local availability, not global destruction |
| explicit authorized destruction | actual allowed semantic fact/event |
| revoked / available | re-create under new local context |

704 exact stateRef (initialStateRef in T), ordinal, epoch, tick, appliedEvidence=applied. Only successful coherent factory/apply, not bytes received/verified. Required exact startup/recovery evidence, ordinary Full candidate latest successful apply up to2Hz; no cumulative ACK. Sender offered metadata candidate32/recipient <=5s, plus pinned required active startup/recovery receipt until parent completion. Unknown evicted optional receipt cannot establish base. No complete retained Delta history from metadata alone. 705 one outstanding current authorized request, closed safe reason and last applied ref metadata if known, max2 attempts within owner deadline candidate; actual phase/deadline7.36/42. No arbitrary history request or disclosure. 
701 tick0 under frozen agreement; StartPrepared actual apply + real required resources, both activation gates7.18. Recovery fresh complete scope, current authorized binding, input safety7.29 and 7.42/43; no auto activation on TransferCompleted.

## 7. Resource and verification gates

| Resource | Candidate |
| --- | --- |
| ordinary encoded unit | <=8192B |
| 704/705 encoded unit | <=2048B |
| optional unpublished complete candidate | one per recipient within shared budgets |
| offered metadata | 32 / recipient, <=5s plus pinned mandatory receipt |
| ordinary Full observation | up to2Hz |
| transfer staging / reassembly | 4MiB each aggregate, actual custody separate |
| inbound candidate | one aggregate complete content staging lease |
| current protocol document | one per recipient where required; measured actual bytes |
| resync | one outstanding, <=2 attempts within owner deadline |

No new unbounded queue or per-tick history. Actual old/new Limited representation, JSON/scanner/normalized candidate, current document, SDK/native copies measured separately; no total heap claim. Delta history7.32 and Presentation7.38 separate. Full-first feasibility still open, actual W2 bytes/capture/apply and memory7.47. Candidate Match sync publication/full/validation and receiver ports, existing Game public API unchanged, final tree7.50.

| Scenario | Required later oracle |
| --- | --- |
| metadata and Game DTO separation | no network dependency |
| per-recipient scope/known zero/omission | exact permitted facts, no hidden data |
| revoked access during async encode | no stale disclosure |
| same tick new ordinal / duplicate / stale / epoch | correct freshness, no duplicate apply |
| transfer manifest/content mismatch | no apply |
| failed candidate / post-swap consumer failure | actual distinct facts, no rollback |
| availability revoke / reappear | no false destruction or old refs |
| ActionContextRef and local incarnation | no blind refresh |
| 704 vs transfer vs readiness | distinct exact evidence |
| evicted optional ACK / mandatory pin | no guessed base |
| resync/failure / input safety | bounded, no premature activation |
| Local/Remote/Solo | same shared policy, no Solo codec |

Static graph and six freshness fixtures only, no actual Game, codec or network test. Final schemas7.49, testing7.51.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-FULLR01 | Network metadata enters Game DTO or API | Critical | 7.48/51 |
| NET-FULLR02 | Unavailable defaults to zero/false or hidden placeholder | Critical | 7.33/51 |
| NET-FULLR03 | Owner fact duplicated with conflicting values | Critical | 7.35/51 |
| NET-FULLR04 | Unsent snapshot still exposes revoked scope | Critical | 7.45/51 |
| NET-FULLR05 | Mixed boundary or failed P11 projection | Critical | 7.34/51 |
| NET-FULLR06 | Ref reused for different publication | Critical | 7.36/51 |
| NET-FULLR07 | Ordinal resets on rebind or interpreted as wire seq | Critical | 7.42/49 |
| NET-FULLR08 | InitialStateRef differs from actual applied reference | Critical | 7.18/51 |
| NET-FULLR09 | Action context confused with Limited incarnation or input lease | Critical | 7.29/51 |
| NET-FULLR10 | Blind token refresh authorizes stale action | Critical | 7.36/51 |
| NET-FULLR11 | Hidden relation endpoints or counts leak | Critical | 7.45/51 |
| NET-FULLR12 | Partial visible assembly claimed complete | Critical | 7.34/39 |
| NET-FULLR13 | Transfer manifest/content/ref mismatch applied | Critical | 7.36/51 |
| NET-FULLR14 | Oversized ordinary snapshot silently partial-applied | Critical | 7.47/51 |
| NET-FULLR15 | Unapproved epoch jump or lower tick applied | Critical | 7.36/51 |
| NET-FULLR16 | Duplicate apply renews context unnecessarily | Critical | 7.51 |
| NET-FULLR17 | Game swap or rebind failure creates fabricated receipt | Critical | 7.36/51 |
| NET-FULLR18 | Old revoked data remains current after failed apply | Critical | 7.45/51 |
| NET-FULLR19 | Availability revocation treated as destruction/refund | Critical | 7.33/51 |
| NET-FULLR20 | StateObserved confused with TransferCompleted/readiness | Critical | 7.18/42 |
| NET-FULLR21 | Evicted optional ACK used as Delta base | Critical | 7.32/51 |
| NET-FULLR22 | Mandatory startup receipt evicted | Critical | 7.18/51 |
| NET-FULLR23 | Resync exposes arbitrary history or floods transfers | Critical | 7.46/51 |
| NET-FULLR24 | Decoded/old/new representation memory unbounded | Critical | 7.47 |
| NET-FULLR25 | Recovery bypasses unresolved input neutralization | Critical | 7.42/43 |
| NET-FULLR26 | Semantic ID disclosure assumed side-channel free | High | 7.45/52 |
| NET-FULLR27 | Numerical caps insufficient for actual W2 state | High | 7.47 |
| NET-FULLR28 | Design contract treated as implemented/tested | High | 7.51/52 |

All open; earlier risks retained.

## 9. Handoff

19 decisions, 28 risks (25 Critical, 3 High). Selected explicit external publication envelope, scope/availability semantics, exact references and freshness, inline/transfer parity, atomic apply and bounded actual application evidence. Exact domain leaf schemas, Delta, actual cost and recovery remain open. Next7.32 — Delta Snapshot & Baselines. No source, dependencies, prototype, deployment, provider activation, Blind writes or stage8.
