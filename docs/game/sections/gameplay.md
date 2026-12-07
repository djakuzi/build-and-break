# Gameplay scope, character and interaction

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Game Design for approved mechanics; Character and Interaction for runtime capabilities (ARCH-CHAR01–26). Preserve GD-MVP01–18; this page is not a new game design.

## Approved MVP baseline

Playable engineering sandbox: Build → Test → Use → Break → Improve. Three scenarios: Singleplayer Sandbox (direct Solo, no network), Multiplayer Sandbox (two actual participants/computers, same mechanics), Battle Arena 1v1 (budgeted construction and combat). P2P connectivity is conditional; no universal route guarantee. GDD §22 retains 22 included features: character/control, first/third-person and free build camera (Client presentation), placement/connection/edit, rigid physics/breakable connections/individual damage, ground vehicles, electrical energy/signals, basic combat, local gravity, one facility, Sandbox/Arena, Solo/P2P two players, code/link join, construction budget, Blueprint save/import, controlled state retrieval/restore. Fifteen deferred and five excluded entries remain exactly in GDD; no obligatory backend, registration, server DB, paid infrastructure or grind. Camera, networking and library persistence not Game runtime ownership. Fourteen MVP acceptance criteria remain open.

## Character (ARCH-CHAR01–11,21–26)

Stable character entity ID and separate participant association; character respawn new entity, participant unchanged. Character owns locomotion, body policy, attachment/seat occupancy, equipment eligibility and derived impairment. Explicit correction 6.42: Damage owns canonical health/condition facts, not duplicated in Character. Orthogonal control, support, attachment and condition/liveness states with validated combinations.

Dynamic upright capsule vs kinematic movement remains feasibility choice (TS-PE17). Semantic movement/aim finite normalized axes and explicit gravity-relative frame; no camera/DOM authority. Jump discrete, one attempt, revalidate fresh support before applying one-shot request. Effective up opposite nonzero local gravity; near-zero fallback last valid/configured frame, no normalize zero. Support point velocity vCOM+ω×(p−cCOM); relative movement, no double transfer of platform motion. Bounded correction rather than unconditional momentum overwrite; Game defines allowed behavior, solver owns pose/velocity.

Character owns seat attachment and occupancy; Participants binding grant/revision, Machines defines interface and read capability. Exit/disable/target loss revokes affected direct state before next effect, not unrelated autonomous logic. Equipment slot compatibility and selected loadout separate from Interaction custody; no duplicate item ownership. Mode owns spawn/respawn rules and time, valid location/clearance and cleanup.

## Interaction (ARCH-CHAR12–20,23–26)

Typed action/capability vocabulary; Game resolves actor/tool origin, target stable ID/local anchor, reach, query mask/line of sight and fresh semantic hit from Physics via World. Client picking is suggestion, not proof. Bounded grab/hold session keyed by actor/target/interface/revision, desired point/pose and limit. Candidate bounded PD request F=clampMagnitude(kp·error+kd·relativeVelocity,Fmax), torque counted once; no arbitrary body-kind change/collision bypass. Multiple actors require explicit policy. Physical manipulation forces vs construction editor semantic P2 operations distinct.

Stateful item identity persists across free/carried/stored/equipped/installed when same item; canonical custody is Interaction, stored item can be nonspatial, hotbar external access mapping. Validate source/capacity/access/placement/mass/graph effects and current custody before atomic transfer. No mandatory inventory grid/stack/nesting. Tool activation validates owner capability, direct edit P2 or powered demand/grant/effect pipeline; no unsupported action by default.

Test actual locomotion/support/impulse, stale binding, gravity frames, reach/occlusion, grab bounds, custody contention, seat exit and spawn/lifecycle with real solver where relevant. Exact gameplay parameters, loadout, damage mapping and controller choice remain open.

## Source trace

- [2.17 GD-MVP01–18, candidate catalog and scope](../../stages/02-game-design/17-mvp.md)
- [2.2 Character](../../stages/02-game-design/02-character.md)
- [2.3 World interaction](../../stages/02-game-design/03-world-interaction.md)
- [6.15 ARCH-CHAR01–26](../../stages/06-architecture/15-character-and-world-interaction.md)
- [6.42 explicit refinements](../../stages/06-architecture/42-architecture-review.md)
- [8.12 actual gameplay prototype](../../stages/08-roadmap/12-gameplay-prototype-plan.md)
- [Game execution](game-flow.md)
- [Damage ownership](damage-and-anomalies.md)
- [Control bindings](participants-and-commands.md)
