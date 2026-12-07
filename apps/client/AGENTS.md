# Client — agent instructions

Scope: apps/client/ and Client-owned docs, tests, skills and contracts. Root [AGENTS.md](../../AGENTS.md) applies. Read [Game instructions](../../game/AGENTS.md) when consuming/changing its public contracts and any other affected owner. Owner-local paths relative to apps/client/; documentation and cross-owner paths relative to repository root when named in prose.

## Route the task

- [Client architecture](../../docs/apps/client/architecture/index.md), [App](../../docs/apps/client/architecture/sections/app-flow.md), [Core](../../docs/apps/client/architecture/sections/core-flow.md), [Input](../../docs/apps/client/architecture/sections/input-flow.md), [Match](../../docs/apps/client/architecture/sections/match-flow.md), [Presentation](../../docs/apps/client/architecture/sections/presentation-flow.md), [Storage](../../docs/apps/client/architecture/sections/storage-flow.md), [Setup](../../docs/apps/client/architecture/sections/app-lifecycle.md).
- [Client code](../../docs/apps/client/code/index.md), [Interface](../../docs/apps/client/interface/index.md), [UX review](../../docs/stages/04-ui-ux/18-ui-ux-review.md), [Art Direction review](../../docs/stages/03-art-direction/16-art-direction-review.md); read applicable actual components and UX/ADD decisions before UI work.
- [Actual setup](../../docs/apps/client/projectSetup/index.md), [Verification](../../docs/apps/client/projectSetup/sections/verification.md).
- [Stage7 integrated networking](../../docs/stages/07-networking/48-complete-network-integration.md), [exact protocol registry](../../docs/stages/07-networking/49-complete-protocol-and-public-contracts.md), [explicit corrections](../../docs/stages/07-networking/52-networking-architecture-review.md); required for shared/network tasks.

| Skill (canonical under .ai-core/client/skills/<name>/SKILL.md) | Use |
| --- | --- |
| [match-architecture](../../.ai-core/client/skills/match-architecture/SKILL.md) | Session/runner/intent/authority/sync |
| [platform-bridge](../../.ai-core/client/skills/platform-bridge/SKILL.md) | Browser tool/capability/lifetime, not native bridge |
| [ui-ux-design](../../.ai-core/client/skills/ui-ux-design/SKILL.md) | User scenarios, screens, Shared UI, accessibility |
| [ui-animation](../../.ai-core/client/skills/ui-animation/SKILL.md) | Functional motion/transitions and comfort |
| [visual-asset-design](../../.ai-core/client/skills/visual-asset-design/SKILL.md) | Authored assets, manifests, provenance, resource budget |
| [visual-review](../../.ai-core/client/skills/visual-review/SKILL.md) | Actual rendered artifact and viewport review |

F08.7 creates the six canonical files; direct canonical read if discovery unavailable/stale, with owner docs. No provider loading is claimed. Skills never grant permissions.

## Non-negotiable boundary

main.ts bootstrap composition distinct from App.vue. App UI/feature/store/domain and Shared; Core generic browser infrastructure with injected neutral config; Match owns session/Game lifetime, runner/semantic intent and read models, protocol/authority/sync; Presentation visual/audio mapping and lifetime; Config/Assets passive leaf roles. Follow [exact matrix](../../docs/project/architecture/sections/module-boundaries.md) and 6.3 App matrix. No Client→Engine. Match→Game exact public API, no App or SDK import; Presentation Game type-only, no runtime Game or Match/App import. App→Game type-only until explicit pure leaf allowlist exists; no Game/SDK objects in Pinia, direct Presentation access or semantic rule duplication. Core no reverse imports of Config/Assets/Game or business modules; transport SDK private Core web adapter only. Feature peers and feature→overlay forbidden, Shared generic, domain pure, setup/store read-only binding and owned projections. No broad service locator, duplicate input, import IO or speculative package.

Web-only desktop browser MVP. No Electron/Capacitor/native SDK, provider activation or backend assumption. M00 only static Vue App/main; actual code/config, not projected tree, determines current behavior. No router/renderer/network dependency assumed installed. Root commands only.

Solo one Full Game direct public calls, no room/relay/ICE/transport/codec. Shared Host one Full authority/runner; local and remote Player Limited, identical encoded deferred path, no shared mutable Full handle. Stage7 exact registry/phase/observed endpoint/lease/scope and resource guards cumulative, unclosed leaves fail closed. No client canonical mutation, prediction/extrapolation or lag rewind baseline. No hidden release tick, replay accepted work, rollback, automatic Solo fallback or fabricated result. Neutralization proof and safe activation barriers required, otherwise stop/end. No secrets in URL after invite intake or in routes/store/logs. Provider profile requires actual approval and native evidence; no default relay/TURN or automatic SDK fallback.

Input cancel/fresh press, exactly one terminal per started participant, no native/custom duplicate activation. Preserve originating semantic read context and generation. Presentation scoped read-only data, no hidden state, advisory picks/preview, independent visual/audio resource leases and actual cleanup, context loss and stale result guards. App desired/effective/persisted settings distinct; Blueprint persistence separate Game state, no automatic full-world save. Use approved UX/ADD, semantic tokens, localization and accessibility; actual feedback distinct pending/admitted/committed/unknown; animation never determines Game success. No unlicensed asset or invented screenshot/conformance claim.

## Execute and verify

Root `npm run typecheck:client`, `npm run typecheck:tests`, `npm run architecture:check`, `npm run architecture:check:actual`, `npm run test`, `npm run check`; separate `npm run test:e2e`, `npm run build`, `npm run artifact:check`, `npm run artifact:inventory` as applicable. Actual strict graph BLOCKED at M00; scoped Chromium/static PASS inherited only. Use actual browser/native SDK/WebGL/audio/IDB evidence for those claims, normal and negative owner tests, teardown counts, independent oracles. Actual two-computer evidence separate from Solo/Local harness; no unsupported provider or capability claim. Check SFC/type/dynamic/import graph, actual visual artifacts with viewport/state, keyboard/focus/contrast/reduced motion and translation. Report missing evidence, actual command exits, exact scope and candidate; never weaken gates.

Sources: [ARCH-DOC11](../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md), [6.3 matrix](../../docs/stages/06-architecture/03-module-and-dependency-architecture.md), [CF/Q11](../../docs/stages/08-roadmap/17-client-and-presentation-foundation.md).
