# Rivet Paradox — Match Interruption & Host Failure

## 7.43 — Match Interruption & Host Failure

**Date:** 2026-12-07  
**Status:** coordinated interruption and explicit termination design; safe continuation and actual delivery/cleanup qualification open.  
**Baseline:** djakuzi/build-and-break main 7246bed1e95fe87b1540b19c7b28f4e714dfa6ea.  
**Plan:** [Networking plan](00-networking-plan.md), [Authority](03-network-authority.md), [Trust](04-trust-model-and-network-topology.md), [Start](18-session-start-and-lifecycle.md), [Registry](20-message-contracts-and-registry.md), [Time](25-network-time-architecture.md), [Input safety](29-command-results-and-input-recovery.md), [Gameplay state](35-gameplay-state-and-event-synchronization.md), [Failure](41-connection-failure-architecture.md), [Recovery](42-reconnection-and-session-recovery.md).

## 1. Evidence and scope

Reviewed pinned RP [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.13 Commands](../06-architecture/13-participants-commands-and-events.md), [6.14 Execution](../06-architecture/14-game-systems-and-execution.md), [6.23 Modes](../06-architecture/23-environment-modes-and-resources.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), [GDD Modes](../02-game-design/14-game-modes.md) and network 7.3/4/18/20/25/29/35/41/42. Synchronous P11 actual commit, paused admission reject, accepted FIFO ownership, logical mode time and explicit actual domain result remain unchanged. 7.42 recovery requires both Players and safe control; 7.29 stronger P3 release guarantee not established. Finalize conservative stop/end policy; no new Game API or technology claim. Design only.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-STOP01 | Policy | Stop shared runner; recover only same surviving authority |
| NET-STOP02 | Lifecycle boundaries | Session, Run, Game lifecycle and mode remain independent |
| NET-STOP03 | Interruption triggers | Actual owner evidence, not remote assertions |
| NET-STOP04 | Boundary stop | No mid-tick abort or extra tick |
| NET-STOP05 | Suspension mechanism | Runner owns scheduling; Game pause source-neutral |
| NET-STOP06 | Logical time | Freeze tick and discard external elapsed debt |
| NET-STOP07 | Both player fences | Revoke ordinary action and input capability on shared stop |
| NET-STOP08 | Safety proof | Check current actual held state and accepted pending effects |
| NET-STOP09 | Pending FIFO and impossible recovery | Do not execute a tick solely for neutralization |
| NET-STOP10 | Recovery choice | Bounded same-authority incident; early termination for fatal facts |
| NET-STOP11 | Host path loss versus host destruction | Distinguish unreachable authority from known local disposal |
| NET-STOP12 | Migration decision | No Host migration, no checkpoint promotion |
| NET-STOP13 | Explicit leave and mode rules | Leave ends shared session, not an in-game surrender |
| NET-STOP14 | Outcome semantics | External end disposition separate from actual domain outcome |
| NET-STOP15 | Lifecycle contracts | Refine existing 1103/1104 without new IDs |
| NET-STOP16 | End transaction | Seal actual facts before disposal; no final simulation tick |
| NET-STOP17 | Resource ownership and final read | Dispose once; no live Game behind end screen |
| NET-STOP18 | UX and verification | Truthful interrupted/ending/result states; open practical gates |

## 3. Decisions

### 7.43.1. Policy (NET-STOP01)

**Принято:** Compare continue with absent guest, auto-neutralize and continue, participant-specific pause, coordinated global interruption, automatic forfeit, migration and termination. Select coordinated interruption of shared two-player Run on Authority-observed active route loss or required readiness/safety failure, then conditional recovery7.42 or explicit end. Applies Sandbox and Arena; no mode-specific connectivity advantage or disconnected-player simulation. Local menu/blur alone not global pause, unless actual independent safety/readiness/lifecycle gate requires it. No new registry ID (72 candidates).

### 7.43.2. Lifecycle boundaries (NET-STOP02)

**Принято:** Session membership/connection and recovery, Run active/interrupted/ending/ended, Game ready/paused/faulted/disposed, mode phases/results are independent owner states. Match interruption is not a Game mode transition or semantic participant removal. Authority owns run progression; Session owns route/credential lifecycle; Player owns observed local UI/input state. Game has no network disconnect, heartbeat, host or reconnect API. No new root layer or dependency.

### 7.43.3. Interruption triggers (NET-STOP03)

**Принято:** Authority interrupts active Run on current guest or required local route interruption, mandatory continuity/consumer/readiness fault requiring shared stop, unresolved input safety, shared runner debt/clock/lifecycle failure under7.25/41/44. Signaling-only loss with healthy established path, high RTT or one missed probe do not by themselves stop Run. Guest local detection fences its own input/read and does not imply Authority paused. Actual terminal Game result takes precedence over starting a new recovery; unexpected Full integrity failure ends rather than attempts ordinary recovery. Before activation follow7.18 start failure policy, not active interruption.

### 7.43.4. Boundary stop (NET-STOP04)

**Принято:** One synchronous step under6.10/14, no reentrant mutating operations in protected phases or publication. At observation stop ordinary new admission and latch stop request under current owner; at next safe idle boundary disable runner and invalidate scheduled work generation, before any additional step. If a step already entered, observe its actual completed/rejected/faulted outcome; if P11 committed preserve that tick and actual result even if delivery fails. If P11 did not commit and integrity uncertain stop and mark fault, no rollback/retry. No promise stop at remote event instant or preempt a synchronous solver. Recheck before each step including catch-up batch.

### 7.43.5. Suspension mechanism (NET-STOP05)

**Принято:** Choose stop external runner as mandatory, invoke existing Game pause only at safe boundary if lifecycle contract permits and record actual status; no implicit Game pause from transport or UI. Preserve held values, pending FIFO, resources, topology, logical mode phase and tick. If paused, ordinary gameplay submit/step rejected per6.10/13; do not temporarily resume just to admit or execute release. If Game remains ready, Match still fences ordinary admission and sole step owner. No new Game network methods, no reset/rebuild Full Game. Failure to establish controlled coherent boundary ends with fault evidence.

### 7.43.6. Logical time (NET-STOP06)

**Принято:** At stop retain last actual coherent completedTick, invalidate running tick mapping and optional prediction, record discarded external wall debt separately, freeze logical cooldowns, energy/automation, projectile motion, damage and mode timers by absence of steps. No wall-time expiry of Game phases, no fake P11 or time jump, no selective world progression. Recovery deadline is Match monotonic only, not Game time. On actual barrier7.42 reanchor clock/mapping, debt0, first complete dt due afterward at unchanged60Hz. Browser suspension limits real-time guarantees;7.44.

### 7.43.7. Both player fences (NET-STOP07)

**Принято:** Stop accepting ordinary 501/502/503 work on both Host-local and Guest paths except exact eligible safety release handling before gate under7.29; close old action/input leases, invalidate optional state/event/visual work, retire known unsubmitted stale intent. Already accepted transport and Game work cannot be recalled; retain actual custody and semantic ledger. Host cannot continue playing alone through Local pair or direct Full Game. Player receiving valid1103 fences and marks actual observed authority interruption; absent notice local interrupted/authority unknown. Preserve only still-authorized coherent stale view, remove revoked or uncertain scope.

### 7.43.8. Safety proof (NET-STOP08)

**Принято:** Domain-specific neutral may be brake/coast/other approved level, not numeric zero or stopped body velocity. For every affected control on both participants, establish actual coherent Game evidence neutral/revoked and no conflicting accepted pending effect, or a future independently qualified safe P3 transition contract accounting for entire accepted FIFO and P1/P2. Baseline stronger contract absent (7.29). Unknown binding/active state, queued release, admission ACK or renderer pose is not safety proof. Autonomous automation and inertia remain domain state, not automatically zeroed by revoking a direct control. No Game ECS patch, forged command, FIFO bypass or mass shutdown.

### 7.43.9. Pending FIFO and impossible recovery (NET-STOP09)

**Принято:** Accepted discrete/held commands remain owned by Game, not cancellable by Match; neutralization reserve does not change FIFO. If a legitimate ordinary tick before interruption actually committed neutralization, use its evidence; after stop, no hidden release-only tick, temporary resume, manual queue clear, restore or claim pending work was rejected. If actual coherent neutral/revoked proof and absence of conflicting pending effects established at stopped boundary, safe continuation can be evaluated with pending FIFO retained; other pending discrete commands must remain valid under existing execution revalidation. If safety cannot be established by any supported nonadvancing operation, recovery impossible under baseline: end promptly rather than consume180s waiting for a nonexistent transition. This explicitly finalizes7.29/41/42 conservative safety gate; future domain-only maintenance/guaranteed transition requires separate approved design and tests, no new API here.

### 7.43.10. Recovery choice (NET-STOP10)

**Принято:** Use7.42 one incident180s candidate per owner, same-route observation5s, at most2 replacement attempts and one successful rebind, exact proof/compatibility/continuity, full refresh both participants and activation observations. Retain original Full Game only if coherent and resources remain under owner limits. Start actual recovery only if safe continuation feasible, expected authority alive, identity/proof and eligible path possible. Fatal Full fault, explicit leave/end, impossible safety, unrecoverable auth/compatibility, expired deadline or exhausted attempts end immediately when observed. No retry clock reset, no waiting out deadline when known impossible. Guest timeout is local fact, not proof host terminated. No automatic user retry loop.

### 7.43.11. Host path loss versus host destruction (NET-STOP11)

**Принято:** Guest observing no authority traffic cannot know whether Host page suspended, network failed, process terminated or game faulted. Fence local control, show authority unreachable/result unknown unless actual valid outcome previously observed, allow bounded7.42 recovery only with same original verified living authority. Host itself on local required path/readiness failure stops runner; if original Full Game and credentials survive, same authority recovery possible. Host reload/close/process loss/Full Game disposal or integrity fault is unrecoverable when actually known; remote cannot infer destruction from silence. No invented winner or authority election.

### 7.43.12. Migration decision (NET-STOP12)

**Принято:** Reject automatic/manual mid-run authority transfer baseline: Limited Game contains participant-authorized projection not full continuation/solver/RNG/allocator/pending FIFO/hidden scope; Game History trusted full maintenance is local and not exported; transfer alone would not prove exclusive authority or compatible continuation. No Guest promotion, split-brain, reconstruct from visual/Delta, remote checkpoint upload, dedicated fallback or hidden Solo conversion. Any future migration requires explicit new threat model, authorized full continuation/secure custody, election/fencing and deterministic feasibility review; not required MVP or promised. New match always new Session/Run/Authority identifiers and explicit user intent.

### 7.43.13. Explicit leave and mode rules (NET-STOP13)

**Принято:** Authorized 1102 LeaveRequest is external lifecycle intent, no semantic death/defeat or resource transfer; Host explicit end/leave terminates shared Run rather than migrating or continuing solo. Guest voluntary leave exits locally immediately, best-effort eligible1102, actual Host observation ends shared Run; absent delivery Host follows own interruption evidence/deadline. No reconnect for intentional local leave, invalidate local proof/context; Host revokes proof when actually observes terminal leave/end. No automatic win/forfeit or disconnection penalty; future surrender only as distinct approved Game semantic action with actual P11 result, not added here. Sandbox can end without winner externally; don't invent Game completedWithoutWinner when no domain commit.

### 7.43.14. Outcome semantics (NET-STOP14)

**Принято:** Choose immutable Run end receipt candidate with endRef, current Run/Authority/epoch, lastCoherentTick known or unavailable, closed safe end reason, domainOutcome discriminant committed(scoped actual owner result and resultTick) / noCommittedResult (only coherent trusted owner evidence at end) / unknown. Guest local disposition authorityUnreachable/localLeave/recoveryExpired separate from observed authority end; cannot assert noCommittedResult from stale state/silence. Actual mode result from P9/P11 or approved scoped result read; preserve committed victory/draw/completedWithoutWinner if observed even if later transport failure. No winner inferred from host/guest departure, time freeze or failure. Unknown cannot overwrite previously verified committed result, conflicting terminal evidence faults/diagnoses without choosing convenient result. No external ranking/reward settlement.

### 7.43.15. Lifecycle contracts (NET-STOP15)

**Принято:** 1103 RunInterrupted A→P R eligible ordered route, Control<=2048B: exact recoveryTxnId when applicable, current epoch and actual stopped boundary, safe reason; only after actual Authority stop, never promise remote observation. 403 interrupted mapping optional eligible status per7.42, no active-only heartbeat during interruption. 1104 RunEnded A→P R Critical<=8192B: extend allowed recovering/interrupted/ending current route only under exact registry7.49, immutable end receipt and scoped actual result evidence, no secret/hidden data. 1101 SessionClosing and1102 LeaveRequest retain exact context restrictions; best effort if route intact, no send across unknown wire gap. Exact duplicate end receipt idempotent; no new Game execution, no required remote ACK before local close. Conflict or too-large required fact explicit fault/approved bounded result representation, no fake result. 72 candidates unchanged.

### 7.43.16. End transaction (NET-STOP16)

**Принято:** At Authority safe boundary serialize end once: stop runner, revoke ordinary capabilities, freeze actual known outcomes/pending evidence, prepare bounded recipient-specific end receipt from coherent owner read or previously independent committed facts (faulted Game no normal live read), mark Run ending and terminal decision irreversible, cancel recovery/proofs, best-effort eligible lifecycle offers with bounded drain. Candidate terminal offer/drain<=2s local from end decision, clipped by mandatory owner limits and no recovery extension; not guaranteed delivery, close if blocked. Do not run a final Game tick, synthesize semantic event, replay queued work or make successful network notification a precondition to dispose. Preserve Game accepted-but-uncommitted as not claimed applied, distinguish known local nonexecution at terminal disposal from remote unknown; no synthetic rejected Game outcome. Actual result remains even if close fails.

### 7.43.17. Resource ownership and final read (NET-STOP17)

**Принято:** Run owner invalidates generation/callbacks, stops input/runner, detaches event consumers/viewport, cancels exact transfers and optional work, releases Limited/Full Game and Local pair under6.10/33 and7.18 actual dependency order; Session revokes proof, releases borrowed route leases and closes remote group once. Keep only bounded independently owned scope-approved terminal read/receipt in App until exit/replacement; no Game or native refs, no hidden state/history. Candidate same existing terminal ledger caps/retention7.29 (120s or capacity) for command details while eligible, terminal summary one per app until leaving result screen, no new persistence. 2s local close wait separate from terminal notification, actual pending cleanup quarantine7.11/44; late work settles original owner only.

### 7.43.18. UX and verification (NET-STOP18)

**Принято:** UI distinguishes local connection loss, observed Authority interruption, recovering, blocked safety, ended known actual domain result, ended without committed result only if verified, unknown outcome, cleanup pending; no fake countdown of Game phase, no global pause claim on local menu or retry progress. Provide explicit leave/cancel recovery action; Host can end instead of waiting. Verify boundary races P11, mode terminal before disconnect, both input leases/pending FIFO, known neutral recovery, impossible safety early end, guest timeout/host loss, explicit leave, duplicate/conflicting end, no migration, late callbacks, capped deadlines and Solo independence.7.44 browser lifecycle,7.45 trust/privacy,7.47 timing/resources,7.49 schema,7.51 integration. No implementation/runtime/provider tests or Blind changes.

## 4. Interruption decision matrix

| Observation | Authority action | Player meaning |
| --- | --- | --- |
| Signaling-only outage, viable route | Continue | Discovery degraded |
| Guest local detects loss first | No inference until own evidence | Local fence; authority unknown |
| Authority observes Guest interruption | Stop at safe boundary | Wait actual notice or local evidence |
| Required Host-local path fails | Stop shared runner | Both views fenced when observed |
| Shared debt/clock safety fault | Stop / assess integrity | No catch-up |
| Lease expiry, safety unknown | Stop before next unsafe tick | No automatic resume |
| Coherent neutral/revoked proof and eligible recovery | 7.42 barrier | Recovering |
| Pending unsafe control cannot be resolved without step | End early | No hidden release tick |
| Explicit observed LeaveRequest or Host end | End | Not domain defeat |
| Full Game fault / authority lost locally | End / dispose | No migration |
| Actual mode terminal P11 | End preserving actual result | Actual scoped outcome |
| Recovery deadline / attempts exhausted | End | No auto restart |

## 5. Stop and termination state machine

```mermaid
flowchart TD
 A[Active Run] --> B[Stop requested]
 B --> C[Safe boundary and actual P11 evidence]
 C --> D{Actual committed terminal result?}
 D -->|Yes| E[Ending with actual result]
 D -->|No| F{Coherent recoverable and safety feasible?}
 F -->|No| G[Ending without fabricated result]
 F -->|Yes| H[Interrupted]
 H --> I[7.42 authenticated recovery and both observed]
 I --> J{Current safety and deadlines proven?}
 J -->|Yes| A
 J -->|No| G
 H --> G
 E --> K[Seal end receipt and dispose]
 G --> K
 K --> L[Ended]
```

If Full integrity uncertain, no normal live-state read or recovery. Stop at next safe idle boundary, not arbitrary mid-step; actual P11 may precede observed interruption. Ended cannot re-enter active. New explicit match is different run.

## 6. Safety and accepted FIFO matrix

| Coherent actual control evidence | Pending conflicting activity | Disposition |
| --- | --- | --- |
| Neutral/revoked | None | Safety gate may pass; remaining gates required |
| Neutral/revoked | Accepted nonneutral pending | Block |
| Potentially active | Release admitted only | Block |
| Potentially active | No safe nonadvancing resolution | End early |
| Unknown integrity | Any | End/fault |
| Future qualified P3 transition | Exact complete FIFO proof | Not baseline; explicit supersession needed |

No universal zero-level assumption, no ECS patch, no temporary unpause, no hidden final tick. Pending ordinary commands not erased by Match. Game dispose retires pending continuation without invented applied/rejected outcome. Local definite nonexecution only where actual owner proves it; remote uncertainty remains.

## 7. Candidate result and lifecycle contracts (not final wire)

```ts
type tDomainOutcomeEvidence =
  | { readonly kind: "committed"; readonly resultTick: tTick;
      readonly result: tScopedActualModeResult }
  | { readonly kind: "noCommittedResult" }
  | { readonly kind: "unknown" };

interface iRunEndReceipt {
  readonly endRef: tEndRef;
  readonly reason: tApprovedEndReason;
  readonly lastCoherentTick: tKnownTickOrUnavailable;
  readonly domainOutcome: tDomainOutcomeEvidence;
}
```

Current exact R context carries Run/Authority/ConnectionGeneration, approved epoch metadata separate. 1103 after actual stop; 1104 current eligible interrupted/recovering/ending/active terminal context as refined7.49; 1101 closes Session, 1102 external leave. Domain result is owner-projected, no synthetic Game event. A known committed result must not be replaced by unknown on later transport fault. Guest local end status not an authoritative receipt.

## 8. Timing, retention and cleanup

| Parameter | Candidate / policy |
| --- | --- |
| Shared Game rate | 60Hz immutable while advancing |
| Input lease safety | 250ms independent before-tick gate |
| Same-route observation | 5s child |
| Recovery parent | 180s upper limit; end earlier on fatal evidence |
| Replacement attempts | 2 max |
| Terminal notification drain | <=2s local, best effort |
| Local close wait | 2s separate, actual release not guaranteed |
| Command detail retention | Existing120s or capacity eviction while eligible |
| App terminal summary | One bounded owned result until exit/replacement |

No additive grace extension, no Game time advance during stop. End transaction commits terminal decision before best-effort notifications and cleanup. Actual custody remains charged until released. No new persistent data, no unbounded end history.

## 9. Static verification matrix

| Fixture | Expected |
| --- | --- |
| Signaling outage, healthy data path | Continue |
| Guest local silence, no notice | Authority status unknown |
| Stop while step protected | Observe actual outcome; stop next idle |
| P11 commits terminal result then send fails | Preserve result, no retry |
| Unexpected fault before P11 | No fabricated committed state |
| Host-local input after shared stop | Deny |
| Paused clock with elapsed wall time | No logical advancement |
| Both neutral, no conflicting FIFO | Eligible to evaluate recovery |
| Active control with queued release | Block |
| Pending nonneutral with last committed neutral | Block |
| Safety impossible without hidden tick | End early |
| Guest explicit leave observed | End without fabricated defeat |
| Host unreachable | No promotion; conditional same-authority recovery |
| Host disposed | No recovery |
| One activation observation | No resume |
| Recovery timeout | End, no new incident |
| End receipt duplicate | Idempotent |
| Previously observed committed outcome, later silence | Preserve known result |
| Unknown result due host loss | Unknown, not defeat/draw |
| End notification stalls | Bounded close |
| Late callback after disposal | Settle old custody only |
| Solo local pause | Existing independent policy |

## 10. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-STOPR01 | Continue shared ticks after observed interruption | Critical | Latch stop and check before each step | 7.51 |
| NET-STOPR02 | Interrupt synchronous protected Game phase | Critical | Stop at safe boundary only | 7.51 |
| NET-STOPR03 | Commit already completed tick again | Critical | Preserve actual P11 evidence | 7.51 |
| NET-STOPR04 | Uncommitted partial mutation claimed coherent | Critical | Fault and block normal reads | 7.51 |
| NET-STOPR05 | Game imports network disconnect responsibility | Critical | Match-owned stop and lifecycle | 7.48 |
| NET-STOPR06 | Host-local bypass continues gameplay | Critical | Fence both player paths | 7.51 |
| NET-STOPR07 | Local menu implicitly globally pauses | Critical | Separate explicit safety/lifecycle evidence | 7.44 |
| NET-STOPR08 | Logical time advances during interruption | Critical | No step or wall-time catch-up | 7.51 |
| NET-STOPR09 | Game timer expires using recovery wall clock | Critical | Independent clock owners | 7.51 |
| NET-STOPR10 | Queued release assumed committed neutral | Critical | Actual safety evidence gate | 7.51 |
| NET-STOPR11 | Pending nonneutral command ignored | Critical | Inspect actual accepted causal effects | 7.51 |
| NET-STOPR12 | Neutralization forcibly rewrites ECS or FIFO | Critical | No privileged release path | 7.51 |
| NET-STOPR13 | Hidden cleanup/release tick | Critical | No step solely to discover safety | 7.51 |
| NET-STOPR14 | Recovery waits for impossible transition | Critical | End early on proven impossibility | 7.51 |
| NET-STOPR15 | Paused Game temporarily resumed for admission | Critical | No ordinary admission bypass | 7.51 |
| NET-STOPR16 | Lease or cached press revived on resume | Critical | 7.42 fresh grant and barrier | 7.51 |
| NET-STOPR17 | Remote silence treated as proven Host destruction | Critical | Local evidence/unknown outcome | 7.50 |
| NET-STOPR18 | Guest promotes Limited state into Full authority | Critical | No migration or promotion | 7.48 |
| NET-STOPR19 | Checkpoint or hidden state exported for failover | Critical | Trusted local maintenance only | 7.45 |
| NET-STOPR20 | Explicit leave fabricates defeat or resource transfer | Critical | Separate lifecycle and semantic result | 7.51 |
| NET-STOPR21 | Previously committed result lost on disconnect | Critical | Preserve independent actual evidence | 7.51 |
| NET-STOPR22 | Unknown outcome becomes no-result assertion | Critical | Discriminated scoped outcome evidence | 7.49 |
| NET-STOPR23 | Duplicate end creates new terminal transition | Critical | Immutable idempotent receipt | 7.51 |
| NET-STOPR24 | End waits indefinitely for remote ACK | Critical | Bounded best-effort notification | 7.51 |
| NET-STOPR25 | Faulted Game queried as coherent at termination | Critical | Safe status and independent facts only | 7.51 |
| NET-STOPR26 | Old callbacks reactivate ended run | Critical | Generation fence and disposal | 7.44 |
| NET-STOPR27 | Cleanup timeout treated as release | Critical | Actual custody and quarantine | 7.44 |
| NET-STOPR28 | Recovery deadline creates excessive user wait | High | Early end / explicit leave / UX measurement | 7.47 |
| NET-STOPR29 | Terminal UI retains live resources | High | Owned bounded summary only | 7.50 |
| NET-STOPR30 | Interruption mistaken for intentional defeat | High | Explicit status and safe reason | 7.50 |
| NET-STOPR31 | Terminal notification blocked by HOL | High | Measure and bound offer/drain | 7.47 |
| NET-STOPR32 | Repeated benign interruptions harm playability | High | Incident quotas and real-network qualification | 7.47 |

All risks open. Explicit design decisions: coordinated shared stop, early end when safe continuation impossible, no migration, distinct lifecycle and domain outcome, bounded terminal notification. Practical safe neutralization contract, actual SDK/transport delivery, browser suspension/cleanup and final schemas remain open. No source/dependency/provider activation or Blind changes. Next: 7.44 — Browser Lifecycle & Network Cleanup.
