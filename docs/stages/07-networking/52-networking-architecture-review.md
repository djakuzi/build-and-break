# Rivet Paradox — Networking Architecture Review

## 7.52 — Networking Architecture Review

**Date:** 2026-12-07  
**Status:** Stage7 delegated architecture design complete after saved-file verification; IMPLEMENTATION, PRACTICAL QUALIFICATION AND RELEASE NOT PASSED.  
**Stage7 baseline:** 77b8372b6955fd342126e5c2d1af624cd608c4cd; **pre-review main:** 031be6a54661ffcd15c1dbe56bc4636bd6d76a2f.  
**Plan:** [Networking plan](00-networking-plan.md), [Project plan](../00-project-plan.md), [Stage6 review](../06-architecture/42-architecture-review.md).  
**Blind:** read-only reference pinned in plan, a82b73ed1be0b34e2282e6b9719ec0ddbba34796; no changes.

## 1. Evidence and audit method

Read all52 preceding networking Markdown documents (plan +51 substeps) at pinned pre-review head in bounded batches. Count physical content lines after trimming terminal blank lines; count numbered decision register rows, not repeated references/headings, and risk rows by explicit Critical/High severity. 7.20 defines decisions in table, not headings. Verified local consecutive ID ranges and unique rows per document, checked relative Markdown filename targets (not every anchor/external URL or every abbreviated reference). Reopened project plan and critical contracts 7.20/22/29/36/42/43/46/47/49/50/51, compared registry descriptors, reparsed merged tree and test delta. This is a document/contract review and static design checks, not runtime conformance or exhaustive semantic verification. No source, dependencies, provider activation, tests or production rollout.

Baseline124 actual blobs unchanged; pre-review176 blobs,52 new networking documents, compare52 commits and52 files. Git Compare aggregate additions 10680 differs from actual content lines 20879; report discrepancy rather than using compare aggregate as physical size. No prior stage changes.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-REV01 | Audit and disposition | Design phase complete after this file verified; implementation and release NOT qualified |
| NET-REV02 | Identifier reconciliation | Canonicalize 7.46 IDs without rewriting historic docs |
| NET-REV03 | Requirement and mode scope | Preserve 24 networking requirements, shared Sandbox and Arena as actual MVP gates |
| NET-REV04 | Authority and ownership | One Full Game; separate Limited for Host-local and Guest |
| NET-REV05 | Protocol inventory | 72 stable IDs, 11 families; strict default-deny |
| NET-REV06 | Status phase correction | 603/604 active only after recovery completes |
| NET-REV07 | Time and command safety | Fixed 60Hz and actual coherent P11; no unsafe tick |
| NET-REV08 | Scoped synchronization and latency | Full-first correctness; conditional Delta and no speculative canonical mutation |
| NET-REV09 | Start, failure and recovery | Distinct barriers and bounded interruption; no host migration |
| NET-REV10 | Resource and time refinements | Explicit latest candidate budgets |
| NET-REV11 | Infrastructure qualification | Trystero 0.27.0 conditional, no approved remote profile |
| NET-REV12 | Merged structure | Preserve historical trees plus explicit test delta |
| NET-REV13 | Verification and risk closure | 40 scenario groups, 50 prior risk families routed, no practical tests |
| NET-REV14 | Roadmap transition | 8 Roadmap next, not implementation authorization |
| NET-REV15 | Final review and closure | Documentation complete; production acceptance deliberately open |

## 3. Decisions

### 7.52.1. Audit and disposition (NET-REV01)

**Принято:** All52 pre-review docs fetched at pinned head in bounded batches; parsed actual lines, severity-bearing risk rows, decision rows (7.20 register rather than heading), contiguous IDs and relative Markdown file targets. No missing target, no claim external/anchor/reference completeness or exhaustive semantic proof. Baseline124 blobs unchanged; 52 new networking docs, no code/dependencies. Final document is canonical precedence for explicit refinements only.

### 7.52.2. Identifier reconciliation (NET-REV02)

**Принято:** 7.36 retains NET-RES01..16 and NET-RESR01..28. All7.46 decisions NET-RES01..19 map to NET-RSRC01..19 and risks NET-RESR01..40 to NET-RSRCR01..40. 16 decision and28 risk bare collisions; 59 total aliases in §4, source-qualified keys mandatory for historical references; no ambiguous unqualified cross-reference. Canonical uniqueness established, original literal duplicate IDs retained for provenance; no assertion they have been textually renamed. New references use canonical IDs. No loss/dedup of rows.

### 7.52.3. Requirement and mode scope (NET-REV03)

**Принято:** Trace all NET-REQ01..24 in §5. Solo remains direct independent path, not substitute for remote shared acceptance. No new modes or server/registration/mandatory paid infrastructure. Preserve public source-neutral Game, Engine boundaries and GDD rules. Actual two-computer Sandbox/Arena gate unpassed.

### 7.52.4. Authority and ownership (NET-REV04)

**Принято:** App read/intent only; Core technical, Match session/protocol/authority/sync, Presentation owned scoped visual state. Solo one Full without transport; shared local/remote same encoded deferred protocol, no mutable shared Game, no SDK/Engine direct import from Match. P11 actual truth, committed result separate state/receipt/lifecycle. Exact root matrix6.3, grouped graph7.50 retained; actual source graph unavailable.

### 7.52.5. Protocol inventory (NET-REV05)

**Принято:** Verified7.20 original71 exact ID/name/direction/context/class/cap preserved in7.49 plus605. 8 context variants; 12B header, strict UTF8 JSON except raw903, ordered L/T/R/X exact next and B/Q exact transaction unsequenced. 16 explicitly conditional rows not total unclosed variants. Type/schema/handler/owner predicates/reason subsets and max serialization all require concrete proof before activation; no arbitrary unknown payload. Structural outer shapes not executable complete schema.

### 7.52.6. Status phase correction (NET-REV06)

**Принято:** 7.49 rows603/604 'explicitly eligible recovering' conflict with7.42 exact status only after actual recovery active. Supersede that phase text: no603/604 during recovery arm, refresh or before current postgate authority activation. Existing current active own retained exact ref query only; no replay, ordinal reset or new execution. Update later implementation registry/fixtures, no new ID or payload. Preserve other exact eligibility, explicit correction §6.

### 7.52.7. Time and command safety (NET-REV07)

**Принято:** Max4 completed steps per pump, >100ms shared debt/delta interruption; 30Hz input opportunities/50ms held refresh/<100ms pending/250ms lease. Authority independently validates, round-robin eligible FIFO; no remote timing authority, heartbeat renewal, rollback, hidden release tick or accepted FIFO cancellation. If safe actual coherent neutral/revoked proof and no conflicting accepted pending work absent and cannot be established without prohibited step, end promptly. Domain proof unresolved, not presumed successful recovery.

### 7.52.8. Scoped synchronization and latency (NET-REV08)

**Принято:** 10/8/5Hz opportunities, 8192B frame; complete authorized projection not Full checkpoint. Actual retained ACK anchor for Delta and exact apply/identity; 705 only intact ordered route. No routine bulk, hidden scope truncation, prediction or lag rewind. Presentation read-only interpolation and local feedback; W2 feasibility open, qualify Delta if needed, no gameplay downgrade.

### 7.52.9. Start, failure and recovery (NET-REV09)

**Принято:** Startup both prepared and both observed and both locally accepted306 before first tick; recovery same surviving Full/Run/seat, same proven binding or one atomic rotated proof commit; both1008 prepared then1009 arm then both1008 activationObserved, actual safety and activation before postgate fresh702/605. 5s old route child,180s parent,2 replacement attempts,1 commit; no reload/host migration or automatic Solo. Guest local silence not authority result. Actual result preserved; unknown otherwise.

### 7.52.10. Resource and time refinements (NET-REV10)

**Принято:** 7.47 sender ordinary byte burst32KiB/count32 supersedes192KiB/128; rates64KiB/s and96/s retained, receiver192KiB/128 token caps and aggregate ingress128KiB/128 reserve16. Out256KiB/256 reserve32. Bulk32KiB/s,16/s,4KiB frame/3072 raw. Remote<=2.5MiB plus byte/count/time preflight and purpose cap; Local4MiB and deadline, source/reassembly4MiB. Logical limits not native physical guarantees, no compression. Parent time clipping and mandatory safety independent.

### 7.52.11. Infrastructure qualification (NET-REV11)

**Принято:** Nostr target five common approved relays, zero approved of30 inventory; Cloudflare STUN candidate, Google reserve, TURN disabled; no default providers/paid activation. Require actual public SDK ordered unit and identity/custody/native resource/HOL evidence, approved providers and viable physical routes. Raw WebRTC or PeerJS reviewed alternatives only. No auto fallback; if no viable profile block affected multiplayer release.

### 7.52.12. Merged structure (NET-REV12)

**Принято:** Reparse7.50 tree1563 unique names, add41 isolated candidate test paths7.51, union1604 includes final review path already planned. All actual176 pre-review blobs included; no casefold/file-dir conflict. 188 candidate production additions from7.50,42 refinements; no Game/Engine additions. 7.50 51-node143-edge design DAG not actual import proof. No actual source or new test files.

### 7.52.13. Verification and risk closure (NET-REV13)

**Принято:** 7.51 risk-family matrix covers1,458 source rows through7.50, not individual assertion evidence. Add 34 7.51 risks and this review risks; qualified keys/canonical mapping. All risks remain open until specific scenario/assertion/oracle/evidence status; no coverage percentage or inferred test pass. No practical tests at stage7. Mandatory schema, authority, safety, security, actual custody and W2 qualification independent.

### 7.52.14. Roadmap transition (NET-REV14)

**Принято:** Stage8 risk-first milestones and dependencies with owner, entry/exit gates; stage9 Foundation,10 Documentation & AI Agents,11 Production and authorized feasibility spikes,12 Code Quality Audit,13 Testing & Audit,14 CI/CD,15 Release with permission,16 Final Documentation. Stage8 plans tests and decision gates only. Prioritize real SDK/provider and W2 representation, neutral safety, closed Game leaves and early thin two-player slice before broad content. No actual prototypes now.

### 7.52.15. Final review and closure (NET-REV15)

**Принято:** Independent content line count vs compare mismatch reported; use physical line count (trim terminal blank lines), one register row per definition, aliases not new records. Preserve historical docs, no previous stage modifications. Save/reread exact final file and verify head/tree/diff. Stage7 52/52 only when verified; Stage0–7 documentary milestones8/17, not implementation percent. Do not begin stage8 in this document.

## 4. Identifier reconciliation — canonical namespace

7.36 state validation/resync [source](36-state-validation-and-resynchronization.md) keeps its NET-RES family. 7.46 resource protection [source](46-network-resource-protection-and-diagnostics.md) uses canonical NET-RSRC / NET-RSRCR from this review forward. All original definitions remain immutable, source-qualified references resolve using this mapping. Bare historical NET-RES / NET-RESR values overlapping both documents are ambiguous unless document specified. No global search/replace; avoid altering history or silently merging risks. The canonical mapping applies to ALL19 decisions and ALL40 risks of7.46 including noncolliding tails, for consistent namespace. 59 aliases are not new decisions/risks.

| Source-qualified old ID | Canonical ID |
| --- | --- |
| 7.46:NET-RES01 | NET-RSRC01 |
| 7.46:NET-RES02 | NET-RSRC02 |
| 7.46:NET-RES03 | NET-RSRC03 |
| 7.46:NET-RES04 | NET-RSRC04 |
| 7.46:NET-RES05 | NET-RSRC05 |
| 7.46:NET-RES06 | NET-RSRC06 |
| 7.46:NET-RES07 | NET-RSRC07 |
| 7.46:NET-RES08 | NET-RSRC08 |
| 7.46:NET-RES09 | NET-RSRC09 |
| 7.46:NET-RES10 | NET-RSRC10 |
| 7.46:NET-RES11 | NET-RSRC11 |
| 7.46:NET-RES12 | NET-RSRC12 |
| 7.46:NET-RES13 | NET-RSRC13 |
| 7.46:NET-RES14 | NET-RSRC14 |
| 7.46:NET-RES15 | NET-RSRC15 |
| 7.46:NET-RES16 | NET-RSRC16 |
| 7.46:NET-RES17 | NET-RSRC17 |
| 7.46:NET-RES18 | NET-RSRC18 |
| 7.46:NET-RES19 | NET-RSRC19 |
| 7.46:NET-RESR01 | NET-RSRCR01 |
| 7.46:NET-RESR02 | NET-RSRCR02 |
| 7.46:NET-RESR03 | NET-RSRCR03 |
| 7.46:NET-RESR04 | NET-RSRCR04 |
| 7.46:NET-RESR05 | NET-RSRCR05 |
| 7.46:NET-RESR06 | NET-RSRCR06 |
| 7.46:NET-RESR07 | NET-RSRCR07 |
| 7.46:NET-RESR08 | NET-RSRCR08 |
| 7.46:NET-RESR09 | NET-RSRCR09 |
| 7.46:NET-RESR10 | NET-RSRCR10 |
| 7.46:NET-RESR11 | NET-RSRCR11 |
| 7.46:NET-RESR12 | NET-RSRCR12 |
| 7.46:NET-RESR13 | NET-RSRCR13 |
| 7.46:NET-RESR14 | NET-RSRCR14 |
| 7.46:NET-RESR15 | NET-RSRCR15 |
| 7.46:NET-RESR16 | NET-RSRCR16 |
| 7.46:NET-RESR17 | NET-RSRCR17 |
| 7.46:NET-RESR18 | NET-RSRCR18 |
| 7.46:NET-RESR19 | NET-RSRCR19 |
| 7.46:NET-RESR20 | NET-RSRCR20 |
| 7.46:NET-RESR21 | NET-RSRCR21 |
| 7.46:NET-RESR22 | NET-RSRCR22 |
| 7.46:NET-RESR23 | NET-RSRCR23 |
| 7.46:NET-RESR24 | NET-RSRCR24 |
| 7.46:NET-RESR25 | NET-RSRCR25 |
| 7.46:NET-RESR26 | NET-RSRCR26 |
| 7.46:NET-RESR27 | NET-RSRCR27 |
| 7.46:NET-RESR28 | NET-RSRCR28 |
| 7.46:NET-RESR29 | NET-RSRCR29 |
| 7.46:NET-RESR30 | NET-RSRCR30 |
| 7.46:NET-RESR31 | NET-RSRCR31 |
| 7.46:NET-RESR32 | NET-RSRCR32 |
| 7.46:NET-RESR33 | NET-RSRCR33 |
| 7.46:NET-RESR34 | NET-RSRCR34 |
| 7.46:NET-RESR35 | NET-RSRCR35 |
| 7.46:NET-RESR36 | NET-RSRCR36 |
| 7.46:NET-RESR37 | NET-RSRCR37 |
| 7.46:NET-RESR38 | NET-RSRCR38 |
| 7.46:NET-RESR39 | NET-RSRCR39 |
| 7.46:NET-RESR40 | NET-RSRCR40 |

Prior distinct bare decision IDs 1011 for 1027 decision records; prior distinct bare risk IDs 1464 for 1492 records. Exact repeated bare IDs: 16 decisions NET-RES01–16, 28 risks NET-RESR01–28. Canonical unique ID counts equal record counts after applying above rule. Existing7.51 composite risk keys remain valid historical references; use canonical ID plus source key for trace. 7.51's risk-family table need not be rewritten.

## 5. Requirement and MVP trace

[Requirements7.1](01-networking-requirements.md), [Testing7.51](51-network-testing-architecture.md). Design mapping, not actual acceptance; all practical gates NOT_RUN or BLOCKED. No deletion of upstream GDD or MVP acceptance requirements.

| Requirement | Topic | Design trace | Test group | Required practical evidence |
| --- | --- | --- | --- | --- |
| NET-REQ01 | Scope | 7.3/5/18/43 | I03/E02/N02 | Both shared modes on two devices |
| NET-REQ02 | Platform | 7.7–10/44/47 | E01/E03/N01 | Actual supported browser and static artifact |
| NET-REQ03 | Solo | 7.5/48 | A02 | No transport acquisition |
| NET-REQ04 | Infrastructure | 7.9/10/47 | N02/S02 | Approved no-mandatory-cost profile |
| NET-REQ05 | Independence | 7.2/48/50 | A01/A02 | Actual source/declaration/headless closure |
| NET-REQ06 | Ownership | 7.3/5/6/48 | A01/I04/F09 | Actual P11, owner/custody |
| NET-REQ07 | Authority | 7.3/4/43 | I04/F05 | One actual coherent outcome |
| NET-REQ08 | Identity | 7.13–15/42/45 | I01/F03/S01 | Actual origin/seat/proof |
| NET-REQ09 | Lobby | 7.17/18 | I02/I03 | Current consent and both barriers |
| NET-REQ10 | Compatibility | 7.16/49 | U02/S02 | Exact concrete manifest |
| NET-REQ11 | Commands | 7.27/28/49 | I04/I05 | Semantic authorized path |
| NET-REQ12 | Results | 7.29/35 | I04/I06 | Actual P11 and independent evidence |
| NET-REQ13 | Timing | 7.25/26/28 | F01/F08 | Independent clocks and fixed ticks |
| NET-REQ14 | State | 7.30–36 | I07–I10 | Authorized apply/lineage |
| NET-REQ15 | Topology | 7.33/34 | I07/I09/B01 | Actual structural scope and continuity |
| NET-REQ16 | Gameplay | 7.35/40/43 | I04/I07/E02 | Actual game rules and terminal outcome |
| NET-REQ17 | Sync alternatives | 7.30–32/47 | I08/B01/B04 | Actual Full/Delta W2 fit |
| NET-REQ18 | Responsiveness | 7.37–40 | E04/B03 | Local feedback and measured fairness |
| NET-REQ19 | Delivery | 7.12/22–24 | U03–U05/N01/N03 | Actual ordered units and bounded queues |
| NET-REQ20 | Recovery | 7.41–44 | F02–F05/E03 | Actual safety and same surviving authority |
| NET-REQ21 | Security | 7.45/49 | U01/U02/S01/S02 | Scope, origin, proof and no leak |
| NET-REQ22 | Resources | 7.46/47 | U04/F06/F07/B01/B02 | Actual bounds and performance |
| NET-REQ23 | Diagnostics | 7.46/48 | S01/E04/F09 | Unknown distinguished, redacted evidence |
| NET-REQ24 | Evidence | 7.51/52 | All applicable | Actual evidence, independent release gates |

MVP-AC01/02 static supported deployment remains9/14/15; 03 Solo independent;04 two physical computers;05 shared coherent interaction;06–09 actual construction/control/energy/signals/damage;10 Blueprint portable roundtrip and new IDs/cost (remote transfer conditional; required functionality cannot be silently dropped);11 trusted local checkpoint and independent scoped update;12 actual Arena outcome including interruption;13 source/declaration/runtime independence; infrastructure/no mandatory cost requirement retained. No acceptance claimed. Exact upstream GDD and remaining MVP acceptance definitions remain normative; stage8 maps all upstream acceptance gates, not just networking subset.

## 6. Reconciliation and precedence

| Prior source | Current controlling decision | Consequence |
| --- | --- | --- |
| 7.20 provisional registry | 7.29/49/52 | 71 original +605, no renumber or general RPC |
| 7.21 earlier JSON envelope | 7.22/49 | B/Q no seq; L/T/R/X seq at root |
| 7.20 lobby request | 7.23/49 | Op ordinal and desired state |
| 7.27 timing hint/held fields | 7.28/29/49 | No timingHint; exact lease ref502/503 |
| 7.20/49 603/604 recovery eligibility | NET-REV06, 7.42 | Active only, never during recovery arm/refresh |
| 7.29 safety unresolved | 7.41–43 | No hidden step or FIFO cancellation; end if proof impossible |
| 7.18 startup vs7.42 recovery | 7.48/49 | Separate observed/offer gates;1009 arm only |
| 7.41 5s observation vs7.42 parent | 7.42/43 | Old route child,180s parent; no extension on progress |
| 7.24/37/46 ordinary sender burst | 7.47 | 32KiB/32; retain receiver tokens, native batching still open |
| 7.24/31/46 4MiB document | 7.47 | Remote<=2.5MiB plus clipped preflight; Local4MiB and deadline; memory ceiling unchanged |
| 5.21 ten lifecycle cycles | 7.47/51 | 100 network cycles, actual release and soak |
| 7.36/46 duplicate identifiers | NET-REV02 | Source-qualified historical aliases; canonical RSRC |
| 7.49 outer schema | NET-REV05, 7.51 | Incomplete leaves deny activation, not complete runtime |
| 7.50 merged tree | 7.51/52 | +41 test paths,1604 total design names |

Only explicit supersessions above are made. Earlier documents preserve history. Specific owner phase/purpose/limits apply together; strictest valid cap and earliest deadline win. No revision creates missing Game capability or authorizes network/provider effects. 603/604 correction applies to positive/negative fixtures and later registry implementation, not to historical text. 1105 disabled until safe exact correlation/reason subset; all dependent leaf variants remain closed. 7.49 status 'outer specified' does not imply executable.

## 7. Integrated architecture and budget summary

```mermaid
flowchart LR
 U[Host App/Input] --> HP[Host Player Match / Limited]
 V[Guest App/Input] --> GP[Guest Player Match / Limited]
 HP <-->|Local encoded transport| A[Host Runtime / Authority]
 GP <-->|Remote encoded transport| A
 A <-->|Source-neutral public API| G[Full Game]
 G --> E[Engine]
 HP --> P1[Presentation]
 GP --> P2[Presentation]
```

Runtime flow not import graph. Solo uses direct Match→Full Game, no network. Core transports bytes and technical custody, Match owns admission/session/protocol/time/sync/recovery, Game owns domain facts and semantic state projection, Engine technical physics. No network types in Game/Engine. Both players own independent Limited. No local Full handle shortcut, no additional simulation authority. At P11 coherent actual commit counted once; external outcome may remain unknown, no replay or fabricated winner.

| Limit | Current candidate |
| --- | --- |
| Simulation | 60Hz; max4 completed steps/pump; >100ms shared debt/delta stop |
| Input | 30Hz opportunities,50ms refresh,<100ms pending,250ms lease |
| State | 10/8/5Hz; ordinary frame8192B; Delta exact retained ACK anchor |
| Ordinary sender | 64KiB/s, burst32KiB;96/s, burst32 |
| Ordinary receiver | 64KiB/s cap192KiB;96/s cap128 |
| Outbound/Ingress | 256KiB/256 incl32KiB/32 reserve;128KiB/128 incl16KiB/16 reserve |
| Bulk | 32KiB/s,16/s;4096B frame,3072B raw |
| Transfer | Remote2.5MiB, Local4MiB; purpose cap; source/reassembly each4MiB; <=120s clipped |
| Remote preflight | max(worstEncodedBytes/32768,chunkCount/16)+10 <= min(120,remainingParentSeconds) |
| Liveness | 3s suspect,5s interrupt; input lease independent |
| Recovery | 5s old route child;180s parent;2 replacement attempts,1 commit |
| Cleanup | 2s local wait distinct actual custody; one unresolved retired group |
| W2 network | CPU p95<=1.5ms/frame; live/refresh peak32/64MiB within whole app |
| W2 state age | 500ms degrade,1000ms fence; candidate p95<=300ms since local receipt |

2.5MiB theoretical conservative service ~93.71s plus10s margin, 4MiB ~149.93s plus margin impossible within120s; not actual throughput or memory proof. W2 exact JSON representation size remains unknown; Full-first correctness not release guarantee, qualify exact-base Delta if required or explicit reviewed optimization. No ordinary bulk or silent scope downgrade. 7.47/51 full performance targets and methods retained.

## 8. Open hard gates and roadmap handoff

| Gate | Current state | Required roadmap action / exit evidence |
| --- | --- | --- |
| G1 actual transport | BLOCKED: no source, no conformance | Early isolated pinned Trystero public API spike in authorized implementation; actual ordered inline, identity, max unit, one unresolved action, actual release and HOL; compare alternative only if fail |
| G2 infrastructure | BLOCKED: zero approved relays/STUN profiles | Review common approved endpoints/terms/privacy/limits and viable route profile; no mandatory paid/account, no default; real physical connections when authorized |
| G3 domain schemas | BLOCKED: exact owner leaves missing | Define concrete per-kind command/held/result/state/delta/event/config/Blueprint/reason types, strict runtime and owner predicates; size fixtures before enable |
| G4 safe recovery | BLOCKED: actual domain neutral proof missing | Determine supported nonadvancing proof or explicit domain-only safe transition design; baseline end if impossible, test pending FIFO and actual P11; no hidden tick |
| G5 W2 feasibility | NOT_RUN | Real authored W1/W2/W3 state/CPU/heap/native/cadence/HOL/latency; qualify Full/Delta separately, no unauthorized truncation |
| G6 source independence | NOT_RUN | Actual AST/SFC/declaration closure and headless Game/Engine; independent instances, no SDK outside adapter |
| G7 shared vertical slice | NOT_RUN | Small real two-player Sandbox/Arena core interactions, same P11 and scoped state; explicit failure/end; physical devices required before shared acceptance |
| G8 cleanup/security | NOT_RUN | Strict parse/fuzz, actual scope/identity,100 cycles/30min soak, actual resource quarantine and browser lifecycle |
| G9 risk evidence | BLOCKED: family-level trace only | Individual risk key→scenario→assertion→oracle→evidence/status, close or explicitly accept with authorized review; no skipped-as-pass |
| G10 release | NOT_RUN | Stage12/13/14 audit/test/CI, same artifact, approval stage15; no release from design |

Stage8 Roadmap: prioritize dependency chain (G3/G4 semantic contracts and G1/G2 transport feasibility planning in parallel; G6 foundation; G7 thin vertical slice; G5/G8 measured expansion; G9/G10 acceptance). Plan small measurable milestones, prerequisites, owner and stop/go criteria, not dates invented from absence of implementation. Stage8 does not authorize prototype execution. 9 Foundation,10 Documentation & AI Agents,11 Production with authorized risk-first practical checks,12 Code Quality Audit,13 Testing & Audit,14 CI/CD,15 Release with permission,16 Final Documentation. Keep prior excluded/deferred GDD scope. Next stage begins separately, no code or infrastructure action now.

## 9. Per-document independent recount

Count rows, not unique bare IDs. Critical/High explicit; all other severities zero in these sources. The final line count below is computed from the final content, including this review.

| Source | Lines | Decisions | Risk rows | Critical | High |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Plan](00-networking-plan.md) | 123 | 0 | 0 | 0 | 0 |
| [7.1](01-networking-requirements.md) | 435 | 24 | 26 | 22 | 4 |
| [7.2](02-networking-architecture-principles.md) | 559 | 24 | 24 | 20 | 4 |
| [7.3](03-network-authority.md) | 431 | 25 | 25 | 19 | 6 |
| [7.4](04-trust-model-and-network-topology.md) | 519 | 24 | 27 | 21 | 6 |
| [7.5](05-network-execution-architecture.md) | 637 | 24 | 28 | 24 | 4 |
| [7.6](06-transport-abstraction.md) | 617 | 24 | 28 | 24 | 4 |
| [7.7](07-webrtc-architecture.md) | 624 | 25 | 30 | 23 | 7 |
| [7.8](08-trystero-integration.md) | 462 | 23 | 29 | 24 | 5 |
| [7.9](09-signaling-and-peer-discovery.md) | 496 | 22 | 27 | 23 | 4 |
| [7.10](10-ice-stun-and-turn.md) | 499 | 22 | 27 | 20 | 7 |
| [7.11](11-connection-lifecycle.md) | 463 | 25 | 28 | 24 | 4 |
| [7.12](12-transport-delivery-and-backpressure.md) | 545 | 24 | 29 | 25 | 4 |
| [7.13](13-network-identity.md) | 446 | 21 | 28 | 23 | 5 |
| [7.14](14-room-and-invitation-architecture.md) | 425 | 22 | 27 | 22 | 5 |
| [7.15](15-admission-and-handshake.md) | 445 | 23 | 30 | 27 | 3 |
| [7.16](16-compatibility-architecture.md) | 357 | 23 | 28 | 23 | 5 |
| [7.17](17-lobby-architecture.md) | 412 | 21 | 27 | 24 | 3 |
| [7.18](18-session-start-and-lifecycle.md) | 397 | 20 | 28 | 24 | 4 |
| [7.19](19-protocol-architecture.md) | 407 | 24 | 29 | 26 | 3 |
| [7.20](20-message-contracts-and-registry.md) | 400 | 22 | 29 | 26 | 3 |
| [7.21](21-serialization-and-runtime-validation.md) | 285 | 21 | 29 | 27 | 2 |
| [7.22](22-routing-sequencing-and-correlation.md) | 364 | 20 | 28 | 25 | 3 |
| [7.23](23-reliability-and-idempotency.md) | 332 | 19 | 27 | 24 | 3 |
| [7.24](24-protocol-queues-and-transfer-policies.md) | 402 | 20 | 30 | 27 | 3 |
| [7.25](25-network-time-architecture.md) | 291 | 19 | 27 | 23 | 4 |
| [7.26](26-clock-synchronization.md) | 246 | 19 | 27 | 22 | 5 |
| [7.27](27-command-routing-and-admission.md) | 275 | 20 | 29 | 26 | 3 |
| [7.28](28-command-scheduling-and-ordering.md) | 265 | 18 | 28 | 23 | 5 |
| [7.29](29-command-results-and-input-recovery.md) | 267 | 18 | 28 | 24 | 4 |
| [7.30](30-state-synchronization-architecture.md) | 269 | 20 | 29 | 26 | 3 |
| [7.31](31-participant-state-and-full-snapshot.md) | 285 | 19 | 28 | 25 | 3 |
| [7.32](32-delta-snapshot-and-baselines.md) | 311 | 18 | 27 | 24 | 3 |
| [7.33](33-entity-and-component-synchronization.md) | 282 | 17 | 28 | 25 | 3 |
| [7.34](34-structural-and-physics-synchronization.md) | 249 | 16 | 29 | 26 | 3 |
| [7.35](35-gameplay-state-and-event-synchronization.md) | 276 | 19 | 29 | 26 | 3 |
| [7.36](36-state-validation-and-resynchronization.md) | 267 | 16 | 28 | 25 | 3 |
| [7.37](37-latency-and-network-adaptation.md) | 232 | 16 | 28 | 20 | 8 |
| [7.38](38-snapshot-interpolation-and-extrapolation.md) | 231 | 17 | 28 | 22 | 6 |
| [7.39](39-client-prediction-and-reconciliation.md) | 224 | 17 | 28 | 22 | 6 |
| [7.40](40-lag-compensation-and-host-advantage.md) | 228 | 17 | 29 | 22 | 7 |
| [7.41](41-connection-failure-architecture.md) | 259 | 18 | 30 | 25 | 5 |
| [7.42](42-reconnection-and-session-recovery.md) | 277 | 19 | 32 | 28 | 4 |
| [7.43](43-match-interruption-and-host-failure.md) | 263 | 18 | 32 | 27 | 5 |
| [7.44](44-browser-lifecycle-and-network-cleanup.md) | 254 | 18 | 32 | 26 | 6 |
| [7.45](45-network-security-and-privacy.md) | 237 | 18 | 36 | 30 | 6 |
| [7.46](46-network-resource-protection-and-diagnostics.md) | 274 | 19 | 40 | 32 | 8 |
| [7.47](47-network-performance-and-infrastructure-budgets.md) | 251 | 18 | 36 | 26 | 10 |
| [7.48](48-complete-network-integration.md) | 305 | 18 | 36 | 31 | 5 |
| [7.49](49-complete-protocol-and-public-contracts.md) | 518 | 18 | 36 | 30 | 6 |
| [7.50](50-complete-networking-project-structure.md) | 2543 | 16 | 30 | 23 | 7 |
| [7.51](51-network-testing-architecture.md) | 418 | 19 | 34 | 26 | 8 |
| 7.52 review | 408 | 15 | 24 | 17 | 7 |
| Total | 21287 | 1042 | 1516 | 1269 | 247 |

Pre-review cumulative compare additions 10680, actual content 20879; discrepancy 10199. Prior reported20,879 physical lines, independent recount 20879; prior reported1,027 decision rows, independent recount 1027. Prefer independent content counts. All canonical decisions 1042, risks 1516, distinct bare IDs before historical alias resolution differ by16 and28. Risks are records, not necessarily independent failure modes or counts of confirmed defects. All open.

## 10. Structural and static verification

| Item | Count/status |
| --- | --- |
| Pre-review docs | 52 |
| Final expected docs | 53 |
| Substeps | 52/52 after saved verification |
| Original baseline files | 124 unchanged |
| Expected final actual blobs | 177 |
| Wire IDs | 72, 11 families |
| Explicit conditional registry rows | 16 |
| Stage6 design names | 1322 |
| 7.50 design names | 1563 |
| 7.51 test path delta | 41 |
| Final merged design names | 1604 |
| Grouped graph7.50 | 51 nodes,143 edges, design DAG |
| 7.51 scenario groups | 40, no practical execution |
| Static checks this review | 21 |

- 52 prior documents: PASS (design/content only)
- plan matches 52 substeps: PASS (design/content only)
- all old blobs unchanged: PASS (design/content only)
- only networking additions: PASS (design/content only)
- compare 52 commits: PASS (design/content only)
- risk totals independently match7.51 plus34: PASS (design/content only)
- exact duplicate decision family: PASS (design/content only)
- exact duplicate risk family: PASS (design/content only)
- canonical decision unique: PASS (design/content only)
- canonical risk unique: PASS (design/content only)
- all 71 original registry descriptors retained: PASS (design/content only)
- 72 unique registry IDs plus605: PASS (design/content only)
- conditional rows16: PASS (design/content only)
- tree baseline1563 unique: PASS (design/content only)
- test delta41 no collision: PASS (design/content only)
- merged1604 case-safe: PASS (design/content only)
- all actual plus review included: PASS (design/content only)
- no file-directory collision: PASS (design/content only)
- 40 scenario groups: PASS (design/content only)
- remote preflight cap arithmetic: PASS (design/content only)
- sender burst latest: PASS (design/content only)

All52 pre-review files: no missing relative Markdown filename targets, local register ID ranges contiguous and no intra-file duplicate definitions. Global historical collisions resolved only by canonical alias table. No actual source imports, compile/lint, runtime tests, benchmark or live provider checks. Prior stage and Blind untouched. Post-save re-read and diff/head verification required externally before reporting completion.

## 11. Review risk register

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-REVR01 | Design completion treated as production-ready | Critical | Require separate actual release gates | 8/13/15 |
| NET-REVR02 | Canonical alias resolution loses historical risk | Critical | Source-qualified keys and exact bijection | 8/13 |
| NET-REVR03 | Old 7.46 ID interpreted as 7.36 | Critical | Canonical RSRC namespace, explicit source | 8/11 |
| NET-REVR04 | 603/604 queried before actual recovery active | Critical | Explicit phase supersession and negative fixture | 11/13 |
| NET-REVR05 | Incomplete Game semantic leaves enabled | Critical | Closed schema/owner predicates and exact size gates | 8/11 |
| NET-REVR06 | Neutralization unavailable but recovery treated successful | Critical | Actual proof or fail-closed end, domain review | 8/11/13 |
| NET-REVR07 | Required shared modes silently reduced to Solo | Critical | Physical two-device Sandbox/Arena acceptance | 11/13 |
| NET-REVR08 | Unapproved provider autoactivated | Critical | Explicit profile approval and no defaults | 11/15 |
| NET-REVR09 | Native resource/HOL unknown treated as qualified | Critical | Actual pinned SDK measurement | 8/11/13 |
| NET-REVR10 | W2 scoped state cannot fit inline or refresh cap | Critical | Actual Full/Delta benchmark and reviewed optimization | 8/11/13 |
| NET-REVR11 | Authority and Game boundary broken by implementation | Critical | AST, declaration and real headless tests | 9/11/12 |
| NET-REVR12 | Logical close assumed physical release | Critical | Actual custody and quarantine qualification | 11/13 |
| NET-REVR13 | Pending FIFO erased on rebind | Critical | Exact actual ledger/commit and safe gate | 11/13 |
| NET-REVR14 | Risk-family routing treated as per-risk test completion | Critical | Individual assertion/evidence matrix | 8/13 |
| NET-REVR15 | Candidate profile benchmark failure ignored | Critical | Block release, explicit review not downgrade | 13/15 |
| NET-REVR16 | Peer loss treated as committed victory | Critical | Independent actual scoped result | 11/13 |
| NET-REVR17 | Roadmap bypasses permission and starts production | Critical | Plan only; later stage gates | 8/9 |
| NET-REVR18 | Compare totals mistaken for physical line count | High | Content recount and explicit discrepancy | 7.52 |
| NET-REVR19 | Markdown filename link check treated as all anchors/external evidence | High | Separate later audit | 8/10 |
| NET-REVR20 | Candidate path count treated as implemented files | High | Actual tree vs projected inventory | 9/11 |
| NET-REVR21 | Historical references renamed without provenance | High | Canonical alias table and immutable prior docs | 10 |
| NET-REVR22 | W3 stress treated as gameplay cap | High | Exploratory only, no silent scope limit | 8/13 |
| NET-REVR23 | Overgrown architecture delays thin real gameplay slice | High | Risk-first small verified milestones | 8 |
| NET-REVR24 | Document progress presented as game progress | High | Separate milestone and release evidence | 8/16 |

All risks remain open. Stage7 documentary design completion does not imply production readiness or passed release tests. Next: Stage8 — Roadmap.
