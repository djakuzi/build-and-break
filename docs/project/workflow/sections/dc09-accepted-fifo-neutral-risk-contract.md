# DC09.4 — Accepted FIFO, affected neutral risk and nonadvancing proof contract

**Status:** documentary candidate refinement; runtime NOT_RUN; actual before-effect P3/P6/P11 and live Q05/Q06 BLOCKED. Baseline 231d3e1b2855567a69cad3b62724e1fb59bb7c2f; predecessor a7a558b40911a383161138c3db41044a34b14aea; sole write this document. WP-DOMAIN-LEASE-FIFO, Authority Match / Verification with Game semantic owner; DC-A14/DC-A15, NET-INPR16–19, NET-RECOR22, NET-SCHR05, ARCH-SYSR03. [Entry](dc09-implementation-plan.md), [Lease](dc09-lease-timing-contract.md), [Receipt custody](dc09-receipt-ordinal-contract.md), [DC04 FIFO](dc04-bounded-fifo-contract.md), [DC04 commit](dc04-execution-commit-contract.md), [DC08 neutral](dc08-game-neutral-revocation-contract.md), [7.28](../../../stages/07-networking/28-command-scheduling-and-ordering.md), [7.29](../../../stages/07-networking/29-command-results-and-input-recovery.md), [7.52](../../../stages/07-networking/52-networking-architecture-review.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). No stronger domain guarantee approved.

## 1. Actual owner-local baseline

| Actual leaf | Capability and limitation |
| --- | --- |
| [pendingQueue.ts](../../../../game/src/commands/admission/pendingQueue.ts) | Immutable global accepted FIFO, exact charge, suffix identities, capacity and checked retirement. No external delete/reorder. |
| [heldControl.ts](../../../../game/src/participants/control/heldControl.ts) | applyHeldCommand validates exact normalized command/current binding and eligibility; sampleControlState gives sampled/unavailable/unbound, not future safety. |
| [executeCandidateBatch.ts](../../../../game/src/game/executeCandidateBatch.ts) | Prepares retirement, reserves artifacts, beforeBatch, sequential current-draft revalidation, afterBatch and scoped artifacts. No published root or native step. |
| [createCandidateExecution.ts](../../../../game/src/game/createCandidateExecution.ts) | Private coordinator admission, ready/paused/faulted/disposed, one root swap then scoped delivery. Not actual public semantic Game/P11. |
| [DC08 fixture](../../../../game/tests/qualification/dc08NeutralRevocationFixture.mjs), [DC04 fixture](../../../../game/tests/qualification/dc04ResultEventFixture.mjs) | Actual private owner-local coordinator and injected pure fixture facts/operations; state-dependent eligibility hook can examine current draft construction. Not real device authority. |

DC08 G029–048 already exercise pending activation while neutral, accepted release while active, nonadvancing observation, reserve and order, boundary revoke/rebind, scope filtering and faults. Do not edit or replace those qualified oracles. DC09 extends with explicit runner-call traps, current proof binding, earlier accepted construction affecting later eligibility, and accepted-versus-unsubmitted distinction. Prefer new owner-local qualification leaves only for Game; Match owns independent narrow proof-consumer experiment, no production private cross-owner import or shared fake full Game. Public index still lacks semantic admission/neutral proof. Test-only ports and pure preparation cannot establish live P3/P6.

## 2. Affected scope and evidence model

Exact affected semantic identity includes participantId, targetId, interfaceKey, interfaceRevision and bindingRevision, privately associated with actual Game incarnation/timeline, coherent completedTick and continuationRevision and external current Run/seat/stream/lease fence in Match. Neither a matching lease nor arbitrary supplied neutral boolean authorizes stepping. Evidence must describe same current owner boundary and exact affected identity (including proven retirement of that identity), known ordered accepted work and any uncertain submit custody. Missing, stale, malformed, contradictory, partial or scope-mismatched evidence never becomes clear by default. Local qualification proof carrier is opaque/current-bound within trusted fixture composition; freeze exact types in DC09.6, no new public proof minting or Game API. No raw internal queue, target data, global commandId or lease metadata crosses production owner boundary.

Keep these facts separate: desired input, staged validated unsubmitted occurrence, accepted pending Game command with private correlation, actual committed level, actual scoped revocation and retired binding, unknown possible admission, and published/observed receipt. An external fence may retire known unsubmitted stale held work with explicit evidence, but accepted pending work remains unchanged until actual owner commit or explicit terminal owner disposal with unknown outcomes; no generic cancellation. A receipt, last committed neutral, absent event, unavailable sample or no currently known accepted entries cannot prove absence of pending risk without complete current custody. A committed result for older revision is historical, not current neutral. Exact unrelated operator/autonomous sentinel unaffected in local oracle, not actual autonomous behavior or physical stop.

## 3. Conservative no-advance decision

Only evaluate at a coherent boundary with actual current lifecycle/route/clock and owner evidence; recheck every due step. Distinguish ordinary valid active control (not an unconditional ban on all gameplay while held) from affected lease expired/fenced/interrupted or mandatory safety unresolved. For affected unsafe-scope progression, require actual coherent owner evidence of neutral or revoked exact binding and absence of conflicting accepted or indeterminate work, independently valid other run gates, and no new change since observation. Local result is evidence eligibility for bounded fixture only, not permission for live step. Missing live owner predicate stays BLOCKED. Expiry/release fence old lease immediately; do not extend expired lease because release queued.

| Current affected boundary | Accepted/uncertain work | Baseline disposition for fenced scope |
| --- | --- | --- |
| exact current sampled neutral, complete coherent proof | none or independently proven nonconflicting | eligible only if all independent actual gates valid |
| neutral | accepted possible activation (even if later release in same FIFO) | HOLD |
| active | accepted release only | HOLD |
| active | release rejected/queue reserve exhausted/no valid token | HOLD or terminal fault, no speculative step |
| unavailable/missing proof | empty known list | HOLD; absence not neutral |
| exact current revocation | no conflicting work, proven retired identity | eligible for affected proof only; other scopes checked independently |
| old revocation or old neutral at previous revision | replacement/current scope uncertain | HOLD, never transfer old proof to new binding |
| any sampled state | unknown submission, incomplete accepted custody, changed boundary stamp | HOLD; integrity fault where appropriate |
| paused/interrupted | proof needs a step or new admission bypass | HOLD/end at last coherent boundary |
| actual committed step plus delivery fault | receipt unknown or retained fact | preserve actual completed boundary, no replay; reassess safety |

Do not simulate a future batch and use resulting draft as current proof. Future P3-before-effect guarantee requires separately approved owner contract, every earlier FIFO/P1/P2 path and actual P3/P6/P11 effects proven; not established by this packet. No hidden release tick, direct actuator patch, priority leapfrog, queue clear, automatic resume or Game context refresh. A valid release may execute on an otherwise permitted normal active tick before safety is unresolved; that actual committed result can later contribute current proof. Once HOLD applies, never call step to find out whether release would work. Safe end rather than unsafe continuation is DC10 if nonadvancing proof cannot be established.

## 4. FIFO and admission custody

Match owns bounded per-seat causal order before submit and deterministic alternating first eligible seat per next tick, no timestamp/target priority, finite pump cutoff. Preserve same-seat causal barriers, no safety leapfrog of earlier required work; cancel only independently invalidated unsubmitted stale occurrences. Count attempts including denial; use exact DC09.2 per-seat/aggregate caps and independent Game capacity. Freeze bounded head-selection algorithm DC09.6, no real scheduling approval. Actual Game appends one immutable normalized entry per accepted call in global order, earliestEligibleTick=completedTick+1; candidate P2 rechecks current draft, never refreshes old semantic ref. Match cannot reorder admitted FIFO or withdraw after expiry. A normal permitted candidate step retires exactly sealed entries at root swap, no extra tick or partial publication.

Game candidate budgets remain distinct from Match logical budgets: per actor count3/4, retention2048/2560B, work8/9; roster2 global count5/7, retention3840/4864B, work14/16. Normal/all thresholds count all existing entries; neutralizeHeld only uses all-class threshold. setHeldLevel(coast) remains ordinary. 768B held, 512B remove/neutral; two held+remove=2048B ordinary, then one neutral=2560B total if other limits pass. Four neutral entries saturate per-actor count; fifth rejected unchanged. No promise Match safety reserve yields Game acceptance or P2 success.

Earlier accepted construction can change draft eligibility while later held neutralize still has original binding. For owner-local counterexample, use existing fixture facts and actual normalized remove of target21 (one actor or permitted shared edit), state-dependent eligibility hook returning exact fact only while target exists in current construction draft. Admit remove then neutral while eligible; after earlier fixture remove, current owner revalidation rejects neutral, retained active direct level not automatically rewritten; sample unavailable. Reverse order on independent otherwise-permitted batch can apply neutral before remove but final unavailable is not current safety proof. Validate actual admission and result order, no synthetic claim that fixture remove models real semantic revocation. beforeBatch revoke/rebind counterexamples separate: old ref rejected, unrelated actor unchanged or independently executes. Test fixture setup may use normal explicitly allowed steps to establish active committed level before arranging fence; no step in the HOLD assertion itself.

## 5. Independent oracle families for DC09.6

Freeze exact IDs/counts later; these are required evidence families, not executed tests.

| Family | Required literal oracle |
| --- | --- |
| F1 | Neutral+accepted active: actual root/entry identity unchanged, completedTick unchanged, zero step/retire/delivery at HOLD. |
| F2 | Active+accepted release: HOLD; explicit otherwise-permitted comparison batch may commit neutral, never used to bypass HOLD. |
| F3 | Active then release vs release then active: actual FIFO result ordering and final coast vs drive, neither predicted result constitutes current proof. |
| F4 | Earlier remove21 changes injected current eligibility; later release executionRejected, no fake applied; reverse ordering separate experiment, final unavailable not proof. |
| F5 | beforeBatch revoke/rebind old active/release rejects; exact old/new identity, new binding untouched by old release, other actor independently preserved. |
| F6 | Reserve saturation and rejected release, all root/counters/entry identities unchanged on expected denial, no priority leapfrog. |
| F7 | Pause with accepted FIFO, denied new admission/step, zero owner-effect calls, preserved pending and tick; no auto resume to get proof. |
| F8 | Stale scope/clock/boundary stamp, malformed/missing current evidence, incomplete pending/unknown submit -> HOLD, no probe step. |
| F9 | Local current neutral/revoked with no conflicting work: exact evidence-only eligibility; unrelated scope and all other gates independent. |
| F10 | Precommit fault preserves prior immutable candidate root and publishes no terminal fact; postcommit observer failure retains actual tick and outcomes, no retry. |
| F11 | Multi-seat causal head selection, finite cutoff, attempt caps including denials and required release blocked by earlier causal work; accepted FIFO never reorders. |
| F12 | Fence removes only known unsubmitted stale work; accepted or indeterminate custody persists, no unknown treated as absence, no new lease from queued release. |

Use actual owner-local root/owner/entry references, literal expected charges/order/result kinds, scoped outcome batches and explicit traces; Match fixture independently asserts zero submit/step calls on HOLD and exact unchanged coherent boundary. Test pure prepare only as a distinct normal-candidate characterization; not a safety probe. Keep exact source closures, previous qualification IDs, no forbidden cross-owner imports. Separate runtime evidence from architectural argument; future actual owner effect proof remains mandatory.

**Handoff:** DC09.5 safe tick fence and runner debt/commit accounting, then DC09.6 exact private leaves and qualification lease. No production/test edits, runtime NOT_RUN. Actual Game P3/P6/P11, before-effect release, public seam, live lease/authority, actual Q05/Q06 and safe recovery remain OPEN/BLOCKED. No C2/C3 self-approval.
