# PH03.4 — Native filtering, sensors and local gravity

**Status:** PREPARED, NOT_RUN. PHY-A08, ARCH-PHYR17/18, TS-PER11. [Parent](ph03-step-contacts-forces-plan.md), [force evidence](ph03-force-substep-evidence.md), [contact packet](ph03-contact-observation-plan.md), [ARCH-PHY13/20](../../../stages/06-architecture/08-physics-architecture.md), [8.11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md). Contact CI 48104950889 is in progress at preparation; independent design only, no claim of contact acceptance.

Exact subsequent leaves: engine/tests/qualification/ph03FilterGravity.mjs, this packet, a separate evidence document, temporary workflow .github/workflows/ph03-native-qualification.yml on stage11/ph03-hosted-verification. No production API, dependency, lock, owner boundary or permanent workflow changes.

## Native capability gate

Read exact installed 0.21.0 declarations and comments for setCollisionGroups, setSolverGroups, group getters, sensor flag and density, active collision/contact-force events, intersectionPair/contactPair, gravity scale, sleeping/wake methods, force and torque APIs. Record signatures, packed mask bit order and actual runtime presence before using required methods. Do not equate PH02 manual query filter with native collision or solver policy. If required distinction is absent, report unsupported explicitly. Confirm actual artifact hashes and configuration.

## Fixture A: solid response vs collision/solver filtering

Use independent worlds with N=1,2,4, dt=1/(60*N), zero gravity, no damping/restitution/friction or sleep. Fixed cuboid floor half extents (4,0.5,4)m at (0,-0.5,0)m; dynamic radius0.5m ball starts (0,0.6,0)m with v=(0,-2,0)m/s, positive density and explicit collider mass measurement. Run exactly 30 logical ticks (30*N steps, total 0.5s). Enable actual collision and contact force flags on both colliders, threshold 0. Separately own queue; drain each channel once per step, copy primitive data with resolved fixture identity and actual step/sample dt. Retain counts, first bounded samples, final positions and velocities. Use matching group packed bits 0x00010001 and disjoint 0x00020002; one-sided rejection control 0x00010002 against 0x00010001. Observe actual groups and sensor flag after creation.

| Case | Collision groups | Solver groups | Floor sensor | Expected native behavior |
| --- | --- | --- | --- | --- |
| Solid | bilateral match | bilateral match | false | start event, positive force sample, blocked motion |
| Sensor | bilateral match | bilateral match | true | intersection/start event, no contact-force response, free motion |
| Collision reject | disjoint | bilateral match | false | no collision start, no force, free motion |
| One-sided collision reject | asymmetric | bilateral match | false | no collision start, no force, free motion |
| Solver reject | bilateral match | disjoint | false | geometric contact/start, no force response, free motion |
| One-sided solver reject | bilateral match | asymmetric | false | geometric contact/start, no force response, free motion |

Free-motion oracle y=-0.4m and vy=-2m/s after 0.5s, position tolerance 0.001m (fixed before run), velocity norm abs1e-4 + rel1e-3. Solid response qualitative envelope y>=0.45m at final time and abs(vy)<=0.25m/s; not an exact peak/settling prediction. Require observed sensor intersection during traversal and actual contact manifold observation for solver-disabled cases, without assuming solver contacts exist there. Distinguish geometric contact from solved impulse. Do not require exact event count/impact time across N; require positive evidence or absence as specified, exact number of explicit steps and drain calls, finite state, no unmapped records. Sensor floor density zero; separate dynamic sensor contribution fixture: unit cube density2 with attached sensor radius0.5m at local (0,2,0) density0; mass2kg and unchanged COM/inertia relative baseline within PH02 tolerance. No automatic sensor-zero-mass claim.

## Fixture B: uniform local acceleration

Independent mass2kg unit cubes, identity pose, no contacts, zero damping, initial velocities zero, no sleep except explicit wake case. N=1/2/4, one logical tick, gravity scale s and base g_world explicit. Game-side independent fixture arithmetic computes F_extra=m(g_eff−s*g_world); apply once before first substep, native force persists until reset as PH03.2 observed. Expected v=g_eff/60; use predeclared velocity norm tolerance abs1e-4 + rel1e-3. Record actual base/scale, mass, supplemental force readback, step count, velocities and angular velocity (zero for uniform centered force). Cases:

| Base gravity m/s² | Scale | Effective acceleration m/s² | Supplemental force N | Expected velocity m/s |
| --- | --- | --- | --- | --- |
| (0,0,0) | 1 | (0,-9.81,0) | (0,-19.62,0) | (0,-0.1635,0) |
| (0,-9.81,0) | 1 | (0,-9.81,0) | (0,0,0) | (0,-0.1635,0) |
| (0,-9.81,0) | 1 | (0,0,0) | (0,19.62,0) | (0,0,0) |
| (0,-9.81,0) | 1 | (3,0,0) | (6,19.62,0) | (0.05,0,0) |
| (0,-9.81,0) | 0.5 | (0,-9.81,0) | (0,-9.81,0) | (0,-0.1635,0) |
| (0,-9.81,0) | 0 | (0,0,0) | (0,0,0) | (0,0,0) |

Negative control for unchanged base: erroneous full local gravity added to existing base predicts vy=-0.327m/s; actual expected reference rejects it. For lateral effective gravity, erroneous uncorrected base predicts additional vy=-0.1635m/s; reject. Explicitly reset forces after measured tick, advance one further tick with only base gravity and compare v_final=v_initial+s*g_world/60. Demonstrates aggregate replacement policy, not production Game field behavior.

## Fixture C: spatial variation and wake

Two unit cubes density2 each on same dynamic body, centers x=-1,+1 m; total4kg, local COM zero, central Iz=14/3 kg*m², zero base gravity. At initial COM-relative centers apply per-part forces (0,-2,0)N and (0,-6,0)N: total F=(0,-8,0)N and torque Z=-4N*m. Read actual userForce/userTorque immediately and compare to independently authored cross-product sum. Clear point-force accumulators and apply aggregate constant force/torque for one logical dt. Expected v=(0,-1/30,0)m/s and omega=(0,0,-1/70)rad/s; use same norm tolerances as PH03.2. No claim that varying field stays constant at moving/rotating points. Run separate uniform free-fall compound fixture (both parts effective g=(0,-9.81,0), base same, supplemental force zero); expected v=(0,-0.1635,0)m/s, omega zero; fixture arithmetic residual per-part m*(g_eff−observed acceleration) within 0.02N each. Not actual internal edge stress measurement.

Explicit wake fixture: sleep-capable mass2 cube, zero base gravity, sleep() before effects, verify isSleeping. Apply (6,0,0)N with wake=true; verify awake before step, v=(0.05,0,0)m/s after N steps. Separate no-wake observation with wake=false records actual behavior and force accumulation; do not assume sleeping semantics until measured, not an acceptance requirement of no-wake unless explicitly characterized. No gameplay sleep scheduling.

## Evidence and bounds

World/queue lifetime independently tracked; release queue before world, report errors, never retry uncertain free; no temporary native callback object retained. Count limits: 64 per channel per substep; bounded step loops and bounded copied samples; overflow/unmapped/invalid values explicit failure. Actual Node and Chromium, exact candidate/lock/WASM/runtime/config; retain failures. Full 30 prior groups plus PHY-A08 gate (31 groups after prerequisites pass). No broad gravity anomaly, character, vehicle, material catalog, arbitrary compound, solver stability or Game structural load acceptance. PH03.5 requires actual A06–08 evidence first.
