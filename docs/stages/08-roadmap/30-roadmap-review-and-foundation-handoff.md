# Rivet Paradox — Roadmap Review & Foundation Handoff

## 8.30 — Roadmap Review & Foundation Handoff

**Date:** 2026-12-07  
**Reviewed baseline:** djakuzi/build-and-break main b7ecdf1cff1fbbb433246fc6fa1ebe5d5cc7e85b (all previous 30 Stage8 files).  
**Stage7 starting baseline:** 1390a79c5c7f5557df77f79f1f0f0fa4b8b30665.  
**Disposition:** Stage8 planning COMPLETE subject to final persisted-document readback/diff. Practical qualification NOT_RUN/BLOCKED. No production, dependency installation, CI, provider activation or publication authorized by this review.  
**Primary sources:** [8.0 plan](00-roadmap-plan.md), [8.29 consolidated register](29-complete-roadmap-and-milestone-register.md), [8.27 risk and acceptance index](27-testing-audit-and-acceptance-plan.md), [8.10 foundation](10-foundation-and-toolchain-qualification-plan.md), [project plan](../00-project-plan.md), [GDD MVP](../02-game-design/17-mvp.md), [Tech review](../05-tech-stack/22-tech-stack-review.md), [Architecture review](../06-architecture/42-architecture-review.md), [Networking review](../07-networking/52-networking-architecture-review.md).

## 1. Review scope and decisions

Compare (A) declare readiness from document count (reject), (B) block all foundation until all runtime and individual oracle details exist (reject artificial global gate), (C) close planning scope with complete identity/route index, verified declared dependencies, explicit incomplete coverage and staged actual authorization (accept). Stage8 exit is plan completion with known gaps, not code quality, actual feasibility, game readiness or release. Preserve every mandatory requirement and owner contract; no source or historical design mutation. New ROAD-RFH decisions and RR risks below, no new production WP or Q/G identity.

| ID | Decision |
| --- | --- |
| ROAD-RFH01 | Complete Stage8 planning review with explicit unresolved evidence |
| ROAD-RFH02 | Actual file recount and blob identity over aggregate diff stats |
| ROAD-RFH03 | Separate link target checks from anchor/content validation |
| ROAD-RFH04 | Preserve original scope and exact acceptance statuses |
| ROAD-RFH05 | Consolidated graph and estimate revalidation |
| ROAD-RFH06 | Individual risk obligation index not oracle closure |
| ROAD-RFH07 | Conservative Stage9 CI-ready reconciliation |
| ROAD-RFH08 | Stage9 seven bounded work packages and actual environment entry |
| ROAD-RFH09 | Minimal actual source/fixture paths only |
| ROAD-RFH10 | Stage10 agent guardrails before Stage11 qualification |
| ROAD-RFH11 | No implicit dependency activation or external authorization |
| ROAD-RFH12 | Freeze handoff and preserve change control |

## 2. Document and repository audit

Reopened all30 prior documents at reviewed baseline; read exact canonical 8.0 file list and independently checked tree blob identities. Count actual newline-delimited lines (all files with terminal newline), actual decision definitions and actual roadmap risk definitions, not references in consolidated tables or Appendices. Criticality from actual risk-definition severity field; decision families ending R (e.g. DTR/NSR/CMR) are decisions, not risks. Each decision/risk family unique across files; references intentionally repeated. 8.27/29 index rows excluded from definition count.

| Document | Lines | Decisions | Roadmap risks | Critical | Reviewed blob SHA |
| --- | ---: | ---: | ---: | ---: | --- |
| [00-roadmap-plan.md](00-roadmap-plan.md) | 107 | 0 | 0 | 0 | 24eab07b2e57f1781065d534d8d5954244bbdfd9 |
| [01-scope-and-acceptance-baseline.md](01-scope-and-acceptance-baseline.md) | 267 | 10 | 16 | 10 | 5608c455f4ee4276f23202035b4a462531681383 |
| [02-delivery-strategy-and-milestone-model.md](02-delivery-strategy-and-milestone-model.md) | 308 | 14 | 20 | 13 | 9e996cbf96ff3874330e869ac85d1dd2a92baa3d |
| [03-risk-prioritization-and-evidence-model.md](03-risk-prioritization-and-evidence-model.md) | 377 | 15 | 24 | 17 | feaa26686577a26e83a412ea79d5b60bc137948a |
| [04-design-and-technology-risk-backlog.md](04-design-and-technology-risk-backlog.md) | 1934 | 9 | 15 | 9 | ab7224e7e1c1ca5f8108afa1395720c10cd4ddf5 |
| [05-architecture-risk-backlog-core-and-game.md](05-architecture-risk-backlog-core-and-game.md) | 904 | 10 | 15 | 10 | 1a4652a52ab52e0ceb74c367010c7a852870bf50 |
| [06-architecture-risk-backlog-client-and-integration.md](06-architecture-risk-backlog-client-and-integration.md) | 561 | 10 | 15 | 10 | 7860df40dfb6c2db4ad4e3ff7bdacd843e5a2eba |
| [07-network-risk-backlog-foundation-and-protocol.md](07-network-risk-backlog-foundation-and-protocol.md) | 1138 | 10 | 15 | 11 | 0eb806ee715a64e99ce5b263fefaab555765c119 |
| [08-network-risk-backlog-sync-and-recovery.md](08-network-risk-backlog-sync-and-recovery.md) | 1000 | 10 | 15 | 11 | fa7dca4b393c5c84917eb63d1f6b98b18140b18a |
| [09-cross-domain-risk-dependencies-and-gates.md](09-cross-domain-risk-dependencies-and-gates.md) | 362 | 12 | 18 | 12 | 06ff45b00e199b207ade48e1fab930a3a89b81c4 |
| [10-foundation-and-toolchain-qualification-plan.md](10-foundation-and-toolchain-qualification-plan.md) | 247 | 15 | 20 | 15 | 67572ac0a0eaa8dd96d798124b561a03db57fc8d |
| [11-physics-and-structural-feasibility-plan.md](11-physics-and-structural-feasibility-plan.md) | 237 | 18 | 24 | 21 | 228b0f79798f83b1edfa256c4195270a875fcac9 |
| [12-gameplay-prototype-plan.md](12-gameplay-prototype-plan.md) | 188 | 16 | 20 | 14 | ddc55de689b0a88f0ed733acd6ea35cf2924fe63 |
| [13-domain-contract-and-input-safety-plan.md](13-domain-contract-and-input-safety-plan.md) | 223 | 18 | 24 | 21 | 90dfe31ee6e0ff056c95f4c792db8ddf890da37d |
| [14-transport-and-infrastructure-feasibility-plan.md](14-transport-and-infrastructure-feasibility-plan.md) | 202 | 16 | 24 | 19 | 44030c0e34d18f59bc3cdb502fa3327b8fcd0fa5 |
| [15-state-sync-and-performance-feasibility-plan.md](15-state-sync-and-performance-feasibility-plan.md) | 213 | 16 | 24 | 22 | 4b4a5bede49d0fa02ebfcf2563bfdd2f96ac425d |
| [16-game-foundation-and-headless-slice.md](16-game-foundation-and-headless-slice.md) | 223 | 17 | 22 | 20 | 34d232d0420e0d59851fab75fa8ba09154901c5d |
| [17-client-and-presentation-foundation.md](17-client-and-presentation-foundation.md) | 189 | 17 | 22 | 20 | 51925197dbe1c061221f484ad809d7e0536be529 |
| [18-construction-physics-and-control-slice.md](18-construction-physics-and-control-slice.md) | 220 | 18 | 24 | 21 | 52d10ab7447ca5370ef8f8def9ac365a71830e64 |
| [19-energy-signals-combat-and-destruction.md](19-energy-signals-combat-and-destruction.md) | 210 | 18 | 25 | 22 | 461c01bf3933d3b53ad688baafbf9e560de17008 |
| [20-early-shared-vertical-slice.md](20-early-shared-vertical-slice.md) | 231 | 18 | 25 | 23 | c18dcd062bac1be1e0ec771ce15709343144fa90 |
| [21-singleplayer-and-blueprint-completion.md](21-singleplayer-and-blueprint-completion.md) | 233 | 18 | 26 | 23 | 7d264c89e85f80eff4fd12ad996e624ad7706fb9 |
| [22-multiplayer-and-arena-completion.md](22-multiplayer-and-arena-completion.md) | 238 | 18 | 27 | 24 | 179654f6279c3b772b910df96dc1c1150c3228af |
| [23-mvp-content-ui-audio-and-polish.md](23-mvp-content-ui-audio-and-polish.md) | 308 | 18 | 27 | 22 | 63130b705c63f883a51c2fd7f0f1d0c6858d110f |
| [24-production-dependency-graph-and-critical-path.md](24-production-dependency-graph-and-critical-path.md) | 459 | 16 | 15 | 12 | f91724f391cd2e0a834a6dcd1e67b6064604988a |
| [25-iteration-backlog-and-definition-of-done.md](25-iteration-backlog-and-definition-of-done.md) | 394 | 16 | 16 | 14 | aa5552a8e7642856f8b04bcf7f2dc9fd6a603da3 |
| [26-effort-estimation-and-change-control.md](26-effort-estimation-and-change-control.md) | 436 | 16 | 16 | 10 | 7f5becc40d14c90c9288385e3d3e0af8f4eabab4 |
| [27-testing-audit-and-acceptance-plan.md](27-testing-audit-and-acceptance-plan.md) | 3790 | 16 | 18 | 15 | 2e0e2739495b355666209b3de45fbee6b0f035b3 |
| [28-ci-release-and-final-documentation-plan.md](28-ci-release-and-final-documentation-plan.md) | 163 | 18 | 20 | 15 | 977475ce7967fe39e123784025ddd22e9bee7365 |
| [29-complete-roadmap-and-milestone-register.md](29-complete-roadmap-and-milestone-register.md) | 860 | 14 | 14 | 9 | e04c0b21a5c0891d2233f03638aa168da9d9b0d6 |
| Prior total | 16222 | 437 | 586 | 465 | 30 files |

File counts agree with prior content recount 16,222 lines,437 decisions,586 roadmap risks,465 Critical. GitHub Compare Stage7→8.29 returns52 commits and30 added Markdown files, but reports0 additions for 8.29 despite its860 actual lines; use actual file content for line totals, not compare aggregate. The exact Stage7 and 8.29 recursive tree comparison independently found177 original blobs and207 current blobs, neither truncated, all177 original path+blob SHA unchanged, exactly30 new files under docs/stages/08-roadmap, only README outside docs. No production code, package.json, package-lock, workflows, assets or actual tests added. Blind unmodified by this work (no reference-repo write; not an audit of other authors or other repositories).

Relative Markdown link audit: normalized paths against actual reviewed repository tree, including cross-stage links. 00–07:303 occurrences,08–15:460,16–23:184,24–29:515, total1462 relative .md link occurrences, zero missing file targets. Repetitions intentional. This is path existence only, not a crawler check of external URLs, historical URL freshness, every anchor or semantic correctness of every cross-reference. Source documents for scope, foundation and critical ledger checks reopened separately. No current upstream package/provider/license claim.

Final file itself is additional 31st Markdown document; final content line count and diff must be checked after saving. Expected Stage8 final53 commits if this review is sole further commit; final repo208 blobs if no other changes. New definition totals after adding this document: 449 decisions,598 roadmap risks (473 Critical). This review adds no production package.

## 3. Product and source trace review

Actual [GDD MVP §21–23](../02-game-design/17-mvp.md), [8.1](01-scope-and-acceptance-baseline.md) and exact [8.29](29-complete-roadmap-and-milestone-register.md) registers checked. 22 included features and their original 8.1 row strings preserved,14 AC exact row strings/statuses preserved,24 candidate catalog positions across7 groups and 15 deferred/5 excluded retained. Three required modes Solo Sandbox, Multiplayer Sandbox2 and Battle Arena1v1; one RP-01, desktop browser keyboard/mouse and static Pages. Core loop Build→Test→Use→Break→Improve. Exact candidate catalog not24 native bodies; final definitions and balance unresolved. No mandatory account, server/DB, paid infrastructure or grind. No universal NAT or cold-cache offline promise. AC03 after assets available, no transport acquisition. Two actual physical devices for shared acceptance, not Local or same-browser substitute. Game/Engine network/browser-neutral; one Full authority and separate Limited players, exact scoped projection and safe input;72 reserved protocol messages and explicit enabled owner leaves. Preserve W2 and mandatory content; no reduced MVP fallback. 1,604 projected Stage7 paths are design names, not implementation requirements to scaffold.

| Requirement | Static review | Actual state |
| --- | --- | --- |
| MVP-S01–22 | exact baseline row match | all mandatory, no implementation proof |
| MVP-AC01–14 | exact baseline row match | 8 NOT_RUN,6 BLOCKED,0 PASS |
| Candidate catalog | 5+4+4+3+4+3+1=24 | definitions/geometry/config/balance pending |
| Deferred/excluded | 15/5 retained | not promised or silently added |
| Source independence | source contract retained | G6 NOT_RUN |
| Shared modes / approved profile | actual two-device requirement retained | G1/G2 BLOCKED, G7 NOT_RUN |
| Publication | Stage15 only, same audited artifact | G10 NOT_RUN |

8.27 user-facing summary reported7/7 AC status split; exact rows always8/6. 8.29 corrected aggregate, no acceptance status change. Scope impact tags in8.25/29 are candidate package relevance, not substitutes for source 8.1 AC suffix, and do not by themselves prove coverage. All22 features get actual specific oracle including cameras/gravity even where no distinct AC. Actual GDD/UX/ADD contract changes need explicit C2/C3 review.

## 4. Work-package, milestone and dependency audit

Source [8.24](24-production-dependency-graph-and-critical-path.md), [8.25](25-iteration-backlog-and-definition-of-done.md), [8.26](26-effort-estimation-and-change-control.md), [8.27](27-testing-audit-and-acceptance-plan.md), [8.28](28-ci-release-and-final-documentation-plan.md) and [8.29](29-complete-roadmap-and-milestone-register.md) reopened. Exact 163 original register aliases plus17 QA/TA plus13 CI/RL/FD =193 unique, all same source alias and canonical WP, no predecessor loss, all first163 E1 size strings match8.26. 193 package trace rows present. 16 M,24 IT+one recurring template,20 Q,10 G. M00–15 exit boundaries preserved; Q19 producer TA10 and Q20 producer RL05 included; FD03 final target. Q predecessor/evidence rows match8.9, G name/status/producer/consumer match8.9. 352 stored unconditional pairs incl recurring F10 template,2 Delta-only; no self/duplicate/missing endpoints. Independent wave topological sort and forward DP of complete saved graph at reviewed baseline, reverse ancestor check and iteration ordering.

| Metric | Full-only | Delta enabled |
| --- | ---: | ---: |
| Active finite WPs | 191 | 192 |
| Active nodes incl20 Q | 211 | 212 |
| Active hard edges | 348 | 353 |
| Topological levels | 137 | 137 |
| Cycles/missing/self/duplicate edges | 0 | 0 |
| Active nodes not reaching FD03 | 0 | 0 |
| Reversed iteration edges | 0 | 0 |
| Longest logical WP count to Q18 / Q20 / FD03 | 102 / 122 / 124 | 102 / 122 / 124 |
| Total low/base/high RP | 942 / 1522 / 3183 | 950 / 1535 / 3204 |
| Weighted Q18 low/base/high RP | 500 / 808 / 1631 | 500 / 808 / 1631 |
| Weighted Q20 low/base/high RP | 611 / 988 / 1980 | 611 / 988 / 1980 |
| Weighted FD03 low/base/high RP | 619 / 1001 / 2001 | 619 / 1001 / 2001 |

Recomputed directly from saved8.29 rows and compared exact source aliases/predecessors, not copied from chat. F10 actual instances each2/3/8 RP, count/edges unresolved, separate from finite graph. SS07 conditional8/13/21, no implicit enable or fallback. Corrective children/splits/actual rework, external wait, staffing and capacity unknown, not included. Relative unit/weighted chain is not time/critical-path schedule, no calendar or cost. No global M02 or iteration-complete edge beyond explicit prerequisites. Q05 separate Q06, Q07 controlled lab separate Q08, Q09 separate Q15; Q04 minimal approved subset not whole foundation; Q01 scoped actual headless Stage11 not Stage9 empty checker. Q16 not blocked by Q15, both join Q17. TR10-LAB controlled subpackage separate actual route; evidence and custody not inferred from logical completion. Q20/G10 computed after actual authorized publish/smoke; prepublication eligible not prior G10 PASS. No artificial self-gate. Both variants require later revalidation for actual F10 instances, source/contract changes, new child packages or profile selection.

## 5. Risk and evidence audit

Reparsed actual5 source backlogs and matched every canonical ID, definition line and candidate oracle line/REFINE marker to8.27 Appendix A, in source order. No mismatch or duplicate. 40 source aliases from7.46 normalized to NET-RSRCR, 7.36 NET-RESR unchanged. Separate39 TS critical candidate oracle lines verified. All221 unnumbered section source locators exact match Appendix C. Earlier Stage6/7 source row wording and original ID preserved by source-qualified pointer; this is a recheck of exact Stage8 source indices, not a new independent full semantic audit of all original Stage2–7 prose.

| Source register | Original risks | Critical |
| --- | ---: | ---: |
| [8.4 Design & technology](04-design-and-technology-risk-backlog.md) | 252 | 39 |
| [8.5 Core / Game](05-architecture-risk-backlog-core-and-game.md) | 593 | 406 |
| [8.6 Client / integration](06-architecture-risk-backlog-client-and-integration.md) | 334 | 240 |
| [8.7 Network foundation / protocol](07-network-risk-backlog-foundation-and-protocol.md) | 807 | 685 |
| [8.8 Network sync / recovery](08-network-risk-backlog-sync-and-recovery.md) | 709 | 584 |
| Total | 2695 | 1954 |

All1954 Critical have candidate row-level plan/oracle direction and remain PARTIAL (exact fixture, tolerances, approved owner leaves, actual tier or evidence may be incomplete). 27 other individually routed GDD/Art/UX entries;714 noncritical REFINE, no family-level closure. 221 question sections not risk rows, individual question items still need review. Direct assertion linkage:276 exact source assertion IDs,797 direct risk keys in Appendix A;19 CR assertions link42 source IDs,23 additional distinct keys; combined820/2695 (716/1954 Critical);1875 lack direct subplan link (may have candidate oracle row). Seven TAA gap assertions F08,GP01,DC03,DC12,SS01,ED01,TR10-LAB now proposed, but their exact risk/tier/fixture allocation remains pending. Total302 candidate assertions including7 TAA and19 CR;13 TAA suites are groups, not extra direct risk assertions. All candidate, no actual assertion PASS. No claim complete executable individual oracle design.

Roadmap risks previous586:534 indexed in8.27 Appendix B,18 in8.27 §9,20 in8.28 §11,14 in8.29 §10. Add12 in §10 here, total598 (473 Critical). Total numbered source+Roadmap 3293, Critical 2427; all open, no risk disposition inferred from plan or graph. RA/RR obligations retain exact source and due owner/gate; each new RFH risk below has individual candidate mitigation/check. 8.27 ledger +8.29 delta +8.29 own risk table +this review form complete identity register, not completed executable assertion manifest. Before READY, exact relevant owner, risk, actual scenario, fixture, independent oracle/tolerance, required tiers, evidence revision and approved profile; TA01 and TA09 review complete applicable individual manifest and actual dispositions, never defer mandatory safety until late audit. Unresolved specific risk criterion holds affected work. No blanket residual, no lowering required scope, no missing external device/provider treated as N/A.

## 6. Gate status and blocker ledger

All practical gates preserved, five BLOCKED and five NOT_RUN. No actual code/build/install/test, real native solver or transport, provider or performance qualification occurred in Stage8.

| Gate | Actual state | Concrete missing evidence / action | Earliest scoped path |
| --- | --- | --- | --- |
| G1 | BLOCKED | Pinned Trystero actual public SDK identity/ordered bytes/HOL/backpressure/custody and controlled close proof | TR01–06,TR10-LAB/Q07 |
| G2 | BLOCKED | Actual approved operator terms/privacy/limits and explicit no-mandatory-paid/account profile, real physical routes | TR07–11/Q08 |
| G3 | BLOCKED | Exact approved semantic command/held/result/config/event/state/Blueprint leaves; strict predicates, bounds and actual apply | DC/Q05,SS/Q09,SB/Q16 |
| G4 | BLOCKED | Actual pending/committed FIFO, neutral/revoked evidence, safe nonadvancing end, eligible fresh recovery | DC/Q06,SV/MA |
| G5 | NOT_RUN | Actual Rapier work/load/merge-split/continuation, W1/W2 real performance/bytes/fairness | PH/Q02/Q03,SS/Q15,MP/TA07 |
| G6 | NOT_RUN | Actual source/declaration/AST/runtime boundary, real independent headless and transport-free Solo | F04/F09/Q01,HF/CF/Q10/Q11,QA02 |
| G7 | NOT_RUN | Actual one Full/two Limited, Local and two physical computer remote, complete shared modes | SV/Q13/Q14,MA/Q17 |
| G8 | NOT_RUN | Actual parse/security/bounded fault, browser/native/SDK resource release or quarantine,100 cycles/30min soak | TR/CF/MA/TA06–08/Q19 |
| G9 | BLOCKED | Individual oracle refinement and actual source-qualified assertions and reviewed disposition | all WP DoR/DoD,TA01/09/10 |
| G10 | NOT_RUN | Same audited immutable artifact, current CI and hosting/profile/legal evidence, actual authorized Pages deployment and smoke | CI/RL/Q20 |

Unverified native/API and lock candidates, hardware, routes, human testers, permissions, actual fixture/capacity and legal/asset provenance remain explicit. No claim current external service terms, package compatibility, release URL live, guaranteed free hosting or universal connectivity. Full-only/conditional Delta profile decision later on actual evidence. Actual 60Hz authority and source budget targets remain candidate verification thresholds, no measured result. Independent eligible preparation possible without waiving dependent exit. Critical unknown integrity fails closed; no fabricated rollback or extra ticks. G1–4/G9 blocked do not block F01 inventory by themselves.

## 7. Reconciliation register

| ID | Conflict / limitation | Disposition |
| --- | --- | --- |
| RFH-C01 | Project plan Stage9 basic CI vs8.10 no workflow until Stage14 | 8.28/29 conservative interpretation: Stage9 local CI-ready contract and F07 checks; literal early workflow only explicitly reviewed authorized change. Historical plan unchanged; disclose this unresolved wording discrepancy to next stage. |
| RFH-C02 | Prior aggregate acceptance 7/7 vs source8/6 | 8.29 corrected aggregate only, exact14 rows unchanged |
| RFH-C03 | Compare0 additions for8.29 despite actual860 lines | Actual content counts and exact tree hashes authoritative; compare used for file scope/commits |
| RFH-C04 | Stage9 baseline smoke vs Q01 actual headless | F07 minimal tooling/bootstrap evidence; actual independent Game F09 at Stage11, no fake G6 PASS |
| RFH-C05 | G10 required in release exit including its own pass | Compute postpublish G10/Q20 from applicable G1–9, current artifact/CI/actual AC; prepublish eligibility separate |
| RFH-C06 | Candidate oracle/impact tags and 302 assertions mistaken for complete risk coverage | 714 REFINE,221 sections, all critical PARTIAL,7 gap allocations pending; actual risk dispositions open |
| RFH-C07 | RP estimate hides recurring/corrective/external effort | Exclude unknown instance count, rework, waiting and resources; rebaseline at actual DoR/change |
| RFH-C08 | Projected tree vs actual docs-only repository | Actual177→207 pre-review blobs; no scaffold of1604 names, exact actual paths only |

TS6.0.3 supersedes earlier TS7 candidate per5.22; no unreviewed changes to native backend, SDK or public schema. Future actual changes use8.26 C0–C4, exact owner/consumer and affected assertions/gates, evidence invalidation, both graph variants revalidated. Stage8 design review is not certification of every source fact or oracle adequacy.

## 8. Stage9 Foundation handoff — exact first work

Stage9 M00 / IT00: seven finite packages, low/base/high20/31/63 RP (check from exact per-row bounds). No fixed duration. All DRAFT until actual DoR and stage authorization. Root F01 is first eligible *candidate*, no earlier prerequisite, not automatically READY. After user starts Stage9, first inspect actual repository/working tree and actual execution environment; pin the actual final Stage8 commit (this file's commit, not reviewed predecessor). If HEAD differs, inspect diff and reconcile current authorized baseline rather than reset. GitHub tree evidence is remote only; local OS/architecture/node/npm/git, clean working tree, ability to execute and tool access remain unknown. Connector-only file edits cannot demonstrate install/build/runtime. If actual runner absent, record BLOCKED for relevant execution evidence, do not claim clean install or test pass. No source mutation for F01 inventory. Exact environment and manifests before F02; no npm install during planning. Stage9 plan/review docs location candidate follows project conventions and exact authorized paths, no extra unrequested files.

| Alias / canonical WP | Hard prerequisite | Output and actual exit | RP low/base/high |
| --- | --- | --- | --- |
| F01 / WP-FOUND-ENVIRONMENT | — | Inventory actual baseline/worktree, node/npm/git/OS/arch, exact candidate manifests/provenance; identify actual unsupported/missing prerequisites | 2/2/3 |
| F02 / WP-FOUND-LOCK | F01 | Reviewed root private ESM manifest and one lock; actual artifacts/engines/peers/scripts/licenses/native optionals and clean npm ci twice without drift | 3/5/13 |
| F03 / WP-FOUND-CONTEXTS | F02 | Strict independent Engine/Game/Client/Tools type contexts, actual positive/negative fixtures; no DOM/Node leakage | 3/5/8 |
| F04 / WP-FOUND-BOUNDARY-CHECKER | F03 | Actual TS/SFC resolver and allowed import/declaration/runtime graph, all source incl unused, negative controls and unresolved fail closed | 5/8/21 |
| F05 / WP-FOUND-STATIC-BOOTSTRAP | F03 | Minimal Vite/Vue browser bootstrap at project base, actual static build/local prefix/asset smoke; no Pages or gameplay | 2/3/5 |
| F06 / WP-FOUND-TEST-RUNNER | F03,F04 | Actual independent unit/property/component/browser runner fixtures and deliberate failure/no-test controls | 2/3/5 |
| F07 / WP-FOUND-LOCAL-CHECK | F04,F05,F06 | Actual clean checkout/npm ci/nonmutating checks/build and source/artifact scan; exact commands/results/diff and evidence | 3/5/8 |

F04/F05 may proceed independently after F03, F06 requires actual F04; F07 joins. F04 upper21 requires decomposition/review before READY per8.26. M00 only actual scoped exit F07; full actual headless Q01 later F09, no production gate inferred. First next task F01 with its existing assertion FT-A01 and exact risk links TS-DTR04,TS-PLR08; reopen source risk rows and actual oracle before READY. Candidate path ENV from8.25: read-only inventory, exact approved evidence document path, no source changes. Record actual base/owner/allowed paths/source refs/expected results and actual evidence or blocker. No execution beyond authorized task and exact allowed paths. Do not copy Blind, create all projected paths, add packages not reviewed, enable network or workflow, publish, spend, or invent successful commands.

### Canonical dependency inventory and minimum setup

Reopen [5.22](../05-tech-stack/22-tech-stack-review.md), [8.10](10-foundation-and-toolchain-qualification-plan.md), [6.2](../06-architecture/02-repository-and-package-architecture.md), [6.3](../06-architecture/03-module-and-dependency-architecture.md), [6.39](../06-architecture/39-testing-diagnostics-and-verification.md), [6.41](../06-architecture/41-complete-project-structure.md), [7.50](../07-networking/50-complete-networking-project-structure.md). Candidate versions carried from source, not refreshed availability claims: Node24.23.0, npm11.21.3, TS6.0.3, Vite8.4.1, Vue3.5.47, three0.187.0, Rapier compat0.21.0 conditional, bitecs0.4.0 conditional, gl-matrix3.4.4, Pinia4.1.0 and @vue/devtools-api8.2.1, Reka2.12.0, @lucide/vue1.88.0, idb8.0.4, zod4.6.7, trystero0.27.0 conditional, vue-i18n11.4.25. Exact 13 runtime candidates and20 environment/dev rows in8.10 §3; @types/node exact patch, compiler/ESLint/VTU/axe peers, browser binaries and native platform artifacts still require actual review. No automatic version upgrade, force/legacy-peer-deps, blanket skipLibCheck or ambient DOM in Game/Engine. Actual source license/notice and install scripts reviewed before use; no competing engine/network package by default. Root private ESM manifest, single npm lock and node_modules; no child package manifests/workspaces by default. Engine/Game ES2022 types[] no browser/Node/worker/client; Game→public Engine only. Client DOM/Vite, tools Node, tests separate. Exact commands per actual scripts, not assumed available now.

Candidate minimal root configs from8.10 §8 package.json/package-lock.json, tsconfig.base.json, tsconfig.json, tsconfig.node.json, eslint.config.mjs, prettier.config.mjs, .prettierignore, .editorconfig, .gitignore, vitest.config.ts, playwright.config.ts if needed; engine/tsconfig.json, game/tsconfig.json, apps/client/tsconfig.app.json, apps/client/vite.config.ts and index.html, minimal main.ts/App.vue, approved compiler/test fixtures and public seam only if necessary. Actual exact file allowlist per WP; no broad path creation, no .github workflow by default, no Game gameplay systems, protocol, transport init, art or app features. CI-ready local contract not actual Actions. Vite candidate /build-and-break/ static base, actual local smoke only. No raw SDK/DOM in Engine/Game, no networking in Solo. Each required check actual results, source graph and negative controls; empty graph not architecture qualification. Record actual failure and stop affected dependent branch.

## 9. Subsequent stage boundaries and final exit

Stage10 F08/IT01 M01: actual four AGENTS.md (root,engine,game,apps/client), canonical thematic docs, nine candidate skills under .ai-core, verified actual scripts, exact source mapping and authority consistency. No documentation/skill framework as runtime dependency. Stage11 F09/Q01 real actual independent headless instances, then risk-first scoped Q02–18 and integrated M02–10; per-slice F10 actual. Prototype after scoped physics, minimum leaf/safety qualified; early actual shared Local then physical Remote before full Solo completion. Complete QA/TA Stage12/13 M11/12 Q19, Stage14 CI05/M13 nonpublishing workflow, Stage15 explicit artifact-bound release and actual Q20/M14, Stage16 FD03/M15 actual released docs. All future stages unexecuted. 8.25 DoR/DoD and8.26 change control, 8.27 evidence and8.28 publication boundaries remain governing.

| Stage8 completion criterion | Review result |
| --- | --- |
| 30 substeps /31 documents | Previous30 read; final review to be persisted and verified |
| Full milestone/package register, exact declared acyclic graph | PASS static (193 WP,16 M,20 Q,10 G; two variants) |
| All mandatory scope/AC and exclusions | PASS static (22/14,24 candidate,15/5; no pass of AC) |
| All source risk identities and candidate critical directions | PASS index only; PARTIAL executable oracle detail, 714 refinements/221 item review and seven exact allocations retained |
| All prior relative Markdown file link targets | PASS path-existence only (1462/1462) |
| Stage9–16 boundaries and F01 entry | PASS planning; no actual readiness |
| No production, install, CI, external action or release | PASS repository diff/tree scope; no practical evidence |

Final review disposition **Stage8 planning complete with explicitly open qualification and detailed individual-evidence gaps**, subject to persisted file verification. Source plan explicitly permits recording incomplete mappings, so G9 stays BLOCKED rather than inventing assertions. Stage9 actual authorized F01 only next. No further Stage8 substep; no automatic execution. No use of completion as MVP readiness, no gate closed, no risk closed.

## 10. New planning risks — individual RR additions

| ID | Risk | Severity | Candidate individual verification / mitigation |
| --- | --- | --- | --- |
| ROAD-RFHR01 | Final plan completion mistaken for actual implementation readiness | Critical | Require actual Stage9 authority and F01 DoR; all execution WPs DRAFT |
| ROAD-RFHR02 | Candidate package versions assumed installable or compatible | Critical | Actual manifest/tarball/engine/peer/license/native audit F01/F02 |
| ROAD-RFHR03 | Relative path existence interpreted as all source semantics valid | High | Reopen exact owner source and review cited section before affected WP |
| ROAD-RFHR04 | Initial CI scope discrepancy causes unauthorized workflow activation | Critical | F07 local default, explicit reviewed change for any earlier CI |
| ROAD-RFHR05 | Projected tree created wholesale | High | Exact minimal files justified by F03–F06, no scaffold of projected1604 |
| ROAD-RFHR06 | Incomplete critical/noncritical oracle treated as accepted risk | Critical | Retain RA/RR/QSEC identity; concrete fixture/oracle/tier and due gate before READY |
| ROAD-RFHR07 | Unknown recurring F10 count and corrective work hidden in plan total | High | Separate per-instance/child estimates and rebaseline |
| ROAD-RFHR08 | Repository snapshot used as proof of developer environment | Critical | Actual execution environment/working tree inventory and verified commands at F01 |
| ROAD-RFHR09 | Stage9 empty/minimal graph counted as full G6 PASS | Critical | F04 negative controls then actual F09/F10 and later source audit |
| ROAD-RFHR10 | Approval for Stage8 plan interpreted as release/provider permission | Critical | No external activation, cost or publication without explicit appropriate authorization |
| ROAD-RFHR11 | New roadmap review risks lost from individual ledger | High | RR review additions individually indexed in this document |
| ROAD-RFHR12 | Actual revision changes invalidate handoff without review | Critical | Compare current HEAD and actual changes, apply C0–C4 and update affected evidence |

All OPEN. Each RR-ROAD-RFHRxx identity, source here, candidate check above, applicable owner/stage determined by actual DoR and8.27 risk disposition. Final totals: 449 ROAD decisions,598 ROAD risks,473 Critical ROAD,3293 total numbered original+Roadmap risks,2427 Critical total. Actual implementation/qualification unstarted. Final action at Stage8 is save this review, reread and verify exact final diff/tree; next stage starts from actual final commit. 
