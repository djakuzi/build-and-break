# Canonical skill rules

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Documentation / AI (ARCH-DOC12–15,17–20). Canonical source is .ai-core/{engine,game,client}/skills/<name>/SKILL.md. Skills are procedures, not separate rulebooks or runtime dependencies.

| Domain | Skill | Trigger / exclusion |
| --- | --- | --- |
| engine | engine-architecture | Technical math/ECS/physics/time; not gameplay or render |
| game | game-architecture | Semantic API/state/system ownership; not network/UI |
| game | game-design | Mechanics/balance/GDD; not unauthorized rule changes |
| client | match-architecture | Session/intent/coordinator; not Game authority |
| client | platform-bridge | Browser capabilities and lifetime; not native bridges |
| client | ui-ux-design | Screens/HUD/scenarios; not new mechanics |
| client | ui-animation | Transitions/effects/reduced motion; not simulation timing |
| client | visual-asset-design | Icons/models/textures; not unlicensed assets |
| client | visual-review | Actual visual artifacts/accessibility; not assumed screenshots |

Names are planned F08.7 inventory, not installed capabilities. Each SKILL.md must contain frontmatter name matching folder, precise description/trigger and exclusions, short workflow, owner source/AGENTS links, invariants, verification and path convention; distinguish designed/available/experimental. Load only relevant skills; direct canonical read is the fallback when discovery/cache is unavailable. No executable hooks by default.

Optional rivet-engine/game/client provider manifests require verified actual schema and explicit consent; no installation/trust/personal config, duplicated provider instructions or automatic discovery guarantee. No external framework or runtime service. Reference Blind is pinned read-only evidence, not permission to copy mechanics, native SDK or tools. Review links, frontmatter, owner routing, stale assumptions and scope before acceptance.

## Source trace

- [ARCH-DOC12–15,17–20 and §6 routing](../../../stages/06-architecture/40-documentation-and-ai-architecture.md)
- [IT01 handoff](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
