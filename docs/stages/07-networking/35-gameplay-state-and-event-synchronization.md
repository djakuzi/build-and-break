# Rivet Paradox — Gameplay State & Event Synchronization

## 7.35 — Gameplay State & Event Synchronization

**Date:** 2026-12-07  
**Status:** owner-specific scoped gameplay and event design; final leaf schemas, transfer qualification and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main fedb05cd49f9d7ad61eb8705e712aaf89f78306e.  
**Plan:** [Networking plan](00-networking-plan.md), [Registry](20-message-contracts-and-registry.md), [Reliability](23-reliability-and-idempotency.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Command results](29-command-results-and-input-recovery.md), [State](30-state-synchronization-architecture.md), [Full](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md), [Entities](33-entity-and-component-synchronization.md), [Structure](34-structural-and-physics-synchronization.md).

## 1. Evidence

Reviewed actual RP [6.13 Participants Commands Events](../06-architecture/13-participants-commands-and-events.md), [6.15 Character](../06-architecture/15-character-and-world-interaction.md), [6.18 Machines](../06-architecture/18-machines-and-mechanical-systems.md), [6.19 Energy](../06-architecture/19-energy-architecture.md), [6.20 Signals Automation](../06-architecture/20-signals-and-automation.md), [6.21 Combat Damage](../06-architecture/21-combat-damage-and-destruction.md), [6.22 Anomalies](../06-architecture/22-anomalies-and-field-systems.md), [6.23 Environment Modes Resources](../06-architecture/23-environment-modes-and-resources.md), [6.24 Blueprint](../06-architecture/24-blueprint-architecture.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.42 Review](../06-architecture/42-architecture-review.md), network 7.20/23/24/29 and preceding state design. 6.42 Damage ownership supersedes earlier Character health wording. 6.27 event-time and boundary authorization, no hidden event count, no historical event synthesis. 7.24 Blueprint disabled pending purpose/direction and exact contract. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only supports filtered state/events, independent critical results and no duplicated reactions; RP does not adopt dedicated-server or 20–30Hz assumptions. No external technology claims or runtime implementation.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-GAME01 | Authority and ownership | Coherent owner-specific facts plus independent events/results |
| NET-GAME02 | Machines | Capability-keyed actual and requested state |
| NET-GAME03 | Energy | Settled boundary balance and typed independent functional edges |
| NET-GAME04 | Signals | Typed committed sample, validity and semantic port identity |
| NET-GAME05 | Automation | Expose approved outputs and operating facts, not private continuation |
| NET-GAME06 | Damage and combat | Canonical condition separate from occurrence and effect requests |
| NET-GAME07 | Character and custody | Semantic actor state, grants and actual interaction |
| NET-GAME08 | Anomalies and environment | Available effective facts without hidden source reconstruction |
| NET-GAME09 | Modes and resources | Logical phase, terminal result and actual ledger separate from Match lifecycle |
| NET-GAME10 | Blueprint content | Portable description not live world or hidden state |
| NET-GAME11 | Blueprint command and upload | Inline first; optional bounded upload has no mutation authority |
| NET-GAME12 | Event taxonomy | State is durable truth, semantic and presentation occurrences distinct |
| NET-GAME13 | Event authorization | Conservative event-time and committed-boundary intersection |
| NET-GAME14 | Event identity | Recipient-visible stream ordinals, separate from Game ordering |
| NET-GAME15 | Wire contract | Preserve existing IDs, typed scope-safe occurrence envelopes |
| NET-GAME16 | Receiver and dedup | At-most-once local reaction within current live observer |
| NET-GAME17 | Event ordering and dependencies | State/event arrival independent, no speculative current mutation |
| NET-GAME18 | Backpressure and retention | Bound events, prioritize mandatory outcomes, no hidden history |
| NET-GAME19 | Verification and integration | Owner schemas and test gates, no runtime implementation |

## 3. Decisions

### 7.35.1. Authority and ownership (NET-GAME01)

**Принято:** Full Game owns mechanics, rule decisions, resources and P11. Host Match receives authorized owner projections and event batches, encodes and schedules, Player reconstructs full Participant State and Limited applies. No client rule simulation or direct ECS mutation. Preserve 6.42 correction: Damage owns health/condition; Character owns locomotion/impairment interpretation. Host-local same protocol, Solo direct. Source6.13/27/42 and NET-SYNC14.

### 7.35.2. Machines (NET-GAME02)

**Принято:** Key by entityId+capabilityKey, exact definition/config; separate ConnectionId mechanical coordinate per7.34, authorized desired control/target, enabled/operational state and observed actual rate/effort with units/quality if supported. No mandatory machine/vehicle entity, no implied target achievement, energy grant or exact work from nominal motor settings. Unknown not zero. Machines owns capability state; Participants grant, Physics motion, Energy balance, Damage condition remain distinct. No native servo cache.

### 7.35.3. Energy (NET-GAME03)

**Принято:** Energy-owned storage key entityId+capabilityKey, allowed settled charge E and capacity C in J, allowed source/port/link state and actual supported settlement observations with interval/tick, quantity/units and quality. Exact typed link identity and endpoint entity/capability/port; direction/compatibility/limits authorized separately. P4 demand, P5 grant and P7 settlement are different; ordinary committed balance only, grant/demand diagnostics explicitly marked not actual debit or production. Do not send private reservations/routing path, hidden source capacities or infer electrical connectivity from structural graph. No same-tick regeneration claim or local energy simulation. Unknown charge != empty.

### 7.35.4. Signals (NET-GAME04)

**Принято:** Boolean or finite bounded Number with owner-declared quantity/unit, exact entity/capability/port key and definition revision; known value incl false/0, unavailable if category authorized, omission otherwise. Authorized sample producedTick and validity contract distinguish stale/disconnected/unpowered without leaking reason. Links separate typed owner graph, required endpoints resolve or explicit allowed boundary. P5b candidate outputs/memory commit P11, consumed next eligible logical tick per6.20, no network/client recomputation or implicit conversion. No arbitrary object/event/script signal payload.

### 7.35.5. Automation (NET-GAME05)

**Принято:** Automation-owned controller key entityId+capabilityKey, exact approved config and allowed enabled/status/output facts; timers/progress only explicit authorized semantic read, not executable code or generic memory dump. Private controller memory, RNG, pending outputs and internal causal graph not required for baseline Limited read. No client evaluation to fill unknown samples; cycles and timing remain Game rules. Signal samples owned by Signals, no second canonical output store. Power starvation not indefinite hold of old facts.

### 7.35.6. Damage and combat (NET-GAME06)

**Принято:** Damage owns per-entity and physical-connection condition; allowed normalized integrity in [0,1] only if owner contract uses it, character health exact owner schema, approved disabled/broken flags separately. Combat owns allowed capability action/cooldown facts, actual P11 attack/effect observations; no client-reported hit/damage, raw contact manifold, private resistance or duplicated HP. Effect requests and P7/P8 intermediate proposals not public committed facts. Missing entity not destruction; damage event not another damage command. Collision and attack channels do not automatically duplicate damage.

### 7.35.7. Character and custody (NET-GAME07)

**Принято:** CharacterId narrowed EntityId, authorized actual pose/movement/support or unavailable, locomotion/attachment/seat facts and permitted inventory/custody refs via Interaction owner. Participants owns actual control binding and revision, not network inputLeaseRef (Match metadata). Damage owns health; Energy device charge not character duplicate. Required relations resolve within scope, unknown support not airborne or grounded by default. No camera/renderer input, native character controller, hidden inventory or inferred respawn; actual respawn/defeat distinct from disconnect and participant identity.

### 7.35.8. Anomalies and environment (NET-GAME08)

**Принято:** Use approved zone/world definition key+revision or entity/capability/effect key, runtime effect ID only if actual owner defines it. Authorized region/source/activation/config/intensity and effective gravity vector in m/s² with coherent sample semantics where allowed. Effective field may be known while source undisclosed; no hidden position/count/shape placeholder. Missing field source not proof ordinary gravity, no client force evaluation or energy inference. Environment mutable object/resource availability owner facts separate; no streaming or new field rules.

### 7.35.9. Modes and resources (NET-GAME09)

**Принято:** Modes projects exact compatible mode kind, current committed phase, enteredTick and optional authorized deadlineTick, objective/ready/result fields and permitted participant/side facts. P9 scheduled next phase effective P1, terminal P9 result committed P11; UI countdown from logical time advisory, no client deadline transition or declared winner from connectivity. Resources own allowed budget/account balance and settled cost; Interaction item custody, Energy operational power independent. Unlimited build budget not infinite power; no hidden opponent resource disclosure. Terminal result recoverable in complete state and existing RunEnded lifecycle1104 with exact reason/result policy; host loss without proof unknown, no fabricated winner. 7.43 final interruption semantics.

### 7.35.10. Blueprint content (NET-GAME10)

**Принято:** 6.24 capture requires explicit authorized selection/closure, immutable definition refs, blueprint-local IDs/frames, allowed config and internal physical/functional links. Client storage/file decoding separate; Game validates portable semantic data, no source live IDs/charge/condition/velocity/control lease/logic memory/native handles. Limited capture only if approved sufficient facts; missing dependency reject or permitted cut/warning, no hidden graph expansion. No automatic sharing/download, no remote URL or arbitrary executable content. Placement creates new IDs and ordinary initialized state through Game; no copied stored energy, permissions or budget.

### 7.35.11. Blueprint command and upload (NET-GAME11)

**Принято:** 501 approved discrete Blueprint placement leaf inline complete description if fits8192B and actual Game limits. For larger allowed portable descriptions design conditional existing Blueprint X transfer P→A only active R, one staged upload per participant within existing aggregate transfer lease, <=2MiB raw UTF8 JSON codec1 and existing import bounds. Exact parentRef {blueprintOfferRef,actionContextRef}; random16B offer ref, actual route/run/generation, current authorized eligible placement capability, no placement reservation or ordinal consumption by manifest. 901–908 validate purpose/digest/size/deadline and semantic portable DTO; 904 only bytes verified, not placement authorization. 501 later carries approved stagedBlueprintRef (offer ref+transferId+contentDigest) plus exact CommandRef and semantic placement data, no raw file. Bind to same actual participant/context, one-use custody; after external reservation consume reference once and pass complete validated description through ordinary Game admission/cost checks, even on rejection cannot reuse consumed upload. Duplicates status-only; no transfer-created effect. Candidate verified staging expiry10s local after semantic validation, clipped by parent and actual context; no reconnect resume, late cancel not undo command, release on invalidation. 7.24 32KiB/s encoded remote cap,120s transfer deadline and10s margin unchanged. Large upload remains disabled until 7.49 exact leaf/parent schemas, Game capability, quota/custody and7.47 feasible actual CPU/memory/rate; no new message ID or mandatory feature.

### 7.35.12. Event taxonomy (NET-GAME12)

**Принято:** 801 SemanticEvent critical actual scoped committed fact needed by consumer (e.g. allowed control revoke, objective transition, destruction fact); 802 PresentationEvent state class expirable cosmetic cue (e.g. approved impact/sound cue). Required own command outcome only canonical 601/602/604, input evidence605, RunEnded1104 lifecycle; same underlying fact may be represented in state and event but no second outcome owner or reaction. Do not duplicate critical own outcome as independent 801 with second identity. No event sourcing, no general remote effect execution or patch, no raw solver contact stream. All enabled semantic facts recover durable current state or dedicated retained receipt; if an essential historical occurrence is not recoverable, define explicit retained owner contract before enabling it, not assume reliability.

### 7.35.13. Event authorization (NET-GAME13)

**Принято:** 6.27 capture bounded event-time eligibility before removal/ownership change; P10/P11 current committed-boundary authorization and kind-specific projection. Omit or redact if either unavailable. Boundary may explicitly authorize confirmed destroyed entity without live presence; don't require current entity existence for approved destruction. Recheck current route/scope at first offer and delayed consumer use; revoked optional queued cue discarded, mandatory receipt redacted only per approved contract or fault. No replay when later visible, no hidden target/source IDs/counts/causal graph, no generic object stripping. Postcommit send loss does not rerun Game.

### 7.35.14. Event identity (NET-GAME14)

**Принято:** Game projects dense authorized per-batch visible order with completedTick and optional allowed participant-local correlation, no full/global event ordinal. Match assigns per-recipient per-class monotonic positive safe eventOrdinal at first accepted offer, eventRef random16B canonical, scoped RunId+recipient+publicationEpoch+class. Assign tentative identity once before encode, rejected preaccept may discard without consuming ordinal; accepted seq/ordinal immutable. Preserve event ordinal high-water across same epoch rebind, authorized new epoch resets with explicit fence. Distinct classes independent, no implied cross-class ordering or gaps in hidden full events. One logical event carries one approved occurrence; batch ordering within class respects actual visible order. No empty batch/hidden count. Exact normalized identity conflict while retained faults.

### 7.35.15. Wire contract (NET-GAME15)

**Принято:** 801/802 A→P current R active, <=8192B incl header, no new ID (72 candidate registry). Payload eventRef,eventOrdinal,publicationEpoch,completedTick, closed kind-specific event, dependency variant independent or required compatible state evidence (exact ref or approved semantic target/revision and minimum completedTick), optional allowed local command correlation only when not duplicate result. No arbitrary generic event name or arbitrary state pointer. 801 nonreplaceable first-offer FIFO within stream, 802 optional expirable before offer, no replay of already accepted unit. No new application event ACK or broadcast. Exact leaf policy/schema 7.49.

### 7.35.16. Receiver and dedup (NET-GAME16)

**Принято:** Validate actual source/route/epoch/phase, closed kind, scope/dependency and positive ordinal before admission. Maintain separate class high-water across same-epoch rebind; ordinal<=highWater never redeliver reaction; retained exact recent identity conflict faults, evicted old occurrence simply retired. Advance high-water before dispatch to local consumer or bounded dependency buffer; pending record at most one execution, listener exceptions not retry. Optional skipped occurrence not proof no event; no requirement global contiguous eventOrdinal after rebind. Current wire seq stricter7.22 unchanged. Mark consumed even if local effect throws; no exactly-once distributed or crash persistence guarantee. No replay of historical events on Limited apply, resync or reappearance.

### 7.35.17. Event ordering and dependencies (NET-GAME17)

**Принято:** 801/802 may arrive before or after applicable state; committed occurrence evidence itself not proof corresponding snapshot applied. Independent authorized notifications may dispatch immediately, entity-bound cue/interaction requires compatible current identity, epoch, representation and approved dependency. Never resurrect hidden or retired entity to play cue. Candidate optional dependency wait<=200ms local from validated receipt and discard on incompatible scope/epoch or expiry; required event cannot silently expire: durable state/owner result recovery or explicit fault under7.36/41. No arbitrary dependency DAG; current applied ordinal >= target is not enough if semantic representation incompatible. Historical fact can notify without current target only explicit allowed kind. No synthetic damage/spawn on apply.

### 7.35.18. Backpressure and retention (NET-GAME18)

**Принято:** Use existing aggregate pending256KiB/256 units incl32KiB/32 critical reserve, ingress128KiB/128, 7.24 pump and rate. Candidate per recipient max16 pending dependency occurrences incl critical, total64KiB within existing ingress/decoded custody, optional <=8/32KiB; exact recent identity metadata32/class,<=5s, lifetime high-water only, no arbitrary replay log. Reserve mandatory compact event/result capacity before P11 where required by6.13; inability to retain required fact explicit owner fault rather than silent loss. Optional event coalesce only approved equivalent before first offer; expiry never changes gameplay. 801 critical age250ms escalation not silent drop; 802 age200ms optional policy. On interruption discard cosmetic pending, recover durable facts and exact command/status receipts; no historical cosmetic replay or unlimited event catch-up. Actual W2 event volume/CPU measured7.47.

### 7.35.19. Verification and integration (NET-GAME19)

**Принято:** Match sync owner-section adapters, scoped event router/dedup and Blueprint transfer owner within existing protocol/Match graph; Core neutral bytes, Game source independent, Presentation only approved reactions, App read models. Verify state/result/event distinctions, owner units, unknown facts, event-time/boundary redaction, stale revision, repeated events, apply before/after, listener fault, recovery, Blueprint transfer without command, consumed ref, actual P2/P11 effect and overload. Domain exact leaves, event policy and transfer enablement7.49; resync7.36, performance7.47, tree7.50, test7.51. No runtime tests/code/deps/prototype/provider/deployment. Next7.36 State Validation & Resynchronization.

## 4. Gameplay owner-section matrix

All leaves complete approved records, not live component dumps. Scope per record/field; known, unavailable and omitted distinct. Exact types and ranges per actual Game owner; this matrix is candidate projection coverage, not a promise of public visibility.

| Owner | Stable key | Candidate authorized facts | Not inferred or transmitted |
| --- | --- | --- | --- |
| Machines | entity+capability | requested target, actual observed rate/status, allowed effort/quality | native actuator cache, target achievement |
| Energy | entity+capability, energy link ID | settled J balance/capacity, permitted port/link and interval facts | hidden grants/routes, demand as debit |
| Signals | entity+capability+port, signal link ID | typed committed sample, producedTick, validity, link | unknown=false/0, private source |
| Automation | entity+capability | approved config/status/progress/output association | arbitrary executable logic, hidden memory |
| Damage | entity or ConnectionId | condition, approved health/integrity and failure flags | duplicate health, raw damage requests |
| Combat | entity+capability | approved cooldown/action and committed effect facts | client hit authority, contact replay |
| Character | CharacterId | actual available movement/support/attachment | hidden support, camera/native controller |
| Participants / Interaction | participant binding / semantic item | grant revision, authorized custody | network lease, guessed ownership |
| Anomalies / Environment | approved zone/source/effect key | effective gravity, allowed source/region/status | hidden source or assumed default field |
| Modes / Resources | mode / authorized account | committed phase, logical ticks, objective/result, settled budget | wall-clock winner, opponent private ledger |
| Blueprint | local portable IDs | approved immutable description and operation outcome | runtime charge/condition/IDs, native snapshot |

Owner facts captured at one coherent boundary; no P5 grant mixed with unrelated P7 balance as same fact. Signal example: S[k] committed at P11, usable under actual next-tick validity contract, not recomputed by Match. P9 next phase request not yet effective phase until P1, terminal P9 result P11 committed. Actual mode result distinct from interruption/unknown. Delta per7.32 keyed by actual owner semantic key, whole-record upsert and authorized remove; no generic paths or duplicate canonical facts. Structural/control changes coherent with 7.34, no independently applied gameplay patch. 

## 5. State, command evidence and events

```mermaid
flowchart TD
 G[Full Game P10/P11] --> S[Scoped current state]
 G --> R[Scoped command and input evidence]
 G --> E[Event-time and boundary authorized occurrences]
 S --> L[Full or Delta to Limited apply]
 R --> A[Match outcome ledger / App]
 E --> V[801 semantic or 802 presentation]
 V --> D[Validated occurrence fence and dependency policy]
 D --> P[App / Presentation reaction]
```
No arrow from event consumer to canonical Game mutation. Own command evidence 601/602/604, InputStatus605, terminal lifecycle1104; no duplicate outcome owner in801. Required semantic event must be recoverable as durable state or explicit retained owner receipt; historical essential fact without recovery contract disabled until qualified. No generic event replay or ACK. Actual P11 only; no event from uncommitted tick or postcommit delivery retry of simulation.

| ID | Type | Context | Cap | Policy |
| ---: | --- | --- | ---: | --- |
| 801 | SemanticEvent | R active A→P | 8192B | critical, nonreplaceable |
| 802 | PresentationEvent | R active A→P | 8192B | optional state class, expirable |
| 602 / 604 | CommandResult / Status | existing R | existing | exact original operation evidence |
| 605 | InputStatus | existing R | 2048B | held evidence |
| 1104 | RunEnded | existing R active/ending | 8192B | actual scoped result or explicit lifecycle reason |

Conceptual envelope, final7.49:
```ts
interface iScopedOccurrenceMetadata {
  readonly eventRef: tEventRef;
  readonly eventOrdinal: number;
  readonly publicationEpoch: number;
  readonly completedTick: number;
  readonly dependency: tApprovedEventDependency;
}
```
801/802 closed per-kind payload and permitted local correlation only. Ref canonical random16B, ordinal positive safe monotonic per recipient/run/epoch/class assigned on first accepted offer; no global Game event ID. Actual source and current R, seq and phase mandatory. Tentative identity discarded on rejected preaccept, no rewrite after acceptance. Dense visible order in Game batch, no hidden count/gaps; class streams independent, accepted mandatory order preserved. No empty batches, no inferred total order across state/results/events. High-water survives same-epoch rebind, new authorized epoch explicitly fences; no reset from ordinary Full apply. Recent exact identity conflict faults; older retired ordinal never redelivers. Advance high-water before consumer or dependency-buffer admission, reserve first; listener throw no retry. No exactly-once crash guarantee. 

Authorization: event-time proof captured bounded before source removal, AND P10/P11 boundary proof, kind-specific safe redaction. Actual approved destruction can remain disclosable after deletion; no hidden target placeholders. Recheck current permission before offer and delayed consumer reaction. State may arrive before/after event. Independent notification allowed; entity-bound cue waits compatible current semantic target/revision and required state evidence, not merely greater ordinal. Optional age200ms then discard, scope change/epoch fences, required event recovery or explicit fault, no silent expiry. No sound/animation triggered from Full/Delta apply, no invented damage or historical replay.

## 6. Blueprint transfer and placement

Inline approved 501 leaf preferred within8192B including envelope. Conditional staged upload (not enabled yet):
```mermaid
sequenceDiagram
 participant P as Player Match
 participant A as Authority Match
 participant G as Game
 P->>A: 901 Blueprint manifest, current authorized R parent
 A-->>P: 902 reservation
 P->>A: 903 bounded chunks
 A-->>P: 904 verified bytes
 A->>A: validate portable DTO and retain one-use staged ref
 P->>A: 501 exact commandRef + staged ref + placement intent
 A->>A: actual binding, context, dedup and reservation
 A->>G: ordinary complete semantic command once
 G-->>A: actual admission and later P11 result
 A-->>P: 601 / 602 or known denial
```
904 does not mean semantic readiness; if 501 arrives before validation complete deny known not submitted rather than hidden unbounded wait. Sender can submit after verified bytes but validation may still reject; exact semantic-ready handshake/status refinement7.49 is enablement blocker, no invented success ACK. Upload parentRef {blueprintOfferRef,actionContextRef} exact current participant/run/binding, offer ref random16B; 501 staged ref includes offerRef, transferId and contentDigest. No operation ordinal consumed or world mutation by transfer. One upload staged per participant and aggregate transfer lease; exact content and current permission, consume once after external reservation, complete semantic validation and ordinary cost/placement permission. Duplicate 501 status-only, no replay; invalid/expired ref explicit denial, no auto reuse. Candidate expiry10s from actual semantic validation, clipped by owner context, cancel before submit releases custody, after Game admission no undo. No partial placement or bypass Game expansion. No remote file URL/code, source runtime state or global IDs. Initial values normal creation policy. Large upload disabled until final7.49 registry/semantic readiness, resource and owner capability reviewed; inline subject to same Game validation.

2MiB raw cap, chunks3072B, worst overhead526B each from7.24: 683 chunks; conservative 2456410B encoded charge, 74.96s at32KiB/s, plus10s margin = 84.96s against120s candidate transfer deadline, clipped by actual eligible phase. Arithmetic only, not actual throughput or permission. No extension by progress, actual staging/decoded/normalized/expanded custody accounted separately. Do not consume mandatory initial/recovery/safety reserve. Existing 901–908 IDs, no new message, 72 preliminary registry entries.

## 7. Bounds and verification

| Resource | Candidate |
| --- | --- |
| event encoded unit | <=8192B |
| pending dependency occurrences | <=16 / recipient, <=64KiB within ingress custody |
| optional subset | <=8 / recipient, <=32KiB within same cap |
| recent identity metadata | 32 / class / recipient, <=5s |
| ordinal fence | current run/epoch/class lifetime |
| optional cue wait / queue age | <=200ms |
| critical age escalation | 250ms, not drop |
| aggregate pending / ingress | existing256KiB/256 and128KiB/128 |
| critical reserve | existing32KiB/32 entries, not separate extra capacity |
| verified Blueprint staging | one per participant within aggregate actual transfer lease, <=10s candidate |

Reserve mandatory compact evidence before irreversible P11 where required, optional expiry/coalesce only before accepted offer and approved semantics. Actual retained/decode/consumer costs separate; no per-tick event history or replay log. Candidate limits unmeasured. Event loss after commit never redoes Game. Surviving authority recovery uses current scoped state and exact retained command/terminal evidence, no cosmetic replay; unresolved nonrecoverable required event fault. Actual input neutralization blocker7.29 retained.

| Static ordinal / authorization case | Expected |
| --- | --- |
| first current event | admit |
| duplicate current event | retire |
| old epoch event | reject |
| not authorized at event time | reject |
| not authorized at boundary | reject |
| later visible ordinal | retire |
Six simplified arithmetic/boolean fixtures checked; not event runtime, permission or codec tests.

| Later test | Required oracle |
| --- | --- |
| signal false vs unavailable, grant vs settled balance | correct units/owner/quality |
| Character health and damage/structural consequences | single canonical facts, coherent P11 |
| event-time authorized but boundary revoked | no leak |
| duplicate/old event or listener throw | at most one local reaction |
| state before/after event, incompatible target | no stale interaction or synthetic effect |
| mandatory queue failure and recovery | actual state/receipt or explicit unknown/fault |
| transfer verified without command | no placement |
| duplicate or stale staged ref | no additional effect |
| W2 dense state/event/Blueprint work | measured rate/CPU/memory, no safety starvation |
| Host local, Guest and Solo | common shared policy, no Solo protocol |

Candidate Match sync owner adapters/event router/dedup and Blueprint purpose owner; Core bytes only, Game API unchanged, Presentation scoped reaction. Exact leaves and compatible schemas7.49, measured performance7.47, tree7.50 and tests7.51. No source, dependency, prototype, actual network/Game tests, provider activation or deployment.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-GAMER01 | Requested machine target treated as actual motion | Critical | 7.51 |
| NET-GAMER02 | Energy grant treated as settled debit or source production | Critical | 7.51 |
| NET-GAMER03 | Hidden charge/source/route inferred from visible graph | Critical | 7.45 |
| NET-GAMER04 | Signal unknown treated as false/zero or held indefinitely | Critical | 7.51 |
| NET-GAMER05 | Client evaluates controller memory to invent output | Critical | 7.48/51 |
| NET-GAMER06 | Character and Damage duplicate canonical health | Critical | 7.49/51 |
| NET-GAMER07 | Effect or contact event causes second damage | Critical | 7.51 |
| NET-GAMER08 | Character support/custody inferred from unavailable fact | Critical | 7.45/51 |
| NET-GAMER09 | Hidden field source disclosed by effective gravity observation | Critical | 7.45 |
| NET-GAMER10 | UI phase timer or disconnect decides winner | Critical | 7.43/51 |
| NET-GAMER11 | Construction budget confused with operational power | Critical | 7.51 |
| NET-GAMER12 | Blueprint imports live IDs/charge/permissions or runtime memory | Critical | 7.49/51 |
| NET-GAMER13 | Manifest or verified transfer places construction without 501 | Critical | 7.45/51 |
| NET-GAMER14 | Staged upload reused across command/context/participant | Critical | 7.42/51 |
| NET-GAMER15 | Large Blueprint bypasses Game complexity/cost limits | Critical | 7.47/51 |
| NET-GAMER16 | Verified upload unbounded storage or late release | Critical | 7.46/47 |
| NET-GAMER17 | Critical outcome duplicated by event reaction | Critical | 7.51 |
| NET-GAMER18 | Event reveals hidden event-time or boundary facts | Critical | 7.45/51 |
| NET-GAMER19 | Global event sequence leaks hidden count | Critical | 7.45/49 |
| NET-GAMER20 | Duplicate or evicted old event redelivered | Critical | 7.51 |
| NET-GAMER21 | State apply synthesizes historical events | Critical | 7.51 |
| NET-GAMER22 | Event with missing target resurrects stale representation | Critical | 7.36/51 |
| NET-GAMER23 | Required event silently expires without recovery | Critical | 7.36/41 |
| NET-GAMER24 | Listener failure reruns authoritative operation or reaction | Critical | 7.51 |
| NET-GAMER25 | Recovery replays stale cosmetic events or loses actual terminal result | Critical | 7.42/43 |
| NET-GAMER26 | Event flood consumes critical result/neutralization reserve | Critical | 7.46/47 |
| NET-GAMER27 | Event retention candidates insufficient for real W2 | High | 7.47 |
| NET-GAMER28 | Blueprint upload deadline conflicts with actual phase and throughput | High | 7.47/49 |
| NET-GAMER29 | Static checks mistaken for tested runtime and privacy | High | 7.52 |

All open; prior risks retained.

## 9. Handoff

19 decisions, 29 risks (26 Critical, 3 High). Selected coherent owner-specific facts, distinct semantic and presentation events, recipient-local event fence and conditional Blueprint upload-before-command. Exact event leaves, historical essential receipt recovery, Blueprint semantic readiness/transfer enablement, domain disclosure and actual budget remain open. Next7.36 — State Validation & Resynchronization, last State Synchronization substep. No source/dependency/prototype/provider/deployment/Blind changes or stage8.
