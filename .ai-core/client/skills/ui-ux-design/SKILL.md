---
name: ui-ux-design
description: 'Use for user flows, screen/HUD/panels, design system, controls, localization and accessibility; not gameplay rule changes, network implementation or asset production.'
---

# ui-ux-design

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to apps/client/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Design or implement a bounded Client App scenario against actual approved UX, available Game facts and existing components. Deliver clear operational feedback, not fabricated authority.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../apps/client/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [User flows](../../../../docs/stages/04-ui-ux/02-user-flows.md)
- [UX invariants](../../../../docs/stages/04-ui-ux/18-ui-ux-review.md)
- [Feedback states](../../../../docs/stages/04-ui-ux/15-feedback-and-system-states.md)
- [App layers and stores](../../../../docs/apps/client/architecture/sections/app-flow.md)
- [Input/focus](../../../../docs/apps/client/architecture/sections/input-flow.md)
- [Design tokens](../../../../docs/apps/client/interface/sections/design-system.md)
- [Accessibility](../../../../docs/apps/client/interface/sections/accessibility.md)
- [Localization](../../../../docs/apps/client/interface/sections/localization.md)
- [Component contract](../../../../docs/apps/client/code/rules/componentProps.md)

## Workflow

1. Identify user goal, exact UX scenario and approved MVP, current route/feature and authorized scope. Read corresponding 4.x chapter, actual components and available Match read/intent capability.
2. Specify screen state/flow, primary action, empty/loading/denied/pending/admitted/committed/unknown/recovery paths, and current generation/context. Do not invent missing facts.
3. Use existing Shared primitives and semantic tokens; choose native control or one justified Reka owner, plan responsive layouts, keyboard/focus, translations and reduced motion.
4. Keep feature/store/domain boundaries; draft and local preview distinct from actual semantic state. Compose cross-feature behavior via View/Provider, never peer imports.
5. Review normal/negative user flow using actual evidence or explicitly labeled design artifact; route animation, assets and visual review when relevant.

## Invariants

- App no Engine, direct Game runtime or raw SDK/transport. Match supplies scoped reads/intent; UI cannot grant permission or commit effect.
- Shared generic, domain pure, feature peers forbidden; no giant duplicate Game state. Controlled props/emits and one native/custom activation owner.
- Use approved palette/tokens, redundant cues, visible focus and localized display only; no color-only status, fake progress or animation-dependent success.
- No claim of accessibility conformance or implemented UI from mockups. Missing actual artifact is NOT_RUN for visual qualification.

## Verification and handoff

For design record exact user flow, source trace, status and acceptance cases. For implementation run applicable `npm run typecheck:client`, `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:e2e`. Verify real viewport, keyboard/focus/IME, scale and long labels, muted/reduced motion, unknown state and input cancel; report actual evidence and manual gaps.

## Related skills

- [ui-animation](../ui-animation/SKILL.md) — Functional motion and comfort.
- [visual-review](../visual-review/SKILL.md) — Independent artifact review.
- [game-design](../../../game/skills/game-design/SKILL.md) — Clarify semantic mechanic without UI ownership.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
