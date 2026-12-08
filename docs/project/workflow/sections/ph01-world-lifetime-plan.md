# PH01.3a — Runtime readiness and world-local body/collider lifetime

**Status:** bounded implementation child PASS, PH01 parent OPEN. See [actual qualification evidence](ph01-world-lifetime-evidence.md). Engine Physics / Verification. Input branch 859206ff41ddaaba5cd735fa16ab3e08ab0d8898, tree 4d8ed51eaafab0e9896faa1e9a92835b52f894ee; main 9cf22e3f272601ce7fe171282119a47bcbfb95f8. Stage11 IT03 M02, S06, PHY-A01/A02 partial, ARCH-PHY02–05/25/26, ARCH-PHYR07/08/14, TS-PER06/09. Remote only. No competing writer. Root, Engine, Game instructions and Engine skill reviewed. Public @engine and @game remain unchanged.

Sources: [6.8](../../../stages/06-architecture/08-physics-architecture.md), [8.11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [8.25](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [qualified private boundary](ph01-f10-compiler-integration-evidence.md).

## Scope

Keep exact private source and generated pair and sole internal consumer. Extend neutral fixture with explicit per-execution-context readiness (uninitialized/pending/ready/failed), concurrent deduplication, terminal failure in same context; retry requires replacement execution context, no automatic retry. No implicit init or world creation on import. Create world synchronously only after ready. Independent worlds, ready/faulted/disposed, zero gravity, fixed dt 1/60, fixed/dynamic bodies with x-axis initial position/velocity, ball collider density1. These are bounded qualification operations, not general public descriptor/Math API. Validate finite fixture-range numbers, reject malformed or foreign/stale/wrong-kind tokens by exact identity before native calls. Frozen distinct typed token objects with kind only, no raw handle; structural forgery rejected at runtime. Live forward/reverse maps; no tombstones; body removal cascades colliders, explicit collider removal, native counts checked. Invalid request leaves healthy world unchanged; unexpected native or integrity error faults world and prevents operations. Dispose once even after fault; release maps and never free borrowed wrappers; native cleanup failure observable, no retry of uncertain free. Partial acquisition cleanup tested via controlled fault injection separately from actual native positive scenarios. Preserve existing createWorld qualification interface as a thin adapter using the same actual owned-world path.

No public API, joint, snapshot, full Math, event queue, query or mass-policy claim in this child. PH01.3b must extend joint/restore and public contract with explicit review; PH01.4 full acceptance remains. No package/lock, graph rule or dependency change; reuse previous exact private compiler qualification. No production service activation.

## Exact write leaves

- `engine/src/physics/backend/rapier.adapter.ts`
- `engine/src/physics/backend/rapier.generated.js`
- `engine/src/physics/backend/rapier.generated.d.ts`
- `engine/src/physics/backend/qualificationWorld.ts`
- `engine/tests/qualification/ph01WorldLifetime.mjs`
- This task packet and `docs/project/workflow/sections/ph01-world-lifetime-evidence.md`
- Temporary workflow only: stage11/ph01-hosted-verification, .github/workflows/ph01-native-qualification.yml. No merge to main.

## Oracle

Actual pinned vendor/compiler, exact fresh generated pair, prior boundary controls; actual Node/Chromium: no import readiness, reject before ready, same concurrent promise, independent initial worlds, analytical x displacement 60 steps at 1/60s tolerance0.0002m, foreign and forged references, wrong-kind, body cascade, explicit collider removal, replacement token distinct (native handle reuse not assumed), disposed/stale rejection, survivor and owned logical counts. Negative invalid descriptors leave state/counts intact. Type discrimination via independent consumer TypeScript compile. Fault injection must be labeled separate from real native evidence, test terminal init failure and partial acquisition cleanup only through disposable instrumented source with exact intended substitutions. No fake native heap/leak measurement. Root check, actual architecture, prior integrated boundary, F09, build/E2E/artifact regressions and byte identity required. Preserve previous failures. No PHY-A01/A02 or PH01 pass until joint/restore/public and final evidence. No main integration.

## Observed disposition

Final hosted run 47959324221 succeeded with 20 command gates exit0, Node/Chromium 39/39 each, 5 injected-failure orchestration scenarios, distinct type rejection and all applicable F09/SDK boundary/static regressions. See [actual evidence](ph01-world-lifetime-evidence.md). PH01.3a DONE in the isolated branch only. PH01.3b joint/snapshot restoration and public contract review remain pending; no PHY-A01/A02 or PH01/Q02 acceptance. Main unchanged.
