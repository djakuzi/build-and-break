---
name: visual-review
description: 'Use for independent review of actual screenshots, rendered scenes, UI states, animation captures or accessibility evidence; not generation of missing evidence, gameplay proof or unrequested visual redesign.'
---

# visual-review

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to apps/client/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Evaluate actual artifacts against approved ADD/UX, owner contracts and stated acceptance criteria. Separate what is observable from hypotheses and runtime claims; no fake screenshot, measurement or conformance.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../apps/client/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [UX review](../../../../docs/stages/04-ui-ux/18-ui-ux-review.md)
- [Art Direction review](../../../../docs/stages/03-art-direction/16-art-direction-review.md)
- [Design system](../../../../docs/apps/client/interface/sections/design-system.md)
- [Accessibility](../../../../docs/apps/client/interface/sections/accessibility.md)
- [Localization](../../../../docs/apps/client/interface/sections/localization.md)
- [Presentation behavior](../../../../docs/apps/client/architecture/sections/presentation-flow.md)
- [Evidence requirements](../../../../docs/apps/client/projectSetup/sections/verification.md)

## Workflow

1. Identify actual artifact, revision, scenario, viewport/DPR/locale/profile, relevant UX/ADD criteria and allowed review scope. If artifact inaccessible record BLOCKED/NOT_RUN; do not infer appearance from filename or code.
2. Inspect actual hierarchy, readable controls/technical data, alignment/spacing, palette and functional marks, contrast against composited world, semantic feedback states and scope-safe display.
3. For motion/lifecycle review require actual sequence or measurement, not single still; compare compatible states and reduced-motion/low/mute behavior. For keyboard/screen-reader/contrast use actual DOM/manual/measurement evidence as relevant.
4. Classify finding by impact, affected owner, reproducible condition, observed evidence and expected source rule. Distinguish measured violation from suspected issue and suggested improvement.
5. Return prioritized actionable findings and exact verification gap; make changes only if authorized, route to owner skill and retest actual artifact.

## Invariants

- No fabricated screenshot, pixel metric, user study, native GPU result or accessibility conformance. Static image does not prove interaction, focus order, animation timing or physics.
- No visual preference overrides GDD, game outcome, permission or approved palette. Unknown/omitted/pending not false/zero or success.
- No hidden state/secret in screenshots/logs, no unlicensed asset reuse, no reviewer self-approval of material change.
- Report viewport and evidence scope; distinguish actual implementation vs design proposal, unsupported capability and untested states.

## Verification and handoff

Use actual rendered evidence, record revision/scenario/viewport and observed issue with source/criterion, severity and reproduction. For authorized runtime checks use `npm run test:e2e`, `npm run check` and applicable build/artifact checks; verify keyboard/focus, long locale, contrast, scale, motion comfort and actual resource limits separately. No PASS for missing artifact or untested manual criterion.

## Related skills

- [ui-ux-design](../ui-ux-design/SKILL.md) — UI correction owner.
- [ui-animation](../ui-animation/SKILL.md) — Motion correction owner.
- [visual-asset-design](../visual-asset-design/SKILL.md) — Asset correction owner.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
