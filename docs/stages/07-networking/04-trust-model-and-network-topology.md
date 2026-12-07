# Rivet Paradox — Trust Model & Network Topology

## 7.4 — Trust Model & Network Topology

**Дата:** 2026-12-07.  
**Статус:** принятые trust and topology decisions; practical evidence open.  
**Baseline:** djakuzi/build-and-break, main, b39b1861002170a37a7948d2074cbfd744dc4fc2.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Principles](02-networking-architecture-principles.md); [Authority](03-network-authority.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.

## 1. Sources and method

Re-read 7.1–7.3, [5.17 Networking](../05-tech-stack/17-networking-technologies.md), [4.4 Session & Lobby](../04-ui-ux/04-session-and-lobby.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md). Preserve explicit 6.42 refinements and 7.3 single creator-device authority for both shared modes. Read pinned [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md); reference is target design, not network implementation. Read pinned Trystero [types.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts), which separates userId/peerId and defines relay/room error and identity contracts, and [Nostr implementation](https://github.com/dmotz/trystero/blob/0.27.0/packages/nostr/src/index.ts), default redundancy 5. This is a focused review, not complete cryptographic/source audit.

Public sources reviewed 2026-12-07: [RFC 8827 WebRTC Security Architecture](https://www.rfc-editor.org/rfc/rfc8827.html), [RFC 8826 security considerations](https://www.rfc-editor.org/info/rfc8826/), [RFC 8445 ICE](https://www.rfc-editor.org/rfc/rfc8445.html), [RFC 8656 TURN](https://www.rfc-editor.org/rfc/rfc8656.html), [RFC 8828 IP address handling](https://www.rfc-editor.org/rfc/rfc8828.html), [Trystero identity docs](https://trystero.dev/docs/identity/), [connection docs](https://trystero.dev/docs/connections/), [signaling docs](https://trystero.dev/docs/signaling-strategies/). Related standards for later review: [RFC 8831 Data Channels](https://www.rfc-editor.org/rfc/rfc8831.html), [RFC 8489 STUN](https://www.rfc-editor.org/rfc/rfc8489.html). Live library documentation may differ from 0.27.0; use pinned source to establish actual behavior in 7.8–9, not latest-site guarantees. No external availability, terms, route success or security certification.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-TRUST01 | Trust vocabulary | Separate authority, identity, authorization and trust |
| NET-TRUST02 | Threat assumptions | Browser and delivered application are local trust roots |
| NET-TRUST03 | Logical topology | Two admitted players, one authority |
| NET-TRUST04 | Direct route | Browser-selected direct ICE route |
| NET-TRUST05 | Signaling plane | External discovery only |
| NET-TRUST06 | STUN boundary | Address discovery and connectivity, no gameplay service |
| NET-TRUST07 | TURN reserve | Optional relayed transport, same authority |
| NET-TRUST08 | Route and connectivity states | Separate discovery, ICE, transport and admission |
| NET-TRUST09 | Static delivery | HTTPS distribution separate from session |
| NET-TRUST10 | Role domains | Separate user, endpoint, seat, initiator and authority |
| NET-TRUST11 | Invitation trust | Private bearer capability plus explicit admission |
| NET-TRUST12 | Pre-admission boundary | Technical connection without game membership |
| NET-TRUST13 | Endpoint and authority binding | Current-context verification on both sides |
| NET-TRUST14 | Secure transport boundary | DTLS protects channel, not application semantics |
| NET-TRUST15 | Direction authorization | Message categories constrained by role and lifecycle |
| NET-TRUST16 | Layered validation | No remote trust shortcuts |
| NET-TRUST17 | Information scope | Project permitted facts before transmission |
| NET-TRUST18 | Privacy boundary | Minimize metadata; no anonymity promise |
| NET-TRUST19 | Replay and stale context | Reject previous generations and repeated effects |
| NET-TRUST20 | Resource and abuse boundaries | Bound pre-auth and admitted workloads |
| NET-TRUST21 | Host trust and cheating | Casual private play only |
| NET-TRUST22 | Failure boundaries | Availability and correctness distinct |
| NET-TRUST23 | Lifecycle and privacy of local path | Local transport not a new trust domain |
| NET-TRUST24 | Verification and limits | Test actual routes and trust assumptions |

## 3. Decisions

### 7.4.1. Trust vocabulary (NET-TRUST01)

Alternatives: A. Host trusted by definition; B. all peers equal writers; C. operational authority under explicit threat assumptions.

**Принято:** Choose C. Authority is acceptance of domain results for one run among conforming clients, not proof of correct execution. Authentication identifies a credential/endpoint, authorization grants a capability, Game permissions govern domain actions. Distinguish transport confidentiality/integrity from honest simulation and user identity. No external trusted referee.

Основания: NET-AUTH01/02/15; NET-PR04/12; RFC8827.

Verification gate: 7.13/15/45: role/capability and threat review.

### 7.4.2. Threat assumptions (NET-TRUST02)

Alternatives: A. browser sandbox guarantees honest peer; B. trust nothing and promise security; C. scoped threat model.

**Принято:** Choose C. Assume supported browser, intact OS/browser and intended HTTPS-delivered application for local correctness; remote application, messages, external services and network untrusted. A user controls own browser/devtools and can alter code/state. Compromised local OS, browser, distribution or dependencies can defeat client guarantees; supply-chain security remains later audit. No device attestation, DRM or impossible tamper-proof JS claim.

Основания: NET-REQ21; NET-AUTH15; RFC8826/8827.

Verification gate: 7.45/52; 9/12/13: dependencies, origin and threat scope.

### 7.4.3. Logical topology (NET-TRUST03)

Alternatives: A. full mesh; B. dedicated hub; C. one logical client-host link.

**Принято:** Choose C. Creator-device Host Runtime owns single authoritative Full Game for current run; Guest sends intent and receives scoped state. Host player-facing view uses same semantic admission policy. No spectator, third seat, peer forwarding, distributed object writer or dedicated service. Physical P2P and logical Client–Host independent. Local path 7.5; two admitted seats does not guarantee SDK only creates one raw connection during discovery.

Основания: NET-AUTH02/04/09; NET-REQ01/08; Blind Match flow.

Verification gate: 7.5/11/15: extra endpoint not admitted, no third Game participant.

### 7.4.4. Direct route (NET-TRUST04)

Alternatives: A. require manual address/port forwarding; B. force relay; C. ICE direct-first.

**Принято:** Choose C. Direct WebRTC DataChannel over viable ICE candidate pair, local LAN or across networks, using supported browser candidate gathering and connectivity checks. No forced manual port opening, no special LAN discovery or guaranteed offline LAN session; normal signaling may still need Internet even in LAN. Host ICE role (controlling/controlled) not application Host authority. Route can change without authority transfer.

Основания: TS-NT01/07; NET-AUTH05; RFC8445.

Verification gate: 7.7/10/11: actual candidates, route change, LAN vs remote tests.

### 7.4.5. Signaling plane (NET-TRUST05)

Alternatives: A. relay Game traffic through signaling; B. relay becomes room authority; C. rendezvous only.

**Принято:** Choose C. Public Nostr signaling candidate via pinned Trystero; relay carries bounded discovery/negotiation data, not commands, snapshots, authoritative roster, Game events or secrets in plaintext. Relays may observe traffic metadata, delay/drop/replay, rate-limit or refuse service. They do not authenticate RP participant or declare start. No external durable lobby database. Encryption/authentication details audited 7.8/9/14; no guarantee of privacy from metadata or live service availability.

Основания: TS-NT05/06/09/15; NET-REQ04/21; RFC8827; Trystero source.

Verification gate: 7.8/9/15: actual pinned signaling, relay outage, no gameplay payload.

### 7.4.6. STUN boundary (NET-TRUST06)

Alternatives: A. treat STUN as relay; B. use STUN identity as participant; C. technical connectivity service.

**Принято:** Choose C. STUN assists server-reflexive candidate discovery and ICE connectivity checks; it is not an authoritative Game endpoint or continuous gameplay forwarder. STUN service may observe source address/timing and be unavailable. Browser handles ICE credentials and checks; Core exposes neutral route diagnostics only as needed. Do not select or claim actual route from discovery alone.

Основания: TS-NT07; RFC8445/8489.

Verification gate: 7.10/11: STUN blocked/unreachable, actual selected pair and truthful status.

### 7.4.7. TURN reserve (NET-TRUST07)

Alternatives: A. mandatory TURN; B. embed provider master credential; C. conditional reserve.

**Принято:** Choose C. TURN forwards transport traffic if explicitly enabled with authorized feasible provider/credentials; DTLS remains endpoint-to-endpoint, relay sees metadata and encrypted traffic under expected protocol. Relayed P2P is not direct P2P and no automatic anonymity guarantee. No mandatory account, paid service, backend, credential endpoint or provisioning; no secret in bundle. No TURN configured by RP baseline. If direct fails, report limitation; detailed conditions/costs 7.10/47. Do not silently use signaling as TURN.

Основания: TS-NT08; NET-REQ04; RFC8656/8827/8828.

Verification gate: 7.10/47: credentials, costs, privacy and fallback gate; no unauthorized deployment.

### 7.4.8. Route and connectivity states (NET-TRUST08)

Alternatives: A. connected means playing; B. one failure category; C. separate status.

**Принято:** Choose C. Track infrastructure availability, discovered endpoint, candidate gathering/ICE, secure data channel, application admission, readiness, active run and interruption separately. Successful discovery does not mean transport opens; channel open does not grant seat; relay outage after direct link established does not necessarily terminate gameplay. Actual pinned SDK behavior and reconnection dependence tested later. No guessed failure cause or route success rate.

Основания: NET-PR10/20/22; UX-SL10/11; TS-NT16.

Verification gate: 7.11/15/18/41: independent transitions, partial relay failure.

### 7.4.9. Static delivery (NET-TRUST09)

Alternatives: A. deploy backend for trust; B. static origin considered trusted game referee; C. static app only.

**Принято:** Choose C. GitHub Pages serves application/assets over HTTPS; no authoritative simulation or player state database in hosting. Hosting/CDN receives ordinary HTTP metadata; cannot establish real player identity or enforce rules of modified remote browser. No mandatory registration or third-party tracking. Configured origin/app namespace prevents accidental environment collision, not authentication. CSP, dependency and URL policy detailed later; no deploy now.

Основания: TS-TP09; TS-NT18; NET-REQ02/04.

Verification gate: 7.16/45; 9/14/15: actual static delivery and security headers where supported.

### 7.4.10. Role domains (NET-TRUST10)

Alternatives: A. use SDK userId as all identities; B. trust name; C. distinct bindings.

**Принято:** Choose C. Display name is user-supplied label, SDK user identity is technical credential, peerId endpoint, admitted seat is external membership, ParticipantId is semantic Game identity. Creator privilege, authority designation, run generation and connection generation independently checked. No mandatory accounts, global identity or cross-device identity guarantee. Exact identifiers and persistence 7.13; same SDK user may represent multiple tabs; no two active endpoints in one seat.

Основания: NET-PR11; NET-AUTH04/05; TS-NT10; Trystero types.

Verification gate: 7.13–15: duplicated user/tabs, endpoint rotation, stale identity.

### 7.4.11. Invitation trust (NET-TRUST11)

Alternatives: A. predictable room name; B. possession grants immediate gameplay; C. secret and host admission.

**Принято:** Choose C. Invitation requires cryptographically strong unpredictable access material, private sharing, bounded lifetime/rotation/revocation policy and creator-controlled admission. Code/link formats, entropy and rate controls 7.14; short human code cannot be assumed equivalent to high entropy, no reliance on public hash alone. Possession proves knowledge not real-person identity or right to Game action. Host and guest must agree intended room/authority context before start. Do not expose invite in logs, analytics, relay cleartext or arbitrary redirect/query. URL fragment candidate later; not final format.

Основания: TS-NT09; UX-SL03/06; NET-REQ08/21.

Verification gate: 7.14/15/45: guessed/leaked/reused invite, wrong authority and expiry.

### 7.4.12. Pre-admission boundary (NET-TRUST12)

Alternatives: A. add participant on SDK join; B. send initial state first; C. bounded handshake.

**Принято:** Choose C. Newly connected endpoint remains unadmitted until protocol/version/room/role/identity and seat checks succeed. Only bounded handshake/error/close operations in pre-admission; no roster private fields, gameplay state, commands, full assets or arbitrary bulk. Reject third seat and duplicate endpoint, release candidate resources; SDK seat controls defense-in-depth only. Avoid assuming ability to block every low-level connection before SDK negotiation. No automatic trust on SDK callbacks.

Основания: NET-REQ08–10; NET-PR12; TS-NT10.

Verification gate: 7.11/15/16/24: pre-admission flood, third peer, invalid state.

### 7.4.13. Endpoint and authority binding (NET-TRUST13)

Alternatives: A. trust senderId in payload; B. accept any room member as Host; C. bind observed origin.

**Принято:** Choose C. Host binds observed technical endpoint and verified session credential to current admitted participant; guest binds expected authority to agreed session/run/connection context. Envelope claims checked against adapter origin, not routing authority. Rebinding only after explicit re-admission to surviving authority; reject old connection and mismatched direction. Authority claim and SDK transport role not sufficient; establish expected peer via invite/handshake trust mechanism designed 7.14/15. No claim cryptographic peer identity beyond validated mechanism.

Основания: NET-AUTH04/05/15; NET-PR11/12; RFC8827.

Verification gate: 7.13/15/22/42: spoofed envelope, wrong host, stale endpoint.

### 7.4.14. Secure transport boundary (NET-TRUST14)

Alternatives: A. plaintext fallback; B. encryption equals trust; C. encrypted transport plus independent validation.

**Принято:** Choose C. RTCDataChannel uses SCTP over DTLS; rely on browser's secure channel, bind negotiation/peer identity to session using audited adapter behavior. WSS protects connection to relay, not against relay itself; SDP fingerprint integrity and application admission matter. Trystero password/signaling protection candidate, pinned source audit 7.8/9. No custom cryptographic protocol by default, no plaintext gameplay fallback or unverified hand-rolled encryption. Do not claim end-to-end identity verification merely because DTLS is established.

Основания: RFC8831/8827; TS-NT15; NET-AUTH15.

Verification gate: 7.7–9/15/45: secure route, negotiation integrity and wrong peer checks.

### 7.4.15. Direction authorization (NET-TRUST15)

Alternatives: A. accept any message from admitted peer; B. rely on client UI; C. explicit registry direction/state.

**Принято:** Choose C. Guest may send eligible intents, service acknowledgements/requests and allowed lobby operations; authority only emits authoritative state, result and relevant start/commit control. Both may send appropriate handshake/clock/close messages per later registry. Host local player must not invoke authority-only control through player intent. Unknown message, wrong direction or invalid phase rejected before domain mutation. Exact message names, fields, state matrix and handling 7.19–24.

Основания: NET-AUTH07/09/15; NET-PR12/13/15; NET-REQ12.

Verification gate: 7.19/20/27/45: guest snapshot/result spoof, invalid phase.

### 7.4.16. Layered validation (NET-TRUST16)

Alternatives: A. TypeScript cast; B. SDK verification suffices; C. technical, protocol and semantic checks.

**Принято:** Choose C. Core bounds transport/reassembly and exposes actual endpoint; Match validates size/schema/version, role/direction/context/freshness, rate and correlation, maps to semantic participant; Game independently validates permission, target, resource, timing and rules. Host and guest normal paths follow same semantic constraints. Decode bounded and fail closed before expensive allocation/native parsing. No trust in remote transform/hit/energy/cost claims, no raw state write. Policy thresholds and codecs later.

Основания: NET-PR12/13/21; NET-AUTH09/11/12; TS-NT13–15.

Verification gate: 7.21/24/27/45/46: malformed, valid-but-unauthorized and oversized.

### 7.4.17. Information scope (NET-TRUST17)

Alternatives: A. broadcast world then UI hide; B. encrypt hidden fields to guest; C. recipient-specific Game projection.

**Принято:** Choose C. Game defines available records, fields, relationships and events; Match selects bound recipient, never expands scope. Do not send full native checkpoint, hidden graph endpoints/counts, allocators, pending FIFO, continuationRevision or stale authorization. Scope loss is not destruction; cached data no longer valid for current operations. Guest can inspect all received data, including metadata; no guarantee of side-channel absence or erasure of already disclosed information. Host device contains full facts, so cannot promise hidden facts secure against modified host.

Основания: ARCH-PROJ02–08/15; NET-PR16/17; NET-AUTH08/15/16.

Verification gate: 7.31–36/45: per-recipient payload/metadata and stale cache review.

### 7.4.18. Privacy boundary (NET-TRUST18)

Alternatives: A. claim private room hides IP; B. collect detailed telemetry; C. disclose unavoidable exposure.

**Принято:** Choose C. Direct peer may learn public/relevant network address; browser may hide some host candidates, not guarantee anonymity. Signaling relay/STUN/TURN/hosting can observe different IP/timing/traffic metadata. Relay-only privacy mode would need authorized TURN and correct candidate policy; not MVP. Local display name only needed peer-facing; no mandatory account, geolocation, fingerprinting, microphone/camera, voice chat or external analytics. Do not log SDP/candidates/keys/invite or raw private state by default; diagnostics 7.46.

Основания: RFC8826/8828/8656; TS-NT15/17; NET-REQ21/23.

Verification gate: 7.9/10/14/45/46: data inventory, actual route and redaction.

### 7.4.19. Replay and stale context (NET-TRUST19)

Alternatives: A. rely on reliable transport; B. use tick as identity; C. contextual freshness and bounded dedup.

**Принято:** Choose C. Bind messages to session, run, direction and current endpoint context as appropriate; verify ordering/sequence/correlation and duplicate semantics. Rejoin invalidates old endpoint context and reconciles unknown outcomes; do not blindly retry new operation IDs. DTLS replay protections do not replace application dedup across reconnect/retries. Exact windows, identity sizes and retention 7.22/23/29. No hidden Game continuationRevision on wire.

Основания: NET-PR11/15; NET-AUTH05/10/20; NET-REQ12.

Verification gate: 7.22/23/29/42: replay across same and replaced contexts.

### 7.4.20. Resource and abuse boundaries (NET-TRUST20)

Alternatives: A. unlimited candidate sessions; B. trust invited peer; C. quota and cancellation at each stage.

**Принято:** Choose C. Limit concurrently tracked candidates, handshake lifetime/attempts, ingress bytes/rate, decoded sizes, pending queue, transfer count/size and per-identity request work. Reject or close abusive endpoint under explicit policy; never unlimited retries or silently drop necessary outcome. Do not promise immunity from public relay flood, IP-level DoS or browser resource exhaustion. No evasion of external service limits. Actual thresholds 7.11/24/46/47; safe cancellation on failure.

Основания: NET-PR21/22; NET-REQ19/22; TS-NT14.

Verification gate: 7.11/24/46/47: flood, stalled transfer, queue pressure and cleanup.

### 7.4.21. Host trust and cheating (NET-TRUST21)

Alternatives: A. authoritative host is fair referee; B. cryptographic signatures prove simulation; C. explicit limits.

**Принято:** Choose C. Honest host rejects unauthorized guest actions by Game rules; modified host can fabricate results, inspect world, manipulate time/ordering or refuse delivery. Guest validates origin/schema/sequence/scope and obvious protocol consistency, not hidden full-game correctness. No trusted ranking, prizes, external competitive integrity or guaranteed anti-cheat. Guest may stop/leave on detectable violation; do not auto-accuse based on jitter or missing state. Host advantage documented and measured 7.40.

Основания: NET-AUTH14/15/21; TS-TR16; NET-REQ21.

Verification gate: 7.40/45/48: asymmetry and user-facing disclosure.

### 7.4.22. Failure boundaries (NET-TRUST22)

Alternatives: A. reconnect creates authority; B. relay outage always ends match; C. explicit surviving-context recovery.

**Принято:** Choose C. Discovery/service outage, transport loss, admission rejection, Game fault and authority loss distinct. No automatic migration or guest promotion. A direct link may survive signaling outage, subject to actual SDK; if lost and infrastructure unavailable, reconnect may fail. Bounded recovery with fresh admission and scoped state only when original authority survives; no fabricated Game result, no fallback to another session or silent Solo conversion. Solo offered as separate new mode.

Основания: NET-AUTH05/20; NET-REQ20; NET-PR22.

Verification gate: 7.41–44: outage matrix, surviving vs lost authority, no fake outcome.

### 7.4.23. Lifecycle and privacy of local path (NET-TRUST23)

Alternatives: A. host UI bypasses checks; B. loopback assumed security; C. common semantic policy.

**Принято:** Choose C. Local host player path uses equivalent admission and Game validation, whether direct in-process port or local transport selected 7.5. No public socket/server, no network side effect required for Solo. In-process capability separation is architectural, not protection against modified app. Separate ownership of host authority and local view, no shared mutable queue without explicit contract. Exact instances and path decided next.

Основания: NET-AUTH07–09; NET-PR09/13; Blind Match flow.

Verification gate: 7.5/27/48: same semantic test cases for local/remote, no Solo transport.

### 7.4.24. Verification and limits (NET-TRUST24)

Alternatives: A. mock success proves security; B. LAN implies Internet; C. evidence by layer.

**Принято:** Choose C. Test unit/property protocol checks, deterministic fault adapter, browser integration, two physical computers across LAN/different ISPs/CGNAT/VPN/restrictive networks, actual candidate path/metadata and service outages. Record versions, provider terms, success denominator, costs, timing and limitations. No probing public infrastructure or live sessions in design stage. No runtime tests, new services, dependency installs or secret provisioning. 7.45 detailed security, 7.51 test matrix, 7.52 review.

Основания: NET-REQ24; TS-NT19; NET-AUTH25.

Verification gate: 7.8–10/45/47/51/52; 11/13: actual evidence, no blanket certification.

## 4. Topology and planes

```mermaid
flowchart LR
 CDN[Static HTTPS hosting]
 S[Public signaling candidate]
 ST[STUN]
 subgraph H[Host browser]
  HP[Host player view]
  HM[Match authority runtime]
  HG[Full Game]
  HC[Core transport]
  HP <-->|local semantic path| HM
  HM --> HG
  HM <--> HC
 end
 subgraph G[Guest browser]
  GM[Match / scoped view]
  GC[Core transport]
  GM <--> GC
 end
 CDN -. app and assets .-> HP
 CDN -. app and assets .-> GM
 HC <-. discovery / negotiation .-> S
 GC <-. discovery / negotiation .-> S
 HC -. candidate discovery .-> ST
 GC -. candidate discovery .-> ST
 HC <-->|direct encrypted data channel| GC
```

Arrows represent runtime/data flow, not import edges. External services never import or execute Game. Host role is logical application authority, not ICE controlling role or SDK admin. Static hosting not match runtime. Local host path detail 7.5. No network activity for Solo after required application/assets available.

| Topology | Required / candidate / out | Path and conditions |
| --- | --- | --- |
| Direct P2P over Internet | Baseline required in supported conditions | Browser ICE viable pair; public signaling candidate; no guarantee arbitrary networks |
| Direct P2P over LAN | Supported test scenario | Same protocol/authority; Internet signaling may still be necessary |
| Relayed P2P via TURN | Conditional reserve, not enabled | Same DTLS endpoints and authority; separate credentials, availability, privacy and cost gate |
| WebSocket gameplay relay | Not selected | Would require service with traffic/availability/terms and distinct review |
| Dedicated authoritative server | OUT | Conflicts with no mandatory backend/server |
| Multi-peer mesh / spectator / forwarding | OUT | Fixed roster two; do not inherit SDK mesh as gameplay topology |
| Local Transport | Candidate for host path/testing | No external route; not a security boundary or Solo requirement |
| Solo direct Game | Required | No transport, discovery, signaling, ICE or protocol |

```mermaid
flowchart LR
 A[Host RTC endpoint] <-->|encrypted packets| T[Conditional TURN relay]
 T <-->|encrypted packets| B[Guest RTC endpoint]
```

TURN may forward traffic but does not become Game authority or decrypt expected endpoint DTLS payload. This diagram is reserve only. Do not conflate signaling relays with media/data relay. Do not assert exact NAT success percentage, force relay-only or configure TURN at this stage.

## 5. Trust and capability matrix

| Principal / component | What may be relied on under stated assumptions | What must not be trusted |
| --- | --- | --- |
| Local browser/OS/application origin | Intended execution, WebRTC/Web Crypto mechanisms on supported uncompromised platform | Proof remote code is same, immunity to compromise |
| Game | Domain validation and committed facts in conforming runtime | Cryptographic referee, network authentication |
| Host authority runtime | Accepted shared result in current admitted run | Honest user, unverifiable hidden state correctness |
| Host player | Eligible semantic intent after local binding | Extra permissions, raw state edits or restore |
| Guest endpoint | Verified technical context after admission | Payload participant claim, hit, transform, outcome, peer clock |
| Guest view | Scoped data for authorized local operations | Independent official result, full checkpoint, authority promotion |
| Unadmitted endpoint | Bounded negotiation only | Any gameplay capability or private state |
| Signaling relay | Best-effort discovery/negotiation service | Identity, roster, Game authority, availability, secrecy of metadata |
| STUN | Technical address discovery | Membership, route availability guarantee, gameplay forwarding |
| TURN (reserve) | Authorized packet forwarding | Game result, plaintext access assumption, free unlimited quota, anonymity |
| Static hosting | HTTPS app and assets | Trusted online match referee |
| Invite holder | Possession of bearer access material | Real-person identity, admission or semantic permission |

Trust is purpose-specific, not a single numeric level. A cryptographically verified SDK credential is not an account or legal identity. A private room is admission-controlled, not anonymous. Full Game authority and semantic object ownership are independent.

### 5.1 Direction and lifecycle constraints (not final registry)

| Class | Pre-admission | Admitted Guest to Authority | Authority to admitted Guest |
| --- | --- | --- | --- |
| Handshake/compatibility/error/close | bounded eligible subset | according to state | according to state |
| Lobby intent/readiness | no | eligible request | canonical allowed roster/config observation |
| Start agreement | no gameplay start | readiness/confirmation as allowed | eligible agreed start control |
| Semantic gameplay intent | no | allowed by session + Game | no guest command impersonation |
| Authoritative scoped state/events/results | no | forbidden as authority facts | allowed current recipient scope |
| Sync request/receipt/clock | minimal handshake subset only | eligible | eligible |
| Native checkpoint / hidden facts | forbidden | forbidden | forbidden |
| Bulk transfer | forbidden baseline | only admitted class/limits | only admitted class/limits |

No actual message names or fields fixed. Role and lifecycle guard evaluated on each message, not only initial handshake. Local Host player uses same intent restrictions; authority runtime is distinct capability.

## 6. Data exposure inventory

| Data | Intended recipient / owner | Exposure or restriction |
| --- | --- | --- |
| App assets | HTTPS browser / static host | Ordinary request metadata; no user account needed |
| App namespace and discovery topic | Signaling adapter/relay as required | Topic hashing not proof of secrecy; low entropy guessability considered |
| SDP/ICE negotiation | Intended peer via signaling | Pinned encryption/authentication to audit; no raw diagnostics by default |
| Source/candidate addresses | Browser/ICE, STUN, possible peer/relay | Direct P2P may disclose relevant IP, browser policy may mask some local candidates |
| Invite access material | creator and intended invitee | secret; no logging, telemetry or public publication |
| SDK user/peer credential identifiers | Core, minimal Match mapping | Not semantic ID or real identity |
| Session/run/participant binding | Match | No unnecessary external service dissemination |
| Display name | admitted participants | user text, validate size/render safely; no identity proof |
| Game commands | authority over admitted path | semantic intent only, no raw device data |
| Participant State and scoped events | permitted recipient | no hidden/native full data, no signal relay |
| Full Game State/checkpoint | authority Game, eligible internal capability | physically present on Host; not safe against malicious host |
| Diagnostics | local owner, explicit user review/export if needed | redacted, no invite/key/SDP/raw private state by default |
| Voice/media/location | none required | no camera/mic/geolocation permission for multiplayer baseline |

Privacy goals: minimize collected/transmitted facts; avoid avoidable disclosures. No claim that browser storage or remote memory erases past authorized facts. No guarantee against traffic analysis, colluding relay or local modified application. Exact retention, schema, log limits and UI disclosure in 7.14/45/46.

## 7. Threat model and mitigations

| Threat actor / event | Asset or invariant | Baseline mitigation | Residual limitation |
| --- | --- | --- | --- |
| Uninvited third peer | Seat / scope | unpredictable invite, explicit admission, bounds | leaked invite, low-level SDK connection work |
| Invited malicious guest | Rules and resources | origin binding, semantic permission and rate validation | attempts and DoS remain possible |
| Modified Host | correct result, hidden world, fairness | cooperative capability separation, explicit disclosure, guest validation and exit | cannot prove honest full simulation |
| On-path attacker | transport integrity/confidentiality | browser DTLS + negotiated endpoint binding, HTTPS/WSS | signaling identity/auth assumptions must be validated |
| Malicious/unavailable signaling relay | discovery/negotiation | authenticated/encrypted mechanism audit, redundancy, timeout | metadata, censorship, disruption |
| STUN/TURN failure | route availability | actual ICE check, explicit error, conditional reserve | no universal direct route |
| Old endpoint / delayed packet | current context | generation binding, sequence/correlation, dedup | unknown result needs recovery |
| Oversized/burst traffic | bounded memory/CPU | pre-admission and admitted limits, cancel/reject | network/browser-level exhaustion not eliminated |
| Misconfigured or stale app | rules/catalog/version compatibility | explicit compatibility before game start/apply | same version string does not prove honest binary |
| Compromised distribution/local OS | all local trust | HTTPS and dependency/supply-chain checks later | no peer protocol can repair local compromise |
| Legitimate slow/failed peer | progress and outcome | deadlines, neutralization, explicit recovery | interruption may prevent delivery, no fake winner |

Scope of mitigation is design intent. Do not label detectable inconsistency as confirmed cheating without evidence. No offensive testing or probing public providers in stage7. 7.45 establishes full security policies and 7.46 resource/diagnostic contracts.

## 8. Connection/admission boundary and failure flow

```mermaid
sequenceDiagram
 participant H as Host Match
 participant S as Signaling
 participant G as Guest Match
 participant C as Secure RTC path
 H->>S: bounded discovery / negotiation
 G->>S: join discovery / negotiation
 H<<->>G: ICE negotiation through adapter
 Note over H,G: Candidate discovery may use STUN
 H<<->>C: endpoint connection
 G<<->>C: endpoint connection
 G->>H: bounded application handshake via C
 H->>H: identity, expected context, compatibility and seat policy
 alt admitted
 H-->>G: admission / permitted preparation state
 Note over H,G: Start and initial state agreement in 7.18
 else reject or timeout
 H-->>G: bounded rejection if possible
 H->>H: close candidate and release resources
 end
```

Conceptual, not a literal packet order or final handshake schema. No Game State, semantic gameplay command or bulk before admission. Authority designation confirmed with config before start. Core adapter owns technical state; Match owns acceptance. Rejected/obsolete endpoint cannot mutate current run, even if close fails.

| Failure | Distinct status | Effect |
| --- | --- | --- |
| Signaling inaccessible | discovery unavailable | no guarantee join; current direct route may survive |
| STUN unavailable | candidate discovery limited | evaluate actual ICE path, not assume all routes fail |
| ICE no viable pair | connection failed | clear limitation; no mandatory TURN activation |
| Secure channel error | transport failed | no admission or explicit interruption |
| Wrong invitation/identity/role | admission rejected | no game membership; close candidate |
| Compatible transport but incompatible game | compatibility rejected | no Game mutation |
| Link temporarily lost | interruption | bounded recovery policy later; no transfer of authority |
| Host runtime gone | authority unavailable | terminate under policy, no guest promotion |
| Game fault | simulation failure | explicit fault, not network defeat |

Exact state machine, timing, retries, disconnect thresholds and re-admission tokens in 7.11/15/18/41–44.

## 9. Contract ownership and placement

| Owner | Conceptual contract | Forbidden crossing |
| --- | --- | --- |
| Core | neutral observed endpoint, channel readiness, path diagnostics, bounded receive/send, close | no Game role, semantic identity or raw SDK exposed to Match |
| Match Session | invite/admission, expected authority, roster and context bindings | no reliance on UI or SDK room as canonical membership |
| Match Protocol | message direction/state, schema, sequencing, limits, validated routes | no SDK trust shortcut, no Game internals |
| Match authority runtime | semantic command routing, Game capability and scoped publication | no arbitrary remote native restore or bypass |
| Game | semantic command permission and projection | no network source, trust label, peerId, roomId or transport |
| App | user-facing consent/status, invite sharing, privacy limitation | no direct connection authority or hidden payload |
| Config / Bootstrap | controlled settings and factories | no arbitrary URL from invitation; Core imports no Config |

No new top-level dependency or package. Retain 6.41 paths; responsibilities extend existing match/session, lifecycle, diagnostics and candidate protocol/authority, Core platform/tool neutral adapter. Final names/types and placement 7.6/13/49/50. Use injected config and test ports. 7.2 matrix unchanged; callbacks may return data without reverse imports. No cryptographic interface in Game.

## 10. Blind adaptation and fairness

Blind target uses local Host, host player and remote player through common protocol, scoped state, external command validation and explicit statement that local hosting cannot protect against modified Host. Adopt these boundaries. RP supports only desktop browser P2P, two seats, no Bluetooth/native shells/Online dedicated server. Local Transport and exact view instance model 7.5. RP does not assume Full+Delta, prediction or lag compensation from Blind. Source reference unchanged. Host advantage remains separate from trust: same semantic policy reduces rule bypass but does not equalize RTT or protect full world on host device. Casual private Arena only; 7.40 evaluates scheduling and latency mitigation.

## 11. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-TRUSTR01 | DTLS or SDK userId mistaken for trusted human identity | Critical | 7.7/13/15/45 (11/13 practical where applicable) | credential vs endpoint vs participant tests |
| NET-TRUSTR02 | Malicious Host presented as trusted competitive referee | High | 7.40/45/48 (11/13 practical where applicable) | document host cheating and no ranking guarantee |
| NET-TRUSTR03 | Two admitted authorities or accidental guest promotion | Critical | 7.15/18/42/43 (11/13 practical where applicable) | conflicting authority and lost-host rejection |
| NET-TRUSTR04 | ICE role or route change interpreted as authority switch | Critical | 7.10/11/13 (11/13 practical where applicable) | route change without authority reassignment |
| NET-TRUSTR05 | Public signaling used for gameplay data or private roster | Critical | 7.8/9/20/45 (11/13 practical where applicable) | inspect actual payload and no secret in cleartext |
| NET-TRUSTR06 | Relay unavailability or service terms block admission | Critical | 7.9/47/51 (11/13 practical where applicable) | terms and partial/total outage tests |
| NET-TRUSTR07 | STUN treated as gameplay relay or identity service | High | 7.10/11 (11/13 practical where applicable) | actual route and status classification |
| NET-TRUSTR08 | No viable direct ICE route across restrictive networks | Critical | 7.10/47/51 (11/13 practical where applicable) | two devices across independent networks |
| NET-TRUSTR09 | TURN activated with embedded secret or mandatory costs | Critical | 7.10/47 (11/13 practical where applicable) | credential and billing gate, no provision |
| NET-TRUSTR10 | Relayed or direct route advertised as anonymous | High | 7.10/45/48 (11/13 practical where applicable) | privacy disclosure and candidate policy |
| NET-TRUSTR11 | Static hosting mistaken for trusted game backend | High | 7.16/45 (11/13 practical where applicable) | origin/config and authority distinction |
| NET-TRUSTR12 | Room code guessable or invitation leaked/reused | Critical | 7.14/15/45 (11/13 practical where applicable) | entropy, lifetime, leak/revocation tests |
| NET-TRUSTR13 | SDK password treated as full application authorization | Critical | 7.8/14/15 (11/13 practical where applicable) | verified admission and role tests |
| NET-TRUSTR14 | Third endpoint or duplicate tab admitted to roster | Critical | 7.11/13/15 (11/13 practical where applicable) | multi-tab, extra endpoint, bounded pending |
| NET-TRUSTR15 | Unadmitted peer receives state or performs mutation | Critical | 7.15/20/24 (11/13 practical where applicable) | pre-admission allowlist and no scoped data |
| NET-TRUSTR16 | Wrong Host or sender claim accepted from payload | Critical | 7.15/22/27 (11/13 practical where applicable) | observed origin, expected authority and context |
| NET-TRUSTR17 | Signaling fingerprint or identity binding assumed without audit | Critical | 7.7–9/15/45 (11/13 practical where applicable) | pinned negotiation and credential mechanism review |
| NET-TRUSTR18 | Guest sends authority-only snapshot/result/start control | Critical | 7.20/27/45 (11/13 practical where applicable) | direction/state registry negative fixtures |
| NET-TRUSTR19 | Malformed or expensive valid payload bypasses bounds | Critical | 7.21/24/46 (11/13 practical where applicable) | pre-decode limits, schema, rate and allocation |
| NET-TRUSTR20 | Full world, hidden relation or private metadata sent | Critical | 7.31/35/45 (11/13 practical where applicable) | scope and metadata inspection |
| NET-TRUSTR21 | Previously disclosed facts treated as securely erased | High | 7.33/36/45 (11/13 practical where applicable) | invalidate current capability, document retention limits |
| NET-TRUSTR22 | Invite/SDP/IP/credential exposed by diagnostics | Critical | 7.14/45/46 (11/13 practical where applicable) | redaction and no mandatory telemetry |
| NET-TRUSTR23 | Replayed old run/connection intent causes duplicate effect | Critical | 7.22/23/29/42 (11/13 practical where applicable) | context change, dedup and ambiguous outcome |
| NET-TRUSTR24 | Candidate or admitted endpoint exhausts resources | Critical | 7.11/24/46/47 (11/13 practical where applicable) | flood, stalled transfer and teardown |
| NET-TRUSTR25 | Relay outage mistaken for authoritative result or immediate disconnect | Critical | 7.11/41/43 (11/13 practical where applicable) | independent state and truthful unknown |
| NET-TRUSTR26 | Host local path bypasses semantic permission checks | Critical | 7.5/27/48 (11/13 practical where applicable) | equivalent admission on local/remote paths |
| NET-TRUSTR27 | Mock or LAN success claimed as universal P2P/security proof | High | 7.51/52 (11/13 practical where applicable) | physical route matrix and open limitations |

All records open. Inherited TS-NTR, NET-REQR, NET-PRR, NET-AUTHR and ARCH-PROJR risks remain tracked; no closure or deduplication by this document. 7.51 provides scenario/oracle trace, 7.52 final evidence review.

## 12. Verification and handoff

| Assertion | Later verification |
| --- | --- |
| Direct route and reserve clearly distinguished | actual selected candidate pair and provider configuration, no mandatory TURN |
| No third admitted participant | extra endpoint and multiple tabs, bounded candidate lifetime |
| No unauthenticated gameplay | pre-admission registry and negative fixtures |
| Actual origin and authority bound | forged claims, wrong host, stale connection, reconnect |
| Confidential transport without overclaim | pinned SDK handshake/crypto source and actual supported browser checks |
| No forbidden disclosure | recipient fields/relations/events, signaling payload and local logs |
| Equal semantic rules | local and remote accepted/rejected commands and no direct host edit |
| No accidental migration or fake result | link/service/host failure and current context |
| Independent Game / Solo | source/declaration/runtime graph, no transport factory invocation |
| Cost and privacy constraints | provider terms, credential gate, route metadata and user disclosure |

24 decisions, 27 risk records (21 Critical, 6 High). Selected direct-first two-player P2P, role-specific untrusted peer model, private bearer invitation plus explicit admission, conditional TURN reserve and limited data exposure. No runtime test, provider approval, verified SDK security, exact invitation entropy, final handshake or concrete rate limits claimed. Next 7.5 — Network Execution Architecture: Host Runtime, player Match, Solo runner, local path, instances, lifetimes and execution contexts. No code, installs, provisioning, deployment or Blind mutation.
