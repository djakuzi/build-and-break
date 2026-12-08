# F09 — Real headless boundary qualification: task packet

**Status:** F09 / Q01 scoped PASS for the bounded headless qualification profile; see exact evidence and integration conditions in [F09 evidence](f09-headless-evidence.md). **Owner:** Engine / Game / Architecture / Verification. **Date:** 2026-12-08. Stage11 / IT02 / M02 / WP-FOUND-HEADLESS-QUALIFICATION, revision 1. S17/S22, AC03/AC11/AC13 impact only. FT-A14–16; ARCH-PRR01, ARCH-PRR11, ARCH-RPR05, ARCH-TESTR01, TS-LAR01, TS-NTR04. Predecessor M01 accepted at `6b1246b0d251a52e7ec339359a3a1df76c43e2ee`, tree `58e53b10b9f1ef70c633db25f9a204c2fb7ca711`. Work ref stage11/f09-headless-qualification. Remote-only; no local worktree claim. User explicitly authorized continuation and ordinary technical decisions; no publication of a game, provider activation or permanent CI.

## Source and context
- [M01 handoff](m01-final-acceptance.md)
- [F09 / FT-A14–16](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md)
- [HEAD scope and DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
- [Q01 / DAG](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md)
- [Engine core](../../../stages/06-architecture/05-engine-core.md), [Time](../../../stages/06-architecture/09-time-and-simulation-infrastructure.md), [Game](../../../stages/06-architecture/10-game-core-and-public-api.md), [Participants](../../../stages/06-architecture/13-participants-commands-and-events.md), [History](../../../stages/06-architecture/26-state-history-and-recovery.md)
- [Root AGENTS](../../../../AGENTS.md), [Engine AGENTS](../../../../engine/AGENTS.md), [Game AGENTS](../../../../game/AGENTS.md)
- [Engine skill](../../../../.ai-core/engine/skills/engine-architecture/SKILL.md), [Game skill](../../../../.ai-core/game/skills/game-architecture/SKILL.md)
- [M00 hosted runner evidence](../../foundation/03-hosted-runner-evidence.md), [M00 acceptance](../../foundation/11-foundation-verification.md)

Read source owners directly; no provider loading assumed. All earlier candidate contracts remain normative, no new MVP mechanic. No new dependencies. HEAD source/test scope; a separate narrow test qualification child may add only its explicit evidence/runner leaves. Q01 requires actual public imports, independent init/step/dispose, source/declaration closure, no platform effects, identity/state/history isolation and locale parity. No full Q02/Q03/Q05 or HF09 inference.

## Bounded actual fixture

Use existing @engine/@game aliases and pure Engine Time only. Game factory supports explicitly named headlessQualification profile: empty physical world (no live addressable entities), immutable configured roster of 1–2 unique positive safe integer participant IDs, fixed 30/60/120Hz candidate, explicit bounded history. Real owned tick/revision/state and lifecycle, no auto-loop; one successful step advances once. Genuine independent complete *fixture* read checkpoints with bounded retention, not general Full Snapshot/history restoration or participant projection. No gameplay commands, bodies, ECS imitation, generic mutation, native adapter or fake physics. ID evidence limited to fixed roster and instance isolation; no entity allocator or native world claims. This is a real narrow source/runtime seam, not a proof of the complete Game public capability. Future applicable native/identity/continuation predicates must remain explicit. Profile is an experimental minimum actual fixture, not a third production scope alongside Full/Limited. Keep Game public values free of Engine types/handles.

## Exact permitted leaves for child
- `engine/src/index.ts`
- `engine/src/time/index.ts`
- `engine/src/time/step/fixedStep.ts`
- `engine/src/time/step/step.types.ts`
- `engine/src/time/tick/tick.ts`
- `game/src/index.ts`
- `game/src/game/gameConfig.types.ts`
- `game/src/game/game.types.ts`
- `game/src/game/validateGameConfig.ts`
- `game/src/game/createGame.ts`
- `game/src/state/headlessHistory.ts`
- `engine/tests/time/fixedStep.test.ts`
- `game/tests/headless/headlessBoundary.test.ts`
- `tests/foundation/f09-headless-qualification.mjs`
- `docs/project/workflow/sections/f09-headless-evidence.md`
- This task packet.
- Temporary hosted runner only on separate stage11/f09-hosted-verification branch: .github/workflows/f09-headless-qualification.yml, pinned to exact source candidate; read-only contents permission, approved previously used action SHAs, no secrets, deployment or permanent workflow. Never merge workflow into main. Process exception based on M00 precedent and explicit current user authorization; no CI gate bypass. No dependency or lock modifications.

## Verification / exit oracle

Local environment actually observed Node22.16.0/npm10.9.2/TS5.8.3; git ls-remote exit128 DNS failure. Required Node24.23.0/npm11.21.3/TS6.0.3. Qualified execution unavailable locally; parent readiness blocked until exact hosted qualification runs. Bounded source prep permitted in isolated branch. Pinned install with unchanged lock and prior hosted policy. Compare actual independent expected results for 30/60/120Hz, safe tick bounds and no floating accumulation; two actual instances, same roster IDs allowed independently, different owned states/history and config copy, pause/reject/dispose no advancement, bounded history count/charge and disabled history; actual public import with hostile browser/network global access traps; locale host changes with identical input. Check explicit rejected/invalid config and no raw technical handle. Scope negative runner report missing/failed test must fail independently of synthetic baseline. Use current root npm run check, npm run architecture:check:actual, npm run test:e2e, npm run build, npm run artifact:check, npm run artifact:inventory; run exact required F09 test inventory and negative report controls. Record actual observed outputs/exits and checkout/tool versions, exact SHA, lock and diff. Run affected architecture fixture regressions. If required check fails, keep candidate on branch, rework or record BLOCKED. No claim of Q01 from code or fixtures alone. No main integration until mandatory exit verified.

## Sequence
F09.1 baseline/packet and qualified runner route; F09.2 pure Time + actual bounded Game seam; F09.3 required independent tests and negative controls; F09.4 hosted actual checks, repair as needed; F09.5 evidence review and scoped acceptance only if all required predicates satisfied. Any unimplemented required ID/native/continuation predicate remains BLOCKED; do not extend fixture into speculative domain functionality. Next eligible independent TR07 policy review only under its own exact packet, no automatic provider approval.

## Final evidence and documentation handoff

The qualified source candidate is 56917ac46734b80e6f12f46dd69baecc9ccdc92e. All observed required checks passed on the pinned hosted runner; see [F09 evidence](f09-headless-evidence.md). Before integration, exact DOC-only handoff leaves are README.md, docs/engine/index.md, docs/game/index.md, docs/engine/sections/verification.md, docs/game/sections/verification.md, docs/project/workflow/index.md, this plan and the new evidence report. Source, tests, configuration and dependency lock remain identical to the qualified source tree. No workflow merged. Q01 scoped only; no M02 acceptance or native, Full/Limited, live entity or gameplay qualification.
