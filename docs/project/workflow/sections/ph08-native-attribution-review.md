# PH08.3A — Native observation attribution readiness

**Status:** bounded native contact attribution PASS; solver-point moment attribution and supported T1/T3 remain BLOCKED. Current baseline `7d79336eaad7d4243b0926d59a6aa12b670322f4`. Evidence: [PH08 bounded load-model acceptance](ph08-final-acceptance.md), [compound contact result](ph08-compound-contact-attribution-plan.md), [solver contact API gap](ph08-solver-contact-api-gap.md), [8.11 section 7](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md).

## Actual source boundary

Reviewed [public Engine entry](../../../../engine/src/index.ts), [world types](../../../../engine/src/physics/world/world.types.ts), [Rapier adapter](../../../../engine/src/physics/backend/rapier.adapter.ts), [public PH03 consumer](../../../../game/tests/qualification/ph03PublicSimulationConsumer.ts), [neutral contract](ph03-neutral-contract-candidate.md), [contact evidence](ph03-contact-observation-evidence.md), and [Physics owner](../../../engine/sections/physics.md).

The simulation profile admits fixed floor, dynamic ball/unit cube/two cubes and specified sensors; no general joints, arbitrary body geometry or initial angular velocity. Dynamic state exposes mass, local COM, pose, velocity and angular velocity; this profile has no inertia tensor. Geometry profile is separate and cannot supply live simulation body authority. Continuous force/torque inputs are aggregate commands, not measured per-part reactions. Impulse input is one explicit body impulse.

Copied batches contain step index, actual dt, ordered collider pairs, force aggregates and distinct geometric/solver point arrays. Force event order is native and vector direction is not qualified as force on either endpoint. Canonical manifold local points and normal have bounded reversed-order evidence. The public contact manifold associates `contactImpulse(i)` with geometric contacts; solver points are a separate list. No per-solver-contact impulse vector or solver-cluster total is exposed by the pinned JavaScript adapter. PH05 supplies projected topology, not actual per-part mass/pose/collider-binding or revision authority.

## Native evidence and disposition

| Required evidence | Current disposition |
| --- | --- |
| T1 supported cantilever | **BLOCKED**: no admitted fixed-anchor cantilever / measured joint reaction; contact aggregate cannot substitute. Analytic reaction remains synthetic. |
| T2 free fall | **BOUNDED PASS**: PH08.5G actual nonrotating two-cube freefall fixture only. No general angular momentum or live semantic mapping claim. |
| T3 imposed torque / supported lever | Aggregate torque already qualified at PH03. Actual supported lever and complete per-part angular momentum/reaction attribution remain **BLOCKED**. |
| Compound contact attribution | **BOUNDED PASS**: two distinct child-collider tokens, positive geometric normal impulses and vector linear-momentum closure in the frozen frictionless impact fixture. |
| Compound contact moment | **BLOCKED**: pre/mid/post geometric-point moment reconstructions fail angular-momentum closure; geometric and solver contact arrays differ in count and have no documented impulse mapping. |
| C1/C2/C3 | Synthetic equilibrium PASS only; actual complete attributed cycle/motor load NOT_RUN/BLOCKED as applicable. |
| C4 | Synthetic negative controls PASS; actual missing-coverage classification must remain explicit and cannot produce valid loads. |

[PR #41](https://github.com/djakuzi/build-and-break/pull/41) merged as `9eff45e`; exact Node/Chromium run [49433757508](https://github.com/djakuzi/build-and-break/actions/runs/49433757508) passed 36/36 assertions and 420 substeps per environment. It establishes bounded child-token normal-impulse attribution and linear momentum closure only.

[PR #42](https://github.com/djakuzi/build-and-break/pull/42) merged as `f628bbf`; exact diagnostic [49436685385](https://github.com/djakuzi/build-and-break/actions/runs/49436685385) passed 42/42 diagnostic checks and 420 substeps per environment. The moment attempt failed the frozen angular-momentum tolerance. The pre-step residual norm decreased from 0.001740 to 0.000871 to 0.000219 N·m·s for N=1/2/4, but still exceeded tolerance. The first impact manifold exposed two geometric points and four solver points. No threshold was widened.

## Contact API boundary

The pinned Rapier 0.21 JavaScript API exposes geometric `contactImpulse(i)`, `numSolverContacts()` and `solverContactPoint(i)`, but not a per-solver-contact impulse accessor. Its JavaScript `IntegrationParameters` wrapper does not expose a `contactClustering` property. The official guide states clustering is enabled by default in 3D and warns that geometric-contact impulses do not represent the impulses actually applied by the solver when clustering is active; solver-cluster data is required. See [solver API assessment](ph08-solver-contact-api-gap.md).

Consequently, do not infer a moment by distributing a geometric impulse over solver points, pairing the arrays by index, or choosing the closest time sample after seeing results. Do not use the WASM raw object, private SDK handles or an unpinned native field to bypass the boundary.

## Alternative backend probe

The isolated `@absolutejs/rapier3d@0.21.0` Node probe [49438962471](https://github.com/djakuzi/build-and-break/actions/runs/49438962471) tested clustering on/off across twelve N/order combinations. It exposed solver-point positions and a clustering switch but no solver-point impulse. The moment residual was unchanged by the switch; the package also reported `solverChanges: true` and a custom collision-library source. It is not adopted: it does not meet the solver-wrench contract and would introduce an unqualified native kernel. No project dependency or lockfile changed. Full evidence is in [solver API assessment](ph08-solver-contact-api-gap.md).

## Next engineering prerequisite

Before any PH08 T1/T3 execution, select and qualify a supported solver-wrench source:

1. A versioned Engine adapter contract exposing per-solver-contact endpoint identity, world anchors, normal and tangential impulse vectors, orientation/sign, substep index and dt; or
2. A separately audited and pinned backend distribution that exposes equivalent data and a controlled contact-clustering policy. The evaluated AbsoluteJS distribution does not satisfy this requirement and is rejected for adoption.

The source must be copied into immutable Engine observations, survive world disposal, and close both linear and angular momentum against independent analytic oracles in Node and Chromium. It must preserve the public/private SDK boundary and exact native build identity. Evaluate licensing, source ancestry, build reproducibility, security, maintenance and full solver behavior before changing dependencies. No backend switch, private API access, production change or tolerance adjustment is authorized by the current bounded evidence.

Q02/Q03/M02 remain OPEN; full PHY-A16/A17 native qualification is not established. PH04 motor evidence remains blocked. No general force-to-impulse conversion, contact wrench, support reaction, CCD, performance, gameplay or release proof is inferred.

## Bounded single-point support exception — 2026-12-16

The [V2 clamp qualification](ph08-two-pad-clamp-plan.md) establishes actual support force, moment and system impulse closure in a four-body, frictionless fixture with exactly one geometric and one solver contact per target manifold, measured anchor agreement and independent momentum oracle. [Exact full regression](https://github.com/djakuzi/build-and-break/actions/runs/49827971535) passed 44/44 gates; V2 84/84 named groups and 120 nested negative operations. This is a bounded qualification profile, not a solution to the general multipoint impulse mapping gap above. Earlier general T1/T3 prerequisites remain applicable to broader execution and live structural load attribution; motor and full gates remain BLOCKED. No new dependency or kernel adopted.
