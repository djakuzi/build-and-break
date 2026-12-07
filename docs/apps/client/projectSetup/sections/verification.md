# Client verification and open gates

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client / Verification, with Game/Engine and networking owners.

## Actual versus future evidence

M00 scoped Foundation accepted; Client actual production typecheck PASS, actual Vue bootstrap and Chromium E2E scoped PASS, static production build and artifact scanner/inventory scoped PASS. Engine/Game missing roots: strict actual architecture BLOCKED; actual headless NOT_RUN. These are inherited evidence, not fresh tests on 1c5196f867dab99b0606976f580913d0a5cae559 or F08.5 candidate. Actual two production Client files only. No new dependencies, runtime, browser tests or npm invocation here.

Actual root commands: npm run typecheck:client, npm run typecheck:tests, npm run architecture:check, npm run architecture:check:actual, npm run lint, npm run format:check, npm run test, npm run check; independent npm run test:e2e, build, artifact:check, artifact:inventory. Use root contract; no test:coverage/watch/network script invented. Actual browser context in M00 is hosted Linux/Chromium, no universal compatibility.

## Future qualification

| Scope | Required actual evidence | Status |
| --- | --- | --- |
| CF01–12 / Q11 | Exact Q10/Q06 seam, browser tools/input/media, WebGL2, Presentation, Solo runner, preferences/setup/features and actual regressions | NOT_RUN |
| Q06 | Semantic neutral/revocation and no prohibited step safety | NOT_RUN |
| Transport/infrastructure 8.14 | Actual ordered SDK units, custody/native queues, approved providers and viable route, failure cleanup | NOT_RUN |
| Q09 / 8.15 | Exact authorized projections, actual apply/Delta/ACK anchor and W2 representation limits | NOT_RUN |
| Early shared slice 8.20 and later completion | Actual same encoded local/remote protocol, startup/recovery barriers, two-computer Sandbox/Arena, no Solo substitute | NOT_RUN |
| Full MVP UI/audio/polish 8.23 | Actual normal-control flows, assets/visual/audio/readability/localization/accessibility/hardware evidence | NOT_RUN |

CF source assertions individually retained: actual all-source/declaration/SFC/lazy graph, isolated tool sets/import effect traps, keyboard/chord/context/lock/native activation and neutral safety, manifest/required asset and coalescing cancellation, actual WebGL2/DPR/loss, asymmetric pose/registry/pick and scope discontinuity, Solo direct transport/codec factory trap, 0/1/4 confirmed steps with discrete once, startup cancellation and actual setup/storage/browser regressions. Use exact CF-A register and gate prerequisites, not grouped bullets as completed tests. Actual shared registry variants/schema/limits and safety predicates per 7.49/51/52, including 603/604 correction, 605, barriers, bounded queues, no hidden facts/no prediction. Source-qualified risk IDs; no automatic risk closure or provider approval.

Evidence contract: exact candidate SHA, lock/runtime/browser/OS/hardware and actual capability/config/seed, assertion independent expected oracle, exact command/exit/result, bounded redacted data, owned cleanup counts and limitations. Native browser/SDK/GPU/audio/IDB proof from actual behavior, fakes only controlled logic/fault orchestration. W1–W3 profiles not measured or caps; actual W2 network/CPU/frame/resource gate, not CI hardware extrapolation. Manual UX/accessibility plus actual DOM/visual/audio checks; no conformance claim. No secrets/relay credentials/user data in logs/screenshots. Dist excludes docs/skills/test artifacts; preserve M00 baseline and do not deploy.

## Source trace

- [6.39 verification](../../../../stages/06-architecture/39-testing-diagnostics-and-verification.md)
- [8.17 CF01–12 and CF-A register](../../../../stages/08-roadmap/17-client-and-presentation-foundation.md)
- [8.13 Q06](../../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md)
- [8.14 transport](../../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md)
- [8.15 state/sync](../../../../stages/08-roadmap/15-state-sync-and-performance-feasibility-plan.md)
- [8.20 early shared](../../../../stages/08-roadmap/20-early-shared-vertical-slice.md)
- [8.23 content/UI](../../../../stages/08-roadmap/23-mvp-content-ui-audio-and-polish.md)
- [7.51 network evidence](../../../../stages/07-networking/51-network-testing-architecture.md)
- [7.52 canonical explicit network refinements](../../../../stages/07-networking/52-networking-architecture-review.md)
- [Actual M00](../../../../project/foundation/11-foundation-verification.md)
- [Root command contract](../../../../project/code/rules/codeVerification.md)
- [Accessibility validation](../../interface/sections/accessibility.md)
