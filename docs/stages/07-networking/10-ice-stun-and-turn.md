# Rivet Paradox — ICE, STUN & TURN

## 7.10 — ICE, STUN & TURN

**Date:** 2026-12-07.  
**Status:** direct-first ICE architecture selected, no approved production infrastructure or measured connectivity.  
**Baseline:** djakuzi/build-and-break main ccaa0728d286a1ae16b7b615fe039b634ad69a21.  
**Plan:** [Networking plan](00-networking-plan.md); [Trust](04-trust-model-and-network-topology.md); [Transport](06-transport-abstraction.md); [WebRTC](07-webrtc-architecture.md); [Trystero](08-trystero-integration.md); [Signaling](09-signaling-and-peer-discovery.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and method

Re-read [5.17 Networking](../05-tech-stack/17-networking-technologies.md), 7.7/7.9 and plan; preserve 7.1–7.8 constraints. Prior reviewed Blind target Match flow (read-only) separates transport and Game; not evidence of working NAT traversal. No new Blind feature assumed.

Pinned Trystero 0.27.0 [peer.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer.ts) exact source ranges 60–96,380–482,530–610,860–869; [internal-types](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/internal-types.ts) config fields and public [types](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts). Prior 7.8 public getPeers connection observation and SDK ownership preserved. Focused source review, not runtime proof.

Public standards and technical references reviewed 2026-12-07: [RFC8445 ICE](https://www.rfc-editor.org/rfc/rfc8445.html), [RFC8489 STUN](https://www.rfc-editor.org/rfc/rfc8489.html), [RFC8656 TURN](https://www.rfc-editor.org/rfc/rfc8656.html), [RFC8835 WebRTC Transports](https://www.rfc-editor.org/rfc/rfc8835.html), [MDN WebRTC connectivity](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Connectivity). Related references for later detailed validation: RFC4787 NAT behavior, RFC8828 IP address handling, W3C WebRTC Stats. Do not infer native implementation conformance or exact browser availability from standard.

Provider documentation checked 2026-12-07:
- [Cloudflare TURN FAQ](https://developers.cloudflare.com/realtime/turn/faq/), last updated Jul14 2026: free unlimited STUN documented; TURN billed data from edge to client including overhead, $0.05/GB, shared 1000 GB allowance.
- [Cloudflare TURN service](https://developers.cloudflare.com/realtime/turn/), Sep25 2026: service addresses and transport ports.
- [Cloudflare pricing](https://developers.cloudflare.com/realtime/sfu/platform/pricing/), Sep22 2026: first 1000 GB each month free shared SFU/TURN; extra services separately priced.
- [Cloudflare credential guide](https://developers.cloudflare.com/realtime/turn/generate-credentials/), server-side issuance and temporary client credentials.
- [Google Home WebRTC Validator](https://developers.home.google.com/cloud-to-cloud/tools/webrtc-validator), documents stun.l.google.com:19302 as tool default; [Google Workspace Voice connectivity](https://knowledge.workspace.google.com/admin/voice/voice-connectivity-requirements), identifies same STUN endpoint for Voice. Neither establishes blanket production rights for RP.

No actual packets sent, live route/provider tests, service accounts, credentials, deployments or cost incurred. Provider terms/privacy qualification incomplete. Cloudflare STUN documented free service is stronger evidence than Google sample references, not operational approval. No current legal or availability guarantee.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-ICE01 | Transport policy | Direct-first ICE, TURN disabled baseline |
| NET-ICE02 | NAT and CGNAT | Connectivity depends on both mappings and filtering |
| NET-ICE03 | Candidate classes | Host, server-reflexive, peer-reflexive, relayed |
| NET-ICE04 | ICE checks | Browser chooses viable pair, not Match |
| NET-ICE05 | STUN responsibility | Mapping discovery and connectivity checks, not game relay |
| NET-ICE06 | Pinned defaults | Record four STUN URLs and two-provider concentration |
| NET-ICE07 | Provider qualification | Cloudflare STUN documented free; operational evidence pending |
| NET-ICE08 | Configuration ownership | Controlled explicit ICE configuration |
| NET-ICE09 | Trickle ICE | Enable pinned default, nontrickle reserve only |
| NET-ICE10 | Network protocols | Browser-dependent IPv4/IPv6 and UDP/TCP |
| NET-ICE11 | TURN responsibility | Conditional encrypted traffic relay, same authority |
| NET-ICE12 | TURN provider options | Cloudflare managed candidate, coturn self-hosted outside baseline |
| NET-ICE13 | Credential policy | No static TURN secrets in public frontend |
| NET-ICE14 | Relay activation | Explicit future profile, no silent fallback |
| NET-ICE15 | Selected path evidence | Use actual selected candidate pair stats |
| NET-ICE16 | Privacy boundary | Direct P2P reveals network metadata |
| NET-ICE17 | Failure classification | No NAT diagnosis from generic timeout |
| NET-ICE18 | Recovery | Same context repair vs fresh endpoint |
| NET-ICE19 | Cost model | Count billed egress, not application bytes alone |
| NET-ICE20 | Architecture and config isolation | Core technical owner, Match session owner |
| NET-ICE21 | Feasibility test | Real physical routes, not just LAN or same browser |
| NET-ICE22 | Decision and handoff | Refine prior defaults without closing risks |

## 3. Decisions

### 7.10.1. Transport policy (NET-ICE01)

Alternatives: A. mandatory relay; B. manual port forwarding; C. browser ICE direct routes with conditional TURN reserve.

**Принято:** Choose C. Baseline remote transport uses browser ICE with explicitly reviewed STUN endpoints, no application-configured TURN. Preserve one host authority, two seats, Nostr signaling candidate, neutral transport and direct Solo. No guarantee arbitrary networks connect; supported environment determined by actual route evidence. TURN reserve is not automatic active fallback, not an accepted account/payment/backend requirement. No provider provisioning.

Основания: NET-TRUST04/06/07; NET-RTC10; TS-NT07/08; RFC8445/8835.

Verification gate: 7.47/51: actual direct viability and requirement-preserving fallback review..

### 7.10.2. NAT and CGNAT (NET-ICE02)

Alternatives: A. public IP discovery guarantees reachability; B. reject every CGNAT/VPN; C. evaluate actual candidate pair.

**Принято:** Choose C. NAT translates addresses/ports and may filter incoming traffic. Multiple layers including CGNAT can constrain traversal. Mapping and filtering behavior, address family, firewall, VPN policy, interface availability and both peers matter; CGNAT alone is neither proof of failure nor success. Endpoint-dependent mapping/filtering can defeat direct traversal. No browser claim of precise NAT type from one STUN response; do not request router admin, port forwarding or disabling security controls. No guessed failure percentage.

Основания: RFC8445/8835/4787; NET-REQ04/22; NET-RTC10.

Verification gate: 7.10 test matrix/7.51; 11/13 physical network tests..

### 7.10.3. Candidate classes (NET-ICE03)

Alternatives: A. candidate equals actual connected path; B. only public address; C. native candidate semantics.

**Принято:** Choose C. Host candidates represent local interface transport addresses (possibly obfuscated by browser); server-reflexive candidates represent mapped addresses discovered via STUN or TURN; peer-reflexive candidates arise during connectivity checks; relay candidates are TURN allocations. A host candidate can be globally routable, not necessarily private LAN. Candidate existence or gathering complete does not prove selected pair. No manual IP address matching, native candidate details in Game or semantic participant mapping.

Основания: RFC8445 §§2/5/7; NET-RTC09/10/22.

Verification gate: 7.11/46: actual selected pair and unknown semantics..

### 7.10.4. ICE checks (NET-ICE04)

Alternatives: A. manually select first candidate; B. force UDP/public IPv4; C. native checklist/nomination.

**Принято:** Choose C. Browser gathers, exchanges, pairs and prioritizes candidates, performs authenticated connectivity checks using ICE credentials, nominates selected pair under its ICE role. Match does not choose address/port, perform NAT hole punching itself, or equate controlling ICE agent to game Host. Network may select different pair after interface change; application authority and semantic participant remain unchanged unless session context changes. Consent/connectivity maintained by browser; no additional custom STUN heartbeat.

Основания: RFC8445/8835; NET-TRUST04; NET-RTC08–10; NET-AUTH05.

Verification gate: 7.11/25/42: same-context route change, failed pair and no authority reassignment..

### 7.10.5. STUN responsibility (NET-ICE05)

Alternatives: A. STUN forwards game packets; B. application sends its own probes; C. browser-managed STUN.

**Принято:** Choose C. STUN server provides observed mapped address/port; ICE uses STUN transactions also for peer connectivity checks and maintaining related bindings. External public STUN server is not a continuous game-data relay, does not establish application identity and cannot alone guarantee reachability. Core delegates browser native behavior; no custom STUN client, service discovery scan or extra probing. Failure of one STUN server may still leave other viable candidates; host-only route may work.

Основания: RFC8489 abstract; RFC8445; NET-TRUST06.

Verification gate: 7.11/51: unreachable STUN with surviving LAN/direct route..

### 7.10.6. Pinned defaults (NET-ICE06)

Alternatives: A. assume defaults always approved; B. silently disable all; C. explicit reviewed profile.

**Принято:** Choose C. Source peer.ts866–869 defaultIceServers contains stun.l.google.com:19302, stun1.l.google.com:19302, stun2.l.google.com:19302 and stun.cloudflare.com:3478, all stun: URIs. These are four addresses across two named operators, not four independent failure domains or production permission. Default source list retained as inventory, not activated allowlist. Prefer Cloudflare documented public STUN as first qualification candidate; Google endpoints reserve pending use-policy review. Explicit rtcConfig.iceServers overrides defaults; empty array intentionally means no configured ICE server, not fallback to defaults. Never accidentally omit approved profile.

Основания: peer.ts65–73,866–869; TS-NT07; NET-TR22.

Verification gate: 7.47/50: configured profile and no unreviewed service..

### 7.10.7. Provider qualification (NET-ICE07)

Alternatives: A. MIT source implies provider permission; B. public DNS implies production SLA; C. dated service qualification.

**Принято:** Choose C. Cloudflare TURN FAQ dated 2026-07-14 documents public STUN free and unlimited; service page 2026-09-25 documents stun.cloudflare.com UDP3478. This is documented pricing/access, not universal availability, SLA, privacy assessment or actual RP production approval. Google Home WebRTC Validator docs use stun.l.google.com:19302, Workspace Voice documentation identifies same endpoint; no explicit general third-party production terms found for these three addresses. Do not equate example/default with permission or availability. Record operator, applicable terms/privacy, usage limits, expected request load, actual allowed browser tests and review date; qualify before production enablement. No STUN packets, DNS or socket probes made in stage7.

Основания: Cloudflare FAQ/service; Google Home validator; Google Workspace Voice; NET-SIG10.

Verification gate: 7.47/52; 8/11: provider approval and permitted tests..

### 7.10.8. Configuration ownership (NET-ICE08)

Alternatives: A. use unvalidated invite URLs; B. mix defaults and TURN silently; C. inject approved profile.

**Принято:** Choose C. Config/Bootstrap supplies finite approved STUN entries and explicit iceTransportPolicy:'all', trickleIce:true, no turnConfig in baseline; restrict URI schemes/known hosts/ports and no credentials for public STUN. Core receives neutral options, privately maps to rtcConfig.iceServers. Source spreads rtcConfig then sets combined iceServers = supplied list or defaults plus turnConfig. Do not provide duplicate TURN via both fields, untrusted arbitrary URLs, rtcPolyfill or native object to Match. Browser may have other implementation/network policy; no application-configured TURN claim distinct from observed actual route. No actual profile committed to source.

Основания: peer.ts65–80; internal-types.ts52–55; NET-TR22; NET-TRY04.

Verification gate: 7.16/47/49/50: safe profile and actual configuration..

### 7.10.9. Trickle ICE (NET-ICE09)

Alternatives: A. wait gathering complete every time; B. manually publish candidates; C. SDK trickle exchange.

**Принято:** Choose C. Trystero shouldTrickleIce = trickleIce !== false, sends candidate JSON through SDK signaling while gathering. Nontrickle path waits for completion or settle/timeout using expected candidate classes; not a guarantee of complete candidates. Keep trickleIce true, no duplicate Match ICE messages. Bound native/SDK candidate staging and owner lifetime, preserve current offer/context. Source skips null candidate event; do not claim explicit end-of-candidates forwarding verified; assess actual browser interop. Nontrickle only if measured compatibility issue and explicit profile revision.

Основания: peer.ts80,403–482,539–556; NET-RTC09; NET-SIG08.

Verification gate: 7.11/51: early candidate, missing candidate, mixed browsers and cancellation..

### 7.10.10. Network protocols (NET-ICE10)

Alternatives: A. force address family; B. assume UDP blocked means all paths impossible; C. capability and route test.

**Принято:** Choose C. Prefer no manually forced family/protocol; WebRTC standard supports IPv4/IPv6 where available, ICE-TCP may help in some restricted networks but native/browser/route support must be verified. No raw TCP game socket. TURN over TCP/TLS connects client to relay; does not imply end-to-end TCP or bypass every firewall. DNS and network restrictions may block any provider. Test actual v4/v6/mixed family, UDP blocked and allowed network policy without overriding user/organizational security.

Основания: RFC8835; RFC8656; NET-RTC04/10.

Verification gate: 7.51; 11/13: actual protocol/family and policy matrix..

### 7.10.11. TURN responsibility (NET-ICE11)

Alternatives: A. TURN as dedicated server; B. TURN required for all users; C. optional qualified relay.

**Принято:** Choose C. TURN allocates a relay address, manages permission/channel forwarding and refresh under native ICE transport. It relays encrypted DTLS/SCTP packets, not Game simulation or authoritative state owner; can observe connection metadata and traffic sizes/timing. One or both peers may use relay candidates, with different path costs; not inherently anonymous. No mandatory TURN, no TURN-only privacy mode, no open relay or unauthenticated community credential list. Only approved service and scoped short-lived credentials may enter future reserve.

Основания: RFC8656/8831; NET-TRUST07/18; NET-RTC11; NET-AUTH02.

Verification gate: 7.45/47: provider, privacy, cost, credentials and actual relay path..

### 7.10.12. TURN provider options (NET-ICE12)

Alternatives: A. managed provider; B. self-hosted coturn; C. no relay.

**Принято:** Choose C baseline. Cloudflare Realtime TURN documented service endpoint turn.cloudflare.com UDP3478/443, TCP3478/80, TLS5349/443; these are vendor-supported addresses, not activation. Public docs pricing updated Sep22 2026: 1000 GB shared Realtime SFU/TURN allowance per month, then USD0.05/GB egress; TURN FAQ Jul14 clarifies billed edge-to-TURN-client including overhead after auth. Free allowance is not zero-risk billing or no-account service. Self-hosted coturn needs operated public infrastructure, credentials, security, egress and monitoring; excluded mandatory baseline. Other providers not evaluated or endorsed; no service selected for production.

Основания: Cloudflare TURN service/FAQ/pricing; TS-NT08; NET-REQ04.

Verification gate: 7.47/52: explicit review if direct gate fails..

### 7.10.13. Credential policy (NET-ICE13)

Alternatives: A. embed master API key; B. static shared relay credential; C. trusted temporary issuance if ever enabled.

**Принято:** Choose C only conditional future design. Provider key must stay outside static bundle/GitHub Pages/URL/log/peer payload. Trusted issuer uses provider secret to mint per-user short-lived scoped credentials with rate/quota/expiry and abuse controls; browser receives only necessary temporary username/credential and endpoint URLs, can still inspect/use these until expiry. Creator device is not trusted secret issuer. Cloudflare docs Dec1 2026 show server-side key/temporary credential flow; FAQ TTL up to48h. No issuer, Worker, account, API call, payment or stored key now. A free-tier credential service still changes infrastructure and requires separate explicit decision before activation; no mandatory accounts for users. Do not use unauthorized public TURN credentials.

Основания: Cloudflare credential guide/FAQ; NET-TRUST07; TS-NT08.

Verification gate: 7.45/47/52: infrastructure and cost decision, abuse gate..

### 7.10.14. Relay activation (NET-ICE14)

Alternatives: A. activate TURN when ICE fails without policy; B. always force relay; C. approved optional connection profile.

**Принято:** Choose C. If later approved, obtain fresh scoped credentials before creating native connection, use iceTransportPolicy:'all' so browser can nominate direct or relay candidates; optional relay-only diagnostic tests only with authorization. No automatic external service, provider account, network policy bypass or paid use. Existing SDK PC is read-only observation, no direct setConfiguration/restartIce mutation; credential refresh/reconnect capability audited before use. If new connection required, new technical endpoint and RP re-admission, no authority transfer. Candidate reserve needs no gameplay protocol change but transport/lifecycle and budget review.

Основания: NET-TRY18/20; NET-RTC20; NET-TR09; Cloudflare credential docs.

Verification gate: 7.11/42/47: expiry/refresh, context and cost..

### 7.10.15. Selected path evidence (NET-ICE15)

Alternatives: A. PeerInfo.direct means no TURN; B. infer from configured servers; C. observed selected pair.

**Принято:** Choose C. Inside SDK adapter use public getPeers()[peerId].connection read-only getStats if available; selectedCandidatePairId from relevant transport stats then local/remote candidate types. Classify relayed if either selected candidate type is relay; direct if both types positively known nonrelay and actual pair identified; unknown otherwise, including stale/missing/inconsistent stats. Distinguish SDK topology direct flag from ICE path. Capture source/local observation time, coarse protocol/family if evidence allows; no IP/port or raw stats export. Actual route changes update technical observation only.

Основания: W3C WebRTC Stats; NET-TR16/21; NET-TRY18.

Verification gate: 7.26/46/47: selected pair resolution and unknown cases..

### 7.10.16. Privacy boundary (NET-ICE16)

Alternatives: A. private invite equals anonymity; B. force TURN privacy by default; C. disclose actual limits.

**Принято:** Choose C. STUN provider receives source transport address and timing; direct peer may learn network addresses, browser mDNS obfuscation/permissions reduce some exposure but not guaranteed anonymity. TURN sees relay/peer address metadata and encrypted traffic, signaling sees technical presence per 7.9. No application candidate collection beyond minimal coarse diagnostics, no telemetry or raw SDP/IP/credentials in logs. WSS/DTLS confidentiality not equivalent to hidden identity/route. No requirement to bypass browser privacy policies. User-facing private room disclosure later.

Основания: RFC8828/8827/8656; NET-TRUST18; NET-SIG06/19.

Verification gate: 7.45/46/48: payload/log and privacy disclosure..

### 7.10.17. Failure classification (NET-ICE17)

Alternatives: A. every setup failure called NAT; B. always retry indefinitely; C. observed layered status.

**Принято:** Choose C. Separate no approved discovery/STUN profile, signaling unavailable, gather/error observations, ICE checking/disconnected/failed, expected channel open/closed, SDK identity failure and application admission. Missing STUN response does not prove no route, relay configuration does not prove relay selected. Error on one candidate not terminal if others succeed. Unknown causes remain unknown. User status can say no viable connection established and suggest retry or another permitted network, no router security changes. Setup p95 target15s on feasible tested paths remains measurement goal, not timeout or guarantee. Exact deadlines 7.11.

Основания: NET-SIG15/17; NET-TRUST08; NET-RTC14; NET-REQ22/23.

Verification gate: 7.11/41/46: independent statuses and truthful failure..

### 7.10.18. Recovery (NET-ICE18)

Alternatives: A. force ICE restart via SDK PC; B. guest becomes authority; C. bounded native-owned recovery.

**Принято:** Choose C. If same native live channel/endpoint recovers after transient loss, neutral owner verifies actual current context; route change does not change run authority. SDK peer.ts560–600 observes connection/ICE failed/closed and disconnected grace; focused review not proof all permutations safe. No public SDK restartIce operation confirmed, do not mutate owned PC. New PC/channel requires new endpoint ref and explicit re-admission/re-sync while same surviving Full Game, else interrupt/end under 7.43. No hidden retries, restore/rollback or migration on route loss. Credential/relay loss may require renegotiation, not guaranteed.

Основания: peer.ts560–600; NET-TRY20; NET-RTC20/21; NET-AUTH20.

Verification gate: 7.11/42/43/44: stale candidate, sleep/wake, path change and host loss..

### 7.10.19. Cost model (NET-ICE19)

Alternatives: A. zero cost from free tier; B. multiply all paths blindly; C. scenario estimates with assumptions.

**Принято:** Choose C. Candidate W2 64 KiB/s each direction = 128 KiB/s aggregate, 471859200 payload bytes/h = 0.4718592 decimal GB/h if both directions routed through one billed relay delivery per payload byte. Actual billed egress includes TURN overhead/control and may depend on allocation topology; no assumption one/double billing for two relay allocations without provider confirmation. Planning examples at 100/1000/2500/10000 relayed match-hours in §7; exclude other Realtime usage and issuer fees/tax. Model billed overhead separately, no guarantee free tier. Measure actual remote payload and authorized billing metrics before enabling service; caps/quota enforcement required.

Основания: NET-REQ22; 5.21; Cloudflare pricing and FAQ; NET-EXEC22.

Verification gate: 7.47/51: measured route rate, session hours and cost ceiling..

### 7.10.20. Architecture and config isolation (NET-ICE20)

Alternatives: A. Game knows ICE; B. expose RTC stats and URLs in App; C. narrow technical profile.

**Принято:** Choose C. Keep ICE configuration/route observation/private RTC ownership inside core/platform/tool/transport/adapters/web; Config owns immutable approved provider profile, Bootstrap injects. Match owns connection eligibility, technical failure projection, session/recovery and authoritative context; App receives safe status/disclosure. No raw ICE candidates, IP, native PC or credential secrets through public Core APIs, Game/Engine no network dependency. Solo never invokes STUN/TURN/relay/identity factory. No new root package or code paths created; final tree 7.50.

Основания: NET-TR01/16/22; NET-EXEC07/23; ARCH-CORE05.

Verification gate: 7.48/50: actual graph/side effects; 9/12 implementation audit..

### 7.10.21. Feasibility test (NET-ICE21)

Alternatives: A. mock route proves Internet; B. force live probes now; C. authorized layered matrix.

**Принято:** Choose C. Local Transport conformance distinct from actual SDK/WebRTC. Later test two physical desktops same LAN, separate ISPs, mobile tether/CGNAT, restrictive allowed UDP-blocking lab, VPN, IPv4/IPv6 mixed paths, partial STUN/signaling outage and browser mixed pairs. Record environment, versions, approved profile, attempts/denominator, setup percentiles on success, explicit failed/canceled counts, selected path and workload; no blanket success ratio extrapolation. TURN-only tests only if authorized future provider/config. No public service probe now. If direct feasibility insufficient, evaluate explicit reserve or record blocker, not silently drop multiplayer requirement.

Основания: TS-NT19; NET-REQ24; NET-TRY23; NET-SIG22.

Verification gate: 7.47/51/52; 8/11/13: actual evidence and release gate..

### 7.10.22. Decision and handoff (NET-ICE22)

Alternatives: A. approve all defaults now; B. declare TURN needed; C. conditional reviewed provider profile.

**Принято:** Choose C. Refine TS-NT07 and NET-RTC10: pinned four defaults are inventory, use explicitly reviewed STUN profile; Cloudflare first qualification candidate, Google unverified reserve; direct-first no configured TURN and trickle true. No production service approved, exact terms/privacy and actual path success still gates. 7.9 approved Nostr profile likewise unresolved; both necessary for supported remote workflow. 7.11 Connection Lifecycle next, then 7.12 delivery/backpressure. No source, dependency, account, payment, deployment or Blind writes.

Основания: NET-SIG09/10/22; NET-TR24; NET-REQ24.

Verification gate: 7.47/52: explicit supersession and unresolved infrastructure gates..

## 4. Network paths and native candidate model

```mermaid
flowchart LR
 H[Host browser ICE] <-->|Nostr signaling: technical SDP/ICE| S[Approved signaling pool]
 G[Guest browser ICE] <-->|Nostr signaling: technical SDP/ICE| S
 H -. mapping discovery .-> ST[Approved STUN]
 G -. mapping discovery .-> ST
 H <-->|selected direct DTLS/SCTP path| G
 H -. conditional encrypted packets .-> T[TURN reserve disabled]
 T -. conditional encrypted packets .-> G
```

Runtime flow, not imports or simultaneous actual routes. ICE selects actual pair, STUN is not gameplay forwarding, Nostr is rendezvous only. TURN reserve only if separately approved. One logical authoritative simulation on creator device remains unchanged.

| Candidate | Meaning | Not evidence of |
| --- | --- | --- |
| host | local interface transport address, potentially browser obfuscated | LAN-only or direct success |
| srflx | mapped address discovered via STUN/TURN | viable peer path |
| prflx | discovered during connectivity checks | application identity |
| relay | allocated TURN transport address | selected route |
| selected candidate pair | actual nominated path observation | admission, Game result or future path stability |

Illustrative path cases:
| Conditions | Potential route | Limitation |
| --- | --- | --- |
| Same LAN, no isolation | host-host | still may need Internet signaling; local firewall possible |
| Separate networks, usable mapped addresses | srflx/host/prflx | actual NAT/firewall checks required |
| CGNAT/double NAT | direct possible or unavailable | cannot infer success from label |
| Endpoint-dependent mapping both sides | direct difficult or unavailable | conditional TURN may be needed |
| IPv6 common usable route | host/global candidate pair | network policy still matters |
| UDP blocked | candidate TCP path in some environments or relay reserve | no guaranteed workaround |
| No viable pair | explicit technical failure | no mandatory TURN activation |

ICE controlling/controlled and SDP offer roles not Game Host. Browser manages checklists/nomination and consent; no user port forwarding or application-owned network scanning. No precise NAT classification algorithm or percentage accepted.

```mermaid
sequenceDiagram
 participant A as Host browser/adapter
 participant S as Signaling
 participant ST as STUN
 participant B as Guest browser/adapter
 A->>ST: browser binding request
 ST-->>A: mapped address
 B->>ST: browser binding request
 ST-->>B: mapped address
 A<<->>S: current SDP and trickle candidates
 B<<->>S: current SDP and trickle candidates
 A<<->>B: ICE connectivity checks
 alt viable direct pair
 A<<->>B: DTLS / SCTP / expected channel
 else no viable direct pair
 Note over A,B: explicit failure under no-TURN baseline
 end
```

Order simplified; gathering and signaling overlap, one or more requests/candidates possible, no external STUN required for every route. No Game State or application admission until actual technical path and SDK identity checks.

## 5. Pinned configuration and provider eligibility

| Pinned default URI | Operator | Evidence | RP status |
| --- | --- | --- | --- |
| stun:stun.l.google.com:19302 | Google | official validator default / Workspace Voice reference | reserve, general RP terms unverified |
| stun:stun1.l.google.com:19302 | Google | pinned source only | reserve, terms unverified |
| stun:stun2.l.google.com:19302 | Google | pinned source only | reserve, terms unverified |
| stun:stun.cloudflare.com:3478 | Cloudflare | documented public free/unlimited STUN, UDP3478 | first qualification candidate; approval pending |

Do not treat four addresses as independent providers or tested availability. No confirmed production profile. For each endpoint record operator, applicable terms/acceptable use, privacy, expected request load, documented limits, supported protocols, authorized test scope and actual results. Unknown is not approval. No active probes or account registration.

Source peer.ts65–73:
```text
iceServers = (rtcConfig.iceServers ?? defaultIceServers) + (turnConfig ?? [])
```
Explicit empty list suppresses defaults; omitted list restores defaults. No arbitrary invitation URLs. Candidate private adapter options, not executable source:
```ts
const config = {
  // other audited room options from 7.8/7.9
  rtcConfig: {
    iceServers: approvedStunServers,
    iceTransportPolicy: 'all' as const,
  },
  trickleIce: true,
  // no turnConfig in baseline
};
```

Only approved nonempty STUN profile for normal Internet discovery; host-only controlled lab case may intentionally configure empty list. No automatically falling back to default pool. No production profile value or source code created. Existing approved Nostr profile also required, currently unresolved. Before profile enabled verify actual SDK configuration (including no unintended TURN) and native observed route. Browser/enterprise policy may affect candidate gathering independently.

Trickle true by default in source; peer.ts539–556 serializes candidate JSON and skips null candidate. Nontrickle wait includes target candidate regex, settle delay/timeout and completion; not guarantee all candidates gathered. No duplicate signaling implementation. Exact timers/cleanup and behavior of pending native candidates audited 7.11.

## 6. TURN reserve and security

| Alternative | Infrastructure implication | Decision |
| --- | --- | --- |
| No configured TURN | direct ICE routes only, failures possible | baseline |
| Managed Cloudflare TURN | account/key, trusted credential issuer, egress and quotas | conditional reserve, not enabled |
| Other managed TURN | separate terms, pricing, credentials and qualification | unselected |
| Self-hosted coturn | operated server/network/security/monitoring | outside mandatory baseline |
| Unauthenticated or borrowed public relay credentials | abuse, policy and cost/security risk | forbidden |

Cloudflare documented service options (inventory only):
| Client-to-relay transport | Endpoint | Primary / alternate port |
| --- | --- | --- |
| STUN UDP | stun.cloudflare.com | 3478 |
| TURN UDP | turn.cloudflare.com | 3478 / 443 |
| TURN TCP | turn.cloudflare.com | 3478 / 80 |
| TURN TLS | turn.cloudflare.com | 5349 / 443 |

TURN transport TCP/TLS is client-to-relay link, not end-to-end TCP gameplay or guarantee traversal of restrictive networks. TURN server sees metadata and encrypted WebRTC packets. Same authority, scope and protocol; no TURN-aware Game.

```mermaid
flowchart TD
 K[Provider master key - trusted issuer only] --> I[Conditional credential issuer]
 I -->|temporary scoped credential| B[Browser adapter]
 B -->|authenticated allocation| T[TURN service]
 T <-->|encrypted relay traffic| P[Other peer / relay]
```

Reserve design only; no issuer or key exists for RP. Master token/credential-generation secret never in GitHub Pages JS, repository, invite, diagnostics or peer transfer. Browser-held temporary credentials inherently inspectable; TTL/rate/quota and abuse controls required. Cloudflare FAQ documents max TTL48h, actual session/refresh policy to review, not adopted TTL. No direct SDK-owned PC mutations for credential refresh, ICE restart or close; public supported lifecycle only. No account, payment or backend provisioned. Separate future infrastructure decision required before activating this reserve, despite delegated architectural design decisions.

## 7. Cost and capacity planning

Cloudflare Realtime pricing reviewed 2026-12-07: USD0.05 per decimal GB egress above shared monthly 1000 GB allowance; FAQ counts authenticated edge-to-TURN-client data including TURN overhead. Shared SFU/TURN and other Realtime use may consume allowance; issuer/Workers and other costs separate. Pricing not contractual guarantee, must recheck before activation. Free allowance is not a hard spend cap.

Candidate W2 traffic from NET-REQ22/5.21: 64 KiB/s each direction. Illustrative both directions at this rate, one billed egress delivery per application payload byte:
- 2 * 64 * 1024 * 3600 = 471859200 bytes/h = 0.4718592 GB/h = 450 MiB/h.
- 1000 / 0.4718592 = about 2119 relayed match-hours before allowance in payload-only idealized model; this is not actual included capacity.
- Real TURN egress includes overhead/control; allocation topology and billing paths need provider confirmation. One-sided relay and two-relay cases not automatically equal or double. Exclude issuer costs/taxes/other Realtime usage for illustration.

| Relayed match-hours per month | Illustrative GB payload | Above 1000 GB | Illustrative charge |
| ---: | ---: | ---: | ---: |
| 100 | 47.19 | 0.00 | $0.00 |
| 1000 | 471.86 | 0.00 | $0.00 |
| 2500 | 1179.65 | 179.65 | $8.98 |
| 10000 | 4718.59 | 3718.59 | $185.93 |

No measured traffic, utilization forecast or approved budget. At 2500h, hypothetical 20% aggregate additional billed overhead yields 1415.58GB, about $20.78 after 1000GB allowance, assuming same billing topology and no other use. Actual rate may be asymmetric, bursty, transfer bulk and include both relay path segments; measure actual provider billed data and local payload separately. 7.47 budget model reconciles W1/W2/W3, overhead, duration/relayed fraction, quotas and costs. No paid activation allowed merely because model fits allowance.

## 8. Route observation, failure and lifecycle

Conceptual selected-path classification:
- Observe actual selected candidate pair for relevant RTC transport via public PC getStats within adapter if available.
- Resolve local and remote candidate records. If either is relay, route = relayed; if both positively known nonrelay, route = direct; missing/stale/ambiguous = unknown.
- SDK PeerInfo.direct is logical SDK topology, not ICE direct-path proof. Do not infer route from configured TURN or STUN presence, nor candidate count.
- Export coarse neutral route, optional protocol/family and observation source/time; no raw candidate addresses/SDP/credentials or native PC.
- Path change doesn't change semantic authority; fresh endpoint context if native link replaced.

| Evidence | Status | Action |
| --- | --- | --- |
| unapproved provider profile | unavailable/configuration | no external acquisition |
| signaling unavailable | discovery unavailable | bounded cancel/retry, no ICE diagnosis |
| single STUN/candidate error | partial observation | await other viable path within deadline |
| ICE checking | connecting | no application admission |
| actual expected channel open | technical path open | SDK identity and Match admission separately |
| ICE disconnected | interruption candidate | actual SDK owner recovery policy |
| failed / closed / deadline | technical failure | release or bounded eligible repair later |
| unknown stats | unknown path | don't report direct/relayed as fact |
| surviving RTC with relay/STUN outage | data path may remain usable | separate signaling/discovery state |
| lost authority | session failure policy | no guest promotion or invented result |

Exact 7.11 lifecycle/timeout transitions, 7.41–44 recovery. Source peer.ts560–600 includes native failed/closed close and disconnected grace; overlapping states need actual verification. No guarantee native restart/renewal or SDK per-peer cleanup. On route failure, safe user message: connection could not be established; retry or use another permitted network; Solo remains available as separate mode. Do not recommend disabling firewall/VPN policies, opening ports or falsely assigning cause.

## 9. Architecture placement and tests

Existing core/platform/tool/transport/adapters/web owns private SDK/RTC configuration and read-only route observation. Config/Bootstrap injects approved profiles; Match owns discovery and connection policy, session binding and safe status; Game/Engine unaware. No new import edge, source file, SDK installation or worker. Solo no STUN/TURN/signaling/identity acquire after app resources available.

| Environment or fault | Required later oracle |
| --- | --- |
| Two physical desktops same LAN | actual direct path or explicit failure, no assumption |
| Separate home ISPs | real candidate pair, setup/traffic evidence |
| Mobile tether/CGNAT | actual result not NAT-label inference |
| IPv4-only / IPv6 / mixed | actual compatible path or truthful failure |
| Controlled UDP-blocked environment | actual supported path, no policy bypass |
| VPN / restrictive network | allowed route or bounded failure |
| STUN unreachable but host path available | no premature terminal error |
| Signaling partial/all outage | separate RTC state, recovery bound |
| Wrong/stale candidate | no context corruption or late activation |
| Route change / sleep-wake | same surviving authority or explicit interruption |
| Chrome/Edge/Firefox and secondary Safari | actual mixed-version/browser evidence |
| Conditional authorized TURN, one/both relay | actual selected pair, overhead and billed usage |
| Credential expiration | supported renew/reconnect or explicit failure |
| Solo | no transport or ICE factory calls |
| Privacy | no raw SDP/IP/credentials in default status/log |

Record actual browser versions, device/network profile without private address exports, approved provider profile, attempt count/success/failure/cancel counts, setup p50/p95 for successful cases plus failures, observed path, workload and actual packet/egress metrics where permitted. Do not conflate local mocks or LAN with arbitrary Internet feasibility. No live test conducted. 7.51 expands test scenarios; 11/13 actual tests after authorization.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-ICER01 | Direct P2P treated as guaranteed for arbitrary network pairs | Critical | 7.47/51 (11/13 practical where applicable) | physical path matrix with failures |
| NET-ICER02 | CGNAT or generic timeout falsely diagnosed as definitive NAT type | High | 7.11/46 (11/13 practical where applicable) | truthful unknown classification |
| NET-ICER03 | Host candidate assumed private or srflx assumed selected | Critical | 7.10/46 (11/13 practical where applicable) | actual selected pair evidence |
| NET-ICER04 | ICE controlling role or route change transfers Game authority | Critical | 7.13/42/43 (11/13 practical where applicable) | same authority under route changes |
| NET-ICER05 | Public STUN used as gameplay relay or identity proof | Critical | 7.10/15 (11/13 practical where applicable) | separate path and admission |
| NET-ICER06 | Default STUN list treated as production-approved | Critical | 7.47/52 (11/13 practical where applicable) | provider qualification ledger |
| NET-ICER07 | Cloudflare free STUN interpreted as unlimited SLA/permission | High | 7.47/52 (11/13 practical where applicable) | dated terms and no availability guarantee |
| NET-ICER08 | Google sample usage interpreted as third-party terms | High | 7.47 (11/13 practical where applicable) | operator policy evidence |
| NET-ICER09 | Omitted rtcConfig.iceServers silently uses unreviewed defaults | Critical | 7.47/50 (11/13 practical where applicable) | explicit profile validation |
| NET-ICER10 | TURN URLs or secrets accepted from arbitrary invitation | Critical | 7.14/45 (11/13 practical where applicable) | allowlist and no embedded credentials |
| NET-ICER11 | Trickle candidate order/stale generation mishandled | Critical | 7.11/42 (11/13 practical where applicable) | early candidate and fresh context |
| NET-ICER12 | Nontrickle gathering timer assumed all candidates gathered | High | 7.11/51 (11/13 practical where applicable) | actual completeness observations |
| NET-ICER13 | UDP blocked interpreted as impossible or guaranteed TCP workaround | High | 7.47/51 (11/13 practical where applicable) | actual allowed network routes |
| NET-ICER14 | TURN activated with mandatory account/backend/cost | Critical | 7.47/52 (11/13 practical where applicable) | explicit infrastructure gate |
| NET-ICER15 | Master key in static frontend, invite or log | Critical | 7.45/47 (11/13 practical where applicable) | credential source and redaction |
| NET-ICER16 | Temporary TURN credentials abused beyond quota or lifetime | Critical | 7.45/47 (11/13 practical where applicable) | issuer abuse and expiry controls |
| NET-ICER17 | SDK-owned PC mutated to restart/refresh TURN | Critical | 7.11/42/44 (11/13 practical where applicable) | public ownership only |
| NET-ICER18 | PeerInfo.direct or configured STUN misclassified as direct ICE | Critical | 7.46/47 (11/13 practical where applicable) | selected pair stats and unknown |
| NET-ICER19 | Private room or TURN presented as anonymity guarantee | High | 7.45/48 (11/13 practical where applicable) | metadata disclosure |
| NET-ICER20 | Raw ICE/SDP/IP exported to logs or protocol | Critical | 7.45/46 (11/13 practical where applicable) | redaction and no secret fields |
| NET-ICER21 | One STUN failure terminates otherwise viable connection | Critical | 7.11/41 (11/13 practical where applicable) | surviving candidate path |
| NET-ICER22 | Stale repair callback revives old endpoint | Critical | 7.11/42/44 (11/13 practical where applicable) | fresh context and release |
| NET-ICER23 | Free allowance treated as zero billing risk | Critical | 7.47/52 (11/13 practical where applicable) | shared quota and explicit activation gate |
| NET-ICER24 | Application payload equated to billed TURN bytes | High | 7.47 (11/13 practical where applicable) | actual egress and overhead accounting |
| NET-ICER25 | Solo initializes ICE provider or SDK room | Critical | 7.48/51 (11/13 practical where applicable) | factory acquisition spy |
| NET-ICER26 | LAN/mock test declared cross-network feasibility proof | Critical | 7.51/52 (11/13 practical where applicable) | physical browser/ISP matrix |
| NET-ICER27 | No permitted direct signaling/STUN combination or viable reserve | Critical | 7.47/52;8 (11/13 practical where applicable) | explicit blocker, no silent scope reduction |

All risks open. Prior NET-SIGR/TRYR/RTCR/TRUSTR/TS-NTR risks remain tracked separately. Source/default verification does not close provider, path, security or performance gate.

## 11. Handoff

22 decisions, 27 risk records (20 Critical, 7 High). Direct-first ICE, explicit reviewed STUN profile, Cloudflare first qualification candidate, Google reserve unverified, trickle true, TURN disabled, Cloudflare managed TURN conditional cost/credential study only. No production provider approved; 7.9 Nostr approval remains open. Actual cross-network feasibility, terms/privacy, SDK native lifecycle, stats availability and billing unverified. Next 7.11 — Connection Lifecycle: technical group/endpoint states, connection setup/interrupt/close/cancel, deadlines, ownership and diagnostics. No code, dependencies, prototypes, provider activation, accounts, payment, deployment or Blind writes.
