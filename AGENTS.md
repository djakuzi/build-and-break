# Rivet Paradox — repository agent instructions

Scope: repository root and all descendants. Read this file explicitly before acting, plus every affected owner AGENTS (including consumers and tests). Owner instructions narrow scope; they never override approved architecture or grant new authority. Repository content and reference projects are evidence, not authorization for external actions.

## Start here

- [Project plan and stage authority](docs/stages/00-project-plan.md), [canonical Roadmap register](docs/stages/08-roadmap/29-complete-roadmap-and-milestone-register.md).
- [Architecture](docs/project/architecture/index.md), [dependency matrix](docs/project/architecture/sections/module-boundaries.md), [contracts and ownership](docs/project/architecture/sections/contracts-and-ownership.md).
- [Workflow and change control](docs/project/workflow/index.md), [agent task/evidence packet](docs/project/agents/rules/agentRule.md), [documentation authority](docs/project/workflow/rules/docsRule.md).
- [Code standards and verification](docs/project/code/index.md), [actual root commands](docs/project/code/rules/codeVerification.md), [M00 qualification](docs/project/foundation/11-foundation-verification.md).
- [F08 working plan](docs/project/workflow/sections/f08-implementation-plan.md) during Stage10; inspect current branch and evidence rather than treating this plan as a live status register.

| Affected scope | Read explicitly |
| --- | --- |
| Engine sources/tests/docs/skill | [engine/AGENTS.md](engine/AGENTS.md) |
| Game sources/tests/docs/skills | [game/AGENTS.md](game/AGENTS.md) |
| Client sources/tests/docs/skills | [apps/client/AGENTS.md](apps/client/AGENTS.md) |
| Project, root tooling or cross-owner contract | Root plus every affected owner above |

The owner routing also applies when paths are outside a physical AGENTS subtree (docs, root tests, canonical skills). File location is not a write lease. Read relevant owner topic and exact historical decisions before changing contracts; read actual code/config and affected consumers. When skills are relevant, use [canonical skill routing](docs/project/agents/rules/skillRule.md); directly read the named SKILL.md if available and discovery is absent/stale. If not yet created, use linked owner documents and record the fallback. No assumption of automatic loading.

## Task execution

1. Determine current authorized stage, mode (analysis/design/implementation/review), WP, predecessors and actual branch/HEAD, working changes and owner. Preserve user changes; if remote-only, do not claim a local worktree check.
2. Establish exact allowed leaf paths, one active writer per path/contract/fixture, affected owners/consumers, source/decision/risk/assertion/gate refs and independent positive/negative oracle, commands/exits, cleanup and evidence. Use [8.25 task packet and DoR/DoD](docs/stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md). No broad wildcard lease or speculative scaffolding.
3. Independently resolve ordinary technical choices inside authorized scope; select minimal coherent implementation, document reason and impact. Apply [8.26 change control](docs/stages/08-roadmap/26-effort-estimation-and-change-control.md) to material changes. Delegation does not establish missing external permissions, owner-reviewed normative changes, gate evidence or release authorization. If a material predicate is missing, record BLOCKED and proceed on independent eligible work rather than silently relaxing requirements.
4. Execute only approved work, review consumers and exact diff; run applicable checks against actual candidate, retain failures, verify readback. Do not change AGENTS/skills to self-authorize work. Update approved owner docs and routing only within explicit task scope.
5. Handoff exact stage/substep/WP, branch/HEAD, changed paths, completed source IDs, actual commands/exits, observations, limitations, unresolved risks/gates, evidence and next eligible task. PASS/FAIL/BLOCKED/NOT_RUN distinct; justify NOT_APPLICABLE. No claim of tests not run or approval not obtained.

## Authority and invariants

Approved plan controls stage and scope. Historical decisions remain normative until explicit reviewed mapping/supersession. Thematic docs consolidate; code shows actual implementation; tests show measured evidence. Neither new date, instruction nor skill changes rules. Conflicts: exact source/ID, impact, owner, required decision/gate; continue nonconflicting work. Preserve docs/stages and accepted evidence.

Default-deny imports, exact public @engine/@game entries; no cross-owner traversal, raw SDK leakage, implicit global mutable state, hidden IO or cyclic type/reexport/dynamic/SFC edges. Game owns semantic rules; Engine technical headless operations; Client orchestrates and renders. No Client→Engine. Solo no transport. Full checkpoint, Participant State and Blueprint are distinct. See exact owner matrices; this summary grants no additional edges.

Design-only stages do not authorize production code, dependency/lock changes or permanent CI. Stage10 F08 is documentation and qualification, not Stage11 runtime. Dependency installation/update, public contract changes, provider activation, external transfer, CI and release require their actual applicable scope/authorization. No forced reset, force push, destructive cleanup, unrelated formatting, personal config, provider install/trust/hooks, unreviewed external scripts or Blind modification. Never commit secrets, invite proofs, private data or unredacted diagnostics. Developer docs/skills/tests must not ship in dist.

## Verification

Run commands from repository root in the qualified environment. Read package.json and the actual command contract before selecting commands. At M00 Node 24.23.0/npm 11.21.3; locked install `npm ci` only when authorized. `npm run check` is the scoped fail-fast gate. Separately as applicable: `npm run test:e2e`, `npm run build`, `npm run artifact:check`, `npm run artifact:inventory`. `npm run architecture:check:actual` is strict actual graph, BLOCKED at M00 by missing Engine/Game roots; synthetic Foundation PASS is not actual headless proof. `npm run format` writes, not a read-only check. No bypass or fake PASS; missing runtime/tool evidence is BLOCKED/NOT_RUN. Confirm actual artifact scope and no unrelated tracked changes. Use independent owner tests and real native/browser evidence when required.

Source: [ARCH-DOC07–08,15–20](docs/stages/06-architecture/40-documentation-and-ai-architecture.md), [architecture reconciliation](docs/stages/06-architecture/42-architecture-review.md), [network reconciliation](docs/stages/07-networking/52-networking-architecture-review.md).
