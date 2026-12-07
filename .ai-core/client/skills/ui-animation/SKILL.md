---
name: ui-animation
description: 'Use for App transitions, UI microinteractions, Presentation functional animation or effects and motion comfort; not simulation timing, physical motion authority or new gameplay effects.'
---

# ui-animation

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to apps/client/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Apply approved Hybrid Functional Animation to actual authorized UI/Presentation state. Motion clarifies changes, is bounded and optional, and never decides the gameplay result.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../apps/client/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [AD-ANIM01–14](../../../../docs/stages/03-art-direction/14-animation-direction.md)
- [Visual effects](../../../../docs/stages/03-art-direction/11-visual-effects.md)
- [Actual outcome feedback](../../../../docs/stages/04-ui-ux/15-feedback-and-system-states.md)
- [Presentation timing](../../../../docs/apps/client/architecture/sections/presentation-flow.md)
- [UI motion](../../../../docs/apps/client/interface/sections/design-system.md)
- [Reduced motion](../../../../docs/apps/client/interface/sections/accessibility.md)
- [CSS transitions](../../../../docs/apps/client/code/rules/cssStyle.md)

## Workflow

1. Identify source semantic state/event or local UI action, visual owner, generation and approved effect. Read existing animation and actual component/render lifecycle.
2. Specify start/terminal/cancel/discontinuity, timing source, state compatibility, fallback and resource budget; separate cosmetic timing from Game logical tick.
3. Prefer simple CSS/Vue Transition for UI, state-driven clips/procedural motion for Presentation. Actual mechanism pose/rate drives visuals; no root-motion physics or invented operation.
4. On restore/scope loss/leave cancel stale animation and effects, release resources, reset compatible buffers; reduced motion/flash and Low profile keep meaningful feedback.
5. Implement/review minimal effect and verify actual artifact, bounded frame/paint/cleanup, reduced-motion alternative and no action/event duplication.

## Invariants

- No gameplay mutation, hit, damage, resource effect or simulation step driven by animation; no new renderer loop independent of owner.
- No stale sample extrapolation or hidden data; interpolation only compatible committed samples under owner policy.
- No completion based on transitionend for semantic operation; skip/cancel still coherent. Avoid persistent distracting pulses, heavy filters and nonessential flash.
- Decorative debris visual-only, actual split follows Game; reduced effects never remove required cues.

## Verification and handoff

Use applicable `npm run typecheck:client`, `npm run check`, `npm run test:e2e`. Verify actual visual start/end/cancel, restore and scope shrink, reduced motion/low profile/mute, real frame/paint and resource release. Still images cannot prove timing; use actual sequence or measured event trace. Record artifact/revision/config, known gaps and observed result.

## Related skills

- [ui-ux-design](../ui-ux-design/SKILL.md) — Scenario and UI meaning.
- [visual-review](../visual-review/SKILL.md) — Actual motion review.
- [visual-asset-design](../visual-asset-design/SKILL.md) — Authored animation/visual resource.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
