# Rivet Paradox — Risk Prioritization & Evidence Model

## 8.3 — Risk Prioritization & Evidence Model

**Date:** 2026-12-07  
**Status:** planning model; individual risk backlog and all practical evidence pending.  
**Pinned baseline:** djakuzi/build-and-break main 8e2dd553772369b661b707ba6cbd625e32c88a13.  
**Plan:** [Roadmap plan](00-roadmap-plan.md), [Scope baseline](01-scope-and-acceptance-baseline.md), [Delivery model](02-delivery-strategy-and-milestone-model.md).

## 1. Source contracts and alternatives

Reopened [08-roadmap/00-roadmap-plan.md](../08-roadmap/00-roadmap-plan.md), [08-roadmap/01-scope-and-acceptance-baseline.md](../08-roadmap/01-scope-and-acceptance-baseline.md), [08-roadmap/02-delivery-strategy-and-milestone-model.md](../08-roadmap/02-delivery-strategy-and-milestone-model.md), [02-game-design/19-gdd-review.md](../02-game-design/19-gdd-review.md), [03-art-direction/16-art-direction-review.md](../03-art-direction/16-art-direction-review.md), [04-ui-ux/18-ui-ux-review.md](../04-ui-ux/18-ui-ux-review.md), [05-tech-stack/22-tech-stack-review.md](../05-tech-stack/22-tech-stack-review.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [07-networking/51-network-testing-architecture.md](../07-networking/51-network-testing-architecture.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [05-tech-stack/20-testing-and-diagnostics.md](../05-tech-stack/20-testing-and-diagnostics.md), [06-architecture/17-structural-graph-and-assemblies.md](../06-architecture/17-structural-graph-and-assemblies.md), [06-architecture/26-state-history-and-recovery.md](../06-architecture/26-state-history-and-recovery.md), [07-networking/29-command-results-and-input-recovery.md](../07-networking/29-command-results-and-input-recovery.md), [07-networking/36-state-validation-and-resynchronization.md](../07-networking/36-state-validation-and-resynchronization.md), [07-networking/46-network-resource-protection-and-diagnostics.md](../07-networking/46-network-resource-protection-and-diagnostics.md), [07-networking/47-network-performance-and-infrastructure-budgets.md](../07-networking/47-network-performance-and-infrastructure-budgets.md). Pinned actual tree180 README/docs blobs, no source. Stage2–4 registers include questions and nonuniform priority vocabulary; Stage5/6/7 register columns differ. Preserve source rather than imposing guessed severity or lossless parsing by one generic regex. The eight concrete examples below read actual source rows; not all prior rows have been individually mapped in this step.

| Alternative | Reason | Decision |
| --- | --- | --- |
| Numeric probability × impact / RPN | No measured probability, misleading arithmetic and compensation for hard invariants | Reject |
| Sort by source severity only | Ignores dependency readiness, exposure, uncertainty and due milestone | Reject as sole rule |
| One risk family = one passed test | Drops individual oracle obligations and evidence scope | Reject |
| Ordinal dependency-driven prioritization + explicit per-row assertions | Retains source, blockers, readiness and evidence context | Accept |

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| ROAD-RISK01 | Risk identity | Lossless source-qualified record and canonical aliases |
| ROAD-RISK02 | Source hierarchy | Preserve severity and distinguish source vs planning fields |
| ROAD-RISK03 | Prioritization | Hard dependencies and ordinal categories, no probability product |
| ROAD-RISK04 | Severity and exposure | Record potential consequence and conditions without false precision |
| ROAD-RISK05 | Dependency and uncertainty | Evaluate blocking reach without invented graph weights |
| ROAD-RISK06 | Risk links | Separate causal links and shared verification from actual scheduling edges |
| ROAD-RISK07 | Work package mapping | Each critical row has actionable plan and concrete oracle |
| ROAD-RISK08 | Evidence tier | Match oracle to proof required, not easiest test |
| ROAD-RISK09 | Assertion identity | Versioned scenario and independent oracle |
| ROAD-RISK10 | Evidence record | Actual artifact, method, context and observation |
| ROAD-RISK11 | Independent status axes | Risk disposition, planning coverage, execution and assertion status separate |
| ROAD-RISK12 | Closure and residual policy | All applicable obligations with independent evidence |
| ROAD-RISK13 | Invalidation and conflict handling | Version evidence and re-evaluate affected scope |
| ROAD-RISK14 | Inventory and coverage audit | Denominators are actual definitions; no global coverage claim |
| ROAD-RISK15 | Handoff and review | Use one reusable planning format for8.4–8.9 |

## 3. Decisions

### 8.3.1. Risk identity (ROAD-RISK01)

**Принято:** RiskKey = (repo, source relative path, exact local ID). Source revision and row locator are provenance, not a new risk per commit. Preserve original wording, priority, gate, mitigation and language. For unnumbered actual source risk use explicit locator qualified by source heading/row and revision, not invented historical ID; mark synthetic planning key separately. Repeated references and review indices do not count as new definitions. 7.46 NET-RESR01–40 canonical NET-RSRCR01–40; 7.36 retains NET-RESR01–28. Historical bare overlapping ID is ambiguous without source. Same source-local collision if present is unresolved until explicit mapping, never silently overwritten.

### 8.3.2. Source hierarchy (ROAD-RISK02)

**Принято:** Read actual definition tables and original source, not previous chat counts. Recognize source English/Russian severity labels and different table columns. Normalize Critical/Критический, High/Высокий, Medium/Средний, Low/Низкий with documented case/inflection mapping. Открытый or absent severity is UNCLASSIFIED, not Low or a lifecycle status. ADD risks may lack severity column. Any new assessed severity separate with reason/reviewer; conservative HOLD on potentially mandatory harm pending triage. Never lower source priority or erase unresolved risk. Counts are record counts, not confirmed defects or distinct failure modes.

### 8.3.3. Prioritization (ROAD-RISK03)

**Принято:** Reject numerical RPN or guessed likelihood and undifferentiated critical-first backlog. Use PRIO-0 foundation/early feasibility blockers, PRIO-1 current milestone hard risks, PRIO-2 integration/qualification and later applicable work, PRIO-3 deferred-to-due milestone/nonblocking work. Rank within feasible ready set using blocker scope, dependency impact, severity, exposure and uncertainty; review gate deadlines. No risk priority overrides stage permissions or hard WP prerequisites. Priority labels are planning only, unrelated to protocol P0–P4.

### 8.3.4. Severity and exposure (ROAD-RISK04)

**Принято:** Preserve normalized source severity; assess consequence scope (invariant/mandatory acceptance, feature, quality, cosmetic), affected mode and observed trigger. Exposure routine, conditional, fault/adversarial, unknown; retain multiple contexts. No unsupported likelihood percentage; rare trigger may be critical. Unknown scope/exposure is a research question not low exposure. Risk priority separate from severity and closure.

### 8.3.5. Dependency and uncertainty (ROAD-RISK05)

**Принято:** Impact foundation/cross-owner, milestone, local, unknown; cite actual dependent requirements, candidate WPs and G1–G10 scopes. Uncertainty contract missing, feasibility unmeasured, implementation unverified, qualified-for-scope, unknown; multiple flags possible. Qualification bounded to artifact/profile. Unknown high-impact risk gets explicit investigation, not numeric downgrade. 8.9 and8.24 verify dependency graph, no current claim of exact critical path.

### 8.3.6. Risk links (ROAD-RISK06)

**Принято:** Risk relation blocks, dependsOnEvidence, amplifies, related, sharesAssertion; source-qualified endpoints and explanation, no inferred equivalence. Only actual WP requiresArtifact/requiresEvidence edges are hard scheduling graph under8.2. Many-to-many risk/test mapping permitted if each row has explicit covered assertion and coverage rationale; same scenario may need multiple assertions. No deletion or merging records based on similar wording.

### 8.3.7. Work package mapping (ROAD-RISK07)

**Принято:** 8.4–8.8 read original risk rows, preserve exact source priorities and gates. Each critical row links specific planned WP or declared provisional owner/outcome key, scenario, assertion, preconditions, actions, expected result, tolerance/bound if numeric, evidence tier, gate scope, stage, blocker, failure disposition and status. Later8.24/29 resolve provisional WP keys to exact package IDs. Noncritical rows retain owner/gate and concrete closure plan; elevate if blocking. Incomplete rows explicitly listed by key with reason/owner/next step, not hidden or counted complete.

### 8.3.8. Evidence tier (ROAD-RISK08)

**Принято:** Keep7.51 A/U/P/I/F/E/N/B labels and independent actual evidence: source AST and declarations A, unit U, property/fuzz P, real Game/Local integration I, deterministic faults F, actual browser E, physical transport N, measured performance B. Design checks separately PLAN. Multiple required tiers conjunctive. Actual physical facts from real Engine, no solver mock, synthetic time not browser proof, Local not remote. No single coverage percentage used as evidence.

### 8.3.9. Assertion identity (ROAD-RISK09)

**Принято:** ScenarioId is source-qualified existing scenario or new unique planning identifier; AssertionId unique within scenario, pinned revision. Record coverage rationale per risk to assertion; describe preconditions/fixture, legal action and fault boundary, expected observation and fail condition. Exact discrete facts, measured domain tolerance defined before run, independent model/oracle not same production function. If tolerance/fixture unresolved mark PARTIAL/BLOCKED, no fake completeness. No external/provider traffic or practical tests at stage8.

### 8.3.10. Evidence record (ROAD-RISK10)

**Принято:** Extend8.2/7.51 with evidence ID, actual commit/build/config/profile/contract/oracle revision, fixture/seed, environment, permission scope, required tier, expected and actual observation, sample/failure/unknown counts, bounded sanitized artifact refs and status. No PASS without actual observation and applicable tier. Preserve failed evidence and reproducibility. No raw secrets/hidden scoped state/peer IP in shared records. Cross-device time only calibrated or same-clock, unknown not zero.

### 8.3.11. Independent status axes (ROAD-RISK11)

**Принято:** Mapping status UNMAPPED/PARTIAL/PLANNED; work state from8.2; assertion NOT_RUN/PASS/FAIL/BLOCKED/NOT_APPLICABLE; risk OPEN/MITIGATION_PLANNED/MITIGATION_IN_PROGRESS/VERIFICATION_PENDING/MITIGATED/ACCEPTED_RESIDUAL/NOT_APPLICABLE. PLANNED means concrete plan including dependencies and explicit fixture/tolerance closure if needed; unresolved material oracle remains PARTIAL. Historical risk rows remain retained. All source practical evidence pending; no risk closed because plan exists. Risk status rollup cannot treat an experiment DONE or skipped as PASS.

### 8.3.12. Closure and residual policy (ROAD-RISK12)

**Принято:** MITIGATED only required current assertions pass, owner verifies invariant and affected scope, no unresolved blocking result. ACCEPTED_RESIDUAL requires explicit documented authorized review, rationale, affected scope, expiry/review trigger and monitoring; cannot waive mandatory safety, identity, resource integrity, source independence, scope/AC or release permission. NOT_APPLICABLE requires explicit source/context justification and evidence, not cancellation of mandatory feature. Reopen on invalidation, recurrence or scope change; preserve previous disposition. Gate families G1–G10 retain7.52 semantics.

### 8.3.13. Invalidation and conflict handling (ROAD-RISK13)

**Принято:** Changes to source/contract/algorithm/build/profile/native package/fixture/oracle/environment invalidate relevant evidence unless explicit applicability analysis proves unaffected. Retain historical observation, current status NOT_RUN/BLOCKED pending requalification, re-open dependent risk/gate; later failure overrides current pass for applicable case, no last-result masking. Stop dependent work on mandatory fail; bounded rework/alternative or escalate, independent tasks allowed only per8.2.

### 8.3.14. Inventory and coverage audit (ROAD-RISK14)

**Принято:** Stage5 review225 rows/39 critical; stage6 review919 prior +8 review risk rows (641 prior critical +5 review critical); full recount at8.5/6; stage7 review1516 rows/1269 critical/247 high; these are source-reported baselines, not independent recount today. Stage8 current36 prior risk rows/23 critical from saved8.1/2. Stage2–4 heterogeneous risk/open-question registries need actual scan at8.4. Do not sum into authoritative cross-stage total until source definitions counted. Report source coverage, planned row coverage, exact assertion coverage, executed and passed separately, with denominator and unknown. Scope and release acceptance tracked separately.

### 8.3.15. Handoff and review (ROAD-RISK15)

**Принято:** WP-RISK-MODEL is this planning document. WP-RISK-BACKLOG split8.4 design/technology,8.5 architecture6.1–27,8.6 architecture6.28–42,8.7 networking7.1–29,8.8 networking7.30–52,8.9 cross-domain links including new Roadmap risks. G9 remains blocked until individual plans and actual evidence at relevant stages; no runtime claim. Examples below are illustrative concrete mappings grounded in actual source rows, not full risk backlog or closed evidence. 8.27/29/30 audit and later13/15 practical gate. No source/dependency/provider changes.

## 4. Lossless source record

| Field | Meaning |
| --- | --- |
| sourceKey | repo + original relative path + exact local ID; unnamed definition explicit locator, separately flagged |
| sourceRevision / locator | Pinned Git revision, heading/table and row locator; raw source row retained |
| canonicalId | Existing accepted alias, otherwise original ID; does not replace sourceKey |
| sourceStatement | Exact wording, no translation replacing original |
| sourcePriority / sourceGate / sourceMitigation | Exact original values including missing, unclassified or open |
| normalizedSeverity | Critical / High / Medium / Low / UNCLASSIFIED, mapping provenance |
| assessedConsequence | Invariant/mandatory acceptance, feature, quality, cosmetic or unknown; rationale |
| exposure / uncertainty / dependencyImpact | Explicit categorical contexts, not probability |
| affectedScope | MVP-S / AC / mode / owner / contract / profile or explicit none |
| plannedPriority / dueMilestone | PRIO-0..3, rationale, due gate; revisable |
| relations / workPackageRefs | Qualified risk links, provisional owner/outcome or exact WP, stage |
| mappingStatus / disposition | Separate from evidence and work state |
| assertionLinks | One or more specific scenario/assertion links with coverage rationale |
| blocker / nextAction | Named missing condition, owner, next planning/verification action |
| history | Review, prior status, change and invalidation provenance |

Normalize language-specific priority tokens only with explicit mapping. "Открытый" is not a severity tier. Missing column remains UNCLASSIFIED; assess planning consequence conservatively, never discard. Original source gates are not overwritten by current stage assignment. For 7.46 canonical aliases NET-RSRCR01..40 retain original source-qualified NET-RESR01..40; 7.36 original unchanged. Decision aliases NET-RSRC01..19 remain governed by7.52, not new risk definitions.

## 5. Priority model

| Priority | Trigger | Example | Scheduling rule |
| --- | --- | --- | --- |
| PRIO-0 | Fundamental blocker or high-impact unresolved feasibility/contract question needed before dependent implementation | G1/G2 transport/profile, G3/G4 semantic safety, foundational native physics or G5 representation, G6 actual independence | Earliest authorized bounded investigation, hold dependent WPs |
| PRIO-1 | Critical invariant or mandatory prerequisite for next milestone/slice; not foundational unknown | Exact sequence and scoped admission, structural integrity, committed outcome, history ownership | Before dependent package exit and applicable next use |
| PRIO-2 | Integration, scale, lifecycle or quality qualification not blocking earlier independent slice | W2 full-system CPU/heap, browser/UX, soak, full compatibility and fairness | Before affected milestone acceptance; promote if it becomes a prerequisite |
| PRIO-3 | Later due review or nonblocking quality improvement, never automatic waiver | Final name review, release documentation, optional polish | Before declared due milestone/release; promote if prerequisite |

Order of decision: (1) determine applicable stage/permission and hard prerequisites; nonready package HOLD, schedule investigation of blocker if ready; (2) determine priority by actual blocking reach and due milestone; (3) within same tier order fundamental/cross-owner then milestone then local impact, unresolved mandatory consequences before nonblocking quality; (4) consider source severity, exposure and uncertainty, with explicit rationale rather than arithmetic; (5) tie by nearest mandatory gate then stable source key. If dependency impact or consequence unknown and may affect mandatory scope, plan investigation before dependent work. A later mandatory release risk is never optional; promote when due. Security/safety failures gate affected operations immediately irrespective of scheduling tier. PRIO is not protocol queue priority and not a date. Priority examples are preliminary until detailed dependency register.

| Dimension | Values / rule |
| --- | --- |
| Source severity | Retain original and normalized enum; unclassified triage |
| Consequence | Invariant/mandatory, feature, quality, cosmetic, unknown |
| Dependency impact | Foundation/cross-owner, milestone, local, unknown; cite affected work |
| Exposure | Routine, conditional, fault/adversarial, unknown; multiple tags possible |
| Uncertainty | Contract missing, feasibility unmeasured, implementation unverified, qualified scoped, unknown |
| Evidence | Required tiers and exact versioned context, not confidence percentage |

Risk links blocks/dependsOnEvidence/amplifies/related/sharesAssertion require source-qualified endpoints and explanation. Risk graph may contain mutual relationships; hard WP prerequisite graph must be acyclic. At8.9/24 validate actual causal scheduling links, not convert every relation to a hard edge. Same root cause does not delete source rows.

## 6. Risk-to-assertion planning format

```text
RiskKey + CanonicalId + SourceRevision
  -> WP key (or explicitly provisional owner/outcome), Stage, Milestone
  -> Gate instance (GateId, scope/profile, contract/build, oracle revision)
  -> ScenarioId + AssertionId + coverage rationale
  -> Preconditions / fixture / legal action sequence / injection boundary
  -> Expected observation / independent oracle / bound or tolerance
  -> Required evidence tier(s), environment and evidence artifact plan
  -> Failure disposition / blocker / owner / next action
  -> MappingStatus, AssertionStatus, RiskDisposition
```

Required per critical row; noncritical retains exact source, accountable owner/gate and concrete closure plan; critical effective blocker additionally gets full mapping. Assertions must be specific enough to distinguish the prohibited behavior from allowed behavior. One scenario can cover multiple risks via separately named assertions; same assertion reused only with explicit per-row coverage rationale. Unresolved concrete oracle, input or owner contract -> PARTIAL and exact closure task; not a fake PLANNED row. No orphan keys or generic "test later" for critical risks. Historical reference counts never counted as new definitions.

| Evidence tier (7.51) | Required evidence |
| --- | --- |
| PLAN | Static document checks; not implementation evidence |
| A | Actual source/declaration/AST graph, not model only |
| U / P | Unit / bounded property and fuzz with independent oracle |
| I | Actual Game/Match and Local integration, committed facts |
| F | Controlled fault injection, named boundary and custody |
| E | Actual browser normal UI / lifecycle; test build distinct from release |
| N | Actual SDK and physical devices/approved route |
| B | Measured workload, environment and sample denominators |

Multiple required tiers are conjunctive, no substitution. Domain numeric tolerance must be predeclared by owner and bound to fixture; exact identities, permissions, committed outcomes, counts and discrete facts use exact assertions. No universal epsilon. Native resource unknown or peer outcome unknown never interpreted as zero or success.

## 7. Versioned evidence model

| Field | Required content |
| --- | --- |
| evidenceId / assertionRef | Unique record, source-qualified scenario, assertion and oracle revision |
| riskRefs / scope | Explicit covered risk keys and scope/AC/contract, gate instance |
| provenance | Actual source commit, build ID, profile/config/digest, dependency versions |
| environment | OS/browser/device/fixture/workload, actual route/injection boundary as applicable |
| execution | Authorized method, seed/path, conditions, sample and failure counts |
| expected / actual | Independent declared oracle, actual observation, tolerances and unknowns |
| artifacts | Bounded reproducible sanitized trace/test/measurement references |
| status / applicability | NOT_RUN/PASS/FAIL/BLOCKED/NOT_APPLICABLE, reason and review |
| review / invalidation | Owner, applicability scope, changes and current/superseded evidence |

Do not store credentials, native peer addresses, private Full Game facts or raw malicious/secret payloads in shared evidence; use approved synthetic fixture and redacted facts. No user/device identity required beyond qualification context. Cross-clock comparisons only with recorded calibration uncertainty; otherwise same-clock observations or unknown. Failed results retained. No actual evidence created in8.3 except document/structure checks.

## 8. Status and closure rules

| Axis | Values | Rule |
| --- | --- | --- |
| Mapping | UNMAPPED / PARTIAL / PLANNED | Concrete plan only, never an actual pass |
| Work | DRAFT / READY / IN_PROGRESS / VERIFYING / BLOCKED / DONE / SUPERSEDED | 8.2 unchanged |
| Assertion | NOT_RUN / PASS / FAIL / BLOCKED / NOT_APPLICABLE | Actual evidence only; N/A justified and cannot waive mandatory scope |
| Risk | OPEN / MITIGATION_PLANNED / MITIGATION_IN_PROGRESS / VERIFICATION_PENDING / MITIGATED / ACCEPTED_RESIDUAL / NOT_APPLICABLE | Historical source record retained regardless of current disposition |

MITIGATION_PLANNED requires a concrete mapped plan; partial mapping stays OPEN. VERIFICATION_PENDING means mitigation implementation exists but required evidence not yet complete. MITIGATED requires all required applicable assertions PASS on current compatible artifact/scope, owner review and no contradictory actual evidence. A failed assertion keeps risk unresolved; experiment DONE not PASS. ACCEPTED_RESIDUAL requires explicitly authorized rationale, scope, monitoring and review trigger; cannot waive mandatory safety, permissions, ownership, source independence, core MVP or release criteria. NOT_APPLICABLE requires explicit applicability justification and evidence, not hiding missing functionality. Reopen invalidated dispositions; preserve old evidence and reason. G9 still blocked, all practical gates from7.52/8.1 unchanged. No risk disposition moved to MITIGATED by planning.

```mermaid
flowchart TD
 R[Source risk OPEN] --> P[Concrete planned mitigation]
 P --> I[Authorized implementation]
 I --> V[Required scoped verification]
 V -->|All applicable PASS and review| M[Mitigated]
 V -->|Fail or blocked| F[Open or rework]
 F --> P
 M -->|Evidence invalidated| F
 R -->|Explicit authorized review| A[Accepted residual or N/A]
 A -->|Scope or assumption changed| F
```

A mandatory gate failure blocks dependent work. Invalidation triggers: changed domain rule, public contract, native dependency, artifact/profile, fixture/oracle, execution environment or discovered contradiction. Analyze exact impacted scope; do not invalidate unrelated evidence mechanically or silently reuse affected pass. Keep prior evidence immutable, set current assertion NOT_RUN/BLOCKED and risk reopened when relevant. No last-pass masking.

## 9. Concrete source-grounded examples

Examples are proposed individual mappings, not comprehensive source-risk backlog. Exact source rows extracted at pinned head. EX01..08 are local illustrative assertion IDs (namespace 8.3), not new executable test IDs. Existing7.51 scenario links reused where applicable. Missing concrete native bounds, fixtures and domain tolerances are explicit closure tasks for designated substeps. All eight examples PARTIAL until concrete package/fixture/oracle closure as applicable, risk OPEN. Source wording/severity preserved.

| Source and local ID | Canonical | Original risk | Source severity | Priority | Future step / milestone / actual stage |
| --- | --- | --- | --- | --- | --- |
| [05-tech-stack / TS-TDR03](../05-tech-stack/20-testing-and-diagnostics.md) | TS-TDR03 | Browser automation mistaken for actual NAT/device feasibility | Critical | PRIO-0 | 8.14 / M02 / 11,13 |
| [06-architecture / ARCH-STRUCTR02](../06-architecture/17-structural-graph-and-assemblies.md) | ARCH-STRUCTR02 | Alternate path or parallel edge missed on deletion | Critical | PRIO-0 | 8.11 / M02 / 11 |
| [06-architecture / ARCH-HISTR05](../06-architecture/26-state-history-and-recovery.md) | ARCH-HISTR05 | Mutable alias or retained native World corrupts history | Critical | PRIO-1 | 8.13/16 / M04 / 11 |
| [07-networking / NET-INPR16](../07-networking/29-command-results-and-input-recovery.md) | NET-INPR16 | Queued release treated as committed neutral | Critical | PRIO-0 | 8.13 / M02 / 11 |
| [07-networking / NET-RESR01](../07-networking/36-state-validation-and-resynchronization.md) | NET-RESR01 | Malformed current frame consumed as harmless stale | Critical | PRIO-1 | 8.13/20 / M06 / 11,13 |
| [07-networking / NET-RESR01](../07-networking/46-network-resource-protection-and-diagnostics.md) | NET-RSRCR01 | Unbounded native allocation before RP ingress | Critical | PRIO-0 | 8.14 / M02 / 11,13 |
| [07-networking / NET-PERFR02](../07-networking/47-network-performance-and-infrastructure-budgets.md) | NET-PERFR02 | W2 full frame exceeds inline cap | Critical | PRIO-0 | 8.15 / M02 / 11,13 |
| [02-game-design / R-GDD09](../02-game-design/19-gdd-review.md) | R-GDD09 | Юридическая доступность названия | Открытый | PRIO-3 | 8.28 / M14 / 15 |

### EX01 — TS-TDR03

- Qualified source: 05-tech-stack/20-testing-and-diagnostics.md:TS-TDR03; original remaining fields: 7, 8, 11, 13.
- Owner: Core Transport / verification; scope: AC04/14; gate: G1/G2/G7; planned scenario/assertion: N02, new assertion EX01.
- Preconditions: Actual two physical devices; approved viable profile; isolate ordinary browser E2E as separate evidence.
- Action: Join via normal UI, record attempted/connected/failed/unknown, actual route and peer observation.
- Required oracle: Real remote evidence is required; browser automation alone cannot pass; no unapproved endpoint.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.14 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion BLOCKED; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX02 — ARCH-STRUCTR02

- Qualified source: 06-architecture/17-structural-graph-and-assemblies.md:ARCH-STRUCTR02; original remaining fields: 11.
- Owner: Game Structure / Engine; scope: S07/AC09; gate: G5 scoped topology; planned scenario/assertion: EX02.
- Preconditions: Synthetic authored triangle with parallel edge; actual Game public graph and native body observations.
- Action: Remove one connection, then remove remaining alternate paths under legal commands and inspect committed state.
- Required oracle: No split while rigid connectivity exists; correct independent components after last path, actual native mapping consistent; per-owner tolerance set before execution.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.11 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion NOT_RUN; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX03 — ARCH-HISTR05

- Qualified source: 06-architecture/26-state-history-and-recovery.md:ARCH-HISTR05; original remaining fields: 11.
- Owner: Game state/history; scope: S22/AC11; gate: G3/G6; planned scenario/assertion: EX03.
- Preconditions: Two captured trusted checkpoints from exact same build at coherent P11 boundaries; mutable aliases intentionally exercised through allowed test owner.
- Action: Advance live state, mutate only caller-owned copied bytes where permitted, restore trusted earlier checkpoint and step.
- Required oracle: Retained checkpoint unchanged; no shared native World or mutable alias; actual restore/continuation matches declared oracle; ownership released.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.13/16 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion NOT_RUN; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX04 — NET-INPR16

- Qualified source: 07-networking/29-command-results-and-input-recovery.md:NET-INPR16; original remaining fields: 7.43/51.
- Owner: Match Authority / Game control; scope: S18/AC05; gate: G4; planned scenario/assertion: I06/F04 + EX04.
- Preconditions: Accepted nonneutral held intent, release queued but not P11 committed, actual interrupted Authority and current FIFO.
- Action: Advance external observation to lease expiry and attempt recovery barrier without actual neutral proof.
- Required oracle: No ordinary tick or fresh lease; queued release not neutral proof; preserve accepted FIFO and terminate if safe proof impossible.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.13 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion BLOCKED; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX05 — NET-RESR01

- Qualified source: 07-networking/36-state-validation-and-resynchronization.md:NET-RESR01; original remaining fields: 7.49/51.
- Owner: Match Protocol; scope: AC05/13; gate: G3/G8; planned scenario/assertion: U01/U03 + EX05.
- Preconditions: Exact current binding expected n; synthetic malformed exact-next frame, separate valid stale-generation unit.
- Action: Feed malformed frame via owned decoder/dispatcher; observe actual sequence and continuity; test stale unit separately.
- Required oracle: Malformed current unit faults/fences route without dispatch or seq skip; stale generation does not mutate current route; no705 gap repair.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.13/20 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion NOT_RUN; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX06 — NET-RSRCR01

- Qualified source: 07-networking/46-network-resource-protection-and-diagnostics.md:NET-RESR01; original remaining fields: Actual SDK/browser peak qualification; 7.47.
- Owner: Core Transport; scope: AC04/14; gate: G1/G8; planned scenario/assertion: N01/B02 + EX06.
- Preconditions: Pinned SDK, authorized isolated actual browser pair and predeclared bounded ingress/load; actual measurement method.
- Action: Exercise maximum legal frame and bounded rejected traffic; observe allocation before logical ingress, owned queue and actual cleanup.
- Required oracle: Native peak/custody independently evidenced within qualified envelope; if unobservable BLOCKED, not bounded by RP ledger alone; no unapproved live probes.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.14 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion BLOCKED; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX07 — NET-PERFR02

- Qualified source: 07-networking/47-network-performance-and-infrastructure-budgets.md:NET-PERFR02; original remaining fields: Measure actual complete encoding and qualified Delta; 7.51.
- Owner: Match Sync / Game projection; scope: S18/AC05; gate: G5 W2 representation; planned scenario/assertion: B01/B04 + EX07.
- Preconditions: Actual authored W2 300 components/75 dynamic bodies/40 joints; exact per-recipient authorized state, agreed enabled profile.
- Action: Serialize every required publication including dense topology change; compare Full and qualified exact-base Delta separately.
- Required oracle: Ordinary complete frame <=8192 B and rate/cadence budgets; no hidden truncation or ordinary bulk; if neither fits, fail and reviewed optimization.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.15 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion BLOCKED; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

### EX08 — R-GDD09

- Qualified source: 02-game-design/19-gdd-review.md:R-GDD09; original remaining fields: Проверка перед публичным релизом (15).
- Owner: Release / brand owner; scope: AC02; gate: G10; planned scenario/assertion: EX08.
- Preconditions: Actual proposed public game name/branding and applicable release scope, authorized review.
- Action: Record documented name availability/legal review and any material unresolved issue before release.
- Required oracle: No unsupported claim of legal clearance; missing review blocks affected publication, change name only via explicit review.
- Failure disposition: HOLD affected dependent package, retain evidence and route to 8.28 for exact plan/review; no requirement removal.
- Mapping PARTIAL; assertion NOT_RUN; risk OPEN. Resolve exact WP, fixture, independent oracle bounds/evidence environment in the designated roadmap step; no practical evidence.

## 10. Inventory reconciliation and next backlog slices

Source-reported counts only, not independent whole-stage recount today. Stage5 review reports225 rows incl39 Critical. Stage6 review reports919 prior rows incl641 Critical, plus8 review rows incl5 Critical verified from actual review register; earlier source rows to be recounted in8.5/6. Stage7 review reports1516 rows incl1269 Critical,247 High and canonical alias mapping. Stage8 previous two saved registers36 rows incl23 Critical. Stage2–4: heterogeneous open questions/risks; count actual definitions in8.4, distinguish source register from review references, absent priority unclassified. No cross-stage grand total inferred from heterogeneous sources.

| Step | Source scope | Required output |
| --- | --- | --- |
| 8.4 | Stage2 GDD,3 ADD,4 UX,5 Tech, including original/review risk definitions | Lossless inventory, all critical specific assertion plans, other concrete closure plans; explicit gaps |
| 8.5 | Stage6.1–27 | Actual Core/Engine/Game-related records, row-level critical mapping |
| 8.6 | Stage6.28–42 | Actual Client/Presentation/Match/Integration/Review records, row-level critical mapping |
| 8.7 | Stage7.1–29 | Foundation/Transport/Session/Protocol/Time/Commands actual records |
| 8.8 | Stage7.30–52 | State/Latency/Recovery/Security/Budget/Review actual records, RSRC mapping |
| 8.9 | Cross-domain and new Roadmap risks | Dependency and gate links, unresolved mapping actions; no dedup of rows |

Every backlog slice must report: definition rows scanned, source-local ambiguity, severity counts including UNCLASSIFIED, complete vs partial vs unmapped critical rows, noncritical closure routes, exact gaps and provisional WP keys. Separately later report assertions planned/executed/passed/failed/blocked/N/A with applicable denominator and test tier; do not confuse rows, assertions or scenarios. A risk with multiple required assertions is only current mitigated if all applicable pass and reviewed. No overall progress percent from risk count; no denominator removal for blocked rows. All mandatory MVP features and acceptance remain8.1. 8.27/29/30 verify complete planning and unresolved risks, actual stage13/15 evidence. G9 cannot pass from family routing or planned mappings.

## 11. Planning package and handoff

WP-RISK-MODEL (8.2 aggregate model) entry verified WP-DELIVERY-MODEL and pinned source reviews; owner Roadmap planning; output this lossless identity/priority/assertion/evidence/disposition model with eight examples; exit source row fidelity, aliases, status separation, static checks and saved file readback/diff. Failure: exact source gap or inconsistent policy blocks corresponding definition; do not invent data. Downstream WP-RISK-BACKLOG 8.4–9. All practical work remains in later authorized stages. No dependency installs, prototypes, source, CI, provider activity, spending or release.

## 12. Static verification

- all source paths: PASS (planning structure/source rows only)
- pinned tree 180 documentation blobs: PASS (planning structure/source rows only)
- eight exact source examples and severity: PASS (planning structure/source rows only)
- qualified keys unique despite collision: PASS (planning structure/source rows only)
- canonical sample keys unique: PASS (planning structure/source rows only)
- source collision retained: PASS (planning structure/source rows only)
- example priority labels: PASS (planning structure/source rows only)
- no example evidence pass: PASS (planning structure/source rows only)
- source review severity recount: PASS (planning structure/source rows only)
- no sample missing oracle fields: PASS (planning structure/source rows only)
- unique decision/risk keys: PASS (planning structure/source rows only)

No actual risk mitigated or test executed. Historical and new risks remain open.

## 13. Risk register

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-RISKR01 | Bare collision silently overwrites different risks | Critical | Qualified source key and exact RSRC alias | 8.4–9 |
| ROAD-RISKR02 | Historical index counted as new risk definition | Critical | Parse source register and provenance | 8.4–8 |
| ROAD-RISKR03 | Unclassified severity interpreted as Low | Critical | Conservative triage and separate assessment | 8.4/9 |
| ROAD-RISKR04 | Priority arithmetic invents likelihood and masks blockers | Critical | Ordinal dependency-driven policy | 8.9/24 |
| ROAD-RISKR05 | Rare fault downgraded despite invariant violation | Critical | Separate exposure and consequence | 8.7/8 |
| ROAD-RISKR06 | Risk links introduce cyclic hard dependencies | Critical | Separate risk links from WP DAG, validate | 8.9/24 |
| ROAD-RISKR07 | Critical row maps to family but no individual assertion | Critical | Explicit risk-to-assertion coverage rationale | 8.4–8 |
| ROAD-RISKR08 | One scenario claimed to cover unrelated risks | Critical | Per-row coverage and oracle specificity | 8.4–9 |
| ROAD-RISKR09 | Mock/local result used for native or remote proof | Critical | Required evidence tier and scope | 8.11/14/27 |
| ROAD-RISKR10 | Oracle derived from same faulty implementation | Critical | Independent model or committed domain evidence | 8.11/13/27 |
| ROAD-RISKR11 | Missing tolerance invented after measurement | Critical | Predeclare oracle or mark partial | 8.11/15 |
| ROAD-RISKR12 | Failed assertion masked by DONE work package | Critical | Separate execution and evidence statuses | 8.25/27 |
| ROAD-RISKR13 | Partial plan treated as actual pass | Critical | Mapping status separate, actual observation required | 8.27/29 |
| ROAD-RISKR14 | Residual acceptance waives mandatory safety or AC | Critical | Nonwaivable gates and explicit authority | 8.9/13/15 |
| ROAD-RISKR15 | Evidence reused after incompatible change | Critical | Applicability review, invalidate and reopen | 8.26/27 |
| ROAD-RISKR16 | Evidence logs leak hidden state or credentials | Critical | Bounded sanitized evidence records | 8.14/27 |
| ROAD-RISKR17 | Risk blocked but dependent work started | Critical | Stop/go and explicit hard prerequisite | 8.24/25 |
| ROAD-RISKR18 | Repeated risk statements treated as distinct defects | High | Report rows vs failure modes | 8.30 |
| ROAD-RISKR19 | Unresolved mapping excluded from denominator | High | Exact gaps and denominator reporting | 8.4–9 |
| ROAD-RISKR20 | Late-stage risk permanently postponed | High | Due milestone review and priority refresh | 8.9/25 |
| ROAD-RISKR21 | Source revision changes produce duplicate risk keys | High | Stable identity with versioned provenance | 8.30 |
| ROAD-RISKR22 | Sample examples mistaken for full backlog | High | Label examples, audit actual mapping separately | 8.4–8 |
| ROAD-RISKR23 | Planning progress conflated with game readiness | High | Separate metrics, no overall coverage percent | 8.29/30 |
| ROAD-RISKR24 | Excessive test matrix duplicates work | High | Shared assertions with explicit per-row coverage | 8.9/27 |

All risks open. Next **8.4 — Design & Technology Risk Backlog**.
