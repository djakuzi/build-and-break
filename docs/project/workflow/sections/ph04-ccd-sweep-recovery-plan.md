# PH04.6E.1 — Direct swept-shape detection qualification

**Status:** PREPARED / NOT_RUN. Baseline 9b7b2d72180f289deb3c370ea047832f982419bd. [Review](ph04-architecture-recovery-decision.md), [CCD failures](ph04-loop-ccd-plan.md), [8.11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [Physics](../../../engine/sections/physics.md). Engine Physics owner. Exact source leaves this document and engine/tests/qualification/ph04CcdSweepRecovery.mjs. Existing disposable hosted verification .github/workflows/ph04-joint-api.yml may pin exact candidate and run this isolated test; no dependency, production, permanent CI or main changes. No castShape capability asserted until actual installed declaration and runtime evidence.

## Frozen read-only detection matrix

Actual pinned Rapier0.21.0 Node24.23.0/npm11.21.3/Chromium, lock regeneration and artifact hashes as PH04.6D. Inspect installed collider/shape and hit declarations, preserve actual signatures and hit fields. Candidate is direct fixed collider castShape with stationary first collider and moving Ball, explicit current world position/rotation/velocity, target distance0, max time in seconds and stopAtPenetration true. Invoke only after actual public declaration confirms ordered argument contract and time-of-impact field; if absent/mismatched report failure before invoking guessed API. No raw API, world query-cache assumptions or hidden refresh/step. Native runtime method presence and actual hit field verified.

For each N=1/2/4, approach direction s=+1/-1 and six modes, acquire separate zero-gravity world, fixed cuboid wall half extents (.025,2,2) centered origin, moving dynamic ball radius .1 density2, no damping/sleep, friction/restitution0, actual speed360m/s (or3 for slow), zero Y/Z motion. dt=1/(60*N), solver4, CCD1. Body flag false/true according to direction-independent separate mode: cast detection itself independent of body CCD integration flag; use flag false for negative controls, true for approach, plus duplicate approach with flag false as separate mode. Modes:
- approach with flag true or false (two modes): initial x=-s*.5, vx=s*360, horizon dt; expected first-contact center x=-s*.125, TOI .375/360 seconds, finite, within horizon; error in computed traveled distance <=.0004m.
- retreat: initial x=-s*.5, vx=-s*360; horizon dt; null.
- short horizon: same approach but horizon .5*(.375/360); null.
- parallel miss: initial x=-s*.5, y=2.2, vx=s*360; horizon dt; null (sphere clearance from wall edge .1m).
- slow approach: initial x=-s*.5, vx=s*3; horizon .2 seconds; TOI .375/3, distance error <=.0004m. Horizon exceeds actual dt, explicitly query-only, not hidden integration.

36 worlds,36 direct casts,zero explicit native steps. Exact state snapshots of both bodies before/after cast (pose/velocity, CCD flag, registry counts) equal; no mutation or contact/event claim, no response, no teleport, no velocity overwrite. Actual TOI fields and primitive numeric vector fields copied for later inspection; do not infer normal/witness orientation from names. Preserve all independent observations and failures, matching ordered checks between Node/Chromium, all worlds freed, no browser errors/external. Both sign directions and flag states must satisfy independent analytic oracle; no tuning after failure. No initial-overlap semantic claim; separate future packet if response requires it.

## Acceptance boundary and next action

A pass demonstrates direct query detection in isolated sphere/static-wall fixture only. It cannot close strict penetration, contact response or selective CCD; original failing global1/2 evidence remains. Next review native response at event time with explicit interval ownership, energy/momentum, contact/event consistency and both flag controls. No unapproved split/extra substep or manual correction. If no defensible native response path, preserve failure and review Jolt fallback under separate owner-approved lease. PHY-A10/11 and Q02 remain open.


## Initial API guard failure and bounded correction

Exact source 7053502646a7c7264bc07dfe76716c908cbfdb7b, workflow 1ff648f92717da75f38310653a1d96c6134545ed, [CI 48184471055](https://github.com/djakuzi/build-and-break/actions/runs/48184471055), job147895741531 FAILURE. Exact pinned dependency installation and artifact checks passed. Native direct-cast invocation was blocked before runtime by the strict declaration guard, which expected eight parameters. Actual installed geometry/collider.d.ts declares castShape(collider1Vel: Vector, shape2: Shape, shape2Pos: Vector, shape2Rot: Rotation, shape2Vel: Vector, targetDistance: number, maxToi: number, stopAtPenetration: boolean, target?: ShapeCastHit): ShapeCastHit | null. geometry/toi.d.ts declares ShapeCastHit.time_of_impact: number. No physical casts, worlds or native steps executed by this runner; this is a harness mismatch, not evidence for or against detection accuracy.

Correction d01259e2803b635c670aa93fb1ba7a4e8514b096 adds only the actual ninth optional parameter to exact declaration validation and applies the emitted hosted Prettier projection. Verified identical embedded runtime template and formatting-only differences outside the added signature expectation. The call still passes exactly eight required arguments and omits the optional reuse target. No change to fixture matrix, TOI field discovery, expected hits/misses, units, tolerances, ownership or cleanup. Rerun all36 worlds/casts, zero steps on both environments. Do not waive strict guard or infer success from declaration presence. PHY-A10/11 and Q02 remain open.


## Actual corrected sweep qualification — scoped PASS

Exact source 9a6ece41202c8938a4dcdc0a8ae6cee0ea1f9081, disposable workflow ce6c519666366b33dd5543ab2852fc768c4d080f, [CI 48184730372](https://github.com/djakuzi/build-and-break/actions/runs/48184730372), job147896640623 SUCCESS. Pinned Node24.23.0/npm11.21.3/Rapier0.21.0 Apache-2.0, lock regeneration/install and artifact verification passed; lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d, WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. Sweep gate exit0, no format projection emitted. Node and Chromium159.0.8154.6 each145/145 checks with identical ordered names,36 worlds,36 casts,18 hits,18 misses,36 unchanged immediate state observations, zero native steps. Failures=[], ownedRemaining=0, cleanup errors=[], browser errors/external=[]. No full repository regression here.

| Quantity | Independent reference | Actual in both environments |
| --- | ---: | ---: |
| Fast TOI (s), all N/sign/flag approach cases | .0010416666666666667 | .0010416824370622635 |
| Slow TOI (s), all N/sign cases | .125 | .12500189244747162 |
| Max absolute travel-distance error (m) | <=.0004 | .000005677342414861161 |

Actual public declaration guard passes all eight required and ninth optional output parameter; optional reuse target omitted. ShapeCastHit.time_of_impact is the verified numeric field. Installed geometry/toi.d.ts explicitly describes witness1/normal1 in first shape local space and witness2/normal2 in second shape local space; recorded vectors are finite copied observations, not a fully qualified normal/point transform contract. The two flags give equal detection results here, as expected for a query. This does not establish selective native CCD response.

Disposition: PH04.6E.1 detection PASS only. No collision integration, response, contact events or energy/momentum verification attempted; no claim that the original .01m penetration failure is resolved. Both failed original response candidates and initial API guard failure retained. Next PH04.6E.2 freeze a bounded event-time native response experiment, preserving full logical interval, explicit segment counts, contact/event evidence, stationary-wall energy accounting and separate no-split/no-CCD controls. Candidate must not mutate pose or velocity to force a pass, nor change production step ownership. If response fails, keep mandatory gate blocked and review fallback. PHY-A10/11 and Q02 remain open; no production/main changes.
