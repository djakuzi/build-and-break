# DC04.3 — Bounded FIFO, resource charging and checked allocation

**Status:** exact owner-local design candidate / NOT_RUN; full live DC04 remains BLOCKED. Stage11 IT04/M02/Q05, WP-DOMAIN-RESULT-EVENT, L04/L07/L10, DC-A03/05/06/07; supports later DC-A14/15 without claiming safety. Baseline 92cb0391d2b635ac28f66e519e9a3cc3c01d7d83, design head 4e4040d6e17958c4e151757f18edc8d9a158619b, branch stage11/dc04-result-event-work; remote-only, single writer, sole write this document. [Entry](dc04-implementation-plan.md), [Admission](dc04-command-admission-contract.md), [DC03 review](dc03-final-scoped-review.md), [ARCH-PCE10–12/16/20/22–23](../../../stages/06-architecture/13-participants-commands-and-events.md), [Commands](../../../game/sections/participants-and-commands.md), [Game flow](../../../game/sections/game-flow.md), [History](../../../game/sections/state-and-history.md), [NET-CMD17–19](../../../stages/07-networking/27-command-routing-and-admission.md), [NET-INP14–15](../../../stages/07-networking/29-command-results-and-input-recovery.md). Actual seven normalized command types, bounded definition ID validator (ASCII max96), held variants and roster capability read. No production lease or public cap approval.

## 1. Exact private pending root

Proposed immutable private root {completedTick,continuationRevision,lastCommandId,participants,pending}; participants is frozen dense array in exact roster order with {participantId,lastCorrelationId}, roster size1–2. Fresh values completedTick=0, continuationRevision=0, lastCommandId=0, each lastCorrelationId=0, pending=[]; only positive safe IDs are allocated. Pending entries exact {commandId,correlationId,earliestEligibleTick,command,charge}; charge exact {retentionBytes,workUnits}, derived exclusively from normalized command kind. All records and arrays frozen, no mutable reference to input. No context token, source metadata, timestamp, raw owner handle or public seed. Root belongs to one private coordinator incarnation; lifecycle/seal/fault state and transitions detailed in DC04.4. No exported checkpoint or generic root setter. Internal fixture inspection is trusted and not participant-facing.

Single FIFO across roster actors, append only on accepted admission. All entries have earliestEligibleTick=completedTick+1; no deferred backlog, per-actor reorder, overwrite, dedup/coalescing, dequeue during admission or priority for release. Existing pending references may be structurally shared across immutable roots. Derive counts/charges from at most seven retained entries on demand; no second mutable accounting ledger. Bound pending array before scanning; validate exact owner invariants before use: membership, positive safe IDs, strict increasing global IDs, strictly increasing per-actor correlation IDs, no duplicate, counter bounds, matching eligible tick and charges, normalized closed immutable value. Pending IDs are suffixes of successful admissions since last commit (global and each actor); final pending ID/correlation for an actor matches its last allocated counter; no pending does not imply counters zero. Validate all-class limits, not normal limits for a batch containing releases. Trusted corrupt root/charge/unknown kind is integrity fault; never truncate, silently recalculate invalid retained charge or expose diagnostic. Internal fixtures near exhaustion require same checks, no production seed/restore.

## 2. Conservative internal budgets

Fixed qualification policy for roster1 or2; not release defaults, not measured native costs, heap sizes or wire limits. All three dimensions checked conjunctively for prospective batch and prospective actor. Values chosen small enough to enumerate saturation and independent dimension conflicts while keeping one neutral reserve per actor for an initially all-normal admissible batch.

| Limit | Per actor normal / all | Global roster1 normal / all | Global roster2 normal / all |
| --- | ---: | ---: | ---: |
| Count | 3 / 4 | 3 / 4 | 5 / 7 |
| Charged retention bytes | 2048 / 2560 | 2048 / 2560 | 3840 / 4864 |
| Work units | 8 / 9 | 8 / 9 | 14 / 16 |

Normal = only admission threshold, not separate normal queue. Compute usage over ALL existing entries (including prior neutralization) plus candidate. Normal candidates must fit all six normal thresholds; neutralizeHeld candidates must fit all six all-class thresholds. Reserve not per-entry entitlement, no extra credit for repeated release, no implicit per-actor transfer. Once neutral entries consume space, subsequent normal admission can deny even if the number of ordinary commands alone is low. Only exact neutralizeHeld qualifies; zero locomotion, coast, zero-throttle or brake setHeldLevel remains normal. No separate reserve queue or changed execution order. With initially all-normal admissible batch, global differences allow one neutral entry per member and actor differences allow one for that actor, if current semantic permission, identity, tick and revision checks succeed. Subsequent admissions can exhaust reserve; no unconditional release admission or next-tick safety proof.

| Normalized kind | Retention charge bytes | Work units |
| --- | ---: | ---: |
| create | 1024 | 3 |
| reconfigure | 768 | 2 |
| connect | 1024 | 5 |
| disconnect | 512 | 2 |
| remove | 512 | 2 |
| setHeldLevel (all variants) | 768 | 1 |
| neutralizeHeld | 512 | 1 |

Retention charge is a conservative fixed accounting allocation, not measured JavaScript memory or transport frame bytes. Before accepting a trusted normalized value, check its compact JSON representation is ASCII and length <= retentionBytes-128, reserving 128 logical bytes for private entry metadata; exact closed copied plain-data leaves only, no raw input serialization, custom toJSON or user-controlled serialization hook, no stringify of arbitrary object graph. Use intrinsic JSON.stringify on owned validated plain values in trusted untampered runtime; strings restricted to actual enum/ASCII ID, finite numeric values, no recursion beyond closed shape. If this proof check fails, treat as internal integrity/candidate contract failure before retention, not silent truncation or admission undercharge. Actual metadata heap usage and wire caps are NOT proven by the 128-byte allowance; compare actual compact command length and charge in independent qualification. No platform byte encoder dependency. Work units bound weighted logical fixture operations only; do not infer native execution latency, topology expansion or actual safe tick feasibility. Actual owner budgets and wire cap including header/ledger remain DC07 and actual owner integration requirements.

## 3. Exact capacity/overflow order

After DC04.2 context/shape/actor/selected owner precheck, derive charge and check normalized value contract. Then check exhaustion in order: next tick (completedTick < MAX), continuationRevision <= MAX-2, lastCommandId < MAX, current actor lastCorrelationId < MAX; any failure yields exact scoped {kind:'rejected',reason:'exhausted'}. MAX=9007199254740991. Do not increment a rejected counter or compute an unsafe successor. Successful admission increments lastCommandId and current actor local counter once, continuationRevision once, leaves completedTick unchanged. Positive ID MAX can be last allocated ID, not reused; continuationRevision reserves one increment for the next commit, so accepted admission never produces revision MAX. At revision MAX-1 no admission; a valid next commit may advance to MAX; later tick commit must reject preflight without mutation. At tick MAX no admission or next step. Actual P0/commit checks and lifecycle reason taxonomy frozen DC04.4; no implicit empty step to free capacity.

After exhaustion check, evaluate prospective count global then actor, retention charge global then actor, work global then actor, using selected normal/all threshold table; any failure yields exact {kind:'rejected',reason:'capacity'}. Compare via limit-used before adding, even though valid current fixture totals are small. No per-dimension reason, queue depth, blocking actor ID or allocator identity returned. Owner predicate denial precedes budget denial, exhaustion precedes capacity; no observable mutation on any expected rejection. Prepare entire new frozen entry, root, counters and receipt, then publish the pending root in one assignment; no external callback inside publish. Repeating identical input is another attempt and allocates new identities if accepted. Successful commit later retires exactly sealed FIFO, frees all charges, preserves allocator values; faults/replacement may not silently replay, cancel or synthesize outcomes. Detailed seal/commit/fault and continuation contract DC04.4.

## 4. Independent oracle seeds

All sequences below assume actual valid normalized leaves, coherent literal owner facts, fresh tick0/revision0/counters0, roster as specified; capacities evaluated at admission, no execution implied. Each rejection compares complete unchanged private root, previous entry object identities and exact scoped result. Use literal charge expectations and expected order independent of implementation tables, not code under test as oracle.

| Fixture sequence | Expected boundary |
| --- | --- |
| roster1: remove, remove, remove, remove | first3 accepted (count3/bytes1536/work6), fourth capacity by normal count; neutral then accepted as fourth entry, further neutral capacity |
| roster1: create, create, setHeldLevel | first2 accepted (bytes2048/work6/count2), third capacity by retention, neutral fits (bytes2560/work7/count3) |
| roster1: connect, connect | first accepted (work5), second capacity by work10>8, count2/bytes2048 fit; no extra ID |
| roster2: actor1 create twice, actor2 create twice | first3 accepted; fourth capacity by global bytes4096>3840, local bytes2048 and work fit |
| roster2: actor1 create, actor2 reconfigure then connect, actor1 connect | prior batch accepted (global bytes2816/work10); final candidate capacity by global work15>14, global bytes3840 and actor bytes2048/work8 fit, count fits |
| roster2: alternating remove A,B,A,B,A then B remove | first5 accepted (global count5/bytes2560/work10), sixth capacity by global normal count, both neutralizations accepted in exact A then B order to count7 |
| roster1: neutral, remove, remove, remove | first3 accepted, last normal denied by total occupancy normal count, despite only two ordinary entries |
| max boundaries | exhausted for tick MAX, revision MAX-1, global MAX or actor MAX independently; MAX-1 global/local may allocate MAX once; next attempt denied; revision MAX-2 admission to MAX-1 reserves final commit |
| mixed denial | stale token plus full queue -> notPermitted before input reflection; valid normalized command with exhausted allocator and full queue -> exhausted; no consumed IDs |
| repeated/copy | equal commands accepted as distinct pending IDs and local correlations; mutable original input changed afterward cannot alter frozen retained state; after committed retirement capacity resets but IDs continue |

Independent arithmetic check of the global-work fixture above confirms the other five thresholds fit. Also exercise overlapping limits and their declared precedence; all capacity denials have the same external reason. No runtime test evidence in this document.

The chosen small budgets and static charges are candidate fixture choices, not owner-approved production defaults or real-time measurements. DC04.6 must freeze exact named oracle, including arithmetic consistency and all independent and overlapping limit cases. DC-A03/05/06/07 live admission, actual execution/recovery and serialization remain open. No actual neutral release, queue integration, public API, protocol enable, C2/C3 approval or Q05/Q06/PH04/Q02/Q03/M02 closure. Next DC04.4 seal/revalidation and commit/fault lifecycle.
