# PH08 — Two-pad clamp-supported beam experiment

**PREPARED / NOT_RUN.** Dedicated public qualification profile `ph08-two-pad-clamp-v1`; exact baseline `ae4dcb9435770bba2a2d03cdb627bf92c229985d`. This is a bounded native support experiment intended to test whether a physically explicit two-pad contact clamp can provide actual support force and moment observations through the current public Engine API without a fixed-joint reaction channel.

## Dedicated simulation profile

The first public-consumer attempt using `ph03-simulation-v1` was rejected by its intentionally narrow descriptor allowlist (fixed floor, unit cubes and radius-0.5 balls). PH03 was not widened. A separate PH08 profile now admits only the exact beam cuboid, load ball and two fixed support balls below; it requires gravity (0,-9.81,0), four bodies/four colliders with exactly one top pad, one bottom pad, one beam and one load, and rejects external forces, impulses and state overrides. All bodies are non-sleeping. This is a qualification-only profile, not a general arbitrary-shape simulation API.

## Geometry and analytic oracle

- Beam: one dynamic cuboid, half extents (1.2, 0.1, 0.1) m, world center (1,0,0), density 20.833333 kg/m³, measured target mass 2 kg, COM x≈1 m.
- Distal load: one dynamic ball, radius 0.05 m, target mass 1 kg, initial center (2,0.25,0) m, resting on beam near x=2 m.
- Upper clamp pad: one fixed ball radius 0.05 m at (-0.1,0.15,0) m; it contacts the beam top and applies a downward reaction.
- Lower clamp pad: one fixed ball radius 0.05 m at (0.1,-0.15,0) m; it contacts the beam bottom and applies an upward reaction.
- Gravity: (0,-9.81,0) m/s². Friction and restitution are zero for every collider.
- Root reference: world x=0. Support separation 0.2 m. The two opposite vertical contact reactions form the clamp couple.

For static equilibrium, with measured masses and measured average COM/contact x positions:

[
W_b=m_b g,quad W_l=m_l g,quad W=W_b+W_l,quad M=W_b x_b+W_l x_l
]

[
F_{top}=rac{M-x_{bottom}W}{x_{bottom}-x_{top}},quad
F_{bottom}=F_{top}+W
]

At ideal nominal positions (x_top=-0.1, x_bottom=+0.1, x_beam=1, x_load=2), the expected values are top downward 181.485 N, bottom upward 210.915 N, and distal load transfer downward 9.81 N. The support couple is +39.24 N·m and balances the beam/load gravity moment -39.24 N·m.

## Frozen qualification matrix

Profile `ph08-two-pad-clamp-v1`; N=1/2/4, both collider/body registration orders, 180 logical ticks per world, last 60 ticks (1 second) used for steady-state averages. Six worlds, 2520 physical substeps per environment, 42 assertions per environment.

Every active beam/support and beam/load manifold must expose exactly one geometric point and one solver point. Their world anchors must agree within 0.02 m; normal tilt from vertical must be <=0.0011. No geometric/solver index pairing is used beyond the one-point cardinality proof. All three contacts must be active in at least 95% of measurement substeps.

Acceptance:
- measured beam/load masses within 0.1% of 2 kg/1 kg and local COM within 1e-5 m;
- static linear/angular velocities <=0.02 at final state;
- top/bottom/load average forces match the analytic reaction solution within 0.5 N + 2%;
- support moment matches measured gravity moment within 0.5 N·m + 2%;
- system linear and angular impulse closure residuals <=0.1 N·s and 0.1 N·m·s over the one-second window;
- retained copied batch remains immutable after disposal; stale world reads reject;
- exact Node/Chromium case parity, zero browser errors and zero external requests.

The system momentum oracle treats beam/load contact as internal: total external impulse is support contacts plus gravity on both bodies. The total angular momentum about the root includes each body's spin angular momentum and orbital term (r	imes mv). This avoids counting the distal load contact twice.

## Scope and limitations

A pass establishes only this explicit two-pad clamp-supported beam and distal 1 kg load under gravity. It does not establish a general fixed joint, arbitrary support geometry, structural strength, material stress, motor reaction, CCD, or broad PH08 T1/T3 closure. If any support pair produces multiple geometric or solver points, moment attribution is BLOCKED; do not distribute impulses or widen thresholds. The dedicated profile is an Engine API qualification contract only; it adds no gameplay behavior and is not a release benchmark.
