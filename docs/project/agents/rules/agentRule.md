# Agent routing and task evidence

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Documentation / AI. This is a repository workflow contract, not an independent authorization source (ARCH-DOC07–11,15–16,20).

Read root AGENTS plus every affected owner AGENTS explicitly. Read the relevant canonical skill directly if discovery is unavailable or stale, plus exact approved historical owner sources. Root routes shared scope and commands, owner instructions add local responsibility, skills apply relevant rules. No assumption of automatic loading.

| Task | Owner | Canonical instruction |
| --- | --- | --- |
| Cross-owner scope, tooling and docs | Project | [AGENTS.md](../../../../AGENTS.md) |
| Math/ECS/physics/time | Engine | [engine/AGENTS.md](../../../../engine/AGENTS.md) |
| Semantic simulation, commands, state, mechanics | Game | [game/AGENTS.md](../../../../game/AGENTS.md) |
| Session, browser, UI, presentation/assets | Client | [apps/client/AGENTS.md](../../../../apps/client/AGENTS.md) |

These four instructions are created in F08.6. M01 documentary acceptance is recorded in [the final report](../../workflow/sections/m01-final-acceptance.md); actual provider discovery and behavior remain unqualified. Cross-owner work reads all affected owner contracts; isolate exact path leases, one writer each. Use [change control](../../workflow/rules/changeRule.md), [boundaries](../../architecture/sections/module-boundaries.md) and [actual commands](../../code/rules/codeVerification.md). Do not alter instructions to self-authorize work, copy external prompts or store private data.

## Task packet template (not an executed task)

Use 8.25 §10 for the complete canonical packet. Record task/WP and stage, branch/HEAD, requested outcome/mode, owner/consumers, exact allowedPaths and lease, prerequisites with evidence, scope/acceptance/risk/assertion/gate references, source/AGENTS/skill reads, intended changes/dependencies, normal/negative oracle/tolerance, fixture/seed, commands and expected results, cleanup/rollback and evidence destination; mark DRAFT until DoR satisfied.

## Evidence/handoff template (not actual evidence)

Record task and baseline/candidate SHA, toolchain/OS/browser/lock and fixture identity when applicable, assertion and independent expected oracle, exact command/exit, observed result and sanitized evidence ref, PASS/FAIL/BLOCKED/NOT_RUN (or justified NOT_APPLICABLE), limitations, decision/risk/gate disposition and reviewer. Include changed paths/diff, preserved user changes, open issues and next eligible task. Do not claim tests not run or unseen commit results. A summary is navigation, never replacement for exact source.

## Source trace

- [ARCH-DOC07–11,15–16,20](../../../stages/06-architecture/40-documentation-and-ai-architecture.md)
- [8.25 §10 task and handoff](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
- [8.10 evidence record](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md)
- [8.27 audit](../../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md)
