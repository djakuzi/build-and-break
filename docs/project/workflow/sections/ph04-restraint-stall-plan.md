# PH04.4B — Native restraint, stall and release

**Status:** PASS — native restraint diagnostic only; powered restraint envelope BLOCKED. [Parent](ph04-constraints-motors-work-plan.md), [isolated work evidence](ph04-work-envelope-plan.md), [motor evidence](ph04-motor-effort-plan.md). PHY-A10. Exact baseline 07102690a6dfb01a7271d863676a3aca7b061270. New experiment-only engine/tests/qualification/ph04RestraintStall.mjs. No production change.

## Native fixture and mandatory scope distinction

Actual passive joint limit, not balancing external effort. Equal centered dynamic unit cubes, mass2, inertia1/3, initial coincident COM/pivot and independently rotated full frames as PH04.4A. Typed revolute or prismatic, common world X, no gravity/contact/damping/sleep, no servo, no other constraints. N=1/2/4, solver iterations4, maxCCD substeps1. Asymmetric interval [-.2,.3], initial q=0, rate=0. Apply paired effort +U with U=.5 Nm or3 N, until limit reached. Two directions independently (sign +/-), with limit target .3 or -.2. 60 logical ticks approach, 60 hold, 30 unpowered, 60 reverse/release. Expected 12 worlds and 5880 native steps per environment. No hidden warm-up or step. At every step reset paired aggregate, then apply known signed command, read back pair before stepping; track native settings, counts, finite state, blocked axis motion <=.001, abs(q)<=.5. Record each phase separately; bounded motion assertions at actual final and last30-tick hold window. Hold position error <=.02 rad revolute/.01 m prismatic, relative rate <=.02 respective SI units; approach target same tolerance at tick60. Unpowered last30 ticks remains within same position/rate envelope, native effect readback zero. Reverse must depart original stop by >=.1 in direction toward opposite stop within60 ticks and show signed coordinate change, no requirement to reach opposite stop. Native limit readback before step, joint valid after phases, native counts unchanged. No tolerance widening.

## Accounting and unsupported envelope

For restrained runs do NOT reuse PH04.4A free-axis Dmax or admit a powered energy grant. Limit impulses and stabilization motion are additional solver contributions; no certified bound on total variation through that transition. Native efforts in this experiment are unbudgeted diagnostic inputs only. For each tick maintain separate hypothetical auxiliary-only reservation A=.001 J out of E=.006 J (enabled phases), disabled A=0. Report auxiliary reserve as policy arithmetic, not measured electrical loss, mechanical debit or valid powered authorization. The native diagnostic effort is not authorized by that reserve. Endpoint signed work u*dq and sum(abs(dq)) are observed approximations only; not full mechanical work or reaction. Report positive/negative separately, peak rate, max per-step displacement, sampled variation, and no energy recovery. Do not label near-zero sampled displacement as exactly zero internal work. Assert nonzero hold command actually applied, bounded near-zero movement, and no claim of grant consumption based on stall. No post-step clipping. A power admission preflight rejects real limits, contacts, extra constraints, non-centered lever and unsupported external impulse before any native mutation; pure controls must not be presented as native powered tests. Preserve explicit blocker for general work/limit coupling. If necessary keep PHY-A10 partially qualified, Q02 open, and document architecture review; do not silently relabel mechanical diagnostic as powered stall qualification.

## Evidence

Actual pinned Node/Chromium, matching check names/counts, exact native steps and worlds, all independent cases attempted, zero browser external/errors, all owned worlds independently freed. Full regression later required. Up to two bounded corrective iterations per failure hypothesis. No dependency/config/main change. After results review whether narrower unrestrained powered profile plus fail-closed stall admission satisfies required scope; otherwise record blocker and evaluate reviewed model before production.

## Actual result and capability disposition

Candidate edc87c70bea8557f720e8e518684dd862f0c0989, workflow be30e85e8e488d70d5500dbe6e3311e8bb2f4050, [CI 48122505086](https://github.com/djakuzi/build-and-break/actions/runs/48122505086), job147676613642 SUCCESS. Node and Chromium each200 checks,5880 native steps,12 worlds, failures=[], ownedRemaining0, cleanupErrors=[], browser errors/external=[]. Exact hosted formatted runner applied at e36086d0005b2397dd88cc1f85a0f8f48274d1f8, content readback verified.

| Worst observed metric across environments | Revolute | Prismatic |
| --- | ---: | ---: |
| Settled hold position error rad or m | .000052088902046110164 | 1.1920928966180355e-8 |
| Settled hold rate rad/s or m/s | .012500010896474123 | 0 |
| Hold sampled total variation rad or m | .0008862404825569214 | 0 |
| Hold absolute endpoint work J | .0004431202412784607 | 0 |
| Unpowered settled position error rad or m | 3.953988239602246e-8 | 1.1920928966180355e-8 |
| Unpowered settled rate rad/s or m/s | 9.312657311966177e-10 | 0 |
| Minimum reverse release displacement rad or m | .49999994835424555 | .5000000149011612 |

All phases meet predeclared thresholds. Auxiliary-only arithmetic .18 J per diagnostic world across180 enabled ticks; no measured electrical consumption, no powered authorization, mechanicalDebit=null. Actual diagnostic restraint has nonzero sampled rotary work even in settled hold phase; no assertion of zero internal work. All six unsupported powered admission controls passed. These controls are pure policy checks, not production admission. No universal work guarantee or actual native reaction measurement.

Disposition: PH04.4A isolated work fixture and PH04.4B native restraint diagnostics PASS, PHY-A10 PARTIAL/BLOCKED for powered restraint or coupling. Do not equate independent evidence with joint powered stall qualification. Preserve strict fail-closed admission and explicitly revisit conservative bound/model at PH04.6; cannot close Q02 unless mandatory powered evidence or authorized reviewed scope resolution is established. Proceed to independent PHY-A11 stability/CCD evidence without claiming PH04.4 complete. Main unchanged.
