# Engine verification and open gates

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. F09 actual Time/headless boundary evidence is available; native and gameplay qualification remains pending.

**Owner:** Engine / Verification, with Game and Client for cross-owner evidence.

## Actual foundation evidence

M00 accepted at d0a061bde58cff11200f7a82df1d343c83295efd. engine/tsconfig.json uses ES2022, types []; test context separately uses Node types. Engine production context NOT_RUN (no production source); Engine test context PASS; strict actual architecture BLOCKED for missing Engine/Game roots. Qualified synthetic boundary/compiler controls and required test runner do not establish actual native/headless behavior. Actual browser qualification only scoped Chromium on recorded hosted Linux. No new commands run in F08.3.

Root commands (see [actual command contract](../../project/code/rules/codeVerification.md)): npm run typecheck:engine, npm run typecheck:tests, npm run architecture:check, npm run architecture:check:actual, npm run test, npm run check; separate browser/build/artifact checks where affected. No new scripts assumed. No Engine SDK installed in actual package manifest; gl-matrix selected design, bitECS and Rapier conditional.

## Current F09 and required future evidence

[F09 evidence](../../project/workflow/sections/f09-headless-evidence.md): actual Engine/Game production and test compiler contexts PASS, actual architecture/declaration closure PASS, real fixed-step fixture tests and seeded forbidden-import rejection/recovery PASS. No native solver or ECS activated.

| Scope | Required observations | Status |
| --- | --- | --- |
| F09 / Q01 / FT-A14–16 | Real public Engine/Game import, init/step/dispose two isolated instances, independent IDs/state/history, forbidden runtime/type closure absent, locale/env independent semantic fixture, no synthetic substitution | PASS — bounded F09 profile only |
| Math | Analytic/property frames, quaternion/matrix/order, finite/degenerate/alias, precision/conversion, COM/inertia independent reference | NOT_RUN |
| ECS | Actual pinned API, independent worlds, stale/foreign token and eid reuse, attach/detach/data/query coherence, growth and remapping, cleanup and license evidence | NOT_RUN |
| PH01–04 / Q02 | Actual WASM Node/browser, shape/query/mass, substeps/forces/contacts and constraints/motor/work feasibility | NOT_RUN |
| PH05–12 / Q03 | Game graph, native merge/split, incident remap, structural load approximation, coherent failure and checkpoint continuation, scoped performance/dossier | NOT_RUN |
| Time / Match | Tick bounds, partition, actual order/one-shot effect, debt/rebase/restore tests at owner boundary | NOT_RUN |

PH01–12/PHY-A01–22 must be individually qualified from exact 8.11 register, not inferred from grouping. In particular PHY-A01–02 independent native worlds/stale refs, A03–05 frame/mass/query, A06–08 step/contact/gravity/filter, A09–11 actual motor/work/stability, A12–18 graph/merge-split/remap/load/damage, A19–20 failure/restore including actual continuation at 1/30/120 ticks, A21–22 scoped measured rebuild and evidence dossier. Preserve the source owner and gate (including Game-owned checks); do not assign all to Engine.

## Evidence contract and blockers

Use real library/runtime tests when proving native behavior; mocks only for orchestration fault injection and pure independent reference logic. Actual dependency resolution and native artifact/license evidence required before use. Validate source and declaration closure, all source files, exact public entries, runtime import, no SDK type leakage; test owner-local internals only, cross-owner via public API. Record baseline/candidate SHA, lock/native WASM hash, OS/runtime/browser/CPU, config/iterations/CCD, exact fixture/seed, ticks/poses/frames/units, independent oracle/tolerance, command/exit, bounded observed data and limitations. No assumed JS methods from upstream Rust API; unsupported behavior blocks affected capability.

Open source risk families ARCH-ENGR, ARCH-MATHR, ARCH-ECSR, ARCH-PHYR, ARCH-TIMER and relevant TS-MA/EC/PE/S risks remain as recorded. Critical examples: world isolation, numeric range/frame, stale token, membership coherence, native disposal, actuator work/reaction, rigid-load approximation, merge/split momentum/energy, snapshot association and next-step behavior. Candidate budgets and W1–W3 are scenarios, not measurements or caps. Actual Q01, Q02/Q03 and release not accepted in F08.3; no risk closed by a documentation change.

## Source trace

- [6.39 ARCH-TEST01–22](../../stages/06-architecture/39-testing-diagnostics-and-verification.md)
- [6.42 critical risk map](../../stages/06-architecture/42-architecture-review.md)
- [8.10 FT-A14–16, F09/Q01](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md)
- [8.11 exact PH/PHY assertion register](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [8.27 audit](../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md)
- [Accepted M00 evidence](../../project/foundation/11-foundation-verification.md)
- [Actual production context](../../../engine/tsconfig.json)
- [Actual test context](../../../engine/tsconfig.test.json)
- [Actual dependencies and scripts](../../../package.json)
