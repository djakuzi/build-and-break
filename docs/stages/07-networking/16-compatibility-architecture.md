# Rivet Paradox — Compatibility Architecture

## 7.16 — Compatibility Architecture

**Date:** 2026-12-07.  
**Status:** strict release and semantic compatibility design; actual generated manifest, provider qualification and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main a3be391d002da63dc37c9ea1ea1417d895df6353.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Identity](13-network-identity.md); [Invitation](14-room-and-invitation-architecture.md); [Admission](15-admission-and-handshake.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Re-read RP plan, 7.1/14/15, [6.8 Physics](../06-architecture/08-physics-architecture.md), [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.12 Definitions and Catalog](../06-architecture/12-game-definitions-and-catalog.md), [6.23 Environment/Modes/Resources](../06-architecture/23-environment-modes-and-resources.md), [6.24 Blueprint](../06-architecture/24-blueprint-architecture.md), [6.25 Snapshots](../06-architecture/25-game-state-and-snapshots.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), [5.22 Tech Stack Review](../05-tech-stack/22-tech-stack-review.md). Existing source specifies immutable semantic definitions, exact compatible state/config, independent native checkpoint provenance, revision-bound readiness. No exact released artifacts or final authored content. Blind [Game flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/game/architecture/sections/game-flow.md) fetched; no matching detailed version/catalog policy found in selected search, therefore no compatibility scheme attributed to Blind.

Public references reviewed 2026-12-07: [RFC8785 JSON Canonicalization Scheme](https://www.rfc-editor.org/rfc/rfc8785.html), [MDN SubtleCrypto.digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest), related [RFC4648](https://www.rfc-editor.org/rfc/rfc4648.html). JCS is informational RFC, use as explicit digest representation contract, not universal serialization format or security certificate. Web Crypto digest is secure-context platform capability. No new dependency selection, actual hashing of project content, build or installation; no provider qualification or runtime tests. Only synthetic descriptor arithmetic and design review. No real release manifest.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-COMP01 | Compatibility policy | Exact immutable release baseline |
| NET-COMP02 | Compatibility dimensions | Separate release, discovery, protocol and semantic data |
| NET-COMP03 | Immutable release identity | Build-produced unique releaseId, no circular artifact hash |
| NET-COMP04 | Profile compatibility | Immutable profile ID and revision, no unapproved default |
| NET-COMP05 | Bootstrap handshake | Minimal independently versioned parser |
| NET-COMP06 | Protocol contract digest | Compare semantic protocol manifest, not just version |
| NET-COMP07 | Rules compatibility | Game-owned semantic compatibility manifest |
| NET-COMP08 | Physics compatibility | Actual backend build and immutable parameters |
| NET-COMP09 | Catalog identity | Immutable versioned IDs, revisions and content digest |
| NET-COMP10 | World and mode definitions | Separate public authored definitions from live world |
| NET-COMP11 | Presentation separation | Visual preferences do not change simulation compatibility |
| NET-COMP12 | Canonical encoding | RFC8785 JCS over validated bounded semantic projections |
| NET-COMP13 | Digest format | Domain-separated SHA-256, canonical full-length encoding |
| NET-COMP14 | Descriptor size | Compact fixed compatibility descriptor before admission |
| NET-COMP15 | Mutual admission check | Both sides compare own trusted descriptor |
| NET-COMP16 | Capabilities | Required transport/runtime features separate from digest equality |
| NET-COMP17 | Lobby config agreement | Revision plus hash of exact normalized public configuration |
| NET-COMP18 | Start agreement | Validate final run config and resources before activation |
| NET-COMP19 | State and Blueprint contracts | Versioned external DTOs distinct from opaque checkpoint |
| NET-COMP20 | Rejoin and update | Pin loaded release and run agreement for lifetime |
| NET-COMP21 | Mismatch handling | Stable safe diagnostic categories and no unsafe fallback |
| NET-COMP22 | Ownership and build generation | Game semantic owner, Match agreement, Core platform crypto |
| NET-COMP23 | Verification and handoff | Static design and synthetic size check only |

## 3. Decisions

### 7.16.1. Compatibility policy (NET-COMP01)

**Принято:** Compare alternatives: SemVer ranges alone, negotiated downgrade, exact release. Select exact releaseId plus explicit contract versions/digests for MVP. Both peers run same published artifact revision; browser/OS/hardware may differ within verified supported capabilities. No automatic migration, downgrade, remote code download, compatibility guess or modified-client attestation. Later compatibility matrix only with tested explicit version adapters and supersession. Same release is necessary, not sufficient.

Основания: NET-REQ10; NET-ADM17; 6.25/27/33.

### 7.16.2. Compatibility dimensions (NET-COMP02)

**Принято:** Keep independent invitation format, discovery profile revision, bootstrap handshake, network protocol registry, codec, Game rules, physics compatibility, public catalog/world/mode definitions, ParticipantState schema, Blueprint schema, session config and local capability readiness. Full checkpoint compatibility and provenance separate local-only. Do not equate protocol version to Game or package version. Exact equality for required baseline dimensions; supported optional capability policy explicit.

Основания: NET-INV05/07; NET-ID10; 6.10/12/25/27.

### 7.16.3. Immutable release identity (NET-COMP03)

**Принято:** Assign immutable unique releaseId per actual built release artifact set, not human app version or Git commit alone. Build provenance records source commit, lockfile, resolved package/artifact integrity, toolchain/build flags, semantic manifest inputs and artifact hashes in external build/release record. Embed releaseId before build, do not hash a bundle containing its own digest or confuse source commit with emitted bytes. Never reuse releaseId for rebuilt/modified artifacts. No real release ID, CI or manifest created now. Dev builds isolated; explicit test artifact identity shared for conformance, not production admission.

Основания: 5.22; NET-REQ10; NET-SIG02; 6.25.

### 7.16.4. Profile compatibility (NET-COMP04)

**Принято:** RP1 token profile segment is an immutable registry key, 1–16 lowercase ASCII chars per 7.14, not arbitrary URLs. A changed discovery/ICE policy gets fresh profile key and coordinated release, never remap an old key to new service set. Profile includes strategy/pin, namespace, ordered approved relay/STUN entries, explicit ICE policy, transport/codec capability baseline; canonical public digest excludes credentials and runtime path. Example reserved design label rp1-nostr-1 (not an enabled profile); actual provider qualification pending, no active production key assigned. Both peers resolve local approved profile, compare its digest; unknown/unapproved -> no external acquisition. Stable appId per compatible environment/discovery family; release mismatch still checked after connection.

Основания: NET-SIG09/10/20; NET-ICE08/22; NET-INV07; NET-LIFE03.

### 7.16.5. Bootstrap handshake (NET-COMP05)

**Принято:** Select candidate handshakeVersion=1 and protocolVersion=1, codecVersion=1 as initial design labels, not implemented schema claims. Minimal fixed bootstrap message envelope/version discriminator checked before parsing version-specific payload; unknown bootstrap version fails closed with safe bounded rejection only if common framing proven, otherwise close/timeout. Do not parse unknown registry with current codec or use peer supplied schema. Final framing and IDs 7.19–21/49. No range negotiation or fallback.

Основания: NET-ADM03/04/17; NET-DEL11; NET-INV08.

### 7.16.6. Protocol contract digest (NET-COMP06)

**Принято:** Generate digest from explicit versioned registry: message IDs, direction, phase, required/optional fields and semantic units, delivery/class rules, sequence/ACK/idempotency and transfer requirements, codec format and bounds that affect interoperability. No arbitrary reflection of TS types or function.toString. Any incompatible semantic change requires registry revision/new release; even supposedly additive fields not accepted unless explicit future policy. Exact schema and registry 7.19–24/49; no placeholder registry artifact.

Основания: NET-PR11/12/20/21; NET-DEL03/04; NET-ADM17.

### 7.16.7. Rules compatibility (NET-COMP07)

**Принято:** Game defines immutable semantic rules/build compatibility identifier and versioned public DTO contract, including mode behavior, construction/physics interaction, damage, energy, signal, automation, resources, command semantics, units and tick phase order. Manifest based on reviewed authoritative source/build inputs and explicit revisions, not manual same-version assertion or hashing live state. Game exposes neutral compatibility info only if needed via approved pure/read contract, no network/SDK imports. Host and Limited Game resolve same compatible public definitions. Actual build provenance and manifest consistency tests later; matching digest not determinism or proof of honest host.

Основания: 6.10/12/23/25/27; NET-AUTH02/23; NET-EXEC09.

### 7.16.8. Physics compatibility (NET-COMP08)

**Принято:** Manifest identifies selected backend family/package plus resolved artifact integrity (JS/WASM variant and build), neutral physics contract version, SI/RH Y-up/XYZW convention, supported solver settings and units. Run agreement separately includes actual validated tick/substep/gravity/integration/solver parameters, collision/material semantics and selected world collision data. Rapier candidate @dimforge/rapier3d-compat@0.21.0 remains candidate, exact installed artifact not established; no deterministic edition assumption. Host is only full solver; guests need compatible semantic definitions/read/apply, not native checkpoint or full solver equality testing across machines. Strict release intentionally conservative; later relax only evidence. Browser device capabilities tested separately.

Основания: 6.8/10/25/27; NET-AUTH23; 5.22.

### 7.16.9. Catalog identity (NET-COMP09)

**Принято:** Preserve stable namespaced ASCII DefinitionId/MaterialId/CatalogEntryId plus positive safe integer revision from 6.12. Canonical manifest covers actual normalized gameplay definitions, exact refs, material properties, geometry/collider descriptors, mount/port keys, capabilities, schema/defaults and semantic recipes/cost where owned. Explicitly ordered sets by stable ID/revision; preserve semantically ordered lists. Same ID/revision with changed content invalid build; never reuse retired revision. No live catalog hot-swap, remote catalog import or automatic substitution. Only public built-in definition manifest digest exposed; no hidden per-run available entries/counts or private configuration. Game owns catalog resolution and validation; App visual keys separate.

Основания: 6.12/23/24; NET-TRUST17; NET-REQ10.

### 7.16.10. World and mode definitions (NET-COMP10)

**Принято:** Public release manifest includes authored world/mode definition IDs/revisions and normalized public geometry, spawn/zone schema, initial scenario rules and mode policy contract. Testing Facility candidate not final authored content. Separate world definition identity, selected immutable config and live domain facts. No digest over hidden scenario locations, secret seed, private inventory or full world/checkpoint sent to participant. If nonpublic authored definition exists, require explicitly approved public compatibility descriptor independent of hidden values; no unsalted digest of low-entropy hidden facts. No downloading world files/URLs from peer. Actual geometry remains Game-owned and scope-safe.

Основания: 6.23/27; NET-PR16; NET-AUTH16.

### 7.16.11. Presentation separation (NET-COMP11)

**Принято:** Localization, UI theme, resolution, camera, audio, graphics settings, renderer-only assets and input bindings not semantic config/digest dimensions. Strict exact release can still reject different artifact revisions including cosmetic-only release, but different allowed local preferences on same release do not block join. Authoritative collision geometry, gameplay-relevant material/visibility facts and required asset readiness distinct; visual mesh cannot replace collision rule. Local resources required for safe presentation checked before start, not compared as peer hardware fingerprint. No hidden scope inference from assets.

Основания: 6.12/23/27/33; NET-EXEC15/16; NET-ID19.

### 7.16.12. Canonical encoding (NET-COMP12)

**Принято:** Choose JCS (RFC8785) for compatibility digest input only, not blanket network codec. Owner normalizes data according to explicit schema before canonicalization: plain JSON, no duplicate keys, accessor/prototype/non-data, cycles, undefined, NaN/Infinity or lone surrogate; safe integer fields, finite bounded floats and explicit units, optional/null distinct. Reject negative zero for semantic fields unless owner explicitly normalizes to zero before hash (JCS serializes -0 as 0). JCS sorts object keys by UTF-16, preserves array order and Unicode strings as-is; do not locale-sort, normalize strings inside JCS, stringify Map or rely on insertion order. Set-like arrays sorted by explicit semantic key before JCS, ordered arrays unchanged. Duplicate JSON keys rejected before parse loses evidence; 7.21 parser design. Validate counts/bytes/depth before work; no hashing arbitrary peer-supplied large object.

Основания: RFC8785; 6.12/24/25/27; NET-DEL11.

### 7.16.13. Digest format (NET-COMP13)

**Принято:** Use SHA-256 over UTF-8 JCS of explicit wrapper {domain,version,payload}, distinct fixed domains for profile, protocol, rules, physics, catalog, world/mode, public run config, agreement. Full 32-byte digest encoded canonical unpadded Base64URL (43 chars), decode exact bytes and roundtrip validate. No truncation, ad hoc string concatenation ambiguity, secret hashing disclosure or weak checksum. Build-time hashing via toolchain, browser verification via injected platform crypto/Web Crypto where needed; Game/Engine no DOM/WebCrypto dependency. Digest equality detects compatible declared data, not authentication, tamper-proof code or proof of hidden truth. No actual release digest generated now.

Основания: RFC8785; RFC4648; MDN SubtleCrypto.digest; NET-ID06; NET-TRUST17.

### 7.16.14. Descriptor size (NET-COMP14)

**Принято:** Handshake exchanges bounded public manifest summary rather than entire catalog/world/registry. Candidate shape §5 uses exact releaseId, profile key, three version fields and eight fixed full digests (profile, protocol, rules, physics, catalog, worldMode, stateContract, blueprintContract). No arbitrary map of capabilities or unknown extension keys; schema versions covered by corresponding digest. Candidate descriptor limit 1024 encoded bytes, whole pre-observation unit <=2048 including envelope; illustrative serialization size checked locally in design, not actual codec. Echo only agreement reference or exact required values per phase, not duplicate full descriptors unnecessarily. Exact message schemas/overhead verified 7.20/21; if cannot fit revise bounded format explicitly.

Основания: NET-ADM04/06/08/17; NET-DEL09/11; NET-INV07.

### 7.16.15. Mutual admission check (NET-COMP15)

**Принято:** Host compares candidate JoinHello descriptor against locally loaded verified manifest and required profile before prompt/reservation commit. Guest checks host descriptor in JoinChallenge against its own; JoinResponse confirms agreementRef computed from same canonical public descriptor under session/txn context. Prepared/Accept/Committed bind agreementRef and proposed generation; no remote compatible:true or remote digest as local truth. A mismatch fails before commitment, no private roster/state, no auto downgrade. Recheck before commit and invalidate candidate if local release/profile changed; immutable loaded manifest lifetime. Exact agreementRef scope includes SessionId and AdmissionTxnId, no secrets. No proof of real client binary from claimed hash.

Основания: NET-ADM04/06/09/17; NET-ID14; NET-INV16.

### 7.16.16. Capabilities (NET-COMP16)

**Принято:** Preflight local support for secure context, approved transport adapter, reliable ordered logical lane gate, binary units and required local runtime/resources; actual current endpoint capability must satisfy negotiated fixed profile, no claim based on package pin. No optional partial reliability or unsupported prediction baseline. Unknown mandatory capability -> fail or explicit bounded technical setup unavailable. Compatible browser versions and performance measured later, no equality of device/OS/browser fingerprint. Actual max message size lower than required triggers approved profile review, not truncate/downgrade. Local transport equivalent semantic protocol without network path metrics; Solo checks Game capabilities only.

Основания: NET-TR05/20; NET-DEL01/09/23; NET-RTC04; NET-EXEC07/09.

### 7.16.17. Lobby config agreement (NET-COMP17)

**Принято:** 7.17 Host Session owns validated settings draft and monotonic configRevision, with normalized public semantic world/mode settings, permitted definition refs, budgets, phase rules, time parameters and roster revision references as appropriate. Resolve defaults through Game semantic validation before digest; same visible UI text not enough. Each Ready confirms exact revision plus publicConfigDigest and current roster/admission context. Meaningful semantic change invalidates both Ready flags, even returning to previous digest must use new revision. Hash cannot replace freshness; no settings mutation by guest unless explicitly authorized intent. Exact settings fields 7.17/18 and Game contract; no real map/budget/duration values invented.

Основания: NET-REQ09/10; 6.10/23/33; NET-ADM21.

### 7.16.18. Start agreement (NET-COMP18)

**Принято:** 7.18 allocate new RunId/AuthorityId and prepare immutable Game config after both compatible admitted seats and readiness. Host validates full semantic config internally; send only authorized public config/reference and scope-compatible descriptor, no full private seed/hidden config digest. Guest independently resolves compatible public definitions and validates prepared public agreement, resources and initial ParticipantState scope/schema. Both confirm same run/start context incl configRevision/publicConfigDigest/rosterRevision/compatibility agreement before step activation. If hidden seed/config allowed, Host internal validation and per-recipient authorized data only; never require Guest reproduce hidden full world or hash. Initial state apply is separate from build compatibility, actual errors stop/cancel start. No semantic Game mutation from mismatch.

Основания: NET-EXEC16; NET-AUTH04/16; NET-ID08/10; 6.10/27/33.

### 7.16.19. State and Blueprint contracts (NET-COMP19)

**Принято:** ParticipantState schema/version, public rules/catalog/world references and scope semantics independently versioned; validate exact allowed definition refs and immutable config on create/apply, reject unknown/mismatch, no arbitrary patch or native restore. Delta reconstruction external and must yield compatible full scoped DTO. Blueprint version/definition revisions and normalized schema separate; same release doesn't make arbitrary imported Blueprint valid, Game still checks graph/config/placement permissions and cost. No remote file fetch, automatic migration or native physics payload. Full trusted in-process checkpoint uses own provenance/build/config/owner schema checks from 6.25; never transmitted, digest not a valid native payload credential.

Основания: 6.24/25/27; NET-PR17; NET-AUTH16.

### 7.16.20. Rejoin and update (NET-COMP20)

**Принято:** Reconnect same surviving authority/run/seat only with exact original compatibility and run public config agreement plus current identity/resume proof. Revalidate replacement endpoint capability and current scope before recovery; no live schema/catalog migration, new browser bundle auto-update, mixed hot reload or service-worker activation replacing active run. Stale cached build mismatch safe status and explicit reload/rejoin new session only; reload loses ephemeral state per 7.13, warn before leaving. No automatic reload in match, no promise cache invalidation immediate. Dev HMR disabled for live shared test or explicit invalidate/close. Actual cache/deployment design 14/15; no service worker required.

Основания: NET-ID03/16; NET-ADM18/19; NET-AUTH20; NET-INV15; 5.22.

### 7.16.21. Mismatch handling (NET-COMP21)

**Принято:** Use typed local failure reason: unsupportedHandshake, profileUnavailable/mismatch, releaseMismatch, protocolMismatch, rulesMismatch, physicsMismatch, catalogMismatch, worldModeMismatch, stateContractMismatch, blueprintContractMismatch, requiredCapabilityUnavailable, configRevisionMismatch, configDigestMismatch, localManifestInvalid, resourcesUnavailable. Return bounded safe category only on authenticated eligible context, no remote arbitrary text/private values/secret or raw manifest dumps. Guest/Host can show update/recreate or unsupported profile according to evidence; timeout not mismatch proof. Unknown field/schema fail closed. No auto download or user override to force join. Local manifest invalid blocks remote, Solo only if its Game validation safe independently.

Основания: NET-ADM14/17; NET-LIFE20; NET-INV19; NET-TRUST16.

### 7.16.22. Ownership and build generation (NET-COMP22)

**Принято:** Game owns normalized semantic definitions/config and neutral compatibility contract; Engine owns technical physics metadata; explicit build tooling assembles immutable release manifest from verified inputs, not a new runtime layer. Config owns approved profile/release metadata, Bootstrap injects. Match owns comparison, admission/start agreement and safe diagnostics; Core provides neutral digest/transport capabilities, no Game/Match/Config imports. App projects mismatch and update action, not raw credentials. Candidate responsibilities match/session/compatibility and protocol validation, Game definitions/config public narrow metadata, final paths 7.50. No generated placeholders, package install or CI/source changes.

Основания: 6.3/4/12/33; NET-TR01/22; NET-ID20; NET-PR07.

### 7.16.23. Verification and handoff (NET-COMP23)

**Принято:** Check canonicalization golden vectors (RFC8785), property permutations, semantic set vs ordered arrays, negative zero/unicode/duplicate keys, each digest mismatch, same ID/revision changed content, dependency artifact change, stale cache/profile, config revision ABA, unknown capability, private scope exclusion, initial state and recovery compatibility. Actual artifact/build/manifest generation, exact codec byte cap, browser crypto and physical routes remain gates. No runtime tests, no actual catalog/world hashes, no approved provider or installed dependencies. Next 7.17 Lobby Architecture, then start and exact registry. No source, prototype, deployment, Blind writes or stage8.

Основания: NET-REQ24; NET-ADM23; NET-DEL23; 5.22.

## 4. Compatibility boundaries and manifest

| Dimension | Owner | Compared when |
| --- | --- | --- |
| RP1 invitation format and profile key | Match / Config | local parse before external acquisition |
| immutable releaseId | build / Config | mutual initial handshake, rejoin |
| profile digest | Config | initial handshake/rejoin, approved profile preflight |
| bootstrap/registry/codec versions + protocol digest | Match protocol | bootstrap and initial handshake |
| Game rules digest | Game/build | admission, start/rejoin |
| physics digest | Engine metadata + Game config contracts | admission; actual run parameters at start |
| catalog digest | Game Definitions | admission, selected refs at start/apply |
| world/mode digest | Game authored public definitions | admission; selected config at start |
| ParticipantState contract digest | Game scoped API | admission, each initial/apply/resync DTO |
| Blueprint contract digest | Game Blueprint | admission, each transfer/import validation |
| publicConfigDigest / configRevision | Host Session, Game normalized config | Ready/start/rejoin |
| actual local resources and endpoint capability | Core/Match | setup/start/rejoin; not peer hardware identity |
| full checkpoint compatibility/provenance | Game/Engine | trusted local maintenance only, never on wire |

```mermaid
flowchart TD
 B[Immutable release provenance] --> M[Public compatibility manifest]
 D[Game definitions and rule metadata] --> M
 E[Engine technical build metadata] --> M
 P[Protocol registry and codec] --> M
 C[Approved Config profile] --> M
 M --> V[Match mutual admission comparison]
 V --> L[Lobby public config revision and digest]
 L --> S[Start agreement + actual resource and scoped state checks]
 S --> R[Immutable current run context]
 R --> Q[Rejoin / state compatibility checks]
```

Runtime/build responsibility sketch, not new runtime area or imports. Build record source commit/lockfile/resolved artifacts/toolchain/flags and final artifact digests separate from embedded immutable releaseId. Assign releaseId before emitting artifacts, never reuse on rebuild; avoid self-referential artifact hash. Candidate releaseId 16 random bytes canonical Base64URL (22 chars) from build tool, not timestamp or user credential. No actual release or CI changed. Same release exact baseline deliberately may reject cosmetic-only rebuilt artifact; visual preferences on same release not semantic compatibility. No account/device fingerprint. Runtime loaded manifest immutable; no automatic live update or HMR mutation during shared run.

Manifest includes public built-in catalog/geometry/rules metadata and trusted implementation provenance, not full world or private availability. Public authored catalog may be larger than recipient's currently permitted options; digest describes static public release content, not hidden per-run state. If future private definitions/config exist, separate permitted public compatibility reference and host internal verification, never publish digest of hidden low-entropy value as substitute for scope policy. No data fetching by peer URL.

## 5. Canonicalization, digest and candidate descriptor

```text
Digest = base64url(SHA-256(UTF8(JCS({domain, version, payload}))))
```

Domain strings candidate rp/profile, rp/protocol, rp/rules, rp/physics, rp/catalog, rp/world-mode, rp/state-contract, rp/blueprint-contract, rp/public-config, rp/admission-agreement. Version positive bounded integer, exact domain and schema. Full digest 32 bytes /43 unpadded Base64URL chars; canonical roundtrip validation. No raw secrets in inputs, no truncation, no custom hash algorithm. Build tool hashes validated authored manifest inputs, Core platform digest capability used for approved local runtime agreement data; Game pure normalized data, not browser API. JCS object property UTF-16 sort, arrays unchanged, Unicode preserved, ECMAScript number serialization. Prior domain normalization explicit: sorted set-like records by stable ASCII ID/revision, preserve ordered recipe/port/phase semantics; no locale sort or JCS unicode normalization. Reject duplicate keys before parse loses them, invalid Unicode, nonfinite values, unsafe integer IDs, arbitrary prototype/accessor/functions/cycles, negative zero where domain does not explicitly normalize. Do not treat unknown or absent as default except documented Game normalization. Bounded bytes/count/depth; no large remote digest input or untrusted code.

Candidate shape (design only):
```ts
interface iCompatibilityDescriptor {
  readonly releaseId: tReleaseId;
  readonly profileId: tDiscoveryProfileId;
  readonly handshakeVersion: number;
  readonly protocolVersion: number;
  readonly codecVersion: number;
  readonly profileDigest: tDigest;
  readonly protocolDigest: tDigest;
  readonly rulesDigest: tDigest;
  readonly physicsDigest: tDigest;
  readonly catalogDigest: tDigest;
  readonly worldModeDigest: tDigest;
  readonly stateContractDigest: tDigest;
  readonly blueprintContractDigest: tDigest;
}
```

Candidate initial versions 1/1/1, not final wire implementation. Eight full digests. Synthetic minified JSON shape with 22-character release ID, 16-character profile ID, version values 1, eight 43-character ASCII placeholder digests: 640 bytes (ASCII length checked). These are placeholders, not actual or necessarily valid digest values, no release generated. Candidate descriptor cap1024 bytes and complete unit cap2048 bytes including envelope, label, request/nonce/context. Does not prove actual wire fit, especially final fields/UTF-8; 7.20/21 must test maximal valid encoded message and schema. Use fixed known keys; no arbitrary list or complete catalog transfer. Actual protocol registry and digest inputs final 7.49. State/Blueprint schema versions covered by respective digest and explicit per-DTO version fields, not interchangeable.

Profile key immutable local registry, RP1 grammar unchanged. Example design label rp1-nostr-1 is not an approved registry entry; no real production profile allocated while Nostr/STUN provider gates open. Changed provider list/policy -> new profile key and release, not remap old invite. AppId controlled family/environment, no arbitrary URL/credential in descriptor.

## 6. Admission, lobby and start agreement

```mermaid
sequenceDiagram
 participant G as Guest Match
 participant H as Host Session
 G->>H: JoinHello and local compatibility descriptor
 H->>H: compare against own loaded manifest and capability
 H-->>G: JoinChallenge and host descriptor
 G->>G: compare independently
 G->>H: JoinResponse and agreement reference
 Note over G,H: explicit approval and prepare/commit/observed as 7.15
 H-->>G: authorized lobby config revision and digest
 G->>H: Ready for exact config and roster context
 Note over G,H: start 7.18: new run/authority, compatible initial state and resources
```

AgreementRef candidate domain-separated digest of canonical public descriptor plus SessionId/AdmissionTxnId; exact input/schema 7.20/22. Both use independently validated local descriptor, not hash echoed as proof. Bind Prepared/Accept/Committed to agreement reference and exact transaction/generation. Mismatch before prompt/commit, no private roster. Unknown bootstrap version cannot assume common rejection frame. Safe timeout distinct. No downgrade or compatible:true shortcut. Recheck current context at commit, immutable loaded manifest.

Lobby Host normalizes config through Game semantic validation (rules, world/mode refs, tick/substeps, physics parameters, budget/permissions, initial public scenario facts). Candidate public config digest includes only authorized common immutable settings; private seed/facts not in shared hash. ConfigRevision and RosterRevision monotonic, Ready bound to both and digest; if settings A→B→A digest repeats but old revision cannot reactivate readiness. App cannot set canonical Ready from local display. Exact lobby message/setting schema 7.17. Separate host private full config validation, not required for guest to know hidden content.

Start context binds release agreement, exact current roster/config revision and public digest, new RunId/AuthorityId, chosen immutable definitions and actual resource readiness. Host creates full Game only after relevant start gates; Guest Limited Game uses authorized ParticipantState and compatible definitions; validate before apply. Exact phases 7.18. No pre-step activation from compatibility alone. Same-run rejoin checks original agreement/config and actual new route capability plus recovery proof and full scoped refresh. No hot migration.

## 7. Failure and verification matrix

| Case | Expected policy |
| --- | --- |
| same release, different allowed UI language/graphics | compatible if other requirements met |
| same semantic version, different artifact releaseId | reject baseline |
| profile unknown or unapproved | preflight unavailable, no network |
| profile key reused with changed public options | invalid release/config |
| unsupported bootstrap/codec/registry | bounded safe failure, no downgrade |
| same version but changed rule/catalog/world digest | reject |
| same DefinitionId/revision with different content | invalid build, no silent replacement |
| changed native WASM variant or rule-affecting flags | compatibility mismatch / invalid release |
| same digests, unsupported current endpoint capability | no admission/start |
| duplicate JSON keys/invalid Unicode/unsafe values | reject before canonicalization |
| different object insertion order, same valid data | equal canonical digest |
| different order in semantic ordered list | different digest |
| changed order in set-like normalized records | same digest |
| stale Ready after A→B→A | reject old revision |
| matching config digest but wrong run/seat/scope | reject |
| correct build but missing initial state/resource | no activation |
| malicious host claims hashes | no proof of honesty; runtime validation remains |
| hidden private configuration | no digest or metadata disclosure |
| Blueprint import unknown revision | explicit incompatible; no migration |
| raw native checkpoint over transport | forbidden |
| rejoin same authority with changed release | reject recovery |
| cached stale release / HMR | explicit incompatibility/closure, no automatic live reload |

Candidate errors: unsupportedHandshake, profileUnavailable, profileMismatch, releaseMismatch, protocolMismatch, rulesMismatch, physicsMismatch, catalogMismatch, worldModeMismatch, stateContractMismatch, blueprintContractMismatch, requiredCapabilityUnavailable, configRevisionMismatch, configDigestMismatch, localManifestInvalid, resourcesUnavailable. Exact registry 7.19/49; safe typed category only where evidence available, no arbitrary remote text, full raw descriptor/secret in logs, no false incompatibility inference from timeout. Explicit user update/recreate flow where appropriate, warn reload loses current ephemeral session. No unsafe override.

Later tests: RFC8785 golden vectors, normalized set/order/units/zero handling, canonical digest decode, actual build provenance and package artifact integrity, intentional single-dimension mismatches, actual maximum encoded handshake size, concurrent config revision changes, scope review, actual supported browser and physical routes. No runtime tests in this substep. Synthetic JSON length is not runtime encoder verification. No approved release/profile or actual hash.

## 8. Ownership and placement

| Owner | Responsibility |
| --- | --- |
| Game definitions / rules | semantic compatibility data and normalized config, state/Blueprint schema |
| Engine Physics | technical metadata of actual solver artifact/contract |
| Build tooling | immutable release provenance, generated validated public manifest |
| Config / Bootstrap | approved profiles and release metadata injection |
| Core | neutral crypto/platform and transport capability, no Game imports |
| Match Session / Protocol | descriptor validation, agreement and mismatch status |
| App | safe user-facing update/compatibility and readiness status |

Candidate match/session/compatibility and protocol handlers, existing Game definitions/config metadata and Core platform tool; final tree 7.50. No extra root package/area or new prohibited edges. Full trusted checkpoint local-only, Game/Engine network agnostic. Solo uses semantic Game validation without admission/SDK/profile. No scaffolds, CI or dependency changes.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-COMPR01 | Same app version/commit mistaken for identical release artifact | Critical | 9/12/14 (11/13 practical where applicable) | immutable release provenance |
| NET-COMPR02 | Release ID reused after rebuild or mixed cached chunks | Critical | 14/15;7.51 (11/13 practical where applicable) | immutable release and cache fixtures |
| NET-COMPR03 | Manifest hashes its own embedded digest circularly | High | 9/14 (11/13 practical where applicable) | build input/output separation |
| NET-COMPR04 | Unapproved discovery profile or mutable profile key used | Critical | 7.47/52 (11/13 practical where applicable) | immutable qualified profile |
| NET-COMPR05 | Unknown bootstrap version parsed using unsafe current schema | Critical | 7.19/21 (11/13 practical where applicable) | bounded discriminator |
| NET-COMPR06 | Protocol semantic change missed by schema-only digest | Critical | 7.49/12 (11/13 practical where applicable) | registry semantics review |
| NET-COMPR07 | Game rule implementation changes without manifest update | Critical | 9/12 (11/13 practical where applicable) | actual build provenance and revision gate |
| NET-COMPR08 | Physics package version mistaken for actual WASM variant/config | Critical | 9/12/13 (11/13 practical where applicable) | resolved artifact and settings |
| NET-COMPR09 | Matching physics hashes claimed deterministic across browsers | High | 7.39/47/52 (11/13 practical where applicable) | separate determinism evidence |
| NET-COMPR10 | Definition ID/revision reused with changed semantics | Critical | 9/12 (11/13 practical where applicable) | catalog invariant |
| NET-COMPR11 | Set ordering or locale-dependent sorting creates false mismatch | Critical | 7.21/51 (11/13 practical where applicable) | canonical vectors and ordering |
| NET-COMPR12 | Canonicalization collapses semantically distinct values | Critical | 7.21/51 (11/13 practical where applicable) | negative zero/null/optional schema |
| NET-COMPR13 | Duplicate JSON key lost before validation | Critical | 7.21/46 (11/13 practical where applicable) | preparse detection |
| NET-COMPR14 | Malformed or huge manifest hashes exhaust resources | Critical | 7.46/47 (11/13 practical where applicable) | bounded local data and descriptor |
| NET-COMPR15 | Truncated or noncanonical digest accepted | Critical | 7.21/45 (11/13 practical where applicable) | full length canonical decode |
| NET-COMPR16 | Hash treated as binary attestation or anti-cheat | High | 7.45/52 (11/13 practical where applicable) | explicit trust boundary |
| NET-COMPR17 | Digest of hidden seed/config leaks low-entropy facts | Critical | 7.30/45 (11/13 practical where applicable) | public-only projection audit |
| NET-COMPR18 | Presentation preference changes semantic agreement | High | 7.17/48 (11/13 practical where applicable) | local settings isolation |
| NET-COMPR19 | Compatibility descriptor exceeds preadmission cap | Critical | 7.20/21/24 (11/13 practical where applicable) | actual encoded envelope size |
| NET-COMPR20 | Guest accepts host compatible assertion without local comparison | Critical | 7.15/21 (11/13 practical where applicable) | mutual checks |
| NET-COMPR21 | Unknown mandatory capability reported supported | Critical | 7.47/51 (11/13 practical where applicable) | actual capability evidence |
| NET-COMPR22 | Same digest after config edit resurrects stale Ready | Critical | 7.17/18 (11/13 practical where applicable) | monotonic revision ABA case |
| NET-COMPR23 | Start begins before compatible initial state/resources | Critical | 7.18/31 (11/13 practical where applicable) | activation gate |
| NET-COMPR24 | Checkpoint compatibility confused with ParticipantState or Blueprint | Critical | 7.30/36/45 (11/13 practical where applicable) | separate formats and no native restore |
| NET-COMPR25 | Live update/rejoin silently changes rules or schema | Critical | 7.42/44/14 (11/13 practical where applicable) | pinned run agreement |
| NET-COMPR26 | Mismatch forces unsafe downgrade or remote artifact download | Critical | 7.45/52 (11/13 practical where applicable) | fail closed |
| NET-COMPR27 | Raw manifest/error contains private data or secrets | Critical | 7.45/46 (11/13 practical where applicable) | safe diagnostics |
| NET-COMPR28 | Planning manifest/digest described as implemented build proof | High | 7.51/52 (11/13 practical where applicable) | actual generated artifact evidence |

All open. Prior NET-ADMR/IDR/INVR/DELR and other risks remain separately tracked. Source review and synthetic arithmetic not practical proof.

## 10. Handoff

23 decisions, 28 risk records (23 Critical, 5 High). Selected exact immutable release baseline, independent semantic compatibility dimensions, RFC8785 JCS/SHA-256 full digests, fixed compact mutual handshake descriptor, revision-bound public config and immutable run agreement, no automatic downgrade/migration or hidden-config hash disclosure. Candidate versions and sizes not implemented; no actual release, registry/catalog/world digest, approved profile, runtime capability or determinism evidence. Next 7.17 — Lobby Architecture: canonical roster/settings, ready revisions, approval UI, permissions and lifecycle. No code, installs, prototypes, provider activation, deployment, Blind writes or stage8.
