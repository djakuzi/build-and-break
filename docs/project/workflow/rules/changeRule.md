# Change control and task readiness

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Architecture / task owner. Ordinary authorized implementation proceeds without routine confirmation; material scope/security/contract/dependency/cost or external authorization changes require the applicable reviewed decision, not an agent's self-approval.

## Solo-owner decision procedure

Per the explicit owner decision recorded in [Issue #5](https://github.com/djakuzi/build-and-break/issues/5#issuecomment-7635367023) and [Issue #2](https://github.com/djakuzi/build-and-break/issues/2#issuecomment-7635367741), a sole project owner may occupy multiple applicable domain-owner roles and explicitly approve an exact reviewed C2 candidate, recording role mapping, source revision, consumer impacts and separate material disposition. The AI may prepare engineering review and evidence, not infer owner approval or claim an independent human reviewer. This is a mapped clarification of [8.25](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md) and [8.26](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md), not a waiver of independent expected-result oracles, required evidence tiers, native custody/sandbox, physical or safety thresholds, separate trusted environments, or stricter task-specific requirements. A stricter requirement may be changed only by its applicable explicit reviewed decision. The owner additionally authorized a one-time separate-human-review exception for PH04.C2 only (PR #8 exact head 19fc2d55468eaa558f869498b52560e20d90948e, plus the exact PH01 export-list amendment); it expires at that C2 disposition and is not precedent for other tasks. C3 solver/work/CCD, TR02, TR08, provider, spending, release and all other authorization requirements remain unchanged. No general self-approval, automated PASS, gate closure or blanket implementation lease follows from this procedure.

## Definition of Ready

Use the canonical [8.25 task packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md) and change classification in [8.26](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md). Require exact baseline/branch, requested outcome and permitted stage/mode, predecessor evidence, owner and consumers, scope/acceptance/risk/assertion/gate references, exact allowed leaf paths and one writer per leaf/contract/fixture. Define inputs, outputs, independent normal/negative oracle, tolerance, fixture/seed, verified commands, expected exits, failure/cleanup and evidence output. Read relevant sources and affected owner instructions (or approved historical fallback while they are being created). Missing material oracle/permission blocks the affected task; no broad wildcard lease or forced worktree cleanup.

## Change and execution

Preserve user changes. Inspect affected consumers and graph before editing. Implement minimal scoped changes; do not weaken gates, silently alter mechanics or install dependencies, configure providers, modify CI, push outside authorized scope or deploy. Public API/lock/shared schema changes are serialized and reviewed separately. Record alternatives, reason, impacts, source/supersession references, actual approval and retest plan for material changes. No automatic release permission from planning delegation.

## Definition of Done

Actual scoped deliverables read back; relevant normal/negative evidence recorded with actual outcomes; diff limited to allowed paths; risks and affected consumers dispositioned; no unreviewed regressions. DONE is scoped package evidence, not proof all related risks/gates close. BLOCKED names missing predicate, owner, gate and next action; NOT_RUN is not PASS. Preserve failures and rollback boundary. Use [agent workflow](../../agents/rules/agentRule.md) for handoff.

## Source trace

- [8.25 DoR/DoD and task packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
- [8.26 change policy](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md)
- [Project stage authorization](../../../stages/00-project-plan.md)
- [ARCH-DOC15–16](../../../stages/06-architecture/40-documentation-and-ai-architecture.md)
