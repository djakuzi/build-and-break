---
name: platform-bridge
description: 'Use for Core browser capabilities, scheduler, input adapter, storage, media, audio, renderer or transport technical ports; not native desktop/mobile bridges, Game rules or Match wire semantics.'
---

# platform-bridge

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to apps/client/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Implement or review browser-only neutral capability and resource boundaries with actual readiness, bounded ownership and cleanup. No Electron, Capacitor or native SDK scaffold.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../apps/client/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [Core owner](../../../../docs/apps/client/architecture/sections/core-flow.md)
- [Input capability](../../../../docs/apps/client/architecture/sections/input-flow.md)
- [Browser IO](../../../../docs/apps/client/architecture/sections/storage-flow.md)
- [Media/graphics/audio](../../../../docs/apps/client/architecture/sections/presentation-flow.md)
- [Composition and cleanup](../../../../docs/apps/client/architecture/sections/app-lifecycle.md)
- [Neutral transport](../../../../docs/stages/07-networking/06-transport-abstraction.md)
- [Actual browser gates](../../../../docs/apps/client/projectSetup/sections/verification.md)

## Workflow

1. Identify actual browser capability, technical owner, consumers, injected environment/config and permitted WP. Reopen exact tool contract and actual API/dependency availability.
2. Separate probe, permission, actual initialization and readiness; define typed failures, bounded inputs, cancellation/generation, acquire/release and partial cleanup.
3. Select narrow public tool entry; keep browser/SDK object and private adapter in owner. No Core import of App/Match/Presentation/Game/Engine/Config/Assets; compose through injected ports.
4. Implement or review explicit lifecycle, no import effects; register cleanup at acquisition, discard/release stale async completion, avoid duplicate listeners or unbounded queues.
5. Verify actual capability and failure under browser conditions, use test adapter for independent bounded logic and fault injection only; report unsupported variants.

## Invariants

- Browser-only runtime; no native bridge or backend assumption, no global service locator, implicit room/audio/context or hidden timers.
- Actual browser event confirms fullscreen/pointer lock; monotonic external time distinct from Game tick; one input owner, native semantic activation not doubled.
- Storage technical IO does not define Game/Blueprint policy; tx request != commit; media lease ownership distinct from consumer state.
- Transport adapter neutral bounded bytes and observed endpoint; only private web adapter imports SDK, Match owns protocol/authority. No provider activation without approved profile.

## Verification and handoff

Run root `npm run typecheck:client`, `npm run architecture:check`, `npm run test`, `npm run check`, `npm run test:e2e` where applicable. Verify isolated instances/import traps, denial/abort/late result, actual lock/resize/IDB/WebGL/audio/transport behavior selected by task and cleanup counts. No faked capability PASS. Record actual browser, version, config, oracle, exits and limitations.

## Related skills

- [match-architecture](../match-architecture/SKILL.md) — Session/transport consumer.
- [visual-asset-design](../visual-asset-design/SKILL.md) — Authored resource inputs.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
