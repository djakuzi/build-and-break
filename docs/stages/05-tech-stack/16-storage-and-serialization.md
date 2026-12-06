# 5.16 — Storage & Serialization

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** технологии и форматы-направления выбраны; схемы, совместимость и практическая надёжность не подтверждены.
**Основания:** [Plan](00-tech-stack-plan.md), [Technical Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Language](03-programming-language.md), [Physics](06-physics-engine.md), [ECS](07-ecs-and-game-core-libraries.md), [Mathematics](08-mathematics.md), [Simulation](09-simulation-technologies.md), [State](12-state-management.md), [Assets](15-assets-and-resource-pipeline.md), [GDD Blueprints](../02-game-design/16-blueprints.md), [GDD Physics](../02-game-design/06-physics-system.md), [MVP](../02-game-design/17-mvp.md), [Blueprint Interface](../04-ui-ux/12-blueprint-interface.md), [Settings](../04-ui-ux/14-settings-and-pause.md).

## 1. Цель и границы

Выбрать локальные технологии хранения, Blueprint format, runtime validation, версионирование, контролируемое состояние и историю Game. Сохранить GD-BP01–15, GD-P17, UX-BP01–15 и независимость Game от внешнего хранения, браузера, UI и сети. Различать описание, физический экземпляр, актуальное состояние, snapshot, историю действий, настройки и библиотеку. Не выбирать окончательные схемы/контракты, сетевой формат, save-game campaign, автоматический rollback или полную историю ревизий. Не устанавливать зависимости, не писать код и прототипы.

## 2. Сравнение и выбор

| Область | Основной путь | Альтернативы / ограничения |
| --- | --- | --- |
| Structured local persistence | IndexedDB + idb | Raw IndexedDB, Dexie, localForage |
| Small preferences | LocalStorage + JSON | IndexedDB if justified |
| Blueprint exchange | Versioned UTF-8 JSON | CBOR/MessagePack optional after evidence |
| Runtime schema validation | Zod | Ajv/Valibot/explicit validators |
| Semantic validation | Game-owned rules | Не делегировать schema library |
| Physics checkpoint | Rapier Uint8Array | Verify exact build and restore |
| Game history | Bounded memory, full checkpoints candidate | Deltas/replay later if proven |
| External full save | Optional IndexedDB record | Not mandatory MVP |
| File exchange | File API + Blob download | File System Access optional |
| Compression | No mandatory codec | Native gzip/deflate candidate |

На дату исследования npm latest idb 8.0.4 (ISC), zod 4.6.7 (MIT). Это кандидаты, не установленные пакеты. idb предоставляет Promise-based доступ к IndexedDB, не собственный database engine. Zod обеспечивает schema validation, не проверку игровой допустимости. Dexie и localForage не требуют облака, но дополнительные абстракции не нужны на стартовом пути. Сравнение качественное, не benchmark. Точные версии и typecheck с выбранным TS — 5.19/5.22/9.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-SS01 | Storage Strategy | Browser-local tiered persistence |
| TS-SS02 | IndexedDB Access | Thin idb wrapper |
| TS-SS03 | Ownership | External storage and portable domain state |
| TS-SS04 | Settings | Small versioned LocalStorage preferences |
| TS-SS05 | Blueprint Library | IndexedDB records and indexes |
| TS-SS06 | Blueprint Format | Versioned UTF-8 JSON document |
| TS-SS07 | Blueprint Semantics | Portable configuration not live instance |
| TS-SS08 | Runtime Validation | Zod 4.6.7 candidate |
| TS-SS09 | Validation Layers | Structural, semantic and contextual checks |
| TS-SS10 | Untrusted Input | Bounded data-only import |
| TS-SS11 | Serialization Semantics | Explicit portable data representation |
| TS-SS12 | Versioning and Migration | Independent version axes and explicit migrations |
| TS-SS13 | Transactions and Multi-tab | Atomic records and explicit transaction completion |
| TS-SS14 | Quota and Recovery | Best-effort storage with export and recovery |
| TS-SS15 | File Exchange | File input and Blob download |
| TS-SS16 | Snapshot Composition | Domain checkpoint plus native physics bytes |
| TS-SS17 | Controlled Recovery | Version-bound validated restore |
| TS-SS18 | History | Bounded Game-owned memory history |
| TS-SS19 | Compression and Integrity | Uncompressed baseline and optional compression |
| TS-SS20 | Verification and Scope | Failure-first validation and persistence tests |

## 4. Решения

### 5.16.1. Storage Strategy (TS-SS01)

- A. Backend database.
- B. LocalStorage for all data.
- C. Mandatory cloud sync.
- D. Browser-local tiered persistence.

**Принято:** D. IndexedDB для структурированных библиотечных данных, LocalStorage для небольших preferences, in-memory Game state/history. Ни регистрации, ни обязательного сервера, облачной БД или сети. Внешнее сохранение полного мира не становится обязательным MVP. Хранилище не является источником игровых полномочий.

### 5.16.2. IndexedDB Access (TS-SS02)

- A. Raw IDB requests everywhere.
- B. Dexie as mandatory ORM.
- C. localForage key-value abstraction.
- D. Thin idb wrapper.

**Принято:** D. Выбрать idb@8.0.4 (npm latest на дату исследования, ISC) как небольшой Promise-based wrapper с типизированным DBSchema, openDB и tx.done. Raw IndexedDB — резерв; Dexie (Apache-2.0) подходит для более сложных запросов, localForage — для key-value, не нужны сейчас. Не выбирать облачные дополнения. Совместимость exact versions/TS проверяется в 5.19/9; npm packages не установлены.

### 5.16.3. Ownership (TS-SS03)

- A. Game imports IndexedDB.
- B. Pinia owns saved worlds.
- C. Storage callbacks mutate solver.
- D. External storage and portable domain state.

**Принято:** D. Game получает/проверяет предметные описания и данные, выполняет контролируемые операции capture/update/restore, может хранить собственную историю. Не импортирует IndexedDB, LocalStorage, File, DOM, Pinia, renderer, transport. Внешний storage adapter владеет DB connections и file operations. Не выбирать точные имена Game API, schemas и архитектурные модули до 6. Проверка правил Game не переносится в storage.

### 5.16.4. Settings (TS-SS04)

- A. Persist entire Pinia.
- B. Store every key separately every frame.
- C. Require storage before startup.
- D. Small versioned LocalStorage preferences.

**Принято:** D. Сохранять только явно разрешённые настройки UI/языка/графики/аудио/управления, небольшой JSON envelope с version и defaults. LocalStorage синхронный: не писать из tick/render loops, применять controlled save/coalescing. Обрабатывать SecurityError, QuotaExceededError, недоступность/повреждение, оставлять in-memory preferences и сообщать фактический статус. Не сохранять secrets, transport instances, snapshots или произвольный Pinia state. Сохранённые настройки не изменяют правила режима.

### 5.16.5. Blueprint Library (TS-SS05)

- A. One enormous JSON string.
- B. File system required.
- C. DB equals game inventory.
- D. IndexedDB records and indexes.

**Принято:** D. Библиотека доступна без активной Game (UX-BP02). Кандидат records: stable library ID, validated description, metadata, timestamps/revision where needed, compatibility status derived from current definitions, optional preview Blob; отдельные indexes по необходимым полям. Не утверждать store names и schema. Создание нового record и замена существующего — разные операции; удаление записи не демонтирует объекты. Не хранить preview как обязательный источник характеристик. Сложный revision history не обязательный MVP.

### 5.16.6. Blueprint Format (TS-SS06)

- A. Opaque native solver bytes.
- B. Serialize live ECS world.
- C. Mandatory compressed binary.
- D. Versioned UTF-8 JSON document.

**Принято:** D. Открытый JSON как основной переносимый Blueprint, кандидат extension .rivet-blueprint.json, application/json. Envelope distinguishes kind, formatVersion, dependency/definition versions, optional metadata and description. Имя расширения и полей — кандидаты, не утверждённая схема. JSON легко читать и отлаживать; размер и parse costs измерить. Не включать произвольный код, remote assets/URL imports, текущие physical handles или runtime objects. MessagePack/CBOR/binary — только при доказанной потребности, не основной обмен чертежами.

### 5.16.7. Blueprint Semantics (TS-SS07)

- A. Copy current object identity and inventory.
- B. Save physics world as reusable machine.
- C. Trust imported cost and mass.
- D. Portable configuration not live instance.

**Принято:** D. Сохранить GD-BP01–15: локальные идентификаторы деталей, ссылки на проверенные определения, relative transforms, configuration, internal physical/energy/signal connections and declared dependencies. Не наследовать автоматически повреждения, заряд, velocity, actual inventory, права, ресурсы или ID исходных экземпляров. Стоимость, масса и допустимость вычисляются по текущим определениям/правилам, не из пользовательских metadata. Внешние связи не привязывать к случайным объектам. Новое размещение создаёт новые идентичности и проходит полную Game validation. Вложенные модули не расширяют обязательный MVP; при поддержке ограничивать recursion и expansion.

### 5.16.8. Runtime Validation (TS-SS08)

- A. TypeScript cast as validator.
- B. Handwritten parser for all schemas.
- C. Multiple validation frameworks.
- D. Zod 4.6.7 candidate.

**Принято:** D. Выбрать zod@4.6.7 (npm latest на дату исследования, MIT) для структурной runtime validation. safeParse, typed schemas, explicit strictObject policy for versioned envelopes, finite numbers, bounded strings/arrays. Не включать автоматическое coercion для недоверенных игровых значений. Принимаемые неизвестные поля, defaults и миграции определять явно; z.object может удалять неизвестные поля, что нельзя путать с отклонением. Не использовать runtime code generation z.compile/new Function или optional JIT как обязательный путь; проверить CSP-compatible configuration pinned Zod, размер и TypeScript 7/6 совместимость. Ajv/JSON Schema и Valibot — альтернативы при необходимости, не дополнительные deps. Не использовать schema library как замену предметных правил, не валидировать каждый inner physics step через Zod.

### 5.16.9. Validation Layers (TS-SS09)

- A. JSON parse proves valid Blueprint.
- B. UI authorizes placement.
- C. All validation only at import.
- D. Structural, semantic and contextual checks.

**Принято:** D. Порядок: bounded file/read and parse → version/schema validation → definition compatibility and graph invariants → mode/participant/resource/placement validation Game при применении. Проверять duplicate IDs, dangling links, port compatibility, finite/range values, orientation, dimensions, allowed types, dependency cycles and expansion. Импорт сохраняет описание, не размещает физические объекты. После устаревшего preview повторять актуальную проверку. Game использует независимые предметные validators для всех источников действий, не только файлового импорта. Zod допустим для source-agnostic schemas, без browser imports; placement logic остаётся Game.

### 5.16.10. Untrusted Input (TS-SS10)

- A. Trust file extension/MIME.
- B. Parse unlimited nested JSON.
- C. Merge imported object into app state.
- D. Bounded data-only import.

**Принято:** D. Ограничивать байты до чтения, depth/count/strings/graph expansion до дорогостоящей обработки; JSON.parse не предоставляет depth limit, необходима безопасная стратегия до recursive validators и нормализации. Кандидатные защитные ceilings для будущего прототипа: 2 MiB raw UTF-8, 1000 parts, 4000 links, nesting depth 16, metadata name 128 characters, description 4096 characters. Не утверждать это как баланс/лимит мира; проверить согласованность с MVP и реальными конструкциями, суммарные expanded counts и время validation. Не eval, dynamic import, external URL fetching или unsafe recursive merge; reject dangerous keys where applicable, build fresh allowlisted records, no prototype pollution. Ограничивать число errors/diagnostic output. Reject or explicit repair, no silent substitutions. Пределы и exact counting rules — 6/8/11.

### 5.16.11. Serialization Semantics (TS-SS11)

- A. JSON.stringify arbitrary objects.
- B. Serialize all typed arrays as JSON implicitly.
- C. structuredClone equals portable format.
- D. Explicit portable data representation.

**Принято:** D. Для Blueprint — plain data, конечные numbers, safe integers/explicit string IDs, arrays/records, единицы 5.8 и XYZW. JSON.stringify преобразует NaN/Infinity в null, пропускает undefined в объектах и не сериализует BigInt без специального преобразования; Map/Set/typed arrays требуют явной схемы. Проверить значения до записи. structured clone пригоден для поддерживаемых IDB types (Blob, ArrayBuffer, typed arrays), но не сохраняет произвольные class prototypes/functions и не заменяет portable format. Не сериализовать Vue proxies, Rapier wrappers, GPU/audio resources. Не утверждать bytewise canonical JSON, hash или deterministic equality без отдельного формата.

### 5.16.12. Versioning and Migration (TS-SS12)

- A. One version for all data.
- B. Always accept future versions.
- C. Delete database on upgrade.
- D. Independent version axes and explicit migrations.

**Принято:** D. Различать DB schema integer version, Blueprint format version, definitions/catalog compatibility, Game snapshot schema and exact physics build, optional library record revision. Versioned parsers/migrations в контролируемом порядке: читать старую поддерживаемую схему, преобразовать, валидировать результат, сохранять после успешной проверки. Future/incompatible versions отклонять или показывать как недоступные без молчаливой замены деталей. Сохранить исходник до успешной миграции при доступном месте; не обещать поддержку всех исторических версий. Изменение DB schema через versionchange transaction; не удалять пользовательскую БД как default recovery. Точные migration support windows — 6/15.

### 5.16.13. Transactions and Multi-tab (TS-SS13)

- A. Save success at request success.
- B. Await remote fetch inside transaction.
- C. Silently overwrite concurrent changes.
- D. Atomic records and explicit transaction completion.

**Принято:** D. Для связанных изменений использовать один подходящий IDB readwrite transaction, подтверждать сохранение после tx.done, ошибки/abort обрабатывать. Не вставлять unrelated async work между IDB operations: transaction может auto-close; prepare/validate before opening. Complete означает commit, не абсолютную гарантию сохранения после power loss; strict durability option по необходимости и проверке. Для нескольких вкладок — blocked/blocking/versionchange/terminated handling, close old connection and user feedback. При replacement проверять revision/current record within transaction, не молча терять изменения; BroadcastChannel optional notification, не lock/authority. Не обещать multi-tab gameplay synchronization.

### 5.16.14. Quota and Recovery (TS-SS14)

- A. Assume unlimited persistent storage.
- B. Automatically request persistence as guarantee.
- C. Delete all records when full.
- D. Best-effort storage with export and recovery.

**Принято:** D. Storage scoped by origin (scheme/host/port), а не Pages repo path; namespace keys/database per application, migration across origin needs export/import. navigator.storage.estimate approximate usage/quota, persist/persisted optional, может отказать; даже persistent storage пользователь может удалить. Private mode, eviction, quota, disabled storage, transaction failure и data corruption обрабатывать; never claim permanent backup. Не автоматически удалять Blueprint ради cache. Предлагать export, cleanup optional resources/explicit deletion, in-memory fallback where meaningful. Solo без доступного persistent storage не обязан терять возможность игры после доступности ресурсов; не обещать offline cold start.

### 5.16.15. File Exchange (TS-SS15)

- A. Require File System Access API.
- B. Clipboard code only.
- C. Backend upload required.
- D. File input and Blob download.

**Принято:** D. Импорт через user-selected File/File API (input accept как подсказка, не validator), drag-drop optional. Проверить size, UTF-8 decoding policy and actual JSON content, не доверять extension/MIME. Экспорт валидного Blueprint в Blob и browser download через object URL, безопасное имя файла и revokeObjectURL после безопасного завершения использования, не преждевременно. Не заявлять что файл сохранён на диск лишь по запуску download. File System Access, clipboard codes, ZIP и multiplayer direct share не обязательны. Не расширять импорт до произвольных assets or native snapshots.

### 5.16.16. Snapshot Composition (TS-SS16)

- A. Save only transforms.
- B. Use Rapier bytes as whole Game.
- C. Serialize all browser objects.
- D. Domain checkpoint plus native physics bytes.

**Принято:** D. Game Snapshot — согласованное состояние на безопасной границе симуляции: domain graph, identity/mappings, participants/rules, resources, damage/energy/signals, simulation time/config, relevant pending state, controller/system state and RNG state if used; Rapier World.takeSnapshot() Uint8Array — candidate physics payload. Перечень не полная схема. ECS serialization tools можно использовать после проверки, но не считать их complete Game state. Определить обязательные данные для следующего tick, exclude UI/render/audio/transport. Capture must be owned independent data, no references to scratch/current mutable stores; восстановление состояния не равно повторному созданию Blueprint.

### 5.16.17. Controlled Recovery (TS-SS17)

- A. Deserialize any external WASM snapshot.
- B. Mutate live Game piecemeal before validation.
- C. Assume restore is cross-version and deterministic.
- D. Version-bound validated restore.

**Принято:** D. World.restoreSnapshot создаёт новый World; native bytes считать opaque и совместимыми только с подтверждённой exact build/config, не публичным стабильным форматом. Не принимать произвольные недоверенные physics bytes из Blueprint/файла или будущей сети без отдельного безопасного решения; header/schema validation не доказывает безопасность WASM parser. Проверить совместимость, размер, provenance, mapping and all domain invariants. Кандидат prepare candidate state/world → validate → controlled replace at safe boundary, preserve original on failure where feasible, dispose failed/new/old resources by ownership; измерить peak memory. Game-controlled update/restore API не произвольная запись в ECS. Проверять stale handles, pending actions, histories, events, view discontinuity, exact next-step behavior. Не обещать cross-platform replay/rollback or snapshot migration. Network state representation — 7.

### 5.16.18. History (TS-SS18)

- A. Keep all states forever.
- B. Store every tick in IndexedDB.
- C. Replay inputs always reproduces state.
- D. Bounded Game-owned memory history.

**Принято:** D. Сохранить GD-P17: Game может хранить предыдущие согласованные состояния и историю действий, независимо от источника. Начальный подход full checkpoints in memory + optional bounded action history; ring buffer/count/byte budget candidates, не mandatory checkpoint every tick. Предварительные workload hypotheses: checkpoint every 30 ticks at candidate 60 Hz, up to 20 checkpoints and 32 MiB history byte budget, evict oldest when either bound reached; compare alternative intervals and sizes. Это около 10 s nominal coverage (9.5 s span between 20 evenly spaced snapshots), может быть меньше при memory cap. Account for domain+physics+metadata/action logs and capture temporaries; oversized checkpoint handling explicit. Не обещать восстановление каждого tick, точный replay, rewind in live match или free undo. Final cadence, policy and access — 6/7/8/5.21. Не писать snapshots на диск в hot loop.

### 5.16.19. Compression and Integrity (TS-SS19)

- A. Base64 every byte in JSON.
- B. Mandatory custom binary codec.
- C. Checksum equals authenticity.
- D. Uncompressed baseline and optional compression.

**Принято:** D. Blueprint plain JSON baseline; native snapshot binary kept as Uint8Array/ArrayBuffer where supported, no mandatory Base64. gzip/deflate via CompressionStream/DecompressionStream optional after measurement; do not accept compressed input by default; if introduced enforce compressed and decompressed size limits, streaming abort and ratio/work bounds. MessagePack/CBOR/custom binary candidates only on actual need and separate schema/version review; protocol stage 7. Optional checksum/hash can detect accidental corruption, not prove trust/authorship/authority. Web Crypto optional outside Game or independent implementation if needed; no client secrets. No additional compression dependency selected.

### 5.16.20. Verification and Scope (TS-SS20)

- A. Claim storage reliable from docs.
- B. Install and prototype now.
- C. Test only happy-path JSON.
- D. Failure-first validation and persistence tests.

**Принято:** D. Проверить round-trip Blueprint, graph cycles and local IDs, strict schema and numeric values, old/future versions, missing definitions, oversized/nested input, prototype keys, no side effects on invalid import, no resource duplication on create. Проверить IDB transaction abort/complete, blocked upgrade, concurrent writes, quota/eviction simulation, actual private mode behavior, export/import across origins, LocalStorage denied, reload and corrupt records. Snapshot test with Rapier topology changes, restore failure preserves coherent state, next step, exact build compatibility, history memory/capture cost, independent Game instances. Synthetic/fake IDB tests не заменяют real browser checks. Benchmarks and fuzz/property tests — 5.20/5.21/11/13. No code/deps/prototypes at 5.16.

## 5. Матрица данных (не архитектура)

| Данные | Владелец | Представление / хранение |
| --- | --- | --- |
| Preferences | External settings | Small versioned JSON, LocalStorage |
| Blueprint description | Portable domain data | JSON-compatible, IndexedDB record or file |
| Library metadata/preview | External library | IndexedDB, optional Blob |
| Construction instance | Game | Domain identity, physical objects, not Blueprint |
| Current simulation | Game | ECS/domain/solver runtime |
| Game checkpoint | Game capture/restore | Domain state + native physics bytes candidate |
| Previous states/actions | Game | Bounded memory |
| External checkpoint record | External storage if required | IDB structured data/binary; not mandatory MVP |
| UI draft/selection | Vue/Pinia | Transient; explicit persistence only |
| Asset cache | External resource manager | Not authoritative library or Game state |

Blueprint does not copy live instance IDs, resources, damage, charge, velocities or inventory automatically. Snapshot includes necessary runtime continuation state and is not a reusable construction description. UI/editor undo is neither Game restore nor arbitrary repair. Game knows no IndexedDB or file API.

## 6. Концептуальные потоки

Import: select file → byte/work bounds → parse → version/schema check → semantic/dependency check → preview/explicit save → IDB transaction commit. Placement: choose description → contextual Game validation → actual resource/creation result. Successful import does not mean successful placement; successful transaction does not guarantee permanent storage.

Capture: Game coherent boundary → owned domain checkpoint + candidate Rapier bytes → bounded internal history or permitted external operation. Restore: compatible candidate data → prepare/validate new state and physical world → controlled replacement → dispose by ownership → refresh external projections. This is a direction, not finalized API, transaction/rollback implementation or network protocol.

## 7. Кандидатные ограничения и расчёты

| Параметр | Начальный кандидат | Статус |
| --- | --- | --- |
| Blueprint file | 2 MiB raw UTF-8 | Security/work hypothesis |
| Components / links | 1000 / 4000 | Import validation candidates; not world limit |
| Nested module depth | 16 | Expanded size also bounded |
| Metadata name / description | 128 / 4096 characters | Counting semantics later |
| History interval | 30 ticks at 60 Hz | Compare capture cost |
| History count | 20 checkpoints | Candidate upper bound |
| History retained bytes | 32 MiB | Candidate aggregate bound, peak temporaries measured separately |
| Compression | None by default | Optional measured optimization |

At 60 Hz, 30 ticks = 0.5 s; 20 evenly spaced checkpoints span 9.5 s between oldest and newest (approximately 10 s nominal coverage). Actual history may be shorter due to byte budget and capture policy. Example: 20 × 1 MiB = 20 MiB before metadata/action log/temporary overhead; 20 × 4 MiB = 80 MiB, therefore count alone is insufficient. All numbers are independently proposed starting hypotheses, not confirmed hard requirements. Do not conflate file limits with instance caps, security bounds with balance, or history coverage with rollback guarantee. Final budgets and tests in 5.21/6/8/11.

## 8. Будущие проверки

| Сценарий | Критерий |
| --- | --- |
| Blueprint round-trip | Config, local transforms, internal links and definitions preserved |
| Identity/resources | New placement creates new IDs, validates costs, no duplication |
| Invalid files | Size/depth/expansion, unsafe keys, invalid numbers, graph errors; bounded work and no side effects |
| Compatibility | Supported old version migration, unknown future version, missing definitions, no silent substitution |
| Library | Add/replace/delete, metadata/preview, access without active Game |
| Transaction | Abort/complete, quota, concurrent edit, versionchange/blocked |
| Preferences | Denied storage, corrupted JSON, defaults, allowed values only |
| Export/import | UTF-8, safe filename, download initiation vs actual persistence, cross-origin transfer |
| Browser storage | Real target browsers, private mode, quota and eviction behavior, reload |
| Capture/restore | Domain and physics topology, mapping, tick, next-step invariants, failed restore |
| History | Count/byte bounds, memory peak, capture/restore latency, no live replay side effects |
| Isolation | Game without browser storage/Vue/network, two independent worlds |
| Toolchain | idb/Zod types, exact versions, CSP and license notices |

Ни одна практическая проверка не выполнена. 5.20 — инструменты; 5.21/8 — бюджеты и приоритеты; 11/13 — реализация и проверки. Native IDB behavior cannot be fully inferred from mock tests.

## 9. Источники

Документальное исследование 2026-12-06. Проверены опубликованные сведения и документация, не запуск pinned dependencies.

| ID | Источник | Основание |
| --- | --- | --- |
| S01 | [IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) | Structured data, indexes, transactions |
| S02 | [Using IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) | Upgrade and transaction lifecycle |
| S03 | [IDB transaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/transaction), [complete event](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event) | Commit/durability |
| S04 | [Blocked event](https://developer.mozilla.org/en-US/docs/Web/API/IDBOpenDBRequest/blocked_event) | Multi-tab upgrade |
| S05 | [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) | Synchronous preferences |
| S06 | [Storage quotas/eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API) | Origin, estimate, persistence |
| S07 | [idb npm](https://www.npmjs.com/package/idb), [repository](https://github.com/jakearchibald/idb) | 8.0.4, ISC, tx.done, transaction lifetime |
| S08 | [Dexie](https://github.com/dexie/Dexie.js), [localForage](https://github.com/localForage/localForage) | Alternatives |
| S09 | [Zod npm](https://www.npmjs.com/package/zod), [intro](https://zod.dev/) | 4.6.7, MIT, TypeScript |
| S10 | [Zod schemas](https://zod.dev/api), [basic usage](https://zod.dev/basics) | safeParse, strictObject, finite number |
| S11 | [Zod 4.6](https://zod.dev/blog/zod-4-6), [compilation](https://zod.dev/compile) | Optional code generation and CSP concerns |
| S12 | [JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify) | Serialization limitations |
| S13 | [Structured clone](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm) | Cloneable types and lost prototypes |
| S14 | [File API](https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications), [Blob size](https://developer.mozilla.org/en-US/docs/Web/API/Blob/size) | User-selected files, byte limits |
| S15 | [createObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static), [revokeObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static) | Download resource lifecycle |
| S16 | [Rapier JS serialization](https://rapier.rs/docs/user_guides/javascript/serialization/), [World API](https://rapier.rs/javascript3d/classes/World.html) | Native snapshot/restore |
| S17 | [Compression Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API) | Optional gzip/deflate |

Rapier JS docs confirm Uint8Array and restore method, not complete Game state, stable cross-version interchange or safety for untrusted bytes. Exact native build compatibility is a conservative requirement pending tests. Zod optional compilation can use new Function; verify configuration and CSP behavior of actual package. No dependency installation or benchmark.

## 10. Риски

| ID | Риск | Приоритет | Этапы |
| --- | --- | --- | --- |
| TS-SSR01 | Blueprint импорт обходит предметные правила/дублирует ресурсы | Критический | 6, 11, 13 |
| TS-SSR02 | Недоверенный файл, чрезмерная глубина/объём, unsafe merge | Критический | 6, 11, 13 |
| TS-SSR03 | Неполное или несовместимое Game/physics восстановление | Критический | 6, 7, 11, 13 |
| TS-SSR04 | Повреждение живого состояния при неудачном restore | Критический | 6, 11, 13 |
| TS-SSR05 | Потеря локальных данных из-за quota/eviction/origin change | Высокий | 9, 11, 13 |
| TS-SSR06 | Ошибки миграций, блокировки DB и concurrent replacement | Высокий | 6, 11, 13 |
| TS-SSR07 | Неподдерживаемые definitions и silent substitutions | Высокий | 6, 11 |
| TS-SSR08 | История и временные копии превышают память/step budget | Высокий | 5.21, 8, 11 |
| TS-SSR09 | JSON precision, serialization и identity mapping | Высокий | 6, 11, 13 |
| TS-SSR10 | idb/Zod/TS/CSP incompatibility | Высокий | 5.19, 5.22, 9 |
| TS-SSR11 | Stale UI state и effects после restore | Высокий | 6, 11, 13 |
| TS-SSR12 | Ложное подтверждение записи/экспорта и ненадёжный backup | Высокий | 6, 11, 13 |

Все риски открыты. Не считать выбранный storage доказательством долговечности, security или воспроизводимости. Критические риски должны попасть в ранние разрешённые проверки Roadmap.

## 11. Итог

20 решений TS-SS01–TS-SS20. IndexedDB + idb@8.0.4 (ISC), LocalStorage for preferences, versioned JSON Blueprint, Zod@4.6.7 (MIT), domain + native Rapier snapshot candidate, bounded independent Game history, explicit transaction/migration/import validation. Версии, форматы, защитные пределы и стартовый history profile выбраны самостоятельно в рамках шага. Никакие окончательные схемы, лимиты мира, сетевой протокол, автоматический rollback или обязательное сохранение полного матча на диск не утверждены. Практические тесты не проводились; исходный код, зависимости и инфраструктура не изменены.

Этап 5: 16/22 (72,73%), 298 решений суммарно, 17 документов с планом. Следующий — 5.17 Networking Technologies после сообщения «Дальше».
