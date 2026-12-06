# 6.26 — State History & Recovery

**Проект:** Rivet Paradox.
**Блок:** Game State & Recovery, 2/3.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Full checkpoint retention baseline; native recovery and memory feasibility open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Game Core](10-game-core-and-public-api.md), [Time](09-time-and-simulation-infrastructure.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Snapshots](25-game-state-and-snapshots.md), [Storage tech stack](../05-tech-stack/16-storage-and-serialization.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

Blind [game-flow — История состояний](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) explicitly approves optional configurable Game-owned history, bounded storage/eviction, lookup by tick, controlled restore and clear, independent past states and commands for recalculation. It does not prescribe a concrete retention or branching algorithm. TS-SS18 selects independent full in-memory checkpoints and optional bounded action history; candidate cadence 30 ticks, count 20, budget 32 MiB. TS-SS19 uncompressed baseline. ARCH-STATE03/04/05/18/21 establishes safe capture, tick/revision distinction, genuine opaque handle, candidate swap and memory limits. Adopt these boundaries. This step specifies retention and recovery bookkeeping, not native restore implementation, networking or final benchmark results.

Alternatives: unbounded history, external session-owned history, delta-chain dependency, or bounded independent checkpoint deque. Select last. Optional action journal remains extension. Limited participant state 6.27; transport model 7; external persistence 6.32.

## 2. Invariants

History is optional, Game-local, bounded, independent of consumer purpose. No changes to canonical continuation from capture/lookup/clear/eviction. Only complete genuine handles; no mutable data or native World lifetime. Both count and accounted bytes bounded. No silent approximate lookup. One active history with known ancestry prefix, no abandoned future. Restore through state/ only, failed restore preserves history, successful replacement invalidates context. Optional capture failure separate from committed tick. No wall time/UI/network/storage or automatic replay guarantee.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-HIST01 | Ownership and purpose |
| ARCH-HIST02 | Retention model |
| ARCH-HIST03 | History policy |
| ARCH-HIST04 | Capture schedule |
| ARCH-HIST05 | Entry identity and ordering |
| ARCH-HIST06 | Logical byte accounting |
| ARCH-HIST07 | Eviction algorithm |
| ARCH-HIST08 | Oversized and failed captures |
| ARCH-HIST09 | Coverage and availability |
| ARCH-HIST10 | Public API |
| ARCH-HIST11 | Clear and disposal |
| ARCH-HIST12 | Restore branch policy |
| ARCH-HIST13 | Restore-history atomic coordination |
| ARCH-HIST14 | Boundary revision and pending actions |
| ARCH-HIST15 | Recovery from fault |
| ARCH-HIST16 | Optional action history |
| ARCH-HIST17 | Journal retention and branching |
| ARCH-HIST18 | Repeated execution contract |
| ARCH-HIST19 | External side effects and scope |
| ARCH-HIST20 | Performance and lifecycle bounds |
| ARCH-HIST21 | File organization and dependencies |
| ARCH-HIST22 | Verification and handoff |

### 6.26.1. Ownership and purpose (ARCH-HIST01)

Alternatives: External session owns past states; Engine history; global replay service.

**Принято:** Game owns optional bounded in-memory history of genuine complete checkpoint handles from state/; History owns retention, schedule, lookup and branch bookkeeping only. Core owns lifecycle and restore orchestration, state owns capture/candidate validation, domains own canonical continuation. Blind game-flow explicitly supports configurable cadence/depth, lookup by tick, restore and clear, independent of consumer purpose. No network roles, automatic rollback, storage, editor undo or public mutable history.

Основания: ARCH-GAME16; ARCH-STATE01/22; TS-SS18; Blind game-flow.

### 6.26.2. Retention model (ARCH-HIST02)

Alternatives: Keep every tick forever; deltas require preceding chain; store live World instances.

**Принято:** Select uncompressed independent full checkpoints, ordered bounded deque/ring candidate. Each entry is independently restorable under compatible trusted handle contract, no native world retained, no chain dependency. Full capture cost measured before delta/compression or copy-on-write optimization. Optional bounded action history separate from checkpoint data, not required for initial checkpoint-only baseline. No promise every tick recoverable or deterministic reconstruction between entries.

Основания: TS-SS18/19; ARCH-STATE05/21; ARCH-PHY23.

### 6.26.3. History policy (ARCH-HIST03)

Alternatives: Enable based on multiplayer flag; infer budget from browser memory; change simulation time.

**Принято:** Explicit per-instance policy disabled or enabled with positive safe integer intervalTicks, maxSnapshots and maxRetainedBytes; bounded validated values before allocating storage. Candidate 30 ticks, 20 snapshots, 32*1024*1024 bytes at 60 Hz per TS-SS18. Enabled default not assumed across all scenarios: configuration supplied by Game creator or approved default at implementation review. No source role. Initial immutable retention policy separate from logical simulation configuration compatibility; factory may choose independent history policy. No runtime policy setter required baseline; clear does not disable. Exact upper bounds and default selection subject to measurement.

Основания: ARCH-GAME04/16; ARCH-TIME03; TS-SS18.

### 6.26.4. Capture schedule (ARCH-HIST04)

Alternatives: Every render frame; timer callback; capture before command retirement.

**Принято:** If enabled, attempt initial coherent tick-0 checkpoint after successful initialization, and scheduled capture once after each committed P11 tick divisible by intervalTicks, after required continuation/event preparation and before external subscriber delivery. Candidate factory restored at nonzero tick seeds its supplied snapshot, subsequent cadence aligned to absolute logical tick multiples. No extra physics step, no capture on rejected/failed step, pause/resume, admission, frame or wall time. Terminal tick retained if scheduled, no mandatory extra terminal capture; explicit captureSnapshot remains available at safe idle boundary. Failed scheduled capture does not catch up or change cadence. Internal guard permits this designated postcommit point only; manual capture not implicitly retained.

Основания: ARCH-STATE03/16; ARCH-SYS21/22; ARCH-TIME18; ARCH-MODE12.

### 6.26.5. Entry identity and ordering (ARCH-HIST05)

Alternatives: Tick globally unique; mutable slot index identifies snapshot; compare revision across independent worlds.

**Принято:** Entry associates genuine opaque snapshot handle, immutable completedTick and continuationRevision, local retention/order metadata and accounted bytes. Active retained sequence ordered by logical tick and revision on known ancestry. Baseline at most one retained entry per tick (scheduled capture/restore anchor); manual captures at same tick remain external unless used as restore anchor. Snapshot handle identity, not tick/revision/hash, establishes exact membership for branch planning. Runtime history context/revision invalidates stale metadata views after mutation; no public slot index or persistent global branch ID. History counters are administrative, do not advance continuationRevision, no exposure to participant projections. Opaque handle remains valid outside retained membership if compatible.

Основания: ARCH-STATE04/05; ARCH-WORLD05; ARCH-PCE22.

### 6.26.6. Logical byte accounting (ARCH-HIST06)

Alternatives: Only count native Uint8Array; JSON stringify handle gives size; claim hard heap limit.

**Принято:** Charge validated nonnegative safe integer estimate of owned domain data, Physics payload byteLength, association/config/metadata, pending command data and retention entry overhead; include retained action log bytes if later enabled. Define deterministic accounting function on private owner sections, bounded traversal and checked arithmetic, conservative per-entry full charge even if immutable data shared. Do not trust caller-supplied metadata or measure via JSON of opaque handle. Immutable catalog context shared outside per-entry logical budget under explicit accounting rule; actual JS/WASM overhead, capture temps, external retained handles and active/candidate worlds measured separately. No promise exact heap accounting or GC release. Accounting metadata generated by trusted state capture; exact estimation implementation and overhead constants 6.39/9/13.

Основания: ARCH-STATE05/15/21; TS-SS18.

### 6.26.7. Eviction algorithm (ARCH-HIST07)

Alternatives: Evict all before capturing; remove newest; count-only limit.

**Принято:** Prepare candidate independent handle and exact policy charge before mutating retention. If enabled and candidate fits individually, preflight bounded entry allocation and eviction plan; remove oldest entries until new count<=maxSnapshots and sum of charges<=maxRetainedBytes; append candidate and publish bookkeeping together at safe boundary. O(removed entries) amortized deque/ring operation, no unbounded sort, no pinning of old records by external handles. Duplicate exact entry insertion not required; branch rebase explicitly handles anchor. If allocation/bookkeeping cannot complete, preserve previous coherent retention or clear only if its integrity cannot be guaranteed, report separately. Never touch live Game or repeat committed tick because history failed.

Основания: TS-SS18; ARCH-STATE16/21; ARCH-SYS21.

### 6.26.8. Oversized and failed captures (ARCH-HIST08)

Alternatives: Drop all old snapshots for one oversized record; silently truncate snapshot; fault every tick.

**Принято:** If single candidate charge exceeds entire retention budget, skip it and preserve existing history; never partially retain, downsample or delete valid old entries to fit an impossible candidate. Known preflight bounds may skip capture early only if justified; final charge checked after capture. Capture/allocation/validation failure reports bounded administrative diagnostic (last attempt tick/outcome, saturating counters or bounded policy), no partial record, no repeated catch-up. Optional history failure does not invalidate committed tick or suppress required events. If actual live state integrity uncertain, existing Game fault contract applies, not ordinary history skip. No wall-time acceptance cutoff; avoid unbounded error log. If all captures fail, empty/stale history explicitly visible to full maintenance.

Основания: ARCH-STATE03/15/16; ARCH-SYS21/22; ARCH-GAME22.

### 6.26.9. Coverage and availability (ARCH-HIST09)

Alternatives: Advertise fixed seconds of guaranteed rewind; infer missing tick from cadence.

**Принято:** Expose actual retained entry metadata (tick/revision/charge), count, accounted bytes, earliest/latest retained coordinates and last attempt status; empty distinct from disabled. For N consecutive captures interval I, span=(N-1)*I ticks, age from current tick separately; gaps from skip/clear/restore are legal, do not claim continuous reconstructible interval. Exact tick lookup returns not retained if absent; optional explicitly requested at-or-before selection separate from exact lookup, returns actual selected coordinate, never silently approximate. No interpolation or nearest physical pose substitute. Public metadata independent bounded copy, no full participant leak.

Основания: ARCH-GAME16; ARCH-STATE04/19; TS-SS18.

### 6.26.10. Public API (ARCH-HIST10)

Alternatives: Expose deque and raw bytes; restoreByTick silently picks nearest; history setter edits Game.

**Принято:** Preserve getHistoryInfo(), getHistorySnapshot(tick), clearHistory() candidates; exact tick baseline, optional explicit boundary revision check for stale selection, optional explicit findAtOrBefore as separate named selector if needed. Retrieval returns genuine immutable handle or typed disabled/notRetained/revisionMismatch/unavailable result; not mutable array, native bytes or implicit restore. Restore always via restoreSnapshot(handle) existing full maintenance path; createGameFromSnapshot(handle) independent factory. getHistoryInfo and retrieval safe coherent full maintenance reads, also allowed on faulted instance for already retained verified data. clear allowed ready/paused or faulted under idle maintenance guard, no reentrant mutation during callbacks, disposed rejects. No mandatory new replay/restore convenience API. Exact signatures 6.41.

Основания: ARCH-GAME13–16/22; ARCH-STATE05/19; ARCH-CO09.

### 6.26.11. Clear and disposal (ARCH-HIST11)

Alternatives: Clear resets world/time; automatically recapture tick after clear; eviction revokes all handles.

**Принято:** clearHistory releases Game-owned retained references, resets retention diagnostics and administrative context; does not change policy, live tick/revision, queue, allocations, subscribers or Game state. Next scheduled tick capture only, no immediate refill. Idempotent when empty, fresh administrative context when actual clear needed. Dispose clears all Game-owned history references and invalidates access, external genuine handles may remain restorable into compatible new Game. Fault preserves independent retained records unless retention itself corrupt, never capture uncertain live state. History is excluded from checkpoint to avoid recursive retention.

Основания: ARCH-GAME16/22; ARCH-STATE03/05/21; ARCH-CO14.

### 6.26.12. Restore branch policy (ARCH-HIST12)

Alternatives: Keep abandoned future entries in active list; compare only tick; clear all even proven ancestor.

**Принято:** One active history, no mandatory branching tree. On successful restore of the exact genuine handle currently retained by this Game, keep its ordered ancestor prefix through that entry and discard every later entry. Retained ancestors can belong to earlier incarnations but their ancestry is established by prior prefix operations. If handle is not currently retained (manual capture, evicted record, independent instance, same-coordinate different handle), clear existing active history and seed restored handle if enabled and it fits. No ancestry inferred from tick/revision/equal metadata or purported content hash. New incarnation and administrative history context, logical tick/revision saved. Old external handles not revoked and may be explicitly used later, but no abandoned future is returned from active history.

Основания: ARCH-STATE04/05/18; ARCH-WORLD04/05; ARCH-PCE23.

### 6.26.13. Restore-history atomic coordination (ARCH-HIST13)

Alternatives: Trim before validating restore; old history left as active after swap; history failure relabels restore.

**Принято:** Core prepares history transition from genuine handle membership and candidate metadata before publication. Failed restore leaves original history unchanged unless its integrity separately uncertain. On successful state-root swap, apply prevalidated retention transition or safe empty-history fallback under same protected boundary before consumer reads, invalidate old administrative view. History branch bookkeeping cannot turn committed restore into rejected result; diagnostic separate, no stale future records exposed. Avoid allocation-dependent cleanup at commit by preparing prefix/rebase/empty candidates. Existing ready/paused permission preserved by state/, history does not resume clock. Factory creates fresh history and seeds supplied handle if enabled and fits; does not copy source history. No extra capture to seed exact restored handle.

Основания: ARCH-STATE17/18/20; ARCH-GAME14/16; ARCH-CO10.

### 6.26.14. Boundary revision and pending actions (ARCH-HIST14)

Alternatives: Treat tick 90 manual snapshot as identical to scheduled tick 90; duplicate queue on restore.

**Принято:** Scheduled captures after commit include actual continuationRevision and any legitimately pending state; explicit manual capture between ticks may include later admitted commands at same tick. Restore never adds historical commands to already persisted pending FIFO. Example retained (90,150) and manual (90,153): restoring manual handle not retained resets history and seeds (90,153), not preserve same-tick old entry or infer prefix. Restoring retained (90,150) truncates later entries and restores its own queue. On subsequent step follow existing admission and execution rules. No hidden command counts exposed to limited projection.

Основания: ARCH-STATE04/11; ARCH-PCE11/22/23; ARCH-SYS22.

### 6.26.15. Recovery from fault (ARCH-HIST15)

Alternatives: Automatically restore on native exception; continue same instance with unknown integrity.

**Принято:** Faulted Game stops simulation under existing contract. Already independent retained checkpoints may be queried through full maintenance; select exact valid handle, create replacement via createGameFromSnapshot, then external owner deliberately replaces/disposes faulted instance. No automatic nearest recovery, retry of failed tick, in-place fault repair, or guarantee a recent usable snapshot exists. If history disabled/empty or all retained checkpoints incompatible, report no recovery via history. Expected restore rejection in coherent instance preserves old state/history. External scheduling/presentation rebind outside Game; mode gameplay recovery is separate and cannot use unrestricted maintenance restore as free undo.

Основания: ARCH-GAME14/22; ARCH-STATE03/18/19; ARCH-MODE23.

### 6.26.16. Optional action history (ARCH-HIST16)

Alternatives: Record device input/network packets; log only executed commands; make unbounded replay log.

**Принято:** Preserve TS-SS18 optional bounded semantic admission/action journal as extension, not mandatory baseline. Record successful semantic admissions at exact before/after continuation boundary, ordered command/correlation IDs or verified reallocation equivalence, participant/binding revision and owned normalized payload; no input device, transport or external request ID. Record all other supported continuation-changing boundary operations required to reproduce interval, plus committed step markers; if not represented, mark coverage gap. No need record rejected read-only admissions for logical continuation unless explicit diagnostic purpose. Start from known retained checkpoint, journal only subsequent admissions not already pending in snapshot. Log allocation failure never silently claims complete coverage; bounded gap marker or invalidate segment. Journal itself not canonical snapshot or command queue, no replay of public events as inputs.

Основания: TS-SS18; ARCH-STATE04/11/20; ARCH-PCE08–16/23; Blind game-flow.

### 6.26.17. Journal retention and branching (ARCH-HIST17)

Alternatives: Independent unlimited log; retain orphan records forever; replay through missing intervals.

**Принято:** If enabled later, explicit maxActionRecords and accounted byte subbudget within total history budget; independently bounded metadata/payload sizes and coverage intervals. Define complete contiguous boundary sequence from anchor snapshot to target (steps and required mutations), no claim from min/max ticks alone. Evict old journal prefix with anchor changes; if intermediate entry lost, mark affected coverage unavailable until next complete anchor, not bridge gap. On restore truncate only journal suffix after exact retained anchor and valid known prefix, otherwise clear/rebase. No log records for abandoned future active history. Clear/dispose removes journal. Baseline no journal files/runtime unless implementation need approved; 6.39 verify coverage if introduced.

Основания: TS-SS18; ARCH-STATE21; ARCH-PCE12; ARCH-SYS20.

### 6.26.18. Repeated execution contract (ARCH-HIST18)

Alternatives: Automatic rewind/replay to target tick; inject stale external context; claim deterministic rollback.

**Принято:** Repeated execution can be driven by consumer through existing controlled create/restore, current-context semantic submitCommand and step, with exact known admission boundaries and compatible rules. No mandatory automatic seek/replay engine in 6.26 baseline. Pending actions in checkpoint consumed normally; later admissions inserted once at original logical boundary and order (new runtime context), verify allocator/correlation and accepted outcome against recorded facts where replay supported. Any unsupported boundary mutation, missing admission, rejection mismatch, overflow or incomplete coverage stops claimed reproducibility; no guessed interpolation. Use independent candidate Game for verification/non-destructive replay rather than mutate live match; bounded work by explicit requested tick count, no wall-time inside Game. Paused/terminal rules still apply. Physical next-step/multi-step equivalence must pass pinned-runtime tests, no cross-platform exact determinism promise.

Основания: ARCH-STATE11/13/20/23; ARCH-GAME09/14; ARCH-TIME19; TS-TD07.

### 6.26.19. External side effects and scope (ARCH-HIST19)

Alternatives: Restore emits old scores/audio; compare global hidden revision in participant API.

**Принято:** No historical public events replay on restore; re-executed ticks may emit newly committed facts in new incarnation, with external handling/rebind per 6.25. History maintenance diagnostics not gameplay events, no duplicate resource debit from history alone. Scope full maintenance only; limited Game has no full history API/data by default. Future limited history needs separate scoped state retention contract and no unseen full snapshots, participant state apply not full restore; 6.27. No claim TypeScript scope is in-process security boundary. Do not use global continuationRevision, history entries or hidden action counts as participant-facing telemetry.

Основания: ARCH-PCE21–23; ARCH-STATE19/20; ARCH-GAME15; ARCH-MODE16.

### 6.26.20. Performance and lifecycle bounds (ARCH-HIST20)

Alternatives: Snapshot every frame; background worker promise without ownership; delta/compress by default.

**Принято:** Capture is synchronous designated Game boundary baseline, no independent loop/timer or worker; measure postcommit capture latency separately from normal tick, total tick work and frame consequences, capture and restore peak memory. Candidate deque supports bounded O(maxSnapshots) metadata reads and exact linear search (20 entries initial; measured index only if needed). No mandatory compression, copy-on-write, native world retention, filesystem or background jobs. Measure W1/W2/W3 and varying payload/interval/count/byte limits, external handle retention and repeated clear/fault/restore/dispose. History limits logical retained estimate, not hard process cap or denial-of-service isolation. Optional optimization must preserve immutable handle/provenance and independent recoverability.

Основания: TS-SS18/19; ARCH-STATE21; ARCH-TIME20; ARCH-SYS20.

### 6.26.21. File organization and dependencies (ARCH-HIST21)

Alternatives: History imports Core and State imports History; generic storage service for all domains.

**Принято:** history/policy, entries, retention, schedule, queries, branching, diagnostics and index; History consumes opaque snapshot handle/metadata leaf and supplied trusted capture result/charge facts. No direct state restore implementation import, no Physics/ECS or owner mutation. Core invokes scheduled capture and retention, prepares branch transition and commits with state replacement; state coordinator independent of retention. Pure policy/retention operations isolated, no global registry, no empty optional journal/replay scaffolds. Actual combined file/type DAG 6.41. No Client dependency or protocol field.

Основания: ARCH-MD14/18; ARCH-GAME19/20; ARCH-STATE22.

### 6.26.22. Verification and handoff (ARCH-HIST22)

Alternatives: Treat arithmetic as benchmark; retention proof equals native replay.

**Принято:** Verify disabled/initial/cadence/pause, exact lookup/gaps, count and byte eviction, oversized/failure preservation, metadata immutability and handle lifetime, branch prefix vs foreign/manual/evicted reset, failed restore unchanged, fault recovery replacement, pending queue and next-step/multi-step equivalence, optional journal gaps/order and scope. Abstract retention examples and dependency DAG are design checks only. Native checkpoint/mapping/continuation, actual capture cost, JS/WASM peak memory, exact estimate constants/default policy/limits remain open. Stages 8/9/11/13 evidence, 6.27 scoped state, 6.39/41/42 review; network model 7. No source/config/install/tests/Blind changes.

Основания: TS-SS18; ARCH-STATE23; ARCH-PR17/18.

## 4. File layout and dependencies

Projected paths; no source files created.

```text
game/src/history/
├── policy/
│   ├── historyPolicy.types.ts
│   └── validateHistoryPolicy.ts
├── entries/
│   ├── historyEntry.types.ts
│   └── createHistoryEntry.ts
├── retention/
│   ├── historyRetention.types.ts
│   ├── createHistoryBuffer.ts
│   ├── prepareHistoryInsertion.ts
│   ├── commitHistoryInsertion.ts
│   └── clearHistory.ts
├── schedule/
│   ├── shouldCaptureHistory.ts
│   └── recordHistoryCaptureResult.ts
├── queries/
│   ├── historyQuery.types.ts
│   ├── getHistoryInfo.ts
│   └── getHistorySnapshot.ts
├── branching/
│   ├── historyTransition.types.ts
│   ├── prepareHistoryTransition.ts
│   └── commitHistoryTransition.ts
├── diagnostics/
│   ├── historyDiagnostic.types.ts
│   └── resolveHistoryDiagnostics.ts
└── index.ts
```

20 candidate TS paths. Optional journal/replay not mandatory directories or empty files. createHistoryEntry accepts genuine trusted state-produced handle and internal accounting facts via narrow port, not arbitrary metadata. Core controls lifecycle and invokes state capture/restore and History operations; History does not invoke live step or restore. State contracts may supply opaque handle/metadata leaf, not aggregate continuation or payload. Core owns active root and safe publication; History owns retention data only.

```mermaid
flowchart TD
 I[History index] --> R[Retention]
 I --> S[Schedule]
 I --> Q[Queries]
 I --> B[Branching]
 I --> D[Diagnostics]
 I --> P[Policy]
 B --> R
 R --> E[Entries]
 R --> P
 S --> P
 Q --> E
 Q --> D
 B --> E
 E --> L[Snapshot handle / metadata leaf]
 D --> L
```

Abstract DAG. Core→state and Core→history; state does not import history runtime, history does not import Core or restore implementation. No direct owner or Physics/ECS writes. Actual combined file/type closure 6.41.

## 5. Policy, cadence and coverage

Illustrative candidate contracts, not final TS API:
```ts
type tHistoryPolicy =
  | { readonly kind: 'disabled' }
  | {
      readonly kind: 'enabled';
      readonly intervalTicks: number;
      readonly maxSnapshots: number;
      readonly maxRetainedBytes: number;
    };
```

Candidate values per TS-SS18: intervalTicks=30, maxSnapshots=20, maxRetainedBytes=33554432. Explicit policy per instance, validated positive safe integers and supported upper limits. No source-dependent defaults; final default enablement and bounds measured. History retention configuration distinct from simulation compatibility; snapshot factory may use another policy. No runtime setter baseline.

| Boundary | Scheduled retention |
| --- | --- |
| Coherent tick 0 after initial creation | Attempt if enabled |
| Successful P11 tick divisible by interval | Attempt after commit, before subscriber delivery |
| Successful P11 other tick | No |
| Command admission, pause/resume, failed/rejected step | No |
| Manual captureSnapshot | Independent handle, not auto-inserted |
| Successful restore / restored factory | Use supplied handle as anchor if enabled and fits |
| Clear | Empty; next scheduled tick only |
| Fault/dispose | No capture of uncertain/disposed live state |

Absolute tick modulo cadence, not wall time. Restore to tick 95 with interval 30 seeds 95 and next scheduled tick 120; no catch-up. At 60 Hz and 20 evenly spaced entries, span=(20-1)*30/60=9.5 seconds; interval .5 s. Current age of latest checkpoint separate from oldest-to-newest span. Skips or byte eviction can alter coverage; do not promise continuous restorable ticks or exact 10 seconds. Terminal capture only when scheduled; manual safe capture available separately. No history-induced logical tick/revision changes.

## 6. Retention and memory

Entry holds genuine handle, immutable tick/revision, accounted bytes and local administrative facts. Baseline one retained entry per tick; exact handle membership used for branch policy. Read metadata independent, no slot index references. Checked logical charge includes owned semantic DTOs, technical payload byteLength, associations, metadata, pending commands and entry overhead; optional journal included in combined budget. Immutable shared catalog context outside per-entry charge explicitly; shared data conservatively charged per entry where included. Private trusted accounting, no caller metadata as authority. No exact JS/WASM heap guarantee. Actual constants and limits require measurement.

Insertion algorithm:
1. Capture complete independent snapshot at safe boundary.
2. Resolve trusted charge and validate bounds. If individually oversized or invalid, skip without eviction.
3. Prepare candidate entry and bounded eviction plan.
4. While count+1 or retainedBytes+charge exceeds policy, evict oldest planned entry.
5. Commit prepared retention changes and append as one administrative operation; no mutation of live continuation.
6. On failure preserve coherent old retention or safe empty fallback if retention integrity uncertain; report bounded diagnostic.

Example maxSnapshots=3, budget=10 units (illustrative). Entries A=3, B=3, C=3. New D=5 requires evict A and B (C+D=8, count 2). Candidate E=11 cannot fit even alone; skip, keep C/D. Exact byte/count checks, no silent partial snapshot. No automatic pinning by retrieved handle, external refs may keep payload alive after eviction. Count cap and bytes cap are independent.

History diagnostics bounded: disabled/empty/available, last attempt tick/outcome, reason (capture failure, oversized, accounting/retention failure) and bounded/saturating counters as needed. Failed optional postcommit capture does not change completed step result, retire queue twice, suppress events or retry missed capture. If actual live integrity uncertain, existing fault contract. No unbounded log or wall-clock cutoff. Clear drops Game-owned history references and resets administrative diagnostics, not logical state, no immediate recapture. Dispose releases Game-owned history; external immutable handle remains valid if compatible. History not part of snapshot.

## 7. Lookup and branch semantics

| Candidate API | Semantics |
| --- | --- |
| getHistoryInfo() | Bounded independent retained entries, count, charge, actual coverage, last attempt |
| getHistorySnapshot(tick) | Exact retained tick or explicit absence; optional revision guard |
| clearHistory() | Idle full maintenance operation; no simulation change |
| restoreSnapshot(handle) | Existing state-controlled restore, then history transition |
| createGameFromSnapshot(handle) | Independent compatible replacement, fresh history |

Optional explicit at-or-before selector may be added when needed, actual selected coordinate returned; no automatic nearest fallback. Lookup not restore. Exact handle from history is the same immutable value, not mutable copy of native data. Administrative context renewed on history mutation/restore/clear as needed; history metadata not participant scope. Faulted Game can read already independent retained records and clear at idle maintenance boundary, disposed rejects. No reentrant history mutation in callbacks.

```mermaid
flowchart TD
 A[Restore requested with genuine handle] --> B[Validate and prepare state candidate]
 B -->|reject| X[Original state and history unchanged]
 B --> C[Prepare history transition]
 C --> D{Exact handle in current retention?}
 D -->|yes| E[Keep prefix through target]
 D -->|no| F[Clear and seed target if fits]
 E --> G[Guarded state and history publication]
 F --> G
 G --> H[New incarnation; no abandoned future]
```

Single active history. Exact current membership, not tick/revision or hash equality, establishes prefix ancestry. If retained entries 0,30,60,90,120 and restore exact retained 60, keep 0,30,60; drop 90,120. Subsequent 90 belongs to new future. If restore external or evicted handle at tick 60 (even identical metadata), reset active history, seed only supplied handle if enabled/fits; no inferred ancestry. Earlier retained prefix may include ancestor incarnations established by previous successful prefix transitions. No mandatory branch tree. External retained handles from abandoned future remain legitimate compatible checkpoint values, not active history entries; explicit later restore resets history if no longer retained.

Tick and revision: retained scheduled (90,150), manual capture (90,153) after admissions at same tick. Restore manual handle clears/reseeds, not same-tick prefix by coordinate comparison. Restore retained (90,150) restores its own queue and truncates. No queue duplication. History context and runtime incarnation renewed; saved logical tick/revision preserved. Branch transition planned before state swap; if optional retention cannot publish, safe empty fallback and diagnostic, never leave abandoned future exposed or relabel committed restore as rejected. Failed candidate leaves original history intact. Factory starts fresh, no history recursive copy. No history-specific physical restore algorithm.

## 8. Recovery and optional repeated execution

Faulted Game cannot safely capture live state. Retrieve a previously independent retained handle if available and compatible, create replacement Game via existing factory, external owner rebinds and disposes faulted instance. No automatic recovery target, nearest lookup, in-place repair or failed-tick retry. Coherent live restore preserves ready/paused scheduling permission; no external clock handling inside Game. No promise recent checkpoint if disabled/empty/failed/oversized. Mode-authorized gameplay recovery distinct from maintenance capability.

Initial baseline checkpoint-only; no journal, automatic replay or seek runtime required. TS-SS18 allows optional bounded semantic action history, Blind notes need for commands to recalculate. Future journal contract:
- Anchor to exact complete checkpoint; record ordered successful semantic admissions after anchor at their logical boundaries (before/after revisions), owned payload and causal/participant/binding identity, step markers and any other required continuation-changing operation. Pending queue already in anchor not duplicated.
- No raw input device events, transport packets, callbacks or external request IDs. Read-only rejected admissions not needed for continuation.
- Bound record count, payload/work and journal byte subbudget within total retained budget. Coverage explicit contiguous sequence, not inferred from earliest/latest tick. If required operation missing, record lost or allocation failed, mark gap/invalidate claimed coverage; no guessing.
- Evict obsolete prefixes and orphan segments, truncate suffix only on known anchor ancestry, reset on external restore, clear/dispose drops journal. No abandoned future active log.
- Re-execute via existing controlled factory/restore, current-context semantic submissions and explicit step count. Verify expected order, allocators, outcomes, revision progression; stop if gap/mismatch/unsupported mutation. Prefer independent instance for verification. No mandatory high-level replay API, no cross-platform bitwise guarantee. Actual solver and semantic next-step/multi-step tests required.
- Restore itself does not replay public events; repeated ticks may generate new facts in new incarnation. External side effects not automatically deduplicated.

## 9. Verification and handoff

| Planned test | Expected result |
| --- | --- |
| Disabled policy / tick 0 / 30-tick cadence | No disabled capture, correct logical boundaries |
| Pause, admission, rejected/faulted step | No accidental scheduled capture |
| Count-only and byte-only pressure | Oldest eviction, both bounds respected |
| Oversized candidate and capture failure | Old history preserved; step result unchanged |
| Exact lookup and gaps | Explicit absence, no implicit interpolation |
| Retained metadata mutation / handle after eviction | Immutable data, no mutable alias |
| Clear / dispose / external retained handle | No live state change, documented lifetime |
| Exact retained restore | Prefix retained, abandoned suffix gone |
| Same tick different revision / external / evicted handle | Reset and seed, no inferred ancestry |
| Failed restore / cleanup diagnostic | Original history unchanged or committed transition explicit |
| Restore to off-cadence tick | Seed and next absolute schedule |
| Faulted recovery | Independent replacement, no unsafe live capture |
| Pending queue and owner continuation | No re-admission of saved commands |
| Optional journal gap/order/coverage | No false complete replay claim |
| Native next-step / multi-step equivalence | Exact semantic facts, justified physical tolerance, explicit divergence |
| W1/W2/W3, capture/restore/eviction workload | Measured latency and actual JS/WASM peak |
| Scope / dependency closure | No participant full-history leak, no network/Client import |

Planned only. Candidate 30/20/32 MiB not measured. Capture may temporarily exceed retained estimate; actual peak includes active world, candidate world, retained handles, temporary buffers and runtime overhead. No mandatory compression/delta/worker/storage. Actual snapshot completeness and native restore remain critical 6.25 gates. 6.27 participant scope and apply, 6.39 testing, 6.41 combined tree, 6.42 review; stages 8/9/11/13 runtime evidence, network 7.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-HISTR01 | Capture at unsafe boundary or before command retirement | Critical | 11 |
| ARCH-HISTR02 | History failure relabels successful tick or suppresses events | Critical | 11 |
| ARCH-HISTR03 | Retention count or byte arithmetic overflow | Critical | 11 |
| ARCH-HISTR04 | Oversized record evicts valid history or partial snapshot retained | Critical | 11 |
| ARCH-HISTR05 | Mutable alias or retained native World corrupts history | Critical | 11 |
| ARCH-HISTR06 | Incorrect tick/revision lookup silently chooses other state | Critical | 11 |
| ARCH-HISTR07 | Foreign/evicted/same-coordinate handle treated as known ancestor | Critical | 11 |
| ARCH-HISTR08 | Abandoned future remains active after restore | Critical | 11 |
| ARCH-HISTR09 | Failed restore trims original history | Critical | 11 |
| ARCH-HISTR10 | Committed restore with retention failure exposed as rejected | Critical | 11 |
| ARCH-HISTR11 | Pending commands replayed twice or order changed | Critical | 11 |
| ARCH-HISTR12 | Journal gap misrepresented as complete replay coverage | Critical | 11 |
| ARCH-HISTR13 | Automatic recovery retries unsafe faulted instance | Critical | 11 |
| ARCH-HISTR14 | Full history or hidden revision exposed to limited scope | Critical | 6.27/7 |
| ARCH-HISTR15 | Unbounded retention/journal/temporary allocation | Critical | 8/13 |
| ARCH-HISTR16 | Native restore divergence or mapping failure hidden by history | Critical | 8/11 |
| ARCH-HISTR17 | Mode recovery confused with unrestricted maintenance restore | Critical | 11 |
| ARCH-HISTR18 | Capture cadence and cost misses performance targets | High | 13 |
| ARCH-HISTR19 | Logical budget mistaken for actual heap limit | High | 13 |
| ARCH-HISTR20 | External handle retention surprises after eviction | High | 13 |
| ARCH-HISTR21 | Administrative diagnostics grow or become gameplay state | High | 11/12 |
| ARCH-HISTR22 | Optional journal/replay scope expands baseline | High | 6.42 |
| ARCH-HISTR23 | History/State/Core dependency cycle | High | 6.41/12 |
| ARCH-HISTR24 | Candidate parameter arithmetic presented as measured performance | High | 9/13 |

24 records, 17 critical and 7 high, all open; overlaps prior design risks possible.

## 11. Result

22 decisions ARCH-HIST01–22. Independent choices: absolute logical cadence, initial/restore anchor, exact tick lookup, dual-budget oldest eviction, oversized skip preserving old entries, exact-handle prefix retention vs foreign-handle reset, safe empty fallback on optional postrestore history failure, checkpoint-only initial implementation and optional bounded semantic journal contract. Final default enablement/limits, accounting constants, native continuation, actual capture/restore latency and memory not verified. No source/config/dependency/install/tests/Blind changes. Next: 6.27 Participant State & External Projections.
