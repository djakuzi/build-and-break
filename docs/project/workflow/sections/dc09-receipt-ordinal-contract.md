# DC09.3 — Receipt, ordinal and monotonic result custody contract

**Status:** documentary candidate refinement; runtime NOT_RUN, actual Q05/Q06 and live scoped result ledger BLOCKED. Baseline 231d3e1b2855567a69cad3b62724e1fb59bb7c2f; predecessor 9e6ff16a4a81fad65162d7805524aeced1daf2ed; sole write this document. WP-DOMAIN-LEASE-FIFO, Authority Match / Verification, DC-A06 / NET-INPR04–06 / NET-REVR04. [Entry](dc09-implementation-plan.md), [Lease](dc09-lease-timing-contract.md), [DC04 results](dc04-results-events-contract.md), [DC07 selected status](dc07-thin-schema-receipt-contract.md), [7.23](../../../stages/07-networking/23-reliability-and-idempotency.md), [7.27](../../../stages/07-networking/27-command-routing-and-admission.md), [7.29](../../../stages/07-networking/29-command-results-and-input-recovery.md), [7.42](../../../stages/07-networking/42-reconnection-and-session-recovery.md), [7.49](../../../stages/07-networking/49-complete-protocol-and-public-contracts.md), [7.52](../../../stages/07-networking/52-networking-architecture-review.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). No new wire variant or authority granted.

## 1. Identity, origin and ownership

Discrete ledger scope is actual surviving Run + semantic participant + one approved discrete stream, independent of wire connection generation, publication epoch, input lease and rebind. Current actual route/phase/seat association must authorize the original owner before any record lookup, response or mutation; denied origins do not allocate or disclose existence. CommandRef exact {operationOrdinal,requestId}, ordinal positive safe integer, nonce canonical16B (22-char base64url, final sextet A/Q/g/w). Nonce is correlation, not authentication. Wire sequence, lease inputRevision, Game participant-local correlation and logical tick are distinct counters; never conflate or reset one because another rotates. No arbitrary peer-defined scope allocation.

Sender prepares exact immutable semantic intent plus original actionContextRef, ordinal and nonce before first accepted offer. Consume ordinal at first accepted offer, even if later handoff unknown/notHandedOff; no reuse, no later operation overtakes unresolved first offer. Before acceptance cancellation may discard local candidate; after acceptance status-only baseline, no automatic mutation retry with old or new identity. New ordinal represents genuinely new authorized intent. Match admission uses actual semantic participant/context and owner rule, never peer asserted participant, raw Game token, wire timestamp or renewed stale action context.

Local experiment uses preconfigured scope identities, deterministic fixture refs, closed fixture semantic values and exact structural equality of copied bounded own data including original context; no hash-only collision shortcut, hostile Proxy isolation, actual entropy or general Game command parser claim. Actual Game mapping remains private: exact Game instance/incarnation/timeline + participant-local correlation and originating semantic command identity/earliest eligible tick. No global commandId or hidden allocator gaps on wire. Existing [candidate coordinator](../../../../game/src/game/createCandidateExecution.ts) and [event types](../../../../game/src/events/candidateEvent.types.ts) owner-local; no Client deep-import, public seam or new reason translation.

## 2. Authority high-water and single admission

Each surviving scope starts highWater0 and owns bounded pending and terminal records. At eligible serialized owner boundary, validate actual origin and canonical identity; for ordinal<=highWater look up only retained same-scope record. Exact immutable ref+content duplicate returns existing evidence without Game call, even if original actionContextRef retired, provided current route and own-ref authorization remain valid. Same retained ordinal with different nonce or semantic content is conflict/fence, not second execution. No retained detail -> retiredOutcomeUnavailable (unknown whether skipped/denied/committed/evicted), no effect. No unbounded tombstone or claim of detecting reused nonce across evicted history.

New ordinal>highWater: candidate maximum forward jump32 (difference, not count of missing entries), reject/fence larger jump or exhausted counter without speculative work. Independently validate current action context/semantic eligibility and reserve bounded custody/result budget. Advance highWater before any possible Game call; lower gaps are retired permanently. For eligible recognizable capacity/semantic denial consume ordinal with actual no-submit terminal record if safely representable; otherwise fence stream and record unresolved attempt, no submit. A local fenced scope cannot accept further new mutation until independently authorized recovery reconciliation; never reset high-water or infer skipped results. Invalid/malformed or unauthorized origin no ledger mutation. Counter exhaustion cannot wrap; no new run fabricated to retry.

Reserve immutable pending record and externalQueued evidence before scheduling. At dispatch recheck actual current owner/phase/origin/context/absolute deadline and reserve required receipt/correlation capacity before calling Game exactly once. Expire unsubmitted discrete at receipt+250ms inclusive expiry (7.28), only proven no-submit yields externalRejected; no extension on queue movement. Mark call custody before invoking trusted synchronous port; prevent reentrant second call or evidence mutation. Exact accepted receipt -> gameAccepted and private correlation; exact rejected receipt -> gameRejected; malformed/throw/indeterminate call outcome -> unresolved authority fault, preserve possible accepted state, fence, no automatic retry. No Game call from parser/transport/status callback. No external expiry/cancel/replay of accepted FIFO. Await actual owner result; only coherent committed outcome with matching private mapping establishes terminal execution. EarliestEligibleTick not actual completion.

## 3. Evidence state and monotonic merge

| Fact | Authority provenance / allowed progression |
| --- | --- |
| externalQueued | retained eligible staged intent, no submitted/committed proof; may progress to externalRejected or gameAccepted/gameRejected |
| externalRejected | actual no-submit proof, immutable terminal; cannot follow gameAccepted |
| gameAccepted | exact returned Game admission receipt, pending correlation, no effect proof; may progress to committedOutcome |
| gameRejected | actual Game admission denial, immutable terminal; no committed result |
| committedOutcome | matching actual committed owner result, applied or executionRejected, original epoch/tick retained; immutable terminal |
| authorityOutcomeUnknown | authorized unresolved knowledge, not terminal denial, not absence of work |
| retiredOutcomeUnavailable | eligible ordinal<=highWater without retained detail; no known outcome or retry permission |
| notRecordedAtObservation | eligible ordinal>highWater read-only observation, not future nonexecution proof |

Track authoritative stage and observer uncertainty separately. Unknown must not erase known admission/terminal facts or release possible accepted custody. Duplicate identical fact is no-op; weaker late queued/admission/status cannot downgrade stronger known fact. Player may receive terminal without earlier intermediate notification, if exact retained local operation/current authorized route and independently valid provenance; no assumption that wire bytes alone prove Game commit. Contradictory terminal facts, gameRejected vs gameAccepted, incompatible tick/correlation or externalRejected after accepted -> integrity fault, preserve prior proven fact, no replacement or new submit. Status cannot create new local pending entry from unsolicited result. Late exact authorized terminal may resolve previous observer unknown; one terminal reaction only. Full scoped state snapshot can precede/follow outcome, cannot infer causal success from state equality or delta. Applied may be no-op, not guarantee physical effect. Lost receipt/timeout/cancel/route failure does not imply rejected or absent effect.

Reserve required compact receipt before irreversible effect/step where possible; actual Game private candidate prepares scoped result before root swap. Correlate committed event using exact original operation, semantic kind, scope, incarnation/timeline, original publicationEpoch and completedTick; no new commit on late delivery or authorized rebase. If owner commit known but receipt unavailable, retain known completed boundary and unresolved outcome separately. Postcommit send/observer failure cannot roll back, change applied to rejected, replay FIFO or step again to reconstruct result. If contradictory/missing required actual mapping, fault/fence and preserve known facts. DC09.4/5 handles next-tick safety; no receipt state alone proves neutral.

## 4. Status access and bounded retention

NET-REV06 explicitly supersedes earlier recovering allowance: 603/604 current actually active only, including after completed recovery barrier, never arm/refresh/preactivation even with matching ref. Authorize current route/own retained scope before access, exact queried ordinal+nonce, no response for denied origin. For authorized retained record nonce mismatch deny/fault without disclosing record; authorized evicted/lower gap -> retiredOutcomeUnavailable; above high-water -> notRecordedAtObservation, never allocate. Same surviving Run retains high-water and records across permitted rebind/rebase; new Run cannot access old scope. Retained status carries original historical commit epoch/tick, no synthetic current result. Local candidate models authorized evidence only; DC07 actual codec supports only 603 and 604 authorityOutcomeUnknown in fixture profile. Do not extend registry/schema or serialize other evidence variants here. All72 live reservations remain disabled.

| Resource | Candidate bound |
| --- | --- |
| Pending discrete records | 32 per participant, staged+submitted+unresolved share same custody; never age/capacity-evict pending |
| Pending metadata | <=2048 logical B per record; <=128KiB aggregate for two seats |
| Pending semantic payload | <=64KiB per participant, separately charged |
| Terminal detail | <=2048 logical B per record; <=128 records per participant, <=512KiB aggregate |
| Terminal retention | until earlier of oldest-first capacity eviction or age>=120000ms on authority monotonic clock |
| Observation deadline | 10000ms from first accepted send, clipped by owner lifetime; not Game execution deadline |
| Status retry and rate | <=2 retries at 1000ms then 2000ms after prior eligible attempt, within absolute deadline; <=2/s burst2 per participant, actual active continuous route |
| Wire caps (future enabled leaves only) | 601/603/605 2048B; 602/604 8192B including header; independent of retained detail |

Pending budget includes unresolved unknown calls; no silent terminal promotion to free capacity. Reserve enough mandatory terminal custody before submit/commit; candidate may evict oldest eligible terminal only, preserving high-water and pending. Same monotonic age context; equal-time terminals ordered by private insertion ordinal, no age of pending evicts. Logical charges measured on independently copied closed fixture data (actual JS/encoding/transport copies separate), no truncation or arbitrary caller-supplied charge. Status reads allocate no operation or extend retention; maintenance separate owner transition. Unknown is not terminal retention by convenience. If required receipt cannot fit, explicit feasibility/integrity fault, not fabricated safe reason. Observation timeout only changes observer knowledge. Accepted uncertain transport settlement fences route; no status retry on suspect route. No automatic replay, timer reset, generic result ACK, persistence or host-loss exactly-once claim. Exact local charge shape and rate implementation frozen DC09.6.

## 5. Independent qualification vectors

Each row independent unless a sequence is shown. Count actual port calls and immutable high-water/record changes separately from returned evidence; trusted fixture origin/clock are not real authentication.

| Scenario | Expected oracle |
| --- | --- |
| highWater0, eligible ordinal1, reserve then submit accepted | highWater1 before one call, pending gameAccepted, no committed effect proof |
| highWater1, ordinal3 eligible | consume3, ordinal2 permanently retired; query2 unknown retired, zero new calls |
| highWater1, ordinal33 / ordinal34 | jump32 eligible if other gates pass / jump33 fence, no call |
| exact retained retry after lost admission/result | same retained evidence, zero additional Game calls, original context unchanged |
| retained ordinal same nonce but changed payload/context; same ordinal changed nonce | conflict/fence, preserve previous fact, zero call |
| below high-water evicted detail | retiredOutcomeUnavailable, no reallocation or effect |
| above high-water read-only status | notRecordedAtObservation, high-water and capacity unchanged |
| pending32 full; eligible next ordinal | bounded no-submit terminal denial or fence if receipt cannot be reserved, no pending eviction |
| terminal128 full, next proven terminal | oldest eligible terminal evicted, high-water retained, pending unaffected |
| terminal age119999 / 120000ms; pending same age | retain / retire terminal, pending retained |
| dispatch receipt1000 now1249 / 1250 | eligible if other gates pass / known expired-before-submit denial, zero call at equality |
| accepted Game call then timeout/late admission | preserve pending, no expiry/retry; terminal cannot downgrade to admission |
| uncertain call after custody reserved; nested duplicate during call | fence/retain unknown possible acceptance; never second submit |
| lost committed notification, exact authorized status after active | immutable original outcome, no step or second effect |
| postcommit delivery fault | committedTick unchanged from actual commit, known fact retained, no replay |
| observer queued -> unknown -> exact terminal -> late queued | terminal once, no downgrade, unknown never rejection |
| two contradictory terminal outcomes | integrity fault, preserve first proven fact, no duplicate reaction |
| unauthorized route or wrong Run/participant/ref; recovery arm/refresh | no disclosure/allocation or mutation; 603/604 denied until actual active |
| same Run permitted rebind + exact old ref | high-water and retained historical receipt preserved; new route must be actually active |
| max safe ordinal then next | no wrap or new call; explicit exhaustion/fence |

Also check exact immutable copy, getter/unknown-field rejection, independent byte charge and cap boundary, reserved receipt failure, status rate/retry deadline, nonce canonicality, participant isolation, no unsolicited local record, unknown reason not fabricated wire denial. Compare common Node/Chromium cases and exact owner-local Game commit trace with independent fixture expectations; no test-only port establishes actual cross-owner semantic proof.

**Handoff:** DC09.4 accepted FIFO and affected neutral-risk proof, then DC09.5 runner accounting. Freeze exact private paths, data/API, case IDs, budgets and selected local operations DC09.6. Runtime NOT_RUN; actual live owner/route, approved reason/result leaves, actual terminal ledger and Game public admission/commit proof, Q05/Q06 remain OPEN/BLOCKED. No dependency, Game/Client source, public API, permanent CI or registry change. No C2/C3 self-approval.
