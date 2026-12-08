# PH04.3A — Native motor effort and explicit paired-effect qualification

**Status:** PASS — bounded PH04.3A motor and explicit paired effort fixtures; full regression pending. Parent [PH04](ph04-constraints-motors-work-plan.md); [installed API](ph04-joint-frame-api-plan.md), [independent frames PASS](ph04-joint-frame-motion-plan.md). PHY-A09 motor portion; PHY-A10 work qualification is separate. Starting candidate d30d173b8b504015bc0fbfcdd5404dc608ec4fa1. New owner-local experiment-only engine/tests/qualification/ph04MotorEffort.mjs. No production API/SDK/dependency change.

## Independent effort oracle

Use zero gravity, no contacts/damping/sleep, N=1/2/4, dt=1/(60*N), solver iterations4, maxCCD substeps1. Fixed endpoint without collider and centered dynamic unit cube density2, mass2 kg, central inertia I=1/3 kg m². Both centers initially origin, distinct body rotations +pi/2 Z and +pi/2 Y; local anchors zero and independent full local rotations inverse body rotations, common world joint frame identity. Coincident COM and pivot deliberately remove lever coupling. Typed revolute/prismatic, contacts disabled, no limits in this experiment, valid independent frames verified before step. World X is allowed coordinate; all other velocity components should remain small. For this isolated one-DOF fixture, rate = angular velocity X (rad/s) or linear velocity X (m/s). Infer net applied motor effort from independent analytic inertia/mass times measured rate increment divided by actual native dt, minus known external axial torque/force. This is a fixture-level momentum balance, NOT a measured native reaction, general motor feedback or proof of a work envelope. Compare each substep, require finite state, transverse velocities norm<=0.001 and absolute effort cap error <=0.002 + 0.01*configured cap. Compare independent analytic saturated impulse integral using velocity abs1e-4+rel1e-3. Positive/negative work and displacement envelope not accepted here.

## Frozen matrix

For each kind and N use 8 independent fixed/dynamic worlds:
- ForceBased velocity, high target +10 or -10, factor100, max effort C=0.5 Nm revolute / 3 N prismatic. 12 logical ticks, initial rate0, expected inferred effort sign*C and final rate sign*C*(12/60)/M, M=I or mass. Check cap at every step. 
- ForceBased velocity +10, cap C, opposing external axial effort -2C, 12 ticks. Expected motor +C, net -C, negative rate; external disturbance overcomes motor. 
- ForceBased zero cap, target+10, external +C, 12 ticks. Expected zero inferred motor effort, final rate +C*(12/60)/M. Zero cap is an actual disabled-effect control, not free stall.
- AccelerationBased velocity +10, factor100, cap C, 12 ticks. Exploratory model comparison: record inferred effort range and cap outcome, no claim of support unless actual cap holds. Require finite values and valid constrained DOF, no uncontrolled rate >20. Exploratory cap failure does not qualify this model.
- ForceBased velocity tracking target +0.4, factor20, cap 10*C, 120 ticks. Require last30-tick rate within .02 of target and per-step cap; coordinate may wrap in rotary fixture, no position claim. 
- ForceBased position tracking target +0.1, stiffness20, damping8, cap10*C, 240 ticks. Require last30-tick coordinate error <=.02 rad/.01 m, per-step cap; report transient. Independent q from body pose relative to initial orientation, not native target. 
- ForceBased velocity +10, cap C, 12 ticks then set cap0 for another12 ticks, no external load. Require first phase saturated and final rate unchanged within velocity tolerance, zero inferred motor effort after disable. Exactly one configured motor path; no explicit paired effect applied simultaneously.

Separate ninth world per kind/N: two dynamic cubes of equal mass, both centered at origin with independent frames, contacts disabled; no native motor configured. Apply equal/opposite axial torque/force once via body API, magnitude C, 12 ticks. Expect each signed rate +/-C*(12/60)/M, total axial momentum zero within abs1e-4+rel1e-3, no blocked-axis drift. Read native continuous effect fields to verify the admitted pair, then reset both and run12 more ticks, same rates. Report independent pair effect as alternative candidate, not native motor feedback or full work proof.

Expected 54 worlds per environment. Steps per kind/N=(12*5+120+240+24+24)*N=468*N; 6552 total per environment. Exact counts and cleanup, actual Node/Chromium, no browser errors/external requests. Independent fixtures continue after failure; preserve all observed summaries, no tolerances widened. For native force cap or sign failure retain evidence, up to two bounded corrective iterations per hypothesis then review. No raw methods. PH04.3A does not prove a conservative total variation bound, stall energy policy, actual motor reaction or Q02 closure. PH04.4 must test real work/ledger and disturbance envelope separately; PH04.5 long-lever/loop/stability separate. Final full regression still mandatory.

## Actual qualification result

Candidate f248fed87abfdd66208f7b6111f04c074bb416c5; temporary workflow ddc1dbeaa81d754a576e4352bc822532f95dbddf; [CI 48119345166](https://github.com/djakuzi/build-and-break/actions/runs/48119345166), job147665357834 SUCCESS. Motor-effort gate exit0, Node and Chromium each302 checks, 6552 steps,54 worlds, failures=[], ownedRemaining=0, cleanupErrors=[], browser errors/external=[]. Exact hosted formatted runner applied at c1edd0f0f16a907ba1234bb031c225e28922bdfe; exact readback matched.

| Worst observed mandatory metric | Revolute | Prismatic |
| --- | ---: | ---: |
| Inferred cap excess / saturation error Nm or N | 0.000040531156333401095 | 0.000017322598984570448 |
| Settled velocity tracking error rad/s or m/s | 0.000001466274261452405 | 0.0000014245510101540404 |
| Settled position tracking error rad or m | 0.000005788787242694271 | 0.00004460811614989679 |
| Zero-cap inferred effort magnitude Nm or N | 0.0000352598708359686 | 0.000011287629015477307 |
| Disabled inferred effort magnitude Nm or N | 0.000040531156333401095 | 0 |
| Explicit pair peak net axial momentum kg m²/s or kg m/s | 9.238719940185547e-7 | 0 |

Opposing load -2C produced reverse final rate approximately -.3 in each kind/N despite +10 target, as expected. ForceBased maximum effort, velocity/position tracking, disable and explicit equal/opposite effects pass exact predeclared isolated fixture thresholds. AccelerationBased exploratory observed peak inferred torque .5000304914995026 Nm and force3.0000112876290155 N across N, within candidate cap tolerance; not promoted to approved model. Both enum values verified. Explicit pair integrated each signed rate approximately +/- .3, reset preserved rates within analytic tolerance, no native motor configured. These results establish fixture-level inferred motor effort, not native reaction measurement, exact zero motor effort or universal motor limit enforcement. Tiny residual may include float32 integration/constraint numerical error. No raw API used.

PH04.3 accepted in bounded native target/effort and paired-effect scope. Choose explicit paired effort as first candidate for PH04.4 because known admitted effort avoids needing unverified native servo feedback. Native ForceBased servo remains qualified only for tested isolated control/effort cases; no powered grant admission from target speed alone. PH04.4 must independently justify total-variation bound including disturbance and constraint effects, distinguish sign-separated work, validate scoped grant and settlement with actual native stepping. If no defensible bound, record BLOCKED rather than infer one from samples. PHY-A10/11, public implementation and Q02 remain open. No production changes.
