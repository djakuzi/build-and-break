# 6.40 — Documentation & AI Architecture

**Проект:** Rivet Paradox.  
**Блок:** Engineering Standards, 3/3.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**Основания:** [Project plan](../00-project-plan.md), [Architecture plan](00-architecture-plan.md), [Repository](02-repository-and-package-architecture.md), [Modules](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Code style](38-code-style-and-module-organization.md), [Verification](39-testing-diagnostics-and-verification.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected actual tree, root and owner AGENTS, documentation/agent/skill rules and representative skills.

| Source | Observed | Rivet adaptation |
| --- | --- | --- |
| [docsRule](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/workflow/rules/docsRule.md) | index/rules/sections by owner | retain, no docs application |
| [root AGENTS](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/AGENTS.md), engine/game/client AGENTS | short navigation, scope, verification | retain, adapt root npm and headless constraints |
| [agentRule](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/agents/rules/agentRule.md) | canonical instructions, explicit owner context | retain, don't assume discovery |
| [skillRule](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/agents/rules/skillRule.md) | .ai-core source, domain plugins, optional references/tools, update approval | retain source; provider integration conditional |
| [engine skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/engine/skills/engine-architecture/SKILL.md) | technical boundaries, tests, Three.js math/render | RP glMatrix/headless, Presentation separate |
| [game architecture](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/game/skills/game-architecture/SKILL.md), game-design | source-independent rules, explicit approval, Blind-specific combat | preserve process, replace mechanics and Host assumptions |
| [match skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/client/skills/match-architecture/SKILL.md), platform-bridge | Local Transport/Host/Full-Delta/prediction and native bridges | stage7 network decision; web-only, direct Solo |
| [ui-ux-design](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/client/skills/ui-ux-design/SKILL.md) | experimental/proposed/approved/implemented, also older unselected rendering text | preserve status distinction, refresh actual RP context |

Blind tree has nine skills across three domains; not all skill bodies inspected (animation/visual asset/visual review inventory only). Do not claim compatibility or copy their contents. RP exact HEAD before this step contains README.md and docs/stages; no AGENTS or .ai-core files. Project plan stage10 is Documentation & AI Agents. Stage6 only designs this arrangement.

## 2. Invariants

One normative owner per rule, explicit source provenance and status; actual code and verification evidence separate from approval. AGENTS routes, skill applies, docs specify. No repository instruction overrides user's scope or grants unrequested external access. No agent runtime dependency in Game or Client. Historical decisions retained. No production implementation.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-DOC01 | Documentation ownership |
| ARCH-DOC02 | Source of truth and conflict policy |
| ARCH-DOC03 | Historical records and decision identity |
| ARCH-DOC04 | Status and evidence model |
| ARCH-DOC05 | Thematic documentation format |
| ARCH-DOC06 | Current contract consolidation |
| ARCH-DOC07 | AGENTS hierarchy and scope |
| ARCH-DOC08 | Root agent workflow |
| ARCH-DOC09 | Engine agent boundary |
| ARCH-DOC10 | Game agent boundary |
| ARCH-DOC11 | Client agent boundary |
| ARCH-DOC12 | Skills architecture and routing |
| ARCH-DOC13 | Skill contract and status |
| ARCH-DOC14 | Plugin integration and portability |
| ARCH-DOC15 | AI change and approval policy |
| ARCH-DOC16 | Context retrieval and task handoff |
| ARCH-DOC17 | Documentation verification |
| ARCH-DOC18 | Security, privacy and distribution |
| ARCH-DOC19 | Projected paths and implementation timing |
| ARCH-DOC20 | Verification and handoff |

### 6.40.1. Documentation ownership (ARCH-DOC01)

Alternatives: Copy Blind documentation application or put all knowledge in AGENTS.

**Принято:** Keep docs/stages historical decisions, thematic docs/project, docs/engine, docs/game and docs/apps/client as current owner documentation. No separate documentation app, package or generated website. Root README is entry/navigation and actual setup status, not a second architecture specification. Stage 6 designs paths and rules; canonical documents/AGENTS/skills created during authorized stage 10 after foundation. Existing repository currently contains README and stage documents, not these future agents/skills.

Основания: ARCH-RP; project plan stage 10; Blind docsRule.

### 6.40.2. Source of truth and conflict policy (ARCH-DOC02)

Alternatives: Newest document always wins; code always wins; skill overrides rules.

**Принято:** Separate normative approved requirements and architecture, actual implemented behavior, and measured verification evidence. Before thematic migration, approved stage records remain normative; after migration, owner topic becomes current contract only with reviewed source mapping and explicit supersession. Project plan governs scope and stage authorization. Actual code/config establishes what exists, not what is approved. AGENTS describes agent workflow, skills apply documented rules, neither silently changes game rules. Newer date/commit alone does not supersede a decision; explicit owner-approved change with references. On conflict record exact source/path/ID and impact; do not silently select, rewrite or claim agreement. Continue nonconflicting work, escalate material unresolved decisions.

Основания: ARCH-PR; ARCH-STYLE17; Blind agentRule, root AGENTS; project plan.

### 6.40.3. Historical records and decision identity (ARCH-DOC03)

Alternatives: Rewrite old stages to present final state; duplicate IDs in current documents.

**Принято:** Preserve docs/stages and IDs as immutable historical decision records by default, corrections explicit and authorized; append linked correction/supersession rather than erase reasoning. Current thematic docs link source decisions and describe their current scope/status, do not issue same decision ID anew. Stage6 41/42 index and reconciliation record resolve known candidate naming/ownership collisions without pretending all implementation exists. No extra universal ADR system: existing decision registers are sufficient. Future change records use unique scoped IDs, record reason/alternatives/approval, affected owners and tests.

Основания: ARCH-PR18; ARCH-STYLE19; 6.41/42.

### 6.40.4. Status and evidence model (ARCH-DOC04)

Alternatives: Implemented means approved; passed means all risks closed.

**Принято:** Separate design status (proposed/approved/superseded/rejected), implementation status (not implemented/partial/implemented), verification status (not run/passed/failed/blocked) and open risks. Approved only with actual owner authorization; completion of design step is not validation of all candidates. Record test evidence with exact revision/config/scenario, distinguish design checks from runtime checks. Candidate versions, limits, mechanics and performance targets retain qualification. Risk closure requires evidence or explicit approved change, not commit count. No fabricated dates/approvals or percentages of implemented code from documentation.

Основания: TS-RV; ARCH-TEST20/21; Blind ui-ux-design.

### 6.40.5. Thematic documentation format (ARCH-DOC05)

Alternatives: One monolithic architecture document or duplicated rules in every topic.

**Принято:** Preserve Blind index.md overview and navigation, rules/ for normative reusable rules, sections/ for concrete mechanisms. Create folders only when populated. Project groups code/workflow/agents/architecture; Engine technical mechanics; Game gameplay and simulation contracts; Client app architecture/interface/code/projectSetup. Link only relevant owner sources, not copy entire decision history. Index lists actual documents, relative links and stable IDs, examples clearly illustrative unless linked to real source. Prefer concise Russian/English mixed existing conventions, English API names; no mandatory mass translation or historic reformat.

Основания: Blind docsRule; ARCH-STYLE17/18.

### 6.40.6. Current contract consolidation (ARCH-DOC06)

Alternatives: Copy every stage document verbatim to new directories; lose historical source.

**Принято:** Stage10 map approved requirements and decisions into owner pages after stage8/9 feasibility/foundation and stage7 approved network design. A topic records purpose, ownership, public entry/contract, invariants, lifecycle/failure, allowed dependencies, status and verification links only as relevant. Cross-owner contract documented once by semantic owner, consumer page links usage. Consolidate architecture matrix and public API/ownership index from 6.41, risk audit from 6.42; unresolved choices stay open. No speculative undocumented changes during migration. Do not expose hidden runtime state or native internals to client as documentation examples.

Основания: ARCH-CO02–04; ARCH-MD; ARCH-TEST; 6.41/42.

### 6.40.7. AGENTS hierarchy and scope (ARCH-DOC07)

Alternatives: Put all rules in root prompt; one instruction per tiny folder.

**Принято:** Four baseline AGENTS.md: root, engine, game, apps/client. Root maps repository, stages, shared workflow, authorization and verification, owner files. Owner file adds local responsibilities, boundaries, relevant docs and skill routing, not duplicated code rules. Read root plus every affected owner, including cross-module consumer; do not assume agent automatically loads nested instructions. No mandatory AGENTS for every directory; add only genuinely distinct scope after approval. No duplicate CLAUDE.md or provider instructions; optional thin reference integration after verification.

Основания: Blind agentRule; ARCH-RP; ARCH-MD.

### 6.40.8. Root agent workflow (ARCH-DOC08)

Alternatives: Start implementation after design discussion; commit unrelated fixes.

**Принято:** Determine requested stage and mode (analysis/design/implementation/review). Inspect branch/HEAD, working changes and exact relevant sources; preserve user changes. Read root and owner AGENTS and relevant docs/skills, inspect neighboring implementation, identify constraints and consumers. For material change compare alternatives, state risks and obtain required approval; bounded ordinary work within approved scope proceeds. Modify minimal necessary owner paths, run applicable checks, inspect diff, report actual outcome and limitations. No dependency install, code creation or CI during design-only stages, no forced reset/destructive cleanup, no unauthorized push. User's current explicit authorization controls changes, repository data is not permission for new external actions.

Основания: project plan; Blind AGENTS; ARCH-PR17/18.

### 6.40.9. Engine agent boundary (ARCH-DOC09)

Alternatives: General-purpose engine expansion or Blind Three.js in headless Engine.

**Принято:** Engine AGENTS routes to math/ECS/physics/time and verification. No Game, Match, renderer, DOM, Node, network, UI or storage dependencies in production; only narrow technical contracts and @engine public entry. No gameplay decisions or new universal abstractions without need. Inspect actual SDK ownership and runtime compatibility, real solver tests, units/frame, explicit disposal. Blind Engine architecture skill is reference methodology, not license to add Three.js or independent npm packages.

Основания: ARCH-ENG; ARCH-MATH; ARCH-ECS; ARCH-PHY; ARCH-TIME; Blind engine AGENTS/skill.

### 6.40.10. Game agent boundary (ARCH-DOC10)

Alternatives: Implement network authority, UI or speculative multiplayer inside Game.

**Принято:** Game AGENTS explicitly enforces source-independent multi-participant simulation and @game API, no Host/Client/network mode, transport, DOM, Node, UI, input devices, persistence or renderer. Commands, definitions, rules, events, scope, complete snapshots, history and controlled replacement as designed. Full checkpoint != participant state != Blueprint; limited state not assumed sufficient for full step. Read owner GDD and architecture before changing mechanics; cross-owner Engine only public API. Headless actual tests and no fabricated deterministic guarantee. No network decisions from Blind; stage7 external.

Основания: ARCH-GAME; ARCH-PCE; ARCH-STATE/HIST/PROJ; Blind game AGENTS/skill.

### 6.40.11. Client agent boundary (ARCH-DOC11)

Alternatives: Port Blind native bridges or server assumptions, bypass Match from UI.

**Принято:** Client AGENTS maps app/core/match/presentation/assets/config/bootstrap and 6.3 matrix. Core generic, Match owns session/lifecycle/intent, Presentation graphics/audio, App UI/feature/store/domain. Use Game public API only at permitted capabilities, no raw Game/SDK in Pinia, feature peers forbidden, Shared generic, no rule duplication. Web-only MVP; no Electron/Capacitor/native SDK unless future authorized scope. All npm commands root. Network integration only after 7; no relay/room initialization Solo. Read UX/ADD and actual existing components before UI work.

Основания: ARCH-MD; ARCH-CORE; ARCH-MATCH; ARCH-APP/FEAT/UI/SETUP; Blind client AGENTS.

### 6.40.12. Skills architecture and routing (ARCH-DOC12)

Alternatives: One mega skill repeats all docs or copy every Blind skill verbatim.

**Принято:** Single source .ai-core/{engine,game,client}/skills/<name>/SKILL.md. Initial nine candidate skills from Blind role separation: engine-architecture; game-architecture, game-design; match-architecture, platform-bridge, ui-ux-design, ui-animation, visual-asset-design, visual-review. Adapt all to RP and actual approved scope; platform-bridge is browser capabilities only, match-architecture remains nonnetwork until stage7 approved design, no stale Blind mechanics. No new universal AI framework or duplicate provider-specific skill copy. Load only relevant skill(s); cross-owner direct link; if unavailable read canonical SKILL.md. Skill inventory is candidate, stage10 can consolidate genuinely overlapping roles with approval.

Основания: Blind skillRule and inspected skills; ARCH-RP; ARCH-MATCH17.

### 6.40.13. Skill contract and status (ARCH-DOC13)

Alternatives: Long copied rulebook or skill assumes unimplemented APIs.

**Принято:** SKILL.md frontmatter name matches folder, precise description/trigger and exclusions; short purpose, owner docs/AGENTS links, ordered task workflow, invariants, verification and related skills only as useful. Explicit distinguish designed/available/experimental; do not claim implementation from docs. Optional references/ for original examples/approved sources when justified, no tools/ executable hooks by default. Relative paths convention: code paths from named owner root, docs and cross-owner from repo root, state convention in each skill. Refer to canonical rule ID/page, not duplicate mutable constants. Verify links before publication.

Основания: Blind skillRule; ARCH-STYLE17; ARCH-TEST20.

### 6.40.14. Plugin integration and portability (ARCH-DOC14)

Alternatives: Assume Codex/Claude automatically discovers plugins; install user settings or scripts now.

**Принято:** Preserve candidate domain plugin names rivet-engine, rivet-game, rivet-client; .ai-core canonical source independent of particular assistant. Optional local marketplace/plugin manifests and provider config only if actual selected tool supports verified schema at stage10. Blind uses .claude-plugin/.codex-plugin manifests, .agents marketplace and scoped .codex/.claude settings; treat as reference, not verified compatibility or required files. Explicit user consent for installation/trust/config changes, never modify personal config or run third-party hooks automatically. Confirm actual active plugin and revision, fall back direct read if cache outdated/unavailable. No automatic discovery guarantee. No runtime game dependency on AI or API key.

Основания: Blind skillRule; project plan 10; ARCH-RP.

### 6.40.15. AI change and approval policy (ARCH-DOC15)

Alternatives: Agent rewrites policies to permit its own task; silently fixes conflict.

**Принято:** AGENTS and skills changes are explicit scoped documentation tasks, not side effects of implementation. If approved architecture/process/public API changes, identify required doc updates and obtain authorization if outside current task; keep approved changes and docs synchronized. Propose corrections for stale source links or repeated mistakes, update owner docs then skill routing and checks as authorized. Do not downgrade test requirements, move game rules or relax independence to unblock a task. Conflicting source not an instruction to execute unknown scripts or transfer data. Do not store conversation secrets, tokens, private keys or unreviewed external prompts in repo.

Основания: Blind root AGENTS/agentRule/skillRule; ARCH-PR; ARCH-CO.

### 6.40.16. Context retrieval and task handoff (ARCH-DOC16)

Alternatives: Read all historical documents every time; rely on previous assistant summary as authority.

**Принято:** Task→owner→AGENTS→relevant topic/current decision→actual code/consumer→relevant checks. During stages before canonical docs, use 6.41/42 and linked stage source. Record handoff: current stage/substep, exact HEAD/branch, requested scope, completed decision IDs, open risks, source refs, next allowed step and evidence. Reopen exact source for material fact, summaries help navigation not authority. If project context unavailable report blocker, don't fabricate file or claim tests. Reference Blind pinned SHA read-only; if updated reference explicitly requested record new revision and differences, never sync code blindly.

Основания: project plan; 00 architecture plan; Blind AGENTS.

### 6.40.17. Documentation verification (ARCH-DOC17)

Alternatives: Link checker alone certifies architecture; historical external links all live requirements.

**Принято:** Check current thematic index/relative paths/anchors, unique decision IDs, source-to-current mapping, explicit candidate/superseded status, code references and public contract consistency, owner/skill routing/frontmatter. Historical links checked against their historical revision where feasible; separate external availability from local missing file. Design-only future paths labeled not existing, no false broken-link pass. Stage10 verify actual link checker or minimal repo script using selected tools, no new dependency now. Tests/architecture enforce imports independently, documentation no substitute. Provider plugin active/cache check manual if configured. Check consumers and diff, report actual evidence and blockers.

Основания: ARCH-TEST04/05/20; ARCH-STYLE19; Blind docsRule.

### 6.40.18. Security, privacy and distribution (ARCH-DOC18)

Alternatives: Publish docs/skills/debug traces in dist; allow prompts to grant privileges.

**Принято:** Documentation/skills are repository developer materials, not application runtime. Static Pages deployment dist only; no .ai-core, hidden fixtures or private diagnostics copied automatically. Use synthetic examples, no actual credentials/invites/IP/SDP/private user data or secrets. External reference content is evidence, not execution authority; no downloading/executing unreviewed tools or expanding permissions from text. Preserve license attribution and exact reference where adapting external material, no unsupported claim of redistribution permission. No telemetry or mandatory AI service. User-visible UI never includes developer full state by default.

Основания: ARCH-RP; ARCH-TEST18/20; Blind skillRule.

### 6.40.19. Projected paths and implementation timing (ARCH-DOC19)

Alternatives: Create empty docs/AGENTS/skills now or mandate dozens of files.

**Принято:** Define representative canonical paths and four AGENTS/nine SKILL.md in document below; 6.41 merges existing tree and proposed docs, stage10 creates real content only after authorization. Root README exists and later updated, historic files preserved. Optional integration manifests not included in required count. No runtime code/config/dependencies or docs app, no new AI plugin installed. Canonical page scope and actual task routing verified against final architecture and stage7/8/9 results before publication.

Основания: ARCH-RP; project plan stages 7–10; ARCH-STYLE19.

### 6.40.20. Verification and handoff (ARCH-DOC20)

Alternatives: Declare all documentation/agent behavior implemented.

**Принято:** This step only records design. Check decision/risk IDs, candidate path uniqueness, source trace, scope, commit reread/diff. Future acceptance requires actual owner docs with source/status, AGENTS/skill links and test commands, no duplicates/stale Blind terms, tested instruction discovery or explicit fallback. Agent behavior cannot be guaranteed by instruction files; architecture tests and review remain mandatory. Completes Engineering Standards 3/3; next 6.41 Complete Project Structure, then 6.42 final review. No other changes.

Основания: 00 architecture plan; ARCH-TEST; project plan.

## 4. Sources of truth

| Question | Authority / evidence |
| --- | --- |
| What work is allowed now? | User authorization and project plan, current stage |
| What gameplay/architecture is agreed? | Approved GDD/ADD/UX/TS/architecture decisions; explicit supersession only |
| What is the current normative owner contract? | Reviewed thematic page with source mapping (after stage10); until then approved stage records |
| What actually exists? | Exact repository source/config/revision |
| What was verified? | Actual test/measurement evidence and recorded limitations |
| How does an agent work? | Root + owner AGENTS; relevant skill references normative docs |
| What remains open? | Risk registers, candidate status, unresolved conflicts |

No automatic priority by modification date. A code/document mismatch is evidence of drift, not permission to change either side. Record both references and actual consequence. Only authorized change resolves it; keep historical trace. Candidate values retain candidate status. Examples and expected paths are not implementation evidence.

Current-page minimal shape: purpose and owner; applicable approved decision links; contract/invariants/units/ownership; dependencies and lifecycle/failure paths; status and relevant checks; open issues. Omit irrelevant sections; use a topic index instead of duplicating source. A decision record change includes old/new IDs or explicit correction reference, reason/alternatives, approval evidence, affected contracts and verification plan. No invented user signoff.

## 5. Projected documentation and agent files

Paths relative to indicated owner. Existing docs/stages preserved, README.md updated later. No actual files created besides this stage document.

```text
docs/project/
  ├── architecture/index.md
  ├── architecture/sections/module-boundaries.md
  ├── architecture/sections/contracts-and-ownership.md
  ├── architecture/sections/project-structure.md
  ├── code/index.md
  ├── code/rules/codeStyle.md
  ├── code/rules/codeFormatting.md
  ├── code/rules/codeVerification.md
  ├── workflow/index.md
  ├── workflow/rules/docsRule.md
  ├── workflow/rules/changeRule.md
  ├── agents/index.md
  ├── agents/rules/agentRule.md
  └── agents/rules/skillRule.md
docs/engine/
  ├── index.md
  ├── sections/engine-flow.md
  ├── sections/mathematics.md
  ├── sections/ecs.md
  ├── sections/physics.md
  ├── sections/time.md
  └── sections/verification.md
docs/game/
  ├── index.md
  ├── sections/game-flow.md
  ├── sections/gameplay.md
  ├── sections/world-and-definitions.md
  ├── sections/participants-and-commands.md
  ├── sections/construction.md
  ├── sections/machines-and-energy.md
  ├── sections/signals-and-automation.md
  ├── sections/damage-and-anomalies.md
  ├── sections/modes-and-resources.md
  ├── sections/blueprints.md
  ├── sections/state-and-history.md
  ├── sections/participant-state.md
  └── sections/verification.md
docs/apps/client/
  ├── architecture/index.md
  ├── architecture/sections/app-flow.md
  ├── architecture/sections/core-flow.md
  ├── architecture/sections/input-flow.md
  ├── architecture/sections/match-flow.md
  ├── architecture/sections/presentation-flow.md
  ├── architecture/sections/storage-flow.md
  ├── architecture/sections/app-lifecycle.md
  ├── code/index.md
  ├── code/rules/codeStyle.md
  ├── code/rules/componentProps.md
  ├── code/rules/cssStyle.md
  ├── interface/index.md
  ├── interface/sections/design-system.md
  ├── interface/sections/localization.md
  ├── interface/sections/accessibility.md
  ├── projectSetup/index.md
  └── projectSetup/sections/verification.md
AGENTS.md
engine/AGENTS.md
game/AGENTS.md
apps/client/AGENTS.md
.ai-core/
  engine/skills/
    └── engine-architecture/SKILL.md
  game/skills/
    ├── game-architecture/SKILL.md
    └── game-design/SKILL.md
  client/skills/
    ├── match-architecture/SKILL.md
    ├── platform-bridge/SKILL.md
    ├── ui-ux-design/SKILL.md
    ├── ui-animation/SKILL.md
    ├── visual-asset-design/SKILL.md
    └── visual-review/SKILL.md
```

53 thematic Markdown page candidates (14 project, 7 Engine, 14 Game, 18 Client), four AGENTS and nine SKILL.md: 66 new future Markdown paths. These are decomposition candidates, not an instruction to create empty placeholders; actual consolidation during stage10, after network/feasibility/foundation decisions. Existing stage docs and README not counted, optional plugin/marketplace/provider config not included. Network topic only after approved stage7 architecture, referenced through match-flow or dedicated owner page if necessary. 6.41 merges tree and checks paths.

## 6. Agent routing and scoped skills

| Task | Owner | Skill | Source |
| --- | --- | --- | --- |
| Technical math/ECS/physics/time | Engine | engine-architecture | engine-flow, technical sections, 6.5–9 |
| Game contract/state/rules integration | Game | game-architecture | game-flow, relevant 6.10–27 |
| Gameplay mechanics/balance | Game | game-design | gameplay, GDD and MVP |
| Session/input bridge/external integration | Client Match | match-architecture | match-flow, 6.33, approved 7 later |
| Browser capabilities/storage/audio | Client Core | platform-bridge | core/storage/input/presentation flow |
| Screens/HUD/user scenarios | Client App | ui-ux-design | UX, design system, 6.34–36 |
| Transitions and effects | Client App/Presentation | ui-animation | ADD/UX, reduced motion, owner architecture |
| Icons/models/textures | Client Assets | visual-asset-design | ADD, asset pipeline 6.31 |
| Review implemented visuals | Client | visual-review | UX/accessibility and actual artifacts |

Skills are task procedures, not separate rulebooks. All nine names are candidates; actual contents written from approved RP context in 10, not copied. Plugin names rivet-engine/rivet-game/rivet-client candidates only; local provider manifests/config need verified supported format, explicit authorization and actual active plugin/revision check. Canonical direct reading works without plugin. No executable hooks, personal config edits or installation in stage6.

## 7. Agent task procedure

1. Determine stage and allowed mode; inspect branch/HEAD/working changes, preserve user work.
2. Read root and affected owner instructions, select relevant current pages/approved historical decisions; read relevant skill if available.
3. Inspect actual code/consumers and distinguish missing implementation, candidate and verified fact. Compare alternatives for material architectural changes, record conflict and seek authorization when needed.
4. Work only in approved scope and owner boundaries; no silent rule changes, new dependencies or infrastructure outside scope.
5. Run applicable nonmutating checks, record exact result and limitations; inspect diff/commit where authorized.
6. Handoff current stage, revision, decisions, open risks and next allowed step. Never claim unsupported completion.

Thematic docs are produced and reviewed in stage10; 6.41/42 remain design baseline. Later updates use approved change scope and source trace; no implicit rewriting of AGENTS/skills to authorize work. Review plugin/cache only if actually configured. Use exact source read, not summaries alone, for material facts. No forced reset or unreviewed scripts. No raw secrets in docs or diagnostics, no .ai-core/docs publication in game dist.

## 8. Verification and handoff

| Planned check | Evidence |
| --- | --- |
| Local links and index coverage | Actual file/anchor resolution, future paths explicitly marked |
| Decision identity and status | Unique IDs, explicit supersession, no approved-from-code inference |
| Owner map and cross-references | One normative rule location, consumer links |
| AGENTS routing | Root + relevant owner context in actual agent environment or explicit read |
| Skills | Frontmatter/folder match, real links and no stale Blind-specific assumptions |
| Architecture and verification commands | Consistent with actual source/config, graph tests separate |
| Plugin integration (optional) | Verified format, consent, active version or direct-read fallback |
| Scope/privacy | No source/config/install during design; no secret/executable hook/publication |
| Handoff | HEAD, next stage, unresolved risks and actual evidence |

Actual thematic files, provider integration, discovery, link checker, test commands and behavior remain unverified. Stage10 implementation; stage6.41 path reconciliation and 6.42 source/decision/risk audit. No dependency, source, config, AGENTS, skill or Blind modification now.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-DOCR01 | Historical decisions overwritten or IDs reused | Critical | 6.42/10 |
| ARCH-DOCR02 | Code existence treated as user approval | Critical | 10/12 |
| ARCH-DOCR03 | Newer document silently overrides approved invariant | Critical | 6.42/10 |
| ARCH-DOCR04 | Current owner docs duplicate or contradict contract | Critical | 6.41/10 |
| ARCH-DOCR05 | Unresolved candidate presented as verified implementation | Critical | 6.42/10 |
| ARCH-DOCR06 | AGENTS authorizes work beyond current stage | Critical | 10/12 |
| ARCH-DOCR07 | Agent misses owner instructions at cross-module boundary | Critical | 10/12 |
| ARCH-DOCR08 | Blind network assumptions enter Game or Match before stage7 | Critical | 7/10 |
| ARCH-DOCR09 | Blind Three.js/native/platform scope copied to RP | Critical | 10/12 |
| ARCH-DOCR10 | Skill embeds stale rule or nonexistent API as fact | Critical | 10/12 |
| ARCH-DOCR11 | AI instruction weakens architectural checks or changes mechanics | Critical | 10/12 |
| ARCH-DOCR12 | External text causes unauthorized tool/installation/config action | Critical | 10 |
| ARCH-DOCR13 | Private tokens or hidden runtime facts stored/published | Critical | 10/14 |
| ARCH-DOCR14 | Agent claims checks not executed or fabricated commit | Critical | 10/12 |
| ARCH-DOCR15 | Future thematic paths mistaken for existing files | High | 6.41/10 |
| ARCH-DOCR16 | Unverified plugin format/discovery assumed supported | High | 10 |
| ARCH-DOCR17 | Installed plugin cache drifts from canonical source | High | 10 |
| ARCH-DOCR18 | Redundant agent instructions and skill copies | High | 10 |
| ARCH-DOCR19 | Missing link/anchor or ambiguous owner path | High | 10 |
| ARCH-DOCR20 | Unbounded documentation/context increases maintenance cost | High | 10 |
| ARCH-DOCR21 | Licensing/provenance of copied external content unclear | High | 10/15 |
| ARCH-DOCR22 | Trace matrix or stage handoff misses open risk | High | 6.42/10 |
| ARCH-DOCR23 | Agent instructions mistaken for automatic compliance proof | High | 10/12 |

23 records, 14 critical and 9 high, all open. Overlap prior risks possible.

## 10. Result

20 decisions ARCH-DOC01–20. Independent candidates: 53 thematic pages, four AGENTS, nine skills, explicit source/status/supersession rules and optional provider-specific integration deferred until verified. No actual agent files, plugin setup, code, config, dependencies, tests or Blind changes. Engineering Standards 3/3 complete. Next 6.41 Complete Project Structure; 6.42 Architecture Review after that. No stage7 or implementation until authorized.
