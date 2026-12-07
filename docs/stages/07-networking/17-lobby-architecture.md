# Rivet Paradox — Lobby Architecture

## 7.17 — Lobby Architecture

**Date:** 2026-12-07.  
**Status:** canonical preparation, revision and readiness design; startup, wire contracts and practical verification open.  
**Baseline:** djakuzi/build-and-break main 2537806c0238351b1ce123be25375701ca803593.  
**Plan:** [Networking plan](00-networking-plan.md); [Execution](05-network-execution-architecture.md); [Lifecycle](11-connection-lifecycle.md); [Delivery](12-transport-delivery-and-backpressure.md); [Identity](13-network-identity.md); [Invitation](14-room-and-invitation-architecture.md); [Admission](15-admission-and-handshake.md); [Compatibility](16-compatibility-architecture.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Reviewed RP [4.4 Session & Lobby UX](../04-ui-ux/04-session-and-lobby.md), [2.14 Modes](../02-game-design/14-game-modes.md), [2.17 MVP](../02-game-design/17-mvp.md), [6.23 Environment/Modes/Resources](../06-architecture/23-environment-modes-and-resources.md), [6.33 Match and Session](../06-architecture/33-match-and-session-architecture.md), 7.5/12/14/15/16 and plan. 4.4 explicitly says both participants must reconfirm meaningful settings changes; wireframe always-ready creator and reset of guest only are illustrative simplifications, not adopted rules. RP-01 and sample code are not final authored content. MVP modes and resource policies GD-MVP15/16, exact balance and phase durations remain unapproved. No Game creation required for lobby.

Blind [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) separates lobby from Match, sends prepared roster/parameters to Match and proposes return to original lobby. Actual lobby is UI prototype and network/Match unimplemented. Adopt separation, not persistent lobby/return behavior: RP 7.14 chooses single guest admission and fresh session after terminal departure. This is project-specific design; no external service research or activation needed. No runtime tests, actual preset content, provider approval, source or dependency changes.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-LOB01 | Canonical ownership | One Host Session owns the lobby |
| NET-LOB02 | Lifecycle axes | Separate lobby phase, admission, connection and start |
| NET-LOB03 | Roster model | Exactly two named seats, fixed membership |
| NET-LOB04 | Permissions | Explicit owner/seat action matrix |
| NET-LOB05 | Host local preparation route | Session intent port before Player Match exists |
| NET-LOB06 | Configuration scope | Preset-first bounded semantic settings |
| NET-LOB07 | Normalization and validation | Commit only Game-approved normalized configuration |
| NET-LOB08 | Revision model | Independent monotonic roster, config, lobby and readiness epoch |
| NET-LOB09 | Readiness contract | Explicit both-seat Ready bound to consent context |
| NET-LOB10 | Readiness invalidation | Reset both on meaningful changes or loss of eligibility |
| NET-LOB11 | Lobby synchronization | Full compact authorized baseline, no delta or SDK state |
| NET-LOB12 | Baseline validation and acknowledgement | Guest validates locally then confirms applied view |
| NET-LOB13 | Action results and idempotency | Set desired Ready, not toggle; exact request outcomes |
| NET-LOB14 | Start eligibility | Derived owner predicate, no UI-only success |
| NET-LOB15 | Race policy | Serialized mutations and explicit start lock |
| NET-LOB16 | Interruption in lobby | No replacement guest or run recovery before run |
| NET-LOB17 | Idle and invite expiry | Finite private lobby lifetime, no heartbeat extension |
| NET-LOB18 | Names and approval UI | Explicit safe candidate prompt, label not authentication |
| NET-LOB19 | Protocol classes and bounds | Small control/state traffic, bounded resync |
| NET-LOB20 | App projection and lifecycle | Pending intent and canonical facts separate |
| NET-LOB21 | Diagnostics and verification | Record explicit facts without secrets |

## 3. Decisions

### 7.17.1. Canonical ownership (NET-LOB01)

**Принято:** Reject distributed SDK state, App-owned state and Game lobby. Host Session owns temporary roster, allowed settings, readiness, lifecycle and immutable public projections; Guest is a validating replica. Creator authority over preparation distinct from future Full Game authority and domain permissions. Solo bypasses room/lobby/protocol. No Game instance or physics world required to edit lobby; pure semantic validation through approved Game contract.

Основания: 6.33; 4.4 Session UX; NET-ADM21; NET-EXEC08.

### 7.17.2. Lifecycle axes (NET-LOB02)

**Принято:** Host lobby waiting/open after current verified room, reserving candidate per 7.15, admitted unobserved, synchronizing, preparing/eligible, startLocked, closing/closed; do not make all observations one enum. Canonical phase baseline open/startLocked/closing/closed; occupancy, observed membership, config agreement, connection and readiness orthogonal. App derives waiting, approving, syncing, ready and interrupted status truthfully. No Game mode preparation phase in lobby. StartLocked not active Game; 7.18 owns start transaction.

Основания: NET-INV02/12; NET-ADM09/10; NET-LIFE05/06; 6.23/33.

### 7.17.3. Roster model (NET-LOB03)

**Принято:** Creator seat exists only after valid room initialization and local capability, guest absent/reserved/committed separate. Candidate never included in admitted roster; host may see bounded approval prompt separately. Committed guest membership per NET-ADM09, no second guest, replacement, spectator or arbitrary team choice. Public roster has bounded seat, validated label, current preparation status and permitted connection/readiness facts, not raw user/peer refs, endpoint refs, credentials, resume proof or hidden Game facts. ParticipantId assigned later from Game semantic roster. Guest sees roster only after AdmissionObserved. Creator and guest labels may be equal.

Основания: NET-ID07/08/11/15/18; NET-INV15; NET-ADM05/09/10.

### 7.17.4. Permissions (NET-LOB04)

**Принято:** Creator may edit allowed settings, approve/deny candidate, revoke/regenerate unused invitation, explicitly Ready/Unready own seat and request Start/CancelStart/Leave. Guest may Ready/Unready own seat, leave and request current authorized lobby baseline/status. No guest settings write, change other Ready, direct Start, kick, arbitrary side assignment or Game mutation. No creator set-other-ready or grant gameplay advantage. Admission owner controls candidate prompt, not ordinary roster command. Role from observed binding, not payload. Creator and guest both use same semantic validation for equivalent own-seat intent.

Основания: 4.4; NET-TRUST13/15; NET-ID14; NET-ADM07/20/21.

### 7.17.5. Host local preparation route (NET-LOB05)

**Принято:** Preserve NET-EXEC05/16: gameplay host Player Match uses encoded Local Transport during run preparation. Lobby creator App uses narrow local Session intent port, trusted composed creator capability and same session command validator/owner dispatcher as guest for shared actions, deferred owner processing, no direct App store write and no Full Game/runner. This is a preparation-local command route, not a bypass of gameplay transport; no fabricated SDK credential or wire receive claim. Host local pair created during start per 7.5/7.18, bound then and ownership explicit. No network in Solo.

Основания: NET-EXEC05/08/11/16; NET-ID12; NET-ADM20; 6.33.

### 7.17.6. Configuration scope (NET-LOB06)

**Принято:** Baseline mode switch Sandbox or Battle Arena 1v1; use compatible authored world/mode definition refs and approved rule preset, fixed shared participant count2. Testing Facility candidate; UI RP-01 not final world ID. Sandbox uses unlimited construction policy, Arena equal finite construction budget per player (not energy/currency); no arbitrary numeric balance, map geometry, seed or solver editor in MVP. Expose budget/duration or gameplay toggles only as Game-validated predefined options if actual definitions support; exact content values later, no placeholder real definitions. Public settings show effective values relevant to consent; physics/tick/substeps from immutable compatible defaults, not freely editable. World/mode compatibility required. Cosmetic local settings not session settings.

Основания: GD-MVP15/16; 2.14; 4.4; 6.10/12/23; NET-COMP17.

### 7.17.7. Normalization and validation (NET-LOB07)

**Принято:** Creator edits local draft, submits explicit setting intent with expected config revision. Session validates allowed action/shape/bounds, invokes pure approved Game semantic normalization/validation (no live Game), resolves exact public definitions/defaults and calculates canonical publicConfigDigest outside Game. Hash async work staged under generation/expected revision; final owner commit rechecks current phase/revision/roster/context. No awaiting inside mutation, no arbitrary callbacks or remote content import. Failure leaves canonical state unchanged and shows safe reason. If normalized semantic data unchanged no revision bump or readiness reset; no hidden normalization of meaningful values. Hidden seed/private scenario not in shared digest; meaningful internal rule change still invalidates readiness and must disclose consent-relevant public facts or fail safe.

Основания: NET-COMP12/13/17/18; 6.10/23/33.

### 7.17.8. Revision model (NET-LOB08)

**Принято:** Host owns positive safe integer configRevision (normalized semantic settings), rosterRevision (committed membership/label/current binding identity), lobbyRevision (any public canonical projection change), readinessEpoch (freshness fence on eligibility invalidation, even when config/roster unchanged). Initialize current owner values explicitly, never wrap/reuse; overflow close/recreate. Revision scopes SessionId, no wall clock. Config/roster change increments own revision and lobby revision once in atomic transition; readiness reset increments epoch and same lobby revision. Ready changes only lobby revision, not config/roster/epoch. Observed transport loss/recovery, aborted start invalidate epoch when eligibility lost; avoid double increments for identical observation. Exact binding generation independent.

Основания: NET-COMP17; NET-ID13; NET-ADM09; NET-LIFE09/12.

### 7.17.9. Readiness contract (NET-LOB09)

**Принято:** Initial both false, including creator. Each Ready intent includes desired boolean, exact configRevision/publicConfigDigest/rosterRevision/readinessEpoch and own current binding generation (creator pre-run local membership generation), independent request ID. Guest needs valid current baseline; host derives seat from actual route; explicit local creator intent. Host checks current eligible binding, committed/observed membership, valid settings, current compatibility and no lock. Ready true confirms lobby configuration only, not loaded assets, initial ParticipantState or Game Arena ready. Unready explicit; no automatic ready from connect, ACK, repeated snapshot or UI default. Store accepted confirmation tuple, derive ready only if still exact current context and eligibility.

Основания: 4.4; NET-REQ09; NET-COMP17; NET-ADM10; 6.23/33.

### 7.17.10. Readiness invalidation (NET-LOB10)

**Принято:** Any normalized config change, committed roster change, binding replacement, loss of required current technical eligibility, compatibility invalidation, or cancelled/failed start eligible for safe lobby return resets both confirmations and advances readinessEpoch. No reset for local cosmetic preference, copy invite, duplicate status/ACK, unchanged canonical settings, or ordinary lobbyRevision changes due solely to other seat Ready. Config A→B→A still new revision. During interruption retain last snapshot marked stale; never re-enable Ready on transport open alone. Rebaseline on same eligible context and both explicitly confirm again. No stale request from old epoch can recreate ready.

Основания: NET-COMP17; NET-ID17; NET-LIFE11/12; NET-ADM21.

### 7.17.11. Lobby synchronization (NET-LOB11)

**Принято:** Host emits complete bounded LobbySnapshot on first AdmissionObserved, canonical public change and eligible resync request. Fixed roster2 and bounded settings/labels; candidate <=4KiB encoded including envelope, within ordinary8KiB cap, verify maximal schema 7.20/21. No bulk or per-frame updates, no makeState/LWW/distributed roster. Snapshots immutable, include SessionId, lobbyRevision, config/roster/epoch and authorized config digest, seats and readiness facts, phase; per-recipient context bound outside payload as protocol requires. No secret/invite/raw technical evidence in guest projection. Full replacement only after validation; never merge unknown stale settings. Unsent independent snapshots may coalesce only preserving causal dependencies and separate mandatory receipts; never coalesce accepted work. No cadence guarantee.

Основания: NET-ADM10; NET-DEL03/04/09/15; NET-COMP17; NET-TRY11.

### 7.17.12. Baseline validation and acknowledgement (NET-LOB12)

**Принято:** Guest checks expected authority credential/current binding/session, exact compatible definitions, bounded shape, nondecreasing revision and digest recomputed from normalized public config; atomic replace current owned view. Duplicate exact revision/content idempotent, same revision conflicting content protocol fault, stale revision ignored/rejected without rollback. Full baseline allows newer revision gaps if no required semantic event lost; action outcomes separate. Send LobbyObserved with exact applied lobbyRevision and config/roster/epoch/digest context; host tracks observed evidence privately without advancing lobbyRevision (avoid ACK loop). Initial baseline validated+observed before guest becomes eligible for Ready at host; Ready request references observed context, ACK and Ready ordering causal. Later Ready does not require ACK of every other-seat Ready revision; require observed current consent tuple. Start barrier separately confirms frozen agreement. If validation fails retain stale view and block intents, bounded resync or close.

Основания: NET-ADM10; NET-COMP12/17; NET-DEL04/15; NET-ID14.

### 7.17.13. Action results and idempotency (NET-LOB13)

**Принято:** Ready/Unready uses desired value not toggle, one outstanding mutable intent per seat/stream baseline; UI shows pending until authoritative result/view, no optimistic canonical change. Host serializes ordered current intents, dedup by session/binding generation/request ID and canonical fields; duplicate same request returns immutable result without revision bump, conflict faults. Config edit expected revision compare-and-set, stale reject with current baseline/status. Candidate bounded ledger 16 recent results per seat, no reuse of request ID, exact retention/sequence and unknown outcomes 7.22/23/24; eviction must not permit stale replay (retain high-water under exact ordered sequence contract). On timeout query same request/status, not new toggle, not infer failure. Separate action result from snapshot/transport receipt; accepted unchanged is no-op result. No app state change via ACK alone.

Основания: NET-DEL02/04/15; NET-PR15; NET-ADM11; NET-COMP17.

### 7.17.14. Start eligibility (NET-LOB14)

**Принято:** Eligible only canonical open/current owner, creator + admitted guest with observed admission and current baseline consent, live eligible binding and compatible profile/manifest, valid normalized config, both explicit current ready confirmations, no pending candidate/config mutation or unresolved mandatory control fault. Host checks again when Start intent processed. Start request includes exact config/roster/epoch/digest/compatibility context; compare and freeze immutable start candidate at owner boundary, change phase to startLocked and publish. No first tick/Game creation as side effect of predicate; 7.18 allocates RunId/AuthorityId/resources and activation barriers. Guest cannot start; readiness not guarantee start success. Local button mirrors derived eligibility with stale/pending status.

Основания: NET-REQ09; NET-COMP18; NET-ADM21; NET-EXEC16; 6.33.

### 7.17.15. Race policy (NET-LOB15)

**Принято:** Process validated intents and async completions in single owner queue at safe boundary; no reentrancy or await within commit. Config edit vs Ready: first committed transition determines context; change resets earlier confirmation, stale Ready rejected. Ready vs Start: Start checks actual current tuple, no automatic start on second ready. Edit after lock rejected (must explicitly cancel and return if 7.18 safe); Unready during lock maps to cancel-start intent, not ordinary mutation, until activation decision; exact cancellation window 7.18. Disconnect/close invalidates start candidate before activation, no resurrection by late prepare/hash completion. No final activation ordering promise beyond handoff.

Основания: NET-LIFE02/09/10; NET-EXEC17; NET-COMP17/18; NET-DEL04.

### 7.17.16. Interruption in lobby (NET-LOB16)

**Принято:** For established lobby after baseline observed, transient same-context interruption within 7.11 technical window: mark stale, clear both ready/advance epoch, block settings/start/ready on interrupted context, allow explicit leave; same verified route recovery triggers authorized baseline revalidation/observation then re-enable preparation. If terminal endpoint loss/replacement before start, close temporary session (consumed invite, no replacement or new endpoint resume baseline). Initial unresolved admission/baseline follows 7.15 close policy; no restore from invitation. Active run recovery separate 7.42. If loss during startLocked, cancel/close as 7.18 dictates, no fabricated Game result. Creator loss closes session, no promotion. Guest stale view not authoritative.

Основания: NET-INV15/17; NET-ADM12; NET-LIFE11/12; NET-AUTH20.

### 7.17.17. Idle and invite expiry (NET-LOB17)

**Принято:** Candidate lobby idle timeout30min since publication or last meaningful committed preparation activity (actual membership, config, readiness change, explicit start lock/cancel return); duplicate/no-op requests, copy, heartbeat, resync and technical traffic do not renew. First invitation lifetime independently absolute30min from publication. Empty lobby with expired/revoked invite closes if no eligible current candidate; regeneration explicit fresh session after cleanup. After consumed invite, expiry alone does not close admitted lobby, idle deadline still applies. StartLocked uses separate finite startup deadline 7.18, no idle expiry interfering with active run. Recheck monotonic deadlines after suspension, safe close/cleanup. Values candidates, possible denial of service through malicious toggles considered 7.46; no automatic global lifetime guarantee.

Основания: NET-INV13/14/15; NET-LIFE08/09; NET-ADM13.

### 7.17.18. Names and approval UI (NET-LOB18)

**Принято:** Apply NET-ID18 candidate NFC/trim, 1–32 Unicode code points <=128 UTF-8 bytes, reject disallowed controls/bidi override, render text not HTML; duplicates allowed. Freeze label after committed admission for MVP (creator chooses before publish, guest in Hello), avoids roster edit races; no account, cross-session identity or rename feature promised. Candidate prompt shows safe label, explicit accept/deny bound to txn, deadline candidate20s from 7.15, expired/stale prompt cannot mutate. Empty/occupied slot, pending approval, ready, not ready, synchronizing and interrupted statuses distinct; no raw credential/secret display. Copy invite only active from 7.14. Exact UX usability later.

Основания: 4.4; NET-ID18/19; NET-INV11/12; NET-ADM07/13.

### 7.17.19. Protocol classes and bounds (NET-LOB19)

**Принято:** Candidate LobbySnapshot/Observed, ReadyIntent, LobbyActionResult, LobbyResyncRequest, session closing/start-intent control; exact directions §5, final registry7.19–24. P0 lifecycle/observed/resync and mandatory control, P1 nonreplaceable ready/result, P3 independent full projection; causal eligibility before priority. Creator-only ConfigEdit/Start intents local Session port, not remotely exposed request to grant creator privilege. Candidate snapshot cap4KiB, ordinary cap8KiB, max one pending latest unpublished snapshot per recipient and one in-flight SDK call per endpoint. Initial/resync observation window5s candidate, <=2 exact retries at1s/2s within deadline; if cannot establish required baseline close, no repeat admission. Resync request rate candidate1/s burst2 and max3 per10s, no unbounded response amplification; actual queue accounting 7.24/46/47. No arbitrary gameplay/bulk in lobby.

Основания: NET-DEL03/06/08/09/15; NET-ADM10/16; NET-LIFE15.

### 7.17.20. App projection and lifecycle (NET-LOB20)

**Принято:** App reads purpose-specific immutable LobbyView, local form draft/pending intent/connection and error overlay separate from canonical snapshot; no SDK/native refs or secret registry. Creator controls visible only if actual current eligibility, guest Ready disabled until valid baseline, both Ready flags canonical, Start disabled when not eligible or pending; no fabricated success from button. User can cancel/leave; stop admissions, invalidate generation, revoke share/proof and release group once using cleanup quarantine. Session ended no auto new room, rematch or return after run; safe settings draft may be retained nonsecret. No gameplay state/command/result until run active.

Основания: 6.33/35; NET-INV21; NET-LIFE18/19; NET-ADM21.

### 7.17.21. Diagnostics and verification (NET-LOB21)

**Принято:** Record phase/revision/epoch and safe reason, durations, stale/rejected/duplicate intent counts, snapshot/resync counts, actual context/cleanup observations under bounded local aliases. Unknown distinct from zero; no raw invite/label/credential/hash inputs/private values or untrusted error details in default diagnostics. Test exact projection privacy, race permutations, baseline mismatch, lost receipt, config ABA, epoch fence, idle, transient/replacement and no Game creation/Solo networking. No runtime tests, actual provider approval or final schema/balance. Handoff 7.18 start transaction, exact wire7.19–24; no new areas/deps/code/Blind writes.

Основания: NET-REQ24; NET-TR21; NET-ADM23; NET-COMP23.

## 4. Canonical state and permissions

Conceptual host owner data (not wire schema or production code):
```ts
interface iLobbyConsentContext {
  readonly configRevision: number;
  readonly rosterRevision: number;
  readonly readinessEpoch: number;
  readonly publicConfigDigest: tDigest;
}
interface iLobbySnapshot {
  readonly sessionId: tSessionId;
  readonly lobbyRevision: number;
  readonly phase: 'open' | 'startLocked' | 'closing';
  readonly consent: iLobbyConsentContext;
  readonly configuration: tPublicLobbyConfig;
  readonly seats: readonly iPublicLobbySeat[];
}
```
Exactly two seat positions, creator and guest, with explicit empty guest state. Internal pending candidate, actual verified bindings, private proof, invitation and action ledger not DTO fields. Public seat label and safe membership/connection/ready facts only; no ParticipantId until Game preparation. Configuration is authorized normalized data, not raw Game internal config or unrestricted plugin. Per-recipient projection and context outside this sketch; final schema7.20/49. No closed lobby snapshot implies remote receipt; close status best effort.

| Action | Creator | Guest |
| --- | --- | --- |
| Approve/deny provisional candidate | current txn only | no |
| Copy/revoke unused invitation | yes while eligible | no |
| Edit approved preset/settings | current open context | no |
| Confirm own Ready/Unready | yes | yes after baseline |
| Confirm other seat Ready | no | no |
| Request current snapshot/result | local read | bounded authorized request |
| Request start | exact eligible context | no |
| Cancel preparation | owner; 7.18 | own unready/leave requests under 7.18 |
| Leave | close session | close temporary session before run |
| Assign domain permissions or mutate Game | no | no |

Creator App uses narrow local Session intent port before Player Match exists, same owner dispatcher/semantic checks for shared lobby actions. No direct state writes or remote claimed creator privilege. Explicit local preparation exception to encoded player-runtime path: 7.5 local pair and common protocol remain required during run preparation/gameplay. No Game creation or loopback requirement for Solo.

| Configuration dimension | Baseline selection |
| --- | --- |
| Mode | Sandbox or Battle Arena 1v1 |
| World | compatible approved authored world/preset (Testing Facility candidate, RP-01 illustration) |
| Count | two semantic participants, no spectator/bot |
| Sandbox resource policy | unlimited construction, ordinary permissions and energy still apply |
| Arena resource policy | equal finite construction budget per side/player as Game definition permits |
| Phase durations, construction permissions, equipment | effective approved preset values; not invented numeric balance |
| Physics | compatible immutable defaults and validated settings, not free-form editor |
| Local graphics, input, audio, language | not canonical lobby config |

Initial UX candidate Sandbox preset; actual normalized defaults resolved from Game definitions. Creator may choose other approved preset. No arbitrary world import, solver tuning, hidden player advantage, custom scripts or unapproved rule mix. Pure Game validation before live Game creation; exact public configuration fields 7.18/49 and content design later. Meaningful private rule/config change cannot secretly preserve consent.

## 5. Synchronization and action candidates

```mermaid
sequenceDiagram
 participant H as Host Session
 participant G as Guest Match
 H-->>G: LobbySnapshot after AdmissionObserved
 G->>G: validate compatible config and atomically replace
 G->>H: LobbyObserved exact consent context
 G->>H: ReadyIntent desired=true and current tuple
 H->>H: validate observed origin and commit once
 H-->>G: LobbyActionResult
 H-->>G: newer complete LobbySnapshot
 G->>H: LobbyObserved
 Note over H,G: creator explicitly confirms own Ready via local Session port
 Note over H,G: no automatic start; creator request and 7.18 barrier
```

| Candidate message | Direction | Class / semantics |
| --- | --- | --- |
| LobbySnapshot | host→guest | P3 independent complete projection; mandatory initial baseline dependency |
| LobbyObserved | guest→host | P0 applied evidence; exact revision/consent, no ACK loop |
| ReadyIntent | guest→host | P1 desired boolean, request ID, binding and consent tuple |
| LobbyActionResult | host→guest | P1 immutable outcome tied request; not implied by snapshot |
| LobbyResyncRequest | guest→host | P0 bounded current context |
| LobbyActionStatusRequest | guest→host | P0 bounded exact existing request, no new action |
| SessionClosing | host→guest | P0 lifecycle evidence; best effort, no invented result |
| ConfigEdit / StartRequest | creator local→Session | local owner intents, not remotely authorized creator operations |

Names/classes candidate, final registry 7.19–24; no remote gameplay/bulk in lobby. Host publishes after AdmissionObserved and canonical public changes; snapshot <=4KiB incl envelope candidate. No Delta or SDK makeState. Validate known fields, current creator, context, monotonic revision, locally normalized config digest and permitted definitions. Exact duplicate no-op, conflicting same revision fault, older stale; full snapshot gaps allowed if independent and no required receipt/dependency skipped. Before first baseline observed host blocks guest Ready; thereafter observation of current consent tuple sufficient, do not require ACK of every Ready-only snapshot. Observation changes private ledger, not LobbyRevision. Keep last coherent view stale on failure, bounded rebaseline/close. Pending latest unpublished independent snapshot may coalesce; mandatory receipts remain separate and accepted bytes never recalled.

## 6. Revision and readiness invariants

| Counter | Advances when | Does not advance for |
| --- | --- | --- |
| ConfigRevision | normalized effective semantic config changes | same normalized config, local cosmetics |
| RosterRevision | membership or current binding identity changes | duplicate admission receipt, ordinary Ready |
| ReadinessEpoch | eligibility/consent invalidated | ordinary valid Ready/Unready, duplicate observation |
| LobbyRevision | canonical public projection changes | private observation ACK, no-op |
| ConnectionGeneration | committed binding replacement/fence per 7.13 | merely Ready or config edit |

Host initializes explicit positive safe counters; scope SessionId, no reuse or wrap. One atomic transition for related revisions and resets. Example:
| Operation | Config | Roster | Epoch | Lobby | Creator / guest Ready |
| --- | ---: | ---: | ---: | ---: | --- |
| established observed lobby A | 1 | 2 | 2 | 3 | false / false |
| creator Ready | 1 | 2 | 2 | 4 | true / false |
| guest Ready | 1 | 2 | 2 | 5 | true / true |
| creator changes A to B | 2 | 2 | 3 | 6 | false / false |
| creator restores B to A | 3 | 2 | 4 | 7 | false / false |
| old Ready for revision1 | 3 | 2 | 4 | 7 | rejected, unchanged |
| same-context technical interruption | 3 | 2 | 5 | 8 | false / false |

Illustrative numbers, not actual runtime state. ReadinessEpoch additionally fences delayed Ready after interruption when config/roster/generation unchanged. Recovery requires same eligible native context, new observation and explicit both Ready. Do not reset epoch for ordinary other-seat Ready; no infinite readiness reset. Initial both false; host never automatically ready. Accepted Ready binds exact configRevision, rosterRevision, readinessEpoch, publicConfigDigest, own current binding generation and compatible Session context. No automatic Game readiness, resource readiness or Arena phase readiness.

One owner-serialized command queue, generation guard before mutation, staged async hash/normalize results rechecked against expected phase/revision/roster. Compare-and-set config edit; stale rejects, no partial canonical write. No await/callback in commit. Set desired ready boolean not toggle; duplicate exact request returns prior immutable result, conflicting same ID fault. Candidate one outstanding mutable intent per seat/stream and 16 recent outcomes per seat, bounded replay fence/high-water under final 7.22/23 contract. Never evict in way that permits stale side effect; unknown outcome query same request, no new blind toggle. Local App pending separate from canonical result.

## 7. Start gate and race handling

```mermaid
flowchart TD
 A[Current open Host Session] --> B{Two committed and observed eligible seats?}
 B -->|no| W[Not eligible]
 B -->|yes| C{Current compatible config and baseline consent?}
 C -->|no| W
 C -->|yes| D{Both current explicit Ready?}
 D -->|no| W
 D -->|yes| E{No pending conflicting mutation or mandatory fault?}
 E -->|no| W
 E -->|yes| F[Start available]
 F --> G[Explicit creator Start request]
 G --> H[Owner recheck and freeze exact context]
 H --> I[StartLocked; 7.18 preparation and activation]
```

Derived predicate, not guarantee of assets/Game/start success. Freeze roster/config/digest/epoch/agreement and current bindings under one owner transition. 7.18 allocates run/authority, validates actual resources and initial state, establishes barriers. No first tick from lobby. Lobby lifecycle projection:
```mermaid
stateDiagram-v2
 [*] --> open
 open --> startLocked
 open --> closing
 startLocked --> open
 startLocked --> closing
 startLocked --> transferred
 closing --> closed
 closed --> [*]
 transferred --> [*]
```
Static graph check 5 reachable states, 6 permitted edges. Transferred means lobby preparation handed to active run at later 7.18 boundary, not new concurrent Session. Return startLocked→open only if 7.18 establishes safe preactivation cancellation with same valid session; reset readiness/epoch, no silent automatic restart. Closing invalidates pending owner work. Occupancy/admission, transport and readiness independent axes.

| Race | Required owner outcome |
| --- | --- |
| Ready then config edit | accepted Ready invalidated by committed edit |
| config edit then old Ready | stale consent rejected |
| async hash resolves after other edit/close | discard stale candidate |
| second Ready then Start | owner rechecks current eligibility |
| Unready before Start lock | no start |
| edit after Start lock | reject; explicit cancel first if supported |
| Unready while startLocked | cancel-start request, exact 7.18 preactivation policy |
| disconnect/leave during preparation | invalidate candidate before activation or later run interruption as actual boundary |
| duplicate Start | same current transaction/status, no second run (7.18) |

## 8. Failure, budgets and ownership

Established lobby same-context transient interruption: clear both Ready, advance epoch, mark stale; block preparation mutations requiring eligible route, permit leave. Rebaseline and observe same proven route before fresh Ready. Terminal endpoint loss/replacement before start closes consumed session, no new guest or recovery branch without run. Unfinished initial admission/baseline unresolved -> close consumed temporary session per 7.15. Creator loss no promotion. Active-run recovery 7.42 separate. No synthetic winner or Solo conversion.

| Candidate policy | Limit |
| --- | --- |
| Invitation first admission | 30 min absolute, 7.14 |
| Lobby idle | 30 min since meaningful committed preparation activity |
| Creator approval | 20 s within 45 s admission, 7.15 |
| LobbySnapshot encoded | <=4KiB incl envelope, within 8KiB ordinary |
| Initial/resync observation | 5 s absolute, <=2 exact retries at1s/2s |
| Resync requests | 1/s refill, burst2, max3 in any10s |
| Unpublished latest full view | <=1 per recipient |
| Mutable intent | <=1 outstanding per seat/stream candidate |
| Recent action outcomes | 16 per seat candidate, actual retention/replay fence 7.23 |

Numbers candidate, no runtime guarantee. Meaningful committed membership/config/readiness/start-lock or safe cancel return refresh idle, not duplicate/no-op, copy, ACK, resync, heartbeats or native traffic. Empty lobby with expired/revoked invite closes; consumed invite expiry does not end admitted lobby, idle deadline still applies. StartLocked uses separate bounded startup deadline; active run not lobby idle. Recheck deadlines after suspension, do not pretend real-time global expiry. Abuse by repeated meaningful toggles considered 7.46. No unapproved provider fallback. Use shared 7.12 queues and actual SDK limits, no extra unbounded memory or producer. Resync failure no re-admission.

| Owner | Responsibility |
| --- | --- |
| Match Session | canonical state, normalized commit, current roster/ready, eligibility, lifecycle |
| Match Protocol | bounded phase/direction/context validation, message scheduling/results |
| Game | pure semantic config validation/definitions; later actual run only |
| Core | neutral transport/capacity/crypto/platform and actual cleanup |
| App | local drafts/pending state, approval and safe roster/settings/Ready/start/leave projection |
| Bootstrap/Config | controlled factories/profiles and policy injection |

Creator selects label before publication, guest Hello; freeze after admission for MVP. NFC trim 1–32 code points <=128 UTF-8 bytes, safe text, duplicate allowed. Explicit transaction-scoped approval prompt, no identity proof by label. No raw technical credentials or invite in guest view, no secret/log/hash inputs in diagnostics. Explicit copy/reveal only active invite. App never sets canonical Ready based on click or SDK ready. Candidate match/session/ lobby owner/settings/readiness and match/protocol/ handlers, App read models; no new root area/import edge, exact tree7.50. No code scaffolds or Game creation. Leave invalidates owner and closes leases under 7.11 quarantine, no automatic rematch.

## 9. Verification matrix

| Scenario | Required later oracle |
| --- | --- |
| room ready without admitted guest | creator only, no Start |
| candidate approval / commit unobserved | no normal guest lobby controls |
| valid initial baseline and observation | guest eligible only with current context |
| creator never clicked Ready | Start unavailable even if guest ready |
| guest tries edit/other Ready/start | reject without canonical mutation |
| invalid or unchanged settings | reject or no-op, no false reset |
| actual config change / ABA | both reset, stale revision rejected |
| same context disconnect / resume | readiness epoch fence, rebaseline |
| stale hash/approval after close | no mutation |
| out-of-order/conflicting snapshots | stale ignored or fault, no rollback |
| duplicate Ready/timeout | same result or unknown, no toggle/replay |
| resync flood and max valid snapshot | bounded bytes/tasks, no private scope |
| start/edit/unready/disconnect permutations | one frozen context or explicit rejection/cancel |
| expired unused vs consumed invite | distinct lifetime, no reopening |
| terminal lobby peer replacement | close, new session explicit |
| duplicate display label or markup | safe text, no authorization by label |
| local preference change | no shared consent change |
| Solo | no lobby/SDK/transport creation |
| Game factory and runner spies | no live simulation before start gates |

Static graph only, no runtime tests. 7.51 full test matrix, 7.47 actual limits/UX/network, 11/13 implementation evidence.

## 10. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-LOBR01 | App or SDK state becomes canonical lobby | Critical | 7.48/50 (11/13 practical where applicable) | single owner and no SDK LWW |
| NET-LOBR02 | Provisional candidate treated as admitted roster | Critical | 7.15/51 (11/13 practical where applicable) | admission observation gate |
| NET-LOBR03 | Creator or guest writes other seat Ready | Critical | 7.20/45 (11/13 practical where applicable) | observed origin permission |
| NET-LOBR04 | Local preparation path becomes gameplay bypass | Critical | 7.18/27/48 (11/13 practical where applicable) | separate Session port and runtime Local Transport |
| NET-LOBR05 | Lobby allocates Full Game or physics before start | Critical | 7.18/48 (11/13 practical where applicable) | factory spy |
| NET-LOBR06 | Invalid preset or arbitrary physics values accepted | Critical | 7.18/21 (11/13 practical where applicable) | Game normalization and allowlist |
| NET-LOBR07 | Hash completion after stale edit or owner close commits | Critical | 7.44/51 (11/13 practical where applicable) | expected revision/generation recheck |
| NET-LOBR08 | Config/roster/lobby revisions confused | Critical | 7.22/49 (11/13 practical where applicable) | independent counter invariants |
| NET-LOBR09 | Creator automatically ready or SDK peerJoin sets ready | Critical | 7.18/51 (11/13 practical where applicable) | explicit both-seat confirmation |
| NET-LOBR10 | Config A-B-A reactivates old Ready | Critical | 7.18/51 (11/13 practical where applicable) | revision ABA fixture |
| NET-LOBR11 | Same-context recovery accepts queued old Ready | Critical | 7.42/51 (11/13 practical where applicable) | readiness epoch fence |
| NET-LOBR12 | Ready change resets other confirmation or causes ACK loop | Critical | 7.17/51 (11/13 practical where applicable) | revision/observation orthogonality |
| NET-LOBR13 | Guest receives private roster/credentials/config | Critical | 7.45/51 (11/13 practical where applicable) | scope and DTO audit |
| NET-LOBR14 | Snapshot exceeds bounded unit or accepts malformed state | Critical | 7.21/24 (11/13 practical where applicable) | maximum encoded bytes |
| NET-LOBR15 | Stale or conflicting same-revision snapshot overwrites view | Critical | 7.22/51 (11/13 practical where applicable) | atomic validated replacement |
| NET-LOBR16 | Snapshot coalescing loses mandatory result or dependency | Critical | 7.24/51 (11/13 practical where applicable) | separate result and causal policy |
| NET-LOBR17 | Timeout/retry toggles Ready twice or replays evicted request | Critical | 7.23/51 (11/13 practical where applicable) | idempotent desired state and replay fence |
| NET-LOBR18 | Start button or stale predicate bypasses actual owner gate | Critical | 7.18/51 (11/13 practical where applicable) | recheck frozen context |
| NET-LOBR19 | Edit/unready/disconnect races start activation | Critical | 7.18/44 (11/13 practical where applicable) | serialized lock and cancel barrier |
| NET-LOBR20 | Consumed invite reopened after lobby endpoint replacement | Critical | 7.42/51 (11/13 practical where applicable) | close/new explicit session |
| NET-LOBR21 | Idle timeout reset by heartbeat/no-op traffic | Critical | 7.44/46 (11/13 practical where applicable) | absolute owner timers |
| NET-LOBR22 | Idle/approval deadlines unsuitable for users | High | 7.47/51 (11/13 practical where applicable) | actual UX evidence |
| NET-LOBR23 | Label used as proof or unsafe text rendering | Critical | 7.45/51 (11/13 practical where applicable) | safe label validation |
| NET-LOBR24 | Resync requests amplify queue or native resources | Critical | 7.24/46/47 (11/13 practical where applicable) | bounded rate and memory |
| NET-LOBR25 | Local pending UI claims canonical success | High | 7.48/51 (11/13 practical where applicable) | truthful pending/outcome |
| NET-LOBR26 | Lobby Ready conflated with Arena preparation or asset readiness | Critical | 7.18/48 (11/13 practical where applicable) | independent readiness gates |
| NET-LOBR27 | Design asserted as implemented or tested network | High | 7.51/52 (11/13 practical where applicable) | source vs runtime evidence |

All open, inherited NET-ADMR/COMPR/INVR/IDR and other risks remain separately tracked.

## 11. Handoff

21 decisions, 27 risk records (24 Critical, 3 High). Host-owned lobby, two explicit Ready confirmations, normalized preset configuration, independent revisions and readiness epoch, full bounded lobby projection and separate action receipts, serialized start lock, same-context lobby repair only, close on terminal replacement. Delegated decisions include pre-run local Session intent port (runtime Local Transport unchanged), freeze labels after admission, no free-form solver/balance editor, candidate limits. Exact preset values, schemas, startup cancellation/activation, actual providers/runtime/UX evidence open. Next 7.18 — Session Start & Lifecycle, final Session & Lobby substep. No source, dependency, prototype, provider activation, deployment, Blind writes or stage8.
