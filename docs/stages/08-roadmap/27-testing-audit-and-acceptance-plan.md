# Rivet Paradox — Testing, Audit & Acceptance Plan

## 8.27 — Testing, Audit & Acceptance Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 8ead63af3d0d5b51fd70dbaa78b985613dae52d8.  
**Status:** Planning only; M11/M12/Q19 NOT_RUN; G9 BLOCKED; all actual tests and risk dispositions pending.  
**Sources:** [8.0](00-roadmap-plan.md), [8.1](01-scope-and-acceptance-baseline.md), [8.2](02-delivery-strategy-and-milestone-model.md), [8.3](03-risk-prioritization-and-evidence-model.md), [8.9](09-cross-domain-risk-dependencies-and-gates.md), [8.24](24-production-dependency-graph-and-critical-path.md), [8.25](25-iteration-backlog-and-definition-of-done.md), [8.26](26-effort-estimation-and-change-control.md), [6.39](../06-architecture/39-testing-diagnostics-and-verification.md), [7.51](../07-networking/51-network-testing-architecture.md), [5.20](../05-tech-stack/20-testing-and-diagnostics.md), [project plan](../00-project-plan.md). Exact source and assertion locators refer to pinned baseline, not future mutable lines.

## 1. Scope and decisions

Continuous verification Stage9/10/11, formal Stage12 Code Quality Audit M11/IT19, Stage13 Testing & Audit M12/IT20. Actual Q18 before formal audit; actual Q19 before final CI/release plan8.28. Reject end-only testing, coverage as acceptance and family-level risk pass; accept continuous bounded owner verification, independent audit and individual obligations. Preserve all22 MVP-S,14 AC,24 catalog candidates and72 registry entries. AC02 actual publication and final AC14 release confirmation later. DoR/DoD8.25 and change control8.26 unchanged. No source/tests/dependency/CI/asset/provider/Blind mutation or actual tests in Stage8.

| ID | Decision |
| --- | --- |
| ROAD-TAA01 | Continuous verification from Stage9 |
| ROAD-TAA02 | Separate M11 audit and M12 acceptance |
| ROAD-TAA03 | Exact individual obligation index |
| ROAD-TAA04 | Preserve canonical alias and original locator |
| ROAD-TAA05 | Separate roadmap risks and unnumbered sections |
| ROAD-TAA06 | Direct source assertions remain candidate |
| ROAD-TAA07 | Explicit seven uncovered package assertions |
| ROAD-TAA08 | Independent oracle and evidence tiers |
| ROAD-TAA09 | Strict registry and negative matrix |
| ROAD-TAA10 | Actual native/browser/route separation |
| ROAD-TAA11 | Final W1/W2 and lifecycle requalification |
| ROAD-TAA12 | Actual failure/flaky/blocked policy |
| ROAD-TAA13 | No mandatory residual waiver |
| ROAD-TAA14 | Fourteen AC separate from scope |
| ROAD-TAA15 | Versioned evidence and artifact custody |
| ROAD-TAA16 | Stage12/13 dependency and estimate handoff |

## 2. Stage12/13 work packages

New aliases and canonical WP IDs extend8.24/25; no existing alias changed. QA01..07 and TA01..10, 17 finite WPs, 30 additional hard edges including Q18→QA01 and TA10→Q19; canonical Q18→Q19 retained. QA07 actual M11 exit before TA01; TA10 actual Q19/M12 exit. Q19→Q20 existing. Each edge requires actual compatible output and required evidence, not merely DONE. Independent preparation/testing already authorized Stage11, not formal stage authorization. E1 estimates under8.26, base and uncertainty, low/high rules unchanged; all13 RP require bounded split/review before READY. Rebaseline combined DAG and estimates8.29. Exact path allowlist per WP before READY, owner source/test trees, root tests/architecture and tests/e2e, approved thematic evidence docs only. Corrective implementation separate authorized child with exact risk/owner coverage and affected regression.

| Alias | Canonical WP | Stage | Iteration | Hard predecessors | Owner | Output | Required exit | Base RP | U |
| --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- |
| QA01 | WP-AUDIT-BASELINE | 12 | IT19 | Q18 | Architecture / Verification | Freeze actual candidate and evidence inventory | Exact actual artifact/lock/profile/catalog/asset manifest and discrepancies | 5 | M |
| QA02 | WP-AUDIT-DEPENDENCIES | 12 | IT19 | QA01 | Architecture / Foundation | Actual source/type/declaration/runtime boundaries | All production incl unreachable, SFC and negative controls; actual headless and Solo trap | 8 | H |
| QA03 | WP-AUDIT-SEMANTIC-INTEGRITY | 12 | IT19 | QA01 | Game / Engine | Audit phase/identity/atomicity/native/energy/continuation | Actual code and narrow fixtures; no fake rollback or inferred native proof | 13 | H |
| QA04 | WP-AUDIT-CLIENT-NETWORK | 12 | IT19 | QA01 | Core / Match / App / Presentation | Audit protocol/scope/input/browser/storage/security | Actual enabled contracts, safety and native custody; honest-host limit | 13 | H |
| QA05 | WP-AUDIT-TEST-QUALITY | 12 | IT19 | QA01 | Verification / owners | Audit test integrity, trace, fixtures and coverage | Independent oracles and negative controls; exact gaps; no coverage proxy | 8 | H |
| QA06 | WP-AUDIT-FINDINGS | 12 | IT19 | QA02,QA03,QA04,QA05 | Owners / Architecture | Versioned findings and authorized corrective WPs | Reviewed actual fix and affected regression; mandatory unresolved findings hold exit | 13 | H |
| QA07 | WP-AUDIT-EXIT | 12 | IT19 | QA06 | Architecture / Verification | M11 audit dossier and current candidate | Actual audit assertions and artifact identity; no material unresolved audit finding | 5 | M |
| TA01 | WP-TEST-TRACE-MANIFEST | 13 | IT20 | QA07 | Verification / owners | Individual risk/assertion and fixture register | Exact owner-specific oracles and evidence tiers; resolve gaps before applicable run | 13 | H |
| TA02 | WP-TEST-STATIC-UNIT | 13 | IT20 | TA01 | Foundation / Engine / Game | Actual static, unit/property and headless tests | Independent exact/tolerance oracles, actual backend where required | 8 | H |
| TA03 | WP-TEST-GAMEPLAY | 13 | IT20 | TA01 | Game / Engine / Verification | Actual mechanics and complete Solo | Full required owner fixtures, P11/fault/continuation and ordinary play | 13 | H |
| TA04 | WP-TEST-BROWSER | 13 | IT20 | TA01 | App / Core / Presentation | Production dist browser/UI/storage/media/accessibility | Actual browsers/ordinary input, IDB, audio/render, manual gaps explicit | 13 | H |
| TA05 | WP-TEST-LOCAL-PROTOCOL | 13 | IT20 | TA01 | Match / Core / Game | Registry, actual Local and deterministic faults | Exact enabled variants, all barriers, accepted FIFO and safe end | 13 | H |
| TA06 | WP-TEST-PHYSICAL-ROUTES | 13 | IT20 | TA05 | Transport / Match / Verification | Actual approved SDK and two-device shared modes | Route matrix, both roles, successful eligible recovery and separate unsafe end | 13 | H |
| TA07 | WP-TEST-PERFORMANCE | 13 | IT20 | TA03,TA04,TA06 | Performance / owners | Final W1/W2, fairness, bytes, custody and soak | Actual device/route/profile and denominators; hard invariants | 13 | H |
| TA08 | WP-TEST-SECURITY | 13 | IT20 | TA02,TA04,TA05 | Security / owners | Adversarial and ownership/fault regression | Isolated tests, no hidden data or untrusted native parse, actual custody/bounds | 13 | H |
| TA09 | WP-TEST-RISK-DISPOSITION | 13 | IT20 | TA02,TA03,TA04,TA06,TA07,TA08 | Verification / owners | Individual risk ledger and targeted retest | All applicable required assertions current; exact open/blocked/residual policy | 13 | H |
| TA10 | WP-TEST-ACCEPTANCE | 13 | IT20 | TA09 | Verification / Product / Architecture | M12/Q19 dossier and exact artifact for CI | Actual applicable22 scope/14 AC ledger; later AC02/14 release obligations held | 8 | H |

## 3. Continuous verification and audit

Stage9 actual pinned toolchain and scripts, 6.39/7.51 candidate Vitest5.1.0, fast-check4.10.2, Vue Test Utils2.6.0, jsdom31.0.1, Playwright1.65.2, coverage-v8 5.1.0, axe adapter4.14.1; verify actual installed artifacts, no added dependency. Stage10 docs/AGENTS source mapping; Stage11 positive/negative/fault proof before each scoped Q and F10 instance, no defer mandatory safety. Stage12 actual code/test audit; Stage13 current artifact regression and acceptance. Reuse earlier evidence only exact compatible artifact/fixture/oracle and scope; revalidate affected changes. Stage14 CI and Stage15 publication later. Root scripts per6.39 candidate typecheck:engine/game/client/tools, lint, format:check, test, test:coverage, test:e2e, build, check, optional bench/network:real; inspect actual scripts and run only authorized. Nonmutating checks may produce generated artifacts, not modify tracked source.

| Tier | Required evidence |
| --- | --- |
| PLAN | Static design/source/terms review, not runtime proof |
| A | Actual code, AST/TS resolver/SFC/type/declaration/reexports/dynamic/glob/asset graph and negative controls |
| U/P | Independent unit/property/fuzz bounded generators and hand-authored oracle |
| I | Actual Game/Engine backend, Match/Local, coherent P11 and native ownership |
| F | Controlled fault at named boundary, observable state/custody and safe disposition |
| E | Actual browser production dist, ordinary UI, actual input/storage/media/lifecycle; human observations separate |
| N | Actual approved pinned SDK and distinct physical devices/routes |
| B | Actual measured workload/environment/metrics and denominators |

QA02 enumerate all production files incl unreachable, realpath/case/aliases/TS contexts and both SFC scripts, export/import-type/dynamic/glob/require/triple slash, generated edges and declarations. Fail unresolved/unapproved import, type-inclusive SCC and separate runtime closure. Negative fixtures deliberately seed forbidden edges/cycles; valid headless two independent actual worlds and Solo network factory trap. No browser/Node/network/storage types in Game/Engine; Game→Engine public only, Core technical, Match owns network, App/Presentation no Full mutation. Actual build not merely Vite transform. QA03 exact ownership, immutable copies, semantic identities/allocator gaps, lifecycle, P0–P11, expected reject unchanged, native partial fault not success, actual work/resource ledger, graph rebuild and checkpoint continuity. QA04 closed registry/current owner leaves, admission/ready/start/activation, origin/route/epoch/seq, authoritative results, scoped unknown, safe recovery/termination, browser/IDB/media lifecycle; actual SDK custody vs logical release. QA05 independent oracles, no production function as expected result, seed/path, no privileged production hook, no ignored files to inflate coverage. Candidate core80% lines/70% branches after actual baseline and justified exclusions, no universal App threshold, not native coverage or risk closure. QA06 findings record actual invariant, severity/risk/AC, file/line or scenario, owner, minimal reproduction, artifact, correction and retest, disposition. Required invariant/unsafe or unknown integrity/material unresolved audit finding blocks M11; review alternative under8.26. Preserve first failure.

## 4. Stage13 scenario matrix

| Suite | Owner WP | Actual required cases and expected facts |
| --- | --- | --- |
| TAA-S01 Source/build | TA02 | All source/declaration edges and forbidden fixtures, actual clean static build, two independent headless and Solo trap |
| TAA-S02 Math/ECS/native | TA02/03 | Finite/degenerate, independent math/graph, real Rapier worlds/shapes/mass/COM/inertia/constraints/contacts/work, native fault and disposal |
| TAA-S03 Construction/physics | TA03 | Alternative and parallel rigid paths; actual last-edge split, merge/remap, load observation, actual momentum/energy bounds, expected reject unchanged |
| TAA-S04 Energy/control/damage | TA03 | Actual grant/work/settle, no free power, typed one-tick latch, binding revoke, one effect and exact P11, field and damage causal evidence |
| TAA-S05 Solo/Blueprint/history | TA03/04 | Actual empty-yard build/test/use/break/improve, save/import/export/recreate fresh IDs, current cost, IDB CAS and tx.done, trusted pending FIFO and next1/30/120 ticks |
| TAA-S06 Browser/accessibility | TA04 | Actual dist/base, ordinary keyboard/mouse/IME/Pointer Lock/visibility/zoom/focus, locale/parser, contrast/noncolor, mute/audio denied, asset/context loss and cleanup |
| TAA-S07 Registry/boundary | TA05/08 | 72 reserved IDs and exact enabled manifest; owner shape, direction/context/phase/scope/identity and max/one-over, malformed/unknown/duplicate, no mutation |
| TAA-S08 Actual Shared Local | TA05 | One Full and two independent Limited, both ordinary encoded intents, admission/start gates, causal scheduling, P11/704 distinction, Full/conditional Delta, scope revocation, actual safe end/recovery |
| TAA-S09 Physical shared modes | TA06 | Two distinct computers, approved code/link, actual Sandbox and Arena, role swap, supported/restrictive routes and actual successful eligible recovery; unsafe end separate |
| TAA-S10 Arena | TA03/06 | Separate finite ledgers, ready/deadline once, exact phase, P9 post-P8 actual defeat/draw/deadline precedence, no result invented by interruption |
| TAA-S11 Adversarial/fault | TA08 | Bounded local synthetic malformed payload/unsafe keys/replay/stale scope/credential leakage, storage abort, late callbacks and native custody; no untrusted native checkpoint parse |
| TAA-S12 Final performance | TA07 | Final RP-01 and actual W1/W2, role/profile, latency/bytes/CPU/GPU/native/heap/audio, burst/startup,100 network cycles and30min soak; W3 exploratory |
| TAA-S13 Individual risk/acceptance | TA09/10 | All applicable exact row-specific assertion evidence and current artifact,22 scope/14 AC ledger, later release obligations explicit |

Use existing 6.39/7.51 scenario IDs and 8.10–23 source assertions, not substitute suite label for individual proof. Actual public cross-owner API; internal imports only owner units. No production debug hook. Per-test owned factory init/dispose even failure, exact build/lock/catalog/config/backend/fixture/seed; independent BFS/math/ledger and finite tolerances. Candidate abs+rel by unit/scale, sign-invariant quaternion, exact discrete equality; 8.11 tolerance table subject actual fixture review, no blanket epsilon or bitwise cross-peer determinism. fast-check100 runs/property fast,1000 extended candidate, explicit size/depth/tick/event/time bounds, preserve seed/path/shrunk reproducer, hand-authored n−1/n/n+1 and exact caps; no arbitrary untrusted native parser or external fuzz. Fakes only named ports/faults; actual backend/Local and browser proof separate.

Registry frame12B, B/Q unseq and L/T/R/X seq, 903 exact metadata+bytes; owner schema and enabled profile required, disabled variants reject. Strict UTF-8/lexical decoded duplicates before parse, exact size and finite checks. Actual origin/current route and one authority. Deterministic fault model separate clocks and manual monotonic events; loss/reorder on ordered logical lane injected protocol fault, not claimed real RTC behavior. Exercise exact barrier failures, duplicate/late, old binding/generation, gap/current malformed vs stale, pending/committed/unknown; actual neutral/revoked proof before nonadvancing resume, no hidden tick/FIFO clear/automatic replay. 704 actual applied distinct consumer readiness; exact-base Delta only qualified. All source deadlines/caps retained;5s old route/180s incident/2 attempts/1 commit,250ms lease not delivery guarantee. Actual approved profile and no mandatory registration/paid service; no external traffic without explicit permission. Honest-host model not anti-cheat.

Actual Playwright Chromium/Firefox/WebKit engines, isolated contexts and actual dist; approved test-only adapter excluded from release; ordinary role/name selector, bounded waits, failure trace. Retail browser/OS/device separate. Actual WebGL2/audio activation, actual two-tab IDB conflict/abort/quota and file workflow; jsdom/OfflineAudioContext cannot prove them. Manual keyboard/focus/200% zoom/320CSS px ordinary UI reflow, scale/locale, contrast and reduced motion/flash, screen reader if available; missing required evidence BLOCKED not N/A. No WCAG conformance claim. Actual participants required for claimed user observations.

## 5. Performance and real route matrix

Carry8.15/22/23,5.21,7.47/51: W0 facility/operator, W1 100/25/12 Low, W2 300/75/40 Target/High required, W3 600/150/80 exploratory parts/bodies/joints not gameplay caps. Actual final RP-01/catalog/modes, full UI/audio/scope, both roles; Low30 FPS, Target60 FPS candidate; p95 frame37/20ms, p99 67/34ms, inclusive Game tick8/5ms and p99 14/10ms, physics5/3ms subset, GPU25/12ms if available, actual memory/queue/encoded bytes per exact earlier budget. 3 runs10s warmup+60s steady candidate, separate bursts/startup,30min soak and100 network lifecycle cycles, actual owned/native/pending/quarantine counters; no claimed exact GC. Full ordinary8192B complete scope,64KiB/s ordinary,32KiB/s bulk, conditional Delta separately qualified, no truncation/precision relaxation. Actual physical supported LAN and different ISP, relevant IPv4/IPv6/CGNAT/restrictive profiles with explicit unavailable/failure. >=20 setup attempts per declared viable profile only authorized volume. Controlled baseline W2 RTT80/jitter20/loss0, named injection RTT30/80/150/250, jitter0/20/50, loss0/1/3/5; fairness40/80/160/250, paired role swap >=100 actions per role/profile; not exhaustive Cartesian or NAT proof. Same-clock request→correlated observation, cross-clock only calibrated uncertainty, else unknown. p50/p95/p99/max and all denominators, failures/unknown; confirmed effect p95<=300ms/role gap<=150ms/success gap<=10pp candidate per8.15. No performance pass overriding safety. CPU/GPU/network/audio actual envelopes, unknown not zero. Delivery menu2MiB/3s, cumulative Solo20MiB/12s, dist100MiB candidate on declared profile; release later. If profile fails hold required gate, review alternative; no W1 or Solo substitute.

## 6. Acceptance ledger

Exact original IDs8.1. All NOT_RUN/BLOCKED as source, no acceptance passed. Q19 requires actual applicable prepublication criteria; AC02 only Stage15 actual published HTTPS Pages, final AC14 release profile confirmation in Stage15. Actual approved no-account/no-mandatory-cost profile evidence before Q19. Full22 scope trace8.23/25, per-feature actual scenario evidence, candidate24 functional positions and one RP-01 verified in applicable mode; deferred/excluded items not introduced.

| AC | Required actual oracle | Suite | Current status |
| --- | --- | --- | --- |
| MVP-AC01 | Actual desktop production dist startup and ordinary input | S01/S06 | NOT_RUN |
| MVP-AC02 | Authorized published audited artifact, base/assets and smoke Stage15 | release8.28 | NOT_RUN |
| MVP-AC03 | Solo full loop with network/codec/transport factories trap after assets available | S01/S05 | NOT_RUN |
| MVP-AC04 | Actual two distinct computers on approved route, join/admission/start | S09 | BLOCKED |
| MVP-AC05 | Both actors actual P11 effect once and scoped observation, no private leak | S08/S09 | BLOCKED |
| MVP-AC06 | Normal empty-world construction and actual powered driving, no prebuilt shortcut | S03/S04/S05 | NOT_RUN |
| MVP-AC07 | Actual energy grants/work/settle and causal signal latch; depleted/invalid no powered effort | S04 | BLOCKED |
| MVP-AC08 | Actual causal part/link damage, prohibited no effect | S03/S04/S10 | NOT_RUN |
| MVP-AC09 | Actual physical split and independent continuity tolerance | S02/S03 | NOT_RUN |
| MVP-AC10 | Actual portable roundtrip and IDB, new IDs/current cost, invalid unchanged | S05/S06 | BLOCKED |
| MVP-AC11 | Actual trusted complete checkpoint continuation and separate Limited apply, failed candidate unchanged | S05/S08 | NOT_RUN |
| MVP-AC12 | Actual Arena defeat/draw/deadline/phase, interruption no invented winner | S09/S10 | BLOCKED |
| MVP-AC13 | Actual source/type/runtime independence and negative controls | S01 | NOT_RUN |
| MVP-AC14 | Actual approved no-account/no-mandatory-cost profile, terms/limits and supported routes; release recheck | S09 and release8.28 | BLOCKED |

## 7. Individual risk record and closure workflow

Appendix A is an exhaustive individual obligation **index**, not completed oracle design. Each canonical risk ID defines unique RA-<canonical risk ID> (same source identity, not new source risk). Resolve exact pinned backlog definition line, source original doc heading and original source line; canonical NET-RSRCR01–40 only for7.46,7.36 NET-RESR unchanged. Source severity/owner/due priority/route/mitigation from exact row and section, not overwritten. Definition and candidate oracle line distinct for39 TS critical assertions; all other critical candidate oracle in same row. 27 GDD/Art/UX named entries have individual route in row; REFINE denotes remaining noncritical source family route. Existing linked assertions candidate additional evidence, not sufficient closure. For each RA, review actual risk consequence, current owner and due WP/Q/G, exact source assertion/route, allocate concrete scenario assertions with fixture, independent expected facts, tolerance/cap, required tiers and exact scope/revision/status. REFINE requires source risk text and source mitigation/route, concrete reproducer and independent oracle with owner before applicable implementation/qualification; no generic family PASS or automatically inverted risk text as valid oracle. Direct link must explicitly prove individual invariant. Gap BLOCKED if required oracle/cap/leaf not defined or actual evidence unavailable. All mappings remain PARTIAL and assertions NOT_RUN or already BLOCKED; risks OPEN. 2695 risks, 1954 Critical; 714 require further individual source-oracle refinement. 221 question sections separate QSEC-8.4-L<line>, preserve original quoted heading/range/item; before due gate enumerate each item and record scope/owner/decision or exact assertion, not automatically merge repeated questions. All 534 prior Roadmap risks (426 Critical) are indexed individually in Appendix B, with 18 new risks in §9, total 552 (441 Critical). Roadmap obligations RR-<ID> resolve exact source mitigation and due-stage check; static PLAN/A if actual document/process invariant only, never substitutes native/route/owner proof.

**Direct assertion validation:** 276 exact source assertion rows from8.10–23, 797 distinct direct original risk IDs, all resolve in Appendix A; 1898 original rows have no direct subplan assertion link, not necessarily no source oracle. Exact links extracted from assertion row risk columns, not from cross-product union in8.25. Existing source candidates remain PARTIAL / NOT_RUN / BLOCKED; all actual coverage unproven.

Seven direct package assertion gaps from8.25, proposed candidate additions, not executed or source replacement:

| New assertion | WP | Independent expected evidence |
| --- | --- | --- |
| TAA-A01 | F08 | Actual four AGENTS and nine candidate skill paths, source authority mapping/links; seed conflicting instruction and require explicit conflict disposition; actual optional adapter support separate |
| TAA-A02 | GP01 | Exact scenario/mandatory subset and predeclared route/owner predicates; independent scenario review rejects prebuilt/debug bypass |
| TAA-A03 | DC03 | Actual exact binding/held/neutral leaf matrix; stale context and unsupported variant reject, actual neutral proof distinct |
| TAA-A04 | DC12 | Exact thin and wider obligations, Q05/Q06 separate actual evidence; missing mandatory leaf blocks dependent exit |
| TAA-A05 | SS01 | Exact independent authorized fact oracle/workload fixture; unequal scopes and missing dependency cases, no hidden truth in consumer |
| TAA-A06 | ED01 | Exact M05 enabled leaves and actual qualifying fixture preconditions; missing work/grant/field capability blocks use |
| TAA-A07 | TR10-LAB | Actual controlled SDK lifecycle after lab qualification: delayed close, native pending settlement and quarantine; no real-route claim |

Each addition requires exact fixture/evidence tier and risk links before READY, no assertion pass. Source rows still govern individual risk evidence. TA01 elaborates remaining oracle gaps with earlier WP DoR, not postpone mandatory safety until Stage13. Audit can find missing prior evidence, hold and return via bounded corrective task. TA09 disposition after applicable actual proof and owner review.

## 8. Evidence records, status and release hold

8.3 independent axes mapping UNMAPPED/PARTIAL/PLANNED; assertion NOT_RUN/PASS/FAIL/BLOCKED/NOT_APPLICABLE; work state separately; risk OPEN/MITIGATION_PLANNED/MITIGATION_IN_PROGRESS/VERIFICATION_PENDING/MITIGATED/ACCEPTED_RESIDUAL/NOT_APPLICABLE. Record source-qualified risk key, canonical alias, source path/line/commit, owner/consequence/scope/AC/due gate, WP/revision, assertion/scenario/fixture/independent oracle/tolerance, required tiers, actual commit/lock/schema/definition/backend/profile/asset and browser/OS/device/route, command/exit, seed/path, observation/counts/denominators, sanitized artifacts, reviewer/disposition. Distinguish fail vs blocked vs unsupported vs unknown vs skipped; flaky first failure retained, bounded diagnostic retries not pass. Critical flaky/unsupported cannot count as passed. No secret/IP/SDP/invite/private Full state or raw hostile payload in shared evidence; synthetic bounded fixtures, sanitized counts, access/retention review8.28. No external telemetry. Material revision invalidates affected current evidence, preserve history; re-run dependent checks. Evidence of one profile not universal. MITIGATED only all required applicable assertions actual PASS with owner verification; residual only explicit documented authorized review, rationale/scope/expiry or review trigger/monitoring, never waive mandatory safety/authority/identity/resource/source independence/scope/AC/release permission. N/A requires actual applicability justification, no missing device/provider/tester substitution. Q19 after actual M11/M12, complete applicable risk/AC evidence and explicit later release obligations; G9 blocked until actual individual evidence. No Solo-only substitute.

## 9. New planning risks (individual RR obligations)

| ID | Risk | Severity | Candidate individual verification / mitigation |
| --- | --- | --- | --- |
| ROAD-TAAR01 | Individual row lost during consolidation | Critical | Compare source-qualified keys/counts and exact line pointers |
| ROAD-TAAR02 | Historical NET-RESR collision misroutes oracle | Critical | Verify 7.36 unchanged and 7.46 canonical alias |
| ROAD-TAAR03 | Direct assertion association treated as sufficient closure | Critical | Review individual expected facts/applicability and actual evidence |
| ROAD-TAAR04 | Unnumbered section treated as one resolved question | Critical | Enumerate item-level questions and owner disposition |
| ROAD-TAAR05 | Count inflated by assertion or decision rows | High | Parse exact definition shape and severity; separate inventories |
| ROAD-TAAR06 | Mandatory audit defect accepted as residual | Critical | Hard invariant hold and actual retest |
| ROAD-TAAR07 | Static or mocked check substitutes native/browser/route evidence | Critical | Required tiers and negative controls |
| ROAD-TAAR08 | Critical flaky test accepted after rerun | Critical | Retain first failure and rerun corrected artifact |
| ROAD-TAAR09 | Coverage percent mistaken for semantic verification | High | Individual risk obligations independent |
| ROAD-TAAR10 | External endpoint fuzz or unapproved public soak | Critical | Only isolated approved harness; explicit route profile |
| ROAD-TAAR11 | Local or synthetic clocks prove physical recovery/fairness | Critical | Real devices and same-clock/calibrated evidence |
| ROAD-TAAR12 | Performance pass hides authority/safety regression | Critical | Separate hard correctness and measured budget gates |
| ROAD-TAAR13 | Evidence artifact stale after fixes | Critical | Exact revision and invalidation/affected regression |
| ROAD-TAAR14 | Stage13 claims actual publication | Critical | AC02 and final AC14 remain release-stage obligations |
| ROAD-TAAR15 | Secret or hidden Full state in evidence | Critical | Sanitized synthetic fixtures/scoped artifacts and access review |
| ROAD-TAAR16 | Missing device/tester/provider treated as N/A | Critical | Explicit BLOCKED unless actual reviewed nonapplicability |
| ROAD-TAAR17 | Later QA/TA packages bypass graph or DoR | Critical | Q18→QA→TA→Q19 and detailed dependencies |
| ROAD-TAAR18 | New roadmap risk lacks audit obligation | High | Own risk record and concrete proposed check |

## Appendix A — Original risk obligation index

Exact line references in linked pinned 8.4–8.8. Oracle line means existing **candidate** row, not sufficient or passed. REFINE requires individualized fixture/oracle as §7. Dash in direct assertions means no explicit link after completed extraction, not absence of earlier row oracle. Canonical unique IDs and exact source rows preserve provenance; original7.46 ID recoverable at definition line. RA status PARTIAL / NOT_RUN or BLOCKED per source.

### [04 source register](04-design-and-technology-risk-backlog.md)

| Canonical risk ID | Definition line | Candidate oracle line / route | Existing direct assertions |
| --- | ---: | --- | --- |
| TS-R01 | 37 | REFINE | — |
| TS-R02 | 38 | REFINE | — |
| TS-R03 | 39 | REFINE | — |
| TS-R04 | 40 | REFINE | — |
| TS-R05 | 41 | REFINE | — |
| TS-R06 | 42 | REFINE | — |
| TS-R07 | 43 | REFINE | — |
| TS-R08 | 44 | REFINE | — |
| TS-R09 | 45 | REFINE | — |
| TS-R10 | 46 | REFINE | — |
| TS-TPR01 | 54 | REFINE | — |
| TS-TPR02 | 55 | REFINE | — |
| TS-TPR03 | 56 | REFINE | — |
| TS-TPR04 | 57 | REFINE | — |
| TS-TPR05 | 58 | REFINE | — |
| TS-TPR06 | 59 | REFINE | — |
| TS-TPR07 | 60 | REFINE | — |
| TS-TPR08 | 61 | REFINE | — |
| TS-TPR09 | 62 | REFINE | — |
| TS-TPR10 | 63 | REFINE | — |
| TS-PLR01 | 71 | REFINE | — |
| TS-PLR02 | 72 | REFINE | — |
| TS-PLR03 | 73 | REFINE | — |
| TS-PLR04 | 74 | REFINE | — |
| TS-PLR05 | 75 | REFINE | — |
| TS-PLR06 | 76 | REFINE | — |
| TS-PLR07 | 77 | REFINE | — |
| TS-PLR08 | 78 | REFINE | FT-A01 |
| TS-GER01 | 86 | REFINE | — |
| TS-GER02 | 87 | REFINE | — |
| TS-GER03 | 88 | REFINE | — |
| TS-GER04 | 89 | REFINE | — |
| TS-GER05 | 90 | REFINE | — |
| TS-GER06 | 91 | REFINE | — |
| TS-GER07 | 92 | REFINE | — |
| TS-GER08 | 93 | REFINE | — |
| TS-GER09 | 94 | REFINE | — |
| TS-RER01 | 102 | REFINE | — |
| TS-RER02 | 103 | REFINE | — |
| TS-RER03 | 104 | REFINE | — |
| TS-RER04 | 105 | REFINE | — |
| TS-RER05 | 106 | REFINE | — |
| TS-RER06 | 107 | REFINE | — |
| TS-RER07 | 108 | REFINE | — |
| TS-RER08 | 109 | REFINE | — |
| TS-RER09 | 110 | REFINE | — |
| TS-RER10 | 111 | REFINE | — |
| TS-PER01 | 119 | 225 | PHY-A16 |
| TS-PER02 | 120 | REFINE | PHY-A09 |
| TS-PER03 | 121 | 226 | PHY-A13,CP-A01 |
| TS-PER04 | 122 | REFINE | PHY-A11 |
| TS-PER05 | 123 | 227 | PHY-A20 |
| TS-PER06 | 124 | REFINE | PHY-A02 |
| TS-PER07 | 125 | REFINE | PHY-A06 |
| TS-PER08 | 126 | REFINE | PHY-A07 |
| TS-PER09 | 127 | REFINE | PHY-A01 |
| TS-PER10 | 128 | REFINE | — |
| TS-PER11 | 129 | REFINE | PHY-A08 |
| TS-PER12 | 130 | 228 | PHY-A21 |
| TS-ECR01 | 138 | REFINE | — |
| TS-ECR02 | 139 | REFINE | — |
| TS-ECR03 | 140 | 229 | — |
| TS-ECR04 | 141 | 230 | — |
| TS-ECR05 | 142 | REFINE | — |
| TS-ECR06 | 143 | REFINE | — |
| TS-ECR07 | 144 | REFINE | — |
| TS-ECR08 | 145 | REFINE | — |
| TS-ECR09 | 146 | REFINE | — |
| TS-ECR10 | 147 | REFINE | — |
| TS-MAR01 | 155 | REFINE | — |
| TS-MAR02 | 156 | REFINE | — |
| TS-MAR03 | 157 | 231 | — |
| TS-MAR04 | 158 | REFINE | — |
| TS-MAR05 | 159 | REFINE | — |
| TS-MAR06 | 160 | REFINE | — |
| TS-MAR07 | 161 | REFINE | — |
| TS-MAR08 | 162 | REFINE | — |
| TS-MAR09 | 163 | REFINE | — |
| TS-MAR10 | 164 | REFINE | — |
| TS-STR01 | 172 | 232 | — |
| TS-STR02 | 173 | REFINE | — |
| TS-STR03 | 174 | 233 | PHY-A06 |
| TS-STR04 | 175 | 234 | — |
| TS-STR05 | 176 | 235 | — |
| TS-STR06 | 177 | REFINE | — |
| TS-STR07 | 178 | REFINE | — |
| TS-STR08 | 179 | REFINE | — |
| TS-STR09 | 180 | REFINE | — |
| TS-STR10 | 181 | REFINE | — |
| TS-STR11 | 182 | REFINE | — |
| TS-STR12 | 183 | REFINE | — |
| TS-FFR01 | 191 | REFINE | — |
| TS-FFR02 | 192 | REFINE | — |
| TS-FFR03 | 193 | REFINE | — |
| TS-FFR04 | 194 | REFINE | — |
| TS-FFR05 | 195 | REFINE | — |
| TS-FFR06 | 196 | REFINE | — |
| TS-FFR07 | 197 | REFINE | FT-A11 |
| TS-FFR08 | 198 | REFINE | — |
| TS-FFR09 | 199 | REFINE | — |
| TS-FFR10 | 200 | REFINE | — |
| TS-USR01 | 208 | REFINE | — |
| TS-USR02 | 209 | REFINE | — |
| TS-USR03 | 210 | REFINE | — |
| TS-USR04 | 211 | REFINE | — |
| TS-USR05 | 212 | REFINE | — |
| TS-USR06 | 213 | REFINE | — |
| TS-USR07 | 214 | REFINE | — |
| TS-USR08 | 215 | REFINE | — |
| TS-USR09 | 216 | REFINE | — |
| TS-USR10 | 217 | REFINE | — |
| TS-SMR01 | 247 | 431 | — |
| TS-SMR02 | 248 | 432 | — |
| TS-SMR03 | 249 | REFINE | — |
| TS-SMR04 | 250 | REFINE | — |
| TS-SMR05 | 251 | REFINE | — |
| TS-SMR06 | 252 | REFINE | — |
| TS-SMR07 | 253 | REFINE | — |
| TS-SMR08 | 254 | REFINE | — |
| TS-SMR09 | 255 | REFINE | — |
| TS-SMR10 | 256 | REFINE | — |
| TS-INR01 | 264 | 433 | — |
| TS-INR02 | 265 | 434 | — |
| TS-INR03 | 266 | REFINE | — |
| TS-INR04 | 267 | REFINE | — |
| TS-INR05 | 268 | REFINE | — |
| TS-INR06 | 269 | REFINE | — |
| TS-INR07 | 270 | REFINE | — |
| TS-INR08 | 271 | REFINE | — |
| TS-INR09 | 272 | REFINE | — |
| TS-INR10 | 273 | REFINE | — |
| TS-AUR01 | 281 | REFINE | — |
| TS-AUR02 | 282 | REFINE | — |
| TS-AUR03 | 283 | REFINE | — |
| TS-AUR04 | 284 | REFINE | — |
| TS-AUR05 | 285 | REFINE | — |
| TS-AUR06 | 286 | REFINE | — |
| TS-AUR07 | 287 | REFINE | — |
| TS-AUR08 | 288 | REFINE | — |
| TS-AUR09 | 289 | REFINE | — |
| TS-AUR10 | 290 | REFINE | — |
| TS-APR01 | 298 | 435 | — |
| TS-APR02 | 299 | 436 | — |
| TS-APR03 | 300 | REFINE | — |
| TS-APR04 | 301 | REFINE | — |
| TS-APR05 | 302 | REFINE | — |
| TS-APR06 | 303 | REFINE | — |
| TS-APR07 | 304 | REFINE | — |
| TS-APR08 | 305 | REFINE | — |
| TS-APR09 | 306 | REFINE | — |
| TS-APR10 | 307 | REFINE | — |
| TS-APR11 | 308 | REFINE | — |
| TS-APR12 | 309 | REFINE | — |
| TS-SSR01 | 317 | 437 | — |
| TS-SSR02 | 318 | 438 | — |
| TS-SSR03 | 319 | 439 | — |
| TS-SSR04 | 320 | 440 | — |
| TS-SSR05 | 321 | REFINE | — |
| TS-SSR06 | 322 | REFINE | — |
| TS-SSR07 | 323 | REFINE | — |
| TS-SSR08 | 324 | REFINE | — |
| TS-SSR09 | 325 | REFINE | — |
| TS-SSR10 | 326 | REFINE | — |
| TS-SSR11 | 327 | REFINE | — |
| TS-SSR12 | 328 | REFINE | — |
| TS-NTR01 | 336 | 441 | TR-A14 |
| TS-NTR02 | 337 | 442 | TR-A11 |
| TS-NTR03 | 338 | 443 | TR-A05 |
| TS-NTR04 | 339 | 444 | FT-A15,TR-A20,HF-A19,CF-A20,CP-A20,ED-A20,SB-A20 |
| TS-NTR05 | 340 | 445 | — |
| TS-NTR06 | 341 | REFINE | TR-A04 |
| TS-NTR07 | 342 | REFINE | — |
| TS-NTR08 | 343 | REFINE | TR-A08 |
| TS-NTR09 | 344 | REFINE | TR-A12 |
| TS-NTR10 | 345 | REFINE | TR-A01 |
| TS-NTR11 | 346 | REFINE | TR-A17 |
| TS-NTR12 | 347 | REFINE | TR-A17 |
| TS-NTR13 | 348 | REFINE | TR-A18 |
| TS-NTR14 | 349 | REFINE | TR-A20,HF-A20 |
| TS-LAR01 | 357 | 446 | FT-A16 |
| TS-LAR02 | 358 | 447 | — |
| TS-LAR03 | 359 | REFINE | — |
| TS-LAR04 | 360 | REFINE | — |
| TS-LAR05 | 361 | REFINE | — |
| TS-LAR06 | 362 | REFINE | — |
| TS-LAR07 | 363 | REFINE | — |
| TS-LAR08 | 364 | REFINE | — |
| TS-LAR09 | 365 | REFINE | — |
| TS-LAR10 | 366 | REFINE | — |
| TS-DTR01 | 374 | REFINE | — |
| TS-DTR02 | 375 | 448 | FT-A04 |
| TS-DTR03 | 376 | 449 | FT-A05 |
| TS-DTR04 | 377 | REFINE | FT-A01,FT-A02 |
| TS-DTR05 | 378 | REFINE | FT-A02 |
| TS-DTR06 | 379 | REFINE | FT-A11,FT-A18 |
| TS-DTR07 | 380 | REFINE | FT-A12 |
| TS-DTR08 | 381 | REFINE | FT-A03 |
| TS-DTR09 | 382 | REFINE | FT-A17 |
| TS-DTR10 | 383 | REFINE | — |
| TS-DTR11 | 384 | 450 | — |
| TS-DTR12 | 385 | REFINE | — |
| TS-TDR01 | 393 | 451 | — |
| TS-TDR02 | 394 | 452 | — |
| TS-TDR03 | 395 | 453 | TR-A14 |
| TS-TDR04 | 396 | 454 | — |
| TS-TDR05 | 397 | REFINE | — |
| TS-TDR06 | 398 | REFINE | — |
| TS-TDR07 | 399 | REFINE | — |
| TS-TDR08 | 400 | REFINE | — |
| TS-TDR09 | 401 | REFINE | — |
| TS-TDR10 | 402 | REFINE | TR-A18 |
| TS-TDR11 | 403 | REFINE | TR-A19 |
| TS-TDR12 | 404 | REFINE | — |
| TS-PDR01 | 412 | 455 | SS-A16,MP-A18 |
| TS-PDR02 | 413 | 456 | SS-A16,CP-A19,MP-A18 |
| TS-PDR03 | 414 | 457 | SS-A16,CP-A19,MP-A18 |
| TS-PDR04 | 415 | 458 | SS-A12,ED-A20,MP-A18 |
| TS-PDR05 | 416 | REFINE | SS-A17,MP-A13 |
| TS-PDR06 | 417 | REFINE | SS-A17,MP-A19 |
| TS-PDR07 | 418 | REFINE | SS-A17,CF-A20,MP-A19 |
| TS-PDR08 | 419 | REFINE | MP-A06 |
| TS-PDR09 | 420 | REFINE | MP-A13 |
| TS-PDR10 | 421 | REFINE | MP-A20 |
| TS-PDR11 | 422 | REFINE | MP-A19 |
| TS-PDR12 | 423 | REFINE | MP-A20 |
| R-GDD01 | 1380 | 1380 | GP-A01,CP-A17,MP-A01 |
| R-GDD02 | 1381 | 1381 | GP-A15,SS-A16,CP-A17,ED-A18,MP-A07 |
| R-GDD03 | 1382 | 1382 | SS-A15 |
| R-GDD04 | 1383 | 1383 | TR-A14,MP-A08 |
| R-GDD05 | 1384 | 1384 | SS-A07,HF-A16 |
| R-GDD06 | 1385 | 1385 | MP-A03 |
| R-GDD07 | 1386 | 1386 | MP-A20 |
| R-GDD08 | 1387 | 1387 | — |
| R-GDD09 | 1388 | 1388 | MP-A20 |
| AD-R01 | 1612 | 1612 | MP-A12 |
| AD-R02 | 1613 | 1613 | SS-A16,MP-A13 |
| AD-R03 | 1614 | 1614 | SS-A16,MP-A13 |
| AD-R04 | 1615 | 1615 | MP-A12 |
| AD-R05 | 1616 | 1616 | MP-A03 |
| AD-R06 | 1617 | 1617 | MP-A01 |
| AD-R07 | 1618 | 1618 | MP-A05 |
| AD-R08 | 1619 | 1619 | MP-A15 |
| UX-R01 | 1872 | 1872 | GP-A13,MP-A09 |
| UX-R02 | 1873 | 1873 | GP-A03,MP-A10 |
| UX-R03 | 1874 | 1874 | GP-A13,MP-A09 |
| UX-R04 | 1875 | 1875 | MP-A11 |
| UX-R05 | 1876 | 1876 | MP-A11 |
| UX-R06 | 1877 | 1877 | MP-A01 |
| UX-R07 | 1878 | 1878 | MP-A11 |
| UX-R08 | 1879 | 1879 | MP-A18 |
| UX-R09 | 1880 | 1880 | MP-A16 |
| UX-R10 | 1881 | 1881 | MP-A16 |

### [05 source register](05-architecture-risk-backlog-core-and-game.md)

| Canonical risk ID | Definition line | Candidate oracle line / route | Existing direct assertions |
| --- | ---: | --- | --- |
| ARCH-PRR01 | 20 | 20 | FT-A15 |
| ARCH-PRR02 | 21 | REFINE | — |
| ARCH-PRR03 | 22 | REFINE | — |
| ARCH-PRR04 | 23 | 23 | — |
| ARCH-PRR05 | 24 | 24 | — |
| ARCH-PRR06 | 25 | 25 | — |
| ARCH-PRR07 | 26 | 26 | — |
| ARCH-PRR08 | 27 | 27 | — |
| ARCH-PRR09 | 28 | REFINE | — |
| ARCH-PRR10 | 29 | 29 | — |
| ARCH-PRR11 | 30 | 30 | FT-A15,GP-A16,HF-A20,CF-A20,CP-A20,ED-A20,SB-A20,MP-A20 |
| ARCH-PRR12 | 31 | REFINE | — |
| ARCH-PRR13 | 32 | REFINE | — |
| ARCH-PRR14 | 33 | REFINE | — |
| ARCH-RPR01 | 41 | 41 | FT-A06 |
| ARCH-RPR02 | 42 | REFINE | FT-A09 |
| ARCH-RPR03 | 43 | 43 | FT-A05 |
| ARCH-RPR04 | 44 | REFINE | FT-A04 |
| ARCH-RPR05 | 45 | 45 | FT-A15 |
| ARCH-RPR06 | 46 | REFINE | FT-A11 |
| ARCH-RPR07 | 47 | REFINE | — |
| ARCH-RPR08 | 48 | REFINE | FT-A10 |
| ARCH-RPR09 | 49 | REFINE | — |
| ARCH-RPR10 | 50 | 50 | FT-A12 |
| ARCH-RPR11 | 51 | REFINE | — |
| ARCH-RPR12 | 52 | REFINE | — |
| ARCH-MDR01 | 60 | 60 | FT-A06 |
| ARCH-MDR02 | 61 | 61 | FT-A05 |
| ARCH-MDR03 | 62 | 62 | FT-A07 |
| ARCH-MDR04 | 63 | REFINE | — |
| ARCH-MDR05 | 64 | 64 | — |
| ARCH-MDR06 | 65 | REFINE | — |
| ARCH-MDR07 | 66 | REFINE | — |
| ARCH-MDR08 | 67 | REFINE | — |
| ARCH-MDR09 | 68 | 68 | — |
| ARCH-MDR10 | 69 | REFINE | — |
| ARCH-MDR11 | 70 | 70 | — |
| ARCH-MDR12 | 71 | REFINE | — |
| ARCH-MDR13 | 72 | REFINE | — |
| ARCH-MDR14 | 73 | 73 | — |
| ARCH-COR01 | 81 | 81 | — |
| ARCH-COR02 | 82 | 82 | HF-A19 |
| ARCH-COR03 | 83 | 83 | — |
| ARCH-COR04 | 84 | 84 | HF-A12 |
| ARCH-COR05 | 85 | 85 | HF-A16 |
| ARCH-COR06 | 86 | 86 | HF-A13 |
| ARCH-COR07 | 87 | 87 | HF-A07,CF-A19 |
| ARCH-COR08 | 88 | 88 | HF-A07 |
| ARCH-COR09 | 89 | REFINE | — |
| ARCH-COR10 | 90 | REFINE | — |
| ARCH-COR11 | 91 | 91 | — |
| ARCH-COR12 | 92 | 92 | — |
| ARCH-COR13 | 93 | REFINE | — |
| ARCH-COR14 | 94 | REFINE | — |
| ARCH-COR15 | 95 | REFINE | — |
| ARCH-COR16 | 96 | REFINE | — |
| ARCH-ENGR01 | 104 | REFINE | — |
| ARCH-ENGR02 | 105 | 105 | HF-A01 |
| ARCH-ENGR03 | 106 | 106 | HF-A01 |
| ARCH-ENGR04 | 107 | 107 | — |
| ARCH-ENGR05 | 108 | 108 | HF-A04 |
| ARCH-ENGR06 | 109 | 109 | HF-A04 |
| ARCH-ENGR07 | 110 | 110 | HF-A12 |
| ARCH-ENGR08 | 111 | 111 | — |
| ARCH-ENGR09 | 112 | 112 | — |
| ARCH-ENGR10 | 113 | REFINE | — |
| ARCH-ENGR11 | 114 | REFINE | — |
| ARCH-ENGR12 | 115 | 115 | — |
| ARCH-ENGR13 | 116 | REFINE | — |
| ARCH-ENGR14 | 117 | REFINE | — |
| ARCH-MATHR01 | 125 | 125 | PHY-A03,HF-A02 |
| ARCH-MATHR02 | 126 | 126 | PHY-A03,HF-A02 |
| ARCH-MATHR03 | 127 | 127 | PHY-A03 |
| ARCH-MATHR04 | 128 | 128 | — |
| ARCH-MATHR05 | 129 | 129 | — |
| ARCH-MATHR06 | 130 | 130 | — |
| ARCH-MATHR07 | 131 | 131 | PHY-A13 |
| ARCH-MATHR08 | 132 | REFINE | — |
| ARCH-MATHR09 | 133 | REFINE | — |
| ARCH-MATHR10 | 134 | 134 | — |
| ARCH-MATHR11 | 135 | REFINE | — |
| ARCH-MATHR12 | 136 | REFINE | — |
| ARCH-MATHR13 | 137 | REFINE | — |
| ARCH-MATHR14 | 138 | REFINE | — |
| ARCH-MATHR15 | 139 | REFINE | — |
| ARCH-MATHR16 | 140 | REFINE | — |
| ARCH-ECSR01 | 148 | 148 | HF-A03 |
| ARCH-ECSR02 | 149 | 149 | HF-A03 |
| ARCH-ECSR03 | 150 | 150 | HF-A03 |
| ARCH-ECSR04 | 151 | 151 | HF-A03 |
| ARCH-ECSR05 | 152 | 152 | — |
| ARCH-ECSR06 | 153 | 153 | HF-A01 |
| ARCH-ECSR07 | 154 | 154 | — |
| ARCH-ECSR08 | 155 | 155 | — |
| ARCH-ECSR09 | 156 | 156 | — |
| ARCH-ECSR10 | 157 | REFINE | — |
| ARCH-ECSR11 | 158 | REFINE | — |
| ARCH-ECSR12 | 159 | 159 | — |
| ARCH-ECSR13 | 160 | REFINE | — |
| ARCH-ECSR14 | 161 | 161 | — |
| ARCH-ECSR15 | 162 | REFINE | — |
| ARCH-ECSR16 | 163 | REFINE | — |
| ARCH-ECSR17 | 164 | REFINE | — |
| ARCH-ECSR18 | 165 | REFINE | — |
| ARCH-PHYR01 | 173 | 173 | PHY-A16 |
| ARCH-PHYR02 | 174 | 174 | PHY-A09 |
| ARCH-PHYR03 | 175 | 175 | PHY-A13 |
| ARCH-PHYR04 | 176 | 176 | PHY-A18,PHY-A19 |
| ARCH-PHYR05 | 177 | 177 | PHY-A20 |
| ARCH-PHYR06 | 178 | 178 | PHY-A20 |
| ARCH-PHYR07 | 179 | 179 | PHY-A02,HF-A04 |
| ARCH-PHYR08 | 180 | 180 | PHY-A01,HF-A04 |
| ARCH-PHYR09 | 181 | 181 | PHY-A03 |
| ARCH-PHYR10 | 182 | 182 | PHY-A04 |
| ARCH-PHYR11 | 183 | 183 | PHY-A06 |
| ARCH-PHYR12 | 184 | 184 | PHY-A05 |
| ARCH-PHYR13 | 185 | 185 | PHY-A07,GP-A10 |
| ARCH-PHYR14 | 186 | 186 | PHY-A01 |
| ARCH-PHYR15 | 187 | 187 | PHY-A21,GP-A15 |
| ARCH-PHYR16 | 188 | REFINE | PHY-A11 |
| ARCH-PHYR17 | 189 | REFINE | PHY-A08 |
| ARCH-PHYR18 | 190 | REFINE | PHY-A08 |
| ARCH-PHYR19 | 191 | REFINE | — |
| ARCH-PHYR20 | 192 | REFINE | — |
| ARCH-PHYR21 | 193 | REFINE | — |
| ARCH-PHYR22 | 194 | REFINE | — |
| ARCH-PHYR23 | 195 | REFINE | — |
| ARCH-PHYR24 | 196 | REFINE | — |
| ARCH-TIMER01 | 204 | 204 | HF-A02 |
| ARCH-TIMER02 | 205 | 205 | PHY-A18,HF-A10 |
| ARCH-TIMER03 | 206 | REFINE | HF-A02 |
| ARCH-TIMER04 | 207 | 207 | PHY-A06,HF-A10 |
| ARCH-TIMER05 | 208 | 208 | CF-A12 |
| ARCH-TIMER06 | 209 | REFINE | — |
| ARCH-TIMER07 | 210 | REFINE | — |
| ARCH-TIMER08 | 211 | 211 | CF-A12 |
| ARCH-TIMER09 | 212 | 212 | — |
| ARCH-TIMER10 | 213 | 213 | — |
| ARCH-TIMER11 | 214 | 214 | — |
| ARCH-TIMER12 | 215 | REFINE | — |
| ARCH-TIMER13 | 216 | REFINE | — |
| ARCH-TIMER14 | 217 | REFINE | — |
| ARCH-TIMER15 | 218 | 218 | — |
| ARCH-TIMER16 | 219 | REFINE | — |
| ARCH-TIMER17 | 220 | REFINE | — |
| ARCH-TIMER18 | 221 | REFINE | — |
| ARCH-GAMER01 | 229 | 229 | DC-A19,HF-A01,CF-A11 |
| ARCH-GAMER02 | 230 | 230 | HF-A18 |
| ARCH-GAMER03 | 231 | 231 | DC-A08,HF-A18 |
| ARCH-GAMER04 | 232 | 232 | DC-A08,HF-A19 |
| ARCH-GAMER05 | 233 | 233 | HF-A19 |
| ARCH-GAMER06 | 234 | 234 | HF-A07 |
| ARCH-GAMER07 | 235 | 235 | HF-A07 |
| ARCH-GAMER08 | 236 | 236 | DC-A16,HF-A11 |
| ARCH-GAMER09 | 237 | 237 | — |
| ARCH-GAMER10 | 238 | 238 | — |
| ARCH-GAMER11 | 239 | 239 | — |
| ARCH-GAMER12 | 240 | 240 | — |
| ARCH-GAMER13 | 241 | 241 | — |
| ARCH-GAMER14 | 242 | 242 | — |
| ARCH-GAMER15 | 243 | REFINE | — |
| ARCH-GAMER16 | 244 | REFINE | — |
| ARCH-GAMER17 | 245 | REFINE | — |
| ARCH-GAMER18 | 246 | REFINE | — |
| ARCH-GAMER19 | 247 | REFINE | — |
| ARCH-GAMER20 | 248 | REFINE | — |
| ARCH-GAMER21 | 249 | REFINE | — |
| ARCH-GAMER22 | 250 | REFINE | — |
| ARCH-WORLDR01 | 262 | 262 | HF-A06 |
| ARCH-WORLDR02 | 263 | 263 | HF-A16 |
| ARCH-WORLDR03 | 264 | 264 | HF-A06 |
| ARCH-WORLDR04 | 265 | 265 | HF-A06 |
| ARCH-WORLDR05 | 266 | 266 | HF-A06 |
| ARCH-WORLDR06 | 267 | 267 | — |
| ARCH-WORLDR07 | 268 | 268 | — |
| ARCH-WORLDR08 | 269 | 269 | — |
| ARCH-WORLDR09 | 270 | 270 | — |
| ARCH-WORLDR10 | 271 | 271 | — |
| ARCH-WORLDR11 | 272 | 272 | — |
| ARCH-WORLDR12 | 273 | 273 | — |
| ARCH-WORLDR13 | 274 | 274 | — |
| ARCH-WORLDR14 | 275 | REFINE | — |
| ARCH-WORLDR15 | 276 | REFINE | — |
| ARCH-WORLDR16 | 277 | REFINE | — |
| ARCH-WORLDR17 | 278 | REFINE | — |
| ARCH-WORLDR18 | 279 | REFINE | — |
| ARCH-WORLDR19 | 280 | REFINE | — |
| ARCH-WORLDR20 | 281 | REFINE | — |
| ARCH-DEFR01 | 289 | 289 | HF-A05 |
| ARCH-DEFR02 | 290 | 290 | DC-A02,HF-A05 |
| ARCH-DEFR03 | 291 | 291 | DC-A01,HF-A05,CP-A01,MP-A01 |
| ARCH-DEFR04 | 292 | 292 | — |
| ARCH-DEFR05 | 293 | 293 | — |
| ARCH-DEFR06 | 294 | 294 | DC-A02,HF-A05 |
| ARCH-DEFR07 | 295 | 295 | DC-A02 |
| ARCH-DEFR08 | 296 | 296 | — |
| ARCH-DEFR09 | 297 | 297 | DC-A09 |
| ARCH-DEFR10 | 298 | 298 | — |
| ARCH-DEFR11 | 299 | REFINE | — |
| ARCH-DEFR12 | 300 | REFINE | — |
| ARCH-DEFR13 | 301 | REFINE | — |
| ARCH-DEFR14 | 302 | REFINE | — |
| ARCH-DEFR15 | 303 | REFINE | — |
| ARCH-DEFR16 | 304 | 304 | — |
| ARCH-DEFR17 | 305 | REFINE | — |
| ARCH-DEFR18 | 306 | REFINE | — |
| ARCH-DEFR19 | 307 | REFINE | — |
| ARCH-DEFR20 | 308 | REFINE | — |
| ARCH-PCER01 | 316 | 316 | HF-A08 |
| ARCH-PCER02 | 317 | 317 | DC-A02,HF-A08 |
| ARCH-PCER03 | 318 | 318 | DC-A03,HF-A08 |
| ARCH-PCER04 | 319 | 319 | DC-A11,HF-A11,CF-A05,CP-A18,ED-A19 |
| ARCH-PCER05 | 320 | 320 | DC-A05,HF-A08 |
| ARCH-PCER06 | 321 | 321 | HF-A09 |
| ARCH-PCER07 | 322 | 322 | DC-A16,HF-A10,CF-A12 |
| ARCH-PCER08 | 323 | 323 | DC-A05,HF-A12 |
| ARCH-PCER09 | 324 | 324 | DC-A16 |
| ARCH-PCER10 | 325 | 325 | — |
| ARCH-PCER11 | 326 | 326 | — |
| ARCH-PCER12 | 327 | 327 | — |
| ARCH-PCER13 | 328 | 328 | — |
| ARCH-PCER14 | 329 | REFINE | — |
| ARCH-PCER15 | 330 | REFINE | — |
| ARCH-PCER16 | 331 | REFINE | — |
| ARCH-PCER17 | 332 | REFINE | — |
| ARCH-PCER18 | 333 | 333 | — |
| ARCH-PCER19 | 334 | REFINE | — |
| ARCH-PCER20 | 335 | 335 | — |
| ARCH-PCER21 | 336 | REFINE | — |
| ARCH-PCER22 | 337 | REFINE | — |
| ARCH-SYSR01 | 345 | 345 | — |
| ARCH-SYSR02 | 346 | 346 | GP-A14,HF-A11 |
| ARCH-SYSR03 | 347 | 347 | GP-A14,DC-A15,HF-A09 |
| ARCH-SYSR04 | 348 | 348 | GP-A14,HF-A09 |
| ARCH-SYSR05 | 349 | 349 | — |
| ARCH-SYSR06 | 350 | 350 | — |
| ARCH-SYSR07 | 351 | 351 | — |
| ARCH-SYSR08 | 352 | 352 | HF-A10 |
| ARCH-SYSR09 | 353 | 353 | — |
| ARCH-SYSR10 | 354 | REFINE | — |
| ARCH-SYSR11 | 355 | 355 | — |
| ARCH-SYSR12 | 356 | 356 | — |
| ARCH-SYSR13 | 357 | REFINE | — |
| ARCH-SYSR14 | 358 | 358 | — |
| ARCH-SYSR15 | 359 | 359 | — |
| ARCH-SYSR16 | 360 | 360 | — |
| ARCH-SYSR17 | 361 | 361 | — |
| ARCH-SYSR18 | 362 | REFINE | — |
| ARCH-SYSR19 | 363 | 363 | — |
| ARCH-SYSR20 | 364 | REFINE | — |
| ARCH-SYSR21 | 365 | REFINE | — |
| ARCH-SYSR22 | 366 | REFINE | — |
| ARCH-SYSR23 | 367 | 367 | — |
| ARCH-SYSR24 | 368 | REFINE | — |
| ARCH-CHARR01 | 376 | 376 | GP-A06 |
| ARCH-CHARR02 | 377 | 377 | CP-A03 |
| ARCH-CHARR03 | 378 | 378 | CP-A03 |
| ARCH-CHARR04 | 379 | 379 | CP-A03 |
| ARCH-CHARR05 | 380 | 380 | CP-A04 |
| ARCH-CHARR06 | 381 | 381 | CP-A03 |
| ARCH-CHARR07 | 382 | 382 | CP-A04 |
| ARCH-CHARR08 | 383 | 383 | CP-A04 |
| ARCH-CHARR09 | 384 | 384 | CP-A04 |
| ARCH-CHARR10 | 385 | 385 | CP-A07 |
| ARCH-CHARR11 | 386 | 386 | CP-A07 |
| ARCH-CHARR12 | 387 | 387 | CP-A14 |
| ARCH-CHARR13 | 388 | 388 | CP-A14 |
| ARCH-CHARR14 | 389 | 389 | — |
| ARCH-CHARR15 | 390 | 390 | CP-A18 |
| ARCH-CHARR16 | 391 | 391 | — |
| ARCH-CHARR17 | 392 | REFINE | — |
| ARCH-CHARR18 | 393 | REFINE | — |
| ARCH-CHARR19 | 394 | REFINE | — |
| ARCH-CHARR20 | 395 | REFINE | — |
| ARCH-CHARR21 | 396 | REFINE | — |
| ARCH-CHARR22 | 397 | REFINE | — |
| ARCH-CHARR23 | 398 | REFINE | — |
| ARCH-CHARR24 | 399 | REFINE | — |
| ARCH-BUILDR01 | 407 | 407 | GP-A04,CP-A05 |
| ARCH-BUILDR02 | 408 | 408 | GP-A04,CP-A05 |
| ARCH-BUILDR03 | 409 | 409 | GP-A04,CP-A06 |
| ARCH-BUILDR04 | 410 | 410 | GP-A04,GP-A12,CP-A06 |
| ARCH-BUILDR05 | 411 | 411 | GP-A05,CP-A09 |
| ARCH-BUILDR06 | 412 | 412 | CP-A07 |
| ARCH-BUILDR07 | 413 | 413 | CP-A07,ED-A18 |
| ARCH-BUILDR08 | 414 | 414 | CP-A08 |
| ARCH-BUILDR09 | 415 | 415 | CP-A08 |
| ARCH-BUILDR10 | 416 | 416 | CP-A08 |
| ARCH-BUILDR11 | 417 | 417 | CP-A09 |
| ARCH-BUILDR12 | 418 | 418 | CP-A16 |
| ARCH-BUILDR13 | 419 | 419 | CP-A06 |
| ARCH-BUILDR14 | 420 | 420 | CP-A16 |
| ARCH-BUILDR15 | 421 | 421 | CP-A19 |
| ARCH-BUILDR16 | 422 | 422 | CP-A01,MP-A02 |
| ARCH-BUILDR17 | 423 | REFINE | CP-A05 |
| ARCH-BUILDR18 | 424 | REFINE | CP-A05 |
| ARCH-BUILDR19 | 425 | REFINE | — |
| ARCH-BUILDR20 | 426 | REFINE | — |
| ARCH-BUILDR21 | 427 | REFINE | — |
| ARCH-BUILDR22 | 428 | REFINE | — |
| ARCH-BUILDR23 | 429 | REFINE | CP-A06 |
| ARCH-BUILDR24 | 430 | 430 | CP-A08 |
| ARCH-STRUCTR01 | 438 | 438 | PHY-A12,GP-A05,CP-A09 |
| ARCH-STRUCTR02 | 439 | 439 | PHY-A12,GP-A11,CP-A09 |
| ARCH-STRUCTR03 | 440 | 440 | PHY-A12,CP-A09 |
| ARCH-STRUCTR04 | 441 | 441 | PHY-A12,CP-A10 |
| ARCH-STRUCTR05 | 442 | 442 | PHY-A04,CP-A10 |
| ARCH-STRUCTR06 | 443 | 443 | PHY-A05,CP-A10 |
| ARCH-STRUCTR07 | 444 | 444 | PHY-A04,CP-A10 |
| ARCH-STRUCTR08 | 445 | 445 | PHY-A04,CP-A10 |
| ARCH-STRUCTR09 | 446 | 446 | PHY-A13,GP-A11,CP-A11,ED-A16,MP-A07 |
| ARCH-STRUCTR10 | 447 | 447 | PHY-A14,CP-A11,ED-A16 |
| ARCH-STRUCTR11 | 448 | 448 | PHY-A14,CP-A11 |
| ARCH-STRUCTR12 | 449 | 449 | PHY-A15,CP-A12 |
| ARCH-STRUCTR13 | 450 | 450 | PHY-A19,CP-A11 |
| ARCH-STRUCTR14 | 451 | 451 | PHY-A07,GP-A11,CP-A12 |
| ARCH-STRUCTR15 | 452 | 452 | PHY-A16,ED-A15 |
| ARCH-STRUCTR16 | 453 | 453 | PHY-A16,ED-A15 |
| ARCH-STRUCTR17 | 454 | 454 | PHY-A17,ED-A15 |
| ARCH-STRUCTR18 | 455 | 455 | PHY-A17,ED-A15 |
| ARCH-STRUCTR19 | 456 | 456 | PHY-A18 |
| ARCH-STRUCTR20 | 457 | REFINE | PHY-A21 |
| ARCH-STRUCTR21 | 458 | REFINE | PHY-A11 |
| ARCH-STRUCTR22 | 459 | 459 | PHY-A15,GP-A12,CP-A17,ED-A17 |
| ARCH-STRUCTR23 | 460 | 460 | PHY-A22 |
| ARCH-STRUCTR24 | 461 | REFINE | — |
| ARCH-STRUCTR25 | 462 | REFINE | — |
| ARCH-STRUCTR26 | 463 | 463 | PHY-A21,CP-A19 |
| ARCH-STRUCTR27 | 464 | REFINE | PHY-A17 |
| ARCH-STRUCTR28 | 465 | REFINE | PHY-A22 |
| ARCH-MACHR01 | 473 | 473 | GP-A06,CP-A17 |
| ARCH-MACHR02 | 474 | 474 | PHY-A09,GP-A09,CP-A12 |
| ARCH-MACHR03 | 475 | 475 | GP-A09,CP-A13 |
| ARCH-MACHR04 | 476 | 476 | PHY-A09,GP-A09,CP-A13 |
| ARCH-MACHR05 | 477 | 477 | PHY-A10,GP-A08,CP-A15,ED-A05 |
| ARCH-MACHR06 | 478 | 478 | PHY-A10,CP-A15,ED-A05,MP-A02 |
| ARCH-MACHR07 | 479 | 479 | PHY-A10,CP-A15,ED-A05 |
| ARCH-MACHR08 | 480 | 480 | PHY-A10,CP-A15 |
| ARCH-MACHR09 | 481 | 481 | CP-A13 |
| ARCH-MACHR10 | 482 | 482 | — |
| ARCH-MACHR11 | 483 | 483 | CP-A13,ED-A18,MP-A07 |
| ARCH-MACHR12 | 484 | 484 | CP-A13 |
| ARCH-MACHR13 | 485 | 485 | CP-A15 |
| ARCH-MACHR14 | 486 | 486 | CP-A14 |
| ARCH-MACHR15 | 487 | 487 | CP-A14 |
| ARCH-MACHR16 | 488 | 488 | CP-A12 |
| ARCH-MACHR17 | 489 | 489 | CP-A14,ED-A18 |
| ARCH-MACHR18 | 490 | 490 | — |
| ARCH-MACHR19 | 491 | 491 | — |
| ARCH-MACHR20 | 492 | 492 | CP-A18 |
| ARCH-MACHR21 | 493 | REFINE | — |
| ARCH-MACHR22 | 494 | REFINE | CP-A20 |
| ARCH-MACHR23 | 495 | REFINE | CP-A19 |
| ARCH-MACHR24 | 496 | REFINE | — |
| ARCH-MACHR25 | 497 | REFINE | CP-A01,MP-A02 |
| ARCH-MACHR26 | 498 | REFINE | — |
| ARCH-ENERR01 | 510 | 510 | GP-A08,ED-A01 |
| ARCH-ENERR02 | 511 | 511 | GP-A08,ED-A01 |
| ARCH-ENERR03 | 512 | 512 | GP-A08,ED-A01 |
| ARCH-ENERR04 | 513 | 513 | ED-A01 |
| ARCH-ENERR05 | 514 | 514 | ED-A02 |
| ARCH-ENERR06 | 515 | 515 | ED-A02 |
| ARCH-ENERR07 | 516 | 516 | ED-A02 |
| ARCH-ENERR08 | 517 | 517 | ED-A04 |
| ARCH-ENERR09 | 518 | 518 | ED-A02 |
| ARCH-ENERR10 | 519 | 519 | ED-A03 |
| ARCH-ENERR11 | 520 | 520 | ED-A04 |
| ARCH-ENERR12 | 521 | 521 | ED-A05 |
| ARCH-ENERR13 | 522 | 522 | ED-A05 |
| ARCH-ENERR14 | 523 | 523 | ED-A04,MP-A02 |
| ARCH-ENERR15 | 524 | 524 | ED-A06 |
| ARCH-ENERR16 | 525 | 525 | ED-A06 |
| ARCH-ENERR17 | 526 | 526 | ED-A04 |
| ARCH-ENERR18 | 527 | 527 | ED-A06 |
| ARCH-ENERR19 | 528 | 528 | ED-A06 |
| ARCH-ENERR20 | 529 | 529 | — |
| ARCH-ENERR21 | 530 | REFINE | ED-A03 |
| ARCH-ENERR22 | 531 | REFINE | ED-A03 |
| ARCH-ENERR23 | 532 | REFINE | — |
| ARCH-ENERR24 | 533 | REFINE | — |
| ARCH-ENERR25 | 534 | REFINE | — |
| ARCH-ENERR26 | 535 | REFINE | — |
| ARCH-ENERR27 | 536 | REFINE | — |
| ARCH-ENERR28 | 537 | REFINE | — |
| ARCH-AUTOR01 | 545 | 545 | GP-A06,ED-A07,MP-A02 |
| ARCH-AUTOR02 | 546 | 546 | GP-A07,ED-A07 |
| ARCH-AUTOR03 | 547 | 547 | ED-A07 |
| ARCH-AUTOR04 | 548 | 548 | GP-A07,ED-A08 |
| ARCH-AUTOR05 | 549 | 549 | GP-A07,ED-A08 |
| ARCH-AUTOR06 | 550 | 550 | ED-A09 |
| ARCH-AUTOR07 | 551 | 551 | ED-A09 |
| ARCH-AUTOR08 | 552 | 552 | ED-A07 |
| ARCH-AUTOR09 | 553 | 553 | ED-A10 |
| ARCH-AUTOR10 | 554 | 554 | ED-A09 |
| ARCH-AUTOR11 | 555 | 555 | ED-A09 |
| ARCH-AUTOR12 | 556 | 556 | ED-A09 |
| ARCH-AUTOR13 | 557 | 557 | ED-A08 |
| ARCH-AUTOR14 | 558 | 558 | ED-A10 |
| ARCH-AUTOR15 | 559 | 559 | ED-A08 |
| ARCH-AUTOR16 | 560 | 560 | ED-A10 |
| ARCH-AUTOR17 | 561 | 561 | ED-A10 |
| ARCH-AUTOR18 | 562 | 562 | — |
| ARCH-AUTOR19 | 563 | 563 | ED-A19 |
| ARCH-AUTOR20 | 564 | 564 | — |
| ARCH-AUTOR21 | 565 | REFINE | — |
| ARCH-AUTOR22 | 566 | REFINE | — |
| ARCH-AUTOR23 | 567 | REFINE | — |
| ARCH-AUTOR24 | 568 | REFINE | — |
| ARCH-AUTOR25 | 569 | REFINE | — |
| ARCH-AUTOR26 | 570 | REFINE | — |
| ARCH-DMGR01 | 578 | 578 | ED-A13 |
| ARCH-DMGR02 | 579 | 579 | ED-A13 |
| ARCH-DMGR03 | 580 | 580 | GP-A10,ED-A13 |
| ARCH-DMGR04 | 581 | 581 | ED-A13 |
| ARCH-DMGR05 | 582 | 582 | GP-A10,ED-A13 |
| ARCH-DMGR06 | 583 | 583 | — |
| ARCH-DMGR07 | 584 | 584 | ED-A14 |
| ARCH-DMGR08 | 585 | 585 | ED-A14 |
| ARCH-DMGR09 | 586 | 586 | ED-A14 |
| ARCH-DMGR10 | 587 | 587 | ED-A14 |
| ARCH-DMGR11 | 588 | 588 | ED-A14 |
| ARCH-DMGR12 | 589 | 589 | ED-A14 |
| ARCH-DMGR13 | 590 | 590 | ED-A15 |
| ARCH-DMGR14 | 591 | 591 | ED-A15,MP-A04 |
| ARCH-DMGR15 | 592 | 592 | ED-A16 |
| ARCH-DMGR16 | 593 | 593 | ED-A16 |
| ARCH-DMGR17 | 594 | 594 | ED-A16 |
| ARCH-DMGR18 | 595 | 595 | ED-A17 |
| ARCH-DMGR19 | 596 | 596 | ED-A17 |
| ARCH-DMGR20 | 597 | 597 | ED-A17 |
| ARCH-DMGR21 | 598 | 598 | ED-A19 |
| ARCH-DMGR22 | 599 | 599 | ED-A19 |
| ARCH-DMGR23 | 600 | REFINE | — |
| ARCH-DMGR24 | 601 | REFINE | — |
| ARCH-DMGR25 | 602 | REFINE | — |
| ARCH-DMGR26 | 603 | REFINE | — |
| ARCH-DMGR27 | 604 | REFINE | — |
| ARCH-DMGR28 | 605 | REFINE | — |
| ARCH-ANOMR01 | 613 | 613 | — |
| ARCH-ANOMR02 | 614 | 614 | — |
| ARCH-ANOMR03 | 615 | 615 | ED-A11,MP-A04 |
| ARCH-ANOMR04 | 616 | 616 | ED-A11 |
| ARCH-ANOMR05 | 617 | 617 | ED-A11 |
| ARCH-ANOMR06 | 618 | 618 | ED-A11 |
| ARCH-ANOMR07 | 619 | 619 | ED-A11 |
| ARCH-ANOMR08 | 620 | 620 | ED-A11,MP-A04 |
| ARCH-ANOMR09 | 621 | 621 | ED-A12 |
| ARCH-ANOMR10 | 622 | 622 | ED-A12 |
| ARCH-ANOMR11 | 623 | 623 | ED-A12 |
| ARCH-ANOMR12 | 624 | 624 | — |
| ARCH-ANOMR13 | 625 | 625 | ED-A12 |
| ARCH-ANOMR14 | 626 | 626 | ED-A12,MP-A04 |
| ARCH-ANOMR15 | 627 | 627 | — |
| ARCH-ANOMR16 | 628 | 628 | ED-A12 |
| ARCH-ANOMR17 | 629 | 629 | — |
| ARCH-ANOMR18 | 630 | 630 | — |
| ARCH-ANOMR19 | 631 | 631 | — |
| ARCH-ANOMR20 | 632 | REFINE | — |
| ARCH-ANOMR21 | 633 | REFINE | — |
| ARCH-ANOMR22 | 634 | REFINE | — |
| ARCH-ANOMR23 | 635 | REFINE | — |
| ARCH-ANOMR24 | 636 | REFINE | — |
| ARCH-ANOMR25 | 637 | REFINE | — |
| ARCH-MODER01 | 645 | 645 | CP-A02,MA-A02,MP-A03 |
| ARCH-MODER02 | 646 | 646 | CP-A02 |
| ARCH-MODER03 | 647 | 647 | CP-A02,SB-A03,MA-A02,MP-A03 |
| ARCH-MODER04 | 648 | 648 | CP-A02,ED-A18,SB-A03,MA-A03 |
| ARCH-MODER05 | 649 | 649 | — |
| ARCH-MODER06 | 650 | 650 | SB-A02,MA-A01 |
| ARCH-MODER07 | 651 | 651 | SB-A02,MA-A03 |
| ARCH-MODER08 | 652 | 652 | MA-A02 |
| ARCH-MODER09 | 653 | 653 | MA-A02 |
| ARCH-MODER10 | 654 | 654 | SB-A02,MA-A02,MP-A03 |
| ARCH-MODER11 | 655 | 655 | MA-A05 |
| ARCH-MODER12 | 656 | 656 | MA-A05 |
| ARCH-MODER13 | 657 | 657 | SB-A03,MA-A03 |
| ARCH-MODER14 | 658 | 658 | SB-A03,MA-A03 |
| ARCH-MODER15 | 659 | 659 | SB-A08,MA-A04 |
| ARCH-MODER16 | 660 | 660 | SB-A08,MA-A04,MP-A07 |
| ARCH-MODER17 | 661 | 661 | SB-A08,MA-A04 |
| ARCH-MODER18 | 662 | 662 | SB-A03,MA-A04 |
| ARCH-MODER19 | 663 | 663 | SB-A08,MA-A04 |
| ARCH-MODER20 | 664 | 664 | MA-A05 |
| ARCH-MODER21 | 665 | 665 | MA-A03 |
| ARCH-MODER22 | 666 | REFINE | — |
| ARCH-MODER23 | 667 | REFINE | — |
| ARCH-MODER24 | 668 | REFINE | — |
| ARCH-MODER25 | 669 | REFINE | — |
| ARCH-MODER26 | 670 | REFINE | — |
| ARCH-MODER27 | 671 | REFINE | — |
| ARCH-BPR01 | 679 | 679 | SB-A04 |
| ARCH-BPR02 | 680 | 680 | SB-A04 |
| ARCH-BPR03 | 681 | 681 | SB-A04 |
| ARCH-BPR04 | 682 | 682 | SB-A04 |
| ARCH-BPR05 | 683 | 683 | SB-A05 |
| ARCH-BPR06 | 684 | 684 | SB-A05 |
| ARCH-BPR07 | 685 | 685 | SB-A05 |
| ARCH-BPR08 | 686 | 686 | SB-A05 |
| ARCH-BPR09 | 687 | 687 | SB-A08 |
| ARCH-BPR10 | 688 | 688 | SB-A04 |
| ARCH-BPR11 | 689 | 689 | SB-A09 |
| ARCH-BPR12 | 690 | 690 | SB-A06 |
| ARCH-BPR13 | 691 | 691 | SB-A06 |
| ARCH-BPR14 | 692 | 692 | SB-A06 |
| ARCH-BPR15 | 693 | 693 | SB-A07 |
| ARCH-BPR16 | 694 | 694 | SB-A07 |
| ARCH-BPR17 | 695 | 695 | SB-A08,MA-A04 |
| ARCH-BPR18 | 696 | 696 | SB-A08 |
| ARCH-BPR19 | 697 | 697 | SB-A15 |
| ARCH-BPR20 | 698 | 698 | SB-A05 |
| ARCH-BPR21 | 699 | REFINE | SB-A01 |
| ARCH-BPR22 | 700 | REFINE | — |
| ARCH-BPR23 | 701 | REFINE | — |
| ARCH-BPR24 | 702 | REFINE | — |
| ARCH-BPR25 | 703 | REFINE | — |
| ARCH-BPR26 | 704 | REFINE | — |
| ARCH-STATER01 | 712 | 712 | SS-A05,HF-A14,SB-A13 |
| ARCH-STATER02 | 713 | 713 | HF-A14,SB-A13 |
| ARCH-STATER03 | 714 | 714 | SS-A07,HF-A14,SB-A13 |
| ARCH-STATER04 | 715 | 715 | HF-A14,CP-A18,ED-A19,SB-A13,MP-A07 |
| ARCH-STATER05 | 716 | 716 | SS-A03,HF-A15,SB-A13 |
| ARCH-STATER06 | 717 | 717 | HF-A15,SB-A13 |
| ARCH-STATER07 | 718 | 718 | HF-A15,SB-A13 |
| ARCH-STATER08 | 719 | 719 | HF-A15,SB-A14 |
| ARCH-STATER09 | 720 | 720 | SB-A14 |
| ARCH-STATER10 | 721 | 721 | SB-A14 |
| ARCH-STATER11 | 722 | 722 | SB-A14 |
| ARCH-STATER12 | 723 | 723 | SB-A14 |
| ARCH-STATER13 | 724 | 724 | SB-A15 |
| ARCH-STATER14 | 725 | 725 | SB-A14 |
| ARCH-STATER15 | 726 | 726 | SB-A15 |
| ARCH-STATER16 | 727 | 727 | SB-A16 |
| ARCH-STATER17 | 728 | 728 | SB-A16 |
| ARCH-STATER18 | 729 | 729 | SB-A16 |
| ARCH-STATER19 | 730 | 730 | SB-A16 |
| ARCH-STATER20 | 731 | 731 | — |
| ARCH-STATER21 | 732 | 732 | SB-A16 |
| ARCH-STATER22 | 733 | 733 | SB-A16 |
| ARCH-STATER23 | 734 | REFINE | — |
| ARCH-STATER24 | 735 | REFINE | — |
| ARCH-STATER25 | 736 | REFINE | — |
| ARCH-STATER26 | 737 | REFINE | — |
| ARCH-STATER27 | 738 | REFINE | — |
| ARCH-STATER28 | 739 | REFINE | — |
| ARCH-HISTR01 | 747 | 747 | HF-A17,SB-A17 |
| ARCH-HISTR02 | 748 | 748 | HF-A13,SB-A17 |
| ARCH-HISTR03 | 749 | 749 | HF-A17,SB-A17 |
| ARCH-HISTR04 | 750 | 750 | HF-A17,SB-A17 |
| ARCH-HISTR05 | 751 | 751 | PHY-A20,HF-A16 |
| ARCH-HISTR06 | 752 | 752 | HF-A17,SB-A17 |
| ARCH-HISTR07 | 753 | 753 | HF-A17,SB-A17 |
| ARCH-HISTR08 | 754 | 754 | HF-A17,SB-A17 |
| ARCH-HISTR09 | 755 | 755 | SB-A17 |
| ARCH-HISTR10 | 756 | 756 | SB-A17 |
| ARCH-HISTR11 | 757 | 757 | SB-A15 |
| ARCH-HISTR12 | 758 | 758 | — |
| ARCH-HISTR13 | 759 | 759 | SB-A18 |
| ARCH-HISTR14 | 760 | 760 | SB-A18 |
| ARCH-HISTR15 | 761 | 761 | SB-A20 |
| ARCH-HISTR16 | 762 | 762 | SB-A18 |
| ARCH-HISTR17 | 763 | 763 | SB-A18 |
| ARCH-HISTR18 | 764 | REFINE | — |
| ARCH-HISTR19 | 765 | REFINE | SB-A20 |
| ARCH-HISTR20 | 766 | REFINE | — |
| ARCH-HISTR21 | 767 | REFINE | — |
| ARCH-HISTR22 | 768 | REFINE | — |
| ARCH-HISTR23 | 769 | REFINE | — |
| ARCH-HISTR24 | 770 | REFINE | — |
| ARCH-PROJR01 | 778 | 778 | SB-A01,MA-A01 |
| ARCH-PROJR02 | 779 | 779 | SS-A01,HF-A18,SB-A19 |
| ARCH-PROJR03 | 780 | 780 | SS-A01 |
| ARCH-PROJR04 | 781 | 781 | SS-A02,SB-A19 |
| ARCH-PROJR05 | 782 | 782 | SS-A03 |
| ARCH-PROJR06 | 783 | 783 | SS-A05,SB-A19 |
| ARCH-PROJR07 | 784 | 784 | SS-A06 |
| ARCH-PROJR08 | 785 | 785 | SS-A06,SS-A15,HF-A18,CF-A10 |
| ARCH-PROJR09 | 786 | 786 | — |
| ARCH-PROJR10 | 787 | 787 | SB-A19 |
| ARCH-PROJR11 | 788 | 788 | — |
| ARCH-PROJR12 | 789 | 789 | — |
| ARCH-PROJR13 | 790 | 790 | — |
| ARCH-PROJR14 | 791 | 791 | — |
| ARCH-PROJR15 | 792 | 792 | — |
| ARCH-PROJR16 | 793 | 793 | — |
| ARCH-PROJR17 | 794 | 794 | — |
| ARCH-PROJR18 | 795 | 795 | — |
| ARCH-PROJR19 | 796 | 796 | — |
| ARCH-PROJR20 | 797 | REFINE | — |
| ARCH-PROJR21 | 798 | REFINE | — |
| ARCH-PROJR22 | 799 | REFINE | — |
| ARCH-PROJR23 | 800 | REFINE | — |
| ARCH-PROJR24 | 801 | REFINE | — |
| ARCH-PROJR25 | 802 | REFINE | — |

### [06 source register](06-architecture-risk-backlog-client-and-integration.md)

| Canonical risk ID | Definition line | Candidate oracle line / route | Existing direct assertions |
| --- | ---: | --- | --- |
| ARCH-CORER01 | 20 | 20 | CF-A01 |
| ARCH-CORER02 | 21 | 21 | CF-A01 |
| ARCH-CORER03 | 22 | 22 | CF-A02 |
| ARCH-CORER04 | 23 | 23 | CF-A02 |
| ARCH-CORER05 | 24 | 24 | CF-A02,CF-A13 |
| ARCH-CORER06 | 25 | 25 | CF-A02,CF-A08 |
| ARCH-CORER07 | 26 | 26 | CF-A19 |
| ARCH-CORER08 | 27 | 27 | — |
| ARCH-CORER09 | 28 | 28 | — |
| ARCH-CORER10 | 29 | 29 | — |
| ARCH-CORER11 | 30 | 30 | — |
| ARCH-CORER12 | 31 | 31 | — |
| ARCH-CORER13 | 32 | REFINE | — |
| ARCH-CORER14 | 33 | REFINE | — |
| ARCH-CORER15 | 34 | REFINE | — |
| ARCH-CORER16 | 35 | REFINE | — |
| ARCH-CORER17 | 36 | REFINE | — |
| ARCH-CORER18 | 37 | REFINE | — |
| ARCH-CORER19 | 38 | REFINE | — |
| ARCH-CORER20 | 39 | REFINE | — |
| ARCH-INPUTR01 | 47 | 47 | GP-A02,CF-A03 |
| ARCH-INPUTR02 | 48 | 48 | CF-A03 |
| ARCH-INPUTR03 | 49 | 49 | GP-A03,DC-A10,CF-A03 |
| ARCH-INPUTR04 | 50 | 50 | CF-A03 |
| ARCH-INPUTR05 | 51 | 51 | DC-A10,CF-A04 |
| ARCH-INPUTR06 | 52 | 52 | DC-A10,CF-A04,CP-A16,MP-A10 |
| ARCH-INPUTR07 | 53 | 53 | DC-A10,CF-A04,MP-A10 |
| ARCH-INPUTR08 | 54 | 54 | DC-A10,CF-A05,MP-A10 |
| ARCH-INPUTR09 | 55 | 55 | — |
| ARCH-INPUTR10 | 56 | 56 | — |
| ARCH-INPUTR11 | 57 | 57 | MP-A10 |
| ARCH-INPUTR12 | 58 | 58 | — |
| ARCH-INPUTR13 | 59 | 59 | — |
| ARCH-INPUTR14 | 60 | 60 | MP-A10 |
| ARCH-INPUTR15 | 61 | 61 | — |
| ARCH-INPUTR16 | 62 | 62 | — |
| ARCH-INPUTR17 | 63 | 63 | — |
| ARCH-INPUTR18 | 64 | 64 | — |
| ARCH-INPUTR19 | 65 | 65 | — |
| ARCH-INPUTR20 | 66 | 66 | — |
| ARCH-INPUTR21 | 67 | 67 | — |
| ARCH-INPUTR22 | 68 | REFINE | — |
| ARCH-INPUTR23 | 69 | REFINE | — |
| ARCH-INPUTR24 | 70 | REFINE | — |
| ARCH-INPUTR25 | 71 | REFINE | — |
| ARCH-INPUTR26 | 72 | REFINE | — |
| ARCH-RENDERR01 | 80 | 80 | GP-A02,CF-A01 |
| ARCH-RENDERR02 | 81 | 81 | CF-A09 |
| ARCH-RENDERR03 | 82 | 82 | CF-A09,MP-A12 |
| ARCH-RENDERR04 | 83 | 83 | CF-A09 |
| ARCH-RENDERR05 | 84 | 84 | CF-A09,MP-A05 |
| ARCH-RENDERR06 | 85 | 85 | CF-A10,MP-A12 |
| ARCH-RENDERR07 | 86 | 86 | CF-A10 |
| ARCH-RENDERR08 | 87 | 87 | CF-A08,MP-A09 |
| ARCH-RENDERR09 | 88 | 88 | CF-A08 |
| ARCH-RENDERR10 | 89 | 89 | — |
| ARCH-RENDERR11 | 90 | 90 | — |
| ARCH-RENDERR12 | 91 | 91 | — |
| ARCH-RENDERR13 | 92 | 92 | MP-A19 |
| ARCH-RENDERR14 | 93 | 93 | MP-A12 |
| ARCH-RENDERR15 | 94 | 94 | CF-A19,MP-A13 |
| ARCH-RENDERR16 | 95 | 95 | MP-A09 |
| ARCH-RENDERR17 | 96 | 96 | — |
| ARCH-RENDERR18 | 97 | REFINE | — |
| ARCH-RENDERR19 | 98 | REFINE | — |
| ARCH-RENDERR20 | 99 | REFINE | MP-A13 |
| ARCH-RENDERR21 | 100 | REFINE | — |
| ARCH-RENDERR22 | 101 | REFINE | — |
| ARCH-RENDERR23 | 102 | REFINE | — |
| ARCH-RENDERR24 | 103 | REFINE | — |
| ARCH-RENDERR25 | 104 | REFINE | — |
| ARCH-MEDIAR01 | 112 | 112 | CF-A06,MP-A05 |
| ARCH-MEDIAR02 | 113 | 113 | CF-A06,MP-A05 |
| ARCH-MEDIAR03 | 114 | 114 | CF-A06,MP-A05 |
| ARCH-MEDIAR04 | 115 | 115 | CF-A06,MP-A06 |
| ARCH-MEDIAR05 | 116 | 116 | CF-A07,MP-A06 |
| ARCH-MEDIAR06 | 117 | 117 | CF-A07,MP-A06 |
| ARCH-MEDIAR07 | 118 | 118 | CF-A07,MP-A06 |
| ARCH-MEDIAR08 | 119 | 119 | MP-A19 |
| ARCH-MEDIAR09 | 120 | 120 | — |
| ARCH-MEDIAR10 | 121 | 121 | — |
| ARCH-MEDIAR11 | 122 | 122 | MP-A14 |
| ARCH-MEDIAR12 | 123 | 123 | MP-A14 |
| ARCH-MEDIAR13 | 124 | 124 | MP-A14 |
| ARCH-MEDIAR14 | 125 | 125 | MP-A14 |
| ARCH-MEDIAR15 | 126 | 126 | MP-A15 |
| ARCH-MEDIAR16 | 127 | 127 | MP-A15 |
| ARCH-MEDIAR17 | 128 | 128 | MP-A15 |
| ARCH-MEDIAR18 | 129 | 129 | MP-A14 |
| ARCH-MEDIAR19 | 130 | 130 | MP-A15 |
| ARCH-MEDIAR20 | 131 | REFINE | — |
| ARCH-MEDIAR21 | 132 | REFINE | — |
| ARCH-MEDIAR22 | 133 | REFINE | — |
| ARCH-MEDIAR23 | 134 | REFINE | — |
| ARCH-MEDIAR24 | 135 | REFINE | — |
| ARCH-MEDIAR25 | 136 | REFINE | — |
| ARCH-STORER01 | 144 | 144 | CF-A14,SB-A01 |
| ARCH-STORER02 | 145 | 145 | CF-A14,SB-A09 |
| ARCH-STORER03 | 146 | 146 | CF-A14 |
| ARCH-STORER04 | 147 | 147 | CF-A14 |
| ARCH-STORER05 | 148 | 148 | CF-A14,SB-A10 |
| ARCH-STORER06 | 149 | 149 | SB-A10 |
| ARCH-STORER07 | 150 | 150 | SB-A10 |
| ARCH-STORER08 | 151 | 151 | SB-A10,MP-A11 |
| ARCH-STORER09 | 152 | 152 | SB-A10 |
| ARCH-STORER10 | 153 | 153 | SB-A11 |
| ARCH-STORER11 | 154 | 154 | SB-A09 |
| ARCH-STORER12 | 155 | 155 | SB-A09 |
| ARCH-STORER13 | 156 | 156 | SB-A09 |
| ARCH-STORER14 | 157 | 157 | SB-A12 |
| ARCH-STORER15 | 158 | 158 | SB-A06 |
| ARCH-STORER16 | 159 | 159 | SB-A11 |
| ARCH-STORER17 | 160 | 160 | SB-A11 |
| ARCH-STORER18 | 161 | 161 | SB-A09 |
| ARCH-STORER19 | 162 | 162 | SB-A11 |
| ARCH-STORER20 | 163 | 163 | SB-A11 |
| ARCH-STORER21 | 164 | REFINE | — |
| ARCH-STORER22 | 165 | REFINE | — |
| ARCH-STORER23 | 166 | REFINE | — |
| ARCH-STORER24 | 167 | REFINE | — |
| ARCH-STORER25 | 168 | REFINE | — |
| ARCH-STORER26 | 169 | REFINE | — |
| ARCH-MATCHR01 | 177 | 177 | CF-A11,SB-A01 |
| ARCH-MATCHR02 | 178 | 178 | CF-A11 |
| ARCH-MATCHR03 | 179 | 179 | GP-A02,DC-A19,CF-A05,CF-A11,SB-A02 |
| ARCH-MATCHR04 | 180 | 180 | — |
| ARCH-MATCHR05 | 181 | 181 | — |
| ARCH-MATCHR06 | 182 | 182 | CF-A13 |
| ARCH-MATCHR07 | 183 | 183 | CF-A13,CF-A19 |
| ARCH-MATCHR08 | 184 | 184 | CF-A12 |
| ARCH-MATCHR09 | 185 | 185 | — |
| ARCH-MATCHR10 | 186 | 186 | — |
| ARCH-MATCHR11 | 187 | 187 | — |
| ARCH-MATCHR12 | 188 | 188 | — |
| ARCH-MATCHR13 | 189 | 189 | SB-A18 |
| ARCH-MATCHR14 | 190 | 190 | MA-A17 |
| ARCH-MATCHR15 | 191 | 191 | SB-A18 |
| ARCH-MATCHR16 | 192 | 192 | — |
| ARCH-MATCHR17 | 193 | 193 | — |
| ARCH-MATCHR18 | 194 | 194 | — |
| ARCH-MATCHR19 | 195 | 195 | SB-A20 |
| ARCH-MATCHR20 | 196 | REFINE | — |
| ARCH-MATCHR21 | 197 | REFINE | — |
| ARCH-MATCHR22 | 198 | REFINE | — |
| ARCH-MATCHR23 | 199 | REFINE | — |
| ARCH-MATCHR24 | 200 | REFINE | — |
| ARCH-MATCHR25 | 201 | REFINE | — |
| ARCH-APPR01 | 209 | 209 | — |
| ARCH-APPR02 | 210 | 210 | CF-A01 |
| ARCH-APPR03 | 211 | 211 | — |
| ARCH-APPR04 | 212 | 212 | CF-A16 |
| ARCH-APPR05 | 213 | 213 | CF-A16 |
| ARCH-APPR06 | 214 | 214 | CF-A16 |
| ARCH-APPR07 | 215 | 215 | CF-A17 |
| ARCH-APPR08 | 216 | 216 | — |
| ARCH-APPR09 | 217 | 217 | — |
| ARCH-APPR10 | 218 | 218 | — |
| ARCH-APPR11 | 219 | 219 | — |
| ARCH-APPR12 | 220 | 220 | — |
| ARCH-APPR13 | 221 | 221 | — |
| ARCH-APPR14 | 222 | 222 | — |
| ARCH-APPR15 | 223 | 223 | — |
| ARCH-APPR16 | 224 | 224 | — |
| ARCH-APPR17 | 225 | REFINE | — |
| ARCH-APPR18 | 226 | REFINE | — |
| ARCH-APPR19 | 227 | REFINE | — |
| ARCH-APPR20 | 228 | REFINE | — |
| ARCH-APPR21 | 229 | REFINE | — |
| ARCH-FEATR01 | 241 | 241 | — |
| ARCH-FEATR02 | 242 | 242 | CF-A17 |
| ARCH-FEATR03 | 243 | 243 | CF-A17,SB-A12 |
| ARCH-FEATR04 | 244 | 244 | CF-A17,MP-A09 |
| ARCH-FEATR05 | 245 | 245 | CF-A17 |
| ARCH-FEATR06 | 246 | 246 | SB-A18 |
| ARCH-FEATR07 | 247 | 247 | CF-A17,CP-A16,SB-A12 |
| ARCH-FEATR08 | 248 | 248 | SB-A12 |
| ARCH-FEATR09 | 249 | 249 | — |
| ARCH-FEATR10 | 250 | 250 | — |
| ARCH-FEATR11 | 251 | 251 | SB-A07 |
| ARCH-FEATR12 | 252 | 252 | SB-A07 |
| ARCH-FEATR13 | 253 | 253 | — |
| ARCH-FEATR14 | 254 | 254 | — |
| ARCH-FEATR15 | 255 | 255 | SB-A12 |
| ARCH-FEATR16 | 256 | 256 | — |
| ARCH-FEATR17 | 257 | 257 | — |
| ARCH-FEATR18 | 258 | 258 | — |
| ARCH-FEATR19 | 259 | 259 | — |
| ARCH-FEATR20 | 260 | 260 | — |
| ARCH-FEATR21 | 261 | REFINE | — |
| ARCH-FEATR22 | 262 | REFINE | — |
| ARCH-FEATR23 | 263 | REFINE | — |
| ARCH-FEATR24 | 264 | REFINE | — |
| ARCH-FEATR25 | 265 | REFINE | — |
| ARCH-UIR01 | 273 | 273 | MP-A16 |
| ARCH-UIR02 | 274 | 274 | — |
| ARCH-UIR03 | 275 | 275 | CF-A04 |
| ARCH-UIR04 | 276 | 276 | CF-A18 |
| ARCH-UIR05 | 277 | 277 | CF-A18,MP-A16 |
| ARCH-UIR06 | 278 | 278 | CF-A18 |
| ARCH-UIR07 | 279 | 279 | CF-A18 |
| ARCH-UIR08 | 280 | 280 | MP-A16 |
| ARCH-UIR09 | 281 | 281 | MP-A17 |
| ARCH-UIR10 | 282 | 282 | MP-A17 |
| ARCH-UIR11 | 283 | 283 | MP-A17 |
| ARCH-UIR12 | 284 | 284 | MP-A17 |
| ARCH-UIR13 | 285 | 285 | MP-A17 |
| ARCH-UIR14 | 286 | 286 | — |
| ARCH-UIR15 | 287 | 287 | — |
| ARCH-UIR16 | 288 | REFINE | — |
| ARCH-UIR17 | 289 | REFINE | — |
| ARCH-UIR18 | 290 | REFINE | — |
| ARCH-UIR19 | 291 | REFINE | — |
| ARCH-UIR20 | 292 | REFINE | — |
| ARCH-UIR21 | 293 | REFINE | — |
| ARCH-UIR22 | 294 | REFINE | — |
| ARCH-SETUPR01 | 302 | 302 | CF-A15 |
| ARCH-SETUPR02 | 303 | 303 | CF-A15 |
| ARCH-SETUPR03 | 304 | 304 | CF-A15 |
| ARCH-SETUPR04 | 305 | 305 | CF-A15 |
| ARCH-SETUPR05 | 306 | 306 | CF-A15 |
| ARCH-SETUPR06 | 307 | 307 | CF-A16 |
| ARCH-SETUPR07 | 308 | 308 | CF-A16 |
| ARCH-SETUPR08 | 309 | 309 | — |
| ARCH-SETUPR09 | 310 | 310 | — |
| ARCH-SETUPR10 | 311 | 311 | — |
| ARCH-SETUPR11 | 312 | 312 | — |
| ARCH-SETUPR12 | 313 | 313 | — |
| ARCH-SETUPR13 | 314 | 314 | — |
| ARCH-SETUPR14 | 315 | 315 | — |
| ARCH-SETUPR15 | 316 | 316 | — |
| ARCH-SETUPR16 | 317 | 317 | — |
| ARCH-SETUPR17 | 318 | 318 | — |
| ARCH-SETUPR18 | 319 | 319 | — |
| ARCH-SETUPR19 | 320 | 320 | — |
| ARCH-SETUPR20 | 321 | REFINE | — |
| ARCH-SETUPR21 | 322 | REFINE | — |
| ARCH-SETUPR22 | 323 | REFINE | — |
| ARCH-SETUPR23 | 324 | REFINE | — |
| ARCH-SETUPR24 | 325 | REFINE | — |
| ARCH-STYLER01 | 333 | REFINE | — |
| ARCH-STYLER02 | 334 | 334 | FT-A08 |
| ARCH-STYLER03 | 335 | 335 | FT-A06 |
| ARCH-STYLER04 | 336 | 336 | FT-A05 |
| ARCH-STYLER05 | 337 | 337 | — |
| ARCH-STYLER06 | 338 | 338 | — |
| ARCH-STYLER07 | 339 | 339 | — |
| ARCH-STYLER08 | 340 | 340 | — |
| ARCH-STYLER09 | 341 | 341 | — |
| ARCH-STYLER10 | 342 | 342 | — |
| ARCH-STYLER11 | 343 | REFINE | — |
| ARCH-STYLER12 | 344 | REFINE | — |
| ARCH-STYLER13 | 345 | 345 | — |
| ARCH-STYLER14 | 346 | 346 | — |
| ARCH-STYLER15 | 347 | REFINE | — |
| ARCH-STYLER16 | 348 | REFINE | — |
| ARCH-STYLER17 | 349 | 349 | — |
| ARCH-STYLER18 | 350 | REFINE | — |
| ARCH-STYLER19 | 351 | REFINE | — |
| ARCH-STYLER20 | 352 | REFINE | — |
| ARCH-STYLER21 | 353 | REFINE | — |
| ARCH-TESTR01 | 361 | 361 | FT-A14,GP-A16,HF-A20,CF-A20,CP-A20,ED-A20,SB-A20,MP-A20 |
| ARCH-TESTR02 | 362 | 362 | FT-A13 |
| ARCH-TESTR03 | 363 | 363 | FT-A07 |
| ARCH-TESTR04 | 364 | 364 | — |
| ARCH-TESTR05 | 365 | 365 | — |
| ARCH-TESTR06 | 366 | 366 | — |
| ARCH-TESTR07 | 367 | 367 | — |
| ARCH-TESTR08 | 368 | 368 | — |
| ARCH-TESTR09 | 369 | 369 | — |
| ARCH-TESTR10 | 370 | 370 | — |
| ARCH-TESTR11 | 371 | 371 | — |
| ARCH-TESTR12 | 372 | 372 | — |
| ARCH-TESTR13 | 373 | 373 | — |
| ARCH-TESTR14 | 374 | 374 | — |
| ARCH-TESTR15 | 375 | 375 | — |
| ARCH-TESTR16 | 376 | 376 | — |
| ARCH-TESTR17 | 377 | 377 | — |
| ARCH-TESTR18 | 378 | 378 | — |
| ARCH-TESTR19 | 379 | 379 | — |
| ARCH-TESTR20 | 380 | 380 | — |
| ARCH-TESTR21 | 381 | 381 | — |
| ARCH-TESTR22 | 382 | REFINE | — |
| ARCH-TESTR23 | 383 | REFINE | — |
| ARCH-TESTR24 | 384 | REFINE | — |
| ARCH-TESTR25 | 385 | REFINE | — |
| ARCH-TESTR26 | 386 | REFINE | — |
| ARCH-TESTR27 | 387 | REFINE | — |
| ARCH-TESTR28 | 388 | REFINE | — |
| ARCH-DOCR01 | 396 | 396 | — |
| ARCH-DOCR02 | 397 | 397 | — |
| ARCH-DOCR03 | 398 | 398 | — |
| ARCH-DOCR04 | 399 | 399 | — |
| ARCH-DOCR05 | 400 | 400 | — |
| ARCH-DOCR06 | 401 | 401 | — |
| ARCH-DOCR07 | 402 | 402 | — |
| ARCH-DOCR08 | 403 | 403 | — |
| ARCH-DOCR09 | 404 | 404 | — |
| ARCH-DOCR10 | 405 | 405 | — |
| ARCH-DOCR11 | 406 | 406 | — |
| ARCH-DOCR12 | 407 | 407 | — |
| ARCH-DOCR13 | 408 | 408 | — |
| ARCH-DOCR14 | 409 | 409 | — |
| ARCH-DOCR15 | 410 | REFINE | — |
| ARCH-DOCR16 | 411 | REFINE | — |
| ARCH-DOCR17 | 412 | REFINE | — |
| ARCH-DOCR18 | 413 | REFINE | — |
| ARCH-DOCR19 | 414 | REFINE | — |
| ARCH-DOCR20 | 415 | REFINE | — |
| ARCH-DOCR21 | 416 | REFINE | — |
| ARCH-DOCR22 | 417 | REFINE | — |
| ARCH-DOCR23 | 418 | REFINE | — |
| ARCH-TREER01 | 426 | 426 | — |
| ARCH-TREER02 | 427 | 427 | — |
| ARCH-TREER03 | 428 | 428 | — |
| ARCH-TREER04 | 429 | 429 | — |
| ARCH-TREER05 | 430 | 430 | — |
| ARCH-TREER06 | 431 | 431 | — |
| ARCH-TREER07 | 432 | 432 | — |
| ARCH-TREER08 | 433 | 433 | — |
| ARCH-TREER09 | 434 | 434 | — |
| ARCH-TREER10 | 435 | 435 | FT-A10 |
| ARCH-TREER11 | 436 | REFINE | — |
| ARCH-TREER12 | 437 | REFINE | — |
| ARCH-TREER13 | 438 | REFINE | — |
| ARCH-TREER14 | 439 | REFINE | — |
| ARCH-TREER15 | 440 | REFINE | — |
| ARCH-REVR01 | 448 | 448 | — |
| ARCH-REVR02 | 449 | 449 | — |
| ARCH-REVR03 | 450 | 450 | — |
| ARCH-REVR04 | 451 | 451 | — |
| ARCH-REVR05 | 452 | 452 | — |
| ARCH-REVR06 | 453 | REFINE | — |
| ARCH-REVR07 | 454 | REFINE | — |
| ARCH-REVR08 | 455 | REFINE | — |

### [07 source register](07-network-risk-backlog-foundation-and-protocol.md)

| Canonical risk ID | Definition line | Candidate oracle line / route | Existing direct assertions |
| --- | ---: | --- | --- |
| NET-REQR01 | 20 | 20 | — |
| NET-REQR02 | 21 | 21 | — |
| NET-REQR03 | 22 | 22 | — |
| NET-REQR04 | 23 | 23 | — |
| NET-REQR05 | 24 | 24 | — |
| NET-REQR06 | 25 | 25 | — |
| NET-REQR07 | 26 | 26 | — |
| NET-REQR08 | 27 | 27 | — |
| NET-REQR09 | 28 | 28 | — |
| NET-REQR10 | 29 | 29 | — |
| NET-REQR11 | 30 | 30 | — |
| NET-REQR12 | 31 | 31 | — |
| NET-REQR13 | 32 | 32 | — |
| NET-REQR14 | 33 | 33 | — |
| NET-REQR15 | 34 | 34 | — |
| NET-REQR16 | 35 | 35 | — |
| NET-REQR17 | 36 | 36 | — |
| NET-REQR18 | 37 | 37 | — |
| NET-REQR19 | 38 | 38 | — |
| NET-REQR20 | 39 | 39 | — |
| NET-REQR21 | 40 | REFINE | — |
| NET-REQR22 | 41 | 41 | — |
| NET-REQR23 | 42 | REFINE | — |
| NET-REQR24 | 43 | REFINE | — |
| NET-REQR25 | 44 | 44 | — |
| NET-REQR26 | 45 | REFINE | — |
| NET-PRR01 | 53 | 53 | — |
| NET-PRR02 | 54 | 54 | — |
| NET-PRR03 | 55 | 55 | — |
| NET-PRR04 | 56 | 56 | — |
| NET-PRR05 | 57 | REFINE | — |
| NET-PRR06 | 58 | 58 | — |
| NET-PRR07 | 59 | 59 | — |
| NET-PRR08 | 60 | 60 | — |
| NET-PRR09 | 61 | 61 | — |
| NET-PRR10 | 62 | 62 | — |
| NET-PRR11 | 63 | 63 | — |
| NET-PRR12 | 64 | 64 | — |
| NET-PRR13 | 65 | 65 | — |
| NET-PRR14 | 66 | 66 | — |
| NET-PRR15 | 67 | 67 | — |
| NET-PRR16 | 68 | 68 | — |
| NET-PRR17 | 69 | 69 | — |
| NET-PRR18 | 70 | 70 | — |
| NET-PRR19 | 71 | 71 | — |
| NET-PRR20 | 72 | 72 | — |
| NET-PRR21 | 73 | 73 | — |
| NET-PRR22 | 74 | REFINE | — |
| NET-PRR23 | 75 | REFINE | — |
| NET-PRR24 | 76 | REFINE | — |
| NET-AUTHR01 | 84 | 84 | — |
| NET-AUTHR02 | 85 | 85 | — |
| NET-AUTHR03 | 86 | 86 | — |
| NET-AUTHR04 | 87 | 87 | — |
| NET-AUTHR05 | 88 | 88 | — |
| NET-AUTHR06 | 89 | 89 | — |
| NET-AUTHR07 | 90 | 90 | — |
| NET-AUTHR08 | 91 | 91 | — |
| NET-AUTHR09 | 92 | 92 | — |
| NET-AUTHR10 | 93 | 93 | — |
| NET-AUTHR11 | 94 | REFINE | — |
| NET-AUTHR12 | 95 | REFINE | — |
| NET-AUTHR13 | 96 | 96 | — |
| NET-AUTHR14 | 97 | 97 | — |
| NET-AUTHR15 | 98 | 98 | — |
| NET-AUTHR16 | 99 | 99 | — |
| NET-AUTHR17 | 100 | 100 | — |
| NET-AUTHR18 | 101 | 101 | — |
| NET-AUTHR19 | 102 | 102 | — |
| NET-AUTHR20 | 103 | 103 | — |
| NET-AUTHR21 | 104 | REFINE | — |
| NET-AUTHR22 | 105 | REFINE | — |
| NET-AUTHR23 | 106 | REFINE | — |
| NET-AUTHR24 | 107 | 107 | — |
| NET-AUTHR25 | 108 | REFINE | — |
| NET-TRUSTR01 | 116 | 116 | — |
| NET-TRUSTR02 | 117 | REFINE | — |
| NET-TRUSTR03 | 118 | 118 | — |
| NET-TRUSTR04 | 119 | 119 | — |
| NET-TRUSTR05 | 120 | 120 | — |
| NET-TRUSTR06 | 121 | 121 | — |
| NET-TRUSTR07 | 122 | REFINE | — |
| NET-TRUSTR08 | 123 | 123 | — |
| NET-TRUSTR09 | 124 | 124 | — |
| NET-TRUSTR10 | 125 | REFINE | — |
| NET-TRUSTR11 | 126 | REFINE | — |
| NET-TRUSTR12 | 127 | 127 | — |
| NET-TRUSTR13 | 128 | 128 | — |
| NET-TRUSTR14 | 129 | 129 | — |
| NET-TRUSTR15 | 130 | 130 | — |
| NET-TRUSTR16 | 131 | 131 | — |
| NET-TRUSTR17 | 132 | 132 | — |
| NET-TRUSTR18 | 133 | 133 | — |
| NET-TRUSTR19 | 134 | 134 | — |
| NET-TRUSTR20 | 135 | 135 | — |
| NET-TRUSTR21 | 136 | REFINE | — |
| NET-TRUSTR22 | 137 | 137 | — |
| NET-TRUSTR23 | 138 | 138 | — |
| NET-TRUSTR24 | 139 | 139 | — |
| NET-TRUSTR25 | 140 | 140 | — |
| NET-TRUSTR26 | 141 | 141 | — |
| NET-TRUSTR27 | 142 | REFINE | — |
| NET-EXECR01 | 150 | 150 | — |
| NET-EXECR02 | 151 | 151 | — |
| NET-EXECR03 | 152 | 152 | — |
| NET-EXECR04 | 153 | 153 | — |
| NET-EXECR05 | 154 | REFINE | — |
| NET-EXECR06 | 155 | 155 | — |
| NET-EXECR07 | 156 | 156 | — |
| NET-EXECR08 | 157 | 157 | — |
| NET-EXECR09 | 158 | 158 | — |
| NET-EXECR10 | 159 | 159 | — |
| NET-EXECR11 | 160 | 160 | — |
| NET-EXECR12 | 161 | 161 | — |
| NET-EXECR13 | 162 | 162 | — |
| NET-EXECR14 | 163 | 163 | — |
| NET-EXECR15 | 164 | 164 | — |
| NET-EXECR16 | 165 | 165 | — |
| NET-EXECR17 | 166 | 166 | — |
| NET-EXECR18 | 167 | 167 | — |
| NET-EXECR19 | 168 | 168 | — |
| NET-EXECR20 | 169 | 169 | — |
| NET-EXECR21 | 170 | 170 | — |
| NET-EXECR22 | 171 | 171 | — |
| NET-EXECR23 | 172 | 172 | — |
| NET-EXECR24 | 173 | 173 | — |
| NET-EXECR25 | 174 | REFINE | — |
| NET-EXECR26 | 175 | REFINE | — |
| NET-EXECR27 | 176 | REFINE | — |
| NET-EXECR28 | 177 | 177 | — |
| NET-TRR01 | 185 | 185 | — |
| NET-TRR02 | 186 | 186 | — |
| NET-TRR03 | 187 | 187 | — |
| NET-TRR04 | 188 | 188 | — |
| NET-TRR05 | 189 | 189 | — |
| NET-TRR06 | 190 | 190 | — |
| NET-TRR07 | 191 | 191 | — |
| NET-TRR08 | 192 | 192 | — |
| NET-TRR09 | 193 | 193 | — |
| NET-TRR10 | 194 | 194 | — |
| NET-TRR11 | 195 | 195 | — |
| NET-TRR12 | 196 | 196 | — |
| NET-TRR13 | 197 | 197 | — |
| NET-TRR14 | 198 | 198 | — |
| NET-TRR15 | 199 | 199 | — |
| NET-TRR16 | 200 | 200 | — |
| NET-TRR17 | 201 | 201 | — |
| NET-TRR18 | 202 | 202 | — |
| NET-TRR19 | 203 | 203 | — |
| NET-TRR20 | 204 | 204 | — |
| NET-TRR21 | 205 | 205 | — |
| NET-TRR22 | 206 | REFINE | — |
| NET-TRR23 | 207 | REFINE | — |
| NET-TRR24 | 208 | 208 | — |
| NET-TRR25 | 209 | 209 | — |
| NET-TRR26 | 210 | 210 | — |
| NET-TRR27 | 211 | REFINE | — |
| NET-TRR28 | 212 | REFINE | — |
| NET-RTCR01 | 220 | 220 | — |
| NET-RTCR02 | 221 | 221 | — |
| NET-RTCR03 | 222 | 222 | — |
| NET-RTCR04 | 223 | REFINE | — |
| NET-RTCR05 | 224 | REFINE | — |
| NET-RTCR06 | 225 | 225 | — |
| NET-RTCR07 | 226 | 226 | — |
| NET-RTCR08 | 227 | 227 | — |
| NET-RTCR09 | 228 | 228 | — |
| NET-RTCR10 | 229 | 229 | — |
| NET-RTCR11 | 230 | 230 | — |
| NET-RTCR12 | 231 | 231 | — |
| NET-RTCR13 | 232 | 232 | — |
| NET-RTCR14 | 233 | 233 | — |
| NET-RTCR15 | 234 | REFINE | — |
| NET-RTCR16 | 235 | REFINE | — |
| NET-RTCR17 | 236 | 236 | — |
| NET-RTCR18 | 237 | 237 | — |
| NET-RTCR19 | 238 | 238 | — |
| NET-RTCR20 | 239 | 239 | — |
| NET-RTCR21 | 240 | 240 | — |
| NET-RTCR22 | 241 | REFINE | — |
| NET-RTCR23 | 242 | 242 | — |
| NET-RTCR24 | 243 | 243 | — |
| NET-RTCR25 | 244 | 244 | — |
| NET-RTCR26 | 245 | 245 | — |
| NET-RTCR27 | 246 | REFINE | — |
| NET-RTCR28 | 247 | 247 | — |
| NET-RTCR29 | 248 | 248 | — |
| NET-RTCR30 | 249 | REFINE | — |
| NET-TRYR01 | 257 | 257 | TR-A01 |
| NET-TRYR02 | 258 | 258 | TR-A01 |
| NET-TRYR03 | 259 | 259 | TR-A03 |
| NET-TRYR04 | 260 | 260 | TR-A03 |
| NET-TRYR05 | 261 | REFINE | — |
| NET-TRYR06 | 262 | REFINE | — |
| NET-TRYR07 | 263 | 263 | — |
| NET-TRYR08 | 264 | REFINE | — |
| NET-TRYR09 | 265 | 265 | TR-A04 |
| NET-TRYR10 | 266 | 266 | — |
| NET-TRYR11 | 267 | 267 | — |
| NET-TRYR12 | 268 | 268 | — |
| NET-TRYR13 | 269 | 269 | — |
| NET-TRYR14 | 270 | 270 | — |
| NET-TRYR15 | 271 | 271 | — |
| NET-TRYR16 | 272 | 272 | — |
| NET-TRYR17 | 273 | 273 | — |
| NET-TRYR18 | 274 | 274 | — |
| NET-TRYR19 | 275 | 275 | — |
| NET-TRYR20 | 276 | 276 | — |
| NET-TRYR21 | 277 | REFINE | — |
| NET-TRYR22 | 278 | 278 | — |
| NET-TRYR23 | 279 | 279 | — |
| NET-TRYR24 | 280 | 280 | — |
| NET-TRYR25 | 281 | 281 | — |
| NET-TRYR26 | 282 | 282 | — |
| NET-TRYR27 | 283 | 283 | — |
| NET-TRYR28 | 284 | 284 | — |
| NET-TRYR29 | 285 | REFINE | — |
| NET-SIGR01 | 297 | 297 | TR-A02,TR-A11 |
| NET-SIGR02 | 298 | 298 | TR-A13 |
| NET-SIGR03 | 299 | 299 | TR-A13 |
| NET-SIGR04 | 300 | 300 | TR-A13 |
| NET-SIGR05 | 301 | 301 | — |
| NET-SIGR06 | 302 | REFINE | TR-A18 |
| NET-SIGR07 | 303 | 303 | — |
| NET-SIGR08 | 304 | REFINE | TR-A18 |
| NET-SIGR09 | 305 | 305 | — |
| NET-SIGR10 | 306 | 306 | — |
| NET-SIGR11 | 307 | 307 | — |
| NET-SIGR12 | 308 | REFINE | — |
| NET-SIGR13 | 309 | 309 | — |
| NET-SIGR14 | 310 | 310 | — |
| NET-SIGR15 | 311 | 311 | — |
| NET-SIGR16 | 312 | 312 | — |
| NET-SIGR17 | 313 | 313 | — |
| NET-SIGR18 | 314 | 314 | — |
| NET-SIGR19 | 315 | 315 | — |
| NET-SIGR20 | 316 | 316 | — |
| NET-SIGR21 | 317 | 317 | — |
| NET-SIGR22 | 318 | 318 | — |
| NET-SIGR23 | 319 | 319 | — |
| NET-SIGR24 | 320 | 320 | — |
| NET-SIGR25 | 321 | 321 | — |
| NET-SIGR26 | 322 | REFINE | — |
| NET-SIGR27 | 323 | 323 | — |
| NET-ICER01 | 331 | 331 | TR-A14 |
| NET-ICER02 | 332 | REFINE | TR-A14 |
| NET-ICER03 | 333 | 333 | TR-A15 |
| NET-ICER04 | 334 | 334 | TR-A15 |
| NET-ICER05 | 335 | 335 | TR-A15 |
| NET-ICER06 | 336 | 336 | TR-A12 |
| NET-ICER07 | 337 | REFINE | TR-A12 |
| NET-ICER08 | 338 | REFINE | TR-A12 |
| NET-ICER09 | 339 | 339 | TR-A02 |
| NET-ICER10 | 340 | 340 | — |
| NET-ICER11 | 341 | 341 | — |
| NET-ICER12 | 342 | REFINE | — |
| NET-ICER13 | 343 | REFINE | — |
| NET-ICER14 | 344 | 344 | — |
| NET-ICER15 | 345 | 345 | — |
| NET-ICER16 | 346 | 346 | — |
| NET-ICER17 | 347 | 347 | — |
| NET-ICER18 | 348 | 348 | — |
| NET-ICER19 | 349 | REFINE | — |
| NET-ICER20 | 350 | 350 | — |
| NET-ICER21 | 351 | 351 | — |
| NET-ICER22 | 352 | 352 | — |
| NET-ICER23 | 353 | 353 | — |
| NET-ICER24 | 354 | REFINE | — |
| NET-ICER25 | 355 | 355 | — |
| NET-ICER26 | 356 | 356 | — |
| NET-ICER27 | 357 | 357 | — |
| NET-LIFER01 | 365 | 365 | TR-A03 |
| NET-LIFER02 | 366 | 366 | TR-A16 |
| NET-LIFER03 | 367 | 367 | TR-A02 |
| NET-LIFER04 | 368 | 368 | TR-A16 |
| NET-LIFER05 | 369 | 369 | TR-A16 |
| NET-LIFER06 | 370 | 370 | TR-A04 |
| NET-LIFER07 | 371 | 371 | — |
| NET-LIFER08 | 372 | REFINE | — |
| NET-LIFER09 | 373 | REFINE | — |
| NET-LIFER10 | 374 | 374 | — |
| NET-LIFER11 | 375 | 375 | — |
| NET-LIFER12 | 376 | 376 | — |
| NET-LIFER13 | 377 | 377 | — |
| NET-LIFER14 | 378 | 378 | — |
| NET-LIFER15 | 379 | 379 | — |
| NET-LIFER16 | 380 | 380 | — |
| NET-LIFER17 | 381 | 381 | — |
| NET-LIFER18 | 382 | 382 | — |
| NET-LIFER19 | 383 | 383 | — |
| NET-LIFER20 | 384 | 384 | — |
| NET-LIFER21 | 385 | 385 | — |
| NET-LIFER22 | 386 | 386 | — |
| NET-LIFER23 | 387 | REFINE | — |
| NET-LIFER24 | 388 | 388 | — |
| NET-LIFER25 | 389 | 389 | — |
| NET-LIFER26 | 390 | 390 | — |
| NET-LIFER27 | 391 | 391 | — |
| NET-LIFER28 | 392 | REFINE | — |
| NET-DELR01 | 400 | 400 | TR-A05 |
| NET-DELR02 | 401 | 401 | TR-A06 |
| NET-DELR03 | 402 | 402 | — |
| NET-DELR04 | 403 | 403 | — |
| NET-DELR05 | 404 | 404 | — |
| NET-DELR06 | 405 | 405 | TR-A07 |
| NET-DELR07 | 406 | 406 | TR-A07 |
| NET-DELR08 | 407 | 407 | TR-A07 |
| NET-DELR09 | 408 | 408 | TR-A07 |
| NET-DELR10 | 409 | 409 | — |
| NET-DELR11 | 410 | 410 | — |
| NET-DELR12 | 411 | 411 | — |
| NET-DELR13 | 412 | 412 | — |
| NET-DELR14 | 413 | 413 | — |
| NET-DELR15 | 414 | 414 | — |
| NET-DELR16 | 415 | 415 | — |
| NET-DELR17 | 416 | 416 | — |
| NET-DELR18 | 417 | 417 | — |
| NET-DELR19 | 418 | 418 | — |
| NET-DELR20 | 419 | 419 | — |
| NET-DELR21 | 420 | 420 | — |
| NET-DELR22 | 421 | 421 | — |
| NET-DELR23 | 422 | REFINE | — |
| NET-DELR24 | 423 | REFINE | — |
| NET-DELR25 | 424 | 424 | — |
| NET-DELR26 | 425 | REFINE | — |
| NET-DELR27 | 426 | 426 | — |
| NET-DELR28 | 427 | REFINE | — |
| NET-DELR29 | 428 | 428 | — |
| NET-IDR01 | 436 | REFINE | — |
| NET-IDR02 | 437 | 437 | SV-A04 |
| NET-IDR03 | 438 | 438 | SV-A04 |
| NET-IDR04 | 439 | REFINE | — |
| NET-IDR05 | 440 | 440 | — |
| NET-IDR06 | 441 | 441 | — |
| NET-IDR07 | 442 | 442 | — |
| NET-IDR08 | 443 | 443 | — |
| NET-IDR09 | 444 | REFINE | — |
| NET-IDR10 | 445 | 445 | — |
| NET-IDR11 | 446 | 446 | — |
| NET-IDR12 | 447 | 447 | — |
| NET-IDR13 | 448 | 448 | — |
| NET-IDR14 | 449 | 449 | — |
| NET-IDR15 | 450 | 450 | — |
| NET-IDR16 | 451 | 451 | — |
| NET-IDR17 | 452 | 452 | — |
| NET-IDR18 | 453 | 453 | — |
| NET-IDR19 | 454 | 454 | — |
| NET-IDR20 | 455 | 455 | — |
| NET-IDR21 | 456 | 456 | — |
| NET-IDR22 | 457 | 457 | — |
| NET-IDR23 | 458 | 458 | — |
| NET-IDR24 | 459 | 459 | — |
| NET-IDR25 | 460 | 460 | — |
| NET-IDR26 | 461 | 461 | — |
| NET-IDR27 | 462 | REFINE | — |
| NET-IDR28 | 463 | REFINE | — |
| NET-INVR01 | 471 | 471 | — |
| NET-INVR02 | 472 | 472 | — |
| NET-INVR03 | 473 | 473 | — |
| NET-INVR04 | 474 | 474 | — |
| NET-INVR05 | 475 | 475 | — |
| NET-INVR06 | 476 | 476 | — |
| NET-INVR07 | 477 | REFINE | — |
| NET-INVR08 | 478 | 478 | — |
| NET-INVR09 | 479 | 479 | — |
| NET-INVR10 | 480 | 480 | — |
| NET-INVR11 | 481 | 481 | — |
| NET-INVR12 | 482 | REFINE | — |
| NET-INVR13 | 483 | 483 | — |
| NET-INVR14 | 484 | REFINE | — |
| NET-INVR15 | 485 | 485 | — |
| NET-INVR16 | 486 | 486 | — |
| NET-INVR17 | 487 | 487 | — |
| NET-INVR18 | 488 | REFINE | — |
| NET-INVR19 | 489 | 489 | — |
| NET-INVR20 | 490 | 490 | — |
| NET-INVR21 | 491 | 491 | — |
| NET-INVR22 | 492 | 492 | — |
| NET-INVR23 | 493 | 493 | — |
| NET-INVR24 | 494 | 494 | — |
| NET-INVR25 | 495 | 495 | — |
| NET-INVR26 | 496 | 496 | — |
| NET-INVR27 | 497 | REFINE | — |
| NET-ADMR01 | 505 | 505 | SV-A04,MA-A06 |
| NET-ADMR02 | 506 | 506 | SV-A04,MA-A06 |
| NET-ADMR03 | 507 | 507 | — |
| NET-ADMR04 | 508 | 508 | — |
| NET-ADMR05 | 509 | 509 | — |
| NET-ADMR06 | 510 | 510 | SV-A04,MA-A06 |
| NET-ADMR07 | 511 | 511 | SV-A04,MA-A06 |
| NET-ADMR08 | 512 | REFINE | — |
| NET-ADMR09 | 513 | 513 | — |
| NET-ADMR10 | 514 | 514 | — |
| NET-ADMR11 | 515 | 515 | MA-A07 |
| NET-ADMR12 | 516 | 516 | MA-A07 |
| NET-ADMR13 | 517 | 517 | MA-A07 |
| NET-ADMR14 | 518 | 518 | — |
| NET-ADMR15 | 519 | 519 | MA-A07 |
| NET-ADMR16 | 520 | 520 | — |
| NET-ADMR17 | 521 | REFINE | — |
| NET-ADMR18 | 522 | 522 | — |
| NET-ADMR19 | 523 | 523 | — |
| NET-ADMR20 | 524 | 524 | — |
| NET-ADMR21 | 525 | 525 | — |
| NET-ADMR22 | 526 | 526 | — |
| NET-ADMR23 | 527 | 527 | — |
| NET-ADMR24 | 528 | 528 | — |
| NET-ADMR25 | 529 | 529 | — |
| NET-ADMR26 | 530 | 530 | — |
| NET-ADMR27 | 531 | 531 | — |
| NET-ADMR28 | 532 | 532 | — |
| NET-ADMR29 | 533 | 533 | — |
| NET-ADMR30 | 534 | REFINE | — |
| NET-COMPR01 | 542 | 542 | — |
| NET-COMPR02 | 543 | 543 | — |
| NET-COMPR03 | 544 | REFINE | — |
| NET-COMPR04 | 545 | 545 | — |
| NET-COMPR05 | 546 | 546 | — |
| NET-COMPR06 | 547 | 547 | — |
| NET-COMPR07 | 548 | 548 | — |
| NET-COMPR08 | 549 | 549 | — |
| NET-COMPR09 | 550 | REFINE | — |
| NET-COMPR10 | 551 | 551 | — |
| NET-COMPR11 | 552 | 552 | — |
| NET-COMPR12 | 553 | 553 | — |
| NET-COMPR13 | 554 | 554 | — |
| NET-COMPR14 | 555 | 555 | — |
| NET-COMPR15 | 556 | 556 | — |
| NET-COMPR16 | 557 | REFINE | — |
| NET-COMPR17 | 558 | 558 | — |
| NET-COMPR18 | 559 | REFINE | — |
| NET-COMPR19 | 560 | 560 | — |
| NET-COMPR20 | 561 | 561 | — |
| NET-COMPR21 | 562 | 562 | — |
| NET-COMPR22 | 563 | 563 | — |
| NET-COMPR23 | 564 | 564 | — |
| NET-COMPR24 | 565 | 565 | — |
| NET-COMPR25 | 566 | 566 | — |
| NET-COMPR26 | 567 | 567 | — |
| NET-COMPR27 | 568 | 568 | — |
| NET-COMPR28 | 569 | REFINE | — |
| NET-LOBR01 | 581 | 581 | — |
| NET-LOBR02 | 582 | 582 | — |
| NET-LOBR03 | 583 | 583 | MA-A07 |
| NET-LOBR04 | 584 | 584 | — |
| NET-LOBR05 | 585 | 585 | — |
| NET-LOBR06 | 586 | 586 | — |
| NET-LOBR07 | 587 | 587 | — |
| NET-LOBR08 | 588 | 588 | MA-A07 |
| NET-LOBR09 | 589 | 589 | — |
| NET-LOBR10 | 590 | 590 | MA-A07 |
| NET-LOBR11 | 591 | 591 | — |
| NET-LOBR12 | 592 | 592 | — |
| NET-LOBR13 | 593 | 593 | — |
| NET-LOBR14 | 594 | 594 | — |
| NET-LOBR15 | 595 | 595 | — |
| NET-LOBR16 | 596 | 596 | — |
| NET-LOBR17 | 597 | 597 | — |
| NET-LOBR18 | 598 | 598 | — |
| NET-LOBR19 | 599 | 599 | — |
| NET-LOBR20 | 600 | 600 | — |
| NET-LOBR21 | 601 | 601 | — |
| NET-LOBR22 | 602 | REFINE | — |
| NET-LOBR23 | 603 | 603 | — |
| NET-LOBR24 | 604 | 604 | — |
| NET-LOBR25 | 605 | REFINE | — |
| NET-LOBR26 | 606 | 606 | MA-A07 |
| NET-LOBR27 | 607 | REFINE | — |
| NET-STARTR01 | 615 | 615 | SV-A05,MA-A08 |
| NET-STARTR02 | 616 | 616 | SV-A05 |
| NET-STARTR03 | 617 | 617 | SV-A05 |
| NET-STARTR04 | 618 | REFINE | — |
| NET-STARTR05 | 619 | 619 | SV-A05 |
| NET-STARTR06 | 620 | 620 | — |
| NET-STARTR07 | 621 | 621 | SV-A05 |
| NET-STARTR08 | 622 | 622 | SV-A06 |
| NET-STARTR09 | 623 | 623 | SV-A06 |
| NET-STARTR10 | 624 | 624 | SV-A06 |
| NET-STARTR11 | 625 | 625 | SV-A19 |
| NET-STARTR12 | 626 | 626 | SV-A06 |
| NET-STARTR13 | 627 | REFINE | — |
| NET-STARTR14 | 628 | 628 | SV-A06 |
| NET-STARTR15 | 629 | 629 | SV-A07,MA-A08 |
| NET-STARTR16 | 630 | 630 | SV-A07 |
| NET-STARTR17 | 631 | 631 | SV-A07,MA-A08 |
| NET-STARTR18 | 632 | 632 | SV-A07,MA-A08 |
| NET-STARTR19 | 633 | 633 | SV-A07 |
| NET-STARTR20 | 634 | 634 | SV-A07,MA-A08 |
| NET-STARTR21 | 635 | 635 | — |
| NET-STARTR22 | 636 | 636 | MA-A08 |
| NET-STARTR23 | 637 | 637 | MA-A08 |
| NET-STARTR24 | 638 | 638 | — |
| NET-STARTR25 | 639 | REFINE | — |
| NET-STARTR26 | 640 | 640 | — |
| NET-STARTR27 | 641 | 641 | — |
| NET-STARTR28 | 642 | REFINE | — |
| NET-PROTR01 | 650 | 650 | — |
| NET-PROTR02 | 651 | 651 | SV-A01,SB-A01,MA-A01 |
| NET-PROTR03 | 652 | 652 | SV-A01 |
| NET-PROTR04 | 653 | 653 | SV-A01,SB-A02 |
| NET-PROTR05 | 654 | 654 | SV-A02 |
| NET-PROTR06 | 655 | 655 | SV-A02 |
| NET-PROTR07 | 656 | 656 | SV-A02 |
| NET-PROTR08 | 657 | 657 | — |
| NET-PROTR09 | 658 | 658 | — |
| NET-PROTR10 | 659 | 659 | — |
| NET-PROTR11 | 660 | 660 | — |
| NET-PROTR12 | 661 | 661 | — |
| NET-PROTR13 | 662 | 662 | — |
| NET-PROTR14 | 663 | 663 | — |
| NET-PROTR15 | 664 | 664 | — |
| NET-PROTR16 | 665 | 665 | — |
| NET-PROTR17 | 666 | 666 | — |
| NET-PROTR18 | 667 | 667 | — |
| NET-PROTR19 | 668 | 668 | — |
| NET-PROTR20 | 669 | 669 | — |
| NET-PROTR21 | 670 | 670 | — |
| NET-PROTR22 | 671 | 671 | — |
| NET-PROTR23 | 672 | 672 | — |
| NET-PROTR24 | 673 | 673 | — |
| NET-PROTR25 | 674 | 674 | — |
| NET-PROTR26 | 675 | 675 | — |
| NET-PROTR27 | 676 | REFINE | — |
| NET-PROTR28 | 677 | REFINE | — |
| NET-PROTR29 | 678 | REFINE | — |
| NET-MSGR01 | 686 | 686 | — |
| NET-MSGR02 | 687 | 687 | DC-A01 |
| NET-MSGR03 | 688 | 688 | — |
| NET-MSGR04 | 689 | 689 | — |
| NET-MSGR05 | 690 | 690 | — |
| NET-MSGR06 | 691 | 691 | — |
| NET-MSGR07 | 692 | 692 | — |
| NET-MSGR08 | 693 | 693 | — |
| NET-MSGR09 | 694 | 694 | — |
| NET-MSGR10 | 695 | 695 | — |
| NET-MSGR11 | 696 | 696 | — |
| NET-MSGR12 | 697 | 697 | — |
| NET-MSGR13 | 698 | 698 | — |
| NET-MSGR14 | 699 | 699 | — |
| NET-MSGR15 | 700 | 700 | — |
| NET-MSGR16 | 701 | 701 | — |
| NET-MSGR17 | 702 | 702 | — |
| NET-MSGR18 | 703 | 703 | — |
| NET-MSGR19 | 704 | 704 | — |
| NET-MSGR20 | 705 | 705 | — |
| NET-MSGR21 | 706 | 706 | — |
| NET-MSGR22 | 707 | 707 | — |
| NET-MSGR23 | 708 | 708 | — |
| NET-MSGR24 | 709 | 709 | — |
| NET-MSGR25 | 710 | 710 | — |
| NET-MSGR26 | 711 | 711 | — |
| NET-MSGR27 | 712 | REFINE | — |
| NET-MSGR28 | 713 | REFINE | — |
| NET-MSGR29 | 714 | REFINE | — |
| NET-SERR01 | 722 | 722 | — |
| NET-SERR02 | 723 | 723 | — |
| NET-SERR03 | 724 | 724 | — |
| NET-SERR04 | 725 | 725 | — |
| NET-SERR05 | 726 | 726 | — |
| NET-SERR06 | 727 | 727 | — |
| NET-SERR07 | 728 | 728 | — |
| NET-SERR08 | 729 | 729 | — |
| NET-SERR09 | 730 | 730 | — |
| NET-SERR10 | 731 | 731 | — |
| NET-SERR11 | 732 | 732 | — |
| NET-SERR12 | 733 | 733 | — |
| NET-SERR13 | 734 | 734 | — |
| NET-SERR14 | 735 | 735 | — |
| NET-SERR15 | 736 | 736 | — |
| NET-SERR16 | 737 | 737 | — |
| NET-SERR17 | 738 | 738 | — |
| NET-SERR18 | 739 | 739 | — |
| NET-SERR19 | 740 | 740 | — |
| NET-SERR20 | 741 | 741 | — |
| NET-SERR21 | 742 | 742 | — |
| NET-SERR22 | 743 | 743 | — |
| NET-SERR23 | 744 | 744 | — |
| NET-SERR24 | 745 | REFINE | — |
| NET-SERR25 | 746 | 746 | — |
| NET-SERR26 | 747 | 747 | — |
| NET-SERR27 | 748 | 748 | — |
| NET-SERR28 | 749 | 749 | — |
| NET-SERR29 | 750 | REFINE | — |
| NET-SEQR01 | 758 | 758 | — |
| NET-SEQR02 | 759 | 759 | — |
| NET-SEQR03 | 760 | 760 | — |
| NET-SEQR04 | 761 | 761 | — |
| NET-SEQR05 | 762 | 762 | — |
| NET-SEQR06 | 763 | 763 | — |
| NET-SEQR07 | 764 | 764 | — |
| NET-SEQR08 | 765 | 765 | SV-A03 |
| NET-SEQR09 | 766 | 766 | SV-A03 |
| NET-SEQR10 | 767 | 767 | SV-A02 |
| NET-SEQR11 | 768 | 768 | SV-A03 |
| NET-SEQR12 | 769 | 769 | — |
| NET-SEQR13 | 770 | 770 | — |
| NET-SEQR14 | 771 | 771 | — |
| NET-SEQR15 | 772 | 772 | — |
| NET-SEQR16 | 773 | 773 | — |
| NET-SEQR17 | 774 | 774 | SV-A03 |
| NET-SEQR18 | 775 | 775 | — |
| NET-SEQR19 | 776 | 776 | — |
| NET-SEQR20 | 777 | 777 | SV-A16 |
| NET-SEQR21 | 778 | 778 | — |
| NET-SEQR22 | 779 | 779 | — |
| NET-SEQR23 | 780 | 780 | — |
| NET-SEQR24 | 781 | 781 | — |
| NET-SEQR25 | 782 | 782 | — |
| NET-SEQR26 | 783 | REFINE | — |
| NET-SEQR27 | 784 | REFINE | — |
| NET-SEQR28 | 785 | REFINE | — |
| NET-RELR01 | 793 | REFINE | — |
| NET-RELR02 | 794 | 794 | — |
| NET-RELR03 | 795 | 795 | — |
| NET-RELR04 | 796 | 796 | — |
| NET-RELR05 | 797 | 797 | — |
| NET-RELR06 | 798 | 798 | — |
| NET-RELR07 | 799 | 799 | — |
| NET-RELR08 | 800 | 800 | — |
| NET-RELR09 | 801 | 801 | SV-A09 |
| NET-RELR10 | 802 | 802 | — |
| NET-RELR11 | 803 | 803 | — |
| NET-RELR12 | 804 | 804 | — |
| NET-RELR13 | 805 | 805 | — |
| NET-RELR14 | 806 | 806 | SV-A09 |
| NET-RELR15 | 807 | 807 | — |
| NET-RELR16 | 808 | 808 | — |
| NET-RELR17 | 809 | 809 | — |
| NET-RELR18 | 810 | 810 | — |
| NET-RELR19 | 811 | 811 | — |
| NET-RELR20 | 812 | 812 | — |
| NET-RELR21 | 813 | 813 | SV-A10 |
| NET-RELR22 | 814 | 814 | — |
| NET-RELR23 | 815 | 815 | — |
| NET-RELR24 | 816 | 816 | — |
| NET-RELR25 | 817 | 817 | — |
| NET-RELR26 | 818 | REFINE | — |
| NET-RELR27 | 819 | REFINE | — |
| NET-QUER01 | 831 | 831 | — |
| NET-QUER02 | 832 | 832 | — |
| NET-QUER03 | 833 | 833 | — |
| NET-QUER04 | 834 | 834 | — |
| NET-QUER05 | 835 | 835 | — |
| NET-QUER06 | 836 | 836 | — |
| NET-QUER07 | 837 | 837 | — |
| NET-QUER08 | 838 | 838 | — |
| NET-QUER09 | 839 | 839 | — |
| NET-QUER10 | 840 | 840 | — |
| NET-QUER11 | 841 | 841 | — |
| NET-QUER12 | 842 | 842 | — |
| NET-QUER13 | 843 | 843 | — |
| NET-QUER14 | 844 | 844 | — |
| NET-QUER15 | 845 | 845 | — |
| NET-QUER16 | 846 | 846 | — |
| NET-QUER17 | 847 | 847 | — |
| NET-QUER18 | 848 | 848 | — |
| NET-QUER19 | 849 | 849 | — |
| NET-QUER20 | 850 | 850 | — |
| NET-QUER21 | 851 | 851 | — |
| NET-QUER22 | 852 | 852 | — |
| NET-QUER23 | 853 | 853 | — |
| NET-QUER24 | 854 | 854 | — |
| NET-QUER25 | 855 | 855 | — |
| NET-QUER26 | 856 | 856 | — |
| NET-QUER27 | 857 | REFINE | — |
| NET-QUER28 | 858 | REFINE | — |
| NET-QUER29 | 859 | 859 | — |
| NET-QUER30 | 860 | REFINE | — |
| NET-TIMER01 | 868 | 868 | — |
| NET-TIMER02 | 869 | 869 | — |
| NET-TIMER03 | 870 | 870 | — |
| NET-TIMER04 | 871 | 871 | — |
| NET-TIMER05 | 872 | 872 | — |
| NET-TIMER06 | 873 | 873 | — |
| NET-TIMER07 | 874 | 874 | — |
| NET-TIMER08 | 875 | 875 | — |
| NET-TIMER09 | 876 | 876 | — |
| NET-TIMER10 | 877 | 877 | — |
| NET-TIMER11 | 878 | 878 | — |
| NET-TIMER12 | 879 | REFINE | — |
| NET-TIMER13 | 880 | 880 | — |
| NET-TIMER14 | 881 | 881 | — |
| NET-TIMER15 | 882 | 882 | — |
| NET-TIMER16 | 883 | 883 | — |
| NET-TIMER17 | 884 | 884 | — |
| NET-TIMER18 | 885 | 885 | — |
| NET-TIMER19 | 886 | 886 | — |
| NET-TIMER20 | 887 | 887 | — |
| NET-TIMER21 | 888 | 888 | — |
| NET-TIMER22 | 889 | 889 | — |
| NET-TIMER23 | 890 | 890 | — |
| NET-TIMER24 | 891 | 891 | — |
| NET-TIMER25 | 892 | REFINE | — |
| NET-TIMER26 | 893 | REFINE | — |
| NET-TIMER27 | 894 | REFINE | — |
| NET-CLKR01 | 902 | 902 | — |
| NET-CLKR02 | 903 | 903 | — |
| NET-CLKR03 | 904 | 904 | — |
| NET-CLKR04 | 905 | REFINE | — |
| NET-CLKR05 | 906 | 906 | — |
| NET-CLKR06 | 907 | 907 | — |
| NET-CLKR07 | 908 | 908 | — |
| NET-CLKR08 | 909 | 909 | — |
| NET-CLKR09 | 910 | 910 | — |
| NET-CLKR10 | 911 | 911 | — |
| NET-CLKR11 | 912 | REFINE | — |
| NET-CLKR12 | 913 | 913 | — |
| NET-CLKR13 | 914 | 914 | — |
| NET-CLKR14 | 915 | 915 | — |
| NET-CLKR15 | 916 | 916 | — |
| NET-CLKR16 | 917 | 917 | — |
| NET-CLKR17 | 918 | 918 | — |
| NET-CLKR18 | 919 | 919 | — |
| NET-CLKR19 | 920 | 920 | — |
| NET-CLKR20 | 921 | 921 | — |
| NET-CLKR21 | 922 | 922 | — |
| NET-CLKR22 | 923 | REFINE | — |
| NET-CLKR23 | 924 | 924 | — |
| NET-CLKR24 | 925 | 925 | — |
| NET-CLKR25 | 926 | 926 | — |
| NET-CLKR26 | 927 | REFINE | — |
| NET-CLKR27 | 928 | REFINE | — |
| NET-CMDR01 | 936 | 936 | DC-A19,SV-A01 |
| NET-CMDR02 | 937 | 937 | SV-A08 |
| NET-CMDR03 | 938 | 938 | SV-A08,MA-A09 |
| NET-CMDR04 | 939 | 939 | DC-A01,SV-A02 |
| NET-CMDR05 | 940 | 940 | DC-A03,SV-A08,MA-A09 |
| NET-CMDR06 | 941 | 941 | DC-A03,SV-A08 |
| NET-CMDR07 | 942 | 942 | DC-A03,SV-A08,MA-A09 |
| NET-CMDR08 | 943 | 943 | — |
| NET-CMDR09 | 944 | 944 | — |
| NET-CMDR10 | 945 | 945 | — |
| NET-CMDR11 | 946 | 946 | — |
| NET-CMDR12 | 947 | 947 | — |
| NET-CMDR13 | 948 | 948 | — |
| NET-CMDR14 | 949 | 949 | MA-A11 |
| NET-CMDR15 | 950 | 950 | — |
| NET-CMDR16 | 951 | 951 | — |
| NET-CMDR17 | 952 | 952 | MA-A09 |
| NET-CMDR18 | 953 | 953 | — |
| NET-CMDR19 | 954 | 954 | — |
| NET-CMDR20 | 955 | 955 | — |
| NET-CMDR21 | 956 | 956 | — |
| NET-CMDR22 | 957 | 957 | — |
| NET-CMDR23 | 958 | 958 | — |
| NET-CMDR24 | 959 | 959 | — |
| NET-CMDR25 | 960 | 960 | — |
| NET-CMDR26 | 961 | 961 | — |
| NET-CMDR27 | 962 | REFINE | — |
| NET-CMDR28 | 963 | REFINE | — |
| NET-CMDR29 | 964 | REFINE | — |
| NET-SCHR01 | 972 | 972 | — |
| NET-SCHR02 | 973 | 973 | — |
| NET-SCHR03 | 974 | 974 | — |
| NET-SCHR04 | 975 | 975 | — |
| NET-SCHR05 | 976 | 976 | DC-A15 |
| NET-SCHR06 | 977 | 977 | — |
| NET-SCHR07 | 978 | REFINE | — |
| NET-SCHR08 | 979 | REFINE | — |
| NET-SCHR09 | 980 | 980 | — |
| NET-SCHR10 | 981 | 981 | — |
| NET-SCHR11 | 982 | 982 | — |
| NET-SCHR12 | 983 | 983 | — |
| NET-SCHR13 | 984 | REFINE | — |
| NET-SCHR14 | 985 | 985 | — |
| NET-SCHR15 | 986 | 986 | — |
| NET-SCHR16 | 987 | 987 | — |
| NET-SCHR17 | 988 | 988 | — |
| NET-SCHR18 | 989 | 989 | — |
| NET-SCHR19 | 990 | 990 | — |
| NET-SCHR20 | 991 | 991 | — |
| NET-SCHR21 | 992 | REFINE | — |
| NET-SCHR22 | 993 | 993 | — |
| NET-SCHR23 | 994 | 994 | — |
| NET-SCHR24 | 995 | 995 | — |
| NET-SCHR25 | 996 | 996 | — |
| NET-SCHR26 | 997 | 997 | — |
| NET-SCHR27 | 998 | 998 | — |
| NET-SCHR28 | 999 | REFINE | — |
| NET-INPR01 | 1007 | 1007 | DC-A05,TR-A06,SV-A09 |
| NET-INPR02 | 1008 | REFINE | — |
| NET-INPR03 | 1009 | 1009 | DC-A07 |
| NET-INPR04 | 1010 | 1010 | DC-A06,SV-A09 |
| NET-INPR05 | 1011 | 1011 | DC-A06,SV-A09 |
| NET-INPR06 | 1012 | 1012 | DC-A06,SV-A09,MA-A10 |
| NET-INPR07 | 1013 | 1013 | — |
| NET-INPR08 | 1014 | 1014 | DC-A07 |
| NET-INPR09 | 1015 | 1015 | DC-A05 |
| NET-INPR10 | 1016 | 1016 | DC-A12,SV-A10 |
| NET-INPR11 | 1017 | 1017 | DC-A12,SV-A10 |
| NET-INPR12 | 1018 | 1018 | DC-A12,SV-A10 |
| NET-INPR13 | 1019 | 1019 | DC-A13,SV-A10 |
| NET-INPR14 | 1020 | 1020 | DC-A13 |
| NET-INPR15 | 1021 | 1021 | DC-A11 |
| NET-INPR16 | 1022 | 1022 | DC-A14 |
| NET-INPR17 | 1023 | 1023 | DC-A14 |
| NET-INPR18 | 1024 | 1024 | DC-A15,MA-A14 |
| NET-INPR19 | 1025 | 1025 | DC-A15 |
| NET-INPR20 | 1026 | 1026 | — |
| NET-INPR21 | 1027 | 1027 | — |
| NET-INPR22 | 1028 | 1028 | DC-A12 |
| NET-INPR23 | 1029 | 1029 | DC-A20 |
| NET-INPR24 | 1030 | 1030 | DC-A20 |
| NET-INPR25 | 1031 | REFINE | DC-A13 |
| NET-INPR26 | 1032 | REFINE | DC-A20 |
| NET-INPR27 | 1033 | 1033 | DC-A17 |
| NET-INPR28 | 1034 | REFINE | — |

### [08 source register](08-network-risk-backlog-sync-and-recovery.md)

| Canonical risk ID | Definition line | Candidate oracle line / route | Existing direct assertions |
| --- | ---: | --- | --- |
| NET-SYNCR01 | 20 | 20 | SS-A05,SV-A11 |
| NET-SYNCR02 | 21 | 21 | SS-A01,SV-A11 |
| NET-SYNCR03 | 22 | 22 | SS-A06,SV-A11 |
| NET-SYNCR04 | 23 | 23 | SS-A01,SV-A11 |
| NET-SYNCR05 | 24 | 24 | SS-A03,SV-A11,MA-A12 |
| NET-SYNCR06 | 25 | 25 | SS-A07,SV-A12 |
| NET-SYNCR07 | 26 | 26 | SS-A04,SV-A12 |
| NET-SYNCR08 | 27 | 27 | SS-A04 |
| NET-SYNCR09 | 28 | 28 | — |
| NET-SYNCR10 | 29 | 29 | — |
| NET-SYNCR11 | 30 | 30 | — |
| NET-SYNCR12 | 31 | 31 | — |
| NET-SYNCR13 | 32 | REFINE | — |
| NET-SYNCR14 | 33 | 33 | — |
| NET-SYNCR15 | 34 | 34 | — |
| NET-SYNCR16 | 35 | 35 | — |
| NET-SYNCR17 | 36 | 36 | — |
| NET-SYNCR18 | 37 | 37 | — |
| NET-SYNCR19 | 38 | 38 | — |
| NET-SYNCR20 | 39 | 39 | — |
| NET-SYNCR21 | 40 | 40 | — |
| NET-SYNCR22 | 41 | 41 | — |
| NET-SYNCR23 | 42 | 42 | — |
| NET-SYNCR24 | 43 | 43 | — |
| NET-SYNCR25 | 44 | 44 | — |
| NET-SYNCR26 | 45 | REFINE | — |
| NET-SYNCR27 | 46 | 46 | — |
| NET-SYNCR28 | 47 | 47 | — |
| NET-SYNCR29 | 48 | REFINE | — |
| NET-FULLR01 | 56 | 56 | SS-A05 |
| NET-FULLR02 | 57 | 57 | SS-A02,SB-A19 |
| NET-FULLR03 | 58 | 58 | SS-A02 |
| NET-FULLR04 | 59 | 59 | SS-A03,SV-A11 |
| NET-FULLR05 | 60 | 60 | — |
| NET-FULLR06 | 61 | 61 | SS-A04,SV-A12 |
| NET-FULLR07 | 62 | 62 | SS-A04,SV-A12 |
| NET-FULLR08 | 63 | 63 | SS-A04 |
| NET-FULLR09 | 64 | 64 | — |
| NET-FULLR10 | 65 | 65 | — |
| NET-FULLR11 | 66 | 66 | — |
| NET-FULLR12 | 67 | 67 | — |
| NET-FULLR13 | 68 | 68 | — |
| NET-FULLR14 | 69 | 69 | — |
| NET-FULLR15 | 70 | 70 | — |
| NET-FULLR16 | 71 | 71 | — |
| NET-FULLR17 | 72 | 72 | — |
| NET-FULLR18 | 73 | 73 | — |
| NET-FULLR19 | 74 | 74 | — |
| NET-FULLR20 | 75 | 75 | — |
| NET-FULLR21 | 76 | 76 | — |
| NET-FULLR22 | 77 | 77 | — |
| NET-FULLR23 | 78 | 78 | — |
| NET-FULLR24 | 79 | 79 | — |
| NET-FULLR25 | 80 | 80 | — |
| NET-FULLR26 | 81 | REFINE | — |
| NET-FULLR27 | 82 | REFINE | — |
| NET-FULLR28 | 83 | REFINE | — |
| NET-DELTAR01 | 91 | 91 | SS-A09 |
| NET-DELTAR02 | 92 | 92 | SS-A09 |
| NET-DELTAR03 | 93 | 93 | SS-A09 |
| NET-DELTAR04 | 94 | 94 | SS-A09 |
| NET-DELTAR05 | 95 | 95 | SS-A10 |
| NET-DELTAR06 | 96 | 96 | SS-A10 |
| NET-DELTAR07 | 97 | 97 | SS-A10 |
| NET-DELTAR08 | 98 | REFINE | SS-A10 |
| NET-DELTAR09 | 99 | 99 | — |
| NET-DELTAR10 | 100 | 100 | — |
| NET-DELTAR11 | 101 | 101 | — |
| NET-DELTAR12 | 102 | 102 | — |
| NET-DELTAR13 | 103 | 103 | — |
| NET-DELTAR14 | 104 | 104 | — |
| NET-DELTAR15 | 105 | 105 | — |
| NET-DELTAR16 | 106 | 106 | — |
| NET-DELTAR17 | 107 | 107 | — |
| NET-DELTAR18 | 108 | 108 | — |
| NET-DELTAR19 | 109 | 109 | — |
| NET-DELTAR20 | 110 | 110 | — |
| NET-DELTAR21 | 111 | 111 | — |
| NET-DELTAR22 | 112 | REFINE | — |
| NET-DELTAR23 | 113 | 113 | — |
| NET-DELTAR24 | 114 | 114 | — |
| NET-DELTAR25 | 115 | 115 | — |
| NET-DELTAR26 | 116 | 116 | — |
| NET-DELTAR27 | 117 | REFINE | — |
| NET-ENTR01 | 125 | 125 | — |
| NET-ENTR02 | 126 | 126 | — |
| NET-ENTR03 | 127 | 127 | — |
| NET-ENTR04 | 128 | 128 | — |
| NET-ENTR05 | 129 | 129 | — |
| NET-ENTR06 | 130 | 130 | — |
| NET-ENTR07 | 131 | 131 | — |
| NET-ENTR08 | 132 | 132 | — |
| NET-ENTR09 | 133 | 133 | — |
| NET-ENTR10 | 134 | 134 | — |
| NET-ENTR11 | 135 | 135 | — |
| NET-ENTR12 | 136 | 136 | — |
| NET-ENTR13 | 137 | 137 | — |
| NET-ENTR14 | 138 | 138 | — |
| NET-ENTR15 | 139 | 139 | — |
| NET-ENTR16 | 140 | 140 | — |
| NET-ENTR17 | 141 | 141 | — |
| NET-ENTR18 | 142 | 142 | — |
| NET-ENTR19 | 143 | 143 | — |
| NET-ENTR20 | 144 | 144 | — |
| NET-ENTR21 | 145 | 145 | — |
| NET-ENTR22 | 146 | 146 | — |
| NET-ENTR23 | 147 | 147 | — |
| NET-ENTR24 | 148 | 148 | — |
| NET-ENTR25 | 149 | 149 | — |
| NET-ENTR26 | 150 | REFINE | — |
| NET-ENTR27 | 151 | REFINE | — |
| NET-ENTR28 | 152 | REFINE | — |
| NET-STRUCTR01 | 160 | 160 | — |
| NET-STRUCTR02 | 161 | 161 | — |
| NET-STRUCTR03 | 162 | 162 | — |
| NET-STRUCTR04 | 163 | 163 | — |
| NET-STRUCTR05 | 164 | 164 | — |
| NET-STRUCTR06 | 165 | 165 | — |
| NET-STRUCTR07 | 166 | 166 | — |
| NET-STRUCTR08 | 167 | 167 | — |
| NET-STRUCTR09 | 168 | 168 | — |
| NET-STRUCTR10 | 169 | 169 | — |
| NET-STRUCTR11 | 170 | 170 | — |
| NET-STRUCTR12 | 171 | 171 | — |
| NET-STRUCTR13 | 172 | 172 | — |
| NET-STRUCTR14 | 173 | 173 | — |
| NET-STRUCTR15 | 174 | 174 | — |
| NET-STRUCTR16 | 175 | 175 | — |
| NET-STRUCTR17 | 176 | 176 | — |
| NET-STRUCTR18 | 177 | 177 | — |
| NET-STRUCTR19 | 178 | 178 | — |
| NET-STRUCTR20 | 179 | 179 | — |
| NET-STRUCTR21 | 180 | 180 | — |
| NET-STRUCTR22 | 181 | 181 | — |
| NET-STRUCTR23 | 182 | 182 | — |
| NET-STRUCTR24 | 183 | 183 | — |
| NET-STRUCTR25 | 184 | 184 | — |
| NET-STRUCTR26 | 185 | 185 | — |
| NET-STRUCTR27 | 186 | REFINE | — |
| NET-STRUCTR28 | 187 | REFINE | — |
| NET-STRUCTR29 | 188 | REFINE | — |
| NET-GAMER01 | 196 | 196 | MA-A10 |
| NET-GAMER02 | 197 | 197 | MA-A10 |
| NET-GAMER03 | 198 | 198 | — |
| NET-GAMER04 | 199 | 199 | MA-A10 |
| NET-GAMER05 | 200 | 200 | — |
| NET-GAMER06 | 201 | 201 | — |
| NET-GAMER07 | 202 | 202 | MA-A10 |
| NET-GAMER08 | 203 | 203 | — |
| NET-GAMER09 | 204 | 204 | — |
| NET-GAMER10 | 205 | 205 | MA-A05,MP-A11 |
| NET-GAMER11 | 206 | 206 | MA-A10 |
| NET-GAMER12 | 207 | 207 | MA-A11 |
| NET-GAMER13 | 208 | 208 | MA-A11 |
| NET-GAMER14 | 209 | 209 | MA-A11 |
| NET-GAMER15 | 210 | 210 | MA-A11 |
| NET-GAMER16 | 211 | 211 | MA-A11 |
| NET-GAMER17 | 212 | 212 | MA-A12 |
| NET-GAMER18 | 213 | 213 | MA-A12 |
| NET-GAMER19 | 214 | 214 | — |
| NET-GAMER20 | 215 | 215 | — |
| NET-GAMER21 | 216 | 216 | — |
| NET-GAMER22 | 217 | 217 | — |
| NET-GAMER23 | 218 | 218 | — |
| NET-GAMER24 | 219 | 219 | — |
| NET-GAMER25 | 220 | 220 | MA-A16 |
| NET-GAMER26 | 221 | 221 | — |
| NET-GAMER27 | 222 | REFINE | — |
| NET-GAMER28 | 223 | REFINE | — |
| NET-GAMER29 | 224 | REFINE | — |
| NET-RESR01 | 232 | 232 | SS-A08 |
| NET-RESR02 | 233 | 233 | SS-A08 |
| NET-RESR03 | 234 | 234 | SS-A08 |
| NET-RESR04 | 235 | 235 | SS-A08 |
| NET-RESR05 | 236 | REFINE | — |
| NET-RESR06 | 237 | 237 | — |
| NET-RESR07 | 238 | 238 | SS-A08 |
| NET-RESR08 | 239 | 239 | SS-A06 |
| NET-RESR09 | 240 | 240 | — |
| NET-RESR10 | 241 | 241 | — |
| NET-RESR11 | 242 | 242 | — |
| NET-RESR12 | 243 | 243 | — |
| NET-RESR13 | 244 | 244 | — |
| NET-RESR14 | 245 | 245 | — |
| NET-RESR15 | 246 | 246 | — |
| NET-RESR16 | 247 | 247 | — |
| NET-RESR17 | 248 | 248 | — |
| NET-RESR18 | 249 | 249 | — |
| NET-RESR19 | 250 | 250 | — |
| NET-RESR20 | 251 | 251 | — |
| NET-RESR21 | 252 | 252 | — |
| NET-RESR22 | 253 | 253 | — |
| NET-RESR23 | 254 | 254 | — |
| NET-RESR24 | 255 | 255 | — |
| NET-RESR25 | 256 | 256 | — |
| NET-RESR26 | 257 | REFINE | — |
| NET-RESR27 | 258 | REFINE | — |
| NET-RESR28 | 259 | 259 | — |
| NET-LATR01 | 267 | 267 | — |
| NET-LATR02 | 268 | REFINE | — |
| NET-LATR03 | 269 | REFINE | — |
| NET-LATR04 | 270 | REFINE | — |
| NET-LATR05 | 271 | 271 | — |
| NET-LATR06 | 272 | 272 | — |
| NET-LATR07 | 273 | 273 | — |
| NET-LATR08 | 274 | 274 | — |
| NET-LATR09 | 275 | 275 | — |
| NET-LATR10 | 276 | 276 | — |
| NET-LATR11 | 277 | REFINE | — |
| NET-LATR12 | 278 | 278 | — |
| NET-LATR13 | 279 | 279 | — |
| NET-LATR14 | 280 | 280 | — |
| NET-LATR15 | 281 | 281 | — |
| NET-LATR16 | 282 | 282 | — |
| NET-LATR17 | 283 | 283 | — |
| NET-LATR18 | 284 | 284 | — |
| NET-LATR19 | 285 | 285 | — |
| NET-LATR20 | 286 | 286 | MA-A13 |
| NET-LATR21 | 287 | 287 | MA-A13 |
| NET-LATR22 | 288 | REFINE | — |
| NET-LATR23 | 289 | 289 | MA-A13 |
| NET-LATR24 | 290 | 290 | — |
| NET-LATR25 | 291 | 291 | — |
| NET-LATR26 | 292 | REFINE | — |
| NET-LATR27 | 293 | REFINE | — |
| NET-LATR28 | 294 | REFINE | — |
| NET-VISR01 | 306 | 306 | — |
| NET-VISR02 | 307 | 307 | — |
| NET-VISR03 | 308 | 308 | — |
| NET-VISR04 | 309 | 309 | — |
| NET-VISR05 | 310 | 310 | — |
| NET-VISR06 | 311 | 311 | — |
| NET-VISR07 | 312 | 312 | — |
| NET-VISR08 | 313 | 313 | — |
| NET-VISR09 | 314 | 314 | — |
| NET-VISR10 | 315 | REFINE | — |
| NET-VISR11 | 316 | REFINE | — |
| NET-VISR12 | 317 | 317 | — |
| NET-VISR13 | 318 | 318 | — |
| NET-VISR14 | 319 | 319 | — |
| NET-VISR15 | 320 | 320 | — |
| NET-VISR16 | 321 | 321 | — |
| NET-VISR17 | 322 | 322 | — |
| NET-VISR18 | 323 | 323 | — |
| NET-VISR19 | 324 | 324 | — |
| NET-VISR20 | 325 | 325 | — |
| NET-VISR21 | 326 | 326 | — |
| NET-VISR22 | 327 | 327 | — |
| NET-VISR23 | 328 | 328 | — |
| NET-VISR24 | 329 | 329 | — |
| NET-VISR25 | 330 | REFINE | — |
| NET-VISR26 | 331 | REFINE | — |
| NET-VISR27 | 332 | REFINE | — |
| NET-VISR28 | 333 | REFINE | — |
| NET-PREDR01 | 341 | 341 | — |
| NET-PREDR02 | 342 | 342 | — |
| NET-PREDR03 | 343 | 343 | — |
| NET-PREDR04 | 344 | 344 | — |
| NET-PREDR05 | 345 | 345 | — |
| NET-PREDR06 | 346 | 346 | — |
| NET-PREDR07 | 347 | 347 | — |
| NET-PREDR08 | 348 | 348 | — |
| NET-PREDR09 | 349 | 349 | — |
| NET-PREDR10 | 350 | 350 | — |
| NET-PREDR11 | 351 | 351 | — |
| NET-PREDR12 | 352 | 352 | — |
| NET-PREDR13 | 353 | 353 | — |
| NET-PREDR14 | 354 | 354 | — |
| NET-PREDR15 | 355 | 355 | — |
| NET-PREDR16 | 356 | 356 | — |
| NET-PREDR17 | 357 | 357 | — |
| NET-PREDR18 | 358 | 358 | — |
| NET-PREDR19 | 359 | 359 | — |
| NET-PREDR20 | 360 | 360 | — |
| NET-PREDR21 | 361 | 361 | — |
| NET-PREDR22 | 362 | 362 | — |
| NET-PREDR23 | 363 | REFINE | — |
| NET-PREDR24 | 364 | REFINE | — |
| NET-PREDR25 | 365 | REFINE | — |
| NET-PREDR26 | 366 | REFINE | — |
| NET-PREDR27 | 367 | REFINE | — |
| NET-PREDR28 | 368 | REFINE | — |
| NET-LAGR01 | 376 | 376 | SS-A19 |
| NET-LAGR02 | 377 | 377 | — |
| NET-LAGR03 | 378 | 378 | SS-A19 |
| NET-LAGR04 | 379 | 379 | SS-A19,MA-A09 |
| NET-LAGR05 | 380 | 380 | MA-A09 |
| NET-LAGR06 | 381 | 381 | MA-A09 |
| NET-LAGR07 | 382 | 382 | — |
| NET-LAGR08 | 383 | 383 | — |
| NET-LAGR09 | 384 | 384 | — |
| NET-LAGR10 | 385 | 385 | — |
| NET-LAGR11 | 386 | 386 | — |
| NET-LAGR12 | 387 | 387 | — |
| NET-LAGR13 | 388 | 388 | — |
| NET-LAGR14 | 389 | 389 | — |
| NET-LAGR15 | 390 | 390 | — |
| NET-LAGR16 | 391 | 391 | — |
| NET-LAGR17 | 392 | 392 | — |
| NET-LAGR18 | 393 | 393 | — |
| NET-LAGR19 | 394 | 394 | — |
| NET-LAGR20 | 395 | 395 | — |
| NET-LAGR21 | 396 | 396 | MA-A19 |
| NET-LAGR22 | 397 | 397 | — |
| NET-LAGR23 | 398 | REFINE | — |
| NET-LAGR24 | 399 | REFINE | MA-A19 |
| NET-LAGR25 | 400 | REFINE | MA-A19 |
| NET-LAGR26 | 401 | REFINE | MA-A19 |
| NET-LAGR27 | 402 | REFINE | — |
| NET-LAGR28 | 403 | REFINE | — |
| NET-LAGR29 | 404 | REFINE | — |
| NET-FAILR01 | 412 | 412 | SV-A18 |
| NET-FAILR02 | 413 | 413 | — |
| NET-FAILR03 | 414 | 414 | — |
| NET-FAILR04 | 415 | 415 | — |
| NET-FAILR05 | 416 | 416 | SV-A18 |
| NET-FAILR06 | 417 | 417 | SV-A18 |
| NET-FAILR07 | 418 | 418 | — |
| NET-FAILR08 | 419 | 419 | — |
| NET-FAILR09 | 420 | 420 | SV-A12 |
| NET-FAILR10 | 421 | 421 | — |
| NET-FAILR11 | 422 | 422 | — |
| NET-FAILR12 | 423 | 423 | — |
| NET-FAILR13 | 424 | 424 | SV-A13,MA-A14 |
| NET-FAILR14 | 425 | 425 | SV-A13,MA-A14 |
| NET-FAILR15 | 426 | 426 | SV-A13,MA-A14 |
| NET-FAILR16 | 427 | 427 | SV-A13,MA-A14 |
| NET-FAILR17 | 428 | 428 | — |
| NET-FAILR18 | 429 | 429 | — |
| NET-FAILR19 | 430 | 430 | — |
| NET-FAILR20 | 431 | 431 | SV-A18,MA-A17 |
| NET-FAILR21 | 432 | 432 | — |
| NET-FAILR22 | 433 | 433 | — |
| NET-FAILR23 | 434 | 434 | SV-A18,MA-A17 |
| NET-FAILR24 | 435 | 435 | SV-A18,MA-A20,MP-A19 |
| NET-FAILR25 | 436 | 436 | — |
| NET-FAILR26 | 437 | REFINE | — |
| NET-FAILR27 | 438 | REFINE | — |
| NET-FAILR28 | 439 | REFINE | — |
| NET-FAILR29 | 440 | REFINE | — |
| NET-FAILR30 | 441 | REFINE | — |
| NET-RECOR01 | 449 | 449 | SV-A15,MA-A15 |
| NET-RECOR02 | 450 | 450 | SV-A15,MA-A15 |
| NET-RECOR03 | 451 | 451 | SV-A20 |
| NET-RECOR04 | 452 | 452 | SV-A20 |
| NET-RECOR05 | 453 | 453 | SV-A14 |
| NET-RECOR06 | 454 | 454 | — |
| NET-RECOR07 | 455 | 455 | SV-A15 |
| NET-RECOR08 | 456 | 456 | SV-A15 |
| NET-RECOR09 | 457 | 457 | SV-A15,MA-A15 |
| NET-RECOR10 | 458 | 458 | SV-A15,MA-A15 |
| NET-RECOR11 | 459 | 459 | SV-A15 |
| NET-RECOR12 | 460 | 460 | — |
| NET-RECOR13 | 461 | 461 | SV-A15 |
| NET-RECOR14 | 462 | 462 | — |
| NET-RECOR15 | 463 | 463 | SV-A14 |
| NET-RECOR16 | 464 | 464 | — |
| NET-RECOR17 | 465 | 465 | SV-A14 |
| NET-RECOR18 | 466 | 466 | SV-A14 |
| NET-RECOR19 | 467 | 467 | DC-A18,SV-A16,MA-A15 |
| NET-RECOR20 | 468 | 468 | DC-A18,SV-A16 |
| NET-RECOR21 | 469 | 469 | SV-A16 |
| NET-RECOR22 | 470 | 470 | DC-A14,SV-A13,MA-A14 |
| NET-RECOR23 | 471 | 471 | DC-A17,SV-A13,MA-A14,MP-A08 |
| NET-RECOR24 | 472 | 472 | DC-A18,SV-A16,MA-A15 |
| NET-RECOR25 | 473 | 473 | SV-A14,MA-A15 |
| NET-RECOR26 | 474 | 474 | — |
| NET-RECOR27 | 475 | 475 | MA-A15 |
| NET-RECOR28 | 476 | 476 | — |
| NET-RECOR29 | 477 | REFINE | — |
| NET-RECOR30 | 478 | REFINE | — |
| NET-RECOR31 | 479 | REFINE | — |
| NET-RECOR32 | 480 | REFINE | — |
| NET-STOPR01 | 488 | 488 | — |
| NET-STOPR02 | 489 | 489 | — |
| NET-STOPR03 | 490 | 490 | — |
| NET-STOPR04 | 491 | 491 | — |
| NET-STOPR05 | 492 | 492 | — |
| NET-STOPR06 | 493 | 493 | — |
| NET-STOPR07 | 494 | 494 | — |
| NET-STOPR08 | 495 | 495 | — |
| NET-STOPR09 | 496 | 496 | — |
| NET-STOPR10 | 497 | 497 | — |
| NET-STOPR11 | 498 | 498 | — |
| NET-STOPR12 | 499 | 499 | — |
| NET-STOPR13 | 500 | 500 | — |
| NET-STOPR14 | 501 | 501 | — |
| NET-STOPR15 | 502 | 502 | — |
| NET-STOPR16 | 503 | 503 | — |
| NET-STOPR17 | 504 | 504 | — |
| NET-STOPR18 | 505 | 505 | — |
| NET-STOPR19 | 506 | 506 | — |
| NET-STOPR20 | 507 | 507 | MA-A16 |
| NET-STOPR21 | 508 | 508 | MA-A05,MP-A08 |
| NET-STOPR22 | 509 | 509 | MA-A16 |
| NET-STOPR23 | 510 | 510 | MA-A16 |
| NET-STOPR24 | 511 | 511 | MA-A16 |
| NET-STOPR25 | 512 | 512 | — |
| NET-STOPR26 | 513 | 513 | — |
| NET-STOPR27 | 514 | 514 | — |
| NET-STOPR28 | 515 | REFINE | — |
| NET-STOPR29 | 516 | REFINE | — |
| NET-STOPR30 | 517 | REFINE | — |
| NET-STOPR31 | 518 | REFINE | — |
| NET-STOPR32 | 519 | REFINE | — |
| NET-BROWR01 | 527 | 527 | — |
| NET-BROWR02 | 528 | 528 | TR-A17 |
| NET-BROWR03 | 529 | 529 | — |
| NET-BROWR04 | 530 | 530 | — |
| NET-BROWR05 | 531 | 531 | TR-A17 |
| NET-BROWR06 | 532 | 532 | TR-A17 |
| NET-BROWR07 | 533 | 533 | — |
| NET-BROWR08 | 534 | 534 | — |
| NET-BROWR09 | 535 | 535 | — |
| NET-BROWR10 | 536 | 536 | — |
| NET-BROWR11 | 537 | 537 | — |
| NET-BROWR12 | 538 | 538 | — |
| NET-BROWR13 | 539 | 539 | — |
| NET-BROWR14 | 540 | 540 | — |
| NET-BROWR15 | 541 | 541 | — |
| NET-BROWR16 | 542 | 542 | — |
| NET-BROWR17 | 543 | 543 | — |
| NET-BROWR18 | 544 | 544 | — |
| NET-BROWR19 | 545 | 545 | — |
| NET-BROWR20 | 546 | 546 | — |
| NET-BROWR21 | 547 | 547 | — |
| NET-BROWR22 | 548 | 548 | — |
| NET-BROWR23 | 549 | 549 | — |
| NET-BROWR24 | 550 | 550 | MA-A17 |
| NET-BROWR25 | 551 | 551 | — |
| NET-BROWR26 | 552 | 552 | — |
| NET-BROWR27 | 553 | REFINE | — |
| NET-BROWR28 | 554 | REFINE | — |
| NET-BROWR29 | 555 | REFINE | — |
| NET-BROWR30 | 556 | REFINE | MA-A20 |
| NET-BROWR31 | 557 | REFINE | — |
| NET-BROWR32 | 558 | REFINE | — |
| NET-SECR01 | 566 | 566 | SV-A17 |
| NET-SECR02 | 567 | 567 | SV-A17 |
| NET-SECR03 | 568 | 568 | — |
| NET-SECR04 | 569 | 569 | — |
| NET-SECR05 | 570 | 570 | SV-A17,MA-A06 |
| NET-SECR06 | 571 | 571 | SV-A17,MA-A06 |
| NET-SECR07 | 572 | 572 | SV-A17,MA-A06 |
| NET-SECR08 | 573 | 573 | — |
| NET-SECR09 | 574 | 574 | — |
| NET-SECR10 | 575 | 575 | — |
| NET-SECR11 | 576 | 576 | DC-A04,MA-A18 |
| NET-SECR12 | 577 | 577 | DC-A04,MA-A18 |
| NET-SECR13 | 578 | 578 | DC-A04,MA-A18 |
| NET-SECR14 | 579 | 579 | DC-A04 |
| NET-SECR15 | 580 | 580 | MA-A18 |
| NET-SECR16 | 581 | 581 | — |
| NET-SECR17 | 582 | 582 | DC-A13 |
| NET-SECR18 | 583 | 583 | MA-A18 |
| NET-SECR19 | 584 | 584 | DC-A08,MA-A12 |
| NET-SECR20 | 585 | 585 | DC-A08,MA-A12 |
| NET-SECR21 | 586 | 586 | DC-A07,MA-A12 |
| NET-SECR22 | 587 | 587 | MA-A12 |
| NET-SECR23 | 588 | 588 | DC-A08,MA-A18 |
| NET-SECR24 | 589 | 589 | DC-A09,SB-A19 |
| NET-SECR25 | 590 | 590 | MA-A17 |
| NET-SECR26 | 591 | 591 | — |
| NET-SECR27 | 592 | 592 | — |
| NET-SECR28 | 593 | 593 | MA-A18 |
| NET-SECR29 | 594 | 594 | — |
| NET-SECR30 | 595 | 595 | — |
| NET-SECR31 | 596 | REFINE | — |
| NET-SECR32 | 597 | REFINE | — |
| NET-SECR33 | 598 | REFINE | — |
| NET-SECR34 | 599 | REFINE | — |
| NET-SECR35 | 600 | REFINE | — |
| NET-SECR36 | 601 | REFINE | — |
| NET-RSRCR01 | 613 | 613 | — |
| NET-RSRCR02 | 614 | 614 | — |
| NET-RSRCR03 | 615 | 615 | — |
| NET-RSRCR04 | 616 | 616 | — |
| NET-RSRCR05 | 617 | 617 | — |
| NET-RSRCR06 | 618 | 618 | — |
| NET-RSRCR07 | 619 | 619 | — |
| NET-RSRCR08 | 620 | 620 | — |
| NET-RSRCR09 | 621 | 621 | — |
| NET-RSRCR10 | 622 | 622 | — |
| NET-RSRCR11 | 623 | 623 | — |
| NET-RSRCR12 | 624 | 624 | — |
| NET-RSRCR13 | 625 | 625 | — |
| NET-RSRCR14 | 626 | 626 | — |
| NET-RSRCR15 | 627 | 627 | — |
| NET-RSRCR16 | 628 | 628 | — |
| NET-RSRCR17 | 629 | 629 | — |
| NET-RSRCR18 | 630 | 630 | — |
| NET-RSRCR19 | 631 | 631 | — |
| NET-RSRCR20 | 632 | 632 | — |
| NET-RSRCR21 | 633 | 633 | — |
| NET-RSRCR22 | 634 | 634 | — |
| NET-RSRCR23 | 635 | 635 | — |
| NET-RSRCR24 | 636 | 636 | — |
| NET-RSRCR25 | 637 | 637 | — |
| NET-RSRCR26 | 638 | 638 | — |
| NET-RSRCR27 | 639 | 639 | — |
| NET-RSRCR28 | 640 | 640 | — |
| NET-RSRCR29 | 641 | 641 | — |
| NET-RSRCR30 | 642 | 642 | — |
| NET-RSRCR31 | 643 | 643 | — |
| NET-RSRCR32 | 644 | 644 | — |
| NET-RSRCR33 | 645 | REFINE | — |
| NET-RSRCR34 | 646 | REFINE | — |
| NET-RSRCR35 | 647 | REFINE | — |
| NET-RSRCR36 | 648 | REFINE | — |
| NET-RSRCR37 | 649 | REFINE | — |
| NET-RSRCR38 | 650 | REFINE | — |
| NET-RSRCR39 | 651 | REFINE | — |
| NET-RSRCR40 | 652 | REFINE | — |
| NET-PERFR01 | 660 | 660 | TR-A19,SS-A20,SV-A17,MA-A01,MP-A08 |
| NET-PERFR02 | 661 | 661 | SS-A12,SV-A19,MA-A13,MP-A18 |
| NET-PERFR03 | 662 | 662 | SS-A11,MA-A13 |
| NET-PERFR04 | 663 | 663 | SS-A12,SS-A15,SV-A19,MA-A13,MP-A18 |
| NET-PERFR05 | 664 | 664 | SS-A12,SV-A19 |
| NET-PERFR06 | 665 | 665 | TR-A09,SS-A14,SV-A03 |
| NET-PERFR07 | 666 | 666 | SS-A14,SV-A19 |
| NET-PERFR08 | 667 | 667 | TR-A10,SS-A13 |
| NET-PERFR09 | 668 | 668 | TR-A10,SS-A13 |
| NET-PERFR10 | 669 | 669 | TR-A09,SS-A13 |
| NET-PERFR11 | 670 | 670 | TR-A09,SS-A14,MA-A19 |
| NET-PERFR12 | 671 | 671 | SS-A17,MA-A19 |
| NET-PERFR13 | 672 | 672 | SS-A17 |
| NET-PERFR14 | 673 | 673 | TR-A08,SS-A11,MA-A19 |
| NET-PERFR15 | 674 | 674 | TR-A08,SS-A11 |
| NET-PERFR16 | 675 | 675 | TR-A16,SS-A18,MA-A20 |
| NET-PERFR17 | 676 | 676 | SS-A14,MA-A19 |
| NET-PERFR18 | 677 | 677 | TR-A02 |
| NET-PERFR19 | 678 | 678 | — |
| NET-PERFR20 | 679 | 679 | — |
| NET-PERFR21 | 680 | 680 | — |
| NET-PERFR22 | 681 | 681 | — |
| NET-PERFR23 | 682 | 682 | SS-A19 |
| NET-PERFR24 | 683 | 683 | SS-A18,SV-A20 |
| NET-PERFR25 | 684 | 684 | SS-A20 |
| NET-PERFR26 | 685 | 685 | SS-A20 |
| NET-PERFR27 | 686 | REFINE | SS-A20 |
| NET-PERFR28 | 687 | REFINE | SS-A18,SV-A20 |
| NET-PERFR29 | 688 | REFINE | SS-A19 |
| NET-PERFR30 | 689 | REFINE | TR-A11,SV-A20 |
| NET-PERFR31 | 690 | REFINE | — |
| NET-PERFR32 | 691 | REFINE | — |
| NET-PERFR33 | 692 | REFINE | — |
| NET-PERFR34 | 693 | REFINE | — |
| NET-PERFR35 | 694 | REFINE | — |
| NET-PERFR36 | 695 | REFINE | — |
| NET-INTR01 | 703 | 703 | — |
| NET-INTR02 | 704 | 704 | — |
| NET-INTR03 | 705 | 705 | — |
| NET-INTR04 | 706 | 706 | — |
| NET-INTR05 | 707 | 707 | — |
| NET-INTR06 | 708 | 708 | — |
| NET-INTR07 | 709 | 709 | — |
| NET-INTR08 | 710 | 710 | — |
| NET-INTR09 | 711 | 711 | — |
| NET-INTR10 | 712 | 712 | — |
| NET-INTR11 | 713 | 713 | — |
| NET-INTR12 | 714 | 714 | — |
| NET-INTR13 | 715 | 715 | — |
| NET-INTR14 | 716 | 716 | — |
| NET-INTR15 | 717 | 717 | — |
| NET-INTR16 | 718 | 718 | — |
| NET-INTR17 | 719 | 719 | — |
| NET-INTR18 | 720 | 720 | — |
| NET-INTR19 | 721 | 721 | — |
| NET-INTR20 | 722 | 722 | — |
| NET-INTR21 | 723 | 723 | — |
| NET-INTR22 | 724 | 724 | — |
| NET-INTR23 | 725 | 725 | — |
| NET-INTR24 | 726 | 726 | — |
| NET-INTR25 | 727 | 727 | — |
| NET-INTR26 | 728 | 728 | — |
| NET-INTR27 | 729 | 729 | MA-A16 |
| NET-INTR28 | 730 | 730 | MA-A17 |
| NET-INTR29 | 731 | 731 | — |
| NET-INTR30 | 732 | 732 | — |
| NET-INTR31 | 733 | 733 | — |
| NET-INTR32 | 734 | REFINE | — |
| NET-INTR33 | 735 | REFINE | — |
| NET-INTR34 | 736 | REFINE | — |
| NET-INTR35 | 737 | REFINE | MA-A20 |
| NET-INTR36 | 738 | REFINE | — |
| NET-CONR01 | 746 | 746 | — |
| NET-CONR02 | 747 | 747 | — |
| NET-CONR03 | 748 | 748 | — |
| NET-CONR04 | 749 | 749 | — |
| NET-CONR05 | 750 | 750 | — |
| NET-CONR06 | 751 | 751 | — |
| NET-CONR07 | 752 | 752 | — |
| NET-CONR08 | 753 | 753 | — |
| NET-CONR09 | 754 | 754 | — |
| NET-CONR10 | 755 | 755 | — |
| NET-CONR11 | 756 | 756 | — |
| NET-CONR12 | 757 | 757 | — |
| NET-CONR13 | 758 | 758 | — |
| NET-CONR14 | 759 | 759 | — |
| NET-CONR15 | 760 | 760 | — |
| NET-CONR16 | 761 | 761 | — |
| NET-CONR17 | 762 | 762 | — |
| NET-CONR18 | 763 | 763 | — |
| NET-CONR19 | 764 | 764 | — |
| NET-CONR20 | 765 | 765 | — |
| NET-CONR21 | 766 | 766 | — |
| NET-CONR22 | 767 | 767 | — |
| NET-CONR23 | 768 | 768 | — |
| NET-CONR24 | 769 | 769 | — |
| NET-CONR25 | 770 | 770 | — |
| NET-CONR26 | 771 | 771 | — |
| NET-CONR27 | 772 | 772 | — |
| NET-CONR28 | 773 | 773 | — |
| NET-CONR29 | 774 | 774 | — |
| NET-CONR30 | 775 | 775 | — |
| NET-CONR31 | 776 | REFINE | — |
| NET-CONR32 | 777 | REFINE | — |
| NET-CONR33 | 778 | REFINE | — |
| NET-CONR34 | 779 | REFINE | — |
| NET-CONR35 | 780 | REFINE | — |
| NET-CONR36 | 781 | REFINE | — |
| NET-TREER01 | 789 | 789 | — |
| NET-TREER02 | 790 | 790 | — |
| NET-TREER03 | 791 | 791 | — |
| NET-TREER04 | 792 | 792 | — |
| NET-TREER05 | 793 | 793 | — |
| NET-TREER06 | 794 | 794 | — |
| NET-TREER07 | 795 | 795 | — |
| NET-TREER08 | 796 | 796 | — |
| NET-TREER09 | 797 | 797 | — |
| NET-TREER10 | 798 | 798 | — |
| NET-TREER11 | 799 | 799 | — |
| NET-TREER12 | 800 | 800 | — |
| NET-TREER13 | 801 | 801 | — |
| NET-TREER14 | 802 | 802 | — |
| NET-TREER15 | 803 | 803 | — |
| NET-TREER16 | 804 | 804 | — |
| NET-TREER17 | 805 | 805 | — |
| NET-TREER18 | 806 | 806 | — |
| NET-TREER19 | 807 | 807 | — |
| NET-TREER20 | 808 | 808 | — |
| NET-TREER21 | 809 | 809 | — |
| NET-TREER22 | 810 | 810 | — |
| NET-TREER23 | 811 | 811 | — |
| NET-TREER24 | 812 | REFINE | — |
| NET-TREER25 | 813 | REFINE | — |
| NET-TREER26 | 814 | REFINE | — |
| NET-TREER27 | 815 | REFINE | — |
| NET-TREER28 | 816 | REFINE | — |
| NET-TREER29 | 817 | REFINE | — |
| NET-TREER30 | 818 | REFINE | — |
| NET-TESTR01 | 826 | 826 | — |
| NET-TESTR02 | 827 | 827 | — |
| NET-TESTR03 | 828 | 828 | — |
| NET-TESTR04 | 829 | 829 | — |
| NET-TESTR05 | 830 | 830 | — |
| NET-TESTR06 | 831 | 831 | — |
| NET-TESTR07 | 832 | 832 | — |
| NET-TESTR08 | 833 | 833 | MA-A20 |
| NET-TESTR09 | 834 | 834 | — |
| NET-TESTR10 | 835 | 835 | — |
| NET-TESTR11 | 836 | 836 | — |
| NET-TESTR12 | 837 | 837 | — |
| NET-TESTR13 | 838 | 838 | — |
| NET-TESTR14 | 839 | 839 | — |
| NET-TESTR15 | 840 | 840 | — |
| NET-TESTR16 | 841 | 841 | — |
| NET-TESTR17 | 842 | 842 | — |
| NET-TESTR18 | 843 | 843 | MA-A20 |
| NET-TESTR19 | 844 | 844 | — |
| NET-TESTR20 | 845 | 845 | — |
| NET-TESTR21 | 846 | 846 | — |
| NET-TESTR22 | 847 | 847 | — |
| NET-TESTR23 | 848 | 848 | — |
| NET-TESTR24 | 849 | 849 | — |
| NET-TESTR25 | 850 | 850 | — |
| NET-TESTR26 | 851 | 851 | — |
| NET-TESTR27 | 852 | REFINE | — |
| NET-TESTR28 | 853 | REFINE | — |
| NET-TESTR29 | 854 | REFINE | — |
| NET-TESTR30 | 855 | REFINE | — |
| NET-TESTR31 | 856 | REFINE | — |
| NET-TESTR32 | 857 | REFINE | — |
| NET-TESTR33 | 858 | REFINE | — |
| NET-TESTR34 | 859 | REFINE | — |
| NET-REVR01 | 867 | 867 | — |
| NET-REVR02 | 868 | 868 | — |
| NET-REVR03 | 869 | 869 | — |
| NET-REVR04 | 870 | 870 | DC-A06 |
| NET-REVR05 | 871 | 871 | DC-A01 |
| NET-REVR06 | 872 | 872 | DC-A17 |
| NET-REVR07 | 873 | 873 | MA-A01,MP-A08 |
| NET-REVR08 | 874 | 874 | TR-A19 |
| NET-REVR09 | 875 | 875 | TR-A19 |
| NET-REVR10 | 876 | 876 | — |
| NET-REVR11 | 877 | 877 | TR-A20 |
| NET-REVR12 | 878 | 878 | MA-A20 |
| NET-REVR13 | 879 | 879 | DC-A18 |
| NET-REVR14 | 880 | 880 | — |
| NET-REVR15 | 881 | 881 | — |
| NET-REVR16 | 882 | 882 | DC-A09 |
| NET-REVR17 | 883 | 883 | — |
| NET-REVR18 | 884 | REFINE | — |
| NET-REVR19 | 885 | REFINE | — |
| NET-REVR20 | 886 | REFINE | — |
| NET-REVR21 | 887 | REFINE | — |
| NET-REVR22 | 888 | REFINE | — |
| NET-REVR23 | 889 | REFINE | — |
| NET-REVR24 | 890 | REFINE | — |

## Appendix B — Roadmap risk obligation index (pre-8.27)

### [01 Roadmap risks](01-scope-and-acceptance-baseline.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-SCPR01 | 250 | Critical |
| ROAD-SCPR02 | 251 | Critical |
| ROAD-SCPR03 | 252 | Critical |
| ROAD-SCPR04 | 253 | Critical |
| ROAD-SCPR05 | 254 | Critical |
| ROAD-SCPR06 | 255 | Critical |
| ROAD-SCPR07 | 256 | Critical |
| ROAD-SCPR08 | 257 | Critical |
| ROAD-SCPR09 | 258 | Critical |
| ROAD-SCPR10 | 259 | Critical |
| ROAD-SCPR11 | 260 | High |
| ROAD-SCPR12 | 261 | High |
| ROAD-SCPR13 | 262 | High |
| ROAD-SCPR14 | 263 | High |
| ROAD-SCPR15 | 264 | High |
| ROAD-SCPR16 | 265 | High |

### [02 Roadmap risks](02-delivery-strategy-and-milestone-model.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-DELR01 | 287 | Critical |
| ROAD-DELR02 | 288 | Critical |
| ROAD-DELR03 | 289 | Critical |
| ROAD-DELR04 | 290 | Critical |
| ROAD-DELR05 | 291 | Critical |
| ROAD-DELR06 | 292 | Critical |
| ROAD-DELR07 | 293 | Critical |
| ROAD-DELR08 | 294 | Critical |
| ROAD-DELR09 | 295 | Critical |
| ROAD-DELR10 | 296 | Critical |
| ROAD-DELR11 | 297 | Critical |
| ROAD-DELR12 | 298 | Critical |
| ROAD-DELR13 | 299 | Critical |
| ROAD-DELR14 | 300 | High |
| ROAD-DELR15 | 301 | High |
| ROAD-DELR16 | 302 | High |
| ROAD-DELR17 | 303 | High |
| ROAD-DELR18 | 304 | High |
| ROAD-DELR19 | 305 | High |
| ROAD-DELR20 | 306 | High |

### [03 Roadmap risks](03-risk-prioritization-and-evidence-model.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-RISKR01 | 352 | Critical |
| ROAD-RISKR02 | 353 | Critical |
| ROAD-RISKR03 | 354 | Critical |
| ROAD-RISKR04 | 355 | Critical |
| ROAD-RISKR05 | 356 | Critical |
| ROAD-RISKR06 | 357 | Critical |
| ROAD-RISKR07 | 358 | Critical |
| ROAD-RISKR08 | 359 | Critical |
| ROAD-RISKR09 | 360 | Critical |
| ROAD-RISKR10 | 361 | Critical |
| ROAD-RISKR11 | 362 | Critical |
| ROAD-RISKR12 | 363 | Critical |
| ROAD-RISKR13 | 364 | Critical |
| ROAD-RISKR14 | 365 | Critical |
| ROAD-RISKR15 | 366 | Critical |
| ROAD-RISKR16 | 367 | Critical |
| ROAD-RISKR17 | 368 | Critical |
| ROAD-RISKR18 | 369 | High |
| ROAD-RISKR19 | 370 | High |
| ROAD-RISKR20 | 371 | High |
| ROAD-RISKR21 | 372 | High |
| ROAD-RISKR22 | 373 | High |
| ROAD-RISKR23 | 374 | High |
| ROAD-RISKR24 | 375 | High |

### [04 Roadmap risks](04-design-and-technology-risk-backlog.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-DTRR01 | 1918 | Critical |
| ROAD-DTRR02 | 1919 | Critical |
| ROAD-DTRR03 | 1920 | Critical |
| ROAD-DTRR04 | 1921 | Critical |
| ROAD-DTRR05 | 1922 | Critical |
| ROAD-DTRR06 | 1923 | Critical |
| ROAD-DTRR07 | 1924 | Critical |
| ROAD-DTRR08 | 1925 | Critical |
| ROAD-DTRR09 | 1926 | Critical |
| ROAD-DTRR10 | 1927 | High |
| ROAD-DTRR11 | 1928 | High |
| ROAD-DTRR12 | 1929 | High |
| ROAD-DTRR13 | 1930 | High |
| ROAD-DTRR14 | 1931 | High |
| ROAD-DTRR15 | 1932 | High |

### [05 Roadmap risks](05-architecture-risk-backlog-core-and-game.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-ACGR01 | 888 | Critical |
| ROAD-ACGR02 | 889 | Critical |
| ROAD-ACGR03 | 890 | Critical |
| ROAD-ACGR04 | 891 | Critical |
| ROAD-ACGR05 | 892 | Critical |
| ROAD-ACGR06 | 893 | Critical |
| ROAD-ACGR07 | 894 | Critical |
| ROAD-ACGR08 | 895 | Critical |
| ROAD-ACGR09 | 896 | Critical |
| ROAD-ACGR10 | 897 | Critical |
| ROAD-ACGR11 | 898 | High |
| ROAD-ACGR12 | 899 | High |
| ROAD-ACGR13 | 900 | High |
| ROAD-ACGR14 | 901 | High |
| ROAD-ACGR15 | 902 | High |

### [06 Roadmap risks](06-architecture-risk-backlog-client-and-integration.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-ACIR01 | 545 | Critical |
| ROAD-ACIR02 | 546 | Critical |
| ROAD-ACIR03 | 547 | Critical |
| ROAD-ACIR04 | 548 | Critical |
| ROAD-ACIR05 | 549 | Critical |
| ROAD-ACIR06 | 550 | Critical |
| ROAD-ACIR07 | 551 | Critical |
| ROAD-ACIR08 | 552 | Critical |
| ROAD-ACIR09 | 553 | Critical |
| ROAD-ACIR10 | 554 | Critical |
| ROAD-ACIR11 | 555 | High |
| ROAD-ACIR12 | 556 | High |
| ROAD-ACIR13 | 557 | High |
| ROAD-ACIR14 | 558 | High |
| ROAD-ACIR15 | 559 | High |

### [07 Roadmap risks](07-network-risk-backlog-foundation-and-protocol.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-NFPR01 | 1122 | Critical |
| ROAD-NFPR02 | 1123 | Critical |
| ROAD-NFPR03 | 1124 | Critical |
| ROAD-NFPR04 | 1125 | Critical |
| ROAD-NFPR05 | 1126 | Critical |
| ROAD-NFPR06 | 1127 | Critical |
| ROAD-NFPR07 | 1128 | Critical |
| ROAD-NFPR08 | 1129 | Critical |
| ROAD-NFPR09 | 1130 | Critical |
| ROAD-NFPR10 | 1131 | Critical |
| ROAD-NFPR11 | 1132 | Critical |
| ROAD-NFPR12 | 1133 | High |
| ROAD-NFPR13 | 1134 | High |
| ROAD-NFPR14 | 1135 | High |
| ROAD-NFPR15 | 1136 | High |

### [08 Roadmap risks](08-network-risk-backlog-sync-and-recovery.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-NSRR01 | 984 | Critical |
| ROAD-NSRR02 | 985 | Critical |
| ROAD-NSRR03 | 986 | Critical |
| ROAD-NSRR04 | 987 | Critical |
| ROAD-NSRR05 | 988 | Critical |
| ROAD-NSRR06 | 989 | Critical |
| ROAD-NSRR07 | 990 | Critical |
| ROAD-NSRR08 | 991 | Critical |
| ROAD-NSRR09 | 992 | Critical |
| ROAD-NSRR10 | 993 | Critical |
| ROAD-NSRR11 | 994 | Critical |
| ROAD-NSRR12 | 995 | High |
| ROAD-NSRR13 | 996 | High |
| ROAD-NSRR14 | 997 | High |
| ROAD-NSRR15 | 998 | High |

### [09 Roadmap risks](09-cross-domain-risk-dependencies-and-gates.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-XDGR01 | 343 | Critical |
| ROAD-XDGR02 | 344 | Critical |
| ROAD-XDGR03 | 345 | Critical |
| ROAD-XDGR04 | 346 | Critical |
| ROAD-XDGR05 | 347 | Critical |
| ROAD-XDGR06 | 348 | Critical |
| ROAD-XDGR07 | 349 | Critical |
| ROAD-XDGR08 | 350 | Critical |
| ROAD-XDGR09 | 351 | Critical |
| ROAD-XDGR10 | 352 | Critical |
| ROAD-XDGR11 | 353 | Critical |
| ROAD-XDGR12 | 354 | High |
| ROAD-XDGR13 | 355 | High |
| ROAD-XDGR14 | 356 | High |
| ROAD-XDGR15 | 357 | High |
| ROAD-XDGR16 | 358 | High |
| ROAD-XDGR17 | 359 | Critical |
| ROAD-XDGR18 | 360 | High |

### [10 Roadmap risks](10-foundation-and-toolchain-qualification-plan.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-FTQR01 | 226 | Critical |
| ROAD-FTQR02 | 227 | Critical |
| ROAD-FTQR03 | 228 | High |
| ROAD-FTQR04 | 229 | Critical |
| ROAD-FTQR05 | 230 | Critical |
| ROAD-FTQR06 | 231 | High |
| ROAD-FTQR07 | 232 | Critical |
| ROAD-FTQR08 | 233 | Critical |
| ROAD-FTQR09 | 234 | Critical |
| ROAD-FTQR10 | 235 | Critical |
| ROAD-FTQR11 | 236 | Critical |
| ROAD-FTQR12 | 237 | Critical |
| ROAD-FTQR13 | 238 | Critical |
| ROAD-FTQR14 | 239 | Critical |
| ROAD-FTQR15 | 240 | Critical |
| ROAD-FTQR16 | 241 | High |
| ROAD-FTQR17 | 242 | Critical |
| ROAD-FTQR18 | 243 | High |
| ROAD-FTQR19 | 244 | Critical |
| ROAD-FTQR20 | 245 | High |

### [11 Roadmap risks](11-physics-and-structural-feasibility-plan.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-PFQR01 | 212 | Critical |
| ROAD-PFQR02 | 213 | Critical |
| ROAD-PFQR03 | 214 | Critical |
| ROAD-PFQR04 | 215 | Critical |
| ROAD-PFQR05 | 216 | Critical |
| ROAD-PFQR06 | 217 | Critical |
| ROAD-PFQR07 | 218 | Critical |
| ROAD-PFQR08 | 219 | Critical |
| ROAD-PFQR09 | 220 | Critical |
| ROAD-PFQR10 | 221 | High |
| ROAD-PFQR11 | 222 | Critical |
| ROAD-PFQR12 | 223 | Critical |
| ROAD-PFQR13 | 224 | Critical |
| ROAD-PFQR14 | 225 | Critical |
| ROAD-PFQR15 | 226 | Critical |
| ROAD-PFQR16 | 227 | Critical |
| ROAD-PFQR17 | 228 | Critical |
| ROAD-PFQR18 | 229 | Critical |
| ROAD-PFQR19 | 230 | Critical |
| ROAD-PFQR20 | 231 | Critical |
| ROAD-PFQR21 | 232 | Critical |
| ROAD-PFQR22 | 233 | High |
| ROAD-PFQR23 | 234 | High |
| ROAD-PFQR24 | 235 | Critical |

### [12 Roadmap risks](12-gameplay-prototype-plan.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-GPPR01 | 167 | Critical |
| ROAD-GPPR02 | 168 | High |
| ROAD-GPPR03 | 169 | Critical |
| ROAD-GPPR04 | 170 | Critical |
| ROAD-GPPR05 | 171 | Critical |
| ROAD-GPPR06 | 172 | Critical |
| ROAD-GPPR07 | 173 | Critical |
| ROAD-GPPR08 | 174 | Critical |
| ROAD-GPPR09 | 175 | Critical |
| ROAD-GPPR10 | 176 | Critical |
| ROAD-GPPR11 | 177 | Critical |
| ROAD-GPPR12 | 178 | Critical |
| ROAD-GPPR13 | 179 | Critical |
| ROAD-GPPR14 | 180 | High |
| ROAD-GPPR15 | 181 | High |
| ROAD-GPPR16 | 182 | High |
| ROAD-GPPR17 | 183 | Critical |
| ROAD-GPPR18 | 184 | High |
| ROAD-GPPR19 | 185 | Critical |
| ROAD-GPPR20 | 186 | High |

### [13 Roadmap risks](13-domain-contract-and-input-safety-plan.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-DCQR01 | 198 | Critical |
| ROAD-DCQR02 | 199 | Critical |
| ROAD-DCQR03 | 200 | Critical |
| ROAD-DCQR04 | 201 | Critical |
| ROAD-DCQR05 | 202 | Critical |
| ROAD-DCQR06 | 203 | Critical |
| ROAD-DCQR07 | 204 | Critical |
| ROAD-DCQR08 | 205 | Critical |
| ROAD-DCQR09 | 206 | Critical |
| ROAD-DCQR10 | 207 | Critical |
| ROAD-DCQR11 | 208 | Critical |
| ROAD-DCQR12 | 209 | Critical |
| ROAD-DCQR13 | 210 | Critical |
| ROAD-DCQR14 | 211 | Critical |
| ROAD-DCQR15 | 212 | Critical |
| ROAD-DCQR16 | 213 | Critical |
| ROAD-DCQR17 | 214 | Critical |
| ROAD-DCQR18 | 215 | Critical |
| ROAD-DCQR19 | 216 | Critical |
| ROAD-DCQR20 | 217 | High |
| ROAD-DCQR21 | 218 | Critical |
| ROAD-DCQR22 | 219 | High |
| ROAD-DCQR23 | 220 | Critical |
| ROAD-DCQR24 | 221 | High |

### [14 Roadmap risks](14-transport-and-infrastructure-feasibility-plan.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-TFQR01 | 177 | Critical |
| ROAD-TFQR02 | 178 | Critical |
| ROAD-TFQR03 | 179 | Critical |
| ROAD-TFQR04 | 180 | Critical |
| ROAD-TFQR05 | 181 | Critical |
| ROAD-TFQR06 | 182 | Critical |
| ROAD-TFQR07 | 183 | Critical |
| ROAD-TFQR08 | 184 | Critical |
| ROAD-TFQR09 | 185 | Critical |
| ROAD-TFQR10 | 186 | Critical |
| ROAD-TFQR11 | 187 | Critical |
| ROAD-TFQR12 | 188 | Critical |
| ROAD-TFQR13 | 189 | High |
| ROAD-TFQR14 | 190 | Critical |
| ROAD-TFQR15 | 191 | Critical |
| ROAD-TFQR16 | 192 | High |
| ROAD-TFQR17 | 193 | Critical |
| ROAD-TFQR18 | 194 | Critical |
| ROAD-TFQR19 | 195 | Critical |
| ROAD-TFQR20 | 196 | High |
| ROAD-TFQR21 | 197 | Critical |
| ROAD-TFQR22 | 198 | Critical |
| ROAD-TFQR23 | 199 | High |
| ROAD-TFQR24 | 200 | High |

### [15 Roadmap risks](15-state-sync-and-performance-feasibility-plan.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-SPQR01 | 188 | Critical |
| ROAD-SPQR02 | 189 | Critical |
| ROAD-SPQR03 | 190 | Critical |
| ROAD-SPQR04 | 191 | Critical |
| ROAD-SPQR05 | 192 | Critical |
| ROAD-SPQR06 | 193 | Critical |
| ROAD-SPQR07 | 194 | Critical |
| ROAD-SPQR08 | 195 | Critical |
| ROAD-SPQR09 | 196 | Critical |
| ROAD-SPQR10 | 197 | Critical |
| ROAD-SPQR11 | 198 | High |
| ROAD-SPQR12 | 199 | Critical |
| ROAD-SPQR13 | 200 | Critical |
| ROAD-SPQR14 | 201 | Critical |
| ROAD-SPQR15 | 202 | Critical |
| ROAD-SPQR16 | 203 | Critical |
| ROAD-SPQR17 | 204 | Critical |
| ROAD-SPQR18 | 205 | Critical |
| ROAD-SPQR19 | 206 | High |
| ROAD-SPQR20 | 207 | Critical |
| ROAD-SPQR21 | 208 | Critical |
| ROAD-SPQR22 | 209 | Critical |
| ROAD-SPQR23 | 210 | Critical |
| ROAD-SPQR24 | 211 | Critical |

### [16 Roadmap risks](16-game-foundation-and-headless-slice.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-GFQR01 | 200 | Critical |
| ROAD-GFQR02 | 201 | Critical |
| ROAD-GFQR03 | 202 | Critical |
| ROAD-GFQR04 | 203 | Critical |
| ROAD-GFQR05 | 204 | Critical |
| ROAD-GFQR06 | 205 | Critical |
| ROAD-GFQR07 | 206 | Critical |
| ROAD-GFQR08 | 207 | Critical |
| ROAD-GFQR09 | 208 | Critical |
| ROAD-GFQR10 | 209 | Critical |
| ROAD-GFQR11 | 210 | Critical |
| ROAD-GFQR12 | 211 | Critical |
| ROAD-GFQR13 | 212 | Critical |
| ROAD-GFQR14 | 213 | Critical |
| ROAD-GFQR15 | 214 | Critical |
| ROAD-GFQR16 | 215 | Critical |
| ROAD-GFQR17 | 216 | Critical |
| ROAD-GFQR18 | 217 | Critical |
| ROAD-GFQR19 | 218 | High |
| ROAD-GFQR20 | 219 | Critical |
| ROAD-GFQR21 | 220 | High |
| ROAD-GFQR22 | 221 | Critical |

### [17 Roadmap risks](17-client-and-presentation-foundation.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-CFQR01 | 166 | Critical |
| ROAD-CFQR02 | 167 | Critical |
| ROAD-CFQR03 | 168 | Critical |
| ROAD-CFQR04 | 169 | Critical |
| ROAD-CFQR05 | 170 | Critical |
| ROAD-CFQR06 | 171 | Critical |
| ROAD-CFQR07 | 172 | Critical |
| ROAD-CFQR08 | 173 | Critical |
| ROAD-CFQR09 | 174 | Critical |
| ROAD-CFQR10 | 175 | Critical |
| ROAD-CFQR11 | 176 | Critical |
| ROAD-CFQR12 | 177 | Critical |
| ROAD-CFQR13 | 178 | Critical |
| ROAD-CFQR14 | 179 | Critical |
| ROAD-CFQR15 | 180 | Critical |
| ROAD-CFQR16 | 181 | Critical |
| ROAD-CFQR17 | 182 | Critical |
| ROAD-CFQR18 | 183 | Critical |
| ROAD-CFQR19 | 184 | Critical |
| ROAD-CFQR20 | 185 | Critical |
| ROAD-CFQR21 | 186 | High |
| ROAD-CFQR22 | 187 | High |

### [18 Roadmap risks](18-construction-physics-and-control-slice.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-CPQR01 | 195 | Critical |
| ROAD-CPQR02 | 196 | Critical |
| ROAD-CPQR03 | 197 | Critical |
| ROAD-CPQR04 | 198 | Critical |
| ROAD-CPQR05 | 199 | Critical |
| ROAD-CPQR06 | 200 | Critical |
| ROAD-CPQR07 | 201 | Critical |
| ROAD-CPQR08 | 202 | Critical |
| ROAD-CPQR09 | 203 | Critical |
| ROAD-CPQR10 | 204 | Critical |
| ROAD-CPQR11 | 205 | Critical |
| ROAD-CPQR12 | 206 | Critical |
| ROAD-CPQR13 | 207 | Critical |
| ROAD-CPQR14 | 208 | Critical |
| ROAD-CPQR15 | 209 | Critical |
| ROAD-CPQR16 | 210 | Critical |
| ROAD-CPQR17 | 211 | Critical |
| ROAD-CPQR18 | 212 | Critical |
| ROAD-CPQR19 | 213 | Critical |
| ROAD-CPQR20 | 214 | Critical |
| ROAD-CPQR21 | 215 | Critical |
| ROAD-CPQR22 | 216 | High |
| ROAD-CPQR23 | 217 | High |
| ROAD-CPQR24 | 218 | High |

### [19 Roadmap risks](19-energy-signals-combat-and-destruction.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-EDQR01 | 184 | Critical |
| ROAD-EDQR02 | 185 | Critical |
| ROAD-EDQR03 | 186 | Critical |
| ROAD-EDQR04 | 187 | Critical |
| ROAD-EDQR05 | 188 | High |
| ROAD-EDQR06 | 189 | Critical |
| ROAD-EDQR07 | 190 | Critical |
| ROAD-EDQR08 | 191 | Critical |
| ROAD-EDQR09 | 192 | Critical |
| ROAD-EDQR10 | 193 | Critical |
| ROAD-EDQR11 | 194 | Critical |
| ROAD-EDQR12 | 195 | Critical |
| ROAD-EDQR13 | 196 | Critical |
| ROAD-EDQR14 | 197 | Critical |
| ROAD-EDQR15 | 198 | Critical |
| ROAD-EDQR16 | 199 | Critical |
| ROAD-EDQR17 | 200 | Critical |
| ROAD-EDQR18 | 201 | Critical |
| ROAD-EDQR19 | 202 | Critical |
| ROAD-EDQR20 | 203 | Critical |
| ROAD-EDQR21 | 204 | Critical |
| ROAD-EDQR22 | 205 | Critical |
| ROAD-EDQR23 | 206 | High |
| ROAD-EDQR24 | 207 | Critical |
| ROAD-EDQR25 | 208 | High |

### [20 Roadmap risks](20-early-shared-vertical-slice.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-SVQR01 | 205 | Critical |
| ROAD-SVQR02 | 206 | Critical |
| ROAD-SVQR03 | 207 | Critical |
| ROAD-SVQR04 | 208 | Critical |
| ROAD-SVQR05 | 209 | Critical |
| ROAD-SVQR06 | 210 | Critical |
| ROAD-SVQR07 | 211 | Critical |
| ROAD-SVQR08 | 212 | Critical |
| ROAD-SVQR09 | 213 | Critical |
| ROAD-SVQR10 | 214 | Critical |
| ROAD-SVQR11 | 215 | Critical |
| ROAD-SVQR12 | 216 | Critical |
| ROAD-SVQR13 | 217 | Critical |
| ROAD-SVQR14 | 218 | Critical |
| ROAD-SVQR15 | 219 | Critical |
| ROAD-SVQR16 | 220 | Critical |
| ROAD-SVQR17 | 221 | Critical |
| ROAD-SVQR18 | 222 | Critical |
| ROAD-SVQR19 | 223 | Critical |
| ROAD-SVQR20 | 224 | Critical |
| ROAD-SVQR21 | 225 | Critical |
| ROAD-SVQR22 | 226 | Critical |
| ROAD-SVQR23 | 227 | High |
| ROAD-SVQR24 | 228 | Critical |
| ROAD-SVQR25 | 229 | High |

### [21 Roadmap risks](21-singleplayer-and-blueprint-completion.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-SBQR01 | 206 | Critical |
| ROAD-SBQR02 | 207 | Critical |
| ROAD-SBQR03 | 208 | Critical |
| ROAD-SBQR04 | 209 | Critical |
| ROAD-SBQR05 | 210 | Critical |
| ROAD-SBQR06 | 211 | Critical |
| ROAD-SBQR07 | 212 | Critical |
| ROAD-SBQR08 | 213 | Critical |
| ROAD-SBQR09 | 214 | Critical |
| ROAD-SBQR10 | 215 | Critical |
| ROAD-SBQR11 | 216 | Critical |
| ROAD-SBQR12 | 217 | Critical |
| ROAD-SBQR13 | 218 | Critical |
| ROAD-SBQR14 | 219 | Critical |
| ROAD-SBQR15 | 220 | Critical |
| ROAD-SBQR16 | 221 | Critical |
| ROAD-SBQR17 | 222 | Critical |
| ROAD-SBQR18 | 223 | Critical |
| ROAD-SBQR19 | 224 | Critical |
| ROAD-SBQR20 | 225 | Critical |
| ROAD-SBQR21 | 226 | Critical |
| ROAD-SBQR22 | 227 | Critical |
| ROAD-SBQR23 | 228 | High |
| ROAD-SBQR24 | 229 | Critical |
| ROAD-SBQR25 | 230 | High |
| ROAD-SBQR26 | 231 | High |

### [22 Roadmap risks](22-multiplayer-and-arena-completion.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-MAQR01 | 210 | Critical |
| ROAD-MAQR02 | 211 | Critical |
| ROAD-MAQR03 | 212 | Critical |
| ROAD-MAQR04 | 213 | Critical |
| ROAD-MAQR05 | 214 | Critical |
| ROAD-MAQR06 | 215 | Critical |
| ROAD-MAQR07 | 216 | Critical |
| ROAD-MAQR08 | 217 | Critical |
| ROAD-MAQR09 | 218 | Critical |
| ROAD-MAQR10 | 219 | Critical |
| ROAD-MAQR11 | 220 | Critical |
| ROAD-MAQR12 | 221 | Critical |
| ROAD-MAQR13 | 222 | Critical |
| ROAD-MAQR14 | 223 | Critical |
| ROAD-MAQR15 | 224 | Critical |
| ROAD-MAQR16 | 225 | Critical |
| ROAD-MAQR17 | 226 | Critical |
| ROAD-MAQR18 | 227 | Critical |
| ROAD-MAQR19 | 228 | Critical |
| ROAD-MAQR20 | 229 | Critical |
| ROAD-MAQR21 | 230 | Critical |
| ROAD-MAQR22 | 231 | Critical |
| ROAD-MAQR23 | 232 | Critical |
| ROAD-MAQR24 | 233 | Critical |
| ROAD-MAQR25 | 234 | High |
| ROAD-MAQR26 | 235 | High |
| ROAD-MAQR27 | 236 | High |

### [23 Roadmap risks](23-mvp-content-ui-audio-and-polish.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-MPQR01 | 280 | High |
| ROAD-MPQR02 | 281 | Critical |
| ROAD-MPQR03 | 282 | Critical |
| ROAD-MPQR04 | 283 | Critical |
| ROAD-MPQR05 | 284 | Critical |
| ROAD-MPQR06 | 285 | Critical |
| ROAD-MPQR07 | 286 | Critical |
| ROAD-MPQR08 | 287 | Critical |
| ROAD-MPQR09 | 288 | Critical |
| ROAD-MPQR10 | 289 | Critical |
| ROAD-MPQR11 | 290 | Critical |
| ROAD-MPQR12 | 291 | Critical |
| ROAD-MPQR13 | 292 | Critical |
| ROAD-MPQR14 | 293 | Critical |
| ROAD-MPQR15 | 294 | Critical |
| ROAD-MPQR16 | 295 | Critical |
| ROAD-MPQR17 | 296 | Critical |
| ROAD-MPQR18 | 297 | Critical |
| ROAD-MPQR19 | 298 | Critical |
| ROAD-MPQR20 | 299 | Critical |
| ROAD-MPQR21 | 300 | Critical |
| ROAD-MPQR22 | 301 | High |
| ROAD-MPQR23 | 302 | Critical |
| ROAD-MPQR24 | 303 | High |
| ROAD-MPQR25 | 304 | High |
| ROAD-MPQR26 | 305 | Critical |
| ROAD-MPQR27 | 306 | High |

### [24 Roadmap risks](24-production-dependency-graph-and-critical-path.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-PDGR01 | 443 | Critical |
| ROAD-PDGR02 | 444 | Critical |
| ROAD-PDGR03 | 445 | Critical |
| ROAD-PDGR04 | 446 | Critical |
| ROAD-PDGR05 | 447 | Critical |
| ROAD-PDGR06 | 448 | Critical |
| ROAD-PDGR07 | 449 | Critical |
| ROAD-PDGR08 | 450 | Critical |
| ROAD-PDGR09 | 451 | Critical |
| ROAD-PDGR10 | 452 | Critical |
| ROAD-PDGR11 | 453 | High |
| ROAD-PDGR12 | 454 | High |
| ROAD-PDGR13 | 455 | High |
| ROAD-PDGR14 | 456 | Critical |
| ROAD-PDGR15 | 457 | Critical |

### [25 Roadmap risks](25-iteration-backlog-and-definition-of-done.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-IBDR01 | 377 | Critical |
| ROAD-IBDR02 | 378 | Critical |
| ROAD-IBDR03 | 379 | Critical |
| ROAD-IBDR04 | 380 | Critical |
| ROAD-IBDR05 | 381 | Critical |
| ROAD-IBDR06 | 382 | Critical |
| ROAD-IBDR07 | 383 | Critical |
| ROAD-IBDR08 | 384 | High |
| ROAD-IBDR09 | 385 | Critical |
| ROAD-IBDR10 | 386 | Critical |
| ROAD-IBDR11 | 387 | Critical |
| ROAD-IBDR12 | 388 | Critical |
| ROAD-IBDR13 | 389 | Critical |
| ROAD-IBDR14 | 390 | Critical |
| ROAD-IBDR15 | 391 | Critical |
| ROAD-IBDR16 | 392 | High |

### [26 Roadmap risks](26-effort-estimation-and-change-control.md)

| Risk ID | Definition / mitigation line | Severity |
| --- | ---: | --- |
| ROAD-ECCR01 | 419 | High |
| ROAD-ECCR02 | 420 | Critical |
| ROAD-ECCR03 | 421 | Critical |
| ROAD-ECCR04 | 422 | High |
| ROAD-ECCR05 | 423 | High |
| ROAD-ECCR06 | 424 | Critical |
| ROAD-ECCR07 | 425 | High |
| ROAD-ECCR08 | 426 | High |
| ROAD-ECCR09 | 427 | Critical |
| ROAD-ECCR10 | 428 | Critical |
| ROAD-ECCR11 | 429 | Critical |
| ROAD-ECCR12 | 430 | Critical |
| ROAD-ECCR13 | 431 | Critical |
| ROAD-ECCR14 | 432 | Critical |
| ROAD-ECCR15 | 433 | High |
| ROAD-ECCR16 | 434 | Critical |

## Appendix C — Unnumbered question-section register

All 221 exact quoted locators from [8.4](04-design-and-technology-risk-backlog.md) at pinned baseline; unique QSEC-8.4-L<line>. Source heading group and original range preserved. Individual items still require review; no new numbered source risk or severity inferred.

| Backlog line | Source group | Original section locator |
| ---: | --- | --- |
| 470 | 2.1 | Source L69–L78 |
| 484 | 2.2 | Source L216–L229 |
| 498 | 2.2 | Source L230–L237 |
| 510 | 2.3 | Source L342–L360 |
| 533 | 2.4 | Source L473–L490 |
| 555 | 2.5 | Source L52–L55 |
| 559 | 2.5 | Source L77–L80 |
| 563 | 2.5 | Source L106–L109 |
| 567 | 2.5 | Source L134–L137 |
| 571 | 2.5 | Source L160–L163 |
| 575 | 2.5 | Source L187–L190 |
| 579 | 2.5 | Source L213–L216 |
| 583 | 2.5 | Source L241–L244 |
| 587 | 2.5 | Source L269–L272 |
| 591 | 2.5 | Source L298–L301 |
| 595 | 2.5 | Source L326–L329 |
| 599 | 2.5 | Source L354–L357 |
| 603 | 2.5 | Source L381–L384 |
| 607 | 2.5 | Source L395–L409 |
| 626 | 2.6 | Source L51–L54 |
| 630 | 2.6 | Source L70–L73 |
| 634 | 2.6 | Source L89–L92 |
| 638 | 2.6 | Source L108–L111 |
| 642 | 2.6 | Source L127–L130 |
| 646 | 2.6 | Source L146–L149 |
| 650 | 2.6 | Source L165–L168 |
| 654 | 2.6 | Source L184–L187 |
| 658 | 2.6 | Source L203–L206 |
| 662 | 2.6 | Source L222–L225 |
| 666 | 2.6 | Source L241–L244 |
| 670 | 2.6 | Source L260–L263 |
| 674 | 2.6 | Source L279–L282 |
| 678 | 2.6 | Source L298–L301 |
| 682 | 2.6 | Source L317–L320 |
| 686 | 2.6 | Source L336–L339 |
| 690 | 2.6 | Source L355–L358 |
| 694 | 2.6 | Source L374–L377 |
| 702 | 2.7 | Source L49–L52 |
| 706 | 2.7 | Source L68–L71 |
| 710 | 2.7 | Source L87–L90 |
| 714 | 2.7 | Source L106–L109 |
| 718 | 2.7 | Source L125–L128 |
| 722 | 2.7 | Source L144–L147 |
| 726 | 2.7 | Source L163–L166 |
| 730 | 2.7 | Source L182–L185 |
| 734 | 2.7 | Source L201–L204 |
| 738 | 2.7 | Source L220–L223 |
| 742 | 2.7 | Source L239–L242 |
| 746 | 2.7 | Source L258–L261 |
| 750 | 2.7 | Source L277–L280 |
| 754 | 2.7 | Source L296–L299 |
| 758 | 2.7 | Source L315–L318 |
| 762 | 2.7 | Source L334–L337 |
| 770 | 2.8 | Source L47–L50 |
| 774 | 2.8 | Source L66–L69 |
| 778 | 2.8 | Source L85–L88 |
| 782 | 2.8 | Source L104–L107 |
| 786 | 2.8 | Source L123–L126 |
| 790 | 2.8 | Source L142–L145 |
| 794 | 2.8 | Source L161–L164 |
| 798 | 2.8 | Source L180–L183 |
| 802 | 2.8 | Source L199–L202 |
| 806 | 2.8 | Source L218–L221 |
| 810 | 2.8 | Source L237–L240 |
| 814 | 2.8 | Source L256–L259 |
| 818 | 2.8 | Source L275–L278 |
| 822 | 2.8 | Source L294–L297 |
| 830 | 2.9 | Source L49–L52 |
| 834 | 2.9 | Source L68–L71 |
| 838 | 2.9 | Source L87–L90 |
| 842 | 2.9 | Source L106–L109 |
| 846 | 2.9 | Source L125–L128 |
| 850 | 2.9 | Source L144–L147 |
| 854 | 2.9 | Source L163–L166 |
| 858 | 2.9 | Source L182–L185 |
| 862 | 2.9 | Source L201–L204 |
| 866 | 2.9 | Source L220–L223 |
| 870 | 2.9 | Source L239–L242 |
| 874 | 2.9 | Source L258–L261 |
| 878 | 2.9 | Source L277–L280 |
| 882 | 2.9 | Source L296–L299 |
| 886 | 2.9 | Source L315–L318 |
| 890 | 2.9 | Source L334–L337 |
| 898 | 2.10 | Source L48–L51 |
| 902 | 2.10 | Source L67–L70 |
| 906 | 2.10 | Source L86–L89 |
| 910 | 2.10 | Source L105–L108 |
| 914 | 2.10 | Source L124–L127 |
| 918 | 2.10 | Source L143–L146 |
| 922 | 2.10 | Source L162–L165 |
| 926 | 2.10 | Source L181–L184 |
| 930 | 2.10 | Source L200–L203 |
| 934 | 2.10 | Source L219–L222 |
| 938 | 2.10 | Source L238–L241 |
| 942 | 2.10 | Source L257–L260 |
| 946 | 2.10 | Source L276–L279 |
| 950 | 2.10 | Source L295–L298 |
| 954 | 2.10 | Source L314–L317 |
| 968 | 2.11 | Source L49–L52 |
| 972 | 2.11 | Source L68–L71 |
| 976 | 2.11 | Source L87–L90 |
| 980 | 2.11 | Source L106–L109 |
| 984 | 2.11 | Source L125–L128 |
| 988 | 2.11 | Source L144–L147 |
| 992 | 2.11 | Source L163–L166 |
| 996 | 2.11 | Source L182–L185 |
| 1000 | 2.11 | Source L201–L204 |
| 1004 | 2.11 | Source L220–L223 |
| 1008 | 2.11 | Source L239–L242 |
| 1012 | 2.11 | Source L258–L261 |
| 1016 | 2.11 | Source L277–L280 |
| 1020 | 2.11 | Source L296–L299 |
| 1024 | 2.11 | Source L315–L318 |
| 1028 | 2.11 | Source L334–L337 |
| 1036 | 2.12 | Source L47–L50 |
| 1040 | 2.12 | Source L66–L69 |
| 1044 | 2.12 | Source L85–L88 |
| 1048 | 2.12 | Source L104–L107 |
| 1052 | 2.12 | Source L123–L126 |
| 1056 | 2.12 | Source L142–L145 |
| 1060 | 2.12 | Source L161–L164 |
| 1064 | 2.12 | Source L180–L183 |
| 1068 | 2.12 | Source L199–L202 |
| 1072 | 2.12 | Source L218–L221 |
| 1076 | 2.12 | Source L237–L240 |
| 1080 | 2.12 | Source L256–L259 |
| 1084 | 2.12 | Source L275–L278 |
| 1088 | 2.12 | Source L294–L297 |
| 1096 | 2.13 | Source L48–L51 |
| 1100 | 2.13 | Source L67–L70 |
| 1104 | 2.13 | Source L86–L89 |
| 1108 | 2.13 | Source L105–L108 |
| 1112 | 2.13 | Source L124–L127 |
| 1116 | 2.13 | Source L143–L146 |
| 1120 | 2.13 | Source L162–L165 |
| 1124 | 2.13 | Source L181–L184 |
| 1128 | 2.13 | Source L200–L203 |
| 1132 | 2.13 | Source L219–L222 |
| 1136 | 2.13 | Source L238–L241 |
| 1140 | 2.13 | Source L257–L260 |
| 1144 | 2.13 | Source L276–L279 |
| 1148 | 2.13 | Source L295–L298 |
| 1152 | 2.13 | Source L314–L317 |
| 1160 | 2.14 | Source L49–L52 |
| 1164 | 2.14 | Source L68–L71 |
| 1168 | 2.14 | Source L87–L90 |
| 1172 | 2.14 | Source L106–L109 |
| 1176 | 2.14 | Source L125–L128 |
| 1180 | 2.14 | Source L144–L147 |
| 1184 | 2.14 | Source L163–L166 |
| 1188 | 2.14 | Source L182–L185 |
| 1192 | 2.14 | Source L201–L204 |
| 1196 | 2.14 | Source L220–L223 |
| 1200 | 2.14 | Source L239–L242 |
| 1204 | 2.14 | Source L258–L261 |
| 1208 | 2.14 | Source L277–L280 |
| 1212 | 2.14 | Source L296–L299 |
| 1216 | 2.14 | Source L315–L318 |
| 1220 | 2.14 | Source L334–L337 |
| 1228 | 2.15 | Source L47–L50 |
| 1232 | 2.15 | Source L66–L69 |
| 1236 | 2.15 | Source L85–L88 |
| 1240 | 2.15 | Source L104–L107 |
| 1244 | 2.15 | Source L123–L126 |
| 1248 | 2.15 | Source L142–L145 |
| 1252 | 2.15 | Source L161–L164 |
| 1256 | 2.15 | Source L180–L183 |
| 1260 | 2.15 | Source L199–L202 |
| 1264 | 2.15 | Source L218–L221 |
| 1268 | 2.15 | Source L237–L240 |
| 1272 | 2.15 | Source L256–L259 |
| 1276 | 2.15 | Source L275–L278 |
| 1280 | 2.15 | Source L294–L297 |
| 1288 | 2.16 | Source L48–L51 |
| 1292 | 2.16 | Source L67–L70 |
| 1296 | 2.16 | Source L86–L89 |
| 1300 | 2.16 | Source L105–L108 |
| 1304 | 2.16 | Source L124–L127 |
| 1308 | 2.16 | Source L143–L146 |
| 1312 | 2.16 | Source L162–L165 |
| 1316 | 2.16 | Source L181–L184 |
| 1320 | 2.16 | Source L200–L203 |
| 1324 | 2.16 | Source L219–L222 |
| 1328 | 2.16 | Source L238–L241 |
| 1332 | 2.16 | Source L257–L260 |
| 1336 | 2.16 | Source L276–L279 |
| 1340 | 2.16 | Source L295–L298 |
| 1344 | 2.16 | Source L314–L317 |
| 1352 | 2.17 | Source L262–L269 |
| 1400 | 3.1 | Source L184–L194 |
| 1415 | 3.2 | Source L189–L199 |
| 1430 | 3.3 | Source L200–L210 |
| 1445 | 3.4 | Source L221–L230 |
| 1459 | 3.5 | Source L240–L248 |
| 1472 | 3.6 | Source L291–L300 |
| 1486 | 3.7 | Source L249–L257 |
| 1499 | 3.8 | Source L259–L267 |
| 1512 | 3.9 | Source L312–L319 |
| 1524 | 3.10 | Source L257–L265 |
| 1537 | 3.11 | Source L300–L308 |
| 1550 | 3.12 | Source L286–L294 |
| 1563 | 3.13 | Source L289–L298 |
| 1577 | 3.14 | Source L308–L316 |
| 1590 | 3.15 | Source L254–L261 |
| 1629 | 4.1 | Source L293–L301 |
| 1642 | 4.2 | Source L324–L333 |
| 1656 | 4.3 | Source L251–L259 |
| 1669 | 4.4 | Source L295–L303 |
| 1682 | 4.5 | Source L335–L344 |
| 1696 | 4.6 | Source L290–L299 |
| 1710 | 4.7 | Source L293–L302 |
| 1724 | 4.8 | Source L406–L414 |
| 1737 | 4.9 | Source L293–L302 |
| 1751 | 4.10 | Source L333–L341 |
| 1764 | 4.11 | Source L345–L354 |
| 1778 | 4.12 | Source L366–L375 |
| 1792 | 4.13 | Source L370–L379 |
| 1806 | 4.14 | Source L379–L388 |
| 1820 | 4.15 | Source L370–L379 |
| 1834 | 4.16 | Source L371–L380 |
| 1848 | 4.17 | Source L370–L379 |

## 10. Static validation and handoff

Reopened all 26 prior roadmap subdocuments across the verification passes. Indexed all 534 prior Roadmap risks, 426 Critical; 276 exact source assertions and 797 direct risk keys resolved. Original five backlogs: 2695 original rows with 1954 Critical, 221 separate question locators,39 TS critical separate oracle rows. Individual index complete for source identities, not executable oracle closure; 714 noncritical refinements and 221 sections item-level review remain, critical candidate oracles and direct links require actual scope/fixture/tolerance/evidence confirmation. New 17 audit/testing packages and 30 hard pairs including Q18/Q19 bridge, no cycle in extension; actual full DAG and estimates rebaseline8.29. All new risks OPEN. Actual devices/testers/approved routes, exact implementation and evidence unknown. No practical gate advanced, no source/tests/CI/asset/provider/Blind modifications. Next **8.28 — CI, Release & Final Documentation Plan**.
