# PH08.2D — Actual focused load qualification evidence

**Status:** PASS — bounded synthetic mathematics only. Stage11 / IT03 / M02 / Q03, WP-PHYS-LOAD-MODEL. [Frozen specification](ph08-load-model-qualification-plan.md), [execution plan](ph08-load-model-execution-plan.md). Exact subject/runner e8b4f07ef3b095f8666647059cb8ac676c81f0e5; execution plan f4632a21a49a5d78a5be8f0bc7b22120bcb4fba1; hosted workflow b222e226a28e7ee509a7129ca559da30b394c544. [Run 48204565698](https://github.com/djakuzi/build-and-break/actions/runs/48204565698), job147965057325 completed SUCCESS; all setup, dual evidence and post-job steps successful. Exact checkout recorded in log; Node24.23.0/npm11.21.3/Chromium159.0.8154.6; package-lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d.

Node and Chromium each30/30 ordered named cases PASS, identical flags and reported observations, failures=[], browser errors=[], external=[]; PH08_GATE_EXITS node=0 browser=0. Browser harness invokes Node run again for comparison, not counted as additional qualified cases. No post-failure changes, tolerance adjustment or skipped mandatory case.

| Observation | Objective | Force residual N | Moment residual Nm |
| --- | ---: | ---: | ---: |
| T1 cantilever | 1443.5415000000003 | 0 | 1.7763568394002505e-15 |
| T2 freefall | 0 | 0 | 0 |
| T3 couple | 144 | 0 | 0 |
| T3 lever/reverse | 500 | 0 | 0 |
| C1 equal parallel | 4999.999999999997 | 2.842170943040401e-14 | 0 |
| C2 unequal parallel | 1999.9999999999995 | 1.4210854715202004e-14 | 0 |
| C3 triangle/permutation/reversal/translation/isolation | 90.03421749096377 | 1.3535617652607507e-14 | 9.979663786127904e-15 |
| C3 redundant removal | 691.5 | 0 | 0 |

All named invalid/uncertain controls and independent KKT comparison passed; immutable result isolation confirmed. No claim of general conditioning guarantee, calibrated material stiffness, worst-case workload timing, native observation attribution or production readiness. Hosted Node20 actions and punycode deprecation warnings nonblocking; no dependency upgrade implied. No root/full regression executed in this focused run.

Next PH08.3 inspect actual PH03 public observations against required force/point/direction/support attribution and explicitly classify unsupported native fixtures. PH04 motor remains blocked, Q02/Q03/M02 OPEN. PH08.2 pure evidence does not close PHY-A16/A17 in native scope. Temporary workflow remains isolated, no main integration or release. Exact write leaf this evidence document only.
