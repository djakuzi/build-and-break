# Rivet Paradox — Network Authority

## 7.3 — Network Authority

**Дата:** 2026-12-07.  
**Статус:** authority model selected for MVP design; practical feasibility remains conditional.  
**Baseline:** djakuzi/build-and-break, main, e129873801add100b95a568a747a3e1069901858.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Principles](02-networking-architecture-principles.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.

## 1. Evidence and method

Re-read [MVP](../02-game-design/17-mvp.md), [Performance](../05-tech-stack/21-performance-and-deployment.md), [Physics](../06-architecture/08-physics-architecture.md), [Structural Graph](../06-architecture/17-structural-graph-and-assemblies.md), [Energy](../06-architecture/19-energy-architecture.md), [Modes & Resources](../06-architecture/23-environment-modes-and-resources.md), [Participant Projections](../06-architecture/27-participant-state-and-external-projections.md), [Match](../06-architecture/33-match-and-session-architecture.md), and 7.1/7.2 at exact baseline; apply 6.42 refinements. Read pinned [Blind Match Flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md), target architecture not runtime proof.

Public technical references inspected 2026-12-07:
- [Rapier JS determinism](https://rapier.rs/docs/user_guides/javascript/determinism/) — same initial conditions, version, construction order and deterministic inputs required.
- [Rapier npm package variants](https://www.npmjs.com/package/@dimforge/rapier3d) and [deterministic compat](https://www.npmjs.com/package/@dimforge/rapier3d-deterministic-compat) — standard and explicitly deterministic builds differentiated, compat bundles WASM; no package swap.
- Glenn Fiedler: [Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/), [Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation/), [State Synchronization](https://gafferongames.com/post/state_synchronization/) — conceptual comparison of input-only replication, visual reconstruction and local simulation with state corrections. These examples are not RP performance evidence.

General Rapier JS guide uses broad determinism wording; package-specific README narrows guarantee for ordinary builds. Treat pinned actual build and entire Game behavior as unverified. No benchmark or new source. Alternative assessment is engineering judgment, not measured score.

## 2. Comparison and selection

Authority answers who accepts the canonical outcome; synchronization answers how observations/inputs travel. P2P answers physical connection topology. Game complete/limited answers possessed facts/capabilities. These are orthogonal.

| Authority model | Consistency / coupled physics | Costs and latency | Trust / failure | MVP decision |
| --- | --- | --- | --- | --- |
| Dedicated authoritative server | One complete solver | Hosting and client-server delivery | Separate operator trust, still not proof of honesty | OUT: conflicts with project infrastructure |
| Player-hosted single authority | One complete solver and committed graph | Host compute + scoped snapshots; guest latency | Host can cheat; host loss interrupts | ACCEPT |
| Distributed authority / multiwriter | Cross-owner contacts, joint and graph transactions require coordination | Ownership exchange, conflict resolution | Two peers cannot independently guarantee progress and agreement through partition | Reject |
| Object ownership as simulation authority | Cross-ownership constraints/energy/collision create coupled domains | Migration, replication and arbitration | Owner conflicts and disputed state | Reject; retain semantic ownership only |
| Symmetric input-only lockstep | Requires whole Game deterministic ordering and same relevant data | Low state bandwidth possible; input waits or speculation | Desync, disclosure, no trusted adjudicator | Reject baseline |
| Peer rollback / dual full simulation | Requires reliable whole-world continuation and replay | Additional full compute/history/replay peak | Divergence and correction; cheating remains | Reject baseline |
| Hybrid authority / partitioned solver | More than one writer or transfer boundaries | Complex synchronization/transfer | Split brain and contested effects | Defer; no demonstrated necessity |

Qualitative mandatory gate analysis: dedicated server fails infrastructure; distributed/object ownership lack coherent cross-domain write design; lockstep requires unverified deterministic full data and can conflict with scope; rollback requires unverified complete continuation and resources. Single player Host preserves mandatory project constraints with fewer new assumptions, but its traffic, latency and availability remain open. No numerical weights implying tested quality. Snapshot-based approach fits this authority model; precise replication mechanism decided 7.30.

## 3. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-AUTH01 | Authority vs synchronization | Separate topology, authority and replication |
| NET-AUTH02 | Single authoritative simulation | One Full Game commit source |
| NET-AUTH03 | Alternative models | Reject mandatory distributed authority |
| NET-AUTH04 | Authority assignment | Explicit creator-device authority before start |
| NET-AUTH05 | Authority lifetime | One designation for a match run |
| NET-AUTH06 | Game neutrality | No role flags or network ownership in Game |
| NET-AUTH07 | Authority capabilities | Restrict full maintenance to runtime owner |
| NET-AUTH08 | Client views | Non-authoritative scoped observations |
| NET-AUTH09 | Command symmetry | Same semantic authority admission for both players |
| NET-AUTH10 | Ordering and concurrency | Single ordered Game mutation path |
| NET-AUTH11 | Structural authority | Whole coupled world under one solver owner |
| NET-AUTH12 | Functional authority | One resource and functional settlement |
| NET-AUTH13 | Shared Sandbox | Same authority without mandatory victory |
| NET-AUTH14 | Battle Arena | Single Game result, casual private PvP |
| NET-AUTH15 | Trust model | Operational authority not trusted referee |
| NET-AUTH16 | Publication | Authoritative scoped committed observations |
| NET-AUTH17 | Timing | One authoritative logical timeline |
| NET-AUTH18 | Responsiveness | Visual approximation does not transfer authority |
| NET-AUTH19 | History and restoration | Local trusted Game history not replication backup |
| NET-AUTH20 | Failure policy | Surviving authority only, no split brain |
| NET-AUTH21 | Host advantage | Explicit asymmetry and bounded mitigation |
| NET-AUTH22 | Performance | Avoid mandatory second full simulation |
| NET-AUTH23 | Determinism evidence | No strict cross-platform lockstep requirement |
| NET-AUTH24 | Module integration | Keep authority logic within existing Match |
| NET-AUTH25 | Evidence and alternatives | Adopt model with explicit practical gates |

## 4. Decisions

### 7.3.1. Authority vs synchronization (NET-AUTH01)

**Принято:** Choose independent axes: physical peer-to-peer route, logical acceptance authority, Game instance capability, semantic object ownership and state transfer strategy. Host-authoritative does not imply dedicated server, mandatory client simulation, Full+Delta, or any transport library. Snapshot-based replication is a synchronization family, not a competing authority model. Preserve NET-PR04; select authority here and exact wire strategy 7.30.

Основания: NET-REQ04/07/17; NET-PR04/17; 6.33.

Verification gate: 7.4/5/30/49: separate role and strategy matrices..

### 7.3.2. Single authoritative simulation (NET-AUTH02)

**Принято:** Select player-hosted, single-authority simulation for both shared Sandbox and Battle Arena 1v1. One eligible Full Game advances the shared world and decides committed domain facts via Game rules. Match owns external designation and lifecycle. Other instances, if present, are views or nonauthoritative calculations. No duplicate authoritative tick, distributed write or merge of competing world histories. Solo direct unchanged.

Основания: NET-REQ01/05/07; NET-PR02/04/09; ARCH-MATCH03/17.

Verification gate: 7.5/18/48; 11/13: both players see coherent same permitted outcome..

### 7.3.3. Alternative models (NET-AUTH03)

**Принято:** Dedicated server violates infrastructure scope; symmetric peer ownership/distributed consensus multiplies complexity for cross-owner contacts, links and shared resources. Input-only lockstep requires whole-game deterministic execution and input agreement; rollback adds complete continuation, replay and correction costs. Hybrid authority adds boundary transfer and competing writers. Reject these as MVP baseline, not universal impossibility. Revisit only via evidence-based supersession if required goals cannot be met.

Основания: NET-REQ04/07/15/17; ARCH-STRUCT01–07; ARCH-ENER05/13/15.

Verification gate: 7.47/52: record feasibility results; alternative review if blocked..

### 7.3.4. Authority assignment (NET-AUTH04)

**Принято:** Select session creator's current eligible device as initial Host, declared explicitly at session preparation and confirmed by both participants with configuration and compatibility. Creator privilege, participant identity, endpoint and authority designation remain separate facts. Authority cannot be inferred merely from a peer ID, first packet, owner flag or Full Game existence. If creator device cannot prepare required capabilities, fail start explicitly; no implicit election or mid-session switching. Exact handshake fields in 7.13–18.

Основания: UX-SL06/09; NET-PR04/10/11; ARCH-MATCH04–06.

Verification gate: 7.4/13/15/18: mismatched authority declaration, incapable creator, duplicate start..

### 7.3.5. Authority lifetime (NET-AUTH05)

**Принято:** Fix logical authority for one run from agreed start until termination; no automatic failover, election or migration baseline. Connection renewal may rebind the same surviving authority context only after explicit re-admission, not transfer authority to another device. Fresh match has a new run context; old packets cannot be accepted just because participant IDs/ticks repeat. Protocol context binding prevents accidental dual writers among conforming clients, not deliberate host impersonation or proof of honest host.

Основания: NET-PR11/22; NET-REQ20/21; ARCH-MATCH05/18.

Verification gate: 7.13/22/42/43: old authority messages, endpoint renewal, host loss..

### 7.3.6. Game neutrality (NET-AUTH06)

**Принято:** Full Game is complete-data capability, not a network role. Same factory, rules, commands, step, state reads and checkpoint operations for Solo/tests/authority. No isHost/isRemote, room/peer ID, protocol sequence, RTT or source-specific branch. Host Runtime is external Match responsibility, not separate Engine/Game implementation. No direct Engine access.

Основания: NET-PR02/03/04; ARCH-GAME01/06/07; ARCH-REV02.

Verification gate: 7.5/48/50; 9/12: headless source/type/runtime dependency checks..

### 7.3.7. Authority capabilities (NET-AUTH07)

**Принято:** Authority runner alone holds step/semantic admission and full maintenance capabilities needed for the run, with explicit internal ports. Ordinary host player UI has only its participant-intent and scoped-read capability, not raw Game, global state, restore or arbitrary state write. No gameplay operation bypass based on local machine. This is a cooperative code boundary, not security against modified JS or developer tools.

Основания: NET-PR07/13/16/17; ARCH-CO03; ARCH-MATCH07.

Verification gate: 7.5/27/48: host UI cannot bypass normal route in actual API..

### 7.3.8. Client views (NET-AUTH08)

**Принято:** Both player-facing views consume Game-approved Participant State and scoped events, including host's local view. Guest cannot originate authoritative snapshots/results; no complete world replication or remote native checkpoint. Guest view may use Limited Game for controlled reads/apply; whether host needs separate Limited Game, exact instance count and local transport decided 7.5. Limited submit/step unsupported baseline per 6.42; no prediction requirement.

Основания: ARCH-PROJ01–19; ARCH-REV04; NET-PR16/17.

Verification gate: 7.5/31/35/39: scope and capability tests, no hidden-state bypass..

### 7.3.9. Command symmetry (NET-AUTH09)

**Принято:** Local and remote players enter the same authority-owned command admission and execution semantics, including sender-to-participant binding, current run/context, limits, Game permissions and resulting correlation. Local route may skip physical serialization only if equivalent validation and outcomes preserved; 7.5 selects integration. No preferential game rule, cost exemption, extra command budget or direct mutation for Host. Network transport asymmetry remains real.

Основания: NET-REQ11/12; NET-PR12/13/15; ARCH-PCE; Blind Match flow.

Verification gate: 7.5/27–29/40: equivalent valid/invalid semantic inputs, duplicate and conflict tests..

### 7.3.10. Ordering and concurrency (NET-AUTH10)

**Принято:** Authority Match serializes eligible external intents at Game boundary; Game owns FIFO admission and revalidation under P0–P11. Select exact arbitration, tick assignment and rate in 7.28, no claim of simultaneous arrival fairness. Client timestamps are advisory. Commands touching same entity, control channel or resource do not write independently; later operation sees coherent prior results or rejects. No network callback reentrancy.

Основания: ARCH-REV05; ARCH-MODE19; NET-PR13/14/19.

Verification gate: 7.25/28/29: concurrent conflicting operations, order and no double debit..

### 7.3.11. Structural authority (NET-AUTH11)

**Принято:** Construction graph, rigid group identity, body/constraint association, local transforms, mass/COM/inertia, loads and destruction consequences live in the authoritative Game/Engine. Object ownership does not grant physical simulation authority. Merge/split/joint/contact interactions cannot be settled by independent per-player solvers then averaged; publish coherent postcommit scoped facts. Do not copy native handles or use visual transforms as physics truth.

Основания: ARCH-PHY16–19; ARCH-STRUCT01–18/23; NET-REQ15.

Verification gate: 7.34/36; 11/13: split/merge, cross-participant contact and graph closure..

### 7.3.12. Functional authority (NET-AUTH12)

**Принято:** Game owns canonical resource accounts, damage, energy allocation/grants/settlement, mechanical work, signals and automation, custody and mode outcomes. Authority runner steps one connected world; no per-owner independent energy grant, debit, controller tick or result reconciliation by network. Peer intents cannot report authoritative hit, charge, power or success. Preserve source-independent domain owners.

Основания: ARCH-ENER01/05/13–16/22; ARCH-MODE19; ARCH-REV04/05; NET-REQ16.

Verification gate: 7.35; 11/13: no double power/debit, signal delay, causal damage..

### 7.3.13. Shared Sandbox (NET-AUTH13)

**Принято:** Two admitted players build/test/use/break/improve in one logical world; permissions and unlimited construction acquisition only per Game mode. Initiator authority does not imply all assets owned by initiator or unrestricted edit rights. No implicit global pause from local menu; interrupted session policy external 7.43. Sandbox termination without winner preserved, no invented victory. No required persistent shared world or host transfer.

Основания: ARCH-MODE09; GD-MVP15/16; NET-REQ01/16/20.

Verification gate: 7.17/27/35/43: both construct, control and interact under same rules..

### 7.3.14. Battle Arena (NET-AUTH14)

**Принято:** Use identical authority model in Arena 1v1, distinct semantic sides and equal configured starting budgets by default per 6.23. Host cannot claim a result based on local view, disconnection, absent entity or client hit report. Game evaluates objective from coherent post-P8 state in P9 and commits P11. Exact durations/combat permissions remain GDD/roadmap candidates. No trusted ranking, competitive integrity or anti-cheat guarantee; private casual session scope.

Основания: ARCH-MODE10/15/16/19; NET-REQ07/16/21; MVP-AC12.

Verification gate: 7.35/40/43/45; 11/13: simultaneous defeat, deadline precedence, result vs abort..

### 7.3.15. Trust model (NET-AUTH15)

**Принято:** DTLS and admission may authenticate session endpoint and protect data in transit, but a modified player Host can manipulate simulation or disclose local complete state. Conforming authority validates untrusted guest intents; guest validates authorized origin, scope, shape, version and freshness, not independent proof of correct hidden simulation. No peer can guarantee fair results without external trust. Checksums/signatures cannot prove honest Game execution by a malicious authority. Detail 7.4/45.

Основания: TS-NT15; NET-REQ21; NET-PR12/16.

Verification gate: 7.4/45: threat matrix and explicit disclosure; no claims of secure competitive authority..

### 7.3.16. Publication (NET-AUTH16)

**Принято:** Authority queries recipient-approved Participant State and events at coherent committed/allowed idle boundary, uses external sequence/context and sends only permitted facts. Network Full Snapshot is complete within scope, not full checkpoint. Delta, compression, rate and delivery remain 7.30–36/47. Neither host nor guest UI can derive official outcome from extrapolated view. Publish failure does not roll back P11; stale sample cannot become new authority truth.

Основания: ARCH-PROJ04–06/11/15; ARCH-REV05; NET-PR14–17.

Verification gate: 7.31–36: split graph, postcommit send failure, old revision and wrong recipient..

### 7.3.17. Timing (NET-AUTH17)

**Принято:** Authority Match drives fixed logical steps through Game; 60 Hz candidate retained, exact network cadence separate. Guest clock, frame rate or latency never determines authoritative tick duration; no waiting for every peer input as lockstep prerequisite. Missing input handled by bounded scheduling/expiration policy in 7.28–29, not indefinite held action. Overload explicitly observed; no fake catch-up commits. Do not claim equal local and remote delay.

Основания: ARCH-REV05; NET-REQ13/18; NET-PR19; TS-PD12.

Verification gate: 7.25–29/37/40: skew, late/missing input, runner debt and latency..

### 7.3.18. Responsiveness (NET-AUTH18)

**Принято:** Use local UI/camera/preview feedback and scoped state observations; interpolation candidate. Client prediction, reconciliation, extrapolation and lag compensation need sufficient facts, bounded cost and explicit acceptance in 7.37–40. No generic limited step, speculative domain commit or whole-world rollback baseline. Correction must respect topology and availability, never silently change accepted authority result.

Основания: ARCH-PROJ12/13; NET-REQ18; NET-PR17/18.

Verification gate: 7.38–40: topology discontinuity, unsupported prediction and correction..

### 7.3.19. History and restoration (NET-AUTH19)

**Принято:** Authority may use existing Game-owned bounded history and trusted restore only via explicit maintenance policy. Game knows no network cause. Live multiplayer rewind must not be exposed as ordinary Host UI operation; exact compensation policy later. Full restore renews Game incarnation and requires explicit external rebase; no replay of old ACKs or external effects. Guest scoped state cannot recreate complete authority and must not be promoted as if checkpoint. No native snapshot export/import from remote.

Основания: ARCH-GAME13–16; ARCH-PROJ10/11; NET-PR17/18; 6.25/26.

Verification gate: 7.39/40/42/43: restore context, no unsafe remote checkpoint or migration..

### 7.3.20. Failure policy (NET-AUTH20)

**Принято:** Transient link loss does not create second authority; guest stops treating local view as current and follows bounded recovery. Surviving Host may retain run subject to 7.41–44 policy, re-admit same participant and issue fresh scoped state. Lost authority cannot be replaced by guest during same run; local termination records unavailable/interrupted, not invented Game outcome. No automatic migration baseline; new session possible only with explicit fresh run/identity. Pause, grace duration, forfeit rules and exact reconnect support deferred.

Основания: NET-REQ20; NET-PR22; ARCH-MATCH18/19; ARCH-MODE15.

Verification gate: 7.41–44: host closed, guest disconnect, stale reconnect, unknown final result..

### 7.3.21. Host advantage (NET-AUTH21)

**Принято:** Host local command path has less transport delay and may have direct access to full data on its device. Do not promise equal latency by role separation or artificially inject latency without measurement. Same semantic permissions, ordering/rate policy and scoped UI for both; evaluate input scheduling and fair play tradeoffs 7.28/40, measure commit/feedback latency separately by side. No ranked competitive claim. User-facing trust limitation documented in 7.4/48.

Основания: NET-REQ18/21; NET-PR13/16; ARCH-MODE10.

Verification gate: 7.28/40/45: compare host/guest under controlled RTT and overload..

### 7.3.22. Performance (NET-AUTH22)

**Принято:** One full world compute on authority is required, not two full worlds per client. Host additionally owns rendering/UI, state projection and transfer work, so one solver does not guarantee budget. Guest costs include decode/apply and rendering; exact limited view count 7.5. Stage5 W2 tick p95 <=5 ms target and 64 KiB/s per direction candidate retained; no guarantee. Evaluate representation cost, overload and both machines in 7.47/51. No physics downgrade to meet traffic.

Основания: TS-PD12; 5.21; NET-REQ22; ARCH-REV07.

Verification gate: 7.5/47/51; 11/13: actual W1/W2/W3, CPU, queues, memory and bandwidth..

### 7.3.23. Determinism evidence (NET-AUTH23)

**Принято:** Rapier JS guide describes deterministic execution conditional on identical configuration/order/initial values, including deterministic input math. Package documentation distinguishes ordinary and deterministic builds; current candidate @dimforge/rapier3d-compat@0.21.0 is not the explicit deterministic variant. Even deterministic solver does not establish complete RP Game determinism across domain graph/IDs/commands/RNG and JS operations. Preserve candidate pin and same-build continuation tests; no new dependency or blanket claim Rapier cannot be deterministic.

Основания: ARCH-REV07; ARCH-PHY23/24; 5.6; public Rapier sources §1.

Verification gate: 8/11/13: native snapshot continuation and actual build features; lockstep not required..

### 7.3.24. Module integration (NET-AUTH24)

**Принято:** Authority assignment/run coordination, command routing and scoped publication belong Match; neutral transport Core, Game rules Game, visual view Presentation and UI App. No area-level new edge or standalone server package. Existing stage6 match/session, runner, input, readModels and lifecycle owners reused; internal authority responsibility candidate, exact file graph 7.5/48/50. No Core imports of Game/Config, no Match raw SDK.

Основания: NET-PR05–08/20; ARCH-MD06/09; ARCH-MATCH21.

Verification gate: 7.5/48/50: merged tree and actual dependency closure later..

### 7.3.25. Evidence and alternatives (NET-AUTH25)

**Принято:** Accept Host-authoritative for stage7 design, conditional on actual physics, scope-safe state, supported P2P connectivity, transport delivery and resource performance. This is not a test pass or release authorization. If a gate fails, compare feasible design changes preserving mandatory multiplayer and no mandatory paid services; explicitly supersede affected IDs, no silent fallback to different authority. 7.4 trust/topology next, 7.5 execution, 7.30 sync and 7.47 budget recheck.

Основания: NET-REQ24; NET-PR24; ARCH-REV09/10/12.

Verification gate: 7.51/52; 8/11/12/13: trace per-risk test scenario and evidence..

## 5. Logical topology and capability allocation

```mermaid
flowchart LR
 subgraph A[Creator device]
  AV[Host player view]
  AR[Match authority runtime]
  AG[Full Game]
  AE[Engine]
  AV -->|intent through common admission| AR
  AR --> AG
  AG --> AE
  AR -->|permitted observations| AV
 end
 subgraph B[Guest device]
  BV[Guest player view / Match]
 end
 BV -->|P2P semantic intents via Core| AR
 AR -->|P2P scoped state and committed results| BV
```

Conceptual runtime/data flow, not import graph. Host player view can use scoped reads without necessarily a second Game instance; 7.5 chooses. Remote peer is not authoritative. No dedicated server, separate app or mandatory worker. Both physical devices use Match and Core as applicable; signaling omitted. No transport QoS implied.

| Capability | Solo | Authority runtime | Host player view | Guest player view |
| --- | --- | --- | --- | --- |
| Full Game creation/step | Match direct | Yes | No independent step | No authority step |
| Submit semantic intent | Yes | Receives and admits | Yes | Yes |
| Game permission evaluation | Game | Game | Not independent | Not independent |
| Full trusted history maintenance | Eligible explicit owner | Internal eligible capability, policy-bound | No ordinary UI API | No |
| Recipient scoped state/events | Yes | Projects per participant | Read only | Read/apply allowed capability |
| Commit official shared result | Not shared | Full Game through Match | Observe | Observe |
| Authority assignment | Not applicable | Agreed creator device | No independent assignment | No |
| Transport init | No | Multiplayer only | Internal path chosen 7.5 | P2P |
| Local visual feedback | Yes | Not required of headless runtime | Yes | Yes |

Limited instance, if present, cannot submit/step baseline. Authority is not granted by data capability.

## 6. Mode matrix and conflict examples

| Case | Canonical owner decision | Client-visible result |
| --- | --- | --- |
| Sandbox both place in same occupied region | Game P2 FIFO, fresh geometry/permission/resource checks | accepted placement and other rejection as rules dictate |
| Both request control of same exclusive interface | Game participant/control binding arbitration | authorized binding only |
| Joint links two owners' constructions | Game construction/physics single graph and solver | coherent new graph/constraints |
| One connection breaks with alternate path | Game checks final connectivity; may retain group | no artificial split due to owner boundary |
| Bridge connection breaks | Game rebuilds affected groups and dependent bindings | old group retired, coherent new IDs/revisions |
| Motor shares supply with another machine | Game energy allocation/settlement and physical work | scoped actual values, no double grant |
| Arena both defeated on one tick | Game P9 objective checks same post-P8 facts; P11 commit | draw under existing candidate rule, not arrival-order winner |
| Link fails before outcome received | External status unknown; actual Game result if later recovered | no fabricated reject/win |
| Host unavailable with no surviving authority | External run unavailable/terminated under policy | no guest promotion or invented game result |

Concrete GDD/6.23 timing and rule parameters remain candidates. Examples are design scenarios, not tests run. Ownership, custody and control do not transfer authority. Sandbox does not become unlimited operational power. Arena equal configured construction budgets preserved.

```mermaid
sequenceDiagram
 participant H as Host player view
 participant R as Guest Match
 participant A as Authority Match
 participant G as Full Game
 H->>A: local semantic intent + current context
 R->>A: remote intent via admitted endpoint
 A->>A: shared admission policy, order eligible intents
 A->>G: submit semantic commands
 G-->>A: admission status
 A->>G: fixed logical step
 G->>G: P0–P11, domain validation, one coherent commit
 G-->>A: committed facts/results
 A-->>H: host scoped state and outcomes
 A-->>R: guest scoped state and outcomes
```

Exact ordering/tick assignment in 7.28; sequence not claim of local and remote packet arrival order or same-tick processing. A send or ACK is not Game admission or commit. Duplicate application effect prohibited; transport exactly-once not claimed.

## 7. Authority lifecycle

```mermaid
stateDiagram-v2
 [*] --> Preparing
 Preparing --> Agreed: compatible config and both confirm authority
 Preparing --> Terminated: fail or cancel
 Agreed --> Active: coherent initial state and required readiness
 Agreed --> Terminated: start fails
 Active --> Interrupted: connection or runtime interruption
 Interrupted --> Active: surviving same authority, successful re-admission and sync
 Interrupted --> Terminated: authority lost or recovery fails
 Active --> Terminated: normal finish or explicit exit
 Terminated --> [*]
```

Logical authority lifecycle only. Exact state names, readiness, timeouts, pause/continue and terminal handling 7.17–18/41–44. Invariant: no path assigns another device authority in same run. A logical authority whose browser/runtime died cannot be recovered from Guest Participant State. New match requires explicit fresh run. Distinguish normal committed Game result, unknown result after delivery failure, technical fault and external interruption. No guarantee that the two peers observe termination simultaneously; no split-brain prevention against maliciously modified clients.

## 8. Costs and latency — planning calculations

W2 candidate 300 components, fixed 60 Hz, Game p95 <=5 ms on target machine (5.21). A second full solver of equivalent workload would consume another comparable tick cost, but p95 values are not additive predictions; one full solver plus host rendering/encoding still needs profiling. Guest may avoid full simulation; exact Limited Game apply overhead unknown. At 60 Hz a tick interval is 16.67 ms; scheduling and rendering independent.

Illustrative guest feedback model: symmetric one-way link delay RTT/2, no retransmissions or queueing, periodic 10 Hz state publication, 60 Hz tick. Mean arrival-to-next-tick wait about 8.33 ms under uniform arrival; mean next snapshot wait about 50 ms under independent uniform phase (actual phases may be correlated). Approximate command-to-snapshot receipt RTT + 58.33 ms, before decode/render/interpolation. RTT 30/80/150/250 ms -> 88/138/208/308 ms rounded. This is not measured, not an accepted snapshot rate, not guaranteed latency or a host parity model. Direct local host path avoids physical link RTT, still incurs scheduling and presentation delay. Immediate UI feedback can be earlier but not authoritative result. 7.28/37–40 define actual policies and measures. 7.47 includes real payload accounting and bandwidth model.

## 9. Boundaries, alternatives and Blind adaptation

| Blind target | RP decision |
| --- | --- |
| Local Host on creator device | Adopt for P2P MVP |
| Dedicated Online Host | Excluded, no server app |
| Host/Client Match roles | Adopt logically; exact local execution 7.5 |
| Local Transport for host | Evaluate 7.5, not mandatory Solo |
| Full+Delta first version | Not implied; 7.30–32/47 |
| Limited local prediction | Not baseline; prove capability closure |
| Lag compensation from history | External policy candidate, 7.40 |
| Source-independent Game | Preserve fully |
| Host not protected against modified app | Explicitly preserve limitation |

Owner placement: apps/client/src/match existing session/runner/lifecycle/input/readModels plus authority responsibilities; no final new path until 7.50. Core neutral technical transport, injected Config, no SDK in Match. Game/Engine unchanged. No new import edge compared to 7.2.

Reconsider authority only on explicit demonstrated blocker. If bandwidth is excessive, first evaluate permitted representation/cadence/delta and actual transport; do not silently adopt distributed authority. If host performance is inadequate, profile work and execution context before adding simulation model. If fair competition is required beyond private casual scope, record that trusted infrastructure changes requirements; not solved by signatures or lockstep alone. If direct route fails, handle supported connection limitation and investigate allowed fallback, not change Game rules. No provider provisioning.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-AUTHR01 | Two runtimes accept competing authority for same run | Critical | 7.4/15/18/43 (11/13 where practical) | same run, dual start, reject conflicting declaration |
| NET-AUTHR02 | Initiator/participant/peer confused with authority identity | Critical | 7.4/13/15 (11/13 where practical) | role binding and repeated identity test |
| NET-AUTHR03 | Host UI bypasses normal semantic command path | Critical | 7.5/27/48 (11/13 where practical) | equivalent permissions and no direct mutation |
| NET-AUTHR04 | Game or Engine acquires network role dependency | Critical | 7.48/50;9/12 (11/13 where practical) | actual headless closure |
| NET-AUTHR05 | Guest command claims authoritative transform/hit/result | Critical | 7.21/27/35/45 (11/13 where practical) | reject wrong direction and untrusted result |
| NET-AUTHR06 | Two commands double debit or control same interface | Critical | 7.28/29 (11/13 where practical) | contested operation, one committed outcome |
| NET-AUTHR07 | Cross-owner solver split corrupts contact or constraint | Critical | 7.34;11/13 (11/13 where practical) | single world split/merge and collision oracle |
| NET-AUTHR08 | Topology and energy/automation facts published incoherently | Critical | 7.34/35/36 (11/13 where practical) | same boundary and closure |
| NET-AUTHR09 | Authority sends full hidden checkpoint or relation | Critical | 7.31/35/45 (11/13 where practical) | per-recipient scope and no native bytes |
| NET-AUTHR10 | Limited Game accidentally promoted or stepped with incomplete scope | Critical | 7.5/39/43 (11/13 where practical) | capability and recovery rejection |
| NET-AUTHR11 | Malicious host misrepresented as trusted referee | High | 7.4/40/45 (11/13 where practical) | explicit threat limitation, no ranking claim |
| NET-AUTHR12 | Host latency advantage makes Arena unusable | High | 7.28/40/47 (11/13 where practical) | measure both sides, distinguish commit and feedback |
| NET-AUTHR13 | Host main thread overloads projection and render | Critical | 7.5/47/51 (11/13 where practical) | inclusive p95 tick/frame, memory and queue |
| NET-AUTHR14 | Authority lost, guest invents winner or continuation | Critical | 7.42/43 (11/13 where practical) | host close and no result without committed evidence |
| NET-AUTHR15 | Old endpoint/run messages accepted on rejoin | Critical | 7.13/22/42 (11/13 where practical) | generation and rebinding scenarios |
| NET-AUTHR16 | Transport receipt mistaken for authoritative result | Critical | 7.23/29 (11/13 where practical) | drop before/after commit |
| NET-AUTHR17 | Disconnect leaves held control active indefinitely | Critical | 7.29/41 (11/13 where practical) | expiry and neutralization |
| NET-AUTHR18 | Game time driven by guest clock or packet gaps | Critical | 7.25/26/28 (11/13 where practical) | fixed logical tick, late and missing input |
| NET-AUTHR19 | Restore replays committed effects or stale notifications | Critical | 7.39/40/42 (11/13 where practical) | incarnation rebase and dedup |
| NET-AUTHR20 | Arena result inferred from missing scoped entity | Critical | 7.35/43 (11/13 where practical) | draw/defeat and unavailable scope separate |
| NET-AUTHR21 | Snapshot strategy treated as fixed by authority decision | High | 7.30/47/52 (11/13 where practical) | separate decision and budget |
| NET-AUTHR22 | Rapier deterministic variant assumed installed or full Game deterministic | High | 8/9/11/13 (11/13 where practical) | actual pin/features and continuation evidence |
| NET-AUTHR23 | No mandatory migration misread as no reconnect design | High | 7.42/43 (11/13 where practical) | surviving-authority recovery vs host loss |
| NET-AUTHR24 | Direct P2P, bandwidth or feasibility declared proven by design | Critical | 7.10/47/51;11/13 (11/13 where practical) | physical computers, actual loss/HOL and workloads |
| NET-AUTHR25 | Alternative fallback silently changes scope or cost | High | 7.47/52;8 (11/13 where practical) | explicit supersession and requirements trace |

All records open. NET-REQ and NET-PR risks remain separate; inherited physics/state/energy and TS-NTR risks stay at source. 7.51 maps risk IDs to scenario/oracle/owner and actual gate. No release acceptance.

## 11. Verification handoff

| Design assertion | Required evidence later |
| --- | --- |
| One authority for one run | Handshake conflicts, duplicated start, stale endpoint and host death; no accidental second commit |
| Same semantic permission for local and guest | Equivalent admitted intent sequence and domain results with both roles |
| Shared engineering consistency | Real Rapier merge/split/joint, cross-participant interaction, energy allocation, damage/arena outcome |
| Scope-safe views | Field/relationship/event inspection, wrong-recipient/hidden metadata negative fixtures |
| No full remote native restore | Capability tests, malformed remote payload rejected before native parser |
| Acceptable host/guest load | W1/W2/W3 actual tick, projection, decode/apply, frame, memory, queue and traffic |
| Fairness limitation understood | Host/guest latency measurement; explicit private casual trust model |
| Correct failure outcome | Lost receipt/result, input expiry, surviving-authority reconnect, no migration or invented winner |
| Game/Engine independence | AST, declaration, runtime closure, no transport in Solo |

25 numbered decisions, 25 risk records (19 Critical, 6 High). Authority selected under delegated design decisions; no runtime validation, exact protocol, rate, local execution/instance count or recovery timeout certified. Next 7.4 — Trust Model & Network Topology: roles, network paths, explicit threats, trust and capability boundaries. No code, installs, service activation or Blind mutation.
