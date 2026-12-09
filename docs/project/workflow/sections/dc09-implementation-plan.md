# DC09.1 — Lease timing, accepted FIFO and safe tick fence implementation plan

**Status:** documentary preparation; runtime NOT_RUN; actual live Q05/Q06 and before-effect proof BLOCKED. Stage11 IT04 INPUT, WP-DOMAIN-LEASE-FIFO, Authority Match / Verification with Game semantic owner. DC-A06/DC-A12–16. Integrated baseline 231d3e1b2855567a69cad3b62724e1fb59bb7c2f, branch stage11/dc09-lease-fifo-work; remote-only, one writer, sole write this document. Root/Client/Game AGENTS and canonical match/game architecture skills read directly. [DC07 review](dc07-final-scoped-review.md), [DC08 review](dc08-final-scoped-review.md), [roadmap](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [dependency graph](../../../stages/08-roadmap/24-production-dependency-graph-and-critical-path.md), [task packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md).

## 1. Entry and actual baseline

- DC07 and DC08 bounded private predecessors integrated. DC08 last hosted qualification 54/54 gates, 2224 named executions, native pointer lock PASS; [full evidence](dc08-neutral-proof-full-regression-evidence.md). 709 baseline blobs in nontruncated tree. No local worktree check claimed.
- Actual Client Match source consists of nine private protocol leaves under match/protocol: frame codec, reservation/qualification registry, status schema/contracts and validation. Only selected qualification 603/604 status bodies; all72 live reservations remain disabled. No authority runner, live lease registry, actual semantic receipt ledger or transport binding implemented by that slice.
- Actual public Game index exports createGame and headless fixture types; iHeadlessGame exposes getStatus/getState/step/pause/resume/history/dispose, no public command admission or pending-safety proof. Internal createCandidateExecution owns immutable pending and owner roots, admitCommand, step, pause/resume, inspection and scoped events. It swaps candidate root before publication; failure after swap retains completed receipt. This is not actual P0–P11/physical effect proof. Actual DC08 Game tests exercise private coordinator, not Match-to-Game public API.
- Do not use a test-only cross-owner private import in production. Match may own independent narrow injected qualification ports; a Game-side test exercises actual private candidate locally and compares independent traces/oracles. No claim of actual cross-owner integration via a fake port. No public seam, provider activation, new dependencies, permanent CI or application wiring authorized here.
- Dependency graph includes Q05 -> DC09 requiresEvidence for live/actual qualification. Actual Q05 remains OPEN despite DC07 local PASS. Continue only independent bounded local arithmetic/state/negative experiments and owner-local proof; do not activate protocol, issue live lease or claim Q06. If a necessary owner predicate is absent, HOLD/BLOCKED, not synthetic proof or policy relaxation.

## 2. Source authority and constraints

| Source | DC09 implication |
| --- | --- |
| [7.29](../../../stages/07-networking/29-command-results-and-input-recovery.md), [7.52](../../../stages/07-networking/52-networking-architecture-review.md) | Distinct receipt/commit/observation; authority receipt+250ms, dispatch age strictly<100ms, deadline equality expires; 603/604 only after actual active; no heartbeat renewal or hidden release step. |
| [Match flow](../../../apps/client/architecture/sections/match-flow.md), [Game flow](../../../game/sections/game-flow.md) | Match owns monotonic external scheduling and leases; Game owns semantic rules and commit. Fixed60Hz candidate, max4 completed/pump, shared delta/debt>100ms interrupt. Subtract dt once per actual completion even on delivery failure. |
| [Game commands](../../../game/sections/participants-and-commands.md), [DC04 FIFO](dc04-bounded-fifo-contract.md), [DC04 results](dc04-results-events-contract.md), [DC08 Game](dc08-game-neutral-revocation-contract.md) | Preserve immutable accepted FIFO, scope/revision, neutral reserve not guarantee; admission distinct from effect. Never reauthorize old binding or retire accepted work on fence. |
| [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md) | One simultaneously refreshed complete stream baseline, <=4 approved records, aggregate30Hz opportunities/50ms nominal refresh, <=8 unsubmitted including2 release reserve; 2 attempts/2 units per-seat release budget at ordinary ordered boundary. |

No new numerical live policy. Unpredictable canonical16B lease refs require actual authority issuance; deterministic test identities explicitly fixture-only, not security proof. Revision positive safe integer starts1 per fresh lease, no wrap or ref reuse. No sender time, stale/duplicate sample, status or heartbeat renewal. Exact eligible unchanged committed level and no dependent accepted pending work required to omit submit. Unknown stream no allocation; first potentially active accepted sample counts as active risk. Expiry/release/revocation/interruption fences old lease, cancels only unsubmitted stale work. Neutral is owner-specific, not guessed zero. Accepted release and even committed neutral plus conflicting accepted pending work are insufficient for next-step proof. No tick to discover whether release succeeds. Uncertain affected state or integrity means HOLD/terminal fault, preserve coherent boundary, no automatic resume or replay. Stronger P3 sealed-batch guarantee unapproved; experiment can falsify/characterize only until actual domain proof and review.

## 3. Ordered packets and expected evidence

| Packet | Scope and exit |
| --- | --- |
| DC09.1 | Entry, actual baseline, owner and limits; documentary only. |
| DC09.2 | Lease timing/revision/identity/capacity contract; independent boundary arithmetic and exact refresh/no-submit oracle. |
| DC09.3 | Receipt and ordinal custody, monotonic evidence merge, lost result/retired detail/late admission/phase deny; no live schema activation. |
| DC09.4 | Accepted FIFO and neutral risk proof contract; actual Game local negative cases for earlier accepted binding changes, rejected release and paused admission. |
| DC09.5 | Safe next-tick and runner accounting contract; zero/one/four due steps, per-step recheck, N substep distinction, postcommit failure and no hidden tick. |
| DC09.6 | Freeze exact private leaf and fixture lease, bounded data shapes, independent expected results, case IDs, strict closures and hosted gates; no implementation before freeze. |
| DC09.7 | Implement authorized local leaves and owner-local experiments, actual Node/Chromium qualification, negative cases, exact formatting, full regression preserving prior54 gates; subdivide without broadening lease. |
| DC09.8 | Final evidence, residual holds, scope audit, guarded integration if actual qualification passes; DC10 handoff. |

## 4. Assertion trace and stop conditions

| Assertion | Local target | Explicit nonclaim |
| --- | --- | --- |
| DC-A06 | monotonic evidence, lost result, retired ordinal, late admission, postcommit delivery fault, status before actual active denied | actual authenticated route/semantic terminal ledger |
| DC-A12 | exact receipt/dispatch/deadline inequalities, eligible unchanged refresh no submit, duplicate/stale/clock/heartbeat negatives | physical latency or native scheduling guarantee |
| DC-A13 | old lease fence, unknown stream no allocation, fresh eligible generation/ref, bounded refresh feasibility | actual ref entropy or approved transport profile |
| DC-A14 | accepted pending active vs committed neutral, release-only unknown, exact current proof required before due tick | actual P3/P6 physical effect safety |
| DC-A15 | actual owner-local FIFO order with prior binding change or release rejection; no paused step or reserve leapfrog | public Game/Match integration |
| DC-A16 | independent runner clock/commit/debt oracle and actual local candidate receipt accounting; N substeps not N discrete effects | actual native solver/production scheduler proof |

Verification plan: read actual package/config and previous hosts; exact ordered cases and result parity, independent literal/negative/property oracles, strict TS closure and no forbidden declarations, isolated Chromium and no external network, exact cleanup, pinned environment and read-only formatting projections. Preserve prior54 gate order, named DC denominator2224, expected PH02 negative control and distinct PH08 proof. Final case count/paths/gates frozen in DC09.6, not invented here. Missing actual proof remains BLOCKED, tests not run here. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 and real public owner seam remain OPEN. No C2/C3 self-approval. Next DC09.2.
