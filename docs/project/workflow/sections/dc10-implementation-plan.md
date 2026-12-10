# DC10.1 — Safe end and conditional recovery entry / architecture reconciliation

**Status:** DOCUMENTARY PREPARATION, runtime NOT_RUN; actual Q05/Q06 and live safe recovery BLOCKED. Stage11 IT04 INPUT, WP-DOMAIN-SAFE-END-RECOVERY, Match Recovery / Game State, S01/S18, AC04/05/06/13/14, DC-A17/DC-A18. Exact integrated baseline df9c8d2df3846ff115a1817eb6d53f4123aa03bc, branch stage11/dc10-safe-end-recovery-work, remote-only, one writer, sole write this document. Root/Client/Game AGENTS and canonical Match/Game skills read directly. [Roadmap](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [dependency graph](../../../stages/08-roadmap/24-production-dependency-graph-and-critical-path.md), [iteration packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md).

## 1. Entry and actual inventory

Hard predecessor DC09 integrated at [merge df9c8d2](https://github.com/djakuzi/build-and-break/commit/df9c8d2df3846ff115a1817eb6d53f4123aa03bc); [final scoped review](dc09-final-scoped-review.md), [full evidence](dc09-lease-fifo-full-regression-evidence.md). Nontruncated baseline tree6933c022e3a7dbb44d9196cecba37a2c82ef29b5 contains734 blobs; no DC10 paths or branch at entry. Merge preserves both histories and all tested source; only documentary differences from qualified DC09 source40b757eb787219d3e3084f58c0df87dea550fdf9. Prior actual56 ordered gates, 1264 common cases per runtime,16 DOM-only,2544 named executions; no rerun at merged SHA. Q05 actual evidence edge remains unsatisfied; local design and bounded private experiments only, not live qualification.

Current Match private leaves: DC09 lease controller, safety evaluator, command ledger, batch scheduler, accumulator and runner. Actual runner lifecycle inactive/active/interrupted/faulted/disposed, explicit activate/pump/stop/dispose with generation and last confirmed receipt; no approved resume method or automatic reactivation. Lease scope includes run, participant, binding generation, action context, stream and semantic binding; fixed catalog and explicit grant/fence, not a live replacement-route owner. Ledger retains scoped high-water, accepted/unknown/terminal records; active route checked through fixture ports. Inspect actual implementations and tests before composing; do not assume recovery, catalog rotation or custody transfer methods exist. Preserve accepted and uncertain records through recovery modeling without recreating a ledger to reset ordinals. If existing ports cannot safely support composition, keep a separate bounded qualification model and state integration blocker, rather than modifying prior qualified leaves implicitly.

Game public index still exports only createGame and headless fixture types; no public command, safe-neutral maintenance, scoped state apply or actual continuation proof seam. Game owner-local private FIFO/commit behavior is independently exercised by DC04/DC08/DC09, not live P3/P6/P11 device proof. No Match recovery/session implementation at baseline. No private cross-owner import or invented public seam. Game history is trusted Full maintenance, not a reconnect mechanism or source of a transferable Limited state.

## 2. Normative boundaries

| Source | Required behavior |
| --- | --- |
| [7.29](../../../stages/07-networking/29-command-results-and-input-recovery.md), [7.43](../../../stages/07-networking/43-match-interruption-and-host-failure.md) | Fence both ordinary routes and runner at last coherent idle boundary; preserve actual in-flight P11 result and accepted FIFO. No extra tick, forced release, temporary resume, replay, restore or queue clear. If safe nonadvancing proof impossible, end promptly. Unknown safety is not neutral; unknown outcome not rejection. |
| [7.42](../../../stages/07-networking/42-reconnection-and-session-recovery.md) | Same surviving Full/Run/seat, current actual identity/integrity and same proven ordered binding or one atomic rotated proof commit. Fixed incident180s, old-route child5s, replacement acquisition30s, Q handshake15s, refresh120s, activation15s, all clipped by parent, equality expiry. At most2 replacement attempts, one concurrent transaction, one successful rebind, 2s retry cooldown; no second rotation after commit or host migration. |
| [7.42](../../../stages/07-networking/42-reconnection-and-session-recovery.md), [7.48](../../../stages/07-networking/48-complete-network-integration.md), [7.49](../../../stages/07-networking/49-complete-protocol-and-public-contracts.md) | Both authorized scoped Full refreshes at stopped tick; actual704/pin and readiness before each1008 prepared; both prepared then1009 arm; both exact1008 activationObserved; recheck current route/scope/deadline/safety and actual runner activation debt0 at same tick; only then fresh eligible ordinary702 context and605 neutral lease; fresh press. Arm receipt alone not activation. |
| [7.52](../../../stages/07-networking/52-networking-architecture-review.md) | Explicit NET-REV06 supersedes recovering text for603/604: current active only after actual activation; exact retained own ref, no replay, no arbitrary historical sweep. All72 live reservations remain disabled absent actual owner proof. |
| [7.43](../../../stages/07-networking/43-match-interruption-and-host-failure.md) | External end reason separate from domain outcome: committed actual result / noCommittedResult only with coherent owner evidence / unknown. Preserve prior verified result despite delivery fault; conflicting evidence diagnoses/faults. Guest local silence not authority end. End irreversible once, best-effort eligible notice/drain<=2s clipped by owner limits, disposal not conditional on delivery. |
| [Match owner](../../../apps/client/architecture/sections/match-flow.md), [Game state owner](../../../game/sections/state-and-history.md), [dependency matrix](../../architecture/sections/module-boundaries.md) | Match owns external clocks, lifecycle and activation; Game owns semantic state/FIFO/commit, no network roles, clocks or recovery API. Scoped state and trusted Full checkpoint distinct. Solo direct source-independent Game, no transport or automatic conversion; actual Solo parity is DC11, not inferred here. |

## 3. Eligible bounded work and exclusions

Design explicit private interruption/end coordinator with independent trusted boundary and custody observations, monotonic generation, nonadvancing stop, immutable end facts, bounded cleanup and late/reentrant callback guard. Prefer explicit terminal state over retry when proof is known impossible. Distinguish an in-progress ordinary synchronous step completing before stop from prohibited additional steps; retain actual commit only, never manufacture domain outcome. No physical neutralization claim from render, queued release, current neutral alone with conflicting pending or stale boundary.

Model conditional recovery as a separate finite incident/transaction and two-recipient barrier with fixed capacity, trusted local fixture route/identity/receipt evidence, bounded monotonic clock and exact stopped tick/epoch/continuation stamp. Actual Full apply, actual native rebind, proof rotation and real owner approval are unavailable; model proof predicates independently and label every positive path conditional. Same route preserves generation/seq and semantic custody; new binding modeled as one committed rotation, no old proof rollback. Preserve original pending FIFO order and semantic high-water; retire only known unsubmitted stale work. Model ordinal reconciliation max(existingNext, highWater+1), reject forward gap>32 or exhaustion rather than invent receipt. No new wire payload, provider, secrets, crypto implementation, live route, public Game API, app wiring or hidden owner mutation. Do not equate fixture activation receipt with real safe continuation.

Before implementation inspect exact DC09 methods, prior Game fixture and planned paths in7.50. Freeze exact new leaf/fixture lease and independent oracles, compiler closures, numeric limits and negative controls. Existing qualified source, tests, package/lock, permanent workflows and architecture policy remain unchanged unless separate reviewed scope explicitly permits. Test Game and Match owner closures separately. No C2/C3 self-approval or gate/release activation.

## 4. Assertion allocation

| Assertion | Local candidate contribution | Residual evidence |
| --- | --- | --- |
| DC-A17 / NET-RECOR23, NET-INPR27, NET-REVR06 | Actual private candidate stop/fence and immutable terminal disposition with independent no-step oracle, FIFO/last tick unchanged, uncertain and known outcomes, status denied before active | Actual shared runner/Game boundary, real device before-effect safety, real resource teardown and live authority end |
| DC-A18 / NET-RECOR19, NET-RECOR20, NET-RECOR24, NET-REVR13 | Bounded conditional transaction, exact per-recipient barrier, retained custody/high-water, no replay/cached press, fresh context/neutral lease only after activation, deadline and generation negatives | Actual authenticated rebind/rotation, actual scoped apply/readiness and same surviving Full, native route, live safe continuation and Q05/Q06 |

[Network risks](../../../stages/08-roadmap/07-network-risk-backlog-foundation-and-protocol.md). No source risk closed by design.

## 5. Bounded child sequence

| Child | Deliverable |
| --- | --- |
| DC10.2 | Nonadvancing interruption, terminal outcome and cleanup contract |
| DC10.3 | Incident identity, binding continuity, deadlines and semantic custody contract |
| DC10.4 | Two-recipient refresh/arm/observation barrier, activation and fresh input contract |
| DC10.5 | Exact path lease, independent oracle register and hosted qualification plan |
| DC10.6 | Implement eligible private leaves and actual focused/full regression; retain failures |
| DC10.7 | Final scoped audit, guarded integration if justified, residual proof and DC11 handoff |

Retain 56 prior gates and 2544 named executions including native lock, expected PH02 negative control, PH08 gates, lock/Rapier/static checks; add justified distinct DC10 cases with denominators frozen at DC10.5. No production/test lease granted here. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 OPEN. Next DC10.2.
