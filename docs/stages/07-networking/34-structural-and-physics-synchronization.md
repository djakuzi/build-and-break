# Rivet Paradox — Structural & Physics Synchronization

## 7.34 — Structural & Physics Synchronization

**Date:** 2026-12-07  
**Status:** coherent scoped structural and physical representation selected; actual owner schemas, physics/transport feasibility and interpolation open.  
**Baseline:** djakuzi/build-and-break main ac13e60cd9134d016d9eb5470499c23c46f8ad43.  
**Plan:** [Networking plan](00-networking-plan.md), [Synchronization](30-state-synchronization-architecture.md), [Full](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md), [Entity](33-entity-and-component-synchronization.md).

## 1. Evidence and boundaries

Reviewed actual RP [6.6 Mathematics](../06-architecture/06-mathematics-and-geometry.md), [6.8 Physics](../06-architecture/08-physics-architecture.md), [6.16 Construction](../06-architecture/16-construction-architecture.md), [6.17 Structural Graph](../06-architecture/17-structural-graph-and-assemblies.md), [6.18 Machines](../06-architecture/18-machines-and-mechanical-systems.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md) and network 7.30–33. 6.17 distinguishes active rigid aggregation, articulated constraints, unchanged membership/revision and actual split/merge IDs; 6.8 explicitly leaves dynamic linearVelocity COM reference verification to actual backend; 6.18 actual joint coordinate/rate distinct from motor request. [Blind Game flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/game/architecture/sections/game-flow.md) read-only at a82b73ed1be0b34e2282e6b9719ec0ddbba34796 confirms shared coordinates and complete scoped replacement, not unknown-world reconstruction. RP complex assembly synchronization independently designed. No native SDK capability claim, code or runtime test.

## 2. Decision register

| ID | Topic | Policy |
| --- | --- | --- |
| NET-STRUCT01 | Authority and scope | Replicate committed semantic structure and physical facts |
| NET-STRUCT02 | Structural graph | Separate parts, edges, groups and functional links |
| NET-STRUCT03 | Group identity | Preserve actual group ID and representation revisions |
| NET-STRUCT04 | Projection alternatives | Group frame where authorized, independent part pose otherwise |
| NET-STRUCT05 | Frames | Use semantic RH SI rigid transforms and explicit reference points |
| NET-STRUCT06 | Pose contract | One coherent group pose with exact association key |
| NET-STRUCT07 | Velocity semantics | Explicit COM or point velocity, never assume pose origin |
| NET-STRUCT08 | Joint facts | Semantic mechanical relation, actual observed coordinates |
| NET-STRUCT09 | Scope and closure | Available structural graph is not full physical graph |
| NET-STRUCT10 | Split | Publish actual final changed partition atomically |
| NET-STRUCT11 | Merge and rebuild | Differentiate new membership from representation-only replacement |
| NET-STRUCT12 | Destruction | Distinguish actual destruction from scoped record removal |
| NET-STRUCT13 | Atomic delta | One complete target, structural owner sections typed by IDs |
| NET-STRUCT14 | Freshness and compatibility | No mixing samples across topology, lineage or scope changes |
| NET-STRUCT15 | Compression and bandwidth | Share group poses but measure actual dense motion and structural churn |
| NET-STRUCT16 | Bounds and verification | Retain actual shared budgets and qualify workload |

## 3. Decisions

### 7.34.1. Authority and scope (NET-STRUCT01)

**Принято:** Only Full Game calculates actual graph partition, mass/inertia, constraints, collision, forces, split/merge and damage. Host Runtime obtains recipient projection at tick0 or coherent P11/approved idle boundary. Match never computes canonical physical consequences, queries native Rapier or sends native continuation. Limited read/apply only, both host and guest same encoded protocol; Solo direct. 6.8/16/17/27, NET-SYNC15.

### 7.34.2. Structural graph (NET-STRUCT02)

**Принято:** PartId is narrowed EntityId. ConnectionId identifies physical edge with approved endpoint PartId and stable mount/interface/local frames, connection definition exact revision, kind, active rigidity and allowed config. Only authorized endpoint/attributes transmitted; explicit permitted boundary facts otherwise omit. Valid parallel edges/cycles possible, no blanket tree or dedup by endpoint pair. Construction owns edge and membership; Damage owns condition; Energy/Signals separate graph. No generic edge cascade or adjacency sent as second truth.

### 7.34.3. Group identity (NET-STRUCT03)

**Принято:** Rigid groups are connected components of active rigid-aggregation edges, singleton physical part included; articulated, contact, functional links never union. For unchanged full membership retain RigidGroupId, including redundant-edge removal and same-membership rebuild; representationRevision increments on relevant binding/pose-geometry contract replacement, topology revision separately on graph change. Actual changed membership retires affected old groups and allocates new IDs per6.17; surviving PartId unchanged. Limited scope membership change alone is not proof actual split or revision change. No global continuation/topology counter disclosure unless owner explicitly authorizes; no fabricated recipient-domain revision. Network ordinal separate.

### 7.34.4. Projection alternatives (NET-STRUCT04)

**Принято:** Choose conditional group-relative representation to reduce repeated dynamic poses. Group association allowed only when group identity, reference frame, representation revision, part-local transform and required geometry facts may be disclosed together. No hidden lowest-member identity, COM, hidden shape count or implicit full membership. If group frame or association unavailable, approved per-part independent world pose/velocity facts or unavailable; cannot reconstruct unknown group. Within one scoped target each part has exactly one spatial representation variant; no conflicting canonical pose sources. Nonspatial or no available pose explicitly distinct.

### 7.34.5. Frames (NET-STRUCT05)

**Принято:** 6.6/8/16/17 RH X×Y=Z, +Y up, metres and seconds, quaternion XYZW active unit rotation, worldFromGroup × groupFromPart = worldFromPart; group reference origin not COM or geometry center. Group frame is actual coherent owner-projected frame, not recalculated from lowest visible ID. Pose values finite, units/ranges per owner, reject invalid quaternion/near zero/excessive deviation before approved normalization, no universal epsilon or silent identity. q and -q physically equivalent but digest representation exact normalized contract7.49, no mandatory sign canonicalization. Client uses approved Game spatial read or Presentation pure visual transform, no Client→Engine import.

### 7.34.6. Pose contract (NET-STRUCT06)

**Принято:** Candidate group record keyed RigidGroupId includes representationRevision and permitted motion facts; part association keyed PartId with exact groupId+representationRevision and groupFromPart. WorldFromGroup in group record; do not duplicate editable authoritative per-part world pose for group-relative variant. Group pose must resolve against same complete target and exact revision. Independent world pose fallback does not imply independent native body. Static/nonspatial/kinematic/dynamic motion discriminants only where approved; no fake zero for unavailable velocity. No native handle, collider map or solver state.

### 7.34.7. Velocity semantics (NET-STRUCT07)

**Принято:** Dynamic solver linearVelocity candidate is velocity of actual COM per6.8, must verify actual backend reference point. Angular velocity world rad/s. If authorized COM world position and velocity available, v(point)=vCOM+omega×(point−COM); otherwise do not infer COM from group reference origin or visible parts. Candidate alternative authorized velocity at declared group reference origin computed by Game from actual verified rigid field; point velocities then derived relative to that origin, no COM disclosure required. Distinguish originPointVelocity/centerOfMassVelocity with exact reference point; static/kinematic policies owner-specific, no unconditional zero or dynamic conservation for kinematic. If missing angular/reference facts no extrapolation from fabricated values.

### 7.34.8. Joint facts (NET-STRUCT08)

**Принято:** Nonaggregated physical constraints keyed ConnectionId, endpoint local frames and compatible kind/limits/config where permitted. Revolute q rad,dq rad/s; prismatic q m,dq m/s, explicit endpoint orientation, reference zero and actual observed Game-owned state per6.18. Multi-turn only if actual owner maintains valid unwrapped coordinate, not derived from quaternion by client. Requested motor target distinct from actual motion, torque/force and power/energy facts only authorized actual owner data. Locking joint not automatic weld, fixed nonaggregating policy explicit. No solver joint handle, accumulated impulse, warm-start cache, client-side constraint solve. Internal articulated assembly graph derived only if scope completeness proven.

### 7.34.9. Scope and closure (NET-STRUCT09)

**Принято:** Reference-closed authorized subset may contain visible parts from one group without complete membership or visible rigid connectivity. No inference of group mass/inertia, hidden edges, full support, geometry, load, energy or ability to simulate. Only explicit owner-evaluated domain completeness claims when disclosure permitted; no generic complete flag based on visible array length. Validate group association uniqueness and exact revision, required relation endpoints/keys and no self-edge; if full group closure explicitly established verify active rigid partition against supplied authorized full records, otherwise do not require visible BFS to equal authoritative groups. No hidden placeholder/cascade.

### 7.34.10. Split (NET-STRUCT10)

**Принято:** When actual rigid group splits, Full Game evaluates final affected graph and actual pose/velocity after coherent consequences; old group retires, new IDs for all changed groups, surviving parts retain IDs and allowed condition/config/custody. Target updates/removes old group, affected part associations, edge changes, new group records/poses and permitted dependent control/joint/functional records together. A redundant edge removal that leaves membership unchanged does not imply split. No client estimates fracture impulses or momentum settlement; Game6.17 owns exact closed dynamic split reference and separate external impulse/mass-loss cases.

### 7.34.11. Merge and rebuild (NET-STRUCT11)

**Принято:** Actual merge/attach/detach membership change gets new groups, same-membership geometry/mass/frame rebuild keeps groupId and advances representationRevision where contract changes. Capture actual postcommit local frames/world poses and velocities, do not recompute merge momentum in Limited or snap geometry to approximate mating relation. Preserve actual semantic joint reference/zero if owner does; no automatic ownership transfer, resource grant or functional edge deletion. Static/dynamic/kinematic transitions explicit Game policy, no assumed closed-system conservation. Old representation samples cannot be applied to new revision.

### 7.34.12. Destruction (NET-STRUCT12)

**Принято:** Actual P8 consequences may remove parts/edges, change condition, split groups, rebind joints/control and affect functional owners; publish coherent final authorized P11 target. Limited never emits destruction/damage from missing record or replays historical events on apply. Scope loss, detach, disabled capability, salvage and actual destruction distinct. Authorized event/result independent7.35; no event-only reconstruct or inferred deletion reason. Pending action targets revalidate via current genuine context and semantic anchor, not obsolete group handle.

### 7.34.13. Atomic delta (NET-STRUCT13)

**Принято:** Refine NET-DELTA05/17 and NET-ENT11: entities/part association keyed PartId, groups keyed RigidGroupId, physical edges and mechanical joint state keyed ConnectionId (distinct owner facts), approved complete records upsert/remove. Changes across sections may be ordered for temporary build but never visible partially; validate whole target graph/reference/revision/pose closure and digest before controlled Limited apply. No separate high-frequency pose RPC, independent graph patch or transient invalid group mapping. If full or delta exceeds ordinary cap, explicit infeasibility/resync, no splitting into separately applied shards. Existing 701–705,72 preliminary messages.

### 7.34.14. Freshness and compatibility (NET-STRUCT14)

**Принято:** PublicationEpoch/Ordinal and actual current binding gate; each target coherent tick, exact group/association revision. Reject conflicting same ID/revision contract when retained evidence proves conflict (e.g. changed groupFromPart under unchanged frame contract when owner requires revision); do not require global unbounded history or infer actual change from scope subset. New state same tick valid with new ordinal; rebase full clears old references/baselines. Presentation interpolation only compatible identity/frame/revision and authorized topology/motion facts; snap or rebuild affected group on incompatible change, revoke stale picks. Exact buffer and teleport policy7.38, no canonical extrapolation, no client solver or prediction baseline.

### 7.34.15. Compression and bandwidth (NET-STRUCT15)

**Принято:** Use group pose plus stable local transforms in complete semantic DTO, Delta can omit unchanged association/definition/edge records relative exact pin; full target still complete. No assumption every part grouped or every body corresponds one authorized group. W2 synthetic 300 parts/75 bodies/40 joints; compare only pose numeric scalar bytes with 7 numbers per pose: float64 part world poses=16800B vs75 group poses=4200B plus local transforms when sent; at10Hz group poses alone41.02KiB/s. Add 6 velocity numbers per group=3600B, group pose+velocity7800B/76.17KiB/s before IDs/headers/other facts. Hypothetical binary64 accounting, not actual JSON/codec nor production viability. Dense movement may exceed64KiB/s total, local transforms change on rebuild, no arbitrary rounding or precision reduction. Compact candidate/quantization only explicit error, domain compatibility and actual measurement gates7.47/49.

### 7.34.16. Bounds and verification (NET-STRUCT16)

**Принято:** Apply 7.33 <=2048 entities, <=4096 relations, <=8192 aggregate keyed records, complete normalized charge<=4MiB, ordinary8192B, 7.32 pin limits; group/association/joint records counted, no extra unbounded per-body stream/history. No allocating by max ID, bounded maps and reference passes, finite checked values and semantic range owners. Actual split/merge affected-set CPU, projection/diff/encode/hash/reconstruct/apply, old/new memory, interpolation and W1–W3 measured later. Static fixtures only, no source, SDK, dependencies or prototype. Next7.35 Gameplay State & Event Synchronization.

## 4. Semantic graph and representation

```mermaid
flowchart TD
 G[Full Game coherent P11] --> S[Construction group and physical edge projection]
 G --> P[Approved physical pose and motion projection]
 G --> M[Machine and damage owner facts]
 S --> C[Complete recipient scoped target]
 P --> C
 M --> C
 C --> D[Full or exact-base typed Delta]
 D --> V[Complete reconstruction and closure validation]
 V --> L[Limited Game guarded replacement]
 L --> R[Presentation compatible spatial reads]
```

Data flow only; no dependency or direct Engine access added. Construction owns graph and memberships, World technical association and stable entity identities, Physics actual physical facts, Machines mechanical coordinate/config, Damage condition, functional owners independent links. No native solver state. Full simulation only authority, Limited read/apply only, Solo no codec.

Candidate semantic leaves, not final schema or new Game API:
```ts
type tAvailablePartSpatial =
  | { readonly kind: 'groupRelative';
      readonly groupId: tRigidGroupId;
      readonly representationRevision: number;
      readonly groupFromPart: iRigidTransform }
  | { readonly kind: 'independentWorldPose';
      readonly worldFromPart: iRigidTransform }
  | { readonly kind: 'unavailable' }; // only if category disclosure allowed
interface iAvailableRigidGroupPose {
  readonly groupId: tRigidGroupId;
  readonly representationRevision: number;
  readonly worldFromGroup: iRigidTransform;
  // approved discriminated motion facts, not mandatory all fields
}
```
Nonspatial variant for applicable entity types, and omission where disclosure forbidden; unavailable is not identity pose. Group association keyed PartId; use exact referenced group and revision in target. No extra canonical per-part world pose for groupRelative. Actual frame and its disclosure authorized, never inferred from lowest visible member. If not permitted, independent allowed pose or no pose. RH SI, Y-up, XYZW quaternion; worldFromPart=worldFromGroup*groupFromPart. Frame origin distinct from center of mass. Finite values, unit quaternion under approved owner tolerances; no silent default or precision change. No client import of Engine.

| Motion fact | Unit / reference |
| --- | --- |
| worldFromGroup position and rotation | m, unit XYZW |
| angular velocity | world rad/s, if available |
| COM linear velocity | world m/s at actual authorized COM |
| alternative group-origin point velocity | world m/s at declared group reference origin, derived by Game |
| independent part point velocity | exact declared part reference point, if approved |
| unavailable | no implicit zero |
For rigid motion v(P)=v(R)+omega×(P−R), only if actual reference point R and omega are available in same world frame. 6.8 dynamic COM velocity assumption remains backend qualification gate. No extrapolation from absent facts, no universal static/kinematic model. 

Physical edge keyed ConnectionId, approved endpoints and local anchor/interface, exact definition revision/kind/config and active rigidity; relation fields authorized independently. Mechanical joint record same ConnectionId in distinct owner section: revolute q rad and dq rad/s; prismatic q m and dq m/s; reference zero/orientation and multi-turn owner semantics required. Actual coordinate distinct from requested motor target. No independent articulated entity ID requirement. Valid cycles/parallel edges subject to owner rules. No full adjacency, solver contacts, native constraints, warm-start or hidden load data. Group completeness only explicit allowed owner assertion, not visible connectivity.

## 5. Structural transitions and coherent publication

| Actual transition | Identity | Required target |
| --- | --- | --- |
| ordinary motion | same group and revision | current allowed pose/motion |
| redundant rigid edge removed, same membership | same group ID; revision changes only if representation changes | current edges and group facts |
| same-membership frame/geometry rebuild | same group ID, new representationRevision when required | matching pose and all changed local transforms |
| actual split | old group retired, new groups for all changed membership | updated edges, group poses, part associations, dependent owner facts |
| actual merge | new group ID, surviving part IDs unchanged | actual coherent merged group and relations |
| part destroyed | actual Game removal/consequences | allowed final state and independent scoped event |
| part becomes unavailable | local scoped record removed | no inference of actual destruction or split |

Full Game owns final affected-set partition and closed dynamic momentum calculations under6.17, including v_j=v_old+omega×(C_j−C_old) for ideal closed split, actual external impulses/mass loss and static/kinematic policies separate. Limited receives actual result, never computes canonical split/merge velocities or collision/energy outcome. Preserve surviving semantic identities, independent ownership/functional relations unless actually changed by owner. No automatic weld from locked joint or rigid union from contact/energy/signal links.

Synthetic example: group17 revision3 contains parts41–44, active edges 41–42,42–43,43–44. Actual split removes 42–43, new groups18 and19 revision1, associations41/42→18 and43/44→19. Complete target includes actual new poses and local transforms, affected joint/control facts as authorized; illustration omits numerical physical values. No intermediate graph visible. Scope-only missing edge cannot establish same result. 
| Static basic closure fixture | Result |
| --- | --- |
| coherent original | accept |
| coherent split | accept |
| stale group association | reject |
| wrong representation revision | reject |
| duplicate part association | reject |
| dangling edge | reject |
| partial visible group with no visible rigid path | accept |
Seven static basic reference/identity checks passed; no actual physics, occupancy, graph partition, pose or permission test. Partial visible disconnected group is allowed only as scope-limited representation, not proof of full graph. Full declared complete group may be checked against actual supplied active rigid edges.

## 6. Delta and application

Use exact retained authorized base and full target digest per7.32. Group records keyed RigidGroupId, part association by PartId, physical edge and mechanical coordinate records by ConnectionId in distinct owner sections. Remove/upsert complete records, no generic object patches or client cascade. All target owner sections from coherent boundary, reconstruct complete document and validate uniqueness, references, kinds, exact association revision and approved field invariants. No separate pose stream, no partial live graph edits, no per-group ACK or new messages. 701–705 unchanged, 72 preliminary registry entries. If larger than ordinary cap, compatible strategy or explicit necessary full reset, no recurring bulk or split apply. Match freshness before Game apply; Game independently validates scope and coherent semantic target, renews Limited incarnation. Old references and affected presentation samples invalidated; no hidden events. Interpolation only compatible identity/frame/revision and authorized facts, snap/rebuild when incompatible, exact visual policy7.38. Rebase invalidates old bases and action context; surviving run input safety7.29 remains.

## 7. Numerical budget illustration

W1–W3 fixture counts from7.30/5.21, assume one authorized group per dynamic body *only for illustrative scalar arithmetic*. Pose=7 binary64 scalars (position3/quaternion4); motion adds six velocity scalars; no encoded IDs, metadata, COM, graph, local transforms, availability, config or other facts. Not actual codec or proof of achievable group count or valid payload size.
| Parts / assumed groups | Per-part pose B | Group pose B | Group pose+velocity B | Group motion at10Hz KiB/s |
| --- | ---: | ---: | ---: | ---: |
| 100 / 25 | 5600 | 1400 | 2600 | 25.39 |
| 300 / 75 | 16800 | 4200 | 7800 | 76.17 |
| 600 / 150 | 33600 | 8400 | 15600 | 152.34 |
W2 4200B group pose vs16800B per-part pose; 75% fewer pose scalars, but complete group-relative state also needs local transforms (16800B if all300 local transforms sent) and associations. Stable local transforms may be omitted only in exact-base Delta, not missing from reconstructed target. With six velocities group motion7800B/76.17KiB/s at10Hz, before any other overhead; exceeds ordinary64KiB/s candidate and illustrative48KiB/s state share. Actual JSON likely different; no binary codec adopted here. Dense motion, scope churn and structural rebuilds may defeat Delta. No implicit lossy quantization, pose rounding or physics precision reduction. 7.47 measure actual complete encoding, sparse/dense/rebuild workload, capture/diff/hash/decode/reconstruct/apply p95, memory and cadence; 7.49 schema/profile. 

Resource candidates unchanged: ordinary8192B, complete normalized document charge<=4MiB, entity2048, relations4096 and aggregate keyed records8192; group/association/joint entries included in aggregate, no extra unbounded pose history. Actual decoded/old/new Limited/native and retained baseline memory separate. Count/byte/work bounds, finite checked values and Map indexing rather than max-ID allocation. No new dependency or implementation.

## 8. Verification gates

| Scenario | Required later evidence |
| --- | --- |
| same membership edge removal and representation rebuild | correct identity/revision, no false split |
| actual split/merge with preserved parts | actual coherent P11 and no partial target |
| partial visible group / unavailable frame | no invented hidden membership or COM |
| group-relative versus independent world pose | correct frame composition, one source |
| COM versus origin reference velocity | verified actual backend and point-velocity math |
| joint zero/rate/multi-turn and remap | actual owner contract, no native handle |
| stale association/revision and bad endpoint | reject whole candidate |
| scope removal/destruction | no false event or resource effect |
| Full and Delta same target | exact normalized complete reconstruction |
| interpolation across rebuild | no incompatible blend or stale pick |
| W1–W3 and dense movement | measured bytes, CPU, memory and actual cadence |
| Local/Remote/Solo | common shared scoped policy, no Solo network path |

Candidate Match sync structural adapters/validation and existing Game projectors; exact tree7.50. No actual Game/Engine/transport tests or implementation. Static closure and scalar arithmetic only.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-STRUCTR01 | Client computes canonical partition from partial graph | Critical | 7.51 |
| NET-STRUCTR02 | Physical edge and functional/contact link unioned | Critical | 7.51 |
| NET-STRUCTR03 | Native Rapier body/joint handles disclosed | Critical | 7.45/48 |
| NET-STRUCTR04 | Surviving PartId changed during rebuild | Critical | 7.51 |
| NET-STRUCTR05 | Redundant edge removal creates false split | Critical | 7.51 |
| NET-STRUCTR06 | Scope loss mistaken for actual group membership change | Critical | 7.36/51 |
| NET-STRUCTR07 | Group frame derived from lowest visible member | Critical | 7.51 |
| NET-STRUCTR08 | Unauthorized group origin or hidden geometry disclosed | Critical | 7.45 |
| NET-STRUCTR09 | Part has two conflicting pose authorities | Critical | 7.49/51 |
| NET-STRUCTR10 | Group pose applied with obsolete association revision | Critical | 7.38/51 |
| NET-STRUCTR11 | COM assumed equal group frame origin | Critical | 7.51 |
| NET-STRUCTR12 | Linear velocity reference point ambiguous | Critical | 7.47/49 |
| NET-STRUCTR13 | Unknown velocity defaults to zero | Critical | 7.51 |
| NET-STRUCTR14 | Quaternion or frame convention inconsistent | Critical | 7.51 |
| NET-STRUCTR15 | Joint coordinate reset on remap or multi-turn guessed | Critical | 7.51 |
| NET-STRUCTR16 | Motor target interpreted as actual pose or energy | Critical | 7.35/51 |
| NET-STRUCTR17 | Hidden assembly completeness inferred | Critical | 7.39/45 |
| NET-STRUCTR18 | Split/merge partial state exposed | Critical | 7.36/51 |
| NET-STRUCTR19 | Client calculates momentum/fracture as authoritative | Critical | 7.48/51 |
| NET-STRUCTR20 | Static/kinematic merge assumed closed conservation | Critical | 7.51 |
| NET-STRUCTR21 | Availability removal synthesizes destruction event | Critical | 7.35/51 |
| NET-STRUCTR22 | Independent pose stream bypasses exact target closure | Critical | 7.49/51 |
| NET-STRUCTR23 | Interpolation crosses group revision or revoked scope | Critical | 7.38/51 |
| NET-STRUCTR24 | Structural records evade aggregate bounds | Critical | 7.46/47 |
| NET-STRUCTR25 | Dense group pose updates exceed bandwidth | Critical | 7.47 |
| NET-STRUCTR26 | Unverified compact quantization changes semantic geometry | Critical | 7.47/49 |
| NET-STRUCTR27 | Synthetic scalar estimate treated as measured payload | High | 7.47/52 |
| NET-STRUCTR28 | Actual Rapier rebuild/velocity contract assumed verified | High | 7.51/52 |
| NET-STRUCTR29 | Static fixtures mistaken for runtime physics/network test | High | 7.52 |

All open; prior risks retained.

## 10. Handoff

16 decisions, 29 risks (26 Critical, 3 High). Selected authorized group-relative or independent part pose, exact group representation and typed structural records, explicit velocity reference, atomic split/merge and full target application. Actual backend velocity/reference and rebuild feasibility, disclosure, dense motion budget, final schemas and interpolation remain open. Next7.35 — Gameplay State & Event Synchronization. No source, dependencies, prototypes, provider activation, deployment, Blind writes or stage8.
