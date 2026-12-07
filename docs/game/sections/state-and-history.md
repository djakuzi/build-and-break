# Full state, trusted snapshots and history

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** State coordinator for capture/restore; History for bounded retention; Core lifecycle; individual domains canonical facts (ARCH-STATE01–23, ARCH-HIST01–22).

## Separate contracts

Full ordinary read DTO is not restore payload. Full trusted snapshot is coherent independent semantic continuation + opaque compatible Physics bytes/association. Candidate iGameSnapshot opaque genuine in-process handle, private owned sections/metadata (WeakMap or equivalent), not arbitrary JSON or exported native payload. Only full maintenance; Limited read/apply separate; Blueprint portable description separate. No generic setState or external native parser.

Capture full ready/paused safe idle boundary after tick0/P11 or between admitted commands, includes actual pending queue. completedTick plus continuationRevision candidate: advance on accepted admission, committed tick and required maintenance mutation per 6.25; same tick can have different revisions. Owner section inventory in 6.25 is required, not just visible facts: exact build/rules/catalog/world/mode/config/owner schema versions, stable IDs and allocator/exhaustion/counters, roster/bindings/held values/FIFO/correlation, semantic entity/component membership/config/custody/graphs, mappings/local frames, actuator reference/condition/energy/thermal/logic memory/timers/pending/RNG if used, required native continuation and snapshot-local association keys. No duplicated derived authoritative field or ECS/solver live handles. Technical observations drained/retained explicitly; no replay of drained contacts. Public delivery queues/subscribers/external side effects excluded. Bound counts/bytes, no mutable aliases.

## Restore lifecycle

Validate full capability, genuine handle/provenance, exact compatible schema/build/catalog/config/time/native artifact and owner versions, finite/unique bounded records and cross-owner invariants before native restore. Prepare independent candidate resource graph, no ordinary scenario/spawn/debit/step/event replay; fresh ECS/Physics refs, map semantic IDs and native associations, hydrate in required passes, verify coherence and continuation. Retain old coherent state until verified candidate swap where feasible, clean failed candidate; no assumed handle preservation or rollback after unknown corruption. Guarded state-root swap at idle boundary, renew incarnation, stale contexts/refs/subscriptions invalidated, preserve ready/paused permission, external runner rebases generation/debt. Failed restore leaves prior state/history if integrity known. Faulted Game may use retained genuine checkpoint to create replacement via full maintenance; no unsafe resume. History/event delivery failure after commit distinct from tick failure.

## Bounded History

Optional disabled/enabled, independent uncompressed full checkpoints, ordered deque candidate. Policy positive intervalTicks/maxSnapshots/maxRetainedBytes; candidate 30 ticks, 20 snapshots, 32 MiB retained (not measured or final). Attempt tick0 then scheduled P11 divisibility; no independent timer. Account owned domain bytes, native payload, association/config/metadata, pending and entry overhead, separate actual JS/native peaks. Prepare independent candidate/charge before mutating retention; evict oldest until both caps met. Individually oversized/failed candidate preserves old entries, no partial/delta chain. Exact retained tick/revision lookup, gaps/disabled/empty distinct; no invented nearest fallback. getHistoryInfo/getHistorySnapshot/clearHistory candidate; clear releases retained refs, no live state mutation or policy change.

Successful restore exact genuine handle currently retained: keep ancestor prefix through entry, discard future. Foreign/manual/evicted handle successful replacement resets active history per source; failed restore unchanged. Optional bounded action journal/replay extension only with contiguous evidence, exact admission boundaries and compatible rules; not required baseline. No historical public event replay, re-executed ticks may emit new committed facts. No deterministic bitwise guarantee.

Verify actual capture/mutate/restore and new compatible instance, genuine provenance/corrupt/incompatible rejects, pending queue/allocator/memory preservation, compound mappings, stale refs, next/multi-step native continuation 1/30/120 ticks, branch/eviction/oversized/failure, retained handle ownership and peak memory.

## Source trace

- [6.25 ARCH-STATE01–23 and exact owner section inventory](../../stages/06-architecture/25-game-state-and-snapshots.md)
- [6.26 ARCH-HIST01–22](../../stages/06-architecture/26-state-history-and-recovery.md)
- [6.42 explicit refinements](../../stages/06-architecture/42-architecture-review.md)
- [8.11 PHY-A19–20](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [8.16 HF09](../../stages/08-roadmap/16-game-foundation-and-headless-slice.md)
- [Technical snapshot boundary](../../engine/sections/physics.md)
- [Limited replacement](participant-state.md)
