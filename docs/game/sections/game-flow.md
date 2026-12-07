# Game flow, public capabilities and execution

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Game Core / Systems (ARCH-GAME01–24, ARCH-SYS01–24).

## Semantic ownership and public boundary

Game owns source-independent rules, participants, domain state, logical time, command admission and execution, committed outcomes, projections and recovery. No Host/Player/Client/network role, transport, room, DOM, Node API, device, renderer, UI, persistence, wall-clock or Worker dependency (including types/closure). Engine is a technical dependency through exact @engine public entry only; Match owns session/external scheduler, no authority to alter semantic rules. Solo direct Full Game without transport; Stage7 shared orchestration outside Game.

Projected @game = game/src/index.ts explicit named types/values, factory, narrow capability/read contracts and approved pure definition helpers. No raw SDK/technical refs, wildcard internals, self-barrel imports, singleton, import-time initialization or global service locator. Core composes owner-local modules, supplies narrow contracts; domain logic never imports core/coordinator/root. World, definitions, participants, commands, events, systems and state/history have separate responsibilities. Cross-owner dependency rules in [project matrix](../../project/architecture/sections/module-boundaries.md).

## Instance lifecycle and data scope

Async createGame candidate: validate catalog/world/mode/roster/time/substep/history/config and initial seed if needed; prepare required runtime, acquire independent ECS/Physics, register stores, initialize scenario/mappings, validate, publish coherent tick0. Partial failure cleans acquired resources. Ready/paused/faulted/disposed after factory success; initializing factory-local. Ready permits explicit synchronous step(), no elapsed delta or auto-loop. Pause policy distinct from mode phase/Match lifecycle; fault stops unsafe use; dispose repeat-safe with explicit cleanup failures.

Full has complete continuation and full maintenance; Limited has participant-available facts, read/apply baseline, no executable submit/step until demonstrated closure. Candidate API names and exact return discriminants require actual leaf approval. See [participant state](participant-state.md) and [trusted checkpoint/history](state-and-history.md). No generic setter. Queries return independent/owned read facts; admission != execution; publication follows coherent state. Full checkpoint != participant replacement != Blueprint.

## Canonical logical transition (ARCH-SYS01–24; 6.42)

From completed tick k, one successful step advances to k+1; fixed dt from validated configuration. Coordinator passes narrow owner operations and explicit context. Named synchronous functions, per-instance state only, no arbitrary system registry or hidden event-driven execution.

| Phase | Responsibility / outcome |
| --- | --- |
| P0 | Lifecycle, next tick, scope/resource/batch preflight; seal admitted FIFO; failure consumes nothing |
| P1 | Due boundary mode/timer/eligibility and authorized spawn |
| P2 | FIFO per-command contextual validation and coherent owner operation; refresh required queries before dependent command |
| P3 | Refresh derived topology, mappings/eligibility, sample held control and sensors |
| P4 | Resolve direct/prior-latched control, plan bounded demand/effects |
| P5 | Energy allocation/reservation; immutable scoped grant |
| P5b | Powered logic/sensors stage next outputs/memory; current actuator plan only from budgeted demand |
| P6 | N explicit physics substeps dt/N, aggregate forces once, one-shot impulses once, copy observations |
| P7 | Settle energy/thermal; evaluate damage/combat/structural loads, prepare bounded consequences |
| P8 | Apply final topology/destruction/control revocation and mandatory integrity cleanup |
| P9 | Evaluate post-consequence mode result and authorized final transitions, final freshness |
| P10 | Validate coherence, finite state, prepare required outcome/event data and continuation |
| P11 | Advance tick once, retire sealed FIFO, optional history, guarded scoped publication |

Structural mutation only safe windows P1/P2/P8 and explicit P9 operation, not P6 baseline. Separate physical/energy/signal graphs and versioned freshness. P3 samples held once per tick; downstream consumes previous latched signal; P5b next output cannot create same-tick unbudgeted demand. P6 has single effect aggregator, no arbitrary callback inside native solver. P7 unsupported work/fault not hidden by clipping. Owner field-write matrix retained in 6.14, not arbitrary system access. Use explicit semantic ties/priority/order, owned RNG state if needed; no native iteration order assumptions.

Expected rejection before mutation leaves coherent facts unchanged; after protected mutation unexpected integrity loss faults, no universal rollback or fabricated successful outcomes. P10 required results prepared before P11; postcommit diagnostic/delivery/optional-history failure cannot relabel a completed tick. Scope failures never fall back to unfiltered data. Reentrant callback cannot mutate during protected phases.

## Verification

Actual Game runtime absent; source tree currently game compiler contexts only. F09/Q01 real independent instances, HF01–12/Q10 integrated actual headless seam, and later owner gates remain open. No cross-platform bitwise guarantee; actual test and risk disposition in [verification](verification.md).

## Source trace

- [6.10 ARCH-GAME01–24](../../stages/06-architecture/10-game-core-and-public-api.md)
- [6.14 ARCH-SYS01–24](../../stages/06-architecture/14-game-systems-and-execution.md)
- [6.42 explicit refinements](../../stages/06-architecture/42-architecture-review.md)
- [7.52 network boundary and explicit refinements](../../stages/07-networking/52-networking-architecture-review.md)
- [8.16 HF/Q10](../../stages/08-roadmap/16-game-foundation-and-headless-slice.md)
- [Engine owner boundary](../../engine/sections/engine-flow.md)
- [M00 scope](../../project/foundation/11-foundation-verification.md)
