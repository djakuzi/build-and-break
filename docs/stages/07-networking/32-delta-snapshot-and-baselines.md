# Rivet Paradox — Delta Snapshot & Baselines

## 7.32 — Delta Snapshot & Baselines

**Date:** 2026-12-07  
**Status:** conditional Delta strategy and bounded baseline retention protocol; final domain schemas, runtime ordering and performance evidence open.  
**Baseline:** djakuzi/build-and-break main 189d2c0d8130c138f68209075d3e370d422032ca.  
**Plan:** [Networking plan](00-networking-plan.md), [Registry](20-message-contracts-and-registry.md), [Serialization](21-serialization-and-runtime-validation.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Reliability](23-reliability-and-idempotency.md), [Queues](24-protocol-queues-and-transfer-policies.md), [State synchronization](30-state-synchronization-architecture.md), [Full snapshot](31-participant-state-and-full-snapshot.md).

## 1. Evidence and scope

Reviewed actual RP 7.20–24, 7.30/31 and [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md). 7.31 requires exact stateRef/ordinal/epoch/tick, complete scoped replacement and 704 actual application; no baseline established by metadata alone. 6.27 excludes hidden facts, generic patch and network policy from Game. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only at feature/engine-math a82b73ed1be0b34e2282e6b9719ec0ddbba34796 selects separate client baselines, acknowledged snapshot delta and complete reconstruction outside Game, mandatory Full+Delta in first implementation. RP adopts exact acknowledged base, conditional Delta enablement and explicit retention handshake. No new external technology claims or runtime tests.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-DELTA01 | Strategy | Acknowledged retained anchor, not last sent or chain |
| NET-DELTA02 | Ownership | Match-only diff, reconstruction and baseline history |
| NET-DELTA03 | Identity | Exact baseline reference and target publication |
| NET-DELTA04 | Profile | Explicit compatible delta-enabled policy, no opportunistic negotiation |
| NET-DELTA05 | Semantic diff | Closed owner-specific keyed records and section replacement |
| NET-DELTA06 | Availability | Removal means unavailable, not destruction |
| NET-DELTA07 | Reconstruction | Bound work, validate complete candidate and compare semantic target |
| NET-DELTA08 | Wire shape | Refine 703 and 704 with exact base and retention directive |
| NET-DELTA09 | Anchor acquisition | Full reset and exact retained observation before delta |
| NET-DELTA10 | Rotation | Two retained slots and single outstanding candidate |
| NET-DELTA11 | Retention handshake | Pins are explicit, no implicit eviction by ordinary apply |
| NET-DELTA12 | Baseline limits | Bound per-recipient pin counts and actual memory |
| NET-DELTA13 | Cadence | Bound rotation separately from publication and ordinary observations |
| NET-DELTA14 | Selection | Measure complete encoded sizes, not changed record count |
| NET-DELTA15 | Queue and scope | Replace only before offer and regenerate against current anchor |
| NET-DELTA16 | Resync | Missing base or mismatch requires current authorized Full |
| NET-DELTA17 | Structural and gameplay consistency | Atomic target document across all owner sections |
| NET-DELTA18 | Verification | Static fixtures and explicit performance/ordering gates |

## 3. Decisions

### 7.32.1. Strategy (NET-DELTA01)

**Принято:** Choose per-recipient anchored delta over last-sent diffs, chained unacknowledged patches, generic JSON Patch and input/event reconstruction. Each delta independently transforms an exact acknowledged retained complete scoped document into a new complete publication. Multiple targets may refer to same anchor, never to unacknowledged target. Full-first correctness gate NET-SYNC02 unchanged; Delta conditional on qualified immutable compatible profile and actual W2 evidence.

### 7.32.2. Ownership (NET-DELTA02)

**Принято:** Full Game projects current authorized Participant State, Match captures immutable copy and computes typed diff against same recipient protocol document. Player Match reconstructs independent complete DTO, validates then invokes existing Limited factory/apply only. No Game delta method, network revision, checkpoint, solver or rollback; no direct ECS patch. Host-local same codec and policy, Solo direct Game. Scope before diff, not private full-world diff redaction.

### 7.32.3. Identity (NET-DELTA03)

**Принято:** Use stateRef, publicationOrdinal, publicationEpoch and completedTick per NET-FULL05/06. Base identity exact tuple plus actual recipient/run/binding, compatible public schema/config and baselineGeneration. Target new ordinal greater than current applied, tick nondecreasing same epoch; target may skip intermediate ordinals, not wire seq. Base can be older than currently applied, never derive from current Game state. Same ordinal/ref duplicate no reapply only exact retained evidence; conflict fault. No cross-recipient or cross-generation bases.

### 7.32.4. Profile (NET-DELTA04)

**Принято:** Candidate immutable release profile declares Full-only or Delta-enabled prior compatibility agreement; no runtime codec switch or weaker fallback negotiation. Full-only 701/702/704 semantics from7.31, no pin directive. Delta-enabled full includes reset/retain directive and baselineGeneration, 703 only active R. 704 extends exact applied evidence with explicit retention promise for designated candidate, not generic cumulative ACK. No new IDs; 72 draft entries. Final compatible profile/schema and enable gate7.47/49.

### 7.32.5. Semantic diff (NET-DELTA05)

**Принято:** Canonical approved normalized DTO, deterministic ordering by typed semantic keys, not JS object iteration or array position; only reorder collections whose Game contract defines order-insensitive semantics. For keyed owner collections use disjoint removeKeys and upsert complete records; removal of absent key or repeated/conflicting key invalid. Upsert replaces whole permitted record, including omitted fields; no nested arbitrary paths, generic merge, JS prototype keys, patch evaluation, increment/toggle or inferred deletion reason. Ordered/singleton facts use explicit approved replace section variants; required fields cannot disappear. Schema/version/config identity invariant within base lineage; full refresh for incompatible change. Exact section union and keys 7.33–35/49.

### 7.32.6. Availability (NET-DELTA06)

**Принято:** Compute diff only between complete authorized recipient documents. removeKeys refers only to actually present baseline authorized record; never include hidden IDs, tombstones, hidden counts, reason or geometry. Revoked fields disappear by whole-record replacement, authorized destruction fact/event separate. New visible record upsert with allowed semantic identity. Remove dependent relations and replace topology/pose together; final document closure validated, no intermediate state visible. If authorization of previously exposed IDs/metadata for delta removal is not explicitly allowed, require complete full replacement without revealing old refs beyond existing publication identity. No claim of erasing prior disclosure.

### 7.32.7. Reconstruction (NET-DELTA07)

**Принято:** Check context/profile/base/target/operation counts before allocation, build independent owned candidate from exact immutable anchor; apply closed section operations in deterministic owner order to temporary data only, validate complete DTO reference closure, limits and semantic invariants; compare targetDigest SHA256 domain-separated JCS of normalized complete target publication (metadata + scoped DTO excluding baseline directives, digest, seq/context), same normalization contract at both ends. Digest detects mismatch under honest sender, not authentication or proof world truth. Recheck owner/context after async hash; no partial apply, no canonical state or base mutation until actual success. On failure discard candidate and request bounded full or fault per7.36. Actual hash/parse/copy cost measured; no claim compact encoding itself improves apply cost.

### 7.32.8. Wire shape (NET-DELTA08)

**Принято:** 703 payload baseRef tuple, baselineGeneration, target metadata (stateRef,ordinal,epoch,tick,actionContextRef), closed deltaSections, targetDigest, retainTarget:boolean. 701/702 Delta-enabled full reset directive with generation and exact complete target digest; reset offers target for retention, no other base. 704 exact applied ref tuple plus discriminant appliedOnly or appliedAndRetained(generation,targetDigest) when explicitly designated; mandatory pin receipt only after actual apply and reservation/retention. No new message IDs; 703 <=8192B,704<=2048B, full transfer same normalized publication incl directive/digest. Candidate wire fields only final7.49.

### 7.32.9. Anchor acquisition (NET-DELTA09)

**Принято:** Initial/recovery/resync or periodic fallback in Delta profile sends complete full reset with next positive baselineGeneration per binding/recipient (initial1, no wrap; new binding starts1, publication ordinal continues). Suspend dependent delta until exact current reset target appliedAndRetained ACK and sender has exact retained bytes/document. Receiver atomically retires previous anchors only on successful authorized full reset; while transfer pending no dependent ordinary delta or second reset. Full reset is mandatory nonreplaceable after accepted offer. If retention cannot reserve, do not send retained ACK; explicit bounded resync/fault, cannot silently act as Delta-enabled. StateObserved separate from readiness; startup/recovery gate additionally requires actual resources/input safety.

### 7.32.10. Rotation (NET-DELTA10)

**Принято:** Per recipient active anchor A plus at most one proposed target B (exact full reconstructed document). Sender may designate one 703 retainTarget=true only when no pending candidate and both local budgets reserve; keep A active and send other independent deltas from A with retainTarget=false while B observation pending. Receiver pins B after actual apply, retains A, sends mandatory exact 704 appliedAndRetained. Sender switches to B only on matching valid ACK and retained B; discard/regenerate unsent A-dependent frames, all already accepted A-dependent frames precede first B-based frame on verified ordered lane. Receiver retains A until first valid B-based target successfully applied, then retires A and promotes B. That first frame may designate next candidate C only if receiver can stage independently and atomically retire A before pinning C; no third retained pin. Sender cannot designate C before first B-based frame (may be same frame). No arbitrary parallel proposals, no last-sent baseline, no guessed ACK.

### 7.32.11. Retention handshake (NET-DELTA11)

**Принято:** Ordinary latest applied C is independent of pinned A/B; applying C does not evict A/B. appliedOnly ACK does not promote base. Repeated exact retained ACK no extra pin; stale/unknown ACK ignored only within valid current phase or fault per sequencing, never advances anchor. If candidate ACK lost/late, sender keeps A until absolute proposal deadline then stops dependent production and issues fresh full reset (eligible owner/deadline); receiver holding A/B releases on valid reset or owner close. No unbounded ACK wait, no retry old delta or proposal as new target. Reliable ordered logical lane required; uncertain accepted handoff fences route per7.22, not assumed delivery. On receive pin expiry stop delta apply and request full; no silently evict still usable base then continue.

### 7.32.12. Baseline limits (NET-DELTA12)

**Принято:** Candidate <=2 retained protocol documents per recipient per endpoint role (active+proposed), each normalized encoded document charge <=4MiB, aggregate delta retained-document logical charge <=8MiB per application across host sender and host local receiver as well as remote roles, not 8MiB per endpoint. Reserve before capture/retention, identical immutable sharing only proven custody, no implicit double capacity. Current applied protocol document if distinct and staging under separate7.31/24 bounds; actual decoded objects, JCS/hash buffers, old/new Limited and SDK/native copies separate physical accounting. Baseline expiry candidate5s local age from materialization/receipt respectively; candidate ACK timeout2s from first accepted offer; no deadline extension by ordinary traffic. If old anchor expires before rotation, stop delta, request/produce current full. 7.47 must qualify memory and rotation limits, no total heap guarantee.

### 7.32.13. Cadence (NET-DELTA13)

**Принято:** Keep ordinary state opportunity10Hz candidate and 64KiB/s total budget. Pin proposal at most2Hz per recipient candidate (minimum500ms between first accepted offers; initial/recovery/reset required gate separate and bounded). Mandatory retained ACK immediate eligible Control <=2KiB, not coalesced with appliedOnly; ordinary appliedOnly up to2Hz latest. One proposal pending, no catch-up burst. If proposal waiting, independent anchored deltas may continue while current base authorized and within age; RTT does not impose stop-and-wait on every publication, but old anchor can grow costly. No extra probes or rate bypass. Actual control cost and HOL measured.

### 7.32.14. Selection (NET-DELTA14)

**Принято:** At eligible capture calculate Full and eligible Delta actual complete encoded bytes including envelope/digest; bounded diff work under approved schema/cost limits. Candidate choose Delta if <=8192B, <=80% of eligible Full encoded bytes (20% savings), fits remaining ordinary tokens and deadline, and reconstruction/hash cost qualified. If Full fits and Delta not advantageous use full reset (Delta profile) and await pin; if Full too large but Delta fits/saves, use Delta. If neither fits stop dependent publication and explicit feasibility/resync policy; essential full via bounded transfer only, not recurring bulk. Full reset/rotation may reduce cadence, high churn may defeat delta. No truncation, implicit quantization, dropped required facts or arbitrary split apply. 7.47 evaluate exact actual DTO and compatible compact reserve.

### 7.32.15. Queue and scope (NET-DELTA15)

**Принято:** One optional unpublished target per recipient; can discard unsent candidate and rebuild from current valid active anchor after scope/anchor change, never edit accepted publication or reuse seq/ref. Candidate designation becomes pending only on first accepted offer, reserved document beforehand; synchronous rejection releases or retains tentative reservation explicitly. After promotion old queued delta cannot be accepted, already accepted order preserved; asynchronous reconstruction and publication fenced by current binding/epoch/generation. Recheck authorized target facts at offer, no leaked revoked data from cached full/base; base only previously authorized recipient document, no private-world references.

### 7.32.16. Resync (NET-DELTA16)

**Принято:** Unknown/missing/expired base, invalid generation, reconstruction/digest/closure failure or candidate apply rejection stops dependent delta application, fences affected local action/read capability as required, sends bounded705 reason and current last applied ref if eligible. No arbitrary requested history or guessed base. Authority stops dependent production, retires optional pending anchor work, fresh authorized complete full reset next generation (same publication epoch unless actual authorized rebase), exact retained ACK before delta resumes. Stale ordinary state rejected without reapply; malicious source/conflicting identity faults instead of retry. Transfer timeout/uncertain sequence and unresolved input safety follow7.29/36/42/43. No auto-resume or Game restore.

### 7.32.17. Structural and gameplay consistency (NET-DELTA17)

**Принято:** Changed rigid membership/group representation, topology, relations and pose must reconstruct together from same coherent target. Remove old group references and include permitted new groups/pose and memberships, final closure validates; no pose-only update against obsolete group. Entity and component semantic identities, complete owner records, mode/resources/energy/damage/character facts handled per7.33–35. Events/results independent actual P11 facts, no events synthesized from removed keys or delta replay. Limited replacement renews local incarnation; ActionContextRef remains actual external lease, not delta ID.

### 7.32.18. Verification (NET-DELTA18)

**Принято:** Check anchored multiple targets, exact ACK pin, promotion ordering, missing/expired base, same tick new ordinal, remove/upsert/omission and closure, failed reconstruction/apply, full reset/rebind, queue supersession, malicious keys and bounded work. Compare actual W1–W3 Full/Delta under sparse and dense motion, topology changes, scope churn, ACK delay, bytes/CPU/peak memory and actual cadence. No runtime encoder, Game or network tests, no new dependency, prototype or provider. Next7.33 Entity & Component Synchronization.

## 4. Baseline model and contract

Compare last-sent, chain, stop-and-wait every target, and anchored acknowledged base. Choose anchored multiple independent targets; only rotation waits for exact retained ACK. Full-only correctness remains first; Delta-enabled profile is agreed compatible capability, no dynamic downgrade to incompatible wire schema.

Conceptual Match-only shapes, not final TS or runtime schema:
```ts
interface iBaselineIdentity {
  readonly stateRef: tStateRef;
  readonly publicationOrdinal: number;
  readonly publicationEpoch: number;
  readonly completedTick: number;
}
interface iDeltaPublicationPayload {
  readonly baselineGeneration: number;
  readonly baseRef: iBaselineIdentity;
  readonly target: iPublicationMetadata;
  readonly deltaSections: tApprovedDeltaSections;
  readonly targetDigest: tDigest;
  readonly retainTarget: boolean;
}
type tStateObservedEvidence =
  | { readonly kind: 'appliedOnly' }
  | { readonly kind: 'appliedAndRetained';
      readonly baselineGeneration: number;
      readonly targetDigest: tDigest };
```
704 retains exact ref/ordinal/epoch/tick and actual application; mandatory retention variant only designated target. Full-only 7.31 unchanged. Delta-enabled 701/702 full reset includes generation and target digest, implicitly retain target; first generation1 per actual binding/recipient, next reset increments exactly, no wrap. Same-run publication ordinal continues across rebind. No 703 during startup/recovery or before matching exact reset ACK. Target metadata includes ActionContextRef from7.31, not Game token. SHA256 domain-separated JCS of normalized full publication metadata+scopedState excluding baseline directives/digest/seq/context; targetDigest not authorization. 701 initialStateRef normalized to stateRef for digest, no duplicate alias fields; exact normalization and digest domain label reserved for final7.49. Collection ordering only where semantic contract allows. 703 <=8192B,704<=2048B; no new message IDs, 72 candidates. 

```mermaid
sequenceDiagram
 participant H as Host sync
 participant P as Player sync
 H->>P: Full reset A (generation 1)
 P->>P: Apply A and pin A
 P-->>H: 704 appliedAndRetained A
 H->>P: Delta A to B, retainTarget=true
 P->>P: Reconstruct/apply B, retain A and B
 H->>P: Delta A to X, retainTarget=false
 P-->>H: 704 appliedAndRetained B
 H->>H: Switch to B, retire unsent A work
 H->>P: Delta B to C (ordered after A frames)
 P->>P: Apply C, promote B, retire A
```
Current applied X or C need not equal retained anchor. No third pin: C may be designated only as part of valid switch (stage separately, retire A after actual apply then pin C) or later. Sender retains old actual outstanding task custody until release; new proposal cannot exceed aggregate reservation. No duplicate pin or ACK-of-ACK. Receiver cannot infer switch from its own ACK send. Full reset barrier stops dependent production; ordered old inline frames may finish before new reset, no old dependent work after accepted reset. For transfer reset block dependent new publication until exact appliedAndRetained; no hidden interleaving. If ordering uncertain fence route under7.22. On expiry/missing pin stop dependent apply, 705 bounded request; no guessing. No ACK or timeout claims actual honesty.

| Policy | Candidate |
| --- | --- |
| pinned documents | active + one proposed per recipient/role |
| each normalized encoded pin charge | <=4MiB |
| aggregate retained Delta document charge | <=8MiB per app across all sender/receiver roles |
| pin age | <=5s local monotonic from materialization/receipt |
| pending candidate ACK timeout | 2s after accepted offer |
| proposal cadence | <=2Hz, min500ms between ordinary proposals |
| ordinary appliedOnly evidence | <=2Hz |
| mandatory retained ACK | immediate eligible, not coalesced away |
| current document / candidate staging | separate existing7.31/24 bounds |
No actual memory guarantee: decoded objects, temporary canonicalization/hash, old/new Game representation, SDK/native and copies measured separately. Expiry not synchronized between devices; receiver may expire first, resync instead of silently using missing base. Initial/reset deadlines clipped by parent owner; candidate timeout does not override startup/recovery gate. No repeated reset loop; 7.36 exact resync rate/deadline and failure taxonomy. 

## 5. Typed diff and atomic reconstruction

Keyed collections: approved section-specific removeKeys plus upsert complete records. Disjoint unique keys, removals must exist in baseline, new or replacement record exact schema. Omitted formerly known fields no longer known. Singleton/ordered owner data explicit replace variant. No generic JSON path patch, object merge, arithmetic deltas, arbitrary fields, positional entity identity or implicit quantization. Exact domain leaves7.33–35 and final7.49. Scope revocation distinct from destruction; remove only previously authorized key if disclosure permitted, otherwise full replacement. Relations, rigid group membership, representation and pose reconstruct together; no intermediate apply. 

Synthetic fixture:
```json
{
  "entities": [
    {
      "id": 1,
      "condition": 100
    },
    {
      "id": 2,
      "condition": 60,
      "energy": 8
    }
  ],
  "relations": [
    {
      "id": 9,
      "a": 1,
      "b": 2
    }
  ]
}
```
Delta example (illustrative short names, not wire schema):
```json
{
  "entities": {
    "remove": [
      2
    ],
    "upsert": [
      {
        "id": 1,
        "condition": 80
      },
      {
        "id": 3,
        "condition": 100
      }
    ]
  },
  "relations": {
    "remove": [
      9
    ],
    "upsert": []
  }
}
```
Complete candidate:
```json
{
  "entities": [
    {
      "id": 1,
      "condition": 80
    },
    {
      "id": 3,
      "condition": 100
    }
  ],
  "relations": []
}
```
One positive and three negative synthetic map-operation checks (unknown removal, overlapping removal/upsert, duplicate upsert) passed; baseline unchanged. Actual schema/closure/normalization/Game validation not executed. Target digest compares canonical approved complete publication, not raw input JSON; verified integrity not proof of world truth. Apply only complete validated target to Limited at safe boundary, renew local incarnation; no historical events or repeated commands.

## 6. Encoding and feasibility

At eligible opportunity compute actual full and delta encoded unit cost (including all metadata), select Delta candidate only if <=8192B, <=80% full size, current valid anchor, actual ordinary token/deadline and qualified CPU cost. If Full fits and Delta not beneficial, full reset in Delta profile; if neither fits explicit feasibility/resync, essential bounded transfer only. No periodic bulk or scope reduction. Full reset may pause cadence; dense churn may defeat delta. 10Hz candidate,64KiB/s ordinary total and illustrative48KiB/s state share from7.30.

Synthetic ASCII pose-only records,75 records, minified JSON, simplified ref/digest and remove/upsert wrappers, **not actual wire format, valid quaternion, complete DTO, measured network or lower/upper bound**. Missing actual context/header and other required facts. Changed count ceil(75*p/100).
| Changed % | Upserts | Full example B | Delta example B | Delta at10Hz KiB/s |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 15704 | 172 | 1.68 |
| 10 | 8 | 15704 | 1827 | 17.84 |
| 20 | 15 | 15704 | 3287 | 32.10 |
| 50 | 38 | 15704 | 8094 | 79.04 |
| 100 | 75 | 15704 | 15827 | 154.56 |
Even sparse changes do not prove W2 feasibility; anchor age, repeated changes relative to old base, scope churn, topology and mandatory events matter. Measure actual capture/diff/hash/encode/decode/reconstruct/apply p95 and peak memory, both local and remote, W1/W2/W3, sparse/dense and split/merge. 7.47 hard gate; no claims real throughput.

## 7. Recovery, ownership and verification

705 bounded current authorized resync; missing/expired base, bad generation/digest/closure/apply stops dependent work. No arbitrary historical lookup, no use of last displayed state as base, no replay old delta. Fresh full reset same publication epoch unless explicit authorized rebase; new binding resets baselineGeneration, preserves publication ordinal and discrete high-water. Only successful application and exact retained ACK reenable delta; readiness/neutralization7.29/42/43 independent. Actual source spoof/conflicting identity fault, not unlimited resync. Candidate match/sync/baseline, delta, publication and receiver validation ports; no Game or Core dependency change; final tree7.50.

| Test gate | Required oracle |
| --- | --- |
| A→B proposal, A→X before ACK, B→C after ACK | exact pins, no third retained slot |
| ACK only applied or unknown ref | no promotion |
| candidate ACK loss/expiry | bounded fresh reset, no blind retry |
| stale unsent A work after promotion | regenerate or discard before offer |
| missing base, stale epoch/generation | no reconstruction/apply |
| duplicate/ref conflict and lower ordinal | no reapply or guessed identity |
| unknown remove, duplicate/overlap key, revoked field | reject or full replacement, no hidden data |
| split/merge and pose mismatch | complete closure or reject |
| failed hash/validation/apply, late async result | old facts only if coherent, no new ACK |
| transfer full reset and recovery | exact complete apply, separate readiness |
| W1–W3 and dense motion | actual bytes, CPU, memory, cadence, HOL |
| Local/Remote/Solo | shared semantics, no Solo protocol |

Static map-operation fixtures and synthetic size arithmetic only. Actual encoder, runtime ordering, Game apply, digest normalization and performance not tested.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-DELTAR01 | Last sent or unacknowledged document used as base | Critical | 7.51 |
| NET-DELTAR02 | Cross-recipient/epoch/binding baseline reuse | Critical | 7.45/51 |
| NET-DELTAR03 | Generic patch mutates live ECS or prototype | Critical | 7.49/51 |
| NET-DELTAR04 | Array index diff changes semantic identity | Critical | 7.33/51 |
| NET-DELTAR05 | Remove interpreted as destruction or hidden ID disclosure | Critical | 7.35/45 |
| NET-DELTAR06 | Upsert merges revoked omitted fields | Critical | 7.51 |
| NET-DELTAR07 | Incomplete topology/pose candidate applied | Critical | 7.34/51 |
| NET-DELTAR08 | Target digest treated as proof of authority honesty | High | 7.45/52 |
| NET-DELTAR09 | Normalization differences yield false digest match/mismatch | Critical | 7.49/51 |
| NET-DELTAR10 | StateObserved pin sent before actual apply/retention | Critical | 7.51 |
| NET-DELTAR11 | AppliedOnly ACK promotes unknown base | Critical | 7.51 |
| NET-DELTAR12 | Sender releases old pin before valid ordered switch | Critical | 7.51 |
| NET-DELTAR13 | Receiver ordinary apply evicts still-referenced anchor | Critical | 7.51 |
| NET-DELTAR14 | Third pin or unlimited proposals bypass memory cap | Critical | 7.47/51 |
| NET-DELTAR15 | Old-anchor queued frame accepted after promotion | Critical | 7.24/51 |
| NET-DELTAR16 | Lost ACK causes infinite wait or blind retry | Critical | 7.36/51 |
| NET-DELTAR17 | Expired base silently reused | Critical | 7.51 |
| NET-DELTAR18 | Full reset generation jumps or old delta reactivates | Critical | 7.42/51 |
| NET-DELTAR19 | Uncertain wire handoff treated as safe ordering | Critical | 7.47/51 |
| NET-DELTAR20 | Per-role retained cap multiplied into unbounded host memory | Critical | 7.47 |
| NET-DELTAR21 | Digest/reconstruction overhead defeats frame budget | Critical | 7.47 |
| NET-DELTAR22 | Delta chosen by record count instead of encoded bytes | High | 7.47 |
| NET-DELTAR23 | Dense motion or churn exceeds ordinary cap | Critical | 7.47 |
| NET-DELTAR24 | Bulk fallback becomes periodic snapshot stream | Critical | 7.47 |
| NET-DELTAR25 | Delta fallback truncates scope or reduces physics accuracy | Critical | 7.47/52 |
| NET-DELTAR26 | Resync discloses history or bypasses input safety | Critical | 7.42/45 |
| NET-DELTAR27 | Static synthetic fixtures presented as runtime measurements | High | 7.52 |

All open; prior risks retained.

## 9. Handoff

18 decisions, 27 risks (24 Critical, 3 High). Selected typed semantic delta, exact retained anchor and two-slot rotation, explicit 704 retention evidence, bounded reset, actual encoded selection threshold. Refines NET-SYNC12/13 and NET-FULL15/17 for conditional Delta profile. Actual domain leaves, final compatible profile, actual memory/ordering/CPU and W2 gate remain open. Next7.33 — Entity & Component Synchronization. No implementation, dependencies, prototype, provider activation, deployment, Blind writes or stage8.
