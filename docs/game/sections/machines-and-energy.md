# Machines, actuation and energy

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Machines for mechanical capability/state; Energy for electrical ledger, links, reservations, conversion, thermal/protection (ARCH-MACH01–25, ARCH-ENER01–25). Construction owns physical joints/topology; Physics native motion; Participants grants; Automation arbitration.

## Mechanical capability and control

Definition revision + entity/capability/channel keys; typed limits and local interface frames. Passive constraint vs active actuator. Rotary drive across eligible distinct groups and prismatic bounded stroke/force/speed; native motor only if actual enforceable effort/work verified. Control desired finite normalized [-1,1] or declared unit target, not actual speed/force. Seat interface defined by Machines, Character owns occupancy, Participants binding; authorization separate from physical connectivity. Device state survives group rebuild, re-resolve joint/axis/reference/control/effort and invalidate affected grants. One authoritative direct physical or explicitly supported mathematical transmission per path, no double torque. Optional ratio r=ωout/ωin signed nonzero; forward moving ideal |τout|≤η|τin|/|r|; reverse/stall require supported policy. Simple direct/acyclic modeled transmission candidate, not universal gearbox. Ground vehicle actual wheels/hinges/contacts/friction, suspension and steering supported constraints; no direct chassis speed or mandatory specialized vehicle controller.

## Electrical energy (SI and ledger)

J, W, s; interval energy from power × actual dt, finite bounded. Mechanical port/work distinct; electrical carrier baseline. Stable endpoint entity/capability/port, direction/carrier/revision/rate/link/enable policy. Directed multigraph with explicit internal bus/coupling; weak components not directed reachability. Source offer bounded by actual availability, condition, fuel/environment and conversion. Storage E in [0,C], efficiencies ηc,ηd: delivered X debits X/ηd, input Y retains ηc·Y; no simultaneous charge/discharge per tick baseline. Operational allocation first, then charge per documented policy.

P4 demand/offers with causal key, desired J, minimum/atomic requirement, priority. P5 deterministic bounded directed simple routes with generation preference, no same-tick converter feedback; proportional fulfillment within equal priority class (fraction not absolute W), higher priority first. Candidate progressive filling over finite routes/port/link capacities, stable tie; freeze exhausted resources, restart class boundedly if underfilled minimum/atomic consumer removed. Atomic full-or-zero, no global optimality claim; no hidden priority or silent route failure. Reserve source debit/loss/capacity and immutable scoped tick/incarnation grant; diagnostics distinguish demand, grant and actual settlement.

## Physical work and settlement

ARCH-ENER14 refines MACH09: conservative total absolute displacement ∫|dq|, not endpoint displacement if reversing. With verified lower efficiency η_min, auxiliary reserve A, remaining electrical E: W≤η_min(E−A); effort bound W/Dmax only when Dmax verified for total variation incl external disturbances and constraints. No native motor reaction/work assumption; actual effort, displacement/rate, units, sign, interval, quality evidence. Unsupported defensible bound blocks capability; no post-hoc clipping or repeated grant per substep. Explicit force pairs candidate if verified. Device consumes only grant remaining.

P7 settle actual supported u≤g once, variable route debits proportional to reserved delivered amounts, fixed loss separately; return unused reservation without creating energy, no within-tick reallocation. Actual storage/source/fuel/conversion/loss accounting, output≤η·input, mechanical generator actual work. Must-run spill/buffer explicit. Missing required evidence or over-budget effect integrity/feasibility failure, not min(u,g). Local and global ledger checks with quantity-specific tolerances. Thermal owner heat from losses once, Cth>0, explicit cooling/exchange; saturation not proof overload, tripped/broken link not routable. No charge reset when custody/rebuild changes.

Continuation captures device reference/servo/config, storage/thermal/protection/source/link states and required owner continuation, not raw handles. Verify actual motor effort/work under stall/backdrive/substeps, depletion, route direction/fairness/minimum, storage/efficiency/conversion/thermal, invalidated grants, no free work, rebuild and cleanup. PH04/PHY-A09–11 and later energy/control gates open.

## Source trace

- [6.18 ARCH-MACH01–25](../../stages/06-architecture/18-machines-and-mechanical-systems.md)
- [6.19 ARCH-ENER01–25 (ENER14 refinement)](../../stages/06-architecture/19-energy-architecture.md)
- [2.7 Machines](../../stages/02-game-design/07-machines-and-transport.md)
- [2.8 Energy](../../stages/02-game-design/08-energy-system.md)
- [8.11 PH04 work feasibility](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [8.19 implementation slice](../../stages/08-roadmap/19-energy-signals-combat-and-destruction.md)
- [Control arbitration](signals-and-automation.md)
- [P4–P7 pipeline](game-flow.md)
