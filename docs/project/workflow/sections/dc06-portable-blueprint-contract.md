# DC06.2 — Portable Blueprint exact internal shape and identity contract

**Status:** frozen bounded candidate design / implementation NOT_RUN. Integrated baseline b497447f294c08c9ca179ce0b70c382b85cf6e92, predecessor aa99448d958ac80739d1f9f8251d9080790eae38, branch stage11/dc06-complete-leaf-work; sole documentary leaf, remote-only. Stage11 IT04 LEAF/M02/Q05, L08, DC-A09, ARCH-DEFR09, NET-SECR24. [Entry](dc06-implementation-plan.md), [Blueprint owner](../../../game/sections/blueprints.md), [ARCH-BP01–25](../../../stages/06-architecture/24-blueprint-architecture.md), [Definitions](../../../stages/06-architecture/12-game-definitions-and-catalog.md), [NET-GAME10/11](../../../stages/07-networking/35-gameplay-state-and-event-synchronization.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [Q16](../../../stages/08-roadmap/21-singleplayer-and-blueprint-completion.md), [DC05 closure](dc05-entity-dependency-closure-contract.md). No public schema or protocol activation.

## 1. Exact portable data

Select a flat nonempty rigid-construction subset supported by actual DC02 fixedCuboid/enumeratedLengthCuboid and rigid axialEnds definitions. Candidate names denote internal readonly semantic types, not approved public DTO or external byte format. All listed keys required; no optional or unknown fields.

| Record | Exact own keys / values |
| --- | --- |
| iPortableBlueprint | schemaVersion:1, parts: readonly iBlueprintPart[], connections: readonly iBlueprintRigidConnection[] |
| iBlueprintPart | localPartId, definitionRef, materialRef, configuration, blueprintFromPart |
| iBlueprintRigidConnection | kind:'rigid', localConnectionId, definitionRef, a, b |
| iBlueprintEndpoint | localPartId, mountKey:'minusX' or 'plusX' |
| Definition reference | id, revision; exact role-specific DC02 qualification reference |
| Configuration | {} for fixedCuboid; {lengthMeters:number} for enumeratedLengthCuboid, explicit actual choice |
| blueprintFromPart | positionMeters:{x,y,z}, rotation:{x,y,z,w} |

MaterialRef is an explicit portable dependency, not an editable override: must equal the material reference of the exact part definition and resolve compatibly. No entryRef or price/ledger field. Schema version distinct from individual immutable definition revisions. No global catalog revision in portable description: exact referenced part/material/connection semantics are required, not the original entire catalog identity. A trusted compatible catalog must be supplied independently at validation; same numeric revision alone is not cross-catalog proof. A change to unrelated catalog entries must not invalidate an otherwise exact supported dependency set, whereas changed/missing required refs reject. No migration or catalog install.

Local part and connection IDs are positive safe integers, unique in their own namespace, numeric overlap between namespaces allowed. Not runtime IDs, participant IDs, global allocator positions, array indexes or transport IDs. No density requirement; sort each array by ascending local ID, preserve a/b endpoint order. Same numeric ID in independent descriptions has no relation. Future authorized capture must assign local identities independently and never carry runtime identity semantics; current candidate has no capture or allocation function.

## 2. Frame and canonical numeric representation

Blueprint frame B implicit in coordinate interpretation, not a stored world transform. Each BFromPart is RH Y-up metres, active unit XYZW quaternion. Current actual validateConstructionPose accepts component positions in [-10,10], raw rotation components magnitude <=1.000001, norm [0.999999,1.000001]. Use that actual representational validation and normalize accepted source rotation once; canonicalize signed zero in position and quaternion, no sign-flip or scale/shear. To support repeat validation of already canonical portable output without floating-point churn, if input norm differs from one by <=1e-12 preserve original finite components after actual validation and signed-zero canonicalization; otherwise use validated normalized quaternion. No tolerance beyond actual validator, reject zero/nonfinite/out-of-range rotation, never default invalid values to identity. Pose validation says nothing about overlap, joint coincidence, reach, physical feasibility or frame authorization. Future placement composes WFromB with BFromPart under actual Construction owner; WFromB, target world and new IDs not part of this description. No transform expansion in DC06.2.

Configuration shape accepted as empty exact record or explicit lengthMeters finite [0.1,5]; actual geometry kind and enumerated choice validated at dependency stage. Missing enumerated length is incompatible even if actual command resolver supports a default. Material override, scale, mirror, arbitrary customization or implicit substitution not supported. Use exact DC02 ref validator (ASCII qualification IDs <=96 characters, positive safe revisions). Do not broaden grammar or accept general user strings in semantic refs.

## 3. Shape, ownership and exclusion boundary

Accept unknown input only through actual descriptor-safe readDefinitionRecord/readDefinitionArray/validateDefinitionRef helpers. Plain own enumerable data records (Object.prototype or null), dense ordinary arrays, exact nested keys, no getters invoked, symbol/inherited/nonenumerable/extra keys rejected; custom class, function, typed array, Date, cyclic or invalid nested shape rejected. No input spread, toJSON, generic recursive copier, raw serialization, eval, dynamic import, URL or arbitrary extension fields. Use finite schema depth and rebuild each accepted leaf independently; outputs recursively frozen, no source alias or retained raw input, no partial success, fresh owned copies on repeat. A trusted capability/reflection exception is not evidence of ordinary shape rejection; hostile Proxy sandbox, predecode byte/CPU limits and cross-realm arbitrary objects not claimed.

Explicitly excluded: runtime part/connection/config revisions (except exact static definition revisions), source tick, participant/authority/owner IDs, velocity, health/damage, charge, logic state/memory, controls/bindings/leases, budget/cost, inventory/custody, native handles/checkpoint/solver bytes, current world pose, pending commands/results/events, full history, permission claims, metadata name/tags/library IDs, functions/scripts/URLs, unknown graph families or nested modules. Reject whole input rather than strip or silently downgrade. Only rigid physical links supported; articulated, energy/signal/automation, functional links, nested modules and external link/cut diagnostics remain later eligible work under their owners. No arbitrary generic config record.

Shape preparation checks exact top-level version and both bounded arrays before traversal; construct independent part/connection leaf values, reject duplicate identities in their namespaces before static catalog reads; no catalog or world callback in pure shape pass. Endpoint existence, self-edge, mount occupancy, actual definition compatibility and graph dependency admission frozen in DC06.3. Never expose a shape-only object as fully validated compatible Blueprint; distinguish private preparation from final result. Expected malformed/unsupported/over-limit input returns coarse frozen {kind:'rejected',reason:'invalidBlueprint'}; successful fully validated candidate {kind:'ok',value:...}; malformed trusted catalog or contradictory successful lookup is integrity fault, no fabricated compatibility. Do not retain diagnostic raw input, hidden catalog manifest or error payload. Public result API remains unapproved.

## 4. Candidate finite bounds

| Item | Local candidate bound |
| --- | --- |
| Parts | 1–8 |
| Rigid connections | 0–8 |
| Endpoint occurrences | <=16; two actual axial mount keys per part |
| Static ref occurrences | <=16 part/material + <=8 connection, <=24 catalog reads in compatible pass |
| ID/revision | positive safe integer; no array allocation by ID |
| Retained logical charge | 512 header/document + 1024 per part + 512 per connection; max12800 |
| Compact canonical guard | owned ASCII JSON only, reserve up to14 array delimiters in header charge; each part/connection <= own charge, document <= calculated charge |

Bounds chosen for small owner-local qualification consistent with earlier DC05 subset, not gameplay capacity, wire cap, actual heap, full import/transfer limit or Q16 balance. Nonempty Blueprint chosen for meaningful construction description (empty scoped state remains independently valid); disconnected nonempty parts allowed, no physical-connectivity requirement. Count/charge overflow rejects whole candidate, never truncates. No generic graph walk, no source serialization; use bounded local indexes and sorting only. Actual compatibility validation and guards in DC06.3, freeze precise test counts later. Byte decode/duplicate JSON keys/UTF8/depth and staged transfer remain Client/Match obligations; pure semantic helper accepts already decoded own data, never claims untrusted parser qualification.

## 5. Independent qualification seeds

Literal one fixed part and two enumerated/fixed parts with rigid edge; sparse safe local IDs and equal numeric IDs across namespaces; explicit material refs, valid alternate unrelated catalog revision, sorted output from unsorted input; exact immutable copy and repeat normalization idempotence; near-unit accepted, signed-zero canonicalized, invalid norm/position/nonfinite values rejected; missing/extra/accessor/symbol/nonenumerable/inherited keys, sparse/extended/overlimit arrays, empty part list, duplicate part/edge identity, wrong ref role/revision, missing explicit length, material mismatch, unsupported edge/family, source world/tick/charge/native/function payload rejected. Independent literal expected outputs and denied-case no-effect/callback spies, not computed from subject. DC06.3 will freeze catalog and graph precedence, literal compatible fixtures and exact work accounting. Actual capture/placement/admission/debit/native effect and transfer remain OPEN; runtime NOT_RUN. No production lease yet.
