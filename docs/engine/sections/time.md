# Time and fixed-step infrastructure

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. F09 bounded Time arithmetic is implemented and qualified; PH03 qualifies a Game-owned public-only 60Hz fixture over explicit native substeps; broader timing, production physics orchestration and Match scheduling remain candidates.

**Owner:** Engine Time for neutral arithmetic; Game for logical time/phase; external Match Runner for elapsed scheduling (ARCH-TIME01–21).

## Actual bounded F09 Time entry

The exact @engine public entry exposes createFixedStep(tickRateHz) and getNextTick(completedTick). createFixedStep accepts only 30, 60 or 120 Hz and returns a frozen rate/duration record or undefined. getNextTick accepts nonnegative safe integers below Number.MAX_SAFE_INTEGER and returns the successor or undefined. These pure functions neither schedule nor step a world. [F09 evidence](../../project/workflow/sections/f09-headless-evidence.md) records bounded Time and headless fixture tests; production Game/Physics substep composition and external Match timing remain unqualified.

## Time domains and partition (ARCH-TIME01–08,19)

ES-only pure step/tick/substep values/functions. No sibling imports, third-party library, wall clock, timer, rAF, scheduler, system registry or hidden singleton. Distinguish completed logical tick, external monotonic elapsed, presentation time and optional external calendar metadata. Never subtract clocks across unrelated contexts.

Candidate positive safe integer tickRateHz=60, compare 30/60/120; dtSeconds=1/tickRateHz, immutable per normal epoch. Tick 0 coherent initialized state. Preflight safe integer next index, step k→k+1 publishes completedTick=k+1 only after complete coherent execution; rejection/fault not completed tick. Logical elapsed=k·dt, no repeated float accumulation or rounded ms authority. Tick addition/difference and duration conversions with explicit floor/ceil, finite/overflow and boundary tests; Game defines inclusive/exclusive timing.

Game public step candidate takes no wall delta; synchronous and at most one complete tick, no concurrent/reentrant call. Game defines ordered phases and write ownership. Explicit physics N positive safe integer substeps, dt/N seconds, candidate N=1 compare 2/4; solver iterations/internal CCD not logical ticks. Continuous effects cover total dt; discrete impulse/action once unless explicit domain rule. No implicit nested Physics loops.

## External scheduling boundary (ARCH-TIME09–18,20)

ARCH-TIME09 resolves ARCH-ENG10: accumulator lives in Match Runner, not Engine. Match uses Game public time metadata, no @engine direct import. Browser monotonic clock converted ms→s once externally; admission, clamping, processed ticks, discarded and retained debt accounted separately. Subtract dt only on confirmed completed step; no fractional Game step, no skip or replay due to scheduling.

Solo foreground candidate at 60 Hz: 4 successful ticks per callback, max admitted elapsed 100 ms; discard excess whole-step external debt after cap, retain fractional remainder and report slowdown. This is candidate policy, not final multiplayer behavior. Frame callback may do zero/multiple steps; renderer uses compatible committed projections. If remainder <dt, alpha=r/dt candidate; retained whole-step debt disables interpolation/use latest coherent state, no extrapolation baseline. Presentation owns discontinuities.

Pause stops automatic calls, resets/rebases external debt and invalidates callbacks; preserves Game tick. Resume fresh baseline, known suspension no hidden catch-up in Solo candidate. Focus loss and input release separate; shared session pause/rejoin governed by Stage7/Match. Continuous held intent vs discrete admission/queue: no one-shot replay on multiple steps or loss on zero steps. Optional measured Worker owns entire Game, not divided ECS/solver; no Worker API in Engine/Game, explicit message/owned-buffer generation if approved.

Full checkpoint includes fixed config, completed tick and required timers/pending/RNG; restore may deliberately change tick, external generation invalidates stale work and rebases wall debt. No serialized independent float elapsed. Fixed order/config not bitwise cross-platform guarantee. External diagnostic timings, p50/p95/p99, debt and failures separate from semantic state; no clock calls in Engine.

## Verification (ARCH-TIME21)

Analytical safe tick arithmetic, bounds/overflow, seconds-to-ticks rounding, N×dt/N partition, no completed tick on failed transition; actual Game/Physics tests for ordering and exactly-once effect. External runner tests cover 0/many steps, clamp/debt/cap, rejection, rebase/restore, one-shot input, interpolation and stale callbacks. No runtime tests executed by this page.

## Source trace

- [6.9 ARCH-TIME01–21 (including accumulator resolution)](../../stages/06-architecture/09-time-and-simulation-infrastructure.md)
- [6.5 ARCH-ENG10](../../stages/06-architecture/05-engine-core.md)
- [6.33 Match owner](../../stages/06-architecture/33-match-and-session-architecture.md)
- [5.9 fixed-step technical decisions](../../stages/05-tech-stack/09-simulation-technologies.md)
- [8.11 PHY-A06](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [Engine boundary](engine-flow.md)
- [Verification](verification.md)

## PH03 actual fixture boundary

[PH03 qualification](../../project/workflow/sections/ph03-final-acceptance.md) uses createFixedStep(60), getNextTick and explicit N=1/2/4 native substeps per fixture tick. The Engine simulation profile publishes a technical step ordinal and actual native dt, not a Game logical tick or elapsed-time scheduler. One-shot impulse is admitted once; persistent aggregate force/torque is not divided by N and is explicitly replaced. Time production source unchanged. No Match scheduler or catch-up policy qualification.
