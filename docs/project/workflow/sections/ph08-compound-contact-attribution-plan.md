# PH08 — Bounded compound contact attribution experiment

**PASS — bounded contact attribution; angular-moment attribution remains BLOCKED.** Executed on exact base `7679ba18e1c72871c4393148f3fac6fc15fb0bae` with pinned Rapier 0.21.0, Node 24.23.0, npm 11.21.3, Playwright 1.65.2 and Chromium 159.0.8154.6. Workflow `49433376967` completed SUCCESS. Actual public-only Node and Chromium runs each passed 36/36 assertions, 420 physics substeps, six worlds, zero failed cases, zero cleanup errors, zero remaining owned worlds, zero browser page errors and zero external requests. Strict Game TypeScript diagnostics and platform-source exclusions both empty. Root six-stage quality gate passed.

## Frozen setup and observed results

Fixed floor center y=-0.5 m, half extents (4,0.5,4) m; moving compound two unit cubes, local x=-1,+1 m, density 2 kg/m³ each, initial origin (0,0.6,0), velocity (0,-2,0) m/s, zero gravity, no sleep, both collision/solver masks 1, existing adapter friction and restitution zero. Measured mass 4 kg and local COM zero. Substeps N=1/2/4, two collider/body registration orders, six worlds and 30 logical ticks per world. 36 assertions per environment in the accepted contact attribution run; 42 diagnostic assertions in the follow-up probe, 420 physical substeps per environment.

| Substeps | Registration | Sum normal impulse (N·s) | Measured Δp_y (N·s) | Absolute residual (N·s) |
|---:|---|---:|---:|---:|
| 1 | floor first | 8.664783 | 8.664784 | 0.00000039 |
| 1 | compound first | 8.664783 | 8.664783 | 0.00000057 |
| 2 | floor first | 8.664722 | 8.664721 | 0.00000099 |
| 2 | compound first | 8.664721 | 8.664721 | 0.00000030 |
| 4 | floor first | 8.538391 | 8.538391 | 0.00000035 |
| 4 | compound first | 8.538412 | 8.538412 | 0.00000011 |

Node and Chromium results matched for all six conditions. Each child collider had positive normal impulse observations. Per-child scalar force magnitude integrated over dt agreed with the respective manifold normal impulse within frozen tolerance. Batch/manifold copies remained retained after world disposal; stale world reads rejected. No raw Rapier handles or private SDK API were used.

The solver did not split contact impulse equally: at N=1 left/right were 3.704317 / 4.960466 N·s. This is recorded rather than normalized away. The final body also acquired nonzero angular velocity (about 0.1054 rad/s at N=1), so this experiment does not claim zero torque or a validated contact moment. Registration order was tested for each condition; exact equal-result invariance across N is not claimed.

## Angular-moment closure probe — INCONCLUSIVE

The first follow-up attempt compared moments reconstructed from manifold collider-local contact points and normal impulses with angular momentum from the analytic inertia tensor and measured angular velocity. Linear impulse vector closure passed; all six moment closures failed. A diagnostic rerun [CI 49436149044](https://github.com/djakuzi/build-and-break/actions/runs/49436149044) passed execution in Node and Chromium, recording pre-step, midpoint and post-step transforms. Pre-step was closest but still outside the frozen tolerance:

| N | Pre-step residual norm | Midpoint residual norm | Post-step residual norm |
|---:|---:|---:|---:|
| 1 | 0.001740 | 0.001969 | 0.002549 |
| 2 | 0.000871 | 0.000973 | 0.001256 |
| 4 | 0.000219 | 0.000299 | 0.000512 |

For the first impact manifold of each child, the adapter exposed two geometric points but four solver points. The arrays have no documented one-to-one association, and the per-geometric-point normal impulses cannot safely be redistributed over four solver points. Node and Chromium diagnostic observations matched; strict compilation, root six-stage gate, 454/1362 reference checks and cleanup passed. Residuals are not a basis for tolerance widening. The current seam does not provide sufficient point/impulse correspondence to claim angular-moment attribution; keep T1 supported cantilever and T3 supported lever BLOCKED. The exact-source diagnostic rerun is [CI 49436685385](https://github.com/djakuzi/build-and-break/actions/runs/49436685385), and the upstream API reason is documented in [PH08 solver contact API gap](ph08-solver-contact-api-gap.md). An isolated alternative fork probe [49438962471](https://github.com/djakuzi/build-and-break/actions/runs/49438962471) did not close the moment gap and was not adopted.

## Impact-moment diagnostic method

The probe transforms each manifold's child-local geometric contact point into the body frame using the authored child offset, applies the canonical pair-normal impulse to the dynamic endpoint, and sums moment impulses about measured world COM. The independent angular-momentum oracle uses the analytic local inertia tensor for the two 2 kg unit cubes: diag(2/3, 14/3, 14/3) kg·m², rotated by measured body quaternion and multiplied by measured angular velocity. Frozen component tolerance is absolute 1e-4 plus relative 1e-3 N·m·s. This reconstruction did not close and is diagnostic only; it is not accepted as a point-wrench or solver-point mapping contract. The separate `solverPointsWorldMeters` array remains unpaired and is never indexed against geometric points.

## Disposition and limitations

**PASS:** bounded public attribution of geometric normal impulse to two distinct child collider tokens and vector linear-momentum closure. **BLOCKED:** contact moment attribution; geometric points and solver points are independent arrays with different observed counts, and the current public seam does not map each applied impulse to its actual solver point. Scalar force integral is corroboration, not an independent momentum oracle.

**NOT QUALIFIED:** PH08 T1 supported cantilever, T3 torque/contact moment, general multi-contact load attribution, motor reactions, CCD, sustained support, stress/strength or release physics. No Q02/Q03/M02/Q15 closure. This is not a native gameplay or performance benchmark.

## Initial infrastructure failure

The first workflow attempt `49360625156` failed before executing physics because the qualification workflow addressed the WASM artifact at the wrong package path. Corrected the path to `@dimforge/rapier3d-compat/dist/rapier_wasm3d_bg.wasm` and added exact SHA-256 checks for `dist/rapier.mjs` and the WASM binary using the existing private SDK manifest hashes. No production, dependency or lockfile changes. The corrected run `49433376967` passed all steps, including exact package artifact identity, actual Node/Chromium experiment, root quality gate and cleanup.


### Follow-up diagnostic run — exact source

The follow-up diagnostic is recorded separately from the original 36-case acceptance. It adds vector-valued linear impulse closure and finite pre/mid/post contact-point frame diagnostics, bringing the denominator to 42 checks per environment. It does not assert angular-momentum closure. No claim about PH08 T1 cantilever or general supported T3 lever is inferred.
