---
name: visual-asset-design
description: 'Use for authored icons, models, textures, materials, visual identity or asset manifest and provenance; not gameplay collision authority, unlicensed asset reuse or final visual acceptance.'
---

# visual-asset-design

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to apps/client/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Design and prepare assets within approved Experimental Industrial direction and actual asset/resource pipeline. Keep authoring masters separate from deployable representations; distinguish conceptual design from actual file or qualified runtime asset.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../apps/client/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [Art Direction review](../../../../docs/stages/03-art-direction/16-art-direction-review.md)
- [Palette](../../../../docs/stages/03-art-direction/03-color-palette.md)
- [Shape language](../../../../docs/stages/03-art-direction/04-shape-language.md)
- [Components](../../../../docs/stages/03-art-direction/06-component-design.md)
- [Materials](../../../../docs/stages/03-art-direction/09-materials-and-textures.md)
- [Branding](../../../../docs/stages/03-art-direction/15-logo-and-branding.md)
- [Asset manifest and leases](../../../../docs/apps/client/architecture/sections/presentation-flow.md)
- [UI tokens](../../../../docs/apps/client/interface/sections/design-system.md)
- [Content and polish](../../../../docs/stages/08-roadmap/23-mvp-content-ui-audio-and-polish.md)

## Workflow

1. Identify asset role, exact approved ADD decision and consumer (App/Presentation), target usage/scale, actual manifest and stage permission. Review existing reusable assets before creating.
2. Specify silhouette, palette/functional markings, material/readability, model units/pivot/axis and local role mapping where applicable; keep semantic shape/mass/collision in Game/Physics.
3. Select justified format/representation and bounded transfer/decoded/GPU budget from actual owner contract; record source, authorship, license, attribution and provenance. Do not claim redistribution rights without evidence.
4. Produce only authorized source/runtime assets or clearly labeled concept; validate manifest key/revision/hash/dependencies/URL, no unapproved external resources, distinguish optional from required.
5. Check actual import/render and shared lease/disposal with consumer; compare intended and actual look and measure costs before claiming readiness. Hand off unresolved provenance or format blocker.

## Invariants

- No unlicensed/counterfeit content or private input; reference art not permission to redistribute. No invented trademark clearance or final asset acceptance.
- No Game semantic definition or collision geometry derived solely from visual file; no visual LOD changes gameplay. Core receives neutral manifest, no concrete assets imports.
- Preserve functional markings and noncolor identification; authored pivot/frame verified independently; no unnecessary dependencies or speculative asset scaffolds.
- Editable sources and runtime dist distinct; no docs/skills/private diagnostics in public artifact.

## Verification and handoff

For concept only record source trace and proposed status. For actual files verify size/format/dependency/hash/license, manifest closure and actual viewport render with resource lifetime; applicable `npm run build`, `npm run artifact:check`, `npm run artifact:inventory`, `npm run check` in qualified scope. Record real artifact and observed metrics, not invented screenshots or budgets.

## Related skills

- [visual-review](../visual-review/SKILL.md) — Independent review of actual artifact.
- [ui-animation](../ui-animation/SKILL.md) — Animation assets and effects.
- [ui-ux-design](../ui-ux-design/SKILL.md) — Functional UI icon and layout context.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
