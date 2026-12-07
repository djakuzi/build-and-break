# Rivet Paradox — Trystero Integration

## 7.8 — Trystero Integration

**Date:** 2026-12-07.  
**Status:** pinned source/API audit and conditional adapter selection; practical gates open.  
**Baseline:** djakuzi/build-and-break main 2c3c235ae7f9637dc45fed4309b4c0396740f3e8.  
**Plan:** [Networking plan](00-networking-plan.md); [Transport](06-transport-abstraction.md); [WebRTC](07-webrtc-architecture.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Audit scope and evidence

Exact upstream tag 0.27.0 resolves to commit 8d3f57ef42c3d622840eec479784c99deeeb2d05; recursive tree not truncated. Inspected selected source and exact line ranges, including manifests, exports, public types, strategy, room ownership, identity, handshake, crypto, authority plugin, signaling handler, offer manager, actions, action-wire, peer-transport, peer and data-limits; some prior 7.6/7.7 findings rechecked. Not exhaustive line-by-line code/security audit, no npm tarball/integrity or real browser tests. Public documentation secondary to pinned source. Re-read RP 7.6/7.7 and plan; Blind [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) target design, not implementation.

Source register (all upstream links pin 0.27.0):
- [root manifest](https://github.com/dmotz/trystero/blob/0.27.0/packages/trystero/package.json), [root entry](https://github.com/dmotz/trystero/blob/0.27.0/packages/trystero/src/index.ts), [Nostr manifest](https://github.com/dmotz/trystero/blob/0.27.0/packages/nostr/package.json), [Nostr exports](https://github.com/dmotz/trystero/blob/0.27.0/packages/nostr/src/index.ts#L646-L692), [core exports](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/index.ts).
- [types](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts), [BaseRoomConfig](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/internal-types.ts), [strategy](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/strategy.ts), [room](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/room.ts).
- [identity](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/identity.ts), [handshake](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/handshake.ts), [crypto](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/crypto.ts), [authority](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/authority.ts).
- [actions](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/actions.ts), [action-wire](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/action-wire.ts), [data-limits](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/data-limits.ts), [peer-transport](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer-transport.ts), [peer](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/peer.ts).
- [signal-handler](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/signal-handler.ts), [offer-manager](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/offer-manager.ts).
- Public [release notes](https://github.com/dmotz/trystero/releases/tag/0.27.0), [npm](https://www.npmjs.com/package/trystero/v/0.27.0), [identity](https://trystero.dev/docs/identity/), [roles](https://trystero.dev/docs/roles/), [getting started](https://trystero.dev/docs/getting-started/), [identity guide](https://trystero.dev/guides/self-certifying-identity/), reviewed 2026-12-07. Site may drift; source pin governs. MIT root and Nostr manifests, published transitive artifact audit later. No external service tests.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-TRY01 | Version and scope | Pin Trystero 0.27.0, conditional implementation baseline |
| NET-TRY02 | Adapter boundary | Only Core web adapter imports SDK |
| NET-TRY03 | Room acquisition | Explicit technical group lease |
| NET-TRY04 | Configuration | Explicit safe options |
| NET-TRY05 | Effective room identity | Self-certifying creator room |
| NET-TRY06 | Identity persistence | Ephemeral credentials for temporary sessions |
| NET-TRY07 | Identity security | Verified SDK identity evidence, not person/authority proof |
| NET-TRY08 | Signaling password | Nonempty strong invitation secret required |
| NET-TRY09 | User cap | maxUsers is advisory distinct-user cap |
| NET-TRY10 | Moderation and eviction | Use public roles ban only for user-wide policy |
| NET-TRY11 | Actions and unicast | Use binary message action, exact peerId target |
| NET-TRY12 | Receive admission | Public maxReceiveBytes and early receive gate |
| NET-TRY13 | Receive dispatch | Single gate plus bounded neutral drain |
| NET-TRY14 | Send settlement | SDK completion is local evidence |
| NET-TRY15 | Delivery and ordering | One native reliable ordered channel, logical ordering gated |
| NET-TRY16 | Fragmentation | Respect SDK framing, do not duplicate blindly |
| NET-TRY17 | Backpressure | Bound submissions before SDK handoff |
| NET-TRY18 | Diagnostics | Public PC read-only inspection within adapter |
| NET-TRY19 | Signaling and relay controls | Nostr strategy, no scale or gameplay relay |
| NET-TRY20 | Lifecycle | Await room.leave, distinguish logical/native release |
| NET-TRY21 | Error mapping | Preserve stable neutral categories and unknowns |
| NET-TRY22 | Alternatives | Keep Raw WebRTC and PeerJS reserves |
| NET-TRY23 | Verification and handoff | Focused source audit, conditional selection |

## 3. Decisions

### 7.8.1. Version and scope (NET-TRY01)

**Принято:** Choose pinned ESM root trystero@0.27.0, MIT, Node >=22 tooling, Nostr root reexport. No floating latest, legacy trystero/nostr imports or multiple strategies installed. Source tree package manifests use workspace:* for internal dependencies, published resolution/lockfile and licenses must be checked at actual install, not inferred from monorepo. Release documents incompatible 0.26.x wire, so separate compatibility namespaces and RP handshake. No install today.

Основания: TS-NT01/02; package manifests; release 0.27.0.

Verification gate: 9/12: lockfile and dependency audit; 7.16 compatibility..

### 7.8.2. Adapter boundary (NET-TRY02)

**Принято:** Keep root package import restricted to Core transport web adapter. No Room/Action/PeerInfo/SDK role/raw native object in Match or Game. Local pair has no SDK use, Solo no transport init. No private import, patch/fork or fake SDK API. Use public typed adapter mapping in §5. No second raw negotiation around SDK.

Основания: NET-TR01/18; NET-RTC01/24; NET-EXEC05/07.

Verification gate: 7.48/50: dependency graph; 9/12 actual source..

### 7.8.3. Room acquisition (NET-TRY03)

**Принято:** joinRoom(config, roomId) returns Room immediately; await room.ready for technical initialization, not remote connection. One group owner with current generation, register message gate/listeners before accepting traffic and reconcile getPeers snapshot. Do not call joinRoom repeatedly to create independent ownership for same app/room; strategy registry has occupied/leaving logic. Cancellation guards late readiness, leave owned room exactly once. Distinct from app Session/roster.

Основания: strategy.ts; types.ts Room; NET-TR02/10/11.

Verification gate: 7.11/15/18: partial init, duplicate join and cancel..

### 7.8.4. Configuration (NET-TRY04)

**Принято:** Use controlled appId and opaque effective roomId, nonempty high-entropy password, maxUsers:2, explicit maxReceiveBytes:4*1024*1024 candidate, identity:'none' baseline, roles plugin as below; no scale, passive backup, rtcPolyfill, media or TURN by default. relayConfig and trickleIce, rtcConfig defaults subject to 7.9/10 audit. Host chooses room, Guest uses exact effective room ID; never accept arbitrary relay/TURN URLs from invite. Values are design candidates; no service activation.

Основания: BaseRoomConfig internal-types.ts; NET-TR22; NET-TRUST07/11.

Verification gate: 7.9/10/14/47: config, privacy, cost and bounds..

### 7.8.5. Effective room identity (NET-TRY05)

**Принято:** Select roles({selfAsAdmin:true}) for creator and roles() for guest joining effective room ID returned by getSelf().roomId after readiness. Library embeds creator userId into room identifier and binds root moderation; validate invitation's expected creator identity and actual peer evidence separately. SDK admin is technical moderator, never Game authority by itself. Do not publish baseRoomId in place of effective room ID. Guest config must not grant itself admin. 7.14/15 final format and handshake. This is a technical choice, not proof of intended human identity.

Основания: authority.ts 760–810; release/docs roles; NET-AUTH04; NET-TRUST13.

Verification gate: 7.14/15: wrong root, malformed invite, selfAsAdmin role mapping..

### 7.8.6. Identity persistence (NET-TRY06)

**Принято:** Explicit identity:'none' baseline to avoid default IndexedDB identity persistence, no account or credential export. Source uses runtime ephemeral identity slots, not promise of one fresh key per room. UserId and peerId are distinct public-key-based credential/endpoint IDs; bind only after verified SDK handshake. Reload/tab close may lose ephemeral identity and authority; surviving in-page reconnect candidate, reload recovery not promised. Evaluate optional local/custom identity only if requirements justify persistence and consent; no stored private key in invite/log. 7.13/42 refine reconnect.

Основания: identity.ts 785–850,900–945; types.ts; NET-TRUST10/18.

Verification gate: 7.13/42/45: same page/reload/multi-tab and privacy..

### 7.8.7. Identity security (NET-TRY07)

**Принято:** Source handshake checks ID-key derivation, DTLS fingerprints and dual signatures over transcript; crypto P-256. Core reports observed peerId/userId and evidence source, not raw public key or SDP. Match separately validates expected room/creator, version, run, seat, role and authorization. Modified host still controls Full Game. This focused source review is not formal cryptographic certification; full threat and runtime verification remain open.

Основания: handshake.ts 101–177,245–379; identity.ts; NET-TRUST14/16; NET-AUTH15.

Verification gate: 7.13/15/45: wrong peer, invalid proof, malicious host limits..

### 7.8.8. Signaling password (NET-TRY08)

**Принято:** crypto.ts derives no-password key from appId/roomId, so encryption with public inputs is not secrecy. With password derives PBKDF2-SHA256 600000 iterations and HKDF subkeys, AES-GCM; strategy binds type/peerId/offerId AAD. Use independent high-entropy invitation access material, not predictable short room name, not own crypto or hardcoded password. Measure KDF setup on target, protect invite and metadata; relay availability and signaling replay audit 7.9, entropy/lifetime 7.14. Password knowledge not seat or real person authentication.

Основания: crypto.ts 34–38,131–229,351–393; strategy.ts 375–410; NET-TRUST11/14.

Verification gate: 7.9/14/15/45/47: invite entropy, wrong password, startup cost..

### 7.8.9. User cap (NET-TRY09)

**Принято:** Set maxUsers:2 including self. Source getUsersSet counts local plus active distinct user IDs and reserved admissions; same uid can have multiple peerIds. Not hard native peer cap, not canonical RP roster; Match admits max two fixed participants and exactly one active endpoint per seat, rejects extras and stale contexts. Check candidate resources before SDK admission where possible; no promise that all pending native PCs capped by maxUsers.

Основания: room.ts 1128–1248; NET-TRUST12/20; NET-TR04.

Verification gate: 7.11/13/15/46: multi-tab, third uid, pre-handshake flood..

### 7.8.10. Moderation and eviction (NET-TRY10)

**Принято:** roles plugin exposes ban/unban, root-only signed moderation; source resolves target to uid, calls onPeerBanned, kicks all user's peerIds. Base Room has no generic per-endpoint kick. Public ban can evict unauthorized distinct user, not safe to kick one duplicate tab of admitted user; no blanket ban on transient failure. For duplicate same-user peer, logically reject and bound resources; if cannot safely release or bound, close group/fail explicitly per later policy, or choose reserve. Do not manipulate returned PC.close as SDK eviction. Moderation is defense-in-depth, no trust in malicious host. Verify ban capacity, propagation and actual native teardown.

Основания: types.ts 450–486; authority.ts 1605–1655,1796–1828,2064; room.ts 724; NET-TR19.

Verification gate: 7.11/15/45/47: duplicate uid, distinct-user ban, no false peer close..

### 7.8.11. Actions and unicast (NET-TRY11)

**Принято:** Use one fixed versioned RP message action namespace candidate, makeAction<Uint8Array> message action object, send(bytes,{target: observedPeerId,signal}), onReceive gate and onMessage. Exact data shape normalizer verify actual binary returned, no arbitrary metadata or SDK request/response semantics. No omitted target/null/broadcast, no userId target (fans out tabs). Action namespace is transport selector not protocol message ID; one fixed namespace to avoid unbounded registrations, final name 7.19. No Game state via makeState/makeUserState or SDK RPC.

Основания: types.ts 46–52,298–345,509; actions.ts; NET-TR03/18; release/docs identity.

Verification gate: 7.19–21/45: exact target, invalid binary, namespace compatibility..

### 7.8.12. Receive admission (NET-TRY12)

**Принято:** BaseRoomConfig.maxReceiveBytes validated in strategy and forwarded through room/actions to action-wire. Set 4MiB aggregate SDK receive reservation candidate (not total process memory or universal per-peer cap). onReceive supplies peerId,userId,byteLength,signal,kind, metadata; reject unknown/closed origin, nonmessage, excess bytes and context before bulk admission. Pre-app-admission allow only bounded handshake-size binary messages; semantic class checked after decode. Inline frame already allocated before gate; source bulk reservation/permission precedes large data allocation. Separate pending SDK metadata/native frame, adapter copies, decoded staging and app reassembly; no claim cap alone protects all resources.

Основания: internal-types.ts BaseRoomConfig; strategy.ts 161–164,300–302; room.ts824; action-wire.ts391,675–711,750; NET-TR13.

Verification gate: 7.24/46/47: cap reachability, reservation pressure, inline/bulk and peak memory..

### 7.8.13. Receive dispatch (NET-TRY13)

**Принято:** Install gate synchronously after action creation, register onMessage, observe current group/peer snapshot; gate returns prompt bounded boolean for technical eligibility (no Game mutation, no unbounded async). onMessage normalize verified binary, copy exact span if needed, enqueue bounded inbound; if unexpected payload/overflow explicit fault and close policy. onReceive may deny before complete message, but not proof that no allocation occurs. One consuming endpoint lease, deferred wakeup, stale callback checks. No SDK callback steps Game.

Основания: actions.ts 610–652; action-wire.ts 750–800; NET-TR07/08/11; NET-RTC19.

Verification gate: 7.11/21/24/46: gate race, invalid data and overflow..

### 7.8.14. Send settlement (NET-TRY14)

**Принято:** Small inline send waits local drain and sends frame; bulk sends offer, awaits receiver permission then sends chunks and completes after streaming, not final remote application delivery. Map fulfilled send to localComplete, rejection after attempted SDK call conservatively indeterminate absent proven no handoff; reject before call/notHandedOff only when adapter proves no work. AbortSignal controls SDK task, not retraction. Exactly one ticket settlement, track actual underlying completion for resource charge; no automatic retry. SDK receipt of transfer offer is not complete payload/command result.

Основания: action-wire.ts 1246–1460,1690–1774; types.ts SendOptions; NET-TR06/14; NET-RTC17.

Verification gate: 7.12/23/29: close/abort at inline and bulk phases..

### 7.8.15. Delivery and ordering (NET-TRY15)

**Принято:** peer.ts creates default data channel, binaryType arraybuffer. SDK inline queue and bulk streaming distinct; native ordered frames do not prove global order of completed logical actions across inline/bulk or asynchronous receive gates. Advertise only verified logical lane semantics: serialize adapter submission and bounded dispatch for candidate baseline; no independent unreliable/priority lane. Do not promise order across concurrent transfers, use protocol sequence/reassembly as required. If contract NET-TR05 cannot be satisfied with actual ordered logical lane without unacceptable HOL, explicit review 7.12/47 and reserve. No extra native channels or private access.

Основания: peer.ts 329/485; action-wire.ts 1690–1774; NET-TR05/20; NET-RTC12/13.

Verification gate: 7.12/47: inline/bulk interleaving, logical order, loss and critical latency..

### 7.8.16. Fragmentation (NET-TRY16)

**Принято:** data-limits.ts defines 16KiB action frame, 64KiB bulk frame, 1KiB overlay header, 64 queued data frames, 10s pending-data and 120s transfer timeout. peer-transport chooses bulk width using SCTP maxMessageSize; action-wire uses chunk metadata and receiver reservation. Values are SDK internals, not app message class sizes, accepted deadlines, or independent channels. No scale overlay. Match may chunk bulk under app policy if needed for scheduling and bounded recovery; not assume chunking eliminates HOL. Exact wire overhead and limits 7.12/24/47.

Основания: data-limits.ts; peer-transport.ts; action-wire.ts1360–1460; NET-TR13; NET-RTC16.

Verification gate: 7.12/24/47: actual frames, payload limits, delay and timeout..

### 7.8.17. Backpressure (NET-TRY17)

**Принято:** Core pending aggregate candidate 256KiB, cap count and in-flight work, copy bytes before accepting, only bounded SDK calls in progress (initial one send per endpoint lane as hypothesis), no unlimited Promise chain. Internal SDK drain uses bufferedAmount threshold; getPeers exposes public RTCPeerConnection but not public channel, so native bufferedAmount unavailable unless audited public observation exists. Report unknown, never private access or zero. Queue policy in Match, no blind reliable backlog. 7.12 profile whether conservative serialization meets critical latency.

Основания: peer-transport.ts; types.ts PeerInfo; action-wire.ts; NET-TR12/21; NET-REQ22.

Verification gate: 7.12/24/47: slow drain, hidden buffers, aggregate memory and HOL..

### 7.8.18. Diagnostics (NET-TRY18)

**Принято:** getPeers()[peerId].connection is RTCPeerConnection|null in public PeerInfo; source room.ts1837–1855 returns direct native PC. Correct previous unconfirmed native observation: adapter may inspect read-only state, sctp.maxMessageSize/getStats if supported, not mutate/close/create channel on SDK-owned PC. PeerInfo.direct describes SDK direct peer topology, not proof of non-TURN path; actual selected candidate pair required. room.ping is library RTT evidence, not one-way or Game latency. No raw PC, addresses, SDP or socket in public Core result.

Основания: types.ts PeerInfo; room.ts1837–1855; NET-TR16/19; NET-RTC22.

Verification gate: 7.10/26/46: stats availability, TURN distinction and privacy..

### 7.8.19. Signaling and relay controls (NET-TRY19)

**Принято:** Root reexports Nostr; public defaultRelayUrls, getRelaySockets, setRelayConnectivity and relayConfig.urls/redundancy. Default redundancy 5 source. Do not operate raw sockets or change global relay connectivity as room-local action without audit; group ownership and shared relay refs 7.9/11. Do not use scale() plugin (multi-hop overlay unnecessary, changes topology/crypto/framing); no passive peer backup or gameplay state at relays. Provider list/terms/cost/availability unverified until 7.9, no probes.

Основания: nostr/src/index.ts 94,463,646–692; types.ts; NET-TRUST05/07.

Verification gate: 7.9/10/11/47: terms, metadata, relay reference lifetime..

### 7.8.20. Lifecycle (NET-TRY20)

**Принято:** Room.leave idempotent same promise in leaving/left; source clears reservations/handshake, emits leave, best-effort leave message, short flush grace, destroys peers and clears state. Do not treat 50ms grace as remote ACK or hard bound for entire operation. Cancel local pending tasks, detach listeners, invalidate context and await owned leave with bounded local wait; late completion cannot reopen and unresolved cleanup remains accounted. Same endpoint resume only if actual current context proven; no direct restartIce on SDK-owned PC. Public SDK reconnect semantics audited 7.11/42.

Основания: room.ts1013–1085; strategy.ts cleanupRoom; NET-TR09/10/19; NET-RTC20/21.

Verification gate: 7.11/42/44: repeated leave, shared relays, native teardown..

### 7.8.21. Error mapping (NET-TRY21)

**Принято:** Map public RoomError/ActionError code to actual technical operation stage; room-full/banned/handshake-failed/decrypt-failed/relay-failed/peer-error separate from app admission and Game result. Sanitize details, no raw cause/stack/secrets. SDK onPeerJoin means library handshake ready, not RP admission; onPeerLeave may represent endpoint while user remains. No guessed NAT cause, no direct authority migration. Exact taxonomy 7.11/46.

Основания: types.ts54–92, peer events; NET-TR15; NET-TRUST08.

Verification gate: 7.11/15/46: room-full vs app cap, wrong password, unknown error..

### 7.8.22. Alternatives (NET-TRY22)

**Принято:** Trystero provides discovery, identity, encrypted negotiation, bounded transfer configuration and moderation with small integration surface. Raw WebRTC gives direct per-PC/channel control but requires approved signaling and identity, extra complexity. PeerJS reserve requires exact version/service/API audit and cost/terms, not presumed equivalent. Do not install alternatives in parallel or fork private SDK. If same-user native resource gate, logical order/latency, memory or relay feasibility fail, compare reserve against requirements and record supersession; do not reduce mandatory shared modes.

Основания: TS-NT01/20; NET-RTC24; NET-REQ04/24.

Verification gate: 7.12/47/52: measured evidence and explicit selection..

### 7.8.23. Verification and handoff (NET-TRY23)

**Принято:** Accept Trystero as planned remote adapter, not production release approval. Source verification resolves public config, roles moderation and PC observation questions from 7.6/7.7. Remaining hard gates: native candidate/duplicate endpoint control, actual cap/peak, logical ordering/HOL, exact SDK signal/crypto review, relay terms/availability, cleanup and supported browser routes. No actual npm tarball/lockfile audit, no exhaustive security/code audit or runtime tests. 7.9 Signaling & Peer Discovery next; 7.47 re-evaluates suitability.

Основания: NET-TR24; NET-RTC25; NET-REQ24.

Verification gate: 7.51/52; 8/9/11/13: independent evidence and no premature closure..

## 4. Resolution of 7.6/7.7 open questions

| Prior decision / question | Pinned evidence | Resolution |
| --- | --- | --- |
| NET-TR13 / receive cap | BaseRoomConfig.maxReceiveBytes; strategy 161–164,300–302, room824; action-wire391,675–711 | public setting confirmed, candidate 4MiB SDK reservation, not all memory |
| NET-TR19 / native peer close | types.ts RolesPluginApi; authority1605–1655,1796–1828; room724 | root moderation user-wide ban confirmed; no generic per-peer close |
| NET-TR16 / native visibility | types.ts PeerInfo; room1837–1855 | public direct PC read-only observation in adapter confirmed, channel not exposed |
| NET-TR06 / send completion | action-wire1360–1460,1690–1774 | local inline handoff / bulk offer and local chunks; no final app receipt |
| NET-TR05 / ordered logical lane | peer485; action-wire inline queue + separate bulk path | native ordered yes, complete action ordering conditional, serialize/test |
| NET-TRUST12 / cap | room1128–1248 distinct uid including self/reservations | maxUsers:2 advisory, not raw connections |
| NET-TRUST14 / binding | handshake101–177,245–379; crypto131–229; strategy375–410 | technical signed handshake/fingerprints, password-protected signaling; not complete crypto audit |
| NET-RTC20 / restart | no public Room restart operation | SDK-owned PC mutation forbidden; recovery policy later |

These refine evidence, do not claim risks closed. NET-TR05 baseline requirement remains, actual SDK logical ordering is a gate, not silently weakened. If one in-flight lane and protocol ordering are infeasible, explicit supersession in 7.12/47.

## 5. Public API mapping and configuration

| RP port | Public SDK operation | Restriction |
| --- | --- | --- |
| openRemoteTransportGroup | joinRoom(config, roomId), room.ready | not peer readiness or admission |
| getSnapshot | getSelf(), getPeers(), getUsers(), onPeerJoin/Leave, onUserJoin/Leave, onError | context and snapshot reconcile |
| acquireEndpoint | adapter-owned lease over observed peerId | no SDK lease API implied |
| offerSend | makeAction binary send with exact peerId and signal | no default broadcast or userId fanout |
| receive admission | action.onReceive | technical bounded gate, not semantic authorization |
| drainReceived | adapter queue fed by action.onMessage | owned complete bytes, no raw callbacks |
| diagnostics | room.ping(peerId), public PeerInfo.connection read-only stats | unknown when unavailable |
| close endpoint | logical revoke; root ban only if eligible distinct uid | user-wide, no generic peer kick |
| close group | room.leave() | ownership, no remote ACK |

Public config selected conceptually (not source implementation):
```ts
// Private Core adapter; controlled values supplied by composition.
const config = {
  appId: configuredNamespace,
  identity: 'none' as const,
  maxUsers: 2,
  maxReceiveBytes: 4 * 1024 * 1024,
  password: invitationSecret,
  use: [creator ? roles({ selfAsAdmin: true }) : roles()],
};
const room = joinRoom(config, creator ? baseRoomId : effectiveRoomId);
// Install bounded gate and event listeners under current owner.
// Await readiness; creator obtains actual effective roomId from getSelf().
const action = room.makeAction<Uint8Array>(fixedProtocolNamespace);
```

All variables illustrative, no concrete secret, namespace or invite format frozen. Creator and guest config paths separate; do not grant guest self-admin. Actual effective room ID after initialization required for sharing. No scale, passive, media, extra plugins, rtcPolyfill or TURN baseline. Public rtcConfig, turnConfig, relayConfig, trickleIce left to 7.9–10 exact selection. Do not use SDK roles as Game roles, SDK state as world, SDK request as domain commit, or getRelaySockets for direct socket manipulation. No source added.

## 6. Ownership and technical flow

```mermaid
flowchart TD
 M[Match Session / Protocol] --> P[Core neutral Transport]
 P --> A[Private Trystero adapter]
 A --> R[Room lease]
 R --> I[Verified SDK peer and user IDs]
 R --> G[Binary action gate and message]
 R --> Q[Public room events and peer observations]
 R --> B[roles plugin user moderation]
 R --> N[Nostr signaling]
 G --> W[SDK WebRTC data path]
 A --> L[Bounded local endpoint queues]
```

Runtime ownership/dependency sketch. Core does not know Host/Guest role as gameplay concept; creator moderation option is technical configuration passed by Match composition. Observed endpoint refs distinct from SDK peerIds. Native PC returned through getPeers stays inside adapter; read-only observation only, no close/createDataChannel/restartIce on SDK-owned PC. PeerInfo.direct means direct SDK peer rather than overlay hops; not direct ICE vs TURN proof. No scale overlay. Local pair and Solo unchanged.

```mermaid
sequenceDiagram
 participant H as Creator Core adapter
 participant S as Nostr signaling
 participant G as Joining Core adapter
 participant M as Match admission
 H->>H: joinRoom, roles selfAsAdmin, ready
 H->>H: getSelf effective room ID
 Note over H,G: private invite and strong secret, exact format 7.14
 G->>G: join effective room, roles without self admin
 H<<->>S: encrypted negotiation
 G<<->>S: encrypted negotiation
 Note over H,G: ICE/DTLS and SDK identity handshake
 H->>M: observed peerId/userId and technical state
 G->>M: observed peerId/userId and technical state
 Note over M: application handshake, compatibility, seat and authority binding
```

Conceptual flows not literal API or packet schedule. SDK room readiness and activated peers do not grant app membership. Before app admission accept only small bounded handshake messages; check full message envelope after decode. No state publication or command execution until appropriate app phase.

## 7. Delivery, memory and ordering audit

| Layer | Evidence / policy |
| --- | --- |
| SDK default receive | 256MiB action-wire default; override public option |
| SDK configured reservation | candidate 4MiB aggregate, actual staging/overhead separate |
| Native action frame | 16KiB internal constant |
| Native bulk frame | 64KiB internal, only when transport supports |
| Overlay header | up to 1KiB internal, scale disabled |
| Pending data frames | 64 internal count, not app queue cap |
| Pending data timeout | 10s internal |
| Transfer idle timeout | 120s internal constant; not app deadline |
| RP pending outbound | 256KiB candidate across accepted app work |
| RP W2 steady remote | 64KiB/s direction/peer candidate |

Internal constants from data-limits.ts and action-wire.ts; exact behavior and overhead under load later. maxReceiveBytes reservation checks before bulk data buffer allocation, but inline data and metadata/native queues precede gate. onReceive context includes byteLength and actual peer identity; gate bounded and prompt, no domain semantics. App state/snapshot limits, bulk chunk policy and peak process memory separate. 4MiB / 256MiB = 1/64 of default; not a measured memory reduction. No claim SDK config bounds malicious pending native peers.

```mermaid
sequenceDiagram
 participant A as RP sender adapter
 participant W as SDK wire
 participant R as SDK receiver
 participant B as RP receiver adapter
 A->>W: send bytes target peerId
 alt inline
 W->>R: frame after local drain
 else bulk
 W->>R: transfer offer
 R->>R: receive gate and reservation
 R-->>W: accept offer
 W->>R: bounded chunks
 end
 W-->>A: local send completion
 R-->>B: complete message callback
 B->>B: validate binary, bounded queue, deferred wakeup
 Note over A,B: actual callback ordering and receipt not guaranteed by sender resolution
```

Bulk permission is not final receipt. Source resolves send after local chunks handed off and no observed failure, not a final remote application ACK. Inline queue serialized internally, bulk tasks separate. Default single native ordered DataChannel does not guarantee global completed action order across mixed concurrent transfer/gate behavior. Initial adapter hypothesis one in-flight send per endpoint lane, bounded inbound and explicit protocol sequence; measure exact ordering and latency. Critical control can suffer HOL after handoff; no independent QoS, no fake unreliable. Need 7.12/47 decision, not an unconditional ordered logical guarantee. Do not expose private channel/buffer; public PC getStats may inform route/RTT if available, unknown native buffer remains unknown. Abort does not recall accepted native data.

## 8. Moderation, identity and resource gaps

| Case | Technical action | Match policy |
| --- | --- | --- |
| Third distinct user with maxUsers reached | SDK advisory cap may reject | no third admitted seat regardless |
| Extra tab same user | SDK may allow multiple peer IDs | reject extra endpoint, do not ban whole valid user |
| Unauthorized distinct user | eligible root admin ban may kick all its peers | explicit moderation policy, verify actual cleanup |
| Stale or incompatible endpoint | logical lease invalidation | no Game commands or state; bounded technical cleanup |
| Persistent duplicate native resource | public generic per-peer close absent | if no safe bound/eviction, explicit group failure or reserve gate |
| Creator reload with ephemeral identity | credential may be lost | no automatic authority migration/reload recovery |
| Guest transient link loss | same in-page identity may survive | fresh endpoint binding/re-admission as needed |

Host owns root moderation in SDK, not additional Game privileges. Source ban resolves to target user and kicks user peers; do not use to remove one valid user's tab, do not force close PC via public observation. Hard feasibility gate: repeated unadmitted/duplicate raw peers must not cause unbounded resources; if public API and supported behavior cannot satisfy, reject adapter under 7.47 rather than bypass private API. Group-level close may interrupt match and requires explicit policy. No promise of perfect DoS resistance.

Password-derived AES-GCM signal protection, P-256 dual transcript signatures and DTLS fingerprint binding source observed; no-password key derived from appId/roomId, not secret. Nonempty strong invite required. No claim zero metadata exposure or protection against a modified Host. Ephemeral identity chosen for private temporary sessions; actual SDK may reuse in-page identity slots, not per-room uniqueness. No persistent account/storage dependency; later 7.13/42 can refine explicitly. 7.9 covers Nostr metadata and relay terms. No provider master credential.

## 9. Lifecycle and fallback gates

```mermaid
stateDiagram-v2
 [*] --> Acquiring
 Acquiring --> Ready: room.ready
 Acquiring --> Closing: cancel or failure
 Ready --> Closing: leave or fatal owner fault
 Closing --> Released: actual cleanup or recorded failure
 Released --> [*]
```

Group state only, separate from endpoint and Match admission. Room.leave returns same promise after leave starts; source best-effort control, short 50ms flush grace, destroys owned peer contexts and clears reservations. Not entire close deadline or remote ACK. Track actual SDK cleanup and late results; don't reuse unresolved resources or hide native cleanup failure. Shared relay socket lifecycle and global setRelayConnectivity scope audit 7.9/11. No direct SDK PC restart or mutations.

| Gate | Current evidence | Pass condition later |
| --- | --- | --- |
| API/packaging | source confirmed | exact npm artifact/lockfile, build and types |
| Admission | advisory cap and moderation | bounded pending/raw/duplicate peers, no unauthorized state |
| Secure binding | source mechanisms | actual identity/admission and invite/security tests |
| Receive limits | public config and reserve checks | actual peak memory and malformed/bulk limits |
| Delivery | native ordered, local completion | common logical lane and critical latency under load |
| Resource control | SDK drain and public leave | bounded in-flight, actual cleanup, no stale owner |
| Discovery | Nostr strategy available | relay terms, actual supported route, no mandatory cost |
| Browser performance | not measured | W1/W2/W3 both sides, actual mixed-browser routes |

Alternatives: raw WebRTC gives native per-peer close/lane options but requires approved signaling, identity and negotiation; PeerJS requires specific API/service/terms audit. Retain Trystero conditional as primary because it provides substantial required functionality; no unconditional implementation approval. If any hard gate fails, compare reserve and record supersession with requirements preserved. No parallel SDK install or code.

## 10. Candidate file placement and verification

Existing 7.6 path core/platform/tool/transport/adapters/web/ retains SDK integration. Candidate responsibilities: factory/config mapping, technical group/peer leases, binary action gate, local bounded send/receive, error/diagnostics and cleanup. No new files or empty folders; exact tree 7.50. Core no Match/Game/Engine/Config, Match no SDK, Game/Engine unchanged. No SDK objects exposed to App. Local/remote common contract tests, physical route evidence separate.

| Scenario | Later oracle |
| --- | --- |
| Wrong effective room/password/root | reject expected identity/context, no gameplay |
| Duplicate same-user tabs | one admitted endpoint, bounded raw resources |
| Public ban distinct uid | correct user-wide scope, actual teardown |
| Send to exact peerId | no user-wide fanout or broadcast |
| Oversized inline/bulk and malicious gate input | finite retained buffers, correct reject/fault |
| Send cancellation before/after handoff | exactly one truthful settlement |
| Mixed inline/bulk under loss | logical order requirement, critical delay, no fake QoS |
| Unknown native buffer or route | unknown, no zero or direct guess |
| Repeated leave/late readiness | no stale activation and actual ownership release |
| No Solo networking | no SDK acquire/relay/RTC |
| Mixed browsers and physical networks | recorded actual versions, path and denominator |

## 11. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-TRYR01 | Floating version or incompatible SDK wire admitted | Critical | 7.16;9/12 (11/13 practical where applicable) | exact package lock and app compatibility |
| NET-TRYR02 | Private SDK import or native mutation bypasses owner | Critical | 7.48/50;9/12 (11/13 practical where applicable) | public API-only boundary |
| NET-TRYR03 | Room.ready or peer join treated as game admission | Critical | 7.11/15/18 (11/13 practical where applicable) | separate states |
| NET-TRYR04 | Wrong effective room ID or wrong self admin root | Critical | 7.14/15 (11/13 practical where applicable) | host/guest effective ID and expected root |
| NET-TRYR05 | Ephemeral identity falsely promised across reload | High | 7.13/42 (11/13 practical where applicable) | actual identity lifetime and user disclosure |
| NET-TRYR06 | Credential proof mistaken for person/cheat protection | High | 7.15/45 (11/13 practical where applicable) | explicit trust limitation |
| NET-TRYR07 | Empty/weak password exposes signaling secrecy | Critical | 7.9/14/45 (11/13 practical where applicable) | nonempty high entropy and no secret logs |
| NET-TRYR08 | KDF cost exceeds startup budget | High | 7.14/47 (11/13 practical where applicable) | actual target CPU and setup p95 |
| NET-TRYR09 | maxUsers treated as hard endpoint/native cap | Critical | 7.11/15/46 (11/13 practical where applicable) | third uid and same-user tabs |
| NET-TRYR10 | User-wide ban used to kick single valid user's tab | Critical | 7.15/42 (11/13 practical where applicable) | correct target scope and no accidental eviction |
| NET-TRYR11 | Unbounded pending raw connections despite admission gate | Critical | 7.11/15/47 (11/13 practical where applicable) | native candidate ledger and reserve trigger |
| NET-TRYR12 | Omitted target or userId sends to unintended peer/tab | Critical | 7.20/45 (11/13 practical where applicable) | explicit peerId and recipient bytes |
| NET-TRYR13 | Unbounded action namespaces or metadata | Critical | 7.19/24/46 (11/13 practical where applicable) | fixed namespace and bounded metadata |
| NET-TRYR14 | SDK receive max not applied or counted as whole memory | Critical | 7.24/46/47 (11/13 practical where applicable) | actual config and peak retained copies |
| NET-TRYR15 | onReceive assumed prevents every allocation | Critical | 7.24/46 (11/13 practical where applicable) | inline and bulk allocation phases |
| NET-TRYR16 | SDK gate or onMessage invokes Game synchronously | Critical | 7.21/27/48 (11/13 practical where applicable) | deferred drain and no reentrancy |
| NET-TRYR17 | Send resolved treated as complete remote delivery | Critical | 7.23/29 (11/13 practical where applicable) | inline/bulk lost-after-send |
| NET-TRYR18 | Native reliable order assumed across bulk/inline completion | Critical | 7.12/47 (11/13 practical where applicable) | mixed transfer order and sequence |
| NET-TRYR19 | Fragmentation assumed eliminates HOL | Critical | 7.12/47 (11/13 practical where applicable) | large transfer plus critical intent/result |
| NET-TRYR20 | SDK internal send queue exceeds app resource bounds | Critical | 7.12/24/47 (11/13 practical where applicable) | bounded in-flight and peak |
| NET-TRYR21 | PC.direct mistaken for direct ICE route or buffer visibility | High | 7.10/46 (11/13 practical where applicable) | actual selected pair and unknown |
| NET-TRYR22 | SDK-owned PC mutated by Core to force close/restart | Critical | 7.11/44 (11/13 practical where applicable) | public lifecycle only |
| NET-TRYR23 | Global relay controls disrupt unrelated owner | Critical | 7.9/11 (11/13 practical where applicable) | shared refs and lifecycle |
| NET-TRYR24 | SDK scale/makeState introduces alternate authority or routes | Critical | 7.19/30/48 (11/13 practical where applicable) | no overlay/shared-state API |
| NET-TRYR25 | Leave completion misrepresented as remote ACK or full cleanup | Critical | 7.11/44 (11/13 practical where applicable) | actual resource ledger and late cleanup |
| NET-TRYR26 | Raw error leaks invitation, SDP or native address | Critical | 7.45/46 (11/13 practical where applicable) | sanitized error mapping |
| NET-TRYR27 | Public relay terms/outage block feasible connection | Critical | 7.9/47/51 (11/13 practical where applicable) | actual terms and independent routes |
| NET-TRYR28 | Reserve requires unapproved backend/account/cost | Critical | 7.47/52 (11/13 practical where applicable) | requirements and cost review |
| NET-TRYR29 | Source review claimed as complete crypto/security/runtime proof | High | 7.45/51/52 (11/13 practical where applicable) | document exact scope and actual tests |

All risks open. Prior NET-TRR/NET-RTCR, NET-TRUSTR, TS-NTR and earlier risks remain tracked; source clarification does not close runtime gate. 7.51/52 evidence trace.

## 12. Handoff

23 decisions, 29 risk records (24 Critical, 5 High). Conditional primary Trystero 0.27.0, Nostr, explicit ephemeral identity and creator root moderation, maxUsers:2, 4MiB candidate receive reservation, strong nonempty password, binary unicast by peerId, one action, no scale/shared SDK state/RPC game semantics. Public native PC observation confirmed, no mutation. Open native duplicate peer/candidate bounds, logical ordering/HOL, actual memory, relay terms, security and browser evidence. Next 7.9 — Signaling & Peer Discovery: exact pinned Nostr strategy, relay choices/terms/privacy/redundancy and failure. No source, dependency, infrastructure, deployment or Blind writes.
