# Canonical skill rules

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Documentation / AI (ARCH-DOC12–15,17–20). Canonical source is .ai-core/{engine,game,client}/skills/<name>/SKILL.md. Skills are procedures, not separate rulebooks or runtime dependencies.

| Domain | Skill | Trigger / exclusion |
| --- | --- | --- |
| engine | [engine-architecture](../../../../.ai-core/engine/skills/engine-architecture/SKILL.md) | Technical math/ECS/physics/time; not gameplay or render |
| game | [game-architecture](../../../../.ai-core/game/skills/game-architecture/SKILL.md) | Semantic API/state/system ownership; not network/UI |
| game | [game-design](../../../../.ai-core/game/skills/game-design/SKILL.md) | Mechanics/balance/GDD; not unauthorized rule changes |
| client | [match-architecture](../../../../.ai-core/client/skills/match-architecture/SKILL.md) | Session/intent/coordinator; not Game authority |
| client | [platform-bridge](../../../../.ai-core/client/skills/platform-bridge/SKILL.md) | Browser capabilities and lifetime; not native bridges |
| client | [ui-ux-design](../../../../.ai-core/client/skills/ui-ux-design/SKILL.md) | Screens/HUD/scenarios; not new mechanics |
| client | [ui-animation](../../../../.ai-core/client/skills/ui-animation/SKILL.md) | Transitions/effects/reduced motion; not simulation timing |
| client | [visual-asset-design](../../../../.ai-core/client/skills/visual-asset-design/SKILL.md) | Icons/models/textures; not unlicensed assets |
| client | [visual-review](../../../../.ai-core/client/skills/visual-review/SKILL.md) | Actual visual artifacts/accessibility; not assumed screenshots |

Nine canonical files are created in F08.7; repository availability is not installed provider capability or integrated M01 acceptance. Each SKILL.md must contain frontmatter name matching folder, precise description/trigger and exclusions, short workflow, owner source/AGENTS links, invariants, verification and path convention; distinguish designed/available/experimental. Load only relevant skills; direct canonical read is the fallback when discovery/cache is unavailable. No executable hooks by default.

Optional rivet-engine/game/client provider manifests require verified actual schema and explicit consent; no installation/trust/personal config, duplicated provider instructions or automatic discovery guarantee. No external framework or runtime service. Reference Blind is pinned read-only evidence, not permission to copy mechanics, native SDK or tools. Review links, frontmatter, owner routing, stale assumptions and scope before acceptance.

## Source trace

- [ARCH-DOC12–15,17–20 and §6 routing](../../../stages/06-architecture/40-documentation-and-ai-architecture.md)
- [IT01 handoff](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
