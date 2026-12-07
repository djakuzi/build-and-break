# Combat, damage, destruction and anomalies

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Combat for abstract game capability activation/evidence; Damage for condition/evaluation/consequences; Anomalies for semantic field sources/effective modifiers (ARCH-DMG01–25, ARCH-ANOM01–23).

## Combat and canonical damage

Use typed supported in-game capability and exact definition/config, stable entity/capability identity, actor/binding/permission and mode eligibility. Discrete occurrence separate from held control and logical cooldown. Game resolves permitted semantic origin/aim/range/occlusion, not client-reported hit. Exactly one authoritative effect detection policy per capability (semantic query/contact/virtual projectile/area as supported), no double hit paths. Resource demand/grant and actual evidence; unsupported behavior not fabricated. Passive protection authored geometry/resistance, active protection requires eligible capability and allocation.

Damage owns canonical per-entity health/condition and per-connection condition (6.42 explicit correction; Character owns derived impairment/locomotion and physical transition). Normalized integrity [0,1] candidate, exact character health mapping open; typed authored resistance/threshold/condition profile and units. Combat/Physics produce copied evidence, causal operation/effect channel/target/role/tick/substep/quality; actual technical contact force/impulse distinct, no invented point impulse. Dedup per causal occurrence/effect/target, not all physical effects; area targets individually attributed. Structural load approximate with validity/uncertainty from Construction; no missing load treated as safe. Damage evaluates owner condition and supported restriction (disabled/derated/unchanged); owner applies effect once.

P7 group/dedup and evaluate coherent pre-consequence facts, bounded stable plan. P8 condition update/disable/disconnect exact edge/detach surviving part/remove explicit, final graph batch with mandatory dangling link/control/technical cleanup. Surviving detached parts retain identity/config/condition; no automatic deletion or procedural fragmentation/deformation MVP. No recursive cascade of same observation. Repair permitted direct P2 or supported powered P4–P8, explicit conflict/order. Fault if coherent required cleanup impossible, no partial success. Full continuation includes condition, cooldown/process, causal/dedup episodes and necessary owner state; projected scope excludes private evidence.

## Anomalous fields

Environment base conditions, Anomalies owns active source/field evaluation and modifier combination; nominal config/base/effective facts separate. Stable authored zone or entity/capability/effect source identity, frame current source-local/world. Candidate bounded spherical region, finite radius, uniform or linear radial w=max(0,1−d/R), exact profile boundary per source; one basic local gravity field MVP, environmental sphere vector-deviation/linear first feasibility candidate, not final powered device requirement.

Candidate g_eff(x)=g_base+Σw_i(x)Δg_i with explicit eligible sources and resultant policy. Physics world base g_world and body scale s; supplemental F=m(g_eff−s*g_world) once, use verified mass contributions not collider count. Spatial differential across compound may require per-part force plus torque about COM; Game owns sample/eligibility, one force aggregator, not second gravity integration. Character effective up separate; near-zero orientation fallback. Distinguish powered source operating cost from actual field work F·v_point, explicit resource/reservoir and grant envelope; no free energy assertion. P3/P4 observe/demand, P5 grant, P6 bounded per-substep effects, P7 work/load settlement, P8 invalidation, P11 publication. Differential effects attributed once in structural loads.

Mass/tensor modification, spatial transitions/portals and temporal anomalies deferred beyond MVP; no change to global tick or unvalidated effects. Validate finite region/range/cap/source count, wake policy, unsupported cases, checkpoint source activation/duration/reservoir and scoped availability. Actual tests contact/hit dedup, damage/break/split/repair, field edge and combination, gravity cancellation, effective up and energy accounting; no runtime evidence yet.

## Source trace

- [6.21 ARCH-DMG01–25](../../stages/06-architecture/21-combat-damage-and-destruction.md)
- [6.22 ARCH-ANOM01–23](../../stages/06-architecture/22-anomalies-and-field-systems.md)
- [6.42 explicit refinements](../../stages/06-architecture/42-architecture-review.md)
- [2.10 Combat](../../stages/02-game-design/10-combat-system.md)
- [2.11 Damage](../../stages/02-game-design/11-damage-and-destruction.md)
- [2.12 Anomalies](../../stages/02-game-design/12-anomalies.md)
- [8.19 owner slice](../../stages/08-roadmap/19-energy-signals-combat-and-destruction.md)
- [Structural consequence plan](construction.md)
- [Character condition boundary](gameplay.md)
