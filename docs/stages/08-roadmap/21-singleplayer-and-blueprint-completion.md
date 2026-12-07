# Rivet Paradox — Singleplayer & Blueprint Completion

## 8.21 — Singleplayer & Blueprint Completion

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main cae9bc544619773b9248c36cd7918ac19c8f3032.  
**Status:** Production milestone planning only. Q16/M07 NOT_RUN.  
**Sources:** [06-architecture/23-environment-modes-and-resources.md](../06-architecture/23-environment-modes-and-resources.md), [06-architecture/24-blueprint-architecture.md](../06-architecture/24-blueprint-architecture.md), [06-architecture/25-game-state-and-snapshots.md](../06-architecture/25-game-state-and-snapshots.md), [06-architecture/26-state-history-and-recovery.md](../06-architecture/26-state-history-and-recovery.md), [06-architecture/32-storage-and-serialization.md](../06-architecture/32-storage-and-serialization.md), [06-architecture/33-match-and-session-architecture.md](../06-architecture/33-match-and-session-architecture.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [07-networking/35-gameplay-state-and-event-synchronization.md](../07-networking/35-gameplay-state-and-event-synchronization.md), [07-networking/49-complete-protocol-and-public-contracts.md](../07-networking/49-complete-protocol-and-public-contracts.md), [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [03-risk-prioritization-and-evidence-model](03-risk-prioritization-and-evidence-model.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [16-game-foundation-and-headless-slice](16-game-foundation-and-headless-slice.md), [17-client-and-presentation-foundation](17-client-and-presentation-foundation.md), [19-energy-signals-combat-and-destruction](19-energy-signals-combat-and-destruction.md), [20-early-shared-vertical-slice](20-early-shared-vertical-slice.md).

## 1. Objective and milestone

M07 completes standalone Sandbox mechanics and portable Blueprint/library workflows; Q16 hard predecessors actual Q14,Q10, with transitive Q12/Q11/Q06/Q09. Earlier design/pure schema/library prep can proceed independently, no circular full Solo requirement before M06. Q16 completes all applicable required domain owner leaves, including those needed by later shared modes; actual Arena and remote enablement tested Q17, final catalog/RP-01/UI/content acceptance Q18. Conditional Delta not forced; missing mandatory leaf blocks dependent exit, not scope deletion. Preserve22 MVP-S,14 AC and24 catalog candidates; focus MVP-S15/17/21/22 and all applicable local mechanics. No new IDs, dependencies, code, assets, provider, CI or Blind change, no tests at Stage8.

Alternatives: persistent full world or arbitrary native snapshot export (reject); Blueprint as copy of live ECS/runtime (reject); network loopback for Solo (reject); same semantic direct Full Game, independent portable graph and library, explicit trusted in-memory checkpoint maintenance (accept). No account/cloud requirement, nested module runtime, arbitrary scripting or auto-save world introduced.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-SBQ01 | Complete required owner contract matrix |
| ROAD-SBQ02 | Separate M07 and Q17 enablement |
| ROAD-SBQ03 | Source-independent continuous Solo |
| ROAD-SBQ04 | Explicit storage-degraded operation |
| ROAD-SBQ05 | Portable flat data-only Blueprint |
| ROAD-SBQ06 | Blueprint local identity and frame |
| ROAD-SBQ07 | Scope-safe capture and external edge policy |
| ROAD-SBQ08 | Exact definition compatibility and migration |
| ROAD-SBQ09 | Contextual advisory preview |
| ROAD-SBQ10 | Atomic ordinary recreation and new IDs |
| ROAD-SBQ11 | Bounded strict UTF-8 portable codec |
| ROAD-SBQ12 | Revision-checked IndexedDB repository |
| ROAD-SBQ13 | Explicit library workflows and independent draft |
| ROAD-SBQ14 | Trusted complete in-memory checkpoint |
| ROAD-SBQ15 | Exact history membership and branch policy |
| ROAD-SBQ16 | Controlled maintenance and new incarnation |
| ROAD-SBQ17 | Shared Blueprint transport conditional |
| ROAD-SBQ18 | Actual Solo acceptance and handoff |

## 3. Work packages

SB01–SB12 are local plan IDs, final WPs later8.24/25/29. 12 nodes, 19 hard internal edges, acyclic. SB01 qualification checks Q14/Q10 actual exit for milestone integration, not all preliminary work. SB06/07 can prepare independently of live placement after portable contract; SB09 joins supported live continuation; SB11 does not require full Q17 physical proof to complete contract readiness. Every package records actual allowed paths, exact supported owner/fixture/version, prerequisites, independent oracle and observed evidence/failure disposition. No staffing or calendar assumption.

| ID | Hard internal predecessors | Owner | Output | Required exit evidence |
| --- | --- | --- | --- | --- |
| SB01 | — | Architecture / all domain owners | Complete required leaf inventory and accepted Q14/Q10 evidence | Exact owner/profile matrix, actual supported leaves and unresolved mandatory gates |
| SB02 | SB01 | Game Modes / Environment / Match | Complete Solo Sandbox lifecycle/rules | Actual one-participant scenario, ordinary actions, explicit pause/restart/end and no transport |
| SB03 | SB01 | Game Blueprint / Definitions | Portable flat description and pure compatibility | Closed data-only schema, local identity/frame/config/graph oracle and exact catalog revision |
| SB04 | SB03 | Game Blueprint / Projection | Scoped capture, draft validation and preview | Actual coherent capture, external cuts, independent owned DTO, no mutation or hidden facts |
| SB05 | SB02,SB04 | Game Construction / Resources / Blueprint | Atomic recreation via ordinary FIFO | Actual fresh IDs, full geometry/graph/cost validation, current state and P11 result |
| SB06 | SB03 | Core File / App Domain | Bounded portable file codec | Actual strict UTF-8/lexical/schema/semantic fixtures, exact limits and compatibility |
| SB07 | SB06 | Core Storage / App Stores | IndexedDB library and revision transactions | Actual upgrade/blocked/quota/concurrent replacement and tx.done evidence |
| SB08 | SB04,SB05,SB07 | App Features / Match / Presentation | Library/editor/import/export/recreate workflows | Actual no-Game library, independent draft, normal browser placement and confirmed outcomes |
| SB09 | SB02,SB05 | Game State / History | Complete trusted continuation and retention | Actual all-enabled-owner checkpoint/restore, pending Blueprint payload, identity and branch evidence |
| SB10 | SB08,SB09 | Match / App / Verification | Controlled Solo maintenance and complete scenario | Actual fresh context/scheduling, no persistence of full snapshot, transport factory trap |
| SB11 | SB05,SB06,SB09 | Domain / Match Protocol | Complete contract parity and shared Blueprint readiness | Owner schemas, scope, inline/staged contract tests; shared enable only actual Q17 profile |
| SB12 | SB10,SB11 | Architecture / Verification | Q16/M07 qualification dossier | Actual scope/acceptance, storage/restore/fault/independence and Q17 handoff |

## 4. Complete owner contract inventory

Extend actual thin Q05/Q09/Q14 manifest (DC L01–L10) into versioned leaf register. For each required use: MVP/AC/source decision, actual owner/kind, payload and units/limits, exact shape and runtime parser, ownership/scope/phase/current predicates, initial/config revision, result/denial/event/projection and maximum compact/transfer bytes, actual handler, positive and negative oracle, profile enabled/conditional/blocked, evidence revision. Separate semantic leaf from registry outer envelope, no generic payload. Exact owner leaves for all mandatory applicable operations and final mode/config rules required; no invented names, no assumption all72 variants enabled.

| Family | Q16 required scope and boundary |
| --- | --- |
| L01 config/roster | Exact Sandbox1–2 and Arena2-side candidate config and rule/definition refs; Q17 actual shared mode proof |
| L02/L03 discrete/held | All required catalog/config/construction, character/seat/control, energy/signal, combat/field and Blueprint operations plus mode leaves, exact safe input semantics |
| L04 results/reasons | Actual admission/committed outcomes and bounded scope-safe denials, no caller-supplied result |
| L05 state | Complete authorized owner sections and reference closure incl Blueprint sufficient-data capture; no trusted checkpoint exposed |
| L06 Delta | Conditional only exact-base proof per8.15, disabled if not qualified |
| L07 events | Actual committed facts versus optional cues, exact target/causal identity |
| L08 Blueprint | Portable graph, pure validation, capture/preview/recreate and conditional shared staging |
| L09 ScopedActualModeResult | Exact committed terminal mode outcome vs no result/unknown and terminal precedence; interruption not winner; actual shared-mode proof Q17 |
| L10 reason/correlation | Exact finite subsets, no hidden existence oracle; 1105 disabled unless qualified |

Revalidate required leaves on definitions/owner changes. Final catalog/RP-01 content-specific integration follows8.23 without deferring known mandatory mechanics to a fake schema pass. Actual contract completeness vs profile enablement separately reported. Q17 may expose missing leaf or prove new version; invalidate affected Q16 evidence and rerun, not quietly waive. Do not equate complete G3 schema plan with runtime proof.

## 5. Solo Sandbox

One actual Full Game, one direct Match runner, one semantic participant, independent Presentation scoped read; no room, invitation, local pair, protocol serializer, relay, ICE or SDK initialization. App shell/library/settings usable without Game; explicit start from valid scenario, no Lobby handshake. Actual transport/protocol factories throw and monitor invocation count=0 across start/play/pause/restore/restart/leave and library import/export; actual shipped lazy import/egress checks with required static assets already available. Not a service worker/offline reload guarantee or claim browser never fetches app assets. No hidden network requirement for Game or persistence.

Continuous Sandbox no mandatory winner; validated immutable world/mode/catalog config, actual operator spawn/clearance and explicit containment/recovery rules; RP-01 final authored yard8.23, ED-S01 compatible yard for mechanics. Unlimited construction acquisition explicit tag, not Infinity, operational power/condition/custody/cost invariants and complexity bounds unchanged. Separate finite-budget fixtures current cumulative cost, no automatic refund for dismantle/removal, no duplicate acquisition on install, reconfiguration/repair as owner rules. Authorized respawn/recovery only actual supported policy; no free restore of machine/charge/resources. Restart new independent Game, not live reset. End without winner per actual mode/lifecycle evidence, abort/fault separate.

60Hz direct runner per6.33, max4 confirmed steps/callback, admitted elapsed<=100ms; Solo specifically discards excess whole-step external debt after cap, preserves fractional remainder and accounts clamp/discard, no skipped logical ticks or replay. Clarifies earlier HF/CF integration: shared >100ms interrupts, Solo policy differs. Zero dt/no due step preserves eligible unsubmitted work, causal aim/action. Pause local via eligible Game lifecycle and stop runner; hidden suspension stop automatic progression/rebase clock, blur neutralizes affected input, no automatic held resume. Q06 actual current neutral/revoked evidence or supported safe ordinary progression contract, pending Game FIFO cannot be cleared or replayed. If unproven, block automatic resume and offer explicit end. No hidden release tick. Read/visual while paused independent, no Game step from render, menu/route not implicit session creation. Actual startup/cancel/late cleanup as CF/Q11.

## 6. Portable Blueprint semantic contract

Blueprint description is a data-only creation recipe, not save of an existing machine or permission/cost entitlement. Distinct from scoped ParticipantState (current authorized read/apply), trusted Full checkpoint (complete continuation) and external library record (metadata/revision). Game Blueprints owns pure validate/compatibility, scope-safe capture/preview and expansion into ordinary Construction batch; Definitions exact catalog, Construction physical topology/placement, Energy/Signals functional links, Automation config, Modes current cost, World new IDs. No reverse Blueprint dependency in Construction, no file/storage IO or network identity in Game. App pure domain codecs and editor drafts independent of live state.

| Portable section | Required semantics |
| --- | --- |
| Format / compatibility | external kind/version, exact definition/revision refs, optional bounded approved dependency descriptors |
| Parts | unique positive safe local IDs, definition ref, allowed editable config/material and rigid pose |
| Physical edges | independent local edge identities, exact endpoints/socket/frame/connection definition and authored limits |
| Functional links | typed energy/signal graph and endpoint capability/port keys, direction and config |
| Control config | local capability/channel references and declarative source roles; no participant binding/lease |
| Metadata | bounded external name/description/tags as approved, no price/ownership authority |

Flat self-contained baseline, no recursive modules or auto library lookup. No world/participant/native IDs, solver bytes, live velocity/sleep/condition/charge/custody/inventory, controller memory/timers/held state/queues, budget, grants, arbitrary URL or executable content. Preserve exact supported physical cycles/parallel relations and separate functional graphs, validate reference closure/occupancy and owner compatibility, typed remap not string replacement. Unknown field/default deny; only documented optional defaults. Local ID namespace separate from libraryRecordId and world Entity ID. Capture may assign dense local IDs in deterministic source order without exposing original IDs. New recreated occurrences distinct, exact private local-to-new mapping, authorized scoped new IDs only.

Blueprint frame B explicit eligible reference part or permitted supplied finite frame. RH Y-up SI metres XYZW, WFromPart=WFromB compose BFromPart. No scale/shear/mirror except explicitly approved semantics. Capture from same coherent committed boundary, not visual/predicted pose or native COM. Example independent geometric oracle: B-frame local (1,0,0), target origin(10,0,5) and +90deg about Y gives world(10,0,4); identity local orientation maps to actual target rotation, relative distances preserved. Use nonidentity part rotation/socket fixture and sign-invariant quaternion comparison, actual owner tolerance frozen. Articulated observed pose legal only if preserves authored zero/reference/limits and anchors, otherwise reject or explicit reviewed correction, no silent redefining joint. Preserve surviving topology not resurrect broken edges.

Capture explicit authorized selected IDs, optional expansion only explicit policy and scope, permit disconnected composition if valid. Internal links both endpoints selected; cut external links with scope-safe warning/count only if authorized; mandatory unresolved dependency rejects. Limited insufficient facts unavailable, never infer hidden edges/config. No mutation, cost, IDs, history or resource reservation. Revalidate exact current definition and scope on use. Pure validation with supplied immutable catalog can run without Game. Editor draft independent copy; local undo only draft, dependent references explicit remove/rebind. Existing live instances never update after library edit.

Compatibility separates portable schema format migration, semantic catalog/port/config migration, DB structural upgrade, library record revision and checkpoint compatibility. Exact lookup, unknown/future version not current, no guessed substitute. No actual historical migrations before real versions exist. If supported migration later, bounded ordered acyclic trusted mappings, validate old/intermediate/final graph and report behavior changes, independent copy and explicit confirmation for semantic changes; preserve original before successful save. Known safe incompatible document may be retained/exported unchanged with explicit status and policy, not recreated. Unsupported future file reject active import; preserve existing future DB row, do not overwrite.

## 7. Preview and actual recreation

Preview owner query only, current scoped proposed transforms, permitted geometry/diagnostics and current cost, contextual revision advisory. No IDs/debit/locks/native objects or hidden blocker details. P2 ordinary FIFO recreate command retains complete owned normalized description and explicit target frame/optional supported attachment, not external library key. Current permissions, eligible actor, mode, catalog/definition/config, bounds, reach, occupied mounts, current shape queries, candidate-vs-world and candidate-vs-candidate geometry, joint frames/limits, full typed topology and actual work/resource/ID budget. Check aggregate counts and arithmetic before allocation. W1/W2 not file size or automatic creation cap. Reject excessive required work explicitly before mutation. No partial paste or missing wires.

Expand graph into one protected Construction plan, actual new parts/edges and indexes, one coordinated debit after full expected validation; cost from current owner schedule, not metadata. Expected rejection leaves world/budget/custody unchanged; accepted operation ordinal and permitted allocator reservation gaps per existing contract, no recycled live IDs. Unexpected partial native mutation -> cleanup known candidate or Game fault, no fabricated atomic rollback/refund. P11 actual result, UI pending distinct. Ordinary initialization gives new condition/charge/logic defaults and permitted motion exactly like regular acquisition; no source runtime cloned. Any allowed initial stored energy accounted through normal policy. No free restore of damaged source. Finite budget independent oracle: synthetic remaining100, resolved new part/edge costs total80 -> exactly80 debit on successful batch, remaining20; second same-cost expected reject unchanged, preview debit0. Not final prices. Geometry-valid conflict two legitimate admitted plans: first actual apply, second revalidates current world; no stale plan reuse. Capture/recreate round-trip compare semantic graph isomorphism by local IDs/pose/config/port relations, not raw JSON equality or world IDs.

## 8. Portable file codec and input limits

App owns external envelope kind rivet-blueprint, candidate formatVersion1, .rivet-blueprint.json and application/json. Core bounded file/UTF-8/JSON tools neutral, no semantic imports; Zod4.6.7 and idb8.0.4 pinned candidates subject actual8.10 evidence. No new dependency decision. File.size<=2MiB before read, fatal UTF-8, single leading UTF-8 BOM accepted, export no BOM. Bounded linear lexical/structural preflight respecting escaped strings, decoded duplicate object keys (e.g. "id" and "\u0069d"), dangerous keys, malformed tokens, depth/count/string/work limits BEFORE JSON.parse. Strict known keys/no coercion or stripping, finite numbers/safe ints, no accessor/prototype/class runtime values at semantic boundary. Independently validate normalized graph via Game pure owner contracts. Reject zip/gzip, executable code, external URI resolution and native checkpoint. No full input echo/log. Actual CSP compatibility and memory/CPU measured; no claim JSON.parse/Zod alone sufficient.

| Candidate bound from6.32 | Limit |
| --- | ---: |
| Raw UTF-8 envelope | 2 MiB |
| Parts | 1000 |
| Aggregate physical + functional links | 4000 |
| Nesting depth | 16 |
| Name | 128 Unicode code points |
| Description | 4096 Unicode code points |

All apply independently; bytes exactly at/one over, valid actual graph at/one over where other bounds allow, escaped duplicate keys, multibyte text, invalid UTF-8, malformed/unknown/prototype keys, depth and token pressure. Do not assume max parts+links fit max bytes or actual gameplay workload. Candidate lexical token/member/key/string/work and diagnostic caps selected with actual schema and adversarial measurement before enable; no unbounded scanner fallback. Library count/byte/page/preview caps separate: propose initial list page<=50 summaries and one detail loaded per editor, owner review; total DB count/bytes based on measured profile/explicit policy, not browser quota estimate as guarantee. Export validate finite allowlisted data and actual bytes before stringify (avoid NaN->null/undefined omission), safe bounded basename/fixed extension, user-triggered Blob URL, revoke after safe use/cleanup. Download requested not file saved. No absolute portability across incompatible catalogs.

## 9. IndexedDB library and UI transactions

Origin-scoped DB rivet-paradox-blueprints candidate version1, object store blueprints keyed opaque App libraryRecordId (browser CSPRNG UUID candidate, collision checked add), positive safe recordRevision initial1, createdAt/updatedAt external epoch metadata only, normalized owned portable envelope and optional bounded nonauthoritative preview. Index updatedAt with stable primary key tie-break; bounded pagination, no all payloads in Pinia. Record metadata not exported baseline. DB version distinct from portable version and exact Game definitions. Preferences own rivet-paradox:preferences, existing64KiB policy, never clear unrelated data.

Core generic typed IndexedDB/openDB transaction tools, actual owner App DBSchema and upgrade/repository at app/stores/blueprints/persistence; app/domain/blueprints pure format/compatibility helpers via narrow Game pure API. No IDB types outside allowed technical boundary, no IO on import. Explicit open when library needed, not mandatory menu/Solo startup. Use create(add), read/list, replace(expectedRevision), delete(expectedRevision). Prepare normalized owned record and all non-IDB async work before transaction. Same readwrite transaction read current row, verify identity/revision/existence, checked increment and update/delete. Wait actual tx.done, request success insufficient. Candidate conflict example tabs A/B both read rev1, A commits rev2, B expected1 fails, refresh/save-as-new explicit; no last writer wins for Blueprint. Actual two connections/browser tabs test, no fake adapter only. No unrelated await auto-close. Collision bounded new ID retry, not overwrite. DB structural upgrade versionchange transaction, supported bounded transforms only, abort on coupled failure; blocked vs blocking vs terminated distinction, close owned obsolete connection on versionchange, invalidate generation, late open closes. No deleteDatabase auto repair. tx.done not absolute disk/power loss guarantee.

On read validate actual record and current compatibility, usable/incompatible/corrupt/unavailable separate, one bad row does not hide others. Unsupported row retained, no automatic overwrite/delete. Quota/denial/blocked/unavailable explicit, advisory storage estimate, export/retry or explicit confirmed delete, never silently delete user's library. No mandatory persistent storage permission. In-memory draft may remain usable, unsaved vs committed status; no promise across refresh/private mode eviction. Actual IDB/browser support, total records, native/JS custody measured. Close app-owned connections on dispose, no false transaction rollback after actual commit.

Workflow: library list/detail without active Game -> user selects file or captures eligible construction -> bounded validation -> independent draft with compatibility diagnostics -> explicit save-as-new or revision-checked replacement -> actual tx.done -> export requested or select in Build Workspace -> advisory preview -> explicit ordinary recreate command -> P11 actual result. Import alone never spawns. Cancel before committed write leaves library unchanged; actual committed write remains despite later UI cancellation, stale UI generation cannot overwrite current selection. Editor undo only draft. UI text safe, no raw HTML, local metadata not trusted cost. App stores bounded read models not Game/SDK/DB/DOM instances, Match capability owns live intents and maintenance. Actual native input/file/modal/focus paths and canceled async cleanup.

## 10. Trusted complete continuation and History

All enabled semantic owners from Q16 included, not only pose. Actual coherent ready/paused idle capture including pending admitted FIFO and continuationRevision (admissions and committed ticks increment, administrative history/read/pause not). Fixed owner sections: world identities/allocators including gaps, actual native opaque payload and snapshot-local association, definitions/exact build/backend/config/time, character/custody/bindings/held, physical and functional graph/condition, energy/storage/latches/timers/trigger memory, cooldown/causal effects/secondary queue, mode budget/result/RNG and required technical continuation. No open tick-local grant or unresolved partial mutation. Drained observations not replayed. Full opaque genuine runtime capability (private WeakMap or equivalent), independent copies, no raw public bytes or constructor, exact provenance/compatibility before native parse. No persistent world-save or cross-version migration. Limited state and Blueprint never accepted as checkpoint.

Pending recreate command stores owned normalized complete Blueprint payload in saved queue; no DB lookup or resubmit. Test capture with pending command, edit/delete library and mutate caller copy, restore independent actual candidate and execute exactly once according to actual current saved rules. Same-tick distinct revisions; no inferred identity. Hydrate independent native/ECS owner state without regular spawn/debit; validate mapping/finite values/continuation, guarded swap only after successful candidate. Expected failure preserves original state/history; uncertain integrity fault. On success fresh runtime incarnation and Match generation, old tokens/subscriptions/picks/visual samples invalid, rebind scoped read/consumers, debt0, prior ready/paused policy retained, no automatic resume or old held replay. Cleanup failure after committed swap separate from rejected restore. Actual next1/30/120 ticks under same recorded action schedule; exact discrete/ledger/graph/condition/queue and independent physical tolerances from8.11 matching fixture, no cross-platform determinism claim. Faulted instance only already retained genuine snapshot to independent replacement with explicit owner decision, not in-place retry. No automatic nearest recovery.

History optional per instance; existing candidate30 tick interval,20 entries,32MiB logical. Tick0 attempt and committed P11 multiples, no capture on admission/read/frame or failed step. Restored factory seeds supplied handle, absolute cadence; manual capture not implicitly retained. Exact genuine handle membership, one retained per tick, independent immutable handle may outlive eviction/dispose, actual external/native/temp allocation measured separately. Oversized candidate skip preserves old entries; bounded preflight and oldest eviction only when candidate fits; diagnostic not failed tick. Exact tick lookup not nearest. Restore exact retained ancestor keeps prefix through it; foreign/manual/evicted/equal-coordinate-different handle clears and seeds if fits. Failed restore leaves history unchanged, successful restore invalidates abandoned future and administrative context before read, safe empty fallback on postcommit bookkeeping error. clearHistory releases retained references only, no live state change. Analytical example retained ticks0,30,60,90; restore exact60 -> 0,30,60; restore independent different handle at60 -> seed only60. 20 consecutive entries span570 ticks=9.5s, smaller/gapped actual coverage possible. No full replay journal or network rollback. History full maintenance not broad App store or shared player privilege.

Explicit Solo maintenance flow: fence local admission and runner; safe authorized capture/select exact history handle/restore; preserve original coherent state on expected failure; rebind on success; before automatic advance require current safety proof (restored held/pending may be nonneutral, cannot assume clear), fresh press; if unsafe block/end. No extra tick to reset. Mode recovery (respawn/repair) separate ordinary owner rules, not free maintenance rewind or budget bypass. Storage/Blueprint library not rolled back with Game, no side-effect export or IDB writes from restore.

## 11. Shared contract readiness — not shared enablement

Complete domain/codec leaf readiness for Q17. Purpose-bound transfer contracts are separate from DC L09 mode results and must preserve exact compatible content/custody; no arbitrary native state. 7.35/49 inline approved501 Blueprint placement only if exact complete encoded message<=8192B and actual Game limits. Larger allowed portable content conditional existing X purpose blueprint, active R P→A,<=2MiB and actual clipped transfer/CPU/memory/custody limits; no mandatory large upload feature. 901–908 exact descriptor and current route/run/generation/context, one staged upload per participant within aggregate lease, random offer ref, validated portable DTO. 904 verified bytes not Game admission or placement. Later ordinary501 carries exact one-use stagedBlueprintRef, CommandRef and approved target; same participant/context, consume after external reservation even on rejection, no reusable free effect. Verified staging candidate10s clipped parent/context; release on invalidation, no reconnect resume, no transfer-created operation ordinal or placement reservation. Duplicate status only, ordinary Game owns cost/permissions/geometry/P2/P11. No raw File, DB key, native snapshot or arbitrary shared library in wire. SB11 actual strict schema and controlled integration evidence for required applicable leaves; large staged path stays disabled unless separately qualified. Q17 actual physical enablement and recovery/performance evidence; no Q16 proof by claiming transport is already implemented. No new message IDs or mandatory feature removed.

## 12. Integrated scenario and trials

SB-S01 actual accepted ED-S01/CF foundation, one operator in Solo Sandbox fixture, ordinary construction/energy/signals/control/break/improve; save eligible powered machine with actual physical and functional topology. User captures after legal coherent geometry, saves to library, exports, leaves/reloads shell (static assets available), imports in independent draft/library, starts new valid local scenario and recreates at different rotated frame. Verify fresh IDs/current ordinary cost and defaults, actual wheel/energy/signal function and actual damage/split/improve. Capture damaged or depleted source with legal configuration in separate negative clone fixture; recreated condition/charge only normal initialization, original unchanged. Independent finite-budget and overlap conflict rejection. Explicit paused checkpoint/history restore during supported continuation and pending Blueprint, no library rewind, fresh input. If actual geometry cannot legally capture current joint pose, explicit rejection and user-supported valid alternate capture, not silent shape correction. No prebuilt shortcut or new final catalog/yard. Full final art/catalog content later8.23.

| Trial | Actual requirement |
| --- | --- |
| BT01 | Solo menu/start/play/pause/restart/leave with protocol/transport trap and no network requirement after assets available |
| BT02 | Capture selected graph, independent frame/edge/functional config and scope cuts; no live mutation |
| BT03 | Actual export/import round trip and strict malformed/size/version/hostile input rejections |
| BT04 | Actual IndexedDB revision conflict/tx.done/upgrade/quota/blocked/cancel and no destructive reset |
| BT05 | Atomic fresh recreate, current cost/geometry/permissions, expected conflict and partial fault |
| BT06 | Actual restored machine function, no runtime state cloning, legal same-session improvement |
| BT07 | Actual checkpoint continuation incl pending owned Blueprint after library mutation, exact IDs/FIFO/owner facts |
| BT08 | History retention/branch/oversize/fault and controlled restore with fresh context/neutral proof |
| BT09 | Complete required owner leaf manifest, actual scoped results/denials and conditional wire readiness |
| BT10 | Actual ordinary browser/library-without-Game and degraded storage, independent games, lifecycle/CPU/heap/native evidence |

Candidate3 independent reproducible technical runs for required supported scenarios, two actual browser connections for DB race, record all attempts/failures/unknown; actual available browser profile and device list per8.10/15, no fabricated quota/device or human evidence. Preliminary 2MiB parser/graph work and capture/candidate peaks measured separately from Q15 W2. Reuse earlier qualified fixtures only exact revisions. Source owner roots game/src/blueprints,state,history,modes,definitions,construction and client app/domain/blueprints,app/stores/blueprints/persistence, core/platform/tool/storage/indexedDb and filesystem per6.32/41; verify exact leaf paths before production, no scaffolding now. Known test names blueprintRoundTrip.test.ts, snapshotContinuation.test.ts, historyRetention.test.ts, modeRules.test.ts from6.42; actual browser/DB/codec/fault tests owner-local, actual paths resolved. Evidence records commit/lock/schema/catalog/backend/fixture, actual operations, phase/tick and graph/ledger results, byte/custody counters, expected vs actual, sanitized file diagnostics (no raw user data or secrets), browser/OS. No source/CI/test implementation at Stage8.

## 13. Assertion register

20 candidate assertions, 112 distinct original risk IDs checked against8.4–8.8. All PARTIAL / NOT_RUN / BLOCKED. Individual source row oracle and closure retained, no risk disposition changes. Exact final WP mapping8.24/25/27/29.

| Assertion | Package | Original risks | Action/oracle |
| --- | --- | --- | --- |
| SB-A01 | SB01/11 | ARCH-BPR21,ARCH-PROJR01,ARCH-MATCHR01,ARCH-STORER01,NET-PROTR02 | Actual source graph, complete owner leaf manifest, no reverse dependency or transport/storage role in Game |
| SB-A02 | SB02/10 | ARCH-MATCHR03,ARCH-MODER06,ARCH-MODER07,ARCH-MODER10,NET-PROTR04 | Actual ordinary Solo with protocol/transport/SDK factory and network traps, no mandatory persistent storage; same semantic rules |
| SB-A03 | SB02 | ARCH-MODER03,ARCH-MODER04,ARCH-MODER13,ARCH-MODER14,ARCH-MODER18 | Actual spawn/bounds/recovery, unlimited construction distinct from energy/custody and finite cumulative budget; no free reset |
| SB-A04 | SB03 | ARCH-BPR01,ARCH-BPR02,ARCH-BPR03,ARCH-BPR04,ARCH-BPR10 | Strict local IDs/ref namespaces, actual independent asymmetric frame oracle, no native/world/authority/runtime data |
| SB-A05 | SB03/04 | ARCH-BPR05,ARCH-BPR06,ARCH-BPR07,ARCH-BPR08,ARCH-BPR20 | Actual cycle/parallel/articulated graph and typed functional links; scope/cut/dynamic pose and insufficient facts handled |
| SB-A06 | SB03/06 | ARCH-BPR12,ARCH-BPR13,ARCH-BPR14,ARCH-STORER15 | Exact compatible definitions, trusted supported migration only, preserve source and reject unsupported nested/foreign version |
| SB-A07 | SB04/05 | ARCH-BPR15,ARCH-BPR16,ARCH-FEATR11,ARCH-FEATR12 | Advisory preview, current overlap/occupied socket/stale anchor/permissions at P2; local draft undo not world rewind |
| SB-A08 | SB05 | ARCH-BPR09,ARCH-BPR17,ARCH-BPR18,ARCH-MODER15,ARCH-MODER16,ARCH-MODER17,ARCH-MODER19 | Fresh new IDs/config graph and ordinary initial condition/charge/custody; exact aggregate current debit; expected batch reject unchanged, native fault explicit |
| SB-A09 | SB06 | ARCH-BPR11,ARCH-STORER02,ARCH-STORER11,ARCH-STORER12,ARCH-STORER13,ARCH-STORER18 | Raw size before read, invalid UTF-8/BOM/depth/escaped duplicate/prototype keys, strict shape, forbidden checkpoint/executable fields |
| SB-A10 | SB07 | ARCH-STORER05,ARCH-STORER06,ARCH-STORER07,ARCH-STORER08,ARCH-STORER09 | Actual add collision and two-tab expectedRevision CAS, abort vs tx.done, separate library identity, no unrelated await/clear |
| SB-A11 | SB07 | ARCH-STORER10,ARCH-STORER16,ARCH-STORER17,ARCH-STORER19,ARCH-STORER20 | Actual upgrade blocked/terminated/quota/late open, invalid records preserved, failure isolated, close/URL custody and actual CSP |
| SB-A12 | SB08 | ARCH-STORER14,ARCH-FEATR03,ARCH-FEATR07,ARCH-FEATR08,ARCH-FEATR15 | Actual import draft/save/export no live mutation, bounded summaries, user-confirmed recreate through Match, pending versus actual result |
| SB-A13 | SB09 | ARCH-STATER01,ARCH-STATER02,ARCH-STATER03,ARCH-STATER04,ARCH-STATER05,ARCH-STATER06,ARCH-STATER07 | Actual trusted provenance/compatibility before native parse, safe boundary, independent data, same tick different revision and no file snapshot |
| SB-A14 | SB09 | ARCH-STATER08,ARCH-STATER09,ARCH-STATER10,ARCH-STATER11,ARCH-STATER12,ARCH-STATER14 | Actual native mappings, allocator gaps, consumed observation and complete owner continuation; independent next1/30/120 ticks |
| SB-A15 | SB09 | ARCH-BPR19,ARCH-STATER13,ARCH-STATER15,ARCH-HISTR11 | Pending Blueprint contains complete owned data; delete library and mutate original draft before restore, exact saved FIFO, no resubmit or duplicate spawn/debit |
| SB-A16 | SB09 | ARCH-STATER16,ARCH-STATER17,ARCH-STATER18,ARCH-STATER19,ARCH-STATER21,ARCH-STATER22 | Candidate acquisition failure preserves original, actual guarded swap, postcommit cleanup separate, new incarnation and real continuation bounds |
| SB-A17 | SB09 | ARCH-HISTR01,ARCH-HISTR02,ARCH-HISTR03,ARCH-HISTR04,ARCH-HISTR06,ARCH-HISTR07,ARCH-HISTR08,ARCH-HISTR09,ARCH-HISTR10 | Actual tick0/cadence/exact handle ancestry and charge, oversized preserves old, failed restore retains history, postcommit diagnostic distinct |
| SB-A18 | SB10 | ARCH-HISTR13,ARCH-HISTR14,ARCH-HISTR16,ARCH-HISTR17,ARCH-MATCHR13,ARCH-MATCHR15,ARCH-FEATR06 | Explicit eligible maintenance only, safe pause/restore/rebind/fresh press, faulted replacement from retained handle, no shared recovery or unrestricted undo |
| SB-A19 | SB11 | NET-SECR24,ARCH-PROJR02,ARCH-PROJR04,ARCH-PROJR06,ARCH-PROJR10,NET-FULLR02 | Actual scope-safe complete owner leaves and strict wire compatibility; inline/staged upload has no effect until actual authorized command, unknown distinct |
| SB-A20 | SB12 | ARCH-PRR11,ARCH-TESTR01,ARCH-HISTR15,ARCH-HISTR19,ARCH-MATCHR19,TS-NTR04 | Actual browser/headless source and independent Solo proof, bounded logical and measured actual memory/CPU; no W2, release or persistent-world claim |

Evidence PLAN static only; A actual source/declaration/AST; U/P independent unit/property/fuzz; I actual Game/Match/Local; F actual named fault/custody; E actual browser normal UI and lifecycle; N physical route later Q17; B measured workload/denominators. Mock storage or synthetic codec alone cannot qualify actual IDB/physics or normal UI. No empirical pass. Changed schema/config/handler/catalog/solver/lock invalidates relevant evidence.

## 14. Q16/M07 exit and handoff

DoR actual Q14/Q10 and transitive prerequisites, current M05 gameplay and Q06/Q09; independent prep not early pass. Exit actual SB01–12, complete required owner contract matrix and runtime checks, ordinary fully playable local Sandbox mechanics, portable capture/save/import/export/recreate with fresh IDs/current costs and atomic rejection, actual IndexedDB concurrency/failure, independent compatible trusted continuation and history, safe explicit maintenance and actual Solo transport absence. Exact mandatory local acceptance must pass; final content and physical shared mode tests later, no reduction of required MVP. Q16 does not depend on Q15 complete W2; Q17 requires Q16 and Q15. Full G3/G6 closure requires actual applicable complete evidence, currently BLOCKED/NOT_RUN; all risks open. No automatic fallback world-save, nested module, free power or remote staging. If missing mandatory support, hold relevant exit and review alternative rather than fake pass. Handoff8.22 owner-approved complete leaf manifest, actual scoped command/state/event/result/denial/config and portable graph contracts, exact shared readiness and conditional staged limits, ordinary mode/budget/condition policies, Q06/restore separation. No shared unrestricted maintenance restore or library mutation authority. Static 12 nodes/19 known hard edges no cycle; 20 assertions/112 source IDs checked. Actual final definitions, exact leaf signatures, lexical caps, IDB total limits/compatibility, physical continuation/heap and required device evidence unresolved. No code, tests, provider, dependency, config, CI, assets or Blind change.

## 15. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-SBQR01 | Complete profile inferred from thin Q14 schemas | Critical | Inventory each mandatory leaf and concrete runtime evidence |
| ROAD-SBQR02 | Solo lazily creates protocol or SDK | Critical | Actual source/lazy graph and factory/egress traps |
| ROAD-SBQR03 | Storage outage blocks normal local play | Critical | Explicit independently degraded library and in-memory draft |
| ROAD-SBQR04 | Unlimited construction implies energy/repair free | Critical | Distinct owner ledgers and actual rule tests |
| ROAD-SBQR05 | Blueprint copies native IDs or live authority | Critical | Strict local namespaces and forbidden fields |
| ROAD-SBQR06 | Capture traverses hidden or unselected relations | Critical | Explicit selection and scope closure |
| ROAD-SBQR07 | Dynamic joint pose changes reference frame | Critical | Independent owner pose/limit validation |
| ROAD-SBQR08 | Old definition silently substituted | Critical | Exact revision or trusted reviewed migration |
| ROAD-SBQR09 | Draft preview authorizes stale placement | Critical | Full P2 current validation |
| ROAD-SBQR10 | Batch recreates geometry but loses functional links | Critical | Whole graph and cost in one plan |
| ROAD-SBQR11 | New instances clone charge/damage/custody | Critical | Ordinary initialization only |
| ROAD-SBQR12 | File read before byte bound or lexical work | Critical | Pre-read size and bounded lexical scan |
| ROAD-SBQR13 | Escaped duplicate or unsafe keys admitted | Critical | Decoded key oracle before JSON.parse |
| ROAD-SBQR14 | IDB request success treated as durable commit | Critical | Actual tx.done and explicit durability limits |
| ROAD-SBQR15 | Stale revision overwrites other tab | Critical | Same transaction CAS and explicit conflict |
| ROAD-SBQR16 | Automatic destructive DB repair | Critical | Preserve original; bounded recovery/export |
| ROAD-SBQR17 | Library ID or key becomes pending Game command | Critical | Owned complete normalized description |
| ROAD-SBQR18 | Checkpoint omits newly integrated state | Critical | All owner manifest and independent continuation |
| ROAD-SBQR19 | Forged snapshot reaches native parser | Critical | Runtime opaque provenance and exact compatibility |
| ROAD-SBQR20 | Restore changes original on candidate failure | Critical | Independent acquisition and guarded swap |
| ROAD-SBQR21 | History guesses ancestry from equal tick | Critical | Genuine exact handle membership |
| ROAD-SBQR22 | Restore replayed input or old visual context | Critical | Fresh incarnation and explicit eligible resume |
| ROAD-SBQR23 | Local storage limits treated as simulation caps | High | Separate graph/file/library/W2 budgets |
| ROAD-SBQR24 | Shared staged upload treated as authorized placement | Critical | Conditional exact one-use custody and normal Game command |
| ROAD-SBQR25 | Unverified browser quota/parser/native footprint | High | Actual browser and measured resource evidence |
| ROAD-SBQR26 | Solo milestone claimed final content/full shared | High | Separate Q16, Q17 and Q18 gates |

All open. Next **8.22 — Multiplayer & Arena Completion**.
