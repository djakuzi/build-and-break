# Change control and task readiness

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Architecture / task owner. Ordinary authorized implementation proceeds without routine confirmation; material scope/security/contract/dependency/cost or external authorization changes require the applicable reviewed decision, not an agent's self-approval.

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
