# Rivet Paradox — Networking Requirements

## 7.1 — Networking Requirements

**Дата:** 2026-12-07.  
**Статус:** проектные требования; приняты в рамках согласованного плана и делегированного выбора решений; runtime evidence open.  
**Baseline:** djakuzi/build-and-break, main, 77b8372b6955fd342126e5c2d1af624cd608c4cd.  
**Plan:** [00-networking-plan.md](00-networking-plan.md), commit 4fdedc8d0e38b403a85aeaeafcf93b2b105215bf.  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.  
**Technology reference:** Trystero tag 0.27.0, commit 8d3f57ef42c3d622840eec479784c99deeeb2d05.

## 1. Sources and method

Re-read [Project Plan](../00-project-plan.md), [MVP](../02-game-design/17-mvp.md), [Game Modes](../02-game-design/14-game-modes.md), [Session & Lobby](../04-ui-ux/04-session-and-lobby.md), [Technical Requirements](../05-tech-stack/01-technical-requirements.md), [Target Platform](../05-tech-stack/02-target-platform.md), [Networking TS](../05-tech-stack/17-networking-technologies.md), [Performance](../05-tech-stack/21-performance-and-deployment.md), [Participant Projections](../06-architecture/27-participant-state-and-external-projections.md), [Match](../06-architecture/33-match-and-session-architecture.md), [Architecture Review](../06-architecture/42-architecture-review.md) at the baseline. Use earlier stage7 preliminary research for broader source context. Explicit 6.42 reconciliation controls conflicting shorthand. Read [Blind Match Flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md). Rechecked pinned [Trystero peer.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer.ts#L484-L490): default data channel without per-action QoS. Not a complete SDK review; 7.8–12 perform it. No current external provider availability/terms or practical measurements certified.

Requirements classes: MUST = previously approved scope/invariant or necessary safety/correctness condition; TARGET = provisional quantitative goal; CANDIDATE = alternative requiring later selection; OUT = excluded/deferred in current scope. Design acceptance does not mean executable implementation. This document selects requirements, not wire schema, host role, transport fallback, scheduling or exact thresholds.

## 2. Decision register

| ID | Topic | Requirement direction |
| --- | --- | --- |
| NET-REQ01 | Scope | MVP modes, not a generic multiplayer framework |
| NET-REQ02 | Platform | Desktop web and static deployment |
| NET-REQ03 | Solo | Direct standalone execution |
| NET-REQ04 | Infrastructure | No mandatory accounts or paid services |
| NET-REQ05 | Independence | Source-agnostic Game and Engine |
| NET-REQ06 | Ownership | Separate technical and domain truth |
| NET-REQ07 | Authority | One coherent outcome under chosen model |
| NET-REQ08 | Identity | Bounded private session and seat identity |
| NET-REQ09 | Lobby | Real readiness and compatible start |
| NET-REQ10 | Compatibility | Explicit version and capability checks |
| NET-REQ11 | Commands | Semantic intent only |
| NET-REQ12 | Results | Commit-based command outcomes |
| NET-REQ13 | Timing | Independent time domains |
| NET-REQ14 | State | Participant-scoped synchronization |
| NET-REQ15 | Topology | Atomic structural and physics observations |
| NET-REQ16 | Gameplay | Preserve gameplay semantics across network |
| NET-REQ17 | Sync alternatives | Choose simplest feasible synchronization |
| NET-REQ18 | Responsiveness | Visual responsiveness without invented simulation |
| NET-REQ19 | Delivery | Explicit message-class semantics |
| NET-REQ20 | Recovery | Explicit interruption and safe rejoin |
| NET-REQ21 | Security | Untrusted external data and least disclosure |
| NET-REQ22 | Resources | Bounded costs and measurable budgets |
| NET-REQ23 | Diagnostics | Observable failures without misleading UX |
| NET-REQ24 | Evidence | Design acceptance versus runtime evidence |

## 3. Decisions and acceptance gates

### 7.1.1. Scope — MVP modes, not a generic multiplayer framework (NET-REQ01)

Alternatives: A. Solo only; B. arbitrary multiplayer; C. one shared experience for every mode; D. fixed two-player network scope plus direct Solo.

**Принято:** Preserve Solo Sandbox, shared Sandbox for two and Battle Arena 1v1. Both remote computers must be able to interact with the same logical world through supported connectivity. No new gameplay, mandatory bots, matchmaking, spectator, dedicated server, persistent online world or late join requirement. Fixed roster at Game creation; reconnect is restoration of an existing participant, not arbitrary new membership.

Основания: GD-MVP01/15/18; GD-GM07; ARCH-MATCH02; MVP-AC03–05,12.

Verification gate: 7.3/7.13–18: mode/role matrix; later real two-machine play, same shared outcome.

### 7.1.2. Platform — Desktop web and static deployment (NET-REQ02)

Alternatives: A. native apps; B. mandatory platform bridge; C. dedicated web backend; D. ordinary HTTPS desktop browser.

**Принято:** Preserve desktop browser, keyboard/mouse, Windows/macOS primary; Linux secondary, Chromium/Gecko primary, WebKit secondary per TS-TP. WebRTC capability and secure-context checks only in multiplayer path; no required installation, browser extension, mobile app, SAB or cross-origin isolation. Static GitHub Pages base-path safe. Unsupported multiplayer does not block Solo.

Основания: TS-TP01–04/06/09–12/15–16; MVP-AC01/02.

Verification gate: 7.7/7.48/7.51; later browser matrix and static build, capability failure UX.

### 7.1.3. Solo — Direct standalone execution (NET-REQ03)

Alternatives: A. network every game; B. mandatory loopback; C. direct Game capability.

**Принято:** Solo creates Full Game and runs its fixed steps via existing Match coordinator; no room, protocol, transport, relay, ICE or connection init, no second participant after resources ready. Cold-cache offline startup is not guaranteed. Remote failure must not block new Solo after orderly cleanup. No obligation to lazily load code versus runtime initialization until bundle analysis, but actual network side effects forbidden.

Основания: TS-NT03/04; ARCH-MATCH03; ARCH-REV02; MVP-AC03.

Verification gate: 7.5/7.48/7.51: network spy and offline-ready Solo start, play, restart, leave.

### 7.1.4. Infrastructure — No mandatory accounts or paid services (NET-REQ04)

Alternatives: A. mandatory backend; B. mandatory TURN; C. conditional free direct P2P.

**Принято:** No account, own mandatory backend, dedicated game server, server database, recurring infrastructure charge or frontend secrets. One player device may run authority. External public signaling/STUN permitted subject to terms and feasibility; do not promise direct connection for all NATs. TURN is reserve only, no provisioning, billing or credential service in this stage. Failure is explicit supported-route limitation, not silent removal of multiplayer.

Основания: Project Plan; TS-NT01/05–08/18–20; MVP-AC14.

Verification gate: 7.8–10/7.47: terms, endpoint inventory, cost model, fallback disposition; actual route matrix later.

### 7.1.5. Independence — Source-agnostic Game and Engine (NET-REQ05)

Alternatives: A. Game network service; B. SDK state in Game; C. external integration.

**Принято:** Game owns semantic participant, command admission and execution, rules, logical ticks, state, events and controlled history. It must not import or encode peer/room/session/network role, transport, ACK, clock offset, network prediction or recovery policy. Engine stays technical and headless; Client cannot directly import Engine. External layers use public @game only; no direct ECS, Rapier, FIFO, component or resource mutation. No source-specific gameplay rule branches.

Основания: TS-TR03; TS-NT03; ARCH-REV02/04; MVP-AC13.

Verification gate: 7.2/7.48/7.50: allowed graph; later AST/type/runtime closure including negative fixtures.

### 7.1.6. Ownership — Separate technical and domain truth (NET-REQ06)

Alternatives: A. global NetworkManager; B. duplicate Game rules; C. owner-local state.

**Принято:** Game owns domain truth; Match owns coordination, session, external admission, command routing and synchronization policy; Core owns neutral technical transport; Presentation owns visual output; App owns user flows and read projections; Bootstrap composes. Exact files/ports later, no top-level package assumed. One writer per fact in each instance; external roles must not override Game semantic permission checks.

Основания: ARCH-MATCH01/07/21; ARCH-REV02; ARCH-PROJ01.

Verification gate: 7.2/7.5/7.48/7.50: owner and dependency matrix, no reverse import.

### 7.1.7. Authority — One coherent outcome under chosen model (NET-REQ07)

Alternatives: A. Lockstep; B. distributed ownership; C. host authority; D. hybrid; evaluate 7.3.

**Принято:** Require unambiguous committed outcomes, consistent shared topology and conflict resolution for both modes. Model not selected in 7.1: host-authoritative is preliminary candidate, not an accepted model. Compare cost, fairness, malicious host, recovery and physics determinism; no assumed cross-platform bitwise Rapier determinism. Initiator, endpoint, participant, and authority are distinct.

Основания: ARCH-MATCH02/17/18; ARCH-REV07; GD-MVP15.

Verification gate: 7.3–5: explicit alternative matrix and failure constraints, later concurrent commands and result convergence.

### 7.1.8. Identity — Bounded private session and seat identity (NET-REQ08)

Alternatives: A. trust message participantId; B. use peer ID as Game ID; C. external binding.

**Принято:** Temporary private session, at most two admitted semantic participants. Display name is not authentication; invite, endpoint, user, session generation and participant identities separate. Require admission before gameplay, reject third seat and stale/duplicate endpoint including multiple tabs. Membership, ownership and permission remain separate. Exact entropy/format/mapping/reuse later.

Основания: UX-SL01/03/04/06; TS-NT09/10; ARCH-MATCH04/05.

Verification gate: 7.13–15/7.45: third peer, spoof, old endpoint, conflicting tabs, invitation misuse.

### 7.1.9. Lobby — Real readiness and compatible start (NET-REQ09)

Alternatives: A. UI navigation means started; B. start on RTC open; C. confirmed configuration.

**Принято:** Room create/join by code or link, initiator manages allowed configuration, both readiness confirmations tied to exact revision; meaningful change invalidates both. Connection, admission, lobby, gameplay readiness, Arena phase and local menu are distinct. Start only after compatible accepted roster, validated configuration, required resources and coherent initial state; failed/cancelled start releases resources. No automatic rematch or room persistence promise.

Основания: UX-SL02/05–09/13/14; ARCH-MATCH04–06; GD-GM09.

Verification gate: 7.14–18: changed config, incompatible build, cancel during start, delayed/duplicate ready.

### 7.1.10. Compatibility — Explicit version and capability checks (NET-REQ10)

Alternatives: A. same app name sufficient; B. rely on SDK wire; C. explicit game protocol compatibility.

**Принято:** Independently identify application protocol, compatible rules/schema, catalog/world/config references and transport capability. Fail before unsafe operations if incompatible; do not assume cross-version migration or hidden fallback. Candidate TS6.0.3, Zod4.6.7 and Trystero0.27.0 remain prior pins, not installed or validated runtime facts.

Основания: TS-NT02/13; ARCH-REV07; ARCH-PROJ19.

Verification gate: 7.8/7.16/7.20–21: mismatched schema/catalog/build, malformed envelope; explicit compatibility error.

### 7.1.11. Commands — Semantic intent only (NET-REQ11)

Alternatives: A. remote transforms as truth; B. sender grants own permission; C. route semantic Game commands.

**Принято:** Both players use common gameplay rules. Transport origin bound to admitted participant outside Game; Game evaluates permission, validity and current context. Never trust raw peer-reported gameplay result or modify internal domain data. Continuous control and discrete action have distinct semantics, including short press/release, focus loss and expiry. No raw device events as network game commands.

Основания: ARCH-MATCH08–10; TS-NT03/15/16; GD-MVP03–05.

Verification gate: 7.27–29: unauthorized action, contested part, short input, neutralization and no double debit.

### 7.1.12. Results — Commit-based command outcomes (NET-REQ12)

Alternatives: A. send succeeded means built; B. ACK means success; C. distinct delivery/admission/commit outcome.

**Принято:** Differentiate local intent acceptance, queued send, local send completion, remote receive, protocol validation, Game admission, Game execution, P11 commit, terminal result and UI delivery. Expected rejection distinct from technical fault or unknown result; duplicate delivery never creates another committed effect. No automatic new command when original outcome unknown. A postcommit notification failure cannot undo a successful Game tick.

Основания: ARCH-REV05/08; ARCH-MATCH09/15/18; UX-SL11.

Verification gate: 7.22–23/7.29: drop receipt/result separately, retry duplicate identity, disconnect around commit.

### 7.1.13. Timing — Independent time domains (NET-REQ13)

Alternatives: A. network drives physics; B. render drives physics; C. fixed logical tick with external scheduling.

**Принято:** Game advances fixed explicit logical ticks; initial 60 Hz simulation candidate, rendering 60 FPS Target candidate, network snapshot/input rate and clocks separate. External scheduling debt does not invent committed ticks. Network messages use appropriate mapped time/freshness, not trusting peer time. No gameplay speed adjustment just to match network throughput. Clock offset and RTT estimates not authority.

Основания: TS-TR07; ARCH-REV05; TS-PD12; Blind match-flow.

Verification gate: 7.25–26/7.37: 0/multiple ticks per frame, jitter, skew, stalled callback, no duplicated action.

### 7.1.14. State — Participant-scoped synchronization (NET-REQ14)

Alternatives: A. full world to everyone; B. raw native checkpoint; C. permitted semantic DTO.

**Принято:** Project scoped state and events at coherent boundary by Game-owned availability. Limited instance may initialize/read/apply available state; no default step or executable commands unless sufficiency proved. Network Full Snapshot is full for recipient scope, not full Game State or Game Snapshot. No native Rapier snapshot from untrusted peer, no hidden allocators/FIFO or arbitrary state setter. Match chooses freshness; Game validates semantic replacement.

Основания: ARCH-PROJ01–06/09–12/15/18–20; ARCH-REV04; TS-NTR05.

Verification gate: 7.30–36: non-disclosure and scope closure, malformed input, old revision, safe replacement.

### 7.1.15. Topology — Atomic structural and physics observations (NET-REQ15)

Alternatives: A. independent part transform streams; B. remote recomputes topology from fragments; C. coherent semantic boundary.

**Принято:** Preserve semantic EntityId, ConnectionId, RigidGroupId and representation/topology revisions. Publish coherent committed P11 observation, including topology, relevant bindings/poses/velocity and permitted dependent energy/signal/damage facts. No half old/half new graph; no use of ECS eid, Rapier handle or Three object identity. Group pose + local transform optimization only with authorized complete facts. Availability loss is not destruction.

Основания: ARCH-REV05; ARCH-PROJ06–08; 6.16–21; MVP-AC06–09.

Verification gate: 7.33–36: split/merge, moving constraints, destruction, simultaneous editing, missing reference.

### 7.1.16. Gameplay — Preserve gameplay semantics across network (NET-REQ16)

Alternatives: A. replicate only character positions; B. duplicate rules in protocol; C. transmit approved outcomes.

**Принято:** Shared construction, vehicles, energy, signals, automation, combat, damage, anomalies, modes, resources and Blueprint placement use same Game operations. Local Blueprint library is not an implicit remote persistence service. Network may carry approved portable descriptions/intent; authority validates actual placement, IDs and costs. Preserve Arena result rules; transport failure cannot fabricate victory or defeat.

Основания: GD-MVP05–17; ARCH-REV03/04; MVP-AC05–12.

Verification gate: 7.34–35/7.43: integrated engineering and arena scenarios, exact cost, shared result.

### 7.1.17. Sync alternatives — Choose simplest feasible synchronization (NET-REQ17)

Alternatives: A. Full only; B. Full+Delta; C. event/input; D. hybrid.

**Принято:** Evaluate Full first as hypothesis, not mandate. Need initial complete scoped state and explicit recovery of coherent state; wire strategy, periodic rate, Delta and compression chosen from measured/estimated budget and correctness. If Delta chosen, reconstruct complete validated Participant State against confirmed baseline outside Game. Game History, Network History, Command History, Interpolation Buffer, Prediction History, Presentation State and Blueprint separate.

Основания: ARCH-PROJ10–11; ARCH-REV04; TS-PD12; Blind match-flow.

Verification gate: 7.30–32/7.36/7.47: compare models, lost base, bounded memory, no Delta logic in Game.

### 7.1.18. Responsiveness — Visual responsiveness without invented simulation (NET-REQ18)

Alternatives: A. mandatory whole-world prediction; B. no UI feedback until remote result; C. separate presentation and domain truth.

**Принято:** Require immediate local feedback of intent/processing where truthful and visually stable remote observations; interpolation candidate, extrapolation/prediction/reconciliation/lag compensation/rollback optional after proof. Do not execute limited Game with missing data, use hidden facts, mutate authority from visual smoothing or claim latency parity. Measure both host and guest response and fairness.

Основания: ARCH-PROJ12–14; ARCH-MATCH15/17; UX feedback; Blind match-flow.

Verification gate: 7.37–40: topology discontinuity, jitter, missing scope, latency/fairness evidence.

### 7.1.19. Delivery — Explicit message-class semantics (NET-REQ19)

Alternatives: A. assume makeAction creates channels; B. reliable everything regardless of congestion; C. requirements-first capabilities.

**Принято:** Specify per message class whether ordered, reliable, replaceable, deadline-bound, recoverable, idempotent and permitted in current state. Required discrete outcomes cannot silently disappear; obsolete observations should not crowd out fresh ones. Trystero pinned peer.ts creates one default data channel, so action names are not QoS guarantees. Select transport only after matching actual capabilities, with Raw WebRTC/PeerJS reserve as prior stage5.

Основания: TS-NT01/11–14; TS-NTR03.

Verification gate: 7.6–12/7.19–24/7.47: HOL, congestion, cancellation, message loss and compatibility.

### 7.1.20. Recovery — Explicit interruption and safe rejoin (NET-REQ20)

Alternatives: A. infinite automatic retry; B. immediate victory on disconnect; C. bounded explicit state machine.

**Принято:** Distinguish signaling, ICE, endpoint connection, admitted session, active match, interrupted, faulted and closed. Require bounded waits, stale callback/connection rejection, input expiry and explicit outcome. Rejoin to existing surviving session candidate; exact pause/timeout policy, migration and reconnect scope chosen 7.41–44. No guarantee after host/browser death; no replay of unknown commands or locally fabricated authoritative result.

Основания: UX-SL10–13; TS-NT16; ARCH-MATCH18/19; ARCH-REV08.

Verification gate: 7.41–44: transient drop, peer replacement, host loss, background/unload and cleanup.

### 7.1.21. Security — Untrusted external data and least disclosure (NET-REQ21)

Alternatives: A. encryption means trust; B. TypeScript cast; C. bounded validation and semantic authorization.

**Принято:** Treat all peer data as untrusted. Validate size, structure, finite values, allowed type/state/identity before expensive processing, Game semantic check after protocol admission. Protect invite secret and avoid logging credentials, SDP or sensitive IP metadata by default; document direct P2P privacy limits. No guarantee of honest player-host, full anti-cheat or trusted rank. No client secret, permanent TURN key or hidden-state transmission.

Основания: TS-TR16; TS-NT09/13/15/17; ARCH-PROJ02–06/19.

Verification gate: 7.45–46: malformed/flood/replay, unauthorized data and privacy inspection.

### 7.1.22. Resources — Bounded costs and measurable budgets (NET-REQ22)

Alternatives: A. unbounded buffers; B. treat estimates as hard verified limits; C. candidate budgets with explicit evidence.

**Принято:** Carry W1=100, W2=300, W3=600 stress components; W2 steady app payload <=64 KiB/s per direction per peer, burst <=256 KiB per 1s excluding separately admitted bulk; aggregate pending outbound <=256 KiB, concurrent bulk receive <=4 MiB, Game History <=32 MiB retained candidate. Connection setup p95 <=15s on measured available routes. Separate application bytes, wire overhead, retransmits, pending send, retained/copy peak and CPU. Candidate numbers not measured or immutable; changing requires documented evidence and impact, not silent drops.

Основания: TS-PD12; TS-NT14; 6.26; stage5 budget.

Verification gate: 7.24/7.47: model rates and size, queue age, peak copies, throughput; 11/13 measured tests.

### 7.1.23. Diagnostics — Observable failures without misleading UX (NET-REQ23)

Alternatives: A. generic connected boolean; B. expose raw SDK everywhere; C. scoped status and safe metrics.

**Принято:** Distinguish connection availability, session readiness, Game lifecycle, command outcome and presentation health. Report factual failures, unknowns and actionable retry/exit; no fake success. Metrics include setup time, success denominator, RTT/jitter estimate, payload/wire bytes where available, queue age/high-water, disconnects, resync, commit/feedback latency; unknown is not zero. No mandatory external telemetry.

Основания: UX-SL10–13; TS-NT17; ARCH-MATCH15/18; 6.39.

Verification gate: 7.11/7.46/7.48: diagnostics contract, failure mapping, redaction and no silent overflow.

### 7.1.24. Evidence — Design acceptance versus runtime evidence (NET-REQ24)

Alternatives: A. mock proves P2P; B. LAN proves NAT; C. staged evidence.

**Принято:** Use Vitest/fast-check for protocol and property tests, Playwright separate contexts for browser integration, controlled transport for delay/loss/reorder/duplication; native RTC diagnostics and two physical computers across independent networks for actual routes. HTTP throttling does not establish WebRTC loss semantics. Keep all inherited critical risks open until appropriate evidence; Stage8 plan tests, Stage11 authorized checks/production, Stage12 source audit, Stage13 testing, Stage15 release. No prototypes, dependency installs, infrastructure activation or code in Stage7.

Основания: TS-NT19/20; ARCH-REV09/10/12; 6.39.

Verification gate: 7.51/52: trace test oracle, environment, future gate; no runtime claim.


## 4. Mode and capability matrix

| Requirement | Solo Sandbox | Shared Sandbox | Battle Arena 1v1 |
| --- | --- | --- | --- |
| Participants | 1 | 2 | 2 |
| External private session | No | Required | Required |
| Code/link and admission | No | Required | Required |
| Game rule source | Full Game | Same Game rules | Same Game rules, Arena configuration |
| Simulation authority | Direct full instance | Selected 7.3 | Selected 7.3 |
| Initial scoped read | Local | Required | Required |
| Commands and committed outcomes | Direct | Shared | Shared |
| Shared construction/physics | Local | Required | Required per mode restrictions |
| Result semantics | Game mode | Game mode | Game-defined victory/defeat/draw |
| Disconnection policy | Not applicable | 7.41–44 | 7.41–44; no invented result |
| Network init | Forbidden | Required on multiplayer intent | Required on multiplayer intent |
| Separate AI opponent | Not required | Not required | Not required |

Session state and Arena phase are independent. Same mode and rules API across participants, not necessarily identical information. No dynamic admission to already-running Game roster baseline.

## 5. Conceptual boundaries (not final public signatures)

```mermaid
flowchart TD
 App --> Match
 Match --> Game
 Match --> Core
 Match --> Presentation
 Game --> Engine
 Core --> Transport[External transport capability]
```

Simplified subset of existing allowed graph; other previously allowed edges remain unchanged. No new layer or package selected. Match orchestrates semantic intents, external admission and synchronization. Core has no Game rules or participant authorization. Presentation consumes approved observations; App never receives raw mutable Game or SDK objects. Candidate logical contract flow (not TypeScript names, no source files):

| Port direction | Input | Output | Boundary condition |
| --- | --- | --- | --- |
| App to Match | Create/join/ready/start/leave, semantic intent | Read status, local acceptance or explicit rejection | No room SDK exposed |
| Match to Core | Endpoint/transport request, bounded bytes | Delivery status, incoming bytes, diagnostics | No claim of Game execution |
| Match to Game | Semantic config/command, allowed apply request | Scoped state/events, admission and results | Public API only, valid context |
| Match to Presentation | Owned observation/effect | Visual feedback | Never writes authority |

```mermaid
sequenceDiagram
 participant A as App
 participant M as Match
 participant T as External transport
 participant R as Authoritative integration
 participant G as Game
 A->>M: semantic intent
 M->>T: admitted outgoing request
 T->>R: deliver
 R->>R: validate sender / generation / payload
 R->>G: submitCommand
 G-->>R: admission status
 R->>G: step at logical boundary
 G-->>R: committed result or explicit failure
 R-->>M: result / permitted state
 M-->>A: factual outcome
```

Sequence shows remote path generically, not a chosen authority role or final protocol. Expected rejection may terminate earlier. Transport completion, remote receipt, Game admission, commit and result observation are distinct. Local Solo bypasses T/R network path.

## 6. Quantitative requirements and measurement

| Target (candidate) | Unit/scope | Measurement / interpretation |
| --- | --- | --- |
| Simulation 60 Hz | logical ticks/s | committed ticks, not transport cadence |
| Rendering 60 FPS | Target foreground | frame pacing, independent of simulation |
| W1 / W2 / W3 | 100 / 300 / 600 components | W3 stress, not promised support ceiling |
| Steady payload | <=64 KiB/s direction/peer W2 | app payload, sample interval recorded |
| Burst | <=256 KiB / 1s | excluding separately admitted bulk |
| Pending outbound | <=256 KiB aggregate | retained app queue, transport buffer separately |
| Concurrent bulk receive | <=4 MiB | admitted aggregate; temporary decode copies separately |
| Game history | <=32 MiB retained | independent from network/presentation history |
| Setup | p95 <=15 s | available tested routes; success ratio and sample count separately |
| Impairment matrix | RTT 30/80/150/250 ms; jitter 0/20/50 ms; loss 0/1/3/5% | controlled adapter semantics vs actual WebRTC; not guaranteed acceptance at every combination |

Arithmetic example only: 64 KiB/s × 3600 = 225 MiB/h in one direction; symmetric payload 450 MiB/h. For N=300, 64 B per component + 256 B envelope = 19,456 B (19 KiB); at 10 Hz = 190 KiB/s, 668 MiB/h rounded. This is hypothetical partial state, excluding structural/functional records, commands, framing, retransmits and copies. It illustrates the need to evaluate representation/cadence before choosing Delta, not a measured capacity. W2 budget applies to total relevant payload, not just snapshots. Use 7.47 for exact candidate message sizes, traffic and memory models. Never silently omit required facts to fit a number.

## 7. Blind adaptation and deferred choices

| Blind evidence | RP requirement / adaptation |
| --- | --- |
| match-flow: Match/Host separated; Game unaware of transport | Preserve separation; authority model chosen 7.3 |
| Local Transport for host client | Candidate for multiplayer symmetry/testing only; direct Solo required |
| Full+Delta first implementation | Compare Full-only, Delta and hybrid using engineering-state budget |
| Local prediction on limited instance | Do not assume step or admission; sufficient facts must be proven |
| 60 Hz simulation, 20–30 Hz snapshots candidate | RP network rates separately derived |
| Scoped snapshots/events and recovery | Preserve scope and separate histories; reconnect details later |
| Bluetooth/LAN/Online Host | Do not inherit platforms or mandatory server |
| Match not implemented; mock lobby | Design reference only, no runtime evidence |

Open choices: 7.3 authority; 7.5 execution/local transport and local view instance; 7.6–12 adapter/QoS and infrastructure; 7.13–18 identity, invite, admission and start; 7.19–24 protocol; 7.25–29 clocks/command rates; 7.30–36 state strategy, topology and recovery; 7.37–40 responsiveness; 7.41–44 failure/rejoin/migration; 7.45–47 limits/security/budgets. No decision here requires prediction, reconciliation, rollback, migration, compression or Delta. No source layout modifications; 7.50 extends 6.41 only after owner/contract design. Docs only.

## 8. Acceptance trace (all runtime evidence open)

| Existing criterion | Network requirement / later design | Future evidence |
| --- | --- | --- |
| MVP-AC01/02 | NET-REQ02/04 | static supported browser build, HTTPS deployment 9/14/15 |
| MVP-AC03 | NET-REQ03/05 | Solo with resources available and no RTC/relay 11/13 |
| MVP-AC04 | NET-REQ01/04/08/19/20 | two physical computers on supported routes 11/13 |
| MVP-AC05 | NET-REQ07/11/12/14–16 | both interact with shared world and coherent results 11/13 |
| MVP-AC06–09 | NET-REQ15/16 | controllable construction, energy/signals, damage and split 11/13 |
| MVP-AC10 | NET-REQ16 | Blueprint roundtrip and remote placement with valid new IDs/cost 11/13 |
| MVP-AC11 | NET-REQ05/14/17 | trusted full checkpoint + independent scoped update 11/13 |
| MVP-AC12 | NET-REQ07/12/16/20 | actual Arena result under ordinary and interruption paths 11/13 |
| MVP-AC13 | NET-REQ05/06 | source/declaration/runtime independence 9/12/13 |
| MVP-AC14 | NET-REQ04/21 | no account/paid dependency; terms and connectivity limits 13/15 |

Future verification matrix: same computer separate Browser Contexts; two physical computers LAN and different home networks; mobile/CGNAT, VPN and restrictive firewall; partial/total relay failure; ICE failure; third endpoint and tabs; mismatched versions; duplicate/stale/invalid messages; latency/jitter/loss; queue overload and lost base if applicable; disconnect/rejoin and host loss; hidden tab/focus/unload; concurrent construction, merge/split and malformed graph; soak, repeated session cleanup; no network init Solo. 7.51 defines explicit scenario, oracle, tolerance, tools and limitations. Local tests and real network tests cannot substitute for one another.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-REQR01 | Required remote play silently reduced to Solo | Critical | 7.1/7.3/7.52; 11/13 | MVP-AC04/05 shared Sandbox and Arena on two physical computers |
| NET-REQR02 | Solo initializes relay/RTC or mandatory loopback | Critical | 7.5/7.48; 11/13 | network side-effect spy during Solo and offline-ready play |
| NET-REQR03 | Mandatory external account/backend/payment introduced | Critical | 7.9/10/47; 13/15 | terms/cost/credential evidence and no-account setup |
| NET-REQR04 | Restrictive NAT prevents direct route | Critical | 7.10/47/51; 11/13 | different ISP, CGNAT, VPN, firewall route matrix and explicit failure |
| NET-REQR05 | Public signaling outage/terms/rate restriction | Critical | 7.9/47; 11/13 | pinned relay review, partial/total outage and lawful limits |
| NET-REQR06 | Transport roles or SDK leak into Game/Engine | Critical | 7.2/48/50; 9/12 | allowed graph and source/type/runtime negative tests |
| NET-REQR07 | Duplicate gameplay authority or rule writer | Critical | 7.3/5/48; 11/12 | single committed result and no rule bypass |
| NET-REQR08 | Third endpoint, spoof or stale generation occupies seat | Critical | 7.13–15/45; 11/13 | third peer/multi-tab/rejoin/sender binding |
| NET-REQR09 | Lobby readiness tied to stale config or fake connection success | Critical | 7.17/18; 11/13 | revision changes, failed start, delayed ACK |
| NET-REQR10 | Incompatible rules/catalog state applied | Critical | 7.16/21/36; 11/13 | mismatch rejects before mutation |
| NET-REQR11 | Receipt ACK mistaken for committed result | Critical | 7.23/29; 11/13 | loss between admission/commit/result, unknown UI status |
| NET-REQR12 | Duplicate discrete effects or double resource debit | Critical | 7.23/28/29; 11/13 | duplicate identity under retry and lost result |
| NET-REQR13 | Stuck controls after disconnect/background | Critical | 7.29/41/44; 11/13 | held action expires and focus loss neutralizes |
| NET-REQR14 | Independent clocks or catch-up violate Game tick | Critical | 7.25/26; 11/13 | skew, debt, 0/multiple ticks and commit counts |
| NET-REQR15 | Hidden facts/relations/native checkpoint leaked | Critical | 7.31/35/45; 11/13 | recipient schema, scope closure, redaction, no native restore |
| NET-REQR16 | Limited execution with missing required facts | Critical | 7.39/48; 11/13 | unsupported step/commands rejected before mutation |
| NET-REQR17 | Part graph and physical representation from mixed revisions | Critical | 7.33–36; 11/13 | atomic merge/split and reference closure |
| NET-REQR18 | Stale snapshot or missing Delta base corrupts view | Critical | 7.32/36; 11/13 | drop/reorder/base loss, validated full recovery |
| NET-REQR19 | Reliable stream congestion delays essential commands | Critical | 7.12/24/47; 11/13 | queue age, bulk/HOL, latency under loss |
| NET-REQR20 | Oversized or malformed payload exhausts resources | Critical | 7.21/24/46; 11/13 | early size/shape/rate limits and peak memory |
| NET-REQR21 | Host advantage or dishonest host mistaken for fair competition | High | 7.4/40/45; 13 | explicit threat model and compare host/guest response |
| NET-REQR22 | Reconnect replays unknown operation or fabricates match result | Critical | 7.42/43; 11/13 | disconnect around commit, authority lost, stale connection |
| NET-REQR23 | Budget hypothesis claimed as measured capacity | High | 7.47/52; 11/13 | separate calculated vs observed, W1–W3, both directions |
| NET-REQR24 | Diagnostics expose secrets or misreport failure | High | 7.46/48; 11/13 | redaction, unknown metrics and correct user status |
| NET-REQR25 | Mock or LAN success mistaken for external connectivity proof | Critical | 7.51/52; 13 | physical computers, multiple networks and native stats |
| NET-REQR26 | Scope drift into code, prototype or infrastructure work | High | 7.52/8 | document-only diff, explicit authorization for future work |

All records open. Inherited TS-NTR01–05, ARCH-MATCHR01–04, ARCH-PROJR01–04 and ARCH-REVR02/04 remain tracked at source; this register does not close or deduplicate them. 7.51/52 will map specific inherited risk IDs to verification objectives. Critical records are potential blockers, not measured failures.

## 10. Completion and next step

24 numbered decisions, 26 risk records (22 critical, 4 high). Design requirement baseline and trace established; no code or test execution. Owner delegated design decisions without repeated approval; preserve mandatory scope, avoid new costs and document conflicts and explicit supersession. This document does not resolve actual network feasibility, select authority, choose protocol or certify provider terms. Next: 7.2 — Networking Architecture Principles. Completion of this substep requires saved-content and diff verification.
