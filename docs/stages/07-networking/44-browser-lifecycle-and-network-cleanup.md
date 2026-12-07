# Rivet Paradox — Browser Lifecycle & Network Cleanup

## 7.44 — Browser Lifecycle & Network Cleanup

**Date:** 2026-12-07  
**Status:** foreground lifecycle and bounded cleanup design; browser/SDK runtime qualification open.  
**Baseline:** djakuzi/build-and-break main bcb2832e6cb516f199a1ca5f972b892835684efd.  
**Plan:** [Networking plan](00-networking-plan.md), [Trystero](08-trystero-integration.md), [Connection lifecycle](11-connection-lifecycle.md), [Delivery](12-transport-delivery-and-backpressure.md), [Time](25-network-time-architecture.md), [Input safety](29-command-results-and-input-recovery.md), [Failure](41-connection-failure-architecture.md), [Recovery](42-reconnection-and-session-recovery.md), [Interruption](43-match-interruption-and-host-failure.md).

## 1. Evidence and scope

Reviewed RP [6.28 Core](../06-architecture/28-client-core-and-platform.md), [6.29 Input](../06-architecture/29-input-and-action-architecture.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), [6.37 App lifecycle](../06-architecture/37-application-lifecycle-and-setup.md) and network7.8/11/12/25/29/41–43. Existing independent Game lifecycle, one runner, owner generations, source-pinned public Room.leave and actual cleanup ledger preserved. External browser references checked 2026-12-07: [Chrome Page Lifecycle](https://developer.chrome.com/docs/web-platform/page-lifecycle-api), [MDN pagehide](https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event), [MDN performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now), [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame). Browser callbacks can be absent or delayed, optional freeze/resume support varies, background animation callbacks may stop, monotonic elapsed across sleep is not uniformly observed. These are platform constraints, not RP runtime evidence. Foreground-only shared policy, terminal pagehide and quarantine are RP design choices. No dependency or new API implementation.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-BROW01 | Model | Foreground-only shared authority and scoped lifecycle ownership |
| NET-BROW02 | Observation port | Neutral platform observations, not Game policy |
| NET-BROW03 | Event ordering | Latch adverse facts immediately; no reentrant Game mutation |
| NET-BROW04 | Focus and pointer lock | Input release without automatic shared pause |
| NET-BROW05 | Visibility hidden | Host stop; Guest local fence and limited service |
| NET-BROW06 | Freeze and suspended execution | Invalidate continuity; no assumed network progress |
| NET-BROW07 | Pagehide and BFCache | Terminate multiplayer on navigation; restore shell only |
| NET-BROW08 | Unload and process loss | No final packet or destructor guarantee |
| NET-BROW09 | Clock continuity | Detect gaps conservatively; no wall-clock authority |
| NET-BROW10 | Wake sequence | Reconcile actual resources and deadlines before recovery |
| NET-BROW11 | Cancellation model | Owner-scoped generations and actual abort support |
| NET-BROW12 | Acquisition and late completion | Register ownership before await; stale result disposed |
| NET-BROW13 | Cleanup phases | Fence, preserve evidence, release in dependency order |
| NET-BROW14 | WebRTC and SDK release | Public Room.leave once, no private mutation |
| NET-BROW15 | Cleanup deadline and quarantine | Logical close separate from release; block new remote acquisition |
| NET-BROW16 | Resource accounting | Bounded ownership ledger and leak evidence |
| NET-BROW17 | Diagnostics and UX | No false pause, delivery or cleanup claims |
| NET-BROW18 | Verification and closure | Cross-browser real tests required; design only |

## 3. Decisions

### 7.44.1. Model (NET-BROW01)

**Принято:** Compare background runner/Worker, unload-driven cleanup, automatic reconnect on focus and explicit lifecycle-aware suspension. Select foreground-only shared Authority; lifecycle observations independent of transport, run and Game. No background simulation, Worker migration, Wake Lock requirement, service worker persistence, automatic reload or guaranteed unload delivery. Preserve Solo6.33 independent policy. No new message IDs (72 candidates), dependency or root layer.

### 7.44.2. Observation port (NET-BROW02)

**Принято:** Core platform/tool/system owns injected document/window capability observations: current visibility, focus, pagehide/pageshow persisted when available, optional freeze/resume and wasDiscarded evidence; Input owns pointerlockchange and physical cancellation. Observe actual state at registration and wakeup, distinguish supported/unavailable/unknown, do not infer focus from visibility or require optional Chromium-specific events. App composition injects narrow ports; Match interprets policy, Game/Engine no DOM/network dependency. Register stable listeners once per owner, use correct document/window targets and remove exact listener/options on disposal.

### 7.44.3. Event ordering (NET-BROW03)

**Принято:** Lifecycle callbacks record current owner generation, fence local input and request bounded owner wake; no step, reentrant pause/dispose or protocol bypass from DOM/SDK callback. Apply adverse fence synchronously at external boundary, process owned stop/cleanup when safe idle per7.43; coalesce repeated observations, terminal dominates resume, re-read actual browser facts before processing. Do not assume blur/hidden/freeze/pagehide or resume/pageshow ordering. One bounded wake flag, no per-event task explosion.

### 7.44.4. Focus and pointer lock (NET-BROW04)

**Принято:** On blur, pointer lock loss, menu or text context transition, clear tracked pressed/analog/look/drag state, cancel stale unsubmitted actions, attempt exact eligible503 neutralization with original valid lease/context once under existing reserve and causal policy; no assertion of delivery or neutral state. Ordinary local input fenced until fresh actual eligible context, neutral/revoked proof and fresh non-repeat press. Visible blur alone does not stop shared Authority if runner/readiness/safety valid; no global pause for local menu. No automatic pointer-lock reacquisition, no simulated keyup pretending remote commit. Solo existing6.29/33 rules.

### 7.44.5. Visibility hidden (NET-BROW05)

**Принято:** Observed hidden Host page interrupts shared Authority at last coherent idle boundary per7.43, including Host-local and Guest ordinary admission; no background step, no catch-up, no implicit Game mode result. Guest hidden immediately fences gameplay input, best-effort release, stops optional render/audio/prediction and nonessential state work; may retain bounded protocol control/drain/liveness only while actual execution available and current route eligible, no background guarantee. Guest hidden alone is not an Authority-observed pause; if actual readiness/safety/route gate fails, Authority interrupts per7.41/43. For a brief Guest hidden interval without actual shared interruption, return through local current state/readiness and fresh neutral lease/context gate, not a new Run; if lease already revoked and no existing safe grant path, keep fenced until explicit recovery or end. No automatic resume of cached input.

### 7.44.6. Freeze and suspended execution (NET-BROW06)

**Принято:** Optional freeze event or independently observed suspension/clock discontinuity: latch local suspension, cancel ordinary pump/optional timers, fence input and mark time/visual continuity invalid. Host actual shared interruption; Guest local interrupted, authority unknown until valid notice; no active-only probe while interrupted. Keep at most current bounded owned group/incident in live page memory for conditional7.42 recovery, not active work; actual native resources may change while suspended. No new acquisition or background retry while hidden/frozen. If actual resource/SDK health or deadlines cannot be established at wake, retire old route or end; optional freeze handling/holding group is a browser compatibility and resource gate, not guaranteed bfcache eligibility. No dependency on event delivery.

### 7.44.7. Pagehide and BFCache (NET-BROW07)

**Принято:** Choose conservative pagehide policy for shared session regardless persisted flag: irrevocably fence Run/Session locally, initiate bounded terminal cleanup and best-effort eligible lifecycle message if execution available; Host end, Guest voluntary local exit, no await requirement. persisted=true indicates possible cached page reuse, not intact multiplayer route or actual cleanup; no resume of retired Run. pageshow persisted triggers app shell reconciliation, fresh operation generations and resource checks; old pending cleanup still accounted, no new remote acquisition while quarantined. Preserve safe nonsecret preferences/drafts through existing storage owner only, no resume secret/full world serialization. Solo/app shell policy6.33/37 independent; no automatic app destruction merely because pagehide occurred. BFCache eligibility not promised.

### 7.44.8. Unload and process loss (NET-BROW08)

**Принято:** Do not register unload as required cleanup or permanent beforeunload; optional unsaved draft warning only existing explicit UX policy and remove when not needed, no network work in warning callback. visibilitychange hidden may be last observed event; close/reload/discard/OS kill may skip all final callbacks. No sendBeacon/fetch keepalive for game protocol, no new backend, no final synchronous busy wait or async destructor guarantee. Remote observes ordinary lease/liveness/path failure, preserves actual result or unknown; no automatic victory. New document or wasDiscarded evidence starts new app scope, no live Run credential restoration.

### 7.44.9. Clock continuity (NET-BROW09)

**Принято:** Use one local monotonic clock from7.25, max4 completed ticks/pump and max100ms admitted shared elapsed/debt; >100ms sampled delta/prospective debt, invalid sample or known suspension interrupts before next step. Equal100ms alone not violation. performance.now may not advance uniformly across sleep in browsers; optional Date.now discrepancy is advisory only: candidate abs(deltaWall-deltaMono)>1000ms or negative wall delta marks continuity suspect, never advances Game, renews lease or supplies deadline timestamp. Wall-clock changes can false-trigger review; no guarantee detection of silent suspension. When deadline continuity cannot be established, conservatively retire eligibility/expire affected operation rather than reset or extend; actual committed facts retained. Recheck absolute local deadlines and safety before processing queued traffic, no burst on resume.

### 7.44.10. Wake sequence (NET-BROW10)

**Принято:** On visible/focus/pageshow/resume sample current observations and owner, invalidate old pump/time/input generations if suspension/terminal evidence, check operation and incident deadlines, reconcile public getPeers/native capability within existing bounded adapter observation, settle outstanding custody and validate current route/binding. No processing stale queued input or late full apply first. If old route still proven and active short Guest visibility case, local readiness path; if actual shared interruption, only7.42 authorized recovery with both observed activation; if Guest-only interruption and Authority not established, fence and retire path if no eligible recovery context before applicable deadline. No automatic Host step on visible, no reset of wire seq on visibility, no timer catch-up; new mapping/debt0 only at actual activation. Fresh input grant and fresh user press.

### 7.44.11. Cancellation model (NET-BROW11)

**Принято:** App lifetime, session/group, run, endpoint/binding, operation/transfer and presentation scopes have explicit local identity/generation and closed flag. Capture narrow expected owner at start; recheck after every await, before publish/callback, offer, apply or resource transfer. Invalidate before cancel, abort via AbortController only for actual supporting operation, detach listeners, cancel queued work; timeout/cancel does not undo accepted side effects. No global cancellation bus or new public Game contract. Local generation not wire token; never reset actual committed semantic ledger because callback stale. Bound one wake/timer per owner purpose and actual outstanding operations by existing caps.

### 7.44.12. Acquisition and late completion (NET-BROW12)

**Принято:** Every actual acquisition registers exact disposer/custody immediately before subsequent await; joinRoom returns Room synchronously so own it before awaiting ready. Resource transfer to current owner only after validated generation and reservation; failed/stale candidate cleanup by acquiring owner, never publish late ready/peer/state/viewport. For non-abortable tasks retain real charge until settle/release; late successful acquisition dispose once, late send settle original ticket/custody truthfully, no current effect. Do not double-release shared resource or release provider before dependent. No reliance on GC, no unbounded Promise list.

### 7.44.13. Cleanup phases (NET-BROW13)

**Принято:** Explicit leave/terminal stop: first stop ordinary admission/input/runner and invalidate scopes, preserve actual result/receipts while coherent; cancel producers/transfers/timers and unsubscribe consumers, best-effort bounded terminal offers7.43 only eligible route, detach Presentation/audio/viewport, dispose owned Limited/Full Game and release Local pair/drain leases in actual dependency order, Session closes remote group once; App-owned Input/AudioContext/Storage survive session exit. App dispose subsequently unmounts Vue and releases app tools per6.37. No final Game tick or fake result; keep independent cleanup progressing even if one disposer fails. pagehide initiation same local fence but actual asynchronous completion may not run. Do not destroy shared SDK relay resources used by unrelated owners.

### 7.44.14. WebRTC and SDK release (NET-BROW14)

**Принято:** Trystero adapter7.8/11 owns Room, peer listeners/action subscriptions and technical custody. One close promise, call public Room.leave exactly once for owned group, observe supported release evidence and actual tasks; no direct PC close/restartIce on SDK-owned PC, no setRelayConnectivity as per-room cleanup. Raw reserve adapter if later qualified closes its own DataChannel/PC/signaling leases once under own contracts; no raw fallback automatically. Local pair close invalidates both endpoints and actual pending custody. SDK 50ms source grace is not remote ACK or total cleanup bound. Never infer released from logical closed alone.

### 7.44.15. Cleanup deadline and quarantine (NET-BROW15)

**Принято:** Keep7.11 2s local close wait and7.43 <=2s terminal notification drain separate, neither real-time guarantee under freeze nor extension of recovery. At timeout logical route closed, cleanupPending/cleanupFailed actual evidence; retain ledger/close promise, at most one unresolved retired group, no new remote acquisition until verified release or explicit app restart by user (new app context, no claim old native cleanup proven). No repeated leave, orphan retries, forced reload or UI indefinite wait. Late settlement only releases original resources; if actual release fails stay quarantined and expose safe status. Solo only if independent resources proven safe. No automatic release by page restore.

### 7.44.16. Resource accounting (NET-BROW16)

**Принято:** Reuse aggregate outbound256KiB/256 units incl32KiB/32 reserve, ingress128KiB/128, one actual unresolved SDK action per endpoint, separate4MiB source and reassembly, one unresolved retired group. Keep bounded per-owner counters for listeners/subscriptions, timers/wakeups, group/endpoint/transfer leases, pending actual tasks/tickets and logical/actual release status; no unbounded global per-generation history. Logical bytes differ from heap/native memory; release counts reflect actual evidence, unknown !=0. Candidate repeated lifecycle soak100 cycles with at most one current run/group and return owner counts to pre-session baseline on verified release, actual heap/native trend measured separately7.47/51; not a claim of memory equality or GC guarantee.

### 7.44.17. Diagnostics and UX (NET-BROW17)

**Принято:** Expose safe local states focused/hidden/suspended/returning, local input fenced, authority observed interrupted vs unknown, recovery phase, logical closed and cleanup pending/failed. UI can warn foreground required for Host and provide explicit leave/recovery cancel; no hidden background promise. Preserve existing bounded terminal read model; no raw keys, peer IDs, secrets, SDP/IP, payload or browsing telemetry. Local monotonic phase durations, safe reason counts, observed clock discontinuity and resource counts only; exact caps7.46. No automatic page reload or stale session resurrection from Vue remount.

### 7.44.18. Verification and closure (NET-BROW18)

**Принято:** Static policy fixtures: blur vs hidden, Host hidden stop, short Guest hidden return, freeze missing event, pagehide persisted/nonpersisted, BFCache shell restoration, discard/new document, time gap and deadline equality, duplicate callbacks, late room.ready/send, cancel during transfer, unresolved leave/quarantine, independent Solo, prior outcome retained. Practical Chromium/Firefox/WebKit and real browser/OS sleep/background/BFCache/kill tests, exact SDK unsubscribe/leave custody, actual memory/CPU/HOL7.47/51; optional event support not assumed. No source/dependency/provider activation or Blind changes. Close Failure & Recovery design; next7.45 Network Security & Privacy.

## 4. Browser observation policy

| Observation | Host | Guest |
| --- | --- | --- |
| Visible blur / lock lost | Fence input; runner if independently safe | Fence input |
| Hidden | Shared interruption at safe boundary | Fence input; bounded eligible service if available |
| Freeze / observed suspension | Stop, invalidate continuity | Local interruption, authority unknown |
| Visible again after brief hidden | Explicit shared recovery | Local readiness if no shared interruption |
| Resume after suspension | Explicit shared recovery or end | Reconcile actual route, authorized recovery or end |
| pagehide persisted true | End shared run locally, initiate cleanup | Local leave, initiate cleanup |
| pagehide persisted false | Same terminal fence | Same terminal fence |
| pageshow persisted true | Shell only; no old Run activation | Shell only |
| New document / discard | Fresh app; no recovery | Fresh app; no recovery |
| Unobserved process loss | Remote detects actual failure | Remote detects actual failure |

No guarantee any final browser callback is delivered. Input safety and actual observed authority stop remain independent. Local short Guest visibility return does not bypass stale state or lease revocation.

## 5. Candidate platform observation contract (not final API)

```ts
interface iPlatformLifecycleObservation {
  readonly visibility: "visible" | "hidden" | "unknown";
  readonly focus: "focused" | "blurred" | "unknown";
  readonly suspensionEvidence: "observed" | "notObserved" | "unknown";
}
type tCleanupEvidence =
  "released" | "cleanupPending" | "cleanupFailed";
```

One neutral Core observation port, optional event capability separate. NotObserved does not prove no suspension occurred. Pagehide/pageshow evidence carries actual persisted flag when observed; not a durable lifecycle or route claim. Input owns pointer lock state. Match interprets current observation and current owner generation; no Game API additions. Exact types7.49.

## 6. Wake and cleanup flows

```mermaid
flowchart TD
 A[Browser wake or visibility return] --> B[Read current observation and owner]
 B --> C[Deadline and continuity validation]
 C --> D[Reconcile actual route and outstanding custody]
 D --> E{Terminal or expired?}
 E -->|Yes| F[Close or remain quarantined]
 E -->|No| G{Actual shared interruption?}
 G -->|Yes| H[7.42 authorized recovery barrier]
 G -->|No| I[Eligible local read and input readiness]
 H --> J[Fresh authorized activation and input]
 I --> J
```

```mermaid
flowchart TD
 A[Leave or terminal owner] --> B[Fence and invalidate generations]
 B --> C[Preserve actual result]
 C --> D[Cancel producers and detach consumers]
 D --> E[Eligible bounded terminal notification]
 E --> F[Dispose Run-owned resources]
 F --> G[Release Session route leases and group once]
 G --> H{Actual release evidence?}
 H -->|Yes| I[Released]
 H -->|No| J[Logical closed, quarantine actual custody]
```

Actual dependency order governs independent disposal; no awaiting network notification before local safety fence. Terminal pagehide starts cleanup best effort, no guarantee asynchronous phases execute. App disposal separate from session end.

## 7. Candidate budgets and lifetime

| Limit | Candidate / policy |
| --- | --- |
| Shared max completed steps per pump | 4 |
| Shared elapsed/debt interruption | >100ms |
| Advisory wall/mono discrepancy | >1000ms or negative wall delta |
| Input Lease | 250ms independent |
| Terminal notification drain | <=2s local |
| Close wait | 2s local |
| Unresolved retired groups | 1 maximum |
| Actual unresolved SDK send | 1 per endpoint |
| Outbound aggregate | 256KiB / 256 entries |
| Ingress aggregate | 128KiB / 128 entries |
| Separate transfer source/reassembly | 4MiB each |
| Candidate lifecycle soak | 100 cycles |

No new queue budgets. Actual native/JS memory, listener release, browser event scheduling and freeze behavior need tests. Monotonic deadline continuity unknown means conservative fence/retire, never wall-time conversion or extension. Logical close does not prove release.

## 8. Static verification matrix

| Fixture | Expected policy |
| --- | --- |
| Visible blur only, safe runner | Local input fence |
| Host hidden | Stop shared runner |
| Guest hidden briefly | Local fence; no global pause assertion |
| Freeze with missing resume event | Wake observation and continuity check |
| Pagehide persisted true | End local multiplayer, no old Run restoration |
| Pagehide persisted false | Same terminal fence |
| BFCache pageshow | Shell reconciliation only |
| New document/discard | No old credential recovery |
| Delta100ms vs101ms | Within candidate time bound / interrupt |
| Clock discontinuity unknown | Fence, no deadline extension |
| Stale input callback after wake | Reject |
| Room returned before ready, cancel | Register and close exactly once |
| Late ready after cancel | Cleanup only |
| Accepted send settles after timeout | Original custody settled, no replay |
| Repeated close | One actual close operation |
| 2s close wait expires | Logical closed, cleanup pending |
| New remote while retired group unresolved | Deny |
| Independent safe Solo | Existing behavior |
| Prior committed mode result then pagehide | Preserve actual evidence if owned |
| Repeated session cycles | Actual owner counts baseline after verified release |

## 9. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-BROWR01 | Game imports browser lifecycle or network state | Critical | Neutral Core observations and Match policy | 7.48 |
| NET-BROWR02 | Hidden Host continues shared simulation | Critical | Foreground-only stop gate | 7.51 |
| NET-BROWR03 | Blur or menu automatically globally pauses | Critical | Independent actual safety/readiness gate | 7.51 |
| NET-BROWR04 | Guest local suspension asserted as authority pause | Critical | Independent observed status | 7.50 |
| NET-BROWR05 | Held keys replay after visibility return | Critical | Clear state, fresh press and lease | 7.51 |
| NET-BROWR06 | Neutralization send treated as actual release | Critical | 7.29 coherent safety proof | 7.51 |
| NET-BROWR07 | Freeze event assumed always available | Critical | Optional observation and wake checks | 7.51 |
| NET-BROWR08 | Pagehide persisted resumes retired Run | Critical | Terminal fence and shell-only restore | 7.51 |
| NET-BROWR09 | Reload restores secret or Full Game from storage | Critical | Memory-only recovery scope | 7.45 |
| NET-BROWR10 | Unload delivery required for remote safety | Critical | Independent lease/liveness gates | 7.51 |
| NET-BROWR11 | Wall clock advances Game or extends deadline | Critical | Monotonic owner and conservative expiry | 7.51 |
| NET-BROWR12 | Suspension catch-up executes unsafe ticks | Critical | 100ms gate and explicit recovery | 7.51 |
| NET-BROWR13 | Queued stale input processed before wake checks | Critical | Deadline and generation first | 7.51 |
| NET-BROWR14 | Late callback mutates new owner | Critical | Generation recheck and fence | 7.51 |
| NET-BROWR15 | Late Room acquisition lost before ready | Critical | Register ownership synchronously | 7.51 |
| NET-BROWR16 | Timeout frees unresolved send custody | Critical | Retain charge until actual release | 7.46 |
| NET-BROWR17 | Abort assumed to undo committed effect | Critical | Separate cancellation and actual evidence | 7.51 |
| NET-BROWR18 | Double disposal of shared resource | Critical | Single owner and idempotent cleanup | 7.51 |
| NET-BROWR19 | Provider removed before dependent cleanup | Critical | Dependency-aware order | 7.48 |
| NET-BROWR20 | Private SDK PC mutation during cleanup | Critical | Public Room.leave only | 7.51 |
| NET-BROWR21 | Logical close treated as actual release | Critical | Separate cleanup evidence/quarantine | 7.51 |
| NET-BROWR22 | New remote group acquired while retired unresolved | Critical | One retired group gate | 7.46 |
| NET-BROWR23 | Late cleanup republishes retired endpoint | Critical | Original custody only | 7.51 |
| NET-BROWR24 | Terminal result lost due unload/cleanup failure | Critical | Preserve actual independent result | 7.51 |
| NET-BROWR25 | Faulted Game read during cleanup as coherent | Critical | Safe status and independent facts only | 7.51 |
| NET-BROWR26 | Secret or raw browser/network identity logged | Critical | Bounded redacted diagnostics | 7.45 |
| NET-BROWR27 | Optional lifecycle listener breaks browser compatibility | High | Cross-browser capability tests | 7.51 |
| NET-BROWR28 | Monotonic/wall discrepancy false interruption | High | Advisory only; measure | 7.47 |
| NET-BROWR29 | Frozen retained group consumes resources or blocks BFCache | High | Bounded owner and actual browser qualification | 7.47 |
| NET-BROWR30 | Listener/timer leaks across repeated sessions | High | Owner ledger and soak test | 7.51 |
| NET-BROWR31 | Actual heap/native allocation differs from logical count | High | Measure trend and custody | 7.47 |
| NET-BROWR32 | Cleanup pending UX implies recovery already running | High | Explicit state and exit | 7.50 |

All risks open. Actual browser lifecycle support, sleep clock behavior, SDK cleanup/native memory, safe input neutralization and end-to-end delivery require qualification. No source/dependency/provider activation or Blind changes. Failure & Recovery design complete. Next: 7.45 — Network Security & Privacy.
