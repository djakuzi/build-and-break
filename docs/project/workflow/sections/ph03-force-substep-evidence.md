# PH03.2 — Native force, impulse and substep evidence

**Decision:** PASS for direct native PHY-A06 bounded analytic experiment. Public step contract and Game logical-time integration remain unqualified. [Plan](ph03-force-substep-plan.md), [parent](ph03-step-contacts-forces-plan.md). Candidate a8ac332877c433aebc202d35f092fa275c209fea; workflow 02377e46fe52b4876649f078af2c1c81b5a5e15a; [CI 48104029490](https://github.com/djakuzi/build-and-break/actions/runs/48104029490), job 147610750190 SUCCESS. All 29 gate exits zero, including exact PH02 World-query negative control, PH01/F09/PH02 public and native tests, root check, E2E, build, artifact, inventory and static bytes.

Rapier 0.21.0 Apache-2.0; Node24.23.0/npm11.21.3, Ubuntu24.04 hosted, Chromium159.0.8154.6. Lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d; WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. Actual Node and Chromium: 189/189 checks each, 56 explicit native steps and 12 independent worlds per environment. Owned remaining0, cleanup errors empty; browser errors/external requests empty.

| N | Combined velocity X m/s | Persistent force next tick X m/s | After reset X m/s | Angular velocity Z rad/s |
| --- | --- | --- | --- | --- |
| 1 | 1.0500001907348633 | 1.1000003814697266 | 1.1000003814697266 | 0.050000011920928955 |
| 2 | 1.0500001907348633 | 1.1000003814697266 | 1.1000003814697266 | 0.050000011920928955 |
| 4 | 1.0499992370605469 | 1.0999984741210938 | 1.0999984741210938 | 0.050000034272670746 |

Both environments produced these values. Expected 1.05, 1.10, 1.10 and 0.05 respectively, all within predeclared tolerances. Force-only 0.05 m/s and impulse-only 1 m/s checks pass, exactly one initial impulse and fixture-local logical tick. Incorrect duplicated impulse and divided force oracles rejected at N>1. Native force persists across explicit steps until reset; explicit force reset yields no residual linear acceleration. Force-at-point readback matches (0,2,0) N and (0,0,1) N*m from initial COM lever cross product. Torque reset leaves angular velocity within tolerance, not bit-identical; position integration differs by N as expected, not a determinism guarantee.

Installed rigid_body.d.ts confirms addForce(force,wakeUp), applyImpulse(impulse,wakeUp), resetForces(wakeUp), addTorque(torque,wakeUp), resetTorques(wakeUp), addForceAtPoint(force,point,wakeUp), userForce(target?), userTorque(target?), linvel(target?), angvel(target?), worldCom(target?), recomputeMassPropertiesFromColliders(). All required runtime methods present.

PH03.2 completed in direct experiment scope; PHY-A06 production boundary and exact Game effect application remain open. No source, dependency or lock change; no general force/torque stability, contact, gravity or gameplay claim. Next PH03.3 native contact observation. [Runner](../../../../engine/tests/qualification/ph03ForceSubsteps.mjs).
