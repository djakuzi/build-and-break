# Documentation rules

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Documentation / Architecture (ARCH-DOC01–06, 17–20).

Use docs/project, docs/engine, docs/game and docs/apps/client for thematic owner docs; index.md navigates, rules/ contains reusable owner policy, sections/ concrete mechanisms. Create populated files only. README is an entry/setup guide, not a second specification. Keep docs/stages and historical IDs; no duplicate IDs minted by consolidation. No new docs app or runtime dependency.

Each current topic includes purpose/owner, source decisions and scope, public contract/invariants, dependencies, lifecycle/failure, status, tests and open issues as applicable. Normative rules have one semantic owner; consumer pages link instead of independently redefining them. Source mapping must precede any explicit supersession. A newer commit, code presence or agent instruction alone never supersedes approved requirements.

Record three independent dimensions: design proposed/approved/superseded/rejected; implementation not implemented/partial/implemented; verification NOT_RUN/PASS/FAIL/BLOCKED (or NOT_APPLICABLE with justification). Preserve unresolved candidates, risks and actual limitations. Conflict record: exact old/new source and ID, impact, owner, required decision and verification; continue only nonconflicting work.

Check all current local links/anchors, index coverage, actual paths, source IDs, owner consistency, status, scope and commands; separate external availability and planned paths. AGENTS/skills route and apply rather than specify a new policy. Use synthetic examples; never publish developer docs, skills, secrets or raw diagnostics in dist.

## Source trace

- [ARCH-DOC01–06,17–20](../../../stages/06-architecture/40-documentation-and-ai-architecture.md)
- [6.42 source reconciliation](../../../stages/06-architecture/42-architecture-review.md)
- [8.25 IT01](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
