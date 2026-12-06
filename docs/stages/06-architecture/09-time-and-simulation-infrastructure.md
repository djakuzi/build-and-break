# 6.9 — Time & Simulation Infrastructure

**Проект:** Rivet Paradox.
**Блок:** Engine Architecture, 5/5.
**Дата:** 2026-12-06.
**Статус:** проектные контракты времени и внешнего планирования; rate/limits/substeps — кандидаты. Не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Principles](01-architecture-principles.md), [Dependencies](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Engine Core](05-engine-core.md), [Math](06-mathematics-and-geometry.md), [ECS](07-ecs-architecture.md), [Physics](08-physics-architecture.md), [Simulation Technologies](../05-tech-stack/09-simulation-technologies.md), [Physics GDD](../02-game-design/06-physics-system.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define logical time, fixed dt, completed tick, substep arithmetic, external accumulator and overload policy, lifecycle reset, interpolation boundary, checkpoint time and verification. No Game system implementation, network authority/prediction/reconciliation/rollback, Worker implementation or actual source creation.

## 2. Blind evidence and alternatives

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Fixed timestep, provisional 60 Hz, independent simulation/render/network frequencies; Game lifecycle, headless steps | Same direction, define precise tick and external scheduler ownership |
| [game-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Source-agnostic commands, state by tick, full restore vs available state, bounded history and held actions | Preserve logical time and pending state, separate external clock/generation |
| ARCH-ENG10 | Time pure; accumulator location left open | Place external debt arithmetic in Match runner, no Client→Engine direct import |
| ARCH-PHY10 | Exactly one explicit physics substep; candidate N=1 | Time describes partition; Game controls sequence |
| TS-ST01–20 | Explicit steps, candidate rate, accumulator limits, optional Worker, verification | Preserve parameters as candidates and do not claim measured performance |

Blind docs describe a target architecture, not a running simulation. No ready Time implementation established on reference revision. Alternatives: variable frame-driven simulation; Engine autonomous loop; framework scheduler; explicit fixed-step Game + external runner. **Selected last option.** No new dependencies, no Game/Engine wall clock.

## 3. Core invariants

- completedTick is exact nonnegative safe integer; tick 0 is initialized state.
- fixed dt derived from validated immutable rate per normal simulation epoch.
- only successful coherent Game step advances completedTick; no skipped indices during overload.
- explicit physics substeps partition one tick; no extra logical ticks.
- external elapsed, debt, presentation and browser lifecycle do not enter Game state.
- restore can intentionally replace logical time; runtime generations invalidate old refs/callbacks.
- fixed step is not proof of deterministic cross-platform execution.
- Game does not know consumer type or transport.

## 4. Decisions

| ID | Direction |
| --- | --- |
| ARCH-TIME01 | Time Scope & Independence |
| ARCH-TIME02 | Time Domains |
| ARCH-TIME03 | Fixed-step Configuration |
| ARCH-TIME04 | Completed Tick Semantics |
| ARCH-TIME05 | Tick Durations & Timers |
| ARCH-TIME06 | Explicit Step Contract |
| ARCH-TIME07 | Substeps & Solver Iterations |
| ARCH-TIME08 | Sequential Game Execution |
| ARCH-TIME09 | Accumulator Placement |
| ARCH-TIME10 | Accumulator Algorithm |
| ARCH-TIME11 | Overload & Backpressure |
| ARCH-TIME12 | Frame & Presentation Scheduling |
| ARCH-TIME13 | Interpolation Contract |
| ARCH-TIME14 | Pause, Resume & Reset |
| ARCH-TIME15 | Background & Discontinuity |
| ARCH-TIME16 | Action Timing & Pending Work |
| ARCH-TIME17 | Execution Context & Worker Boundary |
| ARCH-TIME18 | Checkpoint Time & Epoch |
| ARCH-TIME19 | Reproducibility & Numeric Policy |
| ARCH-TIME20 | Diagnostics & Failure |
| ARCH-TIME21 | Time Module Files & Verification |

### 6.9.1. Time Scope & Independence (ARCH-TIME01)

Alternatives: Engine owns entire loop; Game samples wall clock; Time imports ECS/Physics.

**Принято:** Engine Time provides neutral validated tick, fixed-step duration and substep arithmetic only. No imports of other Engine siblings, Game or Client; ES-only, no third-party package. Game owns logical time and system order; external runner owns scheduling and wall-time debt. No automatic loop, scheduler framework or global clock singleton.

Основания: TS-ST01/02/10; ARCH-ENG04/10; Blind engine-flow.

Проверка: 6.10/14/33 boundary checks, 9/12 actual graph..

### 6.9.2. Time Domains (ARCH-TIME02)

Alternatives: One global timestamp; use Date.now as simulation clock; FPS determines game rules.

**Принято:** Separate logical simulation time (completed tick and fixed dt), external monotonic elapsed time, presentation time, and optional calendar metadata. Game receives no wall-clock timestamps to determine advancement. External clock uses monotonic source (performance.now in browser), converts milliseconds to seconds once at boundary; Date.now only external metadata when needed. No direct subtraction across execution-context time origins. Renderer interpolation independent; network timing deferred 7.

Основания: TS-ST02/05/13; ARCH-PR10; ARCH-CO01.

Проверка: 6.30/33, pause/background and clock tests..

### 6.9.3. Fixed-step Configuration (ARCH-TIME03)

Alternatives: Variable dt; integer 16 ms at 60 Hz; arbitrary rate changes.

**Принято:** Initial candidate tickRateHz=60; compare 30/60/120 with same scenarios. Positive safe integer Hz design for initial configuration, validated against supported configuration set determined after feasibility. dtSeconds=1/tickRateHz; derive rather than store competing independently editable dt. Fixed-step configuration immutable during normal lifetime of simulation epoch; change only through explicit compatible reconfiguration/new simulation policy if ever needed, not FPS/preset. No final balancing rate now.

Основания: TS-ST03/04; GD-P03; ARCH-PHY10.

Проверка: 6.10/25, 8/11 rates and compatibility..

### 6.9.4. Completed Tick Semantics (ARCH-TIME04)

Alternatives: Tick index means pending step; increment on call entry; float accumulated seconds.

**Принято:** Use nonnegative safe integer completedTick. Tick 0 denotes coherent initialized state before first simulated step. Next successful step from k computes transition k→k+1; published result/state labeled k+1 only after coherent completion. Preflight next index and reject overflow before mutation. Simulation elapsed seconds derived as completedTick*dtSeconds; not repeated float accumulation or rounded ms. A failed step is not a completed tick; if mutation partially failed, world is faulted and last committed tick label not a guarantee live data remain valid.

Основания: TS-ST04/12/18; ARCH-CO10/13; ARCH-PR10.

Проверка: 6.10/14/25/26 boundary, overflow, fault tests..

### 6.9.5. Tick Durations & Timers (ARCH-TIME05)

Alternatives: Timer per frame; milliseconds decremented each callback; all durations silently round.

**Принято:** Game defines domain timing (cooldowns, periodic effects, command lifetime) with explicit inclusive/exclusive tick semantics. Time offers safe integer tick difference/addition and seconds-to-ticks conversion with explicit rounding policy where needed: ceil for at-least duration in mathematical intent, floor for maximum elapsed full ticks; validate floating boundary behavior and reject nonfinite/overflow. Prefer precomputed configured integer tick counts when domain permits; do not assume all continuous rates are integer timers. Example 0.5 s at 60 Hz=30 ticks. Game owns expiry phase and actual values. No setTimeout in simulation, no universal timer manager.

Основания: TS-ST04/10/11; ARCH-CO04; ARCH-ENG10.

Проверка: 6.13/14/18–23; zero, boundary, noninteger duration tests..

### 6.9.6. Explicit Step Contract (ARCH-TIME06)

Alternatives: Engine runs Game systems; public arbitrary dt; loop automatically catches up.

**Принято:** Game public step candidate takes no wall delta and uses validated fixed-step config; advances at most one complete tick per successful invocation. Standalone test can call directly without accumulator. Game validates readiness/allowed lifecycle, no reentrant or concurrent step; synchronous controlled execution after async creation. Admission/result/error contract at 6.10; Game may reject without advancement, or fault on unexpected partial mutation; external runner does not treat either as success. Multi-step convenience, if later needed, external iteration with explicit partial completion semantics.

Основания: TS-ST01/08/10/14; ARCH-CO09/10/15; ARCH-ENG18.

Проверка: 6.10/14, independent headless tests..

### 6.9.7. Substeps & Solver Iterations (ARCH-TIME07)

Alternatives: Use frame delta as physics dt; double Game tick with substeps; CCD equals global step.

**Принято:** Game tick duration dt, explicit N positive safe integer substeps with candidate N=1; evaluate 2/4. Each physics step receives dt/N seconds; logical tick advances once after complete Game execution. Solver internal iterations and CCD substeps separate settings, not extra Game ticks or time. No implicit nested loops in Physics. Continuous effects integrated over total dt, one-shot impulse applied once by default; actual signal/motor/force recomputation frequency 6.14/18/19. Configure supported N and solver settings consistently; no automatic quality change by FPS.

Основания: TS-ST08/09; GD-P03/04; ARCH-PHY09/10.

Проверка: 6.14/18, 11 force and substep tests..

### 6.9.8. Sequential Game Execution (ARCH-TIME08)

Alternatives: Engine scheduler executes gameplay; implicit observers; automatic parallel jobs.

**Принято:** Time has no system registry or scheduler. Game owns explicit ordered synchronous phases, read/write sets and controlled structure commit. Time values passed as explicit context (tick indices, durations, substep index/count when needed), not mutable clock singleton. Game determines domain frequency and order, not every system necessarily once per tick. No calls to arbitrary external consumer during protected mutation. Exact phase graph 6.14.

Основания: TS-ST10/12; TS-EC02; ARCH-ECS13/15; ARCH-CO15.

Проверка: 6.14 explicit phase plan and failure tests..

### 6.9.9. Accumulator Placement (ARCH-TIME09)

Alternatives: Client imports @engine directly; Game stores wall debt; duplicate time scheduler abstraction.

**Принято:** Resolve ARCH-ENG10 open placement: accumulator belongs to external Match runner because it owns wall-time debt and lifecycle. Proposed apps/client/src/match/runner/{accumulator.ts,runner.types.ts,simulationRunner.ts}, exact layout 6.33. Engine Time exports neutral tick/config arithmetic to Game only; Game public read-only config/time metadata supplies runner dt in seconds. Match does not import @engine or duplicate Game tick advancement; external accumulator pure arithmetic local to runner, not Engine-owned state. Core provides generic clock/frame facilities if actual need, no Game dependency. No new top-level dependency edge. 6.33 may refine paths/ports, not violate headless invariant.

Основания: ARCH-MD06/09; ARCH-ENG10; TS-ST05/06; ARCH-CO01.

Проверка: 6.33 runner design, 6.41 graph audit..

### 6.9.10. Accumulator Algorithm (ARCH-TIME10)

Alternatives: Round dt to milliseconds; decrement debt before unsuccessful step; use fractional step remainder.

**Принято:** External runner receives elapsed sample, validates finite nonnegative, clamps by policy, accumulates admitted seconds. While sufficient debt for one full dt and below per-callback limit, invoke Game step; subtract dt only on confirmed completed step. Keep nonnegative remainder and separately account admitted, discarded, processed and remaining debt; no fractional Game step. Numerical comparison policy: ordinary finite seconds baseline, don't fabricate full step with broad epsilon; explicitly test near-boundary floating error, canonicalize tiny negative roundoff only if proven subtraction artifact, account tolerance; alternative integer/rational elapsed accounting if measured need. Invalid sample resets baseline/reports, no silent negative advance. If rejected/faulted, break loop and handle lifecycle; no busy retry.

Основания: TS-ST04/06/07; ARCH-CO10/11; ARCH-PR10.

Проверка: 6.33/39 synthetic elapsed and failure fixtures..

### 6.9.11. Overload & Backpressure (ARCH-TIME11)

Alternatives: Unbounded catch-up; skip tick IDs; variable dt; drop queued gameplay commands.

**Принято:** Foreground solo candidate at 60 Hz: max 4 successful Game ticks per callback, max admitted elapsed 100 ms, record wall-delta clamp separately. For standalone real-time runner baseline discard only excess whole-step external debt after budget reached, preserve fractional remainder, report slowdown/overload and cumulative discarded wall duration. No skip of logical ticks, no command considered executed without step, no Game time advancement from discarded wall debt. Failure/rejection is not overload; halt and surface status, avoid discarding failed step debt as if successful. Other session contexts must choose explicit compatible backlog policy at 6.33/7; no shared-world pause/authority assumption. Count bound not guarantee frame time; profile budget and optional measured time cap externally, no mid-tick interruption.

Основания: TS-ST07/20; ARCH-PR10/17; ARCH-CO11.

Проверка: 6.33/7/8/11 overload under load; no silent drop..

### 6.9.12. Frame & Presentation Scheduling (ARCH-TIME12)

Alternatives: rAF calls variable-dt Game; renderer invokes systems; every frame means step.

**Принято:** Initial integration one execution context, main thread: external browser frame callback samples elapsed, runs bounded complete steps, then uses available coherent projection for render. Callback can execute zero/multiple steps. rAF belongs browser infrastructure/orchestration, not Engine/Game. Headless runner may call N explicit steps without real-time loop. Render cadence may differ from simulation rate. UI/event processing and projection update policy 6.27/30/33/35. No real-time guarantee from rAF/timers.

Основания: TS-ST05/14; ARCH-PR12; ARCH-MD09.

Проверка: 6.28/30/33 frame tests, 11 performance..

### 6.9.13. Interpolation Contract (ARCH-TIME13)

Alternatives: Alpha>1 extrapolation; blend unrelated entities; interpolated pose feeds Game.

**Принято:** When external remainder r in [0,dt), candidate alpha=r/dt; presentation blends previous/current compatible committed pose, not authoritative data. If debt >=dt after scheduling (policy retains debt), baseline render latest coherent state with interpolation disabled/alpha=1; explicit stale/overload status as appropriate, no extrapolation by default. Need two compatible states; spawn/despawn/teleport/restore/split discontinuity handled by presentation policy 6.30, no mixing across generation or incompatible mapping. Interpolation about one tick behind ideal wall-time in normal case; no claim prediction. Game never receives interpolated state as truth.

Основания: TS-ST13; TS-MA16; ARCH-MATH14; ARCH-PR12.

Проверка: 6.27/30 interpolation and discontinuity tests..

### 6.9.14. Pause, Resume & Reset (ARCH-TIME14)

Alternatives: Local UI menu stops any game; resume catches up paused minutes; reset logical tick with clock.

**Принято:** Separate Game lifecycle/allowed advancement from external runner scheduling state and UI menu. Standalone runner pause stops automatic calls, clears external accumulator/debt under selected reset policy, accounts discarded debt distinctly, invalidates pending frame callbacks; resume samples fresh baseline, first callback establishes time without catch-up. Game state/tick preserved by pause, exact allowed manual step semantics 6.10. External runner rebase on successful restore, replacement, invalid clock or explicit session transition. Local menu does not imply shared-world pause. Game receives no visibility or network flags.

Основания: TS-ST06/17/18; ARCH-CO13/16/17.

Проверка: 6.10/26/33/37 pause/rebase tests..

### 6.9.15. Background & Discontinuity (ARCH-TIME15)

Alternatives: Trust worker as real-time; catch up minutes; always pause shared session on blur.

**Принято:** External environment detects visibility/suspension/large gap and applies explicit context policy. Standalone foreground candidate rebase after known suspension and do not simulate hidden duration automatically; ordinary frame spike clamp as §8. Focus loss/input release separate Core Input concern. No DOM API or wall time in Game. Shared session background/rejoin behavior deferred 6.33/7, never assume host can pause all. Worker timers can throttle too; no guarantee background progression.

Основания: TS-ST17; TS-ST07; ARCH-PR03/13.

Проверка: 6.29/33/37/7, background tests..

### 6.9.16. Action Timing & Pending Work (ARCH-TIME16)

Alternatives: Read keyboard in every Game tick; duplicate edge actions on catch-up; drop actions on zero steps.

**Принято:** Game receives source-agnostic intents with known participant. Distinguish held/continuous control state and discrete command; Game validates admission and applies at defined execution boundary. Zero steps must not imply discrete action applied or forgotten; multiple steps must not replay one-shot action accidentally. External sampling/mapping and Game command queue ownership separate. No timestamp-derived tick assignment from arrival by default; exact command ordering, limits, applicability, result and pending state 6.13/14. No network policies now.

Основания: TS-ST11; ARCH-CO09; Blind game-flow.

Проверка: 6.13/14/29/33 held/discrete and zero/multi tick fixtures..

### 6.9.17. Execution Context & Worker Boundary (ARCH-TIME17)

Alternatives: Parallelize ECS/Physics now; mandatory SharedArrayBuffer; Game imports Worker.

**Принято:** Main-thread single-context baseline. If measurement warrants, optional Dedicated Worker owns entire Game including ECS, solver/history and its local execution; external adapter handles messages and scheduling. No splitting tightly coupled world state, no Worker API in Game/Engine. Use structured clone or explicit transferred owned presentation buffers only when approved, generation/queue/backpressure protocol in 6.33; detached buffer not reused, no transfer of live WASM memory or SDK objects. No mandatory SharedArrayBuffer/Atomics, cross-origin isolation, OffscreenCanvas or new dependency. Worker protocol is not network model.

Основания: TS-ST14–16; ARCH-PR03/17; ARCH-CO08/16.

Проверка: 8/11 measurement, 6.33 optional boundary; no implementation..

### 6.9.18. Checkpoint Time & Epoch (ARCH-TIME18)

Alternatives: Save external wall clock/debt in full Game; ticks globally monotonic after rewind; replay stale callbacks.

**Принято:** Full Game checkpoint includes validated fixed-step config, completed tick, and Game-owned logical timers/pending/RNG state as necessary. Capture only coherent boundary. Restore may move logical tick backward deliberately; no silent ordinary step decrement. External runner generation (nonpersistent runtime invalidation) changes on restore/replacement, rebase wall clock/debt, discard stale pending render/async binding by generation. Game internal world/state invalidation token distinct from persisted tick; exact generation owner and restore contract 6.25/26. External wall timestamp, accumulator and presentation buffers excluded from Game checkpoint. No automatic replay or rollback protocol.

Основания: TS-ST18; TS-SS16–18; ARCH-CO06/16/17; ARCH-PHY23/24.

Проверка: 6.25/26/27/33, next-step restore and stale generation tests..

### 6.9.19. Reproducibility & Numeric Policy (ARCH-TIME19)

Alternatives: Fixed step guarantees exact deterministic solver; clock from float delta; force deterministic package now.

**Принято:** Fixed config, explicit order and recorded inputs support repeatable execution but not guarantee cross-platform bitwise identity. Discrete ticks compare exactly, physical values contextual tolerances per Math/Physics. Do not serialize derived float elapsed as independent authoritative value; no BigInt or fixed-point without need. RNG state and seed contract if used belongs Game, explicit reduction/order where required. Network reproducibility requirements deferred 7; no changed solver variant. Seconds-to-ticks rounding and accumulator tolerances verified with actual JS edge cases.

Основания: TS-ST04/19; TS-MA17; ARCH-MATH19; ARCH-PR17.

Проверка: 6.13/25, 7/11/13 reproducibility..

### 6.9.20. Diagnostics & Failure (ARCH-TIME20)

Alternatives: Measure performance.now in Game; hide backlog; skip mandatory systems to hit FPS.

**Принято:** External runner measures wall delta, admitted/clamped/discarded debt, processed ticks, backlog, rejection/fault, callback and tick elapsed, presentation latency; bounded diagnostics not gameplay state. Physics technical counters only where supported, no profiling clocks inside Engine. Track p50/p95/p99 as planned, W1–W3 real workloads, 30/60/120 and N=1/2/4. 16.67 ms at 60 FPS total frame budget not pure Game allowance; stage 5/8 budgets remain candidates. No changing dt/physics quality or skipping required systems in response to overload. If no feasible budget, explicit technology/design review.

Основания: TS-ST20; TS-RV09; ARCH-ENG16; ARCH-PR17.

Проверка: 6.39/8/11/13 actual measurement..

### 6.9.21. Time Module Files & Verification (ARCH-TIME21)

Alternatives: Universal scheduler folder; time imports math or Physics; test only fake browser timers.

**Принято:** Time groups step/, tick/, substep/ plus explicit index.ts, pure ES-only functions/types. No Time→Math/ECS/Physics, no hidden singleton. Candidate file tree and API §5. Test analytical tick arithmetic, bounds, substep partition and failure; external accumulator reference examples verified mathematically, not actual runner tests. Separate headless tests and runner/browser integration, use chosen Vitest/Playwright later. No source/config/tests created now; 6.41/42 consolidate. Engine block documentary completion only.

Основания: ARCH-ENG03–05/10; ARCH-MD17/18; TS-TD03/05; TS-ST20.

Проверка: 6.39/41/42, 9/11/13..

## 5. Engine Time file structure and API

Projected structure, not source files:
```text
engine/src/time/
├── step/
│   ├── step.types.ts           # fixed-step configuration, dt
│   └── fixedStep.ts            # validate config / derive duration
├── tick/
│   ├── tick.types.ts           # tick index and logical time values
│   └── tick.ts                 # checked tick arithmetic / conversions
├── substep/
│   ├── substep.types.ts        # partition descriptor
│   └── substep.ts              # explicit dt/N arithmetic
└── index.ts                    # explicit public Time exports
```

No clock.ts reading global time, scheduler class, system registry, timer service or accumulator in Engine. Pure arithmetic no initialization/dispose. Public root @engine exports selected types/functions; Game uses them. No imports of root barrels inside implementation.

| Consumer | Direct permitted provider |
| --- | --- |
| time/index.ts | step, tick, substep public contracts |
| step | none (ES only) |
| tick | step contracts |
| substep | step contracts |
| Other Engine modules | none to time under current ARCH-ENG04 |
| Game | @engine public subset |
| Client | Game public metadata, not @engine directly |

```mermaid
flowchart TD
    I["time/index.ts"] --> A[step]
    I --> B[tick]
    I --> C[substep]
    B --> A
    C --> A
```

Projected external files (not created, exact Match tree 6.33):
```text
apps/client/src/match/
└── runner/
    ├── runner.types.ts
    ├── accumulator.ts
    └── simulationRunner.ts
```

Accumulator belongs Match because wall-time debt is external scheduling state. It receives dt from Game public config/read metadata and uses local pure elapsed arithmetic. Core generic clock/frame tools, if needed, defined 6.28; no dependency from Core into Match. No direct Client→Engine dependency added. This resolves provisional placement from 6.5 without changing dependency matrix. No duplicate tick clock in runner. Test paths engine/tests/time/{step,tick,substep}, client runner tests under apps/client/tests/ as appropriate. No empty scaffolds.

### Contract shapes (design candidates)

```ts
type tTick = number; // validated safe integer >= 0

interface iFixedStepConfig {
  readonly tickRateHz: number; // validated positive supported integer
}

interface iLogicalTime {
  readonly completedTick: tTick;
  readonly dtSeconds: number; // derived from fixed config
}

interface iSubstepPartition {
  readonly count: number; // positive validated integer
  readonly dtSeconds: number; // derived from fixed step / count
}
```

tTick alias is not proof of validity; optional nominal typing only if justified. Config authoritative rate; duration fields derived, not independently mutable. Actual API names and error types refined with Game consumer and tests. Candidate operations:
| Operation | Meaning |
| --- | --- |
| createFixedStepConfig | Validate supported rate, independent config |
| getFixedStepSeconds | 1 / rate, finite positive |
| isValidTick | Nonnegative safe integer |
| nextTick | Checked k+1, no mutation |
| addTicks / subtractTicks | Explicit safe nonnegative arithmetic and underflow failure |
| tickToSeconds | Derived k*dt; approximate numeric value, not authoritative counter |
| secondsToTicks | Explicit rounding and range policy, no implicit fractional tick |
| createSubstepPartition | Validate N and derive dt/N |
| getSubstepIndex | Only if useful; index semantics 0..N-1, not Game tick |

No mandatory API for unused functions. Actual supported rate and substep bounds selected after verification. For tick arithmetic and dt validate preconditions before irreversible simulation work. Time has no Game-specific timer state or scheduler. Error contracts local, expected invalid input explicit; no generic global Result framework.

## 6. Time domains and Game step

| Domain | Owner | Representation | Stored in full Game checkpoint? |
| --- | --- | --- | --- |
| Logical simulation time | Game | completedTick + fixed config | Yes |
| Rule timers and pending execution | Game domains | tick deadlines or explicit domain time state | As needed for continuation |
| Physical substep | Game chooses, Physics executes | count, index, dt/N seconds | Config and necessary state; capture at coherent boundary |
| Elapsed wall time | External runner | monotonic sample differences, seconds | No |
| Wall-time debt | External runner | admitted/remaining/discarded duration | No |
| Presentation time | Presentation | compatible previous/current projections and alpha | No |
| Calendar timestamps | External metadata owner | wall date/time when needed | No gameplay advancement |

Tick 0 is initialized committed state. Step starting at k uses explicit next=k+1 (prevalidated safe integer), consumes admitted actions according to future Game phase contract, executes required systems/physics, validates coherence and commits k+1. Failure before mutation may reject with k unchanged; unexpected partial mutation may fault and invalidate live reads, not promise old world unchanged. Result is not successfully completed until tick commit. Event delivery fault after commit is separate and must not cause runner to repeat or fail to account a committed step (ARCH-CO15). Exact Game step outcome distinguishes completed, rejected and faulted; if outcome unknown, stop scheduling and resolve status, do not blindly retry. One consumer coordinates step calls, no reentrancy or concurrent stepping.

For candidate 60 Hz:
- dt = 1/60 s = 16.666... ms.
- completedTick=0 → 0 s; completedTick=1 → 1/60 s; completedTick=60 → 1 s.
- completedTick=600 → 10 s; completedTick=216000 → 3600 s.
- maximum safe integer preflight; no BigInt until needed.
- no repeated addition of 0.016 or rounding dt to 16 ms.
- expiry example: timer starts at committed tick k, at-least duration 30 ticks has deadline k+30, domain decides which phase checks equality. Do not claim final cooldown rules.
- seconds-to-ticks uses explicit rounding with numerical boundary tests, not broad epsilon to shorten duration. Prefer configured integer counts when exact domain policy permits.

### Physics partition

| Rate candidate | Game dt ms | N=1 ms | N=2 ms | N=4 ms |
| --- | ---: | ---: | ---: | ---: |
| 30 Hz | 33.333333 | 33.333333 | 16.666667 | 8.333333 |
| 60 Hz | 16.666667 | 16.666667 | 8.333333 | 4.166667 |
| 120 Hz | 8.333333 | 8.333333 | 4.166667 | 2.083333 |

Rounded display only; implementation uses full numeric duration. N substeps make one Game tick (within float arithmetic tolerance); N=1 candidate, not measured selection. Solver iterations and CCD subdivisions are internal numerical mechanisms, not independent logical steps. Game owns effects/commands/order; no double application of one-shot impulse per substep. Complete tick only after required operations and structural commit. Detailed Game schedule 6.14.

## 7. External runner and presentation

```mermaid
flowchart TD
    C["External monotonic clock / frame callback"] --> R["Match runner: debt + limits"]
    R --> G["Game.step (fixed dt, explicit)"]
    G --> P["Engine Physics: explicit substeps"]
    G --> E["Engine ECS / Math / Time"]
    G -. coherent result / projection .-> R
    R --> V["Presentation: compatible pose interpolation"]
```

Arrows denote call/data flow, not new imports. Browser scheduling external; Game does not know rAF. Initial single execution context, no actual Worker design imposed. Standalone test runner calls explicit steps directly; no wall clock needed. Runtime configuration metadata is read-only and available through Game public API; exact interface 6.10. Match runner obtains coherent completion outcome before updating debt. Never infer completion from absence of exception or frame count.

## 8. Accumulator and overload policy

External state: last monotonic sample, accumulatorSeconds, scheduling generation, running/paused/fault status, counters for admitted, clamped, discarded, completed ticks and debt. State per runner instance, not singleton. Candidate policy for foreground standalone real-time at 60 Hz:
- max elapsed admitted per callback: 0.100 s.
- max completed ticks per callback: 4.
- normal remainder preserved.
- if cap reached and whole-step debt remains, standalone policy discards only whole-step external debt, keeps fractional remainder; account discarded duration and report overload. Shared-context policy deferred 6.33/7.
- no Game skipped tick, no variable dt, no automatic action execution or deletion.
- known suspension/restore/rebase separate from ordinary frame gap.

Illustrative pseudocode, not production implementation:
```text
onSample(elapsedSeconds):
    verify finite, nonnegative sample and active generation
    admitted = min(elapsedSeconds, maxElapsed)
    record clamped duration = elapsedSeconds - admitted
    debt += admitted

    completed = 0
    while debt >= dt and completed < maxSteps:
        outcome = Game.step()
        if outcome is confirmed completed:
            debt -= dt
            completed += 1
        else:
            stop scheduling or enter explicit rejection/fault handling
            return without claiming uncompleted step
    if debt >= dt and completed == maxSteps:
        apply selected external backlog policy
        record overload and discarded external duration if any
    publish scheduling diagnostics
    present available coherent state
```

No repeat of completed tick on subscriber error; distinguish delivery fault. Validate numeric inputs, nonnegative debt, supported limits; use ordinary JS seconds baseline, no broad epsilon allowing early step. A tiny representational residue is tolerated/accounted only under explicit tested numerical policy, not arbitrary time creation. Large gaps use clamp/reset rather than unbounded debt. In retained-debt alternative bound and expose backlog, never block indefinitely or silently grow. Time cap may be added outside Game after measurement, between complete steps, not mid-step interruption. Exact runner implementation 6.33/9/11.

### Analytical examples (ideal arithmetic, not runtime results)

Candidate dt=1/60 s, cap 4, max elapsed 100 ms, standalone whole-step discard:
| Initial debt ms | New elapsed ms | Admitted ms | Completed | Clamped ms | Discarded debt ms | Remainder ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 8 | 8 | 0 | 0 | 0 | 8 |
| 8 | 12 | 12 | 1 | 0 | 0 | 3.333333 |
| 0 | 40 | 40 | 2 | 0 | 0 | 6.666667 |
| 0 | 80 | 80 | 4 | 0 | 0 | 13.333333 |
| 0 | 100 | 100 | 4 | 0 | 33.333333 | 0 |
| 0 | 250 | 100 | 4 | 150 | 33.333333 | 0 |

Ideal identity: initial debt + wall elapsed = completed*dt + remainder + clamped + discarded. For invalid sample/paused/rebase account separately, not pretend admitted elapsed. At exact multiples of dt, floating boundary may produce tiny residue or near-full-step debt; verify actual algorithm and policy, do not present ideal table as JS runtime test. Four completed ticks advance Game 66.666... ms irrespective of 250 ms wall gap. Dropping debt is deliberate slowdown of local wall-time correspondence, not changing logical rules. 100 ms cap and 4 steps are candidate values from TS-ST07, not final measured budgets.

## 9. Lifecycle, background and interpolation

| Transition | External runner | Game |
| --- | --- | --- |
| Start | Fresh monotonic baseline, zero debt, generation active | Already ready via public lifecycle |
| Regular callback | Accumulate and run complete steps | Advance fixed dt only on successful step |
| Pause standalone | Stop automatic callbacks, invalidate old callback, clear/account debt | Preserve state/tick; lifecycle semantics 6.10 |
| Resume | Fresh baseline; first sample no catch-up | Continues from existing tick |
| Known suspension | Context-specific rebase; standalone no hidden-duration catch-up | No DOM awareness |
| Successful full restore | Rebase, generation invalidates stale work | Replace time/config/state according to compatibility |
| Failed restore | Do not claim new generation committed; resume only if old state valid | Explicit result or fault |
| Fault | Stop stepping; report and explicit recovery decision | No unsafe advancement |
| Dispose | Stop/cancel producers, release bindings | Lifetime owner disposes Game if responsible |

Local menu not equivalent to pause of shared simulation. Shared-world scheduling rules 6.33/7; no network role in Game. Core Input handles physical release/focus separately. Async completion must validate generation; canceled callback may still fire and must not advance replaced Game. Logical tick rewind via restore allowed, no ordinary step rewind. Tick alone not sufficient to identify runtime generation.

Presentation alpha = debt/dt only when remainder < dt and two compatible coherent states. Blend previous→current pose; about one tick behind ideal wall-time in regular steady case. If debt retained >= dt, render latest coherent state (alpha=1 or interpolation disabled), report overload; never alpha>1. If no valid pair or discontinuity (spawn/despawn, teleport, restore, split), use explicit reset policy 6.30. Interpolated pose not gameplay state. No network extrapolation decision.

## 10. Verification and handoff

| Future scenario | Expected invariant |
| --- | --- |
| Initialize and one successful step | completedTick 0→1, elapsed derived |
| Step near maximum safe tick | Reject overflow before mutation |
| Failed admission or partial step | No false completion; explicit rejected/faulted |
| Delivery exception after commit | Account completed tick once, no replay |
| Different frame sequences | Equivalent admitted time and no overload yield equivalent count subject to defined numerical boundary |
| Zero/multiple steps per callback | Discrete action not lost/repeated; held state handled per Game |
| Substeps 1/2/4 | Same total logical duration, no duplicate impulse |
| Clamp and overload | Account external discarded debt; contiguous completed indices |
| Negative/NaN/Infinity elapsed | Reject/rebase, no invalid advancement |
| Pause/resume/background | Fresh baseline, no accidental hidden catch-up |
| Restore earlier tick | Valid logical replacement, stale callback/generation invalid |
| Two independent runners | No shared mutable clock/debt |
| Interpolation | Alpha bounded, no invalid cross-generation blend |
| Main/optional Worker | Game unchanged, explicit ownership/backpressure if Worker approved |
| Real workloads 30/60/120 Hz | Measure physics, systems, topology, input latency, queue and memory |
| Static/type boundaries | No Engine sibling imports from Time, no platform APIs in Game/Engine |

Tests planned, not executed. Analytical table and abstract graph are design checks only. No benchmarks. 6.10 owns Game public lifecycle/time metadata, 6.13 commands, 6.14 system phases, 6.25/26 checkpoint/recovery, 6.27 projections, 6.28 generic browser clock facilities, 6.29 input, 6.30 presentation, 6.33 Match runner/session, 6.37 lifecycle, 6.39 test plan. 7 chooses network-specific requirements. 8 prioritizes risk, 9 foundation and compatibility, 11/13 actual verification.

## 11. Risk register

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-TIMER01 | Wall-time or platform clock enters Game rules | Critical | TS-ST01/02, ARCH-PRR01 | 6.10/12 |
| ARCH-TIMER02 | Off-by-one completed tick or partial step reported complete | Critical | TS-ST04/12, ARCH-COR04 | 6.14/11 |
| ARCH-TIMER03 | Invalid/overflow tick or numeric duration | High | TS-ST04, ARCH-MATHR05 | 9/11 |
| ARCH-TIMER04 | Variable dt, implicit step or duplicate substep impulse | Critical | TS-ST08/09, ARCH-PHYR11 | 6.14/11 |
| ARCH-TIMER05 | Overload skips logical tick or loses required command | Critical | TS-ST07/11 | 6.13/33/11 |
| ARCH-TIMER06 | Spiral of death or unbounded external backlog | High | TS-ST07/20 | 6.33/8/11 |
| ARCH-TIMER07 | Floating accumulator/rounding inconsistent at boundary | High | TS-ST04/06 | 6.39/11 |
| ARCH-TIMER08 | Zero/multiple ticks duplicate or lose discrete intent | Critical | TS-ST11 | 6.13/29/33 |
| ARCH-TIMER09 | Resume/restore stale callback advances wrong instance | Critical | ARCH-COR09, TS-ST17/18 | 6.26/33/37 |
| ARCH-TIMER10 | Logical checkpoint missing time/config/pending state | Critical | ARCH-COR05, TS-ST18 | 6.25/26/11 |
| ARCH-TIMER11 | Event-delivery fault repeats committed tick | Critical | ARCH-COR06, ARCH-CO15 | 6.13/14/33 |
| ARCH-TIMER12 | Interpolation crosses incompatible states or modifies Game | High | TS-ST13, ARCH-MATHR14 | 6.30/11 |
| ARCH-TIMER13 | Assumed background real-time or shared menu pause | High | TS-ST17 | 6.33/7 |
| ARCH-TIMER14 | Worker buffer ownership or premature parallelism | High | TS-ST14–16 | 6.33/8/11 |
| ARCH-TIMER15 | Candidate tick/substep budget fails actual workloads | Critical | TS-ST20, TS-PER12 | 8/11/13 |
| ARCH-TIMER16 | Fixed step mistaken for cross-platform determinism | High | TS-ST19 | 7/13 |
| ARCH-TIMER17 | Accumulator location violates Client/Engine boundary | High | ARCH-ENG10, ARCH-MD06 | 6.33/41/12 |
| ARCH-TIMER18 | Time subsystem expands into unused scheduler framework | High | ARCH-ENG02, ARCH-PRR02 | 6.41 |

18 new records, 9 critical and 9 high, all open. Risks may overlap previous records; not verified bugs.

## 12. Engine Architecture block completion

| Substage | Document | Decisions | Status |
| --- | --- | ---: | --- |
| 6.5 | [Engine Core](05-engine-core.md) | 18 | Designed |
| 6.6 | [Mathematics & Geometry](06-mathematics-and-geometry.md) | 20 | Designed |
| 6.7 | [ECS Architecture](07-ecs-architecture.md) | 22 | Designed |
| 6.8 | [Physics Architecture](08-physics-architecture.md) | 26 | Designed |
| 6.9 | [Time & Simulation Infrastructure](09-time-and-simulation-infrastructure.md) | 21 | Designed |

Engine block 5/5, 107 decisions total. Scope, four technical modules, Math conventions, ECS ownership, Physics lifecycle, and logical time all designed. Overall Engine import graph remains root→math/ecs/physics/time, physics→math only. No new Client→Engine import. All actual package/runtime and performance gates remain open. Internal file graphs and final API signatures still require implementation verification; 6.41/42 consolidate paths and traceability. Independently selected tick 0/commit semantics, integer-rate configuration, external Match accumulator placement, standalone debt discard and rebase baseline. Candidate rate/limits/substeps preserved from stage 5, not independently measured. No source, config, install, build, runtime test or Blind change. Next: 6.10 Game Core & Public API.
