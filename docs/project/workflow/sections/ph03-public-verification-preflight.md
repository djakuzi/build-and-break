# PH03.5 preflight — public boundary verification matrix

**Status:** PREPARED, conditional; NOT_RUN. This is a test-design document only, not a final interface decision or production write lease. [Parent preflight](ph03-step-contacts-forces-plan.md), [force evidence](ph03-force-substep-evidence.md), [contact evidence](ph03-contact-observation-evidence.md), [gravity evidence](ph03-filter-gravity-evidence.md). Full regression CI 48107080739 remains in progress when authored. Exact candidate contract and executable tests require accepted regression and orientation results first.

## Actual consumer and time seam

At 4ae3b6fcc06307de84685c1a07db952d416a82f0, Engine exports createFixedStep (30/60/120 Hz only) and getNextTick (safe nonnegative integer, overflow returns undefined). Neither schedules physics. Existing game/tests/qualification/ph02PublicGeometryConsumer.ts uses exact @engine imports, native readiness check, independent worlds, wrong profile rejection, frozen token identity, fixture-local owned set and explicit disposal. It explicitly requires PH02 no step/capture. Preserve this test. Any new PH03 qualification consumer may use createFixedStep(60) and getNextTick, but owns its explicit N calls and commits a fixture-local tick only after all succeed. Do not claim production Game P0–P11 integration or introduce a new scheduler.

## Candidate test obligations (names and types deferred)

| Area | Positive evidence | Negative / failure evidence |
| --- | --- | --- |
| Acquisition | ready runtime, independent worlds, chosen N and native dt, explicit queue ownership | before readiness, wrong profile, unsupported N/config; partial acquisition cleanup |
| Descriptor validation | fixed/dynamic admitted shapes, mass/COM, explicit sensor density, copied configuration | invalid numeric fields, NaN/Infinity, malformed discriminants, invalid masks, capacity, unsupported geometry; no mutation before full preflight |
| Identity | distinct frozen technical refs, live reverse mapping, world-local ownership | forged, stale, cross-world and PH01/PH02 refs; no native handles or semantic identity in public declarations |
| Continuous effect | one aggregate replacement per explicit substep, verified force and torque integrals | invalid later component must not clear earlier valid effects; partial native reset/add failure faults world |
| Discrete effect | fixture applies one impulse for N=1/2/4, one committed logical tick | wrong count/double impulse independent oracle; no implicit tick replay |
| Contact observation | copied collision/force/manifold data, actual step/dt, resolved refs, supported orientation | unknown ref, null/nonfinite required values, invalid sample, explicit overflow, no fabricated points/normals |
| Post-step integrity | all data validated before return, independent readonly snapshots of observations | injected failure after real step prevents coherent batch publication; no retry or assumed rollback |
| Lifetime | explicit queue-before-world disposal, retained observation data stable | uncertain release not retried; second owned resource still released; survivor world operational |

## Test design constraints

Validate entire input before first native mutation; expected rejection leaves prior accepted state usable. Unexpected native failure or output integrity error after mutation/step prevents publication and terminally faults the affected world. Keep technical step ordinal separate from Game completed tick; preflight overflow before step. No arbitrary callbacks from caller into the physics solver; bounded copied batch is returned only after completion. No later native event object reads. For exception inside a native drain callback, investigate safe handling without throwing through WASM where possible; use a private recorded extraction error, continue drain without publishing any result, then fault. Actual safe behavior remains to be tested. Limits must count all required records rather than silently truncating. Diagnostic observations can be bounded separately only if omission explicit.

Planned negative tests at the public boundary should distinguish invalid expected input (no state change) from integrity fault (state no longer usable). Disposable actual generated adapter copies for injected faults, exact one-site anchors and proof of actual successful free counts; no claim of actual native heap reclamation or genuine free failure from injected post-free error. Test independent queue and world cleanup attempts, including partial acquisition and failure after step. Verify surviving independent world behavior. Retained copied observations remain readable but their refs do not authorize mutation after removal/disposal. No broad topology support until qualified.

Exact consumer and private compiler closure: compile a positive public-only TypeScript consumer and negative cross-profile/wrong-reference and private import probes, compare declared runtime export list, ensure no vendor/internal/platform names in public declarations. Run actual Node and Chromium, local browser traffic only; compare mandatory fixture outcomes, not promise bitwise determinism. All preceding 31 gates remain mandatory, including expected PH02 zero-step World-query negative control. New public/fault cases and numeric oracles to be frozen in final contract packet before execution. No public/source/config/lock changes in this preflight.
