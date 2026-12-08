# PH03.4 — Native filtering, sensors and local gravity evidence

**Decision:** native bounded PHY-A08 experiment PASS; complete regression gate still FAIL on historical candidate due solely to formatting. No production acceptance. [Plan](ph03-filter-gravity-plan.md), [parent](ph03-step-contacts-forces-plan.md). Candidate 74ecd3ffbbac4e1895ca9fb72809967d81c519c6; workflow 9f760818cc9eee0c98ff716d55861d3f4d4c67cc; [CI 48106016644](https://github.com/djakuzi/build-and-break/actions/runs/48106016644), job147617844778, FAILURE. 29/31 gate exits zero: filter-gravity and all native/public/architecture/lint/E2E/build/artifact/inventory/static bytes gates pass, format and dependent root-check exit1. Exact hosted Prettier output applied to ph03FilterGravity.mjs in eb07cfac12cfc22ce99819797f8e25d045e299ee; no tolerance or fixture change. Full rerun required, including pending reversed contact orientation candidate.

Node and Chromium: 374/374 checks each, 1372 explicit native steps each, 51 independent worlds, 18 separately owned event queues, remaining worlds/queues0, cleanup errors empty; browser errors/external requests empty. Rapier0.21.0, Node24.23.0/npm11.21.3, Ubuntu24.04 hosted, Chromium159.0.8154.6. Four solver iterations, one max CCD substep in recorded configurations.

## Observations

All N=1/2/4 pass predeclared envelopes. Representative N=4 actual final Y and vertical velocity:

| Filter case | Start count | Positive force samples | Sensor intersection steps | Geometric manifold steps | Y m | Vy m/s |
| --- | --- | --- | --- | --- | --- | --- |
| Solid | 1 | 1 | 0 | 108 | 0.49999916553497314 | 0 |
| Sensor | 1 | 0 | 108 | 0 | -0.40000060200691223 | -2 |
| Collision reject | 0 | 0 | 0 | 0 | -0.40000060200691223 | -2 |
| One-sided collision reject | 0 | 0 | 0 | 0 | -0.40000060200691223 | -2 |
| Solver reject | 1 | 0 | 0 | 108 | -0.40000060200691223 | -2 |
| One-sided solver reject | 1 | 0 | 0 | 108 | -0.40000060200691223 | -2 |

Native group readback matches packed values; both collision and solver filters require bilateral compatibility in tested cases. Explicit zero-density dynamic sensor leaves mass/COM/inertia within tolerance. Not a guarantee sensor flag alone prevents mass contribution.

At N=4, zero-base local down and unchanged base produce vy=-0.16350004076957703 m/s; cancellation and zero gravity scale produce zero velocity; lateral field produces vx=0.05000000819563866 m/s, vy=0; half scale plus correction yields same downward velocity. No double base gravity; reset and base-only next tick pass. Distributed compound forces yield vy=-0.03333333507180214 and wz=-0.014285744167864323; per-part analytic freefall residual 0.000004892349242169303 N (limit0.02N), not measured internal load. Wake=true body awake before step and vx=0.05000000819563866 m/s after N=4. Wake=false observed still sleeping before/after, stored force (6,0,0) N, zero motion. Do not extrapolate no-wake behavior across future field changes.

No general field/character/vehicle/material/stress/solver stability qualification. Native fixture only. Retain all historical failures; no final PH03.4 engineering acceptance until full candidate regression succeeds. [Runner](../../../../engine/tests/qualification/ph03FilterGravity.mjs).
