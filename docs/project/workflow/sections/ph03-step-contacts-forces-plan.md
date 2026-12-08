# PH03 — Step, contacts and forces qualification

**Status:** PREPARED; actual native PH03 experiments NOT_RUN. Stage11 / IT03 / M02 / Q02. Owners Engine Physics / Game Time. Baseline main 6135ffe4f983343b3ae92d45e527e887a5c28a30, isolated branch stage11/ph03-step-contacts-forces, remote-only execution. Prerequisites [PH01](ph01-final-acceptance.md) and [PH02](ph02-final-acceptance.md) accepted and integrated. Q02 remains open until PH03 and PH04 are accepted.

Authority: [8.11 PH03 / PHY-A06–08](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [Physics](../../../engine/sections/physics.md), [Time](../../../engine/sections/time.md), [Math](../../../engine/sections/mathematics.md), [Engine AGENTS](../../../../engine/AGENTS.md), [Game AGENTS](../../../../game/AGENTS.md). Root and owner instructions and canonical Engine skill read explicitly. Preserve PH01 and PH02 profiles, exact private compiler boundary and Rapier 0.21.0 lock. No new dependency or public API before actual experiment evidence.

## Work packets

| Packet | Scope | Exit |
| --- | --- | --- |
| PH03.1 | Requirements, fixture policy, exact initial task scope | This plan |
| PH03.2 | Native force, impulse, torque, explicit substep and reset experiment | PHY-A06 actual N=1/2/4, one discrete effect, analytic velocity, no residual force |
| PH03.3 | Native contact/event observation and copied lifetime | PHY-A07 actual identities, units, sample interval, supported point/normal coverage, unmapped rejection |
| PH03.4 | Native solid/sensor/collision/solver groups and local gravity | PHY-A08 actual outcomes, wake and cancellation, per-part force/torque |
| PH03.5 | Neutral bounded step/observation contract and owner review | Exact supported capability and failure policy, no guessed API |
| PH03.6 | Implementation and public qualification | Actual Node/Chromium, owner-local and Game public consumer, full prior regression |
| PH03.7 | Evidence, final review, guarded integration | Exact qualified candidate, documentation-only handoff, no temporary CI on main |

## PHY-A06 analytic fixture

Use independent actual worlds for N=1,2,4. RH Y-up SI, unit cube side 1 m, density 2 kg/m3, native mass 2 kg, central tensor diag(1/3,1/3,1/3) kg*m²; initial pose identity, initial linear/angular velocity zero, gravity/damping/contact zero, no locks. Explicitly record solver settings, wake/sleep and CCD behavior. Logical dt=1/60 s; native step dt/N, exactly N calls. Apply constant F=(6,0,0) N over whole logical tick and one J=(2,0,0) N*s impulse before first step. Expected delta-v=(1.05,0,0) m/s; force-only delta-v=(0.05,0,0), impulse-only=(1,0,0). Explicit one-shot counter and exactly one completed fixture logical tick, not production Game time acceptance. Independent controls: absent force, absent impulse, repeated impulse oracle, N-dependent erroneous force scaling oracle. Validate native persistence separately: next logical tick with explicit reset yields unchanged velocity; intentional no-reset fixture observes whether force persists. No assumed reset semantics.

Separate torque fixture on same cube: F=(0,2,0) N at initial COM-relative offset r=(0.5,0,0) m, expected initial torque r×F=(0,0,1) N*m. For the analytic angular integral use explicit constant world torque (0,0,1) N*m for one logical dt, expected omega=(0,0,0.05) rad/s. Actual force-at-point fixture compare to independently computed torque at observed current COM, not a constant lever after movement. Record native API for force/torque/impulse/reset, supported world/local points and wake argument from installed declarations. No inferred upstream methods.

Freeze tolerance before running: norm velocity abs 1e-4 m/s + rel 1e-3 expected norm; angular velocity abs 1e-4 rad/s + rel 1e-3; mass abs 1e-5 kg + rel 1e-4; tensor Frobenius abs 1e-5 kg*m² + rel 1e-3. Exact step/command/resource counts; finite required. No after-the-fact tolerance widening. Position integration method may differ with N, record rather than require identical positions across N.

## PHY-A07 and A08 requirements

Separate fixtures and later exact packets before writes. For contacts inspect actual EventQueue, collision and contact force flags, native manifold/contact access, impulse vs force and event lifetime. Copy supported fields synchronously before native invalidation, with technical collider refs/fixture label mapping, substep index and actual sample dt, SI units, orientation convention. Reject unmapped refs and unavailable required fields; do not fabricate per-point force/normal or treat aggregate force as internal edge reaction. Preserve removal/rebuild and stale observation evidence. Bound data count and report overflow rather than silently dropping mandatory observations.

For filtering test separate solid response, sensor overlap/event behavior, collision groups and solver groups; do not confuse PH02 query masks with actual solver filtering. Local gravity policy belongs to Game: supplemental F=m(g_eff−s*g_world) applied once through aggregate owner. Compare zero base gravity, cancellation of nonzero base gravity, altered acceleration, explicit wake and spatially varying per-part force/torque independently. Candidate g_world=(0,-9.81,0) m/s². Derive analytic fixture expected values and tolerances in PH03.4 before first execution. No character/vehicle or general gravity system acceptance.

## Evidence and gate requirements

Use actual installed pinned Rapier declarations and WASM, Node24.23.0/npm11.21.3, Ubuntu24.04 hosted, pinned Chromium via lock; report actual versions, OS/CPU available, config, native artifact and lock hashes, candidate SHA/run/job, exact cases/exits, all cleanup counts and failures. Reuse disposable native experiment runner methodology without production imports or SDK exposure. Preserve original PH02 World-query negative control and direct query alternative. Full regression includes prior 28 gates, actual architecture, private byte projection, PH01/F09/PH02, lint/format/root-check, E2E/build/artifact/inventory/static bytes. No hidden step or claim of cross-platform bitwise equality. Fault injection labeled separately from real native execution.

## Initial write scope and next action

PH03.1 writes only this document and creates isolated branch. PH03.2 requires exact task packet and native runner path, temporary hosted workflow on separate branch, independently predeclared cases and installed API inspection before execution. No production/source/config/manifest/lock/AGENTS/skill changes in PH03.1. No permanent workflow or release. PHY-A06/07/08 NOT_RUN, Q02/Q03/M02 OPEN. Main unchanged. Next eligible PH03.2 force/impulse/substep qualification.
