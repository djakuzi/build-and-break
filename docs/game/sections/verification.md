# Game verification and open gates

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Game / Verification; Engine, Match and Client for cross-owner evidence.

## Actual state and command contract

M00 accepted scoped Foundation; at F08.3 revision 364fd3976c463f41f5ff72920c8ec3d4427816ba, game/ contains only compiler/test contexts, no game/src/index.ts or runtime. Actual Game production typecheck NOT_RUN and strict actual architecture BLOCKED by absent Engine/Game source roots; test context and synthetic harness previously qualified. No new runtime tests, npm install or build run during F08.4. Use root actual commands in [verification contract](../../project/code/rules/codeVerification.md): npm run typecheck:game, npm run typecheck:tests, npm run architecture:check, npm run architecture:check:actual, npm run test, npm run check; separate browser/build/artifact where required. No nonexistent command.

## Current F09 and future qualification map

[F09 evidence](../../project/workflow/sections/f09-headless-evidence.md): real independent Game fixtures, copied roster/state/history, fixed logical time, lifecycle, locale parity and actual runtime negative/recovery PASS. Empty-world qualification profile only; no live entity ID allocation, Full Snapshot restore, Limited state or native proof.

| Package / gate | Scope | Status |
| --- | --- | --- |
| F09/Q01 FT-A14–16 | Real public imports, two independent instances, init/step/dispose, no platform/native type leak, locale parity | PASS — bounded F09 profile only |
| PH01–12/Q02–Q03 PHY-A01–22 | Native solver, actual structure, work, load, continuation and failure | PARTIAL — bounded PH01–03, PH05 and PH08 evidence; Q02/Q03 remain OPEN |
| GP01–09/Q04 | Actual narrow normal-control build/test/use/break/improve prototype; no prebuilt substitute | NOT_RUN |
| DC01–12/Q05–Q06 | Exact thin domain leaves, bounded invalid inputs, semantic neutral/revocation and actual fence | NOT_RUN |
| Q09 | Actual scoped projection/replacement, identity/closure and sync feasibility | NOT_RUN |
| HF01–12/Q10 HF-A01–20 | Integrated independent actual Game core, owner contracts/P0–P11, full checkpoint/history and Limited replacement | NOT_RUN |
| Later construction, energy/combat, Solo/Blueprint and shared Arena gates | Exact later work-package assertions and actual integrated player scenarios | NOT_RUN |

Use source register exact package prerequisites/owner/assertions and not this summary as permission. F08.4 documents, M01 still open. No related risk closure inferred. Stage7 two-computer P2P evidence separate, no network initialization in Solo, no source-specific rules.

## Owner scenarios and oracle

- Core/World: independent worlds, stale identity/context, partial init, dispose, capability reject, exact tick/phase, finite and cross-owner mapping.
- Participants/Commands: admitted FIFO and per-command fresh conflicts, bounded queue/release reserve, binding neutral/revocation, scoped outcomes and exactly-once discrete.
- Character/Construction: semantic support/reach/custody, placement/frame/clearance, resource rejection, graph alternate paths and stable identity, actual split/merge and load uncertainty.
- Machines/Energy/Automation: actual bounded effort/work incl disturbance/reversal, no grant reuse/energy creation, route/storage conservation, registered delay/cycles, denied power and stale authorization.
- Damage/Anomalies/Modes: causal observations and condition owner, final graph batch, effective field/forces once, phase and simultaneous result, budget/cost overflow.
- Blueprint/State/Projection: exact revision/local IDs, no runtime payload in Blueprint, all owner continuation, native 1/30/120 next-step, history retention/branch, per-field scoped omission, coherent replacement/fault and no hidden state.

Every owner test uses independent expected oracle, exact fixture/seed/config, bounded negative/fault cases, actual native behavior when needed; no mock substitutes. Record candidate SHA/lock/native artifact/runtime/browser/OS, assertion/qualified risk key, expected tolerance, exact commands/exits/observed data, disposition and limitations. Preserve all original risk records and explicit supersession; no inferred risk closure from source linkage. Candidate numerical budgets are not measurements. Cross-owner tests via public API, local internals only owner tests. Preserve M00 evidence and code/lock.

All 18 GD-MVP decisions, 22 included scope entries, 24 catalog candidates, 14 acceptance criteria, 15 deferred and 5 excluded requirements remain tracked via GDD and 6.42, later individual Roadmap assertions. No implementation completion percentage from documents.

## PH05 scoped actual evidence

[PH05 final acceptance](../../project/workflow/sections/ph05-final-acceptance.md) records 38/38 full regression gates on exact candidate, including 4404+354+4390+4513 named graph checks per Node/Chromium environment, strict compilation, independent BFS and BigInt allocation oracle, exact negative/capacity/exhaustion controls, unchanged baseline client bytes and zero reported architecture issues. No live owner/physics integration, general continuation or complete PHY-A12 runtime claim. Earlier failures and test-only upstream ID/functional controls remain explicit. Q02/PH04 and PH06 held; Q03/M02 OPEN.

## PH08 scoped actual evidence

[PH08 final acceptance](../../project/workflow/sections/ph08-final-acceptance.md) records 41/41 full regression gates on exact formatted candidate, including 30 synthetic, 18 bounded native and 54+18 production checks per Node/Chromium environment (240 fresh named checks in total). Independent analytical/KKT oracle, strict ES-only compiler closure, direct invalid/stale/coverage/unsupported/capacity controls, actual public Engine nonrotating freefall, immutable result isolation and cleanup all passed. PH05 ordered-name digests and 27322 named graph checks repeated unchanged; required Vitest19/19, E2E13/13, baseline static bytes and dependency identity passed. The first 39/41 regression and exact formatting-only remediation remain in the evidence. No general native per-part contact/torque attribution, actual support/motor reaction, calibrated strength, live publication, performance or complete PHY-A16/A17/Q03 claim.

## Source trace

- [2.17 GD-MVP01–18, candidate catalog and scope](../../stages/02-game-design/17-mvp.md)
- [6.42 explicit refinements](../../stages/06-architecture/42-architecture-review.md)
- [6.39 actual verification policy](../../stages/06-architecture/39-testing-diagnostics-and-verification.md)
- [8.10 F09/Q01](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md)
- [8.11 PH/PHY](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [8.12 GP/Q04](../../stages/08-roadmap/12-gameplay-prototype-plan.md)
- [8.13 DC/Q05/Q06](../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md)
- [8.15 Q09](../../stages/08-roadmap/15-state-sync-and-performance-feasibility-plan.md)
- [8.16 HF/Q10](../../stages/08-roadmap/16-game-foundation-and-headless-slice.md)
- [8.27 exact audit obligations](../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md)
- [M00 qualification](../../project/foundation/11-foundation-verification.md)
- [Actual production compiler context](../../../game/tsconfig.json)
- [Actual test context](../../../game/tsconfig.test.json)
