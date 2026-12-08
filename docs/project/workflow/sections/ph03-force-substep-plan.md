# PH03.2 — Native forces, impulses and substep experiment

**Status:** PREPARED, NOT_RUN. [Parent](ph03-step-contacts-forces-plan.md), PHY-A06. Exact authorized leaves: this task packet, engine/tests/qualification/ph03ForceSubsteps.mjs, separate hosted workflow .github/workflows/ph03-native-qualification.yml on stage11/ph03-hosted-verification. No production changes. Engine owner tests only, Game logical counter is fixture-local, not actual Game integration. Retain all PH02 regression gates.

## Cases and independent oracle

For each N=1,2,4, independent worlds, initial cube mass 2 kg, inertia 1/3 kg*m², zero velocity, zero gravity/damping, no sleep, one collider and no contacts. Set timestep 1/(60*N), record actual configured timestep and integration settings available. Require installed declarations and runtime presence of actual methods before use. Record initial mass and principal moments. Run:

- Combined force 6 N X plus one impulse 2 N*s X at first substep only: velocity X=1.05 m/s after N steps, exact N step counter and one impulse count. Wrong repeated-impulse reference 1*N+0.05 rejected for N>1. Wrong force-per-substep divided by N reference rejected for N>1.
- Leave force installed for next N steps without reapplication, record actual velocity and test expected persistence 1.10 m/s; reset force then N steps, expect unchanged 1.10. Separately force-only 0.05 and impulse-only 1.0 after N; no residual on next tick after force reset.
- Constant torque Z=1 N*m for one logical tick, angular velocity Z=0.05 rad/s; reset torque, next tick unchanged. Actual force-at-point applied once at initial COM offset (0.5,0,0)m with force (0,2,0)N: read userForce/userTorque immediately if supported, expected vectors (0,2,0)/(0,0,1); reset both before stepping. No inference of constant lever after movement. Record native API signature and behavior, fail explicitly if required observation absent.
- Record finite positions/velocities, exact counts, actual dt; no assertion of identical trajectories across N. Velocity/angular norm abs1e-4 + rel1e-3 expected norm, mass abs1e-5 + rel1e-4, inertia vector norm abs1e-5 + rel1e-3. Force/torque readback fixture abs1e-4 + rel1e-3 expected norm, timestep abs1e-8. All ownership exact.

Actual Node and Chromium, separate runtime results, independent analytic values, same ordered case names, no browser errors/external requests. Cleanup every acquired world in finally, report native free failure explicitly. No guessed PASS, no tolerance widening after failure. Hosted exact lock/artifact/version checks and all existing 28 gates plus new PH03 force gate. No PH03.3/4 or public API acceptance from this experiment.
