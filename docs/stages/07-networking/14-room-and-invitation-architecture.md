# Rivet Paradox — Room & Invitation Architecture

## 7.14 — Room & Invitation Architecture

**Date:** 2026-12-07.  
**Status:** room/invitation design baseline; admission protocol, provider qualification and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main 0296882f18f261162f443dfde5aa1a6cd99a05a0.  
**Plan:** [Networking plan](00-networking-plan.md); [Trystero](08-trystero-integration.md); [Signaling](09-signaling-and-peer-discovery.md); [ICE](10-ice-stun-and-turn.md); [Lifecycle](11-connection-lifecycle.md); [Network Identity](13-network-identity.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Re-read [Session & Lobby UX](../04-ui-ux/04-session-and-lobby.md), [MVP](../02-game-design/17-mvp.md), RP 7.8/9/11/13 and networking plan. UX explicitly requires join by code/link without mandatory registration/backend and states illustrative RP7X42 is not a real invite or length constraint. Preserve separate Game/Session/Networking responsibility. Blind [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) states create/join lobby UI prototype only, actual network not implemented; no technical invite format inherited.

Pinned Trystero 0.27.0 source:
- [utils.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/utils.ts#L245-L260): self-certifying room regex, split and formatter base~userId.
- [primitives.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/primitives.ts#L110-L111): peerIdLength20, userIdLength22.
- [authority.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/authority.ts#L765-L796): creator selfAsAdmin effective room resolution.
- [room.ts](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/room.ts#L1824-L1835): getSelf roomId/baseRoomId/userId/admin.
- Prior 7.8 audit of crypto.ts password derivation, verified technical handshake and public config/leave; 7.9 clear presence and visible metadata. No assumed public in-place password rotation or private native manipulation.

Public references checked 2026-12-07: [MDN URI fragment](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment), [History.replaceState](https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState), [Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText), [Crypto.getRandomValues](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues), [RFC4648](https://www.rfc-editor.org/rfc/rfc4648.html), [OWASP query string information exposure](https://community.owasp.org/vulnerabilities/Information_exposure_through_query_strings_in_url). Fragment avoids normal request transmission, not all browser/client leaks. Source review and arithmetic only, no browser/SDK test, actual invitations, public room, provider account or deployment. No approved discovery/STUN profile currently.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-INV01 | Room scope | Temporary private room, independent Session and Game |
| NET-INV02 | Creation ownership | Creator controls one room acquisition |
| NET-INV03 | Technical room ID | Pinned self-certifying room format |
| NET-INV04 | Room credential | Independent high entropy signaling password |
| NET-INV05 | Invitation format | Versioned self-contained copy/paste token |
| NET-INV06 | Code vs short alias | Preserve code UX without false short-code security |
| NET-INV07 | Profile binding | Known release configuration only |
| NET-INV08 | Canonical parser | Bound before parsing or network acquisition |
| NET-INV09 | Link format | Single fragment-based invitation URL |
| NET-INV10 | Bootstrap and router | Capture then remove fragment, explicit join confirmation |
| NET-INV11 | Clipboard | Explicit user action and truthful feedback |
| NET-INV12 | Invitation lifecycle | One active single-use first-admission invite |
| NET-INV13 | Expiry | Host-enforced absolute admission lifetime |
| NET-INV14 | Revocation and regeneration | Logical revocation vs technical credential replacement |
| NET-INV15 | Lobby replacement | Single guest admission per session baseline |
| NET-INV16 | Join preflight | Parse locally then acquire provisional group |
| NET-INV17 | Recovery isolation | Resume secret distinct from invite access |
| NET-INV18 | Secret custody | Memory-only owner and minimal UI exposure |
| NET-INV19 | Failure taxonomy | Truthful parse, connection and admission results |
| NET-INV20 | Abuse bounds | Bound candidates and no short-code enumeration |
| NET-INV21 | Closure and ownership | Invalidate admission first, release group once |
| NET-INV22 | Verification and handoff | Design only, exact protocol and practical gates open |

## 3. Decisions

### 7.14.1. Room scope (NET-INV01)

Alternatives: A. public lobby directory; B. persistent room backend; C. one private temporary room per current session.

**Принято:** Choose C. Keep mandatory code/link join from 4.4 and no required accounts/backend. Session owns membership/invitation, Core owns technical group, Game owns domain facts only. No public room search, matchmaking, spectator, permanent room, saved lobby or automatic rematch. Solo creates neither room nor invite. No service activation in design.

Основания: 4.4 Session & Lobby; NET-REQ03/04/08/09; NET-ID05/07.

### 7.14.2. Creation ownership (NET-INV02)

Alternatives: A. publish code before SDK ready; B. infer room from UI; C. explicit owner operation.

**Принято:** Choose C. Match preflight approved profile, supported browser and current operation; allocate new SessionId, BaseRoomId and secret in memory, acquire Core group with creator moderation config, await ready/getSelf under 7.11 deadline, verify effective room and root, then publish invitation and lobby projection. If cancellation/failure, never publish candidate, close actual owned resource and invalidate context. No new acquisition while cleanup unresolved. Game not created at invite time.

Основания: NET-LIFE02/03/04/08/10/19; NET-TRY03/05; NET-ID05.

### 7.14.3. Technical room ID (NET-INV03)

Alternatives: A. join baseRoomId alone; B. trust creator display label; C. SDK effective ID plus expected root.

**Принято:** Choose C. Generate BaseRoomId as 16 random bytes canonical Base64URL (22 chars, no tilde). Trystero roles({selfAsAdmin:true}) resolves effective room to base~userId; pinned utils.ts249–260 regex and formatter, primitives.ts111 userId length22 Base62. Core adapter verifies actual getSelf().roomId, baseRoomId, userId and isAdmin match expected generated base and root after ready. Guest receives neutral descriptor, adapter reconstructs/validates exact 45-char effective ID, uses roles() without self admin. SDK syntax private adapter, no Match parsing native details or private import. Room root is technical moderator, not by itself Game authority.

Основания: NET-TRY05/07; NET-ID02/10; utils.ts249–260; authority.ts765–796; room.ts1824–1835.

### 7.14.4. Room credential (NET-INV04)

Alternatives: A. six-character password; B. public room hash as secret; C. independent CSPRNG secret.

**Принято:** Choose C. Generate independent 32 random bytes, canonical 43-char unpadded Base64URL, pass exact string as SDK password (nonempty, no truncation/normalization). BaseRoomId and SessionId independently generated 16 bytes each; public context not authentication. SDK PBKDF2/AES-GCM from 7.8, no custom crypto or static master secret. Knowledge of secret opens rendezvous eligibility only; observed credential and creator-controlled admission separate. Do not send password again as ordinary protocol message or use it as Resume Secret. If reserve adapter chosen, require equivalent access protection and revise format explicitly.

Основания: NET-TRY08; NET-ID06/16; NET-TRUST11/14.

### 7.14.5. Invitation format (NET-INV05)

Alternatives: A. human short code with resolver; B. short code as password; C. canonical self-contained token.

**Принято:** Choose C. v1 grammar RP1.<profile>.<session>.<base>.<creator>.<secret>. Exact six ASCII segments and five dots, profile 1–16 chars lower-case alnum/hyphen with initial alnum, known compiled profile ID/revision binding (7.16); session/base22 canonical Base64URL, creator22 case-sensitive Base62 opaque provider ref, secret43 canonical Base64URL. Total 118–133 ASCII chars. No JSON, compression, checksum-as-auth or custom alphabet in baseline. Only Trystero profile supported in v1; other provider formats explicit version. Full code is copy/paste oriented; no separate short code. No actual token generated here.

Основания: NET-ID05/06; NET-SIG09/20; NET-TRY05; 4.4; RFC4648.

### 7.14.6. Code vs short alias (NET-INV06)

Alternatives: A. six digits (~20 bits); B. short code plus undisclosed lookup backend; C. full token and link.

**Принято:** Choose C. Six decimal digits have <=19.93 bits; six uniform Base36 chars <=31.02 bits, not sufficient for standalone strong credential. A short room alias would require independent secure rendezvous/lookup or separate full secret and different UX; do not imply Nostr topic is a trusted resolver. UX illustration RP7X42 was explicitly nonbinding. Preserve code input/copy and link, optimize paste and readable labels rather than manual typing. Optional short alias not MVP unless separate requirement/architecture review. Do not change mandatory join-by-code capability.

Основания: 4.4 Session & Lobby; NET-TRUST11; NET-REQ04/08.

### 7.14.7. Profile binding (NET-INV07)

Alternatives: A. invite includes relay/STUN/TURN URLs; B. dynamic fallback; C. known profile identifier.

**Принято:** Choose C. profile maps to immutable locally approved discovery/ICE configuration and controlled app namespace/version; no arbitrary URLs, provider credentials, origin, SDK selection or executable input. Same profile revision required on both peers. Unknown/unapproved profile fails preflight before network. A recognized profile is not proof of actual compatibility or provider availability. No approved profile currently; remote design conditional. 7.16 assigns actual release profile IDs; no real value frozen here.

Основания: NET-SIG09/10/20; NET-ICE07/08; NET-LIFE03; NET-TRY01.

### 7.14.8. Canonical parser (NET-INV08)

Alternatives: A. permissive parse, fix case or strip chars; B. unbounded decode; C. strict versioned grammar.

**Принято:** Choose C. Bound raw pasted text to 2048 UTF-8 bytes before URL/token parsing (candidate; no expensive normalization); trim outer ASCII whitespace only, token max133 for RP1; exact segment count, character sets and lengths, strict Base64URL decode/re-encode exactly16/16/32 bytes and reject noncanonical padding bits. No percent decoding of token or case folding, duplicate fields, interior whitespace, extra suffix or unknown version. Profile ID validated against local registry, creator syntax only not proof; verify actual technical root at admission. Return typed errors with no echo of input. No network/SDK call before local preflight and explicit join. 7.21 exact schemas; tests later.

Основания: NET-ID06; NET-TRUST16/20; NET-LIFE03; RFC4648.

### 7.14.9. Link format (NET-INV09)

Alternatives: A. query/path secret; B. external shortening service; C. controlled app URL plus fragment.

**Принято:** Choose C. Compose from configured HTTPS application origin and exact base path (GitHub Pages subpath supported; localhost only dev), append #invite=<canonical token>. No arbitrary redirect, origin copied from user input, query parameters, URL shortener or third-party link generation. Accept full URL pasted only if exact configured origin/path, no userinfo, query or extra fragment params, known invite prefix. Validate raw fragment token without double decoding. Fragment not sent in normal HTTP request, but browser JS/extensions/clipboard/chat/browser history may see it; no secrecy guarantee. Actual production URL not invented or deployed.

Основания: 4.4; NET-TRUST09/18; MDN URI fragment; OWASP URL exposure.

### 7.14.10. Bootstrap and router (NET-INV10)

Alternatives: A. auto join immediately from URL; B. keep secret in router/store; C. narrow boot capture.

**Принято:** Choose C. Before logging, router analytics or route projection, inspect bounded invite fragment in App/Bootstrap-owned entry, parse into transient private join draft, remove fragment via same-origin history.replaceState preserving safe existing navigation state only. Never put token in history.state, query, route params, DOM data attributes or persistent stores. If hash-based router selected, reserve invite fragment parser before router initializes then replace to safe route; exact integration 7.48/50. Opening link shows join draft and explicit user Join action; no automatic networking from unsolicited link, malformed token or preview. If scrub fails, block auto flow, clear private draft and offer manual safe retry; do not claim history removal erases all copies.

Основания: NET-LIFE03; NET-TRUST18; MDN replaceState; 4.4.

### 7.14.11. Clipboard (NET-INV11)

Alternatives: A. automatic clipboard write/read; B. assume copy succeeded; C. explicit copy or manual selection.

**Принято:** Choose C. Copy Code/Copy Link only when invitation currently active and user requests. Use secure-context clipboard API through Core platform tool, await result, show success only on fulfillment, safe failure and manual selection fallback; no clipboard read permission or background clipboard clearing. User can paste code/link from trusted contact. Display/reveal full bearer token only in intentional share area, masked by default candidate; warn anyone with it may request access. No QR or external service required. App receives narrow share projection, not full private binding registry.

Основания: MDN Clipboard.writeText; 4.4; NET-ID19; NET-TRUST11/18.

### 7.14.12. Invitation lifecycle (NET-INV12)

Alternatives: A. reusable invite forever; B. consume at first packet; C. reserve and consume at committed guest admission.

**Принято:** Choose C. Host Session owns draft -> active -> reserved -> consumed/expired/revoked; reserved means bounded candidate in progress, not admitted. At committed guest admission atomically consume first-join invite; do not consume on mere discovery or failed candidate. Release reservation back to active only if owner current, not expired/revoked and guest seat unoccupied. No second admitted guest, no simultaneous invite variants. First join requires creator approval (explicit confirm, bounded candidate reservation; exact handshake and prompt deadline 7.15/17), not merely token knowledge. Host controls admission but not Game permissions. No user confirmation required for this design decision.

Основания: NET-ID07/11/15; NET-TRUST11/12; NET-REQ08/09.

### 7.14.13. Expiry (NET-INV13)

Alternatives: A. guest wall clock decides validity; B. sliding expiry on signaling heartbeat; C. host-owned deadline.

**Принято:** Choose C. Candidate first-join invite lifetime 30min absolute from publication under host monotonic owner, no reset on announce, copy, candidate retry or partial progress. Reserve/commit checks deadline again, at expiry reject incomplete first admission. Consumed invite stays consumed; expiry does not end admitted active run or erase technical room access needed for recovery. Host idle lobby expiry separate 30min candidate from meaningful lobby activity, not transport heartbeat; 7.17 final. Guest token has no trusted expiry field; local parser cannot know remote active status, connection timeout alone not proof expired. Browser suspension may delay enforcement, recheck before mutation on resume, 7.44; no real-time global TTL guarantee.

Основания: NET-LIFE08/09; NET-ID07; NET-TRUST19.

### 7.14.14. Revocation and regeneration (NET-INV14)

Alternatives: A. hide invite and claim password revoked; B. mutate SDK private password; C. explicit new room/session when replacing.

**Принято:** Choose C. Revocation immediately disables new first admission, releases provisional reservation and removes share projection; old token may still allow discovery/technical handshake with existing group and cannot be remotely erased. No supported in-place password/room rotation selected. Before guest admitted, regenerate by explicit close old group/session, wait verified cleanup, create fresh SessionId/BaseRoomId/secret/effective room; preserve safe nonsecret settings draft only. After guest admitted, invite consumed and share disabled; do not rekey active room or terminate healthy peer just to rotate invite. If user needs compromised access invalidated technically, end session and create new one; no seamless migration. Old room may still exist in other clients/relays, but old authority/group no longer admits. 7.15/45 control candidate abuse.

Основания: NET-TRY03/08/10/20; NET-LIFE18/19; NET-ID05/07/16.

### 7.14.15. Lobby replacement (NET-INV15)

Alternatives: A. keep same invitation after guest leaves; B. substitute guest during run; C. fresh explicit session for replacement.

**Принято:** Choose C. Refine NET-ID07: if admitted guest explicitly leaves before start, close this temporary session and offer fresh create with safe settings draft, not reopen consumed invite or recycle seat credentials. If candidate rejected before admission, reservation may release and same unconsumed invitation remain valid until deadline. In active run disconnection retains participant and permits only eligible resume under 7.42; no replacement guest. No automatic rematch/room survival after session end. 7.17/18 describe UX and lifecycle, no new room created without explicit user action.

Основания: NET-ID07/09/16/17; NET-AUTH20; NET-REQ08.

### 7.14.16. Join preflight (NET-INV16)

Alternatives: A. claim lobby joined after token parsed; B. auto join without approval; C. explicit bounded operation.

**Принято:** Choose C. User pastes code or link, parse and validate known profile, show safe join draft, require explicit Join, acquire guest technical group with exact effective ID/password and roles() without self admin. Await actual SDK activation and verify expected creator user credential from observed origin, same context, then restricted RP handshake with creator. Never trust first peer, same name, root string alone or any self-claimed host. No private roster/state/commands before application admission. Guest may cancel; actual errors and timeout separate. Exact admission proof and compatibility 7.15/16.

Основания: NET-ID02/10/14; NET-TRY05/07/09; NET-LIFE03/04/08/10.

### 7.14.17. Recovery isolation (NET-INV17)

Alternatives: A. new guest with old invite can recover; B. use invite secret as proof; C. live-session credential and dedicated resume proof.

**Принято:** Choose C. Keep initial technical password in active session memory as needed for supported same-page rejoin; consumed first-join invite no longer grants membership, but technical rendezvous may still need same password. Recovery requires same verified guest UserId, surviving authority, same session/seat/run and dedicated Resume Secret per NET-ID16, not old invite alone. No share/resume secret in URL or persistent storage; no reload/cross-device recovery. Expiry/revocation of first-admission capability does not automatically invalidate authorized existing recovery unless session ended or explicit policy revokes membership. Exact rebind/rotation and timeout 7.42.

Основания: NET-ID03/16/17; NET-LIFE12; NET-AUTH20.

### 7.14.18. Secret custody (NET-INV18)

Alternatives: A. localStorage/history; B. raw logs; C. private scoped custody.

**Принято:** Choose C. Match Session private owner stores parsed token/password only as needed; Core adapter holds necessary technical option, no generic app store, persisted cache, query, telemetry, crash-report payload, console, raw error or Game DTO. App obtains explicit copy/reveal capability and minimal status; transient input cleared after join/cancel. Do not place secret in SDK signaling plaintext, room base or Nostr topic; SDK encrypts negotiation, presence metadata still visible. No claim JS memory zeroization or deletion from external clipboard/chat. Browser compromised origin/extensions or forwarded invite outside guarantee. Clear refs on owner end, SDK cache audit later.

Основания: NET-ID19; NET-TRY08; NET-SIG06/19; NET-TRUST18.

### 7.14.19. Failure taxonomy (NET-INV19)

Alternatives: A. all errors invalid code; B. claim room absent from timeout; C. phase-specific safe outcomes.

**Принято:** Choose C. Local invalidFormat, unsupportedVersion, unknownProfile, configurationUnavailable and cancelled distinguish from technicalConnectionUnavailable/timeout, expectedAuthorityMismatch, admissionRejected/roomFull/inviteExpired/inviteRevoked only when actual authenticated owner evidence supports, and cleanupPending. No raw token echo, no exact NAT diagnosis, no room-exists oracle from relays. User-friendly status suggests check copied invitation, request fresh invite or retry permitted network only as appropriate. Do not disclose private roster or arbitrary remote error detail before admission. Exact reason schema 7.15/19/49.

Основания: NET-LIFE20; NET-ICE17; NET-TRUST12/16; 4.4.

### 7.14.20. Abuse bounds (NET-INV20)

Alternatives: A. try all room IDs; B. unlimited pending approvals; C. bounded attempt ownership.

**Принято:** Choose C. One active join operation per app, one provisional candidate lease on host under 7.11, finite parse length and admission deadline, no automated room scanning, invite probing, provider retry evasion or repeated copy creates rooms. Existing SDK maxUsers2 distinct credentials, not actual native resource cap; same-user duplicate resource issue remains hard gate, no unsafe ban. Explicit creator rejection releases reservation and limits repeated attempts (exact rates 7.15/46); if cannot bound native resources group fails explicitly. Do not claim strong invite prevents all DoS or forwarding.

Основания: NET-LIFE13/14; NET-TRY09/10; NET-TRUST20; NET-ID15.

### 7.14.21. Closure and ownership (NET-INV21)

Alternatives: A. rely on browser unload; B. close UI only; C. owner-serialized closure.

**Принято:** Choose C. On leave/expiry policy/fatal setup/end, stop admission and share, revoke proof/candidate/queued operations, close current group through 7.11 ownership, preserve cleanup quarantine and stale callback guards. Active match semantic result independent of room closure, no fabricated defeat or hidden Solo conversion. Unload best effort only; remote timeouts handle abrupt disappearance 7.41–44. Game unaware of invite/room. Candidate private Match session invitation/room lifecycle and Core adapter room descriptor; Config profile injection, App safe join/share UI, final tree 7.50.

Основания: NET-LIFE10/18/19; NET-EXEC20; NET-AUTH20; 6.33.

### 7.14.22. Verification and handoff (NET-INV22)

Alternatives: A. assert private secure service works; B. implement now; C. source-verified design and explicit gates.

**Принято:** Choose C. Verify canonical grammar/length, malformed URL/fragment/history, same token via code/link, actual effective SDK root, wrong root/profile/password, reservation races/expiry/revoke/consume, duplicate tabs, cancel and cleanup, surviving page recovery and no Solo network. No production provider approved, runtime/crypto/UX tests not run. 7.15 Admission & Handshake next: precise pre-admission allowlist, creator approval, reservation transaction, commit/ACK and failure. 7.16 profile/compatibility, 7.17 UX, 7.42 recovery, 7.45/46 privacy/security. No actual code/token/links, installs or Blind writes.

Основания: NET-REQ24; NET-ID21; NET-LIFE25; NET-TRY23.

## 4. Invitation grammar and entropy

```text
RP1.<profile>.<session>.<base>.<creator>.<secret>
```

Angle-bracket placeholders are illustrative, not valid token or generated credential.

| Segment | Length (ASCII) | Meaning / validation |
| --- | ---: | --- |
| RP1 | 3 | exact case-sensitive format version |
| profile | 1–16 | lowercase ASCII alnum/hyphen, first alnum, known local immutable profile |
| session | 22 | independent 16 random bytes, canonical Base64URL |
| base | 22 | independent 16 random bytes, canonical Base64URL, no tilde |
| creator | 22 | opaque pinned technical UserId, ASCII Base62, case-sensitive |
| secret | 43 | independent 32 random bytes, canonical Base64URL, SDK password |
| delimiters | 5 | exactly five literal dots |

Total 118–133 ASCII chars, excluding outer whitespace; explicit raw input cap2048 UTF-8 bytes candidate. Validate exact six segments, no percent-encoding or padding, strict decoding and canonical re-encode. Profile revision binding controlled in local registry 7.16. Creator ID syntax not proof of credential ownership; pinned SDK validates actual remote key binding and Match verifies expected root. Core adapter reconstructs effective room using known pinned format (22+1+22=45 chars); creator obtains actual SDK getSelf room ID and validates expected base/root. Do not use base alone or expose SDK parsing in Match. Provider-specific descriptor is opaque outside adapter, invitation format version tied to selected profile; reserve adapter may need new format.

| Material | Entropy / purpose |
| --- | --- |
| SessionId | 128 random bits, application correlation, not secret access proof |
| BaseRoomId | 128 random bits, technical rendezvous, not password |
| Invitation Secret | 256 random bits, independent signaling access |
| Resume Secret | 256 random bits candidate, issued after admission, independent and never in invite |
| Six digits | log2(10^6) = 19.93 bits at uniform distribution |
| Six Base36 chars | log2(36^6) = 31.02 bits at uniform distribution |

Do not add ID entropy to password as a promised security strength; public IDs can be disclosed. No actual RNG invoked or secrets generated. Use Web Crypto secure randomness at implementation, no Math.random/timestamps, exact lengths and collision handling per NET-ID06. Short code needs separate secure resolver/access design or separate full secret; nonbinding UX demo code not adopted. Full code paste/copy and link both supported. Usability tradeoff disclosed; 7.17 review.

```text
<configured HTTPS application URL>#invite=<RP1 token>
```

No actual origin/deployment assumed. Config controls exact origin/base path including static hosting subpath; development localhost explicit separate profile. No query/path token, userinfo, URL shortener, arbitrary external URL or redirect. Parse pasted URL locally only, reject unknown origin/path/query and extra fragment keys. Direct code and link decode to same canonical descriptor; token and link treated as bearer access material. No checksum-as-auth.

## 5. Creation and join

```mermaid
sequenceDiagram
 participant H as Creator Match
 participant C as Core adapter
 participant G as Joining App / Match
 H->>H: preflight approved profile and current operation
 H->>H: allocate SessionId/BaseRoomId/password
 H->>C: acquire technical creator room
 C->>C: ready + getSelf, verify effective root
 C-->>H: current room evidence
 H->>H: publish active invite and deadline
 Note over H,G: user shares full code or link privately
 G->>G: parse locally, scrub fragment, explicit Join
 G->>C: acquire guest technical room (guest-side adapter)
 Note over H,G: discovery, SDK identity handshake
 G->>H: restricted application admission request
 H->>H: reserve eligible guest seat, creator approval
 Note over H,G: exact handshake/commit/ACK 7.15
 H-->>G: committed admission or typed reject
 H->>H: consume invitation only at admission commit
```

Illustrative roles; each browser owns its own Core adapter, not shared native objects. No app state before actual admission. Creator invite only published after current group ready and root evidence, no UI-only success. Candidate allocation does not create Game. Guest checks actual observed creator credential, not first peer or displayed label. Preflight failure no network, cancellation invalidates current operation and releases resource once. Role assignment and authority confirmation separate at 7.18.

## 6. Invitation lifecycle and room closure

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> Active: current room ready and verified
 Draft --> Revoked: setup cancelled or failed
 Active --> Reserved: bounded eligible candidate
 Reserved --> Active: reject/cancel before deadline
 Reserved --> Consumed: committed guest admission
 Active --> Expired: deadline
 Reserved --> Expired: deadline before commit
 Active --> Revoked: explicit close/revoke
 Reserved --> Revoked: revoke or owner ends
 Consumed --> [*]
 Expired --> [*]
 Revoked --> [*]
```

Terminal capability states; room and match lifecycle independent. No reuse after consumed/expired/revoked. Current owner serialized checks; reserve only one provisional candidate, exact admission transaction 7.15. Creator approval required for first admission. At expiry recheck on every admission mutation; deadline candidate30min absolute from publication, no sliding heartbeat reset. Guest token not self-verifiable for current lifetime, authenticated owner rejection only where possible, timeout may mean many causes. Browser suspension may delay timer/clock observations; fail closed on invalid owner/deadline and define resume policy 7.44, no global real-time TTL guarantee. Separate lobby idle30min candidate; actual expiry/closure rules 7.17/18. Consumed invite expiry not active match expiry.

| Action | First-admission capability | Technical group |
| --- | --- | --- |
| Candidate denied/cancelled before commit | may return active if valid | stays if safely owned |
| Guest committed | consumed, share disabled | retained for current session |
| Revoke before admission | revoked, no new admission | close if replacement or no purpose |
| Regenerate before admission | old terminal, fresh invite | close old, verify cleanup, new SessionId/BaseRoomId/password |
| Admitted guest leaves before start | no reopening consumed invite | close session, offer explicit new create |
| Active guest disconnect | no first admission | eligible same-seat resume only |
| End/leave/compromised access requires technical replacement | revoke access | close current owner; new session explicit |

Refines NET-ID07: single guest admission per session; no admitted guest replacement in same session even in lobby baseline. Preserving safe settings draft allowed, no reuse credentials. No in-place SDK password mutation or automatic rekey. Logical revocation cannot remotely erase distributed token or prevent every low-level attempt while room remains. Existing SDK password retained in live memory only as required for current technical recovery, independent Resume Secret proof from NET-ID16. If leaked invite needs technical invalidation, end current session and create fresh room; no seamless active room migration. Actual SDK cleanup and native candidate bounds 7.11/47 remain open. No old group reacquisition while cleanup unresolved.

## 7. Bootstrap, UI and secret custody

```mermaid
flowchart TD
 A[App entry / pasted input] --> B[Bound and parse locally]
 B --> C{Known canonical invite and profile?}
 C -->|no| F[Safe local error; no network]
 C -->|yes| D[Private temporary join draft]
 D --> E[Scrub URL fragment / safe route]
 E --> G{Explicit Join intent?}
 G -->|no| H[Wait or discard draft]
 G -->|yes| I[Match preflight and owned acquisition]
```

Fragment captured before router/analytics/logging. For hash-router deployment reserve entry parser before router consumes fragment, replace to safe same-origin app route, no secret in history.state. If replaceState fails block automatic flow and clear draft, manual safe retry. History replacement is not guaranteed erasure from browser sync, extensions, clipboard or messaging. No external link preview/redirect service. Safe UI displays invite only via intentional copy/reveal area; clipboard write on user action, await fulfillment and handle denial/manual selection. No automatic read/clear or secret echo. Input cleared on join/cancel; private owner keeps necessary technical credential for active recovery. No persistent localStorage/sessionStorage/IndexedDB, router state, telemetry, raw errors or Game DTO. No Nostr cleartext password; visible technical metadata remains per 7.9. Browser compromise and forwarded link outside guarantee.

| Owner | Responsibility |
| --- | --- |
| Config / Bootstrap | approved profiles, origin/base path, narrow entry parser wiring |
| App | explicit create/join/copy/reveal UI and safe feedback |
| Match Session | invite generation, private custody, reservation/expiry/revocation, admission and room ownership |
| Core transport adapter | exact SDK effective room mapping, technical password config and actual group lifecycle |
| Game | no invite, network or room fields |

Candidate responsibilities under match/session/ invitation codec, owner/lifecycle and binding; App entry/share UI; Core existing transport tool and clipboard platform tool. No new root area or dependency edge, no Core->Match/Game/Config; Match uses neutral port, not SDK. Final tree 7.50. No source added.

## 8. Error and verification contracts

| Phase | Safe candidate category |
| --- | --- |
| syntax/size/canonical encoding | invalidFormat |
| unknown version | unsupportedVersion |
| profile missing/unapproved | unknownProfile/configurationUnavailable |
| URL scrub failure | safe local navigation failure |
| explicit cancellation | cancelled |
| technical setup failure/deadline | connectionUnavailable/timeout |
| wrong verified creator | expectedAuthorityMismatch |
| authenticated host rejection | admissionRejected, roomFull, inviteExpired/revoked if supported |
| incomplete resource release | cleanupPending/cleanupFailed |

Do not infer room absence or expiry from generic timeout, reveal private roster or echo token/error payload. Exact public/wire error discriminants later. Creator explicit approval bounded; actual prompt UI and handshake deadline 7.15/17. No automated room enumeration, arbitrary profile fallback or provider cooldown evasion. Same-user duplicate native connections still hard adapter gate; user-wide ban not selective peer kick.

| Scenario | Required later oracle |
| --- | --- |
| create success vs ready failure/cancel | publish only current verified effective room |
| code/link equivalent | same canonical descriptor, no real token logs |
| malformed base64/extra segment/oversized input | fail before acquisition |
| unsupported profile and arbitrary URL | no external connection |
| wrong creator or base-only room | no application admission |
| copied fragment opening, hash router, history denial | scrub or safe failure; no auto join |
| clipboard denied | truthful manual fallback |
| two simultaneous eligible candidates | one reservation, no double seat |
| reject before admission / expiry during reservation | valid active release or terminal expiry |
| successful admission | consume once, no later first join |
| revoke/regenerate | new independent context after verified cleanup |
| guest leaves lobby after commit | close, explicit new session only |
| active disconnect with old invite only | reject recovery without credential/proof |
| valid live page recovery | existing identity/run, dedicated proof and scoped refresh |
| tab reload or lost authority | no implicit recreation/migration |
| metadata/log/route audit | no raw secret in persistent/public surfaces |
| Solo | no invite/room/SDK acquire |

No runtime/UX/security tests performed, 7.51 designs test matrix and 11/13 later evidence. Provider terms/route feasibility and actual SDK resource bounds remain open.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-INVR01 | Room or invite treated as Game identity | Critical | 7.48/50 (11/13 practical where applicable) | dependency/DTO audit |
| NET-INVR02 | Invitation published before actual ready/effective root | Critical | 7.15/17 (11/13 practical where applicable) | create failure and cancellation |
| NET-INVR03 | Guest joins base room instead of effective root room | Critical | 7.15/51 (11/13 practical where applicable) | actual pinned root mapping |
| NET-INVR04 | Creator root string mistaken for verified endpoint/authority | Critical | 7.15/18 (11/13 practical where applicable) | observed credential binding |
| NET-INVR05 | Weak predictable password or reused public ID | Critical | 7.45 (11/13 practical where applicable) | CSPRNG and independent fields |
| NET-INVR06 | Short UI demo code treated as secure standalone credential | Critical | 7.17/45 (11/13 practical where applicable) | full token and entropy review |
| NET-INVR07 | Full code too long for manual UX | High | 7.17/51 (11/13 practical where applicable) | copy/paste usability |
| NET-INVR08 | Malformed or noncanonical token accepted | Critical | 7.21/45 (11/13 practical where applicable) | strict parser fixtures |
| NET-INVR09 | Unbounded paste/decode allocates excess memory | Critical | 7.46 (11/13 practical where applicable) | raw and parsed limits |
| NET-INVR10 | Invite controls arbitrary external URL/profile | Critical | 7.16/45 (11/13 practical where applicable) | known local allowlist |
| NET-INVR11 | Secret in query/path/history/router state/log | Critical | 7.45/48 (11/13 practical where applicable) | URL and state audit |
| NET-INVR12 | Fragment treated as guaranteed secret or erased everywhere | High | 7.45/48 (11/13 practical where applicable) | accurate disclosure |
| NET-INVR13 | Unsolicited link triggers network without join intent | Critical | 7.48/51 (11/13 practical where applicable) | bootstrap preflight/explicit action |
| NET-INVR14 | Clipboard success shown before actual fulfillment | High | 7.17/51 (11/13 practical where applicable) | denied clipboard fixture |
| NET-INVR15 | Concurrent first-admission candidates occupy one seat | Critical | 7.15 (11/13 practical where applicable) | serialized reservation |
| NET-INVR16 | Invite consumed on discovery or failed candidate | Critical | 7.15/17 (11/13 practical where applicable) | commit-only consumption |
| NET-INVR17 | Expired invite admitted by delayed callback | Critical | 7.15/44 (11/13 practical where applicable) | deadline recheck and generation |
| NET-INVR18 | Guest wall clock or timeout treated as authoritative expiry | High | 7.15/46 (11/13 practical where applicable) | truthful error evidence |
| NET-INVR19 | Logical revoke claimed to change SDK password | Critical | 7.45/47 (11/13 practical where applicable) | technical vs application access |
| NET-INVR20 | Regeneration overlaps old group or reuses credentials | Critical | 7.11/44/51 (11/13 practical where applicable) | cleanup gate and fresh context |
| NET-INVR21 | Consumed invite reopens seat after departure | Critical | 7.17/18/42 (11/13 practical where applicable) | fresh session policy |
| NET-INVR22 | Old invite alone restores disconnected participant | Critical | 7.42/45 (11/13 practical where applicable) | dedicated resume proof |
| NET-INVR23 | Initial invite expiry ends valid active match unexpectedly | Critical | 7.18/42/43 (11/13 practical where applicable) | separate capability/run lifetime |
| NET-INVR24 | Private token persisted or leaked via raw error | Critical | 7.45/46 (11/13 practical where applicable) | memory custody/redaction |
| NET-INVR25 | Creator rejection or provider retry abused to grow native peers | Critical | 7.15/46/47 (11/13 practical where applicable) | actual resource bounds |
| NET-INVR26 | No approved signaling/STUN profile for join | Critical | 7.47/52 (11/13 practical where applicable) | qualified providers and actual routes |
| NET-INVR27 | Design examples presented as working invitation or runtime proof | High | 7.51/52 (11/13 practical where applicable) | source/implementation evidence separation |

All open. Prior NET-IDR/TRYR/SIGR/ICER/LIFER and others remain separately tracked. No source audit closes actual security or infrastructure gate.

## 10. Handoff

22 decisions, 27 risk records (22 Critical, 5 High). Selected temporary private room, canonical self-contained RP1 copy/paste code 118–133 chars, fragment link, independent high-entropy secret, one committed guest admission, explicit creator approval, host deadline30min candidate, no in-place rekey, fresh session for replacement, memory-only custody. Tradeoff: not short manual code, invite revocation is logical until technical group closed; active room rekey unsupported. Exact admission/approval/compatibility/rotation protocol, profile approval, runtime/UX/crypto evidence remain open. Next 7.15 — Admission & Handshake. No source, dependency, prototype, actual invite, provider activation, deployment, Blind writes or stage8.
