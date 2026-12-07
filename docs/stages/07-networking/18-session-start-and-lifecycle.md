# Rivet Paradox — Session Start & Lifecycle

## 7.18 — Session Start & Lifecycle

**Date:** 2026-12-07.  
**Status:** start transaction and activation design selected; exact protocol and practical gates open.  
**Baseline:** djakuzi/build-and-break main 2c531cdf6f17dff316dbdec166eac3fe66d08802.  
**Plan:** [Networking plan](00-networking-plan.md); [Execution](05-network-execution-architecture.md); [Lifecycle](11-connection-lifecycle.md); [Delivery](12-transport-delivery-and-backpressure.md); [Identity](13-network-identity.md); [Invitation](14-room-and-invitation-architecture.md); [Admission](15-admission-and-handshake.md); [Compatibility](16-compatibility-architecture.md); [Lobby](17-lobby-architecture.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Reviewed RP 7.5/15/16/17 and plan, [Game API](../06-architecture/10-game-core-and-public-api.md), [Participant State](../06-architecture/27-participant-state-and-external-projections.md), [Match and Session](../06-architecture/33-match-and-session-architecture.md). Preserve createGame and createGameFromParticipantState candidate APIs, no automatic step, independent Limited scope, required resource readiness and owner cleanup. Prior 7.12 transfer budgets and 7.11 lifecycle remain constraints. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) confirms target Host Full Game and separate client Match, scoped state and external lifecycle; no actual startup implementation or precise transferable RP barrier. Adopt local creator authority, not dedicated Online server or persistent lobby. No external service research needed for project-specific lifecycle. No runtime, browser, Game, transport or performance test; no actual provider approved.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-START01 | Start ownership | One serialized Session start transaction |
| NET-START02 | Frozen agreement | Immutable consent and authority descriptor |
| NET-START03 | Preparation preflight | Cheap validation before expensive resources |
| NET-START04 | Full Game creation | One Full Game ready at tick0 |
| NET-START05 | Local transport composition | Common player path during preparation |
| NET-START06 | Initial state | Two independent scoped coherent tick0 projections |
| NET-START07 | Initial transfer scheduling | Bounded sequential source staging, no oversized start |
| NET-START08 | Limited Game initialization | Independent read/apply instance per participant |
| NET-START09 | Resource readiness | Separate required readiness from optional degradation |
| NET-START10 | Prepared evidence | Exact initial state and agreement acknowledged by both players |
| NET-START11 | Irreversible decision | StartCommitted is one host lifecycle commit, not P11 |
| NET-START12 | Observation barrier | First step requires both StartObserved |
| NET-START13 | Activation boundary | One authoritative RunActivated, then fixed-step scheduling |
| NET-START14 | Input and publication | No gameplay before active gate, tick0 remains coherent |
| NET-START15 | Timing and limits | Bounded startup separate from lobby and admission |
| NET-START16 | Precommit cancellation | Return only after proven bilateral abort and cleanup |
| NET-START17 | Postcommit failure | No return to lobby after irreversible commit |
| NET-START18 | Ownership and teardown | Explicit acquired-resource ledger and single lease handoff |
| NET-START19 | Session lifecycle | Separate session/run/player/Game state and exit |
| NET-START20 | Protocol contract and verification | Bounded start messages and traceable invariants |

## 3. Decisions

### 7.18.1. Start ownership (NET-START01)

**Принято:** Choose explicit creator Start request against current 7.17 eligibility over auto-start or independent clients. Host Session freezes current roster, config revision/digest, readiness epoch, compatible agreement and live bindings in one owner transition. Allocate fresh StartTxnId, RunId, AuthorityId under NET-ID06; no reuse on cancelled preparation. One unpublished candidate per app and one current run, duplicate exact request returns current stage/receipt, conflict rejected. No Game creation by UI or network callback.

Основания: NET-LOB14/15; NET-ID09/10; NET-EXEC08/16.

### 7.18.2. Frozen agreement (NET-START02)

**Принято:** StartPrepare carries bounded public frozen context, exact seat/semantic participant mapping once resolved, authority designation, release agreement and public config reference/digest, initial tick0 expectation. Guest independently verifies against current admitted creator and own current consent, resolves definitions and own participant. No full hidden seed/config digest, native checkpoint or private facts. Creator role does not set domain privilege. No edit after lock; no untrusted peer-selected authority or participant.

Основания: NET-COMP17/18; NET-ID08/10; NET-LOB15; NET-AUTH04.

### 7.18.3. Preparation preflight (NET-START03)

**Принято:** Validate Game semantic roster/config using approved pure contract, actual endpoint capability, approved release/profile and bounded resource availability; guest verifies StartPrepare and responds StartPrepareAccepted or bounded reject. Host may stage expensive resources only after cheap checks; independent safe local tasks may overlap under ledger, no requirement to allocate physics before compatibility. Start agreement not proof resources ready. No new backend, mode values or implementation.

Основания: 6.10/23/33; NET-COMP16/18; NET-EXEC16.

### 7.18.4. Full Game creation (NET-START04)

**Принято:** Host Runtime candidate exclusively owns createGame(validated semantic config), no SDK/role IDs in config, fixed semantic roster from Game contract; exact mapping verified against actual result before publishing scoped state. Factory ready does not mean running. No step, gameplay submit, warm-up hidden ticks, autonomous simulation or native checkpoint transfer. Game initial scenario must coherent tick0 with neutral initial held inputs per semantic contract; if cannot validate fail start. Authority runner allocated inactive, no elapsed preparation debt.

Основания: 6.10/23/33; NET-EXEC03/09/12/16; NET-AUTH02.

### 7.18.5. Local transport composition (NET-START05)

**Принято:** Host candidate acquires bounded Local Transport pair under explicit ownership; bind actual local capability and new run route, not fake SDK peer. Host player and Guest player both use common encoded protocol for start/state/run controls after pair acquired. Pre-run creator Session intent port 7.17 remains preparation-only; no direct UI->Full Game mutation. Remote group lease retained by Session, borrowed exclusively by candidate for run-scoped routing until ownership handoff; avoid two drain owners or double close. Local pair no RTC/socket.

Основания: NET-EXEC05/08/11; NET-LOB05; NET-TR17; NET-ID12.

### 7.18.6. Initial state (NET-START06)

**Принято:** Host captures Game-authorized ParticipantState for each bound participant at same coherent tick0, independent per-recipient DTO and state identity. No full checkpoint, native bodies, allocator, continuation revision or private opponent facts. Encode and transmit through same Local/Remote transport and bounded transfer policies; may use single unit if fits, otherwise manifest/chunks. No direct in-process Game object shortcut. Require complete authorized state, no partial apply. Exact state/manifest schema 7.24/31/36.

Основания: 6.27; NET-AUTH16; NET-EXEC13/16; NET-DEL10/11/12.

### 7.18.7. Initial transfer scheduling (NET-START07)

**Принято:** Host shares 4MiB outbound staging candidate and 256KiB pending across both player paths. Produce one immutable scoped source at a time (local first candidate, remote next; safe parallel only within actual caps). Release source once transfer completion evidence permits; do not retain both unbounded projections. Preflight size, chunk overhead and remaining deadline; 4MiB at32KiB/s alone takes128s, cannot fit 120s transfer candidate; reject infeasible initial state explicitly, do not omit required facts. Local not wire-rate limited but CPU/copy bounded. 7.24/47 refine actual transfer budgets and scheduling.

Основания: NET-DEL06/10/12/13/14; NET-EXEC22; NET-REQ22.

### 7.18.8. Limited Game initialization (NET-START08)

**Принято:** Each Player Match validates full authorized initial DTO against own participant, current run/generation, compatible definitions/config, tick0 and transfer identity; createGameFromParticipantState using existing API. No normal spawn/debit/events or native world guessed, no baseline submit/step or full solver. Candidate view remains unpublished for gameplay until activation, can display safe loading state; no hidden scope. Factory failure releases local resources and reports bounded preparation failure. No third Game or authority copy.

Основания: 6.10/27; NET-EXEC02/09/10/15; NET-AUTH08.

### 7.18.9. Resource readiness (NET-START09)

**Принято:** Prepare required viewport/Presentation, scoped initial reads, subscriptions/input mapping and inactive frame/runner bindings; actual local readiness only when all required operations succeeded, no direct Game exposure. Optional audio/storage failure explicitly degraded if safe, not mandatory block; missing required rendering/control/resource capability blocks start. Host Runtime headless independently but baseline start requires both player views ready. No gameplay input capture/submission before activation, stale held keys neutral/fresh press required. No cross-device asset hash of local preferences.

Основания: 6.33; NET-EXEC03/15/16; NET-COMP11/18.

### 7.18.10. Prepared evidence (NET-START10)

**Принято:** Each Player Match sends StartPrepared only after actual compatible Limited Game, complete tick0 scoped apply/factory, required local resources and inactive bindings ready. Bind txn/run/authority/current generation, frozen agreement and own initialStateRef/digest or manifest receipt (public scoped data only), tick0, required readiness result. Host checks actual local route and remote route; no receipt/SDK success counts as prepared. Prepared does not authorize step/input. If readiness invalidated before commit, report cancel/failure and fence context; host rechecks current evidence before commit. No claim to verify honest remote resources.

Основания: NET-EXEC16; NET-COMP18; NET-DEL02; NET-TRUST21.

### 7.18.11. Irreversible decision (NET-START11)

**Принято:** After both exact StartPrepared, current owner, unchanged frozen context, compatible eligible routes and no accepted cancel/fault, host commits start decision once with immutable receipt. No await/callback inside mutation. At this boundary precommit rollback to lobby no longer permitted, but runner remains inactive. Send StartCommitted to both player routes; player validates exact prepared candidate and arms current run (still no gameplay). Duplicate receipt no new instance. Decision is Session/Run lifecycle fact, not Game tick, distributed atomicity or semantic result.

Основания: NET-LOB14/15; NET-PR15; NET-EXEC16; NET-ADM09 analogue.

### 7.18.12. Observation barrier (NET-START12)

**Принято:** Each player returns StartObserved only after validated matching StartCommitted and still-ready candidate; Host records exact observations once. Before both observed, no runner activation, no gameplay intent admission, no automatic progression. Recheck owner/context, paths, local readiness and no terminal fault at barrier. A lost commit/observation recovered via same-txn status/replay only, no second run. After commitment but before barrier failure/timeout closes session and disposes candidates; no rollback to lobby, no winner. Independent host/guest knowledge, no promise simultaneous wall-clock start.

Основания: NET-EXEC16; NET-DEL02/04; NET-LIFE09; NET-AUTH20.

### 7.18.13. Activation boundary (NET-START13)

**Принято:** After both observed, host atomically transfers candidate run ownership, marks run active, initializes runner monotonic origin/debt=0 and enables authority admission for eligible current player routes. Enqueue mandatory RunActivated control before any later state/result for each route; do not start runner until both activation units locally accepted into bounded Core path or explicit failure (not remote delivery). If only one accepted and other fails, close/interrupt committed run, no first step until gate satisfied; do not retract accepted bytes. Player enables gameplay and publishes active view only after validated RunActivated with current context, local candidate ready, no terminal state. Host runner first step when full dt due after actual scheduling origin set at gate completion; no wait for further ACK-of-ACK, no global wall-clock synchronization. Before activation host rejects gameplay even from armed clients; if activation unit is accepted on one path early, client may send, authority gates until both accepted and returns explicit notActive if premature. Exact activation/initial tick receipt ordering 7.19–24.

Основания: NET-EXEC12/16; NET-DEL04/06; NET-AUTH17; 6.33.

### 7.18.14. Input and publication (NET-START14)

**Принято:** Bind player input fresh context; suppress old lobby/menu/key events, require fresh press after activation, no auto replay held commands. Only active authority runner steps Game P0–P11, one dt consumed per confirmed commit, host never waits for guest input lockstep. First post-activation committed state/result ordered causally after RunActivated per recipient; full/delta policy later. If activation or delivery fails after actual first P11, preserve actual committed facts and use interruption policy, not rollback or fabricated winner. Limited instances read/apply only; guest never steps authority.

Основания: NET-EXEC11/12/13/15; NET-AUTH10/17/20; NET-DEL04.

### 7.18.15. Timing and limits (NET-START15)

**Принято:** Candidate host total start 180s from lock, guest local from accepted StartPrepare; preflight/prepare <=30s, initial sync/resource readiness <=120s, commit/observation/activation <=15s, each clipped by remaining total; remaining15s scheduling margin not extension, stages may overlap but never reset total. Per transfer absolute <=120s candidate from 7.12. Same-txn control retry <=2 at1s/2s within phase/deadline; no bulk blind replay, exact transfer recovery later. Startup cap is not target UX latency, actual state size/rate/CPU may require explicit revision 7.47. No remote timestamp comparison, no preparation-time debt or callback timer guarantee.

Основания: NET-LIFE08/09; NET-DEL14; NET-ADM13; NET-LOB17.

### 7.18.16. Precommit cancellation (NET-START16)

**Принято:** Before StartCommitted accepted owner cancel, Unready mapped to cancel or preparation failure fences candidate and stops tasks; send StartAborted exact txn, require both prepared/participating routes observe abort and confirm candidate resources released (local actual evidence, remote reported evidence) within bounded candidate5s, current same session/bindings/compatibility still valid, no unresolved resource quarantine. Then return to open with fresh readinessEpoch and both false, new start uses new IDs. If no candidate ever sent to route, prove no publication instead of waiting impossible ACK. Guest cancel request does not guarantee abort; host serialized decision wins, if already committed use leave/close. If route lost, abort evidence unknown, release pending or integrity uncertain, close session instead of returning. No implicit retry.

Основания: NET-LOB15/16; NET-LIFE10/19; NET-INV15; NET-EXEC20.

### 7.18.17. Postcommit failure (NET-START17)

**Принято:** If StartCommitted but activation gate incomplete, fail/close session, no step and no semantic result unless actual Game already committed result by later boundary. If RunActivated gate completed, failures handled as actual active run interruption/ending per 7.41–44, preserve committed P11 facts. Before first tick but active gate complete still active run context, not precommit cancellation. No host migration, no automatic rematch or old invite reopen. Guest local cancel may race commit, report actual observed/unknown, best-effort close and no claim host aborted. Exact outcome/status retained bounded until owner closes.

Основания: NET-AUTH20; NET-ADM12; NET-LOB16; NET-INV15; NET-EXEC18.

### 7.18.18. Ownership and teardown (NET-START18)

**Принято:** Session owns remote group/current membership and start txn; candidate run owns Full Game/runner, Local pair, Player Match resources, transfer sources and subscriptions; guest owns own candidate. On activation transfer candidate into one current Run atomically; Session retains group ownership, Run borrows exclusive endpoint routing/drain leases, no dual consumer. On cancel/exit stop admission/input/runner, invalidate context, cancel transfers/async tasks, detach subscriptions/presentation/viewport, dispose Limited and Full under actual dependency order, release Local pair and borrowed leases, close group once if session ending. Late factory result disposed by acquiring owner; timeout does not imply release, quarantine per 7.11. App-owned resources survive. No hidden final tick or unbounded remote ACK.

Основания: NET-EXEC08/20; NET-LIFE18/19; 6.33.

### 7.18.19. Session lifecycle (NET-START19)

**Принято:** Session preparing/lobby/starting/active/interrupted/closing/closed or failed; run candidate/prepared/committed/active/interrupted/ending/ended, player local loading/armed/active/stale/disposed, Game own ready/paused/faulted/disposed and mode phases. No UI navigation changes authoritative state, no automatic global pause on local menu, no result from transport failure. Shared run end closes temporary session baseline, safe nonsecret settings draft may remain; Solo direct Game start and shutdown independent. Recovery policies 7.41–44 and exact state machine refinement later.

Основания: 6.10/23/33; NET-INV15; NET-LOB02/20; NET-AUTH20.

### 7.18.20. Protocol contract and verification (NET-START20)

**Принято:** StartPrepare/Accepted/Prepared/Committed/Observed/RunActivated, status, cancel/failure/abort/abortObserved and initial transfer units candidate registry, exact schemas 7.19–24/49. P0 mandatory lifecycle/receipt, P4 bulk, P3 scoped complete state as applicable; causal gate before priority. All messages current transaction/context/actual origin, no preadmission start, no raw secret or full checkpoint. Test duplicates, stale callbacks, initial scope/cap, cancellation vs commit, partial activation, first-tick guard, failure after P11, lease transfer and Solo no network. No runtime or physical test; provider/resource/HOL/UX timing gates open. Complete Session & Lobby design only, next 7.19 Protocol Architecture.

Основания: NET-DEL03/04/23; NET-REQ24; NET-ADM23; NET-COMP23.

## 4. Start context and ownership

Conceptual contracts, not actual TypeScript or final wire schema:
```ts
interface iFrozenStartContext {
  readonly sessionId: tSessionId;
  readonly startTxnId: tStartTxnId;
  readonly runId: tRunId;
  readonly authorityId: tAuthorityId;
  readonly consent: iLobbyConsentContext;
  readonly agreementRef: tCompatibilityAgreementRef;
  readonly initialTick: 0;
}
interface iPlayerPreparedEvidence {
  readonly startTxnId: tStartTxnId;
  readonly runId: tRunId;
  readonly connectionGeneration: number;
  readonly initialStateRef: tInitialStateRef;
  readonly initialTick: 0;
  // exact scoped state integrity and readiness contract defined later
}
```
Seat/participant mapping, current actual endpoint and private authority owner facts bound in Match, not selected by packet sender. StartTxnId independent 128-bit random canonical ID candidate, new each preparation. No run context in Game config. Public consent tuple includes config/roster revision, readiness epoch and public digest. Actual Game mapping verified after factory, before initial projection; StartPrepare may carry proposed semantic roster only if already validated, final mapping confirmed with initial state context. No hidden private configuration digest. Exact proposal/mapping schema 7.19–24/31/49.

```mermaid
flowchart TD
 S[Host Session: roster and remote group owner] --> R[Unpublished candidate Run]
 R --> H[Host Runtime: Full Game tick0 and inactive runner]
 R --> L[Local Transport pair]
 R --> P[Host Player Match: Limited Game]
 S --> E[Exclusive remote route lease]
 H -->|scoped tick0 data| L
 L --> P
 H -->|scoped tick0 data| E
 E --> G[Guest candidate Player Match: Limited Game]
```
Ownership and data flow, not import graph. One current drain consumer per endpoint. Guest owns own resources; no shared native object. Session retains group ownership, borrows exclusive run routing after freeze and transfers candidate to active Run at gate. No new root package or prohibited import. Candidate match/session/ startup and match/authority/, match/player/, match/protocol/, match/sync/ responsibilities; exact tree 7.50.

## 5. Startup sequence and activation gate

```mermaid
sequenceDiagram
 participant H as Host Session / Runtime
 participant L as Host Player Match
 participant G as Guest Player Match
 H->>H: freeze consent and allocate fresh start/run IDs
 H->>G: StartPrepare
 G->>H: StartPrepareAccepted
 H->>H: validate and create Full Game tick0, acquire local pair
 H->>L: StartPrepare on local route
 L->>H: StartPrepareAccepted
 H->>L: authorized initial scoped state
 L->>L: create Limited Game and required resources
 L->>H: StartPrepared
 H->>G: authorized initial scoped state
 G->>G: create Limited Game and required resources
 G->>H: StartPrepared
 H->>H: irreversible lifecycle decision
 H->>L: StartCommitted
 H->>G: StartCommitted
 L->>H: StartObserved
 G->>H: StartObserved
 H->>H: recheck gate, stage RunActivated on both routes
 H->>L: RunActivated
 H->>G: RunActivated
 Note over H: after both local offers accepted, activate authoritative runner with zero debt
 Note over L,G: each active view only after valid RunActivated
 H->>H: first step when fixed dt due
 H->>L: later authorized P11 state/result
 H->>G: later authorized P11 state/result
```
Illustrative order; required resource work can overlap boundedly, guest and host prepared observations may arrive in either order. Local start control uses encoded local route after pair creation. Local Session port only pre-run creator intents. Before initial transfer, verify actual seat mapping and eligible context. Initial state transfer may be single bounded unit or admitted manifest/chunks, complete atomic validation required. Separate scope references per recipient; both initial ticks 0 but bytes/hashes need not equal. Do not compare host and guest scoped state hashes as proof identical world. Local first candidate source staging, no two full-size sources beyond shared cap.

Clarify activation atomicity: stage current run ownership and activation units after both observations, block stepping and gameplay admission until both offers accepted by Core under current context. Only then mark authoritative run active and set runner origin/debt=0. If one activation offer accepted and other cannot complete, a player may observe activation before host gate; authority rejects premature commands as notActive, closes or reports interruption with truthful evidence, no first tick. No promise distributed simultaneous activation. No further activation ACK required for first step; accepted transport offer is not remote receipt. RunActivated must causally precede all later state/results for that route. Guest local activation means receipt and ready view, not proof host tick committed. 7.19–24 defines sequence, bounded offer and status semantics; test all partial acceptance races.

| Barrier | Host requirement | Player requirement |
| --- | --- | --- |
| Frozen consent | exact current two Ready and bindings | matching accepted lobby context |
| Prepare | validated semantic config/roster, eligible route | local compatibility/preflight |
| Initial state | coherent Full Game tick0, per-recipient scope | complete validated own DTO and Limited Game |
| Prepared | both exact evidence, no fault/cancel | required resources, inactive input/runner |
| Committed | one immutable lifecycle decision | validate exact prepared candidate |
| Observed | both exact observations | armed, not gameplay active |
| Activated | both mandatory offers accepted, current gate | valid RunActivated, actual ready view |
| First tick | full fixed dt due after origin, authority only | no local baseline step |

No step or gameplay submit before authoritative gate. Full ready is not autonomous running. Limited Game no baseline solver/step/submit, no native checkpoint. Optional audio/storage degrade if safe, required viewport/input/presentation gates explicit. Fresh input context, no stale menu key replay. Game mode preparation/ready distinct from Lobby Ready and run start.

## 6. Candidate protocol inventory

| Message | Direction | Policy |
| --- | --- | --- |
| StartPrepare | authority/Session→player | P0 frozen context and compatible public proposal |
| StartPrepareAccepted | player→authority | P0 exact preflight evidence |
| InitialState / transfer manifest and chunks | authority→player | P3/P4 as applicable, bounded complete scoped DTO |
| StartPrepared | player→authority | P0 exact local readiness and initialStateRef |
| StartCommitted | authority→player | P0 immutable lifecycle receipt |
| StartObserved | player→authority | P0 exact commit observation |
| RunActivated | authority→player | P0 current activation context |
| StartStatusRequest / StartStatus | player→authority / response | P0 existing exact txn only |
| StartCancelRequest / StartFailed | player→authority | P0 safe current reason/context |
| StartAborted / StartAbortObserved | authority→player / reply | P0 precommit terminal abort and release evidence |
| SessionClosing | authority→player | P0 best effort closure, not result |

Candidate names/directions only, final registry 7.19–24/49. Actual local and remote endpoint identity drives authority checks. No unadmitted start messages, no ordinary lobby mutations while locked. Exact duplicates replay same stage receipt/no-op, conflicting payload fault, no new run. Start status may report unknown; no new transaction to retry uncertain start. Bounded ledger of one active txn and current terminal receipt; retention/replay fence 7.23. Same txn retry candidate <=2 at1s/2s inside deadline. Bulk transfer recovery separate, no re-send whole data without policy.

## 7. State machine, cancellation and ownership

```mermaid
stateDiagram-v2
 [*] --> locked
 locked --> preparing
 locked --> aborting
 preparing --> prepared
 preparing --> aborting
 prepared --> committed
 prepared --> aborting
 committed --> activating
 committed --> closing
 activating --> active
 activating --> closing
 active --> interrupted
 active --> closing
 interrupted --> active
 interrupted --> closing
 aborting --> returned
 aborting --> closing
 closing --> closed
 returned --> [*]
 closed --> [*]
```
Static graph check: 11 reachable states, 17 permitted edges. Committed cannot return to aborting/open; active interruption/resume conditional on 7.42. Returned is terminal for this start transaction, not a closed Session. Start lifecycle separate from actual Game state, player loading/armed/active/stale and Core state. No automatic rematch. One current run and one published player view.

| Event | Before StartCommitted | After StartCommitted, before gate | After active gate |
| --- | --- | --- | --- |
| creator cancel / guest Unready | abort candidate | close, no lobby rollback | leave/end under run policy |
| preparation fault | abort if safe return eligible | close | interruption/failure policy |
| endpoint loss | close if bilateral abort cannot be proven | close, no first tick | 7.41–44 |
| late factory/hash/transfer | dispose/ignore stale | reject stale, cleanup | current context only |
| duplicate Start | existing transaction status | existing receipt | current run, no second Game |

Precommit safe return requires exact abort observed and candidate release confirmation for both participating routes, or proof no candidate sent, current compatible bindings and no unresolved cleanup. Candidate 5s abort observation wait, separate from actual cleanup proof; if unavailable close session, do not reopen consumed invite. No promise remote reported release proves honest physical cleanup. New lobby readiness epoch, both Ready false; new start new IDs. If local cancel races commitment, host serialization decides; guest uncertainty truthful and no second start. After commitment failure closes temporary session; no invented result. After actual P11 preserve committed facts. No hidden final tick.

Teardown owner ledger: stop admission and runner/input, invalidate generations, cancel transfers and actual tasks, detach callbacks/subscriptions and presentation, dispose Limited and Full in dependency-safe order, close Local pair, release run route lease and close group once if Session ending. Exact cleanup order depends on acquisition; outstanding tasks accounted until actual release, quarantine 7.11. App Input/Audio/Storage resources remain. No unbounded remote ACK, no guarantee unload completes. Safe return only if same valid group retained and candidate resources released. Solo direct Full Game start/step/read/exit without lobby/transport/codec.

## 8. Candidate deadlines and feasibility

| Policy | Candidate |
| --- | --- |
| Host absolute startup | 180s from StartLocked |
| Guest absolute startup | 180s local from accepted StartPrepare |
| Cheap preflight and preparation | <=30s |
| Initial sync and required readiness | <=120s |
| Commit, observation and activation | <=15s |
| Scheduling margin within total | 15s |
| Precommit abort observation | <=5s, clipped by remaining owner deadline |
| Control retry | <=2 per stage, at1s/2s |
| Initial transfer | <=120s, 7.12 candidate |
| Outbound source / reassembly | separate aggregate 4MiB caps |
| Shared pending outbound | 256KiB incl local/remote |

All planning candidates, not SLA or expected duration. Absolute monotonic deadlines with stage cap clipped to remaining total; margin not an automatic extension. Guest and host independent clocks, no raw timestamp equality. Actual resource work may overlap, no reset on progress. At32KiB/s 4MiB takes128s excluding overhead; maximum theoretical payload within120s is 3840KiB before per-chunk envelope, other traffic and loss. Actual transfer admission requires feasible bounded encoded size and service estimate, no guaranteed throughput; reject/explicit review rather than omit required scope. 7.24/47 reconcile final startup size/time and bandwidth; 180s may be poor UX and is not accepted measured target. Source staging shared, local not wire bytes. No catch-up tick debt during startup. First full dt due after gate completion; 7.25 actual clock/scheduling contract. Hidden tab and resume policy 7.44.

## 9. Verification

| Scenario | Required later oracle |
| --- | --- |
| duplicate Start or stale Ready | one frozen context and one Full Game factory |
| incompatible public config / wrong creator | no Game publication |
| Full Game factory ready | tick0, zero step/admission |
| two scoped initial states | correct own scope, no hidden checkpoint |
| initial transfer too large/corrupt/incomplete | no Limited factory or partial apply |
| required resource failure | no prepared evidence or activation |
| optional audio failure | explicit permitted degradation |
| both prepared, cancel before commit | one abort decision, safe return only after release |
| commit receipt lost | exact replay, no new Game |
| one observation absent | runner remains stopped |
| one activation offer accepted, other fails | no first tick, explicit committed failure |
| early gameplay intent | rejected before gate |
| both activation offers accepted | current active run and zero debt |
| state/result causal order | no state before RunActivated |
| late stale input / callback | no mutation, cleanup late handle |
| fault after P11 | actual committed facts retained, no fake result |
| close/return with pending cleanup | quarantine, no new candidate |
| guest/host loss | no migration or implicit Solo |
| Solo | no local pair, codec, SDK or Session network acquisition |

No tests executed; static graph check only. 7.51 testing architecture, 7.47 feasibility, stages11/13 actual runtime evidence.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-STARTR01 | Duplicate Start creates multiple Full Games | Critical | 7.23/51 (11/13 practical where applicable) | one transaction and factory spy |
| NET-STARTR02 | Stale consent or mismatched authority accepted | Critical | 7.19/45/51 (11/13 practical where applicable) | frozen tuple and observed origin |
| NET-STARTR03 | Game receives network IDs or hidden config disclosed | Critical | 7.48/45 (11/13 practical where applicable) | DTO/dependency audit |
| NET-STARTR04 | Expensive resources acquired before cheap rejection | High | 7.47/51 (11/13 practical where applicable) | bounded preparation trace |
| NET-STARTR05 | Game ready mistaken for running or hidden warm-up tick | Critical | 7.25/51 (11/13 practical where applicable) | tick0 and step spy |
| NET-STARTR06 | Local host bypasses common player protocol | Critical | 7.48/51 (11/13 practical where applicable) | Local/Remote equivalent semantics |
| NET-STARTR07 | Two drain owners or double release during handoff | Critical | 7.44/48/51 (11/13 practical where applicable) | exclusive ownership ledger |
| NET-STARTR08 | Initial scoped state leaks hidden entities or checkpoint | Critical | 7.31/45 (11/13 practical where applicable) | recipient scope oracle |
| NET-STARTR09 | Partial initial transfer applied or wrong participant bound | Critical | 7.24/31/36 (11/13 practical where applicable) | complete atomic factory |
| NET-STARTR10 | Source staging exceeds aggregate caps | Critical | 7.24/47 (11/13 practical where applicable) | actual retained memory |
| NET-STARTR11 | Transfer size and deadline infeasible | Critical | 7.24/47 (11/13 practical where applicable) | rate/size/time admission |
| NET-STARTR12 | Limited Game guessed native world or steps before active | Critical | 7.39/48 (11/13 practical where applicable) | capability and runner spies |
| NET-STARTR13 | Optional failure blocks start or mandatory failure ignored | High | 7.48/51 (11/13 practical where applicable) | required/optional resource matrix |
| NET-STARTR14 | Prepared receipt accepted for wrong initial state or stale context | Critical | 7.22/31/51 (11/13 practical where applicable) | exact evidence binding |
| NET-STARTR15 | StartCommitted sent before both prepared | Critical | 7.51 (11/13 practical where applicable) | commit preconditions |
| NET-STARTR16 | Lost commit receipt causes second run or rollback | Critical | 7.23/51 (11/13 practical where applicable) | same-txn replay |
| NET-STARTR17 | Runner steps before both observations and activation gate | Critical | 7.25/51 (11/13 practical where applicable) | first-step trace |
| NET-STARTR18 | Partial activation interpreted as both players active | Critical | 7.41/51 (11/13 practical where applicable) | explicit per-route evidence |
| NET-STARTR19 | State or result overtakes RunActivated | Critical | 7.22/24/51 (11/13 practical where applicable) | causal eligibility |
| NET-STARTR20 | Preparation duration becomes simulation debt | Critical | 7.25/51 (11/13 practical where applicable) | zero origin/debt |
| NET-STARTR21 | Old held input becomes first command | Critical | 7.29/44/51 (11/13 practical where applicable) | fresh press/context |
| NET-STARTR22 | Cancellation races irreversible commit | Critical | 7.23/51 (11/13 practical where applicable) | serialized decision |
| NET-STARTR23 | Lobby reopens with unresolved candidate resources | Critical | 7.44/51 (11/13 practical where applicable) | bilateral abort and quarantine |
| NET-STARTR24 | Postcommit failure fabricates result or migrates host | Critical | 7.41/43 (11/13 practical where applicable) | actual P11 evidence |
| NET-STARTR25 | Startup deadline inappropriate for actual network/UX | High | 7.47/51 (11/13 practical where applicable) | measured startup distribution |
| NET-STARTR26 | Late resource completion publishes after exit | Critical | 7.44/51 (11/13 practical where applicable) | generation guard |
| NET-STARTR27 | Solo initializes multiplayer protocol or Local pair | Critical | 7.48/51 (11/13 practical where applicable) | factory spy |
| NET-STARTR28 | Design graph mistaken for runtime proof | High | 7.51/52 (11/13 practical where applicable) | separate test evidence |

All open; prior risks remain tracked separately. No proof of provider eligibility, actual SDK ordered delivery, native resource bounds, startup latency or physics performance.

## 11. Session & Lobby block closure

| Substep | Document | Design |
| --- | --- | --- |
| 7.13 | [Network Identity](13-network-identity.md) | independent identity and binding |
| 7.14 | [Room & Invitation](14-room-and-invitation-architecture.md) | private self-contained invite |
| 7.15 | [Admission & Handshake](15-admission-and-handshake.md) | atomic seat admission |
| 7.16 | [Compatibility](16-compatibility-architecture.md) | strict release and semantic digests |
| 7.17 | [Lobby](17-lobby-architecture.md) | canonical roster/config/Ready |
| 7.18 | this document | prepared run, scoped initial sync and activation gate |

20 decisions, 28 risk records (24 Critical, 4 High). Delegated decisions: irreversible start decision before observation barrier; first step only after both activation offers accepted; no promise simultaneous activation; precommit return requires bilateral abort/release evidence; after commit no lobby rollback; provisional deadlines and sequential source staging. Design complete subject to saved readback/diff. Practical gates, exact message schemas, transfer and recovery contracts remain open. Next 7.19 — Protocol Architecture, first Network Protocol substep. No source, dependency, prototype, provider activation, deployment, Blind writes or stage8.
