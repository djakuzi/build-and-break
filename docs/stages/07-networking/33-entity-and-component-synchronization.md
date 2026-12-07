# Rivet Paradox — Entity & Component Synchronization

## 7.33 — Entity & Component Synchronization

**Date:** 2026-12-07  
**Status:** semantic entity identity, owner records and lifecycle design; exact structural/gameplay leaves and measured feasibility open.  
**Baseline:** djakuzi/build-and-break main 99c6d07a4913911c22d314e708c120506c1de24e.  
**Plan:** [Networking plan](00-networking-plan.md), [Command admission](27-command-routing-and-admission.md), [State synchronization](30-state-synchronization-architecture.md), [Full publication](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md).

## 1. Evidence and scope

Reviewed actual RP [6.7 ECS](../06-architecture/07-ecs-architecture.md), [6.11 World and Entities](../06-architecture/11-game-world-and-entities.md), [6.12 Definitions and Catalog](../06-architecture/12-game-definitions-and-catalog.md), [6.13 Participants Commands Events](../06-architecture/13-participants-commands-and-events.md), [6.16 Construction](../06-architecture/16-construction-architecture.md), [6.17 Structural Graph](../06-architecture/17-structural-graph-and-assemblies.md), [6.25 State](../06-architecture/25-game-state-and-snapshots.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), network 7.31/32 and plan. 6.11 one entity namespace, narrow kind IDs, separate runtime guard and allocator, private ECS references; 6.12 exact immutable definition revision; 6.17 group membership distinct from part ID; 6.27 full available replacement renews limited incarnation. [Blind Game flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/game/architecture/sections/game-flow.md) read-only at feature/engine-math a82b73ed1be0b34e2282e6b9719ec0ddbba34796 confirms semantic scoped apply and distinguishes loss of availability from destruction; concrete RP contracts remain independent. No external technology claim, no implementation or runtime tests.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-ENT01 | Identity namespaces | Preserve Game semantic identities, not backend IDs |
| NET-ENT02 | Entity kinds | Closed semantic kind variants, not technical composition |
| NET-ENT03 | Definition identity | Immutable exact compatible catalog references |
| NET-ENT04 | Configuration | Typed semantic instance config distinct from definition and mutable state |
| NET-ENT05 | Owner records | Explicit domain-owned state projection rather than ECS replication |
| NET-ENT06 | Entity contract | Complete discriminated available record per entity kind |
| NET-ENT07 | Owner section keys | Typed keys, one identity and one canonical fact |
| NET-ENT08 | Lifecycle | Creation, availability, disable, detach and destruction distinct |
| NET-ENT09 | Revision semantics | Independent existing domain revisions, no universal EntityRevision |
| NET-ENT10 | Relationship closure | Typed authorized relation endpoints or explicit nonidentifying boundary |
| NET-ENT11 | Delta operations | Complete owner record upsert and exact authorized remove |
| NET-ENT12 | Atomic replacement | Two-pass representation candidate under Game owner |
| NET-ENT13 | Authorization and stale actions | Actual scoped view and genuine authority context, not ID alone |
| NET-ENT14 | Physical representation boundary | Part identity survives topology changes |
| NET-ENT15 | Bounds | Bound record counts and validation work without turning workload into caps |
| NET-ENT16 | Privacy and compatibility | Scope before capture, no ECS or hidden entity diagnostics |
| NET-ENT17 | Verification | Static semantic fixtures and later actual owner tests |

## 3. Decisions

### 7.33.1. Identity namespaces (NET-ENT01)

**Принято:** 6.11 tEntityId positive safe integer, 0 invalid, one world timeline allocator, no reuse within timeline; tPartId/tCharacterId narrow same namespace, runtime kind check. Participants, connections, rigid groups, definitions, functional edges and Blueprint-local IDs separate owner namespaces, never interchangeable numbers. No ECS eid/token, Physics native handle, allocator or array position on wire. Numeric IDs scoped by current run/publicationEpoch; after authorized restore abandoned future IDs may recur, old action/representation fenced. No new ID allocator in Match or Limited. Authorized disclosure only, allocation gaps may leak information.

### 7.33.2. Entity kinds (NET-ENT02)

**Принято:** Use actual 6.11 kinds character, part, environmentObject, projectile, field only when independently addressable and approved by MVP/domain. Participant, catalog entry, edge, assembly and group not automatically entities. Closed discriminated record per supported kind; unsupported kind fails compatibility/validation, never generic unknown spawn. Entity kind immutable for a live ID within lineage; changing representation/capability/condition not changing entity identity. Kind change with retained evidence conflict; no unbounded tombstones.

### 7.33.3. Definition identity (NET-ENT03)

**Принято:** 6.12 stable namespaced ASCII tDefinitionId and positive safe revision, exact pair references immutable semantics. Catalog entry, material and definition separate namespaces, no prefix inference. Validate exact compatible definition/kind/revision and authorized public description; no dynamic remote catalog installation, URLs, code, assets or fallback by name/default. Static catalog shared only if compatible; hidden loaded definitions not automatically public. Definition ref available only for supported semantic representation; insufficient required definition data => explicit unavailable/unsupported record or reject whole incompatible candidate per owner schema, never invent geometry. No catalog hot-swap.

### 7.33.4. Configuration (NET-ENT04)

**Принято:** Project only approved instance overrides/material slot refs/mount parameters with explicit compatible schema. Actual Game owner validates allowed values and meaning; no arbitrary property bag, native descriptor or renderer asset. Exact definition ref + current authorized config determine interpretation, not a duplicate editable effective geometry/mass. Whole-record replacement removes revoked config facts. No silent default for unavailable override; if required render/interaction facts unknown, capability unsupported. Material/shape changes are Game semantic operations, not free repair.

### 7.33.5. Owner records (NET-ENT05)

**Принято:** World supplies identity and approved spatial association, Construction part definition/config/membership/edges, Damage condition, Character control/pose interpretation, machine/energy/signal owners their mutable facts, Participants grants and affiliation, Modes resources. Physics actual pose/velocity via approved Game projection. Distinguish physical catalog component (part entity) from technical ECS component and declarative capability. No network ECS registry, tag list, storage offset, component registration token, all-state reflection or generic AddComponent/RemoveComponent. One canonical owner per fact; derived display values never second authority.

### 7.33.6. Entity contract (NET-ENT06)

**Принято:** Candidate common {entityId, kind} plus kind-specific approved fields (definitionRef if permitted/required, typed available configuration and spatial facts, references to owner sections). Do not force every entity to have a body, pose, definition, health, energy or ownership. tAvailableFact known/unavailable only allowed category, otherwise closed variant omission. No blanket nullable bag, no invented capability flags. Exact field leaves from 7.34/35 and final7.49; no new Game API or schema version installed.

### 7.33.7. Owner section keys (NET-ENT07)

**Принято:** Delta keyed entities by EntityId; approved separate owner sections by existing domain semantic key (part/character same EntityId narrowed; connection ConnectionId, group RigidGroupId, binding participant/interface/channel exact approved key; local capability/port keys scoped to owning entity and definition revision). Only order-insensitive collections sorted by typed deterministic comparator; never string concat ambiguous composite keys, arbitrary peer field path or array index. Owner-defined ordered data explicit replace. Distinct sections may reference same entity but must not duplicate same canonical field. Exact functional edge and group shape7.34/35.

### 7.33.8. Lifecycle (NET-ENT08)

**Принято:** Only Game decides creation/removal and semantic effects. Absent→available import representation with provided ID without spawning/debit or allocating new Full ID. Available→available replace complete record; disabled/damaged/loose part may remain same ID. Available→absent remove local representation and unauthorized dependent facts, not global destroyed or repair/refund. Reappearance same ID permitted only current lineage and compatible semantic interpretation, fresh local incarnation; no resurrection of old runtime object. Explicit destruction facts/events independently authorized P11, no universal tombstone/cascade. Within same timeline retired Full IDs not reused, receiver cannot infer actual destruction solely from missing record.

### 7.33.9. Revision semantics (NET-ENT09)

**Принято:** Use definition revision for immutable authored semantics; binding revision for actual control grant; group representation revision/topology revision for structural contracts as owner-approved; publication ordinal/epoch for network freshness, local incarnation for live references. Do not add global entity version or continuationRevision to every record. Owner-specific revision only when actual semantic contract defines it and disclosure authorized; monotonicity checked only same identity/lineage and approved comparison, gaps may occur, no increment from local apply. Changes without domain revision detected by normalized record equality. If stale target interpretation cannot be verified using existing guards, deny or require fresh intent, not invent revision.

### 7.33.10. Relationship closure (NET-ENT10)

**Принято:** Every required relation resolves current available entity of expected kind and exact local interface/definition key, or an explicitly approved opaque boundary fact with no hidden ID/count/pose. No dangling required reference, auto-create hidden object, inference of missing connection, blanket tree/acyclicity or duplicate edge by endpoints alone. Parallel valid edges and cycles possible under owner rule. Reference closure across whole document checked before apply; remove/rebind dependent records explicitly, no generic client cascade silently changing target document. No automatic entitlement from membership or visibility.

### 7.33.11. Delta operations (NET-ENT11)

**Принято:** Refine NET-DELTA05/06: typed entities section {removeKeys: EntityId[], upsert: approved complete entity records}, owner sections equivalent typed keys or explicit replacement. Disjoint unique keys; removal exists in exact pinned base; upsert existing ID same kind, whole record not merge; new ID only actual authorized target. If removal key no longer permitted to disclose, full replacement. Config/capability/condition field omission removes old knowledge. Do not generate patch based on current Limited runtime, native handles or current displayed view. No separate spawn/despawn wire RPC, retain 701–705 and72 draft contracts.

### 7.33.12. Atomic replacement (NET-ENT12)

**Принято:** Match validates source/ref/epoch/profile and bounded schema, reconstructs complete target from exact pin; Game independently checks identity/kind/config/units/owner consistency and all references. Candidate first builds semantic identity index/imports approved records then resolves owner associations, derives local representation in safe owned staging; no ordinary factory effects, no direct Match ECS calls. Validate complete invariants and actual safe context, then guarded swap, renew local incarnation, rebind consumers. Candidate failure preserves previous only if proven intact, stale/availability gates; post-swap cleanup distinct. Limited baseline read/apply, no hidden physics entities or solver stepping.

### 7.33.13. Authorization and stale actions (NET-ENT13)

**Принято:** Current ActionContextRef from7.27 binds actual Full capability and participant; Limited apply renews local incarnation and invalidates old view handles, selections and not-yet-formed target-dependent actions. Re-resolve UI selection by semantic ID only for fresh read under new context; do not silently refresh original stale command. Authority revalidates actual kind, definition/interface expectation, binding revision, permission and Game P2 facts; visible entity/ownership is not action permission. Safe generic denial for missing/hidden target; no leakage of other participant records. Already submitted operation ledger independent, no replay.

### 7.33.14. Physical representation boundary (NET-ENT14)

**Принято:** EntityId stable when part survives merge/split/rebuild, membership/group identity and local transform owned separately. Body handle never entity key; many parts one body, nonspatial entities possible. Owner-approved spatial discriminator none/independent pose/group association conceptual; exact group pose/membership/frames and revision sync7.34. No duplicate authoritative per-part world pose if derived from approved complete group association, no infer missing group geometry/mass or physics completeness. Coherent target only, no pose update against stale membership.

### 7.33.15. Bounds (NET-ENT15)

**Принято:** Candidate external decoded complete document <=4MiB normalized encoded charge under existing staging, entity count<=2048, aggregate keyed owner records incl entity and relation records<=8192, relation records<=4096, Delta total operations<=8192 but ordinary frame8192B remains stricter; no allocation by max numeric ID, sparse Map indexes only, reserve count/bytes before copy, checked sums and bounded referential passes. Owner schema limits (Blueprint1000 parts/4000 links distinct creation limit) and transfer feasibility independent; W1/W2/W3 part-count fixtures not caps or measured capacity. Reject too-large whole target, no scope truncation. Actual JS/WASM/index memory and CPU separate; 7.46/47 qualify or explicitly revise numerical candidates.

### 7.33.16. Privacy and compatibility (NET-ENT16)

**Принято:** Game resolves availability independently of frustum/ownership, recipient-specific projection before diff/serialization. Scope narrowing recheck before offer, old pinned data never used as current read, retention per7.32, historical disclosure cannot be undone. On revoked authorization of retained keys/facts and uncertainty about allowed retention, invalidate affected bases and use current full reset; no extra tombstone list. Log safe counts/categories only where authorized; no raw IDs/hidden topology in remote faults. Compatibility exact catalog/schema/config and supported leaf set, no new network contract ID.

### 7.33.17. Verification (NET-ENT17)

**Принято:** Verify same numeric ID across namespaces and epochs, wrong kind, nonspatial entity, definition mismatch, field omission, removal with dangling relation, valid parallel edges, availability reappearance, old view invalidation, surviving part group change, Delta equality and resource bounds. Actual Game/Engine, projection/codec and W1–W3 memory/CPU tests deferred7.47/51 and implementation; no source/dependency/prototype. Next7.34 Structural & Physics Synchronization.

## 4. Identity and record model

| Identity | Owner / semantics | Network policy |
| --- | --- | --- |
| EntityId | World; positive safe integer, one logical timeline | authorized semantic ref only |
| PartId / CharacterId | narrowed EntityId with kind check | same namespace, no second allocator |
| ParticipantId | Participants; separate numeric namespace | scope-approved semantic ref |
| ConnectionId / RigidGroupId | Construction, separate namespaces | approved structural facts |
| DefinitionId + revision | immutable Definitions semantics | exact compatible authorized pair |
| MaterialId / CatalogEntryId | distinct authored namespaces | approved refs, not interchangeable |
| Blueprint local ID | portable description-local namespace | not a live entity ID |
| ECS/Physics token/handle | technical current instance | never transmitted |
| ActionContextRef / StateRef | Match external identity | never Game semantic identity |

No global entity revision, allocator, hidden continuationRevision or tombstone registry. PublicationEpoch fences branch/rebase; publicationOrdinal orders recipient publications; local incarnation fences old runtime handles; definition/binding/representation revisions preserve existing owner semantics. Same numbers from independent worlds or abandoned branch do not prove same object. No live ID reuse within same logical timeline. Parts survive remaps if semantic object survives.

Conceptual leaf family, not final source or extra mandatory DTO:
```ts
interface iAvailableEntityIdentity {
  readonly entityId: tEntityId;
  readonly kind: tEntityKind;
}
// Closed union of owner-approved kind-specific records:
// tAvailablePart | tAvailableCharacter | tAvailableEnvironmentObject
// | explicitly approved addressable projectile/field variants.
// Exact required/optional fields, units and disclosure per domain.
interface iEntityDeltaSection {
  readonly removeKeys: readonly tEntityId[];
  readonly upsert: readonly tApprovedAvailableEntity[];
}
```
No all-optional component bag or direct ECS component schema. Definition/config refs only when permitted and required by actual variant; unavailable cannot satisfy required geometry or interaction facts. Exact catalog compatibility, no remotely authored definitions/code/assets. Static immutable definitions are not live entities. Use approved owner sections in iParticipantState, not a new generic entity registry in Match.

| Fact | Canonical semantic owner |
| --- | --- |
| entity identity/kind, technical spatial association | World |
| part config/structural membership/physical edges | Construction |
| actual physics pose/velocity | Physics via Game projection |
| health/condition/damage | Damage |
| control grants/binding revision and affiliation | Participants |
| character-specific semantic state | Character |
| energy, machine, signal/automation facts | corresponding owner |
| mode/resources | Modes/Resources |

Physical part != ECS component != definition capability. Damage does not automatically remove part/capability; detach does not destroy. No duplicated canonical ownership map or health field across sections. Owner facts may be represented as closed approved known/unavailable variants or omission; no inferred hidden membership. Exact leaves7.34/35.

## 5. Availability and reconstruction

```mermaid
flowchart TD
 A[Complete authorized projection] --> B[Typed identity and owner records]
 B --> C[Full or exact-base Delta]
 C --> D[Independent complete candidate]
 D --> E[Identity index and reference resolution]
 E --> F[Game semantic invariant validation]
 F --> G[Guarded Limited replacement]
 G --> H[New incarnation and scoped consumers]
```
Full and Delta use same complete target; Match never edits ECS. Game candidate imports preserved semantic IDs, no ordinary spawning/cost/event, then resolves authorized relationships. Required refs resolve exact kind/interface and compatible definition; opaque boundary only explicit allowed nonidentifying fact. No client cascade or invented hidden records. Parallel connections and cycles may be valid; domain validation independent. Candidate failure preserves previous only if integrity known, stale/unavailable action guard, cleanup separate after actual swap. No historical event synthesis.

| Transition | Local semantics | Not implied |
| --- | --- | --- |
| absent → available | import supplied identity into new representation | global creation event |
| available → available | complete record replacement | merge missing fields |
| available → disabled/detached | update actual authorized facts, same ID if survives | destruction |
| available → absent | remove local representation and dependent permitted facts | global deletion/refund |
| absent → available again | new local representation/incarnation, same allowed ID in lineage | resurrect old runtime handle |
| authorized destruction fact/event | actual approved Game evidence | arbitrary hidden tombstone |

Delta keyed by typed IDs, exact pinned baseline, unique disjoint remove/upsert, replace whole record. Removal of unknown key rejects; old field omitted disappears. No generic patch, arithmetic increment, positional identity or hidden count. If old key no longer allowed in removal metadata, use full reset. If retention authorization uncertain, invalidate affected base and use current Full. No stateRef or pin grants interaction permission. 701–705 unchanged,72 preliminary contracts. No per-entity spawn/despawn RPC. Domain exact relation/physics synchronization7.34, gameplay/event7.35.

## 6. Static scenarios and revision guards

Synthetic simplified entity/edge fixture (not final schema):
```json
{
  "entities": [
    {
      "id": 42,
      "kind": "part",
      "condition": 70
    },
    {
      "id": 43,
      "kind": "part",
      "condition": 100
    }
  ],
  "relations": [
    {
      "id": 42,
      "a": 42,
      "b": 43
    }
  ]
}
```
Entity42 and Connection42 may coexist because namespaces differ. On target scope removal of entity43, relation42 cannot remain as required live endpoint; target explicitly removes it. A hidden endpoint is not substituted. Fixture checks basic uniqueness/kind/closure only; parallel edge example is not proof actual socket/occupancy validity.

| Fixture | Expected |
| --- | --- |
| distinct entity/edge namespace same number | accept basic fixture |
| duplicate entity ID different kind | reject basic fixture |
| dangling relation after scope removal | reject basic fixture |
| complete removal of scoped relation | accept basic fixture |
| parallel edges distinct IDs | accept basic fixture |
| invalid numeric entity ID | reject basic fixture |
| wrong kind endpoint | reject basic fixture |

Seven static checks passed. Actual domain schemas/permission/physical validation not executed. Old Limited incarnation invalidated on every apply; fresh UI selection may re-resolve same allowed ID, not silently refresh old action. Authority uses genuine current ActionContextRef and semantic kind/interface/binding expectation, actual Game admission/P2 revalidation. Existing command outcome ledger independent. No network origin field in Game. Restore branch/new epoch fences abandoned IDs; no hidden global revision.

## 7. Limits and qualification

| Candidate resource | Bound |
| --- | --- |
| decoded complete document normalized encoded charge | <=4MiB existing staging ceiling |
| entity records | <=2048 |
| aggregate keyed records including entities and relations | <=8192 |
| relation records (included above) | <=4096 |
| total Delta operations | <=8192, ordinary 8192B frame stricter |
| retained Delta documents | existing 7.32 two slots and aggregate8MiB logical charge |

Numerical record caps newly selected preliminary external bounds, not Game maxima or tested capacity; W1/W2/W3 fixtures part counts, Blueprint import limits separate. Enforce actual smaller domain/encoded/transfer/deadline/work bounds. Reserve count/bytes before allocation, no allocation by highest ID, checked sum, bounded index/ref passes. Decoded records, Maps, old/new Limited, canonicalization/hash, copies and native allocations measured separately. Explicit tooLarge/incompatible/fault, no truncation or unsupported guessed defaults. 7.46/47 qualify/revise with evidence. Candidate Match sync entity/owner normalization and typed delta adapters, Game existing semantic projectors/apply, no new area/import edge. Exact tree7.50.

| Test gate | Required later oracle |
| --- | --- |
| namespace/kind/definition and revision mismatch | exact runtime validation |
| same ID after authorized rebase | stale epoch/context rejected |
| nonspatial object / unavailable config | no invented body or defaults |
| omitted field / revoked entity | no retained current facts or destruction inference |
| relation endpoint / permitted boundary / cycles | authorized closure and owner validation |
| split/merge with surviving part | stable PartId, coherent new association |
| Delta upsert and Full equality | same complete authorized DTO |
| old action / new local incarnation | no silent context refresh |
| malformed huge IDs/record counts | bounded allocation and work |
| actual W1–W3 / Local/Remote/Solo | measured projection, apply and memory; no Solo protocol |

No implementation, dependency, prototype, runtime test, provider activation or deployment. Static fixtures only. Final schemas7.49; testing7.51.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-ENTR01 | Native ECS/physics identity used as network identity | Critical | 7.48/51 |
| NET-ENTR02 | Entity and Part/Character independent allocators invented | Critical | 7.49/51 |
| NET-ENTR03 | Participant/group/connection numeric namespace confusion | Critical | 7.51 |
| NET-ENTR04 | Abandoned future ID reused without epoch/context fence | Critical | 7.36/42 |
| NET-ENTR05 | Sparse ID used as array size | Critical | 7.46/51 |
| NET-ENTR06 | Unsupported kind creates generic entity | Critical | 7.49/51 |
| NET-ENTR07 | Definition mismatch falls back to wrong geometry | Critical | 7.34/51 |
| NET-ENTR08 | Remote catalog payload executes code or loads arbitrary content | Critical | 7.45/49 |
| NET-ENTR09 | Unknown config default interpreted as actual fact | Critical | 7.51 |
| NET-ENTR10 | ECS registration or tag reflection exposed | Critical | 7.48/50 |
| NET-ENTR11 | Owner facts duplicated with divergent truth | Critical | 7.35/51 |
| NET-ENTR12 | Visible entity implies permission or complete capabilities | Critical | 7.45/51 |
| NET-ENTR13 | Disabled/detached part interpreted as removed | Critical | 7.34/51 |
| NET-ENTR14 | Availability revoke interpreted as destruction/debit | Critical | 7.35/51 |
| NET-ENTR15 | Reappearance resurrects stale runtime reference | Critical | 7.36/51 |
| NET-ENTR16 | Global continuationRevision or fabricated entity revision leaks | Critical | 7.45/49 |
| NET-ENTR17 | Composite key collision or positional identity | Critical | 7.49/51 |
| NET-ENTR18 | Hidden relation endpoint fabricated or disclosed | Critical | 7.45/51 |
| NET-ENTR19 | Generic cascade silently rewrites target DTO | Critical | 7.36/51 |
| NET-ENTR20 | Delta upsert merges revoked fields | Critical | 7.51 |
| NET-ENTR21 | Partial candidate mutation visible before commit | Critical | 7.51 |
| NET-ENTR22 | Old selection automatically renews original intent | Critical | 7.27/51 |
| NET-ENTR23 | Topology remap changes surviving PartId | Critical | 7.34/51 |
| NET-ENTR24 | Record/count caps insufficient or multiplied across copies | Critical | 7.46/47 |
| NET-ENTR25 | Pinned old disclosure used as current permission | Critical | 7.45/51 |
| NET-ENTR26 | Semantic ID gaps imply perfect privacy | High | 7.45/52 |
| NET-ENTR27 | Chosen record caps mistaken for measured capacity | High | 7.47/52 |
| NET-ENTR28 | Static fixture claimed runtime validation | High | 7.51/52 |

All open; prior risks retained.

## 9. Handoff

17 decisions, 28 risks (25 Critical, 3 High). Selected semantic identity namespaces, exact definition/config interpretation, closed owner records, availability lifecycle, no universal entity revision, typed complete record changes and bounded validation. Exact domain field leaves, authorized disclosure policies, actual capacities and performance open. Next7.34 — Structural & Physics Synchronization. No source/dependency/prototype/provider/deployment/Blind changes or stage8.
