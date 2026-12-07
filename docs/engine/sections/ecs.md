# ECS world and membership

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. Runtime not implemented or qualified.

**Owner:** Engine ECS (ARCH-ECS01–22). Private bitecs@0.4.0 conditional candidate, MPL-2.0 source/notice obligations require actual distribution review. No installation or verified API implied. Fallback Miniplex/compact implementation only after demonstrated blocker and separate review.

## World and identities (ARCH-ECS01–07,21)

Independent per-world backend, component registry, stores, queries, live maps and phases; no singleton, sibling Engine or Game imports. Game owns world lifetime and component semantics; ECS owns technical membership/storage. Candidate factory createEcsWorld and iEcsWorld, iEcsEntityRef, iEcsDataComponent<T>, iEcsTagComponent are not actual exports.

Game durable ID ≠ opaque world-local token ≠ private backend eid ≠ storage slot. Live token→eid and reverse mapping are candidate implementation; validate membership and world readiness. Destroy/removal invalidates token; reused eid gets fresh token; restore/dispose invalidates old world tokens. No persistent tokens, global registry or unbounded tombstones. Opaque handles are architectural safeguards, not hostile-JS security boundaries.

Registration per world with typed data/tag tokens, optional debug name not identity. Immutable schema definitions may be shared, actual registrations/stores may not. Tags no payload; Game declares fields and copy/ownership policy. No built-in health/transform/energy component, mandatory reflection, serialization decorator or arbitrary unregister baseline.

## Storage, mutation and query (ARCH-ECS08–14)

Candidate hybrid storage: AoS for structured/low-frequency data, numeric SoA for measured hot paths; backend membership/index paired with storage, no independent duplicate truth. Direct eid indexing requires actual bounded reuse/range proof; otherwise dense/sparse mapping as justified. Validate capacity, allocation failure and growth, reset reused slots/release object references, invalidate borrowed arrays on growth. No allocations sized by untrusted IDs or W1–W3 assumed caps.

Explicit entity create/destroy, attach/detach/has/read/write. Duplicate attach and missing detach reject, write not upsert, valid absent membership distinguishable from foreign token. Prepare data/capacity before membership mutation where feasible; incoherent partial failure faults world and prevents unsafe use. Retained values copied or immutable by owner contract; no raw SDK live store; scoped hot-path borrowing only with explicit phase/lifetime/alias checks.

All-of/none-of query candidate; any-of only actual need; explicit all-entities operation, invalid empty descriptor must not select all. Materialized membership snapshot of opaque tokens, not immutable field values; revalidate live token/component after phase changes. No structural changes in protected traversal, async/reentrant mutation or callbacks from backend iteration. Game owns safe phase/structural queue and outcome-affecting stable domain order. Backend order not semantic deterministic order; verify deferred commits and materialization/sort costs.

## Integration, restore and failures (ARCH-ECS15–20,22)

Game owns systems, read/write ordering, construction/energy/signal graphs (may be cyclic/multigraph), participant state, queues/history and physics associations. ECS neither ticks nor updates Physics automatically. Many parts may share body but keep semantic identity; graph and technical membership are distinct. Optional technical observers only if verified need, no mandatory game rule or public generic bus; Game events follow coherent commit.

Full checkpoint owned by Game: capture stable IDs, semantic membership/data, no eid/token/storage slot. Restore fresh world and registrations, create/map entities, hydrate validated values/references in passes and rebuild queries/indexes; old refs invalid. Coordinate physics mapping separately. No assumed bitECS serializer or disposal method. Validate stale/foreign handles, missing/duplicate membership, invalid phase, growth failure and cleanup. Release refs/observers and actual backend resources; repeat-safe disposal, explicit faults.

Verify exact 0.4 API and declarations, world isolation, token reuse and remapping, membership/data coherence, query changes, capacity/growth, numeric precision, cleanup and restore. Actual runtime not run; synthetic Foundation type/query boundary tests cannot prove bitECS semantics.

## Source trace

- [6.7 ARCH-ECS01–22 and risks](../../stages/06-architecture/07-ecs-architecture.md)
- [5.7 TS-EC decisions](../../stages/05-tech-stack/07-ecs-and-game-core-libraries.md)
- [5.22 conditional ECS pin](../../stages/05-tech-stack/22-tech-stack-review.md)
- [8.10 F09/F10 dependency gates](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md)
- [Engine scope](engine-flow.md)
- [Verification](verification.md)
