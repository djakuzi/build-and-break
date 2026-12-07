# Rivet Paradox — Signaling & Peer Discovery

## 7.9 — Signaling & Peer Discovery

**Date:** 2026-12-07.  
**Status:** signaling architecture selected; provider eligibility and actual routes unresolved.  
**Baseline:** djakuzi/build-and-break main bb38f12ed2792a3f3c9b82cae94d714572a1507f.  
**Plan:** [Networking plan](00-networking-plan.md); [Trust](04-trust-model-and-network-topology.md); [Transport](06-transport-abstraction.md); [WebRTC](07-webrtc-architecture.md); [Trystero](08-trystero-integration.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Re-read [5.17 Networking](../05-tech-stack/17-networking-technologies.md), 7.4/7.8, plan and pinned [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md). Blind target only, no implemented network; reuse neutral transport ownership, not native/server modes.

Pinned upstream 0.27.0 commit 8d3f57ef42c3d622840eec479784c99deeeb2d05:
- [Nostr index](https://github.com/dmotz/trystero/blob/0.27.0/packages/nostr/src/index.ts): 94–102 constants, 126–198 health, 463–645 subscription and event dispatch, 646–692 public exports and exact defaults.
- [Nostr protocol](https://github.com/dmotz/trystero/blob/0.27.0/packages/nostr/src/protocol.ts): complete 82-line file, ephemeral event kind, x tag, timestamp, Schnorr signing and subscribeSince.
- [relay-manager](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/relay-manager.ts): 11–14 socket retry, 61–73 selection, global connectivity and ref-count leases.
- [topic-strategy](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/topic-strategy.ts): self then root subscription, 117–125 clear presence payload.
- [strategy](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/strategy.ts): warmup, topic hashing, encrypted signal AAD, stopRelays and all-boot-failure reporting.
- [signal-handler](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/signal-handler.ts): signal limits, current offerId/candidate and decrypt error handling. Focused source excerpts, not exhaustive security audit.

Public sources inspected 2026-12-07: [Trystero signaling docs](https://trystero.dev/docs/signaling-strategies/), [NIP-01](https://github.com/nostr-protocol/nips/blob/master/01.md), [NIP-11](https://github.com/nostr-protocol/nips/blob/master/11.md). Docs recommend public relays for lightweight uses rather than guaranteed SLA. Provider page checks §5; no actual NIP-11 header request, WebSocket connect, event publication, live load testing or legal determination. No confirmed relay-specific permission for RP gameplay signaling, no approved endpoint. HTTP page availability is not WSS availability or authorization. This is a material implementation gate, not a reason to halt design sequence.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-SIG01 | Signaling strategy | Keep Nostr rendezvous conditional |
| NET-SIG02 | Namespace | Stable environment-specific appId |
| NET-SIG03 | Effective room | Use exact creator-root effective room ID |
| NET-SIG04 | Topic construction | Hashed root and peer inbox topics |
| NET-SIG05 | Nostr wire | Signed ephemeral event publication |
| NET-SIG06 | Presence metadata | Plain technical peer announcement, encrypted negotiation |
| NET-SIG07 | Discovery lifecycle | Subscribe before announcing, wake incumbents |
| NET-SIG08 | Negotiation | Encrypted SDP and ICE under current technical context |
| NET-SIG09 | Relay selection | Fixed shared versioned allowlist, five target endpoints |
| NET-SIG10 | Provider gate | No unverified service authorization |
| NET-SIG11 | Redundancy and common reachability | Five configured endpoints not five guarantees |
| NET-SIG12 | Announcements and resource budget | Use SDK cadence, no application duplicate heartbeat |
| NET-SIG13 | Rate limits | Honor SDK backoff and incompatible relay retirement |
| NET-SIG14 | Socket ownership | Shared SDK relay resources under group lease |
| NET-SIG15 | Discovery health | Separate observations from readiness |
| NET-SIG16 | Failure recovery | Existing RTC path independent of discovery where viable |
| NET-SIG17 | Discovery retry | Bounded owner retry, no relay-policy evasion |
| NET-SIG18 | Admission isolation | Do not use discovery as roster |
| NET-SIG19 | Privacy | Minimize metadata and provide accurate disclosure |
| NET-SIG20 | Compatibility profile | One approved discovery profile across both peers |
| NET-SIG21 | Alternatives | Compare no-account public alternatives, no automatic switch |
| NET-SIG22 | Verification and handoff | Record exact source and incomplete provider approval |

## 3. Decisions

### 7.9.1. Signaling strategy (NET-SIG01)

**Принято:** Use pinned trystero 0.27.0 root Nostr strategy, technical discovery and SDP/ICE only. No Nostr accounts, cryptocurrency, payments, social publishing, gameplay relay or dedicated Game server. Public service dependency is explicit; MIT library license does not grant relay usage rights. Reserve MQTT/torrent/PeerJS and raw signaling require separate terms and compatibility review. No installation or external activation.

Основания: TS-NT05/06; NET-TRY19/22; NET-TRUST05; Nostr strategy.

Verification gate: 7.47/52: cost, terms, route and adapter suitability..

### 7.9.2. Namespace (NET-SIG02)

**Принято:** Use controlled app namespace derived from project/environment/protocol compatibility family, fixed for peers expected to discover each other. Example conceptual rivet-paradox:prod:discovery-v1 (not final value). Development/staging isolated; no secret, user ID, room password, per-client random value or per-join mutation in appId. SDK default relay selection depends on appId; same appId does not prove app compatibility. Match still validates actual protocol and config. Final string and compatibility policy 7.16/49.

Основания: relay-manager.ts 61–73; strategy.ts196; NET-TRY01; NET-TRUST09.

Verification gate: 7.14/16: mismatched env/build and invitation context..

### 7.9.3. Effective room (NET-SIG03)

**Принято:** Creator technical room initializes roles selfAsAdmin then reads effective roomId; invitee joins exact effective room, roles without self admin. Use unpredictable room identifier and separate nonempty strong invitation secret. No public room directory, name search or matchmaking. Do not equate root moderation with Game Host; expected identity checked by Match. No invitation-supplied arbitrary URLs, appId or service profile. Invite shape and entropy 7.14.

Основания: NET-TRY04/05/08; NET-TRUST11/13; strategy.ts374–385.

Verification gate: 7.14/15: wrong room, expected creator and stale invite..

### 7.9.4. Topic construction (NET-SIG04)

**Принято:** SDK derives root topic hash from library/app/effective room path; peer inbox hash extends room path with peer ID. Subscribe to own inbox and shared root; relay routes tagged topic. Do not recreate custom topic hashing or expose internal topics as public session identifiers. Hashing is not access control; known/guessable inputs yield known topics. No Game data in topics or announcements.

Основания: strategy.ts196,374–381; topic-strategy.ts86–101; NET-TRUST05.

Verification gate: 7.14/45: entropy and metadata audit..

### 7.9.5. Nostr wire (NET-SIG05)

**Принято:** Pinned protocol.ts creates kind 20000–29999 from topic hash, x tag carries topic, created_at in seconds, content and generated Schnorr public key/signature. NIP-01 ephemeral kind convention does not guarantee deletion or operator logging behavior. Signer is SDK room-scoped technical signer, not RP player identity, no user Nostr wallet/account. Source receives EVENT by known subscription and x tag, no full signature verification visible in that dispatch; do not assume relay event authenticity or rely on outer signature for admission. Encrypted negotiation and SDK signed endpoint handshake separate. No modifying Nostr wire.

Основания: protocol.ts 1–82; index.ts463–645; NIP-01; NET-TRY07/08.

Verification gate: 7.45/51: replay, forged announcements and bounded input..

### 7.9.6. Presence metadata (NET-SIG06)

**Принято:** Correct overly broad claim that relay sees only encrypted SDP/ICE and hashed topic: topic-strategy.ts117–125 publishes {peerId} presence in JSON, protocol.ts wraps content in signed event. Signal envelope includes technical peer/offer IDs and AES-GCM protected SDP/candidate content; app name/raw room path not sent in clear topic but metadata correlation possible. Relay sees IP, timing, event pubkey, topic and visible envelope; no gameplay, invite secret or display name. No anonymity or zero retention guarantee.

Основания: topic-strategy.ts117–125; strategy.ts375–410; signal-handler.ts821,1106; NET-TRUST18.

Verification gate: 7.14/45/46: actual payload and redacted logs..

### 7.9.7. Discovery lifecycle (NET-SIG07)

**Принято:** SDK registers own inbox then root topic, batches subscriptions and writes REQ before initial announce; newcomer advertises presence, peers initiate guarded signaling. Do not require EOSE before fast path; EOSE means stored-event stream ended, not connection/seat readiness. Use existing SDK logic, no extra polling or publish duplicate presence by Match. Discovery observation is not SDK handshake, application admission or peer authority.

Основания: topic-strategy.ts52–115; index.ts463–645; NET-TRY03; NET-TRUST08.

Verification gate: 7.11/15: slow subscription, no EOSE, concurrent join..

### 7.9.8. Negotiation (NET-SIG08)

**Принято:** Keep password-protected SDK signal path from 7.8: AES-GCM derived key and AAD binds type/peerId/offerId. SDK parses signal envelope and handles offer/candidate contexts; no raw SDP logging or manual Nostr signal sender. Source caps signal message 128Ki characters, SDP 64Ki characters, candidate4096 chars, offerId64 chars; these are character limits not byte quotas or total allocation bounds. Signaling incoming untrusted, enforce owner generation, actual expected peer and post-handshake app admission. Trickle ICE settings 7.10; no guarantee arrival order or delivery.

Основания: signal-handler.ts32–39,46,63,122; strategy.ts375–410; NET-RTC07–11.

Verification gate: 7.10/11/45/46: malformed, old signal, wrong password and glare..

### 7.9.9. Relay selection (NET-SIG09)

**Принято:** Reject blind production use of default pool, arbitrary user relays and independent dynamic discovery lists. Choose explicitly reviewed common WSS allowlist distributed with static config, target five concurrently configured relays if permitted and feasible. SDK default selection is appId-seeded shuffle then slice(default redundancy5); explicit relayConfig.urls overrides entire selection, redundancy ignored for explicit list. Deduplicate and validate URLs, no unbounded sockets. Candidate pool 30 recorded in §5; no provider approved now. Development uses only endpoints with verified permission; until list approved remote transport unavailable, Solo unaffected. Profile ID/version compatible on both peers, not secret. Change via coordinated app/config release, not invite URLs.

Основания: relay-manager.ts61–73; index.ts94,660–692; NET-TR22; TS-NT05.

Verification gate: 7.14/16/47/52: shared list, provider review and fallback..

### 7.9.10. Provider gate (NET-SIG10)

**Принято:** Before enabling endpoint document operator/contact, relay-specific terms/acceptable-use including non-social ephemeral automated signaling, free access and no account/payment, NIP-11 limitations, WSS browser access, supported kinds, event/content/subscription/rate limits, data retention and privacy, review date and source. Absence of terms is unknown, not permission; seek operator confirmation if needed. No active WS probe, event publishing, credentials or provider account in design stage. HTTP metadata observation only for six selected candidates; all 30 remain unapproved. No guarantee of service availability or legal conclusion.

Основания: NIP-11; upstream docs; §5 research; NET-REQ04/24.

Verification gate: 7.47/51/52; 8/11: documented permission and allowed tests..

### 7.9.11. Redundancy and common reachability (NET-SIG11)

**Принято:** Host and guest must reach at least one common functional relay for ordinary rendezvous; each seeing different healthy subsets can still fail. Even shared reachable relay may reject events or subscriptions. Redundancy improves chances, not independence, SLA or guaranteed recovery. No automatic expansion to all 30 or circumventing rate limits. Candidate target five subject to verified operators and privacy/cost; fewer allowed only through explicit profile review and measured feasibility. 7.47 chooses final pool size; no invented availability percentages.

Основания: NET-TRY19; NET-TRUST05/08; getRelays source.

Verification gate: 7.47/51: common/disjoint subset and correlated outages..

### 7.9.12. Announcements and resource budget (NET-SIG12)

**Принято:** SDK warmup intervals 233/533/1333 ms, Nostr steady 60000 ms and reannounce on disconnect; subscription batches max250 topics, retry5333ms. These are source constants, not exact event count/guaranteed timing; backoff and room state change actual schedule. One logical active room, no idle background public lobby polling, no duplicate Match presence announcements. Count signed events, signaling bytes and open sockets separately from gameplay budgets. Limit retry duration and total owner lifetime later.

Основания: strategy.ts54–55; topic-strategy.ts42–43; index.ts94–102; NET-TR21.

Verification gate: 7.11/46/47: setup latency, publish counts and cleanup..

### 7.9.13. Rate limits (NET-SIG13)

**Принято:** Pinned Nostr strategy handles rate-limited OK/CLOSED with cooldown starting60s doubling up to15min, blocked/restricted/auth-required/pow rejection retires socket; underlying reconnect default3333ms doubling to60s. Do not reset by repeated join, rotate identity, create more sockets, change appId or send proof-of-work to bypass policy. No automated relay substitution without approved common profile. SDK warning messages may contain URL/raw reason; disable warnOnRelayFailure candidate and expose sanitized available evidence. Full exact retry budget/deadline 7.11. Unknown per-relay state must remain unknown.

Основания: index.ts94–198,463–645; relay-manager.ts11–14,239–291; NET-TR15/22.

Verification gate: 7.11/46/47: rate-limit, terminal reject, no busy loop..

### 7.9.14. Socket ownership (NET-SIG14)

**Принято:** SDK relay manager reference-counts connections and batches topic subscriptions across rooms; room signer refs released on unsubscribe. Do not close raw getRelaySockets() handles or use setRelayConnectivity as per-room disconnect; global connectivity mode affects other owners. Core owns group lease, Match owns session lease; stop room timers/offer pool/subscription and release through room.leave, late acquired handles cleaned up. No active socket from import or Solo. Actual shared refs and final release tests required.

Основания: index.ts463–645; relay-manager.ts421–509; strategy.ts574–594; NET-TRY20.

Verification gate: 7.11/44/48: repeated start, partial init and shared socket close..

### 7.9.15. Discovery health (NET-SIG15)

**Принято:** Model profile configured/blocked, discovery pending/usable evidence/degraded/unavailable/unknown independently from group ready, endpoint open and session admitted. SDK relay-failed source emits on all boot failures under conditions; absence of event not proof healthy, socket open not read/write permission. Optional getRelaySockets read-only readyState only within adapter, no inferred per-room acceptance, avoid claiming detailed relay health if SDK doesn't expose. Core returns neutral status, Match decides join deadline and UI status. No direct SDK socket in Match.

Основания: strategy.ts599–624; index.ts646; NET-TR16/21; NET-TRUST08.

Verification gate: 7.11/46: boot partial/all failure and truthful diagnostics..

### 7.9.16. Failure recovery (NET-SIG16)

**Принято:** Partial relay loss may permit discovery via common approved relay; total relay loss blocks fresh negotiation/rejoin if no usable signaling path. Already-open direct or relayed RTC transport may continue, subject to SDK/browser and route health; do not close healthy Game solely due to signaling outage. Native disconnect distinct; if new negotiation needed and unavailable, bounded recovery fails explicitly. No auto host migration, no fake defeat/result or silent Solo conversion. 7.41–44 decide session behavior.

Основания: NET-AUTH20; NET-TRUST22; NET-RTC20; NET-TRY20.

Verification gate: 7.11/41/42/43: disconnect signaling only vs RTC only..

### 7.9.17. Discovery retry (NET-SIG17)

**Принято:** Let SDK handle internal retry/backoff; Match supplies cancellable discovery deadline candidate p95 setup15s on feasible paths from earlier budgets, not fixed timeout or guarantee. Exact deadline/retry policy 7.11. On timeout report inability to establish connection, not guaranteed NAT/relay cause. Cancel operation, release group and late handles. Explicit user retry subject to cooldown and same approved profile; don't reset relay cooldown by rapid room rejoin. No indefinite background retries when user leaves.

Основания: NET-TR10/14/19; NET-REQ22/23; NET-TRY20.

Verification gate: 7.11/44/47: cancellation, backoff persistence and no stale session..

### 7.9.18. Admission isolation (NET-SIG18)

**Принято:** Presence may be forged/replayed or duplicated across relays. SDK onPeerJoin means technical identity handshake activated, not RP admission. maxUsers2 distinct-user defense-in-depth and roles user-wide moderation; only one eligible endpoint bound per seat. No Game state before application admission, no auto creation of participants on announcements. Pre-admission resource bounds remain hard adapter gate including same-user duplicates and malformed signals.

Основания: NET-TRY09/10/12; NET-TRUST12/13; NET-REQ08.

Verification gate: 7.13/15/46/47: extra peers, stale credentials and resource cap..

### 7.9.19. Privacy (NET-SIG19)

**Принято:** WSS protects client-relay link against ordinary on-path observation, not relay operator. Strong secret protects negotiation payload as audited, not topic/event metadata or traffic analysis. NIP ephemeral is storage convention, not privacy promise; relay may log IP/timestamps and correlate room peer IDs. No public player profile, no Nostr social identity, no telemetry/secret/logging. Raw room IDs, SDP/candidates, password and technical identifiers excluded from default diagnostics. Guest/Host trust limits unchanged.

Основания: NIP-01/11; NET-TRUST17/18; NET-TRY07/08; §4 data inventory.

Verification gate: 7.14/45/46/48: UI disclosure and payload/log inspection..

### 7.9.20. Compatibility profile (NET-SIG20)

**Принято:** Use immutable shared Config profile containing strategy identifier/version, stable namespace, allowlisted relay URLs, candidate max count, warnings policy and policy revision; public invitation can reference known profile only, never URLs. Unknown profile/version -> explicit incompatible or unavailable, not independent strategy fallback. No external runtime config fetch required; release/version policy later. Core receives neutral validated config, not imports Config or Game. No Nostr-specific application wire field until 7.49.

Основания: NET-PR08/20; NET-TR22; NET-TRY01/04.

Verification gate: 7.14/16/49/50: mismatch, config injection and dependency graph..

### 7.9.21. Alternatives (NET-SIG21)

**Принято:** Nostr primary conditional; MQTT over public WSS brokers and WebTorrent public trackers reserves from TS-NT06, separately verify terms/limits/auth/browser availability. PeerJS Cloud conditional signaling alternative, provider terms/limits needed. Firebase/Supabase require project setup, self-hosted ws-relay requires infrastructure: out of mandatory MVP baseline. Raw WebRTC needs approved signaling, not free automatically. Manual SDP exchange not selected UX. Any strategy change must preserve private invite, two-player roster and no mandatory backend/paid accounts; explicit supersession if no permitted route.

Основания: TS-NT06/20; NET-TRY22; public Trystero signaling docs.

Verification gate: 7.47/52: cost and supported terms; no silent fallback..

### 7.9.22. Verification and handoff (NET-SIG22)

**Принято:** Source audit confirms pool, selection, topics, metadata, backoff and resource ownership; not live service qualification. All candidate relays blocked from production activation until provider gate; no need to delay design stages. Test common profile, discovery races, mixed relay subsets, rate limits, wrong password, no gameplay on signaling, actual allowed physical route and teardown. No live probes or services. 7.10 ICE/STUN/TURN next; 7.47 final feasibility and 7.51 scenarios. Preserve Game/Engine independence and Solo.

Основания: NET-REQ24; NET-PR24; NET-TRY23.

Verification gate: 7.47/51/52; 8/11/13: actual evidence, no premature claim..

## 4. Signaling flow and data inventory

```mermaid
flowchart LR
 H[Host Core adapter] <-->|Nostr events / subscriptions| R[Approved shared relay pool]
 G[Guest Core adapter] <-->|Nostr events / subscriptions| R
 H <-->|WebRTC data path after negotiation| G
 H --> HM[Host Match admission and authority]
 G --> GM[Guest Match admission and scoped view]
```

Arrows runtime data flow, not imports. Relay is not a trusted roster, Game authority or data plane. STUN/TURN separately 7.10. Room ready, subscribed, peer discovered, native channel open, SDK identity activated, RP admitted and match active are distinct.

```mermaid
sequenceDiagram
 participant H as Creator adapter
 participant R as Common relay
 participant G as Joining adapter
 H->>H: joinRoom, resolve effective roomId
 H->>R: subscribe self inbox and root
 H->>R: publish presence with peerId
 Note over H,G: private invite: effective room and secret
 G->>R: subscribe self inbox and root
 G->>R: announce presence
 R-->>H: presence event
 H<<->>R: encrypted SDP/ICE signaling
 G<<->>R: encrypted SDP/ICE signaling
 H<<->>G: RTC data channel + SDK verified identity
 Note over H,G: application admission, compatibility and seat binding later
```

Illustrative; actual initiator/offer collision depends on SDK, no logical Host authority inferred. Root subscription flush before announce, EOSE not barrier for fast path. Newcomer announcement wakes existing peer; no extra Match heartbeat. Source presence JSON is not encrypted by SDP cipher. Inbound Nostr EVENT path matches known subscription and x tag, dispatches content; no full Nostr signature verification in inspected dispatch. Do not trust relay events; final binding is SDK identity/DTLS transcript and RP admission, still untrusted players.

| Data | Relay visibility / handling |
| --- | --- |
| appId / effective roomId | hashed root topic derivation; not raw topic strings, guessing/correlation possible |
| peer inbox | hashed topic; routable/correlatable |
| presence | technical peerId in JSON content |
| signal envelope | technical peer/offer IDs and encrypted SDP/candidate content |
| Nostr pubkey, kind, x tag, created_at, event ID/signature | visible event metadata |
| client network address / timing / size | service/network metadata |
| invite password | not sent as plaintext signaling field; secret remains local and privately shared |
| Game commands, scoped state, results, full checkpoint | never carried by signaling plane |
| player display name, account, wallet | not necessary for signaling |

NIP-01 ephemeral kinds 20000–29999; relay storage convention not enforceable deletion or no logs. SDK generated room signer separate from ECDSA technical identity and Game ParticipantId. No claim all metadata encrypted. Correction/refinement to NET-TRUST05/18 and NET-TRY08/19: encrypted negotiation, not encrypted presence, no full inbound Nostr signature guarantee. Existing authority and Game independence unchanged.

## 5. Exact pinned relay inventory and terms review

All listed URLs are source inventory, not recommendations, allowed endpoints or live status. Exact list extracted from index.ts660–692. Targeted HTTP/document searches for six endpoints plus general NIP-11 and operator/client terms searches; 24 others source inventory only. All 30 eligibility UNVERIFIED. No claims of free unrestricted use, active status, pricing, storage policy, supported ephemeral signaling or production permission.

| # | Pinned default WSS URL | Research observation | RP eligibility |
| --- | --- | --- | --- |
| 1 | wss://bucket.coracle.social | Exact HTTP page inaccessible in research tool; related Coracle product pages do not establish relay policy. | UNVERIFIED |
| 2 | wss://fanfares.nostr1.com | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 3 | wss://no.str.cr | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 4 | wss://nostr-01.yakihonne.com | HTTP information: YakiHonne strfry relay-0, long-form creator purpose; no game signaling permission shown. | UNVERIFIED |
| 5 | wss://nostr-pub.wellorder.net | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 6 | wss://nostr.azzamo.net | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 7 | wss://nostr.chaima.info | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 8 | wss://nostr.data.haus | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 9 | wss://nostr.hifish.org | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 10 | wss://nostr.liberty.fans | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 11 | wss://nostr.overmind.lol | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 12 | wss://nostr.sathoarder.com | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 13 | wss://nostrelay.circum.space | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 14 | wss://relay.angor.io | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 15 | wss://relay.ditto.pub | Exact HTTP page inaccessible in research tool; related Ditto client documentation does not establish relay policy. | UNVERIFIED |
| 16 | wss://relay.dwadziesciajeden.pl | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 17 | wss://relay.fundstr.me | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 18 | wss://relay.guggero.org | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 19 | wss://relay.masize.com | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 20 | wss://relay.minibolt.info | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 21 | wss://relay.mostro.network | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 22 | wss://relay.nostr.com | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 23 | wss://relay.nostr.net | HTTP information: public relay, strfry, contact and NIP-11 listed; no explicit permission or limits shown. | UNVERIFIED |
| 24 | wss://relay.nostrhub.fr | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 25 | wss://relay.notoshi.win | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 26 | wss://relay.primal.net | HTTP information: Primal Public Relay, strfry, NIP-11 listed; no relay-specific game signaling permission or quantitative limits shown. | UNVERIFIED |
| 27 | wss://relay.snort.social | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 28 | wss://relay.wavlake.com | HTTP information: Wavlake Relay, music-oriented description, contact; no explicit game signaling permission or limits shown. | UNVERIFIED |
| 29 | wss://soloco.nl | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |
| 30 | wss://yabu.me | Source list only; endpoint-specific terms and limits not verified. | UNVERIFIED |

Provider sources: [Primal relay](https://relay.primal.net/), [nostr.net relay](https://relay.nostr.net/), [Wavlake relay](https://relay.wavlake.com/), [YakiHonne relay](https://nostr-01.yakihonne.com/), [Coracle apps](https://stuff.coracle.social/), [Ditto help](https://ditto.pub/help). Exact HTTP requests for bucket.coracle.social and relay.ditto.pub unavailable via research tool; not evidence of endpoint downtime. HTTP info for four other endpoints did not show permission for this use or actual quantitative limits. Client terms pages or project mission not automatically relay acceptable-use terms. General NIP-11 includes optional terms_of_service and limitations; absence is unknown. Need operator-specific review and permission if unclear. Not legal advice or service endorsement.

Eligibility gate record required per endpoint (design schema, no empty repository placeholder):
- URL, operator, contact, dated evidence link, actual applicable terms/acceptable-use, explicit compatibility with non-social automated ephemeral signaling, free/no account/payment condition.
- NIP-11 limitations where published: message/content size, subscriptions/filters, auth/payment/PoW/restricted writes, retention/privacy; documented unknowns.
- Allowed browser WSS testing, actual kind and subscription acceptance, failure/rate-limit behavior and measured resource footprint; record authorization and test scope before connecting.
- Status approved / rejected / unknown; unknown cannot enter production allowlist. Re-review on provider change/release. No attempt to bypass restrictions.

Four HTTP-info endpoints may be investigated first because there is an accessible operator/contact description, not because they are confirmed suitable. No final provider chosen. Target five reviewed endpoints, preferably avoid correlated operator dependencies if verified; do not assert independence from different domain names. If insufficient authorized endpoints, review smaller profile or alternative strategy explicitly under 7.47, do not silently use all defaults.

## 6. Profile configuration and discovery health

Pinned SDK behavior:
```text
relayConfig.urls present -> use exact list
otherwise -> seeded shuffle(defaultRelayUrls, appId), slice redundancy or 5
```
Explicit URLs do not get sliced by redundancy. Both peers need compatible shared profile. No arbitrary URL from invitation, no independent fallback based on local relay failure. Core receives validated options; Match binds profile compatibility externally; Game unaware.

Conceptual Config contract (not compilable final API):
```ts
interface iDiscoveryProfile {
  readonly profileId: string;
  readonly revision: number;
  readonly strategy: 'trystero-nostr';
  readonly sdkVersion: '0.27.0';
  readonly appId: string;
  readonly relayUrls: readonly string[];
}
```
Config profile compiled into static app, approved deduplicated WSS URLs only, target at most five baseline, nonempty when multiplayer enabled. No actual list or profile value invented. Unknown/unapproved profile -> technical multiplayer unavailable, not silent default pool. No separate live config service. Pass relayConfig: {urls: approvedUrls, warnOnRelayFailure:false} candidate to SDK, no reliance on redundancy with explicit list. Suppressing SDK warnings does not guarantee all native/library log paths sanitized; audit later. Final fields 7.16/49/50, no code now.

| Observation | Meaning | Not evidence of |
| --- | --- | --- |
| profile validated | approved controlled options | actual network availability |
| relay WebSocket open | technical socket open | write/subscribe permission |
| EOSE | relay reports end of stored-event batch | peer admitted |
| OK true | event accepted by relay | target peer processed signal |
| SDK room.ready | initialization complete | all relays usable |
| SDK peerJoin | technical identity activated | RP admission |
| RTC endpoint open | data path available | correct game/role |
| all boot failure report | observed relay-failed condition | exact root cause of all future failures |
| missing metrics | unknown | zero or healthy |

```mermaid
stateDiagram-v2
 [*] --> ProfileCheck
 ProfileCheck --> Unavailable: unapproved or incompatible profile
 ProfileCheck --> Discovering: approved configuration
 Discovering --> TechnicalPeer: observed SDK endpoint
 Discovering --> Unavailable: deadline or terminal evidence
 Discovering --> Closing: cancel
 TechnicalPeer --> Discovering: peer lost and eligible retry
 TechnicalPeer --> Closing: owner ends group
 Unavailable --> Closing: release owner
 Closing --> Released
```

Conceptual discovery operation, not match/session state machine. Already-open RTC can survive signaling failure; don't derive run end from discovery status. 7.11 defines exact state mapping, deadlines and cancellation. Existing SDK global setRelayConnectivity not per-room control, getRelaySockets read-only optional inspection inside adapter only. No raw socket or SDK access in Match.

## 7. Redundancy and traffic planning

| SDK source constant | Value | Caveat |
| --- | ---: | --- |
| Default relay pool | 30 | inventory, not approved list |
| Default redundancy | 5 | only default list slice |
| Warmup schedule | 233,533,1333ms | core intervals, actual event timing depends on state |
| Nostr steady announce | 60000ms | no guaranteed fixed count |
| Max topics per subscription | 250 | internal batching, not RP seat cap |
| Subscription retry initial | 5333ms | SDK internal |
| Relay health backoff | 60s to 15min | rate-limit cooldown/probation |
| Socket reconnect retry | 3333ms to 60000ms | separate mechanism |
| Subscribe clock skew | 60s | source filter since, not Game time |
| Signal message max | 131072 chars | character length, not total memory |
| SDP max | 65536 chars | encrypted signal field limit |
| Candidate max | 4096 chars | technical input cap |
| OfferId max | 64 chars | technical field |

Illustrative steady-state count: 2 peers * 5 relays * 1 announce/min = 10 announcements/min (600/hour) if each periodically publishes once to each relay without suppression, failures or retries. With hypothetical serialized event 500 bytes, 300000 bytes/hour aggregate outbound publication payload before subscription, offer/answer/candidate, relay delivery, WSS/TLS overhead and reconnect. Not measurement, provider quota, exact SDK traffic or approved load. 7.47 measures actual startup/steady/failure event count, bytes and socket count. Redundancy tradeoff: more configured relays increases exposure and potential load; avoid uncontrolled expansion.

| Host reachable subset | Guest reachable subset | Discovery result |
| --- | --- | --- |
| A,B | B,C | B common candidate; success still conditional |
| A,B | C,D | no common functional relay in this example |
| none | A,B | fresh discovery unavailable on Host |
| none after RTC open | none after RTC open | existing RTC may continue; re-negotiation may fail |

No probability calculation assuming independence; actual provider correlation, filtering and network policies unknown. Do not conflate WebRTC payload budgets with signaling bytes.

## 8. Failure, privacy and reserve strategy

| Condition | Required behavior |
| --- | --- |
| Relay rate-limited | respect SDK cooldown and operator policy; no rejoin loop to bypass |
| auth-required/restricted/blocked/pow | SDK retirement; profile review; no bypass/payment/account by default |
| Partial outage | use surviving common approved path where possible |
| All boot failure or join deadline | explicit discovery unavailable/timeout, cancel and release |
| Healthy RTC, signaling outage | preserve healthy data path where actual SDK permits |
| Lost RTC, unavailable signaling | bounded recovery may fail; no fabricated result/migration |
| Stale announcement/offer | current technical context and later RP admission; no state publication |
| User leaves | stop discovery, release subscriptions/relay leases/offer pool, no hidden background retry |

Alternative comparison:
| Strategy | Additional prerequisite | Selection |
| --- | --- | --- |
| Trystero Nostr | approved public relay profile and actual route | conditional primary |
| Trystero MQTT | approved public WSS brokers/limits | reserve, not installed |
| Trystero torrent | approved public trackers and compatibility | reserve, not installed |
| PeerJS Cloud | specific API/provider policy and limits | reserve, not installed |
| Raw WebRTC | independently permitted signaling + identity/negotiation | reserve, not implemented |
| Supabase/Firebase | external project/account/config | out of mandatory baseline |
| self-hosted ws-relay | operated infrastructure | out of mandatory baseline |
| manual SDP exchange | cumbersome user workflow | rejected baseline |

No provider switching independently per peer, no mandatory paid services. Trystero public docs acknowledge production SLA needs operated/managed service; RP has no mandatory such infrastructure. If no approved feasible option, explicit blocker in 7.47/52 and stage8 roadmap, not a pretend successful connection. No account, payment, provisioning or deploy.

## 9. Ownership and verification

| Owner | Responsibility |
| --- | --- |
| Config / Bootstrap | approved profile, controlled factory injection |
| Core web adapter | technical group lease, SDK subscription/discovery, neutral observations, cleanup |
| Match Session | invite, expected profile/authority, application admission, user-facing status policy |
| Game | domain facts/rules only, no signaling types |
| App | status, private invitation UX and disclosure, no raw relay URLs or SDK |

Candidate placement reuses core/platform/tool/transport/adapters/web/; no new root area, no Core->Config or Game, no Match->SDK. No source scaffolding; final 7.50. Solo direct after app assets ready, no signaling/identity creation. Existing Blind target neutral architecture adapted, no Blind writes.

| Scenario | Later oracle |
| --- | --- |
| Profile mismatch / unapproved endpoint | explicit rejection, no arbitrary connections |
| Same profile across two devices | actual shared functional relay and SDK identity |
| Disjoint subsets | bounded failure, no fake discovery readiness |
| Rate-limited / blocked relay | backoff/retirement, no evasion |
| Stale / forged presence | no RP admission or unauthorized state |
| Wrong password / invalid SDP | safe failure, no secret log |
| Slow EOSE / concurrent startup | no duplicate producer, bounded setup |
| Healthy RTC during relay outage | distinguish signaling and gameplay |
| Cancel during subscription/ready | no late publish, actual lease release |
| Multiple same-user candidates | bounded resource evidence and one seat |
| Payload/metadata audit | no Game traffic or plaintext secret; presence exposure documented |
| Solo | no relay socket, no SDK room/identity acquire |
| Physical route and approved providers | actual versions, permitted test scope, measured event counts/limits |

No actual tests or provider qualification run. 7.51 develops conformance and real network test matrix. 7.47 validates service feasibility and costs.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-SIGR01 | Default pool assumed authorized for RP production | Critical | 7.47/52 (11/13 practical where applicable) | operator terms and explicit approval ledger |
| NET-SIGR02 | AppId/profile differs across peers | Critical | 7.14/16 (11/13 practical where applicable) | common profile and clear mismatch |
| NET-SIGR03 | Custom urls assumed limited by redundancy | Critical | 7.47/50 (11/13 practical where applicable) | validated bounded explicit list |
| NET-SIGR04 | Invitation allows arbitrary relay URL or strategy | Critical | 7.14/45 (11/13 practical where applicable) | allowlist and known profile only |
| NET-SIGR05 | Root and inbox topic hash treated as authentication | Critical | 7.14/15/45 (11/13 practical where applicable) | strong secret and verified context |
| NET-SIGR06 | Presence peerId or visible metadata called encrypted | High | 7.45/48 (11/13 practical where applicable) | actual metadata disclosure |
| NET-SIGR07 | Nostr signature assumed verified on inbound dispatch | Critical | 7.45/51 (11/13 practical where applicable) | adversarial announce and endpoint binding |
| NET-SIGR08 | Ephemeral kind treated as deletion/anonymity guarantee | High | 7.45 (11/13 practical where applicable) | privacy and operator retention policy |
| NET-SIGR09 | Weak/empty secret exposes SDP/ICE | Critical | 7.14/45 (11/13 practical where applicable) | password and entropy tests |
| NET-SIGR10 | Signal character cap treated as complete byte/memory bound | Critical | 7.46/47 (11/13 practical where applicable) | native pending allocation and malformed inputs |
| NET-SIGR11 | Both sides connect relays but have disjoint usable subsets | Critical | 7.11/47/51 (11/13 practical where applicable) | common relay reachability cases |
| NET-SIGR12 | Relay count mistaken for SLA/independent failure probability | High | 7.47/52 (11/13 practical where applicable) | correlated outage evidence |
| NET-SIGR13 | Provider requires auth/payment/PoW or rejects ephemeral events | Critical | 7.47 (11/13 practical where applicable) | policy/terms and approved strategy |
| NET-SIGR14 | Rate limits bypassed by rapid rejoin/identity rotation | Critical | 7.11/46 (11/13 practical where applicable) | cooldown and no evasion |
| NET-SIGR15 | Duplicate app announcements increase provider load | Critical | 7.11/47 (11/13 practical where applicable) | actual event counts and no duplicate producer |
| NET-SIGR16 | EOSE or websocket open treated as application admission | Critical | 7.11/15 (11/13 practical where applicable) | distinct readiness states |
| NET-SIGR17 | No relay-failed event treated as healthy discovery | Critical | 7.11/46 (11/13 practical where applicable) | unknown and timeout observation |
| NET-SIGR18 | Global connectivity toggle or socket close disrupts other owner | Critical | 7.11/44 (11/13 practical where applicable) | group reference lifecycle |
| NET-SIGR19 | Relay outage unnecessarily ends healthy RTC match | Critical | 7.41/43 (11/13 practical where applicable) | separate signaling/data path failure |
| NET-SIGR20 | Relay failure/reconnect creates new authority | Critical | 7.42/43 (11/13 practical where applicable) | surviving host and current generation |
| NET-SIGR21 | Duplicate same-user candidate peers exceed bounds | Critical | 7.15/46/47 (11/13 practical where applicable) | native resource ledger |
| NET-SIGR22 | Late callback publishes after cancellation | Critical | 7.11/44 (11/13 practical where applicable) | owner invalidation and release |
| NET-SIGR23 | Invite/SDP/IP or raw provider errors exposed in logs | Critical | 7.45/46 (11/13 practical where applicable) | redaction and safe diagnostics |
| NET-SIGR24 | Solo initializes relay sockets or identity | Critical | 7.48/51 (11/13 practical where applicable) | no factory/network side effects |
| NET-SIGR25 | Uncoordinated fallback strands host and guest | Critical | 7.16/47 (11/13 practical where applicable) | shared strategy revision |
| NET-SIGR26 | HTTP relay page treated as WSS or actual permission test | High | 7.47/51/52 (11/13 practical where applicable) | separate live permitted tests and terms |
| NET-SIGR27 | No permitted public relay profile meets constraints | Critical | 7.47/52;8 (11/13 practical where applicable) | explicit blocker and requirement-preserving alternative |

All open. Prior NET-TRYR, NET-TRUSTR, NET-RTCR and TS-NTR risks remain, not deduplicated or closed by source audit.

## 11. Handoff

22 decisions, 27 risk records (23 Critical, 4 High). Conditional Nostr primary, fixed common approved profile target five, exact 30-address source inventory, no production provider approved. Metadata correction: clear peerId announcement and visible Nostr event fields, encrypted SDP/ICE; no verified inbound Nostr signature at inspected dispatch. No active probe, comprehensive provider terms or service approval, no runtime availability or privacy guarantee. Source audit not service certification. Next 7.10 — ICE, STUN & TURN: native candidate path, pinned STUN defaults, provider terms and optional relay gate. No source, dependency, infrastructure, deployment or Blind writes.
