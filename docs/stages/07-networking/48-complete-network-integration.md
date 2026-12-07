# Rivet Paradox — Complete Network Integration

## 7.48 — Complete Network Integration

**Date:** 2026-12-07  
**Status:** integrated design baseline; final registry, tree, testing and review pending.  
**Pinned baseline:** djakuzi/build-and-break main f00e4da466f535ef50525631548858a26d5c16ce.  
**Plan:** [Networking plan](00-networking-plan.md).

## 1. Scope and evidence

Integration of existing decisions; not a new protocol implementation. Reopened pinned [6.3 dependency matrix](../06-architecture/03-module-and-dependency-architecture.md), [6.4 ownership](../06-architecture/04-contracts-and-ownership.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), [6.34 App](../06-architecture/34-application-layers-and-domain.md), [6.37 setup](../06-architecture/37-application-lifecycle-and-setup.md), network 7.2/5/6/14/18/19/25/27/28/30/36/42/43/47. Other family references below are trace links for existing decisions, not claim of a complete reread of all 47 documents in this substep. No new external technology claim. All practical qualification gates open.

## 2. Family integration trace

| Family | Owner | Prior design |
| --- | --- | --- |
| Foundation | Match / Game boundary | [Principles](02-networking-architecture-principles.md), [execution](05-network-execution-architecture.md) |
| Transport | Core | [Transport](06-transport-abstraction.md), [Trystero](08-trystero-integration.md), [lifecycle](11-connection-lifecycle.md) |
| Session | Match Session | [Invite](14-room-and-invitation-architecture.md), [admission](15-admission-and-handshake.md), [startup](18-session-start-and-lifecycle.md) |
| Protocol | Match | [Architecture](19-protocol-architecture.md), [registry](20-message-contracts-and-registry.md), [validation](21-serialization-and-runtime-validation.md), [queues](24-protocol-queues-and-transfer-policies.md) |
| Time and command | Authority / Player | [Time](25-network-time-architecture.md), [routing](27-command-routing-and-admission.md), [scheduling](28-command-scheduling-and-ordering.md), [results](29-command-results-and-input-recovery.md) |
| State | Game projection / Match sync | [State](30-state-synchronization-architecture.md), [Full](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md), [resync](36-state-validation-and-resynchronization.md) |
| Latency | Match / Presentation | [Adaptation](37-latency-and-network-adaptation.md), [interpolation](38-snapshot-interpolation-and-extrapolation.md), [prediction](39-client-prediction-and-reconciliation.md), [fairness](40-lag-compensation-and-host-advantage.md) |
| Failure | Match / Core | [Failure](41-connection-failure-architecture.md), [recovery](42-reconnection-and-session-recovery.md), [interruption](43-match-interruption-and-host-failure.md), [cleanup](44-browser-lifecycle-and-network-cleanup.md) |
| Security / performance | All owning boundaries | [Security](45-network-security-and-privacy.md), [resources](46-network-resource-protection-and-diagnostics.md), [budgets](47-network-performance-and-infrastructure-budgets.md) |

## 3. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-INT01 | Integration baseline | Extend existing architecture, no new root networking module |
| NET-INT02 | Dependency contract | Preserve exact 6.3 directional matrix |
| NET-INT03 | Composition and invite entry | No network effects at startup or navigation |
| NET-INT04 | Role topology | One Full authority and two independent Limited instances |
| NET-INT05 | Owner and capability ports | Explicit narrow interfaces and no global context |
| NET-INT06 | Session and admission flow | Technical group is not admitted Session |
| NET-INT07 | Start barrier | Tick0 preparation and two observed commit gates |
| NET-INT08 | Execution and pump | Owner-scheduled bounded processing, not network-driven ticks |
| NET-INT09 | Command and outcome flow | One semantic command path and independent receipts |
| NET-INT10 | Synchronization and scope | Full participant projection is not Full Game checkpoint |
| NET-INT11 | Presentation and prediction | Read-only visuals and local immediate feedback |
| NET-INT12 | Protocol and security seam | One registry, actual origin and owner dispatch |
| NET-INT13 | Fault routing | Separate technical failure, state discrepancy and domain fault |
| NET-INT14 | Recovery barrier | Same surviving authority, no Game recreation on normal recovery |
| NET-INT15 | Shutdown and lifecycle | Independent logical terminal and actual release |
| NET-INT16 | Budget reconciliation | 7.47 supersedes explicit earlier candidates |
| NET-INT17 | Cross-stage contradictions | Resolve by ownership and precise transition semantics |
| NET-INT18 | Qualification and handoff | Integration design complete; runtime and final review open |

## 4. Decisions

### 7.48.1. Integration baseline (NET-INT01)

**Принято:** Compare separate network package/server, Game-owned networking, shared mutable runtime and extension of existing Core/Match owners. Select existing dependency DAG from6.3 and role model7.5. Network-independent Engine and Game, neutral Core transport, Match-owned application protocol/session/run/authority/sync. No new package/root layer, SDK import outside adapter, or new wire IDs (72 draft entries). This document integrates design contracts, not all final schema leaves or actual implementations; 7.49/50/51/52 own those gates.

### 7.48.2. Dependency contract (NET-INT02)

**Принято:** Bootstrap is composition only; App→Match/Core/Config/Assets and approved Game type/pure definition leaves only. Match→Presentation/Core/Game/Config; Presentation→Core/Config/Assets and Game type-only; Game→Engine; Engine/Core/Config/Assets independent of other areas. All import/reexport/type/dynamic edges checked; no Match→Engine/SDK/App, no Presentation→Match, no Core→Config, no Game→Core. Cross-area calls via supplied narrow ports do not add imports; no hidden service locator or circular callbacks. 7.50 resolves exact internal paths.

### 7.48.3. Composition and invite entry (NET-INT03)

**Принято:** main.ts creates per-app tools and idle Match via injected factories, initializes approved setup and router; no room/socket/RTC or Game creation during import/preMount. Before hash router consumes URL, bounded private invite parser7.14 handles RP1 fragment, scrubs current URL with same-origin replaceState to safe configured route preserving only safe state; then initialize router. Never put secret in route/store/history.state/DOM/log. Scrub failure clears private draft and blocks automatic flow. Explicit Join/Create action only after ready shell and approved provider profile; route guard read-only, no implicit create/start/leave. Solo/menu/settings available without transport. App composition owns tool lifetime, not Game mutations.

### 7.48.4. Role topology (NET-INT04)

**Принято:** Solo: one Full Game, direct Match semantic submit/step/read, no local/remote protocol or replication. Host: Session owns group, internal Host Runtime owns Full Game and only shared Runner, local Player Match owns Limited Game and Presentation. Guest: Player Match owns Limited Game/Presentation only. Host local pair uses same owned encoded protocol and scheduled FIFO as guest; no in-stack delivery, reference shortcut or Full handle exposed. Exactly one published player-facing Match per app, no second UI or third participant. Full and Limited may share approved immutable definitions/WASM module, never mutable ECS/solver/history/identity allocator.

### 7.48.5. Owner and capability ports (NET-INT05)

**Принято:** App read/intent/lifecycle via Match public port; no raw transport, secrets or Game lifecycle in stores. Match session owns admission/room/recovery txn and private credentials; Run owns actual Full/Limited instance, runner and local pair; one exclusive drain lease per endpoint, Core owns technical group/endpoint/tickets. Authority uses public Game submit/step/coherent read and lifecycle; Player uses limited create/apply/read only; Presentation receives owned read/event DTO, no instance. Game semantic context tokens local only; wire ActionContextRef maps to genuine current context in authority. Candidate API inventory §5 not final signatures. Dependency injection is explicit at composition, not arbitrary RPC.

### 7.48.6. Session and admission flow (NET-INT06)

**Принято:** Approved static relay/STUN profile and actual technical observed identity before restricted bootstrap B admission. Creator explicitly approves one seat, exact release/config compatibility, commit and observed admission; lobby only after barrier. Session preserves fixed membership/seat mapping and private proofs, configuration revision invalidates both readiness facts. Creator local preparation intent distinct from player gameplay path. No native PeerId or ICE role used as Game participant identity. No replacement player or automatic rematch. Technical path failure before activation follows actual transaction evidence and cleanup, not active recovery.

### 7.48.7. Start barrier (NET-INT07)

**Принято:** 7.18 actual StartPrepare/Accepted/Prepared/Committed/Observed and RunActivated semantics preserved. Host creates coherent Full tick0 and inactive Runner; binds semantic roster; local pair; serial scoped Full sources local first then remote under shared memory; each Player creates Limited, binds actual consumers and readiness. Commit once, both StartObserved required; enqueue per-route RunActivated before later state/result; both local Core acceptances required before runner first dt due, not delivery/ACK guarantee. Player receives own valid activation and local readiness; early intent on one route before both accepts remains denied by Authority, no early lease/step. Partial postcommit barrier failure closes without rollback to lobby; after actual active gate failures are run interruption even before first tick. Refine local phase naming to distinguish committed/arming from actual active gate; no new message or extra startup ACK.

### 7.48.8. Execution and pump (NET-INT08)

**Принято:** Main-thread baseline, Core neutral callback captures bounded bytes/facts and wakes owner, no Game mutation in callback. At pump start check lifecycle/deadlines/generation/continuity and safety; bounded ordered ingress validate, owner dispatch at legal phase; before each due tick recheck fences/lease, admit eligible FIFO heads then synchronous Game.step P0–P11. Actual completed tick consumes dt; postcommit capture results and scoped publication, bounded eligible outbound drain; player separately applies at safe idle boundary then presentation read. Diagram §6 logical order, not mandatory single browser callback; no reentrant local send or dependency on remote ACK/input to advance. Max4 confirmed steps/pump, shared delta/debt>100ms interruption,60Hz fixed; no hidden catch-up or dropped logical tick. Game P11 actual truth.

### 7.48.9. Command and outcome flow (NET-INT09)

**Принято:** Core Input Source→Event/State→Context/Layer/Session→Action/Target; Match maps authorized intent with originating view context; camera-only local presentation, no raw DOM/wire hit. Player assigns discrete ordinal/ref or complete held sample, routes 501/502/503 current binding. Authority resolves actual origin→seat→semantic participant, validates ref/scope/lease/seq/budgets, round-robin eligible FIFO per7.28, Game independently validates admission and execution. 601/602/603/604/605 per registry (admission/result/status/lease semantics distinct), exact actual facts not implied by send or snapshot; no old operation replay or client-supplied canonical result. Game accepted FIFO retained; on rebind wire seq reset only for new binding, semantic high-water remains. Solo direct same domain rules without wire/replay ledger.

### 7.48.10. Synchronization and scope (NET-INT10)

**Принято:** Host captures coherent tick0/P11 authorized per-recipient projection from Game, immutable owned DTO; Match assigns epoch/ref/ordinal and encodes full or exact acknowledged retained Delta. Both players same encoded state and controlled Limited apply path, not identical view. Current epoch/tick/ordinal/binding/scope checks before actual apply; duplicate no second apply, 704 only actual applied/retained evidence, consumer readiness separate. Scope loss clears obsolete contexts/pins/visual/optional work; no full checkpoint, hidden facts or cross-recipient cache except approved public immutable definitions. 705 state-only resync requires intact ordered route; continuity fault -> recovery or end. Blueprint portable data separate exact purpose; no network Game History restore.

### 7.48.11. Presentation and prediction (NET-INT11)

**Принято:** Presentation owns scoped visual buffer and interpolation (7.38), local look/UI/build preview only; Limited holds actual confirmed state, picking semantic candidate revalidated by Game. Extrapolation and character/machine prediction disabled baseline; optional scoped research cannot mutate canonical state, expose hidden world or bypass Game. No historical hit rewind or artificial Host delay (7.40); same actual current-state P6 policy. Action context revoked at scope/rebind/epoch discontinuity, fresh actual input after gate. Renderer cannot advance Game or manufacture successful outcome.

### 7.48.12. Protocol and security seam (NET-INT12)

**Принято:** Match single typed descriptor registry includes phase/direction/size/context/schema/class/correlation/causal policy; Core unicast byte lane and technical capabilities only. B/Q restricted admission/resume, committed unobserved exact txn only, L lobby, startup and R run contexts per7.22/49, X purpose-bound transfer. Exact-next ordered sequence, invalid current sequence fences; no skip or generic RPC. Validate actual span, header, bounded lexical/runtime schema, current origin/context/rate, immutable dispatch and recheck. Game does source-neutral permissions; outbound projector separate. DTLS/SDK conditional identity not honesty proof; no trusted rankings, hidden data or telemetry.

### 7.48.13. Fault routing (NET-INT13)

**Принято:** 7.41 independent transport/liveness/state/lease evidence, 401/402/403 active remote observation, silence3/5s candidate, input lease250ms independent. Signaling outage alone no stop if viable current route. Intact ordered state-only discrepancy -> bounded7.36 resync; actual shared interruption -> stop both input routes/runner at last coherent boundary; Full integrity uncertain or impossible safety -> end, no rollback, hidden neutralization step or Game reset. Guest local loss authority unknown; no winner inferred. Actual committed domain result retained independent of lifecycle.

### 7.48.14. Recovery barrier (NET-INT14)

**Принято:** 7.42 same proven binding preserves seq/proof or new verified endpoint Q atomic rebind increments generation and rotates secret once. Old route5s child, incident180s total,2 replacement attempts, one commit; no reload/device/host migration. Refresh both scoped Fulls at stopped tick, actual704 plus consumer prepared1008, arm1009, both1008 activationObserved, recheck and actual runner activation debt0, then fresh eligible context/neutral lease and fresh press. Unlike startup, recovery arm receipt is not activation grant; no common generic ACK that erases distinction. Existing pending FIFO and actual receipts retained, no automatic replay; impossible safe neutralization -> early end under7.43.

### 7.48.15. Shutdown and lifecycle (NET-INT15)

**Принято:** Host hidden interrupts shared run, Guest hidden local fence, pagehide terminal even persisted, BFCache shell only, no guaranteed unload packet. Run end seals actual scoped result or unknown, fences and cancels, best-effort eligible terminal notice <=2s, dispose presentation/consumers/limited/full/local pair/borrowed route in dependency order, Session closes group once. App tools remain until app disposal. Core close wait2s not proof release; one unresolved retired group quarantined, no new remote group until verified release or explicit app restart (not proof old resource freed). Late callback only settles original custody. UI reads bounded owned final model, no live Game handles or automatic retry.

### 7.48.16. Budget reconciliation (NET-INT16)

**Принято:** Ordinary remote sender64KiB/s burst32KiB/count96/s burst32; receiver old196608B/128 token caps, ingress128KiB/128 incl16KiB/16 reserve, outbound256KiB/256 incl32KiB/32 reserve. Bulk32KiB/s and16/s, 4KiB frame/3KiB raw; remote content<=2.5MiB plus conservative byte/count/time preflight and purpose cap, Local<=4MiB, source/reassembly each4MiB actual logical ceiling. Preserve 10/8/5Hz, 8192B unit, full-first conditional Delta, no compression. W2 network CPU p95<=1.5ms/frame interval and live/peak32/64MiB within whole app envelope; not measured. No queue/drop/lease rule relaxed. 7.49/50 use latest values, retain earlier documents as historical decisions.

### 7.48.17. Cross-stage contradictions (NET-INT17)

**Принято:** Bootstrap may compose public factories but not direct Engine or networking effect; Input is Core tool not new root edge. State and event/command evidence independent, receipt not readiness; startup both observed + local activation acceptance distinct recovery both observed arm + postgate grant; no common state machine flattening. Core close not Session end; route observation5s not recovery parent180s. Full-first correctness not proof W2 release; no actual production profile. Game pause optional valid lifecycle operation, mandatory external runner stop, no new domain release API assumed. Preserve6.33 Solo policy unchanged. Explicit remaining open issues recorded §9, exact leaves and files next steps.

### 7.48.18. Qualification and handoff (NET-INT18)

**Принято:** Trace source families in §2 and current invariants in §8. No production provider approved (Nostr0/30, Cloudflare STUN candidate), no measured native resource/HOL, W2 Full/Delta, safe P3 neutralization or browser cleanup. Verify exact registry schemas7.49, full tree/import DAG7.50, test architecture7.51, final audit7.52; actual implementation later. No source/dependency/provider/Blind changes. Static design checks only, not runtime validation.

## 5. Dependency and capability contract

Exact stage6 import matrix reproduced; T/P = approved type or pure definitions/config leaf, T = type only. + does not authorize arbitrary internals.

| From / To | Bootstrap | App | Match | Presentation | Core | Game | Engine | Config | Assets |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bootstrap | — | + | + | + | + | + | × | + | + |
| App | × | — | + | × | + | T/P | × | + | + |
| Match | × | × | — | + | + | + | × | + | × |
| Presentation | × | × | × | — | + | T | × | + | + |
| Core | × | × | × | × | — | × | × | × | × |
| Game | × | × | × | × | × | — | + | × | × |
| Engine | × | × | × | × | × | × | — | × | × |
| Config | × | × | × | × | × | × | × | — | × |
| Assets | × | × | × | × | × | × | × | × | — |

| Consumer | Narrow capability / existing contract | Must not receive |
| --- | --- | --- |
| App | Match semantic intent, lifecycle, read/status/event | Full Game, transport or private proof |
| Session | Core group factory/lease, admission and start/recovery owner | Mutable Game internals |
| Authority | Game public create/submit/step/read/lifecycle and scoped projection | Engine handles or arbitrary SDK |
| Player | Game createGameFromParticipantState/applyParticipantState/read; Match protocol | Full step or maintenance capability |
| Presentation | Owned authorized read/event and viewport/input camera ports | Game instance or Match imports |
| Match protocol | Core endpoint snapshot/offerSend/drainReceived/subscription/close | Native SDK or domain mutation bypass |
| Game | Engine public technical operations | Host/Guest, session, transport, network clock |

Names are existing conceptual capabilities; exact complete signatures and leaves7.49, paths7.50. No new APIs declared as implemented.

## 6. Logical flow diagrams (data/call flow, not import graph)

```mermaid
flowchart LR
 subgraph Host
 HP[Player Match + Limited] <-->|encoded Local pair| A[Host Runtime]
 A <-->|semantic API| F[Full Game]
 F --> E[Engine]
 HP --> HV[Presentation]
 end
 subgraph Guest
 GP[Player Match + Limited] --> GV[Presentation]
 end
 A <-->|encoded Remote transport| GP
```

```mermaid
sequenceDiagram
 participant P as Player Match
 participant C as Core transport
 participant A as Authority Match
 participant G as Full Game
 P->>C: current semantic intent encoded
 C->>A: ordered owned bytes
 A->>A: validate origin/context and FIFO admission
 A->>G: submitCommand semantic context
 A->>G: step when due and independently safe
 G-->>A: actual P11 facts and scoped read
 A->>C: scoped state/result encoded
 C->>P: ordered owned bytes
 P->>P: controlled Limited apply/read
 P->>C: actual scoped observation where eligible
```

Callbacks do not synchronously execute peer handlers. Results and state are independently correlated. Authority never waits for each input or snapshot ACK to tick. Logical diagram omits optional feature tasks; no new clock or global pump required.

## 7. Lifecycle and barrier comparison

| Scenario | Gate | What is not implied |
| --- | --- | --- |
| Technical endpoint open | Actual technical evidence | Admitted seat |
| Admission observed | Exact committed transaction | Ready lobby/start |
| Lobby readiness | Current config agreement | Game mode readiness |
| Startup prepared | Both actual Limited and consumers ready | Authority active |
| Startup committed/observed | Both observations + both RunActivated local acceptances | Simultaneous remote observation |
| Active Run | Current owner and safe runner gate | Every command committed |
| State-only resync | Intact protocol, actual scoped apply | New binding or full restore |
| Interrupted | Actual stopped Authority boundary | Remote aware or neutral committed |
| Recovery armed | Both prepared, exact1009 | Actual activation |
| Recovery active | Both activationObserved and current safety, postgate grant | Replay of old input |
| Ended | Immutable local terminal decision | Remote delivery or native release |
| Cleanup pending | Logical fence, actual custody retained | New group eligible |

Startup early receipt does not override Authority gate. Recovery requires actual postgate input capability. Terminal result and external lifecycle are distinct.

## 8. Integrated invariants and supersessions

| Contract | Integrated current decision | Source |
| --- | --- | --- |
| Game/Engine | No network/browser/app imports; public semantic capabilities | 6.3/4,7.2 |
| Local and remote | Same protocol; Solo no protocol | 7.5/18 |
| Authority time | 60Hz, max4 steps, >100ms shared debt/delta interrupts | 7.25 |
| Input | 30Hz opportunity, 50ms refresh, <100ms pending,250ms lease | 7.28/29 |
| State | 10/8/5Hz, full-first, optional exact-base Delta,8192B | 7.31/32/37/47 |
| Sender ordinary | 64KiB/s,32KiB burst,96/s count,32 burst | 7.47 supersedes7.24/37/46 |
| Receiver ordinary | 64KiB/s,192KiB token cap,96/s count,128 burst | 7.46/47 |
| Queues | Out256KiB/256 incl32KiB/32; In128KiB/128 incl16KiB/16 | 7.46 |
| Remote transfer | <=2.5MiB and clipped time/byte/count preflight,32KiB/s | 7.47 supersedes7.24/31/46 |
| Actual transfer logical memory | Source/reassembly each4MiB; Local4MiB with deadline | 7.24/47 |
| Recovery | 5s old route child,180s parent,2 new attempts,1 rebind commit | 7.42 supersedes ambiguous7.41 |
| Safety | Actual neutral/revoked and no conflicting pending FIFO, else fail closed | 7.43 |
| Provider | Trystero conditional; no approved remote profile, no TURN | 7.47 |

Earlier docs remain historical; final registry/paths must reference these explicit refinements. No claim the listed numeric candidates are measured or production-certified.

## 9. Open integration gates

- Exact complete registry schemas, phase and correlation rules including 1008/1009 recovery and 1103/1104 lifecycle, candidate startup arming terminology: 7.49.
- Internal import DAG and tree, narrow exports, actual composition and setup wiring: 7.50.
- Actual Game-safe control neutralization: unresolved; baseline early end, no invented operation.
- Full/Delta W2 payload, CPU/heap/native allocation, ingress batching/HOL, actual SDK identity/custody, browser lifecycle: 7.51 and later implementation.
- Provider permissions, common approved signaling and STUN profile, actual route success and security: no production qualification.
- Stage-wide reconciliation, trace and actual aggregate recount: 7.52.

## 10. Static verification matrix

| Fixture | Expected design |
| --- | --- |
| Import Game→Core or Match→Engine | Deny |
| Type-only Presentation→Match | Deny |
| Bootstrap invite and router | Scrub first; explicit Join only |
| Solo transport factory throws | Solo independent |
| Host local command | Encoded identical semantic path |
| Shared mutable Game instance | Deny |
| Duplicate endpoint consumer | Deny |
| Partial startup gate | No first step |
| Early player activation | Authority still fenced |
| SDK callback during Game step | No reentrant mutation |
| Actual P11 then publication failure | Preserve commit, no replay |
| Stale ordinal after rebind | No duplicate semantic effect |
| State missing anchor intact route | Bounded resync |
| Sequence fault | Fence and explicit recovery/end |
| Scope lost | Revoke old state/context |
| Recovery arm only one observation | No active runner |
| Unsafe pending control | No hidden tick; early end if impossible |
| Host hidden/pagehide | Shared stop/terminal policy |
| Known domain result then failure | Preserve actual result |
| Late close callback | Original custody only |
| Old sender burst/remote cap | Superseded values rejected by final profile |
| No approved provider | Remote unavailable; Solo remains |

## 11. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-INTR01 | Network types leak into Game or Engine | Critical | Exact dependency and semantic port checks | 7.50 |
| NET-INTR02 | Input treated as new root dependency area | Critical | Core tool and existing matrix | 7.50 |
| NET-INTR03 | App mutates Full Game or owns Session secret | Critical | Narrow Match port | 7.50 |
| NET-INTR04 | Core imports Match protocol or Config | Critical | Neutral injected transport config | 7.50 |
| NET-INTR05 | Presentation reads live canonical handles | Critical | Owned scoped read DTO | 7.51 |
| NET-INTR06 | Import graph cycle via types or barrel | Critical | Check every edge | 7.50 |
| NET-INTR07 | Invite fragment reaches router or logs | Critical | Private pre-router scrub | 7.51 |
| NET-INTR08 | Startup/route navigation activates network | Critical | Explicit approved create/join only | 7.51 |
| NET-INTR09 | Solo depends on SDK/provider | Critical | Direct path with throwing transport fixture | 7.51 |
| NET-INTR10 | Host local bypasses protocol | Critical | Owned encoded FIFO local pair | 7.51 |
| NET-INTR11 | Full and Limited share mutable world | Critical | Independent instances | 7.51 |
| NET-INTR12 | Multiple drain owners duplicate processing | Critical | Exclusive route lease | 7.51 |
| NET-INTR13 | Transport identity accepted as seat | Critical | Observed admission mapping | 7.51 |
| NET-INTR14 | First tick before both startup observations/acceptances | Critical | Exact startup gate | 7.49 |
| NET-INTR15 | Early activation receipt permits authority admission | Critical | Gate until both local acceptances | 7.51 |
| NET-INTR16 | Callback reentrantly mutates Game | Critical | Bounded wake and idle owner dispatch | 7.51 |
| NET-INTR17 | Network waits for remote input each tick | Critical | Independent runner | 7.51 |
| NET-INTR18 | P11 result lost or replayed after send failure | Critical | Actual commit evidence | 7.51 |
| NET-INTR19 | Wire seq reset also resets semantic ordinal | Critical | Separate ledger scope | 7.51 |
| NET-INTR20 | Full projection confused with checkpoint | Critical | Scoped public Game contract | 7.49 |
| NET-INTR21 | State apply ACK treated as consumer ready | Critical | Distinct actual readiness | 7.51 |
| NET-INTR22 | Invalid sequence gap repaired via705 | Critical | Recovery/fault not resync | 7.51 |
| NET-INTR23 | Visual pose becomes authority target fact | Critical | Game current revalidation | 7.51 |
| NET-INTR24 | Heartbeat extends input lease | Critical | Independent safety | 7.51 |
| NET-INTR25 | Recovery resumes on arm receipt only | Critical | Both observations plus actual postgate grant | 7.49 |
| NET-INTR26 | Unsafe accepted FIFO cleared or stepped to neutralize | Critical | Fail closed and early end | 7.51 |
| NET-INTR27 | Host failure fabricates winner or migration | Critical | Actual scoped outcome only | 7.51 |
| NET-INTR28 | BFCache revives terminal Run | Critical | Shell-only return | 7.51 |
| NET-INTR29 | Logical close releases actual unresolved custody | Critical | Quarantine and generation guard | 7.51 |
| NET-INTR30 | Old budget values reintroduced in schemas | Critical | Explicit supersession register | 7.49 |
| NET-INTR31 | Unapproved provider enabled by default | Critical | No remote acquisition without profile | 7.52 |
| NET-INTR32 | Full-first small fixture claimed W2 feasibility | High | Actual W2 profile measurement | 7.51 |
| NET-INTR33 | Network CPU targets added to app total | High | Attribution within existing envelope | 7.51 |
| NET-INTR34 | Conceptual diagrams mistaken for import or execution graph | High | Explicit diagram semantics | 7.50 |
| NET-INTR35 | Local path treated as native RTC qualification | High | Real physical and fault adapter tests | 7.51 |
| NET-INTR36 | Integration review interpreted as all risk closure | High | Separate design and measured gates | 7.52 |

All risks open. Design integration is not implementation, practical validation or complete architecture review. No source, dependency, provider activation or Blind changes. Next: 7.49 — Complete Protocol & Public Contracts.
