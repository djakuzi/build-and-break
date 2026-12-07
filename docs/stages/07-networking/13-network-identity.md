# Rivet Paradox — Network Identity

## 7.13 — Network Identity

**Date:** 2026-12-07.  
**Status:** identity and binding design baseline, admission/recovery protocol and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main f506532ac4eadd62e1a7c1dfbf35c2f65b354279.  
**Plan:** [Networking plan](00-networking-plan.md); [Authority](03-network-authority.md); [Trust](04-trust-model-and-network-topology.md); [Transport](06-transport-abstraction.md); [Trystero](08-trystero-integration.md); [Lifecycle](11-connection-lifecycle.md); [Delivery](12-transport-delivery-and-backpressure.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Re-read RP 7.3/4/8/11, plan, [Game API](../06-architecture/10-game-core-and-public-api.md), [Contracts](../06-architecture/04-contracts-and-ownership.md), [Modes](../06-architecture/23-environment-modes-and-resources.md), [Participant State](../06-architecture/27-participant-state-and-external-projections.md), [Match](../06-architecture/33-match-and-session-architecture.md), [Session UX](../04-ui-ux/04-session-and-lobby.md). Game participant identity is domain identity, no source metadata; fixed roster and scope, Game runtime incarnation separate. Preserve existing tParticipantId without inventing exact representation. Blind [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) separates network identifiers from Game, rejoin retains participant and refreshes scoped state. Target document, not implemented recovery. RP adopts surviving-authority requirement and stricter explicit proof.

Pinned Trystero 0.27.0 source:
- [identity.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/identity.ts) 225–275 domain-separated key digest IDs, 785–850 ephemeral slots, 900–945 persistence resolution.
- [handshake.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/handshake.ts) 142–178 DTLS fingerprint and peer/user key ID checks and dual signature validation; 266–380 transcript.
- [types.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts) 137–165 UserIdentity config, 419–440 PeerInfo/UserInfo/SelfInfo, 547–548 getSelf/getPeers.
- [room.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/room.ts) 1131–1155 distinct-user counting, 1824–1855 observations.
- [authority.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/authority.ts) root admin binding and selfAsAdmin, previous user-wide ban audit 7.8.

Public sources checked 2026-12-07: [Trystero identity docs](https://trystero.dev/docs/identity/), [release 0.27.0](https://github.com/dmotz/trystero/releases/tag/0.27.0), [MDN getRandomValues](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), [Web Crypto](https://www.w3.org/TR/webcrypto-2/). Public docs may drift, pinned source governs. Explicit identity:none avoids default IndexedDB storage but source runtime slots can reuse keys in app/client/epoch. New tab/page may get new credential; no human uniqueness or reload recovery. No complete crypto audit, actual key lifetime, runtime conformance, network test or provider approval. No code or services activated.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-ID01 | Identity dimensions | Separate credentials, transport, membership, domain and authority |
| NET-ID02 | Technical identity evidence | Verified SDK credential, not person or hardware identity |
| NET-ID03 | Ephemeral user identity | Explicit identity none, no persistent account |
| NET-ID04 | Peer vs endpoint | SDK peer identity not connection incarnation |
| NET-ID05 | Session identity | App SessionId independent of technical room |
| NET-ID06 | Identifier representation | Opaque branded types and bounded canonical encoding |
| NET-ID07 | Seat model | Exactly two fixed membership seats in shared session |
| NET-ID08 | Participant mapping | Game owns semantic participant identity |
| NET-ID09 | Run identity | Fresh run context for every new authority simulation |
| NET-ID10 | Authority designation | AuthorityId bound to one run and creator owner |
| NET-ID11 | Binding table | Single canonical admission registry in Match Session |
| NET-ID12 | Local identity | Local host is explicit participant, not bypass |
| NET-ID13 | Generation model | Separate local lifecycle and wire freshness |
| NET-ID14 | Admission guard | Observed origin first, then context and domain |
| NET-ID15 | Multi-tab policy | One live binding per seat, no device fingerprinting |
| NET-ID16 | Reconnect eligibility | Surviving page credential and session-scoped resume proof |
| NET-ID17 | Atomic rebind | Revoke old capability before publishing new binding |
| NET-ID18 | Display identity | Bounded label, not credential |
| NET-ID19 | Privacy and data lifetime | Minimal temporary identity exposure |
| NET-ID20 | Public contracts | Typed opaque values and minimal evidence |
| NET-ID21 | Verification and handoff | Identity design complete, exact admission and recovery open |

## 3. Decisions

### 7.13.1. Identity dimensions (NET-ID01)

Alternatives: A. global player ID; B. reuse SDK peerId as Game ID; C. independent typed identities.

**Принято:** Choose C. Technical UserId and PeerId identify verified credentials, EndpointRef identifies local connection incarnation, SeatId denotes app membership, ParticipantId denotes domain participant, CharacterId denotes domain character. SessionId, RunId, AuthorityId, connection generation, local operation generation and publication epoch independent. Display label, creator privilege, SDK admin and object ownership are not authentication or authority. Preserve Game source independence.

Основания: NET-TRUST10/13; NET-AUTH01/04/06; ARCH-MODE13; 6.10.

### 7.13.2. Technical identity evidence (NET-ID02)

Alternatives: A. trust supplied IDs; B. account/fingerprint; C. actual adapter observation.

**Принято:** Choose C. Trystero verified identity handshake binds user/endpoint key proof and DTLS fingerprints. Core privately observes getSelf/getPeers and activated peer events, returns provider-tagged credential refs/evidence to Match, not native objects or key material. IDs in payload cannot establish sender. Source derives IDs from domain-separated P-256 public key digests, public docs specify 20-character peerId and 22-character userId; opaque technical values, not RP-generated IDs. No human, account, device or honest-host guarantee. No custom crypto or authentication server.

Основания: NET-TRY07/18; NET-TR04/16; identity.ts225–275; handshake.ts142–178; types.ts419–440.

### 7.13.3. Ephemeral user identity (NET-ID03)

Alternatives: A. default local IndexedDB; B. export/import identity; C. ephemeral mode.

**Принято:** Choose C, retain NET-TRY06. Source uses runtime slot appKey/clientId/epoch for ephemeral UserIdentity, may reuse in same page/client scope; no fresh key per room promise. Default local persistence would share identity across tabs/reloads; do not rely on it. New tab/new page can get different uid; same human can hold many credentials. No permanent RP user ID, fingerprint, storage of private keys, identity export, tracking or forced identity clearing to evade provider policy. Reload recovery not supported baseline; surviving live page repair only.

Основания: identity.ts785–850,900–945; NET-TRY06; NET-TRUST18.

### 7.13.4. Peer vs endpoint (NET-ID04)

Alternatives: A. peerId sufficient forever; B. native PC exposed; C. fresh adapter-local ref per incarnation.

**Принято:** Choose C. Core maps observed SDK peerId+userId and current native context to opaque EndpointRef under group owner. PeerId may be reused across native replacements; new PC/channel replacement gets new ref even same credentials. Same context positive recovery only before terminal state per 7.11. EndpointRef is local reference, not wire ID or security token; host/guest refs differ for same physical connection. No raw native handles or SDK types through Core public port.

Основания: NET-TR04/09; NET-LIFE06/07/12; NET-TRY18.

### 7.13.5. Session identity (NET-ID05)

Alternatives: A. use room code as session ID; B. use SDK userId; C. creator-issued opaque SessionId.

**Принято:** Choose C. Match Session owner allocates unpredictable 128-bit identifier for each new private session, retained only for current lifetime. Effective room ID/namespace/secret from 7.14 are technical rendezvous, not app session identity. SessionId nonsecret correlation, never sufficient for access; binding validated during admission. New session even same names/mode gets new ID. No automatic rematch/room survival; 7.18 specifies end policy. Solo does not require network SessionId; uses existing local coordinator context.

Основания: NET-TRUST11; NET-TRY05; 6.33; NET-REQ03/08.

### 7.13.6. Identifier representation (NET-ID06)

Alternatives: A. timestamps or Math.random; B. generic string everywhere; C. explicit namespaces and secure randomness.

**Принято:** Choose C. RP-created external SessionId/RunId/AuthorityId and resume challenge/secret where defined use secure platform randomness; public IDs candidate 16 random bytes canonical unpadded base64url (22 chars, decode exactly 16 and canonical re-encode). Separate branded types by purpose, reject wrong format/unknown context, collision against active records -> regenerate or fail closed if RNG unavailable; no Math.random, time-derived ID or counter as public opaque ID. Public IDs not credentials. Secret candidate 32 random bytes, kept separate. Exact wire schema 7.20/21/49; no real ID/secret generated now. Local counters positive safe integers, no wrap/reuse; overflow terminates owner or new scope.

Основания: Web Crypto getRandomValues; NET-TRUST11/19; NET-PR11; NET-LIFE09.

### 7.13.7. Seat model (NET-ID07)

Alternatives: A. unlimited roster tied to SDK user list; B. participant equals tab; C. two explicit seat records.

**Принято:** Choose C. MVP creator seat and guest seat, canonical host-owned roster; candidate SeatId 'creator'|'guest' local/session scoped; role label not Game team or privilege. Reserve guest slot only during bounded admission, commit once. One admitted live binding per seat; after run starts roster frozen. Before start guest leaving can free seat only explicit session transition with readiness reset and stale binding invalidation. After start no replacement by different user, spectator or third seat; disconnected seat retained as semantic participant. Host and guest may have same display label, no uniqueness requirement. SDK maxUsers2 defense-in-depth only.

Основания: NET-REQ08/09; NET-AUTH04/13/14; NET-TRY09; ARCH-MODE13; 6.33.

### 7.13.8. Participant mapping (NET-ID08)

Alternatives: A. inject peer/session fields in Game; B. participant equals character; C. explicit external mapping to existing Game tParticipantId.

**Принято:** Choose C. During committed start prepare Game from immutable semantic roster with stable tParticipantId chosen by existing Game initialization contract; Match validates one-to-one SeatId -> ParticipantId for active run. Do not prescribe new string/numeric domain ID type or overwrite Game allocator; reuse existing semantic contract. No network identifiers in Game config/commands/state/checkpoint. Character respawn/destruction does not alter participant membership. Team/side, object ownership and mode permissions are domain facts; creator/guest not automatic side or budget advantage. Before Game creation seats have no live participant handle. Solo uses semantic participant independent of network.

Основания: 6.10/23/27/33; ARCH-MODE13; NET-AUTH06/11/13/14.

### 7.13.9. Run identity (NET-ID09)

Alternatives: A. same session implies same run forever; B. tick alone; C. fresh RunId.

**Принято:** Choose C. Host Match allocates independent RunId when preparing new Full Game instance, publishes only via agreed start context. Failed/cancelled preparation cannot reuse run token for new candidate. Reconnect surviving Full Game retains same RunId; new Game/rematch requires explicit new run, may require new session under 7.18. Network ID is outside Game, tick and semantic IDs may repeat across runs. Reject stale prior-run messages before semantic mutation. No automatic restart or host migration.

Основания: NET-AUTH05/19/20; NET-PR11; NET-EXEC16/17; 6.33.

### 7.13.10. Authority designation (NET-ID10)

Alternatives: A. infer first peer, SDK admin or ICE role; B. participant ID equals authority; C. explicit immutable designation.

**Принято:** Choose C. During start allocate fresh opaque AuthorityId and bind descriptor to SessionId+RunId+creator SeatId+verified creator credential+current Full Game owner. Both clients confirm same descriptor and compatible configuration before active. SDK root admin and authority distinct (same creator baseline, not proof). Host local endpoint authorized through trusted composition, remote guest cannot publish authoritative state. AuthorityId not secret or credential; equality alone never authenticates sender. Surviving authority may rebind transport without new AuthorityId; lost Full Game cannot transfer authority within same run. No election or self-promotion.

Основания: NET-AUTH02/04/05/07/20; NET-TRUST01/13/15; NET-EXEC03.

### 7.13.11. Binding table (NET-ID11)

Alternatives: A. trust per-message participant claim; B. distributed last-write roster; C. owner-serialized binding table.

**Принято:** Choose C. Host Match Session owns current roster and binding table, maps current observed endpoint ref to seat, credential evidence, connection generation, status and run mapping when established. Guest retains only verified local membership and expected authority binding plus permitted roster projection, not competing authority. One-to-one active endpoints/seats, no aliases through userId alone. Local host gets explicit local capability/endpoint binding, not fake SDK peerId; same semantic admission policy. No raw binding table in App or Game. Mutations serialized by Session coordinator; check current context again on drain before dispatch.

Основания: NET-TRUST13/16/23; NET-TR04/11; NET-EXEC11/17; NET-LIFE14.

### 7.13.12. Local identity (NET-ID12)

Alternatives: A. direct authoritative command from host UI; B. invent network credential; C. trusted local capability through common protocol.

**Принято:** Choose C. Local Transport pair created by composition, local observed endpoint ref and local-only evidence identify host player route. Session root/creator credential still known via remote group getSelf; do not require local link to fake signed handshake. Host player messages validated against same seat/run/permissions and serialized protocol as guest, no Full Game handle in UI. Local capability cannot authorize remote route; never accept claimed local origin in payload. Solo direct Game, no SDK user/peer identity, session network binding or local pair.

Основания: NET-AUTH07/09; NET-EXEC05/07/11; NET-TRUST23; NET-TRY05.

### 7.13.13. Generation model (NET-ID13)

Alternatives: A. one global generation counter; B. use peer ID/tick; C. scoped generation axes.

**Принято:** Choose C. Local OperationGeneration invalidates async callbacks; Core EndpointRef/native incarnation identifies local resource; authority-issued ConnectionGeneration per seat increments on committed binding replacement/revocation transition (no reuse; first binding 1 candidate); RunId scopes new simulation; PublicationEpoch candidate increments on authorized authoritative restore/rebase within surviving run and invalidates state baselines/results context as policy later. Game own runtime incarnation, continuationRevision and tick separate, limited apply renews local incarnation per 6.27, not network generation. Wire generation/epoch only meaningful in exact session/run/seat context. No wallclock ordering. Exact envelope 7.20/22/36; no automatic restore from network.

Основания: NET-PR11/17/22; NET-AUTH19; NET-LIFE02/06/12; 6.26/27/33.

### 7.13.14. Admission guard (NET-ID14)

Alternatives: A. trust claimed sender; B. trust userId alone; C. binding and direction checks.

**Принято:** Choose C. On complete message identify actual observed endpoint under current group, validate bounded schema, current admission and phase, SessionId, appropriate RunId/AuthorityId/ConnectionGeneration and sequence context as defined later. Claimed sender/seat/participant if present must match binding or be rejected; prefer derive semantic participant from binding rather than guest-selectable ID. Only authorized direction/recipient scope; then build semantic Game command with mapped tParticipantId and let Game check domain permission and execution. Recheck binding before queued dispatch, not just on receive. Pre-admission separate restricted handshake, no gameplay authority. Exact registry 7.15/19–24/27.

Основания: NET-TRUST12/13/15/16; NET-AUTH09/10; NET-REQ11; 6.10.

### 7.13.15. Multi-tab policy (NET-ID15)

Alternatives: A. detect human by browser fingerprint; B. latest tab wins; C. reject duplicate and unknown credential.

**Принято:** Choose C. With identity:none new tab may have different uid; SDK maxUsers counts distinct credentials not people. If same uid but different peerId appears while seat live, reject candidate; different uid also rejected when seat reserved/occupied; no silent takeover, automatic kick valid old endpoint or shared control. In lobby unoccupied guest may be admitted according to invite/creator policy 7.15, cannot know same human. Local single active coordinator per page, no cross-tab lock as security guarantee. No localStorage/BroadcastChannel as membership authority. Native duplicate resource bound still hard gate; user-wide ban not selective tab kick, group fail if required by 7.11.

Основания: NET-TRY06/09/10; NET-LIFE14; NET-TRUST12; identity.ts; 6.33.

### 7.13.16. Reconnect eligibility (NET-ID16)

Alternatives: A. possession of invitation or uid sufficient; B. reload recovery by persisted identity; C. explicit live-session proof.

**Принято:** Choose C. Baseline rejoin only while original authority Full Game survives and guest retains same verified UserId plus high-entropy session/seat-bound resume secret issued after admission, kept in live memory only; candidate 32 CSPRNG bytes. Existing invite alone, same label, same PeerId or claimed generation not enough. New endpoint provisional, present proof over encrypted current RTC link in restricted handshake, expected authority also verified against original creator credential/run. Owner checks eligibility, expiry, context and rotates proof on committed rebind; no raw secret in roster/logs/Game/URL or signaling. Exact challenge, proof comparison, lost rotation ACK/idempotency and recovery window 7.15/42; if no safe recovery evidence, fail explicitly, do not bypass. No persistent reload/cross-device recovery. Same native context transient resume requires current binding and recovery policy, not new token solely on route change.

Основания: NET-TRY06/07; NET-AUTH05/20; NET-LIFE11/12; NET-TRUST13/19; Blind match-flow.

### 7.13.17. Atomic rebind (NET-ID17)

Alternatives: A. concurrent active endpoints during recovery; B. latest packet wins; C. serialized admission transaction.

**Принято:** Choose C. Candidate rebind authorized only after old binding ineligible/revoked under policy and same seat/credential/proof validated; fence old generation and cancel stale work, allocate next generation and publish one new binding at a committed Session transition. New endpoint not allowed gameplay until appropriate scoped full sync/recovery complete. If preparation fails old valid binding not silently replaced; if already revoked, remain disconnected. No old command queue replay, command outcome dedup survives appropriately under run/participant context (7.23/29), not erased by generation. Secret rotation outcome must be recoverable/idempotent in bounded handshake or explicit fail; no provisional double active route.

Основания: NET-TRUST13/19; NET-LIFE12/15; NET-AUTH20; NET-DEL20.

### 7.13.18. Display identity (NET-ID18)

Alternatives: A. unique username account; B. raw name in HTML/room ID; C. scoped presentation label.

**Принято:** Choose C. User-selected display label separate from UserId/SeatId/ParticipantId, duplicates allowed. Host roster commits validated plain text label; candidate max 32 Unicode code points and 128 UTF-8 bytes after trim/normalization NFC, no control/bidi override characters or executable markup, safe text render, no name in signaling topic/secret or technical ID. Exact UX copy/default and validation 7.17; no account or durable profile requirement. Name change in lobby only if policy permits, doesn't change identity or grant seat; readiness revision implications 7.17. In run immutable label baseline, no gameplay impact.

Основания: 4.4 Session & Lobby; NET-TRUST10/18; 6.33.

### 7.13.19. Privacy and data lifetime (NET-ID19)

Alternatives: A. log raw IDs and keys; B. expose full roster everywhere; C. scoped data.

**Принято:** Choose C. Core retains technical credentials only under active owner; Match stores only necessary binding/secret and permitted roster. App sees display label/local seat and safe connection status, no SDK ids/resume secret; Game only semantic participant/side facts. Diagnostics local scoped aliases/aggregate counts, no raw uid/peerId/room/invite/keys/secret/native address by default. Release references on session end, revoke resume secret and clear bounded histories according to owner; cannot promise erasure from JS heap or already received peer data. No Nostr account, persistent cross-session tracking or exporting identities. SDK runtime cache lifetime separate, actual retention audit 7.45/46; no claim immediate key destruction.

Основания: NET-TRUST17/18; NET-TRY06; NET-SIG06/19; NET-LIFE23.

### 7.13.20. Public contracts (NET-ID20)

Alternatives: A. generic Identity object with all IDs; B. Core imports Game; C. owner-specific contracts.

**Принято:** Choose C. Core neutral observed endpoint credential tagged union remote/provider verified evidence vs in-process local capability; Match Session owns typed session/seat/run/authority/generation binding, Game owns tParticipantId and character/domain types. Match imports approved Game types/API, Core no Game/Match/Config import, App gets scoped read models. No SDK PeerInfo, raw key/PC or security token in public UI contract. Candidate shapes §5, wire schema and registry later. Runtime validation required; TypeScript brand does not authenticate.

Основания: NET-TR01/04/16/22; NET-PR07/12; 6.4/10/33.

### 7.13.21. Verification and handoff (NET-ID21)

Alternatives: A. claim verified human or secure recovery; B. implement now; C. explicit design gates.

**Принято:** Choose C. Source audit confirms credential distinction and ephemeral slot semantics; no runtime security proof, no persistent identity or recovery implementation. Verify actual mixed tabs/reloads/same uid different peer/native replacement, forged sender, old generations, local/remote semantic equivalence, recovery proof expiry/rotation and no authority migration. 7.14 invitation and effective room binding, 7.15 handshake/admission, 7.16 compatibility, 7.18 start, 7.22 context, 7.42 recovery refine. Native resource/provider gates remain. No code, installs, provider activation, Blind writes or stage8.

Основания: NET-REQ24; NET-TRY23; NET-LIFE25; NET-DEL24.

## 4. Identity inventory and lifecycle

| Identity | Issuer/owner | Scope | Changes when |
| --- | --- | --- | --- |
| Display label | user input; Session validates | permitted roster view | authorized lobby edit |
| SDK UserId | SDK verified user key | ephemeral app/client slot | key changes, new page may differ |
| SDK PeerId | SDK endpoint key | technical identity context | SDK endpoint key changes |
| EndpointRef | Core | local group and native incarnation | replacement, terminal release |
| EffectiveRoomId | SDK technical room / creator | rendezvous | new room |
| SessionId | Match Session creator | private session | new session |
| SeatId | Host Session | creator or guest in session | seat allocation/revocation; label retained |
| ParticipantId | Game semantic roster | domain run interpretation | new domain roster/run per Game contract |
| CharacterId | Game | domain world | explicit character lifecycle |
| RunId | Host Match | one Full Game run | new Full Game preparation |
| AuthorityId | Host Match | immutable authority designation for run | new run/designation only |
| ConnectionGeneration | Host Session | per seat/session binding | new committed binding/revocation fence |
| OperationGeneration | local Match owner | local async operation | cancel/replace/start/exit |
| PublicationEpoch | Host runtime external sync | run publication baseline | authorized rebase/restore |
| Game incarnation/revision/tick | Game | local instance or domain timeline | existing Game rules |
| Resume secret | Host Session | admitted seat/session/live recovery | issued/rotated/revoked; secret not ID |

Public random IDs candidate 16 random bytes encoded canonical base64url without padding (22 chars). Secure browser RNG, exact decoded length and round-trip canonical check; no Math.random/time strings. Different branded types may share representation but never implicit conversion. Resume secret candidate 32 random bytes; not a public ID, not room password or identity key. No credentials in document, no generator invoked. No global user profile or account. SDK IDs opaque, source docs describe 20/22-character Base62 digests, do not parse to Game ID or invent alternative SDK key format.

```mermaid
flowchart TD
 U[Verified remote UserId / PeerId] --> E[Observed Core EndpointRef]
 L[In-process local capability] --> LE[Local EndpointRef]
 E --> B[Match current binding]
 LE --> B
 S[Session and seat] --> B
 A[Run and authority designation] --> B
 G[Connection generation] --> B
 B --> P[Game ParticipantId mapping]
 P --> C[Domain character / side / permissions]
```

Runtime relationships, not import graph. Credential proof and access to invitation do not themselves grant Game permission. Match binds expected authority and actual endpoint. Game does not receive session, role, transport metadata or secrets. Character/side/object ownership remain domain facts. Solo direct Game, no network identity acquisition or local pair.

## 5. Candidate contracts and invariants

Design sketch, not final TypeScript implementation. Branding illustrates separate type ownership; tParticipantId imported from existing approved Game public type, representation not redefined.

```ts
// Core neutral technical evidence (SDK-specific strings opaque).
type tEndpointIdentityEvidence =
  | { kind: 'verifiedRemote'; provider: string;
      userRef: tTechnicalUserRef; peerRef: tTechnicalPeerRef }
  | { kind: 'inProcess'; localRef: tLocalCapabilityRef };
interface iObservedEndpointIdentity {
  readonly endpointRef: tEndpointRef;
  readonly evidence: tEndpointIdentityEvidence;
}

// Match only; conceptual identities, not wire schema yet.
type tSeatId = 'creator' | 'guest';
interface iSessionContext {
  readonly sessionId: tSessionId;
}
interface iAuthorityDesignation {
  readonly sessionId: tSessionId;
  readonly runId: tRunId;
  readonly authorityId: tAuthorityId;
  readonly creatorSeat: 'creator';
  // expected credential and Full Game owner binding are private Match facts
}
interface iCurrentSeatBinding {
  readonly sessionId: tSessionId;
  readonly seatId: tSeatId;
  readonly endpointRef: tEndpointRef;
  readonly identity: tEndpointIdentityEvidence;
  readonly connectionGeneration: number;
  readonly status: 'provisional' | 'admitted' | 'recovering' | 'revoked';
  // participant mapping exists only after validated run preparation
}
interface iRunSeatMapping {
  readonly runId: tRunId;
  readonly seatId: tSeatId;
  readonly participantId: tParticipantId;
}
```

No raw resume secret in public binding read model; private Session owner stores recovery proof state, deadlines and transition ledger. Core evidence provider-tagged and based on actual activated handshake, not user-supplied string. Local capability allocated by composition, no fake SDK ID. The union is not a wire field an untrusted sender can choose. Exact public signatures and validation 7.49, schema 7.20/21.

Invariants:
- At most two session seats, at most one current admitted gameplay route per seat, endpoint not simultaneously bound to both.
- Canonical membership owner Host Session, not SDK roster or guest projection.
- Live run has one immutable authority descriptor, one Full Game and one-to-one seat/semantic participant mapping.
- No current binding without current observed endpoint, matching credential/context and valid admission phase.
- A disconnected seat in active run remains semantic participant; no substitution of another credential.
- Technical replacement gets fresh endpoint ref; old generation fenced before new active binding.
- Same native context recovery does not itself grant gameplay readiness; Match recovery policy checks state.
- Revocation/close and stale context prevent new dispatch; accepted earlier domain operation outcome remains truthful.
- Public ID equality is not sender authentication. Type brands are compile-time assistance, runtime checks mandatory.
- Local route follows equivalent semantics, Solo independent.

## 6. Binding and message authorization

```mermaid
sequenceDiagram
 participant T as Core observed endpoint
 participant S as Host Session
 participant P as Match protocol
 participant G as Game
 T->>S: verified technical evidence / local capability
 S->>S: validate current session and eligible seat
 S->>S: commit bounded admission binding
 Note over S,G: start agreement and semantic roster mapping later 7.18
 T->>P: received bytes + observed origin
 P->>P: bounded decode and current binding/context check
 P->>S: recheck authorization before dispatch
 S-->>P: mapped participant and current eligibility
 P->>G: semantic command with participantId
 G->>G: domain validation and execution
```

The exact handshake, state transitions and wire fields not finalized here. Pre-admission only bounded allowed handshake/error/close; no Game state, commands or unauthorized roster. Actual origin independent of any claimed sender. Prefer derive participant from binding, if registry includes claimed participant validate equality. Guest validates authority-only state/results against expected current authority route, descriptor and run/generation; host local client uses trusted composed local link, not remote sender claim. Sequence checks 7.22; duplicate semantic effect 7.23/29. Check again at dequeue before mutation; no stale queued work after revoke. Game validates own domain permissions and current participant, no auth/session fields.

| Case | Expected policy |
| --- | --- |
| active seat, same uid other peer | reject duplicate; no automatic takeover |
| active seat, different uid | reject; max two seats regardless credential count |
| free guest seat before run | eligible under invite/admission policy, not identity alone |
| disconnected guest seat during run, new uid | reject as replacement; no third/replacement participant |
| same uid and same peerId but replaced native context | fresh EndpointRef and explicit re-admission |
| same page/same native context transient resume | verify current binding and recovery policy |
| remote says local origin or creator role | reject, actual origin determines eligibility |
| same display name | not an auth conflict, labels nonunique |

identity:none often gives different UserId in new tab, same-user multi-tab possible through other identity modes/custom clients. Do not promise detecting humans or preventing Sybil identities before admission. SDK maxUsers is distinct credential cap, not native resource cap. User-wide ban is not selective tab eviction. If actual duplicate native resources cannot be bounded/released, conservative group failure and adapter suitability review under 7.11/47. No browser fingerprint, account or cross-tab global lock security claim.

## 7. Recovery and generation boundaries

Baseline: same surviving Full Game authority and same live in-page guest credential, plus independent high-entropy session/seat resume proof. Candidate 32 random bytes issued after admission, transmitted only over current authenticated/authorized encrypted channel in appropriate handshake, memory-only retention. Secret possession alone not sufficient; require same verified UserId, current expected authority identity, SessionId and seat/run context, eligibility/window and current proof. Invite password is not resume proof. No persisted resume secret, account or reload/cross-device recovery baseline; new page can lose user key and proof, explicit unavailable. Host reload loses Full Game, no authority transfer or automatic reconstruction.

```mermaid
flowchart TD
 A[Current binding loses path] --> B[Mark ineligible and fence old route]
 B --> C[Observe provisional replacement]
 C --> D{Same surviving authority, credential and valid recovery proof?}
 D -->|no| F[Reject / remain interrupted]
 D -->|yes| E[Serialized rebind and new connection generation]
 E --> R[Scoped refresh / recovery agreement]
 R --> H[Enable current gameplay only after recovery gates]
```

Diagram assumes old route already ineligible; a still-live admitted endpoint is not evicted by a new candidate. Rebind transaction must revoke old capability before activating new one. If preparation fails, preserve still-valid old binding or remain disconnected if already revoked. Never two active routes. Rotate proof on committed rebind, exact bounded idempotent rotation/ACK-loss protocol 7.15/42 (no unsafe acceptance of old token forever, no claim implementation exists). Same connection may recover without new generation only with verified same context and policy; route change alone not authority change. New run new RunId/AuthorityId. Authorized external restore of surviving Full Game requires publication epoch rebase, not reuse old state baseline; 7.36/42 exact reconciliation. Game limited incarnation renewals do not change wire generation. Old command outcomes/dedup remain bounded per run/participant policy; no blind replay or erase dedup because endpoint changed.

## 8. Privacy and ownership

| Owner | Private / public responsibility |
| --- | --- |
| Core | SDK identity observation, technical ref mapping, current lease |
| Match Session | canonical membership, verified credential binding, resume proof, generations |
| Host Runtime | authority descriptor, current run, publication epoch |
| Game | domain roster, tParticipantId, character/side/rules |
| App | scoped label, seat and readiness/status projection |
| Config / Bootstrap | validated options and explicit composition |

Candidate label policy: NFC, trim, 1–32 Unicode code points and <=128 UTF-8 bytes, reject control/bidi override characters, render as plain text; duplicate names allowed. Exact UX and validation 7.17, not identity/authorization. No display name in signaling or credential derivation. No raw UID/PeerID/room/secret/key/SDP/IP in default diagnostics; use scoped aliases and counts. Session closes -> revoke proof, release owned references/histories; cannot promise JS heap erasure or undo already disclosed data. SDK ephemeral runtime cache may outlive room, actual lifetime audited 7.45/46. No persistent fingerprint or cross-session identity tracking.

Candidate responsibilities under match/session/ identity and admission binding; match/authority/ run designation; match/protocol/ context validation; Core existing transport tool credential observation. No new root package or file scaffolds, no Core->Game/Match/Config, no Match->SDK. Final tree 7.50. Game semantic IDs remain owned by existing domain modules.

## 9. Verification matrix

| Scenario | Required later oracle |
| --- | --- |
| Fresh create/join | separate session, seat and credential IDs |
| Same uid multiple tabs | only one active binding, no implicit takeover |
| identity:none across tabs/reload | actual credential behavior recorded, no person uniqueness claim |
| Different uid tries occupied seat | reject even valid invite |
| Same peerId native replacement | fresh endpoint ref and re-admission |
| Payload claims wrong participant/host/local | reject observed-origin mismatch |
| Host local vs guest command | same semantic permission and outcome path |
| Stale operation generation | no callback mutation after cancel |
| Old endpoint/generation queued message | rejected before dispatch |
| New run with repeated ticks/semantic IDs | stale run rejected |
| Authorized restore/rebase | epoch/baseline invalidated without network fields in Game |
| Reconnect same live page proof | explicit eligible rebind, one active route |
| Lost/expired proof or different credential | fail, no seat takeover |
| Lost proof rotation ACK | bounded idempotent outcome or explicit recovery failure |
| Duplicate prior command after rebind | no duplicate effect |
| Host reload/loss | no promotion or fake result |
| Duplicate labels and malicious text | safe rendering, no auth by name |
| Solo | no SDK credential/room/local transport acquire |
| Native extra candidates | measured actual resource bound or adapter failure |
| Privacy and dependency tests | no secrets or SDK/network data in Game/App default logs |

Source-based design only. 7.15 and 7.42 design exact admission and resume transaction; 7.51 scenarios; 11/13 implementation/runtime. Provider approval and native resource/HOL gates remain. No tests run.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-IDR01 | SDK user identity treated as real person/device/account | High | 7.15/45 (11/13 practical where applicable) | actual credential boundary and UI claims |
| NET-IDR02 | UserId/PeerId/ParticipantId reused across ownership layers | Critical | 7.48/49/50 (11/13 practical where applicable) | public types and dependency audit |
| NET-IDR03 | Payload ID accepted instead of observed origin | Critical | 7.15/27/45 (11/13 practical where applicable) | forged sender fixture |
| NET-IDR04 | Ephemeral identity falsely assumed shared across tabs or stable reload | High | 7.13/42/51 (11/13 practical where applicable) | actual tab/reload matrix |
| NET-IDR05 | PeerId reused for replacement without new endpoint ref | Critical | 7.42/51 (11/13 practical where applicable) | native incarnation replacement |
| NET-IDR06 | Room ID or invitation treated as app SessionId/access proof | Critical | 7.14/15 (11/13 practical where applicable) | distinct context and secret |
| NET-IDR07 | Weak random or noncanonical identifier accepted | Critical | 7.20/21/45 (11/13 practical where applicable) | secure RNG and canonical decoding |
| NET-IDR08 | Two active bindings for one seat | Critical | 7.15/42 (11/13 practical where applicable) | atomic registry invariant |
| NET-IDR09 | Same human different uid bypasses claimed unique-person protection | High | 7.15/45 (11/13 practical where applicable) | explicit limits of credential model |
| NET-IDR10 | SDK maxUsers treated as Game roster or native peer cap | Critical | 7.15/46/47 (11/13 practical where applicable) | distinct uid and duplicate native resources |
| NET-IDR11 | Guest takeover by latest tab or same uid | Critical | 7.15/42 (11/13 practical where applicable) | reject active duplicate |
| NET-IDR12 | User-wide ban accidentally evicts admitted user | Critical | 7.15/42 (11/13 practical where applicable) | moderation scope |
| NET-IDR13 | Participant ID tied to character lifetime or connection | Critical | 7.27/33/42 (11/13 practical where applicable) | respawn/disconnect preserves semantic identity |
| NET-IDR14 | Network fields leak into Game command/config/state | Critical | 7.48/50 (11/13 practical where applicable) | Game API and DTO audit |
| NET-IDR15 | Creator/SDK admin/ICE role confused with authority | Critical | 7.15/18/43 (11/13 practical where applicable) | explicit authority descriptor |
| NET-IDR16 | Stale prior run or restored epoch accepted by tick alone | Critical | 7.22/36/42 (11/13 practical where applicable) | run/epoch freshness |
| NET-IDR17 | Local operation counter compared as wire generation | Critical | 7.22/49 (11/13 practical where applicable) | scope-specific typed context |
| NET-IDR18 | Old queued message passes after rebind | Critical | 7.24/27/42 (11/13 practical where applicable) | recheck before dispatch |
| NET-IDR19 | Host local path bypasses semantic admission | Critical | 7.27/48/51 (11/13 practical where applicable) | same domain policy |
| NET-IDR20 | Claimed local origin from remote payload grants host capability | Critical | 7.15/45 (11/13 practical where applicable) | observed origin-only trust |
| NET-IDR21 | Invite or same uid alone permits seat recovery | Critical | 7.15/42/45 (11/13 practical where applicable) | resume proof and surviving authority |
| NET-IDR22 | Resume secret persisted/logged or sent in signaling | Critical | 7.14/42/45/46 (11/13 practical where applicable) | memory-only scope and redaction |
| NET-IDR23 | Rotation ACK lost yields two active tokens or unsafe retry | Critical | 7.15/42 (11/13 practical where applicable) | bounded idempotent transition |
| NET-IDR24 | Rebind erases dedup and repeats committed command | Critical | 7.23/29/42 (11/13 practical where applicable) | same run outcome history |
| NET-IDR25 | Reload falsely promises authority restoration | Critical | 7.42/43 (11/13 practical where applicable) | explicit unsupported recovery |
| NET-IDR26 | Name rendered unsafely or used for authorization | Critical | 7.17/45 (11/13 practical where applicable) | bounded text and duplicate names |
| NET-IDR27 | Identity cleanup described as guaranteed cryptographic erasure | High | 7.44/45/46 (11/13 practical where applicable) | actual ownership and cache limits |
| NET-IDR28 | Design source audit claimed as runtime identity/security proof | High | 7.51/52 (11/13 practical where applicable) | independent adversarial and physical tests |

All open. Previous NET-TRUSTR/TRYR/LIFER/DELR and other risks remain separately tracked. Source review does not close runtime security or connectivity gate.

## 11. Handoff

21 decisions, 28 risk records (23 Critical, 5 High). Selected independent technical/semantic/authority identities, ephemeral SDK credential, two fixed seats, typed random external contexts, owner-serialized binding and generation fencing, memory-only resume proof candidate for surviving live-page recovery. Exact invitation, handshake, rotation/ACK-loss, wire context and recovery deadlines open. No reload/cross-device recovery or person uniqueness promised. Next 7.14 Room & Invitation Architecture, private invite format/entropy/effective room/secret/lifetime/revocation. No source, dependency, prototype, provider activation, account, deployment or Blind writes.
