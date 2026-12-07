# Rivet Paradox — Network Security & Privacy

## 7.45 — Network Security & Privacy

**Date:** 2026-12-07  
**Status:** threat model and defense-in-depth design; actual security qualification and provider approval open.  
**Baseline:** djakuzi/build-and-break main fdd6051432c271346f4e70b1671cf1a13b0ea331.  
**Plan:** [Networking plan](00-networking-plan.md), [Trust](04-trust-model-and-network-topology.md), [Trystero](08-trystero-integration.md), [Signaling](09-signaling-and-peer-discovery.md), [ICE](10-ice-stun-and-turn.md), [Identity](13-network-identity.md), [Invitation](14-room-and-invitation-architecture.md), [Admission](15-admission-and-handshake.md), [Validation](21-serialization-and-runtime-validation.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Commands](27-command-routing-and-admission.md), [Events](35-gameplay-state-and-event-synchronization.md), [Recovery](42-reconnection-and-session-recovery.md), [Cleanup](44-browser-lifecycle-and-network-cleanup.md).

## 1. Evidence and scope

Reviewed pinned RP network7.4/8–10/13–15/21/22/27/35/42 and [6.27 scoped projection](../06-architecture/27-participant-state-and-external-projections.md). Existing source review7.8 is focused, not cryptographic certification; no actual shipped artifact or provider qualification. External references checked: [RFC8827 HTML](https://datatracker.ietf.org/doc/html/rfc8827), [MDN DataChannel](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels), [OWASP HTML5 security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html), [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors), [W3C WebRTC](https://www.w3.org/TR/2023/REC-webrtc-20230306/). DTLS protects channel, browser storage and untrusted DOM inputs require separate protection; meta CSP cannot enforce frame-ancestors; WebRTC may expose addresses. RP choices below are design, not external claims of actual security.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-SEC01 | Threat model | Untrusted remote and infrastructure; local correctness conditional |
| NET-SEC02 | Transport | DTLS plus verified SDK transcript, no custom crypto |
| NET-SEC03 | Signaling and infrastructure | Untrusted rendezvous, fixed approved profile |
| NET-SEC04 | Admission | Verified origin plus explicit seat authorization |
| NET-SEC05 | Invite handling | Independent 256-bit access material and exact parser |
| NET-SEC06 | Resume secrets | Single active proof, rotation and restricted custody |
| NET-SEC07 | Validation pipeline | Default deny before allocation/dispatch and actual owner recheck |
| NET-SEC08 | Replay | Separate wire sequence, transaction, semantic ordinal and lease |
| NET-SEC09 | Domain permissions | No client-supplied canonical mutations |
| NET-SEC10 | Privacy projection | Field-group authorization and reference closure |
| NET-SEC11 | Information oracle | Generic denials and scoped identity/digest limits |
| NET-SEC12 | Transfer and portable data | Purpose-bound transfer, never arbitrary content execution |
| NET-SEC13 | Frontend origin | Untrusted text only and restrictive deployment policy |
| NET-SEC14 | Data minimization | No persistent network identity or remote state store |
| NET-SEC15 | Metadata and consent | Disclose P2P IP exposure and provider dependencies |
| NET-SEC16 | Anti-cheat boundaries | Honest authority enforcement only |
| NET-SEC17 | Fault and abuse response | Fail closed without information amplification |
| NET-SEC18 | Verification | Security qualification and release gates, no certification |

## 3. Decisions

### 7.45.1. Threat model (NET-SEC01)

**Принято:** Assume intended HTTPS release, supported intact browser/OS, correct local composition. Remote guest and host may modify own client; relay may observe/drop/replay traffic; invite may leak; malformed input, resource exhaustion, accidental stale context, XSS and compromised dependencies are threats. Distinguish confidentiality, integrity, availability, identity, authorization and fairness. No claim security against compromised local origin/OS or deliberate host; no mandatory account/device attestation.

### 7.45.2. Transport (NET-SEC02)

**Принято:** Retain pinned Trystero0.27.0 design7.8: source P-256 key-derived identities, signed transcript and DTLS fingerprint checks; password-based signaling protection PBKDF2-SHA256 600000 and HKDF/AES-GCM per reviewed source, not independently certified. Actual verified activated endpoint evidence from Core only. WebRTC data channel DTLS is channel security, not human identity, authorization or honest Game proof. No extra homemade MAC, crypto handshake, TLS bypass or custom encryption. Package artifact/source correspondence, native crypto, transcript and signaling tests release gates.

### 7.45.3. Signaling and infrastructure (NET-SEC03)

**Принято:** Nostr relays route discovery/negotiation only; outer event signature not assumed verified on all receive paths per7.9. Presence/technical metadata visible, encrypted negotiation content under strong secret, no gameplay traffic or raw proof in signaling. Replay/drop/delay may affect availability. STUN/TURN/hosting separate trust and terms; no approved production profile currently, TURN not configured baseline. Fixed local allowlist for app namespace, URLs, profile and ICE options; no invitation-supplied service endpoints or credentials, no opportunistic insecure fallback.

### 7.45.4. Admission (NET-SEC04)

**Принято:** Core observed current endpoint credential, expected creator from invite, exact session and compatible release, creator-approved one-seat reservation and actual committed/observed admission required. Guest claimed role/participant/authority ignored or strict schema reject. Local composed Host route distinct from remote and uses same Game admission semantics. No seat replacement, no admission from room password alone. Same user extra tabs not separate admission; bounded logical rejection and actual group close if native resources cannot be controlled. Moderation is defense-in-depth, not identity or arbitrary peer eviction.

### 7.45.5. Invite handling (NET-SEC05)

**Принято:** Preserve7.14 32 CSPRNG bytes canonical base64url43, independent16B room/session identifiers, exact RP1 grammar and trusted configured HTTPS origin/path. Fragment not ordinary HTTP request content but can remain in history, clipboard, extensions, screenshots, JS. Consume fragment by replaceState after capture/validation attempt before ordinary navigation; retain secret only in owner memory, never route/store/log or analytics, no automatic clipboard read. Copy/share explicit user intent; warn private link. 30min first-admission absolute expiry and consumption; logical revocation does not erase remote copy or rekey existing group. Compromised access requires end and fresh room to revoke technical access. No short standalone code.

### 7.45.6. Resume secrets (NET-SEC06)

**Принято:** Preserve7.42 same original verified credential/authority, live Full Game and incident deadline, separate32B current secret, exact challenge/txn/endpoint and verified encrypted restricted Q. Candidate direct secret presentation only within approved response; compare fixed canonical decoded bytes without early-exit by value where feasible, no constant-time JS guarantee. Prepare next proof, activate once at commit, old retired; same-txn receipt recovery only, lost commit and endpoint fail closed. No persistence, logging or public read model; drop references on retire, no guaranteed JS zeroization or remote erasure. Never use invite as resume proof.

### 7.45.7. Validation pipeline (NET-SEC07)

**Принято:** Core bounds exact current route/byte custody, header magic/version/type/length/reserved and registry direction/phase/cap before expensive parse where possible; strict UTF8 and bounded lexical preflight, decoded duplicate/forbidden keys, canonical numeric lexemes, closed context/payload schemas and finite ranges7.21. Verify actual source/current binding/seq/correlation/rate/causality; immutable owned DTO then recheck context at dispatch; Match maps allowed semantic intent and Game validates again at execution. Reject coercion, generic object merge, eval, dynamic remote code, unbounded recursion. TS types alone not runtime validation. No claim lexical scanner implemented.

### 7.45.8. Replay (NET-SEC08)

**Принято:** Exact-next ordered sequence per actual committed binding direction, duplicate/stale handling per7.22; gap/invalid exact-next faults, no reset within same binding. Restricted B/Q exact txn/nonces/stage/immutable receipt instead of seq. Discrete high-water Run+participant preserved across rebind, same ref status only if previously accepted; no new ordinal retry, evicted result unknown. Continuous exact lease/ref/revision and original receipt freshness, no cumulative ACK; old lease cannot reactivate. No claim cryptographic replay immunity beyond actual channel and bounded application evidence. State/event identities and transfer parent/purpose/epoch separate.

### 7.45.9. Domain permissions (NET-SEC09)

**Принято:** Accept only approved semantic command leaves; actual seat→participant from frozen mapping. Current action context, control binding, scope and target eligibility at Match; Game owns membership, ownership/custody, reach, geometry/blockers, mode, budget/energy, cooldown, damage, automation and actual P11. No guest canonical state, hit result, resource balance, arbitrary ECS/solver command or host maintenance access. Host player normal path identical; malicious Host outside enforcement. Reject unsupported action explicitly, do not infer permission from visible object or claimed prior view.

### 7.45.10. Privacy projection (NET-SEC10)

**Принято:** Game6.27 owns recipient record/field/relation/event permission; Match selects actual authorized recipient and rechecks before first offer and delayed use. Visible pose not permission for charge, logic, inventory, hidden topology. Omit unauthorized records/fields/edges; explicit unavailable only when allowed and nonleaking. No full checkpoint, allocator, pending FIFO, hidden graph counts, full-world digest, raw native handles. No unfiltered fallback. Current and event-time scope7.35 both required, per-recipient event order avoids explicit hidden event counts. Scope loss invalidates local refs, pins, visual/prediction and unsent candidates; already delivered facts cannot be remotely erased.

### 7.45.11. Information oracle (NET-SEC11)

**Принято:** Unavailable/forbidden/unknown target collapse to approved generic rejection when distinction would disclose existence. No arbitrary target/history/status query, exact own retained refs and current scope only. No hidden-ID enumeration or per-opponent latency feed. State/event gaps, stable semantic ID allocation patterns, size, timing, actual physical interactions and resource behavior may still reveal indirect information; no traffic padding, alias remapping or constant-time noninterference baseline. Candidate paired hidden-state fixture compare normalized authorized outputs excluding permitted random refs and explicitly approved public consequences; check no hidden fields/count/digests or error distinction; timing/size residuals separately characterize. If required confidentiality exceeds baseline, design aliases/side-channel mitigation or block feature.

### 7.45.12. Transfer and portable data (NET-SEC12)

**Принято:** Existing X transfer exact parent/recipient/run/generation and allowlist; initial/full/recovery A→authorized P; Blueprint conditional7.35 P→A only if enabled, exact staged one-use reference and actual Game costs/permissions. Verify lengths/digest/manifest, bounded staging/closure and domain semantic DTO; digest detects corruption not authorization or honest authority. No remote URLs/files/scripts, native checkpoints, arbitrary imports, executable Blueprint or compressed payload baseline. Do not activate disabled reserved message. Resource protections7.46, actual codec/validation7.49/51.

### 7.45.13. Frontend origin (NET-SEC13)

**Принято:** Render remote label/errors/data through safe text binding, no v-html/innerHTML, arbitrary URL, style/script injection or prototype merge. Restrict dynamic imports/assets to shipped approved catalog. Candidate CSP default-src self; script-src self (WASM compilation needs explicit reviewed wasm-unsafe-eval if required, not unsafe-eval); object-src none; base-uri none; form-action none; connect-src only approved HTTPS/WSS service origins, actual WebRTC native networking separately audited, CSP not ICE firewall. style/img/font/worker policy exact asset/runtime requirements measured; no broad wildcard or blanket unsafe-inline scripts. Static meta CSP early in head if headers unavailable, frame-ancestors unsupported in meta; actual response headers/clickjacking protection and embedding threat open deployment gate14/15. Referrer policy no-referrer candidate; no third-party runtime scripts/analytics. Same-origin apps/storage share trust, prefer dedicated origin if feasible, no claim path isolation. No deploy or config change.

### 7.45.14. Data minimization (NET-SEC14)

**Принято:** No mandatory account, geolocation, device fingerprint, camera/microphone/voice, analytics or cloud game save. SDK identity none per7.8 (runtime may reuse credentials within page, audit actual cache). Invite, current/pending resume secret, technical identifiers, raw network payloads and Full/Limited state not persisted by RP network path. Safe explicit local preferences/portable user-authored Blueprint existing storage policy separate, never covert session cache. App logs bounded local approved categories/counts/durations only; no IP/SDP/candidates, keys, raw errors or hidden IDs. User-controlled clipboard/share/history outside guarantee; browser memory/GC cannot ensure secure deletion.

### 7.45.15. Metadata and consent (NET-SEC15)

**Принято:** Direct peers can learn relevant network addresses; mDNS/browser candidate policy not anonymity. Signaling sees IP/timing/topic/technical metadata, STUN sees mapped address, optional TURN sees traffic metadata/relay use, hosting sees HTTP metadata. No promise operator nonretention or legal compliance from protocol encryption. Before create/join show concise P2P disclosure including other peer may learn IP, external services and Host trust; no hidden auto network on Solo/menu. Provider identity/terms/privacy/region/cost review before production, no network activation here. Relay-only privacy not baseline, requires approved TURN and distinct reviewed profile.

### 7.45.16. Anti-cheat boundaries (NET-SEC16)

**Принято:** Honest Host rejects unauthorized guest mutations; cannot prove genuine human input, prevent macros/modified guest reading all received facts or collusion. Modified Host can inspect full state, alter physics/resources/time/scheduler and fabricate internally consistent scoped outputs. Guest validates origin/schema/seq/current scope/obvious consistency, cannot independently prove hidden world correctness. No trusted ranking/rewards, invasive monitoring, obfuscation as security, remote attestation or cheating verdict based on RTT. Detectable protocol violation can fence/leave; no host migration, no automatic punishment. Dedicated trusted authority would require separate architecture.

### 7.45.17. Fault and abuse response (NET-SEC17)

**Принято:** Pre-admission invalid/unknown request bounded drop or generic safe rejection only under eligible context; no response to unrecognized source. Exact-next malformed/unauthorized current binding fault and fence, no sequence skip; valid semantic denial consumes sequence under existing policy. Do not ban for ordinary lag or expected Game rejection. Distinct user public moderation only when authorized and actual resource policy supports; same-user duplicate cannot safely evict by user-wide ban. Fatal source/auth/schema/integrity fault cannot bypass through recovery; benign transport rebind only7.42. No arbitrary error echo or diagnostic payload. 7.46 quotas and abuse accounting.

### 7.45.18. Verification (NET-SEC18)

**Принято:** Threat matrix and negative fixtures cover origin/seat substitution, malformed bytes, stale context, duplicates, lost proof rotation, hidden field/edge/error leak, scope change, transfer misuse, frontend injection and compromised authority limits. Practical package/lockfile provenance, SDK cryptographic integration and parser property/fuzz tests, cross-browser network/privacy/cleanup, provider review, actual CSP/WASM/headers and resource budgets7.46/47/49/51 and later deployment. No production approval, source changes, provider tests or Blind writes. Next7.46 Network Resource Protection & Diagnostics.

## 4. Threat and trust matrix

| Actor | Baseline protection | Residual limitation |
| --- | --- | --- |
| Unauthenticated candidate | Restricted handshake, caps, explicit admission | Native allocations before app gate |
| Malicious Guest | Actual binding, closed schema, Game permissions | Can modify client, automate input, inspect received facts |
| Malicious Host | Guest origin/consistency checks, exit | Full state and outcomes controlled by Host |
| Signaling relay | Encrypted negotiation content, verified endpoint | Metadata, disruption, operator retention |
| STUN/TURN operator | No semantic authority, channel crypto | Address and traffic metadata |
| Network intermediary | DTLS, authenticated context | Availability and metadata |
| Compromised origin/browser | Defense in depth, provenance review | Local secrets and state may be exposed |
| Stale conforming client | Generation, seq, ordinal, lease and scope | Unknown outcome if evidence retired |

## 5. Admission and validation flow

```mermaid
flowchart TD
 A[Observed endpoint and bounded bytes] --> B[Header and registry]
 B --> C[Strict lexical and closed schema validation]
 C --> D[Actual source and binding and sequence]
 D --> E[Current context scope correlation and budgets]
 E --> F[Owned semantic intent and dispatch recheck]
 F --> G[Game admission and execution validation]
 G --> H[Actual P11 and scoped outcome]
```

Any failed gate follows existing phase-specific bounded denial/fault policy; no general purpose fallback or remote mutation. Game never receives network security metadata. Outbound scope validation is separate from inbound authorization.

## 6. Information custody matrix

| Data | Owner / recipient | Persistence |
| --- | --- | --- |
| Invite password | Session/Core authorized technical acquisition | Live memory only |
| Current/pending resume proof | Session exact verified restricted Q | Live memory only |
| SDK credentials | Core private adapter | identity none; actual runtime cache audit |
| Full state / checkpoint | Full Game trusted local owner | No network export |
| Participant State | Actual authorized recipient | No network persistence |
| Own command receipt | Scoped owner ledger | Bounded live retention |
| Display label | Authorized membership view | No automatic external telemetry |
| IP/SDP/candidates | Browser/SDK/provider technical boundary | No RP default log |
| Preferences/portable Blueprint | Existing explicit local storage owner | Separate approved feature only |

No guarantee of erasure of already disclosed bytes, browser clipboard/history or memory, provider retention or physical side channels.

## 7. Candidate security gate and privacy fixtures

```ts
type tSecurityDisposition =
  | { readonly kind: "eligibleForDomainValidation" }
  | { readonly kind: "semanticDenied"; readonly reason: tScopedReason }
  | { readonly kind: "routeFault"; readonly reason: tSafeFaultCategory }
  | { readonly kind: "drop" };
```

Illustrative Match-private outcome, not public Game API or final wire schema. Unknown/forbidden/unavailable target may map to same scoped reason; malformed exact-next binding fault distinct from valid semantic denial. Authorization requires current actual context even with correct secret or digest.

| Fixture | Expected policy |
| --- | --- |
| Room password known, no committed seat | Restricted only |
| Claimed creator/participant differs actual origin | Reject/fault |
| Old generation or retired endpoint | No current effect |
| Exact-next gap | Fence binding |
| Duplicate decoded JSON key | Reject before full parse |
| Unknown/forbidden field or noncanonical numeric token | Reject |
| Same command ordinal across rebind | No second semantic admission |
| Old input lease with valid transport | No active control |
| Old resume proof after commit | Deny |
| Pending proof before commit | Deny |
| Valid command, unauthorized target | Generic scoped denial |
| Valid target, insufficient resources | Actual Game rejection |
| Visible machine, hidden logic/charge | Omit unauthorized group |
| Hidden relation endpoint | Omit or approved nonleaking boundary |
| Scope revoked before send | Discard unsent candidate |
| Guest uploads full checkpoint | Deny purpose |
| Portable blueprint has executable/unknown field | Reject |
| Label contains markup | Display as text or reject field |
| Hidden worlds differ only in unauthorized facts | No explicit forbidden field/count/digest/error distinction |
| Host sends internally consistent false outcome | Not independently detectable in general |
| Provider outage or high RTT | Not proof of cheating |
| Session disposed | Revoke proof, bounded cleanup; no secure erasure claim |

## 8. Deployment and release qualification

Candidate early meta CSP only if response headers unavailable; exact asset/WASM/worker/style/connect allowlists from approved build. No claim meta frame-ancestors protection, no wildcard fallback, no CSP as native WebRTC routing firewall. Verify actual deployed headers and origin isolation, dependencies and release artifact, no remote analytics, provider privacy/terms, explicit disclosure and browser test coverage. No production profile approved; 7.47 and deployment stages own final gates. No new message IDs (72), package or code.

## 9. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-SECR01 | Critical | DTLS treated as gameplay authorization | Independent admission and domain gates | 7.51 |
| NET-SECR02 | Critical | Unverified SDK origin becomes admitted seat | Observed credential and actual context | 7.51 |
| NET-SECR03 | Critical | SDK crypto/source assumption wrong for shipped artifact | Pin and audit artifact/transcript | 7.47 |
| NET-SECR04 | Critical | Signaling replay or metadata treated as authenticated admission | Verified endpoint and challenge | 7.51 |
| NET-SECR05 | Critical | Invitation supplies arbitrary service endpoint | Fixed approved profile allowlist | 7.49 |
| NET-SECR06 | Critical | Invite secret leaked through URL/log/store | Memory-only owner and fragment consumption | 7.51 |
| NET-SECR07 | Critical | Leaked invite alone grants player seat | Explicit admission and identity | 7.51 |
| NET-SECR08 | Critical | Resume proof sent outside restricted channel | Exact Q context and redaction | 7.51 |
| NET-SECR09 | Critical | Old and new resume proof both valid | Atomic rotation and bounded receipt | 7.51 |
| NET-SECR10 | Critical | Claimed participant or role trusted | Actual binding mapping | 7.51 |
| NET-SECR11 | Critical | Malformed frame allocates unbounded memory | Preflight caps and bounded scanner | 7.46 |
| NET-SECR12 | Critical | Duplicate JSON keys bypass schema | Decoded key preflight | 7.51 |
| NET-SECR13 | Critical | Prototype pollution via arbitrary merge | Closed DTO fields and no merge | 7.51 |
| NET-SECR14 | Critical | Numeric coercion bypasses limits | Canonical finite range checks | 7.51 |
| NET-SECR15 | Critical | Old binding replay accepted | Exact context/generation/seq | 7.51 |
| NET-SECR16 | Critical | Discrete ordinal reset reexecutes effect | Run-scoped high-water | 7.51 |
| NET-SECR17 | Critical | Stale input lease reactivates machine | Exact current lease/revision | 7.51 |
| NET-SECR18 | Critical | Client claims authoritative hit/resource state | Game-owned effect validation | 7.51 |
| NET-SECR19 | Critical | Visible entity exposes private field group | Explicit scoped owner projector | 7.51 |
| NET-SECR20 | Critical | Hidden relation endpoint/count leaks | Authorized closure or omit | 7.51 |
| NET-SECR21 | Critical | Forbidden target rejection reveals existence | Generic scoped denial | 7.51 |
| NET-SECR22 | Critical | Scope-revoked cached facts sent | Recheck before offer and use | 7.51 |
| NET-SECR23 | Critical | Full checkpoint disclosed through transfer | Purpose and recipient allowlist | 7.51 |
| NET-SECR24 | Critical | Blueprint content treated as executable code | Portable DTO validation only | 7.51 |
| NET-SECR25 | Critical | Remote label executes HTML/script | Safe text binding | 7.51 |
| NET-SECR26 | Critical | Compromised dependency reads secrets | Provenance and deployment audit | 15 |
| NET-SECR27 | Critical | CSP assumed to prevent all WebRTC traffic | Separate actual ICE/provider audit | 7.47 |
| NET-SECR28 | Critical | Modified Host advertised as trustworthy referee | Explicit no competitive integrity claim | 7.52 |
| NET-SECR29 | Critical | Security fault bypassed through recovery | Classify fatal faults and fence | 7.51 |
| NET-SECR30 | Critical | Private data persisted or logged by network path | Minimized custody and redaction | 7.46 |
| NET-SECR31 | High | IP metadata exposure surprises users | P2P disclosure before connect | 7.50 |
| NET-SECR32 | High | Stable IDs or timing reveal hidden patterns | Residual side-channel review | 7.52 |
| NET-SECR33 | High | Static meta CSP mistaken for frame protection | Header and deployment gate | 15 |
| NET-SECR34 | High | Provider retention/terms unknown | Review before production enable | 7.47 |
| NET-SECR35 | High | Macro or collusion falsely labeled detectable | Honest-host limits and no automatic verdict | 7.50 |
| NET-SECR36 | High | Memory reference release mistaken for secure erase | Document residual custody limits | 7.46 |

All risks open. Security architecture is not a penetration test, cryptographic audit or proof of fair Host. Side-channel resistance, exact shipped SDK, scanner, provider retention/terms, browser and deployment policy need qualification. No code, dependency, provider activation or Blind changes. Next: 7.46 — Network Resource Protection & Diagnostics.
