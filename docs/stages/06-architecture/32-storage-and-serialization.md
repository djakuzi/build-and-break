# 6.32 — Storage & Serialization

**Проект:** Rivet Paradox.  
**Блок:** Client Core Architecture, 5/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Modules](03-module-and-dependency-architecture.md), [Blueprint](24-blueprint-architecture.md), [Snapshots](25-game-state-and-snapshots.md), [History](26-state-history-and-recovery.md), [Client Core](28-client-core-and-platform.md), [Input](29-input-and-action-architecture.md), [Assets](31-assets-resources-and-audio.md), [Storage stack](../05-tech-stack/16-storage-and-serialization.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Actual inspected sources:

| Reference | Observed | Rivet adaptation |
| --- | --- | --- |
| [storage/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/tool.ts), type.ts | injected adapter, string get/set/remove, generic JSON and timed cache | retain factory and string operations, schema validation at owner, omit TTL |
| [storage/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/index.ts), adapters/web.adapter.ts | runtime selects web/mobile/desktop at module level; web delegates browser storage | explicit browser factory per 6.28, no native adapters |
| [filesystem/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/filesystem/tool.ts), adapters/web.adapter.ts | JSON operations on normalized path, OPFS adapter | user-selected File/Blob export, no OPFS/path abstraction baseline |
| [createSetSoundEnabled.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/stores/settings/actions/createSetSoundEnabled.ts) | serial save Promise chain, latestChange protects save status | bounded coalescing, desired vs committed status |
| [createLoadSoundEnabled.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/stores/settings/actions/createLoadSoundEnabled.ts) | read setting, fallback on error | explicit missing/invalid/unavailable/future status |

Blind establishes generic infrastructure, not an implemented Blueprint IndexedDB library. Prior TS-SS01–20 and ARCH-BP specify storage choices, external semantic formats and bounds. idb@8.0.4 and zod@4.6.7 remain candidate pins; no installation or new version research. ARCH-MD App matrix explicitly allows stores→Core persistence/neutral helpers, domain→Core pure types/lib, @game T/P, Config. Respect this direction.

## 2. Invariants

Storage does not own Game state, identity or authority. Library description is not full checkpoint or live construction. Browser IO outside Game, pure source-independent semantic validators reused. No unchecked generic JSON cast, silent loss, hidden overwrite, automatic destructive migration or arbitrary native payload. Readiness distinguishes desired/in-memory from committed data. All sizes and work bounded; limits are candidates, not balance.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-STORE01 | Persistence ownership |
| ARCH-STORE02 | Storage Tool reuse |
| ARCH-STORE03 | Namespace and browser persistence |
| ARCH-STORE04 | Preferences envelope |
| ARCH-STORE05 | Preference save ordering |
| ARCH-STORE06 | Preference read/recovery |
| ARCH-STORE07 | IndexedDB technical contract |
| ARCH-STORE08 | Blueprint library identity and schema |
| ARCH-STORE09 | Library repository and domain boundaries |
| ARCH-STORE10 | CRUD and optimistic record concurrency |
| ARCH-STORE11 | Database lifecycle and transactions |
| ARCH-STORE12 | Portable Blueprint envelope |
| ARCH-STORE13 | Bounded file decoding and JSON scan |
| ARCH-STORE14 | Schema and semantic validation |
| ARCH-STORE15 | Input and output bounds |
| ARCH-STORE16 | Versions and migrations |
| ARCH-STORE17 | Incompatible and damaged records |
| ARCH-STORE18 | Import flow |
| ARCH-STORE19 | Export flow |
| ARCH-STORE20 | Quota and failure policy |
| ARCH-STORE21 | File organization and public contracts |
| ARCH-STORE22 | Verification and handoff |

### 6.32.1. Persistence ownership (ARCH-STORE01)

Alternatives: Store live Game or entire Pinia tree; make persistence a Game service.

**Принято:** Keep Game current state, checkpoints and History in memory only for baseline. App owns preferences and Blueprint library persistence; Core provides neutral browser IO and bounded JSON/file helpers. Game owns source-independent Blueprint semantic validation and contextual creation, not file/database schema or IO. Match handles current capability and intents, never derives authority from stored data. Library usable without active Game. No account/backend/cloud requirement, no mandatory persistent full world.

Основания: TS-SS01/03/05/16–18; ARCH-STATE19; ARCH-HIST11; ARCH-BP; ARCH-MD09/12.

### 6.32.2. Storage Tool reuse (ARCH-STORE02)

Alternatives: Copy Blind singleton/native adapters/timed cache; one universal database API.

**Принято:** Preserve Blind createStorageTool(adapter), type.ts/tool.ts/index.ts and web adapter pattern. Explicit factory, injected test adapter, no module-import IO. Small string key-value getItem/setItem/removeItem with typed success/missing/failure; JSON helper returns unknown or explicitly supplied validated schema result, not unchecked getJson<T>. No TTL cache, automatic removal or arbitrary clear-all baseline. Structured IndexedDB separate narrow capability within storage/, not emulated through LocalStorage. No Electron/Capacitor/OPFS/native path abstractions.

Основания: Blind storage/tool.ts/index.ts/type.ts; ARCH-CORE05/06/16.

### 6.32.3. Namespace and browser persistence (ARCH-STORE03)

Alternatives: Assume Pages path isolates origin storage; persist means permanent.

**Принято:** Use app-specific namespace candidate rivet-paradox, stable preferences key rivet-paradox:preferences and DB name rivet-paradox-blueprints; scope origin scheme/host/port, not path or account. Never clear unrelated keys or databases. Cross-origin migration through export/import, no automatic access. Optional storage.estimate/persisted/persist only through relevant explicit user flow; estimates not hard guarantees, persistence permission can fail and user can clear data. No secrets, auth/transport state, arbitrary downloaded files, resource cache or snapshots in these stores.

Основания: TS-SS04/14; ARCH-CORE16; 5.2.

### 6.32.4. Preferences envelope (ARCH-STORE04)

Alternatives: One key per arbitrary store field; deserialize entire state; trust saved settings.

**Принято:** One bounded versioned preferences JSON envelope with explicit allowed locale, graphics, audio, input binding and approved UI fields; defaults and field ranges from current App Config/domain policy, not hardcoded generic Core. Candidate formatVersion=1 and 64 KiB UTF-8 envelope ceiling for review; reject malformed/nonfinite and unsupported fields per schema. Missing supported optional field can take documented default, not silent coercion. Validated independently before applying; actual browser capabilities may require local effective fallback distinct from desired preference. No Game configuration or hidden gameplay facts.

Основания: TS-SS04/08/11; ARCH-INPUT19; ARCH-RENDER19; ARCH-MEDIA14.

### 6.32.5. Preference save ordering (ARCH-STORE05)

Alternatives: Write on every tick/slider movement; old completion overwrites newer status.

**Принято:** Store owns desired settings, applied effective settings where relevant and last confirmed persisted revision/status separately. Immediate validated local update, bounded single-writer coalescing of latest complete envelope at controlled settings boundary, not render/tick loop. At most one in-flight write and one latest pending envelope; local monotonically increasing operation token prevents stale result overriding newer status. Explicit flush on appropriate settings close/save, do not depend on unload async completion. LocalStorage synchronous even under Promise adapter, bounded payload; no claim saved until setItem succeeds. If failed retain in-memory values and explicit unsaved status/retry. Multi-tab prefs baseline whole-envelope last successful write wins, no atomic CAS claim; optional storage event informs external change, do not silently override dirty local edits. No cross-tab synchronization guarantee.

Основания: Blind createSetSoundEnabled.ts; TS-SS04/13; ARCH-CORE08; ARCH-MD store boundary.

### 6.32.6. Preference read/recovery (ARCH-STORE06)

Alternatives: Missing, invalid and denied all return defaults as saved; overwrite unknown future schema.

**Принято:** Read result distinguishes missing, valid, malformed, incompatible, unavailable. Missing uses defaults, corrupt/unsupported retains original where possible and uses safe in-memory defaults plus diagnostic; do not silently rewrite invalid/future value on startup. Explicit user reset or validated supported migration may replace only own key; preserve original until successful replacement and offer export/recovery if useful. No persistent backup guarantee. Load/apply errors do not prevent base app startup; stale async read cannot overwrite edited current settings. No raw private stored values in logs.

Основания: TS-SS04/12/14; ARCH-CORE07/08.

### 6.32.7. IndexedDB technical contract (ARCH-STORE07)

Alternatives: Generic Core knows Blueprint stores and schema; raw IDB promises everywhere.

**Принято:** Keep idb@8.0.4 candidate (5.16), typed openDB/transaction completion and close handling in generic core/platform/tool/storage/indexedDb capability, owner App supplies DBSchema/version/upgrade operations. No generic ORM, no second library. Expose only necessary typed connection/transaction capability to App repository, SDK type/runtime use allowed at this technical persistence boundary, not features/UI or Game. Actual package compatibility and upgrade API verified stage 9; raw IndexedDB fallback if approved. Explicit open/lifecycle; no mandatory DB access on menu startup.

Основания: TS-SS02/13; ARCH-CORE16; ARCH-MD store Core persistence permission.

### 6.32.8. Blueprint library identity and schema (ARCH-STORE08)

Alternatives: Use Game entity ID or file hash as DB primary key; create overwrites existing.

**Принято:** App-owned stable libraryRecordId (opaque external string, candidate UUID generated by browser when supported, collision checked using add), independent of local part IDs and asset keys. Candidate DB version 1, blueprints object store keyed by libraryRecordId; record revision positive safe integer initial 1, createdAt/updatedAt external epoch ms metadata only, normalized portable envelope, optional preview separately bounded and non-authoritative. Index updatedAt and only additional actual query need; stable tie-break by primary key, no timestamp as authority. List bounded paginated, never load all payloads into Pinia. No mandatory preview store, history or full-text search baseline; separate preview store if measured need, atomic related writes. Schema candidate below.

Основания: TS-SS05/11/12; ARCH-BP; ARCH-STATE04.

### 6.32.9. Library repository and domain boundaries (ARCH-STORE09)

Alternatives: Repository inside Game or pure app/domain; store directly uses browser globals.

**Принято:** Place owner-specific DB schema/repository and persistence orchestration under app/stores/blueprints/persistence and app/stores/settings/persistence, as allowed by ARCH-MD store→Core persistence. app/domain/blueprints and settings hold pure data contracts, codec/version/compatibility helpers, no IO/Pinia/Match runtime. Features invoke store actions and Match public semantic commands, not repository/DB SDK directly. Core receives generic inputs; no reverse domain imports. Store owns library view state, not Game simulation or lifecycle; bounded metadata summaries and on-demand detail. Precise store/setup composition refined 6.34/35/37/41. Pure @game Blueprint validators exposed narrowly without constructing Game, not duplicated in App.

Основания: ARCH-MD app dependency matrix; ARCH-BP; ARCH-CO01/18.

### 6.32.10. CRUD and optimistic record concurrency (ARCH-STORE10)

Alternatives: Upsert on every save; last write wins for user constructions.

**Принято:** Distinct create(add), read/list, replace(expectedRevision), delete(expectedRevision). Prepare normalized owned record and all non-IDB async work before transaction. In single readwrite transaction read current row, check identity/revision/existence, increment checked revision, update/delete only on match; no silent overwrite, explicit conflict/missing and refresh/save-as-new path. Create collision rejects/retries bounded new library ID, no replacing another record. tx.done confirms committed transaction, request success alone insufficient. A committed external record change does not instantiate/despawn or modify existing Game constructs. Store operation tokens protect stale UI, not replace database concurrency check.

Основания: TS-SS05/13; ARCH-BP; ARCH-CORE08.

### 6.32.11. Database lifecycle and transactions (ARCH-STORE11)

Alternatives: Await fetch/migration UI during readwrite; delete DB when blocked.

**Принято:** IDB upgrade through versionchange transaction, only supported deterministic DB operations and synchronous bounded transformations within upgrade; prepare external work beforehand. No unrelated await inside active transaction (auto-close risk), abort on any coupled write failure, await tx.done. Distinguish blocked opening vs old connection blocking another upgrade, close owned connection promptly on versionchange/blocking, invalidate repository handle and signal re-open required; handle terminated and errors. Pending stale open completion closes obsolete handle. Bounded UI wait/operation generation not claim IDB request cancelled. No deleteDatabase automatic recovery; old unsupported DB version explicit unavailable, preserve data. Optional BroadcastChannel/storage notices advisory, not lock. Durability completion not absolute power-loss guarantee.

Основания: TS-SS12/13; ARCH-CORE08/14.

### 6.32.12. Portable Blueprint envelope (ARCH-STORE12)

Alternatives: Serialize full runtime object or library row including preview and ownership.

**Принято:** UTF-8 plain JSON, candidate kind='rivet-blueprint', formatVersion=1, optional bounded metadata(name/description/tags as approved), semantic description from @game Blueprint contract with exact definition references and allowed dependency descriptors. File extension .rivet-blueprint.json, application/json candidate. Library ID/revision/timestamps optional display metadata only if explicitly exported in future, baseline excluded. No current world IDs, velocities, damage, charge, custody/grants, budget, queues, native bytes, mutable Vue/SDK objects, URLs to remote assets or executable values. Flat self-contained description baseline, no nested module expansion required. User metadata not proof of price or authority. JSON bytewise canonical/hash not claimed.

Основания: TS-SS06/07/11/19; ARCH-BP; ARCH-STATE19.

### 6.32.13. Bounded file decoding and JSON scan (ARCH-STORE13)

Alternatives: Trust extension/MIME; JSON.parse arbitrary deep input then recursive validation.

**Принято:** File.size check before read; enforce 2 MiB raw UTF-8 ceiling candidate, fatal UTF-8 decode with explicit accept single leading UTF-8 BOM policy (export without BOM), reject invalid encoding. Before JSON.parse run bounded linear lexical/structural preflight that respects JSON strings/escapes, limits nesting depth 16, token/container/member/string work and rejects duplicate object keys (compare decoded key including escapes per object), malformed tokens and dangerous keys __proto__, constructor, prototype where applicable. Standard JSON.parse alone cannot reject duplicates or depth before parse. Candidate scanner or vetted compatible parser to be verified 8/9/11, not final dependency. Avoid regex-only brace count and recursion before bounds. No zip/gzip, base64 native checkpoint, eval/dynamic import, external URI resolution. Error diagnostics bounded, no full input echo.

Основания: TS-SS10/15/19; ARCH-BP serialization boundary.

### 6.32.14. Schema and semantic validation (ARCH-STORE14)

Alternatives: Treat Zod validation as gameplay validity; coerce string numbers.

**Принято:** Zod@4.6.7 candidate per TS-SS08; version-specific strictObject schemas, finite numbers/safe integers, bounded strings/arrays, explicit optional/default semantics, no implicit coercion/unknown-key stripping, no mandatory runtime code generation; verify CSP-compatible behavior. External format parse/shape then pure Game semantic validators for exact definitions, configurations, local IDs and graph references, topology and compatible dependency closure. App pure codec may call narrow @game T/P API; cannot substitute guessed Game rules. Mode/resources/permissions/placement separately revalidated by live Game on actual command. Import/read/export do not spend resources or create entities. Bounded diagnostics path/code, localized App, no hidden blocker details.

Основания: TS-SS08/09; ARCH-BP validation; ARCH-PCE17; ARCH-PROJ14.

### 6.32.15. Input and output bounds (ARCH-STORE15)

Alternatives: Treat W1/W2/W3 as hard game caps; truncate invalid graphs.

**Принято:** Preserve TS-SS10 candidate ceilings: 2 MiB raw UTF-8; <=1000 total parts, <=4000 total physical+functional links, depth <=16; name <=128 Unicode code points and description <=4096 code points (chosen counting rule, additionally byte bounded, not grapheme count). Apply counts to normalized description and aggregate expanded occurrence count if future nested bundles enabled, never bypass using many edge families. Candidate scanner token/key/text/work and diagnostics ceilings selected before implementation, benchmark adversarial fixtures; do not claim final limits. No silent truncation except explicit diagnostics cap. Bound list page, DB record size/count, optional preview and export byte size; library capacity separate from world/gameplay balance. Validate finite plain data before stringify to prevent NaN→null/undefined omission. No unsafe merge/prototypes/accessors/class runtime objects.

Основания: TS-SS10/11; ARCH-BP bounds; 5.21.

### 6.32.16. Versions and migrations (ARCH-STORE16)

Alternatives: One version covers DB/JSON/catalog/Game; auto upgrade any future record.

**Принято:** Separate DB schema integer, recordRevision, preference formatVersion, portable Blueprint formatVersion, exact definition/config compatibility and full checkpoint schema/backend. Candidate first versions 1; no fabricated v0/v2 migration. Supported older external format → bounded owned copy with explicit ordered pure migration, validate old shape and every output/current shape; semantic definition migration uses only approved Game mappings, report behavioral changes, no silent replacement. DB structural upgrade separate from per-record semantic migration, do not require all historical Blueprints usable at schema upgrade. Preserve source until validated commit, explicit user review for semantic changes and incompatible records. Unsupported future version not parsed as current, never overwritten automatically. Support window decided at release, no full snapshot migration.

Основания: TS-SS12; ARCH-BP compatibility; ARCH-DEF17; ARCH-STATE06.

### 6.32.17. Incompatible and damaged records (ARCH-STORE17)

Alternatives: Delete invalid row on read; trust preview as source; all errors fatal to library.

**Принято:** On each read validate envelope/metadata and current semantic compatibility; classify usable, incompatible known version/definition, corrupt, unavailable IO. Compatibility derived against current catalog/rules, not stored authority. Known structurally safe but incompatible description may be retained and exported unchanged with explicit status; block recreate/edit through unsupported semantics. Unknown future portable file rejected for active import baseline, optional user retains original file externally; existing unsupported future DB record preserved, no silent reinterpretation. Corrupt record not instantiated or overwritten; allow explicit safe recovery/export of original bounded data where feasible or user-confirmed delete. A failed record does not hide all valid entries; bounded diagnostic and no raw HTML. Re-read before actual use, no cached validity authority.

Основания: TS-SS12/14; ARCH-BP; ARCH-PROJ04.

### 6.32.18. Import flow (ARCH-STORE18)

Alternatives: Import creates Game entities immediately; use file name as identity.

**Принято:** App feature handles user-selected File via input/optional drop, accept only hint. Filesystem Tool owns bounded File/Blob read, UTF-8 result and safe technical failures; no arbitrary path permissions. Pure codec validates and normalizes, Game pure validators evaluate compatibility without live world. Compatible safe import presented as independent draft; user explicitly saves new library record or revision-checked replacement. Known structurally safe incompatible document may be saved as incompatible only under explicit policy/user action; no hidden repair. Cancel leaves library/Game unchanged prior to committed write; after commit report actual success even if UI cancelled, not claim rollback. File name/metadata treated as untrusted text, no markup or URL navigation. No auto import into match.

Основания: TS-SS05/09/15; ARCH-BP; ARCH-CORE08/16.

### 6.32.19. Export flow (ARCH-STORE19)

Alternatives: Export full snapshot; say downloaded when anchor clicked; revoke URL immediately.

**Принято:** Export compatible validated portable description or explicitly supported preserved safe incompatible envelope, never native snapshot/library database dump by default. Validate finite allowlisted data and bounded UTF-8 output, serialize JSON (pretty candidate if size permits), safe filename basename excluding separators/control chars/reserved names and bounded length, fixed extension. Blob application/json, temporary object URL and user-triggered browser download. Result means download requested, not proof file saved. Track URL owner, revoke only after browser-safe use/cleanup boundary; handle errors and dispose, no unlimited URL accumulation. No mandatory File System Access/OPFS/clipboard/ZIP. Source data unchanged; export available without active Game.

Основания: TS-SS06/11/15; ARCH-BP; ARCH-CORE14.

### 6.32.20. Quota and failure policy (ARCH-STORE20)

Alternatives: Evict user blueprints for cache; silently memory fallback as persisted; force game pause.

**Принято:** Differentiate blocked/unavailable, security denial, quota, abort, corruption, conflict, incompatible version, cancellation, unexpected failure. No automatic deletion of user Blueprints/preferences/database to free capacity. Offer explicit export, retry or user-confirmed deletion; storage estimate advisory. In-memory preferences and unsaved Blueprint drafts remain usable where possible, distinguish temporary from committed library record. Solo can function without persistent storage after required assets available; library persistence degraded independently. No claim data retained across refresh or private-mode eviction. Close connections on app dispose; already committed effects remain, stale completion does not update dead store. No mandatory storage persistence prompt at startup.

Основания: TS-SS04/13/14; ARCH-CORE07/08; ARCH-MD.

### 6.32.21. File organization and public contracts (ARCH-STORE21)

Alternatives: Generic Core serializer owns Game DTO and repository; app domain imports DB SDK.

**Принято:** Preserve platform/tool storage and filesystem convention, neutral core/lib/json bounded codec helpers only; App domain holds pure versioned DTO/schema/migration, stores hold persistence adapters and owner actions. Core does not import Game/App/Config/Assets or semantic schemas, domain imports only pure helpers/Game T/P/Config. Explicit factory and narrow port; setup composes browser adapters into store/repository. No new top-level layer or mandatory persistence framework. Projected tree and dependency graph below; actual names/exports 6.41. No mandatory binary protocol, compression or persistent Game checkpoint.

Основания: ARCH-MD09/12/18; ARCH-CORE05/19; ARCH-BP.

### 6.32.22. Verification and handoff (ARCH-STORE22)

Alternatives: Treat type checking/IDB fake as browser evidence; claim migrations/recovery implemented.

**Принято:** Verify real LocalStorage denial/quota/corrupt/future, ordered writes and multi-tab preference limitation; IDB upgrade blocked/terminated, concurrent revision conflict, tx abort/done, collision, quota and export recovery; portable round-trip and hostile size/depth/duplicate escaped keys, strict schema/semantic rejection with no Game mutation; library without Game, no stale asynchronous effects and no full checkpoint export. Test fake adapters/unit plus real browsers, benchmark 2 MiB/graph/work bounds. Versions, exact schema, parser strategy, transaction behavior, quota/record limits and compatibility remain candidate/unverified. No source/config/install/Blind changes. Completes Client Core 5/5, next 6.33 Match & Session Architecture.

Основания: TS-SS20; ARCH-PR17/18; ARCH-CORE20.

## 4. Projected file organization

```text
apps/client/src/
├── core/platform/tool/
│   ├── storage/
│   │   ├── type.ts
│   │   ├── tool.ts
│   │   ├── index.ts
│   │   ├── adapters/web.adapter.ts
│   │   ├── helpers/browser-storage.helper.ts
│   │   └── indexedDb/
│   │       ├── type.ts
│   │       ├── openDatabase.ts
│   │       ├── observeDatabaseLifecycle.ts
│   │       └── index.ts
│   └── filesystem/
│       ├── type.ts
│       ├── tool.ts
│       ├── index.ts
│       ├── adapters/web.adapter.ts
│       └── helpers/download.helper.ts
├── core/lib/json/
│   ├── json.types.ts
│   ├── preflightJson.ts
│   ├── parseBoundedJson.ts
│   ├── serializeBoundedJson.ts
│   └── index.ts
├── app/domain/
│   ├── settings/
│   │   ├── preferences.types.ts
│   │   ├── preferences.schema.ts
│   │   └── migratePreferences.ts
│   └── blueprints/
│       ├── blueprintDocument.types.ts
│       ├── blueprintDocument.schema.ts
│       ├── blueprintLibrary.types.ts
│       ├── decodeBlueprintDocument.ts
│       ├── encodeBlueprintDocument.ts
│       ├── migrateBlueprintDocument.ts
│       └── resolveBlueprintCompatibility.ts
└── app/stores/
    ├── settings/persistence/
    │   ├── createPreferencesRepository.ts
    │   └── createPreferencesSaveQueue.ts
    └── blueprints/persistence/
        ├── blueprintDatabase.types.ts
        ├── upgradeBlueprintDatabase.ts
        ├── createBlueprintRepository.ts
        ├── readBlueprintPage.ts
        └── writeBlueprintRecord.ts
```

36 candidate TS paths: 14 platform, 5 pure JSON helpers, 10 App domain, 7 store persistence. Existing future settings/Blueprint stores/actions, setup and feature UI designed in 6.34/35/37, not duplicated here. Filesystem has no path API or OPFS; neutral browser File/Blob IO only. JSON preflight is required behavior, not a proven custom parser; implementation may replace helper arrangement if a suitable verified parser is selected. No mandatory unused scaffolds.

```mermaid
flowchart TD
 F[App feature] --> S[App store / persistence]
 F --> D[Pure App domain]
 F --> M[Match public intents]
 S --> P[Core platform IO]
 S --> D
 D --> J[Core pure JSON helpers]
 D --> G[Game type / pure semantic API]
 S --> J
 P --> W[Browser / idb]
 M --> G
```

Abstract DAG, actual static type and runtime import closure 6.41. Core receives generic schema/upgrade or typed transaction parameters, not concrete Game or App DTO. Feature may invoke File Tool for explicit import/export gesture, no direct DB repository access; diagram omits direct allowed Feature→Core IO for readability, included in graph check. Setup composition injects ports; no reverse dependency. App domain remains pure. No new root package.

## 5. Storage and version contracts

Illustrative candidates, not final schemas:

```ts
interface iPreferencesEnvelope {
  readonly formatVersion: 1;
  readonly preferences: iAllowedPreferences;
}
interface iBlueprintDocument {
  readonly kind: 'rivet-blueprint';
  readonly formatVersion: 1;
  readonly metadata?: iBlueprintMetadata;
  readonly description: iBlueprintDescription;
}
interface iBlueprintLibraryRecord {
  readonly libraryRecordId: string;
  readonly recordRevision: number;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly document: iBlueprintDocument;
}
```

iBlueprintDescription belongs to Game. Actual field names/types and old-version readers finalized with first implementation; record may preserve safe supported incompatible document under explicit policy. No actual historical formats exist yet. Separate DB version, preferences format, Blueprint format, record revision, definition/catalog revisions and checkpoint schema/backend. Initial candidate version 1, no invented migration. LocalStorage key rivet-paradox:preferences, DB rivet-paradox-blueprints, blueprints store keyPath libraryRecordId, updatedAt index with deterministic primary-key tie-break. Origin-scoped app namespace; no unrelated clear. Index and bounded page strategy verify actual IDB behavior; no unbounded getAll. Preview optional separate bounded data, no mandatory store. Timestamps display/sort only, not revision or Game time.

Preferences: validate own allowlist and explicit defaults, desired/effective/persisted status distinct. Candidate <=64 KiB UTF-8 envelope; serial single-writer with one latest pending value; operation tokens local; flush explicit, no hot-loop writes or unload durability promise. Missing/default, corrupt/future, denial/quota and committed status distinguish. Multi-tab whole-envelope last successful write wins; not CAS. Dirty local edits not silently replaced by storage events. No automatic overwrite of invalid original or future data.

## 6. Library CRUD and concurrency

| Operation | Contract |
| --- | --- |
| create | New opaque library ID, add, revision 1; collision cannot overwrite |
| list/read | Bounded page metadata and on-demand validated document |
| replace(id, expectedRevision) | Read and compare in same readwrite transaction, checked increment and put |
| delete(id, expectedRevision) | Same transaction check; explicit user action |
| export | Independent portable validated document, no DB identity by default |

Prepare all external async work and normalized data before transaction. Example A/B read rev 7; A replaces expected 7 -> committed rev 8; B expected 7 -> conflict, unchanged rev 8. B may refresh/merge explicitly or save as new; no last-writer-wins for Blueprint records. Confirm success after tx.done, not request resolution. Abort coupled writes together. No unrelated await inside transaction, no callback UI mid-transaction. DB upgrade in versionchange transaction, old blocked connections close on versionchange, terminated invalidates handle. Pending stale open closed when eventually resolves; no false cancel claim. Preserve DB on failure, no default delete/recreate. Actual durable storage not guaranteed by completion. Store uses operation generation for UI, not authority. Stored descriptions never mutate existing Game instances.

## 7. Import, validation and export

```mermaid
flowchart TD
 A[User selected file] --> B[Size + strict UTF-8]
 B --> C[Bounded JSON structural preflight]
 C --> D[JSON parse + strict version schema]
 D --> E[Game pure semantic validation / compatibility]
 E --> F[Independent draft / explicit library save]
 F --> H[Later Match semantic create intent]
 H --> I[Game current context validation and commit]
```

Reject invalid UTF-8, duplicate decoded object keys including escape-equivalent keys, dangerous keys, malformed or excessive nesting/tokens before expensive parse/traversal. Accept optional single leading UTF-8 BOM, export without BOM. JSON.parse alone insufficient; actual scanner/parser safety gate. No unsafe deep merge, dynamic code, remote fetch, native snapshot or compressed import. Strict schema validates finite plain data and known keys, no automatic coercion. Game semantic validator checks actual exact definitions/config/local IDs/graph. Valid description can still fail live placement permission/resource checks. Import itself creates no entity and spends no resource. Known safe incompatible document may be explicitly retained with disabled recreate; unknown future import rejected baseline, existing unsupported rows preserved. Corrupt row isolated, explicit user recovery/delete only. No raw input logs or hidden world details.

| Candidate defensive bound | Value |
| --- | ---: |
| Raw portable UTF-8 bytes | 2 MiB |
| Parts (total / expanded if future modules) | 1000 |
| Physical + functional links (combined) | 4000 |
| JSON nesting | 16 |
| Name | 128 Unicode code points |
| Description | 4096 Unicode code points |
| Preferences envelope | 64 KiB (new candidate) |

Byte/work/count limits are independent; scanner token/key/string/diagnostic caps and library page/record/preview/count budgets require implementation sizing and measurement. No silent graph truncation. These are protection ceilings, not Game world caps or final balance. Validate before stringify (NaN/Infinity become null, undefined can disappear), UTF-8 output bound after encoding with bounded input. File extension .rivet-blueprint.json, MIME application/json candidates; input accept hint only. Safe filename and temporary object URL tracked, revoke after safe use, report download requested not disk saved. No mandatory File System Access or OPFS. Export does not include full snapshot or arbitrary library database. User-selected file IO outside Game.

## 8. Migration and recovery

Separate storage schema upgrades from per-document pure format migrations and explicit Game-owned definition migrations. No actual older schema yet; support only specified versions, bounded sequential steps on independent copy, validate old/new, preserve original until successful commit; no silent semantic changes or guessed parts. Existing incompatible known safe records can be listed/exported under defined policy, never treated as usable. Future unknown versions never overwritten automatically. Quota/denial/abort/blocked/corruption explicit; no automatic Blueprint deletion for cache or default DB reset. In-memory preferences and unsaved drafts available where meaningful, clear unsaved status. Optional estimate/persist user flow, no guaranteed permanence. Library works without live Game; no persistent checkpoint/history in MVP. External storage failure never alters Game time/rules.

## 9. Verification gates

| Planned check | Expected |
| --- | --- |
| Import modules / fake adapter / repeated disposal | No side effects, owned resources closed |
| Missing/corrupt/future/denied preference | Defaults in memory, explicit status, original preserved |
| Rapid changes / late write / cross-tab | Latest local status correct, documented prefs LWW |
| IDB create collision / replace/delete revision conflict | No unintended overwrite |
| Transaction request success then abort | No false committed status |
| Blocked/upgrade/terminated/late open | Proper close/reopen and no destructive reset |
| Corrupt or incompatible record among valid rows | Valid entries available, unusable record isolated |
| Quota / private mode / cross-origin | Explicit failure and export path |
| Invalid UTF-8 / BOM / oversized / deep / escaped duplicate keys | Bounded defined decode/validation |
| Unknown fields/NaN/invalid graph/definition | Typed rejection, no guessed data |
| Portable round-trip/migration/import/export | Semantic equivalence where supported, original preserved |
| Library operation without Game; create intent later | No persistence-to-simulation mutation |
| Download URL lifetime and stale operation | No leak or false saved status |
| Dependency and scope closure | Game independent, pure domain, no native checkpoint IO |
| Browser performance/2 MiB adversarial fixture | Measured limits, no runtime proof from design |

Planned only. Real idb/Zod compatibility, CSP, parser strategy, schema/index/migration behavior, exact limits and browser persistence unverified. Stages 8/9/11/13/15 runtime/release evidence; 6.34/35/37/39/41/42 cross-module integration and review. No source, configuration, install or Blind modifications.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-STORER01 | Browser persistence enters Game or Core knows Blueprint rules | Critical | 6.41/12 |
| ARCH-STORER02 | Unchecked JSON generic cast used as validation | Critical | 9/11 |
| ARCH-STORER03 | Preferences stale write/status or whole store persisted | Critical | 11 |
| ARCH-STORER04 | Invalid or future settings overwritten on load | Critical | 11 |
| ARCH-STORER05 | Namespace collision or unrelated origin data cleared | Critical | 11 |
| ARCH-STORER06 | Library ID confused with Game entity identity | Critical | 11 |
| ARCH-STORER07 | Concurrent Blueprint replacement loses data | Critical | 11 |
| ARCH-STORER08 | Request success mistaken for tx.done | Critical | 11 |
| ARCH-STORER09 | Unrelated await auto-closes active transaction | Critical | 11 |
| ARCH-STORER10 | Blocked upgrade or stale connection causes destructive reset | Critical | 11 |
| ARCH-STORER11 | Unbounded/deep malformed UTF-8 or JSON input | Critical | 8/11 |
| ARCH-STORER12 | Escaped duplicate keys or prototype keys bypass preflight | Critical | 8/11 |
| ARCH-STORER13 | Schema coercion or unknown-key stripping changes data | Critical | 9/11 |
| ARCH-STORER14 | Import bypasses Game contextual validation or creates entities | Critical | 11 |
| ARCH-STORER15 | Format migration silently substitutes definition or loses original | Critical | 11/15 |
| ARCH-STORER16 | Unknown/invalid record used as live valid Blueprint | Critical | 11 |
| ARCH-STORER17 | Quota fallback falsely claims persistent save or deletes user data | Critical | 11 |
| ARCH-STORER18 | Native snapshot bytes exposed as portable import | Critical | 7/11 |
| ARCH-STORER19 | Late operation writes stale UI or leaked connection/URL | Critical | 11 |
| ARCH-STORER20 | Actual parser/idb/Zod/CSP compatibility unverified | Critical | 8/9 |
| ARCH-STORER21 | Library paging/size/work limits incomplete | High | 11/13 |
| ARCH-STORER22 | Preferences last-write-wins causes cross-tab surprise | High | 11 |
| ARCH-STORER23 | Browser eviction/durability assumptions mislead user | High | 13/15 |
| ARCH-STORER24 | File download trigger mistaken for confirmed disk save | High | 11 |
| ARCH-STORER25 | Storage/schema architecture duplicates owner rules or expands scope | High | 6.41/42 |
| ARCH-STORER26 | Candidate size/version/Blind reference mistaken for tested implementation | High | 9/11 |

26 records, 20 critical and 6 high, all open; overlaps prior design risks possible.

## 11. Result

22 decisions ARCH-STORE01–22. Independent candidates: version-1 envelopes and DB, app namespace, 64 KiB preferences bound, code-point text counting, strict bounded JSON preflight with duplicate decoded keys, explicit coalesced preferences saves, revision-checked library CRUD, preserve incompatible records, bounded File/Blob import/export and owner persistence under stores. No final schema/parser/limit or runtime compatibility proof. No source/config/install/tests/Blind changes. Client Core planned 5/5 complete; next 6.33 Match & Session Architecture.
