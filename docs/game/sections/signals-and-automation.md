# Signals and automation

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Signals for typed ports/links/samples; Automation for sensors, evaluation, controller memory, timers, triggers, mapping/arbitration (ARCH-AUTO01–25).

## Registered graph

Candidate Boolean and finite bounded Number, explicit semantic quantity/unit/range. Distinguish known false/0, unavailable with allowed reason, and omitted. Stable entity/capability/port plus revision, directed output→input multigraph, compatibility/direction/fan limits. Default one input link, bounded fan-out, multi-input only supported explicit combiner. No inferred energy or structural link from signal. Each sample has producedTick and validity; no stale unpowered value unless explicit retention contract.

For tick k, P3/P4 reads frozen previous committed outputs S[k−1] and coherent eligible topology/config after P2. Sample sensor facts once by default, finite range/filter/accuracy/period, not renderer result. P4 demand, P5 grant, P5b each eligible block evaluates at most once to staged next sample/memory, P11 commit; downstream consumes next tick. Cycles/self-feedback allowed through registered boundary, no recursive fixed-point or same-tick propagation, explicit initial reset/unavailable. Current actuator effects only previously resolved/budgeted control, no next-output grant bypass.

## Trusted automation and arbitration

Built-in explicit trusted evaluator kinds and typed bounded config/state; no arbitrary script, visual programming runtime or dynamic eval. Mapping typed source channel→target, explicit scaling/invert/deadzone/clamp and units. Resolve one effective actuator value/channel/tick from eligible requests. Single-source baseline, multiple sources only explicit exclusive/priority or defined combination, stable tie, never accidental last writer. Participant binding revision/revocation before effect; ordinary latched data distinct from grant authority, don't reset independent eligible automation.

Memory, previous valid sample, bounded counter/timer/trigger state owner-local. Level condition != discrete occurrence; threshold/edge evaluates prior/current valid state, initialize/reacquire explicit to avoid spurious pulse. Logical tick timers with explicit safe rounding; no wall clock. Hysteresis candidate, PID optional only after actual delay/physics tests. Bound graph/fan-out/state/sensor queries/work and pending effects. Powered sensors/logic require P5 reservation; unpowered behavior explicit, no free compute under denied grant. P2 configure/link and P8 break changes invalidate topology/routes/samples/authorization before dependent use; retained memory only valid for surviving compatible owner.

Scoped diagnostics allowed sample/value/tick/quality, link/device status, demand/grant/arbitration and timer summaries, not private full memory. Full checkpoint retains needed output/memory/timer/edge/prior-state and required continuation; Limited no guessed outputs. Test Boolean/Number compatibility, one-tick latency, cyclic reset, denied grant, stale samples, revocation/neutral, explicit ties, timer and restore; exact evaluators/limits open.

## Source trace

- [6.20 ARCH-AUTO01–25](../../stages/06-architecture/20-signals-and-automation.md)
- [2.9 Logic and automation](../../stages/02-game-design/09-logic-and-automation.md)
- [6.14 P5b ordering](../../stages/06-architecture/14-game-systems-and-execution.md)
- [8.19 actual signal/energy slice](../../stages/08-roadmap/19-energy-signals-combat-and-destruction.md)
- [Energy grant and actuation](machines-and-energy.md)
- [Binding authority](participants-and-commands.md)
- [Scoped signal projection](participant-state.md)
