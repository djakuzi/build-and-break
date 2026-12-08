# PH04.6D — Powered coupling, precision and grant boundary

**Status:** PREPARED / NOT_RUN. Baseline 8b1eaf212643e661eb978ebcd9f42de61a8bb182. [PH04.6C](ph04-powered-restraint-grant-plan.md), [PH04.6B](ph04-impulse-calibration-plan.md), [recovery review](ph04-feasibility-review.md), [Machines](../../../stages/06-architecture/18-machines-and-mechanical-systems.md), [Energy](../../../stages/06-architecture/19-energy-architecture.md), [roadmap](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md). Engine Physics / Game Machines and Energy fixture, no approved model amendment. Exact write leaves: this document, engine/tests/qualification/ph04PoweredCouplingPrecision.mjs; temporary .github/workflows/ph04-joint-api.yml on existing hosted-verification branch only. Existing PH04.6B/C source unchanged. No production, dependency or main changes.

## Numerical budget review

At fixed pose with centered isotropic bodies and common axis, ideal relative rate r and inverse effective mass H, impulse j: signed work j*r+H*j²/2; positive work from splitting at the zero crossing. If actual path parameters satisfy |j_actual|<=J, |r_actual|<=R, H_actual<=Hupper, the absolute work is bounded by J*(R+Hupper*J). This inequality is conditional on the impulse model and actual parameter bounds. PH04.6C's empirical reserve adds fixed margins; observed small error does not prove a universal WASM rounding bound. For this fixture retain B=(|j|+1e-7)*(|r|+1e-4+Hupper*(|j|+1e-7))+1e-5 J with Hupper6.01 rotary/1.001 linear, actual mass/inertia readback and |r|<=4. Explicitly cap each body's absolute axial rate <=4 as well (relative rate alone cannot bound common-mode numerical error). Check actual finite fixed-pose mutation, momentum, signed work and independent kinetic energy before and after each pair, not after a full substep containing two effects.

Represent fixture grant/reserve in integer nanojoules (1e-9 J). ceil(B*1e9) is a conservative conversion for this bounded floating-point computed value, not proof of B itself. Mechanical cap floor(3*(grantNJ-auxNJ)/4), eta=.75, auxiliary1000000 nJ per enabled device/tick. All counters safe integers; no tolerance on reserve admission, no reuse of reserved headroom within a tick. P7 modeled debit = aux + positiveWork/eta; report actual signed native energy residual separately, including positive residual accumulated by pair. Do not assign residual to heat or silently credit/debit it. If actual deltaK exceeds reserved bound or energy residual exceeds1e-5 J, fail the fixture. The positive residual is an explicitly unresolved numerical accounting quantity, not proof of safe production settlement. Aggregate absolute residual and positive passive solver gain each <=.001 J per world, in addition to prior per-step solver gain<=.01 J. These are frozen experimental diagnostics, not general non-amplification proof.

## Coupling matrix

Three dynamic centered unit cubes density2 (mass2, isotropic inertia1/3), coincident COM/pivot, independent authored rotations +90Z, +90Y, identity, zero initial rates, no gravity/contact/damping/sleep; all joints centered X, set independently rotated local frames as PH04.6B. Chain AB and BC driven, optional passive AC closes collinear triangle; compatible coincident anchors and same free axis, no limit, not a spatial four-bar or arbitrary loop. N1/2/4, two joint kinds, two topologies, two stable operation orders AB→BC and BC→AB; 24 worlds. 60 logical ticks each (30 positive AB/negative BC,30 reversed). Equivalent average effort .5Nm or3N, j=U*actual dt; opposing pairs share B. Fixed per-device grant .2 J per tick, source initial100 J; reserve both grants before effects, prohibit oversubscription. Re-read shared body after first pair; second effect uses actual updated state. Independent scalar oracle for ordered axial velocity increments on all three bodies, full kinetic/momentum before/after each pair and unaffected third body, signed positive/negative work, pose unchanged; wrong stale-rate oracle discriminated when nonzero prior effect. Check joint topology/frame, transverse motion<=.001 and free-axis displacement against current rates over native step (abs1e-4+rel1e-3), finite state, angular/linear rate<=4 and abs coordinate<=2. No hidden native steps. Exact 3360 native steps and 6720 powered pairs across matrix per environment. One source ledger: sum grants<=available store each tick, both independent scopes consumed once, no negative credit, modeled conversion loss and auxiliary tracked separately. Require no unexpected denial in high-budget matrix. Compare order-specific outcomes, not equality across orders/N; record actual work and net solver energy separately. The degenerate coaxial loop qualifies only this restricted geometry if it passes.

## Boundary matrix and stall model

Independent two-body worlds with same centered frames, no limits or contact, initial rates zero, N1/2/4, both joint kinds, three grant caps at B0 rounded to nanojoules minus1, equal, plus1. 18 worlds, one tick per world,42 native steps. P5 grant chosen from analytic initial zero-rate bound via integer ceil(4*capNJ/3)+aux; verify cap readback exactly. First pair denied below, admitted equal/above. Later substeps denied in all cases because unused headroom <=1 nJ; no mutation on denial (compare exact immediate state), passive native steps continue; no reuse. Separate forged/wrong-device/wrong-tick/duplicate/settled controls and oversubscribed-source negative control; no effect on rejection. Expected 12 powered pairs across boundary matrix. Total42 worlds,3402 native steps,6732 powered pairs per environment. All names match Node/Chromium, zero cleanup/browser errors/external.

Analytic stall check for ideal stop reset to r=0 after each impulse: per tick work N*(H/2)*(U*dt/N)^2=H*U²*dt²/(2N), logical dt=1/60. Compare actual PH04.6C modeled hold positive work per 60 ticks to this independent formula for both kinds, signs and N (abs1e-7 J+rel1e-3); auxiliary constant .06 J per 60 ticks. This demonstrates substep dependence, not desired invariance. Do not tune impulse by sqrt(N) to hide stall variation: it changes average effort. Model must later define fixed qualified N and stall-loss policy or provide a separately reviewed invariant alternative. No production approval.

Pinned Node/npm/Rapier/WASM/browser checks from previous workflow. Run PH04.6B and PH04.6C focused regression plus this runner. Preserve failures and frozen thresholds. PHY-A10/11, Q02/Q03/M02 remain open even if this limited fixture passes; full regression and actual CCD recovery required.


## Independent stall scaling comparison — PASS, model limitation confirmed

Recomputed from actual PH04.6C Node/Chromium observations, [CI 48182645939](https://github.com/djakuzi/build-and-break/actions/runs/48182645939), job147889394716. All 24 comparisons (2 joint kinds x 3 N x 2 signs x 2 environments) met the frozen absolute+relative tolerance and constant .06 J auxiliary check. Worst absolute positive-work discrepancy 7.824e-9 J.

| N | Rotary modeled positive work / 60 hold ticks (J), analytic | Linear modeled positive work / 60 hold ticks (J), analytic |
| --- | ---: | ---: |
| 1 | .0125 | .075 |
| 2 | .00625 | .0375 |
| 4 | .003125 | .01875 |

These are positive work values excluding the auxiliary and efficiency conversion terms. The measured values match within tolerance, not independent evidence of actual electrical consumption. With equal equivalent average effort the work scales as 1/N under ideal passive reset at each step. This explicitly rejects N-invariant stall behavior for this candidate. No production loss policy adopted; fixed qualified N and explicit model semantics must be reviewed before integration.

## Hosted qualification checkpoint

Exact candidate 3a98aad856961084e284a91150933147d8a10dfb, disposable workflow 0a53edca912c94df02b3b254bcef415aa13a7f2a, [CI 48183535044](https://github.com/djakuzi/build-and-break/actions/runs/48183535044) in progress at checkpoint. New native matrix and prior regressions not yet verified by this run. No PASS claimed for numerical guard or coupled model. Next action read actual job logs, preserve failures and exact counts; audit emitted format projection if present, with exact rerun after changes. Production model and broader gates remain open.


## Actual coupled qualification — scoped PASS

The checkpoint is superseded by completed [CI 48183535044](https://github.com/djakuzi/build-and-break/actions/runs/48183535044), job147892487233 SUCCESS, exact source 3a98aad856961084e284a91150933147d8a10dfb, workflow 0a53edca912c94df02b3b254bcef415aa13a7f2a. Exact pinned Node24.23.0/npm11.21.3/Rapier0.21.0 Apache-2.0 checks and lock regeneration/install passed, lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d, WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. All three native gates exit0; both environments have identical ordered check names for each runner, no failures or cleanup errors, ownedRemaining=0, browser errors/external=[]; Chromium159.0.8154.6. No format projection emitted for new runner; not a full repository formatting gate.

| Runner | Named checks / environment | Worlds / environment | Native steps / environment |
| --- | ---: | ---: | ---: |
| PH04.6B | 801 | 60 | 140 |
| PH04.6C | 283 | 18 | 6748 |
| PH04.6D | 187 | 42 | 3402 |
| Total | 1271 | 120 | 10290 |

PH04.6D completed all24 coupled worlds and18 boundary worlds per environment. 6720 coupled powered pairs, 12 boundary powered pairs, 30 denied boundary effects without immediate mutation, 3360 stale-rate discriminations in ordered second effect. Both topology/order variants and all N values passed. N4 illustrative initial required reserve: rotary36296 nJ, linear167659 nJ; minus1 denies all4, equal/+1 admits first and denies subsequent3. All actual integer boundary admission assertions passed; this qualifies exact comparisons at fixture scale, not universal physical precision. Oversubscription and token checks are local fixture controls, not production network evidence.

| Worst observed across both environments | Actual | Frozen diagnostic limit |
| --- | ---: | ---: |
| Instantaneous absolute energy residual (J/pair) | 1.223e-7 | 1e-5 |
| Accumulated absolute energy residual (J/coupled world) | 1.952e-5 | .001 |
| Accumulated positive energy residual (J/coupled world) | 9.796e-6 | recorded separately |
| Positive passive solver gain (J/step) | 9.735e-7 | .01 |
| Accumulated positive solver gain (J/coupled world) | 5.540e-5 | .001 |
| Absolute source conservation residual (J/world) | 1.566e-13 | 1e-9 |

Conclusions: sequential fresh-state impulse application supports this restricted three-body coaxial geometry; no claim of general spatial powered loop or production solver. Floating-point signed-work approximation and empirical reserve slack remain unresolved as a universal pre-effect bound. Source settlement uses modeled work, not actual native energy plus residual. Safe integer admission is distinct from float source balance and physical bound. Stall dependence 1/N confirmed; changing N changes modeled consumption even with fixed average effort. No automatic regeneration, no claim of exact heat or zero solver gain. No production authorization. PHY-A10 PARTIAL/BLOCKED pending architecture decision and numerical accounting closure; PHY-A11 CCD BLOCKED, Q02/Q03/M02 OPEN. Full regression not run. Next PH04.6E: compare viable architecture alternatives, freeze bounded numerical accounting proposal and recovery packet for CCD; do not promote a restricted fixture to a general guarantee or silently change approved architecture.
