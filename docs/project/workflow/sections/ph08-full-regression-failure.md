# PH08.5C — First full regression failure and scoped remediation

**Status:** FAIL / remediation required. Exact candidate 0e0f0e703096cfc3d484f5434dc215daebbc827c, isolated workflow fc58bb1840d51829538c43b78ba0bc89383ed292, [run48208337705](https://github.com/djakuzi/build-and-break/actions/runs/48208337705), job147977855145 completed FAILURE. Setup, exact checkout and npm regeneration SUCCESS. [Frozen regression](ph08-full-regression-plan.md). Remote-only evidence; main unchanged.

All41 F10_GATE results observed:39 exit0, format exit1, root-check exit1. Root aggregate typecheck/architecture/lint PASS, format:check FAIL, required Vitest NOT_RUN by fail-fast contract. PH02 expected World-query negative control confirmed, not a capability claim. All three PH08 gates exit0: synthetic Node/browser exits0, native bounded disposition PASS, production disposition PASS 144/144. E2E/build/artifact/inventory/static bytes exit0, advisory npm audit exit0 zero reported vulnerabilities. No final regression PASS claimed; detailed prior gate counts/digests still require acceptance review.

## Exact remediation lease

The hosted read-only Prettier projection reported the following12 paths. Authorize only their exact projected formatted contents from job147977855145, no algorithm, tolerance, fixture, dependency, config or historical baseline changes. Compare each original blob against candidate baseline, verify readback and exact diff; use syntax/token equivalence review where available, then re-run all41 gates with a new pinned checkout. Do not edit historical evidence or suppress formatter. Current write leaf this document only; formatting in subsequent bounded packet.

- `engine/tests/qualification/ph08NativeFreefall.mjs`
- `engine/tests/qualification/ph08ProductionLoad.mjs`
- `game/src/construction/loads/collectLoadEvidence.ts`
- `game/src/construction/loads/evaluateStructuralLoads.ts`
- `game/src/construction/loads/resolveCyclicLoads.ts`
- `game/src/construction/loads/resolveTreeLoads.ts`
- `game/src/construction/loads/structuralLoad.types.ts`
- `game/tests/qualification/ph08LoadModel.mjs`
- `game/tests/qualification/ph08LoadModelSubject.mjs`
- `game/tests/qualification/ph08NativeFreefallConsumer.ts`
- `game/tests/qualification/ph08ProductionLoad.mjs`
- `game/tests/qualification/ph08ProductionLoadAdapter.ts`

PH08.5 remains open. T1/T3 supported native reactions/motor BLOCKED, no live publication/Damage or Q02/Q03/M02 closure. No integration into main until fresh complete regression and documentary acceptance.
