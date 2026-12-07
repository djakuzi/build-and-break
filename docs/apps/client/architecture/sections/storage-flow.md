# Storage, preferences and portable files

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** App settings/Blueprint stores and domain codecs; Core generic browser IO; Game semantic Blueprint validation (ARCH-STORE01–22). Full state/snapshot/history memory-only baseline, no automatic world save, server DB or account. External library != Game continuation.

## Preferences

Generic createStorageTool(adapter), explicit factory, no import IO. LocalStorage candidate namespace rivet-paradox:preferences, origin scoped not path/account. Never clear unrelated keys. Bounded versioned JSON envelope formatVersion1/64KiB candidate; approved fields locale/graphics/audio/bindings/UI with validated defaults/ranges owner Config. Read once during setup, distinguish missing/valid/malformed/incompatible/unavailable. Preserve corrupt/future original where possible, use safe in-memory defaults + diagnostic, no silent rewrite. Store desired/effective/persisted revision and status independent; validated update, one bounded coalescing writer, actual confirmed write, no render/tick persistence. Explicit reset or supported migration only; multi-tab preference limitation documented.

## Blueprint library

idb@8.0.4 candidate, generic IndexedDB tool and owner supplied schema. DB rivet-paradox-blueprints candidate v1, object store blueprints, opaque external libraryRecordId (UUID candidate collision checked add), positive safe revision initial1; not semantic part IDs. Store persistence owner app/stores/blueprints/persistence and settings/persistence, domain pure codecs/migrations. Create add, read/list, replace/delete expectedRevision. All non-IDB async work before transaction; same readwrite transaction compare current revision and update/delete, await tx.done (request success != commit), abort coupled failure. Upgrade deterministic bounded supported steps inside versionchange; blocked/terminated/quota/denied/conflict explicit, no auto data deletion. Retain safe incompatible record with compatibility status, no silent migration/replacement; export/retry/user-authorized deletion available.

## External Blueprint file

Versioned UTF-8 JSON kind rivet-blueprint, formatVersion1 and .rivet-blueprint.json candidates; optional bounded metadata distinct semantic description. File.size pre-read, 2MiB raw UTF-8 ceiling candidate, fatal decode, single leading BOM policy, export no BOM. Bounded linear lexical preflight before JSON.parse respecting escapes/strings, reject duplicate decoded and forbidden keys and excessive nesting. Zod4.6.7 strict schema candidate (not installed), no coercion/unknown strip; runtime finite/safe integers and exact shape, then Game pure semantic compatibility/validation, contextual recreation ordinary command. Candidate <=1000 total parts, <=4000 physical+functional links, depth<=16, name128/description4096 Unicode code points and byte limits; normalized expansion and work bounded separately. Schema version, DB version, record revision, definition/catalog and checkpoint compatibility distinct. No fake migrations, arbitrary file paths, executable content, hidden native snapshot/database export. Export bounded allowlisted data and safe filename, revoke Blob URL with actual lifetime; supported safe incompatible file preservation explicit.

Verify actual LocalStorage failures/corrupt/future, write ordering; real IDB concurrent revision, upgrade blocked and abort after request success, quota/denial, file hostile size/depth/escaped duplicates/encoding, roundtrip and Game semantic reject.

## Source trace

- [6.32 ARCH-STORE01–22](../../../../stages/06-architecture/32-storage-and-serialization.md)
- [5.16 storage candidates](../../../../stages/05-tech-stack/16-storage-and-serialization.md)
- [Game semantic Blueprint](../../../../game/sections/blueprints.md)
- [8.21 completion](../../../../stages/08-roadmap/21-singleplayer-and-blueprint-completion.md)
- [App owner](app-flow.md)
- [Startup read](app-lifecycle.md)
