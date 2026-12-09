# PH08.2A — Frozen pure load-model experiment contract

**Status:** PREPARED / NOT_RUN. Baseline 5e99351e023037c921298c903569dd177091f443 on stage11/ph08-load-model-work, verified identical before writing. Parent [PH08.1](ph08-implementation-plan.md); normative [8.11 §7](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md). Exact current write leaf this document only. Next proposed leaves game/tests/qualification/ph08LoadModelSubject.mjs and game/tests/qualification/ph08LoadModel.mjs; no production edits. This freezes numerical and fixture policy before any execution, not implementation acceptance.

## Input and output contract

Synthetic complete residual fixture: parts [{id, force:[x,y,z], moment:[x,y,z]}], edges [{id,a,b,kind:'rigid',anchor:[x,y,z],forceScale,momentScale}], reference:[x,y,z], dt, graphRevision, evidenceRevision, complete, dof:'full6'. All residuals are interval-average SI wrenches about reference, not raw observations. dt in (0,1] s; revisions nonnegative safe integers and equal; ids positive safe integers; distinct part/edge identities, no self/dangling edge, connected single group, 1..16 parts, 0..32 edges; rigid edges only. Vectors exactly three finite components; bounds |anchor-reference| component <=10 m, residual component <=10000 N or Nm, scales in [0.000001,10000] respective units. Bounds are numerical fixture envelope only. No raw impulse conversion or evidence collector in this subject. A singleton with zero edges is supported. Input order sorted by IDs; no mutation. Result either {kind:'ok',method:'tree'|'cycle',loads:[{id,force,moment}],objective,maxForceResidual,maxMomentResidual} with copied immutable records or {kind:'invalid'|'uncertain',reason}. Missing evidence, stale revision, unsupported DOF, inconsistent balance or numerical conditioning never yield loads. Invalid shape/capacity is invalid. No fabricated zero success.

## Frozen algorithm and thresholds

Edge a→b denotes wrench on b; on a negative. Let r=anchor-reference. Map anchor wrench to reference by M_O=M_a+r×F. Tree minimum-ID root, iterative traversal, postorder subtree sum; root balance checked. Cycle A is reduced signed incidence with each 6-column edge block mapping scaled y to (F,M_O), row normalization 1 N and 1 Nm. Drop root equations only, use G=A A^T, unpivoted Cholesky; pivot is squared diagonal before square root. Require pivot > 1e-12 * maximum original diagonal of G. Reject nonfinite or zero diagonal. Solve G lambda=b, y=A^T lambda. No regularization. Maximum rows90, columns192, Gram storage8100 numbers, Cholesky8100, A17280; fixed finite loops, Gram dot products <=90*90*192, Cholesky inner products <=90^3, no retry. Full independent residual check all parts, including root. For each force/torque vector norm error <=0.001+0.01*norm(expected). Additionally total group residual norm <=0.001 in each channel. Reference objective sum squared scaled anchor components; compare absolute gap <=1e-10+0.01*abs(reference objective). Report contribution-normalized residual separately if implemented; no denominator zero. Pure oracle tolerance fixed before run. No physical stiffness calibration or native inference.

Independent cyclic oracle: construct equality system by applying unit edge wrenches to endpoints using separate direct arithmetic, then solve the saddle-point KKT system [I A^T; A 0] [y;lambda]=[0;b] by partial-pivot Gaussian elimination, not subject Gram/Cholesky. Reference pivot threshold absolute 1e-12 for ordinary well-conditioned cases; conditioning rejection fixture uses analytic policy, not oracle success requirement. Tree expected values hand-authored; separate endpoint balance evaluator for all successful fixtures. No subject helper imported by oracle except entry function. Compare edge IDs exactly; orientation-aware sign; objective and vector thresholds above.

## Named mandatory fixtures (30 cases per environment)

Defaults: reference=(0,0,0), dt=1/60, revisions=1, complete=true, full6, scales=1, anchors=(0,0,0), IDs ascending. Unspecified residuals zero. All force/moment vectors in SI.

1. T1 cantilever: parts1,2,3 at conceptual x=0,1,2; b1 F=(0,-19.62,0), M=(0,0,-29.43), b2 F=(0,9.81,0), M=(0,0,9.81), b3 F=(0,9.81,0), M=(0,0,19.62); edges1:1→2 anchor0,2:2→3 anchor(1,0,0). Expect F1=19.62Y,M1=29.43Z,F2=9.81Y,M2=9.81Z.
2. T2 freefall: same topology, all residuals zero after inertial cancellation; both loads zero.
3. T3 couple: parts1/2, M1=-12Z,M2=12Z, edge1 anchor(2,1,0); F=0,M=12Z.
4. T3 lever: b1 F=-10Y,M=-30Z; b2 opposites; anchor(1,0,0); F=10Y,M=20Z.
5. T3 reverse: reverse lever edge; expected negatives.
6. C1 equal parallel: b1=-100X,b2=100X, two parallel edges 1→2; expect50X each, zero moments.
7. C2 unequal parallel: same, forceScale1/2; expect20X/80X, zero moments.
8. C3 offset triangle: edges1:1→2 anchor(1,0,0),2:2→3 anchor(1,2,0),3:3→1 anchor(0,1,1); scales (1,2),(2,1),(3,2) force/moment. b1 F=(3,-7,2), M=(2,4,-3); b2 F=(-1,2,5), M=(-4,1,8); b3 exact negative sum. Independent KKT oracle.
9. C3 permutation: reverse part/edge input array order; same outputs.
10. C3 reversal: reverse all edge endpoints; negate each load, objective unchanged.
11. C3 translated: shift reference and anchors by (3,-2,4), unchanged residuals about translated reference; same loads.
12. C3 redundant removal: remove edge3; independent hand cut for resulting tree: edge1=b2+b3, edge2=b3, shift moments at own anchors.
13. singleton zero: one part no edges, empty loads.
14. singleton nonzero: 1N X, uncertain balance.
15. missing coverage: complete=false, uncertain.
16. stale revision: evidenceRevision=2, uncertain.
17. unsupported DOF: dof='scalar', uncertain.
18. inconsistent root: C1 b1=-99X, uncertain.
19. ill-conditioned: C1 forceScale=1e-6 both, momentScale=1e4 both; pivot policy rejects.
20. duplicate part ID, invalid.
21. duplicate edge ID, invalid.
22. self-edge, invalid.
23. dangling endpoint, invalid.
24. disconnected: C1 add isolated part3, invalid.
25. nonrigid kind articulated, invalid.
26. nonfinite residual NaN, invalid.
27. zero forceScale, invalid.
28. zero dt, invalid.
29. capacity: 17 parts before allocation, invalid.
30. immutability/isolation: C3 run twice, assert equal values distinct result/arrays, frozen nested loads, unchanged input.

Each named case counts once, internal assertions not extra cases. All30 mandatory, no skips. Additional cases require explicit pre-run amendment and denominator change. Node and Chromium ordered case names/status flags agree, no bitwise floating point equality required between platforms.

## Execution and evidence

Next write exact subject and runner; inspect existing PH05 harness style before selecting browser entry and scratch ownership. Direct Node command proposed node game/tests/qualification/ph08LoadModel.mjs; browser harness must use same exported case runner with actual Chromium, not simulated DOM. Exact harness command and temporary workflow lease to be recorded before first run. Pinned Node24.23.0/npm11.21.3/Playwright1.65.2, locked install only in authorized environment; local scratch cleanup; zero external browser traffic/errors. Record actual runtime versions, commit, names/counts, exits, residual/objective diagnostics and first failures. Missing environment is NOT_RUN, not PASS. Native T1/T3 attribution, PH04 motor, Q02/Q03/M02 remain open. No production implementation or release.
