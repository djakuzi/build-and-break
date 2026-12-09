# PH08.4K — Actual production load qualification evidence

**Status:** PASS — bounded owner-local production loads and native freefall replay, not full PH08 or Q03 closure. [Frozen plan](ph08-production-load-qualification-plan.md), [execution lease](ph08-production-load-execution-plan.md). Work candidate c8e2765501808a82d7d2a41abe74da01ab8d5047, documentary head ca187f3991395292191a6ee50c9003da53e88bb4, isolated hosted commit 2970398de088e578ad0886b2f466d3132f7394b6. [Run 48207746844](https://github.com/djakuzi/build-and-break/actions/runs/48207746844), job147975805590, first attempt completed SUCCESS including post steps. Remote-only evidence; no local worktree assertion. No source change, retry, tolerance change or skipped required case.

Pinned environment PASS (Node24.23.0/npm11.21.3, locked npm ci, Playwright Chromium159.0.8154.6). WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. Private projection prerequisite PASS; strict compiler PH08_PRODUCTION_TYPES diagnostics=[], platform=[]. Actual runner exit0 and disposition PH08_OWNER_LOCAL_PRODUCTION_AND_BOUNDED_FREEFALL PASS. Node and Chromium each30 historical mathematics +24 direct contract +18 native cases PASS =144/144, ordered flags equal, failures=[]; browser errors/external=[]. Seven actual native steps and three worlds each, ownedRemaining=0, cleanupErrors=[]. Scratch cleanup completed by runner finally.

## Observed math and native values (both environments)

| Fixture | Objective | Maximum force residual N | Maximum moment residual Nm |
| --- | ---: | ---: | ---: |
| T1 cantilever | 1443.5415000000003 | 0 | 1.7763568394002505e-15 |
| T2 synthetic freefall | 0 | 0 | 0 |
| T3 couple | 144 | 0 | 0 |
| T3 lever/reverse | 500 | 0 | 0 |
| C1 equal parallel | 4999.999999999997 | 2.842170943040401e-14 | 0 |
| C2 unequal parallel | 1999.9999999999995 | 1.4210854715202004e-14 | 0 |
| C3 triangle/permutation/reversal/translation/isolation | 90.03421749096377 | 1.3535617652607507e-14 | 9.979663786127904e-15 |
| C3 redundant removal | 691.5 | 0 | 0 |
| Singleton zero | 0 | 0 | 0 |
| Native N=1/2 | 1.714728167895043e-13 | 5.85615602233247e-7 | 0 |
| Native N=4 | 2.993965763856053e-11 | 7.7381726057979e-6 | 0 |

Native dt=0.01666666753590107 s in all cases. Acceleration Y -9.810000146403901 for N1/2 and -9.810001934543152 for N4. Measured distal residual force Y and moment Z both -2.928078011166235e-7 for N1/2 and -3.86908630289895e-6 for N4; production cut retained these values, provenance bounded-freefall, quality approximate, no zero substitution. Fixture-local residual adapter, not general native force attribution.

Direct contract successes metadata/provenance, nonrigid isolation and capture isolation objective100, required minus external objective136, all zero residual. Actual negative outcomes: missing part/edge uncertain coverage; stale graph/representation/group/absent group uncertain stale; unsupported coverage/DOF uncertain unsupported; extra/duplicate records, invalid provenance, sparse/accessor records, nonfinite external, residual overflow and anchor envelope rejected invalid; connected part/edge capacity rejected capacity. Historical invalid topology may terminate at genuine graph admission or group adapter; direct cases verify evaluator reasons without mapping. All failures have no loads by test assertion.

PH08.4 bounded production implementation and qualification PASS. Full root lint/format/check/e2e/build/artifact and prior gate regression NOT_RUN in this execution; next PH08.5 exact regression packet and isolated hosted run, remediate actual failures without weakening gates. T1/T3 supported native reactions and motor remain BLOCKED, no live binding/attribution, Damage/P7/P8/P11 integration or performance qualification. Q02/Q03/M02 OPEN, PH06 held. Main unchanged; temporary workflow not integrated.
