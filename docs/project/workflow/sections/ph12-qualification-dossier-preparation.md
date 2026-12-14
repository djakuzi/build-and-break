# PH12 — Scoped physics qualification dossier (preparation)

**Disposition: HOLD / NOT_RUN for actual PH12 and PHY-A22.** Stage11 / IT03 / M02 / Q02 / Q03. Documentary evidence reconciliation only at main `86b15242199ac0449ed605e9e72b3d3aad590a19`, 2026-12-13. No gate closure, independent human review, production change or execution lease. Historical scoped results do not prove current aggregate qualification.

## Source and evidence policy

[8.11 sections 2, 10 and 11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md) defines PH01–PH12, 23 hard edges, PHY-A01–A22 and required tiers. [Change control](../rules/changeRule.md) retains exact reviewed material decisions. Q02 requires applicable actual PH01–PH04 evidence; Q03 requires Q02 and PH05–PH12 including native load attribution, continuity, fault behavior and preliminary scaling. Documentary or analytic evidence alone cannot satisfy missing A/I/E/F/B tiers. Retain all failed observations and scope limitations.

## Assertion-by-assertion evidence index

Historical results below are transcribed from retained acceptance records and CI evidence, not fresh execution on this baseline. PASS_SCOPED denotes a previously accepted bounded fixture, not a full risk-family pass. PARTIAL and NOT_RUN do not satisfy the aggregate gate. Tier codes are copied from 8.11.

| Assertion | Package | Required tier | Disposition | Retained evidence / remaining limitation |
| --- | --- | --- | --- | --- |
| PHY-A01 | PH01 | A/I/E | PASS_SCOPED | [PH01 acceptance](ph01-final-acceptance.md): real independent worlds and neutral boundary; exact bounded profile only |
| PHY-A02 | PH01 | I/F | PASS_SCOPED | [PH01 acceptance](ph01-final-acceptance.md): stale/foreign/recycled handle rejection; broader ownership unproved |
| PHY-A03 | PH02 | U/P/I | PASS_SCOPED | [PH02 acceptance](ph02-final-acceptance.md): analytic frame and finite validation; not general Math |
| PHY-A04 | PH02 | I | PASS_SCOPED | PH02 unit-cube mass, COM, full tensor and massless sensor; arbitrary geometry unqualified |
| PHY-A05 | PH02 | I | PASS_SCOPED | PH02 direct collider query; original World query failure retained, Game part/role mapping deferred |
| PHY-A06 | PH03 | I/P | PASS_SCOPED | [PH03 acceptance](ph03-final-acceptance.md): one force/impulse at N=1/2/4; no general tick scheduler |
| PHY-A07 | PH03 | I/F | PASS_SCOPED | PH03 copied observation, units and injected faults; no per-point/body force attribution |
| PHY-A08 | PH03 | I | PASS_SCOPED | PH03 filters, gravity, freefall and wake; no general compound or Game field mapping |
| PHY-A09 | PH04 | I | PARTIAL | [C2 disposition](https://github.com/djakuzi/build-and-break/issues/2#issuecomment-7635599350): passive constraints integrated; full motor/force capability not established |
| PHY-A10 | PH04 | I/F | PARTIAL | [C3 handoff](https://github.com/djakuzi/build-and-break/issues/1#issuecomment-7635630056): ideal energy arithmetic 1052/1052, no actual native work bound |
| PHY-A11 | PH04 | I/B | PARTIAL | C3 handoff retains mixed CCD 271 PASS/12 FAIL and 0.0442 m penetration vs 0.01 m criterion; solver envelope incomplete |
| PHY-A12 | PH05 | P/I | PARTIAL | [PH05 acceptance](ph05-final-acceptance.md): projected graph and registry bounded PASS, live semantic authority/native association open |
| PHY-A13 | PH06 | I | NOT_RUN | [PH06 reference CI](https://github.com/djakuzi/build-and-break/actions/runs/49102720669): 172 checks shared A13/A14; native split and stale refs unproved |
| PHY-A14 | PH06 | I/F | NOT_RUN | Same PH06 reference suite, native merge/admission and pre-mutation rejection unproved |
| PHY-A15 | PH07 | I | NOT_RUN | [PH07 reference CI](https://github.com/djakuzi/build-and-break/actions/runs/49103338233): 83 checks; actual remap, grant and custody unproved |
| PHY-A16 | PH08 | I | PARTIAL | [PH08 acceptance](ph08-final-acceptance.md): projected load evaluator, actual bounded freefall T2; T1/T3 attribution open |
| PHY-A17 | PH08 | U/P/I/B | PARTIAL | PH08 cycle solver and residual checks; complete native attribution and benchmark open |
| PHY-A18 | PH09 | I/F | NOT_RUN | [PH09 reference CI](https://github.com/djakuzi/build-and-break/actions/runs/49103909123): 79 checks; actual damage and coherent tick consequence unproved |
| PHY-A19 | PH10 | I/F | NOT_RUN | [PH10 reference CI](https://github.com/djakuzi/build-and-break/actions/runs/49104544961): 79 shared A19/A20 checks; actual native fault/custody unproved |
| PHY-A20 | PH10 | I/F | NOT_RUN | Same PH10 reference suite; trusted native bytes, association, continuation at 1/30/120 unproved |
| PHY-A21 | PH11 | B/I | NOT_RUN | [PH11 reference CI](https://github.com/djakuzi/build-and-break/actions/runs/49105242121): 41 checks; actual measured workload, peak and live-resource observations absent |
| PHY-A22 | PH12 | PLAN/A/I | NOT_RUN | This index is PLAN preparation only; full physical fixture and dependent evidence absent |

Count: 22 distinct assertion IDs; 8 historical PASS_SCOPED, 6 PARTIAL, 8 NOT_RUN. These categories are dossier-local and do not replace canonical status records. Reference CI counts are suite counts, not counts of passing mandatory assertions: 172+83+79+79+41=454 distinct named reference controls across the five packets. Repeats and shared assertion suites are not additional independent controls.

## Critical unresolved path

- PH04.C2 integrated bounded passive capability: [clean run 48878817691](https://github.com/djakuzi/build-and-break/actions/runs/48878817691), 60/60 gates, 55/55 selected historical report matches. One-time C2 separate-human-review exception expired.
- PH04.C3 alternative artifact: A01–A03 PASS, A04/B01 PARTIAL; [B02 initializer](https://github.com/djakuzi/build-and-break/issues/1#issuecomment-7670503611) bounded ACTUAL PASS only. C01/C02 50 native cases NOT_RUN. [PR14](https://github.com/djakuzi/build-and-break/pull/14), exact head ba852e8b2cab1096f58d8be32a6f1234d598ba71, disabled launcher. Required exact material disposition remains outstanding; no general authorization follows from earlier exceptions. Jolt is not production solver; Rapier remains pinned.
- Even C01/C02 PASS would not establish full native joint/work/CCD capability. Preserve separate physical oracles, failure observations and exact approved bounds.
- Actual PH06 requires PH03/PH05 and Q02; PH07 requires PH04/PH06; PH09 requires PH07/PH08; PH10 requires PH06/PH07; PH11 requires PH04/PH06/PH08/PH10. PH12 requires PH09/PH10/PH11 and closure of applicable mandatory PH01–PH11 evidence.
- PH08 partial native attribution, PH05 live semantic mapping and all subsequent actual fixtures remain explicit gaps. Do not equate synthetic timings with benchmark evidence or allocation high-water with native live custody.

## Stop/go and handoff

HOLD Q02/G5-small, Q03/G5-structure and M02; Q15 remains separate and open. No dependent Q04/Q09/Q12 exit on this dossier. No release, solver selection, provider activation or new performance cap. Independent semantic/transport investigation is permitted only within applicable reviewed scope.

Before actual PH12 review, bind every assertion to exact source/fixture/runtime, command, expected oracle and observed raw evidence, with explicit supported and unsupported cases, retain negative results, verify applicable tiers and dependency closure, and obtain required reviewed dispositions. Recheck current source against historical evidence; this snapshot does not establish evidence freshness on later code. A final stop/go decision is a separate reviewed action. No duplicate reference execution without a new hypothesis.
