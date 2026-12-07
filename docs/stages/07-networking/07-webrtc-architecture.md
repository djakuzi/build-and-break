# Rivet Paradox — WebRTC Architecture

## 7.7 — WebRTC Architecture

**Дата:** 2026-12-07.  
**Статус:** native WebRTC architectural baseline; adapter-specific and practical evidence open.  
**Baseline:** djakuzi/build-and-break, main, 4a376420db21fa400c977464b62c5d224ba55ae8.  
**Plan:** [Networking plan](00-networking-plan.md); [Trust](04-trust-model-and-network-topology.md); [Execution](05-network-execution-architecture.md); [Transport](06-transport-abstraction.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.

## 1. Sources and method

Re-read [5.2 Target Platform](../05-tech-stack/02-target-platform.md), [5.17 Networking](../05-tech-stack/17-networking-technologies.md), [6.28 Core](../06-architecture/28-client-core-and-platform.md), 7.4–7.6 and plan at baseline. Read pinned [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md); target architecture uses neutral transport, local host and platform isolation, no proof of working WebRTC. Do not inherit Bluetooth/native platforms/dedicated server.

Public technical references inspected 2026-12-07:
- [W3C WebRTC Recommendation](https://www.w3.org/TR/webrtc/): RTCPeerConnection, descriptions, ICE, channel options, state, send and SCTP maxMessageSize.
- [RFC 8831 Data Channels](https://www.rfc-editor.org/rfc/rfc8831.html), [RFC 8835 Transports](https://www.rfc-editor.org/rfc/rfc8835.html): protocol stack, message-oriented transfer, partial reliability, SCTP interleaving/congestion.
- [MDN perfect negotiation](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Perfect_negotiation), [connectivity](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity), [addIceCandidate](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/addIceCandidate), [setRemoteDescription](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/setRemoteDescription), [restartIce](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/restartIce).
- [MDN createDataChannel](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/createDataChannel), [Using data channels](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels), [send](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/send), [readyState](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/readyState), [bufferedAmount](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmount), [maxMessageSize](https://developer.mozilla.org/en-US/docs/Web/API/RTCSctpTransport/maxMessageSize).
- Related standards for subsequent security/ICE audit: RFC 8827, 8445, 8832, 8656, 8828.

Pinned Trystero [peer.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer.ts): inspected exact tag source; lines 233/296/323 candidate handling, 329 binaryType=arraybuffer, 485 createDataChannel('data'), 488 incoming channel, 506–539 negotiation/local description and ICE callbacks, 560–600 connection/disconnected state, 694–724 collision/rollback/remote description and answer. These source observations do not establish completeness, public API guarantees or runtime compatibility. 7.6 inspected action-wire and public types; full integration audit 7.8. No runtime tests, installs or provider activation.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-RTC01 | Native transport boundary | WebRTC data-only, provider-independent core port |
| NET-RTC02 | Native peer ownership | One peer connection per observed remote link |
| NET-RTC03 | Protocol stack | SCTP over DTLS over ICE |
| NET-RTC04 | Browser target and feature checks | Desktop HTTPS, capability checks on actual context |
| NET-RTC05 | Data-only configuration | No media tracks or permissions |
| NET-RTC06 | Signaling separation | Offer/answer/candidates through technical rendezvous |
| NET-RTC07 | Offer/answer sequence | Serialized negotiation with guarded context |
| NET-RTC08 | Offer collision | Technical negotiation roles, not Host role |
| NET-RTC09 | ICE candidate lifecycle | Trickle exchange with bounded generation staging |
| NET-RTC10 | ICE and route policy | Direct-first with conditional relay reserve |
| NET-RTC11 | Secure connection and peer binding | DTLS channel security with separate admission |
| NET-RTC12 | Channel creation | One reliable ordered baseline lane |
| NET-RTC13 | Alternative delivery lanes | Native options are not adopted protocol policy |
| NET-RTC14 | Readiness and state axes | Separate signaling, ICE, PC, SCTP and channel |
| NET-RTC15 | Binary message boundary | Exact bytes and owned message custody |
| NET-RTC16 | Message limits | Safe native frame and logical message caps |
| NET-RTC17 | Native send semantics | Local handoff, not receipt |
| NET-RTC18 | Backpressure and HOL | Native buffer observation with bounded scheduling |
| NET-RTC19 | Receive dispatch | Native callbacks never run Game |
| NET-RTC20 | Reconnect and ICE restart | Technical repair distinct from session recovery |
| NET-RTC21 | Cleanup | Owned native context and late operation guards |
| NET-RTC22 | Diagnostics | Optional native stats, safe neutral observations |
| NET-RTC23 | Execution context | Browser-native adapter in main thread |
| NET-RTC24 | Adapter comparison and selection gates | Trystero remains conditional, no duplicate RTC implementation |
| NET-RTC25 | Verification and handoff | Standards plus real browser evidence, no runtime claim |

## 3. Decisions

### 7.7.1. Native transport boundary (NET-RTC01)

Alternatives: A. WebSocket gameplay service; B. SDK native objects exposed; C. WebRTC behind Core neutral transport.

**Принято:** Choose C. Keep RTCDataChannel as physical remote transport, Trystero 0.27.0 conditional primary adapter, raw WebRTC and PeerJS reserves from TS-NT01. Core owns browser objects and negotiation; Match owns message semantics, admission, authority, game sync. No Game/Engine network dependency, new backend or media permission. Local Transport and direct Solo unchanged. Native WebRTC capability does not imply SDK exposes it.

Основания: NET-TR01/03/18; NET-EXEC06/07; TS-NT01; W3C WebRTC.

Verification gate: 7.8/47/48/50: capability proof, no SDK imports beyond adapter..

### 7.7.2. Native peer ownership (NET-RTC02)

Alternatives: A. global RTCPeerConnection; B. one per gameplay message; C. explicit peer context.

**Принято:** Choose C. Native peer context owns RTCPeerConnection, data channels, negotiation operation queue, candidate staging, listeners/timers and cleanup. Technical group owns bounded candidate peer contexts. One admitted remote peer per device in current shared run, but discovery may temporarily create multiple native candidates; not a hard SDK allocation claim. Local endpoint ref bound to native context; replacement allocates fresh ref. Browser connection role not application authority. Raw reserve uses same ownership; Trystero internal ownership audit 7.8.

Основания: NET-TR02/04/09/19; NET-TRUST03/12; ARCH-CO14.

Verification gate: 7.8/11/15: extra peers, replacement and exact release..

### 7.7.3. Protocol stack (NET-RTC03)

Alternatives: A. TCP semantics assumed; B. direct UDP socket; C. browser message transport.

**Принято:** Choose C. WebRTC data path uses SCTP over DTLS over ICE-selected path (usually UDP; relay/network alternatives conditional). Browser owns retransmission, congestion control, encryption and transport framing. App handles semantic result/receipt separately. Do not equate packet, SCTP message, SDK fragment, RP logical message or Game command. No direct IP sockets, custom transport crypto or custom congestion algorithm.

Основания: RFC8831/8835; NET-TR05/06/13; NET-TRUST14.

Verification gate: 7.12/20/23/47: overhead and delivery semantics separated..

### 7.7.4. Browser target and feature checks (NET-RTC04)

Alternatives: A. browser name implies compatibility; B. polyfill every API; C. feature probe and actual route tests.

**Принято:** Choose C. Preserve Chrome/Edge/Firefox current and previous stable major at release, Safari additional target per 5.2; HTTPS static GitHub Pages, localhost dev. Probe required constructors/methods and safe configuration, then verify actual connection/data channel and required adapter capabilities. Feature presence does not prove viable NAT route or browser-version behavior. No UA-only denial or unsupported-browser auto downgrade; explicit unsupported/unavailable error. Optional stats/maxMessageSize/restart visibility unknown if absent. No mobile guarantee or deployment.

Основания: 5.2; NET-REQ02; NET-TR15/16; W3C WebRTC.

Verification gate: 7.8/51; 11/13: actual browser matrix and mixed-browser tests..

### 7.7.5. Data-only configuration (NET-RTC05)

Alternatives: A. getUserMedia to establish connection; B. transceivers for future voice; C. data-only PC.

**Принято:** Choose C. Establish data channel without getUserMedia, mic/camera, media streams, transceivers or voice chat. Do not request device permissions just to join. Native options supplied through controlled adapter config; no arbitrary URLs or SDP munging from invite. ICE server list and candidate privacy 7.10; no configured mandatory TURN. DCEP in-band channel baseline for native reserve; no pre-negotiated IDs unless later need.

Основания: NET-TR22; NET-TRUST07/18; RFC8831/8832; TS-NT01.

Verification gate: 7.8/10/45: no media access, controlled configuration..

### 7.7.6. Signaling separation (NET-RTC06)

Alternatives: A. gameplay via signaling; B. signaling relay owns session; C. negotiation only.

**Принято:** Choose C. Signaling adapter sends bounded technical negotiation messages to intended peer/context; does not decide roster, readiness or result. SDP is browser-generated offer/answer description, not Game config. No public raw SDP logging, no game payload in signaling; authenticate binding and protect metadata as feasible through audited provider. Trystero handles signaling internally; no duplicate external negotiation logic. Raw reserve would require equivalent signaling contract, terms and threat audit in 7.9.

Основания: NET-TRUST05/14/18; NET-TR18; TS-NT05; W3C WebRTC.

Verification gate: 7.8/9/15/45: actual signaling binding and privacy..

### 7.7.7. Offer/answer sequence (NET-RTC07)

Alternatives: A. independent concurrent setLocal/Remote; B. manual SDP edits; C. browser offer/answer with serialized operations.

**Принято:** Choose C. Native reserve attaches handlers before creating initiating channel, sets local description (explicit offer or parameterless API in correct state), signals actual resulting description; recipient applies remote description, creates/sets answer, signals actual local answer; initiator applies answer. Guard async completion by peer/negotiation context, handle rejection explicitly; browser owns SDP parsing. Avoid application-level SDP editing and unbounded renegotiation. Trystero source uses setLocalDescription and setRemoteDescription; exact source mapping 7.8.

Основания: W3C WebRTC; MDN perfect negotiation; pinned peer.ts; NET-TR09/10.

Verification gate: 7.8/11/51: happy path, duplicate/out-of-order and cancellation..

### 7.7.8. Offer collision (NET-RTC08)

Alternatives: A. assume only host sends offers; B. accept simultaneous offers unchecked; C. deterministic polite/impolite or audited equivalent.

**Принято:** Choose C. Raw reserve uses perfect negotiation pattern: deterministic complementary technical roles, detect collision, polite side accepts valid incoming offer with rollback as applicable, impolite side ignores colliding offer and its associated candidates; serialize state transitions. Roles independent of Game Host, ICE controlling or participant ownership; no second authority. Do not introduce raw negotiation code into Trystero path. Pinned peer.ts has collision/rollback branches; audit correctness and stale candidate handling in 7.8, not proof by grep.

Основания: MDN perfect negotiation; W3C WebRTC; NET-AUTH04/05; NET-TRUST04.

Verification gate: 7.8/11: simultaneous offers, rollback and old candidate rejection..

### 7.7.9. ICE candidate lifecycle (NET-RTC09)

Alternatives: A. wait indefinitely for gathering complete; B. add every received candidate; C. trickle where supported, bounded staging.

**Принято:** Choose C. Send actual local candidates through signaling as available with relevant peer/negotiation context; handle end-of-candidates distinct from all-gathering-complete event. Stage bounded remote candidates until matching remote description exists; add only current accepted negotiation generation and compatible ICE credentials/mid as applicable. Drop stale/ignored negotiation candidates without carrying into new generation. Candidate count/size/rate limits and deadlines 7.10/11/46. Trystero owns native candidate queue; audit actual implementation before claiming equivalent behavior.

Основания: W3C WebRTC; MDN addIceCandidate/connectivity; TS-NT07; NET-TRUST20.

Verification gate: 7.8/10/11: candidate before SDP, duplicates, restart and malformed candidate..

### 7.7.10. ICE and route policy (NET-RTC10)

Alternatives: A. force address family/UDP manually; B. force relay; C. browser ICE selection.

**Принято:** Choose C. Baseline no configured TURN; allow supported direct routes selected by browser through ICE. STUN assists discovery, signaling assists exchange, neither gameplay relay. Host/srflx/prflx/relay candidate classifications belong technical layer, actual selected pair determines route classification. Same LAN may still need Internet signaling. Do not guarantee NAT traversal, exact address family or UDP availability. TURN reserve conditional on separate credentials/cost/privacy gate in 7.10. No forced port forwarding.

Основания: NET-TRUST04–07; TS-NT07/08; RFC8445/8835.

Verification gate: 7.10/47/51: physical networks, route and failure status..

### 7.7.11. Secure connection and peer binding (NET-RTC11)

Alternatives: A. TLS means trusted player; B. invent cryptographic channel; C. browser DTLS + audited signaling binding.

**Принято:** Choose C. Use browser WebRTC DTLS, fingerprint/negotiation integrity and intended-peer binding as established by actual signaling mechanism. WSS to relay is not end-to-end identity. Native ICE/DTLS success establishes transport to negotiated endpoint, not real-person identity or authority honesty. Match validates invite, observed technical identity and expected authority before gameplay. No plaintext fallback, raw key/fingerprint/SDP diagnostics or full state pre-admission.

Основания: NET-TRUST11–16; NET-TR16; RFC8827/8831.

Verification gate: 7.8/9/13/15/45: pinned security audit and wrong-peer test..

### 7.7.12. Channel creation (NET-RTC12)

Alternatives: A. mandatory multi-channel QoS; B. unreliable all traffic; C. one default reliable ordered lane pending budgets.

**Принято:** Choose C. Native reserve one in-band data channel, ordered true, maxRetransmits and maxPacketLifeTime unset, one agreed label/protocol identifier candidate later; attach receiving handlers on datachannel event. Trystero peer.ts line485 creates 'data' with default options; actual logical ordering through SDK fragmentation still audit. Validate channel parameters and expected role/context, reject or close unexpected channels under bounded policy where native control available. No manually negotiated channel ID or extra channels without requirements.

Основания: NET-TR05/18/20; TS-NT12; W3C WebRTC; pinned peer.ts.

Verification gate: 7.8/12/47: native/SDK actual capabilities, expected channel and HOL..

### 7.7.13. Alternative delivery lanes (NET-RTC13)

Alternatives: A. every action separate channel; B. no reliability choice ever; C. explicit capability-gated alternatives.

**Принято:** Choose C. Reliable unordered possible via ordered=false and unset partial reliability bounds; partial reliable channels may use maxRetransmits OR maxPacketLifeTime, mutually exclusive. Values set at creation, not changed per message. Unordered is not automatically unreliable. Native stream order not cross-channel total order, and channels sharing association/path share congestion/resources. No mandatory unreliable channel or per-class configs until 7.12/24/47. If needed and SDK cannot support, evaluate raw reserve with explicit negotiation.

Основания: RFC8831; W3C WebRTC; MDN createDataChannel; NET-REQ19/NET-TR20.

Verification gate: 7.12/47: required delivery class feasibility and mixed-lane tests..

### 7.7.14. Readiness and state axes (NET-RTC14)

Alternatives: A. PC connected equals active match; B. collapse states; C. observed native axes + neutral readiness.

**Принято:** Choose C. Track native signalingState, iceGatheringState, iceConnectionState, connectionState, optional SCTP state, channel readyState separately; adapter reports neutral state only with actual usable expected channel and current context. PC connected alone insufficient; channel open not admission. ICE disconnected may recover, failed/closed terminal or explicit recovery policy; no guessed reason. Native event order not guaranteed as one sequence. Trystero may expose fewer facts; unknown not invented. Exact mapping and deadlines 7.11.

Основания: W3C WebRTC; NET-TR09/16; NET-TRUST08; TS-NT16.

Verification gate: 7.8/11/41: state permutations and truthful readiness..

### 7.7.15. Binary message boundary (NET-RTC15)

Alternatives: A. send arbitrary Game object; B. use string JSON at transport; C. binary bytes with bounded checks.

**Принято:** Choose C. Native channel binaryType=arraybuffer for receive; send typed byte span, preserve message boundary, no implicit decoding. Raw reserve checks actual type/length, context and queue budgets before retaining; wrong/unexpected payload triggers typed reject/fault according to policy. Trystero may deliver decoded SDK payload rather than native event, normalize verified binary representation only. Core copy/custody from NET-TR08 preserved. Browser allocation before JS receive cannot always be prevented; bound retention, reject oversize, close where possible.

Основания: NET-TR03/07/08/13; W3C WebRTC; pinned peer.ts line329.

Verification gate: 7.8/21/24/46: binary variants, subarray and oversized receive..

### 7.7.16. Message limits (NET-RTC16)

Alternatives: A. assume all browsers accept unlimited; B. hardcode 64KiB as universal safe; C. finite cap from negotiated/observed limits and policy.

**Принято:** Choose C. Observe pc.sctp.maxMessageSize where available; W3C negotiated value may be Infinity if unbounded, not app permission; unknown distinct. RFC8831 recommends limiting messages to 16KB when interleaving unavailable; this is HOL guidance not universal max. Raw candidate initial conservative frame cap 16 KiB including app framing, min with actual known finite native limit and policy; not final RP logical payload limit. If observed limit too small/unknown capability, verify supported safe path or fail, not assume. SDK fragmentation internally, do not force raw cap onto logical action payload without 7.8/12 audit. Actual limits 7.24/46/47.

Основания: RFC8831; W3C WebRTC; MDN maxMessageSize; NET-TR13.

Verification gate: 7.8/12/24/47: actual mixed-browser message sizes, overhead and fragmentation..

### 7.7.17. Native send semantics (NET-RTC17)

Alternatives: A. send() void equals delivered; B. wait for arbitrary remote receipt; C. map local evidence conservatively.

**Принято:** Choose C. Raw adapter calls send only on current expected open channel, checks bounds and capacity first. Successful synchronous call establishes local API acceptance, not remote receive or application commit; exact localComplete evidence documented per adapter. send may throw invalid state, buffer or size error; classify based on actual observation, no guessed nondelivery after possible handoff. Abort/timeout cannot retract data already accepted by native transport; settle tickets as NET-TR06/14. Trystero Promise may have different transfer-level evidence, audit 7.8.

Основания: W3C WebRTC; MDN send; NET-TR06/14/15; NET-PR15.

Verification gate: 7.8/12/23/29: close/send race and lost posthandoff data..

### 7.7.18. Backpressure and HOL (NET-RTC18)

Alternatives: A. send until browser throws; B. bufferedAmount=0 means delivered; C. explicit bounded offers and drain.

**Принято:** Choose C. Raw adapter uses bufferedAmount and bufferedAmountLowThreshold/low event where supported, rechecks actual state/capacity on wakeup, bounded queue and deadline, no polling busy loop. bufferedAmount is local queued payload, not wire bytes, all browser memory, remote receipt or RTT. Do not infer native state from SDK public progress without audit. One reliable ordered lane can stall newer messages; multiple channels not independent network QoS. Prioritize/coalesce only before accepted handoff per Match policy; no recall already queued native message. Limits and bulk segmentation 7.12/24/47.

Основания: NET-TR12/13/20/21; RFC8831; MDN bufferedAmount; NET-REQ22.

Verification gate: 7.8/12/47: loss/HOL, buffer high-water, slow drain and close..

### 7.7.19. Receive dispatch (NET-RTC19)

Alternatives: A. onmessage calls Game.step; B. unbounded callback queue; C. deferred bounded Core queue.

**Принято:** Choose C. Native event adapter checks live context, expected channel, binary payload and limits; enqueue complete owned messages and deferred neutral change notification. Match drains and validates schema/role/current generation at controlled boundary; no synchronous tick reentrancy. No hidden game state or native objects crossing. SDK reassembly and pre-receive budget must be audited; reliable receive overflow explicit fault, not silent discard. Untrusted data never drives native restore.

Основания: NET-TR07/08/11; NET-EXEC11/12; NET-TRUST16/20.

Verification gate: 7.8/21/24/46/51: wrong channel, queue overflow and stale event..

### 7.7.20. Reconnect and ICE restart (NET-RTC20)

Alternatives: A. reconnect recreates Host; B. always restart ICE; C. bounded policy and explicit context.

**Принято:** Choose C. Native restartIce/offer with ICE restart requests new ICE gathering/negotiation, not guarantee successful repair. Same native context may survive transient route loss; replacement PC/channel needs new technical endpoint ref and application re-admission. No independent competing restart/renegotiation loops; guard generations and deadlines. Trystero actual reconnect/restart control not assumed exposed. No automatic host migration, Game rewind, recovered command result or hidden session continuation. Policies 7.11/41–44.

Основания: MDN restartIce; NET-TR09/10/19; NET-AUTH05/20; NET-TRUST22.

Verification gate: 7.8/11/42: same context resume, new endpoint, restart failure..

### 7.7.21. Cleanup (NET-RTC21)

Alternatives: A. rely on GC/unload; B. close channel means all peer resources gone; C. explicit dependency cleanup.

**Принято:** Choose C. Invalidate routing and pending negotiation operations first, stop sends, settle tickets conservatively, detach handlers/timers, close owned channels and PC where native owner has control, clear candidate queues/references. close() synchronous native request is not remote app ACK, do not promise remote observation. If SDK owns PC, use audited SDK APIs only; no reach into private fields or double close. Distinguish logical endpoint release and group native closure; 7.8 per-peer eviction gate. Late promises/events cannot reopen owner.

Основания: NET-TR19; ARCH-CO14/16; W3C WebRTC; NET-EXEC20.

Verification gate: 7.8/11/44: partial init, late signal, repeated close and native resource evidence..

### 7.7.22. Diagnostics (NET-RTC22)

Alternatives: A. expose entire getStats report; B. ping equals one-way latency; C. selected bounded observations.

**Принято:** Choose C. Raw adapter may sample getStats selected candidate pair/transport, RTT where defined, data channel bytes/messages and local buffer; specify source, units, observed time and missing data. ICE pair RTT not application RTT or one-way delay, candidate pair IDs not semantic identity, browser stats not complete wire accounting. No raw address/candidates/SDP/credentials or full stats dump in default logs. Trystero may expose limited diagnostics only; exact mapping 7.8/46. No telemetry service.

Основания: NET-TR16/21; NET-TRUST18; TS-NT17; W3C WebRTC.

Verification gate: 7.10/26/46/47: unknown metrics, route classification and safe stats..

### 7.7.23. Execution context (NET-RTC23)

Alternatives: A. move RTC to mandatory worker; B. use shared Game memory; C. existing main-thread context.

**Принято:** Choose C. Baseline Core remote adapter and Match main thread per 7.5. Browser internally handles transport, callbacks external to Game; no reliance on RTCPeerConnection in worker or required SAB/isolation. If full Game later moves to worker, RTC and session remain main-thread with explicit semantic worker port; no native handles or network dependency crossing. Background throttling/suspend can affect callbacks, deadlines and authority; no guarantee tab runs at 60Hz when hidden. Lifecycle policy 7.44.

Основания: NET-EXEC21/22; ARCH-MATCH20; NET-TR09/14.

Verification gate: 7.44/47/51: hidden tab, sleep/wake and scheduler evidence..

### 7.7.24. Adapter comparison and selection gates (NET-RTC24)

Alternatives: A. implement raw alongside SDK now; B. assume wrapper exposes everything; C. audit then choose.

**Принято:** Choose C. Native WebRTC standard establishes possible features, not pinned library public capability. Trystero candidate must meet required delivery semantics, bounded send/receive, peer identity, resource eviction, cleanup, route/diagnostic evidence as necessary. Source evidence line references in §1 and §9; full 7.8 audit including public options/plugins, not confirmed by grep. If gate fails, compare raw WebRTC/PeerJS reserve including signaling infrastructure and cost, explicit supersession. No parallel libraries, prototype or install now.

Основания: TS-NT01/19/20; NET-TR18/24; NET-REQ04/24.

Verification gate: 7.8/12/47/52: exact capability matrix and evidence..

### 7.7.25. Verification and handoff (NET-RTC25)

Alternatives: A. API presence proves connectivity; B. same-tab mock proves P2P; C. layered conformance and real paths.

**Принято:** Choose C. 7.7 selects native design boundaries, not exact Trystero implementation. Verify paired Local contract, raw/native browser behavior where applicable, actual pinned adapter, mixed browsers, physical computers on separate networks, loss/jitter/large transfer, cancellation and no media prompts. Record versions, actual selected paths and test denominators. No live relay probe, code/config/install/deployment or Blind write. Next 7.8 pinned Trystero integration audit.

Основания: NET-REQ24; NET-TR23/24; NET-EXEC24; TS-NT19.

Verification gate: 7.51/52; 8/11/13: scenario/oracle/evidence trace..

## 4. Native architecture and ownership

```mermaid
flowchart TD
 M[Match protocol / session] --> T[Core neutral Transport]
 T --> A[Private WebRTC adapter]
 A --> O[Native peer owner or SDK-owned context]
 O --> PC[RTCPeerConnection]
 PC --> DC[RTCDataChannel]
 DC --> SCTP[SCTP]
 SCTP --> DTLS[DTLS]
 DTLS --> ICE[ICE selected path]
 O --> S[Signaling adapter]
 PC -. candidate gathering .-> ST[STUN]
 ICE -. conditional reserve .-> TU[TURN]
```

Logical layers and runtime ownership, not actual import graph. Signaling does not carry gameplay; STUN assists discovery, TURN may relay encrypted transport packets. Trystero owns native objects in its adapter path; raw reserve would implement owner explicitly. No direct access to private SDK object or second raw negotiation alongside SDK. Local transport independent, Solo no transport.

| Native component | Owner | Neutral boundary |
| --- | --- | --- |
| RTCPeerConnection and native config | remote adapter peer context / SDK | technical endpoint readiness and observed state |
| SDP offer/answer and negotiation operations | peer negotiation owner | bounded signaling transport; no Match SDP |
| ICE candidates, generation and selected route | browser plus adapter staging | route classification if observed |
| RTCDataChannel and native buffered bytes | native context | supported lane, bounded send/receive and optional metrics |
| SCTP / DTLS | browser | channel security and delivery capability, not application trust |
| Signaling/group lease | adapter and acquiring session owner | group readiness/endpoints, close |
| Endpoint ref | Core | Match binds current admission context |
| Application protocol | Match | semantic message validation and routing |
| Game | domain owner | public source-agnostic operations only |

## 5. Negotiation and candidate exchange

```mermaid
sequenceDiagram
 participant A as Initiating RTC peer
 participant S as Signaling
 participant B as Receiving RTC peer
 A->>A: create PC, bind handlers, create expected data channel
 B->>B: create peer context and bind handlers
 A->>A: set local offer description
 A->>S: actual local offer + technical context
 S->>B: offer
 B->>B: validate context, set remote offer
 B->>B: set local answer
 B->>S: actual local answer + context
 S->>A: answer
 A->>A: set remote answer
 par trickle candidates A to B
 A->>S: current local ICE candidate
 S->>B: candidate
 B->>B: stage until matching remote description, add
 and trickle candidates B to A
 B->>S: current local ICE candidate
 S->>A: candidate
 A->>A: stage until matching remote description, add
 end
 Note over A,B: ICE checks, DTLS/SCTP setup, expected channel open
 Note over A,B: only technical readiness; application admission later
```

Illustrative normal path, not literal order of all ICE events or final signaling schema. Candidate callbacks may precede description delivery. Technical negotiation initiator/polite/impolite and ICE controlling/controlled roles independent of RP Host. Browser-generated descriptions, do not manually edit SDP. End-of-candidates indication (empty candidate string for generation) and all-gathering-complete event (null candidate) distinguished according to native API/adapter semantics. No forwarding arbitrary candidate to wrong generation.

### 5.1 Candidate and collision guard

| Event | Native reserve policy |
| --- | --- |
| Offer in stable current context | apply remote description, produce valid answer |
| Simultaneous offers | perfect-negotiation complementary roles; ignore or rollback/accept as applicable |
| Candidate before remote description | bounded stage keyed to accepted negotiation context |
| Candidate for ignored offer | discard only that obsolete context's candidate |
| Candidate for old ICE generation | reject stale, never carry into new context |
| Invalid description/candidate | typed technical failure; no guessed success |
| Async completion after close | ignore state publication, release any acquired resource |
| ICE restart requested | explicit negotiation, no competing restart loop |

Native reserve tracks operation serialization and negotiation generation; exact signaling message IDs and authentication 7.9. Pinned Trystero internally handles negotiation; do not duplicate this machinery around library. No claim that current SDK implements all selected native reserve policies until audit.

## 6. Native state axes

| Axis | Native values / evidence | Meaning |
| --- | --- | --- |
| signalingState | stable, have-local-offer, have-remote-offer, have-local-pranswer, have-remote-pranswer, closed | SDP negotiation state, not session readiness |
| iceGatheringState | new, gathering, complete | local candidate gathering |
| iceConnectionState | new, checking, connected, completed, disconnected, failed, closed | ICE connectivity |
| connectionState | new, connecting, connected, disconnected, failed, closed | aggregate PC connection state |
| SCTP state | connecting, connected, closed if exposed | SCTP transport |
| channel readyState | connecting, open, closing, closed | individual channel usable condition |
| technical group | NET-TR group snapshot | discovery infrastructure / owned context |
| application admission | Match state | unrelated to native open alone |

Event ordering across axes not guaranteed. A PC can be connected before expected channel open. A temporarily disconnected route may recover; native failed may need explicit restart or replacement, but neutral endpoint marked terminal cannot resurrect. Neutral opening/open/interrupted/closing/closed/failed states use actual adapter evidence and current context. If SDK lacks specific state observation, unknown/unavailable; do not synthesize detailed ICE/DTLS cause. Exact mapping 7.11. Application admission and readiness follow 7.15/18.

```mermaid
stateDiagram-v2
 [*] --> Opening
 Opening --> Usable: expected channel open and current context
 Opening --> Fault: terminal failure
 Usable --> Interrupted: observed temporary path loss
 Interrupted --> Usable: same live context proven
 Interrupted --> Fault: terminal or deadline policy
 Usable --> Closing: owner close
 Opening --> Closing: cancel
 Interrupted --> Closing: owner close
 Fault --> Closing: cleanup
 Closing --> Released
 Released --> [*]
```

Conceptual neutral owner view; not literal native PC state machine. Fault/Released cannot re-enter usable. Native route repair may occur without replacing context if verified; new PC/channel replacement gets new endpoint ref. No automatic session recovery or authority migration.

## 7. DataChannel options and delivery

| Native configuration | Ordered? | Reliability | MVP status |
| --- | --- | --- | --- |
| ordered=true, both partial bounds absent | yes | reliable while viable | baseline |
| ordered=false, bounds absent | no | reliable while viable | reserve |
| ordered=false, maxRetransmits=0 | no | no retransmission requested | reserve |
| ordered=false, maxRetransmits=n | no | limited retransmissions | reserve |
| ordered=true/false, maxPacketLifeTime=ms | selected | time-bounded transmission attempts | reserve |

maxRetransmits and maxPacketLifeTime mutually exclusive; options immutable per created channel. Reliable does not guarantee delivery after channel/peer failure. Lifetime bound is not end-to-end delivery deadline. No order across channels, no exactly-once app semantics, no independent congestion guarantee. Multiple streams may improve some HOL effects if actual interleaving exists, still share SCTP/path resources. Trystero action names not native lanes. No final channel-per-message-class design here; 7.12/24/47 require evidence.

Candidate raw reserve configuration illustration (not code to implement now):
```ts
// Core private native adapter only.
const channel = pc.createDataChannel(agreedLabel, {
  ordered: true,
  negotiated: false,
});
channel.binaryType = 'arraybuffer';
// No maxRetransmits / maxPacketLifeTime in baseline.
// bind handlers under current peer owner and context
```

agreedLabel is conceptual, not final protocol constant. No manual SDP editing, extra channel or media track. Trystero owns its channel label/options. Incoming channel event validated against expected context/parameters; no acceptance of arbitrary channel as app lane. Exact adapter public capability report 7.8/12.

## 8. Byte limits, send and backpressure

```mermaid
flowchart LR
 M[Match encoded bytes] --> O[Core bounded offer]
 O --> Q[Pending transport bytes]
 Q --> S[Native or SDK send]
 S --> B[Native outgoing buffer]
 B --> C[SCTP/DTLS/ICE]
 C --> R[Remote message or SDK reassembly]
 R --> D[Bounded receive/drain]
 D --> P[Match validation]
```

Separate app logical message size, SDK transfer/reassembly, native SCTP user message, browser outgoing buffer and network packets. Native maxMessageSize reflects negotiated native send limit where exposed; Infinity is not permission for unlimited app allocation. RFC8831 recommends limiting message size to 16KB if interleaving unavailable. Initial conservative raw native frame cap candidate 16 KiB total including framing (min with verified actual limit/policy); not universal WebRTC max or RP logical message limit. If known actual limit smaller, adapt explicit frame policy; if unknown, verify safe path before use. Trystero internally fragments; audit actual frame size and logical receive cap in 7.8. No second mandatory native fragmentation layer.

| Send stage | Evidence |
| --- | --- |
| offer rejected | no work accepted by transport |
| offer accepted | copied bytes and local ticket |
| native send returns successfully | local API accepted data, no remote receipt |
| bufferedAmount decreases | observed local buffer progress only |
| SDK send resolves | adapter-specific evidence to audit, no Game result |
| peer application receives | protocol-level receipt if defined |
| Game commits | authoritative semantic result, outside Core |

Raw send only when current expected channel readyState=open and owner permits; catch native exceptions, map safely. Closing/closed not accepted even if browser silently discards some sends. Abort/timeout does not retract native accepted bytes. Preserve NET-TR settlement notHandedOff vs indeterminate proof. Use bufferedAmountLowThreshold wakeup plus recheck current buffer/owner, finite deadline and queue caps; no busy-spin. Native bufferedAmount not total network memory/wire/receipt. Pending outbound 256KiB, bulk receive 4MiB and 64KiB/s W2 candidate budgets retained, not new verified limits.

Illustrative arithmetic: 16 KiB native message at 64 KiB/s payload service rate occupies 250ms of equivalent service time, without overhead/queueing/retransmits. A 4 MiB transfer consists of at least 256 such payload-sized units before framing overhead. These are size/service examples, not predicted RTT/HOL, actual bandwidth, allowed transfer or selected final chunk. 7.12/24/47 evaluate cadence, control latency and bulk fairness. Do not use max queue as normal target.

## 9. Native capability vs pinned library evidence

| Capability | Native WebRTC | Trystero 0.27.0 source observation | Open gate |
| --- | --- | --- | --- |
| Peer creation | RTCPeerConnection | peer.ts owns PC | exact lifecycle/public access |
| Data-only channel | createDataChannel | line485 default data | no media invocation, actual lane |
| Binary receive | binaryType | line329 arraybuffer | SDK public payload/custody |
| Offer/answer | description APIs | 506–539, 694–724 | actual collision/generation behavior |
| Candidate exchange | icecandidate/addIceCandidate | 233/296/323,539 | queue bounds and stale generations |
| Partial reliability | channel creation options | default single data channel | public custom lane not confirmed |
| Native buffer | bufferedAmount/low event | internal peer-transport from 7.6 | public visibility and submission bounds |
| Native max message size | pc.sctp.maxMessageSize | internal frame logic from 7.6 | logical cap/public options |
| Native per-peer close | channel.close/pc.close | private native owner; base Room no per-peer close | supported eviction, not private access |
| ICE restart | restartIce / restart offer | public control unconfirmed | actual reconnect/recovery policy |
| Route/RTT stats | getStats | public observation unconfirmed | optional safe diagnostics |
| SDK group leave | not native group concept | Room.leave | actual cleanup evidence |

Raw WebRTC reserve provides direct browser control but must implement discovery/signaling, negotiation, secure endpoint binding, candidate/resource lifecycle and bounded message handling under same requirements. PeerJS reserve also needs separate API/service/terms audit. No automatic choice, no parallel installation or code. 7.8 audit required before accepting Trystero as implementation baseline; 7.12/47 determine delivery/performance suitability.

## 10. Candidate private owner contracts and file boundaries

Illustrative ownership contracts, not actual TypeScript source or final signature:
```ts
// Internal to raw WebRTC reserve; not Match-facing.
interface iNativePeerContext {
  readonly ref: tEndpointRef;
  readonly pc: RTCPeerConnection;
  readonly operationGeneration: number;
  // negotiation, candidate staging, expected channel and cleanup owned here
}
interface iNegotiationPort {
  acceptSignal: (data: unknown) => void; // bounded validation by adapter
  requestRepair: () => void; // policy/deadline controlled
  dispose: () => void;
}
```

These show native object confinement, not authorization or implementation. Native context mutable state and operation serialization private; no raw signal exposed through neutral endpoint. Actual SDK adapter does not instantiate raw reserve contexts or access SDK private fields. 7.6 neutral API unchanged. Browser objects, DOMException mapping and AbortSignal remain Core external boundary, never Game.

Candidate responsibility tree under apps/client/src/core/platform/tool/transport/adapters/web/:
- web adapter entry and owner wiring
- technical group/peer lifecycle
- negotiation and candidate staging (SDK-owned if Trystero selected; only raw reserve internal modules if needed)
- channel IO, binary normalization and technical bounds
- optional diagnostics/error mapping

No new files now, no empty folders or reserve implementations. Exact tree 7.50. Maintain no Core -> Match/Game/Engine/Config, no Match -> SDK, no root network package.

```mermaid
flowchart TD
 WebAdapter --> PeerOwner
 WebAdapter --> GroupOwner
 WebAdapter --> NeutralTypes
 GroupOwner --> PeerFactory
 GroupOwner --> SignalingPort
 GroupOwner --> NeutralTypes
 PeerFactory --> PeerOwner
 PeerFactory --> NativeConfig
 PeerOwner --> Negotiation
 PeerOwner --> ChannelIO
 PeerOwner --> Stats
 PeerOwner --> NativeConfig
 PeerOwner --> NeutralTypes
 Negotiation --> CandidateStage
 Negotiation --> SignalingPort
 Negotiation --> NativeConfig
 ChannelIO --> BoundedQueues
 ChannelIO --> NeutralTypes
 Stats --> NeutralTypes
 CandidateStage --> NativeConfig
 BoundedQueues --> NeutralTypes
```

Conceptual raw-reserve responsibility/port graph 12 nodes, 21 edges, DFS active-stack cycle check passed. Consumer-before-provider order WebAdapter → GroupOwner → PeerFactory → PeerOwner → Stats → ChannelIO → BoundedQueues → NeutralTypes → Negotiation → SignalingPort → CandidateStage → NativeConfig. This is not an implemented import graph or requirement to create raw reserve files. Trystero adapter simpler if it owns native responsibilities. 7.50 merges actual selected architecture.

## 11. Cleanup, recovery and diagnostics

Stop new offers/routing, invalidate current operation/negotiation context, cancel pending bounded work, settle tickets according to evidence, detach listeners/timers, release channel and PC under actual native owner, clear candidate queues and references; group releases all owned peers. If SDK owns native resources use public audited mechanism only, no double close. Logical endpoint close is not proof of native release or remote receipt. Actual close order/timeouts 7.11/44. ICE restart may preserve PC but can fail; replacement requires new endpoint ref and application admission. No hidden authority transfer, no new Game during native repair.

| Observation | Meaning | Caveat |
| --- | --- | --- |
| connectionState/iceConnectionState | local native state | not Game status or exact cause |
| selected candidate pair | observed current path | only classify direct/relay when evidence available |
| candidate pair RTT | native path observation in seconds per stats contract where available | not application RTT or one-way delay |
| channel bytes/messages sent/received | native counters | not total wire bytes or successful commands |
| bufferedAmount | local outgoing queued payload bytes | not whole process memory or receipt |
| local monotonic timestamps | elapsed technical observations | not directly comparable between devices |

Optional stats only when supported and necessary; source/time/units and unknown explicit. No raw candidate addresses, SDP, keys, credential strings or complete raw stats dump by default. No external telemetry. Main thread per 7.5; worker reserve whole Game only, browser RTC not required in worker. Background timer throttling and sleep/wake separate policy 7.44.

## 12. Verification matrix

| Scenario | Required later oracle |
| --- | --- |
| Data-only connection | no media access, expected binary channel |
| Normal negotiation | actual offer/answer and channel readiness, no premature admission |
| Glare | valid collision resolution without second authority |
| Early/old ICE candidates | bounded stage and generation-correct application |
| Native/SDK unsupported lane | explicit unsupported capability, no silent fallback |
| Oversized binary data | safe cap/typed failure, bounded retained allocations |
| Send/close/timeout race | exactly one local settlement, no false receipt |
| Slow native drain / large transfer | queue high-water, critical-message delay and no busy loop |
| Temporary disconnected vs failed | actual status and bounded repair, no stale owner |
| New connection replacing old | fresh endpoint and application re-admission |
| Partial init / repeated close | resource ledger and late callback suppression |
| Chrome/Edge/Firefox mixed pairs, Safari additional | actual versions and supported path evidence |
| Two physical devices across LAN/ISPs/CGNAT/restrictive network | actual selected candidate route, setup and failure metrics |
| Solo | no native RTC/relay or local pair acquisition |
| No raw native API leaks | public types/import and runtime ownership checks |

Design scenarios only. No tests run, no measured route success or browser compatibility guarantee. 7.51 maps risk IDs to scenarios; 11/13 actual runtime evidence.

## 13. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-RTCR01 | Native WebRTC features mistaken for Trystero public capabilities | Critical | 7.8/12/47 (11/13 practical where applicable) | pinned API/source and actual adapter |
| NET-RTCR02 | Native PC or SDK exposed to Match/Game | Critical | 7.48/50;9/12 (11/13 practical where applicable) | dependency and public contract checks |
| NET-RTCR03 | Multiple candidate PCs unbounded or never released | Critical | 7.8/11/15 (11/13 practical where applicable) | bounded candidate ownership and resource ledger |
| NET-RTCR04 | Browser feature probe treated as actual route proof | High | 7.10/51/52 (11/13 practical where applicable) | mixed-browser physical route matrix |
| NET-RTCR05 | Data-only connection requests unnecessary media permissions | High | 7.8/45 (11/13 practical where applicable) | no media API invocation |
| NET-RTCR06 | SDP or ICE candidate raw data leaked via logs | Critical | 7.9/45/46 (11/13 practical where applicable) | redaction and payload inspection |
| NET-RTCR07 | Signaling peer binding or fingerprint integrity assumed | Critical | 7.8/9/15/45 (11/13 practical where applicable) | actual audited handshake |
| NET-RTCR08 | Concurrent offers create negotiation deadlock | Critical | 7.8/11 (11/13 practical where applicable) | glare/rollback tests |
| NET-RTCR09 | Candidate before description rejected or unbounded staging | Critical | 7.8/10/11 (11/13 practical where applicable) | bounded current-generation queue |
| NET-RTCR10 | Old ICE candidates applied to replacement negotiation | Critical | 7.8/10/11 (11/13 practical where applicable) | restart and ignored offer fixtures |
| NET-RTCR11 | ICE controlling role or route change interpreted as authority | Critical | 7.13/42 (11/13 practical where applicable) | separate identity and capability |
| NET-RTCR12 | Direct connection unavailable under restrictive NAT | Critical | 7.10/47/51 (11/13 practical where applicable) | actual independent networks |
| NET-RTCR13 | Mandatory TURN or provider secret introduced silently | Critical | 7.10/45/47 (11/13 practical where applicable) | config/credential/cost gate |
| NET-RTCR14 | Unexpected channel accepted as valid protocol lane | Critical | 7.8/12/15 (11/13 practical where applicable) | channel identity/role and bounds |
| NET-RTCR15 | Ordered false assumed to imply unreliable delivery | High | 7.12/49 (11/13 practical where applicable) | capability and policy fixture |
| NET-RTCR16 | Multi-channel delivery assumed independent congestion | High | 7.12/47 (11/13 practical where applicable) | concurrent bulk/control measurement |
| NET-RTCR17 | PC connected or channel open mistaken for session active | Critical | 7.11/15/18 (11/13 practical where applicable) | independent native/application states |
| NET-RTCR18 | Wrong binary type or byte span mishandled | Critical | 7.8/21/24 (11/13 practical where applicable) | exact bytes, invalid type and copy |
| NET-RTCR19 | Native maxMessageSize assumed universal or infinite app budget | Critical | 7.12/24/46 (11/13 practical where applicable) | observed cap and oversize tests |
| NET-RTCR20 | Large SCTP message blocks critical traffic | Critical | 7.12/47 (11/13 practical where applicable) | loss and bulk HOL scenario |
| NET-RTCR21 | Native send return interpreted as peer receipt/commit | Critical | 7.23/29 (11/13 practical where applicable) | lost after handoff |
| NET-RTCR22 | bufferedAmount zero treated as remote delivery or all memory | High | 7.12/46/47 (11/13 practical where applicable) | separate native/application metrics |
| NET-RTCR23 | Low buffer event race causes stuck or busy-spin sender | Critical | 7.12/24 (11/13 practical where applicable) | recheck, deadline, close races |
| NET-RTCR24 | Native onmessage reenters Game or overflows receive queue | Critical | 7.21/24/46/51 (11/13 practical where applicable) | deferred bounded receive |
| NET-RTCR25 | ICE restart/reconnect revives stale context or creates authority | Critical | 7.11/42/43 (11/13 practical where applicable) | replacement and surviving-host tests |
| NET-RTCR26 | Native cleanup or SDK logical close reported as verified release | Critical | 7.8/11/44 (11/13 practical where applicable) | actual resource evidence |
| NET-RTCR27 | getStats or ping assumed accurate one-way delay | High | 7.26/46 (11/13 practical where applicable) | metric source and unknown handling |
| NET-RTCR28 | Hidden-tab throttling interrupts authority without policy | Critical | 7.44/47 (11/13 practical where applicable) | sleep/wake and visibility test |
| NET-RTCR29 | Raw reserve selected without signaling/terms/cost audit | Critical | 7.9/47/52 (11/13 practical where applicable) | explicit supersession |
| NET-RTCR30 | Mock or standards conformance treated as actual runtime success | High | 7.51/52 (11/13 practical where applicable) | separate real browser/route evidence |

All records open. Inherited NET-REQR/PRR/AUTHR/TRUSTR/EXECR/TRR and TS-NTR risks remain tracked; no closure or deduplication. 7.51/52 trace and review.

## 14. Handoff

25 decisions, 30 risk records (23 Critical, 7 High). Selected data-only native architecture, one reliable ordered baseline, technical negotiation/ICE role separation, explicit state axes, bounded binary transport and conditional raw reserve. Native capabilities verified against standards, pinned Trystero source focused inspection only; no full adapter suitability, actual browser/route, security audit, exact frame/message limits, QoS or cleanup guarantee. Next 7.8 — Trystero Integration: complete pinned library API/source/config/plugin audit, map public capabilities, security, limits, lifecycle, blockers and reserve decision. No code, installs, prototypes, provider activation, deployment or Blind writes.
