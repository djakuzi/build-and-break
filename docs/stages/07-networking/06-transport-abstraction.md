# Rivet Paradox — Transport Abstraction

## 7.6 — Transport Abstraction

**Дата:** 2026-12-07.  
**Статус:** neutral transport design baseline; concrete SDK mapping and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main, eef95f766f19beee4f948b8b1999d7fef180ba73.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Principles](02-networking-architecture-principles.md); [Trust](04-trust-model-and-network-topology.md); [Execution](05-network-execution-architecture.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.

## 1. Sources and method

Re-read [5.17 Networking](../05-tech-stack/17-networking-technologies.md), [6.4 Ownership](../06-architecture/04-contracts-and-ownership.md), [6.28 Core](../06-architecture/28-client-core-and-platform.md), [6.41 Structure](../06-architecture/41-complete-project-structure.md), 7.1/2/4/5 and plan at baseline. Blind [Core flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/core-flow.md) defines tool/adapter convention; [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) is target design, Local Transport common protocol, not actual network implementation.

Pinned Trystero 0.27.0 source inspected: [types.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts), [peer.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer.ts), [peer-transport.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer-transport.ts), [actions.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/actions.ts), [action-wire.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/action-wire.ts). Focused findings: peer.ts line 485 creates one default data channel; internal bufferedAmount/drain and SCTP maxMessageSize used in peer-transport; action-wire line 57 defaultMaxReceiveBytes = 256 MiB, configurable internal bounds, fragmentation and receive reservations; public Room ready, makeAction, getPeers, onPeerJoin/Leave, leave, MessageAction send/onReceive/onMessage with signal/target; base Room contract lacks explicit per-peer close. No proof of public plugin eviction, exact send settlement, external visibility of native bufferedAmount or all configuration reachability. Full 7.8 audit required. No runtime tests.

Public references reviewed 2026-12-07: [RFC 8831](https://www.rfc-editor.org/rfc/rfc8831.html), [MDN RTCDataChannel](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel), [send](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/send), [bufferedAmount](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmount), [bufferedAmountLowThreshold](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmountLowThreshold). Native channel supports ordered/unordered and reliable/partial reliability, local buffering and message-size restrictions; these do not establish Trystero public capabilities. No current service availability or provider approval claim.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-TR01 | Scope and placement | Generic transport tool, not Game networking framework |
| NET-TR02 | Two-level resource model | Connector/room lease separate from endpoint |
| NET-TR03 | Public transport contract | Byte message boundary and explicit capabilities |
| NET-TR04 | Identity and origin | Opaque endpoint instance, observed source |
| NET-TR05 | Delivery capabilities | Advertise actual modes and limitations |
| NET-TR06 | Send admission | Synchronous bounded offer and asynchronous local settlement |
| NET-TR07 | Receive ownership | Pull bounded queue with deferred notification |
| NET-TR08 | Byte custody | Copy exact span at admission; transfer ownership on drain |
| NET-TR09 | Endpoint lifecycle | Explicit terminal and current readiness state |
| NET-TR10 | Acquisition and readiness | Abortable factory and explicit start |
| NET-TR11 | Subscription and event ordering | Deferred scoped notifications, reconcile snapshots |
| NET-TR12 | Backpressure | Explicit budgets, no hidden buffering or priority promise |
| NET-TR13 | Limits and fragmentation | Separate logical message, native frame and bulk admission |
| NET-TR14 | Cancellation and deadline | Cancel own work, not remote effects |
| NET-TR15 | Errors and diagnostics | Typed neutral errors, stable safe detail |
| NET-TR16 | Technical identity evidence | Do not expose SDK native handles |
| NET-TR17 | Local adapter | Paired asynchronous endpoints and deterministic test seam |
| NET-TR18 | Remote adapter | Pinned Trystero candidate behind narrow port |
| NET-TR19 | Close and disposal | Logical endpoint release vs native resource closure |
| NET-TR20 | Capability negotiation | No silent emulation of unsupported transport guarantees |
| NET-TR21 | Time and metrics | Technical monotonic timestamps, independent of Game |
| NET-TR22 | Transport configuration | Explicit validated neutral options |
| NET-TR23 | Test contract | Same core conformance suite for both adapters |
| NET-TR24 | Evolution and handoff | Narrow design contracts, conditional provider feasibility |

## 3. Decisions

### 7.6.1. Scope and placement (NET-TR01)

Alternatives: A. SDK in Match; B. universal network manager; C. neutral Core transport capability.

**Принято:** Choose C. Core owns technical rendezvous/endpoint acquisition, byte delivery, capability description, buffering, cancellation, lifecycle and safe diagnostics. Match owns application admission, protocol, session, role, retries, command results, state sync and priority policy. Select core/platform/tool/transport/ using ARCH-CORE05 convention, with local and web adapters; this is explicitly justified neutral technical tool, not session-specific network implementation hidden in Platform (ARCH-CORE17). Final paths 7.50. No HTTP abstraction, new root package or Game/Engine change.

Основания: NET-PR05/07/20; NET-EXEC05/06/23; ARCH-CORE05/17/19.

Verification gate: 7.48/50: allowed graph, no Game/Config/SDK leakage..

### 7.6.2. Two-level resource model (NET-TR02)

Alternatives: A. one socket owns room and player; B. global network singleton; C. separate technical discovery lease and per-endpoint capability.

**Принято:** Choose C. Remote acquisition opens a technical discovery/connection group, not admitted game Session. It reports observed endpoints and group readiness/error; each endpoint is a unicast data path. Local factory creates paired endpoints without discovery/group network effects. Match retains group and endpoint leases per actual lifetime; closing one logical endpoint is distinct from leaving whole group. No assumption that SDK supports individually disconnecting peer. Endpoint use denied after logical release even if native resources still owned by group.

Основания: NET-TRUST03/08/12; NET-EXEC08/20; ARCH-CO14; Trystero Room types.

Verification gate: 7.8/11/15: group close, peer departure, extra candidate and lease ownership..

### 7.6.3. Public transport contract (NET-TR03)

Alternatives: A. generic JSON/game events; B. stream abstraction; C. bounded binary message port.

**Принято:** Choose C. Common endpoint accepts Uint8Array message bytes and observed technical origin, preserves application message boundaries across adapter-internal fragmentation. No JSON decode, Game message names, ParticipantId, Host role, ACK or command fields in Core. Mandatory operations inspect snapshot/capabilities, offerSend, drainReceived, subscribe availability/status, close logical lease. Separate factory/group operations for discovery; concrete candidate signatures §5. No implicit broadcast, arbitrary target string, global event bus or connect on import.

Основания: NET-EXEC05/06; NET-PR07/20; TS-NT11; ARCH-CORE05.

Verification gate: 7.19–21/49/50: wire boundary and API refinement..

### 7.6.4. Identity and origin (NET-TR04)

Alternatives: A. trust bytes sender field; B. expose SDK userId as game participant; C. transport-local opaque reference.

**Принято:** Choose C. Core allocates endpoint ref unique within owner lifetime, with fresh ref on replacement; stores actual SDK peer and credential metadata internally, exposes minimal typed technical identity evidence where admission requires. Local pair has independently allocated endpoint refs, no forged SDK identity. Each receive carries observed origin and local monotonic arrival metadata if available. Match binds endpoint to external session/seat; no Game ID, semantic identity, global human identity or cryptographic proof inferred from endpoint ref. No ref reuse within same active group; context checks 7.13/15/22.

Основания: NET-TRUST10/13; NET-PR11/12; NET-EXEC11.

Verification gate: 7.13/15: stale endpoint, spoof and multi-tab..

### 7.6.5. Delivery capabilities (NET-TR05)

Alternatives: A. pretend action names are channels; B. lowest-common API hides constraints; C. explicit capabilities with safe unsupported result.

**Принято:** Choose C. Advertise concrete delivery lanes with ordering and reliability, message size limits, native buffer observation availability, peer-close capability, transport-level completion evidence and abort limitations. MVP minimum one reliable ordered logical lane; no separate unreliable lane, priority guarantee or independent congestion assumed. Local implements same baseline, test adapters may implement faults explicitly. Raw WebRTC can offer other lanes later, only after protocol negotiation and tests; no silent upgrade/downgrade. Delivery mode immutable for endpoint generation.

Основания: NET-REQ19; NET-PR20; TS-NT12; RFC8831; pinned peer.ts.

Verification gate: 7.7/8/12/47: exact adapter capability matrix and acceptance..

### 7.6.6. Send admission (NET-TR06)

Alternatives: A. unbounded Promise queue; B. send returns remote success; C. explicit offer + ticket.

**Принято:** Choose C. offerSend synchronously checks current open state, lane, exact byte range and budget before copying/retaining; rejects invalid/unsupported/backpressure/closed with no accepted work. Accepted result returns opaque local ticket and bounded lifetime settlement promise. Settlement distinguishes localComplete, notHandedOff and indeterminate (possible handoff, no claim of receipt); successful adapter call is local evidence only. No transport-level remote ACK requirement in common port, even if SDK provides stronger internal acknowledgement. Match owns protocol receipts/admission/commit outcomes. No implicit retry of a rejected or uncertain send.

Основания: NET-REQ12/19/22; NET-PR15/21; ARCH-CO11; MDN send.

Verification gate: 7.12/23/24/29: close at each send stage, exact evidence mapping..

### 7.6.7. Receive ownership (NET-TR07)

Alternatives: A. call Game from SDK callback; B. async unbounded subscriber backlog; C. bounded receive queue + availability signal.

**Принято:** Choose C. Adapter checks actual origin, message size and group/endpoint state before owned message enters bounded inbound queue. Single consuming Match owner drains limited count/bytes at its chosen boundary. Notifications indicate availability/status, not arbitrary application dispatch; deferred and coalescible, no synchronous consumer invocation from send/adapter event. Partial messages not delivered; no silent overflow of accepted reliable inbound data: fail endpoint or explicit group fault, preserve diagnostic reason and unknown outcomes. No raw SDK callback or buffer returned.

Основания: NET-EXEC05/11/14; NET-PR12/21; ARCH-CO15.

Verification gate: 7.12/21/24/46: overflow, reentrancy, close while receive..

### 7.6.8. Byte custody (NET-TR08)

Alternatives: A. retain caller view; B. assume readonly typed array immutable; C. explicit copy/custody.

**Принято:** Choose C. Send input borrowed only during synchronous offer; after acceptance adapter owns independent bytes copied from exact byteOffset/byteLength (not entire backing buffer). Caller can mutate/reuse source after return. Adapter copies external receive data as needed before retaining; drain transfers independent owned bytes to consumer, which owns its retention budget. No shared mutable memory, native handle, implicit detachment or stale data alias. Reserve charge before allocation and roll back on copy failure. Any future transfer/zero-copy optimization explicitly negotiated and verified.

Основания: ARCH-CO07/08; NET-PR21; NET-EXEC05; TS-NT14.

Verification gate: 7.24/46/47: subarray, mutate original, allocation failure and peak copies..

### 7.6.9. Endpoint lifecycle (NET-TR09)

Alternatives: A. connected boolean; B. auto-reopen same object; C. immutable identity + finite lifecycle.

**Принято:** Choose C. Candidate endpoint states opening/open/interrupted/closing/closed/failed; group states idle/opening/ready/closing/closed/failed independently. Open means technical data path usable now, not admitted player. Interrupted denies new send unless future explicit policy; no hidden queueing during reconnect. Same endpoint may resume only if adapter proves same live connection context; replacement has fresh ref. Close/failed terminal no resurrection; actual cause can be unknown. Exact browser/SDK mapping and timeouts 7.11.

Основания: NET-TRUST08/22; NET-PR10/22; NET-AUTH05.

Verification gate: 7.11/41/42: state races, old callbacks, failed vs closed..

### 7.6.10. Acquisition and readiness (NET-TR10)

Alternatives: A. import opens room; B. constructor async hidden; C. explicit acquisition.

**Принято:** Choose C. Bootstrap injects factories and controlled neutral options. Local pair acquisition explicitly creates two endpoints; remote group acquisition resolves only on defined technical initialization (not peer open). Observe readiness separately from discover/open. Pass AbortSignal where supported, bounded deadline, owner operation context. If cancel wins and native completion cannot be canceled, release late handle; never publish stale result. No automatic retries or reconnect on public factory failure. Solo never invokes either factory.

Основания: NET-PR08/09/22; NET-EXEC07/08/16; ARCH-CORE08.

Verification gate: 7.8/9/11/18: late readiness, timeout and no Solo side effects..

### 7.6.11. Subscription and event ordering (NET-TR11)

Alternatives: A. global event bus; B. arbitrary async per-message callbacks; C. scoped notification + versioned snapshot.

**Принято:** Choose C. Transport notifications are wakeups/status changes, not canonical event log. Register listener with explicit unsubscribe; after registration read current snapshot/drain to avoid lost wakeup, coalesce repetitive availability notices. Group exposes current endpoint set and version; departures cannot be silently transformed into still-open status. Delivery deferred outside producer call stack, listener exceptions isolated, no waiting arbitrary consumer Promise. Consumers check generation and snapshot; one drain owner. Terminal notifications delivered best-effort while owner subscribed, terminal status remains readable. No callbacks after unsubscribe/close except explicitly bounded terminal notification already specified by contract.

Основания: ARCH-CO15/16; ARCH-CORE08; NET-EXEC05/17.

Verification gate: 7.11/51: subscribe race, reentrant unsubscribe, listener throw..

### 7.6.12. Backpressure (NET-TR12)

Alternatives: A. always queue; B. await drain forever; C. bounded admission + capacity signal.

**Принято:** Choose C. Check per-endpoint and shared adapter budget before accepting bytes; account app pending outbound separately from adapter/SDK/native buffers, inbound and decode copies. Return backpressure immediately; capacity wakeup only advisory (recheck on offer). Track local send progress where supported; no busy spin or infinite await. Native bufferedAmount not total network memory/remote receipt. SDK internal buffering may be opaque: expose unknown, constrain submissions and audit before suitability; no fake zero. Match owns message-class prioritization/coalescing before handoff; Core does not discard based on gameplay meaning.

Основания: NET-REQ22; NET-PR21; NET-TRUST20; MDN bufferedAmount; peer-transport.ts.

Verification gate: 7.12/24/46/47: aggregate budget, stalled drain, HOL and high-water..

### 7.6.13. Limits and fragmentation (NET-TR13)

Alternatives: A. one giant frame; B. assume SDK defaults safe; C. bounded layered size checks.

**Принято:** Choose C. Define negotiated/observed safe logical message cap and optional native frame cap per endpoint, never claim browser max equals app limit. Core adapter may use SDK fragmentation/reassembly; expose logical message only when complete. Do not duplicate native fragmentation unless needed; Match bulk transfer policy may use bounded chunks with explicit transfer IDs at application layer later. Trystero action-wire default max receive 256 MiB is not RP budget; override/audit supported configuration and pre-receive gates in 7.8. Prior 256KiB pending and 4MiB aggregate bulk receive candidates retained, exact per-message limits and reserved control capacity 7.24/46/47. No unbounded allocations or decompression here.

Основания: TS-NT14; NET-REQ22; NET-PR21; RFC8831; pinned action-wire.ts.

Verification gate: 7.8/12/24/46: oversized frame/message, partial transfer and peak staging..

### 7.6.14. Cancellation and deadline (NET-TR14)

Alternatives: A. timeout means never delivered; B. ignore signal after accept; C. explicit settlement evidence.

**Принято:** Choose C. Optional per-offer AbortSignal and finite local deadline; preaccept abort rejects without work, accepted cancellation before any adapter handoff settles notHandedOff if proven, after handoff or uncertain phase settles indeterminate unless completion evidence already recorded. Close cancels pending, settles every ticket once; no claim that SDK/native cancellation retracts remote delivery. Deadline uses local monotonic clock, not Game tick. No automatic application retry. Core timers/subscriptions released and late settlement ignored by current owner while actual underlying resource tracked.

Основания: ARCH-CO16; ARCH-CORE08; NET-PR15/22; NET-REQ12.

Verification gate: 7.12/23/24/44: abort before/after handoff, timeout and close races..

### 7.6.15. Errors and diagnostics (NET-TR15)

Alternatives: A. raw Error/SDK stack to App; B. boolean false; C. typed expected failure taxonomy.

**Принято:** Choose C. Expected invalidInput, unsupported, notOpen, backpressure, cancelled, timeout, unavailable, disconnected, receiveLimit, adapterFailure and closeFailed categories as relevant. Keep operation stage, local evidence and safe bounded reason; no Game reject, winner, retry decision or localization in Core. Unexpected integrity fault transitions owner explicitly, not silent swallowing. Native cause unknown if unobserved, sanitized diagnostic not raw SDP/IP/credential/bytes. Exact SDK mapping 7.8/11/46.

Основания: ARCH-CORE07; NET-REQ23; NET-PR23; NET-TRUST18.

Verification gate: 7.11/46/48: errors, safe mapping and truthful unknown..

### 7.6.16. Technical identity evidence (NET-TR16)

Alternatives: A. Room or RTCPeerConnection public; B. suppress useful evidence; C. minimal neutral facts.

**Принято:** Choose C. Core adapter can expose technical credential identifier/evidence classification, observed endpoint state, optional route classification local/direct/relayed/unknown, optional RTT and buffer observations with units/time/source. No SDK Room, DataChannel, SDP, raw candidates, native transport object or permission role leaks to Match. Route change does not change semantic authority. Actual identity authentication semantics audited 7.8/9/13/15; do not claim cryptographic peer proof from a string. No mandatory external telemetry.

Основания: NET-PR20/23; NET-TRUST04/13/14/18; TS-NT17.

Verification gate: 7.8/10/13/46: evidence source, unavailable metrics and redaction..

### 7.6.17. Local adapter (NET-TR17)

Alternatives: A. direct callbacks; B. real local socket; C. bounded in-process pair.

**Принято:** Choose C. Create two separately owned logical endpoint leases with one pair owner for shared queue/lifetime. offer copies input; schedule deferred reliable ordered delivery under bounds, peer drain owns receive bytes. Closing one endpoint prevents both directions of pair traffic and signals peer loss; no synchronous receive callback from offer. Local completion means own defined local handoff only, not peer processing. No physical network, discovery or SDK import; no real RTC loss/latency claim. Fault-injection adapter configured explicitly for tests, not normal runtime behavior. Same protocol bytes, validation and admission in Match.

Основания: NET-EXEC05/07/11; NET-TRUST23; Blind match-flow.

Verification gate: 7.12/51: ordering, copy, backpressure, peer close, deterministic scheduling..

### 7.6.18. Remote adapter (NET-TR18)

Alternatives: A. expose makeState or request as Game API; B. native SDK objects across boundary; C. private adapter.

**Принято:** Choose C. Map technical group lease to Room acquisition/ready/leave, peer events/getPeers and message action send/onReceive/onMessage. Target one observed endpoint, never default broadcast. Use bounded pre-receive and actual message data type/size checks; action namespaces are not distinct physical lanes. Do not use shared makeState/LWW or SDK request result as Game commit. Base Room type has no explicit per-peer close; audit plugins/capability rather than invent disconnect method. Individual logical close can reject future routing but may not release native peer until group closure. This is a potential admission/resource gate. Exact send completion, maxReceiveBytes, security and SDK internals 7.8–12.

Основания: TS-NT01/11–16; NET-EXEC06; Trystero types/action-wire/peer.ts.

Verification gate: 7.8/11/12/15/47: source and real peer/resource control..

### 7.6.19. Close and disposal (NET-TR19)

Alternatives: A. assume close always disconnects remote; B. leave whole room on any peer rejection; C. explicit capabilities and ownership.

**Принято:** Choose C. Endpoint close stops local routing, rejects new sends, cancels and settles pending, releases owned receive/send buffers and listeners; return closed or cleanupFailed with safe evidence. Peer native disconnect optional advertised capability; if unsupported, retain group owner responsibility and report logical-only release. Group close releases all owned endpoint leases and actual SDK room resources exactly once, bounded local waiting; late completion cannot reopen. No remote graceful receipt guarantee or implicit final gameplay message. Repeated close idempotent and status readable.

Основания: NET-EXEC20; ARCH-CO14/16; ARCH-CORE08; NET-TRUST12.

Verification gate: 7.8/11/15/44: rejected candidate, logical vs native closure and repeated close..

### 7.6.20. Capability negotiation (NET-TR20)

Alternatives: A. label unreliable on reliable stream; B. expose every native knob; C. minimum contract + explicit options.

**Принято:** Choose C. Match selects a compatible delivery policy from actual endpoint capabilities; handshake validates application version/needed semantics. Local and remote may differ in limits/completion evidence; protocol cannot require feature absent on selected adapter. A replaceable message can be coalesced before acceptance but accepted reliable stream data cannot be recalled or made unreliable by action name. If minimum policy not feasible, explicit error or documented reserve evaluation; no automatic different peer strategy. 7.12 and 7.47 decide sufficiency.

Основания: NET-REQ19; NET-PR20/21; NET-EXEC06; TS-NT12.

Verification gate: 7.12/16/24/47: unsupported lane, same common behavior and HOL..

### 7.6.21. Time and metrics (NET-TR21)

Alternatives: A. transmit wall clock as authority; B. buffer drain means latency; C. local technical observations.

**Принято:** Choose C. Timestamps/elapsed durations use local monotonic ms, explicit origin and observed-at; no cross-device direct subtraction. Track accepted/rejected offers, local completion/indeterminate, receive count/bytes, queued bytes and age, optional native buffer, close status, route/RTT if evidenced. Local bytes not remote wire; native bytes not complete network overhead. Unknown distinct from zero; no protocol or Game outcome inference. Core owns low-level observations, Match combines protocol metrics later.

Основания: NET-PR19/23; NET-REQ22/23; NET-EXEC22; ARCH-CORE11.

Verification gate: 7.25/26/46/47: metric units and attribution, actual telemetry..

### 7.6.22. Transport configuration (NET-TR22)

Alternatives: A. arbitrary URLs in invite; B. Core imports Config; C. injected bounded technical settings.

**Принято:** Choose C. Composition supplies plain validated options (transport mode, configured discovery namespace, relay/ICE options if chosen, limits/deadlines), no Game config or arbitrary endpoints from invitation. Distinguish secret invitation material used only by permitted connection mechanism from provider master credentials, forbidden in bundle. No implicit external service acquisition or auto TURN. Exact provider settings 7.8–10; no endpoints activated. Core tool does not depend on Config or other tools by default; scheduler/clock test ports injected.

Основания: ARCH-CORE04/05/19; NET-PR08; NET-TRUST05/07/11.

Verification gate: 7.8/9/10/14/50: safe options and import graph..

### 7.6.23. Test contract (NET-TR23)

Alternatives: A. mocks certify real P2P; B. only browser manual checks; C. contract + actual adapter evidence.

**Принято:** Choose C. Test neutral behavior with local pair and fault harness, same contract assertions on remote adapter where capability applies: send ownership, message boundaries, reject before allocation, bounded queue, cancellation and settlement, deferred notifications, endpoint identity, stale generation and cleanup. Actual WebRTC browser tests and physical two-machine routes independent; SDK source inspection is not runtime proof. No prototype, source, dependency or service work now. Later 7.51 scenarios, 11/13 execution.

Основания: NET-REQ24; NET-EXEC24; TS-NT19; ARCH-CORE20.

Verification gate: 7.51/52; 11/13: conformance and real-path evidence..

### 7.6.24. Evolution and handoff (NET-TR24)

Alternatives: A. finalize all wire details; B. hide adapter blockers; C. staged refinement.

**Принято:** Choose C. Selected common contract and placement as design baseline, no final concrete code signature until 7.49/50. 7.7 native WebRTC, 7.8 pinned Trystero audit, 7.9 signaling, 7.10 ICE/STUN/TURN, 7.11 lifecycle, 7.12 delivery/backpressure refine capabilities; 7.24/46/47 quantify and decide feasibility. Especially verify SDK internal maxReceiveBytes, peer eviction, send settlement and native buffer visibility. Raw WebRTC/PeerJS reserve remains conditional. No unsupported capability invented or prior authority/solo changed.

Основания: NET-PR24; NET-EXEC23/24; TS-NT20.

Verification gate: 7.47/52: explicit supersession and unresolved blockers..

## 4. Architecture and responsibilities

```mermaid
flowchart TD
 M[Match session / protocol] --> E[Core transport public entry]
 E --> T[Neutral tool and leases]
 T --> P[Adapter port]
 E --> L[Local adapter factory]
 E --> W[Web adapter factory]
 L --> P
 W --> P
 W --> S[Private Trystero / WebRTC]
```

Arrows are responsibility/dependency view, not data flow. Composition injects concrete adapter. Local factory has no SDK import path at implementation boundary; an aggregate public entry can reexport factories but must not acquire remote resources at import. Use distinct leaf entrypoints if needed to preserve Solo load/side-effect boundary. No Game or Match type in Core; Config supplies options externally. Match alone assigns roles and gameplay sessions.

| Resource | Owner | Consumer capability |
| --- | --- | --- |
| Technical discovery group and SDK Room | Core remote adapter; acquiring Match Session owns lease | observe group readiness/endpoints, close group |
| Technical endpoint ref and route | Core adapter | Match binds current context |
| Paired local link and queues | Core local pair owner | separate endpoint leases, close pair |
| Accepted outbound bytes and tickets | Core transport tool/adapter | offer result, local settlement, cancellation |
| Native/SDK buffering | private adapter/backend | optional observed diagnostics |
| Completed inbound bytes pending drain | Core endpoint | single consuming Match owner |
| Drained bytes | consuming Match owner | protocol parse/validation under its own bounds |
| Message class, sequence, ACK, dedup and result | Match protocol | Game semantic API after validation |
| Participant permissions and committed facts | Game | source-agnostic public operations |

## 5. Candidate public contracts

Names are design-level TypeScript shapes, not actual repository source or final exact interfaces. Existing naming convention i*/t*. Opaque strings below are transport-local references, not wire IDs. Browser AbortSignal allowed in external Core only. Final exact types and errors reconciled 7.49; no dependency on @game or SDK.

```ts
type tEndpointRef = string;
type tLaneRef = string;
type tSendTicketId = string;
type tEndpointState =
  | 'opening' | 'open' | 'interrupted'
  | 'closing' | 'closed' | 'failed';
type tGroupState = 'opening' | 'ready' | 'closing' | 'closed' | 'failed';
type tObserved<T> =
  | { kind: 'known'; value: T }
  | { kind: 'unknown' };
type tReliability =
  | { kind: 'reliable' }
  | { kind: 'maxRetransmits'; count: number }
  | { kind: 'maxLifetime'; ms: number };
interface iDeliveryLane {
  readonly ref: tLaneRef;
  readonly ordered: boolean;
  readonly reliability: tReliability;
  readonly maxMessageBytes: number; // safe app logical payload, finite
}
interface iTransportCapabilities {
  readonly lanes: readonly iDeliveryLane[];
  readonly nativePeerClose: boolean;
  readonly nativeBufferedBytesObservable: boolean;
  readonly nativeFrameLimitBytes: tObserved<number>;
}
type tTransportErrorCode =
  | 'invalidInput' | 'unsupported' | 'notOpen'
  | 'backpressure' | 'cancelled' | 'timeout'
  | 'unavailable' | 'disconnected' | 'receiveLimit'
  | 'adapterFailure' | 'closeFailed';
interface iTransportError {
  readonly code: tTransportErrorCode;
  readonly stage: 'acquire' | 'offer' | 'send' | 'receive' | 'close';
  readonly safeDetail?: string;
}
type tSendSettlement =
  | { kind: 'localComplete' }
  | { kind: 'notHandedOff'; error: iTransportError }
  | { kind: 'indeterminate'; error: iTransportError };
type tSendOffer =
  | { kind: 'accepted'; ticket: tSendTicketId;
      settled: Promise<tSendSettlement> }
  | { kind: 'rejected'; error: iTransportError };
interface iSendRequest {
  readonly lane: tLaneRef;
  readonly bytes: Uint8Array;
  readonly signal?: AbortSignal;
  readonly timeoutMs: number;
}
interface iReceivedMessage {
  readonly source: tEndpointRef;
  readonly lane: tLaneRef;
  readonly receivedAtMs: tObserved<number>;
  readonly bytes: Uint8Array; // transferred ownership on drain
}
interface iDrainBudget {
  readonly maxMessages: number;
  readonly maxBytes: number;
}
interface iEndpointSnapshot {
  readonly ref: tEndpointRef;
  readonly state: tEndpointState;
  readonly revision: number; // local technical observation
  readonly capabilities: iTransportCapabilities;
  readonly pendingOutboundBytes: number;
  readonly pendingInboundBytes: number;
  readonly nativeBufferedBytes: tObserved<number>;
  readonly route: 'local' | 'direct' | 'relayed' | 'unknown';
  readonly error?: iTransportError;
}
type tCloseResult =
  | { kind: 'closed'; nativePeer: 'closed' | 'logicalOnly' | 'unknown' }
  | { kind: 'cleanupFailed'; error: iTransportError };
interface iTransportEndpoint {
  getSnapshot(): iEndpointSnapshot;
  offerSend(request: iSendRequest): tSendOffer;
  drainReceived(budget: iDrainBudget): readonly iReceivedMessage[];
  subscribeChanged(listener: () => void): () => void;
  close(): Promise<tCloseResult>;
}
interface iEndpointObservation {
  readonly ref: tEndpointRef;
  readonly state: tEndpointState;
  // neutral technical identity evidence contract in 7.13
}
interface iTransportGroupSnapshot {
  readonly state: tGroupState;
  readonly revision: number;
  readonly endpoints: readonly iEndpointObservation[];
  readonly error?: iTransportError;
}
interface iTransportGroup {
  getSnapshot(): iTransportGroupSnapshot;
  acquireEndpoint(ref: tEndpointRef): tEndpointLeaseResult;
  subscribeChanged(listener: () => void): () => void;
  close(): Promise<tGroupCloseResult>;
}
```

Group acquire is exclusive consuming lease for observed endpoint, not app admission; no multiple drain consumers. tEndpointLeaseResult and tGroupCloseResult remain typed conceptual outcomes, distinct from endpoint close. Factory concepts createLocalTransportPair(options) and openRemoteTransportGroup(options, signal) return explicit owned results, pair owner closes both sides; no implicit network startup. Local endpoint may be opened by pair creation; remote group ready not all peer ready. Exact factory option names, credential evidence, subscriptions, timeouts and diagnostics in 7.8–11/13/46/49. Native frame limit unknown allowed, safe finite app cap required. Lane references are local negotiated mapping, not protocol message kinds. All sizes finite positive safe integers; drain budget must permit largest admitted message or consumer explicitly raises bound/handles inability, no silent starvation. Empty messages policy defined 7.19/21; reject invalid data shape. No unlimited Promise or queue.

### 5.1 Contract semantics

| Operation | Preconditions | Result and custody |
| --- | --- | --- |
| openRemoteTransportGroup | explicit intent, validated options, current owner | technical lease or failure; late acquired handle disposed |
| createLocalTransportPair | valid limits/scheduler | two paired leases, no network side effect |
| acquireEndpoint | observed current ref, single consuming owner | endpoint lease or typed reject; no Game admission |
| getSnapshot | any live/terminal lease | independent current neutral observation; revision local |
| offerSend | open, supported lane, finite bound, capacity | reject no accepted work; accept copied bytes/ticket |
| drainReceived | current consuming owner, bounded count/bytes | complete owned messages only, removes transport charge |
| subscribeChanged | valid owner | deferred coalesced wakeup, idempotent unsubscribe |
| close endpoint | any state | logical release, native evidence explicitly distinguished |
| close group/pair | any state | all owned leases and native resources released or failure recorded |

No remote receipt, application ACK or Game commit in transport contract. Core localComplete means adapter-defined local completion documented by selected adapter; actual stronger SDK transfer confirmation is optional evidence not relied on by Match. Before handoff definite no-effect status requires proof; after uncertain native/SDK attempt conservative indeterminate. Ticket lifetime bounded by explicit deadline and owner; internal work that cannot cancel remains accounted until actual cleanup, no new unbounded orphan promises.

## 6. Lifecycle and settlement

```mermaid
stateDiagram-v2
 [*] --> Opening
 Opening --> Open: actual technical data path
 Opening --> Failed: acquisition / path error
 Open --> Interrupted: temporary loss observed
 Interrupted --> Open: same live context proven
 Interrupted --> Failed: loss terminal
 Open --> Failed: fatal error
 Opening --> Closing: cancel
 Open --> Closing: close
 Interrupted --> Closing: close
 Failed --> Closing: cleanup
 Closing --> Closed: logical release
 Closed --> [*]
```

Failed denotes terminal data-path fault, cleanup still required; no reactivation after failed/closed. Replacement ref distinct. Closing logically rejects new sends immediately. Cleanup failure separate terminal evidence; no claim native resource closed if unknown. Group independently opening→ready→closing→closed/failed, actual transitions 7.11. Discovery and ICE observations not Game states.

```mermaid
flowchart TD
 A[offerSend] --> B{Valid / open / capacity?}
 B -->|no| R[Rejected; no accepted work]
 B -->|yes| C[Accepted; copy and ticket]
 C --> D{Handoff evidence}
 D -->|cancel before proven handoff| N[Not handed off]
 D -->|local completion| S[Local complete]
 D -->|failure after possible handoff| U[Indeterminate]
```

Exactly one settlement of accepted ticket. No direct synchronous receiver callback in offer stack. Completion means local transport evidence, not remote processing. Closing/timeout/abort races resolved by owner state machine, actual completed result wins if committed before cancellation; no retroactive cancellation of delivery. SDK details in 7.8/12.

## 7. Delivery, backpressure and bytes

```mermaid
flowchart LR
 M[Match message policy] --> O[Bounded offer]
 O --> Q[Transport pending queue]
 Q --> A[Adapter handoff]
 A --> N[SDK/native buffer if any]
 N --> I[Remote endpoint or local pair]
 I --> V[Bounded receive/reassembly]
 V --> D[Drain transfers ownership]
 D --> P[Match protocol validation]
```

For local path no native network buffer; model deferred paired delivery and bounded receive queue. Match classifies priority, expires/coalesces only before handoff as policy permits, never asks Core to interpret game snapshot. Adapter may reject unsupported lane/size. Native bufferedAmount covers browser outgoing queued data only; not remote read, not aggregate memory or total wire bytes. SDK internal progress may be unavailable to public adapter. Do not claim independent priority or HOL elimination from chunking.

| Budget | Current candidate | Accounting |
| --- | --- | --- |
| W2 steady remote app payload | 64 KiB/s per direction/peer | actual encoded app payload; not local pair or wire |
| Burst | 256 KiB/1s, separately admitted bulk excluded | admission class later |
| Pending outbound aggregate | 256 KiB | across accepted pending app work; shared host local/remote accounting reconciled 7.24/47 |
| Concurrent bulk receive | 4 MiB aggregate | admitted logical reassembly; SDK/staging copies separately |
| Native buffered bytes | unknown until observed | distinct from app pending |
| Logical message/frame limits | finite, to be derived | safe min of adapter policy and actual capability |
| Deadline/capacity thresholds | later | finite, explicit, no busy wait |

Illustrative arithmetic only: 256 KiB pending at sustained 64 KiB/s drain corresponds to 4 seconds of payload backlog if service rate equals this target and no new arrivals. This is not a latency guarantee or acceptable delay target, and pending limit is not a queue-age policy. A 4 MiB bulk transfer at that same payload rate would take 64 s, excluding overhead and contention; not admission permission or actual throughput. 7.12/24/47 set class/deadline and bulk policy. Never use entire queue cap as normal backlog goal.

Copy example: Uint8Array(buffer, offset, length) -> independent copy of exactly length bytes; reserve before copy; caller may modify original after offer returns. Inbound drain transfers only complete bytes; consumer accounts retention, no mutable alias to internal queue. No use of native WASM memory, structured Game objects or hidden metadata.

## 8. Adapter mapping and evidence gaps

| Capability / operation | Local baseline | Trystero 0.27.0 candidate | Gate |
| --- | --- | --- | --- |
| Acquisition | paired in-process | Room ready and events | 7.8/11 |
| Byte send | bounded copied queue | targeted makeAction send | binary payload and settlement audit |
| Receive | deferred complete message | onReceive and onMessage | early bounds, type and ownership audit |
| Reliable ordered | explicit pair policy | one default native DataChannel | verify app-level ordering under fragmentation/concurrency |
| Unreliable/unordered | not baseline | not independently exposed by action names | unsupported baseline |
| Capacity | exact local queue accounting | internal drain/SDK buffers | observable or bounded submission gate |
| Per-peer close | pair endpoint loss | no method in base Room type | inspect plugins and native resource control |
| Group close | close pair | Room.leave | actual cleanup, timeout and late callback |
| Fragmentation | not needed for local baseline | internal action-wire | actual cap/overhead/receive staging |
| Fault injection | explicit test adapter | actual network not deterministic | separate evidence |
| Route | local | direct/relayed/unknown if evidenced | ICE/native visibility audit |

Trystero SDK default 256 MiB receive capacity is far greater than candidate 4 MiB aggregate RP bulk receive; audit public configuration and onReceive admission before large allocations. Do not simply set arbitrary option without pinned source verification. Native per-peer close unavailable in base Room declaration is a potential blocker for bounded pre-admission resources; logical reject alone not sufficient if native peers accumulate. Need actual supported plugin/adapter mechanism or group-level explicit failure/recovery, evaluated 7.8/11/15/47. Neither issue resolved by generic wrapper. Do not enable services, test public relays or add library now.

## 9. Candidate file placement and dependency check

```text
apps/client/src/core/platform/tool/transport/
  index.ts                 # explicit public factories / types
  type.ts                  # neutral public and adapter contracts
  tool.ts                  # common lifecycle / lease semantics
  adapters/
    local/                 # paired endpoints and deferred delivery
    web/                   # private Trystero/WebRTC integration
  helpers/                 # bounded queue/custody helpers as justified
```

Responsibility tree only, no empty folders or source files created. Separate leaf entrypoint for Local or Remote may be used if needed; final exact tree 7.50. Core platform runtime describes environment only, no room or tool import; generic transport tool receives explicit scheduler/options. Match owns application protocol, Session and run binding. No Match -> SDK, no Core -> Match/Game/Engine/Config/Assets, no root Network package. Stage6 ARCH-CORE17 prohibition on hiding session-specific network logic preserved; only neutral technical transport is added to Core.

```mermaid
flowchart TD
 Entry --> Tool
 Entry --> LocalAdapter
 Entry --> WebAdapter
 Entry --> Types
 Tool --> Types
 Tool --> Queues
 Tool --> AdapterPort
 LocalAdapter --> AdapterPort
 LocalAdapter --> Queues
 LocalAdapter --> Types
 WebAdapter --> AdapterPort
 WebAdapter --> Types
 WebAdapter --> SDK
 Queues --> Types
 AdapterPort --> Types
```

Grouped candidate dependency graph 8 nodes, 15 edges, DFS active-stack cycle check passed. Consumer-before-provider order Entry → WebAdapter → SDK → LocalAdapter → Tool → AdapterPort → Queues → Types. Entry composition may import both factories, separate local implementation has no SDK dependency. SDK node is external leaf at this design level, not actual dependency closure. No file-level import or runtime proof; actual graph 7.50/9/12.

## 10. Verification matrix

| Scenario | Required oracle |
| --- | --- |
| Send borrowed subarray then mutate original | exact admitted bytes unchanged, no adjacent backing bytes |
| Offer over cap / unsupported lane / closed | typed rejection, no accepted ticket/allocation beyond bounded validation |
| Accepted send close before handoff | notHandedOff only if proven, exactly one settlement |
| Close/timeout after possible handoff | indeterminate, no claim of remote failure |
| Receive message burst exceeds cap | explicit fault/limit outcome, no silent reliable loss |
| Local offer and receiver handler | no synchronous reentrant delivery |
| Subscribe while message arrives | wakeup or snapshot/drain finds pending; no lost work |
| Repeated endpoint/group close | idempotent cleanup, no late reactivation |
| Extra raw peer | logical nonadmission, bounded native resources or explicit blocker |
| SDK action fragmentation and congestion | actual message integrity, bounded allocation, measured HOL |
| Native metrics unavailable | unknown, not zero |
| Local vs remote equivalent protocol bytes | same application validation, not equal timing |
| Solo | neither factory called; no RTC/relay/socket initialization |
| Actual two physical computers | separate real route and adapter evidence |

Test design only. 7.51 defines environments, inputs, assertions and limitations; 11/13 actual tests. No external service probe or installed dependency.

## 11. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-TRR01 | Core transport imports Match protocol, Game or Config | Critical | 7.48/50;9/12 (11/13 practical where applicable) | source/type graph and injected config |
| NET-TRR02 | Group ready confused with endpoint open or session admission | Critical | 7.11/15/18 (11/13 practical where applicable) | independent state transition tests |
| NET-TRR03 | Endpoint ref reused across connection replacement | Critical | 7.13/22/42 (11/13 practical where applicable) | fresh context and stale receipt |
| NET-TRR04 | Payload sender field accepted instead of observed origin | Critical | 7.15/27/45 (11/13 practical where applicable) | origin spoof fixture |
| NET-TRR05 | Unicast send defaults to SDK broadcast | Critical | 7.8/20/45 (11/13 practical where applicable) | target mapping and recipient inspection |
| NET-TRR06 | Action namespaces treated as independent QoS lanes | Critical | 7.8/12/47 (11/13 practical where applicable) | pinned source and actual congestion |
| NET-TRR07 | Local completion reported as remote receipt or Game commit | Critical | 7.23/29 (11/13 practical where applicable) | lost after handoff and status separation |
| NET-TRR08 | Accepted send ticket never settles or settles twice | Critical | 7.11/12/24 (11/13 practical where applicable) | abort/close/timeout race |
| NET-TRR09 | Timeout/cancel after handoff claims definite nondelivery | Critical | 7.23/29 (11/13 practical where applicable) | indeterminate outcome fixture |
| NET-TRR10 | Borrowed subarray sends entire backing buffer or mutated data | Critical | 7.24/45/46 (11/13 practical where applicable) | offset/length and caller mutation |
| NET-TRR11 | Inbound reliable message silently lost on overflow | Critical | 7.12/24/46 (11/13 practical where applicable) | explicit fault and recovery |
| NET-TRR12 | Local delivery reenters Game from send stack | Critical | 7.12/25/51 (11/13 practical where applicable) | deferred receive and no protected tick mutation |
| NET-TRR13 | Multiple receive consumers duplicate or steal messages | Critical | 7.48/51 (11/13 practical where applicable) | single drain owner and lease checks |
| NET-TRR14 | Lost wakeup or callback after unsubscribe | Critical | 7.11/51 (11/13 practical where applicable) | subscribe/drain race and terminal status |
| NET-TRR15 | SDK hidden buffers or pending tasks exceed app budget | Critical | 7.8/12/47 (11/13 practical where applicable) | actual SDK/native peak and capped submission |
| NET-TRR16 | SDK 256 MiB default receive limit bypasses RP bulk gate | Critical | 7.8/24/46 (11/13 practical where applicable) | pre-receive cap/config audit and oversized test |
| NET-TRR17 | Fragmentation assumed to remove head-of-line blocking | Critical | 7.12/47 (11/13 practical where applicable) | large transfer and critical message latency |
| NET-TRR18 | No per-peer native close allows candidate resource retention | Critical | 7.8/11/15/47 (11/13 practical where applicable) | audit actual eviction and bounded candidates |
| NET-TRR19 | Logical close reported as verified native disconnect | Critical | 7.11/44 (11/13 practical where applicable) | capability and cleanup evidence |
| NET-TRR20 | Late acquisition or native completion reactivates closed owner | Critical | 7.11/44 (11/13 practical where applicable) | generation guard and late dispose |
| NET-TRR21 | Native errors or diagnostics leak credentials/IP/SDP | Critical | 7.45/46 (11/13 practical where applicable) | redaction and safe error mapping |
| NET-TRR22 | Unknown native buffered bytes represented as zero | High | 7.12/46/47 (11/13 practical where applicable) | typed unknown metrics |
| NET-TRR23 | Local transport test mistaken for real WebRTC evidence | High | 7.51/52 (11/13 practical where applicable) | independent browser/physical tests |
| NET-TRR24 | Solo imports/acquires active transport unintentionally | Critical | 7.48/51 (11/13 practical where applicable) | factory side-effect spy |
| NET-TRR25 | Transport config accepts arbitrary relay/ICE URLs or secrets | Critical | 7.9/10/14/45 (11/13 practical where applicable) | controlled options and no master key |
| NET-TRR26 | Protocol silently selects incompatible delivery capability | Critical | 7.12/16/47 (11/13 practical where applicable) | explicit capability failure |
| NET-TRR27 | Local queue and native network costs conflated | High | 7.47 (11/13 practical where applicable) | distinct accounting |
| NET-TRR28 | Premature final API or folder tree prevents evidence refinement | High | 7.49/50/52 (11/13 practical where applicable) | explicit supersession and final review |

All records open. Inherited NET-REQR/PRR/AUTHR/TRUSTR/EXECR and TS-NTR risks remain separately tracked; no closure or deduplication. 7.51/52 trace and review.

## 12. Handoff

24 decisions, 28 risk records (24 Critical, 4 High). Selected neutral technical group/endpoint lease, capability-based byte transport, synchronous bounded offer with local settlement ticket, single-owner bounded drain, explicit custody/cancellation and Core tool placement. Decisions refine 7.2/7.5 without new inter-area dependency. Open: actual Trystero capability mapping, per-peer native cleanup, receive limit override, send settlement, native buffer visibility, exact QoS/limits/deadlines and provider feasibility. Next 7.7 — WebRTC Architecture, browser-native connection, ICE/SDP/data channels and capabilities. No code, installs, prototypes, provider activation, deploy or Blind writes.
